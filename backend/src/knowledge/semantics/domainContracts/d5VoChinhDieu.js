// D5-VCD-BORROWING/v1 (option D5-B/v1-narrow). INERT: borrowing is ALWAYS held (D5_NOT_ADOPTED). Records carry no prose and no fertility
// statement. Opposite-palace geometry is navigation only. No module in backend/src imports this file. Pure (no fs/env/clock/network).
import { getStarById, listCatalogStars } from '../../../engine/starCatalog.js';
import { mainStarInventory } from './d8aScope.js';
import { INTERPRETATION_HOLD, PUBLICATION, v2ActiveStagedKeys } from './d245Contracts.js';
import { DK } from './contracts.js';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** Opposite palace = branch index + 6 mod 12 (PROJECT_CONVENTION navigation). */
export function oppositeBranch(b) {
    return Number.isInteger(b) && b >= 1 && b <= 12 ? ((b - 1 + 6) % 12) + 1 : null;
}

export const D5_SCOPES = deepFreeze({
    'D5-S1': { scopeId: 'D5-S1', palace: 'tu_tuc', status: 'RECOMMENDED_PENDING_OWNER_ADOPTION' },
    'D5-S1b': { scopeId: 'D5-S1b', palace: 'tu_tuc', status: 'WITHHELD', what: 'child counts of J2 605-631 applied to borrowed stars' },
    'D5-S2': { scopeId: 'D5-S2', palace: 'menh', status: 'WITHHELD' },
    'D5-S3': { scopeId: 'D5-S3', palace: 'all other palaces', status: 'WITHHELD' },
});
export function d5ScopeFor(functionId) {
    if (functionId === 'tu_tuc') return D5_SCOPES['D5-S1'];
    if (functionId === 'menh') return D5_SCOPES['D5-S2'];
    return typeof functionId === 'string' && functionId ? D5_SCOPES['D5-S3'] : null;
}

const MAIN_IDS = listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
// Catalog ids verified against starCatalog: no correction was needed. 刑 = thien_hinh, 耗 = dai_hao + tieu_hao, 忌 = hoa_ky (category tu_hoa).
export const R_SECTION_CANDIDATE_ROSTER = deepFreeze([...MAIN_IDS, 'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh',
    'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet', 'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky']);
export const ROSTER_STATUS = 'CANDIDATE_NEEDS_REVIEW';
const ROSTER = new Set(R_SECTION_CANDIDATE_ROSTER);
const STAR_CATEGORIES = ['chinh_tinh', 'phu_tinh', 'tu_hoa'];

const palaceOf = (normalized, functionId) => (normalized?.palaces ?? []).filter((p) => p?.functionId === functionId);
/** true when every star of the palace is a catalog star whose given category is present and equals the catalog's. */
const starsValid = (palace) => Array.isArray(palace?.stars) && palace.stars.every((s) => { const c = getStarById(s?.starId); return !!c && typeof s.category === 'string' && s.category === c.category; });

/**
 * D5-S1 trigger. R-LITERAL is 'no star of any class the engine profile places'. Whether the engine's Tuần/Triệt markers (category 'marker') count is not
 * stated by the source; it is an open reading (review MEDIUM, owner question), so a Tử Tức holding only a marker is UNRESOLVED
 * (D5_MARKER_READING_OPEN), never MATCH (markerReading:'OPEN'). Any other star of the engine profile, 紅鸞 and 天刑 included,
 * makes R-LITERAL occupied.
 */
export function d5S1Trigger(normalized, { capability = null } = {}) {
    const d5Adopted = v2ActiveStagedKeys(capability).has(DK.D5_1A);
    const rosterStatus = d5Adopted ? 'ADOPTED_D5_1A' : ROSTER_STATUS;
    const unresolved = (reason, extra = {}) => deepFreeze({ trigger: 'UNRESOLVED', reason, readings: null, tuTucBranch: null, oppositeBranch: null, rosterStatus, markerReading: 'OPEN', ...extra });
    const found = palaceOf(normalized, 'tu_tuc');
    if (found.length !== 1 || !Number.isInteger(found[0].branchId) || found[0].branchId < 1 || found[0].branchId > 12 || !mainStarInventory(normalized).complete || !starsValid(found[0])) {
        return unresolved('INSUFFICIENT_FACTS');
    }
    const stars = found[0].stars;
    const main = stars.some((s) => s.category === 'chinh_tinh');
    const literal = stars.some((s) => STAR_CATEGORIES.includes(s.category));
    const section = stars.some((s) => ROSTER.has(s.starId));
    const marker = stars.some((s) => s.category === 'marker') || Boolean(found[0]?.isTuan || found[0]?.isTriet);
    const readings = {
        R_MAIN: main ? 'OCCUPIED' : 'EMPTY',
        R_SECTION: section ? 'OCCUPIED' : d5Adopted ? 'EMPTY' : 'EMPTY_UNDER_CANDIDATE_ROSTER',
        R_LITERAL: literal ? 'OCCUPIED' : marker ? 'MARKER_ONLY_OPEN' : 'EMPTY',
    };
    let trigger, reason;
    if (d5Adopted) {
        if (main) { trigger = 'NO_MATCH'; reason = 'MAIN_STAR_PRESENT'; }
        else if (section) { trigger = 'NO_MATCH'; reason = 'R_SECTION_OCCUPIED'; }
        else if (marker) { trigger = 'UNRESOLVED'; reason = 'D5_MARKER_READING_OPEN'; }
        else { trigger = 'MATCH'; reason = null; }
    } else if (!literal && marker) {
        trigger = 'UNRESOLVED'; reason = 'D5_MARKER_READING_OPEN';
    } else if (!literal) {
        trigger = 'MATCH'; reason = null;
    } else if (main) {
        trigger = 'NO_MATCH'; reason = 'MAIN_STAR_PRESENT';
    } else {
        trigger = 'UNRESOLVED'; reason = 'D5_TRIGGER_READING_DISAGREES';
    }
    return deepFreeze({ trigger, reason, readings, tuTucBranch: found[0].branchId, oppositeBranch: oppositeBranch(found[0].branchId), rosterStatus, markerReading: 'OPEN' });
}

const REQUIRED_EVIDENCE = ['REVIEWED_R_SECTION_ROSTER', 'SCHOOL_BINDING_FOR_BORROWING_UNIT', 'INDEPENDENT_COLLATION_OF_J2_602_OR_OWNER_ACCEPTANCE', 'ENGINE_CAST_TRIGGER_FIXTURES'];

/** Fail-closed unless MDC-D5/1#D5-1A is active in AUTHORITY_V2 of a genuine capability (null/simulated/forged always stay held). */
export function d5BorrowingEvidence(normalized, { capability } = {}) {
    const d5Adopted = v2ActiveStagedKeys(capability).has(DK.D5_1A);
    const trigger = d5S1Trigger(normalized, { capability });
    const opp = trigger.oppositeBranch;
    const oppPalace = opp === null ? null : (normalized?.palaces ?? []).find((p) => p?.branchId === opp) ?? null;
    const oppFunctionId = oppPalace && typeof oppPalace.functionId === 'string' ? oppPalace.functionId : null;
    // Context only when the trigger MATCHes. Markers (Tuần/Triệt) are not stars and are not cited. Stars keep their OWN palace identity.
    const context = trigger.trigger === 'MATCH' && oppFunctionId && Array.isArray(oppPalace.stars)
        ? oppPalace.stars.filter((s) => s.category !== 'marker').map((s) => ({ starId: s.starId, category: s.category, palaceFunctionId: oppFunctionId, citation: 'J2:602', role: 'BORROWING_CONTEXT' }))
        : [];
    if (!d5Adopted) {
        return deepFreeze({
            status: 'UNRESOLVED_D5', borrowedUnitIds: [], borrowedMainStarIds: [], holds: ['D5_NOT_ADOPTED', 'D5_S1_REQUIRED_EVIDENCE_MISSING'], requiredEvidence: REQUIRED_EVIDENCE,
            publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, geometry: 'NAVIGATION_ONLY',
            prospective: { scope: 'D5-S1', trigger, oppositeBranch: opp, oppositeFunctionId: oppFunctionId, context, childCount: null, countRule: 'D5-S1b WITHHELD',
                brightnessAtEmptyBranch: 'NOT_EVALUATED', tuanTrietEffect: 'NONE_ADOPTED', clauseScope: '主有幾子 only' },
        });
    }
    const status = trigger.trigger === 'MATCH' ? 'BORROWING_CONTEXT_ONLY' : trigger.trigger === 'NO_MATCH' ? 'NOT_APPLICABLE' : 'UNRESOLVED_D5';
    return deepFreeze({
        status, borrowedUnitIds: [], borrowedMainStarIds: [], borrowedStarsMutateOccupancy: false, oppositeStemBorrowed: false,
        sourceAuthentication: 'UNRESOLVED', expertVerified: false, sourceBasis: 'J2:602_SECONDARY_TRANSCRIPTION_BOUNDED',
        holds: [], requiredEvidence: REQUIRED_EVIDENCE, publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, geometry: 'NAVIGATION_ONLY',
        prospective: { scope: 'D5-S1', trigger, oppositeBranch: opp, oppositeFunctionId: oppFunctionId, context, childCount: null, countRule: 'D5-S1b WITHHELD',
            brightnessAtEmptyBranch: 'NOT_EVALUATED', tuanTrietEffect: 'NONE_ADOPTED', clauseScope: '主有幾子 only' },
    });
}

/** Any palace other than tu_tuc: WITHHELD (D5-S2 for menh, D5-S3 otherwise). */
export function d5PalaceEvidence(normalized, functionId) {
    if (functionId === 'tu_tuc') return deepFreeze({ scope: 'D5-S1', status: 'REFUSED', reason: 'USE_d5BorrowingEvidence', borrowedUnitIds: [], borrowedMainStarIds: [], geometry: 'NAVIGATION_ONLY' });
    const scope = d5ScopeFor(functionId);
    const found = palaceOf(normalized, functionId);
    const known = !!scope && found.length === 1 && mainStarInventory(normalized).complete && starsValid(found[0]);
    const vcd = known ? !found[0].stars.some((s) => s.category === 'chinh_tinh') : null;
    return deepFreeze({ scope: scope?.scopeId ?? null, status: 'WITHHELD', vcd, result: vcd ? 'UNRESOLVED_D5' : null, borrowedUnitIds: [], borrowedMainStarIds: [],
        geometry: 'NAVIGATION_ONLY', publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, holds: ['D5_NOT_ADOPTED'] });
}
