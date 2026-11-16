// D-7 minimal adoption wiring (contract MDC-D7/1, docs/planning/adoption/pending/D7/D7.decision-record.md). INERT: no record, record pin
// or AUTHORITY_V2 scope extension exists for MDC-D7/1, so no genuine capability carries its key and every convention keeps its static
// adoption value from temporalEvaluation.js TEMPORAL_CONVENTIONS. Nothing in backend/src imports this module yet: connecting it to the
// private temporal evaluator (which receives no authority capability today) is a separate reviewed change. Pure: no fs, env, clock or network.
import { activeDecisions, decisionLanes, DECISION_LANES } from './authority.js';
import { DK } from './contracts.js';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** Convention id (temporalEvaluation.js TEMPORAL_CONVENTIONS) -> the one decision key that may adopt it. Calculation scope only. */
export const D7_CONVENTION_DECISIONS = deepFreeze({ LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: DK.D7_LN1 });
/** Static adoption values the key may lift. BLOCKED, PROPOSED, ENGINE_CONVENTION and PROVISIONAL_OPT_IN are never lifted. */
const LIFTABLE = Object.freeze(['NOT_ADOPTED']);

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
