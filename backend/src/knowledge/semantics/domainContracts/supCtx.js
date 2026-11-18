// Inactive-by-default evaluator for MDC-SUPCTX/1 (DRAFT_PENDING_LEAD_SELECTION).
// Fails closed whenever the required MDC-SUPCTX/1 decision keys are absent from `active`.
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from './contracts.js';

export const SUPCTX_MAIN_STARS = Object.freeze([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
    'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
]);
export const SUPCTX_MINOR_STARS = Object.freeze([
    'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'thien_khoi', 'thien_viet',
    'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep',
]);

// Single-element J2 stars for S4 (相生 at 寅, branchId === 3). Two-element or water stars stay UNRESOLVED.
const S4_YIN_RESULT = Object.freeze({
    hoa_tinh: 'MATCH',
    linh_tinh: 'MATCH',
    loc_ton: 'NO_MATCH',
    ta_phu: 'NO_MATCH',
    van_xuong: 'NO_MATCH',
    kinh_duong: 'NO_MATCH',
    da_la: 'NO_MATCH',
    van_khuc: 'UNRESOLVED',
});

const normalizeZoneVerb = (verb) => (verb === 'jia' ? 'gia' : verb === 'jian' ? 'kien' : verb === 'hui' ? 'hoi' : verb);

/** S2 zone check for a star list in host / opposite / tam phương tứ chính. */
export function evalSupZoneTail(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_ZONE_INPUT' });
    }
    const { verb, tailStars, hostStarId, cohostStarIds = [], hostStars, oppositeStars, tamPhuongStars } = opts;
    const normVerb = normalizeZoneVerb(verb);
    if (normVerb !== 'gia' && normVerb !== 'kien' && normVerb !== 'hoi') {
        return Object.freeze({ result: 'UNRESOLVED', reason: `UNSUPPORTED_TAIL_VERB:${String(verb)}` });
    }
    if (!Array.isArray(tailStars) || tailStars.length === 0 || tailStars.some((s) => typeof s !== 'string' || !s.trim())) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_TAIL_STARS' });
    }
    if (typeof hostStarId !== 'string' || !hostStarId.trim()) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_HOST_STAR' });
    }
    if (cohostStarIds !== undefined && cohostStarIds !== null
        && (!Array.isArray(cohostStarIds) || cohostStarIds.some((s) => typeof s !== 'string' || !s.trim()))) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_COHOST_STARS' });
    }
    if (!(hostStars instanceof Set) || !(oppositeStars instanceof Set) || !(tamPhuongStars instanceof Set)) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_ZONE_STARS' });
    }
    const cohosts = Array.isArray(cohostStarIds) ? cohostStarIds : [];
    // Guard against self-referential tokens (e.g. 鈴 in linh_tinh:thien_di J2:710) and co-host self-exclusion.
    const nonHost = tailStars.filter((s) => s !== hostStarId);
    if (!nonHost.length && !cohosts.length) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'SELF_REFERENTIAL_TAIL' });
    }
    const excluded = new Set([hostStarId, ...cohosts]);
    const candidates = tailStars.filter((s) => !excluded.has(s));
    if (!candidates.length) {
        return Object.freeze({ result: 'NO_MATCH', reason: 'SELF_EXCLUDED_TAIL' });
    }
    const inHost = candidates.some((s) => hostStars.has(s));
    if (inHost) return Object.freeze({ result: 'MATCH', reason: null });
    if (normVerb === 'hoi') {
        const inTamPhuong = candidates.some((s) => tamPhuongStars.has(s) || oppositeStars.has(s));
        return inTamPhuong
            ? Object.freeze({ result: 'UNRESOLVED', reason: 'HOI_OUTSIDE_HOST' })
            : Object.freeze({ result: 'NO_MATCH', reason: null });
    }
    // 加 / 見 (and 見…湊): opposite-palace only is UNRESOLVED; 三方-only is NO_MATCH with disclosure.
    if (candidates.some((s) => oppositeStars.has(s))) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'OPPOSITE_ONLY' });
    }
    const inTamPhuong = candidates.some((s) => tamPhuongStars.has(s));
    return Object.freeze({ result: 'NO_MATCH', reason: inTamPhuong ? 'SAN_FANG_DISCLOSED' : null });
}

/** S3 獨守 / 單居 3-way check across 14 main + 13 named minor + entry-named stars. */
export function evalSupSolo(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_SOLO_INPUT' });
    }
    const { hostStarId, hostStars, entryExtraStars = [] } = opts;
    if (
        typeof hostStarId !== 'string'
        || !hostStarId.trim()
        || !(hostStars instanceof Set)
        || !Array.isArray(entryExtraStars)
        || entryExtraStars.some((s) => typeof s !== 'string' || !s.trim())
    ) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_SOLO_INPUT' });
    }
    if (!hostStars.has(hostStarId)) {
        return Object.freeze({ result: 'NO_MATCH', reason: `HOST_ABSENT:${hostStarId}` });
    }
    if (SUPCTX_MAIN_STARS.some((s) => hostStars.has(s))) return Object.freeze({ result: 'NO_MATCH', reason: null });
    const watch = new Set([...SUPCTX_MINOR_STARS, ...entryExtraStars]);
    watch.delete(hostStarId);
    for (const s of watch) {
        if (hostStars.has(s)) return Object.freeze({ result: 'UNRESOLVED', reason: `OTHER_MINOR_PRESENT:${s}` });
    }
    return Object.freeze({ result: 'MATCH', reason: 'SUP_SOLO_CONVENTION' });
}

/** S4 相生 at 寅 (branchId === 3) for single-element J2 stars. */
export function evalSupXiangSheng(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_STAR_ID' });
    }
    const { starId, branchId } = opts;
    if (typeof starId !== 'string' || !starId.trim()) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_STAR_ID' });
    }
    if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12) {
        return Object.freeze({ result: 'UNRESOLVED', reason: 'INVALID_BRANCH' });
    }
    if (branchId !== 3) return Object.freeze({ result: 'UNRESOLVED', reason: 'NOT_YIN_BRANCH' });
    const r = Object.hasOwn(S4_YIN_RESULT, starId) ? S4_YIN_RESULT[starId] : 'UNRESOLVED';
    return Object.freeze({ result: r, reason: r === 'UNRESOLVED' ? 'XIANGSHENG_OPEN' : null });
}

/** Gate check: refuses evaluation unless every required MDC-SUPCTX/1 key is active in `active`. */
export function checkSupCtxGate(pendingKeys = [], active = new Set()) {
    if (!Array.isArray(pendingKeys)) {
        return Object.freeze({ ok: false, reasons: Object.freeze(['INVALID_PENDING_DECISIONS']) });
    }
    if (active !== undefined && active !== null && !(active instanceof Set)) {
        return Object.freeze({ ok: false, reasons: Object.freeze(['INVALID_ACTIVE_AUTHORITY_SET']) });
    }
    const effectiveActive = active ?? new Set();
    const req = pendingKeys.filter((k) => SUPPORTING_REACHABLE_DECISION_KEYS.includes(k));
    const missing = req.filter((k) => !effectiveActive.has(k));
    if (missing.length) {
        return Object.freeze({ ok: false, reasons: Object.freeze(missing.map((k) => `P2_DECISION_NOT_ACTIVE:${k}`)) });
    }
    if (req.includes(DK.SUP_EX1) && !effectiveActive.has(DK.SUP_ZONE)) {
        return Object.freeze({ ok: false, reasons: Object.freeze([`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`]) });
    }
    return Object.freeze({ ok: true, reasons: Object.freeze([]) });
}
