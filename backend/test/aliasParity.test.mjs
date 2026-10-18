import assert from 'node:assert/strict';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { normalizeChart, toLegacyBoxes } from '../src/engine/normalizeChart.js';
import { resolveStar, listCatalogStars } from '../src/engine/starCatalog.js';
import { cleanStarName, getStarsInBox, getStarRecords, findStarOnChart, palaceHasStar } from '../src/engine/starNames.js';
import { matchCombinations, matchLegacyCombinations } from '../src/engine/combinationMatch.js';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { formulaByName, resolveRuntime } from '../src/data/formulaV1.mjs';
import catalog from '../src/data/combinations.json' with { type: 'json' };

const name = 'Tả Hữu Đồng Cung';
const selected = catalog.filter((entry) => entry.name === name);
const rule = resolveRuntime(formulaByName(name)).rule;
const lunar = solarToLunar(15, 5, 1984);
const natal = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay,
    lunar.lunarMonth, hourBranchIndex(19), 1, lunar.isLeapMonth);
assert.equal(lunar.lunarMonth, 4);
assert.equal(natal.menh, 8);
const context = (boxes) => ({ boxes, menhIndex: natal.menh, menhChi: boxes[natal.menh].chiName });
const chartOf = (boxes) => normalizeChart({ tuviInfo: { ...natal, boxes }, lunarInfo: lunar });
const baselineModern = matchCombinations(context(natal.boxes), catalog);
const baselineLegacy = matchLegacyCombinations(context(natal.boxes), catalog);
assert.ok(baselineModern.some((entry) => entry.name === name));
assert.ok(baselineLegacy.some((entry) => entry.name === name));

for (const spelling of ['Tả Phù', 'Tả Phụ']) {
    const boxes = structuredClone(natal.boxes);
    for (const box of Object.values(boxes)) {
        box.goodStars = box.goodStars.map((star) => star.replace('Tả Phù', spelling));
    }
    // Real natal placement, with only the display spelling substituted.
    assert.deepEqual(matchLegacyCombinations(context(boxes), catalog), baselineLegacy);
    assert.deepEqual(matchCombinations(context(boxes), catalog), baselineModern);
    const before = JSON.stringify(boxes);
    const chart = chartOf(boxes);
    const physical = chart.palaces.flatMap((palace) => palace.stars).filter((star) => star.starId === 'ta_phu');
    assert.equal(physical.length, 1);
    assert.equal(physical[0].palaceId, '8');
    assert.equal(physical[0].displayName, spelling);
    assert.equal(physical[0].canonicalName, 'Tả Phù');
    assert.equal(physical[0].brightness, null);
    assert.deepEqual(toLegacyBoxes(chart)[8].goodStars, boxes[8].goodStars);
    assert.ok(evaluateRule(chart, rule));
    assert.ok(evaluateRule(chart, { ...rule, samePalace: [spelling, 'Hữu Bật'] }));
    assert.equal(palaceHasStar(boxes[8], spelling), true);
    assert.equal(palaceHasStar(boxes[8], 'Tả Phù'), true);
    assert.equal(palaceHasStar(boxes[8], 'Tả Phụ'), true);
    for (const query of ['Tả Phù', 'Tả Phụ']) {
        const hits = findStarOnChart(boxes, query);
        assert.equal(hits.length, 1);
        assert.equal(hits[0].index, 8);
        assert.equal(hits[0].raw, spelling);
        assert.equal(hits[0].name, 'Tả Phù');
    }
    assert.equal(getStarsInBox(boxes[8]).filter((star) => star === 'Tả Phù').length, 1);
    const records = getStarRecords(boxes[8]).filter((star) => star.name === 'Tả Phù');
    assert.deepEqual(records, [{ raw: spelling, name: 'Tả Phù', brightness: '' }]);
    assert.equal(JSON.stringify(boxes), before);

    // Synthetic missing-partner mutation must stay negative in both paths.
    const missing = structuredClone(boxes);
    missing[8].goodStars = missing[8].goodStars.filter((star) => star !== 'Hữu Bật');
    assert.deepEqual(matchCombinations(context(missing), selected), []);
    assert.deepEqual(matchLegacyCombinations(context(missing), selected), []);
    assert.equal(evaluateRule(chartOf(missing), rule), null);

    // Synthetic wrong-placement mutation cannot become same-palace through aliasing.
    const moved = structuredClone(boxes);
    moved[8].goodStars = moved[8].goodStars.filter((star) => star !== spelling);
    moved[9].goodStars.push(spelling);
    assert.deepEqual(matchCombinations(context(moved), selected), []);
    assert.deepEqual(matchLegacyCombinations(context(moved), selected), []);
    assert.equal(evaluateRule(chartOf(moved), rule), null);
}

const starCount = listCatalogStars().length;
for (const spelling of ['Tả Phù', 'Tả Phụ']) {
    for (const mark of ['M', 'V', 'Đ', 'B', 'H']) {
        const raw = `${spelling} (${mark})`;
        const resolved = resolveStar(raw);
        assert.equal(resolved.starId, 'ta_phu');
        assert.equal(resolved.canonicalName, 'Tả Phù');
        assert.equal(resolved.displayName, raw);
        assert.equal(resolved.brightness, mark);
        assert.equal(cleanStarName(raw), 'Tả Phù');
        assert.deepEqual(getStarRecords({ goodStars: [{ name: raw }] }),
            [{ raw, name: 'Tả Phù', brightness: mark }]);
    }
}
assert.equal(listCatalogStars().length, starCount);
assert.equal(listCatalogStars().filter((star) => star.starId === 'ta_phu').length, 1);
for (const [left, right] of [['Quan Phù', 'Quan Phủ'], ['Tả Phụ', 'Hữu Bật'], ['Thiên Không', 'Địa Không']]) {
    assert.notEqual(resolveStar(left).starId, resolveStar(right).starId);
    assert.notEqual(cleanStarName(left), cleanStarName(right));
}
for (const unknown of ['Tả Phu', 'Tả Phụ trợ', 'constructor', '__proto__']) {
    assert.equal(cleanStarName(unknown), unknown);
    assert.equal(resolveStar(unknown).status, 'unknown');
}
for (const [raw, canonical] of [['Hỏa tinh', 'Hỏa Tinh'], ['Linh tinh', 'Linh Tinh']]) {
    assert.equal(cleanStarName(raw), canonical);
    assert.equal(resolveStar(raw).starId, resolveStar(canonical).starId);
}

// A malformed duplicated input remains two raw records. Canonicalization is
// deliberately not a deduplication policy, especially for conflicting brightness.
const mixed = { goodStars: ['Tả Phù (M)', 'Tả Phụ (H)'] };
assert.deepEqual(getStarsInBox(mixed), ['Tả Phù', 'Tả Phù']);
assert.deepEqual(getStarRecords(mixed), [
    { raw: 'Tả Phù (M)', name: 'Tả Phù', brightness: 'M' },
    { raw: 'Tả Phụ (H)', name: 'Tả Phù', brightness: 'H' }
]);
const malformed = structuredClone(natal.boxes);
malformed[8].goodStars = malformed[8].goodStars.filter((star) => star !== 'Tả Phù').concat(mixed.goodStars);
const mixedChart = chartOf(malformed);
const mixedInstances = mixedChart.palaces[7].stars.filter((star) => star.starId === 'ta_phu');
assert.equal(mixedInstances.length, 2);
assert.equal(new Set(mixedInstances.map((star) => star.instanceId)).size, 2);
assert.deepEqual(mixedInstances.map((star) => [star.displayName, star.brightness]),
    [['Tả Phù (M)', 'M'], ['Tả Phụ (H)', 'H']]);
assert.equal(resolveRuntime(formulaByName(name)).publicInterpretationAllowed, true);
console.log('alias parity: shared identities, real matcher parity, negative placements, preserved raw spelling/brightness and explicit malformed duplicate handling');
