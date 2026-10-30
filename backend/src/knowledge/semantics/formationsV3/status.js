// Formation V3 status lattice. Structural applicability only: no meaning, polarity, grade or score exists here.
// Kleene combination matches interpretationV3/applicability.js runTree; vocabulary matches classifyApplicability.
export const FORMATION_STATUSES = Object.freeze(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'EXCLUDED', 'DOES_NOT_APPLY', 'NOT_EVALUABLE', 'CONTESTED']);
export const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';

const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
export const isPositive = status => POSITIVE.has(status);

export const kleeneAnd = statuses => statuses.includes(N) ? N : statuses.includes(U) ? U : M;
export const kleeneOr = statuses => statuses.includes(M) ? M : statuses.includes(U) ? U : N;
export const kleeneNot = status => status === M ? N : status === N ? M : U;

/**
 * Step 1 of the merge order. rows: [{assignment:{[conventionId]:alternative}, outcome}].
 * conventions: Map or object keyed by convention id (status, approved, alternatives).
 * A convention is decisive when flipping only it (all others fixed) changes the outcome.
 */
export function mergeConventionOutcomes(rows, conventions = new Map()) {
    const lookup = id => conventions instanceof Map ? conventions.get(id) : conventions?.[id];
    const ids = [...new Set(rows.flatMap(row => Object.keys(row.assignment ?? {})))].sort();
    const outcomes = new Set(rows.map(row => row.outcome));
    if (outcomes.size === 1) {
        return { status: rows[0].outcome, decisive: [], nonDecisive: ids, unapproved: [], reasonCodes: [] };
    }
    const decisive = ids.filter(id => rows.some(a => rows.some(b => a.outcome !== b.outcome
        && ids.every(other => other === id ? a.assignment[other] !== b.assignment[other] : a.assignment[other] === b.assignment[other]))));
    const nonDecisive = ids.filter(id => !decisive.includes(id));
    const unapproved = decisive.filter(id => {
        const convention = lookup(id);
        return !(convention?.status === 'APPROVED' && convention.alternatives?.includes(convention.approved));
    });
    if (unapproved.length) {
        return { status: 'UNRESOLVED', decisive, nonDecisive, unapproved,
            reasonCodes: unapproved.map(id => `CONVENTION_UNAPPROVED:${id}`) };
    }
    const chosen = rows.filter(row => decisive.every(id => row.assignment[id] === lookup(id).approved));
    const set = new Set(chosen.map(row => row.outcome));
    if (set.size !== 1) return { status: 'UNRESOLVED', decisive, nonDecisive, unapproved: [], reasonCodes: ['CONVENTION_INTERACTION_UNRESOLVED'] };
    const [outcome] = set;
    return { status: outcome === 'APPLIES' ? 'APPLIES_UNDER_CONVENTION' : outcome, decisive, nonDecisive, unapproved: [], reasonCodes: [] };
}

/** Step 2. No winner is ever chosen between differing readings (CONTRADICTION_FRAMEWORK 3.1 precedence). */
export function mergeReadings(outcomes, readingRelation = null) {
    if (new Set(outcomes).size === 1) return { status: outcomes[0], reasonCodes: [] };
    if (readingRelation === 'UNRESOLVED_SOURCE_DISAGREEMENT') return { status: 'UNRESOLVED', reasonCodes: ['SOURCE_DISAGREEMENT_OPEN'] };
    if (readingRelation === 'GENUINE_CONTRADICTION') return { status: 'CONTESTED', reasonCodes: ['GENUINE_CONTRADICTION_READINGS'] };
    return { status: 'UNRESOLVED', reasonCodes: ['READING_RELATION_MISSING'] };
}

/** Step 3. Positive claims need COMPLETE evidence; negatives keep their value. */
export function capBySource(status, evidenceState, usage = 'source_bound') {
    // An unsourced peer has no source to be COMPLETE against: its evidence state can never lift it to a positive status.
    if (isPositive(status) && (evidenceState !== 'COMPLETE' || usage === 'unsourced_peer')) {
        return { status: 'UNRESOLVED', reasonCodes: [evidenceState === 'CONFLICT' ? 'DEFINITION_DISPUTE' : 'SOURCE_EVIDENCE_INCOMPLETE'] };
    }
    if (usage === 'unsourced_peer' && (status === 'DOES_NOT_APPLY' || status === 'EXCLUDED')) {
        return { status, reasonCodes: ['FORMULA_GEOMETRY_ONLY'] };
    }
    return { status, reasonCodes: [] };
}
