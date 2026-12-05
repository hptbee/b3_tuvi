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
import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  computeWave11ReadinessArtifacts,
  OUT_DIR_REL,
} from '../../docs/engineering/release-preparation/supporting-wave11-readiness/build-wave11-readiness.mjs';

import { V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SNAPSHOT_DRIFT = V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7';
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: Wave 11 pre-adoption snapshot generated against V2 base 048371b3';
const sha256Lf = (s) => crypto.createHash('sha256').update(s.replaceAll('\r\n', '\n'), 'utf8').digest('hex');

let cachedComputed = null;
function getComputed() {
  if (!cachedComputed) cachedComputed = computeWave11ReadinessArtifacts(ROOT);
  return cachedComputed;
}

function readCommittedJson(relPath) {
  const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
  return JSON.parse(raw);
}

test('Wave 11 generator is deterministic, LF-only, self-digested, and strictly INERT/WITHHELD', (t) => {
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

  const wave10Readme = fs.readFileSync(
    path.join(ROOT, 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/README.md'),
    'utf8',
  );
  assert.match(wave10Readme, /tier1-supset-batch-de\.v1\.json.*\|\s*\*\*62\*\*/);
});

test('Wave 11 28-cell Tier-1 readiness audit verifies 6-way source/rights, key alignment, Kleene parity, and editorial precheck flags', () => {
  getComputed();
  const audit = readCommittedJson(`${OUT_DIR_REL}/tier1-28-editorial-and-source-readiness-audit.v1.json`);

  assert.deepEqual(audit.sixWaySourceRightsSummary, {
    totalCells: 28,
    authenticatedSourceEvidence: 0,
    reproducibleTranscriptionOnDisk: 28,
    policyEligibleUponAdoption: 28,
    unresolvedSourceAuthenticity: 28,
    unresolvedRightsOrLicensing: 28,
    independentEditorialApproval: 0,
    byRightsEntry: { 'IZ-TRANSCRIPTION': 24, 'WS-CONTRIB': 4 },
  });

  const sem = audit.runtimeAndSemanticAuditSummary;
  assert.equal(sem.totalCandidates, 28);
  assert.equal(sem.totalControls, 125);
  assert.deepEqual(sem.byBatchControlCount, {
    'tier1-supbr-batch-c': 33,
    'tier1-supset-batch-de': 62,
    'tier1-supgrp-batch-k': 30,
  });
  assert.equal(sem.liveAuthorityMatchCount, 0);
  assert.equal(sem.liveAuthorityUnresolvedCount, 125);
  assert.equal(sem.simulatedExactParityCount, 124);
  assert.equal(sem.simulatedKleeneDivergenceCount, 1);
  assert.equal(sem.simulatedKleeneDivergences[0].unitId, 'P2:van_xuong:dien_trach:1');
  assert.equal(sem.simulatedKleeneDivergences[0].controlKey, 'tamPhuongUnresolved');
  assert.equal(sem.simulatedKleeneDivergences[0].sequentialStatus, 'UNRESOLVED');
  assert.equal(sem.simulatedKleeneDivergences[0].kleeneOutcome, 'DOES_NOT_APPLY');
  assert.equal(sem.simulatedKleeneDivergences[0].kleeneReasonCodes.includes('SUP_EX1_ADVERSE_TAIL_IN_HOST'), true);

  assert.equal(sem.unlistedRequiredDecisionUnitCount, 0);
  assert.equal(sem.unusedRequiredDecisionUnitCount, 12);
  const byId = new Map(audit.units.map((u) => [u.unitId, u]));
  assert.equal(byId.get('P2:da_la:phuc_duc:1').semanticAudit.unusedRequiredDecisions.includes('MDC-SUPSET/1#SUP-JI'), true);
  assert.equal(byId.get('P2:da_la:phuc_duc:1').semanticAudit.unusedRequiredDecisions.includes('MDC-SUPCTX/1#SUP-SOLO'), true);
  assert.equal(byId.get('P2:kinh_duong:thien_di:1').semanticAudit.unusedRequiredDecisions.includes('MDC-SUPSET/1#SUP-JI'), true);

  const ed = audit.editorialPrecheckSummary;
  assert.equal(ed.totalUnits, 28);
  assert.equal(ed.validPublicEditorialCount, 28);
  assert.equal(ed.rightsWordingHitCount, 0);
  assert.equal(ed.personalPredictionHitCount, 0);
  assert.equal(ed.findingsCounts.LEGACY_SYSTEM_ATTRIBUTION_PHRASE, 14);
  assert.equal(byId.get('P2:van_khuc:huynh_de:1').editorialAudit.flags.includes('STAR_SELF_MISNAME_IN_EXCLUSION'), true);
  assert.equal(byId.get('P2:van_khuc:huynh_de:1').editorialAudit.flags.includes('INTERNAL_RULESET_META_WORDING'), true);
  assert.equal(byId.get('P2:kinh_duong:quan_loc:1').editorialAudit.flags.includes('INTERNAL_RULESET_META_WORDING'), true);
  for (const unit of audit.units) {
    assert.equal(unit.editorialAudit.officialGeminiReviewStatus, 'REVIEW_NOT_PERFORMED_AWAITING_OWNER_ADOPTION');
  }
});

test('Wave 11 Stage 4 HW-02/HW-06 inert prep enforces plate locks, draft overlay cleanup, and W1 PROFILE_NOT_BOUND lock', () => {
  const stage4 = readCommittedJson(`${OUT_DIR_REL}/tier1d-plate-gated-hw02-hw06.v1.json`);

  assert.equal(stage4.status, 'HUMAN_PLATE_AND_SCOPE_BLOCKED');
  assert.equal(stage4.expertVerified, false);
  assert.equal(stage4.candidateCount, 3);
  assert.equal(stage4.distinctCellCount, 2);
  assert.equal(stage4.verifiedWitnessControlCount, 17);
  assert.equal(stage4.liveAuthoritySummary.liveMatchCount, 0);
  assert.equal(stage4.liveAuthoritySummary.liveUnresolvedCount, 17);
  assert.equal(stage4.liveAuthoritySummary.allUnresolvedOnLiveAuthority, true);
  assert.equal(stage4.additiveEditorialOverlaySummary.cleanedUnitsCount, 2);
  assert.equal(stage4.additiveEditorialOverlaySummary.frozenSourceFilesMutated, false);

  const rawBatchE = readCommittedJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json');
  const byId = new Map(stage4.candidates.map((c) => [c.unitId, c]));

  for (const unitId of ['P2:thien_ma:phu_the:1', 'P2:thien_ma:phu_the:2']) {
    const c = byId.get(unitId);
    const rawC = rawBatchE.candidates.find((x) => x.unitId === unitId);
    assert.equal(c.gateId, 'HW-06');
    assert.equal(c.expertVerified, false);
    assert.equal(c.externalPlates.every((p) => p.expertVerified === false && p.inGitRepo === false), true);
    assert.equal(c.blockingGates.includes('NON_J2_LOCATOR_GATED'), true);
    assert.equal(c.additiveEditorialOverlay.applied, true);
    assert.notEqual(c.additiveEditorialOverlay.legacyCautionViSha256, c.additiveEditorialOverlay.cleanedCautionViSha256);
    assert.equal(/quy ước đề xuất|của hệ thống|của ứng dụng/iu.test(c.editorial.cautionVi), false);
    assert.equal(/quy ước đề xuất/iu.test(rawC.editorial.cautionVi), true, 'Frozen batch-e must stay unmodified');
  }

  const vk = byId.get('P2:van_khuc:phuc_duc:1');
  assert.equal(vk.gateId, 'HW-02');
  assert.equal(vk.expertVerified, false);
  assert.equal(vk.blockingGates.includes('W1_BRIGHTNESS_TABLE_CROSS_CHECK'), true);
  assert.equal(vk.blockingGates.includes('SUPCTX_W1_RESTORATION_SCOPE'), true);
  assert.equal(vk.w1BrightnessFallbackLockAudit.withoutExplicitSourceStatus, 'MATCH');
  assert.equal(vk.w1BrightnessFallbackLockAudit.withExplicitW1NajStatus, 'UNRESOLVED');
  assert.deepEqual(vk.w1BrightnessFallbackLockAudit.withExplicitW1NajReasons, ['PROFILE_NOT_BOUND']);

  const cache = createChartCastCache();
  const simTier1 = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR, DK.SUP_JI],
  }));
  const { chart } = cache.cast(vk.witnesses.engineCastControls.positive.input);
  const directExplicit = evaluateSupportingPendingUnit({
    p2Unit: { ...vk.conditionsAndExceptions.p2Unit, source: 'W1_NAJ' },
    chart,
    active: simTier1,
  });
  assert.equal(directExplicit.status, 'UNRESOLVED');
  assert.deepEqual(directExplicit.reasons, ['PROFILE_NOT_BOUND']);
});
