// Private engineering corpus. No public-server import or publication consumer.
import { loadApplicabilityCorpus } from './applicabilityReport.js';
import { loadP2EncodingInputs, compileP2Placement } from './p2Encoding.js';
import { prepareV3P2Unit } from './p2Preparation.js';

const unknownOperand = node => !!node && (['unresolved', 'brightness', 'tu_hoa'].includes(node.op) || node.items?.some(unknownOperand) || unknownOperand(node.item));
export function loadP2ExecutionCorpus(root) {
    const legacy = loadApplicabilityCorpus(root), { packet, ...context } = loadP2EncodingInputs(root);
    const entries = legacy.entries.map(e => ({ ...e, disposition: e.unit.provenance.migration.blockers.length ? 'BLOCKED_MIGRATION'
        : unknownOperand(e.unit.condition) || unknownOperand(e.unit.exclusion) ? 'EXECUTABLE_WITH_UNRESOLVED_OPERANDS' : 'EXECUTABLE' }));
    const authored = [];
    for (const raw of packet.units.filter(r => r.source !== 'SPECS')) {
        const source = { ...context, raw }, compiled = compileP2Placement(source);
        if (!compiled.valid) { authored.push({ id: raw.unitId, raw, disposition: raw.starId ? 'BLOCKED_SOURCE' : 'BLOCKED_DOMAIN', errors: compiled.errors, handle: null }); continue; }
        const prepared = prepareV3P2Unit(compiled.unit, source, legacy.inputs.documents.relations);
        if (!prepared.valid) throw Error(`P2_PREPARATION_FAILED:${raw.unitId}:${JSON.stringify(prepared.errors)}`);
        const unknown = raw.nodes.some(n => ['unresolved', 'brightness', 'tu_hoa'].includes(n.op)) || compiled.dependencies.length > 0;
        const row = { id: raw.unitId, raw, unit: compiled.unit, handle: prepared.handle,
            disposition: unknown ? 'EXECUTABLE_WITH_UNRESOLVED_OPERANDS' : 'EXECUTABLE', errors: [] };
        authored.push(row); entries.push(row);
    }
    return { packet, entries, authored, legacy };
}
