import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { EDITORIAL_FIELDS, exact, rightsWordingIn, tokenOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { j2_604NoticeProblem, sectionNoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));
const sha256Lf = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
const FORBIDDEN_BRIGHTNESS_5 = new Set(['hoa_tinh', 'linh_tinh', 'ta_phu', 'huu_bat', 'van_xuong']);

const BATCH_SPECS = Object.freeze([
  Object.freeze({
    batchId: 'batch-a-supctx-ready-1',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
    expectedContracts: ['MDC-SUPCTX/1'],
    expectedUnits: [
      'P2:da_la:quan_loc:1',
      'P2:huu_bat:huynh_de:1',
      'P2:huu_bat:phu_mau:1',
      'P2:huu_bat:phuc_duc:1',
      'P2:huu_bat:tat_ach:1',
      'P2:huu_bat:thien_di:1',
      'P2:huu_bat:tu_tuc:1',
      'P2:loc_ton:phu_mau:1',
      'P2:loc_ton:phuc_duc:1',
    ],
  }),
  Object.freeze({
    batchId: 'batch-b-supctx-ready-2',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
    expectedContracts: ['MDC-SUPCTX/1'],
    expectedUnits: [
      'P2:loc_ton:thien_di:1',
      'P2:ta_phu:dien_trach:1',
      'P2:ta_phu:huynh_de:1',
      'P2:ta_phu:phu_mau:1',
      'P2:ta_phu:tat_ach:1',
      'P2:ta_phu:thien_di:1',
      'P2:van_khuc:thien_di:1',
      'P2:van_xuong:tat_ach:1',
      'P2:van_xuong:thien_di:1',
    ],
  }),
  Object.freeze({
    batchId: 'batch-c-supbr-ready',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json',
    expectedContracts: ['MDC-SUPBR/1', 'MDC-SUPCTX/1'],
    expectedUnits: [
      'P2:da_la:menh:1',
      'P2:da_la:tai_bach:1',
      'P2:kinh_duong:dien_trach:1',
      'P2:kinh_duong:no_boc:1',
      'P2:kinh_duong:quan_loc:1',
      'P2:kinh_duong:tai_bach:1',
      'P2:van_khuc:no_boc:1',
      'P2:van_khuc:phu_mau:1',
    ],
  }),
  Object.freeze({
    batchId: 'batch-d-supset-ready-1',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json',
    expectedContracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1'],
    expectedUnits: [
      'P2:da_la:dien_trach:1',
      'P2:hoa_tinh:dien_trach:1',
      'P2:hoa_tinh:phu_mau:1',
      'P2:hoa_tinh:thien_di:1',
      'P2:kinh_duong:tat_ach:1',
      'P2:linh_tinh:phuc_duc:1',
      'P2:loc_ton:quan_loc:1',
      'P2:loc_ton:tat_ach:1',
    ],
  }),
  Object.freeze({
    batchId: 'batch-e-supset-and-trio-ready',
    relPath: 'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json',
    expectedContracts: ['MDC-SUPBR/1', 'MDC-SUPCTX/1', 'MDC-SUPSET/1'],
    expectedUnits: [
      'P2:da_la:no_boc:1',
      'P2:da_la:phuc_duc:1',
      'P2:da_la:thien_di:1',
      'P2:kinh_duong:thien_di:1',
      'P2:loc_ton:tu_tuc:1',
      'P2:thien_ma:phu_the:1',
      'P2:thien_ma:phu_the:2',
      'P2:van_xuong:dien_trach:1',
    ],
  }),
]);

const chartCache = new Map();
function cachedChartOf(input) {
  const key = canonicalJson(input);
  let chart = chartCache.get(key);
  if (!chart) {
    chart = normalizedChartCastOf(input).chart;
    chartCache.set(key, chart);
  }
  return chart;
}

const sourceFileCache = new Map();
function getSourceInfo(relPath) {
  let info = sourceFileCache.get(relPath);
  if (!info) {
    const lfText = readRaw(relPath).replaceAll('\r\n', '\n');
    info = {
      lfText,
      lines: lfText.split('\n'),
      fileLfSha256: sha256Lf(lfText),
    };
    sourceFileCache.set(relPath, info);
  }
  return info;
}

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((child) => collectOps(child, out));
  return out;
}

test('Wave 5 Tier-1 Batches A–E (42 cohorts / 41 SOURCE_READY cells) satisfy unified schema, LF provenance digests, 8-field editorial gates, and zero V3 overlap', () => {
  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3Tokens = new Set((v3.candidates ?? []).map((c) => c.candidateId));
  const v3Cells = new Set(
    (v3.candidates ?? []).map((c) => {
      const uid = Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
      const parts = uid.split(':');
      return `${parts[1]}:${parts[2]}`;
    }),
  );

  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  assert.equal(census.counts.SOURCE_RESEARCHED, 473);
  assert.equal(census.noSourceCells, 475);
  const censusByCell = new Map((census.cells ?? []).map((c) => [c.cell, c]));

  const seenUnits = new Set();
  const seenCells = new Set();
  let totalCandidates = 0;

  for (const spec of BATCH_SPECS) {
    const raw = readRaw(spec.relPath);
    assert.equal(raw.includes('\r\n'), false, `${spec.relPath} must use LF line endings`);
    assert.equal(raw.endsWith('\n') && !raw.endsWith('\n\n'), true, `${spec.relPath} must end with a single newline`);

    const batch = JSON.parse(raw);
    assert.equal(
      exact(batch, [
        'schema',
        'batchId',
        'tier',
        'status',
        'publication',
        'registeredInV3Release',
        'interpretationAllowed',
        'requiredContracts',
        'requiredDecisionKeys',
        'candidateCount',
        'distinctCellCount',
        'candidates',
      ]),
      true,
      `${spec.batchId} top-level keys mismatch`,
    );
    assert.equal(batch.schema, 'b3.supporting-wave5-release-batch/1');
    assert.equal(batch.batchId, spec.batchId);
    assert.equal(batch.tier, 'TIER_1_IMMEDIATE_POST_ADOPTION');
    assert.equal(batch.status, 'PENDING_CONTRACT_ADOPTION_INERT');
    assert.equal(batch.publication, 'WITHHELD');
    assert.equal(batch.registeredInV3Release, false);
    assert.equal(batch.interpretationAllowed, false);
    assert.deepEqual(batch.requiredContracts, spec.expectedContracts);
    assert.equal(batch.candidateCount, spec.expectedUnits.length);
    assert.equal(batch.candidates.length, spec.expectedUnits.length);

    const unitIds = batch.candidates.map((c) => c.unitId);
    assert.deepEqual(unitIds, spec.expectedUnits, `${spec.batchId} candidates must match sorted assignment`);

    const batchCells = new Set(batch.candidates.map((c) => c.cell));
    assert.equal(batch.distinctCellCount, batchCells.size);

    const unionDks = [...new Set(batch.candidates.flatMap((c) => c.releaseEligibility.requiredDecisions))].sort();
    assert.deepEqual(batch.requiredDecisionKeys, unionDks);
    assert.deepEqual(batch.requiredContracts, [...new Set(unionDks.map((dk) => dk.split('#')[0]))].sort());

    for (const c of batch.candidates) {
      totalCandidates += 1;
      assert.equal(seenUnits.has(c.unitId), false, `duplicate unitId ${c.unitId}`);
      seenUnits.add(c.unitId);
      seenCells.add(c.cell);

      assert.equal(
        exact(c, [
          'unitId',
          'starId',
          'palace',
          'cell',
          'originCohortFile',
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
        ]),
        true,
        `${c.unitId} candidate keys mismatch`,
      );
      assert.equal(c.cell, `${c.starId}:${c.palace}`);
      assert.equal(fs.existsSync(path.join(ROOT, c.originCohortFile)), true, `${c.unitId} missing originCohortFile`);

      // Zero V3 overlap and verified SOURCE_READY in census
      assert.equal(v3Tokens.has(tokenOf(c.unitId)), false, `${c.unitId} already registered in v3-release`);
      assert.equal(v3Cells.has(c.cell), false, `${c.cell} overlaps registered V3 cell`);
      const cenCell = censusByCell.get(c.cell);
      assert.equal(cenCell?.wave3Status, 'SOURCE_READY', `${c.cell} must be SOURCE_READY`);
      assert.equal(cenCell?.flags?.SOURCE_READY, true, `${c.cell} flags.SOURCE_READY must be true`);

      // Anchors
      assert.deepEqual(c.anchors, {
        hostStarId: c.starId,
        functionPalaceId: c.palace,
        cohostStarIds: [],
        cohostMode: 'NAMED_IN_CONDITION',
      });

      // Source provenance & exact LF SHA-256 against disk
      const sp = c.sourceProvenance;
      assert.equal(
        exact(sp, [
          'sourceKind',
          'sourceId',
          'editionId',
          'path',
          'line',
          'endLine',
          'clause',
          'lfSpanSha256',
          'fileLfSha256',
          'sourceAuthentication',
          'rights',
          'primaryWitnessNote',
        ]),
        true,
        `${c.unitId} sourceProvenance keys mismatch`,
      );
      assert.equal(sp.sourceAuthentication, 'UNRESOLVED');
      assert.equal(sp.rights, 'UNRESOLVED');
      const srcInfo = getSourceInfo(sp.path);
      assert.equal(sp.fileLfSha256, srcInfo.fileLfSha256, `${c.unitId} fileLfSha256 mismatch`);
      const spanText = srcInfo.lines.slice(sp.line - 1, sp.endLine).join('\n');
      assert.equal(sp.lfSpanSha256, sha256Lf(spanText), `${c.unitId} lfSpanSha256 mismatch`);
      assert.equal(spanText.includes(sp.clause), true, `${c.unitId} span must contain clause`);

      // School attribution
      assert.deepEqual(c.schoolAttribution, {
        profileId: 'toan-thu-juan2-host',
        schoolLabelVi: 'Tử Vi Đẩu Số Toàn Thư (quyển 2)',
        isolationRule: 'DO_NOT_MIX_WITH_VN_TAM_HOP_DEFAULT_OR_UNADOPTED_EXT_TABLES',
      });

      // Editorial 8 fields, Han/internal-code/personalPrediction/rights/OD-H5/J2:604 checks
      assert.equal(validEditorial(c.editorial), true, `${c.unitId} failed validEditorial`);
      assert.equal(rightsWordingIn(c.editorial), false, `${c.unitId} failed rightsWordingIn`);
      for (const p of c.editorial.paragraphs) {
        assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraph has Han`);
        assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraph has internal code`);
        assert.deepEqual(personalPredictionHits(p), [], `${c.unitId} paragraph has personalPredictionHits`);
      }
      for (const f of EDITORIAL_FIELDS.filter((k) => k !== 'paragraphs')) {
        const val = c.editorial[f];
        assert.equal(HAN_RE.test(val), false, `${c.unitId}.${f} has Han`);
        assert.equal(INTERNAL_CODE_RE.test(val), false, `${c.unitId}.${f} has internal code`);
        assert.deepEqual(personalPredictionHits(val), [], `${c.unitId}.${f} has personalPredictionHits`);
      }
      assert.equal(
        sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }),
        null,
        `${c.unitId} failed sectionNoticeProblem`,
      );
      assert.equal(
        j2_604NoticeProblem({
          starId: c.unitId,
          contentDigest: 'none',
          publicContent: { palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi },
        }),
        null,
        `${c.unitId} failed j2_604NoticeProblem`,
      );

      // Clause polarity
      assert.equal(exact(c.clausePolarity, ['overallValence', 'positiveClausesVi', 'adverseClausesVi']), true);
      assert.equal(['FAVOURABLE', 'UNFAVOURABLE', 'MIXED'].includes(c.clausePolarity.overallValence), true);
      assert.ok(
        c.clausePolarity.positiveClausesVi.length + c.clausePolarity.adverseClausesVi.length > 0,
        `${c.unitId} empty clausePolarity`,
      );
      for (const cl of [...c.clausePolarity.positiveClausesVi, ...c.clausePolarity.adverseClausesVi]) {
        assert.equal(HAN_RE.test(cl), false, `${c.unitId} clausePolarity has Han`);
        assert.equal(INTERNAL_CODE_RE.test(cl), false, `${c.unitId} clausePolarity has internal code`);
        assert.deepEqual(personalPredictionHits(cl), [], `${c.unitId} clausePolarity has personalPredictionHits`);
      }

      // Sentence map & fieldSha256Map
      assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);
      assert.equal(exact(c.fieldSha256Map, EDITORIAL_FIELDS), true, `${c.unitId} fieldSha256Map keys mismatch`);
      assert.equal(c.fieldSha256Map.paragraphs, sha256Hex(canonicalJson(c.editorial.paragraphs)));
      for (const f of EDITORIAL_FIELDS.filter((k) => k !== 'paragraphs')) {
        assert.equal(c.fieldSha256Map[f], sha256Hex(c.editorial[f]), `${c.unitId} fieldSha256Map.${f} mismatch`);
      }

      // Conditions & exceptions
      const ce = c.conditionsAndExceptions;
      assert.equal(
        exact(ce, ['p2Unit', 'coStarAndPalaceConditions', 'exceptions', 'unresolvedBranches', 'selfExclusionDisclosure']),
        true,
        `${c.unitId} conditionsAndExceptions keys mismatch`,
      );
      assert.deepEqual(ce.unresolvedBranches, []);
      assert.equal(ce.p2Unit.unitId, c.unitId);
      assert.equal(ce.p2Unit.starId, c.starId);
      assert.equal(ce.p2Unit.palace, c.palace);
      const ops = collectOps(ce.p2Unit.predicate);
      assert.equal(ops.includes('unresolved'), false, `${c.unitId} must have zero unresolved predicate leaves`);
      if (FORBIDDEN_BRIGHTNESS_5.has(c.starId)) {
        assert.equal(ops.includes('brightness'), false, `${c.unitId} must never invoke brightness op`);
        assert.equal(ce.p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${c.unitId} must never require SUP-BR`);
      }
      assert.ok(ce.selfExclusionDisclosure?.disclosedVi, `${c.unitId} missing selfExclusionDisclosure.disclosedVi`);
      assert.equal(HAN_RE.test(ce.selfExclusionDisclosure.disclosedVi), false);
      assert.equal(INTERNAL_CODE_RE.test(ce.selfExclusionDisclosure.disclosedVi), false);

      // Release eligibility & deterministic candidate digest
      const re = c.releaseEligibility;
      assert.equal(
        exact(re, [
          'censusClassification',
          'requiredDecisions',
          'hasUnresolvedLeaf',
          'extraBlockerIds',
          'v3SiblingOverlap',
          'batchSiblingNote',
          'candidateDigestSha256',
          'readyForAnti1EditorialReviewAfterAdoption',
        ]),
        true,
        `${c.unitId} releaseEligibility keys mismatch`,
      );
      assert.equal(re.censusClassification, 'SOURCE_READY');
      assert.deepEqual(re.requiredDecisions, ce.p2Unit.requiredDecisions);
      assert.equal(re.hasUnresolvedLeaf, false);
      assert.deepEqual(re.extraBlockerIds, []);
      assert.deepEqual(re.v3SiblingOverlap, []);
      assert.equal(typeof re.batchSiblingNote === 'string' && re.batchSiblingNote.length > 0, true);
      assert.equal(re.readyForAnti1EditorialReviewAfterAdoption, true);

      const expectedDigest = sha256Hex(
        canonicalJson({
          unitId: c.unitId,
          starId: c.starId,
          palace: c.palace,
          cell: c.cell,
          originCohortFile: c.originCohortFile,
          anchors: c.anchors,
          sourceProvenance: c.sourceProvenance,
          schoolAttribution: c.schoolAttribution,
          editorial: c.editorial,
          clausePolarity: c.clausePolarity,
          sentenceMap: c.sentenceMap,
          fieldSha256Map: c.fieldSha256Map,
          conditionsAndExceptions: c.conditionsAndExceptions,
          witnesses: c.witnesses,
          releaseEligibilityCore: {
            censusClassification: re.censusClassification,
            requiredDecisions: re.requiredDecisions,
            hasUnresolvedLeaf: re.hasUnresolvedLeaf,
            extraBlockerIds: re.extraBlockerIds,
            v3SiblingOverlap: re.v3SiblingOverlap,
            batchSiblingNote: re.batchSiblingNote,
            readyForAnti1EditorialReviewAfterAdoption: re.readyForAnti1EditorialReviewAfterAdoption,
          },
        }),
      );
      assert.equal(re.candidateDigestSha256, expectedDigest, `${c.unitId} candidateDigestSha256 mismatch`);
    }
  }

  assert.equal(totalCandidates, 42);
  assert.equal(seenUnits.size, 42);
  assert.equal(seenCells.size, 41);
});

test('All 42 Tier-1 candidates reflect live AUTHORITY_V2 (MDC-SUPCTX/1 S1-S3 + Tier-1 active, SUP-XIANGSHENG UNRESOLVED) and verify witnesses under requiredDecisions', () => {
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  const expectedActiveSup = new Set([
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
    assert.equal(liveActive.has(k), expectedActiveSup.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }

  let totalControls = 0;
  for (const spec of BATCH_SPECS) {
    const batch = readJson(spec.relPath);
    for (const c of batch.candidates) {
      const w = c.witnesses;
      assert.equal(
        exact(w, ['engineCastControls', 'expectedStatusesUnderRequiredDecisions', 'liveAuthorityStatus']),
        true,
        `${c.unitId} witnesses keys mismatch`,
      );
      assert.equal(w.liveAuthorityStatus, 'UNRESOLVED');

      const p2Unit = c.conditionsAndExceptions.p2Unit;
      const reqActive = new Set(p2Unit.requiredDecisions);
      const ctrlEntries = Object.entries(w.engineCastControls);
      assert.ok(ctrlEntries.length >= 2, `${c.unitId} must have at least 2 ENGINE_CAST witnesses`);
      assert.deepEqual(
        Object.keys(w.expectedStatusesUnderRequiredDecisions),
        Object.keys(w.engineCastControls),
        `${c.unitId} expectedStatusesUnderRequiredDecisions keys mismatch`,
      );

      let matchKey = null;
      let hasNegative = false;

      for (const [ctrlKey, ctrl] of ctrlEntries) {
        totalControls += 1;
        assert.ok(ctrl?.input, `${c.unitId} [${ctrlKey}] missing input`);
        const chart = cachedChartOf(ctrl.input);
        const pal = chart.palaces.find((p) => p.functionId === c.palace);
        assert.ok(pal, `${c.unitId} [${ctrlKey}] missing palace ${c.palace}`);
        if (ctrl.branchId !== undefined) assert.equal(pal.branchId, ctrl.branchId, `${c.unitId} [${ctrlKey}] branchId`);
        if (ctrl.branchName !== undefined) assert.equal(pal.branchName, ctrl.branchName, `${c.unitId} [${ctrlKey}] branchName`);
        if (ctrl.hostPresent !== undefined) {
          const stars = new Set((pal.stars ?? []).map((s) => s.starId));
          assert.equal(stars.has(c.starId), ctrl.hostPresent, `${c.unitId} [${ctrlKey}] hostPresent`);
        }

        const unlocked = p2Unit.requiredDecisions.every((d) => liveActive.has(d));
        const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: liveActive });
        const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: reqActive });
        const expected = w.expectedStatusesUnderRequiredDecisions[ctrlKey];
        assert.equal(liveRes.status, unlocked ? expected : 'UNRESOLVED', `${c.unitId} [${ctrlKey}] live AUTHORITY_V2 status mismatch`);
        assert.equal(simRes.status, expected, `${c.unitId} [${ctrlKey}] expected ${expected}, got ${simRes.status}`);

        if (simRes.status === 'MATCH' && !matchKey) matchKey = ctrlKey;
        if (simRes.status === 'NO_MATCH' || simRes.status === 'EXCLUDED') hasNegative = true;
      }

      assert.ok(matchKey, `${c.unitId} missing positive MATCH witness`);
      assert.equal(hasNegative, true, `${c.unitId} missing negative (NO_MATCH/EXCLUDED) witness`);

      // Partial-gate fail-closed check: dropping any single required decision key must force positive witness back to UNRESOLVED
      const posChart = cachedChartOf(w.engineCastControls[matchKey].input);
      for (const droppedKey of p2Unit.requiredDecisions) {
        const partial = new Set(p2Unit.requiredDecisions.filter((k) => k !== droppedKey));
        const partialRes = evaluateSupportingPendingUnit({ p2Unit, chart: posChart, active: partial });
        assert.equal(
          partialRes.status,
          'UNRESOLVED',
          `${c.unitId} [${matchKey}] must fail closed UNRESOLVED when dropping ${droppedKey}`,
        );
      }
    }
  }

  assert.ok(totalControls >= 120, `expected >= 120 verified witnesses, got ${totalControls}`);
});
