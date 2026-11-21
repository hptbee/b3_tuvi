import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildAnti1ReviewPackage,
  createChartCastCache,
  preflightSupportingBatches,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

const HANDOFF_JSON_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa01-tier1-supctx-ab/tier1-supctx-ab-turnkey-handoff.v1.json';
const HANDOFF_MD_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa01-tier1-supctx-ab/HANDOFF_ANTI_1_BATCH_AB.md';
const BATCH_A_REL =
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json';
const BATCH_B_REL =
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json';
const J2_REL =
  'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

const EXPECTED_BATCH_A_UNITS = Object.freeze([
  'P2:da_la:quan_loc:1',
  'P2:huu_bat:huynh_de:1',
  'P2:huu_bat:phu_mau:1',
  'P2:huu_bat:phuc_duc:1',
  'P2:huu_bat:tat_ach:1',
  'P2:huu_bat:thien_di:1',
  'P2:huu_bat:tu_tuc:1',
  'P2:loc_ton:phu_mau:1',
  'P2:loc_ton:phuc_duc:1',
]);

const EXPECTED_BATCH_B_UNITS = Object.freeze([
  'P2:loc_ton:thien_di:1',
  'P2:ta_phu:dien_trach:1',
  'P2:ta_phu:huynh_de:1',
  'P2:ta_phu:phu_mau:1',
  'P2:ta_phu:tat_ach:1',
  'P2:ta_phu:thien_di:1',
  'P2:van_khuc:thien_di:1',
  'P2:van_xuong:tat_ach:1',
  'P2:van_xuong:thien_di:1',
]);

const EXPECTED_18_UNITS = Object.freeze([
  ...EXPECTED_BATCH_A_UNITS,
  ...EXPECTED_BATCH_B_UNITS,
]);

const ALLOWED_SUPCTX_DECISION_KEYS = new Set([
  DK.SUP_EX1,
  DK.SUP_ZONE,
  DK.SUP_SOLO,
  DK.SUP_XIANGSHENG,
]);

const FORBIDDEN_OTHER_CONTRACT_KEYS = new Set([
  DK.SUP_BR,
  DK.SUP_GRP,
  DK.SUP_JI,
  DK.SUP_SISHA,
  DK.SUP_SHA,
]);

const ALLOWED_PREDICATE_OPS = new Set([
  'and',
  'star_present',
  'supctx_zone_tail',
  'supctx_solo',
  'supctx_xiangsheng',
]);

const SHARED_CHART_CACHE = createChartCastCache();

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((ch) => collectOps(ch, out));
  return out;
}

test('SA-01 Turnkey Handoff JSON satisfies schema, governance locks, J2 LF SHA-256 digests, and exact bijection with Batch A & Batch B', () => {
  const rawHandoff = readRaw(HANDOFF_JSON_REL);
  assert.equal(rawHandoff.includes('\r\n'), false, 'tier1-supctx-ab-turnkey-handoff.v1.json must use LF line endings');
  assert.equal(rawHandoff.endsWith('\n') && !rawHandoff.endsWith('\n\n'), true, 'must end with a single LF newline');

  const handoff = JSON.parse(rawHandoff);
  assert.equal(handoff.schema, 'b3.wave6-sa01-supctx-ab-handoff/1');
  assert.equal(handoff.publication, 'WITHHELD');
  assert.equal(handoff.registeredInV3Release, false);
  assert.equal(handoff.interpretationAllowed, false);
  assert.equal(handoff.sourceAuthentication, 'UNRESOLVED');
  assert.equal(handoff.rights, 'UNRESOLVED');
  assert.equal(handoff.expertVerified, false);

  assert.deepEqual(handoff.governanceLocks, {
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    promotionAuthorizedUnderLiveAuthority: false,
    editorialReviewStatus: 'REVIEW_NOT_PERFORMED_AWAITING_ANTI1',
  });

  assert.deepEqual(handoff.minimalContractSubset, ['MDC-SUPCTX/1']);
  assert.deepEqual(handoff.requiredDecisionsUnion, [
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]);
  assert.deepEqual(handoff.zeroDependencyContracts, [
    'MDC-SUPBR/1',
    'MDC-SUPGRP/1',
    'MDC-SUPSET/1',
  ]);
  assert.equal(handoff.candidateCount, 18);
  assert.equal(handoff.netNewDistinctCells, 18);
  assert.equal(handoff.candidates.length, 18);

  const batchARaw = readRaw(BATCH_A_REL);
  const batchBRaw = readRaw(BATCH_B_REL);
  const batchA = JSON.parse(batchARaw);
  const batchB = JSON.parse(batchBRaw);

  assert.deepEqual(batchA.candidates.map((c) => c.unitId), [...EXPECTED_BATCH_A_UNITS]);
  assert.deepEqual(batchB.candidates.map((c) => c.unitId), [...EXPECTED_BATCH_B_UNITS]);
  assert.deepEqual(handoff.candidates.map((c) => c.unitId), [...EXPECTED_18_UNITS]);

  assert.equal(handoff.batches.length, 2);
  assert.equal(handoff.batches[0].batchId, 'batch-a-supctx-ready-1');
  assert.equal(handoff.batches[0].lfSha256, sha256Lf(batchARaw));
  assert.deepEqual(handoff.batches[0].unitIds, [...EXPECTED_BATCH_A_UNITS]);
  assert.equal(handoff.batches[1].batchId, 'batch-b-supctx-ready-2');
  assert.equal(handoff.batches[1].lfSha256, sha256Lf(batchBRaw));
  assert.deepEqual(handoff.batches[1].unitIds, [...EXPECTED_BATCH_B_UNITS]);

  const j2Raw = readRaw(J2_REL).replaceAll('\r\n', '\n');
  const j2Lines = j2Raw.split('\n');
  const j2FileSha = sha256Lf(j2Raw);
  assert.equal(handoff.sourceCorpusBinding.path, J2_REL);
  assert.equal(handoff.sourceCorpusBinding.fileLfSha256, j2FileSha);
  assert.equal(handoff.sourceCorpusBinding.sourceAuthentication, 'UNRESOLVED');
  assert.equal(handoff.sourceCorpusBinding.rights, 'UNRESOLVED');

  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3Tokens = new Set((v3.candidates ?? []).map((c) => c.candidateId));
  const v3Cells = new Set(
    (v3.candidates ?? []).map((c) => {
      const uid = Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
      const parts = uid.split(':');
      return `${parts[1]}:${parts[2]}`;
    }),
  );

  // Verify existing released supporting contextual cell count = 14 (14 + 18 = 32/948)
  const v3SupReleasedCells = new Set(
    (v3.candidates ?? [])
      .filter((c) => {
        if (c.publication !== 'released') return false;
        const uid = Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
        return uid.startsWith('P2:') && !['tu_vi', 'liem_trinh', 'thien_dong', 'vu_khuc', 'thai_duong', 'thien_co', 'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'].includes(uid.split(':')[1]);
      })
      .map((c) => {
        const uid = Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
        const parts = uid.split(':');
        return `${parts[1]}:${parts[2]}`;
      }),
  );
  assert.equal(v3SupReleasedCells.size, 14);
  assert.equal(handoff.coverageProjection.currentReleasedSupportingContextualCells, 14);
  assert.equal(handoff.coverageProjection.netNewDistinctCells, 18);
  assert.equal(handoff.coverageProjection.projectedReleasedSupportingContextualCellsAfterAnti1AdoptionAndReview, 32);
  assert.equal(handoff.coverageProjection.projectedCoverageFractionAfterRelease, '32/948');

  const diskByUnit = new Map(
    [...batchA.candidates, ...batchB.candidates].map((c) => [c.unitId, c]),
  );

  const seenCells = new Set();
  for (const cand of handoff.candidates) {
    const disk = diskByUnit.get(cand.unitId);
    assert.ok(disk, `Missing disk candidate for ${cand.unitId}`);

    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.starId, disk.starId);
    assert.equal(cand.palace, disk.palace);
    assert.equal(cand.cell, `${disk.starId}:${disk.palace}`);
    assert.equal(cand.cell, disk.cell);
    assert.equal(seenCells.has(cand.cell), false, `Duplicate cell ${cand.cell}`);
    seenCells.add(cand.cell);

    // Confirm net-new cell (zero V3 overlap)
    assert.equal(cand.netNewCell, true);
    assert.equal(v3Tokens.has(cand.candidateToken), false, `${cand.unitId} already in v3-release`);
    assert.equal(v3Cells.has(cand.cell), false, `${cand.cell} overlaps existing v3-release cell`);

    // Governance locks per candidate
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.rights, 'UNRESOLVED');
    assert.equal(cand.expertVerified, false);

    // Exact J2 line, clause, and LF SHA-256 on disk
    assert.equal(cand.j2Line, disk.sourceProvenance.line);
    assert.equal(cand.j2EndLine, disk.sourceProvenance.endLine);
    assert.equal(cand.j2Line, cand.j2EndLine);
    const actualLine = j2Lines[cand.j2Line - 1];
    assert.equal(sha256Lf(actualLine), cand.j2LineSha256, `${cand.unitId} J2 line sha256 mismatch`);
    assert.equal(cand.j2LineSha256, disk.sourceProvenance.lfSpanSha256);
    assert.equal(cand.j2FileLfSha256, j2FileSha);
    assert.equal(cand.j2Clause, disk.sourceProvenance.clause);
    assert.equal(actualLine.includes(cand.j2Clause), true, `${cand.unitId} verbatim clause not in J2:${cand.j2Line}`);

    // Minimal contract requirements: MDC-SUPCTX/1 only, zero SUP-BR/SUP-GRP/SUP-SET, hasUnresolvedLeaf: false
    assert.deepEqual(cand.minimalContractSubset, ['MDC-SUPCTX/1']);
    assert.equal(cand.hasUnresolvedLeaf, false);
    assert.equal(disk.releaseEligibility.hasUnresolvedLeaf, false);
    assert.deepEqual(cand.requiredDecisions, [...disk.releaseEligibility.requiredDecisions].sort());
    assert.deepEqual(cand.requiredDecisions, [...disk.conditionsAndExceptions.p2Unit.requiredDecisions].sort());
    for (const dk of cand.requiredDecisions) {
      assert.equal(ALLOWED_SUPCTX_DECISION_KEYS.has(dk), true, `${cand.unitId} uses unexpected decision key ${dk}`);
      assert.equal(FORBIDDEN_OTHER_CONTRACT_KEYS.has(dk), false, `${cand.unitId} uses forbidden contract key ${dk}`);
    }

    const diskOps = [...new Set(collectOps(disk.conditionsAndExceptions.p2Unit.predicate))].sort();
    assert.deepEqual(cand.predicateOps, diskOps);
    assert.equal(diskOps.includes('unresolved'), false);
    for (const op of diskOps) {
      assert.equal(ALLOWED_PREDICATE_OPS.has(op), true, `${cand.unitId} uses unexpected predicate op ${op}`);
    }

    // Digest match against batch manifest
    assert.equal(cand.candidateDigestSha256, disk.releaseEligibility.candidateDigestSha256);
    assert.equal(cand.batchManifestCandidateDigestSha256, disk.releaseEligibility.candidateDigestSha256);
  }

  assert.equal(seenCells.size, 18);

  // Verify subKeyBreakdown counts & exact partitions
  assert.equal(handoff.subKeyBreakdown.unlockedBySupEx1AndSupZoneAlone.unitCount, 12);
  assert.equal(handoff.subKeyBreakdown.unlockedBySupSoloAlone.unitCount, 1);
  assert.deepEqual(handoff.subKeyBreakdown.unlockedBySupSoloAlone.unitIds, ['P2:da_la:quan_loc:1']);
  assert.equal(handoff.subKeyBreakdown.unlockedByAddingSupSoloToEx1AndZone.incrementalUnitCount, 6);
  assert.equal(handoff.subKeyBreakdown.unlockedByAddingSupSoloToEx1AndZone.cumulativeUnitCount, 18);
  assert.deepEqual(handoff.subKeyBreakdown.unlockedByAddingSupSoloToEx1AndZone.cumulativeUnitIds, [...EXPECTED_18_UNITS]);
  assert.equal(handoff.subKeyBreakdown.unlockedByAddingSupXiangsheng.incrementalUnitCount, 0);
  assert.deepEqual(handoff.subKeyBreakdown.unlockedByAddingSupXiangsheng.incrementalUnitIds, []);
  assert.equal(handoff.subKeyBreakdown.unlockedByAddingSupXiangsheng.cumulativeUnitCount, 18);
});

test('SA-01 Preflight & Witness Consistency: preflightSupportingBatches, live AUTHORITY_V2 fail-closed UNRESOLVED, and simulated MDC-SUPCTX/1 sub-key unlock verification', () => {
  const handoff = readJson(HANDOFF_JSON_REL);
  const batchA = readJson(BATCH_A_REL);
  const batchB = readJson(BATCH_B_REL);

  const preflight = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [BATCH_A_REL, BATCH_B_REL],
    chartCache: SHARED_CHART_CACHE,
  });
  const reviewPackage = buildAnti1ReviewPackage(preflight);

  assert.equal(preflight.preflightValid, true);
  assert.equal(preflight.validationOk, true);
  assert.equal(preflight.hasConflicts, false);
  assert.equal(preflight.summary.validationErrorCount, 0);
  assert.equal(preflight.summary.conflictCount, 0);
  assert.equal(preflight.summary.candidateCount, 18);
  assert.equal(preflight.summary.distinctCellCount, 18);
  assert.equal(preflight.summary.cleanEvaluatableCount, 18);
  assert.equal(preflight.summary.partialUnresolvedCount, 0);
  assert.equal(preflight.promotionAuthorized, true);
  assert.equal(preflight.promotionStatus, 'READY_FOR_ANTI1_EDITORIAL_REVIEW');
  assert.equal(preflight.publication, 'WITHHELD');
  assert.equal(preflight.registeredInV3Release, false);
  assert.equal(preflight.interpretationAllowed, false);

  assert.equal(reviewPackage.preflightValid, true);
  assert.equal(reviewPackage.publication, 'WITHHELD');
  assert.equal(reviewPackage.registeredInV3Release, false);
  assert.equal(reviewPackage.interpretationAllowed, false);
  assert.match(reviewPackage.packageSha256, /^[a-f0-9]{64}$/);
  const preSupctxAuth = loadPublishedDomainAuthority(ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, 'd539bf6e1f1c0464b448273265ad5457e93b8864');
  const preSupctxPkg = buildAnti1ReviewPackage(
    preflightSupportingBatches({
      repoRoot: ROOT,
      inputs: [BATCH_A_REL, BATCH_B_REL],
      authority: preSupctxAuth,
      chartCache: SHARED_CHART_CACHE,
    }),
  );
  assert.equal(preSupctxPkg.packageSha256, handoff.packageSha256);
  assert.equal(preSupctxPkg.packageSha256, handoff.preflightSummary.packageSha256);
  assert.equal(handoff.preflightSummary.preflightValid, true);
  assert.equal(handoff.preflightSummary.netNewDistinctCells, 18);

  const pfByUnit = new Map(preflight.candidates.map((c) => [c.unitId, c]));
  for (const cand of handoff.candidates) {
    const pf = pfByUnit.get(cand.unitId);
    assert.ok(pf, `Missing preflight entry for ${cand.unitId}`);
    assert.equal(pf.preflightOk, true);
    assert.equal(pf.authorityUnlocked, true);
    assert.equal(pf.liveAuthorityEvaluation.status, pf.witnesses?.[Object.keys(pf.witnesses)[0]]?.status ?? pf.liveAuthorityEvaluation.status);
    assert.notEqual(pf.liveAuthorityEvaluation.status, 'UNRESOLVED');
    assert.equal(pf.offlineWitnessConsistency.consistent, true);
    assert.equal(cand.preflightCandidateDigestSha256, pf.candidateDigestSha256);
    assert.equal(cand.editorialDigestSha256, pf.editorialDigestSha256);
    assert.equal(cand.p2UnitDigestSha256, pf.p2UnitDigestSha256);
  }

  // Live AUTHORITY_V2 unlocks MDC-SUPCTX/1 (SUP-EX1, SUP-ZONE, SUP-SOLO) while keeping S4 (SUP-XIANGSHENG) & sibling contracts INERT
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  const activeSupCtx = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), activeSupCtx.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }

  const SIM_EX1_ZONE = new Set([DK.SUP_EX1, DK.SUP_ZONE]);
  const SIM_SOLO_ONLY = new Set([DK.SUP_SOLO]);
  const SIM_EX1_ZONE_SOLO = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  const SIM_FULL_SUPCTX = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG]);

  let unlockedUnderEx1ZoneCount = 0;
  let unlockedUnderSoloOnlyCount = 0;
  let unlockedUnderEx1ZoneSoloCount = 0;
  let unlockedUnderFullSupctxCount = 0;
  let totalControlsVerified = 0;

  const allDiskCandidates = [...batchA.candidates, ...batchB.candidates];
  const handoffByUnit = new Map(handoff.candidates.map((c) => [c.unitId, c]));

  for (const disk of allDiskCandidates) {
    const hCand = handoffByUnit.get(disk.unitId);
    const p2Unit = disk.conditionsAndExceptions.p2Unit;
    const controls = disk.witnesses.engineCastControls;
    const expected = disk.witnesses.expectedStatusesUnderRequiredDecisions;

    let posMatchUnderEx1Zone = false;
    let posMatchUnderSoloOnly = false;
    let posMatchUnderEx1ZoneSolo = false;
    let posMatchUnderFullSupctx = false;
    let posCount = 0;
    let negCount = 0;
    let unresCount = 0;

    for (const [ctrlKey, ctrl] of Object.entries(controls)) {
      totalControlsVerified += 1;
      const chart = SHARED_CHART_CACHE.cast(ctrl).chart;
      assert.ok(chart?.ok, `${disk.unitId} [${ctrlKey}] chart cast failed`);

      // Live AUTHORITY_V2 unlocks MDC-SUPCTX/1 S1-S3 witnesses to their expected statuses
      const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: liveActive });
      assert.equal(liveRes.status, expected[ctrlKey], `${disk.unitId} [${ctrlKey}] live AUTHORITY_V2 mismatch`);

      // Full MDC-SUPCTX/1 simulation must match expectedStatusesUnderRequiredDecisions
      const fullRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: SIM_FULL_SUPCTX });
      assert.equal(fullRes.status, expected[ctrlKey], `${disk.unitId} [${ctrlKey}] full SUPCTX mismatch`);

      if (fullRes.status === 'MATCH') {
        posCount += 1;
        posMatchUnderFullSupctx = true;
      } else if (fullRes.status === 'NO_MATCH' || fullRes.status === 'EXCLUDED') {
        negCount += 1;
      } else if (fullRes.status === 'UNRESOLVED') {
        unresCount += 1;
      }

      if (ctrlKey === 'positive') {
        const resEx1Zone = evaluateSupportingPendingUnit({ p2Unit, chart, active: SIM_EX1_ZONE });
        const resSoloOnly = evaluateSupportingPendingUnit({ p2Unit, chart, active: SIM_SOLO_ONLY });
        const resEx1ZoneSolo = evaluateSupportingPendingUnit({ p2Unit, chart, active: SIM_EX1_ZONE_SOLO });

        posMatchUnderEx1Zone = resEx1Zone.status === 'MATCH';
        posMatchUnderSoloOnly = resSoloOnly.status === 'MATCH';
        posMatchUnderEx1ZoneSolo = resEx1ZoneSolo.status === 'MATCH';
      }
    }

    assert.equal(posCount, 1, `${disk.unitId} must have exactly 1 positive MATCH witness`);
    assert.ok(negCount >= 1, `${disk.unitId} must have at least 1 negative witness`);
    assert.equal(hCand.witnessCount, Object.keys(controls).length);
    assert.equal(hCand.positiveMatchCount, posCount);
    assert.equal(hCand.negativeControlCount, negCount);
    assert.equal(hCand.unresolvedControlCount, unresCount);

    assert.equal(posMatchUnderEx1Zone, hCand.subKeyBreakdown.unlockedByEx1AndZoneAlone);
    assert.equal(posMatchUnderSoloOnly, hCand.subKeyBreakdown.unlockedBySoloAlone);
    assert.equal(posMatchUnderEx1ZoneSolo, hCand.subKeyBreakdown.unlockedByEx1ZonePlusSolo);
    assert.equal(posMatchUnderFullSupctx, hCand.subKeyBreakdown.unlockedByFullMdcSupctx);

    if (posMatchUnderEx1Zone) unlockedUnderEx1ZoneCount += 1;
    if (posMatchUnderSoloOnly) unlockedUnderSoloOnlyCount += 1;
    if (posMatchUnderEx1ZoneSolo) unlockedUnderEx1ZoneSoloCount += 1;
    if (posMatchUnderFullSupctx) unlockedUnderFullSupctxCount += 1;
  }

  assert.equal(unlockedUnderEx1ZoneCount, 12);
  assert.equal(unlockedUnderSoloOnlyCount, 1);
  assert.equal(unlockedUnderEx1ZoneSoloCount, 18);
  assert.equal(unlockedUnderFullSupctxCount, 18);
  assert.equal(totalControlsVerified, 38);
});

test('SA-01 HANDOFF_ANTI_1_BATCH_AB.md has LF line endings, 5-point handoff structure, and 0 broken markdown links', () => {
  const mdPath = path.join(ROOT, HANDOFF_MD_REL);
  const rawMd = readRaw(HANDOFF_MD_REL);
  assert.equal(rawMd.includes('\r\n'), false, 'HANDOFF_ANTI_1_BATCH_AB.md must use LF line endings');
  assert.equal(rawMd.endsWith('\n'), true, 'HANDOFF_ANTI_1_BATCH_AB.md must end with newline');

  const broken = checkMarkdownFile(mdPath, ROOT);
  assert.deepEqual(broken, [], `Expected 0 broken links in ${HANDOFF_MD_REL}, got: ${JSON.stringify(broken)}`);

  // Confirm 5-point Three-Anti handoff headings and CLI command presence
  assert.equal(rawMd.includes('2.1 Source Anti, Target Anti, Related PRs & Exact Commit SHA'), true);
  assert.equal(rawMd.includes('2.2 Scope, Owned Files, Designated Integration Writer & Current Status'), true);
  assert.equal(rawMd.includes('2.3 Evidence, Source References/Digests, Tests, Positive/Negative Witnesses & Unrun Checks'), true);
  assert.equal(rawMd.includes('2.4 Remaining Blockers, Source Authentication / Rights Limitations & Required Owner Decisions'), true);
  assert.equal(rawMd.includes('2.5 Next Implementation Task, Dependencies, Acceptance Criteria & Downstream Owner'), true);
  assert.equal(rawMd.includes('ecdb0d56aebfd7d8b8b6b7ceb273c99675da5787991fdcb633abacb8920537a6'), true);
  assert.equal(rawMd.includes('scripts/release/preflight-supporting-batches.mjs'), true);
});
