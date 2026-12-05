import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import {
  DK,
  SUPPORTING_REACHABLE_DECISION_KEYS,
  closeDecisions,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
  SUPSET_CONTRACT,
  SUPSET_DECISION_KEYS,
  SUPSET_JI_B_PRIME,
  SUPSET_JI_WIDER_ARM_UNRESOLVED,
  SUPSET_SHA_WIDER_ARM_UNRESOLVED,
  SUPSET_SISHA,
  checkSupSetGate,
  evalSupSetMatch,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import {
  buildAnti1ReviewPackage,
  preflightSupportingBatches as runSupportingBatchPreflight,
} from '../../scripts/release/preflight-supporting-batches.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));

const BATCH_D_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json';
const BATCH_E_REL = 'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json';
const AUDIT_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa03-tier1-supset-de/tier1-supset-de-audit.v1.json';
const HANDOFF_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa03-tier1-supset-de/HANDOFF_ANTI_1_BATCH_DE.md';

const EXPECTED_BATCH_D_UNITS = Object.freeze([
  'P2:da_la:dien_trach:1',
  'P2:hoa_tinh:dien_trach:1',
  'P2:hoa_tinh:phu_mau:1',
  'P2:hoa_tinh:thien_di:1',
  'P2:kinh_duong:tat_ach:1',
  'P2:linh_tinh:phuc_duc:1',
  'P2:loc_ton:quan_loc:1',
  'P2:loc_ton:tat_ach:1',
]);

const EXPECTED_BATCH_E_UNITS = Object.freeze([
  'P2:da_la:no_boc:1',
  'P2:da_la:phuc_duc:1',
  'P2:da_la:thien_di:1',
  'P2:kinh_duong:thien_di:1',
  'P2:loc_ton:tu_tuc:1',
  'P2:thien_ma:phu_the:1',
  'P2:thien_ma:phu_the:2',
  'P2:van_xuong:dien_trach:1',
]);

const EXPECTED_SUBWAVE_DE1 = Object.freeze([
  ...EXPECTED_BATCH_D_UNITS,
  'P2:loc_ton:tu_tuc:1',
  'P2:van_xuong:dien_trach:1',
]);

const EXPECTED_SUBWAVE_DE2 = Object.freeze([
  'P2:da_la:no_boc:1',
  'P2:da_la:phuc_duc:1',
  'P2:da_la:thien_di:1',
  'P2:kinh_duong:thien_di:1',
]);

const EXPECTED_SUBWAVE_DE3 = Object.freeze([
  'P2:thien_ma:phu_the:1',
  'P2:thien_ma:phu_the:2',
]);

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;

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

function buildSyntheticSoloHostChart({ hostStarId, targetPalace, branchId = 5, cohostStarIds = [] }) {
  const functionalOrder = [
    'menh',
    'phu_mau',
    'phuc_duc',
    'dien_trach',
    'quan_loc',
    'no_boc',
    'thien_di',
    'tat_ach',
    'tai_bach',
    'tu_tuc',
    'phu_the',
    'huynh_de',
  ];
  const targetIdx = functionalOrder.indexOf(targetPalace);
  assert.ok(targetIdx >= 0, `invalid targetPalace ${targetPalace}`);

  const palaces = functionalOrder.map((funcId, idx) => {
    const bId = ((branchId - 1 + (idx - targetIdx) + 12) % 12) + 1;
    const stars = funcId === targetPalace
      ? [hostStarId, ...cohostStarIds].map((starId) => ({ starId }))
      : [];
    return {
      functionId: funcId,
      branchId: bId,
      stars,
    };
  });

  return {
    ok: true,
    input: { gender: 'nam' },
    palaces,
  };
}

test('SA-03: tier1-supset-de-audit.v1.json and Batch D/E manifests reconcile all 16 cohorts across 15 cells and 3 release sub-waves (DE-1, DE-2, DE-3)', () => {
  const rawAudit = readRaw(AUDIT_REL);
  assert.equal(rawAudit.includes('\r\n'), false, 'tier1-supset-de-audit.v1.json must use LF line endings');
  assert.equal(rawAudit.endsWith('\n') && !rawAudit.endsWith('\n\n'), true, 'tier1-supset-de-audit.v1.json must end with a single newline');

  const audit = JSON.parse(rawAudit);
  assert.equal(audit.schema, 'b3.wave6-sa03-supset-de-audit/1');
  assert.equal(audit.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(audit.publication, 'WITHHELD');
  assert.equal(audit.registeredInV3Release, false);
  assert.equal(audit.interpretationAllowed, false);
  assert.equal(audit.sourceAuthentication, 'UNRESOLVED');
  assert.equal(audit.rights, 'UNRESOLVED');
  assert.equal(audit.sourceAnti, 'Anti 2');
  assert.equal(audit.targetAnti, 'Anti 1');
  assert.equal(audit.designatedIntegrationWriter, 'Anti 1');

  assert.equal(audit.summary.totalAuditedCohorts, 16);
  assert.equal(audit.summary.totalDistinctCells, 15);
  assert.equal(audit.summary.batchDCohortCount, 8);
  assert.equal(audit.summary.batchECohortCount, 8);
  assert.equal(audit.summary.cleanEvaluatableCohortCount, 16);
  assert.equal(audit.summary.hasUnresolvedLeafCohortCount, 0);
  assert.equal(audit.summary.v3ReleaseOverlapCount, 0);
  assert.equal(audit.summary.crossBatchCellSplitCount, 0);
  assert.equal(audit.summary.subWaveDE1CohortCount, 10);
  assert.equal(audit.summary.subWaveDE1DistinctCells, 10);
  assert.equal(audit.summary.subWaveDE2CohortCount, 4);
  assert.equal(audit.summary.subWaveDE2DistinctCells, 4);
  assert.equal(audit.summary.subWaveDE3CohortCount, 2);
  assert.equal(audit.summary.subWaveDE3DistinctCells, 1);

  // Verify operand-set definitions match backend/src/knowledge/semantics/domainContracts/supSet.js
  assert.equal(audit.supSetOperandSetSpecs.contractId, SUPSET_CONTRACT);
  assert.deepEqual(audit.supSetOperandSetSpecs.sets.supset_ji.jiBPrimeMembers, [...SUPSET_JI_B_PRIME]);
  assert.deepEqual(
    audit.supSetOperandSetSpecs.sets.supset_ji.jiWiderArmUnresolvedMembers,
    [...SUPSET_JI_WIDER_ARM_UNRESOLVED],
  );
  assert.deepEqual(audit.supSetOperandSetSpecs.sets.supset_sisha.sishaMembers, [...SUPSET_SISHA]);
  assert.deepEqual(audit.supSetOperandSetSpecs.sets.supset_sha.narrowedCoreMembers, [...SUPSET_SISHA]);
  assert.deepEqual(
    audit.supSetOperandSetSpecs.sets.supset_sha.shaWiderArmUnresolvedMembers,
    [...SUPSET_SHA_WIDER_ARM_UNRESOLVED],
  );

  const batchD = readJson(BATCH_D_REL);
  const batchE = readJson(BATCH_E_REL);
  assert.deepEqual(batchD.candidates.map((c) => c.unitId), [...EXPECTED_BATCH_D_UNITS]);
  assert.deepEqual(batchE.candidates.map((c) => c.unitId), [...EXPECTED_BATCH_E_UNITS]);

  const combinedCandidates = [...batchD.candidates, ...batchE.candidates];
  assert.equal(combinedCandidates.length, 16);
  assert.equal(new Set(combinedCandidates.map((c) => c.cell)).size, 15);

  const bySubWave = new Map(audit.subWaves.map((sw) => [sw.subWaveId, sw]));
  assert.deepEqual(bySubWave.get('DE-1')?.unitIds, [...EXPECTED_SUBWAVE_DE1]);
  assert.equal(bySubWave.get('DE-1')?.distinctCellCount, 10);
  assert.equal(bySubWave.get('DE-1')?.waitsOnJ3OrW1PlateGates, false);

  assert.deepEqual(bySubWave.get('DE-2')?.unitIds, [...EXPECTED_SUBWAVE_DE2]);
  assert.equal(bySubWave.get('DE-2')?.distinctCellCount, 4);
  assert.equal(bySubWave.get('DE-2')?.waitsOnJ3OrW1PlateGates, false);

  assert.deepEqual(bySubWave.get('DE-3')?.unitIds, [...EXPECTED_SUBWAVE_DE3]);
  assert.equal(bySubWave.get('DE-3')?.distinctCellCount, 1);
  assert.equal(bySubWave.get('DE-3')?.waitsOnJ3OrW1PlateGates, true);
  assert.deepEqual(bySubWave.get('DE-3')?.additionalSourceOrLocatorGates, [
    'J3_LOCATOR_SUPPORT',
    'W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED',
  ]);

  // Verify every cohort entry in audit.cohorts matches the underlying Batch D / Batch E manifest
  const manifestByUnitId = new Map(combinedCandidates.map((c) => [c.unitId, c]));
  assert.equal(audit.cohorts.length, 16);
  let totalControls = 0;

  for (const row of audit.cohorts) {
    const cand = manifestByUnitId.get(row.unitId);
    assert.ok(cand, `missing manifest candidate for ${row.unitId}`);
    assert.equal(row.starId, cand.starId);
    assert.equal(row.palace, cand.palace);
    assert.equal(row.cell, cand.cell);
    assert.equal(row.sourceId, cand.sourceProvenance.sourceId);
    assert.equal(row.sourcePath, cand.sourceProvenance.path);
    assert.equal(row.line, cand.sourceProvenance.line);
    assert.equal(row.lfSpanSha256, cand.sourceProvenance.lfSpanSha256);
    assert.deepEqual(row.requiredDecisions, cand.conditionsAndExceptions.p2Unit.requiredDecisions);
    assert.equal(row.candidateDigestSha256, cand.releaseEligibility.candidateDigestSha256);

    const ctrlCount = Object.keys(cand.witnesses.engineCastControls).length;
    assert.equal(row.engineCastControlCount, ctrlCount);
    totalControls += ctrlCount;

    if (row.subWaveId === 'DE-1' || row.subWaveId === 'DE-2') {
      assert.equal(row.sourceId, 'TOAN_THU_J2', `${row.unitId} in ${row.subWaveId} must be pure J2`);
      assert.deepEqual(row.additionalSourceOrLocatorGates, []);
    } else if (row.subWaveId === 'DE-3') {
      assert.equal(row.cell, 'thien_ma:phu_the');
      assert.equal(row.additionalSourceOrLocatorGates.length, 1);
    } else {
      assert.fail(`unexpected subWaveId ${row.subWaveId}`);
    }
  }
  assert.equal(totalControls, audit.summary.totalPrimaryEngineCastControls);
});

test('SA-03: Mandatory host and co-host self-exclusion holds across all 16 Batch D/E cohorts on real and synthetic solo-host charts', () => {
  const batchD = readJson(BATCH_D_REL);
  const batchE = readJson(BATCH_E_REL);
  const allCandidates = [...batchD.candidates, ...batchE.candidates];
  const allActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  for (const cand of allCandidates) {
    const disc = cand.conditionsAndExceptions.selfExclusionDisclosure;
    assert.ok(disc && typeof disc === 'object', `${cand.unitId} missing selfExclusionDisclosure object`);
    assert.equal(disc.hostStarId, cand.starId, `${cand.unitId} selfExclusionDisclosure.hostStarId mismatch`);
    assert.equal(typeof disc.disclosedVi === 'string' && disc.disclosedVi.trim().length > 0, true);
    assert.equal(HAN_RE.test(disc.disclosedVi), false, `${cand.unitId} selfExclusionDisclosure has Han`);
    assert.equal(INTERNAL_CODE_RE.test(disc.disclosedVi), false, `${cand.unitId} selfExclusionDisclosure has internal code`);

    // 1. Direct evalSupSetMatch proof: a solo host star (even if member of JI-B', JI wider-arm, or SISHA) NEVER triggers supset_ji, supset_sisha, or supset_sha
    const soloHostSet = new Set([cand.starId]);
    const emptyZone = new Set();

    for (const kind of ['ji', 'sisha', 'sha']) {
      for (const verb of ['gia', 'hoi', 'kien']) {
        const res = evalSupSetMatch({
          kind,
          verb,
          hostStarId: cand.starId,
          cohostStarIds: cand.anchors.cohostStarIds,
          hostStars: soloHostSet,
          oppositeStars: emptyZone,
          tamPhuongStars: soloHostSet,
          target: cand.palace,
          active: allActive,
        });
        assert.equal(
          res.result,
          'NO_MATCH',
          `${cand.unitId} solo host "${cand.starId}" must evaluate to NO_MATCH on supset_${kind} (${verb}), got ${res.result} (${res.reason})`,
        );
        assert.deepEqual(res.matchedStars, []);

        if (kind === 'ji' && SUPSET_JI_B_PRIME.includes(cand.starId)) {
          assert.equal(res.reason, 'SELF_EXCLUDED', `${cand.unitId} JI-B' host ${cand.starId} must report SELF_EXCLUDED`);
        }
        if ((kind === 'sisha' || kind === 'sha') && SUPSET_SISHA.includes(cand.starId)) {
          assert.equal(res.reason, 'SELF_EXCLUDED', `${cand.unitId} SISHA host ${cand.starId} must report SELF_EXCLUDED`);
        }
      }
    }

    // 2. Co-host self-exclusion proof: if a peer star in JI-B' or SISHA is listed in cohostStarIds, it is also excluded from triggering supset_*
    for (const peerStar of ['van_khuc', 'ta_phu', 'kinh_duong', 'loc_ton', 'dia_kiep']) {
      if (peerStar === cand.starId) continue;
      const hostWithCohost = new Set([cand.starId, peerStar]);
      for (const kind of ['ji', 'sisha', 'sha']) {
        const cohostRes = evalSupSetMatch({
          kind,
          verb: 'gia',
          hostStarId: cand.starId,
          cohostStarIds: [peerStar],
          hostStars: hostWithCohost,
          oppositeStars: emptyZone,
          tamPhuongStars: hostWithCohost,
          target: cand.palace,
          active: allActive,
        });
        assert.equal(
          cohostRes.result,
          'NO_MATCH',
          `${cand.unitId} host "${cand.starId}" + cohost "${peerStar}" must self-exclude both from supset_${kind}`,
        );
      }
    }

    // 3. Synthetic full-chart evaluateSupportingPendingUnit proof:
    // On a synthetic chart where ONLY the host star occupies the target palace (and all other palaces are empty),
    // any condition-mode supset_* unit must evaluate to NO_MATCH (never MATCH), and any exclusion/softening-mode supset_* unit must NOT be EXCLUDED.
    const usableBranch = cand.starId === 'da_la' || cand.starId === 'kinh_duong' ? 5 : 3;
    const synthChart = buildSyntheticSoloHostChart({
      hostStarId: cand.starId,
      targetPalace: cand.palace,
      branchId: usableBranch,
    });
    const synthEval = evaluateSupportingPendingUnit({
      p2Unit: cand.conditionsAndExceptions.p2Unit,
      chart: synthChart,
      active: allActive,
    });

    if (
      cand.unitId === 'P2:loc_ton:quan_loc:1'
      || cand.unitId === 'P2:thien_ma:phu_the:2'
      || cand.unitId === 'P2:van_xuong:dien_trach:1'
      || cand.unitId === 'P2:da_la:thien_di:1'
    ) {
      // Condition-mode supset_ji / adverse tail required for MATCH -> solo host must be NO_MATCH
      assert.equal(
        synthEval.status,
        'NO_MATCH',
        `${cand.unitId} solo host synthetic chart must evaluate to NO_MATCH (never self-satisfy condition)`,
      );
    } else {
      // Exclusion / softening supset_* or brightness at Thìn (branch 5 = 入廟 for da_la/kinh_duong) -> solo host is never EXCLUDED by its own star
      assert.equal(
        synthEval.status,
        'MATCH',
        `${cand.unitId} solo host synthetic chart must evaluate to MATCH (never self-exclude on ${cand.starId})`,
      );
    }
  }
});

test('SA-03: closeDecisions() prerequisite closure drops all SUPSET keys when SUP-ZONE is absent and unlocks Sub-Waves DE-1 (10), DE-2 (4), and DE-3 (2) cleanly', () => {
  const batchD = readJson(BATCH_D_REL);
  const batchE = readJson(BATCH_E_REL);
  const allCandidates = [...batchD.candidates, ...batchE.candidates];

  // 1. Adopting MDC-SUPSET/1 alone without MDC-SUPCTX/1#SUP-ZONE closes to empty set
  const supsetOnlyClosed = closeDecisions([
    SUPSET_DECISION_KEYS.SUP_JI,
    SUPSET_DECISION_KEYS.SUP_SISHA,
    SUPSET_DECISION_KEYS.SUP_SHA,
  ]);
  assert.equal(supsetOnlyClosed.size, 0, 'closeDecisions(MDC-SUPSET/1) without SUP-ZONE must be empty');

  // 2. Adopting SUPSET + SUP-SOLO + SUP-EX1 + SUP-BR without SUP-ZONE still drops all SUPSET keys and SUP-EX1
  const withoutSupZoneClosed = closeDecisions([
    DK.SUP_BR,
    DK.SUP_EX1,
    DK.SUP_SOLO,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
  ]);
  assert.deepEqual([...withoutSupZoneClosed].sort(), [DK.SUP_BR, DK.SUP_SOLO].sort());

  const gateWithoutZone = checkSupSetGate([DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA], withoutSupZoneClosed);
  assert.equal(gateWithoutZone.ok, false);

  // Verify 0/16 cohorts unlock or evaluate past UNRESOLVED when SUP-ZONE is absent
  let unlockedWithoutZone = 0;
  for (const cand of allCandidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const posCtrl = Object.values(cand.witnesses.engineCastControls)[0];
    const chart = cachedChartOf(posCtrl.input);
    const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: withoutSupZoneClosed });
    assert.equal(res.status, 'UNRESOLVED', `${cand.unitId} must fail closed UNRESOLVED when SUP-ZONE is absent`);
    if (p2Unit.requiredDecisions.every((k) => withoutSupZoneClosed.has(k))) {
      unlockedWithoutZone += 1;
    }
  }
  assert.equal(unlockedWithoutZone, 0, '0/16 cohorts may unlock without MDC-SUPCTX/1#SUP-ZONE');

  // 3. Sub-Wave DE-1: adopting MDC-SUPCTX/1 + MDC-SUPSET/1 (without MDC-SUPBR/1) unlocks exactly the 10 pure-J2 DE-1 cohorts (plus authority on the 2 DE-3 non-J2 cohorts)
  const de1Active = closeDecisions([
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_EX1,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
  ]);
  const de1PureJ2Unlocked = allCandidates
    .filter((c) => c.sourceProvenance.sourceId === 'TOAN_THU_J2')
    .filter((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions.every((k) => de1Active.has(k)))
    .map((c) => c.unitId);
  assert.deepEqual(de1PureJ2Unlocked, [...EXPECTED_SUBWAVE_DE1]);

  // Verify the 4 DE-2 Trio cohorts stay fail-closed UNRESOLVED under de1Active because MDC-SUPBR/1#SUP-BR is absent
  for (const trioUnitId of EXPECTED_SUBWAVE_DE2) {
    const cand = allCandidates.find((c) => c.unitId === trioUnitId);
    assert.ok(cand);
    const posCtrl = Object.values(cand.witnesses.engineCastControls)[0];
    const res = evaluateSupportingPendingUnit({
      p2Unit: cand.conditionsAndExceptions.p2Unit,
      chart: cachedChartOf(posCtrl.input),
      active: de1Active,
    });
    assert.equal(res.status, 'UNRESOLVED', `DE-2 Trio cohort ${trioUnitId} must stay UNRESOLVED without SUP-BR`);
  }

  // 4. Sub-Wave DE-2: adding MDC-SUPBR/1#SUP-BR unlocks the 4 pure-J2 Trio cohorts (total 14 pure-J2 cohorts across 14 cells)
  const de2Active = closeDecisions([...de1Active, DK.SUP_BR]);
  const de2NewlyUnlockedPureJ2 = allCandidates
    .filter((c) => c.sourceProvenance.sourceId === 'TOAN_THU_J2')
    .filter(
      (c) =>
        c.conditionsAndExceptions.p2Unit.requiredDecisions.every((k) => de2Active.has(k))
        && !c.conditionsAndExceptions.p2Unit.requiredDecisions.every((k) => de1Active.has(k)),
    )
    .map((c) => c.unitId);
  assert.deepEqual(de2NewlyUnlockedPureJ2, [...EXPECTED_SUBWAVE_DE2]);

  // 5. Sub-Wave DE-3: the 2 non-J2 thien_ma:phu_the cohorts share cell thien_ma:phu_the with structurally disjoint predicates
  const de3Cohorts = allCandidates.filter((c) => c.sourceProvenance.sourceId !== 'TOAN_THU_J2');
  assert.deepEqual(de3Cohorts.map((c) => c.unitId), [...EXPECTED_SUBWAVE_DE3]);
  assert.equal(de3Cohorts[0].sourceProvenance.sourceId, 'TOAN_THU_J3');
  assert.equal(de3Cohorts[1].sourceProvenance.sourceId, 'NAJ_W1_JUAN4_RESTORATION');

  // Verify every witness control across all 16 cohorts evaluates accurately under de2Active & live AUTHORITY_V2,
  // and fails closed to UNRESOLVED without SUPSET/SUPBR
  const liveCap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(liveCap);
  const closedWithoutTier1 = new Set([...liveActive].filter(
    (k) => ![DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA].includes(k),
  ));

  for (const cand of allCandidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    for (const [ctrlKey, ctrl] of Object.entries(cand.witnesses.engineCastControls)) {
      const chart = cachedChartOf(ctrl.input);
      const closedRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: closedWithoutTier1 });
      assert.equal(closedRes.status, 'UNRESOLVED', `${cand.unitId} [${ctrlKey}] must fail closed without Tier-1 keys`);

      const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: liveActive });
      assert.equal(
        liveRes.status,
        cand.witnesses.expectedStatusesUnderRequiredDecisions[ctrlKey],
        `${cand.unitId} [${ctrlKey}] mismatch under live AUTHORITY_V2`,
      );

      const unlockedRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: de2Active });
      assert.equal(
        unlockedRes.status,
        cand.witnesses.expectedStatusesUnderRequiredDecisions[ctrlKey],
        `${cand.unitId} [${ctrlKey}] mismatch under closed active decisions`,
      );
    }
  }
});

test('SA-03: runSupportingBatchPreflight (preflightSupportingBatches) and checkMarkdownFile pass with 0 errors and 0 conflicts on Batch D, Batch E, and HANDOFF_ANTI_1_BATCH_DE.md', () => {
  const preflight = runSupportingBatchPreflight({
    repoRoot: ROOT,
    inputs: [BATCH_D_REL, BATCH_E_REL],
  });

  assert.equal(preflight.schema, 'b3.supporting-fast-lane-preflight/1');
  assert.equal(preflight.preflightValid, true);
  assert.equal(preflight.validationOk, true);
  assert.equal(preflight.hasConflicts, false);
  assert.equal(preflight.promotionAuthorized, true);
  assert.equal(preflight.promotionStatus, 'READY_FOR_ANTI1_EDITORIAL_REVIEW');
  assert.equal(preflight.publication, 'WITHHELD');
  assert.equal(preflight.registeredInV3Release, false);
  assert.equal(preflight.interpretationAllowed, false);

  assert.equal(preflight.summary.inputFileCount, 2);
  assert.equal(preflight.summary.candidateCount, 16);
  assert.equal(preflight.summary.distinctCellCount, 15);
  assert.equal(preflight.summary.cleanEvaluatableCount, 16);
  assert.equal(preflight.summary.partialUnresolvedCount, 0);
  assert.equal(preflight.summary.authorityUnlockedCount, 16);
  assert.equal(preflight.summary.validationErrorCount, 0);
  assert.equal(preflight.summary.conflictCount, 0);
  assert.deepEqual(preflight.errors, []);
  assert.deepEqual(preflight.conflicts, []);

  // Verify Anti-1 review package wrapper
  const pkg = buildAnti1ReviewPackage(preflight);
  assert.equal(pkg.schema, 'b3.anti1-supporting-review-package/1');
  assert.equal(pkg.preflightValid, true);
  assert.equal(pkg.promotionAuthorized, true);
  assert.equal(pkg.publication, 'WITHHELD');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.counts.candidates, 16);
  assert.equal(pkg.counts.distinctCells, 15);
  assert.equal(pkg.counts.validationErrors, 0);
  assert.equal(pkg.counts.conflicts, 0);

  // Verify Markdown link integrity on HANDOFF_ANTI_1_BATCH_DE.md
  const handoffAbs = path.join(ROOT, HANDOFF_REL);
  const brokenLinks = checkMarkdownFile(handoffAbs, ROOT);
  assert.deepEqual(brokenLinks, [], `HANDOFF_ANTI_1_BATCH_DE.md has broken links: ${JSON.stringify(brokenLinks)}`);
});
