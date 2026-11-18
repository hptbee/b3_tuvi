// Inactive-by-default evaluator for MDC-SUPGRP/1 (DRAFT_PENDING_LEAD_SELECTION).
// Implements CO_HOST_ONLY attribution for classical named supporting-star pairs; never active unless explicitly adopted.

export const SUPGRP_CONTRACT = 'MDC-SUPGRP/1';
export const SUPGRP_DECISION_KEY = 'MDC-SUPGRP/1#SUP-GRP';

export const VALID_FUNCTIONAL_PALACES = Object.freeze(new Set([
    'menh', 'huynh_de', 'phu_the', 'tu_tuc', 'tai_bach', 'tat_ach',
    'thien_di', 'no_boc', 'quan_loc', 'dien_trach', 'phuc_duc', 'phu_mau',
]));

export const SUPGRP_REACHABLE_COHOST_PAIRS = Object.freeze([
    Object.freeze(['ta_phu', 'huu_bat']),
    Object.freeze(['van_xuong', 'van_khuc']),
    Object.freeze(['thien_khoc', 'thien_hu']),
    Object.freeze(['hoa_tinh', 'linh_tinh']),
    Object.freeze(['dia_khong', 'dia_kiep']),
    Object.freeze(['tam_thai', 'bat_toa']),
    Object.freeze(['an_quang', 'thien_quy']),
    Object.freeze(['long_tri', 'phuong_cac']),
]);

export const SUPGRP_FIXED_TRINE_ONLY_PAIRS = Object.freeze([
    Object.freeze(['thai_phu', 'phong_cao']),
    Object.freeze(['co_than', 'qua_tu']),
]);

export const SUPGRP_ALLOWED_PAIRS = Object.freeze([
    ...SUPGRP_REACHABLE_COHOST_PAIRS,
    ...SUPGRP_FIXED_TRINE_ONLY_PAIRS,
]);

export const SUPGRP_NEVER_COHOST_PAIRS = Object.freeze([
    Object.freeze(['kinh_duong', 'da_la']),
    Object.freeze(['thien_khoi', 'thien_viet']),
]);

const pairKey = (a, b) => (a < b ? `${a}:${b}` : `${b}:${a}`);
const ALLOWED_PAIR_KEYS = new Set(SUPGRP_ALLOWED_PAIRS.map(([a, b]) => pairKey(a, b)));
const BARRED_PAIR_KEYS = new Set(SUPGRP_NEVER_COHOST_PAIRS.map(([a, b]) => pairKey(a, b)));

/** Gate check: refuses evaluation unless MDC-SUPGRP/1#SUP-GRP is active in `active`. */
export function checkSupGrpGate(pendingKeys = [], active = new Set()) {
    if (!Array.isArray(pendingKeys)) {
        return { ok: false, reasons: ['INVALID_PENDING_DECISIONS'] };
    }
    const req = pendingKeys.filter((k) => k === SUPGRP_DECISION_KEY);
    if (!req.length) return { ok: true, reasons: [] };
    if (!active?.has(SUPGRP_DECISION_KEY)) {
        return { ok: false, reasons: [`P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}`] };
    }
    return { ok: true, reasons: [] };
}

/**
 * Fail-closed CO_HOST_ONLY evaluator for MDC-SUPGRP/1.
 * Enforces active authority, canonical 2-star pair validation, duplicate rejection, host-star membership, and functional-palace validation.
 */
export function evalSupGrpCohost({ stars, hostStars, target = null, hostStarId = null, active = null } = {}) {
    if (!active?.has(SUPGRP_DECISION_KEY)) {
        return { result: 'UNRESOLVED', reason: `P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}` };
    }
    if (target !== null && (typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target))) {
        return { result: 'UNRESOLVED', reason: `INVALID_TARGET_PALACE:${String(target)}` };
    }
    if (!Array.isArray(stars) || stars.length !== 2 || !(hostStars instanceof Set)) {
        return { result: 'UNRESOLVED', reason: 'INVALID_GROUP_OPERAND' };
    }
    if (!stars.every((s) => typeof s === 'string' && s.length > 0)) {
        return { result: 'UNRESOLVED', reason: 'INVALID_GROUP_OPERAND' };
    }
    if (new Set(stars).size !== 2) {
        return { result: 'UNRESOLVED', reason: 'DUPLICATE_GROUP_STAR' };
    }
    if (hostStarId !== null && hostStarId !== undefined) {
        if (typeof hostStarId !== 'string' || !stars.includes(hostStarId)) {
            return { result: 'UNRESOLVED', reason: 'HOST_NOT_IN_GROUP_PAIR' };
        }
    }
    const key = pairKey(stars[0], stars[1]);
    if (BARRED_PAIR_KEYS.has(key)) {
        return { result: 'UNRESOLVED', reason: 'BARRED_COHOST_PAIR' };
    }
    if (!ALLOWED_PAIR_KEYS.has(key)) {
        return { result: 'UNRESOLVED', reason: 'UNSUPPORTED_GROUP_PAIR' };
    }
    const allPresent = stars.every((s) => hostStars.has(s));
    return { result: allPresent ? 'MATCH' : 'NO_MATCH', reason: allPresent ? null : 'COHOST_PAIR_INCOMPLETE' };
}
