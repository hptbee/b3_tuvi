import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  DECISION_INFO,
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
  closeDecisions,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;

const ORIGIN_9_COHORT_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
]);

const EXPECTED_13_BATCHES = Object.freeze([
  ['batch-a-supctx-ready-1', ['P2:da_la:quan_loc:1', 'P2:huu_bat:huynh_de:1', 'P2:huu_bat:phu_mau:1', 'P2:huu_bat:phuc_duc:1', 'P2:huu_bat:tat_ach:1', 'P2:huu_bat:thien_di:1', 'P2:huu_bat:tu_tuc:1', 'P2:loc_ton:phu_mau:1', 'P2:loc_ton:phuc_duc:1']],
  ['batch-b-supctx-ready-2', ['P2:loc_ton:thien_di:1', 'P2:ta_phu:dien_trach:1', 'P2:ta_phu:huynh_de:1', 'P2:ta_phu:phu_mau:1', 'P2:ta_phu:tat_ach:1', 'P2:ta_phu:thien_di:1', 'P2:van_khuc:thien_di:1', 'P2:van_xuong:tat_ach:1', 'P2:van_xuong:thien_di:1']],
  ['batch-c-supbr-ready', ['P2:da_la:menh:1', 'P2:da_la:tai_bach:1', 'P2:kinh_duong:dien_trach:1', 'P2:kinh_duong:no_boc:1', 'P2:kinh_duong:quan_loc:1', 'P2:kinh_duong:tai_bach:1', 'P2:van_khuc:no_boc:1', 'P2:van_khuc:phu_mau:1']],
  ['batch-d-supset-ready-1', ['P2:da_la:dien_trach:1', 'P2:hoa_tinh:dien_trach:1', 'P2:hoa_tinh:phu_mau:1', 'P2:hoa_tinh:thien_di:1', 'P2:kinh_duong:tat_ach:1', 'P2:linh_tinh:phuc_duc:1', 'P2:loc_ton:quan_loc:1', 'P2:loc_ton:tat_ach:1']],
  ['batch-e-supset-and-trio-ready', ['P2:loc_ton:tu_tuc:1', 'P2:thien_ma:phu_the:1', 'P2:thien_ma:phu_the:2', 'P2:van_xuong:dien_trach:1', 'P2:da_la:no_boc:1', 'P2:da_la:phuc_duc:1', 'P2:da_la:thien_di:1', 'P2:kinh_duong:thien_di:1']],
  ['batch-f-supctx-ext-gated', ['P2:hoa_tinh:quan_loc:1', 'P2:huu_bat:no_boc:1', 'P2:huu_bat:quan_loc:1', 'P2:linh_tinh:huynh_de:1', 'P2:linh_tinh:tai_bach:1', 'P2:loc_ton:phu_the:1', 'P2:ta_phu:no_boc:1', 'P2:ta_phu:quan_loc:1', 'P2:van_xuong:no_boc:1', 'P2:van_xuong:phu_the:1']],
  ['batch-g-supbr-ext-gated', ['P2:kinh_duong:phuc_duc:1', 'P2:van_khuc:dien_trach:1', 'P2:van_khuc:menh:1', 'P2:van_khuc:quan_loc:1', 'P2:van_khuc:tai_bach:1', 'P2:van_khuc:tat_ach:1', 'P2:van_khuc:tu_tuc:1']],
  ['batch-h-supset-ext-gated-1', ['P2:dia_khong:menh:1', 'P2:hoa_tinh:huynh_de:1', 'P2:hoa_tinh:no_boc:1', 'P2:hoa_tinh:tai_bach:1', 'P2:hoa_tinh:tu_tuc:1', 'P2:kinh_duong:phu_mau:1', 'P2:linh_tinh:dien_trach:1', 'P2:linh_tinh:no_boc:1']],
  ['batch-i-supset-ext-gated-2', ['P2:linh_tinh:quan_loc:1', 'P2:linh_tinh:thien_di:1', 'P2:linh_tinh:tu_tuc:1', 'P2:loc_ton:huynh_de:1', 'P2:loc_ton:menh:1', 'P2:loc_ton:no_boc:1', 'P2:loc_ton:tai_bach:1', 'P2:ta_phu:phuc_duc:1']],
  ['batch-j-supset-ext-gated-3', ['P2:ta_phu:tu_tuc:1', 'P2:van_khuc:phu_the:1', 'P2:van_xuong:phu_mau:1', 'P2:van_xuong:phuc_duc:1', 'P2:van_xuong:quan_loc:1', 'P2:van_xuong:tai_bach:1', 'P2:van_xuong:tu_tuc:1']],
  ['batch-k-supgrp-cohost-ready', ['P2:thien_hu:menh:1', 'P2:thien_hu:phu_mau:1', 'P2:thien_khoc:menh:1', 'P2:thien_khoc:phu_mau:1', 'P2:van_khuc:huynh_de:1', 'P2:van_khuc:phuc_duc:1', 'P2:van_xuong:huynh_de:1']],
  ['batch-l-supgrp-blocked-ext', ['P2:huu_bat:phu_the:1', 'P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2', 'P2:ta_phu:phu_the:1', 'P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2']],
  ['batch-m-v3-sibling-successors', ['P2:dia_kiep:menh:1', 'P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4']],
]);

function transitiveClosure(keys) {
  const out = new Set(keys);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of [...out]) {
      for (const req of DECISION_INFO[k]?.requires ?? []) {
        if (!out.has(req)) {
          out.add(req);
          changed = true;
        }
      }
    }
  }
  return [...out].sort();
}

function collectPredicateInfo(node, ops = new Set(), unresolved = new Set()) {
  if (!node || typeof node !== 'object') return { ops, unresolved };
  if (typeof node.op === 'string') {
    ops.add(node.op);
    if (node.op === 'unresolved') {
      unresolved.add(node.key || node.operand || node.reason || 'UNRESOLVED');
    }
  }
  if (Array.isArray(node.items)) {
    for (const ch of node.items) collectPredicateInfo(ch, ops, unresolved);
  }
  return { ops, unresolved };
}

test('dependency-queue.v1.json covers all 99 cohorts / 94 cells across the canonical 13 batches and reconciles with census, V3, and general star release', () => {
  const queueRel = 'docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json';
  const rawQueue = readRaw(queueRel);
  assert.equal(rawQueue.includes('\r\n'), false, 'dependency-queue.v1.json must use LF-only line endings');
  assert.equal(rawQueue.endsWith('\n'), true, 'dependency-queue.v1.json must end with a single newline');

  const queue = JSON.parse(rawQueue);
  assert.equal(queue.schema, 'b3.supporting-wave5-dependency-queue/1');
  assert.equal(queue.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(queue.registeredInV3Release, false);
  assert.equal(queue.interpretationAllowed, false);
  assert.equal(queue.sourceAuthentication, 'UNRESOLVED');
  assert.equal(queue.rights, 'UNRESOLVED');

  assert.equal(queue.summary.totalCohorts, 99);
  assert.equal(queue.summary.distinctCells, 94);
  assert.equal(queue.summary.sourceReadyCells, 81);
  assert.equal(queue.summary.blockedWithEvidenceCells, 11);
  assert.equal(queue.summary.v3OverlapCells, 2);
  assert.equal(queue.summary.crossBatchCellSplits, 0);
  assert.equal(queue.summary.all4ContractsSingleCohortCount, 0);
  assert.equal(queue.summary.cleanNoUnresolvedLeafCohorts, 52);
  assert.equal(queue.summary.hasUnresolvedLeafCohorts, 47);
  assert.equal(queue.summary.branchScopedUnresolvedPositiveMatchCohorts, 5);
  assert.equal(queue.summary.allHostMatchFailClosedCohorts, 42);
  assert.equal(queue.summary.positiveMatchCohortsUnderAll4Contracts, 57);
  assert.equal(queue.batches.length, 13);
  assert.equal(queue.entries.length, 99);

  // Verify canonical 13-batch partition
  assert.deepEqual(
    queue.batches.map((b) => [b.batchId, b.unitIds]),
    EXPECTED_13_BATCHES,
  );

  // Load origin 9 cohort files
  const originMap = new Map();
  const originCells = new Map();
  for (const rel of ORIGIN_9_COHORT_FILES) {
    const doc = readJson(rel);
    const suppNeg = doc.supplementalNegativeControls ?? {};
    for (const c of doc.cohorts ?? []) {
      assert.equal(originMap.has(c.unitId), false, `duplicate origin unitId ${c.unitId}`);
      originMap.set(c.unitId, { rel, cohort: c, suppNegCount: Object.keys(suppNeg[c.unitId] ?? {}).length });
      const cell = `${c.starId}:${c.palace}`;
      if (!originCells.has(cell)) originCells.set(cell, []);
      originCells.get(cell).push(c.unitId);
    }
  }
  assert.equal(originMap.size, 99);
  assert.equal(originCells.size, 94);

  // Load census, v3Release, supporting-star-release
  const c14 = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  assert.equal(c14.counts.SOURCE_RESEARCHED, 473);
  assert.equal(c14.noSourceCells, 475);
  assert.equal(c14.preparedCohortsTotal, 99);
  assert.equal(c14.preparedCellsTotal, 94);
  assert.deepEqual(queue.summary.empiricalResearchCeiling, {
    sourceResearchedCells: 473,
    noSourceCells: 475,
    totalInventoryCells: 948,
    corpusExhaustedAtCurrentBaseline: true,
  });
  const censusMap = new Map(c14.cells.map((row) => [row.cell, row]));

  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3UnitSet = new Set();
  const v3CellMap = new Map();
  for (const cand of v3.candidates) {
    const unitId = Buffer.from(cand.candidateId.replace(/^v3u-/, ''), 'base64url').toString('utf8');
    v3UnitSet.add(unitId);
    const parts = unitId.split(':');
    if (parts[0] === 'P2' && parts.length === 4) {
      const cell = `${parts[1]}:${parts[2]}`;
      if (!v3CellMap.has(cell)) v3CellMap.set(cell, []);
      v3CellMap.get(cell).push({ unitId, candidateId: cand.candidateId, publication: cand.publication });
    }
  }

  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const supStarMap = new Map(supRel.stars.map((s) => [s.starId, s]));
  assert.equal(supStarMap.size, 79);

  // Verify every entry in queue.entries
  const seenUnits = new Set();
  const cellToBatch = new Map();
  for (const e of queue.entries) {
    assert.equal(seenUnits.has(e.unitId), false, `duplicate queue unitId ${e.unitId}`);
    seenUnits.add(e.unitId);
    assert.equal(v3UnitSet.has(e.unitId), false, `prepared cohort ${e.unitId} must not be registered in v3-release.v1.json`);

    const orig = originMap.get(e.unitId);
    assert.ok(orig, `missing origin cohort for ${e.unitId}`);
    assert.equal(e.originCohortFile, orig.rel);
    assert.equal(e.starId, orig.cohort.starId);
    assert.equal(e.palace, orig.cohort.palace);
    assert.equal(e.cell, `${orig.cohort.starId}:${orig.cohort.palace}`);

    // Zero cross-batch cell splits
    if (cellToBatch.has(e.cell)) {
      assert.equal(cellToBatch.get(e.cell), e.batchId, `cell ${e.cell} split across batches`);
    } else {
      cellToBatch.set(e.cell, e.batchId);
    }

    assert.equal(e.sourceAuthentication, 'UNRESOLVED');
    assert.equal(e.rights, 'UNRESOLVED');

    // General star status check
    const starRec = supStarMap.get(e.starId);
    assert.ok(starRec, `missing general star ${e.starId}`);
    assert.deepEqual(e.generalStarStatus, {
      registered: true,
      publication: 'released',
      contentDigest: starRec.contentDigest,
      contextualSubstitutionForbidden: true,
    });

    // Census check
    const cRow = censusMap.get(e.cell);
    assert.ok(cRow && cRow.flags.PREPARED_COHORT === true, `${e.cell} must be PREPARED_COHORT in census`);
    if (cRow.flags.SOURCE_READY) assert.equal(e.censusClassification, 'SOURCE_READY');
    else if (cRow.flags.BLOCKED_WITH_EVIDENCE) assert.equal(e.censusClassification, 'BLOCKED_WITH_EVIDENCE');
    else if (cRow.flags.REGISTERED_WITHHELD) assert.equal(e.censusClassification, 'REGISTERED_WITHHELD');
    else if (cRow.flags.RELEASED) assert.equal(e.censusClassification, 'RELEASED_SIBLING_CELL');
    else assert.fail(`unexpected census state for ${e.cell}`);

    // Contracts & decision keys check (not every cohort requires every contract!)
    const reqDecs = [...(orig.cohort.p2Unit?.requiredDecisions ?? [])].sort();
    const effDecs = transitiveClosure(reqDecs);
    const reqContracts = [...new Set(effDecs.map((k) => k.split('#')[0]))].sort();
    assert.deepEqual(e.requiredDecisions, reqDecs);
    assert.deepEqual(e.effectiveRequiredDecisions, effDecs);
    assert.deepEqual(e.requiredContracts, reqContracts);
    assert.ok(e.requiredContracts.length >= 1 && e.requiredContracts.length <= 3, `${e.unitId} requires ${e.requiredContracts.length} contracts`);

    // Predicate ops & unresolved leaves
    const { ops, unresolved } = collectPredicateInfo(orig.cohort.p2Unit?.predicate);
    assert.deepEqual(e.predicateOps, [...ops].sort());
    assert.deepEqual(e.unresolvedKeys, [...unresolved].sort());
    assert.equal(e.hasUnresolvedLeaf, unresolved.size > 0);

    // Witness metadata check
    const ctrlKeys = Object.keys(orig.cohort.engineCastControls ?? {});
    assert.equal(e.witnessSummary.controlCount, ctrlKeys.length);
    assert.deepEqual(e.witnessSummary.controlKeys, ctrlKeys);
    assert.equal(e.witnessSummary.supplementalNegativeControlCount, orig.suppNegCount);
    assert.equal(e.witnessSummary.liveAuthorityAllUnresolved, true);

    // Editorial invariants check directly on origin cohort
    const ed = orig.cohort.editorial;
    assert.equal(e.editorialReadiness.registrationStatus, 'NOT_REGISTERED');
    assert.equal(e.editorialReadiness.registeredInV3Release, false);
    assert.equal(e.editorialReadiness.interpretationAllowed, false);
    assert.equal(e.editorialReadiness.eightFieldsPresent, true);
    assert.equal(e.editorialReadiness.hanCount, 0);
    assert.equal(e.editorialReadiness.internalCodeLeakCount, 0);
    assert.equal(e.editorialReadiness.personalPredictionHitCount, 0);
    for (const p of ed.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${e.unitId} paragraph has Han`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${e.unitId} paragraph has internal code`);
      assert.deepEqual(personalPredictionHits(p), []);
    }
    for (const fld of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(HAN_RE.test(ed[fld]), false, `${e.unitId}.${fld} has Han`);
      assert.equal(INTERNAL_CODE_RE.test(ed[fld]), false, `${e.unitId}.${fld} has internal code`);
      assert.deepEqual(personalPredictionHits(ed[fld]), []);
    }
    if (e.palace === 'phu_mau' || e.palace === 'tu_tuc') {
      assert.equal(sectionNoticeProblem({ palace: e.palace, relationNoticeVi: ed.relationNoticeVi }), null);
    }
    if (e.palace === 'tu_tuc') {
      assert.equal(
        j2_604NoticeProblem({
          starId: e.unitId,
          contentDigest: 'none',
          publicContent: { palace: e.palace, relationNoticeVi: ed.relationNoticeVi },
        }),
        null,
      );
    }

    // Sibling & V3 overlap check
    const expectedSiblings = (originCells.get(e.cell) ?? []).filter((id) => id !== e.unitId).sort();
    const expectedV3 = (v3CellMap.get(e.cell) ?? []).slice().sort((a, b) => a.unitId.localeCompare(b.unitId));
    assert.deepEqual(e.siblingAndV3Overlap.preparedSiblingUnitIds, expectedSiblings);
    assert.equal(e.siblingAndV3Overlap.hasPreparedSiblings, expectedSiblings.length > 0);
    assert.deepEqual(e.siblingAndV3Overlap.v3OverlapUnits, expectedV3);
    assert.equal(e.siblingAndV3Overlap.hasV3Overlap, expectedV3.length > 0);
  }
  assert.equal(seenUnits.size, 99);
  assert.equal(cellToBatch.size, 94);

  // Verify 16-subset closeDecisions() unlock simulation
  const fourContracts = ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'];
  const contractDks = new Map([
    ['MDC-SUPCTX/1', ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-XIANGSHENG', 'MDC-SUPCTX/1#SUP-ZONE']],
    ['MDC-SUPBR/1', ['MDC-SUPBR/1#SUP-BR']],
    ['MDC-SUPGRP/1', ['MDC-SUPGRP/1#SUP-GRP']],
    ['MDC-SUPSET/1', ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SHA', 'MDC-SUPSET/1#SUP-SISHA']],
  ]);
  assert.equal(queue.summary.contractSubsetUnlocks16.length, 16);
  // Subset 8 (MDC-SUPSET/1 alone) drops to 0 unlocked under closeDecisions()
  assert.deepEqual(queue.summary.contractSubsetUnlocks16[8].adoptedContracts, ['MDC-SUPSET/1']);
  assert.equal(queue.summary.contractSubsetUnlocks16[8].gateUnlockedCohorts, 0);
  for (let mask = 0; mask < 16; mask += 1) {
    const adopted = fourContracts.filter((_, i) => (mask & (1 << i)) !== 0);
    const active = closeDecisions(adopted.flatMap((c) => contractDks.get(c)));
    const unlockedEntries = queue.entries.filter((e) => e.requiredDecisions.every((k) => active.has(k)));
    const row = queue.summary.contractSubsetUnlocks16[mask];
    assert.equal(row.gateUnlockedCohorts, unlockedEntries.length);
    assert.equal(row.gateUnlockedDistinctCells, new Set(unlockedEntries.map((e) => e.cell)).size);
  }
});

test('Representative witnesses across all 13 batches and overlap cells fail closed under live AUTHORITY_V2 and enforce sibling regime disjointness', () => {
  const queue = readJson('docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json');
  const originMap = new Map();
  for (const rel of ORIGIN_9_COHORT_FILES) {
    const doc = readJson(rel);
    for (const c of doc.cohorts ?? []) originMap.set(c.unitId, c);
  }

  const liveActive = activeDecisions(loadPublishedDomainAuthority(ROOT));
  const POST_1027_ACTIVE = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_BR,
    DK.SUP_GRP,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
  ]);
  assert.equal(liveActive.has(DK.SUP_XIANGSHENG), false, 'MDC-SUPCTX/1#SUP-XIANGSHENG must stay INERT');
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    assert.equal(liveActive.has(k), POST_1027_ACTIVE.has(k), `${k} live AUTHORITY_V2 mismatch`);
  }
  const simAll4 = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  // Cast first cohort of each of the 13 batches against its first witness control
  for (const b of queue.batches) {
    const unitId = b.unitIds[0];
    const entry = queue.entries.find((e) => e.unitId === unitId);
    const cohort = originMap.get(unitId);
    const firstKey = entry.witnessSummary.controlKeys[0];
    const rawCtrl = cohort.engineCastControls[firstKey];
    const chart = normalizedChartCastOf(rawCtrl.input ?? rawCtrl).chart;

    const reqClosed = closeDecisions(cohort.p2Unit.requiredDecisions ?? []);
    const unlocked = [...reqClosed].every((d) => liveActive.has(d));
    const liveRes = evaluateSupportingPendingUnit({ p2Unit: cohort.p2Unit, chart, active: liveActive });
    assert.equal(
      liveRes.status,
      unlocked ? entry.witnessSummary.simulatedAll4Statuses[firstKey] : 'UNRESOLVED',
      `${unitId} [${firstKey}] live AUTHORITY_V2 status mismatch`,
    );

    const simRes = evaluateSupportingPendingUnit({ p2Unit: cohort.p2Unit, chart, active: simAll4 });
    assert.equal(simRes.status, entry.witnessSummary.simulatedAll4Statuses[firstKey], `${unitId} [${firstKey}] status mismatch`);
  }

  // Verify loc_ton:dien_trach (:2, :3, :4) mutual exclusivity between :3 (adverse_only) and :2 / :4 (SUP-EX1 exclusion)
  const lt2 = originMap.get('P2:loc_ton:dien_trach:2');
  const lt3 = originMap.get('P2:loc_ton:dien_trach:3');
  const lt4 = originMap.get('P2:loc_ton:dien_trach:4');
  const adverseChart = normalizedChartCastOf(lt3.engineCastControls.positive.input).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt3.p2Unit, chart: adverseChart, active: simAll4 }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt2.p2Unit, chart: adverseChart, active: simAll4 }).status, 'EXCLUDED');
  assert.notEqual(evaluateSupportingPendingUnit({ p2Unit: lt4.p2Unit, chart: adverseChart, active: simAll4 }).status, 'MATCH');

  const trinePlusAdverseChart = normalizedChartCastOf(lt4.engineCastControls.exclusion.input).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt3.p2Unit, chart: trinePlusAdverseChart, active: simAll4 }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt2.p2Unit, chart: trinePlusAdverseChart, active: simAll4 }).status, 'EXCLUDED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt4.p2Unit, chart: trinePlusAdverseChart, active: simAll4 }).status, 'EXCLUDED');

  const cleanTrineChart = normalizedChartCastOf(lt4.engineCastControls.positive.input).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt4.p2Unit, chart: cleanTrineChart, active: simAll4 }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt2.p2Unit, chart: cleanTrineChart, active: simAll4 }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: lt3.p2Unit, chart: cleanTrineChart, active: simAll4 }).status, 'NO_MATCH');
});

test('Wave 5 README.md and QUEUE_AND_OVERLAP_AUDIT.md use LF-only, pass standalone doc-link checks, and record 5-point KA-03 & KA-04 handoffs', () => {
  for (const rel of [
    'docs/engineering/release-preparation/supporting-wave5-batches/README.md',
    'docs/engineering/release-preparation/supporting-wave5-batches/QUEUE_AND_OVERLAP_AUDIT.md',
  ]) {
    const text = readRaw(rel);
    assert.equal(text.includes('\r\n'), false, `${rel} must use LF-only line endings`);
    assert.equal(text.endsWith('\n'), true, `${rel} must end with a trailing newline`);
    assert.match(text, /Anti 2 -> Anti 1/);
    assert.match(text, /Anti 2 <-> Anti 3/);
    assert.match(text, /KA-03/);
    assert.match(text, /KA-04/);
    assert.match(text, /af2cc7a069679415c1312e4d3adc02ca47268c2c/);
    assert.match(text, /None for this preparation/);
    const broken = checkMarkdownFile(path.join(ROOT, rel), ROOT);
    assert.deepEqual(broken, [], `${rel} has broken markdown links: ${JSON.stringify(broken)}`);
  }
});
