// Isolated Formation AST V3-ext tree, single-definition, batch, and inert spec-probe evaluator.
// Pure deterministic structural evaluation: zero runtime/route wiring, zero numeric scoring or polarity netting,
// zero automatic catalog promotion, publication strictly WITHHELD, interpretationAllowed strictly false.

import { types } from 'node:util';
import { evaluateRule } from '../../src/engine/ruleEngine.js';
import { formulaByName, resolveRuntime } from '../../src/data/formulaV1.mjs';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { TU_HOA_SLOTS } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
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
import { normalizeEvidence } from '../../src/knowledge/semantics/formationsV3/sources.js';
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

function hasHostileOwnProps(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        for (const k of Object.getOwnPropertyNames(obj)) {
            if (FORBIDDEN_PROTO_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || d.get !== undefined || d.set !== undefined) return true;
        }
        for (const s of Object.getOwnPropertySymbols(obj)) {
            const d = Object.getOwnPropertyDescriptor(obj, s);
            if (!d || d.get !== undefined || d.set !== undefined) return true;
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
    const activeAny =
        authGates.d1BrightnessActive === true ||
        authGates.d3TuHoaActive === true ||
        authGates.sp01MarkerActive === true ||
        authGates.d7TemporalAdopted === true ||
        (typeof tuHoaProfileId === 'string' && tuHoaProfileId.length > 0);

    if (!activeAny && authGates.isInertSpecProbe !== true) {
        return INACTIVE_EXT_GATES;
    }

    return createSpecProbeGates({
        d1BrightnessActive: authGates.d1BrightnessActive === true,
        d3TuHoaActive: authGates.d3TuHoaActive === true,
        sp01MarkerActive: authGates.sp01MarkerActive === true,
        d7TemporalAdopted: authGates.d7TemporalAdopted === true,
        ...(typeof tuHoaProfileId === 'string' && tuHoaProfileId.length > 0 ? { tuHoaProfileId } : {}),
    });
}

function normalizeChartHandleForExt(chartOrHandle, fallbackSchoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID) {
    if (chartOrHandle === null || typeof chartOrHandle !== 'object' || types.isProxy(chartOrHandle) || Array.isArray(chartOrHandle)) {
        return { ok: false, reasonCode: 'UNPREPARED_CHART', record: null };
    }

    const directExtRec = formationChartRecordV3Ext(chartOrHandle);
    if (directExtRec) {
        if (!directExtRec.valid) {
            return { ok: false, reasonCode: directExtRec.errors?.[0]?.code ?? 'UNPREPARED_CHART', record: null };
        }
        return { ok: true, handle: chartOrHandle, record: directExtRec };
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
        return { ok: true, handle: prepared.handle, record: rec };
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
            return { ok: true, handle: hProp.value, record: nestedExt };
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
            return { ok: true, handle: prepared.handle, record: rec };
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
    return { ok: true, handle: prepared.handle, record: rec };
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
    const gatedChartArg = extRec?.v1Handle ?? extChartHandle;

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
        const leaf = evaluateBasicExtLeaf(node, extChartEnv.handle, at);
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

    if (op === 'tu_hoa_on_star') {
        const leaf = evaluateTuHoaOnStarLeaf(node, v1Handle, assignment, leafGates, at);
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
        const temporalInput =
            temporalObj !== undefined && temporalObj !== null
                ? { handle: v1Handle, temporalContext: temporalObj }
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
        const leaf = evaluateV1LeafInExtContext(node, v1Handle, assignment, leafGates, at);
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
                matched: kids.flatMap((kid) => kid.matched),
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
                matched: kid.matched,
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
    const safeTree = guardSafePlainData(tree, { maxDepth: 16, maxNodes: 256 });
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

    const authGates = resolveV3ExtAuthorityGates(rawAuth);
    const leafGates = buildLeafGatesFromResolvedAuthority(authGates, null);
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
    if (side.result === 'NOT_EVALUABLE') return false;
    if (side.possibleUnresolved.length > 0) return false;
    return !(side.result === 'UNRESOLVED' && side.matchedAnchors.length === 0);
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
    if (sources !== undefined) {
        if (
            sources === null ||
            typeof sources !== 'object' ||
            types.isProxy(sources) ||
            Array.isArray(sources) ||
            hasHostileOwnProps(sources)
        ) {
            return batchFailure('INVALID_OPTIONS', null);
        }
        const proto = Object.getPrototypeOf(sources);
        if (!proto || proto === Object.prototype || types.isProxy(proto)) {
            return batchFailure('INVALID_OPTIONS', null);
        }
        const getDesc = Object.getOwnPropertyDescriptor(proto, 'get');
        if (!getDesc || typeof getDesc.value !== 'function') {
            return batchFailure('INVALID_OPTIONS', null);
        }
        sourceGetFn = getDesc.value;
    }

    const isProbeCall = internalProbeConfig !== null && internalProbeConfig.allowInertSpecProbe === true;
    const rawAuth = isProbeCall
        ? internalProbeConfig.probeToken
        : options && Object.hasOwn(options, 'authority')
            ? options.authority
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

    const pools = resolvePoolsExt(
        {
            definitions: options?.definitions,
            conventions: options?.conventions,
            relations: options?.relations,
        },
        isProbeCall || options?.allowIsolatedCandidateDefinitions === true,
    );

    const chartEnv = normalizeChartHandleForExt(
        chartOrHandle,
        typeof options?.schoolProfileId === 'string' ? options.schoolProfileId : DEFAULT_V1_SCHOOL_PROFILE_ID,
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
        const rawSrcEntry = sourceGetFn ? sourceGetFn.call(sources, id) : undefined;
        let srcEntry;
        if (rawSrcEntry !== undefined) {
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
        const rawDefsOpt = options ? safeProp(options, 'definitions').value : undefined;
        if (rawDefsOpt !== undefined && !isSafeDenseArray(rawDefsOpt, 256)) {
            return notEvaluableEntry(def.definitionId, def.formationId ?? null, 'DEFINITION_INVALID').result;
        }
        const existingDefs = rawDefsOpt ?? [];
        const mergedOptions = {
            ...(options ?? {}),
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
        rawCandidate = {
            schemaVersion: SCHEMA_ID_V3_EXT,
            schoolProfileId: typeof rawOpts.schoolProfileId === 'string' ? rawOpts.schoolProfileId : 'W1_QUANSHU',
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

    const safeTemporal =
        rawOpts.temporalContext !== undefined
            ? guardSafePlainData(rawOpts.temporalContext, { maxDepth: 6, maxNodes: 128 })
            : { ok: true, value: null };
    if (!safeTemporal.ok) {
        return probeError(candidateDef.definitionId, candidateDef.formationId, 'INVALID_OPTIONS');
    }

    const batch = runBatchInternal(
        [candidateDef.definitionId],
        chartTarget,
        {
            definitions: TRUSTED_V1_DEF_MAP.has(candidateDef.definitionId) ? [] : [candidateDef],
            sources: rawOpts.sources,
            conventions: rawOpts.conventions,
            relations: rawOpts.relations,
            allowIsolatedCandidateDefinitions: true,
        },
        {
            allowInertSpecProbe: true,
            probeToken: token,
            tuHoaProfileId: typeof rawOpts.tuHoaProfileId === 'string' ? rawOpts.tuHoaProfileId : null,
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

        return evaluateFormationV3Ext(copy, witnessChartBundle.handle, { sources });
    };
}

export { FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1 };
