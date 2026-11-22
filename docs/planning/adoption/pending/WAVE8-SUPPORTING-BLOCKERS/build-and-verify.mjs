#!/usr/bin/env node
/**
 * Deterministic Wave 8 supporting-blocker boundary builder & verifier.
 *
 * Modes:
 *   node docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/build-and-verify.mjs --write
 *   node docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/build-and-verify.mjs --check
 *
 * Posture: strictly DRAFT_PENDING_OWNER_DECISION_INERT / INERT.
 * Reads live Wave 5/7 artifacts, primary/derived source texts, and Batches A-N + P1-P4
 * without mutating them. Never grants owner adoption, source authentication,
 * rights clearance, or public release authority.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalizedChartCastOf } from '../../../../../backend/src/routes/contextualRoutes.js';
import { calculateTuVi } from '../../../../../backend/src/engine/tuviRules.mjs';
import {
  SUPGRP_ALLOWED_PAIRS,
  SUPGRP_COHOST_REACHABILITY_GEOMETRY,
  SUPGRP_CONTRACT,
  SUPGRP_DECISION_KEY,
  SUPGRP_NEVER_COHOST_PAIRS,
  inspectSupGrpPairGeometry,
} from '../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js';
import {
  D7_CONTRACT,
  D7_DAU_QUAN_BOUNDARY_LOCK,
  D7_WAVE2_BOUNDARY_LOCKS,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import {
  j2_604NoticeProblem,
  sectionNoticeProblem,
} from '../../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { TEMPORAL_CONVENTIONS } from '../../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { checkMarkdownFile } from '../../../../../scripts/check-doc-links.mjs';

export const DEFAULT_REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../../..',
);

export const WAVE8_BLOCKER_REL_DIR = 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS';

export const WAVE8_JSON_FILES = Object.freeze([
  `${WAVE8_BLOCKER_REL_DIR}/OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json`,
  `${WAVE8_BLOCKER_REL_DIR}/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`,
  `${WAVE8_BLOCKER_REL_DIR}/OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json`,
  `${WAVE8_BLOCKER_REL_DIR}/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`,
  `${WAVE8_BLOCKER_REL_DIR}/OD-H5-AND-SUPGRP-AUDIT.v1.json`,
]);

export const WAVE8_MD_FILES = Object.freeze([
  `${WAVE8_BLOCKER_REL_DIR}/README.md`,
  `${WAVE8_BLOCKER_REL_DIR}/OD-SUP-J3-COMPOUND-PALACE-01.memo.md`,
  `${WAVE8_BLOCKER_REL_DIR}/DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md`,
]);

export const WAVE8_OWNED_FILES = Object.freeze([
  `${WAVE8_BLOCKER_REL_DIR}/build-and-verify.mjs`,
  ...WAVE8_MD_FILES,
  ...WAVE8_JSON_FILES,
]);

const PINNED_SOURCE_PATHS = Object.freeze({
  derivedJuan2: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
  derivedJuan3: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  ws2_1963110: 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
  w1TongyuanE: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
  w1TongyuanH: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
  d7DecisionRecord: 'docs/planning/adoption/pending/D7/D7.decision-record.md',
  d7AdoptionStaged: 'docs/planning/adoption/pending/D7/D7.adoption.v2.staged.json',
  supBrMatrix: 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json',
  supExtSpec: 'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json',
  supBrProfile: 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json',
  primaryCollations:
    'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json',
});

const MIXED_COSTARS_J2_596 = Object.freeze([
  { starId: 'thai_duong', category: 'MAJOR', han: '日' },
  { starId: 'thai_am', category: 'MAJOR', han: '月' },
  { starId: 'cu_mon', category: 'MAJOR', han: '巨' },
  { starId: 'thien_co', category: 'MAJOR', han: '機' },
  { starId: 'hoa_tinh', category: 'SUPPORTING', han: '火' },
  { starId: 'linh_tinh', category: 'SUPPORTING', han: '鈴' },
  { starId: 'vu_khuc', category: 'MAJOR', han: '武' },
  { starId: 'that_sat', category: 'MAJOR', han: '殺' },
]);

const KINH_DA_MIAO_BRANCHES = Object.freeze([2, 5, 8, 11]);
const KINH_XIAN_BRANCHES = Object.freeze([1, 4, 7, 10]);
const DA_XIAN_BRANCHES = Object.freeze([3, 6, 9, 12]);

const NON_MENH_PALACES = Object.freeze([
  'huynh_de',
  'phu_the',
  'tu_tuc',
  'tai_bach',
  'tat_ach',
  'thien_di',
  'no_boc',
  'quan_loc',
  'dien_trach',
  'phuc_duc',
  'phu_mau',
]);

const DAU_QUAN_TEMPORAL_CLASSIFICATIONS = Object.freeze({
  huynh_de: {
    temporalGranularity: 'ANNUAL_TRANSIT',
    temporalTextMarkers: ['過度', '一年'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇殺', '有刑者', '逢'],
    nguyetHanOverlap: false,
  },
  phu_the: {
    temporalGranularity: 'ANNUAL_TRANSIT',
    temporalTextMarkers: ['過度', '其年'],
    crossPalaceNatalRef: 'NATAL_PHU_THE_CROSS_PALACE_CONDITION',
    unresolvedTokens: ['惡星', '逢', '本命妻宮若克妻者'],
    nguyetHanOverlap: false,
  },
  tu_tuc: {
    temporalGranularity: 'TRANSIT_OVER_PASS_IMPLICIT_PERIOD',
    temporalTextMarkers: ['過度'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['逢'],
    nguyetHanOverlap: false,
  },
  tai_bach: {
    temporalGranularity: 'MONTHLY_TRANSIT',
    temporalTextMarkers: ['其月'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇惡', '空劫', '耗忌星', '遇'],
    nguyetHanOverlap: true,
  },
  tat_ach: {
    temporalGranularity: 'ANNUAL_TRANSIT',
    temporalTextMarkers: ['其年'],
    crossPalaceNatalRef: 'BEN_SHENG_REN_YOU_WEI_JI_OPERAND',
    unresolvedTokens: ['兇殺', '遇', '本生人有畏忌'],
    nguyetHanOverlap: false,
  },
  thien_di: {
    temporalGranularity: 'TRANSIT_OVER_PASS_IMPLICIT_PERIOD',
    temporalTextMarkers: ['過度'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇殺', '遇'],
    nguyetHanOverlap: false,
  },
  no_boc: {
    temporalGranularity: 'TRANSIT_OVER_PASS_IMPLICIT_PERIOD',
    temporalTextMarkers: ['過度'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇忌耗殺', '逢'],
    nguyetHanOverlap: false,
  },
  quan_loc: {
    temporalGranularity: 'ANNUAL_AND_MONTHLY_TRANSIT',
    temporalTextMarkers: ['其年月'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇忌', '遇'],
    nguyetHanOverlap: true,
  },
  dien_trach: {
    temporalGranularity: 'ANNUAL_TRANSIT',
    temporalTextMarkers: ['過度', '其年'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['兇殺忌耗', '遇', '逢'],
    nguyetHanOverlap: false,
  },
  phuc_duc: {
    temporalGranularity: 'ANNUAL_TRANSIT',
    temporalTextMarkers: ['其年'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['殺', '遇', '逢'],
    nguyetHanOverlap: false,
  },
  phu_mau: {
    temporalGranularity: 'TRANSIT_OVER_PASS_IMPLICIT_PERIOD',
    temporalTextMarkers: ['過度'],
    crossPalaceNatalRef: null,
    unresolvedTokens: ['逢', '遇'],
    nguyetHanOverlap: false,
  },
});

const lfNormalize = (text) => text.replace(/\r\n/g, '\n');

export function sha256Text(text) {
  return crypto.createHash('sha256').update(lfNormalize(text), 'utf8').digest('hex');
}

function readUtf8(repoRoot, relPath) {
  return fs.readFileSync(path.join(repoRoot, relPath), 'utf8');
}

function readLfLines(repoRoot, relPath) {
  const raw = readUtf8(repoRoot, relPath);
  const lfSha256 = sha256Text(raw);
  const lines = lfNormalize(raw).split('\n');
  return { lfSha256, lines };
}

function sliceLineInfo(lines, startLine, endLine = startLine) {
  const slice = lines.slice(startLine - 1, endLine);
  const text = slice.join('\n');
  return {
    line: startLine,
    endLine,
    text,
    lfSha256: sha256Text(text),
  };
}

function readJson(repoRoot, relPath) {
  return JSON.parse(readUtf8(repoRoot, relPath));
}

function pinFileDigest(repoRoot, relPath) {
  const raw = readUtf8(repoRoot, relPath);
  return {
    path: relPath,
    lfSha256: sha256Text(raw),
    hasCr: raw.includes('\r'),
  };
}

function buildPinnedSources(repoRoot) {
  const entries = {};
  for (const [key, relPath] of Object.entries(PINNED_SOURCE_PATHS)) {
    entries[key] = pinFileDigest(repoRoot, relPath);
  }
  return entries;
}

function collectAllBatches(repoRoot) {
  const roots = [
    { group: 'WAVE5_BATCHES', relDir: 'docs/engineering/release-preparation/supporting-wave5-batches' },
    { group: 'THIRTY_CAMPAIGN_BATCHES', relDir: 'docs/engineering/release-preparation/supporting-thirty-campaign/batches' },
  ];
  const batches = [];
  for (const root of roots) {
    const absRoot = path.join(repoRoot, root.relDir);
    const dirs = fs.readdirSync(absRoot).sort();
    for (const dir of dirs) {
      const relBatch = `${root.relDir}/${dir}/batch.v1.json`;
      const absBatch = path.join(repoRoot, relBatch);
      if (!fs.existsSync(absBatch)) continue;
      const raw = fs.readFileSync(absBatch, 'utf8');
      const pkg = JSON.parse(raw);
      batches.push({
        group: root.group,
        batchId: dir,
        batchFile: relBatch,
        batchFileLfSha256: sha256Text(raw),
        pkg,
      });
    }
  }
  return batches;
}

function collectDeclaredCostarUnits(repoRoot, batches, j2Data) {
  const declared = [];
  const rawStringMentionsOnly = [];

  for (const b of batches) {
    for (const c of b.pkg.candidates || []) {
      const sp = c.sourceProvenance || {};
      const rel = c.releaseEligibility || {};
      const cond = c.conditionsAndExceptions || {};
      const rawJson = JSON.stringify(c);
      const blockerIds = [...new Set([
        ...(rel.extraBlockerIds || []),
        ...(rel.extraRegistrationBlockers || []),
        ...(rel.blockingGates || []),
      ])];
      const operands = [...new Set(cond.extraBlockedOperands || [])];
      const predicateText = JSON.stringify(cond.p2Unit?.predicate || {});
      const unresolvedText = JSON.stringify(cond.unresolvedBranches || []);

      const declaredCostar =
        blockerIds.includes('OD-P3-COSTARS') ||
        blockerIds.some((x) => x.includes('COSTAR_RELATION_SCOPE')) ||
        operands.includes('COSTAR_RELATION_SCOPE') ||
        predicateText.includes('COSTAR_RELATION_SCOPE') ||
        unresolvedText.includes('COSTAR_RELATION_SCOPE');

      if (!declaredCostar) {
        if (rawJson.includes('COSTAR')) {
          rawStringMentionsOnly.push({ batchId: b.batchId, unitId: c.unitId, cell: c.cell });
        }
        continue;
      }

      const j2Path = sp.path ?? sp.sourceFile ?? null;
      const j2Line = sp.line ?? sp.lineNumber ?? null;
      const j2EndLine = sp.endLine ?? j2Line;
      let j2LineLfSha256 = null;
      let j2SpanLfSha256 = null;
      let j2SpanText = sp.clause ?? sp.lineText ?? null;

      if (j2Path === PINNED_SOURCE_PATHS.derivedJuan2 && typeof j2Line === 'number') {
        j2LineLfSha256 = sliceLineInfo(j2Data.lines, j2Line, j2Line).lfSha256;
        const span = sliceLineInfo(j2Data.lines, j2Line, j2EndLine);
        j2SpanLfSha256 = span.lfSha256;
        j2SpanText = span.text;
      }

      declared.push({
        batchGroup: b.group,
        batchId: b.batchId,
        batchFile: b.batchFile,
        unitId: c.unitId,
        starId: c.starId,
        palace: c.palace,
        cell: c.cell,
        publication: c.publication ?? b.pkg.publication ?? 'WITHHELD',
        registrationStatus: c.registrationStatus ?? b.pkg.registrationStatus ?? 'NOT_REGISTERED',
        j2Path,
        j2Line,
        j2EndLine,
        j2LineLfSha256,
        j2SpanLfSha256,
        j2SpanText,
        declaredBlockerIds: blockerIds,
        declaredBlockedOperands: operands,
      });
    }
  }

  return { declared, rawStringMentionsOnly };
}

function findJ2596MixedCostarWitnesses() {
  const buckets = {
    kinh_miao: Object.fromEntries(MIXED_COSTARS_J2_596.map((s) => [s.starId, null])),
    kinh_xian: Object.fromEntries(MIXED_COSTARS_J2_596.map((s) => [s.starId, null])),
    da_miao: Object.fromEntries(MIXED_COSTARS_J2_596.map((s) => [s.starId, null])),
    da_xian: Object.fromEntries(MIXED_COSTARS_J2_596.map((s) => [s.starId, null])),
  };
  const miaoSet = new Set(KINH_DA_MIAO_BRANCHES);
  const kinhXianSet = new Set(KINH_XIAN_BRANCHES);
  const daXianSet = new Set(DA_XIAN_BRANCHES);
  const remaining = () =>
    Object.values(buckets).reduce(
      (sum, bucket) => sum + Object.values(bucket).filter((v) => v === null).length,
      0,
    );

  for (let year = 1984; year <= 1995 && remaining() > 0; year++) {
    for (let month = 1; month <= 12 && remaining() > 0; month++) {
      for (const day of [2, 8, 15, 22]) {
        for (let hour = 0; hour < 24 && remaining() > 0; hour += 2) {
          const input = { name: 'w8-j2-596-witness', day, month, year, hour, gender: 'nam' };
          const cast = normalizedChartCastOf(input);
          if (!cast) continue;
          const phuThe = cast.chart.palaces.find((p) => p.functionId === 'phu_the');
          if (!phuThe) continue;
          const stars = new Set(phuThe.stars.map((s) => s.starId));
          const branchId = phuThe.branchId;

          const recordBucket = (key) => {
            for (const costar of MIXED_COSTARS_J2_596) {
              if (!buckets[key][costar.starId] && stars.has(costar.starId)) {
                buckets[key][costar.starId] = {
                  input,
                  phuTheBranchId: branchId,
                  observedMixedCostars: MIXED_COSTARS_J2_596
                    .map((m) => m.starId)
                    .filter((id) => stars.has(id)),
                };
              }
            }
          };

          if (stars.has('kinh_duong')) {
            if (miaoSet.has(branchId)) recordBucket('kinh_miao');
            else if (kinhXianSet.has(branchId)) recordBucket('kinh_xian');
          }
          if (stars.has('da_la')) {
            if (miaoSet.has(branchId)) recordBucket('da_miao');
            else if (daXianSet.has(branchId)) recordBucket('da_xian');
          }
        }
      }
    }
  }

  return { missingCount: remaining(), buckets };
}

function buildJ3CompoundSpec(repoRoot, pinned, batches, j3Data, collations) {
  const sectionComparison = {
    taiBachHeadingAndLines555_557: [555, 556, 557].map((ln) => sliceLineInfo(j3Data.lines, ln)),
    taiTrachHeadingAndLines558_563: [558, 559, 560, 561, 562, 563].map((ln) => sliceLineInfo(j3Data.lines, ln)),
    taiPhucHeadingAndLines564_566: [564, 565, 566].map((ln) => sliceLineInfo(j3Data.lines, ln)),
    fullWindowSpan555_566: sliceLineInfo(j3Data.lines, 555, 566),
    taiPhucSpan564_566: sliceLineInfo(j3Data.lines, 564, 566),
  };

  const mirrorFinding = collations.structuralAndProvenanceFindings.find(
    (f) => f.findingId === 'dj3-opencc-mirror-of-ws3',
  );
  const truncationFinding = collations.structuralAndProvenanceFindings.find(
    (f) => f.findingId === 'w1-7juan-vs-ws-3juan-and-ws3-truncation',
  );
  const ws3Span668 = mirrorFinding.externalWikitextAnchors[0];
  const w1TruncationAnchor = truncationFinding.committedRepoAnchors[0];

  const allJ3BatchUnits = [];
  for (const b of batches) {
    for (const c of b.pkg.candidates || []) {
      const sp = c.sourceProvenance || {};
      const spPath = sp.path ?? sp.sourceFile;
      if (spPath === PINNED_SOURCE_PATHS.derivedJuan3 || sp.sourceId === 'TOAN_THU_J3') {
        allJ3BatchUnits.push({
          batchGroup: b.group,
          batchId: b.batchId,
          batchFile: b.batchFile,
          unitId: c.unitId,
          starId: c.starId,
          palace: c.palace,
          cell: c.cell,
          j3Line: sp.line ?? sp.lineNumber,
          clause: sp.clause ?? sp.lineText,
          lineLfSha256: sp.lfSpanSha256 ?? sp.lineSha256,
          publication: c.publication ?? 'WITHHELD',
          registrationStatus: c.registrationStatus ?? 'NOT_REGISTERED',
          extraBlockerIds: c.releaseEligibility?.extraBlockerIds ?? [],
          requiredDecisions: c.releaseEligibility?.requiredDecisions ?? [],
          compoundPalaceBlocked: (c.releaseEligibility?.extraBlockerIds || []).includes(
            'OD-SUP-J3-COMPOUND-PALACE-01',
          ),
        });
      }
    }
  }

  const khongKiepGeometry = inspectSupGrpPairGeometry(['dia_khong', 'dia_kiep']);
  const gr01Proof = {
    diaKhongFormula: 'fixChi(12 - hour + 1)',
    diaKiepFormula: 'fixChi(12 + hour - 1)',
    thienKhongFormula: 'fixChi(thaiTuePos + 1)',
    cohostBranches: khongKiepGeometry.reachableCohostBranches,
    cohostHourRules: [
      { hourBranchId: 1, hourName: 'Gio Ti', cohostBranchId: 12, cohostBranchName: 'Hoi' },
      { hourBranchId: 7, hourName: 'Gio Ngo', cohostBranchId: 6, cohostBranchName: 'Ti' },
    ],
    gr01DistinctStarProof:
      'dia_khong moves counter-clockwise from Hoi by birth hour; thien_khong sits fixed at birth-year Thai Tue + 1 and is never conflated with dia_khong.',
  };

  return {
    schema: 'b3.wave8-od-sup-j3-compound-palace-spec/1',
    decisionId: 'OD-SUP-J3-COMPOUND-PALACE-01',
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
    },
    sourceBindings: {
      derivedJuan3: {
        path: pinned.derivedJuan3.path,
        fileLfSha256: pinned.derivedJuan3.lfSha256,
        sectionComparison,
      },
      primaryPassageCollations: {
        path: pinned.primaryCollations.path,
        fileLfSha256: pinned.primaryCollations.lfSha256,
        ws3MirrorFindingId: mirrorFinding.findingId,
        ws3Rev2268626Span668: {
          revId: ws3Span668.revId,
          relativePath: ws3Span668.relativePath,
          fileSha256: ws3Span668.fileSha256,
          startLine: ws3Span668.startLine,
          endLine: ws3Span668.endLine,
          spanSha256: ws3Span668.spanSha256,
          text: ws3Span668.text,
        },
        w1TruncationFindingId: truncationFinding.findingId,
        w1EndOfScrollTruncation: {
          path: pinned.w1TongyuanH.path,
          fileLfSha256: pinned.w1TongyuanH.lfSha256,
          startLine: w1TruncationAnchor.startLine,
          endLine: w1TruncationAnchor.endLine,
          spanSha256: w1TruncationAnchor.spanSha256,
          omittedSixPalacesInWs3: ['phuc_duc', 'thien_di', 'quan_loc', 'phu_the', 'no_boc', 'tat_ach'],
          note: 'W1 Juan 5 closing Phuc Duc subsection (L68) records only That Sat; neither Dia Khong nor Dia Kiep appears there, while DJ3:564-566 / WS3:668 stands under the compound Tai-Phuc (tai_bach + phuc_duc) heading.',
        },
      },
    },
    cohostGeometryAndGr01: gr01Proof,
    affectedBatchP3Units: allJ3BatchUnits.filter((u) => u.batchId === 'batch-p3-kong-jie-j3'),
    allBatchesJ3CrossCheck: {
      totalJ3UnitsAcrossAll18Batches: allJ3BatchUnits.length,
      compoundBlockedP3Count: allJ3BatchUnits.filter((u) => u.compoundPalaceBlocked).length,
      singlePalaceOtherBatchUnits: allJ3BatchUnits.filter((u) => !u.compoundPalaceBlocked),
      note: 'Batch E P2:thien_ma:phu_the:1 uses J3:518 (single-palace Wife verse) and is excluded from OD-SUP-J3-COMPOUND-PALACE-01.',
    },
    ownerDecisionOptions: [
      {
        optionId: 'OPTION_A_RECOMMENDED_DEFAULT',
        title: 'Fail-Closed UNRESOLVED (Keep Compound Tai-Phuc Preserved Without Unsourced Single-Palace Collapse)',
        action:
          'Leave all 4 Batch P3 units WITHHELD/UNRESOLVED; do not rewrite compound 財福 (tai_bach + phuc_duc) into standalone single-palace occupancy without explicit Owner authorization.',
        recommended: true,
      },
      {
        optionId: 'OPTION_B',
        title: 'Explicit Distributive Split Under MDC-SUPGRP/1 + J3 Authorization',
        action:
          'Authorize distributive split of 財福 (J3:566 / WS3:668) onto tai_bach and phuc_duc strictly gated by MDC-SUPGRP/1#SUP-GRP CO_HOST_ONLY (branches [6, 12] at Gio Ngo / Gio Ti) plus explicit J3 source/rights authentication.',
        recommended: false,
      },
      {
        optionId: 'OPTION_C',
        title: 'Defer Pending Primary Juan 5 / Juan 3 Provenance & Rights Audit',
        action: 'Maintain inert blocker status while completing W1/WS3 textual provenance and rights verification.',
        recommended: false,
      },
    ],
  };
}

function buildP3CostarsSpec(pinned, j2Data, costarScan, witnessResult) {
  const j2Line596 = sliceLineInfo(j2Data.lines, 596, 596);
  return {
    schema: 'b3.wave8-od-p3-costars-supporting-j2-spec/1',
    decisionId: 'OD-P3-COSTARS',
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
    },
    scannedCorpus: {
      totalBatchesScanned: 18,
      declaredCostarUnitCount: costarScan.declared.length,
      rawStringOnlyExceptionNotesCount: costarScan.rawStringMentionsOnly.length,
      rawStringOnlyUnits: costarScan.rawStringMentionsOnly,
      declaredUnits: costarScan.declared,
    },
    j2_596Decomposition: {
      affectedUnits: ['P2:kinh_duong:phu_the:1', 'P2:da_la:phu_the:1'],
      source: {
        path: pinned.derivedJuan2.path,
        fileLfSha256: pinned.derivedJuan2.lfSha256,
        ...j2Line596,
      },
      threeLogicalLimbs: [
        {
          limbId: 'J2_596_LIMB_1',
          hanText: '羊陀入廟加吉星，遲娶免刑或久和',
          polarity: 'FAVOURABLE_CONDITIONAL',
          starsRequired: 'kinh_duong or da_la in miao [2, 5, 8, 11] + generic auspicious costars (吉星)',
          blockerGates: ['MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI', 'OD-P3-COSTARS'],
        },
        {
          limbId: 'J2_596_LIMB_2',
          hanText: '陷地早克',
          polarity: 'UNFAVOURABLE',
          starsRequired: 'kinh_duong in [1, 4, 7, 10] or da_la in [3, 6, 9, 12] (supbr-j2-wave3)',
          blockerGates: [],
        },
        {
          limbId: 'J2_596_LIMB_3',
          hanText: '加日月巨機火鈴武殺，主生離',
          polarity: 'UNFAVOURABLE_AGGRAVATING',
          mixedCostarTargets: MIXED_COSTARS_J2_596,
          blockerGates: ['OD-P3-COSTARS'],
        },
      ],
      supEx1NonExclusionRule:
        'MDC-SUPCTX/1#SUP-EX1 resolves co-host/opposite-palace modifiers; it NEVER suppresses an independent unfavourable aggravating limb. Under OD-INTERP-01, Limb 3 (6 major + 2 supporting stars causing sinh ly) cannot be excised to force Limb 1 releasable.',
      empiricalCastReachabilityProof: {
        verifiedAll32CombinationsReachable: witnessResult.missingCount === 0,
        missingCount: witnessResult.missingCount,
        kinhDaMiaoBranches: KINH_DA_MIAO_BRANCHES,
        kinhXianBranches: KINH_XIAN_BRANCHES,
        daXianBranches: DA_XIAN_BRANCHES,
        witnesses: witnessResult.buckets,
      },
    },
    ownerDecisionOptions: [
      {
        optionId: 'OPTION_A_RECOMMENDED_DEFAULT',
        title: 'Keep All OD-P3-COSTARS / COSTAR_RELATION_SCOPE Units Fail-Closed UNRESOLVED',
        action:
          'Leave all 18 declared units WITHHELD/NOT_REGISTERED until explicit P3 mixed-star co-star semantics are authored and adopted.',
        recommended: true,
      },
      {
        optionId: 'OPTION_B',
        title: 'Author & Adopt Explicit Mixed-Star P3 Co-Star Predicate Contract (MDC-P3-COSTARS/1)',
        action:
          'Define exact single-star vs pair/set co-host vs trine/opposite vs flanking scope across MAJOR + SUPPORTING costars and bind mixed-limb evaluation.',
        recommended: false,
      },
    ],
  };
}

function buildSupBrExtAddendumSpec(repoRoot, pinned, batches) {
  const supBrMatrix = readJson(repoRoot, PINNED_SOURCE_PATHS.supBrMatrix);
  const p2Batch = batches.find((b) => b.batchId === 'batch-p2-huo-ling-j2');
  const p2Cells = (p2Batch?.pkg.candidates || []).map((c) => ({
    unitId: c.unitId,
    cell: c.cell,
    starId: c.starId,
    palace: c.palace,
    j2Line: c.sourceProvenance.line,
    j2Clause: c.sourceProvenance.clause,
    j2LineLfSha256: c.sourceProvenance.lfSpanSha256,
    candidateDigestSha256: c.releaseEligibility.candidateDigestSha256,
    extraBlockerIds: c.releaseEligibility.extraBlockerIds,
  }));

  const hoaLinhGeom = inspectSupGrpPairGeometry(['hoa_tinh', 'linh_tinh']);
  const branchKeyMap = {
    1: '1_Ti',
    3: '3_Dan',
    7: '7_Ngo',
    9: '9_Than',
  };
  const hoaMatrix = supBrMatrix.starCrossWitnessMatrix.find((x) => x.starId === 'hoa_tinh');
  const linhMatrix = supBrMatrix.starCrossWitnessMatrix.find((x) => x.starId === 'linh_tinh');

  const cohostBranchWitnessIntersection = hoaLinhGeom.reachableCohostBranches.map((branchId) => {
    const key = branchKeyMap[branchId];
    const hoaGrades = hoaMatrix.witnessGradesByBranch[key];
    const linhGrades = linhMatrix.witnessGradesByBranch[key];
    const isThanConflict = branchId === 9;
    return {
      branchId,
      branchKey: key,
      hoaTinhGrades: hoaGrades,
      linhTinhGrades: linhGrades,
      j2_597DualStarAgreement: isThanConflict
        ? 'CONFLICT_MING_LINH_TINH_DI_VS_QING_XIAN'
        : 'PRIMARY_WITNESSES_AGREE_ON_COHOST_BRANCH',
      conflictDetail: isThanConflict
        ? 'At 9_Than, hoa_tinh is 陷/落陷 across WQC/W1V/WS3, whereas linh_tinh flips polarity between Ming W1V (地, favourable vs 陷) and Qing WQC/WS3 (落陷/陷, unfavourable), with W1C omitting 申.'
        : null,
    };
  });

  return {
    schema: 'b3.wave8-od-supbr-ext-01-batch-p2-addendum/1',
    decisionPackageId: 'OD-SUPBR-EXT-01',
    addendumId: 'OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM',
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
    },
    pinnedFrozenWave5Artifacts: {
      supbrExtPrimaryWitnessMatrix: pinned.supBrMatrix,
      supportingExtendedBlockersSpec: pinned.supExtSpec,
      supbrJ2Wave3Profile: pinned.supBrProfile,
      ws2_1963110: pinned.ws2_1963110,
      w1TongyuanE: pinned.w1TongyuanE,
    },
    countsDelta: {
      frozenWave5TargetedCells: supBrMatrix.targetedCellsCount,
      batchP2AddedCells: p2Cells.length,
      combinedNonSupBrJ2Wave3Cells: supBrMatrix.targetedCellsCount + p2Cells.length,
      batchP2Units: p2Cells,
    },
    hoaLinhCohostWitnessIntersection: {
      schoolId: 'vn-tam-hop-default',
      engineFormulaNote: SUPGRP_COHOST_REACHABILITY_GEOMETRY['hoa_tinh:linh_tinh'].schoolProfileNote,
      cohostableBranches: hoaLinhGeom.reachableCohostBranches,
      cohostBirthYearTriads:
        SUPGRP_COHOST_REACHABILITY_GEOMETRY['hoa_tinh:linh_tinh'].reachableBirthYearTriadsForCohost,
      zeroCohostBirthYearTriads:
        SUPGRP_COHOST_REACHABILITY_GEOMETRY['hoa_tinh:linh_tinh'].zeroCohostBirthYearTriads,
      branches: cohostBranchWitnessIntersection,
      polarityReinforcesOptionA:
        'Even if co-hosted, 9_Than (申) triggers a hard Ming (W1V 地) vs Qing (WQC/WS3 落陷/陷) polarity split on linh_tinh, and W1 differs on Hỏa/Linh placement from vn-tam-hop-default; Option A fail-closed stands reinforced.',
    },
  };
}

function proveDauQuanNatalVsAnnual12x12() {
  let totalYearPairs = 0;
  let coincidingPairs = 0;
  let divergingPairs = 0;
  let engineMismatchCount = 0;

  for (let birthYearBranch = 1; birthYearBranch <= 12; birthYearBranch++) {
    for (let anSaoMonth = 1; anSaoMonth <= 12; anSaoMonth++) {
      for (let birthHour = 1; birthHour <= 12; birthHour++) {
        const tv = calculateTuVi(1, birthYearBranch, 1, anSaoMonth, birthHour, 'nam', false);
        let engineBranch = null;
        for (let b = 1; b <= 12; b++) {
          if (tv.boxes[b].badStars.includes('Đẩu Quân')) {
            engineBranch = b;
            break;
          }
        }
        const boundarySample = computeNatalVsAnnualDauQuanBoundary({
          birthYearBranch,
          viewingYearBranch: birthYearBranch,
          anSaoMonth,
          birthHour,
        });
        if (engineBranch !== boundarySample.natalBranchId) engineMismatchCount += 1;
      }
    }
    for (let viewingYearBranch = 1; viewingYearBranch <= 12; viewingYearBranch++) {
      totalYearPairs += 1;
      const res = computeNatalVsAnnualDauQuanBoundary({
        birthYearBranch,
        viewingYearBranch,
        anSaoMonth: 1,
        birthHour: 1,
      });
      if (res.coincides) coincidingPairs += 1;
      else divergingPairs += 1;
    }
  }

  return {
    checkedNatalEngineStates: 12 * 12 * 12,
    engineMismatchCount,
    checkedYearBranchPairs: totalYearPairs,
    coincidingYearPairs: coincidingPairs,
    divergingYearPairs: divergingPairs,
    coincidesRatio: `${coincidingPairs}/${totalYearPairs}`,
    divergesRatio: `${divergingPairs}/${totalYearPairs}`,
  };
}

function buildDauQuanD7Spec(repoRoot, pinned, batches, j2Data) {
  const p4Batch = batches.find((b) => b.batchId === 'batch-p4-dau-quan-j2-temporal');
  const candidatesByPalace = new Map((p4Batch?.pkg.candidates || []).map((c) => [c.palace, c]));

  const clauses = NON_MENH_PALACES.map((palace) => {
    const c = candidatesByPalace.get(palace);
    const sp = c.sourceProvenance;
    const meta = DAU_QUAN_TEMPORAL_CLASSIFICATIONS[palace];
    const lineInfo = sliceLineInfo(j2Data.lines, sp.line, sp.endLine);
    return {
      unitId: c.unitId,
      palace,
      cell: c.cell,
      j2Line: sp.line,
      j2LineLfSha256: lineInfo.lfSha256,
      j2ClauseText: lineInfo.text,
      temporalGranularity: meta.temporalGranularity,
      temporalTextMarkers: meta.temporalTextMarkers,
      crossPalaceNatalRef: meta.crossPalaceNatalRef,
      unresolvedTokens: meta.unresolvedTokens,
      nguyetHanOverlap: meta.nguyetHanOverlap,
      extraBlockerIds: c.releaseEligibility.extraBlockerIds,
      extraBlockedOperands: c.conditionsAndExceptions.extraBlockedOperands,
      candidateDigestSha256: c.releaseEligibility.candidateDigestSha256,
      statusUnderD7Ln1: 'UNRESOLVED_WITHHELD',
    };
  });

  const nguyetHanConv = TEMPORAL_CONVENTIONS.find((c) => c.id === 'NGUYET_HAN');
  const luuThaiTueConv = TEMPORAL_CONVENTIONS.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');

  return {
    schema: 'b3.wave8-dau-quan-natal-vs-annual-d7-spec/1',
    boundaryId: D7_DAU_QUAN_BOUNDARY_LOCK.boundaryId,
    contract: D7_CONTRACT,
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
      d7Wave2BoundaryStatus: D7_WAVE2_BOUNDARY_LOCKS.status,
      d7ConventionAdoptionStatus: d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null),
      nguyetHanAdoptionStatus: d7ConventionAdoption('NGUYET_HAN', 'BLOCKED', null),
    },
    pinnedFrozenD7Files: {
      d7DecisionRecord: pinned.d7DecisionRecord,
      d7AdoptionStaged: pinned.d7AdoptionStaged,
      derivedJuan2: pinned.derivedJuan2,
    },
    boundaryLockSnapshot: D7_DAU_QUAN_BOUNDARY_LOCK,
    runtimeTemporalConventions: {
      luuThaiTueQuanshu: luuThaiTueConv,
      nguyetHan: nguyetHanConv,
    },
    empirical12x12Proof: proveDauQuanNatalVsAnnual12x12(),
    sa09Group2QuanLocSplit: {
      ...D7_DAU_QUAN_BOUNDARY_LOCK.sa09QuanLocSplit,
      note: 'Toan Thu J2:764 (temporal 其年月) and Tan Bien T1-3.51 (natal metadata-only under OD-SRC-TB-01) remain strictly separated without double-counting.',
    },
    d7Ln1NonUnlockLock:
      'Adopting MDC-D7/1#D7-LN1 unlocks ONLY the LUU_THAI_TUE viewing-year pointer (zero palace rotation). It does NOT unlock temporal Dau Quan transit evaluation or NGUYET_HAN; all 11 Batch P4 units remain UNRESOLVED/WITHHELD.',
    nonMenhClauseCount: clauses.length,
    nonMenhClauses: clauses,
  };
}

function verifySupGrpGeometryAgainstEngine() {
  const observed = {};
  for (const key of Object.keys(SUPGRP_COHOST_REACHABILITY_GEOMETRY)) {
    observed[key] = { cohosts: new Set(), deltas: new Set() };
  }

  const probe = (input) => {
    const cast = normalizedChartCastOf(input);
    if (!cast) return;
    const loc = new Map();
    for (const p of cast.chart.palaces) {
      for (const s of p.stars) loc.set(s.starId, p.branchId);
    }
    for (const [key, entry] of Object.entries(SUPGRP_COHOST_REACHABILITY_GEOMETRY)) {
      const [s0, s1] = entry.canonicalStars;
      const b0 = loc.get(s0);
      const b1 = loc.get(s1);
      if (!b0 || !b1) continue;
      if (b0 === b1) observed[key].cohosts.add(b0);
      observed[key].deltas.add((b1 - b0 + 12) % 12);
    }
  };

  for (let year = 1984; year <= 1995; year++) {
    for (let month = 1; month <= 12; month++) {
      for (let hour = 0; hour < 24; hour += 2) {
        probe({ name: 'supgrp-probe', day: 5, month, year, hour, gender: 'nam' });
        if (year <= 1985) {
          probe({ name: 'supgrp-probe', day: 5, month, year, hour, gender: 'nu' });
        }
      }
    }
  }
  for (let day = 1; day <= 28; day++) {
    for (let hour = 0; hour < 24; hour += 2) {
      probe({ name: 'supgrp-probe', day, month: 3, year: 1988, hour, gender: 'nam' });
      probe({ name: 'supgrp-probe', day, month: 3, year: 1988, hour, gender: 'nu' });
    }
  }

  const verificationByPair = {};
  let mismatchCount = 0;
  for (const [key, entry] of Object.entries(SUPGRP_COHOST_REACHABILITY_GEOMETRY)) {
    const obsCohosts = [...observed[key].cohosts].sort((a, b) => a - b);
    const obsDeltas = [...observed[key].deltas].sort((a, b) => a - b);
    const cohostsMatch = JSON.stringify(obsCohosts) === JSON.stringify(entry.reachableCohostBranches);
    const deltasMatch = JSON.stringify(obsDeltas) === JSON.stringify(entry.reachableBranchDeltas);
    if (!cohostsMatch || !deltasMatch) mismatchCount += 1;
    verificationByPair[key] = {
      cohostsMatch,
      deltasMatch,
      observedCohostBranches: obsCohosts,
      observedBranchDeltas: obsDeltas,
    };
  }

  return {
    mismatchCount,
    totalPairsVerified: Object.keys(SUPGRP_COHOST_REACHABILITY_GEOMETRY).length,
    verificationByPair,
  };
}

function buildOdH5AndSupGrpAuditSpec(batches) {
  const auditedUnits = [];
  let failureCount = 0;

  for (const b of batches) {
    for (const c of b.pkg.candidates || []) {
      if (c.palace !== 'tu_tuc' && c.palace !== 'phu_mau') continue;
      const relationNoticeVi = c.editorial?.relationNoticeVi;
      const secErr = sectionNoticeProblem({ palace: c.palace, relationNoticeVi });
      const j2604Err = j2_604NoticeProblem({
        starId: c.unitId,
        contentDigest: 'none',
        publicContent: { palace: c.palace, relationNoticeVi },
      });
      const passed = secErr === null && j2604Err === null;
      if (!passed) failureCount += 1;
      auditedUnits.push({
        batchGroup: b.group,
        batchId: b.batchId,
        unitId: c.unitId,
        palace: c.palace,
        cell: c.cell,
        sectionNoticeProblem: secErr,
        j2_604NoticeProblem: j2604Err,
        passed,
      });
    }
  }

  const engineVerification = verifySupGrpGeometryAgainstEngine();

  return {
    schema: 'b3.wave8-od-h5-and-supgrp-audit/1',
    status: 'DRAFT_PENDING_OWNER_DECISION_INERT',
    governance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registrationStatus: 'NOT_REGISTERED',
      interpretationAllowed: false,
      runtimeAuthoritySimulated: false,
    },
    odH5Audit: {
      totalBatchesScanned: batches.length,
      totalTuTucAndPhuMauUnits: auditedUnits.length,
      tuTucCount: auditedUnits.filter((u) => u.palace === 'tu_tuc').length,
      phuMauCount: auditedUnits.filter((u) => u.palace === 'phu_mau').length,
      missingNoticeCount: failureCount,
      allPassed: failureCount === 0,
      units: auditedUnits,
    },
    supGrpReachabilityAudit: {
      contract: SUPGRP_CONTRACT,
      decisionKey: SUPGRP_DECISION_KEY,
      allowedPairCount: SUPGRP_ALLOWED_PAIRS.length,
      neverCohostPairCount: SUPGRP_NEVER_COHOST_PAIRS.length,
      totalCanonicalPairs: Object.keys(SUPGRP_COHOST_REACHABILITY_GEOMETRY).length,
      engineVerification,
      geometry: SUPGRP_COHOST_REACHABILITY_GEOMETRY,
    },
  };
}

export function buildWave8BlockerDocs(repoRoot = DEFAULT_REPO_ROOT) {
  const pinned = buildPinnedSources(repoRoot);
  const batches = collectAllBatches(repoRoot);
  const j2Data = readLfLines(repoRoot, PINNED_SOURCE_PATHS.derivedJuan2);
  const j3Data = readLfLines(repoRoot, PINNED_SOURCE_PATHS.derivedJuan3);
  const collations = readJson(repoRoot, PINNED_SOURCE_PATHS.primaryCollations);

  const costarScan = collectDeclaredCostarUnits(repoRoot, batches, j2Data);
  const j2596Witnesses = findJ2596MixedCostarWitnesses();

  return {
    pinned,
    specs: {
      [`${WAVE8_BLOCKER_REL_DIR}/OD-SUP-J3-COMPOUND-PALACE-01.spec.v1.json`]: buildJ3CompoundSpec(
        repoRoot,
        pinned,
        batches,
        j3Data,
        collations,
      ),
      [`${WAVE8_BLOCKER_REL_DIR}/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`]: buildP3CostarsSpec(
        pinned,
        j2Data,
        costarScan,
        j2596Witnesses,
      ),
      [`${WAVE8_BLOCKER_REL_DIR}/OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json`]: buildSupBrExtAddendumSpec(
        repoRoot,
        pinned,
        batches,
      ),
      [`${WAVE8_BLOCKER_REL_DIR}/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`]: buildDauQuanD7Spec(
        repoRoot,
        pinned,
        batches,
        j2Data,
      ),
      [`${WAVE8_BLOCKER_REL_DIR}/OD-H5-AND-SUPGRP-AUDIT.v1.json`]: buildOdH5AndSupGrpAuditSpec(batches),
    },
  };
}

export function serializeDeterministicJson(obj) {
  return `${JSON.stringify(obj, null, 2)}\n`;
}

export function writeWave8BlockerDocs(repoRoot = DEFAULT_REPO_ROOT) {
  const { specs } = buildWave8BlockerDocs(repoRoot);
  const written = [];
  for (const [relPath, obj] of Object.entries(specs)) {
    const absPath = path.join(repoRoot, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const serialized = serializeDeterministicJson(obj);
    fs.writeFileSync(absPath, serialized, 'utf8');
    written.push({ path: relPath, lfSha256: sha256Text(serialized) });
  }
  return written;
}

export function verifyWave8BlockerDocs(repoRoot = DEFAULT_REPO_ROOT) {
  const errors = [];
  const { specs } = buildWave8BlockerDocs(repoRoot);

  for (const [relPath, expectedObj] of Object.entries(specs)) {
    const absPath = path.join(repoRoot, relPath);
    if (!fs.existsSync(absPath)) {
      errors.push(`Missing JSON spec: ${relPath}`);
      continue;
    }
    const raw = fs.readFileSync(absPath, 'utf8');
    if (raw.includes('\r')) errors.push(`${relPath} contains CR (\\r)`);
    if (!raw.endsWith('\n') || raw.endsWith('\n\n')) {
      errors.push(`${relPath} must end with single LF`);
    }
    const expectedRaw = serializeDeterministicJson(expectedObj);
    if (raw !== expectedRaw) {
      errors.push(`${relPath} byte mismatch vs live repository inputs (run --write)`);
    }
  }

  for (const relMd of WAVE8_MD_FILES) {
    const absMd = path.join(repoRoot, relMd);
    if (!fs.existsSync(absMd)) {
      errors.push(`Missing markdown doc: ${relMd}`);
      continue;
    }
    const rawMd = fs.readFileSync(absMd, 'utf8');
    if (rawMd.includes('\r')) errors.push(`${relMd} contains CR (\\r)`);
    if (!rawMd.endsWith('\n') || rawMd.endsWith('\n\n')) {
      errors.push(`${relMd} must end with single LF`);
    }
    const brokenLinks = checkMarkdownFile(absMd, repoRoot);
    if (brokenLinks.length > 0) {
      errors.push(`${relMd} has broken markdown links: ${JSON.stringify(brokenLinks)}`);
    }
  }

  const h5Spec = specs[`${WAVE8_BLOCKER_REL_DIR}/OD-H5-AND-SUPGRP-AUDIT.v1.json`];
  if (!h5Spec.odH5Audit.allPassed) {
    errors.push(`OD-H5 audit failed (${h5Spec.odH5Audit.missingNoticeCount} missing notices)`);
  }
  if (h5Spec.supGrpReachabilityAudit.engineVerification.mismatchCount !== 0) {
    errors.push('SUPGRP engine reachability verification mismatch');
  }
  const dqSpec = specs[`${WAVE8_BLOCKER_REL_DIR}/DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json`];
  if (dqSpec.empirical12x12Proof.engineMismatchCount !== 0) {
    errors.push('Dau Quan natal engine formula mismatch');
  }

  return Object.freeze({
    ok: errors.length === 0,
    errors: Object.freeze(errors),
    summary: Object.freeze({
      jsonSpecsVerified: Object.keys(specs).length,
      mdFilesVerified: WAVE8_MD_FILES.length,
      costarDeclaredUnits:
        specs[`${WAVE8_BLOCKER_REL_DIR}/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`].scannedCorpus
          .declaredCostarUnitCount,
      supBrCombinedCells:
        specs[`${WAVE8_BLOCKER_REL_DIR}/OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json`].countsDelta
          .combinedNonSupBrJ2Wave3Cells,
      dauQuanClauses: dqSpec.nonMenhClauseCount,
      odH5TotalUnits: h5Spec.odH5Audit.totalTuTucAndPhuMauUnits,
      supGrpPairs: h5Spec.supGrpReachabilityAudit.totalCanonicalPairs,
    }),
  });
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const mode = process.argv.includes('--write') ? 'write' : 'check';
  if (mode === 'write') {
    const written = writeWave8BlockerDocs(DEFAULT_REPO_ROOT);
    console.log('WROTE wave8 blocker specs:', JSON.stringify(written, null, 2));
  } else {
    const res = verifyWave8BlockerDocs(DEFAULT_REPO_ROOT);
    if (!res.ok) {
      console.error('FAIL build-and-verify:', JSON.stringify(res.errors, null, 2));
      process.exit(1);
    }
    console.log('OK build-and-verify:', JSON.stringify(res.summary));
  }
}
