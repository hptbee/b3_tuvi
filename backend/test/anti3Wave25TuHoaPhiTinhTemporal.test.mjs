import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates, convertB3 } from '../src/calendar/b3Calendar.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';
import { cleanStarName } from '../src/engine/starNames.js';
import { evaluateWholeChartPipeline, runFourLayerChartPipeline } from '../private/integrationHub/index.js';
import { castLocalChart as castPublicNatalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { createD3Hook } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { modernMajorStem } from '../src/time/modernMajor.js';

import * as phiTinh from '../private/phiTinh/index.js';
import { castLocalChart, chartDigestLocal as chartDigest } from '../private/phiTinh/chartDigestLocal.js';

import { buildAuditArtifact } from '../../docs/engineering/research-wave25/tuhoa-phitinh-temporal/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const WAVE25_ARTIFACT_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/research-wave25/tuhoa-phitinh-temporal/wave25-tuhoa-phitinh-temporal-audit.v1.json',
);

const BIRTH_MAU_1988 = { year: 1988, month: 6, day: 15, hour: 8, gender: 1 };
const BIRTH_CANH_1990 = { year: 1990, month: 6, day: 15, hour: 8, gender: 1 };
const BIRTH_GIAP_1984 = { year: 1984, month: 4, day: 10, hour: 6, gender: 1 };
const VIEW_2026 = { year: 2026, month: 6, day: 15 };

function assertLocked(record, label) {
  assert.equal(record.publication, 'WITHHELD', `${label}: publication must be WITHHELD`);
  assert.equal(record.editorialRelease, 'WITHHELD', `${label}: editorialRelease must be WITHHELD`);
  assert.equal(record.interpretationAllowed, false, `${label}: interpretationAllowed must be false`);
  if ('winnerProfileId' in record) assert.equal(record.winnerProfileId, null);
  if ('decisionOutcome' in record) assert.equal(record.decisionOutcome, 'AI_NO_DECISION');
  if ('netting' in record) assert.equal(record.netting, false);
  if ('silentSubstitutionAllowed' in record) assert.equal(record.silentSubstitutionAllowed, false);
}

test('Wave 25 C01–C03: 10x10x4 matrix (381/19, 21/40 Khâm Thiên), 5 contested stems + 9 folk swaps, and fail-closed adversarial mappings', () => {
  const full = phiTinh.inspectCrossSchoolTuHoaStemMatrix();
  assert.equal(full.ok, true);
  assertLocked(full, 'C01 full');
  assert.equal(full.profileIds.length, 10);

  let attested = 0;
  let unresolved = 0;
  let ktAttested = 0;
  let ktUnresolved = 0;
  for (const stemEntry of full.stems) {
    for (const slotEntry of stemEntry.slots) {
      for (const pid of full.profileIds) {
        if (slotEntry.carriersByProfile[pid] === 'UNRESOLVED_OR_GATED') {
          unresolved += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') ktUnresolved += 1;
        } else {
          attested += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') ktAttested += 1;
        }
      }
    }
  }
  assert.equal(attested, 381);
  assert.equal(unresolved, 19);
  assert.equal(ktAttested, 21);
  assert.equal(ktUnresolved, 19);
  assert.equal(TU_HOA_PROFILE_IDS.length, 5);
  assert.equal(phiTinh.B3_PINNED_PROFILE_IDS.length, 5);

  // C02: contested stems & 9 folk swaps
  assert.equal(phiTinh.UNATTESTED_FOLK_TU_HOA_SWAPS.length, 9);
  const folkRows = Object.fromEntries(
    TU_HOA_STEMS.map((s) => [s, [...phiTinh.EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows[s]]]),
  );
  folkRows['Nhâm'][2] = 'vu_khuc';
  const folkAudit = phiTinh.auditUnattestedFolkTuHoaVariants(folkRows);
  assert.equal(folkAudit.ok, false);
  assert.equal(folkAudit.reasonCode, 'UNATTESTED_IN_PINNED_WITNESSES');
  assert.equal(folkAudit.unattestedCount, 1);

  // C03: partial graph, mixed stem/palace, unknown profile, forged pin
  const canhChart = castLocalChart(BIRTH_CANH_1990).normalizedChart;
  const ktGraph = phiTinh.buildPhiHoaGraph(canhChart, {
    mode: phiTinh.PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    strictDisputeMode: true,
  });
  assert.equal(ktGraph.ok, true);
  assert.ok(ktGraph.edges.some((e) => e.sourceStem === 'Canh' && e.edgeStatus !== 'RESOLVED'));
  assert.equal(
    phiTinh.evaluateNatalStaticSongLocAndKyAntecedents(BIRTH_CANH_1990, {
      tuHoaProfileId: 'bac-phai-kham-thien-attested-partial',
    }).classicalSongKyAntecedents.status,
    'UNRESOLVED_OR_GATED',
  );
  assert.equal(phiTinh.resolvePalaceStems(0, canhChart).reasonCode, 'CHART_BIRTH_STEM_MISMATCH');
  assert.equal(
    phiTinh.validatePhiTinhModeAndProfile({
      mode: phiTinh.PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'NO_SUCH_PROFILE',
    }).reasonCode,
    'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE',
  );
  assert.equal(
    phiTinh.compareChartTuHoaPlacementsAcrossProfiles(BIRTH_CANH_1990, { profileIds: ['NO_SUCH_PROFILE'] }).reasonCode,
    'UNKNOWN_TU_HOA_PROFILE',
  );

  const forgedRows = Object.fromEntries(
    TU_HOA_STEMS.map((s) => [s, [...phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows[s]]]),
  );
  forgedRows['Giáp'] = ['tu_vi', 'pha_quan', 'vu_khuc', 'thai_duong'];
  const forgedSha = createHash('sha256').update(JSON.stringify(forgedRows), 'utf8').digest('hex');
  const forgedMismatch = phiTinh.auditConflictingTuHoaProfileDefinitions([
    { profileId: 't1-tan-bien-8-23', sourceId: 't1-tu-vi-dau-so-tan-bien', contentSha256: forgedSha, rows: forgedRows },
  ]);
  assert.equal(forgedMismatch.ok, false);
  assert.equal(forgedMismatch.reasonCode, 'CONTENT_SHA256_MISMATCH');
  const forgedPin = phiTinh.auditConflictingTuHoaProfileDefinitions([
    {
      profileId: 'T1-TAN-BIEN-8-23',
      sourceId: 't1-tu-vi-dau-so-tan-bien',
      contentSha256: phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].contentSha256,
      rows: phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows,
    },
  ]);
  assert.equal(forgedPin.ok, false);
  assert.equal(forgedPin.reasonCode, 'B3_PINNED_PROFILE_TAMPERED');
});

test('Wave 25 C04–C06: Wanli 1607 44-record (6/10/23/5), alias/slug collisions, school dedup & #1001 counterexamples', () => {
  const wanli = phiTinh.inspectWanli1607HistoricalMatrix();
  assert.equal(wanli.ok, true);
  assertLocked(wanli, 'C04 wanli');
  assert.equal(wanli.totalRecords, 44);
  assert.deepEqual(wanli.dispositionCounts, {
    VERIFIED_EQUIVALENT: 0,
    CONDITIONAL_EQUIVALENCE: 6,
    SCHOOL_SPECIFIC: 0,
    NAME_COLLISION: 10,
    PLACEMENT_CONFLICT: 23,
    PALACE_SCOPE_CONFLICT: 5,
    INSUFFICIENT_EVIDENCE: 0,
  });
  assert.equal(wanli.records.filter((r) => r.autoEquivalentToNamPhai === true).length, 0);
  assert.equal(wanli.records.every((r) => r.blockedFromNamPhaiServing === true), true);

  // C05: spelling aliases & Quan Phù / Quan Phủ + 5 Wanli collisions
  assert.equal(cleanStarName('Hỏa tinh (M)'), 'Hỏa Tinh');
  assert.equal(cleanStarName('Linh tinh'), 'Linh Tinh');
  assert.equal(cleanStarName('Tả Phụ'), 'Tả Phù');
  assert.notEqual(cleanStarName('Quan Phù'), cleanStarName('Quan Phủ'));
  const quanPhuStars = listCatalogStars().filter((s) => s.starId.startsWith('quan_phu_'));
  assert.equal(quanPhuStars.length, 2);
  const corpus1607 = phiTinh.loadWanli1607ComparisonCorpus();
  for (const sid of ['thien_khong', 'thien_phuc', 'thien_tho', 'thien_quy', 'hong_loan']) {
    const recMatch = corpus1607.records44.find((r) => r.starId === sid);
    assert.ok(recMatch);
    const rec = phiTinh.lookupWanli1607RecordByCell({ starId: recMatch.starId, palaceId: recMatch.palaceId });
    assert.equal(rec.ok, true);
    assert.equal(rec.found, true);
    assert.notEqual(rec.record.disposition, 'VERIFIED_EQUIVALENT');
  }

  // C06: school ordering, zero netting & #1001 combo_09 + D-3 refusal
  const mp = phiTinh.evaluateMultiPlatePhiTinhInteractions(BIRTH_GIAP_1984, {
    viewDate: VIEW_2026,
    nominalAge: 43,
  });
  assert.equal(mp.ok, true);
  assertLocked(mp, 'C06 multiPlate');
  assert.deepEqual(Object.keys(mp.crossSchoolComparison.bySchool), [...phiTinh.MULTI_PLATE_SCHOOL_IDS]);

  const ty1984 = castLocalChart({ year: 1984, month: 6, day: 15, hour: 0, gender: 1 }).normalizedChart;
  assert.equal(ty1984.byStarId.dia_khong[0].palaceId, '12');
  assert.equal(ty1984.byStarId.dia_kiep[0].palaceId, '12');
  const d3Block = createD3Hook('RUNTIME_ENGINE', { layer: 'LUU_NIEN' })(
    { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_ky' },
    'condition',
    '$',
    { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
  );
  assert.equal(d3Block.status, 'UNRESOLVED');
  assert.equal(d3Block.detail?.reasons?.[0], 'TU_HOA_DECADAL_OUT_OF_SCOPE');
});

test('Wave 25 D01–D06: 48-edge graph, 120 Lai Nhân states, Tự Hóa, Song Lộc/Kỵ strata, Kỵ Chuyển Kỵ & plate isolation', () => {
  const canhChart = castLocalChart(BIRTH_CANH_1990).normalizedChart;
  const g93 = phiTinh.buildPhiHoaGraph(canhChart, {
    mode: phiTinh.PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
    tuHoaProfileId: 'iztro-nanpai-2f00e2ab',
  });
  assert.equal(g93.ok, true);
  assert.equal(g93.edges.length, 48);
  assert.equal(new Set(g93.edges.map((e) => `${e.sourceBranchId}:${e.hoaSlot}`)).size, 48);
  for (const e of g93.edges) {
    assert.equal(e.sourceStem, modernMajorStem({ birthYearStemIndex: canhChart.lunar.canIndex, selectedBranchId: e.sourceBranchId }));
  }

  // D02: 120 Lai Nhân states
  const states = phiTinh.enumerateAll120LaiNhanStates();
  assert.equal(states.length, 120);
  assert.equal(states.filter((s) => s.laiNhanBranchId <= 2).length, 0);
  assert.equal(states.filter((s) => s.laiNhanBranchId === s.menhBranchId && s.laiNhanFunctionId === 'menh').length, 10);
  assert.equal(phiTinh.identifyLaiNhanCung(7, 3).laiNhanBranchId, 4);
  assert.equal(phiTinh.identifyLaiNhanCung(8, 3).laiNhanBranchId, 3);

  // D03: Tự Hóa Ly Tâm / Hướng Tâm & Toàn Thư boundary
  const cls = phiTinh.classifyTuHoaRelations(g93);
  assert.equal(cls.ok, true);
  assert.equal(cls.lyTamEdges.every((e) => e.fromBranchId === e.toBranchId), true);
  assert.equal(cls.huongTamEdges.every((e) => phiTinh.oppositeBranch17(e.fromBranchId) === e.toBranchId), true);

  // D04: Song Lộc / Song Kỵ two-stratum separation
  const song = phiTinh.evaluateSongLocAndSongKyContract(BIRTH_CANH_1990, { viewDate: VIEW_2026, nominalAge: 37 });
  assert.equal(song.ok, true);
  assertLocked(song, 'D04 song');
  assert.equal(song.classicalAndMultiPlateKeptSeparate, true);
  assert.equal(song.duplicatePathCount, 0);

  // D05: Kỵ Chuyển Kỵ bounds & unknown options
  assert.equal(phiTinh.traceKyChuyenKy(g93, 1).maxHops, 12);
  assert.equal(phiTinh.traceKyChuyenKy(g93, 1, { maxHops: 2 }).maxHops, 2);
  assert.equal(phiTinh.traceKyChuyenKy(g93, 1, { maxHops: 0 }).reasonCode, 'INVALID_MAX_HOPS');
  assert.equal(phiTinh.traceKyChuyenKy(g93, 1, { maxHops: 25 }).reasonCode, 'INVALID_MAX_HOPS');
  assert.equal(phiTinh.traceKyChuyenKy(g93, 1, { unknownOpt: true }).reasonCode, 'INVALID_OPTIONS');

  // D06: Default-off runtime parity untouched
  assert.equal(castPublicNatalChart(BIRTH_CANH_1990).normalizedChart.ok, true);
  assert.deepEqual(
    runFourLayerChartPipeline(BIRTH_CANH_1990, { viewDate: VIEW_2026 }),
    evaluateWholeChartPipeline(BIRTH_CANH_1990, {
      viewDate: VIEW_2026,
      includeWave24Reconciliation: false,
      includeTemporalWpqContracts: false,
      includeControlledSynthesisAxes: false,
    }),
  );
});

test('Wave 25 D07–D10: WPQ-01..08, Đẩu Quân leap-day-15 2023-04-05 & 1995-10-03, 2117-02-01 uncertainty & #997/#1001 operator', () => {
  // D07
  const wpq1990 = phiTinh.evaluateAllWpqTemporalPredicates(BIRTH_CANH_1990, { year: 2005, month: 6, day: 15 });
  assert.equal(wpq1990.ok, true);
  assertLocked(wpq1990, 'D07 wpq1990');
  assert.equal(wpq1990.nominalAge, 16);
  assert.equal(wpq1990.predicates.WPQ_01.quanshuClassicalMajor.branchName, 'Thìn');
  assert.equal(wpq1990.predicates.WPQ_01.iztroModernMajor.branchName, 'Mão');
  assert.equal(wpq1990.predicates.WPQ_07.toanThuAndVnTamHopPeriodTuHoa, 'ZERO_DAI_HAN_AND_LUU_NIEN_TU_HOA');

  // D08: 2023-04-04 (14), 2023-04-05 (15), 2023-04-06 (16), 1995-10-03 (leap 8 day 10)
  const dq14 = phiTinh.evaluateDauQuanAndLeapBoundaryContract({ year: 2023, month: 4, day: 4, hour: 8, gender: 1 }, { year: 2035, month: 6, day: 15 });
  const dq15 = phiTinh.evaluateDauQuanAndLeapBoundaryContract({ year: 2023, month: 4, day: 5, hour: 8, gender: 1 }, { year: 2035, month: 6, day: 15 });
  const dq16 = phiTinh.evaluateDauQuanAndLeapBoundaryContract({ year: 2023, month: 4, day: 6, hour: 8, gender: 1 }, { year: 2035, month: 6, day: 15 });
  const dq1995 = phiTinh.evaluateDauQuanAndLeapBoundaryContract({ year: 1995, month: 10, day: 3, hour: 8, gender: 1 }, VIEW_2026);
  assert.equal(dq14.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'BLOCKED');
  assert.equal(dq14.leapAndBoundaryContract.classicalMajorLeapGateReason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
  assert.equal(dq14.leapAndBoundaryContract.b3AnSaoMonth, 2);
  assert.equal(dq15.leapAndBoundaryContract.natalLunarDay, 15);
  assert.equal(dq15.leapAndBoundaryContract.b3AnSaoMonth, 3);
  assert.equal(dq15.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'SUPPORTED_WITH_CONVENTION');
  assert.equal(dq16.leapAndBoundaryContract.natalLunarDay, 16);
  assert.equal(dq1995.leapAndBoundaryContract.natalLunarMonth, 8);
  assert.equal(dq1995.leapAndBoundaryContract.natalLunarDay, 10);
  assert.equal(dq1995.leapAndBoundaryContract.b3AnSaoMonth, 8);
  assert.equal(dq1995.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'BLOCKED');
  assert.equal(dq1995.leapAndBoundaryContract.classicalMajorLeapGateReason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');

  // D09: 2117-02-01 + uncertain table + unknown hour + pre-birth + pre-Đại Vận + Tết
  for (const iso of b3LunarYearUncertainDates()) {
    const [year, month, day] = iso.split('-').map(Number);
    const res = phiTinh.evaluateAllWpqTemporalPredicates({ year, month, day, hour: 8, gender: 1 }, VIEW_2026);
    assert.equal(res.ok, false);
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  }
  assert.equal(
    phiTinh.evaluateAllWpqTemporalPredicates({ year: 1990, month: 6, day: 15, hour: null, gender: 1 }, VIEW_2026).ok,
    false,
  );
  assert.equal(
    phiTinh.evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_1990, { viewDate: { year: 1989, month: 6, day: 15 } }).reasonCode,
    'VIEW_DATE_BEFORE_NATAL_YEAR',
  );
  assert.equal(
    phiTinh.evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_1990, { viewDate: { year: 1990, month: 6, day: 1 } }).reasonCode,
    'VIEW_DATE_BEFORE_BIRTH',
  );
  const preDaiVanRes = phiTinh.evaluateDaiVanAndTrangSinhProfile(BIRTH_CANH_1990, { nominalAge: 1 });
  assert.equal(preDaiVanRes.requestedAgeComparison.dv1Status, 'NOT_APPLIED');
  assert.equal(preDaiVanRes.requestedAgeComparison.dv1Reason, 'before_first_period');
  assert.equal(convertB3({ year: 2026, month: 2, day: 16 }).lunar.lunarYear, 2025);
  assert.equal(convertB3({ year: 2026, month: 2, day: 17 }).lunar.lunarYear, 2026);

  // D10: #997 / #1001 D-7-gated temporal transit boundary operator
  const mau2024 = phiTinh.evaluateWave25TemporalTransitBoundaries(BIRTH_MAU_1988, { year: 2024, month: 6, day: 15 });
  assert.equal(mau2024.ok, true);
  assertLocked(mau2024, 'D10 mau2024');
  assert.equal(mau2024.predicates.thienLaAtChenForChenNative.isChenNative, true);
  assert.equal(mau2024.predicates.thienLaAtChenForChenNative.anyTransitAtChen, true);
  assert.equal(mau2024.predicates.thienLaAtChenForChenNative.d7Status, 'BLOCKED_UNADOPTED');
  assert.equal(mau2024.predicates.menhThanAge30Boundary.age30HardCutoffAdopted, false);
  assert.ok(phiTinh.WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001.unsupportedForAnti2Clarification.length >= 6);
  assert.equal(
    phiTinh.evaluateWave25TemporalTransitBoundaries({ year: 2117, month: 2, day: 1, hour: 8, gender: 1 }, VIEW_2026).reasonCode,
    'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
  );
});

test('Wave 25 P2 Hardening: hostile Proxy/getter/null/unknown options, sealed-seed immutability & --check parity', () => {
  let trapHits = 0;
  const trapProxy = new Proxy(
    { input: BIRTH_CANH_1990, chart: castLocalChart(BIRTH_CANH_1990).normalizedChart, digest: '0'.repeat(64) },
    {
      get() {
        trapHits += 1;
        throw new Error('PROXY_GET');
      },
      ownKeys() {
        trapHits += 1;
        throw new Error('PROXY_OWNKEYS');
      },
      getOwnPropertyDescriptor() {
        trapHits += 1;
        throw new Error('PROXY_DESC');
      },
    },
  );
  const proxyCtx = phiTinh.createTemporalEvalContext(trapProxy);
  assert.equal(trapHits, 0);
  assert.equal(phiTinh.getContextNatalRecord(BIRTH_CANH_1990, proxyCtx).ok, true);

  // Caller mutation after seeding cannot mutate cached context chart
  const mutableCast = castLocalChart(BIRTH_CANH_1990).normalizedChart;
  const mutClone = JSON.parse(JSON.stringify(mutableCast));
  const digest = chartDigest(mutClone);
  const isolatedCtx = phiTinh.createTemporalEvalContext({ input: BIRTH_CANH_1990, chart: mutClone, digest });
  mutClone.palaces[0].branchId = 99;
  assert.equal(phiTinh.getContextNatalRecord(BIRTH_CANH_1990, isolatedCtx).chart.palaces[0].branchId, 1);

  // Forged chart with self-consistent fake digest must be rejected during seeding
  const forgedChart = JSON.parse(JSON.stringify(mutableCast));
  forgedChart.palaces[0].branchId = 9;
  const forgedDigest = chartDigest(forgedChart);
  const forgedCtx = phiTinh.createTemporalEvalContext({ input: BIRTH_CANH_1990, chart: forgedChart, digest: forgedDigest });
  // Must resolve authentic chart from castLocalChart, not the forged seed
  assert.equal(phiTinh.getContextNatalRecord(BIRTH_CANH_1990, forgedCtx).chart.palaces[0].branchId, 1);

  // Null / unknown option hardening
  const folkRows = Object.fromEntries(
    TU_HOA_STEMS.map((s) => [s, [...phiTinh.EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows[s]]]),
  );
  assert.equal(phiTinh.auditUnattestedFolkTuHoaVariants(folkRows, null).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.auditUnattestedFolkTuHoaVariants(folkRows, { bogus: 1 }).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.evaluateAllWpqTemporalPredicates(BIRTH_CANH_1990, VIEW_2026, null).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.evaluateWave25TemporalTransitBoundaries(BIRTH_CANH_1990, VIEW_2026, null).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.evaluateWave25TemporalTransitBoundaries(BIRTH_CANH_1990, VIEW_2026, { extra: 1 }).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.inspectCrossSchoolTuHoaStemMatrix(0, null).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.inspectCrossSchoolTuHoaStemMatrix(0, { bogus: true }).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.resolvePalaceStems(0, null, { bogus: true }).reasonCode, 'INVALID_OPTIONS_INPUT');
  assert.equal(phiTinh.classifyTuHoaRelations([], { bogus: true }).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.detectLocTuyKyTau([], { bogus: true }).reasonCode, 'INVALID_OPTIONS');
  assert.equal(phiTinh.analyzePhiHoaStructuralRelations([], { bogus: true }).reasonCode, 'INVALID_OPTIONS');

  // Verify deterministic builder parity on committed Wave 25 JSON & LF/hygiene invariants
  const jsonBuf = readFileSync(WAVE25_ARTIFACT_PATH);
  assert.equal(jsonBuf.includes(0x0d), false);
  assert.equal(jsonBuf.toString('utf8'), buildAuditArtifact());
});
