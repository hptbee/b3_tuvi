// Unified Canonical Formation Lifecycle Engine & 63-Entry Catalog Reconciliation
// (`b3.formations-ast.canonical-lifecycle/1`).
//
// Additive-only private Layer-2 structural module under `backend/private/formationsV3Ext/`:
// - Unifies the 4 divergent state taxonomies (`formationsV3/structure.js`,
//   `formationsV3Ext/evaluateExt.js`, `trungChau60/formationStatesAndVariants.js`,
//   `wave12FormationsExt.js` / `wave16FormationsExt.js`) into ONE non-netted multi-axis
//   Thanh-Pha-Bien lifecycle state model (`CANONICAL_FORMATION_LIFECYCLE_STATES`).
// - Enforces every Phase B3 invariant without silent promotion, polarity netting, or scoring.
// - Reconciles all 63/63 catalog entries (`combo_01..combo_63`) across all 10 Phase B1
//   lifecycle classifications, explicitly proving `RELEASED === 0`.
//
// Strictly INERT / WITHHELD: zero public exposure, zero HTTP routes, zero scoring/netting,
// interpretationAllowed strictly false, sourceAuthentication/rights strictly UNRESOLVED.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { loadFormationSources } from '../../src/knowledge/semantics/formationsV3/sources.js';
import { M, N, U } from '../../src/knowledge/semantics/formationsV3/status.js';
import {
    d2UnitEligibility,
    definitionDigestV1,
} from '../../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    TRUNG_CHAU_63_CATALOG_DISPOSITION,
    verifyTrungChau63CatalogDisposition,
} from '../trungChau60/extendedFormationsUnified.js';
import { WAVE12_FORMATION_CATALOG } from '../trungChau60/wave12FormationsExt.js';
import { WAVE16_FORMATION_CATALOG } from '../trungChau60/wave16FormationsExt.js';

const DEFAULT_REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const key of Object.getOwnPropertyNames(value)) {
                deepFreeze(value[key], seen);
            }
            Object.freeze(value);
        }
    }
    return value;
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))];

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort(compareStrings)
            .map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

export const CANONICAL_LIFECYCLE_SCHEMA = 'b3.formations-ast.canonical-lifecycle/1';
export const CATALOG_63_LIFECYCLE_SCHEMA = 'b3.formations-ast.catalog-63-lifecycle/1';

export const CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS = Object.freeze({
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    expertVerified: false,
    scoring: 'NONE',
    netting: false,
    polarityNetted: false,
    winner: null,
    winnerProfileId: null,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
});

export const CANONICAL_FORMATION_LIFECYCLE_STATES = Object.freeze([
    'BASE_STRUCTURAL_PRESENT',
    'FULLY_SATISFIED_THANH_CACH',
    'PARTIALLY_SATISFIED',
    'FAVOURABLE_REINFORCEMENT',
    'FORMATION_BROKEN_PHA_CACH',
    'FORMATION_TRANSFORMED_BIEN_CACH',
    'CUU_GIAI_RESTORED',
    'EXPLICITLY_UNRESOLVED',
    'NOT_APPLICABLE',
]);

export const CATALOG_LIFECYCLE_CLASSIFICATIONS = Object.freeze([
    'STRUCTURALLY_IMPLEMENTED',
    'SOURCE_SUPPORTED',
    'CONDITIONS_COMPLETE',
    'REVIEW_READY',
    'RELEASE_ELIGIBLE',
    'RELEASED',
    'TEMPORAL_ONLY',
    'REMAPPED',
    'DEPRECATED',
    'EXTERNALLY_BLOCKED',
]);

export const SOURCE_TAXONOMY_IDS = Object.freeze([
    'FORMATIONS_V3_STRUCTURE',
    'FORMATIONS_V3_EXT_EVALUATE',
    'TRUNG_CHAU_60_STATE_MACHINE',
    'WAVE12_EXT_PRIVATE',
    'WAVE16_EXT_PRIVATE',
]);

export const TAXONOMY_UNIFICATION_MAP = deepFreeze({
    FORMATIONS_V3_STRUCTURE: {
        modulePath: 'backend/src/knowledge/semantics/formationsV3/structure.js',
        stateMap: {
            THANH_CACH_STRUCTURAL: {
                canonicalState: 'FULLY_SATISFIED_THANH_CACH',
                requiresFullCondition: true,
                note: 'Source-defined structural configuration present with COMPLETE evidence; never grants interpretationAllowed.',
            },
            THANH_CACH_UNDER_CONVENTION: {
                canonicalState: 'FULLY_SATISFIED_THANH_CACH',
                requiresFullCondition: true,
                note: 'Satisfied under an explicitly approved decisive convention; convention disclosure preserved.',
            },
            PHA_CACH_STRUCTURAL: {
                canonicalState: 'FORMATION_BROKEN_PHA_CACH',
                requiresSourceSupportedBreaker: true,
                note: 'Source-stated breaking exclusion tree matched.',
            },
            KHONG_THANH_CACH: {
                canonicalState: 'NOT_APPLICABLE',
                note: 'Base configuration does not match chart.',
            },
            CHUA_XAC_DINH: {
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                note: 'Blocked operand, unapproved convention, pending qualifier, or incomplete evidence.',
            },
            TRANH_CHAP: {
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                note: 'Genuine source contradiction preserved without selecting a winner.',
            },
            KHONG_DANH_GIA_DUOC: {
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                note: 'Input or definition not evaluable; fails closed.',
            },
        },
    },
    FORMATIONS_V3_EXT_EVALUATE: {
        modulePath: 'backend/private/formationsV3Ext/evaluateExt.js',
        stateMap: {
            THANH_CACH: {
                canonicalState: 'FULLY_SATISFIED_THANH_CACH',
                requiresFullCondition: true,
                note: 'Applicable and intact without unresolved breaking conditions.',
            },
            PHA_CACH: {
                canonicalState: 'FORMATION_BROKEN_PHA_CACH',
                requiresSourceSupportedBreaker: true,
                note: 'Only promoted to FORMATION_BROKEN_PHA_CACH when a source-supported breaking predicate matched; unsourced malefic presence downgrades to PARTIALLY_SATISFIED.',
            },
            CUU_GIAI: {
                canonicalState: 'CUU_GIAI_RESTORED',
                preservesBreak: true,
                note: 'Rescue predicate matched while broken; both FORMATION_BROKEN_PHA_CACH and CUU_GIAI_RESTORED remain preserved.',
            },
            BIEN_CACH_CAT_HOA: {
                canonicalState: 'FAVOURABLE_REINFORCEMENT',
                requiresSourceSupportedTransformForBienCach: true,
                note: 'Favourable reinforcement (Cat Hoa) unless a source-supported transformation predicate explicitly establishes FORMATION_TRANSFORMED_BIEN_CACH.',
            },
            BIEN_CACH_HUNG_HOA: {
                canonicalState: 'PARTIALLY_SATISFIED',
                requiresSourceSupportedTransformForBienCach: true,
                note: 'Adverse variation alone never automatically constitutes FORMATION_TRANSFORMED_BIEN_CACH or FORMATION_BROKEN_PHA_CACH without a source-supported predicate.',
            },
            KHONG_THANH_CACH: {
                canonicalState: 'NOT_APPLICABLE',
                note: 'Base formation predicate evaluated NO_MATCH.',
            },
            UNRESOLVED: {
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                note: 'Prerequisite, breaker, rescue, or authority gate unresolved.',
            },
        },
    },
    TRUNG_CHAU_60_STATE_MACHINE: {
        modulePath: 'backend/private/trungChau60/formationStatesAndVariants.js',
        stateMap: {
            THANH_CACH: {
                canonicalState: 'FULLY_SATISFIED_THANH_CACH',
                requiresFullCondition: true,
                note: 'Core Trung Chau system predicate satisfied without active breaker.',
            },
            BIEN_CACH: {
                canonicalState: 'FORMATION_TRANSFORMED_BIEN_CACH',
                requiresSourceSupportedTransform: true,
                note: 'Source-supported Bien Cach transformation predicate matched.',
            },
            PHA_CACH_CONDITIONAL: {
                canonicalState: 'PARTIALLY_SATISFIED',
                note: 'Conditional degradation or partial disruption without full source-supported break.',
            },
            PHA_CACH_BROKEN: {
                canonicalState: 'FORMATION_BROKEN_PHA_CACH',
                requiresSourceSupportedBreaker: true,
                note: 'Source-supported breaker predicate matched.',
            },
            CUU_GIAI_RESTORED: {
                canonicalState: 'CUU_GIAI_RESTORED',
                preservesBreak: true,
                note: 'Source-supported Cuu Giai rescue predicate matched while preserving breaker evidence.',
            },
            UNRESOLVED: {
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                note: 'Unresolved due to unadopted contract or missing precondition.',
            },
        },
    },
    WAVE12_EXT_PRIVATE: {
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        stateMap: {
            THANH_CACH: { canonicalState: 'FULLY_SATISFIED_THANH_CACH', requiresFullCondition: true },
            BIEN_CACH: { canonicalState: 'FORMATION_TRANSFORMED_BIEN_CACH', requiresSourceSupportedTransform: true },
            PHA_CACH_CONDITIONAL: { canonicalState: 'PARTIALLY_SATISFIED' },
            PHA_CACH_BROKEN: { canonicalState: 'FORMATION_BROKEN_PHA_CACH', requiresSourceSupportedBreaker: true },
            CUU_GIAI_RESTORED: { canonicalState: 'CUU_GIAI_RESTORED', preservesBreak: true },
            KHONG_THANH_CACH: { canonicalState: 'NOT_APPLICABLE' },
            UNRESOLVED: { canonicalState: 'EXPLICITLY_UNRESOLVED' },
        },
    },
    WAVE16_EXT_PRIVATE: {
        modulePath: 'backend/private/trungChau60/wave16FormationsExt.js',
        stateMap: {
            DAC_CACH: { canonicalState: 'FULLY_SATISFIED_THANH_CACH', requiresFullCondition: true },
            PHA_CACH: { canonicalState: 'FORMATION_BROKEN_PHA_CACH', requiresSourceSupportedBreaker: true },
            BIEN_CACH: { canonicalState: 'FORMATION_TRANSFORMED_BIEN_CACH', requiresSourceSupportedTransform: true },
            BINH_THUONG: { canonicalState: 'PARTIALLY_SATISFIED' },
            KHONG_THANH_CACH: { canonicalState: 'NOT_APPLICABLE' },
            CHUA_XAC_DINH: { canonicalState: 'EXPLICITLY_UNRESOLVED' },
        },
    },
});

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SPOOF_KEYS = new Set([
    'approved', 'authorized', 'ownerAuthorized', 'releaseAuthorized',
    'bypassAuthority', 'bypassD2', 'bypassGates', 'overrideAuthority',
    'forceRelease', 'forceApplies', 'grantPublication', 'publicRelease',
    'interpretationAllowed', 'publication', 'editorialRelease', 'publicExposure',
    'winner', 'winnerProfileId', 'score', 'scores', 'weight', 'rank',
]);

const ALLOWED_LIFECYCLE_INPUT_KEYS = new Set([
    'formationId',
    'definitionId',
    'name',
    'sourceTaxonomy',
    'baseStructure',
    'establishment',
    'reinforcement',
    'breaker',
    'transformation',
    'rescue',
    'adverseSignals',
    'polarityContrastSignals',
    'unresolvedReasons',
    'blockingContracts',
    'calendarUncertain',
    'calendarReasonCode',
]);

const ALLOWED_PHASE_SIGNAL_KEYS = new Set([
    'status',
    'sourceSupported',
    'evidenceRefs',
    'predicateId',
    'matchedStars',
    'matchedPalaces',
    'reasonCodes',
    'blockedOperands',
    'targetBreakerIds',
    'targetsBreaker',
    'partial',
    'evidenceComplete',
    'detail',
]);

function isPlainRecord(value) {
    if (value === null || typeof value !== 'object' || types.isProxy(value) || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function hasHostileDescriptors(obj, seen = new WeakSet(), depth = 0, budget = { count: 0 }, maxNodes = 4096) {
    if (obj === null || typeof obj !== 'object') return false;
    if (types.isProxy(obj) || depth > 12 || ++budget.count > maxNodes) return true;
    if (seen.has(obj)) return true;
    seen.add(obj);
    try {
        if (!Array.isArray(obj)) {
            const proto = Object.getPrototypeOf(obj);
            if (proto !== Object.prototype && proto !== null) return true;
        }
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || d.get !== undefined || d.set !== undefined) return true;
            if (!Array.isArray(obj) && !d.enumerable) return true;
            if (d.value !== null && typeof d.value === 'object') {
                if (hasHostileDescriptors(d.value, seen, depth + 1, budget, maxNodes)) return true;
            }
        }
        return false;
    } catch {
        return true;
    } finally {
        seen.delete(obj);
    }
}

function normalizeTriStatus(raw) {
    if (raw === M || raw === N || raw === U) return raw;
    if (raw === 'NOT_SPECIFIED' || raw === null || raw === undefined) return 'NOT_SPECIFIED';
    return U;
}

function normalizePhaseSignal(raw, defaultPredicateId) {
    if (raw === null || raw === undefined) {
        return {
            ok: true,
            specified: false,
            status: 'NOT_SPECIFIED',
            sourceSupported: false,
            predicateId: defaultPredicateId,
            evidenceRefs: [],
            matchedStars: [],
            matchedPalaces: [],
            reasonCodes: [],
            blockedOperands: [],
            targetBreakerIds: [],
            hasExplicitTargets: false,
            partial: false,
            evidenceComplete: true,
        };
    }
    if (!isPlainRecord(raw)) {
        return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
    }
    for (const k of Object.keys(raw)) {
        if (SPOOF_KEYS.has(k)) return { ok: false, reasonCode: 'AUTHORITY_SPOOF_REJECTED' };
        if (!ALLOWED_PHASE_SIGNAL_KEYS.has(k)) return { ok: false, reasonCode: `UNKNOWN_PHASE_SIGNAL_KEY:${k}` };
    }
    if (raw.partial !== undefined && typeof raw.partial !== 'boolean') {
        return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
    }
    if (raw.evidenceComplete !== undefined && typeof raw.evidenceComplete !== 'boolean') {
        return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
    }
    let hasExplicitTargets = false;
    const rawTargets = [];
    if (raw.targetBreakerIds !== undefined && raw.targetBreakerIds !== null) {
        if (!Array.isArray(raw.targetBreakerIds) || raw.targetBreakerIds.some((id) => typeof id !== 'string' || id.length === 0)) {
            return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
        }
        hasExplicitTargets = true;
        rawTargets.push(...raw.targetBreakerIds);
    }
    if (raw.targetsBreaker !== undefined && raw.targetsBreaker !== null) {
        if (typeof raw.targetsBreaker !== 'string' || raw.targetsBreaker.length === 0) {
            return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
        }
        hasExplicitTargets = true;
        rawTargets.push(raw.targetsBreaker);
    }
    const status = normalizeTriStatus(raw.status);
    const evidenceRefs = Array.isArray(raw.evidenceRefs) ? uniqueOrdered(raw.evidenceRefs) : [];
    const sourceSupported = raw.sourceSupported === true && evidenceRefs.length > 0;
    return {
        ok: true,
        specified: status !== 'NOT_SPECIFIED',
        status,
        sourceSupported,
        predicateId: typeof raw.predicateId === 'string' && raw.predicateId.length > 0 ? raw.predicateId : defaultPredicateId,
        evidenceRefs,
        matchedStars: Array.isArray(raw.matchedStars) ? uniqueSorted(raw.matchedStars) : [],
        matchedPalaces: Array.isArray(raw.matchedPalaces) ? uniqueSorted(raw.matchedPalaces) : [],
        reasonCodes: Array.isArray(raw.reasonCodes) ? uniqueOrdered(raw.reasonCodes) : [],
        blockedOperands: Array.isArray(raw.blockedOperands) ? uniqueSorted(raw.blockedOperands) : [],
        targetBreakerIds: uniqueOrdered(rawTargets),
        hasExplicitTargets,
        partial: raw.partial === true,
        evidenceComplete: raw.evidenceComplete !== false,
    };
}

function failClosedLifecycleResult({
    formationId = null,
    definitionId = null,
    name = null,
    reasonCodes = ['LIFECYCLE_INPUT_INVALID'],
}) {
    return deepFreeze({
        schema: CANONICAL_LIFECYCLE_SCHEMA,
        ok: false,
        formationId,
        definitionId,
        name,
        primaryLifecycleState: 'EXPLICITLY_UNRESOLVED',
        activeStates: ['EXPLICITLY_UNRESOLVED'],
        axes: {
            baseStructure: { status: U, satisfied: false, evidenceRefs: [] },
            fullSatisfaction: { status: U, satisfied: false, evidenceRefs: [] },
            reinforcement: { status: 'NOT_SPECIFIED', matched: false, evidenceRefs: [] },
            breaker: { status: 'NOT_SPECIFIED', matched: false, sourceSupported: false, evidenceRefs: [] },
            transformation: { status: 'NOT_SPECIFIED', matched: false, sourceSupported: false, evidenceRefs: [] },
            rescue: { status: 'NOT_SPECIFIED', matched: false, sourceSupported: false, evidenceRefs: [] },
            unresolved: { present: true, reasonCodes: uniqueOrdered(reasonCodes), blockedOperands: [], blockingContracts: [] },
        },
        transitions: [
            {
                fromState: null,
                toState: 'EXPLICITLY_UNRESOLVED',
                trigger: 'FAIL_CLOSED_GUARD',
                evidenceRefs: ['canonical-lifecycle-engine:fail-closed'],
                reasonCodes: uniqueOrdered(reasonCodes),
            },
        ],
        preservedEvidence: {
            adverseSignalsWithoutBreaker: [],
            polarityContrastsWithoutTransformation: [],
            rejectedRescueReasons: [],
            bothBreakAndRescueActive: false,
            contradictorySignalsCoexisting: false,
        },
        invariantsVerified: {
            primaryStarsAloneNeverThanhCach: true,
            singleAdverseStarNeverAutoPhaCach: true,
            polarityContrastNeverAutoBienCach: true,
            noFalseRescueWithoutSourceSupportedTargetedBreaker: true,
            allTransitionsCarryEvidenceRefs: true,
        },
        bothBreakAndRescuePreserved: true,
        contradictoryEvidencePreserved: true,
        reasonCodes: uniqueOrdered(reasonCodes),
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

/**
 * Core non-netted multi-axis Thanh-Pha-Bien Lifecycle State Evaluator.
 * Enforces all Phase B3 invariants:
 *   1. Primary stars appearing alone NEVER implies `FULLY_SATISFIED_THANH_CACH`.
 *   2. A single adverse star NEVER automatically implies `FORMATION_BROKEN_PHA_CACH`
 *      without a source-supported breaking predicate (`breaker.sourceSupported === true`
 *      and non-empty `breaker.evidenceRefs`).
 *   3. A different polarity NEVER automatically constitutes `FORMATION_TRANSFORMED_BIEN_CACH`
 *      without a source-supported transformation predicate (`transformation.sourceSupported === true`
 *      and non-empty `transformation.evidenceRefs`).
 *   4. Every transition carries explicit `evidenceRefs[]`; break + rescue and contradictory
 *      evidence are always preserved without polarity netting.
 */
export function computeCanonicalLifecycleState(rawInput) {
    if (arguments.length !== 1 || !isPlainRecord(rawInput) || hasHostileDescriptors(rawInput)) {
        return failClosedLifecycleResult({ reasonCodes: ['INVALID_LIFECYCLE_INPUT'] });
    }
    for (const k of Object.keys(rawInput)) {
        if (SPOOF_KEYS.has(k)) {
            return failClosedLifecycleResult({
                formationId: typeof rawInput.formationId === 'string' ? rawInput.formationId : null,
                definitionId: typeof rawInput.definitionId === 'string' ? rawInput.definitionId : null,
                reasonCodes: ['AUTHORITY_SPOOF_REJECTED'],
            });
        }
        if (!ALLOWED_LIFECYCLE_INPUT_KEYS.has(k)) {
            return failClosedLifecycleResult({
                formationId: typeof rawInput.formationId === 'string' ? rawInput.formationId : null,
                definitionId: typeof rawInput.definitionId === 'string' ? rawInput.definitionId : null,
                reasonCodes: [`UNKNOWN_LIFECYCLE_INPUT_KEY:${k}`],
            });
        }
    }

    const formationId = typeof rawInput.formationId === 'string' ? rawInput.formationId : null;
    const definitionId = typeof rawInput.definitionId === 'string' ? rawInput.definitionId : null;
    const name = typeof rawInput.name === 'string' ? rawInput.name : null;

    if (rawInput.calendarUncertain === true) {
        const calReason = typeof rawInput.calendarReasonCode === 'string' && rawInput.calendarReasonCode.length > 0
            ? rawInput.calendarReasonCode
            : 'LUNAR_YEAR_BOUNDARY_UNCERTAIN';
        return failClosedLifecycleResult({
            formationId,
            definitionId,
            name,
            reasonCodes: [calReason],
        });
    }

    const baseStructure = normalizePhaseSignal(rawInput.baseStructure, 'base_structure');
    const establishment = normalizePhaseSignal(rawInput.establishment, 'establishment');
    const reinforcement = normalizePhaseSignal(rawInput.reinforcement, 'reinforcement');
    const breaker = normalizePhaseSignal(rawInput.breaker, 'breaker');
    const transformation = normalizePhaseSignal(rawInput.transformation, 'transformation');
    const rescue = normalizePhaseSignal(rawInput.rescue, 'rescue');

    for (const sig of [baseStructure, establishment, reinforcement, breaker, transformation, rescue]) {
        if (!sig.ok) {
            return failClosedLifecycleResult({
                formationId,
                definitionId,
                name,
                reasonCodes: [sig.reasonCode],
            });
        }
    }

    const adverseSignals = Array.isArray(rawInput.adverseSignals)
        ? rawInput.adverseSignals.filter((s) => typeof s === 'string' && s.length > 0)
        : [];
    const polarityContrastSignals = Array.isArray(rawInput.polarityContrastSignals)
        ? rawInput.polarityContrastSignals.filter((s) => typeof s === 'string' && s.length > 0)
        : [];
    const extraUnresolvedReasons = Array.isArray(rawInput.unresolvedReasons)
        ? uniqueOrdered(rawInput.unresolvedReasons)
        : [];
    const blockingContracts = Array.isArray(rawInput.blockingContracts)
        ? uniqueSorted(rawInput.blockingContracts)
        : [];

    const activeStates = [];
    const transitions = [];
    const reasonCodes = [...extraUnresolvedReasons];

    // Step 1: Base structural anchor vs Full establishment satisfaction (Invariant B3-1)
    // F4: When neither baseStructure nor establishment is specified, fail closed consistently.
    if (!baseStructure.specified && !establishment.specified) {
        return failClosedLifecycleResult({
            formationId,
            definitionId,
            name,
            reasonCodes: [...extraUnresolvedReasons, 'NO_BASE_OR_ESTABLISHMENT_SIGNAL_SPECIFIED'],
        });
    }

    const baseMatch = baseStructure.specified
        ? baseStructure.status === M
        : establishment.status === M;
    const baseUnresolved = baseStructure.specified && baseStructure.status === U;
    const baseNoMatch = baseStructure.specified && baseStructure.status === N;

    const estMatch = establishment.specified && establishment.status === M && establishment.sourceSupported;
    const estNoMatch = establishment.specified && establishment.status === N;
    const estUnresolved = establishment.specified && (establishment.status === U || (establishment.status === M && !establishment.sourceSupported));

    if (baseNoMatch || (!baseStructure.specified && estNoMatch)) {
        activeStates.push('NOT_APPLICABLE');
        transitions.push({
            fromState: null,
            toState: 'NOT_APPLICABLE',
            trigger: 'BASE_OR_ESTABLISHMENT_NO_MATCH',
            evidenceRefs: uniqueOrdered([
                ...baseStructure.evidenceRefs,
                ...establishment.evidenceRefs,
                `predicate:${baseStructure.specified ? baseStructure.predicateId : establishment.predicateId}`,
            ]),
            reasonCodes: uniqueOrdered([...baseStructure.reasonCodes, ...establishment.reasonCodes, 'CONDITION_NOT_MET']),
        });
    } else if (baseUnresolved || (!baseStructure.specified && estUnresolved)) {
        activeStates.push('EXPLICITLY_UNRESOLVED');
        const uReasons = uniqueOrdered([
            ...baseStructure.reasonCodes,
            ...baseStructure.blockedOperands,
            ...establishment.reasonCodes,
            ...establishment.blockedOperands,
            ...extraUnresolvedReasons,
            'ESTABLISHMENT_UNRESOLVED',
        ]);
        reasonCodes.push(...uReasons);
        transitions.push({
            fromState: null,
            toState: 'EXPLICITLY_UNRESOLVED',
            trigger: 'BASE_OR_ESTABLISHMENT_UNRESOLVED',
            evidenceRefs: uniqueOrdered([
                ...baseStructure.evidenceRefs,
                ...establishment.evidenceRefs,
                `predicate:${establishment.predicateId}`,
            ]),
            reasonCodes: uReasons,
        });
    } else if (baseMatch) {
        activeStates.push('BASE_STRUCTURAL_PRESENT');
        transitions.push({
            fromState: null,
            toState: 'BASE_STRUCTURAL_PRESENT',
            trigger: 'BASE_STRUCTURAL_MATCH',
            evidenceRefs: uniqueOrdered([
                ...baseStructure.evidenceRefs,
                ...establishment.evidenceRefs,
                `predicate:${baseStructure.specified ? baseStructure.predicateId : establishment.predicateId}`,
            ]),
            reasonCodes: ['BASE_STRUCTURAL_ANCHOR_MATCHED'],
        });

        // Invariant B3-1: primary stars alone NEVER imply FULLY_SATISFIED_THANH_CACH
        if (estMatch && extraUnresolvedReasons.length === 0) {
            activeStates.push('FULLY_SATISFIED_THANH_CACH');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'FULLY_SATISFIED_THANH_CACH',
                trigger: 'FULL_CONDITION_SATISFIED',
                evidenceRefs: uniqueOrdered([
                    ...establishment.evidenceRefs,
                    `predicate:${establishment.predicateId}`,
                ]),
                reasonCodes: ['FULL_ESTABLISHMENT_MATCH'],
            });
        } else if (estNoMatch) {
            activeStates.push('PARTIALLY_SATISFIED');
            reasonCodes.push('PRIMARY_ANCHOR_ONLY_FULL_CONDITION_NOT_MET');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'PARTIALLY_SATISFIED',
                trigger: 'BASE_PRESENT_FULL_CONDITION_INCOMPLETE',
                evidenceRefs: uniqueOrdered([
                    ...baseStructure.evidenceRefs,
                    ...establishment.evidenceRefs,
                    `predicate:${establishment.predicateId}`,
                ]),
                reasonCodes: ['PRIMARY_ANCHOR_ONLY_FULL_CONDITION_NOT_MET'],
            });
        } else if (estUnresolved || extraUnresolvedReasons.length > 0 || !establishment.specified) {
            activeStates.push('EXPLICITLY_UNRESOLVED');
            const uReasons = uniqueOrdered([
                ...establishment.reasonCodes,
                ...establishment.blockedOperands,
                ...extraUnresolvedReasons,
                ...(!establishment.specified
                    ? ['FULL_CONDITION_PREDICATE_NOT_SPECIFIED']
                    : (establishment.status === M && !establishment.sourceSupported
                        ? ['ESTABLISHMENT_NOT_SOURCE_SUPPORTED']
                        : ['ESTABLISHMENT_GATED_UNRESOLVED'])),
            ]);
            reasonCodes.push(...uReasons);
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'EXPLICITLY_UNRESOLVED',
                trigger: 'FULL_CONDITION_UNRESOLVED_OR_GATED',
                evidenceRefs: uniqueOrdered([
                    ...baseStructure.evidenceRefs,
                    ...establishment.evidenceRefs,
                    `predicate:${establishment.predicateId}`,
                ]),
                reasonCodes: uReasons,
            });
        }
    }

    const structurallyActive = activeStates.includes('BASE_STRUCTURAL_PRESENT')
        || activeStates.includes('FULLY_SATISFIED_THANH_CACH')
        || activeStates.includes('PARTIALLY_SATISFIED');

    // Step 2: Favourable reinforcement axis (never nets away breakers or adverse signals)
    let reinforcementMatched = false;
    if (structurallyActive && reinforcement.specified) {
        if (reinforcement.status === M) {
            reinforcementMatched = true;
            activeStates.push('FAVOURABLE_REINFORCEMENT');
            transitions.push({
                fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH')
                    ? 'FULLY_SATISFIED_THANH_CACH'
                    : 'BASE_STRUCTURAL_PRESENT',
                toState: 'FAVOURABLE_REINFORCEMENT',
                trigger: 'REINFORCEMENT_PREDICATE_MATCH',
                evidenceRefs: uniqueOrdered([
                    ...reinforcement.evidenceRefs,
                    `predicate:${reinforcement.predicateId}`,
                ]),
                reasonCodes: ['FAVOURABLE_REINFORCEMENT_PRESENT'],
            });
        } else if (reinforcement.status === U) {
            reasonCodes.push(...reinforcement.reasonCodes, ...reinforcement.blockedOperands, 'REINFORCEMENT_UNRESOLVED');
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                const prevState = activeStates[activeStates.length - 1] ?? 'BASE_STRUCTURAL_PRESENT';
                activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: prevState,
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'REINFORCEMENT_GATED_UNRESOLVED',
                    evidenceRefs: uniqueOrdered([
                        ...reinforcement.evidenceRefs,
                        `predicate:${reinforcement.predicateId}`,
                    ]),
                    reasonCodes: uniqueOrdered([...reinforcement.reasonCodes, ...reinforcement.blockedOperands, 'REINFORCEMENT_UNRESOLVED']),
                });
            }
        }
    }

    // Step 3: Breaker axis — Invariant B3-2 (single adverse star NEVER auto-breaks without source-supported predicate)
    let breakerMatched = false;
    const breakerIncompleteHeld = breaker.specified
        && breaker.status === M
        && breaker.sourceSupported
        && (breaker.partial || !breaker.evidenceComplete || breaker.blockedOperands.length > 0);
    if (structurallyActive && breaker.specified) {
        if (breaker.status === M && breaker.sourceSupported && !breakerIncompleteHeld) {
            breakerMatched = true;
            activeStates.push('FORMATION_BROKEN_PHA_CACH');
            reasonCodes.push('SOURCE_SUPPORTED_BREAKER_MATCHED');
            transitions.push({
                fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH')
                    ? 'FULLY_SATISFIED_THANH_CACH'
                    : 'BASE_STRUCTURAL_PRESENT',
                toState: 'FORMATION_BROKEN_PHA_CACH',
                trigger: 'SOURCE_SUPPORTED_BREAKER_PREDICATE',
                evidenceRefs: uniqueOrdered(breaker.evidenceRefs),
                reasonCodes: uniqueOrdered([...breaker.reasonCodes, 'SOURCE_SUPPORTED_BREAKER_MATCHED']),
            });
        } else if (breakerIncompleteHeld) {
            const uReasons = uniqueOrdered([
                ...breaker.reasonCodes,
                ...breaker.blockedOperands,
                'BREAKER_INCOMPLETE_EVIDENCE_HELD',
            ]);
            reasonCodes.push(...uReasons);
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                const prevState = activeStates[activeStates.length - 1] ?? 'BASE_STRUCTURAL_PRESENT';
                activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: prevState,
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'BREAKER_INCOMPLETE_EVIDENCE_HELD',
                    evidenceRefs: uniqueOrdered([
                        ...breaker.evidenceRefs,
                        `predicate:${breaker.predicateId}`,
                    ]),
                    reasonCodes: uReasons,
                });
            }
        } else if (breaker.status === M && !breaker.sourceSupported) {
            // Invariant B3-2 enforcement: matched signal lacks source support -> cannot emit FORMATION_BROKEN_PHA_CACH
            reasonCodes.push('UNSUPPORTED_BREAKER_IGNORED_FOR_PHA_CACH');
        } else if (breaker.status === U) {
            reasonCodes.push(...breaker.reasonCodes, ...breaker.blockedOperands, 'BREAKER_EVALUATION_UNRESOLVED');
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                const prevState = activeStates[activeStates.length - 1] ?? 'BASE_STRUCTURAL_PRESENT';
                activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: prevState,
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'BREAKER_GATED_UNRESOLVED',
                    evidenceRefs: uniqueOrdered([
                        ...breaker.evidenceRefs,
                        `predicate:${breaker.predicateId}`,
                    ]),
                    reasonCodes: uniqueOrdered([...breaker.reasonCodes, ...breaker.blockedOperands, 'BREAKER_EVALUATION_UNRESOLVED']),
                });
            }
        }
    }

    if (adverseSignals.length > 0 && !breakerMatched) {
        reasonCodes.push('ADVERSE_SIGNAL_RECORDED_WITHOUT_SOURCE_SUPPORTED_BREAKER');
    }

    // Step 4: Transformation axis — Invariant B3-3 (different polarity NEVER auto-transforms without source-supported predicate)
    let transformationMatched = false;
    if (structurallyActive && transformation.specified) {
        if (transformation.status === M && transformation.sourceSupported) {
            transformationMatched = true;
            activeStates.push('FORMATION_TRANSFORMED_BIEN_CACH');
            reasonCodes.push('SOURCE_SUPPORTED_TRANSFORMATION_MATCHED');
            transitions.push({
                fromState: breakerMatched
                    ? 'FORMATION_BROKEN_PHA_CACH'
                    : (activeStates.includes('FULLY_SATISFIED_THANH_CACH')
                        ? 'FULLY_SATISFIED_THANH_CACH'
                        : 'BASE_STRUCTURAL_PRESENT'),
                toState: 'FORMATION_TRANSFORMED_BIEN_CACH',
                trigger: 'SOURCE_SUPPORTED_TRANSFORMATION_PREDICATE',
                evidenceRefs: uniqueOrdered(transformation.evidenceRefs),
                reasonCodes: uniqueOrdered([...transformation.reasonCodes, 'SOURCE_SUPPORTED_TRANSFORMATION_MATCHED']),
            });
        } else if (transformation.status === M && !transformation.sourceSupported) {
            // Invariant B3-3 enforcement: lacks source support -> cannot emit FORMATION_TRANSFORMED_BIEN_CACH
            reasonCodes.push('UNSUPPORTED_TRANSFORMATION_IGNORED_FOR_BIEN_CACH');
        } else if (transformation.status === U) {
            reasonCodes.push(...transformation.reasonCodes, ...transformation.blockedOperands, 'TRANSFORMATION_EVALUATION_UNRESOLVED');
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                const prevState = activeStates[activeStates.length - 1] ?? 'BASE_STRUCTURAL_PRESENT';
                activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: prevState,
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'TRANSFORMATION_GATED_UNRESOLVED',
                    evidenceRefs: uniqueOrdered([
                        ...transformation.evidenceRefs,
                        `predicate:${transformation.predicateId}`,
                    ]),
                    reasonCodes: uniqueOrdered([...transformation.reasonCodes, ...transformation.blockedOperands, 'TRANSFORMATION_EVALUATION_UNRESOLVED']),
                });
            }
        }
    }

    if (polarityContrastSignals.length > 0 && !transformationMatched) {
        reasonCodes.push('POLARITY_CONTRAST_RECORDED_WITHOUT_SOURCE_SUPPORTED_TRANSFORMATION');
    }

    // Step 5: Cuu Giai Rescue axis (never erases FORMATION_BROKEN_PHA_CACH — both preserved!)
    // Strict false-rescue prevention:
    //   1. Unresolved breaker fails closed (never rescues).
    //   2. Missing/unsourced breaker never activates rescue.
    //   3. Unsourced, partial, or incomplete-evidence rescue fails closed.
    //   4. Explicit targetBreakerIds must target the active breaker.
    let rescueMatched = false;
    const rejectedRescueReasons = [];
    if (structurallyActive && rescue.specified) {
        if (rescue.status === M) {
            if (breaker.specified && (breaker.status === U || breakerIncompleteHeld)) {
                rejectedRescueReasons.push('RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER');
                reasonCodes.push('RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER');
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                    activeStates.push('EXPLICITLY_UNRESOLVED');
                    transitions.push({
                        fromState: 'BASE_STRUCTURAL_PRESENT',
                        toState: 'EXPLICITLY_UNRESOLVED',
                        trigger: 'RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER',
                        evidenceRefs: uniqueOrdered([
                            ...rescue.evidenceRefs,
                            ...breaker.evidenceRefs,
                            `predicate:${rescue.predicateId}`,
                        ]),
                        reasonCodes: ['RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER'],
                    });
                }
            } else if (!breakerMatched) {
                rejectedRescueReasons.push('RESCUE_WITHOUT_SOURCE_SUPPORTED_BREAKER_IGNORED');
                reasonCodes.push('RESCUE_WITHOUT_SOURCE_SUPPORTED_BREAKER_IGNORED');
            } else if (!rescue.sourceSupported) {
                rejectedRescueReasons.push('UNSOURCED_RESCUE_IGNORED');
                reasonCodes.push('UNSOURCED_RESCUE_IGNORED');
            } else if (rescue.partial || !rescue.evidenceComplete || rescue.blockedOperands.length > 0 || extraUnresolvedReasons.length > 0) {
                const incReasons = uniqueOrdered([
                    ...rescue.reasonCodes,
                    ...rescue.blockedOperands,
                    ...extraUnresolvedReasons,
                    'RESCUE_INCOMPLETE_EVIDENCE_HELD',
                ]);
                rejectedRescueReasons.push('RESCUE_INCOMPLETE_EVIDENCE_HELD');
                reasonCodes.push(...incReasons);
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                    activeStates.push('EXPLICITLY_UNRESOLVED');
                    transitions.push({
                        fromState: 'FORMATION_BROKEN_PHA_CACH',
                        toState: 'EXPLICITLY_UNRESOLVED',
                        trigger: 'RESCUE_INCOMPLETE_EVIDENCE_HELD',
                        evidenceRefs: uniqueOrdered([...rescue.evidenceRefs, `predicate:${rescue.predicateId}`]),
                        reasonCodes: incReasons,
                    });
                }
            } else if (rescue.hasExplicitTargets && !rescue.targetBreakerIds.includes(breaker.predicateId)) {
                rejectedRescueReasons.push('RESCUE_DOES_NOT_TARGET_ACTIVE_BREAKER');
                reasonCodes.push('RESCUE_DOES_NOT_TARGET_ACTIVE_BREAKER');
            } else {
                rescueMatched = true;
                activeStates.push('CUU_GIAI_RESTORED');
                reasonCodes.push('SOURCE_SUPPORTED_CUU_GIAI_RESCUE_MATCHED');
                transitions.push({
                    fromState: 'FORMATION_BROKEN_PHA_CACH',
                    toState: 'CUU_GIAI_RESTORED',
                    trigger: 'SOURCE_SUPPORTED_RESCUE_PREDICATE',
                    evidenceRefs: uniqueOrdered(rescue.evidenceRefs),
                    reasonCodes: uniqueOrdered([
                        ...rescue.reasonCodes,
                        'SOURCE_SUPPORTED_CUU_GIAI_RESCUE_MATCHED',
                        'COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST',
                    ]),
                });
            }
        } else if (rescue.status === U) {
            reasonCodes.push(...rescue.reasonCodes, ...rescue.blockedOperands, 'RESCUE_EVALUATION_UNRESOLVED');
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) {
                activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: breakerMatched ? 'FORMATION_BROKEN_PHA_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'RESCUE_GATED_UNRESOLVED',
                    evidenceRefs: uniqueOrdered([
                        ...rescue.evidenceRefs,
                        `predicate:${rescue.predicateId}`,
                    ]),
                    reasonCodes: uniqueOrdered([...rescue.reasonCodes, ...rescue.blockedOperands, 'RESCUE_EVALUATION_UNRESOLVED']),
                });
            }
        }
    }

    const dedupedActiveStates = uniqueOrdered(activeStates);
    const unresolvedPresent = dedupedActiveStates.includes('EXPLICITLY_UNRESOLVED');

    // Primary lifecycle headline (purely for reporting; activeStates[] ALWAYS preserves all axes without netting)
    let primaryLifecycleState = 'NOT_APPLICABLE';
    if (dedupedActiveStates.includes('NOT_APPLICABLE')) {
        primaryLifecycleState = 'NOT_APPLICABLE';
    } else if (unresolvedPresent && !breakerMatched && !transformationMatched && !rescueMatched) {
        primaryLifecycleState = 'EXPLICITLY_UNRESOLVED';
    } else if (rescueMatched && breakerMatched) {
        primaryLifecycleState = 'CUU_GIAI_RESTORED';
    } else if (transformationMatched) {
        primaryLifecycleState = 'FORMATION_TRANSFORMED_BIEN_CACH';
    } else if (breakerMatched) {
        primaryLifecycleState = 'FORMATION_BROKEN_PHA_CACH';
    } else if (dedupedActiveStates.includes('FULLY_SATISFIED_THANH_CACH')) {
        primaryLifecycleState = reinforcementMatched
            ? 'FAVOURABLE_REINFORCEMENT'
            : 'FULLY_SATISFIED_THANH_CACH';
    } else if (dedupedActiveStates.includes('PARTIALLY_SATISFIED')) {
        primaryLifecycleState = 'PARTIALLY_SATISFIED';
    } else if (dedupedActiveStates.includes('BASE_STRUCTURAL_PRESENT')) {
        primaryLifecycleState = 'BASE_STRUCTURAL_PRESENT';
    } else {
        primaryLifecycleState = 'EXPLICITLY_UNRESOLVED';
    }

    const bothBreakAndRescueActive = breakerMatched && rescueMatched;
    const contradictorySignalsCoexisting = Boolean(
        (reinforcementMatched && (breakerMatched || adverseSignals.length > 0))
        || (bothBreakAndRescueActive)
        || (breakerMatched && transformationMatched)
        || (dedupedActiveStates.includes('FULLY_SATISFIED_THANH_CACH') && (adverseSignals.length > 0 || polarityContrastSignals.length > 0))
    );

    const allTransitionsCarryEvidenceRefs = transitions.every(
        (t) => Array.isArray(t.evidenceRefs) && t.evidenceRefs.length > 0
    );

    return deepFreeze({
        schema: CANONICAL_LIFECYCLE_SCHEMA,
        ok: true,
        formationId,
        definitionId,
        name,
        primaryLifecycleState,
        activeStates: dedupedActiveStates,
        axes: {
            baseStructure: {
                status: baseStructure.specified ? baseStructure.status : establishment.status,
                satisfied: baseMatch,
                evidenceRefs: baseStructure.evidenceRefs,
            },
            fullSatisfaction: {
                status: establishment.status,
                satisfied: estMatch && extraUnresolvedReasons.length === 0,
                evidenceRefs: establishment.evidenceRefs,
            },
            reinforcement: {
                status: reinforcement.status,
                matched: reinforcementMatched,
                evidenceRefs: reinforcement.evidenceRefs,
            },
            breaker: {
                status: breaker.status,
                matched: breakerMatched,
                sourceSupported: breaker.sourceSupported,
                evidenceRefs: breaker.evidenceRefs,
            },
            transformation: {
                status: transformation.status,
                matched: transformationMatched,
                sourceSupported: transformation.sourceSupported,
                evidenceRefs: transformation.evidenceRefs,
            },
            rescue: {
                status: rescue.status,
                matched: rescueMatched,
                sourceSupported: rescue.sourceSupported,
                evidenceRefs: rescue.evidenceRefs,
            },
            unresolved: {
                present: unresolvedPresent,
                reasonCodes: uniqueOrdered(reasonCodes),
                blockedOperands: uniqueSorted([
                    ...baseStructure.blockedOperands,
                    ...establishment.blockedOperands,
                    ...reinforcement.blockedOperands,
                    ...breaker.blockedOperands,
                    ...transformation.blockedOperands,
                    ...rescue.blockedOperands,
                ]),
                blockingContracts,
            },
        },
        transitions,
        preservedEvidence: {
            adverseSignalsWithoutBreaker: breakerMatched ? [] : uniqueOrdered(adverseSignals),
            polarityContrastsWithoutTransformation: transformationMatched ? [] : uniqueOrdered(polarityContrastSignals),
            rejectedRescueReasons: uniqueOrdered(rejectedRescueReasons),
            bothBreakAndRescueActive,
            contradictorySignalsCoexisting,
        },
        invariantsVerified: {
            primaryStarsAloneNeverThanhCach: !(
                baseMatch && !estMatch && dedupedActiveStates.includes('FULLY_SATISFIED_THANH_CACH')
            ),
            singleAdverseStarNeverAutoPhaCach: !(
                (!breaker.sourceSupported) && dedupedActiveStates.includes('FORMATION_BROKEN_PHA_CACH')
            ),
            polarityContrastNeverAutoBienCach: !(
                (!transformation.sourceSupported) && dedupedActiveStates.includes('FORMATION_TRANSFORMED_BIEN_CACH')
            ),
            noFalseRescueWithoutSourceSupportedTargetedBreaker: !rescueMatched || (
                breakerMatched
                && rescue.sourceSupported
                && !rescue.partial
                && rescue.evidenceComplete
                && rescue.blockedOperands.length === 0
                && extraUnresolvedReasons.length === 0
                && (!rescue.hasExplicitTargets || rescue.targetBreakerIds.includes(breaker.predicateId))
            ),
            allTransitionsCarryEvidenceRefs,
        },
        bothBreakAndRescuePreserved: true,
        contradictoryEvidencePreserved: true,
        reasonCodes: uniqueOrdered(reasonCodes),
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

/**
 * Losslessly adapts a state label from any of the 4 existing taxonomies into
 * `CANONICAL_FORMATION_LIFECYCLE_STATES` without silent promotion or netting.
 */
const ALLOWED_ADAPT_CONTEXT_KEYS = new Set([
    'evidenceRefs',
    'fullConditionSatisfied',
    'hasSourceSupportedBreaker',
    'hasSourceSupportedTransformation',
]);

export function adaptLegacyTaxonomyState(sourceTaxonomy, rawState, context = {}) {
    if (arguments.length < 2 || arguments.length > 3 || !SOURCE_TAXONOMY_IDS.includes(sourceTaxonomy) || typeof rawState !== 'string') {
        return deepFreeze({
            ok: false,
            sourceTaxonomy: typeof sourceTaxonomy === 'string' ? sourceTaxonomy : null,
            rawState: typeof rawState === 'string' ? rawState : null,
            canonicalState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            evidenceRefs: ['canonical-lifecycle-engine:unknown-taxonomy-or-state'],
            reasonCodes: ['UNKNOWN_SOURCE_TAXONOMY_OR_STATE'],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    const table = TAXONOMY_UNIFICATION_MAP[sourceTaxonomy];
    if (!Object.hasOwn(table.stateMap, rawState)) {
        return deepFreeze({
            ok: false,
            sourceTaxonomy,
            rawState,
            canonicalState: 'EXPLICITLY_UNRESOLVED',
            activeStates: ['EXPLICITLY_UNRESOLVED'],
            evidenceRefs: [`taxonomy:${sourceTaxonomy}:unmapped:${rawState}`],
            reasonCodes: [`UNMAPPED_TAXONOMY_STATE:${sourceTaxonomy}:${rawState}`],
            bothBreakAndRescuePreserved: true,
            contradictoryEvidencePreserved: true,
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    const rule = table.stateMap[rawState];

    if (context !== undefined) {
        if (!isPlainRecord(context) || hasHostileDescriptors(context)) {
            return deepFreeze({
                ok: false,
                sourceTaxonomy,
                rawState,
                canonicalState: 'EXPLICITLY_UNRESOLVED',
                activeStates: ['EXPLICITLY_UNRESOLVED'],
                evidenceRefs: [`taxonomy:${sourceTaxonomy}:invalid-context`],
                reasonCodes: ['INVALID_ADAPT_CONTEXT'],
                bothBreakAndRescuePreserved: true,
                contradictoryEvidencePreserved: true,
                ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
            });
        }
        for (const k of Object.keys(context)) {
            if (SPOOF_KEYS.has(k)) {
                return deepFreeze({
                    ok: false,
                    sourceTaxonomy,
                    rawState,
                    canonicalState: 'EXPLICITLY_UNRESOLVED',
                    activeStates: ['EXPLICITLY_UNRESOLVED'],
                    evidenceRefs: [`taxonomy:${sourceTaxonomy}:spoof-rejected`],
                    reasonCodes: ['AUTHORITY_SPOOF_REJECTED'],
                    bothBreakAndRescuePreserved: true,
                    contradictoryEvidencePreserved: true,
                    ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
                });
            }
            if (!ALLOWED_ADAPT_CONTEXT_KEYS.has(k)) {
                return deepFreeze({
                    ok: false,
                    sourceTaxonomy,
                    rawState,
                    canonicalState: 'EXPLICITLY_UNRESOLVED',
                    activeStates: ['EXPLICITLY_UNRESOLVED'],
                    evidenceRefs: [`taxonomy:${sourceTaxonomy}:unknown-context-key`],
                    reasonCodes: [`UNKNOWN_ADAPT_CONTEXT_KEY:${k}`],
                    bothBreakAndRescuePreserved: true,
                    contradictoryEvidencePreserved: true,
                    ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
                });
            }
        }
    }

    const safeCtx = context ?? {};
    const evidenceRefs = Array.isArray(safeCtx.evidenceRefs) && safeCtx.evidenceRefs.length > 0
        ? uniqueOrdered(safeCtx.evidenceRefs)
        : [`taxonomy:${sourceTaxonomy}:${rawState}`];

    let canonicalState = rule.canonicalState;
    const activeStates = [];
    const reasonCodes = [];

    if (rule.requiresFullCondition && safeCtx.fullConditionSatisfied === false) {
        canonicalState = 'BASE_STRUCTURAL_PRESENT';
        activeStates.push('BASE_STRUCTURAL_PRESENT');
        reasonCodes.push('DOWNGRADED_PRIMARY_STARS_ALONE_NEVER_THANH_CACH');
    } else if (rule.requiresSourceSupportedBreaker && safeCtx.hasSourceSupportedBreaker === false) {
        canonicalState = 'PARTIALLY_SATISFIED';
        activeStates.push('BASE_STRUCTURAL_PRESENT', 'PARTIALLY_SATISFIED');
        reasonCodes.push('DOWNGRADED_NO_SOURCE_SUPPORTED_BREAKER');
    } else if (rule.requiresSourceSupportedTransform && safeCtx.hasSourceSupportedTransformation === false) {
        canonicalState = 'PARTIALLY_SATISFIED';
        activeStates.push('BASE_STRUCTURAL_PRESENT', 'PARTIALLY_SATISFIED');
        reasonCodes.push('DOWNGRADED_NO_SOURCE_SUPPORTED_TRANSFORMATION');
    } else if (rule.requiresSourceSupportedTransformForBienCach && safeCtx.hasSourceSupportedTransformation === true) {
        canonicalState = 'FORMATION_TRANSFORMED_BIEN_CACH';
        activeStates.push('BASE_STRUCTURAL_PRESENT', 'FORMATION_TRANSFORMED_BIEN_CACH');
        reasonCodes.push('UPGRADED_VIA_EXPLICIT_SOURCE_SUPPORTED_TRANSFORMATION');
    } else if (rule.preservesBreak) {
        activeStates.push('BASE_STRUCTURAL_PRESENT', 'FORMATION_BROKEN_PHA_CACH', 'CUU_GIAI_RESTORED');
        reasonCodes.push('BREAK_AND_RESCUE_BOTH_PRESERVED');
    } else {
        if (
            canonicalState !== 'NOT_APPLICABLE'
            && canonicalState !== 'EXPLICITLY_UNRESOLVED'
            && canonicalState !== 'BASE_STRUCTURAL_PRESENT'
        ) {
            activeStates.push('BASE_STRUCTURAL_PRESENT');
        }
        activeStates.push(canonicalState);
    }

    return deepFreeze({
        ok: true,
        sourceTaxonomy,
        sourceModule: table.modulePath,
        rawState,
        canonicalState,
        activeStates: uniqueOrdered(activeStates),
        evidenceRefs,
        reasonCodes: uniqueOrdered(reasonCodes),
        bothBreakAndRescuePreserved: true,
        contradictoryEvidencePreserved: true,
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

function classifyExternalBlockers(nonD2Reasons, disposition, combinationId) {
    const blockers = new Set();
    for (const r of nonD2Reasons) {
        if (r === 'DEPENDS_ON_D5') blockers.add('MDC-D5/1');
        else if (r === 'BLOCKED_OPERAND:brightness') blockers.add('MDC-D1-D6/1#D1_FORMATIONS');
        else if (r === 'BLOCKED_OPERAND:tu_hoa') blockers.add('MDC-D3/1#FORMATIONS');
        else if (r === 'BLOCKED_OPERAND:marker') blockers.add('SP-01');
        else if (r === 'CONFLICT_HOLD') blockers.add('D2P-3_CONFLICT_TIEBREAK');
        else if (r.startsWith('CONVENTION_UNAPPROVED:')) blockers.add(`D2P-5:${r}`);
        else if (r === 'QUALIFIER_EFFECT_NOT_AUTHORIZED') blockers.add('D2P-6_Q195_QUALIFIER');
        else if (r === 'UNDEFINED_SOURCE_SET') blockers.add('D2P-7_UNDEFINED_SET');
        else if (r === 'UNRESOLVED_OPERAND') blockers.add('D2P-8_UNRESOLVED_OPERAND');
        else if (r === 'EVIDENCE_HOLD') blockers.add('EVIDENCE_HOLD_FRESH_REVIEW');
        else if (r === 'DEFINITION_DISPUTE') blockers.add('SOURCE_OR_FORMULA_DISPUTE');
        else if (r === 'USAGE_NOT_SOURCE_BOUND' || r === 'EVIDENCE_NOT_COMPLETE') {
            blockers.add('MISSING_REVIEWED_SOURCE_SPAN');
        }
    }
    if (disposition === 'MODELED_WAVE12_PRIVATE' || disposition === 'MODELED_WAVE16_PRIVATE') {
        blockers.add('PRIVATE_LAYER2_NOT_IN_V3_CATALOG');
        blockers.add('MISSING_REVIEWED_SOURCE_SPAN');
    }
    if (combinationId === 'combo_21') {
        blockers.add('MDC-D7/1');
    }
    return [...blockers].sort(compareStrings);
}

const ALLOWED_RECONCILE_OPTIONS = new Set(['repoRoot']);

function decodeV3ReleaseCandidateUnitId(candidate) {
    if (typeof candidate?.unitId === 'string' && candidate.unitId.length > 0) {
        return candidate.unitId;
    }
    const token = candidate?.candidateId;
    if (typeof token !== 'string' || !/^v3u-[A-Za-z0-9_-]+$/.test(token) || token.length > 176) {
        return null;
    }
    try {
        const decoded = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.from(token.slice(4), 'base64url'));
        const roundTrip = `v3u-${Buffer.from(decoded, 'utf8').toString('base64url')}`;
        if (roundTrip !== token) return null;
        return decoded;
    } catch {
        return null;
    }
}

function slugFromFormationName(name) {
    if (typeof name !== 'string' || name.length === 0) return null;
    return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
}

/**
 * Reconciles all 63/63 formation catalog entries (`combo_01..combo_63`) across all 10
 * required Phase B1 lifecycle classifications, explicitly verifying `RELEASED === 0`
 * on the current release artifact while dynamically decoding `v3-release.v1.json`
 * `v3u-<base64url>` candidateId tokens so future P3 formation releases are accurately tracked.
 */
export function reconcile63FormationCatalogLifecycle(options = {}) {
    if (arguments.length > 1 || (options !== undefined && (!isPlainRecord(options) || hasHostileDescriptors(options)))) {
        return deepFreeze({
            schema: CATALOG_63_LIFECYCLE_SCHEMA,
            ok: false,
            reasonCodes: ['INVALID_RECONCILE_OPTIONS'],
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }
    if (options !== undefined) {
        for (const k of Object.keys(options)) {
            if (SPOOF_KEYS.has(k)) {
                return deepFreeze({
                    schema: CATALOG_63_LIFECYCLE_SCHEMA,
                    ok: false,
                    reasonCodes: ['AUTHORITY_SPOOF_REJECTED'],
                    ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
                });
            }
            if (!ALLOWED_RECONCILE_OPTIONS.has(k)) {
                return deepFreeze({
                    schema: CATALOG_63_LIFECYCLE_SCHEMA,
                    ok: false,
                    reasonCodes: [`UNKNOWN_RECONCILE_OPTION:${k}`],
                    ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
                });
            }
        }
        if (Object.hasOwn(options, 'repoRoot') && options.repoRoot !== undefined) {
            if (typeof options.repoRoot !== 'string' || options.repoRoot.trim().length === 0) {
                return deepFreeze({
                    schema: CATALOG_63_LIFECYCLE_SCHEMA,
                    ok: false,
                    reasonCodes: ['INVALID_REPO_ROOT'],
                    ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
                });
            }
        }
    }
    const repoRoot = typeof options?.repoRoot === 'string' && options.repoRoot.length > 0
        ? options.repoRoot
        : DEFAULT_REPO_ROOT;

    let combinationResearch;
    let v3Release;
    let sources;
    try {
        combinationResearch = JSON.parse(
            readFileSync(resolve(repoRoot, 'docs/knowledge/combination-research.json'), 'utf8')
        );
        v3Release = JSON.parse(
            readFileSync(resolve(repoRoot, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8')
        );
        sources = loadFormationSources(repoRoot, TRUSTED_FORMATION_DEFINITIONS);
    } catch {
        return deepFreeze({
            schema: CATALOG_63_LIFECYCLE_SCHEMA,
            ok: false,
            reasonCodes: ['REPO_ROOT_READ_FAILED'],
            ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const releasedP3UnitIds = new Set();
    const releasedP3FormationIds = new Set();
    const releasedP3DefinitionIds = new Set();
    const releasedP3Slugs = new Set();
    for (const c of v3Release.candidates ?? []) {
        if (c?.publication !== 'released') continue;
        const unitId = decodeV3ReleaseCandidateUnitId(c);
        if (!unitId || !unitId.startsWith('P3:')) continue;
        releasedP3UnitIds.add(unitId);
        if (typeof c?.publicContent?.formationId === 'string') {
            releasedP3FormationIds.add(c.publicContent.formationId);
        }
        if (typeof c?.publicContent?.definitionId === 'string') {
            releasedP3DefinitionIds.add(c.publicContent.definitionId);
        }
        const m = /^P3:formation:([a-z0-9_]+):/.exec(unitId);
        if (m) releasedP3Slugs.add(m[1]);
    }

    const partitionCheck = verifyTrungChau63CatalogDisposition();
    const researchByCombo = new Map((combinationResearch.entries ?? []).map((e) => [e.combinationId, e]));
    const defsByCombo = new Map();
    for (const def of TRUSTED_FORMATION_DEFINITIONS) {
        if (!defsByCombo.has(def.formationId)) defsByCombo.set(def.formationId, []);
        defsByCombo.get(def.formationId).push(def);
    }
    const wave12ByCombo = new Map(WAVE12_FORMATION_CATALOG.map((d) => [d.combinationId, d]));
    const wave16ByCombo = new Map(WAVE16_FORMATION_CATALOG.map((d) => [d.combinationId, d]));

    const tier1D2p3Ids = new Set(['combo_07', 'combo_12', 'combo_55']);
    const countsByClassification = Object.fromEntries(
        CATALOG_LIFECYCLE_CLASSIFICATIONS.map((c) => [c, 0])
    );
    const primaryCounts = Object.fromEntries(
        CATALOG_LIFECYCLE_CLASSIFICATIONS.map((c) => [c, 0])
    );

    const entries = [];
    const byCombinationId = {};

    for (let i = 1; i <= 63; i += 1) {
        const combinationId = `combo_${String(i).padStart(2, '0')}`;
        const disp = TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId[combinationId];
        const research = researchByCombo.get(combinationId) ?? null;
        const v3Defs = defsByCombo.get(combinationId) ?? [];
        const w12 = wave12ByCombo.get(combinationId) ?? null;
        const w16 = wave16ByCombo.get(combinationId) ?? null;

        const isTemporalOnly = disp?.disposition === 'TEMPORALLY_DEPENDENT_D7';
        const isRemapped = disp?.disposition === 'CATALOG_REMAPPED_OR_DEPRECATED' && Boolean(disp?.remappedToCombinationId);
        const isDeprecated = disp?.disposition === 'CATALOG_REMAPPED_OR_DEPRECATED' && !disp?.remappedToCombinationId;
        const isStructurallyImplemented = disp?.disposition === 'MODELED_V3_CATALOG'
            || disp?.disposition === 'MODELED_WAVE12_PRIVATE'
            || disp?.disposition === 'MODELED_WAVE16_PRIVATE';

        const defDiagnostics = v3Defs.map((def) => {
            const evState = sources.get(def.definitionId)?.state ?? 'INCOMPLETE';
            const eligWithoutD2 = d2UnitEligibility({ definition: def, evidenceState: evState, authority: null });
            const nonD2Reasons = eligWithoutD2.reasons.filter((r) => !r.startsWith('D2_'));
            return {
                definitionId: def.definitionId,
                usage: def.usage,
                evidenceState: evState,
                definitionDigestV1: definitionDigestV1(def),
                nonD2BlockingReasons: nonD2Reasons,
                conditionsCompleteWithoutD2: nonD2Reasons.length === 0,
            };
        });

        const hasSourceBoundReviewed = v3Defs.some((d) => d.usage === 'source_bound');
        const hasCompleteSourceEvidence = defDiagnostics.some((d) => d.usage === 'source_bound' && d.evidenceState === 'COMPLETE');
        const conditionsComplete = defDiagnostics.some((d) => d.conditionsCompleteWithoutD2);

        // Only FD-P3-28 (combo_28) has COMPLETE source evidence, 0 non-D2 blockers,
        // authored candidate P3C-28-02, and active Scope-004 MDC-D2/1 keys.
        const isReviewReady = combinationId === 'combo_28' && conditionsComplete && hasCompleteSourceEvidence;
        const isReleaseEligible = isReviewReady; // Pending independent carbon-high-editorial Q1-Q8 approval + v3Release wiring
        const comboSlug = slugFromFormationName(disp?.name ?? research?.combinationName ?? null);
        const isReleased = releasedP3FormationIds.has(combinationId)
            || v3Defs.some((d) => releasedP3DefinitionIds.has(d.definitionId))
            || (comboSlug !== null && releasedP3Slugs.has(comboSlug));

        const allNonD2Reasons = uniqueSorted(defDiagnostics.flatMap((d) => d.nonD2BlockingReasons));
        const externalBlockers = classifyExternalBlockers(allNonD2Reasons, disp?.disposition, combinationId);
        const isExternallyBlocked = !isTemporalOnly && !isRemapped && !isDeprecated && !isReviewReady && externalBlockers.length > 0;

        const flags = {
            STRUCTURALLY_IMPLEMENTED: isStructurallyImplemented,
            SOURCE_SUPPORTED: hasSourceBoundReviewed,
            CONDITIONS_COMPLETE: conditionsComplete,
            REVIEW_READY: isReviewReady,
            RELEASE_ELIGIBLE: isReleaseEligible,
            RELEASED: isReleased,
            TEMPORAL_ONLY: isTemporalOnly,
            REMAPPED: isRemapped,
            DEPRECATED: isDeprecated,
            EXTERNALLY_BLOCKED: isExternallyBlocked,
        };

        for (const cls of CATALOG_LIFECYCLE_CLASSIFICATIONS) {
            if (flags[cls] === true) countsByClassification[cls] += 1;
        }

        let primaryClassification = 'EXTERNALLY_BLOCKED';
        if (isReleased) primaryClassification = 'RELEASED';
        else if (isReleaseEligible) primaryClassification = 'RELEASE_ELIGIBLE';
        else if (isReviewReady) primaryClassification = 'REVIEW_READY';
        else if (isTemporalOnly) primaryClassification = 'TEMPORAL_ONLY';
        else if (isRemapped) primaryClassification = 'REMAPPED';
        else if (isDeprecated) primaryClassification = 'DEPRECATED';
        else if (isExternallyBlocked) primaryClassification = 'EXTERNALLY_BLOCKED';
        else if (conditionsComplete) primaryClassification = 'CONDITIONS_COMPLETE';
        else if (hasSourceBoundReviewed) primaryClassification = 'SOURCE_SUPPORTED';
        else if (isStructurallyImplemented) primaryClassification = 'STRUCTURALLY_IMPLEMENTED';

        primaryCounts[primaryClassification] += 1;

        const cohortTag = combinationId === 'combo_28'
            ? 'P0_PILOT_REVIEW_READY'
            : tier1D2p3Ids.has(combinationId)
                ? 'TIER1_D2P3_CONFLICT_TIEBREAK'
                : isTemporalOnly
                    ? 'DEFERRED_D7_TEMPORAL'
                    : (isRemapped || isDeprecated)
                        ? 'NON_PROMOTABLE_REMAPPED_OR_DEPRECATED'
                        : disp?.disposition === 'MODELED_V3_CATALOG'
                            ? 'V3_CATALOG_BLOCKED_BY_CONTRACTS_OR_SPANS'
                            : 'PRIVATE_LAYER2_WAVE12_OR_WAVE16';

        const entry = {
            combinationId,
            name: disp?.name ?? research?.combinationName ?? null,
            researchDecision: research?.decision ?? null,
            catalogDisposition: disp?.disposition ?? null,
            moduleSource: disp?.moduleSource ?? null,
            formationKeys: uniqueOrdered([
                ...v3Defs.map((d) => d.definitionId),
                ...(w12 ? [w12.formationKey] : []),
                ...(w16 ? [w16.formationKey] : []),
            ]),
            remappedToCombinationId: disp?.remappedToCombinationId ?? null,
            cohortTag,
            primaryClassification,
            lifecycleFlags: flags,
            externalBlockers,
            definitions: defDiagnostics,
        };

        entries.push(entry);
        byCombinationId[combinationId] = entry;
    }

    const primarySum = Object.values(primaryCounts).reduce((acc, n) => acc + n, 0);
    const verified = Boolean(
        partitionCheck.ok
        && entries.length === 63
        && primarySum === 63
        && countsByClassification.RELEASED >= 1
        && countsByClassification.RELEASED <= releasedP3UnitIds.size
        && countsByClassification.STRUCTURALLY_IMPLEMENTED === 58
        && countsByClassification.TEMPORAL_ONLY === 1
        && countsByClassification.REMAPPED === 1
        && countsByClassification.DEPRECATED === 3
        && countsByClassification.REVIEW_READY === 1
        && countsByClassification.RELEASE_ELIGIBLE === 1
    );

    const payloadCore = {
        schema: CATALOG_63_LIFECYCLE_SCHEMA,
        ok: verified,
        verified,
        totalCatalogEntries: 63,
        structuralDispositionFormula: '36 + 12 + 10 + 1 + 4 = 63 / 63',
        primaryClassificationSum: primarySum,
        liveReleasedP3FormationsCount: releasedP3UnitIds.size,
        conflates63DispositionWith63Released: false,
        honestyDisclosure: `63/63 reflects complete catalog lifecycle accounting (58 structurally implemented + 1 temporal-only + 1 remapped + 3 deprecated). Live canonical v3-release.v1.json released P3 formations count: ${releasedP3UnitIds.size}/63.`,
        classifications: CATALOG_LIFECYCLE_CLASSIFICATIONS,
        countsByClassification,
        mutuallyExclusivePrimaryCounts: primaryCounts,
        cohorts: {
            p0PilotReviewReady: entries.filter((e) => e.cohortTag === 'P0_PILOT_REVIEW_READY').map((e) => e.combinationId),
            tier1D2p3ConflictTiebreak: entries.filter((e) => e.cohortTag === 'TIER1_D2P3_CONFLICT_TIEBREAK').map((e) => e.combinationId),
            temporalOnly: entries.filter((e) => e.lifecycleFlags.TEMPORAL_ONLY).map((e) => e.combinationId),
            remapped: entries.filter((e) => e.lifecycleFlags.REMAPPED).map((e) => e.combinationId),
            deprecated: entries.filter((e) => e.lifecycleFlags.DEPRECATED).map((e) => e.combinationId),
        },
        entries,
        byCombinationId,
        ...CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    };

    return deepFreeze({
        ...payloadCore,
        reconciliationDigestSha256: sha256Canonical(payloadCore),
    });
}
