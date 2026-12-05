import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  auditCandidateEditorial,
  buildCanonicalEditorialPins,
  computeWave12RemediationArtifacts,
  evaluateCandidateViaP2PendingOutcome,
  OUT_DIR_REL,
} from '../../docs/engineering/release-preparation/supporting-wave12-tier1-remediation/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const sha256Lf = (s) => crypto.createHash('sha256').update(s.replaceAll('\r\n', '\n'), 'utf8').digest('hex');
const SNAPSHOT_DRIFT = V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7';
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: Wave 12 Tier-1 remediation snapshot pinned to V2 base 048371b3';

let cachedComputed = null;
function getComputed() {
  if (!cachedComputed) cachedComputed = computeWave12RemediationArtifacts(ROOT);
  return cachedComputed;
}

function readCommittedJson(relPath) {
  const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
  return JSON.parse(raw);
}

test('Wave 12 generator is deterministic, LF-only, self-digested, strictly INERT/WITHHELD, and leaves frozen Wave 5-11 manifests untouched', (t) => {
  if (SNAPSHOT_DRIFT) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { files } = getComputed();
  assert.equal(Object.keys(files).length, 3);
  for (const [relPath, expected] of Object.entries(files)) {
    const abs = path.join(ROOT, relPath);
    const raw = fs.readFileSync(abs, 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must remain LF-only`);
    assert.equal(raw, expected, `${relPath} drifted from generator output`);
    if (relPath.endsWith('.json')) {
      const parsed = JSON.parse(raw);
      const { packageSha256, ...rest } = parsed;
      assert.equal(packageSha256, sha256Lf(canonicalJson(rest)), `${relPath} packageSha256 mismatch`);
      assert.equal(parsed.publication, 'WITHHELD');
      assert.equal(parsed.registeredInV3Release, false);
      assert.equal(parsed.interpretationAllowed, false);
      assert.equal(parsed.sourceAuthentication, 'UNRESOLVED');
      assert.equal(parsed.rights, 'UNRESOLVED');
    }
  }

  // Verify frozen Wave 10 & Wave 11 source pins match disk bytes
  const tier1Pack = readCommittedJson(`${OUT_DIR_REL}/tier1-28-editorial-remediated.v1.json`);
  for (const pin of tier1Pack.sourceManifestPins) {
    const diskRaw = fs.readFileSync(path.join(ROOT, pin.path), 'utf8');
    assert.equal(sha256Lf(diskRaw), pin.lfSha256, `Frozen manifest ${pin.path} was unexpectedly mutated`);
  }
});

test('Wave 12 Tier-1 28-cell forward-only editorial remediation pack resolves all 18/28 Wave 11 defects (28 flags -> 0) and preserves 125/125 runtime controls', () => {
  const pack = readCommittedJson(`${OUT_DIR_REL}/tier1-28-editorial-remediated.v1.json`);

  assert.equal(pack.candidateCount, 28);
  assert.equal(pack.distinctCellCount, 28);
  assert.equal(pack.verifiedWitnessControlCount, 125);
  assert.deepEqual(pack.byBatchCandidateCount, {
    'tier1-supbr-batch-c': 8,
    'tier1-supset-batch-de': 14,
    'tier1-supgrp-batch-k': 6,
  });
  assert.deepEqual(pack.byBatchControlCount, {
    'tier1-supbr-batch-c': 33,
    'tier1-supset-batch-de': 62,
    'tier1-supgrp-batch-k': 30,
  });

  const edSum = pack.editorialRemediationSummary;
  assert.equal(edSum.totalUnits, 28);
  assert.equal(edSum.unchangedCleanUnitsCount, 10);
  assert.equal(edSum.remediatedUnitsCount, 18);
  assert.equal(edSum.beforePassPrecheckCount, 10);
  assert.equal(edSum.afterPassPrecheckCount, 28);
  assert.equal(edSum.beforeRevisionRecommendedCount, 18);
  assert.equal(edSum.afterRevisionRecommendedCount, 0);
  assert.deepEqual(edSum.beforeFindingsCounts, {
    INTERNAL_RULESET_META_WORDING: 3,
    TERMINOLOGY_DRIFT_DOC_THU_VS_DON_THU: 5,
    UNSUPPORTED_VE_BINH_HOA_CLAIM: 3,
    LEGACY_SYSTEM_ATTRIBUTION_PHRASE: 14,
    STAR_SELF_MISNAME_IN_EXCLUSION: 1,
    CONDITION_OVERCLAIMS_TAM_PHUONG_VS_HOST_PREDICATE: 2,
  });
  assert.deepEqual(edSum.afterFindingsCounts, {});
  assert.equal(edSum.totalFlagsResolved, 28);
  assert.equal(edSum.validPublicEditorialCount, 28);
  assert.equal(edSum.rightsWordingHitCount, 0);
  assert.equal(edSum.personalPredictionHitCount, 0);
  assert.equal(edSum.frozenSourceFilesMutated, false);

  const rtSum = pack.runtimeVerificationSummary;
  assert.equal(rtSum.totalControls, 125);
  assert.equal(rtSum.liveAuthorityMatchCount, 0);
  assert.equal(rtSum.liveAuthorityUnresolvedCount, 125);
  assert.equal(rtSum.allUnresolvedOnLiveAuthority, true);
  assert.equal(rtSum.simulatedExpectedStatusParityCount, 125);
  assert.equal(rtSum.simulatedKleeneParityCountOnWave10Controls, 124);
  assert.equal(rtSum.simulatedKleeneParityCountWithCleanTamPhuongWitness, 125);

  for (const cand of pack.candidates) {
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');

    const freshAudit = auditCandidateEditorial(cand);
    assert.deepEqual(freshAudit.flags, [], `Expected 0 editorial flags on ${cand.unitId}`);
    assert.equal(freshAudit.editorialPrecheckStatus, 'PASS_PRECHECK');
    assert.equal(freshAudit.validPublicEditorial, true);
    assert.equal(freshAudit.rightsWordingHit, false);
    assert.deepEqual(freshAudit.personalPredictionHits, []);

    const expectedPins = buildCanonicalEditorialPins(cand.editorial);
    assert.deepEqual(cand.fieldSha256Map, expectedPins.fieldSha256Map, `fieldSha256Map mismatch on ${cand.unitId}`);
    assert.deepEqual(cand.paragraphSha256List, expectedPins.paragraphSha256List, `paragraphSha256List mismatch on ${cand.unitId}`);
  }
});

test('Wave 12 pipeline audit proves 10 SUP-ZONE prerequisite closures vs 2 Boolean OR regime-collapse units and Kleene S1 exclusion dominance', () => {
  const audit = readCommittedJson(`${OUT_DIR_REL}/wave12-pipeline-remediation-audit.v1.json`);

  // 1. Wave 11 unusedRequiredDecisions audit (12 Batch DE units = 10 prerequisite closure + 2 multi-regime OR collapse)
  const unusedAudit = audit.wave11UnusedRequiredDecisionsAudit;
  assert.equal(unusedAudit.totalAuditedUnits, 12);
  assert.equal(unusedAudit.genuinePrerequisiteClosureUnitCount, 10);
  assert.equal(unusedAudit.collapsedMultiRegimeOrAbsorptionUnitCount, 2);

  for (const u of unusedAudit.genuinePrerequisiteClosureUnits) {
    assert.deepEqual(u.unusedAfterPrerequisiteClosure, []);
    assert.equal(u.prerequisiteClosedLeafDecisionKeys.includes(DK.SUP_ZONE), true);
    assert.equal(u.disposition, 'KEEP_REQUIRED_PREREQUISITE_CLOSURE');
  }

  const collapsedById = new Map(unusedAudit.collapsedMultiRegimeOrAbsorptionUnits.map((u) => [u.unitId, u]));
  assert.equal(collapsedById.has('P2:da_la:phuc_duc:1'), true);
  assert.equal(collapsedById.has('P2:kinh_duong:thien_di:1'), true);
  assert.equal(collapsedById.get('P2:da_la:phuc_duc:1').wave14RegimeCount, 4);
  assert.deepEqual(collapsedById.get('P2:da_la:phuc_duc:1').orphanedFromCollapsedTopLevelAst, [
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
  ]);
  assert.equal(collapsedById.get('P2:kinh_duong:thien_di:1').wave14RegimeCount, 3);
  assert.deepEqual(collapsedById.get('P2:kinh_duong:thien_di:1').orphanedFromCollapsedTopLevelAst, [
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
  ]);

  // 2. Kleene vs Sequential divergence proof on P2:van_xuong:dien_trach:1:tamPhuongUnresolved
  const kProof = audit.kleeneVsSequentialDivergenceProof;
  assert.equal(kProof.unitId, 'P2:van_xuong:dien_trach:1');
  assert.equal(kProof.controlKey, 'tamPhuongUnresolved');
  assert.equal(kProof.verdict, 'KLEENE_DOES_NOT_APPLY_IS_INTENTIONAL_CLASSICAL_S1_EXCLUSION_SEMANTICS');
  assert.equal(kProof.domainContractBatchJsMutated, false);
  assert.equal(kProof.wave10ControlAnalysis.hostMaleficPresent, 'linh_tinh');
  assert.equal(kProof.wave10ControlAnalysis.outsideHostJiPresent, 'thien_ma');
  assert.equal(kProof.wave10ControlAnalysis.sequentialLeftToRightStatus, 'UNRESOLVED');
  assert.equal(kProof.wave10ControlAnalysis.sequentialReorderedExclusionFirstStatus, 'EXCLUDED');
  assert.deepEqual(kProof.wave10ControlAnalysis.sequentialReorderedExclusionFirstReasons, ['SUP_EX1_ADVERSE_TAIL_IN_HOST']);
  assert.equal(kProof.wave10ControlAnalysis.kleeneP2PendingOutcomeResult, 'DOES_NOT_APPLY');
  assert.equal(kProof.cleanHostTamPhuongUnresolvedWitness.exactSequentialKleeneParity, true);
  assert.equal(kProof.cleanHostTamPhuongUnresolvedWitness.sequentialStatus, 'UNRESOLVED');
  assert.equal(kProof.cleanHostTamPhuongUnresolvedWitness.kleeneOutcome, 'UNRESOLVED');
});

test('Wave 12 CAT3C (5 OR-partial) and CAT3D (59 Tier-2 cells / 61 units) concrete defect audit verifies P2_DECISION_NOT_USED traps, witness fixes, and 66/66 editorial overlay pass', () => {
  const audit = readCommittedJson(`${OUT_DIR_REL}/wave12-pipeline-remediation-audit.v1.json`);
  const cat = audit.cat3cAndCat3dConcreteDefectAudit;

  assert.deepEqual(cat.scopeSummary, {
    cat3cCellCount: 5,
    cat3cUnitCount: 5,
    cat3dCellCount: 59,
    cat3dUnitCount: 61,
    totalAuditedUnits: 66,
  });

  assert.equal(cat.defectSummary.supBrDecisionNotUsedTrapUnitCount, 2);
  assert.equal(cat.defectSummary.collapsedUnresolvedUnusedKeyUnitCount, 27);
  assert.equal(cat.defectSummary.unresolvedLeafSchemaDivergenceUnitCount, 66);
  assert.equal(cat.defectSummary.j2_655NonDisjointConflictCellCount, 2);
  assert.equal(cat.defectSummary.witnessFlippedOrShiftedUnitCount, 14);
  assert.equal(cat.defectSummary.misnamedHostAbsentControlCount, 1);
  assert.equal(cat.defectSummary.editorialPrecheckDefectUnitCount, 11);
  assert.equal(cat.defectSummary.postOverlayEditorialPassCount, 66);

  // Verify the 2 SUP-BR P2_DECISION_NOT_USED traps directly against p2PendingOutcome
  const trapIds = cat.supBrDecisionNotUsedTrapUnits.map((u) => u.unitId);
  assert.deepEqual(trapIds, ['P2:kinh_duong:menh:1', 'P2:van_khuc:menh:1']);

  const cache = createChartCastCache();
  const sampleChart = cache.cast({ name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 1 }).chart;
  const simAll = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP],
  }));
  const batchG = readCommittedJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json');
  const vkMenh = batchG.candidates.find((c) => c.unitId === 'P2:van_khuc:menh:1');
  const vkOut = evaluateCandidateViaP2PendingOutcome({
    candidate: vkMenh,
    chart: sampleChart,
    activeSet: simAll,
  });
  assert.equal(vkOut.result, 'UNRESOLVED');
  assert.equal(vkOut.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${DK.SUP_BR}`), true);

  // Verify genuine hostAbsent witness on P2:van_khuc:quan_loc:1
  const misnamed = cat.witnessRemediationEvidence.misnamedControlFix;
  assert.equal(misnamed.unitId, 'P2:van_khuc:quan_loc:1');
  assert.equal(misnamed.legacyControlHostPresent, true);
  assert.equal(misnamed.verifiedGenuineHostAbsentWitness.hostPresent, false);
  assert.equal(misnamed.verifiedGenuineHostAbsentWitness.expectedStatus, 'NO_MATCH');
  assert.deepEqual(misnamed.verifiedGenuineHostAbsentWitness.expectedReasons, ['HOST_ABSENT:van_khuc@quan_loc']);
});
