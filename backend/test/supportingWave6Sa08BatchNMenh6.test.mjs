import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, closeDecisions } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { digestOf, tokenOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  FORBIDDEN_BRIGHTNESS_5,
  validateSupExtBlockers,
} from '../../scripts/research/validate-sup-ext-blockers.mjs';
import {
  buildAnti1ReviewPackage,
  preflightSupportingBatches as runSupportingBatchPreflight,
} from '../../scripts/release/preflight-supporting-batches.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Hex = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const BATCH_N_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json';
const WAVE5_COHORTS_REL = 'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const SA08_JSON_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa08-batch-n-menh-6/batch-n-menh-6-verification.v1.json';
const SA08_DOSSIER_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa08-batch-n-menh-6/BATCH_N_MENH_6_DOSSIER.md';
const SA08_TEST_REL = 'backend/test/supportingWave6Sa08BatchNMenh6.test.mjs';

const EXPECTED_6_UNITS = Object.freeze([
  {
    unitId: 'P2:hoa_tinh:menh:1',
    starId: 'hoa_tinh',
    cell: 'hoa_tinh:menh',
    batchSpan: [478, 480],
    cohortPrimaryLine: 479,
    cohortExtraLines: [478, 480],
    headingLine: 478,
    headingText: '火星',
    nativeSex: null,
    inForbiddenBrightness5: true,
    supSetGroup: 'SUP-SISHA',
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-SISHA'],
    extraBlockerIds: ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
  {
    unitId: 'P2:huu_bat:menh:1',
    starId: 'huu_bat',
    cell: 'huu_bat:menh',
    batchSpan: [429, 431],
    cohortPrimaryLine: 430,
    cohortExtraLines: [429, 431],
    headingLine: 429,
    headingText: '右弼入男命吉兇訣',
    nativeSex: 'male',
    inForbiddenBrightness5: true,
    supSetGroup: 'SUP-JI',
    requiredDecisions: [
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPSET/1#SUP-JI',
      'MDC-SUPSET/1#SUP-SHA',
      'MDC-SUPSET/1#SUP-SISHA',
    ],
    extraBlockerIds: ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
  {
    unitId: 'P2:kinh_duong:menh:1',
    starId: 'kinh_duong',
    cell: 'kinh_duong:menh',
    batchSpan: [456, 459],
    cohortPrimaryLine: 458,
    cohortExtraLines: [456, 457, 459],
    headingLine: 456,
    headingText: '擎羊入男命吉兇訣',
    nativeSex: 'male',
    inForbiddenBrightness5: false,
    supSetGroup: 'SUP-SISHA',
    requiredDecisions: [
      'MDC-SUPBR/1#SUP-BR',
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPSET/1#SUP-SISHA',
    ],
    extraBlockerIds: ['OD-P3-COSTARS', 'OD-SUP-THAN-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
  {
    unitId: 'P2:linh_tinh:menh:1',
    starId: 'linh_tinh',
    cell: 'linh_tinh:menh',
    batchSpan: [484, 485],
    cohortPrimaryLine: 485,
    cohortExtraLines: [484],
    headingLine: 484,
    headingText: '鈴星',
    nativeSex: null,
    inForbiddenBrightness5: true,
    supSetGroup: 'SUP-SISHA',
    requiredDecisions: [
      'MDC-SUPCTX/1#SUP-ZONE',
      'MDC-SUPSET/1#SUP-JI',
      'MDC-SUPSET/1#SUP-SISHA',
    ],
    extraBlockerIds: ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
  {
    unitId: 'P2:ta_phu:menh:1',
    starId: 'ta_phu',
    cell: 'ta_phu:menh',
    batchSpan: [418, 420],
    cohortPrimaryLine: 419,
    cohortExtraLines: [418, 420],
    headingLine: 418,
    headingText: '左輔入男命吉兇訣',
    nativeSex: 'male',
    inForbiddenBrightness5: true,
    supSetGroup: 'SUP-JI',
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
    extraBlockerIds: ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
  {
    unitId: 'P2:van_xuong:menh:1',
    starId: 'van_xuong',
    cell: 'van_xuong:menh',
    batchSpan: [393, 395],
    cohortPrimaryLine: 394,
    cohortExtraLines: [393, 395],
    headingLine: 393,
    headingText: '文昌入男命吉兇訣',
    nativeSex: 'male',
    inForbiddenBrightness5: true,
    supSetGroup: 'SUP-JI',
    requiredDecisions: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI'],
    extraBlockerIds: ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01'],
  },
]);

function collectPredicateOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((child) => collectPredicateOps(child, out));
  return out;
}

test('SA-08 verification artifact and dossier exist, use LF-only endings, and pass checkMarkdownFile with zero broken links', () => {
  for (const rel of [SA08_JSON_REL, SA08_DOSSIER_REL, SA08_TEST_REL]) {
    const raw = readRaw(rel);
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with a newline`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with duplicate blank newline`);
  }

  const broken = checkMarkdownFile(path.join(ROOT, SA08_DOSSIER_REL), ROOT);
  assert.deepEqual(broken, [], `Expected 0 broken links in ${SA08_DOSSIER_REL}, got ${JSON.stringify(broken)}`);

  const sa08 = readJson(SA08_JSON_REL);
  assert.equal(sa08.schema, 'b3.wave6-sa08-batch-n-verification/1');
  assert.equal(sa08.subagentId, 'SA-08');
  assert.equal(sa08.targetBatchId, 'batch-n-pre553-menh-ext-6');
  assert.equal(sa08.publication, 'WITHHELD');
  assert.equal(sa08.registeredInV3Release, false);
  assert.equal(sa08.interpretationAllowed, false);
  assert.equal(sa08.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(sa08.governance.rights, 'UNRESOLVED');
  assert.equal(sa08.governance.editorialRelease, 'WITHHELD');
  assert.equal(sa08.governance.expertVerified, false);

  assert.equal(sa08.inputs.batchNManifestLfSha256, sha256Hex(readLf(BATCH_N_REL)));
  assert.equal(sa08.inputs.wave5ExtMenhCohortsLfSha256, sha256Hex(readLf(WAVE5_COHORTS_REL)));
  assert.equal(sa08.inputs.j2FileLfSha256, sha256Hex(readLf(J2_REL)));
  assert.equal(sa08.summary.candidateCount, 6);
  assert.equal(sa08.summary.distinctCellCount, 6);
  assert.equal(sa08.summary.netNewMenhCellsUnlocked, 6);
  assert.equal(sa08.summary.verifiedEngineCastControlsCount, 18);
  assert.equal(sa08.candidates.length, 6);
});

test('All 6 Batch N pre-J2:553 Menh candidates match exact J2 spans, LF SHA-256 digests, heading provenance, and INERT governance', () => {
  const batchN = readJson(BATCH_N_REL);
  const wave5Cohorts = readJson(WAVE5_COHORTS_REL);
  const sa08 = readJson(SA08_JSON_REL);
  const j2Text = readLf(J2_REL);
  const j2Sha = sha256Hex(j2Text);
  const j2Lines = j2Text.split('\n');

  assert.equal(batchN.schema, 'b3.supporting-wave5-release-batch/1');
  assert.equal(batchN.publication, 'WITHHELD');
  assert.equal(batchN.registeredInV3Release, false);
  assert.equal(batchN.interpretationAllowed, false);
  assert.equal(batchN.candidateCount, 6);
  assert.equal(batchN.distinctCellCount, 6);

  const cohortByUnitId = new Map(wave5Cohorts.cohorts.map((c) => [c.unitId, c]));
  const sa08ByUnitId = new Map(sa08.candidates.map((c) => [c.unitId, c]));

  for (const exp of EXPECTED_6_UNITS) {
    const cand = batchN.candidates.find((c) => c.unitId === exp.unitId);
    const cohort = cohortByUnitId.get(exp.unitId);
    const ver = sa08ByUnitId.get(exp.unitId);
    assert.ok(cand, `Missing ${exp.unitId} in Batch N`);
    assert.ok(cohort, `Missing ${exp.unitId} in wave5-ext-menh-cohorts.json`);
    assert.ok(ver, `Missing ${exp.unitId} in SA-08 verification JSON`);

    // INERT preservation
    assert.equal(ver.publication, 'WITHHELD');
    assert.equal(ver.registeredInV3Release, false);
    assert.equal(ver.interpretationAllowed, false);
    assert.equal(ver.candidateToken, tokenOf(exp.unitId));
    assert.equal(cohort.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.releaseEligibility.readyForAnti1EditorialReviewAfterAdoption, false);
    assert.equal(cand.releaseEligibility.unblockCondition, 'REQUIRES_MDC_SUP_AND_EXT_BLOCKER_RULINGS');

    // Exact J2 span and line digests
    const [startLine, endLine] = exp.batchSpan;
    assert.equal(cand.sourceProvenance.line, startLine);
    assert.equal(cand.sourceProvenance.endLine, endLine);
    const expectedSpanText = j2Lines.slice(startLine - 1, endLine).join('\n');
    const expectedSpanSha = sha256Hex(expectedSpanText);
    assert.equal(cand.sourceProvenance.clause, expectedSpanText);
    assert.equal(cand.sourceProvenance.lfSpanSha256, expectedSpanSha);
    assert.equal(cand.sourceProvenance.fileLfSha256, j2Sha);
    assert.equal(ver.sourceVerification.batchNSpanStartLine, startLine);
    assert.equal(ver.sourceVerification.batchNSpanEndLine, endLine);
    assert.equal(ver.sourceVerification.batchNSpanLfSha256, expectedSpanSha);

    // Heading provenance & per-line breakdown
    assert.equal(ver.sourceVerification.headingLine, exp.headingLine);
    assert.equal(ver.sourceVerification.headingText, exp.headingText);
    assert.equal(j2Lines[exp.headingLine - 1], exp.headingText);
    for (const lb of ver.sourceVerification.lineBreakdown) {
      const actualLine = j2Lines[lb.line - 1];
      assert.equal(lb.text, actualLine, `${exp.unitId} J2:${lb.line} text mismatch`);
      assert.equal(lb.lfSha256, sha256Hex(actualLine), `${exp.unitId} J2:${lb.line} sha256 mismatch`);
    }

    // Cohort primary line & extra lines alignment
    assert.equal(cohort.j2Line, exp.cohortPrimaryLine);
    assert.equal(cohort.j2LineSha256, sha256Hex(j2Lines[exp.cohortPrimaryLine - 1]));
    assert.deepEqual(
      cohort.extraSourceLines.map((x) => x.line),
      exp.cohortExtraLines,
    );

    // Editorial & digest integrity
    assert.equal(validEditorial(cand.editorial), true);
    const { releaseEligibility, ...coreCandidate } = cand;
    assert.equal(releaseEligibility.candidateDigestSha256, digestOf(coreCandidate));
    assert.equal(ver.digests.candidateDigestSha256, releaseEligibility.candidateDigestSha256);
    assert.equal(ver.digests.paragraphsSha256, cand.fieldSha256Map.paragraphs);
  }
});

test('Gender restrictions, female negative controls (DOES_NOT_APPLY), and OD-INTERP-01 / OD-INTERP-02 unsoftened female clauses are verified', () => {
  const batchN = readJson(BATCH_N_REL);
  const sa08 = readJson(SA08_JSON_REL);
  const allSupDecisions = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  // 1. Male-restricted units (van_xuong, ta_phu, huu_bat, kinh_duong)
  const maleUnits = ['P2:van_xuong:menh:1', 'P2:ta_phu:menh:1', 'P2:huu_bat:menh:1', 'P2:kinh_duong:menh:1'];
  assert.deepEqual(
    sa08.genderScopeAndNegativeControlAudit.maleRestrictedUnits.map((u) => u.unitId),
    maleUnits,
  );

  for (const unitId of maleUnits) {
    const cand = batchN.candidates.find((c) => c.unitId === unitId);
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const nativeSexLeaf = p2Unit.predicate.items.find((i) => i.op === 'native_sex');
    assert.deepEqual(nativeSexLeaf, { op: 'native_sex', sex: 'male' }, `${unitId} must enforce native_sex: "male"`);

    const femCtrl = cand.witnesses.engineCastControls.femaleControl;
    assert.ok(femCtrl, `${unitId} must have femaleControl`);
    assert.equal(femCtrl.input.gender, 'nu');
    assert.equal(femCtrl.hostPresent, true);

    const cast = normalizedChartCastOf(femCtrl.input);
    const reqClosed = closeDecisions(cand.releaseEligibility.requiredDecisions);
    const resReq = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: reqClosed });
    const resAll = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: allSupDecisions });
    assert.equal(resReq.status, 'NO_MATCH');
    assert.equal(resAll.status, 'NO_MATCH');
    assert.deepEqual(resReq.reasons, ['GENDER_MISMATCH:female']);

    const auditEntry = sa08.genderScopeAndNegativeControlAudit.maleRestrictedUnits.find((u) => u.unitId === unitId);
    assert.equal(auditEntry.semanticDisposition, 'DOES_NOT_APPLY');
    assert.equal(auditEntry.evaluatorReason, 'GENDER_MISMATCH:female');
  }

  // 2. General + 女命 essay units (hoa_tinh, linh_tinh)
  for (const unitId of ['P2:hoa_tinh:menh:1', 'P2:linh_tinh:menh:1']) {
    const cand = batchN.candidates.find((c) => c.unitId === unitId);
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const ops = collectPredicateOps(p2Unit.predicate);
    assert.equal(ops.includes('native_sex'), false, `${unitId} must not restrict native_sex`);

    const femCtrl = cand.witnesses.engineCastControls.unresolvedFemaleHostMatch;
    assert.ok(femCtrl, `${unitId} must have unresolvedFemaleHostMatch`);
    assert.equal(femCtrl.input.gender, 'nu');
    assert.equal(femCtrl.hostPresent, true);

    const cast = normalizedChartCastOf(femCtrl.input);
    const reqClosed = closeDecisions(cand.releaseEligibility.requiredDecisions);
    const resReq = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: reqClosed });
    assert.equal(resReq.status, 'UNRESOLVED');

    // Verify unsoftened female reading in paragraph 3 and sentenceMap[2]
    assert.equal(cand.editorial.paragraphs.length, 3);
    assert.match(cand.editorial.paragraphs[2], /Đối với nữ mệnh/);
    assert.equal(cand.sentenceMap.length, 3);
    assert.match(cand.sentenceMap[2].sourceClause, /^女命/);
  }
});

test('FORBIDDEN_BRIGHTNESS_5 non-invocation, kinh_duong unmapped 閑宮, set membership, selfExclusionDisclosure, and per-candidate unlock decomposition are verified', () => {
  const batchN = readJson(BATCH_N_REL);
  const sa08 = readJson(SA08_JSON_REL);
  const supBrMatrix = readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json');

  assert.deepEqual(
    [...FORBIDDEN_BRIGHTNESS_5].sort(),
    ['hoa_tinh', 'huu_bat', 'linh_tinh', 'ta_phu', 'van_xuong'],
  );

  for (const exp of EXPECTED_6_UNITS) {
    const cand = batchN.candidates.find((c) => c.unitId === exp.unitId);
    const ver = sa08.candidates.find((c) => c.unitId === exp.unitId);
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const ops = collectPredicateOps(p2Unit.predicate);

    assert.equal(ops.includes('brightness'), false, `${exp.unitId} must not contain a brightness op leaf`);
    assert.equal(ops.includes('unresolved'), true, `${exp.unitId} must contain fail-closed unresolved leaf`);

    if (exp.inForbiddenBrightness5) {
      assert.equal(FORBIDDEN_BRIGHTNESS_5.has(exp.starId), true);
      assert.equal(p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${exp.unitId} must not declare SUP-BR`);
      assert.equal(cand.releaseEligibility.requiredDecisions.includes(DK.SUP_BR), false);
      assert.equal(ver.brightnessVerification.inForbiddenBrightness5, true);
      assert.equal(ver.brightnessVerification.declaresSupBrDecisionKey, false);
      assert.equal(ver.brightnessVerification.hasBrightnessPredicateLeaf, false);

      // Reconcile against supbr-ext-primary-witness-matrix targetedCells
      const matrixRow = supBrMatrix.targetedCells.find((tc) => tc.unitId === exp.unitId);
      assert.ok(matrixRow, `${exp.unitId} must be in supbr-ext-primary-witness-matrix.v1.json`);
      assert.equal(ver.unlockDecomposition.perRulingSubRequirements.odSupBrExt01.targetedMatrixCellIndex, matrixRow.index);
    } else {
      // kinh_duong:menh
      assert.equal(exp.starId, 'kinh_duong');
      assert.equal(p2Unit.requiredDecisions.includes(DK.SUP_BR), true);
      assert.equal(cand.conditionsAndExceptions.extraBlockedOperands.includes('UNMAPPED_BRIGHTNESS_TOKEN:XIAN_GONG'), true);
      assert.equal(ver.brightnessVerification.inForbiddenBrightness5, false);
      assert.equal(ver.brightnessVerification.declaresSupBrDecisionKey, true);
      assert.match(
        ver.unlockDecomposition.perRulingSubRequirements.odSupBrExt01.subRulingRequired,
        /KINH_DUONG_MENH_XIAN_GONG_GRADE_UNMAPPED/,
      );
    }

    // Set membership & selfExclusionDisclosure
    const sed = cand.conditionsAndExceptions.selfExclusionDisclosure;
    assert.equal(sed.hostStarId, exp.starId);
    assert.equal(sed.rule, 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH');
    assert.equal(typeof sed.disclosedVi === 'string' && sed.disclosedVi.length > 10, true);
    assert.equal(ver.setMembershipAndSelfExclusion.supSetGroup, exp.supSetGroup);
    if (exp.supSetGroup === 'SUP-JI') {
      assert.equal(sed.hostMemberOfSupSetJi, true);
      assert.equal(ver.setMembershipAndSelfExclusion.hostMemberOfSupSetJi, true);
    } else {
      assert.equal(sed.hostMemberOfSupSetSisha, true);
      assert.equal(ver.setMembershipAndSelfExclusion.hostMemberOfSupSetSisha, true);
    }

    // Unlock decomposition alignment
    assert.equal(ver.unlockDecomposition.netNewCell, exp.cell);
    assert.deepEqual(ver.unlockDecomposition.requiredDecisions, exp.requiredDecisions);
    assert.deepEqual(ver.unlockDecomposition.extraBlockerIds, exp.extraBlockerIds);
    assert.deepEqual(
      ver.unlockDecomposition.extraBlockedOperands,
      cand.conditionsAndExceptions.extraBlockedOperands,
    );
  }
});

test('runSupportingBatchPreflight on batch-n-pre553-menh-ext-6/batch.v1.json passes with preflightValid === true and validateSupExtBlockers passes', () => {
  const preflight = runSupportingBatchPreflight({
    repoRoot: ROOT,
    inputs: [BATCH_N_REL],
  });
  assert.equal(preflight.preflightValid, true, `Expected preflightValid === true, errors=${JSON.stringify(preflight.errors)}`);
  assert.equal(preflight.validationOk, true);
  assert.equal(preflight.hasConflicts, false);
  assert.equal(preflight.promotionAuthorized, false);
  assert.equal(preflight.promotionStatus, 'BLOCKED_EXTRA_UNRESOLVED_OPERANDS');
  assert.equal(preflight.publication, 'WITHHELD');
  assert.equal(preflight.registeredInV3Release, false);
  assert.equal(preflight.interpretationAllowed, false);
  assert.equal(preflight.summary.candidateCount, 6);
  assert.equal(preflight.summary.distinctCellCount, 6);
  assert.equal(preflight.summary.partialUnresolvedCount, 6);
  assert.equal(preflight.summary.cleanEvaluatableCount, 0);

  const reviewPkg = buildAnti1ReviewPackage(preflight);
  assert.equal(reviewPkg.preflightValid, true);
  assert.equal(reviewPkg.publication, 'WITHHELD');
  assert.equal(reviewPkg.registeredInV3Release, false);
  assert.equal(reviewPkg.interpretationAllowed, false);
  assert.equal(reviewPkg.counts.candidates, 6);
  assert.equal(reviewPkg.counts.distinctCells, 6);

  const extRes = validateSupExtBlockers({ repoRoot: ROOT });
  assert.equal(extRes.ok, true, `validateSupExtBlockers failed: ${extRes.errors.join('\n')}`);
  assert.equal(extRes.summary.wave5Cohorts, 6);
  assert.equal(extRes.summary.wave5Controls, 18);
  assert.equal(extRes.summary.batchNCandidates, 6);
  assert.equal(extRes.summary.totalPreparedCohorts, 105);
  assert.equal(extRes.summary.totalPreparedCells, 100);
});
