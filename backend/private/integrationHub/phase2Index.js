// Private, inert Phase 2 (Wave 26 PRs 1-5) Additive Integration Hub Barrel & Opt-In Pipeline Wrappers.
// Keeps integrationHub/index.js (1720L), wholeChartPipeline.js (3664L), and m6EvidenceBridge.js (3305L)
// byte-identical to their Wave 25 pinned line counts (zero-cascade isolation) while providing a unified
// Phase 2 barrel and strictly opt-in default-off wrappers (`includePhase2Synthesis: false`).
//
// Zero public HTTP exposure; zero runtime wiring; publication strictly WITHHELD; editorialRelease WITHHELD;
// interpretationAllowed strictly false; scoring strictly NONE; netting strictly false; winner null.

import { types } from 'node:util';
import { createHash } from 'node:crypto';

import {
    evaluateWholeChartPipeline,
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
} from './index.js';

import {
    MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
    SIX_PAIRED_AXES_V26_SCHEMA,
    D4_CONFLICT_NARROWING_V26_SCHEMA,
    MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
    TEN_SYNTHESIS_LEVEL_IDS,
    D4_UNKNOWN_PREMISE_TRIGGERS,
    WAVE24_1001_DISCREPANCY_RESOLUTIONS,
    evaluateTenLevelControlledSynthesis,
    evaluateSixPairedAxesV26,
    propagateSynthesisConflictsAndAbstentions,
} from './multiLevelSynthesisV26.js';

import {
    GOLDEN_CORPUS_PHASE2_SCHEMA,
    GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
    PHASE2_GOLDEN_DIMENSIONS,
    PHASE2_TWELVE_ORBIT_FIXTURES,
    evaluatePhase2GoldenCorpus,
} from './goldenChartCorpusPhase2.js';

export const PHASE2_INTEGRATION_BARREL_SCHEMA = 'b3.private.integration-hub-phase2-barrel/1';

export const PHASE2_INTEGRATION_GOVERNANCE_LOCKS = Object.freeze({
    schema: PHASE2_INTEGRATION_BARREL_SCHEMA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    zeroCascadePreservesWave25PinnedLineCounts: true,
});

// ---- Phase 2 PR 1 (Phases A + C): Trung Chau 60 Semantics, Palace Applicability & VCD D-5 ----
export {
    SIXTY_SYSTEMS_SEMANTICS_SCHEMA,
    SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
    SIXTY_SYSTEMS_SEMANTIC_CATALOG,
    evaluateSixtySystemSemanticsOnPalace,
    evaluateAll12PalacesSixtySemantics,
    reconcile60TinhHeVs63Formations,
} from '../trungChau60/sixtySystemsSemanticsEngine.js';

export {
    PALACE_APPLICABILITY_SCHEMA,
    PALACE_APPLICABILITY_GOVERNANCE_LOCKS,
    PRIORITIZED_PALACES,
    PALACE_APPLICABILITY_PROFILES,
    evaluatePalaceSpecificTinhHeApplicability,
    summarizeTinhHeCoverageMatrix,
} from '../trungChau60/palaceApplicability60.js';

export {
    D5_SHARED_PREDICATE_SCHEMA,
    D5_SHARED_PREDICATE_GOVERNANCE_LOCKS,
    D5_BIJECTION_PROOF_RLITERAL_ZERO_REACHABLE,
    D5_SHARED_PREDICATE_CONTRACT_SPEC,
    evaluateD5SharedPredicate,
    evaluateD5All12PalacesBijectionAudit,
    verifyD5NegativeControls,
} from '../trungChau60/d5SharedPredicateSpec.js';

// ---- Phase 2 PR 2 (Phase B): 63-Entry Formation Lifecycle & Declarative AST Phase Catalog ----
export {
    CANONICAL_LIFECYCLE_SCHEMA,
    CATALOG_63_LIFECYCLE_SCHEMA,
    CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    CATALOG_LIFECYCLE_CLASSIFICATIONS,
    SOURCE_TAXONOMY_IDS,
    TAXONOMY_UNIFICATION_MAP,
    computeCanonicalLifecycleState,
    adaptLegacyTaxonomyState,
    reconcile63FormationCatalogLifecycle,
} from '../formationsV3Ext/canonicalLifecycleEngine.js';

export {
    DECLARATIVE_PHASE_CATALOG_SCHEMA,
    DECLARATIVE_PHASE_CATALOG,
    getDeclarativePhaseSpec,
    evaluateFormationLifecycleDeclarative,
    evaluateAllDeclarativeLifecycles,
} from '../formationsV3Ext/declarativePhaseCatalog.js';

// ---- Phase 2 PR 3 (Phases D + E): Tu Hoa Semantic Catalog, Visualizable Phi Tinh & 3-School Lai Nhan ----
export {
    TU_HOA_SEMANTIC_CATALOG_SCHEMA,
    TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
    TU_HOA_CARRIER_SEMANTIC_CATALOG,
    reconcileCrossSchool400Matrix,
    evaluateChartTuHoaSemantics,
} from '../phiTinh/tuHoaSemanticCatalog.js';

export {
    PHI_TINH_VISUAL_GRAPH_SCHEMA,
    PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
    buildVisualizablePhiTinhGraph,
    detectLocChuyenKy,
    detectPhapTuong,
    detectXuyenLien,
    evaluateCompletePhiTinhPatterns,
} from '../phiTinh/phiTinhVisualGraphAndPatterns.js';

export {
    LAI_NHAN_THREE_SCHOOL_SCHEMA,
    LAI_NHAN_120_CORPUS_SCHEMA,
    LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
    THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
    compareLaiNhanAcrossThreeSchools,
    buildCommitted120LaiNhanReferenceCorpus,
} from '../phiTinh/laiNhanThreeSchoolComparator.js';

// ---- Phase 2 PR 4 (Phase F): Multi-Plate Temporal Overlay & Temporal Formation Dynamics ----
export {
    TEMPORAL_MULTIPLATE_SCHEMA,
    TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    evaluateHourAndCalendarUncertaintyDegradation,
    evaluateNatalVsTemporalContradictions,
    evaluateMultiPlateTemporalOverlay,
} from '../phiTinh/temporalMultiPlateOverlay.js';

export {
    TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
    TEMPORAL_FORMATION_INTERACTION_STATES,
    TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS,
    FORMATION_VALENCE_MAP_V3,
    FORMATION_VALENCE_MAP_W12,
    FORMATION_VALENCE_MAP_W16,
    resolveFormationValence,
    evaluateTemporalFormationDynamics,
} from '../trungChau60/temporalFormationDynamics.js';

// ---- Phase 2 PR 5 (Phases G + H): 10-Level Controlled Synthesis & Phase 2 Golden Corpus ----
export {
    MULTI_LEVEL_SYNTHESIS_V26_SCHEMA,
    SIX_PAIRED_AXES_V26_SCHEMA,
    D4_CONFLICT_NARROWING_V26_SCHEMA,
    MULTI_LEVEL_SYNTHESIS_V26_GOVERNANCE_LOCKS,
    TEN_SYNTHESIS_LEVEL_IDS,
    D4_UNKNOWN_PREMISE_TRIGGERS,
    WAVE24_1001_DISCREPANCY_RESOLUTIONS,
    evaluateTenLevelControlledSynthesis,
    evaluateSixPairedAxesV26,
    propagateSynthesisConflictsAndAbstentions,
    GOLDEN_CORPUS_PHASE2_SCHEMA,
    GOLDEN_CORPUS_PHASE2_GOVERNANCE_LOCKS,
    PHASE2_GOLDEN_DIMENSIONS,
    PHASE2_TWELVE_ORBIT_FIXTURES,
    evaluatePhase2GoldenCorpus,
};

// ---- Pure Helpers for Strictly Opt-In Default-Off Wrappers ----

const FORBIDDEN_PROTO_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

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

function extractOptInFlag(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, includePhase2Synthesis: false, forwardedOptions: undefined };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const proto = Object.getPrototypeOf(rawOptions);
    if (proto !== Object.prototype && proto !== null) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (Object.getOwnPropertySymbols(rawOptions).length > 0) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    const ownKeys = Object.getOwnPropertyNames(rawOptions);
    if (ownKeys.length > 64) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    let includePhase2Synthesis = false;
    const forwarded = {};
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        if (FORBIDDEN_PROTO_KEYS.has(k)) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS' };
        }
        if (k === 'includePhase2Synthesis') {
            if (desc.value !== undefined && typeof desc.value !== 'boolean') {
                return { ok: false, reasonCode: 'INVALID_OPTIONS' };
            }
            includePhase2Synthesis = desc.value === true;
            continue;
        }
        forwarded[k] = desc.value;
    }
    return {
        ok: true,
        includePhase2Synthesis,
        forwardedOptions: Object.keys(forwarded).length > 0 ? forwarded : undefined,
    };
}

/**
 * Strictly opt-in wrapper over evaluateWholeChartPipeline:
 * - Default-off (`includePhase2Synthesis` omitted or `false`) returns the EXACT bit-identical
 *   frozen output of evaluateWholeChartPipeline without touching wholeChartPipeline.js.
 * - Non-boolean `includePhase2Synthesis` fails closed with `reasonCode: 'INVALID_OPTIONS'`.
 * - Opt-in `includePhase2Synthesis: true` attaches `phase2MultiLevelSynthesis` inside `layers.layer4`.
 */
function unwrapPipelineInputForSynthesis(rawInput) {
    if (rawInput === null || typeof rawInput !== 'object' || Array.isArray(rawInput) || types.isProxy(rawInput)) {
        return rawInput;
    }
    const normDesc = Object.getOwnPropertyDescriptor(rawInput, 'normalizedChart');
    if (normDesc && Object.hasOwn(normDesc, 'value') && normDesc.get === undefined && normDesc.set === undefined && normDesc.value && typeof normDesc.value === 'object') {
        return normDesc.value;
    }
    const birthDesc = Object.getOwnPropertyDescriptor(rawInput, 'birthInput');
    if (birthDesc && Object.hasOwn(birthDesc, 'value') && birthDesc.get === undefined && birthDesc.set === undefined && birthDesc.value && typeof birthDesc.value === 'object') {
        return birthDesc.value;
    }
    return rawInput;
}

export function evaluateWholeChartPipelineWithPhase2(chartOrBirth, rawOptions = undefined) {
    const ext = extractOptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? evaluateWholeChartPipeline(chartOrBirth)
        : evaluateWholeChartPipeline(chartOrBirth, ext.forwardedOptions);
    if (!ext.includePhase2Synthesis || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.viewDate !== undefined) synOpts.viewDate = ext.forwardedOptions.viewDate;
    const authCap = ext.forwardedOptions?.authorityCapability ?? ext.forwardedOptions?.authority ?? ext.forwardedOptions?.capability;
    if (authCap !== undefined) synOpts.authority = authCap;
    if (ext.forwardedOptions?.v3Runtime !== undefined) synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    const unwrappedTarget = unwrapPipelineInputForSynthesis(chartOrBirth);
    const phase2MultiLevelSynthesis = evaluateTenLevelControlledSynthesis(unwrappedTarget, synOpts);

    const layer4 = deepFreeze({
        ...base.layers.layer4,
        phase2MultiLevelSynthesis,
    });
    const layers = Object.freeze({
        ...base.layers,
        layer4,
    });
    return deepFreeze({
        ...base,
        ok: Boolean(base.ok && phase2MultiLevelSynthesis.ok),
        layers,
        phase2SynthesisDigestSha256: phase2MultiLevelSynthesis.synthesisV26DigestSha256 ?? null,
    });
}

/**
 * Strictly opt-in wrapper over buildM6EvidenceBridgeSync:
 * - Default-off (`includePhase2Synthesis` omitted or `false`) returns the EXACT bit-identical
 *   frozen output of buildM6EvidenceBridgeSync without touching m6EvidenceBridge.js.
 * - Opt-in `includePhase2Synthesis: true` attaches `phase2MultiLevelSynthesis` strictly inside
 *   `experimentalStructuralEnvelope`, preserving `verifyM6EnvelopeIsolation().isolated === true`.
 */
export function buildM6EvidenceBridgeWithPhase2(birthInput, rawOptions = undefined) {
    const ext = extractOptInFlag(rawOptions);
    if (!ext.ok) {
        return deepFreeze({
            ok: false,
            reasonCode: ext.reasonCode,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    const base = ext.forwardedOptions === undefined
        ? buildM6EvidenceBridgeSync(birthInput)
        : buildM6EvidenceBridgeSync(birthInput, ext.forwardedOptions);
    if (!ext.includePhase2Synthesis || !base?.ok) {
        return base;
    }
    const synOpts = {};
    if (ext.forwardedOptions?.multiPlateObservation?.viewDate !== undefined) {
        synOpts.viewDate = ext.forwardedOptions.multiPlateObservation.viewDate;
    }
    if (ext.forwardedOptions?.v3Runtime !== undefined) {
        synOpts.v3Runtime = ext.forwardedOptions.v3Runtime;
    }
    const synRes = evaluateTenLevelControlledSynthesis(birthInput, synOpts);
    const phase2MultiLevelSynthesis = {
        schema: synRes.schema,
        ok: synRes.ok,
        outcome: synRes.outcome,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        promotedToApprovedClaim: false,
        concatenationWithReleasedProse: 'FORBIDDEN',
        netting: false,
        winner: null,
        winnerProfileId: null,
        levelOrder: synRes.levelOrder,
        synthesisV26DigestSha256: synRes.synthesisV26DigestSha256,
        wholeChartSummary: synRes.levels?.L10_WHOLE_CHART_SYNTHESIS ?? null,
    };
    const { envelopeDigest: _oldDigest, ...expRest } = base.experimentalStructuralEnvelope;
    const nextExpCore = {
        ...expRest,
        phase2MultiLevelSynthesis,
    };
    const experimentalStructuralEnvelope = deepFreeze({
        ...nextExpCore,
        envelopeDigest: sha256Canonical(nextExpCore),
    });
    const combined = deepFreeze({
        ...base,
        ok: Boolean(base.ok && synRes.ok),
        experimentalStructuralEnvelope,
    });
    const iso = verifyM6EnvelopeIsolation(combined);
    if (!iso.isolated) {
        return deepFreeze({
            ok: false,
            reasonCode: 'ENVELOPE_ISOLATION_BREACH',
            violations: iso.violations,
            ...PHASE2_INTEGRATION_GOVERNANCE_LOCKS,
        });
    }
    return combined;
}
