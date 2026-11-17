// Inactive-by-default evaluator for MDC-SUPGRP/1 (DRAFT_PENDING_LEAD_SELECTION).
// Implements CO_HOST_ONLY attribution for classical named supporting-star pairs; never active unless explicitly adopted.

export const SUPGRP_CONTRACT = 'MDC-SUPGRP/1';
export const SUPGRP_DECISION_KEY = 'MDC-SUPGRP/1#SUP-GRP';

export const SUPGRP_ALLOWED_PAIRS = Object.freeze([
    Object.freeze(['ta_phu', 'huu_bat']),
    Object.freeze(['van_xuong', 'van_khuc']),
    Object.freeze(['thien_khoc', 'thien_hu']),
    Object.freeze(['hoa_tinh', 'linh_tinh']),
    Object.freeze(['dia_khong', 'dia_kiep']),
    Object.freeze(['tam_thai', 'bat_toa']),
    Object.freeze(['an_quang', 'thien_quy']),
    Object.freeze(['thai_phu', 'phong_cao']),
    Object.freeze(['long_tri', 'phuong_cac']),
    Object.freeze(['co_than', 'qua_tu']),
]);

export const SUPGRP_NEVER_COHOST_PAIRS = Object.freeze([
    Object.freeze(['kinh_duong', 'da_la']),
    Object.freeze(['thien_khoi', 'thien_viet']),
]);

/** Gate check: refuses evaluation unless MDC-SUPGRP/1#SUP-GRP is active in `active`. */
export function checkSupGrpGate(pendingKeys = [], active = new Set()) {
    const req = pendingKeys.filter((k) => k === SUPGRP_DECISION_KEY);
    if (!req.length) return { ok: true, reasons: [] };
    if (!active?.has(SUPGRP_DECISION_KEY)) {
        return { ok: false, reasons: [`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`] };
    }
    return { ok: true, reasons: [] };
}

/** CO_HOST_ONLY check: returns MATCH iff every star in `stars` occupies `hostStars`. */
export function evalSupGrpCohost({ stars = [], hostStars }) {
    if (!Array.isArray(stars) || stars.length < 2 || !hostStars) {
        return { result: 'UNRESOLVED', reason: 'INVALID_GROUP_OPERAND' };
    }
    const allPresent = stars.every((s) => hostStars.has(s));
    return { result: allPresent ? 'MATCH' : 'NO_MATCH', reason: allPresent ? null : 'COHOST_PAIR_INCOMPLETE' };
}
