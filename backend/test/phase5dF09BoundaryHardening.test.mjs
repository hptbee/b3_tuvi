// Phase 5D F09 Boundary Hardening Suite:
// Verifies plainSnapshot.js F09 (types.isProxy before Array.isArray + revoked Proxy guards),
// sharedTemporalDisplay.js options.natalSynthesis own-data extraction & overlay boundaries,
// and equivalent Proxy / revoked-Proxy / throwing-getter / inherited-authority / forged / simulated /
// invalid-prototype / malformed-nested-options fail-closed boundaries across D5, temporalEvaluation,
// temporalClauseReadiness, sharedTemporalDisplay, and D4 synthesis boundaries.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isPlainRecord, ownData, snapshotData } from '../src/knowledge/semantics/plainSnapshot.js';
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    D5_MENH_STRUCT_V1_KEY,
    evaluateD5MenhStructuralGeometry,
    evaluateSharedVcdD51A,
} from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {
    prepareTemporalEvaluationNatal,
    buildTemporalEvaluation,
    validateTemporalEvaluation,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    buildTemporalClauseReadiness,
    validateTemporalClauseReadiness,
} from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
import {
    D7_ASSESS_V1_KEY,
    evaluateSharedTemporalDisplay,
    evaluatePublicTemporalDisplaySurface,
    buildSharedTemporalIntelligenceEnvelope,
} from '../src/time/sharedTemporalDisplay.js';
import {
    RELEASED_SYNTHESIS_SCHEMA,
    buildReleasedSynthesis,
    buildReleasedChartSynthesis,
    buildD4EntailmentBridge,
    buildD4TraceableSummary,
    authorizePublicD4Summary,
    buildControlledSevenThemesSynthesis,
    buildPhase4WholeChartIntelligence,
    buildSixPlusOneAxesGeometry,
} from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const liveAuthority = getCachedPublishedDomainAuthority();
assert.ok(liveAuthority, 'live Scope-005 combined AUTHORITY_V2 capability must load');

const BIRTH_1990 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });
const BASE_VIEW = Object.freeze({ date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' });

function makeRevokedProxy(target = {}) {
    const { proxy, revoke } = Proxy.revocable(target, {});
    revoke();
    return proxy;
}

class CustomAuthorityClass {
    constructor(decisions) {
        this.kind = 'b3-domain-contract-authority';
        this.mode = 'OWNER_ADOPTION_V1_V2';
        this.adopted = true;
        this.simulated = false;
        this.decisions = decisions;
    }
}

function makeBoundaryAttackSuite(decisionKeys) {
    let trapCount = 0;
    const trip = (label) => {
        trapCount += 1;
        throw new Error(`BOUNDARY_TRAP_INVOKED:${label}`);
    };

    const revokedObjProxy = makeRevokedProxy({});
    const revokedArrProxy = makeRevokedProxy([]);
    const ordinaryAuthorityProxy = new Proxy(liveAuthority, {});
    const throwingProxy = new Proxy({ authority: liveAuthority }, {
        get() { return trip('proxy_get'); },
        has() { return trip('proxy_has'); },
        ownKeys() { return trip('proxy_ownKeys'); },
        getOwnPropertyDescriptor() { return trip('proxy_gopd'); },
        getPrototypeOf() { return trip('proxy_getProto'); },
    });
    const throwingGetterOpt = Object.defineProperty({}, 'authority', {
        enumerable: true,
        get() { return trip('getter_authority'); },
    });
    const inheritedAuthOpt = Object.create({ authority: liveAuthority });
    const forgedAuth = {
        kind: 'b3-domain-contract-authority',
        mode: 'OWNER_ADOPTION_V1_V2',
        adopted: true,
        simulated: false,
        decisions: [...decisionKeys],
    };
    const simulatedAuth = createSimulatedAdoption({ decisions: [...decisionKeys] });
    const invalidProtoInstance = new CustomAuthorityClass(decisionKeys);
    const invalidProtoOpt = Object.assign(new CustomAuthorityClass(decisionKeys), { authority: liveAuthority });
    const malformedNestedOpt = { authority: { authority: liveAuthority, decisions: [...decisionKeys] } };
    const nestedRevokedOpt = { authority: revokedObjProxy };

    return {
        getTrapCount: () => trapCount,
        revokedObjProxy,
        revokedArrProxy,
        ordinaryAuthorityProxy,
        throwingProxy,
        throwingGetterOpt,
        inheritedAuthOpt,
        forgedAuth,
        simulatedAuth,
        invalidProtoInstance,
        invalidProtoOpt,
        malformedNestedOpt,
        nestedRevokedOpt,
        optionPayloads: [
            ['revoked_obj_proxy', revokedObjProxy],
            ['revoked_arr_proxy', revokedArrProxy],
            ['ordinary_auth_proxy', { authority: ordinaryAuthorityProxy }],
            ['throwing_proxy_opt', throwingProxy],
            ['throwing_getter_opt', throwingGetterOpt],
            ['inherited_authority_opt', inheritedAuthOpt],
            ['forged_authority', { authority: forgedAuth }],
            ['simulated_authority', { authority: simulatedAuth }],
            ['invalid_proto_instance', { authority: invalidProtoInstance }],
            ['invalid_proto_opt', invalidProtoOpt],
            ['malformed_nested_opt', malformedNestedOpt],
            ['nested_revoked_proxy', nestedRevokedOpt],
        ],
    };
}

test('1. plainSnapshot F09: types.isProxy precedes Array.isArray and revoked Proxies fail closed without throwing', () => {
    const suite = makeBoundaryAttackSuite([DK.D7_LN1]);

    assert.equal(isPlainRecord({}), true);
    assert.equal(isPlainRecord(Object.create(null)), true);
    assert.equal(isPlainRecord(Object.freeze({ ok: true })), true);

    for (const bad of [
        null,
        undefined,
        123,
        'str',
        [],
        new Date(),
        suite.revokedObjProxy,
        suite.revokedArrProxy,
        suite.ordinaryAuthorityProxy,
        suite.throwingProxy,
        suite.inheritedAuthOpt,
        suite.invalidProtoInstance,
    ]) {
        assert.equal(isPlainRecord(bad), false);
    }

    for (const bad of [
        suite.revokedObjProxy,
        suite.revokedArrProxy,
        { nested: suite.revokedObjProxy },
        [suite.revokedArrProxy],
        suite.throwingProxy,
        suite.throwingGetterOpt,
        suite.invalidProtoInstance,
    ]) {
        const snap = snapshotData(bad);
        assert.equal(snap.ok, false);
        assert.equal(snap.value, undefined);
    }

    const revokedLimitsSnap = snapshotData({ ok: true }, suite.revokedObjProxy);
    assert.equal(revokedLimitsSnap.ok, false);

    assert.deepEqual(ownData(suite.revokedObjProxy, 'authority'), { found: false, data: false, value: undefined });
    assert.deepEqual(ownData(suite.throwingGetterOpt, 'authority'), { found: true, data: false, value: undefined });
    assert.equal(suite.getTrapCount(), 0, 'plainSnapshot must invoke zero Proxy traps or getters');
});

test('2. D5 boundaries (evaluateD5MenhStructuralGeometry & evaluateSharedVcdD51A): fail closed across all hostile authority & chart inputs', () => {
    const chart = castLocalChart(BIRTH_1990).normalizedChart;
    const suite = makeBoundaryAttackSuite([D5_MENH_STRUCT_V1_KEY, DK.D5_1A]);

    // Direct capability / options attacks
    for (const [label, opt] of [
        ...suite.optionPayloads,
        ['direct_ordinary_proxy', suite.ordinaryAuthorityProxy],
        ['direct_forged_auth', suite.forgedAuth],
        ['direct_simulated_auth', suite.simulatedAuth],
        ['direct_invalid_proto', suite.invalidProtoInstance],
        ['live_without_d5_menh', liveAuthority],
    ]) {
        const d5Menh = evaluateD5MenhStructuralGeometry(chart, opt);
        assert.equal(d5Menh.authorityActive, false, `${label}: D5 Menh authorityActive`);
        assert.equal(d5Menh.status, 'UNRESOLVED_AUTHORITY', `${label}: D5 Menh status`);
        assert.equal(d5Menh.publication, 'WITHHELD', `${label}: D5 Menh publication`);
        assert.equal(d5Menh.proseAllowed, false, `${label}: D5 Menh proseAllowed`);
    }

    for (const [label, auth] of [
        ['revoked_obj_proxy', suite.revokedObjProxy],
        ['revoked_arr_proxy', suite.revokedArrProxy],
        ['ordinary_auth_proxy', suite.ordinaryAuthorityProxy],
        ['throwing_proxy', suite.throwingProxy],
        ['forged_auth', suite.forgedAuth],
        ['simulated_auth', suite.simulatedAuth],
        ['invalid_proto', suite.invalidProtoInstance],
        ['malformed_nested', suite.malformedNestedOpt],
    ]) {
        const vcd = evaluateSharedVcdD51A(chart, auth);
        assert.equal(vcd.authorityActive, false, `${label}: D5-1A authorityActive`);
        assert.equal(vcd.status, 'UNRESOLVED_AUTHORITY', `${label}: D5-1A status`);
        assert.equal(vcd.publication, 'WITHHELD', `${label}: D5-1A publication`);
    }

    // Genuine liveAuthority activates D5-1A while staying WITHHELD / proseAllowed: false
    const liveVcd = evaluateSharedVcdD51A(chart, liveAuthority);
    assert.equal(liveVcd.authorityActive, true);
    assert.equal(liveVcd.publication, 'WITHHELD');
    assert.equal(liveVcd.proseAllowed, false);

    // Hostile chart inputs (revoked proxy, throwing getter, inherited palaces, invalid prototype) fail closed without throwing
    let chartTrapCount = 0;
    const throwingChartGetter = Object.defineProperty({}, 'palaces', {
        enumerable: true,
        get() { chartTrapCount += 1; throw new Error('HOSTILE_CHART_GETTER'); },
    });
    const inheritedPalacesChart = Object.create({ palaces: chart.palaces });
    for (const badChart of [
        suite.revokedObjProxy,
        suite.revokedArrProxy,
        suite.throwingProxy,
        throwingChartGetter,
        inheritedPalacesChart,
        { palaces: suite.revokedArrProxy },
    ]) {
        const d5Closed = evaluateD5MenhStructuralGeometry(badChart, null);
        assert.equal(d5Closed.status, 'UNRESOLVED_AUTHORITY');
        assert.deepEqual(d5Closed.occupies, []);

        const vcdClosed = evaluateSharedVcdD51A(badChart, null);
        assert.equal(vcdClosed.status, 'UNRESOLVED_AUTHORITY');

        const vcdLive = evaluateSharedVcdD51A(badChart, liveAuthority);
        assert.equal(vcdLive.status, 'UNRESOLVED');
        assert.equal(vcdLive.borrowingContextAvailable, false);
    }

    assert.equal(chartTrapCount, 0);
    assert.equal(suite.getTrapCount(), 0);
});

test('3. temporalEvaluation & temporalClauseReadiness: genuine capability lifts D7_LN1; all hostile inputs fail closed', () => {
    const committed = {
        input: BIRTH_1990,
        chartDigest: chartDigest(castLocalChart(BIRTH_1990).normalizedChart),
        profile: LOCAL_PROFILE,
    };
    const evalNatal = prepareTemporalEvaluationNatal(committed);
    const ctxNatal = prepareTemporalNatal(committed);
    assert.equal(evalNatal.valid, true);
    assert.equal(ctxNatal.valid, true);

    const evalReq = {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: BASE_VIEW.date, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    };
    const readinessReq = {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'luu_thai_tue',
        calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1',
        sourceProfileId: 'P7-C-TAISUI',
        view: BASE_VIEW,
        conventions: { yearBoundary: 'lunar_new_year' },
    };

    const evalBaseline = buildTemporalEvaluation(evalNatal.handle, evalReq);
    const evalLive = buildTemporalEvaluation(evalNatal.handle, evalReq, { authority: liveAuthority });
    assert.equal(evalLive.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH').adoption, 'OWNER_ADOPTED');
    assert.equal(evalLive.layers.find((l) => l.layerId === 'LUU_THAI_TUE').resolution, 'RESOLVED');
    assert.equal(evalLive.publicRelease, 'WITHHELD');
    assert.equal(validateTemporalEvaluation(evalLive, evalNatal.handle, evalReq, { authority: liveAuthority }).valid, true);

    const readinessBaseline = buildTemporalClauseReadiness(ctxNatal.handle, readinessReq, 'P7-T01');
    const readinessLive = buildTemporalClauseReadiness(ctxNatal.handle, readinessReq, 'P7-T01', null, { authority: liveAuthority });
    assert.equal(readinessBaseline.pointerAuthorityAdoption, undefined);
    assert.equal(readinessLive.pointerAuthorityAdoption, 'OWNER_ADOPTED');
    assert.equal(validateTemporalClauseReadiness(readinessLive, ctxNatal.handle, readinessReq, 'P7-T01', null, { authority: liveAuthority }).valid, true);

    const forgedReadinessCandidate = { ...structuredClone(readinessBaseline), pointerAuthorityAdoption: 'OWNER_ADOPTED' };
    const suite = makeBoundaryAttackSuite([DK.D7_LN1]);

    for (const [label, opt] of suite.optionPayloads) {
        const evalOut = buildTemporalEvaluation(evalNatal.handle, evalReq, opt);
        assert.equal(evalOut.evaluationId, evalBaseline.evaluationId, `${label}: temporalEvaluation must match baseline`);
        assert.equal(
            evalOut.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH').adoption,
            'NOT_ADOPTED',
            `${label}: LUU_THAI_TUE must stay NOT_ADOPTED`,
        );

        const readyOut = buildTemporalClauseReadiness(ctxNatal.handle, readinessReq, 'P7-T01', null, opt);
        assert.equal(readyOut.pointerAuthorityAdoption, undefined, `${label}: pointerAuthorityAdoption must stay absent`);
        assert.equal(
            validateTemporalClauseReadiness(forgedReadinessCandidate, ctxNatal.handle, readinessReq, 'P7-T01', null, opt).valid,
            false,
            `${label}: forged candidate must be rejected`,
        );
    }

    for (const nonPlainOpt of [
        suite.revokedObjProxy,
        suite.revokedArrProxy,
        suite.throwingProxy,
        suite.inheritedAuthOpt,
        suite.invalidProtoOpt,
        ['authority'],
    ]) {
        assert.equal(validateTemporalClauseReadiness(readinessBaseline, ctxNatal.handle, readinessReq, 'P7-T01', null, nonPlainOpt).valid, false);
    }

    assert.equal(validateTemporalClauseReadiness(suite.revokedObjProxy, ctxNatal.handle, readinessReq, 'P7-T01').valid, false);
    assert.equal(validateTemporalEvaluation(suite.revokedObjProxy, evalNatal.handle, evalReq).valid, false);
    assert.equal(validateTemporalEvaluation(evalBaseline, evalNatal.handle, evalReq, suite.revokedObjProxy).valid, true);
    assert.equal(suite.getTrapCount(), 0);
});

test('4. sharedTemporalDisplay: options.natalSynthesis own-data extraction & hostile boundary hardening', async () => {
    const suite = makeBoundaryAttackSuite([DK.D7_LN1, DK.OD_D3_TUHOA_AB, D7_ASSESS_V1_KEY]);

    // Genuine authority baseline & public hold
    const dispLive = evaluateSharedTemporalDisplay(BIRTH_1990, BASE_VIEW, { authority: liveAuthority });
    assert.equal(dispLive.ok, true);
    assert.equal(dispLive.luuThaiTue.adoption, 'OWNER_ADOPTED');
    assert.equal(dispLive.natalCitationOverlay.status, 'NOT_REQUESTED');

    const pubLive = evaluatePublicTemporalDisplaySurface(BIRTH_1990, BASE_VIEW, { authority: liveAuthority });
    assert.equal(pubLive.held, true);
    assert.equal(pubLive.d7AssessActive, false);
    assert.equal(pubLive.luuThaiTue, null);

    const envLive = buildSharedTemporalIntelligenceEnvelope(BIRTH_1990, BASE_VIEW, { authority: liveAuthority });
    assert.equal(envLive.ok, true);
    assert.equal(envLive.temporalAssessment.publicSurfaceBoundary.held, true);

    // Genuine authority + genuine releasedSynthesis natalSynthesis succeeds
    const realSynth = await buildReleasedSynthesis({ ...BIRTH_1990, name: '' }, { authority: liveAuthority });
    assert.equal(realSynth.ok, true);
    const dispWithSynth = evaluateSharedTemporalDisplay(BIRTH_1990, BASE_VIEW, {
        authority: liveAuthority,
        natalSynthesis: realSynth,
    });
    assert.equal(dispWithSynth.ok, true);
    assert.equal(dispWithSynth.natalCitationOverlay.status, 'AVAILABLE');
    assert.equal(dispWithSynth.natalCitationOverlay.synthesisDigest, realSynth.synthesisDigest);

    // Hostile authority / options fail closed across public surface & intelligence envelope
    for (const [label, opt] of suite.optionPayloads) {
        const pub = evaluatePublicTemporalDisplaySurface(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(pub.held, true, `${label}: public held`);
        assert.equal(pub.d7AssessActive, false, `${label}: d7AssessActive`);
        assert.equal(pub.luuThaiTue, null, `${label}: luuThaiTue suppressed`);
        assert.equal(pub.dv5Parallel, null, `${label}: dv5Parallel suppressed`);

        const env = buildSharedTemporalIntelligenceEnvelope(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(env.ok, false, `${label}: envelope ok=false`);
        assert.equal(env.temporalAssessment.publicSurfaceBoundary.held, true, `${label}: boundary held`);
    }

    // Hostile options.natalSynthesis with genuine liveAuthority must never throw or invoke getters/traps
    let synthTrapCount = 0;
    const synthTrip = (name) => {
        synthTrapCount += 1;
        throw new Error(`NATAL_SYNTH_TRAP:${name}`);
    };
    const getterOnOptions = { authority: liveAuthority };
    Object.defineProperty(getterOnOptions, 'natalSynthesis', {
        enumerable: true,
        get() { return synthTrip('options_natalSynthesis_getter'); },
    });
    const throwingPalace = Object.defineProperty({}, 'functionId', {
        enumerable: true,
        get() { return synthTrip('palace_functionId_getter'); },
    });
    const throwingWholeChart = Object.defineProperty({}, 'evidenceIndex', {
        enumerable: true,
        get() { return synthTrip('wholeChart_evidenceIndex_getter'); },
    });
    const validMinimalPalaces = realSynth.palaces.map((p) => ({
        functionId: p.functionId,
        structure: { branchId: p.structure.branchId },
        evidence: [],
    }));
    const synthProxy = new Proxy(realSynth, {
        get() { return synthTrip('synth_proxy_get'); },
        getOwnPropertyDescriptor() { return synthTrip('synth_proxy_gopd'); },
    });

    for (const [label, opt, expectedOverlayStatus] of [
        ['options_natalSynthesis_getter', getterOnOptions, 'NOT_EVALUABLE'],
        ['revoked_natalSynthesis_obj', { authority: liveAuthority, natalSynthesis: makeRevokedProxy({}) }, 'NOT_EVALUABLE'],
        ['revoked_natalSynthesis_arr', { authority: liveAuthority, natalSynthesis: makeRevokedProxy([]) }, 'NOT_EVALUABLE'],
        ['proxy_natalSynthesis', { authority: liveAuthority, natalSynthesis: synthProxy }, 'NOT_EVALUABLE'],
        ['inherited_natalSynthesis', { authority: liveAuthority, natalSynthesis: Object.create(realSynth) }, 'NOT_EVALUABLE'],
        ['invalid_proto_natalSynthesis', { authority: liveAuthority, natalSynthesis: Object.assign(new CustomAuthorityClass([]), { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, palaces: validMinimalPalaces }) }, 'NOT_EVALUABLE'],
        ['revoked_palaces_array', { authority: liveAuthority, natalSynthesis: { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, palaces: makeRevokedProxy([]) } }, 'NOT_EVALUABLE'],
        ['throwing_palace_getter', { authority: liveAuthority, natalSynthesis: { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, palaces: Array.from({ length: 12 }, () => throwingPalace) } }, 'NOT_EVALUABLE'],
        ['throwing_wholeChart_getter', { authority: liveAuthority, natalSynthesis: { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, palaces: validMinimalPalaces, wholeChart: throwingWholeChart } }, 'AVAILABLE'],
    ]) {
        const res = evaluateSharedTemporalDisplay(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(res.ok, true, `${label}: display remains ok`);
        assert.equal(res.natalCitationOverlay.status, expectedOverlayStatus, `${label}: overlay boundary status`);
        if (expectedOverlayStatus === 'AVAILABLE') {
            assert.equal(res.natalCitationOverlay.overlays.every((o) => o.crossPalaceDedupRefs.length === 0), true, `${label}: accessor evidenceIndex safely ignored`);
        }
        const env = buildSharedTemporalIntelligenceEnvelope(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(env.ok, true, `${label}: envelope remains ok`);
    }

    // Revoked Proxy birthInput / viewRequest fail closed
    const badInputPub = evaluatePublicTemporalDisplaySurface(suite.revokedObjProxy, BASE_VIEW, { authority: liveAuthority });
    assert.equal(badInputPub.ok, false);
    assert.equal(badInputPub.held, true);
    const badViewEnv = buildSharedTemporalIntelligenceEnvelope(BIRTH_1990, suite.revokedObjProxy, { authority: liveAuthority });
    assert.equal(badViewEnv.ok, false);

    assert.equal(synthTrapCount, 0);
    assert.equal(suite.getTrapCount(), 0);
});

test('5. D4 synthesis boundaries: genuine authority vs hostile Proxy/getter/inherited/forged/simulated/malformed options', async () => {
    const castChart = normalizedChartCastOf({ ...BIRTH_1990, name: '' }).chart;
    const axes6Plus1 = buildSixPlusOneAxesGeometry(castChart);
    const suite = makeBoundaryAttackSuite([DK.D4_A, DK.D4_ENTAILMENT_V1, 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1']);

    // Genuine authority baseline
    const p4Live = buildPhase4WholeChartIntelligence({
        chart: castChart,
        birth: BIRTH_1990,
        axes6Plus1,
        authority: liveAuthority,
    });
    assert.equal(p4Live.ok, true);
    assert.equal(p4Live.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4AActive, true);
    assert.equal(p4Live.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4EntailActive, true);
    assert.equal(p4Live.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4SummaryActive, false);
    assert.equal(p4Live.publicSummaryAuthorized, false);
    assert.equal(p4Live.publication, 'WITHHELD');

    const themesLive = buildControlledSevenThemesSynthesis({
        chart: castChart,
        birth: BIRTH_1990,
        axes6Plus1,
        authority: liveAuthority,
    });
    assert.equal(themesLive.ok, true);
    assert.equal(themesLive.d4SummaryActive, false);
    assert.equal(themesLive.publicSummaryAuthorized, false);
    assert.equal(themesLive.publication, 'WITHHELD');

    // Hostile standalone rawOpts to D4 synthesis boundaries (missing/revoked/proxy/getter/inherited/forged/simulated/malformed)
    for (const [label, rawOpts] of suite.optionPayloads) {
        const themesDirect = buildControlledSevenThemesSynthesis(rawOpts);
        assert.equal(themesDirect.d4SummaryActive, false, `${label}: themesDirect d4SummaryActive`);
        assert.equal(themesDirect.publicSummaryAuthorized, false, `${label}: themesDirect publicSummaryAuthorized`);
        assert.equal(themesDirect.publication, 'WITHHELD', `${label}: themesDirect publication`);

        const p4Direct = buildPhase4WholeChartIntelligence(rawOpts);
        assert.equal(p4Direct.ok, false, `${label}: p4Direct ok=false without valid chart`);
        assert.equal(p4Direct.status, 'NOT_EVALUABLE', `${label}: p4Direct status`);
        assert.equal(p4Direct.publication, 'WITHHELD', `${label}: p4Direct publication`);

        const d4Bridge = buildD4EntailmentBridge(rawOpts);
        assert.equal(d4Bridge.authorityActive, false, `${label}: d4Bridge authorityActive`);
        assert.equal(d4Bridge.publication, 'WITHHELD', `${label}: d4Bridge publication`);

        const d4Sum = buildD4TraceableSummary(rawOpts);
        assert.equal(d4Sum.authorityActive, false, `${label}: d4Sum authorityActive`);
        assert.equal(d4Sum.publicSummaryAuthorized, false, `${label}: d4Sum publicSummaryAuthorized`);

        assert.deepEqual(authorizePublicD4Summary(rawOpts), { availability: 'withheld', interpretation: null, method: 'NONE' });
    }

    // Hostile authority values alongside valid chart & birth
    for (const [label, auth] of [
        ['revoked_obj_proxy', suite.revokedObjProxy],
        ['revoked_arr_proxy', suite.revokedArrProxy],
        ['ordinary_auth_proxy', suite.ordinaryAuthorityProxy],
        ['throwing_proxy', suite.throwingProxy],
        ['forged_auth', suite.forgedAuth],
        ['simulated_auth', suite.simulatedAuth],
        ['invalid_proto', suite.invalidProtoInstance],
        ['malformed_nested', suite.malformedNestedOpt],
    ]) {
        const p4Neg = buildPhase4WholeChartIntelligence({
            chart: castChart,
            birth: BIRTH_1990,
            axes6Plus1,
            authority: auth,
        });
        assert.equal(p4Neg.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4AActive, false, `${label}: d4AActive`);
        assert.equal(p4Neg.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4EntailActive, false, `${label}: d4EntailActive`);
        assert.equal(p4Neg.publicSummaryAuthorized, false, `${label}: publicSummaryAuthorized`);
        assert.equal(p4Neg.publication, 'WITHHELD', `${label}: publication`);

        const themesNeg = buildControlledSevenThemesSynthesis({
            chart: castChart,
            birth: BIRTH_1990,
            axes6Plus1,
            authority: auth,
        });
        assert.equal(themesNeg.d4SummaryActive, false, `${label}: themes d4SummaryActive`);
        assert.equal(themesNeg.publicSummaryAuthorized, false, `${label}: themes publicSummaryAuthorized`);
    }

    // buildReleasedChartSynthesis & buildReleasedSynthesis reject revoked Proxy / throwing getters / inherited authority cleanly
    for (const [label, badOpt] of suite.optionPayloads) {
        const syncNeg = buildReleasedChartSynthesis(castChart, badOpt);
        assert.equal(syncNeg.ok, true, `${label}: buildReleasedChartSynthesis fails closed on untrusted authority`);
        assert.equal(syncNeg.wholeChart.d4Entailment.authorityActive, false, `${label}: d4Entailment inactive`);
        assert.equal(syncNeg.wholeChart.phase4WholeChartIntelligence.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4AActive, false, `${label}: p4 d4AActive false`);
        assert.equal(syncNeg.wholeChart.phase4WholeChartIntelligence.publicSummaryAuthorized, false, `${label}: p4 publicSummaryAuthorized false`);
        assert.equal(syncNeg.publication, 'WITHHELD');

        const asyncNeg = await buildReleasedSynthesis(BIRTH_1990, badOpt);
        assert.equal(asyncNeg.ok, true, `${label}: buildReleasedSynthesis does not crash on hostile options`);
        assert.equal(asyncNeg.wholeChart.d4Entailment.authorityActive, false, `${label}: async d4Entailment inactive`);
        assert.equal(asyncNeg.wholeChart.phase4WholeChartIntelligence.crossLayerCoherence.layer4ControlledSynthesisAndTemporal.d4AActive, false, `${label}: async p4 d4AActive false`);
        assert.equal(asyncNeg.publication, 'WITHHELD');
    }
    assert.equal(buildReleasedChartSynthesis(suite.revokedObjProxy).ok, false);
    assert.equal((await buildReleasedSynthesis(suite.revokedObjProxy)).ok, false);

    assert.equal(suite.getTrapCount(), 0, 'D4 synthesis boundaries must invoke zero Proxy traps or getters');
});
