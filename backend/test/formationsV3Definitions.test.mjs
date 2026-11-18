import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
    ROOT, SOURCES, ALL_STAR_IDS, SYNTH, prepEngine, prepSynthetic, syntheticDefinition, completeEvidence,
    rawBranchOf, rawMajors, rawBranchOfFunction
} from './fixtures/formationsV3Charts.mjs';
import { evaluateRule } from '../src/engine/ruleEngine.js';
import { formulaByName, resolveRuntime } from '../src/data/formulaV1.mjs';
import { evaluateFormation, evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, validateFormationDefinition
} from '../src/knowledge/semantics/formationsV3/definitions.js';

const research = JSON.parse(readFileSync(resolve(ROOT, 'docs/knowledge/combination-research.json'), 'utf8')).entries;
const limitationsOf = id => research.find(r => r.combinationId === id).limitations;
const run = (id, chart, options = {}) => evaluateFormation(id, chart.prepared.handle, { sources: SOURCES, ...options });
const reading = (result, id) => result.readings.find(r => r.readingId === id);

// Independent placement oracle on raw tuviInfo.boxes (plain string parsing, never the evaluator).
function oracle(chart, { menh, at = {}, majorsAtMenh, absentFrom = {}, quan }) {
    const { boxes } = chart.tuviInfo;
    assert.equal(chart.tuviInfo.menh, menh, 'menh branch');
    assert.equal(rawBranchOfFunction(boxes, 'MỆNH'), menh, 'MỆNH label');
    if (quan !== undefined) assert.equal(rawBranchOfFunction(boxes, 'QUAN LỘC'), quan, 'QUAN LỘC label');
    for (const [star, branch] of Object.entries(at)) assert.deepEqual(rawBranchOf(boxes, star), [branch], `${star} placement`);
    for (const [star, branch] of Object.entries(absentFrom)) assert.ok(!rawBranchOf(boxes, star).includes(branch), `${star} absent from ${branch}`);
    if (majorsAtMenh !== undefined) assert.deepEqual(rawMajors(boxes, menh), majorsAtMenh, 'majors at Menh');
}

function common(result, { id, status }) {
    assert.equal(result.definitionId, id);
    assert.equal(result.status, status, JSON.stringify(result.reasonCodes));
    assert.equal(result.interpretationAllowed, false);
    assert.equal(Object.isFrozen(result), true);
}

// ---------------- 7.1 real-chart cases (literal expected statuses from the spec table) ----------------
test('D1: FD-01 Tu Phu at Dan, readings disagree on "vo Sat" -> UNRESOLVED, never APPLIES', () => {
    const chart = prepEngine(1988, 6, 7, 1);
    oracle(chart, { menh: 3, at: { 'Tử Vi': 3, 'Thiên Phủ': 3 } });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('SOURCE_DISAGREEMENT_OPEN'));
    assert.equal(reading(r, 'REVIEW_B').outcome, 'APPLIES');
    assert.equal(reading(r, 'REVIEW_A').outcome, 'UNRESOLVED');
    assert.equal(r.formulaParity.evaluateRuleHit, true);
    assert.deepEqual(r.matchedAnchors, ['menh']);
    assert.equal(r.evidence.state, 'COMPLETE');
    assert.ok(r.blockedOperands.some(b => b.reasonCode === 'UNDEFINED_SOURCE_SET' && b.operand === 'Sát'));
});

test('D2: FD-01 Tu Phu at Than -> UNRESOLVED', () => {
    const chart = prepEngine(1986, 11, 6, 1);
    oracle(chart, { menh: 9, at: { 'Tử Vi': 9, 'Thiên Phủ': 9 } });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('SOURCE_DISAGREEMENT_OPEN'));
    assert.equal(reading(r, 'REVIEW_B').outcome, 'APPLIES');
    assert.equal(r.formulaParity.evaluateRuleHit, true);
});

test('D3: FD-01 Menh at Dan with Co and Nguyet (no Tu Vi) -> DOES_NOT_APPLY, nothing missing', () => {
    const chart = prepEngine(1984, 6, 7, 1);
    oracle(chart, { menh: 3, at: { 'Thiên Cơ': 3, 'Thái Âm': 3 }, absentFrom: { 'Tử Vi': 3 } });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'DOES_NOT_APPLY' });
    assert.ok(r.reasonCodes.includes('CONDITION_NOT_MET'));
    assert.deepEqual(r.missingFacts, []);
});

test('D4: FD-01 names/stars match but the branch fails (Ti) -> DOES_NOT_APPLY', () => {
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)', 'Thiên Phủ (M)'] } } });
    common(run('FD-01', chart), { id: 'FD-01', status: 'DOES_NOT_APPLY' });
});

test('D5: FD-01 Thien Phu not placed and not cast -> UNRESOLVED with STAR_PLACEMENT_MISSING', () => {
    const chart = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi'] });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'UNRESOLVED' });
    assert.ok(r.missingFacts.some(m => m.operand === 'thien_phu' && m.reasonCode === 'STAR_PLACEMENT_MISSING'));
    assert.ok(r.reasonCodes.includes('STAR_PLACEMENT_MISSING'));
});

test('D6: FD-01 same chart, Thien Phu declared cast but unplaced -> known absence is decisive', () => {
    const chart = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi', 'thien_phu'] });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'DOES_NOT_APPLY' });
    assert.deepEqual(r.missingFacts, []);
});

test('D7: FD-01 branch NO_MATCH dominates an unknown star (Kleene)', () => {
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi'] });
    const r = run('FD-01', chart);
    common(r, { id: 'FD-01', status: 'DOES_NOT_APPLY' });
    assert.deepEqual(r.missingFacts, []);
});

test('D8: FD-02 Menh at Mui with no major star -> APPLIES with COMPLETE evidence', () => {
    const chart = prepEngine(1984, 4, 18, 1);
    oracle(chart, { menh: 8, majorsAtMenh: [] });
    assert.equal(chart.tuviInfo.boxes[8].majorStars.length, 0);
    const r = run('FD-02', chart);
    common(r, { id: 'FD-02', status: 'APPLIES' });
    assert.equal(r.evidence.state, 'COMPLETE');
    assert.equal(r.evidence.digestVerified, true);
    assert.equal(r.evidence.literalFound, true);
    assert.deepEqual(r.evidence.limitations, limitationsOf('combo_32'));
    assert.deepEqual(r.reasonCodes, []);
    assert.deepEqual(r.matchedAnchors, ['menh']);
    assert.equal(r.formulaParity.evaluateRuleHit, true);
});

test('D9: FD-02 with Triet on the Menh palace still APPLIES (FD-02 has no marker operand)', () => {
    const chart = prepEngine(1984, 2, 12, 1);
    oracle(chart, { menh: 9, majorsAtMenh: [] });
    assert.equal(chart.tuviInfo.boxes[9].isTriet, true);
    const r = run('FD-02', chart);
    common(r, { id: 'FD-02', status: 'APPLIES' });
    assert.deepEqual(r.blockedOperands, []);
});

test('D10: FD-02 Menh has Thien Co -> DOES_NOT_APPLY', () => {
    const chart = prepEngine(1984, 6, 7, 1);
    oracle(chart, { menh: 3, majorsAtMenh: ['Thiên Cơ', 'Thái Âm'] });
    common(run('FD-02', chart), { id: 'FD-02', status: 'DOES_NOT_APPLY' });
});

test('D11: FD-02 with an incomplete main-star inventory -> UNRESOLVED MAIN_STAR_INVENTORY_INCOMPLETE', () => {
    const chart = prepSynthetic({ menh: 5, stars: { 5: { good: ['Văn Xương'] } }, castStarIds: ['van_xuong'] });
    const r = run('FD-02', chart);
    common(r, { id: 'FD-02', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('MAIN_STAR_INVENTORY_INCOMPLETE'));
    assert.ok(r.missingFacts.some(m => m.reasonCode === 'MAIN_STAR_INVENTORY_INCOMPLETE'));
});

test('D12: FD-02 presence of a major star decides despite an incomplete inventory', () => {
    const chart = prepSynthetic({ menh: 5, stars: { 5: { major: ['Thái Dương (M)'] } }, castStarIds: ['thai_duong'] });
    common(run('FD-02', chart), { id: 'FD-02', status: 'DOES_NOT_APPLY' });
});

test('D13: FD-03 Menh at Mui with Ta and Huu -> UNRESOLVED: the accepted decision gates on "bright", which stays blocked', () => {
    const chart = prepEngine(1984, 5, 20, 1);
    oracle(chart, { menh: 8, at: { 'Tả Phù': 8, 'Hữu Bật': 8 } });
    const r = run('FD-03', chart);
    common(r, { id: 'FD-03', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('UNDEFINED_SOURCE_SET'));
    assert.ok(r.blockedOperands.some(b => b.reasonCode === 'UNDEFINED_SOURCE_SET' && b.operand === 'nhiều sao sáng sủa tốt đẹp hội hợp'));
    assert.deepEqual(r.matchedAnchors, [], 'the condition is UNRESOLVED, so no anchor is decided');
    assert.equal(r.formulaParity.evaluateRuleHit, true, 'formula geometry alone matches; it is not APPLIES');
    assert.equal(r.grades[0].status, 'NOT_EVALUATED');
    assert.ok(r.grades[0].blockers.includes('BLOCKED_OPERAND:brightness'));
    assert.equal(r.evidence.state, 'COMPLETE');
});

test('D14: FD-03 Menh at Suu with Ta and Huu -> UNRESOLVED (Da La present is not a source breaking condition)', () => {
    const chart = prepEngine(1984, 11, 20, 1);
    oracle(chart, { menh: 2, at: { 'Tả Phù': 2, 'Hữu Bật': 2, 'Đà La': 2 } });
    const r = run('FD-03', chart);
    common(r, { id: 'FD-03', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('UNDEFINED_SOURCE_SET'));
});

test('FD-03 on a synthetic bare Ta/Huu pair at Suu: geometry never reaches APPLIES', () => {
    const chart = prepSynthetic({ menh: 2, castStarIds: ALL_STAR_IDS, stars: { 2: { good: ['Tả Phù', 'Hữu Bật'] } } });
    const r = run('FD-03', chart);
    common(r, { id: 'FD-03', status: 'UNRESOLVED' });
    assert.equal(r.formulaParity.evaluateRuleHit, true);
});

test('D15: FD-03 Menh at Suu without Ta/Huu -> DOES_NOT_APPLY', () => {
    const chart = prepEngine(1984, 1, 0, 1);
    oracle(chart, { menh: 2, at: { 'Tả Phù': 4, 'Hữu Bật': 12 } });
    common(run('FD-03', chart), { id: 'FD-03', status: 'DOES_NOT_APPLY' });
});

test('D16: FD-03 Ta and Huu at Dan: the branch fails -> DOES_NOT_APPLY', () => {
    const chart = prepSynthetic({ menh: 3, stars: { 3: { good: ['Tả Phù', 'Hữu Bật'] } } });
    common(run('FD-03', chart), { id: 'FD-03', status: 'DOES_NOT_APPLY' });
});

test('D17: FD-04 Menh at Hoi with Thai Am and Tuan -> UNRESOLVED (qualifier unresolved, marker blocked)', () => {
    const chart = prepEngine(1986, 2, 6, 1);
    oracle(chart, { menh: 12, at: { 'Thái Âm': 12 }, majorsAtMenh: ['Thái Âm'] });
    assert.equal(chart.tuviInfo.boxes[12].isTuan, true);
    const r = run('FD-04', chart);
    common(r, { id: 'FD-04', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('QUALIFIER_UNRESOLVED'));
    assert.ok(r.reasonCodes.includes('BLOCKED_OPERAND:marker'));
    assert.ok(r.blockedOperands.some(b => b.reasonCode === 'BLOCKED_OPERAND:marker'));
    assert.deepEqual(r.matchedAnchors, ['menh']);
    assert.equal(r.formulaParity.evaluateRuleHit, true);
    assert.equal(r.readings[0].qualifiers[0].effect, 'DIMINISHES');
});

test('D18: FD-04 Quan Loc at Hoi with Thai Am -> UNRESOLVED via the Quan Loc anchor; the Menh-only formula misses it', () => {
    const chart = prepEngine(1984, 3, 16, 1);
    oracle(chart, { menh: 8, quan: 12, at: { 'Thái Âm': 12 } });
    const r = run('FD-04', chart);
    common(r, { id: 'FD-04', status: 'UNRESOLVED' });
    assert.deepEqual(r.matchedAnchors, ['quan_loc']);
    assert.equal(r.formulaParity.evaluateRuleHit, false);
    assert.notEqual(r.status, 'DOES_NOT_APPLY');
});

test('D19: FD-04 neither anchor holds Thai Am at Hoi -> DOES_NOT_APPLY; the qualifier is not consulted for a negative', () => {
    const chart = prepEngine(1984, 1, 4, 1);
    oracle(chart, { menh: 12, quan: 4, at: { 'Thái Âm': 11 } });
    const r = run('FD-04', chart);
    common(r, { id: 'FD-04', status: 'DOES_NOT_APPLY' });
    assert.equal(r.readings[0].qualifiers[0].status, 'NOT_CONSULTED');
    assert.deepEqual(r.blockedOperands, []);
});

test('D20: FD-05 Tu Vi in neither Menh nor Quan Loc -> DOES_NOT_APPLY (N dominates blocked brightness)', () => {
    const chart = prepEngine(1984, 1, 0, 1);
    oracle(chart, { menh: 2, quan: 6, at: { 'Tử Vi': 3 } });
    const r = run('FD-05', chart);
    common(r, { id: 'FD-05', status: 'DOES_NOT_APPLY' });
    assert.deepEqual(r.blockedOperands, []);
});

test('D21: FD-05 formula geometry matches but brightness is blocked -> UNRESOLVED, never APPLIES', () => {
    const chart = prepSynthetic({
        menh: 7, castStarIds: ALL_STAR_IDS,
        stars: { 7: { major: ['Tử Vi (M)'] }, 11: { good: ['Tả Phù', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt'] }, 3: { good: ['Hữu Bật', 'Long Trì', 'Phượng Các'] } }
    });
    const formulaRule = resolveRuntime(formulaByName('Quân Thần Khánh Hội'), 'tan-bien').rule;
    assert.ok(evaluateRule(chart.chart, formulaRule), 'formula geometry alone matches');
    const r = run('FD-05', chart);
    common(r, { id: 'FD-05', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('BLOCKED_OPERAND:brightness'));
    assert.ok(r.reasonCodes.includes('QUALIFIER_UNRESOLVED'));
    assert.equal(r.formulaParity.evaluateRuleHit, true);
    assert.deepEqual(r.matchedAnchors, []);
});

test('D22: FD-06 Co Nguyet Dong Luong, both zone readings agree -> APPLIES; convention non-decisive', () => {
    const chart = prepEngine(1984, 1, 6, 1);
    oracle(chart, { menh: 11, at: { 'Thái Âm': 11, 'Thiên Cơ': 7, 'Thiên Đồng': 3, 'Thiên Lương': 3 } });
    const r = run('FD-06', chart);
    common(r, { id: 'FD-06', status: 'APPLIES' });
    assert.deepEqual(r.conventions.nonDecisive, ['CONV-HOI-HOP-ZONE']);
    assert.deepEqual(r.conventions.decisive, []);
    assert.equal(r.formulaParity.evaluateRuleHit, true);
});

test('D23: FD-06 zone readings disagree -> UNRESOLVED CONVENTION_UNAPPROVED, alternatives kept', () => {
    const chart = prepSynthetic({
        menh: 1, castStarIds: ALL_STAR_IDS,
        stars: { 1: { major: ['Thái Âm (M)'] }, 5: { major: ['Thiên Cơ (M)'] }, 7: { major: ['Thiên Đồng (M)', 'Thiên Lương (M)'] } }
    });
    const r = run('FD-06', chart);
    common(r, { id: 'FD-06', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE'));
    const byZone = Object.fromEntries(r.alternativeChecks.map(a => [a.assignment['CONV-HOI-HOP-ZONE'], a.outcome]));
    assert.deepEqual(byZone, { tam_hop: 'DOES_NOT_APPLY', tam_phuong_tu_chinh: 'APPLIES' });
    assert.deepEqual(r.conventions.unapproved, ['CONV-HOI-HOP-ZONE']);
});

test('D24: FD-06 Menh at Dan with Tu Phu: not all four stars in either zone -> DOES_NOT_APPLY', () => {
    const chart = prepEngine(1988, 6, 7, 1);
    oracle(chart, { menh: 3, at: { 'Thiên Cơ': 2, 'Thái Âm': 4, 'Thiên Đồng': 10, 'Thiên Lương': 8 } });
    const r = run('FD-06', chart);
    common(r, { id: 'FD-06', status: 'DOES_NOT_APPLY' });
    assert.deepEqual(r.alternativeChecks.map(a => a.outcome), ['DOES_NOT_APPLY', 'DOES_NOT_APPLY']);
});

test('D25: FD-P58 Kinh/Da flank Menh but the source was never located -> UNRESOLVED SOURCE_EVIDENCE_INCOMPLETE', () => {
    const chart = prepEngine(1994, 2, 0, 1);
    oracle(chart, { menh: 3, at: { 'Kình Dương': 4, 'Đà La': 2 } });
    const r = run('FD-P58', chart);
    common(r, { id: 'FD-P58', status: 'UNRESOLVED' });
    assert.ok(r.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    assert.equal(r.evidence.state, 'INCOMPLETE');
    assert.equal(r.formulaParity.evaluateRuleHit, true);
});

test('D26: FD-P58 Kinh/Da not flanking -> DOES_NOT_APPLY with FORMULA_GEOMETRY_ONLY', () => {
    const chart = prepEngine(1988, 6, 7, 1);
    oracle(chart, { menh: 3, at: { 'Kình Dương': 7, 'Đà La': 5 } });
    const r = run('FD-P58', chart);
    common(r, { id: 'FD-P58', status: 'DOES_NOT_APPLY' });
    assert.ok(r.reasonCodes.includes('FORMULA_GEOMETRY_ONLY'));
    assert.equal(r.formulaParity.evaluateRuleHit, false);
});

// ---------------- 7.3 contradictions, conventions, breaking ----------------
const tuViAtMenh = { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' };
const reads = (relation) => ({
    readingRelation: relation,
    readings: [
        { readingId: 'R1', origin: 'SYNTHETIC', evidenceRef: 'synthetic', condition: tuViAtMenh, exclusion: null },
        { readingId: 'R2', origin: 'SYNTHETIC', evidenceRef: 'synthetic', condition: { op: 'not', item: tuViAtMenh }, exclusion: null }
    ]
});
const synthOptions = (defs, extra = {}) => ({ sources: completeEvidence(defs.map(d => d.definitionId)), definitions: defs, ...extra });

test('C1: genuine contradiction between readings -> CONTESTED; open disagreement -> UNRESOLVED; agreeing readings -> DOES_NOT_APPLY', () => {
    const withTuVi = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } });
    const contradiction = syntheticDefinition({ definitionId: 'SX-C1', ...reads('GENUINE_CONTRADICTION') });
    const r = evaluateFormation('SX-C1', withTuVi.prepared.handle, synthOptions([contradiction]));
    common(r, { id: 'SX-C1', status: 'CONTESTED' });
    assert.ok(r.reasonCodes.includes('GENUINE_CONTRADICTION_READINGS'));
    assert.deepEqual(r.readings.map(x => x.outcome), ['APPLIES', 'DOES_NOT_APPLY']);
    const open = syntheticDefinition({ definitionId: 'SX-C1B', ...reads('UNRESOLVED_SOURCE_DISAGREEMENT') });
    const o = evaluateFormation('SX-C1B', withTuVi.prepared.handle, synthOptions([open]));
    common(o, { id: 'SX-C1B', status: 'UNRESOLVED' });
    assert.ok(o.reasonCodes.includes('SOURCE_DISAGREEMENT_OPEN'));
    // Both readings state the same N condition: they agree, so the relation is irrelevant.
    const noTuVi = prepSynthetic({ menh: 1, stars: { 5: { major: ['Tử Vi (M)'] } } });
    const agreeing = syntheticDefinition({
        definitionId: 'SX-C1C', readingRelation: 'GENUINE_CONTRADICTION',
        readings: [1, 2].map(i => ({ readingId: `R${i}`, origin: 'SYNTHETIC', evidenceRef: 'synthetic', condition: tuViAtMenh, exclusion: null }))
    });
    common(evaluateFormation('SX-C1C', noTuVi.prepared.handle, synthOptions([agreeing])), { id: 'SX-C1C', status: 'DOES_NOT_APPLY' });
});

test('C2: and(X, not X) inside one chart is just NO_MATCH', () => {
    const both = syntheticDefinition({ definitionId: 'SX-C2', condition: { op: 'and', items: [tuViAtMenh, { op: 'not', item: tuViAtMenh }] } });
    for (const spec of [{ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } }, { menh: 1, stars: { 5: { major: ['Tử Vi (M)'] } } }]) {
        common(evaluateFormation('SX-C2', prepSynthetic(spec).prepared.handle, synthOptions([both])), { id: 'SX-C2', status: 'DOES_NOT_APPLY' });
    }
});

test('C3: GENUINE_CONTRADICTION on a source-bound definition is rejected (no owner declaration exists)', () => {
    const bad = structuredClone(FORMATION_DEFINITIONS_V1.find(d => d.definitionId === 'FD-01'));
    bad.readingRelation = 'GENUINE_CONTRADICTION';
    const check = validateFormationDefinition(bad, { conventions: FORMATION_CONVENTIONS_V1 });
    assert.equal(check.valid, false);
    assert.ok(check.errors.every(e => e.code === 'DEFINITION_INVALID'));
    assert.ok(check.errors.some(e => e.path === '$.readingRelation'));
    // The same relation is allowed only for synthetic fixtures.
    assert.equal(validateFormationDefinition(syntheticDefinition({ definitionId: 'SX', ...reads('GENUINE_CONTRADICTION') }), {}).valid, true);
    // A V1 definition whose readings are tampered cannot be injected through the seams either.
    const chart = prepSynthetic({ menh: 1 });
    assert.equal(evaluateFormation('FD-01', chart.prepared.handle, { sources: SOURCES, definitions: [bad] }).reasonCodes[0], 'DEFINITION_INVALID');
});

const d23 = () => prepSynthetic({ menh: 1, castStarIds: ALL_STAR_IDS,
    stars: { 1: { major: ['Thái Âm (M)'] }, 5: { major: ['Thiên Cơ (M)'] }, 7: { major: ['Thiên Đồng (M)', 'Thiên Lương (M)'] } } });

const SX_K1 = Object.freeze({ id: 'CONV-SX-K1', status: 'APPROVED', approved: 'tam_phuong_tu_chinh', origin: 'RESEARCH_ENUMERATED',
    alternatives: ['tam_hop', 'tam_phuong_tu_chinh'], evidenceRef: 'synthetic', usage: SYNTH });
const K1_DEF = syntheticDefinition({ definitionId: 'SX-K1', condition: {
    op: 'stars_in_zone', target: 'menh', starIds: ['thien_co', 'thai_am', 'thien_dong', 'thien_luong'], at: { convention: 'CONV-SX-K1' }, quantifier: 'all' } });

test('K1: an approved synthetic convention on a synthetic definition yields APPLIES_UNDER_CONVENTION', () => {
    const chart = d23();
    const options = { sources: completeEvidence(['SX-K1']), definitions: [K1_DEF], conventions: [SX_K1] };
    const r = evaluateFormation('SX-K1', chart.prepared.handle, options);
    common(r, { id: 'SX-K1', status: 'APPLIES_UNDER_CONVENTION' });
    assert.equal(r.usage, SYNTH);
    assert.deepEqual(r.conventions.decisive, ['CONV-SX-K1']);
    // The same convention left UNAPPROVED stays UNRESOLVED; an approval naming a non-alternative is refused.
    const open = evaluateFormation('SX-K1', chart.prepared.handle, { ...options, conventions: [{ ...SX_K1, status: 'UNAPPROVED' }] });
    common(open, { id: 'SX-K1', status: 'UNRESOLVED' });
    assert.ok(open.reasonCodes.includes('CONVENTION_UNAPPROVED:CONV-SX-K1'));
    assert.equal(evaluateFormation('SX-K1', chart.prepared.handle, { ...options, conventions: [{ ...SX_K1, approved: 'aspect' }] }).status, 'NOT_EVALUABLE');
    const { usage, ...plain } = SX_K1;
    const refused = evaluateFormation('SX-K1', chart.prepared.handle, { ...options, conventions: [plain] });
    common(refused, { id: 'SX-K1', status: 'NOT_EVALUABLE' });
    assert.deepEqual(refused.reasonCodes, ['DEFINITION_INVALID']);
});

test('K1b (HIGH-2): a convention override can never approve anything for a real definition', () => {
    const chart = d23();
    const baseline = evaluateFormation('FD-06', chart.prepared.handle, { sources: SOURCES });
    common(baseline, { id: 'FD-06', status: 'UNRESOLVED' });
    // Reusing a V1 convention id, synthetic or not, is refused outright.
    const reuse = { ...SX_K1, id: 'CONV-HOI-HOP-ZONE' };
    const { usage, ...plain } = reuse;
    for (const forged of [reuse, plain, { ...FORMATION_CONVENTIONS_V1[0], status: 'APPROVED', approved: 'tam_phuong_tu_chinh' }]) {
        const refused = evaluateFormation('FD-06', chart.prepared.handle, { sources: SOURCES, conventions: [forged] });
        common(refused, { id: 'FD-06', status: 'NOT_EVALUABLE' });
        assert.deepEqual(refused.reasonCodes, ['DEFINITION_INVALID']);
    }
    // A synthetic convention under a fresh id is simply unused by FD-06, which keeps its own UNAPPROVED convention.
    const stolen = evaluateFormation('FD-06', chart.prepared.handle, { sources: SOURCES, conventions: [SX_K1] });
    common(stolen, { id: 'FD-06', status: 'UNRESOLVED' });
    assert.deepEqual(stolen.conventions.unapproved, ['CONV-HOI-HOP-ZONE']);
    // The frozen V1 table is untouched.
    assert.ok(FORMATION_CONVENTIONS_V1.every(c => c.status === 'UNAPPROVED'));
});

test('LOW-1: CONV-HOP-CHIEU-ZONE lists the opposite alternative from decisions/quan-than-khanh-hoi.json', () => {
    assert.deepEqual([...FORMATION_CONVENTIONS_V1[1].alternatives], ['tam_phuong_tu_chinh', 'aspect', 'opposite']);
});

test('MEDIUM-4: synthetic definitions need a synthetic_ identity and every result states its usage', () => {
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } });
    const make = patch => Object.freeze({ ...syntheticDefinition({ definitionId: 'SX-ID', condition: tuViAtMenh }), ...patch });
    const options = defs => synthOptions(defs);
    for (const patch of [{ formationId: 'combo_32' }, { name: 'Mệnh Vô Chính Diệu' }, { formationId: 'FD-02' }, { name: 'combo_32' }]) {
        const bad = make(patch);
        assert.equal(validateFormationDefinition(bad, {}).valid, false);
        const r = evaluateFormation('SX-ID', chart.prepared.handle, options([bad]));
        common(r, { id: 'SX-ID', status: 'NOT_EVALUABLE' });
        assert.deepEqual(r.reasonCodes, ['DEFINITION_INVALID']);
    }
    const good = evaluateFormation('SX-ID', chart.prepared.handle, options([make({})]));
    common(good, { id: 'SX-ID', status: 'APPLIES' });
    assert.equal(good.usage, SYNTH);
    assert.equal(run('FD-02', prepEngine(1984, 4, 18, 1)).usage, 'source_bound');
    assert.equal(run('FD-P58', prepEngine(1988, 6, 7, 1)).usage, 'unsourced_peer');
    assert.equal(run('FD-99', prepEngine(1988, 6, 7, 1)).usage, null);
});

test('LOW-2: non-V1 definitions are revalidated on every call (nested edits after a first success are caught)', () => {
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } });
    const def = syntheticDefinition({ definitionId: 'SX-P7', condition: structuredClone(tuViAtMenh) });
    const options = synthOptions([def]);
    common(evaluateFormation('SX-P7', chart.prepared.handle, options), { id: 'SX-P7', status: 'APPLIES' });
    assert.equal(Object.isFrozen(def), true, 'only the shell is frozen');
    def.readings[0].condition.op = 'not_a_real_op';
    const second = evaluateFormation('SX-P7', chart.prepared.handle, options);
    common(second, { id: 'SX-P7', status: 'NOT_EVALUABLE' });
    assert.deepEqual(second.reasonCodes, ['DEFINITION_INVALID']);
});

test('LOW-4: FD-06 discloses the unresolved interpretation binding and the research-enumerated zone set', () => {
    const r = run('FD-06', prepEngine(1984, 1, 6, 1));
    assert.ok(r.evidence.limitations.some(l => l.includes('co-nguyet-dong-luong.json') && l.includes('UNRESOLVED')));
    assert.ok(r.evidence.limitations.some(l => l.includes('research-enumerated')));
    assert.ok(r.evidence.limitations.includes(limitationsOf('combo_03')[0]), 'the research limitation is still copied verbatim');
    assert.equal(JSON.parse(readFileSync(resolve(ROOT, 'docs/knowledge/interpretation-decisions/co-nguyet-dong-luong.json'), 'utf8')).decision, 'UNRESOLVED');
});

test('E1: a synthetic breaking condition drives EXCLUDED / UNRESOLVED / APPLIES by operand knowledge', () => {
    const def = syntheticDefinition({
        definitionId: 'SX-E1', condition: tuViAtMenh,
        exclusion: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' }
    });
    const options = synthOptions([def]);
    const stars = { 1: { major: ['Tử Vi (M)'], bad: ['Kình Dương'] } };
    const excluded = evaluateFormation('SX-E1', prepSynthetic({ menh: 1, stars }).prepared.handle, options);
    common(excluded, { id: 'SX-E1', status: 'EXCLUDED' });
    assert.deepEqual(excluded.reasonCodes, ['BREAKING_CONDITION_MET']);
    const unknown = evaluateFormation('SX-E1', prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi'] }).prepared.handle, options);
    common(unknown, { id: 'SX-E1', status: 'UNRESOLVED' });
    assert.ok(unknown.missingFacts.some(m => m.operand === 'kinh_duong'));
    const absent = evaluateFormation('SX-E1', prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi', 'kinh_duong'] }).prepared.handle, options);
    common(absent, { id: 'SX-E1', status: 'APPLIES' });
    assert.deepEqual(absent.reasonCodes, []);
    // Without COMPLETE evidence the same chart cannot be APPLIES.
    const unevidenced = evaluateFormation('SX-E1', prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi', 'kinh_duong'] }).prepared.handle, { definitions: [def] });
    common(unevidenced, { id: 'SX-E1', status: 'UNRESOLVED' });
});

test('qualifier gate: a MATCH qualifier on an otherwise APPLIES unit needs D-2, a NO_MATCH qualifier does not', () => {
    const qualifier = tree => ({ qualifierId: 'Q', effect: 'DIMINISHES', evidenceRef: 'synthetic', tree });
    const at = { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' };
    const def = tree => syntheticDefinition({ definitionId: 'SX-Q', condition: tuViAtMenh, qualifiers: [qualifier(tree)] });
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'], bad: ['Kình Dương'] } }, castStarIds: ['tu_vi', 'kinh_duong'] });
    const matched = evaluateFormation('SX-Q', chart.prepared.handle, synthOptions([def(at)]));
    common(matched, { id: 'SX-Q', status: 'UNRESOLVED' });
    assert.ok(matched.reasonCodes.includes('QUALIFIER_EFFECT_REQUIRES_D2'));
    const quiet = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } }, castStarIds: ['tu_vi', 'kinh_duong'] });
    common(evaluateFormation('SX-Q', quiet.prepared.handle, synthOptions([def(at)])), { id: 'SX-Q', status: 'APPLIES' });
});

// ---------------- 7.3 F4 and definition validation ----------------
test('F4: an unknown definition id is NOT_EVALUABLE; a formation name is not a key', () => {
    const chart = prepEngine(1984, 4, 18, 1);
    for (const id of ['FD-99', 'Mệnh Vô Chính Diệu', 'menh_vo_chinh_dieu', 'combo_32']) {
        const r = run(id, chart);
        common(r, { id, status: 'NOT_EVALUABLE' });
        assert.deepEqual(r.reasonCodes, ['UNKNOWN_DEFINITION']);
    }
});

test('batch rejects duplicates and bad sizes; an unprepared handle is NOT_EVALUABLE UNPREPARED_CHART', () => {
    const chart = prepEngine(1984, 4, 18, 1);
    const dup = evaluateFormationBatch(['FD-02', 'FD-02'], chart.prepared.handle, { sources: SOURCES });
    assert.equal(dup.valid, false);
    assert.equal(dup.errors[0].code, 'DUPLICATE_DEFINITION');
    assert.equal(evaluateFormationBatch([], chart.prepared.handle, { sources: SOURCES }).valid, false);
    assert.equal(evaluateFormationBatch(Array.from({ length: 65 }, (_, i) => `X${i}`), chart.prepared.handle, { sources: SOURCES }).valid, false);
    for (const handle of [{}, null, Object.freeze({ kind: 'formation-chart-v3' }), chart.chart]) {
        const r = evaluateFormation('FD-02', handle, { sources: SOURCES });
        common(r, { id: 'FD-02', status: 'NOT_EVALUABLE' });
        assert.deepEqual(r.reasonCodes, ['UNPREPARED_CHART']);
    }
});

test('validateFormationDefinition rejects every forbidden shape with DEFINITION_INVALID', () => {
    const base = () => structuredClone(FORMATION_DEFINITIONS_V1.find(d => d.definitionId === 'FD-03'));
    const mutations = {
        'unknown op': d => { d.readings[0].condition.items[0].op = 'foo'; },
        'unknown zone': d => { d.readings[0].condition.items[1].at = 'nowhere'; },
        'unknown starId': d => { d.readings[0].condition.items[1].starIds = ['tu_vi', 'ghost_star']; },
        'unknown convention': d => { d.readings[0].condition.items[1].at = { convention: 'CONV-NOPE' }; },
        'unknown function': d => { d.readings[0].condition.items[0].target = 'nowhere'; },
        'unknown branch': d => { d.readings[0].condition.items[0].branches = ['Foo']; },
        'missing source': d => { d.source = null; },
        'empty literal': d => { d.source.literal = []; },
        'two readings without relation': d => { d.readings.push({ ...structuredClone(d.readings[0]), readingId: 'R2' }); },
        'interpretive key meaning': d => { d.meaning = 'x'; },
        'interpretive key polarity nested': d => { d.readings[0].condition.polarity = 'favourable'; },
        'interpretive key score': d => { d.grades[0].score = 3; },
        'text outside unencoded clauses': d => { d.readings[0].text = 'prose'; },
        'gating clause': d => { d.unencodedClauses.push({ text: 'x', classification: 'GRADE', gating: true }); },
        'evaluated grade': d => { d.grades[0].status = 'EVALUATED'; },
        'bad qualifier effect': d => { d.qualifiers.push({ qualifierId: 'Q', effect: 'BREAKS', evidenceRef: 'x', tree: { op: 'no_major', target: 'menh' } }); },
        'tree too deep': d => { let node = { op: 'no_major', target: 'menh' }; for (let i = 0; i < 9; i++) node = { op: 'not', item: node }; d.readings[0].condition = node; },
        'unknown usage': d => { d.usage = 'whatever'; },
        'no decision conditions': d => { delete d.decisionConditions; },
        'non-gating without justification': d => { delete d.decisionConditions.strengthened_by_khoa_quyen_loc.justification; },
        'no decision file': d => { delete d.source.decisionFile; },
        'bad limitations': d => { d.limitations = [1]; }
    };
    assert.equal(validateFormationDefinition(base(), { conventions: FORMATION_CONVENTIONS_V1 }).valid, true);
    for (const [name, mutate] of Object.entries(mutations)) {
        const d = base();
        mutate(d);
        const check = validateFormationDefinition(d, { conventions: FORMATION_CONVENTIONS_V1 });
        assert.equal(check.valid, false, name);
        assert.ok(check.errors.length > 0 && check.errors.every(e => e.code === 'DEFINITION_INVALID'), name);
    }
});

test('all V1 definitions validate; FD-01 never claims a winner between its readings; text is allowed only in unencoded clauses', () => {
    for (const d of FORMATION_DEFINITIONS_V1) assert.equal(validateFormationDefinition(d, { conventions: FORMATION_CONVENTIONS_V1 }).valid, true, d.definitionId);
    assert.equal(FORMATION_DEFINITIONS_V1.length, 7);
    assert.equal(FORMATION_DEFINITIONS_V1.every(d => Object.isFrozen(d)), true);
    assert.ok(FORMATION_CONVENTIONS_V1.every(c => c.status === 'UNAPPROVED'), 'initial set has zero approved conventions');
    assert.ok(FORMATION_DEFINITIONS_V1.every(d => d.usage !== 'synthetic_test_fixture'));
    assert.equal(JSON.stringify(FORMATION_DEFINITIONS_V1.filter(d => d.readingRelation === 'GENUINE_CONTRADICTION')), '[]');
});

test('an invalid synthetic definition is NOT_EVALUABLE for itself only', () => {
    const broken = Object.freeze({ ...syntheticDefinition({ definitionId: 'SX-BAD', condition: tuViAtMenh }), readings: [] });
    const chart = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } });
    const good = syntheticDefinition({ definitionId: 'SX-OK', condition: tuViAtMenh });
    const batch = evaluateFormationBatch(['SX-BAD', 'SX-OK'], chart.prepared.handle, synthOptions([broken, good]));
    assert.equal(batch.valid, true);
    assert.deepEqual(batch.results.map(r => r.status), ['NOT_EVALUABLE', 'APPLIES']);
    assert.deepEqual(batch.results[0].reasonCodes, ['DEFINITION_INVALID']);
    // A synthetic definition can neither shadow nor impersonate a V1 id.
    const shadow = syntheticDefinition({ definitionId: 'FD-02', condition: tuViAtMenh });
    assert.equal(evaluateFormation('FD-02', chart.prepared.handle, { sources: SOURCES, definitions: [shadow] }).status, 'NOT_EVALUABLE');
});

test('than anchor: FUNCTION_IDS admits than as a target and anchor and evaluates against the isThan palace on engine casts', () => {
    const chart = prepEngine(1988, 6, 7, 1);
    const thanPalace = chart.chart.palaces.find(p => p.isThan);
    assert.ok(thanPalace, 'engine cast marks isThan');
    const def = syntheticDefinition({
        definitionId: 'SX-THAN',
        anchors: ['than'],
        condition: { op: 'branch', target: 'than', branches: [thanPalace.branchName] }
    });
    assert.equal(validateFormationDefinition(def, { conventions: FORMATION_CONVENTIONS_V1 }).valid, true);
    const r = evaluateFormation('SX-THAN', chart.prepared.handle, synthOptions([def]));
    common(r, { id: 'SX-THAN', status: 'APPLIES' });
    assert.deepEqual(r.matchedAnchors, ['than']);
});
