import assert from 'node:assert/strict';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { evaluateNormalizedFormulas, matchCombinations, matchLegacyCombinations, resolveCheckIndices } from '../src/engine/combinationMatch.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };

// Synthetic structural witnesses, not evidence of an achievable natal chart or source approval.
const branchNames = ['Tí','Sửu','Dần','Mão','Thìn','Tị','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const boxes = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, {
    cungName: i === 2 ? 'MỆNH' : 'PHÚC ĐỨC', chiName: branchNames[i], majorStars: [], goodStars: [], badStars: []
}]));
boxes[3].majorStars = ['Tử Vi (M)', 'Thiên Phủ (M)'];
const combo = catalog.filter(c => c.name === 'Tử Phủ Đồng Cung');
const input = { boxes, menhIndex: 3 };
const chart = normalizeChart({ tuviInfo: { boxes, menh: 3 } });
assert.equal(matchCombinations(input, combo).length, 1);
assert.equal(evaluateNormalizedFormulas(chart, combo).length, 1);
for (const mutate of [
    c => { c.palaces[1] = structuredClone(c.palaces[0]); },
    c => { c.palaces[1].id = '1'; },
    c => { c.palaces[2].branchName = 'Tí'; },
    c => { c.palaces[1].functionId = 'menh'; },
    c => { c.menhPalaceId = '2'; },
    c => { c.byStarId.tu_vi[0].palaceId = '2'; },
    c => { c.byStarId.tu_vi[0].brightness = 'H'; },
    c => { delete c.byStarId.thien_phu; },
    c => { c.palaces[1].stars.push(structuredClone(c.palaces[2].stars[0])); },
    c => { c.palaces[2].stars.push(structuredClone(c.palaces[2].stars[0])); },
    c => { c.palaces[2].stars = null; }
]) {
    const corrupted = structuredClone(chart);
    mutate(corrupted);
    assert.deepEqual(evaluateNormalizedFormulas(corrupted, combo), []);
}
const duplicateInput = structuredClone(input);
duplicateInput.boxes[2].majorStars.push('Tử Vi (M)');
assert.deepEqual(matchCombinations(duplicateInput, combo), []);
const missing = structuredClone(input);
delete missing.boxes[3].majorStars;
const noMajor = [{ name: 'Synthetic empty palace', logic_conditions: { require_no_major_at_menh: true } }];
assert.deepEqual(matchLegacyCombinations(missing, noMajor), []);
assert.deepEqual(matchCombinations(missing, catalog), []);
assert.deepEqual(matchCombinations({ ...input, menhIndex: 1.5 }, combo), []);
const malformed = structuredClone(input);
malformed.boxes[2].goodStars = 'Văn Xương';
assert.deepEqual(matchCombinations(malformed, combo), []);
assert.equal(resolveCheckIndices(['Tọa thủ', 'unknown'], 1), null);
const unknownPosition = [{ name: 'Synthetic unknown position', logic_conditions: { required_stars: ['Tử Vi'], positions: ['Tọa thủ', 'unknown'] } }];
assert.deepEqual(matchLegacyCombinations(input, unknownPosition), []);
console.log('formation structural boundary: malformed identities and unknown operands fail closed');

// Independent ring table: target, trine partners, opposite, flanks and six-pair partner.
// Formula clauses intentionally include the target in tam_hop; the relation API does not.
const ring = [
    [[5,9],7,[12,2],2], [[6,10],8,[1,3],1], [[7,11],9,[2,4],12],
    [[8,12],10,[3,5],11], [[9,1],11,[4,6],10], [[10,2],12,[5,7],9],
    [[11,3],1,[6,8],8], [[12,4],2,[7,9],7], [[1,5],3,[8,10],6],
    [[2,6],4,[9,11],5], [[3,7],5,[10,12],4], [[4,8],6,[11,1],3]
];
const { evaluateRule } = await import('../src/engine/ruleEngine.js');
for (let home = 1; home <= 12; home++) {
    const [trine, opposite, , partner] = ring[home - 1];
    const zones = { target: [home], tam_hop: [home, ...trine], tam_hop_partners: trine,
        tam_phuong_tu_chinh: [home, ...trine, opposite], opposite: [opposite],
        menh_or_opposite: [home, opposite], aspect: [...trine, opposite], nhi_hop: [partner],
        chart: [1,2,3,4,5,6,7,8,9,10,11,12] };
    for (let placement = 1; placement <= 12; placement++) {
        const sample = structuredClone(boxes);
        for (let i = 1; i <= 12; i++) {
            sample[i].cungName = i === home ? 'MỆNH' : 'PHÚC ĐỨC';
            sample[i].majorStars = [];
        }
        sample[placement].goodStars.push('Văn Xương');
        const witness = normalizeChart({ tuviInfo: { boxes: sample, menh: home } });
        for (const [at, expected] of Object.entries(zones)) {
            const rule = { id: 'geometry', target: 'menh', clauses: [{ stars: ['Văn Xương'], at }] };
            assert.equal(Boolean(evaluateRule(witness, rule)), expected.includes(placement), `${home}/${placement}/${at}`);
        }
    }
}
console.log('formation clause geometry: 1,296 independent ring assertions');

// Three deterministic engine-cast engineering fixtures exercise the complete inventory
// through both matcher entry points; they do not certify a source definition.
const { calculateTuVi } = await import('../src/engine/tuviRules.mjs');
assert.equal(catalog.length, 63);
assert.equal(new Set(catalog.map(c => c.name)).size, 63);
for (const args of [[0, 1, 1, 1, 1, 1], [6, 7, 15, 4, 3, 0, true], [8, 9, 7, 2, 4, 1]]) {
    const tv = calculateTuVi(...args);
    const context = { boxes: tv.boxes, menhIndex: tv.menh };
    const normalized = normalizeChart({ tuviInfo: { boxes: tv.boxes, menh: tv.menh } });
    const first = matchCombinations(context, catalog);
    assert.deepEqual(first, matchCombinations(context, catalog));
    assert.deepEqual(first, evaluateNormalizedFormulas(normalized, catalog));
    assert.ok(first.length > 0);
    assert.ok(first.every(hit => hit.sourceRef && hit.sourceProfile && hit.interpretationReleased === false));
}
console.log('formation inventory: three engine-cast inputs, deterministic across matcher entry points');
