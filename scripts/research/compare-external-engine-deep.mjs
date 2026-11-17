// Offline verification and optional pinned-upstream/zst audit for external-ziwei-deep-comparison-v2.
// Never execute or import upstream TypeScript/JS files; never copy, store, or emit quarantined prose.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createZstdDecompress } from 'node:zlib';

import { convertB3 } from '../../backend/src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../backend/src/engine/hourBranch.js';
import { normalizeChart } from '../../backend/src/engine/normalizeChart.js';
import { DEFAULT_SCHOOL, LUU_HA_TABLES } from '../../backend/src/engine/schoolProfile.js';
import { calculateTuVi, resolveAnSaoMonth } from '../../backend/src/engine/tuviRules.mjs';
import { FORMATION_DEFINITIONS_V1 } from '../../backend/src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_DEFINITIONS_CATALOG_V1, TRUSTED_FORMATION_DEFINITIONS } from '../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_CATALOG_V2 } from '../../backend/src/knowledge/semantics/formationsV3/catalogV2.js';

export const UPSTREAM_COMMIT = 'd4ae2ac231a47146d9e2801fc9a017d712cb3289';
export const ENGINE_MATRIX_REL = 'docs/engineering/classical-source-research/external-ziwei-deep-comparison-v2/engine-comparison-matrix.json';
export const PATTERNS_AUDIT_REL = 'docs/engineering/classical-source-research/external-ziwei-deep-comparison-v2/patterns-and-classics-audit.json';

const DEFAULT_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const SHA256_HEX_RE = /^[a-f0-9]{64}$/;
const STEMS_VI = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const SLOTS_VI = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
const MAJOR_CN_TO_ID = Object.freeze({
  '紫微': 'tu_vi', '天机': 'thien_co', '太阳': 'thai_duong', '武曲': 'vu_khuc',
  '天同': 'thien_dong', '廉贞': 'liem_trinh', '天府': 'thien_phu', '太阴': 'thai_am',
  '贪狼': 'tham_lang', '巨门': 'cu_mon', '天相': 'thien_tuong', '天梁': 'thien_luong',
  '七杀': 'that_sat', '破军': 'pha_quan',
});
const ALL_CN_TO_ID = Object.freeze({
  ...MAJOR_CN_TO_ID,
  '文昌': 'van_xuong', '文曲': 'van_khuc', '左辅': 'ta_phu', '右弼': 'huu_bat',
});
const MAJOR_ORDER_14 = [
  '紫微', '天机', '太阳', '武曲', '天同', '廉贞',
  '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军',
];
const BRIGHT_NUM_TO_QS = ['', '庙', '旺', '得', '利', '平', '不', '陷'];
const BRIGHT_NUM_TO_XD2 = ['', '庙', '旺', '平', '闲', '陷'];
const QS_TO_WQC = Object.freeze({
  '庙': '庙', '旺': '旺', '得': '得地', '利': '利益', '平': '平和', '不': '不得地', '陷': '落陷',
});
const B3_CLASS = Object.freeze({ M: '+', V: '+', 'Đ': '+', B: '0', H: '-' });
// Per B3 BRIGHTNESS_PROVENANCE.json polarityRule: 利 / 不得地 / 平 never create a hard conflict.
const QS_CLASS = Object.freeze({ '庙': '+', '旺': '+', '得': '+', '利': '0', '平': '0', '不': '0', '陷': '-' });
const EXACT_GRADE_MATCH = Object.freeze({ M: ['庙'], V: ['旺'], 'Đ': ['得'], B: ['平', '不'], H: ['陷'] });

const lf = (text) => text.replaceAll('\r\n', '\n');
const sha256Utf8 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const slug = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('Đ', 'D').replaceAll('đ', 'd').toLowerCase().trim().replace(/\s+/g, '_');
const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;

function loadJson(absPath) {
  return JSON.parse(readFileSync(absPath, 'utf8'));
}

export function loadB3LiveData(root = DEFAULT_ROOT) {
  return {
    root,
    tuviRulesSource: lf(readFileSync(join(root, 'backend/src/engine/tuviRules.mjs'), 'utf8')),
    starStatus: loadJson(join(root, 'backend/src/data/starStatus.json')),
    tuHoaMap: loadJson(join(root, 'backend/src/data/tuHoaMap.json')),
    bsArray: loadJson(join(root, 'backend/src/data/bsArray.json')),
    combinations: loadJson(join(root, 'backend/src/data/combinations.json')),
    wqcProfile: loadJson(join(root, 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json')),
    tuHoaProfiles: loadJson(join(root, 'backend/src/knowledge/tuHoa/profiles.v1.json')),
  };
}

/** Validate schemas, digests, and strict quarantine invariants on the committed research JSONs. */
export function validateQuarantineAndSchema(engineMatrix, patternsAudit) {
  if (engineMatrix?.schema !== 'b3.external-engine-deep-comparison/2') {
    throw new Error('Unexpected engine-comparison-matrix schema');
  }
  if (patternsAudit?.schema !== 'b3.external-patterns-classics-audit/2') {
    throw new Error('Unexpected patterns-and-classics-audit schema');
  }
  if (engineMatrix?.upstream?.commit !== UPSTREAM_COMMIT || patternsAudit?.upstream?.commit !== UPSTREAM_COMMIT) {
    throw new Error('Upstream commit mismatch');
  }
  for (const [label, doc] of [['engine-comparison-matrix', engineMatrix], ['patterns-and-classics-audit', patternsAudit]]) {
    if (doc?.sourceAuthentication !== 'UNRESOLVED' || doc?.rights !== 'UNRESOLVED') {
      throw new Error(`${label} sourceAuthentication and rights must stay UNRESOLVED`);
    }
    if (doc?.editorialRelease !== 'WITHHELD') {
      throw new Error(`${label} editorialRelease must stay WITHHELD`);
    }
  }
  const cv = engineMatrix?.upstream?.constraintsVerified;
  if (cv?.b3WriteZero !== true || cv?.upstreamCodeExecutedOrImported !== false || cv?.proseQuotedOrExtracted !== false) {
    throw new Error('Invalid constraintsVerified flags');
  }
  if (patternsAudit?.upstream?.sourceAuthentication !== 'UNRESOLVED' || patternsAudit?.upstream?.rights !== 'UNRESOLVED') {
    throw new Error('Classics provenance flags must stay UNRESOLVED');
  }
  if (patternsAudit?.classicsScreening?.eligibility !== 'RESEARCH_SCREENING_ONLY_NOT_SOURCE_READY') {
    throw new Error('Classics eligibility must stay RESEARCH_SCREENING_ONLY_NOT_SOURCE_READY');
  }
  const lfHashes = engineMatrix?.upstream?.upstreamFilesLfSha256;
  if (!lfHashes || Object.keys(lfHashes).length !== 54 || Object.values(lfHashes).some((h) => !SHA256_HEX_RE.test(h))) {
    throw new Error('Expected 54 valid LF SHA-256 hashes in engine-comparison-matrix');
  }
  const datasets = engineMatrix?.v4DatasetVerification?.datasetsVerified ?? {};
  if (Object.keys(datasets).length !== 3 || Object.values(datasets).some((d) => !SHA256_HEX_RE.test(d.rawSha256))) {
    throw new Error('Expected 3 valid raw zst SHA-256 hashes');
  }
  const tbl = patternsAudit?.licenseAndQuarantineLedger?.boundaryTable ?? [];
  for (const row of tbl) {
    if ((row.path.startsWith('lib/nihai/') || row.path.startsWith('docs/tianji-ziwei/')) && !String(row.quarantineBoundary).startsWith('EXCLUDED_')) {
      throw new Error(`Quarantine boundary violation for ${row.path}`);
    }
  }
  for (const entry of patternsAudit?.classicsScreening?.entries ?? []) {
    if ('text' in entry || 'safeVerificationMarker' in entry) {
      throw new Error(`Classics entry ${entry.id} must not embed passage prose`);
    }
  }
  if ('interpretations' in engineMatrix || 'niHaixia' in engineMatrix) {
    throw new Error('Quarantined prose key detected in engine matrix');
  }
  return true;
}

/** Independently verify B3 engine placement tables, config wiring, and domain disagreements offline. */
export function verifyLiveB3EngineInvariants(engineMatrix, b3Data) {
  const b3Switches = engineMatrix.schoolConfigsAndTables.b3ConfigSwitches;
  const actualSchoolKeys = Object.keys(DEFAULT_SCHOOL).filter((k) => k !== 'id' && k !== 'label');
  if (JSON.stringify(actualSchoolKeys) !== JSON.stringify(b3Switches.keys)) {
    throw new Error('DEFAULT_SCHOOL keys diverge from engine-comparison-matrix');
  }
  const calcMatch = /export function calculateTuVi\([\s\S]*?\n\}/.exec(b3Data.tuviRulesSource)?.[0];
  if (!calcMatch) throw new Error('Could not locate calculateTuVi in tuviRules.mjs');
  for (const key of b3Switches.effectivelyWiredInCalculateTuVi) {
    if (!calcMatch.includes(`school.${key}`)) throw new Error(`Expected wired key school.${key} in calculateTuVi`);
  }
  for (const key of b3Switches.documentaryOnlyKeys) {
    if (calcMatch.includes(`school.${key}`)) throw new Error(`Documentary key school.${key} unexpectedly used in calculateTuVi`);
  }

  // Day 15 leap-month boundary: B3 uses lunarDay < 15 (day 15 shifts to next month), upstream split uses > 15.
  if (resolveAnSaoMonth(6, 14, true) !== 6 || resolveAnSaoMonth(6, 15, true) !== 7) {
    throw new Error('Unexpected resolveAnSaoMonth leap-month boundary');
  }

  // Bác Sĩ ends at Quan Phủ; Lưu Hà T1 vs legacy matches 7/10; Chủ Thân Ngọ = Linh Tinh; Thiên Trù Quý = 11.
  if (b3Data.bsArray.length !== 12 || b3Data.bsArray[11] !== 'Quan Phủ') {
    throw new Error('bsArray last star mismatch');
  }
  const t1Lh = LUU_HA_TABLES['t1-tan-bien-8-31'];
  const legLh = LUU_HA_TABLES['b3-legacy-initial'];
  const lhDiffs = t1Lh.map((v, i) => (v === legLh[i] ? -1 : i)).filter((i) => i >= 0);
  if (JSON.stringify(lhDiffs) !== JSON.stringify([3, 6, 7])) {
    throw new Error('LUU_HA_TABLES internal diff indices mismatch');
  }

  const ngoChart = calculateTuVi(6, 7, 1, 1, 1, 1, false);
  if (ngoChart.chuThan !== 'Linh Tinh') throw new Error('Expected B3 Chủ Thân Ngọ = Linh Tinh');
  const quyChart = calculateTuVi(9, 1, 1, 1, 1, 1, false);
  if (!quyChart.boxes[11].goodStars.some((s) => s.startsWith('Thiên Trù'))) {
    throw new Error('Expected B3 Thiên Trù Quý at Tuất (11)');
  }

  // Verify 150 (cucId, day) major star states and dual-major ring interleaving swap.
  // 1960-01-01 pairs with stems/months giving all 5 bureaus (cucId 2,3,4,5,6):
  // can=0,menh=1->Thủy(2); can=0,menh=3->Hỏa(6); can=0,menh=5->Mộc(3); can=1,menh=3->Thổ(5); can=0,menh=9->Kim(4)
  const cucGenerators = [
    { cuc: 2, can: 1, month: 7, hour: 1 },
    { cuc: 3, can: 0, month: 3, hour: 1 },
    { cuc: 4, can: 0, month: 7, hour: 1 },
    { cuc: 5, can: 1, month: 1, hour: 1 },
    { cuc: 6, can: 0, month: 1, hour: 1 },
  ];
  let statesChecked = 0;
  let majorCellsChecked = 0;
  let foundPhuBeforeTuviSwap = false;
  for (const gen of cucGenerators) {
    for (let day = 1; day <= 30; day++) {
      const ch = calculateTuVi(gen.can, 1, day, gen.month, gen.hour, 1, false);
      if (ch.boxes[ch.menh].daiHan !== gen.cuc) throw new Error(`Expected cuc ${gen.cuc}, got ${ch.boxes[ch.menh].daiHan}`);
      const majors = Object.values(ch.boxes).flatMap((b) => b.majorStars);
      if (majors.length !== 14) throw new Error('Expected 14 major stars');
      statesChecked++;
      majorCellsChecked += majors.length;
      const menhMajors = ch.boxes[ch.menh].majorStars.map((s) => s.split(' (')[0]);
      if (menhMajors.length === 2 && ['Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'].includes(menhMajors[0])) {
        foundPhuBeforeTuviSwap = true;
      }
    }
  }
  if (statesChecked !== 150 || majorCellsChecked !== 2100 || !foundPhuBeforeTuviSwap) {
    throw new Error('Failed 150-state major star or dual-star ordering invariant');
  }

  // Verify Hỏa/Linh 288-state parity (168/288) against upstream always-forward rule.
  const hoaStarts = { 3: 2, 7: 2, 11: 2, 9: 3, 1: 3, 5: 3, 6: 4, 10: 4, 2: 4, 12: 10, 4: 10, 8: 10 };
  const linhStarts = { 3: 4, 7: 4, 11: 4, 9: 11, 1: 11, 5: 11, 6: 11, 10: 11, 2: 11, 12: 11, 4: 11, 8: 11 };
  let hoaMatch = 0;
  let linhMatch = 0;
  for (let chi = 1; chi <= 12; chi++) {
    for (let h = 1; h <= 12; h++) {
      for (const isThuan of [true, false]) {
        const can = isThuan ? 0 : 1; // gender=1: Dương(0)=>thuan, Âm(1)=>nghich
        const ch = calculateTuVi(can, chi, 1, 1, h, 1, false);
        const posOf = (name) => Number(Object.entries(ch.boxes).find(([, b]) => b.badStars.some((s) => s.startsWith(name)))[0]);
        if (posOf('Hỏa Tinh') === fix12(hoaStarts[chi] + h - 1)) hoaMatch++;
        if (posOf('Linh Tinh') === fix12(linhStarts[chi] + h - 1)) linhMatch++;
      }
    }
  }
  if (hoaMatch !== 168 || linhMatch !== 168) {
    throw new Error(`Expected Hỏa/Linh 168/288, got ${hoaMatch}/${linhMatch}`);
  }

  // Verify Ân Quang (360/360) and Thiên Quý (60/360) across 12 hours x 30 days.
  let anQuangMatch = 0;
  let thienQuyMatch = 0;
  for (let h = 1; h <= 12; h++) {
    const vanXuong = fix12(11 - h + 1);
    const vanKhuc = fix12(5 + h - 1);
    for (let day = 1; day <= 30; day++) {
      const ch = calculateTuVi(0, 1, day, 1, h, 1, false);
      const posGood = (name) => Number(Object.entries(ch.boxes).find(([, b]) => b.goodStars.some((s) => s.startsWith(name)))[0]);
      if (posGood('Ân Quang') === fix12(vanXuong + day - 2)) anQuangMatch++;
      if (posGood('Thiên Quý') === fix12(vanKhuc + day - 2)) thienQuyMatch++;
    }
  }
  if (anQuangMatch !== 360 || thienQuyMatch !== 60) {
    throw new Error(`Expected Ân Quang 360 & Thiên Quý 60, got ${anQuangMatch}/${thienQuyMatch}`);
  }
  return { statesChecked, majorCellsChecked, hoaMatch, linhMatch, anQuangMatch, thienQuyMatch };
}

/** Verify B3 Tứ Hóa profiles, SHB variants, starStatus brightness rows, and dataset partition sums offline. */
export function verifyLiveB3TuHoaAndBrightness(engineMatrix, b3Data) {
  const { tuHoaMap, tuHoaProfiles, starStatus, wqcProfile } = b3Data;
  const rtRows = tuHoaProfiles.profiles.find((p) => p.profileId === 'RUNTIME_ENGINE')?.rows;
  if (!rtRows) throw new Error('RUNTIME_ENGINE missing in profiles.v1.json');
  for (let i = 0; i < 10; i++) {
    const a = rtRows[STEMS_VI[i]];
    const b = tuHoaMap[String(i)].map(slug);
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`tuHoaMap mismatch at stem ${i}`);
  }

  const shbByKey = new Map(engineMatrix.schoolConfigsAndTables.upstreamShbVariants.map((v) => [v.key, v]));
  if (shbByKey.size !== 16) throw new Error('Expected 16 upstreamShbVariants');
  for (const cw of engineMatrix.schoolConfigsAndTables.b3ToShbVariantCrosswalk) {
    const prof = tuHoaProfiles.profiles.find((p) => p.profileId === cw.b3ProfileId);
    if (!prof) throw new Error(`Missing B3 Tứ Hóa profile ${cw.b3ProfileId}`);
    for (const [stemAscii, entry] of Object.entries(cw)) {
      if (stemAscii === 'b3ProfileId') continue;
      const viStem = stemAscii === 'Canh' ? 'Canh' : stemAscii === 'Nham' ? 'Nhâm' : 'Tân';
      const b3Ids = prof.rows[viStem];
      if (entry.matchingUpstreamKey) {
        const up = shbByKey.get(entry.matchingUpstreamKey);
        if (!up || JSON.stringify(up.starIds) !== JSON.stringify(b3Ids)) {
          throw new Error(`Crosswalk mismatch for ${cw.b3ProfileId} ${stemAscii}`);
        }
      } else if (cw.b3ProfileId === 't1-tan-bien-8-23' && stemAscii === 'Tan') {
        if ([...shbByKey.values()].some((v) => v.stemScope === 'Tân' && JSON.stringify(v.starIds) === JSON.stringify(b3Ids))) {
          throw new Error('Unexpected SHB match for t1-tan-bien-8-23 Tân');
        }
      }
    }
  }

  const ssKeys = Object.keys(starStatus);
  const ssb = engineMatrix.brightnessAudit.supportingStarsBrightness;
  const expectedKeys = ssb.b3StarStatusNamedStars;
  if (ssKeys.length !== 22 || JSON.stringify(ssKeys) !== JSON.stringify(expectedKeys)) {
    throw new Error('starStatus.json rows mismatch');
  }
  if (ssb.upstreamNamedGradedStarsPerTable?.QS !== 58 || ssb.upstreamNonZeroArrayRowsPerTable?.QS !== 59
    || ssb.upstreamNonZeroArrayRowsPerTable?.unmappedRowIndex !== 49 || ssb.upstreamNonZeroArrayRowsPerTable?.duplicatesRowIndex !== 82) {
    throw new Error('Unexpected upstream supporting brightness row metadata');
  }
  const wqcStars = Object.keys(wqcProfile.cells);
  if (wqcStars.length !== 14 || wqcStars.some((s) => Object.keys(wqcProfile.cells[s]).length !== 12)) {
    throw new Error('wqc-qing-ws2.v1.json must have 14x12 cells');
  }
  if (wqcProfile.cells.thien_luong['6'].rawLabel !== '落陷') {
    throw new Error('Expected WQC Thiên Lương Tị = 落陷');
  }

  const ds = engineMatrix.v4DatasetVerification;
  const yearSum = Object.values(ds.datasetsVerified).reduce((s, d) => s + d.charts, 0);
  const card = ds.menhStarCardinalityCounts;
  const cardSum = card.emptyMenhRows + card.singleStarMenhRows + card.dualStarMenhRows;
  const reasons = ds.fullChartMetadataB3VsUpstreamUtc8Split.mismatchReasons;
  const exactSum = ds.engineComparisons.b3Cast_exactFirstStar_vs_datasetMs.matched
    + reasons.calendarUtc7vsUtc8 + reasons.leapDay15 + reasons.twoStarOrder;
  const utc8Swaps = ds.totalRecordsAnalyzed - ds.engineComparisons.upstreamUtc8Split_loopOrder_vs_datasetMs.matched;
  const b3InSetSwaps = ds.engineComparisons.b3Cast_starInMenhSet_vs_datasetMs.matched - ds.engineComparisons.b3Cast_exactFirstStar_vs_datasetMs.matched;
  const diffMeta = engineMatrix.majorStarPlacement.structuralEmissionOrderDifference;
  if (utc8Swaps !== 2950 || b3InSetSwaps !== 2814 || diffMeta.utc8SplitDualStarSwaps !== 2950 || diffMeta.b3InSetDualStarSwaps !== 2814) {
    throw new Error('Dual-star swap counts mismatch between UTC+8 split (2950) and B3 inSet (2814)');
  }
  const leap = ds.leapMonthBreakdown;
  const leapSum = leap.day1_14.rows + leap.day15.rows + leap.day16_30.rows;
  if (yearSum !== ds.totalRecordsAnalyzed || cardSum !== ds.totalRecordsAnalyzed || exactSum !== ds.totalRecordsAnalyzed || leapSum !== 2088) {
    throw new Error('Dataset partition arithmetic mismatch');
  }
  if (JSON.stringify(SLOTS_VI) !== JSON.stringify(tuHoaProfiles.slots)) {
    throw new Error('Unexpected B3 Tứ Hóa slot order');
  }
  return { shbVariants: shbByKey.size, starStatusRows: ssKeys.length, datasetTotal: yearSum };
}

/** Verify 91-rule pattern audit, 63-combo/46-V3 B3 crosswalk, 75-entry classics screen, and 51-entry ledger. */
export function verifyLiveB3FormationsCrosswalk(patternsAudit, b3Data) {
  const { combinations } = b3Data;
  if (combinations.length !== 63) throw new Error(`Expected 63 combinations, got ${combinations.length}`);
  if (FORMATION_DEFINITIONS_V1.length !== 7 || FORMATION_DEFINITIONS_CATALOG_V1.length !== 9 || FORMATION_DEFINITIONS_CATALOG_V2.length !== 30 || TRUSTED_FORMATION_DEFINITIONS.length !== 46) {
    throw new Error('Unexpected V3 formation definition counts');
  }
  const cw = patternsAudit.patternsAudit.b3InventoryCrosswalk;
  if (cw.length !== 63) throw new Error(`Expected 63 crosswalk rows, got ${cw.length}`);
  for (let i = 0; i < 63; i++) {
    const id = `combo_${String(i + 1).padStart(2, '0')}`;
    const row = cw.find((r) => r.comboId === id);
    if (!row || row.type !== combinations[i].type) throw new Error(`Crosswalk mismatch at ${id}`);
    const liveIds = TRUSTED_FORMATION_DEFINITIONS.filter((d) => d.formationId === id).map((d) => d.definitionId).sort();
    const docIds = row.v3Definitions.map((d) => d.id).sort();
    if (JSON.stringify(liveIds) !== JSON.stringify(docIds)) {
      throw new Error(`V3 definitions mismatch at ${id}`);
    }
  }

  const rules = patternsAudit.patternsAudit.rules;
  if (rules.length !== 91 || new Set(rules.map((r) => r.ruleId)).size !== 91) {
    throw new Error('Expected 91 distinct pattern rules');
  }
  const statusCounts = {};
  for (const r of rules) statusCounts[r.auditStatus] = (statusCounts[r.auditStatus] || 0) + 1;
  if (JSON.stringify(statusCounts) !== JSON.stringify(patternsAudit.summary.patternAuditStatusCounts)) {
    throw new Error('Pattern audit status counts mismatch');
  }

  const classics = patternsAudit.classicsScreening.entries;
  if (classics.length !== 75 || new Set(classics.map((e) => e.id)).size !== 75) {
    throw new Error('Expected 75 distinct classics screening entries');
  }
  const findingCounts = {};
  for (const e of classics) findingCounts[e.findingKind] = (findingCounts[e.findingKind] || 0) + 1;
  if (JSON.stringify(findingCounts) !== JSON.stringify(patternsAudit.summary.classicsFindingKindCounts)) {
    throw new Error('Classics findingKind counts mismatch');
  }

  const boundary = patternsAudit.licenseAndQuarantineLedger.boundaryTable;
  const libCount = boundary.filter((r) => r.path.startsWith('lib/')).length;
  if (boundary.length !== 51 || libCount !== 37) {
    throw new Error(`Expected 51 boundary rows (37 lib/), got ${boundary.length} (${libCount} lib/)`);
  }
  return { rules: rules.length, crosswalk: cw.length, v3Definitions: TRUSTED_FORMATION_DEFINITIONS.length, classics: classics.length, libFiles: libCount };
}

/** Static text parser for upstream `SI_HUA_TABLE` in `lib/ziwei/constants.ts`. */
export function parseUpstreamConstantsSiHua(text) {
  const block = /export const SI_HUA_TABLE\s*:[^=]+\=\s*\{([\s\S]*?)\n\};/.exec(lf(text))?.[1];
  if (!block) throw new Error('SI_HUA_TABLE not found');
  const rows = [];
  for (const line of block.split('\n')) {
    if (!line.trim()) continue;
    const m = /^\s*(\d):\s*\[([^\]]+)\],\s*(?:\/\/.*)?$/.exec(line);
    if (!m || Number(m[1]) !== rows.length) throw new Error('Unexpected SI_HUA_TABLE row');
    const names = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    if (names.length !== 4 || names.some((n) => !ALL_CN_TO_ID[n])) throw new Error('Malformed SI_HUA_TABLE names');
    rows.push(names.map((n) => ALL_CN_TO_ID[n]));
  }
  if (rows.length !== 10) throw new Error('Expected 10 SI_HUA_TABLE stems');
  return rows;
}

/** Static text parser for `SHB_ARR_*`, `SB_QS`, and `SB_XD2` inside `lib/ziwei/school-tables.generated.ts`. */
export function parseUpstreamSchoolTables(text) {
  const content = lf(text);
  const shb = new Map();
  for (const m of content.matchAll(/^\s*(SHB_ARR_[A-Z0-9]+):\s*\[0,\s*([0-9,\s]+)\],/gm)) {
    const ids = m[2].split(',').map((n) => Number(n.trim()));
    if (ids.length !== 4 || ids.some((n) => !Number.isInteger(n))) throw new Error(`Malformed ${m[1]}`);
    shb.set(m[1], ids);
  }
  const parseSb = (name) => {
    const m = new RegExp(`^\\s*${name}:\\s*(\\[\\[.+\\]\\]),`, 'm').exec(content);
    if (!m) throw new Error(`${name} not found`);
    const matrix = JSON.parse(m[1]);
    if (!Array.isArray(matrix) || matrix.length < 15) throw new Error(`Invalid ${name} matrix`);
    return matrix.slice(1, 15).map((row) => row.slice(1, 13));
  };
  return { shb, sbQs: parseSb('SB_QS'), sbXd2: parseSb('SB_XD2') };
}

/** Static text validator for `id: '<id>',` at `idLine` in `lib/classics/data/*.ts`. */
export function verifyClassicsEntryLines(entries, readFileFn) {
  const cache = new Map();
  for (const entry of entries) {
    if (!/^lib\/classics\/data\/[a-z]+\.ts$/.test(entry.file)) throw new Error(`Unsafe classics path: ${entry.file}`);
    if (!cache.has(entry.file)) cache.set(entry.file, lf(readFileFn(entry.file)));
    const text = cache.get(entry.file);
    if (sha256Utf8(text) !== entry.lfSha256) throw new Error(`Classics hash mismatch: ${entry.file}`);
    if (text.split('\n')[entry.idLine - 1]?.trim() !== `id: '${entry.id}',`) {
      throw new Error(`Classics idLine mismatch for ${entry.id} at ${entry.file}:${entry.idLine}`);
    }
  }
  return entries.length;
}

/** Statically verify pinned upstream checkout without importing or executing any upstream code. */
export function verifyUpstreamCheckout(upstreamDir, engineMatrix, patternsAudit, b3Data) {
  const dir = resolve(upstreamDir);
  const head = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (head !== UPSTREAM_COMMIT) throw new Error(`Wrong upstream commit: ${head}`);

  const releaseManifests = new Set(engineMatrix.upstream.releaseAssetManifestFiles);
  let repoHashChecks = 0;
  for (const [rel, expected] of Object.entries(engineMatrix.upstream.upstreamFilesLfSha256)) {
    if (releaseManifests.has(rel)) continue;
    const actual = sha256Utf8(lf(readFileSync(join(dir, rel), 'utf8')));
    if (actual !== expected) throw new Error(`Upstream LF SHA-256 mismatch: ${rel}`);
    repoHashChecks++;
  }
  for (const row of patternsAudit.licenseAndQuarantineLedger.boundaryTable) {
    if (!row.lfSha256) continue;
    const actual = sha256Utf8(lf(readFileSync(join(dir, row.path), 'utf8')));
    if (actual !== row.lfSha256) throw new Error(`Boundary ledger LF SHA-256 mismatch: ${row.path}`);
    repoHashChecks++;
  }

  const siHuaRows = parseUpstreamConstantsSiHua(readFileSync(join(dir, 'lib/ziwei/constants.ts'), 'utf8'));
  for (let i = 0; i < 10; i++) {
    const b3Row = b3Data.tuHoaMap[String(i)].map(slug);
    if (JSON.stringify(siHuaRows[i]) !== JSON.stringify(b3Row)) throw new Error(`SI_HUA_TABLE vs B3 mismatch at ${i}`);
  }

  const tablesTxt = readFileSync(join(dir, 'lib/ziwei/school-tables.generated.ts'), 'utf8');
  const tables = parseUpstreamSchoolTables(tablesTxt);
  if (tables.shb.size !== 16) throw new Error(`Expected 16 SHB_ARR_* rows, found ${tables.shb.size}`);
  for (const sbName of ['SB_QS', 'SB_XD1', 'SB_ZZ', 'SB_XD2']) {
    const rawMatrix = JSON.parse(new RegExp(`^\\s*${sbName}:\\s*(\\[\\[.+\\]\\]),`, 'm').exec(lf(tablesTxt))[1]);
    const nonZero = rawMatrix.filter((row) => row.some((x) => x !== 0)).length;
    if (nonZero !== 59 || JSON.stringify(rawMatrix[49]) !== JSON.stringify(rawMatrix[82])) {
      throw new Error(`Expected 59 non-zero rows with row 49 == row 82 in ${sbName}`);
    }
  }
  const hemingLines = lf(readFileSync(join(dir, 'lib/ziwei/heming-knowledge.ts'), 'utf8')).split('\n');
  const niQuoteIface = hemingLines.filter((l) => /^\s*ni_quote\?:\s*string/.test(l)).length;
  const niQuoteVals = hemingLines.filter((l) => /^\s*ni_quote:\s*/.test(l)).length;
  if (niQuoteIface !== 1 || niQuoteVals !== 9) {
    throw new Error(`Expected 1 interface + 9 populated ni_quote fields in heming-knowledge.ts, got ${niQuoteIface}+${niQuoteVals}`);
  }

  let qsXd2Match = 0;
  let qsWqcMatch = 0;
  let b3Exact = 0;
  let b3Hard = 0;
  let b3Neutral = 0;
  const starStatusById = Object.fromEntries(Object.entries(b3Data.starStatus).slice(0, 14).map(([k, v]) => [slug(k), v]));
  for (let s = 0; s < 14; s++) {
    const starId = MAJOR_CN_TO_ID[MAJOR_ORDER_14[s]];
    for (let b = 0; b < 12; b++) {
      const qsLbl = BRIGHT_NUM_TO_QS[tables.sbQs[s][b]];
      const xd2Lbl = BRIGHT_NUM_TO_XD2[tables.sbXd2[s][b]];
      if (qsLbl === xd2Lbl) qsXd2Match++;
      if (QS_TO_WQC[qsLbl] === b3Data.wqcProfile.cells[starId][String(b + 1)].rawLabel) qsWqcMatch++;
      const b3Grade = starStatusById[starId][String(b + 1)];
      const c1 = B3_CLASS[b3Grade];
      const c2 = QS_CLASS[qsLbl];
      if (EXACT_GRADE_MATCH[b3Grade].includes(qsLbl)) b3Exact++;
      else if ((c1 === '+' && c2 === '-') || (c1 === '-' && c2 === '+')) b3Hard++;
      else b3Neutral++;
    }
  }
  if (qsXd2Match !== 102 || qsWqcMatch !== 167 || b3Exact !== 54 || b3Hard !== 17 || b3Neutral !== 97) {
    throw new Error(`Brightness matrix mismatch: qsXd2=${qsXd2Match}, qsWqc=${qsWqcMatch}, b3=${b3Exact}/${b3Hard}/${b3Neutral}`);
  }

  const schoolConfigSrc = lf(readFileSync(join(dir, 'lib/ziwei/school-config.ts'), 'utf8'));
  const iface = /export interface SchoolConfig \{([\s\S]*?)\}/.exec(schoolConfigSrc)?.[1] ?? '';
  const upKeys = [...iface.matchAll(/^\s*([a-zA-Z0-9_]+):/gm)].map((m) => m[1]);
  if (JSON.stringify(upKeys) !== JSON.stringify(engineMatrix.schoolConfigsAndTables.upstreamConfigSwitches.keys)) {
    throw new Error('Upstream SchoolConfig keys mismatch');
  }
  const algoSrc = lf(readFileSync(join(dir, 'lib/ziwei/algorithm.ts'), 'utf8'));
  if (!algoSrc.includes("let currentBrightSchool: BrightnessSchool = 'QS';")) {
    throw new Error('Expected upstream OSS brightness default = QS');
  }

  const classicsChecked = verifyClassicsEntryLines(
    patternsAudit.classicsScreening.entries,
    (rel) => readFileSync(join(dir, rel), 'utf8'),
  );
  return { head, repoHashChecks, siHuaMatched: 40, qsXd2Match, qsWqcMatch, b3Split: [b3Exact, b3Hard, b3Neutral], classicsChecked };
}

/** Verify one pinned `v4.0-13d` `.jsonl.zst` asset hash and structural metadata without retaining `t` prose. */
export async function verifyZstAsset(zstPath, engineMatrix) {
  const abs = resolve(zstPath);
  const actualSha = createHash('sha256').update(readFileSync(abs)).digest('hex');
  const matchEntry = Object.entries(engineMatrix.v4DatasetVerification.datasetsVerified)
    .find(([, info]) => info.rawSha256 === actualSha);
  if (!matchEntry) throw new Error(`Release asset hash mismatch before decompression: ${abs}`);
  const [assetName, expectedMeta] = matchEntry;
  const yearKey = assetName.replace('year-', '').replace('.jsonl.zst', '');
  const expectedYear = engineMatrix.v4DatasetVerification.perYearSummary[yearKey];
  if (!expectedYear) throw new Error(`Missing perYearSummary for ${yearKey}`);

  const stream = createReadStream(abs).pipe(createZstdDecompress());
  const rl = createInterface({ input: stream });
  let rows = 0;
  let cIsObj = 0;
  let exactFirst = 0;
  let inSet = 0;
  try {
    for await (const line of rl) {
      const rec = JSON.parse(line);
      rows++;
      if (!rec || typeof rec !== 'object' || !rec.c || typeof rec.c !== 'object' || Array.isArray(rec.c)) {
        throw new Error(`Invalid record structure at line ${rows}`);
      }
      cIsObj++;
      const ld = convertB3({ day: rec.d, month: rec.m, year: rec.y }).lunar;
      const chart = normalizeChart({
        tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(rec.h * 2), rec.g === 'male' ? 1 : -1, ld.isLeapMonth),
        lunarInfo: ld,
        input: { name: '', day: rec.d, month: rec.m, year: rec.y, hour: rec.h * 2, gender: rec.g === 'male' ? 1 : -1 },
      });
      const menh = chart.palaces.find((p) => p.functionId === 'menh');
      const majors = menh.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
      const b3First = majors[0] ?? null;
      const upFirst = rec.ms === null ? null : MAJOR_CN_TO_ID[rec.ms];
      if (upFirst === undefined) throw new Error(`Unknown upstream ms star at line ${rows}`);
      if (b3First === upFirst) exactFirst++;
      if ((upFirst === null && majors.length === 0) || (upFirst !== null && majors.includes(upFirst))) inSet++;
    }
  } finally {
    rl.close();
    stream.destroy();
  }
  if (rows !== expectedMeta.charts || cIsObj !== rows || exactFirst !== expectedYear.b3VsDs_exactFirst || inSet !== expectedYear.b3VsDs_inSet) {
    throw new Error(`Dataset metrics mismatch for ${assetName}: rows=${rows}, exactFirst=${exactFirst}, inSet=${inSet}`);
  }
  return { assetName, rawSha256: actualSha, rows, cIsObjectCount: cIsObj, b3ExactFirst: exactFirst, b3InSet: inSet };
}

/** Run full verification in clean-checkout mode plus optional `--upstream` / `--zst` targets. */
export async function runDeepVerification({ root = DEFAULT_ROOT, upstreamDir = null, zstPath = null } = {}) {
  const engineMatrix = loadJson(join(root, ENGINE_MATRIX_REL));
  const patternsAudit = loadJson(join(root, PATTERNS_AUDIT_REL));
  const b3Data = loadB3LiveData(root);

  validateQuarantineAndSchema(engineMatrix, patternsAudit);
  const engineCheck = verifyLiveB3EngineInvariants(engineMatrix, b3Data);
  const tablesCheck = verifyLiveB3TuHoaAndBrightness(engineMatrix, b3Data);
  const formationsCheck = verifyLiveB3FormationsCrosswalk(patternsAudit, b3Data);
  const upstreamCheck = upstreamDir ? verifyUpstreamCheckout(upstreamDir, engineMatrix, patternsAudit, b3Data) : null;
  const zstCheck = zstPath ? await verifyZstAsset(zstPath, engineMatrix) : null;

  return {
    mode: upstreamDir || zstPath ? 'deep-with-external-inputs' : 'offline-clean-checkout',
    upstreamCommit: UPSTREAM_COMMIT,
    engineCheck,
    tablesCheck,
    formationsCheck,
    upstreamCheck,
    zstCheck,
  };
}

function parseCliArgs(argv) {
  let upstreamDir = null;
  let zstPath = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--upstream' && argv[i + 1]) { upstreamDir = argv[++i]; continue; }
    if (argv[i] === '--zst' && argv[i + 1]) { zstPath = argv[++i]; continue; }
    throw new Error('Usage: node scripts/research/compare-external-engine-deep.mjs [--upstream <dir>] [--zst <file>]');
  }
  return { upstreamDir, zstPath };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    const report = await runDeepVerification(opts);
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
