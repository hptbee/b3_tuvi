// Isolated Formation AST V3-ext tree, single-definition, batch, and inert spec-probe evaluator.
// Pure deterministic structural evaluation: zero runtime/route wiring, zero numeric scoring or polarity netting,
// zero automatic catalog promotion, publication strictly WITHHELD, interpretationAllowed strictly false.

import { types } from 'node:util';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { evaluateRule } from '../../src/engine/ruleEngine.js';
import { formulaByName, resolveRuntime } from '../../src/data/formulaV1.mjs';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { TU_HOA_SLOTS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { carriersByProfile } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { classifyApplicability } from '../../src/knowledge/semantics/interpretationV3/applicability.js';
import { resolveRuleE } from '../../src/knowledge/semantics/interpretationV3/peers.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot, mergeConventionOutcomes, mergeReadings, capBySource } from '../../src/knowledge/semantics/formationsV3/status.js';
import {
    FORMATION_DEFINITIONS_V1,
    FORMATION_CONVENTIONS_V1,
    FORMATION_RELATIONS_V1,
    validateFormationConvention,
    validateFormationRelation,
} from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { normalizeEvidence, isFormationEvidenceTable, getFormationEvidence } from '../../src/knowledge/semantics/formationsV3/sources.js';
import {
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS,
    TRUSTED_FORMATION_RELATIONS,
} from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { formationChartRecord } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';

import {
    SCHEMA_ID_V3_EXT,
    TREE_LIMITS_V3_EXT,
    V1_LEAF_OPS,
    TARGET_IDS_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    QUARANTINED_SCHOOL_PROFILE_ID,
    GOVERNANCE_LOCKS_V3_EXT,
    guardSafePlainData,
    validateSchoolProfileId,
    conventionIdsOfV3Ext,
    validateTreeV3Ext,
    validateDefinitionV3Ext,
    createInertSpecProbeToken,
    isInertSpecProbeToken,
    resolveV3ExtAuthorityGates,
} from './schemaAndAuthority.js';

import {
    BASIC_EXT_LEAF_OPS,
    prepareFormationChartV3Ext,
    formationChartRecordV3Ext,
    resolveTargetPalaceV3Ext,
    evaluateBasicExtLeaf,
} from './operatorsBasicExt.js';

import {
    INACTIVE_EXT_GATES,
    createSpecProbeGates,
    resolveExtGates,
    evaluateTuHoaOnStarLeaf,
    evaluateTemporalLimitLeaf,
    evaluateV1LeafInExtContext,
} from './operatorsGatedExt.js';

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function safeProp(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj) || FORBIDDEN_PROTO_KEYS.has(key)) {
        return { ok: false, present: false, value: undefined };
    }
    try {
        const d = Object.getOwnPropertyDescriptor(obj, key);
        if (!d) return { ok: true, present: false, value: undefined };
        if (d.get !== undefined || d.set !== undefined) return { ok: false, present: true, value: undefined };
        return { ok: true, present: true, value: d.value };
    } catch {
        return { ok: false, present: false, value: undefined };
    }
}

function hasHostileOwnProps(obj, { allowNonPlainProto = false } = {}) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const ownProto = Object.getPrototypeOf(obj);
        if (!allowNonPlainProto && ownProto !== Object.prototype && ownProto !== null) {
            return true;
        }
        let cursor = obj;
        let depth = 0;
        while (cursor !== null && cursor !== Object.prototype) {
            if (types.isProxy(cursor) || ++depth > 8) return true;
            for (const k of Object.getOwnPropertyNames(cursor)) {
                if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
                const d = Object.getOwnPropertyDescriptor(cursor, k);
                if (!d || d.get !== undefined || d.set !== undefined) return true;
            }
            for (const s of Object.getOwnPropertySymbols(cursor)) {
                const d = Object.getOwnPropertyDescriptor(cursor, s);
                if (!d || d.get !== undefined || d.set !== undefined) return true;
            }
            cursor = Object.getPrototypeOf(cursor);
            if (allowNonPlainProto && cursor === Map.prototype) break;
        }
        return false;
    } catch {
        return true;
    }
}

function isSafeDenseArray(arr, maxLen = 1024) {
    if (!Array.isArray(arr) || types.isProxy(arr) || arr.length > maxLen) return false;
    try {
        for (let i = 0; i < arr.length; i += 1) {
            const d = Object.getOwnPropertyDescriptor(arr, i);
            if (!d || d.get !== undefined || d.set !== undefined) return false;
        }
        return true;
    } catch {
        return false;
    }
}

const deepFreeze = (x, seen = new WeakSet()) => {
    if (x !== null && typeof x === 'object' && !seen.has(x)) {
        seen.add(x);
        if (!Object.isFrozen(x)) {
            Object.values(x).forEach((v) => deepFreeze(v, seen));
            Object.freeze(x);
        }
    }
    return x;
};

const uniq = (list) => [...new Set(list)];
const unionSorted = (lists) => [...new Set(lists.flat())].sort();
const dedupeRows = (rows) => {
    const seen = new Set();
    return rows.filter((row) => {
        const k = JSON.stringify(row);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
};

const MAX_ASSIGNMENTS = 16;
const MAX_BATCH_DEFINITIONS = 64;
const SYNTHETIC = 'synthetic_test_fixture';

const BASIC_EXT_SET = new Set(BASIC_EXT_LEAF_OPS);
const V1_LEAF_SET = new Set(V1_LEAF_OPS);
const TARGET_ID_SET = new Set(TARGET_IDS_EXT);
const HUA_SLOT_SET = new Set(TU_HOA_SLOTS);
const STAR_BY_ID = new Map(listCatalogStars().map((s) => [s.starId, s]));

const TRUSTED_V1_DEF_MAP = new Map(TRUSTED_FORMATION_DEFINITIONS.map((def) => [def.definitionId, def]));
const TRUSTED_V1_SET = new Set([
    ...TRUSTED_FORMATION_DEFINITIONS,
    ...TRUSTED_FORMATION_CONVENTIONS,
    ...TRUSTED_FORMATION_RELATIONS,
]);

const VALIDATED_TRUSTED_DEFS = new WeakSet();
for (const def of TRUSTED_FORMATION_DEFINITIONS) {
    const check = validateDefinitionV3Ext(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!check.valid) {
        throw new Error(`FORMATION_DEFINITION_V3_EXT_BOOTSTRAP_INVALID:${def.definitionId}`);
    }
    VALIDATED_TRUSTED_DEFS.add(def);
}

function emptyAnchors() {
    return { matched: [], unresolved: [], targets: [], anyUnresolved: [] };
}

function blockedNodeResult(at, op, operand, reasonCode, target = null) {
    return {
        status: U,
        target,
        op,
        matched: [],
        missing: [],
        blocked: [{ leafPath: at, operand, reasonCode }],
        reasonCode,
        anchors: {
            matched: [],
            unresolved: target ? [target] : [],
            targets: target ? [target] : [],
            anyUnresolved: [target ?? '*'],
        },
    };
}

function buildLeafGatesFromResolvedAuthority(authGates, tuHoaProfileId = null) {
    const effectiveProfileId =
        authGates.isInertSpecProbe === true && typeof tuHoaProfileId === 'string' && tuHoaProfileId.length > 0
            ? tuHoaProfileId
            : null;
    const activeAny =
        authGates.d1BrightnessActive === true ||
        authGates.d3TuHoaActive === true ||
        authGates.sp01MarkerActive === true ||
        authGates.d7TemporalAdopted === true ||
        effectiveProfileId !== null;

    if (!activeAny && authGates.isInertSpecProbe !== true) {
        return INACTIVE_EXT_GATES;
    }

    return createSpecProbeGates({
        d1BrightnessActive: authGates.d1BrightnessActive === true,
        d3TuHoaActive: authGates.d3TuHoaActive === true,
        sp01MarkerActive: authGates.sp01MarkerActive === true,
        d7TemporalAdopted: authGates.d7TemporalAdopted === true,
        ...(effectiveProfileId !== null ? { tuHoaProfileId: effectiveProfileId } : {}),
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

function inspectChartObjectCalendarCertainty(chart, prov = null, bc = null) {
    if (!chart || typeof chart !== 'object' || types.isProxy(chart) || Array.isArray(chart) || hasHostileOwnProps(chart)) {
        return { ok: true, reasonCode: null };
    }
    const readSafe = (obj, k) => {
        if (!obj || typeof obj !== 'object' || types.isProxy(obj)) return { ok: true, present: false, value: undefined };
        return safeProp(obj, k);
    };
    const lunarProp = readSafe(chart, 'lunar');
    const lunarObj = lunarProp.ok && isPlainRecordObj(lunarProp.value) && !hasHostileOwnProps(lunarProp.value) ? lunarProp.value : null;
    if (
        readSafe(prov, 'lunarYearUncertain').value === true ||
        readSafe(prov, 'calendarBoundaryUncertain').value === true ||
        readSafe(bc, 'lunarYearUncertain').value === true ||
        readSafe(bc, 'calendarBoundaryUncertain').value === true ||
        readSafe(chart, 'lunarYearUncertain').value === true ||
        readSafe(chart, 'calendarBoundaryUncertain').value === true ||
        readSafe(lunarObj, 'yearBoundaryUncertain').value === true ||
        readSafe(lunarObj, 'lunarYearUncertain').value === true ||
        readSafe(lunarObj, 'calendarBoundaryUncertain').value === true
    ) {
        return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const inpProp = readSafe(chart, 'input');
    if (!inpProp.ok) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (inpProp.present && inpProp.value !== undefined && inpProp.value !== null) {
        if (!isPlainRecordObj(inpProp.value) || hasHostileOwnProps(inpProp.value)) {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        const day = readSafe(inpProp.value, 'day').value;
        const month = readSafe(inpProp.value, 'month').value;
        const year = readSafe(inpProp.value, 'year').value;
        const hasDateInput =
            (day !== undefined && day !== null) ||
            (month !== undefined && month !== null) ||
            (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(year) &&
                Number.isSafeInteger(month) &&
                Number.isSafeInteger(day) &&
                isB3LunarYearUncertain({ year, month, day })
            ) {
                return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ year, month, day });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
        }
    }
    const calProp = readSafe(chart, 'calendar');
    if (!calProp.ok) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    if (calProp.present && calProp.value !== undefined && calProp.value !== null) {
        if (!isPlainRecordObj(calProp.value) || hasHostileOwnProps(calProp.value)) {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        const cert = readSafe(calProp.value, 'certainty').value;
        if (cert === 'BOUNDARY_UNCERTAIN') {
            return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        if (cert !== undefined && cert !== 'COMPUTED') {
            return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
    }
    const directCert = readSafe(chart, 'calendarCertainty');
    if (!directCert.ok || (directCert.present && directCert.value !== undefined && directCert.value !== 'COMPUTED')) {
        return { ok: false, reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    return { ok: true, reasonCode: null };
}

function inspectPreparedExtRecordCalendar(rec) {
    const factCert = rec?.extFacts?.calendarCertainty;
    if (factCert && factCert.evaluable === false) {
        return {
            ok: false,
            reasonCode: factCert.reasonCode ?? 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    return inspectChartObjectCalendarCertainty(rec?.chart, rec?.provenance, rec?.birthContext);
}

function inspectRawOrPreparedCalendarV3Ext(chartOrHandle, depth = 0, seen = new Set()) {
    if (chartOrHandle === null || typeof chartOrHandle !== 'object' || types.isProxy(chartOrHandle) || Array.isArray(chartOrHandle)) {
        return { ok: true, reasonCode: null };
    }
    if (seen.has(chartOrHandle)) {
        return { ok: false, reasonCode: 'CIRCULAR_INPUT' };
    }
    if (depth > 4) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART' };
    }
    const extRec = formationChartRecordV3Ext(chartOrHandle);
    if (extRec) {
        return inspectPreparedExtRecordCalendar(extRec);
    }
    const v1Rec = formationChartRecord(chartOrHandle);
    if (v1Rec) {
        return inspectChartObjectCalendarCertainty(v1Rec.chart, v1Rec.provenance, null);
    }
    if (hasHostileOwnProps(chartOrHandle)) {
        return { ok: true, reasonCode: null };
    }
    seen.add(chartOrHandle);
    try {
        const hProp = safeProp(chartOrHandle, 'handle');
        if (hProp.ok && hProp.present && hProp.value && typeof hProp.value === 'object' && !types.isProxy(hProp.value)) {
            const nestedCheck = inspectRawOrPreparedCalendarV3Ext(hProp.value, depth + 1, seen);
            if (!nestedCheck.ok) return nestedCheck;
        }
        const cProp = safeProp(chartOrHandle, 'chart');
        const pProp = safeProp(chartOrHandle, 'provenance');
        const bProp = safeProp(chartOrHandle, 'birthContext');
        if (cProp.ok && cProp.present && cProp.value && typeof cProp.value === 'object') {
            const prov = pProp.ok && isPlainRecordObj(pProp.value) && !hasHostileOwnProps(pProp.value) ? pProp.value : null;
            const bc = bProp.ok && isPlainRecordObj(bProp.value) && !hasHostileOwnProps(bProp.value) ? bProp.value : null;
            return inspectChartObjectCalendarCertainty(cProp.value, prov, bc);
        }
        return inspectChartObjectCalendarCertainty(chartOrHandle, null, null);
    } finally {
        seen.delete(chartOrHandle);
    }
}

function normalizeChartHandleForExt(chartOrHandle, fallbackSchoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID) {
    if (chartOrHandle === null || typeof chartOrHandle !== 'object' || types.isProxy(chartOrHandle) || Array.isArray(chartOrHandle)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART', record: null };
    }

    const finalizeExtHandle = (handle, rec) => {
        const calCheck = inspectPreparedExtRecordCalendar(rec);
        if (!calCheck.ok) {
            return { ok: false, reasonCode: calCheck.reasonCode, record: null };
        }
        return { ok: true, handle, record: rec };
    };

    const directExtRec = formationChartRecordV3Ext(chartOrHandle);
    if (directExtRec) {
        if (!directExtRec.valid) {
            return { ok: false, reasonCode: directExtRec.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
        }
        return finalizeExtHandle(chartOrHandle, directExtRec);
    }

    const directV1Rec = formationChartRecord(chartOrHandle);
    if (directV1Rec) {
        if (!directV1Rec.valid) {
            return { ok: false, reasonCode: directV1Rec.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
        }
        const prepared = prepareFormationChartV3Ext({
            chart: directV1Rec.chart,
            provenance: directV1Rec.provenance,
            schoolProfileId: fallbackSchoolProfileId,
        });
        const rec = formationChartRecordV3Ext(prepared.handle);
        if (!prepared.valid || !rec || !rec.valid) {
            return { ok: false, reasonCode: prepared.errors?.[0]?.code ?? rec?.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
        }
        return finalizeExtHandle(prepared.handle, rec);
    }

    if (hasHostileOwnProps(chartOrHandle)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART', record: null };
    }

    const hProp = safeProp(chartOrHandle, 'handle');
    if (hProp.ok && hProp.present && hProp.value && typeof hProp.value === 'object' && !types.isProxy(hProp.value)) {
        const nestedExt = formationChartRecordV3Ext(hProp.value);
        if (nestedExt) {
            if (!nestedExt.valid) {
                return { ok: false, reasonCode: nestedExt.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
            }
            return finalizeExtHandle(hProp.value, nestedExt);
        }
        const nestedV1 = formationChartRecord(hProp.value);
        if (nestedV1) {
            if (!nestedV1.valid) {
                return { ok: false, reasonCode: nestedV1.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
            }
            const bcProp = safeProp(chartOrHandle, 'birthContext');
            const tcProp = safeProp(chartOrHandle, 'temporalContext');
            const spProp = safeProp(chartOrHandle, 'schoolProfileId');
            const prepared = prepareFormationChartV3Ext({
                chart: nestedV1.chart,
                provenance: nestedV1.provenance,
                ...(bcProp.ok && bcProp.present && bcProp.value !== undefined ? { birthContext: bcProp.value } : {}),
                ...(tcProp.ok && tcProp.present && tcProp.value !== undefined ? { temporalContext: tcProp.value } : {}),
                schoolProfileId:
                    spProp.ok && typeof spProp.value === 'string'
                        ? spProp.value
                        : fallbackSchoolProfileId,
            });
            const rec = formationChartRecordV3Ext(prepared.handle);
            if (!prepared.valid || !rec || !rec.valid) {
                return { ok: false, reasonCode: prepared.errors?.[0]?.code ?? rec?.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
            }
            return finalizeExtHandle(prepared.handle, rec);
        }
    }

    const guarded = guardSafePlainData(chartOrHandle, { maxDepth: 16, maxNodes: 8192 });
    if (!guarded.ok) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART', record: null };
    }
    const plain = guarded.value;
    if (Object.hasOwn(plain, 'kind')) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART', record: null };
    }
    const req = Object.hasOwn(plain, 'chart')
        ? {
            chart: plain.chart,
            ...(Object.hasOwn(plain, 'provenance') ? { provenance: plain.provenance } : {}),
            ...(Object.hasOwn(plain, 'birthContext') && plain.birthContext !== undefined
                ? { birthContext: plain.birthContext }
                : {}),
            ...(Object.hasOwn(plain, 'temporalContext') && plain.temporalContext !== undefined
                ? { temporalContext: plain.temporalContext }
                : {}),
            schoolProfileId:
                typeof plain.schoolProfileId === 'string'
                    ? plain.schoolProfileId
                    : fallbackSchoolProfileId,
        }
        : {
            chart: plain,
            schoolProfileId: fallbackSchoolProfileId,
        };
    const prepared = prepareFormationChartV3Ext(req);
    const rec = formationChartRecordV3Ext(prepared.handle);
    if (!prepared.valid || !rec || !rec.valid) {
        return { ok: false, reasonCode: prepared.errors?.[0]?.code ?? rec?.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
    }
    return finalizeExtHandle(prepared.handle, rec);
}

/**
 * Evaluates `one_per_palace` helper leaf (`palaces`, `starIds`) using Kleene 3-valued logic.
 * Strictly requires D-3 gate if any star in `starIds` is a Tứ Hóa slot (`hoa_loc`..`hoa_ky`).
 */
export function evaluateOnePerPalaceLeaf(node, extChartHandle, assignment = {}, leafGates = INACTIVE_EXT_GATES, path = '$') {
    const safePath = typeof path === 'string' && path.length > 0 ? path : '$';
    const guarded = guardSafePlainData(node, { maxDepth: 4, maxNodes: 64 });
    if (!guarded.ok || !guarded.value || typeof guarded.value !== 'object' || Array.isArray(guarded.value)) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'node', 'INVALID_LEAF', null));
    }
    if (extChartHandle === null || typeof extChartHandle !== 'object' || types.isProxy(extChartHandle)) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'chart', 'UNPREPARED_CHART', null));
    }
    if (assignment !== undefined && (assignment === null || typeof assignment !== 'object' || types.isProxy(assignment) || Array.isArray(assignment) || hasHostileOwnProps(assignment))) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'assignment', 'INVALID_LEAF', null));
    }
    const clean = guarded.value;
    if (
        !Array.isArray(clean.palaces) ||
        clean.palaces.length < 2 ||
        clean.palaces.some((p) => typeof p !== 'string' || !TARGET_ID_SET.has(p))
    ) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'palaces', 'INVALID_PALACES', null));
    }
    if (
        !Array.isArray(clean.starIds) ||
        clean.starIds.length < 1 ||
        clean.starIds.some((s) => typeof s !== 'string' || (!STAR_BY_ID.has(s) && !HUA_SLOT_SET.has(s)))
    ) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'starIds', 'UNKNOWN_STAR', null));
    }

    const resolvedGates = resolveExtGates(leafGates);
    const usesTuHoa = clean.starIds.some((s) => HUA_SLOT_SET.has(s));
    if (usesTuHoa && resolvedGates.d3TuHoaActive !== true) {
        const operand = clean.starIds.filter((s) => HUA_SLOT_SET.has(s)).join('+');
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', operand, 'BLOCKED_OPERAND:tu_hoa', clean.palaces[0]));
    }

    const rawCalEnv = inspectRawOrPreparedCalendarV3Ext(extChartHandle);
    if (!rawCalEnv.ok) {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'calendar', rawCalEnv.reasonCode, clean.palaces[0]));
    }
    const oppChartEnv = normalizeChartHandleForExt(extChartHandle);
    if (!oppChartEnv.ok && oppChartEnv.reasonCode !== 'UNPREPARED_CHART') {
        return deepFreeze(blockedNodeResult(safePath, 'one_per_palace', 'calendar', oppChartEnv.reasonCode, clean.palaces[0]));
    }

    const resolvedBranches = [];
    for (const pTarget of clean.palaces) {
        const pal = resolveTargetPalaceV3Ext(extChartHandle, pTarget);
        if (!pal) {
            return deepFreeze({
                status: U,
                target: pTarget,
                op: 'one_per_palace',
                matched: [],
                missing: [{ leafPath: safePath, operand: pTarget, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
                blocked: [],
                reasonCode: 'FUNCTION_PALACE_UNKNOWN',
                anchors: {
                    matched: [],
                    unresolved: [pTarget],
                    targets: [...clean.palaces],
                    anyUnresolved: [pTarget],
                },
            });
        }
        resolvedBranches.push(pal.branchId);
    }

    // Distinct target names that co-reside at the same physical branch cannot split 1 star per distinct physical palace.
    if (new Set(resolvedBranches).size !== resolvedBranches.length && clean.starIds.length >= 2) {
        return deepFreeze({
            status: N,
            target: clean.palaces[0],
            op: 'one_per_palace',
            matched: [],
            missing: [],
            blocked: [],
            anchors: {
                matched: [],
                unresolved: [],
                targets: [...clean.palaces],
                anyUnresolved: [],
            },
        });
    }

    const allMatchedFacts = [];
    const allMissingFacts = [];
    const allBlockedFacts = [];
    const matchedPalacesByStar = new Map(clean.starIds.map((s) => [s, 0]));
    const unresolvedPalacesByStar = new Map(clean.starIds.map((s) => [s, 0]));
    let anyDefiniteMismatch = false;
    let anyUnresolved = false;

    const extRec = formationChartRecordV3Ext(extChartHandle);
    const extBirthStem = extRec?.extFacts?.birthStem ?? null;
    const gatedChartArg = extRec?.v1Handle
        ? (extBirthStem ? { handle: extRec.v1Handle, birthStemFact: extBirthStem } : extRec.v1Handle)
        : extChartHandle;

    for (const pTarget of clean.palaces) {
        let mCount = 0;
        let uCount = 0;
        for (const sId of clean.starIds) {
            const subLeaf = HUA_SLOT_SET.has(sId)
                ? evaluateV1LeafInExtContext(
                    { op: 'tu_hoa', starIds: [sId], target: pTarget, at: 'target' },
                    gatedChartArg,
                    assignment,
                    resolvedGates,
                    safePath,
                )
                : evaluateV1LeafInExtContext(
                    { op: 'stars_in_zone', target: pTarget, starIds: [sId], at: 'target', quantifier: 'all' },
                    gatedChartArg,
                    assignment,
                    resolvedGates,
                    safePath,
                );
            if (subLeaf.status === M) {
                mCount += 1;
                matchedPalacesByStar.set(sId, (matchedPalacesByStar.get(sId) ?? 0) + 1);
                allMatchedFacts.push(...(subLeaf.matched ?? []));
            } else if (subLeaf.status === U) {
                uCount += 1;
                unresolvedPalacesByStar.set(sId, (unresolvedPalacesByStar.get(sId) ?? 0) + 1);
                allMissingFacts.push(...(subLeaf.missing ?? []));
                allBlockedFacts.push(...(subLeaf.blocked ?? []));
            }
        }
        if (mCount > 1 || (mCount === 0 && uCount === 0)) {
            anyDefiniteMismatch = true;
        } else if (uCount > 0) {
            anyUnresolved = true;
        }
    }

    for (const sId of clean.starIds) {
        const mStar = matchedPalacesByStar.get(sId) ?? 0;
        const uStar = unresolvedPalacesByStar.get(sId) ?? 0;
        if (mStar === 0 && uStar === 0) {
            anyDefiniteMismatch = true;
        } else if (mStar === 0 && uStar > 0) {
            anyUnresolved = true;
        }
    }

    if (anyDefiniteMismatch) {
        return deepFreeze({
            status: N,
            target: clean.palaces[0],
            op: 'one_per_palace',
            matched: [],
            missing: [],
            blocked: [],
            anchors: {
                matched: [],
                unresolved: [],
                targets: [...clean.palaces],
                anyUnresolved: [],
            },
        });
    }

    if (anyUnresolved) {
        const primaryCode =
            allBlockedFacts[0]?.reasonCode ??
            allMissingFacts[0]?.reasonCode ??
            'STAR_PLACEMENT_MISSING';
        return deepFreeze({
            status: U,
            target: clean.palaces[0],
            op: 'one_per_palace',
            matched: [],
            missing: dedupeRows(allMissingFacts),
            blocked: dedupeRows(allBlockedFacts),
            reasonCode: primaryCode,
            anchors: {
                matched: [],
                unresolved: [...clean.palaces],
                targets: [...clean.palaces],
                anyUnresolved: [...clean.palaces],
            },
        });
    }

    return deepFreeze({
        status: M,
        target: clean.palaces[0],
        op: 'one_per_palace',
        matched: dedupeRows(allMatchedFacts),
        missing: [],
        blocked: [],
        anchors: {
            matched: [...clean.palaces],
            unresolved: [],
            targets: [...clean.palaces],
            anyUnresolved: [],
        },
    });
}

function evaluateSingleLeafNode(node, extChartEnv, assignment, leafGates, temporalContext, at) {
    const op = node?.op;
    if (BASIC_EXT_SET.has(op)) {
        const leaf = evaluateBasicExtLeaf(node, extChartEnv.handle, at, leafGates);
        const target = leaf.target ?? null;
        return {
            status: leaf.status,
            target,
            matched: leaf.matched ?? [],
            missing: leaf.missing ?? [],
            blocked: leaf.blocked ?? [],
            reasonCode: leaf.reasonCode,
            anchors: {
                matched: leaf.status === M && target ? [target] : [],
                unresolved: leaf.status === U && target ? [target] : [],
                targets: target ? [target] : [],
                anyUnresolved: leaf.status === U ? [target ?? '*'] : [],
            },
        };
    }

    if (op === 'one_per_palace') {
        return evaluateOnePerPalaceLeaf(node, extChartEnv.handle, assignment, leafGates, at);
    }

    const v1Handle = extChartEnv.record.v1Handle;
    const birthStemFact = extChartEnv.record.extFacts?.birthStem ?? null;
    const v1WithBirthStem = birthStemFact ? { handle: v1Handle, birthStemFact } : v1Handle;

    if (op === 'tu_hoa_on_star') {
        const leaf = evaluateTuHoaOnStarLeaf(node, v1WithBirthStem, assignment, leafGates, at);
        const target = leaf.target ?? null;
        return {
            status: leaf.status,
            target,
            matched: leaf.matched ?? [],
            missing: leaf.missing ?? [],
            blocked: leaf.blocked ?? [],
            reasonCode: leaf.reasonCode ?? undefined,
            anchors: {
                matched: leaf.status === M && target ? [target] : [],
                unresolved: leaf.status === U && target ? [target] : [],
                targets: target ? [target] : [],
                anyUnresolved: leaf.status === U ? [target ?? '*'] : [],
            },
        };
    }

    if (op === 'temporal_limit') {
        const temporalObj = temporalContext ?? extChartEnv.record.temporalContext ?? undefined;
        const hasTemporal = temporalObj !== undefined && temporalObj !== null;
        const temporalInput = hasTemporal || birthStemFact
            ? {
                handle: v1Handle,
                ...(hasTemporal ? { temporalContext: temporalObj } : {}),
                ...(birthStemFact ? { birthStemFact } : {}),
            }
            : v1Handle;
        const leaf = evaluateTemporalLimitLeaf(node, temporalInput, leafGates, at);
        const target = leaf.target ?? (typeof node.target === 'string' ? node.target : null);
        return {
            status: leaf.status,
            target,
            matched: leaf.matched ?? [],
            missing: leaf.missing ?? [],
            blocked: leaf.blocked ?? [],
            reasonCode: leaf.reasonCode ?? undefined,
            anchors: {
                matched: leaf.status === M && target ? [target] : [],
                unresolved: leaf.status === U && target ? [target] : [],
                targets: target ? [target] : [],
                anyUnresolved: leaf.status === U ? [target ?? '*'] : [],
            },
        };
    }

    if (V1_LEAF_SET.has(op)) {
        const leaf = evaluateV1LeafInExtContext(node, v1WithBirthStem, assignment, leafGates, at);
        const target = leaf.target ?? null;
        return {
            status: leaf.status,
            target,
            matched: leaf.matched ?? [],
            missing: leaf.missing ?? [],
            blocked: leaf.blocked ?? [],
            reasonCode: leaf.reasonCode ?? undefined,
            anchors: {
                matched: leaf.status === M && target ? [target] : [],
                unresolved: leaf.status === U && target ? [target] : [],
                targets: target ? [target] : [],
                anyUnresolved: leaf.status === U ? [target ?? '*'] : [],
            },
        };
    }

    return blockedNodeResult(at, String(op ?? 'unknown'), String(op ?? 'unknown'), 'INVALID_LEAF', null);
}

function checkTreeBoundsV3Ext(node, depth = 1, state = { count: 0 }) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) {
        return { ok: false, reasonCode: 'TREE_LIMIT_OR_SHAPE' };
    }
    state.count += 1;
    if (state.count > TREE_LIMITS_V3_EXT.nodes) {
        return { ok: false, reasonCode: 'TREE_NODES_EXCEEDED' };
    }
    if (depth > TREE_LIMITS_V3_EXT.depth) {
        return { ok: false, reasonCode: 'TREE_DEPTH_EXCEEDED' };
    }
    if (node.op === 'and' || node.op === 'or') {
        if (!Array.isArray(node.items) || node.items.length === 0) {
            return { ok: false, reasonCode: 'TREE_LIMIT_OR_SHAPE' };
        }
        for (let i = 0; i < node.items.length; i += 1) {
            const sub = checkTreeBoundsV3Ext(node.items[i], depth + 1, state);
            if (!sub.ok) return sub;
        }
        return { ok: true, reasonCode: null };
    }
    if (node.op === 'not') {
        return checkTreeBoundsV3Ext(node.item, depth + 1, state);
    }
    if (node.op === 'temporal_limit' && node.starCondition !== undefined && node.starCondition !== null) {
        return checkTreeBoundsV3Ext(node.starCondition, depth + 1, state);
    }
    return { ok: true, reasonCode: null };
}

function evaluateTreeInternal(tree, extChartEnv, assignment, leafGates, temporalContext, rootPath = '$') {
    const bounds = checkTreeBoundsV3Ext(tree, 1, { count: 0 });
    if (!bounds.ok) {
        return {
            status: U,
            trace: [{ path: rootPath, op: tree?.op ?? null, status: U, reasonCode: bounds.reasonCode }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: rootPath, operand: 'tree', reasonCode: bounds.reasonCode }],
            anchors: emptyAnchors(),
        };
    }

    const trace = [];
    let count = 0;

    const visit = (node, at, depth) => {
        if (++count > TREE_LIMITS_V3_EXT.nodes || depth > TREE_LIMITS_V3_EXT.depth || !node || typeof node !== 'object' || Array.isArray(node)) {
            trace.push({ path: at, op: node?.op ?? null, status: U, reasonCode: 'TREE_LIMIT_OR_SHAPE' });
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: at, operand: 'tree', reasonCode: 'TREE_LIMIT_OR_SHAPE' }],
                anchors: emptyAnchors(),
            };
        }

        const row = { path: at, op: node.op, status: U };
        trace.push(row);

        if (node.op === 'and' || node.op === 'or') {
            if (!Array.isArray(node.items) || node.items.length === 0) {
                row.reasonCode = 'TREE_LIMIT_OR_SHAPE';
                return {
                    status: U,
                    matched: [],
                    missing: [],
                    blocked: [{ leafPath: at, operand: 'items', reasonCode: 'TREE_LIMIT_OR_SHAPE' }],
                    anchors: emptyAnchors(),
                };
            }
            const kids = node.items.map((item, i) => visit(item, `${at}.items[${i}]`, depth + 1));
            const statuses = kids.map((kid) => kid.status);
            const status = node.op === 'and' ? kleeneAnd(statuses) : kleeneOr(statuses);
            const keepUnresolved = status === U;
            row.status = status;
            return {
                status,
                matched: status === N ? [] : kids.filter((kid) => kid.status === M).flatMap((kid) => kid.matched),
                missing: keepUnresolved ? kids.filter((kid) => kid.status === U).flatMap((kid) => kid.missing) : [],
                blocked: keepUnresolved ? kids.filter((kid) => kid.status === U).flatMap((kid) => kid.blocked) : [],
                anchors: {
                    matched: status === M ? unionSorted(kids.filter((kid) => kid.status === M).map((kid) => kid.anchors.matched)) : [],
                    unresolved: status === U ? unionSorted(kids.filter((kid) => kid.status === U).map((kid) => kid.anchors.unresolved)) : [],
                    targets: unionSorted(kids.map((kid) => kid.anchors.targets)),
                    anyUnresolved: unionSorted(kids.map((kid) => kid.anchors.anyUnresolved)),
                },
            };
        }

        if (node.op === 'not') {
            const kid = visit(node.item, `${at}.item`, depth + 1);
            const status = kleeneNot(kid.status);
            row.status = status;
            return {
                status,
                matched: [],
                missing: status === U ? kid.missing : [],
                blocked: status === U ? kid.blocked : [],
                anchors: {
                    matched: status === M ? kid.anchors.targets : [],
                    unresolved: status === U ? kid.anchors.unresolved : [],
                    targets: kid.anchors.targets,
                    anyUnresolved: kid.anchors.anyUnresolved,
                },
            };
        }

        const leaf = evaluateSingleLeafNode(node, extChartEnv, assignment, leafGates, temporalContext, at);
        if (node.op === 'temporal_limit' && node.starCondition && typeof node.starCondition === 'object') {
            // Always validate/bound nested starCondition within the shared node/depth budget when temporal_limit matches or is unresolved.
            const sub = visit(node.starCondition, `${at}.starCondition`, depth + 1);
            const combined = kleeneAnd([leaf.status, sub.status]);
            row.status = combined;
            if (combined === U) {
                row.reasonCode = leaf.reasonCode ?? sub.blocked?.[0]?.reasonCode ?? sub.missing?.[0]?.reasonCode ?? 'BLOCKED_OPERAND:temporal_limit';
            }
            const keepU = combined === U;
            return {
                status: combined,
                matched: combined === M ? [...leaf.matched, ...sub.matched] : [],
                missing: keepU ? [...(leaf.status === U ? leaf.missing : []), ...(sub.status === U ? sub.missing : [])] : [],
                blocked: keepU ? [...(leaf.status === U ? leaf.blocked : []), ...(sub.status === U ? sub.blocked : [])] : [],
                anchors: {
                    matched: combined === M ? unionSorted([leaf.anchors.matched, sub.anchors.matched]) : [],
                    unresolved: combined === U ? unionSorted([leaf.anchors.unresolved, sub.anchors.unresolved]) : [],
                    targets: unionSorted([leaf.anchors.targets, sub.anchors.targets]),
                    anyUnresolved: unionSorted([leaf.anchors.anyUnresolved, sub.anchors.anyUnresolved]),
                },
            };
        }

        row.status = leaf.status;
        if (leaf.reasonCode) row.reasonCode = leaf.reasonCode;
        return {
            status: leaf.status,
            matched: leaf.matched,
            missing: leaf.missing,
            blocked: leaf.blocked,
            anchors: leaf.anchors,
        };
    };

    const visited = visit(tree, rootPath, 1);
    return {
        status: visited.status,
        trace,
        matched: visited.matched,
        missing: visited.missing,
        blocked: visited.blocked,
        anchors: visited.anchors,
    };
}

/**
 * Public AST V3-ext tree evaluator.
 * Fails closed on malformed ASTs, unprepared/forged chart handles, and spoofed caller authority flags.
 */
export function evaluateTreeV3Ext(tree, chartOrHandle, options = {}) {
    const safeTree = guardSafePlainData(tree, { maxDepth: 24, maxNodes: 2048 });
    if (!safeTree.ok || !safeTree.value || typeof safeTree.value !== 'object' || Array.isArray(safeTree.value)) {
        return deepFreeze({
            status: U,
            trace: [{ path: '$', op: null, status: U, reasonCode: 'TREE_LIMIT_OR_SHAPE' }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: 'tree', reasonCode: 'TREE_LIMIT_OR_SHAPE' }],
            anchors: emptyAnchors(),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });
    }

    if (options !== undefined && (options === null || typeof options !== 'object' || types.isProxy(options) || Array.isArray(options) || hasHostileOwnProps(options))) {
        return deepFreeze({
            status: U,
            trace: [{ path: '$', op: safeTree.value.op ?? null, status: U, reasonCode: 'INVALID_OPTIONS' }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: 'options', reasonCode: 'INVALID_OPTIONS' }],
            anchors: emptyAnchors(),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });
    }

    const authProp = options !== undefined ? safeProp(options, 'authority') : { ok: true, present: false, value: undefined };
    const rawAuth = authProp.ok && authProp.present ? authProp.value : {};
    const convAssignProp = options !== undefined ? safeProp(options, 'conventionAssignment') : { ok: true, present: false, value: undefined };
    const safeAssign = convAssignProp.ok && convAssignProp.present && convAssignProp.value !== undefined
        ? guardSafePlainData(convAssignProp.value, { maxDepth: 4, maxNodes: 64 })
        : { ok: true, value: {} };
    if (!safeAssign.ok || (safeAssign.value !== null && (typeof safeAssign.value !== 'object' || Array.isArray(safeAssign.value)))) {
        return deepFreeze({
            status: U,
            trace: [{ path: '$', op: safeTree.value.op ?? null, status: U, reasonCode: 'INVALID_OPTIONS' }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: 'options', reasonCode: 'INVALID_OPTIONS' }],
            anchors: emptyAnchors(),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });
    }
    const spProp = options !== undefined ? safeProp(options, 'schoolProfileId') : { ok: true, present: false, value: undefined };
    const pathProp = options !== undefined ? safeProp(options, 'path') : { ok: true, present: false, value: undefined };
    const tuHoaProfProp = options !== undefined ? safeProp(options, 'tuHoaProfileId') : { ok: true, present: false, value: undefined };

    const authGates = resolveV3ExtAuthorityGates(rawAuth);
    const leafGates = buildLeafGatesFromResolvedAuthority(
        authGates,
        authGates.isInertSpecProbe === true && tuHoaProfProp.ok && typeof tuHoaProfProp.value === 'string'
            ? tuHoaProfProp.value
            : null,
    );
    const assignment = safeAssign.value ?? {};
    const schoolProfileId = spProp.ok && typeof spProp.value === 'string' ? spProp.value : DEFAULT_V1_SCHOOL_PROFILE_ID;
    const profCheck = validateSchoolProfileId(schoolProfileId);
    if (!profCheck.valid) {
        return deepFreeze({
            status: U,
            trace: [{ path: '$', op: safeTree.value.op ?? null, status: U, reasonCode: profCheck.reasonCode }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: 'schoolProfileId', reasonCode: profCheck.reasonCode }],
            anchors: emptyAnchors(),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });
    }

    const chartEnv = normalizeChartHandleForExt(chartOrHandle, schoolProfileId);
    if (!chartEnv.ok) {
        return deepFreeze({
            status: U,
            trace: [{ path: '$', op: safeTree.value.op ?? null, status: U, reasonCode: chartEnv.reasonCode }],
            matched: [],
            missing: [],
            blocked: [{ leafPath: '$', operand: 'chart', reasonCode: chartEnv.reasonCode }],
            anchors: emptyAnchors(),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });
    }

    const out = evaluateTreeInternal(
        safeTree.value,
        chartEnv,
        assignment,
        leafGates,
        authGates.temporalContext,
        pathProp.ok && typeof pathProp.value === 'string' && pathProp.value.length > 0 ? pathProp.value : '$',
    );
    return deepFreeze({
        ...out,
        authorityState: {
            authorityMode: authGates.authorityMode,
            authorityGranted: authGates.authorityGranted,
            spoofAttemptRejected: authGates.spoofAttemptRejected,
            rejectedFlags: authGates.rejectedFlags,
        },
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

// ---------- Definition & Batch Evaluation ----------

function blankDefinitionResult(definitionId, formationId, status, reasonCodes, usage = null, schoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID, extra = {}) {
    return {
        definitionId,
        formationId: formationId ?? null,
        usage,
        schoolProfileId,
        status,
        intrinsicResult: status,
        reasonCodes,
        matchedAnchors: [],
        readings: [],
        conventions: { decisive: [], nonDecisive: [], unapproved: [] },
        alternativeChecks: [],
        matchedFacts: [],
        missingFacts: [],
        blockedOperands: [],
        evidence: null,
        grades: [],
        unencodedClauses: [],
        formulaParity: null,
        peers: [],
        ...GOVERNANCE_LOCKS_V3_EXT,
        ...extra,
    };
}

function notEvaluableEntry(definitionId, formationId, code, usage = null, schoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID, extra = {}) {
    return {
        result: deepFreeze(blankDefinitionResult(definitionId, formationId, 'NOT_EVALUABLE', [code], usage, schoolProfileId, extra)),
        matchedAnchors: [],
        possibleUnresolved: [],
    };
}

function assignmentsFor(ids, convMap) {
    let rows = [{}];
    for (const id of ids) {
        const alternatives = convMap.get(id)?.alternatives ?? [];
        rows = rows.flatMap((row) => alternatives.map((alt) => ({ ...row, [id]: alt })));
        if (rows.length > MAX_ASSIGNMENTS) return null;
    }
    return rows;
}

const scopedFacts = (readingId, side, rows) => rows.map((row) => ({ ...row, leafPath: `${readingId}/${side}${row.leafPath}` }));
const codesOfFacts = (...lists) => uniq(lists.flat().map((row) => row.reasonCode).filter(Boolean));

function evaluateRowExt(reading, qualifiers, chartEnv, assignment, leafGates, authGates) {
    const condition = evaluateTreeInternal(reading.condition, chartEnv, assignment, leafGates, authGates.temporalContext, '$');
    const exclusion = reading.exclusion
        ? evaluateTreeInternal(reading.exclusion, chartEnv, assignment, leafGates, authGates.temporalContext, '$')
        : null;
    const base = classifyApplicability(condition.status, exclusion ? exclusion.status : null, false);
    const consulted = base === 'APPLIES' || base === 'UNRESOLVED';
    const qualified = qualifiers.map((q) => {
        if (!consulted) return { qualifierId: q.qualifierId, effect: q.effect, status: 'NOT_CONSULTED', tree: null };
        const tree = evaluateTreeInternal(q.tree, chartEnv, assignment, leafGates, authGates.temporalContext, '$');
        return { qualifierId: q.qualifierId, effect: q.effect, status: tree.status, tree };
    });

    const qualifierCodes = [];
    if (qualified.some((q) => q.status === U)) qualifierCodes.push('QUALIFIER_UNRESOLVED');
    if (qualified.some((q) => q.status === M) && authGates.d2StructAdopted !== true) {
        qualifierCodes.push('QUALIFIER_EFFECT_REQUIRES_D2');
    }

    let outcome = base;
    if (consulted && qualifierCodes.length > 0) {
        outcome = 'UNRESOLVED';
    } else if (consulted && authGates.d2StructAdopted === true && qualified.some((q) => q.status === M)) {
        // Even in D-2 structural spec-probe mode, DIMINISHES does not erase applicability into DOES_NOT_APPLY; keep disclosed.
        qualifierCodes.push('QUALIFIER_DIMINISHES_ACTIVE');
    }

    const keepExclusion = exclusion && condition.status !== N;
    const qualTrees = qualified.filter((q) => q.tree);
    const missing = [
        ...condition.missing,
        ...(keepExclusion ? exclusion.missing : []),
        ...qualTrees.flatMap((q) => q.tree.missing),
    ];
    const blocked = [
        ...condition.blocked,
        ...(keepExclusion ? exclusion.blocked : []),
        ...qualTrees.flatMap((q) => q.tree.blocked),
    ];
    const reasonCodes = [];
    if (outcome === 'DOES_NOT_APPLY') reasonCodes.push('CONDITION_NOT_MET');
    if (outcome === 'EXCLUDED') reasonCodes.push('BREAKING_CONDITION_MET');
    if (outcome === 'UNRESOLVED') reasonCodes.push(...codesOfFacts(missing, blocked), ...qualifierCodes.filter((c) => c !== 'QUALIFIER_DIMINISHES_ACTIVE'));
    if (outcome === 'APPLIES' && qualifierCodes.includes('QUALIFIER_DIMINISHES_ACTIVE')) {
        reasonCodes.push('QUALIFIER_DIMINISHES_ACTIVE');
    }
    return { assignment, outcome, condition, exclusion, qualified, missing, blocked, reasonCodes: uniq(reasonCodes) };
}

function evaluateReadingExt(definition, reading, chartEnv, convMap, leafGates, authGates) {
    const ids = [
        ...new Set(
            [reading.condition, reading.exclusion, ...(definition.qualifiers ?? []).map((q) => q.tree)]
                .filter(Boolean)
                .flatMap((tree) => [...conventionIdsOfV3Ext(tree)]),
        ),
    ].sort();
    const assignments = assignmentsFor(ids, convMap);
    if (!assignments) return null;
    const rows = assignments.map((assignment) =>
        evaluateRowExt(reading, definition.qualifiers ?? [], chartEnv, assignment, leafGates, authGates),
    );
    const merged = mergeConventionOutcomes(rows.map((row) => ({ assignment: row.assignment, outcome: row.outcome })), convMap);
    const target = merged.status === 'APPLIES_UNDER_CONVENTION' ? 'APPLIES' : merged.status;
    const matching = rows.filter((row) => row.outcome === target);
    const conditionStatuses = uniq(rows.map((row) => row.condition.status));
    const first = rows[0];
    const status = conditionStatuses.length === 1 ? conditionStatuses[0] : 'UNRESOLVED';

    return {
        merged,
        rows,
        matching,
        reasonCodes: uniq([...merged.reasonCodes, ...matching.flatMap((row) => row.reasonCodes)]),
        reading: {
            readingId: reading.readingId,
            condition: { status, trace: first.condition.trace, conventionDependent: conditionStatuses.length > 1 },
            exclusion: first.exclusion
                ? {
                    status: uniq(rows.map((row) => row.exclusion.status)).length === 1 ? first.exclusion.status : 'UNRESOLVED',
                    trace: first.exclusion.trace,
                }
                : null,
            qualifiers: first.qualified.map((q, i) => ({
                qualifierId: q.qualifierId,
                effect: q.effect,
                status: uniq(rows.map((row) => row.qualified[i].status)).length === 1 ? q.status : 'UNRESOLVED',
            })),
            outcome: merged.status,
        },
        matchedAnchors: uniq(rows.filter((row) => row.condition.status === M).flatMap((row) => row.condition.anchors.matched)),
        possibleUnresolved: uniq(
            rows.flatMap((row) => [
                ...row.condition.anchors.anyUnresolved,
                ...(row.exclusion ? row.exclusion.anchors.anyUnresolved : []),
            ]),
        ),
    };
}

function computeFormulaParity(definition, chart) {
    if (!definition.formulaRef || definition.usage === SYNTHETIC) return null;
    const runtime = resolveRuntime(formulaByName(definition.formulaRef.combination), definition.formulaRef.profile);
    if (!runtime.evaluable) return null;
    return {
        combination: definition.formulaRef.combination,
        profile: definition.formulaRef.profile,
        evaluateRuleHit: Boolean(evaluateRule(chart, runtime.rule)),
    };
}

function evaluateIntrinsicDefinition(definition, chartEnv, evidenceRaw, convMap, leafGates, authGates, extraMeta = {}) {
    const resolvedSchoolProfileId =
        typeof definition.schoolProfileId === 'string' && definition.schoolProfileId.length > 0
            ? definition.schoolProfileId
            : chartEnv.record.schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID;

    // Cross-profile guard: if both definition and chart handle explicitly specify non-default profiles that differ, fail closed.
    if (
        typeof definition.schoolProfileId === 'string' &&
        definition.schoolProfileId !== DEFAULT_V1_SCHOOL_PROFILE_ID &&
        typeof chartEnv.record.schoolProfileId === 'string' &&
        chartEnv.record.schoolProfileId !== DEFAULT_V1_SCHOOL_PROFILE_ID &&
        definition.schoolProfileId !== chartEnv.record.schoolProfileId
    ) {
        return {
            result: deepFreeze(
                blankDefinitionResult(
                    definition.definitionId,
                    definition.formationId,
                    'UNRESOLVED',
                    ['SCHOOL_PROFILE_MISMATCH'],
                    definition.usage,
                    resolvedSchoolProfileId,
                    extraMeta,
                ),
            ),
            matchedAnchors: [],
            possibleUnresolved: [...(definition.anchors ?? [])],
        };
    }

    const effectiveEvidenceRaw =
        evidenceRaw !== undefined
            ? evidenceRaw
            : authGates.isInertSpecProbe === true && authGates.trustedSourceEvidence === true
                ? { state: 'COMPLETE', digestVerified: true, literalFound: true }
                : undefined;

    const evidence = normalizeEvidence(definition, effectiveEvidenceRaw);
    const parts = definition.readings.map((reading) =>
        evaluateReadingExt(definition, reading, chartEnv, convMap, leafGates, authGates),
    );
    if (parts.includes(null)) {
        return notEvaluableEntry(
            definition.definitionId,
            definition.formationId,
            'CONVENTION_RESOURCE_LIMIT',
            definition.usage,
            resolvedSchoolProfileId,
            extraMeta,
        );
    }

    const readingMerge = mergeReadings(parts.map((part) => part.merged.status), definition.readingRelation);
    const cap = capBySource(readingMerge.status, evidence.state, definition.usage);
    const conflictOpen = Boolean(definition.conflictHold) && definition.conflictHold.decided !== true;
    const status = conflictOpen ? 'UNRESOLVED' : cap.status;
    const readingCodes = parts
        .filter((part) => part.merged.status === cap.status || part.merged.status === 'UNRESOLVED')
        .flatMap((part) => part.reasonCodes);
    const reasonCodes = uniq([
        ...readingMerge.reasonCodes,
        ...readingCodes,
        ...cap.reasonCodes,
        ...(conflictOpen ? [`VARIANT_CONFLICT_OPEN:${definition.conflictHold.conflictId}`] : []),
    ]);

    const matchedAnchors = uniq(parts.flatMap((part) => part.matchedAnchors)).filter((a) => definition.anchors.includes(a));
    const rawUnresolved = uniq(parts.flatMap((part) => part.possibleUnresolved));
    const possibleUnresolved = rawUnresolved.includes('*')
        ? [...definition.anchors]
        : rawUnresolved.filter((a) => definition.anchors.includes(a));

    const rowsOf = (fn) =>
        parts.flatMap((part, i) => part.matching.flatMap((row) => fn(row, definition.readings[i].readingId)));

    const result = {
        definitionId: definition.definitionId,
        formationId: definition.formationId,
        usage: definition.usage,
        schoolProfileId: resolvedSchoolProfileId,
        status,
        intrinsicResult: status,
        reasonCodes,
        matchedAnchors,
        readings: parts.map((part) => part.reading),
        conventions: {
            decisive: uniq(parts.flatMap((part) => part.merged.decisive)).sort(),
            nonDecisive: uniq(parts.flatMap((part) => part.merged.nonDecisive))
                .filter((id) => !parts.some((part) => part.merged.decisive.includes(id)))
                .sort(),
            unapproved: uniq(parts.flatMap((part) => part.merged.unapproved)).sort(),
        },
        alternativeChecks: parts.flatMap((part, i) =>
            part.rows.length > 1
                ? part.rows.map((row) => ({
                    readingId: definition.readings[i].readingId,
                    assignment: { ...row.assignment },
                    outcome: row.outcome,
                }))
                : [],
        ),
        matchedFacts: dedupeRows(rowsOf((row, id) => scopedFacts(id, 'condition', row.condition.matched))),
        missingFacts: dedupeRows(
            rowsOf((row, id) => [
                ...scopedFacts(id, 'condition', row.condition.missing),
                ...(row.exclusion ? scopedFacts(id, 'exclusion', row.exclusion.missing) : []),
                ...row.qualified.filter((q) => q.tree).flatMap((q) => scopedFacts(id, `qualifier:${q.qualifierId}`, q.tree.missing)),
            ]),
        ),
        blockedOperands: dedupeRows(
            rowsOf((row, id) => [
                ...scopedFacts(id, 'condition', row.condition.blocked),
                ...(row.exclusion ? scopedFacts(id, 'exclusion', row.exclusion.blocked) : []),
                ...row.qualified.filter((q) => q.tree).flatMap((q) => scopedFacts(id, `qualifier:${q.qualifierId}`, q.tree.blocked)),
            ]),
        ),
        evidence: {
            researchId: evidence.researchId,
            sourceId: evidence.sourceId,
            editionId: evidence.editionId,
            locator: evidence.locator,
            passageDigest: evidence.passageDigest,
            digestVerified: evidence.digestVerified,
            literalFound: evidence.literalFound,
            state: evidence.state,
            limitations: [...evidence.limitations, ...(definition.limitations ?? [])],
        },
        grades: (definition.grades ?? []).map((g) => ({
            gradeId: g.gradeId,
            evidenceRef: g.evidenceRef,
            status: g.status,
            blockers: [...g.blockers],
        })),
        unencodedClauses: (definition.unencodedClauses ?? []).map((c) => ({
            clause: c.text,
            classification: c.classification,
            gating: c.gating,
        })),
        formulaParity: computeFormulaParity(definition, chartEnv.record.chart),
        peers: [],
        ...(conflictOpen
            ? {
                variantHold: {
                    variantOf: definition.variantOf,
                    conflictId: definition.conflictHold.conflictId,
                    heldStructuralStatus: cap.status,
                    attribution: { ...definition.attribution },
                },
            }
            : {}),
        ...GOVERNANCE_LOCKS_V3_EXT,
        ...extraMeta,
    };

    return { result, matchedAnchors, possibleUnresolved };
}

function referencedConventionsExt(def) {
    return [
        ...new Set(
            [
                ...(def.readings ?? []).flatMap((r) => [r.condition, r.exclusion]),
                ...(def.qualifiers ?? []).map((q) => q.tree),
            ]
                .filter(Boolean)
                .flatMap((tree) => [...conventionIdsOfV3Ext(tree)]),
        ),
    ];
}

function sideDecided(side) {
    if (side.result.intrinsicResult === 'NOT_EVALUABLE') return false;
    if (side.possibleUnresolved.length > 0) return false;
    return !(side.result.intrinsicResult === 'UNRESOLVED' && side.matchedAnchors.length === 0);
}

function anchorCheck(relation, own, peer, ownIsLeft) {
    if (!peer) return 'UNKNOWN';
    const left = ownIsLeft ? own : peer;
    const right = ownIsLeft ? peer : own;
    if (relation.scope === 'CROSS_PALACE') {
        if (left.matchedAnchors.includes(relation.anchorPair.left) && right.matchedAnchors.includes(relation.anchorPair.right)) {
            return 'SHARED';
        }
    } else if (own.matchedAnchors.some((a) => peer.matchedAnchors.includes(a))) {
        return 'SHARED';
    }
    return sideDecided(own) && sideDecided(peer) ? 'DISJOINT' : 'UNKNOWN';
}

const LIVE_RESULTS = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED']);

function applyRuleE(id, entry, relations, byId) {
    const peers = [];
    for (const relation of relations) {
        if (relation.left !== id && relation.right !== id) continue;
        const ownIsLeft = relation.left === id;
        const peerId = ownIsLeft ? relation.right : relation.left;
        const peerEntry = byId.get(peerId) ?? null;
        const result = peerEntry ? peerEntry.result.intrinsicResult : 'UNRESOLVED';
        const check = anchorCheck(relation, entry, peerEntry, ownIsLeft);
        peers.push({
            relationId: relation.relationId,
            definitionId: peerId,
            result,
            availability: peerEntry ? 'BATCH_MEMBER' : 'MISSING_ENCODING_OR_BATCH_MEMBER',
            live: relation.peerEffect === 'LIVE_PEER' && LIVE_RESULTS.has(result) && check !== 'DISJOINT',
            peerEffect: relation.peerEffect,
            relationStatus: relation.relationStatus,
            scope: relation.scope,
            anchorCheck: check,
        });
    }
    const status = resolveRuleE(
        entry.result.intrinsicResult,
        peers.map((p) => ({ result: p.result, peerEffect: p.live ? 'LIVE_PEER' : 'NONE' })),
    );
    const contested = status === 'CONTESTED' && entry.result.intrinsicResult !== 'CONTESTED';
    return deepFreeze({
        ...entry.result,
        status,
        reasonCodes: contested ? uniq([...entry.result.reasonCodes, 'RULE_E_LIVE_PEER']) : entry.result.reasonCodes,
        peers,
    });
}

function overridePoolOk(list, allowTrusted, allowCandidateProbe) {
    if (list === undefined) return true;
    if (!isSafeDenseArray(list, 256)) return false;
    return list.every((item) => {
        if (allowTrusted && TRUSTED_V1_SET.has(item)) return true;
        if (item === null || typeof item !== 'object' || types.isProxy(item) || Array.isArray(item) || hasHostileOwnProps(item)) {
            return false;
        }
        const usageProp = safeProp(item, 'usage');
        return (usageProp.ok && usageProp.value === SYNTHETIC) || Boolean(allowCandidateProbe);
    });
}

function resolvePoolsExt({ definitions, conventions, relations }, allowCandidateProbe = false) {
    if (
        !overridePoolOk(definitions, true, allowCandidateProbe) ||
        !overridePoolOk(conventions, true, false) ||
        !overridePoolOk(relations, true, false)
    ) {
        return { error: 'DEFINITION_INVALID' };
    }
    const defs = new Map(TRUSTED_V1_DEF_MAP);
    const conv = new Map(TRUSTED_FORMATION_CONVENTIONS.map((c) => [c.id, c]));
    const rels = new Map(TRUSTED_FORMATION_RELATIONS.map((r) => [r.relationId, r]));

    for (const rawDef of definitions ?? []) {
        if (TRUSTED_V1_SET.has(rawDef)) continue;
        const g = guardSafePlainData(rawDef, { maxDepth: 16, maxNodes: 2048 });
        const def = g.ok ? g.value : null;
        if (!def || typeof def.definitionId !== 'string' || defs.has(def.definitionId)) {
            return { error: 'DEFINITION_INVALID' };
        }
        defs.set(def.definitionId, def);
    }
    for (const rawConv of conventions ?? []) {
        if (TRUSTED_V1_SET.has(rawConv)) continue;
        const g = guardSafePlainData(rawConv, { maxDepth: 8, maxNodes: 256 });
        const convention = g.ok ? g.value : null;
        if (!convention || !validateFormationConvention(convention).valid || conv.has(convention.id)) {
            return { error: 'DEFINITION_INVALID' };
        }
        conv.set(convention.id, convention);
    }
    for (const rawRel of relations ?? []) {
        if (TRUSTED_V1_SET.has(rawRel)) continue;
        const g = guardSafePlainData(rawRel, { maxDepth: 8, maxNodes: 256 });
        const relation = g.ok ? g.value : null;
        if (!relation || typeof relation.relationId !== 'string' || rels.has(relation.relationId)) {
            return { error: 'DEFINITION_INVALID' };
        }
        rels.set(relation.relationId, relation);
    }
    return { defs, conv, rels };
}

function definitionValidExt(def, convMap) {
    if (VALIDATED_TRUSTED_DEFS.has(def)) return { valid: true };
    if (def?.schoolProfileId === QUARANTINED_SCHOOL_PROFILE_ID) {
        return { valid: false, reasonCode: 'QUARANTINED_SCHOOL_PROFILE' };
    }
    const check = validateDefinitionV3Ext(def, { conventions: [...convMap.values()] });
    return check.valid ? { valid: true } : { valid: false, reasonCode: 'DEFINITION_INVALID' };
}

function batchFailure(code, detail) {
    return deepFreeze({
        valid: false,
        errors: [{ code, detail }],
        results: [],
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

function runBatchInternal(definitionIds, chartOrHandle, options = {}, internalProbeConfig = null) {
    if (
        !isSafeDenseArray(definitionIds, MAX_BATCH_DEFINITIONS) ||
        definitionIds.length < 1 ||
        definitionIds.some((id) => typeof id !== 'string' || id.length === 0)
    ) {
        return batchFailure('BATCH_SIZE', null);
    }
    if (new Set(definitionIds).size !== definitionIds.length) {
        return batchFailure('DUPLICATE_DEFINITION', null);
    }

    const hasHostilePoolArray = (arr) =>
        arr !== undefined &&
        (!isSafeDenseArray(arr, 256) ||
            arr.some(
                (el) =>
                    !TRUSTED_V1_SET.has(el) &&
                    (el === null || typeof el !== 'object' || types.isProxy(el) || Array.isArray(el) || hasHostileOwnProps(el)),
            ));

    if (
        options !== undefined &&
        (options === null ||
            typeof options !== 'object' ||
            types.isProxy(options) ||
            Array.isArray(options) ||
            hasHostileOwnProps(options) ||
            hasHostilePoolArray(safeProp(options, 'definitions').value) ||
            hasHostilePoolArray(safeProp(options, 'conventions').value) ||
            hasHostilePoolArray(safeProp(options, 'relations').value))
    ) {
        return batchFailure('INVALID_OPTIONS', null);
    }

    const sources = options ? safeProp(options, 'sources').value : undefined;
    let sourceGetFn = null;
    const trustedSourceTable = isFormationEvidenceTable(sources);
    if (sources !== undefined && !trustedSourceTable) {
        if (
            sources === null ||
            typeof sources !== 'object' ||
            types.isProxy(sources) ||
            Array.isArray(sources) ||
            !types.isMap(sources) ||
            Object.getPrototypeOf(sources) !== Map.prototype ||
            hasHostileOwnProps(sources, { allowNonPlainProto: true })
        ) {
            return batchFailure('INVALID_OPTIONS', null);
        }
        const getDesc = Object.getOwnPropertyDescriptor(Map.prototype, 'get');
        if (!getDesc || typeof getDesc.value !== 'function') {
            return batchFailure('INVALID_OPTIONS', null);
        }
        sourceGetFn = getDesc.value;
    }

    const isProbeCall = internalProbeConfig !== null && internalProbeConfig.allowInertSpecProbe === true;
    const authProp = !isProbeCall && options ? safeProp(options, 'authority') : { ok: true, present: false, value: undefined };
    if (!authProp.ok) {
        return batchFailure('INVALID_OPTIONS', null);
    }
    const rawAuth = isProbeCall
        ? internalProbeConfig.probeToken
        : authProp.present
            ? authProp.value
            : {};
    const authGates = resolveV3ExtAuthorityGates(
        rawAuth,
        isProbeCall ? { allowInertSpecProbe: true } : undefined,
    );
    const leafGates = buildLeafGatesFromResolvedAuthority(
        authGates,
        isProbeCall ? internalProbeConfig.tuHoaProfileId ?? null : null,
    );

    const extraMeta = {
        authorityState: {
            authorityMode: authGates.authorityMode,
            authorityGranted: authGates.authorityGranted,
            isInertSpecProbe: authGates.isInertSpecProbe === true,
            spoofAttemptRejected: authGates.spoofAttemptRejected,
            rejectedFlags: authGates.rejectedFlags,
        },
    };

    const defsProp = options ? safeProp(options, 'definitions') : { ok: true, present: false, value: undefined };
    const convProp = options ? safeProp(options, 'conventions') : { ok: true, present: false, value: undefined };
    const relProp = options ? safeProp(options, 'relations') : { ok: true, present: false, value: undefined };
    const allowIsoProp = options ? safeProp(options, 'allowIsolatedCandidateDefinitions') : { ok: true, present: false, value: undefined };
    const schoolProfProp = options ? safeProp(options, 'schoolProfileId') : { ok: true, present: false, value: undefined };
    if (!defsProp.ok || !convProp.ok || !relProp.ok || !allowIsoProp.ok || !schoolProfProp.ok) {
        return batchFailure('INVALID_OPTIONS', null);
    }
    const pools = resolvePoolsExt(
        {
            definitions: defsProp.value,
            conventions: convProp.value,
            relations: relProp.value,
        },
        isProbeCall || allowIsoProp.value === true,
    );

    const chartEnv = normalizeChartHandleForExt(
        chartOrHandle,
        typeof schoolProfProp.value === 'string' ? schoolProfProp.value : DEFAULT_V1_SCHOOL_PROFILE_ID,
    );

    const failAllAsNotEvaluable = (code) =>
        deepFreeze({
            valid: true,
            errors: [],
            results: definitionIds.map(
                (id) =>
                    notEvaluableEntry(
                        id,
                        pools.defs?.get(id)?.formationId,
                        code,
                        pools.defs?.get(id)?.usage ?? null,
                        DEFAULT_V1_SCHOOL_PROFILE_ID,
                        extraMeta,
                    ).result,
            ),
            ...GOVERNANCE_LOCKS_V3_EXT,
        });

    if (pools.error) return failAllAsNotEvaluable(pools.error);
    if (!chartEnv.ok) return failAllAsNotEvaluable(chartEnv.reasonCode);

    const { defs, conv, rels } = pools;
    const ids = new Set(defs.keys());
    const relationList = [...rels.values()].filter((r) => definitionIds.includes(r.left) || definitionIds.includes(r.right));
    for (const relation of relationList) {
        const check = validateFormationRelation(relation, ids);
        if (!check.valid) {
            return deepFreeze({
                valid: false,
                errors: check.errors.map((e) => ({ ...e, relationId: relation.relationId })),
                results: [],
                ...GOVERNANCE_LOCKS_V3_EXT,
            });
        }
    }

    const effectiveTemporalChartEnv =
        isProbeCall && internalProbeConfig.temporalContext
            ? {
                ...chartEnv,
                record: { ...chartEnv.record, temporalContext: internalProbeConfig.temporalContext },
            }
            : chartEnv;
    const effectiveAuthGates =
        isProbeCall && internalProbeConfig.temporalContext
            ? { ...authGates, temporalContext: internalProbeConfig.temporalContext }
            : authGates;

    const byId = new Map();
    for (const id of definitionIds) {
        const def = defs.get(id);
        if (!def) {
            byId.set(id, notEvaluableEntry(id, null, 'UNKNOWN_DEFINITION', null, DEFAULT_V1_SCHOOL_PROFILE_ID, extraMeta));
            continue;
        }
        const defCheck = definitionValidExt(def, conv);
        if (!defCheck.valid) {
            byId.set(
                id,
                notEvaluableEntry(
                    id,
                    def.formationId,
                    defCheck.reasonCode,
                    def.usage,
                    typeof def.schoolProfileId === 'string' ? def.schoolProfileId : DEFAULT_V1_SCHOOL_PROFILE_ID,
                    extraMeta,
                ),
            );
            continue;
        }
        if (def.usage !== SYNTHETIC && referencedConventionsExt(def).some((cid) => !TRUSTED_V1_SET.has(conv.get(cid)))) {
            byId.set(
                id,
                notEvaluableEntry(
                    id,
                    def.formationId,
                    'DEFINITION_INVALID',
                    def.usage,
                    typeof def.schoolProfileId === 'string' ? def.schoolProfileId : DEFAULT_V1_SCHOOL_PROFILE_ID,
                    extraMeta,
                ),
            );
            continue;
        }
        const rawSrcEntry = trustedSourceTable ? getFormationEvidence(sources, id) : sourceGetFn ? sourceGetFn.call(sources, id) : undefined;
        // Only the loader-owned table can supply original, frozen identity-stamped evidence.
        let srcEntry = trustedSourceTable ? rawSrcEntry : undefined;
        if (rawSrcEntry !== undefined && !trustedSourceTable) {
            const guardedSrc = guardSafePlainData(rawSrcEntry, { maxDepth: 6, maxNodes: 64 });
            if (!guardedSrc.ok) {
                byId.set(
                    id,
                    notEvaluableEntry(
                        id,
                        def.formationId,
                        'INVALID_OPTIONS',
                        def.usage,
                        typeof def.schoolProfileId === 'string' ? def.schoolProfileId : DEFAULT_V1_SCHOOL_PROFILE_ID,
                        extraMeta,
                    ),
                );
                continue;
            }
            srcEntry = guardedSrc.value;
        }
        byId.set(
            id,
            evaluateIntrinsicDefinition(
                def,
                effectiveTemporalChartEnv,
                srcEntry,
                conv,
                leafGates,
                effectiveAuthGates,
                extraMeta,
            ),
        );
    }

    const results = definitionIds.map((id) =>
        byId.get(id).result.status === 'NOT_EVALUABLE'
            ? byId.get(id).result
            : applyRuleE(id, byId.get(id), relationList, byId),
    );

    return deepFreeze({
        valid: true,
        errors: [],
        results,
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

/**
 * Evaluates a batch of formations under `b3.formations-ast/3-ext`.
 * Strictly enforces real authority gates (caller booleans and inert probe tokens are rejected here).
 */
export function evaluateFormationBatchV3Ext(definitionIds, chartHandle, options = {}) {
    return runBatchInternal(definitionIds, chartHandle, options, null);
}

/**
 * Evaluates a single formation (by `definitionId` string or direct plain definition object)
 * under `b3.formations-ast/3-ext`.
 * Preserves 100% status/anchor/reasonCode parity with `formationsV3/evaluate.js` on V1/V2 definitions.
 */
export function evaluateFormationV3Ext(definitionIdOrDef, chartHandle, options = {}) {
    if (
        options !== undefined &&
        (options === null || typeof options !== 'object' || types.isProxy(options) || Array.isArray(options) || hasHostileOwnProps(options))
    ) {
        const fallbackId = typeof definitionIdOrDef === 'string' && definitionIdOrDef.length > 0 ? definitionIdOrDef : 'UNKNOWN';
        return notEvaluableEntry(fallbackId, null, 'INVALID_OPTIONS').result;
    }

    if (types.isProxy(definitionIdOrDef)) {
        return notEvaluableEntry('UNKNOWN', null, 'DEFINITION_INVALID').result;
    }

    if (definitionIdOrDef !== null && typeof definitionIdOrDef === 'object' && !Array.isArray(definitionIdOrDef)) {
        if (hasHostileOwnProps(definitionIdOrDef)) {
            return notEvaluableEntry('UNKNOWN', null, 'DEFINITION_INVALID').result;
        }
        const guardedDef = guardSafePlainData(definitionIdOrDef, { maxDepth: 16, maxNodes: 2048 });
        if (!guardedDef.ok || typeof guardedDef.value?.definitionId !== 'string') {
            return notEvaluableEntry('UNKNOWN', null, 'DEFINITION_INVALID').result;
        }
        const def = guardedDef.value;
        const rawDefsOpt = options ? safeProp(options, 'definitions') : { ok: true, value: undefined };
        const rawConvOpt = options ? safeProp(options, 'conventions') : { ok: true, value: undefined };
        const rawRelOpt = options ? safeProp(options, 'relations') : { ok: true, value: undefined };
        const rawSchoolOpt = options ? safeProp(options, 'schoolProfileId') : { ok: true, value: undefined };
        const rawAuthOpt = options ? safeProp(options, 'authority') : { ok: true, value: undefined };
        const rawSrcOpt = options ? safeProp(options, 'sources') : { ok: true, value: undefined };
        if (
            !rawDefsOpt.ok || !rawConvOpt.ok || !rawRelOpt.ok || !rawSchoolOpt.ok || !rawAuthOpt.ok || !rawSrcOpt.ok ||
            (options !== undefined && (options === null || typeof options !== 'object' || types.isProxy(options) || Array.isArray(options) || hasHostileOwnProps(options))) ||
            (rawDefsOpt.value !== undefined && !isSafeDenseArray(rawDefsOpt.value, 256))
        ) {
            return notEvaluableEntry(def.definitionId, def.formationId ?? null, 'DEFINITION_INVALID').result;
        }
        const existingDefs = rawDefsOpt.value ?? [];
        const mergedOptions = {
            ...(rawConvOpt.value !== undefined ? { conventions: rawConvOpt.value } : {}),
            ...(rawRelOpt.value !== undefined ? { relations: rawRelOpt.value } : {}),
            ...(rawSchoolOpt.value !== undefined ? { schoolProfileId: rawSchoolOpt.value } : {}),
            ...(rawAuthOpt.value !== undefined ? { authority: rawAuthOpt.value } : {}),
            ...(rawSrcOpt.value !== undefined ? { sources: rawSrcOpt.value } : {}),
            definitions: TRUSTED_V1_DEF_MAP.get(def.definitionId) === definitionIdOrDef ? existingDefs : [...existingDefs, def],
            allowIsolatedCandidateDefinitions: true,
        };
        const batch = runBatchInternal([def.definitionId], chartHandle, mergedOptions, null);
        return batch.valid ? batch.results[0] : notEvaluableEntry(def.definitionId, def.formationId, batch.errors[0].code).result;
    }

    if (typeof definitionIdOrDef !== 'string' || definitionIdOrDef.length === 0) {
        return notEvaluableEntry('', null, 'BATCH_SIZE').result;
    }
    const batch = runBatchInternal([definitionIdOrDef], chartHandle, options, null);
    return batch.valid ? batch.results[0] : notEvaluableEntry(definitionIdOrDef, null, batch.errors[0].code).result;
}

/**
 * Offline, inert spec-corpus probe entrypoint (`evaluateFormationV3ExtSpecProbe`).
 * Requires an unforgeable `probeToken` minted by `createInertSpecProbeToken(...)`.
 * Every result stays `publication: 'WITHHELD'`, `editorialRelease: 'WITHHELD'`, `interpretationAllowed: false`.
 */
export function evaluateFormationV3ExtSpecProbe(definitionOrSpec, chartOrBundle, probeOptions = {}) {
    if (types.isProxy(probeOptions)) {
        return notEvaluableEntry('SPEC_PROBE', null, 'PROBE_TOKEN_REQUIRED').result;
    }
    const directToken = isInertSpecProbeToken(probeOptions);
    const rawOpts = directToken ? { probeToken: probeOptions } : probeOptions;
    if (
        !rawOpts ||
        typeof rawOpts !== 'object' ||
        types.isProxy(rawOpts) ||
        Array.isArray(rawOpts) ||
        (!directToken && hasHostileOwnProps(rawOpts))
    ) {
        return notEvaluableEntry('SPEC_PROBE', null, 'PROBE_TOKEN_REQUIRED').result;
    }
    const tokenProp = safeProp(rawOpts, 'probeToken');
    const token = tokenProp.ok && isInertSpecProbeToken(tokenProp.value) ? tokenProp.value : null;
    if (!token) {
        return notEvaluableEntry('SPEC_PROBE', null, 'PROBE_TOKEN_REQUIRED').result;
    }

    const probeError = (defId, formId, code) =>
        deepFreeze({
            ...notEvaluableEntry(defId, formId, code).result,
            isInertSpecProbe: true,
            probeMode: token.mode,
            ...GOVERNANCE_LOCKS_V3_EXT,
        });

    const readDataProp = (obj, k) => {
        const p = safeProp(obj, k);
        return p.ok && p.present ? p.value : undefined;
    };

    if (
        !definitionOrSpec ||
        typeof definitionOrSpec !== 'object' ||
        types.isProxy(definitionOrSpec) ||
        Array.isArray(definitionOrSpec) ||
        hasHostileOwnProps(definitionOrSpec)
    ) {
        return probeError('SPEC_PROBE', null, 'DEFINITION_INVALID');
    }

    // Safely unwrap Wave-3 spec wrapper (`v3ExecutableProbe.v3DraftDefinition` or `astTree`) before plain-data check.
    let rawCandidate = definitionOrSpec;
    const v3ProbeObj = readDataProp(definitionOrSpec, 'v3ExecutableProbe');
    const draftDef = readDataProp(v3ProbeObj, 'v3DraftDefinition');
    const astTreeProp = readDataProp(definitionOrSpec, 'astTree') ?? readDataProp(definitionOrSpec, 'astV3Ext');
    const readingsProp = readDataProp(definitionOrSpec, 'readings');

    if (draftDef && typeof draftDef === 'object' && !types.isProxy(draftDef) && !Array.isArray(draftDef)) {
        rawCandidate = draftDef;
    } else if (astTreeProp && typeof astTreeProp === 'object' && !types.isProxy(astTreeProp) && !readingsProp) {
        const rawFid = readDataProp(definitionOrSpec, 'formationId');
        const fid = typeof rawFid === 'string' && rawFid.length > 0 ? rawFid : 'probe';
        const defIdProp = readDataProp(definitionOrSpec, 'definitionId');
        const evRefProp = readDataProp(definitionOrSpec, 'evidenceRef');
        const exclProp = readDataProp(definitionOrSpec, 'exclusionAst');
        const anchorsProp = readDataProp(definitionOrSpec, 'anchors');
        const rawSchoolProbe = readDataProp(rawOpts, 'schoolProfileId');
        rawCandidate = {
            schemaVersion: SCHEMA_ID_V3_EXT,
            schoolProfileId: typeof rawSchoolProbe === 'string' ? rawSchoolProbe : 'W1_QUANSHU',
            definitionId: typeof defIdProp === 'string' && defIdProp.length > 0 ? defIdProp : `PROBE-${fid}`,
            formationId: fid.startsWith('synthetic_') ? fid : `synthetic_${fid}`,
            name: `synthetic_${fid}`,
            usage: SYNTHETIC,
            readings: [
                {
                    readingId: 'R',
                    origin: 'SYNTHETIC',
                    evidenceRef: typeof evRefProp === 'string' && evRefProp.length > 0 ? evRefProp : 'wave3-spec-probe',
                    condition: astTreeProp,
                    exclusion: exclProp ?? null,
                },
            ],
            readingRelation: null,
            qualifiers: [],
            grades: [],
            anchors: isSafeDenseArray(anchorsProp, 16) && anchorsProp.length > 0 ? anchorsProp : ['menh'],
            unencodedClauses: [],
        };
    }

    const guardedDef = guardSafePlainData(rawCandidate, { maxDepth: 16, maxNodes: 2048 });
    if (!guardedDef.ok || !guardedDef.value || typeof guardedDef.value !== 'object' || Array.isArray(guardedDef.value)) {
        return probeError('SPEC_PROBE', null, 'DEFINITION_INVALID');
    }
    const candidateDef = guardedDef.value;

    if (typeof candidateDef.definitionId !== 'string' || candidateDef.definitionId.length === 0) {
        return probeError('SPEC_PROBE', null, 'DEFINITION_INVALID');
    }

    if (!chartOrBundle || typeof chartOrBundle !== 'object' || types.isProxy(chartOrBundle) || Array.isArray(chartOrBundle)) {
        return probeError(candidateDef.definitionId, candidateDef.formationId, 'INVALID_CHART_HANDLE');
    }

    // Unwrap witness bundle (`{ chart, handle }`) or raw prepared handle seamlessly without triggering hostile getters/traps.
    let chartTarget = chartOrBundle;
    if (!formationChartRecordV3Ext(chartOrBundle) && !formationChartRecord(chartOrBundle)) {
        if (hasHostileOwnProps(chartOrBundle)) {
            return probeError(candidateDef.definitionId, candidateDef.formationId, 'INVALID_CHART_HANDLE');
        }
        const innerHandleProp = safeProp(chartOrBundle, 'handle');
        const v1Rec = innerHandleProp.ok && innerHandleProp.present ? formationChartRecord(innerHandleProp.value) : null;
        if (v1Rec) {
            const innerBirthProp = safeProp(chartOrBundle, 'birthContext');
            chartTarget = prepareFormationChartV3Ext({
                chart: v1Rec.chart,
                provenance: v1Rec.provenance,
                ...(innerBirthProp.ok && innerBirthProp.present && innerBirthProp.value !== undefined
                    ? { birthContext: innerBirthProp.value }
                    : {}),
                schoolProfileId:
                    typeof candidateDef.schoolProfileId === 'string'
                        ? candidateDef.schoolProfileId
                        : DEFAULT_V1_SCHOOL_PROFILE_ID,
            }).handle;
        }
    }

    const rawTemporalProp = safeProp(rawOpts, 'temporalContext');
    const safeTemporal =
        rawTemporalProp.ok && rawTemporalProp.present && rawTemporalProp.value !== undefined
            ? guardSafePlainData(rawTemporalProp.value, { maxDepth: 6, maxNodes: 128 })
            : { ok: rawTemporalProp.ok, value: null };
    if (!safeTemporal.ok) {
        return probeError(candidateDef.definitionId, candidateDef.formationId, 'INVALID_OPTIONS');
    }

    const rawSourcesProp = safeProp(rawOpts, 'sources');
    const rawConvProp = safeProp(rawOpts, 'conventions');
    const rawRelProp = safeProp(rawOpts, 'relations');
    const rawTuHoaProfProp = safeProp(rawOpts, 'tuHoaProfileId');
    if (!rawSourcesProp.ok || !rawConvProp.ok || !rawRelProp.ok || !rawTuHoaProfProp.ok) {
        return probeError(candidateDef.definitionId, candidateDef.formationId, 'INVALID_OPTIONS');
    }

    const batch = runBatchInternal(
        [candidateDef.definitionId],
        chartTarget,
        {
            definitions: TRUSTED_V1_DEF_MAP.has(candidateDef.definitionId) ? [] : [candidateDef],
            sources: rawSourcesProp.value,
            conventions: rawConvProp.value,
            relations: rawRelProp.value,
            allowIsolatedCandidateDefinitions: true,
        },
        {
            allowInertSpecProbe: true,
            probeToken: token,
            tuHoaProfileId: typeof rawTuHoaProfProp.value === 'string' ? rawTuHoaProfProp.value : null,
            temporalContext: safeTemporal.value,
        },
    );

    const baseResult = batch.valid
        ? batch.results[0]
        : notEvaluableEntry(candidateDef.definitionId, candidateDef.formationId, batch.errors[0].code).result;

    return deepFreeze({
        ...baseResult,
        isInertSpecProbe: true,
        probeMode: token.mode,
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

/**
 * Returns an adapter `(def, witnessChartBundle, probeMode) => result` compatible with
 * `verifyMinimalPerturbationPairs(corpus, evaluatorFn)` in `specCorpusAdapter.js`,
 * exercising `evaluateFormationV3Ext` end-to-end across all 44 minimal-perturbation pairs.
 */
export function createMinimalPerturbationEvaluatorV3Ext() {
    return (def, witnessChartBundle, probeMode) => {
        const copy = {
            ...def,
            usage: SYNTHETIC,
            formationId: String(def.formationId).startsWith('synthetic_') ? def.formationId : `synthetic_${def.formationId}`,
            name: String(def.name).startsWith('synthetic_') ? def.name : `synthetic_${def.name}`,
        };
        delete copy.source;
        delete copy.sourceCapture;
        delete copy.decisionConditions;

        const sources =
            probeMode === 'WITH_COMPLETE_SOURCE'
                ? new Map([[copy.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]])
                : new Map();
        if (probeMode === 'WITH_COMPLETE_SOURCE') {
            const unanimousRes = evaluateFormationV3ExtSpecProbe(copy, witnessChartBundle, {
                sources,
                probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
            });
            if (
                unanimousRes.status === 'UNRESOLVED'
                && Array.isArray(unanimousRes.reasonCodes)
                && unanimousRes.reasonCodes.includes('TU_HOA_PROFILE_DEPENDENT')
                && witnessChartBundle?.meta?.canName === 'Canh'
            ) {
                return evaluateFormationV3ExtSpecProbe(copy, witnessChartBundle, {
                    sources,
                    tuHoaProfileId: 'quanshu-ming-w1-ai',
                    probeToken: createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true }),
                });
            }
            return unanimousRes;
        }

        return evaluateFormationV3Ext(copy, witnessChartBundle.handle, { sources });
    };
}

// ---------- WS-03: 5-State Non-Netted Formation AST (Thành / Phá / Cứu Giải / Biến / Unresolved) ----------

export const THANH_PHA_BIEN_APPLICABILITY_STATES = Object.freeze([
    'APPLICABLE_MATCH',
    'NOT_APPLICABLE',
    'UNRESOLVED_PREREQUISITE',
]);

export const THANH_PHA_BIEN_BREAKING_STATES = Object.freeze([
    'BROKEN',
    'INTACT',
    'UNRESOLVED_BREAK',
]);

export const THANH_PHA_BIEN_RESCUE_STATES = Object.freeze([
    'RESCUED',
    'NO_RESCUE_PRESENT',
    'NOT_NEEDED',
    'UNRESOLVED_RESCUE',
]);

export const THANH_PHA_BIEN_VARIATION_STATES = Object.freeze([
    'CAT_HOA_ENHANCED',
    'HUNG_HOA_DEGRADED',
    'MIXED_COUNTERVAILING',
    'NONE',
]);

export const THANH_PHA_BIEN_COMPOSITE_STATES = Object.freeze([
    'THANH_CACH',
    'PHA_CACH',
    'CUU_GIAI',
    'BIEN_CACH_CAT_HOA',
    'BIEN_CACH_HUNG_HOA',
    'KHONG_THANH_CACH',
    'UNRESOLVED',
]);

const MALEFIC_INTRUSION_STAR_IDS = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
    'hoa_ky',
]);

const LUC_CAT_RESCUE_STAR_IDS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
]);

const TAM_HOA_RESCUE_STAR_IDS = Object.freeze([
    'hoa_khoa',
    'hoa_quyen',
    'hoa_loc',
]);

const MAJOR_STAR_SET_FOR_TPB = new Set(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => s.starId),
);

function wrapBranchOneBased(x) {
    return ((((x - 1) % 12) + 12) % 12) + 1;
}

function collectAnchorZoneEvidence(chartEnv, anchorTargets) {
    const chart = chartEnv?.record?.chart;
    if (!chart || !Array.isArray(chart.palaces)) {
        return {
            resolvedAnchorPalaces: [],
            targetMalefics: [],
            triadMalefics: [],
            targetLucCat: [],
            triadLucCat: [],
            targetTamHoa: [],
            triadTamHoa: [],
            locTonPresent: false,
            tuanTrietOnAnchor: false,
            hostBrightnessEvidence: [],
            hasMieuVuongHost: false,
            hasHamHost: false,
        };
    }

    const byBranch = new Map();
    for (const p of chart.palaces) {
        if (p && Number.isInteger(Number(p.branchId))) {
            byBranch.set(Number(p.branchId), p);
        }
    }

    const resolvedAnchorPalaces = [];
    const anchorBranchIds = new Set();
    const triadBranchIds = new Set();

    const targetsToInspect = Array.isArray(anchorTargets) && anchorTargets.length > 0 ? anchorTargets : ['menh'];
    for (const t of targetsToInspect) {
        const pal = resolveTargetPalaceV3Ext(chartEnv.handle, t);
        if (pal && Number.isInteger(Number(pal.branchId))) {
            const b = Number(pal.branchId);
            if (!anchorBranchIds.has(b)) {
                anchorBranchIds.add(b);
                resolvedAnchorPalaces.push({ target: t, branchId: b, functionId: pal.functionId, palace: pal });
            }
            triadBranchIds.add(b);
            triadBranchIds.add(wrapBranchOneBased(b + 6));
            triadBranchIds.add(wrapBranchOneBased(b + 4));
            triadBranchIds.add(wrapBranchOneBased(b + 8));
        }
    }

    const targetMalefics = [];
    const triadMalefics = [];
    const targetLucCat = [];
    const triadLucCat = [];
    const targetTamHoa = [];
    const triadTamHoa = [];
    let locTonPresent = false;
    let tuanTrietOnAnchor = false;
    const hostBrightnessEvidence = [];
    let hasMieuVuongHost = false;
    let hasHamHost = false;

    for (const b of triadBranchIds) {
        const pal = byBranch.get(b);
        if (!pal || !Array.isArray(pal.stars)) continue;
        const isAnchor = anchorBranchIds.has(b);
        if (isAnchor && (pal.isTuan === true || pal.isTriet === true)) {
            tuanTrietOnAnchor = true;
        }
        for (const star of pal.stars) {
            if (!star || typeof star.starId !== 'string') continue;
            const sid = star.starId;
            const rec = {
                starId: sid,
                branchId: b,
                functionId: pal.functionId ?? null,
                zone: isAnchor ? 'anchor_target' : 'tam_phuong_tu_chinh',
            };
            if (MALEFIC_INTRUSION_STAR_IDS.includes(sid)) {
                if (isAnchor) targetMalefics.push(rec);
                triadMalefics.push(rec);
            }
            if (LUC_CAT_RESCUE_STAR_IDS.includes(sid)) {
                if (isAnchor) targetLucCat.push(rec);
                triadLucCat.push(rec);
            }
            if (TAM_HOA_RESCUE_STAR_IDS.includes(sid)) {
                if (isAnchor) targetTamHoa.push(rec);
                triadTamHoa.push(rec);
            }
            if (sid === 'loc_ton') {
                locTonPresent = true;
            }
            if (isAnchor && MAJOR_STAR_SET_FOR_TPB.has(sid)) {
                const br = typeof star.brightness === 'string' ? star.brightness : null;
                hostBrightnessEvidence.push({
                    starId: sid,
                    branchId: b,
                    functionId: pal.functionId ?? null,
                    brightness: br,
                });
                if (br === 'M' || br === 'V' || br === 'Miếu' || br === 'Vượng') {
                    hasMieuVuongHost = true;
                }
                if (br === 'H' || br === 'Hãm') {
                    hasHamHost = true;
                }
            }
        }
    }

    return {
        resolvedAnchorPalaces,
        triadBranchIds: [...triadBranchIds],
        byBranch,
        targetMalefics,
        triadMalefics,
        targetLucCat,
        triadLucCat,
        targetTamHoa,
        triadTamHoa,
        locTonPresent,
        tuanTrietOnAnchor,
        hostBrightnessEvidence,
        hasMieuVuongHost,
        hasHamHost,
    };
}

function mapBlockedCodeToGateIds(reasonCode) {
    const code = String(reasonCode ?? '');
    const gates = [];
    if (code.includes('brightness') || code.includes('BRIGHTNESS') || code.includes('D1') || code.includes('D-1')) gates.push('D-1');
    if (code.includes('QUALIFIER_EFFECT_REQUIRES_D2') || code.includes('D2') || code.includes('D-2')) gates.push('D-2');
    if (code.includes('tu_hoa') || code.includes('D3') || code.includes('D-3') || code.includes('TU_HOA')) gates.push('D-3');
    if (code.includes('D4') || code.includes('D-4')) gates.push('D-4');
    if (code.includes('D5') || code.includes('D-5') || code.includes('VCD')) gates.push('D-5');
    if (code.includes('marker') || code.includes('MARKER') || code.includes('SP01') || code.includes('SP-01')) gates.push('SP-01');
    if (code.includes('temporal_limit') || code.includes('TEMPORAL') || code.includes('D7') || code.includes('D-7')) gates.push('D-7');
    return gates;
}

function buildThanhPhaBienEnvelope({
    definitionId,
    formationId,
    schoolProfileId,
    baseEvaluation,
    applicabilityStatus,
    applicabilityDetail,
    breakingStatus,
    breakingDetail,
    rescueStatus,
    rescueDetail,
    variationStatus,
    variationDetail,
    unresolvedDetail,
    compositeState,
}) {
    return deepFreeze({
        schema: 'b3.formations-ast.thanh-pha-bien/1',
        schemaVersion: SCHEMA_ID_V3_EXT,
        definitionId: definitionId ?? 'UNKNOWN',
        formationId: formationId ?? null,
        schoolProfileId: schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID,
        compositeState,
        states: {
            applicability: {
                status: applicabilityStatus,
                ...applicabilityDetail,
            },
            breakingConditions: {
                status: breakingStatus,
                ...breakingDetail,
            },
            rescueConditions: {
                status: rescueStatus,
                ...rescueDetail,
            },
            variation: {
                status: variationStatus,
                ...variationDetail,
            },
            unresolvedEvidence: {
                hasUnresolvedGatesOrEvidence: unresolvedDetail.hasUnresolvedGatesOrEvidence,
                ...unresolvedDetail,
            },
        },
        applicability: {
            status: applicabilityStatus,
            ...applicabilityDetail,
        },
        breakingConditions: {
            status: breakingStatus,
            ...breakingDetail,
        },
        rescueConditions: {
            status: rescueStatus,
            ...rescueDetail,
        },
        variation: {
            status: variationStatus,
            ...variationDetail,
        },
        unresolvedEvidence: {
            hasUnresolvedGatesOrEvidence: unresolvedDetail.hasUnresolvedGatesOrEvidence,
            ...unresolvedDetail,
        },
        baseEvaluation,
        nonNetted: true,
        nettingApplied: false,
        numericalScore: null,
        publicExposure: false,
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

/**
 * Evaluates a single formation (by `definitionId` string or candidate definition/spec object)
 * into 5 distinct, non-netted structural states:
 *   1. `applicability`: `APPLICABLE_MATCH` | `NOT_APPLICABLE` | `UNRESOLVED_PREREQUISITE`
 *   2. `breakingConditions`: `BROKEN` | `INTACT` | `UNRESOLVED_BREAK`
 *   3. `rescueConditions`: `RESCUED` | `NO_RESCUE_PRESENT` | `NOT_NEEDED` | `UNRESOLVED_RESCUE`
 *   4. `variation`: `CAT_HOA_ENHANCED` | `HUNG_HOA_DEGRADED` | `MIXED_COUNTERVAILING` | `NONE`
 *   5. `unresolvedEvidence`: missing authority gates (`D-1`, `D-2`, `D-3` non-natal, `D-4`, `D-5`, `SP-01`),
 *      brightness overlay disputes (`Q-BR-01A`), and source evidence holds, plus fail-closed `compositeState`.
 */
export function evaluateFormationThanhPhaBienV3Ext(definitionIdOrSpec, preparedHandle, options = {}) {
    const extractGatesFromRawDef = (rawDef) => {
        const gSet = new Set();
        const seen = new WeakSet();
        let visitedNodes = 0;
        const visit = (n) => {
            if (!n || typeof n !== 'object' || Array.isArray(n) || hasHostileOwnProps(n)) return;
            if (seen.has(n) || ++visitedNodes > 512) return;
            seen.add(n);
            const opProp = safeProp(n, 'op');
            if (opProp.ok && opProp.present) {
                for (const g of mapBlockedCodeToGateIds(opProp.value)) gSet.add(g);
            }
            const itemsProp = safeProp(n, 'items');
            if (itemsProp.ok && isSafeDenseArray(itemsProp.value, 64)) {
                itemsProp.value.forEach(visit);
            }
            const itemProp = safeProp(n, 'item');
            if (itemProp.ok && itemProp.present) visit(itemProp.value);
            const starCondProp = safeProp(n, 'starCondition');
            if (starCondProp.ok && starCondProp.present) visit(starCondProp.value);
        };
        if (rawDef && typeof rawDef === 'object' && !Array.isArray(rawDef) && !hasHostileOwnProps(rawDef)) {
            const readingsProp = safeProp(rawDef, 'readings');
            if (readingsProp.ok && isSafeDenseArray(readingsProp.value, 64)) {
                for (const r of readingsProp.value) {
                    if (r && typeof r === 'object' && !Array.isArray(r) && !hasHostileOwnProps(r)) {
                        const condProp = safeProp(r, 'condition');
                        const exclProp = safeProp(r, 'exclusion');
                        if (condProp.ok && condProp.present) visit(condProp.value);
                        if (exclProp.ok && exclProp.present) visit(exclProp.value);
                    }
                }
            }
        }
        return [...gSet].sort();
    };
    const failClosedEnvelope = (defId, formId, reasonCode, rawDef = null) => {
        const gates = extractGatesFromRawDef(rawDef);
        const disputes = gates.includes('D-1') ? ['Q-BR-01A'] : [];
        return buildThanhPhaBienEnvelope({
            definitionId: defId,
            formationId: formId,
            schoolProfileId: DEFAULT_V1_SCHOOL_PROFILE_ID,
            baseEvaluation: notEvaluableEntry(defId, formId, reasonCode).result,
            applicabilityStatus: 'UNRESOLVED_PREREQUISITE',
            applicabilityDetail: {
                conditionStatuses: [U],
                matchedAnchors: [],
                matchedFacts: [],
                reasonCodes: [reasonCode],
            },
            breakingStatus: 'UNRESOLVED_BREAK',
            breakingDetail: {
                exclusionTreeTriggered: false,
                exclusionStatus: U,
                maleficIntrusionOnAnchor: [],
                maleficIntrusionInTriad: [],
                offendingStars: [],
                offendingPalaces: [],
                reasonCodes: [reasonCode],
            },
            rescueStatus: 'UNRESOLVED_RESCUE',
            rescueDetail: {
                lucCatStars: [],
                tamHoaStars: [],
                locTonPresent: false,
                tuanTrietOnAnchor: false,
                mieuVuongHostStars: [],
                rescueFactors: [],
                reasonCodes: [reasonCode],
            },
            variationStatus: 'NONE',
            variationDetail: {
                auspiciousSignals: [],
                adverseSignals: [],
                qualifierEffects: [],
                polarityNetted: false,
            },
            unresolvedDetail: {
                hasUnresolvedGatesOrEvidence: true,
                missingAuthorityGates: gates,
                brightnessOverlayDisputes: disputes,
                unauthenticatedSourcePrerequisites: [reasonCode],
                blockedOperands: [],
                missingFacts: [],
                reasonCodes: [reasonCode],
            },
            compositeState: 'UNRESOLVED',
        });
    };

    if (
        options !== undefined &&
        (options === null ||
            typeof options !== 'object' ||
            types.isProxy(options) ||
            Array.isArray(options) ||
            hasHostileOwnProps(options))
    ) {
        const fallbackId = typeof definitionIdOrSpec === 'string' && definitionIdOrSpec.length > 0 ? definitionIdOrSpec : 'UNKNOWN';
        return failClosedEnvelope(fallbackId, null, 'INVALID_OPTIONS');
    }

    if (
        definitionIdOrSpec === null ||
        definitionIdOrSpec === undefined ||
        types.isProxy(definitionIdOrSpec) ||
        Array.isArray(definitionIdOrSpec) ||
        (typeof definitionIdOrSpec !== 'string' && typeof definitionIdOrSpec !== 'object')
    ) {
        return failClosedEnvelope('UNKNOWN', null, 'DEFINITION_INVALID');
    }

    // Resolve candidate definition if an object or Wave-3 spec wrapper was passed
    let resolvedDefInput = definitionIdOrSpec;
    if (typeof definitionIdOrSpec === 'object') {
        if (hasHostileOwnProps(definitionIdOrSpec)) {
            return failClosedEnvelope('UNKNOWN', null, 'DEFINITION_INVALID');
        }
        const v3ProbeProp = safeProp(definitionIdOrSpec, 'v3ExecutableProbe');
        const draftProp = v3ProbeProp.ok && v3ProbeProp.present ? safeProp(v3ProbeProp.value, 'v3DraftDefinition') : { ok: false };
        if (draftProp.ok && draftProp.present && draftProp.value && typeof draftProp.value === 'object') {
            resolvedDefInput = draftProp.value;
        }
    }

    const baseEval = evaluateFormationV3Ext(resolvedDefInput, preparedHandle, options);
    if (!baseEval || baseEval.status === 'NOT_EVALUABLE') {
        const rc = baseEval?.reasonCodes?.[0] ?? 'NOT_EVALUABLE';
        return failClosedEnvelope(
            baseEval?.definitionId ?? 'UNKNOWN',
            baseEval?.formationId ?? null,
            rc,
            rc === 'DEFINITION_INVALID' ? null : resolvedDefInput,
        );
    }

    const schoolPropTpb = options ? safeProp(options, 'schoolProfileId') : { ok: true, value: undefined };
    const defsPropTpb = options ? safeProp(options, 'definitions') : { ok: true, value: undefined };
    const authPropTpb = options ? safeProp(options, 'authority') : { ok: true, present: false, value: undefined };
    const chartEnv = normalizeChartHandleForExt(
        preparedHandle,
        schoolPropTpb.ok && typeof schoolPropTpb.value === 'string' ? schoolPropTpb.value : DEFAULT_V1_SCHOOL_PROFILE_ID,
    );
    if (!chartEnv.ok) {
        return failClosedEnvelope(baseEval.definitionId, baseEval.formationId, chartEnv.reasonCode);
    }

    const defObj =
        typeof resolvedDefInput === 'string'
            ? TRUSTED_V1_DEF_MAP.get(resolvedDefInput) ??
              (defsPropTpb.ok && Array.isArray(defsPropTpb.value)
                  ? defsPropTpb.value.find((d) => d && d.definitionId === resolvedDefInput)
                  : null)
            : resolvedDefInput;

    const anchorTargets =
        baseEval.matchedAnchors?.length > 0
            ? baseEval.matchedAnchors
            : Array.isArray(defObj?.anchors) && defObj.anchors.length > 0
                ? defObj.anchors
                : ['menh'];

    const authGates = resolveV3ExtAuthorityGates(
        authPropTpb.ok && authPropTpb.present ? authPropTpb.value : {},
    );
    const zoneEv = collectAnchorZoneEvidence(chartEnv, anchorTargets);
    const isNotApplicable = (baseEval.readings ?? []).length > 0 &&
        (baseEval.readings ?? []).every((r) => (r.condition?.status ?? U) === N);

    // 1. Evaluate `applicability` (Thành cách / Base Structural Match)
    const condStatuses = (baseEval.readings ?? []).map((r) => r.condition?.status ?? U);
    let applicabilityStatus;
    if (condStatuses.includes(M)) {
        applicabilityStatus = 'APPLICABLE_MATCH';
    } else if (isNotApplicable) {
        applicabilityStatus = 'NOT_APPLICABLE';
    } else {
        applicabilityStatus = 'UNRESOLVED_PREREQUISITE';
    }

    const applicabilityDetail = {
        conditionStatuses: condStatuses,
        matchedAnchors: [...(baseEval.matchedAnchors ?? [])],
        matchedFacts: [...(baseEval.matchedFacts ?? [])],
        reasonCodes: baseEval.reasonCodes.filter((c) => c === 'CONDITION_NOT_MET' || c.startsWith('BLOCKED_OPERAND')),
    };

    // Detect D-3 profile-dependent Tứ Hóa carriers touching the anchor triad when D-3 is not active.
    const canIndex = chartEnv.record?.extFacts?.birthStem?.canIndex ?? chartEnv.record?.chart?.lunar?.canIndex;
    const triadCarrierIds = new Set();
    if (zoneEv.byBranch) {
        for (const b of zoneEv.triadBranchIds ?? []) {
            const pal = zoneEv.byBranch.get(b);
            for (const s of pal?.stars ?? []) {
                if (s && typeof s.starId === 'string') triadCarrierIds.add(s.starId);
            }
        }
    }
    const d3DisputedSlotsInZone = [];
    if (
        applicabilityStatus !== 'NOT_APPLICABLE' &&
        authGates.d3TuHoaActive !== true &&
        Number.isInteger(canIndex) &&
        canIndex >= 0 &&
        canIndex <= 9
    ) {
        for (const slot of TU_HOA_SLOTS) {
            const byProf = carriersByProfile(canIndex, slot);
            const carrierSet = new Set(Object.values(byProf));
            if (carrierSet.size > 1 && [...carrierSet].some((cid) => triadCarrierIds.has(cid))) {
                d3DisputedSlotsInZone.push(slot);
            }
        }
    }

    // 2. Evaluate `breakingConditions` (Phá cách) — silenced to INTACT when formation is NOT_APPLICABLE.
    //    Definite non-Tứ-Hóa Lục Sát on anchor ALWAYS triggers BROKEN even if d3KyDisputedInZone === true;
    //    when d3KyDisputedInZone === true under closed D-3, RUNTIME_ENGINE hoa_ky is excluded from
    //    maleficIntrusion / offendingStars / variation.adverseSignals (symmetric with !d3AuspiciousDisputedInZone).
    const exclStatuses = isNotApplicable
        ? []
        : (baseEval.readings ?? [])
            .map((r) => (r.exclusion ? r.exclusion.status : null))
            .filter((s) => s !== null);
    const exclusionTreeTriggered = !isNotApplicable && (exclStatuses.includes(M) || baseEval.intrinsicResult === 'EXCLUDED');
    const exclusionTreeUnresolved = !isNotApplicable && exclStatuses.includes(U);
    const d3KyDisputedInZone = d3DisputedSlotsInZone.includes('hoa_ky');
    const effectiveTargetMalefics = isNotApplicable
        ? []
        : (d3KyDisputedInZone
            ? zoneEv.targetMalefics.filter((m) => m.starId !== 'hoa_ky')
            : zoneEv.targetMalefics);
    const effectiveTriadMalefics = isNotApplicable
        ? []
        : (d3KyDisputedInZone
            ? zoneEv.triadMalefics.filter((m) => m.starId !== 'hoa_ky')
            : zoneEv.triadMalefics);
    const hasAnchorMalefic = effectiveTargetMalefics.length > 0;
    const hasTriadMalefic = effectiveTriadMalefics.length > 0;
    const qualifierDiminishes = !isNotApplicable && (baseEval.readings ?? []).some((r) =>
        (r.qualifiers ?? []).some((q) => q.effect === 'DIMINISHES' && q.status === M),
    );

    let breakingStatus;
    if (isNotApplicable) {
        breakingStatus = 'INTACT';
    } else if (exclusionTreeTriggered || (applicabilityStatus === 'APPLICABLE_MATCH' && hasAnchorMalefic)) {
        breakingStatus = 'BROKEN';
    } else if (exclusionTreeUnresolved || (applicabilityStatus === 'APPLICABLE_MATCH' && d3KyDisputedInZone)) {
        breakingStatus = 'UNRESOLVED_BREAK';
    } else {
        breakingStatus = 'INTACT';
    }

    const offendingStars = isNotApplicable
        ? []
        : uniq([
            ...effectiveTargetMalefics.map((m) => m.starId),
            ...(exclusionTreeTriggered ? effectiveTriadMalefics.map((m) => m.starId) : []),
        ]);
    const offendingPalaces = isNotApplicable
        ? []
        : uniq([
            ...effectiveTargetMalefics.map((m) => m.functionId ?? `branch_${m.branchId}`),
            ...(exclusionTreeTriggered ? effectiveTriadMalefics.map((m) => m.functionId ?? `branch_${m.branchId}`) : []),
        ]);

    const breakingDetail = {
        exclusionTreeTriggered,
        exclusionStatus: exclStatuses.length > 0 ? exclStatuses[0] : null,
        qualifierDiminishes,
        maleficIntrusionOnAnchor: effectiveTargetMalefics,
        maleficIntrusionInTriad: effectiveTriadMalefics,
        offendingStars,
        offendingPalaces,
        reasonCodes: isNotApplicable
            ? []
            : [
                ...(exclusionTreeTriggered ? ['BREAKING_CONDITION_MET'] : []),
                ...(hasAnchorMalefic ? ['ANCHOR_MALEFIC_INTRUSION'] : []),
                ...(exclusionTreeUnresolved ? ['EXCLUSION_TREE_UNRESOLVED'] : []),
                ...(d3KyDisputedInZone ? ['D3_HOA_KY_CARRIER_DISPUTED_IN_ZONE'] : []),
            ],
    };

    // 3. Evaluate `rescueConditions` (Cứu giải) — silenced to NOT_NEEDED when NOT_APPLICABLE; D-1/D-3 gated.
    const rescueFactors = [];
    const d3AuspiciousDisputedInZone = d3DisputedSlotsInZone.some((s) => s !== 'hoa_ky');
    if (!isNotApplicable) {
        if (zoneEv.triadLucCat.length > 0) {
            rescueFactors.push({
                factorType: 'LUC_CAT_SUPPORT',
                stars: uniq(zoneEv.triadLucCat.map((s) => s.starId)),
            });
        }
        if (zoneEv.triadTamHoa.length > 0 && !d3AuspiciousDisputedInZone) {
            rescueFactors.push({
                factorType: 'KHOA_QUYEN_LOC_SUPPORT',
                stars: uniq(zoneEv.triadTamHoa.map((s) => s.starId)),
            });
        }
        if (zoneEv.locTonPresent) {
            rescueFactors.push({
                factorType: 'LOC_TON_SUPPORT',
                stars: ['loc_ton'],
            });
        }
        if (zoneEv.hasMieuVuongHost && authGates.d1BrightnessActive === true) {
            rescueFactors.push({
                factorType: 'MIEU_VUONG_HOST_STRENGTH',
                stars: zoneEv.hostBrightnessEvidence
                    .filter((h) => h.brightness === 'M' || h.brightness === 'V' || h.brightness === 'Miếu' || h.brightness === 'Vượng')
                    .map((h) => h.starId),
            });
        }
    }

    const d1BrightnessRescueBlocked =
        !isNotApplicable &&
        breakingStatus === 'BROKEN' &&
        rescueFactors.length === 0 &&
        zoneEv.hasMieuVuongHost &&
        authGates.d1BrightnessActive !== true;

    const markerBlockedInEval = !isNotApplicable && (baseEval.blockedOperands ?? []).some((b) => String(b.reasonCode).includes('marker'));
    let rescueStatus;
    if (isNotApplicable) {
        rescueStatus = 'NOT_NEEDED';
    } else if (zoneEv.tuanTrietOnAnchor && markerBlockedInEval) {
        rescueStatus = 'UNRESOLVED_RESCUE';
    } else if (breakingStatus === 'UNRESOLVED_BREAK') {
        rescueStatus = 'UNRESOLVED_RESCUE';
    } else if (breakingStatus === 'BROKEN') {
        if (rescueFactors.length > 0) {
            rescueStatus = 'RESCUED';
        } else if (d3AuspiciousDisputedInZone && zoneEv.triadTamHoa.length > 0) {
            rescueStatus = 'UNRESOLVED_RESCUE';
        } else {
            rescueStatus = 'NO_RESCUE_PRESENT';
        }
    } else if (applicabilityStatus === 'APPLICABLE_MATCH') {
        rescueStatus = 'NOT_NEEDED';
    } else {
        rescueStatus = rescueFactors.length > 0 ? 'NOT_NEEDED' : 'NO_RESCUE_PRESENT';
    }

    const rescueDetail = {
        lucCatStars: isNotApplicable ? [] : uniq(zoneEv.triadLucCat.map((s) => s.starId)),
        tamHoaStars: isNotApplicable ? [] : uniq(zoneEv.triadTamHoa.map((s) => s.starId)),
        locTonPresent: isNotApplicable ? false : zoneEv.locTonPresent,
        tuanTrietOnAnchor: isNotApplicable ? false : zoneEv.tuanTrietOnAnchor,
        mieuVuongHostStars: isNotApplicable ? [] : zoneEv.hostBrightnessEvidence,
        rescueFactors,
        bothBreakAndRescuePreserved: breakingStatus === 'BROKEN' && rescueFactors.length > 0,
        reasonCodes: isNotApplicable
            ? []
            : [
                ...(rescueStatus === 'RESCUED' ? ['RESCUE_FACTORS_PRESENT_NON_NETTED'] : []),
                ...(rescueStatus === 'UNRESOLVED_RESCUE' ? ['RESCUE_GATED_OR_UNRESOLVED'] : []),
                ...(d1BrightnessRescueBlocked ? ['D1_HOST_BRIGHTNESS_RESCUE_GATED'] : []),
            ],
    };

    // 4. Evaluate `variation` (Biến cách — Cát Hóa vs Hung Hóa vs Mixed Countervailing)
    const auspiciousSignals = [];
    if (!isNotApplicable) {
        if (zoneEv.triadTamHoa.length > 0 && !d3AuspiciousDisputedInZone) {
            auspiciousSignals.push(...uniq(zoneEv.triadTamHoa.map((s) => `tu_hoa:${s.starId}`)));
        }
        if (zoneEv.triadLucCat.length > 0) {
            auspiciousSignals.push(...uniq(zoneEv.triadLucCat.map((s) => `luc_cat:${s.starId}`)));
        }
        if (zoneEv.locTonPresent) {
            auspiciousSignals.push('loc_ton:present');
        }
    }

    const adverseSignals = [];
    if (!isNotApplicable) {
        if (hasTriadMalefic) {
            adverseSignals.push(...uniq(effectiveTriadMalefics.map((s) => `malefic:${s.starId}`)));
        }
        if (qualifierDiminishes) {
            adverseSignals.push('qualifier:DIMINISHES');
        }
        if (exclusionTreeTriggered) {
            adverseSignals.push('exclusion:TRIGGERED');
        }
    }

    let variationStatus;
    if (isNotApplicable) {
        variationStatus = 'NONE';
    } else if (auspiciousSignals.length > 0 && adverseSignals.length > 0) {
        variationStatus = 'MIXED_COUNTERVAILING';
    } else if (auspiciousSignals.length > 0) {
        variationStatus = 'CAT_HOA_ENHANCED';
    } else if (adverseSignals.length > 0) {
        variationStatus = 'HUNG_HOA_DEGRADED';
    } else {
        variationStatus = 'NONE';
    }

    const variationDetail = {
        auspiciousSignals,
        adverseSignals,
        qualifierEffects: isNotApplicable ? [] : (baseEval.readings ?? []).flatMap((r) => r.qualifiers ?? []),
        polarityNetted: false,
    };

    // 5. Evaluate `unresolvedEvidence` & synthesized `compositeState`
    const missingGatesSet = new Set();
    if (d3DisputedSlotsInZone.length > 0) {
        missingGatesSet.add('D-3');
    }
    if (d1BrightnessRescueBlocked) {
        missingGatesSet.add('D-1');
    }
    for (const b of baseEval.blockedOperands ?? []) {
        for (const g of mapBlockedCodeToGateIds(b.reasonCode)) {
            missingGatesSet.add(g);
        }
    }
    for (const rc of baseEval.reasonCodes ?? []) {
        for (const g of mapBlockedCodeToGateIds(rc)) {
            missingGatesSet.add(g);
        }
    }
    for (const clause of baseEval.unencodedClauses ?? []) {
        for (const g of mapBlockedCodeToGateIds(clause.gating)) {
            missingGatesSet.add(g);
        }
    }
    for (const r of baseEval.readings ?? []) {
        for (const traceRow of [
            ...(r.condition?.trace ?? []),
            ...(r.exclusion?.trace ?? []),
        ]) {
            if (traceRow.status === U) {
                for (const g of mapBlockedCodeToGateIds(traceRow.op)) {
                    missingGatesSet.add(g);
                }
                for (const g of mapBlockedCodeToGateIds(traceRow.reasonCode)) {
                    missingGatesSet.add(g);
                }
            }
        }
    }
    const scanTreeGates = (node) => {
        if (!node || typeof node !== 'object' || Array.isArray(node)) return;
        for (const g of mapBlockedCodeToGateIds(node.op)) {
            missingGatesSet.add(g);
        }
        if (Array.isArray(node.items)) node.items.forEach(scanTreeGates);
        if (node.item) scanTreeGates(node.item);
        if (node.starCondition) scanTreeGates(node.starCondition);
    };
    if (baseEval.status === 'UNRESOLVED' || baseEval.status === 'NOT_EVALUABLE') {
        for (const r of defObj?.readings ?? []) {
            scanTreeGates(r.condition);
            scanTreeGates(r.exclusion);
        }
    }

    const brightnessOverlayDisputes = [];
    if (missingGatesSet.has('D-1') || (baseEval.reasonCodes ?? []).some((c) => String(c).includes('brightness'))) {
        brightnessOverlayDisputes.push('Q-BR-01A');
    }

    const unauthenticatedSourcePrerequisites = [];
    if (baseEval.evidence && baseEval.evidence.state !== 'COMPLETE' && baseEval.usage !== SYNTHETIC) {
        unauthenticatedSourcePrerequisites.push(`SOURCE_${baseEval.evidence.state}`);
    }
    if (baseEval.conventions?.unapproved?.length > 0) {
        unauthenticatedSourcePrerequisites.push(
            ...baseEval.conventions.unapproved.map((cid) => `UNAPPROVED_CONVENTION:${cid}`),
        );
    }
    if (baseEval.variantHold) {
        unauthenticatedSourcePrerequisites.push(`VARIANT_CONFLICT_OPEN:${baseEval.variantHold.conflictId}`);
    }

    const hasUnresolvedGatesOrEvidence = isNotApplicable
        ? false
        : (
            baseEval.status === 'UNRESOLVED' ||
            baseEval.status === 'CONTESTED' ||
            applicabilityStatus === 'UNRESOLVED_PREREQUISITE' ||
            breakingStatus === 'UNRESOLVED_BREAK' ||
            rescueStatus === 'UNRESOLVED_RESCUE' ||
            missingGatesSet.size > 0 ||
            unauthenticatedSourcePrerequisites.length > 0
        );

    const unresolvedDetail = {
        hasUnresolvedGatesOrEvidence,
        missingAuthorityGates: isNotApplicable ? [] : [...missingGatesSet].sort(),
        brightnessOverlayDisputes: isNotApplicable ? [] : brightnessOverlayDisputes,
        unauthenticatedSourcePrerequisites: isNotApplicable ? [] : unauthenticatedSourcePrerequisites,
        blockedOperands: isNotApplicable ? [] : [...(baseEval.blockedOperands ?? [])],
        missingFacts: isNotApplicable ? [] : [...(baseEval.missingFacts ?? [])],
        reasonCodes: isNotApplicable
            ? []
            : uniq([
                ...(baseEval.reasonCodes ?? []),
                ...(d3DisputedSlotsInZone.length > 0 ? ['TU_HOA_PROFILE_DEPENDENT_IN_TPB_ZONE'] : []),
                ...(d1BrightnessRescueBlocked ? ['D1_HOST_BRIGHTNESS_RESCUE_GATED'] : []),
            ]),
    };

    let compositeState;
    if (applicabilityStatus === 'NOT_APPLICABLE') {
        compositeState = 'KHONG_THANH_CACH';
    } else if (hasUnresolvedGatesOrEvidence) {
        compositeState = 'UNRESOLVED';
    } else if (breakingStatus === 'BROKEN') {
        compositeState = rescueStatus === 'RESCUED' ? 'CUU_GIAI' : 'PHA_CACH';
    } else if (variationStatus === 'CAT_HOA_ENHANCED') {
        compositeState = 'BIEN_CACH_CAT_HOA';
    } else if (variationStatus === 'HUNG_HOA_DEGRADED' || variationStatus === 'MIXED_COUNTERVAILING') {
        compositeState = 'BIEN_CACH_HUNG_HOA';
    } else {
        compositeState = 'THANH_CACH';
    }

    return buildThanhPhaBienEnvelope({
        definitionId: baseEval.definitionId,
        formationId: baseEval.formationId,
        schoolProfileId: baseEval.schoolProfileId,
        baseEvaluation: baseEval,
        applicabilityStatus,
        applicabilityDetail,
        breakingStatus,
        breakingDetail,
        rescueStatus,
        rescueDetail,
        variationStatus,
        variationDetail,
        unresolvedDetail,
        compositeState,
    });
}

/**
 * Evaluates a catalog or subset of formations into 5-state non-netted Thành–Phá–Biến envelopes.
 * Preserves 100% fail-closed governance (`interpretationAllowed: false`, `publicExposure: false`, `publication: 'WITHHELD'`).
 */
export function evaluateCatalogThanhPhaBienV3Ext(preparedHandle, options = {}) {
    const failCatalog = (code) =>
        deepFreeze({
            valid: false,
            status: 'NOT_EVALUABLE',
            schema: 'b3.formations-ast.thanh-pha-bien-catalog/1',
            schemaVersion: SCHEMA_ID_V3_EXT,
            errors: [{ code }],
            totalEvaluated: 0,
            countsByCompositeState: {
                THANH_CACH: 0,
                PHA_CACH: 0,
                CUU_GIAI: 0,
                BIEN_CACH_CAT_HOA: 0,
                BIEN_CACH_HUNG_HOA: 0,
                KHONG_THANH_CACH: 0,
                UNRESOLVED: 0,
            },
            results: [],
            byDefinitionId: {},
            nonNetted: true,
            publicExposure: false,
            ...GOVERNANCE_LOCKS_V3_EXT,
        });

    if (
        options !== undefined &&
        (options === null ||
            typeof options !== 'object' ||
            types.isProxy(options) ||
            Array.isArray(options) ||
            hasHostileOwnProps(options))
    ) {
        return failCatalog('INVALID_OPTIONS');
    }

    const catSchoolProp = options ? safeProp(options, 'schoolProfileId') : { ok: true, value: undefined };
    const chartEnv = normalizeChartHandleForExt(
        preparedHandle,
        catSchoolProp.ok && typeof catSchoolProp.value === 'string' ? catSchoolProp.value : DEFAULT_V1_SCHOOL_PROFILE_ID,
    );
    if (!chartEnv.ok) {
        return failCatalog(chartEnv.reasonCode);
    }

    const rawDefIds = options ? safeProp(options, 'definitionIds').value : undefined;
    let targetSpecs;
    if (rawDefIds !== undefined) {
        if (
            !isSafeDenseArray(rawDefIds, MAX_BATCH_DEFINITIONS) ||
            rawDefIds.length < 1 ||
            rawDefIds.some((id) => typeof id !== 'string' || id.length === 0)
        ) {
            return failCatalog('BATCH_SIZE');
        }
        if (new Set(rawDefIds).size !== rawDefIds.length) {
            return failCatalog('DUPLICATE_DEFINITION');
        }
        targetSpecs = rawDefIds;
    } else if (options && safeProp(options, 'definitions').present) {
        const customDefs = safeProp(options, 'definitions').value;
        if (!isSafeDenseArray(customDefs, MAX_BATCH_DEFINITIONS) || customDefs.length < 1) {
            return failCatalog('DEFINITION_INVALID');
        }
        targetSpecs = customDefs;
    } else {
        targetSpecs = TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
    }

    const countsByCompositeState = {
        THANH_CACH: 0,
        PHA_CACH: 0,
        CUU_GIAI: 0,
        BIEN_CACH_CAT_HOA: 0,
        BIEN_CACH_HUNG_HOA: 0,
        KHONG_THANH_CACH: 0,
        UNRESOLVED: 0,
    };

    const results = [];
    const byDefinitionId = {};
    for (const spec of targetSpecs) {
        const item = evaluateFormationThanhPhaBienV3Ext(spec, chartEnv.handle, options);
        results.push(item);
        byDefinitionId[item.definitionId] = item;
        if (Object.hasOwn(countsByCompositeState, item.compositeState)) {
            countsByCompositeState[item.compositeState] += 1;
        }
    }

    return deepFreeze({
        valid: true,
        status: 'EVALUATED',
        schema: 'b3.formations-ast.thanh-pha-bien-catalog/1',
        schemaVersion: SCHEMA_ID_V3_EXT,
        errors: [],
        totalEvaluated: results.length,
        countsByCompositeState,
        results,
        byDefinitionId,
        nonNetted: true,
        publicExposure: false,
        ...GOVERNANCE_LOCKS_V3_EXT,
    });
}

/**
 * Backward-compatible alias for `evaluateFormationBatchV3Ext` when evaluating the V1 trusted catalog or a definition list.
 */
export function evaluateCatalogV3Ext(preparedHandle, options = {}) {
    if (
        options !== undefined &&
        (options === null || typeof options !== 'object' || types.isProxy(options) || Array.isArray(options) || hasHostileOwnProps(options))
    ) {
        return batchFailure('INVALID_OPTIONS', null);
    }
    const rawIds = options ? safeProp(options, 'definitionIds').value : undefined;
    const ids = Array.isArray(rawIds) ? rawIds : TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId);
    return evaluateFormationBatchV3Ext(ids, preparedHandle, options);
}

export { prepareFormationChartV3Ext as prepareChartForFormationsV3Ext };
export { FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1 };

