import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MATRIX_PATH } from '../../scripts/release/audit-supporting-release.mjs';
import {
  MANIFEST_SCHEMA,
  checkManifestAgainstDefinitions,
  manifestProblems,
  readManifest,
  REVIEW_INPUT_BINDING,
} from '../../scripts/release/rebuild-supporting-source-context.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Hex = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const SA13_QUEUE_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa13-source-rights-audit/source-rights-decision-queue.v1.json';
const SA13_AUDIT_MD_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa13-source-rights-audit/SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md';

const BATCH_DIRS_14 = Object.freeze([
  'batch-a-supctx-ready-1',
  'batch-b-supctx-ready-2',
  'batch-c-supbr-ready',
  'batch-d-supset-ready-1',
  'batch-e-supset-and-trio-ready',
  'batch-f-supctx-ext-gated',
  'batch-g-supbr-ext-gated',
  'batch-h-supset-ext-gated-1',
  'batch-i-supset-ext-gated-2',
  'batch-j-supset-ext-gated-3',
  'batch-k-supgrp-cohost-ready',
  'batch-l-supgrp-blocked-ext',
  'batch-m-v3-sibling-successors',
  'batch-n-pre553-menh-ext-6',
]);

const CANONICAL_CLASSIFICATIONS = new Set([
  'verified',
  'disputed',
  'incomplete',
  'restricted',
  'unresolved',
]);

test('SA-13 source-rights-decision-queue.v1.json is well-formed LF-only JSON and enforces UNRESOLVED sourceAuthentication and rights across all 7 source families', () => {
  const raw = readRaw(SA13_QUEUE_REL);
  assert.equal(raw.includes('\r\n'), false, 'source-rights-decision-queue.v1.json must use LF-only line endings');
  assert.equal(raw.endsWith('\n'), true, 'source-rights-decision-queue.v1.json must end with a trailing newline');

  const queue = JSON.parse(raw);
  assert.equal(queue.schema, 'b3.wave6-sa13-source-rights-queue/1');
  assert.equal(queue.workstream, 'SA-13');
  assert.equal(queue.policy, 'b3-release-policy/3');
  assert.equal(queue.registeredInV3Release, false);
  assert.equal(queue.interpretationAllowed, false);
  assert.equal(queue.sourceAuthentication, 'UNRESOLVED');
  assert.equal(queue.rights, 'UNRESOLVED');
  assert.equal(queue.summary.allSourceAuthenticationUnresolved, true);
  assert.equal(queue.summary.allRightsUnresolved, true);

  assert.deepEqual(queue.canonicalSchemaClassificationsVocabulary, [
    'verified',
    'disputed',
    'incomplete',
    'restricted',
    'unresolved',
  ]);

  // Verify authoritative input hashes match tracked repository files
  for (const [key, info] of Object.entries(queue.authoritativeInputs)) {
    assert.ok(fs.existsSync(path.join(ROOT, info.path)), `missing authoritative input ${key}: ${info.path}`);
    assert.equal(info.lfSha256, sha256Hex(readLf(info.path)), `sha256 mismatch on ${key}`);
  }

  // Verify all 7 source families
  assert.equal(queue.sourceFamilies7.length, 7);
  const famMap = new Map(queue.sourceFamilies7.map((f) => [f.familyId, f]));
  assert.deepEqual(
    queue.sourceFamilies7.map((f) => f.familyId),
    [
      'J2',
      'TOAN_THU_WIKISOURCE_J1',
      'J3',
      'NAJ_W1',
      'TOAN_THU_ZHU_XING_WEN_DA',
      'TAN_BIEN_1973',
      'CLASS_D_MODERN_COPYRIGHTED',
    ],
  );

  for (const fam of queue.sourceFamilies7) {
    assert.equal(
      CANONICAL_CLASSIFICATIONS.has(fam.canonicalSchemaClassification),
      true,
      `invalid schema classification on ${fam.familyId}`,
    );
    for (const sec of fam.secondaryClassifications ?? []) {
      assert.equal(CANONICAL_CLASSIFICATIONS.has(sec), true, `invalid secondary classification ${sec}`);
    }
    assert.equal(fam.sourceAuthentication, 'UNRESOLVED', `${fam.familyId} sourceAuthentication must be UNRESOLVED`);
    assert.equal(fam.rights, 'UNRESOLVED', `${fam.familyId} rights must be UNRESOLVED`);
  }

  // 1. J2: 98/105 prepared cohorts (92 in Batches A-M + 6 in Batch N), policy-eligible
  const j2 = famMap.get('J2');
  assert.equal(j2.canonicalSchemaClassification, 'verified');
  assert.equal(j2.preparedCohortCount, 98);
  assert.equal(j2.batchesAMCohortCount, 92);
  assert.equal(j2.batchNCohortCount, 6);
  assert.equal(j2.policyEligibleForCanonicalRegistration, true);
  assert.equal(j2.requiresNewSourceOrLocatorGate, false);

  // 2. TOAN_THU_WIKISOURCE_J1: 4/105 cohorts in Batch K, policy-eligible once MDC-SUPGRP/1 adopted
  const j1 = famMap.get('TOAN_THU_WIKISOURCE_J1');
  assert.equal(j1.canonicalSchemaClassification, 'verified');
  assert.equal(j1.preparedCohortCount, 4);
  assert.deepEqual(j1.unitIds, [
    'P2:thien_hu:menh:1',
    'P2:thien_hu:phu_mau:1',
    'P2:thien_khoc:menh:1',
    'P2:thien_khoc:phu_mau:1',
  ]);
  assert.equal(j1.policyEligibleForCanonicalRegistration, true);
  assert.equal(j1.requiresNewSourceOrLocatorGate, false);

  // 3. J3: 1/105 cohort (P2:thien_ma:phu_the:1 in Batch E), blocked on J3_LOCATOR_SUPPORT + SUPCTX_ESSAY_J3_SCOPE_NOTE
  const j3 = famMap.get('J3');
  assert.equal(j3.canonicalSchemaClassification, 'incomplete');
  assert.equal(j3.preparedCohortCount, 1);
  assert.deepEqual(j3.unitIds, ['P2:thien_ma:phu_the:1']);
  assert.equal(j3.policyEligibleForCanonicalRegistration, false);
  assert.equal(j3.requiresNewSourceOrLocatorGate, true);
  assert.deepEqual(j3.extraRegistrationBlockers, ['J3_LOCATOR_SUPPORT', 'SUPCTX_ESSAY_J3_SCOPE_NOTE']);

  // 4. NAJ_W1 / W1_NAJ: 2/105 cohorts (P2:thien_ma:phu_the:2 in Batch E and P2:van_khuc:phuc_duc:1 in Batch K)
  const w1 = famMap.get('NAJ_W1');
  assert.equal(w1.canonicalSchemaClassification, 'incomplete');
  assert.equal(w1.preparedCohortCount, 2);
  assert.deepEqual(w1.unitIds, ['P2:thien_ma:phu_the:2', 'P2:van_khuc:phuc_duc:1']);
  assert.equal(w1.policyEligibleForCanonicalRegistration, false);
  assert.equal(w1.requiresNewSourceOrLocatorGate, true);
  assert.ok(w1.extraRegistrationBlockers.includes('W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED'));
  assert.ok(w1.extraRegistrationBlockers.includes('W1_V2_F0025_PRIMARY_RESTORATION'));

  // 5. TOAN_THU_ZHU_XING_WEN_DA: 2 remaining SOURCE_READY cells (thien_hinh:menh, thien_dieu:menh)
  const qa = famMap.get('TOAN_THU_ZHU_XING_WEN_DA');
  assert.equal(qa.canonicalSchemaClassification, 'incomplete');
  assert.equal(qa.preparedCohortCount, 0);
  assert.equal(qa.unpreparedSourceReadyCellCount, 2);
  assert.deepEqual(qa.cells, ['thien_hinh:menh', 'thien_dieu:menh']);
  assert.ok(qa.extraRegistrationBlockers.includes('OD-SUP-THAN-01#Q1b'));
  assert.ok(qa.extraRegistrationBlockers.includes('SUPPORTING_TOAN_THU_QA_SOURCE_FAMILY'));

  // 6. TAN_BIEN_1973: 359 BLOCKED_WITH_EVIDENCE, 9 remaining SOURCE_READY (Q1a=4, Q2=5), 6 general REPRODUCIBLE_WITH_AUTHORIZED_SOURCE
  const tb = famMap.get('TAN_BIEN_1973');
  assert.equal(tb.canonicalSchemaClassification, 'restricted');
  assert.equal(tb.governingDecisionId, 'OD-SRC-TB-01');
  assert.equal(tb.preparedCohortCount, 0);
  assert.equal(tb.blockedWithEvidenceCellCount, 359);
  assert.equal(tb.remainingSourceReadyCellCount, 9);
  assert.equal(tb.remainingSourceReadySubBuckets.q1aMenhCommaThan.length, 4);
  assert.equal(tb.remainingSourceReadySubBuckets.q2ChapterIntroCautions.length, 5);
  assert.equal(tb.generalSupportingReproducibleWithAuthorizedSourceCount, 6);
  assert.equal(tb.policyEligibleForCanonicalRegistration, false);

  // 7. CLASS_D_MODERN_COPYRIGHTED: restricted / QUARANTINED_DO_NOT_INGEST
  const cd = famMap.get('CLASS_D_MODERN_COPYRIGHTED');
  assert.equal(cd.canonicalSchemaClassification, 'restricted');
  assert.equal(cd.disposition, 'QUARANTINED_DO_NOT_INGEST');
  assert.equal(cd.policyStatus, 'QUARANTINED_DO_NOT_INGEST');
  assert.equal(cd.preparedCohortCount, 0);
  assert.equal(cd.policyEligibleForCanonicalRegistration, false);
  assert.ok(cd.quarantinedSources.some((s) => s.includes('978-988-8317-12-7')));
  assert.ok(cd.quarantinedSources.some((s) => s.includes('Master Ni')));
});

test('SA-13 verifies all 105 Batches A-N candidates and the exact 102/105 policy-eligible vs 3 locator/plate-gated partition', () => {
  const queue = readJson(SA13_QUEUE_REL);
  assert.equal(queue.summary.totalBatchesAudited, 14);
  assert.equal(queue.summary.totalPreparedCandidates, 105);
  assert.equal(queue.summary.batchesAMCandidates, 99);
  assert.equal(queue.summary.batchNCandidates, 6);
  assert.equal(queue.summary.policyEligibleCohortsTotal, 102);
  assert.equal(queue.summary.policyEligibleJ2CohortsTotal, 98);
  assert.equal(queue.summary.policyEligibleJ2CohortsBatchesAM, 92);
  assert.equal(queue.summary.policyEligibleJ2CohortsBatchN, 6);
  assert.equal(queue.summary.policyEligibleWikisourceJ1CohortsTotal, 4);
  assert.equal(queue.summary.distinctCellsExcludingLocatorPlateGated3, 97);
  assert.equal(queue.summary.locatorOrPlateGatedCohortsTotal, 3);
  assert.equal(queue.batches.length, 14);
  assert.equal(queue.candidates.length, 105);

  // Cross-verify every single candidate against the 14 batch.v1.json files on disk
  const batchCandidatesFromDisk = [];
  for (const [idx, bId] of BATCH_DIRS_14.entries()) {
    const rel = `docs/engineering/release-preparation/supporting-wave5-batches/${bId}/batch.v1.json`;
    const bDoc = readJson(rel);
    const bSummary = queue.batches[idx];
    assert.equal(bSummary.batchId, bId);
    assert.equal(bSummary.manifestPath, rel);
    assert.equal(bSummary.candidateCount, bDoc.candidates.length);
    assert.equal(bSummary.distinctCellCount, bDoc.distinctCellCount);
    assert.deepEqual(
      bSummary.unitIds,
      bDoc.candidates.map((c) => c.unitId),
    );
    for (const c of bDoc.candidates) {
      batchCandidatesFromDisk.push({ batchId: bId, raw: c });
    }
  }
  assert.equal(batchCandidatesFromDisk.length, 105);

  const seenUnits = new Set();
  for (let i = 0; i < 105; i += 1) {
    const qCand = queue.candidates[i];
    const { batchId, raw } = batchCandidatesFromDisk[i];
    assert.equal(qCand.unitId, raw.unitId);
    assert.equal(qCand.batchId, batchId);
    assert.equal(qCand.starId, raw.starId);
    assert.equal(qCand.palace, raw.palace);
    assert.equal(qCand.cell, raw.cell || `${raw.starId}:${raw.palace}`);
    assert.equal(seenUnits.has(qCand.unitId), false, `duplicate unitId ${qCand.unitId}`);
    seenUnits.add(qCand.unitId);

    // Every candidate must enforce UNRESOLVED sourceAuthentication and rights both in batch.v1.json and in SA-13 queue
    assert.equal(raw.sourceProvenance.sourceAuthentication, 'UNRESOLVED', `${qCand.unitId} raw sourceAuthentication`);
    assert.equal(raw.sourceProvenance.rights, 'UNRESOLVED', `${qCand.unitId} raw rights`);
    assert.equal(qCand.sourceAuthentication, 'UNRESOLVED', `${qCand.unitId} queue sourceAuthentication`);
    assert.equal(qCand.rights, 'UNRESOLVED', `${qCand.unitId} queue rights`);

    // Source file must exist and match SHA-256
    assert.ok(fs.existsSync(path.join(ROOT, qCand.sourcePath)), `missing sourcePath for ${qCand.unitId}: ${qCand.sourcePath}`);
    assert.equal(qCand.sourceFileSha256, sha256Hex(readLf(qCand.sourcePath)), `source file sha256 mismatch on ${qCand.unitId}`);
    assert.ok(
      typeof qCand.lineOrSpanSha256 === 'string' && /^[0-9a-f]{64}$/.test(qCand.lineOrSpanSha256),
      `missing lineOrSpanSha256 on ${qCand.unitId}`,
    );
  }

  // Verify exact 102 policy-eligible vs 3 locator/plate-gated cohorts
  const eligible = queue.candidates.filter((c) => c.policyEligibleWithoutNewSourceGate);
  const gated = queue.candidates.filter((c) => !c.policyEligibleWithoutNewSourceGate);
  assert.equal(eligible.length, 102);
  assert.equal(gated.length, 3);
  assert.equal(eligible.filter((c) => c.sourceFamily === 'J2').length, 98);
  assert.equal(eligible.filter((c) => c.sourceFamily === 'TOAN_THU_WIKISOURCE_J1').length, 4);
  assert.deepEqual(
    gated.map((c) => [c.unitId, c.sourceFamily, c.extraSourceRegistrationGates]),
    [
      ['P2:thien_ma:phu_the:1', 'J3', ['J3_LOCATOR_SUPPORT', 'SUPCTX_ESSAY_J3_SCOPE_NOTE']],
      ['P2:thien_ma:phu_the:2', 'NAJ_W1', ['W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED', 'W1_SCOPE_OUTSIDE_J2_553_847']],
      [
        'P2:van_khuc:phuc_duc:1',
        'NAJ_W1',
        ['W1_V2_F0025_PRIMARY_RESTORATION', 'W1_BRIGHTNESS_TABLE_CROSS_CHECK', 'SUPCTX_W1_RESTORATION_SCOPE'],
      ],
    ],
  );
  assert.equal(queue.preparedCohortsEligibilityPartition.policyEligibleCohorts.count, 102);
  assert.equal(
    queue.preparedCohortsEligibilityPartition.policyEligibleCohorts.distinctCellCounts
      .all14BatchesExcluding3LocatorPlateGatedCohorts,
    97,
  );
  assert.equal(queue.preparedCohortsEligibilityPartition.locatorOrPlateGatedCohorts.count, 3);
});

test('SA-13 reconciles the 79 general supporting stars, 80 canonical audit records, and source-context-manifest.json reproducibility counts (78 RELEASED, 1 SOURCE_BLOCKED pha_toai, 1 RECORD_BLOCKED tuong_quan)', () => {
  const queue = readJson(SA13_QUEUE_REL);
  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const manifest = readManifest(ROOT);
  const matrix = readJson(MATRIX_PATH);

  assert.equal(supRel.policy, 'b3-release-policy/3');
  assert.equal(supRel.stars.length, 79);
  assert.equal(supRel.stars.filter((s) => s.publication === 'released').length, 79);
  for (const s of supRel.stars) {
    assert.equal(s.provenance.sourceAuthentication, 'unverified', `${s.starId} must carry unverified disclosure`);
  }

  assert.deepEqual(manifestProblems(manifest), []);
  assert.equal(manifest.schema, MANIFEST_SCHEMA);
  assert.equal(manifest.sourceAuthentication, 'UNRESOLVED');
  assert.equal(manifest.rights, 'UNRESOLVED');
  assert.equal(checkManifestAgainstDefinitions({ root: ROOT, manifest }).length, 6);

  assert.equal(matrix.records.length, 80);
  assert.deepEqual(matrix.classifications, {
    RECORD_BLOCKED: 1,
    RELEASED: 78,
    SOURCE_BLOCKED: 1,
  });
  assert.deepEqual(matrix.sourceReproducibility, {
    NOT_REPRODUCIBLE: 2,
    NOT_REQUIRED: 72,
    REPRODUCIBLE_WITH_AUTHORIZED_SOURCE: 6,
  });
  assert.equal(Object.hasOwn(matrix.sourceReproducibility, 'CLEAN_CHECKOUT'), false);

  const genAudit = queue.generalSupportingReleaseAndReproducibilityAudit;
  assert.equal(genAudit.catalogIdentitiesCount, 79);
  assert.equal(genAudit.publicReleasedStarsCount, 79);
  assert.equal(genAudit.canonicalAuditRecordsCount, 80);
  assert.deepEqual(genAudit.auditClassifications, {
    RELEASED: 78,
    SOURCE_BLOCKED: 1,
    RECORD_BLOCKED: 1,
  });
  assert.deepEqual(genAudit.sourceReproducibilityCounts, {
    NOT_REQUIRED: 72,
    REPRODUCIBLE_WITH_AUTHORIZED_SOURCE: 6,
    NOT_REPRODUCIBLE: 2,
  });
  assert.equal(genAudit.cleanCheckoutPresent, false);
  assert.equal(genAudit.reproducibleWithAuthorizedSourceRecords.length, 6);
  assert.deepEqual(
    genAudit.reproducibleWithAuthorizedSourceRecords.map((r) => r.recordId).sort(),
    [
      'supporting-stars-v1.dau_quan',
      'supporting-stars-v1.giai_than',
      'supporting-stars-v1.quan_phu_f9',
      'supporting-stars-v1.thai_tue',
      'supporting-stars-v1.thien_tai',
      'supporting-stars-v1.thieu_am',
    ],
  );
  for (const row of genAudit.reproducibleWithAuthorizedSourceRecords) {
    assert.equal(row.reviewInputBinding, REVIEW_INPUT_BINDING);
    assert.equal(row.sourceAuthentication, 'UNRESOLVED');
    assert.equal(row.rights, 'UNRESOLVED');
  }

  // Verify the 2 notReproducible rows: tuong_quan (RECORD_BLOCKED) and pha_toai (SOURCE_BLOCKED)
  const [tq, pt] = genAudit.notReproducibleRecords;
  assert.equal(tq.recordId, 'supporting-stars-v1.tuong_quan');
  assert.equal(tq.auditClassification, 'RECORD_BLOCKED');
  assert.equal(tq.publication, 'withheld');
  assert.equal(tq.starServedBy, 'supporting-stars-v1.tuong_quan.toan_thu');
  assert.deepEqual(tq.blockers, ['RECORD_MALFORMED', 'BLOCKED_FULL_ORIGINAL_CONTEXT']);

  assert.equal(pt.recordId, 'supporting-stars-v1.pha_toai');
  assert.equal(pt.auditClassification, 'SOURCE_BLOCKED');
  assert.equal(pt.publication, 'released');
  assert.deepEqual(pt.blockers, []);
});

test('SA-13 enforces OD-SRC-TB-01, RIGHTS_MATRIX releaseAuthorized: NO, 12 remaining unprepared SOURCE_READY cells, and Class D / 6-group quarantine boundaries', () => {
  const queue = readJson(SA13_QUEUE_REL);
  const rightsMatrix = readJson('docs/knowledge/research/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json');
  const c14 = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  const thanAudit = readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json');

  assert.equal(rightsMatrix.releaseAuthorized, 'NO');
  for (const entry of rightsMatrix.entries) {
    assert.equal(entry.releaseAuthorized, 'NO', `RIGHTS_MATRIX ${entry.entryId} must keep releaseAuthorized: NO`);
  }

  assert.equal(c14.counts.BLOCKED_WITH_EVIDENCE, 359);
  assert.equal(c14.noSourceCells, 475);
  assert.equal(queue.summary.tanBienBlockedWithEvidenceCells, 359);
  assert.equal(queue.summary.noSourceUnfabricatedCells, 475);

  // Verify 12 remaining unprepared SOURCE_READY cells after Batch N (2 Q1b + 9 Tan Bien + 1 Temporal D7)
  const rem12 = queue.remainingUnpreparedSourceReady12Queue;
  assert.equal(rem12.totalCells, 12);
  assert.equal(rem12.toanThuZhuXingWenDaQ1b_2.length, 2);
  assert.equal(rem12.tanBienQ1aAndQ2_9.length, 9);
  assert.equal(rem12.temporalScopeD7_1.length, 1);
  assert.equal(
    rem12.toanThuZhuXingWenDaQ1b_2.length + rem12.tanBienQ1aAndQ2_9.length + rem12.temporalScopeD7_1.length,
    thanAudit.sourceReady12RemainingAudit.totalUnpreparedSourceReadyAfterWave5,
  );

  // Verify mandatory 6 quarantine groups and edition/author separations
  assert.equal(queue.mandatoryIsolationAndQuarantineRules.mandatoryIsolationGroups6.length, 6);
  assert.equal(
    queue.mandatoryIsolationAndQuarantineRules.strictEditionAndAuthorSeparation.tiepLam1581VsNajW1.nonIdentityConfirmed,
    true,
  );
  assert.equal(
    queue.mandatoryIsolationAndQuarantineRules.strictEditionAndAuthorSeparation.toyoBunkoVII_3_157.hasImage,
    false,
  );
  assert.equal(
    queue.mandatoryIsolationAndQuarantineRules.strictEditionAndAuthorSeparation.nguyenPhatLocVsNguyenManhBao
      .mustNeverMergeAuthors,
    true,
  );
});

test('SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md uses LF-only line endings and passes checkMarkdownFile with zero broken links', () => {
  const mdText = readRaw(SA13_AUDIT_MD_REL);
  assert.equal(mdText.includes('\r\n'), false, 'SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md must use LF-only line endings');
  assert.equal(mdText.endsWith('\n'), true, 'SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md must end with a newline');
  assert.match(mdText, /b3\.wave6-sa13-source-rights-queue\/1/);
  assert.match(mdText, /102 \/ 105/);
  assert.match(mdText, /OD-SRC-TB-01/);
  assert.match(mdText, /OD-REV-CLAIMS-01/);
  assert.match(mdText, /QUARANTINED_DO_NOT_INGEST/);

  const broken = checkMarkdownFile(path.join(ROOT, SA13_AUDIT_MD_REL), ROOT);
  assert.deepEqual(broken, [], `SOURCE_AUTHENTICATION_AND_RIGHTS_AUDIT.md has broken links: ${JSON.stringify(broken)}`);
});
