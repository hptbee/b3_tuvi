// Offline engineering acceptance report. Research expectations are compared, never used to compute a result.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadMigrationInputs, buildMigration } from './migration.js';
import { compileMigrationUnit } from './contextualMigration.js';
import { prepareV3Unit, prepareV3Chart, evaluateV3Applicability } from './applicability.js';
import { convertB3 } from '../../../calendar/b3Calendar.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';

export const REFERENCE_INPUT = Object.freeze({ name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 });
const count = rows => rows.reduce((out, row) => { out[row.result] = (out[row.result] ?? 0) + 1; return out; }, {});
export function castApplicabilityChart(input = REFERENCE_INPUT) {
    const conversion = convertB3(input);
    if (!conversion.ok) throw Error('CALENDAR_INPUT_INVALID');
    const l = conversion.lunar;
    const chart = normalizeChart({ input: { ...input, name: '' }, lunarInfo: l,
        tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    return prepareV3Chart(chart, { engineVersion: 'b3-normalized-natal-v1', schoolId: chart.schoolId, calendarConvention: 'b3-vietnamese-utc7/v1',
        brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE', chuMenhBy: 'yearChi', hourBranch: hourBranchIndex(input.hour) });
}
export function loadApplicabilityCorpus(root) {
    const inputs = loadMigrationInputs(root), d = inputs.documents;
    const migration = buildMigration(inputs, { compileUnit: compileMigrationUnit });
    const entries = migration.units.map(unit => {
        const row = d.register.rows.find(r => r.unit === unit.unitId);
        const registry = { sources: [...new Map(unit.binding.sources.map(s => [`${s.sourceId}|${s.editionId}`, { sourceId: s.sourceId, editionId: s.editionId, witnessFamily: s.witnessFamily }])).values()],
            schools: [unit.binding.school], reviewedPacket: { nodeOrigins: { units: d.nodeOrigins.units.filter(u => u.unit === unit.unitId) },
                conventions: d.conventions, relations: d.relations, specs: { sources: d.specs.sources }, migrationRegister: { rows: [row] } } };
        const prepared = prepareV3Unit(unit, registry);
        if (!prepared.valid) throw Error(`PREPARE_FAILED:${unit.unitId}:${JSON.stringify(prepared.errors)}`);
        return { id: unit.unitId, handle: prepared.handle, row, unit, source: d.specs.candidates.find(c => c.id === unit.unitId) };
    });
    return { inputs, entries };
}
export function buildApplicabilityReport(root) {
    const { inputs, entries } = loadApplicabilityCorpus(root), chart = castApplicabilityChart();
    if (!chart.valid) throw Error(`CHART_PREPARE_FAILED:${JSON.stringify(chart.errors)}`);
    const d = inputs.documents;
    const rows = entries.map(entry => {
        const actual = evaluateV3Applicability(entry.handle, chart.handle), expected = d.ref001.allResults.find(r => r.unit === entry.id);
        const expectedResult = expected.baseline === 'MATCH' ? expected.decisiveConventions.length ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES'
            : ({ NO_MATCH: 'DOES_NOT_APPLY', EXCLUDED: 'EXCLUDED', UNRESOLVED: 'UNRESOLVED' })[expected.baseline];
        const same = actual.result === expectedResult && JSON.stringify(actual.conventions) === JSON.stringify([...expected.decisiveConventions].sort());
        return { unitId: entry.id, result: actual.result, conventions: actual.conventions, nonDecisiveConventions: actual.nonDecisiveConventions,
            unresolved: actual.unresolved.length, maskedUnresolved: actual.maskedUnresolved.length,
            uncomputableAlternatives: actual.uncomputableAlternatives.map(a => ({ convention: a.convention, alternative: a.alternative, side: a.side, path: a.path, reasonCode: a.reasonCode })),
            expected: { result: expectedResult, conventions: expected.decisiveConventions }, matchesP1: same,
            difference: same ? null : actual.result === 'NOT_EVALUABLE' ? 'MIGRATION_BLOCKER_PRESERVED' : 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE',
            errors: actual.errors };
    });
    const p2Text = readFileSync(resolve(root, 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'), 'utf8').replace(/\r\n/g, '\n');
    const p2 = JSON.parse(p2Text), verification = JSON.parse(readFileSync(resolve(root, 'docs/knowledge/research/v3-p2-ref001-star-specs/ref001-verification.json'), 'utf8'));
    if (createHash('sha256').update(p2Text).digest('hex') !== verification.summary.specsSha256 || verification.rows.length !== p2.units.length) throw Error('P2_VERIFICATION_BINDING_MISMATCH');
    const p2Rows = p2.units.map(unit => {
        const actual = rows.find(r => r.unitId === unit.unitId);
        const verified = verification.rows.find(v => v.unitId === unit.unitId);
        if (!verified || JSON.stringify(verified.expected) !== JSON.stringify(unit.expected)) throw Error(`P2_VERIFICATION_EXPECTATION_MISMATCH:${unit.unitId}`);
        const decisiveMatch = actual && JSON.stringify(actual.conventions) === JSON.stringify([...unit.expected.decisive].sort());
        return { unitId: unit.unitId, result: actual?.result ?? 'NOT_EVALUABLE', researchExpected: unit.expected.result, conventions: actual?.conventions ?? [],
            researchDecisive: unit.expected.decisive, encodeStatus: unit.encodeStatus ?? 'SPECS',
            difference: !actual ? 'P2_ENCODING_PENDING_SPRINT_C' : actual.result === unit.expected.result && decisiveMatch ? null
                : actual.result === 'NOT_EVALUABLE' ? 'MIGRATION_BLOCKER_PRESERVED' : unit.expected.result === 'CONTESTED' ? 'RULE_E_PENDING_SPRINT_B' : 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE' };
    });
    return { schema: 'b3.v3-applicability-report/1', baseline: '92168389fa22218b4f1dfbac1fbe1e5ecec287bf', phase: 'H-P1-4_INTRINSIC_PRE_PEER',
        publication: 'INTERNAL_ONLY_WITHHELD', chartRef: evaluateV3Applicability(entries[0].handle, chart.handle).chartRef,
        counts: count(rows), p1: { total: rows.length, matches: rows.filter(r => r.matchesP1).length, differences: rows.filter(r => !r.matchesP1).length },
        rows, p2: { total: p2Rows.length, counts: count(p2Rows), rows: p2Rows,
            verification: { hashBoundToSpecs: true, researchSummary: verification.summary },
            witnesses: { total: p2.counts.witnesses, byKind: p2.counts.witnessesByKind, status: 'RETAINED_IN_FROZEN_PACKET_NOT_EXECUTED_BEFORE_P2_ENCODING', realChartFixtures: p2.realChartFixtures } },
        limitations: ['Rule E peer resolution belongs to Sprint B.', 'P2 authored/claim encodings and predicates belong to Sprint C.',
            'No brightness profile approval, public route or release grant.', 'Legacy/P2 expectations are research comparisons, not independent source authentication.'] };
}
