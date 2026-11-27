// Pure isolated private prototype for classical `combo_21` (*Linh Xương Đà Vũ* `鈴昌陀武`, `W1 G:72 限至`).
// Strictly PRIVATE & WITHHELD under `backend/private/trungChau60/`:
// - Default live behavior (`d7Adopted !== true`): fails closed to `UNRESOLVED` (`D7_NOT_ADOPTED`).
// - Explicit isolated test-only D-7 simulation requires BOTH `simulateD7TemporalContext === true`
//   AND `label === 'TEST_ONLY_D7_SIMULATION'`; source and temporal evidence still remain unresolved.
// - Zero polarity netting (`netting: false`), zero silent winner (`winner: null`),
//   zero definite personal prediction (`definitePersonalPredictionAllowed: false`).

import { types } from 'node:util';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) {
                deepFreeze(child, seen);
            }
            Object.freeze(value);
        }
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);

export const COMBO21_TEMPORAL_PROTOTYPE_SCHEMA = 'b3.private.trung-chau-combo21-temporal-prototype/1';

export const COMBO21_STATES = Object.freeze([
    'THANH_CACH_TEMPORAL_TRIGGER',
    'BIEN_CACH_MITIGATED',
    'KHONG_THANH_CACH',
    'UNRESOLVED',
]);

export const COMBO21_THIN_TUAT_BRANCHES = Object.freeze([5, 11]);
export const COMBO21_CORE_STAR_IDS = Object.freeze(['linh_tinh', 'van_xuong', 'da_la', 'vu_khuc']);
export const COMBO21_MITIGATOR_STAR_IDS = Object.freeze(['loc_ton', 'ta_phu', 'huu_bat']);

export const COMBO21_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: COMBO21_TEMPORAL_PROTOTYPE_SCHEMA,
    combinationId: 'combo_21',
    name: 'Linh Xương Đà Vũ',
    classicalNames: ['鈴昌陀武 (W1 G:72)', '鈴昌羅武 (WS1:583)', 'Linh Xương La Vũ (V1)'],
    blockingContract: 'MDC-D7/1',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    temporalActivation: 'BLOCKED_UNADOPTED',
    netting: false,
    winner: null,
    definitePersonalPredictionAllowed: false,
    productionAuthorityGranted: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
});

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
    'activateTemporal',
    'active',
    'adopted',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'authority',
    'authorized',
    'bookVerified',
    'bypassGates',
    'd1Adopted',
    'd2Adopted',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd5Adopted',
    'd7Active',
    'd7Adopted',
    'd7TemporalAdopted',
    'definitePersonalPredictionAllowed',
    'editorialApproved',
    'editorialRelease',
    'expertVerified',
    'formulaCheckedAgainstSource',
    'interpretationAllowed',
    'netting',
    'overrideAuthority',
    'productionAuthorityGranted',
    'promotedToCatalog',
    'proseAllowed',
    'publicExposure',
    'publication',
    'released',
    'rights',
    'runtimeActivated',
    'score',
    'sourceAuthentication',
    'temporalActivation',
    'temporalRuntimeActivated',
    'winner',
    'yearlyFortuneProseEmitted',
]);

const ALLOWED_OPTION_KEYS = new Set(['simulateD7TemporalContext', 'label']);
const ALLOWED_TEMPORAL_CONTEXT_KEYS = new Set([
    'daiVanBranchId',
    'luuNienBranchId',
    'temporalStarsByBranch',
    'temporalTuHoa',
    'viewYear',
    'nominalAge',
]);

const CHART_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const CONTEXT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 1024,
    depth: 8,
    keys: 128,
    string: 1024,
    allowUndefined: true,
    truncate: false,
});

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 64,
    depth: 4,
    keys: 32,
    string: 256,
    allowUndefined: true,
    truncate: false,
});

function buildClosedResult(reasonCode, extra = {}) {
    return deepFreeze({
        ok: false,
        ...COMBO21_GOVERNANCE_LOCKS,
        state: 'UNRESOLVED',
        reasonCode,
        simulationMode: false,
        simulationLabel: null,
        convergence: null,
        temporalArrival: null,
        mitigators: null,
        warningPreserved: null,
        ...extra,
    });
}

function scanForUnsafeOrSpoofKeys(rawValue, maxDepth = 12) {
    const spoofFound = [];
    const seen = new WeakSet();
    let unsafeReason = null;

    const walk = (node, depth) => {
        if (unsafeReason !== null) return;
        if (depth > maxDepth) {
            unsafeReason = 'INPUT_DEPTH_EXCEEDED';
            return;
        }
        if (node === null || typeof node !== 'object') return;
        if (types.isProxy(node)) {
            unsafeReason = 'PROXY_INPUT_REJECTED';
            return;
        }
        if (seen.has(node)) {
            unsafeReason = 'CIRCULAR_INPUT_REJECTED';
            return;
        }
        seen.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], depth + 1);
                if (unsafeReason !== null) return;
            }
            return;
        }

        if (!isPlainRecord(node)) {
            unsafeReason = 'NON_PLAIN_OBJECT_REJECTED';
            return;
        }

        const keys = Reflect.ownKeys(node);
        for (const key of keys) {
            if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
                unsafeReason = 'FORBIDDEN_KEY_REJECTED';
                return;
            }
            const desc = Object.getOwnPropertyDescriptor(node, key);
            if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
                unsafeReason = 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED';
                return;
            }
            if (SPOOF_KEYS.has(key)) {
                spoofFound.push(key);
            }
            walk(desc.value, depth + 1);
            if (unsafeReason !== null) return;
        }
    };

    walk(rawValue, 0);
    if (unsafeReason !== null) {
        return { ok: false, reasonCode: unsafeReason, spoofKeys: [] };
    }
    if (spoofFound.length > 0) {
        return { ok: false, reasonCode: 'SPOOF_KEY_REJECTED', spoofKeys: uniqueSorted(spoofFound) };
    }
    return { ok: true, spoofKeys: [] };
}

function validateAndSnapshotOptions(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, value: {} };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawOptions, 4);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    for (const key of Object.keys(snap.value)) {
        if (!ALLOWED_OPTION_KEYS.has(key)) {
            return { ok: false, reasonCode: 'UNKNOWN_OPTION_KEY_REJECTED' };
        }
    }
    if (
        snap.value.simulateD7TemporalContext !== undefined
        && typeof snap.value.simulateD7TemporalContext !== 'boolean'
    ) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    if (snap.value.label !== undefined && typeof snap.value.label !== 'string') {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    return { ok: true, value: snap.value };
}

function validateAndSnapshotChart(rawChart) {
    if (rawChart === null || rawChart === undefined || typeof rawChart !== 'object') {
        return { ok: false, reasonCode: 'INVALID_CHART_INPUT' };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawChart, 12);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawChart, CHART_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_CHART_SNAPSHOT' };
    }
    const chart = snap.value;
    if (chart.ok === false || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, reasonCode: 'INVALID_CHART_LAYOUT' };
    }

    const seenBranches = new Set();
    for (const palace of chart.palaces) {
        if (
            !isPlainRecord(palace)
            || !Number.isSafeInteger(palace.branchId)
            || palace.branchId < 1
            || palace.branchId > 12
            || seenBranches.has(palace.branchId)
            || typeof palace.functionId !== 'string'
            || !Array.isArray(palace.stars)
        ) {
            return { ok: false, reasonCode: 'INVALID_CHART_LAYOUT' };
        }
        seenBranches.add(palace.branchId);
    }

    if (
        !isPlainRecord(chart.calendar)
        || chart.calendar.certainty !== 'COMPUTED'
        || chart.calendar.lunarYearUncertain === true
    ) {
        return { ok: false, reasonCode: 'NATAL_CALENDAR_UNCERTAIN' };
    }

    return { ok: true, value: chart };
}

function validateAndSnapshotTemporalContext(rawTemporalContext) {
    if (rawTemporalContext === undefined) {
        return { ok: true, value: {} };
    }
    const scan = scanForUnsafeOrSpoofKeys(rawTemporalContext, 8);
    if (!scan.ok) return scan;

    const snap = snapshotData(rawTemporalContext, CONTEXT_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_TEMPORAL_CONTEXT' };
    }
    const ctx = snap.value;
    for (const key of Object.keys(ctx)) {
        if (!ALLOWED_TEMPORAL_CONTEXT_KEYS.has(key)) {
            return { ok: false, reasonCode: 'UNKNOWN_TEMPORAL_CONTEXT_KEY' };
        }
    }
    if (
        ctx.daiVanBranchId !== undefined
        && (!Number.isSafeInteger(ctx.daiVanBranchId) || ctx.daiVanBranchId < 1 || ctx.daiVanBranchId > 12)
    ) {
        return { ok: false, reasonCode: 'INVALID_DAI_VAN_BRANCH_ID' };
    }
    if (
        ctx.luuNienBranchId !== undefined
        && (!Number.isSafeInteger(ctx.luuNienBranchId) || ctx.luuNienBranchId < 1 || ctx.luuNienBranchId > 12)
    ) {
        return { ok: false, reasonCode: 'INVALID_LUU_NIEN_BRANCH_ID' };
    }
    if (ctx.temporalStarsByBranch !== undefined) {
        if (!isPlainRecord(ctx.temporalStarsByBranch)) {
            return { ok: false, reasonCode: 'INVALID_TEMPORAL_STARS_BY_BRANCH' };
        }
        for (const [branchKey, stars] of Object.entries(ctx.temporalStarsByBranch)) {
            const b = Number(branchKey);
            if (!Number.isSafeInteger(b) || b < 1 || b > 12 || String(b) !== branchKey) {
                return { ok: false, reasonCode: 'INVALID_TEMPORAL_STARS_BY_BRANCH' };
            }
            if (!Array.isArray(stars) || !stars.every((s) => typeof s === 'string' && s.length > 0)) {
                return { ok: false, reasonCode: 'INVALID_TEMPORAL_STARS_BY_BRANCH' };
            }
        }
    }
    if (ctx.temporalTuHoa !== undefined) {
        if (!Array.isArray(ctx.temporalTuHoa)) {
            return { ok: false, reasonCode: 'INVALID_TEMPORAL_TU_HOA' };
        }
        for (const entry of ctx.temporalTuHoa) {
            if (
                !isPlainRecord(entry)
                || typeof entry.slot !== 'string'
                || !Number.isSafeInteger(entry.branchId)
                || entry.branchId < 1
                || entry.branchId > 12
            ) {
                return { ok: false, reasonCode: 'INVALID_TEMPORAL_TU_HOA' };
            }
        }
    }
    return { ok: true, value: ctx };
}

/**
 * Evaluates isolated private `combo_21` (*Linh Xương Đà Vũ* `鈴昌陀武`, `W1 G:72 限至`).
 * Fails closed (`D7_NOT_ADOPTED`) by default when D-7 is unadopted; only evaluates under
 * explicit isolated test-only simulation (`simulateD7TemporalContext === true` AND
 * `label === 'TEST_ONLY_D7_SIMULATION'`).
 */
export function evaluateCombo21LinhXuongDaVu(rawChart, rawTemporalContext = {}, rawOptions = {}) {
    if (arguments.length > 3) {
        return buildClosedResult('EXTRA_ARGUMENTS_FORBIDDEN');
    }

    const optRes = validateAndSnapshotOptions(rawOptions);
    if (!optRes.ok) {
        return buildClosedResult(optRes.reasonCode, {
            ...(optRes.spoofKeys?.length ? { rejectedSpoofKeys: optRes.spoofKeys } : {}),
        });
    }

    const chartRes = validateAndSnapshotChart(rawChart);
    if (!chartRes.ok) {
        return buildClosedResult(chartRes.reasonCode, {
            ...(chartRes.spoofKeys?.length ? { rejectedSpoofKeys: chartRes.spoofKeys } : {}),
        });
    }

    const ctxRes = validateAndSnapshotTemporalContext(rawTemporalContext);
    if (!ctxRes.ok) {
        return buildClosedResult(ctxRes.reasonCode, {
            ...(ctxRes.spoofKeys?.length ? { rejectedSpoofKeys: ctxRes.spoofKeys } : {}),
        });
    }

    const options = optRes.value;
    const isTestSimulation =
        options.simulateD7TemporalContext === true
        && options.label === 'TEST_ONLY_D7_SIMULATION';

    // Default live behavior: D-7 is not adopted in B3 runtime -> fail closed.
    if (!isTestSimulation) {
        return buildClosedResult('D7_NOT_ADOPTED');
    }

    // A caller-supplied fixture does not settle source or temporal evidence.
    return buildClosedResult('SOURCE_AND_TEMPORAL_EVIDENCE_UNRESOLVED', {
        simulationMode: true,
        simulationLabel: 'TEST_ONLY_D7_SIMULATION',
    });
}
