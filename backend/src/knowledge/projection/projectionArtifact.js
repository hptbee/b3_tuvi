/**
 * Lớp D — artifact projection: JSON chuẩn tắc, digest, kiểm tra, ghi nguyên tử và bộ truy cập có cổng.
 * Artifact là dữ liệu NGHIÊN CỨU (usage research_only). Không route công khai nào đọc nó trong Sprint 2.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { assertFormationEvidence } from './wave3Formation.js';
import { SUPPORTING_PACKETS, assertSupportingEvidence, supportingInputManifest } from './wave3Supporting.js';
import { evaluateClaimRelease, evaluateRecordRelease } from './releasePolicy.js';

export const PROJECTION_FORMAT = 'b3.research-projection/1';
export const PROJECTION_FORMAT_V2 = 'b3.research-projection/2';
/** Opt-in Phase B extension of V2: V2 content plus `supportingEvidence`. Older readers reject this identifier. */
export const PROJECTION_FORMAT_V2_SUPPORTING = 'b3.research-projection/2+supporting/1';
const EXTENSION_ROOT_KEYS = ['formatVersion', 'usage', 'publicApiExposure', 'builder', 'releasePolicyVersion', 'inputs', 'packets', 'counts',
    'records', 'rejected', 'cells', 'claims', 'formationEvidence', 'supportingEvidence', 'contentDigest'];
const EXTENSION_INPUT_KEYS = ['researchCiConfig', 'sourceRegistry', 'index', 'recordFiles', 'claimsRegistry', 'formationEvidence', 'supportingEvidence', 'trust'];

/** Sắp khóa object đệ quy để cùng nội dung luôn cho cùng chuỗi JSON. */
export function canonicalize(value) {
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalize(value[k])]));
    }
    return value;
}

const count = (items, pick) => items.filter(pick).length;

/** Mọi số đếm suy ra từ records/cells/claims; validator tính lại để phát hiện số liệu bị sửa. */
export function countsOf({ index, records, rejected, cells, claims }) {
    return {
        indexedRecords: index.indexedRecords,
        acceptedRecords: records.length,
        rejectedRecords: rejected.length,
        indexedCells: index.indexedCells,
        contextualCellsInIndex: index.contextualCells,
        cellsInProjection: cells.length,
        cellsWithConflicts: count(cells, (c) => c.conflictKinds.length > 0),
        recordsBySourceIdentity: {
            registeredOnly: count(records, (r) => r.sources.every((x) => x.identity === 'registered')),
            withProvisionalWitness: count(records, (r) => r.sources.some((x) => x.identity === 'provisional_witness'))
        },
        release: {
            records: {
                researchStaging: count(records, (r) => r.release.uses.research_staging.allowed),
                internalInterpretation: count(records, (r) => r.release.internalAllowed),
                publicInterpretation: count(records, (r) => r.release.publicAllowed),
                withStatusAnomalies: count(records, (r) => r.release.anomalies.length > 0)
            },
            claims: {
                total: claims.length,
                internalInterpretation: count(claims, (c) => c.release.internalAllowed),
                publicInterpretation: count(claims, (c) => c.release.publicAllowed)
            }
        }
    };
}

/**
 * contentDigest phát hiện hỏng/sửa vô tình; nó KHÔNG xác thực (ai cũng tính lại được). Quyền công khai vì vậy
 * không bao giờ dựa vào artifact đơn lẻ (xem publicEligibleEntries).
 */
export function digestOf(projection) {
    const { contentDigest, ...rest } = projection;
    return crypto.createHash('sha256').update(JSON.stringify(canonicalize(rest))).digest('hex');
}

export function serializeProjection(projection) {
    return `${JSON.stringify(canonicalize(projection), null, 1)}\n`;
}

/** Kiểm tra cấu trúc, digest, và đánh giá lại quyền từ trạng thái thô (phát hiện cờ quyền bị sửa tay). */
export function validateProjection(projection) {
    const errors = [];
    if (!projection || typeof projection !== 'object') return { ok: false, errors: ['projection must be an object'] };
    if (![PROJECTION_FORMAT, PROJECTION_FORMAT_V2, PROJECTION_FORMAT_V2_SUPPORTING].includes(projection.formatVersion)) errors.push(`unsupported formatVersion ${JSON.stringify(projection.formatVersion)}`);
    if (projection.formatVersion === PROJECTION_FORMAT_V2_SUPPORTING) {
        // Extension format only: closed root, inputs and packets key sets (existing formats keep their acceptance).
        const closed = (value, allowed, label) => {
            const extra = Object.keys(value && typeof value === 'object' ? value : {}).filter(key => !allowed.includes(key));
            if (extra.length) errors.push(`unexpected ${label} keys: ${extra.sort().join(', ')}`);
        };
        closed(projection, EXTENSION_ROOT_KEYS, 'root');
        closed(projection.inputs, EXTENSION_INPUT_KEYS, 'inputs');
        closed(projection.packets, ['ingested', 'recognizedNotIngested'], 'packets');
        try {
            const evidence = assertSupportingEvidence(projection.supportingEvidence);
            if (!isDeepStrictEqual(projection.inputs?.supportingEvidence, supportingInputManifest(evidence))) errors.push('supporting input manifest mismatch');
            for (const expected of SUPPORTING_PACKETS) {
                const packets = projection.packets?.ingested?.filter(packet => packet.packetType === expected.packetType);
                if (packets?.length !== 1 || packets[0].version !== expected.version || packets[0].entry !== expected.entry
                    || packets[0].category !== expected.category) errors.push(`supporting adapter registry mismatch ${expected.packetType}`);
            }
        } catch (error) { errors.push(`invalid supporting evidence: ${error.message}`); }
    } else if (Object.hasOwn(projection, 'supportingEvidence') || Object.hasOwn(projection.inputs || {}, 'supportingEvidence')
        || projection.packets?.ingested?.some?.(packet => SUPPORTING_PACKETS.some(p => p.packetType === packet?.packetType))) {
        errors.push('supporting evidence requires the supporting-evidence extension format');
    }
    if (projection.formatVersion === PROJECTION_FORMAT_V2 || projection.formatVersion === PROJECTION_FORMAT_V2_SUPPORTING) {
        try {
            const evidence = assertFormationEvidence(projection.formationEvidence);
            if (!isDeepStrictEqual(projection.inputs?.formationEvidence, evidence.inputs.map(({ path, sha256 }) => ({ path, sha256 })))) errors.push('formation input manifest mismatch');
            const packets = projection.packets?.ingested?.filter(packet => packet.packetType === 'wave3-formation-evidence');
            if (packets?.length !== 1 || packets[0].version !== 1 || packets[0].entry !== evidence.inputs[0].path) errors.push('formation adapter registry mismatch');
        } catch (error) { errors.push(`invalid formation evidence: ${error.message}`); }
    } else if (Object.hasOwn(projection, 'formationEvidence') || Object.hasOwn(projection.inputs || {}, 'formationEvidence')) {
        errors.push('formation evidence requires V2');
    }
    if (projection.usage !== 'research_only') errors.push('usage must be research_only');
    if (projection.publicApiExposure !== 'none') errors.push('publicApiExposure must be none');
    if (typeof projection.contentDigest !== 'string' || projection.contentDigest !== digestOf(projection)) errors.push('contentDigest mismatch');
    const records = Array.isArray(projection.records) ? projection.records : null;
    const claims = Array.isArray(projection.claims) ? projection.claims : null;
    if (!records) errors.push('records[] missing');
    if (!claims) errors.push('claims[] missing');
    if (records) {
        const ids = records.map((r) => r?.recordId);
        if (new Set(ids).size !== ids.length) errors.push('duplicate recordId');
        if ([...ids].sort().join('\n') !== ids.join('\n')) errors.push('records are not in deterministic order');
        for (const r of records) {
            if (!isDeepStrictEqual(r?.release, evaluateRecordRelease(r?.verification?.releaseInput))) errors.push(`release of ${r?.recordId} does not match policy`);
        }
    }
    if (claims) {
        const claimIds = claims.map((c) => c?.claimId);
        if (new Set(claimIds).size !== claimIds.length) errors.push('duplicate claimId');
        for (const c of claims) {
            // The binding verifiers only bind withheld claims, so a "bound" non-withheld claim cannot come from a build.
            if (c?.releaseInput?.binding?.ok === true && c.releaseInput.releasePermission !== 'withheld') errors.push(`claim ${c.claimId} has an impossible binding state`);
            const input = c?.releaseInput || {};
            if (!isDeepStrictEqual(c?.release, evaluateClaimRelease(input, input.binding))) errors.push(`release of claim ${c?.claimId} does not match policy`);
        }
    }
    if (records && claims && Array.isArray(projection.cells) && Array.isArray(projection.rejected)) {
        try {
            const expected = countsOf({ index: { indexedRecords: projection.counts?.indexedRecords, indexedCells: projection.counts?.indexedCells, contextualCells: projection.counts?.contextualCellsInIndex }, records, rejected: projection.rejected, cells: projection.cells, claims });
            if (!isDeepStrictEqual(projection.counts, expected)) errors.push('counts do not match records, cells and claims');
        } catch {
            errors.push('counts cannot be recomputed');
        }
    }
    return { ok: errors.length === 0, errors };
}

/**
 * Ghi nguyên tử: kiểm tra trước, ghi tệp tạm cùng thư mục, rồi rename. Lỗi ở bất kỳ bước nào giữ nguyên artifact cũ.
 */
export function writeProjectionAtomic(file, projection) {
    const check = validateProjection(projection);
    if (!check.ok) throw new Error(`refusing to publish an invalid projection: ${check.errors.join('; ')}`);
    // The supporting extension may never occupy a conventional V1/V2 artifact name (research-projection.v<N>.json,
    // any case). V1/V2 writes keep their previous behaviour, including writing V2 to a file named ...v1.json.
    if (projection.formatVersion === PROJECTION_FORMAT_V2_SUPPORTING && /^research-projection\.v[0-9]+\.json$/i.test(path.basename(file))) {
        throw new Error(`refusing to write ${projection.formatVersion} to ${path.basename(file)}`);
    }
    const text = serializeProjection(projection);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}-${crypto.randomBytes(4).toString('hex')}`;
    try {
        const fd = fs.openSync(tmp, 'wx');
        try {
            fs.writeFileSync(fd, text, 'utf8');
            fs.fsyncSync(fd);
        } finally {
            fs.closeSync(fd);
        }
        fs.renameSync(tmp, file);
    } catch (error) {
        fs.rmSync(tmp, { force: true });
        throw error;
    }
    return text;
}

/** Đọc artifact; ném lỗi nếu không hợp lệ (không bao giờ trả về projection hỏng). */
export function readProjectionArtifact(file) {
    const projection = JSON.parse(fs.readFileSync(file, 'utf8'));
    const check = validateProjection(projection);
    if (!check.ok) throw new Error(`invalid research projection ${file}: ${check.errors.join('; ')}`);
    return projection;
}

/**
 * Bộ lọc duy nhất cho mọi consumer công khai tương lai: chỉ trả hồ sơ/claim mà chính sách (đánh giá lại từ trạng
 * thái thô) cho phép public VÀ cờ đã lưu đồng ý. Với chính sách hiện tại kết quả rỗng.
 */
export function publicEligibleEntries(projection) {
    const check = validateProjection(projection);
    if (!check.ok) throw new Error(`invalid research projection: ${check.errors.join('; ')}`);
    // Working-tree trust is self-attested (a planted evidence.json can vouch for edited files); never public.
    if (projection.inputs?.trust?.mode !== 'base_anchored') return { records: [], claims: [], refused: 'trust_not_base_anchored' };
    return {
        records: projection.records.filter((r) => r.release.publicAllowed === true
            && evaluateRecordRelease(r.verification.releaseInput).publicAllowed === true),
        claims: projection.claims.filter((c) => c.release.publicAllowed === true
            && evaluateClaimRelease(c.releaseInput, c.releaseInput.binding).publicAllowed === true)
    };
}
