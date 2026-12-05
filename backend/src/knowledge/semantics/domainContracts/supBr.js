// Inactive-by-default evaluator for MDC-SUPBR/1 (DRAFT_PENDING_LEAD_SELECTION).
// Narrow J2-bound supporting-star brightness for van_khuc (12 branches), kinh_duong (8 reachable), and da_la (8 reachable).
// Strictly isolated from major-star MDC-P2BR/1 and supporting contextual MDC-SUPCTX/1; fails closed on every missing/invalid/unadopted input.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { profileContentSha256, validateBrightnessProfile } from '../brightnessProfiles.js';
import { DK, SUPBR_PROFILE_PIN, SUPPORTING_REACHABLE_DECISION_KEYS } from './contracts.js';
import { isJ2BoundUnit } from './d1Brightness.js';

export const SUPBR_CONTRACT = 'MDC-SUPBR/1';
export const SUPBR_CONTRACT_STARS = Object.freeze(['van_khuc', 'kinh_duong', 'da_la']);
export const KINH_DUONG_IMPOSSIBLE_BRANCHES = Object.freeze(new Set([3, 6, 9, 12])); // 寅, 巳, 申, 亥
export const DA_LA_IMPOSSIBLE_BRANCHES = Object.freeze(new Set([1, 4, 7, 10])); // 子, 卯, 午, 酉

const DEFAULT_SUPPORTING_PROFILE_PATH = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '..', '..', '..', 'data', 'brightness-profiles', 'supporting', 'supbr-j2-wave3.v1.json',
);

const GRADE_NORMALISE = Object.freeze({
    '入廟': '廟',
    '廟': '廟',
    '廟地': '廟',
    '旺地': '旺',
    '旺宮': '旺',
    '旺': '旺',
    '得地': '得地',
    '和平': '平和',
    '平和': '平和',
    '陷地': '陷',
    '陷宮': '陷',
    '陷': '陷',
});

const unresolved = (reasons, extra = {}) => Object.freeze({
    status: 'UNRESOLVED',
    detail: Object.freeze({ contract: SUPBR_CONTRACT, op: 'brightness', state: 'UNRESOLVED', reasons: Object.freeze([...new Set(reasons)]), ...extra }),
});

/** Load and validate the pinned J2 supporting-star brightness profile. */
export function loadSupportingBrightnessProfile(filePath = DEFAULT_SUPPORTING_PROFILE_PATH) {
    const profile = JSON.parse(readFileSync(filePath, 'utf8'));
    const errors = validateBrightnessProfile(profile);
    if (errors.length) throw new Error(`SUPBR_PROFILE_INVALID:${errors.join(';')}`);
    if (profile.profileId !== SUPBR_PROFILE_PIN.profileId || profile.version !== SUPBR_PROFILE_PIN.profileVersion) {
        throw new Error('SUPBR_PROFILE_IDENTITY_MISMATCH');
    }
    if (profile.contentSha256 !== SUPBR_PROFILE_PIN.profileContentSha256 || profileContentSha256(profile) !== SUPBR_PROFILE_PIN.profileContentSha256) {
        throw new Error('SUPBR_PROFILE_HASH_MISMATCH');
    }
    return Object.freeze(profile);
}

/** Verify profile object identity and content digest against SUPBR_PROFILE_PIN. */
export function supBrProfilePinProblem(profile) {
    if (!profile || typeof profile !== 'object') return 'PROFILE_NOT_FOUND';
    if (profile.kind !== 'SOURCE_TABLE') return 'PROFILE_MISMATCH';
    if (!profile.source?.registered) return 'EDITION_NOT_REGISTERED';
    if (profile.profileId !== SUPBR_PROFILE_PIN.profileId || profile.version !== SUPBR_PROFILE_PIN.profileVersion) return 'PROFILE_MISMATCH';
    if (profile.contentSha256 !== SUPBR_PROFILE_PIN.profileContentSha256) return 'PROFILE_HASH_MISMATCH';
    try {
        if (profileContentSha256(profile) !== SUPBR_PROFILE_PIN.profileContentSha256) return 'PROFILE_HASH_MISMATCH';
        if (validateBrightnessProfile(profile).length) return 'PROFILE_INVALID';
    } catch {
        return 'PROFILE_HASH_MISMATCH';
    }
    return null;
}

/** True only when a unit explicitly binds to TOAN_THU_J2 / J2. */
export function isSupBrJ2BoundUnit(unit) {
    if (!unit || typeof unit !== 'object') return false;
    if (isJ2BoundUnit(unit)) return true;
    const source = unit.source ?? unit.locator?.source ?? unit.binding?.clauseSource ?? null;
    if (source === 'J2' || source === 'TOAN_THU_J2' || source === 'SUPPORTING_TOAN_THU') return true;
    const sources = unit.binding?.sources;
    return Array.isArray(sources) && sources.some((s) => s === 'J2' || s?.source === 'J2' || s?.clauseSource === 'J2');
}

/** Gate check for MDC-SUPBR/1 decision key; never activates MDC-SUPCTX/1 or MDC-P2BR/1. */
export function checkSupBrGate(pendingKeys = [], active = new Set()) {
    const required = pendingKeys.filter((k) => k === DK.SUP_BR);
    const missing = required.filter((k) => !active.has(k));
    return { allowed: missing.length === 0, missing, required };
}

/** Dual-gate check for units declaring both MDC-SUPBR/1 and MDC-SUPCTX/1 keys: fails closed if either is absent. */
export function checkSupportingDualGates(pendingKeys = [], active = new Set()) {
    const unknown = pendingKeys.filter((k) => !SUPPORTING_REACHABLE_DECISION_KEYS.includes(k));
    const missing = pendingKeys.filter((k) => !active.has(k));
    return { allowed: unknown.length === 0 && missing.length === 0, unknown, missing };
}

/**
 * Fail-closed supporting-star brightness evaluator for MDC-SUPBR/1.
 * Never reads starStatus.json for evaluation and never accepts major-star MDC-P2BR/1 authority.
 */
export function evaluateSupBrLeaf({
    starId,
    branchId,
    grades = [],
    rawToken = null,
    profile,
    active = new Set(),
    unit = null,
    starPresentAtTarget = true,
}) {
    if (!active || !active.has(DK.SUP_BR)) {
        return unresolved([`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`], { starId, branchId });
    }
    if (unit && !isSupBrJ2BoundUnit(unit)) {
        return unresolved(['PROFILE_NOT_BOUND'], { starId, branchId });
    }
    const pinProblem = supBrProfilePinProblem(profile);
    if (pinProblem) {
        return unresolved([pinProblem], { starId, branchId });
    }
    if (!SUPBR_CONTRACT_STARS.includes(starId) || !Object.hasOwn(profile.cells, starId)) {
        return unresolved(['STAR_NOT_IN_SUPBR_CONTRACT'], { starId, branchId });
    }
    if (!starPresentAtTarget) {
        return unresolved(['STAR_NOT_AT_TARGET'], { starId, branchId });
    }
    if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12) {
        return unresolved(['BRANCH_UNKNOWN'], { starId, branchId });
    }
    if (starId === 'kinh_duong' && KINH_DUONG_IMPOSSIBLE_BRANCHES.has(branchId)) {
        return unresolved(['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG'], { starId, branchId });
    }
    if (starId === 'da_la' && DA_LA_IMPOSSIBLE_BRANCHES.has(branchId)) {
        return unresolved(['IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG'], { starId, branchId });
    }
    if (rawToken !== null && !Object.hasOwn(GRADE_NORMALISE, rawToken)) {
        return unresolved(['UNMAPPED_BRIGHTNESS_TOKEN'], { starId, branchId, rawToken });
    }
    const cell = profile.cells[starId]?.[String(branchId)];
    if (!cell || cell.status !== 'DOCUMENTED' || typeof cell.grade !== 'string') {
        return unresolved([cell?.reason ? `UNKNOWN_CELL:${cell.reason}` : 'UNKNOWN_CELL'], { starId, branchId });
    }
    const evalGrade = GRADE_NORMALISE[cell.foldedGrade ?? cell.grade] ?? null;
    if (!evalGrade) {
        return unresolved(['UNMAPPED_BRIGHTNESS_TOKEN'], { starId, branchId, cellGrade: cell.grade });
    }
    if (!Array.isArray(grades) || grades.length === 0) {
        return unresolved(['UNSUPPORTED_LEAF_ENCODING'], { starId, branchId });
    }
    const wanted = new Set();
    for (const g of grades) {
        if (!Object.hasOwn(GRADE_NORMALISE, g)) {
            return unresolved(['UNSUPPORTED_LEAF_ENCODING'], { starId, branchId, badGrade: g });
        }
        wanted.add(GRADE_NORMALISE[g]);
    }
    if (!wanted.size) {
        return unresolved(['UNSUPPORTED_LEAF_ENCODING'], { starId, branchId });
    }
    const hit = wanted.has(evalGrade);
    return Object.freeze({
        status: hit ? 'MATCH' : 'NO_MATCH',
        detail: Object.freeze({
            contract: SUPBR_CONTRACT,
            op: 'brightness',
            state: hit ? 'MATCH' : 'NO_MATCH',
            decisions: Object.freeze([DK.SUP_BR]),
            evaluatedGrade: Object.freeze({
                source: 'J2',
                profileId: profile.profileId,
                version: profile.version,
                contentSha256: profile.contentSha256,
                starId,
                branchId,
                printedLabel: cell.grade,
                grade: evalGrade,
            }),
        }),
    });
}
