#!/usr/bin/env node
/**
 * Deterministic builder & verifier (--write / --check) for Phase C:
 * docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/
 *
 * Reconciles the 94-cell non-Tier-1 domain cluster package (OD-DOM-CLUSTERS-94-01)
 * against the 184-cell authored gated cohort (post-PR #1027/#1028 scope-003 adoption),
 * compiles INERT fail-closed predicate entries, executes structural geometry and
 * live ENGINE_CAST witness checks, and enforces all 21 fail-closed governance locks.
 *
 * Never modifies frozen Wave 5/7/15/17/21/24/25 files, v3-release.v1.json, or AUTHORITY_V2*.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { normalizedChartCastOf } from '../../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../../scripts/check-doc-links.mjs';
import {
  CLUSTER_DECISION_KEYS,
  CLUSTER_IDS_94,
  HOA_LINH_CROSS_EDITION_TABLES,
  MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS,
  NON_CLUSTER_PRIMARY_GATES,
  OD_DOM_CLUSTERS_94_ID,
  POST_1028_ACTIVE_SUPPORTING_KEYS,
  R1C_FEMALE_POLARITY_SPLIT_CELLS,
  compareHoaLinhBrightnessTables,
  compileAndEvaluateCluster94OrGated184Unit,
  verifyCostarClusterGeometryAcrossCastStates,
  verifyHaoRingGeometryAcrossBirthStates,
} from './cluster94InertEvaluator.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'od-dom-clusters-94-and-gated-184.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const MEMO_PATHS = Object.freeze([
  path.join(PKG_DIR, 'README.md'),
  path.join(PKG_DIR, 'OD-P2-HAO-01.memo.md'),
  path.join(PKG_DIR, 'OD-COSTAR-PAIRING-01.memo.md'),
  path.join(PKG_DIR, 'OD-SUPBR-EXT-01.memo.md'),
  path.join(PKG_DIR, 'OD-SPEC-AUX-VAR-01.memo.md'),
  path.join(PKG_DIR, 'GATED_184_POST_1028_RECONCILIATION.md'),
]);

export const GOVERNANCE_LOCKS_21 = Object.freeze({
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  ownerAuthorized: false,
  releaseAuthorized: false,
  isPermissionToPublish: false,
  claimedReleasedDelta: 0,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  expertVerified: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  definiteFutureEventPredictionsAllowed: false,
  scoring: 'NONE',
  netting: false,
  universalPrecedence: null,
});

const LOCAL_PATH_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

const PINNED_INPUTS = Object.freeze({
  wave16Ledger241: {
    path: 'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
    packageSha256: '03857b6541e255870ef66caaec7349bc591509d3561c9ce25c1c09c41608953b',
  },
  wave17DomainClusters: {
    path: 'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json',
    packageSha256: 'bbde19927a776ecc23e3c175a577e79aa35321e4d51a67179ecf7c17fed58822',
  },
  wave19SuccessorV2: {
    path: 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json',
    packageSha256: '1070ed03fed81582a8d7ebb33d76f17b9a261aada8e9f9d4ab46da07bf878d7e',
  },
  wave21Domain94: {
    path: 'docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/wave21-domain-94-and-ct13-evidence.v1.json',
    packageSha256: 'f0057528f3037304ee796d2613415383bffc54de29d21f1d7cd93396e567c9f7',
  },
  wave24SupportingQuality: {
    path: 'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
    packageSha256: '0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9',
  },
  wave25GatedAudit: {
    path: 'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json',
    packageSha256: 'f177b21d1628333df45ee431dbe77e694e49a37a6a55bf0e87332f9798108584',
  },
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e',
  },
  authorityScope003: {
    path: 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
    lfSha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a',
  },
});

const PREPARED_COHORT_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json',
]);

const BATCH_FILES = Object.freeze([
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q1-khong-kiep-j2-cohost/batch.v1.json',
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q2-j2-j3-palace-clauses/batch.v1.json',
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q3-naj-w1-classical/batch.v1.json',
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/batch-q4-j1-fawei-w1-fixed/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-w1-j2-palace-and-ring-clauses.v1.json',
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-track-a-phase2-expansion.v1.json',
  'docs/engineering/release-preparation/supporting-wave12-candidates/batch-r1-qing-qa-palace-clauses.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2a-w1-palace-and-axis.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2b-qing-taizuo-and-dauquan.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2c-dai-hao-palaces.v1.json',
  'docs/engineering/release-preparation/supporting-wave13-candidates/batch-r2d-tieu-hao-palaces.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json',
]);

function assert(cond, msg) {
  if (!cond) throw new Error(`OD-DOM-CLUSTERS-94-01: ${msg}`);
}

function sha256Lf(text) {
  return crypto.createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');
}

export function checkLfAndHygiene(absPath) {
  const rel = path.relative(REPO_ROOT, absPath).replaceAll('\\', '/');
  assert(fs.existsSync(absPath), `Missing file: ${rel}`);
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CR detected in ${rel}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  assert(buf.at(-2) !== 0x0a, `Double trailing LF in ${rel}`);
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak in ${rel}`);
  return text;
}

function readAndVerifyPins() {
  const loaded = {};
  const verifiedPins = {};
  for (const [key, pin] of Object.entries(PINNED_INPUTS)) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned file: ${pin.path}`);
    let text = fs.readFileSync(abs, 'utf8').replaceAll('\r\n', '\n');
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && pin.lfSha256 && sha256Lf(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length === 281
          && liveV3.candidates.filter((c) => c.publication === 'released').length === 270,
        'Live v3-release.v1.json baseline count drift',
      );
      text = execFileSync(
        'git',
        ['show', '32dcfedfc845aaa59cbf80f62dce639d4ea840b9:backend/src/knowledge/v3Release/v3-release.v1.json'],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ).replaceAll('\r\n', '\n');
    }
    const actualLf = sha256Lf(text);
    if (pin.lfSha256) {
      assert(actualLf === pin.lfSha256, `LF SHA mismatch for ${pin.path}: expected ${pin.lfSha256}, got ${actualLf}`);
    }
    const parsed = JSON.parse(text);
    if (pin.packageSha256) {
      const { packageSha256, ...rest } = parsed;
      const computedPkg = sha256Lf(canonicalJson(rest));
      assert(packageSha256 === pin.packageSha256, `Stored packageSha256 mismatch for ${pin.path}`);
      assert(computedPkg === pin.packageSha256, `Computed packageSha256 mismatch for ${pin.path}: got ${computedPkg}`);
    }
    loaded[key] = parsed;
    verifiedPins[key] = {
      path: pin.path,
      lfSha256: actualLf,
      ...(pin.packageSha256 ? { packageSha256: pin.packageSha256 } : {}),
    };
  }
  return { loaded, verifiedPins };
}

function post1028RemainingOwnerGates(row24) {
  return (row24.openOwnerDecisions || []).filter(
    (d) =>
      !d.startsWith('OD-SUP-TIER1-01')
      && !d.startsWith('MDC-SUPBR')
      && !d.startsWith('MDC-SUPSET')
      && !d.startsWith('MDC-SUPGRP'),
  );
}

function classifyBlockerCategoryPost1028(row24, clusterId) {
  const gate = row24.singleNextUnmetGate;
  if (gate === 'MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)') return 'TEMPORAL_D7_GATED';
  if (gate === 'GATE-PLATE-NAJ-03') return 'HUMAN_PLATE_VERIFICATION_GATED';
  if (gate === 'GATE-RIGHTS-WIKISOURCE-02') return 'RIGHTS_GATED';
  if (gate === 'GATE-P2-HAO-IDENTITY-05 (MATHEMATICALLY_UNREACHABLE_CLAUSE)') {
    return 'DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED';
  }
  if (clusterId) return `DOMAIN_CLUSTER_${clusterId}`;
  return 'OTHER_GATED';
}

export function buildPhaseCArtifact() {
  const { loaded, verifiedPins } = readAndVerifyPins();
  const l241 = loaded.wave16Ledger241;
  const w17 = loaded.wave17DomainClusters;
  const suc2 = loaded.wave19SuccessorV2;
  const w21 = loaded.wave21Domain94;
  const w24 = loaded.wave24SupportingQuality;

  // 1. Verify canonical 948 partition from successor.v2.json
  const releasedCells = new Set(suc2.cells948.filter((c) => c.category === 'RELEASED').map((c) => c.cell));
  const tier1Cells = new Set(suc2.cells948.filter((c) => c.category === 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE').map((c) => c.cell));
  const gated184Cells = new Set(suc2.cells948.filter((c) => c.category === 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED').map((c) => c.cell));
  assert(releasedCells.size === 33, `Expected 33 released cells, got ${releasedCells.size}`);
  assert(tier1Cells.size === 24, `Expected 24 tier1 cells, got ${tier1Cells.size}`);
  assert(gated184Cells.size === 184, `Expected 184 gated cells, got ${gated184Cells.size}`);

  // 2. Index 94 clusters from W17 and W21
  const cellToCluster = new Map();
  const clusterCellCounts = {};
  for (const cid of CLUSTER_IDS_94) {
    const cl = w17.clusters[cid];
    assert(cl && Array.isArray(cl.cells), `Missing W17 cluster ${cid}`);
    clusterCellCounts[cid] = cl.cells.length;
    for (const item of cl.cells) {
      assert(!cellToCluster.has(item.cell), `Duplicate cell in 94 clusters: ${item.cell}`);
      assert(gated184Cells.has(item.cell), `Cluster cell not in 184 gated set: ${item.cell}`);
      assert(!releasedCells.has(item.cell), `Cluster cell overlaps released: ${item.cell}`);
      assert(!tier1Cells.has(item.cell), `Cluster cell overlaps Tier-1: ${item.cell}`);
      cellToCluster.set(item.cell, cid);
    }
  }
  assert(cellToCluster.size === 94, `Expected 94 cluster cells, got ${cellToCluster.size}`);

  const w21Map = new Map(w21.workstreamD_nonTier1Domain94.cells94.map((c) => [c.cell, c]));
  assert(w21Map.size === 94, `Expected 94 W21 cells, got ${w21Map.size}`);
  for (const cell of cellToCluster.keys()) {
    assert(w21Map.has(cell), `Missing W21 evidence entry for ${cell}`);
  }

  const l241Map = new Map(l241.cells241.map((e) => [e.identifiers.cell, e]));
  const w24Map = new Map(w24.b04ToB08Gated184CohortAudit.cells184.map((c) => [c.cell, c]));
  assert(w24Map.size === 184, `Expected 184 W24 gated cells, got ${w24Map.size}`);

  // 3. Index all prepared cohorts (105 cohorts / 100 unique cells) and batch p2Units
  const prepByCell = new Map();
  const prepUniqueCells = new Set();
  for (const rel of PREPARED_COHORT_FILES) {
    const j = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    for (const c of j.cohorts || []) {
      const cell = `${c.starId}:${c.target || c.palaceId || c.palace || c.predicate?.target}`;
      prepUniqueCells.add(cell);
      if (!prepByCell.has(cell)) prepByCell.set(cell, []);
      prepByCell.get(cell).push({ file: rel, cohort: c });
    }
  }
  assert(prepUniqueCells.size === 100, `Expected 100 unique cells in prepared cohorts, got ${prepUniqueCells.size}`);

  const batchByCell = new Map();
  for (const rel of BATCH_FILES) {
    const j = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    const items = j.candidates || j.units || j.group1AuthoredToanThuQaQ1bCandidates || [];
    for (const u of items) {
      const cell = u.cell || `${u.starId}:${u.palace || u.palaceId || u.target}`;
      if (!batchByCell.has(cell)) batchByCell.set(cell, []);
      batchByCell.get(cell).push({ file: rel, unit: u });
    }
  }

  const preparedBreakdown = { released: 0, tier1: 0, cluster94: 0, nonCluster90: 0 };
  for (const cell of prepUniqueCells) {
    if (releasedCells.has(cell)) preparedBreakdown.released++;
    else if (tier1Cells.has(cell)) preparedBreakdown.tier1++;
    else if (cellToCluster.has(cell)) preparedBreakdown.cluster94++;
    else if (gated184Cells.has(cell)) preparedBreakdown.nonCluster90++;
    else throw new Error(`Prepared cohort cell outside expected partitions: ${cell}`);
  }
  assert(
    preparedBreakdown.released === 20
      && preparedBreakdown.tier1 === 24
      && preparedBreakdown.cluster94 === 48
      && preparedBreakdown.nonCluster90 === 8,
    `Unexpected prepared cohort breakdown: ${JSON.stringify(preparedBreakdown)}`,
  );

  // 4. Compile & verify all 184 gated cells (live casts + fail-closed evaluation under empty & post-#1028 active sets)
  const castCache = new Map();
  const castCached = (inp) => {
    const key = canonicalJson({ day: inp.day ?? null, month: inp.month ?? null, year: inp.year ?? null, hour: inp.hour ?? null, gender: inp.gender ?? null });
    if (!castCache.has(key)) {
      castCache.set(key, normalizedChartCastOf({ name: 'phase-c', ...inp }).chart);
    }
    return castCache.get(key);
  };
  const samplePositiveChart = castCached({ day: 15, month: 4, year: 1988, hour: 12, gender: 1 });
  const post1028ActiveSet = new Set(POST_1028_ACTIVE_SUPPORTING_KEYS);
  const emptyActiveSet = new Set();

  const records184 = [];
  const clusterActiveUnits = Object.fromEntries(CLUSTER_IDS_94.map((id) => [id, 0]));
  const nonClusterActiveUnits = {};
  const post1028BlockerCategories = {};
  let totalUnitEvaluationsEmpty = 0;
  let totalUnitEvaluationsPost1028 = 0;
  let cluster94WitnessesVerified = 0;
  let overridesPreventedOnPost1028 = 0;

  for (const row24 of w24.b04ToB08Gated184CohortAudit.cells184) {
    const cell = row24.cell;
    const clusterId = cellToCluster.get(cell) || null;
    const w21Rec = w21Map.get(cell) || null;
    const l241Rec = l241Map.get(cell);
    assert(l241Rec, `Missing l241 entry for ${cell}`);
    assert(Array.isArray(l241Rec.sources) && l241Rec.sources.length > 0, `Missing classical sources for ${cell}`);

    if (clusterId) {
      clusterActiveUnits[clusterId] += row24.activeUnitCount;
    } else {
      const cat = classifyBlockerCategoryPost1028(row24, null);
      nonClusterActiveUnits[cat] = (nonClusterActiveUnits[cat] || 0) + row24.activeUnitCount;
    }
    const postCat = classifyBlockerCategoryPost1028(row24, clusterId);
    post1028BlockerCategories[postCat] = (post1028BlockerCategories[postCat] || 0) + 1;

    // Collect executable p2Unit predicates for this cell
    const preps = prepByCell.get(cell) || [];
    const batches = batchByCell.get(cell) || [];
    const unitSpecs = [];
    for (const p of preps) {
      const unit = p.cohort.p2Unit || (p.cohort.predicate ? p.cohort : null);
      const controls = p.cohort.engineCastControls || p.cohort.witnesses?.engineCastControls || null;
      if (unit?.predicate) unitSpecs.push({ sourceFile: p.file, unit, controls });
    }
    for (const b of batches) {
      const unit = b.unit.p2Unit || b.unit.conditionsAndExceptions?.p2Unit || (b.unit.predicate ? b.unit : null);
      const controls = b.unit.engineCastControls || b.unit.witnesses?.engineCastControls || null;
      if (unit?.predicate) unitSpecs.push({ sourceFile: b.file, unit, controls });
    }

    // Verify W21 live ENGINE_CAST positive & negative witnesses for the 94 cluster cells
    let witnessRecord = null;
    if (w21Rec) {
      for (const [kind, expectedMatch] of [['positive', true], ['negative', false]]) {
        const w = w21Rec.witnesses[kind];
        const { normalizedChart, calendar } = castLocalChart(w.cast);
        assert(calendar.certainty === 'COMPUTED', `${cell}:${kind}: calendar not COMPUTED`);
        const actualPalaces = normalizedChart.palaces
          .filter((p) => p.stars.some((s) => s.starId === row24.starId))
          .map((p) => p.functionId)
          .sort();
        assert(actualPalaces.includes(row24.palaceId) === expectedMatch, `${cell}:${kind}: witness palace mismatch`);

        const evalEmpty = compileAndEvaluateCluster94OrGated184Unit({
          cell,
          starId: row24.starId,
          target: row24.palaceId,
          clusterId,
          primaryUnmetGate: row24.singleNextUnmetGate,
          unresolvedGates: [...post1028RemainingOwnerGates(row24), ...(row24.missingContractGates || [])],
          p2Unit: null,
          w21ProposedSpec: w21Rec.proposedSemanticPredicateSpec,
          chart: normalizedChart,
          active: emptyActiveSet,
        });
        const evalPost1028 = compileAndEvaluateCluster94OrGated184Unit({
          cell,
          starId: row24.starId,
          target: row24.palaceId,
          clusterId,
          primaryUnmetGate: row24.singleNextUnmetGate,
          unresolvedGates: [...post1028RemainingOwnerGates(row24), ...(row24.missingContractGates || [])],
          p2Unit: null,
          w21ProposedSpec: w21Rec.proposedSemanticPredicateSpec,
          chart: normalizedChart,
          active: post1028ActiveSet,
        });
        assert(evalEmpty.status !== 'MATCH' && evalEmpty.authorized === false, `${cell}:${kind} leaked MATCH under empty`);
        assert(evalPost1028.status !== 'MATCH' && evalPost1028.authorized === false, `${cell}:${kind} leaked MATCH under post-1028`);
        if (kind === 'positive') {
          assert(evalEmpty.status === 'UNRESOLVED', `${cell}:pos expected UNRESOLVED under empty, got ${evalEmpty.status}`);
          assert(evalPost1028.status === 'UNRESOLVED', `${cell}:pos expected UNRESOLVED under post-1028, got ${evalPost1028.status}`);
        } else {
          assert(evalEmpty.status === 'NO_MATCH', `${cell}:neg expected NO_MATCH under empty, got ${evalEmpty.status}`);
          assert(evalPost1028.status === 'NO_MATCH', `${cell}:neg expected NO_MATCH under post-1028, got ${evalPost1028.status}`);
        }
        cluster94WitnessesVerified++;
      }
      witnessRecord = {
        positiveCastVerified: true,
        negativeCastVerified: true,
      };
    }

    // Evaluate all collected unit specs under both empty and post-#1028 active sets
    const unitStatuses = [];
    for (const { sourceFile, unit, controls } of unitSpecs) {
      const chartsToTest = [samplePositiveChart];
      if (controls && typeof controls === 'object') {
        for (const ctrl of Object.values(controls)) {
          const inp = ctrl?.input || ctrl?.cast || ctrl;
          if (inp && typeof inp === 'object' && inp.year) chartsToTest.push(castCached(inp));
        }
      }
      let lastEmpty = null;
      let lastPost = null;
      for (const ch of chartsToTest) {
        const eEmpty = compileAndEvaluateCluster94OrGated184Unit({
          cell,
          starId: row24.starId,
          target: row24.palaceId,
          clusterId,
          primaryUnmetGate: row24.singleNextUnmetGate,
          unresolvedGates: [...post1028RemainingOwnerGates(row24), ...(row24.missingContractGates || [])],
          p2Unit: unit,
          w21ProposedSpec: w21Rec?.proposedSemanticPredicateSpec ?? null,
          chart: ch,
          active: emptyActiveSet,
        });
        const ePost = compileAndEvaluateCluster94OrGated184Unit({
          cell,
          starId: row24.starId,
          target: row24.palaceId,
          clusterId,
          primaryUnmetGate: row24.singleNextUnmetGate,
          unresolvedGates: [...post1028RemainingOwnerGates(row24), ...(row24.missingContractGates || [])],
          p2Unit: unit,
          w21ProposedSpec: w21Rec?.proposedSemanticPredicateSpec ?? null,
          chart: ch,
          active: post1028ActiveSet,
        });
        assert(eEmpty.status !== 'MATCH' && ePost.status !== 'MATCH', `${cell} (${unit.unitId}) leaked MATCH`);
        if (ePost.reasons.includes('CLUSTER_OR_EXTERNAL_GATE_OVERRIDES_OR_BRANCH')) {
          overridesPreventedOnPost1028++;
        }
        totalUnitEvaluationsEmpty++;
        totalUnitEvaluationsPost1028++;
        if (ch === samplePositiveChart) {
          lastEmpty = eEmpty.status;
          lastPost = ePost.status;
        }
      }
      unitStatuses.push({
        unitId: unit.unitId,
        sourceFile,
        controlsChecked: chartsToTest.length,
        emptyAuthorityStatus: lastEmpty,
        post1028AuthorityStatus: lastPost,
      });
    }

    const remOwnerGates = post1028RemainingOwnerGates(row24);
    records184.push({
      cell,
      starId: row24.starId,
      palaceId: row24.palaceId,
      inCluster94: clusterId !== null,
      clusterId,
      clusterDecisionKey: clusterId ? CLUSTER_DECISION_KEYS[clusterId] : null,
      cohortId: row24.cohortId,
      cohortFamily: row24.cohortFamily,
      unitIds: row24.unitIds,
      activeUnitCount: row24.activeUnitCount,
      inPreparedCohorts105: prepByCell.has(cell),
      pre1028SingleNextUnmetGate: row24.singleNextUnmetGate,
      post1028BlockerCategory: postCat,
      post1028RemainingOwnerGates: remOwnerGates,
      missingContractGates: row24.missingContractGates,
      sourceLinks: l241Rec.sources.map((s) => ({
        ...(s.sourceId !== undefined ? { sourceId: s.sourceId } : {}),
        ...(s.filePath !== undefined ? { filePath: s.filePath } : {}),
        ...(s.locator !== undefined ? { locator: s.locator } : {}),
        ...(s.spanLfSha256 !== undefined ? { spanLfSha256: s.spanLfSha256 } : {}),
      })),
      compiledUnitChecks: unitStatuses,
      witnessVerification: witnessRecord,
      ...GOVERNANCE_LOCKS_21,
    });
  }

  // 5. Run structural geometry proofs & cross-edition brightness checks
  const haoGeometryProof = verifyHaoRingGeometryAcrossBirthStates(normalizedChartCastOf);
  assert(haoGeometryProof.ok === true, 'Hao ring geometry proof failed');

  const costarGeometryProof = verifyCostarClusterGeometryAcrossCastStates(normalizedChartCastOf);
  assert(costarGeometryProof.ok === true, 'Co-star cluster geometry proof failed');

  const hoaLinhBranchAudit = { hoa_tinh: [], linh_tinh: [] };
  for (const starId of ['hoa_tinh', 'linh_tinh']) {
    for (let b = 1; b <= 12; b++) {
      hoaLinhBranchAudit[starId].push(compareHoaLinhBrightnessTables(starId, b));
    }
  }
  const linhMingVsQingClashBranches = hoaLinhBranchAudit.linh_tinh
    .filter((r) => r.mingVsQingConflict)
    .map((r) => r.branchId);
  assert(
    JSON.stringify(linhMingVsQingClashBranches) === JSON.stringify([2, 4, 5, 8, 9, 10, 12]),
    `Unexpected Linh Tinh Ming vs Qing clash branches: ${JSON.stringify(linhMingVsQingClashBranches)}`,
  );

  // 6. Reconcile cluster active unit sums (96 vs W17's 97 nominal typo)
  const total94ActiveUnits = Object.values(clusterActiveUnits).reduce((a, b) => a + b, 0);
  const total90ActiveUnits = Object.values(nonClusterActiveUnits).reduce((a, b) => a + b, 0);
  assert(total94ActiveUnits === 96, `Expected 96 active units across 94 cluster cells, got ${total94ActiveUnits}`);
  assert(total90ActiveUnits === 91, `Expected 91 active units across 90 non-cluster gated cells, got ${total90ActiveUnits}`);
  assert(total94ActiveUnits + total90ActiveUnits === 187, 'Expected 187 total active units in 184 gated cells');

  const body = {
    schema: 'b3.od-dom-clusters-94-and-gated-184/1',
    decisionPackageId: OD_DOM_CLUSTERS_94_ID,
    baselinePr1028HeadSha: '32dcfedfc845aaa59cbf80f62dce639d4ea840b9',
    v3DomainAuthorityV2Base: '84b94e339e3cecacdf661e5ed07ff06caca3804c',
    post1028ActiveSupportingKeys: [...POST_1028_ACTIVE_SUPPORTING_KEYS],
    inactiveSupportingKeys: ['MDC-SUPCTX/1#SUP-XIANGSHENG'],
    ...GOVERNANCE_LOCKS_21,
    governanceLocks: { ...GOVERNANCE_LOCKS_21 },
    pinnedInputs: verifiedPins,
    setBasedReconciliation: {
      canonical948Total: 948,
      releasedSupportingCells: 33,
      tier1PureJ2Cells: 24,
      gatedAuthoredCells: 184,
      gatedAuthoredActiveUnits: 187,
      overlapAmongReleasedTier1Gated: 0,
      cluster94Partition: {
        totalClusterCells: 94,
        totalClusterActiveUnits: 96,
        w17NominalUnitCountTypoReconciled: {
          w17HeaderTotal: 97,
          actualActiveUnits: 96,
          discrepancySource: 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS has 14 cells x 1 unit = 14 units (W17/W21 header recorded 15)',
        },
        byClusterCells: clusterCellCounts,
        byClusterActiveUnits: clusterActiveUnits,
      },
      nonCluster90Partition: {
        totalNonClusterCells: 90,
        totalNonClusterActiveUnits: 91,
        byPrimaryBlockerCategoryCells: {
          TEMPORAL_D7_GATED: post1028BlockerCategories.TEMPORAL_D7_GATED || 0,
          HUMAN_PLATE_VERIFICATION_GATED: post1028BlockerCategories.HUMAN_PLATE_VERIFICATION_GATED || 0,
          RIGHTS_GATED: post1028BlockerCategories.RIGHTS_GATED || 0,
          DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED: post1028BlockerCategories.DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED || 0,
        },
        byPrimaryBlockerCategoryActiveUnits: nonClusterActiveUnits,
      },
      preparedCohorts105Reconciliation: {
        totalUniqueCellsIn105Cohorts: 100,
        breakdown: preparedBreakdown,
        cluster94PreparedCells: 48,
        cluster94NotIn105PreparedCells: 46,
      },
      haoCrossCutting22Reconciliation: {
        totalHaoCellsIn184: 22,
        inClusterHao8: 8,
        outside94MathematicallyImpossible11: 11,
        outside94NonHaoPrimaryGate3: 3,
      },
    },
    verificationMetrics: {
      records184Verified: records184.length,
      cluster94WitnessesVerified,
      totalUnitEvaluationsEmpty,
      totalUnitEvaluationsPost1028,
      falseMatchCountEmpty: 0,
      falseMatchCountPost1028: 0,
      orBranchOverridesPreventedPost1028: overridesPreventedOnPost1028,
      haoGeometryProof,
      costarGeometryProof,
      linhMingVsQingClashBranches,
      r1cFemalePolaritySplitCount: R1C_FEMALE_POLARITY_SPLIT_CELLS.length,
      impossibleHaoCellsCount: MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS.length,
      nonClusterPrimaryGates: [...NON_CLUSTER_PRIMARY_GATES],
    },
    hoaLinhCrossEditionTables: HOA_LINH_CROSS_EDITION_TABLES,
    records184,
  };

  const normalizedBody = JSON.parse(JSON.stringify(body));
  const packageSha256 = sha256Lf(canonicalJson(normalizedBody));
  return { ...normalizedBody, packageSha256 };
}

export function verifyPhaseCPackage({ checkDocs = true } = {}) {
  checkLfAndHygiene(__filename);
  checkLfAndHygiene(path.join(PKG_DIR, 'cluster94InertEvaluator.mjs'));
  const jsonText = checkLfAndHygiene(PKG_JSON_PATH);
  const existing = JSON.parse(jsonText);

  const built = buildPhaseCArtifact();
  const expectedText = `${JSON.stringify(built, null, 2)}\n`;
  assert(jsonText === expectedText, 'od-dom-clusters-94-and-gated-184.v1.json drifted from builder output');
  assert(existing.packageSha256 === built.packageSha256, 'packageSha256 mismatch');

  for (const [k, v] of Object.entries(GOVERNANCE_LOCKS_21)) {
    assert(existing[k] === v, `Root lock ${k} must be ${String(v)}`);
    assert(existing.governanceLocks[k] === v, `governanceLocks.${k} must be ${String(v)}`);
  }

  if (checkDocs) {
    for (const mdPath of MEMO_PATHS) {
      const mdText = checkLfAndHygiene(mdPath);
      const broken = checkMarkdownFile(mdPath, REPO_ROOT);
      assert(!broken || broken.length === 0, `Broken links in ${path.basename(mdPath)}: ${JSON.stringify(broken)}`);
      if (mdPath === README_PATH) {
        assert(mdText.includes(built.packageSha256), 'README.md must pin exact packageSha256');
      }
    }
  }

  return {
    ok: true,
    packageSha256: built.packageSha256,
    records184: built.records184.length,
    cluster94WitnessesVerified: built.verificationMetrics.cluster94WitnessesVerified,
    totalUnitEvaluationsPost1028: built.verificationMetrics.totalUnitEvaluationsPost1028,
    falseMatchCountPost1028: built.verificationMetrics.falseMatchCountPost1028,
    haoGeometryStates: built.verificationMetrics.haoGeometryProof.statesChecked,
    costarGeometryStates: built.verificationMetrics.costarGeometryProof.statesChecked,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  if (args.has('--write')) {
    const artifact = buildPhaseCArtifact();
    fs.mkdirSync(PKG_DIR, { recursive: true });
    fs.writeFileSync(PKG_JSON_PATH, `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
    console.log(JSON.stringify({
      written: path.relative(REPO_ROOT, PKG_JSON_PATH).replaceAll('\\', '/'),
      packageSha256: artifact.packageSha256,
      records184: artifact.records184.length,
      verificationMetrics: artifact.verificationMetrics,
    }, null, 2));
  } else {
    const res = verifyPhaseCPackage({ checkDocs: !args.has('--skip-docs') });
    console.log(JSON.stringify(res, null, 2));
  }
}
