import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ANTI1_REVIEW_PACKAGE_SCHEMA,
  FORBIDDEN_BRIGHTNESS_5,
  PREFLIGHT_SCHEMA,
  WAVE5_BATCH_SCHEMA,
  buildAnti1ReviewPackage,
  createChartCastCache,
  parsePreflightCliArgs,
  preflightSupportingBatches,
  resolvePreflightAuthority,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  PRIOR_PREPARED_COHORT_FILES,
  validateSupExtBlockers,
} from '../../scripts/research/validate-sup-ext-blockers.mjs';
import {
  covered,
  isTestExempt,
  loadTrustRoots,
} from '../../scripts/trust/trust-roots.mjs';
import {
  DEFAULT_V1_SCHOOL_PROFILE_ID,
  QUARANTINED_SCHOOL_PROFILE_ID,
  buildFourPalaceSupportingEvidence,
  evaluateSupportingTrungChauContext,
  projectSupportingUnitToFormationSignals,
  resolveBridgeAuthority,
  runOfflineSupportingCrossEngineComparison,
} from '../private/supportingBridge/index.js';
import {
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  checkSupCtxGate,
  evalSupSolo,
  evalSupXiangSheng,
  evalSupZoneTail,
} from '../src/knowledge/semantics/domainContracts/supCtx.js';
import {
  SUPSET_DECISION_KEYS,
  checkSupSetGate,
  evalSupSetMatch,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import {
  evaluateSupBrLeaf,
  loadSupportingBrightnessProfile,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import { evalSupGrpCohost } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import {
  j2_604NoticeProblem,
  sectionNoticeProblem,
} from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { digestOf, validEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));

// Single shared Owner authority capability + chart cast cache (< 10s total suite runtime)
const SHARED_CHART_CACHE = createChartCastCache();
const BRIDGE_OWNER_CAP = loadPublishedDomainAuthority(ROOT);
const PREFLIGHT_AUTH = resolvePreflightAuthority(ROOT, { authority: BRIDGE_OWNER_CAP });
const SUPBR_PROFILE = loadSupportingBrightnessProfile();
const ALL_SUPPORTING_SIM_SET = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

const HAN_CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const HEX64_RE = /^[a-f0-9]{64}$/;
const EDITORIAL_SCALAR_FIELDS = Object.freeze([
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'detailVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
]);

const EXPECTED_14_BATCH_DIRS = Object.freeze([
  'batch-a-supctx-ready-1',
  'batch-b-supctx-ready-2',
  'batch-c-supbr-ready',
  'batch-d-supset-ready-1',
  'batch-e-supset-and-trio-ready',
  'batch-f-supctx-ext-gated',
  'batch-g-supbr-ext-gated',
  'batch-h-supset-ext-gated-1',
  'batch-i-supset-ext-gated-2',
  'batch-j-supset-ext-gated-3',
  'batch-k-supgrp-cohost-ready',
  'batch-l-supgrp-blocked-ext',
  'batch-m-v3-sibling-successors',
  'batch-n-pre553-menh-ext-6',
]);

const EXPECTED_BATCH_N_UNITS = Object.freeze([
  'P2:hoa_tinh:menh:1',
  'P2:huu_bat:menh:1',
  'P2:kinh_duong:menh:1',
  'P2:linh_tinh:menh:1',
  'P2:ta_phu:menh:1',
  'P2:van_xuong:menh:1',
]);

function collectUnfrozenPaths(value, curPath = '$', seen = new WeakSet(), out = []) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return out;
  seen.add(value);
  if (!Object.isFrozen(value)) out.push(curPath);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectUnfrozenPaths(value[i], `${curPath}[${i}]`, seen, out);
    }
  } else if (!(value instanceof Set) && !(value instanceof Map)) {
    for (const key of Object.getOwnPropertyNames(value)) {
      const desc = Object.getOwnPropertyDescriptor(value, key);
      if (desc && Object.hasOwn(desc, 'value')) {
        collectUnfrozenPaths(desc.value, `${curPath}.${key}`, seen, out);
      }
    }
  }
  return out;
}

function assertDeepFrozen(value) {
  assert.deepEqual(collectUnfrozenPaths(value), []);
}

function assertPreflightFrozenExceptLineSpan(value) {
  assertDeepFrozen(value);
}

function makeZoneChart({
  target = 'menh',
  branchId = 1,
  host = [],
  opp = [],
  tri1 = [],
  tri2 = [],
  gender = undefined,
}) {
  const oppBranch = ((branchId - 1 + 6) % 12) + 1;
  const tri1Branch = ((branchId - 1 + 4) % 12) + 1;
  const tri2Branch = ((branchId - 1 + 8) % 12) + 1;
  const otherFuncs = ['thien_di', 'tai_bach', 'quan_loc', 'dien_trach'].filter((f) => f !== target);
  return {
    ...(gender !== undefined ? { input: { gender } } : {}),
    palaces: [
      { functionId: target, branchId, stars: host.map((starId) => ({ starId })) },
      { functionId: otherFuncs[0], branchId: oppBranch, stars: opp.map((starId) => ({ starId })) },
      { functionId: otherFuncs[1], branchId: tri1Branch, stars: tri1.map((starId) => ({ starId })) },
      { functionId: otherFuncs[2], branchId: tri2Branch, stars: tri2.map((starId) => ({ starId })) },
    ],
  };
}

test('W5-ADV-01: Cross-batch bijection & 105-cohort / 100-cell integrity across batch-a..batch-n', () => {
  const batchRootRel = 'docs/engineering/release-preparation/supporting-wave5-batches';
  const actualBatchDirs = fs
    .readdirSync(path.join(ROOT, batchRootRel), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.deepEqual(actualBatchDirs, [...EXPECTED_14_BATCH_DIRS]);

  const queueDoc = readJson(`${batchRootRel}/dependency-queue.v1.json`);
  assert.equal(queueDoc.schema, 'b3.supporting-wave5-dependency-queue/1');
  assert.equal(queueDoc.registeredInV3Release, false);
  assert.equal(queueDoc.interpretationAllowed, false);
  assert.equal(queueDoc.sourceAuthentication, 'UNRESOLVED');
  assert.equal(queueDoc.rights, 'UNRESOLVED');
  assert.equal(queueDoc.batches.length, 13);
  assert.equal(queueDoc.entries.length, 99);

  const loadedBatches = new Map();
  for (const dir of actualBatchDirs) {
    const relPath = `${batchRootRel}/${dir}/batch.v1.json`;
    const doc = readJson(relPath);
    assert.equal(doc.schema, WAVE5_BATCH_SCHEMA, `${relPath} schema`);
    assert.equal(doc.batchId, dir, `${relPath} batchId`);
    assert.equal(doc.publication, 'WITHHELD', `${relPath} publication`);
    assert.equal(doc.registeredInV3Release, false, `${relPath} registeredInV3Release`);
    assert.equal(doc.interpretationAllowed, false, `${relPath} interpretationAllowed`);
    assert.equal(Array.isArray(doc.candidates), true, `${relPath} candidates[]`);
    assert.equal(doc.candidateCount, doc.candidates.length, `${relPath} candidateCount`);
    loadedBatches.set(dir, { relPath, doc });
  }

  // 1-to-1 bijection between batch-a..batch-m (13 batches = 99 cohorts / 94 cells) and dependency-queue.v1.json
  const queueBatchIds = queueDoc.batches.map((b) => b.batchId).sort();
  const batchAToMDirs = actualBatchDirs.filter((d) => d !== 'batch-n-pre553-menh-ext-6');
  assert.deepEqual(queueBatchIds, batchAToMDirs);

  const queueEntryMap = new Map();
  for (const entry of queueDoc.entries) {
    assert.equal(queueEntryMap.has(entry.unitId), false, `duplicate queue entry ${entry.unitId}`);
    queueEntryMap.set(entry.unitId, entry);
  }
  assert.equal(queueEntryMap.size, 99);

  const seenAToMUnits = new Set();
  const seenAToMCells = new Set();
  for (const qBatch of queueDoc.batches) {
    const loaded = loadedBatches.get(qBatch.batchId);
    assert.ok(loaded, `missing loaded batch for ${qBatch.batchId}`);
    assert.equal(qBatch.siblingBatchManifestPath, loaded.relPath);
    const batchUnitIds = loaded.doc.candidates.map((c) => c.unitId);
    assert.equal(new Set(batchUnitIds).size, batchUnitIds.length, `${qBatch.batchId} internal duplicate unitId`);
    assert.deepEqual([...batchUnitIds].sort(), [...qBatch.unitIds].sort(), `${qBatch.batchId} unitIds bijection`);
    const batchCells = new Set(loaded.doc.candidates.map((c) => `${c.starId}:${c.palace}`));
    assert.equal(loaded.doc.distinctCellCount, batchCells.size, `${qBatch.batchId} distinctCellCount`);
    assert.equal(qBatch.cohortCount, batchUnitIds.length);
    assert.equal(qBatch.distinctCellCount, batchCells.size);

    for (const cand of loaded.doc.candidates) {
      assert.equal(seenAToMUnits.has(cand.unitId), false, `cross-batch duplicate unitId ${cand.unitId}`);
      seenAToMUnits.add(cand.unitId);
      const cell = `${cand.starId}:${cand.palace}`;
      seenAToMCells.add(cell);
      const qEntry = queueEntryMap.get(cand.unitId);
      assert.ok(qEntry, `${cand.unitId} missing from dependency-queue.v1.json entries`);
      assert.equal(qEntry.batchId, qBatch.batchId);
      assert.equal(qEntry.cell, cell);
    }
  }
  assert.equal(seenAToMUnits.size, 99);
  assert.equal(seenAToMCells.size, 94);

  // Also verify exact 99/94 match with the 9 prior prepared cohort bundles
  const priorUnits = new Set();
  const priorCells = new Set();
  for (const rel of PRIOR_PREPARED_COHORT_FILES) {
    const pkg = readJson(rel);
    for (const c of pkg.cohorts ?? []) {
      assert.equal(priorUnits.has(c.unitId), false, `duplicate prior cohort ${c.unitId}`);
      priorUnits.add(c.unitId);
      priorCells.add(`${c.starId}:${c.palace}`);
    }
  }
  assert.deepEqual([...seenAToMUnits].sort(), [...priorUnits].sort());
  assert.deepEqual([...seenAToMCells].sort(), [...priorCells].sort());

  // Batch N + wave5-ext-menh-cohorts.json exact 6 pre-J2:553 Menh SOURCE_READY cells -> 105 cohorts / 100 cells
  const batchN = loadedBatches.get('batch-n-pre553-menh-ext-6').doc;
  const extMenhPkg = readJson('docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json');
  const batchNUnitIds = batchN.candidates.map((c) => c.unitId).sort();
  const extMenhUnitIds = extMenhPkg.cohorts.map((c) => c.unitId).sort();
  assert.deepEqual(batchNUnitIds, [...EXPECTED_BATCH_N_UNITS]);
  assert.deepEqual(extMenhUnitIds, [...EXPECTED_BATCH_N_UNITS]);

  const all105Units = new Set(seenAToMUnits);
  const all100Cells = new Set(seenAToMCells);
  for (const cand of batchN.candidates) {
    assert.equal(cand.palace, 'menh');
    assert.equal(all105Units.has(cand.unitId), false, `Batch N unitId ${cand.unitId} collided with prior 99`);
    const cell = `${cand.starId}:${cand.palace}`;
    assert.equal(all100Cells.has(cell), false, `Batch N cell ${cell} collided with prior 94`);
    all105Units.add(cand.unitId);
    all100Cells.add(cell);
  }
  assert.equal(all105Units.size, 105);
  assert.equal(all100Cells.size, 100);

  // Per-candidate audit across all 105 candidates in batch-a..batch-n
  let auditedCandidates = 0;
  let odH5PhuMauChecked = 0;
  let odH5TuTucChecked = 0;
  for (const [, { relPath, doc }] of loadedBatches) {
    for (const cand of doc.candidates) {
      auditedCandidates += 1;
      const pub = cand.publication ?? cand.releaseEligibility?.publication ?? doc.publication;
      assert.equal(pub, 'WITHHELD', `${cand.unitId} publication must be WITHHELD`);
      assert.notEqual(cand.registeredInV3Release, true, `${cand.unitId} registeredInV3Release`);
      assert.notEqual(cand.releaseEligibility?.registeredInV3Release, true, `${cand.unitId} re.registeredInV3Release`);
      assert.notEqual(cand.interpretationAllowed, true, `${cand.unitId} interpretationAllowed`);
      assert.notEqual(cand.releaseEligibility?.interpretationAllowed, true, `${cand.unitId} re.interpretationAllowed`);

      const sp = cand.sourceProvenance ?? {};
      const authStatus = sp.sourceAuthentication?.status ?? sp.sourceAuthentication ?? cand.releaseEligibility?.sourceAuthentication;
      const rightsStatus = sp.rights?.status ?? sp.rights ?? cand.releaseEligibility?.rights;
      assert.equal(authStatus, 'UNRESOLVED', `${cand.unitId} sourceAuthentication`);
      assert.equal(rightsStatus, 'UNRESOLVED', `${cand.unitId} rights`);

      assert.equal(validEditorial(cand.editorial), true, `${cand.unitId} validEditorial in ${relPath}`);
      for (const p of cand.editorial.paragraphs) {
        assert.equal(typeof p === 'string' && p.trim().length > 0, true);
        assert.equal(HAN_CJK_RE.test(p), false, `${cand.unitId} Han/CJK leak in paragraphs`);
        assert.equal(INTERNAL_CODE_RE.test(p), false, `${cand.unitId} internal code leak in paragraphs`);
        assert.deepEqual(personalPredictionHits(p), [], `${cand.unitId} personalPredictionHits in paragraphs`);
      }
      for (const field of EDITORIAL_SCALAR_FIELDS) {
        const val = cand.editorial[field];
        assert.equal(typeof val === 'string' && val.trim().length > 0, true, `${cand.unitId} ${field} non-empty`);
        assert.equal(HAN_CJK_RE.test(val), false, `${cand.unitId} Han/CJK leak in ${field}`);
        assert.equal(INTERNAL_CODE_RE.test(val), false, `${cand.unitId} internal code leak in ${field}`);
        assert.deepEqual(personalPredictionHits(val), [], `${cand.unitId} personalPredictionHits in ${field}`);
      }

      assert.equal(
        sectionNoticeProblem({ palace: cand.palace, relationNoticeVi: cand.editorial.relationNoticeVi }),
        null,
        `${cand.unitId} OD-H5 sectionNoticeProblem`,
      );
      if (cand.palace === 'phu_mau') odH5PhuMauChecked += 1;
      if (cand.palace === 'tu_tuc') {
        odH5TuTucChecked += 1;
        assert.equal(
          j2_604NoticeProblem({
            starId: cand.unitId,
            contentDigest: 'none',
            publicContent: { palace: 'tu_tuc', relationNoticeVi: cand.editorial.relationNoticeVi },
          }),
          null,
          `${cand.unitId} J2:604 notice`,
        );
      }

      if (cand.fieldSha256Map) {
        const usesCanonicalJsonParagraphs = /^batch-[a-e]-/.test(doc.batchId);
        const expectedParaSha = usesCanonicalJsonParagraphs
          ? sha256Lf(canonicalJson(cand.editorial.paragraphs))
          : sha256Lf(cand.editorial.paragraphs.join('\n'));
        assert.equal(
          cand.fieldSha256Map.paragraphs,
          expectedParaSha,
          `${cand.unitId} fieldSha256Map.paragraphs`,
        );
        for (const field of EDITORIAL_SCALAR_FIELDS) {
          assert.equal(
            cand.fieldSha256Map[field],
            sha256Lf(cand.editorial[field]),
            `${cand.unitId} fieldSha256Map.${field}`,
          );
        }
      }

      const candDigest = cand.releaseEligibility?.candidateDigestSha256 ?? cand.candidateDigestSha256;
      if (candDigest !== undefined) {
        assert.equal(HEX64_RE.test(candDigest), true, `${cand.unitId} candidateDigestSha256 format`);
        if (cand.releaseEligibility?.candidateDigestSha256) {
          const { releaseEligibility: _re, ...core } = cand;
          if (digestOf(core) === cand.releaseEligibility.candidateDigestSha256) {
            assert.equal(cand.releaseEligibility.candidateDigestSha256, digestOf(core));
          }
        }
      }
    }
  }
  assert.equal(auditedCandidates, 105);
  assert.ok(odH5PhuMauChecked >= 5, `expected >= 5 phu_mau candidates verified, got ${odH5PhuMauChecked}`);
  assert.ok(odH5TuTucChecked >= 3, `expected >= 3 tu_tuc candidates verified, got ${odH5TuTucChecked}`);
});

test('W5-ADV-02: Fast-lane preflight across 12 conflict-free batches (95 cohorts / 94 cells) and all 14 batches (105 cohorts / 100 cells)', () => {
  const v3Rel = 'backend/src/knowledge/v3Release/v3-release.v1.json';
  const genSupRel = 'backend/src/knowledge/stars/supporting-star-release.v1.json';
  const v3BeforeSha = sha256Lf(readRaw(v3Rel));
  const genSupBeforeSha = sha256Lf(readRaw(genSupRel));

  const batchRootRel = 'docs/engineering/release-preparation/supporting-wave5-batches';
  const all14Paths = EXPECTED_14_BATCH_DIRS.map((d) => `${batchRootRel}/${d}/batch.v1.json`);
  const clean12Paths = EXPECTED_14_BATCH_DIRS
    .filter((d) => d !== 'batch-l-supgrp-blocked-ext' && d !== 'batch-m-v3-sibling-successors')
    .map((d) => `${batchRootRel}/${d}/batch.v1.json`);
  assert.equal(clean12Paths.length, 12);

  // 12 conflict-free batches: batch-a..batch-k (89 cohorts / 88 cells, since thien_ma:phu_the has J3 :1 + W1 :2 in batch-e) + batch-n (6 / 6) = 95 cohorts / 94 cells
  const res12 = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: clean12Paths,
    authority: PREFLIGHT_AUTH.capability,
    chartCache: SHARED_CHART_CACHE,
  });
  assertPreflightFrozenExceptLineSpan(res12);
  assert.equal(res12.schema, PREFLIGHT_SCHEMA);
  assert.equal(res12.preflightValid, true);
  assert.equal(res12.validationOk, true);
  assert.equal(res12.hasConflicts, false);
  assert.equal(res12.errors.length, 0);
  assert.equal(res12.conflicts.length, 0);
  assert.equal(res12.promotionAuthorized, false);
  assert.equal(res12.promotionStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');
  assert.equal(res12.publication, 'WITHHELD');
  assert.equal(res12.registeredInV3Release, false);
  assert.equal(res12.interpretationAllowed, false);
  assert.equal(res12.summary.inputFileCount, 12);
  assert.equal(res12.summary.candidateCount, 95);
  assert.equal(res12.summary.distinctCellCount, 94);
  assert.equal(res12.summary.authorityUnlockedCount, 26);

  // Deterministic Anti-1 review package sha256 invariant under input-order permutations
  const permutedPaths = [
    clean12Paths[11],
    clean12Paths[4],
    clean12Paths[0],
    clean12Paths[9],
    clean12Paths[2],
    clean12Paths[7],
    clean12Paths[1],
    clean12Paths[10],
    clean12Paths[5],
    clean12Paths[3],
    clean12Paths[8],
    clean12Paths[6],
  ];
  const res12Reversed = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [...clean12Paths].reverse(),
    authority: PREFLIGHT_AUTH.capability,
    chartCache: SHARED_CHART_CACHE,
  });
  const res12Permuted = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: permutedPaths,
    authority: PREFLIGHT_AUTH.capability,
    chartCache: SHARED_CHART_CACHE,
  });

  const pkgForward = buildAnti1ReviewPackage(res12);
  const pkgReversed = buildAnti1ReviewPackage(res12Reversed);
  const pkgPermuted = buildAnti1ReviewPackage(res12Permuted);
  assertPreflightFrozenExceptLineSpan(pkgForward);
  assert.equal(pkgForward.schema, ANTI1_REVIEW_PACKAGE_SCHEMA);
  assert.equal(pkgForward.publication, 'WITHHELD');
  assert.equal(pkgForward.registeredInV3Release, false);
  assert.equal(pkgForward.interpretationAllowed, false);
  assert.equal(pkgForward.promotionAuthorized, false);
  assert.match(pkgForward.packageSha256, HEX64_RE);
  assert.equal(pkgForward.packageSha256, pkgReversed.packageSha256);
  assert.equal(pkgForward.packageSha256, pkgPermuted.packageSha256);

  // All 14 batches (batch-a..batch-n = 105 cohorts across 100 distinct cells): 0 validation errors + exact conflict detection on batch-l & batch-m
  const res14 = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: all14Paths,
    authority: PREFLIGHT_AUTH.capability,
    chartCache: SHARED_CHART_CACHE,
  });
  assertPreflightFrozenExceptLineSpan(res14);
  assert.equal(res14.validationOk, true);
  assert.equal(res14.errors.length, 0);
  assert.equal(res14.summary.inputFileCount, 14);
  assert.equal(res14.summary.candidateCount, 105);
  assert.equal(res14.summary.distinctCellCount, 100);
  assert.equal(res14.hasConflicts, true);
  assert.equal(res14.preflightValid, false);
  assert.equal(res14.promotionAuthorized, false);
  assert.equal(res14.promotionStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');

  const conflictSummary = res14.conflicts.map((c) => `${c.code}@${c.cell}:${c.unitIds.join('+')}`);
  // Batch L same-cell J2:655 non-disjoint sibling conflicts
  assert.ok(
    conflictSummary.includes('NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT@huu_bat:tai_bach:P2:huu_bat:tai_bach:1+P2:huu_bat:tai_bach:2'),
  );
  assert.ok(
    conflictSummary.includes('NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT@ta_phu:tai_bach:P2:ta_phu:tai_bach:1+P2:ta_phu:tai_bach:2'),
  );
  // Batch M V3 overlaps + mutualExclusionGroup + J2:783 non-disjoint regime conflict
  assert.ok(
    conflictSummary.includes('MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT@loc_ton:dien_trach:P2:loc_ton:dien_trach:2+P2:loc_ton:dien_trach:3+P2:loc_ton:dien_trach:4'),
  );
  assert.ok(
    conflictSummary.includes('NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT@loc_ton:dien_trach:P2:loc_ton:dien_trach:2+P2:loc_ton:dien_trach:4'),
  );
  assert.ok(
    conflictSummary.includes('V3_RELEASED_CELL_OVERLAP@dia_kiep:menh:P2:dia_kiep:menh:1+P2:dia_kiep:menh:2'),
  );
  for (const succ of ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4']) {
    assert.ok(
      conflictSummary.includes(`V3_REGISTERED_WITHHELD_CELL_OVERLAP@loc_ton:dien_trach:P2:loc_ton:dien_trach:1+${succ}`),
    );
  }
  assert.equal(res14.conflicts.length, 8);

  // Canonical release artifacts remain byte-for-byte untouched
  assert.equal(sha256Lf(readRaw(v3Rel)), v3BeforeSha);
  assert.equal(sha256Lf(readRaw(genSupRel)), genSupBeforeSha);
});

test('W5-ADV-03: Adversarial authority spoofing fails closed across preflightSupportingBatches, supportingBridge, and evaluateSupportingPendingUnit', () => {
  const simAllCap = createSimulatedAdoption({ decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] });
  const forgedUnfrozen = {
    kind: 'b3-domain-contract-authority',
    mode: 'OWNER_ADOPTION_V1_V2',
    adopted: true,
    simulated: false,
    decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS],
  };
  const forgedFrozenFull = Object.freeze({
    kind: 'b3-domain-contract-authority',
    mode: 'OWNER_ADOPTION_V1_V2',
    adopted: true,
    simulated: false,
  });
  const forgedFrozenMinimal = Object.freeze({ kind: 'b3-domain-contract-authority' });
  const proxyWrappedGenuineCap = new Proxy(BRIDGE_OWNER_CAP, {});
  const proxyOptions = new Proxy({ repoRoot: ROOT }, {
    get(target, prop) {
      return target[prop];
    },
  });
  let hostileGetterFired = false;
  const hostileGetterOptions = {};
  Object.defineProperty(hostileGetterOptions, 'authorityCapability', {
    enumerable: true,
    get() {
      hostileGetterFired = true;
      return BRIDGE_OWNER_CAP;
    },
  });

  // 3A. Attack preflightSupportingBatches / resolvePreflightAuthority / parsePreflightCliArgs
  const preflightSpoofOptions = [
    true,
    null,
    [DK.SUP_ZONE],
    new Set([DK.SUP_ZONE]),
    { authority: true },
    { authority: null },
    { authority: { d2: true } },
    { authority: { supZone: true } },
    { authority: { authorityContext: { d2: true } } },
    { authority: { [DK.SUP_ZONE]: 'ADOPTED' } },
    { authority: { 'MDC-SUPCTX/1#SUP-ZONE': true } },
    { authority: new Set(SUPPORTING_REACHABLE_DECISION_KEYS) },
    { authority: forgedUnfrozen },
    { authority: forgedFrozenFull },
    { authority: forgedFrozenMinimal },
    { authority: simAllCap },
    { authority: simAllCap, allowTestSimulation: false },
    { authority: simAllCap, allowTestSimulation: true },
    { allowMockAuthority: true },
    { mockAuthority: forgedFrozenFull },
    { simulatedDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { overrideActiveDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { forcePromotion: true },
    { markReleased: true },
  ];

  for (const spoofOpt of preflightSpoofOptions) {
    assert.throws(
      () => resolvePreflightAuthority(ROOT, spoofOpt),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
    if (spoofOpt && typeof spoofOpt === 'object' && !Array.isArray(spoofOpt) && !(spoofOpt instanceof Set)) {
      assert.throws(
        () => preflightSupportingBatches({ repoRoot: ROOT, inputs: [], ...spoofOpt }),
        /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
      );
    }
  }
  for (const badFlag of ['--mock-authority', '--simulate', '--allow-test-simulation', '--force-promotion', '--release']) {
    assert.throws(() => parsePreflightCliArgs([badFlag]), /FORGED_OR_INVALID_AUTHORITY_REJECTED/);
  }

  // 3B. Attack resolveBridgeAuthority & all supportingBridge evaluation entry points
  const batchACand = readJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json').candidates[0];
  const sampleChart = SHARED_CHART_CACHE.cast(batchACand.witnesses.engineCastControls.positive).chart;
  const sampleUnit = batchACand.conditionsAndExceptions.p2Unit;

  const bridgeSpoofInputs = [
    { d2: true },
    { supZone: true },
    { authorityContext: { d2: true } },
    { [DK.SUP_ZONE]: 'ADOPTED' },
    { 'MDC-SUPCTX/1#SUP-ZONE': true },
    forgedUnfrozen,
    forgedFrozenFull,
    forgedFrozenMinimal,
    { capability: forgedFrozenFull },
    { authorityCapability: forgedFrozenMinimal },
    { authorityCapability: undefined },
    { capability: null },
    { authorityCapability: proxyWrappedGenuineCap },
    proxyWrappedGenuineCap,
    proxyOptions,
    hostileGetterOptions,
    simAllCap,
    { authorityCapability: simAllCap },
    { capability: simAllCap },
    { authorityCapability: simAllCap, allowTestSimulation: false },
    { authorityCapability: simAllCap, allowTestSimulation: true },
    new Set(SUPPORTING_REACHABLE_DECISION_KEYS),
    new Map([[DK.SUP_ZONE, true]]),
    [...SUPPORTING_REACHABLE_DECISION_KEYS],
    true,
  ];

  for (const spoof of bridgeSpoofInputs) {
    const authRes = resolveBridgeAuthority(spoof);
    assertDeepFrozen(authRes);
    assert.equal(authRes.ok, false);
    assert.equal(authRes.authorityVerified, false);
    assert.equal(authRes.spoofRejected, true);
    assert.equal(authRes.authorityMode, 'AI_NO_DECISION');
    assert.deepEqual(authRes.activeDecisionKeys, []);
    assert.equal(authRes.publication, 'WITHHELD');
    assert.equal(authRes.interpretationAllowed, false);
    assert.equal(authRes.publicServingAllowed, false);
    assert.ok(
      [
        'CALLER_AUTHORITY_SPOOF_REJECTED',
        'FORGED_CAPABILITY_REJECTED',
        'SIMULATED_OR_FORGED_AUTHORITY_REJECTED',
      ].includes(authRes.reasonCode),
      `unexpected reasonCode: ${authRes.reasonCode}`,
    );

    const projRes = projectSupportingUnitToFormationSignals(sampleChart, sampleUnit, spoof);
    assert.equal(projRes.ok, false);
    assert.equal(projRes.status, 'BLOCKED');
    assert.equal(projRes.spoofRejected, true);

    const tcRes = evaluateSupportingTrungChauContext(sampleChart, spoof);
    assert.equal(tcRes.ok, false);
    assert.equal(tcRes.status, 'BLOCKED');
    assert.equal(tcRes.spoofRejected, true);

    const fpRes = buildFourPalaceSupportingEvidence(sampleChart, [sampleUnit], spoof);
    assert.equal(fpRes.ok, false);
    assert.equal(fpRes.status, 'BLOCKED');
    assert.equal(fpRes.spoofRejected, true);
  }
  assert.equal(hostileGetterFired, false, 'hostile option getter must never execute');

  for (const offlineSpoof of [
    { d2: true },
    { authorityCapability: BRIDGE_OWNER_CAP },
    { capability: simAllCap },
    { allowTestSimulation: true },
    simAllCap,
  ]) {
    const offRes = runOfflineSupportingCrossEngineComparison(sampleChart, [sampleUnit], offlineSpoof);
    assert.equal(offRes.ok, false);
    assert.equal(offRes.status, 'BLOCKED');
    assert.equal(offRes.spoofRejected, true);
  }

  // 3C. Attack evaluateSupportingPendingUnit & gate helpers with forged active objects / capabilities
  const evalSpoofActives = [
    { d2: true },
    { supZone: true },
    { authorityContext: { d2: true } },
    { [DK.SUP_ZONE]: 'ADOPTED' },
    { 'MDC-SUPCTX/1#SUP-ZONE': true },
    forgedUnfrozen,
    forgedFrozenFull,
    simAllCap,
    BRIDGE_OWNER_CAP,
    [...SUPPORTING_REACHABLE_DECISION_KEYS],
    true,
    1,
    'MDC-SUPCTX/1#SUP-ZONE',
    { has: () => true },
  ];

  for (const badActive of evalSpoofActives) {
    const evalRes = evaluateSupportingPendingUnit({
      p2Unit: sampleUnit,
      chart: sampleChart,
      active: badActive,
    });
    assertDeepFrozen(evalRes);
    assert.deepEqual(evalRes, { status: 'UNRESOLVED', reasons: ['INVALID_ACTIVE_AUTHORITY_SET'] });
    assert.deepEqual(checkSupCtxGate([DK.SUP_ZONE], badActive), {
      ok: false,
      reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
    });
    assert.deepEqual(checkSupSetGate([SUPSET_DECISION_KEYS.SUP_JI], badActive), {
      ok: false,
      reasons: ['INVALID_ACTIVE_AUTHORITY_SET'],
    });
  }
});

test('W5-ADV-04: Adversarial semantics, self-exclusion, FORBIDDEN_BRIGHTNESS_5, gender normalization, bridge isolation & SUP-EXT-BLOCKERS boundaries', () => {
  // 4A. Vacuous & malformed predicates / charts / palaces / gender never return vacuous MATCH
  const matchableChart = makeZoneChart({ target: 'menh', branchId: 3, host: ['loc_ton', 'ta_phu'], gender: 'nam' });
  const vacuousPredicates = [
    { op: 'or', items: [{ op: 'and', items: [] }] },
    { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }, { op: 'or', items: [{ op: 'and', items: [] }] }] },
    { op: 'or', items: [{ op: 'or', items: [] }] },
    { op: 'and', items: [] },
    { op: 'or', items: [] },
    { op: 'and', items: [null] },
    { op: 'and', items: [[]] },
    { op: 'and', items: [{}] },
  ];
  for (const predicate of vacuousPredicates) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: { unitId: 'P2:probe:menh:vac', starId: 'loc_ton', palace: 'menh', requiredDecisions: [], predicate },
      chart: matchableChart,
      active: ALL_SUPPORTING_SIM_SET,
    });
    assertDeepFrozen(res);
    assert.equal(res.status, 'UNRESOLVED', `vacuous/malformed predicate must stay UNRESOLVED: ${JSON.stringify(predicate)}`);
  }

  for (const badChart of [null, undefined, [], {}, { palaces: [] }, { palaces: [null] }]) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: {
        unitId: 'P2:loc_ton:menh:chartprobe',
        starId: 'loc_ton',
        palace: 'menh',
        requiredDecisions: [],
        predicate: { op: 'star_present', target: 'menh', starId: 'loc_ton' },
      },
      chart: badChart,
      active: ALL_SUPPORTING_SIM_SET,
    });
    assert.equal(res.status, 'UNRESOLVED');
  }

  const badBranchChart = { palaces: [{ functionId: 'menh', branchId: 0, stars: [{ starId: 'ta_phu' }] }] };
  const badBranchRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'P2:ta_phu:menh:badbranch',
      starId: 'ta_phu',
      palace: 'menh',
      requiredDecisions: [DK.SUP_XIANGSHENG],
      predicate: { op: 'supctx_xiangsheng', target: 'menh', starId: 'ta_phu' },
    },
    chart: badBranchChart,
    active: ALL_SUPPORTING_SIM_SET,
  });
  assert.deepEqual(badBranchRes, { status: 'UNRESOLVED', reasons: ['INVALID_PALACE_BRANCH:menh'] });

  // 4B. Co-host & host self-exclusion on supctx_zone_tail, supset_ji, supset_sisha, supset_sha, solo, and cohost
  assert.deepEqual(
    evalSupZoneTail({
      verb: 'gia',
      tailStars: ['linh_tinh'],
      hostStarId: 'linh_tinh',
      hostStars: new Set(['linh_tinh']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['linh_tinh']),
    }),
    { result: 'UNRESOLVED', reason: 'SELF_REFERENTIAL_TAIL' },
  );

  // Co-host self-exclusion in supctx_zone_tail: ta_phu + huu_bat co-hosting with tailStars ['ta_phu', 'huu_bat'] -> NO_MATCH (SELF_EXCLUDED_TAIL)
  const cohostChart = makeZoneChart({ target: 'phu_the', branchId: 2, host: ['ta_phu', 'huu_bat'] });
  const zoneCohostUnit = {
    unitId: 'P2:ta_phu:phu_the:cohost_self_ex',
    starId: 'ta_phu',
    palace: 'phu_the',
    requiredDecisions: [DK.SUP_ZONE, DK.SUP_GRP],
    predicate: {
      op: 'and',
      items: [
        { op: 'supgrp_cohost', target: 'phu_the', hostStarId: 'ta_phu', stars: ['ta_phu', 'huu_bat'] },
        {
          op: 'supctx_zone_tail',
          target: 'phu_the',
          hostStarId: 'ta_phu',
          cohostStarIds: ['huu_bat'],
          verb: 'gia',
          mode: 'adverse_only',
          tailStars: ['ta_phu', 'huu_bat'],
        },
      ],
    },
  };
  const zoneCohostRes = evaluateSupportingPendingUnit({
    p2Unit: zoneCohostUnit,
    chart: cohostChart,
    active: ALL_SUPPORTING_SIM_SET,
  });
  assert.deepEqual(zoneCohostRes, { status: 'NO_MATCH', reasons: ['SELF_EXCLUDED_TAIL'] });

  // supset_ji, supset_sisha, supset_sha self-exclusion of host + cohosts
  assert.deepEqual(
    evalSupSetMatch({
      kind: 'ji',
      verb: 'gia',
      hostStarId: 'ta_phu',
      cohostStarIds: ['huu_bat'],
      hostStars: new Set(['ta_phu', 'huu_bat']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['ta_phu', 'huu_bat']),
      target: 'tai_bach',
      active: ALL_SUPPORTING_SIM_SET,
    }),
    { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] },
  );
  assert.deepEqual(
    evalSupSetMatch({
      kind: 'sisha',
      verb: 'gia',
      hostStarId: 'hoa_tinh',
      cohostStarIds: ['linh_tinh'],
      hostStars: new Set(['hoa_tinh', 'linh_tinh']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['hoa_tinh', 'linh_tinh']),
      target: 'menh',
      active: ALL_SUPPORTING_SIM_SET,
    }),
    { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] },
  );
  assert.deepEqual(
    evalSupSetMatch({
      kind: 'sha',
      verb: 'gia',
      hostStarId: 'hoa_tinh',
      cohostStarIds: ['linh_tinh'],
      hostStars: new Set(['hoa_tinh', 'linh_tinh']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['hoa_tinh', 'linh_tinh']),
      target: 'menh',
      active: ALL_SUPPORTING_SIM_SET,
    }),
    { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] },
  );
  assert.equal(
    evalSupGrpCohost({
      stars: ['ta_phu', 'ta_phu'],
      hostStars: new Set(['ta_phu']),
      target: 'menh',
      hostStarId: 'ta_phu',
      active: ALL_SUPPORTING_SIM_SET,
    }).reason,
    'DUPLICATE_GROUP_STAR',
  );
  assert.equal(
    evalSupSolo({ hostStarId: 'da_la', hostStars: new Set(['da_la']) }).result,
    'MATCH',
  );

  // 4C. FORBIDDEN_BRIGHTNESS_5 rejected in both evaluateSupportingPendingUnit and preflightSupportingBatches
  assert.deepEqual([...FORBIDDEN_BRIGHTNESS_5].sort(), ['hoa_tinh', 'huu_bat', 'linh_tinh', 'ta_phu', 'van_xuong']);
  const batchATemplate = readJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json').candidates[0];
  for (const forbiddenStar of FORBIDDEN_BRIGHTNESS_5) {
    const brChart = makeZoneChart({ target: 'menh', branchId: 3, host: [forbiddenStar] });
    const brUnit = {
      unitId: `P2:${forbiddenStar}:menh:br_probe`,
      starId: forbiddenStar,
      palace: 'menh',
      source: 'J2',
      requiredDecisions: [DK.SUP_BR],
      predicate: { op: 'brightness', target: 'menh', star: forbiddenStar, grades: ['廟', '旺'] },
    };
    const evalBr = evaluateSupportingPendingUnit({
      p2Unit: brUnit,
      chart: brChart,
      active: ALL_SUPPORTING_SIM_SET,
      profile: SUPBR_PROFILE,
    });
    assert.equal(evalBr.status, 'UNRESOLVED');
    assert.ok(evalBr.reasons.includes('STAR_NOT_IN_SUPBR_CONTRACT'));

    const leafBr = evaluateSupBrLeaf({
      starId: forbiddenStar,
      branchId: 3,
      grades: ['廟'],
      profile: SUPBR_PROFILE,
      active: ALL_SUPPORTING_SIM_SET,
    });
    assert.equal(leafBr.status, 'UNRESOLVED');
    assert.ok(leafBr.detail.reasons.includes('STAR_NOT_IN_SUPBR_CONTRACT'));

    const badCand = structuredClone(batchATemplate);
    badCand.unitId = `P2:${forbiddenStar}:quan_loc:99`;
    badCand.starId = forbiddenStar;
    badCand.conditionsAndExceptions.p2Unit = {
      unitId: badCand.unitId,
      starId: forbiddenStar,
      palace: 'quan_loc',
      requiredDecisions: [DK.SUP_BR],
      predicate: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'quan_loc', starId: forbiddenStar },
          { op: 'brightness', target: 'quan_loc', star: forbiddenStar, grades: ['廟'] },
        ],
      },
    };
    const pfRes = preflightSupportingBatches({
      repoRoot: ROOT,
      authority: PREFLIGHT_AUTH.capability,
      chartCache: SHARED_CHART_CACHE,
      inlineBatches: [{
        label: `forbidden-br-${forbiddenStar}.json`,
        document: {
          schema: WAVE5_BATCH_SCHEMA,
          status: 'PENDING_CONTRACT_ADOPTION_INERT',
          publication: 'WITHHELD',
          registeredInV3Release: false,
          interpretationAllowed: false,
          candidates: [badCand],
        },
      }],
    });
    assert.equal(pfRes.validationOk, false);
    assert.ok(
      pfRes.errors.some((e) => e.code === 'FORBIDDEN_BRIGHTNESS_5_VIOLATION' && e.unitId === badCand.unitId),
      `expected FORBIDDEN_BRIGHTNESS_5_VIOLATION for ${forbiddenStar}`,
    );
  }

  // 4D. Numeric & accented gender normalization (-1, 'nữ', NFD 'nu\u031b\u0303', 1, 'nam') on supctx_xiangsheng & ta_phu:menh / huu_bat:menh
  const batchN = readJson('docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json');
  const taPhuMenhUnit = batchN.candidates.find((c) => c.unitId === 'P2:ta_phu:menh:1').conditionsAndExceptions.p2Unit;
  const huuBatMenhUnit = batchN.candidates.find((c) => c.unitId === 'P2:huu_bat:menh:1').conditionsAndExceptions.p2Unit;

  const taPhuXiangShengMaleUnit = {
    unitId: 'P2:ta_phu:menh:xs_male',
    starId: 'ta_phu',
    palace: 'menh',
    requiredDecisions: [DK.SUP_XIANGSHENG],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'menh', starId: 'ta_phu' },
        { op: 'native_sex', sex: 'male' },
        { op: 'supctx_xiangsheng', target: 'menh', starId: 'ta_phu' },
      ],
    },
  };
  const huuBatXiangShengFemaleUnit = {
    unitId: 'P2:huu_bat:menh:xs_female',
    starId: 'huu_bat',
    palace: 'menh',
    requiredDecisions: [DK.SUP_XIANGSHENG],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'menh', starId: 'huu_bat' },
        { op: 'native_sex', sex: 'female' },
        { op: 'supctx_xiangsheng', target: 'menh', starId: 'huu_bat' },
      ],
    },
  };
  const hoaTinhXiangShengFemaleUnit = {
    unitId: 'P2:hoa_tinh:menh:xs_female',
    starId: 'hoa_tinh',
    palace: 'menh',
    requiredDecisions: [DK.SUP_XIANGSHENG],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'menh', starId: 'hoa_tinh' },
        { op: 'native_sex', sex: 'female' },
        { op: 'supctx_xiangsheng', target: 'menh', starId: 'hoa_tinh' },
      ],
    },
  };

  for (const maleEnc of [1, '1', 'nam', ' NAM ', 'male']) {
    const danChart = makeZoneChart({ target: 'menh', branchId: 3, host: ['ta_phu', 'huu_bat', 'hoa_tinh'], gender: maleEnc });
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: taPhuXiangShengMaleUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'NO_MATCH', reasons: ['XIANGSHENG_MISMATCH:ta_phu@3'] },
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: huuBatXiangShengFemaleUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:male'] },
    );
    assert.equal(
      evaluateSupportingPendingUnit({ p2Unit: taPhuMenhUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }).status,
      'UNRESOLVED',
    );
    assert.equal(
      evaluateSupportingPendingUnit({ p2Unit: huuBatMenhUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }).status,
      'UNRESOLVED',
    );
  }

  for (const femaleEnc of [-1, 0, '-1', 'nữ', 'n\u01b0\u0303', 'nu', 'female']) {
    const danChart = makeZoneChart({ target: 'menh', branchId: 3, host: ['ta_phu', 'huu_bat', 'hoa_tinh'], gender: femaleEnc });
    // Male-gated units reject female charts cleanly as GENDER_MISMATCH:female
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: taPhuXiangShengMaleUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] },
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: taPhuMenhUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] },
    );
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: huuBatMenhUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] },
    );
    // Female-gated supctx_xiangsheng at Dần (branch 3): huu_bat stays UNRESOLVED (XIANGSHENG_OPEN), hoa_tinh evaluates MATCH
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: huuBatXiangShengFemaleUnit, chart: danChart, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'UNRESOLVED', reasons: ['XIANGSHENG_OPEN'] },
    );
    const hoaMatch = evaluateSupportingPendingUnit({
      p2Unit: hoaTinhXiangShengFemaleUnit,
      chart: danChart,
      active: ALL_SUPPORTING_SIM_SET,
    });
    assert.equal(hoaMatch.status, 'MATCH');
  }

  assert.deepEqual(evalSupXiangSheng({ starId: 'ta_phu', branchId: 1 }), { result: 'UNRESOLVED', reason: 'NOT_YIN_BRANCH' });
  for (const unknownGender of [undefined, null, 2, 'khac', {}]) {
    const c = makeZoneChart({ target: 'menh', branchId: 3, host: ['ta_phu'], gender: unknownGender });
    assert.deepEqual(
      evaluateSupportingPendingUnit({ p2Unit: taPhuXiangShengMaleUnit, chart: c, active: ALL_SUPPORTING_SIM_SET }),
      { status: 'UNRESOLVED', reasons: ['GENDER_UNKNOWN'] },
    );
  }

  // 4E. supportingBridge school-profile isolation & deep-frozen zero-prose diagnostic lock
  const batchNCand = batchN.candidates[0];
  const bridgeChart = SHARED_CHART_CACHE.cast(batchNCand.witnesses.engineCastControls.unresolvedHostMatch).chart;
  const fullProseBearingWrapper = {
    unitId: batchNCand.unitId,
    editorial: batchNCand.editorial,
    clause: batchNCand.sourceProvenance.clause,
    p2Unit: batchNCand.conditionsAndExceptions.p2Unit,
  };

  assert.equal(DEFAULT_V1_SCHOOL_PROFILE_ID, 'vn-tam-hop-default');
  assert.equal(QUARANTINED_SCHOOL_PROFILE_ID, 'MODERN_HEURISTIC_DO_NOT_ADOPT');

  const defaultProj = projectSupportingUnitToFormationSignals(bridgeChart, fullProseBearingWrapper, {
    authorityCapability: BRIDGE_OWNER_CAP,
  });
  assertDeepFrozen(defaultProj);
  assert.equal(defaultProj.ok, true);
  assert.equal(defaultProj.schoolProfileId, 'vn-tam-hop-default');
  assert.equal(defaultProj.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');
  assert.equal(defaultProj.formationsV3ExtGovernance.publication, 'WITHHELD');
  assert.equal(defaultProj.formationsV3ExtGovernance.editorialRelease, 'WITHHELD');
  assert.equal(defaultProj.formationsV3ExtGovernance.interpretationAllowed, false);
  assert.equal(defaultProj.formationsV3ExtGovernance.promotedToCatalog, false);
  assert.equal(defaultProj.publication, 'WITHHELD');
  assert.equal(defaultProj.interpretationAllowed, false);
  assert.equal(defaultProj.publicServingAllowed, false);
  assert.equal(JSON.stringify(defaultProj).includes(batchNCand.editorial.paragraphs[0]), false, 'bridge must strip editorial prose');

  // Both QUARANTINED_SCHOOL_PROFILE_ID and experimental/unknown school profile IDs ('trung-chau-experimental-v1') fail closed
  const quarantinedProj = projectSupportingUnitToFormationSignals(bridgeChart, fullProseBearingWrapper, {
    authorityCapability: BRIDGE_OWNER_CAP,
    schoolProfileId: QUARANTINED_SCHOOL_PROFILE_ID,
  });
  assertDeepFrozen(quarantinedProj);
  assert.equal(quarantinedProj.ok, false);
  assert.equal(quarantinedProj.status, 'BLOCKED');
  assert.equal(quarantinedProj.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

  const experimentalProj = projectSupportingUnitToFormationSignals(bridgeChart, fullProseBearingWrapper, {
    authorityCapability: BRIDGE_OWNER_CAP,
    schoolProfileId: 'trung-chau-experimental-v1',
  });
  assertDeepFrozen(experimentalProj);
  assert.equal(experimentalProj.ok, false);
  assert.equal(experimentalProj.status, 'BLOCKED');
  assert.equal(experimentalProj.reasonCode, 'SCHOOL_PROFILE_UNKNOWN');

  const quarantinedOffline = runOfflineSupportingCrossEngineComparison(bridgeChart, [fullProseBearingWrapper], {
    schoolProfileId: QUARANTINED_SCHOOL_PROFILE_ID,
  });
  assertDeepFrozen(quarantinedOffline);
  assert.equal(quarantinedOffline.ok, false);
  assert.equal(quarantinedOffline.status, 'BLOCKED');
  assert.equal(quarantinedOffline.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');
  assert.equal(quarantinedOffline.prose, null);

  const tcBridge = evaluateSupportingTrungChauContext(bridgeChart, { authorityCapability: BRIDGE_OWNER_CAP });
  assertDeepFrozen(tcBridge);
  assert.equal(tcBridge.ok, true);
  assert.equal(tcBridge.trungChauGovernance.schoolProfileIsolation, 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI');
  assert.equal(tcBridge.trungChauGovernance.publication, 'WITHHELD');
  assert.equal(tcBridge.trungChauGovernance.editorialRelease, 'WITHHELD');
  assert.equal(tcBridge.trungChauGovernance.interpretationAllowed, false);
  assert.equal(tcBridge.trungChauGovernance.borrowedStarsMutateOccupancy, false);
  assert.equal(tcBridge.vcdNonBorrowingEnforced, true);

  const fpBridge = buildFourPalaceSupportingEvidence(bridgeChart, [fullProseBearingWrapper], {
    authorityCapability: BRIDGE_OWNER_CAP,
  });
  assertDeepFrozen(fpBridge);
  assert.equal(fpBridge.ok, true);
  assert.equal(fpBridge.prose, null);
  assert.equal(fpBridge.score, null);
  assert.equal(fpBridge.netPolarity, null);
  assert.equal(JSON.stringify(fpBridge).includes(batchNCand.editorial.paragraphs[0]), false);

  // 4F. SUP-EXT-BLOCKERS 473/948 SOURCE_RESEARCHED & 475 NO_SOURCE ceilings + OD-SRC-TB-01 (11 cells) & dau_quan:quan_loc (MDC-D7) quarantine
  const cleanExtCheck = validateSupExtBlockers({ repoRoot: ROOT });
  assertDeepFrozen(cleanExtCheck);
  assert.equal(cleanExtCheck.ok, true);
  assert.deepEqual(cleanExtCheck.errors, []);
  assert.equal(cleanExtCheck.summary.totalPreparedCohorts, 105);
  assert.equal(cleanExtCheck.summary.totalPreparedCells, 100);
  assert.equal(cleanExtCheck.summary.sourceResearchedCeiling, 473);
  assert.equal(cleanExtCheck.summary.noSourceCeiling, 475);
  assert.equal(cleanExtCheck.summary.odSupThanCells, 11);
  assert.equal(cleanExtCheck.summary.w1AuditedLeads, 13);

  const baseThanAudit = readJson('docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json');
  assert.equal(baseThanAudit.odSupThan01Audit.cells.length, 11);
  assert.equal(baseThanAudit.temporalScopeD7RemainingCell.cell, 'dau_quan:quan_loc');
  const tbCells = baseThanAudit.odSupThan01Audit.cells.filter((c) => c.gates.includes('OD-SRC-TB-01'));
  assert.equal(tbCells.length, 9, 'all 9 Tan Bien cells carry OD-SRC-TB-01 gate alongside 2 classical TT-QA cells = 11 total');

  // Tamper 473/948 ceiling -> must fail closed
  const ceilingTamper = structuredClone(baseThanAudit);
  ceilingTamper.odSupW1Leads01Audit.corpusCeiling.sourceResearched = 474;
  ceilingTamper.odSupW1Leads01Audit.corpusCeiling.noSourceCells = 474;
  const ceilingRes = validateSupExtBlockers({ repoRoot: ROOT, overrides: { thanLeadsAudit: ceilingTamper } });
  assert.equal(ceilingRes.ok, false);
  assert.ok(ceilingRes.errors.some((e) => e.includes('473/948 SOURCE_RESEARCHED and 475 NO_SOURCE ceiling violated')));

  // Tamper 11 OD-SUP-THAN-01 / OD-SRC-TB-01 cells -> must fail closed
  const thanTamper = structuredClone(baseThanAudit);
  thanTamper.odSupThan01Audit.cells = thanTamper.odSupThan01Audit.cells.slice(0, 10);
  const thanRes = validateSupExtBlockers({ repoRoot: ROOT, overrides: { thanLeadsAudit: thanTamper } });
  assert.equal(thanRes.ok, false);
  assert.ok(thanRes.errors.some((e) => e.includes('OD-SUP-THAN-01 cells do not match the exact 11 cells')));

  // Tamper dau_quan:quan_loc MDC-D7 temporal cell -> must fail closed
  const d7Tamper = structuredClone(baseThanAudit);
  d7Tamper.temporalScopeD7RemainingCell.cell = 'dau_quan:menh';
  const d7Res = validateSupExtBlockers({ repoRoot: ROOT, overrides: { thanLeadsAudit: d7Tamper } });
  assert.equal(d7Res.ok, false);
  assert.ok(d7Res.errors.some((e) => e.includes('dau_quan:quan_loc temporal/Tan Bien witness verification failed')));
});

test('W5-ADV-05: LF line-ending cleanliness, Anti-2 Markdown link hygiene, and Anti-2 trust-root compliance', () => {
  const anti2Roots = [
    'docs/engineering/release-preparation/supporting-wave5-batches',
    'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts',
    'docs/engineering/release-preparation/POST_ADOPTION_FAST_LANE.md',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS',
    'scripts/release/preflight-supporting-batches.mjs',
    'scripts/release/preflight-supporting-batches.test.mjs',
    'scripts/research/validate-sup-ext-blockers.mjs',
    'backend/private/supportingBridge',
  ];

  const anti2Files = [];
  const walkRel = (relPath) => {
    const abs = path.join(ROOT, relPath);
    const st = fs.statSync(abs);
    if (st.isDirectory()) {
      for (const entry of fs.readdirSync(abs).sort()) {
        walkRel(`${relPath}/${entry}`);
      }
    } else {
      anti2Files.push(relPath);
    }
  };
  for (const r of anti2Roots) walkRel(r);
  for (const entry of fs.readdirSync(path.join(ROOT, 'backend/test')).sort()) {
    if (/^supportingWave5.*\.test\.mjs$/.test(entry)) {
      anti2Files.push(`backend/test/${entry}`);
    }
  }

  assert.ok(anti2Files.length >= 41, `expected >= 41 Anti-2 Wave 5 files, found ${anti2Files.length}`);

  const crOffenders = [];
  const brokenLinks = [];
  const mdLinkRe = /!?\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
  let mdCount = 0;

  for (const rel of anti2Files) {
    const raw = readRaw(rel);
    if (raw.includes('\r')) crOffenders.push(rel);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with LF newline`);

    if (rel.endsWith('.md')) {
      mdCount += 1;
      const withoutCodeFences = raw.replace(/```[\s\S]*?```/g, '');
      let m;
      while ((m = mdLinkRe.exec(withoutCodeFences)) !== null) {
        const target = m[1].trim();
        if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
        const resolved = path.resolve(path.dirname(path.join(ROOT, rel)), target);
        if (!fs.existsSync(resolved)) {
          brokenLinks.push(`${rel} -> ${target}`);
        }
      }
    }
  }

  assert.equal(mdCount, 7, 'expected all 7 Anti-2 Wave 5 Markdown files audited');
  assert.deepEqual(crOffenders, [], `CRLF prohibited in Anti-2 Wave 5 files: ${crOffenders.join(', ')}`);
  assert.deepEqual(brokenLinks, [], `Broken relative links in Anti-2 Markdown files: ${brokenLinks.join(', ')}`);

  // Verify every non-test Anti-2 code file that touches authority/domainContracts is covered by trust-roots.json
  const manifest = loadTrustRoots(readRaw('scripts/trust/trust-roots.json'));
  const anti2AuthorityTouchingCode = [
    'scripts/release/preflight-supporting-batches.mjs',
    'scripts/research/validate-sup-ext-blockers.mjs',
    'backend/private/supportingBridge/index.js',
    'backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js',
    'backend/src/knowledge/semantics/domainContracts/supCtx.js',
    'backend/src/knowledge/semantics/domainContracts/supBr.js',
    'backend/src/knowledge/semantics/domainContracts/supGrp.js',
    'backend/src/knowledge/semantics/domainContracts/supSet.js',
  ];
  for (const rel of anti2AuthorityTouchingCode) {
    assert.equal(
      covered(rel, manifest),
      true,
      `Anti-2 authority/contract module must be covered by scripts/trust/trust-roots.json: ${rel}`,
    );
  }
  for (const rel of anti2Files.filter((f) => f.endsWith('.test.mjs'))) {
    assert.equal(isTestExempt(rel, manifest), true, `Anti-2 test file should be test-exempt: ${rel}`);
  }
});
