// Existing authenticated loopback preview only (dedicated synthesis worker). No new listener, route, formula or interpretation.
// Wraps the private M6 released-unit synthesis (b3.private-released-synthesis/1, docs/engineering/M6_RELEASED_SYNTHESIS.md)
// in a preview envelope. The request carries the same committed { input, chartDigest, profile } as every other preview kind;
// the digest must match a fresh local cast, so a response is bound to the chart the browser committed.
import { isDeepStrictEqual } from 'node:util';
import { snapshotData } from '../../plainSnapshot.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from './evaluate.js';
import { buildReleasedSynthesis } from '../../../../interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../../../../routes/contextualRoutes.js';
import { validateChartInput } from '../../../../engine/chartInput.js';

export const RELEASED_SYNTHESIS_PREVIEW_VERSION = 'v3-released-synthesis-preview/1';
/** Transport caps a worker value at 256 KiB; keep headroom (a typical DTO is about 56 KB). */
export const RELEASED_SYNTHESIS_PREVIEW_LIMIT = 224 * 1024;
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const id = v => typeof v === 'string' && /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(v);

/** selection: { kind: 'released-synthesis', chartId }. Returns a promise of the preview envelope; throws on any mismatch. */
/** `build` and `runtimeCast` are test seams; the defaults are the server's own synthesis and the V3 runtime's cast. */
export async function createReleasedSynthesisPreview(raw, build = buildReleasedSynthesis, runtimeCast = normalizedChartCastOf) {
    const snap = snapshotData(raw, { nodes: 64, depth: 4, keys: 12, string: 256 });
    if (!snap.ok || !exact(snap.value, ['chartDigest', 'input', 'profile', 'selection'])) throw Error('INVALID_RELEASED_SYNTHESIS_REQUEST');
    const request = snap.value, selection = request.selection;
    if (!exact(selection, ['kind', 'chartId']) || selection.kind !== 'released-synthesis' || !id(selection.chartId)) throw Error('INVALID_RELEASED_SYNTHESIS_SELECTION');
    if (!isDeepStrictEqual(request.profile, LOCAL_PROFILE) || typeof request.chartDigest !== 'string' || !/^[a-f0-9]{64}$/.test(request.chartDigest)
        || !exact(request.input, ['day', 'gender', 'hour', 'month', 'year'])) throw Error('RELEASED_SYNTHESIS_IDENTITY_OR_PROFILE_MISMATCH');
    const chart = castLocalChart(request.input).normalizedChart;
    if (chartDigest(chart) !== request.chartDigest || chart.schoolId !== request.profile.schoolId) throw Error('RELEASED_SYNTHESIS_CHART_MISMATCH');
    const parsed = validateChartInput(request.input);
    if (!parsed.ok) throw Error('RELEASED_SYNTHESIS_INVALID_INPUT');
    const { day, month, year, hour, gender } = parsed.value;
    // buildReleasedSynthesis recasts through normalizedChartCastOf (the V3 runtime's own cast). Both casts must give the
    // committed digest, so the synthesis is about exactly the chart the browser committed; any divergence fails closed.
    const runtimeChart = runtimeCast({ name: '', day, month, year, hour, gender })?.chart;
    if (!runtimeChart?.ok || chartDigest(runtimeChart) !== request.chartDigest) throw Error('RELEASED_SYNTHESIS_CAST_DIVERGENCE');
    // The synthesis reads only runtime-authorized records; it retains no birth input or name.
    const synthesis = await build({ day, month, year, hour, gender });
    // `natal.revision` echoes the committed digest (as the temporal preview does) so the browser can bind the response.
    const dto = { schemaVersion: RELEASED_SYNTHESIS_PREVIEW_VERSION, selection: { ...selection }, state: 'ready',
        natal: { chartId: `natal:${request.chartDigest}`, revision: request.chartDigest }, synthesis };
    if (Buffer.byteLength(JSON.stringify(dto)) > RELEASED_SYNTHESIS_PREVIEW_LIMIT) throw Error('RELEASED_SYNTHESIS_RESPONSE_LIMIT');
    return dto;
}
