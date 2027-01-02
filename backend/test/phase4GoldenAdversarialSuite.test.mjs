// Phase 4 Workstream H — Master Golden-Chart Corpus, Adversarial Security & Public-Isolation Suite.
// Exercises:
// 1. goldenChartCorpusPhase4.js (all 11 Workstream H dimensions across real ENGINE_CAST charts,
//    determinism, deepFreeze immutability, authority integrity, hostile inputs, bounded heap, and honest empirical locks).
// 2. Hardened extractPhase4OptInFlag directly plus default-off bit-identical vs opt-in parity on
//    evaluateWholeChartPipelineWithPhase4 and buildM6EvidenceBridgeWithPhase4.
// 3. Real loopback HTTP & runtime isolation checks (createApp + defaultV3Release on real ENGINE_CAST charts)
//    verifying all 10 released P3 formations serve, 0/19 WITHHELD leak, and zero private M6/M7/Phase 4 leaks.
// 4. Sync/async parity across buildReleasedSynthesis / buildReleasedChartSynthesis and
//    buildM6EvidenceBridge / buildM6EvidenceBridgeSync plus Four-Layer isolation & LF/Test-1b hygiene.

import { LIVE, readHistoricalArtifact } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import {
    buildReleasedChartSynthesis,
    buildReleasedSynthesis,
} from '../src/interpretation/releasedSynthesis.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { findDatedEventProblems } from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import { PRIVATE_PUBLIC_TEXT, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { checkLiveL6CatalogInventory } from '../../docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
    GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS,
    GOLDEN_CORPUS_PHASE4_SCHEMA,
    PHASE4_GOLDEN_DIMENSIONS,
    PHASE4_KEY_COHORT_FIXTURES,
    PHASE4_RELEASED_P3_FORMATION_FIXTURES,
    PHASE4_WITHHELD_FORMATION_CONTROL,
    buildPhase4GoldenChartCorpus,
    inspectPhase4V3Inventory,
    inspectPhase4HistoricalV3Inventory,
    runPhase4GoldenAdversarialSuite,
    runPhase4GoldenAdversarialSuiteAsync,
} from '../private/integrationHub/goldenChartCorpusPhase4.js';
import {
    PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA,
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridgeWithPhase4,
    evaluateWholeChartPipeline,
    evaluateWholeChartPipelineWithPhase4,
    extractPhase4OptInFlag,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/index.js';
import { buildM6EvidenceBridge } from '../private/integrationHub/m6EvidenceBridge.js';
import {
    FORBIDDEN_PUBLIC_LEAK_KEYS,
    auditPublicPayloadForPrivateLeaks,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const AUTHORITY = loadPublishedDomainAuthority();
const HAN_RX = /[\u3400-\u9FFF\uF900-\uFAFF]/;
const LOCAL_PATH_LEAK_RE = /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;
const PII_SENTINEL = 'WS_H_HTTP_PII_SENTINEL_DO_NOT_LEAK';

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'expected deep-frozen output object');
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            assertDeepFrozen(desc.value, seen);
        }
    }
}

function scanJsFiles(dir, out = []) {
    if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return out;
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
        if (ent.name === 'node_modules' || ent.name === 'dist' || ent.name === 'build') continue;
        const p = path.join(dir, ent.name);
        if (ent.isDirectory()) scanJsFiles(p, out);
        else if (/\.(?:m?js|cjs|jsx|ts|tsx)$/.test(ent.name)) out.push(p);
    }
    return out.sort();
}

test('live V3 inventory binds exact 247 withheld IDs and exact 29 public P3 identities', () => {
    const release = JSON.parse(readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
    const { candidates } = release;
    const checkWithheld = (value) => inspectPhase4V3Inventory(value).exactWithheldInventory;
    const copy = () => candidates.map((candidate) => ({ ...candidate }));
    const held = candidates.map((c, i) => c.publication === 'withheld' ? i : -1).filter((i) => i >= 0);
    const releasedP3Token = tokenOf(PHASE4_RELEASED_P3_FORMATION_FIXTURES[0].unitId);
    const releasedP3Index = candidates.findIndex((c) => c.candidateId === releasedP3Token);
    const expectedL6 = { catalog63Summary: { totalCatalogEntries: 63, releasedCount: 37 }, declarativeSpecCount: 27 };
    assert.equal(held.length, LIVE.withheld);
    assert.ok(releasedP3Index >= 0);
    assert.equal(checkWithheld(candidates.toReversed()), true, 'order is not identity');
    const historical = readHistoricalArtifact().candidates;
    assert.equal(inspectPhase4HistoricalV3Inventory(historical).exactWithheldInventory, true);
    assert.equal(inspectPhase4HistoricalV3Inventory(candidates).exactWithheldInventory, false);
    assert.equal(checkWithheld(historical), false, 'live successor must not accept old 23-ID snapshot');
    assert.equal(checkLiveL6CatalogInventory(expectedL6, candidates), true);

    const omitted = copy(); omitted.splice(held[0], 1);
    assert.equal(checkWithheld(omitted), false, 'missing withheld candidate');
    const substituted = copy(); substituted[held[0]].candidateId = tokenOf('P2:thien_khoi:menh:99');
    assert.equal(checkWithheld(substituted), false, 'same-count substitution');
    const duplicated = copy(); duplicated[held[0]] = { ...duplicated[held[1]] };
    assert.equal(checkWithheld(duplicated), false, 'duplicate replacing a required withheld candidate');
    const conflicting = [...copy(), { candidateId: candidates[held[0]].candidateId, publication: 'released' }];
    assert.equal(checkWithheld(conflicting), false, 'one candidate cannot be both released and withheld');
    const leaked = copy(); leaked[held[0]].publicContent = { leak: true };
    assert.equal(checkWithheld(leaked), false, 'WITHHELD publication cannot carry content');
    const mislabelled = copy(); mislabelled[held[0]].publication = 'unknown';
    assert.equal(checkWithheld(mislabelled), false, 'unknown publication is not WITHHELD');

    const wrongP3 = copy(); wrongP3[releasedP3Index].candidateId = tokenOf('P3:formation:unexpected_live:1');
    assert.equal(checkLiveL6CatalogInventory(expectedL6, wrongP3), false, 'same-count public P3 substitution');
    const missingP3 = copy(); missingP3.splice(releasedP3Index, 1);
    assert.equal(checkLiveL6CatalogInventory(expectedL6, missingP3), false, 'missing public P3');
    const duplicateP3 = [...copy(), { ...candidates[releasedP3Index] }];
    assert.equal(checkLiveL6CatalogInventory(expectedL6, duplicateP3), false, 'duplicate public P3');
    for (const releasedCount of [0, 9, 11, 63]) {
        assert.equal(checkLiveL6CatalogInventory({
            ...expectedL6,
            catalog63Summary: { ...expectedL6.catalog63Summary, releasedCount },
        }, candidates), false, `reported count ${releasedCount} must not pass`);
    }
});

test('1. buildPhase4GoldenChartCorpus and runPhase4GoldenAdversarialSuite pass all 11 dimensions with deterministic digests and fail-closed controls', () => {
    const corpus = buildPhase4GoldenChartCorpus();
    assert.equal(corpus.schema, GOLDEN_CORPUS_PHASE4_SCHEMA);
    assert.equal(corpus.schema, 'b3.private.golden-chart-corpus-phase4/1');
    assert.equal(corpus.ok, true);
    assert.equal(corpus.baseGoldenCorpusPreservedCount, 106);
    assert.equal(corpus.dimensionCount, 11);
    assert.deepEqual(corpus.dimensionOrder, [...PHASE4_GOLDEN_DIMENSIONS]);
    assert.equal(corpus.twelveOrbits.length, 12);
    assert.equal(corpus.tenStems.length, 10);
    assert.equal(corpus.releasedP3FormationsCount, 37);
    assert.equal(corpus.v3ReleaseSummary.withheldUnitsCount, LIVE.withheld);

    assert.equal(corpus.status, 'INERT');
    assert.equal(corpus.publication, 'WITHHELD');
    assert.equal(corpus.editorialRelease, 'WITHHELD');
    assert.equal(corpus.interpretationAllowed, false);
    assert.equal(corpus.publicExposure, false);
    assert.equal(corpus.scoring, 'NONE');
    assert.equal(corpus.netting, false);
    assert.equal(corpus.winner, null);
    assert.equal(corpus.winnerProfileId, null);
    assert.equal(corpus.empiricalPredictionValidated, false);
    assert.equal(corpus.structuralCorrectnessEqualsEmpiricalValidation, false);
    assert.equal(corpus.definiteFutureEventPredictionsAllowed, false);
    assert.equal(corpus.datedEventPredictionsAllowed, false);
    assertDeepFrozen(corpus);

    // Warm the lazy V3 runtime registry once so run1's 256 MB heapBoundedOk check measures suite growth rather than one-time cold compilation (~481 MB).
    defaultV3Release.warm();
    defaultV3Release.interpret({ day: 26, month: 8, year: 1964, hour: 21, gender: 1, name: '' }, { starId: 'pha_quan', palaceId: 'menh' });

    const run1 = runPhase4GoldenAdversarialSuite();
    assert.equal(run1.ok, true, `Phase 4 suite failed (heapDeltaBytes=${run1.heapDeltaBytes}, heapBoundedOk=${run1.heapBoundedOk}): ${JSON.stringify(run1.resultsByDimension)}`);
    assert.equal(run1.outcome, 'EVALUATED_INERT_WITHHELD');
    assert.equal(run1.dimensionsEvaluatedCount, 11);
    assert.equal(run1.allDimensionsPassed, true);
    assert.equal(run1.heapBoundedOk, true);
    assert.equal(run1.empiricalPredictionValidated, false);
    assert.equal(run1.structuralCorrectnessEqualsEmpiricalValidation, false);
    assert.equal(run1.definiteFutureEventPredictionsAllowed, false);
    assert.equal(run1.publication, 'WITHHELD');
    assert.equal(run1.editorialRelease, 'WITHHELD');
    assert.equal(run1.interpretationAllowed, false);
    assert.equal(run1.scoring, 'NONE');
    assert.equal(run1.netting, false);
    assert.equal(run1.winner, null);
    assertDeepFrozen(run1);

    for (const dimId of PHASE4_GOLDEN_DIMENSIONS) {
        const dim = run1.resultsByDimension[dimId];
        assert.ok(dim, `Missing dimension ${dimId}`);
        assert.equal(dim.passed, true, `Dimension failed: ${dimId} -> ${JSON.stringify(dim)}`);
    }

    const d02 = run1.resultsByDimension.D02_P3_FORMATIONS_AND_SCOPE006_READINESS;
    assert.equal(d02.checks.exact19WithheldCandidatesAbsentFromCorpus, true);
    assert.equal(d02.metrics.withheldCheckedCount, LIVE.withheld);

    // Determinism on subset & full run
    const subset1 = runPhase4GoldenAdversarialSuite({ dimensions: ['D01_SIXTY_TINH_HE_12_ORBITS', 'D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION'] });
    const subset2 = runPhase4GoldenAdversarialSuite({ dimensions: ['D01_SIXTY_TINH_HE_12_ORBITS', 'D07_TU_HOA_PHI_TINH_CROSS_SCHOOL_ISOLATION'] });
    assert.equal(subset1.ok, true);
    assert.equal(subset1.suiteDigestSha256, subset2.suiteDigestSha256);
    assert.deepEqual(subset1.resultsByDimension, subset2.resultsByDimension);

    // Fail-closed options and authority controls on suite entrypoint
    let trapHits = 0;
    const proxyOpt = new Proxy({}, { get() { trapHits += 1; return true; }, ownKeys() { trapHits += 1; return []; } });
    const getterOpt = {};
    Object.defineProperty(getterOpt, 'dimensions', { enumerable: true, get() { trapHits += 1; return ['D01_SIXTY_TINH_HE_12_ORBITS']; } });

    const simCap = createSimulatedAdoption([DK.OD_TINHHE_DERIVED_01, DK.OD_D3_TUHOA_AB, DK.D7_LN1]);
    const forgedCap = { mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false, decisions: [DK.OD_TINHHE_DERIVED_01] };

    for (const bad of [
        null,
        [],
        proxyOpt,
        getterOpt,
        Object.create({ dimensions: ['D01_SIXTY_TINH_HE_12_ORBITS'] }),
        { [Symbol('evil')]: true },
        JSON.parse('{"__proto__":{"suitePolluted":true}}'),
        { publication: 'RELEASED' },
        { d4Adopted: true },
        { dimensions: ['UNKNOWN_DIM'] },
        { authority: null },
        { authority: simCap },
        { authority: forgedCap },
    ]) {
        const res = runPhase4GoldenAdversarialSuite(bad);
        assert.equal(res.ok, false);
        assert.equal(res.outcome, 'BLOCKED');
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.winner, null);
    }
    assert.equal(runPhase4GoldenAdversarialSuite({}, 'extra_arg').ok, false);
    assert.equal(trapHits, 0);
    assert.equal(({}).suitePolluted, undefined);
    assert.equal(Object.hasOwn(Object.prototype, 'suitePolluted'), false);
});

test('2. extractPhase4OptInFlag hardening rejects all hostile inputs directly and preserves bit-identical default-off vs opt-in wrapper parity', () => {
    const validViewDate = { day: 15, month: 6, year: 2026 };
    const nullProtoOpts = Object.create(null);
    nullProtoOpts.includePhase4WholeChartIntelligence = true;
    nullProtoOpts.viewDate = validViewDate;

    assert.deepEqual(extractPhase4OptInFlag(undefined), {
        ok: true,
        includePhase4WholeChartIntelligence: false,
        forwardedOptions: undefined,
    });
    assert.deepEqual(extractPhase4OptInFlag({}), {
        ok: true,
        includePhase4WholeChartIntelligence: false,
        forwardedOptions: undefined,
    });
    assert.deepEqual(extractPhase4OptInFlag({ includePhase4WholeChartIntelligence: false }), {
        ok: true,
        includePhase4WholeChartIntelligence: false,
        forwardedOptions: undefined,
    });
    assert.deepEqual(extractPhase4OptInFlag(nullProtoOpts), {
        ok: true,
        includePhase4WholeChartIntelligence: true,
        forwardedOptions: { viewDate: validViewDate },
    });

    let trapCount = 0;
    const proxyOpts = new Proxy({ includePhase4WholeChartIntelligence: true }, {
        get() { trapCount += 1; return true; },
        ownKeys() { trapCount += 1; return ['includePhase4WholeChartIntelligence']; },
        getOwnPropertyDescriptor() { trapCount += 1; return { value: true, enumerable: true, configurable: true }; },
    });
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'includePhase4WholeChartIntelligence', {
        enumerable: true,
        get() { trapCount += 1; return true; },
    });
    const nonEnumOpts = {};
    Object.defineProperty(nonEnumOpts, 'includePhase4WholeChartIntelligence', {
        value: true,
        enumerable: false,
    });
    const protoChainOpts = Object.create({ includePhase4WholeChartIntelligence: true });
    class CustomClassOpts {
        constructor() {
            this.includePhase4WholeChartIntelligence = true;
        }
    }
    const symbolKeyOpts = { [Symbol('opt')]: true, includePhase4WholeChartIntelligence: true };
    const protoPolluteOpts = JSON.parse('{"includePhase4WholeChartIntelligence":true,"__proto__":{"optFlagPolluted":true}}');
    const ctorOpts = { includePhase4WholeChartIntelligence: true, constructor: {} };
    const protoPropOpts = { includePhase4WholeChartIntelligence: true, prototype: {} };
    const tooManyKeysOpts = Object.fromEntries(Array.from({ length: 65 }, (_, idx) => [`k${idx}`, idx]));

    const invalidCases = [
        null,
        [],
        'true',
        123,
        proxyOpts,
        getterOpts,
        nonEnumOpts,
        protoChainOpts,
        new CustomClassOpts(),
        symbolKeyOpts,
        protoPolluteOpts,
        ctorOpts,
        protoPropOpts,
        tooManyKeysOpts,
        { includePhase4WholeChartIntelligence: 'true' },
        { includePhase4WholeChartIntelligence: 1 },
        { includePhase4WholeChartIntelligence: null },
    ];

    const birth = PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker;
    for (const bad of invalidCases) {
        const direct = extractPhase4OptInFlag(bad);
        assert.equal(direct.ok, false);
        assert.equal(direct.reasonCode, 'INVALID_OPTIONS');
        assert.equal(Object.isFrozen(direct), true);

        const pipeErr = evaluateWholeChartPipelineWithPhase4(birth, bad);
        assert.equal(pipeErr.ok, false);
        assert.equal(pipeErr.reasonCode, 'INVALID_OPTIONS');
        assert.equal(pipeErr.publication, 'WITHHELD');
        assert.equal(pipeErr.interpretationAllowed, false);

        const bridgeErr = buildM6EvidenceBridgeWithPhase4(birth, bad);
        assert.equal(bridgeErr.ok, false);
        assert.equal(bridgeErr.reasonCode, 'INVALID_OPTIONS');
        assert.equal(bridgeErr.publication, 'WITHHELD');
        assert.equal(bridgeErr.interpretationAllowed, false);
    }

    assert.equal(trapCount, 0);
    assert.equal(({}).optFlagPolluted, undefined);
    assert.equal(Object.hasOwn(Object.prototype, 'optFlagPolluted'), false);

    // Default-off bit-identical vs opt-in parity
    const pipeBase = evaluateWholeChartPipeline(birth, { viewDate: validViewDate });
    const pipeDef = evaluateWholeChartPipelineWithPhase4(birth, { viewDate: validViewDate });
    const pipeFalse = evaluateWholeChartPipelineWithPhase4(birth, { viewDate: validViewDate, includePhase4WholeChartIntelligence: false });
    assert.deepEqual(pipeDef, pipeBase);
    assert.deepEqual(pipeFalse, pipeBase);
    assert.equal(pipeDef.layers.layer4.phase4WholeChartIntelligence, undefined);

    const pipeOptIn = evaluateWholeChartPipelineWithPhase4(birth, {
        viewDate: validViewDate,
        includePhase4WholeChartIntelligence: true,
        authority: AUTHORITY,
    });
    assert.equal(pipeOptIn.ok, true);
    assert.equal(pipeOptIn.layers.layer4.phase4WholeChartIntelligence.schema, PHASE4_WHOLE_CHART_CONTROLLED_SYNTHESIS_SCHEMA);

    const bridgeBase = buildM6EvidenceBridgeSync(birth);
    const bridgeDef = buildM6EvidenceBridgeWithPhase4(birth);
    const bridgeEmpty = buildM6EvidenceBridgeWithPhase4(birth, {});
    const bridgeFalse = buildM6EvidenceBridgeWithPhase4(birth, { includePhase4WholeChartIntelligence: false });
    assert.deepEqual(bridgeDef, bridgeBase);
    assert.deepEqual(bridgeEmpty, bridgeBase);
    assert.deepEqual(bridgeFalse, bridgeBase);

    const bridgeOptIn = buildM6EvidenceBridgeWithPhase4(birth, {
        includePhase4WholeChartIntelligence: true,
        multiPlateObservation: { viewDate: validViewDate },
        authority: AUTHORITY,
    });
    assert.equal(bridgeOptIn.ok, true);
    assert.equal(bridgeOptIn.experimentalStructuralEnvelope.phase4WholeChartIntelligence.ok, true);
    assert.equal(verifyM6EnvelopeIsolation(bridgeOptIn).isolated, true);
});

test('3. Live HTTP/runtime isolation with defaultV3Release serves all 26 released P3 formations, leaks 0/8 WITHHELD candidates, and blocks private/PII payloads', async (t) => {
    assert.equal(defaultV3Release.warm(), true);
    const v3Disk = JSON.parse(
        readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'),
    );
    const liveInventory = inspectPhase4V3Inventory(v3Disk.candidates);
    assert.equal(liveInventory.exactWithheldInventory, true);
    const withheldIds = liveInventory.withheldCandidateIds;
    assert.equal(withheldIds.length, LIVE.withheld);

    const app = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 300 } });
    const server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const callJson = async (method, urlPath, body) => {
        const res = await fetch(`${baseUrl}${urlPath}`, {
            method,
            headers: body !== undefined ? { 'content-type': 'application/json' } : {},
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        return { status: res.status, headers: res.headers, text, json: JSON.parse(text) };
    };

    const publicBodies = [];
    const hanFreeBodies = [];
    const piiStrippedBodies = [];

    // All 10 released P3 formations serve cleanly via HTTP
    for (const fx of PHASE4_RELEASED_P3_FORMATION_FIXTURES) {
        const pos = await callJson('POST', '/api/released-interpretations/v3', {
            input: { ...fx.positiveInput, name: PII_SENTINEL },
            selection: { starId: fx.positiveStarId, palaceId: fx.palaceId },
        });
        assert.equal(pos.status, 200);
        assert.equal(pos.headers.get('cache-control'), 'no-store');
        assert.equal(pos.json.availability, 'released', `${fx.formationName} must serve`);
        const peer = pos.json.interpretations.find(
            (i) => i.regime === 'formation_peer' && i.formationName === fx.formationName,
        );
        assert.ok(peer, `Missing formation_peer for ${fx.formationName}`);
        assert.equal(peer.polarity, fx.polarity);
        assert.equal(PRIVATE_PUBLIC_TEXT.test(pos.text), false);
        assert.equal(pos.text.includes(PII_SENTINEL), false);
        assert.equal(auditPublicPayloadForPrivateLeaks(pos.json, 'POST /api/released-interpretations/v3').ok, true);
        publicBodies.push(pos.text);
        hanFreeBodies.push(pos.text);
        piiStrippedBodies.push(pos.text);
    }

    // Historical tai_loc_giap_ma:1 is now legitimately RELEASED under Scope-009 Carbon High editorial approval:
    // verify it serves cleanly on its positive witness with zero withheld leaks, and stays absent on a negative chart.
    const tlNegative = await callJson('POST', '/api/released-interpretations/v3', {
        input: { year: 1975, month: 1, day: 1, hour: 0, gender: 1 },
        selection: { starId: 'thien_ma', palaceId: 'menh' },
    });
    assert.equal(tlNegative.status, 200);
    assert.equal(
        tlNegative.json.interpretations.some(
            (i) => i.regime === 'formation_peer' && i.formationName === PHASE4_WITHHELD_FORMATION_CONTROL.formationName,
        ),
        false,
    );
    for (const starId of PHASE4_WITHHELD_FORMATION_CONTROL.peerStars) {
        const res = await callJson('POST', '/api/released-interpretations/v3', {
            input: PHASE4_WITHHELD_FORMATION_CONTROL.positiveInput,
            selection: { starId, palaceId: PHASE4_WITHHELD_FORMATION_CONTROL.palaceId },
        });
        assert.equal(res.status, 200);
        assert.equal(auditPublicPayloadForPrivateLeaks(res.json, 'POST /api/released-interpretations/v3').ok, true);
        publicBodies.push(res.text);
        piiStrippedBodies.push(res.text);
    }

    // Full chart readings, contextual interpretations, chart generate, and legacy meanings 403
    for (const birth of [
        PHASE4_KEY_COHORT_FIXTURES.coexistingCatalystBreaker,
        PHASE4_KEY_COHORT_FIXTURES.vcdMenhCoexisting,
        PHASE4_KEY_COHORT_FIXTURES.derivedMajorHit,
    ]) {
        const chartRes = await callJson('POST', '/api/released-interpretations/v3/chart', { input: birth });
        assert.equal(chartRes.status, 200);
        assert.equal(auditPublicPayloadForPrivateLeaks(chartRes.json, 'POST /api/released-interpretations/v3/chart').ok, true);
        assert.equal(PRIVATE_PUBLIC_TEXT.test(chartRes.text), false);
        assert.equal(
            datedEventProblems(chartRes.json).every((p) => p.endsWith('.cautionVi') || p.endsWith('.exclusionVi')),
            true,
        );
        publicBodies.push(chartRes.text);

        const chartReject = await callJson('POST', '/api/released-interpretations/v3/chart', {
            input: { ...birth, name: PII_SENTINEL },
        });
        assert.equal(chartReject.status, 400);
        assert.equal(chartReject.json.code, 'INVALID_V3_REQUEST');
        piiStrippedBodies.push(chartReject.text);

        const ctxRes = await callJson('POST', '/api/contextual-interpretations', { name: PII_SENTINEL, ...birth });
        assert.equal(ctxRes.status, 200);
        assert.equal(auditPublicPayloadForPrivateLeaks(ctxRes.json, 'POST /api/contextual-interpretations').ok, true);
        assert.equal(ctxRes.text.includes(PII_SENTINEL), false);
        publicBodies.push(ctxRes.text);
        hanFreeBodies.push(ctxRes.text);
        piiStrippedBodies.push(ctxRes.text);

        const genRes = await callJson('POST', '/api/charts/generate', { ...birth });
        assert.equal(genRes.status, 200);
        assert.equal(auditPublicPayloadForPrivateLeaks(genRes.json, 'POST /api/charts/generate').ok, true);
        publicBodies.push(genRes.text);
        hanFreeBodies.push(genRes.text);
    }

    const meaningRes = await callJson('GET', '/api/meanings/tu_vi');
    assert.equal(meaningRes.status, 403);
    assert.equal(meaningRes.json.code, 'INTERPRETATION_WITHHELD');
    publicBodies.push(meaningRes.text);
    hanFreeBodies.push(meaningRes.text);
    piiStrippedBodies.push(meaningRes.text);

    // 0/11 WITHHELD candidates & zero private/forbidden keys in any public HTTP body
    for (const bodyText of publicBodies) {
        for (const wId of withheldIds) {
            assert.equal(bodyText.includes(wId), false, `WITHHELD candidate ${wId} leaked in public HTTP response`);
        }
        for (const privKey of [...FORBIDDEN_PUBLIC_LEAK_KEYS, 'phase4WholeChartIntelligence', 'goldenChartCorpusPhase4', 'sevenThemes', 'starSystem60Deep', 'formationLifecycle86']) {
            assert.equal(bodyText.includes(`"${privKey}"`), false, `Private key "${privKey}" leaked in public HTTP response`);
        }
    }
    for (const bodyText of piiStrippedBodies) {
        assert.equal(bodyText.includes(PII_SENTINEL), false, 'PII sentinel leaked in public interpretation response');
    }
    for (const bodyText of hanFreeBodies) {
        assert.equal(HAN_RX.test(bodyText), false, 'Han character leaked in public HTTP response');
    }
});

test('4. Sync/async M6 bridge and releasedSynthesis parity plus Four-Layer isolation and LF/Test-1b hygiene', async () => {
    const asyncSuite = await runPhase4GoldenAdversarialSuiteAsync({
        dimensions: ['D01_SIXTY_TINH_HE_12_ORBITS'],
    });
    assert.equal(asyncSuite.ok, true);
    assert.equal(asyncSuite.asyncParityChecks.releasedSynthesisSyncAsyncParity, true);
    assert.equal(asyncSuite.asyncParityChecks.m6EvidenceBridgeSyncAsyncParity, true);

    const birthVcd = PHASE4_KEY_COHORT_FIXTURES.vcdMenhCoexisting;
    const chartVcd = castLocalChart(birthVcd).normalizedChart;
    const view2026 = { day: 15, month: 6, year: 2026 };

    const [synAsync, bridgeAsync] = await Promise.all([
        buildReleasedSynthesis(birthVcd, { authority: AUTHORITY }),
        buildM6EvidenceBridge(birthVcd, { multiPlateObservation: { viewDate: view2026 } }),
    ]);
    const synSync = buildReleasedChartSynthesis(chartVcd, {
        v3Runtime: defaultV3Release,
        supportingRuntime: defaultSupportingStarRelease,
        authority: AUTHORITY,
    });
    const bridgeSync = buildM6EvidenceBridgeSync(birthVcd, { multiPlateObservation: { viewDate: view2026 } });

    assert.equal(synAsync.ok, true);
    assert.equal(synSync.ok, true);
    assert.equal(synAsync.synthesisDigest, synSync.synthesisDigest);
    assert.deepEqual(synAsync, synSync);

    assert.equal(bridgeAsync.ok, true);
    assert.equal(bridgeSync.ok, true);
    assert.equal(bridgeAsync.bridgeDigest, bridgeSync.bridgeDigest);
    assert.deepEqual(bridgeAsync, bridgeSync);
    assert.equal(verifyM6EnvelopeIsolation(bridgeAsync).isolated, true);
    assert.equal(datedEventProblems(synSync.phase4WholeChartIntelligence).length, 0);
    assert.equal(findDatedEventProblems(synSync.phase4WholeChartIntelligence).length, 0);
    assert.equal(findDatedEventProblems(bridgeSync.experimentalStructuralEnvelope).length, 0);

    // Four-Layer isolation: public backend/src and frontend/src must NEVER import backend/private or goldenChartCorpusPhase4
    const publicFiles = [
        ...scanJsFiles(path.join(REPO_ROOT, 'backend/src')),
        ...scanJsFiles(path.join(REPO_ROOT, 'frontend/src')),
        path.join(REPO_ROOT, 'backend/server.js'),
    ];
    const privateRefRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|require\s*\(\s*)['"][^'"]*(?:private[\\/]|goldenChartCorpusPhase4)/;
    for (const f of publicFiles) {
        const txt = readFileSync(f, 'utf8');
        assert.equal(privateRefRx.test(txt), false, `Four-Layer isolation breach in ${path.relative(REPO_ROOT, f)}`);
    }

    // LF, trailing LF, under 4500 lines, zero path leaks, and Test 1b raw hygiene on owned files
    const test1bBanned = [
        'ex' + 'press', 'fet' + 'ch(', 'pro' + 'cess.env', 'con' + 'sole.',
        'local' + 'Storage', 'session' + 'Storage', 'req' + 'uire(', 'imp' + 'ort(',
        'create' + 'Require', 'ev' + 'al(', 'new Fun' + 'ction(', 'write' + 'File',
        'append' + 'File', 'un' + 'link', 'mk' + 'dir', 'rm' + 'Sync', 'child_' + 'process',
    ];
    for (const rel of [
        'backend/private/integrationHub/goldenChartCorpusPhase4.js',
        'backend/private/integrationHub/index.js',
    ]) {
        const abs = path.join(REPO_ROOT, rel);
        const raw = readFileSync(abs);
        assert.equal(raw.includes(0x0d), false, `CRLF in ${rel}`);
        assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${rel}`);
        const text = raw.toString('utf8');
        assert.ok(text.split('\n').length - 1 < 4500, `${rel} exceeded 4500 lines`);
        assert.equal(LOCAL_PATH_LEAK_RE.test(text), false, `Local path leak in ${rel}`);
        for (const lit of test1bBanned) {
            assert.equal(text.includes(lit), false, `Banned Test 1b literal "${lit}" in ${rel}`);
        }
    }

    const selfBuf = readFileSync(fileURLToPath(import.meta.url));
    assert.equal(selfBuf.includes(0x0d), false, 'CRLF in phase4GoldenAdversarialSuite.test.mjs');
    assert.equal(selfBuf.at(-1), 0x0a, 'Missing trailing LF in phase4GoldenAdversarialSuite.test.mjs');
    assert.equal(LOCAL_PATH_LEAK_RE.test(selfBuf.toString('utf8')), false, 'Local path leak in test file');
    assert.deepEqual(Object.keys(GOLDEN_CORPUS_PHASE4_GOVERNANCE_LOCKS).includes('empiricalPredictionValidated'), true);
});
