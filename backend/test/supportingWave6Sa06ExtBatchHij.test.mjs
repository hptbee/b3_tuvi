import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import {
  activeDecisions,
  COMBINED_AUTHORITY_MODE,
  inspectAuthority,
} from '../src/knowledge/semantics/domainContracts/authority.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  DK,
  closeDecisions,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { digestOf } from '../src/knowledge/v3Release/v3Content.js';
import {
  createChartCastCache,
  preflightSupportingBatches as runSupportingBatchPreflight,
  resolvePreflightAuthority,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(s.replaceAll('\r\n', '\n'), 'utf8').digest('hex');

const RESOLUTION_JSON_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa06-ext-batch-hij/ext-batch-hij-ast-resolutions.v1.json';
const REMEDIATION_MD_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa06-ext-batch-hij/EXT_BATCH_HIJ_REMEDIATION.md';

const BATCH_H_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json';
const BATCH_I_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json';
const BATCH_J_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json';

const SUPBR_MATRIX_REL = 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json';
const VERB_HAO_MATRIX_REL = 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json';

const FORBIDDEN_BRIGHTNESS_5 = new Set(['hoa_tinh', 'huu_bat', 'linh_tinh', 'ta_phu', 'van_xuong']);
const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;

function collectLeaves(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string' && node.op !== 'and' && node.op !== 'or') out.push(node);
  if (Array.isArray(node.items)) node.items.forEach((n) => collectLeaves(n, out));
  return out;
}

function loadGenuineLiveAuthority(root) {
  const rtSrc = fs.readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
  const revV1 = rtSrc.match(/V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})'/)?.[1];
  const revV2 = rtSrc.match(/V3_DOMAIN_AUTHORITY_V2_BASE='([0-9a-f]{40})'/)?.[1];
  assert.ok(revV1 && revV2, 'Pinned V1/V2 authority bases must exist in v3Runtime.js');
  const now = Date.parse('2026-11-18T00:00:00.000Z');
  const v1 = loadDomainContractAuthority(root, now, {
    trustedBase: makeTrustedBase({ repoRoot: root, revision: revV1 }),
  });
  const v2 = loadDomainContractAuthorityV2(root, now, {
    trustedBase: makeTrustedBaseV2({ repoRoot: root, revision: revV2 }),
    v1Capability: v1.capability,
  });
  const combined = combineDomainAuthority(v1.capability, v2.capability, { expectedRevisionV2: revV2 });
  const report = inspectAuthority(combined);
  assert.equal(report?.mode, COMBINED_AUTHORITY_MODE);
  assert.equal(report?.adopted, true);
  assert.equal(report?.simulated, false);
  return combined;
}

const chartCache = new Map();
function castCached(inp) {
  const key = JSON.stringify(inp);
  if (!chartCache.has(key)) {
    chartCache.set(key, normalizedChartCastOf(inp));
  }
  return chartCache.get(key);
}

test('SA-06 resolution artifact and remediation markdown obey schema, LF formatting,checkMarkdownFile, and reference matrix digests', () => {
  for (const rel of [RESOLUTION_JSON_REL, REMEDIATION_MD_REL]) {
    const raw = readRaw(rel);
    assert.equal(raw.includes('\r'), false, `${rel} must use LF-only line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${rel} must end with single trailing LF`);
  }

  const brokenLinks = checkMarkdownFile(path.join(ROOT, REMEDIATION_MD_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in ${REMEDIATION_MD_REL}: ${JSON.stringify(brokenLinks)}`);

  const resDoc = readJson(RESOLUTION_JSON_REL);
  assert.equal(resDoc.schema, 'b3.wave6-sa06-ext-hij-resolutions/1');
  assert.equal(resDoc.workstreamId, 'SA-06');
  assert.equal(resDoc.status, 'PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT');
  assert.equal(resDoc.publication, 'WITHHELD');
  assert.equal(resDoc.registeredInV3Release, false);
  assert.equal(resDoc.interpretationAllowed, false);
  assert.equal(resDoc.sourceAuthentication, 'UNRESOLVED');
  assert.equal(resDoc.rights, 'UNRESOLVED');

  assert.equal(resDoc.governance.editorialRelease, 'WITHHELD');
  assert.equal(resDoc.governance.mdcSupContractsUnmodified, true);
  assert.equal(resDoc.governance.supBrContractUnmodified, true);
  assert.equal(resDoc.governance.selfExclusionMandatory, true);
  assert.equal(resDoc.governance.noUnsupportedSetMembershipExpansion, true);
  assert.equal(resDoc.governance.noUnsupportedPalaceGeometryExpansion, true);

  assert.deepEqual(resDoc.summary, {
    totalCohorts: 23,
    distinctCells: 23,
    batchHCohorts: 8,
    batchICohorts: 8,
    batchJCohorts: 7,
    orBranchingPartialMatchCount: 2,
    allHostFailClosedCount: 21,
    totalEngineCastControls: 71,
    forbiddenBrightness5Stars: ['hoa_tinh', 'huu_bat', 'linh_tinh', 'ta_phu', 'van_xuong'],
    forbiddenBrightness5CohortCount: 16,
    selfExclusionEnforcedCount: 23,
  });

  // Verify reference matrix bindings
  const supBrRaw = readRaw(SUPBR_MATRIX_REL);
  const verbHaoRaw = readRaw(VERB_HAO_MATRIX_REL);
  assert.equal(resDoc.referenceMatrices.supbrExtPrimaryWitnessMatrix.lfSha256, sha256Lf(supBrRaw));
  assert.equal(resDoc.referenceMatrices.supbrExtPrimaryWitnessMatrix.targetedCellsCount, 26);
  assert.equal(resDoc.referenceMatrices.verbHao18ClauseDecomposition.lfSha256, sha256Lf(verbHaoRaw));
  assert.equal(resDoc.referenceMatrices.verbHao18ClauseDecomposition.totalBlockerCount, 18);
});

test('SA-06 audits all 23 Batch H/I/J cohorts, FORBIDDEN_BRIGHTNESS_5 compliance, and mandatory selfExclusionDisclosure', () => {
  const resDoc = readJson(RESOLUTION_JSON_REL);
  const batchDocs = [BATCH_H_REL, BATCH_I_REL, BATCH_J_REL].map((rel) => ({
    rel,
    raw: readRaw(rel),
    doc: readJson(rel),
  }));

  assert.equal(resDoc.sourceBatches.length, 3);
  const allCandidates = [];
  for (let i = 0; i < batchDocs.length; i += 1) {
    const { rel, raw, doc } = batchDocs[i];
    const sb = resDoc.sourceBatches[i];
    assert.equal(sb.batchId, doc.batchId);
    assert.equal(sb.path, rel);
    assert.equal(sb.lfSha256, sha256Lf(raw));
    assert.equal(sb.candidateCount, doc.candidates.length);
    assert.deepEqual(sb.unitIds, doc.candidates.map((c) => c.unitId));
    allCandidates.push(...doc.candidates.map((c) => ({ batchId: doc.batchId, candidate: c })));
  }

  assert.equal(allCandidates.length, 23);
  assert.equal(resDoc.cohorts.length, 23);

  for (let i = 0; i < allCandidates.length; i += 1) {
    const { batchId, candidate } = allCandidates[i];
    const entry = resDoc.cohorts[i];
    assert.equal(entry.unitId, candidate.unitId);
    assert.equal(entry.batchId, batchId);
    assert.equal(entry.starId, candidate.starId);
    assert.equal(entry.palace, candidate.palace);
    assert.equal(entry.cell, candidate.cell);
    assert.equal(entry.lfSpanSha256, candidate.sourceProvenance.lfSpanSha256);

    const { releaseEligibility: _omitted, ...coreCandidate } = candidate;
    assert.equal(entry.candidateDigestSha256, digestOf(coreCandidate));
    assert.equal(entry.candidateDigestSha256, candidate.releaseEligibility.candidateDigestSha256);

    // FORBIDDEN_BRIGHTNESS_5 compliance
    const leaves = collectLeaves(candidate.conditionsAndExceptions.p2Unit.predicate);
    assert.equal(leaves.some((l) => l.op === 'unresolved'), true, `${entry.unitId} must have unresolved leaf`);
    if (FORBIDDEN_BRIGHTNESS_5.has(entry.starId)) {
      assert.equal(entry.inForbiddenBrightness5, true);
      assert.equal(entry.forbiddenBrightness5Compliant, true);
      assert.equal(leaves.some((l) => l.op === 'brightness'), false, `${entry.unitId} forbidden brightness op`);
      assert.equal(entry.requiredDecisions.includes(DK.SUP_BR), false, `${entry.unitId} forbidden SUP-BR`);
    }

    // Mandatory self-exclusion disclosure
    const sed = entry.selfExclusionDisclosure;
    assert.ok(sed && typeof sed === 'object');
    assert.equal(sed.hostStarId, entry.starId);
    assert.equal(sed.rule, 'EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH');
    assert.deepEqual(sed.cohostStarIds, []);
    assert.ok(typeof sed.disclosedVi === 'string' && sed.disclosedVi.length > 10);
    assert.equal(HAN_RE.test(sed.disclosedVi), false);
    assert.equal(INTERNAL_CODE_RE.test(sed.disclosedVi), false);
  }
});

test('SA-06 separates the 2 Batch H OR-branching partial-match cohorts (P2:hoa_tinh:no_boc:1 and P2:linh_tinh:dien_trach:1) and proves clean-limb MATCH vs contested-limb UNRESOLVED', () => {
  const resDoc = readJson(RESOLUTION_JSON_REL);
  const batchH = readJson(BATCH_H_REL);
  const partialEntries = resDoc.orBranchingPartialMatchCohorts;
  assert.equal(partialEntries.length, 2);
  assert.deepEqual(
    partialEntries.map((e) => e.unitId),
    ['P2:hoa_tinh:no_boc:1', 'P2:linh_tinh:dien_trach:1'],
  );

  for (const pm of partialEntries) {
    const cand = batchH.candidates.find((c) => c.unitId === pm.unitId);
    assert.ok(cand, `Missing candidate ${pm.unitId}`);
    const reqClosed = closeDecisions(cand.releaseEligibility.requiredDecisions);

    // Clean limb predicate has zero unresolved leaf
    const cleanLeaves = collectLeaves(pm.cleanLimb.extractedPredicate);
    assert.equal(cleanLeaves.some((l) => l.op === 'unresolved'), false);
    const cleanP2Unit = {
      ...cand.conditionsAndExceptions.p2Unit,
      predicate: pm.cleanLimb.extractedPredicate,
    };

    for (const posKey of pm.cleanLimb.positiveWitnessControls) {
      const ctrl = cand.witnesses.engineCastControls[posKey];
      const cast = castCached(ctrl.input);
      const fullRes = evaluateSupportingPendingUnit({
        p2Unit: cand.conditionsAndExceptions.p2Unit,
        chart: cast.chart,
        active: reqClosed,
      });
      const cleanRes = evaluateSupportingPendingUnit({
        p2Unit: cleanP2Unit,
        chart: cast.chart,
        active: reqClosed,
      });
      assert.equal(fullRes.status, 'MATCH', `${pm.unitId} [${posKey}] full p2Unit must MATCH`);
      assert.equal(cleanRes.status, 'MATCH', `${pm.unitId} [${posKey}] extracted cleanLimb must MATCH`);
    }

    for (const negKey of pm.cleanLimb.negativeWitnessControls) {
      const ctrl = cand.witnesses.engineCastControls[negKey];
      const cast = castCached(ctrl.input);
      const fullRes = evaluateSupportingPendingUnit({
        p2Unit: cand.conditionsAndExceptions.p2Unit,
        chart: cast.chart,
        active: reqClosed,
      });
      assert.equal(fullRes.status, 'NO_MATCH', `${pm.unitId} [${negKey}] must be NO_MATCH`);
    }

    // Contested limb predicate retains unresolved leaf and fails closed UNRESOLVED
    const contestedLeaves = collectLeaves(pm.contestedLimb.contestedPredicate);
    assert.equal(contestedLeaves.some((l) => l.op === 'unresolved'), true);
    const contestedP2Unit = {
      ...cand.conditionsAndExceptions.p2Unit,
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: cand.palace, starId: cand.starId },
          pm.contestedLimb.contestedPredicate,
        ],
      },
    };

    for (const unresKey of pm.contestedLimb.unresolvedWitnessControls) {
      const ctrl = cand.witnesses.engineCastControls[unresKey];
      const cast = castCached(ctrl.input);
      const fullRes = evaluateSupportingPendingUnit({
        p2Unit: cand.conditionsAndExceptions.p2Unit,
        chart: cast.chart,
        active: reqClosed,
      });
      const contestedRes = evaluateSupportingPendingUnit({
        p2Unit: contestedP2Unit,
        chart: cast.chart,
        active: reqClosed,
      });
      assert.equal(fullRes.status, 'UNRESOLVED', `${pm.unitId} [${unresKey}] full p2Unit must fail closed UNRESOLVED`);
      assert.equal(contestedRes.status, 'UNRESOLVED', `${pm.unitId} [${unresKey}] contestedLimb must fail closed UNRESOLVED`);
    }
  }
});

test('SA-06 categorizes all 21 all-host fail-closed cohorts across OD-SUPBR-EXT-01, OD-SUP-VERB-HAO-01, and OD-SUP-THAN-01 and proves fail-closed evaluation across all 71 controls', () => {
  const resDoc = readJson(RESOLUTION_JSON_REL);
  const cat = resDoc.allHostFailClosedCategorization;
  assert.equal(cat.totalAllHostFailClosedCohorts, 21);
  assert.equal(cat.allHostFailClosedUnitIds.length, 21);
  assert.equal(cat.allHostFailClosedUnitIds.includes('P2:hoa_tinh:no_boc:1'), false);
  assert.equal(cat.allHostFailClosedUnitIds.includes('P2:linh_tinh:dien_trach:1'), false);

  // 1. OD-SUPBR-EXT-01 categorization
  const supBrCat = cat.byDecisionPackage['OD-SUPBR-EXT-01'];
  assert.equal(supBrCat.blockerKey, 'BRIGHTNESS_NO_J2_TABLE');
  assert.deepEqual(supBrCat.affectedStars, ['van_xuong', 'hoa_tinh', 'linh_tinh', 'ta_phu', 'loc_ton']);
  assert.equal(supBrCat.soleNarrowOptionBCandidate.starId, 'hoa_tinh');
  assert.deepEqual(supBrCat.soleNarrowOptionBCandidate.consensusWitnesses, ['WQC', 'W1V', 'WS3']);
  assert.equal(supBrCat.soleNarrowOptionBCandidate.consensusBranchesCount, 9);
  assert.deepEqual(supBrCat.soleNarrowOptionBCandidate.polarityConflictBranches, []);
  assert.deepEqual(supBrCat.soleNarrowOptionBCandidate.standaloneUnlockCandidateUnitIds, [
    'P2:hoa_tinh:no_boc:1',
    'P2:hoa_tinh:tai_bach:1',
  ]);
  assert.deepEqual(supBrCat.multiBranchReversalBlockedStars.van_xuong.polarityConflictBranches, [2, 3, 6, 7, 8, 11]);
  assert.deepEqual(supBrCat.multiBranchReversalBlockedStars.linh_tinh.polarityConflictBranches, [2, 4, 5, 9, 10, 12]);
  assert.deepEqual(supBrCat.missingTableBlockedStars.ta_phu.batchHijUnitIds, [
    'P2:ta_phu:phuc_duc:1',
    'P2:ta_phu:tu_tuc:1',
  ]);
  assert.deepEqual(supBrCat.missingTableBlockedStars.loc_ton_menh.unitIds, ['P2:loc_ton:menh:1']);

  // 2. OD-SUP-VERB-HAO-01 categorization
  const verbHaoCat = cat.byDecisionPackage['OD-SUP-VERB-HAO-01'];
  assert.equal(verbHaoCat.allHostFailClosedUnitIds.length, 18);
  assert.deepEqual(verbHaoCat.subcategories.HAO_KY_IDENTITY_AND_MDC_D3_1_TU_HOA_BOUNDARY.primaryTargetUnitIds, [
    'P2:loc_ton:huynh_de:1',
    'P2:loc_ton:no_boc:1',
    'P2:loc_ton:tai_bach:1',
    'P2:van_xuong:tai_bach:1',
  ]);
  assert.ok(verbHaoCat.subcategories.COSTAR_RELATION_SCOPE.unitIds.length >= 7);
  assert.ok(verbHaoCat.subcategories.TAIL_VERB_YOU_AND_VERBLESS_ADJACENT_CLAUSE_SCOPE.unitIds.length >= 10);
  assert.deepEqual(verbHaoCat.subcategories.LUO_TUO_PO_SHA_TOKEN_IDENTITY.unitIds, ['P2:ta_phu:tu_tuc:1']);

  // 3. OD-SUP-THAN-01 categorization
  const thanCat = cat.byDecisionPackage['OD-SUP-THAN-01'];
  assert.equal(thanCat.blockerKey, 'ESSAY_BEFORE_J2_553_SCOPE');
  assert.deepEqual(thanCat.primaryUnitIds, ['P2:dia_khong:menh:1']);

  // 4. Evaluate all 71 controls across Batches H, I, J
  const liveCap = loadGenuineLiveAuthority(ROOT);
  const liveActive = activeDecisions(liveCap);
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  let controlCount = 0;
  for (const rel of [BATCH_H_REL, BATCH_I_REL, BATCH_J_REL]) {
    const doc = readJson(rel);
    for (const c of doc.candidates) {
      const reqClosed = closeDecisions(c.releaseEligibility.requiredDecisions);
      const isPartialMatch = c.unitId === 'P2:hoa_tinh:no_boc:1' || c.unitId === 'P2:linh_tinh:dien_trach:1';

      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        controlCount += 1;
        const cast = castCached(ctrl.input);
        const liveRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: liveActive,
        });
        assert.equal(liveRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must fail closed under live authority`);

        const reqRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: reqClosed,
        });
        const allRes = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: simAll,
        });
        assert.equal(reqRes.status, allRes.status);
        assert.equal(reqRes.status, c.witnesses.expectedStatusesUnderRequiredDecisions[ctrlKey]);

        if (!isPartialMatch) {
          assert.notEqual(reqRes.status, 'MATCH', `${c.unitId} [${ctrlKey}] all-host fail-closed cohort must never MATCH`);
        }
      }
    }
  }
  assert.equal(controlCount, 71);
});

test('SA-06 Batch H/I/J pass runSupportingBatchPreflight with zero validation or conflict errors and remain promotionAuthorized: false under live AUTHORITY_V2', () => {
  const realAuth = resolvePreflightAuthority(ROOT);
  const cache = createChartCastCache();
  const preflightRes = runSupportingBatchPreflight({
    repoRoot: ROOT,
    authority: realAuth.capability,
    inputs: [BATCH_H_REL, BATCH_I_REL, BATCH_J_REL],
    chartCache: cache,
  });

  assert.equal(preflightRes.validationOk, true, `Validation errors: ${JSON.stringify(preflightRes.errors)}`);
  assert.equal(preflightRes.hasConflicts, false, `Conflicts: ${JSON.stringify(preflightRes.conflicts)}`);
  assert.equal(preflightRes.preflightValid, true);
  assert.equal(preflightRes.promotionAuthorized, false);
  assert.equal(preflightRes.summary.candidateCount, 23);
  assert.equal(preflightRes.summary.distinctCellCount, 23);
  assert.deepEqual(preflightRes.errors, []);
});
