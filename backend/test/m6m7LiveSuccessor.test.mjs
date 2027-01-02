import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { buildWave12ConsistencyReport, REPORT_PATH } from '../../docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import {
    HISTORICAL_REPORT_PATH,
    SCOPE009_SYNTHESIS_VECTOR,
    W12_C06_POST_P6E_T001_SYNTHESIS_DIGEST,
    W12_C06_PRE_P6E_T001_SYNTHESIS_DIGEST,
    reportDigest,
    verifyLiveSuccessor,
} from '../../docs/engineering/research-wave12/m6m7-private-consistency/verify-live-successor.mjs';

// Exact original bytes from 2f472925: m6m7-consistency-report.v1.json.
const snapshotBytes = fs.readFileSync(HISTORICAL_REPORT_PATH);
const historical = JSON.parse(snapshotBytes.toString('utf8'));
const refreshed = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
const live = buildWave12ConsistencyReport();
const signed = report => ({ ...report, reportDigest: reportDigest(report) });

test('authenticates the historical report and separately checks the real live scan and substantive parity', () => {
    const result = verifyLiveSuccessor(historical, refreshed, live);
    assert.equal(crypto.createHash('sha256').update(snapshotBytes).digest('hex'),
        '5cea23f06995322945b9f5c5dec76e6220b45a35d29f7278f458a83f7f670829');
    assert.equal(result.passed, true);
    assert.equal(result.historicalAuthentic, true);
    assert.equal(result.refreshedAuthentic, true);
    assert.notEqual(result.historicalReportDigest, result.refreshedReportDigest);
    assert.equal(result.refreshedReportDigest, refreshed.reportDigest);
    assert.equal(result.refreshedFrontendFileCount, refreshed.staticIsolation.scannedFrontendSrcFileCount);
    assert.equal(result.liveFrontendFileCount, live.staticIsolation.scannedFrontendSrcFileCount);
    assert.equal(result.historicalFrontendFileCount, historical.staticIsolation.scannedFrontendSrcFileCount);
    assert.equal(result.liveReportDigest, live.reportDigest);
});

test('rejects forged historical evidence, privacy hits and substantive live drift', () => {
    const forged = structuredClone(historical);
    forged.cohortSummary.cohortSize += 1;
    assert.equal(verifyLiveSuccessor(signed(forged), refreshed, live).historicalAuthentic, false);
    const forgedRefresh = structuredClone(refreshed);
    forgedRefresh.cohortSummary.cohortSize += 1;
    assert.equal(verifyLiveSuccessor(historical, signed(forgedRefresh), live).refreshedAuthentic, false);
    const leaked = structuredClone(live);
    leaked.staticIsolation.privateImportOrAuditorRefHits.push('frontend/src/injected.js');
    assert.equal(verifyLiveSuccessor(historical, refreshed, signed(leaked)).passed, false);
    const prohibited = structuredClone(live);
    prohibited.staticIsolation.auditorBannedPatternHits.push('fetch(');
    assert.equal(verifyLiveSuccessor(historical, refreshed, signed(prohibited)).passed, false);
    const changed = structuredClone(live);
    changed.cohortSummary.totalInvariantViolations += 1;
    assert.equal(verifyLiveSuccessor(historical, refreshed, signed(changed)).substantiveParity, false);
    const invalidDigest = structuredClone(live);
    invalidDigest.reportDigest = '0'.repeat(64);
    assert.equal(verifyLiveSuccessor(historical, refreshed, invalidDigest).liveDigestValid, false);

    // Negative substantive control: changing synthesisDigest on another case or to an unpinned W12-C06 value must fail substantiveParity.
    const synthDrift = structuredClone(live);
    synthDrift.cases[1].synthesisDigest = 'a'.repeat(64);
    const synthResult = verifyLiveSuccessor(historical, refreshed, signed(synthDrift));
    assert.equal(synthResult.substantiveParity, false);
    assert.equal(synthResult.passed, false);

    const w12C06Unpinned = structuredClone(live);
    w12C06Unpinned.cases[5].synthesisDigest = 'f'.repeat(64);
    const w12C06UnpinnedResult = verifyLiveSuccessor(historical, refreshed, signed(w12C06Unpinned));
    assert.equal(w12C06UnpinnedResult.substantiveParity, false);
    assert.equal(w12C06UnpinnedResult.passed, false);

    // Negative shape control: non-hex bridgeDigest must fail liveDigestShapesValid.
    const badBridge = structuredClone(live);
    badBridge.cases[1].bridgeDigest = 'not-a-hex-digest';
    const badBridgeResult = verifyLiveSuccessor(historical, refreshed, signed(badBridge));
    assert.equal(badBridgeResult.liveDigestShapesValid, false);
    assert.equal(badBridgeResult.passed, false);
});

test('decouples legitimate backend/src fingerprintM6Software() drift and accepts audited W12-C06 pre/post-P6E-T001 pins', () => {
    for (const pinnedDigest of [W12_C06_PRE_P6E_T001_SYNTHESIS_DIGEST, W12_C06_POST_P6E_T001_SYNTHESIS_DIGEST]) {
        const simulated = structuredClone(live);
        // Historic digest pins describe the pre-Scope-009 authority snapshot, not
        // an arbitrary mixture of an earlier digest and 86 current active keys.
        simulated.liveV3Artifact = structuredClone(refreshed.liveV3Artifact);
        for (let i = 0; i < simulated.cases.length; i += 1) {
            simulated.cases[i].synthesisDigest = refreshed.cases[i].synthesisDigest;
        }
        simulated.staticIsolation.scannedBackendSrcFileCount += 1;
        simulated.cohortAuditDigest = '1'.repeat(64);
        simulated.unifiedEvidenceV2CrossCheck.resultDigest = '2'.repeat(64);
        for (let i = 0; i < simulated.cases.length; i += 1) {
            simulated.cases[i].auditDigest = '3'.repeat(64);
            simulated.cases[i].bridgeDigest = '4'.repeat(64);
        }
        simulated.cases[5].synthesisDigest = pinnedDigest;
        const result = verifyLiveSuccessor(historical, refreshed, signed(simulated));
        assert.equal(result.liveDigestValid, true);
        assert.equal(result.liveIsolationPassed, true);
        assert.equal(result.liveDigestShapesValid, true);
        assert.equal(result.substantiveParity, true);
        assert.equal(result.passed, true);
    }
});

test('Phase13 draft successor requires exact Scope-009 86 keys, complete artifact identity and seven audited synthesis digests', () => {
    assert.equal(live.liveV3Artifact.liveActiveDecisionCount, 86);
    assert.equal(refreshed.liveV3Artifact.liveActiveDecisionCount, 74);
    assert.equal(verifyLiveSuccessor(historical, refreshed, live).passed, true);
    const mutate = change => {
        const copy = structuredClone(live);
        change(copy);
        const result = verifyLiveSuccessor(historical, refreshed, signed(copy));
        assert.equal(result.liveDigestValid, true);
        assert.equal(result.substantiveParity, false);
        assert.equal(result.passed, false);
    };
    mutate(r => r.liveV3Artifact.liveActiveDecisions.pop());
    mutate(r => r.liveV3Artifact.liveActiveDecisions.push('MDC-UNAUTHORIZED/1#FORGED'));
    mutate(r => r.liveV3Artifact.liveActiveDecisions[0] = r.liveV3Artifact.liveActiveDecisions[1]);
    mutate(r => r.liveV3Artifact.liveActiveDecisions.reverse());
    mutate(r => r.liveV3Artifact.liveActiveDecisionCount = 85);
    mutate(r => {
        r.liveV3Artifact.liveActiveDecisionCount = refreshed.liveV3Artifact.liveActiveDecisionCount;
        r.liveV3Artifact.liveActiveDecisions = [...refreshed.liveV3Artifact.liveActiveDecisions];
    }); // New vector cannot substitute for old keys.
    mutate(r => {
        for (let i = 0; i < r.cases.length; i += 1) r.cases[i].synthesisDigest = refreshed.cases[i].synthesisDigest;
    }); // Old vector cannot substitute for new keys.
    mutate(r => r.cases[5].synthesisDigest = refreshed.cases[5].synthesisDigest);
    mutate(r => r.cases[0].synthesisDigest = refreshed.cases[0].synthesisDigest);
    mutate(r => r.cases.reverse());
    mutate(r => r.cohortSummary.distinctServedUnitCount += 1);
    mutate(r => r.liveV3Artifact.artifactLfSha256 = 'a'.repeat(64));
    mutate(r => r.liveV3Artifact.totalRegisteredCandidates -= 1);
    mutate(r => r.liveV3Artifact.withheldCount -= 1);
    mutate(r => r.liveV3Artifact.releasedCount += 1);
    mutate(r => {
        for (let i = 0; i < r.cases.length; i += 1) {
            r.cases[i].synthesisDigest = SCOPE009_SYNTHESIS_VECTOR[i][1];
        }
    }); // Accepted-main Scope-009 vector cannot substitute for the draft tuple.
    mutate(r => {
        r.liveV3Artifact = { ...refreshed.liveV3Artifact,
            liveActiveDecisionCount: 86, liveActiveDecisions: [...live.liveV3Artifact.liveActiveDecisions] };
    }); // Accepted-main Scope-009 artifact cannot substitute for the draft tuple.
    const previous = structuredClone(live);
    previous.liveV3Artifact = { ...refreshed.liveV3Artifact,
        liveActiveDecisionCount: 86, liveActiveDecisions: [...live.liveV3Artifact.liveActiveDecisions] };
    for (let i = 0; i < previous.cases.length; i += 1) {
        assert.equal(previous.cases[i].caseId, SCOPE009_SYNTHESIS_VECTOR[i][0]);
        previous.cases[i].synthesisDigest = SCOPE009_SYNTHESIS_VECTOR[i][1];
    }
    assert.equal(verifyLiveSuccessor(historical, refreshed, signed(previous)).passed, true,
        'the separate accepted-main Scope-009 tuple remains supported');
});
