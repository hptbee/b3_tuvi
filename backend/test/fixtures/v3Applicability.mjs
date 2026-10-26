// Engine-derived charts and reviewed corpus adapter; never an independent chart oracle.
import { fileURLToPath } from 'node:url';
import { loadMigrationInputs } from '../../src/knowledge/semantics/interpretationV3/migration.js';
import { compileMigrationUnit } from '../../src/knowledge/semantics/interpretationV3/contextualMigration.js';
import { prepareV3Unit, prepareV3Chart } from '../../src/knowledge/semantics/interpretationV3/applicability.js';
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
export const inputs = loadMigrationInputs(fileURLToPath(new URL('../../../', import.meta.url)));
export const REF001 = Object.freeze({ name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 });
export function cast(input = REF001) {
    const l = convertB3(input).lunar;
    return normalizeChart({ input, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
}
export const refFor = chart => ({ engineVersion: 'b3-normalized-natal-v1', schoolId: chart.schoolId, calendarConvention: 'b3-vietnamese-utc7/v1',
    brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE', chuMenhBy: 'yearChi', hourBranch: hourBranchIndex(chart.input.hour ?? 12) });
export const chartContext = (chart = cast()) => prepareV3Chart(chart, refFor(chart));
export function rawUnit(id) {
    const d = inputs.documents, row = d.register.rows.find(r => r.unit === id), source = d.specs.candidates.find(r => r.id === id);
    const { unit } = compileMigrationUnit(row, source, inputs);
    const registry = { sources: [...new Map(unit.binding.sources.map(s => [`${s.sourceId}|${s.editionId}`, { sourceId: s.sourceId, editionId: s.editionId, witnessFamily: s.witnessFamily }])).values()],
        schools: [unit.binding.school], reviewedPacket: { nodeOrigins: { units: d.nodeOrigins.units.filter(r => r.unit === id) }, conventions: d.conventions,
            relations: d.relations, specs: { sources: d.specs.sources }, migrationRegister: { rows: [row] } } };
    return { unit, registry };
}
const cache = new Map();
export function prepared(id) {
    if (!cache.has(id)) { const { unit, registry } = rawUnit(id); cache.set(id, prepareV3Unit(unit, registry)); }
    return cache.get(id);
}
