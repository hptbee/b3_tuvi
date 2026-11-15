// P3 formation catalog V1 and the structural evaluators added with it (flank_any, cluster, gated scoped marker,
// markersKnown, evidenceHolds, structure.js). Structural only: no meaning or prose is asserted anywhere here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROOT, prepEngine, prepSynthetic, syntheticChart, syntheticDefinition, completeEvidence } from './fixtures/formationsV3Charts.mjs';
import { evaluateFormation, evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import { validateFormationDefinition, validateFormationConvention } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { loadFormationSources, normalizeEvidence } from '../src/knowledge/semantics/formationsV3/sources.js';
import { prepareFormationChart, formationChartRecord, inspectFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { MARKER_LEAF_CONTRACT, BRIGHTNESS_LEAF_CONTRACT, scopedMarkerFacts } from '../src/knowledge/semantics/formationsV3/leaves.js';
import {
    FORMATION_DEFINITIONS_CATALOG_V1, FORMATION_CONVENTIONS_CATALOG_V1, TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS
} from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { cachStateOf, analyzeFormationSet, FORMATION_EXCLUSIONS_V1, FORMATION_PRIORITIES_V1 } from '../src/knowledge/semantics/formationsV3/structure.js';

const SOURCES = loadFormationSources(ROOT, TRUSTED_FORMATION_DEFINITIONS);
const CATALOG_IDS = FORMATION_DEFINITIONS_CATALOG_V1.map(d => d.definitionId);
const byId = id => TRUSTED_FORMATION_DEFINITIONS.find(d => d.definitionId === id);
const synth = (id, condition) => syntheticDefinition({ definitionId: id, condition });
const runSynth = (def, handle) => evaluateFormation(def.definitionId, handle, { definitions: [def], sources: completeEvidence([def.definitionId]) });

test('catalog: every definition and convention validates; ids never collide with V1', () => {
    for (const def of FORMATION_DEFINITIONS_CATALOG_V1) {
        const check = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
        assert.equal(check.valid, true, `${def.definitionId} ${JSON.stringify(check.errors)}`);
    }
    for (const convention of FORMATION_CONVENTIONS_CATALOG_V1) {
        assert.equal(validateFormationConvention(convention).valid, true);
        assert.equal(convention.status, 'UNAPPROVED');
    }
    assert.equal(new Set(TRUSTED_FORMATION_DEFINITIONS.map(d => d.definitionId)).size, TRUSTED_FORMATION_DEFINITIONS.length);
});

test('catalog: evidence states are bound to the pinned research, passages and decisions', () => {
    const expected = {
        'FD-P3-06': 'CONFLICT', 'FD-P3-18': 'INCOMPLETE', 'FD-P3-19': 'INCOMPLETE', 'FD-P3-25': 'CONFLICT',
        'FD-P3-27': 'COMPLETE', 'FD-P3-28': 'COMPLETE', 'FD-P3-33': 'INCOMPLETE', 'FD-P3-54': 'CONFLICT', 'FD-P57': 'INCOMPLETE'
    };
    for (const [id, state] of Object.entries(expected)) assert.equal(SOURCES.get(id).state, state, id);
    assert.ok(SOURCES.get('FD-P3-19').limitations.includes('EVIDENCE_HOLD:ANCHOR_NOT_SOURCE_STATED'));
});

// Mệnh at Tí (1): Thiên Mã seated in Mệnh, Lộc Tồn in the opposite palace (Ngọ, 7).
const locMaChart = () => prepSynthetic({ menh: 1, stars: { 1: { good: ['Thiên Mã'] }, 7: { good: ['Lộc Tồn'] } } });

test('evidenceHolds: FD-P3-19 geometry matches but evidence is held, so it is never positive', () => {
    const r = evaluateFormation('FD-P3-19', locMaChart().prepared.handle, { sources: SOURCES });
    assert.equal(r.readings[0].condition.status, 'MATCH');
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));
    assert.equal(r.evidence.state, 'INCOMPLETE');
    assert.equal(r.interpretationAllowed, false);
});

test('evidenceHolds regression: a hold-free copy loaded by the caller cannot lift the trusted definition to COMPLETE', () => {
    const copy = structuredClone(byId('FD-P3-19'));
    delete copy.evidenceHolds;
    const forged = loadFormationSources(ROOT, [copy]);
    assert.equal(forged.get('FD-P3-19').state, 'COMPLETE', 'the copy itself binds COMPLETE');
    assert.equal(normalizeEvidence(byId('FD-P3-19'), forged.get('FD-P3-19')).state, 'INCOMPLETE');
    const r = evaluateFormation('FD-P3-19', locMaChart().prepared.handle, { sources: forged });
    assert.equal(r.status, 'UNRESOLVED');
    assert.equal(r.evidence.state, 'INCOMPLETE');
    assert.ok(r.evidence.limitations.includes('EVIDENCE_HOLD:SUPPLEMENTARY_LOCATOR_NEEDS_FRESH_REVIEW'));
});

test('evidenceHolds only lower: CONFLICT and INCOMPLETE keep their state', () => {
    const held = { ...structuredClone(byId('FD-P3-19')), usage: 'synthetic_test_fixture' };
    for (const state of ['CONFLICT', 'INCOMPLETE', 'COMPLETE']) {
        const out = normalizeEvidence(held, { state });
        assert.equal(out.state, state === 'COMPLETE' ? 'INCOMPLETE' : state);
    }
});

test('flank_any: both flanks need a set star; a star inside the target does not count', () => {
    const def = synth('SX-FA', { op: 'flank_any', target: 'menh', starIds: ['van_xuong', 'van_khuc', 'ta_phu'] });
    const all = ['van_xuong', 'van_khuc', 'ta_phu'];
    const status = spec => runSynth(def, prepSynthetic(spec).prepared.handle).status;
    assert.equal(status({ menh: 1, stars: { 12: { good: ['Văn Xương'] }, 2: { good: ['Tả Phù'] } } }), 'APPLIES');
    assert.equal(status({ menh: 1, stars: { 12: { good: ['Văn Xương'] } }, castStarIds: all }), 'DOES_NOT_APPLY');
    assert.equal(status({ menh: 1, stars: { 12: { good: ['Văn Xương'] } } }), 'UNRESOLVED');
    assert.equal(status({ menh: 1, stars: { 1: { good: ['Văn Xương', 'Tả Phù'] } }, castStarIds: all }), 'DOES_NOT_APPLY');
});

test('cluster: at least min stars of an explicit set in the zone; unknown placements keep it UNRESOLVED', () => {
    const set = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
    const def = synth('SX-CL', { op: 'cluster', target: 'menh', starIds: set, at: 'tam_phuong_tu_chinh', min: 2, setRef: 'synthetic' });
    const status = spec => runSynth(def, prepSynthetic(spec).prepared.handle).status;
    assert.equal(status({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] }, 7: { bad: ['Kình Dương'] } }, castStarIds: set }), 'APPLIES');
    assert.equal(status({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] }, 2: { bad: ['Kình Dương'] } }, castStarIds: set }), 'DOES_NOT_APPLY');
    assert.equal(status({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] } } }), 'UNRESOLVED');
    const bad = { op: 'cluster', target: 'menh', starIds: set, at: 'target', min: 5, setRef: 'x' };
    assert.equal(validateFormationDefinition(synth('SX-CL2', bad)).valid, false, 'min above the set size');
    assert.equal(validateFormationDefinition(synth('SX-CL3', { ...bad, min: 1, setRef: undefined })).valid, false, 'setRef required');
});

test('markersKnown: engine casts know Tuần/Triệt; synthetic charts only when they declare markersCast', () => {
    assert.equal(formationChartRecord(prepEngine(1984, 4, 18, 1).prepared.handle).markersKnown, true);
    const built = syntheticChart({ menh: 1, triet: [1] });
    assert.equal(formationChartRecord(prepareFormationChart({ chart: built.chart, provenance: built.provenance }).handle).markersKnown, false);
    assert.equal(formationChartRecord(prepareFormationChart({ chart: built.chart, provenance: { ...built.provenance, markersCast: true } }).handle).markersKnown, true);
});

test('scoped marker: no Tuần/Triệt scope contract, so the leaf stays BLOCKED_OPERAND:marker even with known markers', () => {
    assert.equal(MARKER_LEAF_CONTRACT.active, false);
    assert.equal(Object.isFrozen(MARKER_LEAF_CONTRACT), true);
    const def = synth('SX-MK', { op: 'marker', markers: ['tuan', 'triet'], scope: 'target', target: 'menh' });
    assert.equal(validateFormationDefinition(def).valid, true);
    const built = syntheticChart({ menh: 1, triet: [1] });
    const handle = prepareFormationChart({ chart: built.chart, provenance: { ...built.provenance, markersCast: true } }).handle;
    const r = runSynth(def, handle);
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('BLOCKED_OPERAND:marker'));
    assert.equal(validateFormationDefinition(synth('SX-MK2', { op: 'marker', markers: ['tuan'], scope: 'target' })).valid, false, 'zone scope needs a target');
    assert.equal(validateFormationDefinition(synth('SX-MK3', { op: 'marker', markers: ['tuan'], scope: 'UNSPECIFIED', target: 'menh' })).valid, false, 'UNSPECIFIED has no target');
});

test('scopedMarkerFacts (inert geometry reader): MATCH / NO_MATCH / UNRESOLVED on fixtures only', () => {
    const node = { op: 'marker', markers: ['triet'], scope: 'target', target: 'menh' };
    const facts = (triet, markersKnown) => {
        const built = syntheticChart({ menh: 1, triet });
        const handle = prepareFormationChart({ chart: built.chart, provenance: built.provenance }).handle;
        return scopedMarkerFacts(node, { chart: inspectFormationChart(handle).chart, known: () => true, markersKnown }).status;
    };
    assert.equal(facts([1], true), 'MATCH');
    assert.equal(facts([3], true), 'NO_MATCH');
    assert.equal(facts([1], false), 'UNRESOLVED');
});

test('brightness stays blocked for formations while MDC-P2BR/1 is not adopted for them', () => {
    assert.equal(BRIGHTNESS_LEAF_CONTRACT.contractId, 'MDC-P2BR/1');
    const def = synth('SX-BR', { op: 'brightness', target: 'menh', starId: 'tu_vi', grade: 'sáng sủa' });
    const r = runSynth(def, prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } }).prepared.handle);
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.reasonCodes.includes('BLOCKED_OPERAND:brightness'));
});

test('FD-P3-28 Phiếm Thủy Đào Hoa: a real engine positive is structural only', () => {
    const chart = prepEngine(1973, 4, 9, 0);
    const menh = chart.chart.palaces.find(p => p.functionId === 'menh');
    assert.equal(menh.branchName, 'Hợi');
    const r = evaluateFormation('FD-P3-28', chart.prepared.handle, { sources: SOURCES });
    assert.equal(r.status, 'APPLIES');
    assert.deepEqual(r.matchedFacts.filter(f => f.starId).map(f => f.starId).sort(), ['da_la', 'tham_lang']);
    assert.equal(r.interpretationAllowed, false);
});

test('catalog on engine casts: only FD-P3-28 can be positive; nothing is interpretation-eligible', () => {
    for (const [y, m, h, g] of [[1960, 1, 1, 0], [1973, 4, 9, 0], [1984, 4, 18, 1], [1991, 7, 17, 1], [2005, 10, 9, 0]]) {
        const batch = evaluateFormationBatch(CATALOG_IDS, prepEngine(y, m, h, g).prepared.handle, { sources: SOURCES });
        assert.equal(batch.valid, true);
        for (const r of batch.results) {
            assert.equal(r.interpretationAllowed, false);
            assert.notEqual(r.status, 'NOT_EVALUABLE', r.definitionId);
            if (r.definitionId !== 'FD-P3-28') assert.ok(!['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(r.status), r.definitionId);
        }
    }
});

test('structure.js: cách states, geometry exclusions and unauthorised priority', () => {
    assert.equal(cachStateOf({ definitionId: 'X', status: 'APPLIES', reasonCodes: [] }).cachState, 'THANH_CACH_STRUCTURAL');
    assert.equal(cachStateOf({ definitionId: 'X', status: 'EXCLUDED', reasonCodes: [] }).cachState, 'PHA_CACH_STRUCTURAL');
    const pending = cachStateOf({ definitionId: 'X', status: 'UNRESOLVED', reasonCodes: ['QUALIFIER_UNRESOLVED'] });
    assert.equal(pending.cachState, 'CHUA_XAC_DINH');
    assert.equal(pending.qualifierPending, true);
    assert.equal(pending.qualifierEffect, 'NOT_AUTHORIZED');
    assert.deepEqual(FORMATION_EXCLUSIONS_V1.map(x => x.exclusionId), ['FX-01', 'FX-02']);
    const res = (id, status) => ({ definitionId: id, status, reasonCodes: [], matchedAnchors: [] });
    const both = analyzeFormationSet([res('FD-04', 'APPLIES'), res('FD-P3-06', 'APPLIES'), res('FD-P3-27', 'DOES_NOT_APPLY'), res('FD-P3-28', 'APPLIES')]);
    assert.deepEqual(both.exclusionChecks.map(c => c.state), ['VIOLATED', 'CONSISTENT']);
    assert.deepEqual(both.conflicts, ['FD-04', 'FD-P3-06']);
    assert.equal(both.states.find(s => s.definitionId === 'FD-04').status, 'APPLIES', 'statuses are never rewritten');
    assert.equal(analyzeFormationSet([res('FD-04', 'APPLIES')]).exclusionChecks[0].state, 'NOT_CHECKED');
    assert.deepEqual(FORMATION_PRIORITIES_V1, []);
    const notes = analyzeFormationSet([], { priorities: [{ priorityId: 'P1' }, { priorityId: 'P2', adoptedDecisionRef: 'x' }] }).priorityNotes;
    assert.deepEqual(notes.map(n => [n.effect, n.reason]), [['NOT_APPLIED', 'PRIORITY_NOT_AUTHORIZED'], ['NOT_APPLIED', 'PRIORITY_CONTRACT_NOT_WIRED']]);
    assert.equal(both.interpretationAllowed, false);
    assert.equal(both.precedence, 'NONE');
    assert.equal(Object.isFrozen(both), true);
});
