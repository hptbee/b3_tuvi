import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildWave12ConsistencyReport, REPORT_PATH } from '../../docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs';
import { reportDigest, verifyLiveSuccessor } from '../../docs/engineering/research-wave12/m6m7-private-consistency/verify-live-successor.mjs';

const historical = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
const live = buildWave12ConsistencyReport();
const signed = report => ({ ...report, reportDigest: reportDigest(report) });

test('authenticates the historical report and separately checks the real live scan and substantive parity', () => {
    const result = verifyLiveSuccessor(historical, live);
    assert.equal(result.passed, true);
    assert.equal(result.liveFrontendFileCount, live.staticIsolation.scannedFrontendSrcFileCount);
    assert.equal(result.historicalFrontendFileCount, historical.staticIsolation.scannedFrontendSrcFileCount);
    assert.equal(result.liveReportDigest, live.reportDigest);
});

test('rejects forged historical evidence, privacy hits and substantive live drift', () => {
    const forged = structuredClone(historical);
    forged.cohortSummary.cohortSize += 1;
    assert.equal(verifyLiveSuccessor(signed(forged), live).historicalAuthentic, false);
    const leaked = structuredClone(live);
    leaked.staticIsolation.privateImportOrAuditorRefHits.push('frontend/src/injected.js');
    assert.equal(verifyLiveSuccessor(historical, signed(leaked)).passed, false);
    const prohibited = structuredClone(live);
    prohibited.staticIsolation.auditorBannedPatternHits.push('fetch(');
    assert.equal(verifyLiveSuccessor(historical, signed(prohibited)).passed, false);
    const changed = structuredClone(live);
    changed.cohortSummary.totalInvariantViolations += 1;
    assert.equal(verifyLiveSuccessor(historical, signed(changed)).substantiveParity, false);
    const invalidDigest = structuredClone(live);
    invalidDigest.reportDigest = '0'.repeat(64);
    assert.equal(verifyLiveSuccessor(historical, invalidDigest).liveDigestValid, false);
});
