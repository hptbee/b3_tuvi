#!/usr/bin/env node
/**
 * Deterministic generator for Wave 19 Workstreams D1 & D2:
 *   - D1: Canonical, mutually exclusive 948-cell supporting-star coverage classification
 *         reconciling census-wave14 (473 vs 475), ledger241 (241), Wave 18 (290 vs 12 vs 646),
 *         v3-release.v1.json (33 released supporting cells), and part150 (948-cell partition).
 *   - D2: Primary-text audit of all 43 Wave 18 W3_SOURCE_LIMITED cells against 26 classical
 *         primary text files on disk (honest, fail-closed, zero invented source text).
 *
 * Output directory:
 *   docs/engineering/release-preparation/supporting-wave19-canonical-948-census/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../backend/src/knowledge/stars/starContent.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..');
export const OUT_DIR = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census',
);
export const OUT_JSON_PATH = path.join(OUT_DIR, 'supporting-948-canonical-classification.v1.json');
export const OUT_README_PATH = path.join(OUT_DIR, 'README.md');

export const INPUT_PATHS = [
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
  'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json',
  'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
  'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
  'docs/knowledge/research/phutinh-sources-wave3/cells.generated.json',
  'docs/engineering/supporting-campaign/palace-source-index/census.generated.json',
];

export const AUDITED_CLASSICAL_TEXT_FILES = [
  'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-dieu.txt',
  'docs/engineering/release-preparation/supporting-five-foundation/evidence/qing-hinh.txt',
  'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-10/qa-duong-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-cu_mon-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-liem_trinh-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-11/qa-vu_khuc-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-12/qa-that_sat-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt',
  'docs/knowledge/research/knowledge-first-batch-9/qa-ziwei-excerpt.txt',
  'docs/knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
  'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
  'docs/knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt',
  'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt',
  'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
  'docs/knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt',
  'docs/knowledge/research/supporting-wave13-classical-excerpts/ws-toan-thu-wave13-excerpts.txt',
];

export const CANONICAL_CATEGORIES = [
  'RELEASED',
  'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE',
  'AUTHORED_CANDIDATE_BLOCKED_OR_GATED',
  'SOURCE_READY_CANDIDATE',
  'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE',
  'BARRED_TAN_BIEN_OD_SRC_TB_01',
  'BARRED_KV_POINT2_OD_SUP_KV_01',
  'QUARANTINED',
  'MATHEMATICALLY_UNREACHABLE',
  'NO_SOURCE',
];

const DISPROVED_NEAR_MISS_SPECS = [
  {
    id: 'NM-01',
    cells: ['thien_khong:tai_bach'],
    filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
    startLine: 642,
    endLine: 642,
    rejectionCategory: 'WRONG_STAR_IDENTITY_DIA_KHONG_VS_THIEN_KHONG',
    rejectionReason:
      'In Toan Thu Juan 2 Tai Bach (L642), the token 天空 in 如耗劫天空常在官府中破財 denotes hour-based Dia Khong (dia_khong), not year-based Thien Khong (thien_khong).',
  },
  {
    id: 'NM-02',
    cells: ['quan_phu_f9:tat_ach', 'thai_tue:tat_ach'],
    filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
    startLine: 503,
    endLine: 504,
    rejectionCategory: 'TEMPORAL_LIMIT_VERSE_NOT_NATAL_PALACE',
    rejectionReason:
      'L503-L504 is the 地劫入限吉兇訣 (decadal/annual limit verse: 劫星二限若相逢...太歲殺臨多疾厄，官符星遇有官符), not a natal Tat Ach palace reading.',
  },
  {
    id: 'NM-03',
    cells: ['thien_ma:tat_ach'],
    filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
    startLine: 85,
    endLine: 90,
    rejectionCategory: 'ADJACENT_PALACE_SECTION_PHU_THE',
    rejectionReason:
      'L87 天馬四生妻宮富貴還當封贈 belongs to the ### 妻妾 (phu_the) section (already covered in the 241-cell ledger); it only sits 3 lines above ### 疾厄 (L90).',
  },
  {
    id: 'NM-04',
    cells: ['thien_ma:thien_di'],
    filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    startLine: 298,
    endLine: 299,
    rejectionCategory: 'UNPALACED_APHORISM_ADJACENT_TO_OTHER_LINE',
    rejectionReason:
      'L298 天梁天馬為人飄蕩風流 is an unpalaced co-occurrence aphorism; 遷移 appears only on the separate L299 line for Thien Luong (天梁加吉坐遷移).',
  },
  {
    id: 'NM-05',
    cells: ['kiep_sat:tai_bach', 'kiep_sat:thien_di'],
    filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    startLine: 380,
    endLine: 380,
    rejectionCategory: 'NO_FUNCTIONAL_PALACE_SPECIFIED',
    rejectionReason:
      'L380 武曲劫殺會擎羊因財持刀 states a general Wuqu + Jiesha + Qingyang aphorism without specifying Tai Bach or Thien Di palace occupancy.',
  },
  {
    id: 'NM-06',
    cells: ['hoa_cai:menh'],
    filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
    startLine: 55,
    endLine: 55,
    rejectionCategory: 'FORMATION_NAME_NOT_HOA_CAI_STAR',
    rejectionReason:
      'L55 两重華蓋〔謂祿存化祿坐命遇空刼是也〕 defines a formation name (Loc Ton + Hoa Loc + Khong Kiep at Menh), not the star hoa_cai; t1-section-3.44.txt L7 remains Tan Bien (OD-SRC-TB-01) with unresolved token Tan.',
  },
  {
    id: 'NM-07',
    cells: [
      'bac_si:tat_ach',
      'benh_phu:tat_ach',
      'phuc_binh:no_boc',
      'phuc_binh:tai_bach',
      'thanh_long:tat_ach',
      'tuong_quan:no_boc',
    ],
    filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
    startLine: 154,
    endLine: 159,
    rejectionCategory: 'GENERAL_STAR_GLOSS_NOT_CONTEXTUAL_PALACE',
    rejectionReason:
      'w1_juan3_K.txt L154-L159 (and ws2-1963110.txt L39) list general single-star Bac Si 12-star attributes without any functional palace context.',
  },
  {
    id: 'NM-08',
    cells: ['thanh_long:dien_trach'],
    filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
    startLine: 101,
    endLine: 101,
    rejectionCategory: 'PEDIATRIC_XIAOER_PHYSIOGNOMY_NOT_DIEN_TRACH',
    rejectionReason:
      'L101 小兒...青龍將軍腮小頭圓 is a pediatric physiognomy passage (Xiaoer, quarantined in Wave 13), not a Dien Trach palace reading.',
  },
];

function sha256Lf(text) {
  return crypto.createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8'));
}

function readSpanLf(relPath, startLine, endLine) {
  const lines = fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8').replaceAll('\r\n', '\n').split('\n');
  const slice = lines.slice(startLine - 1, endLine).join('\n');
  return {
    locator: startLine === endLine ? `L${startLine}` : `L${startLine}-L${endLine}`,
    spanLfSha256: sha256Lf(slice),
  };
}

export function buildWave19Canonical948CensusPackage() {
  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const ledger241 = readJson(
    'docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json',
  );
  const wave18 = readJson(
    'docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json',
  );
  const census14 = readJson(
    'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json',
  );
  const part150 = readJson(
    'docs/engineering/release-preparation/supporting-150-expansion-anti3/ownership-and-948-cell-partition.v1.json',
  );
  const wave3Cells = readJson('docs/knowledge/research/phutinh-sources-wave3/cells.generated.json');

  const inputArtifactPins = INPUT_PATHS.map((relPath) => ({
    path: relPath,
    lfSha256: sha256Lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8')),
  }));

  const auditedClassicalTextFiles26 = AUDITED_CLASSICAL_TEXT_FILES.map((relPath) => ({
    filePath: relPath,
    fileLfSha256: sha256Lf(fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8')),
  }));

  const supportingStars = new Set(census14.cells.map((c) => c.starId));
  const v3ReleasedSupportingUnits = v3.candidates.filter(
    (c) => c.publication === 'released' && c.publicContent && supportingStars.has(c.publicContent.starId),
  );
  const v3ReleasedCells = new Set(
    v3ReleasedSupportingUnits.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`),
  );

  const l241Map = new Map(ledger241.cells241.map((c) => [c.identifiers.cell, c]));
  const w18Map = new Map(wave18.candidates49.map((c) => [c.cell, c]));
  const p150Map = new Map(part150.cells.map((c) => [c.cell, c]));
  const c14Map = new Map(census14.cells.map((c) => [c.cell, c]));
  const w3Map = new Map(wave3Cells.cells.map((c) => [`${c.starId}:${c.palaceId}`, c]));

  const disprovedNearMisses = DISPROVED_NEAR_MISS_SPECS.map((spec) => {
    const span = readSpanLf(spec.filePath, spec.startLine, spec.endLine);
    return {
      id: spec.id,
      cells: [...spec.cells].sort(),
      filePath: spec.filePath,
      locator: span.locator,
      spanLfSha256: span.spanLfSha256,
      rejectionCategory: spec.rejectionCategory,
      rejectionReason: spec.rejectionReason,
    };
  });

  const nearMissByCell = new Map();
  for (const nm of disprovedNearMisses) {
    for (const cell of nm.cells) {
      const list = nearMissByCell.get(cell) || [];
      list.push(nm.id);
      nearMissByCell.set(cell, list);
    }
  }

  // Workstream D2: Audit all 43 W3_SOURCE_LIMITED cells
  const w18Limited43 = wave18.candidates49
    .filter((c) => c.w3Status === 'W3_SOURCE_LIMITED')
    .sort((a, b) => a.cell.localeCompare(b.cell));

  const d2Records43 = w18Limited43.map((rec) => {
    const w3 = w3Map.get(rec.cell);
    const primarySource = rec.sources[0];
    const isUnresolvedToken = rec.baselineReason === 'TAN_TOKEN_IDENTITY_UNRESOLVED';
    return {
      cell: rec.cell,
      starId: rec.starId,
      palace: rec.palace,
      wave18BaselineReason: rec.baselineReason,
      wave3Status: w3 ? w3.wave3Status : null,
      wave3Basis: w3 ? w3.wave3Basis : null,
      wave3RowCounts: w3
        ? {
            ready: w3.readyRowIds.length,
            gated: w3.gatedRowIds.length,
            brightnessUnresolved: w3.brightnessUnresolvedRowIds.length,
            limited: w3.limitedRowIds.length,
            corroborating: w3.corroboratingRowIds.length,
          }
        : null,
      existingSourceFilePath: primarySource.filePath,
      existingSourceLocator: primarySource.locator,
      existingSourceFileLfSha256: primarySource.fileLfSha256,
      classicalPassageFoundOnDisk: false,
      disprovedNearMissIds: nearMissByCell.get(rec.cell) || [],
      finalCanonicalCategory: 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE',
      auditConclusion: isUnresolvedToken
        ? 'Single Tan Bien line in t1-section-3.44.txt (barred under OD-SRC-TB-01) with unresolved token Tan; no valid classical natal passage found across 26 primary text files on disk.'
        : 'Heading-only locator in Tan Bien palace-source-index (barred under OD-SRC-TB-01, body text not captured in repo); no valid classical natal passage found across 26 primary text files on disk.',
    };
  });

  // Workstream D1: Build canonical, mutually exclusive 948-cell partition
  const categoryCounts = Object.fromEntries(CANONICAL_CATEGORIES.map((k) => [k, 0]));
  const subBucketCounts = {};
  const postWave14AddedToLedger241 = [];
  const p0RetractedExhausted = [];

  const sortedAllCells = [...census14.cells].sort((a, b) => a.cell.localeCompare(b.cell));
  const cells948 = sortedAllCells.map((c14) => {
    const cell = c14.cell;
    const p150 = p150Map.get(cell);
    const l241 = l241Map.get(cell);
    const w18 = w18Map.get(cell);
    const inV3 = v3ReleasedCells.has(cell);

    let canonicalCategory;
    let subBucket;

    if (inV3) {
      canonicalCategory = 'RELEASED';
      subBucket = 'RELEASED_ON_MAIN_V3';
    } else if (l241 && l241.evidenceCompleteAwaitingGovernance) {
      canonicalCategory = 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE';
      subBucket = 'PR928_PURE_J2_TIER1_24';
    } else if (l241) {
      canonicalCategory = 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED';
      subBucket = `L241_${l241.evidenceClassification}`;
    } else if (w18 && w18.w3Status === 'W3_SOURCE_READY') {
      canonicalCategory = 'SOURCE_READY_CANDIDATE';
      subBucket = 'WAVE18_W3_SOURCE_READY';
    } else if (w18 && w18.w3Status === 'W3_SOURCE_LIMITED') {
      canonicalCategory = 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE';
      subBucket =
        w18.baselineReason === 'TAN_TOKEN_IDENTITY_UNRESOLVED'
          ? 'WAVE18_W3_LIMITED_UNRESOLVED_TOKEN'
          : 'WAVE18_W3_LIMITED_HEADING_ONLY';
    } else if (p150.category === 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274') {
      canonicalCategory = 'BARRED_TAN_BIEN_OD_SRC_TB_01';
      subBucket = 'TAN_BIEN_WAVES_9_TO_13';
    } else if (p150.category === 'CAT7B_KV_POINT2_BARRED_12') {
      canonicalCategory = 'BARRED_KV_POINT2_OD_SUP_KV_01';
      subBucket = 'KHOI_VIET_POINT2_BARRED';
    } else if (p150.category === 'CAT7D_XIAOER_QUARANTINED_4') {
      canonicalCategory = 'QUARANTINED';
      subBucket = 'WAVE13_XIAOER_QUARANTINED';
    } else if (p150.category === 'CAT7C_RETRACTED_QUARANTINED_5' && c14.wave4Status === 'RETRACTED_WRONG_STAR_SUBJECT') {
      canonicalCategory = 'QUARANTINED';
      subBucket = 'WAVE4_CO_THAN_WIKISOURCE_RETRACTED';
    } else if (p150.category === 'CAT7E_FIXED_SEAT_UNREACHABLE_2') {
      canonicalCategory = 'MATHEMATICALLY_UNREACHABLE';
      subBucket = 'FIXED_SEAT_UNREACHABLE';
    } else {
      canonicalCategory = 'NO_SOURCE';
      if (c14.p0Retracted) {
        subBucket = 'P0_RETRACTED_EXHAUSTED_ZERO_HITS';
        p0RetractedExhausted.push(cell);
      } else {
        subBucket = 'EXHAUSTED_NO_SOURCE';
      }
    }

    if (l241 && !c14.flags.SOURCE_RESEARCHED) {
      postWave14AddedToLedger241.push(cell);
    }

    categoryCounts[canonicalCategory] += 1;
    subBucketCounts[subBucket] = (subBucketCounts[subBucket] || 0) + 1;

    return {
      cell,
      starId: c14.starId,
      palaceId: c14.palaceId,
      canonicalCategory,
      subBucket,
      inV3Released: inV3,
      inLedger241: Boolean(l241),
      inWave18Candidates49: Boolean(w18),
      censusWave14SourceResearched: Boolean(c14.flags.SOURCE_RESEARCHED),
      part150Category: p150.category,
    };
  });

  const totalClassified = Object.values(categoryCounts).reduce((a, b) => a + b, 0);
  const structuredPipeline290 =
    categoryCounts.RELEASED +
    categoryCounts.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE +
    categoryCounts.AUTHORED_CANDIDATE_BLOCKED_OR_GATED +
    categoryCounts.SOURCE_READY_CANDIDATE +
    categoryCounts.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE;

  const wave18LumpedRemaining646 =
    categoryCounts.NO_SOURCE +
    categoryCounts.BARRED_TAN_BIEN_OD_SRC_TB_01 +
    categoryCounts.QUARANTINED +
    categoryCounts.MATHEMATICALLY_UNREACHABLE;

  const ledger241AlreadyResearchedByWave14 = cells948.filter(
    (c) => c.inLedger241 && !c.inV3Released && c.censusWave14SourceResearched,
  ).length;

  const censusWave14ResearchedReconciled =
    categoryCounts.RELEASED +
    ledger241AlreadyResearchedByWave14 +
    categoryCounts.SOURCE_READY_CANDIDATE +
    categoryCounts.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE +
    categoryCounts.BARRED_TAN_BIEN_OD_SRC_TB_01 +
    categoryCounts.BARRED_KV_POINT2_OD_SUP_KV_01 +
    categoryCounts.QUARANTINED +
    categoryCounts.MATHEMATICALLY_UNREACHABLE;

  const pkgWithoutSha = {
    schema: 'b3.supporting-wave19-canonical-948-census/1',
    wave: 'wave19',
    workstream: 'D1_D2_CANONICAL_948_RECONCILIATION_AND_WAVE3_PASSAGE_AUDIT',
    status: 'INERT_AUDIT_AND_RECONCILIATION_ARTIFACT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    governanceDisclaimer:
      'Fail-closed reconciliation and primary-text audit artifact. Does not publish, authorize, authenticate, or clear rights for any supporting-star reading. Live released supporting coverage remains unchanged at 33 cells (34 units) in v3-release.v1.json.',
    inputArtifactPins,
    accounting: {
      totalSupportingMatrixCells: 948,
      totalClassifiedCells: totalClassified,
      overlapCount: 0,
      omissionCount: 948 - totalClassified,
      sumExactEquals948: totalClassified === 948,
      v3ReleasedSupportingUnits: v3ReleasedSupportingUnits.length,
      v3ReleasedSupportingCells: v3ReleasedCells.size,
      categoryCounts,
      subBucketCounts: Object.fromEntries(
        Object.entries(subBucketCounts).sort(([a], [b]) => a.localeCompare(b)),
      ),
    },
    reconciliation: {
      explanation:
        'Reconciles the three previously reported figures (census-wave14: 473 SOURCE_RESEARCHED / 475 NO_SOURCE; Wave 18: 290 structured / 12 KV barred / 646 NO_SOURCE) into a single mutually exclusive 948-cell partition.',
      structuredPipeline290Breakdown: {
        total: structuredPipeline290,
        released: categoryCounts.RELEASED,
        authoredEvidenceComplete: categoryCounts.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE,
        authoredBlockedOrGated: categoryCounts.AUTHORED_CANDIDATE_BLOCKED_OR_GATED,
        wave18SourceReady: categoryCounts.SOURCE_READY_CANDIDATE,
        wave18SourceLocatorOnly: categoryCounts.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE,
      },
      censusWave14Reconciliation: {
        reportedSourceResearched: census14.counts.SOURCE_RESEARCHED,
        reconciledSourceResearched: censusWave14ResearchedReconciled,
        exactMatch473: censusWave14ResearchedReconciled === 473,
        formula473:
          '33 RELEASED + 198 unreleased ledger241 already researched by Wave 14 + 49 Wave 18 (6 ready + 43 locator-only) + 171 Barred Tan Bien + 12 Barred KV + 8 Quarantined (4 co_than + 4 Xiaoer) + 2 Mathematically Unreachable = 473',
        reportedNoSource: census14.noSourceCells,
        reconciledNoSource475: categoryCounts.NO_SOURCE + postWave14AddedToLedger241.length,
        exactMatch475: categoryCounts.NO_SOURCE + postWave14AddedToLedger241.length === 475,
        formula475:
          '465 true NO_SOURCE (464 exhausted + 1 P0-retracted hong_loan:no_boc) + 10 cells newly sourced after Wave 14 into ledger241 = 475',
        postWave14AddedToLedger241Count: postWave14AddedToLedger241.length,
        postWave14AddedToLedger241Cells: postWave14AddedToLedger241.sort(),
        p0RetractedExhaustedCells: p0RetractedExhausted.sort(),
      },
      wave18Reconciliation: {
        reportedStructuredPipeline: wave18.accounting.newStructuredPipelineCells,
        reportedBarredKv: wave18.accounting.remainingBarredOdSupKv01Count,
        reportedRemainingNoSource: wave18.accounting.remainingNoSourceCount,
        reconciledWave18Remaining646: wave18LumpedRemaining646,
        exactMatch646: wave18LumpedRemaining646 === 646,
        formula646:
          '465 true NO_SOURCE + 171 Barred Tan Bien (OD-SRC-TB-01) + 8 Quarantined (4 Wave 4 co_than + 4 Wave 13 Xiaoer) + 2 Mathematically Unreachable (thien_su:menh, thien_thuong:menh) = 646',
      },
    },
    d2PassageAudit: {
      auditedLimitedCellsCount: d2Records43.length,
      upgradedToSourceReadyCount: 0,
      remainingLocatorOnlyCount: d2Records43.length,
      auditedClassicalTextFilesCount: auditedClassicalTextFiles26.length,
      auditedClassicalTextFiles26,
      disprovedNearMisses,
      records43: d2Records43,
    },
    cells948,
  };

  const packageSha256 = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');

  return {
    ...pkgWithoutSha,
    packageSha256,
  };
}

export function buildReadme(pkg) {
  const c = pkg.accounting.categoryCounts;
  const lines = [
    '# Supporting-Star Wave 19 — Canonical 948-Cell Coverage Reconciliation & Wave 3 Passage Audit',
    '',
    '> **Fail-closed governance notice:** `publication: WITHHELD`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`. Live released supporting coverage remains unchanged at **33 cells (34 units)** in `backend/src/knowledge/v3Release/v3-release.v1.json`.',
    '',
    `- **Schema:** \`${pkg.schema}\``,
    `- **Canonical Package SHA-256:** \`${pkg.packageSha256}\``,
    `- **Generator:** \`scripts/build-wave19-canonical-948-census.mjs\``,
    `- **Verifier:** \`docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify.mjs --check\``,
    '',
    '## 1. Canonical Mutually Exclusive 948-Cell Partition (Workstream D1)',
    '',
    'Every one of the `79 × 12 = 948` supporting-star × functional-palace cells belongs to **exactly one** category (`overlap = 0`, `omissions = 0`, `sum = 948`):',
    '',
    '| Canonical Category | Cell Count | Notes |',
    '| --- | ---: | --- |',
    `| \`RELEASED\` | ${c.RELEASED} | Live released in \`v3-release.v1.json\` (${pkg.accounting.v3ReleasedSupportingUnits} units) |`,
    `| \`AUTHORED_CANDIDATE_EVIDENCE_COMPLETE\` | ${c.AUTHORED_CANDIDATE_EVIDENCE_COMPLETE} | PR #928 Tier-1 pure-J2 (33 atomic units), awaiting governance/editorial |`,
    `| \`AUTHORED_CANDIDATE_BLOCKED_OR_GATED\` | ${c.AUTHORED_CANDIDATE_BLOCKED_OR_GATED} | Remaining unreleased 241-ledger cells gated on domain/rights/auth/D7 |`,
    `| \`SOURCE_READY_CANDIDATE\` | ${c.SOURCE_READY_CANDIDATE} | Wave 18 \`W3_SOURCE_READY\` cells (0 newly upgraded in D2 audit) |`,
    `| \`SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE\` | ${c.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE} | Wave 18 \`W3_SOURCE_LIMITED\` cells (all 43 verified locator-only in D2) |`,
    `| \`BARRED_TAN_BIEN_OD_SRC_TB_01\` | ${c.BARRED_TAN_BIEN_OD_SRC_TB_01} | Tan Bien cells from Waves 9–13 outside the 290-cell structured pipeline |`,
    `| \`BARRED_KV_POINT2_OD_SUP_KV_01\` | ${c.BARRED_KV_POINT2_OD_SUP_KV_01} | Khoi/Viet Point 2 barred cells |`,
    `| \`QUARANTINED\` | ${c.QUARANTINED} | 4 Wave 4 \`co_than\` Wikisource wrong-star-subject + 4 Wave 13 Xiaoer |`,
    `| \`MATHEMATICALLY_UNREACHABLE\` | ${c.MATHEMATICALLY_UNREACHABLE} | Fixed-seat impossible: \`thien_su:menh\`, \`thien_thuong:menh\` |`,
    `| \`NO_SOURCE\` | ${c.NO_SOURCE} | 464 exhausted + 1 P0-retracted \`hong_loan:no_boc\` (\`EXHAUSTED_ZERO_LEGITIMATE_HITS\`) |`,
    `| **TOTAL** | **${pkg.accounting.totalClassifiedCells}** | **Disjoint = 0 overlaps, 0 omissions** |`,
    '',
    '## 2. Exact Reconciliation of `473` vs `290` vs `646`',
    '',
    'Three prior artifacts used different grouping boundaries over the same 948-cell matrix:',
    '',
    '1. **Structured Pipeline (`290` cells in Wave 18):**',
    '   - `33` `RELEASED` + `24` `AUTHORED_CANDIDATE_EVIDENCE_COMPLETE` + `184` `AUTHORED_CANDIDATE_BLOCKED_OR_GATED` (`= 241` ledger cells) + `6` `SOURCE_READY_CANDIDATE` + `43` `SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE` (`= 49` Wave 18 cells) = **`290`**.',
    '2. **Wave 18 `remainingNoSourceCount = 646`:**',
    '   - Wave 18 subtracted only `290` structured cells and `12` `OD-SUP-KV-01` barred cells from `948`, grouping the remaining `646` cells together.',
    '   - Exact decomposition: `465` true `NO_SOURCE` + `171` `BARRED_TAN_BIEN_OD_SRC_TB_01` + `8` `QUARANTINED` + `2` `MATHEMATICALLY_UNREACHABLE` = **`646`**.',
    '3. **Wave 14 Census `473 SOURCE_RESEARCHED` / `475 NO_SOURCE`:**',
    '   - `473 SOURCE_RESEARCHED` = `33` `RELEASED` + `198` unreleased 241-ledger cells already researched by Wave 14 + `49` Wave 18 cells (`6 + 43`) + `171` `BARRED_TAN_BIEN_OD_SRC_TB_01` + `12` `BARRED_KV_POINT2_OD_SUP_KV_01` + `8` `QUARANTINED` + `2` `MATHEMATICALLY_UNREACHABLE` = **`473`**.',
    '   - `475 NO_SOURCE` = `465` true `NO_SOURCE` + `10` cells newly sourced after Wave 14 into the 241-cell ledger (`bach_ho:phu_the`, `bach_ho:thien_di`, `bat_toa:tu_tuc`, `dai_hao:phu_mau`, `dau_quan:menh`, `dieu_khach:phu_the`, `tang_mon:phu_the`, `thien_hinh:phu_the`, `thien_thuong:no_boc`, `tieu_hao:phu_mau`) = **`475`**.',
    '',
    '## 3. Workstream D2 — Primary-Text Audit of the 43 `W3_SOURCE_LIMITED` Cells',
    '',
    `- **Audited cells:** ${pkg.d2PassageAudit.auditedLimitedCellsCount}`,
    `- **Primary classical text files audited on disk:** ${pkg.d2PassageAudit.auditedClassicalTextFilesCount}`,
    `- **Upgraded to \`SOURCE_READY_CANDIDATE\`:** ${pkg.d2PassageAudit.upgradedToSourceReadyCount}`,
    `- **Remaining \`SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE\`:** ${pkg.d2PassageAudit.remainingLocatorOnlyCount}`,
    '',
    'All 43 `W3_SOURCE_LIMITED` cells were checked against `docs/knowledge/research/phutinh-sources-wave3/cells.generated.json` (all 43 have `wave3Basis: BASELINE_UNCHANGED` and zero Wave 3 classical rows) and against all 26 primary classical text files on disk (`derived-juan2.txt`, `derived-juan3.txt`, `w1-transcriptions/*`, `juan1-fawei-excerpt.txt`, `w1_juan4_restorations_wave13.txt`, Qing/Wikisource excerpts, and Q&A excerpts):',
    '',
    '- **42 cells** (`21` group-heading-only + `21` individual-heading-only) only have heading locators (`T1:...`) in `palace-source-index/census.generated.json` (1956 Tan Bien retypeset PDF, barred under `OD-SRC-TB-01`, with no body text captured in the repository).',
    '- **1 cell** (`hoa_cai:menh`) only has a single Tan Bien line (`t1-section-3.44.txt` L7, barred under `OD-SRC-TB-01`) with unresolved token `Tan` (`TAN_TOKEN_IDENTITY_UNRESOLVED`).',
    `- **${pkg.d2PassageAudit.disprovedNearMisses.length} textual near-misses / false-positive traps** across the classical corpus (e.g., Toan Thu \`天空\` = hour-based \`dia_khong\` not \`thien_khong\`; temporal \`二限\` verses; adjacent palace sections; general 12-star Bac Si glosses; formation name \`两重華蓋\`; pediatric Xiaoer physiognomy) were inspected and explicitly disproved with pinned \`spanLfSha256\` digests.`,
    '',
  ];
  return `${lines.join('\n')}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const pkg = buildWave19Canonical948CensusPackage();
  const readme = buildReadme(pkg);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  fs.writeFileSync(OUT_README_PATH, readme, 'utf8');
  console.log(
    JSON.stringify(
      {
        ok: true,
        packageSha256: pkg.packageSha256,
        totalClassifiedCells: pkg.accounting.totalClassifiedCells,
        categoryCounts: pkg.accounting.categoryCounts,
        d2Upgraded: pkg.d2PassageAudit.upgradedToSourceReadyCount,
        d2RemainingLocatorOnly: pkg.d2PassageAudit.remainingLocatorOnlyCount,
      },
      null,
      2,
    ),
  );
}
