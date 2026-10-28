import { snapshotData } from '../../plainSnapshot.js';
import { prepareTemporalNatal } from '../temporalContext.js';
import { buildTemporalClauseReadiness } from '../temporalClauseReadiness.js';
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);
export function createTemporalReadiness(raw) {
    const snap = snapshotData(raw, { nodes: 256, depth: 8, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['chartDigest', 'input', 'profile', 'selection'])) throw Error('INVALID_REQUEST');
    const r = snap.value, s = r.selection;
    if (!(exact(s, ['kind', 'chartId', 'requestId', 'candidateId', 'period']) || (s?.candidateId === 'P7-T05' && exact(s, ['kind', 'chartId', 'requestId', 'candidateId', 'period', 'selectedBranch']))) || s.kind !== 'temporal-readiness'
        || !id(s.chartId) || !id(s.requestId) || !['P7-T01', 'P7-T05'].includes(s.candidateId)) throw Error('INVALID_SELECTION');
    const natal = prepareTemporalNatal({ input: r.input, chartDigest: r.chartDigest, profile: r.profile });
    if (!natal.valid) throw Error('INVALID_CHART');
    const result = buildTemporalClauseReadiness(natal.handle, s.period, s.candidateId, s.selectedBranch ?? null);
    const dto = { schemaVersion: 'v3-temporal-readiness/1', candidateId: s.candidateId, selection: s, identity: result.identity,
        sourceReadiness: result.sourceReadiness, contractReadiness: result.contractReadiness, calculationReadiness: result.calculationReadiness,
        predicateReadiness: result.predicateReadiness, executionReadiness: result.executionReadiness, publicationReadiness: result.publicationReadiness,
        reasons: result.reasons, interpretation: null, interpretationStatus: 'UNAVAILABLE', publicRelease: 'WITHHELD', method: 'NONE' };
    if (result.proposedAnnual) dto.proposedAnnual = result.proposedAnnual;
    if (Buffer.byteLength(JSON.stringify(dto)) > 32 * 1024) throw Error('RESPONSE_LIMIT');
    return dto;
}
