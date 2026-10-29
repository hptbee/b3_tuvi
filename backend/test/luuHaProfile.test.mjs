// Lưu Hà birth-year-stem convention (issue #236, decision OD-CALC-LH-01 in docs/tuvi/TU_VI_SCHOOL_VARIANTS.md).
// Expected values come from independent evidence, never from engine output:
// - T1 table: Tân Biên p.16 §8.31 as frozen in docs/knowledge/research/v3-luu-ha-source-authority/contract.json (sourceTable);
// - legacy table: the initial-commit literal recorded in the same contract (legacyTable);
// - ten real inputs: that packet's fixtures.json, whose stems come from an independent calendar pipeline and whose
//   expected branches are literal p.16 lookups. The frozen research files are read, not copied.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { DEFAULT_SCHOOL, LUU_HA_TABLES, resolveSchool } from '../src/engine/schoolProfile.js';
import { createApp } from '../src/app.js';

const packet = new URL('../../docs/knowledge/research/v3-luu-ha-source-authority/', import.meta.url);
const contract = JSON.parse(fs.readFileSync(fileURLToPath(new URL('contract.json', packet)), 'utf8'));
const fixtures = JSON.parse(fs.readFileSync(fileURLToPath(new URL('fixtures.json', packet)), 'utf8'));

const T1 = 't1-tan-bien-8-31';
const LEGACY = 'b3-legacy-initial';
const BRANCH = contract.branchOrder; // Tý-zero order
const branchOfBox = (box) => box - 1; // engine boxes are one-based (Tí = 1)
const luuHaBoxes = (chart) => Object.entries(chart.boxes).filter(([, box]) => [...box.majorStars, ...box.goodStars, ...box.badStars]
    .some((name) => name.replace(/ \([^)]*\)$/, '') === 'Lưu Hà')).map(([key]) => Number(key));
const chartFor = (stem, profile, { chi = 0, day = 15, month = 6, hour = 4, gender = 1 } = {}) => calculateTuVi(stem, chi, day, month, hour, gender, false, profile);
const starsOf = (chart) => Object.fromEntries(Object.entries(chart.boxes).map(([key, box]) => [key,
    [...box.majorStars, ...box.goodStars, ...box.badStars].filter((name) => !name.startsWith('Lưu Hà')).sort()]));

// 1. Convention identity: T1 is the default; both tables are exactly the source/legacy tables.
assert.equal(DEFAULT_SCHOOL.luuHaTable, T1);
assert.deepEqual(LUU_HA_TABLES[T1].map(branchOfBox), contract.sourceTable);
assert.deepEqual(LUU_HA_TABLES[LEGACY].map(branchOfBox), contract.legacyTable);
assert.deepEqual(Object.keys(LUU_HA_TABLES).sort(), [LEGACY, T1].sort(), 'no third, unsourced table');

// 2. All ten stems: exactly one Lưu Hà, at the source branch; three changed cells, seven unchanged controls.
const changed = [];
for (let stem = 0; stem <= 9; stem += 1) {
    const t1 = chartFor(stem);
    const legacy = chartFor(stem, { luuHaTable: LEGACY });
    assert.deepEqual(luuHaBoxes(t1).map(branchOfBox), [contract.sourceTable[stem]], `T1 ${contract.stemOrder[stem]}`);
    assert.deepEqual(luuHaBoxes(legacy).map(branchOfBox), [contract.legacyTable[stem]], `legacy ${contract.stemOrder[stem]}`);
    assert.equal(t1.luuHaTable, T1);
    assert.equal(legacy.luuHaTable, LEGACY);
    assert.equal(t1.schoolId, legacy.schoolId, 'the table is a convention key inside the same school profile');
    if (contract.sourceTable[stem] !== contract.legacyTable[stem]) changed.push(stem);
    // No other star moves when only the Lưu Hà table differs.
    assert.deepEqual(starsOf(t1), starsOf(legacy), `${contract.stemOrder[stem]}: other placements unchanged`);
}
assert.deepEqual(changed, contract.disputedStemIndices, 'exactly Đinh, Canh, Tân differ');
assert.deepEqual(changed.map((s) => [BRANCH[contract.legacyTable[s]], BRANCH[contract.sourceTable[s]]]),
    [['Thân', 'Thìn'], ['Mão', 'Thân'], ['Thìn', 'Mão']]);

// 3. The lookup is by birth-year stem only: year branch, month, day, hour and sex never move it.
for (const stem of [3, 6, 7]) {
    const expected = [contract.sourceTable[stem]];
    for (const variant of [{ chi: 5 }, { chi: 11, gender: -1 }, { hour: 1 }, { hour: 12, month: 1 }, { day: 1, month: 12, gender: -1 }]) {
        assert.deepEqual(luuHaBoxes(chartFor(stem, undefined, variant)).map(branchOfBox), expected, `${contract.stemOrder[stem]} ${JSON.stringify(variant)}`);
    }
}

// 4. Invalid operands and unknown profiles are rejected, never defaulted or blended.
for (const stem of [-1, 10, 1.5, NaN, undefined, null, '3']) assert.throws(() => chartFor(stem), RangeError, `stem ${String(stem)}`);
for (const table of ['tan-bien', 'legacy', '', null, undefined, 'T1-TAN-BIEN-8-31', '__proto__']) {
    assert.throws(() => resolveSchool({ luuHaTable: table }), RangeError, `table ${String(table)}`);
    assert.throws(() => chartFor(3, { luuHaTable: table }), RangeError);
}
assert.equal(resolveSchool().luuHaTable, T1);
assert.equal(resolveSchool({ chuMenhBy: 'menhChi' }).luuHaTable, T1, 'other school keys keep the default table');

// 5. HTTP: the ten independent real inputs through the public chart route (calendar conversion included).
//    The route always uses the default convention; it exposes the table id; branch → palace follows the chart.
const app = createApp({ publicRateLimit: { limit: 1000 } });
const server = await new Promise((resolve) => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
try {
    assert.equal(fixtures.length, 10);
    assert.deepEqual([...new Set(fixtures.map((f) => f.stem))].sort((a, b) => a - b), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 'every stem covered');
    for (const f of fixtures) {
        assert.equal(f.yearBoundary, 'LUNAR_NEW_YEAR');
        const [year, month, day] = f.solar.split('-').map(Number);
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/charts/generate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ day, month, year, hour: f.civilHour, gender: f.sex === 'male' ? 1 : -1 })
        });
        assert.equal(response.status, 200, f.id);
        const body = await response.json();
        // Input identity first: the server's lunar year stem must be the independently derived stem.
        assert.equal(body.lunarInfo.canIndex, f.stem, `${f.id}: stem identity`);
        assert.equal(body.tuviInfo.luuHaTable, T1, f.id);
        assert.deepEqual(luuHaBoxes(body.tuviInfo).map(branchOfBox), [f.expectation.branch], `${f.id}: T1 branch`);
        const palace = body.normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === 'luu_ha'));
        assert.equal(palace.branchId - 1, f.expectation.branch, `${f.id}: normalized branch`);
        assert.equal(body.normalizedChart.palaces.flatMap((p) => p.stars).filter((s) => s.starId === 'luu_ha').length, 1, `${f.id}: one luu_ha`);
        // Consistency with the engine's own palace mapping, not independent evidence.
        assert.equal(palace.functionLabel, body.tuviInfo.boxes[palace.branchId].cungName.split(' / ')[0], `${f.id}: function palace from the chart mapping`);
    }
    // Year boundary: the birth stem changes at Tết (1991-02-15, Tân Mùi), not at Lập Xuân (about 1991-02-04).
    // 1991-02-10 is still Canh Ngọ; 1991-02-16 is Tân Mùi. Both are disputed cells.
    for (const [day, stem] of [[10, 6], [16, 7]]) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/api/charts/generate`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ day, month: 2, year: 1991, hour: 12, gender: 1 })
        });
        const body = await response.json();
        assert.equal(body.lunarInfo.canIndex, stem, `1991-02-${day}: stem follows Tết`);
        assert.deepEqual(luuHaBoxes(body.tuviInfo).map(branchOfBox), [contract.sourceTable[stem]], `1991-02-${day}: T1 cell of ${contract.stemOrder[stem]}`);
    }
} finally {
    await new Promise((resolve) => server.close(resolve));
}

console.log('luuHaProfile tests passed');
