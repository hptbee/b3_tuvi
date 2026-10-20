// E-06: structural cross-palace operators in the Sprint 3B contract.
// Expected values are derived here from branch arithmetic on adapter facts (palace.branchId, palace.starIds), never from
// palaceRelation.js or the evaluator. Engineering observations of current placement, not interpretive goldens.
import assert from 'node:assert/strict';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';
import { validateInternalCondition } from '../src/knowledge/conditional/contract.js';
import { evaluateInternalCondition } from '../src/knowledge/conditional/evaluate.js';
import { syntheticChart, condition, profile } from './fixtures/conditionalChart.mjs';

const step = (b, k) => ((b - 1 + k) % 12 + 12) % 12 + 1;
// Lục hợp pairs Tý–Sửu, Dần–Hợi, Mão–Tuất, Thìn–Dậu, Tỵ–Thân, Ngọ–Mùi satisfy a + b ≡ 3 (mod 12) with Tý = 1.
const lucHop = b => Array.from({ length: 12 }, (_, i) => i + 1).find(x => x !== b && (x + b) % 12 === 3);
const geometry = {
    tam_hop: b => [b, step(b, 4), step(b, -4)],
    tam_phuong_tu_chinh: b => [b, step(b, 4), step(b, -4), step(b, 6)],
    nhi_hop: b => [lucHop(b)]
};
const verdict = hit => (hit ? 'MATCH' : 'NO_MATCH');
const evalOn = (expression, facts) => evaluateInternalCondition(condition(expression), facts, { profile });
const ok = e => validateInternalCondition(condition(e)).ok;

// Independent geometry sanity: every branch has exactly one lục hợp partner and the relation is symmetric.
for (let b = 1; b <= 12; b++) { assert.ok(lucHop(b)); assert.equal(lucHop(lucHop(b)), b); }

// 1. Validation: exact fields, function palace ids, catalog star ids, arity bounds; markers and extra keys fail closed.
const eight = ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am'];
let rejected = 0;
for (const op of ['tam_hop', 'tam_phuong_tu_chinh']) {
    assert.equal(ok({ op, target: 'menh', starIds: ['tu_vi'] }), true);
    assert.equal(ok({ op, target: 'quan_loc', starIds: eight }), true);
    for (const bad of [
        { op, target: 'menh', starIds: [] }, { op, target: 'menh', starIds: ['tu_vi', 'tu_vi'] }, { op, target: 'menh', starId: 'tu_vi' },
        { op, target: 'than', starIds: ['tu_vi'] }, { op, target: 'menh', starIds: ['unknown'] }, { op, target: 'menh', starIds: ['tuan'] },
        { op, target: 'menh', starIds: ['tu_vi', 'triet'] }, { op, target: 'menh', starIds: ['tu_vi'], zone: 'opposite' },
        { op, starIds: ['tu_vi'] }, { op, target: 'menh', starIds: [...eight, 'kinh_duong'] }, { op, target: 'menh', starIds: 'tu_vi' }
    ]) { assert.equal(ok(bad), false, JSON.stringify(bad)); rejected++; }
}
assert.equal(ok({ op: 'nhi_hop', target: 'menh', starId: 'tu_vi' }), true);
for (const bad of [{ op: 'nhi_hop', target: 'menh', starIds: ['tu_vi'] }, { op: 'nhi_hop', target: 'menh', starId: 'triet' },
    { op: 'nhi_hop', target: '1', starId: 'tu_vi' }, { op: 'nhi_hop', target: 'menh', starId: 'tu_vi', partner: 'ty' }]) { assert.equal(ok(bad), false); rejected++; }
assert.equal(ok({ op: 'flank_split', target: 'menh', starIds: ['tu_vi', 'thien_co'] }), true);
for (const starIds of [['tu_vi'], ['tu_vi', 'tu_vi'], ['tu_vi', 'thien_co', 'thai_am'], ['tu_vi', 'tuan'], []]) {
    assert.equal(ok({ op: 'flank_split', target: 'menh', starIds }), false); rejected++;
}
// Contested operators stay outside the grammar. Shaped like conditionEval input they are rejected, never evaluated.
for (const e of [{ op: 'brightness', target: 'menh', star: 'Tử Vi', marks: ['M'] }, { op: 'marker', target: 'menh', marker: 'tuan' },
    { op: 'tu_hoa', target: 'menh', hoa: 'Hóa Lộc', source: 'Liêm Trinh' }]) {
    const r = evalOn(e, adaptChartFacts(syntheticChart()));
    assert.equal(r.evaluation, 'UNSUPPORTED'); assert.equal(r.release.allowed, false);
    assert.ok(r.reasonCodes.includes('INVALID_CONDITION'));
    rejected++;
}

// 2. Real engine charts: every function palace x every structural op, plus multi-palace trees.
let checks = 0, crossPalace = 0;
const charts = [[0, 1, 10, 1, 5, 1], [0, 1, 10, 3, 9, 1], [0, 1, 20, 4, 11, 1, false], [2, 3, 1, 1, 1, 1, false],
    [9, 12, 30, 12, 12, 0, false], [5, 7, 15, 6, 3, 0, false]];
for (const a of charts) {
    const raw = { tuviInfo: calculateTuVi(...a) }, before = JSON.stringify(raw);
    const facts = adaptChartFacts(raw); assert.equal(facts.ok, true);
    const at = b => facts.palaces.find(p => p.branchId === b);
    const has = (branches, s) => branches.some(b => at(b).starIds.includes(s));
    const sample = [...new Set(facts.palaces.flatMap(p => p.starIds))].sort().slice(0, 40);
    assert.ok(sample.length >= 12);
    for (const p of facts.palaces) {
        for (const op of ['tam_hop', 'tam_phuong_tu_chinh']) {
            const zone = geometry[op](p.branchId);
            const inZone = sample.filter(s => has(zone, s)), outZone = sample.filter(s => !has(zone, s));
            assert.ok(inZone.length && outZone.length);
            assert.equal(evalOn({ op, target: p.functionId, starIds: inZone.slice(0, 8) }, facts).evaluation, 'MATCH');
            // "Every named star" semantics: one star outside the zone defeats the leaf.
            assert.equal(evalOn({ op, target: p.functionId, starIds: [inZone[0], outZone[0]] }, facts).evaluation, 'NO_MATCH');
            assert.equal(evalOn({ op: 'star_absent', target: p.functionId, starId: outZone[0] }, facts).evaluation, verdict(!at(p.branchId).starIds.includes(outZone[0])));
            checks += 3;
        }
        const partner = geometry.nhi_hop(p.branchId);
        for (const s of sample.slice(0, 12)) { assert.equal(evalOn({ op: 'nhi_hop', target: p.functionId, starId: s }, facts).evaluation, verdict(has(partner, s))); checks++; }
        const [left, right] = [step(p.branchId, -1), step(p.branchId, 1)];
        const l = at(left).starIds[0], r = at(right).starIds[0];
        if (l && r) {
            // Orientation-free: either star may sit on either flank.
            assert.equal(evalOn({ op: 'flank_split', target: p.functionId, starIds: [l, r] }, facts).evaluation, 'MATCH');
            assert.equal(evalOn({ op: 'flank_split', target: p.functionId, starIds: [r, l] }, facts).evaluation, 'MATCH');
            checks += 2;
        }
        const outside = sample.find(s => !has([left, right], s));
        if (l) { assert.equal(evalOn({ op: 'flank_split', target: p.functionId, starIds: [l, outside] }, facts).evaluation, 'NO_MATCH'); checks++; }
    }
    // Cross-palace trees: each leaf resolves its own target palace; and/or/not combine per-leaf verdicts.
    const menh = facts.palaces.find(p => p.functionId === 'menh');
    for (const other of facts.palaces.filter(p => p.functionId !== 'menh')) {
        const s = sample[(other.branchId * 7) % sample.length];
        const leafA = { op: 'tam_hop', target: 'menh', starIds: [s] }, leafB = { op: 'nhi_hop', target: other.functionId, starId: s };
        const A = has(geometry.tam_hop(menh.branchId), s), B = has(geometry.nhi_hop(other.branchId), s);
        assert.equal(evalOn({ op: 'and', items: [leafA, leafB] }, facts).evaluation, verdict(A && B));
        assert.equal(evalOn({ op: 'or', items: [leafA, leafB] }, facts).evaluation, verdict(A || B));
        assert.equal(evalOn({ op: 'and', items: [leafA, { op: 'not', item: leafB }] }, facts).evaluation, verdict(A && !B));
        // A self-contradictory tree is a plain NO_MATCH, never a conflict signal: contradictions belong to evidence.
        assert.equal(evalOn({ op: 'and', items: [leafB, { op: 'not', item: leafB }] }, facts).evaluation, 'NO_MATCH');
        crossPalace += 4;
    }
    // Validation is whole-tree: one blocked leaf anywhere in a multi-palace tree rejects it, even if a sibling would win.
    const blocked = evalOn({ op: 'or', items: [{ op: 'tam_phuong_tu_chinh', target: 'menh', starIds: [menh.starIds[0] ?? sample[0]] },
        { op: 'opposite', target: 'quan_loc', starIds: ['tuan'] }] }, facts);
    assert.equal(blocked.evaluation, 'UNSUPPORTED'); assert.ok(blocked.reasonCodes.includes('INVALID_CONDITION'));
    // Structural MATCH never implies release without bound evidence.
    assert.equal(evalOn({ op: 'tam_hop', target: 'menh', starIds: sample.filter(s => has(geometry.tam_hop(menh.branchId), s)).slice(0, 1) }, facts).release.allowed, false);
    assert.equal(JSON.stringify(raw), before);
}
assert.ok(checks > 1000, String(checks));
console.log(`conditional operators: ${rejected} validation rejections; ${charts.length} engine charts, ${checks} single-palace and ${crossPalace} cross-palace checks from independent branch geometry`);
