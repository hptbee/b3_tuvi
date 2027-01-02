// [Anti3][Integration] Wave 25 Cohort 4 Integration Hardening, Cache & Context Lifecycle,
// M6/M7 Consistency, Cumulative Witnesses (#989 62 + #1001 18 + Anti 2), Hostile Security QA,
// Public/Private HTTP Isolation, and Readiness Handoffs Test Suite (Workstreams F, G, H).
// Zero wall-clock flakiness: performance/benchmark runs live inside build-and-verify.mjs only.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { createInertSpecProbeToken } from '../private/formationsV3Ext/index.js';
import * as integrationHub from '../private/integrationHub/index.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
    auditM6M7ConsistencyOnChartAsync,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    createTemporalEvalContext,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateDaiVanAndTrangSinhProfileWithContext,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTieuVanAndLuuTinhOverlayWithContext,
    evaluateTrungChauThreePlateOverlay,
    evaluateTrungChauThreePlateOverlayWithContext,
    getContextNatalRecord,
    getContextTemporalEvaluation,
} from '../private/phiTinh/index.js';
import {
    REQUIRED_WAVE24_BARREL_EXPORTS,
    checkFileLfAndPathHygiene,
    collectForbiddenEvaluativeKeys,
    exactAnd,
    runLiveHttpIsolationGuard,
    runStaticIsolationScan,
    sha256Canonical,
} from '../../docs/engineering/research-wave24/integration-and-verification/build-and-verify.mjs';
import {
    ANTI1_HANDOFF_PATH,
    ARTIFACT_PATH,
    ARTIFACT_SCHEMA,
    EXPECTED_WAVE25_PINS,
    READINESS_MATRIX_PATH,
    README_PATH,
    RELATIVE_PATHS,
    REPO_ROOT,
    REQUIRED_WAVE25_BARREL_EXPORTS,
    buildWave25IntegrationAndReadinessArtifact,
    runSevenChartBenchmark,
} from '../../docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs';
import { verifyHistoricalJsonDigest } from '../../scripts/qa/liveReleaseInvariants.mjs';
import {
    assertWave25ReconstructionIdentity, assertWave25Fingerprint, verifyFrozenWave25Bytes, verifyHistoricalWave25,
} from '../scripts/testSupport/wave25HistoricalReconstruction.mjs';

const __filename = fileURLToPath(import.meta.url);
const SAMPLE_BIRTH = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const SAMPLE_BIRTH_B = Object.freeze({ day: 15, month: 6, year: 1991, hour: 8, gender: 1 });
const SAMPLE_VIEW_DATE = Object.freeze({ day: 15, month: 6, year: 2026 });
const SAMPLE_VIEW_DATE_B = Object.freeze({ day: 1, month: 6, year: 2027 });

// Exact historical REV87 evidence stored at accepted aa0bba10 (replayed on
// its proven pre-rebase source tree by verifyHistoricalWave25) and the audited Scope009
// successor at accepted d5412eb8 / origin/main 0f96d3ff. Independent Node22 replay
// of both complete 7x2 outputs (including the benchmark warmup) established that
// Layer1/2/3 and every substantive Layer4 field are identical; only the 12
// Scope009 keys in liveV3AuthoritySync (68 -> 80) and the opt-in diagnostic,
// plus their dependent digests, changed. This is not an authority grant.
const HISTORICAL_ARTIFACT_LF_SHA = '19b8b53fd179b8325cd099a88209e66352ee615b9f2842fb5466480f9b2ee362';
const HISTORICAL_ARTIFACT_DIGEST = '0eedcabc795be47488deadc0bcf11decee6a48126fc863c183a0961891797de8';
const HISTORICAL_VECTOR_DIGEST = '14501bda76a70a57f578355dda9f23364371373c8355f853b63f530d1dee78d1';
const LIVE_VECTOR_DIGEST = 'eb0e7d7125745b3eb7df6975fb5bb55945fc77431842521f31f0038e097ae160';
const F06_HISTORICAL_REPORT = '00bfc9d4906e33c87875a06e880ab0f0eae30d699d5dfefee6f9784760f9e78c';
// Exact R23 independently replayed Scope009 M6/M7 successor; see verify-live-successor.mjs.
const F06_SCOPE009_REPORT = 'dd8cd316295e1718eb876732e203c09d0d0cb5aa7923bc205904c157151ce217';
const SCOPE009_VECTOR = [
    ['W12-C01-SAME-PALACE-COUNTERVAILING', 'c202061cff0160c0bec10988a384bf4890b803f1ce4dd28d51aa84d6d496c71a', 'e770d7ae2127cde4084fa319506fa69671e268e74d34093b3d7b079088433213', 'cb0390e03ea25a4b150afcd6636d5693ee08fae3f6a2ce18a5cec287d737d694'],
    ['W12-C02-CROSS-PALACE-COUNTERVAILING-VCD', '55ab2b4ca15f764aea6dabe81567013751aec6e273f7cd98bf98e11248d42c6c', 'b56b55d74c252990688697481c863af722106fc3d0946cc24ea879e676043ded', '7d9393610ab1dc7a0028b4f7b0e2181f05dd87911ecaac9b1b5b92fc9c48e78a'],
    ['W12-C03-MENH-THAN-COLOCATED', '899e98964306d0a96455ef93377e62eee18dfacec45444e69c39cd61e322484a', 'b3df6dd065cdd2e69a1e1f7f18970254a1ee604602bf584575942e400127962b', 'edf1e5c97ddaa87ecab0c21920663df8c7fd54a4e71aec3e97eea61b0139667b'],
    ['W12-C04-FULL-PHUC-TAI-QUAN-TRIAD', 'cef03144a0ab95748713069d074cca3831c70e0ae2712969d7d0257c1936eb1a', '0b1492849596657266b0bb267a429650ccf12b01b7e2ce7389aa9dd53b9dad7e', '2d56eec6d365b536eda92cefa78ed693636bc13408153e98c2bbc382bf60e5a8'],
    ['W12-C05-1984-UTC-SENSITIVE-WINDOW', 'f8ceee1b750b8e46914fb8a8dc694f58f8f8753e9cdc9e3ca719b37d97f67931', '8575b8c2fce864957d0b358ff3775a633dcaad0e1b0a4fd8ec4923d435561a1d', '532c61dd43946a24e8dee0b844dda06d40c11cd350b639915359fca1b8bf4f5e'],
    ['W12-C06-1990-LEAP-DAYS-1-TO-14', '705f1bd36e7bbc12477b6143d05fc5c40b5bbdf32e3d012a8e69d18f14c46dca', '7e0717c1508b8a3d7b4aec492e29702b8f254881ada1801e9c712cb156284d9b', '556a81299efd7f9a98a1e800645302396dde5938ee3f40d808a583d78200b06a'],
    ['W12-C07-PRE-TET-BOUNDARY-VIEW', 'a514725accff5e955c86da8b965b820105063630dd12ba7981669415809816a1', '1b88ea24cfaf85b97d2bd5254f25f16a42c3a69a9829e1055fae980525dbe14f', 'ac49e37d0a624deb402fe90e4228b911e9b44f586f32ebd1554192b0696be097'],
].map(([caseId, chartDigest, defaultOffResultDigest, allOptInResultDigest]) => Object.freeze({
    caseId, chartDigest, defaultOffResultDigest, allOptInResultDigest, layer1DigestInvariant: true,
}));
Object.freeze(SCOPE009_VECTOR);

// Exact private Phase13 draft snapshot, not accepted-public successor. The
// independent 814a657d 7x2 replay preserved all default modes, all Layer1/2/3,
// and all non-opt-in Layer4 fields byte-for-byte against d5412eb8. Each opt-in
// pair differed only by five exact existing REV88 WIP records' attribution,
// contentDigest/sourceDisclosure binding, canonical claim re-key/order,
// source attribution list, and dependent digests. The 224 additions stay
// identity-only withheld; neither this vector nor the 60 WIP revisions grant
// review, source/rights approval or publication.
const PHASE13_DRAFT_VECTOR_DIGEST = '8cb772292d7970d8ce6bbc29701ad5eb7a2dfd85e6422369632f92807f332425';
const PHASE13_DRAFT_F06_REPORT = 'f776b7387cf313da61791543be4a2bdb225390de9d667ef9aec9094006d8f845';
const PHASE13_DRAFT_OPT_IN = Object.freeze([
    '99d2c05e8763635fb1cb4f1bfc7f016e4a47f610c106eab0ddba5c10ba937a76',
    'accf3e3fdc233a01f83ff7bec4085aa656fe61d3260930fa693b12ad5cfdcd5f',
    '049321b7bea7f26928d00bd49e3345b493b83acf2c00980057bf034d86e9a10a',
    '026aa0d2cc1ba12a99a90425db2b06a224befcb90ff2b77e1709642fb4feccbe',
    '707e523def68b6c4a00ec15c9b6bf80507b106305fc5bcacfca94081f1a84e64',
    'af08cf3d55677a5fd3354c2c145092b4b74f98d4d28a21042c129b9d690512cf',
    '80339cff1beccc0f7eff5ebc572aba78ea0af8420ef64b1c5bc1769b6e899392',
]);
const PHASE13_DRAFT_VECTOR = Object.freeze(SCOPE009_VECTOR.map((row, index) =>
    Object.freeze({...row, allOptInResultDigest: PHASE13_DRAFT_OPT_IN[index]})));
const EXACT_SCOPE009 = Object.freeze({ vector: SCOPE009_VECTOR, digest: LIVE_VECTOR_DIGEST, f06: F06_SCOPE009_REPORT });
const EXACT_PHASE13_DRAFT = Object.freeze({ vector: PHASE13_DRAFT_VECTOR, digest: PHASE13_DRAFT_VECTOR_DIGEST, f06: PHASE13_DRAFT_F06_REPORT });
function selectExactLiveSnapshot(artifactSha, ledgerSha) {
    if (artifactSha === '1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840'
        && ledgerSha === '4547ada7022516fb11b4cae87357264f6a663a0338c9c1f1b88613caabbac600') return EXACT_SCOPE009;
    if (artifactSha === 'db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2'
        && ledgerSha === '5a3ab98a9c6a46075e5c368b1f79f5c2b87491f3344a16907b133ac774b5afbb') return EXACT_PHASE13_DRAFT;
    assert.fail('explicit Wave25 reconciliation required for artifact/ledger identity');
}


function authenticateHistoricalWave25(raw) {
    assert.equal(createHash('sha256').update(raw).digest('hex'), HISTORICAL_ARTIFACT_LF_SHA, 'historical Wave25 raw bytes');
    const historical = JSON.parse(raw.toString('utf8'));
    assert.equal(historical.artifactSha256, HISTORICAL_ARTIFACT_DIGEST);
    assert.equal(verifyHistoricalJsonDigest(historical, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
    assert.equal(sha256Canonical(historical.sections.F05_benchmark7Chart.measuredRun.cohortDigests),
        HISTORICAL_VECTOR_DIGEST, 'historical replay vector');
    assert.equal(historical.sections.F06_semanticDigestVsProvenanceDriftBoundary.driftAnalysis.committedWave12ReportDigest, F06_HISTORICAL_REPORT);
    assert.equal(historical.sections.F06_semanticDigestVsProvenanceDriftBoundary.driftAnalysis.recomputedWave12ReportDigest, F06_HISTORICAL_REPORT);
    return historical;
}

function validateExactBenchmarkPair(historical, liveBenchmark, snapshot = EXACT_SCOPE009) {
    const old = historical.sections.F05_benchmark7Chart.measuredRun;
    assert.equal(sha256Canonical(old.cohortDigests), HISTORICAL_VECTOR_DIGEST, 'historical vector cannot be replaced');
    assert.equal(sha256Canonical(liveBenchmark.cohortDigests), snapshot.digest, 'exact Scope009 vector digest for pinned snapshot');
    assert.deepEqual(liveBenchmark.cohortDigests, snapshot.vector, 'exact Scope009 vector for pinned snapshot, including both modes per case');
    assert.deepEqual(liveBenchmark.cohortDigests.map(({caseId, chartDigest, layer1DigestInvariant}) => ({caseId, chartDigest, layer1DigestInvariant})),
        old.cohortDigests.map(({caseId, chartDigest, layer1DigestInvariant}) => ({caseId, chartDigest, layer1DigestInvariant})));
    for (const key of ['methodology', 'cohortId', 'nonGatingObservationalBenchmark', 'caveats']) assert.deepEqual(liveBenchmark[key], old[key], key);
    assert.equal(liveBenchmark.defaultOffSummary.chartCount, 7);
    assert.equal(liveBenchmark.allOptInSummary.chartCount, 7);
}

function expectedExactLiveBody(historical, measuredRun, snapshot = EXACT_SCOPE009) {
    validateExactBenchmarkPair(historical, measuredRun, snapshot);
    const { artifactSha256: _historicalDigest, ...body } = structuredClone(historical);
    body.sections.F05_benchmark7Chart.measuredRun = measuredRun;
    const note = body.sections.F06_semanticDigestVsProvenanceDriftBoundary.driftAnalysis;
    // Preserve the authenticated historical F06 note; change only the exact
    // current report digest and its now-true drift boolean in the expected live body.
    assert.equal(note.m6m7ProvenanceReportDriftedAfterAnti1SrcEdits, false);
    assert.equal(note.committedWave12ReportDigest, F06_HISTORICAL_REPORT);
    assert.equal(note.recomputedWave12ReportDigest, F06_HISTORICAL_REPORT);
    note.m6m7ProvenanceReportDriftedAfterAnti1SrcEdits = true;
    note.recomputedWave12ReportDigest = snapshot.f06;
    return body;
}

describe('Anti 3 Wave 25 Cohort 4 — Integration Hardening, Cache Lifecycle & Readiness (F, G, H)', () => {
    it('historical reconstruction refuses changed archive bytes, stale trees and incomplete input identity', () => {
        const good = {
            base: '079b64392a3f40e478d4140594bdd05a55b6d6f5',
            tree: 'e3f03e8f2a552db1f0108d8f5ddb9750ad35d67d',
            paths: 132, unstaged: 0, untracked: 0,
        };
        assertWave25ReconstructionIdentity(good);
        for (const bad of [
            {base:'74af4ae876120e995cf869c94bcddac5d2725d35'},
            {tree:'1fa430f635bc25eb1dc9d8d7ef3f2ebe97b0494d'},
            {paths:131}, {paths:133}, {unstaged:1}, {untracked:1},
        ]) assert.throws(() => assertWave25ReconstructionIdentity({...good,...bad}));
        for (const file of [
            'docs/engineering/research-wave25/integration-and-readiness/wave25-integration-and-readiness.v1.json',
            'docs/engineering/research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json',
        ]) {
            const raw = fs.readFileSync(path.join(REPO_ROOT,file));
            verifyFrozenWave25Bytes(file,raw);
            assert.throws(() => verifyFrozenWave25Bytes(file,Buffer.concat([raw,Buffer.from(' ')])));
            const changed = Buffer.from(raw);
            changed[20] ^= 1;
            assert.throws(() => verifyFrozenWave25Bytes(file,changed));
        }
        const finger = {
            scope:'BACKEND_SOURCE_DATA_AND_P4_P5_HELPERS_LF_V1', fileCount:417,
            lfSha256:'6e00e35ccae804f93cc42c106cbeb98369471f8ff9fd691c17bd7d5ad14ae5d2',
        };
        assertWave25Fingerprint(finger);
        // Rebased source bytes have this different actual fingerprint even
        // though the Scope009 activation base has not yet advanced.
        assert.throws(() => assertWave25Fingerprint({...finger,lfSha256:'b431194873dd69f60d075f0175fb450436bd95d4fcdf55e957b62f112e960922'}));
        assert.throws(() => assertWave25Fingerprint({...finger,fileCount:416}));
        assert.throws(() => verifyFrozenWave25Bytes('unregistered-archive.json',Buffer.alloc(0)));
        assert.throws(() => verifyHistoricalWave25('--unrecognized'));
    });

    it('reproduces the unchanged historical Wave25 --check from its exact pre-rebase input tree', () => {
        // This separately enforces original F/G/H byte parity, including F06
        // full Wave12 report recomputation. The actual current successor and
        // all current tests below are still checked independently.
        assert.match(verifyHistoricalWave25(), /Wave 25 integration & readiness CHECK PASSED/);
    });

    it('F05/F06 exact historical and successor receipts reject mutation or mixed vectors', () => {
        const raw = fs.readFileSync(ARTIFACT_PATH);
        const historical = authenticateHistoricalWave25(raw);
        const old = historical.sections.F05_benchmark7Chart.measuredRun;
        // Synthetic metadata for pure validator controls only; the real F05
        // test below supplies its actual independently measured live telemetry.
        const exactVectorControl = { ...old, cohortDigests: structuredClone(SCOPE009_VECTOR) };
        validateExactBenchmarkPair(historical, exactVectorControl);
        const acceptedArtifact = '1f1dde39029863b85e0c2e52deff1a43a78d00915bd3d85cd879e8dcc2503840';
        const acceptedLedger = '4547ada7022516fb11b4cae87357264f6a663a0338c9c1f1b88613caabbac600';
        const draftArtifact = 'db99224699b9870ed966fb02b439f5267e823c68849a6e7638fc989e989e81a2';
        const draftLedger = '5a3ab98a9c6a46075e5c368b1f79f5c2b87491f3344a16907b133ac774b5afbb';
        assert.equal(selectExactLiveSnapshot(acceptedArtifact, acceptedLedger), EXACT_SCOPE009);
        assert.equal(selectExactLiveSnapshot(draftArtifact, draftLedger), EXACT_PHASE13_DRAFT);
        for (const [a,l] of [[acceptedArtifact,draftLedger],[draftArtifact,acceptedLedger],['a'.repeat(64),draftLedger]]) {
            assert.throws(() => selectExactLiveSnapshot(a,l), /explicit Wave25 reconciliation required/);
        }
        const draftControl = {...old, cohortDigests: structuredClone(PHASE13_DRAFT_VECTOR)};
        validateExactBenchmarkPair(historical, draftControl, EXACT_PHASE13_DRAFT);
        assert.throws(() => validateExactBenchmarkPair(historical,draftControl,EXACT_SCOPE009));
        assert.throws(() => validateExactBenchmarkPair(historical,exactVectorControl,EXACT_PHASE13_DRAFT));
        const mixed = structuredClone(draftControl);
        mixed.cohortDigests[0].allOptInResultDigest = SCOPE009_VECTOR[0].allOptInResultDigest;
        assert.throws(() => validateExactBenchmarkPair(historical,mixed,EXACT_PHASE13_DRAFT));
        assert.equal(expectedExactLiveBody(historical,draftControl,EXACT_PHASE13_DRAFT).sections
            .F06_semanticDigestVsProvenanceDriftBoundary.driftAnalysis.recomputedWave12ReportDigest, PHASE13_DRAFT_F06_REPORT);
        assert.throws(() => authenticateHistoricalWave25(Buffer.concat([raw, Buffer.from(' ')])));
        for (const mutate of [
            rows => rows.pop(),
            rows => rows.push(rows[0]),
            rows => rows.reverse(),
            rows => { rows[0].chartDigest = 'a'.repeat(64); },
            rows => { rows[0].layer1DigestInvariant = false; },
            rows => { rows[0].defaultOffResultDigest = old.cohortDigests[0].defaultOffResultDigest; },
            rows => { rows[5].allOptInResultDigest = old.cohortDigests[5].allOptInResultDigest; },
            rows => { rows[0].allOptInResultDigest = rows[1].allOptInResultDigest; },
        ]) {
            const forged = structuredClone(exactVectorControl);
            mutate(forged.cohortDigests);
            assert.throws(() => validateExactBenchmarkPair(historical, forged));
        }
        assert.throws(() => validateExactBenchmarkPair(historical, old), /exact Scope009 vector/);
        const fakeHistorical = structuredClone(historical);
        fakeHistorical.sections.F05_benchmark7Chart.measuredRun.cohortDigests = structuredClone(SCOPE009_VECTOR);
        assert.throws(() => validateExactBenchmarkPair(fakeHistorical, exactVectorControl), /historical vector/);
        for (const key of ['committedWave12ReportDigest', 'recomputedWave12ReportDigest', 'm6m7ProvenanceReportDriftedAfterAnti1SrcEdits']) {
            const forged = structuredClone(historical);
            const note = forged.sections.F06_semanticDigestVsProvenanceDriftBoundary.driftAnalysis;
            note[key] = key.startsWith('m6m7') ? true : F06_SCOPE009_REPORT;
            assert.throws(() => expectedExactLiveBody(forged, exactVectorControl));
        }
    });

    it('F01–F03: enforces ALLOWED_BRIDGE_OPTION_KEYS, fail-closed malformed releasedSynthesis, single-pass diag+axes, and 93+13 barrel exports', () => {
        for (const [cohort, names] of Object.entries(REQUIRED_WAVE24_BARREL_EXPORTS)) {
            for (const sym of names) {
                assert.equal(Object.hasOwn(integrationHub, sym) && integrationHub[sym] !== undefined, true, `Missing W24 [${cohort}]: ${sym}`);
            }
        }
        for (const sym of REQUIRED_WAVE25_BARREL_EXPORTS) {
            assert.equal(Object.hasOwn(integrationHub, sym) && integrationHub[sym] !== undefined, true, `Missing W25: ${sym}`);
        }

        // m6EvidenceBridge: unknown option rejected fail-closed; spoof flag still captured; malformed releasedSynthesis never throws
        const badOpt = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { unexpectedBridgeOpt: true });
        assert.equal(badOpt.ok, false);
        assert.equal(badOpt.reasonCode, 'INVALID_OPTIONS');
        assert.equal(badOpt.publication, 'WITHHELD');

        const spoofOpt = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { approvedForInterpretation: true });
        assert.equal(spoofOpt.publication, 'WITHHELD');
        assert.equal(spoofOpt.interpretationAllowed, false);
        assert.ok(spoofOpt.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'));
        assert.ok(spoofOpt.spoofedFlags.includes('approvedForInterpretation'));

        for (const badSyn of [
            { ok: true },
            { ok: true, schema: 'b3.private-released-synthesis/1' },
            { ok: true, schema: 'b3.private-released-synthesis/1', wholeChart: {} },
            { ok: true, schema: 'b3.private-released-synthesis/1', wholeChart: { evidenceIndex: [] }, palaces: [] },
        ]) {
            const refused = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { releasedSynthesis: badSyn });
            assert.equal(refused.ok, false);
            assert.equal(refused.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
            assert.equal(refused.publication, 'WITHHELD');
            assert.equal(refused.interpretationAllowed, false);
        }

        // Semi-valid releasedSynthesis payloads with malformed array elements or nested fields fail closed cleanly
        const baseBridge = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH);
        assert.equal(baseBridge.ok, true);
        const validSyn = baseBridge.releasedEditorialEnvelope.releasedSynthesis;
        const mutators = [
            (s) => { s.evidenceUnits = 'not-an-array'; },
            (s) => { s.evidenceUnits = [null]; },
            (s) => { s.wholeChart.evidenceIndex = ['bad-element']; },
            (s) => { s.wholeChart.phucTaiQuanLinkage.palaces = [123]; },
            (s) => { s.wholeChart.formationLinkage.items = [null]; },
            (s) => { s.wholeChart.countervailingGroups = ['bad-group']; },
            (s) => { s.palaces[0].gaps = ['bad-gap']; },
            (s) => { s.palaces[0].groups.unresolved = [null]; },
            (s) => { s.palaces[0].evidence = [42]; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.geometry.giap = 'menh'; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.geometry.giap = [123]; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { countervailingPairs: 'bad' }; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { countervailingPairs: [null] }; },
            (s) => { s.palaces[0].tamPhuongTuChinhLinkage.countervailingPolarity = { polaritiesPresent: 123 }; },
        ];
        for (const mutate of mutators) {
            const crafted = structuredClone(validSyn);
            mutate(crafted);
            const refused = integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH, { releasedSynthesis: crafted });
            assert.equal(refused.ok, false);
            assert.equal(refused.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
            assert.equal(refused.publication, 'WITHHELD');
            assert.equal(refused.interpretationAllowed, false);
        }

        // wholeChartPipeline: default-off bit-identical; non-boolean opt-in fail-closed; diag+axes single evaluation parity
        const defA = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const defFalse = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeWave24Reconciliation: false,
            includeTemporalWpqContracts: false,
            includeControlledSynthesisAxes: false,
            includeControlledSynthesisDiagnostic: false,
            includeMultiPlateDiagnostic: false,
        });
        assert.equal(defA.ok, true);
        assert.equal(isDeepStrictEqual(defA, defFalse), true);

        for (const badOpts of [
            { includeWave24Reconciliation: 'true' },
            { includeTemporalWpqContracts: 1 },
            { includeControlledSynthesisAxes: null },
            { includeControlledSynthesisDiagnostic: 'yes' },
            { includeMultiPlateDiagnostic: {} },
        ]) {
            const r = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, badOpts);
            assert.equal(r.ok, false);
            assert.equal(r.reasonCode, 'INVALID_OPTIONS');
        }

        const axesOnly = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisAxes: true,
        });
        const diagOnly = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisDiagnostic: true,
        });
        const both = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(both.ok, true);
        assert.equal(
            both.layers.layer4.controlledSynthesisAxes.axesDigestSha256,
            diagOnly.layers.layer4.controlledSynthesisDiagnostic.layer4ControlledSynthesis.contractSynthesisAxes.axesDigestSha256
        );
        assert.equal(
            isDeepStrictEqual(both.layers.layer4.controlledSynthesisAxes, axesOnly.layers.layer4.controlledSynthesisAxes),
            true
        );

        const axesUndef = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: undefined,
            includeControlledSynthesisAxes: true,
        });
        const bothUndef = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: undefined,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(bothUndef.ok, true);
        assert.equal(
            isDeepStrictEqual(bothUndef.layers.layer4.controlledSynthesisAxes, axesUndef.layers.layer4.controlledSynthesisAxes),
            true
        );

        const axesRt = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: defaultV3Release,
            includeControlledSynthesisAxes: true,
        });
        const bothRt = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, {
            viewDate: SAMPLE_VIEW_DATE,
            v3Runtime: defaultV3Release,
            includeControlledSynthesisDiagnostic: true,
            includeControlledSynthesisAxes: true,
        });
        assert.equal(
            isDeepStrictEqual(bothRt.layers.layer4.controlledSynthesisAxes, axesRt.layers.layer4.controlledSynthesisAxes),
            true
        );
    });

    it('F04 & F06: verifies #983/#976 cache & context lifecycle across years, profiles, mutations, nested inputs, and concurrent Promise.all', async () => {
        const baseline = integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE });
        const nestedBirth = integrationHub.evaluateWholeChartPipeline({ birthInput: { ...SAMPLE_BIRTH } }, { viewDate: SAMPLE_VIEW_DATE });
        const nestedChart = integrationHub.evaluateWholeChartPipeline(
            { normalizedChart: castLocalChart(SAMPLE_BIRTH).normalizedChart },
            { viewDate: SAMPLE_VIEW_DATE }
        );
        assert.equal(isDeepStrictEqual(nestedBirth, baseline), true);
        assert.equal(isDeepStrictEqual(nestedChart, baseline), true);

        const mutBirth = { ...SAMPLE_BIRTH };
        const mutDate = { day: 16, month: 2, year: 2026 };
        const ctx = createTemporalEvalContext();
        const t1 = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, ctx);
        const rec1 = getContextNatalRecord(mutBirth, ctx);
        mutDate.day = 17;
        const t2 = evaluateTieuVanAndLuuTinhOverlayWithContext(mutBirth, mutDate, undefined, ctx);
        mutBirth.year = SAMPLE_BIRTH_B.year;
        const rec2 = getContextNatalRecord(mutBirth, ctx);
        const t3 = evaluateTrungChauThreePlateOverlayWithContext(mutBirth, mutDate, undefined, ctx);

        assert.equal(t1.viewingLunarYear, 2025);
        assert.equal(t2.viewingLunarYear, 2026);
        assert.equal(isDeepStrictEqual(t2, evaluateTieuVanAndLuuTinhOverlay(SAMPLE_BIRTH, { day: 17, month: 2, year: 2026 })), true);
        assert.equal(isDeepStrictEqual(t3, evaluateTrungChauThreePlateOverlay(SAMPLE_BIRTH_B, { day: 17, month: 2, year: 2026 })), true);
        assert.notEqual(rec1.digest, rec2.digest);
        assert.equal(
            isDeepStrictEqual(
                evaluateDaiVanAndTrangSinhProfileWithContext(SAMPLE_BIRTH, undefined, ctx),
                evaluateDaiVanAndTrangSinhProfile(SAMPLE_BIRTH)
            ),
            true
        );
        assert.ok(getContextTemporalEvaluation(ctx, { day: 17, month: 2, year: 2026 })?.ev);

        const [pA, pB, bA, bB, aA, aB] = await Promise.all([
            Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...SAMPLE_BIRTH }, { viewDate: { ...SAMPLE_VIEW_DATE }, includeWave24Reconciliation: true })),
            Promise.resolve().then(() => integrationHub.evaluateWholeChartPipeline({ ...SAMPLE_BIRTH_B }, { viewDate: { ...SAMPLE_VIEW_DATE_B }, includeControlledSynthesisAxes: true })),
            integrationHub.buildM6EvidenceBridge({ ...SAMPLE_BIRTH }),
            integrationHub.buildM6EvidenceBridge({ ...SAMPLE_BIRTH_B }),
            auditM6M7ConsistencyOnChartAsync({ ...SAMPLE_BIRTH }, { viewDate: { ...SAMPLE_VIEW_DATE } }),
            auditM6M7ConsistencyOnChartAsync({ ...SAMPLE_BIRTH_B }, { viewDate: { ...SAMPLE_VIEW_DATE_B } }),
        ]);
        assert.equal(isDeepStrictEqual(pA, integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH, { viewDate: SAMPLE_VIEW_DATE, includeWave24Reconciliation: true })), true);
        assert.equal(isDeepStrictEqual(pB, integrationHub.evaluateWholeChartPipeline(SAMPLE_BIRTH_B, { viewDate: SAMPLE_VIEW_DATE_B, includeControlledSynthesisAxes: true })), true);
        assert.equal(isDeepStrictEqual(bA, integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH)), true);
        assert.equal(isDeepStrictEqual(bB, integrationHub.buildM6EvidenceBridgeSync(SAMPLE_BIRTH_B)), true);
        assert.equal(aA.ok && aB.ok, true);
    });

    it('G03–G08: verifies M6/M7 0/0/0 gaps, 62+18+Anti2 witnesses, boundary cases, hostile inputs, HTTP isolation, and Wave 25 artifact parity', async () => {
        const cohortAudit = auditM6M7CohortConsistency(DEFAULT_WAVE12_AUDIT_COHORT);
        assert.equal(cohortAudit.ok, true);
        assert.equal(cohortAudit.summary.cohortSize, 7);
        assert.equal(cohortAudit.summary.privateGapCount, 0);
        assert.equal(cohortAudit.summary.anti1SharedRuntimeGapCount, 0);
        assert.equal(cohortAudit.summary.totalInvariantViolations, 0);

        const staticScan = runStaticIsolationScan(REPO_ROOT);
        assert.equal(staticScan.passed, true);
        const httpGuard = await runLiveHttpIsolationGuard(REPO_ROOT);
        assert.equal(httpGuard.passed, true);

        const existingOnDisk = authenticateHistoricalWave25(fs.readFileSync(ARTIFACT_PATH));
        // Take a genuine current observational measurement, check the exact
        // historical/current pair, then make the untouched builder independently
        // replay all seven pairs and compare against that actual live measurement.
        // Never label historical timing or substitute a live digest into it.
        const shaFile = (rel) => createHash('sha256').update(fs.readFileSync(path.join(REPO_ROOT,rel))).digest('hex');
        const snapshot = selectExactLiveSnapshot(shaFile('backend/src/knowledge/v3Release/v3-release.v1.json'),
            shaFile('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
        const liveBenchmark = runSevenChartBenchmark({ warmup: true });
        validateExactBenchmarkPair(existingOnDisk, liveBenchmark, snapshot);
        const artifact = await buildWave25IntegrationAndReadinessArtifact({
            recordedBenchmark: liveBenchmark,
        });
        assert.equal(artifact.schema, ARTIFACT_SCHEMA);
        assert.equal(artifact.allChecksPassed, true);
        assert.equal(artifact.publication, 'WITHHELD');
        assert.equal(artifact.editorialRelease, 'WITHHELD');
        assert.equal(artifact.interpretationAllowed, false);
        assert.equal(artifact.publicExposure, false);
        assert.equal(artifact.scoring, 'NONE');
        assert.equal(artifact.netting, false);
        assert.equal(artifact.winnerProfileId, null);
        assert.equal(artifact.d2Adopted, false);
        assert.equal(artifact.d4Adopted, false);
        assert.equal(artifact.d5Adopted, false);
        assert.equal(artifact.d7Adopted, false);
        assert.deepEqual(artifact.pinnedUpstreamDigests, EXPECTED_WAVE25_PINS);

        for (const [secName, sec] of Object.entries(artifact.sections)) {
            assert.equal(sec.passed, true, `Expected section ${secName} to pass`);
            if (sec.checks) {
                assert.equal(sec.passed, exactAnd(sec.checks), `Non-exact-AND on ${secName}`);
            }
        }

        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.wave23PassedCount, 62);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.wave24_1001PassedCount, 18);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.anti2GoldenAdditionsPassedCount, 10);
        assert.equal(artifact.sections.G04_G05_liveWitnessesAndBoundaryCharts.goldenCorpusTotalCount, 106);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.formationsTotal, 63);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.laiNhanCount, 120);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaTotalSlots, 400);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaAttestedCount, 381);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.tuHoaUnresolvedCount, 19);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.wanli1607TotalRecords, 44);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.synthesisAxesCount, 7);
        assert.equal(artifact.sections.G06_G07_catalogAndExecutableRegression.synthesisRulesCount, 18);
        assert.equal(artifact.sections.G08_hostileInputsAndHttpIsolation.trapHits, 0);
        assert.equal(artifact.sections.G08_hostileInputsAndHttpIsolation.getterHits, 0);

        // Verify live artifact SHA & zero forbidden keys / dated events / local path leaks
        const { artifactSha256, ...bodyWithoutDigest } = artifact;
        assert.deepEqual(collectForbiddenEvaluativeKeys(bodyWithoutDigest), []);
        assert.deepEqual(datedEventProblems(bodyWithoutDigest), []);
        assert.equal(sha256Canonical(bodyWithoutDigest), artifactSha256);
        assert.equal(verifyHistoricalJsonDigest(artifact, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
        // The full live body must equal the exact authenticated historical body
        // with only today's actual benchmark and the exact F06 R23 transition.
        assert.deepEqual(bodyWithoutDigest, expectedExactLiveBody(existingOnDisk, liveBenchmark, snapshot));

        // Verify committed historical Wave 25 JSON keeps its self-digest, governance locks, and zero forbidden keys
        // without forcing deepEqual against live recomputation when unrelated files or reviewed V3 units advance.
        assert.equal(existingOnDisk.schema, ARTIFACT_SCHEMA);
        assert.equal(existingOnDisk.allChecksPassed, true);
        assert.equal(existingOnDisk.publication, 'WITHHELD');
        assert.equal(existingOnDisk.editorialRelease, 'WITHHELD');
        assert.equal(existingOnDisk.interpretationAllowed, false);
        assert.equal(existingOnDisk.publicExposure, false);
        assert.equal(verifyHistoricalJsonDigest(existingOnDisk, 'artifactSha256', { mode: 'canonicalJson' }).ok, true);
        const { artifactSha256: _diskDigest, ...existingBody } = existingOnDisk;
        assert.deepEqual(collectForbiddenEvaluativeKeys(existingBody), []);
        assert.deepEqual(datedEventProblems(existingBody), []);

        // Verify all owned files are LF-only, zero path leaks, and strictly <4500L
        for (const p of [
            path.join(REPO_ROOT, 'backend/private/integrationHub/index.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/m6EvidenceBridge.js'),
            path.join(REPO_ROOT, 'backend/private/integrationHub/wholeChartPipeline.js'),
            __filename,
            ARTIFACT_PATH,
            README_PATH,
            ANTI1_HANDOFF_PATH,
            READINESS_MATRIX_PATH,
            path.join(REPO_ROOT, 'docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs'),
        ]) {
            const h = checkFileLfAndPathHygiene(p);
            assert.equal(h.passed, true, `Hygiene failed for ${path.basename(p)}: ${JSON.stringify(h)}`);
            const lineCount = fs.readFileSync(p, 'utf8').split('\n').length - 1;
            assert.ok(lineCount > 0 && lineCount < 4500, `Line cap check failed for ${path.basename(p)}: ${lineCount}`);
        }

        // Verify Wave 25 Cohort 1..3 + Anti 2 handoff files exist on disk
        for (const rel of Object.values(RELATIVE_PATHS)) {
            assert.equal(fs.existsSync(path.join(REPO_ROOT, rel)), true, `Missing referenced file: ${rel}`);
        }
        // Verify combo_22 probe-gated vs closed-default boundary
        const probeD3 = createInertSpecProbeToken({ d3TuHoaActive: true });
        const c22Chart = castLocalChart({ day: 14, month: 3, year: 1975, hour: 22, gender: 1 }).normalizedChart;
        assert.equal(integrationHub.evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart).state, 'UNRESOLVED');
        assert.equal(integrationHub.evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart, { probeToken: probeD3 }).state, 'THANH_CACH');
    });
});
