// D-7 minimal adoption wiring (contract MDC-D7/1, docs/planning/adoption/pending/D7/D7.decision-record.md). INERT: no record, record pin
// or AUTHORITY_V2 scope extension exists for MDC-D7/1, so no genuine capability carries its key and every convention keeps its static
// adoption value from temporalEvaluation.js TEMPORAL_CONVENTIONS. Consumed by the private temporal evaluator (temporalEvaluation.js), which
// defaults to authority = null today; passing a live runtime capability is a separate reviewed change. Pure: no fs, env, clock or network.
import { activeDecisions, decisionLanes, DECISION_LANES } from './authority.js';
import { DK } from './contracts.js';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

export const D7_CONTRACT = 'MDC-D7/1';

/** Convention id (temporalEvaluation.js TEMPORAL_CONVENTIONS) -> the one decision key that may adopt it. Calculation scope only. */
export const D7_CONVENTION_DECISIONS = deepFreeze({ LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: DK.D7_LN1 });
/** Static adoption values the key may lift. BLOCKED, PROPOSED, ENGINE_CONVENTION and PROVISIONAL_OPT_IN are never lifted. */
const LIFTABLE = Object.freeze(['NOT_ADOPTED']);

/** Read-only Wave-2 boundary & school-isolation locks governing D-7 temporal evaluation (no Han characters; metadata only). */
export const D7_WAVE2_BOUNDARY_LOCKS = deepFreeze({
    contract: D7_CONTRACT,
    decisionKey: DK.D7_LN1,
    status: 'INERT_NOT_ADOPTED',
    p7T01Scope: { recordId: 'OD-P7-T01-SCOPE-01/v1', status: 'SCOPE_APPROVED_CONTRACT_PENDING', claimKind: 'EMPHASIS_ONLY' },
    w1Juan6Audit: {
        workedChartsInspected: 9,
        startAgeEqualsCucObserved: [3, 4, 5],
        adjacentPalaceAnchor: 'DV-1',
        changShengContradiction: 'HW3-B-03',
        pendingHumanChecks: ['HW-06', 'HW3-C-01', 'HW3-C-03', 'HW3-C-06', 'HW3-B-03'],
        expertVerified: false,
        daiVanPosture: 'DV-5_PARALLEL_NAMED_CANDIDATES',
    },
    calendarBoundarySensitivity: {
        leapDay15: { b3Rule: 'day15', externalRule: 'split', day15LeapRowsDiverged: '72/72', years: [1960, 1984, 1990] },
        utc7VsUtc8Year1984: { civilDaysDiverged: 69, chartDiffs: 1210, spans: ['1984-05-30..1984-06-28', '1984-11-23..1984-12-31'], utc8LeapMonth10: 'UNRESOLVED' },
    },
    d3TemporalGate: {
        contract: 'MDC-D3/1',
        decisionKey: DK.L10,
        activeScope: 'NATAL_ONLY',
        nonNatalReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
        disputedStems: ['Canh', 'Tân', 'Nhâm'],
    },
    outOfP0Scope: ['BAC_PHAI_PHI_TINH', 'BAC_PHAI_TU_HOA_SELF_TRANSFORM', 'BAC_PHAI_LAI_NHAN_CUNG', 'TRUNG_CHAU_THREE_PLATE_ROTATION'],
});

/**
 * Effective adoption of one temporal convention. Returns 'OWNER_ADOPTED' only when the convention is mapped above, its static value is
 * NOT_ADOPTED and its key is active in the AUTHORITY_V2 lane of a genuine owner or combined capability. Otherwise the static value.
 * A simulated, forged or null capability never lifts anything.
 */
export function d7ConventionAdoption(conventionId, staticAdoption, capability) {
    const key = Object.hasOwn(D7_CONVENTION_DECISIONS, conventionId) ? D7_CONVENTION_DECISIONS[conventionId] : null;
    if (!key || !LIFTABLE.includes(staticAdoption)) return staticAdoption;
    let lanes = null, keys = new Set();
    try { lanes = decisionLanes(capability); } catch { lanes = null; }
    if (!lanes) return staticAdoption;
    try { keys = activeDecisions(capability); } catch { keys = new Set(); }
    return keys.has(key) && lanes[key] === DECISION_LANES.V2 ? 'OWNER_ADOPTED' : staticAdoption;
}
