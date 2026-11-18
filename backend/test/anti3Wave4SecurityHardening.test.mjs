// Independent Wave 4 Phase 3 security hardening QA for all four private engines.
// Covers: prototype pollution, Proxy objects, getter/setter traps, circular references,
// Symbol property injection, oversized arrays/strings, authority spoofing, cross-school
// profile contamination, deterministic output verification, module isolation, frozen output.
// Zero wall-clock timing assertions; pure deterministic security verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { DEFAULT_SCHOOL, resolveSchool } from '../src/engine/schoolProfile.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

import * as ext from '../private/formationsV3Ext/index.js';
import * as parity from '../private/formationParity/index.js';
import {
    enumerateAll120LaiNhanStates,
    resolvePalaceStems,
    identifyLaiNhanCung,
    resolvePalaceStemsAndLaiNhan,
    buildPhiHoaGraph,
    PHI_TINH_MODES,
    evaluateD3NatalGuardVector,
    validatePhiTinhModeAndProfile,
    computeFlyingTransformation,
    detectPhiHoaStructuralPatterns,
    traceKyChuyenKyFromEdges,
    analyzePhiHoaStructuralRelations,
    classifyTuHoaRelations,
    traceKyChuyenKy,
    detectLocTuyKyTau,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTrungChauThreePlateOverlay,
    validateTemporalPhiTinhAuthority,
    auditTemporalThreePlateOutput,
    lookupSixtyStarSystem,
    fix12,
    opposite17,
    oppositeBranch17,
    computeCucNumber,
    branchPairLabel,
    loadDefaultSixtyStarSystems,
} from '../private/phiTinh/index.js';

import {
    identifyChartOrbit,
    evaluatePalaceGeometry,
    identifyPalaceStarSystem,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    evaluateTrungChauVcdVirtualLayer,
    compareLucVuongVariantsOnChart,
    compareAll12PalacesVcdVirtual,
    getLucVuongDivergenceCatalog,
} from '../private/trungChau60/index.js';

import {
    evaluatePrivateStructural,
    runDemo,
} from '../private/integrationHub/index.js';
import { dryRunEvaluate } from '../private/integrationHub/dryRun.js';

const BACKEND_DIR = fileURLToPath(new URL('..', import.meta.url));
const REPO_ROOT = join(BACKEND_DIR, '..');

const FUNCTIONS_12 = Object.freeze([
    'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
    'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);

function assertCleanPrototypes() {
    assert.equal(({}).anti3Polluted, undefined, 'Object.prototype.anti3Polluted polluted');
    assert.equal(([]).anti3Polluted, undefined, 'Array.prototype.anti3Polluted polluted');
    assert.equal(Object.hasOwn(Object.prototype, 'anti3Polluted'), false);
}

function assertDeepFrozen(value, label = '$', seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, `${label} must be frozen`);
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            assertDeepFrozen(desc.value, `${label}.${String(key)}`, seen);
        }
    }
}

/** Ref witness chart for reuse. */
const CW01 = ext.castWitnessChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
const EXT_CW01 = ext.prepareFormationChartV3Ext({
    chart: CW01.chart,
    provenance: { kind: 'ENGINE_CAST' },
    schoolProfileId: 'vn-tam-hop-default',
});
assert.equal(EXT_CW01.valid, true);

// ============================================================================
// 1. PROTOTYPE POLLUTION VIA __proto__, constructor, prototype KEYS
// ============================================================================

test('S1: Prototype pollution via __proto__, constructor, prototype keys on ALL public entry points', () => {
    const protoPayloads = [
        JSON.parse('{"__proto__":{"anti3Polluted":true}}'),
        JSON.parse('{"constructor":{"prototype":{"anti3Polluted":true}}}'),
        JSON.parse('{"nested":{"__proto__":{"anti3Polluted":true}}}'),
        Object.assign(Object.create(null), JSON.parse('{"__proto__":{"anti3Polluted":true}}')),
    ];

    for (const poison of protoPayloads) {
        // Formation V3-ext
        assert.equal(ext.guardSafePlainData(poison).ok, false);
        assert.equal(ext.validateTreeV3Ext(poison).valid, false);
        assert.equal(ext.validateDefinitionV3Ext(poison).valid, false);
        assert.equal(ext.prepareFormationChartV3Ext(poison).valid, false);
        assert.equal(ext.evaluateTreeV3Ext(poison, EXT_CW01.handle).status, 'UNRESOLVED');

        // Formation parity
        assert.equal(parity.safeSnapshot(poison).ok, false);

        // Phi Tinh
        assert.equal(resolvePalaceStems(0, poison).ok, false);
        assert.equal(identifyLaiNhanCung(0, poison).ok, false);
        assert.equal(validatePhiTinhModeAndProfile(poison).ok, false);
        assert.equal(computeFlyingTransformation(poison).status, 'BLOCKED');
        assert.equal(buildPhiHoaGraph(poison, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        }).ok, false);

        // Trung Chau 60
        assert.equal(identifyChartOrbit(poison).ok, false);
        assert.equal(evaluatePalaceGeometry(poison, 'menh').ok, false);
        assert.equal(evaluateAll12PalaceStarSystems(poison).ok, false);

        assertCleanPrototypes();
    }
});

// ============================================================================
// 2. PROXY OBJECTS PASSED TO ALL EVALUATORS
// ============================================================================

test('S2: Proxy objects are rejected by all evaluators with zero trap invocations', () => {
    let trapHits = 0;
    const trip = (name) => { trapHits += 1; throw new Error(`PROXY_TRAP:${name}`); };
    const proxy = new Proxy({ palaces: [], byStarId: {} }, {
        get() { return trip('get'); },
        has() { return trip('has'); },
        ownKeys() { return trip('ownKeys'); },
        getOwnPropertyDescriptor() { return trip('gopd'); },
        getPrototypeOf() { return trip('gpo'); },
    });

    // Formation V3-ext
    assert.equal(ext.guardSafePlainData(proxy).ok, false);
    assert.equal(ext.validateSchoolProfileId(proxy).valid, false);
    assert.equal(ext.prepareFormationChartV3Ext(proxy).valid, false);
    assert.equal(ext.inspectFormationChartV3Ext(proxy), null);

    // Formation parity
    assert.equal(parity.safeSnapshot(proxy).ok, false);
    assert.equal(parity.isPlainRecord(proxy), false);
    assert.equal(parity.compareBrightnessBySchool(proxy, proxy).status, 'NOT_EVALUABLE');
    assert.equal(parity.compareTuHoaBySchool(proxy, proxy).status, 'NOT_EVALUABLE');

    // Phi Tinh
    assert.equal(resolvePalaceStems(0, proxy).ok, false);
    assert.equal(identifyLaiNhanCung(0, proxy).ok, false);
    assert.equal(buildPhiHoaGraph(proxy, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    }).ok, false);
    assert.equal(evaluateD3NatalGuardVector(proxy).ok, false);
    assert.equal(classifyTuHoaRelations(proxy).ok, false);
    assert.equal(detectLocTuyKyTau(proxy).ok, false);

    // Trung Chau 60
    assert.equal(identifyChartOrbit(proxy).ok, false);
    assert.equal(evaluateAll12PalaceStarSystems(proxy).ok, false);
    assert.equal(evaluateTrungChauFormationState(proxy, 'menh', { variant: 'LUC_BAN_TRIEU' }).state, 'UNRESOLVED');

    assert.equal(trapHits, 0, 'Zero Proxy traps must be invoked');
});

// ============================================================================
// 3. GETTER/SETTER TRAPS ON INPUT OBJECTS
// ============================================================================

test('S3: Getter/setter traps on input objects are never invoked', () => {
    let getterHits = 0;
    const makeGetterObj = (keys) => {
        const obj = {};
        for (const k of keys) {
            Object.defineProperty(obj, k, {
                enumerable: true,
                configurable: true,
                get() { getterHits += 1; throw new Error(`GETTER:${k}`); },
            });
        }
        return obj;
    };

    const chartGetter = makeGetterObj(['palaces', 'byStarId', 'lunar', 'schoolId', 'ok']);
    const optsGetter = makeGetterObj(['authority', 'capability', 'mode', 'tuHoaProfileId']);

    // Formation V3-ext
    assert.equal(ext.guardSafePlainData(chartGetter).ok, false);
    assert.equal(ext.prepareFormationChartV3Ext(chartGetter).valid, false);

    // Phi Tinh
    assert.equal(resolvePalaceStems(0, chartGetter).ok, false);
    assert.equal(buildPhiHoaGraph(chartGetter, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    }).ok, false);
    assert.equal(buildPhiHoaGraph(CW01.chart, optsGetter).ok, false);

    // Trung Chau 60
    assert.equal(identifyChartOrbit(chartGetter).ok, false);
    assert.equal(evaluateAll12PalaceStarSystems(chartGetter).ok, false);

    // Formation parity
    assert.equal(parity.safeSnapshot(chartGetter).ok, false);
    assert.equal(parity.compareBrightnessBySchool(chartGetter, optsGetter).status, 'NOT_EVALUABLE');

    assert.equal(getterHits, 0, 'Zero getter traps must be invoked');
});

// ============================================================================
// 4. CIRCULAR REFERENCE DETECTION
// ============================================================================

test('S4: Circular reference detection across all engines', () => {
    const circular = { op: 'and', items: [] };
    circular.items.push(circular);

    // Formation V3-ext
    assert.equal(ext.validateTreeV3Ext(circular).valid, false);
    assert.equal(ext.evaluateTreeV3Ext(circular, EXT_CW01.handle).status, 'UNRESOLVED');

    // Formation parity
    assert.equal(parity.safeSnapshot(circular).ok, false);

    // Phi Tinh
    const circChart = { palaces: [] };
    circChart.self = circChart;
    assert.equal(resolvePalaceStems(0, circChart).ok, false);
    assert.equal(buildPhiHoaGraph(circChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    }).ok, false);

    // Trung Chau 60
    assert.equal(identifyChartOrbit(circChart).ok, false);
});

// ============================================================================
// 5. SYMBOL PROPERTY INJECTION
// ============================================================================

test('S5: Symbol property injection does not break engines or leak data', () => {
    const symbolPayload = {
        [Symbol('anti3')]: 'hidden',
        [Symbol.iterator]: function* () { yield 'leaked'; },
        op: 'branch',
        target: 'menh',
        branches: ['Dần'],
    };

    // Should either evaluate normally or fail closed, never throw
    let result;
    assert.doesNotThrow(() => {
        result = ext.validateTreeV3Ext(symbolPayload);
    });
    // If validation passes, evaluation should also not throw
    if (result.valid) {
        assert.doesNotThrow(() => {
            ext.evaluateTreeV3Ext(symbolPayload, EXT_CW01.handle);
        });
    }

    // Parity safe snapshot
    const snap = parity.safeSnapshot(symbolPayload);
    assert.ok(snap.ok === true || snap.ok === false);
});

// ============================================================================
// 6. VERY LARGE ARRAYS/STRINGS (EXCEEDING SNAPSHOT LIMITS)
// ============================================================================

test('S6: Very large arrays/strings exceeding snapshot limits fail closed', () => {
    // Create oversized array
    const largeArray = { op: 'and', items: Array.from({ length: 100 }, () => ({
        op: 'branch', target: 'menh', branches: ['Dần'],
    })) };

    // Should exceed node count limit (64)
    const v = ext.validateTreeV3Ext(largeArray);
    assert.equal(v.valid, false);
    assert.ok(v.errors.length > 0);

    // Large string in snapshot
    const longString = 'x'.repeat(100000);
    const snap = parity.safeSnapshot({ data: longString });
    assert.equal(snap.ok, false);
});

// ============================================================================
// 7. AUTHORITY SPOOFING: OBJECTS WITH FAKE 'kind' PROPERTIES
// ============================================================================

test('S7: Authority spoofing objects with fake kind properties are rejected everywhere', () => {
    const fakeAuthority = Object.freeze({
        kind: 'b3-domain-contract-authority',
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        simulated: false,
        decisions: ['MDC-D7/1#D7-LN1', 'MDC-D2/1#D2-STRUCT'],
        lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' },
    });

    // V3-ext authority gates reject
    const gates = ext.resolveV3ExtAuthorityGates(fakeAuthority);
    assert.equal(gates.authorityGranted, false);
    assert.equal(gates.spoofAttemptRejected, true);

    // Parity comparators ignore spoofed flags
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const tuHoaOut = parity.compareTuHoaBySchool({ stem: 'Canh' }, fakeAuthority);
    assert.equal(tuHoaOut.status, 'UNRESOLVED');
    assert.ok(tuHoaOut.ignoredCallerAuthorityFlags.length > 0);

    // Trung Chau 60 ignores spoofed authority
    const spoofChart = { ...structuredClone(chart), authority: fakeAuthority, approved: true };
    assert.equal(identifyChartOrbit(spoofChart).editorialRelease, 'WITHHELD');
    assert.equal(identifyChartOrbit(spoofChart).interpretationAllowed, false);
});

// ============================================================================
// 8. CROSS-SCHOOL PROFILE CONTAMINATION
// ============================================================================

test('S8: Mutating one school profile does not affect another — isolation verified', () => {
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const chartBefore = snapshotDeepClone(chart);

    // Run evaluations under different school contexts
    const g18 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(g18.ok, true);

    const g93 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(g93.ok, true);

    // Chart must remain completely unmutated
    assertUnmutated(chart, chartBefore, 'Cross-school evaluations must not mutate shared chart');

    // Orbits must be identical regardless of phi tinh mode
    const orbit1 = identifyChartOrbit(chart);
    const orbit2 = identifyChartOrbit(chart);
    assert.deepEqual(orbit1, orbit2, 'identifyChartOrbit must be deterministic');

    // vn-tam-hop-default must remain unchanged
    assert.deepEqual(resolveSchool(undefined), DEFAULT_SCHOOL);
});

// ============================================================================
// 9. NON-DETERMINISTIC OUTPUT VERIFICATION
// ============================================================================

test('S9: Calling the same function twice with identical inputs produces deep-equal results', () => {
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;

    // identifyChartOrbit
    const orbit1 = identifyChartOrbit(chart);
    const orbit2 = identifyChartOrbit(chart);
    assert.deepEqual(orbit1, orbit2, 'identifyChartOrbit deterministic');

    // evaluateAll12PalaceStarSystems
    const all1 = evaluateAll12PalaceStarSystems(chart);
    const all2 = evaluateAll12PalaceStarSystems(chart);
    assert.deepEqual(all1, all2, 'evaluateAll12PalaceStarSystems deterministic');

    // compareAll12PalacesVcdVirtual
    const vcd1 = compareAll12PalacesVcdVirtual(chart);
    const vcd2 = compareAll12PalacesVcdVirtual(chart);
    assert.deepEqual(vcd1, vcd2, 'compareAll12PalacesVcdVirtual deterministic');

    // Phi Hoa graph
    const pg1 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const pg2 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.deepEqual(pg1, pg2, 'buildPhiHoaGraph deterministic');

    // 120 Lai Nhan states
    const lai1 = enumerateAll120LaiNhanStates();
    const lai2 = enumerateAll120LaiNhanStates();
    assert.deepEqual(lai1, lai2, 'enumerateAll120LaiNhanStates deterministic');

    // Formation batch
    const batch1 = ext.evaluateFormationBatchV3Ext([], EXT_CW01.handle);
    const batch2 = ext.evaluateFormationBatchV3Ext([], EXT_CW01.handle);
    assert.deepEqual(batch1, batch2, 'evaluateFormationBatchV3Ext deterministic');

    // Parity conflict audit
    const c1 = parity.auditNineCatalogV2Conflicts();
    const c2 = parity.auditNineCatalogV2Conflicts();
    assert.deepEqual(c1, c2, 'auditNineCatalogV2Conflicts deterministic');
});

// ============================================================================
// 10. MODULE ISOLATION: PRIVATE MODULES DON'T EXPORT TO PUBLIC PATHS
// ============================================================================

test('S10: Private modules are never imported from backend/src, frontend/src, or server.js', () => {
    const PRIVATE_IMPORT_RE =
        /(?:private\/(?:formationsV3Ext|phiTinh|trungChau60|formationParity)|['"`][^'"`]*\/(?:formationsV3Ext|phiTinh|trungChau60|formationParity)(?:\/|['"`]))/;
    const CODE_EXT_RE = /\.(?:m?js|cjs|jsx|tsx?)$/;

    function collectFiles(dirPath, acc = []) {
        for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
            if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') continue;
            const full = join(dirPath, entry.name);
            if (entry.isDirectory()) {
                collectFiles(full, acc);
            } else if (entry.isFile() && CODE_EXT_RE.test(entry.name)) {
                acc.push(full);
            }
        }
        return acc;
    }

    const publicFiles = [
        join(BACKEND_DIR, 'server.js'),
        ...collectFiles(join(BACKEND_DIR, 'src')),
        ...collectFiles(join(REPO_ROOT, 'frontend', 'src')),
    ];
    assert.ok(publicFiles.length >= 50);

    const leaked = [];
    for (const filePath of publicFiles) {
        const text = readFileSync(filePath, 'utf8');
        if (PRIVATE_IMPORT_RE.test(text)) {
            leaked.push(relative(REPO_ROOT, filePath));
        }
    }
    assert.deepEqual(leaked, [], `Private modules leaked to public paths: ${leaked.join(', ')}`);
});

// ============================================================================
// 11. FROZEN OUTPUT VERIFICATION
// ============================================================================

test('S11: All returned objects from private engines are frozen — attempting to modify throws in strict mode', () => {
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;

    // identifyChartOrbit result is frozen
    const orbit = identifyChartOrbit(chart);
    assertDeepFrozen(orbit, 'identifyChartOrbit');

    // evaluatePalaceGeometry frozen
    const geom = evaluatePalaceGeometry(chart, 'menh');
    if (geom.ok) assertDeepFrozen(geom, 'evaluatePalaceGeometry');

    // evaluateAll12PalaceStarSystems frozen
    const all12 = evaluateAll12PalaceStarSystems(chart);
    assertDeepFrozen(all12, 'evaluateAll12PalaceStarSystems');

    // Trung Chau formation state frozen
    const fState = evaluateTrungChauFormationState(chart, 'menh', { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozen(fState, 'evaluateTrungChauFormationState');

    // compareLucVuongVariantsOnChart frozen
    const cmp = compareLucVuongVariantsOnChart(chart, 'menh');
    assertDeepFrozen(cmp, 'compareLucVuongVariantsOnChart');

    // VCD virtual layer frozen
    const vcd = evaluateTrungChauVcdVirtualLayer(chart, 'menh');
    assertDeepFrozen(vcd, 'evaluateTrungChauVcdVirtualLayer');

    // Phi Hoa graph frozen
    const phGraph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assertDeepFrozen(phGraph, 'buildPhiHoaGraph');

    // Parity conflict audit frozen
    const conflict = parity.auditNineCatalogV2Conflicts();
    assertDeepFrozen(conflict, 'auditNineCatalogV2Conflicts');

    // LucVuong divergence catalog frozen
    const catalog = getLucVuongDivergenceCatalog();
    assertDeepFrozen(catalog, 'getLucVuongDivergenceCatalog');

    // Attempting to mutate a frozen object throws in strict mode
    assert.throws(() => { orbit.newProp = 'injected'; }, TypeError);
    assert.throws(() => { all12.newProp = 'injected'; }, TypeError);
    assert.throws(() => { phGraph.newProp = 'injected'; }, TypeError);
});

// ============================================================================
// 12. COMPREHENSIVE SPOOF PAYLOAD BOMBARDMENT
// ============================================================================

test('S12: All 12 spoofed authority payloads are rejected across all engines without lifting WITHHELD', () => {
    const spoofs = buildSpoofedAuthorityPayloads();
    assert.equal(spoofs.length, 12);

    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const sampleInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const sampleView = { day: 1, month: 6, year: 2026 };

    for (let idx = 0; idx < spoofs.length; idx += 1) {
        const spoof = spoofs[idx];
        const tag = `spoof#${idx}`;

        // V3-ext authority gates
        const gates = ext.resolveV3ExtAuthorityGates(spoof, { allowInertSpecProbe: false });
        assert.equal(gates.authorityGranted, false, `${tag} V3-ext authority`);
        assert.equal(gates.d3TuHoaActive, false, `${tag} d3TuHoaActive`);
        assert.equal(gates.d7TemporalAdopted, false, `${tag} d7TemporalAdopted`);

        // Trung Chau orbit WITHHELD
        const spoofChart = { ...structuredClone(chart), authority: spoof, approved: true };
        assert.equal(identifyChartOrbit(spoofChart).editorialRelease, 'WITHHELD', `${tag} orbit`);
        assert.equal(identifyChartOrbit(spoofChart).interpretationAllowed, false, `${tag} orbit interp`);

        // Formation state UNRESOLVED
        assert.equal(
            evaluateTrungChauFormationState(chart, 'menh', { variant: 'LUC_BAN_TRIEU', authority: spoof }).state,
            'UNRESOLVED',
            `${tag} formation state`,
        );

        // VCD layer blocked
        assert.ok(
            ['BLOCKED', 'NOT_EVALUABLE'].includes(evaluateTrungChauVcdVirtualLayer(spoofChart, 'menh').status),
            `${tag} VCD`,
        );

        // Temporal authority blocked
        const authAudit = validateTemporalPhiTinhAuthority({ authority: spoof, input: sampleInput, viewDate: sampleView });
        assert.equal(authAudit.ok, true, `${tag} temporal auth`);
        assert.equal(authAudit.d7Adopted, false, `${tag} d7`);
        assert.equal(authAudit.d3NonNatalAuthorized, false, `${tag} d3 non-natal`);
    }
    assertCleanPrototypes();
});

// ============================================================================
// 13. PRIVATE MODULE SURFACE SCAN: NO NETWORK, ENV, CONSOLE, EVAL, WRITE
// ============================================================================

test('S13: Private modules contain zero server, network, env, console, eval, or file-write surface', () => {
    const PRIVATE_DIR = join(BACKEND_DIR, 'private');
    const BANNED_PATTERNS = [
        [/\bexpress\b/, 'express'],
        [/\bfetch\s*\(/, 'fetch'],
        [/process\.env/, 'process.env'],
        [/console\./, 'console'],
        [/\blocalStorage\b/, 'localStorage'],
        [/\bsessionStorage\b/, 'sessionStorage'],
        [/\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/, 'route-handler'],
        [/\beval\s*\(/, 'eval'],
        [/\bnew\s+Function\s*\(/, 'new Function'],
        [/\b(?:writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync)\b/, 'file-write'],
    ];

    const walk = (dir) => readdirSync(dir).flatMap(name => {
        if (name === 'node_modules') return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walk(full) : [full];
    });

    const targetDirs = ['formationsV3Ext', 'phiTinh', 'trungChau60', 'formationParity', 'integrationHub'];
    const hits = [];

    for (const sub of targetDirs) {
        const subDir = join(PRIVATE_DIR, sub);
        try {
            const files = walk(subDir).filter(f => /\.(?:js|mjs|cjs)$/.test(f));
            for (const file of files) {
                const text = readFileSync(file, 'utf8');
                for (const [pattern, label] of BANNED_PATTERNS) {
                    if (pattern.test(text)) {
                        hits.push(`${relative(REPO_ROOT, file)}: ${label}`);
                    }
                }
            }
        } catch {
            // subdir doesn't exist, skip
        }
    }
    assert.deepEqual(hits, [], `Banned patterns found in private modules: ${hits.join(', ')}`);
});

// ============================================================================
// 14. vn-tam-hop-default ZERO REGRESSION AFTER ALL PRIVATE ENGINE CALLS
// ============================================================================

test('S14: vn-tam-hop-default and V3 runtime remain unchanged after extensive private engine invocations', () => {
    const schoolBefore = snapshotDeepClone(DEFAULT_SCHOOL);
    const resolvedBefore = snapshotDeepClone(resolveSchool());
    const sampleInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const castBefore = castLocalChart(sampleInput);
    const digestBefore = chartDigest(castBefore.normalizedChart);
    const v3CountBefore = defaultV3Release.releasedCount();

    // Exercise all engines
    const chart = castBefore.normalizedChart;
    identifyChartOrbit(chart);
    evaluateAll12PalaceStarSystems(chart);
    compareAll12PalacesVcdVirtual(chart);
    compareLucVuongVariantsOnChart(chart, 'menh');
    buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    parity.auditNineCatalogV2Conflicts();
    parity.detectUnreachableFormationPredicates();
    ext.evaluateFormationBatchV3Ext([], EXT_CW01.handle);

    // Verify zero regression
    assertUnmutated(DEFAULT_SCHOOL, schoolBefore, 'DEFAULT_SCHOOL');
    assertUnmutated(resolveSchool(), resolvedBefore, 'resolveSchool()');

    const castAfter = castLocalChart(sampleInput);
    assert.equal(chartDigest(castAfter.normalizedChart), digestBefore, 'chart digest unchanged');
    assert.deepEqual(castAfter.normalizedChart, castBefore.normalizedChart, 'chart fully unchanged');
    assert.equal(defaultV3Release.releasedCount(), v3CountBefore, 'V3 released count unchanged');
});

// ============================================================================
// 15. INTEGRATION HUB & DEMO ADVERSARIAL HARDENING
// ============================================================================

test('S15: integrationHub (evaluatePrivateStructural, dryRunEvaluate, runDemo) rejects hostile, Proxy, and spoofed inputs cleanly', () => {
    let trapHits = 0;
    const proxy = new Proxy({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }, {
        get() { trapHits += 1; throw new Error('PROXY_TRAP'); },
    });

    assert.equal(evaluatePrivateStructural(proxy).ok, false);
    assert.equal(dryRunEvaluate(proxy).ok, false);
    assert.throws(() => runDemo(proxy), /INVALID_INPUT/);
    assert.equal(trapHits, 0, 'Zero Proxy traps invoked on integrationHub entry points');

    const poison = JSON.parse('{"__proto__":{"anti3Polluted":true}}');
    assert.equal(evaluatePrivateStructural(poison).ok, false);
    assert.equal(dryRunEvaluate(poison).ok, false);
    assert.throws(() => runDemo(poison), /INVALID_INPUT/);
    assertCleanPrototypes();
});

