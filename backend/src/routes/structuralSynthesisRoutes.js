// Public structural synthesis route (W11-1 / P6E-T007).
// Mounted at POST /api/v3/structural-synthesis under the shared /api stack (security headers, no-store,
// public rate limit, 256 KiB JSON parser, JSON 404). Enforces strict <= 8 KiB body limit, exact-key
// input validation, server-side casting only, fail-closed boundary holds, D4 template review gate,
// D5 zero-borrowing geometry-only boundary, D7 public temporal surface (<= 128 KiB, decadeStem: null),
// and a strict recursive public-response guard before res.json (no imports from backend/private/).
import { createHash } from 'node:crypto';
import { lstatSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { convertB3, isB3LunarYearUncertain } from '../calendar/b3Calendar.js';
import { invalidChartInputBody, validateChartInput } from '../engine/chartInput.js';
import {
    GROUP_LABELS_VI,
    PALACE_LABELS_VI,
    POLARITY_LABELS_VI,
    SECTION_LABELS_VI,
    SEVEN_THEME_LABELS_VI,
    SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI,
    SUMMARY_SECTION_LABELS_VI,
    authorizePublicD4Summary,
    buildReleasedChartSynthesis,
} from '../interpretation/releasedSynthesis.js';
import { evaluateD5MenhStructuralGeometry } from '../knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { getCachedPublishedDomainAuthority } from '../knowledge/semantics/domainContracts/publishedAuthority.js';
import { parseStrictJson } from '../knowledge/stars/starReleaseGates.js';
import { defaultV3Release } from '../knowledge/v3Release/v3Runtime.js';
import {
    PUBLIC_TEMPORAL_SURFACE_SCHEMA,
    SHARED_TEMPORAL_DISPLAY_MAX_BYTES,
    classifyTetVsLapXuanWindow,
    evaluatePublicTemporalDisplaySurface,
} from '../time/sharedTemporalDisplay.js';
import { normalizedChartCastOf } from './contextualRoutes.js';

export const PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA = 'b3.public.structural-synthesis/1';
export const MAX_REQUEST_BYTES = 8 * 1024;
export const MAX_TEMPORAL_SURFACE_BYTES = SHARED_TEMPORAL_DISPLAY_MAX_BYTES; // 128 KiB
export const MAX_RESPONSE_BYTES = 256 * 1024; // 256 KiB
const MAX_REVIEW_FILE_BYTES = 64 * 1024; // 64 KiB

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../..', import.meta.url)));
export const DEFAULT_D4_TEMPLATE_REVIEW_PATH = path.resolve(
    REPO_ROOT,
    'docs/knowledge/releases/structural-synthesis/d4-static-templates-review.v1.json',
);

const DEFAULT_VIEW_DATE = Object.freeze({ year: 2026, month: 6, day: 15 });
const TIMEZONE = 'Asia/Ho_Chi_Minh';
const YEAR_BOUNDARY = 'lunar_new_year';
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

// Strict allowlist of unambiguously view-only hold reason codes (SEC-01).
// Any d7Temporal hold reason outside this set (or empty reasonCodes) fails closed as a natal hold
// unless independently proven view-only by server-side viewConv / viewDate verification.
export const VIEW_ONLY_HOLD_REASON_CODES = Object.freeze(new Set([
    'VIEW_DATE_UNCOMPUTED',
    'INVALID_VIEW_DATE',
    'VIEW_PRECEDES_BIRTH_DATE',
    'VIEW_LEAP_MONTH_DAY_LE_15_HOLD',
    'VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT',
    'VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED',
    'VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
    'VIEW_CALENDAR_LUNAR_MONTH_BOUNDARY_UNCERTAIN',
    'VIEW_CALENDAR_SOLAR_TERM_BOUNDARY_UNCERTAIN',
    'VIEW_CALENDAR_E4B_BOUNDARY_WINDOW',
    'VIEW_CALENDAR_1984_UTC7_VS_UTC8_HOLD',
]));

// Exact frozen copy of the 29 forbidden public leak keys (never imported from backend/private/).
export const FORBIDDEN_PUBLIC_LEAK_KEYS = Object.freeze([
    'wave5ControlledSynthesis',
    'releasedEditorialEnvelope',
    'experimentalStructuralEnvelope',
    'linkageDimensions',
    'bridgeDigest',
    'auditDigest',
    'trungChau60',
    'phiTinh',
    'formationsV3Ext',
    'formationParity',
    'daiVanPointer',
    'luuNienPointer',
    'threePlateOverlay',
    'tamBan',
    'temporalBoundary',
    'temporalReadiness',
    'fourLayerIsolation',
    'd4ContractBoundary',
    'd4GovernanceGuard',
    'unresolvedAndCountervailing',
    'eventDate',
    'predictedDate',
    'predictedEvent',
    'datedEvent',
    'numericScore',
    'polarityScore',
    'nettedPolarity',
    'netScore',
    'totalScore',
]);
const FORBIDDEN_PUBLIC_LEAK_KEY_SET = new Set(FORBIDDEN_PUBLIC_LEAK_KEYS);

// Exact frozen copy of the 7 forbidden schema regexes (never imported from backend/private/).
export const FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS = Object.freeze([
    /b3\.private-/i,
    /b3\.temporal-/i,
    /b3\.m6-/i,
    /b3\.m7-/i,
    /b3\.chart-evidence\//i,
    /b3\.formations-ast\/3-ext/i,
    /m6m7ConsistencyAuditor/i,
]);

const HAN_RX = /\p{Script=Han}/u;
const FORBIDDEN_EXTRA_SCORING_KEYS = new Set([
    'score',
    'scores',
    'weightedScore',
    'fortuneScore',
    'luckScore',
    'overallVerdict',
    'overallScore',
]);
const EVENT_KEYS = new Set([
    'eventDate',
    'eventDates',
    'eventDay',
    'occursOn',
    'occursAt',
    'predictedDate',
    'predictedEvent',
    'datedEvent',
    'happensOn',
    'when',
]);
const FORBIDDEN_DATED_EVENT_TEXT_PATTERNS = Object.freeze([
    /\b\d{4}-\d{1,2}-\d{1,2}\b/u,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/u,
    /(?:^|[\s,(])ngày\s+\d{1,2}/iu,
    /(?:^|[\s,(])tháng\s+\d{1,2}(?:\s|$|,)/iu,
    /(?:^|[\s,(])năm\s+\d{4}/iu,
    /(?:^|[\s,(])(?:sẽ|chắc chắn)\s/iu,
    /(?:mạng\s+vong|tất\s+phải|chắc\s+chắn\s+chết|\bwill\s+die\b|\bcertain(?:ly)?\s+(?:die|death|fatal)\b)/iu,
]);

const INVALID_REQUEST = Object.freeze({
    error: 'Yêu cầu tổng hợp cấu trúc không hợp lệ.',
    code: 'INVALID_STRUCTURAL_SYNTHESIS_REQUEST',
});
const REQUEST_TOO_LARGE = Object.freeze({
    error: 'Kích thước yêu cầu vượt giới hạn cho phép.',
    code: 'REQUEST_TOO_LARGE',
});
const GUARD_FAILED = Object.freeze({
    error: 'Phản hồi tổng hợp cấu trúc không đạt cổng kiểm soát công khai.',
    code: 'PUBLIC_RESPONSE_GUARD_FAILED',
});

function canonicalSort(value) {
    if (Array.isArray(value)) return value.map(canonicalSort);
    if (value !== null && typeof value === 'object') {
        const out = {};
        for (const key of Object.keys(value).sort()) {
            out[key] = canonicalSort(value[key]);
        }
        return out;
    }
    return value;
}

/** Canonical LF SHA-256 digest of the D4 static Vietnamese template & label bundle. */
export function computeD4StaticTemplatesDigest() {
    const bundle = {
        SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI,
        SUMMARY_SECTION_LABELS_VI,
        SEVEN_THEME_LABELS_VI,
        PALACE_LABELS_VI,
        POLARITY_LABELS_VI,
        GROUP_LABELS_VI,
        SECTION_LABELS_VI,
    };
    const canonicalJson = JSON.stringify(canonicalSort(bundle)).replace(/\r\n/g, '\n');
    return createHash('sha256').update(canonicalJson, 'utf8').digest('hex');
}

const d4ReviewCache = new Map();

function isWithin1984DivergenceSpan(date) {
    if (!date || !Number.isSafeInteger(date.year) || !Number.isSafeInteger(date.month) || !Number.isSafeInteger(date.day)) {
        return false;
    }
    const k = date.year * 10000 + date.month * 100 + date.day;
    return (k >= 19840530 && k <= 19840628) || (k >= 19841123 && k <= 19841231);
}

// Validates the committed b3-release-policy/3 editorial review record.
// Note: targetFileLfSha256 is provenance metadata only (releasedSynthesisSections.js adds `export`
// on SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI); templateSha256 is the runtime lock over the exact
// exported template & label bundle.
function validateD4TemplateReviewObject(parsed, expectedSha256) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID' };
    }
    if (parsed.schema !== 'b3.d4-static-templates-editorial-review/1') {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID_SCHEMA' };
    }
    if (parsed.policy !== 'b3-release-policy/3') {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID_POLICY' };
    }
    if (parsed.contractId !== 'MDC-D4-SUMMARY/1' || parsed.decisionKey !== 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1') {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID_CONTRACT' };
    }
    if (parsed.decision !== 'approved') {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_NOT_APPROVED' };
    }
    if (parsed.blockingFindingsCount !== 0) {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_BLOCKING_FINDINGS' };
    }
    if (parsed.provider !== 'google' || parsed.model !== 'gemini-4-carbon-high' || parsed.tier !== 'default') {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_UNAUTHORIZED_REVIEWER' };
    }
    if (
        !parsed.unresolved
        || typeof parsed.unresolved !== 'object'
        || parsed.unresolved.sourceAuthentication !== 'UNRESOLVED'
        || parsed.unresolved.rights !== 'UNRESOLVED'
    ) {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID_UNRESOLVED' };
    }
    if (typeof parsed.templateSha256 !== 'string' || parsed.templateSha256 !== expectedSha256) {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_DIGEST_MISMATCH' };
    }
    return { approved: true, reasonCode: null };
}

function loadD4TemplateReview(reviewPath, expectedSha256, injectedReview) {
    if (injectedReview !== undefined) {
        return validateD4TemplateReviewObject(injectedReview, expectedSha256);
    }
    let stat;
    try {
        stat = lstatSync(reviewPath);
    } catch {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_MISSING' };
    }
    if (stat.isSymbolicLink() || !stat.isFile() || stat.size > MAX_REVIEW_FILE_BYTES) {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_UNSAFE_FILE' };
    }
    const cacheKey = `${reviewPath}:${stat.ino}:${stat.size}:${stat.mtimeMs}:${expectedSha256}`;
    if (d4ReviewCache.has(cacheKey)) {
        return d4ReviewCache.get(cacheKey);
    }
    let parsed;
    try {
        const raw = readFileSync(reviewPath, 'utf8');
        parsed = parseStrictJson(raw);
    } catch {
        return { approved: false, reasonCode: 'D4_STATIC_TEMPLATES_REVIEW_INVALID_JSON' };
    }
    const result = Object.freeze(validateD4TemplateReviewObject(parsed, expectedSha256));
    if (d4ReviewCache.size >= 16) d4ReviewCache.clear();
    d4ReviewCache.set(cacheKey, result);
    return result;
}

function isExactPlainObject(value, requiredKeys, optionalKeys = []) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    if (Object.getPrototypeOf(value) !== Object.prototype) return false;
    const allowed = new Set([...requiredKeys, ...optionalKeys]);
    const ownKeys = Reflect.ownKeys(value);
    for (const key of ownKeys) {
        if (typeof key !== 'string' || FORBIDDEN_PROTO_KEYS.has(key) || !allowed.has(key)) return false;
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return false;
    }
    return requiredKeys.every((key) => Object.hasOwn(value, key));
}

function isRealSolarDate(year, month, day) {
    if (![year, month, day].every(Number.isSafeInteger)) return false;
    if (year < 1960 || year > 2199 || month < 1 || month > 12 || day < 1) return false;
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    const maxDay = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
    return day <= maxDay;
}

function parseViewInput(rawView) {
    if (rawView === undefined) {
        return { ok: true, viewDate: { ...DEFAULT_VIEW_DATE }, nominalAge: undefined };
    }
    if (!isExactPlainObject(rawView, ['year'], ['month', 'day', 'nominalAge'])) {
        return { ok: false };
    }
    const { year, month, day, nominalAge } = rawView;
    if (!Number.isSafeInteger(year) || year < 1960 || year > 2199) return { ok: false };
    const hasMonth = month !== undefined;
    const hasDay = day !== undefined;
    if (hasMonth !== hasDay) return { ok: false };
    const viewDate = hasMonth ? { year, month, day } : { year, month: 6, day: 15 };
    if (!isRealSolarDate(viewDate.year, viewDate.month, viewDate.day)) return { ok: false };
    if (nominalAge !== undefined && (!Number.isSafeInteger(nominalAge) || nominalAge < 1 || nominalAge > 160)) {
        return { ok: false };
    }
    return { ok: true, viewDate, nominalAge };
}

function sanitizeTemporalSurface(rawSurface) {
    const strip = (value) => {
        if (Array.isArray(value)) return value.map(strip);
        if (value !== null && typeof value === 'object') {
            const out = {};
            for (const [k, v] of Object.entries(value)) {
                if (k === 'generalTuHoaLibrary') continue;
                out[k] = strip(v);
            }
            return out;
        }
        return value;
    };
    const cleaned = strip(rawSurface);
    if (cleaned?.dv5Parallel && typeof cleaned.dv5Parallel === 'object') {
        if (cleaned.dv5Parallel.dv1Candidate && typeof cleaned.dv5Parallel.dv1Candidate === 'object') {
            cleaned.dv5Parallel.dv1Candidate.decadeStem = null;
        }
        if (cleaned.dv5Parallel.dv4Candidate && typeof cleaned.dv5Parallel.dv4Candidate === 'object') {
            cleaned.dv5Parallel.dv4Candidate.decadeStem = null;
        }
    }
    if (cleaned?.changedVsInvariant && typeof cleaned.changedVsInvariant === 'object') {
        cleaned.changedVsInvariant.decadeStem = null;
    }
    return cleaned;
}

function findDatedEventProblems(value, currentPath = '$', depth = 0) {
    if (depth > 24) return [currentPath];
    if (typeof value === 'string') {
        return FORBIDDEN_DATED_EVENT_TEXT_PATTERNS.some((rx) => rx.test(value)) ? [currentPath] : [];
    }
    if (!value || typeof value !== 'object') return [];
    const out = [];
    for (const [k, v] of Object.entries(value)) {
        if (EVENT_KEYS.has(k) && v !== null && v !== undefined) out.push(`${currentPath}.${k}`);
        out.push(...findDatedEventProblems(v, `${currentPath}.${k}`, depth + 1));
    }
    return out;
}

/**
 * Strict recursive public-response guard run before res.json.
 * Returns { ok, violations, totalBytes, temporalBytes }.
 */
export function validatePublicStructuralResponse(payload) {
    const violations = [];
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
        return { ok: false, violations: ['INVALID_PAYLOAD_OBJECT'], totalBytes: 0, temporalBytes: 0 };
    }
    if (payload.scoring !== 'NONE') violations.push('INVALID_TOP_LEVEL_SCORING');
    if (payload.netting !== false) violations.push('INVALID_TOP_LEVEL_NETTING');
    if (payload.winner !== null) violations.push('INVALID_TOP_LEVEL_WINNER');

    const activeStack = new WeakSet();
    const walk = (value, currentPath, depth) => {
        if (depth > 32) {
            violations.push(`DEPTH_EXCEEDED:${currentPath}`);
            return;
        }
        if (typeof value === 'string') {
            if (HAN_RX.test(value)) violations.push(`RAW_HAN:${currentPath}`);
            for (const rx of FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS) {
                if (rx.test(value)) violations.push(`FORBIDDEN_SCHEMA:${currentPath}`);
            }
            return;
        }
        if (!value || typeof value !== 'object') return;
        if (activeStack.has(value)) {
            violations.push(`CIRCULAR_REFERENCE:${currentPath}`);
            return;
        }
        activeStack.add(value);
        try {
            if (Array.isArray(value)) {
                for (let i = 0; i < value.length; i += 1) walk(value[i], `${currentPath}[${i}]`, depth + 1);
                return;
            }
            for (const [k, v] of Object.entries(value)) {
                if (HAN_RX.test(k)) {
                    violations.push(`RAW_HAN_KEY:${currentPath}.${k}`);
                }
                for (const rx of FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS) {
                    if (rx.test(k)) violations.push(`FORBIDDEN_SCHEMA_KEY:${currentPath}.${k}`);
                }
                if (FORBIDDEN_PUBLIC_LEAK_KEY_SET.has(k) || FORBIDDEN_EXTRA_SCORING_KEYS.has(k)) {
                    violations.push(`FORBIDDEN_KEY:${currentPath}.${k}`);
                }
                if (FORBIDDEN_PROTO_KEYS.has(k)) {
                    violations.push(`FORBIDDEN_PROTO_KEY:${currentPath}.${k}`);
                }
                if (k === 'generalTuHoaLibrary') {
                    violations.push(`FORBIDDEN_KEY:${currentPath}.${k}`);
                }
                if (k === 'scoring' && v !== 'NONE') {
                    violations.push(`INVALID_SCORING:${currentPath}.${k}`);
                }
                if (k === 'netting' && v !== false) {
                    violations.push(`INVALID_NETTING:${currentPath}.${k}`);
                }
                if (k === 'winner' && v !== null) {
                    violations.push(`INVALID_WINNER:${currentPath}.${k}`);
                }
                if (k === 'winnerProfileId' && v !== null) {
                    violations.push(`INVALID_WINNER_PROFILE:${currentPath}.${k}`);
                }
                walk(v, `${currentPath}.${k}`, depth + 1);
            }
        } finally {
            activeStack.delete(value);
        }
    };
    walk(payload, '$', 0);

    if (payload.d5Menh && typeof payload.d5Menh === 'object') {
        if (payload.d5Menh.publication !== 'WITHHELD') violations.push('INVALID_D5_PUBLICATION');
        if (payload.d5Menh.borrowedStarsMutateOccupancy !== false) violations.push('INVALID_D5_OCCUPANCY_MUTATION');
        if (payload.d5Menh.brightnessAtEmptyBranch !== 'NOT_EVALUATED') violations.push('INVALID_D5_BRIGHTNESS');
    }
    if (payload.d7Temporal?.dv5Parallel && typeof payload.d7Temporal.dv5Parallel === 'object') {
        const { dv1Candidate, dv4Candidate } = payload.d7Temporal.dv5Parallel;
        if (dv1Candidate && typeof dv1Candidate === 'object' && dv1Candidate.decadeStem !== null) {
            violations.push('INVALID_D7_DV1_DECADE_STEM');
        }
        if (dv4Candidate && typeof dv4Candidate === 'object' && dv4Candidate.decadeStem !== null) {
            violations.push('INVALID_D7_DV4_DECADE_STEM');
        }
    }
    if (payload.d7Temporal?.changedVsInvariant && typeof payload.d7Temporal.changedVsInvariant === 'object') {
        const cvi = payload.d7Temporal.changedVsInvariant;
        if (cvi.decadeStem !== null) {
            violations.push('INVALID_D7_CHANGED_VS_INVARIANT_DECADE_STEM');
        }
        if (payload.held === true) {
            for (const ptrKey of [
                'activeLuuThaiTueBranch',
                'activeLuuThaiTueBranchId',
                'activeNominalAge',
                'cucNumber',
                'activeDv1PalaceId',
                'activeDv4PalaceId',
            ]) {
                if (Object.hasOwn(cvi, ptrKey) && cvi[ptrKey] !== null) {
                    violations.push(`HELD_D7_CHANGED_VS_INVARIANT_${ptrKey.toUpperCase()}_NOT_NULL`);
                }
            }
        }
    }
    // SEC-02: Whenever the top-level structural synthesis response is held, d7Temporal must
    // fail closed with held: true and null temporal pointers.
    if (payload.holdScope !== undefined) {
        if (!['NONE', 'VIEW_ONLY', 'NATAL'].includes(payload.holdScope)) {
            violations.push('INVALID_HOLD_SCOPE');
        } else if (payload.held === true && payload.holdScope === 'NONE') {
            violations.push('HELD_WITH_NONE_HOLD_SCOPE');
        } else if (payload.held === false && payload.holdScope !== 'NONE') {
            violations.push('UNHELD_WITH_NON_NONE_HOLD_SCOPE');
        }
    }
    if (payload.held === true) {
        if (!payload.d7Temporal || typeof payload.d7Temporal !== 'object') {
            violations.push('HELD_MISSING_D7_TEMPORAL');
        } else {
            if (payload.d7Temporal.held !== true) violations.push('HELD_D7_TEMPORAL_NOT_HELD');
            if (payload.d7Temporal.luuThaiTue !== null) violations.push('HELD_D7_LUU_THAI_TUE_NOT_NULL');
            if (payload.d7Temporal.dv5Parallel !== null) violations.push('HELD_D7_DV5_PARALLEL_NOT_NULL');
        }
    }

    const datedEventProblems = findDatedEventProblems(payload);
    for (const hit of datedEventProblems) violations.push(`DATED_EVENT:${hit}`);

    let serializedPayload;
    let serializedTemporal = null;
    try {
        serializedPayload = JSON.stringify(payload);
        if (payload.d7Temporal != null) {
            serializedTemporal = JSON.stringify(payload.d7Temporal);
        }
    } catch {
        return { ok: false, violations: ['CIRCULAR_OR_UNSERIALIZABLE'], totalBytes: 0, temporalBytes: 0 };
    }

    const totalBytes = Buffer.byteLength(serializedPayload, 'utf8');
    if (totalBytes > MAX_RESPONSE_BYTES) violations.push(`RESPONSE_BYTE_BUDGET_EXCEEDED:${totalBytes}`);

    const temporalBytes = serializedTemporal !== null
        ? Buffer.byteLength(serializedTemporal, 'utf8')
        : 0;
    if (temporalBytes > MAX_TEMPORAL_SURFACE_BYTES) {
        violations.push(`TEMPORAL_BYTE_BUDGET_EXCEEDED:${temporalBytes}`);
    }
    if (payload.d7Temporal != null && payload.d7Temporal.schema !== PUBLIC_TEMPORAL_SURFACE_SCHEMA) {
        violations.push('INVALID_TEMPORAL_SCHEMA');
    }

    return { ok: violations.length === 0, violations, totalBytes, temporalBytes };
}

function buildWithheldD4Summary({ reasonCodes, templateSha256, templateReviewPassed }) {
    return {
        availability: 'withheld',
        reasonCodes: [...new Set(reasonCodes)],
        templateSha256,
        templateReviewPassed: Boolean(templateReviewPassed),
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
        freeFormProseAllowed: false,
        interpretation: null,
        publication: 'WITHHELD',
    };
}

function buildHeldD5Menh(holdReasons) {
    return {
        schema: 'b3.d5-menh-structural-geometry/1',
        contract: 'MDC-D5-MENH-STRUCT/1',
        decisionKey: 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1',
        authorityActive: false,
        held: true,
        scope: 'D5-S2',
        targetFunctionId: 'menh',
        status: 'NOT_EVALUABLE',
        reason: holdReasons[0] ?? 'FAIL_CLOSED_BOUNDARY',
        holds: [...new Set(holdReasons)],
        borrowingStatus: 'WITHHELD_D5_S2',
        isVcd: null,
        occupies: [],
        borrowedStarIds: [],
        borrowedUnitIds: [],
        tamHopPalaces: [],
        tamPhuongPalaces: [],
        oppositePalace: null,
        borrowedStarsMutateOccupancy: false,
        oppositeStemBorrowed: false,
        brightnessAtEmptyBranch: 'NOT_EVALUATED',
        oppositeBrightnessPreserved: true,
        localSupportingStarsPreserved: true,
        proseAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
        interpretation: null,
        publication: 'WITHHELD',
    };
}

export function createStructuralSynthesisRoutes({
    v3Release = defaultV3Release,
    authority,
    d4TemplateReviewPath = DEFAULT_D4_TEMPLATE_REVIEW_PATH,
    d4TemplateReview,
    evaluateTemporalSurface,
} = {}) {
    const hasInjectedAuthority = authority !== undefined;
    const evalTemporalSurface = typeof evaluateTemporalSurface === 'function'
        ? evaluateTemporalSurface
        : evaluatePublicTemporalDisplaySurface;
    const expectedTemplateSha256 = computeD4StaticTemplatesDigest();

    return function structuralSynthesisRoutes(req, res, next) {
        if (req.method !== 'POST' || !/^\/?$/.test(req.path)) return next();

        const serializedBody = JSON.stringify(req.body ?? null);
        if (Buffer.byteLength(serializedBody, 'utf8') > MAX_REQUEST_BYTES) {
            return res.status(413).json(REQUEST_TOO_LARGE);
        }

        if (!isExactPlainObject(req.body, ['birth'], ['view'])) {
            return res.status(400).json(INVALID_REQUEST);
        }
        if (!isExactPlainObject(req.body.birth, ['day', 'month', 'year', 'hour', 'gender'])) {
            return res.status(400).json(INVALID_REQUEST);
        }
        const { day, month, year, hour, gender } = req.body.birth;
        if (![day, month, year, hour, gender].every(Number.isSafeInteger)) {
            return res.status(400).json(INVALID_REQUEST);
        }
        const parsedBirth = validateChartInput(req.body.birth);
        if (!parsedBirth.ok) {
            return res.status(400).json(invalidChartInputBody(parsedBirth));
        }
        const parsedView = parseViewInput(req.body.view);
        if (!parsedView.ok) {
            return res.status(400).json(INVALID_REQUEST);
        }

        const birth = {
            day: parsedBirth.value.day,
            month: parsedBirth.value.month,
            year: parsedBirth.value.year,
            hour: parsedBirth.value.hour,
            gender: parsedBirth.value.gender,
        };
        const birthDate = { year: birth.year, month: birth.month, day: birth.day };
        const viewDate = parsedView.viewDate;
        const temporalViewRequest = {
            date: viewDate,
            timezone: TIMEZONE,
            yearBoundary: YEAR_BOUNDARY,
            ...(parsedView.nominalAge !== undefined ? { nominalAge: parsedView.nominalAge } : {}),
        };

        const serverAuthority = hasInjectedAuthority ? authority : getCachedPublishedDomainAuthority();
        const birthConv = convertB3(birthDate);
        const viewConv = convertB3(viewDate);
        const d7Temporal = sanitizeTemporalSurface(
            evalTemporalSurface(birth, temporalViewRequest, { authority: serverAuthority }),
        );

        const natalHoldReasons = [];
        const viewHoldReasons = [];
        const birthLunarYearUncertain = birthConv.ok && isB3LunarYearUncertain(birthDate);
        const birthCertaintyNotComputed = birthConv.ok && birthConv.calendar.certainty !== 'COMPUTED';
        const birthE4b = birthConv.ok ? classifyTetVsLapXuanWindow(birthDate, birthConv.lunar.lunarYear) : null;
        if (!birthConv.ok) {
            natalHoldReasons.push(birthConv.code ?? 'INVALID_BIRTH_DATE');
        } else {
            if (birthLunarYearUncertain) natalHoldReasons.push('CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            if (birthCertaintyNotComputed) natalHoldReasons.push('CALENDAR_CERTAINTY_NOT_COMPUTED');
            if (birthConv.lunar.isLeapMonth === true && birthConv.lunar.lunarDay === 15) {
                natalHoldReasons.push('LEAP_MONTH_DAY15_SPLIT_CONFLICT');
            } else if (birthConv.lunar.isLeapMonth === true && birthConv.lunar.lunarDay <= 15) {
                natalHoldReasons.push('LEAP_MONTH_DAY_LE_15_HOLD');
            }
            if (birthE4b.divergesOrUncertain) natalHoldReasons.push('E4B_TET_VS_LAP_XUAN_HOLD');
        }
        if (birth.hour === 23) {
            natalHoldReasons.push('DUAL_CANDIDATE_LATE_TY_BOUNDARY');
        }
        const birthIn1984Divergence = isWithin1984DivergenceSpan(birthDate);
        if (birthIn1984Divergence) {
            natalHoldReasons.push('CALENDAR_1984_UTC7_VS_UTC8_HOLD');
        }

        const viewLunarYearUncertain = viewConv.ok && isB3LunarYearUncertain(viewDate);
        const viewCertaintyNotComputed = viewConv.ok && viewConv.calendar.certainty !== 'COMPUTED';
        const viewE4b = viewConv.ok ? classifyTetVsLapXuanWindow(viewDate, viewConv.lunar.lunarYear) : null;
        const viewIn1984Divergence = isWithin1984DivergenceSpan(viewDate);
        if (!viewConv.ok) {
            viewHoldReasons.push('VIEW_DATE_UNCOMPUTED');
        } else {
            if (viewLunarYearUncertain) viewHoldReasons.push('VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            if (viewCertaintyNotComputed) viewHoldReasons.push('VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED');
            if (viewConv.lunar.isLeapMonth === true && viewConv.lunar.lunarDay === 15) {
                viewHoldReasons.push('VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT');
            } else if (viewConv.lunar.isLeapMonth === true && viewConv.lunar.lunarDay <= 15) {
                viewHoldReasons.push('VIEW_LEAP_MONTH_DAY_LE_15_HOLD');
            }
            if (viewE4b.divergesOrUncertain) viewHoldReasons.push('E4B_TET_VS_LAP_XUAN_HOLD');
        }
        if (viewIn1984Divergence) {
            viewHoldReasons.push('CALENDAR_1984_UTC7_VS_UTC8_HOLD');
        }

        // SEC-01: Strict view-only allowlist for d7Temporal.reasonCodes.
        // Any unknown, future, unattributed, or empty hold reason defaults to natalHoldReasons (fail-closed).
        const viewMonthBoundaryOnly = birthConv.ok && !birthCertaintyNotComputed && viewCertaintyNotComputed;
        const viewLunarYearOnly = birthConv.ok && !birthLunarYearUncertain && viewLunarYearUncertain;
        const viewE4bOnly = birthConv.ok && !birthE4b.divergesOrUncertain && Boolean(viewE4b?.divergesOrUncertain);
        const view1984Only = !birthIn1984Divergence && viewIn1984Divergence;
        if (d7Temporal?.held === true) {
            const d7Reasons = Array.isArray(d7Temporal.reasonCodes)
                ? d7Temporal.reasonCodes.filter((r) => typeof r === 'string' && r.length > 0)
                : [];
            if (d7Reasons.length === 0) {
                natalHoldReasons.push('TEMPORAL_SURFACE_HELD');
            } else {
                for (const reason of d7Reasons) {
                    if (VIEW_ONLY_HOLD_REASON_CODES.has(reason)) {
                        viewHoldReasons.push(reason);
                    } else if (reason === 'CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN' && viewMonthBoundaryOnly) {
                        viewHoldReasons.push(reason);
                    } else if (reason === 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN' && viewLunarYearOnly) {
                        viewHoldReasons.push(reason);
                    } else if (reason === 'E4B_TET_VS_LAP_XUAN_HOLD' && viewE4bOnly) {
                        viewHoldReasons.push(reason);
                    } else if (reason === 'CALENDAR_1984_UTC7_VS_UTC8_HOLD' && view1984Only) {
                        viewHoldReasons.push(reason);
                    } else {
                        natalHoldReasons.push(reason);
                    }
                }
            }
        }

        const uniqueNatalHoldReasons = [...new Set(natalHoldReasons)];
        const uniqueViewHoldReasons = [...new Set(viewHoldReasons)];
        const uniqueHoldReasons = [...new Set([...natalHoldReasons, ...viewHoldReasons])];
        const natalHeld = uniqueNatalHoldReasons.length > 0;
        const held = uniqueHoldReasons.length > 0;
        const holdScope = natalHeld
            ? 'NATAL'
            : (uniqueViewHoldReasons.length > 0 ? 'VIEW_ONLY' : 'NONE');
        const templateReview = loadD4TemplateReview(d4TemplateReviewPath, expectedTemplateSha256, d4TemplateReview);

        let d5Menh;
        let d4Summary;

        if (natalHeld) {
            d5Menh = buildHeldD5Menh(uniqueHoldReasons);
            d4Summary = buildWithheldD4Summary({
                reasonCodes: [
                    ...uniqueHoldReasons,
                    ...(templateReview.approved ? [] : [templateReview.reasonCode]),
                ],
                templateSha256: expectedTemplateSha256,
                templateReviewPassed: templateReview.approved,
            });
        } else {
            const cast = normalizedChartCastOf({ ...birth, name: '' });
            if (!cast?.chart?.ok) {
                const failReasons = ['CHART_CAST_FAILED'];
                const failBody = {
                    schema: PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA,
                    ok: false,
                    held: true,
                    holdScope: 'NATAL',
                    availability: 'not_evaluable',
                    holdReasons: failReasons,
                    scoring: 'NONE',
                    netting: false,
                    winner: null,
                    publication: 'WITHHELD',
                    d4Summary: buildWithheldD4Summary({
                        reasonCodes: failReasons,
                        templateSha256: expectedTemplateSha256,
                        templateReviewPassed: templateReview.approved,
                    }),
                    d5Menh: buildHeldD5Menh(failReasons),
                    d7Temporal: d7Temporal?.held === true
                        ? d7Temporal
                        : {
                            ...(d7Temporal && typeof d7Temporal === 'object' ? d7Temporal : { schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA }),
                            held: true,
                            availability: 'withheld',
                            luuThaiTue: null,
                            dv5Parallel: null,
                            ...(d7Temporal?.changedVsInvariant && typeof d7Temporal.changedVsInvariant === 'object'
                                ? {
                                    changedVsInvariant: {
                                        ...d7Temporal.changedVsInvariant,
                                        activeLuuThaiTueBranch: null,
                                        activeNominalAge: null,
                                        cucNumber: null,
                                        decadeStem: null,
                                    },
                                }
                                : {}),
                        },
                };
                const guard = validatePublicStructuralResponse(failBody);
                if (!guard.ok) return res.status(500).json(GUARD_FAILED);
                return res.json(failBody);
            }

            const rawD5 = evaluateD5MenhStructuralGeometry(cast.chart, serverAuthority);
            d5Menh = {
                ...rawD5,
                held: rawD5.status === 'UNRESOLVED_AUTHORITY' || rawD5.status === 'UNRESOLVED' || rawD5.status === 'NOT_EVALUABLE' || rawD5.status === 'INVALID_CHART',
                borrowedStarsMutateOccupancy: false,
                oppositeStemBorrowed: false,
                brightnessAtEmptyBranch: 'NOT_EVALUATED',
                proseAllowed: false,
                scoring: 'NONE',
                netting: false,
                winner: null,
                interpretation: null,
                publication: 'WITHHELD',
            };

            if (!templateReview.approved) {
                d4Summary = buildWithheldD4Summary({
                    reasonCodes: [templateReview.reasonCode],
                    templateSha256: expectedTemplateSha256,
                    templateReviewPassed: false,
                });
            } else {
                const synthesis = buildReleasedChartSynthesis(birth, {
                    v3Runtime: v3Release,
                    authority: serverAuthority,
                });
                const authorized = synthesis?.ok
                    ? authorizePublicD4Summary({
                        d4TraceableSummary: synthesis.d4TraceableSummary,
                        sevenThemes: synthesis.phase4WholeChartIntelligence?.sevenThemes,
                        authority: serverAuthority,
                        calendarUncertain: false,
                        hourUncertain: false,
                        incompleteTrace: synthesis.d4TraceableSummary?.traceStatus !== 'COMPLETE',
                    })
                    : { availability: 'withheld' };
                if (authorized?.availability === 'released') {
                    // Omit redundant nested publicSummary.sevenThemes mirror (and summary.publicSummary) so response stays well under 256 KiB.
                    const compactSummary = authorized.summary && typeof authorized.summary === 'object'
                        ? Object.fromEntries(Object.entries(authorized.summary).filter(([k]) => k !== 'publicSummary'))
                        : authorized.summary;
                    const compactSevenThemes = authorized.sevenThemes && typeof authorized.sevenThemes === 'object'
                        ? Object.fromEntries(Object.entries(authorized.sevenThemes).filter(([k]) => k !== 'publicSummary'))
                        : authorized.sevenThemes;
                    let finalSevenThemes = compactSevenThemes;
                    if (
                        holdScope === 'VIEW_ONLY'
                        && compactSevenThemes?.themesById?.life_period_tendencies
                    ) {
                        const origTheme7 = compactSevenThemes.themesById.life_period_tendencies;
                        const nextUnresolvedIds = [...new Set([
                            ...(Array.isArray(origTheme7.unresolvedAssumptionIds) ? origTheme7.unresolvedAssumptionIds : []),
                            ...uniqueViewHoldReasons,
                        ])];
                        const annotatedTheme7 = {
                            ...origTheme7,
                            status: 'VIEW_ONLY_TEMPORAL_HOLD',
                            viewOnlyTemporalHold: true,
                            viewHoldReasons: [...uniqueViewHoldReasons],
                            unresolvedAssumptionIds: nextUnresolvedIds,
                            ...(origTheme7.counts && typeof origTheme7.counts === 'object'
                                ? { counts: { ...origTheme7.counts, unresolvedAssumptions: nextUnresolvedIds.length } }
                                : {}),
                        };
                        finalSevenThemes = {
                            ...compactSevenThemes,
                            themesById: {
                                ...compactSevenThemes.themesById,
                                life_period_tendencies: annotatedTheme7,
                            },
                            themes: Array.isArray(compactSevenThemes.themes)
                                ? compactSevenThemes.themes.map((t) => (t?.themeId === 'life_period_tendencies' ? annotatedTheme7 : t))
                                : compactSevenThemes.themes,
                        };
                    }
                    d4Summary = {
                        availability: 'released',
                        templateSha256: expectedTemplateSha256,
                        templateReviewPassed: true,
                        method: 'NONE',
                        scoring: 'NONE',
                        netting: false,
                        winner: null,
                        freeFormProseAllowed: false,
                        interpretation: null,
                        publication: 'WITHHELD',
                        summary: compactSummary,
                        sevenThemes: finalSevenThemes,
                    };
                } else {
                    d4Summary = buildWithheldD4Summary({
                        reasonCodes: [synthesis?.ok ? 'D4_SUMMARY_AUTHORITY_NOT_ACTIVE' : (synthesis?.code ?? 'SYNTHESIS_UNAVAILABLE')],
                        templateSha256: expectedTemplateSha256,
                        templateReviewPassed: true,
                    });
                }
            }
        }

        const responseBody = {
            schema: PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA,
            ok: true,
            held,
            holdScope,
            availability: held ? 'not_evaluable' : 'evaluated',
            holdReasons: uniqueHoldReasons,
            scoring: 'NONE',
            netting: false,
            winner: null,
            publication: 'WITHHELD',
            d4Summary,
            d5Menh,
            d7Temporal,
        };

        const guard = validatePublicStructuralResponse(responseBody);
        if (!guard.ok) {
            return res.status(500).json(GUARD_FAILED);
        }
        return res.json(responseBody);
    };
}

export default createStructuralSynthesisRoutes();
