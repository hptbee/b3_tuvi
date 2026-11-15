// Structural cách-cục post-processing over evaluateFormationBatch results: thành cách / phá cách classification,
// geometry-derived mutual exclusion and (unauthorised) priority. Pure, deterministic, frozen output. Nothing here produces
// meaning, polarity, grade, score or prose, and nothing changes a result status: interpretationAllowed stays false (D2-R3).
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const isStr = x => typeof x === 'string' && x.length > 0;

/**
 * Structural state labels. THANH_CACH* only says a source-defined configuration is present (and evidence is COMPLETE);
 * PHA_CACH says a defined, source-stated breaking condition matched. Neither is an auspicious or adverse reading.
 */
const CACH_STATE = Object.freeze({
    APPLIES: 'THANH_CACH_STRUCTURAL', APPLIES_UNDER_CONVENTION: 'THANH_CACH_UNDER_CONVENTION', EXCLUDED: 'PHA_CACH_STRUCTURAL',
    DOES_NOT_APPLY: 'KHONG_THANH_CACH', UNRESOLVED: 'CHUA_XAC_DINH', CONTESTED: 'TRANH_CHAP', NOT_EVALUABLE: 'KHONG_DANH_GIA_DUOC'
});
export const CACH_STATES = Object.freeze([...new Set(Object.values(CACH_STATE))]);

/** One formation result -> structural cách state. Pending qualifiers (19.5 "chiết giảm") are disclosed, never applied. */
export function cachStateOf(result) {
    const status = result?.status;
    const state = CACH_STATE[status] ?? 'KHONG_DANH_GIA_DUOC';
    const codes = Array.isArray(result?.reasonCodes) ? result.reasonCodes : [];
    return freeze({
        definitionId: result?.definitionId ?? null, status: status ?? null, cachState: state,
        matchedAnchors: Array.isArray(result?.matchedAnchors) ? [...result.matchedAnchors] : [],
        qualifierPending: codes.some(code => code === 'QUALIFIER_UNRESOLVED' || code === 'QUALIFIER_EFFECT_REQUIRES_D2'),
        qualifierEffect: 'NOT_AUTHORIZED', interpretationAllowed: false
    });
}

/**
 * Geometry-derived exclusions: two definitions whose positive conditions need the same singly-placed star on different
 * branches (or two stars that the casting rules never seat together). Both positive on one chart means the input facts are
 * inconsistent, never that one formation "wins". basis states the placement fact; it is not a source claim.
 */
export const FORMATION_EXCLUSIONS_V1 = freeze([
    { exclusionId: 'FX-01', left: 'FD-04', right: 'FD-P3-06', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Thái Âm is placed once: FD-04 needs it at Hợi, FD-P3-06 at Tý (Mệnh or Quan Lộc in both)' },
    { exclusionId: 'FX-02', left: 'FD-P3-27', right: 'FD-P3-28', kind: 'STRUCTURALLY_EXCLUSIVE',
        basis: 'Cự Môn and Tham Lang sit on adjacent branches of the Thiên Phủ series, so both are never seated in Mệnh' }
]);

/**
 * Priority between formations (one superseding another) needs a source-stated relation AND an adopted decision record.
 * None exists: the list is empty and any supplied priority is reported NOT_APPLIED.
 */
export const FORMATION_PRIORITIES_V1 = freeze([]);

const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);

/**
 * results: evaluateFormationBatch(...).results. Returns per-result cách state, exclusion checks and priority notes.
 * A violated exclusion marks both sides FACT_CONFLICT in `conflicts`; statuses are never rewritten here.
 */
export function analyzeFormationSet(results, { exclusions = FORMATION_EXCLUSIONS_V1, priorities = FORMATION_PRIORITIES_V1 } = {}) {
    const list = Array.isArray(results) ? results : [];
    const byId = new Map(list.map(r => [r?.definitionId, r]));
    const exclusionChecks = exclusions.map(rule => {
        const left = byId.get(rule.left), right = byId.get(rule.right);
        if (!left || !right) return { exclusionId: rule.exclusionId, state: 'NOT_CHECKED', reason: 'MEMBER_NOT_IN_BATCH' };
        const both = POSITIVE.has(left.status) && POSITIVE.has(right.status);
        return { exclusionId: rule.exclusionId, state: both ? 'VIOLATED' : 'CONSISTENT', left: rule.left, right: rule.right };
    });
    const conflicts = exclusionChecks.filter(c => c.state === 'VIOLATED').flatMap(c => [c.left, c.right]);
    const priorityNotes = (Array.isArray(priorities) ? priorities : []).map(p => ({
        priorityId: isStr(p?.priorityId) ? p.priorityId : null, effect: 'NOT_APPLIED',
        reason: isStr(p?.adoptedDecisionRef) ? 'PRIORITY_CONTRACT_NOT_WIRED' : 'PRIORITY_NOT_AUTHORIZED'
    }));
    return freeze({
        states: list.map(cachStateOf), exclusionChecks, conflicts: [...new Set(conflicts)].sort(), priorityNotes,
        precedence: 'NONE', netting: false, interpretationAllowed: false
    });
}
