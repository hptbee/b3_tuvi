// Internal V3 applicability. No route, publication grant, chart calculation or persisted birth data.
import { randomUUID } from 'node:crypto';
import { normalizedFacts } from '../../conditional/chartFacts.js';
import { snapshotData } from '../plainSnapshot.js';
import { types } from 'node:util';
import { validateInterpretationUnitV2 } from './validate.js';
import { REVIEWED_TREE_LIMITS } from './reviewedPacket.js';
import { evaluateSemanticCondition, factsForChart } from '../condition.js';
import { makeLeafContext, chartContextOf } from '../contextualLeaves.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import {isKnownLuuHaTable} from '../../../engine/calculationIdentity.js';
import { DEFAULT_SCHOOL } from '../../../engine/schoolProfile.js';
import { listCatalogStars } from '../../../engine/starCatalog.js';
import { conventionAlternatives } from './alternatives.js';
import {missingCalculationDependencies, absenceCalculationBlocked, calculationBlockedResult} from './calculationDependencies.js';
import { resolveRuleE } from './peers.js';
import { preparedP2Data } from './p2Preparation.js';
import { transformedDependency, hoaCarrierDependency } from './p2ExecutionPlan.js';
import {preparedNatalRelationData,evaluateNatalRelationLeaf} from './natalRelationUnit.js';
import { inspectAuthority, activeDecisions } from '../domainContracts/authority.js';

const units = new WeakMap(), charts = new WeakMap();
// Keys are immutable prepared AST nodes, never charts or birth inputs. Collection follows the unit handle.
const expressions = new WeakMap();
const M = 'MATCH', N = 'NO_MATCH', U = 'UNRESOLVED';
const mainStarIds = listCatalogStars().filter(star => star.category === 'chinh_tinh').map(star => star.starId);
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const snapshot = value => snapshotData(value, { nodes: 65536, depth: 48, keys: 1024, string: 24000 });
const fault = (path, code) => ({ path, code });
const key = (side, path) => `${side}:${path}`;
const metadata = new Set(['origin', 'originRef', 'ruleCode', 'evidence', 'conventions', 'withinConventions']);
const DOMAIN_CONTRACT_PENDING_OPS = new Set([
    'supset_ji', 'supset_sisha', 'supset_sha',
    'supgrp_cohost',
    'supctx_solo', 'supctx_zone_tail', 'supctx_xiangsheng',
]);
function structural(node) {
    if (node === null) return null;
    return Object.fromEntries(Object.entries(node).filter(([k]) => !metadata.has(k)).map(([k, v]) => [k,
        k === 'items' ? v.map(structural) : k === 'item' ? structural(v) : v]));
}
function alternativePlan(unit, packet) {
    const plain = { unitId: unit.unitId, anchors: unit.anchors, condition: structural(unit.condition), exclusion: structural(unit.exclusion) }, out = [];
    let nodes = 0;
    const size = n => { if (!n) return; nodes++; n.items?.forEach(size); if (n.item) size(n.item); };
    const visit = (node, side, path, parent) => {
        if (!node) return;
        for (const id of node.conventions) {
            if (parent?.conventions.includes(id)) continue;
            const convention = packet.conventions.conventions.find(c => c.id === id);
            if (!['PROJECT_CONVENTION', 'SCHOOL_RULE'].includes(convention.origin)) continue;
            const alternatives = convention.alternatives.length ? convention.alternatives : [{ id: 'NEUTRALIZE', rewrite: 'NEUTRALIZE' }];
            for (const alternative of alternatives) {
                const generated = conventionAlternatives(plain, side, path, alternative, packet.conventions);
                for (const variant of generated.variants) { size(variant.condition); size(variant.exclusion); }
                if (out.length >= 512 || nodes > 16384) throw Error('ALTERNATIVE_RESOURCE_LIMIT');
                out.push({ id, origin: convention.origin, alternative: alternative.id, side, path, alternativeMissing: !convention.alternatives.length, generated });
            }
        }
        node.items?.forEach((n, i) => visit(n, side, `${path}.items[${i}]`, node));
        if (node.item) visit(node.item, side, `${path}.item`, node);
    };
    for (const side of ['condition', 'exclusion']) visit(unit[side], side, '$', null);
    return freeze(out);
}

/** Contract7.1 intrinsic rows. Peer resolution is a separate, reviewed H-P1-5 stage. */
export function classifyApplicability(condition, exclusion, requiredInputMissing = false) {
    if (requiredInputMissing) return 'NOT_EVALUABLE';
    if (![M, N, U].includes(condition) || ![M, N, U, null].includes(exclusion)) return 'NOT_EVALUABLE';
    if (condition === N) return 'DOES_NOT_APPLY';
    if (exclusion === M) return 'EXCLUDED';
    if (condition === U || exclusion === U) return 'UNRESOLVED';
    return 'APPLIES';
}

/** Uncached leaf evaluation by the SAME evaluator (used only for domain-contract leaf hooks; the default path never calls it). */
function evaluateLeafUncached(chart, node) {
    const leaf = Object.fromEntries(Object.entries(node).filter(([k]) => !metadata.has(k)));
    const context = makeLeafContext(chart.context), result = evaluateSemanticCondition(leaf, chart.facts, context.ctx);
    return { status: result.status, reasonCode: context.details.at(-1)?.code ?? result.unresolved[0]?.reason ?? null,
        invalid: result.unresolved.some(r => ['INVALID_INPUT', 'INVALID_LEAF', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE'].includes(r.reason)) };
}
const hookEnvOf = chart => Object.freeze({ normalized: chart.normalized, natal: chart.natal, chartRef: chart.chartRef, inputMissing: chart.missing === true, evalLeaf: node => evaluateLeafUncached(chart, node) });

/** Bounded V3 logic over the SAME existing structural and school-aware leaf evaluators. */
function runTree(tree, side, chart, { overrides = new Map(), constants = false, schoolGuard = false, hoaCarrierGuard = false, unitId = null, natalUnit = null, leafHook = null } = {}) {
    if (tree === null) return { status: N, trace: [], invalid: false };
    let count = 0, invalid = false, requiredInputMissing = false; const trace = [];
    // Domain-contract leaf hook (internal; null on the default path, which is unchanged). It may answer LEAF ops only.
    const hookEnv = leafHook ? hookEnvOf(chart) : null;
    if (leafHook?.beginTree) leafHook.beginTree(tree, side);
    const discloseUnresolved = (row, operand) => {
        row.unresolvedOperand = { ...operand, additionalReasons: [...(operand.additionalReasons ?? [])] };
        row.operand = row.unresolvedOperand.operand;
        row.reasonCode = row.unresolvedOperand.reasonCode;
        row.blocker = row.unresolvedOperand.blocker;
        row.additionalReasons = row.unresolvedOperand.additionalReasons;
    };
    // Domain-contract subtree override (internal): a composite OR leaf node the hook names evaluates UNRESOLVED whatever its children say.
    // With no hook (the default path) this returns `status` untouched and has no side effect.
    const applyForce = (row, path, status) => {
        const force = leafHook?.forceNode ? leafHook.forceNode(side, path) : null;
        if (!force) return status;
        const detail = force.detail ?? {}, reasons = Array.isArray(detail.reasons) ? detail.reasons : [];
        row.contract = detail; row.reasonCode = reasons[0] ?? detail.state ?? null;
        discloseUnresolved(row, { operand: row.op, reasonCode: row.reasonCode ?? 'CONTRACT_UNRESOLVED', blocker: row.reasonCode ?? 'CONTRACT_UNRESOLVED', additionalReasons: reasons.slice(1) });
        return U;
    };
    const visit = (node, path, depth) => {
        if (++count > REVIEWED_TREE_LIMITS.nodes || depth > REVIEWED_TREE_LIMITS.depth) { invalid = true; return U; }
        if (!node || typeof node !== 'object' || Array.isArray(node)) { invalid = true; return U; }
        const row = { side, path, op: node.op, evidence: node.evidence ?? [], status: U, reasonCode: null };
        trace.push(row);
        let status, hooked = null;
        if (node.op === 'and' || node.op === 'or') {
            if (!Array.isArray(node.items) || !node.items.length || node.items.length > REVIEWED_TREE_LIMITS.children || Object.hasOwn(node, 'item')) { invalid = true; return U; }
            const statuses = node.items.map((n, i) => visit(n, `${path}.items[${i}]`, depth + 1));
            status = node.op === 'and' ? statuses.includes(N) ? N : statuses.includes(U) ? U : M : statuses.includes(M) ? M : statuses.includes(U) ? U : N;
        } else if (node.op === 'not') {
            if (!node.item || Object.hasOwn(node, 'items')) { invalid = true; return U; }
            const status = visit(node.item, `${path}.item`, depth + 1); row.status = applyForce(row, path, status === M ? N : status === N ? M : U); return row.status;
        } else if (Object.hasOwn(node, 'items') || Object.hasOwn(node, 'item')) { invalid = true; return U; }
        else if (constants && node.op === '__v3_constant' && [M, N].includes(node.value)) status = node.value;
        else if (node.op === 'unresolved') {
            status = U;
            discloseUnresolved(row, node.operand && typeof node.operand === 'object' ? node.operand
                : { operand: node.operand ?? 'unresolved', reasonCode: 'PREDICATE_UNSUPPORTED', blocker: 'PREDICATE_UNSUPPORTED', additionalReasons: [] });
        }
        else if (natalUnit && ['element_relation','source_branch_class_pair','none_stated'].includes(node.op)) {
            const answer=evaluateNatalRelationLeaf(node,chart,natalUnit);
            status=answer.status;requiredInputMissing ||= answer.requiredInputMissing;
            Object.assign(row,{reasonCode:answer.reasonCode,origin:node.origin,originRef:node.originRef,
                ...(answer.operands?{operands:answer.operands}:{}),...(answer.relation?{relation:answer.relation}:{})});
        }
        else if (leafHook && node.op !== '__v3_constant' && (hooked = leafHook(node, side, path, hookEnv))) {
            status = [M, N, U].includes(hooked.status) ? hooked.status : U;
            const detail = hooked.detail ?? {}, reasons = Array.isArray(detail.reasons) ? detail.reasons : [];
            row.contract = detail; row.reasonCode = reasons[0] ?? detail.state ?? null;
            if (status === U) {
                row.operandIdentity = Object.fromEntries(Object.entries(node).filter(([k]) => !metadata.has(k)));
                discloseUnresolved(row, { operand: node.op, reasonCode: row.reasonCode ?? 'CONTRACT_UNRESOLVED', blocker: row.reasonCode ?? 'CONTRACT_UNRESOLVED', additionalReasons: reasons.slice(1) });
            }
        }
        else if (schoolGuard && (transformedDependency(node, {}) || hoaCarrierGuard && hoaCarrierDependency(node, {}))) {
            status = U;
            const identity = { unitId, side, path, alternativeOrdinal: node.originRef?.alternativeOrdinal ?? null };
            const dependency = transformedDependency(node, identity) ?? hoaCarrierDependency(node, identity);
            row.dependency = dependency; row.operandIdentity = dependency.originalOperand;
            discloseUnresolved(row, { operand: node.op, reasonCode: 'TU_HOA_BINDING_UNRESOLVED',
                blocker: 'TU_HOA_BINDING_UNRESOLVED', additionalReasons: [] });
        }
        else if (DOMAIN_CONTRACT_PENDING_OPS.has(node.op)) {
            status = U;
            row.operandIdentity = Object.fromEntries(Object.entries(node).filter(([k]) => !metadata.has(k)));
            discloseUnresolved(row, { operand: node.op, reasonCode: 'P2_DECISION_PENDING',
                blocker: 'P2_DECISION_PENDING', additionalReasons: [] });
        }
        else {
            let expression = expressions.get(node);
            if (!expression) {
                const leaf = Object.fromEntries(Object.entries(node).filter(([k]) => !metadata.has(k)));
                expression = { leaf, key: JSON.stringify(leaf) }; expressions.set(node, expression);
            }
            const { leaf, key: cacheKey } = expression;
            let answer = chart.leafCache.get(cacheKey);
            if (!answer) {
                const context = makeLeafContext(chart.context), result = evaluateSemanticCondition(leaf, chart.facts, context.ctx);
                answer = { status: result.status, reasonCode: context.details.at(-1)?.code ?? result.unresolved[0]?.reason ?? null,
                    invalid: result.unresolved.some(r => ['INVALID_INPUT', 'INVALID_LEAF', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE'].includes(r.reason)) };
                if (chart.leafCache.size < 2048) chart.leafCache.set(cacheKey, answer);
            }
            status = answer.status; row.reasonCode = answer.reasonCode; if (answer.invalid) invalid = true;
            if (status === U) {
                const school = [...(node.conventions ?? []), ...(node.withinConventions ?? [])].find(id => id.startsWith('SCH.'));
                row.operandIdentity = leaf;
                discloseUnresolved(row, { operand: node.op, reasonCode: answer.reasonCode ?? 'PREDICATE_UNSUPPORTED',
                    blocker: school ?? answer.reasonCode ?? 'PREDICATE_UNSUPPORTED', additionalReasons: [] });
            }
        }
        status = applyForce(row, path, status);
        if (overrides.has(key(side, path))) status = overrides.get(key(side, path));
        row.status = status; return status;
    };
    const status = visit(tree, '$', 1);
    return { status: invalid ? U : status, trace, invalid, ...(natalUnit?{requiredInputMissing}:{}) };
}

/** Internal condition primitive for independent structural diagnostics; never an applicability or release result. */
export function evaluateV3Condition(tree, chartHandle) {
    const chart = charts.get(chartHandle), snap = snapshot(tree);
    if (!chart || !snap.ok) return freeze({ status: U, trace: [], invalid: true });
    return freeze(runTree(snap.value, 'condition', chart));
}

/** Internal diagnostic primitive for C001 synthetic structural experiments; never an execution grant. */
export function evaluateUnboundV3Condition(tree, chartHandle, side = 'condition') {
    const chart = charts.get(chartHandle), snap = snapshot(tree);
    if (!chart || !snap.ok || !['condition', 'exclusion'].includes(side)) return freeze({ status: U, trace: [], invalid: true });
    return freeze(runTree(snap.value, side, chart, { schoolGuard: true, unitId: 'SYNTHETIC_DIAGNOSTIC' }));
}

/** Only reviewed /2 units enter execution; callers cannot mark a raw object 'validated'. */
export function prepareV3Unit(input, registry) {
    const checked = validateInterpretationUnitV2(input, registry);
    if (!checked.valid) return freeze({ valid: false, errors: checked.errors, handle: null });
    const u = snapshot(input), r = snapshot(registry);
    if (!u.ok || !r.ok) return freeze({ valid: false, errors: [fault('/', 'INVALID_DATA')], handle: null });
    // Execution blockers come from the pinned research records, never editable provenance alone.
    const row = r.value.reviewedPacket.migrationRegister.rows.find(row => row.unit === u.value.unitId);
    const origin = r.value.reviewedPacket.nodeOrigins.units.find(origin => origin.unit === u.value.unitId);
    const requiredBlockers = [
        ...(!row.inProfile ? ['SPEC_ONLY_NOT_EVALUABLE'] : []),
        ...(origin.nodes.some(node => node.conventions.includes('TREE-LIMIT') || node.withinConventions?.includes('TREE-LIMIT')) ? ['ORIGINAL_FULL_TREE_UNAVAILABLE'] : []),
    ];
    const migration = u.value.provenance.migration;
    if (requiredBlockers.some(code => !migration.blockers.includes(code))
        || requiredBlockers.length && migration.disposition !== 'BLOCKED_SOURCE_OR_DOMAIN') {
        return freeze({ valid: false, errors: [fault('/provenance/migration', 'MISSING_REQUIRED_MIGRATION_BLOCKER')], handle: null });
    }
    const handle = Object.freeze({ unitId: u.value.unitId });
    let plan;
    try { plan = alternativePlan(u.value, r.value.reviewedPacket); }
    catch { return freeze({ valid: false, errors: [fault('/conventions', 'ALTERNATIVE_RESOURCE_LIMIT')], handle: null }); }
    const palace = u.value.anchors.palace.functionPalaceId;
    const cells = new Set(u.value.anchors.stars.map(star => `${star.starId}:${palace}`));
    const relations = r.value.reviewedPacket.relations.relations.flatMap((relation, index) =>
        [relation.left, relation.right].includes(u.value.unitId) ? [{ ...relation, id: relation.id ?? `REL-${String(index + 1).padStart(4, '0')}` }] : []);
    const disputes = r.value.reviewedPacket.relations.cellDisputes.filter(dispute => dispute.cells.some(cell => cells.has(cell)));
    units.set(handle, { unit: freeze(u.value), plan, relations: freeze(relations), disputes: freeze(disputes) });
    return freeze({ valid: true, errors: [], handle });
}

/** Supported engine revisions, each bound to the normalized chart format version it produces. */
export const V3_ENGINE_REVISIONS = Object.freeze({ 'b3-normalized-natal-v1': Object.freeze({ chartVersion: 1 }) });

/** Internal caller supplies an engine-cast normalized chart, never an HTTP/client chart or indexes.
 *  The engine revision must be in the supported engine table and match the chart's normalized format version, fail-closed. */
export function prepareV3Chart(input, ref) {
    const c = snapshot(input), r = snapshot(ref);
    const errors = [], keys = ['engineVersion', 'schoolId', 'calendarConvention', 'brightnessProfile', 'tuHoaTable', 'chuMenhBy', 'hourBranch'];
    if (!c.ok || !r.ok || !r.value || Array.isArray(r.value) || Object.keys(r.value).filter(k=>k!=='luuHaTable').sort().join() !== keys.sort().join()) errors.push(fault('/chart', 'INVALID_CHART_CONTEXT'));
    if (errors.length) return freeze({ valid: false, errors, handle: null });
    const chart = c.value, chartRef = r.value;
    if (!chart || chart.ok !== true || typeof chartRef.engineVersion !== 'string' || !Object.hasOwn(V3_ENGINE_REVISIONS, chartRef.engineVersion)
        || chart.version !== V3_ENGINE_REVISIONS[chartRef.engineVersion].chartVersion
        || chartRef.schoolId !== DEFAULT_SCHOOL.id || chart.schoolId !== chartRef.schoolId
        || chartRef.calendarConvention !== 'b3-vietnamese-utc7/v1' || chartRef.brightnessProfile !== null
        || chartRef.tuHoaTable !== 'RUNTIME_ENGINE' || chartRef.chuMenhBy !== DEFAULT_SCHOOL.chuMenhBy
        || !Number.isInteger(chartRef.hourBranch) || chartRef.hourBranch < 1 || chartRef.hourBranch > 12) errors.push(fault('/chartRef', 'PROFILE_MISMATCH'));
    if (Object.hasOwn(chartRef,'luuHaTable') && !isKnownLuuHaTable(chartRef.luuHaTable)) errors.push(fault('/chartRef/luuHaTable','PROFILE_MISMATCH'));
    const hour = chart?.input?.hour;
    if (hour !== null && hour !== undefined && (!Number.isInteger(hour) || hour < 0 || hour > 23 || hourBranchIndex(hour) !== chartRef.hourBranch)) errors.push(fault('/chartRef/hourBranch', 'PROFILE_MISMATCH'));
    if (errors.length) return freeze({ valid: false, errors, handle: null });
    const facts = factsForChart(chart);
    if (!facts.ok) return freeze({ valid: false, errors: [fault('/chart', 'INVALID_CHART_FACTS')], handle: null });
    // A complete natal cast contains every main star. Missing inventory is not
    // evidence of solitude or an empty palace. Rebuild from validated facts,
    // never caller-supplied byStarId indexes; duplicate identities already fail there.
    const normalized = normalizedFacts(facts);
    const present = new Set(normalized.palaces.flatMap(palace => palace.stars.map(star => star.starId)));
    if (mainStarIds.some(id => !present.has(id))) return freeze({ valid: false, errors: [fault('/chart', 'INVALID_CHART_FACTS')], handle: null });
    const missing = ['day', 'month', 'year', 'hour'].some(k => chart.input?.[k] === null || chart.input?.[k] === undefined);
    const handle = Object.freeze({ kind: 'v3-chart-context' });
    // Private calculation provenance, separate from canonical occupancy indexes. Never retain name/date inputs here.
    const natal = Object.fromEntries(['cuc','banMenh','amDuong','thuanLy','cucKhacMenh','chuMenh','chuThan'].map(k => [k, chart[k] ?? null]));
    natal.canIndex = chart.lunar?.canIndex ?? null; natal.chiIndex = chart.lunar?.chiIndex ?? null; natal.gender = chart.input?.gender ?? null;
    natal.carriers = chart.palaces.flatMap(p => p.stars.filter(s => s.category === 'tu_hoa').map(s => ({ starId: s.starId, palaceId: p.functionId,
        sourceStarId: s.association?.sourceStarId ?? null, status: s.association?.status ?? 'unresolved' })));
    charts.set(handle, { contextId: randomUUID(), normalized, natal: freeze(natal), facts, context: chartContextOf(chart), chartRef: freeze(chartRef), missing, leafCache: new Map() });
    return freeze({ valid: true, errors: [], handle });
}

/** Private prepared-context inspection. No raw chart can impersonate an opaque handle. */
export function inspectV3Chart(handle) {
    const data = charts.get(handle);
    return data ? freeze({ chart: data.normalized, natal: data.natal, contextId: data.contextId, chartRef: data.chartRef, requiredInputMissing: data.missing }) : null;
}

/** Private read-only metadata of a source-validated placement capability, not a registration grant. */
export function inspectPreparedP2Unit(handle) {
    const data = units.get(handle) ?? preparedP2Data(handle);
    // /2 is natal-only and predates the explicit /3 calculationLayer field.
    if (!data || data.unit.scope !== 'STAR_PLACEMENT'
        || !(data.unit.schemaVersion === 'b3.interpretation-v3/2'
            || data.unit.schemaVersion === 'b3.interpretation-v3/3' && data.unit.calculationLayer === 'NATAL')) return null;
    return freeze({unit: data.unit, relations: data.relations, disputes: data.disputes,
        ...(data.archive?{archive:data.archive}:{}),
        ...(data.pendingDecisions?{pendingDecisions:[...data.pendingDecisions],hoaLexicalAlternative:data.hoaLexicalAlternative===true}:{}),
        executionBlockers: [...(data.executionBlockers ?? data.unit.provenance.migration.blockers)]});
}

function intrinsic(unit, chart, trees = unit, overrides = new Map(), constants = false, schoolGuard = false, hoaCarrierGuard = false, leafHook = null) {
    const natalUnit=unit.scope==='NATAL_RELATION'?unit:null;
    const condition = runTree(trees.condition, 'condition', chart, { overrides, constants, schoolGuard, hoaCarrierGuard, unitId: unit.unitId, natalUnit, leafHook });
    const exclusion = runTree(trees.exclusion, 'exclusion', chart, { overrides, constants, schoolGuard, hoaCarrierGuard, unitId: unit.unitId, natalUnit, leafHook });
    if(natalUnit)return {result:condition.invalid||exclusion.invalid?'NOT_EVALUABLE':classifyApplicability(condition.status,exclusion.status,chart.missing||condition.requiredInputMissing||exclusion.requiredInputMissing),condition,exclusion};
    const target = unit.anchors.palace.functionPalaceId, starId = unit.anchors.stars.find(s => s.role === 'host').starId;
    const cacheKey = `anchor:${target}:${starId}`;
    let anchor = chart.leafCache.get(cacheKey);
    if (!anchor) { anchor = evaluateSemanticCondition({ op: 'star_present', target, starId }, chart.facts).status; chart.leafCache.set(cacheKey, anchor); }
    const c = anchor === N || condition.status === N ? N : anchor === U || condition.status === U ? U : M;
    return { result: condition.invalid || exclusion.invalid ? 'NOT_EVALUABLE' : classifyApplicability(c, trees.exclusion === null ? null : exclusion.status, chart.missing), condition, exclusion };
}

function supports(tree, side, trace, path = '$', out = []) {
    if (!tree) return out;
    const row = trace.find(r => r.path === path); if (!row) return out; out.push(row);
    if (tree.item) supports(tree.item, side, trace, `${path}.item`, out);
    for (const [i, n] of (tree.items ?? []).entries()) {
        const child = trace.find(r => r.path === `${path}.items[${i}]`);
        if (tree.op === 'and' && row.status === N && child?.status !== N || tree.op === 'or' && row.status === M && child?.status !== M) continue;
        supports(n, side, trace, `${path}.items[${i}]`, out);
    }
    return out;
}

export function evaluateV3Applicability(unitHandle, chartHandle) { return evaluateApplicability(unitHandle, chartHandle, null); }

// overlay (internal, null by default): { leafHook, deferAuthority }. Reachable only through the capability-checked
// evaluateWithOverlay below (module-private; see __registerDomainContractChannel); the default path above passes null and is byte-identical to before.
function evaluateApplicability(unitHandle, chartHandle, overlay) {
    const data = units.get(unitHandle) ?? preparedP2Data(unitHandle) ?? preparedNatalRelationData(unitHandle), chart = charts.get(chartHandle);
    const base = { unitId: data?.unit.unitId ?? null, result: 'NOT_EVALUABLE', determiningNodes: [], unresolved: [], maskedUnresolved: [], conventions: [], nonDecisiveConventions: [], peers: [],
        chartRef: chart?.chartRef ?? null, alternativeChecks: [], uncomputableAlternatives: [], errors: [] };
    if (!data || !chart) return freeze({ ...base, errors: [fault('/', 'UNPREPARED_INPUT')] });
    const { unit } = data;
    const missingCalculation = missingCalculationDependencies(data.dependencies, chart.chartRef);
    if (missingCalculation.length) return freeze({...base, errors: missingCalculation.map(d => fault(`/chartRef/${d.key}`, 'CALCULATION_IDENTITY_UNAVAILABLE'))});
    const blockers = data.executionBlockers ?? unit.provenance.migration.blockers;
    if (blockers.length || unit.provenance.migration?.disposition === 'BLOCKED_SOURCE_OR_DOMAIN') return freeze({ ...base, errors: blockers.map(code => fault('/provenance/migration/blockers', code)) });
    const leafHook = overlay?.leafHook ?? null;
    const execute = (trees = unit, overrides = new Map(), constants = false) => intrinsic(unit, chart, trees, overrides, constants, data.schoolGuard === true, data.hoaCarrierGuard === true, leafHook);
    const current = execute(); base.result = current.result;
    if(data.natalRelation&&(current.condition.requiredInputMissing||current.exclusion.requiredInputMissing))base.errors.push(fault('/chart/facts','NATAL_REQUIRED_FACT_MISSING'));
    if (chart.missing) return freeze({ ...base, errors: [fault('/chart/input', 'REQUIRED_INPUT_MISSING')] });
    const trace = [...current.condition.trace, ...current.exclusion.trace];
    for (const row of trace.filter(r => r.status === U && !['and', 'or', 'not'].includes(r.op))) {
        const outcomes = [M, N].map(status => execute(unit, new Map([[key(row.side, row.path), status]])).result);
        (outcomes.some(r => r !== current.result) ? base.unresolved : base.maskedUnresolved).push(row);
    }
    const sides = current.result === 'DOES_NOT_APPLY' ? ['condition'] : current.result === 'EXCLUDED' ? ['exclusion'] : ['condition', 'exclusion'];
    for (const side of sides) supports(unit[side], side, current[side].trace, '$', base.determiningNodes);
    const decisive = new Set(), nonDecisive = new Set(), unknown = new Set();
    for (const experiment of data.plan) {
                const { id, generated } = experiment;
                const check = { convention: id, alternative: experiment.alternative, side: experiment.side, path: experiment.path, alternativeMissing: experiment.alternativeMissing,
                    ...(data.schoolGuard ? { scopes: experiment.scopes, alternativeOrdinal: experiment.alternativeOrdinal } : {}) };
                const executions = generated.variants.map(trees => execute(trees, new Map(), true));
                const outcomes = executions.map(r => r.result);
                const computable = generated.status === 'ADMISSIBLE' && !outcomes.includes('NOT_EVALUABLE');
                const changed = computable && outcomes.some(result => result !== current.result);
                base.alternativeChecks.push({ ...check, status: computable ? generated.status : generated.status === 'ADMISSIBLE' ? 'UNCOMPUTABLE' : generated.status,
                    results: outcomes, decisive: changed, reason: generated.reason,
                    ...(data.schoolGuard ? { dependencyTraces: executions.flatMap(r => [...r.condition.trace, ...r.exclusion.trace].filter(row => row.dependency)) } : {}) });
                if (generated.status === 'UNCOMPUTABLE' || generated.status === 'ADMISSIBLE' && !computable) {
                    unknown.add(id); base.uncomputableAlternatives.push({ ...check, reasonCode: generated.reason ?? 'ALTERNATIVE_RESOURCE_LIMIT' });
                } else if (experiment.origin === 'PROJECT_CONVENTION') { if (changed) decisive.add(id); else nonDecisive.add(id); }
    }
    // Domain-contract path only: full-replacement trees of recorded reading alternatives the plan above could not bind (D8-L-AGREE/2).
    if (overlay?.extraVariants) base.extraVariantResults = overlay.extraVariants.map(v => ({ key: v.key,
        result: execute({ condition: Object.hasOwn(v.tree, 'condition') ? v.tree.condition : unit.condition, exclusion: Object.hasOwn(v.tree, 'exclusion') ? v.tree.exclusion : unit.exclusion }, new Map(), true).result }));
    base.conventions = [...decisive].sort();
    base.nonDecisiveConventions = [...nonDecisive].filter(id => !decisive.has(id) && !unknown.has(id)).sort();
    if (base.result === 'APPLIES' && decisive.size) base.result = 'APPLIES_UNDER_CONVENTION';
    if(data.interpretationAllowed===false && ['APPLIES','APPLIES_UNDER_CONVENTION'].includes(base.result)){
        if(overlay?.deferAuthority){
            // Domain-contract path: keep the would-be result; the caller decides whether a contract lifts the downgrade.
            base.domainOverlay={interpretationAllowed:false,downgradeWouldApply:true,wave:data.wave===2?2:1,encodeStatus:unit.provenance.encodeStatus,
                authorityError:fault('/provenance/encodeStatus',`WAVE${data.wave===2?2:1}_AUTHORITY_PENDING:${unit.provenance.encodeStatus}`)};
        }else{
            base.result='UNRESOLVED';base.errors.push(fault('/provenance/encodeStatus',`WAVE${data.wave===2?2:1}_AUTHORITY_PENDING:${unit.provenance.encodeStatus}`));
        }
    }
    // Palace-family unit waiting on decision keys: no determinate result (positive or negative) without them. The default path is
    // UNRESOLVED; the domain-contract path keeps the would-be result for domainContractBatch.js, which lifts it only when every key is active.
    if(data.pendingDecisions?.length&&['APPLIES','APPLIES_UNDER_CONVENTION','DOES_NOT_APPLY','EXCLUDED'].includes(base.result)&&!base.domainOverlay){
        const pendingError=fault('/provenance/blockers',`P2_DECISION_PENDING:${data.pendingDecisions.join(',')}`);
        if(overlay?.deferAuthority)base.domainOverlay={interpretationAllowed:false,downgradeWouldApply:true,wave:5,encodeStatus:unit.provenance.encodeStatus,authorityError:pendingError};
        else{base.result='UNRESOLVED';base.errors.push(pendingError);}
    }
    if(overlay?.deferAuthority&&!base.domainOverlay)base.domainOverlay={interpretationAllowed:data.interpretationAllowed!==false,downgradeWouldApply:false,wave:data.wave===2?2:1,encodeStatus:unit.provenance.encodeStatus,authorityError:null};
    return freeze(base);
}

const authorised = capability => activeDecisions(capability).size > 0 && inspectAuthority(capability) !== null;

/**
 * Domain-contract evaluation of ONE unit. Internal: accepted only when domainContracts/authority.js recognises `capability`
 * (module-private WeakMap) and it carries at least one active decision; a forged object gets CONTRACT_AUTHORITY_INVALID.
 * overlay: { leafHook(node, side, path, env) -> {status, detail}|undefined, deferAuthority: boolean }.
 */
function evaluateWithOverlay(unitHandle, chartHandle, overlay, capability) {
    if (!authorised(capability)) return freeze({ unitId: null, result: 'NOT_EVALUABLE', determiningNodes: [], unresolved: [], maskedUnresolved: [], conventions: [], nonDecisiveConventions: [], peers: [],
        chartRef: null, alternativeChecks: [], uncomputableAlternatives: [], errors: [fault('/', 'CONTRACT_AUTHORITY_INVALID')] });
    return evaluateApplicability(unitHandle, chartHandle, { leafHook: overlay?.leafHook ?? null, deferAuthority: overlay?.deferAuthority === true,
        extraVariants: Array.isArray(overlay?.extraVariants) ? overlay.extraVariants : null });
}

/** One leaf on a prepared chart by the existing evaluator (capability-checked). Returns 'MATCH' | 'NO_MATCH' | 'UNRESOLVED'. */
function evaluateLeafForDomainContracts(chartHandle, leaf, capability) {
    const chart = charts.get(chartHandle);
    if (!authorised(capability) || !chart || !leaf || typeof leaf !== 'object') return U;
    const snap = snapshot(leaf);
    return snap.ok ? evaluateLeafUncached(chart, snap.value).status : U;
}

let channelRegistered = false;
/**
 * One-shot, module-private channel: hands the three capability-checked domain-contract primitives to the single registrant
 * (interpretationV3/domainContractBatch.js registers at import). A second registration throws; the primitives are not exported, so no
 * other module can reach them. Each primitive additionally checks the capability (authorised()).
 */
export function __registerDomainContractChannel(receive) {
    if (channelRegistered) throw new Error('DOMAIN_CONTRACT_CHANNEL_ALREADY_REGISTERED');
    if (typeof receive !== 'function') throw new TypeError('DOMAIN_CONTRACT_CHANNEL_RECEIVER_REQUIRED');
    channelRegistered = true;
    receive(Object.freeze({ evaluateWithOverlay, evaluateLeafForDomainContracts, evaluateBatchWithIntrinsic }));
}

/** Relationship-resolved internal corpus evaluation, never a publication permission.
 * Compute all intrinsic outcomes before applying peers; output order follows the input corpus.
 * A missing encoding is an unknown peer, not an evaluated NOT_EVALUABLE unit.
 */
export function evaluateV3Batch(handles, chartHandle) {
    return evaluateBatch(handles, chartHandle, handle => evaluateV3Applicability(handle, chartHandle));
}

/**
 * Domain-contract batch (internal). The batch/peer/Rule E machinery is the SAME function as evaluateV3Batch; only the per-unit
 * intrinsic evaluation differs. Capability-checked: a forged capability fails the batch with CONTRACT_AUTHORITY_INVALID.
 */
function evaluateBatchWithIntrinsic(handles, chartHandle, intrinsicFor, capability) {
    if (!authorised(capability) || typeof intrinsicFor !== 'function') return freeze({ valid: false, errors: [fault('/batch', 'CONTRACT_AUTHORITY_INVALID')], results: [] });
    return evaluateBatch(handles, chartHandle, intrinsicFor);
}

function evaluateBatch(handles, chartHandle, intrinsicFor) {
    const fail = code => freeze({ valid: false, errors: [fault('/batch', code)], results: [] });
    if (!charts.has(chartHandle)) return fail('UNPREPARED_CHART');
    if (types.isProxy(handles) || !Array.isArray(handles) || Object.getPrototypeOf(handles) !== Array.prototype) return fail('INVALID_BATCH_INPUT');
    const length = Object.getOwnPropertyDescriptor(handles, 'length').value;
    if (length < 1 || length > 512) return fail('INVALID_BATCH_BOUND');
    if (Reflect.ownKeys(handles).length !== length + 1) return fail('INVALID_BATCH_INPUT');
    // Descriptor-copy the dense container, retaining opaque WeakMap identities without reading an iterator or accessor.
    const batchHandles = [];
    for (let i = 0; i < length; i++) {
        const descriptor = Object.getOwnPropertyDescriptor(handles, String(i));
        if (!descriptor?.enumerable || !Object.hasOwn(descriptor, 'value')) return fail('INVALID_BATCH_INPUT');
        batchHandles.push(descriptor.value);
    }
    const rows = [], byId = new Map();
    for (const handle of batchHandles) {
        const data = units.get(handle) ?? preparedP2Data(handle) ?? preparedNatalRelationData(handle);
        if (!data) return fail('UNPREPARED_UNIT');
        if (byId.has(data.unit.unitId)) return fail('DUPLICATE_UNIT');
        const row = { data, intrinsic: intrinsicFor(handle) };
        rows.push(row); byId.set(data.unit.unitId, row);
    }
    const results = [];
    for (const { data, intrinsic } of rows) {
        const peers = [];
        for (const relation of data.relations) {
            if (relation.peerEffect === 'REPLACES_RIGHT') return fail('REPLACEMENT_REQUIRES_REVIEWED_HISTORY_CONTRACT');
            const peerId = relation.left === data.unit.unitId ? relation.right : relation.left;
            const other = byId.get(peerId), palace = data.unit.anchors.palace.functionPalaceId;
            if (relation.anchors.functionPalace !== palace || other && other.data.unit.anchors.palace.functionPalaceId !== palace) return fail('RELATION_ANCHOR_MISMATCH');
            // A calculation-blocked unit remains NE itself, but is unknown to peers, never absent.
            let result = calculationBlockedResult(other?.intrinsic) ? 'UNRESOLVED' : other?.intrinsic.result ?? 'UNRESOLVED';
            // A pinned source condition may prove that a missing migration/external
            // peer is absent. MATCH never grants a new interpretation: it stays
            // UNKNOWN until that peer's canonical unit has adoption authority.
            let absenceProof=null;
            const absenceGuard=relation.absenceGuards?.[peerId];
            if(!other&&absenceGuard&&!absenceCalculationBlocked(absenceGuard,charts.get(chartHandle).chartRef)){
                const guard=runTree(absenceGuard.condition,'condition',charts.get(chartHandle),{schoolGuard:true,hoaCarrierGuard:absenceGuard.hoaCarrierGuard===true,unitId:peerId});
                absenceProof={source:absenceGuard.source,status:guard.status,trace:guard.trace};
                if(!guard.invalid&&!guard.requiredInputMissing&&guard.status===N)result='DOES_NOT_APPLY';
            }
            peers.push({ relationId: relation.id, unitId: peerId, result,
                availability: other ? 'EVALUATED' : 'MISSING_ENCODING_OR_BATCH_MEMBER',
                live: relation.peerEffect === 'LIVE_PEER' && ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED'].includes(result),
                peerEffect: relation.peerEffect, relationStatus: relation.status, relationType: relation.type,
                relation, // Complete pinned evidence, scope, rulings and unresolved packet references.
                ...(absenceProof?{absenceProof}:{}),
            });
        }
        results.push({ ...intrinsic, intrinsicResult: intrinsic.result, result: resolveRuleE(intrinsic.result, peers),
            peers, cellDisputes: data.disputes });
    }
    return freeze({ valid: true, errors: [], results });
}
