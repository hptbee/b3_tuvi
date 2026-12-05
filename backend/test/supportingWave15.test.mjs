import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const readLfText = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
const FORBIDDEN_BRIGHTNESS_5 = new Set(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']);

const PRIOR_8_COHORT_FILES = [
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
];

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((n) => collectOps(n, out));
  return out;
}

test('Wave 15 12 cohorts are INERT, bind exact J2 SHA-256 digests, pass 8 editorial fields + OD-H5 + self-exclusion, and collide with 0 prior/V3 IDs', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json');
  assert.equal(pkg.schema, 'b3.supporting-wave15-prepared-cohorts/1');
  assert.equal(pkg.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.count, 12);
  assert.equal(pkg.cohorts.length, 12);
  assert.deepEqual(pkg.batchBreakdown, { nonMenhJ2Palace: 10, remediatedPre553Menh: 2 });

  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3UnitIds = new Set(v3.candidates.map((c) => Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8')));
  const priorIds = new Set();
  for (const rel of PRIOR_8_COHORT_FILES) {
    const d = readJson(rel);
    for (const row of d.cohorts ?? []) priorIds.add(row.unitId);
  }
  assert.equal(priorIds.size, 87);

  const j2Lines = readLfText('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
  const seenIds = new Set();
  const seenCells = new Set();

  for (const c of pkg.cohorts) {
    assert.equal(seenIds.has(c.unitId), false, `duplicate Wave 15 unitId ${c.unitId}`);
    seenIds.add(c.unitId);
    const cell = `${c.starId}:${c.palace}`;
    assert.equal(seenCells.has(cell), false, `duplicate Wave 15 cell ${cell}`);
    seenCells.add(cell);

    assert.equal(v3UnitIds.has(c.unitId), false, `unitId already in v3-release: ${c.unitId}`);
    assert.equal(priorIds.has(c.unitId), false, `unitId already in prior prepared bundles: ${c.unitId}`);
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.ok(Array.isArray(c.p2Unit?.requiredDecisions) && c.p2Unit.requiredDecisions.length > 0, `${c.unitId} missing requiredDecisions`);
    assert.deepEqual([...c.requiredContracts].sort(), [...c.p2Unit.requiredDecisions].sort(), `${c.unitId} requiredContracts mismatch`);
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);
    assert.equal(c.j2LineSha256, sha256Lf(j2Lines[c.j2Line - 1]), `${c.unitId} j2LineSha256 mismatch`);

    if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
      const ops = collectOps(c.p2Unit.predicate);
      assert.equal(ops.includes('brightness'), false, `${c.unitId} must never invoke brightness op`);
      assert.equal(c.p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${c.unitId} must never require SUP-BR`);
    }

    assert.ok(Array.isArray(c.editorial?.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const p of c.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs has Han`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs has internal code`);
      assert.deepEqual(personalPredictionHits(p), [], `${c.unitId} personalPredictionHits`);
    }
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      const val = c.editorial[field];
      assert.equal(typeof val, 'string', `${c.unitId} missing ${field}`);
      assert.ok(val.trim().length > 0, `${c.unitId} empty ${field}`);
      assert.equal(HAN_RE.test(val), false, `${c.unitId}.${field} has Han`);
      assert.equal(INTERNAL_CODE_RE.test(val), false, `${c.unitId}.${field} has internal code`);
    }
    if (c.palace === 'tu_tuc') {
      assert.equal(sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }), null, `${c.unitId} OD-H5 notice failed`);
      assert.equal(
        j2_604NoticeProblem({ starId: c.unitId, contentDigest: 'none', publicContent: { palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi } }),
        null,
        `${c.unitId} J2:604 notice failed`,
      );
    }
    if (['ta_phu', 'van_xuong', 'loc_ton'].includes(c.starId)) {
      assert.ok(c.selfExclusionDisclosure?.disclosedVi, `${c.unitId} missing selfExclusionDisclosure`);
    }
  }
});

test('All Wave 15 ENGINE_CAST controls evaluate accurately under live AUTHORITY_V2, fail closed without Tier-1 keys, and match expected simulation statuses', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json');
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  const activeTier1AndSupCtx = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
  ]);
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), activeTier1AndSupCtx.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }
  const closedSupCtxOnly = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  let controls = 0;
  for (const c of pkg.cohorts) {
    const unlocked = (c.p2Unit.requiredDecisions ?? []).every((d) => liveActive.has(d));
    const preTier1Unlocked = (c.p2Unit.requiredDecisions ?? []).every((d) => closedSupCtxOnly.has(d));
    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      controls += 1;
      const chart = normalizedChartCastOf(ctrl.input || ctrl).chart;
      const liveRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: liveActive });
      const expected = c.expectedStatuses?.[ctrlKey];
      assert.equal(liveRes.status, unlocked ? expected : 'UNRESOLVED', `${c.unitId} [${ctrlKey}] live AUTHORITY_V2 mismatch`);
      const closedRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: closedSupCtxOnly });
      assert.equal(closedRes.status, preTier1Unlocked ? expected : 'UNRESOLVED', `${c.unitId} [${ctrlKey}] closed pre-Tier-1 mismatch`);

      const pal = chart.palaces.find((p) => p.functionId === c.palace);
      assert.ok(pal, `${c.unitId} [${ctrlKey}] missing ${c.palace}`);
      if (ctrl.branchId !== undefined) assert.equal(pal.branchId, ctrl.branchId);
      if (ctrl.branchName !== undefined) assert.equal(pal.branchName, ctrl.branchName);

      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: simAll });
      assert.ok(expected, `${c.unitId} [${ctrlKey}] missing expectedStatus`);
      assert.equal(simRes.status, expected, `${c.unitId} [${ctrlKey}] expected ${expected}, got ${simRes.status} (${simRes.reasons?.join(',')})`);
    }
  }
  assert.equal(controls, pkg.verifiedEngineCastControlsCount);
  assert.equal(controls, 35);
});

test('DRIFT-05 is closed, MDC-SUP-ALL 16-subset simulation hits 99/94 (5/5 handoff trio), census holds 473/475, and SUP-EXT-BLOCKERS enforces all 6 quarantines', () => {
  // 1. DRIFT-05 & SUPBR digests
  for (const rel of [
    'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.primary-analysis.md',
    'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adversarial-review.md',
    'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adversarial-review.json',
    'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.primary-analysis.md',
    'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adversarial-review.md',
    'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adversarial-review.json',
    'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adversarial-review.json',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `missing ${rel}`);
  }
  const supbrDraft = readJson('docs/planning/adoption/pending/MDC-SUPBR/SUPBR.ai-delegated.draft.json');
  assert.equal(supbrDraft.status, 'DRAFT_PENDING_LEAD_SELECTION');
  assert.equal(supbrDraft.analyses.primary.sha256, sha256Lf(readLfText(supbrDraft.analyses.primary.path)));
  assert.equal(supbrDraft.analyses.adversarial.sha256, sha256Lf(readLfText(supbrDraft.analyses.adversarial.path)));

  // 2. source-ready-30 disposition & live census (99/94, 473/475)
  const disp = readJson('docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/source-ready-30-disposition.json');
  assert.equal(disp.newlyPrepared12InWave15.length, 12);
  const rem = disp.remainingBlocked18;
  assert.equal(rem.odSrcTb01TanBienRequired_11.length + rem.pre553MenhMultiVerseEssays_6.length + rem.temporalScopeD7_1.length, 18);
  assert.equal(disp.handoff5TripleUnlockedReconciliation.cells.length, 5);
  assert.equal(disp.wave15Result.totalPreparedCohorts, 99);
  assert.equal(disp.wave15Result.totalPreparedDistinctCells, 94);
  assert.equal(disp.wave15Result.totalSourceReadyPrepared, 81);

  const c14 = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  assert.equal(c14.preparedCohortsTotal, 99);
  assert.equal(c14.preparedCellsTotal, 94);
  assert.equal(c14.counts.PREPARED_COHORT, 94);
  assert.equal(c14.counts.SOURCE_RESEARCHED, 473);
  assert.equal(c14.noSourceCells, 475);
  assert.equal(c14.corpusExhaustedAtCurrentBaseline, true);

  // 3. MDC-SUP-ALL turnkey scope-002 & 16-subset simulation
  const scope002 = readJson('docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json');
  assert.equal(scope002.schema, 'b3.domain-authority-v2-scope-extension/1');
  assert.deepEqual(scope002.contracts.map((c) => c.contractId), ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1']);

  const sim = readJson('docs/planning/adoption/pending/MDC-SUP-ALL/unlock-simulation-wave15.json');
  assert.equal(sim.preparedInventorySummary.totalPreparedCohorts, 99);
  assert.equal(sim.preparedInventorySummary.totalDistinctCells, 94);
  assert.equal(sim.preparedInventorySummary.sourceReadyDistinctCells, 81);
  assert.equal(sim.subsets16.length, 16);
  assert.equal(sim.subsets16[8].gateUnlockedCohorts, 0);
  assert.equal(sim.subsets16[11].gateUnlockedCohorts, 87);
  assert.equal(sim.subsets16[15].gateUnlockedCohorts, 99);
  assert.equal(sim.subsets16[15].gateUnlockedDistinctCells, 94);
  assert.equal(sim.handoffAnti2Wave3TrioVerification.filter((x) => x.gateUnlockedUnderTrio).length, 5);

  // 4. SUP-EXT-BLOCKERS & #734 provenance/quarantine package
  const extSpec = readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json');
  assert.equal(extSpec.empiricalCeilingPreserved.sourceResearchedCells, 473);
  assert.equal(extSpec.empiricalCeilingPreserved.noSourceCells, 475);
  assert.deepEqual(extSpec.decisionPackages.map((d) => d.id), ['OD-SUPBR-EXT-01', 'OD-SUP-VERB-HAO-01', 'OD-SUP-THAN-01', 'OD-SUP-W1-LEADS-01']);
  assert.equal(extSpec.decisionPackages[0].totalAffectedCells, 26);
  assert.equal(extSpec.decisionPackages[1].totalBlockerCount, 18);
  assert.equal(extSpec.decisionPackages[2].totalAffectedCells, 11);
  assert.equal(extSpec.decisionPackages[3].auditedLeadsCount, 13);

  const audit = readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json');
  assert.equal(audit.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(audit.governance.editorialRelease, 'WITHHELD');
  assert.equal(audit.pr734NajW1Plates.acquisitionCount, 16);
  assert.equal(audit.strictEditionAndAuthorSeparation.tiepLam1581VsNajW1.nonIdentityConfirmed, true);
  assert.equal(audit.strictEditionAndAuthorSeparation.nguyenPhatLocVsNguyenManhBao.mustNeverMergeAuthors, true);
  assert.equal(audit.strictEditionAndAuthorSeparation.toyoBunkoVII_3_157.hasImage, false);
  assert.equal(audit.mandatoryIsolationGroups6.length, 6);
});
