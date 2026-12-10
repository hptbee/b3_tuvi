// Shared Canonical Formation Lifecycle Engine (`b3.formationsV3.lifecycle-engine/1`).
// Promotes the 9-state non-netted multi-axis Thanh-Pha-Bien-Cuu Giai lifecycle state engine
// and declarative phase specs covering all 23 source-backed Tan Bien formations, all 7 Ming W1
// pure-geometry formations (including all 10+ released formations and tai_loc_giap_ma:1 / dingfu-03),
// and 6 key promoted W1/Wave formations (36 declarative phase specs total).
//
// Pure ESM module: zero node:fs I/O, zero private-layer imports, zero numeric scoring or polarity
// netting, interpretationAllowed strictly false.

import { types } from 'node:util';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { TRUSTED_FORMATION_DEFINITIONS } from './catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from './catalogW1.js';
import { evaluateExtAstTree, resolveExtAstContext, FORMATION_DEFINITIONS_W1_EXT_33 } from './catalogW1Ext.js';
import {
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
} from './formationLifecycleMetadata.js';
import { M, N, U } from './status.js';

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
    'detail',
]);

function isPlainRecord(value) {
    if (value === null || typeof value !== 'object' || types.isProxy(value) || Array.isArray(value)) return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
}

function hasHostileDescriptors(obj, seen = new WeakSet(), depth = 0) {
    if (obj === null || typeof obj !== 'object') return false;
    if (types.isProxy(obj) || depth > 12) return true;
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
                if (hasHostileDescriptors(d.value, seen, depth + 1)) return true;
            }
        }
        return false;
    } catch {
        return true;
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
        };
    }
    if (!isPlainRecord(raw)) {
        return { ok: false, reasonCode: 'PHASE_SIGNAL_MALFORMED' };
    }
    for (const k of Object.keys(raw)) {
        if (SPOOF_KEYS.has(k)) return { ok: false, reasonCode: 'AUTHORITY_SPOOF_REJECTED' };
        if (!ALLOWED_PHASE_SIGNAL_KEYS.has(k)) return { ok: false, reasonCode: `UNKNOWN_PHASE_SIGNAL_KEY:${k}` };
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
            unresolved: { present: true, reasonCodes: uniqueOrdered(reasonCodes), blockingContracts: [] },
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
            bothBreakAndRescueActive: false,
            contradictorySignalsCoexisting: false,
        },
        invariantsVerified: {
            primaryStarsAloneNeverThanhCach: true,
            singleAdverseStarNeverAutoPhaCach: true,
            polarityContrastNeverAutoBienCach: true,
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

    const estMatch = establishment.specified && establishment.status === M;
    const estNoMatch = establishment.specified && establishment.status === N;
    const estUnresolved = establishment.specified && establishment.status === U;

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
                ...(!establishment.specified ? ['FULL_CONDITION_PREDICATE_NOT_SPECIFIED'] : ['ESTABLISHMENT_GATED_UNRESOLVED']),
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

    // Step 2: Reinforcement
    let reinforcementMatched = false;
    if (structurallyActive && reinforcement.specified) {
        if (reinforcement.status === M) {
            reinforcementMatched = true;
            activeStates.push('FAVOURABLE_REINFORCEMENT');
            transitions.push({
                fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH') ? 'FULLY_SATISFIED_THANH_CACH' : 'BASE_STRUCTURAL_PRESENT',
                toState: 'FAVOURABLE_REINFORCEMENT',
                trigger: 'REINFORCEMENT_PREDICATE_MATCH',
                evidenceRefs: uniqueOrdered([...reinforcement.evidenceRefs, `predicate:${reinforcement.predicateId}`]),
                reasonCodes: ['FAVOURABLE_REINFORCEMENT_MATCHED'],
            });
        } else if (reinforcement.status === U) {
            const uReasons = uniqueOrdered([...reinforcement.reasonCodes, ...reinforcement.blockedOperands, 'REINFORCEMENT_UNRESOLVED']);
            reasonCodes.push(...uReasons);
            if (!activeStates.includes('EXPLICITLY_UNRESOLVED')) activeStates.push('EXPLICITLY_UNRESOLVED');
            transitions.push({
                fromState: 'BASE_STRUCTURAL_PRESENT',
                toState: 'EXPLICITLY_UNRESOLVED',
                trigger: 'REINFORCEMENT_UNRESOLVED',
                evidenceRefs: uniqueOrdered([...reinforcement.evidenceRefs, `predicate:${reinforcement.predicateId}`]),
                reasonCodes: uReasons,
            });
        }
    }

    // Step 3: Breaker (Invariant 2: single malefic != Pha Cach without sourceSupported breaker)
    let breakerMatched = false;
    const adverseSignalsWithoutBreaker = [];
    if (structurallyActive) {
        if (breaker.specified && breaker.status === M) {
            if (breaker.sourceSupported) {
                breakerMatched = true;
                activeStates.push('FORMATION_BROKEN_PHA_CACH');
                transitions.push({
                    fromState: activeStates.includes('FULLY_SATISFIED_THANH_CACH') ? 'FULLY_SATISFIED_THANH_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'FORMATION_BROKEN_PHA_CACH',
                    trigger: 'SOURCE_SUPPORTED_BREAKER_MATCH',
                    evidenceRefs: uniqueOrdered([...breaker.evidenceRefs, `predicate:${breaker.predicateId}`]),
                    reasonCodes: uniqueOrdered([...breaker.reasonCodes, 'BREAKER_PREDICATE_MATCHED']),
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
    let rescueMatched = false;
    if (structurallyActive && rescue.specified) {
        if (rescue.status === M) {
            if (rescue.sourceSupported) {
                rescueMatched = true;
                activeStates.push('CUU_GIAI_RESTORED');
                transitions.push({
                    fromState: breakerMatched ? 'FORMATION_BROKEN_PHA_CACH' : 'BASE_STRUCTURAL_PRESENT',
                    toState: 'CUU_GIAI_RESTORED',
                    trigger: 'SOURCE_SUPPORTED_RESCUE_MATCH',
                    evidenceRefs: uniqueOrdered([...rescue.evidenceRefs, `predicate:${rescue.predicateId}`]),
                    reasonCodes: uniqueOrdered([
                        ...rescue.reasonCodes,
                        'CUU_GIAI_RESCUE_MATCHED',
                        ...(breakerMatched ? ['COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST'] : []),
                    ]),
                });
                if (breakerMatched) reasonCodes.push('COUNTERVAILING_BREAKER_AND_RESCUE_COEXIST');
            } else {
                reasonCodes.push('UNSOURCED_RESCUE_IGNORED');
            }
        } else if (rescue.status === U) {
            const uReasons = uniqueOrdered([...rescue.reasonCodes, ...rescue.blockedOperands, 'RESCUE_UNRESOLVED']);
            reasonCodes.push(...uReasons);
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

    const dedupActiveStates = uniqueOrdered(activeStates);
    const hasUnresolved = dedupActiveStates.includes('EXPLICITLY_UNRESOLVED');
    const bothBreakAndRescueActive = breakerMatched && rescueMatched;
    const contradictorySignalsCoexisting = bothBreakAndRescueActive
        || (reinforcementMatched && breakerMatched)
        || (adverseSignalsWithoutBreaker.length > 0 && activeStates.includes('FULLY_SATISFIED_THANH_CACH'));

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

    return deepFreeze({
        ok: !hasUnresolved || breakerMatched || rescueMatched || transformationMatched,
        formationId,
        definitionId,
        name,
        primaryLifecycleState,
        activeStates: dedupActiveStates,
        axes: {
            baseStructure: { status: baseStructure.status, satisfied: baseMatch, evidenceRefs: baseStructure.evidenceRefs },
            fullSatisfaction: { status: establishment.status, satisfied: estMatch, evidenceRefs: establishment.evidenceRefs },
            reinforcement: { status: reinforcement.status, matched: reinforcementMatched, evidenceRefs: reinforcement.evidenceRefs },
            breaker: { status: breaker.status, matched: breakerMatched, sourceSupported: breaker.sourceSupported, evidenceRefs: breaker.evidenceRefs },
            transformation: { status: transformation.status, matched: transformationMatched, sourceSupported: transformation.sourceSupported, evidenceRefs: transformation.evidenceRefs },
            rescue: { status: rescue.status, matched: rescueMatched, sourceSupported: rescue.sourceSupported, evidenceRefs: rescue.evidenceRefs },
            unresolved: { present: hasUnresolved, reasonCodes: uniqueOrdered(reasonCodes), blockingContracts },
        },
        transitions,
        preservedEvidence: {
            adverseSignalsWithoutBreaker: uniqueOrdered(adverseSignalsWithoutBreaker),
            polarityContrastsWithoutTransformation: uniqueOrdered(polarityContrastsWithoutTransformation),
            bothBreakAndRescueActive,
            contradictorySignalsCoexisting,
        },
        invariantsVerified: {
            primaryStarsAloneNeverThanhCach: !(baseMatch && !estMatch && dedupActiveStates.includes('FULLY_SATISFIED_THANH_CACH')),
            singleAdverseStarNeverAutoPhaCach: !(breakerMatched && !breaker.sourceSupported),
            polarityContrastNeverAutoBienCach: !(transformationMatched && !transformation.sourceSupported),
            allTransitionsCarryEvidenceRefs: transitions.every((t) => Array.isArray(t.evidenceRefs) && t.evidenceRefs.length > 0),
        },
        bothBreakAndRescuePreserved: !bothBreakAndRescueActive || (dedupActiveStates.includes('FORMATION_BROKEN_PHA_CACH') && dedupActiveStates.includes('CUU_GIAI_RESTORED')),
        contradictoryEvidencePreserved: true,
        reasonCodes: uniqueOrdered(reasonCodes),
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}

// ============================================================================
// Shared Declarative Phase Specs (36 formations: 23 Tan Bien + 7 W1 + 6 promoted)
// ============================================================================

function phaseSpec({ predicateId, ast, sourceSupported = true, evidenceRefs = [], blockingContracts = [] }) {
    return { predicateId, ast, sourceSupported, evidenceRefs, blockingContracts };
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
            }),
        },
    },
    {
        formationId: 'combo_10',
        definitionId: 'W3-DISP-03-COMBO_10',
        name: 'Nhật Chiếu Lôi Môn',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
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
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'combo_15:base', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'sole_major', target: 'menh', starId: 'cu_mon' }] }, evidenceRefs: ['A3-SPEC-WM22-06#base'] }),
            establishment: phaseSpec({
                predicateId: 'combo_15:establishment',
                ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'sole_major', target: 'menh', starId: 'cu_mon' }, { op: 'birth_stem', stems: ['Tân', 'Quý', 'Đinh', 'Kỷ'], mode: 'include' }, { op: 'or', items: [{ op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' }, { op: 'tu_hoa_on_star', huaId: 'hoa_quyen', target: 'menh', at: 'tam_phuong_tu_chinh' }, { op: 'tu_hoa_on_star', huaId: 'hoa_khoa', target: 'menh', at: 'tam_phuong_tu_chinh' }] }] },
                evidenceRefs: ['A3-SPEC-WM22-06#establishment'],
                blockingContracts: ['MDC-D3/1#FORMATIONS'],
            }),
            reinforcement: phaseSpec({ predicateId: 'combo_15:reinforcement', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'sole_major', target: 'menh', starId: 'cu_mon' }, { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-06#reinforcement'] }),
            breaker: phaseSpec({ predicateId: 'combo_15:breaker', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Tý', 'Ngọ'] }, { op: 'sole_major', target: 'menh', starId: 'cu_mon' }, { op: 'or', items: [{ op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'include' }, { op: 'tu_hoa_on_star', huaId: 'hoa_ky', sourceStarId: 'cu_mon', target: 'menh', at: 'target' }] }] }, evidenceRefs: ['A3-SPEC-WM22-06#breaker'], blockingContracts: ['MDC-D3/1#FORMATIONS'] }),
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
            breaker: phaseSpec({ predicateId: 'combo_22:breaker', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['thien_tuong'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_ky', 'kinh_duong', 'da_la'], at: 'flanking', quantifier: 'any' }] }, evidenceRefs: ['A3-SPEC-WM22-07#breaker'], blockingContracts: ['MDC-D3/1#FORMATIONS'] }),
            transformation: null,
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
            baseStructure: phaseSpec({ predicateId: 'combo_41a:base', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-10#base'] }),
            establishment: phaseSpec({ predicateId: 'combo_41a:establishment', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi', 'thien_phu', 'loc_ton', 'ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }] }, evidenceRefs: ['A3-SPEC-WM22-10#establishment'] }),
            reinforcement: null,
            breaker: phaseSpec({ predicateId: 'combo_41a:breaker', ast: { op: 'and', items: [{ op: 'branch', target: 'menh', branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'] }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }] }, evidenceRefs: ['A3-SPEC-WM22-10#breaker'] }),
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
            baseStructure: phaseSpec({ predicateId: 'combo_44:base', ast: { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, evidenceRefs: ['A3-SPEC-WM22-11#base'] }),
            establishment: phaseSpec({ predicateId: 'combo_44:establishment', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }] }, evidenceRefs: ['A3-SPEC-WM22-11#establishment'] }),
            reinforcement: null,
            breaker: null,
            transformation: phaseSpec({ predicateId: 'combo_44:transformation', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-11#transformation'] }),
            rescue: phaseSpec({ predicateId: 'combo_44:rescue', ast: { op: 'and', items: [{ op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: 'target', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['ta_phu', 'huu_bat'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }, { op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'all' }] }, evidenceRefs: ['A3-SPEC-WM22-11#rescue'] }),
        },
    },
    {
        formationId: 'combo_46',
        definitionId: 'W3-DISP-14-COMBO_46',
        name: 'Khúc Ám Đồng Cung',
        school: 'W1_QUANSHU',
        anchors: ['menh'],
        phases: {
            baseStructure: phaseSpec({ predicateId: 'combo_46:base', ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all' }, evidenceRefs: ['A3-SPEC-WM22-12#base'] }),
            establishment: phaseSpec({ predicateId: 'combo_46:establishment', ast: { op: 'co_host_any_palace', starIds: ['van_khuc', 'cu_mon'], quantifier: 'all', branches: ['Ngọ', 'Tuất'] }, evidenceRefs: ['A3-SPEC-WM22-12#establishment'] }),
            reinforcement: null,
            breaker: phaseSpec({ predicateId: 'combo_46:breaker', ast: buildCombo46Breaker12PalaceTptcAst(), evidenceRefs: ['A3-SPEC-WM22-12#breaker'] }),
            transformation: null,
            rescue: null,
        },
    },
];

// Derive remaining source-backed Tan Bien formations from FORMATION_LIFECYCLE_METADATA_23 + TRUSTED_FORMATION_DEFINITIONS
const FLAGSHIP_IDS = new Set(FLAGSHIP_PHASE_SPECS.map((s) => s.formationId));
const DEF_BY_ID = new Map(TRUSTED_FORMATION_DEFINITIONS.map((d) => [d.definitionId, d]));

const DERIVED_TB_PHASE_SPECS = FORMATION_LIFECYCLE_METADATA_23
    .filter((meta) => !FLAGSHIP_IDS.has(meta.combinationId))
    .map((meta) => {
        const def = DEF_BY_ID.get(meta.definitionIds[0]);
        const primaryReading = def?.readings?.[0];
        const conditionAst = primaryReading?.condition ?? { op: 'unresolved', detail: 'NO_PRIMARY_CONDITION' };
        const exclusionAst = primaryReading?.exclusion ?? null;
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
                    : null,
                transformation: null,
                rescue: null,
            },
        };
    });

export const SHARED_DECLARATIVE_PHASE_SPECS = deepFreeze([
    ...FLAGSHIP_PHASE_SPECS,
    ...DERIVED_TB_PHASE_SPECS,
]);

const PHASE_SPEC_BY_KEY = new Map();
for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) {
    PHASE_SPEC_BY_KEY.set(spec.formationId, spec);
    PHASE_SPEC_BY_KEY.set(spec.definitionId, spec);
}

const DISPUTED_EXT_BY_ID = new Map(
    FORMATION_DEFINITIONS_W1_EXT_33
        .filter((d) => d.conflictHold?.disputed === true)
        .map((d) => [d.formationId, d])
);

const W1_PURE_BY_ID = new Map(FORMATION_DEFINITIONS_W1_PURE_7.map((d) => [d.formationId, d]));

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
    };
}

function evalOptionalPhase(phaseDef, chartOrHandle, options, extCtx = null) {
    if (!phaseDef) return null;
    const res = evaluateExtAstTree(phaseDef.ast, chartOrHandle, options, extCtx);
    return formatPhaseEval(phaseDef, res);
}

/**
 * Evaluates a formation's dynamic Thanh-Pha-Bien-Cuu Giai lifecycle on a chart and produces
 * both the canonical 9-state lifecycle object and the structured explainability DTO.
 */
export function evaluateDynamicFormationLifecycle(idOrFormationId, chartOrHandle, options = {}) {
    const spec = PHASE_SPEC_BY_KEY.get(idOrFormationId) ?? null;
    if (!spec) {
        const fallback = failClosedLifecycleResult({
            formationId: typeof idOrFormationId === 'string' ? idOrFormationId : null,
            reasonCodes: ['DECLARATIVE_PHASE_SPEC_NOT_FOUND'],
        });
        return deepFreeze({
            schema: SHARED_LIFECYCLE_ENGINE_SCHEMA,
            found: false,
            canonicalLifecycle: fallback,
            explainability: {
                baseFormation: typeof idOrFormationId === 'string' ? idOrFormationId : null,
                school: null,
                matchedPredicates: [],
                missingPredicates: ['DECLARATIVE_PHASE_SPEC_NOT_FOUND'],
                supportingConditions: [],
                disruptingConditions: [],
                transformationConditions: [],
                mitigationConditions: [],
                resultingState: fallback.primaryLifecycleState,
                evidenceRefs: [],
                unresolvedDisagreements: ['DECLARATIVE_PHASE_SPEC_NOT_FOUND'],
                authorizationStatus: options?.authorizationStatus ?? 'UNRESOLVED',
            },
            ...LIFECYCLE_GOVERNANCE_LOCKS,
        });
    }

    const extCtx = resolveExtAstContext(chartOrHandle, options);
    const baseEval = evalOptionalPhase(spec.phases.baseStructure, chartOrHandle, options, extCtx);
    const estPhase = spec.phases.establishment;
    const estEval = (estPhase && baseEval && estPhase.ast === spec.phases.baseStructure.ast)
        ? {
            ...baseEval,
            sourceSupported: estPhase.sourceSupported,
            predicateId: estPhase.predicateId,
            evidenceRefs: estPhase.evidenceRefs,
            blockingContracts: estPhase.blockingContracts ?? [],
        }
        : evalOptionalPhase(estPhase, chartOrHandle, options, extCtx);
    const reinfEval = evalOptionalPhase(spec.phases.reinforcement, chartOrHandle, options, extCtx);
    const brkEval = evalOptionalPhase(spec.phases.breaker, chartOrHandle, options, extCtx);
    const transEval = evalOptionalPhase(spec.phases.transformation, chartOrHandle, options, extCtx);
    const rscEval = evalOptionalPhase(spec.phases.rescue, chartOrHandle, options, extCtx);

    const toSignal = (ev) => (ev ? {
        status: ev.status,
        sourceSupported: ev.sourceSupported,
        predicateId: ev.predicateId,
        evidenceRefs: ev.evidenceRefs,
        reasonCodes: ev.reasonCodes,
        blockedOperands: ev.blockedOperands,
    } : null);

    const blockingContracts = uniqueSorted([
        ...(baseEval?.status === U ? baseEval.blockingContracts : []),
        ...(estEval?.status === U ? estEval.blockingContracts : []),
        ...(reinfEval?.status === U ? reinfEval.blockingContracts : []),
        ...(brkEval?.status === U ? brkEval.blockingContracts : []),
        ...(transEval?.status === U ? transEval.blockingContracts : []),
        ...(rscEval?.status === U ? rscEval.blockingContracts : []),
    ]);

    const canonicalLifecycle = computeCanonicalLifecycleState({
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        school: spec.school,
        baseStructure: toSignal(baseEval),
        establishment: toSignal(estEval),
        reinforcement: toSignal(reinfEval),
        breaker: toSignal(brkEval),
        transformation: toSignal(transEval),
        rescue: toSignal(rscEval),
        adverseSignals: Array.isArray(options?.adverseSignals) ? options.adverseSignals : [],
        polarityContrastSignals: Array.isArray(options?.polarityContrastSignals) ? options.polarityContrastSignals : [],
        blockingContracts,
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
        ...(estEval?.status === M ? [estEval.predicateId] : []),
        ...(reinfEval?.status === M ? [reinfEval.predicateId] : []),
    ];
    const disruptingConditions = [
        ...(brkEval?.status === M ? [brkEval.predicateId] : []),
        ...canonicalLifecycle.preservedEvidence.adverseSignalsWithoutBreaker,
    ];
    const transformationConditions = transEval?.status === M ? [transEval.predicateId] : [];
    const mitigationConditions = rscEval?.status === M ? [rscEval.predicateId] : [];
    const evidenceRefs = uniqueOrdered(allPhases.flatMap(([, ev]) => ev.evidenceRefs));

    const disputedExt = DISPUTED_EXT_BY_ID.get(spec.formationId);
    const unresolvedDisagreements = uniqueOrdered([
        ...(disputedExt ? disputedExt.disputeAxes : []),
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
        authorizationStatus: options?.authorizationStatus
            ?? (W1_PURE_BY_ID.has(spec.formationId) ? 'TIER_2_W1_REGISTERED' : 'SOURCE_BOUND_STRUCTURAL'),
    };

    return deepFreeze({
        schema: SHARED_LIFECYCLE_ENGINE_SCHEMA,
        found: true,
        formationId: spec.formationId,
        definitionId: spec.definitionId,
        name: spec.name,
        canonicalLifecycle,
        explainability,
        ...LIFECYCLE_GOVERNANCE_LOCKS,
    });
}
