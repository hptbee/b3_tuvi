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

const deepFreeze = (v) => {
    if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) {
        Object.values(v).forEach(deepFreeze);
        Object.freeze(v);
    }
    return v;
};

/**
 * Pure structural co-host reachability geometry for all 12 canonical supporting-star pairs under vn-tam-hop-default (tuviRules.mjs).
 * Read-only reference metadata only: never activates MDC-SUPGRP/1 or any interpretation rule.
 */
export const SUPGRP_COHOST_REACHABILITY_GEOMETRY = deepFreeze({
    'an_quang:thien_quy': {
        pairKey: 'an_quang:thien_quy',
        canonicalStars: ['an_quang', 'thien_quy'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [2, 8],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Suu (2) and Mui (8) under Van Xuong / Van Khuc +/- (day - 2).',
    },
    'bat_toa:tam_thai': {
        pairKey: 'bat_toa:tam_thai',
        canonicalStars: ['tam_thai', 'bat_toa'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [2, 8],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Suu (2) and Mui (8) under Ta Phu + (day - 1) and Huu Bat - (day - 1).',
    },
    'co_than:qua_tu': {
        pairKey: 'co_than:qua_tu',
        canonicalStars: ['co_than', 'qua_tu'],
        category: 'FIXED_TRINE_ONLY',
        allowedBySupGrp: true,
        cohostReachable: false,
        reachableCohostBranches: [],
        reachableBranchDeltas: [8],
        cyclicTrineDeltas: [4, 8],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12 in cyclic 4/8 trine',
        cohostBranchRule: 'Fixed trine separation (qua_tu = co_than - 4 mod 12 = +8 mod 12); never co-occupies any palace.',
    },
    'da_la:kinh_duong': {
        pairKey: 'da_la:kinh_duong',
        canonicalStars: ['kinh_duong', 'da_la'],
        category: 'NEVER_COHOST_BARRED',
        allowedBySupGrp: false,
        cohostReachable: false,
        reachableCohostBranches: [],
        reachableBranchDeltas: [10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12 (loc_ton + 1 vs loc_ton - 1)',
        cohostBranchRule: 'Barred pair in SUPGRP_NEVER_COHOST_PAIRS: fixed Loc Ton +/- 1 separation (delta 10 mod 12).',
    },
    'dia_khong:dia_kiep': {
        pairKey: 'dia_khong:dia_kiep',
        canonicalStars: ['dia_khong', 'dia_kiep'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [6, 12],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts strictly at [6, 12] (Ty at Gio Ngo / hour branch 7, Hoi at Gio Ti / hour branch 1); GR-01 keeps dia_khong separate from year-based thien_khong.',
    },
    'hoa_tinh:linh_tinh': {
        pairKey: 'hoa_tinh:linh_tinh',
        canonicalStars: ['hoa_tinh', 'linh_tinh'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [1, 3, 7, 9],
        reachableBranchDeltas: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        schoolProfileNote: 'vn-tam-hop-default (backend/src/engine/tuviRules.mjs) places hoa_tinh and linh_tinh moving in opposite directions, so co-hosts occur ONLY on [1, 3, 7, 9] (Dan-Ngo-Tuat and Than-Ti-Thin years only, zero co-hosts on Ty-Dau-Suu and Hoi-Mao-Mui years), differing from Toan Thu/iztro where movement differs.',
        reachableBirthYearTriadsForCohost: ['Dan-Ngo-Tuat', 'Than-Ti-Thin'],
        zeroCohostBirthYearTriads: ['Ty-Dau-Suu', 'Hoi-Mao-Mui'],
    },
    'huu_bat:ta_phu': {
        pairKey: 'huu_bat:ta_phu',
        canonicalStars: ['ta_phu', 'huu_bat'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [2, 8],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Suu (2, anSaoMonth 10) and Mui (8, anSaoMonth 4).',
    },
    'long_tri:phuong_cac': {
        pairKey: 'long_tri:phuong_cac',
        canonicalStars: ['long_tri', 'phuong_cac'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [2, 8],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Suu (2, Dau-year) and Mui (8, Mao-year).',
    },
    'phong_cao:thai_phu': {
        pairKey: 'phong_cao:thai_phu',
        canonicalStars: ['thai_phu', 'phong_cao'],
        category: 'FIXED_TRINE_ONLY',
        allowedBySupGrp: true,
        cohostReachable: false,
        reachableCohostBranches: [],
        reachableBranchDeltas: [8],
        cyclicTrineDeltas: [4, 8],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12 in cyclic 4/8 trine',
        cohostBranchRule: 'Fixed trine separation (thai_phu = van_khuc + 2, phong_cao = van_khuc - 2 -> delta 8 mod 12); never co-occupies any palace.',
    },
    'thien_hu:thien_khoc': {
        pairKey: 'thien_hu:thien_khoc',
        canonicalStars: ['thien_khoc', 'thien_hu'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [1, 7],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Ti (1, Ngo-year) and Ngo (7, Ti-year).',
    },
    'thien_khoi:thien_viet': {
        pairKey: 'thien_khoi:thien_viet',
        canonicalStars: ['thien_khoi', 'thien_viet'],
        category: 'NEVER_COHOST_BARRED',
        allowedBySupGrp: false,
        cohostReachable: false,
        reachableCohostBranches: [],
        reachableBranchDeltas: [2, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12 across all 10 birth-year stems',
        cohostBranchRule: 'Barred pair in SUPGRP_NEVER_COHOST_PAIRS and OD-SUP-KV-01 Point 2: never co-occupies any branch.',
    },
    'van_khuc:van_xuong': {
        pairKey: 'van_khuc:van_xuong',
        canonicalStars: ['van_xuong', 'van_khuc'],
        category: 'REACHABLE_COHOST',
        allowedBySupGrp: true,
        cohostReachable: true,
        reachableCohostBranches: [2, 8],
        reachableBranchDeltas: [0, 2, 4, 6, 8, 10],
        deltaBasis: '(canonicalStars[1] - canonicalStars[0] + 12) % 12',
        cohostBranchRule: 'Co-hosts only at Suu (2, Gio Dau) and Mui (8, Gio Mao).',
    },
});

/**
 * Pure read-only geometry lookup for a 2-star supporting pair (never activates authority).
 * Validates 2 distinct non-empty strings and an optional integer branchId in 1..12.
 */
export function inspectSupGrpPairGeometry(stars, branchId = null) {
    if (!Array.isArray(stars) || stars.length !== 2 || !stars.every((s) => typeof s === 'string' && s.trim().length > 0)) {
        return deepFreeze({
            known: false,
            category: null,
            pairKey: null,
            reachableCohostBranches: [],
            reachableBranchDeltas: [],
            branchReachableForCohost: null,
            reason: 'INVALID_GROUP_OPERAND',
        });
    }
    if (new Set(stars).size !== 2) {
        return deepFreeze({
            known: false,
            category: null,
            pairKey: null,
            reachableCohostBranches: [],
            reachableBranchDeltas: [],
            branchReachableForCohost: null,
            reason: 'DUPLICATE_GROUP_STAR',
        });
    }
    const key = pairKey(stars[0], stars[1]);
    if (!Object.hasOwn(SUPGRP_COHOST_REACHABILITY_GEOMETRY, key)) {
        return deepFreeze({
            known: false,
            category: 'UNSUPPORTED_PAIR',
            pairKey: key,
            reachableCohostBranches: [],
            reachableBranchDeltas: [],
            branchReachableForCohost: null,
            reason: 'UNSUPPORTED_GROUP_PAIR',
        });
    }
    const entry = SUPGRP_COHOST_REACHABILITY_GEOMETRY[key];
    const hasBranch = branchId !== null && branchId !== undefined;
    if (hasBranch && (!Number.isInteger(branchId) || branchId < 1 || branchId > 12)) {
        return deepFreeze({
            known: true,
            category: entry.category,
            pairKey: key,
            reachableCohostBranches: [...entry.reachableCohostBranches],
            reachableBranchDeltas: [...entry.reachableBranchDeltas],
            branchReachableForCohost: null,
            reason: 'INVALID_BRANCH_ID',
        });
    }
    const branchReachableForCohost = hasBranch ? entry.reachableCohostBranches.includes(branchId) : null;
    let reason = null;
    if (entry.category === 'NEVER_COHOST_BARRED') {
        reason = 'BARRED_COHOST_PAIR';
    } else if (entry.category === 'FIXED_TRINE_ONLY') {
        reason = 'FIXED_TRINE_ONLY_NEVER_COHOST';
    } else if (branchReachableForCohost === false) {
        reason = 'COHOST_BRANCH_UNREACHABLE';
    }
    return deepFreeze({
        known: true,
        category: entry.category,
        pairKey: key,
        reachableCohostBranches: [...entry.reachableCohostBranches],
        reachableBranchDeltas: [...entry.reachableBranchDeltas],
        branchReachableForCohost,
        reason,
    });
}
