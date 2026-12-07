// Existing authenticated loopback worker only. No new listener, route, formula or interpretation.
import { snapshotData } from '../../plainSnapshot.js';
import { getCachedPublishedDomainAuthority } from '../../domainContracts/publishedAuthority.js';
import { prepareTemporalEvaluationNatal, buildTemporalEvaluation, validateTemporalEvaluation } from '../temporalEvaluation.js';
export const warmTemporalEvaluationAuthority = getCachedPublishedDomainAuthority;
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);
export const TEMPORAL_EVALUATION_PREVIEW_VERSION = 'v3-temporal-evaluation-preview/1';
export const TEMPORAL_EVALUATION_PREVIEW_LIMIT = 64 * 1024;

/**
 * selection: { kind: 'temporal-evaluation', chartId, requestId, evaluation: b3.temporal-evaluation-request/1 }.
 * Server-only `options.authority` seam (never read from `raw`): defaults to the pinned combined AUTHORITY_V2 capability
 * so live Scope-004 `MDC-D7/1#D7-LN1` resolves the calculation-only `LUU_THAI_TUE` pointer (0 prose).
 */
export function createTemporalEvaluationPreview(raw, options = {}) {
    const snap = snapshotData(raw, { nodes: 256, depth: 8, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['chartDigest', 'input', 'profile', 'selection'])) throw Error('INVALID_TEMPORAL_EVALUATION_PREVIEW_REQUEST');
    const request = snap.value, selection = request.selection;
    if (!exact(selection, ['kind', 'chartId', 'requestId', 'evaluation']) || selection.kind !== 'temporal-evaluation'
        || !id(selection.chartId) || !id(selection.requestId)) throw Error('INVALID_TEMPORAL_EVALUATION_PREVIEW_SELECTION');
    const prepared = prepareTemporalEvaluationNatal({ input: request.input, chartDigest: request.chartDigest, profile: request.profile });
    if (!prepared.valid) throw Error('TEMPORAL_EVALUATION_PREVIEW_CHART_MISMATCH');
    const authority = options && typeof options === 'object' && Object.hasOwn(options, 'authority')
        ? options.authority
        : getCachedPublishedDomainAuthority();
    const evaluation = buildTemporalEvaluation(prepared.handle, selection.evaluation, { authority });
    if (!validateTemporalEvaluation(evaluation, prepared.handle, selection.evaluation, { authority }).valid) throw Error('TEMPORAL_EVALUATION_PREVIEW_MISMATCH');
    return boundedTemporalEvaluationDto({ schemaVersion: TEMPORAL_EVALUATION_PREVIEW_VERSION, selection, state: 'ready', evaluation });
}

/** Response cap: an oversized or unserializable DTO is refused, never truncated. */
export function boundedTemporalEvaluationDto(dto) {
    let bytes;
    try { bytes = Buffer.byteLength(JSON.stringify(dto)); } catch { throw Error('TEMPORAL_EVALUATION_PREVIEW_RESPONSE_LIMIT'); }
    if (!Number.isInteger(bytes) || bytes > TEMPORAL_EVALUATION_PREVIEW_LIMIT) throw Error('TEMPORAL_EVALUATION_PREVIEW_RESPONSE_LIMIT');
    return dto;
}
