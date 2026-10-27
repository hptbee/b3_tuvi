// Existing authenticated loopback worker only. No new listener, route, formula or interpretation.
import { snapshotData } from '../../plainSnapshot.js';
import { prepareTemporalNatal, buildTemporalContext, validateTemporalContext, temporalPreviewProfiles } from '../temporalContext.js';
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);
export function createTemporalPreview(raw) {
    const snap = snapshotData(raw, { nodes: 256, depth: 8, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['chartDigest', 'input', 'profile', 'selection'])) throw Error('INVALID_TEMPORAL_PREVIEW_REQUEST');
    const request = snap.value, selection = request.selection;
    if (!exact(selection, ['kind', 'chartId', 'requestId', 'period']) || selection.kind !== 'temporal'
        || !id(selection.chartId) || !id(selection.requestId)) throw Error('INVALID_TEMPORAL_PREVIEW_SELECTION');
    const period = selection.period;
    if (!temporalPreviewProfiles().some(p => period && p.periodKind === period.periodKind
        && p.sourceProfileId === period.sourceProfileId && p.calculationProfileId === period.calculationProfileId)) throw Error('UNSUPPORTED_TEMPORAL_PREVIEW_PROFILE');
    const prepared = prepareTemporalNatal({ input: request.input, chartDigest: request.chartDigest, profile: request.profile });
    if (!prepared.valid) throw Error('TEMPORAL_PREVIEW_CHART_MISMATCH');
    const context = buildTemporalContext(prepared.handle, period);
    if (!validateTemporalContext(context, prepared.handle, period).valid) throw Error('TEMPORAL_PREVIEW_CONTEXT_MISMATCH');
    const dto = { schemaVersion: 'v3-temporal-preview/1', selection, state: 'ready', context };
    if (Buffer.byteLength(JSON.stringify(dto)) > 32 * 1024) throw Error('TEMPORAL_PREVIEW_RESPONSE_LIMIT');
    return dto;
}
