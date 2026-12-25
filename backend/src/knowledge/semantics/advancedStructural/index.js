// Unified Phase D & Phase G Shared Structural API Helper (`/api/advanced-structural` contract).
// Server-only `options.authority` seam defaults to the pinned published combined authority (`publishedAuthority.js`)
// when omitted, and strictly fails closed when explicitly passed null/forged/missing required Scope-005 keys.
// Never accepts client-forged pre-cast charts (`chart` / `input.palaces`): always casts server-side from raw birth input.
// Never reads authority or permission flags from untrusted request payloads. Zero V3 release mutation.

import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import { isPlainRecord, ownData, snapshotData } from '../plainSnapshot.js';
import { getCachedPublishedDomainAuthority, loadPublishedDomainAuthority } from '../domainContracts/publishedAuthority.js';
import { evaluateSharedTinhHe60 } from '../starSystems60/sharedTinhHeRuntime.js';
import { evaluateSharedTuHoaPhiTinh } from '../tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import {
    SHARED_TEMPORAL_DISPLAY_SCHEMA,
    evaluateSharedTemporalDisplay as evaluateSharedTemporalDisplayCore,
} from '../../../time/sharedTemporalDisplay.js';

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

export const ADVANCED_STRUCTURAL_SCHEMA = 'b3.shared.advanced-structural/1';
export const ADVANCED_STRUCTURAL_MAX_BYTES = 256 * 1024;

const ALLOWED_REQUEST_KEYS = new Set(['input', 'palaceId', 'tuHoaProfileId', 'schoolView', 'timing', 'layer']);
const ALLOWED_BIRTH_INPUT_KEYS = new Set(['day', 'month', 'year', 'hour', 'gender', 'name']);
const ALLOWED_OPTIONS_KEYS = new Set(['authority', 'reloadAuthority', 'palaceId', 'tuHoaProfileId', 'schoolView', 'timing', 'layer']);
const SPOOF_KEY_RX = /authority|adopted|approved|allow|bypass|override|grant|releas|verif|spoof|winner/i;

function resolveServerAuthority(options) {
    if (options && typeof options === 'object' && Object.hasOwn(options, 'authority')) {
        return options.authority;
    }
    if (options && typeof options === 'object' && options.reloadAuthority === true) {
        return loadPublishedDomainAuthority();
    }
    return getCachedPublishedDomainAuthority();
}

function castBirthInputServerSide(rawInput) {
    if (!isPlainRecord(rawInput)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'MISSING_BIRTH_INPUT' };
    }
    if (Object.hasOwn(rawInput, 'palaces') || Object.hasOwn(rawInput, 'chart') || Object.hasOwn(rawInput, 'normalizedChart')) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'BLOCKED_CLIENT_CHART_FORBIDDEN' };
    }
    for (const k of Object.keys(rawInput)) {
        if (!ALLOWED_BIRTH_INPUT_KEYS.has(k)) {
            return {
                ok: false,
                status: 'BLOCKED',
                reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_BIRTH_INPUT_KEY',
            };
        }
    }
    const { day, month, year, hour, gender } = rawInput;
    if (
        ![day, month, year, hour, gender].every(Number.isSafeInteger)
        || ![1, -1].includes(gender)
        || hour < 0
        || hour > 23
        || (rawInput.name !== undefined && (typeof rawInput.name !== 'string' || rawInput.name.length > 100))
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (isB3LunarYearUncertain({ day, month, year })) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const b3 = convertB3({ day, month, year });
    if (!b3.ok) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (b3.calendar?.certainty !== 'COMPUTED') {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    const ld = b3.lunar;
    const tv = calculateTuVi(
        ld.canIndex,
        ld.chiIndex,
        ld.lunarDay,
        ld.lunarMonth,
        hourBranchIndex(hour),
        gender,
        ld.isLeapMonth,
    );
    const normalized = normalizeChart({
        tuviInfo: tv,
        lunarInfo: ld,
        input: { name: '', day, month, year, hour, gender },
    });
    if (!normalized.ok) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED' };
    }
    return { ok: true, chart: normalized };
}

/**
 * Evaluates both Phase D (60 Tinh Hệ Two-Regime) and Phase G (Natal Tứ Hóa, Topology-Only Phi Tinh,
 * School-Isolated Lai Nhân Cung) for a cast chart or solar birth input.
 */
export function evaluateAdvancedStructural(rawChartOrBirth, options = {}) {
    if (!isPlainRecord(options)) {
        return deepFreeze({
            schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'INVALID_OPTIONS',
        });
    }
    for (const k of Object.keys(options)) {
        if (!ALLOWED_OPTIONS_KEYS.has(k)) {
            return deepFreeze({
                schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY',
            });
        }
    }

    const authority = resolveServerAuthority(options);
    const tinhHe60 = evaluateSharedTinhHe60(rawChartOrBirth, {
        authority,
        ...(options.palaceId !== undefined ? { palaceId: options.palaceId } : {}),
    });
    const tuHoaPhiTinh = evaluateSharedTuHoaPhiTinh(rawChartOrBirth, {
        authority,
        ...(options.timing !== undefined ? { timing: options.timing } : {}),
        ...(options.layer !== undefined ? { layer: options.layer } : {}),
        ...(options.tuHoaProfileId !== undefined ? { tuHoaProfileId: options.tuHoaProfileId } : {}),
        ...(options.schoolView !== undefined ? { schoolView: options.schoolView } : {}),
    });

    const ok = tinhHe60.ok === true && tuHoaPhiTinh.ok === true;
    const status = ok
        ? 'EVALUATED_ADVANCED_STRUCTURAL'
        : (!tinhHe60.ok ? tinhHe60.status : tuHoaPhiTinh.status);
    const reasonCode = ok
        ? null
        : (!tinhHe60.ok ? tinhHe60.reasonCode : tuHoaPhiTinh.reasonCode);

    const dto = {
        schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
        ok,
        status,
        reasonCode,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        scoring: 'NONE',
        netting: false,
        winner: null,
        phaseDTinhHe60: tinhHe60,
        phaseGTuHoaPhiTinh: tuHoaPhiTinh,
    };

    const bytes = Buffer.byteLength(JSON.stringify(dto));
    if (bytes > ADVANCED_STRUCTURAL_MAX_BYTES) {
        return deepFreeze({
            schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
            ok: false,
            status: 'BLOCKED',
            reasonCode: 'RESPONSE_LIMIT_EXCEEDED',
        });
    }
    return deepFreeze(dto);
}

/**
 * Pure request helper for `/api/advanced-structural` endpoints.
 * Rejects client-forged pre-cast charts fail-closed, validates raw birth `input`, casts strictly server-side,
 * rejects spoofed authority/permission keys, and injects only server-owned authority.
 */
export function handleAdvancedStructuralRequest(rawBody, serverOptions = {}) {
    if (serverOptions !== undefined && serverOptions !== null && !isPlainRecord(serverOptions)) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_SERVER_OPTIONS',
            },
        });
    }
    const safeServerOpts = serverOptions && typeof serverOptions === 'object' ? serverOptions : {};

    const snap = snapshotData(rawBody, {
        nodes: 256,
        depth: 6,
        keys: 16,
        string: 256,
        allowUndefined: false,
        truncate: false,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_REQUEST_BODY',
            },
        });
    }

    const reqObj = snap.value;
    if (Object.hasOwn(reqObj, 'chart') || Object.hasOwn(reqObj, 'normalizedChart') || Object.hasOwn(reqObj, 'palaces')) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'BLOCKED_CLIENT_CHART_FORBIDDEN',
            },
        });
    }

    for (const k of Object.keys(reqObj)) {
        if (!ALLOWED_REQUEST_KEYS.has(k)) {
            return deepFreeze({
                httpStatus: 400,
                body: {
                    schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_REQUEST_KEY',
                },
            });
        }
    }

    const castRes = castBirthInputServerSide(reqObj.input);
    if (!castRes.ok) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: ADVANCED_STRUCTURAL_SCHEMA,
                ok: false,
                status: castRes.status,
                reasonCode: castRes.reasonCode,
            },
        });
    }

    const evalOpts = {
        ...(Object.hasOwn(safeServerOpts, 'authority') ? { authority: safeServerOpts.authority } : {}),
        ...(safeServerOpts.reloadAuthority === true ? { reloadAuthority: true } : {}),
        ...(reqObj.palaceId !== undefined ? { palaceId: reqObj.palaceId } : {}),
        ...(reqObj.tuHoaProfileId !== undefined ? { tuHoaProfileId: reqObj.tuHoaProfileId } : {}),
        ...(reqObj.schoolView !== undefined ? { schoolView: reqObj.schoolView } : {}),
        ...(reqObj.timing !== undefined ? { timing: reqObj.timing } : {}),
        ...(reqObj.layer !== undefined ? { layer: reqObj.layer } : {}),
    };

    const result = evaluateAdvancedStructural(castRes.chart, evalOpts);
    const httpStatus = result.ok
        ? 200
        : result.status === 'UNRESOLVED_AUTHORITY' || result.status === 'WITHHELD'
            ? 403
            : 400;

    return deepFreeze({
        httpStatus,
        body: result,
    });
}

const ALLOWED_TEMPORAL_DISPLAY_OPTIONS_KEYS = new Set(['authority', 'reloadAuthority', 'natalSynthesis']);
const ALLOWED_TEMPORAL_REQUEST_KEYS = new Set(['input', 'view']);
const MALFORMED_NATAL_SYNTHESIS = Symbol('MALFORMED_NATAL_SYNTHESIS');

function readTemporalServerOptions(options) {
    const authority = ownData(options, 'authority');
    const reload = ownData(options, 'reloadAuthority');
    const natalSynthesis = ownData(options, 'natalSynthesis');
    if (reload.found && !reload.data) return null;

    const safe = Object.create(null);
    // An explicit but unreadable authority must not silently use live authority.
    if (authority.found) safe.authority = authority.data ? authority.value : null;
    if (reload.data && reload.value === true) safe.reloadAuthority = true;
    // Preserve the core's NOT_EVALUABLE overlay for malformed optional synthesis.
    if (natalSynthesis.found) safe.natalSynthesis = natalSynthesis.data ? natalSynthesis.value : MALFORMED_NATAL_SYNTHESIS;
    return safe;
}

function blockedTemporalOptions(reasonCode) {
    return deepFreeze({
        schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
        ok: false,
        status: 'BLOCKED',
        reasonCode,
    });
}


/**
 * Phase H2-H4 bounded temporal structural display entrypoint exported alongside `/api/advanced-structural`.
 * Uses the server-owned `resolveServerAuthority` seam (defaults to live pinned combined AUTHORITY_V2 when
 * omitted; fails closed UNRESOLVED_AUTHORITY when passed null/forged/simulated). Casts strictly server-side
 * from raw birth input and rejects client-forged pre-cast charts and late-Ty overrides.
 */
export function evaluateSharedTemporalDisplay(rawBirthInput, rawViewRequest, options = {}) {
    if (!isPlainRecord(options)) return blockedTemporalOptions('INVALID_OPTIONS');
    for (const k of Object.keys(options)) {
        if (k === 'allowLateTySingleChartOverride') {
            return deepFreeze({
                schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN',
            });
        }
        if (!ALLOWED_TEMPORAL_DISPLAY_OPTIONS_KEYS.has(k)) {
            return deepFreeze({
                schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY',
            });
        }
    }
    const safe = readTemporalServerOptions(options);
    if (!safe) return blockedTemporalOptions('INVALID_OPTIONS');
    return evaluateSharedTemporalDisplayCore(rawBirthInput, rawViewRequest, {
        authority: resolveServerAuthority(safe),
        ...(safe.natalSynthesis !== undefined ? { natalSynthesis: safe.natalSynthesis } : {}),
    });
}

/**
 * Pure request helper for bounded Phase H temporal structural display requests.
 * Rejects client-forged pre-cast charts, spoofed authority/override keys, and injects only server-owned authority.
 */
export function handleSharedTemporalDisplayRequest(rawBody, serverOptions = {}) {
    const safeServerOpts = serverOptions == null || isPlainRecord(serverOptions)
        ? readTemporalServerOptions(serverOptions)
        : null;
    if (!safeServerOpts) {
        return deepFreeze({ httpStatus: 400, body: blockedTemporalOptions('INVALID_SERVER_OPTIONS') });
    }
    const requestInput = ownData(rawBody, 'input').value;
    if (
        isPlainRecord(rawBody)
        && (
            Object.hasOwn(rawBody, 'chart')
            || Object.hasOwn(rawBody, 'normalizedChart')
            || Object.hasOwn(rawBody, 'palaces')
            || (
                isPlainRecord(requestInput)
                && (
                    Object.hasOwn(requestInput, 'chart')
                    || Object.hasOwn(requestInput, 'normalizedChart')
                    || Object.hasOwn(requestInput, 'palaces')
                    || Object.hasOwn(requestInput, 'stars')
                )
            )
        )
    ) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'BLOCKED_CLIENT_CHART_FORBIDDEN',
            },
        });
    }
    const snap = snapshotData(rawBody, {
        nodes: 256,
        depth: 6,
        keys: 16,
        string: 256,
        allowUndefined: false,
        truncate: false,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'INVALID_REQUEST_BODY',
            },
        });
    }
    const reqObj = snap.value;
    if (Object.hasOwn(reqObj, 'chart') || Object.hasOwn(reqObj, 'normalizedChart') || Object.hasOwn(reqObj, 'palaces')) {
        return deepFreeze({
            httpStatus: 400,
            body: {
                schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                ok: false,
                status: 'BLOCKED',
                reasonCode: 'BLOCKED_CLIENT_CHART_FORBIDDEN',
            },
        });
    }
    for (const k of Object.keys(reqObj)) {
        if (k === 'allowLateTySingleChartOverride') {
            return deepFreeze({
                httpStatus: 400,
                body: {
                    schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN',
                },
            });
        }
        if (!ALLOWED_TEMPORAL_REQUEST_KEYS.has(k)) {
            return deepFreeze({
                httpStatus: 400,
                body: {
                    schemaVersion: SHARED_TEMPORAL_DISPLAY_SCHEMA,
                    ok: false,
                    status: 'BLOCKED',
                    reasonCode: SPOOF_KEY_RX.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_REQUEST_KEY',
                },
            });
        }
    }
    const result = evaluateSharedTemporalDisplay(reqObj.input, reqObj.view, safeServerOpts);
    const httpStatus = result.ok
        ? 200
        : result.status === 'UNRESOLVED_AUTHORITY' || result.status === 'WITHHELD'
            ? 403
            : result.status === 'UNRESOLVED'
                ? 422
                : 400;
    return deepFreeze({ httpStatus, body: result });
}
