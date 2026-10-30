import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// Import order matters for the byte-identity proof: the new module is loaded in this process before the grid is computed.
import { placeTuHoa, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import shipped from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { findStarOnChart } from '../src/engine/starNames.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';

const BACKEND = fileURLToPath(new URL('../', import.meta.url));
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const sha = (t) => createHash('sha256').update(t).digest('hex');

const DATES = [{ day: 1, month: 1, hour: 1 }, { day: 15, month: 6, hour: 7 }, { day: 30, month: 12, hour: 12 }];
const grid = [];
for (let stem = 0; stem < 10; stem++) {
    for (let branch = 1; branch <= 12; branch++) {
        if (stem % 2 !== (branch - 1) % 2) continue;
        for (const d of DATES) for (const gender of [1, -1]) grid.push([stem, branch, d.day, d.month, d.hour, gender]);
    }
}

const CHILD_SCRIPT = `
import { createHash } from 'node:crypto';
import { calculateTuVi } from './src/engine/tuviRules.mjs';
const dates = ${JSON.stringify(DATES)};
const out = [];
for (let stem = 0; stem < 10; stem++) for (let branch = 1; branch <= 12; branch++) {
  if (stem % 2 !== (branch - 1) % 2) continue;
  for (const d of dates) for (const g of [1, -1]) out.push(JSON.stringify(calculateTuVi(stem, branch, d.day, d.month, d.hour, g)));
}
process.stdout.write(createHash('sha256').update(out.join('\\n')).digest('hex'));
`;

test('grid has 60 valid pairs x 3 dates x 2 genders', () => {
    assert.equal(grid.length, 60 * 3 * 2);
});

test('chart output is byte-identical with and without the profile module loaded', () => {
    const child = spawnSync(process.execPath, ['--input-type=module', '-e', CHILD_SCRIPT], { cwd: BACKEND, encoding: 'utf8' });
    assert.equal(child.status, 0, child.stderr);
    const digest = sha(grid.map((a) => JSON.stringify(calculateTuVi(...a))).join('\n'));
    assert.equal(digest, child.stdout.trim());
});

const MARKERS = { hoa_loc: 'Hóa Lộc', hoa_quyen: 'Hóa Quyền', hoa_khoa: 'Hóa Khoa', hoa_ky: 'Hóa Kỵ' };
const CATALOG = listCatalogStars();

function palaceStarsOf(chart) {
    const out = {};
    for (const s of CATALOG) {
        for (const hit of findStarOnChart(chart.boxes, s.displayName)) (out[String(hit.index)] ??= []).push(s.starId);
    }
    return out;
}

test('RUNTIME_ENGINE placement equals the engine Hóa markers on every grid chart', () => {
    for (const args of grid) {
        const chart = calculateTuVi(...args);
        const placed = placeTuHoa('RUNTIME_ENGINE', args[0], palaceStarsOf(chart));
        for (const { slot, palaceKey } of placed) {
            const engine = findStarOnChart(chart.boxes, MARKERS[slot]).map((h) => String(h.index));
            assert.notEqual(palaceKey, null, `args ${JSON.stringify(args)} ${slot}: carrier missing from chart`);
            assert.deepEqual(engine, [palaceKey], `args ${JSON.stringify(args)} ${slot}`);
        }
    }
});

test('tuHoaMap.json is unchanged and equals the RUNTIME_ENGINE trace hash', () => {
    const text = fs.readFileSync(ROOT + 'backend/src/data/tuHoaMap.json', 'utf8').replaceAll('\r\n', '\n');
    const runtime = shipped.profiles.find((p) => p.profileId === 'RUNTIME_ENGINE');
    const packet = JSON.parse(fs.readFileSync(ROOT + 'docs/knowledge/research/v3-d3-tuhoa-authority/tuhoa-authority.json', 'utf8'));
    assert.equal(sha(text), runtime.trace.lfSha256);
    assert.equal(runtime.trace.lfSha256, packet.inputs.find((i) => i.key === 'runtime').sha256);
});

const FIXTURES = [
    ['FX-CANH-1', [6, 1, 1, 1, 1], 'quanshu-ming-w1-ai', 'hoa_khoa', 'thai_am', '12', 'thien_dong', '2'],
    ['FX-CANH-1', [6, 1, 1, 1, 1], 'quanshu-ming-w1-ai', 'hoa_ky', 'thien_dong', '2', 'thien_tuong', '3'],
    ['FX-CANH-2', [6, 1, 1, 1, 10], 'quanshu-ming-w1-ai', 'hoa_khoa', 'thai_am', '7', 'thien_dong', '7'],
    ['FX-NHAM-1', [8, 1, 1, 1, 1], 'quanshu-qing-ws2', 'hoa_khoa', 'ta_phu', '5', 'thien_phu', '6'],
    ['FX-NHAM-2', [8, 1, 5, 1, 1], 'quanshu-qing-ws2', 'hoa_khoa', 'ta_phu', '5', 'thien_phu', '5'],
    ['FX-TAN-1', [7, 2, 1, 1, 1], 't1-tan-bien-8-23', 'hoa_quyen', 'thai_duong', '2', 'thien_luong', '6'],
    ['FX-TAN-2', [7, 2, 1, 1, 2], 't1-tan-bien-8-23', 'hoa_quyen', 'thai_duong', '4', 'thien_luong', '4']
];

for (const [name, [stem, branch, day, month, hour], profile, slot, rtStar, rtPalace, pStar, pPalace] of FIXTURES) {
    test(`${name} ${profile} ${slot} lands where the packet recorded`, () => {
        const chart = calculateTuVi(stem, branch, day, month, hour, 1);
        const stars = palaceStarsOf(chart);
        const hint = ' (engine star placement changed; do not edit the expectation silently)';
        const rt = placeTuHoa('RUNTIME_ENGINE', stem, stars).find((x) => x.slot === slot);
        const pr = placeTuHoa(profile, stem, stars).find((x) => x.slot === slot);
        assert.equal(rt.carrierStarId, rtStar);
        assert.equal(pr.carrierStarId, pStar);
        assert.equal(tuHoaCarrier(profile, stem, slot), pStar);
        assert.equal(rt.palaceKey, rtPalace, `${name} runtime palace${hint}`);
        assert.equal(pr.palaceKey, pPalace, `${name} profile palace${hint}`);
        assert.equal(rt.palaceKey === pr.palaceKey, rtPalace === pPalace);
    });
}
