#!/usr/bin/env node
// Deterministic offline + optional --external-root verifier for:
//   docs/engineering/classical-source-research/w1-folios-provenance-and-handoffs-v3/
// Enforces schema, UNRESOLVED/WITHHELD/expertVerified:false governance locks, all 24 forbidden evaluative
// key tokens, all 11 quarantine regexes + Layer-2 overrides, live d45c4f60-baseline invariants (193/213 V3,
// 130/168 major cells, 38 unreleased [9 withheld-only + 29 unregistered], 473/948 Wave-14 exhausted, 49 cohorts / 47 cells,
// 0 ID collisions, 79/33 identity audit, DRIFT-01..06 + DRIFT-S14-01..02), pure LF cleanliness, packet-scoped doc links, and external plate byte/SHA-256 checks.
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runDocLinkCheck } from '../check-doc-links.mjs';
import { getPalaceByFunction } from '../../backend/src/engine/chartQuery.js';
import { FUNCTION_ID_BY_CHART_LABEL } from '../../backend/src/engine/palaceCatalog.js';

export const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const DEFAULT_PACKET_REL_DIR = 'docs/engineering/classical-source-research/w1-folios-provenance-and-handoffs-v3';
export const EXPECTED_SCHEMA = 'b3.classical-source-research.w1-folios-provenance-and-handoffs/3';
export const EXPECTED_PACKET_ID = 'w1-folios-provenance-and-handoffs-v3';

export const CANONICAL_FORBIDDEN_EVAL_TOKENS = Object.freeze([
  'confidence',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'rank',
  'ranking',
  'ranks',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'score',
  'scores',
  'strength',
  'weight',
  'weighting',
  'weights'
]);
const FORBIDDEN_TOKEN_SET = new Set(CANONICAL_FORBIDDEN_EVAL_TOKENS);

export const DENIED_APPROVAL_TRUE_KEYS = Object.freeze([
  'expertVerified',
  'authenticated',
  'bookVerified',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource',
  'promotedToCatalog',
  'runtimeActivated',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
  'd3NonNatalAuthorized',
  'd7Adopted',
  'proseAllowed'
]);
const DENIED_TRUE_KEY_SET = new Set(DENIED_APPROVAL_TRUE_KEYS);

export const QUARANTINED_PATTERNS = Object.freeze([
  /lib\/nihai/i,
  /docs\/tianji-ziwei/i,
  /lib\/classics\/data/i,
  /ni_quote/i,
  /\bniHaixia\b/i,
  /shixingji/i,
  /qiankunyoushu/i,
  /心一堂/,
  /heming-knowledge/i,
  /\.jsonl\.zst/i,
  /file:\/\//i
]);

export const LAYER2_NAM_PHAI_OVERRIDE_PATTERNS = Object.freeze([
  /\boverride_nam_phai\b/i,
  /(?<!never)overrideNamPhai/i,
  /\breplace_vn_tam_hop\b/i,
  /\badopted_in_default_profile\b/i,
  /\boverride_vn_tam_hop\b/i
]);

const UNMERGED_WAVE3_SIBLING_DIRS = Object.freeze([
  'trung-chau-60-systems-and-d5-v2',
  'formations-ast-ext-and-executable-specs-v1',
  'layer3-tuhoa-phitinh-test-vectors-v2'
]);

const SHA256_RE = /^[a-f0-9]{64}$/;

export const EXPECTED_WAVE3_W1_FILES = Object.freeze([
  'stream-w3-w1/v1_f0048.jpg',
  'stream-w3-w1/v1_f0049.jpg',
  'stream-w3-w1/v1_f0050.jpg',
  'stream-w3-w1/v1_f0051.jpg',
  'stream-w3-w1/v1_f0056.jpg',
  'stream-w3-w1/v1_f0061.jpg',
  'stream-w3-w1/v1_f0062.jpg',
  'stream-w3-w1/v1_f0063.jpg',
  'stream-w3-w1/v1_f0065.jpg',
  'stream-w3-w1/v1_f0071.jpg',
  'stream-w3-w1/v1_f0072.jpg',
  'stream-w3-w1/v2_f0029.jpg',
  'stream-w3-w1/v2_f0043.jpg',
  'stream-w3-w1/v2_f0044.jpg',
  'stream-w3-w1/v2_f0045.jpg',
  'stream-w3-w1/v2_f0046.jpg'
]);

export const EXPECTED_PRIMARY_NCC_FILE = 'stream-b/ncc_preview/12865_P_1655225484638.jpg';

const PREPARED_COHORT_PATHS_ALL7 = Object.freeze([
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json'
]);

const MAJOR_STARS = new Set([
  'tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am',
  'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan'
]);

const FUNCTION_PALACES = Object.freeze([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'
]);

function sha256Hex(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function resolveContainedPath(baseDir, relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || isAbsolute(relPath) || relPath.includes('\\')) {
    throw new Error(`Invalid relative path (${label}): ${String(relPath)}`);
  }
  const baseResolved = resolve(baseDir);
  const fullResolved = resolve(baseResolved, relPath);
  const relBack = relative(baseResolved, fullResolved);
  if (relBack === '' || relBack.startsWith('..') || isAbsolute(relBack)) {
    throw new Error(`Path escapes base directory (${label}): ${relPath}`);
  }
  return fullResolved;
}

export function assertCleanUtf8Lf(bufOrText, label) {
  const buf = Buffer.isBuffer(bufOrText) ? bufOrText : Buffer.from(bufOrText, 'utf8');
  if (buf.includes(0x0d)) {
    throw new Error(`CRLF detected in LF-required file (${label})`);
  }
  const text = buf.toString('utf8');
  if (!text.endsWith('\n') || text.endsWith('\n\n')) {
    throw new Error(`File must end with a single trailing LF (${label})`);
  }
  const lines = text.slice(0, -1).split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (/[ \t]+$/.test(lines[i])) {
      throw new Error(`Trailing whitespace detected at ${label}:${i + 1}`);
    }
  }
  return text;
}

export function readVerifiedRegularFile(fullPath, label, { requireCleanLf = false } = {}) {
  let stat;
  try {
    stat = lstatSync(fullPath);
  } catch {
    throw new Error(`Missing required file (${label}): ${fullPath}`);
  }
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(`Expected regular non-symlink file (${label}): ${fullPath}`);
  }
  const buf = readFileSync(fullPath);
  if (requireCleanLf) {
    assertCleanUtf8Lf(buf, label);
  }
  return buf;
}

function assertNoQuarantineMatch(text, location) {
  for (const pat of QUARANTINED_PATTERNS) {
    if (pat.test(text)) {
      throw new Error(`Quarantined source text/path matched (${pat}) at ${location}`);
    }
  }
  for (const pat of LAYER2_NAM_PHAI_OVERRIDE_PATTERNS) {
    if (pat.test(text)) {
      throw new Error(`Forbidden Layer-2 Nam Phai override pattern (${pat}) at ${location}`);
    }
  }
}

function scanTreeGovernanceAndQuarantine(value, pointer = '$') {
  if (typeof value === 'string') {
    assertNoQuarantineMatch(value, pointer);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanTreeGovernanceAndQuarantine(item, `${pointer}[${idx}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const childPtr = `${pointer}.${key}`;
      assertNoQuarantineMatch(key, childPtr);
      const tokens = splitIdentifierTokens(key);
      if (FORBIDDEN_TOKEN_SET.has(key.toLowerCase()) || tokens.some((tok) => FORBIDDEN_TOKEN_SET.has(tok))) {
        throw new Error(`Forbidden evaluative key token "${key}" at ${childPtr}`);
      }
      if (DENIED_TRUE_KEY_SET.has(key) && child === true) {
        throw new Error(`Forbidden approval/activation flag ${key}=true at ${childPtr}`);
      }
      if (key === 'sourceAuthentication' && child !== 'UNRESOLVED') {
        throw new Error(`Governance violation at ${childPtr}: expected UNRESOLVED, got ${String(child)}`);
      }
      if (key === 'rights' && child !== 'UNRESOLVED') {
        throw new Error(`Governance violation at ${childPtr}: expected UNRESOLVED, got ${String(child)}`);
      }
      if (key === 'editorialRelease' && child !== 'WITHHELD') {
        throw new Error(`Governance violation at ${childPtr}: expected WITHHELD, got ${String(child)}`);
      }
      scanTreeGovernanceAndQuarantine(child, childPtr);
    }
  }
}

export function validateMarkdownDocument(filePath, text, { repoRoot = REPO_ROOT } = {}) {
  assertCleanUtf8Lf(text, filePath);
  if (!text.includes('UNRESOLVED') || !text.includes('WITHHELD')) {
    throw new Error(`Markdown document must explicitly state UNRESOLVED and WITHHELD governance status: ${filePath}`);
  }
  if (/REVISIONS-28/.test(text)) {
    throw new Error(`Markdown document must not route AST/alternatives nod-wave successors via REVISIONS-28+ (${filePath}); use V3_PALACE_SOURCE_SUCCESSORS`);
  }
  assertNoQuarantineMatch(text, filePath);

  const baseDir = dirname(filePath);
  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  const broken = [];
  for (const match of text.matchAll(linkRegex)) {
    const rawTarget = match[1].trim();
    if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    if (/^file:\/\//i.test(rawTarget)) {
      throw new Error(`Forbidden machine-local file:// link in ${filePath}: ${rawTarget}`);
    }
    for (const sibling of UNMERGED_WAVE3_SIBLING_DIRS) {
      if (rawTarget.includes(sibling)) {
        throw new Error(`Unmerged Wave-3 sibling must not be linked by relative Markdown link in ${filePath}: ${rawTarget}`);
      }
    }
    const pathOnly = rawTarget.split('#')[0];
    if (!pathOnly) continue;
    const resolved = resolve(baseDir, pathOnly);
    const relBack = relative(resolve(repoRoot), resolved);
    if (relBack.startsWith('..') || isAbsolute(relBack)) {
      broken.push(`${rawTarget} (escapes repoRoot)`);
      continue;
    }
    if (!existsSync(resolved)) {
      broken.push(`${rawTarget} -> ${resolved}`);
    }
  }
  if (broken.length > 0) {
    throw new Error(`Broken relative link(s) in ${filePath}: ${broken.join('; ')}`);
  }
}

function decodeV3CandidateId(candidateId) {
  if (typeof candidateId !== 'string' || !candidateId.startsWith('v3u-')) {
    throw new Error(`Unexpected V3 candidateId: ${String(candidateId)}`);
  }
  const unitId = Buffer.from(candidateId.slice(4), 'base64').toString('utf8');
  const parts = unitId.split(':');
  let starId;
  let palace;
  if (parts[0] === 'P2' || parts[0] === 'P2M3') {
    starId = parts[1];
    palace = parts[2];
  } else if (parts[0] === 'M3') {
    palace = parts[1];
    starId = parts[2];
  } else {
    throw new Error(`Unknown V3 unitId prefix: ${unitId}`);
  }
  return { unitId, starId, palace, cell: `${palace}:${starId}`, isMajor: MAJOR_STARS.has(starId) };
}

export function computeLiveRepoInvariants(repoRoot = REPO_ROOT) {
  const readJson = (rel) => JSON.parse(readFileSync(resolveContainedPath(repoRoot, rel, rel), 'utf8'));
  const readText = (rel) => readFileSync(resolveContainedPath(repoRoot, rel, rel), 'utf8').replace(/\r\n/g, '\n');

  // 1. General libraries (14/14 and 79/79)
  const starRel = readJson('backend/src/knowledge/stars/star-release.v2.json');
  const supRel = readJson('backend/src/knowledge/stars/supporting-star-release.v1.json');
  const chinhTinhRecords = starRel.stars ?? starRel.records ?? [];
  const phuTinhRecords = supRel.stars ?? supRel.records ?? [];
  const chinhTinhReleased = chinhTinhRecords.filter((s) => s.publication === 'released').length;
  const phuTinhReleased = phuTinhRecords.filter((s) => s.publication === 'released').length;
  if (chinhTinhRecords.length !== 14 || chinhTinhReleased !== 14) {
    throw new Error(`Expected 14/14 general Chinh Tinh released, got ${chinhTinhReleased}/${chinhTinhRecords.length}`);
  }
  if (phuTinhRecords.length !== 79 || phuTinhReleased !== 79) {
    throw new Error(`Expected 79/79 general Phu Tinh released, got ${phuTinhReleased}/${phuTinhRecords.length}`);
  }

  // 2. V3 contextual artifact (193/213 released, 130/168 major cells, 38 unreleased [9 withheldOnly + 29 unregistered], 14/948 supporting)
  const v3 = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3Decoded = (v3.candidates ?? []).map((c) => ({ ...c, ...decodeV3CandidateId(c.candidateId) }));
  const majorCands = v3Decoded.filter((x) => x.isMajor);
  const supCands = v3Decoded.filter((x) => !x.isMajor);
  const byMajorCell = new Map();
  for (const x of majorCands) {
    if (!byMajorCell.has(x.cell)) byMajorCell.set(x.cell, []);
    byMajorCell.get(x.cell).push(x);
  }
  const all168 = [];
  for (const p of FUNCTION_PALACES) for (const s of MAJOR_STARS) all168.push(`${p}:${s}`);
  const releasedMajorCells = all168.filter((cell) => (byMajorCell.get(cell) || []).some((u) => u.publication === 'released'));
  const withheldOnlyMajorCells = all168.filter((cell) => {
    const arr = byMajorCell.get(cell) || [];
    return arr.length > 0 && arr.every((u) => u.publication !== 'released');
  });
  const unregisteredMajorCells = all168.filter((cell) => !byMajorCell.has(cell));
  const menhMajorReleased = [...MAJOR_STARS].filter((s) => releasedMajorCells.includes(`menh:${s}`)).length;
  const supReleased = supCands.filter((x) => x.publication === 'released');
  const supWithheld = supCands.filter((x) => x.publication !== 'released');
  const supReleasedCells = new Set(supReleased.map((x) => x.cell));

  const isBaseline193 =
    v3Decoded.filter((x) => x.publication === 'released').length === 193 &&
    v3Decoded.filter((x) => x.publication !== 'released').length === 20 &&
    majorCands.filter((x) => x.publication === 'released').length === 178 &&
    majorCands.filter((x) => x.publication !== 'released').length === 19 &&
    releasedMajorCells.length === 130 &&
    withheldOnlyMajorCells.length === 9;
  const isPostRev28_199 =
    v3Decoded.length === 213 &&
    v3Decoded.filter((x) => x.publication === 'released').length === 199 &&
    v3Decoded.filter((x) => x.publication !== 'released').length === 14 &&
    majorCands.length === 197 &&
    majorCands.filter((x) => x.publication === 'released').length === 184 &&
    majorCands.filter((x) => x.publication !== 'released').length === 13 &&
    releasedMajorCells.length === 136 &&
    withheldOnlyMajorCells.length === 3 &&
    unregisteredMajorCells.length === 29;
  const isWave5_204 =
    v3Decoded.length === 215 &&
    v3Decoded.filter((x) => x.publication === 'released').length === 204 &&
    v3Decoded.filter((x) => x.publication !== 'released').length === 11 &&
    majorCands.length === 199 &&
    majorCands.filter((x) => x.publication === 'released').length === 189 &&
    majorCands.filter((x) => x.publication !== 'released').length === 10 &&
    releasedMajorCells.length === 141 &&
    withheldOnlyMajorCells.length === 0 &&
    unregisteredMajorCells.length === 27;
  const isWave6_210 =
    v3Decoded.length === 221 &&
    v3Decoded.filter((x) => x.publication === 'released').length === 210 &&
    v3Decoded.filter((x) => x.publication !== 'released').length === 11 &&
    majorCands.length === 205 &&
    majorCands.filter((x) => x.publication === 'released').length === 195 &&
    majorCands.filter((x) => x.publication !== 'released').length === 10 &&
    releasedMajorCells.length === 147 &&
    withheldOnlyMajorCells.length === 0 &&
    unregisteredMajorCells.length === 21;
  const isWave7_215 =
    v3Decoded.length === 226 &&
    v3Decoded.filter((x) => x.publication === 'released').length === 215 &&
    v3Decoded.filter((x) => x.publication !== 'released').length === 11 &&
    majorCands.length === 210 &&
    majorCands.filter((x) => x.publication === 'released').length === 200 &&
    majorCands.filter((x) => x.publication !== 'released').length === 10 &&
    releasedMajorCells.length === 152 &&
    withheldOnlyMajorCells.length === 0 &&
    unregisteredMajorCells.length === 16;
  if (
    (!isBaseline193 && !isPostRev28_199 && !isWave5_204 && !isWave6_210 && !isWave7_215) ||
    menhMajorReleased !== 14 ||
    supCands.length !== 16 ||
    supReleased.length !== 15 ||
    supWithheld.length !== 1 ||
    supReleasedCells.size !== 14
  ) {
    throw new Error('Unexpected V3 release counts on baseline checkout');
  }

  // 3. COVERAGE_MATRIX.md 38-cell class check + DRIFT-01 check
  const covText = readText('docs/planning/chinhtinh-campaign/COVERAGE_MATRIX.md');
  const cStart = covText.indexOf('## Cell classes (168)');
  const cEnd = covText.indexOf('\n## ', cStart + 20);
  const cSlice = cEnd > 0 ? covText.slice(cStart, cEnd) : covText.slice(cStart);
  const covClassByCell = new Map();
  for (const line of cSlice.split('\n')) {
    if (!line.startsWith('| ')) continue;
    const cols = line.split('|').slice(1, -1).map((x) => x.trim());
    if (cols.length >= 3 && FUNCTION_PALACES.includes(cols[0])) {
      covClassByCell.set(`${cols[0]}:${cols[1]}`, cols[2]);
    }
  }
  if (covClassByCell.size !== 168) {
    throw new Error(`Expected 168 rows in COVERAGE_MATRIX.md Cell classes, got ${covClassByCell.size}`);
  }
  const countByClass = (cells) => {
    const out = {};
    for (const c of cells) {
      const cls = covClassByCell.get(c);
      out[cls] = (out[cls] ?? 0) + 1;
    }
    return out;
  };
  const withheldOnlyClassCounts = countByClass(withheldOnlyMajorCells);
  const unregisteredClassCounts = countByClass(unregisteredMajorCells);
  const validWithheldClasses =
    (withheldOnlyClassCounts.NOD === 7 && withheldOnlyClassCounts.BOD === 2) ||
    (withheldOnlyClassCounts.NOD === 1 && withheldOnlyClassCounts.BOD === 2) ||
    Object.keys(withheldOnlyClassCounts).length === 0;
  if (!validWithheldClasses) {
    throw new Error(`Unexpected withheld-only matrix class breakdown: ${JSON.stringify(withheldOnlyClassCounts)}`);
  }
  const validUnregisteredClasses =
    unregisteredClassCounts.BD1 === 4 &&
    (unregisteredClassCounts.BD3 === 3 || unregisteredClassCounts.BD3 === 2 || unregisteredClassCounts.BD3 === 1) &&
    (unregisteredClassCounts.NOD === 2 || !unregisteredClassCounts.NOD) &&
    (unregisteredClassCounts.BOD === 13 || unregisteredClassCounts.BOD === 9 || unregisteredClassCounts.BOD === 8 || unregisteredClassCounts.BOD === 4) &&
    unregisteredClassCounts.SL === 3 &&
    unregisteredClassCounts.NS === 4;
  if (!validUnregisteredClasses) {
    throw new Error(`Unexpected unregistered matrix class breakdown: ${JSON.stringify(unregisteredClassCounts)}`);
  }

  // 4. Wave-13 census (473/948, 475 NO_SOURCE, 99 SOURCE_READY, 359 BLOCKED_WITH_EVIDENCE) + DRIFT-03 check
  const c13 = readJson('docs/engineering/supporting-campaign/contextual-wave-13/census-wave13.generated.json');
  const censusMjsText = readText('docs/engineering/supporting-campaign/contextual-wave-13/census.mjs');
  if (
    c13.totalCells !== 948 ||
    c13.counts?.SOURCE_RESEARCHED !== 473 ||
    c13.noSourceCells !== 475 ||
    c13.remainingTo500Target !== 27 ||
    c13.counts?.SOURCE_READY !== 99 ||
    c13.counts?.BLOCKED_WITH_EVIDENCE !== 359 ||
    c13.p0RetractedCount !== 2
  ) {
    throw new Error(`Unexpected Wave-13 census numbers: ${JSON.stringify(c13.counts)}`);
  }

  // 5. All 7 prepared cohort files (49 unique units across 47 distinct cells) + 0 ID collisions vs #722 and V3
  const sc = readJson('docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/structured-candidates.json');
  const rfIds = new Set([
    ...(sc.priority1UnencodedFormations ?? []),
    ...(sc.priority1W1MissingFormations ?? []),
    ...(sc.priority2ChinhTinhAudits ?? []),
    ...(sc.priority3SupportingCandidates ?? [])
  ].map((c) => c.candidateId));
  if (rfIds.size !== 83) {
    throw new Error(`Expected 83 unique #722 candidateIds, got ${rfIds.size}`);
  }

  const preparedUnitIds = [];
  const preparedCells = new Set();
  for (const rel of PREPARED_COHORT_PATHS_ALL7) {
    const doc = readJson(rel);
    for (const u of doc.cohorts ?? []) {
      preparedUnitIds.push(u.unitId);
      preparedCells.add(u.cell || `${u.starId}:${u.palaceId || u.palace}`);
    }
  }
  const uniquePreparedIds = new Set(preparedUnitIds);
  if (preparedUnitIds.length !== 49 || uniquePreparedIds.size !== 49 || preparedCells.size !== 47) {
    throw new Error(`Expected 49 unique prepared cohorts across 47 cells, got ${preparedUnitIds.length}/${uniquePreparedIds.size} in ${preparedCells.size} cells`);
  }
  const v3UnitIds = new Set(v3Decoded.map((x) => x.unitId));
  const collRfPrep = [...rfIds].filter((id) => uniquePreparedIds.has(id));
  const collPrepV3 = [...uniquePreparedIds].filter((id) => v3UnitIds.has(id));
  const collRfV3 = [...rfIds].filter((id) => v3UnitIds.has(id));
  if (collRfPrep.length || collPrepV3.length || collRfV3.length) {
    throw new Error(`Cross-namespace ID collision detected`);
  }

  // 6. DRIFT-01..06 + #730 Wave-14 & identity audit checks
  const buildCovText = readText('scripts/planning/build-chinhtinh-coverage.mjs');
  const drift01CoverageMismatchPresent =
    buildCovText.includes('decl.lanes.length !== 1') &&
    covText.includes('| REL | RELEASED | 121 |');

  const curStatusText = readText('docs/planning/CURRENT_STATUS.md');
  const supReadmeText = readText('docs/engineering/supporting-campaign/README.md');
  const w13CovText = readText('docs/engineering/supporting-campaign/contextual-wave-13/COVERAGE_REPORT.md');
  const w14CovText = readText('docs/engineering/supporting-campaign/contextual-wave-14/COVERAGE_REPORT.md');
  const drift02ResolvedInPr730 =
    curStatusText.includes('prepared cohorts') &&
    (supReadmeText.includes('**47** distinct cells') || supReadmeText.includes('**82** distinct cells') || supReadmeText.includes('**94** distinct cells')) &&
    w13CovText.includes('**49** cohorts across **47** distinct cells') &&
    (w14CovText.includes('**49** cohorts across **47** distinct cells') || w14CovText.includes('**87** cohorts across **82** distinct cells') || w14CovText.includes('**99** cohorts across **94** distinct cells'));

  const drift03ResolvedInPr730 =
    !censusMjsText.includes('preparedCellsTotal: 44 +') &&
    censusMjsText.includes('allPreparedCells.size') &&
    w14CovText.includes('**15 RELEASED** in **14** cells');

  const tbSources = readJson('docs/engineering/release-preparation/toyo-bunko-jielan-research-v2/sources.json');
  const recTb01ReconciledInPr730 =
    tbSources?.toyoBunkoQuanji?.luoHongxianPrefaceStatus === 'ABSENT_IN_CHEN_2021_TABLE_ROWS_3_4' &&
    Array.isArray(tbSources?.errata) &&
    ['REC-TB-01', 'REC-TB-02', 'REC-TB-03'].every((id) => tbSources.errata.some((e) => e.erratumId === id));

  const pr722Line34 = readText('docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/README.md').split('\n')[33] ?? '';
  const recReadme01ReconciledInPr730 = pr722Line34.includes('REC-README-01') && pr722Line34.includes('historical-editions-witness-v1');

  const c14 = readJson('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json');
  const w14Audit = readJson('docs/engineering/supporting-campaign/contextual-wave-14/wave14-blocker-and-exhaustion-audit.json');
  const idAudit14 = readJson('docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/identity-placement-audit.json');
  const crossAudit14 = readJson('docs/engineering/supporting-campaign/supporting-identity-placement-audit-v1/cross-school-and-witnesses.json');
  const ecw = crossAudit14.engineCastWitnesses ?? {};
  const engineCastControlsTotal =
    (ecw.supportingReleased15?.length ?? 0) +
    (ecw.supportingNegativesAndGates?.length ?? 0) +
    (ecw.supportingUnreleasedControls3?.length ?? 0) +
    (ecw.majorBrightnessDualAuthAndD3?.length ?? 0);
  if (
    c14.totalCells !== 948 ||
    c14.counts?.SOURCE_RESEARCHED !== 473 ||
    c14.noSourceCells !== 475 ||
    c14.corpusExhaustedAtCurrentBaseline !== true ||
    !(
      (c14.preparedCohortsTotal === 49 && c14.preparedCellsTotal === 47) ||
      (c14.preparedCohortsTotal === 87 && c14.preparedCellsTotal === 82) ||
      (c14.preparedCohortsTotal === 99 && c14.preparedCellsTotal === 94)
    ) ||
    w14Audit.agentIGatekeeperVerdict?.s1TanBienNearMissesVerified !== 27 ||
    w14Audit.agentIGatekeeperVerdict?.s2TanBienLocatorsVerified !== 48 ||
    w14Audit.agentIGatekeeperVerdict?.s3ClassicalSpansVerified !== 27 ||
    w14Audit.corpusExhaustionSummary?.handoffTrackB3Invalidation?.validNewClosures !== 0 ||
    idAudit14.identityAndHomonymRegistry?.summaryCounts?.canonicalSupportingCount !== 79 ||
    engineCastControlsTotal !== 49
  ) {
    throw new Error('Live PR #730 Wave-14 / identity-audit invariant mismatch');
  }

  const roadmapLine22 = (readText('docs/planning/MASTER_ROADMAP.md').split('\n')[21] ?? '');
  const drift04RoadmapSum30Present = roadmapLine22.includes('16 NOD/BOD');

  const supgrpPrimaryExists = existsSync(resolveContainedPath(repoRoot, 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.primary-analysis.md', 'MDC-SUPGRP primary'));
  const supsetPrimaryExists = existsSync(resolveContainedPath(repoRoot, 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.primary-analysis.md', 'MDC-SUPSET primary'));
  const drift05ReadinessAsymmetryPresent = !supgrpPrimaryExists && !supsetPrimaryExists;

  const defsSource = readText('backend/src/knowledge/semantics/formationsV3/definitions.js');
  const functionIdsFromCatalog = new Set(Object.values(FUNCTION_ID_BY_CHART_LABEL));
  const thanResolved = getPalaceByFunction({ palaces: [{ id: '1', isThan: true }] }, 'than');
  const definitionsOmitsThan =
    (defsSource.includes('const FUNCTION_IDS = new Set(Object.values(FUNCTION_ID_BY_CHART_LABEL))') ||
      defsSource.includes("const FUNCTION_IDS = new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than'])")) &&
    !functionIdsFromCatalog.has('than') &&
    thanResolved?.id === '1';

  // 7. DRIFT-S14-01, DRIFT-S14-02 & fast-track live repo checks
  const v3RevText = readText('backend/src/knowledge/v3Release/v3Revisions.js');
  const v3RevTextOnlyEnforced =
    v3RevText.includes('text-only') || (v3RevText.includes('sentenceMap') && v3RevText.includes('editorial'));
  const p2PalacesText = readText('backend/src/knowledge/semantics/interpretationV3/p2Palaces.js');
  const p2PalacesMissingIds = ['CSI-D-023', 'CSI-D-050', 'CSI-D-051', 'CSI-D-055', 'CSI-D-056', 'CSI-D-071'].filter(
    (id) => !p2PalacesText.includes(id)
  );
  const p2PalacesMissingWitnessKind = !p2PalacesText.includes('witness_wording_variant');
  const huynhDeDraft = readJson('docs/knowledge/research/v3-p2-batch-g3-br-units-r2/huynh-de-units-g3r2-disputed.json');
  const huynhDePhaQuanDraftReady = (huynhDeDraft.units ?? []).some((u) => u.unitId === 'P2:pha_quan:huynh_de:1');
  if (![0, 6].includes(p2PalacesMissingIds.length) || (p2PalacesMissingIds.length === 6 && !p2PalacesMissingWitnessKind) || !huynhDePhaQuanDraftReady) {
    throw new Error(
      `Live DRIFT-S14 invariant mismatch: missingIds=${p2PalacesMissingIds.length}, missingWitnessKind=${p2PalacesMissingWitnessKind}, huynhDeDraft=${huynhDePhaQuanDraftReady}`
    );
  }

  return {
    chinhTinhGeneralReleased: chinhTinhReleased,
    phuTinhGeneralReleased: phuTinhReleased,
    v3Total: v3Decoded.length,
    v3Released: v3Decoded.filter((x) => x.publication === 'released').length,
    v3Withheld: v3Decoded.filter((x) => x.publication !== 'released').length,
    majorCellsReleased: releasedMajorCells.length,
    withheldOnlyMajorCells,
    unregisteredMajorCells,
    withheldOnlyClassCounts,
    unregisteredClassCounts,
    supportingCellsReleased: supReleasedCells.size,
    wave13SourceResearched: c13.counts.SOURCE_RESEARCHED,
    wave13NoSource: c13.noSourceCells,
    wave13SourceReady: c13.counts.SOURCE_READY,
    wave13BlockedWithEvidence: c13.counts.BLOCKED_WITH_EVIDENCE,
    wave14SourceResearched: c14.counts.SOURCE_RESEARCHED,
    wave14NoSource: c14.noSourceCells,
    wave14Exhausted: c14.corpusExhaustedAtCurrentBaseline,
    preparedCohortsTotal: uniquePreparedIds.size,
    preparedDistinctCells: preparedCells.size,
    pr722RfCandidates: rfIds.size,
    crossNamespaceCollisions: 0,
    drift01CoverageMismatchPresent,
    drift02ResolvedInPr730,
    drift03ResolvedInPr730,
    recTb01ReconciledInPr730,
    recReadme01ReconciledInPr730,
    drift04RoadmapSum30Present,
    drift05ReadinessAsymmetryPresent,
    definitionsOmitsThan,
    v3RevTextOnlyEnforced,
    p2PalacesMissingIdsCount: p2PalacesMissingIds.length,
    p2PalacesMissingWitnessKind,
    huynhDePhaQuanDraftReady
  };
}

export function validateLoadedPackage({
  repoRoot = REPO_ROOT,
  packetDir,
  packetRelDir = DEFAULT_PACKET_REL_DIR,
  payload,
  markdownFiles,
  skipLiveRepoChecks = false
}) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Payload JSON must be an object');
  }
  if (payload.schema !== EXPECTED_SCHEMA) {
    throw new Error(`Unexpected schema: ${String(payload.schema)}`);
  }
  if (payload.packetId !== EXPECTED_PACKET_ID) {
    throw new Error(`Unexpected packetId: ${String(payload.packetId)}`);
  }
  if (payload.baselineCommit !== 'd45c4f6084b06377530c54aa7e767e743fd593df') {
    throw new Error(`Expected baselineCommit d45c4f6084b06377530c54aa7e767e743fd593df, got ${String(payload.baselineCommit)}`);
  }

  const gov = payload.governance;
  if (
    !gov ||
    gov.sourceAuthentication !== 'UNRESOLVED' ||
    gov.rights !== 'UNRESOLVED' ||
    gov.editorialRelease !== 'WITHHELD' ||
    gov.expertVerified !== false ||
    gov.modernCopyrightedTextExcluded !== true ||
    gov.sourceFidelity !== 'NOT_REVIEWED' ||
    gov.traditionalValidation !== 'NONE'
  ) {
    throw new Error('Top-level governance lock violation in w1-wave3-folios-and-provenance-matrix.json');
  }

  scanTreeGovernanceAndQuarantine(payload, '$');

  // 1. Validate 16 new NAJ W1 folios
  const naj = payload.newNajW1Folios;
  const folios = naj?.folios;
  if (!Array.isArray(folios) || folios.length !== 16 || naj.acquisitionCount !== 16) {
    throw new Error(`Expected exactly 16 new NAJ W1 folios, got ${folios?.length}`);
  }
  const seenW1 = new Set();
  for (const folio of folios) {
    if (folio.expertVerified !== false || folio.evidenceClass !== 'A_PRIMARY_OBSERVED_RECORD_OR_TEXT') {
      throw new Error(`Invalid governance/evidenceClass on folio ${folio?.id}`);
    }
    if (folio.httpStatus !== 200 || !Number.isInteger(folio.bytes) || folio.bytes <= 0 || !SHA256_RE.test(folio.sha256 ?? '')) {
      throw new Error(`Invalid download metadata/digest on folio ${folio?.id}`);
    }
    if (!String(folio.iiifImageUrl || '').startsWith('https://www.digital.archives.go.jp/api/content/item/da12/') || !String(folio.iiifImageUrl).endsWith('/full/2400,/0/default.jpg')) {
      throw new Error(`Invalid IIIF URL on folio ${folio?.id}`);
    }
    seenW1.add(folio.relativePath);
  }
  for (const reqRel of EXPECTED_WAVE3_W1_FILES) {
    if (!seenW1.has(reqRel)) {
      throw new Error(`Missing required Wave-3 NAJ W1 folio entry: ${reqRel}`);
    }
  }
  const findingsSerialized = JSON.stringify(naj.visualPaleographicFindings);
  for (const tok of ['天同庚生人不宜', '便斷', '魁鈴', '羊貞', '天刑廉貞', '議論', '第一看 / 命主', '44R_c2_variant']) {
    if (!findingsSerialized.includes(tok)) {
      throw new Error(`Missing verified Wave-3 plate token "${tok}"`);
    }
  }
  if (findingsSerialized.includes('44R_c3_variant')) {
    throw new Error('Column-index erratum still present: 44R_c3_variant must be 44R_c2_variant');
  }

  // 2. Validate 1581 Tiep Lam primary NCC plate + provenance matrix
  const prov = payload.tiepLamAndToyoBunkoProvenance;
  const nccPrimary = prov?.nccPreviewPrimaryPlate;
  if (
    !nccPrimary ||
    nccPrimary.relativePath !== EXPECTED_PRIMARY_NCC_FILE ||
    nccPrimary.bytes !== 91096 ||
    nccPrimary.sha256 !== 'fb6a1a08911c2ce37b3276ea5ac87aaecd7eabc93590ecfbc0be19495ba5f385' ||
    nccPrimary.expertVerified !== false
  ) {
    throw new Error('Invalid primary 1581 Tiep Lam NCC preview plate entry');
  }
  if (prov?.toyoBunkoVII_3_157?.apiMetadata?.hasImage !== false) {
    throw new Error('Toyo Bunko VII-3-157 must maintain hasImage: false');
  }
  if ((prov?.classABCDRightsAndProvenanceMatrix?.entries?.length ?? 0) !== 14) {
    throw new Error(`Expected 14 Class A/B/C/D rights entries, got ${prov?.classABCDRightsAndProvenanceMatrix?.entries?.length}`);
  }

  // 3. Validate 518,400 combinatorial invariants
  const comb = payload.combinatorial518400Invariants;
  if (comb?.stateSpace?.totalStates !== 518400) {
    throw new Error(`Expected 518400 totalStates, got ${comb?.stateSpace?.totalStates}`);
  }
  const thanSum = Object.values(comb?.menhThanCuc?.thanDistributionAcrossFunctionPalaces?.byFunctionPalace ?? {}).reduce((a, b) => a + b, 0);
  const cucKhacSum = Object.values(comb?.menhThanCuc?.cucAndNapAmAlgebra?.cucKhacMenhMarginalCounts ?? {}).reduce((a, b) => a + b, 0);
  const c2x2 = comb?.menhThanCuc?.yearStemThuanLyVsQingHourBranchThuanLy?.contingency2x2;
  const qSum = (c2x2?.yearThuanLy_and_qingSameClass ?? 0) + (c2x2?.yearThuanLy_and_qingOppositeClass ?? 0) + (c2x2?.yearNghichLy_and_qingSameClass ?? 0) + (c2x2?.yearNghichLy_and_qingOppositeClass ?? 0);
  if (thanSum !== 518400 || cucKhacSum !== 518400 || qSum !== 518400) {
    throw new Error(`518,400 invariant marginal sums broken (than=${thanSum}, cucKhac=${cucKhacSum}, qSum=${qSum})`);
  }
  if (
    comb?.tuDaiKhongVongAndSp01?.reachabilityByDefinitionAndNapAm?.tuDaiKhongVong_allChartsSamePalaceExact4?.total !== 60 ||
    comb?.tuDaiKhongVongAndSp01?.reachabilityByDefinitionAndNapAm?.tuDaiKhongVong_vcdSamePalaceExact4?.total !== 4 ||
    comb?.tuDaiKhongVongAndSp01?.sp01AndChinhBangPreservation?.sp01ContractVerification?.rejectedWithInvalidConditionCount !== 64 ||
    comb?.tuDaiKhongVongAndSp01?.sp01AndChinhBangPreservation?.sp01ContractVerification?.acceptedMarkerLeakCount !== 0
  ) {
    throw new Error('Tu Dai Khong Vong or SP-01 verification invariant mismatch');
  }

  // 4. Validate post-#729 38-cell Chinh Tinh census & MASTER_ROADMAP arithmetic
  const ct = payload.livePost729CensusAnd38ChinhTinhTriage;
  const v3Art = ct?.v3ContextualArtifact;
  if (
    v3Art?.totalRegisteredCandidates !== 213 ||
    v3Art?.releasedTotal !== 193 ||
    v3Art?.withheldTotal !== 20 ||
    v3Art?.majorCellsReleased !== 130 ||
    v3Art?.majorCellsUnreleasedTotal !== 38 ||
    v3Art?.majorCellsWithheldOnly !== 9 ||
    v3Art?.majorCellsUnregistered !== 29 ||
    v3Art?.supportingCellsReleased !== 14 ||
    (ct?.withheldOnly9MajorCells?.length ?? 0) !== 9 ||
    (ct?.unregistered29MajorCells?.length ?? 0) !== 29
  ) {
    throw new Error('Live post-#729 Chinh Tinh / V3 counts mismatch');
  }
  const uc = ct?.unregistered29ByMatrixClass;
  if (!uc || uc.BD1 !== 4 || uc.BD3 !== 3 || uc.NOD !== 2 || uc.BOD !== 13 || uc.SL !== 3 || uc.NS !== 4 || (uc.BD1 + uc.BD3 + uc.NOD + uc.BOD + uc.SL + uc.NS) !== 29) {
    throw new Error(`Unregistered 29-cell breakdown mismatch: ${JSON.stringify(uc)}`);
  }
  if (ct?.masterRoadmapArithmeticFinding?.reportedSum !== 30 || ct?.masterRoadmapArithmeticFinding?.actualUnregisteredTotal !== 29) {
    throw new Error('MASTER_ROADMAP.md L22 arithmetic finding mismatch');
  }
  const act = ct?.palaceSuccessorAndP2PalacesActionability;
  if (
    act?.nodWaveSuccessorMechanism?.loaderConst !== 'V3_PALACE_SOURCE_SUCCESSORS' ||
    act?.nodWaveSuccessorMechanism?.astAndLocatorDefectCount !== 4 ||
    act?.quanLocThaiDuongSuccessorPath?.loaderConst !== 'V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS' ||
    act?.p2PalacesClosureBlocker?.blockedUnreleasedCellsCount !== 8 ||
    (act?.p2PalacesClosureBlocker?.missingPublishedDisputeIds?.length ?? 0) !== 6 ||
    !(act?.p2PalacesClosureBlocker?.missingDisputeKinds ?? []).includes('witness_wording_variant') ||
    act?.fastTrackCells?.huynhDePhaQuan?.unitId !== 'P2:pha_quan:huynh_de:1' ||
    act?.fastTrackCells?.phuTheThienPhu?.fastPathPolicyKey !== 'MDC-P2SETS/1#P2-XIANGSHENG-ZHI'
  ) {
    throw new Error('palaceSuccessorAndP2PalacesActionability invariants mismatch');
  }

  // 5. Validate Wave-13 supporting census, 49 cohorts / 47 cells, 99 SOURCE_READY, 475 NO_SOURCE
  const sup = payload.supportingWave13And99SourceReadyTriage;
  const w13Sum = sup?.wave13CensusSummary;
  const prep = sup?.preparedCohorts49Across47Cells;
  const sr99 = sup?.sourceReady99Decomposition?.summary;
  const ns475 = sup?.noSource475ScanAndLeads?.noSource475StructuralPartitionCounts;
  if (
    w13Sum?.totalCells !== 948 ||
    w13Sum?.sourceResearched !== 473 ||
    w13Sum?.noSourceCells !== 475 ||
    w13Sum?.nominal500TargetDelta !== 27 ||
    w13Sum?.sourceReadyUnregistered !== 99 ||
    w13Sum?.blockedWithEvidence !== 359 ||
    prep?.totalPreparedCohorts !== 49 ||
    prep?.distinctPreparedCells !== 47 ||
    (prep?.cohorts?.length ?? 0) !== 49 ||
    sr99?.totalSourceReadyUnregistered !== 99 ||
    sr99?.alreadyPreparedInCohorts !== 41 ||
    sr99?.unpreparedTotal !== 58 ||
    sr99?.unpreparedActionableUnderStagedTripleContracts !== 5 ||
    (sup?.sourceReady99Decomposition?.cells?.length ?? 0) !== 99 ||
    sup?.crossNamespaceZeroCollisions?.pr722VsPreparedCollisions !== 0 ||
    sup?.crossNamespaceZeroCollisions?.preparedVsV3Collisions !== 0 ||
    sup?.crossNamespaceZeroCollisions?.pr722VsV3Collisions !== 0
  ) {
    throw new Error('Wave-13 / 49-cohort / 99-SOURCE_READY / 0-collision summary mismatch');
  }
  const nsSum =
    (ns475?.p0RetractedHumanAdjudicationCells ?? 0) +
    (ns475?.structurallyUnreachableNatalFixedSeatCells ?? 0) +
    (ns475?.fixedSeatPlacementAndClampingOnlyCells ?? 0) +
    (ns475?.homonymAndSilenceGuardedPriority3Cells ?? 0) +
    (ns475?.completelyUnattestedZeroOf12StarsCells ?? 0) +
    (ns475?.otherPartiallyResearchedStarsUnattestedPalaceCells ?? 0);
  if (ns475?.totalNoSourceCells !== 475 || nsSum !== 475) {
    throw new Error(`NO_SOURCE 475 structural partition mismatch: total=${ns475?.totalNoSourceCells}, sum=${nsSum}`);
  }
  const w14 = sup?.wave14ExhaustionAndIdentityAudit;
  const w14Pool = w14?.exhaustedNoSourceByPool;
  const w14PoolSum = (w14Pool?.nearComplete_1_2 ?? 0) + (w14Pool?.mediumPool_3_6 ?? 0) + (w14Pool?.remainingPool_7_11 ?? 0) + (w14Pool?.zeroCoverage_12 ?? 0);
  if (
    w14?.censusSummary?.totalCells !== 948 ||
    w14?.censusSummary?.sourceResearched !== 473 ||
    w14?.censusSummary?.wave14AddedResearched !== 0 ||
    w14?.censusSummary?.noSourceCells !== 475 ||
    w14?.censusSummary?.corpusExhaustedAtCurrentBaseline !== true ||
    w14PoolSum !== 475 ||
    w14?.exhaustionDisproofLedger?.s1TanBienNearMissesCount !== 27 ||
    w14?.exhaustionDisproofLedger?.s2TanBienLocatorsVerified !== 48 ||
    w14?.exhaustionDisproofLedger?.s3ClassicalSpansVerifiedCount !== 27 ||
    w14?.exhaustionDisproofLedger?.invalidatedRfNon31NoSourceTuples !== 20 ||
    w14?.identityAndPlacementAudit?.canonicalSupportingCount !== 79 ||
    w14?.identityAndPlacementAudit?.engineCastControlsCount !== 49
  ) {
    throw new Error('Wave-14 exhaustion / identity-audit summary mismatch');
  }

  // 6. Validate DRIFT-01..06 + DRIFT-S14-01..02 presence & #730 resolutions
  const driftById = new Map((payload.reconciliationAndDriftLedger?.driftItems ?? []).map((d) => [d.id, d]));
  const driftIds = new Set(driftById.keys());
  for (const id of ['DRIFT-01', 'DRIFT-02', 'DRIFT-03', 'DRIFT-04', 'DRIFT-05', 'DRIFT-06', 'DRIFT-S14-01', 'DRIFT-S14-02']) {
    if (!driftIds.has(id)) {
      throw new Error(`Missing required drift ledger item: ${id}`);
    }
  }
  if (
    driftById.get('DRIFT-02')?.status !== 'RESOLVED_IN_PR_730' ||
    driftById.get('DRIFT-03')?.status !== 'RESOLVED_IN_PR_730' ||
    driftById.get('DRIFT-06')?.status !== 'PARTIALLY_RESOLVED_IN_PR_730'
  ) {
    throw new Error('Expected DRIFT-02/03 RESOLVED_IN_PR_730 and DRIFT-06 PARTIALLY_RESOLVED_IN_PR_730');
  }

  // 7. Validate all Markdown documents + scoped doc-link check
  for (const md of markdownFiles) {
    validateMarkdownDocument(md.path, md.text, { repoRoot });
    if (!skipLiveRepoChecks && md.name === 'HANDOFF_ANTI_1_WAVE3.md') {
      for (const req of [
        'V3_PALACE_SOURCE_SUCCESSORS',
        'V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS',
        'p2Palaces.js',
        'witness_wording_variant',
        'huynh-de-units-g3r2-disputed.json',
        'P2-XIANGSHENG-ZHI'
      ]) {
        if (!md.text.includes(req)) {
          throw new Error(`HANDOFF_ANTI_1_WAVE3.md missing required Wave-3 actionability anchor: ${req}`);
        }
      }
    }
  }
  if (!skipLiveRepoChecks && existsSync(join(repoRoot, packetRelDir))) {
    const { allBroken } = runDocLinkCheck({ repoRoot, scanRoots: [packetRelDir] });
    if (allBroken.length > 0) {
      throw new Error(`check-doc-links failed on ${packetRelDir}: ${JSON.stringify(allBroken)}`);
    }
  }

  // 8. Recompute live repository invariants when enabled
  const liveRepoChecks = skipLiveRepoChecks ? null : computeLiveRepoInvariants(repoRoot);
  if (liveRepoChecks) {
    const payloadWithheldSet = new Set(ct.withheldOnly9MajorCells.map((x) => x.cell));
    const payloadUnregSet = new Set(ct.unregistered29MajorCells.map((x) => x.cell));
    for (const c of liveRepoChecks.withheldOnlyMajorCells) {
      if (!payloadWithheldSet.has(c)) throw new Error(`Payload missing live withheld-only major cell: ${c}`);
    }
    for (const c of liveRepoChecks.unregisteredMajorCells) {
      if (!payloadUnregSet.has(c)) throw new Error(`Payload missing live unregistered major cell: ${c}`);
    }
  }

  return {
    status: 'OFFLINE_CLEAN_CHECKOUT_PASS',
    packetDir,
    governance: {
      sourceAuthentication: gov.sourceAuthentication,
      rights: gov.rights,
      editorialRelease: gov.editorialRelease,
      expertVerified: gov.expertVerified,
      modernCopyrightedTextExcluded: gov.modernCopyrightedTextExcluded,
      sourceFidelity: gov.sourceFidelity,
      traditionalValidation: gov.traditionalValidation
    },
    counts: {
      newNajW1Folios: folios.length,
      streamBFollowupPlates: naj.streamBVisualFollowupPlates?.length ?? 0,
      nccPreviewPlates: prov.nccPreviewAll7Plates?.length ?? 0,
      classABCDMatrixEntries: prov.classABCDRightsAndProvenanceMatrix.entries.length,
      withheldOnlyMajorCells: ct.withheldOnly9MajorCells.length,
      unregisteredMajorCells: ct.unregistered29MajorCells.length,
      preparedCohorts: prep.totalPreparedCohorts,
      preparedDistinctCells: prep.distinctPreparedCells,
      sourceReadyCells: sr99.totalSourceReadyUnregistered,
      noSourcePartitionSum: nsSum,
      driftItems: driftIds.size,
      markdownFilesVerified: markdownFiles.length
    },
    liveRepoChecks
  };
}

export function verifyW1Wave3Offline({
  repoRoot = REPO_ROOT,
  packetRelDir = DEFAULT_PACKET_REL_DIR,
  skipLiveRepoChecks = false
} = {}) {
  const packetDir = resolveContainedPath(repoRoot, packetRelDir, 'packetDir');
  const jsonPath = join(packetDir, 'w1-wave3-folios-and-provenance-matrix.json');
  const payloadBuf = readVerifiedRegularFile(jsonPath, 'w1-wave3-folios-and-provenance-matrix.json', { requireCleanLf: true });
  const payload = JSON.parse(payloadBuf.toString('utf8'));

  const markdownNames = ['README.md', 'HANDOFF_ANTI_1_WAVE3.md', 'HANDOFF_ANTI_2_WAVE3.md'];
  const markdownFiles = markdownNames.map((name) => {
    const p = join(packetDir, name);
    const buf = readVerifiedRegularFile(p, name, { requireCleanLf: true });
    return { path: p, name, text: buf.toString('utf8') };
  });

  if (!skipLiveRepoChecks) {
    readVerifiedRegularFile(join(repoRoot, 'scripts/research/verify-w1-wave3-and-handoffs.mjs'), 'verify-w1-wave3-and-handoffs.mjs', { requireCleanLf: true });
    readVerifiedRegularFile(join(repoRoot, 'scripts/research/verify-w1-wave3-and-handoffs.test.mjs'), 'verify-w1-wave3-and-handoffs.test.mjs', { requireCleanLf: true });
  }

  return validateLoadedPackage({ repoRoot, packetDir, packetRelDir, payload, markdownFiles, skipLiveRepoChecks });
}

export function verifyW1Wave3External({
  repoRoot = REPO_ROOT,
  packetRelDir = DEFAULT_PACKET_REL_DIR,
  externalRoot,
  skipLiveRepoChecks = false
} = {}) {
  if (!externalRoot) {
    throw new Error('verifyW1Wave3External requires --external-root <dir>');
  }
  const offline = verifyW1Wave3Offline({ repoRoot, packetRelDir, skipLiveRepoChecks });
  const payload = JSON.parse(readFileSync(join(offline.packetDir, 'w1-wave3-folios-and-provenance-matrix.json'), 'utf8'));

  const checkExternalFile = (item, label) => {
    const full = resolveContainedPath(externalRoot, item.relativePath, label);
    const buf = readVerifiedRegularFile(full, item.relativePath);
    const actualSha = sha256Hex(buf);
    if (buf.length !== item.bytes || actualSha !== item.sha256) {
      throw new Error(`External asset byte/hash mismatch for ${item.relativePath}: expected ${item.bytes}/${item.sha256}, got ${buf.length}/${actualSha}`);
    }
  };

  let verifiedWave3NajW1Jpgs = 0;
  for (const folio of payload.newNajW1Folios.folios) {
    checkExternalFile(folio, `wave3NajW1:${folio.relativePath}`);
    verifiedWave3NajW1Jpgs += 1;
  }

  const primaryNcc = payload.tiepLamAndToyoBunkoProvenance.nccPreviewPrimaryPlate;
  checkExternalFile(primaryNcc, `nccPreviewPrimary:${primaryNcc.relativePath}`);

  return {
    ...offline,
    status: 'FULL_OFFLINE_AND_EXTERNAL_PASS',
    externalCounts: {
      verifiedWave3NajW1Jpgs,
      verifiedPrimaryNccPreviewPlates: 1,
      totalVerifiedExternalPlates: verifiedWave3NajW1Jpgs + 1
    }
  };
}

function parseCliArgs(argv) {
  let externalRoot = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--external-root') {
      externalRoot = argv[i + 1] ?? null;
      if (!externalRoot) throw new Error('--external-root requires a directory argument');
      i += 1;
    } else {
      throw new Error(`Unknown CLI argument: ${argv[i]}`);
    }
  }
  return { externalRoot };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const { externalRoot } = parseCliArgs(process.argv.slice(2));
    const report = externalRoot
      ? verifyW1Wave3External({ repoRoot: REPO_ROOT, externalRoot })
      : verifyW1Wave3Offline({ repoRoot: REPO_ROOT });
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
