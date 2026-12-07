// Private engineering corpus. No public-server import or publication consumer.
import { loadApplicabilityCorpus } from './applicabilityReport.js';
import { loadP2EncodingInputs, compileP2Placement, snapshotP2Data } from './p2Encoding.js';
import { prepareV3P2Unit } from './p2Preparation.js';
import { evaluateV3Batch } from './applicability.js';
import { getStarById } from '../../../engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';

// Only the pinned loader can register a corpus. A future source family needs its
// own reviewed adapter; a caller-supplied packet is not a registration.
const registries = new WeakMap();
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };

const unknownOperand = node => !!node && (['unresolved', 'brightness', 'tu_hoa'].includes(node.op) || node.items?.some(unknownOperand) || unknownOperand(node.item));
export function loadP2ExecutionCorpus(root) {
    const legacy = loadApplicabilityCorpus(root), { packet, ...context } = loadP2EncodingInputs(root);
    const entries = legacy.entries.map(e => ({ ...e, disposition: e.unit.provenance.migration.blockers.length ? 'BLOCKED_MIGRATION'
        : unknownOperand(e.unit.condition) || unknownOperand(e.unit.exclusion) ? 'EXECUTABLE_WITH_UNRESOLVED_OPERANDS' : 'EXECUTABLE' }));
    const authored = [];
    const relations = freeze(legacy.inputs.documents.relations);
    for (const raw of packet.units.filter(r => r.source !== 'SPECS')) {
        const source = { ...context, raw }, compiled = compileP2Placement(source);
        if (!compiled.valid) { authored.push({ id: raw.unitId, raw, disposition: raw.starId ? 'BLOCKED_SOURCE' : 'BLOCKED_DOMAIN', errors: compiled.errors, handle: null }); continue; }
        const prepared = prepareV3P2Unit(compiled.unit, source, relations);
        if (!prepared.valid) throw Error(`P2_PREPARATION_FAILED:${raw.unitId}:${JSON.stringify(prepared.errors)}`);
        const unknown = raw.nodes.some(n => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op)) || compiled.dependencies.length > 0;
        const row = { id: raw.unitId, raw, unit: compiled.unit, handle: prepared.handle,
            disposition: unknown ? 'EXECUTABLE_WITH_UNRESOLVED_OPERANDS' : 'EXECUTABLE', errors: [] };
        authored.push(row); entries.push(row);
    }
    const corpus = { packet, entries, authored, legacy };
    const units = freeze(snapshotP2Data(packet.units));
    const ids = new Set(units.map(u => u.unitId));
    if (ids.size !== units.length || authored.some(e => !ids.has(e.id)) || new Set(entries.map(e => e.id)).size !== entries.length)
        throw Error('P2_UNIT_REGISTRY_MISMATCH');
    const dispositions = freeze(snapshotP2Data([...entries, ...authored.filter(e => !e.handle)].map(e => ({ id:e.id, disposition:e.disposition, errors:e.errors ?? [] }))));
    if (units.some(unit => dispositions.filter(e => e.id === unit.unitId).length !== 1)) throw Error('P2_UNIT_DISPOSITION_MISMATCH');
    registries.set(corpus, { units, handles: entries.map(e => e.handle), dispositions });
    return freeze(corpus);
}

/** Source identities, including blocked and palace-level units, in packet order. */
export function selectP2Units(corpus, palaceId, starId) {
    const registry = registries.get(corpus);
    if (!registry) throw Error('P2_UNREGISTERED_CORPUS');
    if (!PALACE_FUNCTION_ORDER.includes(palaceId) || (starId !== null && (typeof starId !== 'string' || !getStarById(starId)))) throw Error('P2_INVALID_CELL');
    return registry.units.filter(u => u.palace === palaceId && u.starId === starId);
}

export function registeredP2Units(corpus) {
    const registry = registries.get(corpus);
    if (!registry) throw Error('P2_UNREGISTERED_CORPUS');
    return registry.units;
}

/** Evaluate the complete registered batch so cross-unit peer effects remain intact. */
export function evaluateP2Corpus(corpus, chartHandle) {
    const registry = registries.get(corpus);
    if (!registry) throw Error('P2_UNREGISTERED_CORPUS');
    return evaluateV3Batch(registry.handles, chartHandle);
}

/** A cell projection keeps blocked units explicit and never promotes them to applies. */
export function evaluateP2Cell(corpus, chartHandle, palaceId, starId) {
    const selected = selectP2Units(corpus, palaceId, starId), registry = registries.get(corpus);
    const batch = evaluateP2Corpus(corpus, chartHandle);
    if (!batch.valid) return batch;
    const results = new Map(batch.results.map(r => [r.unitId,r]));
    return freeze({ schemaVersion:'b3.p2-cell-evidence/1', method:'NONE', publication:'WITHHELD', valid:true, errors:[], units:selected.map(unit => {
        const disposition=registry.dispositions.find(e=>e.id===unit.unitId);
        return { unit, disposition:disposition.disposition,
            applicability:results.get(unit.unitId) ?? {unitId:unit.unitId,result:'NOT_EVALUABLE',errors:disposition.errors.length ? disposition.errors : [{code:'MISSING_ENCODING'}]} };
    }) });
}
