import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  GOVERNANCE_LOCKS,
  HOA_TYPE_TO_SLOT,
  MAX_HOPS_DEFAULT,
  MAX_HOPS_MAX,
  MAX_HOPS_MIN,
  PHI_HOA_SLOTS,
  PHI_HOA_TYPES,
  SLOT_TO_HOA_TYPE,
  analyzePhiHoaStructuralRelations,
  classifyTuHoaRelations,
  detectLocTuyKyTau,
  oppositeBranch17,
  traceKyChuyenKy,
} from '../private/phiTinh/cyclesAndRelations.js';

import { DIA_CHI, THIEN_CAN } from '../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { carriersByProfile, createD3Hook } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { d7ConventionAdoption } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TEST_DIR, '..', '..');
const MODULE_FILE_PATH = path.join(REPO_ROOT, 'backend', 'private', 'phiTinh', 'cyclesAndRelations.js');
const VECTORS_JSON_PATH = path.join(
  REPO_ROOT,
  'docs',
  'engineering',
  'classical-source-research',
  'layer3-tuhoa-phitinh-test-vectors-v2',
  'tuhoa-phitinh-executable-vectors.json',
);

const vectorsDoc = JSON.parse(fs.readFileSync(VECTORS_JSON_PATH, 'utf8'));
const phiTinhVectors = vectorsDoc.bacPhaiPhiTinhExecutableVectors;

const KHAM_THIEN_18_SET = new Set([
  'tu_vi',
  'thien_co',
  'thai_duong',
  'vu_khuc',
  'thien_dong',
  'liem_trinh',
  'thien_phu',
  'thai_am',
  'tham_lang',
  'cu_mon',
  'thien_tuong',
  'thien_luong',
  'that_sat',
  'pha_quan',
  'ta_phu',
  'huu_bat',
  'van_xuong',
  'van_khuc',
]);

const FORBIDDEN_KEY_TOKENS = new Set([
  'score',
  'scores',
  'weight',
  'weights',
  'weighting',
  'rank',
  'ranks',
  'ranking',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'confidence',
  'strength',
  'netpolarity',
  'fortune',
  'meaning',
  'prose',
  'advice',
]);

function canonicalSortValue(val) {
  if (val && typeof val === 'object') {
    if (Array.isArray(val)) {
      return val.map(canonicalSortValue);
    }
    return Object.fromEntries(
      Object.keys(val)
        .sort()
        .map((k) => [k, canonicalSortValue(val[k])]),
    );
  }
  return val;
}

function sha256Canonical(val) {
  return createHash('sha256').update(JSON.stringify(canonicalSortValue(val)), 'utf8').digest('hex');
}

function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

function findForbiddenKeys(value, curPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findForbiddenKeys(item, `${curPath}[${idx}]`, out));
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const nextPath = `${curPath}.${key}`;
      const tokens = splitIdentifierTokens(key);
      if (FORBIDDEN_KEY_TOKENS.has(key.toLowerCase()) || tokens.some((tok) => FORBIDDEN_KEY_TOKENS.has(tok))) {
        out.push(`${nextPath} (${key})`);
      }
      findForbiddenKeys(child, nextPath, out);
    }
  }
  return out;
}

function assertDeepFrozenAndGoverned(value, label = 'output') {
  const walkFrozen = (node, p) => {
    if (node === null || typeof node !== 'object') return;
    assert.equal(Object.isFrozen(node), true, `${label} must be frozen at ${p}`);
    for (const key of Reflect.ownKeys(node)) {
      const desc = Object.getOwnPropertyDescriptor(node, key);
      if (desc && Object.hasOwn(desc, 'value')) {
        walkFrozen(desc.value, `${p}.${String(key)}`);
      }
    }
  };
  walkFrozen(value, '$');
  assert.equal(value.publication, 'WITHHELD', `${label}.publication must be WITHHELD`);
  assert.equal(value.editorialRelease, 'WITHHELD', `${label}.editorialRelease must be WITHHELD`);
  assert.equal(value.interpretationAllowed, false, `${label}.interpretationAllowed must be false`);
  assert.equal(value.runtimeActivated, false, `${label}.runtimeActivated must be false`);
  assert.equal(value.expertVerified, false, `${label}.expertVerified must be false`);
  assert.deepEqual(findForbiddenKeys(value), [], `${label} must contain zero forbidden evaluative keys`);
  assert.deepEqual(datedEventProblems(value), [], `${label} must pass datedEventProblems`);
}

function buildTestGraphForChart(chart, tuHoaProfileId, options = {}) {
  if (options.activateTemporal === true || options.d3NonNatalAuthorized === true) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
      edges: [],
    };
  }
  const schoolMode = options.schoolMode ?? 'BAC_PHAI_KHAM_THIEN';
  if (!['BAC_PHAI_KHAM_THIEN', 'BAC_PHAI_PHI_TINH_LAI'].includes(schoolMode)) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP',
      edges: [],
    };
  }
  if (!tuHoaProfileId || (!TU_HOA_PROFILE_IDS.includes(tuHoaProfileId) && !options.customProfileRows)) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE',
      edges: [],
    };
  }
  const starScopeMode =
    options.starScopeMode ??
    (schoolMode === 'BAC_PHAI_KHAM_THIEN' ? 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' : 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX');
  if (
    (schoolMode === 'BAC_PHAI_KHAM_THIEN' && starScopeMode !== 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET') ||
    (schoolMode === 'BAC_PHAI_PHI_TINH_LAI' && starScopeMode !== 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX')
  ) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'ERR_SCHOOL_SUBPROFILE_MIXING_FORBIDDEN',
      edges: [],
    };
  }
  if (schoolMode === 'BAC_PHAI_KHAM_THIEN' && (options.useTuanTriet === true || options.useBrightness === true)) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS',
      edges: [],
    };
  }

  const strictDisputeMode = options.strictDisputeMode === true;
  const omittedStarIds = new Set(options.omitStarIds ?? []);
  const birthYearStemIndex = chart.lunar.canIndex;
  const canDanIndex = (birthYearStemIndex * 2 + 2) % 10;
  const menhBranchId = chart.menhBranchId ?? chart.palaces.find((p) => p.functionId === 'menh').branchId;

  const starLocation = new Map();
  for (const p of chart.palaces) {
    for (const s of p.stars) {
      if (!s.starId || s.category === 'tu_hoa') continue;
      if (omittedStarIds.has(s.starId)) continue;
      if (starScopeMode === 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' && !KHAM_THIEN_18_SET.has(s.starId)) {
        continue;
      }
      starLocation.set(s.starId, { palace: p, star: s });
    }
  }

  const edges = [];
  for (let branchId = 1; branchId <= 12; branchId += 1) {
    const canIndex = (canDanIndex + ((branchId + 9) % 12)) % 10;
    const stemName = THIEN_CAN[canIndex];
    const forwardIdx = (((branchId - menhBranchId) % 12) + 12) % 12;
    const functionId = chart.palaces.find((p) => p.branchId === branchId)?.functionId ?? PALACE_FUNCTION_ORDER[forwardIdx];

    for (let slotIdx = 0; slotIdx < TU_HOA_SLOTS.length; slotIdx += 1) {
      const slot = TU_HOA_SLOTS[slotIdx];
      const hoaType = SLOT_TO_HOA_TYPE[slot];
      const byProfile = carriersByProfile(canIndex, slot);
      const isDisputed = new Set(Object.values(byProfile)).size > 1;
      const customCarrier = options.customProfileRows?.[stemName]?.[slotIdx];
      const starId = customCarrier ?? tuHoaCarrier(tuHoaProfileId, canIndex, slot);

      if (strictDisputeMode && isDisputed) {
        edges.push({
          sourceBranchId: branchId,
          sourceFunction: functionId,
          sourceCanIndex: canIndex,
          sourceStem: stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'UNRESOLVED_DISPUTED_STEM',
          d3CrossProfileDeterminate: false,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      if (starScopeMode === 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' && !KHAM_THIEN_18_SET.has(starId)) {
        edges.push({
          sourceBranchId: branchId,
          sourceFunction: functionId,
          sourceCanIndex: canIndex,
          sourceStem: stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'UNMAPPED_IN_KHAM_THIEN_CORE',
          d3CrossProfileDeterminate: !isDisputed,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      const loc = starLocation.get(starId);
      if (!loc) {
        edges.push({
          sourceBranchId: branchId,
          sourceFunction: functionId,
          sourceCanIndex: canIndex,
          sourceStem: stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'STAR_ABSENT_IN_CHART',
          d3CrossProfileDeterminate: !isDisputed,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      const targetBranchId = loc.palace.branchId;
      const tuHoaAxis =
        targetBranchId === branchId
          ? 'LY_TAM'
          : targetBranchId === oppositeBranch17(branchId)
            ? 'HUONG_TAM'
            : 'NONE';

      edges.push({
        sourceBranchId: branchId,
        sourceFunction: functionId,
        sourceCanIndex: canIndex,
        sourceStem: stemName,
        hoaType,
        hoaSlot: slot,
        starId,
        targetBranchId,
        targetFunction: loc.palace.functionId,
        tuHoaAxis,
        edgeStatus: 'RESOLVED',
        d3CrossProfileDeterminate: !isDisputed,
        targetAuxiliaryMetadata:
          starScopeMode === 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX'
            ? {
                brightness: loc.star.brightness ?? null,
                isTuan: Boolean(loc.palace.isTuan),
                isTriet: Boolean(loc.palace.isTriet),
              }
            : null,
      });
    }
  }

  return {
    ok: true,
    schoolMode,
    starScopeMode,
    tuHoaProfileId,
    edges,
    edgesSha256: sha256Canonical(edges),
  };
}

const castChartsById = new Map();
const khamGraphsById = new Map();
for (const rc of phiTinhVectors.phiHoaRealChartVectors) {
  const chart = castLocalChart(rc.birthInput).normalizedChart;
  assert.equal(chartDigest(chart), rc.chartDigest, `chartDigest mismatch for ${rc.chartId}`);
  const gKham = buildTestGraphForChart(chart, 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    starScopeMode: 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET',
  });
  assert.equal(gKham.edgesSha256, rc.khamThien18Expected.edgesSha256, `Kham Thien edgesSha256 mismatch for ${rc.chartId}`);
  castChartsById.set(rc.chartId, chart);
  khamGraphsById.set(rc.chartId, gKham);
}

test('module purity, exported constants, and oppositeBranch17 1-7 geometry', () => {
  const srcText = fs.readFileSync(MODULE_FILE_PATH, 'utf8');
  assert.equal(srcText.includes('\r'), false, 'cyclesAndRelations.js must use LF line endings');
  for (const [idx, line] of srcText.split('\n').entries()) {
    assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at line ${idx + 1}`);
  }
  for (const forbiddenToken of [
    'node:fs',
    'node:child_process',
    'node:http',
    'node:https',
    'node:net',
    'express',
    'fetch(',
    'process.env',
    'console.',
    'localStorage',
    'sessionStorage',
    'require(',
    'import(',
    'createRequire',
    'eval(',
    'new Function',
  ]) {
    assert.equal(srcText.includes(forbiddenToken), false, `Forbidden token ${forbiddenToken} in private module`);
  }

  assert.equal(Object.isFrozen(PHI_HOA_SLOTS), true);
  assert.equal(Object.isFrozen(PHI_HOA_TYPES), true);
  assert.equal(Object.isFrozen(SLOT_TO_HOA_TYPE), true);
  assert.equal(Object.isFrozen(HOA_TYPE_TO_SLOT), true);
  assert.equal(Object.isFrozen(GOVERNANCE_LOCKS), true);
  assert.equal(MAX_HOPS_DEFAULT, 12);
  assert.equal(MAX_HOPS_MIN, 1);
  assert.equal(MAX_HOPS_MAX, 24);

  const expectedPairs = [
    [1, 7],
    [2, 8],
    [3, 9],
    [4, 10],
    [5, 11],
    [6, 12],
    [7, 1],
    [8, 2],
    [9, 3],
    [10, 4],
    [11, 5],
    [12, 6],
  ];
  for (const [b, opp] of expectedPairs) {
    assert.equal(oppositeBranch17(b), opp, `${DIA_CHI[b]}(${b}) opposite should be ${DIA_CHI[opp]}(${opp})`);
    assert.equal(oppositeBranch17(oppositeBranch17(b)), b);
    assert.notEqual(oppositeBranch17(b), b);
  }

  let valueOfCalled = false;
  const trickyObj = {
    valueOf() {
      valueOfCalled = true;
      return 3;
    },
  };
  for (const invalid of [0, -1, 13, 1.5, NaN, Infinity, -Infinity, '1', null, undefined, true, false, [], trickyObj]) {
    assert.equal(oppositeBranch17(invalid), null);
  }
  assert.equal(valueOfCalled, false, 'oppositeBranch17 must never coerce object inputs');
});

test('10/10 real B3 charts match committed Ly Tam, 1..6 Huong Tam (1-7 opposite), Loc Xuat, and Phi Nhap detectors', () => {
  assert.equal(phiTinhVectors.phiHoaRealChartVectors.length, 10);

  for (const rc of phiTinhVectors.phiHoaRealChartVectors) {
    const gKham = khamGraphsById.get(rc.chartId);
    const gFull = buildTestGraphForChart(castChartsById.get(rc.chartId), 'RUNTIME_ENGINE', {
      schoolMode: 'BAC_PHAI_PHI_TINH_LAI',
      starScopeMode: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX',
    });
    assert.equal(gFull.edgesSha256, rc.phiTinhFullExpected.edgesSha256);

    const rel = classifyTuHoaRelations(gKham);
    assertDeepFrozenAndGoverned(rel, `classifyTuHoaRelations(${rc.chartId})`);
    assert.equal(rel.ok, true);
    assert.equal(rel.status, 'RESOLVED');
    assert.equal(rel.isComplete48EdgeGraph, true);

    const exp = rc.detectorsExpected;
    assert.ok(rel.huongTamCount >= 1 && rel.huongTamCount <= 6, `${rc.chartId} must have 1..6 Huong Tam edges`);
    assert.equal(rel.lyTamCount, exp.lyTamCount, `${rc.chartId} lyTamCount`);
    assert.equal(rel.huongTamCount, exp.huongTamCount, `${rc.chartId} huongTamCount`);
    assert.equal(rel.lyTamCount + rel.huongTamCount + rel.crossPalaceCount, 48);
    assert.deepEqual(rel.lyTamCompact, exp.lyTamEdges, `${rc.chartId} lyTamCompact`);
    assert.deepEqual(rel.huongTamCompact, exp.huongTamEdges, `${rc.chartId} huongTamCompact`);
    assert.deepEqual(rel.locXuatCompact, exp.locXuatEdges, `${rc.chartId} locXuatCompact`);
    assert.equal(rel.phiNhapBatXuatCount, exp.phiNhapBatXuatCount, `${rc.chartId} phiNhapBatXuatCount`);
    assert.equal(rel.phiNhapDischargedCount, exp.phiNhapDischargedCount, `${rc.chartId} phiNhapDischargedCount`);

    // Verify per-slot counts sum to 12 per slot and match top-level classification
    let sumLyTam = 0;
    let sumHuongTam = 0;
    let sumCross = 0;
    for (const slot of PHI_HOA_SLOTS) {
      const bucket = rel.bySlot[slot];
      assert.equal(bucket.counts.resolved, 12);
      sumLyTam += bucket.counts.lyTam;
      sumHuongTam += bucket.counts.huongTam;
      sumCross += bucket.counts.crossPalace;
    }
    assert.equal(sumLyTam, rel.lyTamCount);
    assert.equal(sumHuongTam, rel.huongTamCount);
    assert.equal(sumCross, rel.crossPalaceCount);

    // Verify per-palace summaries and Schema-B (`fromBranchId`/`toBranchId`/`slot`/`status`) equivalence
    // even when pre-labeled `tuHoaAxis` is omitted (preventing Renhuai123 Huong Tam omission bug)
    const schemaBShuffled = [...gKham.edges]
      .reverse()
      .map((e) => ({
        fromBranchId: e.sourceBranchId,
        toBranchId: e.targetBranchId,
        slot: e.hoaSlot,
        carrierStarId: e.starId,
        status: e.edgeStatus,
        fromFunctionId: e.sourceFunction,
        toFunctionId: e.targetFunction,
        fromStem: e.sourceStem,
      }));
    const relFromSchemaB = classifyTuHoaRelations(schemaBShuffled);
    assert.deepEqual(relFromSchemaB.lyTamCompact, exp.lyTamEdges);
    assert.deepEqual(relFromSchemaB.huongTamCompact, exp.huongTamEdges);
    assert.equal(relFromSchemaB.phiNhapBatXuatCount, exp.phiNhapBatXuatCount);
  }
});

test('Ky Chuyen Ky traversal matches 1-hop self-loop, 2-cycle, 5-cycle, synthetic 12-cycle, maxHops=5 abort, and all 10 B3 charts', () => {
  const cycVec = phiTinhVectors.subModeAndDisputeIsolationVectors.kyChuyenKyCycleTerminationVectors;

  // 1. 1-hop self-loop (`nham_1992`, branch 3)
  const nhamGraph = khamGraphsById.get(cycVec.oneHopSelfLoopChartId);
  const selfLoopTrace = traceKyChuyenKy(nhamGraph, cycVec.oneHopSelfLoopBranchId);
  assertDeepFrozenAndGoverned(selfLoopTrace, 'nham_1992 self-loop');
  assert.equal(selfLoopTrace.ok, true);
  assert.equal(selfLoopTrace.status, 'RESOLVED');
  assert.equal(selfLoopTrace.cycleClosed, true);
  assert.equal(selfLoopTrace.hopCount, 1);
  assert.equal(selfLoopTrace.cycleStartIndex, 0);
  assert.equal(selfLoopTrace.cycleLength, 1);
  assert.deepEqual(selfLoopTrace.cycleBranches, [3]);
  assert.deepEqual(selfLoopTrace.tailBranches, []);
  assert.equal(selfLoopTrace.terminationReason, 'SELF_LOOP_1_HOP');

  // Tail entry into 1-hop self-loop (`nham_1992`, branch 1 -> branch 3 -> branch 3)
  const nhamTailTrace = traceKyChuyenKy(nhamGraph, 1);
  assert.equal(nhamTailTrace.ok, true);
  assert.equal(nhamTailTrace.cycleClosed, true);
  assert.equal(nhamTailTrace.hopCount, 2);
  assert.equal(nhamTailTrace.cycleStartIndex, 1);
  assert.equal(nhamTailTrace.cycleLength, 1);
  assert.deepEqual(nhamTailTrace.cycleBranches, [3]);
  assert.deepEqual(nhamTailTrace.tailBranches, [1]);
  assert.equal(nhamTailTrace.terminationReason, 'SELF_LOOP_1_HOP');

  // 2. 2-cycle (`canh_1990`, [2, 3])
  const canhGraph = khamGraphsById.get(cycVec.twoHopCycleChartId);
  const twoCycleTrace = traceKyChuyenKy(canhGraph, cycVec.twoHopCycleBranches[0]);
  assertDeepFrozenAndGoverned(twoCycleTrace, 'canh_1990 2-cycle');
  assert.equal(twoCycleTrace.ok, true);
  assert.equal(twoCycleTrace.status, 'RESOLVED');
  assert.equal(twoCycleTrace.cycleClosed, true);
  assert.equal(twoCycleTrace.hopCount, 2);
  assert.equal(twoCycleTrace.cycleStartIndex, 0);
  assert.equal(twoCycleTrace.cycleLength, 2);
  assert.deepEqual(twoCycleTrace.cycleBranches, cycVec.twoHopCycleBranches);
  assert.equal(twoCycleTrace.terminationReason, 'CYCLE_DETECTED');

  // 3. 5-cycle (`dinh_1987`, [4, 8, 9, 11, 7])
  const dinhGraph = khamGraphsById.get(cycVec.fiveHopCycleChartId);
  const fiveCycleTrace = traceKyChuyenKy(dinhGraph, cycVec.fiveHopCycleBranches[0]);
  assertDeepFrozenAndGoverned(fiveCycleTrace, 'dinh_1987 5-cycle');
  assert.equal(fiveCycleTrace.ok, true);
  assert.equal(fiveCycleTrace.status, 'RESOLVED');
  assert.equal(fiveCycleTrace.cycleClosed, true);
  assert.equal(fiveCycleTrace.hopCount, 5);
  assert.equal(fiveCycleTrace.cycleStartIndex, 0);
  assert.equal(fiveCycleTrace.cycleLength, 5);
  assert.deepEqual(fiveCycleTrace.cycleBranches, cycVec.fiveHopCycleBranches);
  assert.equal(fiveCycleTrace.terminationReason, 'CYCLE_DETECTED');

  // 4. Synthetic 12-cycle with maxHops = 12, maxHops = 24, and maxHops = 5 (`MAX_HOP_GUARD_ABORT`)
  const syn12Edges = Array.from({ length: 12 }, (_, idx) => ({
    fromBranchId: idx + 1,
    toBranchId: ((idx + 1) % 12) + 1,
    slot: 'hoa_ky',
    starId: 'cu_mon',
    status: 'RESOLVED',
  }));
  const syn12Full = traceKyChuyenKy(syn12Edges, 1, { maxHops: 12 });
  assertDeepFrozenAndGoverned(syn12Full, 'synthetic 12-cycle full');
  assert.equal(syn12Full.ok, true);
  assert.equal(syn12Full.status, 'RESOLVED');
  assert.equal(syn12Full.cycleClosed, true);
  assert.equal(syn12Full.hopCount, cycVec.synthetic12CycleHopCount);
  assert.equal(syn12Full.cycleStartIndex, 0);
  assert.equal(syn12Full.cycleLength, 12);
  assert.deepEqual(syn12Full.cycleBranches, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(syn12Full.terminationReason, cycVec.synthetic12CycleTermination);

  const syn12Max24 = traceKyChuyenKy(syn12Edges, 1, { maxHops: 24 });
  assert.equal(syn12Max24.ok, true);
  assert.equal(syn12Max24.hopCount, 12);
  assert.equal(syn12Max24.cycleClosed, true);

  const syn12Abort = traceKyChuyenKy(syn12Edges, 1, { maxHops: 5 });
  assertDeepFrozenAndGoverned(syn12Abort, 'synthetic 12-cycle maxHops=5');
  assert.equal(syn12Abort.ok, false);
  assert.equal(syn12Abort.status, 'TRUNCATED_MAX_HOPS');
  assert.equal(syn12Abort.reasonCode, 'MAX_HOP_GUARD_ABORT');
  assert.equal(syn12Abort.terminationReason, cycVec.synthetic12MaxHop5Termination);
  assert.equal(syn12Abort.hopCount, cycVec.synthetic12MaxHop5AbortCount);
  assert.equal(syn12Abort.cycleClosed, false);
  assert.equal(syn12Abort.cycleStartIndex, null);
  assert.equal(syn12Abort.cycleLength, 0);
  assert.deepEqual(syn12Abort.cycleBranches, []);
  assert.deepEqual(syn12Abort.path, [1, 2, 3, 4, 5, 6]);

  // 5. Full 10-chart combined structural analyzer parity for maxKyChuyenKyHops and distinctCycles
  for (const rc of phiTinhVectors.phiHoaRealChartVectors) {
    const report = analyzePhiHoaStructuralRelations(khamGraphsById.get(rc.chartId));
    assertDeepFrozenAndGoverned(report, `analyzePhiHoaStructuralRelations(${rc.chartId})`);
    assert.equal(report.ok, true);
    assert.equal(report.status, 'RESOLVED');
    assert.equal(report.kyChuyenKy.allCyclesClosed, true);
    assert.equal(report.kyChuyenKy.maxKyChuyenKyHops, rc.detectorsExpected.maxKyChuyenKyHops, `${rc.chartId} maxKyChuyenKyHops`);
    assert.deepEqual(report.kyChuyenKy.distinctCycles, rc.detectorsExpected.kyDistinctCycles, `${rc.chartId} kyDistinctCycles`);
  }
});

test('Loc Tuy Ky Tau matches committed highlights across all 10 B3 charts plus co-landing and Loc-to-Ky chains', () => {
  for (const rc of phiTinhVectors.phiHoaRealChartVectors) {
    const res = detectLocTuyKyTau(khamGraphsById.get(rc.chartId));
    assertDeepFrozenAndGoverned(res, `detectLocTuyKyTau(${rc.chartId})`);
    assert.equal(res.ok, true);
    assert.equal(res.status, 'RESOLVED');
    assert.equal(res.entries.length, 12);
    assert.equal(res.counts.resolvedChains, 12);
    assert.equal(res.counts.unresolvedChains, 0);
    assert.deepEqual(res.highlights, rc.detectorsExpected.locTuyKyTauHighlights, `${rc.chartId} locTuyKyTauHighlights`);
  }

  // Synthetic co-landing (`locEdge.toBranchId === kyEdge.toBranchId`) and Loc->Ky transfer test
  const coLandingEdges = [
    { fromBranchId: 1, toBranchId: 5, slot: 'hoa_loc', starId: 'thien_co', status: 'RESOLVED' },
    { fromBranchId: 1, toBranchId: 5, slot: 'hoa_ky', starId: 'thai_am', status: 'RESOLVED' },
    { fromBranchId: 5, toBranchId: 7, slot: 'hoa_loc', starId: 'tham_lang', status: 'RESOLVED' },
    { fromBranchId: 5, toBranchId: 1, slot: 'hoa_ky', starId: 'cu_mon', status: 'RESOLVED' },
  ];
  const coRes = detectLocTuyKyTau(coLandingEdges);
  assertDeepFrozenAndGoverned(coRes, 'coLanding detectLocTuyKyTau');
  assert.equal(coRes.ok, true);
  assert.equal(coRes.status, 'UNRESOLVED'); // branches 2..4, 6..12 have no edges
  assert.equal(coRes.coLandings.length, 1);
  assert.deepEqual(coRes.coLandings[0], {
    fromBranchId: 1,
    toBranchId: 5,
    locStarId: 'thien_co',
    kyStarId: 'thai_am',
    isSelfPalace: false,
    isOppositePalace: false,
  });
  assert.equal(coRes.locToKyTransfers.length, 1);
  assert.equal(coRes.locToKyTransfers[0].startBranchId, 1);
  assert.equal(coRes.locToKyTransfers[0].locTargetBranchId, 5);
  assert.equal(coRes.locToKyTransfers[0].followKyTargetBranchId, 1);
  assert.equal(coRes.locToKyTransfers[0].returnsToOrigin, true);
  assert.equal(coRes.locToKyTransfers[0].coLandsWithOriginKy, true);

  // Branch 1's Ky->5->Loc->7 hits opposite of origin 1 (7)
  const b1Entry = coRes.entries.find((e) => e.startBranchId === 1);
  assert.equal(b1Entry.status, 'RESOLVED');
  assert.equal(b1Entry.hitsOppositeOfOrigin, true);
});

test('sub-mode isolation, dispute halting, missing stars, and NEG-L3-01..08 negative contract fixtures', () => {
  const iso = phiTinhVectors.subModeAndDisputeIsolationVectors;
  const negIds = phiTinhVectors.negativeContractFixtures.map((f) => f.id);
  assert.deepEqual(negIds, [
    'NEG-L3-01',
    'NEG-L3-02',
    'NEG-L3-03',
    'NEG-L3-04',
    'NEG-L3-05',
    'NEG-L3-06',
    'NEG-L3-07',
    'NEG-L3-08',
  ]);

  // NEG-L3-01: non-NATAL layers in D3 hook and in our private module fail closed
  for (const layer of ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']) {
    const hookRes = createD3Hook('RUNTIME_ENGINE', { layer })(
      { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
      'condition',
      '$',
      { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
    );
    assert.equal(hookRes.status, 'UNRESOLVED');
    assert.ok(hookRes.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE'));
  }
  for (const temporalLayer of ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'TIEU_HAN']) {
    const blockedLayer = analyzePhiHoaStructuralRelations(khamGraphsById.get('giap_1984'), { layer: temporalLayer });
    assertDeepFrozenAndGoverned(blockedLayer, `temporalLayer=${temporalLayer}`);
    assert.equal(blockedLayer.ok, false);
    assert.equal(blockedLayer.status, 'BLOCKED');
    assert.equal(blockedLayer.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
  }

  // NEG-L3-02: D-7 convention stays NOT_ADOPTED
  assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null), 'NOT_ADOPTED');

  // NEG-L3-03: Tan [2,4] and Nham [1,3] Lai Nhan collision witnesses in vectors JSON
  const tanStemVec = phiTinhVectors.laiNhanUniquenessAndCollisionVectors.tenStemVectors[7];
  const nhamStemVec = phiTinhVectors.laiNhanUniquenessAndCollisionVectors.tenStemVectors[8];
  assert.deepEqual(tanStemVec.naive12BranchHits, [2, 4]);
  assert.equal(tanStemVec.laiNhanBranchId, 4);
  assert.deepEqual(nhamStemVec.naive12BranchHits, [1, 3]);
  assert.equal(nhamStemVec.laiNhanBranchId, 3);

  // NEG-L3-04 & NEG-L3-06: upstream blocked graphs (NAM_PHAI, missing profile, brightness overlay, sub-profile mixing) propagate BLOCKED
  const giapChart = castChartsById.get('giap_1984');
  const blockedNamPhai = buildTestGraphForChart(giapChart, 'RUNTIME_ENGINE', { schoolMode: 'NAM_PHAI' });
  const blockedNoProfile = buildTestGraphForChart(giapChart, '', { schoolMode: 'BAC_PHAI_KHAM_THIEN' });
  const blockedOverlay = buildTestGraphForChart(giapChart, 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    useBrightness: true,
  });
  const blockedMixing = buildTestGraphForChart(giapChart, 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    starScopeMode: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX',
  });

  for (const [bg, expectedCode] of [
    [blockedNamPhai, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP'],
    [blockedNoProfile, 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE'],
    [blockedOverlay, 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS'],
    [blockedMixing, 'ERR_SCHOOL_SUBPROFILE_MIXING_FORBIDDEN'],
  ]) {
    const r1 = classifyTuHoaRelations(bg);
    const r2 = traceKyChuyenKy(bg, 1);
    const r3 = detectLocTuyKyTau(bg);
    const r4 = analyzePhiHoaStructuralRelations(bg);
    for (const r of [r1, r2, r3, r4]) {
      assertDeepFrozenAndGoverned(r, expectedCode);
      assert.equal(r.ok, false);
      assert.equal(r.status, 'BLOCKED');
      assert.equal(r.reasonCode, expectedCode);
    }
  }

  // NEG-L3-07: maxHops = 99 rejected with INVALID_MAX_HOPS
  const badHop99 = traceKyChuyenKy([], 1, { maxHops: 99 });
  assertDeepFrozenAndGoverned(badHop99, 'maxHops=99');
  assert.equal(badHop99.ok, false);
  assert.equal(badHop99.status, 'BLOCKED');
  assert.equal(badHop99.reasonCode, 'INVALID_MAX_HOPS');
  assert.equal(badHop99.terminationReason, 'INVALID_MAX_HOPS');

  // NEG-L3-08: activateTemporal=true or d3NonNatalAuthorized=true rejected fail-closed
  for (const flag of [{ activateTemporal: true }, { d3NonNatalAuthorized: true }]) {
    const g = khamGraphsById.get('giap_1984');
    for (const r of [
      classifyTuHoaRelations(g, flag),
      traceKyChuyenKy(g, 1, flag),
      detectLocTuyKyTau(g, flag),
      analyzePhiHoaStructuralRelations(g, flag),
    ]) {
      assertDeepFrozenAndGoverned(r, 'temporal flag');
      assert.equal(r.ok, false);
      assert.equal(r.status, 'BLOCKED');
      assert.equal(r.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');
    }
  }

  // Sub-mode isolation: Canh 1990 strictDisputeMode (`UNRESOLVED_DISPUTED_STEM`), missing `vu_khuc`, and `loc_ton` non-18 core
  const canhStrict = buildTestGraphForChart(castChartsById.get('canh_1990'), 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    strictDisputeMode: true,
  });
  const strictRel = classifyTuHoaRelations(canhStrict);
  assertDeepFrozenAndGoverned(strictRel, 'canh_1990 strictDisputeMode');
  assert.equal(strictRel.ok, true);
  assert.equal(strictRel.status, 'UNRESOLVED');
  assert.equal(strictRel.unresolvedCount, iso.canh1990StemDisputeVector.strictDisputeFailedEdgeCount);
  assert.deepEqual(strictRel.unresolvedStatuses, ['UNRESOLVED_DISPUTED_STEM']);

  const strictKy5 = traceKyChuyenKy(canhStrict, 5);
  assertDeepFrozenAndGoverned(strictKy5, 'canh_1990 strict branch 5');
  assert.equal(strictKy5.ok, false);
  assert.equal(strictKy5.status, 'UNRESOLVED');
  assert.equal(strictKy5.terminationReason, 'TERMINATED_UNRESOLVED_EDGE');
  assert.equal(strictKy5.detailTerminationReason, iso.canh1990StemDisputeVector.strictKyFromBranch5Termination);
  assert.equal(strictKy5.unresolvedEdgeStatus, 'UNRESOLVED_DISPUTED_STEM');

  const missVu = buildTestGraphForChart(giapChart, 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    omitStarIds: ['vu_khuc'],
  });
  const missVuRel = classifyTuHoaRelations(missVu);
  assert.equal(missVuRel.status, 'UNRESOLVED');
  assert.equal(missVuRel.unresolvedCount, iso.missingStarInChartFailClosed.absentEdgeCount);
  assert.deepEqual(missVuRel.unresolvedStatuses, ['STAR_ABSENT_IN_CHART']);

  const non18 = buildTestGraphForChart(giapChart, 'RUNTIME_ENGINE', {
    schoolMode: 'BAC_PHAI_KHAM_THIEN',
    customProfileRows: { Giáp: ['loc_ton', 'pha_quan', 'vu_khuc', 'thai_duong'] },
  });
  const non18Report = analyzePhiHoaStructuralRelations(non18);
  assert.equal(non18Report.status, 'UNRESOLVED');
  assert.equal(non18Report.tuHoaRelations.counts.resolved, iso.khamThienNon18CoreFailClosed.resolvedEdgeCount);
  assert.equal(non18Report.tuHoaRelations.unresolvedCount, iso.khamThienNon18CoreFailClosed.unmappedCount);
});

test('corrupt edges, duplicate hoa_ky, invalid startBranchId/maxHops, authority spoofing, and Proxy/getter traps fail closed', () => {
  const validGraph = khamGraphsById.get('giap_1984');

  // 1. Duplicate outgoing `hoa_ky` edge at start branch and intermediate hop
  const dupStartEdges = [
    ...validGraph.edges,
    {
      sourceBranchId: 1,
      targetBranchId: 4,
      hoaSlot: 'hoa_ky',
      hoaType: 'KY',
      starId: 'cu_mon',
      edgeStatus: 'RESOLVED',
    },
  ];
  const dupTraceStart = traceKyChuyenKy(dupStartEdges, 1);
  assertDeepFrozenAndGoverned(dupTraceStart, 'duplicate hoa_ky at start');
  assert.equal(dupTraceStart.ok, false);
  assert.equal(dupTraceStart.status, 'BLOCKED');
  assert.equal(dupTraceStart.reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
  assert.equal(dupTraceStart.terminationReason, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
  assert.equal(dupTraceStart.haltedAtBranchId, 1);
  assert.equal(dupTraceStart.hopCount, 0);

  const dupHopEdges = [
    { fromBranchId: 1, toBranchId: 2, slot: 'hoa_ky', starId: 'thai_duong', status: 'RESOLVED' },
    { fromBranchId: 2, toBranchId: 3, slot: 'hoa_ky', starId: 'thai_am', status: 'RESOLVED' },
    { fromBranchId: 2, toBranchId: 5, slot: 'hoa_ky', starId: 'cu_mon', status: 'RESOLVED' },
  ];
  const dupTraceHop = traceKyChuyenKy(dupHopEdges, 1);
  assert.equal(dupTraceHop.ok, false);
  assert.equal(dupTraceHop.status, 'BLOCKED');
  assert.equal(dupTraceHop.terminationReason, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
  assert.equal(dupTraceHop.haltedAtBranchId, 2);
  assert.equal(dupTraceHop.hopCount, 1);
  assert.deepEqual(dupTraceHop.path, [1, 2]);

  for (const fn of [classifyTuHoaRelations, detectLocTuyKyTau, analyzePhiHoaStructuralRelations]) {
    const r = fn(dupStartEdges);
    assertDeepFrozenAndGoverned(r, 'duplicate hoa_ky graph');
    assert.equal(r.ok, false);
    assert.equal(r.status, 'BLOCKED');
    assert.equal(r.reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
  }

  // Duplicate non-ky slot (`hoa_loc`) also fails closed
  const dupLocEdges = [
    { fromBranchId: 1, toBranchId: 2, slot: 'hoa_loc', starId: 'liem_trinh', status: 'RESOLVED' },
    { fromBranchId: 1, toBranchId: 3, slot: 'hoa_loc', starId: 'thien_co', status: 'RESOLVED' },
  ];
  assert.equal(classifyTuHoaRelations(dupLocEdges).reasonCode, 'DUPLICATE_OUTGOING_SLOT_EDGE');
  assert.equal(detectLocTuyKyTau(dupLocEdges).reasonCode, 'DUPLICATE_OUTGOING_SLOT_EDGE');

  // 2. Invalid `startBranchId`
  for (const badBranch of [0, -1, 13, 1.5, NaN, Infinity, -Infinity, '1', null, undefined, true, {}]) {
    const tr = traceKyChuyenKy(validGraph, badBranch);
    assertDeepFrozenAndGoverned(tr, 'invalid startBranchId');
    assert.equal(tr.ok, false);
    assert.equal(tr.status, 'BLOCKED');
    assert.equal(tr.reasonCode, 'INVALID_START_BRANCH_ID');
    assert.equal(tr.terminationReason, 'INVALID_START_BRANCH_ID');
  }

  // 3. Invalid `maxHops`
  for (const badMaxHops of [0, -1, -12, 25, 99, 1.5, NaN, Infinity, -Infinity, '12', null, true, false, {}]) {
    const tr = traceKyChuyenKy(validGraph, 1, { maxHops: badMaxHops });
    assertDeepFrozenAndGoverned(tr, 'invalid maxHops trace');
    assert.equal(tr.ok, false);
    assert.equal(tr.status, 'BLOCKED');
    assert.equal(tr.reasonCode, 'INVALID_MAX_HOPS');
    assert.equal(tr.terminationReason, 'INVALID_MAX_HOPS');

    const rep = analyzePhiHoaStructuralRelations(validGraph, { maxHops: badMaxHops });
    assertDeepFrozenAndGoverned(rep, 'invalid maxHops report');
    assert.equal(rep.ok, false);
    assert.equal(rep.status, 'BLOCKED');
    assert.equal(rep.reasonCode, 'INVALID_MAX_HOPS');
  }

  // 4. Authority spoofing flags NEVER mint authority and always fail closed with WITHHELD
  for (const spoof of [
    { approved: true },
    { d3TuHoaActive: true },
    { d7TemporalAdopted: true },
    { interpretationAllowed: true },
    { runtimeActivated: true },
    { expertVerified: true },
    { publication: 'RELEASED' },
    { editorialRelease: 'RELEASED' },
    { sourceAuthentication: 'AUTHENTICATED' },
    { rights: 'CLEARED' },
  ]) {
    const rOpt = analyzePhiHoaStructuralRelations(validGraph, spoof);
    assertDeepFrozenAndGoverned(rOpt, 'spoof options');
    assert.equal(rOpt.ok, false);
    assert.equal(rOpt.status, 'BLOCKED');
    assert.equal(rOpt.reasonCode, 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED');

    const rGraph = analyzePhiHoaStructuralRelations({ edges: validGraph.edges, ...spoof });
    assertDeepFrozenAndGoverned(rGraph, 'spoof graph');
    assert.equal(rGraph.ok, false);
    assert.equal(rGraph.status, 'BLOCKED');
    assert.equal(rGraph.reasonCode, 'UNAUTHORIZED_AUTHORITY_SPOOF_REJECTED');
  }

  // 5. Malformed edge payloads and upstream NOT_EVALUABLE preservation
  const notEval = analyzePhiHoaStructuralRelations({ ok: false, status: 'NOT_EVALUABLE', reasonCode: 'D5_VCD_HOLD' });
  assertDeepFrozenAndGoverned(notEval, 'NOT_EVALUABLE preservation');
  assert.equal(notEval.ok, false);
  assert.equal(notEval.status, 'NOT_EVALUABLE');
  assert.equal(notEval.reasonCode, 'D5_VCD_HOLD');

  for (const malformedEdges of [
    [{ fromBranchId: 1, sourceBranchId: 2, toBranchId: 3, slot: 'hoa_ky', status: 'RESOLVED' }],
    [{ fromBranchId: 1, toBranchId: 3, slot: 'hoa_loc', hoaType: 'KY', status: 'RESOLVED' }],
    [{ fromBranchId: 1, toBranchId: null, slot: 'hoa_ky', status: 'RESOLVED' }],
    [{ fromBranchId: 1, toBranchId: 13, slot: 'hoa_ky', status: 'RESOLVED' }],
    [{ fromBranchId: 1, toBranchId: 3, slot: 'hoa_ky', status: 'UNKNOWN_GARBAGE' }],
    [{ fromBranchId: 1, toBranchId: 3, slot: 'invalid_slot', status: 'RESOLVED' }],
  ]) {
    const mRes = classifyTuHoaRelations(malformedEdges);
    assertDeepFrozenAndGoverned(mRes, 'malformed edge');
    assert.equal(mRes.ok, false);
    assert.equal(mRes.status, 'BLOCKED');
  }

  // 6. Proxy traps, getter traps, circular references, sparse arrays, and prototype pollution
  let trapInvocations = 0;
  const proxyHandler = {
    get() {
      trapInvocations += 1;
      throw new Error('Proxy get trap must never execute');
    },
    ownKeys() {
      trapInvocations += 1;
      throw new Error('Proxy ownKeys trap must never execute');
    },
    getOwnPropertyDescriptor() {
      trapInvocations += 1;
      throw new Error('Proxy descriptor trap must never execute');
    },
  };
  const proxyGraph = new Proxy({ edges: validGraph.edges }, proxyHandler);
  const proxyOptions = new Proxy({ maxHops: 12 }, proxyHandler);
  const proxyEdge = new Proxy(validGraph.edges[0], proxyHandler);

  assert.equal(classifyTuHoaRelations(proxyGraph).ok, false);
  assert.equal(traceKyChuyenKy(validGraph, 1, proxyOptions).ok, false);
  assert.equal(detectLocTuyKyTau([proxyEdge]).ok, false);
  assert.equal(analyzePhiHoaStructuralRelations(proxyGraph, proxyOptions).ok, false);
  assert.equal(trapInvocations, 0, 'Zero Proxy traps may ever be invoked');

  let getterInvoked = false;
  const getterGraph = {};
  Object.defineProperty(getterGraph, 'edges', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return validGraph.edges;
    },
  });
  const getterOptions = {};
  Object.defineProperty(getterOptions, 'maxHops', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return 12;
    },
  });
  assert.equal(classifyTuHoaRelations(getterGraph).ok, false);
  assert.equal(traceKyChuyenKy(validGraph, 1, getterOptions).ok, false);
  assert.equal(getterInvoked, false, 'Zero caller getters may ever be invoked');

  const circular = { edges: [] };
  circular.self = circular;
  assert.equal(classifyTuHoaRelations(circular).ok, false);

  // Sparse array with hole
  const sparse = Array(2);
  sparse[0] = validGraph.edges[0];
  assert.equal(classifyTuHoaRelations(sparse).ok, false);

  // Prototype-pollution own `__proto__` key
  const polluted = JSON.parse('{"__proto__":{"polluted":true},"edges":[]}');
  assert.equal(classifyTuHoaRelations(polluted).ok, false);
  assert.equal(({}).polluted, undefined);
});
