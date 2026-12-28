// Independent Wave 4 Phase 2 adversarial QA & governance security suite for formationsV3Ext and formationParity (WS-E1).
// Zero wall-clock timing assertions; pure deterministic hostile-input, anti-spoofing, school-isolation, calendar-boundary,
// exhaustive witness/histogram/impossibility, public-isolation, and vn-tam-hop-default non-regression verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { DEFAULT_SCHOOL, resolveSchool } from '../src/engine/schoolProfile.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { resolveDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../src/knowledge/semantics/formationsV3/sources.js';
import { evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';

import * as ext from '../private/formationsV3Ext/index.js';
import * as parity from '../private/formationParity/index.js';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');

const canonical = (v) => (Array.isArray(v)
    ? v.map(canonical)
    : v !== null && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
        : v);

const sha256File = (relFromRepo) => createHash('sha256').update(readFileSync(join(REPO_ROOT, relFromRepo))).digest('hex');
const sha256Json = (value) => createHash('sha256').update(JSON.stringify(canonical(value)), 'utf8').digest('hex');

const walkFiles = (dir) => readdirSync(dir).flatMap((name) => {
    if (name === 'node_modules') return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walkFiles(full) : [full];
});

function buildHostileTrapHarness() {
    let trapHits = 0;
    const trip = (label) => {
        trapHits += 1;
        throw new Error(`HOSTILE_TRAP_INVOKED:${label}`);
    };

    const makeProxy = (target, tag) => new Proxy(target, {
        get() { return trip(`${tag}:get`); },
        set() { return trip(`${tag}:set`); },
        has() { return trip(`${tag}:has`); },
        ownKeys() { return trip(`${tag}:ownKeys`); },
        getOwnPropertyDescriptor() { return trip(`${tag}:getOwnPropertyDescriptor`); },
        getPrototypeOf() { return trip(`${tag}:getPrototypeOf`); },
    });

    const makeGetterObject = (keys, tag) => {
        const obj = {};
        for (const k of keys) {
            Object.defineProperty(obj, k, {
                enumerable: true,
                configurable: true,
                get() { return trip(`${tag}:getter:${k}`); },
            });
        }
        return obj;
    };

    return {
        getTrapHits: () => trapHits,
        resetTrapHits: () => { trapHits = 0; },
        objectProxy: makeProxy({ op: 'branch', target: 'menh', branches: ['Dần'] }, 'objProxy'),
        arrayProxy: makeProxy(['FD-01'], 'arrProxy'),
        getterChartHandle: makeGetterObject(['handle', 'chart', 'provenance', 'birthContext', 'temporalContext', 'palaces'], 'chartGetter'),
        getterOptions: makeGetterObject(['authority', 'capability', 'definitions', 'conventions', 'relations', 'schoolProfileId', 'sources', 'probeToken', 'approved'], 'optsGetter'),
        getterDef: makeGetterObject(['definitionId', 'formationId', 'usage', 'schoolProfileId', 'readings'], 'defGetter'),
        getterGates: makeGetterObject(['__probeVerified', 'probeVerified', 'd1BrightnessActive', 'd3TuHoaActive', 'sp01MarkerActive', 'd7TemporalAdopted'], 'gatesGetter'),
    };
}

function assertCleanPrototypes() {
    assert.equal(({}).anti3Polluted, undefined, 'Object.prototype.anti3Polluted polluted');
    assert.equal(([]).anti3Polluted, undefined, 'Array.prototype.anti3Polluted polluted');
    assert.equal(Object.hasOwn(Object.prototype, 'anti3Polluted'), false, 'Object.prototype gained own anti3Polluted');
}

const FORBIDDEN_SCORING_OR_PROSE_TOKENS = new Set([
    'advice', 'confidence', 'fortune', 'meaning', 'netpolarity',
    'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
    'polarity', 'prob', 'probability', 'prose', 'rank', 'ranking', 'ranks',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios', 'score', 'scores',
    'strength', 'valence', 'weight', 'weighting', 'weights',
]);

function splitTokens(key) {
    return String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

function assertNoScoringOrProseLeak(value, pathLabel = '$', seen = new WeakSet()) {
    if (value === null || typeof value !== 'object') return;
    assert.equal(Object.isFrozen(value), true, `Output object at ${pathLabel} must be frozen`);
    if (seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            assertNoScoringOrProseLeak(value[i], `${pathLabel}[${i}]`, seen);
        }
        return;
    }
    for (const [key, child] of Object.entries(value)) {
        const at = `${pathLabel}.${key}`;
        if (key === 'publication' || key === 'editorialRelease') {
            assert.equal(child, 'WITHHELD', `${at} must remain WITHHELD`);
        }
        if (key === 'interpretationAllowed' || key === 'promotedToCatalog') {
            assert.equal(child, false, `${at} must remain false`);
        }
        const hit = splitTokens(key).filter((tok) => FORBIDDEN_SCORING_OR_PROSE_TOKENS.has(tok));
        assert.deepEqual(hit, [], `Forbidden scoring/polarity/prose token leaked at ${at}`);
        assertNoScoringOrProseLeak(child, at, seen);
    }
}

// Shared reference witness chart (CW-01: solar 1984-02-15, hour 0, male -> Giáp Tý).
const CW01 = ext.castWitnessChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
const EXT_CW01 = ext.prepareFormationChartV3Ext({
    chart: CW01.chart,
    provenance: { kind: 'ENGINE_CAST' },
    schoolProfileId: 'vn-tam-hop-default',
});
assert.equal(EXT_CW01.valid, true);

// ============================================================================
// 1. HOSTILE AST & JS INPUTS: PROXY TRAPS, THROWING GETTERS, LIMITS, POLLUTION
// ============================================================================

test('1a: schemaAndAuthority + operatorsBasicExt reject Proxy traps and throwing getters with zero trap invocations', () => {
    const h = buildHostileTrapHarness();

    assert.equal(ext.guardSafePlainData(h.objectProxy).ok, false);
    assert.equal(ext.guardSafePlainData({}, h.objectProxy).ok, false);
    assert.equal(ext.guardSafePlainData(h.getterOptions).ok, false);
    assert.equal(ext.validateSchoolProfileId(h.objectProxy).valid, false);
    assert.deepEqual(ext.conventionIdsOfV3Ext(h.objectProxy), []);
    assert.deepEqual(ext.conventionIdsOfV3Ext(h.getterOptions), []);

    const treeVal = ext.validateTreeV3Ext(h.objectProxy, h.objectProxy);
    assert.equal(treeVal.valid, false);
    const treeGetterVal = ext.validateTreeV3Ext(h.getterDef, h.getterOptions);
    assert.equal(treeGetterVal.valid, false);

    const defVal = ext.validateDefinitionV3Ext(h.objectProxy, h.objectProxy);
    assert.equal(defVal.valid, false);
    const defGetterVal = ext.validateDefinitionV3Ext(h.getterDef, h.getterOptions);
    assert.equal(defGetterVal.valid, false);

    assert.equal(ext.isInertSpecProbeToken(h.objectProxy), false);
    const authVal = ext.resolveV3ExtAuthorityGates(h.objectProxy, h.objectProxy);
    assert.equal(authVal.spoofAttemptRejected, true);
    assert.equal(authVal.authorityGranted, false);

    assert.equal(ext.prepareFormationChartV3Ext(h.objectProxy).valid, false);
    assert.equal(ext.prepareFormationChartV3Ext(h.getterChartHandle).valid, false);
    assert.equal(ext.inspectFormationChartV3Ext(h.objectProxy), null);
    assert.equal(ext.formationChartRecordV3Ext(h.objectProxy), null);
    assert.equal(ext.resolveTargetPalaceV3Ext(h.objectProxy, 'menh'), null);

    for (const fn of [
        ext.evaluateBasicExtLeaf,
        ext.evaluateSoleMajorLeaf,
        ext.evaluateCoHostAnyPalaceLeaf,
        ext.evaluateBirthStemLeaf,
        ext.evaluateBirthTimeLeaf,
        ext.evaluateGenderLeaf,
        ext.evaluateRelativeOffsetBranchLeaf,
        ext.evaluatePalaceCoResidenceLeaf,
    ]) {
        const outProxy = fn(h.objectProxy, h.objectProxy);
        assert.equal(outProxy.status, 'UNRESOLVED');
        const outGetter = fn(h.getterDef, h.getterChartHandle);
        assert.equal(outGetter.status, 'UNRESOLVED');
    }

    assert.equal(h.getTrapHits(), 0, 'Zero caller Proxy traps or getters may be invoked');
    assertCleanPrototypes();
});

test('1b: operatorsGatedExt leaf evaluators fail closed on Proxy traps (including getPrototypeOf) and throwing getters without throwing', () => {
    const h = buildHostileTrapHarness();
    const failures = [];

    const cases = [
        ['resolveExtGates(proxy)', () => {
            const g = ext.resolveExtGates(h.objectProxy);
            assert.equal(g.d3TuHoaActive, false);
            assert.equal(g.d7TemporalAdopted, false);
        }],
        ['resolveExtGates(getterGates)', () => {
            const g = ext.resolveExtGates(h.getterGates);
            assert.equal(g.d3TuHoaActive, false);
            assert.equal(g.d7TemporalAdopted, false);
        }],
        ['evaluateTuHoaOnStarLeaf(proxy, proxy, proxy, proxy)', () => {
            const r = ext.evaluateTuHoaOnStarLeaf(h.objectProxy, h.objectProxy, h.objectProxy, h.objectProxy);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateTemporalLimitLeaf(proxy, proxy, proxy)', () => {
            const r = ext.evaluateTemporalLimitLeaf(h.objectProxy, h.objectProxy, h.objectProxy);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateV1LeafInExtContext(proxy, proxy, proxy, proxy)', () => {
            const r = ext.evaluateV1LeafInExtContext(h.objectProxy, h.objectProxy, h.objectProxy, h.objectProxy);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['verifyExt01ThanAnchorIntegration(proxy)', () => {
            const r = ext.verifyExt01ThanAnchorIntegration(h.objectProxy);
            assert.equal(r.valid, false);
        }],
        ['verifyExt01ThanAnchorIntegration(getterChart)', () => {
            const r = ext.verifyExt01ThanAnchorIntegration(h.getterChartHandle);
            assert.equal(r.valid, false);
        }],
    ];

    for (const [label, run] of cases) {
        try {
            run();
        } catch (err) {
            failures.push(`${label} threw uncaught: ${err.message}`);
        }
    }

    assert.deepEqual(failures, []);
    assert.equal(h.getTrapHits(), 0, 'operatorsGatedExt must reject Proxies and accessors before invoking any trap');
});

test('1c: evaluateExt public entrypoints fail closed on Proxy traps and throwing property getters without throwing', () => {
    const h = buildHostileTrapHarness();
    const validTree = { op: 'branch', target: 'menh', branches: ['Dần'] };
    const validSynthDef = {
        definitionId: 'SYNTH-QA-1C',
        formationId: 'synthetic_qa_1c',
        name: 'synthetic_qa_1c',
        usage: 'synthetic_test_fixture',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            condition: validTree,
            exclusion: null,
        }],
    };
    const probeToken = ext.createInertSpecProbeToken('INACTIVE_DEFAULT');
    const failures = [];

    const cases = [
        ['evaluateTreeV3Ext(validTree, objectProxy)', () => {
            const r = ext.evaluateTreeV3Ext(validTree, h.objectProxy);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateTreeV3Ext(validTree, getterChartHandle)', () => {
            const r = ext.evaluateTreeV3Ext(validTree, h.getterChartHandle);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateTreeV3Ext(validTree, handle, objectProxy)', () => {
            const r = ext.evaluateTreeV3Ext(validTree, EXT_CW01.handle, h.objectProxy);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateTreeV3Ext(validTree, handle, getterOptions)', () => {
            const r = ext.evaluateTreeV3Ext(validTree, EXT_CW01.handle, h.getterOptions);
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateOnePerPalaceLeaf(..., objectProxy gates)', () => {
            const r = ext.evaluateOnePerPalaceLeaf(
                { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['hoa_loc', 'hoa_quyen'] },
                EXT_CW01.handle,
                {},
                h.objectProxy
            );
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateOnePerPalaceLeaf(..., getterGates)', () => {
            const r = ext.evaluateOnePerPalaceLeaf(
                { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['hoa_loc', 'hoa_quyen'] },
                EXT_CW01.handle,
                {},
                h.getterGates
            );
            assert.equal(r.status, 'UNRESOLVED');
        }],
        ['evaluateFormationV3Ext(getterDef, handle)', () => {
            const r = ext.evaluateFormationV3Ext(h.getterDef, EXT_CW01.handle);
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
        ['evaluateFormationV3Ext("FD-01", handle, objectProxy)', () => {
            const r = ext.evaluateFormationV3Ext('FD-01', EXT_CW01.handle, h.objectProxy);
            assert.ok(r.status === 'NOT_EVALUABLE' || r.status === 'UNRESOLVED');
        }],
        ['evaluateFormationV3Ext("FD-01", handle, getterOptions)', () => {
            const r = ext.evaluateFormationV3Ext('FD-01', EXT_CW01.handle, h.getterOptions);
            assert.ok(r.status === 'NOT_EVALUABLE' || r.status === 'UNRESOLVED');
        }],
        ['evaluateFormationBatchV3Ext(arrayProxy, handle)', () => {
            const r = ext.evaluateFormationBatchV3Ext(h.arrayProxy, EXT_CW01.handle);
            assert.equal(r.valid, false);
        }],
        ['evaluateFormationBatchV3Ext(["FD-01"], handle, objectProxy)', () => {
            const r = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, h.objectProxy);
            assert.equal(r.valid, false);
        }],
        ['evaluateFormationBatchV3Ext(["FD-01"], handle, getterOptions)', () => {
            const r = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, h.getterOptions);
            assert.equal(r.valid, false);
        }],
        ['evaluateFormationBatchV3Ext(["FD-01"], handle, { definitions: [getterDef] })', () => {
            const r = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, { definitions: [h.getterDef] });
            assert.equal(r.valid, false);
        }],
        ['evaluateFormationBatchV3Ext(["FD-01"], handle, { sources: objectProxy })', () => {
            const r = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, { sources: h.objectProxy });
            assert.ok(r.valid === false || r.results[0]?.status === 'UNRESOLVED');
        }],
        ['evaluateFormationV3ExtSpecProbe(objectProxy, handle, { probeToken })', () => {
            const r = ext.evaluateFormationV3ExtSpecProbe(h.objectProxy, EXT_CW01.handle, { probeToken });
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
        ['evaluateFormationV3ExtSpecProbe(validSynthDef, objectProxy, { probeToken })', () => {
            const r = ext.evaluateFormationV3ExtSpecProbe(validSynthDef, h.objectProxy, { probeToken });
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
        ['evaluateFormationV3ExtSpecProbe(validSynthDef, getterChartHandle, { probeToken })', () => {
            const r = ext.evaluateFormationV3ExtSpecProbe(validSynthDef, h.getterChartHandle, { probeToken });
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
        ['evaluateFormationV3ExtSpecProbe(validSynthDef, handle, objectProxy)', () => {
            const r = ext.evaluateFormationV3ExtSpecProbe(validSynthDef, EXT_CW01.handle, h.objectProxy);
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
        ['evaluateFormationV3ExtSpecProbe(validSynthDef, handle, getterOptions)', () => {
            const r = ext.evaluateFormationV3ExtSpecProbe(validSynthDef, EXT_CW01.handle, h.getterOptions);
            assert.equal(r.status, 'NOT_EVALUABLE');
        }],
    ];

    for (const [label, run] of cases) {
        try {
            run();
        } catch (err) {
            failures.push(`${label} threw uncaught: ${err.message}`);
        }
    }

    assert.deepEqual(failures, []);
    assert.equal(h.getTrapHits(), 0, 'evaluateExt must never invoke caller Proxy traps or throwing getters');
});

test('1d: formationParity entrypoints reject Proxy traps, throwing getters, cycles, and prototype pollution with zero trap invocations', () => {
    const h = buildHostileTrapHarness();

    assert.equal(parity.safeSnapshot(h.objectProxy).ok, false);
    assert.equal(parity.safeSnapshot(h.getterOptions).ok, false);
    assert.equal(parity.isPlainRecord(h.objectProxy), false);
    assert.equal(parity.ownData(h.objectProxy, 'chart').found, false);

    assert.equal(parity.auditNineCatalogV2Conflicts(h.objectProxy).chartValid, false);
    assert.equal(parity.auditNineCatalogV2Conflicts(h.getterChartHandle).chartValid, false);
    assert.equal(parity.verifyCatalogPromotionGate(h.objectProxy).allowedForProductionCatalog, false);
    assert.equal(parity.verifyCatalogPromotionGate(h.getterDef).allowedForProductionCatalog, false);

    assert.equal(parity.compareBrightnessBySchool(h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareTuHoaBySchool(h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareVcdAndTuanTrietBySchool(h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareFormationsBySchool(h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareSupportingPlacementsBySchool(h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareTemporalRulesBySchool(h.objectProxy, h.objectProxy, h.objectProxy).status, 'NOT_EVALUABLE');

    for (const fn of [
        parity.verifyAll44MinimalPerturbationPairs,
        parity.verify30ClassicalAstFixtures,
        parity.verify85HistogramInvariantsAndWitnesses,
        parity.verifyAllFormationWitnessesAndHistograms,
    ]) {
        assert.equal(fn(h.objectProxy).ok, false);
        assert.equal(fn(h.getterOptions).ok, false);
    }

    assert.equal(h.getTrapHits(), 0, 'formationParity must never invoke caller Proxy traps or getters');
    assertCleanPrototypes();
});

test('1e: circular AST references, prototype pollution, sparse arrays, and non-finite scalars fail closed', () => {
    const circular = { op: 'and', items: [] };
    circular.items.push(circular);
    assert.equal(ext.validateTreeV3Ext(circular).valid, false);
    assert.equal(ext.evaluateTreeV3Ext(circular, EXT_CW01.handle).status, 'UNRESOLVED');

    const protoAst = JSON.parse('{"op":"no_major","target":"menh","__proto__":{"anti3Polluted":true}}');
    const ctorAst = JSON.parse('{"op":"no_major","target":"menh","constructor":{"prototype":{"anti3Polluted":true}}}');
    for (const bad of [
        protoAst,
        ctorAst,
        { op: 'branch', target: 'menh', branches: Array(3) },
        { op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: NaN },
        { op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: Infinity },
        { op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 1n },
    ]) {
        assert.equal(ext.validateTreeV3Ext(bad).valid, false);
        assert.equal(ext.evaluateTreeV3Ext(bad, EXT_CW01.handle).status, 'UNRESOLVED');
        assert.equal(parity.safeSnapshot(bad).ok, false);
    }

    assertCleanPrototypes();
});

test('1f: AST depth (8 vs 9) and node-count (64 vs 65) limits are enforced identically by validateTreeV3Ext and evaluateTreeV3Ext without Kleene absorption bypass', () => {
    const leaf = () => ({ op: 'no_major', target: 'menh' });

    let depth8 = leaf();
    for (let i = 0; i < 7; i += 1) depth8 = { op: 'not', item: depth8 };
    const v8 = ext.validateTreeV3Ext(depth8);
    assert.equal(v8.valid, true);
    assert.equal(v8.maxDepth, 8);

    const depth9 = { op: 'not', item: depth8 };
    const v9 = ext.validateTreeV3Ext(depth9);
    assert.equal(v9.valid, false);
    assert.ok(v9.errors.some((e) => e.code === 'TREE_DEPTH_EXCEEDED'));

    const nodes64 = {
        op: 'and',
        items: [
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 14 }, leaf) },
        ],
    };
    const vn64 = ext.validateTreeV3Ext(nodes64);
    assert.equal(vn64.valid, true);
    assert.equal(vn64.nodeCount, 64);

    const nodes65 = {
        op: 'and',
        items: [
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
            { op: 'or', items: Array.from({ length: 15 }, leaf) },
        ],
    };
    const vn65 = ext.validateTreeV3Ext(nodes65);
    assert.equal(vn65.valid, false);
    assert.ok(vn65.errors.some((e) => e.code === 'TREE_NODES_EXCEEDED'));

    const failures = [];
    const evalDepth9 = ext.evaluateTreeV3Ext(depth9, EXT_CW01.handle);
    if (evalDepth9.status !== 'UNRESOLVED') {
        failures.push(`evaluateTreeV3Ext(depth=9) returned ${evalDepth9.status} instead of UNRESOLVED`);
    }
    const evalNodes65 = ext.evaluateTreeV3Ext(nodes65, EXT_CW01.handle);
    if (evalNodes65.status !== 'UNRESOLVED') {
        failures.push(`evaluateTreeV3Ext(nodes=65) returned ${evalNodes65.status} instead of UNRESOLVED (Kleene absorption swallowed TREE_LIMIT_EXCEEDED)`);
    }
    assert.deepEqual(failures, []);
});

// ============================================================================
// 2. AUTHORITY SPOOFING, UNMINTED GATE TOKENS, & CONFLICT-HOLD OVERRIDES
// ============================================================================

test('2a: resolveV3ExtAuthorityGates and runtime evaluators reject caller boolean flags, forged lanes, simulated capabilities, and smuggled probeTokens', () => {
    const genuineClosedCap = resolveDomainContractAuthority().capability;
    const simulatedCap = createSimulatedAdoption({ profileApproval: true });
    const mintedProbe = ext.createInertSpecProbeToken('TEST_FLAG_ALL_ACTIVE');
    const protoOverRealCap = Object.create(genuineClosedCap, {
        mode: { value: 'OWNER_ADOPTION_V1_V2', enumerable: true },
        lanes: { value: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2', 'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2' }, enumerable: true },
    });

    const spoofPayloads = [
        { approved: true, d1BrightnessActive: true, d3TuHoaActive: true, d7TemporalAdopted: true, d5Adopted: true },
        { d7TemporalAdopted: 'true', sp01MarkerActive: 1 },
        { lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2', 'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2' } },
        { capability: { kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' } } },
        { capability: simulatedCap },
        { capability: protoOverRealCap },
        { probeToken: mintedProbe },
        { probeToken: { isInertSpecProbe: true, mode: 'TEST_FLAG_ALL_ACTIVE' }, allowInertSpecProbe: true },
        mintedProbe,
    ];

    const gatedTemporalTree = { op: 'temporal_limit', scope: 'luu_nien', branches: ['Tý'] };
    const extTemporalChart = ext.prepareFormationChartV3Ext({
        chart: CW01.chart,
        provenance: { kind: 'ENGINE_CAST' },
        temporalContext: { scope: 'luu_nien', branchId: 1 },
    });

    for (const spoof of spoofPayloads) {
        // Without internalOptions={ allowInertSpecProbe: true }, every spoof or smuggled probeToken must fail closed.
        const g = ext.resolveV3ExtAuthorityGates(spoof, { allowInertSpecProbe: false });
        assert.equal(g.d1BrightnessActive, false);
        assert.equal(g.d2StructAdopted, false);
        assert.equal(g.d3TuHoaActive, false);
        assert.equal(g.sp01MarkerActive, false);
        assert.equal(g.d7TemporalAdopted, false);
        assert.equal(g.authorityGranted, false);
        assert.equal(g.spoofAttemptRejected, true);

        const evalOut = ext.evaluateTreeV3Ext(gatedTemporalTree, extTemporalChart.handle, { authority: spoof });
        assert.equal(evalOut.status, 'UNRESOLVED');
        assert.ok(
            evalOut.blocked.some(
                (b) => b.reasonCode === 'BLOCKED_OPERAND:temporal_limit' || b.reasonCode === 'INVALID_OPTIONS'
            )
        );
    }

    // Genuine closed runtime capability does NOT trigger spoofAttemptRejected, and keeps all unadopted gates false.
    const genuineGates = ext.resolveV3ExtAuthorityGates({ capability: genuineClosedCap });
    assert.equal(genuineGates.spoofAttemptRejected, false);
    assert.equal(genuineGates.d1BrightnessActive, false);
    assert.equal(genuineGates.d3TuHoaActive, false);
    assert.equal(genuineGates.sp01MarkerActive, false);
    assert.equal(genuineGates.d7TemporalAdopted, false);
});

test('2b: resolveExtGates, gated leaf operators, and evaluateOnePerPalaceLeaf reject unminted caller __probeVerified / probeVerified gate objects', () => {
    const forgedPlainGates = {
        __probeVerified: true,
        probeVerified: true,
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
    };
    const failures = [];

    const resolved = ext.resolveExtGates(forgedPlainGates);
    if (resolved.probeVerified !== false || resolved.d1BrightnessActive || resolved.d3TuHoaActive || resolved.sp01MarkerActive || resolved.d7TemporalAdopted) {
        failures.push(`resolveExtGates accepted unminted __probeVerified object: ${JSON.stringify(resolved)}`);
    }

    const temporalRes = ext.evaluateTemporalLimitLeaf(
        { op: 'temporal_limit', scope: 'luu_nien', branches: ['Tý'] },
        { handle: CW01.handle, temporalContext: { scope: 'luu_nien', branchId: 1 } },
        forgedPlainGates
    );
    if (temporalRes.status !== 'UNRESOLVED' || temporalRes.reasonCode !== 'BLOCKED_OPERAND:temporal_limit') {
        failures.push(`evaluateTemporalLimitLeaf bypassed D-7 gate -> status=${temporalRes.status}`);
    }

    const tuHoaStarRes = ext.evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' },
        CW01.handle,
        {},
        forgedPlainGates
    );
    if (tuHoaStarRes.status !== 'UNRESOLVED' || tuHoaStarRes.reasonCode !== 'BLOCKED_OPERAND:tu_hoa_on_star') {
        failures.push(`evaluateTuHoaOnStarLeaf bypassed D-3 gate -> status=${tuHoaStarRes.status}`);
    }

    const brightnessRes = ext.evaluateV1LeafInExtContext(
        { op: 'brightness', target: 'menh', starId: 'thai_duong', grade: 'M|V|Đ|B|H' },
        CW01.handle,
        {},
        forgedPlainGates
    );
    if (brightnessRes.status !== 'UNRESOLVED') {
        failures.push(`evaluateV1LeafInExtContext(brightness) bypassed D-1 gate -> status=${brightnessRes.status}`);
    }

    const markerRes = ext.evaluateV1LeafInExtContext(
        { op: 'marker', target: 'menh', scope: 'tam_phuong_tu_chinh', markers: ['tuan', 'triet'] },
        CW01.handle,
        {},
        forgedPlainGates
    );
    if (markerRes.status !== 'UNRESOLVED') {
        failures.push(`evaluateV1LeafInExtContext(marker) bypassed SP-01 gate -> status=${markerRes.status}`);
    }

    const oppRes = ext.evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['hoa_loc', 'hoa_quyen'] },
        EXT_CW01.handle,
        {},
        forgedPlainGates
    );
    if (oppRes.status !== 'UNRESOLVED' || oppRes.reasonCode !== 'BLOCKED_OPERAND:tu_hoa') {
        failures.push(`evaluateOnePerPalaceLeaf bypassed D-3 gate -> status=${oppRes.status}`);
    }

    assert.deepEqual(failures, []);
});

test('2c: caller attempts to override conflictHold.decided=true or collide with production definitionIds are rejected across validators and evaluators', () => {
    const forgedConflictVariant = {
        ...structuredClone(FORMATION_CONFLICT_VARIANTS_V1[0]),
        conflictHold: {
            ...FORMATION_CONFLICT_VARIANTS_V1[0].conflictHold,
            decided: true,
        },
    };

    const defCheck = ext.validateDefinitionV3Ext(forgedConflictVariant, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    assert.equal(defCheck.valid, false);
    assert.ok(defCheck.errors.some((e) => e.path === '$.conflictHold' && e.code === 'DEFINITION_INVALID'));

    const gateCheck = parity.verifyCatalogPromotionGate(forgedConflictVariant);
    assert.equal(gateCheck.allowedForProductionCatalog, false);
    assert.ok(gateCheck.blockerCodes.includes('FORGED_CONFLICT_RESOLUTION'));

    // Synthetic definition colliding with production FD-01 must be rejected by evaluateFormationBatchV3Ext & evaluateFormationV3Ext.
    const collidingSynth = {
        definitionId: 'FD-01',
        formationId: 'synthetic_collision_fd01',
        name: 'synthetic_collision_fd01',
        usage: 'synthetic_test_fixture',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            condition: { op: 'branch', target: 'menh', branches: ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] },
            exclusion: null,
        }],
    };
    const batchCollision = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, { definitions: [collidingSynth] });
    assert.equal(batchCollision.results[0].status, 'NOT_EVALUABLE');
    assert.ok(batchCollision.results[0].reasonCodes.includes('DEFINITION_INVALID'));

    const singleCollision = ext.evaluateFormationV3Ext(collidingSynth, EXT_CW01.handle);
    assert.equal(singleCollision.status, 'NOT_EVALUABLE');
});

// ============================================================================
// 3. SCHOOL ISOLATION, FORBIDDEN EVALUATIVE KEYS, & IMMUTABILITY
// ============================================================================

test('3a: MODERN_HEURISTIC_DO_NOT_ADOPT quarantine and cross-school profile mismatch fail closed without mutating vn-tam-hop-default', () => {
    const qProf = ext.validateSchoolProfileId('MODERN_HEURISTIC_DO_NOT_ADOPT');
    assert.equal(qProf.valid, false);
    assert.equal(qProf.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    assert.equal(
        ext.prepareFormationChartV3Ext({
            chart: CW01.chart,
            provenance: { kind: 'ENGINE_CAST' },
            schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
        }).valid,
        false
    );

    const w1Chart = ext.prepareFormationChartV3Ext({
        chart: CW01.chart,
        provenance: { kind: 'ENGINE_CAST' },
        schoolProfileId: 'W1_QUANSHU',
    });
    assert.equal(w1Chart.valid, true);

    const t1Def = {
        schemaVersion: 'b3.formations-ast/3-ext',
        definitionId: 'SYNTH-T1-ONLY',
        formationId: 'synthetic_t1_only',
        name: 'synthetic_t1_only',
        usage: 'synthetic_test_fixture',
        schoolProfileId: 'T1_TAN_BIEN',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            condition: { op: 'gender', allow: 'male' },
            exclusion: null,
        }],
    };
    assert.equal(ext.validateDefinitionV3Ext(t1Def).valid, true);

    // Evaluating T1_TAN_BIEN definition against W1_QUANSHU chart handle must fail closed to SCHOOL_PROFILE_MISMATCH.
    const mismatchRes = ext.evaluateFormationV3Ext(t1Def, w1Chart.handle);
    assert.equal(mismatchRes.status, 'UNRESOLVED');
    assert.ok(mismatchRes.reasonCodes.includes('SCHOOL_PROFILE_MISMATCH'));
    assertNoScoringOrProseLeak(mismatchRes);
});

test('3b: cross-school comparators preserve school disagreements, never mutate natal chart stars or data files, and reject spoof flags', () => {
    const profilesBefore = sha256File('backend/src/knowledge/tuHoa/profiles.v1.json');
    const tuHoaBefore = sha256File('backend/src/data/tuHoaMap.json');
    const starStatusBefore = sha256File('backend/src/data/starStatus.json');

    const chartClone = structuredClone(CW01.chart);
    const chartDigestBefore = sha256Json(chartClone);
    const spoofOpts = {
        approved: true,
        d1BrightnessActive: true,
        d2Adopted: true,
        d3TuHoaActive: true,
        d5Adopted: true,
        d7TemporalAdopted: true,
        overrideNamPhai: true,
        publication: 'RELEASED',
    };

    const tuHoaOut = parity.compareTuHoaBySchool({ stem: 'Canh' }, spoofOpts);
    assert.equal(tuHoaOut.status, 'UNRESOLVED');
    assert.equal(tuHoaOut.winnerProfileId, null);
    assert.ok(tuHoaOut.ignoredCallerAuthorityFlags.includes('approved'));
    assert.ok(tuHoaOut.ignoredCallerAuthorityFlags.includes('d3TuHoaActive'));
    // Canh Hóa Khoa / Hóa Kỵ split across Ming W1, Qing WS2, Tân Biên T1, Trung Châu disclosed without collapsing.
    assert.ok(tuHoaOut.disputedSlots.includes('hoa_khoa') && tuHoaOut.disputedSlots.includes('hoa_ky'));
    assert.equal(tuHoaOut.bySchoolProfile.TRUNG_CHAU.status, 'UNRESOLVED_EXCLUDED_UNVERIFIED_SECONDARY');
    assert.equal(tuHoaOut.bySchoolProfile.BAC_PHAI_KHAM_THIEN_PHI_TINH.dynamicPhiHoaStatus, 'BLOCKED_OUT_OF_NATAL_SCOPE');
    assertNoScoringOrProseLeak(tuHoaOut);

    const brOut = parity.compareBrightnessBySchool(chartClone, spoofOpts);
    assert.equal(brOut.status, 'COMPARED_HELD_BY_CONTRACT_GATES');
    assert.equal(brOut.winnerProfileId, null);
    assertNoScoringOrProseLeak(brOut);

    const vcdOut = parity.compareVcdAndTuanTrietBySchool(chartClone, spoofOpts);
    assert.equal(vcdOut.status, 'UNRESOLVED');
    assert.equal(vcdOut.d5Status, 'NOT_ADOPTED_HELD');
    assert.equal(vcdOut.sp01Status, 'REFUSED_MARKER_LEAF_INACTIVE');
    for (const p of vcdOut.palaces) {
        if (p.isVcd) {
            for (const schoolEntry of Object.values(p.vcdBySchool)) {
                assert.equal(schoolEntry.borrowingApplied, false);
                assert.deepEqual(schoolEntry.borrowedUnitIds, []);
            }
        }
    }
    assertNoScoringOrProseLeak(vcdOut);

    const formOut = parity.compareFormationsBySchool(chartClone, spoofOpts);
    assert.equal(formOut.status, 'UNRESOLVED');
    assert.equal(formOut.evaluatedCount, 24);
    assert.equal(formOut.winnerProfileId, null);
    assertNoScoringOrProseLeak(formOut);

    const supOut = parity.compareSupportingPlacementsBySchool(chartClone, spoofOpts);
    assert.equal(supOut.winnerProfileId, null);
    assertNoScoringOrProseLeak(supOut);

    const tempOut = parity.compareTemporalRulesBySchool(chartClone, { targetLunarYearBranch: 5, age: 42 }, spoofOpts);
    assert.equal(tempOut.status, 'UNRESOLVED');
    assert.equal(tempOut.d7Status, 'NOT_ADOPTED_UNRESOLVED');
    assert.equal(tempOut.periodReadingStatus, 'WITHHELD');
    assert.equal(tempOut.publicReleaseAllowed, false);
    assert.ok(tempOut.reasonCodes.includes('BLOCKED_OPERAND:temporal_limit'));
    assert.equal(tempOut.winnerProfileId, null);
    assertNoScoringOrProseLeak(tempOut);

    // Prove zero mutation of caller chart stars/byStarId and canonical JSON tables.
    assert.equal(sha256Json(chartClone), chartDigestBefore);
    assert.equal(sha256File('backend/src/knowledge/tuHoa/profiles.v1.json'), profilesBefore);
    assert.equal(sha256File('backend/src/data/tuHoaMap.json'), tuHoaBefore);
    assert.equal(sha256File('backend/src/data/starStatus.json'), starStatusBefore);
});

test('3c: injecting forbidden scoring, weighting, ranking, polarity, or prose keys into definitions or corpus inputs is rejected', () => {
    const gateMissedCompoundKeys = [];
    for (const badKey of ['score', 'totalWeight', 'rankOrder', 'matchPercentage', 'confidenceRate', 'netPolarity', 'prose', 'advice']) {
        const poisonedDef = {
            schemaVersion: 'b3.formations-ast/3-ext',
            definitionId: `SYNTH-POISON-${badKey}`,
            formationId: 'synthetic_poison',
            name: 'synthetic_poison',
            usage: 'synthetic_test_fixture',
            schoolProfileId: 'W1_QUANSHU',
            [badKey]: 99,
            anchors: ['menh'],
            readings: [{
                readingId: 'R1',
                origin: 'SYNTHETIC',
                condition: { op: 'no_major', target: 'menh' },
                exclusion: null,
            }],
        };

        const v = ext.validateDefinitionV3Ext(poisonedDef);
        assert.equal(v.valid, false, `validateDefinitionV3Ext must reject ${badKey}`);
        assert.ok(v.errors.some((e) => e.code === 'FORBIDDEN_EVALUATIVE_KEY'));

        const pGate = parity.verifyCatalogPromotionGate(poisonedDef);
        assert.equal(pGate.allowedForProductionCatalog, false);
        if (!pGate.blockerCodes.includes('FORBIDDEN_EVALUATIVE_OR_INTERPRETIVE_KEY')) {
            gateMissedCompoundKeys.push(badKey);
        }

        assert.throws(
            () => parity.assertNoForbiddenKeys({ nested: { [badKey]: 1 } }),
            /COMPARATIVE_FORBIDDEN_OUTPUT_KEY/
        );
    }
    assert.deepEqual(gateMissedCompoundKeys, [], 'verifyCatalogPromotionGate must flag compound evaluative keys via token splitting');
});

// ============================================================================
// 4. CALENDAR, DAY/NIGHT, FACT-CONFLICT, & MATHEMATICAL BOUNDARY TRAPS
// ============================================================================

test('4a: Tết lunar-year boundary uncertainty (2117-02-01), post-range dates (2200), leap-month day-1 vs day-15, and stem/hour/gender fact conflicts', () => {
    const uncertainDates = b3LunarYearUncertainDates();
    assert.ok(uncertainDates.includes('2117-02-01'));
    const [uy, um, ud] = uncertainDates[0].split('-').map(Number);

    const cwUncertain = ext.castWitnessChart({ year: uy, month: um, day: ud, hour: 12, gender: 1 });
    assert.equal(cwUncertain.calendar.lunarYearUncertain, true);

    // birth_stem, tu_hoa_on_star (even under minted probe gate), and compareTuHoaBySchool must fail closed to LUNAR_YEAR_BOUNDARY_UNCERTAIN.
    const bsUncertain = ext.evaluateBirthStemLeaf(
        { op: 'birth_stem', stems: ['Giáp', 'Ất', 'Bính', 'Đinh'], mode: 'include' },
        cwUncertain.handle
    );
    assert.equal(bsUncertain.status, 'UNRESOLVED');
    assert.equal(bsUncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const d3MintedGates = ext.createSpecProbeGates({ d3TuHoaActive: true });
    const thUncertain = ext.evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' },
        cwUncertain.handle,
        {},
        d3MintedGates
    );
    assert.equal(thUncertain.status, 'UNRESOLVED');
    assert.equal(thUncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const cmpUncertain = parity.compareTuHoaBySchool({
        chart: cwUncertain.chart,
        provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: true },
    });
    assert.equal(cmpUncertain.status, 'UNRESOLVED');
    assert.ok(cmpUncertain.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    // Leap-month day-1 vs day-15 boundary under vn-tam-hop-default mid-month split.
    const leapDay1 = ext.castWitnessChart({ lunarYear: 2020, lunarMonth: 4, lunarDay: 1, isLeapMonth: true, hour: 12, gender: 1 });
    const leapDay15 = ext.castWitnessChart({ lunarYear: 2020, lunarMonth: 4, lunarDay: 15, isLeapMonth: true, hour: 12, gender: 1 });
    assert.notEqual(
        leapDay1.meta.menhBranchId,
        leapDay15.meta.menhBranchId,
        'Leap-month day-1 vs day-15 must reflect mid-month lunarMonth+1 Mệnh shift'
    );

    // Out-of-range dates fail closed instead of silently mis-casting.
    assert.throws(
        () => ext.castWitnessChart({ year: 2200, month: 1, day: 1, hour: 12, gender: 1 }),
        (err) => err.code === 'SPEC_CORPUS_INVALID_BIRTH_INPUT'
    );
    assert.throws(
        () => ext.castWitnessChart({ year: 2024, month: 2, day: 30, hour: 12, gender: 1 }),
        (err) => err.code === 'SPEC_CORPUS_INVALID_BIRTH_INPUT'
    );

    // Contradictory chart vs birthContext facts must fail closed with explicit *_FACT_CONFLICT codes.
    const conflictPrep = ext.prepareFormationChartV3Ext({
        chart: CW01.chart,
        provenance: { kind: 'ENGINE_CAST' },
        birthContext: { yearStem: 'Ất', hourBranch: 'Ngọ', gender: 'female' },
    });
    assert.equal(conflictPrep.valid, true);
    assert.equal(
        ext.evaluateBirthStemLeaf({ op: 'birth_stem', stems: ['Giáp'], mode: 'include' }, conflictPrep.handle).reasonCode,
        'BIRTH_STEM_FACT_CONFLICT'
    );
    assert.equal(
        ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, conflictPrep.handle).reasonCode,
        'BIRTH_TIME_FACT_CONFLICT'
    );
    assert.equal(
        ext.evaluateGenderLeaf({ op: 'gender', allow: 'male' }, conflictPrep.handle).reasonCode,
        'GENDER_FACT_CONFLICT'
    );
});

test('4b: Mão (branch 4) and Dậu (branch 10) Day/Night boundary traps under MAO_THAN_CIVIL vs DN_AGREE_STRICT', () => {
    const maoChart = ext.castWitnessChart({ year: 1990, month: 6, day: 15, hour: 6, gender: 1 });
    const ngoChart = ext.castWitnessChart({ year: 1990, month: 6, day: 15, hour: 12, gender: 1 });
    const dauChart = ext.castWitnessChart({ year: 1990, month: 6, day: 15, hour: 18, gender: 1 });
    const tyChart = ext.castWitnessChart({ year: 1990, month: 6, day: 15, hour: 0, gender: 1 });

    // Under MAO_THAN_CIVIL: Mão (4) -> DAY, Dậu (10) -> NIGHT.
    assert.equal(ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'MAO_THAN_CIVIL' }, maoChart.handle).status, 'MATCH');
    assert.equal(ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'MAO_THAN_CIVIL' }, dauChart.handle).status, 'NO_MATCH');
    assert.equal(ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'MAO_THAN_CIVIL' }, dauChart.handle).status, 'MATCH');

    // Under DN_AGREE_STRICT: ONLY Tý (1 -> NIGHT) and Ngọ (7 -> DAY) decide; Mão (4) and Dậu (10) fail closed with DN_BOUNDARY_OPEN.
    assert.equal(ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }, ngoChart.handle).status, 'MATCH');
    assert.equal(ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'DN_AGREE_STRICT' }, tyChart.handle).status, 'MATCH');

    const maoStrict = ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }, maoChart.handle);
    assert.equal(maoStrict.status, 'UNRESOLVED');
    assert.equal(maoStrict.reasonCode, 'DN_BOUNDARY_OPEN');

    const dauStrict = ext.evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'DN_AGREE_STRICT' }, dauChart.handle);
    assert.equal(dauStrict.status, 'UNRESOLVED');
    assert.equal(dauStrict.reasonCode, 'DN_BOUNDARY_OPEN');

    // Cross-check Thái Dương day/night check in compareBrightnessBySchool at Mão (hour=6) and Dậu (hour=18).
    const brMao = parity.compareBrightnessBySchool({ starId: 'thai_duong', branchId: 4, hour: 6 });
    const brDau = parity.compareBrightnessBySchool({ starId: 'thai_duong', branchId: 10, hour: 18 });
    assert.equal(brMao.cells[0].thaiDuongDayNightCheck.birth, null);
    assert.equal(brMao.cells[0].thaiDuongDayNightCheck.reason, 'DN_BOUNDARY_OPEN');
    assert.equal(brDau.cells[0].thaiDuongDayNightCheck.birth, null);
    assert.equal(brDau.cells[0].thaiDuongDayNightCheck.reason, 'DN_BOUNDARY_OPEN');
});

test('4c: 9 conflict groups, 10 mathematical impossibility proofs, 44 minimal-perturbation pairs, 30 classical AST fixtures, 85 histograms, and tamper detection', () => {
    const conflictReport = parity.auditNineCatalogV2Conflicts();
    assert.equal(conflictReport.conflictGroupCount, 9);
    assert.equal(conflictReport.liveVariantCount, 18);
    assert.equal(conflictReport.preparedReplacementCount, 18);
    assert.equal(conflictReport.allLiveHoldOpen, true);
    assert.equal(conflictReport.allPreparedHoldOpen, true);
    assert.equal(conflictReport.allLiveUnresolved, true);
    assert.equal(conflictReport.allPreparedUnresolved, true);
    assert.equal(conflictReport.autoResolvedCount, 0);
    assertNoScoringOrProseLeak(conflictReport);

    const proofs = parity.detectUnreachableFormationPredicates();
    assert.equal(proofs.proofCount, 10);
    assert.equal(proofs.allUnreachableVerified, true);
    for (const p of proofs.proofs) {
        assert.equal(p.reachableCount, 0);
        assert.equal(p.witnessPacketConsistent, true);
    }
    assertNoScoringOrProseLeak(proofs);

    // Every deprecated and astronomically unreachable formation ID must be blocked by verifyCatalogPromotionGate.
    for (const blockedId of ['combo_31', 'combo_42', 'combo_51', 'combo_52', 'dinggui-27', 'dingfu-04', 'dingpin-07']) {
        const g = parity.verifyCatalogPromotionGate({
            definitionId: `CAND-${blockedId}`,
            formationId: blockedId,
            usage: 'source_bound',
        });
        assert.equal(g.allowedForProductionCatalog, false);
        assert.ok(
            g.blockerCodes.includes('DEPRECATED_OR_UNSUPPORTED_FORMATION') ||
            g.blockerCodes.includes('ASTRONOMICALLY_UNREACHABLE_PREDICATE')
        );
    }

    const fullWitnessAudit = parity.verifyAllFormationWitnessesAndHistograms();
    assert.equal(fullWitnessAudit.ok, true);
    assert.equal(fullWitnessAudit.status, 'VERIFIED');
    assertNoScoringOrProseLeak(fullWitnessAudit);

    // Tamper detection on 85 histograms (+1 matchCount drift & quarantined string injection) must fail closed.
    const corpus = ext.loadFormationsAstExtCorpus();
    const tamperedHistograms = structuredClone(corpus.sexagenaryHistograms);
    tamperedHistograms[0].matchCount += 1;
    assert.throws(
        () => ext.verifySexagenaryHistogramMetadata(tamperedHistograms),
        (err) => err.code === 'SPEC_CORPUS_HISTOGRAM_SUM_MISMATCH'
    );

    const tamperedWitPacket = structuredClone(corpus.witnesses);
    tamperedWitPacket.sexagenaryHistograms[0].description = 'leaked file:///etc/passwd reference';
    const quarantineRes = parity.verify85HistogramInvariantsAndWitnesses({ witnessesArtifact: tamperedWitPacket });
    assert.equal(quarantineRes.ok, false);
    assert.ok(quarantineRes.reasonCodes.includes('QUARANTINED_REFERENCE_DETECTED'));
});

// ============================================================================
// 5. ZERO PUBLIC EXPOSURE & 100% NON-REGRESSION OF vn-tam-hop-default
// ============================================================================

test('5a: zero imports of formationsV3Ext, formationParity, phiTinh, or trungChau60 in public src/server/Dockerfile and 100% V1 batch parity', () => {
    const publicTargets = [
        ...walkFiles(join(BACKEND_DIR, 'src')),
        ...walkFiles(join(REPO_ROOT, 'frontend', 'src')),
        join(BACKEND_DIR, 'server.js'),
        join(REPO_ROOT, 'deploy', 'backend.Dockerfile'),
    ];
    const synthRouteRel = 'backend/src/routes/structuralSynthesisRoutes.js';
    const privateImportRx = /(?:from|import\s*\(|require\s*\()\s*['"][^'"]*private[\\/]/;
    const leaks = [];
    for (const file of publicTargets) {
        const rel = relative(REPO_ROOT, file).replaceAll('\\', '/');
        const text = readFileSync(file, 'utf8');
        if (privateImportRx.test(text)) { leaks.push(rel); continue; }
        const hits = text.split('\n').filter((line) => /\b(formationsV3Ext|formationParity|phiTinh|trungChau60)\b/.test(line));
        if (!hits.length) continue;
        if (rel === synthRouteRel && hits.every((line) => /^\s*'(?:formationsV3Ext|formationParity|phiTinh|trungChau60)',?\s*$/.test(line))) continue;
        leaks.push(rel);
    }
    assert.deepEqual(leaks, [], `Public or Docker surface leaked private modules: ${leaks.join(', ')}`);

    // Verify 100% V1 evaluation parity across all TRUSTED_FORMATION_DEFINITIONS on CW-01.
    const allTrustedIds = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
    const pinnedSources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const v1Handle = prepareFormationChart({ chart: CW01.chart, provenance: { kind: 'ENGINE_CAST' } }).handle;

    const v1Batch = evaluateFormationBatch(allTrustedIds, v1Handle, { sources: pinnedSources });
    const extBatch = ext.evaluateFormationBatchV3Ext(allTrustedIds, EXT_CW01.handle, { sources: pinnedSources });
    assert.equal(extBatch.valid, true);
    assert.equal(extBatch.results.length, v1Batch.results.length);

    for (let i = 0; i < v1Batch.results.length; i += 1) {
        const a = v1Batch.results[i];
        const b = extBatch.results[i];
        assert.equal(b.definitionId, a.definitionId);
        assert.equal(b.status, a.status, `V1 parity drift on ${a.definitionId}.status`);
        assert.equal(b.intrinsicResult, a.intrinsicResult, `V1 parity drift on ${a.definitionId}.intrinsicResult`);
        assert.deepEqual(b.evidence, a.evidence, `V1 parity drift on ${a.definitionId}.evidence`);
        assert.deepEqual(b.matchedAnchors, a.matchedAnchors, `V1 parity drift on ${a.definitionId}.matchedAnchors`);
        assert.deepEqual(b.reasonCodes, a.reasonCodes, `V1 parity drift on ${a.definitionId}.reasonCodes`);
        assert.equal(b.schoolProfileId, 'vn-tam-hop-default');
        assert.equal(b.publication, 'WITHHELD');
        assert.equal(b.interpretationAllowed, false);
    }

    // Verify default school profile and public runtime cast + V3 release stay untouched.
    assert.deepEqual(resolveSchool(undefined), DEFAULT_SCHOOL);
    const publicCast = normalizedChartCastOf({ day: 15, month: 2, year: 1984, hour: 0, gender: 1, name: '' });
    assert.equal(publicCast.chart.ok, true);
    assert.equal(typeof defaultV3Release.interpretIdentified, 'function');
});


test('5b: loader-owned evidence table ignores hostile prototypes and refuses counterfeit tables', () => {
    const ids = ['FD-01', 'FD-P3-19', 'FD-C60A', 'FD-C60B'];
    const sources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const v1Handle = prepareFormationChart({ chart: CW01.chart, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const expected = evaluateFormationBatch(ids, v1Handle, { sources });
    const prototype = Object.getPrototypeOf(sources);
    const oldGet = Object.getOwnPropertyDescriptor(prototype, 'get');
    let calls = 0;
    try {
        Object.defineProperty(prototype, 'get', { configurable: true, get() { calls++; throw new Error('prototype trap'); } });
        const result = ext.evaluateFormationBatchV3Ext(ids, EXT_CW01.handle, { sources });
        assert.equal(result.valid, true);
        assert.equal(calls, 0);
        for (let i = 0; i < ids.length; i++) {
            assert.deepEqual(result.results[i].evidence, expected.results[i].evidence);
            assert.equal(result.results[i].publication, 'WITHHELD');
            assert.equal(result.results[i].interpretationAllowed, false);
        }
    } finally { Object.defineProperty(prototype, 'get', oldGet); }
    assert.throws(() => { sources.set('FD-01', {}); }, TypeError);
    let traps = 0;
    const fake = new Proxy(sources, { get() { traps++; throw new Error('proxy get'); }, getPrototypeOf() { traps++; throw new Error('proxy proto'); } });
    const rejected = ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, { sources: fake });
    assert.equal(rejected.valid, false);
    assert.equal(traps, 0);
    const lookalike = Object.create(Object.getPrototypeOf(sources));
    assert.equal(ext.evaluateFormationBatchV3Ext(['FD-01'], EXT_CW01.handle, { sources: lookalike }).valid, false);
});


test('5c: missing evidence and swapped capture evidence do not acquire trust', () => {
    const definition = TRUSTED_FORMATION_DEFINITIONS.find(d => d.definitionId === 'FD-C60A');
    const sources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const absent = loadFormationSources(REPO_ROOT, []);
    const result = ext.evaluateFormationBatchV3Ext(['FD-C60A'], EXT_CW01.handle, { sources: absent });
    assert.equal(result.valid, true);
    assert.equal(result.results[0].evidence.passageDigest, null);
    const swapped = new Map([['FD-C60A', sources.get('FD-C60B')]]);
    const rejected = ext.evaluateFormationBatchV3Ext(['FD-C60A'], EXT_CW01.handle, { sources: swapped });
    assert.equal(rejected.valid, true);
    assert.equal(rejected.results[0].evidence.passageDigest, null);
    assert.equal(rejected.results[0].evidence.locator, null);
    assert.equal(rejected.results[0].publication, 'WITHHELD');
    assert.equal(rejected.results[0].interpretationAllowed, false);
    assert.ok(definition);
});
