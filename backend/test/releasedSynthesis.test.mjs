// Private released-unit synthesis (docs/engineering/M6_RELEASED_SYNTHESIS.md). Uses an injected fake runtime so no
// release derivation or Git authority is loaded; the fake mirrors the interpreter's interpretIdentified contract.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
    buildReleasedSynthesis,
    buildReleasedChartSynthesis,
    buildControlledM6SynthesisReadiness,
    brightnessAuthorityOf,
    groupPalaceEvidence,
    GAP_TEXT_VI,
    RELEASED_SYNTHESIS_SCHEMA,
} from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const INPUT = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
const chart = normalizedChartCastOf({ ...INPUT, name: '' }).chart;
// Fixture palace: the first function palace with a chính tinh and at least two phụ tinh (no assumption about Mệnh).
const host = chart.palaces.find((p) => p.stars.some((s) => s.category === 'chinh_tinh') && p.stars.filter((s) => s.category === 'phu_tinh').length >= 2);
assert.ok(host, 'fixture chart needs a palace with a chính tinh and two phụ tinh');
const PALACE = host.functionId;
const major = host.stars.find((s) => s.category === 'chinh_tinh');
const supporting = host.stars.find((s) => s.category === 'phu_tinh');
const other = host.stars.find((s) => s.category === 'phu_tinh' && s.starId !== supporting.starId);

function fakeRuntime({ servedPolarities = { [major.starId]: 'favourable', [supporting.starId]: 'unfavourable' }, undeterminedStar = null } = {}) {
    const calls = [];
    const content = (starId, polarity) => ({ starId, palace: PALACE, cohostStarIds: [], polarity, paragraphs: [`p:${starId}`], applicability: 'APPLIES', provenance: { sourceAuthentication: 'unverified', noteVi: 'n' } });
    return {
        calls,
        activeDecisionIds: () => ['MDC-P2SETS/1#P2-SISHA'],
        authorizedSelections: () => [...Object.keys(servedPolarities), ...(undeterminedStar ? [undeterminedStar] : [])].map((starId) => ({ starId, palaceId: PALACE })),
        interpretIdentified(input, selection) {
            calls.push(selection);
            if (selection.starId === undeterminedStar) return { response: { availability: 'not_evaluable', interpretations: [] }, served: [], undetermined: [{ unitId: `P2:${selection.starId}:${PALACE}:9`, candidateId: 'c9', contentDigest: 'd9', servedUnder: null }] };
            const polarity = servedPolarities[selection.starId];
            return { response: { availability: 'released', interpretations: [content(selection.starId, polarity)] },
                served: [{ unitId: `P2:${selection.starId}:${PALACE}:1`, candidateId: `c-${selection.starId}`, contentDigest: `d-${selection.starId}`, servedUnder: selection.starId === major.starId ? ['MDC-D8/1#D8-REG'] : null }], undetermined: [] };
        },
    };
}

test('groups are reference views: no score, no netting, both polarities kept', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime(), supportingRuntime: null });
    assert.equal(out.schema, RELEASED_SYNTHESIS_SCHEMA);
    assert.equal(out.ok, true);
    assert.equal(out.palaces.length, 12);
    const p = out.palaces.find((x) => x.functionId === PALACE);
    assert.deepEqual(p.groups.majorStarHosted, [`unit:P2:${major.starId}:${PALACE}:1`]);
    assert.deepEqual(p.groups.supporting, [`unit:P2:${supporting.starId}:${PALACE}:1`]);
    assert.equal(p.groups.countervailing.length, 1);
    assert.equal(p.groups.countervailing[0].winner, null);
    assert.equal(p.groups.countervailing[0].netting, false);
    assert.equal(p.groups.countervailing[0].contradiction, false);
    assert.deepEqual(p.groups.conditional, [{ evidenceId: `unit:P2:${major.starId}:${PALACE}:1`, decisions: ['MDC-D8/1#D8-REG'] }]);
    assert.equal(p.method, 'NONE');
    assert.equal(p.publication, 'WITHHELD');
    assert.equal(out.publication, 'WITHHELD');
    assert.equal(out.wholeChart.publication, 'WITHHELD');
    assert.ok(!('dominant' in p.groups));
    assert.equal(p.interpretation, null);
    const text = JSON.stringify(out);
    assert.ok(!/"score"|"verdict"|"rank"/.test(text));
    assert.equal(out.wholeChart.method, 'NONE');
});

test('only runtime-authorized selections are queried; gaps use the fixed marker', async () => {
    const rt = fakeRuntime();
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    assert.deepEqual(rt.calls.map((c) => c.starId).sort(), [major.starId, supporting.starId].sort());
    for (const p of out.palaces.filter((x) => x.functionId !== PALACE)) {
        assert.equal(p.evidence.length, 0);
        assert.equal(p.gaps[0].textVi, GAP_TEXT_VI);
    }
});

test('undetermined authorized records are disclosed, never dropped or read as negative', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime({ undeterminedStar: other.starId }) });
    const unresolved = out.palaces.find((x) => x.functionId === PALACE).groups.unresolved;
    assert.ok(unresolved.some((u) => u.kind === 'SELECTION_NOT_EVALUABLE' && u.starId === other.starId));
    assert.ok(unresolved.some((u) => u.kind === 'AUTHORIZED_RECORD_UNDETERMINED' && u.unitId === `P2:${other.starId}:${PALACE}:9`));
});

test('deterministic and fails closed', async () => {
    const a = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime() });
    const b = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime() });
    assert.equal(a.synthesisDigest, b.synthesisDigest);
    assert.equal((await buildReleasedSynthesis({ day: 99 }, { v3Runtime: fakeRuntime() })).ok, false);
    const refusedOut = await buildReleasedSynthesis(INPUT, { v3Runtime: {} });
    assert.equal(refusedOut.code, 'RUNTIME_UNAVAILABLE');
    assert.equal(refusedOut.publication, 'WITHHELD');
});

test('mixed or neutral alongside favourable is not countervailing', () => {
    const e = (id, sourcePolarity) => ({ evidenceId: id, hostCategory: 'chinh_tinh', sourcePolarity, servedUnder: null });
    assert.deepEqual(groupPalaceEvidence([e('a', 'favourable'), e('b', 'mixed'), e('c', 'neutral')], []).countervailing, []);
});

test('isolation: no route or app module imports the synthesis, and it reads no packet or ledger', () => {
    const src = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
    assert.ok(!/releasedSynthesis/.test(src('../src/app.js')));
    const own = src('../src/interpretation/releasedSynthesis.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    assert.ok(!/v3-release\.v1\.json|supporting-star-release\.v1\.json|ledger|packet\.json|readV3Inputs/.test(own));
});

test('no loaded capability reports UNKNOWN, never NOT_ADOPTED', async () => {
    const rt = { ...fakeRuntime(), activeDecisionIds: () => null };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    assert.equal(out.wholeChart.domain.d4.status, 'UNKNOWN_NO_CAPABILITY');
    assert.equal(out.wholeChart.domain.activeDecisions, null);
});

test('an incomplete identity trace is disclosed', async () => {
    const base = fakeRuntime();
    const rt = { ...base, interpretIdentified: (input, selection) => ({ response: { availability: 'not_evaluable', interpretations: [] }, served: [], undetermined: [], traceStatus: 'RESPONSE_BUDGET_EXCEEDED' }) };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    const unresolved = out.palaces.find((x) => x.functionId === PALACE).groups.unresolved;
    assert.ok(unresolved.some((u) => u.kind === 'SELECTION_TRACE_INCOMPLETE' && u.traceStatus === 'RESPONSE_BUDGET_EXCEEDED'));
});

// ---- scoped brightness authority (fix/preview-brightness-scope) -------------------------------------------------------
const P2BR_ALL = ['MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN', 'MDC-P2BR/1#P2-D6-LABELS'];

test('brightness: an active MDC-P2BR/1 never decides or is attributed to a Mệnh leaf', () => {
    for (const starId of ['tu_vi', 'thai_duong']) {
        const a = brightnessAuthorityOf('menh', starId, P2BR_ALL);
        assert.ok(a.decisions.every((k) => !k.startsWith('MDC-P2BR/')));
        assert.equal(a.p2brScope, 'MENH_NOT_IN_P2_SCOPE');
        assert.equal(a.decisionStatus, 'INACTIVE');
        assert.equal(a.leafOutcome, 'UNRESOLVED');
    }
    assert.equal(brightnessAuthorityOf('menh', 'tu_vi', ['MDC-D1-D6/1#D1']).authority, 'MENH_D1');
    assert.equal(brightnessAuthorityOf('menh', 'tu_vi', ['MDC-D1-D6/1#D1']).decisionStatus, 'ACTIVE');
    // Thái Dương at Mệnh needs DN-COMBINED as well as D-1.
    assert.equal(brightnessAuthorityOf('menh', 'thai_duong', ['MDC-D1-D6/1#D1']).decisionStatus, 'INACTIVE');
});

test('brightness: P2-BR covers only non-Mệnh palaces, P2-BR-DN only Thái Dương at Nô Bộc and Tài Bạch', () => {
    assert.equal(brightnessAuthorityOf('quan_loc', 'tu_vi', P2BR_ALL).authority, 'PALACE_P2BR');
    assert.equal(brightnessAuthorityOf('quan_loc', 'tu_vi', P2BR_ALL).decisionStatus, 'ACTIVE');
    assert.equal(brightnessAuthorityOf('quan_loc', 'tu_vi', ['MDC-P2BR/1#P2-D6-LABELS']).decisionStatus, 'INACTIVE', 'display labels are not an interpretive authority');
    for (const fn of ['no_boc', 'tai_bach']) assert.equal(brightnessAuthorityOf(fn, 'thai_duong', P2BR_ALL).authority, 'PALACE_P2BR_DN');
    assert.equal(brightnessAuthorityOf('no_boc', 'thai_duong', ['MDC-P2BR/1#P2-BR']).decisionStatus, 'INACTIVE');
    const outside = brightnessAuthorityOf('quan_loc', 'thai_duong', P2BR_ALL);
    assert.equal(outside.authority, 'NONE');
    assert.equal(outside.decisionStatus, 'NOT_IN_SCOPE');
    assert.equal(outside.leafOutcome, 'UNRESOLVED');
    assert.equal(outside.leafOutcomeReason, 'DN_GRADE_OPEN');
    assert.equal(brightnessAuthorityOf('quan_loc', 'tu_vi', null).decisionStatus, 'UNKNOWN_NO_CAPABILITY');
});

test('brightness: a globally active contract never marks a chart-dependent leaf as decided', async () => {
    const rt = { ...fakeRuntime(), activeDecisionIds: () => P2BR_ALL };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    const majors = out.palaces.flatMap((p) => p.structure.stars.filter((s) => s.category === 'chinh_tinh').map((s) => ({ fn: p.functionId, s, p })));
    assert.ok(majors.length > 0);
    for (const { fn, s, p } of majors) {
        assert.equal(s.hosted, true);
        assert.ok(['UNRESOLVED', 'PER_UNIT_LEAF'].includes(s.brightnessAuthority.leafOutcome));
        assert.ok(!['MATCH', 'NO_MATCH'].includes(s.brightnessInterpretation));
        assert.notEqual(s.brightnessInterpretation, null);
        if (fn === 'menh') {
            assert.equal(s.brightnessAuthority.decisionStatus, 'INACTIVE');
            assert.ok(p.groups.unresolved.some((u) => u.kind === 'BRIGHTNESS_PROFILE_INACTIVE' && u.starId === s.starId && u.decisions.every((k) => !k.startsWith('MDC-P2BR/'))));
        }
    }
    const b = out.wholeChart.domain.brightness;
    assert.equal(b.palaces.status, 'ACTIVE');
    assert.equal(b.menh.status, 'INACTIVE');
    assert.deepEqual(b.palaces.excludes, ['menh']);
    assert.deepEqual(b.palaceDayNight.scope, ['no_boc', 'tai_bach']);
    assert.equal(b.displayLabels.interpretiveEffect, 'NONE');
    assert.equal(b.displayLabels.displayWired, false);
});

test('brightness: per-star reading status reports only runtime-authorized identities', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime({ undeterminedStar: other.starId }) });
    const stars = out.palaces.find((x) => x.functionId === PALACE).structure.stars;
    assert.equal(stars.find((s) => s.starId === major.starId).reading.status, 'RELEASED_SERVED');
    assert.deepEqual(stars.find((s) => s.starId === major.starId).reading.servedUnitIds, [`P2:${major.starId}:${PALACE}:1`]);
    assert.equal(stars.find((s) => s.starId === other.starId).reading.status, 'AUTHORIZED_NOT_EVALUABLE');
    const unlisted = stars.find((s) => ![major.starId, supporting.starId, other.starId].includes(s.starId));
    if (unlisted) assert.equal(unlisted.reading.status, 'NO_AUTHORIZED_RECORD');
});

test('brightness: a Mệnh unit served under an MDC-P2BR/1 key is disclosed as a scope mismatch', async () => {
    const menhMajor = chart.palaces.find((p) => p.functionId === 'menh').stars.find((s) => s.category === 'chinh_tinh');
    if (!menhMajor) return; // fixture chart has no chính tinh at Mệnh
    const rt = {
        activeDecisionIds: () => P2BR_ALL,
        authorizedSelections: () => [{ starId: menhMajor.starId, palaceId: 'menh' }],
        interpretIdentified: (input, selection) => ({
            response: { availability: 'released', interpretations: [{ starId: selection.starId, palace: 'menh', cohostStarIds: [], polarity: 'neutral', paragraphs: ['p'], applicability: 'APPLIES' }] },
            served: [{ unitId: `P2:${selection.starId}:menh:1`, candidateId: 'c', contentDigest: 'd', servedUnder: ['MDC-P2BR/1#P2-BR'] }], undetermined: [],
        }),
    };
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: rt });
    const menh = out.palaces.find((x) => x.functionId === 'menh');
    assert.ok(menh.groups.unresolved.some((u) => u.kind === 'BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH' && u.decisions.includes('MDC-P2BR/1#P2-BR')));
});

test('wholeChart.domain, palace presentationOrder, and formationLinkage d2Authority reflect four-layer inert readiness', async () => {
    const out = await buildReleasedSynthesis(INPUT, { v3Runtime: fakeRuntime() });
    const d = out.wholeChart.domain;
    assert.equal(d.d2.contract, 'D2-FORMATION-AUTHORITY/v1');
    assert.equal(d.d2.struct.status, 'INACTIVE');
    assert.equal(d.d5.status, 'UNRESOLVED_D5');
    assert.equal(d.d7.decision, 'MDC-D7/1#D7-LN1');
    assert.equal(d.d7.status, 'INACTIVE');
    assert.equal(d.supporting.supCtx.zone, 'INACTIVE');
    assert.equal(d.supporting.supBr.status, 'INACTIVE');
    assert.equal(d.supporting.supGrp.status, 'INACTIVE');
    assert.equal(d.supporting.supSet.ji, 'INACTIVE');
    assert.equal(out.wholeChart.formationLinkage.d2Authority.proseEligibility, 'WITHHELD');
    assert.equal(out.wholeChart.formationLinkage.d2Authority.decisions.struct.status, 'NOT_ADOPTED');
    const tuTuc = out.palaces.find((x) => x.functionId === 'tu_tuc');
    const tatAch = out.palaces.find((x) => x.functionId === 'tat_ach');
    const menh = out.palaces.find((x) => x.functionId === 'menh');
    assert.equal(tuTuc.presentationOrder.sectionIntroFirst, true);
    assert.deepEqual(tuTuc.presentationOrder.sectionIntroRefs, ['J2:601', 'J2:604']);
    assert.deepEqual(tuTuc.presentationOrder.readingSequence, ['own_palace', 'opposite_palace', 'tam_phuong_tu_chinh']);
    assert.equal(tuTuc.presentationOrder.precedenceEffect, 'NONE');
    assert.equal(tatAch.presentationOrder.sectionIntroFirst, true);
    assert.deepEqual(tatAch.presentationOrder.sectionIntroRefs, ['J2:663', 'J2:664']);
    assert.deepEqual(tatAch.presentationOrder.readingSequence, ['menh_palace', 'own_palace']);
    assert.equal(menh.presentationOrder.sectionIntroFirst, false);
    assert.deepEqual(menh.presentationOrder.readingSequence, ['own_palace']);
    // Per-palace and whole-chart Tam Phương Tứ Chính linkage
    assert.equal(menh.tamPhuongTuChinhLinkage.focalFunctionId, 'menh');
    assert.equal(menh.tamPhuongTuChinhLinkage.method, 'NONE');
    assert.equal(menh.tamPhuongTuChinhLinkage.causalRelation, 'NOT_ASSERTED');
    assert.equal(tuTuc.tamPhuongTuChinhLinkage.readingOrderHint.sourceRef, 'J2:601-603');
    assert.equal(tatAch.tamPhuongTuChinhLinkage.readingOrderHint.sourceRef, 'J2:664');
    assert.equal(out.wholeChart.tamPhuongTuChinhLinkage.focalFunctionId, 'menh');
    // Attribution summary, temporal readiness, and four-layer limitations
    assert.equal(out.wholeChart.attributionSummary.crossSourceMerge, 'FORBIDDEN');
    assert.equal(out.wholeChart.attributionSummary.totalReleasedUnits, 2);
    assert.deepEqual(out.wholeChart.attributionSummary.byDecisionKey['MDC-D8/1#D8-REG'], [`unit:P2:${major.starId}:${PALACE}:1`]);
    assert.equal(out.wholeChart.temporalReadiness.luuThaiTuePointer.status, 'INACTIVE');
    assert.equal(out.wholeChart.temporalReadiness.luuThaiTuePointer.scope, 'CALCULATION_POINTER_ONLY');
    assert.equal(out.wholeChart.temporalReadiness.natalOverlayPolicy.periodRelabel, 'FORBIDDEN');
    assert.equal(out.wholeChart.limitations.fourLayerGates.layer3FormationAuthority.proseEligibility, 'WITHHELD');
    assert.equal(out.wholeChart.limitations.fourLayerGates.layer4SynthesisAndTemporal.method, 'NONE');
    assert.equal(out.wholeChart.limitations.invariants.numericScoring, 'FORBIDDEN');
    assert.equal(out.publication, 'WITHHELD');
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(out)));
});

test('sync synthesis builders fail closed without valid birth input, reject non-COMPUTED calendars, and ignore async warm cache', async () => {
    const chartWithoutInput = { ...chart, input: {} };
    const missingInput = buildReleasedChartSynthesis(chartWithoutInput, { v3Runtime: fakeRuntime() });
    assert.equal(missingInput.ok, false);
    assert.equal(missingInput.code, 'INVALID_CHART_INPUT');
    assert.deepEqual(missingInput.evidenceUnits, []);

    const readinessMissing = buildControlledM6SynthesisReadiness(chartWithoutInput, { v3Runtime: fakeRuntime() });
    assert.equal(readinessMissing.fourLayerIsolation.layer1NatalFoundation.menhAvailable, false);
    assert.deepEqual(readinessMissing.evidenceUnits, []);

    const uncertainBirth = { day: 1, month: 2, year: 2117, hour: 10, gender: 1 };
    const uncertainRes = buildReleasedChartSynthesis(chart, { input: uncertainBirth, v3Runtime: fakeRuntime() });
    assert.equal(uncertainRes.ok, false);
    assert.equal(uncertainRes.code, 'NOT_EVALUABLE_CALENDAR');

    const readinessUncertain = buildControlledM6SynthesisReadiness(chart, { input: uncertainBirth, v3Runtime: fakeRuntime() });
    assert.equal(readinessUncertain.fourLayerIsolation.layer1NatalFoundation.menhAvailable, false);
    assert.deepEqual(readinessUncertain.evidenceUnits, []);

    await buildReleasedSynthesis(INPUT);
    const syncWithoutRuntime = buildReleasedChartSynthesis(chart);
    assert.equal(syncWithoutRuntime.ok, true);
    assert.equal(syncWithoutRuntime.evidenceUnits.length, 0);
    assert.equal(syncWithoutRuntime.wholeChart.attributionSummary.totalReleasedUnits, 0);
    const syncReadinessWithoutRuntime = buildControlledM6SynthesisReadiness(chart);
    assert.equal(syncReadinessWithoutRuntime.evidenceUnits.length, 0);
});
