// Private P2-only integration. No P3/P4 research artifact, source adoption, route or publication grant.
import {types, isDeepStrictEqual} from 'node:util';
import {inspectPreparedP2Unit, inspectV3Chart, evaluateV3Batch} from './applicability.js';
import {registeredP2Units} from './p2Corpus.js';
import {reviewedDigest} from './reviewedPacket.js';
import {snapshotP2Data} from './p2Encoding.js';
import {snapshotData} from '../plainSnapshot.js';
import {PALACE_FUNCTION_ORDER} from '../../../engine/palaceCatalog.js';
import {preparedP2Archive, preparedP2Data} from './p2Preparation.js';
import {getStarById} from '../../../engine/starCatalog.js';

const registries = new WeakMap();
const freeze = value => {if (value && typeof value === 'object' && !Object.isFrozen(value)) {Object.values(value).forEach(freeze); Object.freeze(value);} return value;};
const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
const statuses = ['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED'];
const fail = code => {throw Error(code);};
// Existing registries keep 262144 nodes / 8 MiB. Only the separate Wave2 registry (209 records with
// complete archives and alternative traces) is created with the larger private ceiling below.
const DEFAULT_EVIDENCE_LIMITS = Object.freeze({nodes:262144, bytes:8<<20});
const WAVE2_EVIDENCE_LIMITS = Object.freeze({nodes:1<<20, bytes:16<<20});

// A complete private library includes definitions AND traces. The smaller P2
// encoding budget is for a source packet, not this combined evidence envelope.
// Reject rather than truncate source text. This envelope is never a public DTO.
function snapshotEvidence(value, limits = DEFAULT_EVIDENCE_LIMITS) {
    const copy = snapshotData(value, {nodes:limits.nodes, depth:48, keys:1024, string:24000});
    if (!copy.ok) fail('P2_EVIDENCE_LIMIT');
    // Count exact JSON bytes incrementally. Serializing the entire hostile input
    // before checking this cap could allocate gigabytes of repeated text.
    let bytes=0;
    // The223-record Wave1 library carries full source metadata and alternatives.
    // This private programmatic envelope is not the preview/public wire DTO.
    const add=n=>{bytes+=n;if(bytes>limits.bytes)fail('P2_EVIDENCE_LIMIT');};
    const visit=x=>{
        if (x===null || typeof x!=='object') {add(Buffer.byteLength(JSON.stringify(x),'utf8'));return;}
        const values=Object.entries(x);add(2+Math.max(0,values.length-1));
        for(const [key,child] of values){
            if(!Array.isArray(x))add(Buffer.byteLength(JSON.stringify(key),'utf8')+1);
            visit(child);
        }
    };
    visit(copy.value);
    return copy.value;
}

// Copy only dense own data properties; cloning a handle would destroy its authority.
function handles(input, inspect=inspectPreparedP2Unit) {
    if (types.isProxy(input) || !Array.isArray(input) || Object.getPrototypeOf(input) !== Array.prototype) fail('P2_INVALID_HANDLE_LIST');
    const length = Object.getOwnPropertyDescriptor(input, 'length').value;
    if (length > 512 || Reflect.ownKeys(input).length !== length + 1) fail('P2_INVALID_HANDLE_LIST');
    const out = [];
    for (let i = 0; i < length; i++) {
        const d = Object.getOwnPropertyDescriptor(input, String(i));
        if (!d?.enumerable || !Object.hasOwn(d, 'value') || !inspect(d.value)) fail('P2_UNPREPARED_UNIT');
        out.push(d.value);
    }
    return out;
}
function record(handle) {
    const data = inspectPreparedP2Unit(handle); if (!data) fail('P2_UNPREPARED_UNIT');
    const unit = data.unit;
    const hosts = unit.anchors.stars.filter(s => s.role === 'host'), palaceId = unit.anchors.palace.functionPalaceId;
    if (hosts.length !== 1 || !PALACE_FUNCTION_ORDER.includes(palaceId)) fail('P2_INVALID_ANCHOR');
    return {unitId: unit.unitId, starId: hosts[0].starId, palaceId, definition: unit, archive: data.archive??null,
        executionBlockers: data.executionBlockers, kind: 'PREPARED', handle};
}
function register(primary, context, limits = DEFAULT_EVIDENCE_LIMITS) {
    const primaryIds = new Set(), pool = new Map();
    for (const row of primary) {
        if (primaryIds.has(row.unitId)) fail('P2_DUPLICATE_UNIT_ID');
        primaryIds.add(row.unitId);
        if (row.handle) pool.set(row.unitId, row.handle);
    }
    const contextIds = new Set();
    for (const handle of context) {
        const id = inspectPreparedP2Unit(handle).unit.unitId;
        if (contextIds.has(id)) fail('P2_DUPLICATE_CONTEXT_ID');
        contextIds.add(id);
        if (pool.has(id) && pool.get(id) !== handle) fail('P2_CONFLICTING_UNIT_ID');
        pool.set(id, handle);
    }
    if (pool.size > 512) fail('P2_BATCH_LIMIT');
    const ordered = [...pool].sort(([a],[b]) => compare(a,b));
    const records = primary.map(({handle: _handle, ...row}) => row).sort((a,b) => compare(a.unitId,b.unitId));
    const missing = new Set(ordered.flatMap(([,h]) => inspectPreparedP2Unit(h).relations.flatMap(r => [r.left,r.right])).filter(id => !pool.has(id)));
    const identity = {primary: records.map(r => ({unitId:r.unitId, digest:reviewedDigest(r)})),
        context: ordered.map(([id,h]) => ({unitId:id, digest:reviewedDigest(inspectPreparedP2Unit(h))}))};
    const handle = Object.freeze({kind:'p2-integration-registry'});
    registries.set(handle, {records:freeze(records), handles:ordered.map(([,h])=>h), registryId:`p2:${reviewedDigest(identity)}`, limits,
        missingContextUnitIds:freeze([...missing].sort(compare))});
    return handle;
}

/** New source adapters provide validated opaque handles. Raw units/manifests cannot register themselves. */
export function createP2Integration(primaryHandles, contextHandles = []) {
    const primary = handles(primaryHandles), context = handles(contextHandles);
    return register(primary.map(record), context);
}

/** Existing pinned corpus adapter preserves source-blocked records instead of dropping them. */
export function createP2IntegrationFromCorpus(corpus, additionalHandles = [], additionalArchives = []) {
    const sourceUnits = registeredP2Units(corpus); // Authority check precedes every corpus property read.
    const entries = new Map(corpus.entries.map(e => [e.id,e]));
    const primary = sourceUnits.map(raw => {
        const entry = entries.get(raw.unitId);
        if (entry?.handle) {
            const row = record(entry.handle);
            if (row.starId !== raw.starId || row.palaceId !== raw.palace) fail('P2_SOURCE_ANCHOR_MISMATCH');
            return row;
        }
        const blocked = corpus.authored.find(e => e.id === raw.unitId);
        if (!blocked || blocked.handle !== null || !blocked.errors.length) fail('P2_MISSING_SOURCE_DISPOSITION');
        return {unitId:raw.unitId, starId:raw.starId, palaceId:raw.palace, definition:null,
            // Preserve source metadata and uncertainty notes. Test expectations and
            // witness/coverage fixtures never become runtime interpretation data.
            archive:snapshotP2Data(Object.fromEntries(Object.entries(raw).filter(([key])=>!['expected','witnesses','coverage'].includes(key)))),
            executionBlockers:blocked.errors.map(e=>e.code), kind:'SOURCE_BLOCKED', handle:null};
    });
    return register([...primary,...handles(additionalHandles).map(record),...handles(additionalArchives,preparedP2Archive).map(h=>({...preparedP2Archive(h),handle:null}))], handles(corpus.entries.map(e=>e.handle)));
}
/** Separate source-family registry (Wave2): validated handles plus pinned source archives; same peer batch semantics. */
export function createP2IntegrationWithArchives(primaryHandles, archiveHandles = [], contextHandles = primaryHandles) {
    // The larger evidence ceiling is reserved for Wave2-prepared units only; any other handle is refused.
    if ([...handles(primaryHandles), ...handles(contextHandles)].some(h => preparedP2Data(h)?.wave !== 2)) fail('P2_WAVE2_REGISTRY_ONLY');
    const primary = handles(primaryHandles).map(record);
    const archived = handles(archiveHandles, preparedP2Archive).map(h => ({...preparedP2Archive(h), handle:null}));
    return register([...primary, ...archived], handles(contextHandles), WAVE2_EVIDENCE_LIMITS);
}
/** Read-only member list for the cross-registry planner. Handles stay opaque; no registry can be created or widened through it. */
export function p2RegistryMembers(handle) {
    const registry = registries.get(handle); if (!registry) fail('P2_UNREGISTERED_INTEGRATION');
    return freeze({registryId: registry.registryId, handles: [...registry.handles], recordCount: registry.records.length});
}
export function p2IntegrationUnits(handle) {
    const registry = registries.get(handle); if (!registry) fail('P2_UNREGISTERED_INTEGRATION');
    return registry.records;
}

/** One full peer batch, then deterministic source/function-palace projection. No synthesis or borrowing. */
export function buildP2PalaceEvidence(handle, chartHandle) {
    const registry = registries.get(handle), context = inspectV3Chart(chartHandle);
    if (!registry || !context) fail('P2_UNPREPARED_INTEGRATION');
    const batch = registry.handles.length ? evaluateV3Batch(registry.handles, chartHandle) : {valid:true,results:[]};
    if (!batch.valid) fail('P2_BATCH_NOT_EVALUABLE');
    const results = new Map(batch.results.map(r=>[r.unitId,r]));
    const units = Object.fromEntries(registry.records.map(row => [row.unitId, {...row,
        applicability: results.get(row.unitId) ?? {unitId:row.unitId,result:'NOT_EVALUABLE',errors:row.executionBlockers.map(code=>({code}))},
        publication:'WITHHELD'}]));
    const dossiers = PALACE_FUNCTION_ORDER.map(palaceId => {
        const palace = context.chart.palaces.find(p=>p.functionId===palaceId), unitIds = registry.records.filter(r=>r.palaceId===palaceId).map(r=>r.unitId);
        return {palaceId, branchId:palace.branchId, unitIds,
            sections:statuses.map(status=>({status,unitIds:unitIds.filter(id=>units[id].applicability.result===status)})),
            vcd:{isVcd:!palace.stars.some(s=>s.category==='chinh_tinh'),borrowedUnitIds:[]},
            method:'NONE', publication:'WITHHELD'};
    });
    return freeze(snapshotEvidence({schemaVersion:'b3.p2-palace-evidence/1', registryId:registry.registryId,
        calculationRevision:context.contextId, chartRef:context.chartRef, method:'NONE', publication:'WITHHELD',
        missingContextUnitIds:registry.missingContextUnitIds, units, dossiers}, registry.limits));
}
export function validateP2PalaceEvidence(input, handle, chartHandle) {
    try {return freeze({valid:isDeepStrictEqual(snapshotEvidence(input,registries.get(handle)?.limits),buildP2PalaceEvidence(handle,chartHandle))});}
    catch {return freeze({valid:false});}
}

/** Identity-based private selection; evaluates the full peer context, never a per-chart unit list. */
export function evaluateP2IntegrationCell(handle, chartHandle, palaceId, starId) {
    if(!PALACE_FUNCTION_ORDER.includes(palaceId)||(starId!==null&&(typeof starId!=='string'||!getStarById(starId))))fail('P2_INVALID_CELL');
    const evidence=buildP2PalaceEvidence(handle,chartHandle);
    return freeze({schemaVersion:'b3.p2-cell-evidence/1',registryId:evidence.registryId,
        calculationRevision:evidence.calculationRevision,chartRef:evidence.chartRef,palaceId,starId,
        units:Object.values(evidence.units).filter(r=>r.palaceId===palaceId&&r.starId===starId),
        method:'NONE',publication:'WITHHELD'});
}
