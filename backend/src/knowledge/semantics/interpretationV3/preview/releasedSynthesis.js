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

/**
 * Strips redundant M6 synthesis/DAG fan-out subtrees (`wave5ControlledSynthesis`,
 * `unresolvedAndCountervailing`, `sections`, `tamPhuongTuChinhLinkage`, `d4Entailment`,
 * `d4TraceableSummary`, `phase4WholeChartIntelligence`) that the preview adapter never reads,
 * while preserving the exact preview contract, `synthesisDigest`, `palaces` verbatim evidence,
 * slim `evidenceIndex` for `temporalNatalOverlay`, and strict `RELEASED_SYNTHESIS_RESPONSE_LIMIT`
 * refusal if verbatim released content itself exceeds 224 KiB.
 */
export function compactPreviewSynthesis(synthesis) {
    if (!synthesis || typeof synthesis !== 'object' || synthesis.ok !== true || !Array.isArray(synthesis.palaces)) {
        return synthesis;
    }
    const palaces = synthesis.palaces.map((p) => {
        if (!p || typeof p !== 'object') return p;
        return {
            functionId: p.functionId,
            structure: p.structure,
            evidence: p.evidence,
            groups: p.groups,
            gaps: p.gaps,
            generalKnowledgeRefs: p.generalKnowledgeRefs,
            method: p.method,
            interpretation: p.interpretation,
            publication: p.publication,
        };
    });
    const wc = synthesis.wholeChart && typeof synthesis.wholeChart === 'object' ? synthesis.wholeChart : null;
    const slimEvidenceIndex = Array.isArray(wc?.evidenceIndex)
        ? wc.evidenceIndex.map((e) => ({
            evidenceId: e.evidenceId,
            unitId: e.unitId,
            homeFunctionId: e.homeFunctionId,
            citedBy: Array.isArray(e.citedBy)
                ? e.citedBy.filter((c) => c?.via === 'SECOND_SELECTION')
                : [],
        }))
        : undefined;
    const wholeChart = wc
        ? {
            menh: wc.menh,
            than: wc.than,
            calculatedFacts: wc.calculatedFacts,
            phucTaiQuan: wc.phucTaiQuan,
            crossPalace: wc.crossPalace,
            ...(slimEvidenceIndex !== undefined ? { evidenceIndex: slimEvidenceIndex } : {}),
            sectionLabelsVi: wc.sectionLabelsVi,
            gaps: wc.gaps,
            unresolvedDisclosed: wc.unresolvedDisclosed,
            periodDependent: wc.periodDependent,
            periodDependentReason: wc.periodDependentReason,
            temporalReadiness: wc.temporalReadiness,
            limitations: wc.limitations,
            domain: wc.domain,
            method: wc.method,
            interpretation: wc.interpretation,
            publication: wc.publication,
        }
        : wc;
    return {
        schema: synthesis.schema,
        ok: synthesis.ok,
        audience: synthesis.audience,
        publication: synthesis.publication,
        schoolId: synthesis.schoolId ?? null,
        synthesisDigest: synthesis.synthesisDigest,
        palaces,
        wholeChart,
    };
}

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
    const rawSynthesis = await build({ day, month, year, hour, gender });
    const synthesis = compactPreviewSynthesis(rawSynthesis);
    // `natal.revision` echoes the committed digest (as the temporal preview does) so the browser can bind the response.
    const dto = { schemaVersion: RELEASED_SYNTHESIS_PREVIEW_VERSION, selection: { ...selection }, state: 'ready',
        natal: { chartId: `natal:${request.chartDigest}`, revision: request.chartDigest }, synthesis };
    if (Buffer.byteLength(JSON.stringify(dto)) > RELEASED_SYNTHESIS_PREVIEW_LIMIT) throw Error('RELEASED_SYNTHESIS_RESPONSE_LIMIT');
    return dto;
}
