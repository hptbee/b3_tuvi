import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { normalizedChartCastOf } from '../../../../../backend/src/routes/contextualRoutes.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  CLUSTER_DECISION_KEYS,
  CLUSTER_IDS_94,
  EXTENDED_BRIGHTNESS_NON_J2_STARS,
  HOA_LINH_CROSS_EDITION_TABLES,
  MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS,
  POST_1028_ACTIVE_SUPPORTING_KEYS,
  R1C_FEMALE_POLARITY_SPLIT_CELLS,
  compareHoaLinhBrightnessTables,
  compileAndEvaluateCluster94OrGated184Unit,
  evalCostarPairingLeaf,
  evalExtendedBrightnessLeaf,
  evalHaoIdentityLeaf,
  evalSpecialAuxVariantLeaf,
  verifyCostarClusterGeometryAcrossCastStates,
  verifyHaoRingGeometryAcrossBirthStates,
} from './cluster94InertEvaluator.mjs';
import {
  GOVERNANCE_LOCKS_21,
  MEMO_PATHS,
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  checkLfAndHygiene,
  verifyPhaseCPackage,
} from './build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Phase C — OD-DOM-CLUSTERS-94-01 (94 Cluster Cells) & Reconciled 184 Gated Cohort', () => {
  it('verifies deterministic packageSha256, 8 upstream SHA pins, 21 INERT locks, LF-only, and markdown links', () => {
    checkLfAndHygiene(__filename);
    const res = verifyPhaseCPackage({ checkDocs: true });
    assert.equal(res.ok, true);
    assert.equal(res.records184, 184);
    assert.equal(res.cluster94WitnessesVerified, 188);
    assert.equal(res.falseMatchCountPost1028, 0);
    assert.equal(res.haoGeometryStates, 1728);
    assert.equal(res.costarGeometryStates, 1440);

    const out = execFileSync(
      process.execPath,
      ['docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/build-and-verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    assert.equal(JSON.parse(out).ok, true);

    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    assert.equal(readme.includes(pkg.packageSha256), true);
    assert.equal(MEMO_PATHS.length, 6);
    for (const [k, v] of Object.entries(GOVERNANCE_LOCKS_21)) {
      assert.equal(pkg[k], v);
    }
  });

  it('Cluster 1 (OD-P2-HAO-01, 8 + 11 + 3 = 22 Hao cells): fails closed and proves 1,728-state Bác Sĩ geometry & 0 impossible hits', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    assert.deepEqual(pkg.setBasedReconciliation.haoCrossCutting22Reconciliation, {
      totalHaoCellsIn184: 22,
      inClusterHao8: 8,
      outside94MathematicallyImpossible11: 11,
      outside94NonHaoPrimaryGate3: 3,
    });

    const chart = castLocalChart({ name: 'hao-test', day: 1, month: 1, year: 1974, hour: 8, gender: -1 }).normalizedChart;
    const daiPal = 'menh';
    const otherPal = chart.palaces.find((p) => !p.stars.some((s) => s.starId === 'dai_hao')).functionId;

    const pos = evalHaoIdentityLeaf({ starId: 'dai_hao', target: daiPal, chart });
    assert.equal(pos.status, 'UNRESOLVED');
    assert.equal(pos.authorized, false);
    assert.equal(pos.reasons.includes('UNADOPTED_DOMAIN_GATE:OD-P2-HAO-01'), true);

    const neg = evalHaoIdentityLeaf({ starId: 'dai_hao', target: otherPal, chart });
    assert.equal(neg.status, 'NO_MATCH');
    assert.equal(neg.authorized, false);

    // Forged ownerAuthorized without adoptedClusterKeys Set still fails closed
    const forged = evalHaoIdentityLeaf({
      starId: 'dai_hao',
      target: daiPal,
      chart,
      authorityContext: { ownerAuthorized: true },
    });
    assert.equal(forged.status, 'UNRESOLVED');
    assert.equal(forged.authorized, false);

    for (const impCell of MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS) {
      const [starId, target] = impCell.split(':');
      const r = evalHaoIdentityLeaf({ starId, target, chart });
      assert.equal(r.status, 'UNRESOLVED');
      assert.equal(r.reachableInNatalEngine, false);
      assert.equal(r.reasons.includes('GATE-P2-HAO-IDENTITY-05:MATHEMATICALLY_UNREACHABLE_CLAUSE'), true);
    }

    const geom = verifyHaoRingGeometryAcrossBirthStates(normalizedChartCastOf);
    assert.equal(geom.ok, true);
    assert.equal(geom.statesChecked, 1728);
    assert.deepEqual(geom.distDaiTieu, [6]);
    assert.deepEqual(geom.distHaoLoc, [3]);
    assert.deepEqual(geom.distHaoKinh, [2, 4]);
    assert.deepEqual(geom.distHaoDa, [2, 4]);
  });

  it('Cluster 2 (OD-COSTAR-PAIRING-01, 46 cells / 48 units): fails closed and verifies Khôi-Việt / Tả-Hữu / Xương-Khúc / Không-Kiếp geometry', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    assert.equal(pkg.setBasedReconciliation.cluster94Partition.byClusterCells.CLUSTER_COSTAR_PAIRING, 46);
    assert.equal(pkg.setBasedReconciliation.cluster94Partition.byClusterActiveUnits.CLUSTER_COSTAR_PAIRING, 48);

    const chart = castLocalChart({ name: 'costar-test', day: 5, month: 4, year: 1988, hour: 0, gender: 1 }).normalizedChart;
    const kkPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dia_khong')).functionId;
    const res = evalCostarPairingLeaf({
      starId: 'dia_khong',
      target: kkPal,
      pairStars: ['dia_khong', 'dia_kiep'],
      chart,
      unresolvedGates: ['OD-Q1-COSTAR-01'],
    });
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.authorized, false);
    assert.equal(res.reasons.includes('UNADOPTED_DOMAIN_GATE:OD-COSTAR-PAIRING-01'), true);
    assert.equal(res.pairGeometry.known, true);

    const geom = verifyCostarClusterGeometryAcrossCastStates(normalizedChartCastOf);
    assert.equal(geom.ok, true);
    assert.equal(geom.statesChecked, 1440);
    assert.equal(geom.khoiVietCohostCount, 0);
    assert.deepEqual(geom.khoiVietDeltas, [2, 6, 8, 10]);
    assert.deepEqual(geom.taHuuCohosts, [2, 8]);
    assert.deepEqual(geom.xuongKhucCohosts, [2, 8]);
    assert.deepEqual(geom.khongKiepCohosts, [6, 12]);
  });

  it('Cluster 3 (OD-SUPBR-EXT-01, 26 cells): discloses Qing/Ming/W17 clashes and closes post-#1028 or-branch bypasses', () => {
    assert.equal(EXTENDED_BRIGHTNESS_NON_J2_STARS.length, 5);
    assert.equal(Object.isFrozen(HOA_LINH_CROSS_EDITION_TABLES), true);

    const clashBranches = [];
    for (let b = 1; b <= 12; b++) {
      const cmp = compareHoaLinhBrightnessTables('linh_tinh', b);
      assert.equal(cmp.ok, true);
      assert.equal(cmp.status, 'CONTESTED_UNRESOLVED');
      if (cmp.mingVsQingConflict) clashBranches.push(b);
    }
    assert.deepEqual(clashBranches, [2, 4, 5, 8, 9, 10, 12]);

    // Explicitly prove hoa_tinh:no_boc and linh_tinh:dien_trach evaluate UNRESOLVED under post-#1028 active scope-003!
    const w14p = JSON.parse(
      fs.readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json'),
        'utf8',
      ),
    );
    const post1028Active = new Set(POST_1028_ACTIVE_SUPPORTING_KEYS);
    assert.equal(post1028Active.has(DK.SUP_XIANGSHENG), false);
    assert.equal(post1028Active.size, SUPPORTING_REACHABLE_DECISION_KEYS.length - 1);

    for (const uid of ['P2:hoa_tinh:no_boc:1', 'P2:linh_tinh:dien_trach:1']) {
      const cohort = w14p.cohorts.find((c) => c.unitId === uid);
      assert.ok(cohort, `Missing ${uid}`);
      const posInp = cohort.engineCastControls.positive.input;
      const chart = normalizedChartCastOf({ name: 'or-guard', ...posInp }).chart;

      // Raw supportingPendingEval sees MATCH on the or-branch once scope-003 is active:
      const rawEval = evaluateSupportingPendingUnit({ p2Unit: cohort.p2Unit, chart, active: post1028Active });
      assert.equal(rawEval.status, 'MATCH');

      // Phase C cluster compiler MUST override to UNRESOLVED under OD-SUPBR-EXT-01:
      const compiledEval = compileAndEvaluateCluster94OrGated184Unit({
        cell: `${cohort.starId}:${cohort.palace}`,
        starId: cohort.starId,
        target: cohort.palace,
        clusterId: 'CLUSTER_EXTENDED_BRIGHTNESS',
        p2Unit: cohort.p2Unit,
        chart,
        active: post1028Active,
      });
      assert.equal(compiledEval.status, 'UNRESOLVED');
      assert.equal(compiledEval.authorized, false);
      assert.equal(compiledEval.reasons.includes('CLUSTER_OR_EXTERNAL_GATE_OVERRIDES_OR_BRANCH'), true);
      assert.equal(compiledEval.reasons.includes('UNADOPTED_DOMAIN_GATE:OD-SUPBR-EXT-01'), true);
    }

    const chartSample = castLocalChart({ name: 'ext-br', day: 15, month: 4, year: 1988, hour: 12, gender: 1 }).normalizedChart;
    const htPal = chartSample.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_tinh')).functionId;
    const direct = evalExtendedBrightnessLeaf({ starId: 'hoa_tinh', target: htPal, chart: chartSample });
    assert.equal(direct.status, 'UNRESOLVED');
    assert.equal(direct.reasons.includes('BRIGHTNESS_NO_J2_TABLE:HOA_TINH'), true);
  });

  it('Cluster 4 (OD-SPEC-AUX-VAR-01, 14 cells / 14 active units): fails closed and flags 6 R1C female polarity splits', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    assert.equal(pkg.setBasedReconciliation.cluster94Partition.byClusterCells.CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS, 14);
    assert.equal(pkg.setBasedReconciliation.cluster94Partition.byClusterActiveUnits.CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS, 14);
    assert.equal(R1C_FEMALE_POLARITY_SPLIT_CELLS.length, 6);

    const chart = castLocalChart({ name: 'spec-aux', day: 15, month: 4, year: 1988, hour: 12, gender: -1 }).normalizedChart;
    const daoPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'dao_hoa')).functionId;
    const res = evalSpecialAuxVariantLeaf({ starId: 'dao_hoa', target: daoPal, chart });
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.authorized, false);
    assert.equal(res.reasons.includes('UNADOPTED_DOMAIN_GATE:OD-SPEC-AUX-VAR-01'), true);
  });

  it('Reconciles exact 94 + 90 = 184 cells (96 + 91 = 187 active units), zero double counting, and 184/184 classical source links', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const rec = pkg.setBasedReconciliation;
    assert.equal(rec.canonical948Total, 948);
    assert.equal(rec.overlapAmongReleasedTier1Gated, 0);
    assert.equal(rec.cluster94Partition.totalClusterCells + rec.nonCluster90Partition.totalNonClusterCells, 184);
    assert.equal(rec.cluster94Partition.totalClusterActiveUnits + rec.nonCluster90Partition.totalNonClusterActiveUnits, 187);
    assert.deepEqual(rec.preparedCohorts105Reconciliation.breakdown, {
      released: 20,
      tier1: 24,
      cluster94: 48,
      nonCluster90: 8,
    });
    assert.equal(pkg.records184.length, 184);
    const seen = new Set();
    for (const r of pkg.records184) {
      assert.equal(seen.has(r.cell), false);
      seen.add(r.cell);
      assert.equal(r.sourceLinks.length > 0, true);
      if (r.inCluster94) {
        assert.equal(CLUSTER_IDS_94.includes(r.clusterId), true);
        assert.equal(r.clusterDecisionKey, CLUSTER_DECISION_KEYS[r.clusterId]);
        assert.equal(r.witnessVerification.positiveCastVerified, true);
        assert.equal(r.witnessVerification.negativeCastVerified, true);
      }
      for (const u of r.compiledUnitChecks) {
        assert.notEqual(u.emptyAuthorityStatus, 'MATCH');
        assert.notEqual(u.post1028AuthorityStatus, 'MATCH');
      }
    }
  });
});
