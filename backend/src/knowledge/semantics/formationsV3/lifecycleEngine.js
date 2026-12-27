// Shared Canonical Formation Lifecycle Engine (`b3.formationsV3.lifecycle-engine/1`).
// Promotes the 9-state non-netted multi-axis Thanh-Pha-Bien-Cuu Giai lifecycle state engine
// and declarative phase specs covering all 86 non-excluded tracked formations:
// 75 shared executable natal formations (36 catalogV1/V2 + 7 W1 pure + 32 non-temporal W1 ext),
// 2 split combo_41 variants (combo_41a, combo_41b), and 9 D-7 temporal formations (combo_21 + dingza-01..08).
//
// Pure ESM module: zero node:fs I/O, zero private-layer imports, zero numeric scoring or polarity
// netting, interpretationAllowed strictly false.

import { types } from 'node:util';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { formationChartRecord } from './chartFacts.js';
import { TRUSTED_FORMATION_DEFINITIONS } from './catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from './catalogW1.js';
import {
    evaluateExtAstTree,
    extAstContextPreparedHandle,
    resolveExtAstContext,
    FORMATION_DEFINITIONS_W1_EXT_33,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    TEMPORAL_D7_ISOLATED_FORMATIONS_9,
} from './catalogW1Ext.js';
import {
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
} from './formationLifecycleMetadata.js';
import { M, N, U, kleeneOr } from './status.js';
import { FORMATION_EXCLUSIONS_V1, FORMATION_EXCLUSIONS_EXT_V2, FORMATION_EXCLUSIONS_VARIANT_B_V1 } from './structure.js';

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

const uniqueSorted = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))].sort();
const uniqueOrdered = (items) => [...new Set(items.filter((x) => typeof x === 'string' && x.length > 0))];

export const SHARED_LIFECYCLE_ENGINE_SCHEMA = 'b3.formationsV3.lifecycle-engine/1';
export const SHARED_CHART_LIFECYCLE_SCHEMA = 'b3.formationsV3.chart-lifecycle/1';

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

export const LIFECYCLE_GOVERNANCE_LOCKS = Object.freeze({
    schema: SHARED_LIFECYCLE_ENGINE_SCHEMA,
    publication: 'WITHHELD',
    scoring: 'NONE',
    netting: false,
    precedence: 'NONE',
    polarityNetted: false,
    winner: null,
    interpretationAllowed: false,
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
    'school',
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

const ALLOWED_DYNAMIC_EVAL_OPTIONS = new Set([
    'authorizationStatus',
    'adverseSignals',
    'polarityContrastSignals',
    'calendarBoundaryUncertain',
    'lunarYearUncertain',
    'd3TuHoaActive',
    'd3AllTuHoaUnanimousActive',
    'd1BrightnessActive',
    'sp01MarkerActive',
    'ext01ThanActive',
    'ext07DirectionActive',
    'd7TemporalAdopted',
    'conventionAssignment',
    'tuHoaProfileId',
    'schoolProfileId',
    'birthContext',
    'yearStem',
    'hour',
    'hourBranch',
    'gender',
    'formationIds',
    'includeNotApplicable',
    'includeSchools',
    'includeVariants',
]);

export const isProxyValue = (value) => value !== null && (typeof value === 'object' || typeof value === 'function') && types.isProxy(value);

function isPlainRecord(value) {
    if (isProxyValue(value) || value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function hasHostileDescriptors(obj, active = new WeakSet(), depth = 0, budget = { count: 0 }, maxNodes = 2048, maxDepth = 12) {
    if (obj === null || typeof obj !== 'object') return false;
    if (types.isProxy(obj) || depth > maxDepth || ++budget.count > maxNodes) return true;
    if (active.has(obj)) return true;
    active.add(obj);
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
                if (hasHostileDescriptors(d.value, active, depth + 1, budget, maxNodes, maxDepth)) return true;
            }
        }
        return false;
    } catch {
        return true;
    } finally {
        active.delete(obj);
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
                evidenceRefs: ['formationsV3/lifecycleEngine:fail-closed'],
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
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

/**
 * Core non-netted 9-state multi-axis Thanh-Pha-Bien-Cuu Giai Lifecycle State Evaluator.
 * Enforces all invariants:
 *   1. Primary stars alone NEVER implies FULLY_SATISFIED_THANH_CACH.
 *   2. A single malefic NEVER automatically implies FORMATION_BROKEN_PHA_CACH without
 *      a source-supported breaker predicate (breaker.sourceSupported === true && evidenceRefs.length > 0).
 *   3. Polarity contrast NEVER automatically implies FORMATION_TRANSFORMED_BIEN_CACH without
 *      a source-supported transformation predicate.
 *   4. Break + rescue coexist without polarity netting (scoring: 'NONE', netting: false, precedence: 'NONE').
 *   5. Distinguishes NOT_APPLICABLE (base NO_MATCH) vs EXPLICITLY_UNRESOLVED (missing evidence/authority).
 *   6. Every transition carries non-empty evidenceRefs[].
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
        return failClosedLifecycleResult({ formationId, definitionId, name, reasonCodes: [calReason] });
    }

    const baseStructure = normalizePhaseSignal(rawInput.baseStructure, 'base_structure');
    const establishment = normalizePhaseSignal(rawInput.establishment, 'establishment');
    const reinforcement = normalizePhaseSignal(rawInput.reinforcement, 'reinforcement');
    const breaker = normalizePhaseSignal(rawInput.breaker, 'breaker');
    const transformation = normalizePhaseSignal(rawInput.transformation, 'transformation');
    const rescue = normalizePhaseSignal(rawInput.rescue, 'rescue');

    for (const sig of [baseStructure, establishment, reinforcement, breaker, transformation, rescue]) {
        if (!sig.ok) {
            return failClosedLifecycleResult({ formationId, definitionId, name, reasonCodes: [sig.reasonCode] });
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

    if (!baseStructure.specified && !establishment.specified) {
        return failClosedLifecycleResult({
            formationId,
            definitionId,
            name,
            reasonCodes: [...extraUnresolvedReasons, 'NO_BASE_OR_ESTABLISHMENT_SIGNAL_SPECIFIED'],
        });
    }

    const activeStates = [];
    const transitions = [];
    const reasonCodes = [...extraUnresolvedReasons];

    const baseMatch = baseStructure.specified ? baseStructure.status === M : establishment.status === M;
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

        // Invariant 1: primary stars alone NEVER imply FULLY_SATISFIED_THANH_CACH
        if (estMatch && extraUnresolvedReasons.length === 0) {
            activeStates.push('FULLY_SATISFIED_THANH_CACH');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'FULLY_SATISFIED_THANH_CACH',
                trigger: 'FULL_CONDITION_SATISFIED',
                evidenceRefs: uniqueOrdered([...establishment.evidenceRefs, `predicate:${establishment.predicateId}`]),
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
        } else {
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

    // Step 2: Reinforcement (non-gating; requires source support to match, and unresolved reinforcement never downgrades clean Thanh Cach)
    let reinforcementMatched = false;
    if (structurallyActive && reinforcement.specified) {
        if (reinforcement.status === M) {
            if (reinforcement.sourceSupported) {
                reinforcementMatched = true;
                activeStates.push('FAVOURABLE_REINFORCEMENT');
                transitions.push({
                    fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH') ? 'FULLY_SATISFIED_THANH_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'FAVOURABLE_REINFORCEMENT',
                    trigger: 'REINFORCEMENT_PREDICATE_MATCH',
                    evidenceRefs: uniqueOrdered([...reinforcement.evidenceRefs, `predicate:${reinforcement.predicateId}`]),
                    reasonCodes: ['FAVOURABLE_REINFORCEMENT_MATCHED'],
                });
            } else {
                reasonCodes.push('UNSUPPORTED_REINFORCEMENT_IGNORED');
            }
        } else if (reinforcement.status === U) {
            const uReasons = uniqueOrdered([...reinforcement.reasonCodes, ...reinforcement.blockedOperands, 'REINFORCEMENT_UNRESOLVED']);
            reasonCodes.push(...uReasons);
        }
    }

    // Step 3: Breaker (Invariant 2: single malefic != Pha Cach without sourceSupported breaker)
    let breakerMatched = false;
    const breakerIncompleteHeld = breaker.specified
        && breaker.status === M
        && breaker.sourceSupported
        && (breaker.partial || !breaker.evidenceComplete || breaker.blockedOperands.length > 0);
    const adverseSignalsWithoutBreaker = [];
    if (structurallyActive) {
        if (breaker.specified && breaker.status === M) {
            if (breaker.sourceSupported && !breakerIncompleteHeld) {
                breakerMatched = true;
                activeStates.push('FORMATION_BROKEN_PHA_CACH');
                transitions.push({
                    fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH') ? 'FULLY_SATISFIED_THANH_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'FORMATION_BROKEN_PHA_CACH',
                    trigger: 'SOURCE_SUPPORTED_BREAKER_MATCH',
                    evidenceRefs: uniqueOrdered([...breaker.evidenceRefs, `predicate:${breaker.predicateId}`]),
                    reasonCodes: uniqueOrdered([...breaker.reasonCodes, 'BREAKER_PREDICATE_MATCHED']),
                });
            } else if (breakerIncompleteHeld) {
                const uReasons = uniqueOrdered([
                    ...breaker.reasonCodes,
                    ...breaker.blockedOperands,
                    'BREAKER_INCOMPLETE_EVIDENCE_HELD',
                ]);
                reasonCodes.push(...uReasons);
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH') ? 'FULLY_SATISFIED_THANH_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'BREAKER_INCOMPLETE_EVIDENCE_HELD',
                    evidenceRefs: uniqueOrdered([...breaker.evidenceRefs, `predicate:${breaker.predicateId}`]),
                    reasonCodes: uReasons,
                });
            } else {
                adverseSignalsWithoutBreaker.push(`unsourced_breaker:${breaker.predicateId}`);
                reasonCodes.push('ADVERSE_SIGNAL_WITHOUT_SOURCE_SUPPORTED_BREAKER');
                if (!activeStates.includes('PARTIALLY_SATISFIED') && !activeStates.includes('FULLY_SATISFIED_THANH_CACH')) {
                    activeStates.push('PARTIALLY_SATISFIED');
                }
            }
        } else if (breaker.specified && breaker.status === U) {
            const uReasons = uniqueOrdered([...breaker.reasonCodes, ...breaker.blockedOperands, 'BREAKER_UNRESOLVED']);
            reasonCodes.push(...uReasons);
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'EXPLICITLY_UNRESOLVED',
                trigger: 'BREAKER_EVALUATION_UNRESOLVED',
                evidenceRefs: uniqueOrdered([...breaker.evidenceRefs, `predicate:${breaker.predicateId}`]),
                reasonCodes: uReasons,
            });
        }
        if (!breakerMatched && adverseSignals.length > 0) {
            adverseSignalsWithoutBreaker.push(...adverseSignals);
            reasonCodes.push('ADVERSE_SIGNALS_PRESERVED_WITHOUT_AUTO_PHA_CACH');
        }
    }

    // Step 4: Transformation (Invariant 3: polarity contrast != Bien Cach without sourceSupported transform)
    let transformationMatched = false;
    const polarityContrastsWithoutTransformation = [];
    if (structurallyActive) {
        if (transformation.specified && transformation.status === M) {
            if (transformation.sourceSupported) {
                transformationMatched = true;
                activeStates.push('FORMATION_TRANSFORMED_BIEN_CACH');
                transitions.push({
                    fromState: breakerMatched ? 'FORMATION_BROKEN_PHA_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'FORMATION_TRANSFORMED_BIEN_CACH',
                    trigger: 'SOURCE_SUPPORTED_TRANSFORMATION_MATCH',
                    evidenceRefs: uniqueOrdered([...transformation.evidenceRefs, `predicate:${transformation.predicateId}`]),
                    reasonCodes: uniqueOrdered([...transformation.reasonCodes, 'BIEN_CACH_TRANSFORMATION_MATCHED']),
                });
            } else {
                polarityContrastsWithoutTransformation.push(`unsourced_transformation:${transformation.predicateId}`);
                reasonCodes.push('POLARITY_CONTRAST_WITHOUT_SOURCE_SUPPORTED_TRANSFORMATION');
            }
        } else if (transformation.specified && transformation.status === U) {
            const uReasons = uniqueOrdered([...transformation.reasonCodes, ...transformation.blockedOperands, 'TRANSFORMATION_UNRESOLVED']);
            reasonCodes.push(...uReasons);
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'EXPLICITLY_UNRESOLVED',
                trigger: 'TRANSFORMATION_EVALUATION_UNRESOLVED',
                evidenceRefs: uniqueOrdered([...transformation.evidenceRefs, `predicate:${transformation.predicateId}`]),
                reasonCodes: uReasons,
            });
        }
        if (!transformationMatched && polarityContrastSignals.length > 0) {
            polarityContrastsWithoutTransformation.push(...polarityContrastSignals);
            reasonCodes.push('POLARITY_CONTRAST_PRESERVED_WITHOUT_AUTO_BIEN_CACH');
        }
    }

    // Step 5: Rescue / Cuu Giai (Invariant 4: break + rescue coexist without netting)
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
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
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
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: 'FORMATION_BROKEN_PHA_CACH',
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'RESCUE_INCOMPLETE_EVIDENCE_HELD',
                    evidenceRefs: uniqueOrdered([...rescue.evidenceRefs, `predicate:${rescue.predicateId}`]),
                    reasonCodes: incReasons,
                });
            } else if (rescue.hasExplicitTargets && !rescue.targetBreakerIds.includes(breaker.predicateId)) {
                rejectedRescueReasons.push('RESCUE_DOES_NOT_TARGET_ACTIVE_BREAKER');
                reasonCodes.push('RESCUE_DOES_NOT_TARGET_ACTIVE_BREAKER');
            } else {
                rescueMatched = true;
                activeStates.push('CUU_GIAI_RESTORED');
                transitions.push({
                    fromState: 'FORMATION_BROKEN_PHA_CACH',
                    toState: 'CUU_GIAI_RESTORED',
                    trigger: 'SOURCE_SUPPORTED_RESCUE_MATCH',
                    evidenceRefs: uniqueOrdered([...rescue.evidenceRefs, `predicate:${rescue.predicateId}`]),
                    reasonCodes: uniqueOrdered([
                        ...rescue.reasonCodes,
                        'CUU_GIAI_RESCUE_MATCHED',
                        'COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST',
                    ]),
                });
                reasonCodes.push('COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST');
            }
        } else if (rescue.status === U) {
            const uReasons = uniqueOrdered([...rescue.reasonCodes, ...rescue.blockedOperands, 'RESCUE_UNRESOLVED']);
            reasonCodes.push(...uReasons);
            const breakerRelevantForRescue = breakerMatched || breaker.status === U || breakerIncompleteHeld;
            if (breakerRelevantForRescue) {
                if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
                transitions.push({
                    fromState: breakerMatched ? 'FORMATION_BROKEN_PHA_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'EXPLICITLY_UNRESOLVED',
                    trigger: 'RESCUE_EVALUATION_UNRESOLVED',
                    evidenceRefs: uniqueOrdered([...rescue.evidenceRefs, `predicate:${rescue.predicateId}`]),
                    reasonCodes: uReasons,
                });
            }
        }
    }

    const dedupActiveStates = uniqueOrdered(activeStates);
    const hasUnresolved = dedupActiveStates.includes('EXPLICITLY_UNRESOLVED');
    const bothBreakAndRescueActive = breakerMatched && rescueMatched;
    const contradictorySignalsCoexisting = Boolean(
        bothBreakAndRescueActive
        || (breakerMatched && transformationMatched)
        || (reinforcementMatched && (breakerMatched || adverseSignalsWithoutBreaker.length > 0))
        || (dedupActiveStates.includes('FULLY_SATISFIED_THANH_CACH') && (adverseSignalsWithoutBreaker.length > 0 || polarityContrastsWithoutTransformation.length > 0))
    );

    // Determine primary summary label while keeping ALL activeStates non-netted
    let primaryLifecycleState = 'EXPLICITLY_UNRESOLVED';
    if (dedupActiveStates.includes('NOT_APPLICABLE')) {
        primaryLifecycleState = 'NOT_APPLICABLE';
    } else if (hasUnresolved && !breakerMatched && !transformationMatched && !rescueMatched) {
        primaryLifecycleState = 'EXPLICITLY_UNRESOLVED';
    } else if (bothBreakAndRescueActive) {
        primaryLifecycleState = 'CUU_GIAI_RESTORED';
    } else if (breakerMatched) {
        primaryLifecycleState = 'FORMATION_BROKEN_PHA_CACH';
    } else if (transformationMatched) {
        primaryLifecycleState = 'FORMATION_TRANSFORMED_BIEN_CACH';
    } else if (rescueMatched) {
        primaryLifecycleState = 'CUU_GIAI_RESTORED';
    } else if (hasUnresolved) {
        primaryLifecycleState = 'EXPLICITLY_UNRESOLVED';
    } else if (dedupActiveStates.includes('FULLY_SATISFIED_THANH_CACH')) {
        primaryLifecycleState = 'FULLY_SATISFIED_THANH_CACH';
    } else if (dedupActiveStates.includes('PARTIALLY_SATISFIED')) {
        primaryLifecycleState = 'PARTIALLY_SATISFIED';
    } else if (dedupActiveStates.includes('BASE_STRUCTURAL_PRESENT')) {
        primaryLifecycleState = 'BASE_STRUCTURAL_PRESENT';
    }

    const allBlockedOperands = uniqueSorted([
        ...baseStructure.blockedOperands,
        ...establishment.blockedOperands,
        ...reinforcement.blockedOperands,
        ...breaker.blockedOperands,
        ...transformation.blockedOperands,
        ...rescue.blockedOperands,
    ]);

    return deepFreeze({
        ok: true,
        formationId,
        definitionId,
        name,
        primaryLifecycleState,
        activeStates: dedupActiveStates,
        axes: {
            baseStructure: { status: baseStructure.status, satisfied: baseMatch, evidenceRefs: baseStructure.evidenceRefs },
            fullSatisfaction: { status: establishment.status, satisfied: estMatch && extraUnresolvedReasons.length === 0, evidenceRefs: establishment.evidenceRefs },
            reinforcement: { status: reinforcement.status, matched: reinforcementMatched, sourceSupported: reinforcement.sourceSupported, evidenceRefs: reinforcement.evidenceRefs },
            breaker: { status: breaker.status, matched: breakerMatched, sourceSupported: breaker.sourceSupported, evidenceRefs: breaker.evidenceRefs },
            transformation: { status: transformation.status, matched: transformationMatched, sourceSupported: transformation.sourceSupported, evidenceRefs: transformation.evidenceRefs },
            rescue: { status: rescue.status, matched: rescueMatched, sourceSupported: rescue.sourceSupported, evidenceRefs: rescue.evidenceRefs },
            unresolved: { present: hasUnresolved, reasonCodes: uniqueOrdered(reasonCodes), blockedOperands: allBlockedOperands, blockingContracts },
        },
        transitions,
        preservedEvidence: {
            adverseSignalsWithoutBreaker: uniqueOrdered(adverseSignalsWithoutBreaker),
            polarityContrastsWithoutTransformation: uniqueOrdered(polarityContrastsWithoutTransformation),
            rejectedRescueReasons: uniqueOrdered(rejectedRescueReasons),
            bothBreakAndRescueActive,
            contradictorySignalsCoexisting,
        },
        invariantsVerified: {
            primaryStarsAloneNeverThanhCach: !(baseMatch && !estMatch && dedupActiveStates.includes('FULLY_SATISFIED_THANH_CACH')),
            singleAdverseStarNeverAutoPhaCach: !(breakerMatched && !breaker.sourceSupported),
            polarityContrastNeverAutoBienCach: !(transformationMatched && !transformation.sourceSupported),
            noFalseRescueWithoutSourceSupportedTargetedBreaker: !rescueMatched || (
                breakerMatched
                && rescue.sourceSupported
                && !rescue.partial
                && rescue.evidenceComplete
                && rescue.blockedOperands.length === 0
                && extraUnresolvedReasons.length === 0
                && (!rescue.hasExplicitTargets || rescue.targetBreakerIds.includes(breaker.predicateId))
            ),
            allTransitionsCarryEvidenceRefs: transitions.every((t) => Array.isArray(t.evidenceRefs) && t.evidenceRefs.length > 0),
        },
        bothBreakAndRescuePreserved: !bothBreakAndRescueActive || (dedupActiveStates.includes('FORMATION_BROKEN_PHA_CACH') && dedupActiveStates.includes('CUU_GIAI_RESTORED')),
        contradictoryEvidencePreserved: true,
        reasonCodes: uniqueOrdered(reasonCodes),
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// Shared Declarative Phase Specs (86 formations: 75 shared executable + 2 split + 9 D-7)
// ============================================================================

function phaseSpec({ predicateId, ast, sourceSupported = true, evidenceRefs = [], blockingContracts = [], targetBreakerIds = null }) {
    return {
        predicateId,
        ast,
        sourceSupported,
        evidenceRefs,
        blockingContracts,
        ...(Array.isArray(targetBreakerIds) ? { targetBreakerIds } : {}),
    };
}

function buildCombo46Breaker12PalaceTptcAst() {
    return {
        op: 'or',
        items: PALACE_FUNCTION_ORDER.map((palaceId) => ({
            op: 'and',
            items: [
                { op: 'stars_in_zone', target: palaceId, starIds: ['van_khuc', 'cu_mon'], at: 'target', quantifier: 'all' },
                { op: 'branch', target: palaceId, branches: ['Ngọ', 'Tuất'] },
                { op: 'stars_in_zone', target: palaceId, starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
            ],
        })),
    };
}

const W1_EXT_BY_ID = new Map(FORMATION_DEFINITIONS_W1_EXT_33.map((d) => [d.formationId, d]));

const FLAGSHIP_PHASE_SPECS = [
    {
        formationId: 'combo_28',
        definitionId: 'FD-P3-28',
        name: 'Phiếm Thủy Đào Hoa',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P3-28:base',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Hợi', 'Tý'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang'], at: 'target', quantifier: 'all' }] },
                evidenceRefs: ['docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt#T1-PHU-GIAI-84'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P3-28:establishment',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Hợi', 'Tý'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'target', quantifier: 'any' }] },
                evidenceRefs: ['docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt#T1-PHU-GIAI-84', 'docs/knowledge/decisions/phiem-thuy-dao-hoa.json#T1-DECISION-28'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_07',
        definitionId: 'FD-V07A',
        name: 'Cự Nhật Đồng Cung',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V07:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'any' },
                evidenceRefs: ['docs/knowledge/passages/cu-nhat-dong-cung/span.txt#phu-giai/88'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V07:establishment',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/passages/cu-nhat-dong-cung/span.txt#phu-giai/88'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_12',
        definitionId: 'FD-V12A',
        name: 'Tham Vũ Đồng Hành',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V12A:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/passages/tham-vu-dong-hanh/span.txt#phu-giai/83'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V12A:establishment',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Sửu', 'Mùi'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' }] },
                evidenceRefs: ['docs/knowledge/passages/tham-vu-dong-hanh/span.txt#phu-giai/83'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_55',
        definitionId: 'FD-V55A',
        name: 'Nhật Lệ Trung Thiên',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V55A:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/passages/nhat-le-trung-thien/span.txt#phu-giai/70'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V55A:establishment',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Ngọ'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' }] },
                evidenceRefs: ['docs/knowledge/passages/nhat-le-trung-thien/span.txt#phu-giai/70'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'patterns-19',
        definitionId: 'W3-PURE-01-PATTERNS-19',
        name: 'Phụ Bật Giáp Mệnh',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'patterns-19:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'flanking', quantifier: 'any' }, evidenceRefs: ['w1_tongyuan_E.txt:L168'] }),
            establishment: phaseSpec({ predicateId: 'patterns-19:establishment', ast: { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] }, evidenceRefs: ['w1_tongyuan_E.txt:L168', 'w1_shisi_A.txt:L21-25'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'patterns-20',
        definitionId: 'W3-PURE-02-PATTERNS-20',
        name: 'Xương Khúc Giáp Mệnh',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'patterns-20:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['van_xuong', 'van_khuc'], at: 'flanking', quantifier: 'any' }, evidenceRefs: ['w1_shisi_A.txt:L21-25'] }),
            establishment: phaseSpec({ predicateId: 'patterns-20:establishment', ast: { op: 'flank_split', target: 'menh', starIds: ['van_xuong', 'van_khuc'] }, evidenceRefs: ['w1_shisi_A.txt:L21-25'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'dinggui-04',
        definitionId: 'W3-PURE-03-DINGGUI-04',
        name: 'Nguyệt Sinh Thương Hải',
        school: 'W1_QUANSHU',
        anchors: ['dien_trach'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'dinggui-04:base', ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_am'], at: 'target', quantifier: 'all' }, evidenceRefs: ['w1_dingju_C.txt:L36'] }),
            establishment: phaseSpec({ predicateId: 'dinggui-04:establishment', ast: { op: 'and', items: [{ op: 'branch', target: 'dien_trach', branches: ['Tý'] }, { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_am'], at: 'target', quantifier: 'all' }] }, evidenceRefs: ['w1_dingju_C.txt:L36'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'dinggui-05',
        definitionId: 'W3-PURE-04-DINGGUI-05',
        name: 'Phụ Bật Củng Chủ',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'dinggui-05:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, evidenceRefs: ['w1_dingju_C.txt:L37'] }),
            establishment: phaseSpec({
                predicateId: 'dinggui-05:establishment',
                ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, { op: 'or', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }, { op: 'flank_split', target: 'menh', starIds: ['ta_phu', 'huu_bat'] }] }] },
                evidenceRefs: ['w1_dingju_C.txt:L37'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'dinggui-18',
        definitionId: 'W3-PURE-05-DINGGUI-18',
        name: 'Vũ Khúc Thủ Viên',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'dinggui-18:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' }, evidenceRefs: ['w1_dingju_C.txt:L43'] }),
            establishment: phaseSpec({ predicateId: 'dinggui-18:establishment', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mão'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc'], at: 'target', quantifier: 'all' }] }, evidenceRefs: ['w1_dingju_C.txt:L43'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'dingfu-03',
        definitionId: 'W3-PURE-06-DINGFU-03',
        name: 'Tài Lộc Giáp Mã',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'dingfu-03:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' }, evidenceRefs: ['w1_dingju_C.txt:L30'] }),
            establishment: phaseSpec({ predicateId: 'dingfu-03:establishment', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' }, { op: 'flank_split', target: 'menh', starIds: ['vu_khuc', 'loc_ton'] }] }, evidenceRefs: ['w1_dingju_C.txt:L30'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'dingfu-05',
        definitionId: 'W3-PURE-07-DINGFU-05',
        name: 'Nhật Nguyệt Chiếu Bích',
        school: 'W1_QUANSHU',
        anchors: ['dien_trach'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'dingfu-05:base', ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' }, evidenceRefs: ['w1_dingju_C.txt:L31'] }),
            establishment: phaseSpec({ predicateId: 'dingfu-05:establishment', ast: { op: 'stars_in_zone', target: 'dien_trach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'all' }, evidenceRefs: ['w1_dingju_C.txt:L31'] }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_01',
        definitionId: 'FD-01',
        name: 'Tử Phủ Đồng Cung',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_01:base',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' }] },
                evidenceRefs: ['docs/knowledge/passages/tu-phu-dong-cung/span.txt#phu-giai/57', 'A3-SPEC-WM22-01'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_01:establishment',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Dần', 'Thân'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] },
                evidenceRefs: ['A3-SPEC-WM22-01#establishment'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_01:reinforcement',
                ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] },
                evidenceRefs: ['A3-SPEC-WM22-01#loc_ton_tptc'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_01:breaker_6sat',
                ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }] },
                evidenceRefs: ['WAVE25_COMBO01_BREAKER_AST#6sat', 'A3-SPEC-WM22-01#breaker'],
            }),
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_01:rescue_loc_tam_hoa',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                        { op: 'or', items: [{ op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' }, { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', target: 'menh', at: 'tam_phuong_tu_chinh' }, { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'tam_phuong_tu_chinh' }] },
                    ],
                },
                evidenceRefs: ['A3-SPEC-WM22-01#transformation_or_restoration'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
                targetBreakerIds: ['combo_01:breaker_6sat'],
            }),
        },
    },
    {
        formationId: 'combo_10',
        definitionId: 'W3-DISP-03-COMBO_10',
        name: 'Nhật Chiếu Lôi Môn',
        school: 'W1_QUANSHU',
        anchors: ['menh', 'quan_loc'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'combo_10:base', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mão'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-04#base'] }),
            establishment: phaseSpec({ predicateId: 'combo_10:establishment', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mão'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' }, { op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }] }, evidenceRefs: ['A3-SPEC-WM22-04#establishment'] }),
            reinforcement: phaseSpec({ predicateId: 'combo_10:reinforcement', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mão'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' }, { op: 'birth_stem', stems: ['Ất', 'Tân', 'Nhâm', 'Quý', 'Mậu'], mode: 'include' }, { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }] }, evidenceRefs: ['A3-SPEC-WM22-04#reinforcement'] }),
            breaker: phaseSpec({ predicateId: 'combo_10:breaker', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Mão'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' }, { op: 'or', items: [{ op: 'birth_time', bucket: 'NIGHT', boundaryPolicy: 'DN_AGREE_STRICT' }, { op: 'tu_hoa_on_star', huaId: 'hoa_ky', sourceStarId: 'thai_duong', target: 'menh', at: 'tam_phuong_tu_chinh' }] }] }, evidenceRefs: ['A3-SPEC-WM22-04#breaker'], blockingContracts: ['MDC-D3/1#FORMATIONS'] }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_15',
        definitionId: 'W3-GATED-01-COMBO_15',
        name: 'Thạch Trung Ẩn Ngọc',
        school: 'W1_QUANSHU',
        anchors: ['menh', 'than'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_15:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }] },
                        { op: 'and', items: [{ op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }] },
                    ],
                },
                evidenceRefs: ['W1-SHISI-A-90-92', 'W1-TONGYUAN-E-77', 'W3-GATED-01-COMBO_15'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_15:establishment',
                ast: W1_EXT_BY_ID.get('combo_15').condition,
                evidenceRefs: ['W1-SHISI-A-90-92', 'W1-TONGYUAN-E-77', 'W3-GATED-01-COMBO_15'],
                blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_15:reinforcement',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] },
                        { op: 'and', items: [{ op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'than', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] },
                    ],
                },
                evidenceRefs: ['W1-SHISI-A-90-92', 'W1-TONGYUAN-E-77'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_15:breaker',
                ast: {
                    op: 'and',
                    items: [
                        {
                            op: 'or',
                            items: [
                                { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }] },
                                { op: 'and', items: [{ op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] }, { op: 'stars_in_zone', target: 'than', starIds: ['cu_mon'], at: 'target', quantifier: 'all' }] },
                            ],
                        },
                        { op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'include' },
                    ],
                },
                evidenceRefs: ['W1-TONGYUAN-E-77'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_22',
        definitionId: 'W3-DISP-09-COMBO_22',
        name: 'Tài Ấm Giáp Ấn',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'combo_22:base', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' }, { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' }, { op: 'relative_offset_branch', target: 'menh', starIds: ['thien_luong'], offset: 1, quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-07#base'] }),
            establishment: phaseSpec({ predicateId: 'combo_22:establishment', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' }, { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' }, { op: 'relative_offset_branch', target: 'menh', starIds: ['thien_luong'], offset: 1, quantifier: 'all' }, { op: 'or', items: [{ op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: -1, quantifier: 'all' }, { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: 1, quantifier: 'all' }] }] }, evidenceRefs: ['A3-SPEC-WM22-07#establishment'], blockingContracts: ['MDC-D3/1#FORMATIONS'] }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_22:breaker_hinh_ky_giap_an',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: -1, quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['kinh_duong', 'thien_hinh'], offset: 1, quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['A3-SPEC-WM22-07#breaker'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_22:transform_loc_ton_kinh_duong',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' },
                        { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: -1, quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                evidenceRefs: ['A3-SPEC-WM22-07#transformation_or_restoration'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_41a',
        definitionId: 'FD-41A',
        name: 'Kình Dương Nhập Miếu',
        school: 'TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_41a:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'A3-W16-COMBO41-SPLIT#combo_41a_establishment',
                    'docs/knowledge/passages/kinh-duong-nhap-mieu/span.txt',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L48',
                ],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_41a:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'A3-W16-COMBO41-SPLIT#combo_41a_establishment',
                    'docs/knowledge/passages/kinh-duong-nhap-mieu/span.txt',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L48',
                ],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_41a:breaker_host_scoped',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'target' },
                            ],
                        },
                    ],
                },
                evidenceRefs: [
                    'A3-W16-COMBO41-SPLIT#combo_41a_breaker_host_scoped',
                    'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt:L32',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_41a:transform_duong_hoa_tumo',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'hoa_tinh'], at: 'target', quantifier: 'all' },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' } },
                    ],
                },
                evidenceRefs: [
                    'A3-W16-COMBO41-SPLIT#combo_41a_duong_hoa_tumo_transform',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt:L163-164',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:L128',
                ],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_41b',
        definitionId: 'WF24-41B',
        name: 'Mã Đầu Đới Tiễn',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_41b:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L108-109',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L79-80',
                ],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_41b:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                        { op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'include' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_dong', 'tham_lang'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L108-109',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L88',
                    'A3-SPEC-WM22-12#establishment',
                ],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_41b:breaker',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' },
                        { op: 'tu_hoa_on_star', huaId: 'hoa_ky', target: 'menh', at: 'target' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L79-80',
                    'A3-SPEC-WM22-12#breaker',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_44',
        definitionId: 'W3-GATED-02-COMBO_44',
        name: 'Đế Ngộ Hung Đồ',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_44:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_44:establishment',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: 'tu_vi', target: 'menh' },
                            ],
                        },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'combo_44:bien_cach_moral_corruption',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: 'tu_vi', target: 'menh' },
                                { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: 'tu_vi', target: 'menh' },
                            ],
                        },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L40',
                    'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:L217-218',
                    'W3-GATED-02-COMBO_44',
                ],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_46',
        definitionId: 'W3-DISP-14-COMBO_46',
        name: 'Khúc Ám Đồng Cung',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_46:base',
                ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' },
                evidenceRefs: ['A3-W16-COMBO46-PARITY#establishment_any_palace', 'WS1:365,367'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_46:establishment',
                ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' },
                evidenceRefs: ['A3-W16-COMBO46-PARITY#establishment_any_palace', 'WS1:365,367'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_46:breaker_12_palace_tptc',
                ast: buildCombo46Breaker12PalaceTptcAst(),
                evidenceRefs: ['A3-W16-COMBO46-PARITY#breaker_existing_12_palace_tptc_ast', 'WS1:365,367', 'IZ2:403'],
            }),
            transformation: null,
            rescue: null,
        },
    },
];

// Derive remaining source-backed Tan Bien formations from FORMATION_LIFECYCLE_METADATA_23 + TRUSTED_FORMATION_DEFINITIONS
const DEF_BY_ID = new Map(TRUSTED_FORMATION_DEFINITIONS.map((d) => [d.definitionId, d]));

const PHASE5C_TB_LIFECYCLE_SPECS = [
    {
        formationId: 'combo_05',
        definitionId: 'FD-V05A',
        name: 'Nhật Nguyệt Tịnh Minh',
        school: 'T1_TAN_BIEN',
        anchors: ['menh', 'quan_loc'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V05A:base',
                ast: DEF_BY_ID.get('FD-V05A').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt#19.2.15', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L37-42'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V05A:establishment',
                ast: DEF_BY_ID.get('FD-V05A').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt#19.2.15', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L37-42'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'FD-V05A:breaker_q19_5',
                ast: DEF_BY_ID.get('FD-V05A').qualifiers[0].tree,
                evidenceRefs: ['docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt#19.5'],
                blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_19',
        definitionId: 'FD-P3-19',
        name: 'Lộc Mã Giao Trì',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P3-19:base',
                ast: DEF_BY_ID.get('FD-P3-19').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/loc-ma-giao-tri/span.txt#1'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P3-19:establishment',
                ast: DEF_BY_ID.get('FD-P3-19').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/loc-ma-giao-tri/span.txt#1', 'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L14-15'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_19:breaker_companion_q3_t1_ma',
                ast: {
                    op: 'and',
                    items: [
                        DEF_BY_ID.get('FD-P3-19').readings[0].condition,
                        {
                            op: 'or',
                            items: [
                                { op: 'marker', markers: ['tuan', 'triet'], target: 'menh', scope: 'target' },
                                { op: 'stars_in_zone', target: 'menh', starIds: ['thien_hinh'], at: 'target', quantifier: 'all' },
                                { op: 'branch', target: 'menh', branches: ['Hợi'] },
                            ],
                        },
                    ],
                },
                evidenceRefs: [
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L21-22',
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L25-26',
                    'docs/knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt#L27',
                ],
                blockingContracts: ['SP-01'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_26',
        definitionId: 'FD-V26A',
        name: 'Mã Lạc Không Vong',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-V26A:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-V26A:establishment',
                ast: DEF_BY_ID.get('FD-V26A').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_26:rescue_cross_school_19_5_vs_w1',
                ast: DEF_BY_ID.get('FD-V26A').qualifiers?.[0]?.tree ?? { op: 'undefined_set', label: 'nhiều sao sáng sủa tốt đẹp (T1 19.5 vs W1 vô dụng)', evidenceRef: 'w1_dingju_C.txt:L53-55' },
                evidenceRefs: ['docs/knowledge/passages/ma-lac-khong-vong/span.txt', 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
    {
        formationId: 'combo_27',
        definitionId: 'FD-P3-27',
        name: 'Cự Hỏa Kình Dương',
        school: 'T1_TAN_BIEN',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P3-27:base',
                ast: DEF_BY_ID.get('FD-P3-27').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P3-27:establishment',
                ast: DEF_BY_ID.get('FD-P3-27').readings[0].condition,
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'combo_27:bien_cach_many_bad_stars',
                ast: DEF_BY_ID.get('FD-P3-27').qualifiers?.[0]?.tree ?? { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc', evidenceRef: 'docs/knowledge/passages/cu-hoa-kinh-duong/span.txt' },
                evidenceRefs: ['docs/knowledge/passages/cu-hoa-kinh-duong/span.txt'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
            rescue: null,
        },
    },
];

FLAGSHIP_PHASE_SPECS.push(...PHASE5C_TB_LIFECYCLE_SPECS);
const FLAGSHIP_IDS = new Set(FLAGSHIP_PHASE_SPECS.map((s) => s.formationId));

const Q195_BREAKER_COMBO_IDS = new Set(['combo_11', 'combo_38']);

const DERIVED_TB_PHASE_SPECS = FORMATION_LIFECYCLE_METADATA_23
    .filter((meta) => !FLAGSHIP_IDS.has(meta.combinationId))
    .map((meta) => {
        const def = DEF_BY_ID.get(meta.definitionIds[0]);
        const primaryReading = def?.readings?.[0];
        const conditionAst = primaryReading?.condition ?? { op: 'unresolved', detail: 'NO_PRIMARY_CONDITION' };
        const exclusionAst = primaryReading?.exclusion ?? null;
        const q195Tree = Q195_BREAKER_COMBO_IDS.has(meta.combinationId) ? (def?.qualifiers?.[0]?.tree ?? null) : null;
        const evRef = `${meta.spanFile}#${meta.locator}`;
        return {
            formationId: meta.combinationId,
            definitionId: meta.definitionIds[0],
            name: meta.nameVi,
            school: 'T1_TAN_BIEN',
            anchors: meta.anchors,
            phases: {
                baseStructure: phaseSpec({
                    predicateId: `${meta.definitionIds[0]}:base`,
                    ast: conditionAst,
                    sourceSupported: true,
                    evidenceRefs: [evRef],
                }),
                establishment: phaseSpec({
                    predicateId: `${meta.definitionIds[0]}:establishment`,
                    ast: conditionAst,
                    sourceSupported: true,
                    evidenceRefs: [evRef],
                }),
                reinforcement: null,
                breaker: exclusionAst
                    ? phaseSpec({
                        predicateId: `${meta.definitionIds[0]}:breaker`,
                        ast: exclusionAst,
                        sourceSupported: true,
                        evidenceRefs: [evRef],
                    })
                    : (q195Tree
                        ? phaseSpec({
                            predicateId: `${meta.definitionIds[0]}:breaker_q19_5`,
                            ast: q195Tree,
                            sourceSupported: true,
                            evidenceRefs: [`${meta.spanFile}#19.5`],
                            blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
                        })
                        : null),
                transformation: null,
                rescue: null,
            },
        };
    });

// Safe-Gated 7 remaining from FORMATION_DEFINITIONS_SAFE_GATED_9 (combo_15, combo_44 are in FLAGSHIP_PHASE_SPECS)
const SAFE_GATED_REMAINING_SPECS = [
    {
        formationId: 'combo_45',
        definitionId: 'W3-GATED-03-COMBO_45',
        name: 'Nhật Nguyệt Tật Ách',
        school: 'W1_QUANSHU',
        anchors: ['tat_ach', 'menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_45:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'tat_ach', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong', 'thai_am'], at: 'target', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L152', 'W3-GATED-03-COMBO_45'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_45:establishment',
                ast: W1_EXT_BY_ID.get('combo_45').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:L152', 'W3-GATED-03-COMBO_45'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dinggui-01',
        definitionId: 'W3-GATED-04-DINGGUI-01',
        name: 'Nhật Nguyệt Giáp Mệnh',
        school: 'W1_QUANSHU',
        anchors: ['menh', 'than'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-01:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['thai_duong', 'thai_am'] },
                        { op: 'flank_split', target: 'than', starIds: ['thai_duong', 'thai_am'] },
                    ],
                },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L35', 'w1_gusui_F.txt:L33-36'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P8-OPS'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-01:establishment',
                ast: W1_EXT_BY_ID.get('dinggui-01').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L35', 'w1_gusui_F.txt:L33-36', 'W3-GATED-04-DINGGUI-01'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dinggui-22',
        definitionId: 'W3-GATED-05-DINGGUI-22',
        name: 'Quyền Lộc Sinh Phùng',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-22:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', sourceStarId: null, target: 'menh' },
                        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', sourceStarId: null, target: 'menh' },
                    ],
                },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L47', 'W3-GATED-05-DINGGUI-22'],
                blockingContracts: ['MDC-D3/1#L-10'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-22:establishment',
                ast: W1_EXT_BY_ID.get('dinggui-22').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L47', 'W3-GATED-05-DINGGUI-22'],
                blockingContracts: ['MDC-D1-D6/1#D1', 'MDC-D3/1#L-10'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dingpin-01',
        definitionId: 'W3-GATED-06-DINGPIN-01',
        name: 'Sinh Bất Phùng Thời',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingpin-01:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['liem_trinh'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L52', 'W3-GATED-06-DINGPIN-01'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingpin-01:establishment',
                ast: W1_EXT_BY_ID.get('dingpin-01').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L52', 'W3-GATED-06-DINGPIN-01'],
                blockingContracts: ['SP-01'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dingpin-05',
        definitionId: 'W3-GATED-07-DINGPIN-05',
        name: 'Tài Dữ Tù Cừu',
        school: 'W1_QUANSHU',
        anchors: ['menh', 'than'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingpin-05:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['vu_khuc', 'liem_trinh'], at: 'target', quantifier: 'any' },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54', 'W3-GATED-07-DINGPIN-05'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingpin-05:establishment',
                ast: W1_EXT_BY_ID.get('dingpin-05').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54', 'W3-GATED-07-DINGPIN-05'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dingpin-06',
        definitionId: 'W3-GATED-08-DINGPIN-06',
        name: 'Nhất Sinh Cô Bần',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingpin-06:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['pha_quan'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54', 'W3-GATED-08-DINGPIN-06'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingpin-06:establishment',
                ast: W1_EXT_BY_ID.get('dingpin-06').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L54', 'W3-GATED-08-DINGPIN-06'],
                blockingContracts: ['MDC-D1-D6/1#D1'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dingpin-08',
        definitionId: 'W3-GATED-09-DINGPIN-08',
        name: 'Lưỡng Trùng Hoa Cái',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingpin-08:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L55', 'W3-GATED-09-DINGPIN-08'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingpin-08:establishment',
                ast: W1_EXT_BY_ID.get('dingpin-08').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L55', 'W3-GATED-09-DINGPIN-08'],
                blockingContracts: ['MDC-D3/1#L-10'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
];

// Remaining 20 Disputed Natal Specs from FORMATION_DEFINITIONS_DISPUTED_24
// (combo_10, combo_22, combo_46 are in FLAGSHIP_PHASE_SPECS; combo_21 is in TEMPORAL_D7_PHASE_SPECS_9)
const DISPUTED_REMAINING_20_SPECS = [
    {
        formationId: 'combo_02',
        definitionId: 'W3-DISP-01-COMBO_02',
        name: 'Tử Phủ Vũ Tướng',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_02:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                evidenceRefs: ['w1_tongyuan_D.txt:L29', 'w1_gusui_F.txt:L118-119', 'WF12-01'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_02:establishment',
                ast: W1_EXT_BY_ID.get('combo_02').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_tongyuan_D.txt:L29', 'W3-DISP-01-COMBO_02#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_02:reinforcement',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                evidenceRefs: ['w1_tongyuan_D.txt:L29', 'WF12-01#SUPPORTING_WEALTH'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_02:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                        { op: 'cluster', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', min: 2, setRef: 'luc_sat' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['WF12-01#BRK_01_LUC_SAT_AND_BRK_02_HOA_KY'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_02:transformation_xuong_khuc_khoa',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['van_xuong', 'van_khuc'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                        { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' } },
                    ],
                },
                evidenceRefs: ['WF12-01#TRANS_SPECIALIST_XUONG_KHUC_KHOA_AUTONOMY'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: phaseSpec({
                predicateId: 'combo_02:rescue_ta_huu_loc',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                        {
                            op: 'or',
                            items: [
                                { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                            ],
                        },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' } },
                    ],
                },
                evidenceRefs: ['WF12-01#RST_TA_HUU_LOC_CONTAINMENT'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
                targetBreakerIds: ['combo_02:breaker'],
            }),
        },
    },
    {
        formationId: 'combo_04',
        definitionId: 'W3-DISP-02-COMBO_04',
        name: 'Sát Phá Tham',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_04:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat', 'pha_quan', 'tham_lang'], at: 'tam_hop', quantifier: 'all' },
                evidenceRefs: ['w1_gusui_F.txt:L125-126', 'w1_gusui_G.txt:L157', 'WF12-02'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_04:establishment',
                ast: W1_EXT_BY_ID.get('combo_04').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['W3-DISP-02-COMBO_04#W1_QUANSHU'],
                blockingContracts: ['MDC-D1-D6/1#D1', 'MDC-D7/1'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_04:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                        { op: 'cluster', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', min: 2, setRef: 'khong_kiep' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L71', 'WF12-02#BRK_01_02_03'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_04:rescue_tu_tuong_loc_ton',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['that_sat'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_tuong'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' } },
                    ],
                },
                evidenceRefs: ['w1_tongyuan_E.txt:L101', 'WF12-02#RST_01'],
                targetBreakerIds: ['combo_04:breaker'],
            }),
        },
    },
    {
        formationId: 'combo_13',
        definitionId: 'W3-DISP-04-COMBO_13',
        name: 'Hỏa Tham',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh', 'than'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_13:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'hoa_tinh'], at: 'tam_hop', quantifier: 'all' },
                evidenceRefs: ['w1_tongyuan_E.txt:L29', 'w1_gusui_F.txt:L104-105', 'WF12-04'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_13:establishment',
                ast: W1_EXT_BY_ID.get('combo_13').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_F.txt:L104-105', 'w1_dingju_C.txt:L43', 'W3-DISP-04-COMBO_13#W1_QUANSHU'],
                blockingContracts: ['MDC-D1-D6/1#D1'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_13:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L105', 'WF12-04#BRK_01_COUNTER'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_13:transformation_tu_mo_clean',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'hoa_tinh'], at: 'target', quantifier: 'all' },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' } },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L104-105', 'WF12-04#TRANS_02'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_14',
        definitionId: 'W3-DISP-05-COMBO_14',
        name: 'Linh Tham',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_14:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'linh_tinh'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['w1_gusui_F.txt:L94-95', 'w1_tongyuan_E.txt:L29', 'WF12-05'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_14:establishment',
                ast: W1_EXT_BY_ID.get('combo_14').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_F.txt:L94-95', 'W3-DISP-05-COMBO_14#W1_QUANSHU'],
                blockingContracts: ['MDC-D1-D6/1#D1'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_14:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L94-95', 'WF12-05#BRK_01_COUNTER'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_14:transformation_tu_mo_or_ty_clean',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Tý', 'Sửu', 'Thìn', 'Mùi', 'Tuất'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'linh_tinh'], at: 'target', quantifier: 'all' },
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' } },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L94-95', 'WF12-05#TRANS_02'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_16',
        definitionId: 'W3-DISP-06-COMBO_16',
        name: 'Tam Kỳ Gia Hội',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_16:base',
                ast: { op: 'tu_hoa', starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                evidenceRefs: ['w1_gusui_F.txt:L82-83', 'W3-DISP-06-COMBO_16'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_16:establishment',
                ast: W1_EXT_BY_ID.get('combo_16').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_F.txt:L82-83', 'W3-DISP-06-COMBO_16#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_16:reinforcement',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                evidenceRefs: ['w1_gusui_F.txt:L83'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_16:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'], at: 'target', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_gusui_F.txt:L68', 'WF12-07#BRK'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_17',
        definitionId: 'W3-DISP-07-COMBO_17',
        name: 'Song Lộc Triều Viên',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_17:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
                evidenceRefs: ['w1_tongyuan_E.txt:L184-186', 'w1_gusui_G.txt:L93-94', 'W3-DISP-07-COMBO_17'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_17:establishment',
                ast: W1_EXT_BY_ID.get('combo_17').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_G.txt:L93-94', 'W3-DISP-07-COMBO_17#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_17:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'menh_or_opposite' },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L55', 'w1_tongyuan_E.txt:L185', 'WF16-01'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_23',
        definitionId: 'W3-DISP-10-COMBO_23',
        name: 'Mệnh Lý Phùng Không',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_23:base',
                ast: { op: 'no_major', target: 'menh' },
                evidenceRefs: ['w1_gusui_G.txt:L77-78', 'W3-DISP-10-COMBO_23'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_23:establishment',
                ast: W1_EXT_BY_ID.get('combo_23').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_G.txt:L77-78', 'W3-DISP-10-COMBO_23#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_23:breaker',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_kiep'], at: 'tam_hop', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_hop' },
                    ],
                },
                evidenceRefs: ['w1_gusui_G.txt:L78', 'WF16-02'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: phaseSpec({
                predicateId: 'combo_23:rescue',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'], at: 'target', quantifier: 'any' },
                evidenceRefs: ['w1_gusui_G.txt:L78', 'WF16-02'],
                targetBreakerIds: ['combo_23:breaker'],
            }),
        },
    },
    {
        formationId: 'combo_30',
        definitionId: 'W3-DISP-11-COMBO_30',
        name: 'Nhật Nguyệt Tàng Huy',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_30:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'star_on_branch', starIds: ['thai_duong'], branches: ['Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu'] },
                        { op: 'star_on_branch', starIds: ['thai_am'], branches: ['Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'] },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L53', 'w1_dingju_C.txt:L83', 'W3-DISP-11-COMBO_30'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_30:establishment',
                ast: W1_EXT_BY_ID.get('combo_30').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_dingju_C.txt:L53', 'W3-DISP-11-COMBO_30#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_30:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_gusui_G.txt:L136', 'WF12-09'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: phaseSpec({
                predicateId: 'combo_30:transformation_cat_hoa_cong_chieu',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'not', item: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' } },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa', starIds: ['hoa_loc'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                                { op: 'tu_hoa', starIds: ['hoa_quyen'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                                { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                            ],
                        },
                    ],
                },
                evidenceRefs: ['w1_gusui_G.txt:L136', 'WF12-09#TRANS_05'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_35',
        definitionId: 'W3-DISP-12-COMBO_35',
        name: 'Thiên Ất Củng Mệnh',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh', 'than'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_35:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_khoi', 'thien_viet'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'stars_in_zone', target: 'than', starIds: ['thien_khoi', 'thien_viet'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L39', 'w1_gusui_F.txt:L99', 'W3-DISP-12-COMBO_35'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_35:establishment',
                ast: W1_EXT_BY_ID.get('combo_35').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_dingju_C.txt:L39', 'w1_gusui_F.txt:L99', 'W3-DISP-12-COMBO_35#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_35:breaker',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_hinh'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'menh_or_opposite' },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L107', 'WF16-03'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_37',
        definitionId: 'W3-DISP-13-COMBO_37',
        name: 'Văn Tinh Củng Mệnh',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_37:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['van_xuong', 'van_khuc'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                evidenceRefs: ['w1_gusui_F.txt:L158-159', 'W3-DISP-13-COMBO_37'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_37:establishment',
                ast: W1_EXT_BY_ID.get('combo_37').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_F.txt:L158-159', 'W3-DISP-13-COMBO_37#W1_QUANSHU'],
            }),
            reinforcement: phaseSpec({
                predicateId: 'combo_37:reinforcement_hoa_khoa',
                ast: { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                evidenceRefs: ['w1_tongyuan_D.txt:L156', 'WF16-04'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            breaker: phaseSpec({
                predicateId: 'combo_37:breaker',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                evidenceRefs: ['w1_tongyuan_D.txt:L170', 'WF16-04'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_47',
        definitionId: 'W3-DISP-15-COMBO_47',
        name: 'Thiên Cơ Tỵ Hợi',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_47:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Tỵ', 'Dậu', 'Sửu', 'Hợi'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_co'], at: 'target', quantifier: 'all' },
                    ],
                },
                evidenceRefs: ['w1_tongyuan_D.txt:L104', 'derived-juan2.txt:L147', 'W3-DISP-15-COMBO_47'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_47:establishment',
                ast: W1_EXT_BY_ID.get('combo_47').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_tongyuan_D.txt:L104', 'derived-juan2.txt:L147', 'W3-DISP-15-COMBO_47#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_47:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['derived-juan2.txt:L147', 'WF16-08'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_50',
        definitionId: 'W3-DISP-16-COMBO_50',
        name: 'Lộ Bàng Mai Thi',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh', 'thien_di'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_50:base',
                ast: W1_EXT_BY_ID.get('combo_50').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_G.txt:L216-217', 'w1_tongyuan_E.txt:L100', 'W3-DISP-16-COMBO_50'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_50:establishment',
                ast: W1_EXT_BY_ID.get('combo_50').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_G.txt:L216-217', 'w1_tongyuan_E.txt:L100', 'W3-DISP-16-COMBO_50#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_50:breaker',
                ast: { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                evidenceRefs: ['w1_tongyuan_E.txt:L100', 'WF16-09'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_53',
        definitionId: 'W3-DISP-17-COMBO_53',
        name: 'Cát Xứ Tàng Hung',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_53:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton', 'hoa_loc'], at: 'tam_hop', quantifier: 'any' },
                evidenceRefs: ['w1_dingju_C.txt:L75', 'w1_tongyuan_E.txt:L185', 'W3-DISP-17-COMBO_53'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_53:establishment',
                ast: W1_EXT_BY_ID.get('combo_53').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_dingju_C.txt:L75', 'W3-DISP-17-COMBO_53#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-D7/1'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_53:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'menh_or_opposite' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dia_khong'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L75', 'WF12-11'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_56',
        definitionId: 'W3-DISP-18-COMBO_56',
        name: 'Chúng Thủy Triều Đông',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_56:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão', 'Dậu'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['dai_hao', 'tieu_hao'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['w1_gusui_G.txt:L214', 'W3-DISP-18-COMBO_56#T1_TAN_BIEN'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_56:establishment',
                ast: W1_EXT_BY_ID.get('combo_56').schoolProfiles.T1_TAN_BIEN.condition,
                evidenceRefs: ['W3-DISP-18-COMBO_56#T1_TAN_BIEN', 'WF12-12'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_56:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'target', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['WF12-12#BRK_01_02'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'combo_62',
        definitionId: 'W3-DISP-19-COMBO_62',
        name: 'Đồng Lương Tỵ Hợi',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'combo_62:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Tỵ', 'Hợi'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_dong', 'thien_luong'], at: 'target', quantifier: 'any' },
                    ],
                },
                evidenceRefs: ['w1_tongyuan_D.txt:L76', 'w1_gusui_F.txt:L44', 'W3-DISP-19-COMBO_62'],
            }),
            establishment: phaseSpec({
                predicateId: 'combo_62:establishment',
                ast: W1_EXT_BY_ID.get('combo_62').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_tongyuan_D.txt:L76', 'W3-DISP-19-COMBO_62#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'combo_62:breaker',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_hinh', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' },
                        { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'tam_phuong_tu_chinh' },
                    ],
                },
                evidenceRefs: ['w1_tongyuan_D.txt:L76', 'WF16-10'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'patterns-21',
        definitionId: 'W3-DISP-20-PATTERNS_21',
        name: 'Khôi Việt Giáp Mệnh',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'patterns-21:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['thien_khoi', 'thien_viet'] },
                evidenceRefs: ['w1_tongyuan_E.txt:L159', 'w1_shisi_A.txt:L21-25', 'W3-DISP-20-PATTERNS_21'],
            }),
            establishment: phaseSpec({
                predicateId: 'patterns-21:establishment',
                ast: W1_EXT_BY_ID.get('patterns-21').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_tongyuan_E.txt:L159', 'w1_shisi_A.txt:L21-25', 'W3-DISP-20-PATTERNS_21#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'patterns-27',
        definitionId: 'W3-DISP-21-PATTERNS_27',
        name: 'Hỏa Linh Giáp Mệnh',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'patterns-27:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh'] },
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34', 'W3-DISP-21-PATTERNS_27'],
            }),
            establishment: phaseSpec({
                predicateId: 'patterns-27:establishment',
                ast: W1_EXT_BY_ID.get('patterns-27').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34', 'W3-DISP-21-PATTERNS_27#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'patterns-27:bien_cach_giap_ky',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh'] },
                        {
                            op: 'or',
                            items: [
                                { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'target' },
                                { op: 'tu_hoa', starIds: ['hoa_ky'], target: 'menh', at: 'flanking' },
                            ],
                        },
                    ],
                },
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            rescue: phaseSpec({
                predicateId: 'patterns-27:cuu_giai_cat_da_thuong_kha',
                ast: { op: 'undefined_set', label: 'cát đa thượng khả (吉多尚可)', evidenceRef: 'w1_shisi_A.txt:L30-34 / w1_tongyuan_E.txt:L151' },
                evidenceRefs: ['w1_tongyuan_E.txt:L151', 'w1_shisi_A.txt:L30-34'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
    {
        formationId: 'dinggui-08',
        definitionId: 'W3-DISP-22-DINGGUI_08',
        name: 'Lộc Mã Bội Ấn',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-08:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma', 'thien_tuong'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['w1_dingju_C.txt:L38', 'W3-DISP-22-DINGGUI_08'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-08:establishment',
                ast: {
                    op: 'or',
                    items: Object.values(W1_EXT_BY_ID.get('dinggui-08').schoolProfiles).map((p) => p.condition),
                },
                evidenceRefs: ['w1_dingju_C.txt:L38', 'W3-DISP-22-DINGGUI_08'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dinggui-25',
        definitionId: 'W3-DISP-23-DINGGUI_25',
        name: 'Minh Lộc Ám Lộc',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dinggui-25:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'nhi_hop', quantifier: 'all' },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L49', 'w1_gusui_G.txt:L118-119', 'W3-DISP-23-DINGGUI_25'],
            }),
            establishment: phaseSpec({
                predicateId: 'dinggui-25:establishment',
                ast: W1_EXT_BY_ID.get('dinggui-25').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_gusui_G.txt:L118-119', 'w1_shisi_A.txt:L13', 'W3-DISP-23-DINGGUI_25#W1_QUANSHU'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
    {
        formationId: 'dingfu-02',
        definitionId: 'W3-DISP-24-DINGFU_02',
        name: 'Nhật Nguyệt Giáp Tài',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh', 'tai_bach'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'dingfu-02:base',
                ast: {
                    op: 'or',
                    items: [
                        { op: 'flank_split', target: 'menh', starIds: ['thai_duong', 'thai_am'] },
                        { op: 'flank_split', target: 'tai_bach', starIds: ['thai_duong', 'thai_am'] },
                    ],
                },
                evidenceRefs: ['w1_dingju_C.txt:L29', 'w1_tongyuan_H.txt:L53', 'W3-DISP-24-DINGFU_02'],
            }),
            establishment: phaseSpec({
                predicateId: 'dingfu-02:establishment',
                ast: W1_EXT_BY_ID.get('dingfu-02').schoolProfiles.W1_QUANSHU.condition,
                evidenceRefs: ['w1_dingju_C.txt:L29', 'w1_tongyuan_H.txt:L53', 'W3-DISP-24-DINGFU_02#W1_QUANSHU'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
];

// Capture-bound (11) & Unsourced-peer (2) formations: sourceSupported strictly false,
// never emit FULLY_SATISFIED_THANH_CACH (held at EXPLICITLY_UNRESOLVED when geometry matches).
const CAPTURE_AND_UNSOURCED_13_SPECS = [
    {
        formationId: 'combo_08',
        definitionId: 'FD-C08',
        name: 'Dương Lương Xương Lộc',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C08:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Tý'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_luong'], at: 'target', quantifier: 'all' },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'opposite', quantifier: 'all' },
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C08'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C08:establishment',
                ast: DEF_BY_ID.get('FD-C08').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C08'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_20',
        definitionId: 'FD-C20',
        name: 'Hùng Tú Triều Viên',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C20:base',
                ast: DEF_BY_ID.get('FD-C20').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C20'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C20:establishment',
                ast: DEF_BY_ID.get('FD-C20').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C20'],
            }),
            reinforcement: null,
            breaker: phaseSpec({
                predicateId: 'FD-C20:breaker',
                ast: DEF_BY_ID.get('FD-C20').readings[0].exclusion,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C20'],
            }),
            transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_24',
        definitionId: 'FD-C24',
        name: 'Kình Đà Hiệp Kỵ',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C24:base',
                ast: { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C24'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C24:establishment',
                ast: DEF_BY_ID.get('FD-C24').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C24'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_29',
        definitionId: 'FD-C29',
        name: 'Phong Lưu Thái Trượng',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C29:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Dần'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C29'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C29:establishment',
                ast: DEF_BY_ID.get('FD-C29').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C29'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_39',
        definitionId: 'FD-C39',
        name: 'Thọ Tinh Nhập Miếu',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C39:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Ngọ'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thien_luong'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C39'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C39:establishment',
                ast: DEF_BY_ID.get('FD-C39').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C39'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_40',
        definitionId: 'FD-C40',
        name: 'Anh Tinh Nhập Miếu',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C40:base',
                ast: DEF_BY_ID.get('FD-C40').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C40'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C40:establishment',
                ast: DEF_BY_ID.get('FD-C40').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C40'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_43',
        definitionId: 'FD-C43',
        name: 'Giáp Đệ Đăng Khoa',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C43:base',
                ast: { op: 'tu_hoa', starIds: ['hoa_khoa'], target: 'menh', at: 'target' },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C43'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C43:establishment',
                ast: DEF_BY_ID.get('FD-C43').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C43'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_49',
        definitionId: 'FD-C49',
        name: 'Cự Phùng Tứ Sát',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C49:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon'], at: 'target', quantifier: 'all' },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C49'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C49:establishment',
                ast: DEF_BY_ID.get('FD-C49').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C49'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_57',
        definitionId: 'FD-P57',
        name: 'Không Kiếp Giáp Mệnh',
        school: 'LEGACY_CATALOG_PEER',
        anchors: ['menh'],
        evidenceHoldReason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN',
        evidenceHoldContract: 'PRIMARY_SOURCE_REQUIRED',
        authorizationStatus: 'UNSOURCED_PEER_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P57:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] },
                sourceSupported: false,
                evidenceRefs: ['catalogV1.js#FD-P57'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P57:establishment',
                ast: DEF_BY_ID.get('FD-P57').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV1.js#FD-P57'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_58',
        definitionId: 'FD-P58',
        name: 'Kình Đà Giáp Mệnh',
        school: 'LEGACY_CATALOG_PEER',
        anchors: ['menh'],
        evidenceHoldReason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN',
        evidenceHoldContract: 'PRIMARY_SOURCE_REQUIRED',
        authorizationStatus: 'UNSOURCED_PEER_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-P58:base',
                ast: { op: 'flank_any', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                sourceSupported: false,
                evidenceRefs: ['definitions.js#FD-P58'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-P58:establishment',
                ast: DEF_BY_ID.get('FD-P58').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['definitions.js#FD-P58'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_60',
        definitionId: 'FD-C60A',
        name: 'Cơ Cự Đồng Lâm',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C60:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Mão', 'Dậu'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thien_co'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C60A', 'catalogV2.js#FD-C60B'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C60:establishment',
                ast: {
                    op: 'or',
                    items: [
                        DEF_BY_ID.get('FD-C60A').readings[0].condition,
                        DEF_BY_ID.get('FD-C60B').readings[0].condition,
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C60A', 'catalogV2.js#FD-C60B'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_61',
        definitionId: 'FD-C61',
        name: 'Thủy Trừng Quế Ngạc',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C61:base',
                ast: {
                    op: 'and',
                    items: [
                        { op: 'branch', target: 'menh', branches: ['Tý'] },
                        { op: 'stars_in_zone', target: 'menh', starIds: ['thai_am'], at: 'target', quantifier: 'all' },
                    ],
                },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C61'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C61:establishment',
                ast: DEF_BY_ID.get('FD-C61').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C61'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
    {
        formationId: 'combo_63',
        definitionId: 'FD-C63',
        name: 'Mệnh VCD Đắc Tam Không',
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        evidenceHoldContract: 'OD-SRC-TB-01',
        authorizationStatus: 'CAPTURE_BOUND_UNVERIFIED',
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'FD-C63:base',
                ast: { op: 'no_major', target: 'menh' },
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C63'],
            }),
            establishment: phaseSpec({
                predicateId: 'FD-C63:establishment',
                ast: DEF_BY_ID.get('FD-C63').readings[0].condition,
                sourceSupported: false,
                evidenceRefs: ['catalogV2.js#FD-C63'],
            }),
            reinforcement: null, breaker: null, transformation: null, rescue: null,
        },
    },
];

// 9 D-7 Temporal Formations (combo_21 + dingza-01..08), all fail-closed behind temporal_limit / MDC-D7/1.
const TEMPORAL_D7_CONFIGS = {
    combo_21: {
        definitionId: 'W3-DISP-08-COMBO_21',
        school: 'DUAL_SCHOOL_W1_AND_TRUNG_CHAU',
        anchors: ['menh'],
        evidenceRefs: ['w1_gusui_G.txt:L71-72', 'w1_tongyuan_D.txt:L174-175', 'W3-DISP-08-COMBO_21'],
        baseAst: W1_EXT_BY_ID.get('combo_21').schoolProfiles.W1_QUANSHU.condition,
        estAst: W1_EXT_BY_ID.get('combo_21').schoolProfiles.W1_QUANSHU.condition,
    },
    'dingza-01': {
        definitionId: 'D7-TEMP-DINGZA-01',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh', 'than'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L62'],
        baseAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', condition: 'weak_menh_than_AND_limit_meets(loc_ton, thien_ma)' },
        estAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', starIds: ['loc_ton', 'thien_ma'], at: 'target' },
    },
    'dingza-02': {
        definitionId: 'D7-TEMP-DINGZA-02',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L62'],
        baseAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', condition: 'W1 限背惡星而行吉地 (vs Qing 限破惡星)' },
        estAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', condition: 'W1 限背惡星而行吉地 (vs Qing 限破惡星)' },
    },
    'dingza-03': {
        definitionId: 'D7-TEMP-DINGZA-03',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L61'],
        baseAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', starIds: ['that_sat', 'loc_ton', 'thien_ma'], at: 'target' },
        estAst: { op: 'temporal_limit', scope: 'da_han|luu_nien', starIds: ['that_sat', 'loc_ton', 'thien_ma'], at: 'target', condition: 'limit_meets(that_sat, loc_ton, thien_ma, kong_wang)' },
    },
    'dingza-04': {
        definitionId: 'D7-TEMP-DINGZA-04',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L61'],
        baseAst: { op: 'temporal_limit', scope: 'da_han', ageMin: 40, condition: 'early_life_unfulfilled AND tomb_branch(Thìn|Tuất|Sửu|Mùi)' },
        estAst: { op: 'temporal_limit', scope: 'da_han', ageMin: 40, condition: 'early_life_unfulfilled AND tomb_branch(Thìn|Tuất|Sửu|Mùi)' },
    },
    'dingza-05': {
        definitionId: 'D7-TEMP-DINGZA-05',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L60'],
        baseAst: { op: 'temporal_limit', scope: 'da_han', sequence: 'consecutive', condition: '前限接後限連綿不分' },
        estAst: { op: 'temporal_limit', scope: 'da_han', sequence: 'consecutive', condition: '前限接後限連綿不分' },
    },
    'dingza-06': {
        definitionId: 'D7-TEMP-DINGZA-06',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L60'],
        baseAst: { op: 'temporal_limit', scope: 'luu_nien', sequence: 'alternating', condition: 'W1 水上駕屋: 一年好一年不好' },
        estAst: { op: 'temporal_limit', scope: 'luu_nien', sequence: 'alternating', condition: 'W1 水上駕屋: 一年好一年不好' },
    },
    'dingza-07': {
        definitionId: 'D7-TEMP-DINGZA-07',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L59'],
        baseAst: { op: 'temporal_limit', scope: 'da_han', condition: 'major_in_menh AND W1 限吉則發限衰不發' },
        estAst: { op: 'temporal_limit', scope: 'da_han', condition: 'major_in_menh AND W1 限吉則發限衰不發' },
    },
    'dingza-08': {
        definitionId: 'D7-TEMP-DINGZA-08',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L59'],
        baseAst: { op: 'temporal_limit', scope: 'da_han', condition: 'weak_menh AND auspicious_limit' },
        estAst: { op: 'temporal_limit', scope: 'da_han', condition: 'weak_menh AND auspicious_limit' },
    },
};

const TEMPORAL_D7_PHASE_SPECS_9 = TEMPORAL_D7_ISOLATED_FORMATIONS_9.map((t) => {
    const cfg = TEMPORAL_D7_CONFIGS[t.formationId];
    return {
        formationId: t.formationId,
        definitionId: cfg.definitionId,
        name: t.name,
        school: cfg.school,
        anchors: cfg.anchors,
        authorizationStatus: 'GATED_MDC_D7',
        phases: {
            baseStructure: phaseSpec({
                predicateId: `${t.formationId}:base`,
                ast: cfg.baseAst,
                evidenceRefs: cfg.evidenceRefs,
                blockingContracts: ['MDC-D7/1'],
            }),
            establishment: phaseSpec({
                predicateId: `${t.formationId}:establishment`,
                ast: cfg.estAst,
                evidenceRefs: cfg.evidenceRefs,
                blockingContracts: ['MDC-D7/1'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    };
});

export const SHARED_DECLARATIVE_PHASE_SPECS = deepFreeze([
    ...FLAGSHIP_PHASE_SPECS,
    ...DERIVED_TB_PHASE_SPECS,
    ...SAFE_GATED_REMAINING_SPECS,
    ...DISPUTED_REMAINING_20_SPECS,
    ...CAPTURE_AND_UNSOURCED_13_SPECS,
    ...TEMPORAL_D7_PHASE_SPECS_9,
]);

const MING_W1_BY_DEF_ID = new Map(FORMATION_DEFINITIONS_PHASE5B_MING_W1.map((d) => [d.definitionId, d]));

export const ADDITIVE_MING_W1_PHASE_SPECS = deepFreeze([
    {
        formationId: 'combo_57',
        definitionId: 'W3-W1-COMBO_57',
        name: 'Không Kiếp Giáp Mệnh (Minh W1)',
        school: 'W1_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:base',
                ast: { op: 'flank_split', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
            }),
            establishment: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:establishment',
                ast: MING_W1_BY_DEF_ID.get('W3-W1-COMBO_57').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'W3-W1-COMBO_57:bien_cach_giap_ky',
                ast: MING_W1_BY_DEF_ID.get('W3-W1-COMBO_57').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L30-34', 'W3-W1-COMBO_57'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            rescue: null,
        },
    },
    {
        formationId: 'combo_58',
        definitionId: 'W3-W1-COMBO_58',
        name: 'Kình Đà Giáp Mệnh (Minh W1)',
        school: 'W1_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:base',
                ast: { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] },
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
            }),
            establishment: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:establishment',
                ast: MING_W1_BY_DEF_ID.get('W3-W1-COMBO_58').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:bien_cach_duong_da_giap_ky',
                ast: MING_W1_BY_DEF_ID.get('W3-W1-COMBO_58').condition,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D3-NATAL'],
            }),
            rescue: phaseSpec({
                predicateId: 'W3-W1-COMBO_58:cuu_giai_loc_ton_mv_cat_tinh',
                ast: MING_W1_BY_DEF_ID.get('W3-W1-COMBO_58').exclusion,
                evidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:L26-30', 'W3-W1-COMBO_58'],
                blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
            }),
        },
    },
]);

const SCOPE007_MING_W1_BY_DEF_ID = new Map(FORMATION_DEFINITIONS_SCOPE007_MING_W1.map((d) => [d.definitionId, d]));

/**
 * Scope-007 additive lifecycle phase specs (separate from ADDITIVE_MING_W1_PHASE_SPECS length 2 and SHARED_DECLARATIVE_PHASE_SPECS length 86).
 * Historical W3-DISP-22-DINGGUI_08 stays untouched; W3-DISP-22-DINGGUI_08_V2 carries zero MDC-D3 block.
 */
export const ADDITIVE_SCOPE007_PHASE_SPECS = deepFreeze([
    {
        formationId: 'dinggui-08',
        definitionId: 'W3-DISP-22-DINGGUI_08_V2',
        name: 'Lộc Mã Bội Ấn (CW-62 Parse S1)',
        school: 'QUANSHU_MING_W1',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({
                predicateId: 'W3-DISP-22-DINGGUI_08_V2:base',
                ast: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma', 'thien_tuong'], at: 'target', quantifier: 'all' },
                evidenceRefs: ['w1_dingju_C.txt:L38', 'W3-DISP-22-DINGGUI_08_V2'],
            }),
            establishment: phaseSpec({
                predicateId: 'W3-DISP-22-DINGGUI_08_V2:establishment',
                ast: SCOPE007_MING_W1_BY_DEF_ID.get('W3-DISP-22-DINGGUI_08_V2').condition,
                evidenceRefs: ['w1_dingju_C.txt:L38', 'W3-DISP-22-DINGGUI_08_V2'],
                blockingContracts: ['MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62'],
            }),
            reinforcement: null,
            breaker: null,
            transformation: null,
            rescue: null,
        },
    },
]);

const META23_BY_ID = new Map(FORMATION_LIFECYCLE_METADATA_23.map((m) => [m.combinationId, m]));

function buildConflictVariantBSpec(definitionId, overrides = {}) {
    const def = DEF_BY_ID.get(definitionId);
    const meta = META23_BY_ID.get(def.formationId);
    const primaryReading = def.readings[0];
    const conditionAst = primaryReading.condition;
    const exclusionAst = primaryReading.exclusion ?? null;
    const sourceSupported = def.usage === 'source_bound';
    const evRefs = uniqueOrdered([
        primaryReading.evidenceRef,
        meta ? `${meta.spanFile}#${meta.locator}` : null,
        ...(overrides.extraEvidenceRefs ?? []),
    ]);
    const baseAst = overrides.baseAst ?? conditionAst;
    const estBlocking = overrides.establishmentBlockingContracts ?? [];
    const breakerPhase = overrides.breaker !== undefined
        ? overrides.breaker
        : (exclusionAst
            ? phaseSpec({
                predicateId: `${definitionId}:breaker`,
                ast: exclusionAst,
                sourceSupported,
                evidenceRefs: evRefs,
            })
            : null);

    return {
        formationId: def.formationId,
        definitionId,
        name: def.name,
        school: overrides.school ?? 'T1_TAN_BIEN',
        anchors: overrides.anchors ?? meta?.anchors ?? ['menh'],
        ...(overrides.evidenceHoldReason ? { evidenceHoldReason: overrides.evidenceHoldReason } : {}),
        phases: {
            baseStructure: phaseSpec({
                predicateId: `${definitionId}:base`,
                ast: baseAst,
                sourceSupported,
                evidenceRefs: evRefs,
                blockingContracts: overrides.baseBlockingContracts ?? [],
            }),
            establishment: phaseSpec({
                predicateId: `${definitionId}:establishment`,
                ast: conditionAst,
                sourceSupported,
                evidenceRefs: evRefs,
                blockingContracts: estBlocking,
            }),
            reinforcement: overrides.reinforcement ?? null,
            breaker: breakerPhase,
            transformation: overrides.transformation ?? null,
            rescue: overrides.rescue ?? null,
        },
    };
}

export const CONFLICT_VARIANT_B_PHASE_SPECS = deepFreeze([
    buildConflictVariantBSpec('FD-V05B', {
        extraEvidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:L37-42'],
        breaker: phaseSpec({
            predicateId: 'FD-V05B:breaker_q19_5',
            ast: DEF_BY_ID.get('FD-V05B').qualifiers[0].tree,
            evidenceRefs: [
                DEF_BY_ID.get('FD-V05B').readings[0].evidenceRef,
                'docs/knowledge/passages/nhat-nguyet-tinh-minh/span.txt#19.5',
            ],
            blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        }),
    }),
    buildConflictVariantBSpec('FD-V07B', {
        baseAst: { op: 'stars_in_zone', target: 'menh', starIds: ['cu_mon', 'thai_duong'], at: 'target', quantifier: 'any' },
    }),
    buildConflictVariantBSpec('FD-V11B', {
        breaker: phaseSpec({
            predicateId: 'FD-V11B:breaker_q19_5',
            ast: DEF_BY_ID.get('FD-V11B').qualifiers[0].tree,
            evidenceRefs: [
                DEF_BY_ID.get('FD-V11B').readings[0].evidenceRef,
                'docs/knowledge/passages/that-sat-trieu-dau/span.txt#19.5',
            ],
            blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        }),
    }),
    buildConflictVariantBSpec('FD-V12B', {
        baseAst: { op: 'stars_in_zone', target: 'menh', starIds: ['tham_lang', 'vu_khuc'], at: 'target', quantifier: 'all' },
    }),
    buildConflictVariantBSpec('FD-V26B', {
        baseAst: { op: 'stars_in_zone', target: 'menh', starIds: ['thien_ma'], at: 'target', quantifier: 'all' },
        extraEvidenceRefs: ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55'],
        establishmentBlockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        rescue: phaseSpec({
            predicateId: 'FD-V26B:rescue_cross_school_19_5_vs_w1',
            ast: DEF_BY_ID.get('FD-V26B').qualifiers?.[0]?.tree ?? {
                op: 'undefined_set',
                label: 'nhiều sao sáng sủa tốt đẹp (T1 19.5 vs W1 vô dụng)',
                evidenceRef: 'w1_dingju_C.txt:L53-55',
            },
            evidenceRefs: [
                DEF_BY_ID.get('FD-V26B').readings[0].evidenceRef,
                'docs/knowledge/passages/ma-lac-khong-vong/span.txt',
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:L53-55',
            ],
            blockingContracts: ['MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        }),
    }),
    buildConflictVariantBSpec('FD-V34B', {
        establishmentBlockingContracts: ['MDC-D1-D6/1#D1', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
    }),
    buildConflictVariantBSpec('FD-V38B', {
        breaker: phaseSpec({
            predicateId: 'FD-V38B:breaker_q19_5',
            ast: DEF_BY_ID.get('FD-V38B').qualifiers[0].tree,
            evidenceRefs: [
                DEF_BY_ID.get('FD-V38B').readings[0].evidenceRef,
                'docs/knowledge/passages/nhat-nguyet-dong-lam/span.txt#19.5',
            ],
            blockingContracts: ['SP-01', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'],
        }),
    }),
    buildConflictVariantBSpec('FD-V48B'),
    buildConflictVariantBSpec('FD-V55B', {
        baseAst: { op: 'stars_in_zone', target: 'menh', starIds: ['thai_duong'], at: 'target', quantifier: 'all' },
        establishmentBlockingContracts: ['MDC-D1-D6/1#D1'],
    }),
    buildConflictVariantBSpec('FD-C60B', {
        school: 'NAM_PHAI_TAN_BIEN_CAPTURE_ONLY',
        anchors: ['menh'],
        evidenceHoldReason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN',
        extraEvidenceRefs: ['catalogV2.js#FD-C60B'],
    }),
]);

const CANONICAL_PHASE_SPEC_BY_FORMATION_ID = new Map();
const PHASE_SPEC_BY_KEY = new Map();

function registerPhaseSpecKey(key, spec) {
    const existing = PHASE_SPEC_BY_KEY.get(key);
    if (existing && existing !== spec) {
        throw new Error(`Ambiguous lifecycle phase spec key: ${key}`);
    }
    PHASE_SPEC_BY_KEY.set(key, spec);
}

// Register definition IDs before the family and compatibility aliases. A key may
// repeat only as an alias of the same spec, never as a selector for two outcomes.
for (const spec of [
    ...SHARED_DECLARATIVE_PHASE_SPECS,
    ...ADDITIVE_MING_W1_PHASE_SPECS,
    ...ADDITIVE_SCOPE007_PHASE_SPECS,
    ...CONFLICT_VARIANT_B_PHASE_SPECS,
]) {
    registerPhaseSpecKey(spec.definitionId, spec);
}
for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) {
    registerPhaseSpecKey(spec.formationId, spec);
    CANONICAL_PHASE_SPEC_BY_FORMATION_ID.set(spec.formationId, spec);
}
for (const meta of FORMATION_LIFECYCLE_METADATA_23) {
    const spec = CANONICAL_PHASE_SPEC_BY_FORMATION_ID.get(meta.combinationId);
    if (spec) {
        for (const did of meta.definitionIds) {
            if (!PHASE_SPEC_BY_KEY.has(did)) registerPhaseSpecKey(did, spec);
        }
    }
}
for (const [alias, fid] of [
    ['WF24-41A', 'combo_41a'],
    ['WF16-05A', 'combo_41a'],
    ['WF16-05B', 'combo_41b'],
    ['WF16-07', 'combo_46'],
]) {
    const spec = CANONICAL_PHASE_SPEC_BY_FORMATION_ID.get(fid);
    if (spec) registerPhaseSpecKey(alias, spec);
}

const DISPUTED_EXT_BY_ID = new Map(
    FORMATION_DEFINITIONS_W1_EXT_33
        .filter((d) => d.conflictHold?.disputed === true)
        .map((d) => [d.formationId, d])
);

const W1_PURE_BY_ID = new Map(FORMATION_DEFINITIONS_W1_PURE_7.map((d) => [d.formationId, d]));

const TRUSTED_VARIANTS_BY_FORMATION_ID = new Map();
for (const def of TRUSTED_FORMATION_DEFINITIONS) {
    if (def.conflictHold || def.usage === 'capture_bound') {
        if (!TRUSTED_VARIANTS_BY_FORMATION_ID.has(def.formationId)) {
            TRUSTED_VARIANTS_BY_FORMATION_ID.set(def.formationId, []);
        }
        TRUSTED_VARIANTS_BY_FORMATION_ID.get(def.formationId).push(def);
    }
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function validateLifecycleEvalInputs(chartOrHandle, options, requireChart = true) {
    if (options !== undefined) {
        if (!isPlainRecord(options) || hasHostileDescriptors(options)) {
            return { ok: false, reasonCode: 'INVALID_EVALUATION_OPTIONS' };
        }
        for (const k of Object.keys(options)) {
            if (SPOOF_KEYS.has(k)) return { ok: false, reasonCode: 'AUTHORITY_SPOOF_REJECTED' };
            if (!ALLOWED_DYNAMIC_EVAL_OPTIONS.has(k)) return { ok: false, reasonCode: `UNKNOWN_EVALUATION_OPTION:${k}` };
        }
        if (options.schoolProfileId === 'MODERN_HEURISTIC_DO_NOT_ADOPT') {
            return { ok: false, reasonCode: 'QUARANTINED_SCHOOL_PROFILE_REJECTED' };
        }
        if (options.formationIds !== undefined) {
            if (!Array.isArray(options.formationIds)) {
                return { ok: false, reasonCode: 'INVALID_FORMATION_IDS' };
            }
            for (let i = 0; i < options.formationIds.length; i += 1) {
                if (!Object.hasOwn(options.formationIds, i)) {
                    return { ok: false, reasonCode: 'INVALID_FORMATION_IDS' };
                }
                const id = options.formationIds[i];
                if (typeof id !== 'string' || id.length === 0 || FORBIDDEN_PROTO_KEYS.has(id)) {
                    return { ok: false, reasonCode: 'INVALID_FORMATION_IDS' };
                }
            }
        }
    }
    if (requireChart) {
        const prepared = formationChartRecord(chartOrHandle);
        if (!prepared) {
            if (!isPlainRecord(chartOrHandle) || hasHostileDescriptors(chartOrHandle, new WeakSet(), 0, { count: 0 }, 16384, 16)) {
                return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
            }
        } else if (prepared.valid !== true) {
            return { ok: false, reasonCode: 'INVALID_PREPARED_HANDLE' };
        }
    }
    return { ok: true, safeOptions: options ?? {} };
}

function formatPhaseEval(phaseDef, res) {
    return {
        status: res.status,
        sourceSupported: phaseDef.sourceSupported,
        predicateId: phaseDef.predicateId,
        evidenceRefs: phaseDef.evidenceRefs,
        reasonCodes: res.reasonCode ? [res.reasonCode] : [],
        blockedOperands: (res.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean),
        matched: res.matched ?? [],
        missing: res.missing ?? [],
        blocked: res.blocked ?? [],
        blockingContracts: phaseDef.blockingContracts ?? [],
        ...(Array.isArray(phaseDef.targetBreakerIds) ? { targetBreakerIds: phaseDef.targetBreakerIds } : {}),
    };
}

function evalOptionalPhase(phaseDef, chartOrHandle, options, extCtx = null) {
    if (!phaseDef) return null;
    const res = evaluateExtAstTree(phaseDef.ast, chartOrHandle, options, extCtx);
    return formatPhaseEval(phaseDef, res);
}

function toLifecycleSignal(ev) {
    if (!ev) return null;
    return {
        status: ev.status,
        sourceSupported: ev.sourceSupported,
        predicateId: ev.predicateId,
        evidenceRefs: ev.evidenceRefs,
        reasonCodes: ev.reasonCodes,
        blockedOperands: ev.blockedOperands,
        ...(Array.isArray(ev.targetBreakerIds) ? { targetBreakerIds: ev.targetBreakerIds } : {}),
    };
}

function evaluateSchoolAndVariantOutcomes(spec, chartOrHandle, safeOptions, extCtx, {
    baseEval,
    reinfEval,
    brkEval,
    transEval,
    rscEval,
    canonicalLifecycle,
    geometryActiveForHold,
    extraUnresolvedReasons,
}) {
    const schoolOutcomes = {};
    const rawW1ExtDef = W1_EXT_BY_ID.get(spec.formationId);
    const w1ExtDef = rawW1ExtDef?.definitionId === spec.definitionId ? rawW1ExtDef : null;
    if (w1ExtDef?.schoolProfiles && typeof w1ExtDef.schoolProfiles === 'object') {
        const sortedSchoolIds = Object.keys(w1ExtDef.schoolProfiles).sort(compareStrings);
        for (const schoolId of sortedSchoolIds) {
            const prof = w1ExtDef.schoolProfiles[schoolId];
            const estRes = evaluateExtAstTree(prof.condition, chartOrHandle, safeOptions, extCtx);
            const estSignal = {
                status: estRes.status,
                sourceSupported: !spec.evidenceHoldReason,
                predicateId: `${spec.formationId}:${schoolId}:establishment`,
                evidenceRefs: [prof.evidenceRef ?? `${spec.definitionId}#${schoolId}`],
                reasonCodes: estRes.reasonCode ? [estRes.reasonCode] : [],
                blockedOperands: (estRes.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean),
            };

            let schoolBreakerSignal = toLifecycleSignal(brkEval);
            if (prof.exclusion) {
                const exclRes = evaluateExtAstTree(prof.exclusion, chartOrHandle, safeOptions, extCtx);
                const exclBlocked = (exclRes.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean);
                if (schoolBreakerSignal) {
                    const combinedStatus = kleeneOr([schoolBreakerSignal.status, exclRes.status]);
                    schoolBreakerSignal = {
                        ...schoolBreakerSignal,
                        status: combinedStatus,
                        sourceSupported: schoolBreakerSignal.sourceSupported || Boolean(prof.evidenceRef),
                        evidenceRefs: uniqueOrdered([...schoolBreakerSignal.evidenceRefs, prof.evidenceRef ?? `${spec.definitionId}#${schoolId}`]),
                        reasonCodes: uniqueOrdered([...schoolBreakerSignal.reasonCodes, ...(exclRes.reasonCode ? [exclRes.reasonCode] : [])]),
                        blockedOperands: uniqueSorted([...schoolBreakerSignal.blockedOperands, ...exclBlocked]),
                    };
                } else {
                    schoolBreakerSignal = {
                        status: exclRes.status,
                        sourceSupported: !spec.evidenceHoldReason,
                        predicateId: `${spec.formationId}:${schoolId}:breaker`,
                        evidenceRefs: [prof.evidenceRef ?? `${spec.definitionId}#${schoolId}`],
                        reasonCodes: exclRes.reasonCode ? [exclRes.reasonCode] : [],
                        blockedOperands: exclBlocked,
                    };
                }
            }

            const schoolLc = computeCanonicalLifecycleState({
                formationId: spec.formationId,
                definitionId: spec.definitionId,
                name: spec.name,
                school: schoolId,
                baseStructure: baseEval?.status === M ? toLifecycleSignal(baseEval) : estSignal,
                establishment: estSignal,
                reinforcement: toLifecycleSignal(reinfEval),
                breaker: schoolBreakerSignal,
                transformation: toLifecycleSignal(transEval),
                rescue: toLifecycleSignal(rscEval),
                adverseSignals: Array.isArray(safeOptions.adverseSignals) ? safeOptions.adverseSignals : [],
                polarityContrastSignals: Array.isArray(safeOptions.polarityContrastSignals) ? safeOptions.polarityContrastSignals : [],
                unresolvedReasons: extraUnresolvedReasons,
                blockingContracts: canonicalLifecycle.axes.unresolved.blockingContracts,
            });
            schoolOutcomes[schoolId] = {
                schoolId,
                profileStatus: prof.profileStatus ?? null,
                evidenceRef: prof.evidenceRef ?? null,
                primaryLifecycleState: schoolLc.primaryLifecycleState,
                activeStates: schoolLc.activeStates,
                axes: schoolLc.axes,
                reasonCodes: schoolLc.reasonCodes,
                blockedOperands: schoolLc.axes.unresolved.blockedOperands,
                contested: schoolLc.preservedEvidence.bothBreakAndRescueActive || schoolLc.preservedEvidence.contradictorySignalsCoexisting,
                winner: null,
                publication: 'WITHHELD',
                scoring: 'NONE',
                netting: false,
                interpretationAllowed: false,
            };
        }
    } else {
        const schoolKey = spec.school ?? 'UNSPECIFIED_SCHOOL';
        schoolOutcomes[schoolKey] = {
            schoolId: schoolKey,
            profileStatus: spec.authorizationStatus ?? 'SOURCE_BOUND_STRUCTURAL',
            evidenceRef: spec.phases.establishment?.evidenceRefs?.[0] ?? null,
            primaryLifecycleState: canonicalLifecycle.primaryLifecycleState,
            activeStates: canonicalLifecycle.activeStates,
            axes: canonicalLifecycle.axes,
            reasonCodes: canonicalLifecycle.reasonCodes,
            blockedOperands: canonicalLifecycle.axes.unresolved.blockedOperands,
            contested: canonicalLifecycle.preservedEvidence.bothBreakAndRescueActive || canonicalLifecycle.preservedEvidence.contradictorySignalsCoexisting,
            winner: null,
            publication: 'WITHHELD',
            scoring: 'NONE',
            netting: false,
            interpretationAllowed: false,
        };
    }

    const variantOutcomes = {};
    const variants = TRUSTED_VARIANTS_BY_FORMATION_ID.get(spec.formationId) ?? [];
    if (variants.length >= 2) {
        const sortedVariants = [...variants].sort((a, b) => compareStrings(a.definitionId, b.definitionId));
        for (const vDef of sortedVariants) {
            const vReading = vDef.readings?.[0];
            if (!vReading) continue;
            const vEvRef = vReading.evidenceRef ?? vDef.source?.locator ?? vDef.definitionId;
            const vSpec = PHASE_SPEC_BY_KEY.get(vDef.definitionId) ?? null;
            let vLc;
            if (vSpec && vSpec === spec) {
                vLc = canonicalLifecycle;
            } else if (vSpec) {
                const vBaseEval = evalOptionalPhase(vSpec.phases.baseStructure, chartOrHandle, safeOptions, extCtx);
                const vEstPhase = vSpec.phases.establishment;
                const vEstEval = (vEstPhase && vBaseEval && vEstPhase.ast === vSpec.phases.baseStructure.ast)
                    ? {
                        ...vBaseEval,
                        sourceSupported: vEstPhase.sourceSupported,
                        predicateId: vEstPhase.predicateId,
                        evidenceRefs: [...vEstPhase.evidenceRefs],
                        reasonCodes: [...vBaseEval.reasonCodes],
                        blockedOperands: [...vBaseEval.blockedOperands],
                        matched: [...vBaseEval.matched],
                        missing: [...vBaseEval.missing],
                        blocked: [...vBaseEval.blocked],
                        blockingContracts: [...(vEstPhase.blockingContracts ?? [])],
                    }
                    : evalOptionalPhase(vEstPhase, chartOrHandle, safeOptions, extCtx);
                const vReinfEval = evalOptionalPhase(vSpec.phases.reinforcement, chartOrHandle, safeOptions, extCtx);
                const vBrkEval = evalOptionalPhase(vSpec.phases.breaker, chartOrHandle, safeOptions, extCtx);
                const vTransEval = evalOptionalPhase(vSpec.phases.transformation, chartOrHandle, safeOptions, extCtx);
                const vRscEval = evalOptionalPhase(vSpec.phases.rescue, chartOrHandle, safeOptions, extCtx);
                const vGeomActiveForHold = Boolean(
                    vSpec.evidenceHoldReason
                    && ((vBaseEval && vBaseEval.status !== N) || (vEstEval && vEstEval.status !== N))
                );
                const vHoldReasons = vGeomActiveForHold ? [vSpec.evidenceHoldReason] : [];
                const vBlockingContracts = uniqueSorted([
                    ...(vBaseEval?.status === U ? vBaseEval.blockingContracts : []),
                    ...(vEstEval?.status === U ? vEstEval.blockingContracts : []),
                    ...(vReinfEval?.status === U ? vReinfEval.blockingContracts : []),
                    ...(vBrkEval?.status === U ? vBrkEval.blockingContracts : []),
                    ...(vTransEval?.status === U ? vTransEval.blockingContracts : []),
                    ...(vRscEval?.status === U ? vRscEval.blockingContracts : []),
                    ...(vGeomActiveForHold && vSpec.evidenceHoldContract ? [vSpec.evidenceHoldContract] : []),
                ]);
                vLc = computeCanonicalLifecycleState({
                    formationId: vSpec.formationId,
                    definitionId: vSpec.definitionId,
                    name: vSpec.name,
                    school: vDef.attribution?.reviewer ?? vReading.origin ?? vSpec.school,
                    baseStructure: toLifecycleSignal(vBaseEval),
                    establishment: toLifecycleSignal(vEstEval),
                    reinforcement: toLifecycleSignal(vReinfEval),
                    breaker: toLifecycleSignal(vBrkEval),
                    transformation: toLifecycleSignal(vTransEval),
                    rescue: toLifecycleSignal(vRscEval),
                    adverseSignals: Array.isArray(safeOptions.adverseSignals) ? safeOptions.adverseSignals : [],
                    polarityContrastSignals: Array.isArray(safeOptions.polarityContrastSignals) ? safeOptions.polarityContrastSignals : [],
                    unresolvedReasons: vHoldReasons,
                    blockingContracts: vBlockingContracts,
                });
            } else {
                const vCond = evaluateExtAstTree(vReading.condition, chartOrHandle, safeOptions, extCtx);
                const vExcl = vReading.exclusion ? evaluateExtAstTree(vReading.exclusion, chartOrHandle, safeOptions, extCtx) : null;
                const vSourceSupported = vDef.usage === 'source_bound';
                const vHoldReasons = (!vSourceSupported && vCond.status !== N)
                    ? [spec.evidenceHoldReason ?? 'CAPTURE_BOUND_NO_VERBATIM_SPAN']
                    : [];
                vLc = computeCanonicalLifecycleState({
                    formationId: spec.formationId,
                    definitionId: vDef.definitionId,
                    name: vDef.name,
                    school: vDef.attribution?.reviewer ?? vReading.origin ?? spec.school,
                    baseStructure: {
                        status: vCond.status,
                        sourceSupported: vSourceSupported,
                        predicateId: `${vDef.definitionId}:base`,
                        evidenceRefs: [vEvRef],
                        reasonCodes: vCond.reasonCode ? [vCond.reasonCode] : [],
                        blockedOperands: (vCond.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean),
                    },
                    establishment: {
                        status: vCond.status,
                        sourceSupported: vSourceSupported,
                        predicateId: `${vDef.definitionId}:establishment`,
                        evidenceRefs: [vEvRef],
                        reasonCodes: vCond.reasonCode ? [vCond.reasonCode] : [],
                        blockedOperands: (vCond.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean),
                    },
                    breaker: vExcl ? {
                        status: vExcl.status,
                        sourceSupported: vSourceSupported,
                        predicateId: `${vDef.definitionId}:breaker`,
                        evidenceRefs: [vEvRef],
                        reasonCodes: vExcl.reasonCode ? [vExcl.reasonCode] : [],
                        blockedOperands: (vExcl.blocked ?? []).map((b) => b.reasonCode ?? b.operand).filter(Boolean),
                    } : null,
                    unresolvedReasons: vHoldReasons,
                });
            }
            variantOutcomes[vDef.definitionId] = {
                definitionId: vDef.definitionId,
                reviewer: vDef.attribution?.reviewer ?? vReading.origin ?? null,
                usage: vDef.usage,
                primaryLifecycleState: vLc.primaryLifecycleState,
                activeStates: vLc.activeStates,
                axes: vLc.axes,
                reasonCodes: vLc.reasonCodes,
                blockedOperands: vLc.axes.unresolved.blockedOperands,
                evidenceRef: vEvRef,
                winner: null,
                publication: 'WITHHELD',
                scoring: 'NONE',
                netting: false,
                interpretationAllowed: false,
            };
        }
    }

    const bySchoolStates = Object.fromEntries(
        Object.entries(schoolOutcomes).map(([k, v]) => [k, v.primaryLifecycleState])
    );
    const byVariantStates = Object.fromEntries(
        Object.entries(variantOutcomes).map(([k, v]) => [k, v.primaryLifecycleState])
    );
    const uniqueSchoolStates = uniqueOrdered(Object.values(bySchoolStates));
    const uniqueVariantStates = uniqueOrdered(Object.values(byVariantStates));
    const schoolSignature = (s) => `${s.primaryLifecycleState}|base:${s.axes.baseStructure.satisfied}|full:${s.axes.fullSatisfaction.satisfied}|brk:${s.axes.breaker.matched}|res:${s.axes.rescue.matched}`;
    const variantSignature = (v) => `${v.primaryLifecycleState}|${v.activeStates.join(',')}`;
    const uniqueSchoolSignatures = new Set(Object.values(schoolOutcomes).map(schoolSignature));
    const uniqueVariantSignatures = new Set(Object.values(variantOutcomes).map(variantSignature));
    const divergesOnChart = (
        uniqueSchoolStates.length > 1
        || uniqueVariantStates.length > 1
        || uniqueSchoolSignatures.size > 1
        || uniqueVariantSignatures.size > 1
    );
    const rawDisputedExt = DISPUTED_EXT_BY_ID.get(spec.formationId);
    const hasDisputedProfiles = rawDisputedExt?.definitionId === spec.definitionId || Object.keys(variantOutcomes).length > 1;
    const disagreementReasons = [];
    if (uniqueSchoolStates.length > 1 || uniqueSchoolSignatures.size > 1) disagreementReasons.push('SCHOOL_LIFECYCLE_DIVERGENCE');
    if (uniqueVariantStates.length > 1 || uniqueVariantSignatures.size > 1) disagreementReasons.push('CONFLICT_VARIANT_DIVERGENCE');
    if (hasDisputedProfiles && !divergesOnChart) disagreementReasons.push('CONFLICT_HOLD_UNDECIDED');

    const schoolDisagreement = {
        hasDisputedProfiles,
        divergesOnChart,
        divergentStates: uniqueOrdered([...uniqueSchoolStates, ...uniqueVariantStates]),
        bySchool: bySchoolStates,
        byVariant: byVariantStates,
        winner: null,
        reasonCodes: disagreementReasons,
    };

    const allSchoolBlocked = Object.values(schoolOutcomes).flatMap((s) => s.blockedOperands);
    const allVariantBlocked = Object.values(variantOutcomes).flatMap((v) => v.blockedOperands);
    const combinedBlockedOperands = uniqueSorted([
        ...canonicalLifecycle.axes.unresolved.blockedOperands,
        ...allSchoolBlocked,
        ...allVariantBlocked,
    ]);

    const contested = divergesOnChart
        || canonicalLifecycle.preservedEvidence.bothBreakAndRescueActive
        || canonicalLifecycle.preservedEvidence.contradictorySignalsCoexisting;
    let contradictionStatus = 'CONSISTENT';
    if (contested) {
        contradictionStatus = 'CONTESTED';
    } else if (canonicalLifecycle.axes.unresolved.present || geometryActiveForHold) {
        contradictionStatus = 'EXPLICITLY_UNRESOLVED';
    } else if (canonicalLifecycle.primaryLifecycleState === 'NOT_APPLICABLE') {
        contradictionStatus = 'NOT_APPLICABLE';
    }

    return {
        schoolOutcomes,
        variantOutcomes,
        schoolDisagreement,
        contradictionStatus,
        contested,
        blockedOperands: combinedBlockedOperands,
    };
}

function resolveAstNodeByLeafPath(ast, leafPath) {
    if (!ast || typeof ast !== 'object' || typeof leafPath !== 'string' || !leafPath.startsWith('$')) return null;
    const cleanPath = leafPath.replace(/[:@].*$/, '');
    if (cleanPath === '$') return ast;
    let cur = ast;
    const suffix = cleanPath.slice(1);
    const tokens = suffix.match(/\.items\[\d+\]|\.item/g) ?? [];
    if (tokens.join('') !== suffix) return null;
    for (const tok of tokens) {
        if (!cur || typeof cur !== 'object') return null;
        if (tok === '.item') {
            cur = cur.item;
        } else {
            const idx = Number(tok.slice(7, -1));
            cur = Array.isArray(cur.items) ? cur.items[idx] : null;
        }
    }
    return cur && typeof cur === 'object' ? cur : null;
}

function extractActiveAnchors(spec, baseEval, estEval, chartOrHandle) {
    const chosen = estEval?.status === M
        ? { def: spec.phases.establishment, evalRes: estEval }
        : (baseEval?.status === M ? { def: spec.phases.baseStructure, evalRes: baseEval } : null);
    if (!chosen || !chosen.def || !Array.isArray(chosen.evalRes.matched)) return [];
    const chartObj = formationChartRecord(chartOrHandle)?.chart
        ?? (chartOrHandle && typeof chartOrHandle === 'object' && Array.isArray(chartOrHandle.palaces) ? chartOrHandle : null);
    const matchedTargets = new Set();
    for (const fact of chosen.evalRes.matched) {
        if (!fact || typeof fact !== 'object') continue;
        if (typeof fact.target === 'string' && fact.target.length > 0) matchedTargets.add(fact.target);
        if (typeof fact.palaceA === 'string' && fact.palaceA.length > 0) matchedTargets.add(fact.palaceA);
        if (typeof fact.palaceB === 'string' && fact.palaceB.length > 0) matchedTargets.add(fact.palaceB);
        if (Array.isArray(fact.palaces)) {
            for (const p of fact.palaces) if (typeof p === 'string' && p.length > 0) matchedTargets.add(p);
        }
        const leafNode = resolveAstNodeByLeafPath(chosen.def.ast, fact.leafPath);
        if (leafNode) {
            if (typeof leafNode.target === 'string' && leafNode.target.length > 0) matchedTargets.add(leafNode.target);
            if (typeof leafNode.palaceA === 'string' && leafNode.palaceA.length > 0) matchedTargets.add(leafNode.palaceA);
            if (typeof leafNode.palaceB === 'string' && leafNode.palaceB.length > 0) matchedTargets.add(leafNode.palaceB);
            if (Array.isArray(leafNode.palaces)) {
                for (const p of leafNode.palaces) if (typeof p === 'string' && p.length > 0) matchedTargets.add(p);
            }
            if (Array.isArray(leafNode.targets)) {
                for (const p of leafNode.targets) if (typeof p === 'string' && p.length > 0) matchedTargets.add(p);
            }
        }
        if (typeof fact.leafPath === 'string' && fact.leafPath.includes('@') && Array.isArray(chartObj?.palaces)) {
            const pid = fact.leafPath.slice(fact.leafPath.indexOf('@') + 1);
            const pal = chartObj.palaces.find((p) => String(p.id) === pid || String(p.branchId) === pid);
            if (pal?.functionId) matchedTargets.add(pal.functionId);
        }
    }
    const staticAnchors = Array.isArray(spec.anchors) ? spec.anchors : [];
    const filtered = staticAnchors.filter((anc) => matchedTargets.has(anc));
    if (filtered.length > 0) return filtered;
    return uniqueOrdered([...matchedTargets]);
}

function extractMatchedStarIds(baseEval, estEval) {
    const ids = [];
    for (const ev of [estEval, baseEval]) {
        if (!ev || ev.status !== M || !Array.isArray(ev.matched)) continue;
        for (const fact of ev.matched) {
            if (!fact || typeof fact !== 'object') continue;
            if (typeof fact.starId === 'string' && fact.starId.length > 0) ids.push(fact.starId);
            if (Array.isArray(fact.starIds)) {
                for (const s of fact.starIds) {
                    if (typeof s === 'string' && s.length > 0) ids.push(s);
                }
            }
        }
    }
    return uniqueSorted(ids);
}

function evaluateDynamicFormationLifecycleInternal(spec, chartOrHandle, safeOptions, extCtx) {
    const baseEval = evalOptionalPhase(spec.phases.baseStructure, chartOrHandle, safeOptions, extCtx);
    const estPhase = spec.phases.establishment;
    const estEval = (estPhase && baseEval && estPhase.ast === spec.phases.baseStructure.ast)
        ? {
            ...baseEval,
            sourceSupported: estPhase.sourceSupported,
            predicateId: estPhase.predicateId,
            evidenceRefs: [...estPhase.evidenceRefs],
            reasonCodes: [...baseEval.reasonCodes],
            blockedOperands: [...baseEval.blockedOperands],
            matched: [...baseEval.matched],
            missing: [...baseEval.missing],
            blocked: [...baseEval.blocked],
            blockingContracts: [...(estPhase.blockingContracts ?? [])],
        }
        : evalOptionalPhase(estPhase, chartOrHandle, safeOptions, extCtx);
    const reinfEval = evalOptionalPhase(spec.phases.reinforcement, chartOrHandle, safeOptions, extCtx);
    const brkEval = evalOptionalPhase(spec.phases.breaker, chartOrHandle, safeOptions, extCtx);
    const transEval = evalOptionalPhase(spec.phases.transformation, chartOrHandle, safeOptions, extCtx);
    const rscEval = evalOptionalPhase(spec.phases.rescue, chartOrHandle, safeOptions, extCtx);

    const geometryActiveForHold = Boolean(
        spec.evidenceHoldReason
        && ((baseEval && baseEval.status !== N) || (estEval && estEval.status !== N))
    );
    const extraUnresolvedReasons = geometryActiveForHold ? [spec.evidenceHoldReason] : [];

    const blockingContracts = uniqueSorted([
        ...(baseEval?.status === U ? baseEval.blockingContracts : []),
        ...(estEval?.status === U ? estEval.blockingContracts : []),
        ...(reinfEval?.status === U ? reinfEval.blockingContracts : []),
        ...(brkEval?.status === U ? brkEval.blockingContracts : []),
        ...(transEval?.status === U ? transEval.blockingContracts : []),
        ...(rscEval?.status === U ? rscEval.blockingContracts : []),
        ...(geometryActiveForHold && spec.evidenceHoldContract ? [spec.evidenceHoldContract] : []),
    ]);

    const canonicalLifecycle = computeCanonicalLifecycleState({
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        school: spec.school,
        baseStructure: toLifecycleSignal(baseEval),
        establishment: toLifecycleSignal(estEval),
        reinforcement: toLifecycleSignal(reinfEval),
        breaker: toLifecycleSignal(brkEval),
        transformation: toLifecycleSignal(transEval),
        rescue: toLifecycleSignal(rscEval),
        adverseSignals: Array.isArray(safeOptions.adverseSignals) ? safeOptions.adverseSignals : [],
        polarityContrastSignals: Array.isArray(safeOptions.polarityContrastSignals) ? safeOptions.polarityContrastSignals : [],
        unresolvedReasons: extraUnresolvedReasons,
        blockingContracts,
    });

    const multiSchool = evaluateSchoolAndVariantOutcomes(spec, chartOrHandle, safeOptions, extCtx, {
        baseEval,
        reinfEval,
        brkEval,
        transEval,
        rscEval,
        canonicalLifecycle,
        geometryActiveForHold,
        extraUnresolvedReasons,
    });

    const allPhases = [
        ['baseStructure', baseEval],
        ['establishment', estEval],
        ['reinforcement', reinfEval],
        ['breaker', brkEval],
        ['transformation', transEval],
        ['rescue', rscEval],
    ].filter(([, ev]) => ev !== null);

    const matchedPredicates = allPhases.filter(([, ev]) => ev.status === M).map(([, ev]) => ev.predicateId);
    const missingPredicates = allPhases.filter(([, ev]) => ev.status !== M).map(([, ev]) => `${ev.predicateId}:${ev.status}`);
    const supportingConditions = [
        ...(estEval?.status === M && estEval.sourceSupported ? [estEval.predicateId] : []),
        ...(reinfEval?.status === M && reinfEval.sourceSupported ? [reinfEval.predicateId] : []),
    ];
    const disruptingConditions = [
        ...(brkEval?.status === M && brkEval.sourceSupported ? [brkEval.predicateId] : []),
        ...canonicalLifecycle.preservedEvidence.adverseSignalsWithoutBreaker,
    ];
    const transformationConditions = (transEval?.status === M && transEval.sourceSupported) ? [transEval.predicateId] : [];
    const mitigationConditions = (canonicalLifecycle.axes.rescue.matched === true && rscEval?.predicateId) ? [rscEval.predicateId] : [];
    const evidenceRefs = uniqueOrdered(allPhases.flatMap(([, ev]) => ev.evidenceRefs));

    const rawDisputedExt = DISPUTED_EXT_BY_ID.get(spec.formationId);
    const disputedExt = rawDisputedExt?.definitionId === spec.definitionId ? rawDisputedExt : null;
    const unresolvedDisagreements = uniqueOrdered([
        ...(disputedExt ? disputedExt.disputeAxes : []),
        ...multiSchool.schoolDisagreement.reasonCodes,
        ...(canonicalLifecycle.axes.unresolved.present ? canonicalLifecycle.axes.unresolved.reasonCodes : []),
    ]);

    const explainability = {
        baseFormation: spec.formationId,
        school: spec.school,
        matchedPredicates,
        missingPredicates,
        supportingConditions,
        disruptingConditions,
        transformationConditions,
        mitigationConditions,
        resultingState: canonicalLifecycle.primaryLifecycleState,
        evidenceRefs,
        unresolvedDisagreements,
        authorizationStatus: safeOptions.authorizationStatus
            ?? spec.authorizationStatus
            ?? (W1_PURE_BY_ID.has(spec.formationId) ? 'TIER_2_W1_REGISTERED' : 'SOURCE_BOUND_STRUCTURAL'),
    };

    const selectedSchoolProfileId = typeof safeOptions.schoolProfileId === 'string' && Object.hasOwn(multiSchool.schoolOutcomes, safeOptions.schoolProfileId)
        ? safeOptions.schoolProfileId
        : null;

    const activeAnchors = extractActiveAnchors(spec, baseEval, estEval, chartOrHandle);
    const matchedStarIds = extractMatchedStarIds(baseEval, estEval);

    return deepFreeze({
        schema: SHARED_LIFECYCLE_ENGINE_SCHEMA,
        found: true,
        ok: canonicalLifecycle.ok,
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        anchors: spec.anchors ?? [],
        activeAnchors,
        matchedStarIds,
        canonicalLifecycle,
        explainability,
        schoolOutcomes: multiSchool.schoolOutcomes,
        variantOutcomes: multiSchool.variantOutcomes,
        schoolDisagreement: multiSchool.schoolDisagreement,
        ...(selectedSchoolProfileId ? {
            selectedSchoolProfileId,
            selectedSchoolOutcome: multiSchool.schoolOutcomes[selectedSchoolProfileId],
        } : {}),
        contradictionStatus: multiSchool.contradictionStatus,
        contested: multiSchool.contested,
        blockedOperands: multiSchool.blockedOperands,
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

function buildFailClosedDynamicLifecycle(idOrFormationId, reasonCode, authStatus = 'UNRESOLVED') {
    const fid = typeof idOrFormationId === 'string' ? idOrFormationId : null;
    const fallback = failClosedLifecycleResult({
        formationId: fid,
        reasonCodes: [reasonCode],
    });
    return deepFreeze({
        schema: SHARED_LIFECYCLE_ENGINE_SCHEMA,
        found: false,
        ok: false,
        formationId: fid,
        definitionId: null,
        name: null,
        anchors: [],
        activeAnchors: [],
        matchedStarIds: [],
        canonicalLifecycle: fallback,
        explainability: {
            baseFormation: fid,
            school: null,
            matchedPredicates: [],
            missingPredicates: [reasonCode],
            supportingConditions: [],
            disruptingConditions: [],
            transformationConditions: [],
            mitigationConditions: [],
            resultingState: fallback.primaryLifecycleState,
            evidenceRefs: [],
            unresolvedDisagreements: [reasonCode],
            authorizationStatus: authStatus,
        },
        schoolOutcomes: {},
        variantOutcomes: {},
        schoolDisagreement: {
            hasDisputedProfiles: false,
            divergesOnChart: false,
            divergentStates: [],
            bySchool: {},
            byVariant: {},
            winner: null,
            reasonCodes: [reasonCode],
        },
        contradictionStatus: 'EXPLICITLY_UNRESOLVED',
        contested: false,
        blockedOperands: [],
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

/**
 * Evaluates a formation's dynamic Thanh-Pha-Bien-Cuu Giai lifecycle on a chart and produces
 * the canonical 9-state lifecycle object, structured explainability DTO, and per-school outcomes.
 */
export function evaluateDynamicFormationLifecycle(idOrFormationId, chartOrHandle, options = {}) {
    if (arguments.length < 2 || arguments.length > 3) {
        return buildFailClosedDynamicLifecycle(idOrFormationId, 'INVALID_ARGUMENT_COUNT');
    }
    const validation = validateLifecycleEvalInputs(chartOrHandle, options, true);
    if (!validation.ok) {
        return buildFailClosedDynamicLifecycle(idOrFormationId, validation.reasonCode);
    }
    const safeOptions = validation.safeOptions;
    const spec = typeof idOrFormationId === 'string' ? (PHASE_SPEC_BY_KEY.get(idOrFormationId) ?? null) : null;
    if (!spec) {
        return buildFailClosedDynamicLifecycle(
            idOrFormationId,
            'DECLARATIVE_PHASE_SPEC_NOT_FOUND',
            typeof safeOptions.authorizationStatus === 'string' ? safeOptions.authorizationStatus : 'UNRESOLVED',
        );
    }
    const extCtx = resolveExtAstContext(chartOrHandle, safeOptions);
    if (extCtx && extCtx.ok === false && extCtx.kind === 'chart') {
        return buildFailClosedDynamicLifecycle(idOrFormationId, extCtx.reasonCode ?? 'INVALID_CHART_INPUT');
    }
    const evalChart = extAstContextPreparedHandle(extCtx) ?? chartOrHandle;
    return evaluateDynamicFormationLifecycleInternal(spec, evalChart, safeOptions, extCtx);
}

/**
 * Deterministic chart-level multi-formation lifecycle evaluator across simultaneous formations.
 * Enforces:
 *   - Deduplication by `(formationId, definitionId)`
 *   - Deterministic ordering by `(formationId, definitionId)`
 *   - Lossless byFormationIdAll (all evaluated definitions) and byDefinitionId indexes
 *   - Legacy byFormationId points to the canonical outcome if present, otherwise a sole result;
 *     use the grouped index for families with explicitly requested additive definitions
 *   - Cross-formation co-occurrence (never two definitions of one formation),
 *     structural exclusion (FX-01..FX-08), & contradiction surfacing
 *   - ZERO duplicate interpretations, ZERO numeric score aggregation, ZERO polarity netting, winner: null
 */
export function evaluateChartFormationLifecycles(chartOrHandle, options = {}) {
    const emptyHistogram = Object.fromEntries(CANONICAL_FORMATION_LIFECYCLE_STATES.map((s) => [s, 0]));
    const failChart = (reasonCode) => deepFreeze({
        ok: false,
        totalInputCount: 0,
        totalSpecsEvaluated: 0,
        deduplicatedCount: 0,
        duplicateInputCount: 0,
        results: [],
        byFormationId: Object.create(null),
        byFormationIdAll: Object.create(null),
        byDefinitionId: Object.create(null),
        stateHistogram: emptyHistogram,
        detectedFormationIds: [],
        activeFormationIds: [],
        satisfiedFormationIds: [],
        partiallySatisfiedFormationIds: [],
        brokenFormationIds: [],
        transformedFormationIds: [],
        rescuedFormationIds: [],
        unresolvedFormationIds: [],
        contestedFormationIds: [],
        crossFormationAnalysis: {
            coOccurringFormations: [],
            exclusionConflicts: [],
            contradictions: [],
            tuanTrietAffectedFormations: [],
            blockedOperands: [],
            reasonCodes: [reasonCode],
        },
        invariants: {
            deduplicatedByFormationAndDefinitionId: true,
            zeroDuplicateInterpretations: true,
            zeroNumericScoreAggregation: true,
            zeroPolarityNetting: true,
            noSilentSchoolWinner: true,
            noFalseRescues: true,
        },
        reasonCodes: [reasonCode],
        ...LIFECYCLE_GOVERNANCE_LOCKS,
        schema: SHARED_CHART_LIFECYCLE_SCHEMA,
    });

    if (arguments.length < 1 || arguments.length > 2) {
        return failChart('INVALID_ARGUMENT_COUNT');
    }
    const validation = validateLifecycleEvalInputs(chartOrHandle, options, true);
    if (!validation.ok) {
        return failChart(validation.reasonCode);
    }
    const safeOptions = validation.safeOptions;
    const extCtx = resolveExtAstContext(chartOrHandle, safeOptions);
    if (extCtx && extCtx.ok === false && extCtx.kind !== 'calendar') {
        return failChart(extCtx.reasonCode ?? 'INVALID_CHART_INPUT');
    }

    const requestedIds = Array.isArray(safeOptions.formationIds) ? safeOptions.formationIds : null;
    const includeVariants = requestedIds === null && safeOptions.includeVariants === true;
    const totalInputCount = requestedIds
        ? requestedIds.length
        : (SHARED_DECLARATIVE_PHASE_SPECS.length + (includeVariants ? CONFLICT_VARIANT_B_PHASE_SPECS.length : 0));
    // Aliases point to the same trusted spec object. A separate unknown-ID
    // index keeps unrecognized strings out of the known-identity namespace.
    const dedupSpecs = new Set();
    const unknownIds = new Set();

    if (requestedIds) {
        for (const reqId of requestedIds) {
            const spec = PHASE_SPEC_BY_KEY.get(reqId) ?? null;
            if (spec) dedupSpecs.add(spec);
            else unknownIds.add(reqId);
        }
    } else {
        for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) dedupSpecs.add(spec);
        if (includeVariants) {
            for (const spec of CONFLICT_VARIANT_B_PHASE_SPECS) dedupSpecs.add(spec);
        }
    }

    const sortedSpecs = [...dedupSpecs]
        .sort((a, b) => compareStrings(a.formationId, b.formationId) || compareStrings(a.definitionId, b.definitionId));

    const evalChart = extAstContextPreparedHandle(extCtx) ?? chartOrHandle;
    const evaluatedAll = [
        ...sortedSpecs.map((spec) => evaluateDynamicFormationLifecycleInternal(spec, evalChart, safeOptions, extCtx)),
        ...[...unknownIds].sort(compareStrings).map((id) => buildFailClosedDynamicLifecycle(
            id,
            'DECLARATIVE_PHASE_SPEC_NOT_FOUND',
            typeof safeOptions.authorizationStatus === 'string' ? safeOptions.authorizationStatus : 'UNRESOLVED',
        )),
    ];

    const deduplicatedCount = evaluatedAll.length;
    const duplicateInputCount = Math.max(0, totalInputCount - deduplicatedCount);

    const stateHistogram = { ...emptyHistogram };
    const byFormationId = Object.create(null);
    const byFormationIdAll = Object.create(null);
    const byDefinitionId = Object.create(null);
    const detectedFormationIds = [];
    const activeEntries = [];
    const activeFormationIds = [];
    const satisfiedFormationIds = [];
    const partiallySatisfiedFormationIds = [];
    const brokenFormationIds = [];
    const transformedFormationIds = [];
    const rescuedFormationIds = [];
    const unresolvedFormationIds = [];
    const contestedFormationIds = [];
    const allBlockedOperands = [];
    const allReasonCodes = [];
    const contradictions = [];

    for (const item of evaluatedAll) {
        const lc = item.canonicalLifecycle;
        const primary = lc.primaryLifecycleState;
        stateHistogram[primary] = (stateHistogram[primary] ?? 0) + 1;
        if (item.formationId) (byFormationIdAll[item.formationId] ??= []).push(item);
        // Registration guarantees one trusted lifecycle spec per definition ID.
        if (item.definitionId) byDefinitionId[item.definitionId] = item;
        if (lc.axes.baseStructure.satisfied === true && item.formationId) {
            detectedFormationIds.push(item.formationId);
        }
        if (item.found && primary !== 'NOT_APPLICABLE' && item.formationId) {
            activeEntries.push(item);
            activeFormationIds.push(item.formationId);
        }
        if (lc.activeStates.includes('FULLY_SATISFIED_THANH_CACH') && item.formationId) {
            satisfiedFormationIds.push(item.formationId);
        }
        if (primary === 'PARTIALLY_SATISFIED' && item.formationId) {
            partiallySatisfiedFormationIds.push(item.formationId);
        }
        if (lc.activeStates.includes('FORMATION_BROKEN_PHA_CACH') && item.formationId) {
            brokenFormationIds.push(item.formationId);
        }
        if (lc.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH') && item.formationId) {
            transformedFormationIds.push(item.formationId);
        }
        if (lc.activeStates.includes('CUU_GIAI_RESTORED') && item.formationId) {
            rescuedFormationIds.push(item.formationId);
        }
        if (lc.activeStates.includes('EXPLICITLY_UNRESOLVED') && item.formationId) {
            unresolvedFormationIds.push(item.formationId);
        }
        if (item.contested && item.formationId) {
            contestedFormationIds.push(item.formationId);
            contradictions.push({
                kind: 'INTRA_FORMATION_CONTESTED',
                formationId: item.formationId,
                definitionId: item.definitionId,
                primaryLifecycleState: primary,
                activeStates: lc.activeStates,
                schoolDivergence: item.schoolDisagreement.divergesOnChart,
                bothBreakAndRescueActive: lc.preservedEvidence.bothBreakAndRescueActive,
                contradictorySignalsCoexisting: lc.preservedEvidence.contradictorySignalsCoexisting,
                winner: null,
                netting: false,
            });
        }
        allBlockedOperands.push(...item.blockedOperands);
        allReasonCodes.push(...lc.reasonCodes, ...item.schoolDisagreement.reasonCodes);
    }

    for (const [formationId, group] of Object.entries(byFormationIdAll)) {
        const canonicalId = CANONICAL_PHASE_SPEC_BY_FORMATION_ID.get(formationId)?.definitionId;
        const canonical = group.find((outcome) => outcome.definitionId === canonicalId);
        if (canonical) byFormationId[formationId] = canonical;
        else if (group.length === 1) byFormationId[formationId] = group[0];
    }

    const isPositiveOrActive = (entry) => Boolean(
        entry
        && (
            entry.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            || entry.canonicalLifecycle.axes.baseStructure.satisfied === true
        )
    );
    const exclusionConflicts = [];
    for (const rule of [...FORMATION_EXCLUSIONS_V1, ...FORMATION_EXCLUSIONS_EXT_V2, ...FORMATION_EXCLUSIONS_VARIANT_B_V1]) {
        const left = byDefinitionId[rule.left];
        const right = byDefinitionId[rule.right];
        if (!left || !right) continue;
        if (isPositiveOrActive(left) && isPositiveOrActive(right)) {
            const conflict = {
                exclusionId: rule.exclusionId,
                state: 'VIOLATED',
                left: rule.left,
                right: rule.right,
                leftFormationId: left.formationId,
                rightFormationId: right.formationId,
                basis: rule.basis,
                winner: null,
                netting: false,
            };
            exclusionConflicts.push(conflict);
            contradictions.push({
                kind: 'CROSS_FORMATION_STRUCTURAL_EXCLUSION',
                exclusionId: rule.exclusionId,
                formations: [left.formationId, right.formationId],
                definitions: [rule.left, rule.right],
                basis: rule.basis,
                winner: null,
                netting: false,
            });
        }
    }

    const chartObj = formationChartRecord(evalChart)?.chart
        ?? (evalChart && typeof evalChart === 'object' && Array.isArray(evalChart.palaces) ? evalChart : null);
    const branchByFunctionId = new Map();
    const palaceByBranchId = new Map();
    if (Array.isArray(chartObj?.palaces)) {
        for (const p of chartObj.palaces) {
            const b = Number(p?.branchId);
            if (!Number.isInteger(b) || b < 1 || b > 12) continue;
            palaceByBranchId.set(b, p);
            if (typeof p.functionId === 'string' && p.functionId.length > 0) {
                branchByFunctionId.set(p.functionId, b);
            }
            if (p.isThan === true) {
                branchByFunctionId.set('than', b);
            }
        }
    }
    const resolveAnchorBranches = (anchorIds) => {
        const branches = [];
        for (const anc of anchorIds) {
            const b = branchByFunctionId.get(anc);
            if (Number.isInteger(b)) branches.push(b);
        }
        return [...new Set(branches)].sort((x, y) => x - y);
    };
    const menhBranch = branchByFunctionId.get('menh') ?? null;
    const thanBranch = branchByFunctionId.get('than') ?? null;

    const isUnbrokenSatisfied = (entry) => {
        const lc = entry.canonicalLifecycle;
        return lc.activeStates.includes('FULLY_SATISFIED_THANH_CACH')
            && !lc.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            && !lc.activeStates.includes('EXPLICITLY_UNRESOLVED')
            && (lc.preservedEvidence?.adverseSignalsWithoutBreaker?.length ?? 0) === 0;
    };
    const isGenuinelyDisrupted = (entry) => {
        const lc = entry.canonicalLifecycle;
        return lc.activeStates.includes('FORMATION_BROKEN_PHA_CACH')
            || (lc.preservedEvidence?.adverseSignalsWithoutBreaker?.length ?? 0) > 0;
    };

    const coOccurringFormations = [];
    for (let i = 0; i < activeEntries.length; i += 1) {
        for (let j = i + 1; j < activeEntries.length; j += 1) {
            const a = activeEntries[i];
            const b = activeEntries[j];
            if (a.formationId === b.formationId) continue;
            const definitions = [a.definitionId, b.definitionId];
            const states = {
                [a.formationId]: a.canonicalLifecycle.primaryLifecycleState,
                [b.formationId]: b.canonicalLifecycle.primaryLifecycleState,
            };
            const statesByDefinitionId = {
                [a.definitionId]: a.canonicalLifecycle.primaryLifecycleState,
                [b.definitionId]: b.canonicalLifecycle.primaryLifecycleState,
            };
            const anchorsA = (a.activeAnchors?.length ?? 0) > 0 ? a.activeAnchors : (a.anchors ?? []);
            const anchorsB = (b.activeAnchors?.length ?? 0) > 0 ? b.activeAnchors : (b.anchors ?? []);
            const sharedAnchors = anchorsA.filter((anc) => anchorsB.includes(anc));
            const branchesA = resolveAnchorBranches(anchorsA);
            const branchesB = resolveAnchorBranches(anchorsB);
            const branchesBSet = new Set(branchesB);
            const sharedPalaceBranches = branchesA.filter((br) => branchesBSet.has(br));
            const menhThanCoincidence = Boolean(
                menhBranch !== null
                && thanBranch !== null
                && menhBranch === thanBranch
                && (
                    (anchorsA.includes('menh') && anchorsB.includes('than'))
                    || (anchorsA.includes('than') && anchorsB.includes('menh'))
                )
            );
            const starsA = Array.isArray(a.matchedStarIds) ? a.matchedStarIds : [];
            const starsBSet = new Set(Array.isArray(b.matchedStarIds) ? b.matchedStarIds : []);
            const sharedStars = starsA.filter((starId) => starsBSet.has(starId));
            let tptcLinked = false;
            for (const bA of branchesA) {
                for (const bB of branchesB) {
                    const diff = (bA - bB + 12) % 12;
                    if (diff === 4 || diff === 6 || diff === 8) {
                        tptcLinked = true;
                        break;
                    }
                }
                if (tptcLinked) break;
            }
            coOccurringFormations.push({
                formations: [a.formationId, b.formationId],
                definitions,
                sharedAnchors,
                sharedPalaceBranches,
                menhThanCoincidence,
                sharedStars,
                tptcLinked,
                states,
                statesByDefinitionId,
                netting: false,
                winner: null,
            });
            if (sharedAnchors.length > 0 || sharedPalaceBranches.length > 0) {
                const aSat = isUnbrokenSatisfied(a);
                const bSat = isUnbrokenSatisfied(b);
                const aDisrupt = isGenuinelyDisrupted(a);
                const bDisrupt = isGenuinelyDisrupted(b);
                if ((aSat && bDisrupt) || (bSat && aDisrupt)) {
                    contradictions.push({
                        kind: 'CO_OCCURRING_OPPOSING_OUTCOMES',
                        formations: [a.formationId, b.formationId],
                        definitions,
                        sharedAnchors,
                        sharedPalaceBranches,
                        states,
                        statesByDefinitionId,
                        winner: null,
                        netting: false,
                    });
                }
            }
        }
    }

    const tuanTrietAffectedFormations = [];
    if (formationChartRecord(evalChart)?.markersKnown === true) {
        for (const entry of activeEntries) {
            const effAnchors = (entry.activeAnchors?.length ?? 0) > 0 ? entry.activeAnchors : (entry.anchors ?? []);
            const branches = resolveAnchorBranches(effAnchors);
            const affectedPalaces = [];
            const markers = [];
            for (const b of branches) {
                const pal = palaceByBranchId.get(b);
                if (!pal) continue;
                const palMarkers = [];
                if (pal.isTuan === true) palMarkers.push('tuan');
                if (pal.isTriet === true) palMarkers.push('triet');
                if (palMarkers.length > 0) {
                    affectedPalaces.push({
                        branchId: b,
                        functionId: pal.functionId ?? null,
                        isThan: pal.isThan === true,
                        markers: palMarkers,
                    });
                    markers.push(...palMarkers);
                }
            }
            if (affectedPalaces.length > 0) {
                tuanTrietAffectedFormations.push({
                    formationId: entry.formationId,
                    definitionId: entry.definitionId,
                    primaryLifecycleState: entry.canonicalLifecycle.primaryLifecycleState,
                    markers: uniqueOrdered(markers),
                    affectedPalaces,
                    effectAuthorized: false,
                    blockingContract: 'SP-01',
                    netting: false,
                    winner: null,
                });
            }
        }
    }

    const includeNotApplicable = safeOptions.includeNotApplicable !== false;
    const returnedResults = includeNotApplicable
        ? evaluatedAll
        : evaluatedAll.filter((r) => r.canonicalLifecycle.primaryLifecycleState !== 'NOT_APPLICABLE');

    return deepFreeze({
        ok: evaluatedAll.every((r) => r.found),
        totalInputCount,
        totalSpecsEvaluated: deduplicatedCount,
        deduplicatedCount,
        duplicateInputCount,
        results: returnedResults,
        byFormationId,
        byFormationIdAll,
        byDefinitionId,
        stateHistogram,
        detectedFormationIds: uniqueOrdered(detectedFormationIds),
        activeFormationIds: uniqueOrdered(activeFormationIds),
        satisfiedFormationIds: uniqueOrdered(satisfiedFormationIds),
        partiallySatisfiedFormationIds: uniqueOrdered(partiallySatisfiedFormationIds),
        brokenFormationIds: uniqueOrdered(brokenFormationIds),
        transformedFormationIds: uniqueOrdered(transformedFormationIds),
        rescuedFormationIds: uniqueOrdered(rescuedFormationIds),
        unresolvedFormationIds: uniqueOrdered(unresolvedFormationIds),
        contestedFormationIds: uniqueOrdered(contestedFormationIds),
        crossFormationAnalysis: {
            coOccurringFormations,
            exclusionConflicts,
            contradictions,
            tuanTrietAffectedFormations,
            blockedOperands: uniqueSorted(allBlockedOperands),
            reasonCodes: uniqueOrdered(allReasonCodes),
        },
        invariants: {
            deduplicatedByFormationAndDefinitionId: true,
            zeroDuplicateInterpretations: true,
            zeroNumericScoreAggregation: true,
            zeroPolarityNetting: true,
            noSilentSchoolWinner: true,
            noFalseRescues: evaluatedAll.every((r) => r.canonicalLifecycle.invariantsVerified.noFalseRescueWithoutSourceSupportedTargetedBreaker === true),
        },
        reasonCodes: uniqueOrdered(allReasonCodes),
        ...LIFECYCLE_GOVERNANCE_LOCKS,
        schema: SHARED_CHART_LIFECYCLE_SCHEMA,
    });
}
