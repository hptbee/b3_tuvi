// Bounded, deterministic cross-registry Rule E evaluation. Private, read-only, no publication or interpretation authority.
//
// Why this is safe without a unified evaluator or a larger batch bound:
//   evaluateV3Batch resolves a unit's peers ONLY through that unit's own pinned relations (data.relations) and only against units
//   present in the same batch. Peer lookup never ranges over the whole batch, so the batch is semantically the union of its
//   relation-connected components. Evaluating every connected component of the cross-registry relation graph as ONE batch is
//   therefore identical to a single global batch, while each call stays inside the existing 512-handle bound. Registries (Wave 1,
//   Wave 2, legacy context) are only a storage partition; a relation that crosses registries is evaluated with its real peer here
//   instead of being treated as a missing encoding.
// External peers (literal absence guards) are partition-independent by construction: they are never replaced by another unit's
// evaluation, wherever that unit lives. Cross-wave resolutions of such externals are reported as disclosure only.
//
// Not implemented on purpose (still guarded, each needs a separate reviewed decision):
//   - Resolving an external peer to the unit it "resolvesTo" in another wave. Today the packet's literal absence guard is the whole
//     evaluation; substituting a unit's own result would change applicability semantics (it is reported as disclosure only).
//   - REPLACES_RIGHT relations (REPLACEMENT_REQUIRES_REVIEWED_HISTORY_CONTRACT) and any relation shape that is conflicting or asymmetric.
//   - A relation component larger than the 512-handle batch bound, more than 8 registries or 2048 units: refused, never truncated.
//   - Per-chart caching or a public/route surface of its own: results are recomputed per call and carry publication WITHHELD.
//     One reviewed public caller exists (INTERPRETATION_F_PUBLIC_GATEWAY, version 2): the V3 release executor
//     (v3Release/v3Execution.js) evaluates released wave units through evaluateP2CrossWaveCells only after the release
//     runtime has authorized the exact records under policy/3 and established a COMPUTED calendar. This module itself
//     still grants no publication or interpretation authority.
//   - Owner-adopted domain decisions: evaluateP2CrossWaveCells accepts an optional OWNER capability (minted by the authority module).
//     Each whole-component batch is then evaluated by evaluateV3BatchUnderDomainContracts (domainContractBatch.js), which runs the
//     unchanged Rule E machinery over the decision-adjusted intrinsic results, so cross-wave peers still apply. A forged or simulated
//     capability fails the run (not_evaluable); a capability with no active decision is exactly the default evaluation.
import {inspectPreparedP2Unit, inspectV3Chart, evaluateV3Batch} from './applicability.js';
import {evaluateV3BatchUnderDomainContracts} from './domainContractBatch.js';
import {p2RegistryMembers, p2IntegrationUnits} from './p2Integration.js';
import {PALACE_FUNCTION_ORDER} from '../../../engine/palaceCatalog.js';
import {getStarById} from '../../../engine/starCatalog.js';
import {reviewedDigest} from './reviewedPacket.js';

export const CROSS_WAVE_SCHEMA = 'b3.p2-cross-wave-evidence/1';
export const CROSS_WAVE_CELL_SCHEMA = 'b3.p2-cross-wave-cell/1';
export const CROSS_WAVE_CELLS_SCHEMA = 'b3.p2-cross-wave-cells/1';
export const CROSS_WAVE_CELL_LIMIT = 168;
export const CROSS_WAVE_LIMITS = Object.freeze({registries: 8, units: 2048, batch: 512, edges: 8192});
const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const freeze = value => {if (value && typeof value === 'object' && !Object.isFrozen(value)) {Object.values(value).forEach(freeze); Object.freeze(value);} return value;};
const fail = code => {throw Error(code);};
const pairKey = (a, b) => a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`;

/**
 * Pure planner. members: [{unitId, registryId, handle, relations:[{id,left,right,type,status,peerEffect,anchors}]}].
 * Fails closed on duplicate/conflicting identities, conflicting or asymmetric relations, replacement semantics and oversized components.
 */
export function planCrossWave(members) {
    const errors = [], error = (code, detail = {}) => errors.push({code, ...detail});
    if (!Array.isArray(members)) return freeze({valid: false, errors: [{code: 'CROSS_WAVE_INVALID_MEMBERS'}], components: [], stats: {}});
    if (members.length > CROSS_WAVE_LIMITS.units * CROSS_WAVE_LIMITS.registries) return freeze({valid: false, errors: [{code: 'CROSS_WAVE_UNIT_LIMIT'}], components: [], stats: {}});
    // 1. identity pool: one handle per unit id; the SAME handle in several registries is one unit (shared source), never two.
    const pool = new Map();
    for (const member of members) {
        if (!member || typeof member.unitId !== 'string' || !member.unitId || !member.handle || typeof member.registryId !== 'string' || !Array.isArray(member.relations)) {
            error('CROSS_WAVE_INVALID_MEMBER'); continue;
        }
        const known = pool.get(member.unitId);
        if (!known) pool.set(member.unitId, {unitId: member.unitId, handle: member.handle, registryIds: new Set([member.registryId]), relations: member.relations});
        else if (known.handle !== member.handle) error('CROSS_WAVE_CONFLICTING_UNIT_ID', {unitId: member.unitId});
        else known.registryIds.add(member.registryId);
    }
    if (pool.size > CROSS_WAVE_LIMITS.units) error('CROSS_WAVE_UNIT_LIMIT');
    // 2. relation graph over the pool, one record per unordered pair.
    const pairs = new Map(), relationIds = new Map(), missing = [];
    for (const unit of pool.values()) {
        for (const relation of unit.relations) {
            if (!relation || typeof relation.left !== 'string' || typeof relation.right !== 'string' || ![relation.left, relation.right].includes(unit.unitId) || relation.left === relation.right) {
                error('CROSS_WAVE_RELATION_FOREIGN', {unitId: unit.unitId, relationId: relation?.id ?? null}); continue;
            }
            if (relation.peerEffect === 'REPLACES_RIGHT') error('REPLACEMENT_REQUIRES_REVIEWED_HISTORY_CONTRACT', {unitId: unit.unitId, relationId: relation.id ?? null});
            const key = pairKey(relation.left, relation.right);
            const side = {effect: relation.peerEffect, status: relation.status ?? null, type: relation.type ?? null, left: relation.left, right: relation.right, palace: relation.anchors?.functionPalace ?? null};
            const slot = pairs.get(key) ?? {left: relation.left, right: relation.right, declaredBy: new Set(), shapes: new Map(), ids: new Set()};
            slot.declaredBy.add(unit.unitId); slot.ids.add(relation.id ?? null);
            slot.shapes.set(JSON.stringify([side.effect, side.status, side.type, side.palace, side.left, side.right]), side);
            pairs.set(key, slot);
            if (relation.id != null) {
                if (relationIds.has(relation.id) && relationIds.get(relation.id) !== key) error('CROSS_WAVE_RELATION_ID_COLLISION', {relationId: relation.id});
                relationIds.set(relation.id, key);
            }
        }
    }
    if (pairs.size > CROSS_WAVE_LIMITS.edges) error('CROSS_WAVE_EDGE_LIMIT');
    const parent = new Map([...pool.keys()].map(id => [id, id]));
    const find = id => {while (parent.get(id) !== id) {parent.set(id, parent.get(parent.get(id))); id = parent.get(id);} return id;};
    const crossRegistry = [];
    for (const [key, slot] of [...pairs].sort(([a], [b]) => compare(a, b))) {
        const a = pool.get(slot.left), b = pool.get(slot.right);
        if (slot.shapes.size > 1) error('CROSS_WAVE_RELATION_CONFLICT', {left: slot.left, right: slot.right});
        if (!a || !b) {for (const id of slot.declaredBy) missing.push({unitId: id, peerId: id === slot.left ? slot.right : slot.left, relationIds: [...slot.ids].sort()}); continue;}
        // Both endpoints are present: both must declare the relation, otherwise the batch would apply it to one side only.
        if (slot.declaredBy.size !== 2) error('CROSS_WAVE_RELATION_ASYMMETRIC', {left: slot.left, right: slot.right});
        const ra = find(slot.left), rb = find(slot.right);
        if (ra !== rb) parent.set(ra < rb ? rb : ra, ra < rb ? ra : rb);
        if (![...a.registryIds].some(id => b.registryIds.has(id))) crossRegistry.push({left: slot.left, right: slot.right, leftRegistries: [...a.registryIds].sort(), rightRegistries: [...b.registryIds].sort(), relationIds: [...slot.ids].sort()});
    }
    const groups = new Map();
    for (const id of [...pool.keys()].sort(compare)) {const root = find(id); (groups.get(root) ?? groups.set(root, []).get(root)).push(id);}
    const components = [...groups.values()].map(unitIds => ({unitIds, size: unitIds.length})).sort((x, y) => compare(x.unitIds[0], y.unitIds[0]));
    for (const c of components) if (c.size > CROSS_WAVE_LIMITS.batch) error('CROSS_WAVE_COMPONENT_LIMIT', {size: c.size, first: c.unitIds[0]});
    const multi = [...pool.values()].filter(u => u.registryIds.size > 1).map(u => ({unitId: u.unitId, registryIds: [...u.registryIds].sort()})).sort((x, y) => compare(x.unitId, y.unitId));
    return freeze({valid: errors.length === 0, errors, components,
        units: [...pool.values()].sort((x, y) => compare(x.unitId, y.unitId)).map(u => ({unitId: u.unitId, registryIds: [...u.registryIds].sort(), handle: u.handle})),
        crossRegistryEdges: crossRegistry, missingPeers: missing.sort((x, y) => compare(x.unitId + x.peerId, y.unitId + y.peerId)), multiRegistryUnits: multi,
        stats: {units: pool.size, relations: pairs.size, components: components.length, largestComponent: Math.max(0, ...components.map(c => c.size)),
            crossRegistryEdges: crossRegistry.length, missingPeers: missing.length, multiRegistryUnits: multi.length}});
}

const PLAN_CACHE_ROOT = { next: new WeakMap(), value: null };

function planRegistries(registryHandles) {
    if (!Array.isArray(registryHandles) || registryHandles.length < 1 || registryHandles.length > CROSS_WAVE_LIMITS.registries
        || new Set(registryHandles).size !== registryHandles.length) fail('CROSS_WAVE_INVALID_REGISTRY_LIST');
    const cacheable = registryHandles.every(h => h && typeof h === 'object');
    if (cacheable) {
        let cur = PLAN_CACHE_ROOT;
        for (const h of registryHandles) {
            cur = cur?.next.get(h);
            if (!cur) break;
        }
        if (cur?.value) return cur.value;
    }
    const registries = registryHandles.map(h => p2RegistryMembers(h)); // throws P2_UNREGISTERED_INTEGRATION for anything else
    if (new Set(registries.map(r => r.registryId)).size !== registries.length) fail('CROSS_WAVE_DUPLICATE_REGISTRY');
    const members = registries.flatMap(registry => registry.handles.map(handle => {
        const data = inspectPreparedP2Unit(handle); if (!data) fail('P2_UNPREPARED_UNIT');
        return {unitId: data.unit.unitId, registryId: registry.registryId, handle, relations: data.relations};
    }));
    const plan = planCrossWave(members);
    const poolIds = new Set(plan.units.map(u => u.unitId));
    const neighbors = new Map([...poolIds].map(id => [id, new Set()]));
    for (const member of members) {
        const set = neighbors.get(member.unitId);
        if (!set) continue;
        for (const rel of member.relations) {
            if (!rel || (rel.left !== member.unitId && rel.right !== member.unitId)) continue;
            const peerId = rel.left === member.unitId ? rel.right : rel.left;
            if (poolIds.has(peerId)) set.add(peerId);
        }
    }
    const out = Object.freeze({registries: Object.freeze(registries), plan, neighbors});
    if (cacheable) {
        let node = PLAN_CACHE_ROOT;
        for (const h of registryHandles) {
            let nextNode = node.next.get(h);
            if (!nextNode) {
                nextNode = { next: new WeakMap(), value: null };
                node.next.set(h, nextNode);
            }
            node = nextNode;
        }
        node.value = out;
    }
    return out;
}

function evaluateFull(registryHandles, chartHandle, expectedRevision, domain = null, targetCells = null, targetUnitIds = null, peerClosure = 'component') {
    const context = inspectV3Chart(chartHandle); if (!context) fail('P2_UNPREPARED_INTEGRATION');
    if (expectedRevision !== undefined && expectedRevision !== context.contextId) fail('CROSS_WAVE_REVISION_MISMATCH');
    const {registries, plan, neighbors} = planRegistries(registryHandles);
    if (!plan.valid) return {context, registries, plan, valid: false, errors: plan.errors, results: new Map(), batches: 0};
    const byId = new Map(plan.units.map(u => [u.unitId, u]));
    // Connected components of target cells/units stay self-contained under Rule E because every relation edge lies within one component.
    const cellTargetUnitIds = Array.isArray(targetCells) && targetCells.length > 0
        ? new Set(registryHandles.flatMap(handle =>
            p2IntegrationUnits(handle)
                .filter(record => targetCells.some(c => c.palaceId === record.palaceId && c.starId === record.starId))
                .map(record => record.unitId)))
        : null;
    const effectiveTargetIds = targetUnitIds
        ? (cellTargetUnitIds ? new Set([...targetUnitIds].filter(id => cellTargetUnitIds.has(id))) : targetUnitIds)
        : cellTargetUnitIds;
    const targetGroups = [];
    if (peerClosure === 'direct' && effectiveTargetIds) {
        const directPoolTargets = new Set([...effectiveTargetIds].filter(id => byId.has(id)));
        for (const component of plan.components) {
            const compTargets = component.unitIds.filter(id => directPoolTargets.has(id));
            if (!compTargets.length) continue;
            const closureSet = new Set(compTargets);
            for (const targetId of compTargets) {
                for (const peerId of neighbors.get(targetId) ?? []) closureSet.add(peerId);
            }
            const unitIds = [...closureSet].sort(compare);
            targetGroups.push({unitIds, size: unitIds.length});
        }
    }
    let selectedGroups = targetGroups;
    if (!selectedGroups.length) {
        let selectedComponents = effectiveTargetIds
            ? plan.components.filter(component => component.unitIds.some(id => effectiveTargetIds.has(id)))
            : plan.components;
        if ((cellTargetUnitIds || targetUnitIds) && selectedComponents.length === 0 && plan.components.length > 0) {
            // Retain one non-empty component so capability/chart validation remains identical and fail-closed even for unmapped cells/units.
            selectedComponents = plan.components.slice(0, 1);
        }
        selectedGroups = selectedComponents;
    }
    // Deterministic packing of peer-complete groups into <=512-handle batches; packing never splits a group.
    const bins = [];
    for (const group of selectedGroups) {
        const last = bins.at(-1);
        if (last && last.size + group.size <= CROSS_WAVE_LIMITS.batch) {last.ids.push(...group.unitIds); last.size += group.size;}
        else bins.push({ids: [...group.unitIds], size: group.size});
    }
    const directMode = peerClosure === 'direct' && Boolean(effectiveTargetIds);
    const results = new Map();
    for (const bin of bins) {
        const handles = bin.ids.map(id => byId.get(id).handle);
        const batch = domain ? evaluateV3BatchUnderDomainContracts(handles, chartHandle, domain.capability, {calendarCertainty: domain.calendarCertainty, p2NegSettleOnly: domain.p2NegSettleOnly === true})
            : evaluateV3Batch(handles, chartHandle);
        if (!batch.valid) return {context, registries, plan, valid: false, errors: batch.errors, results, batches: bins.length};
        if (directMode) {
            const binSet = new Set(bin.ids);
            for (const row of batch.results) {
                if (!effectiveTargetIds.has(row.unitId)) continue;
                const peers = neighbors.get(row.unitId);
                if (!peers || [...peers].every(pid => binSet.has(pid))) results.set(row.unitId, row);
            }
        } else {
            for (const row of batch.results) results.set(row.unitId, row);
        }
    }
    return {context, registries, plan, valid: true, errors: [], results, batches: bins.length};
}

/** Compact, bounded cross-registry evidence. Registry membership and evaluation order never affect any result. */
export function evaluateP2CrossWave(registryHandles, chartHandle, {expectedRevision} = {}) {
    const run = evaluateFull(registryHandles, chartHandle, expectedRevision);
    const {plan, context} = run;
    const head = {schemaVersion: CROSS_WAVE_SCHEMA, valid: run.valid, errors: run.errors, method: 'NONE', publication: 'WITHHELD',
        registryIds: run.registries.map(r => r.registryId).sort(), calculationRevision: context.contextId, chartRef: context.chartRef};
    if (!run.valid) return freeze({...head, units: {}, plan: {stats: plan.stats ?? {}}});
    const units = {}, externalCrossWave = [];
    for (const u of plan.units) {
        const row = run.results.get(u.unitId);
        units[u.unitId] = {registryIds: u.registryIds, result: row.result, intrinsicResult: row.intrinsicResult, errors: row.errors.map(e => e.code),
            peers: row.peers.map(p => ({relationId: p.relationId, unitId: p.unitId, result: p.result, availability: p.availability, live: p.live, peerEffect: p.peerEffect}))};
        for (const peer of row.peers) {
            const resolves = peer.relation.externalIdentity?.resolvesTo;
            if (resolves?.length) externalCrossWave.push({unitId: u.unitId, relationId: peer.relationId, externalPeer: peer.unitId, effect: 'LITERAL_ABSENCE_GUARD_ONLY',
                resolvesTo: resolves.map(id => ({id, registryIds: byRegistry(plan, id), evaluatedResult: run.results.get(id)?.result ?? null}))});
        }
    }
    return freeze({...head, units, batches: run.batches,
        plan: {stats: plan.stats, crossRegistryEdges: plan.crossRegistryEdges, missingPeers: plan.missingPeers, multiRegistryUnits: plan.multiRegistryUnits, externalCrossWave}});
}
const validCell = (palaceId, starId) => PALACE_FUNCTION_ORDER.includes(palaceId) && (starId === null || (typeof starId === 'string' && !!getStarById(starId)));
/** Shared projection of one cell from an already evaluated full run (never re-evaluates). */
function projectCell(run, registryHandles, head, palaceId, starId, calendarCertainty) {
    const cellHead = {schemaVersion: CROSS_WAVE_CELL_SCHEMA, valid: run.valid, errors: run.errors, ...head, palaceId, starId};
    const tail = {method: 'NONE', publication: 'WITHHELD'};
    if (!run.valid) return {...cellHead, state: 'not_evaluable', units: [], ...tail};
    const records = new Map(), conflicts = [];
    for (const handle of registryHandles) {
        for (const record of p2IntegrationUnits(handle)) {
            if (record.palaceId !== palaceId || record.starId !== starId) continue;
            const known = records.get(record.unitId);
            if (!known) records.set(record.unitId, record);
            else if (reviewedDigest(known) !== reviewedDigest(record)) conflicts.push({code: 'CROSS_WAVE_CONFLICTING_UNIT_ID', unitId: record.unitId});
        }
    }
    if (conflicts.length) return {...cellHead, valid: false, errors: conflicts, state: 'not_evaluable', units: [], ...tail};
    const computed = calendarCertainty === 'COMPUTED';
    const guard = calendarCertainty === undefined ? 'CALENDAR_CERTAINTY_UNKNOWN' : 'CALENDAR_CERTAINTY_NOT_COMPUTED';
    const units = [...records.values()].sort((a, b) => compare(a.unitId, b.unitId)).map(record => ({...record,
        applicability: !computed ? {unitId: record.unitId, result: 'NOT_EVALUABLE', errors: [{code: guard}]}
            : run.results.get(record.unitId) ?? {unitId: record.unitId, result: 'NOT_EVALUABLE', errors: record.executionBlockers.map(code => ({code}))},
        publication: 'WITHHELD'}));
    return {...cellHead, state: computed ? 'evaluated' : 'not_evaluable', units, ...tail};
}
const runHead = run => ({registryIds: run.registries.map(r => r.registryId).sort(), calculationRevision: run.context.contextId, chartRef: run.context.chartRef});

/**
 * One (function palace, star) cell evaluated against the full cross-registry peer context (never a per-cell unit subset).
 * Units are the registry records anchored to the cell, deduplicated by unitId. calendarCertainty is a caller input (the prepared chart
 * does not carry it): anything other than exactly 'COMPUTED' yields NOT_EVALUABLE for every unit, never an evaluated result.
 */
export function evaluateP2CrossWaveCell(registryHandles, chartHandle, palaceId, starId, {calendarCertainty, expectedRevision} = {}) {
    if (!validCell(palaceId, starId)) fail('P2_INVALID_CELL');
    const run = evaluateFull(registryHandles, chartHandle, expectedRevision);
    return freeze(projectCell(run, registryHandles, runHead(run), palaceId, starId, calendarCertainty));
}

/** Many cells (max 168, no duplicates) from ONE full evaluation. Each entry is identical to evaluateP2CrossWaveCell for that cell. */
export function evaluateP2CrossWaveCells(registryHandles, chartHandle, cells, {calendarCertainty, expectedRevision, capability, unitIds, peerClosure = 'component', p2NegSettleOnly = false} = {}) {
    if (!Array.isArray(cells) || cells.length > CROSS_WAVE_CELL_LIMIT) fail('P2_INVALID_CELL');
    if (peerClosure !== 'component' && peerClosure !== 'direct') fail('P2_INVALID_PEER_CLOSURE');
    const seen = new Set();
    for (const c of cells) {
        if (!c || typeof c !== 'object' || !validCell(c.palaceId, c.starId ?? null) || (c.starId === undefined)) fail('P2_INVALID_CELL');
        const key = `${c.palaceId}|${c.starId}`;
        if (seen.has(key)) fail('P2_INVALID_CELL');
        seen.add(key);
    }
    let targetUnitIds = null;
    if (unitIds !== undefined) {
        if (!Array.isArray(unitIds) || unitIds.length === 0 || unitIds.length > CROSS_WAVE_LIMITS.units) fail('P2_INVALID_UNIT_FILTER');
        const seenUnits = new Set();
        for (let i = 0; i < unitIds.length; i += 1) {
            const id = unitIds[i];
            if (typeof id !== 'string' || id.trim().length === 0 || id.trim() !== id || seenUnits.has(id)) fail('P2_INVALID_UNIT_FILTER');
            seenUnits.add(id);
        }
        targetUnitIds = seenUnits;
    }
    // `capability` (optional): an owner domain-contract capability; undefined keeps the default evaluation byte for byte.
    const run = evaluateFull(registryHandles, chartHandle, expectedRevision, capability === undefined ? null : {capability, calendarCertainty, p2NegSettleOnly: p2NegSettleOnly === true}, cells, targetUnitIds, peerClosure), head = runHead(run);
    const projected = cells.map(c => projectCell(run, registryHandles, head, c.palaceId, c.starId, calendarCertainty));
    return freeze({schemaVersion: CROSS_WAVE_CELLS_SCHEMA, valid: run.valid, errors: run.errors, state: run.valid && calendarCertainty === 'COMPUTED' ? 'evaluated' : 'not_evaluable',
        ...head, cells: projected, method: 'NONE', publication: 'WITHHELD'});
}
const byRegistry = (plan, id) => plan.units.find(u => u.unitId === id)?.registryIds ?? [];

/**
 * Proof obligation as an executable check: every registry evaluated ALONE (the existing path) must give, for each of its units, the same
 * full applicability outcome (digest over result, peers, traces and errors) as the cross-registry evaluation. A difference means a
 * relation crosses registries and the per-registry result had to treat a real peer as a missing encoding.
 */
export function verifyCrossWavePartitionIndependence(registryHandles, chartHandle) {
    const run = evaluateFull(registryHandles, chartHandle);
    if (!run.valid) return freeze({valid: false, equal: false, errors: run.errors, differences: []});
    const differences = [];
    let compared = 0;
    for (const [index, registry] of run.registries.entries()) {
        const alone = evaluateV3Batch(registry.handles, chartHandle);
        if (!alone.valid) return freeze({valid: false, equal: false, errors: alone.errors, differences});
        for (const row of alone.results) {
            compared++;
            const unified = run.results.get(row.unitId);
            if (reviewedDigest(row) !== reviewedDigest(unified)) differences.push({unitId: row.unitId, registryId: registry.registryId, registryIndex: index, registryResult: row.result, crossWaveResult: unified.result, outcomeChanged: row.result !== unified.result});
        }
    }
    return freeze({valid: true, equal: differences.length === 0, outcomeEqual: !differences.some(d => d.outcomeChanged), errors: [], compared, differences, stats: run.plan.stats});
}
