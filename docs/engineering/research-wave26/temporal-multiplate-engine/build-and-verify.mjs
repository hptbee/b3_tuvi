#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates, convertB3 } from '../../../../backend/src/calendar/b3Calendar.js';
import { createSimulatedAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { loadPublishedDomainAuthority } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { castLocalChart } from '../../../../backend/private/phiTinh/chartDigestLocal.js';
import { auditTemporalThreePlateOutput } from '../../../../backend/private/phiTinh/temporalAndThreePlate.js';
import {
  TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
  TEMPORAL_MULTIPLATE_SCHEMA,
  evaluateHourAndCalendarUncertaintyDegradation,
  evaluateMultiPlateTemporalOverlay,
  evaluateNatalVsTemporalContradictions,
} from '../../../../backend/private/phiTinh/temporalMultiPlateOverlay.js';
import {
  FORMATION_VALENCE_MAP_V3,
  FORMATION_VALENCE_MAP_W12,
  FORMATION_VALENCE_MAP_W16,
  TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS,
  TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
  TEMPORAL_FORMATION_INTERACTION_STATES,
  evaluateTemporalFormationDynamics,
  resolveFormationValence,
} from '../../../../backend/private/trungChau60/temporalFormationDynamics.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { WAVE12_FORMATION_CATALOG } from '../../../../backend/private/trungChau60/wave12FormationsExt.js';
import { WAVE16_FORMATION_CATALOG } from '../../../../backend/private/trungChau60/wave16FormationsExt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'wave26-temporal-multiplate-engine.v1.json');

const FORBIDDEN_EVAL_KEY_RX = /^(?:score|scores|weight|weights|weighting|rank|ranks|ranking|rate|rates|rating|ratings|ratio|ratios|pct|percent|percentage|percentages|point|points|prob|probability|confidence|strength|netPolarity|fortune|meaning|prose|advice|eventDate|eventDates|eventDay|occursOn|occursAt|predictedDate|predictedEvent|datedEvent|happensOn|when)$/i;
const LOCAL_PATH_LEAK_RX = new RegExp(['[A-Za-z]:\\\\', '/Us' + 'ers/', 'file' + ':///'].join('|'));

function sha256Lf(filePath) {
  const normalized = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function assertCleanPayload(value, label) {
  const dated = datedEventProblems(value);
  assert.deepEqual(dated, [], `${label}: datedEventProblems must be 0, got ${JSON.stringify(dated)}`);

  const evalHits = [];
  const pathHits = [];
  const walk = (node, p) => {
    if (typeof node === 'string') {
      if (LOCAL_PATH_LEAK_RX.test(node)) pathHits.push(`${p}:${node.slice(0, 48)}`);
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, `${p}[${i}]`));
      return;
    }
    if (node && typeof node === 'object') {
      for (const [k, v] of Object.entries(node)) {
        if (FORBIDDEN_EVAL_KEY_RX.test(k)) evalHits.push(`${p}.${k}`);
        walk(v, `${p}.${k}`);
      }
    }
  };
  walk(value, '$');
  assert.deepEqual(evalHits, [], `${label}: forbidden evaluative keys: ${evalHits.join(', ')}`);
  assert.deepEqual(pathHits, [], `${label}: local path leaks: ${pathHits.join(', ')}`);

  // Governance locks check
  assert.equal(value.status, 'INERT', `${label}: status === INERT`);
  assert.equal(value.publication, 'WITHHELD', `${label}: publication === WITHHELD`);
  assert.equal(value.interpretationAllowed, false, `${label}: interpretationAllowed === false`);
  assert.equal(value.publicExposure, false, `${label}: publicExposure === false`);
  assert.equal(value.httpRoutes, false, `${label}: httpRoutes === false`);
  assert.equal(value.scoring, 'NONE', `${label}: scoring === NONE`);
  assert.equal(value.netting, false, `${label}: netting === false`);
  assert.equal(value.winner, null, `${label}: winner === null`);
  assert.equal(value.winnerProfileId, null, `${label}: winnerProfileId === null`);
  assert.equal(value.sourceAuthentication, 'UNRESOLVED', `${label}: sourceAuthentication === UNRESOLVED`);
  assert.equal(value.rights, 'UNRESOLVED', `${label}: rights === UNRESOLVED`);
  assert.equal(value.dauQuanInterpretationActive, false, `${label}: dauQuanInterpretationActive === false`);
  assert.equal(value.nguyetHanInterpretationActive, false, `${label}: nguyetHanInterpretationActive === false`);
  assert.equal(value.datedEventPredictionsAllowed, false, `${label}: datedEventPredictionsAllowed === false`);
}

function buildAndVerifyArtifact() {
  const birth1984 = { year: 1984, month: 4, day: 18, hour: 1, gender: 1 }; // Cuc 6
  const birth1988 = { year: 1988, month: 6, day: 7, hour: 6, gender: 1 };  // Cuc 2
  const birth1990 = { year: 1990, month: 6, day: 15, hour: 8, gender: 1 };
  const chart1984 = castLocalChart(birth1984).normalizedChart;
  const chart1988 = castLocalChart(birth1988).normalizedChart;

  // ---------------------------------------------------------------------------
  // 1. Multi-plate 4-layer overlay + school isolation + default vs live Scope-004 D7-LN1
  // ---------------------------------------------------------------------------
  const view2026PostTet = { year: 2026, month: 2, day: 17 }; // Tet Binh Ngo (01/01/2026 lunar)
  const view2026PreTet = { year: 2026, month: 2, day: 16 };  // Pre-Tet At Ti (29/12/2025 lunar, after Lap Xuan)

  const overlayDefault = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet);
  assertCleanPayload(overlayDefault, 'overlayDefault');
  assert.equal(overlayDefault.ok, true);
  assert.equal(overlayDefault.outcome, 'EVALUATED_INERT_WITHHELD');
  assert.equal(overlayDefault.periodRelabelOfNatalUnits, 'FORBIDDEN');
  assert.deepEqual(Object.keys(overlayDefault.layers).sort(), ['DAI_VAN', 'LUU_NIEN', 'NATAL', 'TIEU_VAN']);
  assert.equal(overlayDefault.layers.NATAL.periodRelabelOfNatalUnits, 'FORBIDDEN');
  assert.equal(overlayDefault.layers.NATAL.mutableByPeriod, false);
  assert.equal(overlayDefault.layers.DAI_VAN.resolution, 'UNRESOLVED');
  assert.equal(overlayDefault.layers.TIEU_VAN.resolution, 'UNRESOLVED');
  assert.equal(overlayDefault.layers.LUU_NIEN.genericLuuNienPalace.status, 'BLOCKED');
  assert.equal(overlayDefault.layers.LUU_NIEN.dauQuanBoundary.adoptedByD7Ln1, false);
  assert.equal(overlayDefault.layers.LUU_NIEN.dauQuanBoundary.resolution, 'UNRESOLVED');
  assert.equal(overlayDefault.layers.LUU_NIEN.nguyetHan.active, false);
  assert.equal(overlayDefault.schoolIsolation.NAM_PHAI_QUANSHU.nonNatalTuHoaCount, 0);
  assert.equal(overlayDefault.schoolIsolation.TRUNG_CHAU.d5BorrowingHeld, true);
  assert.equal(overlayDefault.schoolIsolation.BAC_PHAI.d3NonNatalRefused, true);
  assert.equal(overlayDefault.scope004D7Ln1Authority.scopeExtensionPinnedInCode, true);
  assert.equal(overlayDefault.scope004D7Ln1Authority.callerCapabilityActiveInV2, false);
  assert.equal(overlayDefault.scope004D7Ln1Authority.luuThaiTuePointerAdoption, 'NOT_ADOPTED');
  assert.equal(auditTemporalThreePlateOutput(overlayDefault).ok, true);

  // Forged and simulated capabilities must NEVER lift D7-LN1
  const simulatedCap = createSimulatedAdoption({ profileApproval: true });
  const forgedCap = {
    kind: 'b3-domain-contract-authority',
    mode: 'OWNER_ADOPTION_V1_V2',
    adopted: true,
    simulated: false,
    decisions: ['MDC-D7/1#D7-LN1'],
    lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' },
  };
  const overlaySimulated = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { authority: simulatedCap });
  const overlayForged = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { authority: forgedCap });
  assertCleanPayload(overlaySimulated, 'overlaySimulated');
  assertCleanPayload(overlayForged, 'overlayForged');
  assert.equal(overlaySimulated.scope004D7Ln1Authority.callerCapabilityActiveInV2, false);
  assert.equal(overlaySimulated.scope004D7Ln1Authority.luuThaiTuePointerAdoption, 'NOT_ADOPTED');
  assert.equal(overlayForged.scope004D7Ln1Authority.callerCapabilityActiveInV2, false);
  assert.equal(overlayForged.scope004D7Ln1Authority.luuThaiTuePointerAdoption, 'NOT_ADOPTED');

  // Spoof option key must fail closed
  const spoofRes = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { d7Adopted: true });
  assertCleanPayload(spoofRes, 'spoofRes');
  assert.equal(spoofRes.ok, false);
  assert.equal(spoofRes.outcome, 'BLOCKED');
  assert.equal(spoofRes.reasonCode, 'SPOOF_KEY_REJECTED');

  // Live genuine combined AUTHORITY_V2 capability (Scope-004 MDC-D7/1#D7-LN1 active on main)
  const liveAuthority = loadPublishedDomainAuthority(REPO_ROOT);
  const overlayLiveScope004 = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { authority: liveAuthority });
  assertCleanPayload(overlayLiveScope004, 'overlayLiveScope004');
  assert.equal(overlayLiveScope004.scope004D7Ln1Authority.callerCapabilityActiveInV2, true);
  assert.equal(overlayLiveScope004.scope004D7Ln1Authority.luuThaiTuePointerAdoption, 'OWNER_ADOPTED');
  assert.equal(overlayLiveScope004.layers.LUU_NIEN.luuThaiTuePointer.b3LayerResolution, 'RESOLVED');
  assert.equal(overlayLiveScope004.layers.LUU_NIEN.luuThaiTuePointer.interpretationAllowed, false);
  assert.equal(overlayLiveScope004.layers.LUU_NIEN.genericLuuNienPalace.status, 'BLOCKED');
  assert.equal(overlayLiveScope004.layers.DAI_VAN.resolution, 'UNRESOLVED');
  assert.equal(overlayLiveScope004.layers.TIEU_VAN.resolution, 'UNRESOLVED');
  assert.equal(overlayLiveScope004.layers.LUU_NIEN.dauQuanBoundary.adoptedByD7Ln1, false);
  assert.equal(overlayLiveScope004.layers.LUU_NIEN.nguyetHan.active, false);

  // ---------------------------------------------------------------------------
  // 2. Pre-Tet / Tet / Lap Xuan transition (2026-02-16 vs 2026-02-17)
  // ---------------------------------------------------------------------------
  const overlayPreTet = evaluateMultiPlateTemporalOverlay(chart1984, view2026PreTet);
  assertCleanPayload(overlayPreTet, 'overlayPreTet');
  assert.equal(overlayPreTet.view.viewingLunarYear, 2025);
  assert.equal(overlayPreTet.view.yearStem, 'Ất');
  assert.equal(overlayPreTet.view.yearBranch, 'Tị');
  assert.equal(overlayPreTet.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceWindow, true);
  assert.equal(overlayDefault.view.viewingLunarYear, 2026);
  assert.equal(overlayDefault.view.yearStem, 'Bính');
  assert.equal(overlayDefault.view.yearBranch, 'Ngọ');
  assert.equal(overlayDefault.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceWindow, false);

  // ---------------------------------------------------------------------------
  // 3. Pre-Cuc & post-12th-decade bounds (1984 chart has Cuc 6 -> span 6..125)
  // ---------------------------------------------------------------------------
  const overlayPreCuc = evaluateMultiPlateTemporalOverlay(chart1984, { year: 1986, month: 6, day: 15 }); // nominalAge 3 < 6
  assertCleanPayload(overlayPreCuc, 'overlayPreCuc');
  assert.equal(overlayPreCuc.layers.DAI_VAN.boundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
  assert.equal(overlayPreCuc.layers.DAI_VAN.nominalAge, 3);
  assert.equal(overlayPreCuc.layers.DAI_VAN.dv1Candidate.branchId, null);
  assert.equal(overlayPreCuc.layers.DAI_VAN.dv4Candidate.branchId, null);

  // 1988 chart has Cuc 2 -> 12th decade ends at 2 + 119 = 121; nominalAge 123 > 121
  const overlayPost12 = evaluateMultiPlateTemporalOverlay(chart1988, { year: 2110, month: 6, day: 15 }, { nominalAge: 123 });
  assertCleanPayload(overlayPost12, 'overlayPost12');
  assert.equal(overlayPost12.layers.DAI_VAN.boundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE');
  assert.equal(overlayPost12.layers.DAI_VAN.dv1Candidate.branchId, null);
  assert.equal(overlayPost12.layers.DAI_VAN.dv4Candidate.branchId, null);

  // ---------------------------------------------------------------------------
  // 4. Uncertainty Degradation Matrix
  // ---------------------------------------------------------------------------
  // 4a. All 4 b3LunarYearUncertainDates
  const uncertainDatesRaw = b3LunarYearUncertainDates();
  assert.equal(uncertainDatesRaw.length, 4);
  const lunarYearUncertainResults = uncertainDatesRaw.map((iso) => {
    const [year, month, day] = iso.split('-').map(Number);
    const deg = evaluateHourAndCalendarUncertaintyDegradation(birth1984, { year, month, day });
    const ov = evaluateMultiPlateTemporalOverlay(chart1984, { year, month, day });
    const dyn = evaluateTemporalFormationDynamics(chart1984, { year, month, day });
    assertCleanPayload(deg, `lunarYearUncertainDeg_${year}`);
    assertCleanPayload(ov, `lunarYearUncertainOv_${year}`);
    assertCleanPayload(dyn, `lunarYearUncertainDyn_${year}`);
    assert.equal(deg.degradationState, 'UNRESOLVED');
    assert.ok(deg.reasonCodes.includes('CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN'));
    assert.equal(ov.outcome, 'UNRESOLVED');
    assert.equal(ov.layers, null);
    assert.equal(dyn.dynamicsState, 'UNCERTAIN_TEMPORAL_BOUNDARY');
    return {
      civilDate: { year, month, day },
      degradationState: deg.degradationState,
      overlayOutcome: ov.outcome,
      dynamicsState: dyn.dynamicsState,
    };
  });

  // 4b. Month-level BOUNDARY_UNCERTAIN (1967-07-07)
  const monthUncertainBirth = { year: 1967, month: 7, day: 7, hour: 8, gender: 1 };
  const monthUncertainDeg = evaluateHourAndCalendarUncertaintyDegradation(monthUncertainBirth, view2026PostTet);
  const monthUncertainOv = evaluateMultiPlateTemporalOverlay(monthUncertainBirth, view2026PostTet);
  const monthUncertainDyn = evaluateTemporalFormationDynamics(monthUncertainBirth, view2026PostTet);
  assertCleanPayload(monthUncertainDeg, 'monthUncertainDeg');
  assertCleanPayload(monthUncertainOv, 'monthUncertainOv');
  assertCleanPayload(monthUncertainDyn, 'monthUncertainDyn');
  assert.equal(monthUncertainDeg.degradationState, 'UNRESOLVED');
  assert.ok(monthUncertainDeg.reasonCodes.includes('CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN'));
  assert.equal(monthUncertainOv.outcome, 'UNRESOLVED');
  assert.equal(monthUncertainDyn.dynamicsState, 'UNCERTAIN_TEMPORAL_BOUNDARY');

  // 4c. 23:00 late-Ty dual-candidate degradation
  const lateTyBirth = { year: 1990, month: 6, day: 15, hour: 23, gender: 1 };
  const lateTyDeg = evaluateHourAndCalendarUncertaintyDegradation(lateTyBirth, view2026PostTet);
  const lateTyOv = evaluateMultiPlateTemporalOverlay(lateTyBirth, view2026PostTet);
  const lateTyDyn = evaluateTemporalFormationDynamics(lateTyBirth, view2026PostTet);
  assertCleanPayload(lateTyDeg, 'lateTyDeg');
  assertCleanPayload(lateTyOv, 'lateTyOv');
  assertCleanPayload(lateTyDyn, 'lateTyDyn');
  assert.equal(lateTyDeg.degradationState, 'UNRESOLVED');
  assert.equal(lateTyDeg.canSelectSingleChart, false);
  assert.equal(lateTyDeg.hourBoundary.hourStatus, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
  assert.equal(lateTyDeg.dualCandidates.length, 2);
  assert.equal(lateTyDeg.dualCandidates[0].hour, 23);
  assert.equal(lateTyDeg.dualCandidates[1].hour, 0);
  assert.equal(lateTyDeg.dualCandidates[1].civilDate.day, 16);
  assert.equal(lateTyOv.outcome, 'UNRESOLVED');
  assert.equal(lateTyOv.singleChartSelectionForbidden, true);
  assert.equal(lateTyDyn.dynamicsState, 'UNCERTAIN_TEMPORAL_BOUNDARY');

  // 4d. +/-1 canh gio boundary uncertainty (including F6: exact 01:00 -> lower candidate hour 0 early-Ty on same civilDate)
  const canhGioBirth = { year: 1990, month: 6, day: 15, hour: 7, minute: 0, gender: 1 };
  const canhGioDeg = evaluateHourAndCalendarUncertaintyDegradation(canhGioBirth, view2026PostTet);
  assertCleanPayload(canhGioDeg, 'canhGioDeg');
  assert.equal(canhGioDeg.degradationState, 'UNRESOLVED');
  assert.equal(canhGioDeg.canSelectSingleChart, false);
  assert.equal(canhGioDeg.hourBoundary.hourStatus, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
  assert.equal(canhGioDeg.dualCandidates.length, 2);

  const canhGio0100Deg = evaluateHourAndCalendarUncertaintyDegradation(
    { year: 1990, month: 6, day: 15, hour: 1, minute: 0, gender: 1 },
    view2026PostTet,
  );
  assertCleanPayload(canhGio0100Deg, 'canhGio0100Deg');
  assert.equal(canhGio0100Deg.degradationState, 'UNRESOLVED');
  assert.equal(canhGio0100Deg.dualCandidates[0].hour, 0);
  assert.equal(canhGio0100Deg.dualCandidates[0].hourBranchId, 1);
  assert.deepEqual(canhGio0100Deg.dualCandidates[0].civilDate, { year: 1990, month: 6, day: 15 });
  assert.equal(canhGio0100Deg.dualCandidates[1].hour, 1);
  assert.equal(canhGio0100Deg.dualCandidates[1].hourBranchId, 2);

  // 4d-bis. F5 / P6B Bug 3: Conservative Feb 3..5 APPROXIMATE_SOLAR_TERM_WINDOW + symmetric pre/post divergence
  const postTetPreLapXuanDeg = evaluateHourAndCalendarUncertaintyDegradation(birth1984, { year: 2025, month: 1, day: 30 });
  const lapXuanWindowDeg = evaluateHourAndCalendarUncertaintyDegradation(birth1984, { year: 2025, month: 2, day: 4 });
  const postLapXuanClearDeg = evaluateHourAndCalendarUncertaintyDegradation(birth1984, { year: 2025, month: 2, day: 6 });
  assertCleanPayload(postTetPreLapXuanDeg, 'postTetPreLapXuanDeg');
  assertCleanPayload(lapXuanWindowDeg, 'lapXuanWindowDeg');
  assertCleanPayload(postLapXuanClearDeg, 'postLapXuanClearDeg');
  assert.equal(overlayPreTet.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceSide, 'PRE_TET_POST_LAP_XUAN');
  assert.equal(postTetPreLapXuanDeg.viewCalendar.tetVsLapXuanDivergenceWindow, true);
  assert.equal(postTetPreLapXuanDeg.viewCalendar.tetVsLapXuanDivergenceSide, 'POST_TET_PRE_LAP_XUAN');
  assert.equal(lapXuanWindowDeg.viewCalendar.tetVsLapXuanDivergenceWindow, true);
  assert.equal(lapXuanWindowDeg.viewCalendar.tetVsLapXuanDivergenceSide, 'APPROXIMATE_SOLAR_TERM_WINDOW');
  assert.equal(postLapXuanClearDeg.viewCalendar.tetVsLapXuanDivergenceWindow, false);
  assert.equal(postLapXuanClearDeg.viewCalendar.tetVsLapXuanDivergenceSide, null);

  // 4d-ter. F4: Valid 12th-decade ages 121..cucNumber+119 resolve IN_RANGE with placed branches (1984 Cuc 6 -> 116..125)
  const overlay12thDecade123 = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { nominalAge: 123 });
  assertCleanPayload(overlay12thDecade123, 'overlay12thDecade123');
  assert.equal(overlay12thDecade123.layers.DAI_VAN.boundsStatus, 'IN_RANGE');
  assert.equal(overlay12thDecade123.layers.DAI_VAN.nominalAge, 123);
  assert.ok(Number.isSafeInteger(overlay12thDecade123.layers.DAI_VAN.dv1Candidate.branchId));
  assert.ok(Number.isSafeInteger(overlay12thDecade123.layers.DAI_VAN.dv4Candidate.branchId));
  assert.equal(overlay12thDecade123.layers.DAI_VAN.dv4Candidate.status, 'branch_placed');

  // 4d-quater. F3 / SEC-02: Missing/undefined/null rawViewDate fails closed (never throws TypeError)
  const missingViewOv = evaluateMultiPlateTemporalOverlay(chart1984);
  const undefViewOv = evaluateMultiPlateTemporalOverlay(chart1984, undefined);
  const nullViewOv = evaluateMultiPlateTemporalOverlay(chart1984, null);
  const missingViewDyn = evaluateTemporalFormationDynamics(chart1984);
  for (const [label, res] of [
    ['missingViewOv', missingViewOv],
    ['undefViewOv', undefViewOv],
    ['nullViewOv', nullViewOv],
    ['missingViewDyn', missingViewDyn],
  ]) {
    assertCleanPayload(res, label);
    assert.equal(res.ok, false, `${label}: ok === false`);
    assert.equal(res.outcome, 'BLOCKED', `${label}: outcome === BLOCKED`);
    assert.equal(res.reasonCode, 'INVALID_VIEW_DATE', `${label}: reasonCode === INVALID_VIEW_DATE`);
    assert.equal(res.errorCode, 'INVALID_VIEW_DATE', `${label}: errorCode === INVALID_VIEW_DATE`);
  }

  // 4d-quinquies. SEC-01 & SEC-03: Hostile Array element getter, sparse 1e9 array, >4096 node graph, and Proxy authority
  let arrayGetterFired = false;
  const hostileArray = [];
  Object.defineProperty(hostileArray, '0', {
    enumerable: true,
    configurable: true,
    get() {
      arrayGetterFired = true;
      return { year: 1984 };
    },
  });
  const hostileArrOv = evaluateMultiPlateTemporalOverlay({ year: 1984, month: 4, day: 18, hour: 1, gender: 1, extra: hostileArray }, view2026PostTet);
  const hostileArrDyn = evaluateTemporalFormationDynamics({ year: 1984, month: 4, day: 18, hour: 1, gender: 1, extra: hostileArray }, view2026PostTet);
  assertCleanPayload(hostileArrOv, 'hostileArrOv');
  assertCleanPayload(hostileArrDyn, 'hostileArrDyn');
  assert.equal(arrayGetterFired, false, 'SEC-01: hostile array getter must never fire');
  assert.equal(hostileArrOv.outcome, 'BLOCKED');
  assert.equal(hostileArrOv.reasonCode, 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED');
  assert.equal(hostileArrDyn.outcome, 'BLOCKED');
  assert.equal(hostileArrDyn.reasonCode, 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED');

  const sparseArray = [];
  sparseArray.length = 1e9;
  const sparseOv = evaluateMultiPlateTemporalOverlay({ year: 1984, month: 4, day: 18, hour: 1, gender: 1, extra: sparseArray }, view2026PostTet);
  const sparseDyn = evaluateTemporalFormationDynamics({ year: 1984, month: 4, day: 18, hour: 1, gender: 1, extra: sparseArray }, view2026PostTet);
  assertCleanPayload(sparseOv, 'sparseOv');
  assertCleanPayload(sparseDyn, 'sparseDyn');
  assert.equal(sparseOv.outcome, 'BLOCKED');
  assert.equal(sparseOv.reasonCode, 'INPUT_KEY_LIMIT_EXCEEDED');
  assert.equal(sparseDyn.outcome, 'BLOCKED');
  assert.equal(sparseDyn.reasonCode, 'INPUT_KEY_LIMIT_EXCEEDED');

  const hugeGraph = { items: Array.from({ length: 1500 }, (_, i) => ({ a: i, b: i + 1, c: i + 2 })) };
  const hugeOv = evaluateMultiPlateTemporalOverlay(hugeGraph, view2026PostTet);
  const hugeDyn = evaluateTemporalFormationDynamics(hugeGraph, view2026PostTet);
  assertCleanPayload(hugeOv, 'hugeOv');
  assertCleanPayload(hugeDyn, 'hugeDyn');
  assert.equal(hugeOv.outcome, 'BLOCKED');
  assert.equal(hugeOv.reasonCode, 'INPUT_NODE_LIMIT_EXCEEDED');
  assert.equal(hugeDyn.outcome, 'BLOCKED');
  assert.equal(hugeDyn.reasonCode, 'INPUT_NODE_LIMIT_EXCEEDED');

  let proxyTrapFired = false;
  const proxyAuthority = new Proxy(
    {},
    {
      get() {
        proxyTrapFired = true;
        return undefined;
      },
    },
  );
  const proxyAuthOv = evaluateMultiPlateTemporalOverlay(chart1984, view2026PostTet, { authority: proxyAuthority });
  const proxyAuthDyn = evaluateTemporalFormationDynamics(chart1984, view2026PostTet, { authority: proxyAuthority });
  assertCleanPayload(proxyAuthOv, 'proxyAuthOv');
  assertCleanPayload(proxyAuthDyn, 'proxyAuthDyn');
  assert.equal(proxyTrapFired, false, 'SEC-03: proxy authority trap must never fire');
  assert.equal(proxyAuthOv.outcome, 'BLOCKED');
  assert.equal(proxyAuthOv.reasonCode, 'PROXY_INPUT_REJECTED');
  assert.equal(proxyAuthDyn.outcome, 'BLOCKED');
  assert.equal(proxyAuthDyn.reasonCode, 'PROXY_INPUT_REJECTED');

  // 4e. HOUR_UNKNOWN fail-closed
  const hourUnknownBirth = { year: 1990, month: 6, day: 15, hour: null, gender: 1 };
  const hourUnknownDeg = evaluateHourAndCalendarUncertaintyDegradation(hourUnknownBirth, view2026PostTet);
  const hourUnknownOv = evaluateMultiPlateTemporalOverlay(hourUnknownBirth, view2026PostTet);
  assertCleanPayload(hourUnknownDeg, 'hourUnknownDeg');
  assertCleanPayload(hourUnknownOv, 'hourUnknownOv');
  assert.equal(hourUnknownDeg.degradationState, 'UNRESOLVED');
  assert.equal(hourUnknownDeg.hourBoundary.hourStatus, 'HOUR_UNKNOWN');
  assert.equal(hourUnknownDeg.canSelectSingleChart, false);
  assert.equal(hourUnknownOv.outcome, 'UNRESOLVED');

  // 4f. Out-of-range (<1960 and >2199) rejection
  const outLowDeg = evaluateHourAndCalendarUncertaintyDegradation({ year: 1959, month: 12, day: 31, hour: 8, gender: 1 }, view2026PostTet);
  const outHighDeg = evaluateHourAndCalendarUncertaintyDegradation(birth1984, { year: 2200, month: 1, day: 1 });
  assertCleanPayload(outLowDeg, 'outLowDeg');
  assertCleanPayload(outHighDeg, 'outHighDeg');
  assert.equal(outLowDeg.degradationState, 'BLOCKED');
  assert.ok(outLowDeg.reasonCodes.includes('OUTSIDE_PRODUCT_RANGE'));
  assert.equal(outHighDeg.degradationState, 'BLOCKED');
  assert.ok(outHighDeg.reasonCodes.includes('OUTSIDE_PRODUCT_RANGE'));

  // 4g. Leap-month day 15 vs classical day 1-14 conflict (2023 leap month 2: 2023-04-04 is day 14, 2023-04-05 is day 15)
  const leapDay14Conv = convertB3({ year: 2023, month: 4, day: 4 });
  const leapDay15Conv = convertB3({ year: 2023, month: 4, day: 5 });
  assert.equal(leapDay14Conv.lunar.isLeapMonth, true);
  assert.equal(leapDay14Conv.lunar.lunarDay, 14);
  assert.equal(leapDay15Conv.lunar.isLeapMonth, true);
  assert.equal(leapDay15Conv.lunar.lunarDay, 15);

  const leapDay14Deg = evaluateHourAndCalendarUncertaintyDegradation({ year: 2023, month: 4, day: 4, hour: 8, gender: 1 }, view2026PostTet);
  const leapDay15Deg = evaluateHourAndCalendarUncertaintyDegradation({ year: 2023, month: 4, day: 5, hour: 8, gender: 1 }, view2026PostTet);
  assertCleanPayload(leapDay14Deg, 'leapDay14Deg');
  assertCleanPayload(leapDay15Deg, 'leapDay15Deg');
  assert.equal(leapDay14Deg.leapMonthConflict.classicalDay1To14Blocked, true);
  assert.ok(leapDay14Deg.reasonCodes.includes('CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED'));
  assert.equal(leapDay15Deg.leapMonthConflict.day15ExternalSplitConflict, true);
  assert.equal(leapDay15Deg.canSelectSingleChart, false);
  assert.ok(leapDay15Deg.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'));

  // ---------------------------------------------------------------------------
  // 5. Natal vs Temporal Contradictions (zero netting, WS1 vs T1 split preserved)
  // ---------------------------------------------------------------------------
  const contradictionSample = evaluateNatalVsTemporalContradictions(
    [
      {
        signalId: 'NATAL:menh:loc_ton',
        layer: 'NATAL',
        palaceFunctionId: 'menh',
        branchId: 4,
        starId: 'loc_ton',
        polarity: 'FAVOURABLE',
        category: 'NATAL_STAR_OCCUPANCY',
        schoolId: 'NAM_PHAI_QUANSHU',
        summaryCode: 'NATAL_LOC_TON_AT_MENH',
      },
    ],
    [
      {
        signalId: 'DAI_VAN:menh:hoa_ky',
        layer: 'DAI_VAN',
        palaceFunctionId: 'menh',
        branchId: 4,
        starId: 'hoa_ky',
        polarity: 'UNFAVOURABLE',
        category: 'UNADOPTED_DECADE_MUTAGEN_CANDIDATE',
        schoolId: 'MODERN_IZTRO_CANDIDATE',
        summaryCode: 'DAI_VAN_HOA_KY_AT_MENH',
      },
      {
        signalId: 'LUU_NIEN:menh:luu_loc_ton',
        layer: 'LUU_NIEN',
        palaceFunctionId: 'menh',
        branchId: 4,
        starId: 'luu_loc_ton',
        polarity: 'FAVOURABLE',
        category: 'UNADOPTED_ANNUAL_STAR_CANDIDATE',
        schoolId: 'T1_ANNUAL_CANDIDATE',
        summaryCode: 'LUU_LOC_TON_AT_MENH',
      },
    ],
  );
  assertCleanPayload(contradictionSample, 'contradictionSample');
  assert.equal(contradictionSample.ok, true);
  assert.equal(contradictionSample.contradictionCount, 1);
  assert.equal(contradictionSample.crossPeriodContradictionCount, 1);
  assert.equal(contradictionSample.bothSidesPreserved, true);
  assert.equal(contradictionSample.precedenceSplit.status, 'UNRESOLVED_SCHOOL_PRECEDENCE_SPLIT');
  assert.equal(contradictionSample.precedenceSplit.winnerPrecedence, null);

  // ---------------------------------------------------------------------------
  // 6. General Temporal Formation Dynamics (F1 valence, F2 no phantom UNRESOLVED holds, FD-P3-28, combo_21)
  // ---------------------------------------------------------------------------
  // F1: Explicit verified valence map coverage and zero polarity inversion
  assert.equal(Object.keys(FORMATION_VALENCE_MAP_V3).length, TRUSTED_FORMATION_DEFINITIONS.length);
  assert.equal(Object.keys(FORMATION_VALENCE_MAP_W12).length, WAVE12_FORMATION_CATALOG.length);
  assert.equal(Object.keys(FORMATION_VALENCE_MAP_W16).length, WAVE16_FORMATION_CATALOG.length);
  assert.equal(resolveFormationValence('formationsV3', 'FD-04', 'APPLIES'), 'FAVOURABLE'); // combo_09 Nguyet Lang Thien Mon
  assert.equal(resolveFormationValence('formationsV3', 'FD-05', 'APPLIES'), 'FAVOURABLE'); // combo_59 Quan Than Khanh Hoi
  assert.equal(resolveFormationValence('formationsV3', 'FD-02', 'APPLIES'), 'NEUTRAL');    // combo_32 Menh VCD
  assert.equal(resolveFormationValence('formationsV3', 'FD-C40', 'APPLIES'), 'MIXED');     // combo_40 Anh Tinh Nhap Mieu
  for (const advId of ['FD-P58', 'FD-P57', 'FD-P3-25', 'FD-P3-27', 'FD-P3-28', 'FD-V26A', 'FD-V48A', 'FD-C24', 'FD-C29', 'FD-C49', 'FD-C60A']) {
    assert.equal(resolveFormationValence('formationsV3', advId, 'APPLIES'), 'UNFAVOURABLE', `F1 adverse V3 ${advId}`);
  }
  assert.equal(resolveFormationValence('wave12FormationsExt', 'WF12-09', 'THANH_CACH'), 'UNFAVOURABLE'); // combo_30
  assert.equal(resolveFormationValence('wave12FormationsExt', 'WF12-01', 'PHA_CACH_CONDITIONAL'), 'MIXED');
  assert.equal(resolveFormationValence('wave16FormationsExt', 'WF16-02', 'DAC_CACH'), 'UNFAVOURABLE');   // combo_23
  assert.equal(resolveFormationValence('wave16FormationsExt', 'WF16-01', 'BINH_THUONG'), 'NEUTRAL');
  assert.equal(resolveFormationValence('formationsV3', 'UNKNOWN_FUTURE_ID', 'APPLIES'), 'UNRESOLVED');

  const dyn1984 = evaluateTemporalFormationDynamics(chart1984, view2026PostTet);
  const dyn1988 = evaluateTemporalFormationDynamics(chart1988, view2026PostTet);
  const dyn1990 = evaluateTemporalFormationDynamics(birth1990, view2026PostTet);
  const dyn1992 = evaluateTemporalFormationDynamics({ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }, view2026PostTet);
  assertCleanPayload(dyn1984, 'dyn1984');
  assertCleanPayload(dyn1988, 'dyn1988');
  assertCleanPayload(dyn1990, 'dyn1990');
  assertCleanPayload(dyn1992, 'dyn1992');
  assert.equal(dyn1984.autoPhaCachLabellingForbidden, true);
  assert.equal(dyn1984.fdP328Summary.definitionId, 'FD-P3-28');
  assert.equal(dyn1984.fdP328Summary.natalValence, 'UNFAVOURABLE');
  assert.equal(dyn1984.fdP328Summary.effectiveResolution, 'UNRESOLVED');
  assert.equal(dyn1984.fdP328Summary.autoPhaCachApplied, false);
  assert.equal(dyn1984.combo21Dynamics.prototypeDefaultState, 'UNRESOLVED');
  assert.equal(dyn1984.combo21Dynamics.prototypeDefaultReasonCode, 'D7_NOT_ADOPTED');
  assert.equal(dyn1984.combo21Dynamics.effectiveResolution, 'UNRESOLVED');
  assert.equal(dyn1984.combo21Dynamics.gateReasonCode, 'D7_INTERPRETATION_NOT_ADOPTED');
  assert.equal(dyn1984.natalFormationCounts.formationsV3CatalogCount, 46);
  assert.equal(dyn1984.natalFormationCounts.formationsV3MatchedCount, 0);
  assert.ok(dyn1984.natalFormationCounts.formationsV3UnresolvedHoldCount > 0);
  assert.equal(dyn1984.interactions.filter((i) => i.sourceCatalog === 'formationsV3').length, 0, 'F2: 0 phantom V3 interactions when unmatched/UNRESOLVED');
  assert.equal(dyn1984.unresolvedFormationHolds.length, dyn1984.natalFormationCounts.formationsV3UnresolvedHoldCount);
  assert.equal(dyn1992.natalFormationCounts.formationsV3MatchedCount, 1); // FD-02 combo_32 matched at menh
  assert.equal(dyn1984.natalFormationCounts.wave12CatalogCount, 12);
  assert.equal(dyn1984.natalFormationCounts.wave16CatalogCount, 10);
  assert.equal(auditTemporalThreePlateOutput(dyn1984).ok, true);
  assert.equal(auditTemporalThreePlateOutput(dyn1992).ok, true);
  for (const item of [...dyn1984.interactions, ...dyn1988.interactions, ...dyn1990.interactions, ...dyn1992.interactions]) {
    assert.ok(TEMPORAL_FORMATION_INTERACTION_STATES.includes(item.state), `valid state ${item.state}`);
    assert.equal(item.effectiveResolution, 'UNRESOLVED');
    assert.equal(item.autoPhaCachApplied, false);
    assert.equal(item.interpretationAllowed, false);
  }

  // Verify combo_21 thin/tuat structural trigger check on a year where Luu Thai Tue hits Thin (2024) or Tuat (2030)
  const dynThin2024 = evaluateTemporalFormationDynamics(chart1988, { year: 2024, month: 6, day: 15 });
  assertCleanPayload(dynThin2024, 'dynThin2024');
  assert.equal(dynThin2024.combo21Dynamics.effectiveResolution, 'UNRESOLVED');
  assert.equal(dynThin2024.combo21Dynamics.gateReasonCode, 'D7_INTERPRETATION_NOT_ADOPTED');
  assert.equal(dynThin2024.combo21Dynamics.prototypeDefaultState, 'UNRESOLVED');

  const artifact = {
    ...TEMPORAL_MULTIPLATE_GOVERNANCE_LOCKS,
    schemaVersion: 'b3.wave26.temporal-multiplate-engine-verification/1',
    phase: 'Phase F: Multi-Plate Temporal Interpretation Engine, Temporal Formation Dynamics, Hour/Calendar Uncertainty & Bounded D-7 Adoption Package',
    moduleSchemas: {
      temporalMultiPlateOverlay: TEMPORAL_MULTIPLATE_SCHEMA,
      temporalFormationDynamics: TEMPORAL_FORMATION_DYNAMICS_SCHEMA,
    },
    sourceFileSha256: {
      'backend/private/phiTinh/temporalMultiPlateOverlay.js': sha256Lf(
        path.join(REPO_ROOT, 'backend/private/phiTinh/temporalMultiPlateOverlay.js'),
      ),
      'backend/private/trungChau60/temporalFormationDynamics.js': sha256Lf(
        path.join(REPO_ROOT, 'backend/private/trungChau60/temporalFormationDynamics.js'),
      ),
    },
    verificationSummary: {
      datedEventProblemsCount: 0,
      fourLayersVerified: ['NATAL', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN'],
      periodRelabelOfNatalUnits: 'FORBIDDEN',
      schoolIsolationVerified: {
        namPhaiQuanshuNonNatalTuHoaCount: overlayDefault.schoolIsolation.NAM_PHAI_QUANSHU.nonNatalTuHoaCount,
        trungChauD5BorrowingHeld: overlayDefault.schoolIsolation.TRUNG_CHAU.d5BorrowingHeld,
        bacPhaiD3NonNatalRefused: overlayDefault.schoolIsolation.BAC_PHAI.d3NonNatalRefused,
      },
      scope004D7Ln1Awareness: {
        scopeExtensionPinnedInCode: overlayDefault.scope004D7Ln1Authority.scopeExtensionPinnedInCode,
        defaultNullAdoption: overlayDefault.scope004D7Ln1Authority.luuThaiTuePointerAdoption,
        simulatedCapAdoption: overlaySimulated.scope004D7Ln1Authority.luuThaiTuePointerAdoption,
        forgedCapAdoption: overlayForged.scope004D7Ln1Authority.luuThaiTuePointerAdoption,
        liveCombinedAdoption: overlayLiveScope004.scope004D7Ln1Authority.luuThaiTuePointerAdoption,
        liveCombinedLuuThaiTueLayerResolution: overlayLiveScope004.layers.LUU_NIEN.luuThaiTuePointer.b3LayerResolution,
        liveCombinedDaiVanResolution: overlayLiveScope004.layers.DAI_VAN.resolution,
        liveCombinedTieuVanResolution: overlayLiveScope004.layers.TIEU_VAN.resolution,
        liveCombinedGenericLuuNienStatus: overlayLiveScope004.layers.LUU_NIEN.genericLuuNienPalace.status,
        liveCombinedDauQuanAdoptedByD7Ln1: overlayLiveScope004.layers.LUU_NIEN.dauQuanBoundary.adoptedByD7Ln1,
        liveCombinedNguyetHanActive: overlayLiveScope004.layers.LUU_NIEN.nguyetHan.active,
      },
      tetVsLapXuanTransition: {
        preTetCivilDate: view2026PreTet,
        preTetLunarYear: overlayPreTet.view.viewingLunarYear,
        preTetYearStemBranch: `${overlayPreTet.view.yearStem} ${overlayPreTet.view.yearBranch}`,
        preTetDivergenceWindow: overlayPreTet.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceWindow,
        preTetDivergenceSide: overlayPreTet.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceSide,
        tetCivilDate: view2026PostTet,
        tetLunarYear: overlayDefault.view.viewingLunarYear,
        tetYearStemBranch: `${overlayDefault.view.yearStem} ${overlayDefault.view.yearBranch}`,
        tetDivergenceWindow: overlayDefault.uncertaintyDegradation.viewCalendar.tetVsLapXuanDivergenceWindow,
        postTetPreLapXuanCivilDate: { year: 2025, month: 1, day: 30 },
        postTetPreLapXuanDivergenceWindow: postTetPreLapXuanDeg.viewCalendar.tetVsLapXuanDivergenceWindow,
        postTetPreLapXuanDivergenceSide: postTetPreLapXuanDeg.viewCalendar.tetVsLapXuanDivergenceSide,
      },
      daiVanBoundsVerification: {
        preCucNominalAge: overlayPreCuc.layers.DAI_VAN.nominalAge,
        preCucBoundsStatus: overlayPreCuc.layers.DAI_VAN.boundsStatus,
        valid12thDecadeAge123BoundsStatus: overlay12thDecade123.layers.DAI_VAN.boundsStatus,
        valid12thDecadeAge123Dv1BranchId: overlay12thDecade123.layers.DAI_VAN.dv1Candidate.branchId,
        valid12thDecadeAge123Dv4BranchId: overlay12thDecade123.layers.DAI_VAN.dv4Candidate.branchId,
        post12thNominalAge: overlayPost12.layers.DAI_VAN.nominalAge,
        post12thBoundsStatus: overlayPost12.layers.DAI_VAN.boundsStatus,
      },
      securityAndBoundaryRegressions: {
        f1ValenceMapSizes: {
          v3: Object.keys(FORMATION_VALENCE_MAP_V3).length,
          w12: Object.keys(FORMATION_VALENCE_MAP_W12).length,
          w16: Object.keys(FORMATION_VALENCE_MAP_W16).length,
        },
        f2ZeroPhantomV3InteractionsOn1984: dyn1984.interactions.filter((i) => i.sourceCatalog === 'formationsV3').length === 0,
        f2MatchedV3On1992Count: dyn1992.natalFormationCounts.formationsV3MatchedCount,
        f3MissingViewDateErrorCode: missingViewOv.errorCode,
        f6Hour0100LowerCandidateHour: canhGio0100Deg.dualCandidates[0].hour,
        sec01HostileArrayGetterFired: arrayGetterFired,
        sec01SparseArrayReasonCode: sparseOv.reasonCode,
        sec01HugeGraphReasonCode: hugeOv.reasonCode,
        sec03ProxyAuthorityTrapFired: proxyTrapFired,
        sec03ProxyAuthorityReasonCode: proxyAuthOv.reasonCode,
      },
      uncertaintyDegradationVerification: {
        lunarYearUncertainDatesVerifiedCount: lunarYearUncertainResults.length,
        lunarYearUncertainResults,
        monthBoundaryUncertain1967: {
          civilDate: { year: 1967, month: 7, day: 7 },
          degradationState: monthUncertainDeg.degradationState,
          overlayOutcome: monthUncertainOv.outcome,
          dynamicsState: monthUncertainDyn.dynamicsState,
        },
        lateTy23DualCandidate: {
          degradationState: lateTyDeg.degradationState,
          canSelectSingleChart: lateTyDeg.canSelectSingleChart,
          dualCandidateCount: lateTyDeg.dualCandidates.length,
          overlayOutcome: lateTyOv.outcome,
          dynamicsState: lateTyDyn.dynamicsState,
        },
        canhGioBoundaryDualCandidate: {
          degradationState: canhGioDeg.degradationState,
          canSelectSingleChart: canhGioDeg.canSelectSingleChart,
          dualCandidateCount: canhGioDeg.dualCandidates.length,
        },
        hourUnknown: {
          degradationState: hourUnknownDeg.degradationState,
          hourStatus: hourUnknownDeg.hourBoundary.hourStatus,
          overlayOutcome: hourUnknownOv.outcome,
        },
        outOfRangeRejected: {
          below1960State: outLowDeg.degradationState,
          above2199State: outHighDeg.degradationState,
        },
        leapMonthConflict: {
          day14ClassicalBlocked: leapDay14Deg.leapMonthConflict.classicalDay1To14Blocked,
          day15SplitConflict: leapDay15Deg.leapMonthConflict.day15ExternalSplitConflict,
        },
      },
      contradictionsVerification: {
        natalVsPeriodCount: contradictionSample.contradictionCount,
        crossPeriodCount: contradictionSample.crossPeriodContradictionCount,
        bothSidesPreserved: contradictionSample.bothSidesPreserved,
        precedenceSplitStatus: contradictionSample.precedenceSplit.status,
        winnerPrecedence: contradictionSample.precedenceSplit.winnerPrecedence,
      },
      formationDynamicsVerification: {
        supportedStates: [...TEMPORAL_FORMATION_INTERACTION_STATES],
        fdP328EffectiveResolution: dyn1984.fdP328Summary.effectiveResolution,
        fdP328AutoPhaCachApplied: dyn1984.fdP328Summary.autoPhaCachApplied,
        combo21PrototypeDefaultState: dyn1984.combo21Dynamics.prototypeDefaultState,
        combo21EffectiveResolution: dyn1984.combo21Dynamics.effectiveResolution,
        combo21GateReasonCode: dyn1984.combo21Dynamics.gateReasonCode,
        catalogCounts: dyn1984.natalFormationCounts,
        sampleInteractionCounts: {
          chart1984: dyn1984.countsByInteractionState,
          chart1988: dyn1988.countsByInteractionState,
          chart1990: dyn1990.countsByInteractionState,
        },
      },
    },
    handoffs: {
      anti1ReleaseCommander: [
        'Additive private modules temporalMultiPlateOverlay.js and temporalFormationDynamics.js delivered with zero edits to backend/src, frontend/src, backend/test (696 files), or docs/planning.',
        'Bounded Carbon High D-7 adoption package specifies separate reviewed consumer PR wiring live Scope-004 MDC-D7/1#D7-LN1 into preview/temporalEvaluation.js for calculation-only LUU_THAI_TUE pointer (1/4 layers) only.',
        'DV-1 vs DV-4 parallel-candidate contract (DV-5) preserves expertVerified: false and pending human checks HW-06/HW3-C-01/HW3-C-03/HW3-C-06/HW3-B-03.',
        'Explicit continued hold on D7-DAU-QUAN (11 CAT3E cells), NGUYET_HAN, non-natal D-3 Tu Hoa, 29 TEMPORAL_D7_GATED cells, P7-T01..05 prose, and all dated-event predictions.',
        'Verification command: node --v8-pool-size=1 docs/engineering/research-wave26/temporal-multiplate-engine/build-and-verify.mjs --check.',
      ],
      anti2KnowledgeProduction: [
        'evaluateNatalVsTemporalContradictions preserves simultaneous contradictory natal and period signals without netting and records the WS1 vs T1 precedence split.',
        'evaluateTemporalFormationDynamics tracks FD-P3-28, formationsV3, wave12/16, and combo_21 structural arrivals while forbidding automatic Pha Cach labelling without source-backed rules.',
        'Open classical witness items preserved for Anti 2: E-4b Tet vs Lap Xuan for P7-T01, Dong Han childhood handover (WPQ-01), Toan Thu 10-stem Luu Loc (U-08), and combo_21 mitigators.',
        'All 11 CAT3E Dau Quan non-Menh cells, 29 TEMPORAL_D7_GATED cells, and NGUYET_HAN remain strictly WITHHELD pending contract and editorial gates.',
        'Zero primary source authentication, copyright clearance, or human expert verification was fabricated.',
      ],
    },
  };

  assertCleanPayload(artifact, 'wave26Artifact');
  assert.equal(TEMPORAL_FORMATION_DYNAMICS_GOVERNANCE_LOCKS.autoPhaCachLabellingForbidden, true);
  return artifact;
}

const isCheck = process.argv.includes('--check');
const artifact = buildAndVerifyArtifact();
const serialized = stableJson(artifact);
assert.equal(serialized.includes('\r'), false, 'serialized JSON must be LF-only');

const artifactSha256 = createHash('sha256').update(serialized, 'utf8').digest('hex');

if (isCheck) {
  const existing = readFileSync(ARTIFACT_PATH, 'utf8');
  assert.equal(existing.includes('\r'), false, 'committed JSON must be LF-only');
  assert.equal(existing, serialized, 'committed wave26-temporal-multiplate-engine.v1.json does not match recomputed artifact');
  const readmeText = readFileSync(path.join(__dirname, 'README.md'), 'utf8');
  const pkgDocText = readFileSync(path.join(__dirname, 'CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md'), 'utf8');
  assert.equal(readmeText.includes(artifactSha256), true, 'README.md must pin exact artifactSha256');
  assert.equal(pkgDocText.includes(artifactSha256), true, 'CARBON_HIGH_D7_TEMPORAL_ADOPTION_PACKAGE.md must pin exact artifactSha256');
  process.stdout.write(`${JSON.stringify({ ok: true, mode: 'check', datedEventProblems: 0, artifactSha256 })}\n`);
} else {
  writeFileSync(ARTIFACT_PATH, serialized, 'utf8');
  process.stdout.write(`${JSON.stringify({ ok: true, mode: 'write', datedEventProblems: 0, artifactSha256 })}\n`);
}
