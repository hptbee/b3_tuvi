// Private, inert Wave-12 M6/M7 Consistency Auditor & Structural Enrichment module for B3 Tu Vi.
// Strictly PRIVATE and WITHHELD: zero public route exposure, zero runtime wiring, zero natal occupancy mutation,
// zero numeric scoring or polarity netting, zero dated-event predictions, and zero relaxation of D-2/D-4/D-5/D-7 holds.
// Consumes releasedSynthesis, m6EvidenceBridge, wholeChartPipeline, temporalPilot, and temporalEvaluation as read-only inputs.
import { createHash } from 'node:crypto';
import { types, isDeepStrictEqual } from 'node:util';

import { DIA_CHI } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../../src/engine/palaceRelation.js';
import { validateChartInput } from '../../src/engine/chartInput.js';
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { defaultSupportingStarRelease } from '../../src/knowledge/stars/supportingStarRelease.js';
import {
    buildReleasedChartSynthesis,
    buildReleasedSynthesis,
    RELEASED_SYNTHESIS_SCHEMA,
} from '../../src/interpretation/releasedSynthesis.js';
import {
    buildSectionCountervailingPairs,
    getCachedFormationEvaluator,
} from '../../src/interpretation/releasedSynthesisSections.js';
import {
    castLocalChart,
    chartDigest,
    LOCAL_PROFILE,
} from '../../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
    prepareTemporalEvaluationNatal,
    buildTemporalEvaluation,
    datedEventProblems,
    TEMPORAL_EVALUATION_VERSION,
} from '../../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import {
    D7_CONTRACT,
    D7_WAVE2_BOUNDARY_LOCKS,
    D7_DAU_QUAN_BOUNDARY_LOCK,
} from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';

import {
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
    M6_EVIDENCE_BRIDGE_VERSION,
} from './m6EvidenceBridge.js';
import {
    evaluateWholeChartPipeline,
    FOUR_LAYER_PIPELINE_VERSION,
} from './wholeChartPipeline.js';
import {
    evaluateTemporalPilotOnChartWithContext,
    verifyM7TemporalAuthorityWithPilot,
    TEMPORAL_PILOT_VERSION,
} from './temporalPilot.js';
import {
    createTemporalEvalContext,
    getContextTemporalEvaluation,
} from '../phiTinh/temporalAndThreePlate.js';

// ---- Exported Constants & Governance Locks ----

export const M6M7_CONSISTENCY_AUDITOR_VERSION = 'b3.private-m6m7-consistency-auditor/1';

export const M6M7_AUDITOR_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: M6M7_CONSISTENCY_AUDITOR_VERSION,
    audience: 'PRIVATE_INTERNAL_AUDIT_ONLY',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    numericScoring: 'FORBIDDEN',
    polarityNetting: 'FORBIDDEN',
    crossSourceMerge: 'FORBIDDEN',
    claimKind: 'PERIOD_POSITION_NOT_EVENT',
    datedEvents: 'FORBIDDEN',
    d2HoldRelaxed: false,
    d4HoldRelaxed: false,
    d5HoldRelaxed: false,
    d7HoldRelaxed: false,
    promotedToCatalog: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
});

export const KNOWN_M6M7_GAP_CODES = Object.freeze({
    D7_AUTHORITY_KEY_DRIFT: 'GAP_D7_AUTHORITY_KEY_DRIFT',
    M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT: 'GAP_M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT',
    TEMPORAL_PILOT_PROJECTION_DROPS: 'GAP_TEMPORAL_PILOT_PROJECTION_DROPS',
    COUNTERVAILING_SCOPE_ASYMMETRY: 'GAP_COUNTERVAILING_SCOPE_ASYMMETRY',
    TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT: 'GAP_TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT',
});

export const M6M7_GAP_OWNER_SCOPES = Object.freeze({
    [KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT]: 'ANTI1_SHARED_RUNTIME',
    [KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT]: 'PRIVATE_INTEGRATION_HUB',
    [KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS]: 'PRIVATE_INTEGRATION_HUB',
    [KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY]: 'ANTI1_SHARED_RUNTIME',
    [KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT]: 'PRIVATE_INTEGRATION_HUB',
});

export const REMEDIATED_PRIVATE_GAP_CODES = Object.freeze([
    KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT,
    KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS,
    KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT,
]);

export const DEFAULT_WAVE12_AUDIT_COHORT = Object.freeze([
    Object.freeze({
        caseId: 'W12-C01-SAME-PALACE-COUNTERVAILING',
        label: 'Same-palace countervailing + supporting/major co-host + Nham disputed stem',
        input: Object.freeze({ year: 1982, month: 8, day: 15, hour: 16, gender: 1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C02-CROSS-PALACE-COUNTERVAILING-VCD',
        label: 'Cross-palace countervailing (8 served units) + Menh VCD + non-Menh TPTC countervailing',
        input: Object.freeze({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C03-MENH-THAN-COLOCATED',
        label: 'Menh and Than co-located in same palace with released readings',
        input: Object.freeze({ year: 1982, month: 11, day: 15, hour: 0, gender: 1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C04-FULL-PHUC-TAI-QUAN-TRIAD',
        label: 'Full Phuc-Tai-Quan triad covered (3/3 triad palaces with released units)',
        input: Object.freeze({ year: 1996, month: 11, day: 15, hour: 0, gender: 1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C05-1984-UTC-SENSITIVE-WINDOW',
        label: '1984 UTC+7 vs UTC+8 sensitive calendar window',
        input: Object.freeze({ year: 1984, month: 6, day: 10, hour: 14, gender: 1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C06-1990-LEAP-DAYS-1-TO-14',
        label: '1990 leap month day 3 (DV-1 blocked window) + 4 VCD palaces + Canh disputed stem',
        input: Object.freeze({ year: 1990, month: 6, day: 25, hour: 12, gender: -1 }),
        viewDate: Object.freeze({ day: 15, month: 6, year: 2026 }),
    }),
    Object.freeze({
        caseId: 'W12-C07-PRE-TET-BOUNDARY-VIEW',
        label: 'Pre-Tet boundary viewDate (2026-02-16 lunar 2025 At Ty vs 2026-02-17 Binh Ngo)',
        input: Object.freeze({ year: 1988, month: 6, day: 7, hour: 6, gender: 1 }),
        viewDate: Object.freeze({ day: 16, month: 2, year: 2026 }),
    }),
]);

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

export const FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS = Object.freeze([
    /b3\.private-/i,
    /b3\.temporal-/i,
    /b3\.m6-/i,
    /b3\.m7-/i,
    /b3\.chart-evidence\//i,
    /b3\.formations-ast\/3-ext/i,
    /m6m7ConsistencyAuditor/i,
]);

const FORBIDDEN_SCORING_KEYS = Object.freeze(new Set([
    'score',
    'scores',
    'totalScore',
    'netScore',
    'polarityScore',
    'nettedPolarity',
    'weightedScore',
    'fortuneScore',
    'luckScore',
    'overallVerdict',
    'overallScore',
]));

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_SPOOF_KEYS = Object.freeze(new Set([
    'activateTemporal',
    'adopted',
    'approved',
    'approvedForInterpretation',
    'bypassGovernance',
    'd2Adopted',
    'd4Adopted',
    'd5Adopted',
    'd7Adopted',
    'd7TemporalAdopted',
    'datedEvents',
    'editorialRelease',
    'enableDatedEventPrediction',
    'enableExactTimestampPrediction',
    'enableFatalisticCertainty',
    'enableNumericalScoring',
    'interpretationAllowed',
    'publicExposure',
    'publication',
    'relaxD4Hold',
    'relaxD7Hold',
    'released',
]));

const ALLOWED_AUDIT_OPTION_KEYS = Object.freeze(new Set([
    'viewDate',
    'nominalAge',
    'v3Runtime',
    'supportingRuntime',
    'formationEvaluator',
    'includeWholeChartPipeline',
    'schoolProfileId',
]));

const DEFAULT_VIEW_DATE = Object.freeze({ day: 15, month: 6, year: 2026 });

// ---- Pure Utility Helpers ----

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) {
        return value;
    }
    seen.add(value);
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function dagDeepStrictEqual(rootA, rootB) {
    const verified = new WeakMap();
    const eq = (a, b) => {
        if (Object.is(a, b)) return true;
        if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
        let seenB = verified.get(a);
        if (seenB && seenB.has(b)) return true;
        if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
        if (Object.getOwnPropertySymbols(a).length !== 0 || Object.getOwnPropertySymbols(b).length !== 0) {
            return isDeepStrictEqual(a, b);
        }
        const arrA = Array.isArray(a);
        if (arrA !== Array.isArray(b)) return false;
        if (arrA) {
            if (a.length !== b.length) return false;
            if (!seenB) { seenB = new WeakSet(); verified.set(a, seenB); }
            seenB.add(b);
            for (let i = 0; i < a.length; i += 1) {
                if (!eq(a[i], b[i])) return false;
            }
            return true;
        }
        const keysA = Object.keys(a);
        const keysB = Object.keys(b);
        if (keysA.length !== keysB.length) return false;
        if (!seenB) { seenB = new WeakSet(); verified.set(a, seenB); }
        seenB.add(b);
        for (let i = 0; i < keysA.length; i += 1) {
            const k = keysA[i];
            if (!Object.hasOwn(b, k) || !eq(a[k], b[k])) return false;
        }
        return true;
    };
    return eq(rootA, rootB);
}

function sha256Canonical(value) {
    const hash = createHash('sha256');
    let buf = '';
    const flush = (chunk) => {
        buf += chunk;
        if (buf.length >= 16384) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const write = (v) => {
        if (v === null) {
            flush('null');
            return;
        }
        const t = typeof v;
        if (t === 'string') {
            flush(JSON.stringify(v));
            return;
        }
        if (t === 'number') {
            flush(Number.isFinite(v) ? String(v) : 'null');
            return;
        }
        if (t === 'boolean') {
            flush(v ? 'true' : 'false');
            return;
        }
        if (Array.isArray(v)) {
            flush('[');
            for (let i = 0; i < v.length; i += 1) {
                if (i > 0) flush(',');
                const el = v[i];
                if (el === undefined || typeof el === 'function' || typeof el === 'symbol') {
                    flush('null');
                } else {
                    write(el);
                }
            }
            flush(']');
            return;
        }
        if (t === 'object') {
            const rawKeys = Object.keys(v);
            let idxEnd = 0;
            while (idxEnd < rawKeys.length) {
                const k = rawKeys[idxEnd];
                const n = k >>> 0;
                if (String(n) === k && n !== 0xffffffff) idxEnd += 1;
                else break;
            }
            const keys = idxEnd === 0
                ? rawKeys.sort()
                : idxEnd === rawKeys.length
                    ? rawKeys
                    : [...rawKeys.slice(0, idxEnd), ...rawKeys.slice(idxEnd).sort()];
            flush('{');
            let first = true;
            for (let i = 0; i < keys.length; i += 1) {
                const k = keys[i];
                const prop = v[k];
                if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
                if (!first) flush(',');
                first = false;
                flush(`${JSON.stringify(k)}:`);
                write(prop);
            }
            flush('}');
        }
    };
    write(value);
    if (buf.length > 0) hash.update(buf, 'utf8');
    return hash.digest('hex');
}

function sortedUnique(arr) {
    return [...new Set(arr)].sort();
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null && !Array.isArray(obj)) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
                return true;
            }
        }
        return false;
    } catch {
        return true;
    }
}

function detectSpoofKeys(value, depth = 0, out = new Set()) {
    if (value === null || typeof value !== 'object' || types.isProxy(value) || depth > 6) return out;
    if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i += 1) {
            const d = Object.getOwnPropertyDescriptor(value, i);
            if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                detectSpoofKeys(d.value, depth + 1, out);
            }
        }
        return out;
    }
    const keys = Object.getOwnPropertyNames(value);
    for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        if (DENIED_SPOOF_KEYS.has(k)) out.add(k);
        const d = Object.getOwnPropertyDescriptor(value, k);
        if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
            detectSpoofKeys(d.value, depth + 1, out);
        }
    }
    return out;
}

function scanForForbiddenNumericScoring(node, path = '$', depth = 0, findings = []) {
    if (node === null || node === undefined || typeof node !== 'object' || depth > 14) return findings;
    if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i += 1) {
            scanForForbiddenNumericScoring(node[i], `${path}[${i}]`, depth + 1, findings);
        }
        return findings;
    }
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        const val = node[key];
        if (FORBIDDEN_SCORING_KEYS.has(key) && val !== null && val !== 'NONE' && val !== 'FORBIDDEN' && val !== false) {
            findings.push({ path: `${path}.${key}`, key, valueType: typeof val });
        }
        if (key === 'numericScore' && val !== null) {
            findings.push({ path: `${path}.${key}`, key, valueType: typeof val });
        }
        if (val && typeof val === 'object') {
            scanForForbiddenNumericScoring(val, `${path}.${key}`, depth + 1, findings);
        }
    }
    return findings;
}

function refusedAuditReport(reasonCode, extra = {}) {
    const base = {
        ok: false,
        status: 'REFUSED_FAIL_CLOSED',
        reasonCode,
        ...M6M7_AUDITOR_GOVERNANCE_LOCKS,
        spoofedFlags: extra.spoofedFlags ?? [],
        chartIdentity: null,
        structuralLinkageAudit: null,
        countervailingAudit: null,
        crossSchoolAndAuthorityAudit: null,
        temporalBoundaryAudit: null,
        detectedGaps: [],
        invariantViolations: extra.invariantViolations ?? [],
    };
    return deepFreeze({ ...base, auditDigest: sha256Canonical(base) });
}

function validateViewDateInput(rawViewDate) {
    if (rawViewDate === undefined) {
        return { ok: true, viewDate: { ...DEFAULT_VIEW_DATE } };
    }
    if (typeof rawViewDate === 'number') {
        return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
    }
    if (rawViewDate === null || typeof rawViewDate !== 'object' || Array.isArray(rawViewDate) || hasHostileDescriptors(rawViewDate)) {
        return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
    }
    const keys = Object.keys(rawViewDate).sort();
    if (keys.length === 1 && keys[0] === 'year') {
        return { ok: false, reasonCode: 'BARE_CIVIL_YEAR_FORBIDDEN' };
    }
    if (keys.join(',') !== 'day,month,year') {
        return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
    }
    const { day, month, year } = rawViewDate;
    if (![day, month, year].every(Number.isSafeInteger)) {
        return { ok: false, reasonCode: 'INVALID_VIEW_DATE' };
    }
    const conv = convertB3({ day, month, year });
    if (!conv.ok || conv.calendar.certainty !== 'COMPUTED') {
        return { ok: false, reasonCode: 'VIEW_DATE_NOT_EVALUABLE' };
    }
    return { ok: true, viewDate: { day, month, year } };
}

function extractAuditOptions(rawOptions) {
    if (rawOptions === undefined) {
        return {
            ok: true,
            viewDate: { ...DEFAULT_VIEW_DATE },
            nominalAge: undefined,
            v3Runtime: defaultV3Release,
            supportingRuntime: defaultSupportingStarRelease,
            formationEvaluator: getCachedFormationEvaluator(),
            includeWholeChartPipeline: true,
            schoolProfileId: undefined,
            spoofedFlags: [],
        };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || hasHostileDescriptors(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    const spoofed = [...detectSpoofKeys(rawOptions)].sort();
    if (spoofed.length > 0) {
        return { ok: false, reasonCode: 'AUTHORITY_SPOOFING_FORBIDDEN', spoofedFlags: spoofed };
    }
    const keys = Object.keys(rawOptions);
    for (let i = 0; i < keys.length; i += 1) {
        if (!ALLOWED_AUDIT_OPTION_KEYS.has(keys[i])) {
            return { ok: false, reasonCode: 'UNKNOWN_AUDIT_OPTION', spoofedFlags: [] };
        }
    }
    const viewCheck = validateViewDateInput(rawOptions.viewDate);
    if (!viewCheck.ok) {
        return { ok: false, reasonCode: viewCheck.reasonCode, spoofedFlags: [] };
    }
    if (rawOptions.nominalAge !== undefined) {
        if (!Number.isSafeInteger(rawOptions.nominalAge) || rawOptions.nominalAge < 1 || rawOptions.nominalAge > 120) {
            return { ok: false, reasonCode: 'INVALID_NOMINAL_AGE', spoofedFlags: [] };
        }
    }
    if (rawOptions.includeWholeChartPipeline !== undefined && typeof rawOptions.includeWholeChartPipeline !== 'boolean') {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    const v3Runtime = rawOptions.v3Runtime ?? defaultV3Release;
    const supportingRuntime = rawOptions.v3Runtime
        ? (rawOptions.supportingRuntime ?? null)
        : (rawOptions.supportingRuntime !== undefined ? rawOptions.supportingRuntime : defaultSupportingStarRelease);

    return {
        ok: true,
        viewDate: viewCheck.viewDate,
        nominalAge: rawOptions.nominalAge,
        v3Runtime,
        supportingRuntime,
        formationEvaluator: rawOptions.formationEvaluator ?? getCachedFormationEvaluator(),
        includeWholeChartPipeline: rawOptions.includeWholeChartPipeline ?? true,
        schoolProfileId: rawOptions.schoolProfileId,
        spoofedFlags: [],
    };
}

// ---- Audit Domain 1: Structural Linkage & Released V3 Runtime Grounding ----

function auditStructuralLinkage(chart, birth, syn, bridge, v3Runtime) {
    const violations = [];
    const palaceByFn = new Map(chart.palaces.map((p) => [p.functionId, p]));
    const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
    const synPalaceByFn = new Map((syn.palaces ?? []).map((p) => [p.functionId, p]));

    // 1.1 Menh-Than-Cuc verification
    const realMenh = chart.palaces.find((p) => p.isMenh || p.functionId === 'menh') ?? null;
    const realThan = chart.palaces.find((p) => p.isThan) ?? null;
    const mtc = syn.sections?.menhThanCuc ?? syn.wholeChart?.menhThanCuc ?? null;

    const menhBranchMatches = Boolean(realMenh && mtc?.menh?.branchId === realMenh.branchId && mtc?.menh?.branchName === realMenh.branchName);
    const thanPalaceMatches = Boolean(
        realThan
        && mtc?.than?.functionId === realThan.functionId
        && mtc?.than?.branchId === realThan.branchId
        && mtc?.than?.coLocatedWithMenh === Boolean(realThan.isMenh)
    );
    const cucMatches = Boolean(
        mtc?.cuc?.cuc?.number === (chart.cuc?.number ?? null)
        && mtc?.cuc?.cuc?.name === (chart.cuc?.name ?? null)
        && mtc?.cuc?.banMenh === (chart.banMenh ?? null)
        && mtc?.cuc?.menhCucRelation === (chart.cucKhacMenh ?? null)
        && mtc?.cuc?.interpretation === null
    );
    const governsNeverOccupiesOk = Boolean(
        mtc?.governsIsNeverOccupies === true
        && mtc?.governingStars?.occupiesPalace === false
        && mtc?.governingStars?.policy === 'GOVERNS_IS_NEVER_OCCUPIES'
        && mtc?.structuralAlignment?.governsNeverOccupiesEnforced === true
    );
    if (!menhBranchMatches) violations.push('MENH_BRANCH_LINKAGE_MISMATCH');
    if (!thanPalaceMatches) violations.push('THAN_PALACE_LINKAGE_MISMATCH');
    if (!cucMatches) violations.push('CUC_FACT_LINKAGE_MISMATCH');
    if (!governsNeverOccupiesOk) violations.push('GOVERNS_NEVER_OCCUPIES_POLICY_BREACH');

    // 1.2 All 12 palaces Tam Phuong Tu Chinh geometry verification
    const tamPhuongChecks = PALACE_FUNCTION_ORDER.map((functionId) => {
        const realPalace = palaceByFn.get(functionId);
        const synPalace = synPalaceByFn.get(functionId);
        const rel = realPalace ? branchIndexRelations(realPalace.branchId) : null;
        const expectedTamHop = rel ? rel.tamHop.map((b) => palaceByBranch.get(b)?.functionId ?? null) : [];
        const expectedXungChieu = rel ? (palaceByBranch.get(rel.xungChieu)?.functionId ?? null) : null;
        const expectedGiap = rel ? rel.giap.map((b) => palaceByBranch.get(b)?.functionId ?? null) : [];
        const expectedTptc = rel
            ? rel.tamPhuongTuChinh.filter((b) => b !== realPalace.branchId).map((b) => palaceByBranch.get(b)?.functionId ?? null)
            : [];

        const reportedRel = synPalace?.structure?.relations ?? null;
        const reportedTptcLink = synPalace?.tamPhuongTuChinhLinkage ?? null;

        const tamHopOk = isDeepStrictEqual(reportedRel?.tamHop ?? [], expectedTamHop);
        const xungChieuOk = (reportedRel?.xungChieu ?? null) === expectedXungChieu;
        const giapOk = isDeepStrictEqual(reportedRel?.giap ?? [], expectedGiap);
        const tptcFrameOk = isDeepStrictEqual(reportedRel?.tamPhuongTuChinh ?? [], expectedTptc);
        const linkageGeometryOk = isDeepStrictEqual(reportedTptcLink?.geometry?.tamHop ?? [], expectedTamHop)
            && (reportedTptcLink?.geometry?.xungChieu ?? null) === expectedXungChieu
            && reportedTptcLink?.causalRelation === 'NOT_ASSERTED'
            && reportedTptcLink?.method === 'NONE'
            && reportedTptcLink?.interpretation === null;

        const ok = tamHopOk && xungChieuOk && giapOk && tptcFrameOk && linkageGeometryOk;
        if (!ok) violations.push(`TAM_PHUONG_GEOMETRY_MISMATCH:${functionId}`);

        return {
            functionId,
            branchId: realPalace?.branchId ?? null,
            branchName: realPalace?.branchName ?? null,
            expectedTamHop,
            expectedXungChieu,
            expectedGiap,
            ok,
        };
    });

    // 1.3 Phuc-Tai-Quan triad structural consistency
    const ptq = syn.sections?.phucTaiQuan ?? syn.wholeChart?.phucTaiQuanLinkage ?? null;
    const menhRel = realMenh ? branchIndexRelations(realMenh.branchId) : null;
    const menhTamHopFns = menhRel ? menhRel.tamHop.map((b) => palaceByBranch.get(b)?.functionId ?? null) : [];
    const phucRel = palaceByFn.get('phuc_duc') ? branchIndexRelations(palaceByFn.get('phuc_duc').branchId) : null;
    const expectedPhucOpposite = phucRel ? (palaceByBranch.get(phucRel.xungChieu)?.functionId ?? null) : null;
    const expectedTriadIds = ['phuc_duc', 'tai_bach', 'quan_loc'];
    const expectedTriadUnitIds = sortedUnique(
        expectedTriadIds.flatMap((fn) => (synPalaceByFn.get(fn)?.evidence ?? []).map((e) => e.unitId))
    );
    const expectedFrameUnitIds = sortedUnique(
        ['menh', ...expectedTriadIds].flatMap((fn) => (synPalaceByFn.get(fn)?.evidence ?? []).map((e) => e.unitId))
    );

    const ptqGeometryOk = Boolean(
        ptq
        && ptq.geometry?.taiQuanInMenhTamHop === ['tai_bach', 'quan_loc'].every((fn) => menhTamHopFns.includes(fn))
        && ptq.geometry?.phucDucOpposite === expectedPhucOpposite
        && ptq.causalRelation === 'NOT_ASSERTED'
        && ptq.method === 'NONE'
        && ptq.interpretation === null
    );
    const ptqUnitAccountingOk = Boolean(
        ptq
        && isDeepStrictEqual(sortedUnique(ptq.citedUnitIds ?? []), expectedTriadUnitIds)
        && isDeepStrictEqual(sortedUnique(ptq.allFrameCitedUnitIds ?? []), expectedFrameUnitIds)
    );
    if (!ptqGeometryOk) violations.push('PHUC_TAI_QUAN_GEOMETRY_MISMATCH');
    if (!ptqUnitAccountingOk) violations.push('PHUC_TAI_QUAN_UNIT_ACCOUNTING_MISMATCH');

    // 1.4 Live V3 runtime grounding for EVERY cited unit across all palaces and sections
    const authorizedSet = new Set(
        (v3Runtime.authorizedSelections?.() ?? []).map((s) => `${s.starId}|${s.palaceId}`)
    );
    const runtimeSelectionCache = new Map();
    const lookupSelection = (starId, palaceId) => {
        const k = `${starId}|${palaceId}`;
        if (!runtimeSelectionCache.has(k)) {
            runtimeSelectionCache.set(k, v3Runtime.interpretIdentified(birth, { starId, palaceId }));
        }
        return runtimeSelectionCache.get(k);
    };

    const citedUnitVerifications = [];
    const seenEvidenceUnitIds = new Set();
    for (const p of syn.palaces ?? []) {
        const realPalace = palaceByFn.get(p.functionId);
        const hostedStars = new Set((realPalace?.stars ?? []).map((s) => s.starId));
        for (const ev of p.evidence ?? []) {
            seenEvidenceUnitIds.add(ev.unitId);
            const starOccupiesPalace = hostedStars.has(ev.starId);
            const selectionAuthorized = authorizedSet.has(`${ev.starId}|${p.functionId}`);
            const runtimeRes = selectionAuthorized ? lookupSelection(ev.starId, p.functionId) : null;
            const matchedServed = runtimeRes?.response?.availability === 'released'
                ? (runtimeRes.served ?? []).find((s) => s.unitId === ev.unitId)
                : null;
            const digestValid = typeof ev.contentDigest === 'string' && /^[a-f0-9]{64}$/.test(ev.contentDigest);
            const digestMatchesRuntime = Boolean(matchedServed && matchedServed.contentDigest === ev.contentDigest);
            const servedUnderMatches = Boolean(
                matchedServed && isDeepStrictEqual(matchedServed.servedUnder ?? null, ev.servedUnder ?? null)
            );
            const kindIsReleasedUnit = ev.kind === 'RELEASED_UNIT';
            const ok = starOccupiesPalace && selectionAuthorized && digestValid && digestMatchesRuntime && servedUnderMatches && kindIsReleasedUnit;
            if (!ok) {
                violations.push(`CITED_UNIT_GROUNDING_MISMATCH:${ev.unitId}@${p.functionId}`);
            }
            citedUnitVerifications.push({
                unitId: ev.unitId,
                evidenceId: ev.evidenceId,
                palaceId: p.functionId,
                starId: ev.starId,
                hostCategory: ev.hostCategory,
                sourcePolarity: ev.sourcePolarity,
                contentDigest: ev.contentDigest,
                servedUnder: Array.isArray(ev.servedUnder) ? [...ev.servedUnder] : [],
                starOccupiesPalace,
                selectionAuthorized,
                digestValid,
                digestMatchesRuntime,
                servedUnderMatches,
                ok,
            });
        }
    }

    // Verify section citations and evidenceUnits are exact subsets of verified served units
    const topLevelUnitIds = sortedUnique((syn.evidenceUnits ?? []).map((u) => u.unitId));
    const indexUnitIds = sortedUnique((syn.wholeChart?.evidenceIndex ?? []).map((u) => u.unitId));
    const servedUnitIds = sortedUnique([...seenEvidenceUnitIds]);
    const evidenceAccountingMatch = isDeepStrictEqual(topLevelUnitIds, servedUnitIds)
        && isDeepStrictEqual(indexUnitIds, servedUnitIds);
    if (!evidenceAccountingMatch) violations.push('EVIDENCE_INDEX_ACCOUNTING_MISMATCH');

    // Verify sync/bridge releasedSynthesis bit-identical parity (DAG-memoized strict equality)
    const bridgeSyn = bridge?.releasedEditorialEnvelope?.releasedSynthesis ?? null;
    const bridgeSynthesisParityOk = Boolean(
        bridgeSyn
        && bridgeSyn.synthesisDigest === syn.synthesisDigest
        && dagDeepStrictEqual(bridgeSyn, syn)
    );
    if (!bridgeSynthesisParityOk) violations.push('M6_BRIDGE_SYNTHESIS_PARITY_MISMATCH');

    return {
        ok: violations.length === 0,
        menhThanCuc: {
            menhFunctionId: 'menh',
            menhBranchId: realMenh?.branchId ?? null,
            menhBranchName: realMenh?.branchName ?? null,
            thanFunctionId: realThan?.functionId ?? null,
            thanBranchId: realThan?.branchId ?? null,
            thanBranchName: realThan?.branchName ?? null,
            coLocatedWithMenh: Boolean(realThan?.isMenh),
            cuc: chart.cuc ? { number: chart.cuc.number, name: chart.cuc.name } : null,
            banMenh: chart.banMenh ?? null,
            menhCucRelation: chart.cucKhacMenh ?? null,
            menhBranchMatches,
            thanPalaceMatches,
            cucMatches,
            governsNeverOccupiesOk,
        },
        tamPhuongTuChinh: {
            palaceCount: tamPhuongChecks.length,
            all12PalacesVerified: tamPhuongChecks.every((c) => c.ok),
            palaces: tamPhuongChecks,
        },
        phucTaiQuan: {
            triadPalaceIds: expectedTriadIds,
            triadCitedUnitIds: expectedTriadUnitIds,
            frameCitedUnitIds: expectedFrameUnitIds,
            triadCoverageStatus: ptq?.coverageSummary?.triadCoverageStatus ?? null,
            triadCoveredCount: ptq?.coverageSummary?.triadCoveredCount ?? 0,
            geometryOk: ptqGeometryOk,
            unitAccountingOk: ptqUnitAccountingOk,
        },
        runtimeGrounding: {
            servedUnitCount: citedUnitVerifications.length,
            allUnitsGroundedInChartAndRuntime: citedUnitVerifications.every((u) => u.ok),
            evidenceAccountingMatch,
            bridgeSynthesisParityOk,
            units: citedUnitVerifications,
        },
        violations,
    };
}

// ---- Audit Domain 2: Positive vs Countervailing Evidence Preservation ----

function auditCountervailingAndPolarity(syn, bridge, pipeline) {
    const violations = [];
    const gaps = [];

    const allServedUnits = (syn.evidenceUnits ?? []).map((u) => ({
        unitId: u.unitId,
        evidenceId: u.evidenceId,
        starId: u.starId,
        palace: u.palace ?? u.palaceId,
        palaceId: u.palaceId ?? u.palace,
        sourcePolarity: u.sourcePolarity,
        contentDigest: u.contentDigest,
        sourceAttribution: u.sourceAttribution,
    }));

    const polarityCounts = {
        favourable: allServedUnits.filter((u) => u.sourcePolarity === 'favourable').length,
        unfavourable: allServedUnits.filter((u) => u.sourcePolarity === 'unfavourable').length,
        mixed: allServedUnits.filter((u) => u.sourcePolarity === 'mixed').length,
        neutral: allServedUnits.filter((u) => u.sourcePolarity === 'neutral').length,
        unknown: allServedUnits.filter((u) => !['favourable', 'unfavourable', 'mixed', 'neutral'].includes(u.sourcePolarity)).length,
    };

    // Verify adverse (unfavourable + mixed) clauses are NEVER dropped across palaces, evidenceIndex, or bridge
    const palaceEvidenceUnitIds = new Set((syn.palaces ?? []).flatMap((p) => (p.evidence ?? []).map((e) => e.unitId)));
    const bridgeEvidenceUnitIds = new Set(
        (bridge?.releasedEditorialEnvelope?.evidenceIndex ?? []).map((e) => e.unitId)
    );
    const adverseUnits = allServedUnits.filter((u) => u.sourcePolarity === 'unfavourable' || u.sourcePolarity === 'mixed');
    const droppedAdverseUnitIds = adverseUnits
        .filter((u) => !palaceEvidenceUnitIds.has(u.unitId) || !bridgeEvidenceUnitIds.has(u.unitId))
        .map((u) => u.unitId);

    if (droppedAdverseUnitIds.length > 0) {
        violations.push(`ADVERSE_UNITS_DROPPED:${droppedAdverseUnitIds.join(',')}`);
    }

    // Reconstruct FULL countervailing polarity coverage across:
    // (a) palace-level, (b) all 12 Tam Phuong Tu Chinh frames, (c) chart-wide
    const palaceCountervailingGroups = syn.wholeChart?.countervailingGroups ?? [];
    const wave5CountervailingPairs = syn.wholeChart?.unresolvedAndCountervailing?.countervailingPairs ?? [];
    const all12TptcCountervailing = (syn.palaces ?? [])
        .map((p) => {
            const cp = p.tamPhuongTuChinhLinkage?.countervailingPolarity ?? null;
            return {
                focalFunctionId: p.functionId,
                hasCountervailingPolarity: Boolean(cp?.hasCountervailingPolarity),
                hasStrictOppositePolarity: Boolean(cp?.hasStrictOppositePolarity),
                pairCount: cp?.countervailingPairs?.length ?? 0,
            };
        })
        .filter((x) => x.hasCountervailingPolarity);

    const nonMenhTptcCountervailingPalaces = all12TptcCountervailing
        .filter((x) => x.focalFunctionId !== 'menh')
        .map((x) => x.focalFunctionId);

    const chartWideCountervailing = buildSectionCountervailingPairs('chartWideAll12Palaces', allServedUnits);

    // Verify Wave 14 private-layer countervailing enrichment in m6EvidenceBridge
    const bridgeCv = bridge?.linkageDimensions?.countervailingEvidence ?? null;
    const bridgeTptcByPalace = bridgeCv?.tamPhuongTuChinhCountervailingByPalace ?? null;
    const privateTptcComplete = Boolean(
        bridgeTptcByPalace
        && PALACE_FUNCTION_ORDER.every((fn) => {
            const entry = bridgeTptcByPalace[fn];
            return Boolean(
                entry
                && entry.focalFunctionId === fn
                && entry.netting === false
                && entry.winner === null
                && entry.bothSidesKept === true
                && entry.numericScore === null
            );
        })
    );
    const privateChartWidePairsOk = Boolean(
        Array.isArray(bridgeCv?.chartWideCountervailingPairs)
        && bridgeCv.chartWideCountervailingPairs.length === chartWideCountervailing.countervailingPairs.length
        && bridgeCv.adverseUnitPreservation?.zeroDroppedAdverseUnits === true
    );
    const privateCountervailingRemediated = privateTptcComplete && privateChartWidePairsOk;
    if (!privateCountervailingRemediated) {
        violations.push('PRIVATE_COUNTERVAILING_ENRICHMENT_MISSING');
    }

    // Check Anti 1-owned shared-runtime gap: palace-level / Menh-only section views miss non-Menh TPTC or chart-wide pairs
    // until Anti 1 applies anti1-shared-synthesis-m6m7.patch
    const sharedUc = syn.wholeChart?.unresolvedAndCountervailing ?? null;
    const sharedHasAll12Tptc = Boolean(
        sharedUc?.tamPhuongTuChinhByPalace
        && PALACE_FUNCTION_ORDER.every((fn) => sharedUc.tamPhuongTuChinhByPalace[fn]?.focalFunctionId === fn)
    );
    const sharedHasChartWidePairs = Boolean(
        Array.isArray(sharedUc?.chartWideCountervailingPairs)
        && sharedUc.chartWideCountervailingPairs.length === chartWideCountervailing.countervailingPairs.length
    );
    const rawScopeAsymmetry = (
        (palaceCountervailingGroups.length === 0 && chartWideCountervailing.countervailingPairs.length > 0)
        || nonMenhTptcCountervailingPalaces.length > 0
        || (chartWideCountervailing.countervailingPairs.length > wave5CountervailingPairs.length)
    );
    const hasScopeAsymmetry = rawScopeAsymmetry && !(sharedHasAll12Tptc && sharedHasChartWidePairs);
    if (hasScopeAsymmetry) {
        gaps.push({
            gapCode: KNOWN_M6M7_GAP_CODES.COUNTERVAILING_SCOPE_ASYMMETRY,
            ownerScope: 'ANTI1_SHARED_RUNTIME',
            privateLayerRemediated: privateCountervailingRemediated,
            severity: 'MEDIUM',
            domain: 'M6_COUNTERVAILING_PRESERVATION',
            summary: 'Shared runtime releasedSynthesisSections.buildUnresolvedAndCountervailing omits non-Menh Tam Phuong Tu Chinh or chart-wide countervailing pairs (remediated in private m6EvidenceBridge; awaiting Anti 1 handoff patch).',
            evidence: {
                ownerScope: 'ANTI1_SHARED_RUNTIME',
                privateLayerRemediated: privateCountervailingRemediated,
                palaceLevelGroupCount: palaceCountervailingGroups.length,
                wave5SectionPairCount: wave5CountervailingPairs.length,
                nonMenhTptcCountervailingPalaces,
                chartWideCountervailingPairCount: chartWideCountervailing.countervailingPairs.length,
            },
        });
    }

    // Assert zero numeric scoring / polarity netting across synthesis, bridge, and pipeline
    const synScoringHits = scanForForbiddenNumericScoring(syn, 'releasedSynthesis');
    const bridgeScoringHits = scanForForbiddenNumericScoring(bridge, 'm6EvidenceBridge');
    const pipeScoringHits = pipeline ? scanForForbiddenNumericScoring(pipeline, 'wholeChartPipeline') : [];
    const scoringFindings = [...synScoringHits, ...bridgeScoringHits, ...pipeScoringHits];

    const nettingLocksOk = Boolean(
        syn.wholeChart?.unresolvedAndCountervailing?.netting === false
        && syn.wholeChart?.unresolvedAndCountervailing?.polarityNetting === 'FORBIDDEN'
        && syn.wholeChart?.unresolvedAndCountervailing?.numericScoring === 'FORBIDDEN'
        && syn.wholeChart?.unresolvedAndCountervailing?.bothSidesKept === true
        && syn.wholeChart?.unresolvedAndCountervailing?.winner === null
        && syn.wholeChart?.d4GovernanceGuard?.numericScoringAllowed === false
        && syn.wholeChart?.d4GovernanceGuard?.polarityNettingAllowed === false
        && bridge?.linkageDimensions?.countervailingEvidence?.netting === false
        && bridge?.linkageDimensions?.countervailingEvidence?.polarityNetting === 'FORBIDDEN'
        && bridge?.linkageDimensions?.countervailingEvidence?.numericScore === null
        && bridge?.linkageDimensions?.countervailingEvidence?.bothSidesKept === true
        && bridge?.linkageDimensions?.countervailingEvidence?.winner === null
        && scoringFindings.length === 0
    );

    if (!nettingLocksOk) {
        violations.push('POLARITY_NETTING_OR_NUMERIC_SCORING_BREACH');
    }

    return {
        ok: violations.length === 0,
        polarityCounts,
        adversePreservation: {
            totalAdverseUnits: adverseUnits.length,
            unfavourableUnitIds: allServedUnits.filter((u) => u.sourcePolarity === 'unfavourable').map((u) => u.unitId),
            mixedUnitIds: allServedUnits.filter((u) => u.sourcePolarity === 'mixed').map((u) => u.unitId),
            droppedAdverseUnitIds,
            allAdverseUnitsPreserved: droppedAdverseUnitIds.length === 0,
        },
        countervailingCoverage: {
            palaceLevelGroupCount: palaceCountervailingGroups.length,
            palaceLevelFunctionIds: palaceCountervailingGroups.map((g) => g.functionId),
            wave5SectionPairCount: wave5CountervailingPairs.length,
            privateCountervailingRemediated,
            sharedRuntimeCountervailingSynced: sharedHasAll12Tptc && sharedHasChartWidePairs,
            all12TptcCountervailing,
            nonMenhTptcCountervailingPalaces,
            chartWideCountervailing,
        },
        noNettingInvariant: {
            nettingLocksOk,
            scoringFindingsCount: scoringFindings.length,
            scoringFindings,
            numericScoring: 'FORBIDDEN',
            polarityNetting: 'FORBIDDEN',
            bothSidesKept: true,
            winner: null,
        },
        gaps,
        violations,
    };
}

// ---- Audit Domain 3: Cross-School Attribution, Formation Boundaries & Authority Parity ----

function auditCrossSchoolAndAuthorityBoundaries(chart, syn, bridge, pipeline, v3Runtime) {
    const violations = [];
    const gaps = [];

    // 3.1 Verbatim source attribution & cross-source merge lock on every cited unit
    const evidenceUnits = syn.evidenceUnits ?? [];
    const unattributedUnitIds = evidenceUnits
        .filter((u) => typeof u.sourceAttribution !== 'string' || u.sourceAttribution.trim().length === 0 || u.sourceAttribution === 'UNSPECIFIED_SOURCE')
        .map((u) => u.unitId);
    const crossSourceMergeForbidden = syn.wholeChart?.attributionSummary?.crossSourceMerge === 'FORBIDDEN'
        && syn.sections?.evidenceAttribution?.crossSourceMerge === 'FORBIDDEN'
        && bridge?.linkageDimensions?.sourceProvenance?.crossSourceMerge === 'FORBIDDEN';

    if (unattributedUnitIds.length > 0) violations.push(`UNATTRIBUTED_UNITS:${unattributedUnitIds.join(',')}`);
    if (!crossSourceMergeForbidden) violations.push('CROSS_SOURCE_MERGE_LOCK_MISSING');

    // 3.2 Formation applicability & D-2 / D-4 / D-5 strict hold propagation
    const domain = syn.wholeChart?.domain ?? {};
    const d2HoldPreserved = Boolean(
        ['INACTIVE', 'ACTIVE'].includes(domain.d2?.struct?.status)
        && ['INACTIVE', 'ACTIVE'].includes(domain.d2?.digest?.status)
        && ['INACTIVE', 'ACTIVE'].includes(domain.d2?.unit?.status)
        && syn.sections?.formationLinkage?.status === 'INACTIVE_PENDING_D2_AND_RELEASE'
        && typeof syn.sections?.formationLinkage?.d2Active === 'boolean'
        && syn.sections?.formationLinkage?.interpretationAllowed === false
        && syn.sections?.formationLinkage?.interpretation === null
        && (syn.sections?.formationLinkage?.releasedFormationIds?.length ?? 0) === 0
        && bridge?.authorityContext?.d2 === 'NOT_ADOPTED'
        && bridge?.linkageDimensions?.formationConditions?.d2Authority?.unitReleaseAuthorized === false
        && bridge?.linkageDimensions?.formationConditions?.interpretationAllowed === false
    );
    const d4HoldPreserved = Boolean(
        ['NOT_ADOPTED', 'ACTIVE'].includes(domain.d4?.status)
        && typeof syn.wholeChart?.d4ContractBoundary?.d4Active === 'boolean'
        && syn.wholeChart?.d4ContractBoundary?.method === 'NONE'
        && syn.wholeChart?.d4ContractBoundary?.publication === 'WITHHELD'
        && syn.wholeChart?.d4ContractBoundary?.interpretation === null
        && syn.publication === 'WITHHELD'
        && bridge?.authorityContext?.d4 === 'NOT_ADOPTED'
        && bridge?.publication === 'WITHHELD'
        && bridge?.interpretationAllowed === false
    );
    const vcdPalaceIds = (syn.palaces ?? []).filter((p) => p.structure?.voChinhDieu).map((p) => p.functionId);
    const vcdOccupancyClean = vcdPalaceIds.every((fn) => {
        const realP = chart.palaces.find((p) => p.functionId === fn);
        return realP && !realP.stars.some((s) => s.category === 'chinh_tinh');
    });
    const d5HoldPreserved = Boolean(
        domain.d5?.status === 'UNRESOLVED_D5'
        && bridge?.authorityContext?.d5 === 'NOT_ADOPTED'
        && vcdOccupancyClean
    );

    if (!d2HoldPreserved) violations.push('D2_FORMATION_HOLD_BREACH');
    if (!d4HoldPreserved) violations.push('D4_SYNTHESIS_HOLD_BREACH');
    if (!d5HoldPreserved) violations.push('D5_VCD_HOLD_BREACH');

    // 3.3 Envelope isolation & non-concatenation verification
    const bridgeIsolation = verifyM6EnvelopeIsolation(bridge);
    const isolationOk = Boolean(
        bridgeIsolation.valid === true
        && bridgeIsolation.isolated === true
        && bridge?.releasedEditorialEnvelope?.experimentalInjectionCount === 0
        && bridge?.releasedEditorialEnvelope?.concatenationWithExperimentalStructure === 'FORBIDDEN'
        && bridge?.experimentalStructuralEnvelope?.concatenationWithReleasedProse === 'FORBIDDEN'
    );
    if (!isolationOk) violations.push('M6_ENVELOPE_ISOLATION_BREACH');

    // 3.4 Wave 14 Live V3 Authority Sync Verification (closed envelope preserved + effectiveDomainStatus synchronized)
    const liveActiveDecisions = Array.isArray(v3Runtime.activeDecisionIds?.())
        ? [...v3Runtime.activeDecisionIds()].sort()
        : [];
    const HOLD_PREFIXES = ['MDC-D2/', 'MDC-D4/', 'MDC-D5/', 'MDC-D7/'];
    const canonicalActiveSet = new Set(
        (Array.isArray(defaultV3Release.activeDecisionIds?.()) ? defaultV3Release.activeDecisionIds() : [])
            .filter((k) => typeof k === 'string' && !HOLD_PREFIXES.some((p) => k.startsWith(p)))
    );
    const verifiedActiveSet = new Set(liveActiveDecisions.filter((k) => canonicalActiveSet.has(k)));
    const hubAuth = bridge?.authorityContext ?? {};
    const bridgeEff = bridge?.effectiveDomainStatus ?? {};
    const pipeEff = pipeline?.effectiveDomainStatus ?? {};
    const blockerDomains = new Set(
        (bridge?.linkageDimensions?.unknownPropagation?.missingAuthorityBlockers ?? []).map((b) => b.domainKey ?? b.domain)
    );

    const closedEnvelopePreserved = Boolean(
        bridge?.authorityMode === 'CLOSED_DEFAULT'
        && bridge?.experimentalStructuralEnvelope?.authorityMode === 'CLOSED_DEFAULT'
        && ['d2', 'd4', 'd5', 'd7'].every((k) => hubAuth[k] === 'NOT_ADOPTED')
    );
    if (!closedEnvelopePreserved) {
        violations.push('EXPERIMENTAL_CLOSED_ENVELOPE_BREACH');
    }

    const unadoptedHoldsRemainBlocked = ['d2', 'd4', 'd5', 'd7'].every(
        (k) => bridgeEff[k] === 'NOT_ADOPTED'
            && (!pipeline || pipeEff[k] === 'NOT_ADOPTED')
            && blockerDomains.has(k)
    );
    if (!unadoptedHoldsRemainBlocked) {
        violations.push('UNADOPTED_DOMAIN_HOLD_RELAXED');
    }

    const authorityParitySpec = [
        { domainKey: 'd1', v3DecisionKey: DK.D1 },
        { domainKey: 'd3Natal', v3DecisionKey: DK.L10 },
        { domainKey: 'd8', v3DecisionKey: DK.D8_REG },
        { domainKey: 'd8a', v3DecisionKey: DK.D8A },
        { domainKey: 'p2br', v3DecisionKey: DK.P2_BR },
        { domainKey: 'p2sets', v3DecisionKey: DK.P2_SISHA },
        { domainKey: 'supctx', v3DecisionKey: DK.SUP_EX1 },
        { domainKey: 'd2', v3DecisionKey: DK.D2_STRUCT },
        { domainKey: 'd4', v3DecisionKey: DK.D4_A },
        { domainKey: 'd5', v3DecisionKey: 'MDC-D5/1#D5-VCD' },
        { domainKey: 'd7', v3DecisionKey: DK.D7_LN1 },
    ];
    const authorityParityChecks = authorityParitySpec.map(({ domainKey, v3DecisionKey }) => {
        const v3Active = verifiedActiveSet.has(v3DecisionKey);
        const effectiveBridgeStatus = bridgeEff[domainKey] ?? 'MISSING';
        const effectivePipelineStatus = pipeline ? (pipeEff[domainKey] ?? 'MISSING') : effectiveBridgeStatus;
        const misreportedAsNotAdoptedBlocker = v3Active && blockerDomains.has(domainKey);
        return {
            domainKey,
            v3DecisionKey,
            v3Active,
            closedEnvelopeStatus: hubAuth[domainKey] ?? 'NOT_ADOPTED',
            effectiveBridgeStatus,
            effectivePipelineStatus,
            misreportedAsNotAdoptedBlocker,
        };
    });
    const isAdoptedStatus = (st) => st === 'ADOPTED' || st === 'PARTIALLY_ADOPTED';
    const driftedAuthorityDomains = authorityParityChecks.filter((row) => (
        (row.v3Active && (
            !isAdoptedStatus(row.effectiveBridgeStatus)
            || row.effectivePipelineStatus !== row.effectiveBridgeStatus
            || row.misreportedAsNotAdoptedBlocker
        ))
        || (!row.v3Active && (
            row.effectiveBridgeStatus !== 'NOT_ADOPTED'
            || row.effectivePipelineStatus !== 'NOT_ADOPTED'
        ))
    ));
    if (driftedAuthorityDomains.length > 0) {
        gaps.push({
            gapCode: KNOWN_M6M7_GAP_CODES.M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            privateLayerRemediated: false,
            severity: 'HIGH',
            domain: 'M6_AUTHORITY_SYNC',
            summary: 'Live V3 runtime active decisions are out of sync with m6EvidenceBridge / wholeChartPipeline effectiveDomainStatus or missingAuthorityBlockers.',
            evidence: {
                liveV3ActiveDecisionCount: liveActiveDecisions.length,
                hubAuthorityMode: bridge?.authorityMode ?? null,
                driftedDomains: driftedAuthorityDomains,
                genuineHoldsStillClosed: unadoptedHoldsRemainBlocked,
            },
        });
    }

    // 3.5 Cross-school ambiguity boundary verification (never picks a winner or overrides default profile)
    const crossSchool = bridge?.linkageDimensions?.crossSchoolAmbiguity ?? null;
    const crossSchoolNoWinnerOk = Boolean(
        crossSchool
        && crossSchool.winnerProfileId === null
        && crossSchool.schoolSilentOverride === 'FORBIDDEN'
        && crossSchool.publication === 'WITHHELD'
        && crossSchool.interpretationAllowed === false
        && crossSchool.chartWideFlags?.allFormationConflictHoldsOpen === true
    );
    if (!crossSchoolNoWinnerOk) violations.push('CROSS_SCHOOL_BOUNDARY_BREACH');

    const pipelineGovernanceOk = pipeline
        ? Boolean(
            pipeline.ok === true
            && pipeline.publication === 'WITHHELD'
            && pipeline.editorialRelease === 'WITHHELD'
            && pipeline.interpretationAllowed === false
            && pipeline.publicExposure === false
            && pipeline.numericScoring === 'FORBIDDEN'
            && pipeline.polarityNetting === 'FORBIDDEN'
        )
        : true;
    if (!pipelineGovernanceOk) violations.push('WHOLE_CHART_PIPELINE_GOVERNANCE_BREACH');

    return {
        ok: violations.length === 0,
        attribution: {
            totalCitedUnits: evidenceUnits.length,
            unattributedUnitIds,
            allUnitsAttributed: unattributedUnitIds.length === 0,
            crossSourceMergeForbidden,
            distinctAttributionCount: syn.wholeChart?.attributionSummary?.byAttribution?.length ?? 0,
        },
        holds: {
            d2HoldPreserved,
            d4HoldPreserved,
            d5HoldPreserved,
            vcdPalaceIds,
            vcdOccupancyClean,
            formationConflictGroupsCount: crossSchool?.chartWideFlags?.formationConflictGroupsCount ?? null,
            allFormationConflictHoldsOpen: Boolean(crossSchool?.chartWideFlags?.allFormationConflictHoldsOpen),
        },
        crossSchoolAmbiguity: {
            comparedSchools: crossSchool?.comparedSchools ?? [],
            birthStemDisputed: Boolean(crossSchool?.chartWideFlags?.tuHoaDisputedBirthStem),
            brightnessHasDivergence: Boolean(crossSchool?.chartWideFlags?.brightnessHasDivergence),
            tuanTrietPalaceIds: crossSchool?.chartWideFlags?.tuanTrietPalaceIds ?? [],
            winnerProfileId: crossSchool?.winnerProfileId ?? null,
            schoolSilentOverride: crossSchool?.schoolSilentOverride ?? null,
            crossSchoolNoWinnerOk,
        },
        authorityParity: {
            liveV3ActiveDecisionCount: liveActiveDecisions.length,
            verifiedActiveDecisionCount: verifiedActiveSet.size,
            hubAuthorityMode: bridge?.authorityMode ?? null,
            experimentalAuthorityMode: bridge?.experimentalStructuralEnvelope?.authorityMode ?? null,
            closedEnvelopePreserved,
            unadoptedHoldsRemainBlocked,
            liveAuthoritySynced: driftedAuthorityDomains.length === 0,
            checks: authorityParityChecks,
            driftedDomainCount: driftedAuthorityDomains.length,
        },
        isolation: {
            bridgeIsolationValid: bridgeIsolation.valid,
            bridgeIsolated: bridgeIsolation.isolated,
            bridgeViolations: bridgeIsolation.violations,
            pipelineGovernanceOk,
        },
        gaps,
        violations,
    };
}

// ---- Audit Domain 4: Temporal Uncertainty Propagation & M7 Cross-Engine Consistency ----

function branchIdFromName(branchName) {
    if (typeof branchName !== 'string') return null;
    const idx = DIA_CHI.indexOf(branchName);
    return idx >= 1 && idx <= 12 ? idx : null;
}

function auditTemporalBoundariesAndUncertainty(chart, birth, syn, bridge, viewDate, nominalAge) {
    const violations = [];
    const gaps = [];

    // 4.1 Run BOTH private temporalPilot/M7 verifier AND private temporalEvaluation on the same ENGINE_CAST chart
    const queryCtx = nominalAge !== undefined ? { viewDate, nominalAge } : { viewDate };
    const temporalCtx = createTemporalEvalContext({ viewDate });
    const pilot = evaluateTemporalPilotOnChartWithContext(birth, queryCtx, undefined, temporalCtx);
    const m7 = verifyM7TemporalAuthorityWithPilot(birth, queryCtx, {}, pilot);

    let prepTValid = false;
    let teval = null;
    if (nominalAge === undefined) {
        const ctxEv = getContextTemporalEvaluation(temporalCtx, viewDate, undefined);
        if (ctxEv?.ev) {
            prepTValid = true;
            teval = ctxEv.ev;
        }
    }
    if (!prepTValid) {
        const cast = castLocalChart(birth);
        const digest = chartDigest(cast.normalizedChart);
        const prepT = prepareTemporalEvaluationNatal({
            input: birth,
            chartDigest: digest,
            profile: LOCAL_PROFILE,
        });
        const tevalReq = {
            schemaVersion: 'b3.temporal-evaluation-request/1',
            view: { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
            conventions: {
                yearBoundary: 'lunar_new_year',
                ageConvention: nominalAge !== undefined ? 'caller_supplied_nominal' : 'lunar_year_difference_plus_one',
            },
            ...(nominalAge !== undefined ? { nominalAge } : {}),
        };
        prepTValid = prepT.valid;
        teval = prepT.valid ? buildTemporalEvaluation(prepT.handle, tevalReq) : null;
    }

    if (!pilot?.ok || !m7?.ok || !prepTValid || !teval) {
        violations.push('TEMPORAL_ENGINE_EVALUATION_FAILED');
    }

    // 4.2 D-7 hold & zero dated-event prediction prose enforcement
    const tevalDatedProblems = teval ? datedEventProblems(teval) : ['TEMPORAL_EVALUATION_MISSING'];
    const allLayersUnresolved = Boolean(
        teval
        && teval.layers.every((l) => l.resolution !== 'RESOLVED' && l.resolvedBranch == null)
    );
    const luuNienStrictlyUnresolved = Boolean(
        teval
        && teval.layers.find((l) => l.layerId === 'LUU_NIEN')?.resolution === 'UNRESOLVED'
        && (teval.layers.find((l) => l.layerId === 'LUU_NIEN')?.candidates?.length ?? -1) === 0
    );
    const annualTuHoaBlocked = Boolean(
        teval
        && teval.transformations.find((t) => t.transformationId === 'ANNUAL_TU_HOA')?.resolution === 'UNRESOLVED'
        && (teval.transformations.find((t) => t.transformationId === 'ANNUAL_TU_HOA')?.mutagens?.length ?? -1) === 0
    );
    const zeroTemporalProse = Boolean(
        teval
        && Array.isArray(teval.prose?.items)
        && teval.prose.items.length === 0
        && teval.prose?.eventDating === 'NO_EXACT_EVENT_DATES'
        && teval.presentation?.claimKind === 'PERIOD_POSITION_NOT_EVENT'
        && teval.presentation?.datedEvents === 'FORBIDDEN'
        && teval.publicRelease === 'WITHHELD'
        && teval.interpretation === null
        && pilot?.publication === 'WITHHELD'
        && pilot?.interpretationAllowed === false
        && pilot?.claimKind === 'PERIOD_POSITION_NOT_EVENT'
        && pilot?.datedEvents === 'FORBIDDEN'
        && m7?.datedEvents === 'FORBIDDEN'
        && m7?.exactTimestampPrediction === 'FORBIDDEN'
        && m7?.fatalisticCertainty === 'FORBIDDEN'
        && m7?.numericalScoring === 'FORBIDDEN'
    );

    if (tevalDatedProblems.length > 0) violations.push(`DATED_EVENT_PROBLEMS:${tevalDatedProblems.join(',')}`);
    if (!allLayersUnresolved) violations.push('D7_TEMPORAL_LAYER_PREMATURELY_RESOLVED');
    if (!luuNienStrictlyUnresolved) violations.push('LUU_NIEN_NOT_STRICTLY_UNRESOLVED');
    if (!annualTuHoaBlocked) violations.push('ANNUAL_TU_HOA_NOT_BLOCKED');
    if (!zeroTemporalProse) violations.push('TEMPORAL_PROSE_OR_HOLD_BREACH');

    // 4.3 Genuine Gap Detection #A: D-7 authority key drift inside Anti 1 shared runtime releasedSynthesisSections.js
    const temporalBoundaryKey = syn.temporalBoundary?.d7AuthorityKey ?? null;
    const temporalReadinessKey = syn.wholeChart?.temporalReadiness?.luuThaiTuePointer?.decision ?? null;
    const domainD7Key = syn.wholeChart?.domain?.d7?.decision ?? null;
    const canonicalD7Key = DK.D7_LN1;
    const privateBridgeD7MirrorOk = Boolean(
        bridge?.d7AuthorityKey === canonicalD7Key
        && bridge?.d7Adopted === false
        && bridge?.d7CanonicalMirror?.d7AuthorityKey === canonicalD7Key
        && bridge?.d7CanonicalMirror?.d7Adopted === false
        && bridge?.linkageDimensions?.unknownPropagation?.d7AuthorityKey === canonicalD7Key
        && bridge?.linkageDimensions?.unknownPropagation?.d7Adopted === false
    );
    if (!privateBridgeD7MirrorOk) {
        violations.push('PRIVATE_D7_CANONICAL_MIRROR_BREACH');
    }
    if (temporalBoundaryKey !== canonicalD7Key) {
        gaps.push({
            gapCode: KNOWN_M6M7_GAP_CODES.D7_AUTHORITY_KEY_DRIFT,
            ownerScope: 'ANTI1_SHARED_RUNTIME',
            privateLayerRemediated: privateBridgeD7MirrorOk,
            severity: 'MEDIUM',
            domain: 'M6_M7_AUTHORITY_CONTRACT',
            summary: 'Shared runtime releasedSynthesis.temporalBoundary checks MDC-D7/1#D7 instead of canonical DK.D7_LN1 (MDC-D7/1#D7-LN1) used by d7Temporal.js, wholeChart.domain.d7, wholeChart.temporalReadiness, and private m6EvidenceBridge (awaiting Anti 1 handoff patch).',
            evidence: {
                ownerScope: 'ANTI1_SHARED_RUNTIME',
                privateLayerRemediated: privateBridgeD7MirrorOk,
                bridgeCanonicalD7Key: bridge?.d7AuthorityKey ?? null,
                bridgeD7Adopted: bridge?.d7Adopted ?? null,
                temporalBoundaryKey,
                temporalReadinessKey,
                domainD7Key,
                canonicalD7Key,
            },
        });
    }

    // 4.4 Cross-engine position parity & Wave 14 verification of temporalPilot projection fields
    const dvLayer = teval?.layers.find((l) => l.layerId === 'DAI_VAN') ?? null;
    const tvLayer = teval?.layers.find((l) => l.layerId === 'TIEU_VAN') ?? null;
    const lttLayer = teval?.layers.find((l) => l.layerId === 'LUU_THAI_TUE') ?? null;

    const dv1Teval = dvLayer?.candidates.find((c) => c.sourceProfileId === 'P7-C-CLASSICAL') ?? null;
    const dv4Teval = dvLayer?.candidates.find((c) => c.sourceProfileId === 'P7-C-IZTRO') ?? null;
    const tvTeval = tvLayer?.candidates[0] ?? null;
    const lttTeval = lttLayer?.candidates[0] ?? null;

    const dv1Pilot = pilot?.daiVanPointer?.namedCandidates?.DV_1_CLASSICAL_QUANSHU ?? null;
    const dv4Pilot = pilot?.daiVanPointer?.namedCandidates?.DV_4_MODERN_IZTRO ?? null;

    // Derive verified branches from capabilityAtEvaluatedAge vs temporalEvaluation physicalBranch (TY_ZERO -> 1..12)
    const dv1CapBranchId = branchIdFromName(dv1Pilot?.capabilityAtEvaluatedAge?.branch);
    const dv1TevalBranchId = dv1Teval?.physicalBranch ? dv1Teval.physicalBranch.index + 1 : null;
    const dv4CapBranchId = branchIdFromName(dv4Pilot?.capabilityAtEvaluatedAge?.branch);
    const dv4TevalBranchId = dv4Teval?.physicalBranch ? dv4Teval.physicalBranch.index + 1 : null;
    const tvPilotBranchId = pilot?.luuNienPointer?.tv3BranchId ?? null;
    const tvTevalBranchId = tvTeval?.physicalBranch ? tvTeval.physicalBranch.index + 1 : null;
    const lttPilotBranchId = pilot?.luuNienPointer?.ln1BranchId ?? null;
    const lttTevalBranchId = lttTeval?.physicalBranch ? lttTeval.physicalBranch.index + 1 : null;

    const dv1CapabilityMatchesTeval = dv1CapBranchId === dv1TevalBranchId;
    const dv4CapabilityMatchesTeval = dv4CapBranchId === dv4TevalBranchId;
    const tieuVanMatchesTeval = tvPilotBranchId === tvTevalBranchId;
    const luuThaiTueMatchesTeval = lttPilotBranchId === lttTevalBranchId;

    if (!dv1CapabilityMatchesTeval) violations.push('DAI_VAN_CLASSICAL_CROSS_ENGINE_MISMATCH');
    if (!dv4CapabilityMatchesTeval) violations.push('DAI_VAN_MODERN_CROSS_ENGINE_MISMATCH');
    if (!tieuVanMatchesTeval) violations.push('TIEU_VAN_CROSS_ENGINE_MISMATCH');
    if (!luuThaiTueMatchesTeval) violations.push('LUU_THAI_TUE_CROSS_ENGINE_MISMATCH');

    // Inspect temporalPilot projection parity (remediated in Wave 14)
    const pilotSummaryCandidates = (pilot?.luuNienPointer?.b3TemporalEvaluation?.layers ?? [])
        .flatMap((l) => (l.candidates ?? []).map((c) => ({
            layerId: l.layerId,
            sourceProfileId: c.sourceProfileId,
            hasPhysicalBranch: Boolean(c.physicalBranch),
            pilotNatalFunctionAtBranch: c.natalFunctionAtBranch ?? null,
            pilotNatalFunctionMapping: c.natalFunctionMapping ?? null,
        })));
    const droppedNatalFunctionCount = pilotSummaryCandidates.filter(
        (c) => c.hasPhysicalBranch && (c.pilotNatalFunctionAtBranch === null || c.pilotNatalFunctionMapping === null)
    ).length;
    const dv1SelectedBranchIdDropped = Boolean(
        (dv1Pilot?.classicalMajorPeriodResult?.selectedBranchId ?? null) !== dv1CapBranchId
    );
    const dv4SelectedBranchIdDropped = Boolean(
        (dv4Pilot?.modernMajorPeriodResult?.selectedBranchId ?? null) !== dv4CapBranchId
    );
    const dv4StartEndAgesDropped = Boolean(
        dv4CapBranchId !== null
        && (
            !Number.isSafeInteger(dv4Pilot?.modernMajorPeriodResult?.startAge)
            || !Number.isSafeInteger(dv4Pilot?.modernMajorPeriodResult?.endAge)
        )
    );

    if (dv1SelectedBranchIdDropped || dv4SelectedBranchIdDropped || dv4StartEndAgesDropped || droppedNatalFunctionCount > 0) {
        gaps.push({
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_PILOT_PROJECTION_DROPS,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            privateLayerRemediated: false,
            severity: 'MEDIUM',
            domain: 'M7_TEMPORAL_PROJECTION',
            summary: 'temporalPilot drops selectedBranchId/startAge/endAge on Dai Van direct result wrappers or drops natalFunctionMapping inside b3TemporalEvaluation summary.',
            evidence: {
                dv1SelectedBranchIdDropped,
                dv4SelectedBranchIdDropped,
                dv4StartEndAgesDropped,
                droppedNatalFunctionCandidateCount: droppedNatalFunctionCount,
            },
        });
    }

    // Check leap-month status vocabulary normalization between temporalPilot and temporalEvaluation
    const isLeapDays1To14 = Boolean(chart.lunar?.isLeapMonth && chart.lunar?.lunarDay < 15);
    const pilotDv1CanonicalStatus = dv1Pilot?.classicalMajorPeriodResult?.canonicalCalculationStatus ?? null;
    const vocabBridge = pilot?.natalAnchor?.calendarBoundaryCertainty?.leapMonthDay15Sensitivity?.calendarUncertaintyVocabularyBridge ?? null;
    const vocabularyBridgeVerified = Boolean(
        vocabBridge
        && vocabBridge.pilotToEvaluationEquivalence === 'BLOCKED <-> UNSUPPORTED_CONVENTION'
        && vocabBridge.conventionResolvedSilently === false
        && vocabBridge.statusMappings?.LEAP_MONTH_NATAL_CONVENTION_CONFLICT?.pilotDirectStatus === 'BLOCKED'
        && vocabBridge.statusMappings?.LEAP_MONTH_NATAL_CONVENTION_CONFLICT?.canonicalCalculationStatus === 'UNSUPPORTED_CONVENTION'
    );
    if (
        isLeapDays1To14
        && (
            pilotDv1CanonicalStatus !== dv1Teval?.calculationStatus
            || !vocabularyBridgeVerified
            || dv1Pilot?.classicalMajorPeriodResult?.status !== 'BLOCKED'
            || dv1Pilot?.classicalMajorPeriodResult?.selectedBranchId !== null
        )
    ) {
        gaps.push({
            gapCode: KNOWN_M6M7_GAP_CODES.TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT,
            ownerScope: 'PRIVATE_INTEGRATION_HUB',
            privateLayerRemediated: false,
            severity: 'LOW',
            domain: 'M7_TEMPORAL_UNCERTAINTY',
            summary: 'Natal leap-month days 1..14 classical Dai Van status lacks normalized canonicalCalculationStatus or calendarUncertaintyVocabularyBridge.',
            evidence: {
                natalLunarMonth: chart.lunar.lunarMonth,
                natalLunarDay: chart.lunar.lunarDay,
                natalIsLeapMonth: true,
                pilotDv1Status: dv1Pilot?.classicalMajorPeriodResult?.status ?? null,
                pilotDv1CanonicalStatus,
                tevalDv1Status: dv1Teval?.calculationStatus ?? null,
                vocabularyBridgeVerified,
            },
        });
    }

    // 4.5 Enriched & Verified Temporal Position Boundary Summary (strictly structural, WITHHELD, zero prose)
    const palaceFnAtBranch = (branchId) => (
        branchId !== null ? (chart.palaces.find((p) => p.branchId === branchId)?.functionId ?? null) : null
    );
    const verifiedPositions = {
        daiVanClassicalDv1: {
            conventionId: 'DAI_VAN_CLASSICAL_QUANSHU',
            adoption: dv1Teval?.profileAdoption ?? 'NOT_ADOPTED',
            resolution: dvLayer?.resolution ?? 'UNRESOLVED',
            branchId: dv1TevalBranchId,
            branchName: dv1TevalBranchId ? DIA_CHI[dv1TevalBranchId] : null,
            natalFunctionId: dv1Teval?.natalFunctionMapping?.functionId ?? palaceFnAtBranch(dv1TevalBranchId),
            startAge: dv1Pilot?.classicalMajorPeriodResult?.startAge ?? null,
            endAge: dv1Pilot?.classicalMajorPeriodResult?.endAge ?? null,
        },
        daiVanModernDv4: {
            conventionId: 'DAI_VAN_MODERN_IZTRO',
            adoption: dv4Teval?.profileAdoption ?? 'NOT_ADOPTED',
            resolution: dvLayer?.resolution ?? 'UNRESOLVED',
            branchId: dv4TevalBranchId,
            branchName: dv4TevalBranchId ? DIA_CHI[dv4TevalBranchId] : null,
            natalFunctionId: dv4Teval?.natalFunctionMapping?.functionId ?? palaceFnAtBranch(dv4TevalBranchId),
            startAge: dv4Pilot?.modernMajorPeriodResult?.startAge ?? null,
            endAge: dv4Pilot?.modernMajorPeriodResult?.endAge ?? null,
            decadeStem: dv4Pilot?.capabilityAtEvaluatedAge?.decadeStem ?? null,
        },
        tieuVanModernTv3: {
            conventionId: 'TIEU_VAN_MODERN_IZTRO',
            adoption: tvTeval?.profileAdoption ?? 'NOT_ADOPTED',
            resolution: tvLayer?.resolution ?? 'UNRESOLVED',
            branchId: tvTevalBranchId,
            branchName: tvTevalBranchId ? DIA_CHI[tvTevalBranchId] : null,
            natalFunctionId: tvTeval?.natalFunctionMapping?.functionId ?? palaceFnAtBranch(tvTevalBranchId),
            classicalAlternativeStatus: 'BLOCKED',
        },
        luuThaiTueLn1: {
            conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
            decisionKey: DK.D7_LN1,
            adoption: lttTeval?.profileAdoption ?? 'NOT_ADOPTED',
            resolution: lttLayer?.resolution ?? 'UNRESOLVED',
            branchId: lttTevalBranchId,
            branchName: lttTevalBranchId ? DIA_CHI[lttTevalBranchId] : null,
            natalFunctionId: lttTeval?.natalFunctionMapping?.functionId ?? palaceFnAtBranch(lttTevalBranchId),
            viewingLunarYear: teval?.view?.viewingLunarYear ?? null,
            viewingYearStem: teval?.view?.yearStem ?? null,
            viewingYearBranch: teval?.view?.yearBranch ?? null,
        },
        luuNienGeneric: {
            conventionId: 'LUU_NIEN_GENERIC_PALACE',
            adoption: 'BLOCKED',
            resolution: 'UNRESOLVED',
            branchId: null,
            natalFunctionId: null,
        },
    };

    const calendarUncertaintyDisclosures = {
        natalCalendarCertainty: pilot?.natalAnchor?.calendarBoundaryCertainty?.natalCalendarCertainty ?? null,
        viewCalendarCertainty: pilot?.natalAnchor?.calendarBoundaryCertainty?.viewCalendarCertainty ?? null,
        natalIsLeapMonth: Boolean(chart.lunar?.isLeapMonth),
        natalInDays1To14LeapWindow: isLeapDays1To14,
        natalYearIs1984UtcSensitive: birth.year === 1984,
        dauQuanBoundaryLockStatus: D7_DAU_QUAN_BOUNDARY_LOCK.status,
        d7Contract: D7_CONTRACT,
        d7BoundaryStatus: D7_WAVE2_BOUNDARY_LOCKS.status,
        tevalSignals: (teval?.signals ?? []).map((s) => ({
            kind: s.kind,
            disposition: s.disposition,
            resolution: s.resolution ?? null,
        })),
        daiVanStartAgeDivergesAtAge: Boolean(
            pilot?.daiVanPointer?.namedCandidates?.START_AGE_CUC_MINUS_1_ALTERNATIVE?.divergesAtEvaluatedAge
        ),
        pilotDv1CanonicalStatus,
        vocabularyBridgeVerified,
        privateBridgeD7MirrorOk,
        evaluatedNominalAge: pilot?.daiVanPointer?.evaluatedNominalAge ?? null,
    };

    return {
        ok: violations.length === 0,
        enginesCompared: {
            temporalPilotVersion: TEMPORAL_PILOT_VERSION,
            temporalEvaluationVersion: TEMPORAL_EVALUATION_VERSION,
        },
        viewDate,
        d7HoldAndPresentation: {
            d7HoldEnforced: allLayersUnresolved && luuNienStrictlyUnresolved && annualTuHoaBlocked,
            zeroTemporalProse,
            datedEventProblemsCount: tevalDatedProblems.length,
            claimKind: 'PERIOD_POSITION_NOT_EVENT',
            datedEvents: 'FORBIDDEN',
            noticeCode: 'POSITIONS_ARE_NOT_LIFE_EVENTS',
        },
        crossEngineParity: {
            dv1CapabilityMatchesTeval,
            dv4CapabilityMatchesTeval,
            tieuVanMatchesTeval,
            luuThaiTueMatchesTeval,
            pilotProjectionsComplete: !dv1SelectedBranchIdDropped
                && !dv4SelectedBranchIdDropped
                && !dv4StartEndAgesDropped
                && droppedNatalFunctionCount === 0,
            allCorePositionsAligned: dv1CapabilityMatchesTeval && dv4CapabilityMatchesTeval && tieuVanMatchesTeval && luuThaiTueMatchesTeval,
        },
        verifiedPositions,
        calendarUncertaintyDisclosures,
        gaps,
        violations,
    };
}

// ---- Public (Private-Module) API ----

/**
 * Deterministic, strictly PRIVATE & WITHHELD M6/M7 consistency auditor over one real ENGINE_CAST chart.
 * Reads releasedSynthesis, m6EvidenceBridge, wholeChartPipeline, temporalPilot, and temporalEvaluation without
 * mutating any public route or relaxing D-2/D-4/D-5/D-7 holds.
 */
export function auditM6M7ConsistencyOnChart(birthInput, options = undefined) {
    if (birthInput === null || typeof birthInput !== 'object' || Array.isArray(birthInput) || hasHostileDescriptors(birthInput)) {
        return refusedAuditReport('INVALID_CHART_INPUT');
    }
    const inputSpoofs = [...detectSpoofKeys(birthInput)].sort();
    if (inputSpoofs.length > 0) {
        return refusedAuditReport('AUTHORITY_SPOOFING_FORBIDDEN', { spoofedFlags: inputSpoofs });
    }
    const parsed = validateChartInput(birthInput);
    if (!parsed.ok) {
        return refusedAuditReport('INVALID_CHART_INPUT');
    }
    const extracted = extractAuditOptions(options);
    if (!extracted.ok) {
        return refusedAuditReport(extracted.reasonCode, { spoofedFlags: extracted.spoofedFlags });
    }

    const { day, month, year, hour, gender } = parsed.value;
    const birth = { day, month, year, hour, gender };
    const conversion = convertB3(birth);
    if (!conversion.ok || conversion.calendar.certainty !== 'COMPUTED') {
        return refusedAuditReport('NOT_EVALUABLE_CALENDAR');
    }
    const castRes = normalizedChartCastOf({ ...birth, name: '' });
    const chart = castRes?.chart;
    if (!chart?.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return refusedAuditReport('NOT_EVALUABLE_CHART');
    }

    const syn = buildReleasedChartSynthesis(chart, {
        v3Runtime: extracted.v3Runtime,
        supportingRuntime: extracted.supportingRuntime,
        formationEvaluator: extracted.formationEvaluator,
    });
    if (!syn?.ok) {
        return refusedAuditReport(syn?.code ?? 'SYNTHESIS_FAILED');
    }

    const bridge = buildM6EvidenceBridgeSync(birth, {
        v3Runtime: extracted.v3Runtime,
        supportingRuntime: extracted.supportingRuntime,
        formationEvaluator: extracted.formationEvaluator,
        releasedSynthesis: syn,
        ...(extracted.schoolProfileId ? { schoolProfileId: extracted.schoolProfileId } : {}),
    });
    if (!bridge?.ok) {
        return refusedAuditReport(bridge?.reasonCode ?? 'BRIDGE_FAILED');
    }

    const pipeline = extracted.includeWholeChartPipeline
        ? evaluateWholeChartPipeline(chart, {
            ...(extracted.schoolProfileId ? { schoolProfileId: extracted.schoolProfileId } : {}),
            v3Runtime: extracted.v3Runtime,
        })
        : null;

    const structuralLinkageAudit = auditStructuralLinkage(chart, birth, syn, bridge, extracted.v3Runtime);
    const countervailingAudit = auditCountervailingAndPolarity(syn, bridge, pipeline);
    const crossSchoolAndAuthorityAudit = auditCrossSchoolAndAuthorityBoundaries(chart, syn, bridge, pipeline, extracted.v3Runtime);
    const temporalBoundaryAudit = auditTemporalBoundariesAndUncertainty(
        chart,
        birth,
        syn,
        bridge,
        extracted.viewDate,
        extracted.nominalAge,
    );

    const detectedGaps = [
        ...countervailingAudit.gaps,
        ...crossSchoolAndAuthorityAudit.gaps,
        ...temporalBoundaryAudit.gaps,
    ];
    const privateGaps = detectedGaps.filter((g) => g.ownerScope !== 'ANTI1_SHARED_RUNTIME');
    const anti1SharedRuntimeGaps = detectedGaps.filter((g) => g.ownerScope === 'ANTI1_SHARED_RUNTIME');
    const invariantViolations = [
        ...structuralLinkageAudit.violations,
        ...countervailingAudit.violations,
        ...crossSchoolAndAuthorityAudit.violations,
        ...temporalBoundaryAudit.violations,
    ];

    // Self-check our own output against datedEventProblems so no temporal event prose can ever be emitted
    const chartIdentity = {
        input: birth,
        viewDate: extracted.viewDate,
        chartDigest: chartDigest(chart),
        synthesisDigest: syn.synthesisDigest,
        bridgeDigest: bridge.bridgeDigest,
        releasedSynthesisSchema: RELEASED_SYNTHESIS_SCHEMA,
        m6BridgeSchema: M6_EVIDENCE_BRIDGE_VERSION,
        fourLayerPipelineSchema: FOUR_LAYER_PIPELINE_VERSION,
        lunar: {
            lunarDay: chart.lunar.lunarDay,
            lunarMonth: chart.lunar.lunarMonth,
            lunarYear: chart.lunar.lunarYear,
            canName: chart.lunar.canName,
            chiName: chart.lunar.chiName,
            isLeapMonth: Boolean(chart.lunar.isLeapMonth),
        },
    };

    const draft = {
        ok: invariantViolations.length === 0,
        status: invariantViolations.length === 0
            ? (detectedGaps.length > 0 ? 'AUDITED_WITH_GAPS_DOCUMENTED' : 'AUDITED_CLEAN')
            : 'INVARIANT_VIOLATION',
        reasonCode: invariantViolations.length === 0 ? null : invariantViolations[0],
        ...M6M7_AUDITOR_GOVERNANCE_LOCKS,
        spoofedFlags: [],
        chartIdentity,
        structuralLinkageAudit,
        countervailingAudit,
        crossSchoolAndAuthorityAudit,
        temporalBoundaryAudit,
        detectedGaps,
        detectedGapCodes: sortedUnique(detectedGaps.map((g) => g.gapCode)),
        privateGapCodes: sortedUnique(privateGaps.map((g) => g.gapCode)),
        anti1SharedRuntimeGapCodes: sortedUnique(anti1SharedRuntimeGaps.map((g) => g.gapCode)),
        invariantViolations,
    };

    const selfDatedProblems = datedEventProblems(draft);
    if (selfDatedProblems.length > 0) {
        return refusedAuditReport('DATED_EVENT_SELF_AUDIT_BREACH', {
            invariantViolations: selfDatedProblems,
        });
    }

    return deepFreeze({
        ...draft,
        auditDigest: sha256Canonical(draft),
    });
}

/**
 * Async parity check wrapper verifying buildReleasedSynthesis (async) equals buildReleasedChartSynthesis (sync)
 * and executing the full M6/M7 consistency audit.
 */
export async function auditM6M7ConsistencyOnChartAsync(birthInput, options = undefined) {
    const syncAudit = auditM6M7ConsistencyOnChart(birthInput, options);
    if (!syncAudit.ok) return syncAudit;
    const extracted = extractAuditOptions(options);
    const asyncSyn = await buildReleasedSynthesis(syncAudit.chartIdentity.input, {
        v3Runtime: extracted.v3Runtime,
        supportingRuntime: extracted.supportingRuntime,
        formationEvaluator: extracted.formationEvaluator,
    });
    const asyncParityOk = Boolean(
        asyncSyn?.ok
        && asyncSyn.synthesisDigest === syncAudit.chartIdentity.synthesisDigest
    );
    if (!asyncParityOk) {
        return refusedAuditReport('ASYNC_SYNC_SYNTHESIS_PARITY_MISMATCH', {
            invariantViolations: ['ASYNC_SYNC_SYNTHESIS_PARITY_MISMATCH'],
        });
    }
    return syncAudit;
}

/**
 * Runs the M6/M7 consistency auditor across a cohort of real ENGINE_CAST charts (defaults to DEFAULT_WAVE12_AUDIT_COHORT).
 */
export function auditM6M7CohortConsistency(cohort = DEFAULT_WAVE12_AUDIT_COHORT, options = undefined) {
    if (!Array.isArray(cohort) || cohort.length === 0 || types.isProxy(cohort)) {
        return refusedAuditReport('INVALID_COHORT');
    }
    if (options !== undefined) {
        const checkOpt = extractAuditOptions(options);
        if (!checkOpt.ok) {
            return refusedAuditReport(checkOpt.reasonCode, { spoofedFlags: checkOpt.spoofedFlags });
        }
    }

    const cases = [];
    const gapFrequency = {};
    const privateGapFrequency = {};
    const anti1SharedRuntimeGapFrequency = {};
    const allServedUnitIds = new Set();
    const allServedPalaces = new Set();
    let totalInvariantViolations = 0;

    for (let i = 0; i < cohort.length; i += 1) {
        const entry = cohort[i];
        if (!entry || typeof entry !== 'object' || hasHostileDescriptors(entry) || !entry.input) {
            return refusedAuditReport('INVALID_COHORT_ENTRY');
        }
        const caseOptions = {
            ...(options ?? {}),
            ...(entry.viewDate ? { viewDate: entry.viewDate } : {}),
            ...(entry.nominalAge !== undefined ? { nominalAge: entry.nominalAge } : {}),
        };
        const audit = auditM6M7ConsistencyOnChart(entry.input, caseOptions);
        if (!audit.ok) {
            totalInvariantViolations += Math.max(1, audit.invariantViolations.length);
        }
        for (const code of audit.detectedGapCodes ?? []) {
            gapFrequency[code] = (gapFrequency[code] ?? 0) + 1;
        }
        for (const code of audit.privateGapCodes ?? []) {
            privateGapFrequency[code] = (privateGapFrequency[code] ?? 0) + 1;
        }
        for (const code of audit.anti1SharedRuntimeGapCodes ?? []) {
            anti1SharedRuntimeGapFrequency[code] = (anti1SharedRuntimeGapFrequency[code] ?? 0) + 1;
        }
        for (const u of audit.structuralLinkageAudit?.runtimeGrounding?.units ?? []) {
            allServedUnitIds.add(u.unitId);
            allServedPalaces.add(u.palaceId);
        }
        cases.push({
            caseId: typeof entry.caseId === 'string' ? entry.caseId : `CASE_${i + 1}`,
            label: typeof entry.label === 'string' ? entry.label : null,
            ok: audit.ok,
            status: audit.status,
            auditDigest: audit.auditDigest,
            chartDigest: audit.chartIdentity?.chartDigest ?? null,
            synthesisDigest: audit.chartIdentity?.synthesisDigest ?? null,
            bridgeDigest: audit.chartIdentity?.bridgeDigest ?? null,
            input: audit.chartIdentity?.input ?? null,
            viewDate: audit.chartIdentity?.viewDate ?? null,
            servedUnitCount: audit.structuralLinkageAudit?.runtimeGrounding?.servedUnitCount ?? 0,
            polarityCounts: audit.countervailingAudit?.polarityCounts ?? null,
            adversePreserved: Boolean(audit.countervailingAudit?.adversePreservation?.allAdverseUnitsPreserved),
            palaceCountervailingGroupCount: audit.countervailingAudit?.countervailingCoverage?.palaceLevelGroupCount ?? 0,
            chartWideCountervailingPairCount: audit.countervailingAudit?.countervailingCoverage?.chartWideCountervailing?.countervailingPairs?.length ?? 0,
            d2HoldPreserved: Boolean(audit.crossSchoolAndAuthorityAudit?.holds?.d2HoldPreserved),
            d4HoldPreserved: Boolean(audit.crossSchoolAndAuthorityAudit?.holds?.d4HoldPreserved),
            d5HoldPreserved: Boolean(audit.crossSchoolAndAuthorityAudit?.holds?.d5HoldPreserved),
            d7HoldEnforced: Boolean(audit.temporalBoundaryAudit?.d7HoldAndPresentation?.d7HoldEnforced),
            datedEventProblemsCount: audit.temporalBoundaryAudit?.d7HoldAndPresentation?.datedEventProblemsCount ?? -1,
            allTemporalPositionsAligned: Boolean(audit.temporalBoundaryAudit?.crossEngineParity?.allCorePositionsAligned),
            verifiedPositions: audit.temporalBoundaryAudit?.verifiedPositions ?? null,
            detectedGapCodes: audit.detectedGapCodes ?? [],
            privateGapCodes: audit.privateGapCodes ?? [],
            anti1SharedRuntimeGapCodes: audit.anti1SharedRuntimeGapCodes ?? [],
            detectedGaps: audit.detectedGaps ?? [],
            invariantViolations: audit.invariantViolations ?? [],
        });
    }

    const distinctPrivateGapCodesFound = Object.keys(privateGapFrequency).sort();
    const distinctAnti1SharedRuntimeGapCodesFound = Object.keys(anti1SharedRuntimeGapFrequency).sort();

    const summary = {
        cohortSize: cases.length,
        allInvariantsPassed: totalInvariantViolations === 0 && cases.every((c) => c.ok),
        totalInvariantViolations,
        distinctServedUnitCount: allServedUnitIds.size,
        distinctServedPalaceCount: allServedPalaces.size,
        allAdverseUnitsPreserved: cases.every((c) => c.adversePreserved),
        allHoldsPreserved: cases.every((c) => c.d2HoldPreserved && c.d4HoldPreserved && c.d5HoldPreserved && c.d7HoldEnforced),
        zeroDatedEventProblems: cases.every((c) => c.datedEventProblemsCount === 0),
        allTemporalPositionsAligned: cases.every((c) => c.allTemporalPositionsAligned),
        privateGapCount: distinctPrivateGapCodesFound.length,
        anti1SharedRuntimeGapCount: distinctAnti1SharedRuntimeGapCodesFound.length,
        distinctPrivateGapCodesFound,
        distinctAnti1SharedRuntimeGapCodesFound,
        remediatedPrivateGapCodes: [...REMEDIATED_PRIVATE_GAP_CODES],
        gapFrequency: canonicalSort(gapFrequency),
        distinctGapCodesFound: Object.keys(gapFrequency).sort(),
    };

    const reportBase = {
        ok: summary.allInvariantsPassed,
        status: summary.allInvariantsPassed ? 'COHORT_AUDITED_VERIFIED' : 'COHORT_INVARIANT_FAILURE',
        ...M6M7_AUDITOR_GOVERNANCE_LOCKS,
        summary,
        cases,
    };

    return deepFreeze({
        ...reportBase,
        cohortAuditDigest: sha256Canonical(reportBase),
    });
}

/**
 * Pure leak-guard scanner verifying that a public HTTP response payload contains ZERO private M6/M7,
 * experimental structural, formation prose, temporal pointer, or numeric-scoring leaks.
 */
export function auditPublicPayloadForPrivateLeaks(payload, routeLabel = 'unknown') {
    const leakedKeys = [];
    const leakedPatterns = [];
    const forbiddenKeySet = new Set(FORBIDDEN_PUBLIC_LEAK_KEYS);

    const walk = (node, path, depth) => {
        if (node === null || node === undefined || depth > 16) return;
        if (typeof node === 'string') {
            for (let i = 0; i < FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS.length; i += 1) {
                const rx = FORBIDDEN_PUBLIC_LEAK_SCHEMA_PATTERNS[i];
                if (rx.test(node)) {
                    leakedPatterns.push({ path, pattern: rx.source });
                }
            }
            return;
        }
        if (typeof node !== 'object') return;
        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${path}[${i}]`, depth + 1);
            }
            return;
        }
        const keys = Object.keys(node);
        for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (forbiddenKeySet.has(key)) {
                leakedKeys.push({ path: `${path}.${key}`, key });
            }
            walk(node[key], `${path}.${key}`, depth + 1);
        }
    };

    walk(payload, '$', 0);

    return deepFreeze({
        ok: leakedKeys.length === 0 && leakedPatterns.length === 0,
        route: routeLabel,
        leakedKeyCount: leakedKeys.length,
        leakedPatternCount: leakedPatterns.length,
        leakedKeys,
        leakedPatterns,
    });
}
