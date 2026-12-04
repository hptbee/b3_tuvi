import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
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

const PRIOR_COHORT_FILES = [
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
];

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((n) => collectOps(n, out));
  return out;
}

test('Wave 14 38 cohorts are NOT_REGISTERED, bind exact J2/W1 hashes, clean across 8 editorial fields + OD-H5, and free of duplicate unitIds', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json');
  assert.equal(pkg.schema, 'b3.supporting-wave14-prepared-cohorts/1');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.count, 38);
  assert.equal(pkg.cohorts.length, 38);
  assert.deepEqual(pkg.batchBreakdown, { s4SupGrpJoint: 8, s5BatchA: 15, s6BatchB: 15 });

  const deferredIds = pkg.deferredUnits.map((d) => d.unitId);
  assert.deepEqual(deferredIds, ['P2:van_khuc:menh:1', 'P2:loc_ton:menh:1']);

  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3UnitIds = new Set(v3.candidates.map((c) => Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8')));
  const priorIds = new Set();
  for (const rel of PRIOR_COHORT_FILES) {
    const d = readJson(rel);
    for (const row of d.cohorts ?? []) priorIds.add(row.unitId);
  }
  assert.equal(priorIds.size, 49);

  const j2Lines = readLfText('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');
  const w1Text = readLfText('docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt');
  const w1Lines = w1Text.split('\n');
  const w1FileSha = sha256Lf(w1Text);

  const seenIds = new Set();
  for (const c of pkg.cohorts) {
    assert.equal(seenIds.has(c.unitId), false, `duplicate Wave 14 unitId ${c.unitId}`);
    seenIds.add(c.unitId);
    assert.equal(v3UnitIds.has(c.unitId), false, `unitId already in v3-release: ${c.unitId}`);
    assert.equal(priorIds.has(c.unitId), false, `unitId already in prior prepared bundles: ${c.unitId}`);

    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.ok(Array.isArray(c.p2Unit?.requiredDecisions) && c.p2Unit.requiredDecisions.length > 0, `${c.unitId} missing requiredDecisions`);
    assert.deepEqual([...c.requiredContracts].sort(), [...c.p2Unit.requiredDecisions].sort(), `${c.unitId} requiredContracts mismatch`);
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);

    if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
      const ops = collectOps(c.p2Unit.predicate);
      assert.equal(ops.includes('brightness'), false, `${c.unitId} must never invoke brightness op`);
      assert.equal(c.p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${c.unitId} must never require SUP-BR`);
    }

    if (c.j2Line) {
      assert.equal(c.j2LineSha256, sha256Lf(j2Lines[c.j2Line - 1]), `${c.unitId} j2LineSha256 mismatch`);
    } else if (c.source === 'W1_NAJ' || c.source === 'NAJ_W1') {
      assert.equal(c.w1FileSha256, w1FileSha, `${c.unitId} w1FileSha256 mismatch`);
      const ln = c.w1Line ?? c.w1LineNumber;
      assert.equal(c.w1LineSha256, sha256Lf(w1Lines[ln - 1]), `${c.unitId} w1LineSha256 mismatch`);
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
    if (c.palace === 'phu_mau' || c.palace === 'tu_tuc') {
      assert.equal(sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }), null, `${c.unitId} OD-H5 notice failed`);
    }
  }

  for (const disclosedId of ['P2:loc_ton:tat_ach:1', 'P2:hoa_tinh:tu_tuc:1']) {
    const unit = pkg.cohorts.find((c) => c.unitId === disclosedId);
    assert.ok(unit?.selfExclusionDisclosure?.disclosedVi, `${disclosedId} missing selfExclusionDisclosure`);
  }
});

test('All 178 Wave 14 ENGINE_CAST controls evaluate accurately under live AUTHORITY_V2, fail closed without Tier-1 keys, and match expected simulated statuses', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json');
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
      const expected = c.expectedStatuses?.[ctrlKey] ?? ctrl.expectedStatus ?? ctrl.expectedSimStatus;
      assert.equal(liveRes.status, unlocked ? expected : 'UNRESOLVED', `${c.unitId} [${ctrlKey}] live AUTHORITY_V2 mismatch`);
      const closedRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: closedSupCtxOnly });
      assert.equal(closedRes.status, preTier1Unlocked ? expected : 'UNRESOLVED', `${c.unitId} [${ctrlKey}] closed pre-Tier-1 mismatch`);

      const pal = chart.palaces.find((p) => p.functionId === c.palace);
      assert.ok(pal, `${c.unitId} [${ctrlKey}] missing ${c.palace}`);
      if (ctrl.branchId !== undefined) assert.equal(pal.branchId, ctrl.branchId, `${c.unitId} [${ctrlKey}] branchId`);
      if (ctrl.branchName !== undefined) assert.equal(pal.branchName, ctrl.branchName, `${c.unitId} [${ctrlKey}] branchName`);
      if (ctrl.hostPresent !== undefined) {
        const stars = new Set(pal.stars.map((s) => s.starId));
        assert.equal(stars.has(c.starId), ctrl.hostPresent, `${c.unitId} [${ctrlKey}] hostPresent`);
      }

      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: simAll });
      assert.ok(expected, `${c.unitId} [${ctrlKey}] missing expected status`);
      assert.equal(simRes.status, expected, `${c.unitId} [${ctrlKey}] expected ${expected}, got ${simRes.status} (${simRes.reasons?.join(',')})`);
    }
  }
  assert.equal(controls, pkg.verifiedEngineCastControlsCount);
  assert.equal(controls, 178);
});
