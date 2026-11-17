// Compare only chart metadata from a pinned release asset; never emit or import generated interpretations.
import { createHash } from 'node:crypto';
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createZstdDecompress } from 'node:zlib';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { castChart } from '../../docs/knowledge/research/v3-p2-ref001-star-specs/tools/verify-lib.mjs';

export const ASSET_SHA256 = 'a3d98a20e63dd170a3b0c5d2ef3b3c59af2fbcf80e14c78d7f254c718801e332';
const NAMES = Object.freeze({ '紫微': 'tu_vi', '天府': 'thien_phu', '太阳': 'thai_duong', '武曲': 'vu_khuc', '天同': 'thien_dong', '廉贞': 'liem_trinh', '太阴': 'thai_am', '贪狼': 'tham_lang', '巨门': 'cu_mon', '天相': 'thien_tuong', '天机': 'thien_co', '天梁': 'thien_luong', '七杀': 'that_sat', '破军': 'pha_quan' });

export function compareRecord(record) {
    const { y, m, d, h, g, ms } = record;
    if (y !== 1960 || m !== 1 || d !== 1 || !Number.isInteger(h) || h < 0 || h > 11 || !['male', 'female'].includes(g) || (ms !== null && !Object.hasOwn(NAMES, ms))) throw new Error('Unexpected sample record');
    const chart = castChart({ year: y, month: m, day: d, hour: h * 2, gender: g === 'male' ? 1 : -1 });
    const palace = chart.palaces.find((item) => item.functionId === 'menh');
    if (!palace) throw new Error('B3 Mệnh palace missing');
    const first = palace.stars.find((star) => star.category === 'chinh_tinh')?.starId ?? null;
    return { hourBranchIndex: h, gender: g, upstreamFirst: ms === null ? null : NAMES[ms], b3First: first, equal: (ms === null ? null : NAMES[ms]) === first };
}

export async function run(assetPath) {
    const bytes = readFileSync(assetPath);
    if (createHash('sha256').update(bytes).digest('hex') !== ASSET_SHA256) throw new Error('Release asset hash mismatch');
    const stream = createReadStream(assetPath).pipe(createZstdDecompress());
    const lines = createInterface({ input: stream });
    const results = [];
    try {
        for await (const line of lines) {
            results.push(compareRecord(JSON.parse(line)));
            if (results.length === 24) break;
        }
    } finally { lines.close(); stream.destroy(); }
    if (results.length !== 24 || new Set(results.map((item) => `${item.hourBranchIndex}:${item.gender}`)).size !== 24) throw new Error('Expected all 12 hour branches and both genders');
    return { releaseTag: 'v4.0-13d', asset: 'year-1960.jsonl.zst', assetSha256: ASSET_SHA256, sample: 'first 24 records: 1960-01-01, 12 double-hour indices × two genders', scope: 'first Mệnh major star only; computational sample, not classical evidence', compared: results.length, equal: results.filter((item) => item.equal).length, differences: results.filter((item) => !item.equal) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try {
        if (process.argv.length !== 3) throw new Error('Usage: node scripts/research/compare-external-chart-sample.mjs <year-1960.jsonl.zst>');
        const result = await run(process.argv[2]);
        console.log(JSON.stringify(result, null, 2));
    } catch (error) { console.error(error.message); process.exitCode = 1; }
}
