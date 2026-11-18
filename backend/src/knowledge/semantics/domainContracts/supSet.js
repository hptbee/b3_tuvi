// Inactive-by-default evaluator for MDC-SUPSET/1 (DRAFT_PENDING_LEAD_SELECTION).
// Implements JI-B' (SUP-JI), SISHA-A (SUP-SISHA), and narrowed SHA-A (SUP-SHA) operand sets
// with mandatory host & co-host self-exclusion (EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH).
// Never active unless explicitly adopted via AUTHORITY_V2; fails closed whenever required keys are absent.
import { DK } from './contracts.js';
import { VALID_FUNCTIONAL_PALACES } from './supGrp.js';

export const SUPSET_CONTRACT = 'MDC-SUPSET/1';
export const SUPSET_DECISION_KEYS = Object.freeze({
    SUP_JI: 'MDC-SUPSET/1#SUP-JI',
    SUP_SISHA: 'MDC-SUPSET/1#SUP-SISHA',
    SUP_SHA: 'MDC-SUPSET/1#SUP-SHA',
});

export const SUPSET_JI_B_PRIME = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
    'thien_ma',
]);

export const SUPSET_SISHA = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
]);

export const SUPSET_JI_WIDER_ARM_UNRESOLVED = Object.freeze([
    'loc_ton',
    'tu_vi',
    'thien_phu',
    'thai_duong',
    'thai_am',
]);

export const SUPSET_SHA_WIDER_ARM_UNRESOLVED = Object.freeze([
    'that_sat',
    'dia_khong',
    'dia_kiep',
    'kiep_sat',
]);

const KIND_TO_KEY = Object.freeze({
    ji: SUPSET_DECISION_KEYS.SUP_JI,
    sisha: SUPSET_DECISION_KEYS.SUP_SISHA,
    sha: SUPSET_DECISION_KEYS.SUP_SHA,
});

const SUPSET_PREREQUISITES = Object.freeze({
    [SUPSET_DECISION_KEYS.SUP_JI]: Object.freeze([DK.SUP_ZONE]),
    [SUPSET_DECISION_KEYS.SUP_SISHA]: Object.freeze([DK.SUP_ZONE]),
    [SUPSET_DECISION_KEYS.SUP_SHA]: Object.freeze([SUPSET_DECISION_KEYS.SUP_SISHA, DK.SUP_ZONE]),
});

const hasActiveKey = (active, key) => active instanceof Set && active.has(key);
const normalizeJiVerb = (verb) => (verb === 'jia' ? 'gia' : verb === 'jian' ? 'kien' : verb === 'hui' ? 'hoi' : verb);
const failUnresolved = (reason) => Object.freeze({
    result: 'UNRESOLVED',
    reason,
    matchedStars: Object.freeze([]),
});

/** Gate check: refuses evaluation unless every MDC-SUPSET/1#* key and its prerequisite closure are active in `active`. */
export function checkSupSetGate(pendingKeys = [], active = new Set()) {
    if (!Array.isArray(pendingKeys)) {
        return Object.freeze({ ok: false, reasons: Object.freeze(['INVALID_PENDING_DECISIONS']) });
    }
    if (active !== undefined && active !== null && !(active instanceof Set)) {
        return Object.freeze({ ok: false, reasons: Object.freeze(['INVALID_ACTIVE_AUTHORITY_SET']) });
    }
    const effectiveActive = active ?? new Set();
    const req = pendingKeys.filter((k) => typeof k === 'string' && k.startsWith(`${SUPSET_CONTRACT}#`));
    if (!req.length) return Object.freeze({ ok: true, reasons: Object.freeze([]) });

    const reasons = [];
    const pushReason = (r) => { if (!reasons.includes(r)) reasons.push(r); };

    for (const key of req) {
        if (!Object.hasOwn(SUPSET_PREREQUISITES, key)) {
            pushReason(hasActiveKey(effectiveActive, key) ? `UNKNOWN_DECISION_KEY:${key}` : `P2_DECISION_NOT_ACTIVE:${key}`);
            continue;
        }
        if (!hasActiveKey(effectiveActive, key)) pushReason(`P2_DECISION_NOT_ACTIVE:${key}`);
        for (const dep of SUPSET_PREREQUISITES[key]) {
            if (!hasActiveKey(effectiveActive, dep)) pushReason(`P2_DECISION_NOT_ACTIVE:${dep}`);
        }
    }
    return Object.freeze({ ok: reasons.length === 0, reasons: Object.freeze(reasons) });
}

function validateMatchInputs({ kind, target, hostStarId, cohostStarIds, hostStars, oppositeStars, tamPhuongStars, active }) {
    if (active !== undefined && active !== null && !(active instanceof Set)) {
        return failUnresolved('INVALID_ACTIVE_AUTHORITY_SET');
    }
    const effectiveActive = active ?? new Set();
    const decisionKey = Object.hasOwn(KIND_TO_KEY, kind) ? KIND_TO_KEY[kind] : null;
    if (!decisionKey) return failUnresolved(`INVALID_SUPSET_KIND:${String(kind)}`);
    const gate = checkSupSetGate([decisionKey], effectiveActive);
    if (!gate.ok) return failUnresolved(gate.reasons[0]);
    if (target !== null && target !== undefined && (typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target))) {
        return failUnresolved(`INVALID_TARGET_PALACE:${String(target)}`);
    }
    if (typeof hostStarId !== 'string' || !hostStarId.trim()) {
        return failUnresolved('INVALID_HOST_STAR');
    }
    if (!(hostStars instanceof Set)) {
        return failUnresolved('INVALID_HOST_STARS');
    }
    if (!(oppositeStars instanceof Set) || !(tamPhuongStars instanceof Set)) {
        return failUnresolved('INVALID_ZONE_STARS');
    }
    if (cohostStarIds !== undefined && cohostStarIds !== null
        && (!Array.isArray(cohostStarIds) || cohostStarIds.some((s) => typeof s !== 'string' || !s.trim()))) {
        return failUnresolved('INVALID_COHOST_STARS');
    }
    return null;
}

/**
 * Fail-closed operand-set evaluator for MDC-SUPSET/1 (SUP-JI, SUP-SISHA, SUP-SHA).
 * Enforces active authority prerequisites, host & co-host self-exclusion, and zone semantics.
 */
export function evalSupSetMatch(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) {
        return failUnresolved('INVALID_SUPSET_INPUT');
    }
    const {
        kind,
        verb = 'gia',
        hostStarId,
        cohostStarIds = [],
        hostStars,
        oppositeStars = new Set(),
        tamPhuongStars = new Set(),
        target = null,
        active = new Set(),
    } = opts;
    const invalid = validateMatchInputs({
        kind, target, hostStarId, cohostStarIds, hostStars, oppositeStars, tamPhuongStars, active,
    });
    if (invalid) return invalid;

    const excluded = new Set([hostStarId, ...(Array.isArray(cohostStarIds) ? cohostStarIds : [])]);
    const baseSet = kind === 'ji' ? SUPSET_JI_B_PRIME : SUPSET_SISHA;
    const candidates = baseSet.filter((s) => !excluded.has(s));
    const selfExcludedInHost = baseSet.some((s) => excluded.has(s) && hostStars.has(s));
    const normVerb = normalizeJiVerb(verb);
    if (normVerb !== 'hoi' && normVerb !== 'gia' && normVerb !== 'kien') {
        return failUnresolved(`UNSUPPORTED_SUPSET_VERB:${String(verb)}`);
    }

    if (kind === 'ji') {
        const widerArm = SUPSET_JI_WIDER_ARM_UNRESOLVED.filter(
            (s) => !excluded.has(s) && (hostStars.has(s) || oppositeStars.has(s) || tamPhuongStars.has(s)),
        );
        const widerArmInHost = SUPSET_JI_WIDER_ARM_UNRESOLVED.filter(
            (s) => !excluded.has(s) && hostStars.has(s),
        );
        const extra = widerArm.length ? { disclosedWiderArm: Object.freeze(widerArm) } : {};
        const matched = candidates.filter((s) => hostStars.has(s));
        if (matched.length) {
            return Object.freeze({ result: 'MATCH', reason: null, matchedStars: Object.freeze(matched), ...extra });
        }
        if (widerArmInHost.length) {
            return Object.freeze({
                result: 'UNRESOLVED',
                reason: 'JI_WIDER_ARM_UNRESOLVED',
                matchedStars: Object.freeze([]),
                ...extra,
            });
        }
        if (normVerb === 'hoi') {
            const outside = candidates.some((s) => tamPhuongStars.has(s) || oppositeStars.has(s));
            return Object.freeze({
                result: outside ? 'UNRESOLVED' : 'NO_MATCH',
                reason: outside ? 'HOI_OUTSIDE_HOST' : (selfExcludedInHost ? 'SELF_EXCLUDED' : null),
                matchedStars: Object.freeze([]),
                ...extra,
            });
        }
        if (candidates.some((s) => oppositeStars.has(s))) {
            return Object.freeze({ result: 'UNRESOLVED', reason: 'OPPOSITE_ONLY', matchedStars: Object.freeze([]), ...extra });
        }
        const inSanFang = candidates.some((s) => tamPhuongStars.has(s));
        return Object.freeze({
            result: 'NO_MATCH',
            reason: inSanFang ? 'SAN_FANG_DISCLOSED' : (selfExcludedInHost ? 'SELF_EXCLUDED' : null),
            matchedStars: Object.freeze([]),
            ...extra,
        });
    }

    // Strict host-palace presence ONLY for SUP-SISHA and SUP-SHA; opposite or 三方 stays UNRESOLVED.
    // SUP-SHA wider-arm (that_sat/dia_khong/dia_kiep/kiep_sat) stays strictly host-palace scoped so trine Thiên Phủ-Thất Sát charts remain evaluable.
    const shaWiderArmInHost = kind === 'sha'
        ? SUPSET_SHA_WIDER_ARM_UNRESOLVED.filter((s) => !excluded.has(s) && hostStars.has(s))
        : [];
    const shaExtra = shaWiderArmInHost.length ? { disclosedWiderArm: Object.freeze(shaWiderArmInHost) } : {};
    const matched = candidates.filter((s) => hostStars.has(s));
    if (matched.length) {
        return Object.freeze({ result: 'MATCH', reason: null, matchedStars: Object.freeze(matched), ...shaExtra });
    }
    if (shaWiderArmInHost.length) {
        return Object.freeze({
            result: 'UNRESOLVED',
            reason: 'SHA_WIDER_ARM_UNRESOLVED',
            matchedStars: Object.freeze([]),
            ...shaExtra,
        });
    }
    if (candidates.some((s) => oppositeStars.has(s) || tamPhuongStars.has(s))) {
        return failUnresolved('OUTSIDE_HOST_PALACE_UNRESOLVED');
    }
    return Object.freeze({
        result: 'NO_MATCH',
        reason: selfExcludedInHost ? 'SELF_EXCLUDED' : null,
        matchedStars: Object.freeze([]),
    });
}
