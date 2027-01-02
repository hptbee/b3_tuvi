// Additive Phase 4 helper classifying the 8 clean-room Major Level-C derived units
// (MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01) as `derived_rule` (never `classical_rule`)
// and enforcing strict `explicit_rule > derived_rule` cell precedence.
// Pure ESM module: zero I/O, zero private-layer dependencies.

import {
    MAJOR_COMPLETION_COHORTS,
    MAJOR_CT13_EXPLICIT_UNIT_IDS,
    MAJOR_LEVELC_DERIVED_UNIT_IDS,
} from '../knowledge/v3Release/majorCompletionCohorts.js';
import { tokenOf, unitIdOf } from '../knowledge/v3Release/v3Content.js';

export const DERIVED_MAJOR_BASIS_SCHEMA = 'b3.interpretation.derived-major-basis/1';
export const DERIVED_MAJOR_DECISION_KEY = 'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01';
export const DERIVED_MAJOR_FALLBACK_DECISION_KEY = 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01';
const DERIVED_MAJOR_DECISION_SET = Object.freeze(new Set([
    DERIVED_MAJOR_DECISION_KEY,
    DERIVED_MAJOR_FALLBACK_DECISION_KEY,
]));

export const DERIVED_MAJOR_UNIT_IDS = Object.freeze([...MAJOR_LEVELC_DERIVED_UNIT_IDS]);
export const EXPLICIT_MAJOR_COMPLETION_UNIT_IDS = Object.freeze([...MAJOR_CT13_EXPLICIT_UNIT_IDS]);

const DERIVED_MAJOR_UNIT_SET = Object.freeze(new Set(DERIVED_MAJOR_UNIT_IDS));
const DERIVED_MAJOR_TOKEN_SET = Object.freeze(new Set(DERIVED_MAJOR_UNIT_IDS.map((id) => tokenOf(id))));

const DERIVED_MAJOR_COHORTS = MAJOR_COMPLETION_COHORTS.filter(
    (c) => c?.sourceFamily === 'MAJOR_LEVEL_C_DERIVED',
);

const DERIVED_MAJOR_CELL_ENTRY_MAP = (() => {
    const map = new Map();
    const identities = Object.assign({}, ...DERIVED_MAJOR_COHORTS.map((c) => c?.publicIdentities ?? {}));
    for (const unitId of DERIVED_MAJOR_UNIT_IDS) {
        const tuple = identities[unitId];
        if (!Array.isArray(tuple) || tuple.length < 2) continue;
        const [starId, palaceId] = tuple;
        const cellKey = `${starId}|${palaceId}`;
        const token = tokenOf(unitId);
        map.set(cellKey, Object.freeze({
            unitId,
            candidateId: token,
            starId,
            palaceId,
            cellKey,
            decisionKey: DERIVED_MAJOR_DECISION_KEY,
            ruleBasis: 'derived_rule',
        }));
    }
    return map;
})();

export const DERIVED_MAJOR_CELL_KEYS = Object.freeze([...DERIVED_MAJOR_CELL_ENTRY_MAP.keys()].sort());

export function resolveMajorUnitId({ unitId = null, candidateId = null } = {}) {
    if (typeof unitId === 'string' && unitId.length > 0) return unitId;
    if (typeof candidateId === 'string' && candidateId.length > 0) {
        try {
            return unitIdOf(candidateId);
        } catch {
            return null;
        }
    }
    return null;
}

export function isDerivedMajorUnitId(unitId) {
    return typeof unitId === 'string' && DERIVED_MAJOR_UNIT_SET.has(unitId);
}

export function isDerivedMajorRecord({ unitId = null, candidateId = null, servedUnder = null } = {}) {
    const resolvedId = resolveMajorUnitId({ unitId, candidateId });
    if (resolvedId && DERIVED_MAJOR_UNIT_SET.has(resolvedId)) return true;
    if (typeof candidateId === 'string' && DERIVED_MAJOR_TOKEN_SET.has(candidateId)) return true;
    if (Array.isArray(servedUnder) && servedUnder.some((k) => DERIVED_MAJOR_DECISION_SET.has(k))) return true;
    if (Array.isArray(servedUnder?.decisions) && servedUnder.decisions.some((k) => DERIVED_MAJOR_DECISION_SET.has(k))) {
        return true;
    }
    return false;
}

export function isDerivedMajorCell(starId, palaceId) {
    if (typeof starId !== 'string' || typeof palaceId !== 'string') return false;
    return DERIVED_MAJOR_CELL_ENTRY_MAP.has(`${starId}|${palaceId}`);
}

export function getDerivedMajorCellDescriptor(starId, palaceId) {
    if (typeof starId !== 'string' || typeof palaceId !== 'string') return null;
    return DERIVED_MAJOR_CELL_ENTRY_MAP.get(`${starId}|${palaceId}`) ?? null;
}

/**
 * Classifies a Major contextual unit or cell deterministically without mutating
 * historical synthesis artifacts:
 *   - Any unit in MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01 -> 'derived_rule' (never 'classical_rule')
 *   - Explicit Major unit when co-evaluated or explicitly marked -> 'explicit_rule' or 'classical_rule'
 *   - Pre-execution cell fallback when derived-only and no explicit rule is authorized -> 'derived_rule'
 */
export function classifyMajorContextualRuleBasis({
    unitId = null,
    candidateId = null,
    servedUnder = null,
    regime = null,
    starId = null,
    palaceId = null,
    hasExplicitAuthorized = false,
    explicitBasisLabel = 'classical_rule',
} = {}) {
    if (isDerivedMajorRecord({ unitId, candidateId, servedUnder })) {
        const hasFallbackKey = (Array.isArray(servedUnder) && servedUnder.includes(DERIVED_MAJOR_FALLBACK_DECISION_KEY))
            || (Array.isArray(servedUnder?.decisions) && servedUnder.decisions.includes(DERIVED_MAJOR_FALLBACK_DECISION_KEY));
        return hasFallbackKey || regime === 'derived_fallback' ? 'derived_fallback' : 'derived_rule';
    }
    const resolvedId = resolveMajorUnitId({ unitId, candidateId });
    if (!resolvedId && isDerivedMajorCell(starId, palaceId)) {
        return hasExplicitAuthorized ? explicitBasisLabel : 'derived_rule';
    }
    return explicitBasisLabel;
}

/**
 * Enforces strict explicit_rule > derived_rule cell precedence across served/candidate records
 * for one (starId, palaceId) Major cell: if any explicit unit is present, derived-only fallback
 * records are suppressed from active emission.
 */
export function resolveMajorCellEffectiveBasis(records = []) {
    const list = Array.isArray(records) ? records : [];
    const explicitRecords = [];
    const derivedRecords = [];
    for (const rec of list) {
        if (!rec || typeof rec !== 'object') continue;
        if (isDerivedMajorRecord(rec)) derivedRecords.push(rec);
        else explicitRecords.push(rec);
    }
    if (explicitRecords.length > 0) {
        return Object.freeze({
            ruleBasis: 'explicit_rule',
            explicitRulePresent: true,
            suppressedDerivedCount: derivedRecords.length,
            activeRecords: Object.freeze(explicitRecords),
            suppressedDerivedRecords: Object.freeze(derivedRecords),
        });
    }
    if (derivedRecords.length > 0) {
        const isFallback = derivedRecords.some((rec) =>
            rec?.regime === 'derived_fallback'
            || (Array.isArray(rec?.servedUnder) && rec.servedUnder.includes(DERIVED_MAJOR_FALLBACK_DECISION_KEY))
            || (Array.isArray(rec?.servedUnder?.decisions) && rec.servedUnder.decisions.includes(DERIVED_MAJOR_FALLBACK_DECISION_KEY)),
        );
        return Object.freeze({
            ruleBasis: isFallback ? 'derived_fallback' : 'derived_rule',
            explicitRulePresent: false,
            suppressedDerivedCount: 0,
            activeRecords: Object.freeze(derivedRecords),
            suppressedDerivedRecords: Object.freeze([]),
        });
    }
    return Object.freeze({
        ruleBasis: 'classical_rule',
        explicitRulePresent: false,
        suppressedDerivedCount: 0,
        activeRecords: Object.freeze([]),
        suppressedDerivedRecords: Object.freeze([]),
    });
}
