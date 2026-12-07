#!/usr/bin/env node
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../../../../backend/src/calendar/b3Calendar.js';
import { THIEN_CAN } from '../../../../backend/src/engine/constants.js';
import { TU_HOA_SLOTS, TU_HOA_STEMS } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { castLocalChart } from '../../../../backend/private/phiTinh/chartDigestLocal.js';
import { PHI_TINH_MODES } from '../../../../backend/private/phiTinh/flyingAndGraph.js';
import {
  TU_HOA_CARRIER_SEMANTIC_CATALOG,
  TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS,
  evaluateChartTuHoaSemantics,
  reconcileCrossSchool400Matrix,
} from '../../../../backend/private/phiTinh/tuHoaSemanticCatalog.js';
import {
  PHI_TINH_VISUAL_GRAPH_GOVERNANCE_LOCKS,
  buildVisualizablePhiTinhGraph,
  detectLocChuyenKy,
  detectPhapTuong,
  detectXuyenLien,
  evaluateCompletePhiTinhPatterns,
} from '../../../../backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js';
import {
  LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS,
  THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
  buildCommitted120LaiNhanReferenceCorpus,
  compareLaiNhanAcrossThreeSchools,
} from '../../../../backend/private/phiTinh/laiNhanThreeSchoolComparator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const MAIN_ARTIFACT_PATH = path.join(__dirname, 'wave26-tuhoa-phitinh-lainhan.v1.json');
const CORPUS_120_ARTIFACT_PATH = path.join(__dirname, 'lai-nhan-120-reference-corpus.v1.json');
const README_PATH = path.join(__dirname, 'README.md');

const NEW_PRIVATE_MODULES = Object.freeze([
  'backend/private/phiTinh/tuHoaSemanticCatalog.js',
  'backend/private/phiTinh/phiTinhVisualGraphAndPatterns.js',
  'backend/private/phiTinh/laiNhanThreeSchoolComparator.js',
]);

const BANNED_PRIVATE_PATTERNS = Object.freeze([
  ['express', /\bexpress\b/],
  ['fetch(', /\bfetch\s*\(/],
  ['process.env', /process\.env/],
  ['console.', /console\./],
  ['localStorage', /\blocalStorage\b/],
  ['sessionStorage', /\bsessionStorage\b/],
  ['route-handler', /\b(?:app|router)\.(?:get|post|put|delete|patch|use|all)\s*\(/],
  ['network-or-proc-import', /(?:from|import)\s*['"](?:node:)?(?:http|https|net|child_process)(?:\/[^'"]*)?['"]/],
  ['require(', /\brequire\s*\(/],
  ['import(', /\bimport\s*\(/],
  ['createRequire', /\bcreateRequire\b/],
  ['eval(', /\beval\s*\(/],
  ['new Function(', /\bnew\s+Function\s*\(/],
  ['file-write', /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|unlink|unlinkSync|mkdir|mkdirSync|rmSync|createWriteStream)\b/],
]);

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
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
  'prob',
  'probability',
  'confidence',
  'strength',
  'netpolarity',
  'fortune',
  'meaning',
  'prose',
  'advice',
  'when',
]);

const GOVERNANCE_LOCK_HEADER = Object.freeze({
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  publicExposure: false,
  httpRoutes: false,
  scoring: 'NONE',
  netting: false,
  winner: null,
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
  runtimeActivated: false,
  expertVerified: false,
});

function canonicalValue(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(canonicalValue);
  const out = {};
  for (const key of Object.keys(value).sort()) {
    out[key] = canonicalValue(value[key]);
  }
  return out;
}

function sha256Canonical(value) {
  return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

function sha256TextLf(text) {
  return createHash('sha256').update(text.replace(/\r\n/g, '\n'), 'utf8').digest('hex');
}

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function splitKeyTokens(key) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function scanForbiddenEvaluativeKeys(value, pathPrefix = '$', hits = []) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanForbiddenEvaluativeKeys(value[i], `${pathPrefix}[${i}]`, hits);
    }
    return hits;
  }
  if (value && typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      const lowerKey = key.toLowerCase();
      if (lowerKey.startsWith('datedevent') || FORBIDDEN_EVALUATIVE_KEYS.has(lowerKey)) {
        hits.push(`${pathPrefix}.${key}`);
      } else {
        const tokens = splitKeyTokens(key);
        for (const tok of tokens) {
          if (FORBIDDEN_EVALUATIVE_KEYS.has(tok) && key !== 'scoring') {
            hits.push(`${pathPrefix}.${key}`);
            break;
          }
        }
      }
      scanForbiddenEvaluativeKeys(val, `${pathPrefix}.${key}`, hits);
    }
  }
  return hits;
}

function scanLocalPathLeaks(value, pathPrefix = '$', hits = []) {
  if (typeof value === 'string') {
    if (/(?:[A-Za-z]:\\|\/Users\/|file:\/\/\/)/.test(value)) {
      hits.push(`${pathPrefix}=${value.slice(0, 80)}`);
    }
    return hits;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanLocalPathLeaks(value[i], `${pathPrefix}[${i}]`, hits);
    }
    return hits;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      scanLocalPathLeaks(v, `${pathPrefix}.${k}`, hits);
    }
  }
  return hits;
}

function assertGovernanceLocks(obj, label) {
  assert.equal(obj.status, 'INERT', `${label}: status`);
  assert.equal(obj.publication, 'WITHHELD', `${label}: publication`);
  assert.equal(obj.editorialRelease, 'WITHHELD', `${label}: editorialRelease`);
  assert.equal(obj.interpretationAllowed, false, `${label}: interpretationAllowed`);
  assert.equal(obj.publicExposure, false, `${label}: publicExposure`);
  assert.equal(obj.httpRoutes, false, `${label}: httpRoutes`);
  assert.equal(obj.scoring, 'NONE', `${label}: scoring`);
  assert.equal(obj.netting, false, `${label}: netting`);
  assert.equal(obj.winner, null, `${label}: winner`);
  assert.equal(obj.winnerProfileId, null, `${label}: winnerProfileId`);
  assert.equal(obj.sourceAuthentication, 'UNRESOLVED', `${label}: sourceAuthentication`);
  assert.equal(obj.rights, 'UNRESOLVED', `${label}: rights`);
}

function buildTenStemEngineCastCohort() {
  // 1984..1993 mid-year dates span exact lunar stems Giáp(0)..Quý(9) with COMPUTED certainty.
  return Array.from({ length: 10 }, (_, stemIdx) => {
    const birthInput = {
      year: 1984 + stemIdx,
      month: 6,
      day: 15,
      hour: (stemIdx * 2 + 1) % 24,
      gender: stemIdx % 2 === 0 ? 1 : -1,
    };
    const cast = castLocalChart(birthInput);
    assert.equal(cast?.normalizedChart?.ok, true, `ENGINE_CAST failed for stem ${stemIdx}`);
    assert.equal(cast.normalizedChart.lunar.canIndex, stemIdx, `Expected stem ${stemIdx}`);
    return {
      stemIndex: stemIdx,
      stemName: THIEN_CAN[stemIdx],
      birthInput,
      chart: cast.normalizedChart,
    };
  });
}

function buildArtifacts() {
  // 0. Static hygiene check on the 3 new private modules
  const privateModuleHashes = {};
  for (const relPath of NEW_PRIVATE_MODULES) {
    const absPath = path.join(REPO_ROOT, relPath);
    const rawBuf = readFileSync(absPath);
    assert.equal(rawBuf.includes(0x0d), false, `${relPath}: must be LF-only (0 CR bytes)`);
    const text = rawBuf.toString('utf8');
    const lineCount = text.split('\n').length;
    assert.ok(lineCount < 4500, `${relPath}: line count ${lineCount} must be < 4500`);
    for (const [label, rx] of BANNED_PRIVATE_PATTERNS) {
      assert.equal(rx.test(text), false, `${relPath}: banned Test 1b pattern matched: ${label}`);
    }
    assert.equal(/(?:[A-Za-z]:\\|\/Users\/|file:\/\/\/)/.test(text), false, `${relPath}: local path leak`);
    privateModuleHashes[relPath] = {
      lineCount,
      lfSha256: sha256TextLf(text),
    };
  }

  // ==========================================================================
  // 1. Phase D1 & D2: 400-Matrix Reconciliation & 18-Carrier Semantic Catalog
  // ==========================================================================
  assertGovernanceLocks(TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS, 'TU_HOA_SEMANTIC_CATALOG_GOVERNANCE_LOCKS');
  assertGovernanceLocks(TU_HOA_CARRIER_SEMANTIC_CATALOG, 'TU_HOA_CARRIER_SEMANTIC_CATALOG');

  const matrix400 = reconcileCrossSchool400Matrix();
  assert.equal(matrix400.ok, true);
  assertGovernanceLocks(matrix400, 'matrix400');
  assert.equal(matrix400.matrixCounts.totalCells, 400);
  assert.equal(matrix400.matrixCounts.attestedCells, 381);
  assert.equal(matrix400.matrixCounts.unresolvedOrGatedCells, 19);
  assert.equal(matrix400.matrixCounts.completeProfilesAttestedCells, 360);
  assert.equal(matrix400.matrixCounts.khamThienPartialAttestedCells, 21);
  assert.equal(matrix400.matrixCounts.khamThienPartialUnresolvedCells, 19);
  assert.equal(matrix400.matrixCounts.b3UnanimousSlots, 36);
  assert.equal(matrix400.matrixCounts.b3DisputedSlots, 4);
  assert.equal(matrix400.matrixCounts.extendedUnanimousSlots, 34);
  assert.equal(matrix400.matrixCounts.extendedDisputedSlots, 6);
  assert.equal(matrix400.rejectedFolkSwaps.totalCount, 9);
  assert.equal(matrix400.rejectedFolkSwaps.allRejected, true);

  assert.equal(TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.totalCarriers, 18);
  assert.equal(TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.majorCarrierCount, 14);
  assert.equal(TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.supportingCarrierCount, 4);
  assert.equal(TU_HOA_CARRIER_SEMANTIC_CATALOG.carriersByStarId.that_sat.applicableHoaTypes.length, 0);
  assert.equal(
    TU_HOA_CARRIER_SEMANTIC_CATALOG.carriersByStarId.that_sat.carrierStatus,
    'NEVER_CARRIES_TU_HOA_UNANIMOUS_10_PROFILES',
  );
  assert.deepEqual(TU_HOA_CARRIER_SEMANTIC_CATALOG.carriersByStarId.thien_tuong.applicableHoaTypes, ['hoa_ky']);
  // F2 consistency: B3 D-3 disputed-only carriers vs extended-only disputed carriers
  assert.deepEqual(TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.disputedOnlyCarriers, [
    'thien_phu',
    'thien_tuong',
    'ta_phu',
  ]);
  assert.deepEqual(TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory.extendedDisputedOnlyCarriers, ['huu_bat']);
  assert.equal(
    TU_HOA_CARRIER_SEMANTIC_CATALOG.carriersByStarId.huu_bat.carrierStatus,
    'B3_UNANIMOUS_EXTENDED_DISPUTED_CARRIER',
  );
  assert.equal(
    TU_HOA_CARRIER_SEMANTIC_CATALOG.entriesByCarrierSlot['huu_bat:hoa_khoa'].originatingStems[0].agreementClass,
    'B3_UNANIMOUS_EXTENDED_DISPUTED',
  );
  assert.equal(
    TU_HOA_CARRIER_SEMANTIC_CATALOG.entriesByCarrierSlot['ta_phu:hoa_khoa'].originatingStems[0].agreementClass,
    'DISPUTED_D3',
  );
  for (const entry of TU_HOA_CARRIER_SEMANTIC_CATALOG.entries) {
    assert.equal(entry.contextualPolarity.universalPolarityAllowed, false, `${entry.entryId}: universalPolarityAllowed`);
    assert.equal(entry.targetPalaceLayer.activeScope, 'NATAL', `${entry.entryId}: activeScope`);
    assert.equal(entry.targetPalaceLayer.nonNatalStatus, 'NON_NATAL_BLOCKED', `${entry.entryId}: nonNatalStatus`);
    assert.ok(entry.competingSchoolRules.namPhaiToanThu, `${entry.entryId}: namPhaiToanThu`);
    assert.ok(entry.competingSchoolRules.trungChau, `${entry.entryId}: trungChau`);
    assert.ok(entry.competingSchoolRules.bacPhaiTheDung, `${entry.entryId}: bacPhaiTheDung`);
    assert.equal(entry.epistemicStatus.sourceAuthentication, 'UNRESOLVED');
    assert.equal(entry.epistemicStatus.rights, 'UNRESOLVED');
    assert.equal(entry.epistemicStatus.publication, 'WITHHELD');
    assert.equal(entry.epistemicStatus.interpretationAllowed, false);
  }
  assert.deepEqual(scanForbiddenEvaluativeKeys(TU_HOA_CARRIER_SEMANTIC_CATALOG), []);
  assert.deepEqual(scanForbiddenEvaluativeKeys(matrix400), []);

  // ==========================================================================
  // 2. Real ENGINE_CAST Cohort Verification Across All 10 Stems (Giáp..Quý)
  // ==========================================================================
  const tenStemCohort = buildTenStemEngineCastCohort();
  const tenStemResults = [];

  for (const item of tenStemCohort) {
    const { stemIndex, stemName, birthInput, chart } = item;

    // Phase D2 semantic evaluation under D3_CONSENSUS_5 and explicit RUNTIME_ENGINE
    const semConsensus = evaluateChartTuHoaSemantics(chart);
    assert.equal(semConsensus.ok, true);
    assertGovernanceLocks(semConsensus, `semConsensus:${stemName}`);
    const expectedB3DisputedCount =
      stemName === 'Canh' ? 2 : stemName === 'Tân' || stemName === 'Nhâm' ? 1 : 0;
    assert.equal(semConsensus.counts.unresolvedSlotCount, expectedB3DisputedCount);
    assert.equal(semConsensus.counts.resolvedSlotCount, 4 - expectedB3DisputedCount);
    assert.deepEqual(scanForbiddenEvaluativeKeys(semConsensus), []);

    const semRuntime = evaluateChartTuHoaSemantics(chart, { tuHoaProfileId: 'RUNTIME_ENGINE' });
    assert.equal(semRuntime.ok, true);
    assert.equal(semRuntime.counts.resolvedSlotCount, 4);
    // F1: cucNumber must resolve accurately from chart.cuc.number (never null on ENGINE_CAST charts)
    assert.equal(semRuntime.cucNumber, chart.cuc.number);
    assert.ok([2, 3, 4, 5, 6].includes(semRuntime.cucNumber));
    assert.deepEqual(scanForbiddenEvaluativeKeys(semRuntime), []);

    const semPartialKt = evaluateChartTuHoaSemantics(chart, {
      tuHoaProfileId: 'bac-phai-kham-thien-attested-partial',
    });
    assert.equal(semPartialKt.ok, true);

    // Phase D3 Visualizable Phi Tinh Graph + Lộc Chuyển Kỵ / Pháp Tượng / Xuyến Liên + Complete Patterns
    const complete = evaluateCompletePhiTinhPatterns(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(complete.ok, true);
    assertGovernanceLocks(complete, `complete:${stemName}`);
    assert.equal(complete.topologyAloneNeverInfersSemanticClaim, true);

    const vg = complete.visualGraph;
    assert.equal(vg.nodes.length, 12);
    assert.equal(vg.edges.length, 48);
    assert.equal(vg.visualSummary.resolvedEdgeCount, 48);
    assert.equal(vg.visualSummary.topologyOnlyEdgeCount, 48);
    assert.equal(vg.visualSummary.boundSemanticEdgeCount, 0);
    const totalIn = vg.nodes.reduce((acc, n) => acc + n.inDegree, 0);
    const totalOut = vg.nodes.reduce((acc, n) => acc + n.outDegree, 0);
    assert.equal(totalIn, 48);
    assert.equal(totalOut, 48);
    assert.equal(vg.nodes.filter((n) => n.isLaiNhan).length, 1);

    for (const edge of vg.edges) {
      assert.ok(edge.claimId.startsWith('claim:phi_tinh:'));
      assert.equal(edge.sourceAuthentication, 'UNRESOLVED');
      assert.equal(edge.rights, 'UNRESOLVED');
      assert.equal(edge.semanticRuleBinding, 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE');
      assert.ok(Array.isArray(edge.witnessLocators) && edge.witnessLocators.length > 0);
    }

    // Verify all 3 new pattern evaluators
    const { locChuyenKy, phapTuong, xuyenLien, tuHoa, kyChuyenKy, locTuyKyTau, songLocAndSongKy } =
      complete.patterns;
    assert.equal(locChuyenKy.ok, true);
    assert.equal(locChuyenKy.counts.totalOrigins, 12);
    assert.equal(locChuyenKy.counts.resolvedChains, 12);
    assert.equal(locChuyenKy.counts.unresolvedStops, 0);

    assert.equal(phapTuong.ok, true);
    assert.equal(phapTuong.counts.totalTuHoaMirrorsEvaluated, tuHoa.lyTamCount + tuHoa.huongTamCount);
    assert.equal(phapTuong.counts.resolvedMirrors, tuHoa.lyTamCount + tuHoa.huongTamCount);
    assert.equal(phapTuong.counts.unresolvedMirrors, 0);

    assert.equal(xuyenLien.ok, true);
    assert.equal(xuyenLien.counts.unresolvedSkippedEdgeCount, 0);
    assert.equal(kyChuyenKy.allCyclesClosed, true);
    assert.equal(locTuyKyTau.ok, true);
    assert.equal(songLocAndSongKy.ok, true);
    assert.deepEqual(scanForbiddenEvaluativeKeys(complete), []);

    // Verify strictDisputeMode halts cleanly on disputed stems (D-3 unresolved stops)
    const strictGraph = buildVisualizablePhiTinhGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
      strictDisputeMode: true,
    });
    assert.equal(strictGraph.ok, true);
    assert.ok(strictGraph.visualSummary.unresolvedEdgeCount > 0);
    const strictLocChuyenKy = detectLocChuyenKy(strictGraph);
    assert.equal(strictLocChuyenKy.ok, true);
    const strictPhapTuong = detectPhapTuong(strictGraph);
    assert.equal(strictPhapTuong.ok, true);
    // F3: detectPhapTuong must track unresolved non-natal edges and emit PARTIAL_UNRESOLVED
    assert.equal(strictPhapTuong.patternResolutionStatus, 'PARTIAL_UNRESOLVED');
    assert.equal(strictPhapTuong.counts.unresolvedEdgeCount, strictGraph.visualSummary.unresolvedEdgeCount);
    assert.ok(strictPhapTuong.counts.unresolvedEdgeCount > 0);
    const strictXuyenLien = detectXuyenLien(strictGraph);
    assert.equal(strictXuyenLien.ok, true);
    assert.ok(strictXuyenLien.counts.unresolvedSkippedEdgeCount > 0);

    // Verify bac-phai-kham-thien-18-star partial profile ALWAYS halts Lộc Chuyển Kỵ on unresolved cells
    const ktPartialGraph = buildVisualizablePhiTinhGraph(chart, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'bac-phai-kham-thien-18-star',
      strictDisputeMode: true,
    });
    assert.equal(ktPartialGraph.ok, true);
    const ktLocChuyenKy = detectLocChuyenKy(ktPartialGraph);
    assert.equal(ktLocChuyenKy.ok, true);
    assert.ok(ktLocChuyenKy.counts.unresolvedStops > 0);

    // Phase E: 3-School Lai Nhân Cung Comparator
    const laiNhan3 = compareLaiNhanAcrossThreeSchools(chart);
    assert.equal(laiNhan3.ok, true);
    assertGovernanceLocks(laiNhan3, `laiNhan3:${stemName}`);
    assert.equal(laiNhan3.schoolsMerged, false);
    assert.equal(laiNhan3.schools.nam_phai_toan_thu.applicability, 'ABSENT_NOT_USED');
    assert.equal(laiNhan3.schools.nam_phai_toan_thu.laiNhanProjected, false);
    assert.equal(laiNhan3.schools.nam_phai_toan_thu.mingQingToanThuOccurrences, 0);
    assert.equal(laiNhan3.schools.nam_phai_toan_thu.laiNhanBranchId, null);
    // F1: Nam Phái Cục number resolved from chart.cuc.number
    assert.equal(laiNhan3.schools.nam_phai_toan_thu.cucNumber, chart.cuc.number);

    assert.equal(laiNhan3.schools.trung_chau_three_plate.applicability, 'ABSENT_REPLACED_BY_THREE_PLATE');
    assert.equal(laiNhan3.schools.trung_chau_three_plate.laiNhanProjected, false);
    assert.equal(laiNhan3.schools.trung_chau_three_plate.laiNhanBranchId, null);
    assert.ok(laiNhan3.schools.trung_chau_three_plate.replacementStructuralAnchors.menhBranchId >= 1);

    const bp = laiNhan3.schools.bac_phai_kham_thien;
    assert.equal(bp.applicability, 'CORE_MANDATORY_PRIVATE_INERT');
    assert.equal(bp.laiNhanProjected, true);
    assert.ok(bp.laiNhanBranchId >= 3 && bp.laiNhanBranchId <= 12);
    assert.equal(bp.primaryTextStatus, 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION');
    assert.equal(bp.corpusStatus, 'CLASS_D_CORPUS_UNINGESTED');
    assert.equal(bp.outgoingFourHoaTheDungVectorAcrossProfiles.length, 4);
    assert.equal(bp.structuralClaimSlots.length, 4);
    assert.deepEqual(scanForbiddenEvaluativeKeys(laiNhan3), []);

    tenStemResults.push({
      stemIndex,
      stemName,
      birthInput,
      chartDigest: complete.chartDigest,
      tuHoaSemantics: {
        consensusResolvedSlots: semConsensus.counts.resolvedSlotCount,
        consensusUnresolvedSlots: semConsensus.counts.unresolvedSlotCount,
        khamThienPartialResolvedSlots: semPartialKt.counts.resolvedSlotCount,
        khamThienPartialUnresolvedSlots: semPartialKt.counts.unresolvedSlotCount,
        runtimeSlots: semRuntime.slots.map((s) => ({
          slot: s.slot,
          carrierStarId: s.carrierStarId,
          semanticEntryId: s.semanticEntryId,
          branchId: s.palaceContext.branchId,
          functionPalaceId: s.palaceContext.functionPalaceId,
          tuMoStorageModulatorActive: s.contextualActivations.tuMoStorageModulatorActive,
          locPhungKhongKiepCoexistence: s.contextualActivations.locPhungKhongKiepCoexistence,
        })),
      },
      phiTinhVisualAndPatterns: {
        nodeCount: vg.nodes.length,
        edgeCount: vg.edges.length,
        resolvedEdgeCount: vg.visualSummary.resolvedEdgeCount,
        selfLoopCount: vg.visualSummary.selfLoopCount,
        oppositeChordCount: vg.visualSummary.oppositeChordCount,
        topologyOnlyEdgeCount: vg.visualSummary.topologyOnlyEdgeCount,
        locChuyenKyResolved: locChuyenKy.counts.resolvedChains,
        locChuyenKyHighlights: locChuyenKy.counts.highlights,
        strictDisputeLocChuyenKyUnresolvedStops: strictLocChuyenKy.counts.unresolvedStops,
        phapTuongMirrors: phapTuong.counts.resolvedMirrors,
        phapTuongSamePalaceCount: phapTuong.counts.samePalaceAsSinhNienCount,
        xuyenLienTuHoaChains: xuyenLien.counts.tuHoaSameHoaChainCount,
        xuyenLienConvergentGroups: xuyenLien.counts.convergentIncomingGroupCount,
        xuyenLienMutualLinks: xuyenLien.counts.mutualSameHoaLinkCount,
        kyChuyenKyDistinctCycles: kyChuyenKy.distinctCycles.length,
        graphSha256: vg.graphSha256,
      },
      laiNhanThreeSchool: {
        namPhaiApplicability: laiNhan3.schools.nam_phai_toan_thu.applicability,
        trungChauApplicability: laiNhan3.schools.trung_chau_three_plate.applicability,
        bacPhaiApplicability: bp.applicability,
        laiNhanBranchId: bp.laiNhanBranchId,
        laiNhanBranchName: bp.laiNhanBranchName,
        laiNhanFunctionId: bp.laiNhanFunctionId,
        cucPolarity: bp.cucPolarity,
        laiNhanClassification: bp.laiNhanClassification,
        isTuChinhVi: bp.isTuChinhVi,
        hasTiSuuStemRepeatCollision: bp.hasTiSuuStemRepeatCollision,
        nhatLuc16PartnerFunctionId: bp.nhatLucCongTong16Partner.functionId,
        khiSoVi19PartnerFunctionId: bp.khiSoVi19Partner.functionId,
      },
    });
  }

  // Explicit semantic rule binding probe on visual graph (confirming unbound stays TOPOLOGY_ONLY)
  const explicitBindingGraph = buildVisualizablePhiTinhGraph(tenStemCohort[0].chart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    semanticRuleBindings: {
      '1:hoa_loc': {
        ruleId: 'TEST_EXPLICIT_BAC_PHAI_RULE_01',
        schoolId: 'bac_phai_kham_thien',
        epistemicClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
      },
    },
  });
  assert.equal(explicitBindingGraph.ok, true);
  assert.equal(explicitBindingGraph.visualSummary.boundSemanticEdgeCount, 1);
  assert.equal(explicitBindingGraph.visualSummary.topologyOnlyEdgeCount, 47);

  // ==========================================================================
  // 3. Phase E: 120-State Committed Lai Nhân Reference Corpus
  // ==========================================================================
  assertGovernanceLocks(LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS, 'LAI_NHAN_COMPARATOR_GOVERNANCE_LOCKS');
  const corpus120 = buildCommitted120LaiNhanReferenceCorpus();
  assert.equal(corpus120.ok, true);
  assertGovernanceLocks(corpus120, 'corpus120');
  assert.equal(corpus120.summary.totalStates, 120);
  assert.equal(corpus120.summary.tySuuBranchHits, 0);
  assert.equal(corpus120.summary.noiCucCount, 60);
  assert.equal(corpus120.summary.ngoaiCucCount, 60);
  assert.equal(corpus120.summary.tuLapMenhCount, 10);
  assert.equal(corpus120.summary.noiCucInternalSphereCount, 50);
  assert.equal(corpus120.summary.ngoaiCucExternalRelationalCount, 60);
  assert.equal(corpus120.summary.tuChinhViCount, 40);
  assert.deepEqual(corpus120.summary.collisionDisambiguation.tan.naive12BranchHits, [2, 4]);
  assert.equal(corpus120.summary.collisionDisambiguation.tan.resolvedLaiNhanBranchId, 4);
  assert.deepEqual(corpus120.summary.collisionDisambiguation.nham.naive12BranchHits, [1, 3]);
  assert.equal(corpus120.summary.collisionDisambiguation.nham.resolvedLaiNhanBranchId, 3);
  assert.deepEqual(scanForbiddenEvaluativeKeys(corpus120), []);

  // Build compact JSON representation for lai-nhan-120-reference-corpus.v1.json (< 4500 lines)
  const corpus120JsonPayload = {
    ...GOVERNANCE_LOCK_HEADER,
    schemaVersion: corpus120.schemaVersion,
    corpusSha256: corpus120.corpusSha256,
    summary: corpus120.summary,
    states: corpus120.states.map((s) => ({
      stateIndex: s.stateIndex,
      canIndex: s.canIndex,
      stemName: s.stemName,
      menhBranchId: s.menhBranchId,
      menhBranchName: s.menhBranchName,
      laiNhanBranchId: s.laiNhanBranchId,
      laiNhanBranchName: s.laiNhanBranchName,
      laiNhanFunctionId: s.laiNhanFunctionId,
      cucPolarity: s.cucPolarity,
      laiNhanClassification: s.laiNhanClassification,
      isTuChinhVi: s.isTuChinhVi,
      naive12BranchHits: s.naive12BranchHits.join(','),
      tiSuuIgnoredBranches: s.tiSuuIgnoredBranches.join(','),
      hasTiSuuStemRepeatCollision: s.hasTiSuuStemRepeatCollision,
      nhatLuc16Partner: `${s.nhatLuc16Partner.functionId}@b${s.nhatLuc16Partner.branchId}(${s.nhatLuc16Partner.branchName})`,
      khiSoVi19Partner: `${s.khiSoVi19Partner.functionId}@b${s.khiSoVi19Partner.branchId}(${s.khiSoVi19Partner.branchName})`,
      threeSchoolApplicabilityRef: 'THREE_SCHOOL_LAI_NHAN_APPLICABILITY',
    })),
  };
  assert.deepEqual(scanForbiddenEvaluativeKeys(corpus120JsonPayload), []);
  assert.deepEqual(scanLocalPathLeaks(corpus120JsonPayload), []);

  // ==========================================================================
  // 4. Negative & Adversarial Controls (Calendar Uncertainty, Spoofs, Proxies, Non-Natal)
  // ==========================================================================
  const uncertainDates = b3LunarYearUncertainDates();
  assert.ok(uncertainDates.length >= 4);
  const calendarUncertaintyChecks = [];

  for (const dateStr of uncertainDates) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const birthTuple = { year, month, day, hour: 8, gender: 1 };
    const rSem = evaluateChartTuHoaSemantics(birthTuple);
    const rGraph = buildVisualizablePhiTinhGraph(birthTuple);
    const rPat = evaluateCompletePhiTinhPatterns(birthTuple);
    const rLn = compareLaiNhanAcrossThreeSchools(birthTuple);
    for (const [tag, res] of [
      ['sem', rSem],
      ['graph', rGraph],
      ['patterns', rPat],
      ['laiNhan', rLn],
    ]) {
      assert.equal(res.ok, false, `${tag} must fail closed on uncertain date ${dateStr}`);
      assert.equal(res.status, 'UNRESOLVED', `${tag} status UNRESOLVED`);
      assert.equal(res.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', `${tag} reasonCode`);
    }
    calendarUncertaintyChecks.push({
      date: dateStr,
      allFourEvaluatorsUnresolved: true,
      reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
    });
  }

  // Month-uncertain Calendar V4 tuple (1967-07-07)
  const monthUncTuple = { year: 1967, month: 7, day: 7, hour: 8, gender: 1 };
  const mSem = evaluateChartTuHoaSemantics(monthUncTuple);
  const mGraph = buildVisualizablePhiTinhGraph(monthUncTuple);
  const mLn = compareLaiNhanAcrossThreeSchools(monthUncTuple);
  for (const res of [mSem, mGraph, mLn]) {
    assert.equal(res.ok, false);
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
  }

  // F1 regression: find a deterministic real ENGINE_CAST Thủy Nhị Cục (cucNumber === 2) chart and verify thuyCucKyModulatorActive === true
  let thuyCucWitness = null;
  for (let h = 0; h < 24 && !thuyCucWitness; h += 2) {
    const candidateInput = { year: 1984, month: 6, day: 15, hour: h, gender: 1 };
    const candidateChart = castLocalChart(candidateInput).normalizedChart;
    if (candidateChart.cuc?.number === 2) {
      const semThuy = evaluateChartTuHoaSemantics(candidateChart, { tuHoaProfileId: 'RUNTIME_ENGINE' });
      const kySlot = semThuy.slots.find((s) => s.slot === 'hoa_ky');
      assert.equal(semThuy.cucNumber, 2);
      assert.equal(kySlot.contextualActivations.thuyCucKyModulatorActive, true);
      thuyCucWitness = {
        birthInput: candidateInput,
        cucNumber: semThuy.cucNumber,
        hoaKyCarrierStarId: kySlot.carrierStarId,
        thuyCucKyModulatorActive: kySlot.contextualActivations.thuyCucKyModulatorActive,
      };
    }
  }
  assert.ok(thuyCucWitness !== null, 'Expected deterministic Thủy Nhị Cục witness chart');

  // F4 regression: strictDisputeMode on evaluateCompletePhiTinhPatterns propagates to songLocAndSongKy (Canh chart)
  const canhCompleteStrict = evaluateCompletePhiTinhPatterns(tenStemCohort[6].chart, {
    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
    tuHoaProfileId: 'RUNTIME_ENGINE',
    strictDisputeMode: true,
  });
  assert.equal(canhCompleteStrict.ok, true);
  assert.equal(
    canhCompleteStrict.patterns.songLocAndSongKy.classicalSongKyAntecedents.status,
    'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT',
  );
  assert.equal(canhCompleteStrict.patterns.phapTuong.patternResolutionStatus, 'PARTIAL_UNRESOLVED');

  // Non-natal D-3 block (incl. SEC-03 DECADAL), authority spoof rejection, Proxy/getter/sparse-array rejection
  const nonNatalBlocked = evaluateChartTuHoaSemantics(tenStemCohort[0].chart, { layer: 'DAI_HAN' });
  assert.equal(nonNatalBlocked.ok, false);
  assert.equal(nonNatalBlocked.status, 'BLOCKED');
  assert.equal(nonNatalBlocked.reasonCode, 'NON_NATAL_LAYER_BLOCKED_D3');

  const decadalBlocked = evaluateChartTuHoaSemantics(tenStemCohort[0].chart, { layer: 'DECADAL' });
  assert.equal(decadalBlocked.ok, false);
  assert.equal(decadalBlocked.status, 'BLOCKED');
  assert.equal(decadalBlocked.reasonCode, 'NON_NATAL_LAYER_BLOCKED_D3');

  // SEC-01 regression: sparse array and array element getter rejected without invoking getter
  let arrayGetterCalls = 0;
  const sparseArr = new Array(2);
  sparseArr[0] = 1;
  const getterArr = [];
  Object.defineProperty(getterArr, '0', {
    enumerable: true,
    get() {
      arrayGetterCalls += 1;
      return 'trap';
    },
  });
  assert.equal(
    evaluateChartTuHoaSemantics({ ok: true, palaces: sparseArr }).reasonCode,
    'UNSAFE_INPUT_ACCESSOR_OR_PROXY',
  );
  assert.equal(
    buildVisualizablePhiTinhGraph({ ok: true, palaces: getterArr }).reasonCode,
    'UNSAFE_INPUT_ACCESSOR_OR_PROXY',
  );
  assert.equal(
    compareLaiNhanAcrossThreeSchools({ ok: true, palaces: getterArr }).reasonCode,
    'UNSAFE_INPUT_ACCESSOR_OR_PROXY',
  );
  assert.equal(arrayGetterCalls, 0);

  // SEC-02 regression: malformed RESOLVED edge with null targetBranchId & malformed natalSinhNienTuHoa fail closed
  const tamperedGraphEdge = {
    ...explicitBindingGraph,
    edges: explicitBindingGraph.edges.map((e, idx) => (idx === 0 ? { ...e, edgeStatus: 'RESOLVED', targetBranchId: null } : e)),
  };
  const tamperedEdgeRes = detectLocChuyenKy(tamperedGraphEdge);
  assert.equal(tamperedEdgeRes.ok, false);
  assert.equal(tamperedEdgeRes.reasonCode, 'MALFORMED_RESOLVED_EDGE_TARGET_BRANCH');

  const tamperedGraphAnchor = {
    ...explicitBindingGraph,
    natalSinhNienTuHoa: {
      ...explicitBindingGraph.natalSinhNienTuHoa,
      hoa_loc: { status: 'RESOLVED', targetBranchId: 99 },
    },
  };
  const tamperedAnchorRes = detectPhapTuong(tamperedGraphAnchor);
  assert.equal(tamperedAnchorRes.ok, false);
  assert.equal(tamperedAnchorRes.reasonCode, 'MALFORMED_NATAL_SINH_NIEN_ANCHOR');

  const spoofBlocked1 = evaluateChartTuHoaSemantics(tenStemCohort[0].chart, { publication: 'RELEASED' });
  assert.equal(spoofBlocked1.ok, false);
  assert.equal(spoofBlocked1.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

  const spoofBlocked2 = compareLaiNhanAcrossThreeSchools(tenStemCohort[0].chart, {
    forceLaiNhanOntoNamPhai: true,
  });
  assert.equal(spoofBlocked2.ok, false);
  assert.equal(spoofBlocked2.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

  let proxyTrapCount = 0;
  const hostileProxy = new Proxy(
    {},
    {
      get() {
        proxyTrapCount += 1;
        return 'trap';
      },
      ownKeys() {
        proxyTrapCount += 1;
        return [];
      },
    },
  );
  assert.equal(evaluateChartTuHoaSemantics(hostileProxy).reasonCode, 'UNSAFE_INPUT_ACCESSOR_OR_PROXY');
  assert.equal(buildVisualizablePhiTinhGraph(hostileProxy).reasonCode, 'UNSAFE_INPUT_ACCESSOR_OR_PROXY');
  assert.equal(compareLaiNhanAcrossThreeSchools(hostileProxy).reasonCode, 'UNSAFE_INPUT_ACCESSOR_OR_PROXY');
  assert.equal(proxyTrapCount, 0);

  // ==========================================================================
  // 5. Assemble Main Wave 26 Deliverable Package JSON
  // ==========================================================================
  const mainBody = {
    ...GOVERNANCE_LOCK_HEADER,
    schemaVersion: 'b3.wave26.anti3.tuhoa-phitinh-lainhan/1',
    workstream: 'ANTI3_PHASE2_PR3_PHASES_D_AND_E',
    baseCommit: 'ef4e6224',
    additivePrivateModules: privateModuleHashes,
    phaseD1D2_tuHoaMatrixAndSemanticCatalog: {
      matrixCounts: matrix400.matrixCounts,
      rejectedFolkSwapsCount: matrix400.rejectedFolkSwaps.totalCount,
      allFolkSwapsRejected: matrix400.rejectedFolkSwaps.allRejected,
      carrierInventory: TU_HOA_CARRIER_SEMANTIC_CATALOG.carrierInventory,
      catalogSha256: TU_HOA_CARRIER_SEMANTIC_CATALOG.catalogSha256,
      matrixReportSha256: matrix400.reportSha256,
      carrierSummary18: Object.values(TU_HOA_CARRIER_SEMANTIC_CATALOG.carriersByStarId).map((c) => ({
        starId: c.starId,
        canonicalName: c.canonicalName,
        starClass: c.starClass,
        carrierStatus: c.carrierStatus,
        applicableHoaTypes: c.applicableHoaTypes,
      })),
    },
    phaseD3_visualizablePhiTinhAndPatterns: {
      explicitBindingProbe: {
        boundSemanticEdgeCount: explicitBindingGraph.visualSummary.boundSemanticEdgeCount,
        topologyOnlyEdgeCount: explicitBindingGraph.visualSummary.topologyOnlyEdgeCount,
      },
      newWave22PatternsImplemented: ['detectLocChuyenKy', 'detectPhapTuong', 'detectXuyenLien'],
      integratedPatterns: [
        'tuHoa',
        'songLocAndSongKy',
        'kyChuyenKy',
        'locTuyKyTau',
        'locChuyenKy',
        'phapTuong',
        'xuyenLien',
      ],
      topologyAloneNeverInfersSemanticClaim: true,
    },
    phaseE_laiNhanThreeSchoolAnd120Corpus: {
      threeSchoolApplicability: THREE_SCHOOL_LAI_NHAN_APPLICABILITY,
      corpus120Sha256: corpus120.corpusSha256,
      corpus120Summary: corpus120.summary,
      corpusArtifactRelativePath: 'docs/engineering/research-wave26/tuhoa-phitinh-lainhan/lai-nhan-120-reference-corpus.v1.json',
    },
    tenStemEngineCastVerification: tenStemResults,
    negativeAndAdversarialControls: {
      calendarYearUncertainDates: calendarUncertaintyChecks,
      monthUncertain1967_07_07: {
        allEvaluatorsUnresolved: true,
        reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
      },
      nonNatalLayerDaiHanBlocked: nonNatalBlocked.reasonCode,
      nonNatalLayerDecadalBlocked: decadalBlocked.reasonCode,
      authoritySpoofBlocked: spoofBlocked1.reasonCode,
      forcedNamPhaiProjectionBlocked: spoofBlocked2.reasonCode,
      proxyTrapCount,
      arrayGetterCalls,
      tamperedResolvedEdgeBlocked: tamperedEdgeRes.reasonCode,
      tamperedNatalAnchorBlocked: tamperedAnchorRes.reasonCode,
      thuyCucKyModulatorWitness: thuyCucWitness,
      canhStrictSongKyStatus: canhCompleteStrict.patterns.songLocAndSongKy.classicalSongKyAntecedents.status,
    },
  };

  assert.deepEqual(scanForbiddenEvaluativeKeys(mainBody), []);
  assert.deepEqual(scanLocalPathLeaks(mainBody), []);

  const mainJsonPayload = {
    ...mainBody,
    artifactSha256: sha256Canonical(mainBody),
  };

  return { mainJsonPayload, corpus120JsonPayload };
}

function main() {
  const isCheck = process.argv.includes('--check');
  const { mainJsonPayload, corpus120JsonPayload } = buildArtifacts();

  const mainText = stableJson(mainJsonPayload);
  const corpusText = stableJson(corpus120JsonPayload);

  const mainLineCount = mainText.split('\n').length;
  const corpusLineCount = corpusText.split('\n').length;
  assert.ok(mainLineCount < 4500, `wave26 main JSON lines (${mainLineCount}) must be < 4500`);
  assert.ok(corpusLineCount < 4500, `lai-nhan-120 corpus JSON lines (${corpusLineCount}) must be < 4500`);
  assert.equal(mainText.includes('\r'), false, 'main JSON must be LF-only');
  assert.equal(corpusText.includes('\r'), false, 'corpus JSON must be LF-only');

  if (isCheck) {
    assert.equal(existsSync(MAIN_ARTIFACT_PATH), true, 'Missing wave26-tuhoa-phitinh-lainhan.v1.json');
    assert.equal(existsSync(CORPUS_120_ARTIFACT_PATH), true, 'Missing lai-nhan-120-reference-corpus.v1.json');
    assert.equal(existsSync(README_PATH), true, 'Missing README.md');

    const diskMainBuf = readFileSync(MAIN_ARTIFACT_PATH);
    const diskCorpusBuf = readFileSync(CORPUS_120_ARTIFACT_PATH);
    const diskReadmeBuf = readFileSync(README_PATH);
    const diskScriptBuf = readFileSync(__filename);

    for (const [name, buf] of [
      ['wave26-tuhoa-phitinh-lainhan.v1.json', diskMainBuf],
      ['lai-nhan-120-reference-corpus.v1.json', diskCorpusBuf],
      ['README.md', diskReadmeBuf],
      ['build-and-verify.mjs', diskScriptBuf],
    ]) {
      assert.equal(buf.includes(0x0d), false, `${name} must be LF-only (0 CR bytes)`);
    }

    assert.equal(diskMainBuf.toString('utf8'), mainText, 'wave26-tuhoa-phitinh-lainhan.v1.json drift detected');
    assert.equal(diskCorpusBuf.toString('utf8'), corpusText, 'lai-nhan-120-reference-corpus.v1.json drift detected');
    assert.equal(
      diskReadmeBuf.toString('utf8').includes(mainJsonPayload.artifactSha256),
      true,
      'README.md must pin exact artifactSha256',
    );
    assert.equal(
      diskReadmeBuf.toString('utf8').includes(corpus120JsonPayload.corpusSha256),
      true,
      'README.md must pin exact corpusSha256',
    );

    process.stdout.write(
      `${JSON.stringify({
        ok: true,
        mode: 'check',
        artifactSha256: mainJsonPayload.artifactSha256,
        corpusSha256: corpus120JsonPayload.corpusSha256,
        mainLineCount,
        corpusLineCount,
        matrixAttested: mainJsonPayload.phaseD1D2_tuHoaMatrixAndSemanticCatalog.matrixCounts.attestedCells,
        matrixTotal: mainJsonPayload.phaseD1D2_tuHoaMatrixAndSemanticCatalog.matrixCounts.totalCells,
        rejectedFolkSwaps: mainJsonPayload.phaseD1D2_tuHoaMatrixAndSemanticCatalog.rejectedFolkSwapsCount,
        carriers: mainJsonPayload.phaseD1D2_tuHoaMatrixAndSemanticCatalog.carrierInventory.totalCarriers,
        semanticEntries: mainJsonPayload.phaseD1D2_tuHoaMatrixAndSemanticCatalog.carrierInventory.totalSemanticEntries,
        tenStemChartsVerified: mainJsonPayload.tenStemEngineCastVerification.length,
        laiNhan120States: corpus120JsonPayload.summary.totalStates,
      })}\n`,
    );
    return;
  }

  mkdirSync(__dirname, { recursive: true });
  writeFileSync(MAIN_ARTIFACT_PATH, mainText, 'utf8');
  writeFileSync(CORPUS_120_ARTIFACT_PATH, corpusText, 'utf8');
  process.stdout.write(
    `${JSON.stringify({
      ok: true,
      mode: 'write',
      artifactSha256: mainJsonPayload.artifactSha256,
      corpusSha256: corpus120JsonPayload.corpusSha256,
      mainLineCount,
      corpusLineCount,
    })}\n`,
  );
}

main();
