// Deterministic offline peer acceptance report. No public or release consumer.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadApplicabilityCorpus, castApplicabilityChart } from './applicabilityReport.js';
import { evaluateV3Batch } from './applicability.js';
const count = (rows, field) => rows.reduce((o, r) => { o[r[field]] = (o[r[field]] ?? 0) + 1; return o; }, {});
export function buildPeerReport(root) {
    const { inputs, entries } = loadApplicabilityCorpus(root);
    const batch = evaluateV3Batch(entries.map(e => e.handle), castApplicabilityChart().handle);
    if (!batch.valid) throw Error(`BATCH_FAILED:${JSON.stringify(batch.errors)}`);
    const byId = new Map(batch.results.map(r => [r.unitId, r]));
    const specs = JSON.parse(readFileSync(resolve(root, 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'), 'utf8'));
    const p2 = specs.units.map(unit => {
        const actual = byId.get(unit.unitId);
        return { unitId: unit.unitId, result: actual?.result ?? 'NOT_EVALUABLE', researchExpected: unit.expected.result,
            difference: !actual ? 'P2_ENCODING_PENDING_SPRINT_C' : actual.result === 'NOT_EVALUABLE' ? 'MIGRATION_BLOCKER_PRESERVED'
                : actual.result === unit.expected.result && JSON.stringify(actual.conventions) === JSON.stringify([...unit.expected.decisive].sort()) ? null
                    : 'INVESTIGATE_ENGINEERING_OR_SOURCE_DIFFERENCE' };
    });
    return { schema: 'b3.v3-peer-report/1', phase: 'H-P1-5', publication: 'INTERNAL_ONLY_WITHHELD',
        counts: count(batch.results, 'result'), p2: { total: p2.length, counts: count(p2, 'result'), rows: p2 },
        relations: inputs.documents.relations.relations.map((r, index) => ({ relationId: r.id ?? `REL-${String(index + 1).padStart(4, '0')}`,
            left: r.left, right: r.right, relationStatus: r.status, peerEffect: r.peerEffect,
            leftResult: byId.get(r.left)?.result ?? 'MISSING_ENCODING', rightResult: byId.get(r.right)?.result ?? 'MISSING_ENCODING' })),
        cellDisputes: inputs.documents.relations.cellDisputes.map(d => d.id),
        contested: batch.results.filter(r => r.result === 'CONTESTED').map(r => ({ unitId: r.unitId, intrinsicResult: r.intrinsicResult,
            conventions: r.conventions, peers: r.peers, cellDisputes: r.cellDisputes })),
        missingPeers: [...new Set(batch.results.flatMap(r => r.peers.filter(p => p.availability !== 'EVALUATED').map(p => p.unitId)))].sort(),
        limitations: ['Results use engine-derived Reference Chart 001, not a source-verified golden chart.',
            'Missing peers remain explicit unknowns; no duplicate-provenance alias or P2-prefixed endpoint is inferred.',
            'No reviewed replacement relation exists; replacement activation needs a reviewed history contract.',
            'P2 authored/claim encoding remains Sprint C; cell-dispute records disclose evidence without asserting every cell contradicts.',
            'Research comparison does not grant public publication or authenticate sources.'] };
}
