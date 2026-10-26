// Offline acceptance only. Frozen expected values are read after computation, never supplied to execution.
import { loadP2ExecutionCorpus } from './p2Corpus.js';
import { evaluateV3Batch, prepareV3Chart } from './applicability.js';
import { castChart, mutate, factProblems } from '../../../../../docs/knowledge/research/v3-p2-ref001-star-specs/tools/verify-lib.mjs';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
const counts = (rows, field) => rows.reduce((o, r) => { o[r[field]] = (o[r[field]] ?? 0) + 1; return o; }, {});
export function prepareP2Chart(chart) {
    return prepareV3Chart(chart, { engineVersion: 'b3-normalized-natal-v1', schoolId: chart.schoolId,
        calendarConvention: 'b3-vietnamese-utc7/v1', brightnessProfile: null, tuHoaTable: 'RUNTIME_ENGINE',
        chuMenhBy: 'yearChi', hourBranch: hourBranchIndex(chart.input.hour) });
}
export function buildP2ExecutionReport(root) {
    const corpus = loadP2ExecutionCorpus(root), chart = castChart(corpus.packet.chart.input);
    const execute = chart => {
        const prepared = prepareP2Chart(chart);
        if (!prepared.valid) throw Error('CHART_PREPARATION_FAILED');
        const batch = evaluateV3Batch(corpus.entries.map(e => e.handle), prepared.handle);
        if (!batch.valid) throw Error('BATCH_FAILED');
        return new Map(batch.results.map(r => [r.unitId, r]));
    };
    const base = execute(chart);
    const rows = corpus.packet.units.map(raw => {
        const entry = corpus.authored.find(e => e.id === raw.unitId), actual = base.get(raw.unitId);
        const blocked = entry?.errors ?? actual?.errors ?? [];
        const disposition = entry?.disposition ?? corpus.entries.find(e => e.id === raw.unitId).disposition;
        const same = actual?.result === raw.expected.result && JSON.stringify(actual.conventions) === JSON.stringify([...raw.expected.decisive].sort());
        return { unitId: raw.unitId, disposition, result: actual?.result ?? 'NOT_EVALUABLE',
            conventions: actual?.conventions ?? [], researchExpected: raw.expected, parity: same,
            difference: same ? null : !actual ? disposition : actual.result === 'NOT_EVALUABLE' ? 'MIGRATION_BLOCKER_PRESERVED'
                : [...actual.unresolved, ...actual.maskedUnresolved].some(n => n.dependency) ? 'C001_TRANSFORMED_OPERAND_GUARD' : 'INVESTIGATE',
            errors: blocked, dependencyPaths: [...(actual?.unresolved ?? []), ...(actual?.maskedUnresolved ?? [])].filter(n => n.dependency).map(n => ({ side: n.side, path: n.path, blocker: n.blocker })),
            witnesses: (raw.witnesses ?? []).map(w => {
                const kind = w.kind ?? 'SYNTHETIC_MUTATION', witnessChart = kind === 'ENGINE_CAST' ? castChart(w.cast) : mutate(chart, w.mutation);
                const problems = kind === 'ENGINE_CAST' ? factProblems(witnessChart, w.requiredFacts) : [];
                const result = entry?.handle === null ? null : execute(witnessChart).get(raw.unitId);
                const parity = !problems.length && result?.result === w.expected && (!w.decisive || JSON.stringify(result.conventions) === JSON.stringify([...w.decisive].sort()));
                return { id: w.id, kind, disposition, expected: w.expected, expectedDecisive: w.decisive ?? null, result: result?.result ?? 'NOT_EVALUABLE',
                    conventions: result?.conventions ?? [], parity, factProblems: problems,
                    difference: parity ? null : !result ? disposition : [...result.unresolved, ...result.maskedUnresolved].some(n => n.dependency)
                        ? 'C001_TRANSFORMED_OPERAND_GUARD' : 'INVESTIGATE' };
            }) };
    });
    const witnesses = rows.flatMap(r => r.witnesses.map(w => ({ unitId: r.unitId, ...w })));
    return { schema: 'b3.p2-execution-acceptance/1', publication: 'INTERNAL_ONLY_WITHHELD', rows: rows.map(({ witnesses: _witnesses, ...row }) => row),
        dispositions: counts(rows, 'disposition'), statuses: counts(rows, 'result'), parity: counts(rows, 'parity'),
        witnesses: { total: witnesses.length, byKind: counts(witnesses, 'kind'), parity: counts(witnesses, 'parity'), rows: witnesses } };
}
