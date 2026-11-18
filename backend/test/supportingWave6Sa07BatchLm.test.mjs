import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { preflightSupportingBatches, buildAnti1ReviewPackage } from '../../scripts/release/preflight-supporting-batches.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, closeDecisions } from '../src/knowledge/semantics/domainContracts/contracts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(readLf(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');
const unitIdOf = (candidateId) => Buffer.from(candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');

const AUDIT_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa07-batch-lm-successors/batch-lm-successors-audit.v1.json';
const HANDOFF_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa07-batch-lm-successors/BATCH_LM_SUCCESSORS_HANDOFF.md';
const BATCH_L_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json';
const BATCH_M_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json';
const V3_REL = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

const chartCache = new Map();
function castCached(input) {
  const key = JSON.stringify(input);
  let chart = chartCache.get(key);
  if (!chart) {
    const cast = normalizedChartCastOf(input);
    assert.ok(cast?.chart?.ok, `Failed to cast chart for ${key}`);
    chart = cast.chart;
    chartCache.set(key, chart);
  }
  return chart;
}

const auditRaw = readRaw(AUDIT_REL);
const handoffRaw = readRaw(HANDOFF_REL);
const audit = JSON.parse(auditRaw);
const batchLRaw = readRaw(BATCH_L_REL);
const batchMRaw = readRaw(BATCH_M_REL);
const batchL = JSON.parse(batchLRaw);
const batchM = JSON.parse(batchMRaw);
const v3Raw = readRaw(V3_REL);
const v3 = JSON.parse(v3Raw);
const j2Lines = readLf(J2_REL).split('\n');

test('SA-07 audit artifact and handoff markdown satisfy schema b3.wave6-sa07-batch-lm-audit/1, LF formatting, and checkMarkdownFile with 0 broken links', () => {
  assert.equal(auditRaw.includes('\r\n'), false, 'audit JSON must use LF-only line endings');
  assert.equal(handoffRaw.includes('\r\n'), false, 'handoff MD must use LF-only line endings');
  assert.equal(auditRaw.endsWith('\n') && !auditRaw.endsWith('\n\n'), true, 'audit JSON must end with single trailing newline');
  assert.equal(handoffRaw.endsWith('\n') && !handoffRaw.endsWith('\n\n'), true, 'handoff MD must end with single trailing newline');

  assert.equal(audit.schema, 'b3.wave6-sa07-batch-lm-audit/1');
  assert.equal(audit.workstreamId, 'SA-07');
  assert.equal(audit.sourceAnti, 'Anti 2');
  assert.equal(audit.targetAnti, 'Anti 1');
  assert.equal(audit.designatedIntegrationWriter, 'Anti 1');
  assert.equal(audit.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(audit.publication, 'WITHHELD');
  assert.equal(audit.registeredInV3Release, false);
  assert.equal(audit.interpretationAllowed, false);
  assert.equal(audit.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(audit.governance.rights, 'UNRESOLVED');
  assert.equal(audit.governance.editorialReview, 'REVIEW_NOT_PERFORMED');
  assert.equal(audit.governance.runtimeAuthorization, 'INERT_FAIL_CLOSED');
  assert.equal(audit.governance.singleIntegrationWriter, 'Anti 1');

  assert.equal(audit.inputs.batchL.lfSha256, sha256Lf(batchLRaw));
  assert.equal(audit.inputs.batchM.lfSha256, sha256Lf(batchMRaw));
  assert.equal(audit.inputs.v3ReleaseArtifact.lfSha256, sha256Lf( readLf(V3_REL) ));

  const brokenLinks = checkMarkdownFile(path.join(ROOT, HANDOFF_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Expected 0 broken markdown links in ${HANDOFF_REL}`);
});

test('SA-07 enforces strict coverage accounting separation (netNewReleasedCellImpact) across all 10 cohorts / 6 cells against baseline 14/948 V3 supporting cells', () => {
  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const supStarIds = new Set(supRel.stars.map((s) => s.starId));
  assert.equal(supStarIds.size, 79);

  const supV3 = v3.candidates
    .map((c) => {
      const unitId = unitIdOf(c.candidateId);
      const parts = unitId.split(':');
      const starId = c.publicContent?.starId ?? parts[1];
      const palace = c.publicContent?.palace ?? parts[2];
      return { unitId, starId, palace, cell: `${starId}:${palace}`, candidate: c };
    })
    .filter(({ unitId, starId }) => unitId.startsWith('P2:') && supStarIds.has(starId));

  const releasedSupV3 = supV3.filter(({ candidate }) => candidate.publication === 'released');
  const withheldSupV3 = supV3.filter(({ candidate }) => candidate.publication === 'withheld');
  const releasedSupCells = new Set(releasedSupV3.map(({ cell }) => cell));

  assert.equal(releasedSupV3.length, 15);
  assert.equal(releasedSupCells.size, 14);
  assert.equal(withheldSupV3.length, 1);
  assert.equal(withheldSupV3[0].unitId, 'P2:loc_ton:dien_trach:1');
  assert.equal(releasedSupCells.has('loc_ton:dien_trach'), false, 'loc_ton:dien_trach is REGISTERED_WITHHELD, NOT in the 14/948 RELEASED cells');
  assert.equal(releasedSupCells.has('dia_kiep:menh'), true, 'dia_kiep:menh (via :2) is ALREADY in the 14/948 RELEASED cells');
  for (const cell of ['ta_phu:phu_the', 'huu_bat:phu_the', 'ta_phu:tai_bach', 'huu_bat:tai_bach']) {
    assert.equal(releasedSupCells.has(cell), false, `${cell} must not be in baseline 14/948 RELEASED cells`);
  }

  const cov = audit.coverageAccountingSeparation;
  assert.equal(cov.baselineSupportingContextualReleasedCells, 14);
  assert.equal(cov.totalSupportingContextualInventoryCells, 948);
  assert.equal(cov.totalAuditedCohorts, 10);
  assert.equal(cov.totalAuditedDistinctCells, 6);
  assert.equal(cov.totalNetNewReleasedCellImpactCeiling, 5);

  assert.equal(cov.byGroup.locTonDienTrach.inBaseline14ReleasedCells, false);
  assert.equal(cov.byGroup.locTonDienTrach.netNewReleasedCellImpact, 1);
  assert.equal(cov.byGroup.locTonDienTrach.existingV3Disposition, 'HOLD_DO_NOT_SUBMIT');
  assert.equal(cov.byGroup.locTonDienTrach.unlockPaths.subBatchM1UnderSupCtxOnly.netNewReleasedCellImpact, 1);
  assert.equal(cov.byGroup.locTonDienTrach.unlockPaths.fullTrioUnderSupCtxPlusSupSet.netNewReleasedCellImpact, 1);

  assert.equal(cov.byGroup.diaKiepMenh.inBaseline14ReleasedCells, true);
  assert.equal(cov.byGroup.diaKiepMenh.netNewReleasedCellImpact, 0);

  assert.equal(cov.byGroup.batchLGroupedPairs.inBaseline14ReleasedCells, false);
  assert.equal(cov.byGroup.batchLGroupedPairs.netNewReleasedCellImpact, 4);
  assert.equal(cov.byGroup.batchLGroupedPairs.attributionMode, 'CO_HOST_ONLY');

  const cellImpactSum = cov.cellSummary.reduce((acc, row) => acc + row.netNewReleasedCellImpact, 0);
  assert.equal(cellImpactSum, 5);
  const candidateImpactSum = audit.candidates.reduce((acc, c) => acc + c.netNewReleasedCellImpact, 0);
  assert.equal(candidateImpactSum, 5);
});

test('SA-07 verifies P2:loc_ton:dien_trach:1 HOLD_DO_NOT_SUBMIT immutability, :2/:3/:4 regime disjointness vs co-holding, and Sub-Batch M1 ([:2, :3]) clean preflight (0 intra-batch conflicts under MDC-SUPCTX/1)', () => {
  const v3Lt1 = v3.candidates.find((c) => unitIdOf(c.candidateId) === 'P2:loc_ton:dien_trach:1');
  assert.ok(v3Lt1, 'P2:loc_ton:dien_trach:1 must exist in v3-release.v1.json');
  assert.equal(v3Lt1.candidateId, 'v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjE');
  assert.equal(v3Lt1.publication, 'withheld', 'P2:loc_ton:dien_trach:1 must remain permanently withheld');
  assert.equal(v3Lt1.publicContent, undefined, 'Withheld P2:loc_ton:dien_trach:1 must not expose publicContent');

  const lt2 = batchM.candidates.find((c) => c.unitId === 'P2:loc_ton:dien_trach:2');
  const lt3 = batchM.candidates.find((c) => c.unitId === 'P2:loc_ton:dien_trach:3');
  const lt4 = batchM.candidates.find((c) => c.unitId === 'P2:loc_ton:dien_trach:4');
  assert.ok(lt2 && lt3 && lt4);

  for (const u of [lt2, lt3, lt4]) {
    assert.equal(u.supersedes, 'P2:loc_ton:dien_trach:1');
    assert.equal(u.v3SiblingOverlap.v3SiblingUnitId, 'P2:loc_ton:dien_trach:1');
    assert.equal(u.v3SiblingOverlap.v3Publication, 'withheld');
    assert.equal(u.v3SiblingOverlap.v3HoldReason, 'HOLD_DO_NOT_SUBMIT_WAVE3C_OMITTED_ADVERSE_LIMB');
  }

  // Evaluate regime disjointness vs co-holding under simulated MDC-SUPCTX/1 and MDC-SUP-ALL
  const simSupCtx = closeDecisions([DK.SUP_EX1, DK.SUP_ZONE]);
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  const cleanChart = castCached(lt2.witnesses.controls.positive.input);
  const adverseChart = castCached(lt3.witnesses.controls.positive.input);
  const coMatchChart = castCached(lt4.witnesses.controls.positive.input);
  const adverseWithJiChart = castCached(lt4.witnesses.controls.exclusion.input);

  // Under MDC-SUPCTX/1 alone: :2 and :3 are mutually exclusive and evaluatable; :4 stays UNRESOLVED (missing SUP-JI)
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt2.conditionsAndExceptions.p2Unit, chart: cleanChart, active: simSupCtx }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt3.conditionsAndExceptions.p2Unit, chart: cleanChart, active: simSupCtx }).status, 'NO_MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt4.conditionsAndExceptions.p2Unit, chart: cleanChart, active: simSupCtx }).status, 'UNRESOLVED');

  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt2.conditionsAndExceptions.p2Unit, chart: adverseChart, active: simSupCtx }).status, 'EXCLUDED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt3.conditionsAndExceptions.p2Unit, chart: adverseChart, active: simSupCtx }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt4.conditionsAndExceptions.p2Unit, chart: adverseChart, active: simSupCtx }).status, 'UNRESOLVED');

  // Under MDC-SUP-ALL: :3 is strictly mutually exclusive with both :2 and :4, while :2 and :4 co-hold on auspicious charts
  assert.deepEqual(
    [lt2, lt3, lt4].map((u) => evaluateSupportingPendingUnit({ p2Unit: u.conditionsAndExceptions.p2Unit, chart: coMatchChart, active: simAll }).status),
    ['MATCH', 'NO_MATCH', 'MATCH'],
  );
  assert.deepEqual(
    [lt2, lt3, lt4].map((u) => evaluateSupportingPendingUnit({ p2Unit: u.conditionsAndExceptions.p2Unit, chart: adverseWithJiChart, active: simAll }).status),
    ['EXCLUDED', 'MATCH', 'EXCLUDED'],
  );

  // Single-batch preflight on full Batch M flags NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT between :2 and :4
  const fullBatchMPreflight = preflightSupportingBatches({ inputs: [BATCH_M_REL] });
  assert.equal(fullBatchMPreflight.validationOk, true);
  assert.equal(fullBatchMPreflight.summary.validationErrorCount, 0);
  assert.equal(
    fullBatchMPreflight.conflicts.some(
      (c) =>
        c.code === 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT'
        && c.cell === 'loc_ton:dien_trach'
        && c.unitIds.includes('P2:loc_ton:dien_trach:2')
        && c.unitIds.includes('P2:loc_ton:dien_trach:4'),
    ),
    true,
    'Single-batch preflight must flag NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT on [:2, :4]',
  );

  // Sub-Batch M1 ([:2, :3] under MDC-SUPCTX/1): 0 validation errors and 0 intra-batch conflicts
  const subBatchM1Doc = {
    ...batchM,
    batchId: 'sub-batch-m1-supctx-disjoint-pair',
    candidateCount: 2,
    distinctCellCount: 1,
    distinctCells: ['loc_ton:dien_trach'],
    requiredContracts: ['MDC-SUPCTX/1'],
    requiredDecisionKeys: ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE'],
    candidates: [lt2, lt3].map((c) => ({ ...c, mutualExclusionGroup: null })),
  };
  const m1Preflight = preflightSupportingBatches({
    inlineBatches: [{ label: 'sub-batch-m1-supctx-disjoint-pair', document: subBatchM1Doc }],
  });
  assert.equal(m1Preflight.validationOk, true);
  assert.equal(m1Preflight.summary.validationErrorCount, 0);
  assert.deepEqual(m1Preflight.summary.requiredDecisions, ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE']);

  const m1IntraBatchConflicts = m1Preflight.conflicts.filter((c) => c.code !== 'V3_REGISTERED_WITHHELD_CELL_OVERLAP');
  assert.deepEqual(m1IntraBatchConflicts, [], 'Sub-Batch M1 ([:2, :3]) must have 0 intra-batch conflicts');
  assert.equal(
    m1Preflight.conflicts.some((c) => c.code === 'NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT'),
    false,
    'Sub-Batch M1 ([:2, :3]) must not trigger NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT',
  );

  const m1Pkg = buildAnti1ReviewPackage(m1Preflight);
  assert.equal(m1Pkg.counts.candidates, 2);
  assert.equal(m1Pkg.counts.validationErrors, 0);
});

test('SA-07 verifies P2:dia_kiep:menh:1 vs released P2:dia_kiep:menh:2 non-overlapping line citations (J2:499,502 vs J2:500/J2:503) and fail-closed gates', () => {
  const v3Dk2 = v3.candidates.find((c) => unitIdOf(c.candidateId) === 'P2:dia_kiep:menh:2');
  assert.ok(v3Dk2);
  assert.equal(v3Dk2.publication, 'released');
  assert.equal(v3Dk2.contentDigest, '82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166');

  const dk1 = batchM.candidates.find((c) => c.unitId === 'P2:dia_kiep:menh:1');
  assert.ok(dk1);

  const j2Line499 = j2Lines[499 - 1];
  const j2Line500 = j2Lines[500 - 1];
  const j2Line502 = j2Lines[502 - 1];
  const j2Line503 = j2Lines[503 - 1];

  assert.equal(dk1.sourceProvenance.primaryLocator, 'J2:499');
  assert.equal(dk1.sourceProvenance.lineNumber, 499);
  assert.equal(dk1.sourceProvenance.lineText, j2Line499);
  assert.equal(dk1.sourceProvenance.lineSha256, sha256Lf(j2Line499));

  assert.equal(dk1.sourceProvenance.extraSourceLines.length, 1);
  assert.equal(dk1.sourceProvenance.extraSourceLines[0].locator, 'J2:502');
  assert.equal(dk1.sourceProvenance.extraSourceLines[0].lineNumber, 502);
  assert.equal(dk1.sourceProvenance.extraSourceLines[0].lineText, j2Line502);
  assert.equal(dk1.sourceProvenance.extraSourceLines[0].lineSha256, sha256Lf(j2Line502));

  assert.equal(j2Line500, '女命只可為偏房妓婢而已。');
  assert.equal(j2Line503, '地劫入限吉兇訣');
  assert.equal(dk1.v3SiblingOverlap.v3SourceLine, 'J2:500');
  assert.equal(dk1.v3SiblingOverlap.v3SourceLineText, j2Line500);
  assert.equal(dk1.v3SiblingOverlap.v3SourceLineSha256, sha256Lf(j2Line500));

  const dk1CitedLines = new Set([
    dk1.sourceProvenance.primaryLocator,
    ...dk1.sourceProvenance.extraSourceLines.map((x) => x.locator),
    ...dk1.sentenceMap.map((s) => s.sourceLine),
  ]);
  assert.deepEqual([...dk1CitedLines].sort(), ['J2:499', 'J2:502']);
  assert.equal(dk1CitedLines.has('J2:500'), false, 'P2:dia_kiep:menh:1 must not cite female-specific J2:500');
  assert.equal(dk1CitedLines.has('J2:503'), false, 'P2:dia_kiep:menh:1 must not cite removed J2:503 line');

  assert.deepEqual(dk1.conditionsAndExceptions.extraBlockedOperands, [
    'ESSAY_BEFORE_J2_553_SCOPE',
    'TAIL_VERB_HUU',
  ]);
});

test('SA-07 verifies all 6 Batch L cohorts, 508/508 phu_the co-host geometry controls, HAO_KY_IDENTITY on tai_bach, and mandatory pair self-exclusion (cohostStarIds: ["ta_phu", "huu_bat"])', () => {
  const preflightL = preflightSupportingBatches({ inputs: [BATCH_L_REL] });
  assert.equal(preflightL.validationOk, true);
  assert.equal(preflightL.summary.validationErrorCount, 0);
  assert.equal(preflightL.summary.candidateCount, 6);
  assert.equal(preflightL.summary.distinctCellCount, 4);

  // Check digest bindings between preflightL + preflightM and audit.candidates
  const preflightM = preflightSupportingBatches({ inputs: [BATCH_M_REL] });
  const preflightByUnit = new Map(
    [...preflightL.candidates, ...preflightM.candidates].map((c) => [c.unitId, c]),
  );
  assert.equal(audit.candidates.length, 10);
  for (const entry of audit.candidates) {
    const pf = preflightByUnit.get(entry.unitId);
    assert.ok(pf, `Missing ${entry.unitId} in preflight report`);
    assert.equal(entry.candidateToken, pf.candidateToken);
    assert.equal(entry.editorialDigestSha256, pf.editorialDigestSha256);
    assert.equal(entry.p2UnitDigestSha256, pf.p2UnitDigestSha256);
    assert.equal(entry.candidateDigestSha256, pf.candidateDigestSha256);
    assert.deepEqual(entry.effectiveRequiredDecisions, pf.effectiveRequiredDecisions);
  }

  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  // Verify phu_the co-host geometry controls & 508/508 theorem metadata
  for (const uid of ['P2:ta_phu:phu_the:1', 'P2:huu_bat:phu_the:1']) {
    const c = batchL.candidates.find((x) => x.unitId === uid);
    assert.ok(c);
    assert.equal(c.schoolAttribution.attributionMode, 'JOINT_PAIR_COHOST_ONLY');
    assert.match(c.conditionsAndExceptions.geometricProofNote, /508 co-host charts/);
    assert.deepEqual(c.conditionsAndExceptions.extraBlockedOperands, [
      'COSTAR_RELATION_SCOPE',
      'TAIL_VERB_DONG',
      'GEOMETRIC_DIA_KIEP_INVARIANT',
    ]);

    const muiChart = castCached(c.witnesses.controls.exclusionMuiGeometricDiaKiepSelf.input);
    const suuChart = castCached(c.witnesses.controls.unresolvedSuuGeometricDiaKiepOpp.input);
    const muiRes = evaluateSupportingPendingUnit({ p2Unit: c.conditionsAndExceptions.p2Unit, chart: muiChart, active: simAll });
    const suuRes = evaluateSupportingPendingUnit({ p2Unit: c.conditionsAndExceptions.p2Unit, chart: suuChart, active: simAll });
    assert.equal(muiRes.status, 'EXCLUDED');
    assert.equal(suuRes.status, 'UNRESOLVED');
  }

  // Verify tai_bach base (:1) and middle (:2) units, HAO_KY_IDENTITY, and pair self-exclusion (cohostStarIds: ["ta_phu", "huu_bat"])
  for (const uid of ['P2:ta_phu:tai_bach:1', 'P2:huu_bat:tai_bach:1', 'P2:ta_phu:tai_bach:2', 'P2:huu_bat:tai_bach:2']) {
    const c = batchL.candidates.find((x) => x.unitId === uid);
    assert.ok(c);
    assert.equal(c.schoolAttribution.attributionMode, 'JOINT_PAIR_COHOST_ONLY');
    assert.deepEqual(c.conditionsAndExceptions.extraBlockedOperands, ['HAO_KY_IDENTITY']);
    const p2Items = c.conditionsAndExceptions.p2Unit.predicate.items;
    assert.equal(
      p2Items.some((item) => item.op === 'unresolved' && item.operand === 'HAO_KY_IDENTITY'),
      true,
      `${uid} must include unresolved HAO_KY_IDENTITY leaf`,
    );

    if (uid.endsWith(':2')) {
      assert.equal(c.conditionsAndExceptions.selfExclusionApplied, true);
      const supsetLeaf = p2Items.find((item) => item.op === 'supset_ji');
      assert.ok(supsetLeaf, `${uid} must contain supset_ji leaf`);
      assert.equal(supsetLeaf.hostStarId, c.starId);
      assert.deepEqual(supsetLeaf.cohostStarIds, ['ta_phu', 'huu_bat']);

      const selfExChart = castCached(c.witnesses.controls.noMatchCohostSelfExcluded.input);
      const selfExRes = evaluateSupportingPendingUnit({ p2Unit: c.conditionsAndExceptions.p2Unit, chart: selfExChart, active: simAll });
      assert.equal(selfExRes.status, 'NO_MATCH');
      assert.deepEqual(selfExRes.reasons, ['SELF_EXCLUDED']);
    }
  }
});
