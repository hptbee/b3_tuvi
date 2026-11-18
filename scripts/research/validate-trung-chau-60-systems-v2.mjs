#!/usr/bin/env node
// Deterministic clean-checkout validator for docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/.
// Recomputes all 60 star systems + 12 VCD borrow axes pre/post-borrow TPTC vectors, SYS_55 3/3 external-empty vacuum,
// (Sun + Moon) ≡ 4 (mod 12) & W1 geometric falsifications, 18 solar-input B3 chart witnesses across all 12 TuVi positions,
// 518,400 Sexagenary VCD & D5-S1 bitmask counts + minAuxAnyPalace >= 2 bijection proof, evaluateInertVcdComparator vectors,
// 55 committed line-span SHA-256 digests, governance locks, forbidden evaluative keys, quarantine rules, and doc links.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DIA_CHI } from '../../backend/src/engine/constants.js';
import { calculateTuVi } from '../../backend/src/engine/tuviRules.mjs';
import { validateChartInput } from '../../backend/src/engine/chartInput.js';
import { solarToLunar } from '../../backend/src/engine/lunar.js';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';
import { normalizeChart } from '../../backend/src/engine/normalizeChart.js';
import { listCatalogStars, resolveStar } from '../../backend/src/engine/starCatalog.js';
import {
  D5_SCOPES,
  R_SECTION_CANDIDATE_ROSTER,
  d5BorrowingEvidence,
  d5PalaceEvidence,
  d5S1Trigger,
  oppositeBranch,
} from '../../backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../backend/src/knowledge/semantics/domainContracts/d8aScope.js';
import { runDocLinkCheck } from '../check-doc-links.mjs';

export const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const PACKAGE_DIR = 'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2';
export const SYSTEMS_JSON_PATH = `${PACKAGE_DIR}/sixty-star-systems-conditional-semantics.json`;
export const MATRIX_JSON_PATH = `${PACKAGE_DIR}/luc-vuong-comparison-and-d5-vcd-matrix.json`;
export const README_MD_PATH = `${PACKAGE_DIR}/README.md`;
export const VALIDATOR_SCRIPT_PATH = 'scripts/research/validate-trung-chau-60-systems-v2.mjs';
export const VALIDATOR_TEST_PATH = 'scripts/research/validate-trung-chau-60-systems-v2.test.mjs';
export const EXPECTED_BASELINE_COMMIT = 'a5fada80d1b47e08e5a7457b9a7d6be8e33381b8';
export const EXPECTED_SCHOOL_ISOLATION = 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';

export const ALLOWED_CLAIM_CLASSES = Object.freeze([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'INSPECTED_EXTERNAL_SOFTWARE_RULE',
  'UNRESOLVED_OR_GATED',
]);

export const FORBIDDEN_EVAL_TOKENS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting',
  'weights', 'netpolarity',
]);

const DENIED_TRUE_BOOLEAN_KEYS = new Set([
  'expertVerified', 'authenticated', 'bookVerified', 'approvedForInterpretation',
  'formulaCheckedAgainstSource', 'promotedToCatalog', 'runtimeActivated',
  'temporalRuntimeActivated', 'yearlyFortuneProseEmitted', 'd3NonNatalAuthorized',
  'd7Adopted', 'proseAllowed',
]);

// Constructed via concatenation so repository text scans never trigger on validator source lines.
const QUARANTINED_PATTERNS = [
  new RegExp('lib/' + 'nihai', 'i'),
  new RegExp('docs/' + 'tianji-ziwei', 'i'),
  new RegExp('lib/classics/' + 'data', 'i'),
  new RegExp('ni_' + 'quote', 'i'),
  new RegExp('\\bni' + 'Haixia\\b', 'i'),
  new RegExp('shi' + 'xingji', 'i'),
  new RegExp('qiankun' + 'youshu', 'i'),
  new RegExp('心' + '一堂'),
  new RegExp('heming-' + 'knowledge', 'i'),
  new RegExp('\\.jsonl' + '\\.zst', 'i'),
  new RegExp('file:' + '//', 'i'),
  new RegExp('cc\\s+by-' + 'nc-sa', 'i'),
  new RegExp('oura' + 'nic', 'i'),
];

const OVERRIDE_PATTERNS = [
  new RegExp('\\boverride_' + 'nam_phai\\b', 'i'),
  new RegExp('(?<!never)override' + 'NamPhai', 'i'),
  new RegExp('\\breplace_' + 'vn_tam_hop\\b', 'i'),
  new RegExp('\\badopted_in_' + 'default_profile\\b', 'i'),
  new RegExp('\\boverride_' + 'vn_tam_hop\\b', 'i'),
];

const PALACE_IDS = [
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
];
const BRANCH_VN = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const STEMS_VN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const HOA_SLOTS = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
const ORBIT_IDS = ['ORBIT_1_子午', 'ORBIT_2_丑未', 'ORBIT_3_寅申', 'ORBIT_4_卯酉', 'ORBIT_5_辰戌', 'ORBIT_6_巳亥'];
const WQC_SHORT = { '廟': '庙', '旺': '旺', '得地': '得', '利益': '利', '平和': '平', '不得地': '不', '落陷': '陷' };
const TUE_RING_VN = [
  'Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù',
  'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù',
];
const SUPPORTED_VCD_MODES = new Set([
  'fail_closed_default', 'all_four_schools', 'b3_d5_contract',
  'nam_phai_quanshu', 'vn_tam_hop', 'trung_chau',
]);

const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;
const nhiHopPartner1 = (b1) => ({ 1: 2, 2: 1, 3: 12, 12: 3, 4: 11, 11: 4, 5: 10, 10: 5, 6: 9, 9: 6, 7: 8, 8: 7 })[b1];
const sha256Hex = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const vecStr = (arr) => (arr.length === 0 ? 'VCD' : arr.join('+'));

const MAJOR_CATALOG = listCatalogStars().filter((s) => s.category === 'chinh_tinh');
const VN_TO_STAR_ID = new Map(MAJOR_CATALOG.map((s) => [s.displayName, s.starId]));
const STAR_ID_TO_VN = new Map(MAJOR_CATALOG.map((s) => [s.starId, s.displayName]));

/**
 * Inert, non-authoritative four-school VCD comparator (D5_NOT_ADOPTED, WITHHELD).
 * Never mutates input chart, never relocates stars into occupies, and fails closed on default/unknown/incomplete inputs.
 */
export function evaluateInertVcdComparator(chart, functionPalaceId, options = {}) {
  const mode = options?.mode === undefined ? 'fail_closed_default' : options.mode;
  const bt = options?.brightnessTable || null;
  const failBase = {
    inertComparator: true,
    nonAuthoritativeComparator: true,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    editorialRelease: 'WITHHELD',
    publication: 'WITHHELD',
    expertVerified: false,
    schoolProfileId: chart?.schoolId || 'vn-tam-hop-default',
    zeroLeakageIntoVnTamHopDefault: true,
    activeBorrowing: 'NONE',
    d5AuthorityState: 'D5_NOT_ADOPTED',
    borrowedUnitIds: [],
    borrowedMainStarIds: [],
  };
  if (!SUPPORTED_VCD_MODES.has(mode)) {
    return { ...failBase, modeRequested: String(mode), status: 'UNRESOLVED_UNKNOWN_MODE', holds: ['UNSUPPORTED_VCD_COMPARATOR_MODE', 'D5_NOT_ADOPTED'] };
  }
  if (!PALACE_IDS.includes(functionPalaceId)) {
    return { ...failBase, mode, status: 'UNRESOLVED_INVALID_PALACE', holds: ['INVALID_FUNCTION_PALACE_ID', 'D5_NOT_ADOPTED'] };
  }
  const inv = mainStarInventory(chart);
  const matchingPalaces = Array.isArray(chart?.palaces) ? chart.palaces.filter((p) => p.functionId === functionPalaceId) : [];
  if (!inv.complete || chart.palaces.length !== 12 || matchingPalaces.length !== 1) {
    return { ...failBase, mode, functionPalaceId, status: 'UNRESOLVED_INSUFFICIENT_FACTS', holds: ['INCOMPLETE_MAIN_STAR_INVENTORY', 'D5_NOT_ADOPTED'] };
  }

  const targetPalace = matchingPalaces[0];
  const oppB = oppositeBranch(targetPalace.branchId);
  const trine1B = fix12(targetPalace.branchId + 4);
  const trine2B = fix12(targetPalace.branchId + 8);
  const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
  const oppPalace = byBranch.get(oppB);
  const trine1Palace = byBranch.get(trine1B);
  const trine2Palace = byBranch.get(trine2B);
  const tptcPalaces = [targetPalace, oppPalace, trine1Palace, trine2Palace];

  const majorsOf = (p) => (p?.stars || []).filter((s) => s.category === 'chinh_tinh');
  const targetMajors = majorsOf(targetPalace);
  const isVcd = targetMajors.length === 0;
  const oppMajors = majorsOf(oppPalace);
  const b3Raw = functionPalaceId === 'tu_tuc' ? d5BorrowingEvidence(chart, options) : d5PalaceEvidence(chart, functionPalaceId);
  const b3Trigger = functionPalaceId === 'tu_tuc' ? d5S1Trigger(chart) : null;
  const t1GradeOf = (starId, branchId) => {
    const vn = STAR_ID_TO_VN.get(starId);
    return bt && vn && bt[vn] ? bt[vn][String(branchId)] || null : null;
  };

  const chartFacts = {
    claimClass: 'PRIMARY_VERIFIED_WITNESS',
    functionPalaceId,
    branchId: targetPalace.branchId,
    branchName: targetPalace.branchName,
    oppositeBranchId: oppB,
    oppositeBranchName: oppPalace.branchName,
    trineBranchIds: [trine1B, trine2B],
    isVcd,
    isTuan: Boolean(targetPalace.isTuan),
    isTriet: Boolean(targetPalace.isTriet),
    occupyingMainStarIds: targetMajors.map((s) => s.starId),
    oppositeMainStars: oppMajors.map((s) => ({
      starId: s.starId,
      brightnessAtOppositeBranch: s.brightness || t1GradeOf(s.starId, oppB),
      t1GradeIfEvaluatedAtEmptyBranch: t1GradeOf(s.starId, targetPalace.branchId),
    })),
  };

  if (mode === 'fail_closed_default') {
    const scope = functionPalaceId === 'tu_tuc' ? 'D5-S1' : (functionPalaceId === 'menh' ? 'D5-S2' : 'D5-S3');
    return {
      ...failBase,
      mode,
      functionPalaceId,
      status: isVcd ? 'UNRESOLVED_D5' : 'NOT_APPLICABLE_MAIN_OCCUPIED',
      geometry: 'NAVIGATION_ONLY',
      holds: b3Raw.holds,
      b3D5Contract: { scope, raw: b3Raw, trigger: b3Trigger },
      chartFacts,
    };
  }

  const b3View = {
    claimClass: 'PRIMARY_VERIFIED_WITNESS',
    scope: functionPalaceId === 'tu_tuc' ? 'D5-S1' : D5_SCOPES[functionPalaceId === 'menh' ? 'D5-S2' : 'D5-S3'].scopeId,
    scopeStatus: functionPalaceId === 'tu_tuc' ? D5_SCOPES['D5-S1'].status : 'WITHHELD',
    status: b3Raw.status,
    trigger: b3Trigger,
    borrowedMainStarIds: [],
    borrowedUnitIds: [],
    holds: b3Raw.holds,
    geometry: b3Raw.geometry,
    prospective: b3Raw.prospective || null,
  };

  const namPhaiView = (() => {
    const base = { claimClass: 'PRIMARY_VERIFIED_WITNESS', borrowedMainStarIds: [], borrowedUnitIds: [] };
    if (!isVcd) return { ...base, status: 'NOT_APPLICABLE_MAIN_OCCUPIED' };
    if (functionPalaceId === 'tu_tuc') {
      const rSectionOccupied = targetPalace.stars.some((s) => R_SECTION_CANDIDATE_ROSTER.includes(s.starId));
      const rLiteralOccupied = targetPalace.stars.some((s) => s.category !== 'marker');
      return {
        ...base,
        status: 'SOURCE_SCOPED_WITNESS_J2_602',
        locator: 'derived-juan2.txt:602',
        clause: '如本宮無星曜專看對宮有何星宿主有幾子',
        readings: {
          R_MAIN: 'EMPTY',
          R_SECTION: rSectionOccupied ? 'OCCUPIED' : 'EMPTY_UNDER_CANDIDATE_ROSTER',
          R_LITERAL: rLiteralOccupied ? 'OCCUPIED' : 'EMPTY',
        },
        lookAtOppositeMainStarIds: rLiteralOccupied ? [] : oppMajors.map((s) => s.starId),
        prospectiveBorrowingContextStarIds: oppMajors.map((s) => s.starId),
      };
    }
    if (functionPalaceId === 'menh') {
      const taiP = chart.palaces.find((p) => p.functionId === 'tai_bach');
      const quanP = chart.palaces.find((p) => p.functionId === 'quan_loc');
      const dkInMenh = targetPalace.stars.some((s) => s.starId === 'dia_khong');
      const aus = (p) => (p?.stars || [])
        .filter((s) => ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'loc_ton', 'hoa_loc', 'hoa_quyen', 'hoa_khoa'].includes(s.starId))
        .map((s) => s.starId);
      return {
        ...base,
        status: 'NO_UNIVERSAL_BORROWING_INTERNAL_QUANSHU_SPLIT',
        witnesses: [
          { source: 'W1-F:19', stance: 'UNFAVOURABLE_NO_RESCUE_CLAUSE', text: '命無正曜殀折孤貧' },
          { source: 'W1-I:15', stance: 'TAI_QUAN_AUSPICIOUS_SUPPORT_NOT_OPPOSITE_BORROWING', text: '若命宮無正曜者財官二宮有吉星拱照富貴全美', taiBachAuspiciousStars: aus(taiP), quanLocAuspiciousStars: aus(quanP) },
          { source: 'W1-G:78', stance: dkInMenh ? 'MATCHES_ADVERSE_DAN_TRI_THIEN_KONG' : 'NO_DIA_KHONG_AT_MENH', text: '如命宮不見正星單值天空坐守' },
        ],
      };
    }
    return { ...base, status: 'SOURCE_SILENT_NO_BORROWING_RULE' };
  })();

  const vnTamHopView = (() => {
    const tptcSet = new Set(tptcPalaces.map((p) => p.branchId));
    const hasStarIn = (p, sid) => (p?.stars || []).some((s) => s.starId === sid);
    const hasTuanTptc = tptcPalaces.some((p) => p.isTuan);
    const hasTrietTptc = tptcPalaces.some((p) => p.isTriet);
    const hasDkTptc = tptcPalaces.some((p) => hasStarIn(p, 'dia_khong'));
    const hasTkTptc = tptcPalaces.some((p) => hasStarIn(p, 'thien_khong'));
    const tuanAtP = Boolean(targetPalace.isTuan);
    const trietAtP = Boolean(targetPalace.isTriet);
    const dkAtP = hasStarIn(targetPalace, 'dia_khong');
    const tkAtP = hasStarIn(targetPalace, 'thien_khong');
    const sunP = chart.palaces.find((p) => hasStarIn(p, 'thai_duong'));
    const moonP = chart.palaces.find((p) => hasStarIn(p, 'thai_am'));
    const nhatNguyetTinhMinh = (functionPalaceId === 'menh' || functionPalaceId === 'quan_loc')
      && ((targetPalace.branchId === 2 && sunP?.branchId === 1 && moonP?.branchId === 12)
        || (targetPalace.branchId === 8 && sunP?.branchId === 4 && moonP?.branchId === 12));
    const cA = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasDkTptc ? 1 : 0);
    const mA = (tuanAtP ? 1 : 0) + (trietAtP ? 1 : 0) + (dkAtP ? 1 : 0);
    const cB = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasTkTptc ? 1 : 0);
    const mB = (tuanAtP ? 1 : 0) + (trietAtP ? 1 : 0) + (tkAtP ? 1 : 0);
    return {
      claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
      status: isVcd ? 'UNRESOLVED_OR_GATED_COMPARATOR' : 'NOT_APPLICABLE_MAIN_OCCUPIED',
      occupiesVsGovernsBoundary: {
        occupiesMainStarIds: targetMajors.map((s) => s.starId),
        governsOppositeMainStarIds: isVcd ? oppMajors.map((s) => s.starId) : [],
      },
      tuanTrietModifiers: isVcd ? { isTuan: tuanAtP, isTriet: trietAtP } : null,
      menhVcdSpecialConfigs: (isVcd && functionPalaceId === 'menh') ? {
        tamKhongSetA_TuanTrietDiaKhong: {
          all3InTptc: cA === 3,
          ge2InTptc_nhiOrTam: cA >= 2,
          oneInMenhTwoInAspect: cA === 3 && mA === 1,
          twoInMenhOneInAspect: cA === 3 && mA === 2,
          atLeastOneInMenh: cA === 3 && mA >= 1,
          all3InsideMenhCaution: mA === 3,
        },
        tamKhongSetB_TuanTrietThienKhong: {
          formulaV1Satisfied: (tuanAtP || trietAtP) && hasTkTptc,
          all3InTptc: cB === 3,
          ge2InTptc: cB >= 2,
          oneInMenhTwoInAspect: cB === 3 && mB === 1,
          twoInMenhOneInAspect: cB === 3 && mB === 2,
          atLeastOneInMenh: cB === 3 && mB >= 1,
          all3InsideMenhCaution: mB === 3,
        },
        t1LiteralBothThienAndDiaKhongInTptc: (tuanAtP || trietAtP) && hasDkTptc && hasTkTptc,
        nhatNguyetTinhMinhMatched: nhatNguyetTinhMinh,
        luminariesInTptc: {
          sunInTptc: Boolean(sunP && tptcSet.has(sunP.branchId)),
          moonInTptc: Boolean(moonP && tptcSet.has(moonP.branchId)),
        },
      } : null,
      borrowedMainStarIds: [],
    };
  })();

  const trungChauView = (() => {
    const step1 = {};
    for (const p of chart.palaces) {
      if (majorsOf(p).length === 0) {
        const ob = oppositeBranch(p.branchId);
        const op = byBranch.get(ob);
        step1[p.branchId] = {
          branchId: p.branchId,
          branchName: p.branchName,
          functionId: p.functionId,
          borrowedFromOppositeBranchId: ob,
          borrowedFromOppositeBranchName: op.branchName,
          virtualMainStars: majorsOf(op).map((s) => ({
            starId: s.starId,
            retainedOppositeBranchId: ob,
            retainedOppositeBrightness: s.brightness || t1GradeOf(s.starId, ob),
            neverReEvaluatedAtEmptyBranch: targetPalace.branchId === p.branchId ? t1GradeOf(s.starId, p.branchId) : undefined,
          })),
        };
      }
    }
    const oppStep1 = step1[oppB] || null;
    const w1 = Boolean(step1[trine1B]);
    const w2f = Boolean(step1[trine2B]);
    return {
      claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
      status: isVcd ? 'COMPARATOR_UNIVERSAL_BORROW_PROJECTED' : 'NOT_APPLICABLE_MAIN_OCCUPIED_SELF_READ_WITH_PRETRIAD_WINGS',
      appliesToAll12PalacesAndDaiLuuHan: true,
      step1PreTriadBorrow: isVcd ? step1[targetPalace.branchId] : null,
      step2TamPhuongTuChinhAfterStep1: {
        targetSeat: isVcd
          ? { source: 'BORROWED_STEP1', mainStars: step1[targetPalace.branchId].virtualMainStars }
          : { source: 'OCCUPIED', mainStarIds: targetMajors.map((s) => s.starId) },
        oppositeSeat: oppStep1
          ? {
              branchId: oppB,
              branchName: oppPalace.branchName,
              functionId: oppPalace.functionId,
              source: 'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION',
              rawOccupyingMainStarIds: [],
              mainStars: oppStep1.virtualMainStars,
            }
          : {
              branchId: oppB,
              branchName: oppPalace.branchName,
              functionId: oppPalace.functionId,
              source: 'OCCUPIED',
              mainStarIds: oppMajors.map((s) => s.starId),
            },
        trine1Seat: w1
          ? { branchId: trine1B, branchName: trine1Palace.branchName, functionId: trine1Palace.functionId, source: 'BORROWED_STEP1_CASCADE', mainStars: step1[trine1B].virtualMainStars }
          : { branchId: trine1B, branchName: trine1Palace.branchName, functionId: trine1Palace.functionId, source: 'OCCUPIED', mainStarIds: majorsOf(trine1Palace).map((s) => s.starId) },
        trine2Seat: w2f
          ? { branchId: trine2B, branchName: trine2Palace.branchName, functionId: trine2Palace.functionId, source: 'BORROWED_STEP1_CASCADE', mainStars: step1[trine2B].virtualMainStars }
          : { branchId: trine2B, branchName: trine2Palace.branchName, functionId: trine2Palace.functionId, source: 'OCCUPIED', mainStarIds: majorsOf(trine2Palace).map((s) => s.starId) },
        twoVcdInTriadCascade: isVcd && (w1 || w2f),
      },
      tuanTrietSp01Posture: 'Tu Dai Khong Vong: no brightness inversion, no age-30 waning, no VCD Tam Khong auspiciousness.',
    };
  })();

  const selectedComparators = mode === 'all_four_schools'
    ? { b3_d5_contract: b3View, nam_phai_quanshu: namPhaiView, vn_tam_hop: vnTamHopView, trung_chau: trungChauView }
    : {
        ...(mode === 'b3_d5_contract' ? { b3_d5_contract: b3View } : {}),
        ...(mode === 'nam_phai_quanshu' ? { nam_phai_quanshu: namPhaiView } : {}),
        ...(mode === 'vn_tam_hop' ? { vn_tam_hop: vnTamHopView } : {}),
        ...(mode === 'trung_chau' ? { trung_chau: trungChauView } : {}),
      };

  return {
    ...failBase,
    mode,
    functionPalaceId,
    status: isVcd ? 'UNRESOLVED_D5_WITH_INERT_COMPARATORS' : 'MAIN_OCCUPIED_WITH_INERT_COMPARATORS',
    geometry: 'NAVIGATION_ONLY',
    chartFacts,
    comparators: selectedComparators,
  };
}

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function findForbiddenEvaluativeFields(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findForbiddenEvaluativeFields(item, `${currentPath}[${idx}]`, out));
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const tokens = splitIdentifierTokens(key);
      const childPath = `${currentPath}.${key}`;
      const hasNetPolarity = tokens.some((tok, i) => tok === 'net' && tokens[i + 1] === 'polarity');
      if (hasNetPolarity || tokens.some((tok) => FORBIDDEN_EVAL_TOKENS.has(tok))) {
        out.push(`Forbidden evaluative key "${key}" at ${childPath}`);
      }
      findForbiddenEvaluativeFields(child, childPath, out);
    }
  }
  return out;
}

export function isSafeRepoRelPath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\') || /^[a-zA-Z]:/.test(relPath) || relPath.includes('://')) {
    return false;
  }
  if (relPath.includes('\\')) return false;
  const parts = relPath.split('/');
  return !parts.some((seg) => seg === '' || seg === '.' || seg === '..');
}

export function assertCleanLfText(text, label, errors) {
  if (text.includes('\r')) {
    errors.push(`${label} must use LF (\\n) line endings only, found CR (\\r)`);
  }
  if (!text.endsWith('\n') || text.endsWith('\n\n')) {
    errors.push(`${label} must end with a single trailing LF`);
  }
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (/[ \t]+$/.test(lines[i])) {
      errors.push(`${label}:${i + 1} has trailing whitespace`);
      break;
    }
  }
}

function checkQuarantineAndOverrides(serializedText, label, errors) {
  for (const re of QUARANTINED_PATTERNS) {
    if (re.test(serializedText)) {
      errors.push(`${label} contains quarantined source or prose reference matching ${re}`);
    }
  }
  for (const re of OVERRIDE_PATTERNS) {
    if (re.test(serializedText)) {
      errors.push(`${label} contains forbidden Nam Phai override claim matching ${re}`);
    }
  }
}

export function validateReadmeLinks(readmeText, { repoRoot, readmePath = README_MD_PATH, runScopedChecker = false } = {}) {
  const errors = [];
  assertCleanLfText(readmeText, readmePath, errors);
  for (const required of ['UNRESOLVED', 'WITHHELD', EXPECTED_SCHOOL_ISOLATION]) {
    if (!readmeText.includes(required)) {
      errors.push(`${readmePath} must explicitly declare ${required}`);
    }
  }
  checkQuarantineAndOverrides(readmeText, readmePath, errors);

  const readmeDir = path.dirname(path.resolve(repoRoot, readmePath));
  const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
  let checkedLinks = 0;
  for (const match of readmeText.matchAll(linkPattern)) {
    const rawTarget = match[1].trim();
    if (!rawTarget || /^https?:\/\//i.test(rawTarget) || rawTarget.startsWith('#')) continue;
    checkedLinks += 1;
    const [targetPath, fragment] = rawTarget.split('#');
    if (path.isAbsolute(targetPath) || /^[a-zA-Z]:/.test(targetPath)) {
      errors.push(`${readmePath} has non-relative link target: ${rawTarget}`);
      continue;
    }
    const resolved = path.resolve(readmeDir, targetPath);
    const relFromRoot = path.relative(repoRoot, resolved);
    if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
      errors.push(`${readmePath} link escapes repository root: ${rawTarget}`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      errors.push(`${readmePath} broken relative link: ${rawTarget}`);
      continue;
    }
    if (fragment && /^L(\d+)(?:-L(\d+))?$/.test(fragment)) {
      const m = /^L(\d+)(?:-L(\d+))?$/.exec(fragment);
      const maxLine = Number(m[2] ?? m[1]);
      const lineCount = fs.readFileSync(resolved, 'utf8').split('\n').length;
      if (maxLine > lineCount) {
        errors.push(`${readmePath} link line anchor out of range (${rawTarget}, file has ${lineCount} lines)`);
      }
    }
  }
  if (checkedLinks === 0) {
    errors.push(`${readmePath} must contain relative repository links`);
  }
  if (runScopedChecker) {
    const docLinkRes = runDocLinkCheck({ repoRoot, scanRoots: [PACKAGE_DIR] });
    for (const b of docLinkRes.allBroken) {
      errors.push(`${b.file} broken ${b.kind} link "${b.raw}" (${b.reason})`);
    }
  }
  return errors;
}

function checkClaimClassesAndDeniedFlagsRecursive(value, label, errors, p = '$') {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => checkClaimClassesAndDeniedFlagsRecursive(item, label, errors, `${p}[${idx}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    if ('claimClass' in value && !ALLOWED_CLAIM_CLASSES.includes(value.claimClass)) {
      errors.push(`${label}: invalid claimClass "${value.claimClass}" at ${p}.claimClass`);
    }
    for (const [k, child] of Object.entries(value)) {
      if (DENIED_TRUE_BOOLEAN_KEYS.has(k) && child === true) {
        errors.push(`${label}: denied true governance/activation flag "${k}" at ${p}.${k}`);
      }
      checkClaimClassesAndDeniedFlagsRecursive(child, label, errors, `${p}.${k}`);
    }
  }
}

function validateGovernanceBlock(doc, label, errors) {
  const checks = [
    ['sourceAuthentication', 'UNRESOLVED'],
    ['rights', 'UNRESOLVED'],
    ['editorialRelease', 'WITHHELD'],
    ['expertVerified', false],
    ['sourceFidelity', 'NOT_REVIEWED'],
    ['traditionalValidation', 'NONE'],
    ['releasePermission', 'withheld'],
    ['schoolProfileIsolation', EXPECTED_SCHOOL_ISOLATION],
  ];
  for (const [field, expected] of checks) {
    if (doc?.[field] !== expected) {
      errors.push(`${label}: ${field} must be ${JSON.stringify(expected)}, got ${JSON.stringify(doc?.[field])}`);
    }
    if (doc?.governance?.[field] !== expected) {
      errors.push(`${label}: governance.${field} must be ${JSON.stringify(expected)}, got ${JSON.stringify(doc?.governance?.[field])}`);
    }
  }
  if (!Array.isArray(doc?.governance?.layer2CompatibilityBoundary?.nonLeakageInvariants)
      || doc.governance.layer2CompatibilityBoundary.nonLeakageInvariants.length === 0) {
    errors.push(`${label}: governance.layer2CompatibilityBoundary.nonLeakageInvariants must be non-empty`);
  }
}

function verifyInspectedFilesAndAnchors(doc, label, repoRoot, errors) {
  const fileCache = new Map();
  const readLfCached = (relPath) => {
    if (!isSafeRepoRelPath(relPath)) {
      errors.push(`${label}: unsafe repo path "${relPath}"`);
      return null;
    }
    const abs = path.join(repoRoot, relPath);
    if (!fs.existsSync(abs)) {
      errors.push(`${label}: missing referenced file "${relPath}"`);
      return null;
    }
    if (!fileCache.has(relPath)) {
      const lf = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
      fileCache.set(relPath, { lf, sha256: sha256Hex(lf), lines: lf.split('\n') });
    }
    return fileCache.get(relPath);
  };

  if (!Array.isArray(doc.inspectedRepoFiles) || doc.inspectedRepoFiles.length === 0) {
    errors.push(`${label}: inspectedRepoFiles must be non-empty`);
  } else {
    for (const entry of doc.inspectedRepoFiles) {
      const cached = readLfCached(entry.path);
      if (cached && cached.sha256 !== entry.sha256Lf) {
        errors.push(`${label}: sha256Lf mismatch for ${entry.path} (expected ${entry.sha256Lf}, got ${cached.sha256})`);
      }
    }
  }

  let verifiedAnchors = 0;
  if (!Array.isArray(doc.witnessLineAnchors) || doc.witnessLineAnchors.length === 0) {
    errors.push(`${label}: witnessLineAnchors must be non-empty`);
  } else {
    for (const anchor of doc.witnessLineAnchors) {
      const cached = readLfCached(anchor.file);
      if (!cached) continue;
      if (cached.sha256 !== anchor.fileLfSha256) {
        errors.push(`${label}: anchor ${anchor.anchorId} fileLfSha256 mismatch for ${anchor.file}`);
        continue;
      }
      if (!Number.isInteger(anchor.startLine) || !Number.isInteger(anchor.endLine)
          || anchor.startLine < 1 || anchor.endLine < anchor.startLine || anchor.endLine > cached.lines.length) {
        errors.push(`${label}: anchor ${anchor.anchorId} invalid line range ${anchor.startLine}-${anchor.endLine}`);
        continue;
      }
      const actualText = cached.lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
      const actualSpanSha = sha256Hex(actualText);
      if (actualSpanSha !== anchor.spanLfSha256 || actualText !== anchor.text) {
        errors.push(`${label}: anchor ${anchor.anchorId} line-span SHA-256 or text mismatch (${anchor.file}:${anchor.startLine}-${anchor.endLine})`);
        continue;
      }
      verifiedAnchors += 1;
    }
  }
  return verifiedAnchors;
}

function castSolarChart(solarInput) {
  const checked = validateChartInput(solarInput);
  if (!checked.ok) throw new Error(`Invalid solar input: ${checked.errors.join(', ')}`);
  const inp = checked.value;
  const lunar = solarToLunar(inp.day, inp.month, inp.year);
  const hIdx = hourBranchIndex(inp.hour);
  const raw = calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hIdx, inp.gender, lunar.isLeapMonth);
  const norm = normalizeChart({ tuviInfo: raw, lunarInfo: lunar, input: inp });
  return { inp, lunar, hIdx, raw, norm };
}

function validateSixtySystemsAndWitnesses(systemsDoc, repoRoot, errors) {
  const tuviRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuviRing.json'), 'utf8'));
  const phuRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/phuRing.json'), 'utf8'));
  const starStatus = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/starStatus.json'), 'utf8'));
  const wqc = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json'), 'utf8'));
  const tuHoaMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuHoaMap.json'), 'utf8'));
  const v1Matrix = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json'), 'utf8'));

  const sbZzByCell = new Map();
  for (const c of v1Matrix.sbZzBrightnessAudit.majorCells168FullTable) {
    sbZzByCell.set(`${c.starId}:${c.branchIndex0 + 1}`, c.sbZz);
  }

  const chartsByTv1 = Array.from({ length: 13 }, () => null);
  for (let tv1 = 1; tv1 <= 12; tv1 += 1) {
    const tp1 = fix12(18 - tv1);
    const seats = Array.from({ length: 13 }, () => []);
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) seats[fix12(tv1 - i)].push(VN_TO_STAR_ID.get(tuviRing[i]));
      if (phuRing[i]) seats[fix12(tp1 + i)].push(VN_TO_STAR_ID.get(phuRing[i]));
    }
    chartsByTv1[tv1] = seats;
  }

  const recomputePole = (tv1, seat1) => {
    const seats = chartsByTv1[tv1];
    const postSeats = Array.from({ length: 13 }, (_, b) => (b === 0 ? [] : (seats[b].length > 0 ? [...seats[b]] : [...seats[fix12(b + 6)]])));
    const opp1 = fix12(seat1 + 6);
    const p4 = fix12(seat1 + 4);
    const m4 = fix12(seat1 - 4);
    const m1 = fix12(seat1 - 1);
    const p1 = fix12(seat1 + 1);
    const nh1 = nhiHopPartner1(seat1);
    const extEmpty = (seats[opp1].length === 0 ? 1 : 0) + (seats[p4].length === 0 ? 1 : 0) + (seats[m4].length === 0 ? 1 : 0);
    const gradeStars = seats[seat1].length > 0 ? seats[seat1] : seats[opp1];
    const gradeBranch = seats[seat1].length > 0 ? seat1 : opp1;
    const grades = gradeStars.map((sid) => {
      const vn = STAR_ID_TO_VN.get(sid);
      const t1 = starStatus[vn]?.[String(gradeBranch)] ?? '?';
      const wqcG = WQC_SHORT[wqc.cells?.[sid]?.[String(gradeBranch)]?.grade] ?? '?';
      const zzG = sbZzByCell.get(`${sid}:${gradeBranch}`) ?? '?';
      return `${sid}[T1=${t1},WQC=${wqcG},ZZ=${zzG}]`;
    }).join('|');
    return {
      extEmpty,
      poleGeometry: `tuVi=${BRANCH_VN[tv1 - 1]}|seat=${BRANCH_VN[seat1 - 1]}|opp=${BRANCH_VN[opp1 - 1]}|extEmpty=${extEmpty}`,
      tptcPreBorrow: `host=${vecStr(seats[seat1])}|opp=${vecStr(seats[opp1])}|p4=${vecStr(seats[p4])}|m4=${vecStr(seats[m4])}`,
      tptcPostBorrow: `host=${vecStr(postSeats[seat1])}|opp=${vecStr(seats[opp1])}|p4=${vecStr(postSeats[p4])}|m4=${vecStr(postSeats[m4])}`,
      flankAndNhiHopRaw: `m1=${vecStr(seats[m1])}|p1=${vecStr(seats[p1])}|nhiHop=${BRANCH_VN[nh1 - 1]}:${vecStr(seats[nh1])}`,
      hostOrBorrowedGrades: grades,
    };
  };

  const recomputeTuHoa = (tv1, seat1) => {
    const seats = chartsByTv1[tv1];
    const postSeats = Array.from({ length: 13 }, (_, b) => (b === 0 ? [] : (seats[b].length > 0 ? [...seats[b]] : [...seats[fix12(b + 6)]])));
    const tptcSet = new Set([...postSeats[seat1], ...seats[fix12(seat1 + 6)], ...postSeats[fix12(seat1 + 4)], ...postSeats[fix12(seat1 - 4)]]);
    const parts = [];
    for (let c = 0; c < 10; c += 1) {
      const hits = [];
      for (let s = 0; s < 4; s += 1) {
        const sid = VN_TO_STAR_ID.get(tuHoaMap[c][s]);
        if (sid && tptcSet.has(sid)) hits.push(`${sid}.${HOA_SLOTS[s]}`);
      }
      if (hits.length > 0) parts.push(`${STEMS_VN[c]}:${hits.join(',')}`);
    }
    const d3Hooks = [];
    if (tptcSet.has('thien_dong') || tptcSet.has('thien_tuong') || tptcSet.has('thai_am') || tptcSet.has('thien_co')) d3Hooks.push('Canh:hoa_khoa_ky');
    if (tptcSet.has('thai_duong') || tptcSet.has('thien_luong')) d3Hooks.push('Tân:hoa_quyen');
    if (tptcSet.has('thien_phu')) d3Hooks.push('Nhâm:hoa_khoa_thien_phu_vs_ta_phu');
    return {
      tuHoaStemMap: parts.join('|'),
      d3DisputedHooks: d3Hooks.length > 0 ? d3Hooks.join('|') : 'NONE_MAJOR_DIRECT',
    };
  };

  const systems = systemsDoc.sixtyStarSystems;
  if (!Array.isArray(systems) || systems.length !== 60) {
    errors.push(`Expected 60 star systems in sixtyStarSystems, got ${systems?.length}`);
    return;
  }

  let soloCount = 0;
  let dualCount = 0;
  const distinctHostSets = new Set();
  const sysByOrbit = Object.fromEntries(ORBIT_IDS.map((id) => [id, 0]));
  const threeEmptySystemIds = [];
  const parseGeo = (geoStr) => {
    const m = /^tuVi=([^|]+)\|seat=([^|]+)\|opp=([^|]+)\|extEmpty=(\d+)$/.exec(String(geoStr ?? ''));
    return m ? { tv1: BRANCH_VN.indexOf(m[1]) + 1, seat1: BRANCH_VN.indexOf(m[2]) + 1, extEmpty: Number(m[4]) } : null;
  };

  const seenSystemFoldKeys = new Set();
  for (let i = 0; i < systems.length; i += 1) {
    const sys = systems[i];
    if (sys.systemIndex !== i + 1) errors.push(`System index mismatch at position ${i}: got ${sys.systemIndex}`);
    if (sys.hostKind === 'SOLO_HOST') soloCount += 1;
    else if (sys.hostKind === 'DUAL_HOST') dualCount += 1;
    sysByOrbit[sys.orbitId] = (sysByOrbit[sys.orbitId] ?? 0) + 1;
    distinctHostSets.add(sys.hostVector.split('+').sort().join('+'));

    const gA = parseGeo(sys.poleA?.poleGeometry);
    const gB = parseGeo(sys.poleB?.poleGeometry);
    if (!gA || !gB || gA.tv1 < 1 || gB.tv1 < 1 || gA.seat1 < 1 || gB.seat1 < 1 || fix12(gA.tv1 + 6) !== gB.tv1 || fix12(gA.seat1 + 6) !== gB.seat1) {
      errors.push(`Invalid 180-degree pole geometry on ${sys.systemId}`);
      continue;
    }
    const expA = recomputePole(gA.tv1, gA.seat1);
    const expB = recomputePole(gB.tv1, gB.seat1);
    for (const [poleKey, actualPole, expPole] of [['poleA', sys.poleA, expA], ['poleB', sys.poleB, expB]]) {
      for (const k of ['poleGeometry', 'tptcPreBorrow', 'tptcPostBorrow', 'flankAndNhiHopRaw', 'hostOrBorrowedGrades']) {
        if (actualPole?.[k] !== expPole[k]) {
          errors.push(`${sys.systemId}.${poleKey}.${k} mismatch: expected "${expPole[k]}", got "${actualPole?.[k]}"`);
        }
      }
    }
    const expHoa = recomputeTuHoa(gA.tv1, gA.seat1);
    if (sys.tuHoaStemMap !== expHoa.tuHoaStemMap || sys.d3DisputedHooks !== expHoa.d3DisputedHooks) {
      errors.push(`${sys.systemId} tuHoaStemMap/d3DisputedHooks mismatch`);
    }
    if (expA.extEmpty === 3 || expB.extEmpty === 3) {
      threeEmptySystemIds.push(sys.systemId);
    }
    if (!isNonEmptyString(sys.conditionalSemantics?.catalysts) || !isNonEmptyString(sys.conditionalSemantics?.breakers)) {
      errors.push(`${sys.systemId} missing conditionalSemantics catalysts/breakers`);
    }
    const orbIdx = ORBIT_IDS.indexOf(sys.orbitId);
    seenSystemFoldKeys.add(`${orbIdx}|${sys.branchPairVn}|${sys.hostVector.split('+').sort().join('+')}`);
  }

  if (soloCount !== 36 || dualCount !== 24 || distinctHostSets.size !== 38 || seenSystemFoldKeys.size !== 60) {
    errors.push(`60-system aggregate counts mismatch: solo=${soloCount}, dual=${dualCount}, sets=${distinctHostSets.size}, uniqueFoldKeys=${seenSystemFoldKeys.size}`);
  }

  const oc = systemsDoc.orbitAndTopologyProofs?.orbitCountsReconciliation;
  for (const [oid, expectedSysCount] of [['ORBIT_1_子午', 10], ['ORBIT_2_丑未', 10], ['ORBIT_3_寅申', 12], ['ORBIT_4_卯酉', 10], ['ORBIT_5_辰戌', 10], ['ORBIT_6_巳亥', 8]]) {
    if (sysByOrbit[oid] !== expectedSysCount || oc?.populatedSystemsByOrbit?.[oid] !== expectedSysCount) {
      errors.push(`Orbit ${oid} populated system count mismatch: expected ${expectedSysCount}`);
    }
  }

  // Verify SYS_55 unique 3/3 external-empty TPTC vacuum proof & all 4 Orbit-6 self-reflected systems
  const vac = systemsDoc.orbitAndTopologyProofs?.sys55UniquePreBorrowVacuumProof;
  const computedOrbit6SelfReflected = systems
    .filter((s) => s.orbitId === 'ORBIT_6_巳亥' && s.oppositeIsVcd === true)
    .map((s) => ({ id: s.systemId, extEmpty: parseGeo(s.poleA?.poleGeometry)?.extEmpty }));
  const expectedSelfRefIds = computedOrbit6SelfReflected.map((x) => x.id);
  if (threeEmptySystemIds.length !== 1 || threeEmptySystemIds[0] !== 'SYS_55_thai_duong_cu_mon_寅申'
      || vac?.uniqueVacuumSystemId !== 'SYS_55_thai_duong_cu_mon_寅申'
      || vac?.polesWithThreeEmptyExternalSeatsCount !== 2
      || vac?.otherSystemsWithThreeEmptyExternalSeatsCount !== 0) {
    errors.push(`SYS_55 unique 3/3 external-empty TPTC vacuum proof failed: found [${threeEmptySystemIds.join(',')}]`);
  }
  if (computedOrbit6SelfReflected.length !== 4
      || JSON.stringify(vac?.orbit6SelfReflectedSystems) !== JSON.stringify(expectedSelfRefIds)
      || computedOrbit6SelfReflected.some((x) => vac?.orbit6SelfReflectedExtEmptyBySystem?.[x.id] !== x.extEmpty)) {
    errors.push('Orbit-6 self-reflected systems (SYS_53/54/55/58) or extEmpty stratification mismatch');
  }

  // Verify 12 VCD axes
  const vcdAxes = systemsDoc.twelveVcdAxes;
  if (!Array.isArray(vcdAxes) || vcdAxes.length !== 12) {
    errors.push(`Expected 12 VCD axes in twelveVcdAxes, got ${vcdAxes?.length}`);
  } else {
    const vcdByOrbit = Object.fromEntries(ORBIT_IDS.map((id) => [id, 0]));
    for (const v of vcdAxes) {
      vcdByOrbit[v.orbitId] = (vcdByOrbit[v.orbitId] ?? 0) + 1;
      const gA = parseGeo(v.poleA?.poleGeometry);
      const gB = parseGeo(v.poleB?.poleGeometry);
      if (!gA || !gB || chartsByTv1[gA.tv1][gA.seat1].length !== 0 || chartsByTv1[gB.tv1][gB.seat1].length !== 0) {
        errors.push(`Invalid VCD axis seat in ${v.vcdSystemId}`);
        continue;
      }
      for (const [poleKey, actualPole, g] of [['poleA', v.poleA, gA], ['poleB', v.poleB, gB]]) {
        const expP = recomputePole(g.tv1, g.seat1);
        for (const k of ['poleGeometry', 'tptcPreBorrow', 'tptcPostBorrow', 'flankAndNhiHopRaw', 'hostOrBorrowedGrades']) {
          if (actualPole?.[k] !== expP[k]) {
            errors.push(`${v.vcdSystemId}.${poleKey}.${k} mismatch`);
          }
        }
        const seats = chartsByTv1[g.tv1];
        const twoVcd = seats[fix12(g.seat1 + 4)].length === 0 || seats[fix12(g.seat1 - 4)].length === 0;
        if (actualPole?.twoVcdInTriad !== twoVcd) {
          errors.push(`${v.vcdSystemId}.${poleKey}.twoVcdInTriad mismatch`);
        }
      }
    }
    for (const [oid, expVcd] of [['ORBIT_1_子午', 2], ['ORBIT_2_丑未', 2], ['ORBIT_3_寅申', 0], ['ORBIT_4_卯酉', 2], ['ORBIT_5_辰戌', 2], ['ORBIT_6_巳亥', 4]]) {
      if (vcdByOrbit[oid] !== expVcd || oc?.vcdAxesByOrbit?.[oid] !== expVcd) {
        errors.push(`Orbit ${oid} VCD axis count mismatch: expected ${expVcd}`);
      }
    }
  }

  // Verify (Sun + Moon) ≡ 4 (mod 12) and all 0/12 geometric falsifications across 12 orbits
  let sunMoonInvariantOrbits = 0;
  let tuPhaThinTuat = 0;
  let w1D138Pairs = 0;
  let vuPhaMao = 0;
  let liemSatTyHoi = 0;
  let cuCoSuuMui = 0;
  let sunMoonFlankTuVi = 0;
  for (let tv1 = 1; tv1 <= 12; tv1 += 1) {
    const seats = chartsByTv1[tv1];
    const findStar = (sid) => seats.findIndex((arr, idx) => idx > 0 && arr.includes(sid));
    const sun = findStar('thai_duong');
    const moon = findStar('thai_am');
    if ((sun + moon) % 12 === 4) sunMoonInvariantOrbits += 1;
    if ((sun === 12 && moon === 6) || (sun === 1 && moon === 7)) w1D138Pairs += 1;
    if ([5, 11].some((b) => seats[b].includes('tu_vi') && seats[b].includes('pha_quan'))) tuPhaThinTuat += 1;
    if (seats[4].includes('vu_khuc') && seats[4].includes('pha_quan')) vuPhaMao += 1;
    if ([6, 12].some((b) => seats[b].includes('liem_trinh') && seats[b].includes('that_sat'))) liemSatTyHoi += 1;
    if ([2, 8].some((b) => seats[b].includes('cu_mon') && seats[b].includes('thien_co'))) cuCoSuuMui += 1;
    if ((sun === fix12(tv1 - 1) && moon === fix12(tv1 + 1)) || (sun === fix12(tv1 + 1) && moon === fix12(tv1 - 1))) sunMoonFlankTuVi += 1;
  }
  if (sunMoonInvariantOrbits !== 12 || systemsDoc.orbitAndTopologyProofs?.sunMoonSuuMuiAxisInvariant?.verifiedOrbitsCount !== 12) {
    errors.push('(Sun + Moon) ≡ 4 mod 12 invariant verification failed');
  }
  if (tuPhaThinTuat !== 0 || w1D138Pairs !== 0 || vuPhaMao !== 0 || liemSatTyHoi !== 0 || cuCoSuuMui !== 0 || sunMoonFlankTuVi !== 0) {
    errors.push('0/12 geometric falsification check failed');
  }
  const falsList = systemsDoc.orbitAndTopologyProofs?.geometricImpossibilityCatalog;
  if (!Array.isArray(falsList) || falsList.length !== 6 || falsList.some((f) => f.verifiedOccurrencesIn12Orbits !== 0)) {
    errors.push('geometricImpossibilityCatalog must contain 6 verified 0/12 falsifications');
  }

  // Recompute all solar-input real B3 chart witnesses
  const witnesses = systemsDoc.verifiedChartWitnesses;
  if (!Array.isArray(witnesses) || witnesses.length < 12) {
    errors.push('verifiedChartWitnesses must cover all 12 TuVi positions');
  } else {
    const coveredTuViIds = new Set();
    for (const w of witnesses) {
      const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):00\|gender=(-?1)$/.exec(String(w.solarInput ?? ''));
      if (!m) {
        errors.push(`Invalid solarInput format on witness ${w.witnessId}`);
        continue;
      }
      const { lunar, hIdx, norm } = castSolarChart({
        year: Number(m[1]), month: Number(m[2]), day: Number(m[3]), hour: Number(m[4]), gender: Number(m[5]),
      });
      const tuViPalaceId = Number(norm.byStarId.tu_vi[0].palaceId);
      coveredTuViIds.add(tuViPalaceId);
      const menhPalace = norm.palaces.find((p) => p.functionId === 'menh');
      const menhMajors = menhPalace.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
      const vcdBranches = norm.palaces.filter((p) => !p.stars.some((s) => s.category === 'chinh_tinh')).map((p) => p.branchId);
      const expLunar = `${lunar.lunarYear}-${lunar.lunarMonth}-${lunar.lunarDay}|leap=${lunar.isLeapMonth}|can=${lunar.canIndex}|chi=${lunar.chiIndex}|hourBranch=${hIdx}`;
      const expChart = `cuc=${norm.cuc.number}|tuVi=${tuViPalaceId}:${BRANCH_VN[tuViPalaceId - 1]}|menh=${menhPalace.branchId}:${vecStr(menhMajors)}|vcd=${vcdBranches.join(',') || 'NONE'}`;
      if (w.expectedLunar !== expLunar || w.expectedChart !== expChart) {
        errors.push(`Live B3 engine witness mismatch on ${w.witnessId}: expectedChart="${expChart}", got "${w.expectedChart}"`);
      }
    }
    if (coveredTuViIds.size !== 12) {
      errors.push(`verifiedChartWitnesses must cover all 12 TuVi branch positions, covered ${coveredTuViIds.size}`);
    }
  }
}

function validateLucVuongD5AndComparator(matrixDoc, repoRoot, errors) {
  const axes = matrixDoc.lucVuongDivergenceMatrix?.axes;
  if (!Array.isArray(axes) || axes.length !== 12) {
    errors.push(`Expected 12 Luc/Vuong divergence axes, got ${axes?.length}`);
  } else {
    axes.forEach((ax, idx) => {
      if (ax.axisIndex !== idx + 1 || !String(ax.axisId).startsWith(`AXIS_${String(idx + 1).padStart(2, '0')}_`)) {
        errors.push(`Invalid axisIndex/axisId at index ${idx}`);
      }
    });
  }

  const sm = matrixDoc.thanhPhaBienCuuGiaiStateMachine;
  const expectedStates = ['THANH_CACH', 'BIEN_CACH', 'PHA_CACH_CONDITIONAL', 'PHA_CACH_BROKEN', 'CUU_GIAI_RESTORED', 'UNRESOLVED'];
  if (!sm || JSON.stringify((sm.states ?? []).map((s) => s.stateId)) !== JSON.stringify(expectedStates)) {
    errors.push('thanhPhaBienCuuGiaiStateMachine must define the exact 6 ordered states');
  }
  if ((sm?.evaluationPipeline ?? []).length !== 6 || (sm?.breakerPredicates ?? []).length !== 7
      || (sm?.bienCachTransformations ?? []).length !== 5 || (sm?.cuuGiaiRescueRules ?? []).length !== 4) {
    errors.push('State machine counts mismatch (expected 6 stages, 7 breakers, 5 transforms, 4 rescue rules)');
  }

  const anchorIdSet = new Set((matrixDoc.witnessLineAnchors ?? []).map((a) => a.anchorId));
  for (const group of [sm?.breakerPredicates ?? [], sm?.bienCachTransformations ?? [], sm?.cuuGiaiRescueRules ?? []]) {
    for (const item of group) {
      for (const wa of item.witnessAnchors ?? []) {
        if (!anchorIdSet.has(wa.anchorId)) {
          errors.push(`Unknown witness anchor reference "${wa.anchorId}" in ${item.breakerId ?? item.transformId ?? item.ruleId}`);
        }
      }
    }
  }

  // Live check of d5VoChinhDieu.js & leaves.js contracts
  const d5Src = fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js'), 'utf8');
  const leavesSrc = fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/semantics/formationsV3/leaves.js'), 'utf8');
  const v3RuntimeSrc = fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
  if (!d5Src.includes('D5_NOT_ADOPTED') || v3RuntimeSrc.includes('d5VoChinhDieu')) {
    errors.push('d5VoChinhDieu.js isolation invariant violated');
  }
  if (!leavesSrc.includes('active: false') || !leavesSrc.includes('NOT_ADOPTED_FOR_FORMATIONS')) {
    errors.push('formationsV3/leaves.js SP-01 / BRIGHTNESS_LEAF_CONTRACT lock mismatch');
  }

  // Constructive + algebraic proof that bsArray (12) and tueArray (12) are disjoint phu_tinh 12-rings => minAuxAnyPalace >= 2 => R_LITERAL empty = 0/518,400
  const tuviRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuviRing.json'), 'utf8'));
  const phuRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/phuRing.json'), 'utf8'));
  const locMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/locMap.json'), 'utf8'));
  const bsArray = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/bsArray.json'), 'utf8'));
  const khoiMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/khoiMap.json'), 'utf8'));
  const vietMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/vietMap.json'), 'utf8'));
  const tuHoaMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuHoaMap.json'), 'utf8'));
  const starStatus = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/starStatus.json'), 'utf8'));
  const w2Profile = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json'), 'utf8'));
  const v1Matrix = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json'), 'utf8'));

  const bsResolved = bsArray.map((n) => resolveStar(n));
  const tueResolved = TUE_RING_VN.map((n) => resolveStar(n));
  const bsIds = new Set(bsResolved.filter((r) => r.category === 'phu_tinh').map((r) => r.starId));
  const tueIds = new Set(tueResolved.filter((r) => r.category === 'phu_tinh').map((r) => r.starId));
  const disjointRingStars = [...bsIds].every((id) => !tueIds.has(id));
  if (bsIds.size !== 12 || tueIds.size !== 12 || !disjointRingStars) {
    errors.push('Bac Si / Thai Tue 12-star phu_tinh bijection precondition failed');
  }

  // Fast 518,400 Sexagenary bitmask recomputation
  const computeCucId = (canMenh, menh) => {
    let h = Math.floor(canMenh / 2) + 1 + Math.floor(((menh - 1) % 6) / 2) + 1;
    if (h > 5) h -= 5;
    return ({ 1: 3, 2: 4, 3: 2, 4: 6, 5: 5 })[h];
  };
  const majorMaskByTv = new Array(13).fill(0);
  const majorPosByTv = Array.from({ length: 13 }, () => ({}));
  const vcdCountByTv = new Array(13).fill(0);
  const sunByTv = new Array(13).fill(0);
  const moonByTv = new Array(13).fill(0);
  for (let tv = 1; tv <= 12; tv += 1) {
    const tp = fix12(18 - tv);
    let mask = 0;
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) { const p = fix12(tv - i); mask |= (1 << (p - 1)); majorPosByTv[tv][tuviRing[i]] = p; }
      if (phuRing[i]) { const p = fix12(tp + i); mask |= (1 << (p - 1)); majorPosByTv[tv][phuRing[i]] = p; }
    }
    majorMaskByTv[tv] = mask;
    sunByTv[tv] = majorPosByTv[tv]['Thái Dương'];
    moonByTv[tv] = majorPosByTv[tv]['Thái Âm'];
    for (let b = 1; b <= 12; b += 1) if (!(mask & (1 << (b - 1)))) vcdCountByTv[tv] += 1;
  }

  const idxTieuHao = bsArray.indexOf('Tiểu Hao');
  const idxDaiHao = bsArray.indexOf('Đại Hao');
  const trietMap = { 0: [9, 10], 5: [9, 10], 1: [7, 8], 6: [7, 8], 2: [5, 6], 7: [5, 6], 3: [3, 4], 8: [3, 4], 4: [1, 2], 9: [1, 2] };

  let totalStates = 0;
  let zeroVcd = 0;
  let twoVcd = 0;
  let fourVcd = 0;
  let menhVcd = 0;
  let menhTwoVcdTriad = 0;
  let tuTucVcd = 0;
  let rSectionEmptyTotal = 0;
  let rSectionEmptyNoTT = 0;
  let rSectionEmptyWithTT = 0;
  let menhTuanOnly = 0;
  let menhTrietOnly = 0;
  let menhBothTT = 0;
  let menhNeitherTT = 0;
  let aAll3 = 0;
  let a0 = 0;
  let a1 = 0;
  let a2 = 0;
  let a3 = 0;
  let aGe1 = 0;
  let aGe2 = 0;
  let bFv1 = 0;
  let bAll3 = 0;
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let bGe1 = 0;
  let bGe2 = 0;
  let t1LitBoth = 0;
  let t1LitAll4 = 0;
  let w1G78 = 0;
  let sunMoonTptc = 0;
  let tbTotal = 0;
  let tbTuan = 0;
  let tbTriet = 0;
  let tbBoth = 0;
  let tbNeither = 0;
  let allTotal = 0;
  let allTuan = 0;
  let allTriet = 0;
  let allBoth = 0;
  let allNeither = 0;
  let nntmMSuu = 0;
  let nntmMMui = 0;
  let nntmMMuiVcd = 0;
  let nntmQSuu = 0;
  let nntmQMui = 0;
  let nntmQMuiVcd = 0;
  const tvDist = new Array(13).fill(0);
  const menhDist = new Array(13).fill(0);
  const emptyMarginalMenh = new Array(13).fill(0);
  const seatCountsMenh = {};

  for (let can = 0; can < 10; can += 1) {
    const isDuong = (can % 2 === 0);
    const canDan = (can * 2 + 2) % 10;
    const locPos = locMap[can];
    const canAuxMask = (1 << (locPos - 1)) | (1 << (fix12(locPos + 1) - 1)) | (1 << (fix12(locPos - 1) - 1))
      | (1 << (khoiMap[can] - 1)) | (1 << (vietMap[can] - 1));
    const hkyStar = tuHoaMap[can][3];
    const trietMask = (1 << (trietMap[can][0] - 1)) | (1 << (trietMap[can][1] - 1));

    for (let chi = 1; chi <= 12; chi += 1) {
      if ((chi % 2 === 1) !== isDuong) continue;
      const chiStartGiap = fix12(chi - can);
      const tuanMask = (1 << (fix12(chiStartGiap - 1) - 1)) | (1 << (fix12(chiStartGiap - 2) - 1));
      const markerMask = tuanMask | trietMask;
      const tkBit = 1 << (fix12(chi + 1) - 1);
      let hoaStart;
      let linhStart;
      if ([3, 7, 11].includes(chi)) { hoaStart = 2; linhStart = 4; }
      else if ([9, 1, 5].includes(chi)) { hoaStart = 3; linhStart = 11; }
      else if ([6, 10, 2].includes(chi)) { hoaStart = 4; linhStart = 11; }
      else { hoaStart = 10; linhStart = 11; }

      for (const gender of [1, -1]) {
        const isThuan = (gender === 1 && isDuong) || (gender === -1 && !isDuong);
        const thPos = fix12(isThuan ? locPos + idxTieuHao : locPos - idxTieuHao);
        const dhPos = fix12(isThuan ? locPos + idxDaiHao : locPos - idxDaiHao);
        const haoMask = (1 << (thPos - 1)) | (1 << (dhPos - 1));

        for (let month = 1; month <= 12; month += 1) {
          const posThang = fix12(3 + month - 1);
          const monthMask = (1 << (fix12(5 + month - 1) - 1))
            | (1 << (fix12(11 - month + 1) - 1))
            | (1 << (fix12(10 + month - 1) - 1));

          for (let hour = 1; hour <= 12; hour += 1) {
            const menh = fix12(posThang - (hour - 1));
            const quan = fix12(menh + 4);
            const tai = fix12(menh + 8);
            const canMenh = (canDan + ((menh - 3 + 12) % 12)) % 10;
            const cucId = computeCucId(canMenh, menh);
            const vx = fix12(11 - hour + 1);
            const vk = fix12(5 + hour - 1);
            const dk = fix12(12 - hour + 1);
            const dki = fix12(12 + hour - 1);
            const dkBit = 1 << (dk - 1);
            const ht = isThuan ? fix12(hoaStart + hour - 1) : fix12(hoaStart - hour + 1);
            const lt = isThuan ? fix12(linhStart - hour + 1) : fix12(linhStart + hour - 1);
            const hourMask = (1 << (vx - 1)) | (1 << (vk - 1)) | dkBit
              | (1 << (dki - 1)) | (1 << (ht - 1)) | (1 << (lt - 1));
            const tuTuc = fix12(menh + 9);
            const menhBit = 1 << (menh - 1);
            const quanBit = 1 << (quan - 1);
            const taiBit = 1 << (tai - 1);
            const tuTucBit = 1 << (tuTuc - 1);
            const tptcMask = menhBit | (1 << (fix12(menh + 6) - 1)) | quanBit | taiBit;

            for (let day = 1; day <= 30; day += 1) {
              const x = (cucId - (day % cucId)) % cucId;
              const p = Math.floor((day + x) / cucId);
              let tv = fix12(2 + p);
              tv = (x % 2 !== 0) ? fix12(tv - x) : fix12(tv + x);

              totalStates += 1;
              tvDist[tv] += 1;
              menhDist[menh] += 1;
              const vc = vcdCountByTv[tv];
              if (vc === 0) zeroVcd += 1;
              else if (vc === 2) twoVcd += 1;
              else if (vc === 4) fourVcd += 1;

              const mMask = majorMaskByTv[tv];
              const sun = sunByTv[tv];
              const moon = moonByTv[tv];

              if (menh === 2 && sun === 1 && moon === 12) nntmMSuu += 1;
              if (menh === 8 && sun === 4 && moon === 12) {
                nntmMMui += 1;
                if (!(mMask & menhBit)) nntmMMuiVcd += 1;
              }
              if (quan === 2 && sun === 1 && moon === 12) nntmQSuu += 1;
              if (quan === 8 && sun === 4 && moon === 12) {
                nntmQMui += 1;
                if (!(mMask & quanBit)) nntmQMuiVcd += 1;
              }

              for (let b = 0; b < 12; b += 1) {
                const bit = 1 << b;
                if (!(mMask & bit)) {
                  allTotal += 1;
                  const t = Boolean(tuanMask & bit);
                  const tr = Boolean(trietMask & bit);
                  if (t && tr) allBoth += 1;
                  else if (t) allTuan += 1;
                  else if (tr) allTriet += 1;
                  else allNeither += 1;
                }
              }

              if (!(mMask & taiBit)) {
                tbTotal += 1;
                const t = Boolean(tuanMask & taiBit);
                const tr = Boolean(trietMask & taiBit);
                if (t && tr) tbBoth += 1;
                else if (t) tbTuan += 1;
                else if (tr) tbTriet += 1;
                else tbNeither += 1;
              }

              if (!(mMask & menhBit)) {
                menhVcd += 1;
                emptyMarginalMenh[menh] += 1;
                const sk = `${tv}:${menh}`;
                seatCountsMenh[sk] = (seatCountsMenh[sk] || 0) + 1;
                if (!(mMask & quanBit) || !(mMask & taiBit)) {
                  menhTwoVcdTriad += 1;
                }
                const hasT = Boolean(tuanMask & menhBit);
                const hasTr = Boolean(trietMask & menhBit);
                const dkAtM = Boolean(dkBit & menhBit);
                const tkAtM = Boolean(tkBit & menhBit);
                if (hasT && hasTr) menhBothTT += 1;
                else if (hasT) menhTuanOnly += 1;
                else if (hasTr) menhTrietOnly += 1;
                else menhNeitherTT += 1;

                const hasTuanTptc = Boolean(tuanMask & tptcMask);
                const hasTrietTptc = Boolean(trietMask & tptcMask);
                const hasDkTptc = Boolean(dkBit & tptcMask);
                const hasTkTptc = Boolean(tkBit & tptcMask);

                const cA = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasDkTptc ? 1 : 0);
                const mA = (hasT ? 1 : 0) + (hasTr ? 1 : 0) + (dkAtM ? 1 : 0);
                if (cA >= 2) aGe2 += 1;
                if (cA === 3) {
                  aAll3 += 1;
                  if (mA >= 1) aGe1 += 1;
                  if (mA === 0) a0 += 1;
                  else if (mA === 1) a1 += 1;
                  else if (mA === 2) a2 += 1;
                  else if (mA === 3) a3 += 1;
                }

                const cB = (hasTuanTptc ? 1 : 0) + (hasTrietTptc ? 1 : 0) + (hasTkTptc ? 1 : 0);
                const mB = (hasT ? 1 : 0) + (hasTr ? 1 : 0) + (tkAtM ? 1 : 0);
                if ((hasT || hasTr) && hasTkTptc) bFv1 += 1;
                if (cB >= 2) bGe2 += 1;
                if (cB === 3) {
                  bAll3 += 1;
                  if (mB >= 1) bGe1 += 1;
                  if (mB === 0) b0 += 1;
                  else if (mB === 1) b1 += 1;
                  else if (mB === 2) b2 += 1;
                  else if (mB === 3) b3 += 1;
                }

                if ((hasT || hasTr) && hasDkTptc && hasTkTptc) {
                  t1LitBoth += 1;
                  if (hasTuanTptc && hasTrietTptc) t1LitAll4 += 1;
                }
                if (dkAtM) w1G78 += 1;
                if ((tptcMask & (1 << (sun - 1))) && (tptcMask & (1 << (moon - 1)))) sunMoonTptc += 1;
              }
              if (!(mMask & tuTucBit)) {
                tuTucVcd += 1;
                let hkyPos = majorPosByTv[tv][hkyStar];
                if (!hkyPos) hkyPos = hkyStar === 'Văn Xương' ? vx : vk;
                const secMask = mMask | canAuxMask | haoMask | monthMask | hourMask | (1 << (hkyPos - 1));
                if (!(secMask & tuTucBit)) {
                  rSectionEmptyTotal += 1;
                  if (markerMask & tuTucBit) rSectionEmptyWithTT += 1;
                  else rSectionEmptyNoTT += 1;
                }
              }
            }
          }
        }
      }
    }
  }

  const dist = matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.sexagenary518400Distribution;
  if (!dist || dist.totalStates !== totalStates || totalStates !== 518400) {
    errors.push(`518,400 totalStates mismatch: got ${dist?.totalStates}`);
    return;
  }
  const cd = dist.chartVcdCountDistribution;
  if (cd?.zeroVcdChartsDanOrThanOrbits !== zeroVcd || cd?.twoVcdChartsEightOrbits !== twoVcd
      || cd?.fourVcdChartsTyOrHoiOrbits !== fourVcd || cd?.chartsWithAnyVcdPalace !== (twoVcd + fourVcd)
      || cd?.totalVcdPalaceSlots !== (twoVcd * 2 + fourVcd * 4)) {
    errors.push('518,400 chartVcdCountDistribution mismatch');
  }
  for (let b = 1; b <= 12; b += 1) {
    const label = DIA_CHI[b];
    if (dist.tuViBranchDistribution?.[label] !== tvDist[b] || dist.menhBranchDistribution?.[label] !== menhDist[b]
        || dist.uniformEmptyBranchMarginalPerPalace?.[label] !== emptyMarginalMenh[b]) {
      errors.push(`518,400 branch distribution mismatch at ${label}`);
    }
  }
  if (!Array.isArray(dist.twelveFunctionalPalacesSummary) || dist.twelveFunctionalPalacesSummary.length !== 12
      || dist.twelveFunctionalPalacesSummary.some((p) => p.vcdCount !== menhVcd || p.nonVcdCount !== (totalStates - menhVcd) || p.twoVcdInTriadCount !== menhTwoVcdTriad)) {
    errors.push('twelveFunctionalPalacesSummary uniform 85,824 VCD / 14,400 2-VCD-triad counts mismatch');
  }

  const d5Proof = dist.tuTucD5S1TriggerProof;
  if (d5Proof?.vcdCharts !== tuTucVcd || d5Proof?.rLiteralEmptyFullEngineRoster !== 0
      || d5Proof?.minAuxStarsAcrossAll6220800PalaceSlots !== 2
      || d5Proof?.rSectionEmptyTotal !== rSectionEmptyTotal
      || d5Proof?.rSectionEmptyNoTuanTriet !== rSectionEmptyNoTT
      || d5Proof?.rSectionEmptyWithTuanTriet !== rSectionEmptyWithTT) {
    errors.push('D5-S1 tu_tuc R_LITERAL=0 / R_SECTION=17,241 bitmask proof mismatch');
  }

  const vnCfg = dist.vnTamHopVcdConfigurations518400;
  const expectedMenhBreak = {
    total: menhVcd,
    tuanOnly: menhTuanOnly,
    trietOnly: menhTrietOnly,
    bothTuanTriet: menhBothTT,
    neitherTuanTriet: menhNeitherTT,
    hasTuanOrTriet: menhTuanOnly + menhTrietOnly + menhBothTT,
    tuanTrietDiaKhong_all3InTPTC: aAll3,
    tuanTrietDiaKhong_all3InTPTC_0InMenh: a0,
    tuanTrietDiaKhong_all3InTPTC_exact1InMenh: a1,
    tuanTrietDiaKhong_all3InTPTC_exact2InMenh: a2,
    tuanTrietDiaKhong_all3InsideMenh: a3,
    tuanTrietDiaKhong_all3InTPTC_atLeast1InMenh: aGe1,
    tuanTrietDiaKhong_ge2InTPTC_nhiOrTam: aGe2,
    formulaV1_tuanOrTrietAtMenh_thienKhongInTPTC: bFv1,
    tuanTrietThienKhong_all3InTPTC: bAll3,
    tuanTrietThienKhong_all3InTPTC_0InMenh: b0,
    tuanTrietThienKhong_all3InTPTC_exact1InMenh: b1,
    tuanTrietThienKhong_all3InTPTC_exact2InMenh: b2,
    tuanTrietThienKhong_all3InsideMenh: b3,
    tuanTrietThienKhong_all3InTPTC_atLeast1InMenh: bGe1,
    tuanTrietThienKhong_ge2InTPTC: bGe2,
    t1Literal_tuanOrTrietAtMenh_bothThienDiaKhongInTPTC: t1LitBoth,
    t1Literal_all4InTPTC_tuanOrTrietAtMenh: t1LitAll4,
    w1G78_diaKhongAtVcdMenh: w1G78,
    vcdMenh_sunAndMoonInTPTC: sunMoonTptc,
  };
  if (a0 + a1 + a2 + a3 !== aAll3 || a1 + a2 + a3 !== aGe1 || b0 + b1 + b2 + b3 !== bAll3 || b1 + b2 + b3 !== bGe1) {
    errors.push('Tam Khong 0/1/2/3-in-Menh partition identity failed');
  }
  for (const [k, expVal] of Object.entries(expectedMenhBreak)) {
    if (vnCfg?.menhVcdTuanTrietBreakdown?.[k] !== expVal) {
      errors.push(`menhVcdTuanTrietBreakdown.${k} mismatch: expected ${expVal}, got ${vnCfg?.menhVcdTuanTrietBreakdown?.[k]}`);
    }
  }
  const expectedTaiBreak = { total: tbTotal, tuanOnly: tbTuan, trietOnly: tbTriet, bothTuanTriet: tbBoth, neitherTuanTriet: tbNeither };
  for (const [k, expVal] of Object.entries(expectedTaiBreak)) {
    if (vnCfg?.taiBachVcdTuanTrietBreakdown?.[k] !== expVal) {
      errors.push(`taiBachVcdTuanTrietBreakdown.${k} mismatch: expected ${expVal}, got ${vnCfg?.taiBachVcdTuanTrietBreakdown?.[k]}`);
    }
  }
  const expectedAllBreak = { total: allTotal, tuanOnly: allTuan, trietOnly: allTriet, bothTuanTriet: allBoth, neitherTuanTriet: allNeither };
  for (const [k, expVal] of Object.entries(expectedAllBreak)) {
    if (vnCfg?.allVcdPalaceSlotsTuanTrietBreakdown?.[k] !== expVal) {
      errors.push(`allVcdPalaceSlotsTuanTrietBreakdown.${k} mismatch: expected ${expVal}, got ${vnCfg?.allVcdPalaceSlotsTuanTrietBreakdown?.[k]}`);
    }
  }
  const expectedNntm = {
    menhSuu_sunTy_moonHoi: nntmMSuu,
    menhMui_sunMao_moonHoi: nntmMMui,
    menhMui_sunMao_moonHoi_andMenhVcd: nntmMMuiVcd,
    quanSuu_sunTy_moonHoi: nntmQSuu,
    quanMui_sunMao_moonHoi: nntmQMui,
    quanMui_sunMao_moonHoi_andQuanVcd: nntmQMuiVcd,
  };
  for (const [k, expVal] of Object.entries(expectedNntm)) {
    if (vnCfg?.nhatNguyetTinhMinh518400?.[k] !== expVal) {
      errors.push(`nhatNguyetTinhMinh518400.${k} mismatch: expected ${expVal}, got ${vnCfg?.nhatNguyetTinhMinh518400?.[k]}`);
    }
  }

  // Verify all 24 VCD seats (counts, twoVcdInSameTriad, opposite stars, and T1/W2/SB_ZZ gradesOppVsEmp)
  const sbZzByCell = new Map();
  for (const c of v1Matrix.sbZzBrightnessAudit.majorCells168FullTable) {
    sbZzByCell.set(`${c.starId}:${c.branchIndex0 + 1}`, c.sbZz);
  }
  const w2LabelAt = (sid, b1) => {
    const cell = w2Profile.cells?.[sid]?.[String(b1)];
    return cell?.status === 'DOCUMENTED' ? cell.rawLabel : cell?.status;
  };
  const seats24 = dist.twentyFourVcdSeats?.seats;
  if (!Array.isArray(seats24) || seats24.length !== 24) {
    errors.push(`Expected 24 seats in twentyFourVcdSeats, got ${seats24?.length}`);
  } else {
    let t1Diffs = 0;
    let zzDiffs = 0;
    for (const s of seats24) {
      const expKey = `${s.tuViBranchId}:${s.emptyBranchId}`;
      const mMask = majorMaskByTv[s.tuViBranchId];
      const expTwoVcd = !(mMask & (1 << (fix12(s.emptyBranchId + 4) - 1))) || !(mMask & (1 << (fix12(s.emptyBranchId + 8) - 1)));
      if (s.seatKey !== expKey || s.oppositeBranchId !== fix12(s.emptyBranchId + 6)
          || s.tuViBranch !== DIA_CHI[s.tuViBranchId] || s.emptyBranch !== DIA_CHI[s.emptyBranchId]
          || s.oppositeBranch !== DIA_CHI[s.oppositeBranchId]
          || (mMask & (1 << (s.emptyBranchId - 1))) !== 0
          || s.isTwoVcdInSameTriad !== expTwoVcd) {
        errors.push(`24-seat structural/triad mismatch at ${s.seatKey}`);
      }
      if (seatCountsMenh[s.seatKey] !== s.exactCountPerPalace) {
        errors.push(`24-seat count mismatch at ${s.seatKey}: expected ${seatCountsMenh[s.seatKey]}, got ${s.exactCountPerPalace}`);
      }
      const expGrades = s.oppositeMajorStarIds.map((sid) => {
        const vn = STAR_ID_TO_VN.get(sid);
        const t1O = starStatus[vn]?.[String(s.oppositeBranchId)];
        const t1E = starStatus[vn]?.[String(s.emptyBranchId)];
        const w2O = w2LabelAt(sid, s.oppositeBranchId);
        const w2E = w2LabelAt(sid, s.emptyBranchId);
        const zzO = sbZzByCell.get(`${sid}:${s.oppositeBranchId}`);
        const zzE = sbZzByCell.get(`${sid}:${s.emptyBranchId}`);
        if (t1O !== t1E) t1Diffs += 1;
        if (zzO !== zzE) zzDiffs += 1;
        return `${sid}:T1(${t1O}->${t1E})|W2(${w2O}->${w2E})|ZZ(${zzO}->${zzE})`;
      }).join(';');
      if (s.gradesOppVsEmp !== expGrades) {
        errors.push(`24-seat gradesOppVsEmp mismatch at ${s.seatKey}: expected "${expGrades}", got "${s.gradesOppVsEmp}"`);
      }
    }
    if (dist.twentyFourVcdSeats.t1OppVsEmptyBrightnessDiffPairsOutOf48 !== t1Diffs
        || dist.twentyFourVcdSeats.sbZzOppVsEmptyBrightnessDiffPairsOutOf48 !== zzDiffs) {
      errors.push(`24-seat opp-vs-emp diff count mismatch: t1=${t1Diffs}, zz=${zzDiffs}`);
    }
  }

  // Execute evaluateInertVcdComparator across all 10 test vectors + negative guards
  const vectors = matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.inertVcdComparatorSpec?.testVectors;
  if (!Array.isArray(vectors) || vectors.length !== 10) {
    errors.push(`Expected 10 testVectors in inertVcdComparatorSpec, got ${vectors?.length}`);
  } else {
    const ref001 = castSolarChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 }).norm;
    const defaultCheck = evaluateInertVcdComparator(ref001, 'tai_bach');
    const bogusModeCheck = evaluateInertVcdComparator(ref001, 'tai_bach', { mode: 'bogus_mode' });
    const badPalaceCheck = evaluateInertVcdComparator(ref001, 'invalid_palace');
    const broken13Chart = structuredClone(ref001);
    broken13Chart.palaces.forEach((p) => { p.stars = p.stars.filter((s) => s.starId !== 'tu_vi'); });
    const brokenCheck = evaluateInertVcdComparator(broken13Chart, 'tai_bach');

    if (defaultCheck.status !== 'UNRESOLVED_D5' || defaultCheck.publication !== 'WITHHELD'
        || defaultCheck.borrowedMainStarIds.length !== 0 || bogusModeCheck.status !== 'UNRESOLVED_UNKNOWN_MODE'
        || badPalaceCheck.status !== 'UNRESOLVED_INVALID_PALACE' || brokenCheck.status !== 'UNRESOLVED_INSUFFICIENT_FACTS') {
      errors.push('evaluateInertVcdComparator fail-closed guard assertion failed');
    }

    for (const vec of vectors) {
      let chart;
      if (vec.solarInputOrFixture?.syntheticMutationOf === 'Ref001') {
        chart = structuredClone(ref001);
        const tt = chart.palaces.find((p) => p.functionId === 'tu_tuc');
        const menhP = chart.palaces.find((p) => p.functionId === 'menh');
        menhP.stars.push(...tt.stars.filter((s) => s.category === 'chinh_tinh'));
        tt.stars = [];
      } else {
        chart = castSolarChart(vec.solarInputOrFixture).norm;
      }
      const res = evaluateInertVcdComparator(chart, vec.functionPalaceId, { mode: vec.optionsMode, brightnessTable: starStatus });
      const actualOppIds = res.chartFacts?.oppositeMainStars?.map((x) => x.starId) ?? [];
      const tcStep2 = res.comparators?.trung_chau?.step2TamPhuongTuChinhAfterStep1 ?? null;
      const actualOppSource = tcStep2 ? tcStep2.oppositeSeat?.source : null;
      const actualTrineCascades = tcStep2
        ? (tcStep2.trine1Seat?.source === 'BORROWED_STEP1_CASCADE' ? 1 : 0) + (tcStep2.trine2Seat?.source === 'BORROWED_STEP1_CASCADE' ? 1 : 0)
        : null;
      const actualTrigger = res.b3D5Contract?.trigger?.trigger ?? res.comparators?.b3_d5_contract?.trigger?.trigger ?? null;
      const actualReason = res.b3D5Contract?.trigger?.reason ?? res.comparators?.b3_d5_contract?.trigger?.reason ?? null;
      const actualCascade = tcStep2?.twoVcdInTriadCascade ?? null;
      const actualNamPhai = res.comparators?.nam_phai_quanshu?.status ?? null;
      const actualNntm = res.comparators?.vn_tam_hop?.menhVcdSpecialConfigs?.nhatNguyetTinhMinhMatched ?? null;
      if (res.status !== vec.expectedStatus
          || res.publication !== vec.expectedPublication
          || res.borrowedMainStarIds.length !== vec.expectedBorrowedMainStarIdsCount
          || res.chartFacts?.isVcd !== vec.expectedIsVcd
          || res.chartFacts?.branchId !== vec.expectedBranchId
          || res.chartFacts?.oppositeBranchId !== vec.expectedOppositeBranchId
          || JSON.stringify(actualOppIds) !== JSON.stringify(vec.expectedOppositeMainStarIds)
          || actualOppSource !== vec.expectedOppositeSeatSource
          || actualTrineCascades !== vec.expectedTrineCascadeCount
          || actualCascade !== vec.expectedTrungChauCascade
          || actualNamPhai !== vec.expectedNamPhaiStatus
          || actualNntm !== vec.expectedVnNhatNguyetTinhMinh
          || actualTrigger !== vec.expectedD5Trigger
          || actualReason !== vec.expectedD5TriggerReason) {
        errors.push(`Comparator testVector mismatch on ${vec.caseId}`);
      }
    }
  }
}

export function validateTrungChauV2Data({
  systemsDoc,
  matrixDoc,
  readmeText = null,
  repoRoot = DEFAULT_ROOT,
  checkLiveRepo = true,
  checkDiskPaths = true,
} = {}) {
  const errors = [];
  if (!systemsDoc || typeof systemsDoc !== 'object' || Array.isArray(systemsDoc)) {
    return { valid: false, errors: [`${SYSTEMS_JSON_PATH} must be a JSON object`], summary: null };
  }
  if (!matrixDoc || typeof matrixDoc !== 'object' || Array.isArray(matrixDoc)) {
    return { valid: false, errors: [`${MATRIX_JSON_PATH} must be a JSON object`], summary: null };
  }

  if (systemsDoc.schema !== 'b3.classical-source-research.trung-chau-60-systems-semantics/2') {
    errors.push(`Unexpected systemsDoc schema: ${systemsDoc.schema}`);
  }
  if (matrixDoc.schema !== 'b3.classical-source-research.trung-chau-luc-vuong-and-d5-vcd/2') {
    errors.push(`Unexpected matrixDoc schema: ${matrixDoc.schema}`);
  }
  if (systemsDoc.packageId !== 'trung-chau-60-systems-and-d5-v2' || matrixDoc.packageId !== 'trung-chau-60-systems-and-d5-v2') {
    errors.push('packageId must equal trung-chau-60-systems-and-d5-v2 on both JSON files');
  }
  if (systemsDoc.baselineCommit !== EXPECTED_BASELINE_COMMIT || matrixDoc.baselineCommit !== EXPECTED_BASELINE_COMMIT) {
    errors.push(`baselineCommit must equal ${EXPECTED_BASELINE_COMMIT}`);
  }

  validateGovernanceBlock(systemsDoc, SYSTEMS_JSON_PATH, errors);
  validateGovernanceBlock(matrixDoc, MATRIX_JSON_PATH, errors);

  checkClaimClassesAndDeniedFlagsRecursive(systemsDoc, SYSTEMS_JSON_PATH, errors);
  checkClaimClassesAndDeniedFlagsRecursive(matrixDoc, MATRIX_JSON_PATH, errors);

  errors.push(...findForbiddenEvaluativeFields(systemsDoc, SYSTEMS_JSON_PATH));
  errors.push(...findForbiddenEvaluativeFields(matrixDoc, MATRIX_JSON_PATH));

  checkQuarantineAndOverrides(JSON.stringify(systemsDoc), SYSTEMS_JSON_PATH, errors);
  checkQuarantineAndOverrides(JSON.stringify(matrixDoc), MATRIX_JSON_PATH, errors);

  const sysAnchors = checkDiskPaths ? verifyInspectedFilesAndAnchors(systemsDoc, SYSTEMS_JSON_PATH, repoRoot, errors) : 0;
  const matAnchors = checkDiskPaths ? verifyInspectedFilesAndAnchors(matrixDoc, MATRIX_JSON_PATH, repoRoot, errors) : 0;

  if (checkLiveRepo) {
    validateSixtySystemsAndWitnesses(systemsDoc, repoRoot, errors);
    validateLucVuongD5AndComparator(matrixDoc, repoRoot, errors);
  }

  if (readmeText !== null) {
    errors.push(...validateReadmeLinks(readmeText, { repoRoot, readmePath: README_MD_PATH, runScopedChecker: checkDiskPaths }));
  }

  return {
    valid: errors.length === 0,
    errors,
    summary: {
      packageId: systemsDoc.packageId,
      baselineCommit: systemsDoc.baselineCommit,
      sourceAuthentication: systemsDoc.sourceAuthentication,
      rights: systemsDoc.rights,
      editorialRelease: systemsDoc.editorialRelease,
      expertVerified: systemsDoc.expertVerified,
      schoolProfileIsolation: systemsDoc.schoolProfileIsolation,
      sixtyStarSystems: systemsDoc.sixtyStarSystems?.length ?? 0,
      twelveVcdAxes: systemsDoc.twelveVcdAxes?.length ?? 0,
      sys55UniquePreBorrowVacuumVerified: systemsDoc.orbitAndTopologyProofs?.sys55UniquePreBorrowVacuumProof?.uniqueVacuumSystemId === 'SYS_55_thai_duong_cu_mon_寅申',
      chartWitnesses: systemsDoc.verifiedChartWitnesses?.length ?? 0,
      lucVuongAxes: matrixDoc.lucVuongDivergenceMatrix?.axes?.length ?? 0,
      stateMachineStates: matrixDoc.thanhPhaBienCuuGiaiStateMachine?.states?.length ?? 0,
      sexagenaryTotalStates: matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.sexagenary518400Distribution?.totalStates ?? 0,
      d5RLiteralEmptyCount: matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.sexagenary518400Distribution?.tuTucD5S1TriggerProof?.rLiteralEmptyFullEngineRoster ?? null,
      d5RSectionEmptyCount: matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.sexagenary518400Distribution?.tuTucD5S1TriggerProof?.rSectionEmptyTotal ?? 0,
      comparatorTestVectors: matrixDoc.d5SexagenaryVcdAndFourSchoolMatrix?.inertVcdComparatorSpec?.testVectors?.length ?? 0,
      verifiedLineAnchors: sysAnchors + matAnchors,
    },
  };
}

export function validateTrungChauV2Package(repoRoot = DEFAULT_ROOT, { checkLiveRepo = true, checkDiskPaths = checkLiveRepo } = {}) {
  const errors = [];
  const sysAbs = path.join(repoRoot, SYSTEMS_JSON_PATH);
  const matAbs = path.join(repoRoot, MATRIX_JSON_PATH);
  const readmeAbs = path.join(repoRoot, README_MD_PATH);

  for (const [abs, rel] of [[sysAbs, SYSTEMS_JSON_PATH], [matAbs, MATRIX_JSON_PATH], [readmeAbs, README_MD_PATH]]) {
    if (!fs.existsSync(abs)) {
      return { valid: false, errors: [`Missing required file: ${rel}`], summary: null };
    }
  }

  const rawSys = fs.readFileSync(sysAbs, 'utf8');
  const rawMat = fs.readFileSync(matAbs, 'utf8');
  const readmeText = fs.readFileSync(readmeAbs, 'utf8');

  assertCleanLfText(rawSys, SYSTEMS_JSON_PATH, errors);
  assertCleanLfText(rawMat, MATRIX_JSON_PATH, errors);

  if (checkDiskPaths) {
    for (const relScript of [VALIDATOR_SCRIPT_PATH, VALIDATOR_TEST_PATH]) {
      const absScript = path.join(repoRoot, relScript);
      if (fs.existsSync(absScript)) {
        const scriptText = fs.readFileSync(absScript, 'utf8');
        assertCleanLfText(scriptText, relScript, errors);
        checkQuarantineAndOverrides(scriptText, relScript, errors);
      }
    }
  }

  let systemsDoc;
  let matrixDoc;
  try {
    systemsDoc = JSON.parse(rawSys);
  } catch (err) {
    return { valid: false, errors: [`Invalid JSON in ${SYSTEMS_JSON_PATH}: ${err.message}`], summary: null };
  }
  try {
    matrixDoc = JSON.parse(rawMat);
  } catch (err) {
    return { valid: false, errors: [`Invalid JSON in ${MATRIX_JSON_PATH}: ${err.message}`], summary: null };
  }

  const inner = validateTrungChauV2Data({ systemsDoc, matrixDoc, readmeText, repoRoot, checkLiveRepo, checkDiskPaths });
  errors.push(...inner.errors);

  return {
    valid: errors.length === 0,
    errors,
    summary: inner.summary,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const t0 = performance.now();
  const result = validateTrungChauV2Package(DEFAULT_ROOT);
  const elapsedMs = Math.round((performance.now() - t0) * 10) / 10;
  console.log(JSON.stringify({ ...result, elapsedMs }, null, 2));
  if (!result.valid) process.exitCode = 1;
}
