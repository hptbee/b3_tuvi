// Existing authenticated loopback preview only, served by the dedicated synthesis worker (it already holds the warm V3
// release runtime). No new listener, route, formula or interpretation.
import { snapshotData } from '../../plainSnapshot.js';
import { getCachedPublishedDomainAuthority } from '../../domainContracts/publishedAuthority.js';
import { createReleasedSynthesisPreview } from './releasedSynthesis.js';
import { buildReleasedSynthesis } from '../../../../interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../../../../routes/contextualRoutes.js';
import { prepareTemporalEvaluationNatal, buildTemporalEvaluation, validateTemporalEvaluation } from '../temporalEvaluation.js';
import { joinTemporalNatalOverlay } from '../temporalNatalOverlay.js';

export const warmTemporalNatalOverlayAuthority = getCachedPublishedDomainAuthority;

export const TEMPORAL_NATAL_OVERLAY_KIND = 'temporal-natal-overlay';
export const TEMPORAL_NATAL_OVERLAY_PREVIEW_VERSION = 'v3-temporal-natal-overlay-preview/1';
/** Transport caps a worker value at 256 KiB; citations carry identities only, so 128 KiB leaves wide headroom. */
export const TEMPORAL_NATAL_OVERLAY_PREVIEW_LIMIT = 128 * 1024;
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);

/** Refused, never truncated. */
export function boundedTemporalNatalOverlayDto(dto) {
    let bytes;
    try { bytes = Buffer.byteLength(JSON.stringify(dto)); } catch { throw Error('TEMPORAL_NATAL_OVERLAY_RESPONSE_LIMIT'); }
    if (!Number.isInteger(bytes) || bytes > TEMPORAL_NATAL_OVERLAY_PREVIEW_LIMIT) throw Error('TEMPORAL_NATAL_OVERLAY_RESPONSE_LIMIT');
    return dto;
}

/**
 * selection: { kind: 'temporal-natal-overlay', chartId, requestId, evaluation: b3.temporal-evaluation-request/1 }.
 * `build` and `runtimeCast` are the same test seams as the released-synthesis preview.
 */
export async function createTemporalNatalOverlayPreview(raw, build = buildReleasedSynthesis, runtimeCast = normalizedChartCastOf, options = {}) {
    const snap = snapshotData(raw, { nodes: 256, depth: 8, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['chartDigest', 'input', 'profile', 'selection'])) throw Error('INVALID_TEMPORAL_NATAL_OVERLAY_REQUEST');
    const request = snap.value, selection = request.selection;
    if (!exact(selection, ['kind', 'chartId', 'requestId', 'evaluation']) || selection.kind !== TEMPORAL_NATAL_OVERLAY_KIND
        || !id(selection.chartId) || !id(selection.requestId)) throw Error('INVALID_TEMPORAL_NATAL_OVERLAY_SELECTION');
    // Chart binding, cast-divergence check and the runtime-served synthesis all come from the existing preview path.
    const synthesisDto = await createReleasedSynthesisPreview({ input: request.input, chartDigest: request.chartDigest, profile: request.profile,
        selection: { kind: 'released-synthesis', chartId: selection.chartId } }, build, runtimeCast);
    const prepared = prepareTemporalEvaluationNatal({ input: request.input, chartDigest: request.chartDigest, profile: request.profile });
    if (!prepared.valid) throw Error('TEMPORAL_NATAL_OVERLAY_CHART_MISMATCH');
    const authority = options && typeof options === 'object' && Object.hasOwn(options, 'authority')
        ? options.authority
        : getCachedPublishedDomainAuthority();
    const evaluation = buildTemporalEvaluation(prepared.handle, selection.evaluation, { authority });
    if (!validateTemporalEvaluation(evaluation, prepared.handle, selection.evaluation, { authority }).valid) throw Error('TEMPORAL_NATAL_OVERLAY_EVALUATION_MISMATCH');
    const overlay = joinTemporalNatalOverlay(evaluation, synthesisDto.synthesis, request.chartDigest);
    return boundedTemporalNatalOverlayDto({ schemaVersion: TEMPORAL_NATAL_OVERLAY_PREVIEW_VERSION, selection, state: 'ready',
        natal: { chartId: `natal:${request.chartDigest}`, revision: request.chartDigest }, overlay });
}
