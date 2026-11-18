import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import { activeDecisions, inspectAuthority, COMBINED_AUTHORITY_MODE } from '../src/knowledge/semantics/domainContracts/authority.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, closeDecisions } from '../src/knowledge/semantics/domainContracts/contracts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readLf = (rel) => readRaw(rel).replaceAll('\r\n', '\n');
const readJson = (rel) => JSON.parse(readLf(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(s.replaceAll('\r\n', '\n'), 'utf8').digest('hex');
const tokenOf = (unitId) => `v3u-${Buffer.from(unitId, 'utf8').toString('base64url')}`;
const unitIdOf = (candidateId) => Buffer.from(candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const FORBIDDEN_BRIGHTNESS_5 = new Set(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']);
const EDITORIAL_STRING_FIELDS = [
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
];

const BATCH_EXPECTATIONS = [
  {
    batchId: 'batch-k-supgrp-cohost-ready',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
    tier: 'TIER_3_BLOCKED_WITH_EVIDENCE_COHOST',
    candidateCount: 7,
    distinctCellCount: 7,
    unitIds: [
      'P2:thien_hu:menh:1',
      'P2:thien_hu:phu_mau:1',
      'P2:thien_khoc:menh:1',
      'P2:thien_khoc:phu_mau:1',
      'P2:van_khuc:huynh_de:1',
      'P2:van_khuc:phuc_duc:1',
      'P2:van_xuong:huynh_de:1',
    ],
  },
  {
    batchId: 'batch-l-supgrp-blocked-ext',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
    tier: 'TIER_3_BLOCKED_WITH_EVIDENCE_EXT',
    candidateCount: 6,
    distinctCellCount: 4,
    unitIds: [
      'P2:huu_bat:phu_the:1',
      'P2:huu_bat:tai_bach:1',
      'P2:huu_bat:tai_bach:2',
      'P2:ta_phu:phu_the:1',
      'P2:ta_phu:tai_bach:1',
      'P2:ta_phu:tai_bach:2',
    ],
  },
  {
    batchId: 'batch-m-v3-sibling-successors',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
    tier: 'TIER_4_V3_SIBLING_SUCCESSOR_REVIEW',
    candidateCount: 4,
    distinctCellCount: 2,
    unitIds: [
      'P2:dia_kiep:menh:1',
      'P2:loc_ton:dien_trach:2',
      'P2:loc_ton:dien_trach:3',
      'P2:loc_ton:dien_trach:4',
    ],
  },
];

// Cache normalizedChartCastOf by JSON.stringify(input) across all tests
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

// Cache source file texts by path
const fileTextCache = new Map();
function cachedLfText(rel) {
  let t = fileTextCache.get(rel);
  if (t === undefined) {
    t = readLf(rel);
    fileTextCache.set(rel, t);
  }
  return t;
}

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((n) => collectOps(n, out));
  return out;
}

// Load genuine live AUTHORITY_V2 capability once using the exact base pins in v3Runtime.js
const v3RuntimeSrc = readLf('backend/src/knowledge/v3Release/v3Runtime.js');
const v1PinMatch = /export const V3_DOMAIN_AUTHORITY_BASE='([0-9a-f]{40})';/.exec(v3RuntimeSrc);
const v2PinMatch = /export const V3_DOMAIN_AUTHORITY_V2_BASE='([0-9a-f]{40})';/.exec(v3RuntimeSrc);
assert.ok(v1PinMatch && v2PinMatch, 'Expected V3_DOMAIN_AUTHORITY_BASE and V3_DOMAIN_AUTHORITY_V2_BASE in v3Runtime.js');
const V1_BASE = v1PinMatch[1];
const V2_BASE = v2PinMatch[1];

const VERIFY_NOW = Date.parse('2026-11-18T00:00:00.000Z');
const v1Loaded = loadDomainContractAuthority(ROOT, VERIFY_NOW, {
  trustedBase: makeTrustedBase({ repoRoot: ROOT, revision: V1_BASE }),
});
const v2Loaded = loadDomainContractAuthorityV2(ROOT, VERIFY_NOW, {
  trustedBase: makeTrustedBaseV2({ repoRoot: ROOT, revision: V2_BASE }),
  v1Capability: v1Loaded.capability,
});
const liveCombinedCapability = combineDomainAuthority(v1Loaded.capability, v2Loaded.capability, { expectedRevisionV2: V2_BASE });
const liveAuthorityReport = inspectAuthority(liveCombinedCapability);
const liveActive = activeDecisions(liveCombinedCapability);

const LOADED_BATCHES = BATCH_EXPECTATIONS.map((exp) => {
  const raw = readRaw(exp.relPath);
  return { exp, raw, doc: JSON.parse(raw) };
});

test('Batches K–M satisfy unified schema b3.supporting-wave5-release-batch/1, LF formatting, WITHHELD/INERT gates, and 17-cohort / 13-cell disjoint inventory', () => {
  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3UnitIds = new Set(v3.candidates.map((c) => unitIdOf(c.candidateId)));

  const seenUnits = new Set();
  const seenCells = new Set();

  for (const { exp, raw, doc } of LOADED_BATCHES) {
    assert.equal(raw.includes('\r\n'), false, `${exp.batchId} must use LF-only line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${exp.batchId} must end with single trailing newline`);

    assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
    assert.equal(doc.batchId, exp.batchId);
    assert.equal(doc.tier, exp.tier);
    assert.equal(doc.status, 'PENDING_CONTRACT_ADOPTION_INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.candidateCount, exp.candidateCount);
    assert.equal(doc.distinctCellCount, exp.distinctCellCount);
    assert.equal(doc.candidates.length, exp.candidateCount);
    assert.deepEqual(
      doc.candidates.map((c) => c.unitId),
      exp.unitIds,
      `${exp.batchId} canonical unitId list mismatch`,
    );

    const batchCells = [...new Set(doc.candidates.map((c) => `${c.starId}:${c.palace}`))].sort();
    assert.equal(batchCells.length, exp.distinctCellCount);
    assert.deepEqual(doc.distinctCells, batchCells);

    const unionDecisionKeys = [...new Set(doc.candidates.flatMap((c) => c.requiredDecisionKeys))].sort();
    const unionContracts = [...new Set(unionDecisionKeys.map((k) => k.split('#')[0]))].sort();
    assert.deepEqual(doc.requiredDecisionKeys, unionDecisionKeys);
    assert.deepEqual(doc.requiredContracts, unionContracts);

    for (const c of doc.candidates) {
      assert.equal(seenUnits.has(c.unitId), false, `Duplicate unitId across K–M: ${c.unitId}`);
      seenUnits.add(c.unitId);
      seenCells.add(c.cell);
      assert.equal(v3UnitIds.has(c.unitId), false, `${c.unitId} must not be registered in v3-release.v1.json`);
    }
  }

  assert.equal(seenUnits.size, 17);
  assert.equal(seenCells.size, 13);
});

test('All 17 candidates in Batches K–M bind exact source/field SHA-256 digests, enforce 0 Han/code leaks, personalPredictionHits === [], and OD-H5 section notices', () => {
  let phuMauChecked = 0;

  for (const { doc } of LOADED_BATCHES) {
    for (const c of doc.candidates) {
      assert.equal(c.candidateToken, tokenOf(c.unitId));
      assert.equal(c.cell, `${c.starId}:${c.palace}`);
      assert.equal(c.publication, 'WITHHELD');
      assert.equal(c.registrationStatus, 'NOT_REGISTERED');
      assert.equal(c.registeredInV3Release, false);
      assert.equal(c.interpretationAllowed, false);
      assert.equal(c.releaseEligibility?.eligibleNow, false);
      assert.equal(c.releaseEligibility?.publication, 'WITHHELD');
      assert.equal(c.releaseEligibility?.registeredInV3Release, false);
      assert.equal(c.releaseEligibility?.interpretationAllowed, false);

      // Required candidate sections
      for (const reqKey of [
        'anchors',
        'sourceProvenance',
        'schoolAttribution',
        'editorial',
        'clausePolarity',
        'sentenceMap',
        'fieldSha256Map',
        'conditionsAndExceptions',
        'witnesses',
        'releaseEligibility',
      ]) {
        assert.ok(c[reqKey] && typeof c[reqKey] === 'object', `${c.unitId} missing ${reqKey}`);
      }

      // Origin file & source provenance SHA-256 verification
      assert.equal(sha256Lf(cachedLfText(c.originCohortFile)), c.originCohortFileSha256, `${c.unitId} originCohortFileSha256 mismatch`);
      const sp = c.sourceProvenance;
      const srcText = cachedLfText(sp.sourceFile);
      assert.equal(sha256Lf(srcText), sp.sourceFileSha256, `${c.unitId} sourceFileSha256 mismatch`);
      const srcLines = srcText.split('\n');
      assert.equal(srcLines[sp.lineNumber - 1], sp.lineText, `${c.unitId} lineText mismatch at ${sp.sourceFile}:${sp.lineNumber}`);
      assert.equal(sha256Lf(sp.lineText), sp.lineSha256, `${c.unitId} lineSha256 mismatch`);
      assert.equal(sha256Lf(sp.clause), sp.clauseSha256, `${c.unitId} clauseSha256 mismatch`);
      assert.ok(sp.lineText.includes(sp.clause), `${c.unitId} clause not contained in lineText`);
      assert.equal(sp.sourceAuthentication, 'UNRESOLVED');
      assert.equal(sp.rights, 'UNRESOLVED');
      for (const ex of sp.extraSourceLines ?? []) {
        const exLines = cachedLfText(ex.sourceFile).split('\n');
        assert.equal(exLines[ex.lineNumber - 1], ex.lineText, `${c.unitId} extra lineText mismatch`);
        assert.equal(sha256Lf(ex.lineText), ex.lineSha256, `${c.unitId} extra lineSha256 mismatch`);
      }

      // Anchors & brightness quarantine
      assert.equal(c.anchors.starId, c.starId);
      assert.equal(c.anchors.palace, c.palace);
      assert.equal(c.anchors.governsIsNeverOccupies, true);
      assert.equal(c.anchors.thanAnchorUsed, false);
      if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
        const ops = collectOps(c.conditionsAndExceptions.p2Unit.predicate);
        assert.equal(ops.includes('brightness'), false, `${c.unitId} must not invoke brightness op`);
        assert.equal(c.requiredDecisionKeys.includes(DK.SUP_BR), false, `${c.unitId} must not require SUP-BR`);
      }

      // 8 editorial fields + personalPredictionHits === [] + SHA-256 map
      assert.ok(Array.isArray(c.editorial.paragraphs) && c.editorial.paragraphs.length > 0);
      for (const [idx, p] of c.editorial.paragraphs.entries()) {
        assert.ok(p.trim().length > 0, `${c.unitId} empty paragraph[${idx}]`);
        assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraph[${idx}] contains Han`);
        assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraph[${idx}] contains internal code`);
        assert.deepEqual(personalPredictionHits(p), [], `${c.unitId} paragraph[${idx}] personalPredictionHits`);
      }
      assert.deepEqual(personalPredictionHits(c.editorial.paragraphs.join(' ')), [], `${c.unitId} joined paragraphs personalPredictionHits`);
      assert.equal(c.fieldSha256Map.paragraphs, sha256Lf(c.editorial.paragraphs.join('\n')));

      for (const field of EDITORIAL_STRING_FIELDS) {
        const val = c.editorial[field];
        assert.equal(typeof val, 'string', `${c.unitId} missing editorial.${field}`);
        assert.ok(val.trim().length > 0, `${c.unitId} empty editorial.${field}`);
        assert.equal(HAN_RE.test(val), false, `${c.unitId}.${field} contains Han`);
        assert.equal(INTERNAL_CODE_RE.test(val), false, `${c.unitId}.${field} contains internal code`);
        assert.deepEqual(personalPredictionHits(val), [], `${c.unitId}.${field} personalPredictionHits`);
        assert.match(c.fieldSha256Map[field], HEX64_RE);
        assert.equal(c.fieldSha256Map[field], sha256Lf(val), `${c.unitId} fieldSha256Map.${field} mismatch`);
      }

      // OD-H5 section notices & J2:604 notice checks
      assert.equal(
        sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }),
        null,
        `${c.unitId} failed sectionNoticeProblem`,
      );
      if (c.palace === 'phu_mau') phuMauChecked += 1;
      assert.equal(
        j2_604NoticeProblem({
          starId: c.candidateToken,
          contentDigest: 'none',
          publicContent: { palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi },
        }),
        null,
        `${c.unitId} failed j2_604NoticeProblem`,
      );

      // Sentence map digests
      assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0);
      for (const s of c.sentenceMap) {
        assert.equal(sha256Lf(s.vi), s.viSha256, `${c.unitId} sentence[${s.sentenceIndex}] viSha256 mismatch`);
      }
    }
  }
  assert.equal(phuMauChecked, 2, 'Expected both thien_khoc:phu_mau:1 and thien_hu:phu_mau:1 verified under OD-H5');
});

test('All 83 witness controls across Batches K–M fail closed UNRESOLVED under live AUTHORITY_V2 and match expected simulation statuses', () => {
  assert.equal(liveAuthorityReport?.mode, COMBINED_AUTHORITY_MODE);
  assert.equal(liveAuthorityReport?.adopted, true);
  assert.equal(liveAuthorityReport?.simulated, false);
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), false, `${k} must stay INERT in live AUTHORITY_V2`);
  }

  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  let totalControls = 0;

  for (const { exp, doc } of LOADED_BATCHES) {
    let batchControls = 0;
    for (const c of doc.candidates) {
      const p2Unit = c.conditionsAndExceptions.p2Unit;
      const minSet = closeDecisions(c.effectiveMinimalDecisionKeys);
      assert.deepEqual([...minSet].sort(), c.effectiveMinimalDecisionKeys);

      let sawMatch = false;
      let sawNoMatch = false;

      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.controls)) {
        totalControls += 1;
        batchControls += 1;
        const chart = castCached(ctrl.input);
        const pal = chart.palaces.find((p) => p.functionId === c.palace);
        assert.ok(pal, `${c.unitId} [${ctrlKey}] missing palace ${c.palace}`);
        assert.equal(pal.branchId, ctrl.branchId);
        assert.equal(pal.branchName, ctrl.branchName);
        assert.deepEqual(pal.stars.map((s) => s.starId), ctrl.palaceStars);
        assert.equal(pal.stars.some((s) => s.starId === c.starId), ctrl.hostPresent);

        // Live AUTHORITY_V2 must fail closed UNRESOLVED
        const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: liveActive });
        assert.equal(liveRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must fail closed under live AUTHORITY_V2`);

        // Missing any single required decision key must also fail closed UNRESOLVED
        for (const reqKey of c.requiredDecisionKeys) {
          const incomplete = new Set([...simAll].filter((k) => k !== reqKey));
          const incRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: closeDecisions(incomplete) });
          assert.equal(incRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must stay UNRESOLVED without ${reqKey}`);
        }

        // Simulation under minimal closed subset and full MDC-SUP* set
        const minRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: minSet });
        const allRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: simAll });
        const expected = c.witnesses.expectedStatuses[ctrlKey];
        assert.equal(minRes.status, expected, `${c.unitId} [${ctrlKey}] minSet expected ${expected}, got ${minRes.status}`);
        assert.equal(allRes.status, expected, `${c.unitId} [${ctrlKey}] simAll expected ${expected}, got ${allRes.status}`);
        if (allRes.status === 'MATCH') sawMatch = true;
        if (allRes.status === 'NO_MATCH') sawNoMatch = true;
      }

      if (exp.batchId === 'batch-k-supgrp-cohost-ready') {
        assert.equal(sawMatch, true, `${c.unitId} in Batch K must have a positive MATCH witness`);
        assert.equal(sawNoMatch, true, `${c.unitId} in Batch K must have a negative NO_MATCH witness`);
      }
      if (exp.batchId === 'batch-l-supgrp-blocked-ext' || c.unitId === 'P2:dia_kiep:menh:1') {
        assert.equal(sawMatch, false, `${c.unitId} must stay fail-closed with 0 MATCH witnesses until extended operands are adjudicated`);
        assert.equal(sawNoMatch, true, `${c.unitId} must still verify deterministic NO_MATCH when host/pair is absent`);
      }
    }
    assert.equal(batchControls, doc.verifiedWitnessControlCount);
  }

  assert.equal(totalControls, 83);
});

test('Batch M enforces exact v3SiblingOverlap, LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES mutual exclusion, and P2:dia_kiep:menh:1 siblingBoundaryNote', () => {
  const batchM = LOADED_BATCHES.find((b) => b.exp.batchId === 'batch-m-v3-sibling-successors').doc;
  const v3Text = cachedLfText('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3 = JSON.parse(v3Text);
  const v3ByUnit = new Map(v3.candidates.map((c) => [unitIdOf(c.candidateId), c]));

  const v3Dk2 = v3ByUnit.get('P2:dia_kiep:menh:2');
  const v3Lt1 = v3ByUnit.get('P2:loc_ton:dien_trach:1');
  assert.equal(v3Dk2?.publication, 'released');
  assert.equal(v3Dk2?.contentDigest, '82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166');
  assert.equal(v3Lt1?.publication, 'withheld');

  assert.equal(batchM.v3SiblingOverlap.v3ArtifactSha256, sha256Lf(v3Text));
  assert.equal(batchM.v3SiblingOverlap.overlaps.length, 2);

  // 1. P2:dia_kiep:menh:1 boundary against released female P2:dia_kiep:menh:2 (J2:500)
  const dk1 = batchM.candidates.find((c) => c.unitId === 'P2:dia_kiep:menh:1');
  assert.ok(dk1);
  assert.equal(dk1.v3SiblingOverlap.v3SiblingUnitId, 'P2:dia_kiep:menh:2');
  assert.equal(dk1.v3SiblingOverlap.v3CandidateId, v3Dk2.candidateId);
  assert.equal(dk1.v3SiblingOverlap.v3Publication, 'released');
  assert.equal(dk1.v3SiblingOverlap.v3ContentDigest, v3Dk2.contentDigest);
  assert.equal(dk1.v3SiblingOverlap.v3SourceLine, 'J2:500');
  assert.match(dk1.siblingBoundaryNote, /P2:dia_kiep:menh:2/);
  assert.match(dk1.siblingBoundaryNote, /J2:500/);
  assert.match(dk1.siblingBoundaryNote, /MDC-SUPSET\/1/);
  assert.match(dk1.siblingBoundaryNote, /ESSAY_BEFORE_J2_553_SCOPE/);
  assert.match(dk1.siblingBoundaryNote, /TAIL_VERB_HUU/);

  // 2. P2:loc_ton:dien_trach:2,:3,:4 mutual exclusion & supersedence of withheld P2:loc_ton:dien_trach:1
  const ltUnits = ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4'].map((id) =>
    batchM.candidates.find((c) => c.unitId === id),
  );
  for (const u of ltUnits) {
    assert.ok(u);
    assert.equal(u.supersedes, 'P2:loc_ton:dien_trach:1');
    assert.equal(u.mutualExclusionGroup, 'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES');
    assert.equal(u.conflictResolutionRule, 'ANTI1_MUST_SELECT_AT_MOST_ONE_REGIME_AND_SUPERSEDE_P2_LOC_TON_DIEN_TRACH_1');
    assert.equal(u.v3SiblingOverlap.v3SiblingUnitId, 'P2:loc_ton:dien_trach:1');
    assert.equal(u.v3SiblingOverlap.v3CandidateId, v3Lt1.candidateId);
    assert.equal(u.v3SiblingOverlap.v3Publication, 'withheld');
  }

  // Prove co-match overlap between :2 and :4 on positive witness of :4 under simulated MDC-SUPCTX/1 + MDC-SUPSET/1
  const simAll = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  const coMatchChart = castCached(ltUnits[2].witnesses.controls.positive.input);
  const [res2, res3, res4] = ltUnits.map((u) =>
    evaluateSupportingPendingUnit({ p2Unit: u.conditionsAndExceptions.p2Unit, chart: coMatchChart, active: simAll }).status,
  );
  assert.deepEqual([res2, res3, res4], ['MATCH', 'NO_MATCH', 'MATCH']);
});
