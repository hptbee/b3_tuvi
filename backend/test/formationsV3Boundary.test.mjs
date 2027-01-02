import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    SOURCES, ENGINE, engineChart, prepEngine, prepSynthetic
} from './fixtures/formationsV3Charts.mjs';
import { evaluateNormalizedFormulas } from '../src/engine/combinationMatch.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import { zoneIds } from '../src/engine/ruleEngine.js';
import { evaluateExtAstTree } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import catalog from '../src/data/combinations.json' with { type: 'json' };
import {
    FORMATION_STATUSES, FORMATION_DEFINITIONS_V1, prepareFormationChart, inspectFormationChart, evaluateFormation, evaluateFormationBatch
} from '../src/knowledge/semantics/formationsV3/index.js';

const ALL_IDS = FORMATION_DEFINITIONS_V1.map(d => d.definitionId);
const FORBIDDEN_RESULT_KEYS = /^(meaning|text|prose|polarity|valence|score|fortune|good|bad|summary|advice)$/;

// ---------------- F1: corruptions from formationBoundary.test.mjs ----------------
const corruptions = [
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
];

test('F1: every structural corruption is FACT_CONFLICT, every definition NOT_EVALUABLE, and the legacy matcher agrees', () => {
    const base = prepEngine(1984, 4, 18, 1); // D8 chart
    const slice = catalog.filter(c => c.name === 'Mệnh Vô Chính Diệu');
    assert.equal(slice.length, 1);
    assert.equal(base.prepared.valid, true);
    assert.equal(evaluateNormalizedFormulas(base.chart, slice).length, 1, 'control: the uncorrupted chart matches');
    assert.ok(base.chart.palaces[2].stars.length > 0, 'fixture premise for the palace-3 corruptions');
    corruptions.forEach((mutate, index) => {
        const corrupted = structuredClone(base.chart);
        mutate(corrupted);
        const prepared = prepareFormationChart({ chart: corrupted, provenance: ENGINE });
        assert.equal(prepared.valid, false, `corruption ${index}`);
        assert.ok(prepared.errors.some(e => e.code === 'FACT_CONFLICT'), `corruption ${index}`);
        assert.equal(inspectFormationChart(prepared.handle), null);
        const batch = evaluateFormationBatch(ALL_IDS, prepared.handle, { sources: SOURCES });
        assert.equal(batch.valid, true);
        for (const result of batch.results) {
            assert.equal(result.status, 'NOT_EVALUABLE', `corruption ${index} ${result.definitionId}`);
            assert.deepEqual(result.reasonCodes, ['FACT_CONFLICT']);
            assert.equal(result.interpretationAllowed, false);
        }
        assert.deepEqual(evaluateNormalizedFormulas(corrupted, slice), []);
    });
});

test('F2: a duplicated function identity is FACT_CONFLICT', () => {
    const base = engineChart(1984, 4, 18, 1);
    const copy = structuredClone(base.chart);
    copy.palaces.find(p => p.functionId === 'tai_bach').functionId = 'quan_loc';
    assert.equal(copy.palaces.filter(p => p.functionId === 'quan_loc').length, 2);
    const prepared = prepareFormationChart({ chart: copy, provenance: ENGINE });
    assert.equal(prepared.valid, false);
    assert.ok(prepared.errors.some(e => e.code === 'FACT_CONFLICT' && e.path.endsWith('.functionId')));
    // Two QUAN LỘC labels on a synthetic chart are rejected as well.
    const synthetic = prepSynthetic({ menh: 1, labels: { 5: 'QUAN LỘC', 9: 'QUAN LỘC' } });
    assert.equal(synthetic.prepared.valid, false);
    assert.equal(synthetic.prepared.errors[0].code, 'FACT_CONFLICT');
});

test('P15: distinct but wrongly seated function labels cannot turn a real negative into a formation MATCH', () => {
    const { chart } = prepEngine(1984, 4, 18, 1);
    const quan = chart.palaces.find(p => p.functionId === 'quan_loc');
    const tai = chart.palaces.find(p => p.functionId === 'tai_bach');
    assert.equal(quan.branchId, 12);
    assert.equal(tai.branchId, 4);
    assert.ok(tai.stars.some(s => s.starId === 'thien_co'));
    assert.ok(!quan.stars.some(s => s.starId === 'thien_co'));
    const leaf = { op: 'stars_in_zone', target: 'quan_loc', starIds: ['thien_co'], at: 'target', quantifier: 'all' };
    assert.equal(evaluateExtAstTree(leaf, chart).status, 'NO_MATCH');
    assert.equal(evaluateExtAstTree({ ...leaf, target: 'tai_bach' }, chart).status, 'MATCH');

    const swapped = structuredClone(chart);
    const q = swapped.palaces.find(p => p.functionId === 'quan_loc');
    const t = swapped.palaces.find(p => p.functionId === 'tai_bach');
    // A permutation still passes the old uniqueness-only check; star facts and the branch ring remain unchanged.
    for (const k of ['functionId', 'functionLabel']) [q[k], t[k]] = [t[k], q[k]];
    assert.equal(new Set(swapped.palaces.map(p => p.functionId)).size, 12);
    assert.deepEqual(swapped.byStarId, chart.byStarId);
    const prepared = prepareFormationChart({ chart: swapped, provenance: ENGINE });
    assert.equal(prepared.valid, false);
    assert.ok(prepared.errors.some(e => e.code === 'FACT_CONFLICT' && e.path.endsWith('.functionId')));
    const ext = evaluateExtAstTree(leaf, swapped);
    assert.equal(ext.status, 'UNRESOLVED');
    assert.equal(ext.reasonCode, 'FACT_CONFLICT');
    assert.equal(ext.interpretationAllowed, false);
    assert.ok(evaluateFormationBatch(ALL_IDS, prepared.handle, { sources: SOURCES }).results.every(
        r => r.status === 'NOT_EVALUABLE' && r.reasonCodes[0] === 'FACT_CONFLICT'));
});

test('P15: twelve rotations preserve the canonical ring; missing synthetic roles stay unknown', () => {
    const wrap = x => ((x - 1) % 12 + 12) % 12 + 1;
    for (let menh = 1; menh <= 12; menh++) {
        const c = prepSynthetic({ menh });
        assert.equal(c.prepared.valid, true);
        for (const [i, fn] of PALACE_FUNCTION_ORDER.entries()) {
            const p = c.chart.palaces.find(x => x.functionId === fn);
            assert.equal(p.branchId, wrap(menh + i));
            const rel = branchIndexRelations(p.branchId);
            assert.deepEqual(rel.tamHop, [wrap(p.branchId + 4), wrap(p.branchId - 4)]);
            assert.equal(rel.xungChieu, wrap(p.branchId + 6));
            assert.deepEqual(rel.giap, [wrap(p.branchId - 1), wrap(p.branchId + 1)]);
            assert.deepEqual(zoneIds(p, 'tam_hop'), [p.branchId, ...rel.tamHop]);
            assert.deepEqual(zoneIds(p, 'tam_hop_partners'), rel.tamHop);
            assert.deepEqual(zoneIds(p, 'tam_phuong_tu_chinh'), [p.branchId, ...rel.tamHop, rel.xungChieu]);
            assert.deepEqual(zoneIds(p, 'aspect'), [...rel.tamHop, rel.xungChieu]);
            assert.deepEqual(zoneIds(p, 'opposite'), [rel.xungChieu]);
            assert.equal(branchIndexRelations(rel.nhiHop).nhiHop, p.branchId);
        }
    }
    // A fixed development cast date across all twelve hour branches rotates Mệnh through the whole ring.
    // This is a 12-case validity check, not a coverage benchmark.
    const realMenhBranches = new Set();
    for (let hour = 0; hour < 24; hour += 2) {
        const cast = prepEngine(1984, 4, hour, 1);
        assert.equal(cast.prepared.valid, true);
        const menh = Number(cast.chart.menhPalaceId);
        realMenhBranches.add(menh);
        for (const [i, fn] of PALACE_FUNCTION_ORDER.entries()) {
            assert.equal(cast.chart.palaces.find(p => p.functionId === fn).branchId, wrap(menh + i));
        }
    }
    assert.equal(realMenhBranches.size, 12);
    const partial = prepSynthetic({ menh: 12, omitFunctions: [4] });
    assert.equal(partial.prepared.valid, true);
    const result = evaluateExtAstTree({ op: 'branch', target: 'quan_loc', branches: ['Mão'] }, partial.prepared.handle);
    assert.equal(result.status, 'UNRESOLVED');
    assert.equal(result.reasonCode, 'FUNCTION_PALACE_UNKNOWN');
    // A named but wrongly seated role is not equivalent to missing data.
    const misplaced = prepSynthetic({ menh: 12, omitFunctions: [8], labels: { 4: 'TÀI BẠCH' } });
    assert.equal(misplaced.prepared.valid, false);
    assert.ok(misplaced.prepared.errors.some(e => e.code === 'FACT_CONFLICT'));
    const unknownId = structuredClone(partial.chart);
    unknownId.palaces.find(p => p.functionId === 'tai_bach').functionId = 'foreign_role';
    const unknownPrepared = prepareFormationChart({ chart: unknownId, provenance: partial.provenance });
    assert.equal(unknownPrepared.valid, false);
    assert.ok(unknownPrepared.errors.some(e => e.code === 'FACT_CONFLICT'));
});

test('P15: one_per_palace requires distinct physical branches, not two labels overlaying one palace', () => {
    const { chart, prepared } = prepEngine(1994, 2, 0, 1);
    assert.equal(prepared.valid, true);
    assert.equal(chart.menhPalaceId, chart.thanPalaceId);
    assert.deepEqual([chart.byStarId.tu_vi[0].palaceId, chart.byStarId.thien_phu[0].palaceId],
        [chart.menhPalaceId, chart.menhPalaceId]);
    const node = { op: 'one_per_palace', palaces: ['menh', 'than'], starIds: ['tu_vi', 'thien_phu'] };
    assert.equal(evaluateExtAstTree(node, prepared.handle).reasonCode, 'BLOCKED_OPERAND:than');
    // EXT-01 fact path enabled only for this technical fixture; no authority/publication is granted.
    const structural = evaluateExtAstTree(node, prepared.handle, { ext01ThanActive: true });
    assert.equal(structural.status, 'NO_MATCH');
    assert.equal(structural.interpretationAllowed, false);
    const duplicate = evaluateExtAstTree({ ...node, palaces: ['menh', 'menh'] }, prepared.handle);
    assert.equal(duplicate.status, 'NO_MATCH');

    // Positive: two *different* cast branches with actual star placements.
    const quan = chart.palaces.find(p => p.functionId === 'quan_loc');
    const other = quan.stars.find(s => s.starId && s.category === 'chinh_tinh');
    assert.ok(other);
    assert.notEqual(String(quan.branchId), chart.menhPalaceId);
    const positive = evaluateExtAstTree({ ...node, palaces: ['menh', 'quan_loc'], starIds: ['tu_vi', other.starId] }, prepared.handle);
    assert.equal(positive.status, 'MATCH');
    assert.equal(positive.interpretationAllowed, false);

    const partial = prepSynthetic({ menh: 1, stars: { 1: { major: ['Tử Vi (M)'] } } });
    const missing = evaluateExtAstTree({ ...node, palaces: ['menh', 'quan_loc'] }, partial.prepared.handle);
    assert.equal(missing.status, 'UNRESOLVED');
    assert.equal(missing.reasonCode, 'STAR_PLACEMENT_MISSING');
    const hoa = evaluateExtAstTree({ ...node, starIds: ['tu_vi', 'hoa_loc'] }, prepared.handle, { ext01ThanActive: true });
    assert.equal(hoa.status, 'UNRESOLVED');
    assert.equal(hoa.reasonCode, 'BLOCKED_OPERAND:tu_hoa');
});

test('F3: an ENGINE_CAST claim must be a complete cast; synthetic charts must say what they cast', () => {
    const partial = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } } });
    const claimed = prepareFormationChart({ chart: partial.chart, provenance: ENGINE });
    assert.equal(claimed.valid, false);
    assert.ok(claimed.errors.some(e => e.code === 'INCOMPLETE_ENGINE_CAST' && e.path.endsWith('thien_phu')));
    const results = evaluateFormationBatch(ALL_IDS, claimed.handle, { sources: SOURCES }).results;
    assert.ok(results.every(r => r.status === 'NOT_EVALUABLE' && r.reasonCodes[0] === 'INCOMPLETE_ENGINE_CAST'));
    // A missing function label or an unknown star in an engine cast is incomplete too.
    const engine = engineChart(1984, 4, 18, 1);
    const unlabeled = structuredClone(engine.chart);
    unlabeled.palaces.find(p => p.functionId === 'tai_bach').functionId = null;
    assert.ok(prepareFormationChart({ chart: unlabeled, provenance: ENGINE }).errors.some(e => e.code === 'INCOMPLETE_ENGINE_CAST'));
    const withUnknown = structuredClone(engine.chart);
    withUnknown.unknownStars.push({ displayName: 'Ghost', palaceId: '1', brightness: null });
    assert.ok(prepareFormationChart({ chart: withUnknown, provenance: ENGINE }).errors.some(e => e.code === 'INCOMPLETE_ENGINE_CAST'));
    // Provenance is mandatory.
    for (const provenance of [undefined, { kind: 'WHATEVER' }, { kind: 'SYNTHETIC_PARTIAL' }, { kind: 'SYNTHETIC_PARTIAL', castStarIds: [1] }]) {
        assert.equal(prepareFormationChart({ chart: engine.chart, provenance }).valid, false);
    }
    assert.equal(prepareFormationChart({ chart: null, provenance: ENGINE }).valid, false);
    assert.equal(prepareFormationChart().valid, false);
});

test('a valid synthetic chart is prepared, frozen, and inspect returns a frozen copy', () => {
    const built = prepSynthetic({ menh: 3, stars: { 3: { major: ['Tử Vi (M)'] } } });
    assert.equal(built.prepared.valid, true);
    assert.equal(Object.isFrozen(built.prepared), true);
    const inspected = inspectFormationChart(built.prepared.handle);
    assert.equal(Object.isFrozen(inspected), true);
    assert.equal(Object.isFrozen(inspected.chart), true);
    assert.notEqual(inspected.chart, built.chart, 'the input chart is copied, never retained');
    assert.deepEqual(inspected.provenance.castStarIds, ['tu_vi']);
});

// ---------------- I1 cohort property ----------------
test('I1: cohort 1984..1995 x 12 months x hours {0,6,12,18} x genders = 1152 charts; APPLIES implies complete, unblocked evidence', () => {
    const seen = new Map();
    let charts = 0;
    for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [1, -1]) {
        const built = prepEngine(year, month, hour, gender);
        assert.equal(built.prepared.valid, true, `${year}-${month} h${hour} g${gender}`);
        charts += 1;
        const batch = evaluateFormationBatch(ALL_IDS, built.prepared.handle, { sources: SOURCES });
        assert.equal(batch.valid, true);
        for (const r of batch.results) {
            assert.ok(FORMATION_STATUSES.includes(r.status), r.status);
            assert.ok(FORMATION_STATUSES.includes(r.intrinsicResult));
            assert.equal(r.interpretationAllowed, false);
            seen.set(`${r.definitionId}:${r.status}`, (seen.get(`${r.definitionId}:${r.status}`) ?? 0) + 1);
            if (r.status === 'APPLIES') {
                assert.equal(r.evidence.state, 'COMPLETE');
                assert.equal(r.missingFacts.length, 0);
                assert.equal(r.blockedOperands.length, 0);
                assert.equal(r.conventions.decisive.length, 0);
                assert.ok(r.readings.length >= 1 && r.readings.every(x => x.outcome === 'APPLIES'));
                assert.ok(r.peers.every(p => !p.live), 'a positive result never carries a live peer');
            }
            if (['FD-01', 'FD-03', 'FD-04', 'FD-05', 'FD-P58'].includes(r.definitionId)) {
                assert.ok(!['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(r.status), `${r.definitionId} must never be positive`);
            }
            assert.notEqual(r.status, 'APPLIES_UNDER_CONVENTION', 'the initial set has zero approved conventions');
            assert.notEqual(r.status, 'CONTESTED');
            assert.notEqual(r.status, 'NOT_EVALUABLE');
        }
    }
    assert.equal(charts, 1152);
    // The cohort exercises both polarities of the structurally positive definitions. FD-03 never matches in this
    // cohort (Ta and Huu rarely share Suu/Mui) and, since the accepted decision gates on bright, it can never be positive anyway;
    // only FD-02 and FD-06 can reach APPLIES.
    assert.ok(seen.get('FD-02:APPLIES') > 0 && seen.get('FD-06:APPLIES') > 0 && seen.get('FD-03:DOES_NOT_APPLY') > 0, JSON.stringify([...seen]));
    assert.ok(seen.get('FD-01:UNRESOLVED') > 0 && seen.get('FD-04:UNRESOLVED') > 0 && seen.get('FD-P58:UNRESOLVED') > 0, JSON.stringify([...seen]));
});

// ---------------- I2 / I3 ----------------
function scan(value, path = '$') {
    if (Array.isArray(value)) return value.flatMap((v, i) => scan(v, `${path}[${i}]`));
    if (!value || typeof value !== 'object') return [];
    return Object.entries(value).flatMap(([k, v]) => (FORBIDDEN_RESULT_KEYS.test(k) ? [`${path}.${k}`] : []).concat(scan(v, `${path}.${k}`)));
}
const deepFrozen = value => !value || typeof value !== 'object' || (Object.isFrozen(value) && Object.values(value).every(deepFrozen));
const RESULT_KEYS = ['alternativeChecks', 'blockedOperands', 'conventions', 'definitionId', 'evidence', 'formationId', 'formulaParity', 'grades', 'interpretationAllowed',
    'intrinsicResult', 'matchedAnchors', 'matchedFacts', 'missingFacts', 'peers', 'readings', 'reasonCodes', 'status', 'unencodedClauses', 'usage'];

test('I2: no meaning, polarity, score or prose key anywhere in any result; interpretationAllowed is false; the key set is whitelisted', () => {
    const fixtures = [prepEngine(1988, 6, 7, 1), prepEngine(1984, 4, 18, 1), prepEngine(1984, 5, 20, 1), prepEngine(1986, 2, 6, 1), prepEngine(1994, 2, 0, 1), prepEngine(1984, 1, 6, 1)];
    for (const built of fixtures) {
        for (const r of evaluateFormationBatch(ALL_IDS, built.prepared.handle, { sources: SOURCES }).results) {
            assert.deepEqual(scan(r), []);
            assert.equal(r.interpretationAllowed, false);
            assert.deepEqual(Object.keys(r).sort(), RESULT_KEYS);
        }
    }
    const unknown = evaluateFormation('FD-XX', fixtures[0].prepared.handle, { sources: SOURCES });
    assert.deepEqual(Object.keys(unknown).sort(), RESULT_KEYS);
    assert.deepEqual(scan(unknown), []);
    // Definitions disclose unencoded clauses as `text`; results rename them so the scan above stays clean.
    const fd01 = evaluateFormation('FD-01', fixtures[0].prepared.handle, { sources: SOURCES });
    assert.ok(fd01.unencodedClauses.length > 0 && fd01.unencodedClauses.every(c => c.gating === false && typeof c.clause === 'string'));
});

test('I3: evaluation is pure: input chart unchanged, results deep-frozen and repeatable, no fs outside sources.js', () => {
    const built = engineChart(1988, 6, 7, 1);
    const before = structuredClone(built.chart);
    const prepared = prepareFormationChart({ chart: built.chart, provenance: ENGINE });
    const first = evaluateFormationBatch(ALL_IDS, prepared.handle, { sources: SOURCES });
    const second = evaluateFormationBatch(ALL_IDS, prepared.handle, { sources: SOURCES });
    assert.deepEqual(built.chart, before);
    assert.deepEqual(first, second);
    assert.equal(deepFrozen(first), true);
    assert.equal(deepFrozen(prepared), true);
    assert.throws(() => { 'use strict'; first.results[0].status = 'APPLIES'; }, TypeError);
    // The prepared copy is isolated from later mutation of the caller's object.
    built.chart.palaces[0].stars = null;
    assert.deepEqual(evaluateFormationBatch(ALL_IDS, prepared.handle, { sources: SOURCES }), first);

    const dir = fileURLToPath(new URL('../src/knowledge/semantics/formationsV3/', import.meta.url));
    const files = readdirSync(dir).filter(f => f.endsWith('.js'));
    assert.deepEqual(files.sort(), [
        'catalogV1.js', 'catalogV2.js', 'catalogW1.js', 'catalogW1Ext.js',
        'chartFacts.js', 'definitions.js', 'evaluate.js', 'formationLifecycleMetadata.js',
        'index.js', 'leaves.js', 'lifecycleEngine.js', 'scope006FormationReadiness.js',
        'sources.js', 'status.js', 'structure.js'
    ]);
    for (const file of files) {
        const source = readFileSync(dir + file, 'utf8');
        const importsFs = /from\s+['"](node:)?fs(\/promises)?['"]/.test(source) || /require\(['"](node:)?fs/.test(source);
        assert.equal(importsFs, file === 'sources.js' || file === 'catalogW1.js', `${file} fs import`);
        assert.ok(!/writeFile|appendFile|unlink|mkdir|rmSync|createWriteStream/.test(source), `${file} never writes`);
        assert.ok(!/PUBLIC_COMBINATION_TEXT|p3Runtime|combinationPublic/.test(source), `${file} does not touch P3 or public combination text`);
        assert.ok(!/express|http|app\.(get|post)/.test(source.replace(/\/\/.*$/gm, '')), `${file} has no route`);
    }
});

test('the surface never writes an approval: conventions stay UNAPPROVED and definitions stay frozen after a full run', () => {
    const built = prepEngine(1984, 1, 6, 1);
    evaluateFormationBatch(ALL_IDS, built.prepared.handle, { sources: SOURCES });
    const index = readFileSync(fileURLToPath(new URL('../src/knowledge/semantics/formationsV3/index.js', import.meta.url)), 'utf8');
    assert.ok(!/approve|decision|contradicts/i.test(index.replace(/\/\/.*$/gm, '').replace(/FORMATION_[A-Z_]+/g, '')));
    assert.ok(FORMATION_DEFINITIONS_V1.every(d => Object.isFrozen(d)));
});
