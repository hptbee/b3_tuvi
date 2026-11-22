import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkMarkdownFile } from '../check-doc-links.mjs';
import {
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  WAVE7_QUEUE_SCHEMA,
  buildWave7SupportingQueue,
  runBuildWave7QueueCli,
} from './build-wave7-supporting-queue.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OWNER_REQUEST_REL = 'docs/planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md';
const lfSha256 = (rel) =>
  crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex');

test('Wave 7 Phase A supporting release queue matches committed artifacts byte-for-byte with LF endings and live v3-release digest', () => {
  const built = buildWave7SupportingQueue({ repoRoot: ROOT });
  const rawJson = fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8');
  const rawReadme = fs.readFileSync(path.join(ROOT, OUTPUT_README_REL), 'utf8');

  assert.equal(rawJson.includes('\r\n'), false, 'wave7-release-queue.generated.json must be LF-only');
  assert.equal(rawJson.endsWith('\n'), true, 'wave7-release-queue.generated.json must end with newline');
  assert.equal(rawReadme.includes('\r\n'), false, 'README.md must be LF-only');
  assert.equal(rawReadme.endsWith('\n'), true, 'README.md must end with newline');

  assert.equal(rawJson, built.jsonText);
  assert.equal(rawReadme, built.readmeText);

  const q = built.queueJson;
  assert.equal(q.schema, WAVE7_QUEUE_SCHEMA);
  assert.equal(q.governance.status, 'PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED');
  assert.equal(q.governance.liveAuthorityActive, true);
  assert.equal(q.governance.promotionAuthorized, false);
  assert.equal(q.governance.registeredInV3Release, false);
  assert.equal(q.governance.interpretationAllowed, false);
  assert.equal(q.governance.publication, 'WITHHELD');
  assert.equal(q.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(q.governance.rights, 'UNRESOLVED');

  // Live v3-release.v1.json baseline check
  assert.equal(
    q.v3ReleaseBaseline.v3ReleaseLfSha256,
    lfSha256('backend/src/knowledge/v3Release/v3-release.v1.json'),
  );
  assert.equal(q.v3ReleaseBaseline.totalV3Units, 248);
  assert.equal(q.v3ReleaseBaseline.releasedV3Units, 237);
  assert.equal(q.v3ReleaseBaseline.withheldV3Units, 11);
  assert.equal(q.v3ReleaseBaseline.supportingUnitsTotal, 35);
  assert.equal(q.v3ReleaseBaseline.supportingUnitsReleased, 34);
  assert.equal(q.v3ReleaseBaseline.supportingUnitsWithheld, 1);
  assert.equal(q.v3ReleaseBaseline.supportingReleasedCells, 33);
  assert.equal(q.registeredV3SupportingUnits.length, 35);

  // Preflight & bucket partition invariants across all 105 cohorts / 100 cells
  assert.equal(q.preflightDiagnostics.inputFileCount, 14);
  assert.equal(q.preflightDiagnostics.candidateCount, 105);
  assert.equal(q.preflightDiagnostics.distinctCellCount, 100);
  assert.equal(q.preflightDiagnostics.validationErrorCount, 0);
  assert.equal(q.preflightDiagnostics.conflictCount, 29);
  assert.equal(q.preflightDiagnostics.authorityUnlockedCount, 28);
  assert.deepEqual(q.preflightDiagnostics.missingDecisions, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-XIANGSHENG',
    'MDC-SUPGRP/1#SUP-GRP',
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SHA',
    'MDC-SUPSET/1#SUP-SISHA',
  ]);
  assert.equal(q.preflightDiagnostics.promotionAuthorized, false);
  assert.equal(q.preparedCandidates.length, 105);

  const bucketSum = q.releaseWaveBuckets.reduce((acc, b) => acc + b.cohortCount, 0);
  assert.equal(bucketSum, 105);
  assert.deepEqual(
    q.releaseWaveBuckets.map((b) => [b.bucketId, b.cohortCount]),
    [
      ['WAVE_7_1_SUPCTX_CLEAN_J2', 20],
      ['WAVE_7_2_SUPBR_CLEAN_J2', 8],
      ['WAVE_7_3_SUPSET_CLEAN_J2', 15],
      ['WAVE_7_4_SUPGRP_CLEAN_J1_J2', 6],
      ['WAVE_7_5_NON_J2_LOCATOR_GATED', 3],
      ['WAVE_7_6_OR_BRANCH_PARTIAL_MATCH', 5],
      ['WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED', 48],
    ],
  );

  // Source/rights policy, Batch O, and SA-10 census invariants
  assert.equal(q.sourceAndRightsPolicySummary.policyEligibleCohortsTotal, 102);
  assert.equal(q.sourceAndRightsPolicySummary.locatorOrPlateGatedCohortsTotal, 3);
  assert.equal(q.batchORemaining12SourceReady.totalCells, 12);
  assert.equal(q.batchORemaining12SourceReady.q1bToanThuSpecCount, 2);
  assert.equal(q.sa10ClassicalExpansionReconciliation.censusSourceResearched, 473);
  assert.equal(q.sa10ClassicalExpansionReconciliation.censusNoSource, 475);
  assert.equal(q.sa10ClassicalExpansionReconciliation.setAPromotionLeadCount, 12);
  assert.equal(q.sa10ClassicalExpansionReconciliation.expertVerified, false);
  assert.equal(q.sa10ClassicalExpansionReconciliation.acceptedIntoCensus, false);

  // Zero premature registrations or releases across all 105 prepared candidates
  for (const cand of q.preparedCandidates) {
    assert.equal(cand.registration, false, `${cand.unitId} must not be registered`);
    assert.equal(cand.publication, 'WITHHELD', `${cand.unitId} must stay WITHHELD`);
    assert.equal(cand.interpretationAllowed, false, `${cand.unitId} must stay inert`);
    assert.equal(cand.contentDigest, null, `${cand.unitId} unregistered contentDigest must be null`);
    assert.equal(cand.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.rights, 'UNRESOLVED');
    assert.match(cand.candidateDigestSha256, /^[a-f0-9]{64}$/);
    assert.ok(cand.requiredContractKeys.requiredContracts.length > 0);
  }
});

test('CLI --check exits 0 when committed queue artifacts match and rejects unknown flags', () => {
  let out = '';
  let err = '';
  const code = runBuildWave7QueueCli(['--check'], {
    repoRoot: ROOT,
    stdout: { write: (s) => { out += s; } },
    stderr: { write: (s) => { err += s; } },
  });
  assert.equal(code, 0, err);
  assert.match(out, /wave7 supporting release queue up to date/);

  let badErr = '';
  const badCode = runBuildWave7QueueCli(['--bogus'], {
    repoRoot: ROOT,
    stdout: { write: () => {} },
    stderr: { write: (s) => { badErr += s; } },
  });
  assert.equal(badCode, 1);
  assert.match(badErr, /CLI_USAGE_ERROR/);
});

test('Wave 7 generated README and Owner decision request pass markdown link checks and carry accurate disk SHA-256 digests', () => {
  const readmeErrors = checkMarkdownFile(path.join(ROOT, OUTPUT_README_REL), ROOT);
  assert.deepEqual(readmeErrors, [], `Broken links in ${OUTPUT_README_REL}: ${JSON.stringify(readmeErrors)}`);

  const reqErrors = checkMarkdownFile(path.join(ROOT, OWNER_REQUEST_REL), ROOT);
  assert.deepEqual(reqErrors, [], `Broken links in ${OWNER_REQUEST_REL}: ${JSON.stringify(reqErrors)}`);

  const reqText = fs.readFileSync(path.join(ROOT, OWNER_REQUEST_REL), 'utf8');
  assert.ok(reqText.includes('AWAITING_OWNER_DECISION / INERT'));
  assert.ok(reqText.includes(lfSha256('docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md')));
  assert.ok(reqText.includes(lfSha256('docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json')));
  assert.ok(reqText.includes(lfSha256('docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md')));
  assert.ok(reqText.includes(lfSha256('docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md')));
  assert.ok(reqText.includes(lfSha256('docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md')));
  assert.ok(reqText.includes(lfSha256('backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json')));
});
