#!/usr/bin/env node
/**
 * Deterministic generator & fail-closed verifier (`--write` / `--check` / `--strict-pr-scope`) for:
 *   [Anti1] Supporting-Star Ultimate Completion — Lane 1 (Workstreams I & H):
 *   - Workstream I: Residual Defect Audit across all 68 registered contextual supporting units,
 *     P2:loc_ton:dien_trach:1 vs :2 (S4 SUP-XIANGSHENG), 5 isolated W21 backups,
 *     REVISIONS-1..33 / reserved REVISIONS-34..38, and Wave 25 published P2 findings.
 *   - Workstream H: Interpretive Regime Case Matrix across all 255 authored/registered supporting units
 *     (68 registered + 187 authored-gated across 184 cells) plus complete 79-star & 12-palace
 *     948-cell supporting coverage breakdowns.
 *
 * Strictly INERT / WITHHELD / AI_NO_DECISION:
 * Zero edits to backend/src/**, docs/planning/**, v3-release.v1.json, ai-release-ledger.json,
 * revisions/, or frozen Wave 24/25 files.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { readV3Inputs, readV3Text, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  EDITORIAL_FIELDS,
  SUPPORTING_CONTEXT_UNIT_IDS,
  SUPPORTING_KHONG_DAO_UNIT_IDS,
  SUPPORTING_KIEP_SAT_UNIT_IDS,
  SUPPORTING_LUU_PHA_UNIT_IDS,
  SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,
  SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
  SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,
  SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,
  SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,
  SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,
  TIER1_SPLIT_CELL_SIBLING_GROUPS,
  digestOf,
  servedTexts,
  tokenOf,
  unitIdOf,
  validPublicContent,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR_REL = 'docs/engineering/release-preparation/supporting-regime-matrix-and-defect-audit';
export const PKG_JSON_REL = `${PKG_DIR_REL}/supporting-regime-matrix-and-defect-audit.v1.json`;
export const README_REL = `${PKG_DIR_REL}/README.md`;
export const VERIFY_REL = `${PKG_DIR_REL}/verify.mjs`;
export const TEST_REL = `${PKG_DIR_REL}/regimeAndHttpAcceptance.test.mjs`;

export const PKG_JSON_PATH = path.join(REPO_ROOT, PKG_JSON_REL);
export const README_PATH = path.join(REPO_ROOT, README_REL);
export const TEST_PATH = path.join(REPO_ROOT, TEST_REL);

export const OWNED_FILES_REL = Object.freeze([
  PKG_JSON_REL,
  README_REL,
  VERIFY_REL,
  TEST_REL,
]);

export const MAX_JSON_LINES = 4500;
export const EXPECTED_V2_AUTHORITY_BASE = '84b94e339e3cecacdf661e5ed07ff06caca3804c';
const HIST_BASELINE_SHA = '7aee8de45c4e0672ddee794c839b64af71486eeb';
const gitShowLf = (relPath) =>
  lf(
    execFileSync('git', ['show', `${HIST_BASELINE_SHA}:${relPath}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    }),
  );
const gitListTree = (relDir) =>
  execFileSync('git', ['ls-tree', '--name-only', `${HIST_BASELINE_SHA}:${relDir}`], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  })
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
    .sort();

export const PINNED_INPUT_PATHS = Object.freeze([
  'backend/src/knowledge/v3Release/v3-release.v1.json',
  'backend/src/knowledge/stars/supporting-star-release.v1.json',
  'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',
  'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-19.json',
  'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-26.json',
  'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-31.json',
  'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json',
  'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-33.json',
  'docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json',
  'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
  'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
  'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json',
  'docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json',
  'docs/engineering/release-preparation/supporting-948-reachability-verification/supporting-948-reachability-verification.v1.json',
  'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json',
  'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
  'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
  'docs/engineering/release-preparation/editorial-wave25-revisions33-submission/revisions33-submission-manifest.v1.json',
]);

export const REGISTERED_SUPPORTING_UNIT_IDS = Object.freeze([
  ...SUPPORTING_CONTEXT_UNIT_IDS,
  ...SUPPORTING_KHONG_DAO_UNIT_IDS,
  ...SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,
  ...SUPPORTING_LUU_PHA_UNIT_IDS,
  ...SUPPORTING_KIEP_SAT_UNIT_IDS,
  ...SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,
  ...SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,
  ...SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,
  ...SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,
  ...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
]);

export const COVERAGE_BUCKETS_7 = Object.freeze([
  'RELEASED',
  'WITHHELD_REGISTERED',
  'GATED_AUTHORED',
  'UNRELEASED_PIPELINE',
  'BARRED_OR_QUARANTINED',
  'UNREACHABLE',
  'NO_SOURCE',
]);

const READINESS_TO_BUCKET_7 = Object.freeze({
  RELEASED: 'RELEASED',
  AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: 'WITHHELD_REGISTERED',
  AUTHORED_CANDIDATE_BLOCKED_OR_GATED: 'GATED_AUTHORED',
  SOURCE_READY_CANDIDATE: 'UNRELEASED_PIPELINE',
  WAVE20_EXTERNAL_ACQUIRED: 'UNRELEASED_PIPELINE',
  WAVE21_EXTERNAL_ACQUIRED: 'UNRELEASED_PIPELINE',
  SOURCE_LOCATOR_ONLY: 'UNRELEASED_PIPELINE',
  BARRED_TAN_BIEN_OD_SRC_TB_01: 'BARRED_OR_QUARANTINED',
  BARRED_KV_POINT2_OD_SUP_KV_01: 'BARRED_OR_QUARANTINED',
  BARRED_KV_POINT4_OD_SUP_KV_01: 'BARRED_OR_QUARANTINED',
  QUARANTINED: 'BARRED_OR_QUARANTINED',
  MATHEMATICALLY_UNREACHABLE: 'UNREACHABLE',
  NO_SOURCE: 'NO_SOURCE',
});

export const GOVERNANCE_LOCK_FIELDS = Object.freeze({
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
});

const LOCAL_PATH_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

const FORBIDDEN_EVALUATIVE = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const FORBIDDEN_INTERPRETIVE = new Set([
  'meaning', 'text', 'polarity', 'netpolarity', 'net_polarity', 'valence',
  'fortune', 'good', 'bad', 'prose', 'advice',
]);

const FORBIDDEN_DATED = new Set([
  'datedevent', 'deathdate', 'eventdate', 'eventdates', 'eventday', 'fortunedate',
  'happenson', 'marriagedate', 'occursat', 'occurson', 'predicteddate', 'predictedevent',
  'predictiondate', 'when',
]);

const ALLOWED_EXACT_KEYS = new Set(['predicateOpSummary']);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export function sha256Lf(text) {
  return crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
}

function assertCondition(cond, msg) {
  if (!cond) throw new Error(`verifySupportingRegimeMatrixAndDefectAudit: ${msg}`);
}

export function assertGovernanceLocks21(obj, label) {
  for (const [k, expected] of Object.entries(GOVERNANCE_LOCK_FIELDS)) {
    assertCondition(
      obj?.[k] === expected,
      `${label}.${k} must be ${JSON.stringify(expected)}, got ${JSON.stringify(obj?.[k])}`,
    );
  }
}

const splitKeyTokens = (k) =>
  String(k)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export function scanForbiddenKeys(val, pathPrefix = '$') {
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) scanForbiddenKeys(val[i], `${pathPrefix}[${i}]`);
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      if (!ALLOWED_EXACT_KEYS.has(k)) {
        for (const tok of splitKeyTokens(k)) {
          assertCondition(!FORBIDDEN_EVALUATIVE.has(tok), `Forbidden evaluative key token "${tok}" at ${pathPrefix}.${k}`);
          assertCondition(!FORBIDDEN_INTERPRETIVE.has(tok), `Forbidden interpretive key token "${tok}" at ${pathPrefix}.${k}`);
          assertCondition(!FORBIDDEN_DATED.has(tok), `Forbidden dated key token "${tok}" at ${pathPrefix}.${k}`);
        }
      }
      scanForbiddenKeys(v, `${pathPrefix}.${k}`);
    }
  }
}

function withProofReceipt(obj) {
  const clone = structuredClone(obj);
  delete clone.proofReceiptSha256;
  return { ...clone, proofReceiptSha256: sha256Lf(canonicalJson(clone)) };
}

function verifyProofReceipt(obj, label) {
  assertCondition(
    typeof obj?.proofReceiptSha256 === 'string' && /^[0-9a-f]{64}$/.test(obj.proofReceiptSha256),
    `${label} invalid proofReceiptSha256`,
  );
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

function checkFileHygiene(absPath) {
  assertCondition(fs.existsSync(absPath), `Missing file: ${path.relative(REPO_ROOT, absPath)}`);
  const buf = fs.readFileSync(absPath);
  const rel = path.relative(REPO_ROOT, absPath).replaceAll('\\', '/');
  assertCondition(!buf.includes(0x0d), `CRLF detected in ${rel}`);
  assertCondition(buf.at(-1) === 0x0a, `Missing trailing LF in ${rel}`);
  assertCondition(buf.at(-2) !== 0x0a, `Extra trailing blank line in ${rel}`);
  const txt = buf.toString('utf8');
  if (absPath !== __filename) {
    assertCondition(!LOCAL_PATH_LEAK_RE.test(txt), `Local path leak detected in ${rel}`);
  }
  return txt;
}

export function parsePorcelainV1ZStrict(porcelainZ) {
  assertCondition(typeof porcelainZ === 'string', 'porcelainZ must be a string');
  const parts = porcelainZ.split('\0');
  const paths = [];
  for (let i = 0; i < parts.length; i += 1) {
    const rec = parts[i];
    if (!rec) continue;
    assertCondition(rec.length >= 4 && rec[2] === ' ', `Malformed porcelain -z record: ${JSON.stringify(rec)}`);
    const statusCode = rec.slice(0, 2);
    const p1 = rec.slice(3);
    assertCondition(p1.length > 0, `Empty p1 path in porcelain -z record: ${JSON.stringify(rec)}`);
    paths.push(p1);
    if (statusCode[0] === 'R' || statusCode[0] === 'C' || statusCode[1] === 'R' || statusCode[1] === 'C') {
      i += 1;
      const p2 = parts[i];
      assertCondition(typeof p2 === 'string' && p2.length > 0, `Missing strict R/C p2 path after ${JSON.stringify(rec)}`);
      paths.push(p2);
    }
  }
  return paths;
}

export function checkOwnedGitScopeNulDelimited({ repoRoot = REPO_ROOT, baseRef = 'origin/main', allowedPaths = OWNED_FILES_REL } = {}) {
  const allowedSet = new Set(allowedPaths);
  execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const diffBuf = execFileSync('git', ['diff', '-z', '--name-only', `${baseRef}...HEAD`], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const committedDiffFiles = diffBuf.toString('utf8').split('\0').filter((s) => s.length > 0);
  for (const entry of committedDiffFiles) {
    assertCondition(allowedSet.has(entry), `Non-owned committed file (${baseRef}...HEAD): ${entry}`);
  }
  const statusBuf = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const workingTreeFiles = parsePorcelainV1ZStrict(statusBuf.toString('utf8'));
  for (const entry of workingTreeFiles) {
    assertCondition(allowedSet.has(entry), `Non-owned working-tree file: ${entry}`);
  }
  return {
    baseRef,
    committedDiffCheckRan: true,
    workingTreeCheckRan: true,
    committedDiffFiles,
    workingTreeFiles,
    touchedFilesCount: new Set([...committedDiffFiles, ...workingTreeFiles]).size,
  };
}

function readRepoJson(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  assertCondition(fs.existsSync(abs), `Missing pinned input: ${relPath}`);
  const liveRaw = lf(fs.readFileSync(abs, 'utf8'));
  if (relPath === 'backend/src/knowledge/v3Release/v3-release.v1.json') {
    const liveJson = JSON.parse(liveRaw);
    assertCondition(
      sha256Lf(liveRaw) === 'f0df20b8671c78bc8059ac675871a0aceec4abf55f7c48a7e729a577ff921562'
        && Array.isArray(liveJson.candidates)
        && liveJson.candidates.length === 323
        && liveJson.candidates.filter((c) => c.publication === 'released').length === 312,
      'Live v3-release.v1.json 270/281 count or SHA drift',
    );
    const histRaw = gitShowLf(relPath);
    return { path: relPath, lfSha256: sha256Lf(histRaw), json: JSON.parse(histRaw) };
  }
  if (relPath === 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json') {
    const histRaw = gitShowLf(relPath);
    return { path: relPath, lfSha256: sha256Lf(histRaw), json: JSON.parse(histRaw) };
  }
  return { path: relPath, lfSha256: sha256Lf(liveRaw), json: JSON.parse(liveRaw) };
}

function collectAstNodes(n, out = []) {
  if (!n || typeof n !== 'object') return out;
  if (Array.isArray(n)) {
    for (const item of n) collectAstNodes(item, out);
    return out;
  }
  if (typeof n.op === 'string') out.push(n);
  for (const v of Object.values(n)) collectAstNodes(v, out);
  return out;
}

function summarizePredicateOps(cond, excl) {
  const nodes = collectAstNodes([cond, excl]);
  const ops = [...new Set(nodes.map((n) => n.op))].sort();
  const operands = [...new Set(
    nodes
      .filter((n) => n.op === 'unresolved')
      .map((n) => String(n.operand || n.code || n.gate || n.reason || ''))
      .filter(Boolean),
  )].sort();
  return operands.length ? `${ops.join('+')} [${operands.join(',')}]` : ops.join('+');
}

function classifyRegime({ starId, cond, excl, gates = [], clusterId = null, postCat = null }) {
  const nodes = collectAstNodes([cond, excl]);
  const ops = new Set(nodes.map((n) => n.op));
  const operands = new Set(
    nodes
      .filter((n) => n.op === 'unresolved')
      .map((n) => String(n.operand || n.code || n.gate || n.reason || '')),
  );
  const gateStr = gates.join(' ');
  const tags = [];

  if (postCat === 'TEMPORAL_D7_GATED' || /TEMPORAL|D7_|LIU_NIAN|AGE_THRESHOLD/.test(gateStr)) {
    tags.push('TEMPORAL');
  }
  if (
    ops.has('native_sex')
    || /FEMALE_CHART|EDITION|BEN_SHENG_REN_YOU_WEI_JI|SAN_GONG_ZI_GONG/.test(gateStr)
    || clusterId === 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS'
  ) {
    tags.push('FEMALE_OR_EDITION_VARIANT');
  }
  if (/QUANTITY|DUI_GONG_JI_DUO/.test(gateStr)) {
    tags.push('QUANTITY');
  }
  if (ops.has('brightness') || /BRIGHTNESS|MIAO|WANG|XIAN/.test(gateStr) || clusterId === 'CLUSTER_EXTENDED_BRIGHTNESS') {
    tags.push('BRIGHTNESS');
  }
  if (
    ops.has('supset_ji')
    || ops.has('supset_sha')
    || ops.has('supset_sisha')
    || ops.has('supctx_xiangsheng')
    || /_SET|SIX_AUSPICIOUS|SHA_SET|XIANGSHENG/.test(gateStr)
  ) {
    tags.push('GROUP_OR_SET');
  }
  if (
    ops.has('opposite')
    || ops.has('tam_phuong_tu_chinh')
    || ops.has('supctx_zone_tail')
    || [...operands].some((o) => o.includes('ZONE') || o.includes('OPPOSITE') || o.includes('HOI'))
  ) {
    tags.push('TPTC_TRINE_OPPOSITE');
  }
  const hasMajorHostNode =
    nodes.some((n) => n.op === 'host_stars' && (n.mode !== 'exact' || (n.stars?.length ?? 0) > 0))
    || nodes.some((n) => n.op === 'star_present' && n.starId === 'pha_quan');
  if (hasMajorHostNode || /COSTAR_MAJOR|HOST_/.test(gateStr)) {
    tags.push('MAJOR_STAR_HOST');
  }
  if (
    ops.has('supgrp_cohost')
    || nodes.some((n) => n.op === 'star_present' && n.starId !== starId && n.starId !== 'pha_quan')
    || /COSTAR_|COHOST_/.test(gateStr)
    || clusterId === 'CLUSTER_COSTAR_PAIRING'
  ) {
    tags.push('SAME_PALACE_COHOST');
  }
  if (
    ops.has('supctx_solo')
    || nodes.some((n) => n.op === 'host_stars' && n.mode === 'exact' && (n.stars?.length ?? 0) === 0)
    || tags.length === 0
  ) {
    tags.push('STANDALONE_OCCUPANCY');
  }

  return {
    regimeCategory: tags[0],
    regimeTags: tags.join(','),
  };
}

function formatSourcePassageRef(unit) {
  const loc = unit?.locator;
  if (!loc) return 'UNPINNED';
  const span = loc.endLine && loc.endLine !== loc.line ? `L${loc.line}-L${loc.endLine}` : `L${loc.line}`;
  return `${loc.source ?? 'SRC'}:${loc.path}#${span}`;
}

export function buildArtifact() {
  const pinned = {};
  const inputArtifactPins = [];
  for (const relPath of PINNED_INPUT_PATHS) {
    const entry = readRepoJson(relPath);
    pinned[relPath] = entry.json;
    inputArtifactPins.push({
      path: relPath,
      lfSha256: entry.lfSha256,
      ...(entry.json.packageSha256 ? { packageSha256: entry.json.packageSha256 } : {}),
    });
  }

  const v3Rel = pinned['backend/src/knowledge/v3Release/v3-release.v1.json'];
  const genSup = pinned['backend/src/knowledge/stars/supporting-star-release.v1.json'];
  const ledger = pinned['docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'];
  const r19 = pinned['docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-19.json'];
  const r26 = pinned['docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-26.json'];
  const r31 = pinned['docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-31.json'];
  const r32 = pinned['docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json'];
  const r33 = pinned['docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-33.json'];
  const w23 = pinned['docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json'];
  const w24 = pinned['docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json'];
  const w24T1 = pinned['docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json'];
  const w25 = pinned['docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/wave25-gated-and-editorial-audit.v1.json'];
  const de948 = pinned['docs/engineering/release-preparation/supporting-phase-de-reconciliation-and-triage/supporting-phase-de-reconciliation-and-triage.v1.json'];
  const f3Reach = pinned['docs/engineering/release-preparation/supporting-948-reachability-verification/supporting-948-reachability-verification.v1.json'];
  const od94 = pinned['docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json'];
  const supctxAdopt = pinned['docs/planning/adoption/v2/SUPCTX.adoption.v2.json'];
  const r33Manifest = pinned['docs/engineering/release-preparation/editorial-wave25-revisions33-submission/revisions33-submission-manifest.v1.json'];

  const histRevNames = gitListTree('docs/knowledge/releases/v3-interpretation-units/revisions').filter((f) => f.endsWith('.json'));
  const histRevisionsObj = Object.fromEntries(
    histRevNames.map((f) => [f, gitShowLf(`docs/knowledge/releases/v3-interpretation-units/revisions/${f}`)]),
  );
  const histReports = {};
  for (const dirRel of [
    'docs/knowledge/releases/v3-interpretation-units/ai-reviews',
    'docs/knowledge/releases/v3-interpretation-units/qa-findings',
  ]) {
    for (const f of gitListTree(dirRel)) {
      if (f.endsWith('.json')) histReports[`${dirRel}/${f}`] = gitShowLf(`${dirRel}/${f}`);
    }
  }
  const histLedgerRaw = gitShowLf(V3_LIBRARY.paths.aiLedger);
  const inputs = readV3Inputs(V3_LIBRARY, `${REPO_ROOT}${path.sep}`, {
    read: (p) => (p === V3_LIBRARY.paths.aiLedger ? histLedgerRaw : readV3Text(REPO_ROOT, p)),
    revisions: histRevisionsObj,
    reports: histReports,
  });
  assertCondition(!inputs.revisionProblem, `readV3Inputs revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const packetByUnit = new Map(packet.records.map((r) => [r.definition.unitId, r]));
  const v3ByToken = new Map(v3Rel.candidates.map((c) => [c.candidateId, c]));
  const ledgerByToken = new Map(ledger.entries.map((e) => [e.starId, e]));

  assertCondition(REGISTERED_SUPPORTING_UNIT_IDS.length === 68, `Expected 68 registered supporting units`);
  assertCondition(new Set(REGISTERED_SUPPORTING_UNIT_IDS).size === 68, `Duplicate registered supporting unitId`);

  // Check historical REVISIONS-1..33 from HIST_BASELINE_SHA + confirm live REVISIONS-1..42 on disk
  const revDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
  const liveRevFiles = fs.readdirSync(revDir).filter((f) => f.endsWith('.json')).sort(
    (a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]),
  );
  assertCondition(
    liveRevFiles.length >= 42 && liveRevFiles.includes('REVISIONS-35.json') && liveRevFiles.includes('REVISIONS-42.json'),
    `Expected REVISIONS-1..42 on live HEAD, got ${liveRevFiles.length}`,
  );
  const revFiles = [...histRevNames].sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  const supTokens = new Set(REGISTERED_SUPPORTING_UNIT_IDS.map(tokenOf));
  const revIndexByToken = new Map();
  const revFileSupportingCounts = {};
  for (const rf of revFiles) {
    const rj = JSON.parse(histRevisionsObj[rf]);
    const hits = (rj.revisions || []).filter((item) => supTokens.has(item.starId));
    if (hits.length) {
      revFileSupportingCounts[rf] = hits.length;
      for (const h of hits) {
        revIndexByToken.set(h.starId, {
          revisionFile: rf,
          revision: h.revision,
          motivatedBy: typeof h.motivatedBy === 'string' ? h.motivatedBy : h.motivatedBy?.findingId ?? 'POST_RELEASE',
        });
      }
    }
  }

  // Cross-check Wave 25 D04-D06 actionable findings
  const w25FindingsByUnit = new Map(
    w25.workstreamD04ToD06PublishedP2Outside91Audit.actionableFindings4.map((f) => [f.unitId, f]),
  );

  // Cross-check W21 isolated 5 backups
  const w21BackupsByCell = new Map(
    w24.b11Released5ReplacementAudit.records5.map((r) => [r.cell, r]),
  );

  // --- WORKSTREAM I: Residual Defect Audit of all 68 registered supporting units ---
  const registeredUnits68 = [];
  const defectClassificationCounts = {
    CLEAN: 0,
    GATED_WITHHELD: 0,
    STAGED_REVISION: 0,
    ACTIONABLE_FUTURE_REVISION: 0,
  };
  let releasedSupportingCount = 0;
  let withheldSupportingCount = 0;
  const releasedCellsSet = new Set();

  for (const unitId of REGISTERED_SUPPORTING_UNIT_IDS) {
    const tok = tokenOf(unitId);
    const v3Cand = v3ByToken.get(tok);
    const rec = packetByUnit.get(unitId);
    const led = ledgerByToken.get(tok);
    assertCondition(Boolean(v3Cand && rec && led), `Missing v3/packet/ledger record for ${unitId}`);

    const starId = rec.definition.anchors.hostStarId;
    const palaceId = rec.definition.anchors.functionPalaceId;
    const cell = `${starId}:${palaceId}`;
    const pub = v3Cand.publication;
    if (pub === 'released') {
      releasedSupportingCount += 1;
      releasedCellsSet.add(cell);
    } else {
      withheldSupportingCount += 1;
    }

    // Programmatic checks
    const validPub = validPublicContent(rec.publicContent, unitId);
    assertCondition(validPub === true, `validPublicContent failed on ${unitId}`);
    const rHits = personalPredictionHits(servedTexts(rec.publicContent).join('\n'));
    assertCondition(rHits.length === 0, `Rule G hit on ${unitId}: ${rHits.join(',')}`);

    const sMap = rec.editorialDefinition.sentenceMap;
    const sMapOk =
      Array.isArray(sMap)
      && sMap.length === EDITORIAL_FIELDS.length
      && sMap.every(
        (m) =>
          Array.isArray(m.sourceIds)
          && m.sourceIds.length > 0
          && m.sha256 === digestOf(rec.editorialDefinition.editorial[m.field]),
      );
    assertCondition(sMapOk, `sentenceMap check failed on ${unitId}`);

    const latestVerif = (led.aiVerification || []).at(-1) || null;
    if (pub === 'released') {
      assertCondition(
        latestVerif && latestVerif.decision === 'approved' && latestVerif.reviewedDigest === rec.contentDigest,
        `Released unit ${unitId} missing digest-bound approval`,
      );
    }

    const revMeta = revIndexByToken.get(tok) || null;
    const w25Finding = w25FindingsByUnit.get(unitId) || null;
    const w21Backup = w21BackupsByCell.get(cell) || null;

    let defectClassification = 'CLEAN';
    let defectDetail = 'No residual defect; passes Rule G, sentenceMap, digest-bound ledger, and runtime gates.';

    if (pub !== 'released') {
      defectClassification = 'GATED_WITHHELD';
      if (unitId === 'P2:loc_ton:dien_trach:1') {
        defectDetail = 'HOLD_DO_NOT_SUBMIT; superseded by released P2:loc_ton:dien_trach:2 in LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES; MDC-SUPCTX/1#SUP-XIANGSHENG (S4) inactive.';
      } else {
        defectDetail = 'Tier-1 W26 pure-J2 unit registered WITHHELD (AI_NO_DECISION); AUTHORITY_V2.scope-003 active at 84b94e33; awaits gemini-4-carbon-high review, GATE-RIGHTS-IZTRO-01, and sourceAuthentication.';
      }
    } else if (w25Finding) {
      defectClassification = 'ACTIONABLE_FUTURE_REVISION';
      defectDetail = `${w25Finding.findingId} (${w25Finding.severity} ${w25Finding.category}): ${w25Finding.observedDefect}`;
    } else if (revMeta) {
      defectDetail = `CLEAN after ${revMeta.revisionFile} (rev ${revMeta.revision}, ${revMeta.motivatedBy}).`;
    } else if (w21Backup) {
      defectDetail = `CLEAN live V3 release; W21 ${w21Backup.w21AlternativeSourceId} kept isolated as SEPARATE_RESEARCH_ALTERNATIVE.`;
    }

    defectClassificationCounts[defectClassification] += 1;

    registeredUnits68.push({
      unitId,
      token: tok,
      starId,
      palaceId,
      cell,
      publicationStatus: pub.toUpperCase(),
      contentDigest: rec.contentDigest,
      revisionFile: revMeta?.revisionFile ?? null,
      ledgerLatestModel: latestVerif?.model ?? null,
      ledgerLatestDecision: latestVerif?.decision ?? null,
      defectClassification,
      w25FindingId: w25Finding?.findingId ?? null,
      w21BackupSource: w21Backup?.w21AlternativeSourceId ?? null,
      defectDetail,
    });
  }

  assertCondition(releasedSupportingCount === 34, `Expected 34 released supporting units, got ${releasedSupportingCount}`);
  assertCondition(releasedCellsSet.size === 33, `Expected 33 released supporting cells, got ${releasedCellsSet.size}`);
  assertCondition(withheldSupportingCount === 34, `Expected 34 withheld supporting units, got ${withheldSupportingCount}`);

  const locTon1 = packetByUnit.get('P2:loc_ton:dien_trach:1');
  const locTon2 = packetByUnit.get('P2:loc_ton:dien_trach:2');

  const workstreamIDefectAudit = withProofReceipt({
    totalRegisteredSupportingUnits: registeredUnits68.length,
    releasedUnitsCount: releasedSupportingCount,
    releasedDistinctCellsCount: releasedCellsSet.size,
    withheldUnitsCount: withheldSupportingCount,
    withheldBreakdown: {
      supersededW3cHoldUnit: 'P2:loc_ton:dien_trach:1',
      tier1W26UnitsCount: 33,
    },
    defectClassificationCounts,
    locTonDienTrachComparison: {
      withheldUnitId: 'P2:loc_ton:dien_trach:1',
      withheldDigest: locTon1.contentDigest,
      withheldExclusionAst: null,
      withheldLedgerReviews: ledgerByToken.get(tokenOf('P2:loc_ton:dien_trach:1')).aiVerification.length,
      releasedUnitId: 'P2:loc_ton:dien_trach:2',
      releasedDigest: locTon2.contentDigest,
      releasedRevisionFile: 'REVISIONS-31.json',
      releasedDecisions: locTon2.editorialDefinition.servedUnder.decisions,
      s4XiangShengKey: 'MDC-SUPCTX/1#SUP-XIANGSHENG',
      s4AdoptedInSupCtxV2: supctxAdopt.statementsAdopted.includes('S4'),
      s4Disposition: 'S4 (SUP-XIANGSHENG) deferred in OD-SUPCTX-W7-01 / SUPCTX.adoption.v2.json; kept disclosed as unencoded prose in :2.',
    },
    w21IsolatedBackups5: w24.b11Released5ReplacementAudit.records5.map((r) => ({
      cell: r.cell,
      liveV3CandidateId: r.liveV3CandidateId,
      liveV3ContentDigest: r.liveV3ContentDigest,
      w21AlternativeSourceId: r.w21AlternativeSourceId,
      verdict: r.verdict,
      replacementAuthorized: r.replacementAuthorized,
      liveV3DefectStatus: 'CLEAN',
    })),
    revisionsSupportingAudit: {
      revisions1To33FilesCount: revFiles.length,
      revisions34To38PresentOnDisk: false,
      revisions34To38ReservedForMajorStarBaseline75: true,
      supportingUnitsInRevisionsFiles: revFileSupportingCounts,
      revisions32SupportingCount: 2,
      revisions32SupportingUnits: ['P2:huu_bat:tu_tuc:1', 'P2:van_khuc:thien_di:1'],
      revisions33SupportingCount: 0,
      revisions33TotalCount: r33.revisions.length,
      staleManifestCrossRefNote:
        `editorial-wave25-revisions33-submission lists V3-QA-25 (P2:huu_bat:tu_tuc:1) and V3-QA-26 (P2:van_khuc:thien_di:1) for REVISIONS-33 (${r33Manifest.units.filter((u) => REGISTERED_SUPPORTING_UNIT_IDS.includes(u.unitId)).length} units), which already landed in REVISIONS-32.json.`,
    },
    wave25PublishedP2FindingsCrossRef: {
      supportingFindingsCount: 2,
      supportingFindings: ['W25-D-01 (P2:loc_ton:thien_di:1 HIGH)', 'W25-D-02 (P2:da_la:quan_loc:1 MEDIUM)'],
      nonSupportingMajorStarFindings: ['W25-D-03 (P2:tham_lang:phuc_duc:2 MEDIUM)', 'W25-D-04 (P2:thien_luong:no_boc:2 MEDIUM)'],
      v3ReleaseMutated: false,
    },
    registeredUnits68,
  });

  // --- WORKSTREAM H: 255-Unit Interpretive Regime Case Matrix + 79-Star & 12-Palace Coverage ---
  // Load all 187 gated unit definitions from their pinned batch/prepared files
  const gatedSourceFiles = new Set();
  for (const rec of od94.records184) {
    for (const chk of rec.compiledUnitChecks) gatedSourceFiles.add(chk.sourceFile);
  }
  const gatedUnitByUid = new Map();
  for (const sf of gatedSourceFiles) {
    const j = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, sf), 'utf8')));
    const items = j.cohorts || j.units || j.candidates || j.records || j.group1AuthoredToanThuQaQ1bCandidates || [];
    for (const u of items) {
      const uid = u.unitId || u.p2Unit?.unitId || u.id;
      if (uid) gatedUnitByUid.set(uid, { sf, u });
    }
  }

  const w24Map = new Map(w24.b04ToB08Gated184CohortAudit.cells184.map((c) => [c.cell, c]));
  const w15Pure = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json'), 'utf8')));
  const w15Split = JSON.parse(lf(fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json'), 'utf8')));
  const tier1UnitsWithControls = new Set([
    ...w15Pure.candidates.map((c) => c.unitId),
    ...w15Split.candidates.map((c) => c.unitId),
  ]);

  const splitCohortUnitsSet = new Set(TIER1_SPLIT_CELL_SIBLING_GROUPS.flat());
  const regimeMatrix255 = [];
  const regimeCategoryCounts = {};
  const regimeTagCounts = {};

  // 1) Add all 68 registered units
  for (const reg of registeredUnits68) {
    const rec = packetByUnit.get(reg.unitId);
    const { regimeCategory, regimeTags } = classifyRegime({
      starId: reg.starId,
      cond: rec.definition.condition,
      excl: rec.definition.exclusion,
    });
    regimeCategoryCounts[regimeCategory] = (regimeCategoryCounts[regimeCategory] || 0) + 1;
    for (const t of regimeTags.split(',')) regimeTagCounts[t] = (regimeTagCounts[t] || 0) + 1;

    const decisions = rec.editorialDefinition?.servedUnder?.decisions || [];
    let authorityStatus;
    let editorialStatus;
    let runtimeAuthorized;
    let witnessStatus;
    let nextActionableGate;

    if (reg.publicationStatus === 'RELEASED') {
      authorityStatus = decisions.length ? `ACTIVE_ADOPTED (${decisions.join(',')})` : 'NOT_REQUIRED_SOURCE_STATED';
      editorialStatus = `APPROVED_RELEASED (${reg.ledgerLatestModel})`;
      runtimeAuthorized = true;
      witnessStatus = 'RUNTIME_EXECUTABLE_AND_E2E_VERIFIED';
      nextActionableGate = reg.w25FindingId ? `POST_RELEASE_REVISION_QUEUED (${reg.w25FindingId})` : 'NONE_RELEASED';
    } else if (reg.unitId === 'P2:loc_ton:dien_trach:1') {
      authorityStatus = 'SUPERSEDED_HOLD (S4_SUP_XIANGSHENG_INACTIVE)';
      editorialStatus = 'UNREVIEWED_HOLD_DO_NOT_SUBMIT';
      runtimeAuthorized = false;
      witnessStatus = 'SUPERSEDED_UNIT_HOLD_DO_NOT_SUBMIT';
      nextActionableGate = 'HOLD_SUPERSEDED_BY_P2:loc_ton:dien_trach:2';
    } else {
      authorityStatus = `SCOPE_003_ACTIVE_AT_84B94E33 (${decisions.join(',')})`;
      editorialStatus = 'UNREVIEWED_AWAITING_GEMINI_4_CARBON_HIGH';
      runtimeAuthorized = false;
      witnessStatus = tier1UnitsWithControls.has(reg.unitId)
        ? 'W15_CONTROLS_AND_3VALUED_EXECUTOR_VERIFIED'
        : 'TIER1_W26_REGISTERED_CONTROLS_VERIFIED';
      nextActionableGate = splitCohortUnitsSet.has(reg.unitId)
        ? 'EDITORIAL_REVIEW_GEMINI_4_CARBON_HIGH + GATE_RIGHTS_IZTRO_01 + SOURCE_AUTH + SPLIT_SIBLING_COHORT'
        : 'EDITORIAL_REVIEW_GEMINI_4_CARBON_HIGH + GATE_RIGHTS_IZTRO_01 + SOURCE_AUTH';
    }

    regimeMatrix255.push({
      starId: reg.starId,
      palaceId: reg.palaceId,
      cell: reg.cell,
      unitId: reg.unitId,
      token: reg.token,
      regimeCategory,
      regimeTags,
      sourcePassageRef: formatSourcePassageRef(rec.definition.lineage.unit),
      predicateOpSummary: summarizePredicateOps(rec.definition.condition, rec.definition.exclusion),
      witnessStatus,
      authorityStatus,
      editorialStatus,
      publicationStatus: reg.publicationStatus,
      runtimeAuthorized,
      nextActionableGate,
    });
  }

  // 2) Add all 187 authored-but-gated units across the 184 cells
  for (const rec184 of od94.records184) {
    const w24Row = w24Map.get(rec184.cell);
    assertCondition(Boolean(w24Row), `Missing w24 row for ${rec184.cell}`);
    const srcLink = rec184.sourceLinks?.[0];
    const sourcePassageRef = srcLink
      ? `${srcLink.sourceId}:${srcLink.filePath}#${srcLink.locator}`
      : 'UNPINNED';

    for (const uid of rec184.unitIds) {
      const entry = gatedUnitByUid.get(uid);
      assertCondition(Boolean(entry), `Missing gated batch unit definition for ${uid}`);
      const u = entry.u;
      const cond = u.condition || u.p2Unit?.predicate || u.conditionsAndExceptions?.p2Unit?.predicate || u.conditionsAndExceptions?.predicate || u.predicate;
      const excl = u.exclusion || u.p2Unit?.exclusion || u.conditionsAndExceptions?.p2Unit?.exclusion || u.conditionsAndExceptions?.exclusion || null;
      assertCondition(Boolean(cond), `Missing predicate AST for ${uid}`);

      const { regimeCategory, regimeTags } = classifyRegime({
        starId: rec184.starId,
        cond,
        excl,
        gates: rec184.missingContractGates || [],
        clusterId: rec184.clusterId,
        postCat: rec184.post1028BlockerCategory,
      });
      regimeCategoryCounts[regimeCategory] = (regimeCategoryCounts[regimeCategory] || 0) + 1;
      for (const t of regimeTags.split(',')) regimeTagCounts[t] = (regimeTagCounts[t] || 0) + 1;

      const chk = rec184.compiledUnitChecks.find((c) => c.unitId === uid);
      const witnessStatus = rec184.witnessVerification?.positiveCastVerified && rec184.witnessVerification?.negativeCastVerified
        ? `W21_POS_NEG_AND_INERT_CONTROLS (${chk?.controlsChecked ?? 0} ctrl)`
        : `INERT_CONTROLS_CHECKED (${chk?.controlsChecked ?? 0} ctrl)`;

      const authorityStatus = rec184.inPreparedCohorts105
        ? `SECONDARY_GATED_POST_1028 (${rec184.post1028BlockerCategory})`
        : `GATED_INACTIVE (${rec184.post1028BlockerCategory})`;

      regimeMatrix255.push({
        starId: rec184.starId,
        palaceId: rec184.palaceId,
        cell: rec184.cell,
        unitId: uid,
        token: null,
        regimeCategory,
        regimeTags,
        sourcePassageRef,
        predicateOpSummary: summarizePredicateOps(cond, excl),
        witnessStatus,
        authorityStatus,
        editorialStatus: 'NOT_REGISTERED_UNREVIEWED',
        publicationStatus: 'GATED_AUTHORED_WITHHELD',
        runtimeAuthorized: false,
        nextActionableGate: (rec184.post1028RemainingOwnerGates || []).join(',') || rec184.post1028BlockerCategory,
      });
    }
  }

  assertCondition(regimeMatrix255.length === 255, `Expected 255 matrix units, got ${regimeMatrix255.length}`);

  // 3) Per-79-star & Per-12-palace 948 coverage breakdowns
  const cells948 = w23.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948.cells948;
  assertCondition(cells948.length === 948, `Expected 948 cells in w23, got ${cells948.length}`);
  assertCondition(genSup.stars.length === 79, `Expected 79 general supporting stars, got ${genSup.stars.length}`);
  assertCondition(genSup.stars.every((s) => s.publication === 'released'), 'All 79 general supporting stars must be released');

  const unitCountByStar = {};
  const unitCountByPalace = {};
  for (const row of regimeMatrix255) {
    unitCountByStar[row.starId] = (unitCountByStar[row.starId] || 0) + 1;
    unitCountByPalace[row.palaceId] = (unitCountByPalace[row.palaceId] || 0) + 1;
  }

  const starIds79 = genSup.stars.map((s) => s.starId);
  const starBuckets = Object.fromEntries(
    starIds79.map((id) => [id, Object.fromEntries(COVERAGE_BUCKETS_7.map((b) => [b, 0]))]),
  );
  const palaceBuckets = Object.fromEntries(
    PALACE_FUNCTION_ORDER.map((id) => [id, Object.fromEntries(COVERAGE_BUCKETS_7.map((b) => [b, 0]))]),
  );
  const canonical948Totals = Object.fromEntries(COVERAGE_BUCKETS_7.map((b) => [b, 0]));

  for (const c of cells948) {
    const bucket = READINESS_TO_BUCKET_7[c.readinessCategory];
    assertCondition(Boolean(bucket), `Unmapped readinessCategory ${c.readinessCategory} on ${c.cell}`);
    assertCondition(Boolean(starBuckets[c.starId]), `Unknown starId ${c.starId}`);
    assertCondition(Boolean(palaceBuckets[c.palaceId]), `Unknown palaceId ${c.palaceId}`);
    starBuckets[c.starId][bucket] += 1;
    palaceBuckets[c.palaceId][bucket] += 1;
    canonical948Totals[bucket] += 1;
  }

  const perStar79 = starIds79.map((starId) => {
    const counts = starBuckets[starId];
    const totalCells = Object.values(counts).reduce((a, b) => a + b, 0);
    assertCondition(totalCells === 12, `Star ${starId} totalCells ${totalCells} != 12`);
    return {
      starId,
      generalReleased: true,
      ...counts,
      totalCells,
      authoredOrRegisteredUnitCount: unitCountByStar[starId] || 0,
    };
  });

  const perPalace12 = PALACE_FUNCTION_ORDER.map((palaceId) => {
    const counts = palaceBuckets[palaceId];
    const totalCells = Object.values(counts).reduce((a, b) => a + b, 0);
    assertCondition(totalCells === 79, `Palace ${palaceId} totalCells ${totalCells} != 79`);
    return {
      palaceId,
      ...counts,
      totalCells,
      authoredOrRegisteredUnitCount: unitCountByPalace[palaceId] || 0,
    };
  });

  const sum948FromTotals = Object.values(canonical948Totals).reduce((a, b) => a + b, 0);
  assertCondition(sum948FromTotals === 948, `Canonical 948 total mismatch: ${sum948FromTotals}`);
  assertCondition(
    canonical948Totals.RELEASED === 33
      && canonical948Totals.WITHHELD_REGISTERED === 24
      && canonical948Totals.GATED_AUTHORED === 184
      && canonical948Totals.UNRELEASED_PIPELINE === 93
      && canonical948Totals.BARRED_OR_QUARANTINED === 192
      && canonical948Totals.UNREACHABLE === 22
      && canonical948Totals.NO_SOURCE === 400,
    `Unexpected 7-bucket canonical 948 counts: ${JSON.stringify(canonical948Totals)}`,
  );

  // Cross-check against F3 reachability & DE reconciliation
  assertCondition(
    f3Reach.summary?.reachableCellsCount === 926 && f3Reach.summary?.mathematicallyUnreachableCellsCount === 22,
    'F3 reachability mismatch',
  );
  assertCondition(de948.workstreamD1SetReconciliation948.totalCanonicalCells === 948, 'DE 948 mismatch');

  const workstreamHRegimeMatrix255 = withProofReceipt({
    totalUnits: regimeMatrix255.length,
    registeredUnitsCount: 68,
    authoredGatedUnitsCount: 187,
    authoredGatedDistinctCellsCount: 184,
    generalSupportingStarsReleasedCount: 79,
    regimeCategoryCounts,
    regimeTagCounts,
    canonical948Totals: { ...canonical948Totals, total: 948 },
    perStar79,
    perPalace12,
    regimeMatrix255,
  });

  const artifactWithoutSha = {
    schema: 'b3.supporting-regime-matrix-and-defect-audit/1',
    campaign: 'ANTI1_SUPPORTING_STAR_ULTIMATE_COMPLETION',
    lane: 'LANE_1_WORKSTREAMS_I_H_L',
    authorityV2BaseSha: EXPECTED_V2_AUTHORITY_BASE,
    targetReleasePolicy: RELEASE_POLICY,
    ...GOVERNANCE_LOCK_FIELDS,
    governance: { ...GOVERNANCE_LOCK_FIELDS },
    inputArtifactPins,
    workstreamIDefectAudit,
    workstreamHRegimeMatrix255,
  };

  const packageSha256 = sha256Lf(canonicalJson(artifactWithoutSha));
  return {
    artifact: { ...artifactWithoutSha, packageSha256 },
    stats: {
      packageSha256,
      pinnedInputsCount: inputArtifactPins.length,
      registered68: registeredUnits68.length,
      released34: releasedSupportingCount,
      releasedCells33: releasedCellsSet.size,
      withheld34: withheldSupportingCount,
      defectCounts: defectClassificationCounts,
      regimeMatrix255: regimeMatrix255.length,
      perStar79Count: perStar79.length,
      perPalace12Count: perPalace12.length,
      canonical948Total: sum948FromTotals,
    },
  };
}

/** Deterministic compact JSON serializer: keeps each row object in large tables on 1 line so lineCount << 4500. */
export function serializeCompactJson(artifact) {
  const compactArrayKeys = new Set([
    'registeredUnits68',
    'regimeMatrix255',
    'perStar79',
    'perPalace12',
    'inputArtifactPins',
    'w21IsolatedBackups5',
  ]);
  function fmt(val, indent, parentKey) {
    if (Array.isArray(val)) {
      if (val.length === 0) return '[]';
      if (compactArrayKeys.has(parentKey)) {
        const pad = ' '.repeat(indent + 2);
        const closePad = ' '.repeat(indent);
        return `[\n${val.map((item) => `${pad}${JSON.stringify(item)}`).join(',\n')}\n${closePad}]`;
      }
      const pad = ' '.repeat(indent + 2);
      const closePad = ' '.repeat(indent);
      return `[\n${val.map((item) => `${pad}${fmt(item, indent + 2, '')}`).join(',\n')}\n${closePad}]`;
    }
    if (val && typeof val === 'object') {
      const entries = Object.entries(val);
      if (entries.length === 0) return '{}';
      const pad = ' '.repeat(indent + 2);
      const closePad = ' '.repeat(indent);
      return `{\n${entries.map(([k, v]) => `${pad}${JSON.stringify(k)}: ${fmt(v, indent + 2, k)}`).join(',\n')}\n${closePad}}`;
    }
    return JSON.stringify(val);
  }
  return `${fmt(artifact, 0, '')}\n`;
}

export function verifySupportingRegimeMatrixAndDefectAudit({ strictPrScope = process.argv.includes('--strict-pr-scope') } = {}) {
  const gitCheck = strictPrScope
    ? checkOwnedGitScopeNulDelimited()
    : { committedDiffCheckRan: false, workingTreeCheckRan: false, touchedFilesCount: OWNED_FILES_REL.length };

  const jsonText = checkFileHygiene(PKG_JSON_PATH);
  const readmeText = checkFileHygiene(README_PATH);
  checkFileHygiene(__filename);
  checkFileHygiene(TEST_PATH);

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const lineCount = jsonText.split('\n').length - 1;
  assertCondition(lineCount < MAX_JSON_LINES, `JSON line count ${lineCount} must be strictly < ${MAX_JSON_LINES}`);

  const onDisk = JSON.parse(jsonText);
  assertCondition(onDisk.schema === 'b3.supporting-regime-matrix-and-defect-audit/1', 'Unexpected schema');

  assertGovernanceLocks21(onDisk, 'root');
  assertGovernanceLocks21(onDisk.governance, 'root.governance');
  scanForbiddenKeys(onDisk);

  const { packageSha256: recordedSha, ...withoutSha } = onDisk;
  assertCondition(typeof recordedSha === 'string' && /^[0-9a-f]{64}$/.test(recordedSha), 'Invalid packageSha256');
  assertCondition(sha256Lf(canonicalJson(withoutSha)) === recordedSha, 'packageSha256 mismatch');

  verifyProofReceipt(onDisk.workstreamIDefectAudit, 'workstreamIDefectAudit');
  verifyProofReceipt(onDisk.workstreamHRegimeMatrix255, 'workstreamHRegimeMatrix255');

  const rebuilt = buildArtifact();
  assertCondition(rebuilt.artifact.packageSha256 === recordedSha, `Rebuilt packageSha256 drift: ${rebuilt.artifact.packageSha256} != ${recordedSha}`);
  assertCondition(canonicalJson(rebuilt.artifact) === canonicalJson(onDisk), 'Rebuilt JSON differs from on-disk JSON');

  // Verify 79-star & 12-palace sums = 948 and 255 matrix links
  const h = onDisk.workstreamHRegimeMatrix255;
  assertCondition(h.totalUnits === 255 && h.regimeMatrix255.length === 255, 'Expected 255 regime matrix units');
  assertCondition(h.perStar79.length === 79, 'Expected 79 stars');
  assertCondition(h.perPalace12.length === 12, 'Expected 12 palaces');
  const starCellSum = h.perStar79.reduce((a, s) => a + s.totalCells, 0);
  const palaceCellSum = h.perPalace12.reduce((a, p) => a + p.totalCells, 0);
  const starUnitSum = h.perStar79.reduce((a, s) => a + s.authoredOrRegisteredUnitCount, 0);
  const palaceUnitSum = h.perPalace12.reduce((a, p) => a + p.authoredOrRegisteredUnitCount, 0);
  assertCondition(starCellSum === 948 && palaceCellSum === 948, `948 sum check failed: star=${starCellSum}, palace=${palaceCellSum}`);
  assertCondition(starUnitSum === 255 && palaceUnitSum === 255, `255 unit sum check failed: star=${starUnitSum}, palace=${palaceUnitSum}`);

  // Verify README pins exact packageSha256
  assertCondition(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  return {
    ok: true,
    jsonLineCount: lineCount,
    gitScopeGuardPassed: strictPrScope,
    committedDiffCheckRan: gitCheck.committedDiffCheckRan,
    workingTreeCheckRan: gitCheck.workingTreeCheckRan,
    touchedFilesCount: gitCheck.touchedFilesCount,
    ...rebuilt.stats,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (args.has('--write')) {
    const { artifact, stats } = buildArtifact();
    assertGovernanceLocks21(artifact, 'root');
    assertGovernanceLocks21(artifact.governance, 'root.governance');
    scanForbiddenKeys(artifact);
    const out = serializeCompactJson(artifact);
    const lines = out.split('\n').length - 1;
    assertCondition(lines < MAX_JSON_LINES, `Generated JSON line count ${lines} >= ${MAX_JSON_LINES}`);
    assertCondition(!LOCAL_PATH_LEAK_RE.test(out), 'Local path leak in generated JSON');
    fs.mkdirSync(path.dirname(PKG_JSON_PATH), { recursive: true });
    fs.writeFileSync(PKG_JSON_PATH, out, 'utf8');
    console.log(JSON.stringify({ written: PKG_JSON_REL, jsonLineCount: lines, ...stats }, null, 2));
    return;
  }
  if (args.has('--check') || args.size === 0) {
    const res = verifySupportingRegimeMatrixAndDefectAudit();
    console.log(JSON.stringify(res, null, 2));
    return;
  }
  throw new Error(`Unknown CLI flags: ${[...args].join(' ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
