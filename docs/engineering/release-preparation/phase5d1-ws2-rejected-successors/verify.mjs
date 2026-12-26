#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import {
  EDITORIAL_FIELDS,
  V3_LIBRARY_ID,
  digestOf,
  equal,
  exact,
  rightsWordingIn,
  tokenOf,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { V3_REVISIONS_SCHEMA, applyV3Revisions } from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import { V3_LIBRARY, readV3Inputs } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  AI_RUBRIC_VERSION,
  BLOCKING_SEVERITIES,
  DIMENSIONS,
  RELEASE_POLICY,
  aiReportPath,
  decisionFromReport,
  decisionProblem,
  readReport,
  reportConsistencyProblem,
  textRegressionReasons,
} from '../../../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { BUNDLE_SCHEMA } from '../../../../scripts/release/prepare-ai-review.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_DIR = __dirname;
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_REL = 'docs/engineering/release-preparation/phase5d1-ws2-rejected-successors';
const PR1109_REL = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery';

const LOCAL_PATH_RE = new RegExp(
  `(?:(?:^|[^A-Za-z0-9+.-])[A-Za-z]:[\\\\/]|${'file:'}///|/(?:Users|home)/|\\\\\\\\[A-Za-z0-9._-]+\\\\[A-Za-z0-9._-]+)`,
  'u',
);
const HAN_RE = /\p{Script=Han}/u;
const HEX64_RE = /^[0-9a-f]{64}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const PR1109_PARENT_CONVERSATION_ID = '19215a48-c883-40e9-a3a5-76b4fc56037c';
const WS2_PARENT_CONVERSATION_ID = '156231b0-87e4-433a-97d2-cdc681cdc3b3';
const WS2_AUTHOR_SESSION_ID = 'ac774eab-520d-4129-9c0d-6f07cd55f42b';

const EXPECTED_TOP_LEVEL_FILES = new Set([
  'README.md',
  'REVISIONS-48.staged.json',
  'verify.mjs',
  'verify.test.mjs',
  'ws2-remediation-summary.v1.json',
]);
const EXPECTED_TOP_LEVEL_DIRS = new Set(['staged-r1-bundles', 'staged-r1-reviews']);

const REVISION_KEYS = Object.freeze([
  'starId',
  'baseDigest',
  'revision',
  'motivatedBy',
  'editorial',
  'sentenceMap',
  'rationale',
]);

const EXPECTED_UNITS = Object.freeze({
  'P2:huu_bat:menh:3': Object.freeze({
    token: 'v3u-UDI6aHV1X2JhdDptZW5oOjM',
    baseDigest: 'f01958210a0521847122f3e704a7b6fb44ede61128c878320c72ab7ade6a50cd',
    stagedRejectionPath:
      'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/staged-editorial-reviews/v3u-UDI6aHV1X2JhdDptZW5oOjM-f01958210a05.json',
    authoredPath:
      'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/explicit-exp4.authored.json',
    unchangedFields: Object.freeze([
      'conditionVi',
      'exclusionVi',
      'cautionVi',
      'relationNoticeVi',
      'attributionVi',
      'sourceDisclosureVi',
    ]),
    expectedCandidateVersion: 'supporting-toan-thu-explicit-exp4.1+r1',
    expectedReviewerSessionId: '164c23ff-a99e-4e8b-b438-f35586eb48c9',
    expectedTranscriptJsonlSha256: 'bba8ecaf1fd8ecb1f2d610e5967a4fde7d4827d3e046cdd944bc372e2030036f',
    expectedTranscriptFullSha256: '5f0e52e71838d09604795fe71a3e54645b9a28b162ecb0d9d0749b0ab2c2d8cc',
  }),
  'P2M3:pha_quan:menh:28': Object.freeze({
    token: 'v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4',
    baseDigest: '55f913b6ff83118ca8313f9eb0a4324ea0219b8f4211b9a15ddcef1d7bba5cdd',
    stagedRejectionPath:
      'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/staged-editorial-reviews/v3u-UDJNMzpwaGFfcXVhbjptZW5oOjI4-55f913b6ff83.json',
    authoredPath:
      'docs/engineering/release-preparation/menh-pha-quan-r2-cohort/candidates.authored.json',
    unchangedFields: Object.freeze([
      'paragraphs',
      'conditionVi',
      'cautionVi',
      'attributionVi',
      'sourceDisclosureVi',
    ]),
    expectedCandidateVersion: 'menh-pha-quan-r2-vi/2+r1',
    expectedReviewerSessionId: 'ee255171-87ce-44b6-b847-a2e70de32119',
    expectedTranscriptJsonlSha256: 'ce1c2d95e5f94104b464df5f1f1ca4eb16b60892949445b467181ade29d25a3b',
    expectedTranscriptFullSha256: '9f9390135bf385b1a0e39430888946dd2f19c47885129199d6074d550dc72316',
  }),
});

const REQUIRED_GOVERNANCE_LOCKS = Object.freeze({
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  publicExposure: false,
  ownerAuthorized: false,
  releaseAuthorized: false,
  isPermissionToPublish: false,
  claimedReleasedDelta: 0,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  winner: null,
  netting: false,
  scoring: 'NONE',
});

const REQUIRED_README_GOVERNANCE_LOCKS = Object.freeze([
  'status: "INERT"',
  'publication: "WITHHELD"',
  'editorialRelease: "WITHHELD"',
  'interpretationAllowed: false',
  'publicExposure: false',
  'ownerAuthorized: false',
  'releaseAuthorized: false',
  'isPermissionToPublish: false',
  'claimedReleasedDelta: 0',
  'sourceAuthentication: "UNRESOLVED"',
  'rights: "UNRESOLVED"',
  'winner: null',
  'netting: false',
  'scoring: "NONE"',
]);

const lf = (s) => s.replace(/\r\n/g, '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
export const canonicalJson = (v) =>
  Array.isArray(v)
    ? `[${v.map(canonicalJson).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`
      : JSON.stringify(v);
export const canonicalSha256 = (v) => sha256Lf(canonicalJson(v));

function assertSafeRelSegments(relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || relPath.includes('\0') || relPath.includes('\\')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  if (path.isAbsolute(relPath)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const segments = relPath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  return segments;
}

function resolveContainedFile(baseDir, relPath, label) {
  const segments = assertSafeRelSegments(relPath, label);
  const baseReal = fs.realpathSync(baseDir);
  const resolved = path.resolve(baseReal, ...segments);
  const prefix = baseReal.endsWith(path.sep) ? baseReal : `${baseReal}${path.sep}`;
  if (!resolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const stat = fs.lstatSync(resolved);
  if (stat.isSymbolicLink() || !stat.isFile()) throw new Error(`SYMLINK_OR_NON_FILE_FORBIDDEN:${label}`);
  const realResolved = fs.realpathSync(resolved);
  if (!realResolved.startsWith(prefix)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  return realResolved;
}

function stripPkgPrefix(relPath, label) {
  const expectedPrefix = `${PKG_REL}/`;
  if (typeof relPath !== 'string' || !relPath.startsWith(expectedPrefix)) {
    throw new Error(`PKG_PREFIX_MISSING:${label}`);
  }
  const inner = relPath.slice(expectedPrefix.length);
  assertSafeRelSegments(inner, label);
  return inner;
}

function assertHygiene(absPath, relLabel) {
  const raw = fs.readFileSync(absPath);
  if (raw.includes(0x0d)) throw new Error(`CRLF_FORBIDDEN:${relLabel}`);
  if (raw.length === 0 || raw.at(-1) !== 0x0a) throw new Error(`MISSING_FINAL_LF:${relLabel}`);
  const text = raw.toString('utf8');
  if (/[ \t]+$/m.test(text)) throw new Error(`TRAILING_WHITESPACE:${relLabel}`);
  if (LOCAL_PATH_RE.test(text)) throw new Error(`LOCAL_PATH_LEAK:${relLabel}`);
  return { raw, text };
}

function assertGovernanceLocks(doc, label) {
  for (const [k, v] of Object.entries(REQUIRED_GOVERNANCE_LOCKS)) {
    if (doc?.[k] !== v) throw new Error(`GOVERNANCE_LOCK_BROKEN:${label}:${k}:${String(doc?.[k])}`);
  }
}

function checkEditorialHygiene(editorial, label) {
  if (!validPublicEditorial(editorial)) throw new Error(`INVALID_PUBLIC_EDITORIAL:${label}`);
  const served = [
    ...editorial.paragraphs,
    editorial.conditionVi,
    editorial.exclusionVi,
    editorial.cautionVi,
    editorial.detailVi,
    editorial.relationNoticeVi,
    editorial.attributionVi,
    editorial.sourceDisclosureVi,
  ];
  for (const s of served) {
    if (HAN_RE.test(s)) throw new Error(`HAN_CHAR_FORBIDDEN:${label}`);
    if (LOCAL_PATH_RE.test(s)) throw new Error(`LOCAL_PATH_LEAK:${label}`);
    const predHits = personalPredictionHits(s);
    if (predHits.length > 0) {
      throw new Error(`PERSONAL_PREDICTION_FORBIDDEN:${label}:${predHits.map((h) => h.kind).join(',')}`);
    }
    const regReasons = textRegressionReasons(s);
    if (regReasons.length > 0) {
      throw new Error(`TEXT_REGRESSION_FORBIDDEN:${label}:${regReasons.join(',')}`);
    }
  }
  const pubShape = {
    paragraphs: editorial.paragraphs,
    conditionVi: editorial.conditionVi,
    exclusionVi: editorial.exclusionVi,
    cautionVi: editorial.cautionVi,
    sourceExplanationVi: editorial.detailVi,
    relationNoticeVi: editorial.relationNoticeVi,
    attributionVi: editorial.attributionVi,
    sourceDisclosureVi: editorial.sourceDisclosureVi,
  };
  if (rightsWordingIn(pubShape)) throw new Error(`RIGHTS_WORDING_FORBIDDEN:${label}`);
}

function assertHuuBatMenh3Fixes(rev, authoredCand) {
  const ed = rev.editorial;
  const p0 = ed.paragraphs[0] ?? '';
  const p1 = ed.paragraphs[1] ?? '';
  if (ed.paragraphs.length !== 2) throw new Error('HB3_PARAGRAPH_COUNT_INVALID');
  const nheRe = /(?<![\p{L}\p{N}])nhẹ(?![\p{L}\p{N}])/iu;
  if (nheRe.test(p0) || nheRe.test(ed.detailVi)) throw new Error('HB3_SOFTENED_NHE_FORBIDDEN');
  if (/thương tật/iu.test(p0) || /thương tật/iu.test(ed.detailVi)) throw new Error('HB3_UNSUPPORTED_THUONG_TAT_FORBIDDEN');
  if (!p0.includes('tuy mang bệnh tật nhưng nhờ đó tránh được tai họa hung hiểm.')) {
    throw new Error('HB3_P0_MISSING_UNSOFTENED_DAI_TAT');
  }
  if (/công danh tầm thường/iu.test(p1)) throw new Error('HB3_P1_NARROWED_CONG_DANH_FORBIDDEN');
  if (!p1.includes('sát tinh tụ hội thì chủ về tầm thường')) throw new Error('HB3_P1_MISSING_CHU_THUONG_DUNG');
  if (/tai họa kích hoạt/iu.test(ed.detailVi)) throw new Error('HB3_DETAIL_AMBIGUITY_FORBIDDEN');
  if (!ed.detailVi.includes('tuy mang bệnh tật nhưng nhờ đó tránh được tai họa hung hiểm.')) {
    throw new Error('HB3_DETAIL_NOT_ALIGNED_WITH_P0');
  }
  if (!rev.rationale.includes('definition.lineage.unit.gloss')) {
    throw new Error('HB3_RATIONALE_MISSING_GLOSS_IMMUTABILITY_NOTE');
  }
  for (const field of EXPECTED_UNITS['P2:huu_bat:menh:3'].unchangedFields) {
    if (!equal(ed[field], authoredCand.editorial[field])) {
      throw new Error(`UNCHANGED_FIELD_DRIFT:P2:huu_bat:menh:3:${field}`);
    }
  }
}

function assertPhaQuanMenh28Fixes(rev, authoredCand) {
  const ed = rev.editorial;
  const ex = ed.exclusionVi;
  const det = ed.detailVi;
  const rel = ed.relationNoticeVi;

  for (const [fname, text] of [
    ['exclusionVi', ex],
    ['detailVi', det],
  ]) {
    if (!text.includes('trụ năm Bính Dần hoặc Mậu Dần')) throw new Error(`PQ28_${fname}_MISSING_READING_1`);
    if (!text.includes('thiên can Bính hoặc Mậu')) throw new Error(`PQ28_${fname}_MISSING_READING_2`);
    if (!text.includes('can Bính, can Mậu hoặc chi năm Dần')) throw new Error(`PQ28_${fname}_MISSING_READING_3`);
  }
  if (/người sinh năm Bính, Mậu năm Dần/iu.test(det)) throw new Error('PQ28_DETAIL_AWKWARD_PHRASING_FORBIDDEN');
  if (/cho Bính, Mậu sinh năm Dần/iu.test(ex)) throw new Error('PQ28_EXCLUSION_UNQUALIFIED_BINH_MAU_DAN_FORBIDDEN');

  for (const [fname, text] of [
    ['exclusionVi', ex],
    ['relationNoticeVi', rel],
  ]) {
    if (!/nam mệnh/iu.test(text)) throw new Error(`PQ28_${fname}_MISSING_NAM_MENH`);
    if (!text.includes('Liêm Trinh')) throw new Error(`PQ28_${fname}_MISSING_LIEM_TRINH`);
    if (!text.includes('Hỏa Tinh, Kình Dương, Đà La')) throw new Error(`PQ28_${fname}_MISSING_HOA_DUONG_DA`);
  }
  if (/Liêm Trinh luôn đối cung ở Tý Ngọ/iu.test(rel)) throw new Error('PQ28_UNCITED_GEOMETRY_SHORTHAND_FORBIDDEN');

  const heavyStart = rel.indexOf('cùng chiều bất lợi nặng hơn');
  const openCautionStart = rel.indexOf('ngoài ra còn có hai câu mở đầu mang tính cảnh báo chung');
  if (heavyStart < 0 || openCautionStart < 0 || !(openCautionStart > heavyStart)) {
    throw new Error('PQ28_RELATION_OPENING_CAUTIONS_NOT_SEPARATED');
  }
  const heavyClause = rel.slice(heavyStart, openCautionStart);
  if (/câu mở đầu/iu.test(heavyClause)) throw new Error('PQ28_RELATION_OPENING_CAUTIONS_GROUPED_UNDER_HEAVY');

  if (!det.includes('cô đơn, tàn tật, giàu sang không lâu và yểu thọ')) throw new Error('PQ28_DETAIL_ADVERSE_SOFTENED');
  if (!rel.includes('cô đơn, tàn tật, giàu sang không lâu, yểu thọ')) throw new Error('PQ28_RELATION_J367_ADVERSE_SOFTENED');
  if (!rel.includes('thương tàn hoặc thọ yểu, chỉ hợp tăng đạo')) throw new Error('PQ28_RELATION_J379_ADVERSE_SOFTENED');

  const smByField = new Map(rev.sentenceMap.map((m) => [m.field, m]));
  const exIds = new Set(smByField.get('exclusionVi')?.sourceIds ?? []);
  if (!exIds.has('J2-367') || !exIds.has('J2-379')) throw new Error('PQ28_EXCLUSION_SENTENCEMAP_MISSING_SOURCES');
  const attrIds = new Set(smByField.get('attributionVi')?.sourceIds ?? []);
  if (!attrIds.has('J2-378') || !attrIds.has('J2-379') || !attrIds.has('J2-382')) {
    throw new Error('PQ28_ATTRIBUTION_SENTENCEMAP_MISSING_SOURCES');
  }

  for (const field of EXPECTED_UNITS['P2M3:pha_quan:menh:28'].unchangedFields) {
    if (!equal(ed[field], authoredCand.editorial[field])) {
      throw new Error(`UNCHANGED_FIELD_DRIFT:P2M3:pha_quan:menh:28:${field}`);
    }
  }
}

function collectPr1109SessionReceipts(readRootText) {
  const manifest = JSON.parse(readRootText(`${PR1109_REL}/evidence-manifest.v1.json`));
  const bug4 = JSON.parse(readRootText(`${PR1109_REL}/bug4-source-attribution-remediation.v1.json`));
  const crossPr = JSON.parse(readRootText(`${PR1109_REL}/cross-pr-reconciliation.v1.json`));
  const log = manifest.independentSessionLog || {};
  const sessionIds = [
    PR1109_PARENT_CONVERSATION_ID,
    ...(log.ws1_editorialReviewers10 || []).map((x) => x.conversationId),
    log.ws2_f5s1Reviewer?.conversationId,
    log.ws3_major5?.researcherId,
    log.ws3_major5?.verifierId,
    log.ws4_supporting34?.researcherAId,
    log.ws4_supporting34?.researcherBId,
    log.ws4_supporting34?.verifierId,
    log.ws5_formationsLifecycle?.auditorId,
    bug4.researcherSessionId,
    crossPr.auditorSessionId,
  ];
  if (sessionIds.some((id) => typeof id !== 'string' || !UUID_RE.test(id)) || new Set(sessionIds).size !== 20) {
    throw new Error('PR1109_SESSION_LOG_INVALID');
  }
  const transcriptJsonlShas = new Set((log.ws1_editorialReviewers10 || []).map((x) => x.transcriptJsonlSha256));
  const transcriptFullShas = new Set((log.ws1_editorialReviewers10 || []).map((x) => x.transcriptFullSha256));
  return { sessionIds, transcriptJsonlShas, transcriptFullShas };
}

function assertTopLevelPackageLayout(pkgDir) {
  const pkgReal = fs.realpathSync(pkgDir);
  const topEntries = fs.readdirSync(pkgReal);
  const expectedTotal = EXPECTED_TOP_LEVEL_FILES.size + EXPECTED_TOP_LEVEL_DIRS.size;
  for (const name of topEntries) {
    const abs = path.join(pkgReal, name);
    const st = fs.lstatSync(abs);
    if (st.isSymbolicLink()) throw new Error(`TOP_LEVEL_SYMLINK_FORBIDDEN:${name}`);
    if (EXPECTED_TOP_LEVEL_FILES.has(name)) {
      if (!st.isFile()) throw new Error(`TOP_LEVEL_TYPE_INVALID:${name}`);
    } else if (EXPECTED_TOP_LEVEL_DIRS.has(name)) {
      if (!st.isDirectory()) throw new Error(`STAGED_SUBDIR_SYMLINK_OR_NON_DIR:${name}`);
    } else {
      throw new Error(`UNLISTED_TOP_LEVEL_ENTRY:${name}`);
    }
  }
  if (topEntries.length !== expectedTotal) throw new Error('TOP_LEVEL_ENTRY_COUNT_MISMATCH');
  for (const sub of EXPECTED_TOP_LEVEL_DIRS) {
    const st = fs.lstatSync(path.join(pkgReal, sub));
    if (st.isSymbolicLink() || !st.isDirectory()) throw new Error(`STAGED_SUBDIR_SYMLINK_OR_NON_DIR:${sub}`);
  }
}

export function verifyWs2RejectedSuccessors({ root = REPO_ROOT, pkgDir = PKG_DIR } = {}) {
  assertTopLevelPackageLayout(pkgDir);

  const readPkgFile = (rel) => {
    const abs = resolveContainedFile(pkgDir, rel, rel);
    return assertHygiene(abs, rel);
  };
  const readPkgJson = (rel) => {
    const { raw, text } = readPkgFile(rel);
    return { raw, text, data: JSON.parse(text), sha256: sha256Lf(text) };
  };
  const readRootText = (rel) => {
    const abs = resolveContainedFile(root, rel, rel);
    return lf(fs.readFileSync(abs, 'utf8'));
  };

  const summaryWrap = readPkgJson('ws2-remediation-summary.v1.json');
  const rev48Wrap = readPkgJson('REVISIONS-48.staged.json');
  const readmeText = readPkgFile('README.md').text;
  readPkgFile('verify.mjs');
  readPkgFile('verify.test.mjs');

  // 1. Strict INERT / WITHHELD governance locks & live ledger/revisions untouched
  assertGovernanceLocks(summaryWrap.data, 'summary');
  if (summaryWrap.data.appliedToLiveLedgerOrReleaseOnBranch !== false) {
    throw new Error('GOVERNANCE_LOCK_BROKEN:summary:appliedToLiveLedgerOrReleaseOnBranch');
  }
  if (summaryWrap.data.preLedgerProvenanceGate?.status !== 'OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING') {
    throw new Error('F12_PROVENANCE_GATE_MISSING');
  }
  const { packageSha256, ...summaryBody } = summaryWrap.data;
  if (!HEX64_RE.test(packageSha256 || '') || canonicalSha256(summaryBody) !== packageSha256) {
    throw new Error('SUMMARY_PACKAGE_SHA_MISMATCH');
  }
  if (!readmeText.includes(packageSha256)) throw new Error('README_MISSING_PACKAGE_SHA');
  for (const lockStr of REQUIRED_README_GOVERNANCE_LOCKS) {
    if (!readmeText.includes(lockStr)) throw new Error(`README_MISSING_GOVERNANCE_LOCK:${lockStr}`);
  }
  if (!readmeText.includes('OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING')) {
    throw new Error('README_MISSING_PROVENANCE_GATE');
  }

  // Ensure REVISIONS-48.json is NOT activated live on this branch
  const liveRev48 = path.join(root, 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-48.json');
  if (fs.existsSync(liveRev48)) throw new Error('LIVE_REVISIONS_48_MUST_NOT_EXIST_BEFORE_F12');

  // 2. Validate REVISIONS-48.staged.json schema & exact remediation contracts
  const rev48 = rev48Wrap.data;
  if (
    !exact(rev48, ['schema', 'libraryId', 'policy', 'revisions']) ||
    rev48.schema !== V3_REVISIONS_SCHEMA ||
    rev48.libraryId !== V3_LIBRARY_ID ||
    rev48.policy !== RELEASE_POLICY ||
    !Array.isArray(rev48.revisions) ||
    rev48.revisions.length !== 2
  ) {
    throw new Error('REVISIONS_48_SCHEMA_INVALID');
  }

  const byStarId = new Map();
  for (const rev of rev48.revisions) {
    if (!exact(rev, REVISION_KEYS)) throw new Error(`REVISION_KEYS_INVALID:${rev?.starId}`);
    if (byStarId.has(rev.starId)) throw new Error(`DUPLICATE_REVISION_STAR:${rev.starId}`);
    byStarId.set(rev.starId, rev);
  }

  const authoredCache = new Map();
  const getAuthoredCandidate = (authoredPath, unitId) => {
    if (!authoredCache.has(authoredPath)) {
      authoredCache.set(authoredPath, JSON.parse(readRootText(authoredPath)));
    }
    const cand = authoredCache.get(authoredPath).candidates.find((c) => c.unitId === unitId);
    if (!cand) throw new Error(`AUTHORED_CANDIDATE_MISSING:${unitId}`);
    return cand;
  };

  for (const [unitId, spec] of Object.entries(EXPECTED_UNITS)) {
    if (tokenOf(unitId) !== spec.token) throw new Error(`TOKEN_INVARIANT_BROKEN:${unitId}`);
    const rev = byStarId.get(spec.token);
    if (!rev) throw new Error(`MISSING_REVISION_FOR_UNIT:${unitId}`);
    if (rev.baseDigest !== spec.baseDigest) throw new Error(`BASE_DIGEST_MISMATCH:${unitId}`);
    if (rev.revision !== 1) throw new Error(`REVISION_NUMBER_INVALID:${unitId}:${rev.revision}`);
    const expectedMotivatedBy = aiReportPath(V3_LIBRARY_ID, spec.token, spec.baseDigest);
    if (rev.motivatedBy !== expectedMotivatedBy) throw new Error(`MOTIVATED_BY_MISMATCH:${unitId}`);
    if (typeof rev.rationale !== 'string' || !rev.rationale.trim()) throw new Error(`RATIONALE_EMPTY:${unitId}`);

    checkEditorialHygiene(rev.editorial, unitId);

    if (
      !Array.isArray(rev.sentenceMap) ||
      rev.sentenceMap.length !== EDITORIAL_FIELDS.length ||
      new Set(rev.sentenceMap.map((m) => m.field)).size !== EDITORIAL_FIELDS.length
    ) {
      throw new Error(`SENTENCEMAP_SHAPE_INVALID:${unitId}`);
    }
    for (const m of rev.sentenceMap) {
      if (!exact(m, ['field', 'sha256', 'sourceIds']) || !EDITORIAL_FIELDS.includes(m.field)) {
        throw new Error(`SENTENCEMAP_ENTRY_INVALID:${unitId}:${m?.field}`);
      }
      const expectedSha = digestOf(rev.editorial[m.field]);
      if (m.sha256 !== expectedSha) throw new Error(`SENTENCEMAP_SHA_MISMATCH:${unitId}:${m.field}`);
      if (!Array.isArray(m.sourceIds) || m.sourceIds.length === 0) {
        throw new Error(`SENTENCEMAP_SOURCES_EMPTY:${unitId}:${m.field}`);
      }
    }

    const authoredCand = getAuthoredCandidate(spec.authoredPath, unitId);
    if (unitId === 'P2:huu_bat:menh:3') assertHuuBatMenh3Fixes(rev, authoredCand);
    if (unitId === 'P2M3:pha_quan:menh:28') assertPhaQuanMenh28Fixes(rev, authoredCand);
  }

  // 3. Live non-circular in-memory applyV3Revisions recomputation, staged +r1 bundles, & staged +r1 reports
  const baseInputs = readV3Inputs(V3_LIBRARY, root);
  if (baseInputs.revisionProblem) throw new Error(`BASE_V3_INPUTS_INVALID:${baseInputs.revisionProblem}`);
  const basePacket = JSON.parse(baseInputs.packet);
  const now = Date.now();
  const registries = V3_LIBRARY.evaluator.readRegistries({ ...baseInputs, now });
  if (registries.reason) throw new Error(`V3_REGISTRIES_INVALID:${registries.reason}`);

  const inMemoryReports = { ...baseInputs.reports };
  for (const spec of Object.values(EXPECTED_UNITS)) {
    const canonicalPath = aiReportPath(V3_LIBRARY_ID, spec.token, spec.baseDigest);
    inMemoryReports[canonicalPath] = readRootText(spec.stagedRejectionPath);
  }

  const applied = applyV3Revisions(basePacket, [rev48Wrap.text], inMemoryReports, () => true);
  const r1RecordsByStar = new Map(applied.packet.records.map((r) => [r.starId, r]));

  const summaryUnits = summaryWrap.data.remediatedUnits;
  if (!Array.isArray(summaryUnits) || summaryUnits.length !== 2) throw new Error('SUMMARY_UNITS_COUNT_INVALID');

  // Author/reviewer session log checks + global 24-session disjointness against PR #1109
  const sessLog = summaryWrap.data.authorReviewerSessionLog;
  if (
    !sessLog ||
    !Array.isArray(sessLog.r1IndependentReviewers) ||
    sessLog.r1IndependentReviewers.length !== 2
  ) {
    throw new Error('WS2_SESSION_LOG_INVALID');
  }
  const pr1109 = collectPr1109SessionReceipts(readRootText);
  const seenSessionIds = new Set(pr1109.sessionIds);
  const seenTranscriptJsonl = new Set(pr1109.transcriptJsonlShas);
  const seenTranscriptFull = new Set(pr1109.transcriptFullShas);

  // Check global session disjointness first across parent, WS2 author, and both +r1 reviewers
  for (const ws2Id of [sessLog.parentOrchestratorSessionId, sessLog.ws2AuthorSessionId]) {
    if (typeof ws2Id !== 'string' || !UUID_RE.test(ws2Id) || seenSessionIds.has(ws2Id)) {
      throw new Error(`SESSION_DISJOINTNESS_BROKEN:${String(ws2Id)}`);
    }
    seenSessionIds.add(ws2Id);
  }
  for (const logEntry of sessLog.r1IndependentReviewers) {
    const cid = logEntry?.conversationId;
    if (typeof cid !== 'string' || !UUID_RE.test(cid) || seenSessionIds.has(cid)) {
      throw new Error(`SESSION_DISJOINTNESS_BROKEN:${logEntry?.unitId}:${String(cid)}`);
    }
    seenSessionIds.add(cid);
  }
  if (
    sessLog.parentOrchestratorSessionId !== WS2_PARENT_CONVERSATION_ID ||
    sessLog.ws2AuthorSessionId !== WS2_AUTHOR_SESSION_ID
  ) {
    throw new Error('WS2_SESSION_LOG_INVALID');
  }
  if (seenSessionIds.size !== 24 || sessLog.globallyDisjointSessionsAcrossPr1109AndWs2 !== seenSessionIds.size) {
    throw new Error(`WS2_SESSION_LOG_COUNT_MISMATCH:${sessLog.globallyDisjointSessionsAcrossPr1109AndWs2}/${seenSessionIds.size}`);
  }

  const expectedBundleFiles = new Set();
  const expectedReviewFiles = new Set();
  const verifiedUnits = {};

  for (const [unitId, spec] of Object.entries(EXPECTED_UNITS)) {
    const liveR1 = r1RecordsByStar.get(spec.token);
    if (!liveR1) throw new Error(`LIVE_R1_RECORD_MISSING:${unitId}`);
    if (!validPublicContent(liveR1.publicContent, unitId)) throw new Error(`LIVE_R1_PUBLIC_CONTENT_INVALID:${unitId}`);
    if (liveR1.editorialDefinition.candidateVersion !== spec.expectedCandidateVersion) {
      throw new Error(`LIVE_R1_CANDIDATE_VERSION_MISMATCH:${unitId}`);
    }

    // Ensure live ai-reviews/ does NOT already contain the +r1 report before F12
    const canonicalR1ReportPath = aiReportPath(V3_LIBRARY_ID, spec.token, liveR1.contentDigest);
    if (fs.existsSync(path.join(root, canonicalR1ReportPath))) {
      throw new Error(`LIVE_R1_REPORT_MUST_NOT_EXIST_BEFORE_F12:${unitId}`);
    }

    const sumUnit = summaryUnits.find((u) => u.unitId === unitId);
    if (!sumUnit) throw new Error(`SUMMARY_MISSING_UNIT:${unitId}`);
    if (
      sumUnit.token !== spec.token ||
      sumUnit.baseDigest !== spec.baseDigest ||
      sumUnit.r1ContentDigest !== liveR1.contentDigest ||
      sumUnit.r1SourceRevision !== liveR1.sourceRevision ||
      sumUnit.r1EditorialVersion !== liveR1.editorialVersion ||
      sumUnit.r1CandidateVersion !== liveR1.editorialDefinition.candidateVersion ||
      sumUnit.expectedPostReviewReportPath !== canonicalR1ReportPath
    ) {
      throw new Error(`SUMMARY_R1_DIGEST_MISMATCH:${unitId}`);
    }

    // Verify staged +r1 bundle (stripPkgPrefix enforces safe segments before filename check)
    const expectedBundleName = `${spec.token}-${liveR1.contentDigest.slice(0, 12)}.bundle.json`;
    expectedBundleFiles.add(expectedBundleName);
    const bundleRel = stripPkgPrefix(sumUnit.stagedR1BundlePath, `bundle:${unitId}`);
    if (bundleRel !== `staged-r1-bundles/${expectedBundleName}`) {
      throw new Error(`BUNDLE_PATH_MISMATCH:${unitId}`);
    }
    const bundleWrap = readPkgJson(bundleRel);
    if (bundleWrap.sha256 !== sumUnit.stagedR1BundleSha256) throw new Error(`BUNDLE_SHA_MISMATCH:${unitId}`);
    if (bundleWrap.raw.length !== sumUnit.stagedR1BundleBytes) throw new Error(`BUNDLE_BYTES_MISMATCH:${unitId}`);

    const b = bundleWrap.data;
    if (
      b.schema !== BUNDLE_SCHEMA ||
      b.policy !== RELEASE_POLICY ||
      b.libraryId !== V3_LIBRARY_ID ||
      b.starId !== spec.token ||
      b.recordId !== liveR1.recordId ||
      b.contentDigest !== liveR1.contentDigest ||
      b.sourceRevision !== liveR1.sourceRevision ||
      b.editorialVersion !== liveR1.editorialVersion ||
      b.reportPath !== canonicalR1ReportPath ||
      !equal(b.publicContent, liveR1.publicContent) ||
      !equal(b.definition, liveR1.definition) ||
      !equal(b.editorialDefinition, liveR1.editorialDefinition) ||
      !equal(b.citations, liveR1.definition.lineage.sourceRefs) ||
      JSON.stringify(b.currentEvaluation?.reasons) !== JSON.stringify(['AI_NO_DECISION']) ||
      b.currentEvaluation?.checks?.integrity !== true ||
      b.currentEvaluation?.checks?.regression !== true ||
      b.currentEvaluation?.checks?.aiVerification !== false
    ) {
      throw new Error(`STAGED_BUNDLE_PARITY_MISMATCH:${unitId}`);
    }

    // Verify staged +r1 editorial review report via readReport, reportConsistencyProblem, and decisionProblem
    const r1Rev = sumUnit.stagedR1Review;
    if (!r1Rev || typeof r1Rev !== 'object') throw new Error(`STAGED_R1_REVIEW_META_MISSING:${unitId}`);
    const expectedReviewName = `${spec.token}-${liveR1.contentDigest.slice(0, 12)}.json`;
    expectedReviewFiles.add(expectedReviewName);
    const reviewRel = stripPkgPrefix(r1Rev.stagedReportPath, `review:${unitId}`);
    if (reviewRel !== `staged-r1-reviews/${expectedReviewName}`) {
      throw new Error(`STAGED_R1_REVIEW_PATH_MISMATCH:${unitId}`);
    }
    if (r1Rev.canonicalLedgerTargetPath !== canonicalR1ReportPath) {
      throw new Error(`STAGED_R1_CANONICAL_TARGET_MISMATCH:${unitId}`);
    }
    if (r1Rev.ledgerAppliedOnBranch !== false) {
      throw new Error(`STAGED_R1_LEDGER_MUTATED:${unitId}`);
    }

    const reviewWrap = readPkgJson(reviewRel);
    if (reviewWrap.sha256 !== r1Rev.reportSha256) throw new Error(`STAGED_R1_REPORT_SHA_MISMATCH:${unitId}`);
    if (reviewWrap.raw.length !== r1Rev.reportBytes) throw new Error(`STAGED_R1_REPORT_BYTES_MISMATCH:${unitId}`);

    const parsed = readReport(reviewWrap.text);
    if (parsed.reason) throw new Error(`STAGED_R1_REPORT_INVALID:${unitId}:${parsed.reason}`);
    const rep = parsed.value;
    if (rep.profileId !== 'carbon-high-editorial' || rep.model !== 'gemini-4-carbon-high') {
      throw new Error(`STAGED_R1_PROFILE_OR_MODEL_INVALID:${unitId}`);
    }
    if (rep.rubricVersion !== AI_RUBRIC_VERSION || rep.decision !== 'approved') {
      throw new Error(`STAGED_R1_DECISION_OR_RUBRIC_INVALID:${unitId}`);
    }
    if (rep.unresolved?.sourceAuthentication !== 'UNRESOLVED' || rep.unresolved?.rights !== 'UNRESOLVED') {
      throw new Error(`STAGED_R1_UNRESOLVED_STATUS_INVALID:${unitId}`);
    }
    // F3: Cross-check summary metadata fields against staged report & constants
    if (
      r1Rev.profileId !== rep.profileId ||
      r1Rev.model !== rep.model ||
      r1Rev.rubricVersion !== rep.rubricVersion ||
      r1Rev.decision !== rep.decision
    ) {
      throw new Error(`STAGED_R1_SUMMARY_METADATA_MISMATCH:${unitId}`);
    }

    const expectedDimVerdicts = Object.fromEntries(DIMENSIONS.map((k) => [k, 'PASS']));
    const expectedDecision = {
      reviewedDigest: liveR1.contentDigest,
      profileId: 'carbon-high-editorial',
      model: 'gemini-4-carbon-high',
      rubricVersion: AI_RUBRIC_VERSION,
      reviewedAt: r1Rev.reviewedAt,
      decision: 'approved',
      dimensions: expectedDimVerdicts,
    };
    const inconsistency = reportConsistencyProblem(rep, expectedDecision, {
      libraryId: V3_LIBRARY_ID,
      starId: spec.token,
    });
    if (inconsistency) throw new Error(`STAGED_R1_REPORT_INCONSISTENT:${unitId}:${inconsistency}`);

    const allFindings = Object.values(rep.dimensions).flatMap((d) => d.findings || []);
    const blockingCount = allFindings.filter((f) => BLOCKING_SEVERITIES.includes(f.severity)).length;
    if (blockingCount !== 0 || r1Rev.blockingFindingsCount !== 0 || r1Rev.totalFindingsCount !== allFindings.length) {
      throw new Error(`STAGED_R1_FINDINGS_COUNT_MISMATCH:${unitId}`);
    }

    // Live policy/3 decisionProblem check against real ai-reviewers.json
    const decision = decisionFromReport(rep, reviewWrap.text, { libraryId: V3_LIBRARY_ID });
    const policyProblem = decisionProblem(decision, {
      libraryId: V3_LIBRARY_ID,
      starId: spec.token,
      contentDigest: liveR1.contentDigest,
      profiles: registries.profiles,
      reports: { [canonicalR1ReportPath]: reviewWrap.text },
      now,
    });
    if (policyProblem) throw new Error(`STAGED_R1_POLICY_DECISION_INVALID:${unitId}:${policyProblem}`);

    // Verify reviewer session identity, F3 session log / host metadata, provenanceEvidence, and transcript hashes
    const logEntry = sessLog.r1IndependentReviewers.find((x) => x.unitId === unitId);
    if (!logEntry) throw new Error(`R1_SESSION_LOG_MISSING:${unitId}`);
    if (
      logEntry.role !== 'carbon-high-editorial' ||
      logEntry.model !== 'gemini-4-carbon-high' ||
      logEntry.apiRequestIdStatus !== 'NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME'
    ) {
      throw new Error(`R1_SESSION_LOG_METADATA_MISMATCH:${unitId}`);
    }
    const hp = r1Rev.hostTranscriptProvenance;
    if (
      !hp ||
      hp.parentConversationId !== WS2_PARENT_CONVERSATION_ID ||
      JSON.stringify(hp.hostVerifiedModels) !== JSON.stringify(['gemini-4-carbon-high'])
    ) {
      throw new Error(`R1_HOST_PROVENANCE_METADATA_MISMATCH:${unitId}`);
    }
    if (
      r1Rev.reviewerSessionId !== spec.expectedReviewerSessionId ||
      logEntry.conversationId !== r1Rev.reviewerSessionId ||
      hp.transcriptJsonlSha256 !== spec.expectedTranscriptJsonlSha256 ||
      hp.transcriptFullSha256 !== spec.expectedTranscriptFullSha256 ||
      logEntry.transcriptJsonlSha256 !== hp.transcriptJsonlSha256 ||
      logEntry.transcriptFullSha256 !== hp.transcriptFullSha256 ||
      hp.apiRequestIdStatus !== 'NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME' ||
      hp.apiRequestId !== null
    ) {
      throw new Error(`R1_REVIEWER_PROVENANCE_MISMATCH:${unitId}`);
    }
    if (
      !rep.provenanceEvidence.includes(`conversation://${r1Rev.reviewerSessionId}`) ||
      !rep.provenanceEvidence.includes(`conversation://${WS2_PARENT_CONVERSATION_ID}`) ||
      !rep.provenanceEvidence.includes('gemini-4-carbon-high') ||
      !rep.provenanceEvidence.includes('NOT_EXPOSED_BY_ANTIGRAVITY_HOST_RUNTIME')
    ) {
      throw new Error(`STAGED_R1_PROVENANCE_EVIDENCE_INVALID:${unitId}`);
    }

    const tJsonl = hp.transcriptJsonlSha256;
    const tFull = hp.transcriptFullSha256;
    if (!HEX64_RE.test(tJsonl) || !HEX64_RE.test(tFull)) throw new Error(`INVALID_TRANSCRIPT_HASH:${unitId}`);
    if (seenTranscriptJsonl.has(tJsonl) || seenTranscriptFull.has(tFull)) {
      throw new Error(`DUPLICATE_TRANSCRIPT_HASH:${unitId}`);
    }
    seenTranscriptJsonl.add(tJsonl);
    seenTranscriptFull.add(tFull);

    verifiedUnits[unitId] = {
      token: spec.token,
      baseDigest: spec.baseDigest,
      r1ContentDigest: liveR1.contentDigest,
      stagedBundleRel: `${PKG_REL}/${bundleRel}`,
      bundleSha256: bundleWrap.sha256,
      stagedReviewRel: `${PKG_REL}/${reviewRel}`,
      reviewSha256: reviewWrap.sha256,
      decision: rep.decision,
      reviewerSessionId: r1Rev.reviewerSessionId,
    };
  }

  // Ensure no unlisted files or symlinks in staged-r1-bundles/ or staged-r1-reviews/
  const bundlesDir = path.join(fs.realpathSync(pkgDir), 'staged-r1-bundles');
  const actualBundleEntries = fs.readdirSync(bundlesDir);
  for (const entry of actualBundleEntries) {
    const st = fs.lstatSync(path.join(bundlesDir, entry));
    if (st.isSymbolicLink() || !st.isFile()) throw new Error(`STAGED_BUNDLE_NOT_REGULAR_FILE:${entry}`);
    if (!expectedBundleFiles.has(entry)) throw new Error(`UNLISTED_STAGED_BUNDLE:${entry}`);
  }
  if (actualBundleEntries.length !== expectedBundleFiles.size) throw new Error('STAGED_BUNDLE_COUNT_MISMATCH');

  const reviewsDir = path.join(fs.realpathSync(pkgDir), 'staged-r1-reviews');
  const actualReviewEntries = fs.readdirSync(reviewsDir);
  for (const entry of actualReviewEntries) {
    const st = fs.lstatSync(path.join(reviewsDir, entry));
    if (st.isSymbolicLink() || !st.isFile()) throw new Error(`STAGED_REVIEW_NOT_REGULAR_FILE:${entry}`);
    if (!expectedReviewFiles.has(entry)) throw new Error(`UNLISTED_STAGED_R1_REVIEW:${entry}`);
  }
  if (actualReviewEntries.length !== expectedReviewFiles.size) throw new Error('STAGED_REVIEW_COUNT_MISMATCH');

  // 4. Verify summary artifact pins (REVISIONS-48 + 2 bundles + 2 reviews = 5 pinned files)
  const pins = summaryWrap.data.artifactPins;
  if (!pins || typeof pins !== 'object') throw new Error('ARTIFACT_PINS_MISSING');
  const expectedPinEntries = {
    'REVISIONS-48.staged.json': { sha256: rev48Wrap.sha256, bytes: rev48Wrap.raw.length },
  };
  for (const unit of summaryUnits) {
    const bRel = stripPkgPrefix(unit.stagedR1BundlePath, unit.unitId);
    expectedPinEntries[bRel] = { sha256: unit.stagedR1BundleSha256, bytes: unit.stagedR1BundleBytes };
    const rRel = stripPkgPrefix(unit.stagedR1Review.stagedReportPath, unit.unitId);
    expectedPinEntries[rRel] = { sha256: unit.stagedR1Review.reportSha256, bytes: unit.stagedR1Review.reportBytes };
  }
  if (JSON.stringify(Object.keys(pins).sort()) !== JSON.stringify(Object.keys(expectedPinEntries).sort())) {
    throw new Error('ARTIFACT_PIN_KEYS_MISMATCH');
  }
  for (const [rel, exp] of Object.entries(expectedPinEntries)) {
    if (pins[rel]?.sha256 !== exp.sha256 || pins[rel]?.bytes !== exp.bytes) {
      throw new Error(`ARTIFACT_PIN_MISMATCH:${rel}`);
    }
  }

  return {
    ok: true,
    packageSha256,
    revisions48Sha256: rev48Wrap.sha256,
    globallyDisjointSessions: seenSessionIds.size,
    units: verifiedUnits,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.length !== 1 || args[0] !== '--check') {
    console.error('Usage: node verify.mjs --check');
    process.exit(1);
  }
  try {
    const result = verifyWs2RejectedSuccessors();
    console.log(JSON.stringify(result, null, 2));
  } catch (err) {
    console.error(`FAIL ${err?.message || err}`);
    process.exit(1);
  }
}
