// Read-only comparison of one pinned software table. No external code is executed.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const UPSTREAM_COMMIT = 'd4ae2ac231a47146d9e2801fc9a017d712cb3289';
export const UPSTREAM_FILE = 'lib/ziwei/constants.ts';
export const UPSTREAM_LF_SHA256 = '02f190b8e2718c202de239d57a7e26e0b7b8e1f5155ddce1dbfe92ca1d6eec4e';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const NAMES = Object.freeze({ '廉贞': 'liem_trinh', '破军': 'pha_quan', '武曲': 'vu_khuc', '太阳': 'thai_duong', '天机': 'thien_co', '天梁': 'thien_luong', '紫微': 'tu_vi', '太阴': 'thai_am', '天同': 'thien_dong', '文昌': 'van_xuong', '巨门': 'cu_mon', '贪狼': 'tham_lang', '右弼': 'huu_bat', '文曲': 'van_khuc', '左辅': 'ta_phu' });
const digest = (text) => createHash('sha256').update(text).digest('hex');
const slug = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('Đ', 'D').replaceAll('đ', 'd').toLowerCase().trim().replace(/\s+/g, '_');

export function parseUpstream(text) {
    const block = /export const SI_HUA_TABLE\s*:[^=]+\=\s*\{([\s\S]*?)\n\};/.exec(text)?.[1];
    if (!block) throw new Error('SI_HUA_TABLE not found');
    const rows = new Map();
    for (const line of block.split('\n')) {
        if (!line.trim()) continue;
        const match = /^\s*(\d):\s*\[([^\]]+)\],\s*(?:\/\/.*)?$/.exec(line);
        if (!match || rows.has(Number(match[1]))) throw new Error('Unexpected table row');
        const values = [...match[2].matchAll(/'([^']+)'/g)].map((item) => item[1]);
        if (values.length !== 4 || values.some((name) => !NAMES[name]) || match[2].replace(/'[^']+'|[\s,]/g, '')) throw new Error('Unknown or malformed table values');
        rows.set(Number(match[1]), values.map((name) => NAMES[name]));
    }
    if (rows.size !== 10 || Array.from({ length: 10 }, (_, i) => i).some((i) => !rows.has(i))) throw new Error('Expected ten unique stems');
    return rows;
}

export function compare(upstream, profile, engine) {
    const stems = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
    const slots = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
    if (JSON.stringify(profile.stems) !== JSON.stringify(stems) || JSON.stringify(profile.slots) !== JSON.stringify(slots)) throw new Error('Unexpected B3 stem or slot order');
    const rows = profile.profiles.find((item) => item.profileId === 'RUNTIME_ENGINE')?.rows;
    if (!rows) throw new Error('RUNTIME_ENGINE profile absent');
    const differences = [];
    for (let i = 0; i < 10; i++) {
        const a = upstream.get(i), b = rows[profile.stems[i]], c = engine[String(i)];
        if (!Array.isArray(a) || !Array.isArray(b) || !Array.isArray(c) || [a, b, c].some((row) => row.length !== 4)) throw new Error(`Invalid stem ${i}`);
        for (let j = 0; j < 4; j++) if (a[j] !== b[j] || b[j] !== slug(c[j])) differences.push({ stem: profile.stems[i], slot: profile.slots[j], upstream: a[j], profile: b[j], engine: slug(c[j]) });
    }
    return { compared: 40, differences };
}

export function run(upstreamRoot) {
    const dir = resolve(upstreamRoot);
    const head = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    if (head !== UPSTREAM_COMMIT) throw new Error(`Wrong upstream commit: ${head}`);
    const text = readFileSync(join(dir, UPSTREAM_FILE), 'utf8').replaceAll('\r\n', '\n');
    if (digest(text) !== UPSTREAM_LF_SHA256) throw new Error('Upstream file differs from pinned bytes');
    const profile = JSON.parse(readFileSync(join(ROOT, 'backend/src/knowledge/tuHoa/profiles.v1.json'), 'utf8'));
    const engine = JSON.parse(readFileSync(join(ROOT, 'backend/src/data/tuHoaMap.json'), 'utf8'));
    return { upstreamCommit: head, upstreamFile: UPSTREAM_FILE, upstreamLfSha256: UPSTREAM_LF_SHA256, status: 'COMPUTATIONAL_COMPARISON_NOT_CLASSICAL_AUTHORITY', ...compare(parseUpstream(text), profile, engine) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        if (process.argv.length !== 3) throw new Error('Usage: node scripts/research/compare-external-tuhoa.mjs <pinned-upstream-checkout>');
        const result = run(process.argv[2]);
        console.log(JSON.stringify(result, null, 2));
        if (result.differences.length) process.exitCode = 1;
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
