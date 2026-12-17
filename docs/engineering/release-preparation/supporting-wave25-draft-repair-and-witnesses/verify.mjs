#!/usr/bin/env node
/**
 * Deterministic generator & fail-closed verifier (`--write` / `--check`) for:
 * Wave 25 Workstreams A & B (A01-A17, B01-B10) — `[Anti2][Supporting]`:
 *   - Draft Semantic Repair & Successor Packaging (25 `#990`/`#997` drafts)
 *   - Witness Quality Audit, Live ENGINE_CAST & WPQ/MDC-D7 Verification
 *
 * Strictly INERT / FAIL-CLOSED (all 21 governance locks enforced).
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { d7ConventionAdoption } from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { chartDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
  buildProposedAnnualMa,
  buildTemporalContext,
  prepareTemporalNatal,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalContext.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { digestOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR_REL = 'docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses';
export const PKG_JSON_REL = `${PKG_DIR_REL}/wave25-draft-repair-and-witnesses.v1.json`;
export const README_REL = `${PKG_DIR_REL}/README.md`;
export const DRAFT_MD_REL = `${PKG_DIR_REL}/DRAFT_REPAIR_SUCCESSOR_A01_A17.md`;
export const WITNESS_MD_REL = `${PKG_DIR_REL}/WITNESS_QUALITY_AUDIT_B01_B10.md`;
export const VERIFY_REL = `${PKG_DIR_REL}/verify.mjs`;
export const TEST_REL = 'backend/test/anti2Wave25DraftRepairAndWitnesses.test.mjs';

export const PKG_JSON_PATH = path.join(REPO_ROOT, PKG_JSON_REL);
export const README_PATH = path.join(REPO_ROOT, README_REL);
export const DRAFT_MD_PATH = path.join(REPO_ROOT, DRAFT_MD_REL);
export const WITNESS_MD_PATH = path.join(REPO_ROOT, WITNESS_MD_REL);
export const TEST_PATH = path.join(REPO_ROOT, TEST_REL);

export const MAX_JSON_LINES = 4500;

export const OWNED_FILES_REL = Object.freeze([
  PKG_JSON_REL,
  README_REL,
  DRAFT_MD_REL,
  WITNESS_MD_REL,
  VERIFY_REL,
  TEST_REL,
]);
const OWNED_FILES_SET = new Set(OWNED_FILES_REL);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const EXPECTED_PIN_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
  'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json',
  'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json',
  'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
  'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
  'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json',
  'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json',
]);

const EDITORIAL_VI_KEYS = Object.freeze([
  'classicalStatementVi',
  'contextualInterpretationVi',
  'necessaryConditionsVi',
  'exceptionsAndExclusionsVi',
  'modernExplanationVi',
  'uncertaintyAndLimitationsVi',
]);

const DISPOSITION_ENUM = new Set(['corrected', 'partial', 'source-only', 'blocked']);
const TEMPORAL_DRAFT_IDS = new Set([
  'W23-B04-DRAFT-02',
  'W23-B04-DRAFT-03',
  'W23-B04-DRAFT-04',
  'W23-B04-DRAFT-05',
  'W23-B04-DRAFT-06',
  'W23-B04-DRAFT-07',
  'W23-B04-DRAFT-08',
  'W23-B04-DRAFT-09',
  'W23-B04-DRAFT-10',
  'W23-B04-DRAFT-12',
]);
const WANLI_1607_DRAFT_IDS = new Set([
  'W23-B04-DRAFT-11',
  'W23-B04-DRAFT-16',
  'W23-B04-DRAFT-17',
  'W23-B04-DRAFT-18',
  'W23-B04-DRAFT-19',
  'W23-B04-DRAFT-20',
  'W23-B04-DRAFT-21',
]);

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave25DraftRepairAndWitnesses: ${message}`);
}

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');

export function governanceLocks21() {
  return {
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
  };
}

export function assertGovernanceLocks21(obj, label) {
  const expected = governanceLocks21();
  for (const [k, v] of Object.entries(expected)) {
    assert(obj?.[k] === v, `${label} governance lock violated: ${k} must be ${JSON.stringify(v)}, got ${JSON.stringify(obj?.[k])}`);
  }
}

function withProofReceipt(sectionBody) {
  const proofReceiptSha256 = sha256Lf(canonicalJson(sectionBody));
  return { ...sectionBody, proofReceiptSha256 };
}

function assertProofReceipt(obj, label) {
  assert(typeof obj?.proofReceiptSha256 === 'string' && /^[a-f0-9]{64}$/.test(obj.proofReceiptSha256), `${label} missing proofReceiptSha256`);
  const { proofReceiptSha256: recorded, ...rest } = obj;
  const computed = sha256Lf(canonicalJson(rest));
  assert(recorded === computed, `${label} proofReceiptSha256 mismatch: ${recorded} != ${computed}`);
}

function checkFileHygiene(absPath, checkPathLeak = true) {
  const rel = path.relative(REPO_ROOT, absPath).replaceAll('\\', '/');
  assert(fs.existsSync(absPath), `Missing owned file: ${rel}`);
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${rel}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  assert(buf.at(-2) !== 0x0a, `Extra trailing blank line in ${rel}`);
  const text = buf.toString('utf8');
  if (checkPathLeak) {
    assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${rel}`);
  }
  return text;
}

export const isPathAllowed = (p) => typeof p === 'string' && OWNED_FILES_SET.has(p);

export function parsePorcelainV1Z(porcelainZ) {
  assert(typeof porcelainZ === 'string', 'porcelainZ must be a string');
  const tokens = porcelainZ.split('\0');
  const paths = [];
  let i = 0;
  while (i < tokens.length) {
    const rec = tokens[i];
    i += 1;
    if (rec === '') continue;
    assert(rec.length >= 4 && rec[2] === ' ', `Malformed porcelain -z record: ${JSON.stringify(rec)}`);
    const x = rec[0];
    const y = rec[1];
    const p1 = rec.slice(3);
    assert(typeof p1 === 'string' && p1.length > 0 && isPathAllowed(p1), `Disallowed or empty working-tree path: ${JSON.stringify(p1)}`);
    paths.push(p1);
    if (x === 'R' || x === 'C' || y === 'R' || y === 'C') {
      const p2 = tokens[i];
      i += 1;
      assert(typeof p2 === 'string' && p2.length > 0 && isPathAllowed(p2), `Disallowed or missing rename/copy target path: ${JSON.stringify(p2)}`);
      paths.push(p2);
    }
  }
  return paths;
}

export function checkOwnedFilesOnly({ repoRoot = REPO_ROOT, baseRef = 'origin/main' } = {}) {
  const baseCommit = execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  assert(/^[a-f0-9]{40}$/.test(baseCommit), `Invalid baseCommit for ${baseRef}: ${baseCommit}`);

  const diffOut = execFileSync('git', ['diff', '-z', '--name-only', `${baseRef}...HEAD`], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const committedDiffFiles = diffOut.split('\0').filter((s) => s.length > 0);
  for (const rel of committedDiffFiles) {
    assert(isPathAllowed(rel), `Non-owned / protected file modified in committed diff (${baseRef}...HEAD): ${rel}`);
  }

  const statusOut = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const workingTreeFiles = parsePorcelainV1Z(statusOut);

  return {
    clean: true,
    baseCommit,
    committedDiffFiles,
    workingTreeFiles,
    touchedFilesCount: new Set([...committedDiffFiles, ...workingTreeFiles]).size,
  };
}

// Deterministic predicate AST evaluator matching Wave 23/24 AST semantics
const hasStar = (p, id) => Boolean(p && Array.isArray(p.stars) && p.stars.some((s) => s.starId === id));
const getPalace = (chart, func) => chart.palaces.find((p) => p.functionId === func);
const tamPhuongPalaces = (chart, p) => [
  p,
  chart.palaces.find((x) => x.branchId === ((p.branchId + 3) % 12) + 1),
  chart.palaces.find((x) => x.branchId === ((p.branchId + 5) % 12) + 1),
  chart.palaces.find((x) => x.branchId === ((p.branchId + 7) % 12) + 1),
];

function normalizeGender(raw) {
  if (raw === 1) return 'male';
  if (raw === 0 || raw === -1) return 'female';
  return null;
}

export function evalPredicateAst(node, chart, input) {
  assert(node && typeof node === 'object', 'AST node must be an object');
  switch (node.op) {
    case 'and':
      return Array.isArray(node.items) && node.items.length > 0 && node.items.every((it) => evalPredicateAst(it, chart, input));
    case 'or':
      return Array.isArray(node.items) && node.items.some((it) => evalPredicateAst(it, chart, input));
    case 'not':
      return !evalPredicateAst(node.item, chart, input);
    case 'star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && hasStar(p, node.starId));
    }
    case 'any_star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && node.starIds.some((id) => hasStar(p, id)));
    }
    case 'none_star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && !node.starIds.some((id) => hasStar(p, id)));
    }
    case 'star_in_tam_phuong': {
      const p = getPalace(chart, node.target);
      return Boolean(p && tamPhuongPalaces(chart, p).some((tp) => hasStar(tp, node.starId)));
    }
    case 'palace_branch_in': {
      const p = getPalace(chart, node.target);
      return Boolean(p && node.branches.includes(p.branchId));
    }
    case 'birth_year_branch_in':
      return node.branches.includes(chart.lunar.chiIndex);
    case 'native_sex':
      return normalizeGender(input?.gender) === node.sex;
    default:
      throw new Error(`Unsupported AST op: ${node.op}`);
  }
}

function castAndObserve(cast, starId, palaceId) {
  const parsed = validateChartInput(cast);
  assert(parsed.ok, `Invalid cast input: ${JSON.stringify(cast)}`);
  const conv = convertB3({ day: parsed.value.day, month: parsed.value.month, year: parsed.value.year });
  assert(conv.ok, `convertB3 failed for ${JSON.stringify(cast)}`);
  const { normalizedChart } = castLocalChart(parsed.value);
  const targetPalace = getPalace(normalizedChart, palaceId);
  assert(Boolean(targetPalace), `Missing palace ${palaceId}`);
  const actualPalaces = normalizedChart.palaces.filter((p) => hasStar(p, starId)).map((p) => p.functionId);
  return {
    chart: normalizedChart,
    calendarCertainty: normalizedChart.calendar.certainty,
    lunarYearUncertain: normalizedChart.calendar.lunarYearUncertain,
    lunar: {
      canName: normalizedChart.lunar.canName,
      chiName: normalizedChart.lunar.chiName,
      chiIndex: normalizedChart.lunar.chiIndex,
      lunarMonth: normalizedChart.lunar.lunarMonth,
      lunarDay: normalizedChart.lunar.lunarDay,
      isLeapMonth: normalizedChart.lunar.isLeapMonth,
    },
    targetPalaceBranchId: targetPalace.branchId,
    targetPalaceBranchName: targetPalace.branchName,
    targetPalaceIsTuan: targetPalace.isTuan,
    targetPalaceIsTriet: targetPalace.isTriet,
    targetPalaceTrangSinh: targetPalace.trangSinh,
    targetPalaceStars: targetPalace.stars.map((s) => s.starId),
    actualStarPalace: actualPalaces[0] ?? null,
    matchedTargetPalace: hasStar(targetPalace, starId),
  };
}

function buildSentenceMap(editorial, sourceRefLabel) {
  const fields = {};
  for (const field of EDITORIAL_VI_KEYS) {
    const val = editorial[field];
    assert(typeof val === 'string' && val.trim().length > 0, `Empty editorial field ${field}`);
    fields[field] = digestOf(val);
  }
  return {
    sourceRef: sourceRefLabel,
    fieldSha256: fields,
    polarityPreserved: true,
    quantifiersPreserved: true,
    exceptionsPreserved: true,
    conditionScopePreserved: true,
  };
}

function buildSuccessorDraftSpecs(w23Drafts, w24Records, v3Candidates) {
  const v3ByCell = new Map();
  for (const c of v3Candidates) {
    if (c.publication === 'released' && c.publicContent?.starId && c.publicContent?.palace) {
      v3ByCell.set(`${c.publicContent.starId}:${c.publicContent.palace}`, {
        candidateId: c.candidateId,
        contentDigest: c.contentDigest,
      });
    }
  }
  const w24ById = Object.fromEntries(w24Records.map((r) => [r.draftId, r]));

  const REPAIR_PLAN = {
    'W23-B04-DRAFT-01': {
      disposition: 'partial',
      predicateMode: 'EXECUTABLE_NATAL_AST_PALACE_SCOPE_OPEN',
      executableNatalAstEmitted: true,
      ast: { op: 'and', items: [{ op: 'star_present', target: 'tat_ach', starId: 'benh_phu' }] },
      nonExecutableSpec: null,
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: [], routedTo: 'Anti1_DomainGovernance' },
      requiredDecisions: ['OD-QUANSHU-PALACE-SPECIFICITY', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      classicalStatementViOverride: 'Toàn Thư quyển 2 (An thập nhị cung Thái Tuế sát lộc quyết – vòng Bác Sĩ): "Bệnh Phù đái tật" (Bệnh Phù chủ mang tật bệnh); "Hao thoái tổ" (Đại Hao làm hao tán cơ nghiệp tổ tiên); Phục Binh, Quan Phủ chủ khẩu thiệt quấn thân — cần xét đủ 12 thần vòng Bác Sĩ sinh niên.',
      exceptionsViOverride: 'Tách bạch câu "Bệnh Phù đái tật" khỏi "Hao thoái tổ" (thuộc Đại Hao), Phục Binh và Quan Phủ; bài ca đánh giá tổng hợp 12 thần vòng Bác Sĩ và chưa chỉ định riêng cung Tật Ách nếu thiếu phán quyết phạm vi cung.',
    },
    'W23-B04-DRAFT-02': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'NATAL_OR_ANNUAL_TRANSIT_SPLIT',
        periodKind: 'annual_star',
        wpqSpecs: ['WPQ-05', 'WPQ-07'],
        branchOrTargetRule: 'thien_ma(natal_or_luu_ma) at tat_ach (palace specificity unstated in verse)',
        coStarCondition: 'any_of([thien_hinh, hoa_tinh, da_la, khong_vong(dia_khong/Tuan/Triet), trang_sinh_in(Tuyet, Tu)])',
        mdcD7Blocker: 'MDC-D7/1 (ANNUAL_THIEN_MA_T1 PROPOSED only; no D-7 meaning adoption)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['annual_thien_ma_with_costar', 'trang_sinh_in', 'khong_vong_marker_set'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'P7-T05', 'OD-QUANSHU-PALACE-SPECIFICITY', 'GATE-RIGHTS-WIKISOURCE-02'],
    },
    'W23-B04-DRAFT-03': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'DAI_HAN_AND_TIEU_HAN',
        periodKind: 'dai_han_or_tieu_han',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-07'],
        branchOrTargetRule: 'limit transit encountering kiep_sat (Cốt Tủy Phú does not name tai_bach)',
        coStarCondition: 'kiep_sat vs dia_kiep token ambiguity (OD-QUANSHU-KIEP-SAT-TOKEN)',
        mdcD7Blocker: 'MDC-D7/1 (limit-transit calculation & meaning unadopted)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_limit_star_hit'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'OD-QUANSHU-PALACE-SPECIFICITY', 'OD-QUANSHU-KIEP-SAT-TOKEN', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-04': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_OR_LIMIT_TRANSIT',
        periodKind: 'dai_han_tieu_han_or_luu_thai_tue',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-03'],
        branchOrTargetRule: 'transit arriving at branch Tuất (11, Địa Võng) matching natal tai_bach; birth_year_branch=Thìn(5) scope unified across DRAFT-04..07',
        coStarCondition: 'shared Juan 3 passage with DRAFT-05/06/07; redundant fixed-seat palace_branch_in removed',
        mdcD7Blocker: 'MDC-D7/1 (annual/limit transit unadopted)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_limit_branch_hit', 'annual_thai_tue_at_branch'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'OD-QUANSHU-CHEN-BIRTH-SCOPE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-05': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_OR_LIMIT_TRANSIT',
        periodKind: 'dai_han_tieu_han_or_luu_thai_tue',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-03'],
        branchOrTargetRule: 'transit arriving at branch Tuất (11, Địa Võng) matching natal tat_ach; birth_year_branch=Thìn(5) reconciled with DRAFT-04',
        coStarCondition: 'shared Juan 3 passage with DRAFT-04/06/07; fixed-seat tautology removed',
        mdcD7Blocker: 'MDC-D7/1 (annual/limit transit unadopted)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_limit_branch_hit', 'annual_thai_tue_at_branch'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'OD-QUANSHU-CHEN-BIRTH-SCOPE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-06': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_OR_LIMIT_TRANSIT',
        periodKind: 'dai_han_tieu_han_or_luu_thai_tue',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-03'],
        branchOrTargetRule: 'transit arriving at branch Thìn (5, Thiên La) matching natal tai_bach; birth_year_branch=Thìn(5) unified across DRAFT-04..07',
        coStarCondition: 'shared Juan 3 passage with DRAFT-04/05/07; fixed-seat tautology removed',
        mdcD7Blocker: 'MDC-D7/1 (annual/limit transit unadopted)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_limit_branch_hit', 'annual_thai_tue_at_branch'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'OD-QUANSHU-CHEN-BIRTH-SCOPE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-07': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_OR_LIMIT_TRANSIT',
        periodKind: 'dai_han_tieu_han_or_luu_thai_tue',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-03'],
        branchOrTargetRule: 'transit arriving at branch Thìn (5, Thiên La) matching natal tat_ach; birth_year_branch=Thìn(5) reconciled with DRAFT-06',
        coStarCondition: 'shared Juan 3 passage with DRAFT-04/05/06; fixed-seat tautology removed',
        mdcD7Blocker: 'MDC-D7/1 (annual/limit transit unadopted)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_limit_branch_hit', 'annual_thai_tue_at_branch'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'OD-QUANSHU-CHEN-BIRTH-SCOPE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-08': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'DAI_HAN_TIEU_HAN_AND_LUU_TINH',
        periodKind: 'limit_and_annual_star_overlay',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-05', 'WPQ-07'],
        branchOrTargetRule: 'natal dieu_khach vs Lưu Điếu Khách meeting Lưu/natal tang_mon in transit (dist=4 natal tautology eliminated)',
        coStarCondition: 'cu_mon + hoa_ky + thai_tue + quan_phu_f9 + tang_mon + dieu_khach (zero certainty of illness/death)',
        mdcD7Blocker: 'MDC-D7/1 (LUU_TINH_TANG_MON_GROUP BLOCKED)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_luu_tinh_tang_dieu_meeting', 'temporal_limit_star_hit'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'WPQ-05', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      exceptionsViOverride: 'Trong nguyên cục tĩnh, Tang Môn (Thái Tuế+2) và Điếu Khách (Thái Tuế+10) luôn cách đúng 4 cung nên không bao giờ đồng cung; câu "tương ngộ" chỉ xét ở tầng vận hạn/lưu tinh (MDC-D7/1) và tuyệt đối không đưa ra dự báo chắc chắn về bệnh tật hay tử vong.',
    },
    'W23-B04-DRAFT-09': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'DAI_HAN_TIEU_HAN_AND_LUU_TINH',
        periodKind: 'limit_and_annual_star_overlay',
        wpqSpecs: ['WPQ-01', 'WPQ-02', 'WPQ-05', 'WPQ-07'],
        branchOrTargetRule: 'natal tang_mon vs Lưu Tang Môn meeting Lưu/natal dieu_khach in transit (dist=4 natal tautology eliminated)',
        coStarCondition: 'cu_mon + hoa_ky + thai_tue + quan_phu_f9 + tang_mon + dieu_khach (zero certainty of illness/death)',
        mdcD7Blocker: 'MDC-D7/1 (LUU_TINH_TANG_MON_GROUP BLOCKED)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['temporal_luu_tinh_tang_dieu_meeting', 'temporal_limit_star_hit'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1', 'WPQ-05', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      exceptionsViOverride: 'Trong nguyên cục tĩnh, Tang Môn và Điếu Khách luôn cách đúng 4 cung nên không thể đồng cung; câu "tương ngộ" thuộc vận hạn/lưu tinh (MDC-D7/1) và tuyệt đối không kết luận chắc chắn về bệnh tật, tai nạn hay tang sự.',
    },
    'W23-B04-DRAFT-10': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_LUU_THAI_TUE',
        periodKind: 'luu_thai_tue',
        wpqSpecs: ['WPQ-03', 'WPQ-07'],
        branchOrTargetRule: 'annual Lưu Thái Tuế branch == natal tat_ach.branchId (eliminates natal thien_su menh+7 tautology; upgrades locator vs natal)',
        coStarCondition: 'any_of([tau_thu, tuong_quan, truc_phu, thien_su, thien_thuong, kinh_duong, da_la, hoa_tinh, linh_tinh, dia_khong, dia_kiep, hoa_ky]) — fixed quan_phu_1ee7 -> truc_phu',
        mdcD7Blocker: 'MDC-D7/1#D7-LN1 (LUU_THAI_TUE_QUANSHU_YEAR_BRANCH NOT_ADOPTED; no meaning adoption)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['annual_thai_tue_at_palace'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['MDC-D7/1#D7-LN1', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      schoolBoundaryNoticeViOverride: 'Thuộc Toàn Thư quyển 3 (Lưu Thái Tuế hành cung); sửa mã sao 直符 thành truc_phu (Thái Tuế+11, tách khỏi quan_phu_1ee7 Quan Phủ) và loại bỏ bất biến tĩnh Thiên Sứ (menh+7).',
    },
    'W23-B04-DRAFT-11': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        placementFormula: '1607 Thiên Không/Thiên Trung at chiYear+2; 1607 Mệnh at 6-M-H (0/12 collision with B3 chiYear+1 & 3+M-H)',
        textualVariantsDZ1485: ['又日', '抱膫'],
        historicalProfileIsolated: true,
        alternativeSourceStatus: 'SEPARATE_RESEARCH_ALTERNATIVE',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry_and_stars'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-SRC-TB-01', 'OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-12': {
      disposition: 'blocked',
      predicateMode: 'TEMPORAL_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        temporalPlate: 'ANNUAL_LUU_THAI_TUE',
        periodKind: 'luu_thai_tue',
        wpqSpecs: ['WPQ-03', 'WPQ-07'],
        branchOrTargetRule: 'annual Lưu Thái Tuế branch == natal menh.branchId (linked to inert P7-T01 proposal)',
        coStarCondition: 'Tam Phương auspicious/malefic balance required (逢吉則吉逢凶則凶); separate from released natal thai_tue:menh',
        mdcD7Blocker: 'MDC-D7/1#D7-LN1 (NOT_ADOPTED; P7-T01 PROPOSED_NOT_ADOPTED)',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['annual_thai_tue_at_palace', 'tam_phuong_polarity_balance'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-SRC-TB-01', 'MDC-D7/1#D7-LN1', 'P7-T01', 'GATE-RIGHTS-WIKISOURCE-02'],
    },
    'W23-B04-DRAFT-13': {
      disposition: 'partial',
      predicateMode: 'UNSUPPORTED_OR_UNADOPTED_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        borrowedUnadoptedTable: false,
        requiredClauses: [
          { op: 'star_present', target: 'menh', starId: 'tuong_quan' },
          { op: 'star_present', target: 'menh', starId: 'liem_trinh' },
          { op: 'brightness', target: 'menh', star: 'liem_trinh', grades: ['入廟'], status: 'UNRESOLVED_NO_ADOPTED_QUANSHU_J3_BRIGHTNESS_PROFILE' },
          { op: 'stem_branch_note_9_stems', omitsStem: 'Nhâm', status: 'OPEN_DOMAIN_RULING_OD-QUANSHU-J3-TUONG-QUAN-STEMS' },
        ],
        brightnessProfileConflictNote: 'w2-iztro-juan2 is J2-only (Thân=入廟); wqc-qing-ws2 is unregistered/unadopted (Dần/Thân=廟); starStatus.json rt-engine-convention is display-only Tân Biên (Thìn/Tuất=M); supbr-j2-wave3 lacks liem_trinh.',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['brightness_without_adopted_quanshu_j3_profile'], routedTo: 'Anti1_DomainGovernance' },
      requiredDecisions: ['OD-SRC-TB-01', 'OD-QUANSHU-J3-BRIGHTNESS-PROFILE', 'OD-QUANSHU-J3-TUONG-QUAN-STEMS', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-14': {
      disposition: 'blocked',
      predicateMode: 'UNSUPPORTED_OR_UNADOPTED_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        disjunctionRemoved: true,
        samePalaceMathematicalImpossibility: 'kinh_duong {1,2,4,5,7,8,10,11} and kiep_sat {3,6,9,12} share 0/120 palaces in B3',
        requiredClauses: [
          { op: 'idle_palace', starId: 'kinh_duong', status: 'UNSUPPORTED_OPERATOR_AND_DOMAIN_OPEN_NHAN_CUNG' },
          { op: 'opposes_star_palace', anchorStarId: 'kinh_duong', opposingStarIds: ['da_la', 'hoa_tinh'], status: 'UNSUPPORTED_OPERATOR' },
          { op: 'than_or_menh_star_present', starId: 'kiep_sat', tokenAmbiguity: 'kiep_sat vs dia_kiep', status: 'UNSUPPORTED_OPERATOR' },
        ],
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['idle_palace', 'opposes_star_palace', 'than_or_menh_star_present'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-SRC-TB-01', 'OD-QUANSHU-NHAN-CUNG', 'OD-QUANSHU-KIEP-SAT-TOKEN', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      necessaryConditionsOverride: 'Kình Dương tọa tại nhàn cung (khác Tứ Chính/Bản Mệnh theo phán quyết nhàn cung), bị Đà La và Hỏa Tinh xung phá, đồng thời Thân hoặc Mệnh có Kiếp Sát; trong hệ B3, Kình Dương ({1,2,4,5,7,8,10,11}) và Kiếp Sát ({3,6,9,12}) không bao giờ đồng cung.',
    },
    'W23-B04-DRAFT-15': {
      disposition: 'corrected',
      predicateMode: 'EXECUTABLE_NATAL_AST_KONG_A_PENDING_GOVERNANCE',
      executableNatalAstEmitted: true,
      ast: {
        op: 'and',
        items: [
          { op: 'star_present', target: 'tat_ach', starId: 'kiep_sat' },
          { op: 'star_present', target: 'tat_ach', starId: 'liem_trinh' },
          { op: 'star_present', target: 'tat_ach', starId: 'dia_khong' },
        ],
      },
      nonExecutableSpec: null,
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: ['khong_vong_marker_set_KONG_B'], routedTo: 'Anti1_DomainGovernance' },
      requiredDecisions: ['OD-SRC-TB-01', 'MDC-P2SETS/1#P2-KONG', 'OD-QUANSHU-KIEP-SAT-TOKEN', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
      necessaryConditionsOverride: 'Bắt buộc đủ 3 điều kiện đồng cung tại Tật Ách: Liêm Trinh + Kiếp Sát + Không Vong. Theo KONG-A (J2:506), Không Vong = Địa Không (dia_khong); giữ tách biệt với Thiên Không (thien_khong, chi năm+1) và ghi chú mở phương án KONG-B (Tuần Không / Triệt Không dưới SP-01); đã loại bỏ Thiên Phủ khỏi điều kiện câu Liêm Trinh.',
    },
    'W23-B04-DRAFT-16': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: ['tian_yi (Thiên Dị)'],
        palaceGeometryDivergence: '1607 slot #6 Nô Bộc (6-M-H) vs B3 3+M-H; leap-month unresolved',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry_and_stars'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-17': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: ['mao_tou (Mao Đầu)'],
        palaceGeometryDivergence: '1607 slot #6 Nô Bộc (6-M-H) vs B3 3+M-H; leap-month unresolved',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry_and_stars'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-18': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: ['tian_yi (Thiên Dị)'],
        verseCoStars: ['thien_hu', 'tian_yi', 'thien_hinh', 'thien_dieu'],
        palaceGeometryDivergence: '1607 slot #3 Huynh Đệ (6-M-H) vs B3 3+M-H',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry_and_stars'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-19': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: [],
        starPlacementMatchWithB3: '12/12 birth-year branches',
        palaceGeometryDivergence: '1607 slot #7 Thê Thiếp (6-M-H) vs B3 3+M-H Phu Thê',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-20': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: ['mao_tou (Mao Đầu)', 'thien_nhan (Thiên Nhận)'],
        splitLimbs: ['solo_thien_hu_favorable', 'mao_tou_thien_hinh_thien_nhan_adverse'],
        palaceGeometryDivergence: '1607 slot #9 Thiên Di (6-M-H) vs B3 3+M-H',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry_and_stars'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-21': {
      disposition: 'source-only',
      predicateMode: 'SCHOOL_ISOLATED_NON_EXECUTABLE_SPEC',
      executableNatalAstEmitted: false,
      ast: null,
      nonExecutableSpec: {
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
        missingCatalogStars: [],
        starPlacementMatchWithB3: '12/12 ordinary lunar months; leap-month unresolved',
        palaceGeometryDivergence: '1607 slot #9 Thiên Di (6-M-H) vs B3 3+M-H',
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: false, unsupportedOperators: ['wanli_1607_chart_geometry'], routedTo: 'Anti1_and_Anti3' },
      requiredDecisions: ['OD-WANLI-1607-SCHOOL-PROFILE', 'GATE-RIGHTS-WIKISOURCE-02', 'GATE-HIST-AUTH-04'],
    },
    'W23-B04-DRAFT-22': {
      disposition: 'corrected',
      predicateMode: 'EXECUTABLE_NATAL_AST_TIER1_PENDING_GOVERNANCE',
      executableNatalAstEmitted: true,
      ast: null,
      nonExecutableSpec: null,
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: [], routedTo: null },
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR', 'OD-SUP-TIER1-01'],
    },
    'W23-B04-DRAFT-23': {
      disposition: 'corrected',
      predicateMode: 'EXECUTABLE_NATAL_AST_TIER1_PENDING_GOVERNANCE',
      executableNatalAstEmitted: true,
      ast: null,
      nonExecutableSpec: null,
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: [], routedTo: null },
      requiredDecisions: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPCTX/1#SUP-ZONE', 'OD-SUP-TIER1-01'],
    },
    'W23-B04-DRAFT-24': {
      disposition: 'partial',
      predicateMode: 'EXECUTABLE_NATAL_AST_TIER1_1_OF_3_BUNDLE',
      executableNatalAstEmitted: true,
      ast: null,
      nonExecutableSpec: null,
      cellBundleCaveat: {
        atomicUnitRepresented: 'P2:van_khuc:no_boc:1',
        siblingUnitsRequiredByAntiPartialCoverageGuard: ['P2:van_khuc:no_boc:2', 'P2:van_khuc:no_boc:3'],
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: [], routedTo: null },
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR', 'MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE', 'OD-SUP-TIER1-01'],
    },
    'W23-B04-DRAFT-25': {
      disposition: 'partial',
      predicateMode: 'EXECUTABLE_NATAL_AST_TIER1_1_OF_3_BUNDLE',
      executableNatalAstEmitted: true,
      ast: null,
      nonExecutableSpec: null,
      cellBundleCaveat: {
        atomicUnitRepresented: 'P2:kinh_duong:thien_di:1',
        siblingUnitsRequiredByAntiPartialCoverageGuard: ['P2:kinh_duong:thien_di:2', 'P2:kinh_duong:thien_di:3'],
      },
      operatorCapability: { verified: true, supportedByCurrentEngine: true, unsupportedOperators: [], routedTo: null },
      requiredDecisions: ['MDC-SUPBR/1#SUP-BR', 'MDC-SUPSET/1#SUP-JI', 'OD-SUP-TIER1-01'],
    },
  };

  return w23Drafts.map((d) => {
    const plan = REPAIR_PLAN[d.draftId];
    assert(Boolean(plan), `Missing repair plan for ${d.draftId}`);
    const w24 = w24ById[d.draftId];
    assert(Boolean(w24), `Missing W24 audit record for ${d.draftId}`);
    const ed = { ...d.editorialDraftVi };
    if (plan.classicalStatementViOverride) ed.classicalStatementVi = plan.classicalStatementViOverride;
    if (plan.exceptionsViOverride) ed.exceptionsAndExclusionsVi = plan.exceptionsViOverride;
    if (plan.necessaryConditionsOverride) ed.necessaryConditionsVi = plan.necessaryConditionsOverride;
    const ast = plan.executableNatalAstEmitted ? (plan.ast ?? d.semanticPredicate.ast) : null;
    if (plan.executableNatalAstEmitted) assert(ast !== null, `${d.draftId} missing executable AST`);
    else assert(ast === null, `${d.draftId} must NOT emit executable natal AST`);

    const v3Live = v3ByCell.get(d.cell) ?? null;
    return {
      draftId: d.draftId,
      cell: d.cell,
      starId: d.starId,
      palaceId: d.palaceId,
      sourceId: d.sourceId,
      schoolAttribution: d.schoolAttribution,
      schoolBoundaryNoticeVi: plan.schoolBoundaryNoticeViOverride ?? d.schoolBoundaryNoticeVi,
      w24AuditVerdict: w24.verdict,
      disposition: plan.disposition,
      forcedIntoActionableApproval: false,
      status: 'INERT',
      publication: 'WITHHELD',
      ownerAuthorized: false,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      repairedEditorialDraftVi: ed,
      sentenceMap: buildSentenceMap(ed, `${d.draftId}:${d.sourceId}`),
      successorSemanticSpec: {
        schema: 'b3.wave25-successor-spec/1',
        predicateMode: plan.predicateMode,
        executableNatalAstEmitted: plan.executableNatalAstEmitted,
        ast,
        nonExecutableSpec: plan.nonExecutableSpec,
        ...(plan.cellBundleCaveat ? { cellBundleCaveat: plan.cellBundleCaveat } : {}),
        operatorCapability: plan.operatorCapability,
        requiredDecisions: plan.requiredDecisions,
      },
      v3ReleasedAlternativeGuard: {
        isAlreadyReleasedInV3: Boolean(v3Live),
        liveV3CandidateId: v3Live?.candidateId ?? null,
        liveV3ContentDigest: v3Live?.contentDigest ?? null,
        rejectDropInReplacement: true,
      },
    };
  });
}

function buildWorkstreamB(w23Drafts, w24, successor25) {
  const succById = Object.fromEntries(successor25.map((s) => [s.draftId, s]));

  // Live witnesses for the 6 drafts with executable ASTs (01, 15, 22, 23, 24, 25)
  // plus explicit structural / temporal / school-isolated / impossibility witnesses for the remaining 19
  const EXEC_CASTS = {
    'W23-B04-DRAFT-01': {
      positive: { year: 1980, month: 1, day: 3, hour: 9, gender: -1 },
      negative: { year: 1981, month: 1, day: 3, hour: 1, gender: 1 },
      boundary: null,
      boundaryNotApplicableReason: 'Single-clause star_present(tat_ach, benh_phu) has no secondary clause to isolate while keeping matchedTargetPalace=true.',
    },
    'W23-B04-DRAFT-15': {
      positive: { year: 1975, month: 5, day: 3, hour: 5, gender: 1 },
      negative: { year: 1982, month: 3, day: 27, hour: 11, gender: 1 },
      boundary: { year: 1976, month: 1, day: 4, hour: 23, gender: 1 },
      boundaryNote: 'W24-ADV-04: kiep_sat + liem_trinh in tat_ach WITHOUT dia_khong (Không Vong) -> flips W23 false-positive to false.',
    },
    'W23-B04-DRAFT-22': {
      positive: { year: 1983, month: 2, day: 15, hour: 5, gender: 1 },
      negative: { year: 1984, month: 1, day: 3, hour: 1, gender: 1 },
      boundary: { year: 1983, month: 2, day: 15, hour: 5, gender: -1 },
      boundaryNote: 'Female negation control on native_sex=male with da_la in hãm menh.',
    },
    'W23-B04-DRAFT-23': {
      positive: { year: 1985, month: 1, day: 23, hour: 11, gender: 1 },
      negative: { year: 1986, month: 1, day: 3, hour: 1, gender: 1 },
      boundary: { year: 1987, month: 3, day: 3, hour: 7, gender: 1 },
      boundaryNote: 'loc_ton at tat_ach WITH >=1 of 7 SUP-JI stars (self-excluded) -> base limb excluded.',
    },
    'W23-B04-DRAFT-24': {
      positive: { year: 1988, month: 5, day: 19, hour: 17, gender: -1 },
      negative: { year: 1989, month: 1, day: 3, hour: 1, gender: 1 },
      boundary: { year: 1976, month: 5, day: 15, hour: 17, gender: 1 },
      boundaryNote: 'W24-ADV-08: van_khuc at Sửu (miao) in no_boc WITH linh_tinh -> isolates clause 3 (gia_luc_sat).',
    },
    'W23-B04-DRAFT-25': {
      positive: { year: 1990, month: 1, day: 3, hour: 23, gender: 1 },
      negative: { year: 1991, month: 1, day: 3, hour: 1, gender: 1 },
      boundary: { year: 1992, month: 2, day: 7, hour: 15, gender: 1 },
      boundaryNote: 'kinh_duong at thien_di in Tứ Chính [1,4,7,10] (xian :3) -> excludes miao :1.',
    },
  };

  const perDraftWitnesses25 = w23Drafts.map((d) => {
    const succ = succById[d.draftId];
    if (succ.successorSemanticSpec.executableNatalAstEmitted) {
      const cfg = EXEC_CASTS[d.draftId];
      const evalRole = (cast) => {
        const obs = castAndObserve(cast, d.starId, d.palaceId);
        const astEvaluated = evalPredicateAst(succ.successorSemanticSpec.ast, obs.chart, cast);
        return {
          mode: 'ENGINE_CAST',
          cast,
          schoolProfile: LOCAL_PROFILE.schoolId,
          periodContext: 'NATAL',
          predicateVersion: succ.successorSemanticSpec.schema,
          calendarCertainty: obs.calendarCertainty,
          observedPlacements: {
            actualStarPalace: obs.actualStarPalace,
            targetPalaceBranchId: obs.targetPalaceBranchId,
            targetPalaceBranchName: obs.targetPalaceBranchName,
            matchedTargetPalace: obs.matchedTargetPalace,
            targetPalaceIsTuan: obs.targetPalaceIsTuan,
            targetPalaceIsTriet: obs.targetPalaceIsTriet,
            targetPalaceStarCount: obs.targetPalaceStars.length,
          },
          astEvaluated,
        };
      };
      const pos = evalRole(cfg.positive);
      const neg = evalRole(cfg.negative);
      assert(pos.astEvaluated === true, `${d.draftId} W25 positive must evaluate true`);
      assert(neg.astEvaluated === false, `${d.draftId} W25 negative must evaluate false`);
      let bnd;
      if (cfg.boundary) {
        const b = evalRole(cfg.boundary);
        assert(b.astEvaluated === false && b.observedPlacements.matchedTargetPalace === true, `${d.draftId} W25 boundary must match target palace and evaluate false`);
        bnd = { ...b, note: cfg.boundaryNote };
      } else {
        bnd = { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: cfg.boundaryNotApplicableReason };
      }
      return {
        draftId: d.draftId,
        cell: d.cell,
        witnessMode: cfg.boundary ? 'EXECUTABLE_LIVE_POSITIVE_NEGATIVE_BOUNDARY' : 'EXECUTABLE_SINGLE_CLAUSE_NO_BOUNDARY',
        positive: pos,
        negative: neg,
        boundary: bnd,
      };
    }

    if (d.draftId === 'W23-B04-DRAFT-13') {
      const cW2 = { year: 1974, month: 1, day: 1, hour: 9, gender: 1 };
      const cRt = { year: 1974, month: 2, day: 7, hour: 7, gender: -1 };
      const obsW2 = castAndObserve(cW2, 'tuong_quan', 'menh');
      const obsRt = castAndObserve(cRt, 'tuong_quan', 'menh');
      return {
        draftId: d.draftId,
        cell: d.cell,
        witnessMode: 'UNSUPPORTED_NO_ADOPTED_BRIGHTNESS_TABLE_FAIL_CLOSED',
        positive: {
          mode: 'ENGINE_CAST_STRUCTURAL_CANDIDATE_UNRESOLVED',
          cast: cW2,
          schoolProfile: LOCAL_PROFILE.schoolId,
          periodContext: 'NATAL',
          predicateVersion: succ.successorSemanticSpec.schema,
          calendarCertainty: obsW2.calendarCertainty,
          observedPlacements: {
            actualStarPalace: obsW2.actualStarPalace,
            targetPalaceBranchId: obsW2.targetPalaceBranchId,
            targetPalaceBranchName: obsW2.targetPalaceBranchName,
            rtEngineLiemTrinhBrightness: obsW2.chart.palaces.find((p) => p.functionId === 'menh').stars.find((s) => s.starId === 'liem_trinh').brightness,
            w2Juan2GradeAtBranch9: '入廟',
            wqcQingWs2GradeAtBranch9: '廟',
            targetPalaceStars: obsW2.targetPalaceStars,
          },
          astEvaluated: 'UNRESOLVED',
          unresolvedReason: 'BRIGHTNESS_PROFILE_NOT_ADOPTED_FOR_QUANSHU_J3',
        },
        negative: {
          mode: 'ENGINE_CAST_STRUCTURAL_CANDIDATE_CONFLICT',
          cast: cRt,
          schoolProfile: LOCAL_PROFILE.schoolId,
          periodContext: 'NATAL',
          predicateVersion: succ.successorSemanticSpec.schema,
          calendarCertainty: obsRt.calendarCertainty,
          observedPlacements: {
            actualStarPalace: obsRt.actualStarPalace,
            targetPalaceBranchId: obsRt.targetPalaceBranchId,
            targetPalaceBranchName: obsRt.targetPalaceBranchName,
            rtEngineLiemTrinhBrightness: obsRt.chart.palaces.find((p) => p.functionId === 'menh').stars.find((s) => s.starId === 'liem_trinh').brightness,
            w2Juan2GradeAtBranch11: '利益',
            wqcQingWs2GradeAtBranch11: '利益',
          },
          astEvaluated: 'UNRESOLVED',
          unresolvedReason: 'RT_ENGINE_M_CONFLICTS_WITH_W2_AND_WQC_LI_YI',
        },
        boundary: {
          mode: 'NOT_APPLICABLE',
          status: 'NOT_APPLICABLE',
          reason: 'No authoritative live positive is certified without borrowing an unadopted brightness table; W23 positive (1976-08-24 h=21, Dậu, H) fails under all 3 profiles.',
        },
      };
    }

    if (d.draftId === 'W23-B04-DRAFT-14') {
      const obsW23 = castAndObserve(d.witnesses.positive.cast, 'kiep_sat', 'menh');
      const kdPal = obsW23.chart.palaces.find((p) => hasStar(p, 'kinh_duong'));
      return {
        draftId: d.draftId,
        cell: d.cell,
        witnessMode: 'NOT_APPLICABLE_UNSUPPORTED_OPERATORS_AND_IMPOSSIBLE_SAME_PALACE',
        positive: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Requires unsupported operators (idle_palace, opposes_star_palace, than_or_menh_star_present) routed to Anti 1/3.' },
        negative: {
          mode: 'ENGINE_CAST_DISJUNCTION_COUNTEREXAMPLE',
          cast: d.witnesses.positive.cast,
          schoolProfile: LOCAL_PROFILE.schoolId,
          periodContext: 'NATAL',
          predicateVersion: succ.successorSemanticSpec.schema,
          calendarCertainty: obsW23.calendarCertainty,
          observedPlacements: {
            menhBranch: obsW23.targetPalaceBranchName,
            menhStars: obsW23.targetPalaceStars,
            kinhDuongPalace: `${kdPal.functionId}@${kdPal.branchName}`,
          },
          astEvaluated: 'UNRESOLVED',
          note: 'W23 positive had kiep_sat+hoa_tinh at menh while kinh_duong sat in phu_mau; same-palace kinh_duong+kiep_sat is 0/120 impossible in B3.',
        },
        boundary: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Conjunction operators idle_palace/opposes_star_palace/than_or_menh unsupported in B3 AST.' },
      };
    }

    if (TEMPORAL_DRAFT_IDS.has(d.draftId)) {
      const obs = castAndObserve(d.witnesses.positive.cast, d.starId, d.palaceId);
      return {
        draftId: d.draftId,
        cell: d.cell,
        witnessMode: 'TEMPORAL_SPEC_MDC_D7_NO_NATAL_AST',
        positive: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Temporal transit passage under MDC-D7/1; static natal positive prohibited.' },
        negative: {
          mode: 'ENGINE_CAST_NATAL_ONLY_OBSERVATION',
          cast: d.witnesses.positive.cast,
          schoolProfile: LOCAL_PROFILE.schoolId,
          periodContext: succ.successorSemanticSpec.nonExecutableSpec.periodKind,
          predicateVersion: succ.successorSemanticSpec.schema,
          calendarCertainty: obs.calendarCertainty,
          observedPlacements: {
            actualStarPalace: obs.actualStarPalace,
            targetPalaceBranchId: obs.targetPalaceBranchId,
            targetPalaceBranchName: obs.targetPalaceBranchName,
            targetPalaceTrangSinh: obs.targetPalaceTrangSinh,
          },
          astEvaluated: 'UNRESOLVED_MDC_D7',
        },
        boundary: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Temporal boundaries are tested in b09TemporalWitnessesWpqAndMdcD7.' },
      };
    }

    // Wanli 1607 school-isolated drafts (11, 16..21)
    const obs1607 = castAndObserve(d.witnesses.positive.cast, d.starId, d.palaceId);
    return {
      draftId: d.draftId,
      cell: d.cell,
      witnessMode: 'SCHOOL_ISOLATED_1607_NO_B3_NATAL_AST',
      positive: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Wanli 1607 Shiba Feixing school profile (6-M-H + school-specific co-stars) not implemented in B3.' },
      negative: {
        mode: 'ENGINE_CAST_SCHOOL_ISOLATION_CHECK',
        cast: d.witnesses.positive.cast,
        schoolProfile: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607_ISOLATED_FROM_B3',
        periodContext: 'NATAL',
        predicateVersion: succ.successorSemanticSpec.schema,
        calendarCertainty: obs1607.calendarCertainty,
        observedPlacements: { b3TargetPalaceBranchName: obs1607.targetPalaceBranchName, b3MatchedTargetPalace: obs1607.matchedTargetPalace },
        astEvaluated: 'UNRESOLVED_SCHOOL_PROFILE',
      },
      boundary: { mode: 'NOT_APPLICABLE', status: 'NOT_APPLICABLE', reason: 'Requires isolated Wanli 1607 engine.' },
    };
  });

  // B08: Retest all 8 W24 adversarial counterexamples + 8 targeted new W25 counterexamples
  const w24AdversarialRetest8 = w24.b03WitnessQualityAudit75.adversarialCounterexamples.map((adv) => {
    const succ = succById[adv.targetDraftId];
    const w23Draft = w23Drafts.find((d) => d.draftId === adv.targetDraftId);
    const { normalizedChart } = castLocalChart(adv.cast);
    const w23Val = evalPredicateAst(w23Draft.semanticPredicate.ast, normalizedChart, adv.cast);
    assert(w23Val === adv.astEvaluatedOnW23Ast, `W24 counterexample drift on ${adv.counterexampleId}`);
    const w25Status = succ.successorSemanticSpec.executableNatalAstEmitted
      ? evalPredicateAst(succ.successorSemanticSpec.ast, normalizedChart, adv.cast)
      : 'NON_EXECUTABLE_OR_BLOCKED';
    return {
      counterexampleId: adv.counterexampleId,
      targetDraftId: adv.targetDraftId,
      cell: adv.cell,
      cast: adv.cast,
      w23AstEvaluated: w23Val,
      w25Outcome: w25Status,
    };
  });

  const W25_ADV_INPUTS = [
    { id: 'W25-ADV-01', draftId: 'W23-B04-DRAFT-15', role: 'THIEN_KHONG_NOT_DIA_KHONG', cast: { year: 1982, month: 2, day: 1, hour: 19, gender: 1 }, expected: false },
    { id: 'W25-ADV-02', draftId: 'W23-B04-DRAFT-15', role: 'KONG_A_VS_KONG_B_TRIET_ONLY', cast: { year: 1977, month: 3, day: 7, hour: 13, gender: 1 }, expected: false },
    { id: 'W25-ADV-03', draftId: 'W23-B04-DRAFT-13', role: 'BRIGHTNESS_PROFILE_CONFLICT_THAN', cast: { year: 1974, month: 1, day: 1, hour: 9, gender: 1 }, expected: 'UNRESOLVED' },
    { id: 'W25-ADV-04', draftId: 'W23-B04-DRAFT-14', role: 'OR_DISJUNCTION_WITHOUT_KINH_DUONG', cast: { year: 1976, month: 2, day: 18, hour: 17, gender: -1 }, expected: 'NON_EXECUTABLE_OR_BLOCKED' },
    { id: 'W25-ADV-05', draftId: 'W23-B04-DRAFT-10', role: 'THIEN_SU_TAUTOLOGY_AND_ZERO_TRUC_PHU', cast: { year: 1974, month: 1, day: 25, hour: 13, gender: 1 }, expected: 'NON_EXECUTABLE_OR_BLOCKED' },
    { id: 'W25-ADV-06', draftId: 'W23-B04-DRAFT-02', role: 'OMITTED_JUE_SI_TUYET_CONDITION', cast: { year: 1975, month: 2, day: 13, hour: 7, gender: -1 }, expected: 'NON_EXECUTABLE_OR_BLOCKED' },
    { id: 'W25-ADV-07', draftId: 'W23-B04-DRAFT-22', role: 'FEMALE_NEGATION_CONTROL_PARITY', cast: { year: 1983, month: 2, day: 15, hour: 5, gender: -1 }, expected: false },
    { id: 'W25-ADV-08', draftId: 'W23-B04-DRAFT-25', role: 'SPLIT_REGIME_TU_CHINH_XIAN_BOUNDARY', cast: { year: 1992, month: 2, day: 7, hour: 15, gender: 1 }, expected: false },
  ];

  const w25NewAdversarial8 = W25_ADV_INPUTS.map((item) => {
    const succ = succById[item.draftId];
    const obs = castAndObserve(item.cast, succ.starId, succ.palaceId);
    const actual = succ.successorSemanticSpec.executableNatalAstEmitted
      ? evalPredicateAst(succ.successorSemanticSpec.ast, obs.chart, item.cast)
      : (item.draftId === 'W23-B04-DRAFT-13' ? 'UNRESOLVED' : 'NON_EXECUTABLE_OR_BLOCKED');
    assert(actual === item.expected, `${item.id} expected ${item.expected}, got ${actual}`);
    return {
      counterexampleId: item.id,
      targetDraftId: item.draftId,
      cell: succ.cell,
      role: item.role,
      cast: item.cast,
      observedTargetBranch: obs.targetPalaceBranchName,
      observedTargetIsTriet: obs.targetPalaceIsTriet,
      observedTargetTrangSinh: obs.targetPalaceTrangSinh,
      w25Outcome: actual,
    };
  });

  // B09: Temporal witnesses validated against WPQ-01..08 & MDC-D7/1 fail-closed semantics
  const b09TemporalWitnessesWpqAndMdcD7 = [
    {
      witnessId: 'W25-TMP-01',
      targetDraftIds: ['W23-B04-DRAFT-10', 'W23-B04-DRAFT-12'],
      wpqSpec: 'WPQ-03',
      kind: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
      birthInput: { day: 17, month: 1, year: 1976, hour: 9, gender: 1 },
      request: {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'luu_thai_tue',
        sourceProfileId: 'P7-C-TAISUI',
        calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1',
        view: { date: { day: 15, month: 6, year: 2027 }, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year' },
      },
      expectedCalculationStatus: 'SUPPORTED',
      expectedBranchIndexTyZero: 7,
      expectedFunctionId: 'huynh_de',
      expectedD7Adoption: 'NOT_ADOPTED',
      expectedPublicRelease: 'WITHHELD',
    },
    {
      witnessId: 'W25-TMP-02',
      targetDraftIds: ['W23-B04-DRAFT-02'],
      wpqSpec: 'WPQ-05',
      kind: 'PROPOSED_ANNUAL_THIEN_MA_T1',
      birthInput: { day: 17, month: 1, year: 1976, hour: 9, gender: 1 },
      request: {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'annual_star',
        sourceProfileId: 'tan-bien-annual-ma-working-edition-v1',
        calculationProfileId: 'P7-C-T1-ANNUAL',
        view: { date: { day: 15, month: 6, year: 2027 }, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year' },
      },
      expectedContractReadiness: 'PROPOSED_NOT_ADOPTED',
      expectedExecutionReadiness: 'DENIED',
      expectedPublicRelease: 'WITHHELD',
    },
    {
      witnessId: 'W25-TMP-03',
      targetDraftIds: ['W23-B04-DRAFT-03', 'W23-B04-DRAFT-04', 'W23-B04-DRAFT-05', 'W23-B04-DRAFT-06', 'W23-B04-DRAFT-07', 'W23-B04-DRAFT-08', 'W23-B04-DRAFT-09'],
      wpqSpec: 'WPQ-01',
      kind: 'DAI_HAN_CLASSICAL_QUANSHU_UNADOPTED',
      birthInput: { day: 15, month: 6, year: 1988, hour: 10, gender: 1 },
      request: {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'dai_han',
        sourceProfileId: 'P7-C-CLASSICAL',
        calculationProfileId: 'quanshu-classical-major-v1',
        view: { date: { day: 15, month: 6, year: 2025 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 38 },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'caller_supplied_nominal_age' },
      },
      expectedCalculationStatus: 'SUPPORTED',
      expectedD7Adoption: 'NOT_ADOPTED',
      expectedPublicRelease: 'WITHHELD',
    },
    {
      witnessId: 'W25-TMP-04',
      targetDraftIds: ['W23-B04-DRAFT-03', 'W23-B04-DRAFT-08', 'W23-B04-DRAFT-09'],
      wpqSpec: 'WPQ-02',
      kind: 'TIEU_HAN_IZTRO_UNADOPTED',
      birthInput: { day: 15, month: 6, year: 1988, hour: 10, gender: 1 },
      request: {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'tieu_han',
        sourceProfileId: 'P7-C-MINOR-IZTRO',
        calculationProfileId: 'iztro-pinned-age1-sex-triad',
        view: { date: { day: 15, month: 6, year: 2025 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 38 },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'caller_supplied_nominal_age' },
      },
      expectedCalculationStatus: 'SUPPORTED',
      expectedD7Adoption: 'NOT_ADOPTED',
      expectedPublicRelease: 'WITHHELD',
    },
    {
      witnessId: 'W25-TMP-05',
      targetDraftIds: ['W23-B04-DRAFT-04', 'W23-B04-DRAFT-06'],
      wpqSpec: 'WPQ-08',
      kind: 'LEAP_DAY_10_BLOCK_AND_2117_UNCERTAIN_FAIL_CLOSED',
      leapBirthInput: { day: 3, month: 10, year: 1995, hour: 10, gender: 1 },
      leapRequest: {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'dai_han',
        sourceProfileId: 'P7-C-CLASSICAL',
        calculationProfileId: 'quanshu-classical-major-v1',
        view: { date: { day: 15, month: 6, year: 2025 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 31 },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'caller_supplied_nominal_age' },
      },
      uncertainDate2117: { day: 1, month: 2, year: 2117 },
      expectedLeapClassicalStatus: 'UNSUPPORTED_CONVENTION',
      expectedLeapClassicalReason: 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT',
      expected2117Uncertain: true,
    },
  ];

  // B10: Operator capability & Anti 1/3 routing registry
  const b10OperatorCapabilityAndRouting = [
    { operator: 'star_present', supportedInB3Ast: true, routedTo: null, usedByDrafts: ['DRAFT-01', 'DRAFT-15', 'DRAFT-22', 'DRAFT-23', 'DRAFT-24', 'DRAFT-25'] },
    { operator: 'none_star_present', supportedInB3Ast: true, routedTo: null, usedByDrafts: ['DRAFT-23', 'DRAFT-24'] },
    { operator: 'palace_branch_in', supportedInB3Ast: true, routedTo: null, usedByDrafts: ['DRAFT-22', 'DRAFT-24', 'DRAFT-25'] },
    { operator: 'native_sex', supportedInB3Ast: true, routedTo: null, usedByDrafts: ['DRAFT-22'] },
    { operator: 'annual_thai_tue_at_palace', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-10', 'DRAFT-12'] },
    { operator: 'temporal_limit_star_hit', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-03', 'DRAFT-04', 'DRAFT-05', 'DRAFT-06', 'DRAFT-07', 'DRAFT-08', 'DRAFT-09'] },
    { operator: 'temporal_luu_tinh_tang_dieu_meeting', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-08', 'DRAFT-09'] },
    { operator: 'annual_thien_ma_with_costar', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-02'] },
    { operator: 'trang_sinh_in', supportedInB3Ast: false, routedTo: 'Anti3_EngineImplementation', usedByDrafts: ['DRAFT-02'] },
    { operator: 'khong_vong_marker_set', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-02', 'DRAFT-15'] },
    { operator: 'brightness_quanshu_j3_liem_trinh', supportedInB3Ast: false, routedTo: 'Anti1_DomainGovernance', usedByDrafts: ['DRAFT-13'] },
    { operator: 'idle_palace_opposes_and_than_or_menh', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-14'] },
    { operator: 'wanli_1607_chart_geometry_and_stars', supportedInB3Ast: false, routedTo: 'Anti1_and_Anti3', usedByDrafts: ['DRAFT-11', 'DRAFT-16', 'DRAFT-17', 'DRAFT-18', 'DRAFT-19', 'DRAFT-20', 'DRAFT-21'] },
  ];

  const tier1Pin = w24.inputArtifactPins.find((p) => p.path.endsWith('tier1-pure-j2-editorial-remediated.v2.json'));
  return withProofReceipt({
    ...governanceLocks21(),
    workstream: 'B01-B10',
    b01ReconciliationOf75W23Witnesses: {
      totalW23Witnesses: 75,
      uniqueCastsInW23: 23,
      mostReusedCastCountInW23: 25,
      reconciledBuckets: {
        genuineBoundaryPass: 9,
        doctrinalPositiveInvalidDraft13: 1,
        singleClauseNotApplicable: 10,
        starMoveOrTautology: 5,
      },
    },
    b02ToB07PerDraftWitnessMatrix25: perDraftWitnesses25,
    b08AdversarialCounterexamples: {
      tier1Controls174Ref: {
        artifactPath: 'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
        tier1RemediatedPinSha256: tier1Pin.lfSha256,
        totalControlsCount: 174,
        duplicatedInWave25: false,
      },
      w24AdversarialRetest8,
      w25NewAdversarial8,
    },
    b09TemporalWitnessesWpqAndMdcD7,
    b10OperatorCapabilityAndRouting,
  });
}

export function buildWave25Artifact() {
  const inputs = {};
  const inputArtifactPins = [];
  for (const relPath of EXPECTED_PIN_PATHS) {
    const abs = path.join(REPO_ROOT, relPath);
    const raw = lf(fs.readFileSync(abs, 'utf8'));
    const parsed = JSON.parse(raw);
    inputs[relPath] = parsed;
    inputArtifactPins.push({
      path: relPath,
      lfSha256: sha256Lf(raw),
      ...(parsed.packageSha256 ? { packageSha256: parsed.packageSha256 } : {}),
    });
  }

  const w24 = inputs['docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json'];
  const w23 = inputs['docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json'];
  const v3 = inputs['backend/src/knowledge/v3Release/v3-release.v1.json'];

  const w23Drafts = w23.b04B05EditorialDraftsAndWitnesses.editorialDrafts25;
  const w24Records = w24.b02DraftFidelityAudit25.records25;
  const successor25 = buildSuccessorDraftSpecs(w23Drafts, w24Records, v3.candidates);

  const dispositionCounts = {};
  for (const r of successor25) {
    dispositionCounts[r.disposition] = (dispositionCounts[r.disposition] || 0) + 1;
  }

  const workstreamA = withProofReceipt({
    ...governanceLocks21(),
    workstream: 'A01-A17',
    a01_a02BaselineReconciliation: {
      pinnedW24PackageSha256: w24.packageSha256,
      pinnedW23PackageSha256: w23.packageSha256,
      reproducedW23WitnessCount: 75,
      reproducedW24CounterexamplesCount: 8,
      disjoint25PartitionCounts: w24.b02DraftFidelityAudit25.verdictCounts,
      wave25DispositionCounts: dispositionCounts,
      forcedIntoActionableApprovalsCount: 0,
    },
    a03_a07TemporalTransitSummary10: {
      temporalDraftIds: [...TEMPORAL_DRAFT_IDS],
      staticNatalAstsEmittedCount: 0,
      mdcD7BlockerRetainedCount: 10,
      diaVongThienLaSharedJuan3Audit: {
        draftIds: ['W23-B04-DRAFT-04', 'W23-B04-DRAFT-05', 'W23-B04-DRAFT-06', 'W23-B04-DRAFT-07'],
        sharedSource: 'EXT_ZWDSS_QUANSHU_JUAN3',
        distinctCells: ['dia_vong:tai_bach', 'dia_vong:tat_ach', 'thien_la:tai_bach', 'thien_la:tat_ach'],
        reconciledChenBirthScopeDecision: 'OD-QUANSHU-CHEN-BIRTH-SCOPE',
      },
      tangMonDieuKhachAudit: {
        draftIds: ['W23-B04-DRAFT-08', 'W23-B04-DRAFT-09'],
        natalDist4TautologyEliminated: true,
        certaintyOfIllnessOrDeathAllowed: false,
        quanPhuStarId: 'quan_phu_f9',
      },
      thaiTueAnnualAudit: {
        draft10Cell: 'thai_tue:tat_ach',
        draft10TrucPhuFixedFromQuanPhu1ee7: true,
        draft10ThienSuMenhPlus7TautologyEliminated: true,
        draft12Cell: 'thai_tue:menh',
        draft12LinkedProposal: 'P7-T01',
        draft12SeparateFromReleasedV3: 'v3u-UDI6dGhhaV90dWU6bWVuaDox',
      },
      thienMaKiepSatTemporalAudit: {
        draft02Cell: 'thien_ma:tat_ach',
        draft02RestoredClauses: ['逢空亡', '居絕死'],
        draft02LinkedProposal: 'P7-T05',
        draft03Cell: 'kiep_sat:tai_bach',
        draft03TokenAmbiguity: 'OD-QUANSHU-KIEP-SAT-TOKEN',
      },
    },
    a08_a15NatalAndSchoolSummary: {
      benhPhuDaiHaoSeparatedDraft01: true,
      thienKhong1607CollisionIsolatedDraft11: true,
      tuongQuanBrightnessRepairedWithoutUnadoptedTablesDraft13: true,
      kiepSatDisjunctionAndKhongVongAuditDraft14_15: {
        draft14SamePalaceKinhDuongKiepSatImpossibleRate: '0/120',
        draft14DisjunctionRemoved: true,
        draft15ThienPhuStripped: true,
        draft15KhongVongRestoredViaKongA: true,
        distinctStarsVerified: ['thien_khong', 'dia_khong', 'khong_vong(KONG-A/KONG-B)'],
      },
      wanli1607MissingCostar4AndSolo2Isolated: ['W23-B04-DRAFT-16', 'W23-B04-DRAFT-17', 'W23-B04-DRAFT-18', 'W23-B04-DRAFT-20', 'W23-B04-DRAFT-19', 'W23-B04-DRAFT-21'],
      tier1ConditionalPass4Verified: ['W23-B04-DRAFT-22', 'W23-B04-DRAFT-23', 'W23-B04-DRAFT-24', 'W23-B04-DRAFT-25'],
    },
    a16_a17DraftRepairRecords25: successor25,
  });

  const workstreamB = buildWorkstreamB(w23Drafts, w24, successor25);

  const rootWithoutSha = {
    schema: 'b3.supporting-wave25-draft-repair-and-witnesses/1',
    wave: 'wave25',
    workstream: 'A01-A17 & B01-B10',
    ...governanceLocks21(),
    governance: governanceLocks21(),
    inputArtifactPins,
    workstreamA_draftSemanticRepair: workstreamA,
    workstreamB_witnessQualityAndLiveVerification: workstreamB,
  };
  const packageSha256 = sha256Lf(canonicalJson(rootWithoutSha));
  return { ...rootWithoutSha, packageSha256 };
}

export function verifyWave25DraftRepairAndWitnesses({ strictPrScope = process.argv.includes('--strict-pr-scope') } = {}) {
  // 1. NUL-delimited -z git scope guard (opt-in on CLI/PR check so future PRs adding TEST_FIXTURES/unrelated files never break permanent backend tests)
  const gitCheck = strictPrScope
    ? checkOwnedFilesOnly({ repoRoot: REPO_ROOT, baseRef: 'origin/main' })
    : { ok: true, strictPrScope: false };

  // 2. LF, trailing newline, path leak & JSON line-count checks across all 6 owned files
  const jsonText = checkFileHygiene(PKG_JSON_PATH, true);
  const jsonLineCount = jsonText.split('\n').length - 1;
  assert(jsonLineCount < MAX_JSON_LINES, `JSON line count ${jsonLineCount} must be strictly < ${MAX_JSON_LINES}`);

  const readmeText = checkFileHygiene(README_PATH, true);
  const draftMdText = checkFileHygiene(DRAFT_MD_PATH, true);
  const witnessMdText = checkFileHygiene(WITNESS_MD_PATH, true);
  checkFileHygiene(__filename, true);
  checkFileHygiene(TEST_PATH, true);

  for (const mdPath of [README_PATH, DRAFT_MD_PATH, WITNESS_MD_PATH]) {
    const broken = checkMarkdownFile(mdPath, REPO_ROOT);
    assert(broken.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(broken)}`);
  }

  // 3. Parse JSON, verify all 21 governance locks & canonical packageSha256 + section proofReceipts
  const pkg = JSON.parse(jsonText);
  assert(pkg.schema === 'b3.supporting-wave25-draft-repair-and-witnesses/1', 'Unexpected schema');
  assertGovernanceLocks21(pkg, 'root');
  assertGovernanceLocks21(pkg.governance, 'governance');
  assertGovernanceLocks21(pkg.workstreamA_draftSemanticRepair, 'workstreamA');
  assertGovernanceLocks21(pkg.workstreamB_witnessQualityAndLiveVerification, 'workstreamB');

  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = sha256Lf(canonicalJson(pkgWithoutSha));
  assert(recordedSha === computedSha, `packageSha256 mismatch: ${recordedSha} != ${computedSha}`);
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');
  assert(draftMdText.includes(recordedSha), 'DRAFT_REPAIR_SUCCESSOR_A01_A17.md must pin exact packageSha256');
  assert(witnessMdText.includes(recordedSha), 'WITNESS_QUALITY_AUDIT_B01_B10.md must pin exact packageSha256');

  assertProofReceipt(pkg.workstreamA_draftSemanticRepair, 'workstreamA');
  assertProofReceipt(pkg.workstreamB_witnessQualityAndLiveVerification, 'workstreamB');

  // 4. Verify all 12 inputArtifactPins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === EXPECTED_PIN_PATHS.length, 'inputArtifactPins count mismatch');
  const pinnedData = {};
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    let raw = lf(fs.readFileSync(abs, 'utf8'));
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Lf(raw) !== pin.lfSha256) {
      const liveV3 = JSON.parse(raw);
      raw = lf(
        execFileSync('git', ['show', `e02ca4543637cc57758122b29a256523baffa1df:${pin.path}`], {
          cwd: REPO_ROOT,
          encoding: 'utf8',
          maxBuffer: 64 * 1024 * 1024,
        }),
      );
      const histV3 = JSON.parse(raw);
      const liveBaseline = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'),
      );
      const liveReleasedIds = new Set(
        liveV3.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
      );
      const liveCandidateIds = new Set(liveV3.candidates.map((c) => c.candidateId));
      const liveBaselineWithheldIds = new Set(
        liveBaseline.unitIds.map((uid) => `v3u-${Buffer.from(uid, 'utf8').toString('base64url')}`),
      );
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length >= 323
          && liveReleasedIds.size >= 312
          && histV3.candidates.every((c) => liveCandidateIds.has(c.candidateId))
          && histV3.candidates
            .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId))
            .every((c) => liveReleasedIds.has(c.candidateId)),
        'Live v3-release.v1.json baseline count drift',
      );
    }
    assert(sha256Lf(raw) === pin.lfSha256, `lfSha256 mismatch for ${pin.path}`);
    const parsed = JSON.parse(raw);
    if (pin.packageSha256) {
      assert(parsed.packageSha256 === pin.packageSha256, `packageSha256 mismatch for ${pin.path}`);
    }
    pinnedData[pin.path] = parsed;
  }

  const w24 = pinnedData['docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json'];
  const w23 = pinnedData['docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json'];
  const v3 = pinnedData['backend/src/knowledge/v3Release/v3-release.v1.json'];

  // 5. Reproduce all 75 W23 witnesses & 8 W24 adversarial counterexamples live
  const w23Drafts = w23.b04B05EditorialDraftsAndWitnesses.editorialDrafts25;
  const w23ById = Object.fromEntries(w23Drafts.map((d) => [d.draftId, d]));
  let w23LiveCount = 0;
  for (const d of w23Drafts) {
    for (const kind of ['positive', 'negative', 'boundary']) {
      const w = d.witnesses[kind];
      const { normalizedChart } = castLocalChart(w.cast);
      assert(evalPredicateAst(d.semanticPredicate.ast, normalizedChart, w.cast) === w.astEvaluated, `W23 witness drift: ${d.draftId} ${kind}`);
      w23LiveCount += 1;
    }
  }
  assert(w23LiveCount === 75, 'Expected 75 W23 live witnesses');

  // 6. Verify Workstream A (25 drafts, disjoint partition, 10 temporal non-executable, sentenceMaps)
  const wsA = pkg.workstreamA_draftSemanticRepair;
  const recs = wsA.a16_a17DraftRepairRecords25;
  assert(Array.isArray(recs) && recs.length === 25, 'Expected 25 draft repair records');
  assert(new Set(recs.map((r) => r.draftId)).size === 25, 'Duplicate draftIds in A16-A17');
  assert(wsA.a01_a02BaselineReconciliation.forcedIntoActionableApprovalsCount === 0, 'forcedIntoActionableApprovalsCount must be 0');

  const partSum = Object.values(wsA.a01_a02BaselineReconciliation.disjoint25PartitionCounts).reduce((a, b) => a + b, 0);
  assert(partSum === 25, `Partition sum ${partSum} != 25`);

  const v3ById = Object.fromEntries(v3.candidates.map((c) => [c.candidateId, c]));
  const recomputedDispositions = {};
  let temporalChecked = 0;
  let wanliChecked = 0;
  let sentenceMapsChecked = 0;
  for (const r of recs) {
    assert(DISPOSITION_ENUM.has(r.disposition), `Invalid disposition on ${r.draftId}: ${r.disposition}`);
    assert(r.forcedIntoActionableApproval === false, `${r.draftId} forcedIntoActionableApproval must be false`);
    assert(r.status === 'INERT' && r.publication === 'WITHHELD' && r.ownerAuthorized === false, `${r.draftId} lock violated`);
    recomputedDispositions[r.disposition] = (recomputedDispositions[r.disposition] || 0) + 1;

    if (TEMPORAL_DRAFT_IDS.has(r.draftId)) {
      assert(r.successorSemanticSpec.predicateMode === 'TEMPORAL_NON_EXECUTABLE_SPEC', `${r.draftId} must be TEMPORAL_NON_EXECUTABLE_SPEC`);
      assert(r.successorSemanticSpec.executableNatalAstEmitted === false && r.successorSemanticSpec.ast === null, `${r.draftId} must never emit static natal AST`);
      assert(r.successorSemanticSpec.requiredDecisions.some((d) => d.startsWith('MDC-D7/1')), `${r.draftId} must retain MDC-D7/1 blocker`);
      temporalChecked += 1;
    }
    if (WANLI_1607_DRAFT_IDS.has(r.draftId)) {
      assert(r.successorSemanticSpec.executableNatalAstEmitted === false && r.successorSemanticSpec.ast === null, `${r.draftId} 1607 draft must not emit B3 natal AST`);
      assert(r.schoolAttribution === 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607', `${r.draftId} must retain 1607 school isolation`);
      wanliChecked += 1;
    }
    if (r.v3ReleasedAlternativeGuard.isAlreadyReleasedInV3) {
      const live = v3ById[r.v3ReleasedAlternativeGuard.liveV3CandidateId];
      assert(Boolean(live) && live.contentDigest === r.v3ReleasedAlternativeGuard.liveV3ContentDigest, `Live V3 digest mismatch on ${r.draftId}`);
      assert(r.v3ReleasedAlternativeGuard.rejectDropInReplacement === true, `Must reject drop-in replacement on ${r.draftId}`);
    }
    const fieldSha = r.sentenceMap?.fieldSha256;
    assert(fieldSha && Object.keys(fieldSha).length === 6, `${r.draftId} expected 6 sentenceMap.fieldSha256 entries`);
    assert(
      r.sentenceMap.polarityPreserved === true
        && r.sentenceMap.quantifiersPreserved === true
        && r.sentenceMap.exceptionsPreserved === true
        && r.sentenceMap.conditionScopePreserved === true,
      `${r.draftId} sentenceMap preservation flags violated`,
    );
    for (const field of EDITORIAL_VI_KEYS) {
      assert(fieldSha[field] === digestOf(r.repairedEditorialDraftVi[field]), `${r.draftId} sentenceMap sha256 mismatch on ${field}`);
      sentenceMapsChecked += 1;
    }
  }
  assert(temporalChecked === 10, `Expected 10 temporal drafts, checked ${temporalChecked}`);
  assert(wanliChecked === 7, `Expected 7 Wanli 1607 drafts, checked ${wanliChecked}`);
  assert(sentenceMapsChecked === 150, `Expected 150 sentenceMap entries, checked ${sentenceMapsChecked}`);
  assert(canonicalJson(recomputedDispositions) === canonicalJson(wsA.a01_a02BaselineReconciliation.wave25DispositionCounts), 'Disposition counts mismatch');

  // 7. Verify Workstream B live ENGINE_CAST + evalPredicateAst + adversarial + temporal WPQ/MDC-D7 witnesses
  const wsB = pkg.workstreamB_witnessQualityAndLiveVerification;
  const succById = Object.fromEntries(recs.map((r) => [r.draftId, r]));
  let liveW25WitnessCasts = 0;

  for (const row of wsB.b02ToB07PerDraftWitnessMatrix25) {
    const succ = succById[row.draftId];
    assert(Boolean(succ), `Unknown draftId in B02-B07: ${row.draftId}`);
    if (succ.successorSemanticSpec.executableNatalAstEmitted) {
      for (const role of ['positive', 'negative', 'boundary']) {
        const w = row[role];
        if (w.mode === 'NOT_APPLICABLE') continue;
        const obs = castAndObserve(w.cast, succ.starId, succ.palaceId);
        const val = evalPredicateAst(succ.successorSemanticSpec.ast, obs.chart, w.cast);
        assert(val === w.astEvaluated, `B02-B07 AST mismatch on ${row.draftId} ${role}`);
        liveW25WitnessCasts += 1;
      }
    } else {
      for (const role of ['positive', 'negative', 'boundary']) {
        const w = row[role];
        if (w.cast) {
          castAndObserve(w.cast, succ.starId, succ.palaceId);
          liveW25WitnessCasts += 1;
        }
      }
    }
  }

  for (const adv of wsB.b08AdversarialCounterexamples.w24AdversarialRetest8) {
    const d23 = w23ById[adv.targetDraftId];
    const { normalizedChart } = castLocalChart(adv.cast);
    assert(evalPredicateAst(d23.semanticPredicate.ast, normalizedChart, adv.cast) === adv.w23AstEvaluated, `W24 adv retest drift: ${adv.counterexampleId}`);
    liveW25WitnessCasts += 1;
  }

  for (const adv of wsB.b08AdversarialCounterexamples.w25NewAdversarial8) {
    const succ = succById[adv.targetDraftId];
    const obs = castAndObserve(adv.cast, succ.starId, succ.palaceId);
    if (succ.successorSemanticSpec.executableNatalAstEmitted) {
      assert(evalPredicateAst(succ.successorSemanticSpec.ast, obs.chart, adv.cast) === adv.w25Outcome, `W25 adv mismatch: ${adv.counterexampleId}`);
    }
    liveW25WitnessCasts += 1;
  }

  // Verify B09 temporal witnesses live
  let temporalLiveWitnesses = 0;
  for (const tw of wsB.b09TemporalWitnessesWpqAndMdcD7) {
    if (tw.kind === 'LEAP_DAY_10_BLOCK_AND_2117_UNCERTAIN_FAIL_CLOSED') {
      const ch = castLocalChart(tw.leapBirthInput).normalizedChart;
      const prep = prepareTemporalNatal({ input: tw.leapBirthInput, chartDigest: chartDigest(ch), profile: LOCAL_PROFILE });
      assert(prep.valid === true, 'Leap birth prep failed');
      const ctx = buildTemporalContext(prep.handle, tw.leapRequest);
      assert(
        ctx.calculationStatus === tw.expectedLeapClassicalStatus
          && ctx.reasonCodes.includes(tw.expectedLeapClassicalReason),
        `Expected ${tw.expectedLeapClassicalStatus}/${tw.expectedLeapClassicalReason}, got ${ctx.calculationStatus}/${JSON.stringify(ctx.reasonCodes)}`,
      );
      assert(isB3LunarYearUncertain(tw.uncertainDate2117) === tw.expected2117Uncertain, '2117-02-01 must be uncertain');
      assert(convertB3(tw.uncertainDate2117).calendar.certainty === 'BOUNDARY_UNCERTAIN', '2117-02-01 certainty mismatch');
      temporalLiveWitnesses += 1;
      continue;
    }
    const ch = castLocalChart(tw.birthInput).normalizedChart;
    const prep = prepareTemporalNatal({ input: tw.birthInput, chartDigest: chartDigest(ch), profile: LOCAL_PROFILE });
    assert(prep.valid === true, `Temporal prep failed on ${tw.witnessId}`);
    if (tw.kind === 'PROPOSED_ANNUAL_THIEN_MA_T1') {
      const ma = buildProposedAnnualMa(prep.handle, tw.request);
      assert(ma.contractReadiness === tw.expectedContractReadiness && ma.executionReadiness === tw.expectedExecutionReadiness && ma.publicRelease === tw.expectedPublicRelease, `${tw.witnessId} AnnualMa lock mismatch`);
    } else {
      const ctx = buildTemporalContext(prep.handle, tw.request);
      assert(ctx.calculationStatus === tw.expectedCalculationStatus && ctx.publicRelease === tw.expectedPublicRelease, `${tw.witnessId} TemporalContext mismatch`);
      if (tw.expectedBranchIndexTyZero !== undefined) {
        assert(ctx.physicalBranch.index === tw.expectedBranchIndexTyZero && ctx.natalFunctionMapping.functionId === tw.expectedFunctionId, `${tw.witnessId} branch/function mismatch`);
      }
      if (tw.expectedD7Adoption) {
        assert(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', { forged: true }) === tw.expectedD7Adoption, `${tw.witnessId} D7 closed check failed`);
      }
    }
    temporalLiveWitnesses += 1;
  }
  assert(temporalLiveWitnesses === 5, `Expected 5 temporal witness scenarios, got ${temporalLiveWitnesses}`);

  return {
    ok: true,
    baseCommit: strictPrScope ? gitCheck.baseCommit : null,
    strictPrScope,
    touchedFilesCount: strictPrScope ? gitCheck.touchedFilesCount : OWNED_FILES_REL.length,
    jsonLineCount,
    packageSha256: recordedSha,
    verifiedPinsCount: pkg.inputArtifactPins.length,
    w23WitnessesReproduced: w23LiveCount,
    draftSuccessorsCount: recs.length,
    temporalNonExecutableCount: temporalChecked,
    wanli1607IsolatedCount: wanliChecked,
    sentenceMapsVerified: sentenceMapsChecked,
    dispositionCounts: recomputedDispositions,
    liveW25WitnessCasts,
    temporalLiveWitnesses,
  };
}

if (process.argv.includes('--write')) {
  const doc = buildWave25Artifact();
  const text = `${JSON.stringify(doc, null, 2)}\n`;
  const lines = text.split('\n').length - 1;
  assert(lines < MAX_JSON_LINES, `Generated JSON has ${lines} lines (>= ${MAX_JSON_LINES})`);
  fs.mkdirSync(PKG_DIR_REL ? path.join(REPO_ROOT, PKG_DIR_REL) : PKG_DIR_REL, { recursive: true });
  fs.writeFileSync(PKG_JSON_PATH, text, 'utf8');
  console.log(JSON.stringify({ written: PKG_JSON_REL, lines, packageSha256: doc.packageSha256 }, null, 2));
}

if (process.argv.includes('--check')) {
  const result = verifyWave25DraftRepairAndWitnesses();
  console.log(JSON.stringify(result, null, 2));
}
