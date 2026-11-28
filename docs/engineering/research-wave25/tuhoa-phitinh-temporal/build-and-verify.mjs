#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates, convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../../../backend/src/engine/constants.js';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { cleanStarName } from '../../../../backend/src/engine/starNames.js';
import { evaluateWholeChartPipeline, runFourLayerChartPipeline } from '../../../../backend/private/integrationHub/index.js';
import { castLocalChart as castPublicNatalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { createD3Hook } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { D7_CONVENTION_DECISIONS, D7_WAVE2_BOUNDARY_LOCKS, d7ConventionAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { CLASSICAL_MAJOR_PROFILE } from '../../../../backend/src/time/classicalMajor.js';
import { MODERN_MAJOR_PROFILE, modernMajorStem } from '../../../../backend/src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE } from '../../../../backend/src/time/modernMinor.js';
import { LUU_THAI_TUE_PROFILE } from '../../../../backend/src/time/temporalStructure.js';

import * as phiTinh from '../../../../backend/private/phiTinh/index.js';
import { chartDigestLocal as chartDigest, castLocalChart } from '../../../../backend/private/phiTinh/chartDigestLocal.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');
const ARTIFACT_PATH = path.join(__dirname, 'wave25-tuhoa-phitinh-temporal-audit.v1.json');

const GOVERNANCE_LOCK_HEADER = Object.freeze({
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  d7Adopted: false,
  d3NonNatalAuthorized: false,
  silentSubstitutionAllowed: false,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  definiteFutureEventPredictionsAllowed: false,
  scoring: 'NONE',
  netting: false,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  expertVerified: false,
});

function sha256Lf(filePath) {
  const normalized = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  return createHash('sha256').update(normalized, 'utf8').digest('hex');
}

function stableJson(value) {
  return JSON.stringify(value, null, 2) + '\n';
}

function assertGovernanceLocks(record, label) {
  assert.equal(record.publication, 'WITHHELD', `${label}: publication must be WITHHELD`);
  assert.equal(record.editorialRelease, 'WITHHELD', `${label}: editorialRelease must be WITHHELD`);
  assert.equal(record.interpretationAllowed, false, `${label}: interpretationAllowed must be false`);
  if ('winnerProfileId' in record) {
    assert.equal(record.winnerProfileId, null, `${label}: winnerProfileId must be null`);
  }
  if ('decisionOutcome' in record) {
    assert.equal(record.decisionOutcome, 'AI_NO_DECISION', `${label}: decisionOutcome must be AI_NO_DECISION`);
  }
  if ('netting' in record) {
    assert.equal(record.netting, false, `${label}: netting must be false`);
  }
  if ('silentSubstitutionAllowed' in record) {
    assert.equal(record.silentSubstitutionAllowed, false, `${label}: silentSubstitutionAllowed must be false`);
  }
}

function findForbiddenPaths(obj, pathPrefix = '$', hits = []) {
  if (typeof obj === 'string') {
    if (/(?:[A-Za-z]:\\|\/Users\/|file:\/\/\/)/.test(obj)) {
      hits.push({ path: pathPrefix, value: obj.slice(0, 80) });
    }
    return hits;
  }
  if (Array.isArray(obj)) {
    obj.forEach((v, idx) => findForbiddenPaths(v, `${pathPrefix}[${idx}]`, hits));
    return hits;
  }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      findForbiddenPaths(v, `${pathPrefix}.${k}`, hits);
    }
  }
  return hits;
}

function buildAuditArtifact() {
  const sampleBirthMau = { year: 1988, month: 6, day: 15, hour: 8, gender: 1 };
  const sampleBirthCanh = { year: 1990, month: 6, day: 15, hour: 8, gender: 1 };
  const sampleBirthGiap = { year: 1984, month: 4, day: 10, hour: 6, gender: 1 };
  const sampleBirthNham = { year: 1992, month: 5, day: 12, hour: 10, gender: -1 };
  const sampleView2026 = { year: 2026, month: 6, day: 15 };

  // --------------------------------------------------------------------------
  // Workstream C — Tứ Hóa & School Isolation (C01–C06)
  // --------------------------------------------------------------------------

  // C01: 10x10x4 matrix (381 attested / 19 unresolved, 21/40 Khâm Thiên partial)
  const fullMatrix = phiTinh.inspectCrossSchoolTuHoaStemMatrix();
  assert.equal(fullMatrix.ok, true);
  assertGovernanceLocks(fullMatrix, 'C01 fullMatrix');
  assert.equal(fullMatrix.profileIds.length, 10);
  const matrixStats = {
    profilesCount: fullMatrix.profileIds.length,
    stemsCount: TU_HOA_STEMS.length,
    slotsCount: TU_HOA_SLOTS.length,
    totalMatrixCells: 10 * 10 * 4,
    attestedCellsCount: 0,
    unresolvedCellsCount: 0,
    khamThienAttestedCount: 0,
    khamThienUnresolvedCount: 0,
  };
  for (const stemEntry of fullMatrix.stems) {
    for (const slotEntry of stemEntry.slots) {
      for (const pid of fullMatrix.profileIds) {
        const star = slotEntry.carriersByProfile[pid];
        if (star === 'UNRESOLVED_OR_GATED') {
          matrixStats.unresolvedCellsCount += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') matrixStats.khamThienUnresolvedCount += 1;
        } else {
          matrixStats.attestedCellsCount += 1;
          if (pid === 'bac-phai-kham-thien-attested-partial') matrixStats.khamThienAttestedCount += 1;
        }
      }
    }
  }
  assert.equal(matrixStats.attestedCellsCount, 381);
  assert.equal(matrixStats.unresolvedCellsCount, 19);
  assert.equal(matrixStats.khamThienAttestedCount, 21);
  assert.equal(matrixStats.khamThienUnresolvedCount, 19);

  // C02: Five contested stems + 9 folk swaps + authority lookup vs adoption
  const contestedStems = ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const contestedStemMatrix = {};
  for (const stemName of contestedStems) {
    const stemIdx = TU_HOA_STEMS.indexOf(stemName);
    const single = phiTinh.inspectCrossSchoolTuHoaStemMatrix(stemIdx);
    assert.equal(single.ok, true);
    contestedStemMatrix[stemName] = Object.fromEntries(
      phiTinh.ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => [
        pid,
        TU_HOA_SLOTS.map((_, slotIdx) => single.stemEntry.slots[slotIdx].carriersByProfile[pid]),
      ]),
    );
  }
  const folkSwapAuditRows = {};
  for (const stemName of TU_HOA_STEMS) {
    folkSwapAuditRows[stemName] = [...phiTinh.EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows[stemName]];
  }
  folkSwapAuditRows['Nhâm'][2] = 'vu_khuc';
  const folkAudit = phiTinh.auditUnattestedFolkTuHoaVariants(folkSwapAuditRows);
  assert.equal(folkAudit.ok, false);
  assert.equal(folkAudit.reasonCode, 'UNATTESTED_IN_PINNED_WITNESSES');
  assert.equal(folkAudit.unattestedCount, 1);
  assert.equal(phiTinh.UNATTESTED_FOLK_TU_HOA_SWAPS.length, 9);

  // C03: Partial profile graph, mixed stem/palace, unknown profile, forged mapping
  const canhChart = castLocalChart(sampleBirthCanh).normalizedChart;
  const khamThienCanhGraph = phiTinh.buildPhiHoaGraph(canhChart, {
    mode: phiTinh.PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    strictDisputeMode: true,
  });
  assert.equal(khamThienCanhGraph.ok, true);
  const khamThienUnresolvedEdges = khamThienCanhGraph.edges.filter(
    (e) => e.sourceStem === 'Canh' && e.edgeStatus !== 'RESOLVED',
  );
  assert.ok(khamThienUnresolvedEdges.length > 0);
  const khamThienPartialSong = phiTinh.evaluateNatalStaticSongLocAndKyAntecedents(sampleBirthCanh, {
    tuHoaProfileId: 'bac-phai-kham-thien-attested-partial',
  });
  assert.equal(khamThienPartialSong.ok, true);
  assert.equal(khamThienPartialSong.classicalSongKyAntecedents.status, 'UNRESOLVED_OR_GATED');
  const mixedStemFail = phiTinh.resolvePalaceStems(0, canhChart);
  assert.equal(mixedStemFail.ok, false);
  assert.equal(mixedStemFail.reasonCode, 'CHART_BIRTH_STEM_MISMATCH');
  const unknownProfileFail = phiTinh.validatePhiTinhModeAndProfile({
    mode: phiTinh.PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'UNKNOWN_FORGED_PROFILE',
  });
  assert.equal(unknownProfileFail.ok, false);
  assert.equal(unknownProfileFail.reasonCode, 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE');
  const unknownCmpFail = phiTinh.compareChartTuHoaPlacementsAcrossProfiles(sampleBirthCanh, {
    profileIds: ['UNKNOWN_FORGED_PROFILE'],
  });
  assert.equal(unknownCmpFail.ok, false);
  assert.equal(unknownCmpFail.reasonCode, 'UNKNOWN_TU_HOA_PROFILE');
  const tamperedRows = {};
  for (const s of TU_HOA_STEMS) {
    tamperedRows[s] = [...phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows[s]];
  }
  tamperedRows['Giáp'] = ['tu_vi', 'pha_quan', 'vu_khuc', 'thai_duong'];
  const forgedHash = createHash('sha256').update(JSON.stringify(tamperedRows), 'utf8').digest('hex');
  const forgedHashFail = phiTinh.auditConflictingTuHoaProfileDefinitions([
    {
      profileId: 't1-tan-bien-8-23',
      sourceId: 't1-tu-vi-dau-so-tan-bien',
      contentSha256: forgedHash,
      rows: tamperedRows,
    },
  ]);
  assert.equal(forgedHashFail.ok, false);
  assert.equal(forgedHashFail.reasonCode, 'CONTENT_SHA256_MISMATCH');
  const forgedPinFail = phiTinh.auditConflictingTuHoaProfileDefinitions([
    {
      profileId: 'T1-TAN-BIEN-8-23',
      sourceId: 't1-tu-vi-dau-so-tan-bien',
      contentSha256: phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].contentSha256,
      rows: phiTinh.EXTENDED_TU_HOA_PROFILES['t1-tan-bien-8-23'].rows,
    },
  ]);
  assert.equal(forgedPinFail.ok, false);
  assert.equal(forgedPinFail.reasonCode, 'B3_PINNED_PROFILE_TAMPERED');

  // C04: 44-record Wanli 1607 historical comparison pin (6/10/23/5)
  const wanliMatrix = phiTinh.inspectWanli1607HistoricalMatrix();
  assert.equal(wanliMatrix.ok, true);
  assertGovernanceLocks(wanliMatrix, 'C04 wanliMatrix');
  assert.equal(wanliMatrix.totalRecords, 44);
  assert.deepEqual(wanliMatrix.dispositionCounts, {
    VERIFIED_EQUIVALENT: 0,
    CONDITIONAL_EQUIVALENCE: 6,
    SCHOOL_SPECIFIC: 0,
    NAME_COLLISION: 10,
    PLACEMENT_CONFLICT: 23,
    PALACE_SCOPE_CONFLICT: 5,
    INSUFFICIENT_EVIDENCE: 0,
  });
  assert.equal(wanliMatrix.records.filter((r) => r.autoEquivalentToNamPhai === true).length, 0);
  assert.equal(wanliMatrix.records.every((r) => r.blockedFromNamPhaiServing === true), true);
  const wanliChartCmp = phiTinh.compareChartAgainstWanli1607Provenance(sampleBirthGiap);
  assert.equal(wanliChartCmp.ok, true);
  assert.equal(wanliChartCmp.matchingB3CellRecordsOnChart.every((r) => r.autoEquivalentToNamPhai === false), true);

  // C05: Alias & name-collision handling
  const catalogStars = listCatalogStars();
  const slugMap = new Map();
  for (const star of catalogStars) {
    const base = star.displayName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_');
    slugMap.set(base, [...(slugMap.get(base) || []), { starId: star.starId, displayName: star.displayName }]);
  }
  const catalogSlugCollisions = [...slugMap.entries()]
    .filter(([, arr]) => arr.length > 1)
    .map(([slug, stars]) => ({ slug, stars }));
  assert.equal(catalogSlugCollisions.length, 1);
  assert.equal(catalogSlugCollisions[0].slug, 'quan_phu');

  const wanliCorpus = phiTinh.loadWanli1607ComparisonCorpus();
  const keyCollisions = ['thien_khong', 'thien_phuc', 'thien_tho', 'thien_quy', 'hong_loan'].map((starId) => {
    const recMatch = wanliCorpus.records44.find((r) => r.starId === starId);
    assert.ok(recMatch, `Expected 1607 corpus record for ${starId}`);
    const rec = phiTinh.lookupWanli1607RecordByCell({ starId: recMatch.starId, palaceId: recMatch.palaceId });
    assert.equal(rec.ok, true, `Expected lookup for ${starId}`);
    assert.equal(rec.found, true, `Expected found=true for ${starId}`);
    assert.notEqual(rec.record.disposition, 'VERIFIED_EQUIVALENT');
    return {
      starId,
      cell: rec.cell,
      disposition: rec.record.disposition,
    };
  });

  // C06: School selection, ordering, dedup without cross-school scoring/netting + #1001 counterexamples
  const multiPlateGiap = phiTinh.evaluateMultiPlatePhiTinhInteractions(sampleBirthGiap, {
    viewDate: sampleView2026,
    nominalAge: 43,
  });
  assert.equal(multiPlateGiap.ok, true);
  assertGovernanceLocks(multiPlateGiap, 'C06 multiPlateGiap');
  assert.deepEqual(
    Object.keys(multiPlateGiap.crossSchoolComparison.bySchool),
    [...phiTinh.MULTI_PLATE_SCHOOL_IDS],
  );
  // #1001 D01 combo_09 Tý-hour Dia Khong / Dia Kiep verification
  const tyHourSamples = [1984, 1990].map((yr) => {
    const c = castLocalChart({ year: yr, month: 6, day: 15, hour: 0, gender: 1 }).normalizedChart;
    const dkPalace = c.byStarId.dia_khong?.[0]?.palaceId ?? null;
    const dkpPalace = c.byStarId.dia_kiep?.[0]?.palaceId ?? null;
    assert.equal(dkPalace, '12');
    assert.equal(dkpPalace, '12');
    const menhBranch = c.palaces.find((p) => p.functionId === 'menh')?.branchId ?? null;
    return { year: yr, hour: 0, menhBranch, diaKhongPalaceId: dkPalace, diaKiepPalaceId: dkpPalace };
  });
  // D-3 non-natal refusal for combo_22 / combo_41a/b
  const d3BlockedLoc = createD3Hook('RUNTIME_ENGINE', { layer: 'DAI_HAN' })(
    { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
    'condition',
    '$',
    { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
  );
  assert.equal(d3BlockedLoc.status, 'UNRESOLVED');
  assert.equal(d3BlockedLoc.detail?.reasons?.[0], 'TU_HOA_DECADAL_OUT_OF_SCOPE');

  // --------------------------------------------------------------------------
  // Workstream D — Phi Tinh Mechanics & Temporal Execution (D01–D10)
  // --------------------------------------------------------------------------

  // D01: 48-edge graph uniqueness, palace-can calculation, target identity
  const d01Profiles = ['iztro-nanpai-2f00e2ab', 'quanshu-ming-w1-ai', 't1-tan-bien-8-23', 'bac-phai-kham-thien-18-star'];
  const d01Checks = d01Profiles.map((pid) => {
    const g = phiTinh.buildPhiHoaGraph(canhChart, {
      mode:
        pid === 'bac-phai-kham-thien-18-star'
          ? phiTinh.PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET
          : phiTinh.PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: pid,
      ...(pid === 'bac-phai-kham-thien-18-star' ? { strictDisputeMode: true } : {}),
    });
    assert.equal(g.ok, true);
    assert.equal(g.edges.length, 48);
    const uniqueKeys = new Set(g.edges.map((e) => `${e.sourceBranchId}:${e.hoaSlot}`));
    assert.equal(uniqueKeys.size, 48);
    const resolved = g.edges.filter((e) => e.edgeStatus === 'RESOLVED').length;
    const unresolved = g.edges.filter((e) => e.edgeStatus !== 'RESOLVED').length;
    for (const e of g.edges) {
      assert.equal(e.sourceStem, modernMajorStem({ birthYearStemIndex: canhChart.lunar.canIndex, selectedBranchId: e.sourceBranchId }));
    }
    return { profileId: pid, edgeCount: g.edges.length, resolved, unresolved };
  });

  // D02: 120 Lai Nhân states (Dần..Hợi, Tân/Nhâm collision, 10 self-origin, 1..6 parity)
  const states120 = phiTinh.enumerateAll120LaiNhanStates();
  assert.equal(states120.length, 120);
  const excludedTySuuCount = states120.filter((s) => s.laiNhanBranchId === 1 || s.laiNhanBranchId === 2).length;
  const selfOriginCount = states120.filter((s) => s.laiNhanBranchId === s.menhBranchId && s.laiNhanFunctionId === 'menh').length;
  const maxCcwOrdinal = Math.max(...states120.map((s) => s.laiNhanCcwOrdinal));
  assert.equal(excludedTySuuCount, 0);
  assert.equal(selfOriginCount, 10);
  assert.equal(maxCcwOrdinal, 12);
  const tanChartMatch = phiTinh.identifyLaiNhanCung(7, 3);
  const nhamChartMatch = phiTinh.identifyLaiNhanCung(8, 3);
  assert.equal(tanChartMatch.ok, true);
  assert.equal(tanChartMatch.laiNhanBranchId, 4);
  assert.equal(nhamChartMatch.ok, true);
  assert.equal(nhamChartMatch.laiNhanBranchId, 3);

  // D03: Tự Hóa Ly Tâm / Hướng Tâm & non-overextension to Toàn Thư
  const g93Canh = phiTinh.buildPhiHoaGraph(canhChart, {
    mode: phiTinh.PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
    tuHoaProfileId: 'iztro-nanpai-2f00e2ab',
  });
  const relCanh = phiTinh.classifyTuHoaRelations(g93Canh);
  assert.equal(relCanh.ok, true);
  assert.equal(relCanh.lyTamEdges.every((e) => e.fromBranchId === e.toBranchId), true);
  assert.equal(relCanh.huongTamEdges.every((e) => phiTinh.oppositeBranch17(e.fromBranchId) === e.toBranchId), true);
  const matrixCross = phiTinh.verifyTuHoaPhiTinhCrossSchoolMatrix(canhChart);
  assert.equal(matrixCross.ok, true);

  // D04: Song Lộc / Song Kỵ two-stratum contracts
  const songTwoStratum = phiTinh.evaluateSongLocAndSongKyContract(sampleBirthCanh, {
    viewDate: sampleView2026,
    nominalAge: 37,
  });
  assert.equal(songTwoStratum.ok, true);
  assertGovernanceLocks(songTwoStratum, 'D04 songTwoStratum');
  assert.equal(songTwoStratum.classicalAndMultiPlateKeptSeparate, true);
  assert.equal(songTwoStratum.duplicatePathCount, 0);

  // D05: Kỵ Chuyển Kỵ traversal (default/caller maxHops, cycles, incomplete, duplicates, invalid options)
  const kyTraceDefault = phiTinh.traceKyChuyenKy(g93Canh, 1);
  assert.equal(kyTraceDefault.ok, true);
  assert.equal(kyTraceDefault.maxHops, 12);
  const kyTrace1Hop = phiTinh.traceKyChuyenKy(g93Canh, 1, { maxHops: 1 });
  assert.equal(kyTrace1Hop.maxHops, 1);
  const kyTraceIncomplete = phiTinh.traceKyChuyenKy(khamThienCanhGraph, 3);
  assert.equal(kyTraceIncomplete.ok, false);
  assert.equal(kyTraceIncomplete.terminationReason, 'TERMINATED_UNRESOLVED_EDGE');
  const invalidMaxHopsZero = phiTinh.traceKyChuyenKy(g93Canh, 1, { maxHops: 0 });
  assert.equal(invalidMaxHopsZero.ok, false);
  assert.equal(invalidMaxHopsZero.reasonCode, 'INVALID_MAX_HOPS');
  const unknownKyOpt = phiTinh.traceKyChuyenKy(g93Canh, 1, { bogusOption: true });
  assert.equal(unknownKyOpt.ok, false);
  assert.equal(unknownKyOpt.reasonCode, 'INVALID_OPTIONS');

  // D06: Natal/Đại Vận/Lưu Niên plate isolation & default-off compatibility
  const defaultPreview = castPublicNatalChart(sampleBirthCanh);
  assert.equal(defaultPreview.normalizedChart.ok, true);
  const pipeDef = runFourLayerChartPipeline(sampleBirthCanh, { viewDate: sampleView2026 });
  const pipeFalse = evaluateWholeChartPipeline(sampleBirthCanh, {
    viewDate: sampleView2026,
    includeWave24Reconciliation: false,
    includeTemporalWpqContracts: false,
    includeControlledSynthesisAxes: false,
  });
  assert.deepEqual(pipeDef, pipeFalse);
  assert.equal(multiPlateGiap.netting, false);

  // D07: WPQ-01..08 mapping & execution
  const wpqMap = phiTinh.inspectWpqTemporalContractMapping();
  assert.equal(wpqMap.ok, true);
  assert.equal(wpqMap.totalPredicates, 8);
  assertGovernanceLocks(wpqMap, 'D07 wpqMap');
  const wpqExec = phiTinh.evaluateAllWpqTemporalPredicates(sampleBirthCanh, { year: 2006, month: 6, day: 15 });
  assert.equal(wpqExec.ok, true);
  assert.equal(wpqExec.nominalAge, 17);
  assert.equal(wpqExec.gateAssertions.d7Adopted, false);
  assert.equal(wpqExec.gateAssertions.d3NonNatalAuthorized, false);
  assert.equal(wpqExec.gateAssertions.lifeEventPredictionsEmitted, 0);
  // 1990-06-15 h=8 age=16 witness from #1001 D05
  const wpq1990Age16 = phiTinh.evaluateAllWpqTemporalPredicates(sampleBirthCanh, { year: 2005, month: 6, day: 15 });
  assert.equal(wpq1990Age16.ok, true);
  assert.equal(wpq1990Age16.nominalAge, 16);
  assert.equal(wpq1990Age16.predicates.WPQ_01.quanshuClassicalMajor.branchName, 'Thìn');
  assert.equal(wpq1990Age16.predicates.WPQ_01.iztroModernMajor.branchName, 'Mão');
  assert.equal(wpq1990Age16.predicates.WPQ_07.toanThuAndVnTamHopPeriodTuHoa, 'ZERO_DAI_HAN_AND_LUU_NIEN_TU_HOA');

  // D08: Đẩu Quân leap-day-15 2023-04-05 + adjacent days + 1995-10-03 leap-day-10
  const dqDay14 = phiTinh.evaluateDauQuanAndLeapBoundaryContract(
    { year: 2023, month: 4, day: 4, hour: 8, gender: 1 },
    { year: 2035, month: 6, day: 15 },
  );
  const dqDay15 = phiTinh.evaluateDauQuanAndLeapBoundaryContract(
    { year: 2023, month: 4, day: 5, hour: 8, gender: 1 },
    { year: 2035, month: 6, day: 15 },
  );
  const dqDay16 = phiTinh.evaluateDauQuanAndLeapBoundaryContract(
    { year: 2023, month: 4, day: 6, hour: 8, gender: 1 },
    { year: 2035, month: 6, day: 15 },
  );
  const dq1995 = phiTinh.evaluateDauQuanAndLeapBoundaryContract(
    { year: 1995, month: 10, day: 3, hour: 8, gender: 1 },
    { year: 2025, month: 6, day: 15 },
  );
  for (const res of [dqDay14, dqDay15, dqDay16, dq1995]) {
    assert.equal(res.ok, true);
    assertGovernanceLocks(res, 'D08 leap boundary');
  }
  assert.equal(dqDay14.leapAndBoundaryContract.isLeapMonthBirth, true);
  assert.equal(dqDay14.leapAndBoundaryContract.natalLunarDay, 14);
  assert.equal(dqDay14.leapAndBoundaryContract.b3AnSaoMonth, 2);
  assert.equal(dqDay14.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'BLOCKED');
  assert.equal(dqDay14.leapAndBoundaryContract.classicalMajorLeapGateReason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');
  assert.equal(dqDay15.leapAndBoundaryContract.natalLunarDay, 15);
  assert.equal(dqDay15.leapAndBoundaryContract.b3AnSaoMonth, 3);
  assert.equal(dqDay15.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'SUPPORTED_WITH_CONVENTION');
  assert.equal(dqDay16.leapAndBoundaryContract.natalLunarDay, 16);
  assert.equal(dqDay16.leapAndBoundaryContract.b3AnSaoMonth, 3);
  assert.equal(dq1995.leapAndBoundaryContract.natalLunarMonth, 8);
  assert.equal(dq1995.leapAndBoundaryContract.natalLunarDay, 10);
  assert.equal(dq1995.leapAndBoundaryContract.b3AnSaoMonth, 8);
  assert.equal(dq1995.leapAndBoundaryContract.classicalMajorLeapGateStatus, 'BLOCKED');
  assert.equal(dq1995.leapAndBoundaryContract.classicalMajorLeapGateReason, 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT');

  // D09: 2117-02-01 + all uncertain lunar dates, unknown hour, pre-birth, pre-Đại Vận, midyear, invalid period
  const unc2117 = phiTinh.evaluateAllWpqTemporalPredicates({ year: 2117, month: 2, day: 1, hour: 8, gender: 1 }, sampleView2026);
  assert.equal(unc2117.ok, false);
  assert.equal(unc2117.status, 'UNRESOLVED');
  assert.equal(unc2117.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
  const unknownHourFail = phiTinh.evaluateAllWpqTemporalPredicates({ year: 1990, month: 6, day: 15, hour: null, gender: 1 }, sampleView2026);
  assert.equal(unknownHourFail.ok, false);
  const preBirthFail = phiTinh.evaluateMultiPlatePhiTinhInteractions(sampleBirthCanh, { viewDate: { year: 1989, month: 6, day: 15 } });
  assert.equal(preBirthFail.ok, false);
  assert.equal(preBirthFail.reasonCode, 'VIEW_DATE_BEFORE_NATAL_YEAR');
  const preDaiVan = phiTinh.evaluateDaiVanAndTrangSinhProfile(sampleBirthCanh, { nominalAge: 1 });
  assert.equal(preDaiVan.ok, true);
  assert.equal(preDaiVan.requestedAgeComparison.dv1Status, 'NOT_APPLIED');
  assert.equal(preDaiVan.requestedAgeComparison.dv1Reason, 'before_first_period');
  const preTet2026 = phiTinh.evaluateTieuVanAndLuuTinhOverlay(sampleBirthCanh, { year: 2026, month: 2, day: 16 });
  const postTet2026 = phiTinh.evaluateTieuVanAndLuuTinhOverlay(sampleBirthCanh, { year: 2026, month: 2, day: 17 });
  assert.equal(preTet2026.viewingLunarYear, 2025);
  assert.equal(postTet2026.viewingLunarYear, 2026);
  const badPeriod = phiTinh.evaluateClassicalFiveYearNamBacDauSplit(sampleBirthCanh, { nominalAge: 0 });
  assert.equal(badPeriod.ok, false);
  assert.equal(badPeriod.reasonCode, 'INVALID_NOMINAL_AGE');

  // D10: Wave 25 (#997 & #1001) D-7-gated temporal transit boundaries & Anti 2 clarification register
  const w25TransitMau = phiTinh.evaluateWave25TemporalTransitBoundaries(sampleBirthMau, { year: 2024, month: 6, day: 15 });
  assert.equal(w25TransitMau.ok, true);
  assertGovernanceLocks(w25TransitMau, 'D10 w25TransitMau');
  assert.equal(w25TransitMau.predicates.thienLaAtChenForChenNative.isChenNative, true);
  assert.equal(w25TransitMau.predicates.thienLaAtChenForChenNative.anyTransitAtChen, true);
  assert.equal(w25TransitMau.predicates.thienLaAtChenForChenNative.d7Status, 'BLOCKED_UNADOPTED');
  assert.equal(w25TransitMau.predicates.menhThanAge30Boundary.age30HardCutoffAdopted, false);
  const w25TransitUnc = phiTinh.evaluateWave25TemporalTransitBoundaries({ year: 2117, month: 2, day: 1, hour: 8, gender: 1 }, sampleView2026);
  assert.equal(w25TransitUnc.ok, false);
  assert.equal(w25TransitUnc.status, 'UNRESOLVED');
  assert.equal(w25TransitUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

  // Cohort 2 P2 hostile-options & cache/hash hardening verification
  const p2Checks = {
    folkNullOptionsBlocked: phiTinh.auditUnattestedFolkTuHoaVariants(folkSwapAuditRows, null).reasonCode === 'INVALID_OPTIONS',
    folkUnknownOptionBlocked: phiTinh.auditUnattestedFolkTuHoaVariants(folkSwapAuditRows, { extra: 1 }).reasonCode === 'INVALID_OPTIONS',
    cyclesUnknownOptionBlocked: phiTinh.classifyTuHoaRelations(g93Canh, { extra: 1 }).reasonCode === 'INVALID_OPTIONS',
    crossSchoolUnknownOptionBlocked: phiTinh.inspectCrossSchoolTuHoaStemMatrix(0, { extra: 1 }).reasonCode === 'INVALID_OPTIONS',
    palaceStemsUnknownOptionBlocked: phiTinh.resolvePalaceStems(0, null, { extra: 1 }).reasonCode === 'INVALID_OPTIONS_INPUT',
  };
  assert.equal(Object.values(p2Checks).every(Boolean), true);

  const sourcePins = {
    tuHoaProfilesSha256: sha256Lf(path.join(REPO_ROOT, 'backend/src/knowledge/tuHoa/tuHoaProfiles.js')),
    b3CalendarSha256: sha256Lf(path.join(REPO_ROOT, 'backend/src/calendar/b3Calendar.js')),
    d7TemporalSha256: sha256Lf(path.join(REPO_ROOT, 'backend/src/knowledge/semantics/domainContracts/d7Temporal.js')),
    wanli1607PackageSha256: wanliCorpus.packageSha256,
  };

  const payload = {
    schema: 'b3.engineering.research-wave25.tuhoa-phitinh-temporal-audit/1',
    wave: 'Wave 25',
    cohort: 'Cohort 2 — Tứ Hóa, Phi Tinh & Temporal Execution Audit',
    workstreams: ['C', 'D'],
    ...GOVERNANCE_LOCK_HEADER,
    runtimeB3PinnedProfileIds: [...TU_HOA_PROFILE_IDS],
    runtimeDefaultProfileCount: TU_HOA_PROFILE_IDS.length,
    sourcePins,
    workstreamC_tuHoaAndSchoolIsolation: {
      C01_matrix10x10x4: { status: 'PASS', ...matrixStats },
      C02_contestedStemsAndFolkSwaps: {
        status: 'PASS',
        contestedStems,
        contestedStemMatrix,
        folkUnattestedCatalogCount: phiTinh.UNATTESTED_FOLK_TU_HOA_SWAPS.length,
        liveUnattestedAuditCount: folkAudit.unattestedCount,
      },
      C03_adversarialMappingAndFailClosed: {
        status: 'PASS',
        khamThienCanhUnresolvedEdgesCount: khamThienUnresolvedEdges.length,
        mixedStemReasonCode: mixedStemFail.reasonCode,
        unknownProfileReasonCode: unknownProfileFail.reasonCode,
        forgedPinReasonCode: forgedPinFail.reasonCode,
      },
      C04_wanli1607HistoricalComparison: {
        status: 'PASS',
        totalRecords: wanliMatrix.totalRecords,
        dispositionCounts: wanliMatrix.dispositionCounts,
        wanli1607PackageSha256: wanliCorpus.packageSha256,
        giap1984MatchingBlockedCount: wanliChartCmp.matchingB3CellRecordsOnChart.length,
      },
      C05_aliasAndNameCollisions: {
        status: 'PASS',
        engineSpellingAliasesCount: [
          ['Hỏa tinh', 'Hỏa Tinh'],
          ['Linh tinh', 'Linh Tinh'],
          ['Tả Phụ', 'Tả Phù'],
        ].filter(([raw, expected]) => cleanStarName(raw) === expected).length,
        catalogSlugCollisions,
        wanli1607FiveRequiredCollisions: keyCollisions,
        additional997Collisions: [
          { names: ['直符 (truc_phu, Thái Tuế+11)', 'Quan Phủ (quan_phu_1ee7, Thái Tuế+4)'], equivalent: false, ref: 'W23-B04-DRAFT-10' },
          { names: ['劫殺 (kiep_sat)', '地劫 (dia_kiep)'], equivalent: false, ref: 'W23-B04-DRAFT-03' },
        ],
      },
      C06_schoolOrderingDedupAnd1001Counterexamples: {
        status: 'PASS',
        multiPlateSchoolOrder: Object.keys(multiPlateGiap.crossSchoolComparison.bySchool),
        combo09TyHourSamples: tyHourSamples,
        combo22NonNatalD3Status: d3BlockedLoc.status,
      },
    },
    workstreamD_phiTinhAndTemporalExecution: {
      D01_graph48EdgesUniqueness: { status: 'PASS', profilesChecked: d01Checks },
      D02_laiNhan120States: {
        status: 'PASS',
        totalStates: states120.length,
        excludedTySuuCount,
        selfOriginCount,
        tanMenhDanBranchId: tanChartMatch.laiNhanBranchId,
        nhamMenhDanBranchId: nhamChartMatch.laiNhanBranchId,
      },
      D03_tuHoaLyTamHuongTam: {
        status: 'PASS',
        canhLyTamCount: relCanh.lyTamEdges.length,
        canhHuongTamCount: relCanh.huongTamEdges.length,
        toanThuAndVnTamHopPeriodTuHoa: wpq1990Age16.predicates.WPQ_07.toanThuAndVnTamHopPeriodTuHoa,
      },
      D04_songLocSongKyTwoStratum: {
        status: 'PASS',
        classicalAndMultiPlateKeptSeparate: songTwoStratum.classicalAndMultiPlateKeptSeparate,
        duplicatePathCount: songTwoStratum.duplicatePathCount,
        stratum2TemporalActivation: songTwoStratum.stratum2PostMingMultiPlate.temporalActivation,
      },
      D05_kyChuyenKyTraversal: {
        status: 'PASS',
        defaultMaxHops: kyTraceDefault.maxHops,
        caller1HopMaxHops: kyTrace1Hop.maxHops,
        incompleteTermination: kyTraceIncomplete.terminationReason,
        invalidMaxHopsZeroReason: invalidMaxHopsZero.reasonCode,
        unknownOptionReason: unknownKyOpt.reasonCode,
      },
      D06_plateIsolationAndDefaultOff: {
        status: 'PASS',
        defaultPreviewOk: defaultPreview.normalizedChart.ok,
        multiPlateNetting: multiPlateGiap.netting,
      },
      D07_wpq01To08Contracts: {
        status: 'PASS',
        totalPredicates: wpqMap.totalPredicates,
        statusCounts: wpqMap.statusCounts,
        sample1990Age16: {
          nominalAge: wpq1990Age16.nominalAge,
          quanshuBranch: wpq1990Age16.predicates.WPQ_01.quanshuClassicalMajor.branchName,
          modernBranch: wpq1990Age16.predicates.WPQ_01.iztroModernMajor.branchName,
        },
      },
      D08_dauQuanAndLeapBoundaries: {
        status: 'PASS',
        y2023Apr04Day14Dv1: dqDay14.leapAndBoundaryContract.classicalMajorLeapGateStatus,
        y2023Apr05Day15Dv1: dqDay15.leapAndBoundaryContract.classicalMajorLeapGateStatus,
        y2023Apr06Day16Dv1: dqDay16.leapAndBoundaryContract.classicalMajorLeapGateStatus,
        y1995Oct03Leap08Day10Dv1: dq1995.leapAndBoundaryContract.classicalMajorLeapGateStatus,
      },
      D09_uncertainAndInvalidBoundaries: {
        status: 'PASS',
        uncertain2117Reason: unc2117.reasonCode,
        uncertainDateCountInTable: b3LunarYearUncertainDates().length,
        unknownHourBlocked: !unknownHourFail.ok,
        preBirthReason: preBirthFail.reasonCode,
        preDaiVanStatus: preDaiVan.requestedAgeComparison.dv1Status,
        tet2026Transition: { feb16LunarYear: preTet2026.viewingLunarYear, feb17LunarYear: postTet2026.viewingLunarYear },
        invalidPeriodReason: badPeriod.reasonCode,
      },
      D10_temporalPredicates997And1001: {
        status: 'PASS',
        operatorExported: 'evaluateWave25TemporalTransitBoundaries',
        mau2024ChenThienLaFired: w25TransitMau.predicates.thienLaAtChenForChenNative.anyTransitAtChen,
        mau2024ChenThienLaD7Status: w25TransitMau.predicates.thienLaAtChenForChenNative.d7Status,
        age30HardCutoffAdopted: w25TransitMau.predicates.menhThanAge30Boundary.age30HardCutoffAdopted,
        unsupportedForAnti2Clarification: phiTinh.WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001.unsupportedForAnti2Clarification,
      },
      P2_hostileOptionsAndCacheHardening: {
        status: 'PASS',
        checks: p2Checks,
      },
    },
    anti2ClarificationItems: [...phiTinh.WAVE25_TEMPORAL_PREDICATE_BOUNDARIES_997_1001.unsupportedForAnti2Clarification],
  };

  const pathHits = findForbiddenPaths(payload);
  assert.equal(pathHits.length, 0, `Forbidden local path leak: ${JSON.stringify(pathHits)}`);

  const canonical = stableJson(payload);
  const artifactSha256 = createHash('sha256').update(canonical, 'utf8').digest('hex');
  return stableJson({ ...payload, artifactSha256 });
}

function main() {
  const isCheck = process.argv.includes('--check');
  const nextJson = buildAuditArtifact();
  if (isCheck) {
    if (!existsSync(ARTIFACT_PATH)) {
      console.error(`FAIL --check: missing ${ARTIFACT_PATH}`);
      process.exit(1);
    }
    const diskBuf = readFileSync(ARTIFACT_PATH);
    assert.equal(diskBuf.includes(0x0d), false, 'CRLF forbidden in audit artifact');
    const diskText = diskBuf.toString('utf8');
    if (diskText !== nextJson) {
      console.error('FAIL --check: wave25-tuhoa-phitinh-temporal-audit.v1.json drifted from builder');
      process.exit(1);
    }
    const parsed = JSON.parse(diskText);
    console.log(
      `PASS --check: wave25-tuhoa-phitinh-temporal-audit.v1.json verified (C01..C06=PASS, D01..D10=PASS, P2=PASS, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
    );
    return;
  }

  mkdirSync(__dirname, { recursive: true });
  writeFileSync(ARTIFACT_PATH, nextJson, 'utf8');
  const parsed = JSON.parse(nextJson);
  console.log(
    `WROTE wave25-tuhoa-phitinh-temporal-audit.v1.json (C01..C06=PASS, D01..D10=PASS, sha256=${parsed.artifactSha256.slice(0, 16)}...)`,
  );
}

export { buildAuditArtifact };

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
