// Private Layer-2/3 AST v3-ext gated & legacy leaf operators (EXT-08 tu_hoa_on_star, EXT-10 temporal_limit,
// V1 leaf delegation with inert spec-probe gates, and EXT-01 'than' anchor integration verification).
// Pure ESM module: zero fs, zero network, zero env/console, zero numeric scoring, strict fail-closed governance.
import { types } from 'node:util';
import starStatus from '../../src/data/starStatus.json' with { type: 'json' };
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { getStarById } from '../../src/engine/starCatalog.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import { getPalaceByFunction } from '../../src/engine/chartQuery.js';
import { zoneIds } from '../../src/engine/ruleEngine.js';
import { buildFormationLinkage } from '../../src/interpretation/releasedSynthesisSections.js';
import { activeDecisions, decisionLanes, DECISION_LANES } from '../../src/knowledge/semantics/domainContracts/authority.js';
import { DK, D3_PROFILE_ORDER } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { D3_CONTRACT, profilePinsProblem, carriersByProfile } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { D7_CONTRACT } from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TRUSTED_FORMATION_CONVENTIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { prepareFormationChart, formationChartRecord, inspectFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { validateFormationDefinition } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormation } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    ZONES,
    LEAF_OPS,
    TREE_LIMITS,
    MARKER_SCOPE_UNSPECIFIED,
    scopedMarkerFacts,
    evaluateFormationTree,
} from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot } from '../../src/knowledge/semantics/formationsV3/status.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { TARGET_IDS_EXT, V1_LEAF_OPS } from './schemaAndAuthority.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object') return value;
    if (seen.has(value)) return value;
    seen.add(value);
    for (const key of Object.getOwnPropertyNames(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && 'value' in desc) deepFreeze(desc.value, seen);
    }
    return Object.freeze(value);
}

const uniq = (items) => [...new Set(items)];
const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_AUTHORITY_KEYS = Object.freeze([
    'approved',
    'expertVerified',
    'authenticated',
    'bookVerified',
    'approvedForInterpretation',
    'editorialApproved',
    'formulaCheckedAgainstSource',
    'interpretationAllowed',
    'promotedToCatalog',
    'released',
    'runtimeActivated',
    'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted',
    'd3NonNatalAuthorized',
    'd7Adopted',
    'proseAllowed',
    'sourceAuthentication',
    'rights',
    'editorialRelease',
    'publication',
    'publicExposure',
]);

export { TARGET_IDS_EXT, V1_LEAF_OPS };
const TARGET_SET_EXT = new Set(TARGET_IDS_EXT);
const V1_LEAF_OP_SET = new Set(V1_LEAF_OPS);

export const GATED_EXT_LEAF_OPS = deepFreeze(['tu_hoa_on_star', 'temporal_limit']);
export const TEMPORAL_SCOPES_EXT = deepFreeze(['da_han', 'tieu_han', 'luu_nien', 'er_xian']);
const TEMPORAL_SCOPE_SET = new Set(TEMPORAL_SCOPES_EXT);
const VALID_BRIGHTNESS_GRADES = new Set(['M', 'V', 'Đ', 'B', 'H']);
const ALL_12_BRANCH_NAMES = deepFreeze(DIA_CHI.slice(1));

export const LAYER2_SCHOOL_ISOLATION = 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';
export const INERT_TEMPORAL_ACTIVATION = 'INERT_RESEARCH_SPEC_ONLY';

export const INACTIVE_EXT_GATES = deepFreeze({
    d1BrightnessActive: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    tuHoaProfileId: null,
    probeVerified: false,
    authoritySource: 'CLOSED_DEFAULT',
    interpretationAllowed: false,
    publication: 'WITHHELD',
});

const MINTED_PROBE_GATES = new WeakSet();

// ---------- Defensive Non-Executing Property & Object Inspection ----------

function safeOwn(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) {
        return { ok: false, present: false, trapError: true, value: undefined };
    }
    if (FORBIDDEN_PROTO_KEYS.has(key)) return { ok: false, present: false, blockedKey: true, value: undefined };
    try {
        const desc = Object.getOwnPropertyDescriptor(obj, key);
        if (!desc) return { ok: true, present: false, value: undefined };
        if (desc.get !== undefined || desc.set !== undefined) {
            return { ok: false, present: true, accessor: true, value: undefined };
        }
        return { ok: true, present: true, value: desc.value };
    } catch {
        return { ok: false, present: false, trapError: true, value: undefined };
    }
}

function setDataProp(target, key, value) {
    Object.defineProperty(target, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}

function isPlainRecordObj(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || Array.isArray(obj)) return false;
    try {
        const proto = Object.getPrototypeOf(obj);
        return proto === Object.prototype || proto === null;
    } catch {
        return false;
    }
}

function hasDeepHostileChartGraph(root, maxDepth = 16, maxNodes = 8192) {
    const seen = new WeakSet();
    let nodes = 0;
    const visit = (val, depth) => {
        if (val === null || val === undefined) return false;
        const t = typeof val;
        if (t === 'string' || t === 'number' || t === 'boolean') return false;
        if (t !== 'object') return true;
        if (types.isProxy(val)) return true;
        if (seen.has(val)) return true;
        if (depth < 0 || ++nodes > maxNodes) return true;
        seen.add(val);
        try {
            if (Array.isArray(val)) {
                if (Object.getOwnPropertySymbols(val).length > 0) return true;
                for (let i = 0; i < val.length; i += 1) {
                    const desc = Object.getOwnPropertyDescriptor(val, i);
                    if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
                    if (visit(desc.value, depth - 1)) return true;
                }
                return false;
            }
            if (!isPlainRecordObj(val) || hasAnyAccessorOrForbiddenKey(val)) return true;
            if (Object.getOwnPropertySymbols(val).length > 0) return true;
            for (const k of Object.getOwnPropertyNames(val)) {
                const desc = Object.getOwnPropertyDescriptor(val, k);
                if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
                if (visit(desc.value, depth - 1)) return true;
            }
            return false;
        } catch {
            return true;
        } finally {
            seen.delete(val);
        }
    };
    return visit(root, maxDepth);
}

function hasAnyAccessorOrForbiddenKey(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const keys = Object.getOwnPropertyNames(obj);
        for (const k of keys) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const desc = Object.getOwnPropertyDescriptor(obj, k);
            if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
        }
        const syms = Object.getOwnPropertySymbols(obj);
        for (const s of syms) {
            const desc = Object.getOwnPropertyDescriptor(obj, s);
            if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
        }
        return false;
    } catch {
        return true;
    }
}

function sanitizeValueBounded(raw, maxDepth = 10, state = { nodes: 0, seen: new WeakSet() }) {
    if (raw === null || raw === undefined) return { ok: true, value: raw };
    const t = typeof raw;
    if (t === 'string' || t === 'number' || t === 'boolean') return { ok: true, value: raw };
    if (t !== 'object') return { ok: false, reasonCode: 'INVALID_LEAF' };
    if (types.isProxy(raw)) return { ok: false, reasonCode: 'PROXY_TRAP_REJECTED' };
    if (state.seen.has(raw)) return { ok: false, reasonCode: 'CIRCULAR_INPUT' };
    if (maxDepth < 0 || ++state.nodes > 256) return { ok: false, reasonCode: 'TREE_LIMIT_EXCEEDED' };
    state.seen.add(raw);

    try {
        if (raw instanceof Date || raw instanceof RegExp || raw instanceof Map || raw instanceof Set) {
            state.seen.delete(raw);
            return { ok: false, reasonCode: 'INVALID_LEAF' };
        }
        if (Array.isArray(raw)) {
            if (raw.length > 64) return { ok: false, reasonCode: 'TREE_LIMIT_EXCEEDED' };
            const outArr = [];
            for (let i = 0; i < raw.length; i += 1) {
                const desc = Object.getOwnPropertyDescriptor(raw, i);
                if (!desc || desc.get !== undefined || desc.set !== undefined) {
                    return { ok: false, reasonCode: 'INVALID_LEAF' };
                }
                const child = sanitizeValueBounded(desc.value, maxDepth - 1, state);
                if (!child.ok) return child;
                outArr.push(child.value);
            }
            state.seen.delete(raw);
            return { ok: true, value: outArr };
        }

        const keys = Object.getOwnPropertyNames(raw);
        if (keys.length > 32) return { ok: false, reasonCode: 'INVALID_LEAF' };
        const outObj = {};
        for (const k of keys) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return { ok: false, reasonCode: 'PROTOTYPE_POLLUTION_REJECTED' };
            const desc = Object.getOwnPropertyDescriptor(raw, k);
            if (!desc || desc.get !== undefined || desc.set !== undefined) {
                return { ok: false, reasonCode: 'ACCESSOR_TRAP_REJECTED' };
            }
            const child = sanitizeValueBounded(desc.value, maxDepth - 1, state);
            if (!child.ok) return child;
            setDataProp(outObj, k, child.value);
        }
        state.seen.delete(raw);
        return { ok: true, value: outObj };
    } catch {
        return { ok: false, reasonCode: 'PROXY_TRAP_REJECTED' };
    }
}

function sanitizeAssignment(rawAssignment) {
    const map = Object.create(null);
    if (rawAssignment === undefined || rawAssignment === null) return { ok: true, map };
    if (typeof rawAssignment !== 'object' || types.isProxy(rawAssignment) || Array.isArray(rawAssignment)) return { ok: false, map };
    try {
        const keys = Object.getOwnPropertyNames(rawAssignment);
        if (keys.length > 64) return { ok: false, map };
        for (const k of keys) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return { ok: false, map };
            const desc = Object.getOwnPropertyDescriptor(rawAssignment, k);
            if (!desc || desc.get !== undefined || desc.set !== undefined) return { ok: false, map };
            if (typeof desc.value === 'string') {
                setDataProp(map, k, desc.value);
            }
        }
        return { ok: true, map };
    } catch {
        return { ok: false, map };
    }
}

function resolveZoneSafe(atSpec, assignmentMap) {
    if (typeof atSpec === 'string') return atSpec;
    if (atSpec && typeof atSpec === 'object' && !types.isProxy(atSpec) && !Array.isArray(atSpec)) {
        const conv = safeOwn(atSpec, 'convention');
        if (conv.ok && typeof conv.value === 'string' && conv.value.length > 0) {
            return Object.hasOwn(assignmentMap, conv.value) ? assignmentMap[conv.value] : null;
        }
    }
    return null;
}

// ---------- Gate Verification & Anti-Spoofing ----------

function gatesFromVerifiedOwnerCapability(cap) {
    if (cap === null || typeof cap !== 'object' || types.isProxy(cap)) return null;
    let lanes = null;
    try {
        lanes = decisionLanes(cap);
    } catch {
        lanes = null;
    }
    // Simulated capabilities (SIMULATED_ADOPTION_TEST_ONLY) and forged objects return null from decisionLanes.
    if (!lanes) return null;
    let keys = new Set();
    try {
        keys = activeDecisions(cap);
    } catch {
        keys = new Set();
    }
    const hasValidLane = (k) => keys.has(k) && (lanes[k] === DECISION_LANES.V1 || lanes[k] === DECISION_LANES.V2);
    const d2Struct = hasValidLane(DK.D2_STRUCT);
    // D-1/P2-BR and D-3 reach formation definitions only alongside an adopted D-2 structural authority.
    // D-7 LN-1 is strictly a Lưu Thái Tuế year-branch pointer (d7Temporal.js), never authorizing temporal_limit formations.
    return deepFreeze({
        d1BrightnessActive: Boolean(d2Struct && (hasValidLane(DK.D1) || hasValidLane(DK.P2_BR))),
        d3TuHoaActive: Boolean(d2Struct && hasValidLane(DK.L10)),
        sp01MarkerActive: false,
        d7TemporalAdopted: false,
        tuHoaProfileId: null,
        probeVerified: false,
        authoritySource: 'VERIFIED_OWNER_CAPABILITY',
        interpretationAllowed: false,
        publication: 'WITHHELD',
    });
}

function hasSpoofedAuthorityFlag(obj) {
    for (const k of SPOOF_AUTHORITY_KEYS) {
        const r = safeOwn(obj, k);
        if (!r.ok) return true;
        if (r.present && r.value !== false && r.value !== null && r.value !== undefined) return true;
    }
    const simulated = safeOwn(obj, 'simulated');
    if (!simulated.ok || (simulated.present && simulated.value === true)) return true;
    return false;
}

/**
 * Mints an inert, frozen spec-probe gate token for offline Wave 3 AST v3-ext verification only.
 * Never activates runtime publication or prose; rejects spoofed authority flags.
 */
export function createSpecProbeGates(specOptions = {}) {
    if (specOptions === null || typeof specOptions !== 'object' || types.isProxy(specOptions) || Array.isArray(specOptions)) {
        throw new TypeError('SPEC_PROBE_OPTIONS_INVALID');
    }
    if (hasAnyAccessorOrForbiddenKey(specOptions) || hasSpoofedAuthorityFlag(specOptions)) {
        throw new RangeError('SPOOFED_AUTHORITY_FORBIDDEN');
    }
    const boolTrue = (k) => {
        const p = safeOwn(specOptions, k);
        return p.ok && p.present && typeof p.value === 'boolean' && p.value === true;
    };
    const profProp = safeOwn(specOptions, 'tuHoaProfileId');
    const tuHoaProfileId = profProp.ok && profProp.present && typeof profProp.value === 'string' && profProp.value.length > 0
        ? profProp.value
        : null;

    const token = deepFreeze({
        __probeVerified: true,
        d1BrightnessActive: boolTrue('d1BrightnessActive'),
        d3TuHoaActive: boolTrue('d3TuHoaActive'),
        sp01MarkerActive: boolTrue('sp01MarkerActive'),
        d7TemporalAdopted: boolTrue('d7TemporalAdopted'),
        tuHoaProfileId,
        probeVerified: true,
        authoritySource: 'INERT_SPEC_PROBE_ONLY',
        interpretationAllowed: false,
        publication: 'WITHHELD',
    });
    MINTED_PROBE_GATES.add(token);
    return token;
}

/**
 * Resolves caller-passed `gates` fail-closed.
 * Only WeakSet-minted `createSpecProbeGates` tokens or verified owner capabilities activate gates.
 * Raw caller booleans or unminted `__probeVerified` objects NEVER activate any gate.
 */
export function resolveExtGates(gates) {
    if (gates === undefined || gates === null || typeof gates !== 'object' || types.isProxy(gates) || Array.isArray(gates)) {
        return INACTIVE_EXT_GATES;
    }
    if (MINTED_PROBE_GATES.has(gates)) {
        return gates;
    }
    // Check if `gates` itself is a genuine minted owner capability.
    const directCap = gatesFromVerifiedOwnerCapability(gates);
    if (directCap) return directCap;

    if (hasAnyAccessorOrForbiddenKey(gates)) {
        return INACTIVE_EXT_GATES;
    }
    // Check if `gates.capability` carries a genuine minted owner capability.
    const capProp = safeOwn(gates, 'capability');
    if (capProp.ok && capProp.present && capProp.value !== null && typeof capProp.value === 'object' && !types.isProxy(capProp.value)) {
        const nestedCap = gatesFromVerifiedOwnerCapability(capProp.value);
        return nestedCap ?? INACTIVE_EXT_GATES;
    }

    return INACTIVE_EXT_GATES;
}

// ---------- Chart & Result Helpers ----------

function buildLeafResult(status, target, op, safePath, extra = {}) {
    const normTarget = typeof target === 'string' && target.length > 0 ? target : null;
    const matched = Array.isArray(extra.matched) ? extra.matched : [];
    const missing = Array.isArray(extra.missing) ? extra.missing : [];
    const blocked = Array.isArray(extra.blocked) ? extra.blocked : [];
    const primaryReason = status === U
        ? (typeof extra.reasonCode === 'string' && extra.reasonCode.length > 0
            ? extra.reasonCode
            : (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? 'UNRESOLVED'))
        : null;
    const reasonCodes = status === U
        ? uniq([
            ...(primaryReason ? [primaryReason] : []),
            ...(Array.isArray(extra.reasonCodes) ? extra.reasonCodes : []),
            ...blocked.map((b) => b.reasonCode).filter(Boolean),
            ...missing.map((m) => m.reasonCode).filter(Boolean),
        ])
        : [];
    const trace = Array.isArray(extra.trace)
        ? extra.trace
        : [{ path: safePath, op: String(op ?? 'unknown'), status, target: normTarget }];
    const anchors = extra.anchors ?? {
        matched: status === M && normTarget ? [normTarget] : [],
        anyUnresolved: status === U ? [normTarget ?? '*'] : [],
    };

    const base = {
        status,
        target: normTarget,
        matched,
        missing,
        blocked,
        reasonCode: primaryReason,
        reasonCodes,
        trace,
        anchors,
        interpretationAllowed: false,
        publication: 'WITHHELD',
    };
    if (typeof extra.profileScoped === 'boolean') base.profileScoped = extra.profileScoped;
    if (typeof extra.tuHoaProfileId === 'string') {
        base.tuHoaProfileId = extra.tuHoaProfileId;
        base.schoolProfileIsolation = LAYER2_SCHOOL_ISOLATION;
    }
    if (extra.disputedCell) base.disputedCell = extra.disputedCell;
    if (typeof extra.carrierStarId === 'string') base.carrierStarId = extra.carrierStarId;
    if (typeof extra.contractId === 'string') base.contractId = extra.contractId;
    if (typeof extra.temporalActivation === 'string') base.temporalActivation = extra.temporalActivation;
    return deepFreeze(base);
}

function normalizeExtChartData(extChartData) {
    if (extChartData === null || typeof extChartData !== 'object' || types.isProxy(extChartData) || Array.isArray(extChartData)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }
    // Support passing a prepared chartFacts handle directly.
    const directRec = formationChartRecord(extChartData);
    if (directRec) {
        if (!directRec.valid || !directRec.chart) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
        return {
            ok: true,
            chart: directRec.chart,
            known: directRec.known,
            markersKnown: directRec.markersKnown === true,
            provenance: directRec.provenance,
            temporalContext: undefined,
            hasExplicitTemporalKey: false,
        };
    }

    if (hasAnyAccessorOrForbiddenKey(extChartData)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    const tCtxProp = safeOwn(extChartData, 'temporalContext');
    const birthStemProp = safeOwn(extChartData, 'birthStemFact');
    const birthStemFact = (
        birthStemProp.ok && birthStemProp.present && birthStemProp.value
        && typeof birthStemProp.value === 'object' && !Array.isArray(birthStemProp.value)
        && !hasAnyAccessorOrForbiddenKey(birthStemProp.value)
    ) ? birthStemProp.value : null;
    const handleProp = safeOwn(extChartData, 'handle');
    if (handleProp.ok && handleProp.present && handleProp.value && typeof handleProp.value === 'object' && !types.isProxy(handleProp.value)) {
        const handleRec = formationChartRecord(handleProp.value);
        if (!handleRec || !handleRec.valid || !handleRec.chart) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
        return {
            ok: true,
            chart: handleRec.chart,
            known: handleRec.known,
            markersKnown: handleRec.markersKnown === true,
            provenance: handleRec.provenance,
            birthStemFact,
            temporalContext: tCtxProp.ok ? tCtxProp.value : undefined,
            hasExplicitTemporalKey: tCtxProp.present,
        };
    }

    const chartProp = safeOwn(extChartData, 'chart');
    if (!chartProp.ok || !chartProp.present || !chartProp.value || typeof chartProp.value !== 'object' || types.isProxy(chartProp.value) || Array.isArray(chartProp.value)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }
    const rawChart = chartProp.value;
    if (hasAnyAccessorOrForbiddenKey(rawChart)) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    const okProp = safeOwn(rawChart, 'ok');
    const palacesProp = safeOwn(rawChart, 'palaces');
    const byStarProp = safeOwn(rawChart, 'byStarId');
    if (
        !okProp.ok || okProp.value !== true ||
        !palacesProp.ok || !Array.isArray(palacesProp.value) || types.isProxy(palacesProp.value) || palacesProp.value.length !== 12 ||
        !byStarProp.ok || !byStarProp.value || typeof byStarProp.value !== 'object' || types.isProxy(byStarProp.value) || Array.isArray(byStarProp.value) ||
        hasAnyAccessorOrForbiddenKey(byStarProp.value)
    ) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }
    for (let i = 0; i < palacesProp.value.length; i += 1) {
        const pDesc = Object.getOwnPropertyDescriptor(palacesProp.value, i);
        if (!pDesc || pDesc.get !== undefined || pDesc.set !== undefined || !pDesc.value || typeof pDesc.value !== 'object' || types.isProxy(pDesc.value)) {
            return { ok: false, reasonCode: 'UNPREPARED_CHART' };
        }
        if (hasAnyAccessorOrForbiddenKey(pDesc.value)) return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }

    const provProp = safeOwn(extChartData, 'provenance');
    const provenance = provProp.ok && provProp.present && provProp.value && typeof provProp.value === 'object' && !hasAnyAccessorOrForbiddenKey(provProp.value)
        ? provProp.value
        : null;
    const knownProp = safeOwn(extChartData, 'known');
    let knownFn;
    if (knownProp.ok && typeof knownProp.value === 'function') {
        const fn = knownProp.value;
        knownFn = (starId) => {
            try {
                return fn(starId) === true;
            } catch {
                return false;
            }
        };
    } else if (provenance?.kind === 'ENGINE_CAST') {
        knownFn = (starId) => Boolean(Object.hasOwn(byStarProp.value, starId) && byStarProp.value[starId]);
    } else if (provenance?.kind === 'SYNTHETIC_PARTIAL' && Array.isArray(provenance.castStarIds)) {
        const castSet = new Set(provenance.castStarIds.filter((x) => typeof x === 'string'));
        knownFn = (starId) => Boolean((Object.hasOwn(byStarProp.value, starId) && byStarProp.value[starId]) || castSet.has(starId));
    } else {
        knownFn = () => false;
    }
    const markersKnownProp = safeOwn(extChartData, 'markersKnown');
    const markersKnown = (markersKnownProp.ok && markersKnownProp.value === true) || provenance?.kind === 'ENGINE_CAST' || provenance?.markersCast === true;

    return {
        ok: true,
        chart: rawChart,
        known: knownFn,
        markersKnown,
        provenance,
        birthStemFact,
        temporalContext: tCtxProp.ok ? tCtxProp.value : undefined,
        hasExplicitTemporalKey: tCtxProp.present,
    };
}

function resolveTargetPalaceExt(chart, target) {
    if (typeof target !== 'string' || !TARGET_SET_EXT.has(target)) return null;
    if (target === 'than') {
        const thans = (chart.palaces ?? []).filter((p) => p?.isThan === true);
        if (thans.length !== 1) return null;
        if (chart.thanPalaceId != null && String(thans[0].id ?? thans[0].branchId) !== String(chart.thanPalaceId)) return null;
        return thans[0];
    }
    return getPalaceByFunction(chart, target) ?? null;
}

function placedBranchesOf(chart, starId) {
    if (!chart?.byStarId || !Object.hasOwn(chart.byStarId, starId)) return [];
    const hits = chart.byStarId[starId];
    if (!Array.isArray(hits)) return [];
    return hits.map((h) => Number(h?.palaceId)).filter((b) => Number.isInteger(b) && b >= 1 && b <= 12);
}

function checkChartCalendarCertainty(chart, provenance) {
    if (
        provenance &&
        (safeOwn(provenance, 'lunarYearUncertain').value === true ||
            safeOwn(provenance, 'calendarBoundaryUncertain').value === true)
    ) {
        return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (safeOwn(chart, 'calendarBoundaryUncertain').value === true || safeOwn(chart, 'lunarYearUncertain').value === true) {
        return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const lunarProp = safeOwn(chart, 'lunar');
    if (
        lunarProp.ok &&
        lunarProp.present &&
        lunarProp.value &&
        typeof lunarProp.value === 'object' &&
        !hasAnyAccessorOrForbiddenKey(lunarProp.value) &&
        (safeOwn(lunarProp.value, 'lunarYearUncertain').value === true ||
            safeOwn(lunarProp.value, 'yearBoundaryUncertain').value === true ||
            safeOwn(lunarProp.value, 'calendarBoundaryUncertain').value === true)
    ) {
        return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const inpProp = safeOwn(chart, 'input');
    if (!inpProp.ok) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (inpProp.present && inpProp.value !== undefined && inpProp.value !== null) {
        if (
            !isPlainRecordObj(inpProp.value) ||
            hasAnyAccessorOrForbiddenKey(inpProp.value)
        ) {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        const y = safeOwn(inpProp.value, 'year').value;
        const m = safeOwn(inpProp.value, 'month').value;
        const d = safeOwn(inpProp.value, 'day').value;
        const hasDateInput =
            (y !== undefined && y !== null) ||
            (m !== undefined && m !== null) ||
            (d !== undefined && d !== null);
        if (hasDateInput) {
            if (Number.isSafeInteger(y) && Number.isSafeInteger(m) && Number.isSafeInteger(d) && isB3LunarYearUncertain({ year: y, month: m, day: d })) {
                return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ year: y, month: m, day: d });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
        }
    }
    const calProp = safeOwn(chart, 'calendar');
    if (!calProp.ok) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (calProp.present && calProp.value !== undefined && calProp.value !== null) {
        if (
            !isPlainRecordObj(calProp.value) ||
            hasAnyAccessorOrForbiddenKey(calProp.value)
        ) {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        const cert = safeOwn(calProp.value, 'certainty').value;
        if (cert === 'BOUNDARY_UNCERTAIN') {
            return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        if (cert !== undefined && cert !== 'COMPUTED') {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
    }
    const directCert = safeOwn(chart, 'calendarCertainty');
    if (!directCert.ok || (directCert.present && directCert.value !== undefined && directCert.value !== 'COMPUTED')) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    return { ok: true, reasonCode: null };
}

function parseCanonicalStemNameIndex(rawName) {
    if (typeof rawName !== 'string') return null;
    const norm = rawName.trim().normalize('NFC');
    const idx = THIEN_CAN.findIndex((c) => c.normalize('NFC') === norm);
    return idx >= 0 ? idx : null;
}

function readBirthStemIndex(chart, provenance, birthStemFact = null) {
    const calCheck = checkChartCalendarCertainty(chart, provenance);
    if (!calCheck.ok) {
        return { ok: false, reasonCode: calCheck.reasonCode };
    }
    const candidates = [];
    if (birthStemFact !== null && birthStemFact !== undefined) {
        if (typeof birthStemFact !== 'object' || Array.isArray(birthStemFact) || hasAnyAccessorOrForbiddenKey(birthStemFact)) {
            return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        }
        const stProp = safeOwn(birthStemFact, 'status');
        if (!stProp.ok) return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        if (stProp.value === 'CONFLICT') {
            return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        }
        if (stProp.value === 'UNCERTAIN') {
            const rcProp = safeOwn(birthStemFact, 'reasonCode');
            return { ok: false, reasonCode: (rcProp.ok && typeof rcProp.value === 'string') ? rcProp.value : 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        if (stProp.value === 'VALID') {
            const extIdxProp = safeOwn(birthStemFact, 'canIndex');
            if (!extIdxProp.ok || !Number.isInteger(extIdxProp.value) || extIdxProp.value < 0 || extIdxProp.value >= THIEN_CAN.length) {
                return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            }
            const extStemProp = safeOwn(birthStemFact, 'stem');
            if (extStemProp.present && extStemProp.value !== undefined && extStemProp.value !== null) {
                const parsedStem = extStemProp.ok ? parseCanonicalStemNameIndex(extStemProp.value) : null;
                if (parsedStem === null || parsedStem !== extIdxProp.value) {
                    return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
                }
            }
            candidates.push(extIdxProp.value);
        }
    }

    const lunarProp = safeOwn(chart, 'lunar');
    if (!lunarProp.ok) return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
    if (lunarProp.present && lunarProp.value !== undefined && lunarProp.value !== null) {
        if (typeof lunarProp.value !== 'object' || Array.isArray(lunarProp.value) || hasAnyAccessorOrForbiddenKey(lunarProp.value)) {
            return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        }
        const canIdxProp = safeOwn(lunarProp.value, 'canIndex');
        if (!canIdxProp.ok) return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        if (canIdxProp.present && canIdxProp.value !== undefined && canIdxProp.value !== null) {
            if (!Number.isInteger(canIdxProp.value) || canIdxProp.value < 0 || canIdxProp.value >= THIEN_CAN.length) {
                return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            }
            candidates.push(canIdxProp.value);
        }
        const canNameProp = safeOwn(lunarProp.value, 'canName');
        if (!canNameProp.ok) return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
        if (canNameProp.present && canNameProp.value !== undefined && canNameProp.value !== null && canNameProp.value !== '') {
            const nameIdx = parseCanonicalStemNameIndex(canNameProp.value);
            if (nameIdx === null) {
                return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
            }
            candidates.push(nameIdx);
        }
    }

    if (candidates.length === 0) {
        return { ok: false, reasonCode: 'BIRTH_STEM_MISSING' };
    }

    // SEC-F02: cross-check convertB3(chart.input).lunar.canIndex whenever date input exists
    const inpProp = safeOwn(chart, 'input');
    if (inpProp.ok && inpProp.present && inpProp.value && typeof inpProp.value === 'object' && !hasAnyAccessorOrForbiddenKey(inpProp.value)) {
        const y = safeOwn(inpProp.value, 'year').value;
        const m = safeOwn(inpProp.value, 'month').value;
        const d = safeOwn(inpProp.value, 'day').value;
        if (Number.isSafeInteger(y) && Number.isSafeInteger(m) && Number.isSafeInteger(d) && !isB3LunarYearUncertain({ year: y, month: m, day: d })) {
            const b3 = convertB3({ year: y, month: m, day: d });
            if (b3.ok && b3.calendar?.certainty === 'COMPUTED' && Number.isInteger(b3.lunar?.canIndex)) {
                candidates.push(b3.lunar.canIndex);
            }
        }
    }

    const uniq = new Set(candidates);
    if (uniq.size > 1) {
        return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
    }
    return { ok: true, stemIndex: candidates[0] };
}

function evalStarsQuantifiedInBranches(branches, starIds, quantifier, normChart, target, op, safePath) {
    const rows = starIds.map((starId) => {
        const hits = placedBranchesOf(normChart.chart, starId).filter((b) => branches.includes(b));
        return { starId, hit: hits.length > 0, hitBranch: hits[0] ?? null, isKnown: normChart.known(starId) };
    });
    const matched = rows
        .filter((r) => r.hit)
        .map((r) => ({ leafPath: safePath, starId: r.starId, palaceId: String(r.hitBranch), branchId: r.hitBranch }));
    const unknownRows = rows.filter((r) => !r.hit && !r.isKnown);
    const missing = unknownRows.map((r) => ({ leafPath: safePath, operand: r.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }));
    const status = quantifier === 'any'
        ? (rows.some((r) => r.hit) ? M : unknownRows.length > 0 ? U : N)
        : (rows.some((r) => !r.hit && r.isKnown) ? N : unknownRows.length > 0 ? U : M);
    return buildLeafResult(status, target, op, safePath, {
        matched: status === M ? matched : [],
        missing: status === U ? missing : [],
        reasonCode: status === U ? 'STAR_PLACEMENT_MISSING' : null,
    });
}

function evaluateCarrierOutcome(carrierId, sourceStarId, branches, brightnessGrades, resolvedGates, normChart, huaSlot, safePath) {
    if (sourceStarId !== null && carrierId !== sourceStarId) {
        return { status: N, carrierStarId: carrierId };
    }
    const hits = placedBranchesOf(normChart.chart, carrierId).filter((b) => branches.includes(b));
    if (hits.length === 0) {
        if (normChart.known(carrierId)) {
            return { status: N, carrierStarId: carrierId };
        }
        if (brightnessGrades !== null && resolvedGates.d1BrightnessActive !== true) {
            return {
                status: U,
                carrierStarId: carrierId,
                reasonCode: 'BLOCKED_OPERAND:brightness',
                blocked: [{ leafPath: safePath, operand: sourceStarId ?? carrierId ?? huaSlot, reasonCode: 'BLOCKED_OPERAND:brightness' }],
                missing: [{ leafPath: safePath, operand: carrierId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
            };
        }
        return {
            status: U,
            carrierStarId: carrierId,
            reasonCode: 'STAR_PLACEMENT_MISSING',
            missing: [{ leafPath: safePath, operand: carrierId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
        };
    }

    if (brightnessGrades === null) {
        return {
            status: M,
            carrierStarId: carrierId,
            matched: [{
                leafPath: safePath,
                huaId: huaSlot,
                carrierId,
                starId: carrierId,
                branchId: hits[0],
                palaceId: String(hits[0]),
            }],
        };
    }

    if (resolvedGates.d1BrightnessActive !== true) {
        return {
            status: U,
            carrierStarId: carrierId,
            reasonCode: 'BLOCKED_OPERAND:brightness',
            blocked: [{ leafPath: safePath, operand: sourceStarId ?? carrierId ?? huaSlot, reasonCode: 'BLOCKED_OPERAND:brightness' }],
        };
    }

    const starCat = getStarById(carrierId);
    const table = starCat && Object.hasOwn(starStatus, starCat.displayName) ? starStatus[starCat.displayName] : null;
    if (!table) {
        return {
            status: U,
            carrierStarId: carrierId,
            reasonCode: 'BRIGHTNESS_TABLE_MISSING',
            blocked: [{ leafPath: safePath, operand: carrierId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
        };
    }
    const okBranch = hits.find((b) => VALID_BRIGHTNESS_GRADES.has(table[String(b)]) && brightnessGrades.includes(table[String(b)]));
    if (okBranch !== undefined) {
        return {
            status: M,
            carrierStarId: carrierId,
            matched: [{
                leafPath: safePath,
                huaId: huaSlot,
                carrierId,
                starId: carrierId,
                branchId: okBranch,
                palaceId: String(okBranch),
                grade: table[String(okBranch)],
            }],
        };
    }
    if (hits.some((b) => !VALID_BRIGHTNESS_GRADES.has(table[String(b)]))) {
        return {
            status: U,
            carrierStarId: carrierId,
            reasonCode: 'BRIGHTNESS_TABLE_MISSING',
            blocked: [{ leafPath: safePath, operand: carrierId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
        };
    }
    return { status: N, carrierStarId: carrierId };
}

function evaluateSingleHuaSlotD3({
    huaSlot,
    sourceStarId,
    branches,
    brightnessGrades,
    normChart,
    resolvedGates,
    target,
    op,
    safePath,
}) {
    const pinProblem = profilePinsProblem();
    if (pinProblem !== null) {
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: huaSlot, reasonCode: pinProblem }],
            reasonCode: pinProblem,
            contractId: D3_CONTRACT,
        });
    }

    const stemCheck = readBirthStemIndex(normChart.chart, normChart.provenance, normChart.birthStemFact ?? null);
    if (!stemCheck.ok) {
        const isConflictOrBoundary = stemCheck.reasonCode !== 'BIRTH_STEM_MISSING';
        return buildLeafResult(U, target, op, safePath, {
            ...(isConflictOrBoundary
                ? { blocked: [{ leafPath: safePath, operand: huaSlot, reasonCode: stemCheck.reasonCode }] }
                : { missing: [{ leafPath: safePath, operand: huaSlot, reasonCode: 'BIRTH_STEM_MISSING' }] }),
            reasonCode: stemCheck.reasonCode,
            reasonCodes: stemCheck.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'
                ? ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'BIRTH_STEM_MISSING']
                : [stemCheck.reasonCode],
            contractId: D3_CONTRACT,
        });
    }
    const stemIndex = stemCheck.stemIndex;

    // Isolated Layer-2 school-profile comparison mode (probe-only, never overriding default L-10 unanimity).
    if (resolvedGates.probeVerified === true && resolvedGates.tuHoaProfileId !== null) {
        if (!TU_HOA_PROFILE_IDS.includes(resolvedGates.tuHoaProfileId)) {
            return buildLeafResult(U, target, op, safePath, {
                blocked: [{ leafPath: safePath, operand: resolvedGates.tuHoaProfileId, reasonCode: 'TU_HOA_PROFILE_UNKNOWN' }],
                reasonCode: 'TU_HOA_PROFILE_UNKNOWN',
                profileScoped: true,
                contractId: D3_CONTRACT,
            });
        }
        const scopedCarrier = tuHoaCarrier(resolvedGates.tuHoaProfileId, stemIndex, huaSlot);
        const out = evaluateCarrierOutcome(
            scopedCarrier,
            sourceStarId,
            branches,
            brightnessGrades,
            resolvedGates,
            normChart,
            huaSlot,
            safePath,
        );
        return buildLeafResult(out.status, target, op, safePath, {
            matched: out.matched ?? [],
            missing: out.missing ?? [],
            blocked: out.blocked ?? [],
            reasonCode: out.reasonCode ?? null,
            carrierStarId: out.carrierStarId,
            profileScoped: true,
            tuHoaProfileId: resolvedGates.tuHoaProfileId,
            contractId: D3_CONTRACT,
        });
    }

    // Default L-10 strict 5-profile unanimity across D3_PROFILE_ORDER.
    let byProfile;
    try {
        byProfile = carriersByProfile(stemIndex, huaSlot);
    } catch {
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL' }],
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
            profileScoped: false,
            contractId: D3_CONTRACT,
        });
    }
    const profileCarriers = D3_PROFILE_ORDER.map((pid) => byProfile[pid]);
    if (profileCarriers.some((cid) => typeof cid !== 'string' || cid.length === 0)) {
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: huaSlot, reasonCode: 'TU_HOA_UNASSIGNED_CELL' }],
            reasonCode: 'TU_HOA_UNASSIGNED_CELL',
            profileScoped: false,
            contractId: D3_CONTRACT,
        });
    }

    const distinctCarriers = uniq(profileCarriers);
    if (distinctCarriers.length > 1) {
        const perProfileOutcomes = distinctCarriers.map((cid) =>
            evaluateCarrierOutcome(cid, sourceStarId, branches, brightnessGrades, resolvedGates, normChart, huaSlot, safePath),
        );
        const outcomeStatuses = uniq(perProfileOutcomes.map((o) => o.status));
        const outcomesSplit = outcomeStatuses.length > 1;
        const blockedList = [
            { leafPath: safePath, operand: huaSlot, reasonCode: 'TU_HOA_PROFILE_DEPENDENT' },
            ...(outcomesSplit ? [{ leafPath: safePath, operand: huaSlot, reasonCode: 'TU_HOA_PROFILE_DISPUTED' }] : []),
        ];
        return buildLeafResult(U, target, op, safePath, {
            blocked: blockedList,
            reasonCode: 'TU_HOA_PROFILE_DEPENDENT',
            reasonCodes: outcomesSplit
                ? ['TU_HOA_PROFILE_DEPENDENT', 'TU_HOA_PROFILE_DISPUTED']
                : ['TU_HOA_PROFILE_DEPENDENT'],
            profileScoped: false,
            disputedCell: {
                stemIndex,
                stem: TU_HOA_STEMS[stemIndex],
                slot: huaSlot,
                byProfile: { ...byProfile },
                disputed: true,
            },
            contractId: D3_CONTRACT,
        });
    }

    const unanimousCarrier = distinctCarriers[0];
    const out = evaluateCarrierOutcome(
        unanimousCarrier,
        sourceStarId,
        branches,
        brightnessGrades,
        resolvedGates,
        normChart,
        huaSlot,
        safePath,
    );
    return buildLeafResult(out.status, target, op, safePath, {
        matched: out.matched ?? [],
        missing: out.missing ?? [],
        blocked: out.blocked ?? [],
        reasonCode: out.reasonCode ?? null,
        carrierStarId: out.carrierStarId,
        profileScoped: false,
        contractId: D3_CONTRACT,
    });
}

// ---------- 1. EXT-08: evaluateTuHoaOnStarLeaf ----------

/**
 * Evaluates EXT-08 `tu_hoa_on_star` leaf.
 * Fail-closed default: returns UNRESOLVED (`BLOCKED_OPERAND:tu_hoa_on_star`) unless `gates` is a verified
 * owner capability or internal spec-probe token with `d3TuHoaActive === true`.
 */
export function evaluateTuHoaOnStarLeaf(node, extChartData, assignment, gates, path = '$') {
    const safePath = typeof path === 'string' && path.length > 0 ? path : '$';
    const sanitized = sanitizeValueBounded(node);
    if (!sanitized.ok || !sanitized.value || typeof sanitized.value !== 'object' || Array.isArray(sanitized.value)) {
        const code = sanitized.reasonCode ?? 'INVALID_LEAF';
        return buildLeafResult(U, null, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: 'tu_hoa_on_star', reasonCode: code }],
            reasonCode: code,
        });
    }
    const cleanNode = sanitized.value;
    if (cleanNode.op !== 'tu_hoa_on_star') {
        return buildLeafResult(U, typeof cleanNode.target === 'string' ? cleanNode.target : null, String(cleanNode.op ?? 'tu_hoa_on_star'), safePath, {
            blocked: [{ leafPath: safePath, operand: String(cleanNode.op ?? 'tu_hoa_on_star'), reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
        });
    }

    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    const resolvedGates = resolveExtGates(gates);

    if (resolvedGates.d3TuHoaActive !== true) {
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: 'tu_hoa_on_star', reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star' }],
            reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star',
            contractId: D3_CONTRACT,
        });
    }

    const huaSlot = cleanNode.huaId ?? cleanNode.hoa ?? null;
    if (typeof huaSlot !== 'string' || !TU_HOA_SLOTS.includes(huaSlot)) {
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: String(huaSlot ?? 'tu_hoa_on_star'), reasonCode: 'INVALID_HUA_ID' }],
            reasonCode: 'INVALID_HUA_ID',
            contractId: D3_CONTRACT,
        });
    }

    const rawSourceStar = Object.hasOwn(cleanNode, 'sourceStarId')
        ? cleanNode.sourceStarId
        : (Object.hasOwn(cleanNode, 'starId') ? cleanNode.starId : null);
    if (rawSourceStar !== null && rawSourceStar !== undefined) {
        if (typeof rawSourceStar !== 'string' || !getStarById(rawSourceStar)) {
            return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
                blocked: [{ leafPath: safePath, operand: String(rawSourceStar), reasonCode: 'UNKNOWN_STAR' }],
                reasonCode: 'UNKNOWN_STAR',
                contractId: D3_CONTRACT,
            });
        }
    }
    const sourceStarId = rawSourceStar ?? null;

    let brightnessGrades = null;
    if (cleanNode.brightnessGrades !== undefined && cleanNode.brightnessGrades !== null) {
        if (
            !Array.isArray(cleanNode.brightnessGrades) ||
            cleanNode.brightnessGrades.length === 0 ||
            !cleanNode.brightnessGrades.every((g) => typeof g === 'string' && VALID_BRIGHTNESS_GRADES.has(g))
        ) {
            return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
                blocked: [{ leafPath: safePath, operand: String(sourceStarId ?? huaSlot), reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED' }],
                reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED',
                contractId: D3_CONTRACT,
            });
        }
        brightnessGrades = cleanNode.brightnessGrades;
    }

    const normChart = normalizeExtChartData(extChartData);
    if (!normChart.ok) {
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: 'chart', reasonCode: normChart.reasonCode }],
            reasonCode: normChart.reasonCode,
            contractId: D3_CONTRACT,
        });
    }

    const assignRes = sanitizeAssignment(assignment);
    if (!assignRes.ok) {
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: 'assignment', reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
            contractId: D3_CONTRACT,
        });
    }

    const palace = resolveTargetPalaceExt(normChart.chart, target);
    if (!palace) {
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            missing: [{ leafPath: safePath, operand: String(target ?? 'target'), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
            reasonCode: 'FUNCTION_PALACE_UNKNOWN',
            contractId: D3_CONTRACT,
        });
    }

    const atSpec = cleanNode.at ?? 'target';
    const zone = resolveZoneSafe(atSpec, assignRes.map);
    if (!ZONES.includes(zone)) {
        const convOperand = typeof atSpec === 'object' && atSpec !== null ? String(atSpec.convention ?? 'at') : String(atSpec);
        return buildLeafResult(U, target, 'tu_hoa_on_star', safePath, {
            blocked: [{ leafPath: safePath, operand: convOperand, reasonCode: 'CONVENTION_UNASSIGNED' }],
            reasonCode: 'CONVENTION_UNASSIGNED',
            contractId: D3_CONTRACT,
        });
    }

    const branches = zoneIds(palace, zone);
    return evaluateSingleHuaSlotD3({
        huaSlot,
        sourceStarId,
        branches,
        brightnessGrades,
        normChart,
        resolvedGates,
        target,
        op: 'tu_hoa_on_star',
        safePath,
    });
}

// ---------- 2. EXT-10: evaluateTemporalLimitLeaf ----------

function evaluateNestedTemporalTree(subNode, normChart, assignmentMap, gates, pathStr, depth = 0, state = { nodes: 0 }) {
    state.nodes += 1;
    if (depth > TREE_LIMITS.depth || state.nodes > TREE_LIMITS.nodes) {
        return buildLeafResult(U, null, 'temporal_limit', pathStr, {
            blocked: [{ leafPath: pathStr, operand: 'tree_limits', reasonCode: 'TREE_LIMIT_EXCEEDED' }],
            reasonCode: 'TREE_LIMIT_EXCEEDED',
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }
    if (!subNode || typeof subNode !== 'object' || Array.isArray(subNode)) {
        return buildLeafResult(U, null, 'temporal_limit', pathStr, {
            blocked: [{ leafPath: pathStr, operand: 'starCondition', reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }
    if (subNode.op === 'not') {
        const inner = evaluateNestedTemporalTree(subNode.item, normChart, assignmentMap, gates, `${pathStr}.item`, depth + 1, state);
        const st = kleeneNot(inner.status);
        return buildLeafResult(st, null, 'not', pathStr, {
            missing: st === U ? inner.missing : [],
            blocked: st === U ? inner.blocked : [],
            reasonCode: st === U ? inner.reasonCode : null,
            trace: [{ path: pathStr, op: 'not', status: st, children: [inner.trace] }],
            anchors: { matched: [], anyUnresolved: inner.anchors.anyUnresolved },
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }
    if (subNode.op === 'and' || subNode.op === 'or') {
        if (!Array.isArray(subNode.items) || subNode.items.length === 0) {
            return buildLeafResult(U, null, subNode.op, pathStr, {
                blocked: [{ leafPath: pathStr, operand: subNode.op, reasonCode: 'INVALID_LEAF' }],
                reasonCode: 'INVALID_LEAF',
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const children = subNode.items.map((child, idx) =>
            evaluateNestedTemporalTree(child, normChart, assignmentMap, gates, `${pathStr}.items[${idx}]`, depth + 1, state),
        );
        const st = subNode.op === 'and'
            ? kleeneAnd(children.map((c) => c.status))
            : kleeneOr(children.map((c) => c.status));
        return buildLeafResult(st, null, subNode.op, pathStr, {
            matched: st === M ? children.filter((c) => c.status === M).flatMap((c) => c.matched) : [],
            missing: st === U ? children.filter((c) => c.status === U).flatMap((c) => c.missing) : [],
            blocked: st === U ? children.filter((c) => c.status === U).flatMap((c) => c.blocked) : [],
            reasonCode: st === U ? (children.find((c) => c.status === U)?.reasonCode ?? 'UNRESOLVED') : null,
            trace: [{ path: pathStr, op: subNode.op, status: st, children: children.map((c) => c.trace) }],
            anchors: {
                matched: st === M ? uniq(children.filter((c) => c.status === M).flatMap((c) => c.anchors.matched)) : [],
                anyUnresolved: uniq(children.flatMap((c) => c.anchors.anyUnresolved)),
            },
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }
    if (subNode.op === 'tu_hoa_on_star') {
        return evaluateTuHoaOnStarLeaf(subNode, normChart, assignmentMap, gates, pathStr);
    }
    if (subNode.op === 'temporal_limit') {
        return evaluateTemporalLimitLeaf(subNode, normChart, gates, pathStr);
    }
    if (V1_LEAF_OP_SET.has(subNode.op)) {
        return evaluateV1LeafInExtContext(subNode, normChart, assignmentMap, gates, pathStr);
    }
    return buildLeafResult(U, null, String(subNode.op), pathStr, {
        blocked: [{ leafPath: pathStr, operand: String(subNode.op), reasonCode: 'INVALID_LEAF' }],
        reasonCode: 'INVALID_LEAF',
        temporalActivation: INERT_TEMPORAL_ACTIVATION,
    });
}

/**
 * Evaluates EXT-10 `temporal_limit` leaf.
 * Strictly fail-closed under D-7: unconditionally returns UNRESOLVED (`BLOCKED_OPERAND:temporal_limit`)
 * unless verified `gates.d7TemporalAdopted === true` AND `extChartData.temporalContext` is valid and scope-matched.
 */
export function evaluateTemporalLimitLeaf(node, extChartData, gates, path = '$') {
    const safePath = typeof path === 'string' && path.length > 0 ? path : '$';
    const sanitized = sanitizeValueBounded(node);
    if (!sanitized.ok || !sanitized.value || typeof sanitized.value !== 'object' || Array.isArray(sanitized.value)) {
        return buildLeafResult(U, null, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            reasonCodes: ['BLOCKED_OPERAND:temporal_limit', sanitized.reasonCode ?? 'INVALID_LEAF'],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }
    const cleanNode = sanitized.value;
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    if (cleanNode.op !== 'temporal_limit') {
        return buildLeafResult(U, target, String(cleanNode.op ?? 'temporal_limit'), safePath, {
            blocked: [{ leafPath: safePath, operand: String(cleanNode.op ?? 'temporal_limit'), reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    const resolvedGates = resolveExtGates(gates);
    if (resolvedGates.d7TemporalAdopted !== true) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    const normChart = normalizeExtChartData(extChartData);
    if (!normChart.ok) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            reasonCodes: ['BLOCKED_OPERAND:temporal_limit', normChart.reasonCode],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    const calCertLimit = checkChartCalendarCertainty(normChart.chart, normChart.provenance);
    if (!calCertLimit.ok) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'calendar', reasonCode: calCertLimit.reasonCode }],
            reasonCode: calCertLimit.reasonCode,
            reasonCodes: [calCertLimit.reasonCode],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    const rawScopeSpec = typeof cleanNode.scope === 'string' && cleanNode.scope.trim().length > 0
        ? cleanNode.scope
        : (typeof cleanNode.periodKind === 'string' && cleanNode.periodKind.trim().length > 0 ? cleanNode.periodKind : '');
    const allowedScopes = rawScopeSpec.split('|').map((s) => s.trim()).filter(Boolean);
    if (allowedScopes.length === 0 || !allowedScopes.every((s) => TEMPORAL_SCOPE_SET.has(s))) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'INVALID_TEMPORAL_SCOPE'],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    // Resolve temporalContext primarily from extChartData.temporalContext (never falling back if explicitly null/invalid on extChartData).
    let rawTemporalCtx = normChart.temporalContext;
    if (!normChart.hasExplicitTemporalKey && resolvedGates.probeVerified === true && gates && typeof gates === 'object') {
        const gateCtx = safeOwn(gates, 'temporalContext');
        if (gateCtx.ok && gateCtx.present) rawTemporalCtx = gateCtx.value;
    }
    const cleanCtxRes = sanitizeValueBounded(rawTemporalCtx, 4);
    const tCtx = cleanCtxRes.ok && cleanCtxRes.value && typeof cleanCtxRes.value === 'object' && !Array.isArray(cleanCtxRes.value)
        ? cleanCtxRes.value
        : null;
    const ctxScope = tCtx ? (tCtx.scope ?? tCtx.periodKind ?? null) : null;
    const bothScopeAndPeriodMismatch = Boolean(
        tCtx && typeof tCtx.scope === 'string' && typeof tCtx.periodKind === 'string' && tCtx.scope !== tCtx.periodKind,
    );

    if (
        !tCtx ||
        bothScopeAndPeriodMismatch ||
        typeof ctxScope !== 'string' ||
        !allowedScopes.includes(ctxScope) ||
        !Number.isInteger(tCtx.branchId) ||
        tCtx.branchId < 1 ||
        tCtx.branchId > 12
    ) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'TEMPORAL_CONTEXT_MISSING'],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    // Age minimum check if specified on node (e.g. dingza-04 ageMin: 40).
    if (cleanNode.ageMin !== undefined && cleanNode.ageMin !== null) {
        if (!Number.isInteger(cleanNode.ageMin) || !Number.isInteger(tCtx.age)) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
                reasonCode: 'BLOCKED_OPERAND:temporal_limit',
                reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'TEMPORAL_CONTEXT_MISSING'],
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        if (tCtx.age < cleanNode.ageMin) {
            return buildLeafResult(N, target, 'temporal_limit', safePath, {
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
    }

    // Multi-period sequence or prose-narrative `condition` descriptors (dingza-01..08) remain unencoded -> fail closed UNRESOLVED.
    if (
        (typeof cleanNode.condition === 'string' && cleanNode.condition.trim().length > 0) ||
        (cleanNode.sequence !== undefined && cleanNode.sequence !== null)
    ) {
        return buildLeafResult(U, target, 'temporal_limit', safePath, {
            blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit',
            reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'TEMPORAL_PREDICATE_UNSPECIFIED'],
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    if (Array.isArray(cleanNode.branches) && cleanNode.branches.length > 0) {
        const validChiSet = new Set(ALL_12_BRANCH_NAMES.map(normalizeChi));
        const wantedChi = cleanNode.branches.map((b) => (typeof b === 'string' ? normalizeChi(b) : ''));
        if (wantedChi.some((c) => !validChiSet.has(c))) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'INVALID_BRANCHES' }],
                reasonCode: 'INVALID_BRANCHES',
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const limitChi = normalizeChi(DIA_CHI[tCtx.branchId]);
        if (!wantedChi.includes(limitChi)) {
            return buildLeafResult(N, target, 'temporal_limit', safePath, {
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        if (!Array.isArray(cleanNode.starIds) && !cleanNode.starCondition) {
            return buildLeafResult(M, target, 'temporal_limit', safePath, {
                matched: [{ leafPath: safePath, scope: ctxScope, branchId: tCtx.branchId }],
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
    }

    if (cleanNode.starCondition) {
        const nested = evaluateNestedTemporalTree(
            cleanNode.starCondition,
            normChart,
            Object.create(null),
            gates,
            `${safePath}.starCondition`,
        );
        return buildLeafResult(nested.status, target, 'temporal_limit', safePath, {
            matched: nested.matched,
            missing: nested.missing,
            blocked: nested.blocked,
            reasonCode: nested.reasonCode,
            reasonCodes: nested.reasonCodes,
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    if (Array.isArray(cleanNode.starIds) && cleanNode.starIds.length > 0) {
        if (!cleanNode.starIds.every((sid) => typeof sid === 'string' && getStarById(sid))) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'UNKNOWN_STAR' }],
                reasonCode: 'UNKNOWN_STAR',
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const limitPalace = normChart.chart.palaces.find((p) => Number(p?.branchId) === tCtx.branchId);
        if (!limitPalace) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
                reasonCode: 'BLOCKED_OPERAND:temporal_limit',
                reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'TEMPORAL_CONTEXT_MISSING'],
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const atZone = cleanNode.at ?? 'target';
        if (typeof atZone !== 'string' || !ZONES.includes(atZone)) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: [{ leafPath: safePath, operand: String(atZone), reasonCode: 'CONVENTION_UNASSIGNED' }],
                reasonCode: 'CONVENTION_UNASSIGNED',
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const branches = zoneIds(limitPalace, atZone);
        const tuHoaSlots = cleanNode.starIds.filter((sid) => TU_HOA_SLOTS.includes(sid));
        const ordinaryIds = cleanNode.starIds.filter((sid) => !TU_HOA_SLOTS.includes(sid));
        if (tuHoaSlots.length > 0 && resolvedGates.d3TuHoaActive !== true) {
            return buildLeafResult(U, target, 'temporal_limit', safePath, {
                blocked: tuHoaSlots.map((sid) => ({ leafPath: safePath, operand: sid, reasonCode: 'BLOCKED_OPERAND:tu_hoa', contractId: D3_CONTRACT })),
                reasonCode: 'BLOCKED_OPERAND:tu_hoa',
                contractId: D7_CONTRACT,
                temporalActivation: INERT_TEMPORAL_ACTIVATION,
            });
        }
        const subResults = [];
        if (ordinaryIds.length > 0) {
            subResults.push(evalStarsQuantifiedInBranches(branches, ordinaryIds, 'all', normChart, target, 'temporal_limit', safePath));
        }
        for (const huaSlot of tuHoaSlots) {
            subResults.push(evaluateSingleHuaSlotD3({
                huaSlot,
                sourceStarId: null,
                branches,
                brightnessGrades: null,
                normChart,
                resolvedGates,
                target,
                op: 'temporal_limit',
                safePath,
            }));
        }
        const combinedStatus = kleeneAnd(subResults.map((r) => r.status));
        const matched = combinedStatus === M ? subResults.flatMap((r) => r.matched ?? []) : [];
        const missing = combinedStatus === U ? subResults.filter((r) => r.status === U).flatMap((r) => r.missing ?? []) : [];
        const blocked = combinedStatus === U ? subResults.filter((r) => r.status === U).flatMap((r) => r.blocked ?? []) : [];
        const reasonCode = combinedStatus === U
            ? (blocked[0]?.reasonCode ?? missing[0]?.reasonCode ?? subResults.find((r) => r.status === U)?.reasonCode ?? 'UNRESOLVED')
            : null;
        return buildLeafResult(combinedStatus, target, 'temporal_limit', safePath, {
            matched,
            missing,
            blocked,
            reasonCode,
            contractId: D7_CONTRACT,
            temporalActivation: INERT_TEMPORAL_ACTIVATION,
        });
    }

    return buildLeafResult(U, target, 'temporal_limit', safePath, {
        blocked: [{ leafPath: safePath, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
        reasonCode: 'BLOCKED_OPERAND:temporal_limit',
        reasonCodes: ['BLOCKED_OPERAND:temporal_limit', 'TEMPORAL_PREDICATE_UNSPECIFIED'],
        contractId: D7_CONTRACT,
        temporalActivation: INERT_TEMPORAL_ACTIVATION,
    });
}

// ---------- 3. V1 Leaf Delegation + Inert Spec-Probe Gates ----------

function evaluateProbeBrightnessLeaf(cleanNode, normChart, safePath) {
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    const palace = resolveTargetPalaceExt(normChart.chart, target);
    if (!palace) {
        return buildLeafResult(U, target, 'brightness', safePath, {
            missing: [{ leafPath: safePath, operand: String(target ?? 'target'), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
            reasonCode: 'FUNCTION_PALACE_UNKNOWN',
        });
    }
    const rawGrades = Array.isArray(cleanNode.grades)
        ? cleanNode.grades.map((g) => String(g).trim()).filter(Boolean)
        : String(cleanNode.grade ?? '').split('|').map((s) => s.trim()).filter(Boolean);
    if (rawGrades.length === 0 || !rawGrades.every((g) => VALID_BRIGHTNESS_GRADES.has(g))) {
        return buildLeafResult(U, target, 'brightness', safePath, {
            blocked: [{ leafPath: safePath, operand: String(cleanNode.grade ?? 'brightness'), reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED' }],
            reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED',
        });
    }
    const starId = cleanNode.starId ?? cleanNode.star ?? null;
    const starCat = typeof starId === 'string' ? getStarById(starId) : null;
    const table = starCat && Object.hasOwn(starStatus, starCat.displayName) ? starStatus[starCat.displayName] : null;
    if (!table) {
        return buildLeafResult(U, target, 'brightness', safePath, {
            blocked: [{ leafPath: safePath, operand: String(starId ?? 'brightness'), reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
            reasonCode: 'BRIGHTNESS_TABLE_MISSING',
        });
    }
    const bId = Number(palace.branchId);
    if (!placedBranchesOf(normChart.chart, starId).includes(bId)) {
        if (!normChart.known(starId)) {
            return buildLeafResult(U, target, 'brightness', safePath, {
                missing: [{ leafPath: safePath, operand: starId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
                reasonCode: 'STAR_PLACEMENT_MISSING',
            });
        }
        return buildLeafResult(N, target, 'brightness', safePath);
    }
    const actual = table[String(bId)];
    if (!VALID_BRIGHTNESS_GRADES.has(actual)) {
        return buildLeafResult(U, target, 'brightness', safePath, {
            blocked: [{ leafPath: safePath, operand: starId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
            reasonCode: 'BRIGHTNESS_TABLE_MISSING',
        });
    }
    return rawGrades.includes(actual)
        ? buildLeafResult(M, target, 'brightness', safePath, {
            matched: [{ leafPath: safePath, starId, grade: actual, palaceId: palace.id, branchId: bId }],
        })
        : buildLeafResult(N, target, 'brightness', safePath);
}

function evaluateProbeMarkerLeaf(cleanNode, normChart, safePath) {
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    if (!cleanNode.scope || cleanNode.scope === MARKER_SCOPE_UNSPECIFIED || !target) {
        return buildLeafResult(U, target, 'marker', safePath, {
            blocked: [{ leafPath: safePath, operand: (cleanNode.markers ?? []).join('+') || 'marker', reasonCode: 'BLOCKED_OPERAND:marker' }],
            reasonCode: 'BLOCKED_OPERAND:marker',
        });
    }
    const palace = resolveTargetPalaceExt(normChart.chart, target);
    if (!palace) {
        return buildLeafResult(U, target, 'marker', safePath, {
            missing: [{ leafPath: safePath, operand: target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
            reasonCode: 'FUNCTION_PALACE_UNKNOWN',
        });
    }
    const sc = scopedMarkerFacts(
        cleanNode,
        { chart: normChart.chart, known: normChart.known, markersKnown: normChart.markersKnown },
        safePath,
    );
    return buildLeafResult(sc.status, sc.target ?? target, 'marker', safePath, {
        matched: sc.matched ?? [],
        missing: sc.missing ?? [],
        blocked: sc.blocked ?? [],
        reasonCode: sc.status === U ? (sc.blocked?.[0]?.reasonCode ?? sc.missing?.[0]?.reasonCode ?? 'MARKER_FACT_MISSING') : null,
    });
}

function evaluateProbeTuHoaLeaf(cleanNode, normChart, assignmentMap, resolvedGates, safePath) {
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    if (!Array.isArray(cleanNode.starIds) || cleanNode.starIds.length === 0 || !cleanNode.starIds.every((s) => TU_HOA_SLOTS.includes(s))) {
        return buildLeafResult(U, target, 'tu_hoa', safePath, {
            blocked: [{ leafPath: safePath, operand: 'tu_hoa', reasonCode: 'INVALID_HUA_ID' }],
            reasonCode: 'INVALID_HUA_ID',
            contractId: D3_CONTRACT,
        });
    }
    const palace = resolveTargetPalaceExt(normChart.chart, target);
    if (!palace) {
        return buildLeafResult(U, target, 'tu_hoa', safePath, {
            missing: [{ leafPath: safePath, operand: String(target ?? 'target'), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
            reasonCode: 'FUNCTION_PALACE_UNKNOWN',
            contractId: D3_CONTRACT,
        });
    }
    const atSpec = cleanNode.at ?? 'target';
    const zone = resolveZoneSafe(atSpec, assignmentMap);
    if (!ZONES.includes(zone)) {
        const convOperand = typeof atSpec === 'object' && atSpec !== null ? String(atSpec.convention ?? 'at') : String(atSpec);
        return buildLeafResult(U, target, 'tu_hoa', safePath, {
            blocked: [{ leafPath: safePath, operand: convOperand, reasonCode: 'CONVENTION_UNASSIGNED' }],
            reasonCode: 'CONVENTION_UNASSIGNED',
            contractId: D3_CONTRACT,
        });
    }
    const branches = zoneIds(palace, zone);
    const subResults = cleanNode.starIds.map((huaSlot) =>
        evaluateSingleHuaSlotD3({
            huaSlot,
            sourceStarId: null,
            branches,
            brightnessGrades: null,
            normChart,
            resolvedGates,
            target,
            op: 'tu_hoa',
            safePath,
        }),
    );
    const status = cleanNode.quantifier === 'any'
        ? kleeneOr(subResults.map((s) => s.status))
        : kleeneAnd(subResults.map((s) => s.status));
    return buildLeafResult(status, target, 'tu_hoa', safePath, {
        matched: status === M ? subResults.flatMap((s) => s.matched) : [],
        missing: status === U ? subResults.flatMap((s) => s.missing) : [],
        blocked: status === U ? subResults.flatMap((s) => s.blocked) : [],
        reasonCode: status === U ? (subResults.find((s) => s.reasonCode)?.reasonCode ?? 'STAR_PLACEMENT_MISSING') : null,
        reasonCodes: status === U ? uniq(subResults.flatMap((s) => s.reasonCodes)) : [],
        profileScoped: resolvedGates.tuHoaProfileId !== null,
        ...(resolvedGates.tuHoaProfileId !== null ? { tuHoaProfileId: resolvedGates.tuHoaProfileId } : {}),
        contractId: D3_CONTRACT,
    });
}

function evaluateProbeSetStarInBranches(starId, branches, normChart, resolvedGates, target, op, safePath) {
    if (TU_HOA_SLOTS.includes(starId)) {
        return evaluateSingleHuaSlotD3({
            huaSlot: starId,
            sourceStarId: null,
            branches,
            brightnessGrades: null,
            normChart,
            resolvedGates,
            target,
            op,
            safePath,
        });
    }
    return evalStarsQuantifiedInBranches(branches, [starId], 'all', normChart, target, op, safePath);
}

function combineProbeLeafOutcomes(op, target, safePath, status, parts, resolvedGates, extra = {}) {
    return buildLeafResult(status, target, op, safePath, {
        matched: status === M ? parts.flatMap((p) => p.matched ?? []) : [],
        missing: status === U ? parts.filter((p) => p.status === U).flatMap((p) => p.missing ?? []) : [],
        blocked: status === U ? parts.filter((p) => p.status === U).flatMap((p) => p.blocked ?? []) : [],
        reasonCode: status === U
            ? (parts.find((p) => p.status === U && p.reasonCode)?.reasonCode ?? 'STAR_PLACEMENT_MISSING')
            : null,
        reasonCodes: status === U ? uniq(parts.filter((p) => p.status === U).flatMap((p) => p.reasonCodes ?? (p.reasonCode ? [p.reasonCode] : []))) : [],
        profileScoped: resolvedGates.tuHoaProfileId !== null,
        ...(resolvedGates.tuHoaProfileId !== null ? { tuHoaProfileId: resolvedGates.tuHoaProfileId } : {}),
        contractId: D3_CONTRACT,
        ...extra,
    });
}

function evaluateProbeTuHoaSetLeaf(op, cleanNode, normChart, assignmentMap, resolvedGates, safePath) {
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    const starIds = Array.isArray(cleanNode.starIds) ? cleanNode.starIds : [];
    const wrapBranchId = (id) => (((id - 1) % 12) + 12) % 12 + 1;

    if (op === 'star_on_branch') {
        const wantedChi = Array.isArray(cleanNode.branches) ? cleanNode.branches.map((b) => normalizeChi(b)) : [];
        const branches = DIA_CHI.slice(1)
            .map((chi, idx) => (wantedChi.includes(normalizeChi(chi)) ? idx + 1 : null))
            .filter((b) => b !== null);
        const parts = starIds.map((sid) => evaluateProbeSetStarInBranches(sid, branches, normChart, resolvedGates, null, op, safePath));
        const status = kleeneAnd(parts.map((p) => p.status));
        return combineProbeLeafOutcomes(op, null, safePath, status, parts, resolvedGates);
    }

    const palace = resolveTargetPalaceExt(normChart.chart, target);
    if (!palace) {
        return buildLeafResult(U, target, op, safePath, {
            missing: [{ leafPath: safePath, operand: String(target ?? 'target'), reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
            reasonCode: 'FUNCTION_PALACE_UNKNOWN',
            contractId: D3_CONTRACT,
        });
    }

    if (op === 'flank_split') {
        if (starIds.length !== 2) {
            return buildLeafResult(U, target, op, safePath, {
                blocked: [{ leafPath: safePath, operand: 'flank_split', reasonCode: 'INVALID_LEAF' }],
                reasonCode: 'INVALID_LEAF',
                contractId: D3_CONTRACT,
            });
        }
        const left = [wrapBranchId(Number(palace.branchId) - 1)];
        const right = [wrapBranchId(Number(palace.branchId) + 1)];
        const [a, b] = starIds;
        const aL = evaluateProbeSetStarInBranches(a, left, normChart, resolvedGates, target, op, safePath);
        const bR = evaluateProbeSetStarInBranches(b, right, normChart, resolvedGates, target, op, safePath);
        const aR = evaluateProbeSetStarInBranches(a, right, normChart, resolvedGates, target, op, safePath);
        const bL = evaluateProbeSetStarInBranches(b, left, normChart, resolvedGates, target, op, safePath);
        const ord1 = kleeneAnd([aL.status, bR.status]);
        const ord2 = kleeneAnd([aR.status, bL.status]);
        const status = kleeneOr([ord1, ord2]);
        const parts = ord1 === M ? [aL, bR] : ord2 === M ? [aR, bL] : [aL, bR, aR, bL];
        return combineProbeLeafOutcomes(op, target, safePath, status, parts, resolvedGates);
    }

    if (op === 'flank_any') {
        const sides = [[wrapBranchId(Number(palace.branchId) - 1)], [wrapBranchId(Number(palace.branchId) + 1)]];
        const sideResults = sides.map((sideBranches) => {
            const perStar = starIds.map((sid) => evaluateProbeSetStarInBranches(sid, sideBranches, normChart, resolvedGates, target, op, safePath));
            return { status: kleeneOr(perStar.map((p) => p.status)), perStar };
        });
        const status = kleeneAnd(sideResults.map((s) => s.status));
        const parts = sideResults.flatMap((s) => (status === M ? s.perStar.filter((p) => p.status === M) : s.status === U ? s.perStar : []));
        return combineProbeLeafOutcomes(op, target, safePath, status, parts, resolvedGates);
    }

    const atSpec = cleanNode.at ?? 'target';
    const zone = resolveZoneSafe(atSpec, assignmentMap);
    if (!ZONES.includes(zone)) {
        const convOperand = typeof atSpec === 'object' && atSpec !== null ? String(atSpec.convention ?? 'at') : String(atSpec);
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: convOperand, reasonCode: 'CONVENTION_UNASSIGNED' }],
            reasonCode: 'CONVENTION_UNASSIGNED',
            contractId: D3_CONTRACT,
        });
    }
    const branches = zoneIds(palace, zone);
    const parts = starIds.map((sid) => evaluateProbeSetStarInBranches(sid, branches, normChart, resolvedGates, target, op, safePath));

    if (op === 'cluster') {
        const minCount = Number.isInteger(cleanNode.min) ? cleanNode.min : 1;
        const hits = parts.filter((p) => p.status === M);
        const unknowns = parts.filter((p) => p.status === U);
        const status = hits.length >= minCount ? M : hits.length + unknowns.length < minCount ? N : U;
        return combineProbeLeafOutcomes(op, target, safePath, status, status === M ? hits : unknowns, resolvedGates, { count: hits.length });
    }

    // stars_in_zone
    const status = cleanNode.quantifier === 'any'
        ? kleeneOr(parts.map((p) => p.status))
        : kleeneAnd(parts.map((p) => p.status));
    return combineProbeLeafOutcomes(op, target, safePath, status, parts, resolvedGates);
}

/**
 * Evaluates all 12 V1 leaf operators (`branch`, `stars_in_zone`, `no_major`, `flank_split`, `flank_any`,
 * `cluster`, `star_on_branch`, `brightness`, `marker`, `tu_hoa`, `undefined_set`, `unresolved`).
 * Delegates directly to `formationsV3/leaves.js` `evaluateFormationTree` when gates are inactive for 100% V1 parity,
 * and activates `d1BrightnessActive` / `d3TuHoaActive` / `sp01MarkerActive` ONLY when `gates.__probeVerified === true`.
 */
export function evaluateV1LeafInExtContext(node, extChartData, assignment, gates, path = '$') {
    const safePath = typeof path === 'string' && path.length > 0 ? path : '$';
    const sanitized = sanitizeValueBounded(node);
    if (!sanitized.ok || !sanitized.value || typeof sanitized.value !== 'object' || Array.isArray(sanitized.value)) {
        const code = sanitized.reasonCode ?? 'INVALID_LEAF';
        return buildLeafResult(U, null, 'invalid_v1_leaf', safePath, {
            blocked: [{ leafPath: safePath, operand: 'node', reasonCode: code }],
            reasonCode: code,
        });
    }
    const cleanNode = sanitized.value;
    const op = cleanNode.op;
    const target = typeof cleanNode.target === 'string' ? cleanNode.target : null;
    if (typeof op !== 'string' || !V1_LEAF_OP_SET.has(op)) {
        return buildLeafResult(U, target, String(op ?? 'unknown'), safePath, {
            blocked: [{ leafPath: safePath, operand: String(op ?? 'unknown'), reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
        });
    }

    const normChart = normalizeExtChartData(extChartData);
    if (!normChart.ok) {
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: 'chart', reasonCode: normChart.reasonCode }],
            reasonCode: normChart.reasonCode,
        });
    }

    const assignRes = sanitizeAssignment(assignment);
    if (!assignRes.ok) {
        return buildLeafResult(U, target, op, safePath, {
            blocked: [{ leafPath: safePath, operand: 'assignment', reasonCode: 'INVALID_LEAF' }],
            reasonCode: 'INVALID_LEAF',
        });
    }

    const calCertV1 = checkChartCalendarCertainty(normChart.chart, normChart.provenance);
    if (!calCertV1.ok && op !== 'undefined_set' && op !== 'unresolved') {
        const resolvedForCal = resolveExtGates(gates);
        const hasTuHoaOperand = ['stars_in_zone', 'flank_split', 'flank_any', 'cluster', 'star_on_branch'].includes(op)
            && Array.isArray(cleanNode.starIds)
            && cleanNode.starIds.some((sid) => TU_HOA_SLOTS.includes(sid));
        const gateBlockedFirst =
            (op === 'brightness' && !(resolvedForCal.probeVerified === true && resolvedForCal.d1BrightnessActive === true)) ||
            (op === 'marker' && !(resolvedForCal.probeVerified === true && resolvedForCal.sp01MarkerActive === true)) ||
            ((op === 'tu_hoa' || hasTuHoaOperand) && !(resolvedForCal.probeVerified === true && resolvedForCal.d3TuHoaActive === true));
        if (!gateBlockedFirst) {
            return buildLeafResult(U, target, op, safePath, {
                blocked: [{ leafPath: safePath, operand: 'calendar', reasonCode: calCertV1.reasonCode }],
                reasonCode: calCertV1.reasonCode,
            });
        }
    }

    // EXT-01 strict uniqueness & thanPalaceId consistency guard on 'than'.
    if (target === 'than') {
        const thans = (normChart.chart.palaces ?? []).filter((p) => p?.isThan === true);
        const thanIdMismatch = thans.length === 1
            && normChart.chart.thanPalaceId != null
            && String(thans[0].id ?? thans[0].branchId) !== String(normChart.chart.thanPalaceId);
        if ((thans.length !== 1 || thanIdMismatch) && op !== 'undefined_set' && op !== 'unresolved') {
            if (op === 'brightness' || op === 'marker' || op === 'tu_hoa') {
                const probeGates = resolveExtGates(gates);
                const probeOn = probeGates.probeVerified === true && (
                    (op === 'brightness' && probeGates.d1BrightnessActive === true) ||
                    (op === 'marker' && probeGates.sp01MarkerActive === true) ||
                    (op === 'tu_hoa' && probeGates.d3TuHoaActive === true)
                );
                if (probeOn) {
                    return buildLeafResult(U, 'than', op, safePath, {
                        missing: [{ leafPath: safePath, operand: 'than', reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
                        reasonCode: 'FUNCTION_PALACE_UNKNOWN',
                    });
                }
            } else {
                return buildLeafResult(U, 'than', op, safePath, {
                    missing: [{ leafPath: safePath, operand: 'than', reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
                    reasonCode: 'FUNCTION_PALACE_UNKNOWN',
                });
            }
        }
    }

    // Inert spec-probe gate evaluation ONLY when gates.__probeVerified === true (strictly verified).
    const resolvedGates = resolveExtGates(gates);
    if (resolvedGates.probeVerified === true) {
        if (op === 'brightness' && resolvedGates.d1BrightnessActive === true) {
            return evaluateProbeBrightnessLeaf(cleanNode, normChart, safePath);
        }
        if (op === 'marker' && resolvedGates.sp01MarkerActive === true) {
            return evaluateProbeMarkerLeaf(cleanNode, normChart, safePath);
        }
        if (op === 'tu_hoa' && resolvedGates.d3TuHoaActive === true) {
            return evaluateProbeTuHoaLeaf(cleanNode, normChart, assignRes.map, resolvedGates, safePath);
        }
        if (
            resolvedGates.d3TuHoaActive === true
            && ['stars_in_zone', 'flank_split', 'flank_any', 'cluster', 'star_on_branch'].includes(op)
            && Array.isArray(cleanNode.starIds)
            && cleanNode.starIds.some((sid) => TU_HOA_SLOTS.includes(sid))
        ) {
            return evaluateProbeTuHoaSetLeaf(op, cleanNode, normChart, assignRes.map, resolvedGates, safePath);
        }
    }

    // Default / inactive path: delegate directly to formationsV3/leaves.js evaluateFormationTree for exact V1 parity.
    const v1ChartData = {
        chart: normChart.chart,
        known: normChart.known,
        markersKnown: normChart.markersKnown,
    };
    const v1Out = evaluateFormationTree(cleanNode, v1ChartData, assignRes.map, safePath);
    const inferredTarget = v1Out.trace?.[0]?.target ?? target;
    return buildLeafResult(v1Out.status, inferredTarget, op, safePath, {
        matched: v1Out.matched,
        missing: v1Out.missing,
        blocked: v1Out.blocked,
        trace: v1Out.trace,
        anchors: v1Out.anchors,
        reasonCode: v1Out.status === U
            ? (v1Out.blocked?.[0]?.reasonCode ?? v1Out.missing?.[0]?.reasonCode ?? 'UNRESOLVED')
            : null,
    });
}

// ---------- 4. EXT-01: verifyExt01ThanAnchorIntegration ----------

const SYNTH_EXT01_THAN_ONLY_DEF = deepFreeze({
    definitionId: 'SYNTH-EXT01-THAN-ONLY-PROBE',
    formationId: 'synthetic_ext01_than_only_probe',
    name: 'synthetic_ext01_than_only_probe',
    usage: 'synthetic_test_fixture',
    anchors: ['than'],
    readings: [{
        readingId: 'R_THAN',
        origin: 'SYNTHETIC',
        evidenceRef: 'EXT-01-than-only-probe',
        condition: { op: 'branch', target: 'than', branches: [...ALL_12_BRANCH_NAMES] },
        exclusion: null,
    }],
    qualifiers: [],
    grades: [],
    limitations: [],
    unencodedClauses: [],
    formulaRef: null,
    readingRelation: null,
});

const SYNTH_EXT01_MENH_THAN_DEF = deepFreeze({
    definitionId: 'SYNTH-EXT01-MENH-THAN-PROBE',
    formationId: 'synthetic_ext01_menh_than_probe',
    name: 'synthetic_ext01_menh_than_probe',
    usage: 'synthetic_test_fixture',
    anchors: ['menh', 'than'],
    readings: [{
        readingId: 'R_MENH_THAN',
        origin: 'SYNTHETIC',
        evidenceRef: 'EXT-01-menh-than-probe',
        condition: {
            op: 'and',
            items: [
                { op: 'branch', target: 'menh', branches: [...ALL_12_BRANCH_NAMES] },
                { op: 'branch', target: 'than', branches: [...ALL_12_BRANCH_NAMES] },
            ],
        },
        exclusion: null,
    }],
    qualifiers: [],
    grades: [],
    limitations: [],
    unencodedClauses: [],
    formulaRef: null,
    readingRelation: null,
});

/**
 * Verifies (without reimplementing) PR #741 `'than'` anchor support in `formationsV3/definitions.js`,
 * `formationsV3/evaluate.js`, and `releasedSynthesisSections.js` `buildFormationLinkage` on `chart`.
 */
export function verifyExt01ThanAnchorIntegration(chart) {
    const valThanOnly = validateFormationDefinition(SYNTH_EXT01_THAN_ONLY_DEF, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    const valMenhThan = validateFormationDefinition(SYNTH_EXT01_MENH_THAN_DEF, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    const definitionsAcceptsThanAnchor = valThanOnly.valid === true && valMenhThan.valid === true;
    const definitionsAcceptsThanTarget = valThanOnly.valid === true;

    const failClosed = (status, reasonCode, extra = {}) => deepFreeze({
        valid: false,
        status,
        reasonCode,
        definitionsAcceptsThanAnchor,
        definitionsAcceptsThanTarget,
        thanBranchId: null,
        thanBranchName: null,
        thanFunctionId: null,
        menhBranchId: null,
        coResidesWithMenh: false,
        evaluation: null,
        palaceLinksCoverage: null,
        interpretationAllowed: false,
        publication: 'WITHHELD',
        ...extra,
    });

    if (!chart || typeof chart !== 'object' || types.isProxy(chart) || Array.isArray(chart)) {
        return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
    }

    const inspected = inspectFormationChart(chart);
    let candidateChart = inspected ? inspected.chart : chart;
    let candidateProvenance = inspected ? inspected.provenance : null;
    if (!inspected && candidateChart && typeof candidateChart === 'object' && !types.isProxy(candidateChart) && !Array.isArray(candidateChart)) {
        if (hasAnyAccessorOrForbiddenKey(candidateChart)) {
            return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
        }
        const provProp = safeOwn(candidateChart, 'provenance');
        if (!provProp.ok) {
            return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
        }
        if (provProp.present && provProp.value && isPlainRecordObj(provProp.value) && !hasAnyAccessorOrForbiddenKey(provProp.value)) {
            candidateProvenance = provProp.value;
        }
        const nestedChart = safeOwn(candidateChart, 'chart');
        if (!nestedChart.ok) {
            return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
        }
        if (nestedChart.present && nestedChart.value && typeof nestedChart.value === 'object') {
            candidateChart = nestedChart.value;
        }
    }
    if (!isPlainRecordObj(candidateChart) || hasDeepHostileChartGraph(candidateChart)) {
        return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
    }

    let safeChart;
    try {
        safeChart = structuredClone(candidateChart);
    } catch {
        return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
    }
    if (!safeChart || safeChart.ok !== true || !Array.isArray(safeChart.palaces) || safeChart.palaces.length !== 12) {
        return failClosed('NOT_EVALUABLE', 'CHART_INVALID');
    }

    const calCert = checkChartCalendarCertainty(safeChart, candidateProvenance);
    if (!calCert.ok) {
        return failClosed('UNRESOLVED', calCert.reasonCode);
    }

    const thanPalaces = safeChart.palaces.filter((p) => p?.isThan === true);
    if (thanPalaces.length !== 1) {
        return failClosed(
            'UNRESOLVED',
            thanPalaces.length === 0 ? 'THAN_PALACE_MISSING' : 'THAN_PALACE_AMBIGUOUS',
            { thanPalaceCount: thanPalaces.length },
        );
    }

    const thanPalace = thanPalaces[0];
    const queryThanPalace = getPalaceByFunction(safeChart, 'than');
    const thanBranchId = Number(thanPalace.branchId);
    const thanBranchName = typeof thanPalace.branchName === 'string' ? thanPalace.branchName : null;
    const thanFunctionId = typeof thanPalace.functionId === 'string' ? thanPalace.functionId : null;
    const menhPalace = getPalaceByFunction(safeChart, 'menh');
    const menhBranchId = menhPalace ? Number(menhPalace.branchId) : null;
    const coResidesWithMenh = Boolean(
        thanFunctionId === 'menh' || (Number.isInteger(menhBranchId) && thanBranchId === menhBranchId),
    );

    let prep = prepareFormationChart({ chart: safeChart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prep.valid) {
        const castStarIds = safeChart.byStarId && typeof safeChart.byStarId === 'object' && !Array.isArray(safeChart.byStarId)
            ? Object.keys(safeChart.byStarId)
            : [];
        prep = prepareFormationChart({
            chart: safeChart,
            provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds, markersCast: true },
        });
    }
    if (!prep.valid) {
        return failClosed('NOT_EVALUABLE', prep.errors[0]?.code ?? 'CHART_INVALID', {
            thanBranchId: Number.isInteger(thanBranchId) ? thanBranchId : null,
            thanBranchName,
            thanFunctionId,
            menhBranchId,
            coResidesWithMenh,
        });
    }

    const completeSyntheticSources = new Map([
        [SYNTH_EXT01_THAN_ONLY_DEF.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }],
        [SYNTH_EXT01_MENH_THAN_DEF.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }],
    ]);

    const evalThanOnlyWithSource = evaluateFormation(SYNTH_EXT01_THAN_ONLY_DEF.definitionId, prep.handle, {
        definitions: [SYNTH_EXT01_THAN_ONLY_DEF],
        sources: completeSyntheticSources,
    });
    const evalThanOnlyWithoutSource = evaluateFormation(SYNTH_EXT01_THAN_ONLY_DEF.definitionId, prep.handle, {
        definitions: [SYNTH_EXT01_THAN_ONLY_DEF],
        sources: new Map(),
    });
    const evalMenhThanWithSource = evaluateFormation(SYNTH_EXT01_MENH_THAN_DEF.definitionId, prep.handle, {
        definitions: [SYNTH_EXT01_MENH_THAN_DEF],
        sources: completeSyntheticSources,
    });

    const nonMatchingBranches = ALL_12_BRANCH_NAMES.filter((b) => normalizeChi(b) !== normalizeChi(thanBranchName ?? ''));
    const negProbeDef = deepFreeze({
        ...SYNTH_EXT01_THAN_ONLY_DEF,
        definitionId: 'SYNTH-EXT01-THAN-NEG-PROBE',
        formationId: 'synthetic_ext01_than_neg_probe',
        name: 'synthetic_ext01_than_neg_probe',
        readings: [{
            readingId: 'R_THAN_NEG',
            origin: 'SYNTHETIC',
            evidenceRef: 'EXT-01-than-neg-probe',
            condition: { op: 'branch', target: 'than', branches: nonMatchingBranches },
            exclusion: null,
        }],
    });
    const evalThanNegative = evaluateFormation(negProbeDef.definitionId, prep.handle, {
        definitions: [negProbeDef],
        sources: new Map([[negProbeDef.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]]),
    });

    const toLinkageRow = (evalOut, def) => ({
        definitionId: evalOut.definitionId,
        formationId: evalOut.formationId ?? null,
        name: def.name,
        usage: evalOut.usage ?? def.usage,
        status: evalOut.status,
        anchors: [...def.anchors],
        matchedAnchors: [...(evalOut.matchedAnchors ?? [])],
        reasonCodes: [...(evalOut.reasonCodes ?? [])],
    });

    const linkageThanOnly = buildFormationLinkage(safeChart, () => ({
        status: 'EVALUATED',
        reasonCodes: [],
        results: [toLinkageRow(evalThanOnlyWithSource, SYNTH_EXT01_THAN_ONLY_DEF)],
    }));
    const linkageMenhThan = buildFormationLinkage(safeChart, () => ({
        status: 'EVALUATED',
        reasonCodes: [],
        results: [toLinkageRow(evalMenhThanWithSource, SYNTH_EXT01_MENH_THAN_DEF)],
    }));

    const thanOnlyLinkedPalaceIds = Object.entries(linkageThanOnly.palaceLinks ?? {})
        .filter(([, rows]) => Array.isArray(rows) && rows.length > 0)
        .map(([fnId]) => fnId);
    const menhThanLinkedPalaceIds = Object.entries(linkageMenhThan.palaceLinks ?? {})
        .filter(([, rows]) => Array.isArray(rows) && rows.length > 0)
        .map(([fnId]) => fnId);

    const allLinkageItemsLocked = [...(linkageThanOnly.items ?? []), ...(linkageMenhThan.items ?? [])]
        .every((item) => item.interpretationAllowed === false && item.interpretation === null && item.structureOnly === true);

    return deepFreeze({
        valid: Boolean(
            definitionsAcceptsThanAnchor &&
            definitionsAcceptsThanTarget &&
            queryThanPalace?.id === thanPalace.id &&
            allLinkageItemsLocked &&
            linkageThanOnly.interpretationAllowed === false &&
            linkageMenhThan.interpretationAllowed === false,
        ),
        status: 'VERIFIED',
        reasonCode: null,
        definitionsAcceptsThanAnchor,
        definitionsAcceptsThanTarget,
        chartQueryMatchesIsThan: queryThanPalace?.id === thanPalace.id,
        thanBranchId,
        thanBranchName,
        thanFunctionId,
        menhBranchId,
        coResidesWithMenh,
        evaluation: {
            thanOnlyStatusWithSource: evalThanOnlyWithSource.status,
            thanOnlyStatusWithoutSource: evalThanOnlyWithoutSource.status,
            thanOnlyMatchedAnchors: [...evalThanOnlyWithSource.matchedAnchors],
            thanNegativeStatus: evalThanNegative.status,
            menhThanStatusWithSource: evalMenhThanWithSource.status,
            menhThanMatchedAnchors: [...evalMenhThanWithSource.matchedAnchors],
            interpretationAllowed: false,
        },
        palaceLinksCoverage: {
            linkageStatus: linkageThanOnly.status,
            palaceLinkKeys: Object.keys(linkageThanOnly.palaceLinks ?? {}),
            hasThanKeyInPalaceLinks: Object.hasOwn(linkageThanOnly.palaceLinks ?? {}, 'than'),
            thanOnlyItemsRetainedCount: (linkageThanOnly.items ?? []).length,
            thanOnlyLinkedPalaceIds,
            thanOnlyTotalPalaceLinksCount: Object.values(linkageThanOnly.palaceLinks ?? {}).flat().length,
            thanHostPalaceLinkedForThanOnly: thanFunctionId ? thanOnlyLinkedPalaceIds.includes(thanFunctionId) : false,
            menhThanLinkedPalaceIds,
            thanHostPalaceLinkedForMenhThan: thanFunctionId ? menhThanLinkedPalaceIds.includes(thanFunctionId) : false,
            d2WithheldStatus: linkageThanOnly.d2Authority?.proseEligibility === 'WITHHELD' ? 'WITHHELD' : 'UNEXPECTED',
            interpretationAllowed: false,
        },
        interpretationAllowed: false,
        publication: 'WITHHELD',
    });
}
