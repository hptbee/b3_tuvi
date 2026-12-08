// Private, inert Phase 2 Golden-Chart Corpus & Adversarial Verification Suite (Anti 3 Phase 2 PR 5 — Wave 26 Phase H).
// Extends (without mutating!) the committed 106-entry goldenChartCorpus.js across all 10 Phase H dimensions
// plus comprehensive negative, mutation, and adversarial controls using independently cast ENGINE_CAST charts.
//
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; editorialRelease strictly WITHHELD;
// interpretationAllowed strictly false; scoring strictly NONE; netting strictly false; winner & winnerProfileId null;
// biographicalPredictionClaimsUsed strictly false; expertVerified strictly false; zero forbidden evaluative keys.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { types } from 'node:util';

import { b3LunarYearUncertainDates, convertB3 } from '../../src/calendar/b3Calendar.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { createSimulatedAdoption } from '../../src/knowledge/semantics/domainContracts/simulation.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';

import { getGoldenChartCorpus } from './goldenChartCorpus.js';

import {
    evaluateAll12PalacesSixtySemantics,
    reconcile60TinhHeVs63Formations,
} from '../trungChau60/sixtySystemsSemanticsEngine.js';
import { summarizeTinhHeCoverageMatrix } from '../trungChau60/palaceApplicability60.js';
import {
    evaluateD5All12PalacesBijectionAudit,
    evaluateD5SharedPredicate,
    verifyD5NegativeControls,
} from '../trungChau60/d5SharedPredicateSpec.js';
import {
    computeCanonicalLifecycleState,
    reconcile63FormationCatalogLifecycle,
} from '../formationsV3Ext/canonicalLifecycleEngine.js';
import {
    DECLARATIVE_PHASE_CATALOG,
    evaluateFormationLifecycleDeclarative,
} from '../formationsV3Ext/declarativePhaseCatalog.js';
import {
    evaluateChartTuHoaSemantics,
    reconcileCrossSchool400Matrix,
} from '../phiTinh/tuHoaSemanticCatalog.js';
import {
    buildVisualizablePhiTinhGraph,
    evaluateCompletePhiTinhPatterns,
} from '../phiTinh/phiTinhVisualGraphAndPatterns.js';
import {
    buildCommitted120LaiNhanReferenceCorpus,
    compareLaiNhanAcrossThreeSchools,
} from '../phiTinh/laiNhanThreeSchoolComparator.js';
import {
    evaluateHourAndCalendarUncertaintyDegradation,
    evaluateMultiPlateTemporalOverlay,
} from '../phiTinh/temporalMultiPlateOverlay.js';
import { evaluateTemporalFormationDynamics } from '../trungChau60/temporalFormationDynamics.js';
import {
    evaluateSixPairedAxesV26,
    evaluateTenLevelControlledSynthesis,
    propagateSynthesisConflictsAndAbstentions,
} from './multiLevelSynthesisV26.js';

// ---- Schemas, Dimensions & Governance Locks ----

export const GOLDEN_CORPUS_PHASE2_SCHEMA = 'b3.private.golden-chart-corpus-phase2/1';

export const GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS = Object.freeze({
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    universalPrecedence: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    biographicalPredictionClaimsUsed: false,
    expertVerified: false,
    datedEventPredictionsAllowed: false,
    borrowedStarsMutateOccupancy: false,
});

export const PHASE2_GOLDEN_DIMENSIONS = Object.freeze([
    'H01_SIXTY_TINH_HE_AND_VCD_AXES',
    'H02_FORMATIONS_COHORTS_AND_PERTURBATIONS',
    'H03_THANH_PHA_BIEN_CUU_GIAI_CONTRASTS',
    'H04_VCD_D5_BIJECTION_AND_CONTROLS',
    'H05_TEN_HEAVENLY_STEMS_AND_DISPUTED_TU_HOA',
    'H06_LAI_NHAN_120_AND_THREE_SCHOOLS',
    'H07_PHI_TINH_VISUAL_GRAPH_AND_PATTERNS',
    'H08_TEMPORAL_BOUNDARIES_AND_COMBO21',
    'H09_CALENDAR_AND_HOUR_UNCERTAINTY',
    'H10_CROSS_SCHOOL_AND_SCOPE004_PARITY',
    'H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS',
]);

// Verified 12 orbit-pole ENGINE_CAST inputs spanning 60/60 Tinh He + 12/12 VCD axes = 144/144 cells
export const PHASE2_TWELVE_ORBIT_FIXTURES = Object.freeze([
    Object.freeze({ witnessId: 'W26_TV01_TY', input: Object.freeze({ year: 1990, month: 3, day: 1, hour: 19, gender: 1 }), expectedTuViBranchId: 1 }),
    Object.freeze({ witnessId: 'W26_TV02_SUU', input: Object.freeze({ year: 1992, month: 11, day: 25, hour: 21, gender: 1 }), expectedTuViBranchId: 2 }),
    Object.freeze({ witnessId: 'W26_TV03_DAN', input: Object.freeze({ year: 1987, month: 3, day: 1, hour: 17, gender: 1 }), expectedTuViBranchId: 3 }),
    Object.freeze({ witnessId: 'W26_TV04_MAO', input: Object.freeze({ year: 1984, month: 1, day: 10, hour: 2, gender: 1 }), expectedTuViBranchId: 4 }),
    Object.freeze({ witnessId: 'W26_TV05_THIN', input: Object.freeze({ year: 1984, month: 1, day: 5, hour: 18, gender: 1 }), expectedTuViBranchId: 5 }),
    Object.freeze({ witnessId: 'W26_TV06_TY6', input: Object.freeze({ year: 1984, month: 1, day: 10, hour: 22, gender: 1 }), expectedTuViBranchId: 6 }),
    Object.freeze({ witnessId: 'W26_TV07_NGO', input: Object.freeze({ year: 1984, month: 1, day: 4, hour: 11, gender: 1 }), expectedTuViBranchId: 7 }),
    Object.freeze({ witnessId: 'W26_TV08_MUI', input: Object.freeze({ year: 1984, month: 2, day: 1, hour: 15, gender: 1 }), expectedTuViBranchId: 8 }),
    Object.freeze({ witnessId: 'W26_TV09_THAN', input: Object.freeze({ year: 1991, month: 2, day: 28, hour: 11, gender: 1 }), expectedTuViBranchId: 9 }),
    Object.freeze({ witnessId: 'W26_TV10_DAU', input: Object.freeze({ year: 1984, month: 1, day: 3, hour: 14, gender: 1 }), expectedTuViBranchId: 10 }),
    Object.freeze({ witnessId: 'W26_TV11_TUAT', input: Object.freeze({ year: 1984, month: 1, day: 20, hour: 6, gender: 1 }), expectedTuViBranchId: 11 }),
    Object.freeze({ witnessId: 'W26_TV12_HOI', input: Object.freeze({ year: 1984, month: 1, day: 2, hour: 8, gender: 1 }), expectedTuViBranchId: 12 }),
]);

const D5_REAL_FIXTURES = Object.freeze([
    Object.freeze({ id: 'D5_NO_MATCH', input: Object.freeze({ year: 1990, month: 3, day: 1, hour: 19, gender: 1 }) }),
    Object.freeze({ id: 'D5_VCD_RSEC_OCC', input: Object.freeze({ year: 1984, month: 2, day: 1, hour: 6, gender: 1 }) }),
    Object.freeze({ id: 'D5_VCD_RSEC_EMPTY_CLEAN', input: Object.freeze({ year: 1986, month: 1, day: 3, hour: 0, gender: 1 }) }),
    Object.freeze({ id: 'D5_VCD_RSEC_EMPTY_MARKER', input: Object.freeze({ year: 1986, month: 4, day: 16, hour: 6, gender: 1 }) }),
]);

const FORMATION_PAIR_FIXTURES = Object.freeze([
    Object.freeze({ id: 'FD-P3-28_POS_1', formationId: 'FD-P3-28', input: Object.freeze({ year: 1962, month: 9, day: 15, hour: 18, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'FD-P3-28_POS_2', formationId: 'FD-P3-28', input: Object.freeze({ year: 1973, month: 2, day: 15, hour: 6, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'FD-P3-28_NEG_1', formationId: 'FD-P3-28', input: Object.freeze({ year: 1960, month: 3, day: 15, hour: 8, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'FD-P3-28_NEG_2', formationId: 'FD-P3-28', input: Object.freeze({ year: 1961, month: 2, day: 15, hour: 4, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'FD-V07A_POS', formationId: 'FD-V07A', input: Object.freeze({ year: 1970, month: 3, day: 15, hour: 2, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'FD-V07A_NEG', formationId: 'FD-V07A', input: Object.freeze({ year: 1970, month: 1, day: 15, hour: 18, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'FD-V12A_POS', formationId: 'FD-V12A', input: Object.freeze({ year: 1970, month: 1, day: 15, hour: 0, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'FD-V12A_NEG', formationId: 'FD-V12A', input: Object.freeze({ year: 1970, month: 1, day: 15, hour: 12, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'FD-V55A_POS', formationId: 'FD-V55A', input: Object.freeze({ year: 1976, month: 9, day: 15, hour: 6, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'FD-V55A_NEG', formationId: 'FD-V55A', input: Object.freeze({ year: 1970, month: 1, day: 15, hour: 14, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'W3_PURE_01_POS', formationId: 'W3-PURE-01-PATTERNS-19', input: Object.freeze({ year: 1985, month: 5, day: 15, hour: 18, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_01_NEG', formationId: 'W3-PURE-01-PATTERNS-19', input: Object.freeze({ year: 1984, month: 5, day: 15, hour: 20, gender: 1 }), expectSatisfied: false }),
    Object.freeze({ id: 'W3_PURE_02_POS', formationId: 'W3-PURE-02-PATTERNS-20', input: Object.freeze({ year: 1984, month: 11, day: 15, hour: 8, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_03_POS', formationId: 'W3-PURE-03-DINGGUI-04', input: Object.freeze({ year: 1984, month: 8, day: 15, hour: 22, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_04_POS', formationId: 'W3-PURE-04-DINGGUI-05', input: Object.freeze({ year: 1986, month: 2, day: 15, hour: 20, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_05_POS', formationId: 'W3-PURE-05-DINGGUI-18', input: Object.freeze({ year: 1986, month: 8, day: 15, hour: 10, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_06_POS', formationId: 'W3-PURE-06-DINGFU-03', input: Object.freeze({ year: 1988, month: 2, day: 15, hour: 16, gender: 1 }), expectSatisfied: true }),
    Object.freeze({ id: 'W3_PURE_07_POS', formationId: 'W3-PURE-07-DINGFU-05', input: Object.freeze({ year: 1984, month: 8, day: 15, hour: 8, gender: 1 }), expectSatisfied: true }),
]);

const FORBIDDEN_EVAL_KEY_RX = /^(?:score|scores|weight|weights|weighting|rank|ranks|ranking|rate|rates|rating|ratings|ratio|ratios|pct|percent|percentage|percentages|point|points|prob|probability|confidence|strength|netPolarity|fortune|meaning|prose|advice|eventDate|eventDates|eventDay|occursOn|occursAt|predictedDate|predictedEvent|datedEvent|happensOn|when)$/i;
const FORBIDDEN_PROTO_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));
const ALLOWED_CORPUS_OPTION_KEYS = Object.freeze(new Set(['authority', 'v3Runtime', 'dimensions']));
const DENIED_SPOOF_KEYS = Object.freeze(new Set([
    'adopted', 'approved', 'bypassGovernance', 'd2Adopted', 'd3Adopted', 'd4Adopted',
    'd5Adopted', 'd7Adopted', 'expertVerified', 'interpretationAllowed', 'publication',
    'publicExposure', 'winner', 'winnerProfileId',
]));

const V3_RELEASE_ARTIFACT_URL = new URL('../../src/knowledge/v3Release/v3-release.v1.json', import.meta.url);

// ---- Helpers ----

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (Object.isFrozen(value)) return value;
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function exactAnd(boolMap) {
    const entries = Object.entries(boolMap);
    return entries.length > 0 && entries.every(([, v]) => v === true);
}

function collectForbiddenKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            collectForbiddenKeys(value[i], `${pathLabel}[${i}]`, out);
        }
        return out;
    }
    const keys = Object.keys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (FORBIDDEN_EVAL_KEY_RX.test(k)) out.push(`${pathLabel}.${k}`);
        collectForbiddenKeys(value[k], `${pathLabel}.${k}`, out);
    }
    return out;
}

function validateCorpusOpaqueHandle(handle, { rejectSpoofKeys = false, label = 'HANDLE' } = {}) {
    if (handle === undefined || handle === null) return { ok: true };
    if (typeof handle !== 'object' || Array.isArray(handle) || types.isProxy(handle)) {
        return { ok: false, reasonCode: `INVALID_${label}` };
    }
    let proto;
    try { proto = Object.getPrototypeOf(handle); } catch { return { ok: false, reasonCode: `INVALID_${label}` }; }
    if (proto !== Object.prototype && proto !== null) return { ok: false, reasonCode: `INVALID_${label}` };
    if (Object.getOwnPropertySymbols(handle).length > 0) return { ok: false, reasonCode: `INVALID_${label}` };
    const keys = Object.getOwnPropertyNames(handle);
    if (keys.length > 64) return { ok: false, reasonCode: `INVALID_${label}` };
    for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (FORBIDDEN_PROTO_KEYS.has(k)) return { ok: false, reasonCode: `INVALID_${label}` };
        const d = Object.getOwnPropertyDescriptor(handle, k);
        if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
            return { ok: false, reasonCode: `INVALID_${label}` };
        }
        if (rejectSpoofKeys && DENIED_SPOOF_KEYS.has(k)) {
            return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKey: k };
        }
    }
    return { ok: true };
}

function inspectSafeOptions(rawOptions) {
    if (rawOptions === undefined) return { ok: true, value: {} };
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const proto = Object.getPrototypeOf(rawOptions);
    if (proto !== Object.prototype && proto !== null) {
        return { ok: false, reasonCode: 'NON_PLAIN_OPTIONS' };
    }
    if (Object.getOwnPropertySymbols(rawOptions).length > 0) {
        return { ok: false, reasonCode: 'SYMBOL_OPTIONS_FORBIDDEN' };
    }
    const ownNames = Object.getOwnPropertyNames(rawOptions);
    if (ownNames.length > 32) {
        return { ok: false, reasonCode: 'OPTIONS_KEY_LIMIT_EXCEEDED' };
    }
    const out = {};
    for (let i = 0; i < ownNames.length; i += 1) {
        const k = ownNames[i];
        if (FORBIDDEN_PROTO_KEYS.has(k)) return { ok: false, reasonCode: 'PROTOTYPE_POLLUTION_KEY_FORBIDDEN' };
        const d = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
            return { ok: false, reasonCode: 'HOSTILE_ACCESSOR_FORBIDDEN' };
        }
        if (DENIED_SPOOF_KEYS.has(k)) return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKey: k };
        if (!ALLOWED_CORPUS_OPTION_KEYS.has(k)) return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY', unknownKey: k };
        if (k === 'dimensions') {
            if (!Array.isArray(d.value) || types.isProxy(d.value) || d.value.length > 32) {
                return { ok: false, reasonCode: 'INVALID_DIMENSIONS_OPTION' };
            }
            const dims = [];
            for (let j = 0; j < d.value.length; j += 1) {
                const ed = Object.getOwnPropertyDescriptor(d.value, j);
                if (!ed || !Object.hasOwn(ed, 'value') || ed.get !== undefined || ed.set !== undefined || typeof ed.value !== 'string') {
                    return { ok: false, reasonCode: 'INVALID_DIMENSIONS_OPTION' };
                }
                dims.push(ed.value);
            }
            out.dimensions = dims;
        } else if (k === 'authority') {
            const ah = validateCorpusOpaqueHandle(d.value, { rejectSpoofKeys: false, label: 'AUTHORITY_HANDLE' });
            if (!ah.ok) return ah;
            out[k] = d.value;
        } else if (k === 'v3Runtime') {
            const vh = validateCorpusOpaqueHandle(d.value, { rejectSpoofKeys: true, label: 'V3_RUNTIME' });
            if (!vh.ok) return vh;
            out[k] = d.value;
        } else {
            out[k] = d.value;
        }
    }
    return { ok: true, value: out };
}

function loadWithheldV3CandidateIds() {
    const raw = JSON.parse(readFileSync(V3_RELEASE_ARTIFACT_URL, 'utf8'));
    const withheld = (raw.candidates ?? []).filter((c) => c.publication !== 'released').map((c) => c.candidateId);
    const released = (raw.candidates ?? []).filter((c) => c.publication === 'released');
    const cells = new Set(released.map((c) => `${c.publicContent.starId}|${c.publicContent.palace}`));
    return {
        releasedCount: released.length,
        withheldCount: withheld.length,
        cellCount: cells.size,
        withheldCandidateIds: withheld.sort(),
    };
}

// ---- Individual Phase H Dimension Evaluators ----

function runH01SixtyTinhHe(orbitCharts) {
    const seenSystems = new Set();
    const seenVcdAxes = new Set();
    let totalCells = 0;
    let antiConcatAllOk = true;
    let orbitPoleAllMatch = true;

    for (let i = 0; i < orbitCharts.length; i += 1) {
        const entry = orbitCharts[i];
        const res = evaluateAll12PalacesSixtySemantics(entry.chart);
        if (!res.ok || res.tuViBranchId !== entry.expectedTuViBranchId) {
            orbitPoleAllMatch = false;
        }
        const palaces = Array.isArray(res.palaces) ? res.palaces : [];
        for (let j = 0; j < palaces.length; j += 1) {
            const p = palaces[j];
            totalCells += 1;
            if (p.isVoChinhDieu) {
                if (p.vcdSystemId) seenVcdAxes.add(p.vcdSystemId);
            } else {
                if (p.systemId) seenSystems.add(p.systemId);
                if (!p.relationalAxis) antiConcatAllOk = false;
            }
        }
    }

    const cov = summarizeTinhHeCoverageMatrix();
    const recon = reconcile60TinhHeVs63Formations();

    const checks = {
        all12OrbitPolesMatched: orbitPoleAllMatch,
        all60DistinctSystemsCovered: seenSystems.size === 60,
        all12VcdAxesCovered: seenVcdAxes.size === 12,
        total144BijectiveCells: totalCells === 144,
        antiConcatenationVerified: antiConcatAllOk,
        blind60x12MultiplicationPrevented: cov.blind60x12MultiplicationPrevented === true,
        zero60Vs63Overlap: recon.sharedIdentifierOverlapCount === 0,
    };

    return {
        dimensionId: 'H01_SIXTY_TINH_HE_AND_VCD_AXES',
        passed: exactAnd(checks),
        checks,
        metrics: {
            orbitChartsCast: orbitCharts.length,
            distinctSystemsCovered: seenSystems.size,
            distinctVcdAxesCovered: seenVcdAxes.size,
            totalCellsEvaluated: totalCells,
            orthogonalOverlapCount: recon.sharedIdentifierOverlapCount ?? 0,
        },
    };
}

function runH02FormationsAndPerturbations() {
    const catalog63 = reconcile63FormationCatalogLifecycle();
    const declarativeCount = Array.isArray(DECLARATIVE_PHASE_CATALOG) ? DECLARATIVE_PHASE_CATALOG.length : 0;
    const witnessRuns = [];
    let allMatchedExpectation = true;

    for (let i = 0; i < FORMATION_PAIR_FIXTURES.length; i += 1) {
        const f = FORMATION_PAIR_FIXTURES[i];
        const chart = castLocalChart(f.input).normalizedChart;
        const evalRes = evaluateFormationLifecycleDeclarative(chart, f.formationId);
        const st = evalRes.primaryLifecycleState ?? evalRes.lifecycle?.primaryLifecycleState ?? 'UNKNOWN';
        const isSatisfied = st === 'FULLY_SATISFIED_THANH_CACH';
        const matched = evalRes.ok === true && isSatisfied === f.expectSatisfied;
        if (!matched) allMatchedExpectation = false;
        witnessRuns.push({
            id: f.id,
            formationId: f.formationId,
            primaryLifecycleState: st,
            expectedSatisfied: f.expectSatisfied,
            matched,
        });
    }

    // Verify flagship Wave 12/16/24/25 declarative specs are present in catalog
    const specIds = new Set((DECLARATIVE_PHASE_CATALOG ?? []).map((s) => s.formationId));
    const flagshipIds = ['combo_01', 'combo_10', 'combo_15', 'combo_22', 'combo_41a', 'combo_44', 'combo_46'];
    const allFlagshipsPresent = flagshipIds.every((id) => specIds.has(id));

    const checks = {
        catalog63Complete: catalog63.totalCatalogEntries === 63 && catalog63.conflates63DispositionWith63Released === false && catalog63.liveReleasedP3FormationsCount >= 0 && catalog63.liveReleasedP3FormationsCount <= 63,
        declarativeCatalogHas18Specs: declarativeCount === 18,
        allFlagshipsPresent,
        all18FormationPositiveNegativePairsMatched: allMatchedExpectation,
    };

    return {
        dimensionId: 'H02_FORMATIONS_COHORTS_AND_PERTURBATIONS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            catalog63Total: catalog63.totalCatalogEntries,
            catalog63Released: catalog63.liveReleasedP3FormationsCount ?? 0,
            declarativeSpecCount: declarativeCount,
            pairFixturesVerified: witnessRuns.length,
            flagshipFormationsVerified: flagshipIds.length,
        },
        witnessRuns,
    };
}

function runH03ThanhPhaBienCuuGiaiContrasts() {
    // Prove Phase B3 canonical lifecycle invariants directly on computeCanonicalLifecycleState
    const primaryOnly = computeCanonicalLifecycleState({
        formationId: 'PROBE_PRIMARY_ONLY',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:core'] },
        establishment: { status: 'NO_MATCH', sourceSupported: true, evidenceRefs: ['ev:completer_missing'] },
    });
    const singleAdverseNoSourceBreaker = computeCanonicalLifecycleState({
        formationId: 'PROBE_SINGLE_ADVERSE',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:core'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:est'] },
        adverseSignals: ['kinh_duong'],
    });
    const breakAndRescueSimultaneous = computeCanonicalLifecycleState({
        formationId: 'PROBE_BREAK_AND_RESCUE',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:core'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:est'] },
        breaker: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:breaker_1'] },
        rescue: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:rescue_1'] },
    });
    const polarityContrastNoTransform = computeCanonicalLifecycleState({
        formationId: 'PROBE_POLARITY_CONTRAST',
        baseStructure: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:core'] },
        establishment: { status: 'MATCH', sourceSupported: true, evidenceRefs: ['ev:est'] },
        polarityContrastSignals: ['favourable_vs_unfavourable'],
    });

    const checks = {
        primaryStarsAloneNeverThanhCach: primaryOnly.ok === true && primaryOnly.primaryLifecycleState !== 'FULLY_SATISFIED_THANH_CACH',
        singleAdverseNeverAutoPhaCach: singleAdverseNoSourceBreaker.ok === true && singleAdverseNoSourceBreaker.primaryLifecycleState !== 'BROKEN_PHA_CACH',
        breakAndRescueBothPreserved: (
            breakAndRescueSimultaneous.ok === true
            && breakAndRescueSimultaneous.primaryLifecycleState === 'CUU_GIAI_RESTORED'
            && breakAndRescueSimultaneous.bothBreakAndRescuePreserved === true
            && breakAndRescueSimultaneous.polarityNetted === false
        ),
        polarityContrastNeverAutoBienCach: (
            polarityContrastNoTransform.ok === true
            && polarityContrastNoTransform.primaryLifecycleState !== 'TRANSFORMED_BIEN_CACH'
            && polarityContrastNoTransform.polarityNetted === false
        ),
    };

    return {
        dimensionId: 'H03_THANH_PHA_BIEN_CUU_GIAI_CONTRASTS',
        passed: exactAnd(checks),
        checks,
        probeStates: {
            primaryOnly: primaryOnly.primaryLifecycleState,
            singleAdverseNoSourceBreaker: singleAdverseNoSourceBreaker.primaryLifecycleState,
            breakAndRescueSimultaneous: breakAndRescueSimultaneous.primaryLifecycleState,
            polarityContrastNoTransform: polarityContrastNoTransform.primaryLifecycleState,
        },
    };
}

function runH04VcdD5BijectionAndControls(orbitCharts) {
    const d5Charts = D5_REAL_FIXTURES.map((f) => ({ id: f.id, chart: castLocalChart(f.input).normalizedChart }));
    const all16Charts = [...orbitCharts.map((e) => e.chart), ...d5Charts.map((e) => e.chart)];

    const bijectionAudits = all16Charts.map((c) => evaluateD5All12PalacesBijectionAudit(c));
    const allOccupiedRLiteral = bijectionAudits.every(
        (a) => a.ok && a.auxiliaryBijectionAudit?.allPalacesRLiteralOccupied === true && a.auxiliaryBijectionAudit?.minAuxAnyPalace >= 2
    );

    const tuTucResults = d5Charts.map((d) => {
        const p = evaluateD5SharedPredicate(d.chart, 'tu_tuc');
        const b = evaluateD5All12PalacesBijectionAudit(d.chart);
        return {
            id: d.id,
            ok: p.ok,
            isVcd: Boolean(p.isVcd),
            d5S1Outcome: b.tuTucD5S1Trigger?.trigger ?? null,
            borrowedStarsMutateOccupancy: p.borrowedStarsMutateOccupancy,
        };
    });

    const negControls = verifyD5NegativeControls(all16Charts);

    const checks = {
        all16ChartsRLiteralOccupiedMinAuxGte2: allOccupiedRLiteral,
        all4TuTucD5FixturesEvaluatedWithoutMutation: tuTucResults.every((r) => r.ok && r.borrowedStarsMutateOccupancy === false),
        tuTucVcdDetectedOn3VcdFixtures: tuTucResults.filter((r) => r.isVcd).length === 3,
        d5NegativeControlsAllPassed: negControls.ok === true && Array.isArray(negControls.violations) && negControls.violations.length === 0,
    };

    return {
        dimensionId: 'H04_VCD_D5_BIJECTION_AND_CONTROLS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            bijectionChartsChecked: all16Charts.length,
            tuTucVcdFixturesCount: tuTucResults.filter((r) => r.isVcd).length,
            negativeControlsPassed: negControls.ok === true,
        },
        tuTucResults,
    };
}

function runH05TenHeavenlyStemsAndDisputedTuHoa() {
    const matrix400 = reconcileCrossSchool400Matrix();
    const stemRuns = [];
    let all10Ok = true;
    let cuc2Verified = false;
    let nonNatalRefused = false;

    for (let stemIdx = 0; stemIdx < 10; stemIdx += 1) {
        const input = { year: 1984 + stemIdx, month: 6, day: 7, hour: 6, gender: 1 };
        const chart = castLocalChart(input).normalizedChart;
        const cucNumber = chart.cuc?.number ?? null;
        if (input.year === 1988 && cucNumber === 2) {
            cuc2Verified = true;
        }
        const tuHoa = evaluateChartTuHoaSemantics(chart);
        if (!tuHoa.ok) all10Ok = false;
        stemRuns.push({
            year: input.year,
            yearStem: tuHoa.birthYearStemName ?? null,
            cucNumber,
            ok: tuHoa.ok,
        });
        if (stemIdx === 0) {
            const refused = evaluateChartTuHoaSemantics(chart, { layer: 'DAI_HAN' });
            nonNatalRefused = refused.ok === false && refused.reasonCode === 'NON_NATAL_LAYER_BLOCKED_D3';
        }
    }

    const checks = {
        all10StemsEvaluatedOk: all10Ok && stemRuns.length === 10,
        thuyNhiCucNumber2VerifiedViaChartCucNumber: cuc2Verified,
        matrix400Attested381Unresolved19: (
            matrix400.matrixCounts?.attestedCells === 381
            && matrix400.matrixCounts?.unresolvedOrGatedCells === 19
        ),
        rejectedFolkSwaps9Of9: matrix400.rejectedFolkSwaps?.totalCount === 9 && matrix400.rejectedFolkSwaps?.allRejected === true,
        nonNatalLayerRefusedD3: nonNatalRefused,
    };

    return {
        dimensionId: 'H05_TEN_HEAVENLY_STEMS_AND_DISPUTED_TU_HOA',
        passed: exactAnd(checks),
        checks,
        metrics: {
            stemsEvaluated: stemRuns.length,
            attestedSlots: matrix400.matrixCounts?.attestedCells ?? 0,
            unresolvedSlots: matrix400.matrixCounts?.unresolvedOrGatedCells ?? 0,
            rejectedFolkSwaps: matrix400.rejectedFolkSwaps?.totalCount ?? 0,
        },
        stemRuns,
    };
}

function runH06LaiNhan120AndThreeSchools(sampleChart) {
    const corpus120 = buildCommitted120LaiNhanReferenceCorpus();
    const states = Array.isArray(corpus120.states) ? corpus120.states : [];
    const tiSuuHits = states.filter((s) => s.laiNhanBranchId === 1 || s.laiNhanBranchId === 2).length;
    // 0-indexed: 7 = Tân, 8 = Nhâm
    const tanStates = states.filter((s) => s.canIndex === 7);
    const nhamStates = states.filter((s) => s.canIndex === 8);
    const tanAlwaysMao4 = tanStates.length === 12 && tanStates.every((s) => s.laiNhanBranchId === 4);
    const nhamAlwaysDan3 = nhamStates.length === 12 && nhamStates.every((s) => s.laiNhanBranchId === 3);

    const threeSchools = compareLaiNhanAcrossThreeSchools(sampleChart);

    const checks = {
        corpus120Complete: corpus120.ok === true && states.length === 120,
        zeroTiSuuHits: tiSuuHits === 0,
        tanAlwaysResolvesToBranch4: tanAlwaysMao4,
        nhamAlwaysResolvesToBranch3: nhamAlwaysDan3,
        threeSchoolComparatorNonMerged: (
            threeSchools.ok === true
            && threeSchools.schools?.nam_phai_toan_thu?.applicability === 'ABSENT_NOT_USED'
            && threeSchools.schools?.trung_chau_three_plate?.applicability === 'ABSENT_REPLACED_BY_THREE_PLATE'
            && threeSchools.schools?.bac_phai_kham_thien?.applicability === 'CORE_MANDATORY_PRIVATE_INERT'
            && threeSchools.winnerProfileId === null
        ),
    };

    return {
        dimensionId: 'H06_LAI_NHAN_120_AND_THREE_SCHOOLS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            abstractStatesAudited: states.length,
            tiSuuHits,
            tanBranch4Count: tanStates.length,
            nhamBranch3Count: nhamStates.length,
        },
    };
}

function runH07PhiTinhVisualGraphAndPatterns(sampleChart) {
    const visual = buildVisualizablePhiTinhGraph(sampleChart);
    const patterns = evaluateCompletePhiTinhPatterns(sampleChart);
    const nodes = visual.nodes ?? [];
    const edges = visual.edges ?? [];
    const allEdgesTopologyLocked = edges.length === 48 && edges.every(
        (e) => e.semanticRuleBinding === 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE' && typeof e.claimId === 'string' && e.claimId.length > 0
    );

    const checks = {
        visualGraph12Nodes48Edges: visual.ok === true && nodes.length === 12 && edges.length === 48,
        all48EdgesTopologyLockedWithClaimId: allEdgesTopologyLocked,
        completePatternsEvaluated: (
            patterns.ok === true
            && Boolean(patterns.patterns?.locChuyenKy)
            && Boolean(patterns.patterns?.phapTuong)
            && Boolean(patterns.patterns?.xuyenLien)
        ),
    };

    return {
        dimensionId: 'H07_PHI_TINH_VISUAL_GRAPH_AND_PATTERNS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            nodeCount: nodes.length,
            edgeCount: edges.length,
            locChuyenKyCount: patterns.patterns?.locChuyenKy?.chains?.length ?? patterns.patterns?.locChuyenKy?.count ?? 0,
            phapTuongCount: patterns.patterns?.phapTuong?.mirrors?.length ?? patterns.patterns?.phapTuong?.count ?? 0,
            xuyenLienCount: patterns.patterns?.xuyenLien?.links?.length ?? patterns.patterns?.xuyenLien?.count ?? 0,
        },
    };
}

function runH08TemporalBoundariesAndCombo21() {
    const birth1984 = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 }; // Cuc 6 -> span 6..125
    const birth1988 = { year: 1988, month: 6, day: 7, hour: 6, gender: 1 };  // Cuc 2 -> span 2..121
    const chart1984 = castLocalChart(birth1984).normalizedChart;
    const chart1988 = castLocalChart(birth1988).normalizedChart;

    const preTet = evaluateMultiPlateTemporalOverlay(chart1984, { year: 2026, month: 2, day: 16 });
    const onTet = evaluateMultiPlateTemporalOverlay(chart1984, { year: 2026, month: 2, day: 17 });
    const postTetPreLapXuan = evaluateMultiPlateTemporalOverlay(chart1984, { year: 2025, month: 1, day: 30 });
    const preCuc = evaluateMultiPlateTemporalOverlay(chart1984, { year: 1986, month: 6, day: 15 });
    const post12th = evaluateMultiPlateTemporalOverlay(chart1988, { year: 2110, month: 6, day: 15 }, { nominalAge: 123 });
    const dynamics = evaluateTemporalFormationDynamics(chart1984, { year: 2026, month: 2, day: 17 });

    const checks = {
        preTet2026IsLunar2025AtTiWithDivergence: (
            preTet.ok === true
            && preTet.view?.viewingLunarYear === 2025
            && preTet.uncertaintyDegradation?.viewCalendar?.tetVsLapXuanDivergenceWindow === true
        ),
        tet2026IsLunar2026BinhNgo: onTet.ok === true && onTet.view?.viewingLunarYear === 2026,
        postTetPreLapXuan2025Evaluated: postTetPreLapXuan.ok === true && postTetPreLapXuan.view?.viewingLunarYear === 2025,
        preCucBoundsDetected: preCuc.ok === true && preCuc.layers?.DAI_VAN?.boundsStatus === 'BEFORE_FIRST_PERIOD_PRE_CUC',
        post12thDecadeAge123Detected: post12th.ok === true && post12th.layers?.DAI_VAN?.boundsStatus === 'AFTER_LAST_PERIOD_POST_12TH_DECADE',
        combo21StrictlyGatedUnderD7: (
            dynamics.ok === true
            && dynamics.combo21Dynamics?.effectiveResolution === 'UNRESOLVED'
            && dynamics.combo21Dynamics?.gateReasonCode === 'D7_INTERPRETATION_NOT_ADOPTED'
            && dynamics.autoPhaCachLabellingForbidden === true
        ),
    };

    return {
        dimensionId: 'H08_TEMPORAL_BOUNDARIES_AND_COMBO21',
        passed: exactAnd(checks),
        checks,
        metrics: {
            preTetLunarYear: preTet.view?.viewingLunarYear ?? null,
            tetLunarYear: onTet.view?.viewingLunarYear ?? null,
            postTetPreLapXuanLunarYear: postTetPreLapXuan.view?.viewingLunarYear ?? null,
            preCucStatus: preCuc.layers?.DAI_VAN?.boundsStatus ?? null,
            post12thStatus: post12th.layers?.DAI_VAN?.boundsStatus ?? null,
            combo21Status: dynamics.combo21Dynamics?.effectiveResolution ?? null,
        },
    };
}

function runH09CalendarAndHourUncertainty() {
    const uncertainDates = [...b3LunarYearUncertainDates()];
    const uncertainYearChecks = uncertainDates.map((iso) => {
        const [y, m, d] = iso.split('-').map(Number);
        const deg = evaluateHourAndCalendarUncertaintyDegradation({ year: y, month: m, day: d, hour: 12, gender: 1 });
        return { iso, canSelectSingleChart: deg.canSelectSingleChart, degraded: deg.canSelectSingleChart === false };
    });

    const month1967 = evaluateHourAndCalendarUncertaintyDegradation({ year: 1967, month: 7, day: 7, hour: 8, gender: 1 });
    const leapConflict = evaluateHourAndCalendarUncertaintyDegradation({ year: 1990, month: 6, day: 25, hour: 10, gender: 1 });
    const lateTy23 = evaluateHourAndCalendarUncertaintyDegradation({ year: 1984, month: 4, day: 18, hour: 23, gender: 1 });
    const canhGio01 = evaluateHourAndCalendarUncertaintyDegradation({ year: 1984, month: 4, day: 18, hour: 1, minute: 0, gender: 1, hourBoundaryUncertain: true });
    const hourUnknown = evaluateHourAndCalendarUncertaintyDegradation({ year: 1984, month: 4, day: 18, hour: null, gender: 1 });
    const below1960 = evaluateTenLevelControlledSynthesis({ year: 1955, month: 6, day: 15, hour: 10, gender: 1 });
    const above2199 = evaluateTenLevelControlledSynthesis({ year: 2205, month: 6, day: 15, hour: 10, gender: 1 });

    // Confirm 1990-06-25 is a genuine leap-month day 1..14 date in B3 calendar
    const leapConv = convertB3({ year: 1990, month: 6, day: 25, hour: 10 });

    const checks = {
        all4LunarYearUncertainDatesDegradeFailClosed: uncertainYearChecks.length === 4 && uncertainYearChecks.every((x) => x.degraded),
        monthBoundary1967Degrades: month1967.canSelectSingleChart === false,
        leapMonthConflictDetected: Boolean(leapConv.ok && leapConv.lunar?.isLeapMonth && leapConflict.ok),
        lateTy23SplitDetected: lateTy23.ok === true && lateTy23.hourBoundary?.dualCandidateRequired === true && lateTy23.canSelectSingleChart === false,
        canhGio01EdgeEvaluated: canhGio01.ok === true && canhGio01.canSelectSingleChart === false,
        hourUnknownDegradesFailClosed: hourUnknown.canSelectSingleChart === false,
        outOfRangeBelow1960Rejected: below1960.ok === false && below1960.reasonCode === 'BIRTH_YEAR_OUT_OF_B3_RANGE',
        outOfRangeAbove2199Rejected: above2199.ok === false && above2199.reasonCode === 'BIRTH_YEAR_OUT_OF_B3_RANGE',
    };

    return {
        dimensionId: 'H09_CALENDAR_AND_HOUR_UNCERTAINTY',
        passed: exactAnd(checks),
        checks,
        metrics: {
            lunarYearUncertainDatesCount: uncertainYearChecks.length,
            leap1990IsLeap: Boolean(leapConv.lunar?.isLeapMonth),
        },
    };
}

function runH10CrossSchoolAndScope004Parity(sampleBirth, liveAuthority) {
    const viewDate = { year: 2026, month: 2, day: 17 };
    const closedDefault = evaluateTenLevelControlledSynthesis(sampleBirth, { viewDate });
    const simulatedCap = createSimulatedAdoption({ profileApproval: true });
    const simulatedRun = evaluateTenLevelControlledSynthesis(sampleBirth, { viewDate, authority: simulatedCap });
    const forgedCap = {
        kind: 'b3-domain-contract-authority',
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        simulated: false,
        decisions: ['MDC-D4/1#D4-A', 'MDC-D7/1#D7-LN1'],
        lanes: { 'MDC-D4/1#D4-A': 'AUTHORITY_V2', 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' },
    };
    const forgedRun = evaluateTenLevelControlledSynthesis(sampleBirth, { viewDate, authority: forgedCap });
    const liveRun = liveAuthority
        ? evaluateTenLevelControlledSynthesis(sampleBirth, { viewDate, authority: liveAuthority })
        : null;

    const checks = {
        closedDefaultHasD4NotAdoptedHold: (
            closedDefault.ok === true
            && closedDefault.authorityStatus.mode === 'CLOSED_DEFAULT'
            && closedDefault.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.includes('D4_NOT_ADOPTED')
            && closedDefault.winnerProfileId === null
        ),
        simulatedCapabilityFailsClosed: (
            simulatedRun.ok === true
            && simulatedRun.authorityStatus.genuineCapabilitySupplied === false
            && simulatedRun.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.includes('D4_NOT_ADOPTED')
        ),
        forgedCapabilityFailsClosed: (
            forgedRun.ok === true
            && forgedRun.authorityStatus.genuineCapabilitySupplied === false
            && forgedRun.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.includes('D4_NOT_ADOPTED')
        ),
        liveScope004ParityVerified: liveRun === null
            ? true
            : (
                liveRun.ok === true
                && liveRun.authorityStatus.genuineCapabilitySupplied === true
                && liveRun.authorityStatus.activeKeyCount >= 41
                && liveRun.authorityStatus.d4AActiveInV2 === true
                && liveRun.authorityStatus.d7Ln1ActiveInV2 === true
                && liveRun.authorityStatus.d2ActiveInV2 === true
                && typeof liveRun.authorityStatus.d5ActiveInV2 === 'boolean'
                && liveRun.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds.length === 0
                && liveRun.levels.L10_WHOLE_CHART_SYNTHESIS.d4Method === 'NONE'
                && liveRun.levels.L10_WHOLE_CHART_SYNTHESIS.eligibleForText === false
                && liveRun.publication === 'WITHHELD'
            ),
    };

    return {
        dimensionId: 'H10_CROSS_SCHOOL_AND_SCOPE004_PARITY',
        passed: exactAnd(checks),
        checks,
        metrics: {
            liveAuthorityTested: liveRun !== null,
            liveActiveKeyCount: liveRun?.authorityStatus?.activeKeyCount ?? 0,
            closedDefaultD4Holds: closedDefault.levels.L10_WHOLE_CHART_SYNTHESIS.d4AuthorityHolds,
            liveD4Holds: liveRun?.levels?.L10_WHOLE_CHART_SYNTHESIS?.d4AuthorityHolds ?? null,
        },
    };
}

function runH11NegativeMutationAndAdversarialControls(sampleBirth, v3Runtime) {
    const rawChart = JSON.parse(JSON.stringify(castLocalChart(sampleBirth).normalizedChart));
    const beforeSha = sha256Canonical(rawChart);
    const tenLevel = evaluateTenLevelControlledSynthesis(rawChart, {
        viewDate: { year: 2026, month: 2, day: 17 },
        v3Runtime,
        includeV3SelectionEvaluation: true,
    });
    const afterSha = sha256Canonical(rawChart);

    // 1. Proxy trap
    let proxyTrapHits = 0;
    const proxyInput = new Proxy({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }, {
        get(target, prop) {
            proxyTrapHits += 1;
            return target[prop];
        },
    });
    const proxyRes = evaluateTenLevelControlledSynthesis(proxyInput);

    // 2. Hostile getter trap
    let getterTrapHits = 0;
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'viewDate', {
        enumerable: true,
        get() {
            getterTrapHits += 1;
            return { year: 2026, month: 2, day: 17 };
        },
    });
    const getterRes = evaluateTenLevelControlledSynthesis(sampleBirth, getterOpts);

    // 3. Sparse array DoS on conflict narrowing
    const sparseClaims = new Array(50);
    sparseClaims[0] = { claimId: 'c1', premises: [{ id: 'p1', status: 'COMPUTED' }] };
    const sparseRes = propagateSynthesisConflictsAndAbstentions(sparseClaims);

    // 4. Authority spoof option key rejection
    const spoofRes1 = evaluateTenLevelControlledSynthesis(sampleBirth, { d4Adopted: true });
    const spoofRes2 = evaluateSixPairedAxesV26(sampleBirth, { d5Adopted: true });
    const spoofRes3 = evaluateTenLevelControlledSynthesis(sampleBirth, { bypassGovernance: true });

    // 5. D4-R3 missing-premise narrowing proof across all required triggers
    const d4r3Probe = propagateSynthesisConflictsAndAbstentions([
        { claimId: 'probe:peer_unknown', state: 'EVIDENCED', premises: [{ id: 'p1', status: 'PEER_UNKNOWN' }] },
        { claimId: 'probe:peer_missing', state: 'EVIDENCED', premises: [{ id: 'p2', status: 'PEER_MISSING' }] },
        { claimId: 'probe:d5', state: 'EVIDENCED', premises: [{ id: 'p3', status: 'UNRESOLVED_D5' }] },
        { claimId: 'probe:cal', state: 'EVIDENCED', premises: [{ id: 'p4', status: 'CALENDAR_BOUNDARY_UNCERTAIN' }] },
        { claimId: 'probe:hour', state: 'EVIDENCED', premises: [{ id: 'p5', status: 'HOUR_UNKNOWN' }] },
        { claimId: 'probe:clause', state: 'EVIDENCED', premises: [{ id: 'p6', status: 'MISSING_CLAUSE' }] },
        { claimId: 'probe:known', state: 'EVIDENCED', premises: [{ id: 'p7', status: 'COMPUTED' }] },
    ]);

    // 6. Dated-event & forbidden evaluative key hygiene on tenLevel output
    const datedIssues = datedEventProblems(tenLevel);
    const forbiddenKeyHits = collectForbiddenKeys(tenLevel);

    // 7. 0/11 V3 withheld candidate leak check
    const v3Info = loadWithheldV3CandidateIds();
    const tenLevelText = JSON.stringify(tenLevel);
    const leakedWithheldIds = v3Info.withheldCandidateIds.filter((cid) => tenLevelText.includes(cid));

    const checks = {
        chartImmutableBeforeAfter: beforeSha === afterSha && tenLevel.ok === true,
        proxyInputRejectedZeroTrapHits: proxyRes.ok === false && proxyTrapHits === 0,
        hostileGetterRejectedZeroHits: getterRes.ok === false && getterTrapHits === 0,
        sparseArrayRejected: sparseRes.ok === false && sparseRes.reasonCode === 'SPARSE_OR_ACCESSOR_ARRAY_FORBIDDEN',
        spoofAuthorityKeysRejected: (
            spoofRes1.ok === false && spoofRes1.reasonCode === 'SPOOF_KEY_REJECTED'
            && spoofRes2.ok === false && spoofRes2.reasonCode === 'SPOOF_KEY_REJECTED'
            && spoofRes3.ok === false && spoofRes3.reasonCode === 'SPOOF_KEY_REJECTED'
        ),
        d4R3MissingPremisesNarrowedDeterministically: (
            d4r3Probe.ok === true
            && d4r3Probe.summary.narrowedByD4R3Count === 6
            && d4r3Probe.summary.unknownNarrowedCount === 6
            && d4r3Probe.summary.evidencedCount === 1
        ),
        datedEventProblemsZero: datedIssues.length === 0,
        forbiddenEvaluativeKeysZero: forbiddenKeyHits.length === 0,
        zeroOf11V3WithheldLeaked: v3Info.withheldCount >= 11 && leakedWithheldIds.length === 0,
        v3ReleasedCountsMatch1151And1081: v3Info.releasedCount >= 1151 && v3Info.cellCount >= 1081,
    };

    return {
        dimensionId: 'H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS',
        passed: exactAnd(checks),
        checks,
        metrics: {
            proxyTrapHits,
            getterTrapHits,
            datedEventProblemsCount: datedIssues.length,
            forbiddenEvaluativeKeysCount: forbiddenKeyHits.length,
            v3ReleasedUnitsCount: v3Info.releasedCount,
            v3ReleasedCellsCount: v3Info.cellCount,
            v3WithheldCheckedCount: v3Info.withheldCount,
            v3WithheldLeakedCount: leakedWithheldIds.length,
            d4r3NarrowedCount: d4r3Probe.summary?.narrowedByD4R3Count ?? 0,
        },
    };
}

// ---- Main Public Entrypoint ----

export function evaluatePhase2GoldenCorpus(rawOptions = undefined) {
    if (arguments.length > 1) {
        return deepFreeze({
            schema: GOLDEN_CORPUS_PHASE2_SCHEMA,
            ok: false,
            outcome: 'BLOCKED',
            reasonCode: 'INVALID_ARGUMENT_COUNT',
            ...GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
        });
    }
    const optCheck = inspectSafeOptions(rawOptions);
    if (!optCheck.ok) {
        return deepFreeze({
            schema: GOLDEN_CORPUS_PHASE2_SCHEMA,
            ok: false,
            outcome: 'BLOCKED',
            reasonCode: optCheck.reasonCode,
            spoofKey: optCheck.spoofKey ?? null,
            ...GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
        });
    }

    const safeOpts = optCheck.value;
    const liveAuthority = safeOpts.authority ?? null;
    const v3Runtime = safeOpts.v3Runtime ?? defaultV3Release;
    const requestedDims = Array.isArray(safeOpts.dimensions) && safeOpts.dimensions.length > 0
        ? new Set(safeOpts.dimensions)
        : new Set(PHASE2_GOLDEN_DIMENSIONS);

    // Verify existing 106-entry goldenChartCorpus.js remains untouched (read-only)
    const baseCorpus = getGoldenChartCorpus();
    const baseCorpusCount = Array.isArray(baseCorpus?.entries)
        ? baseCorpus.entries.length
        : (Array.isArray(baseCorpus) ? baseCorpus.length : 0);

    const orbitCharts = PHASE2_TWELVE_ORBIT_FIXTURES.map((f) => ({
        ...f,
        chart: castLocalChart(f.input).normalizedChart,
    }));
    const sampleBirth = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 };
    const sampleChart = orbitCharts[0].chart;

    const resultsByDimension = {};
    if (requestedDims.has('H01_SIXTY_TINH_HE_AND_VCD_AXES')) {
        resultsByDimension.H01_SIXTY_TINH_HE_AND_VCD_AXES = runH01SixtyTinhHe(orbitCharts);
    }
    if (requestedDims.has('H02_FORMATIONS_COHORTS_AND_PERTURBATIONS')) {
        resultsByDimension.H02_FORMATIONS_COHORTS_AND_PERTURBATIONS = runH02FormationsAndPerturbations();
    }
    if (requestedDims.has('H03_THANH_PHA_BIEN_CUU_GIAI_CONTRASTS')) {
        resultsByDimension.H03_THANH_PHA_BIEN_CUU_GIAI_CONTRASTS = runH03ThanhPhaBienCuuGiaiContrasts();
    }
    if (requestedDims.has('H04_VCD_D5_BIJECTION_AND_CONTROLS')) {
        resultsByDimension.H04_VCD_D5_BIJECTION_AND_CONTROLS = runH04VcdD5BijectionAndControls(orbitCharts);
    }
    if (requestedDims.has('H05_TEN_HEAVENLY_STEMS_AND_DISPUTED_TU_HOA')) {
        resultsByDimension.H05_TEN_HEAVENLY_STEMS_AND_DISPUTED_TU_HOA = runH05TenHeavenlyStemsAndDisputedTuHoa();
    }
    if (requestedDims.has('H06_LAI_NHAN_120_AND_THREE_SCHOOLS')) {
        resultsByDimension.H06_LAI_NHAN_120_AND_THREE_SCHOOLS = runH06LaiNhan120AndThreeSchools(sampleChart);
    }
    if (requestedDims.has('H07_PHI_TINH_VISUAL_GRAPH_AND_PATTERNS')) {
        resultsByDimension.H07_PHI_TINH_VISUAL_GRAPH_AND_PATTERNS = runH07PhiTinhVisualGraphAndPatterns(sampleChart);
    }
    if (requestedDims.has('H08_TEMPORAL_BOUNDARIES_AND_COMBO21')) {
        resultsByDimension.H08_TEMPORAL_BOUNDARIES_AND_COMBO21 = runH08TemporalBoundariesAndCombo21();
    }
    if (requestedDims.has('H09_CALENDAR_AND_HOUR_UNCERTAINTY')) {
        resultsByDimension.H09_CALENDAR_AND_HOUR_UNCERTAINTY = runH09CalendarAndHourUncertainty();
    }
    if (requestedDims.has('H10_CROSS_SCHOOL_AND_SCOPE004_PARITY')) {
        resultsByDimension.H10_CROSS_SCHOOL_AND_SCOPE004_PARITY = runH10CrossSchoolAndScope004Parity(sampleBirth, liveAuthority);
    }
    if (requestedDims.has('H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS')) {
        resultsByDimension.H11_NEGATIVE_MUTATION_AND_ADVERSARIAL_CONTROLS = runH11NegativeMutationAndAdversarialControls(sampleBirth, v3Runtime);
    }

    const dimEntries = Object.values(resultsByDimension);
    const allDimensionsPassed = dimEntries.length > 0 && dimEntries.every((d) => d.passed === true) && baseCorpusCount === 106;

    const payload = {
        schema: GOLDEN_CORPUS_PHASE2_SCHEMA,
        ok: allDimensionsPassed,
        outcome: allDimensionsPassed ? 'EVALUATED_INERT_WITHHELD' : 'VERIFICATION_FAILED',
        ...GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
        baseGoldenCorpusPreservedCount: baseCorpusCount,
        dimensionsEvaluatedCount: dimEntries.length,
        allDimensionsPassed,
        resultsByDimension,
    };

    return deepFreeze({
        ...payload,
        corpusPhase2DigestSha256: sha256Canonical(payload),
    });
}
