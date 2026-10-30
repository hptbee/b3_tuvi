import test from 'node:test';
import assert from 'node:assert/strict';
import {
    SOURCES, ALL_STAR_IDS, SYNTH, prepEngine, prepSynthetic, syntheticDefinition, completeEvidence, rawBranchOf, rawBranchOfFunction
} from './fixtures/formationsV3Charts.mjs';
import { evaluateFormationBatch, evaluateFormation } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { FORMATION_RELATIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';

const byId = batch => new Map(batch.results.map(r => [r.definitionId, r]));

// ---------------- P1 / P2 on the real chart (Giap Tuat 1994: Kinh at Mao, Da at Suu, Tu Phu at Menh Dan) ----------------
const real = prepEngine(1994, 2, 0, 1);

test('P1: FD-01 + FD-P58 on a real chart: FREL-01 is a disclosed LIVE_PEER on the shared Menh anchor', () => {
    const { boxes, menh } = real.tuviInfo;
    assert.equal(menh, 3);
    assert.equal(rawBranchOfFunction(boxes, 'MỆNH'), 3);
    assert.deepEqual(rawBranchOf(boxes, 'Kình Dương'), [4]);
    assert.deepEqual(rawBranchOf(boxes, 'Đà La'), [2]);
    assert.deepEqual(rawBranchOf(boxes, 'Tử Vi'), [3]);
    assert.deepEqual(rawBranchOf(boxes, 'Thiên Phủ'), [3]);
    const batch = evaluateFormationBatch(['FD-01', 'FD-P58'], real.prepared.handle, { sources: SOURCES });
    assert.equal(batch.valid, true);
    const results = byId(batch);
    const one = results.get('FD-01');
    assert.equal(one.status, 'UNRESOLVED');
    assert.equal(one.intrinsicResult, 'UNRESOLVED');
    const peer = one.peers.find(p => p.relationId === 'FREL-01');
    assert.equal(peer.definitionId, 'FD-P58');
    assert.equal(peer.result, 'UNRESOLVED');
    assert.equal(peer.live, true);
    assert.equal(peer.anchorCheck, 'SHARED');
    assert.equal(peer.availability, 'BATCH_MEMBER');
    assert.equal(peer.peerEffect, 'LIVE_PEER');
    assert.equal(peer.relationStatus, 'UNRESOLVED');
    assert.equal(peer.scope, 'SAME_ANCHOR');
    const other = results.get('FD-P58');
    assert.equal(other.status, 'UNRESOLVED');
    assert.equal(other.peers[0].definitionId, 'FD-01');
    assert.equal(other.peers[0].live, true);
    // Output follows the input order; a reversed batch is deep-equal by id.
    assert.deepEqual(batch.results.map(r => r.definitionId), ['FD-01', 'FD-P58']);
    const reversed = evaluateFormationBatch(['FD-P58', 'FD-01'], real.prepared.handle, { sources: SOURCES });
    assert.deepEqual(reversed.results.map(r => r.definitionId), ['FD-P58', 'FD-01']);
    assert.deepEqual(byId(reversed), results);
    assert.equal(FORMATION_RELATIONS_V1.length, 1);
    assert.equal(FORMATION_RELATIONS_V1[0].scope, 'SAME_ANCHOR');
    assert.equal(FORMATION_RELATIONS_V1.some(r => r.scope === 'CROSS_PALACE'), false, 'no source states a cross-palace relation');
});

test('P2: a peer absent from the batch is a live UNRESOLVED peer (missing identity never silences)', () => {
    const solo = evaluateFormationBatch(['FD-01'], real.prepared.handle, { sources: SOURCES });
    const r = solo.results[0];
    const peer = r.peers.find(p => p.relationId === 'FREL-01');
    assert.equal(peer.availability, 'MISSING_ENCODING_OR_BATCH_MEMBER');
    assert.equal(peer.result, 'UNRESOLVED');
    assert.equal(peer.live, true);
    assert.equal(peer.anchorCheck, 'UNKNOWN');
    assert.equal(r.status, 'UNRESOLVED');
    // The single-definition API is the batch of one: it cannot skip Rule E.
    assert.deepEqual(evaluateFormation('FD-01', real.prepared.handle, { sources: SOURCES }), r);
});

test('a relation never leaks into definitions it does not touch', () => {
    const chart = prepEngine(1984, 4, 18, 1);
    const r = evaluateFormation('FD-02', chart.prepared.handle, { sources: SOURCES });
    assert.deepEqual(r.peers, []);
});

// ---------------- P3 literal matrix with synthetic definitions ----------------
const STATUSES = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'EXCLUDED', 'DOES_NOT_APPLY', 'NOT_EVALUABLE'];
const CONV = Object.freeze({ id: 'CONV-SX', status: 'APPROVED', approved: 'tam_phuong_tu_chinh', origin: 'RESEARCH_ENUMERATED',
    alternatives: ['tam_hop', 'tam_phuong_tu_chinh'], evidenceRef: 'synthetic', usage: SYNTH });
const MATCH = { op: 'branch', target: 'menh', branches: ['Tí'] };
const NOMATCH = { op: 'branch', target: 'menh', branches: ['Sửu'] };
const UNKNOWN = { op: 'unresolved', reasonCode: 'SYNTHETIC_UNKNOWN', evidenceRef: 'synthetic' };
const SHAPES = {
    APPLIES: { condition: MATCH },
    APPLIES_UNDER_CONVENTION: { condition: { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: { convention: 'CONV-SX' }, quantifier: 'all' } },
    UNRESOLVED: { condition: UNKNOWN },
    EXCLUDED: { condition: MATCH, exclusion: MATCH },
    DOES_NOT_APPLY: { condition: NOMATCH },
    NOT_EVALUABLE: { condition: MATCH, readings: [] }
};
const make = (prefix, status) => {
    const shape = SHAPES[status];
    const def = syntheticDefinition({ definitionId: `${prefix}-${status}`, ...shape });
    return shape.readings ? Object.freeze({ ...def, readings: shape.readings }) : def;
};

test('P3: literal Rule E matrix over 6 x 6 x 3 using the pinned oracle formula and synthetic definitions', () => {
    // Tu Vi sits in the opposite palace of Menh: tam_hop misses it, tam_phuong_tu_chinh hits it, and CONV-SX approves the latter.
    const chart = prepSynthetic({ menh: 1, stars: { 7: { major: ['Tử Vi (M)'] } }, castStarIds: ALL_STAR_IDS });
    const definitions = [...STATUSES.flatMap(s => [make('OWN', s), make('PEER', s)])];
    const sources = completeEvidence(definitions.map(d => d.definitionId));
    // First pin the intrinsic outcomes of the fixtures themselves (independent of any relation).
    const alone = evaluateFormationBatch(definitions.map(d => d.definitionId), chart.prepared.handle, { sources, definitions, conventions: [CONV] });
    assert.equal(alone.valid, true);
    for (const result of alone.results) assert.equal(result.intrinsicResult, result.definitionId.split('-').slice(1).join('-'), result.definitionId);
    let checked = 0;
    for (const own of STATUSES) for (const peer of STATUSES) for (const peerEffect of ['LIVE_PEER', 'SHOWN_TOGETHER', 'NONE']) {
        const relation = Object.freeze({ relationId: `SREL-${own}-${peer}-${peerEffect}`, left: `OWN-${own}`, right: `PEER-${peer}`, peerEffect,
            relationStatus: 'UNRESOLVED', relationClass: 'SYNTHETIC', scope: 'SAME_ANCHOR', evidenceRefs: ['synthetic'], usage: SYNTH });
        const batch = evaluateFormationBatch([`OWN-${own}`, `PEER-${peer}`], chart.prepared.handle, { sources, definitions, conventions: [CONV], relations: [relation] });
        assert.equal(batch.valid, true, JSON.stringify(batch.errors));
        const row = byId(batch).get(`OWN-${own}`);
        // Oracle copied literally from interpretationV3Peers.test.mjs: CONTESTED iff positive own, LIVE_PEER, live peer result.
        const expected = ['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(own) && peerEffect === 'LIVE_PEER'
            && ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'].includes(peer) ? 'CONTESTED' : own;
        assert.equal(row.intrinsicResult, own);
        assert.equal(row.status, expected, `${own} x ${peer} x ${peerEffect}`);
        if (own !== 'NOT_EVALUABLE') assert.equal(row.peers[0].result, peer);
        else assert.deepEqual(row.peers, [], 'an invalid definition has no peer evaluation');
        if (expected === 'CONTESTED') assert.ok(row.reasonCodes.includes('RULE_E_LIVE_PEER'));
        checked += 1;
    }
    assert.equal(checked, 108);
});

// ---------------- P4 / P5 anchors ----------------
const atMenh = { op: 'branch', target: 'menh', branches: ['Tí'] };
const atQuan = { op: 'branch', target: 'quan_loc', branches: ['Thìn'] }; // Menh 1 -> Quan Loc = 1 + 4 = 5 (Thin)
const SX_A = syntheticDefinition({ definitionId: 'SX-A', condition: atMenh, anchors: ['menh'] });
const SX_B = syntheticDefinition({ definitionId: 'SX-B', condition: atQuan, anchors: ['quan_loc'] });
const relationOf = extra => Object.freeze({ relationId: 'SREL-1', left: 'SX-A', right: 'SX-B', peerEffect: 'LIVE_PEER', relationStatus: 'UNRESOLVED',
    relationClass: 'SYNTHETIC', scope: 'SAME_ANCHOR', evidenceRefs: ['synthetic'], usage: SYNTH, ...extra });
const anchored = relations => evaluateFormationBatch(['SX-A', 'SX-B'], prepSynthetic({ menh: 1 }).prepared.handle,
    { sources: completeEvidence(['SX-A', 'SX-B']), definitions: [SX_A, SX_B], relations });

test('P4: same-anchor peers on different palaces are DISJOINT and silent; an evidenced cross-palace relation contests', () => {
    const disjoint = byId(anchored([relationOf({})]));
    assert.equal(disjoint.get('SX-A').intrinsicResult, 'APPLIES');
    assert.deepEqual(disjoint.get('SX-A').matchedAnchors, ['menh']);
    assert.deepEqual(disjoint.get('SX-B').matchedAnchors, ['quan_loc']);
    assert.equal(disjoint.get('SX-A').peers[0].anchorCheck, 'DISJOINT');
    assert.equal(disjoint.get('SX-A').peers[0].live, false);
    assert.equal(disjoint.get('SX-A').status, 'APPLIES');
    assert.equal(disjoint.get('SX-B').status, 'APPLIES');
    const cross = byId(anchored([relationOf({ scope: 'CROSS_PALACE', anchorPair: { left: 'menh', right: 'quan_loc' }, evidenceRefs: ['synthetic passage ref'] })]));
    assert.equal(cross.get('SX-A').peers[0].anchorCheck, 'SHARED');
    assert.equal(cross.get('SX-A').peers[0].live, true);
    assert.equal(cross.get('SX-A').status, 'CONTESTED');
    assert.equal(cross.get('SX-B').status, 'CONTESTED');
    // The pair is directional: the reverse anchor pair does not match.
    const reverse = byId(anchored([relationOf({ scope: 'CROSS_PALACE', anchorPair: { left: 'quan_loc', right: 'menh' }, evidenceRefs: ['synthetic passage ref'] })]));
    assert.equal(reverse.get('SX-A').peers[0].anchorCheck, 'DISJOINT');
    assert.equal(reverse.get('SX-A').status, 'APPLIES');
});

test('P4: a cross-palace relation without evidence fails the batch (RELATION_EVIDENCE_REQUIRED)', () => {
    for (const evidenceRefs of [undefined, [], ['']]) {
        const batch = anchored([relationOf({ scope: 'CROSS_PALACE', anchorPair: { left: 'menh', right: 'quan_loc' }, evidenceRefs })]);
        assert.equal(batch.valid, false);
        assert.ok(batch.errors.some(e => e.code === 'RELATION_EVIDENCE_REQUIRED'));
        assert.deepEqual([...batch.results], []);
    }
    const noPair = anchored([relationOf({ scope: 'CROSS_PALACE' })]);
    assert.equal(noPair.valid, false);
    // A relation naming an unknown definition is invalid, never silently dropped.
    assert.equal(anchored([relationOf({ right: 'SX-NOPE' })]).valid, false);
});

test('P5: an unknown anchor identity is live (UNKNOWN), so the positive peer is CONTESTED', () => {
    const noQuanLoc = prepSynthetic({ menh: 1, omitFunctions: [4], stars: { 1: {} } });
    const unknownB = syntheticDefinition({ definitionId: 'SX-B', condition: { op: 'stars_in_zone', target: 'quan_loc', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, anchors: ['quan_loc'] });
    const batch = evaluateFormationBatch(['SX-A', 'SX-B'], noQuanLoc.prepared.handle,
        { sources: completeEvidence(['SX-A', 'SX-B']), definitions: [SX_A, unknownB], relations: [relationOf({})] });
    assert.equal(batch.valid, true, JSON.stringify(batch.errors));
    const results = byId(batch);
    assert.equal(results.get('SX-B').status, 'UNRESOLVED');
    assert.ok(results.get('SX-B').reasonCodes.includes('FUNCTION_PALACE_UNKNOWN'));
    assert.equal(results.get('SX-A').peers[0].anchorCheck, 'UNKNOWN');
    assert.equal(results.get('SX-A').peers[0].live, true);
    assert.equal(results.get('SX-A').intrinsicResult, 'APPLIES');
    assert.equal(results.get('SX-A').status, 'CONTESTED');
});

test('P5b (MEDIUM-3): an unresolved leaf silenced by its parent still makes the anchor possible, so the peer stays live', () => {
    // SX-B decides MATCH through its Quan Loc branch, while a Menh leaf inside the same `or` is unresolved (Tu Vi never cast).
    const silenced = syntheticDefinition({
        definitionId: 'SX-B', anchors: ['menh', 'quan_loc'],
        condition: { op: 'or', items: [atQuan, { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }] }
    });
    const chart = prepSynthetic({ menh: 1, castStarIds: [] });
    const batch = evaluateFormationBatch(['SX-A', 'SX-B'], chart.prepared.handle,
        { sources: completeEvidence(['SX-A', 'SX-B']), definitions: [SX_A, silenced], relations: [relationOf({})] });
    assert.equal(batch.valid, true, JSON.stringify(batch.errors));
    const results = byId(batch);
    assert.equal(results.get('SX-B').intrinsicResult, 'APPLIES');
    assert.deepEqual(results.get('SX-B').matchedAnchors, ['quan_loc']);
    assert.equal(results.get('SX-A').peers[0].anchorCheck, 'UNKNOWN');
    assert.equal(results.get('SX-A').peers[0].live, true);
    assert.equal(results.get('SX-A').status, 'CONTESTED');
    assert.equal(results.get('SX-B').status, 'CONTESTED');
    // Control: once the Menh leaf is known absent, both sides are fully decided and disjoint, so the peer is silent.
    const decided = prepSynthetic({ menh: 1, castStarIds: ['tu_vi'] });
    const quiet = byId(evaluateFormationBatch(['SX-A', 'SX-B'], decided.prepared.handle,
        { sources: completeEvidence(['SX-A', 'SX-B']), definitions: [SX_A, silenced], relations: [relationOf({})] }));
    assert.equal(quiet.get('SX-A').peers[0].anchorCheck, 'DISJOINT');
    assert.equal(quiet.get('SX-A').status, 'APPLIES');
});

test('relation overrides must be synthetic or the frozen V1 object', () => {
    const chart = prepSynthetic({ menh: 1 });
    const { usage, ...plain } = relationOf({});
    const batch = evaluateFormationBatch(['SX-A', 'SX-B'], chart.prepared.handle,
        { sources: completeEvidence(['SX-A', 'SX-B']), definitions: [SX_A, SX_B], relations: [plain] });
    assert.deepEqual(batch.results.map(r => [r.status, r.reasonCodes[0]]), [['NOT_EVALUABLE', 'DEFINITION_INVALID'], ['NOT_EVALUABLE', 'DEFINITION_INVALID']]);
});
