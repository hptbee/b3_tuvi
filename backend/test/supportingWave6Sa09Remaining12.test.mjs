import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChartInput } from '../src/engine/chartInput.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { digestOf, tokenOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  EDITORIAL_STRING_FIELDS,
  HAN_RE,
  INTERNAL_CODE_RE,
  PRIOR_PREPARED_COHORT_FILES,
} from '../../scripts/research/validate-sup-ext-blockers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Hex = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const SA09_JSON_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json';
const SA09_MD_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/REMAINING_12_SOURCE_READY_DISPOSITION.md';
const SA09_TEST_REL = 'backend/test/supportingWave6Sa09Remaining12.test.mjs';

const THAN_AUDIT_REL = 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json';
const QING_HINH_REL = 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt';
const QING_DIEU_REL = 'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-dieu.txt';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const DISP30_REL = 'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/source-ready-30-disposition.json';
const WAVE5_COHORTS_REL = 'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json';
const OD_SUP_THAN_DRAFT_REL = 'docs/engineering/supporting-campaign/contextual-wave-2/OD-SUP-THAN-01.draft.md';

const EXPECTED_12_CELLS = Object.freeze([
  'thien_hinh:menh',
  'thien_dieu:menh',
  'dau_quan:quan_loc',
  'tue_pha:menh',
  'thien_ma:menh',
  'dao_hoa:menh',
  'hong_loan:menh',
  'thai_tue:phu_the',
  'tuong_quan:phu_the',
  'phuc_binh:phu_the',
  'thien_khoc:tat_ach',
  'thien_hu:tat_ach',
]);

test('SA-09 owned files exist, use LF-only endings, and pass checkMarkdownFile with zero broken links', () => {
  for (const rel of [SA09_JSON_REL, SA09_MD_REL, SA09_TEST_REL]) {
    const raw = readRaw(rel);
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with a trailing newline`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with duplicate blank newline`);
  }

  const broken = checkMarkdownFile(path.join(ROOT, SA09_MD_REL), ROOT);
  assert.deepEqual(broken, [], `Expected 0 broken links in ${SA09_MD_REL}, got ${JSON.stringify(broken)}`);
});

test('SA-09 Batch O manifest reconciles 87 + 12 = 99 SOURCE_READY accounting and matches all input LF SHA-256 pins', () => {
  const pkg = readJson(SA09_JSON_REL);
  assert.equal(pkg.schema, 'b3.wave6-sa09-remaining-12-source-ready/1');
  assert.equal(pkg.subagentId, 'SA-09');
  assert.equal(pkg.batchId, 'batch-o-remaining-12-source-ready');
  assert.equal(pkg.publication, 'WITHHELD');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.interpretationAllowed, false);
  assert.equal(pkg.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(pkg.governance.rights, 'UNRESOLVED');
  assert.equal(pkg.governance.editorialRelease, 'WITHHELD');
  assert.equal(pkg.governance.expertVerified, false);

  assert.equal(pkg.inputs.thanAndW1LeadsAuditLfSha256, sha256Hex(readLf(THAN_AUDIT_REL)));
  assert.equal(pkg.inputs.qingHinhLfSha256, sha256Hex(readLf(QING_HINH_REL)));
  assert.equal(pkg.inputs.qingDieuLfSha256, sha256Hex(readLf(QING_DIEU_REL)));
  assert.equal(pkg.inputs.derivedJuan2LfSha256, sha256Hex(readLf(J2_REL)));
  assert.equal(pkg.inputs.sourceReady30DispositionLfSha256, sha256Hex(readLf(DISP30_REL)));
  assert.equal(pkg.inputs.wave5ExtMenhCohortsLfSha256, sha256Hex(readLf(WAVE5_COHORTS_REL)));
  assert.equal(pkg.inputs.odSupThan01DraftLfSha256, sha256Hex(readLf(OD_SUP_THAN_DRAFT_REL)));

  // Verify 87 + 12 = 99 SOURCE_READY accounting against source-ready-30-disposition.json and wave5-ext-menh-cohorts.json
  const disp30 = readJson(DISP30_REL);
  const wave5 = readJson(WAVE5_COHORTS_REL);
  const thanAudit = readJson(THAN_AUDIT_REL);

  assert.equal(disp30.wave15Result.totalSourceReadyPrepared, 81);
  assert.equal(disp30.wave15Result.sourceReadyTotal, 99);
  assert.equal(wave5.cumulativePreparedSummary.wave5ExtMenhCellsAdded, 6);
  assert.equal(wave5.cumulativePreparedSummary.sourceReadyPreparedCells, 87);
  assert.equal(wave5.cumulativePreparedSummary.remainingUnpreparedSourceReadyCells, 12);
  assert.equal(thanAudit.sourceReady12RemainingAudit.totalUnpreparedSourceReadyAfterWave5, 12);

  const acc = pkg.sourceReadyAccounting;
  assert.equal(acc.sourceReadyTotalCells, 99);
  assert.equal(acc.priorSourceReadyPreparedThroughWave15, 81);
  assert.equal(acc.wave5BatchNPre553MenhCellsPrepared, 6);
  assert.equal(acc.sourceReadyPreparedCellsIn105Pool, 87);
  assert.equal(acc.remainingSourceReadyCellsCount, 12);
  assert.equal(acc.sourceReadyPreparedCellsIn105Pool + acc.remainingSourceReadyCellsCount, acc.sourceReadyTotalCells);
  assert.equal(acc.accountingEquation, '87 + 12 = 99');
  assert.deepEqual(acc.remaining12Breakdown, {
    odSupThan01Total: 11,
    group1ClassicalToanThuQaQ1bAuthoredCount: 2,
    group2TemporalNatalSplitDauQuanQuanLocCount: 1,
    group3TanBienMetadataOnlyFailClosedCount: 9,
    group3Q1aTanBienMenhCommaThanCount: 4,
    group3Q2TanBienChapterIntroCautionsCount: 5,
  });

  // Verify exact 12 cells and zero overlap with the 100 distinct cells in the 105-cohort prepared pool
  const preparedCells100 = new Set();
  for (const rel of [...PRIOR_PREPARED_COHORT_FILES, WAVE5_COHORTS_REL]) {
    const bundle = readJson(rel);
    for (const c of bundle.cohorts ?? []) {
      preparedCells100.add(`${c.starId}:${c.palace}`);
    }
  }
  assert.equal(preparedCells100.size, 100);

  assert.equal(pkg.cellsIndex.length, 12);
  assert.deepEqual(
    pkg.cellsIndex.map((x) => x.cell),
    EXPECTED_12_CELLS,
  );
  for (const entry of pkg.cellsIndex) {
    assert.equal(preparedCells100.has(entry.cell), false, `${entry.cell} must not be in the prior 100 prepared cells`);
  }
});

test('Group 1: 2 authored Q1b Toan Thu QA candidates (P2:thien_hinh:menh:1, P2:thien_dieu:menh:1) verify SHA-256, 8-field editorial policy, evaluateSupportingPendingUnit, and Than != Menh non-conflation controls', () => {
  const pkg = readJson(SA09_JSON_REL);
  const candidates = pkg.group1AuthoredToanThuQaQ1bCandidates;
  assert.equal(candidates.length, 2);
  assert.deepEqual(
    candidates.map((c) => c.unitId),
    ['P2:thien_hinh:menh:1', 'P2:thien_dieu:menh:1'],
  );

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  let totalControls = 0;

  for (const cand of candidates) {
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.subQuestion, 'Q1b');
    assert.equal(cand.palace, 'menh');
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));

    // Exact committed evidence SHA-256 verification
    const evText = readLf(cand.sourceProvenance.path);
    const evLines = evText.split('\n');
    assert.equal(cand.sourceProvenance.fileLfSha256, sha256Hex(evText));
    const spanText = evLines
      .slice(cand.sourceProvenance.contextStartLine - 1, cand.sourceProvenance.contextEndLine)
      .join('\n');
    assert.equal(cand.sourceProvenance.contextSpanLfSha256, sha256Hex(spanText));
    const clauseText = evLines[cand.sourceProvenance.clauseLine - 1];
    assert.equal(cand.sourceProvenance.clause, clauseText);
    assert.equal(cand.sourceProvenance.clauseLfSha256, sha256Hex(clauseText));

    // 8-field editorial policy checks: 0 Han, 0 internal code leaks, 0 personalPredictionHits
    assert.equal(validEditorial(cand.editorial), true, `${cand.unitId} validEditorial failed`);
    assert.equal(cand.editorialDigestSha256, digestOf(cand.editorial));
    assert.ok(Array.isArray(cand.editorial.paragraphs) && cand.editorial.paragraphs.length > 0);
    for (const p of cand.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${cand.unitId} Han in paragraphs`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${cand.unitId} internal code leak in paragraphs`);
      assert.deepEqual(personalPredictionHits(p), [], `${cand.unitId} personalPredictionHits in paragraphs`);
    }
    for (const field of EDITORIAL_STRING_FIELDS) {
      const val = cand.editorial[field];
      assert.equal(typeof val, 'string', `${cand.unitId} missing ${field}`);
      assert.ok(val.trim().length > 0, `${cand.unitId} empty ${field}`);
      assert.equal(HAN_RE.test(val), false, `${cand.unitId} Han in ${field}`);
      assert.equal(INTERNAL_CODE_RE.test(val), false, `${cand.unitId} internal code leak in ${field}`);
      assert.deepEqual(personalPredictionHits(val), [], `${cand.unitId} personalPredictionHits in ${field}`);
      assert.equal(cand.fieldSha256Map[field], sha256Hex(val), `${cand.unitId} fieldSha256Map.${field} mismatch`);
    }
    assert.equal(cand.fieldSha256Map.paragraphs, sha256Hex(cand.editorial.paragraphs.join('\n')));

    // Explicit Mệnh-vs-Thân disclosure in editorial without converting Thân evidence into ordinary natal prose
    assert.match(cand.editorial.conditionVi, /Mệnh[\s\S]*Thân|Thân[\s\S]*Mệnh/);
    assert.match(cand.editorial.cautionVi, /Mệnh[\s\S]*Thân|Thân[\s\S]*Mệnh/);
    assert.equal(cand.thanScopeNonConflationProof.pendingDecision, 'OD-SUP-THAN-01#Q1b');
    assert.equal(cand.thanScopeNonConflationProof.thanNeverConvertedToNatalPalaceProse, true);

    // Predicate structure check
    const items = cand.p2Unit.predicate.items;
    assert.deepEqual(items[0], {
      op: 'star_present',
      target: 'menh',
      starId: cand.starId,
    });
    assert.deepEqual(items[1], {
      op: 'unresolved',
      operand: 'OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE',
    });
    if (cand.starId === 'thien_hinh') {
      assert.equal(items.length, 3);
      assert.deepEqual(items[2], {
        op: 'unresolved',
        operand: 'THIEN_HINH_MIAO_REVERSAL_UNRESOLVED',
      });
    } else {
      assert.equal(items.length, 2);
    }

    // 3 real ENGINE_CAST controls per unit (unresolvedHostMatch, negativeAbsent, thanNotEqualMenhControl)
    const ctrlEntries = Object.entries(cand.engineCastControls);
    assert.equal(ctrlEntries.length, 3);

    for (const [ctrlKey, ctrl] of ctrlEntries) {
      totalControls += 1;
      const numericGender = ctrl.input.gender === 'nam' ? 1 : ctrl.input.gender === 'nu' ? -1 : ctrl.input.gender;
      const validIn = validateChartInput({ ...ctrl.input, gender: numericGender });
      assert.equal(validIn.ok, true, `${cand.unitId} [${ctrlKey}] invalid chart input`);

      const { chart } = normalizedChartCastOf(ctrl.input);
      const menhPal = chart.palaces.find((p) => p.functionId === 'menh');
      const thanPal = chart.palaces.find((p) => p.isThan === true);
      assert.ok(menhPal && thanPal);

      assert.equal(menhPal.branchId, ctrl.branchId);
      assert.equal(menhPal.branchName, ctrl.branchName);
      assert.equal(thanPal.branchId, ctrl.thanBranchId);
      assert.equal(thanPal.branchName, ctrl.thanBranchName);
      assert.equal(thanPal.functionId, ctrl.thanFunctionId);

      const menhStarIds = menhPal.stars.map((s) => s.starId);
      const thanStarIds = thanPal.stars.map((s) => s.starId);
      assert.equal(menhStarIds.includes(cand.starId), ctrl.hostPresent);
      assert.equal(thanStarIds.includes(cand.starId), ctrl.starAtThan);
      assert.deepEqual(menhStarIds, ctrl.palaceStars);

      const oppBranchId = ((menhPal.branchId + 5) % 12) + 1;
      const oppPal = chart.palaces.find((p) => p.branchId === oppBranchId);
      assert.equal(ctrl.oppositeBranchId, oppBranchId);
      assert.deepEqual(
        oppPal.stars.map((s) => s.starId),
        ctrl.oppositeStars,
      );

      // With MDC-SUPCTX/1 S1-S3 active, unresolvedHostMatch stays UNRESOLVED (OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE) while absent-host controls evaluate NO_MATCH via Kleene short-circuit
      const liveRes = evaluateSupportingPendingUnit({ p2Unit: cand.p2Unit, chart, active: liveActive });
      assert.equal(liveRes.status, cand.expectedStatuses[ctrlKey]);
      if (ctrlKey === 'unresolvedHostMatch') {
        assert.equal(liveRes.status, 'UNRESOLVED');
      }

      // Simulation under all reachable supporting decision keys
      const simRes = evaluateSupportingPendingUnit({ p2Unit: cand.p2Unit, chart, active: simAll });
      assert.equal(simRes.status, cand.expectedStatuses[ctrlKey]);
      assert.equal(simRes.status, ctrl.expectedEvaluatorStatus);

      if (ctrlKey === 'unresolvedHostMatch') {
        assert.equal(ctrl.hostPresent, true);
        assert.equal(simRes.status, 'UNRESOLVED');
        assert.deepEqual(simRes.reasons, ['UNRESOLVED_OPERAND:OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE']);
        assert.equal(cand.expectedSemanticDispositions[ctrlKey], 'UNRESOLVED');
      } else if (ctrlKey === 'negativeAbsent') {
        assert.equal(ctrl.hostPresent, false);
        assert.equal(ctrl.starAtThan, false);
        assert.equal(simRes.status, 'NO_MATCH');
        assert.deepEqual(simRes.reasons, [`HOST_ABSENT:${cand.starId}@menh`]);
        assert.equal(cand.expectedSemanticDispositions[ctrlKey], 'DOES_NOT_APPLY');
      } else if (ctrlKey === 'thanNotEqualMenhControl') {
        // Explicit witness: star is at Thân != Mệnh, proving Thân occupancy NEVER matches a Mệnh unit
        assert.notEqual(menhPal.branchId, thanPal.branchId, 'Thân must be distinct from Mệnh');
        assert.equal(ctrl.hostPresent, false, 'Star must be absent from Mệnh');
        assert.equal(ctrl.starAtThan, true, 'Star must be present at Thân');
        assert.deepEqual(thanStarIds, ctrl.thanStars);
        assert.equal(simRes.status, 'NO_MATCH');
        assert.deepEqual(simRes.reasons, [`HOST_ABSENT:${cand.starId}@menh`]);
        assert.equal(cand.expectedSemanticDispositions[ctrlKey], 'DOES_NOT_APPLY');
      }
    }
  }

  assert.equal(totalControls, 6);
  assert.equal(pkg.sourceReadyAccounting.verifiedEngineCastControlsCount, 6);
});

test('Group 2: dau_quan:quan_loc split dossier verifies J2:764 SHA-256 and strictly isolates temporal MDC-D7/1 from metadata-only Tan Bien T1-3.51', () => {
  const pkg = readJson(SA09_JSON_REL);
  const g2 = pkg.group2TemporalNatalSplitDauQuanQuanLoc;
  assert.equal(g2.cell, 'dau_quan:quan_loc');
  assert.equal(g2.starId, 'dau_quan');
  assert.equal(g2.palace, 'quan_loc');

  const j2Text = readLf(J2_REL);
  const j2Lines = j2Text.split('\n');
  const cw = g2.classicalTemporalWitness;
  assert.equal(cw.layer, 'LAYER_3_TEMPORAL_ANNUAL_MONTHLY_POINTER');
  assert.equal(cw.fileLfSha256, sha256Hex(j2Text));
  assert.equal(cw.j2Line, 764);
  assert.equal(cw.verbatimClause, '鬥君遇吉其年月財官旺，逢兇忌財官不顯達，有勞祿奔波。');
  assert.equal(cw.verbatimClause, j2Lines[763]);
  assert.equal(cw.j2LineSha256, sha256Hex(j2Lines[763]));
  assert.equal(cw.requiredContract, 'MDC-D7/1');
  assert.equal(cw.blockerOperand, 'TEMPORAL_DOU_JUN_NOT_NATAL_PALACE');
  assert.equal(cw.excludedFromNatalSupCtx, true);
  assert.equal(cw.convertedToNatalPalaceProse, false);

  const tb = g2.tanBienNatalWitnessMetadataOnly;
  assert.equal(tb.layer, 'LAYER_2_NATAL_PALACE_CANDIDATE_METADATA_ONLY');
  assert.equal(tb.sourceTrack, 'TAN_BIEN');
  assert.equal(tb.sectionId, 'T1-3.51');
  assert.equal(tb.evidenceLfSha256, sha256Hex(readLf(tb.evidencePath)));
  assert.equal(tb.rawTanBienTextIncluded, false);
  assert.deepEqual(tb.requiredDecisions, ['OD-SRC-TB-01', 'AUSPICIOUS_SET_AND_QUANTITY_THRESHOLD']);
});

test('Group 3: 9 Tan Bien OD-SUP-THAN-01 cells (Q1a=4, Q2=5) verify committed SHA-256 pins, fail-closed gates, and zero raw Tan Bien text reproduction per OD-SRC-TB-01', () => {
  const pkg = readJson(SA09_JSON_REL);
  const g3 = pkg.group3TanBienOdSupThan01MetadataDispositions;
  const thanAudit = readJson(THAN_AUDIT_REL);
  const rawManifest = readRaw(SA09_JSON_REL);
  const rawDossier = readRaw(SA09_MD_REL);

  assert.equal(g3.length, 9);
  assert.equal(g3.filter((c) => c.subQuestion === 'Q1a').length, 4);
  assert.equal(g3.filter((c) => c.subQuestion === 'Q2').length, 5);

  const expected9 = thanAudit.odSupThan01Audit.cells.filter((c) => c.subQuestion !== 'Q1b');
  assert.equal(expected9.length, 9);

  for (let i = 0; i < 9; i += 1) {
    const row = g3[i];
    const exp = expected9[i];
    assert.equal(row.cell, exp.cell);
    assert.equal(row.subQuestion, exp.subQuestion);
    assert.equal(row.sourceTrack, exp.sourceTrack);
    assert.equal(row.evidencePath, exp.evidencePath);
    assert.equal(row.evidenceLfSha256, exp.evidenceLfSha256);
    assert.deepEqual(row.wave2Proposals, exp.wave2Proposals);
    assert.deepEqual(row.requiredDecisions, exp.gates);
    assert.equal(row.rawTanBienTextIncluded, false);
    assert.equal(row.convertedToNatalPalaceProse, false);

    if (row.evidencePath !== null) {
      const evLf = readLf(row.evidencePath);
      assert.equal(row.evidenceLfSha256, sha256Hex(evLf), `${row.cell} evidence SHA-256 mismatch`);

      // Verify zero raw Tân Biên lines are reproduced in SA-09 JSON or Markdown dossier
      for (const rawLine of evLf.split('\n')) {
        const trimmed = rawLine.trim();
        if (trimmed.length >= 25) {
          assert.equal(
            rawManifest.includes(trimmed),
            false,
            `OD-SRC-TB-01 violation: raw Tân Biên line from ${row.evidencePath} leaked into ${SA09_JSON_REL}`,
          );
          assert.equal(
            rawDossier.includes(trimmed),
            false,
            `OD-SRC-TB-01 violation: raw Tân Biên line from ${row.evidencePath} leaked into ${SA09_MD_REL}`,
          );
        }
      }
    }
  }

  // Also check dau_quan T1-3.51 evidence file has zero raw text reproduced in SA-09 artifacts
  const t1_351Lf = readLf(pkg.group2TemporalNatalSplitDauQuanQuanLoc.tanBienNatalWitnessMetadataOnly.evidencePath);
  for (const rawLine of t1_351Lf.split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.length >= 25) {
      assert.equal(rawManifest.includes(trimmed), false, 'OD-SRC-TB-01 violation on T1-3.51 in JSON');
      assert.equal(rawDossier.includes(trimmed), false, 'OD-SRC-TB-01 violation on T1-3.51 in MD');
    }
  }
});
