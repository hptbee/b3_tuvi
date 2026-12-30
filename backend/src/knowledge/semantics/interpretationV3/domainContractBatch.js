// Private, authority-gated batch evaluation under the M3 domain decisions (M3-DFR/1: M3-DFR-D8/1, M3-DFR-D1D6/1, M3-DFR-D3/1,
// M3-DFR-D8A/1). No route, publication grant, chart calculation or persisted birth data.
//
// GATE CLOSED (no active decision in the capability) returns EXACTLY what evaluateV3Batch returns. Nothing in this file reads an
// environment variable or flag; the only way to open the gate is an authentic owner adoption record pinned in
// domainContracts/authority.js (TRUSTED_ADOPTION_RECORD_SHA256, empty today) or, in tests and scripts only, domainContracts/simulation.js.
//
// Gate open, per unit (only the 313 M3 units; every other unit gets the unchanged evaluateV3Batch result):
//   * allowlisted READY units keep their result; only D8-REG not-computable flags are added;
//   * a pending unit is evaluated with the leaf hooks of the ACTIVE decisions. Its positive is lifted to APPLIES_UNDER_CONVENTION
//     only when every blocker group is covered by an active decision and every per-chart condition passes; otherwise the
//     downgrade stays (UNRESOLVED) with the specific reason. UNRESOLVED / CONTESTED never become NO_MATCH / DOES_NOT_APPLY.
//   * a DOES_NOT_APPLY result stays so (D8-AM5) unless a condition-side input is uncomputable / disagrees or a not-adopted convention
//     is among its determining nodes;
//   * an EXCLUDED result is a determinate claim: a not-adopted convention on an exclusion node it depends on, a disagreeing / uncomputable /
//     jointly uncomposable D8-L-AGREE/2 input, or an uncovered blocker group makes it UNRESOLVED (meta.details.exclusionPolicy);
//   * a SIMULATED capability is refused by evaluateV3BatchUnderDomainContracts (SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY); tests and scripts
//     use evaluateV3BatchUnderDomainContractsForSimulation;
//   * Rule E (resolveRuleE, relations, absence guards) is the unchanged batch machinery and sees the adjusted intrinsic results.
import { evaluateV3Batch, evaluateV3Applicability, inspectPreparedP2Unit, inspectV3Chart, __registerDomainContractChannel } from './applicability.js';
import { preparedP2Data } from './p2Preparation.js';
import { reviewedDigest } from './reviewedPacket.js';
import { missingCalculationDependencies } from './calculationDependencies.js';
import { ISOLATED_THAT_SAT_09A_UNIT_DIGEST } from './p2Encoding.js';
import { inspectAuthority, activeDecisions, authorityMode, simulationExtras, COMBINED_AUTHORITY_MODE } from '../domainContracts/authority.js';
import { DK, AUTHORITY_MODES, D3_PROFILE_ORDER, DECISION_SPEC, DECISION_INFO, P2BR_DN_PALACES, CT13_DN_PALACES, P2BR_DN_EXT_PALACES } from '../domainContracts/contracts.js';
import { loadM3Units, m3UnitViewFromRaw } from '../domainContracts/m3Units.js';
import { unitBlockerCoverage } from '../domainContracts/blockerGroups.js';
import { evaluateConventionPolicy, negativeConventionPolicy, exclusionConventionPolicy, nodeAt, notComputableFlags, activeRegistryIds, classifyUnitConventions, resultClass, altName } from '../domainContracts/d8Conventions.js';
import { DEFAULT_SCHOOL } from '../../../engine/schoolProfile.js';
import { createD1Hook, createProfileNotBoundHook, evaluateSeatLabel, d1Disputes, D1_CONTRACT, P2BR_CONTRACT, p2BrightnessDisputes, isJ2BoundUnit } from '../domainContracts/d1Brightness.js';
import { createD3Hook, hoaSlotsUsed, hoaGuardReasons, profileCells, profilePinsProblem, profileSetIdentity, lexicalGuardKinds, runtimeCastingProblem, D3_CONTRACT } from '../domainContracts/d3TuHoa.js';
import { evaluateSupBrLeaf, loadSupportingBrightnessProfile, SUPBR_CONTRACT, SUPBR_CONTRACT_STARS } from '../domainContracts/supBr.js';
import { checkSupSetGate, evalSupSetMatch, SUPSET_CONTRACT, SUPSET_DECISION_KEYS } from '../domainContracts/supSet.js';
import { checkSupGrpGate, evalSupGrpCohost, SUPGRP_CONTRACT, SUPGRP_DECISION_KEY, VALID_FUNCTIONAL_PALACES } from '../domainContracts/supGrp.js';
import { checkSupCtxGate, evalSupZoneTail, evalSupSolo, evalSupXiangSheng } from '../domainContracts/supCtx.js';
import { evaluateScope1, mainStarInventory } from '../domainContracts/d8aScope.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../../tuHoa/tuHoaProfiles.js';

// The ONLY holder of the capability-checked applicability primitives (one-shot registration; a second registration throws, so no other
// module can obtain them). Every primitive also verifies the capability.
let channel = null;
__registerDomainContractChannel((c) => { channel = c; });

const POSITIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION']);
const freeze = (x) => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const fault = (path, code) => ({ path, code });
const failBatch = (code) => freeze({ valid: false, errors: [fault('/batch', code)], results: [] });

function evalD3Profiles({ slots, natalStem, canDedupe, makeHook, evaluateHook }) {
    if (!canDedupe || !Number.isInteger(natalStem) || natalStem < 0 || natalStem > 9 || !slots.length || !slots.every((s) => TU_HOA_SLOTS.includes(s))) {
        const hookList = D3_PROFILE_ORDER.map((p) => makeHook(p));
        const runs = hookList.map((h) => evaluateHook(h));
        return { runs, uniqueRuns: runs, uniqueHooks: hookList };
    }
    const bySig = new Map();
    const runs = [];
    const uniqueRuns = [];
    const uniqueHooks = [];
    for (let i = 0; i < D3_PROFILE_ORDER.length; i += 1) {
        const p = D3_PROFILE_ORDER[i];
        const sig = slots.map((s) => tuHoaCarrier(p, natalStem, s)).join('|');
        const cached = bySig.get(sig);
        if (cached) {
            runs.push(cached.run);
        } else {
            const h = makeHook(p);
            const run = evaluateHook(h);
            bySig.set(sig, { run, hook: h });
            runs.push(run);
            uniqueRuns.push(run);
            uniqueHooks.push(h);
        }
    }
    return { runs, uniqueRuns, uniqueHooks };
}

const hasOp = (tree, op) => !!tree && (tree.op === op || (tree.items ?? []).some((n) => hasOp(n, op)) || (tree.item ? hasOp(tree.item, op) : false));
// Composition of leaf hooks; the subtree-override hooks (beginTree / forceNode) of any member are forwarded.
const compose = (...hooks) => {
    const list = hooks.filter(Boolean);
    if (!list.length) return null;
    const composed = (node, side, path, env) => { for (const h of list) { const r = h(node, side, path, env); if (r) return r; } return undefined; };
    const begin = list.filter((h) => h.beginTree), force = list.filter((h) => h.forceNode);
    if (begin.length) composed.beginTree = (tree, side) => begin.forEach((h) => h.beginTree(tree, side));
    if (force.length) composed.forceNode = (side, path) => { for (const h of force) { const r = h.forceNode(side, path); if (r) return r; } return null; };
    return composed;
};

/** Contract details (hook answers) found on trace rows of an evaluation. */
function contractRows(result) {
    return [...(result.determiningNodes ?? []), ...(result.unresolved ?? []), ...(result.maskedUnresolved ?? [])].filter((r) => r.contract);
}
const leafReasons = (result) => [...new Set(contractRows(result).filter((r) => r.status === 'UNRESOLVED').flatMap((r) => r.contract.reasons ?? []))].sort();
// OD-QBR01A-01 (narrowed Option B): inside p2PendingOutcome only, a masked exclusion-side OVERLAY_PENDING_QBR01A leaf
// (masked inside an `and(...)` subtree because a sibling conjunct evaluated determinately to NO_MATCH) does not populate meta.reasons.
const isMaskedExclusionQbr01a = (r) =>
    r.side === 'exclusion'
    && Array.isArray(r.contract?.reasons)
    && r.contract.reasons.length > 0
    && r.contract.reasons.every((x) => x === 'OVERLAY_PENDING_QBR01A');
const p2PendingLeafReasons = (result) => {
    const activeRows = [...(result.determiningNodes ?? []), ...(result.unresolved ?? [])].filter((r) => r.contract);
    const maskedRows = (result.maskedUnresolved ?? []).filter((r) => r.contract && !isMaskedExclusionQbr01a(r));
    return [...new Set([...activeRows, ...maskedRows].filter((r) => r.status === 'UNRESOLVED').flatMap((r) => r.contract.reasons ?? []))].sort();
};

function metaOf(ctx, extra = {}) {
    return {
        authorityMode: ctx.mode, adopted: ctx.mode === AUTHORITY_MODES.OWNER || ctx.mode === COMBINED_AUTHORITY_MODE, simulated: ctx.mode === AUTHORITY_MODES.SIMULATED,
        decisionSpec: DECISION_SPEC.id, decisionIds: [],
        lifted: false, contracts: [], decisions: [], flags: [], reasons: [], groups: [], attribution: null, disputes: [], details: {}, ...extra,
    };
}
const strip = ({ domainOverlay, ...rest }) => rest; // eslint-disable-line no-unused-vars
const finishDecisions = (meta, used) => {
    meta.decisions = [...used].sort();
    meta.contracts = [...new Set(meta.decisions.map((d) => DECISION_INFO[d].contractId))].sort();
    meta.decisionIds = [...new Set(meta.decisions.map((d) => DECISION_INFO[d].specDecisionId))].sort();
};

/** Whole-tree evaluation once per registered Tu Hoa profile; determinate only when all tri-state classes agree. */
function mergeProfiles(runs, stem, slots) {
    const cls = (r) => resultClass(r.result);
    const byProfile = Object.fromEntries(runs.map((r, i) => [D3_PROFILE_ORDER[i], r.result]));
    if (new Set(runs.map(cls)).size === 1) {
        const first = runs[0];
        if (cls(first) !== 'POSITIVE') return { agree: true, merged: first, byProfile };
        const conventions = [...new Set(runs.flatMap((r) => r.conventions))].sort();
        const result = runs.some((r) => r.result === 'APPLIES_UNDER_CONVENTION') ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES';
        return { agree: true, merged: { ...first, result, conventions }, byProfile };
    }
    return { agree: false, merged: { ...runs[0], result: 'UNRESOLVED' }, byProfile, cells: profileCells(stem, slots) };
}

/**
 * Reasons the chart facts cannot support a determinate contract-shaped result for this unit (empty = none). Pure; exported for tests.
 * trees: every tree the evaluation can use (the unit's own condition/exclusion and the D8-L-AGREE/2 replacement trees).
 * facts: { calendarCertainty, inventory: mainStarInventory(chart), castingProblem: () => runtimeCastingProblem(natal) | null }.
 */
export function domainContractChartGuards(trees, facts, l10) {
    const out = [];
    if (facts.calendarCertainty !== 'COMPUTED') out.push(facts.calendarCertainty == null ? 'CALENDAR_CERTAINTY_UNKNOWN' : 'CALENDAR_CERTAINTY_NOT_COMPUTED');
    if (trees.some((t) => hasOp(t, 'host_stars')) && facts.inventory?.complete !== true) out.push('HOST_STARS_INVENTORY_INCOMPLETE');
    if (l10) { const p = facts.castingProblem(); if (p) out.push(p); }
    return out;
}

const MAJOR_STAR_SET = Object.freeze(new Set([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
]));
const NON_MENH_PALACE_SET = Object.freeze(new Set([
    'huynh_de', 'phu_the', 'tu_tuc', 'tai_bach', 'tat_ach',
    'thien_di', 'no_boc', 'quan_loc', 'dien_trach', 'phuc_duc', 'phu_mau',
]));
const SCOPE1_CLEAR_ALTS = Object.freeze(new Set(['ADD', 'SOLO_GATE_REMOVE']));
const EX1_CLEAR_ALTS = Object.freeze(new Set(['PAIR_LEVEL', 'NO_TAIL']));

/**
 * Capability-gated Scope-008 negative/exclusion convention settlement (MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG and
 * MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL). Pure; never manufactures APPLIES and never mutates meta.decisions on POSITIVE runs.
 * Enforces F-B1-03 (wholly excludes units carrying any ENTRY_LEVEL EX-1 alternative such as P2:cu_mon:tu_tuc:2),
 * F-B1-04 (isJ2BoundUnit + DEFAULT_SCHOOL.id + MAJOR_STAR_SET + NON_MENH_PALACE_SET + !m3.units), and F-B1-05.
 */
export function applyScope008P2NegSettle(unit, core, ctx, meta = null) {
    const scope1Active = ctx?.active?.has(DK.P2_SCOPE1_LISTED_PAIR_NEG) === true;
    const ex1Active = ctx?.active?.has(DK.P2_EX1_ENTRY_TAIL_EXCL) === true;
    if (!scope1Active && !ex1Active) return { core, cleared: [], keys: [] };
    const hostStarId = unit?.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? null;
    const targetPalaceId = unit?.anchors?.palace?.functionPalaceId ?? null;
    if (!unit || !isJ2BoundUnit(unit) || ctx.chartRef?.schoolId !== DEFAULT_SCHOOL.id
        || !MAJOR_STAR_SET.has(hostStarId) || !NON_MENH_PALACE_SET.has(targetPalaceId)
        || ctx.m3?.units?.has(unit.unitId)
        || ctx.calendarCertainty !== 'COMPUTED' || ctx.inventory?.complete !== true) {
        return { core, cleared: [], keys: [] };
    }
    const coreLeafReasons = core?.domainOverlay ? p2PendingLeafReasons(core) : [];
    if ((core?.errors?.length ?? 0) > 0 || (core?.unresolved?.length ?? 0) > 0
        || coreLeafReasons.length > 0 || (meta?.reasons?.length ?? 0) > 0 || (meta?.flags?.length ?? 0) > 0) {
        return { core, cleared: [], keys: [] };
    }
    const convs = Array.isArray(core.conventions) ? core.conventions : [];
    const altChecks = Array.isArray(core.alternativeChecks) ? core.alternativeChecks : [];
    const uncompAlts = Array.isArray(core.uncomputableAlternatives) ? core.uncomputableAlternatives : [];
    const cleared = [];
    const keys = [];
    if (scope1Active && core.result === 'DOES_NOT_APPLY' && convs.includes('SCOPE-1')) {
        const brokenScope1 = uncompAlts.some((u) => u.convention === 'SCOPE-1' && u.alternativeMissing !== true);
        const decisiveScope1 = altChecks.filter((c) => c.convention === 'SCOPE-1' && c.decisive === true);
        if (!brokenScope1 && decisiveScope1.length > 0
            && decisiveScope1.every((c) => c.side === 'condition' && SCOPE1_CLEAR_ALTS.has(altName(c.alternative)))) {
            cleared.push('SCOPE-1');
            keys.push(DK.P2_SCOPE1_LISTED_PAIR_NEG);
        }
    }
    if (ex1Active && core.result === 'EXCLUDED' && convs.includes('EX-1')) {
        const brokenEx1 = uncompAlts.some((u) => u.convention === 'EX-1' && u.alternativeMissing !== true);
        const allEx1 = altChecks.filter((c) => c.convention === 'EX-1');
        const hasEntryLevelAlt = allEx1.some((c) => altName(c.alternative) === 'ENTRY_LEVEL');
        const decisiveEx1 = allEx1.filter((c) => c.decisive === true);
        if (!brokenEx1 && !hasEntryLevelAlt && decisiveEx1.length > 0
            && decisiveEx1.every((c) => c.side === 'exclusion' && EX1_CLEAR_ALTS.has(altName(c.alternative)))) {
            cleared.push('EX-1');
            keys.push(DK.P2_EX1_ENTRY_TAIL_EXCL);
        }
    }
    if (!cleared.length) return { core, cleared: [], keys: [] };
    const clearedSet = new Set(cleared);
    return {
        core: { ...core, conventions: convs.filter((c) => !clearedSet.has(c)) },
        cleared: cleared.sort(),
        keys: keys.sort(),
    };
}
const SUPBR_STAR_SET = Object.freeze(new Set(SUPBR_CONTRACT_STARS));

function hasExactMvPairLeaf(tree, { excludeThaiDuongPalaces = null, majorOnly = false } = {}) {
    if (!tree || typeof tree !== 'object') return false;
    if (tree.op === 'brightness'
        && (!majorOnly || MAJOR_STAR_SET.has(tree.star))
        && Array.isArray(tree.grades) && tree.grades.length === 2 && tree.grades[0] === 'M' && tree.grades[1] === 'V'
        && !(excludeThaiDuongPalaces && tree.star === 'thai_duong' && excludeThaiDuongPalaces.includes(tree.target))) {
        return true;
    }
    return (Array.isArray(tree.items) && tree.items.some((n) => hasExactMvPairLeaf(n, { excludeThaiDuongPalaces, majorOnly })))
        || hasExactMvPairLeaf(tree.item, { excludeThaiDuongPalaces, majorOnly });
}

function m3Intrinsic(handle, view, info, ctx) {
    const { chartHandle, capability, active } = ctx;
    const unit = info.unit;
    const classes = classifyUnitConventions(view, ctx.m3.registry, active);
    // Recorded reading alternatives with a full replacement tree that the engine plan may not bind are also evaluated directly (D8-L-AGREE/2).
    const extraVariants = classes.inputs.filter((i) => i.tree && !i.dropsRelations && i.side !== 'relation' && (i.side === 'condition' || i.side === 'exclusion'))
        .map((i) => ({ key: String(i.idx), tree: i.tree }));
    const overlay = (leafHook) => channel.evaluateWithOverlay(handle, chartHandle, { leafHook, deferAuthority: true, extraVariants: extraVariants.length ? extraVariants : null }, capability);
    const slots = hoaSlotsUsed(unit.condition, unit.exclusion);
    const brightness = hasOp(unit.condition, 'brightness') || hasOp(unit.exclusion, 'brightness');
    const d1 = active.has(DK.D1) && brightness ? (view.locatorSource === 'J2' ? ctx.d1Hook : createProfileNotBoundHook()) : null;
    const pinProblem = slots.length ? profilePinsProblem() : null;
    const l10 = active.has(DK.L10) && slots.length > 0 && !pinProblem;
    const p2Data = preparedP2Data(handle);
    const canSkipRun0 = Boolean(l10 || d1)
        && p2Data?.interpretationAllowed === false
        && !ctx.inputMissing
        && !(info.executionBlockers?.length)
        && unit.provenance.migration?.disposition !== 'BLOCKED_SOURCE_OR_DOMAIN'
        && missingCalculationDependencies(p2Data.dependencies, ctx.chartRef).length === 0;
    // 1. Baseline (no hooks). Allowlisted READY units, early returns and non-pending results stop here with the unchanged result.
    const run0 = canSkipRun0 ? null : overlay(null);
    if (!canSkipRun0 && run0.domainOverlay?.interpretationAllowed !== false) {
        const meta = metaOf(ctx);
        if (active.has(DK.D8_REG)) {
            meta.flags = notComputableFlags(view, { decisiveIds: new Set(run0.conventions), registryIds: activeRegistryIds(active), registry: ctx.m3.registry });
            if (meta.flags.length) finishDecisions(meta, [DK.D8_REG]);
        }
        return { ...strip(run0), domainContracts: meta };
    }
    // 2. Pending unit: evaluate with the hooks of the active decisions only.
    const used = new Set(); // decisions that shaped this unit's evaluation
    if (d1) used.add(DK.D1);
    if (d1 && view.starId === 'thai_duong' && active.has(DK.DN_COMBINED) && view.locatorSource === 'J2') used.add(DK.DN_COMBINED);
    if (d1 && active.has(DK.BR_MV_PAIR) && active.has(DK.DN_COMBINED) && view.locatorSource === 'J2' && (hasExactMvPairLeaf(unit.condition) || hasExactMvPairLeaf(unit.exclusion))) used.add(DK.BR_MV_PAIR);
    let hoaGuards = null;
    let base = run0, merge = null, cores = [run0], hookList = [null];
    const natalLayer = unit.calculationLayer === 'NATAL' && (view.timing === null || view.timing === 'NATAL');
    if (l10) {
        const lexical = lexicalGuardKinds(view.clause);
        const guards = { huaX: classes.huaX, generic: lexical.generic, temporal: lexical.temporal, temporalSlots: lexical.temporalSlots };
        hoaGuards = hoaGuardReasons(unit, guards);
        const extraTrees = extraVariants.length
            ? extraVariants.flatMap((v) => [v.tree?.condition, v.tree?.exclusion].filter(Boolean))
            : [];
        const planTrees = Array.isArray(p2Data?.plan)
            ? p2Data.plan.flatMap((exp) => (exp?.generated?.variants ?? []).flatMap((v) => [v?.condition, v?.exclusion].filter(Boolean)))
            : [];
        const evalSlots = (extraTrees.length || planTrees.length)
            ? hoaSlotsUsed(unit.condition, unit.exclusion, ...extraTrees, ...planTrees)
            : slots;
        const layerOpt = natalLayer ? 'NATAL' : 'DECADAL';
        const res = evalD3Profiles({
            slots: evalSlots,
            natalStem: ctx.natalStem,
            canDedupe: ctx.canDedupeD3 === true,
            makeHook: (p) => compose(createD3Hook(p, { layer: layerOpt, guards }), d1),
            evaluateHook: (h) => overlay(h),
        });
        hookList = res.uniqueHooks;
        merge = mergeProfiles(res.runs, ctx.natalStem, slots);
        base = merge.merged; cores = res.uniqueRuns; used.add(DK.L10);
    } else if (d1) { base = overlay(d1); cores = [base]; hookList = [d1]; }
    const meta = metaOf(ctx, { reasons: base.domainOverlay ? leafReasons(base) : [] });
    if (active.has(DK.D1)) meta.disputes = d1Disputes({ unitId: view.unitId, hostStar: view.starId, hostBranch: ctx.menhBranch });
    if (!base.domainOverlay) return { ...strip(base), domainContracts: meta };
    if (merge && !merge.agree) {
        meta.reasons = [...new Set([...meta.reasons, 'TU_HOA_PROFILE_DEPENDENT'])];
        meta.details.tuHoa = { byProfile: merge.byProfile, cells: merge.cells };
    }
    if (pinProblem) meta.reasons.push(pinProblem);
    if (l10) meta.profileSet = profileSetIdentity();
    finishDecisions(meta, used);

    // Chart-fact guards of the open gate (never applied when the gate is closed): every chart fact derives from the calendar
    // conversion, so a certainty other than COMPUTED (or none supplied) leaves nothing determinate; a host_stars leaf needs a complete
    // main-star inventory (HOST-STARS-EXACT/2); an L-10 evaluation needs the chart's own Hoa casting to be the RUNTIME_ENGINE profile.
    const trees = [unit.condition, unit.exclusion, ...classes.inputs.flatMap((i) => (i.tree ? [i.tree.condition, i.tree.exclusion] : []))];
    const guards = domainContractChartGuards(trees, ctx, l10);
    if (guards.length && !['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED'].includes(base.result)) {
        meta.reasons = [...new Set([...meta.reasons, ...guards])];
        meta.details.chartGuards = guards;
        const pending = POSITIVE.has(base.result) && base.domainOverlay?.authorityError ? [base.domainOverlay.authorityError] : [];
        return { ...strip(base), result: 'UNRESOLVED', errors: [...base.errors, ...pending, ...guards.map((g) => fault('/domainContracts', g))], domainContracts: meta };
    }

    // A not-adopted convention (CONVENTION-NOT-ADOPTED/1) or an uncomputable alternative disturbs a determinate negative / exclusion only
    // when the result DEPENDS on that node: re-evaluate with the node forced UNRESOLVED; if the unit keeps `expected`, no reading of the
    // node can change it. A node path that does not exist in the compiled tree cannot be forced, so nothing proves independence
    // (FORCE_PATH_MISSING, fail closed).
    const dependsOn = (nodes, reasonOf, expected) => {
        if (!nodes.length) return [];
        const missing = nodes.some((f) => nodeAt(unit[f.side], f.path) === undefined) ? ['FORCE_PATH_MISSING'] : [];
        const present = nodes.filter((f) => nodeAt(unit[f.side], f.path) !== undefined);
        if (!present.length) return missing;
        const at = new Map(present.map((f) => [`${f.side}|${f.path}`, f]));
        const force = () => undefined;
        force.forceNode = (side, path) => { const f = at.get(`${side}|${path}`); return f ? { detail: { contract: 'M3-DFR-D8/1', decision: reasonOf(f), state: 'UNRESOLVED', reasons: [reasonOf(f)] } } : null; };
        const depends = hookList.some((h) => overlay(compose(force, h)).result !== expected) ? [...new Set(present.map(reasonOf))] : [];
        return [...missing, ...depends];
    };

    // 2b. A condition-side NO_MATCH stays DOES_NOT_APPLY (D8-AM5) unless an input or a not-adopted convention disturbs it.
    if (base.result === 'DOES_NOT_APPLY') {
        const policies = cores.map((core) => negativeConventionPolicy({ view, core, active, registry: ctx.m3.registry }));
        const reasons = [...new Set(policies.flatMap((p) => p.reasons))];
        if (!reasons.length) reasons.push(...dependsOn(policies[0]?.forceNodes ?? [], (f) => `CONVENTION_NOT_ADOPTED:${f.id}`, 'DOES_NOT_APPLY'));
        if (!reasons.length) reasons.push(...dependsOn(policies.flatMap((p) => p.softNodes ?? []), () => 'CONVENTION_ALTERNATIVE_UNCOMPUTABLE', 'DOES_NOT_APPLY'));
        if (!reasons.length) return { ...strip(base), domainContracts: meta };
        meta.reasons = [...new Set([...meta.reasons, ...reasons])];
        return { ...strip(base), result: 'UNRESOLVED', errors: [...base.errors, ...reasons.map((f) => fault('/domainContracts', f))], domainContracts: meta };
    }

    // 2c. A determinate EXCLUDED is a claim like a positive (D-8 exclusion-side policy): a not-adopted convention on an exclusion node it
    // depends on, a D8-L-AGREE/2 input that disagrees / cannot be computed / cannot be composed jointly, or an uncovered blocker group
    // makes it UNRESOLVED. The record of the check is meta.details.exclusionPolicy.
    if (base.result === 'EXCLUDED') {
        const policies = cores.map((core) => exclusionConventionPolicy({ view, core, active, registry: ctx.m3.registry }));
        const reasons = [...new Set(policies.flatMap((p) => p.reasons))];
        const coverage = unitBlockerCoverage(view.blockers, active, { starId: view.starId });
        meta.groups = coverage.rows.map(({ blocker, group, covered, by, reason }) => ({ blocker, group, covered, by, reason }));
        for (const g of coverage.uncovered) reasons.push(`DOMAIN_CONTRACT_GROUP_NOT_COVERED:${g}`);
        for (const r of coverage.rows) if (r.covered && r.by) used.add(r.by);
        if (!reasons.length) reasons.push(...dependsOn(policies[0]?.forceNodes ?? [], (f) => `CONVENTION_NOT_ADOPTED:${f.id}`, 'EXCLUDED'));
        const failures = [...new Set(reasons)];
        meta.details.exclusionPolicy = { checked: true, reasons: failures };
        finishDecisions(meta, used);
        if (!failures.length) return { ...strip(base), domainContracts: meta };
        meta.reasons = [...new Set([...meta.reasons, ...failures])];
        return { ...strip(base), result: 'UNRESOLVED', errors: [...base.errors, ...failures.map((f) => fault('/domainContracts', f))], domainContracts: meta };
    }
    if (!POSITIVE.has(base.result)) return { ...strip(base), domainContracts: meta };

    // 3. Pending positive: lift only when every blocker group is covered and every per-chart condition passes.
    const failures = [];
    const coverage = unitBlockerCoverage(view.blockers, active, { starId: view.starId });
    meta.groups = coverage.rows.map(({ blocker, group, covered, by, reason }) => ({ blocker, group, covered, by, reason }));
    if (!view.blockers.length) failures.push('REVIEW_WITHHELD_NOT_LIFTABLE'); // READY positives withheld by integration review: never lifted
    for (const g of coverage.uncovered) failures.push(`DOMAIN_CONTRACT_GROUP_NOT_COVERED:${g}`);
    if (pinProblem) failures.push(pinProblem);
    // D3-AM2 / D3-AM3: a unit whose Hoa reading is guarded (lexical 化吉 / 化...祿, or the 化X reading MARKER_IN_HOST / HOST_CARRIER) is withheld.
    // The guarded subtree is UNRESOLVED; a positive that only survives through a sibling arm outside it is still refused (fail closed).
    for (const g of hoaGuards ?? []) failures.push(g);
    if (!natalLayer && slots.length) failures.push('TU_HOA_DECADAL_OUT_OF_SCOPE');
    if (merge && !merge.agree) failures.push('TU_HOA_PROFILE_DEPENDENT');
    const hasD8a = coverage.rows.some((r) => r.group === 'D8A') || view.conventions.some((c) => c.id === 'SCOPE-1');
    for (const r of coverage.rows) if (r.covered && r.by) used.add(r.by);
    {
        // Conventions (D8-REG registry entries, D8-L-AGREE/2 inputs, CONVENTION-NOT-ADOPTED/1, registry hash), evaluated for every profile run.
        const policies = cores.filter((core) => POSITIVE.has(core.result)).map((core) => evaluateConventionPolicy({ view, core, active, registry: ctx.m3.registry }));
        const policy = policies[0] ?? evaluateConventionPolicy({ view, core: base, active, registry: ctx.m3.registry });
        failures.push(...policies.flatMap((p) => p.reasons));
        meta.flags = policy.flags; meta.details.conventions = policy.details;
        const regIds = activeRegistryIds(active);
        if (view.usedIds.some((id) => regIds.has(id))) used.add(DK.D8_REG);
        if (policy.details.localIds.length || policy.details.agreement?.inputs?.length) { if (active.has(DK.D8_L_AGREE)) used.add(DK.D8_L_AGREE); }
        if (policy.huaAgree && active.has(DK.D3_HUA_AGREE)) used.add(DK.D3_HUA_AGREE);
        // SCOPE-1 (D8a-0 with solo agreement, HOST-STARS-EXACT/2).
        if (hasD8a) {
            const scope = evaluateScope1({ view, unit, host: view.starId, normalized: ctx.chart, evalLeaf: (leaf) => channel.evaluateLeafForDomainContracts(chartHandle, leaf, capability) });
            meta.details.scope1 = scope.scope1 ?? scope.reasons[0];
            if (!scope.covered) failures.push(...scope.reasons);
            else if (scope.scope1 !== 'SOLO_HOST_NON_DECISIVE' || base.conventions.includes('SCOPE-1')) failures.push(...(scope.reasons.length ? scope.reasons : ['CONVENTION_OPEN']));
            if (active.has(DK.D8A)) used.add(DK.D8A);
        }
        // Seat-label units (D-1): the label must be supported by the bound W2 cell(s).
        if (view.seatLabel !== null && active.has(DK.D1)) {
            const seat = evaluateSeatLabel({ view, normalized: ctx.chart, profiles: ctx.extras?.d1Profiles ?? null, dnCombined: active.has(DK.DN_COMBINED), hourBranch: ctx.hourBranch, inputMissing: ctx.inputMissing });
            meta.details.seatLabel = { supported: seat.supported, state: seat.state, reasons: seat.reasons, branches: seat.branches, cells: seat.cells ?? null, contest: seat.contest ?? null };
            if (!seat.supported) failures.push(...seat.reasons.map((r) => `SEAT_LABEL:${seat.state}:${r}`));
            else meta.attribution = { ...(meta.attribution ?? {}), seatLabel: seat.attribution };
            used.add(DK.D1);
            if (view.starId === 'thai_duong' && active.has(DK.DN_COMBINED)) used.add(DK.DN_COMBINED);
        }
    }
    // Leaf-level contract answers that decided the positive (attribution of the grade actually used).
    const d1Rows = contractRows(base).filter((r) => r.contract.contract === D1_CONTRACT && r.contract.attribution);
    if (d1Rows.length) meta.attribution = { ...(meta.attribution ?? {}), leaves: d1Rows.map((r) => ({ side: r.side, path: r.path, state: r.contract.state, ...r.contract.attribution })) };
    if (merge?.agree) meta.attribution = { ...(meta.attribution ?? {}), tuHoa: { profiles: D3_PROFILE_ORDER, rule: D3_CONTRACT, ...profileSetIdentity() } };
    finishDecisions(meta, used);

    const out = strip(base);
    if (failures.length) {
        meta.reasons = [...new Set([...meta.reasons, ...failures])];
        return { ...out, result: 'UNRESOLVED', errors: [...base.errors, base.domainOverlay.authorityError, ...[...new Set(failures)].map((f) => fault('/domainContracts', f))], domainContracts: meta };
    }
    meta.lifted = true; meta.liftedFrom = base.domainOverlay.authorityError.code;
    return { ...out, result: 'APPLIES_UNDER_CONVENTION', domainContracts: meta };
}

/**
 * Palace-family (wave 5) unit whose source is READY_PENDING_DECISION with decision keys in `blockers` (p2Encoding.palacePendingDecisions).
 * Gate: every listed key must be active in this capability (resolved from the trusted base, like M3); otherwise the result is exactly the
 * default evaluation (UNRESOLVED, P2_DECISION_PENDING). With every key active:
 *   * D-1 (MDC-D1-D6/1#D1) is Menh-scoped and never decides a palace brightness leaf: a unit listing it stays at its default evaluation
 *     with PALACE_BRIGHTNESS_NOT_DECIDED (the record leaves "DK.D1 extension to P2 palace units" UNRESOLVED; p2Encoding also refuses it);
 *   * L-10 (MDC-D3/1#L-10) evaluates Hoa leaves under every
 *     registered complete profile and is determinate only when all agree (natal only, the D3-AM2/AM3 guards, the runtime casting check);
 *   * an MDC-P2SETS/1 key authorises the unit's explicit member encoding; it adds no hook;
 *   * MDC-P2BR/1#P2-BR (owner decision OD-D1D6-P2-01) gives the unit's brightness leaves the palace D-1 hook (createD1Hook palace scope:
 *     W2 at the branch of the function palace holding the star) for a J2-bound unit, PROFILE_NOT_BOUND otherwise. MDC-P2BR/1#P2-BR-DN, when
 *     the unit lists it, adds DN-AGREE/1 + COMBINED for a Thai Duong leaf at Nô Bộc / Tài Bạch (子/午 only). A listed P2-BR key with no
 *     brightness leaf, or a listed P2-BR-DN key with no such Thai Duong leaf (or without P2-BR), is refused (P2_DECISION_NOT_USED);
 *   * a listed L-10 key whose leaves the unit does not have is refused (P2_DECISION_NOT_USED), never silently accepted;
 *   * the chart guards of the open gate apply (calendar certainty COMPUTED, complete host_stars inventory, L-10 casting).
 * A positive is lifted to APPLIES_UNDER_CONVENTION (meta.lifted, meta.decisions = the listed keys); a negative is restored. UNRESOLVED,
 * CONTESTED and NOT_EVALUABLE are never changed. Every failure leaves the unit UNRESOLVED with its reason.
 */
function p2Intrinsic(handle, info, ctx) {
    const { chartHandle, capability } = ctx;
    return p2PendingOutcome(info, ctx, {
        baseline: () => evaluateV3Applicability(handle, chartHandle),
        overlay: (leafHook) => channel.evaluateWithOverlay(handle, chartHandle, { leafHook, deferAuthority: true }, capability),
    });
}

let cachedSupBrProfile = null;
function defaultSupBrProfile() {
    if (!cachedSupBrProfile) cachedSupBrProfile = loadSupportingBrightnessProfile();
    return cachedSupBrProfile;
}

/**
 * Disjoint star-class brightness dispatcher when BOTH MDC-P2BR/1 and MDC-SUPBR/1 are active and applicable:
 *   - 14 major stars -> d1Hook (MDC-P2BR/1)
 *   - SUPBR_CONTRACT_STARS (van_khuc, kinh_duong, da_la) -> supBrHook (MDC-SUPBR/1)
 *   - All other supporting stars (van_xuong, hoa_tinh, linh_tinh, huu_bat, ...) -> undefined (fail-closed BRIGHTNESS_UNAPPROVED).
 */
export function createDisjointBrightnessHook({ d1Hook = null, supBrHook = null } = {}) {
    return (node, side, path, env) => {
        if (node?.op !== 'brightness') return undefined;
        if (MAJOR_STAR_SET.has(node.star)) return d1Hook ? d1Hook(node, side, path, env) : undefined;
        if (SUPBR_STAR_SET.has(node.star)) return supBrHook ? supBrHook(node, side, path, env) : undefined;
        return undefined;
    };
}

/**
 * Pure leaf hook adapter for MDC-SUPBR/1#SUP-BR brightness leaves inside p2PendingOutcome.
 * Fails closed unless DK.SUP_BR is active and unit binds J2; zero effect on inactive/major paths.
 */
export function createSupBrHook({ unit = null, active = new Set(), profile = null } = {}) {
    return (node, _side, _path, env) => {
        if (node.op !== 'brightness') return undefined;
        const resolvedProfile = profile ?? defaultSupBrProfile();
        const palace = (env?.normalized?.palaces ?? []).find((p) => p.functionId === node.target) ?? null;
        const detailBase = { contract: SUPBR_CONTRACT, decision: 'SUP-BR', op: 'brightness', star: node.star, target: node.target, grades: node.grades };
        if (!palace) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${node.target}`] } };
        }
        const present = (palace.stars ?? []).some((s) => s.starId === node.star);
        const res = evaluateSupBrLeaf({
            starId: node.star,
            branchId: palace.branchId,
            grades: node.grades,
            rawToken: node.rawToken ?? null,
            profile: resolvedProfile,
            active,
            unit,
            starPresentAtTarget: present,
        });
        if (res.status === 'MATCH' || res.status === 'NO_MATCH') {
            return {
                status: res.status,
                detail: { ...res.detail, ...detailBase, reasons: [], attribution: res.detail.evaluatedGrade },
            };
        }
        return {
            status: 'UNRESOLVED',
            detail: { ...res.detail, ...detailBase },
        };
    };
}

const SUPSET_LEAF_TO_KIND = Object.freeze({
    supset_ji: 'ji',
    supset_sisha: 'sisha',
    supset_sha: 'sha',
});
const SUPSET_LEAF_TO_KEY = Object.freeze({
    supset_ji: SUPSET_DECISION_KEYS.SUP_JI,
    supset_sisha: SUPSET_DECISION_KEYS.SUP_SISHA,
    supset_sha: SUPSET_DECISION_KEYS.SUP_SHA,
});
const SUPSET_LEAF_TO_DECISION = Object.freeze({
    supset_ji: 'SUP-JI',
    supset_sisha: 'SUP-SISHA',
    supset_sha: 'SUP-SHA',
});
const SUPSET_VALID_MODES = new Set([undefined, 'exclusion', 'softening', 'adverse_only', 'condition', 'positive']);
const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;

function starIdSet(palace) {
    const out = new Set();
    for (const s of palace?.stars ?? []) {
        if (typeof s?.starId === 'string' && s.starId.trim()) out.add(s.starId);
    }
    return out;
}

function palaceZoneStars(palaces = [], target) {
    const byFunc = new Map();
    const byBranch = new Map();
    for (const p of palaces) {
        if (!p || typeof p !== 'object') continue;
        if (typeof p.functionId === 'string' && p.functionId) byFunc.set(p.functionId, p);
        if (Number.isInteger(p.branchId) && p.branchId >= 1 && p.branchId <= 12) byBranch.set(p.branchId, p);
    }
    const palace = byFunc.get(target) ?? null;
    if (!palace || !Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12) {
        return { palace, hostStars: null, oppositeStars: null, tamPhuongStars: null };
    }
    const opp = byBranch.get(branchOffset(palace.branchId, 6));
    const tri1 = byBranch.get(branchOffset(palace.branchId, 4));
    const tri2 = byBranch.get(branchOffset(palace.branchId, 8));
    const hostStars = starIdSet(palace);
    const oppositeStars = starIdSet(opp);
    const tamPhuongStars = new Set([...hostStars, ...oppositeStars, ...starIdSet(tri1), ...starIdSet(tri2)]);
    return { palace, hostStars, oppositeStars, tamPhuongStars };
}

/**
 * Pure leaf hook adapter for MDC-SUPSET/1 (`supset_ji`, `supset_sisha`, `supset_sha`) inside p2PendingOutcome.
 * Fails closed whenever required keys/prerequisites are inactive; zero effect on unrelated paths.
 */
export function createSupSetHook({ unit = null, active = new Set() } = {}) {
    const defaultHost = unit?.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? unit?.starId ?? null;
    return (node, side, _path, env) => {
        if (!Object.hasOwn(SUPSET_LEAF_TO_KIND, node.op)) return undefined;
        const requiredKey = SUPSET_LEAF_TO_KEY[node.op];
        const detailBase = {
            contract: SUPSET_CONTRACT,
            decision: SUPSET_LEAF_TO_DECISION[node.op],
            op: node.op,
            target: node.target,
            ...(node.verb !== undefined ? { verb: node.verb } : {}),
            ...(node.mode !== undefined ? { mode: node.mode } : {}),
        };
        const gate = checkSupSetGate([requiredKey], active);
        if (!gate.ok) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...gate.reasons] } };
        }
        if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(node.target)}`] } };
        }
        if (!SUPSET_VALID_MODES.has(node.mode)) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`UNSUPPORTED_SUPSET_MODE:${String(node.mode)}`] } };
        }
        const { palace, hostStars, oppositeStars, tamPhuongStars } = palaceZoneStars(env?.normalized?.palaces ?? [], node.target);
        if (!palace) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${node.target}`] } };
        }
        if (!hostStars) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${node.target}`] } };
        }
        const effectiveHostStarId = node.hostStarId === undefined ? defaultHost : node.hostStarId;
        const setRes = evalSupSetMatch({
            kind: SUPSET_LEAF_TO_KIND[node.op],
            ...(node.verb !== undefined ? { verb: node.verb } : {}),
            hostStarId: effectiveHostStarId,
            cohostStarIds: node.cohostStarIds,
            hostStars,
            oppositeStars,
            tamPhuongStars,
            target: node.target,
            active,
        });
        const widerExtra = setRes.disclosedWiderArm ? { disclosedWiderArm: [...setRes.disclosedWiderArm] } : {};
        if (setRes.result === 'UNRESOLVED') {
            return {
                status: 'UNRESOLVED',
                detail: {
                    ...detailBase,
                    state: 'UNRESOLVED',
                    reasons: [setRes.reason ?? 'SUPSET_UNRESOLVED'],
                    ...widerExtra,
                },
            };
        }
        const positiveTail = side === 'exclusion' || node.mode === 'adverse_only' || node.mode === 'condition' || node.mode === 'positive';
        const status = positiveTail
            ? (setRes.result === 'MATCH' ? 'MATCH' : 'NO_MATCH')
            : (setRes.result === 'MATCH' ? 'NO_MATCH' : 'MATCH');
        return {
            status,
            detail: {
                ...detailBase,
                state: status,
                reasons: setRes.reason ? [setRes.reason] : [],
                matchedStars: [...setRes.matchedStars],
                ...widerExtra,
                attribution: {
                    kind: SUPSET_LEAF_TO_KIND[node.op],
                    hostStarId: effectiveHostStarId,
                    matchedStars: [...setRes.matchedStars],
                    ...widerExtra,
                },
            },
        };
    };
}

/**
 * Pure leaf hook adapter for MDC-SUPGRP/1 (`supgrp_cohost`) inside p2PendingOutcome.
 * Fails closed unless DK.SUP_GRP is active and pair is permitted (barred/invalid pairs stay UNRESOLVED).
 */
export function createSupGrpHook({ unit = null, active = new Set() } = {}) {
    const defaultHost = unit?.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? unit?.starId ?? null;
    return (node, _side, _path, env) => {
        if (node.op !== 'supgrp_cohost') return undefined;
        const detailBase = { contract: SUPGRP_CONTRACT, decision: 'SUP-GRP', op: 'supgrp_cohost', target: node.target, stars: node.stars };
        const gate = checkSupGrpGate([SUPGRP_DECISION_KEY], active);
        if (!gate.ok) {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...gate.reasons] } };
        }
        const palaceCheck = resolvePalaceNode(env, node.target, detailBase);
        if (palaceCheck.error) return palaceCheck.error;
        const palace = palaceCheck.palace;
        const effectiveHostStarId = node.hostStarId === undefined ? defaultHost : node.hostStarId;
        const grp = evalSupGrpCohost({
            stars: node.stars,
            hostStars: starIdSet(palace),
            target: node.target,
            hostStarId: effectiveHostStarId,
            active,
        });
        if (grp.result === 'UNRESOLVED') {
            return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [grp.reason] } };
        }
        const status = grp.result === 'MATCH' ? 'MATCH' : 'NO_MATCH';
        return {
            status,
            detail: {
                ...detailBase,
                state: status,
                reasons: grp.reason ? [grp.reason] : [],
                attribution: { pairStars: [...node.stars], hostStarId: effectiveHostStarId, target: node.target },
            },
        };
    };
}

export const SUPCTX_CONTRACT = 'MDC-SUPCTX/1';
const SUPCTX_ZONE_VALID_MODES = new Set([undefined, 'exclusion', 'adverse_only']);

function resolvePalaceNode(env, target, detailBase, requireValidBranch = false) {
    if (typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
        return { error: { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(target)}`] } } };
    }
    const palace = (env?.normalized?.palaces ?? []).find((p) => p.functionId === target) ?? null;
    if (!palace) {
        return { error: { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${target}`] } } };
    }
    if (requireValidBranch && (!Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12)) {
        return { error: { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${target}`] } } };
    }
    return { palace };
}

function supCtxLeafKeys(node) {
    if (node?.op === 'supctx_zone_tail') return node.mode === 'adverse_only' ? [DK.SUP_ZONE] : [DK.SUP_ZONE, DK.SUP_EX1];
    if (node?.op === 'supctx_solo') return [DK.SUP_SOLO];
    if (node?.op === 'supctx_xiangsheng') return [DK.SUP_XIANGSHENG];
    return [];
}

/**
 * Pure leaf hook adapter for MDC-SUPCTX/1 (`supctx_zone_tail`, `supctx_solo`, `supctx_xiangsheng`) inside p2PendingOutcome.
 * Fails closed unless every required MDC-SUPCTX/1 key is active (`SUP-XIANGSHENG` remains inert on live AUTHORITY_V2).
 */
export function createSupCtxHook({ unit = null, active = new Set() } = {}) {
    const defaultHost = unit?.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? unit?.starId ?? null;
    return (node, side, _path, env) => {
        if (node?.op === 'supctx_zone_tail') {
            const detailBase = {
                contract: SUPCTX_CONTRACT,
                decision: node.mode === 'adverse_only' ? 'SUP-ZONE' : 'SUP-EX1',
                op: node.op,
                target: node.target,
                ...(node.verb !== undefined ? { verb: node.verb } : {}),
                ...(node.mode !== undefined ? { mode: node.mode } : {}),
            };
            const zoneGate = checkSupCtxGate([DK.SUP_ZONE], active);
            if (!zoneGate.ok) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...zoneGate.reasons] } };
            }
            if (!SUPCTX_ZONE_VALID_MODES.has(node.mode)) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`UNSUPPORTED_SUPCTX_MODE:${String(node.mode)}`] } };
            }
            if (node.mode !== 'adverse_only') {
                const exGate = checkSupCtxGate([DK.SUP_EX1, DK.SUP_ZONE], active);
                if (!exGate.ok) {
                    return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...exGate.reasons] } };
                }
            }
            if (typeof node.target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(node.target)) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_TARGET_PALACE:${String(node.target)}`] } };
            }
            const { palace, hostStars, oppositeStars, tamPhuongStars } = palaceZoneStars(env?.normalized?.palaces ?? [], node.target);
            if (!palace) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`PALACE_NOT_FOUND:${node.target}`] } };
            }
            if (!hostStars) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [`INVALID_PALACE_BRANCH:${node.target}`] } };
            }
            const effectiveHostStarId = node.hostStarId === undefined ? defaultHost : node.hostStarId;
            const tail = evalSupZoneTail({
                verb: node.verb,
                tailStars: node.tailStars,
                hostStarId: effectiveHostStarId,
                cohostStarIds: node.cohostStarIds,
                hostStars,
                oppositeStars,
                tamPhuongStars,
            });
            if (tail.result === 'UNRESOLVED') {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [tail.reason ?? 'SUPCTX_TAIL_UNRESOLVED'] } };
            }
            const positiveTail = side === 'exclusion' || node.mode === 'adverse_only';
            const status = positiveTail
                ? (tail.result === 'MATCH' ? 'MATCH' : 'NO_MATCH')
                : (tail.result === 'MATCH' ? 'NO_MATCH' : 'MATCH');
            const reasons = tail.result === 'MATCH' && !positiveTail
                ? ['SUP_EX1_ADVERSE_TAIL_IN_HOST']
                : tail.result === 'NO_MATCH' && node.mode === 'adverse_only'
                    ? [tail.reason ?? 'ADVERSE_TAIL_ABSENT']
                    : (tail.reason ? [tail.reason] : []);
            return {
                status,
                detail: {
                    ...detailBase,
                    state: status,
                    reasons,
                    attribution: {
                        verb: node.verb,
                        tailStars: [...(node.tailStars ?? [])],
                        hostStarId: effectiveHostStarId,
                        target: node.target,
                        ...(node.mode !== undefined ? { mode: node.mode } : {}),
                    },
                },
            };
        }

        if (node?.op === 'supctx_solo') {
            const detailBase = { contract: SUPCTX_CONTRACT, decision: 'SUP-SOLO', op: node.op, target: node.target };
            const gate = checkSupCtxGate([DK.SUP_SOLO], active);
            if (!gate.ok) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...gate.reasons] } };
            }
            const palaceCheck = resolvePalaceNode(env, node.target, detailBase);
            if (palaceCheck.error) return palaceCheck.error;
            const effectiveHostStarId = node.hostStarId === undefined ? defaultHost : node.hostStarId;
            const solo = evalSupSolo({
                hostStarId: effectiveHostStarId,
                hostStars: starIdSet(palaceCheck.palace),
                ...(node.entryExtraStars !== undefined ? { entryExtraStars: node.entryExtraStars } : {}),
            });
            if (solo.result === 'UNRESOLVED') {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [solo.reason] } };
            }
            const status = solo.result === 'MATCH' ? 'MATCH' : 'NO_MATCH';
            const reasons = status === 'NO_MATCH' ? [solo.reason ?? 'NOT_SOLO'] : (solo.reason ? [solo.reason] : []);
            return {
                status,
                detail: {
                    ...detailBase,
                    state: status,
                    reasons,
                    attribution: { hostStarId: effectiveHostStarId, target: node.target },
                },
            };
        }

        if (node?.op === 'supctx_xiangsheng') {
            const detailBase = { contract: 'MDC-SUPCTX-S4/1', decision: 'SUP-XIANGSHENG', op: node.op, target: node.target };
            const gate = checkSupCtxGate([DK.SUP_XIANGSHENG], active);
            if (!gate.ok) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [...gate.reasons] } };
            }
            const palaceCheck = resolvePalaceNode(env, node.target, detailBase, true);
            if (palaceCheck.error) return palaceCheck.error;
            const palace = palaceCheck.palace;
            const starId = node.starId !== undefined
                ? node.starId
                : (node.hostStarId !== undefined ? node.hostStarId : defaultHost);
            if (typeof starId !== 'string' || !starId.trim()) {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: ['INVALID_STAR_ID'] } };
            }
            const attribution = { starId, branchId: palace.branchId, target: node.target };
            if (!starIdSet(palace).has(starId)) {
                return { status: 'NO_MATCH', detail: { ...detailBase, state: 'NO_MATCH', reasons: [`HOST_ABSENT:${starId}@${node.target}`], attribution } };
            }
            const xs = evalSupXiangSheng({ starId, branchId: palace.branchId });
            if (xs.result === 'UNRESOLVED') {
                return { status: 'UNRESOLVED', detail: { ...detailBase, state: 'UNRESOLVED', reasons: [xs.reason ?? 'XIANGSHENG_OPEN'] } };
            }
            const status = xs.result === 'MATCH' ? 'MATCH' : 'NO_MATCH';
            const reasons = status === 'NO_MATCH'
                ? [`XIANGSHENG_MISMATCH:${String(starId)}@${palace.branchId}`]
                : (xs.reason ? [xs.reason] : []);
            return {
                status,
                detail: {
                    ...detailBase,
                    state: status,
                    reasons,
                    attribution,
                },
            };
        }

        return undefined;
    };
}

/**
 * The decision logic of p2Intrinsic over injected evaluations (pure; exported for tests). It grants nothing: its inputs are the
 * results of the capability-checked evaluator, and `ctx.active` is the capability's active set.
 */
export function p2PendingOutcome(info, ctx, { baseline, overlay }) {
    const active = ctx.active;
    const unit = info.unit, pending = [...info.pendingDecisions].sort();
    // Record scope gate: D-1 is not extended to palace units, so a palace unit that lists it is never lifted, whatever is active.
    if (pending.includes(DK.D1)) {
        const meta = metaOf(ctx, { reasons: ['PALACE_BRIGHTNESS_NOT_DECIDED', ...pending.filter((k) => !active.has(k)).map((k) => `P2_DECISION_NOT_ACTIVE:${k}`)] });
        // The listed keys are recorded for diagnosis; meta.decisions stays [] (finishDecisions is not called): no decision was applied.
        meta.details.p2Pending = pending;
        return { ...baseline(), domainContracts: meta };
    }
    const missing = pending.filter((k) => !active.has(k));
    if (missing.length) {
        const meta = metaOf(ctx, { reasons: missing.map((k) => `P2_DECISION_NOT_ACTIVE:${k}`) });
        return { ...baseline(), domainContracts: meta };
    }
    const failures = [];
    const slots = hoaSlotsUsed(unit.condition, unit.exclusion);
    if (pending.includes(DK.L10) && !slots.length) failures.push(`P2_DECISION_NOT_USED:${DK.L10}`);
    // Palace brightness only through MDC-P2BR/1 or supporting brightness through MDC-SUPBR/1 (never ctx.d1Hook).
    const brLeaves = [], supSetLeaves = [], supGrpLeaves = [], supCtxLeaves = [];
    const collect = (t) => {
        if (!t || typeof t !== 'object') return;
        if (t.op === 'brightness') brLeaves.push(t);
        else if (Object.hasOwn(SUPSET_LEAF_TO_KEY, t.op)) supSetLeaves.push(t);
        else if (t.op === 'supgrp_cohost') supGrpLeaves.push(t);
        else if (supCtxLeafKeys(t).length) supCtxLeaves.push(t);
        (t.items ?? []).forEach(collect);
        if (t.item) collect(t.item);
    };
    collect(unit.condition); collect(unit.exclusion);
    const br = pending.includes(DK.P2_BR), brDn = pending.includes(DK.P2_BR_DN), ct13Dn = pending.includes(DK.OD_CT13_01), p2brDnExt = pending.includes(DK.OD_P2BR_DN_TY_NGO_3PAL_01), j1Sup = pending.includes(DK.OD_J1_IZTRO_SUP_EXCERPTS_01), supBr = pending.includes(DK.SUP_BR), brMvPair = pending.includes(DK.BR_MV_PAIR);
    const excludeTd = [...(brDn ? P2BR_DN_PALACES : []), ...(ct13Dn ? CT13_DN_PALACES : []), ...(p2brDnExt ? P2BR_DN_EXT_PALACES : [])];
    const majorBrLeaves = brLeaves.filter((l) => MAJOR_STAR_SET.has(l.star));
    const supBrLeaves = brLeaves.filter((l) => SUPBR_STAR_SET.has(l.star));
    const canCoDispatchBr = br && supBr && majorBrLeaves.length > 0 && supBrLeaves.length > 0;
    const hostStarIdForJ1 = unit.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? null;
    if (br && !brLeaves.length) failures.push(`P2_DECISION_NOT_USED:${DK.P2_BR}`);
    if (brDn && (!br || !brLeaves.some((l) => l.star === 'thai_duong' && P2BR_DN_PALACES.includes(l.target)))) failures.push(`P2_DECISION_NOT_USED:${DK.P2_BR_DN}`);
    if (ct13Dn && (!br || !brLeaves.some((l) => l.star === 'thai_duong' && CT13_DN_PALACES.includes(l.target)))) failures.push(`P2_DECISION_NOT_USED:${DK.OD_CT13_01}`);
    if (p2brDnExt && (!br || !brLeaves.some((l) => l.star === 'thai_duong' && P2BR_DN_EXT_PALACES.includes(l.target)))) failures.push(`P2_DECISION_NOT_USED:${DK.OD_P2BR_DN_TY_NGO_3PAL_01}`);
    if (j1Sup && (!hostStarIdForJ1 || MAJOR_STAR_SET.has(hostStarIdForJ1))) failures.push(`P2_DECISION_NOT_USED:${DK.OD_J1_IZTRO_SUP_EXCERPTS_01}`);
    if (brMvPair && (!br || !(hasExactMvPairLeaf(unit.condition, { excludeThaiDuongPalaces: excludeTd, majorOnly: canCoDispatchBr }) || hasExactMvPairLeaf(unit.exclusion, { excludeThaiDuongPalaces: excludeTd, majorOnly: canCoDispatchBr })))) {
        failures.push(`P2_DECISION_NOT_USED:${DK.BR_MV_PAIR}`);
    }
    if (supBr && !supBrLeaves.length) failures.push(`P2_DECISION_NOT_USED:${DK.SUP_BR}`);
    if (br && supBr && !canCoDispatchBr) failures.push(`P2_DECISION_CONFLICT:${DK.P2_BR}+${DK.SUP_BR}`);
    const supSetLeafKeys = [...new Set(supSetLeaves.map((l) => SUPSET_LEAF_TO_KEY[l.op]))];
    const missingSupSetListed = supSetLeafKeys.filter((k) => !pending.includes(k));
    for (const k of missingSupSetListed) failures.push(`P2_DECISION_NOT_LISTED:${k}`);
    if (supGrpLeaves.length && !pending.includes(DK.SUP_GRP)) failures.push(`P2_DECISION_NOT_LISTED:${DK.SUP_GRP}`);
    const supCtxRequiredKeys = [...new Set(supCtxLeaves.flatMap(supCtxLeafKeys))];
    const missingSupCtxListed = supCtxRequiredKeys.filter((k) => !pending.includes(k));
    for (const k of missingSupCtxListed) failures.push(`P2_DECISION_NOT_LISTED:${k}`);
    const d1 = br && brLeaves.length && (!supBr || canCoDispatchBr)
        ? (isJ2BoundUnit(unit) ? createD1Hook({ profiles: ctx.extras?.d1Profiles ?? null, palace: { dn: brDn, ct13Dn, p2brDnExt }, mvPair: brMvPair && active.has(DK.BR_MV_PAIR) }) : createProfileNotBoundHook())
        : null;
    const supBrHook = supBr && brLeaves.length && (!br || canCoDispatchBr)
        ? createSupBrHook({ unit, active, profile: ctx.extras?.supBrProfile ?? null })
        : null;
    const brHook = canCoDispatchBr ? createDisjointBrightnessHook({ d1Hook: d1, supBrHook }) : (d1 ?? supBrHook);
    const supSetHook = supSetLeaves.length && missingSupSetListed.length === 0 ? createSupSetHook({ unit, active }) : null;
    const supGrpHook = supGrpLeaves.length && pending.includes(DK.SUP_GRP) ? createSupGrpHook({ unit, active }) : null;
    const supCtxHook = supCtxLeaves.length && missingSupCtxListed.length === 0 ? createSupCtxHook({ unit, active }) : null;
    const leafHook = compose(brHook, supSetHook, supGrpHook, supCtxHook);
    const pinProblem = pending.includes(DK.L10) && slots.length ? profilePinsProblem() : null;
    const l10 = pending.includes(DK.L10) && slots.length > 0 && !pinProblem;
    let base, merge = null, hoaGuards = [], d3UniqueRuns = null;
    if (l10) {
        const lexical = lexicalGuardKinds(unit.statement.clause);
        const guards = { huaX: info.hoaLexicalAlternative === true, generic: lexical.generic, temporal: lexical.temporal, temporalSlots: lexical.temporalSlots };
        hoaGuards = hoaGuardReasons(unit, guards);
        const { runs, uniqueRuns } = evalD3Profiles({
            slots,
            natalStem: ctx.natalStem,
            canDedupe: ctx.canDedupeD3 === true,
            makeHook: (p) => compose(createD3Hook(p, { layer: 'NATAL', guards }), leafHook),
            evaluateHook: (h) => overlay(h),
        });
        d3UniqueRuns = uniqueRuns;
        merge = mergeProfiles(runs, ctx.natalStem, slots);
        base = merge.merged;
    } else base = overlay(leafHook);
    const meta = metaOf(ctx, { reasons: base.domainOverlay ? p2PendingLeafReasons(base) : [] });
    finishDecisions(meta, pending);
    meta.details.p2Pending = pending;
    if (br) {
        const host = unit.anchors?.stars?.find((s) => s.role === 'host')?.starId ?? null;
        const hostBranch = ctx.chart?.palaces?.find((p) => p.functionId === unit.anchors?.palace?.functionPalaceId)?.branchId ?? null;
        meta.disputes = p2BrightnessDisputes({ hostStar: host, hostBranch });
    }
    const failPending = () => {
        meta.reasons = [...new Set([...meta.reasons, ...failures])];
        return {
            ...strip(base),
            result: 'UNRESOLVED',
            errors: [
                ...base.errors,
                ...(base.domainOverlay?.authorityError ? [base.domainOverlay.authorityError] : []),
                ...[...new Set(failures)].map((f) => fault('/domainContracts', f)),
            ],
            domainContracts: meta,
        };
    };
    if (failures.length) return failPending();
    if (!base.domainOverlay?.authorityError) return { ...strip(base), domainContracts: meta }; // not determinate: unchanged
    if (pinProblem) failures.push(pinProblem);
    failures.push(...hoaGuards);
    if (merge && !merge.agree) { failures.push('TU_HOA_PROFILE_DEPENDENT'); meta.details.tuHoa = { byProfile: merge.byProfile, cells: merge.cells }; }
    failures.push(...domainContractChartGuards([unit.condition, unit.exclusion], ctx, l10));
    if (failures.length) return failPending();
    const attrContracts = new Set([D1_CONTRACT, P2BR_CONTRACT, SUPBR_CONTRACT, SUPSET_CONTRACT, SUPGRP_CONTRACT, SUPCTX_CONTRACT, 'MDC-SUPCTX-S4/1']);
    const d1Rows = contractRows(base).filter((r) => attrContracts.has(r.contract.contract) && r.contract.attribution);
    if (d1Rows.length) meta.attribution = { leaves: d1Rows.map((r) => ({ side: r.side, path: r.path, state: r.contract.state, ...r.contract.attribution })) };
    if (merge?.agree) meta.attribution = { ...(meta.attribution ?? {}), tuHoa: { profiles: D3_PROFILE_ORDER, rule: D3_CONTRACT, ...profileSetIdentity() } };
    meta.lifted = true; meta.liftedFrom = base.domainOverlay.authorityError.code;
    if (!POSITIVE.has(base.result) && (active.has(DK.P2_SCOPE1_LISTED_PAIR_NEG) || active.has(DK.P2_EX1_ENTRY_TAIL_EXCL))) {
        if (l10 && Array.isArray(d3UniqueRuns) && d3UniqueRuns.length) {
            const settledRuns = d3UniqueRuns.map((r) => applyScope008P2NegSettle(unit, r, ctx, meta));
            const mergedConventions = [...new Set(settledRuns.flatMap((s) => s.core.conventions ?? []))].sort();
            const mergedSet = new Set(mergedConventions);
            const cleared = [...new Set(settledRuns.flatMap((s) => s.cleared))].filter((c) => !mergedSet.has(c)).sort();
            base = { ...base, conventions: mergedConventions };
            if (cleared.length) {
                const keys = cleared.map((c) => (c === 'SCOPE-1' ? DK.P2_SCOPE1_LISTED_PAIR_NEG : DK.P2_EX1_ENTRY_TAIL_EXCL)).sort();
                meta.details.p2ConventionSettlement = { cleared, keys };
            }
        } else {
            const settled = applyScope008P2NegSettle(unit, base, ctx, meta);
            if (settled.cleared.length) {
                base = settled.core;
                meta.details.p2ConventionSettlement = { cleared: settled.cleared, keys: settled.keys };
            }
        }
    }
    return { ...strip(base), result: POSITIVE.has(base.result) ? 'APPLIES_UNDER_CONVENTION' : base.result, domainContracts: meta };
}

/**
 * Relationship-resolved internal corpus evaluation under the M3 domain decisions. Never a publication permission.
 * `capability` must be minted by domainContracts/authority.js (owner adoption) or simulation.js (tests/scripts); a forged object
 * fails the batch with CONTRACT_AUTHORITY_INVALID. With no active decision the result is exactly evaluateV3Batch's.
 */
export function evaluateV3BatchUnderDomainContracts(handles, chartHandle, capability, options = {}) {
    if (!inspectAuthority(capability)) return failBatch('CONTRACT_AUTHORITY_INVALID');
    // A SIMULATED_ADOPTION_TEST_ONLY capability is refused here: production code can only ever act on an owner adoption.
    if (authorityMode(capability) === AUTHORITY_MODES.SIMULATED) return failBatch('SIMULATED_CAPABILITY_REQUIRES_TEST_ENTRY');
    return evaluateUnderCapability(handles, chartHandle, capability, options);
}

/**
 * TEST / REPORT ONLY. The sole entry that accepts a SIMULATED_ADOPTION_TEST_ONLY capability (and also an owner capability). Tests and
 * backend/scripts/*.mjs use it; a static test pins that no module under backend/src (other than this file) references it.
 */
export function evaluateV3BatchUnderDomainContractsForSimulation(handles, chartHandle, capability, options = {}) {
    if (!inspectAuthority(capability)) return failBatch('CONTRACT_AUTHORITY_INVALID');
    return evaluateUnderCapability(handles, chartHandle, capability, options);
}

// options.calendarCertainty: the `calendar.certainty` of the conversion the chart was cast from (b3Calendar: COMPUTED |
// BOUNDARY_UNCERTAIN). The prepared chart does not carry it; absent => unknown => no determinate contract-shaped result (open gate only).
function evaluateUnderCapability(handles, chartHandle, capability, options) {
    const active = activeDecisions(capability);
    if (!active.size) return evaluateV3Batch(handles, chartHandle);
    const chartInfo = inspectV3Chart(chartHandle);
    if (!chartInfo) return evaluateV3Batch(handles, chartHandle); // same UNPREPARED_CHART failure as the default path
    let m3;
    try { m3 = loadM3Units(); } catch (e) { return failBatch(`M3_SOURCE_INTEGRITY:${String(e?.message ?? e).split(':')[0]}`); }
    const extras = simulationExtras(capability);
    const ctx = {
        chartHandle, capability, active, m3, extras, mode: authorityMode(capability), chart: chartInfo.chart, chartRef: chartInfo.chartRef, natalStem: chartInfo.natal.canIndex, canDedupeD3: true,
        hourBranch: chartInfo.chartRef?.hourBranch ?? null, inputMissing: chartInfo.requiredInputMissing === true,
        menhBranch: chartInfo.chart?.palaces?.find((p) => p.functionId === 'menh')?.branchId ?? null,
        d1Hook: active.has(DK.D1) ? createD1Hook({ profiles: extras?.d1Profiles ?? null, dnCombined: active.has(DK.DN_COMBINED), mvPair: active.has(DK.BR_MV_PAIR) }) : null,
        calendarCertainty: options !== null && typeof options === 'object' && typeof options.calendarCertainty === 'string' ? options.calendarCertainty : null,
        inventory: mainStarInventory(chartInfo.chart),
        castingProblem: (() => { let memo; return () => (memo === undefined ? (memo = runtimeCastingProblem(chartInfo.natal)) : memo); })(),
    };
    const p2NegSettleOnly = options !== null && typeof options === 'object' && options.p2NegSettleOnly === true;
    return channel.evaluateBatchWithIntrinsic(handles, chartHandle, (handle) => {
        const info = inspectPreparedP2Unit(handle);
        const rawSourceArchive = info?.unit?.unitId === 'M3:menh:that_sat:09a' ? preparedP2Data(handle)?.sourceArchive : null;
        const isIsolated09a = Boolean(rawSourceArchive)
            && info?.unit?.provenance?.unitDigest === ISOLATED_THAT_SAT_09A_UNIT_DIGEST
            && reviewedDigest(rawSourceArchive) === ISOLATED_THAT_SAT_09A_UNIT_DIGEST;
        const view = info ? (isIsolated09a ? m3UnitViewFromRaw(rawSourceArchive, 'W2B') : m3.units.get(info.unit.unitId)) : null;
        if (p2NegSettleOnly) {
            const base = evaluateV3Applicability(handle, chartHandle);
            if (!info?.pendingDecisions?.length && !view && info?.unit && (active.has(DK.P2_SCOPE1_LISTED_PAIR_NEG) || active.has(DK.P2_EX1_ENTRY_TAIL_EXCL))) {
                const settled = applyScope008P2NegSettle(info.unit, base, ctx, null);
                if (settled.cleared.length) {
                    const meta = metaOf(ctx, { details: { p2ConventionSettlement: { cleared: settled.cleared, keys: settled.keys } } });
                    return { ...settled.core, domainContracts: meta };
                }
            }
            return base;
        }
        if (info?.pendingDecisions?.length) return p2Intrinsic(handle, info, ctx); // palace-family unit waiting on decision keys (checked first)
        if (!view) {
            const base = evaluateV3Applicability(handle, chartHandle);
            if (info?.unit && (active.has(DK.P2_SCOPE1_LISTED_PAIR_NEG) || active.has(DK.P2_EX1_ENTRY_TAIL_EXCL))) {
                const settled = applyScope008P2NegSettle(info.unit, base, ctx, null);
                if (settled.cleared.length) {
                    const meta = metaOf(ctx, { details: { p2ConventionSettlement: { cleared: settled.cleared, keys: settled.keys } } });
                    return { ...settled.core, domainContracts: meta };
                }
            }
            return base;
        }
        return m3Intrinsic(handle, view, info, ctx);
    }, capability);
}
