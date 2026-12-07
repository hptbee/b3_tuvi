// M7 increment 2: natal citations on period pointers and the dated-event guard. Invariant checks; the synthesis side is a
// synthetic stand-in shaped like b3.private-released-synthesis/1, so no released record content is asserted here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalEvaluationNatal, buildTemporalEvaluation, datedEventProblems, TEMPORAL_PRESENTATION }
    from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { joinTemporalNatalOverlay, RELEASED_SYNTHESIS_SCHEMA_ID, TEMPORAL_NATAL_OVERLAY_VERSION }
    from '../src/knowledge/semantics/interpretationV3/temporalNatalOverlay.js';
import { createTemporalNatalOverlayPreview, boundedTemporalNatalOverlayDto, TEMPORAL_NATAL_OVERLAY_PREVIEW_LIMIT }
    from '../src/knowledge/semantics/interpretationV3/preview/temporalNatalOverlay.js';
import { SYNTHESIS_KINDS } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import { RELEASED_SYNTHESIS_SCHEMA } from '../src/interpretation/releasedSynthesis.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const input = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
const chart = castLocalChart(input).normalizedChart;
const committed = { input, chartDigest: chartDigest(chart), profile: LOCAL_PROFILE };
const request = { schemaVersion: 'b3.temporal-evaluation-request/1', view: { date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' },
    conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' } };
const evaluation = () => buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed).handle, request);
/** Synthetic synthesis: one served unit per palace whose first chính tinh exists; real layout from the cast chart. */
function synthesis() {
    return { schema: RELEASED_SYNTHESIS_SCHEMA_ID, ok: true, synthesisDigest: 'f'.repeat(64), palaces: chart.palaces.map(p => {
        const host = p.stars.find(s => s.category === 'chinh_tinh');
        return { functionId: p.functionId, structure: { branchId: p.branchId, formations: [{ catalogId: 'synthetic_catalog', name: 'Synthetic', structuralMatch: 'MATCH', formationStatus: 'X' }] },
            evidence: host ? [{ kind: 'RELEASED_UNIT', unitId: `SYN:${host.starId}:${p.functionId}`, candidateId: 'v3u-syn', contentDigest: 'a'.repeat(64), palaceId: p.functionId,
                starId: host.starId, cohostStarIds: [], hostCategory: 'chinh_tinh', sourcePolarity: 'unfavourable', servedUnder: [],
                content: { paragraphs: ['must never be copied'] } }] : [] };
    }) };
}

test('the shared constant matches the synthesis schema it joins', () => assert.equal(RELEASED_SYNTHESIS_SCHEMA_ID, RELEASED_SYNTHESIS_SCHEMA));

test('pointed palaces cite served natal units by identity only, labelled natal, never relabelled as period readings', () => {
    const e = evaluation(), o = joinTemporalNatalOverlay(e, synthesis(), committed.chartDigest);
    assert.equal(o.schemaVersion, TEMPORAL_NATAL_OVERLAY_VERSION);
    assert.deepEqual(o.overlays.map(x => x.branchIndex), e.overlays.map(x => x.branchIndex));
    const json = JSON.stringify(o);
    assert.doesNotMatch(json, /must never be copied|paragraphs/, 'citations only, no reading text');
    assert.doesNotMatch(json, /"RESOLVED/, 'D-7 open: nothing resolved');
    for (const x of o.overlays) {
        const palace = chart.palaces.find(p => p.branchId === x.branchIndex + 1);
        assert.equal(x.natalFunctionId, palace.functionId);
        for (const c of x.natalCitations) {
            assert.equal(c.readingLayer, 'NATAL'); assert.equal(c.timing, 'NATAL_NOT_PERIOD_BOUND'); assert.equal(c.periodRelabel, 'FORBIDDEN');
            assert.equal(c.periodApplicability, 'UNRESOLVED_D7_OPEN'); assert.equal(c.functionId, palace.functionId); assert.equal(c.interpretation, null);
        }
        assert.ok(x.pointers.every(p => p.resolution === 'UNRESOLVED' && p.candidateLabel === 'PERIOD_POINTER_CANDIDATE'));
        assert.equal(x.link.resolution, 'UNRESOLVED_D7_OPEN'); assert.equal(x.link.periodReading, null);
        assert.ok(x.structuralFormations.every(f => f.periodActivation === 'UNRESOLVED_D7_OPEN' && f.interpretation === null));
    }
    assert.equal(o.publicRelease, 'WITHHELD'); assert.equal(o.presentation.datedEvents, 'FORBIDDEN'); assert.equal(o.presentation.periodRelabel, 'FORBIDDEN');
    assert.equal(joinTemporalNatalOverlay(e, synthesis(), committed.chartDigest).overlayId, o.overlayId, 'deterministic');
});

test('a refused synthesis gives NOT_EVALUABLE citations; foreign revision or layout mismatch fails closed', () => {
    const e = evaluation();
    const refused = joinTemporalNatalOverlay(e, { schema: RELEASED_SYNTHESIS_SCHEMA_ID, ok: false, code: 'NOT_EVALUABLE_CALENDAR', palaces: [] }, committed.chartDigest);
    assert.equal(refused.synthesisStatus, 'NOT_EVALUABLE');
    assert.ok(refused.overlays.every(x => x.natalCitationStatus === 'NOT_EVALUABLE' && x.natalCitations.length === 0 && x.natalCitationReason === 'NOT_EVALUABLE_CALENDAR'));
    assert.equal(joinTemporalNatalOverlay(e, null, committed.chartDigest).synthesisStatus, 'NOT_EVALUABLE');
    assert.throws(() => joinTemporalNatalOverlay(e, synthesis(), '0'.repeat(64)), /EVALUATION_MISMATCH/);
    assert.throws(() => joinTemporalNatalOverlay({ ...e, schemaVersion: 'other' }, synthesis(), committed.chartDigest), /EVALUATION_MISMATCH/);
    const shifted = synthesis(); shifted.palaces.forEach(p => { p.structure.branchId = (p.structure.branchId % 12) + 1; });
    assert.throws(() => joinTemporalNatalOverlay(e, shifted, committed.chartDigest), /LAYOUT_MISMATCH/);
    const foreignPalace = synthesis(); foreignPalace.palaces.forEach(p => p.evidence.forEach(x => { x.palaceId = 'other'; }));
    assert.ok(joinTemporalNatalOverlay(e, foreignPalace, committed.chartDigest).overlays.every(x => x.natalCitations.length === 0), 'evidence of another palace is never cited');
});

test('dated-event guard: claim subtrees reject dates, certain-future phrasing and event keys; metadata is exempt', () => {
    assert.deepEqual(datedEventProblems(evaluation()), []);
    assert.equal(TEMPORAL_PRESENTATION.claimKind, 'PERIOD_POSITION_NOT_EVENT');
    for (const bad of [{ prose: { items: [{ text: 'năm 2027' }] } }, { overlays: [{ note: '2027-03-01' }] }, { signals: [{ t: '1/3/2027' }] },
        { prose: { items: [{ text: 'ngày 5' }] } }, { prose: { items: [{ text: 'tháng 3 có biến' }] } }, { prose: { items: [{ text: 'sẽ gặp' }] } },
        { overlays: [{ eventDate: 'x' }] }, { overlays: [{ when: 1 }] }])
        assert.ok(datedEventProblems(bad).length > 0, JSON.stringify(bad));
    assert.deepEqual(datedEventProblems({ request: { view: { date: { day: 1, month: 6, year: 2026 } } }, conventions: [{ scope: '1960-01-01..2199-12-31' }] }), []);
    const e = evaluation();
    const injected = { ...e, overlays: [...e.overlays.map(x => ({ ...x, natalFormations: [{ ...(x.natalFormations[0] ?? {}), name: 'năm 2030', status: 'APPLIES', anchors: [] }] }))] };
    assert.throws(() => joinTemporalNatalOverlay(injected, synthesis(), committed.chartDigest), /DATED_EVENT_CLAIM_REFUSED/);
});

test('preview: synthesis-worker kind, chart binding through the released-synthesis path, cap refused not truncated', async () => {
    assert.deepEqual([...SYNTHESIS_KINDS], ['released-synthesis', 'temporal-natal-overlay']);
    const selection = { kind: 'temporal-natal-overlay', chartId: 'chart-1', requestId: 'req-1', evaluation: request };
    const build = async () => synthesis();
    const cast = () => ({ chart: castLocalChart(input).normalizedChart });
    const dto = await createTemporalNatalOverlayPreview({ ...committed, selection }, build, cast);
    assert.equal(dto.schemaVersion, 'v3-temporal-natal-overlay-preview/1'); assert.equal(dto.natal.revision, committed.chartDigest);
    assert.ok(Buffer.byteLength(JSON.stringify(dto)) <= TEMPORAL_NATAL_OVERLAY_PREVIEW_LIMIT);
    assert.throws(() => boundedTemporalNatalOverlayDto({ ...dto, pad: 'x'.repeat(TEMPORAL_NATAL_OVERLAY_PREVIEW_LIMIT) }), /RESPONSE_LIMIT/);
    for (const bad of [{ ...committed, selection: { ...selection, kind: 'released-synthesis' } }, { ...committed, selection: { ...selection, extra: 1 } },
        { ...committed, chartDigest: '0'.repeat(64), selection }, { ...committed, selection: { ...selection, evaluation: { ...request, view: { year: 2026 } } } }])
        await assert.rejects(() => createTemporalNatalOverlayPreview(bad, build, cast));
    await assert.rejects(() => createTemporalNatalOverlayPreview({ ...committed, selection }, build, () => ({ chart: castLocalChart({ ...input, day: 16 }).normalizedChart })), /CAST_DIVERGENCE/);
    const worker = readFileSync(`${root}backend/src/knowledge/semantics/interpretationV3/preview/synthesisWorker.js`, 'utf8');
    assert.match(worker, /Object\.hasOwn\(kinds, kind\)/);
    assert.match(worker, /'temporal-natal-overlay': createTemporalNatalOverlayPreview/);
    assert.match(worker, /warmTemporalNatalOverlayAuthority\(\)/);
});

test('preview: live Scope-004 D7-LN1 resolves LUU_THAI_TUE pointer (0 prose) and options.authority: null fails closed', async () => {
    const selection = { kind: 'temporal-natal-overlay', chartId: 'chart-1', requestId: 'req-d7-ln1', evaluation: request };
    const build = async () => synthesis();
    const cast = () => ({ chart: castLocalChart(input).normalizedChart });
    const liveDto = await createTemporalNatalOverlayPreview({ ...committed, selection }, build, cast);
    assert.equal(liveDto.overlay.publicRelease, 'WITHHELD');
    assert.equal(liveDto.overlay.interpretation, null);
    assert.equal(datedEventProblems(liveDto.overlay).length, 0);
    const livePointers = liveDto.overlay.overlays.flatMap(x => x.pointers);
    const liveThaiTue = livePointers.find(p => p.source === 'LUU_THAI_TUE');
    assert.equal(liveThaiTue?.resolution, 'RESOLVED');
    assert.equal(liveThaiTue?.profileAdoption, 'OWNER_ADOPTED');
    assert.ok(livePointers.filter(p => p.source !== 'LUU_THAI_TUE').every(p => p.resolution === 'UNRESOLVED'));
    assert.ok(liveDto.overlay.overlays.every(x => x.link.periodReading === null));
    const closedDto = await createTemporalNatalOverlayPreview({ ...committed, selection }, build, cast, { authority: null });
    assert.equal(datedEventProblems(closedDto.overlay).length, 0);
    const closedPointers = closedDto.overlay.overlays.flatMap(x => x.pointers);
    assert.ok(closedPointers.every(p => p.resolution === 'UNRESOLVED'));
});
