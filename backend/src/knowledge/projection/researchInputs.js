/**
 * Đầu vào tin cậy cho projection nghiên cứu: đường dẫn an toàn, đọc tệp, băm và kiểm tra frozen hash.
 * Trust dùng lại đúng hàm của research CI (scripts/research/validate-research.mjs), không tự cài lại.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bufferHashes, makeGit, trustFromBase, trustFromWorkingTree } from '../../../../scripts/research/validate-research.mjs';

export const DEFAULT_REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
export const RESEARCH_CI_CONFIG = 'scripts/research/research-ci.config.json';

export class ProjectionError extends Error {
    constructor(code, message, detail = {}) {
        super(`${code}: ${message}`);
        this.code = code;
        this.detail = detail;
    }
}

const SEGMENT = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

/**
 * Kiểm tra một đường dẫn repo-relative dạng POSIX nằm trong `allowedRoot`. Từ chối đường tuyệt đối, `..`, `\`,
 * đoạn rỗng/ẩn, và symlink trỏ ra ngoài gốc cho phép. Trả về đường dẫn tuyệt đối.
 */
export function resolveRepoPath(repoRoot, relPath, allowedRoot) {
    if (typeof relPath !== 'string' || relPath.length === 0 || relPath.length > 512) {
        throw new ProjectionError('UNSAFE_PATH', 'path must be a non-empty string', { path: relPath });
    }
    if (relPath.includes('\\') || relPath.includes('\0') || path.posix.isAbsolute(relPath) || path.win32.isAbsolute(relPath)) {
        throw new ProjectionError('UNSAFE_PATH', 'path must be repo-relative POSIX', { path: relPath });
    }
    const segments = relPath.split('/');
    if (!segments.every((s) => SEGMENT.test(s))) {
        throw new ProjectionError('UNSAFE_PATH', 'path has an empty, hidden or traversal segment', { path: relPath });
    }
    if (!(relPath === allowedRoot || relPath.startsWith(`${allowedRoot}/`))) {
        throw new ProjectionError('PATH_OUTSIDE_ROOT', `path is outside ${allowedRoot}`, { path: relPath });
    }
    const absolute = path.join(repoRoot, ...segments);
    if (fs.existsSync(absolute)) {
        const realRoot = fs.realpathSync(path.join(repoRoot, ...allowedRoot.split('/')));
        const real = fs.realpathSync(absolute);
        if (real !== realRoot && !real.startsWith(realRoot + path.sep)) {
            throw new ProjectionError('PATH_OUTSIDE_ROOT', 'path resolves outside the allowed root', { path: relPath });
        }
    }
    return absolute;
}

/** Bộ đọc có ghi lại mọi tệp đã đọc (để kiểm tra builder không đọc tệp ngoài hợp đồng). */
export function createReader(repoRoot) {
    const reads = new Set();
    return {
        repoRoot,
        reads,
        bytes(relPath, allowedRoot) {
            const absolute = resolveRepoPath(repoRoot, relPath, allowedRoot);
            if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
                throw new ProjectionError('MISSING_FILE', 'referenced file does not exist', { path: relPath });
            }
            reads.add(relPath);
            return fs.readFileSync(absolute);
        },
        json(relPath, allowedRoot) {
            const bytes = this.bytes(relPath, allowedRoot);
            try {
                return { bytes, value: JSON.parse(bytes.toString('utf8')) };
            } catch (error) {
                throw new ProjectionError('INVALID_JSON', error.message, { path: relPath });
            }
        },
        exists(relPath, allowedRoot) {
            const absolute = resolveRepoPath(repoRoot, relPath, allowedRoot);
            return fs.existsSync(absolute) && fs.statSync(absolute).isFile();
        }
    };
}

/** SHA-256 của nội dung với CRLF chuẩn hóa về LF (bất biến theo checkout Windows/Linux). */
export function lfDigest(bytes) {
    return bufferHashes(bytes)[1];
}

/**
 * Bản đồ path → tập hash frozen (historicalSnapshots của các evidence.json + manifest bổ sung).
 * - `base` (commit git): trust lấy từ commit đó như research CI — tệp đã sửa/thêm trong working tree không tự bảo lãnh được.
 * - không có base: trust từ working tree, chỉ phát hiện lỗi vô tình; mode `working_tree_self_attested`.
 */
export function loadFrozenTrust(repoRoot, config, { base = null } = {}) {
    const result = base
        ? trustFromBase({ base, git: makeGit(repoRoot), researchRoot: config.researchRoot, manifestPath: config.frozenManifest })
        : trustFromWorkingTree({
            researchRoot: path.join(repoRoot, ...config.researchRoot.split('/')),
            manifestPath: path.join(repoRoot, ...config.frozenManifest.split('/'))
        });
    if (result.problems.length) throw new ProjectionError('UNTRUSTED_MANIFEST', result.problems.join('; '));
    return { trust: result.trust, mode: base ? { mode: 'base_anchored', base } : { mode: 'working_tree_self_attested', base: null } };
}

/** Tệp phải có hash frozen và nội dung hiện tại phải khớp một hash đó (raw hoặc LF). */
export function assertFrozen(trust, relPath, bytes) {
    const trusted = trust.get(relPath);
    if (!trusted || trusted.size === 0) throw new ProjectionError('UNTRUSTED_FILE', 'file has no frozen hash', { path: relPath });
    if (!bufferHashes(bytes).some((h) => trusted.has(h))) {
        throw new ProjectionError('UNTRUSTED_FILE', 'file content does not match its frozen hash', { path: relPath });
    }
}
