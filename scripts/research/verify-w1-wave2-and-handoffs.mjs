#!/usr/bin/env node
// Deterministic offline + optional --external-root verifier for:
//   docs/engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2/
// Enforces schema, UNRESOLVED/WITHHELD/expertVerified:false governance locks, zero forbidden numeric keys,
// zero quarantined prose, live fe40f2c8 census/cohort/candidate/code invariants, LF cleanliness, and 0 broken links.
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getPalaceByFunction } from '../../backend/src/engine/chartQuery.js';
import { FUNCTION_ID_BY_CHART_LABEL } from '../../backend/src/engine/palaceCatalog.js';

export const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const DEFAULT_PACKET_REL_DIR = 'docs/engineering/classical-source-research/w1-folios-and-layer23-handoffs-v2';
export const EXPECTED_SCHEMA = 'b3.classical-source-research.w1-folios-and-reconciliation/2';
export const EXPECTED_PACKET_ID = 'w1-folios-and-layer23-handoffs-v2';

export const FORBIDDEN_NUMERIC_KEYS = Object.freeze([
  'score',
  'weight',
  'points',
  'confidence',
  'rank',
  'percentage',
  'ratio'
]);
const FORBIDDEN_KEY_SET = new Set(FORBIDDEN_NUMERIC_KEYS);
const DENIED_APPROVAL_TRUE_KEYS = new Set([
  'expertVerified',
  'authenticated',
  'bookVerified',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource'
]);
const QUARANTINED_PATTERNS = Object.freeze([
  /lib\/nihai/i,
  /docs\/tianji-ziwei/i,
  /\bni_quote\b/i,
  /\bniHaixia\b/i,
  /心一堂/,
  /shixingji/i,
  /qiankunyoushu/i
]);
const SHA256_RE = /^[a-f0-9]{64}$/;
const EXPECTED_NEW_W1_FILES = Object.freeze([
  'stream-w2-d/v1_f0074.jpg',
  'stream-w2-d/v1_f0075.jpg',
  'stream-w2-d/v1_f0076.jpg',
  'stream-w2-d/v1_f0077.jpg',
  'stream-w2-d/v1_f0078.jpg',
  'stream-w2-d/v1_f0079.jpg',
  'stream-w2-d/v1_f0080.jpg',
  'stream-w2-d/v1_f0081.jpg',
  'stream-w2-d/v1_f0082.jpg',
  'stream-w2-d/v1_f0083.jpg',
  'stream-w2-d/v2_f0031.jpg',
  'stream-w2-d/v2_f0032.jpg',
  'stream-w2-d/v2_f0065.jpg',
  'stream-w2-d/v2_f0066.jpg',
  'stream-w2-d/v2_f0067.jpg',
  'stream-w2-d/v2_f0068.jpg'
]);
const PRIORITY3_31_STARS = new Set([
  'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'loc_ton',
  'thien_khoi', 'thien_viet', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'dao_hoa',
  'thien_hinh', 'thien_ma', 'thien_khong', 'hong_loan', 'thien_hy', 'thien_dieu',
  'co_than', 'qua_tu', 'thien_khoc', 'thien_hu', 'an_quang', 'thien_quy',
  'thai_phu', 'phong_cao', 'tam_thai', 'bat_toa', 'hoa_cai'
]);
const PREPARED_COHORT_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json',
  'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json'
]);

function sha256Hex(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function splitIdentifierTokens(key) {
  return String(key)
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

function scanTreeGovernanceAndQuarantine(value, pointer = '$') {
  if (typeof value === 'string') {
    for (const pat of QUARANTINED_PATTERNS) {
      if (pat.test(value)) {
        throw new Error(`Quarantined source text/path matched (${pat}) at ${pointer}`);
      }
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanTreeGovernanceAndQuarantine(item, `${pointer}[${idx}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const childPtr = `${pointer}.${key}`;
      const tokens = splitIdentifierTokens(key);
      if (FORBIDDEN_KEY_SET.has(key.toLowerCase()) || tokens.some((tok) => FORBIDDEN_KEY_SET.has(tok))) {
        throw new Error(`Forbidden evaluative numeric key "${key}" at ${childPtr}`);
      }
      if (DENIED_APPROVAL_TRUE_KEYS.has(key) && child === true) {
        throw new Error(`Forbidden approval flag ${key}=true at ${childPtr}`);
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
  for (const pat of QUARANTINED_PATTERNS) {
    if (pat.test(text)) {
      throw new Error(`Quarantined text or path (${pat}) detected in ${filePath}`);
    }
  }
  const baseDir = dirname(filePath);
  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  const broken = [];
  for (const match of text.matchAll(linkRegex)) {
    const rawTarget = match[1].trim();
    if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    if (/^file:\/\//i.test(rawTarget)) {
      throw new Error(`Forbidden machine-local file:// link in ${filePath}: ${rawTarget}`);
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

export function checkRecCensus01Docs(curStatusText, supReadmeText) {
  const sliceLiveSection = (text, beginMarker, endMarker, label) => {
    const start = text.indexOf(beginMarker);
    const end = start >= 0 ? text.indexOf(endMarker, start + beginMarker.length) : -1;
    if (start < 0 || end < 0) {
      throw new Error(`Missing live status section markers in ${label}`);
    }
    return text.slice(start, end);
  };
  const curLive = sliceLiveSection(
    curStatusText,
    '<!-- BEGIN VERIFIED STATUS',
    '<!-- END VERIFIED STATUS',
    'docs/planning/CURRENT_STATUS.md'
  );
  const supLive = sliceLiveSection(
    supReadmeText,
    '<!-- BEGIN SUPPORTING LIVE SNAPSHOT',
    '<!-- END SUPPORTING LIVE SNAPSHOT',
    'docs/engineering/supporting-campaign/README.md'
  );
  const curLines = curStatusText.split('\n');
  const supLines = supReadmeText.split('\n');
  const hasPre729Typo =
    (curLines[14] ?? '').includes('47 cohort units clean across 44 cells') &&
    (supLines[13] ?? '').includes('**47** across **44** distinct cells') &&
    !curLive.includes('49 prepared cohorts') &&
    !supLive.includes('49 prepared cohorts');
  const hasPost729Reconciled =
    curLive.includes('49 prepared cohorts') &&
    supLive.includes('49 prepared cohorts') &&
    supLive.includes('across **47** distinct cells') &&
    supLive.includes('REC-CENSUS-01') &&
    supLive.includes('47/45') &&
    !curLive.includes('47 cohort units clean across 44 cells') &&
    !supLive.includes('**47** across **44** distinct cells');
  if (!hasPre729Typo && !hasPost729Reconciled) {
    throw new Error(
      'Expected either historical fe40f2c8 REC-CENSUS-01 44-cell typo or post-#729 reconciled 49 prepared cohorts (citing REC-CENSUS-01 47/45) in CURRENT_STATUS.md and supporting-campaign/README.md'
    );
  }
  return hasPre729Typo ? 'PRE_PR729_44_CELL_TYPO' : 'POST_PR729_RECONCILED_49_COHORTS';
}

export function computeLiveRepoInvariants(repoRoot = REPO_ROOT) {
  const readJson = (rel) => JSON.parse(readFileSync(resolveContainedPath(repoRoot, rel, rel), 'utf8'));
  const readText = (rel) => readFileSync(resolveContainedPath(repoRoot, rel, rel), 'utf8').replace(/\r\n/g, '\n');

  // 1. PR #722 structured-candidates.json (83 candidates)
  const sc = readJson('docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/structured-candidates.json');
  const candidateBuckets = {
    priority1UnencodedFormations: sc.priority1UnencodedFormations?.length ?? 0,
    priority1W1MissingFormations: sc.priority1W1MissingFormations?.length ?? 0,
    priority2ChinhTinhAudits: sc.priority2ChinhTinhAudits?.length ?? 0,
    priority3SupportingCandidates: sc.priority3SupportingCandidates?.length ?? 0
  };
  const candidateIds = [
    ...(sc.priority1UnencodedFormations ?? []),
    ...(sc.priority1W1MissingFormations ?? []),
    ...(sc.priority2ChinhTinhAudits ?? []),
    ...(sc.priority3SupportingCandidates ?? [])
  ].map((c) => c.candidateId);
  const candidateIdSet = new Set(candidateIds);
  if (candidateIds.length !== 83 || candidateIdSet.size !== 83) {
    throw new Error(`Expected 83 unique #722 candidateIds, got ${candidateIds.length}/${candidateIdSet.size}`);
  }

  // 2. PR #719 Wave-12 census-wave12.generated.json (464 researched / 484 NO_SOURCE / 36 gap)
  const c12 = readJson('docs/engineering/supporting-campaign/contextual-wave-12/census-wave12.generated.json');
  let p3NoSource = 0;
  let otherNoSource = 0;
  for (const cell of c12.cells ?? []) {
    if (!cell.flags?.SOURCE_RESEARCHED) {
      if (PRIORITY3_31_STARS.has(cell.starId)) p3NoSource += 1;
      else otherNoSource += 1;
    }
  }
  const wave12Counts = {
    totalCells: c12.totalCells,
    sourceResearched: c12.counts?.SOURCE_RESEARCHED,
    noSourceCells: c12.noSourceCells,
    remainingTo500Target: c12.remainingTo500Target,
    blockedWithEvidence: c12.counts?.BLOCKED_WITH_EVIDENCE,
    sourceReady: c12.counts?.SOURCE_READY,
    authored: c12.counts?.AUTHORED,
    released: c12.counts?.RELEASED,
    registeredWithheld: c12.counts?.REGISTERED_WITHHELD,
    p0RetractedCount: c12.p0RetractedCount,
    p3NoSource,
    otherNoSource
  };
  if (
    wave12Counts.totalCells !== 948 ||
    wave12Counts.sourceResearched !== 464 ||
    wave12Counts.noSourceCells !== 484 ||
    wave12Counts.remainingTo500Target !== 36 ||
    wave12Counts.sourceResearched + wave12Counts.noSourceCells !== 948 ||
    wave12Counts.sourceResearched + wave12Counts.remainingTo500Target !== 500 ||
    wave12Counts.p3NoSource !== 86 ||
    wave12Counts.otherNoSource !== 398 ||
    wave12Counts.p3NoSource + wave12Counts.otherNoSource !== 484
  ) {
    throw new Error(`Unexpected Wave-12 census arithmetic: ${JSON.stringify(wave12Counts)}`);
  }

  // 3. Prepared Wave-3 cohorts (47 units across 45 distinct cells) & zero ID collision vs #722
  const preparedUnitIds = [];
  const preparedCells = new Set();
  for (const rel of PREPARED_COHORT_PATHS) {
    const doc = readJson(rel);
    for (const u of doc.cohorts ?? []) {
      preparedUnitIds.push(u.unitId);
      const cell = u.cell || `${u.starId}:${u.palaceId || u.palace}`;
      preparedCells.add(cell);
    }
  }
  const uniqueUnitIds = new Set(preparedUnitIds);
  if (preparedUnitIds.length !== 47 || uniqueUnitIds.size !== 47 || preparedCells.size !== 45) {
    throw new Error(`Expected 47 unique prepared units across 45 cells, got ${preparedUnitIds.length}/${uniqueUnitIds.size} in ${preparedCells.size} cells`);
  }
  const idCollisions = [...candidateIdSet].filter((id) => uniqueUnitIds.has(id));
  if (idCollisions.length > 0) {
    throw new Error(`ID collision between #722 candidates and prepared Wave-3 units: ${idCollisions.join(', ')}`);
  }

  // Verify REC-CENSUS-01 doc state: pre-#729 fe40f2c8 44-cell typo or post-#729 reconciled 49 prepared cohorts
  const recCensus01DocState = checkRecCensus01Docs(
    readText('docs/planning/CURRENT_STATUS.md'),
    readText('docs/engineering/supporting-campaign/README.md')
  );

  // 4. SUPSET-BUG-04 pinyin keys (pre-Wave-13 fe40f2c8) or canonical B3 IDs (post-Wave-13 fix) in SUPSET.ai-delegated.draft.json
  const supsetDraft = readJson('docs/planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json');
  const widerArm = supsetDraft.jiXingDisclosedUnresolvedWiderArm ?? [];
  const expectedPinyinKeys = ['zi_wei', 'tian_fu', 'tai_yang', 'tai_yin'];
  const expectedCanonicalIds = ['loc_ton', 'tu_vi', 'thien_phu', 'thai_duong', 'thai_am'];
  const hasAllPinyin = expectedPinyinKeys.every((pk) => widerArm.includes(pk));
  const hasResolvedCanonical = expectedCanonicalIds.every((id) => widerArm.includes(id)) && expectedPinyinKeys.every((pk) => !widerArm.includes(pk));
  if (!hasAllPinyin && !hasResolvedCanonical) {
    throw new Error('Expected either pre-fix SUPSET-BUG-04 pinyin keys or resolved canonical B3 IDs in SUPSET.ai-delegated.draft.json');
  }

  // 5. FUNCTION_IDS omits 'than' in definitions.js while chartQuery.js resolves 'than'
  const defsSource = readText('backend/src/knowledge/semantics/formationsV3/definitions.js');
  const functionIdsFromCatalog = new Set(Object.values(FUNCTION_ID_BY_CHART_LABEL));
  const definitionsOmitsThan =
    defsSource.includes('const FUNCTION_IDS = new Set(Object.values(FUNCTION_ID_BY_CHART_LABEL))') &&
    !functionIdsFromCatalog.has('than');
  const thanResolved = getPalaceByFunction({ palaces: [{ id: '1', isThan: true }] }, 'than');
  if (!definitionsOmitsThan || !thanResolved || thanResolved.id !== '1') {
    throw new Error('Expected definitions.js FUNCTION_IDS to omit "than" while chartQuery.getPalaceByFunction resolves "than"');
  }

  // 6. PR #719 REC-TB-01 exact check in toyo-bunko-jielan-research-v2/sources.json:134
  const tbSourcesText = readText('docs/engineering/release-preparation/toyo-bunko-jielan-research-v2/sources.json');
  const tbSourcesLines = tbSourcesText.split('\n');
  const tbSources = JSON.parse(tbSourcesText);
  if (
    !(tbSourcesLines[133] ?? '').includes('PRESENT_IN_CHEN_2021_TABLE') ||
    tbSources?.toyoBunkoQuanji?.luoHongxianPrefaceStatus !== 'PRESENT_IN_CHEN_2021_TABLE'
  ) {
    throw new Error('Expected REC-TB-01 PRESENT_IN_CHEN_2021_TABLE at toyo-bunko-jielan-research-v2/sources.json:134');
  }

  // 7. PR #722 README.md:34 stale companion paths vs actual merged sibling directories
  const pr722ReadmeLines = readText('docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/README.md').split('\n');
  const line34 = pr722ReadmeLines[33] ?? '';
  const staleStrings = [
    'editions-and-witness-collation-v1/',
    'external-engine-and-classics-audit-v1/',
    'cross-school-and-temporal-matrix-v1/'
  ];
  const mergedDirs = [
    'docs/engineering/classical-source-research/historical-editions-witness-v1',
    'docs/engineering/classical-source-research/external-ziwei-deep-comparison-v2',
    'docs/engineering/classical-source-research/cross-school-comparative-v1'
  ];
  for (const s of staleStrings) {
    if (!line34.includes(s)) {
      throw new Error(`Expected REC-README-01 stale string "${s}" at evidence-candidates-and-handoffs-v1/README.md:34`);
    }
  }
  for (const d of mergedDirs) {
    if (!existsSync(resolveContainedPath(repoRoot, d, d))) {
      throw new Error(`Missing merged Wave-1 sibling directory: ${d}`);
    }
  }

  return {
    pr722Candidates: candidateIds.length,
    candidateBuckets,
    wave12Counts,
    preparedUnits: preparedUnitIds.length,
    preparedDistinctCells: preparedCells.size,
    idCollisions: idCollisions.length,
    supsetBug04PinyinKeysVerified: expectedPinyinKeys,
    definitionsOmitsThan: true,
    chartQueryResolvesThan: true,
    recTb01Line134Verified: true,
    recCensus01TypoVerified: true,
    recCensus01DocState,
    recReadme01Line34Verified: true
  };
}

export function validateLoadedPackage({
  repoRoot = REPO_ROOT,
  packetDir,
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
    throw new Error('Top-level governance lock violation in w1-new-folios-and-reconciliation.json');
  }

  scanTreeGovernanceAndQuarantine(payload, '$');

  // Validate 16 new NAJ W1 folios
  const newFoliosSection = payload.newNajW1Folios;
  const folios = newFoliosSection?.folios;
  if (!Array.isArray(folios) || folios.length !== 16 || newFoliosSection.acquisitionCount !== 16) {
    throw new Error(`Expected exactly 16 new NAJ W1 folios, got ${folios?.length}`);
  }
  const seenRelPaths = new Set();
  for (const folio of folios) {
    if (folio.expertVerified !== false || folio.evidenceClass !== 'A_PRIMARY_OBSERVED_RECORD_OR_TEXT') {
      throw new Error(`Invalid governance/evidenceClass on folio ${folio.id}`);
    }
    if (folio.httpStatus !== 200 || !Number.isInteger(folio.bytes) || folio.bytes <= 0 || !SHA256_RE.test(folio.sha256 ?? '')) {
      throw new Error(`Invalid download metadata/digest on folio ${folio.id}`);
    }
    if (!String(folio.iiifImageUrl || '').startsWith('https://www.digital.archives.go.jp/api/content/item/da12/') || !String(folio.iiifImageUrl).endsWith('/full/2400,/0/default.jpg')) {
      throw new Error(`Invalid IIIF URL on folio ${folio.id}`);
    }
    if (!Array.isArray(folio.plateReadings) || folio.plateReadings.length === 0 || !Array.isArray(folio.unverifiedGlyphs)) {
      throw new Error(`Missing plateReadings or unverifiedGlyphs array on folio ${folio.id}`);
    }
    seenRelPaths.add(folio.relativePath);
  }
  for (const expectedRel of EXPECTED_NEW_W1_FILES) {
    if (!seenRelPaths.has(expectedRel)) {
      throw new Error(`Missing required new NAJ W1 folio entry: ${expectedRel}`);
    }
  }

  // Validate stream-b staged plates + other external witnesses
  const stagedPlates = payload.streamBStagedNajW1Plates?.plates;
  if (!Array.isArray(stagedPlates) || stagedPlates.length !== 10) {
    throw new Error(`Expected 10 staged stream-b/naj_w1 plates, got ${stagedPlates?.length}`);
  }
  for (const p of stagedPlates) {
    if (!String(p.relativePath || '').startsWith('stream-b/naj_w1/') || !Number.isInteger(p.bytes) || p.bytes <= 0 || !SHA256_RE.test(p.sha256 ?? '') || p.expertVerified !== false) {
      throw new Error(`Invalid staged stream-b plate entry: ${p?.relativePath}`);
    }
  }
  const otherExt = payload.streamBStagedNajW1Plates?.otherExternalWitnesses;
  if (!Array.isArray(otherExt) || !otherExt.some((x) => x.relativePath === '7502.pdf')) {
    throw new Error('otherExternalWitnesses must include 7502.pdf');
  }
  for (const w of otherExt) {
    if (!Number.isInteger(w.bytes) || w.bytes <= 0 || !SHA256_RE.test(w.sha256 ?? '') || w.expertVerified !== false) {
      throw new Error(`Invalid otherExternalWitnesses entry: ${w?.relativePath}`);
    }
  }

  // Validate verified W1 findings
  const f = payload.verifiedW1Findings;
  const j3 = f?.juan3Frames0074To0083;
  const serializedJ3 = JSON.stringify(j3);
  for (const reqToken of ['挨次而化', '庚日武同相為首', '辛巨陽曲昌至臨', '壬梁紫府武宿是', '亥卯未人酉戌房', '逆至生月便調停', '丙丁猪鷄位', '墨釘', '奴夾地', '天空', '〔男命順 / 女命逆〕', '父母宮', '兄弟宮']) {
    if (!serializedJ3.includes(reqToken)) {
      throw new Error(`Missing verified 卷之三 finding token "${reqToken}"`);
    }
  }
  const sweep = j3?.frames0078To0083AndMissingStarSweep?.negativeSweepCounts;
  if (
    sweep?.enGuangTianGuiCount !== 0 ||
    sweep?.tianChuCount !== 0 ||
    sweep?.diKongCount !== 0 ||
    sweep?.jielanLeaf5ExtraTocStarsCount !== 0 ||
    (j3?.frames0078To0083AndMissingStarSweep?.luoXianGong_81L_82R?.length ?? 0) !== 8
  ) {
    throw new Error('Invalid W1 卷之三 negative sweep or 8-star 落閑宮 counts');
  }
  const j45 = JSON.stringify(f?.juan4AndJuan5Findings);
  for (const reqToken of ['天府同享福終身', '為吉', '不佳', '七宮為陷']) {
    if (!j45.includes(reqToken)) {
      throw new Error(`Missing verified 卷之四/卷之五 finding token "${reqToken}"`);
    }
  }
  const j6 = f?.juan6WorkedCharts_v2_f0064L_to_0068L;
  if (j6?.chartCount !== 9 || !Array.isArray(j6?.charts) || j6.charts.length !== 9) {
    throw new Error(`Expected 9 worked 卷之六 charts, got ${j6?.charts?.length}`);
  }

  // Validate Reconciliation Ledger IDs
  const recIds = new Set((payload.reconciliationLedger?.items ?? []).map((x) => x.reconciliationId));
  for (const reqRec of ['REC-TB-01', 'REC-TB-02', 'REC-TB-03', 'REC-CENSUS-01', 'REC-README-01']) {
    if (!recIds.has(reqRec)) {
      throw new Error(`Missing reconciliation item "${reqRec}"`);
    }
  }

  // Validate HW-* Paleographic Ledger
  const hw = payload.hwPaleographicLedger;
  const hwTiers = [
    ['Priority 1', hw?.priority1_executableAndReleaseBlocking],
    ['Priority 2', hw?.priority2_juan4Juan5TextualRepairsAndPolarityGates],
    ['Priority 3', hw?.priority3_temporalFormationsAndUnacquiredPlates]
  ];
  let hwEntryCount = 0;
  for (const [tierLabel, arr] of hwTiers) {
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error(`Missing or empty HW ledger tier "${tierLabel}"`);
    }
    for (const item of arr) {
      if (item.priorityTier !== tierLabel || item.expertVerified !== false || !item.aiVisualPlateAuditConfirmed || !item.stillRequiresHumanSignOff) {
        throw new Error(`Invalid HW ledger entry "${item?.hwId}" in ${tierLabel}`);
      }
      hwEntryCount += 1;
    }
  }

  // Validate Cross-Wave Zero Duplication & Census consistency
  const cw = payload.crossWaveZeroDuplicationAndLayerBoundaries;
  if (
    cw?.pr722CandidateSummary?.totalCandidates !== 83 ||
    cw?.pr722CandidateSummary?.uniqueCandidateIds !== 83 ||
    cw?.pr722CandidateSummary?.duplicateCandidateIds !== 0 ||
    cw?.wave12SupportingCensus?.sourceResearched !== 464 ||
    cw?.wave12SupportingCensus?.noSourceCells !== 484 ||
    cw?.wave12SupportingCensus?.remainingTo500Target !== 36 ||
    cw?.preparedWave3Cohorts?.totalUnits !== 47 ||
    cw?.preparedWave3Cohorts?.distinctCells !== 45 ||
    cw?.zeroCollisionCheck?.rfCandidateVsPreparedUnitIdCollisions !== 0
  ) {
    throw new Error('Cross-wave summary counts in JSON do not match reconciled Wave-12 / #722 / prepared cohort totals');
  }

  // Validate all 3 Markdown files
  for (const md of markdownFiles) {
    validateMarkdownDocument(md.path, md.text, { repoRoot });
  }

  const liveRepoChecks = skipLiveRepoChecks ? null : computeLiveRepoInvariants(repoRoot);
  if (liveRepoChecks) {
    if (
      liveRepoChecks.wave12Counts.sourceResearched !== cw.wave12SupportingCensus.sourceResearched ||
      liveRepoChecks.wave12Counts.noSourceCells !== cw.wave12SupportingCensus.noSourceCells ||
      liveRepoChecks.wave12Counts.remainingTo500Target !== cw.wave12SupportingCensus.remainingTo500Target ||
      liveRepoChecks.preparedUnits !== cw.preparedWave3Cohorts.totalUnits ||
      liveRepoChecks.preparedDistinctCells !== cw.preparedWave3Cohorts.distinctCells ||
      liveRepoChecks.pr722Candidates !== cw.pr722CandidateSummary.totalCandidates
    ) {
      throw new Error('Payload counts diverged from live fe40f2c8 repository artifacts');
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
      modernCopyrightedTextExcluded: gov.modernCopyrightedTextExcluded
    },
    counts: {
      newNajW1Folios: folios.length,
      streamBStagedPlates: stagedPlates.length,
      otherExternalWitnesses: otherExt.length,
      juan6WorkedCharts: j6.charts.length,
      reconciliationItems: recIds.size,
      hwLedgerEntries: hwEntryCount,
      markdownFilesVerified: markdownFiles.length
    },
    liveRepoChecks
  };
}

export function verifyW1Wave2Offline({
  repoRoot = REPO_ROOT,
  packetRelDir = DEFAULT_PACKET_REL_DIR,
  skipLiveRepoChecks = false
} = {}) {
  const packetDir = resolveContainedPath(repoRoot, packetRelDir, 'packetDir');
  const jsonPath = join(packetDir, 'w1-new-folios-and-reconciliation.json');
  const payloadBuf = readVerifiedRegularFile(jsonPath, 'w1-new-folios-and-reconciliation.json', { requireCleanLf: true });
  const payload = JSON.parse(payloadBuf.toString('utf8'));

  const markdownNames = ['README.md', 'HANDOFF_ANTI_1_WAVE2.md', 'HANDOFF_ANTI_2_WAVE2.md'];
  const markdownFiles = markdownNames.map((name) => {
    const p = join(packetDir, name);
    const buf = readVerifiedRegularFile(p, name, { requireCleanLf: true });
    return { path: p, name, text: buf.toString('utf8') };
  });

  if (!skipLiveRepoChecks) {
    readVerifiedRegularFile(join(repoRoot, 'scripts/research/verify-w1-wave2-and-handoffs.mjs'), 'verify-w1-wave2-and-handoffs.mjs', { requireCleanLf: true });
    readVerifiedRegularFile(join(repoRoot, 'scripts/research/verify-w1-wave2-and-handoffs.test.mjs'), 'verify-w1-wave2-and-handoffs.test.mjs', { requireCleanLf: true });
  }

  return validateLoadedPackage({ repoRoot, packetDir, payload, markdownFiles, skipLiveRepoChecks });
}

export function verifyW1Wave2External({
  repoRoot = REPO_ROOT,
  packetRelDir = DEFAULT_PACKET_REL_DIR,
  externalRoot,
  skipLiveRepoChecks = false
} = {}) {
  if (!externalRoot) {
    throw new Error('verifyW1Wave2External requires --external-root <dir>');
  }
  const offline = verifyW1Wave2Offline({ repoRoot, packetRelDir, skipLiveRepoChecks });
  const payload = JSON.parse(readFileSync(join(offline.packetDir, 'w1-new-folios-and-reconciliation.json'), 'utf8'));

  const checkExternalFile = (item, label) => {
    const full = resolveContainedPath(externalRoot, item.relativePath, label);
    const buf = readVerifiedRegularFile(full, item.relativePath);
    const actualSha = sha256Hex(buf);
    if (buf.length !== item.bytes || actualSha !== item.sha256) {
      throw new Error(`External asset byte/hash mismatch for ${item.relativePath}: expected ${item.bytes}/${item.sha256}, got ${buf.length}/${actualSha}`);
    }
  };

  let verifiedNewW1Jpgs = 0;
  for (const folio of payload.newNajW1Folios.folios) {
    checkExternalFile(folio, `newNajW1:${folio.relativePath}`);
    verifiedNewW1Jpgs += 1;
  }

  let verifiedStagedStreamBPlates = 0;
  for (const plate of payload.streamBStagedNajW1Plates.plates) {
    checkExternalFile(plate, `streamB:${plate.relativePath}`);
    verifiedStagedStreamBPlates += 1;
  }

  let verifiedOtherExternalWitnesses = 0;
  for (const w of payload.streamBStagedNajW1Plates.otherExternalWitnesses) {
    checkExternalFile(w, `otherExt:${w.relativePath}`);
    verifiedOtherExternalWitnesses += 1;
  }

  return {
    ...offline,
    status: 'FULL_OFFLINE_AND_EXTERNAL_PASS',
    externalCounts: {
      verifiedNewW1Jpgs,
      verifiedStagedStreamBPlates,
      verifiedOtherExternalWitnesses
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
      ? verifyW1Wave2External({ repoRoot: REPO_ROOT, externalRoot })
      : verifyW1Wave2Offline({ repoRoot: REPO_ROOT });
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
