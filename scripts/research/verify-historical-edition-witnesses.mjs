import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_PACKET_REL_DIR = 'docs/engineering/classical-source-research/historical-editions-witness-v1';
export const EXCERPT_INDEX_REL_PATH = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json';
export const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));

const EXPECTED_EPISTEMIC_CLASSES = [
  'A_PRIMARY_OBSERVED_RECORD_OR_TEXT',
  'B_ATTRIBUTED_SECONDARY_SCHOLARSHIP',
  'C_UNVERIFIED_BOOKSELLER_PUBLISHER_OR_FORUM_CLAIM',
  'D_INACCESSIBLE_OR_GATED_RECORD'
];

const EXPECTED_LINEAGE_IDS = [
  'daozang-1607-dz1485',
  'jinling-wang-luochuan-1581-jielan',
  'naj-w1-baohetang-quanshu',
  'jinling-tang-qian-quanji-and-toyo-bunko-vii-3-157',
  'nlk-and-modern-chinese-taiwan-holdings',
  'qing-early-woodblock-leads-wenguang-wencheng-lianyuan',
  'late-recension-w2-wikisource-and-iztro'
];

const EXPECTED_MATRIX_KEYS = [
  'schema',
  'generatedAt',
  'packetId',
  'governance',
  'epistemicClasses',
  'editionLineages',
  'blockedAndGatedEndpoints',
  'committedRepoWitnesses',
  'externalWitnessManifest'
];

const EXPECTED_COLLATIONS_KEYS = [
  'schema',
  'generatedAt',
  'packetId',
  'governance',
  'structuralAndProvenanceFindings',
  'juan4PalaceDefectAndLexicalCollations',
  'juan2Juan3Juan5Collations'
];

function sha256Hex(input) {
  return createHash('sha256').update(input).digest('hex');
}

function resolveContainedPath(baseDir, relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || isAbsolute(relPath)) {
    throw new Error(`Invalid relative ${label} path: ${String(relPath)}`);
  }
  const baseResolved = resolve(baseDir);
  const fullResolved = resolve(baseResolved, relPath);
  const relBack = relative(baseResolved, fullResolved);
  if (relBack === '' || relBack.startsWith('..') || isAbsolute(relBack)) {
    throw new Error(`Path escapes base directory (${label}): ${relPath}`);
  }
  return fullResolved;
}

function readVerifiedFile(fullPath, label, { requireLf = false } = {}) {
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
  if (requireLf && buf.includes(0x0d)) {
    throw new Error(`CRLF detected in LF-required file (${label}): ${fullPath}`);
  }
  return buf;
}

function validateGovernance(governance, label) {
  if (!governance || typeof governance !== 'object') {
    throw new Error(`Missing governance block in ${label}`);
  }
  if (governance.sourceAuthentication !== 'UNRESOLVED') {
    throw new Error(`Governance violation in ${label}: sourceAuthentication must be "UNRESOLVED", got ${governance.sourceAuthentication}`);
  }
  if (governance.rights !== 'UNRESOLVED') {
    throw new Error(`Governance violation in ${label}: rights must be "UNRESOLVED", got ${governance.rights}`);
  }
  if (governance.editorialRelease !== 'WITHHELD') {
    throw new Error(`Governance violation in ${label}: editorialRelease must be "WITHHELD", got ${governance.editorialRelease}`);
  }
  if (governance.promotionEligibility !== 'RESEARCH_AND_COLLATION_ONLY') {
    throw new Error(`Governance violation in ${label}: promotionEligibility must be "RESEARCH_AND_COLLATION_ONLY"`);
  }
  if (governance.modernCopyrightedTextExcluded !== true) {
    throw new Error(`Governance violation in ${label}: modernCopyrightedTextExcluded must be true`);
  }
}

function validateRequiredKeys(obj, requiredKeys, label) {
  if (!obj || typeof obj !== 'object') {
    throw new Error(`Expected object for ${label}`);
  }
  for (const key of requiredKeys) {
    if (!(key in obj) || obj[key] === undefined || obj[key] === null || obj[key] === '') {
      throw new Error(`Missing required key "${key}" in ${label}`);
    }
  }
}

function validateTextLineAnchor(baseDir, anchor, label, { isExternal = false } = {}) {
  const pathKey = isExternal ? 'relativePath' : 'path';
  validateRequiredKeys(anchor, [pathKey, 'fileSha256', 'startLine', 'endLine', 'spanSha256', 'text'], label);
  const fullPath = resolveContainedPath(baseDir, anchor[pathKey], label);
  const buf = readVerifiedFile(fullPath, label, { requireLf: !isExternal });
  const actualFileSha = sha256Hex(buf);
  if (actualFileSha !== anchor.fileSha256) {
    throw new Error(`File SHA-256 mismatch at ${label} (${anchor[pathKey]}): expected ${anchor.fileSha256}, got ${actualFileSha}`);
  }
  const lines = buf.toString('utf8').split('\n');
  const { startLine, endLine } = anchor;
  if (!Number.isInteger(startLine) || !Number.isInteger(endLine) || startLine < 1 || endLine < startLine || endLine > lines.length) {
    throw new Error(`Invalid line range ${startLine}-${endLine} at ${label} (file has ${lines.length} lines)`);
  }
  const actualText = lines.slice(startLine - 1, endLine).join('\n');
  const actualSpanSha = sha256Hex(Buffer.from(actualText, 'utf8'));
  if (actualSpanSha !== anchor.spanSha256 || actualText !== anchor.text) {
    throw new Error(`Line-span mismatch at ${label} (${anchor[pathKey]}:${startLine}-${endLine})`);
  }
}

function validateMarkdownLinks(readmePath, readmeText) {
  const broken = [];
  const baseDir = dirname(readmePath);
  const linkRegex = /\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of readmeText.matchAll(linkRegex)) {
    const rawTarget = match[1].trim();
    if (/^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    const pathOnly = rawTarget.split('#')[0];
    if (!pathOnly) continue;
    const resolved = resolve(baseDir, pathOnly);
    if (!existsSync(resolved)) {
      broken.push(`${rawTarget} -> ${resolved}`);
    }
  }
  if (broken.length > 0) {
    throw new Error(`Broken relative link(s) in README.md: ${broken.join('; ')}`);
  }
}

function collectWikitextPins(repoRoot) {
  const excerptIndexPath = resolveContainedPath(repoRoot, EXCERPT_INDEX_REL_PATH, 'EXCERPT_INDEX.json');
  const idx = JSON.parse(readVerifiedFile(excerptIndexPath, 'EXCERPT_INDEX.json').toString('utf8'));
  const pins = new Map();
  for (const rev of Object.values(idx.revisions || {})) {
    if (rev && rev.revid && rev.fetchedSha256) {
      pins.set(Number(rev.revid), rev.fetchedSha256);
    }
  }
  return pins;
}

function assertNoCopyrightedTextLeak(collations) {
  const forbiddenModernFragments = ['shixingji.club', 'qiankunyoushu.com', '心一堂版'];
  const serializedAnchors = JSON.stringify({
    structural: collations.structuralAndProvenanceFindings,
    j4: collations.juan4PalaceDefectAndLexicalCollations,
    j235: collations.juan2Juan3Juan5Collations
  });
  for (const frag of forbiddenModernFragments) {
    if (serializedAnchors.includes(frag)) {
      throw new Error(`Forbidden modern-edition text or domain leaked into primary collations: ${frag}`);
    }
  }
}

export function validateLoadedPacket({ repoRoot = REPO_ROOT, packetDir, matrix, collations, readmeText = null, readmePath = null }) {
  validateRequiredKeys(matrix, EXPECTED_MATRIX_KEYS, 'edition-witness-matrix.json');
  validateRequiredKeys(collations, EXPECTED_COLLATIONS_KEYS, 'primary-passage-collations.json');

  if (matrix.schema !== 'b3.classical-source-research.edition-witness-matrix/1') {
    throw new Error(`Unexpected matrix schema: ${matrix.schema}`);
  }
  if (collations.schema !== 'b3.classical-source-research.primary-passage-collations/1') {
    throw new Error(`Unexpected collations schema: ${collations.schema}`);
  }
  if (matrix.packetId !== 'historical-editions-witness-v1' || collations.packetId !== 'historical-editions-witness-v1') {
    throw new Error('packetId mismatch across packet JSON files');
  }

  validateGovernance(matrix.governance, 'edition-witness-matrix.json');
  validateGovernance(collations.governance, 'primary-passage-collations.json');

  for (const cls of EXPECTED_EPISTEMIC_CLASSES) {
    if (!matrix.epistemicClasses[cls]) {
      throw new Error(`Missing epistemicClass "${cls}" in edition-witness-matrix.json`);
    }
  }

  if (!Array.isArray(matrix.editionLineages)) {
    throw new Error('editionLineages must be an array');
  }
  const lineageById = new Map();
  for (const lineage of matrix.editionLineages) {
    validateRequiredKeys(lineage, ['lineageId', 'evidenceClass', 'workTitle', 'dateAndPublisher', 'attributedNames', 'structure', 'relationshipToB3'], `lineage:${lineage?.lineageId}`);
    if (!('luoPrefacePresent' in lineage)) {
      throw new Error(`Missing required key "luoPrefacePresent" in lineage:${lineage.lineageId}`);
    }
    if (!EXPECTED_EPISTEMIC_CLASSES.includes(lineage.evidenceClass)) {
      throw new Error(`Invalid evidenceClass "${lineage.evidenceClass}" in lineage:${lineage.lineageId}`);
    }
    lineageById.set(lineage.lineageId, lineage);
  }
  for (const reqId of EXPECTED_LINEAGE_IDS) {
    if (!lineageById.has(reqId)) {
      throw new Error(`Missing required editionLineage: ${reqId}`);
    }
  }

  const jielan = lineageById.get('jinling-wang-luochuan-1581-jielan');
  if (jielan?.modernDependentOnlineCaveats?.modernCopyrightedTextExcluded !== true) {
    throw new Error('jinling-wang-luochuan-1581-jielan must explicitly mark modernCopyrightedTextExcluded: true');
  }
  const tangQian = lineageById.get('jinling-tang-qian-quanji-and-toyo-bunko-vii-3-157');
  if (tangQian?.chenChaoyin2021Scholarship?.tangJianVariantCount !== 0) {
    throw new Error('tangJianVariantCount must be recorded as 0 in tang-qian lineage');
  }
  if (!String(tangQian?.toyoBunkoRecord?.editionType || '').includes('鈔本') || tangQian?.toyoBunkoRecord?.hasImage !== false) {
    throw new Error('Toyo Bunko VII-3-157 (106001887) must preserve 鈔本 and hasImage: false');
  }

  if (!Array.isArray(matrix.blockedAndGatedEndpoints) || matrix.blockedAndGatedEndpoints.length === 0) {
    throw new Error('blockedAndGatedEndpoints must be a non-empty array');
  }
  for (const ep of matrix.blockedAndGatedEndpoints) {
    validateRequiredKeys(ep, ['source', 'status', 'evidenceClass', 'resolution'], `blocked:${ep?.source}`);
    if (ep.evidenceClass !== 'D_INACCESSIBLE_OR_GATED_RECORD' || ep.bypassAttempted !== false) {
      throw new Error(`Blocked endpoint policy violation on ${ep?.source}`);
    }
  }

  if (!Array.isArray(matrix.committedRepoWitnesses) || matrix.committedRepoWitnesses.length === 0) {
    throw new Error('committedRepoWitnesses must be a non-empty array');
  }
  for (const w of matrix.committedRepoWitnesses) {
    validateRequiredKeys(w, ['path', 'group', 'role', 'bytes', 'sha256', 'lineCount'], `committedRepoWitness:${w?.path}`);
    const full = resolveContainedPath(repoRoot, w.path, `committedRepoWitness:${w.path}`);
    const buf = readVerifiedFile(full, w.path, { requireLf: true });
    const actualSha = sha256Hex(buf);
    if (buf.length !== w.bytes || actualSha !== w.sha256) {
      throw new Error(`Committed witness hash/byte mismatch for ${w.path}`);
    }
    const text = buf.toString('utf8');
    if (text.split('\n').length !== w.lineCount) {
      throw new Error(`Committed witness lineCount mismatch for ${w.path}`);
    }
    if ((text.match(/地空/g) || []).length !== w.diKongCount || (text.match(/天空/g) || []).length !== w.tianKongCount) {
      throw new Error(`Committed witness star count mismatch for ${w.path}`);
    }
  }

  if (!Array.isArray(matrix.externalWitnessManifest) || matrix.externalWitnessManifest.length === 0) {
    throw new Error('externalWitnessManifest must be a non-empty array');
  }

  assertNoCopyrightedTextLeak(collations);
  const wikitextPins = collectWikitextPins(repoRoot);

  let verifiedCommittedAnchors = 0;
  let verifiedPinnedWikitextAnchors = 0;

  const checkFindingAnchors = (entry, idKey) => {
    validateRequiredKeys(entry, [idKey], `collationEntry:${entry?.[idKey]}`);
    const tag = `${idKey}:${entry[idKey]}`;
    const singleCommitted = [entry.committedRepoAnchor, entry.secondaryCommittedRepoAnchor].filter(Boolean);
    const listCommitted = Array.isArray(entry.committedRepoAnchors) ? entry.committedRepoAnchors : [];
    for (const anchor of [...singleCommitted, ...listCommitted]) {
      validateTextLineAnchor(repoRoot, anchor, tag, { isExternal: false });
      verifiedCommittedAnchors += 1;
    }

    const singleWiki = entry.externalWikitextAnchor ? [entry.externalWikitextAnchor] : [];
    const listWiki = Array.isArray(entry.externalWikitextAnchors) ? entry.externalWikitextAnchors : [];
    for (const wa of [...singleWiki, ...listWiki]) {
      validateRequiredKeys(wa, ['relativePath', 'revId', 'fileSha256', 'startLine', 'endLine', 'spanSha256', 'text'], `${tag}:wikitext`);
      const pinnedSha = wikitextPins.get(Number(wa.revId));
      if (pinnedSha && pinnedSha !== wa.fileSha256) {
        throw new Error(`External wikitext rev ${wa.revId} fileSha256 mismatch against EXCERPT_INDEX.json at ${tag}`);
      }
      if (pinnedSha) verifiedPinnedWikitextAnchors += 1;
    }
  };

  if (!Array.isArray(collations.structuralAndProvenanceFindings) || collations.structuralAndProvenanceFindings.length === 0) {
    throw new Error('structuralAndProvenanceFindings must be non-empty');
  }
  for (const f of collations.structuralAndProvenanceFindings) {
    validateRequiredKeys(f, ['findingId', 'topic', 'summary'], `finding:${f?.findingId}`);
    checkFindingAnchors(f, 'findingId');
  }

  if (!Array.isArray(collations.juan4PalaceDefectAndLexicalCollations) || collations.juan4PalaceDefectAndLexicalCollations.length === 0) {
    throw new Error('juan4PalaceDefectAndLexicalCollations must be non-empty');
  }
  for (const c of collations.juan4PalaceDefectAndLexicalCollations) {
    validateRequiredKeys(c, ['collationId', 'cellOrScope', 'defectType', 'w1ImageAnchor', 'committedRepoAnchor', 'resolution'], `j4:${c?.collationId}`);
    validateRequiredKeys(c.w1ImageAnchor, ['relativePath', 'sha256', 'bytes', 'iiifUrl', 'folioLocator', 'exactReading'], `j4Image:${c.collationId}`);
    checkFindingAnchors(c, 'collationId');
  }

  if (!Array.isArray(collations.juan2Juan3Juan5Collations) || collations.juan2Juan3Juan5Collations.length === 0) {
    throw new Error('juan2Juan3Juan5Collations must be non-empty');
  }
  for (const c of collations.juan2Juan3Juan5Collations) {
    validateRequiredKeys(c, ['collationId', 'scope', 'summary'], `j235:${c?.collationId}`);
    checkFindingAnchors(c, 'collationId');
  }

  if (readmeText !== null && readmePath !== null) {
    if (readmeText.includes('\r')) {
      throw new Error(`CRLF detected in ${readmePath}`);
    }
    if (!readmeText.includes('UNRESOLVED') || !readmeText.includes('WITHHELD')) {
      throw new Error('README.md must explicitly state UNRESOLVED and WITHHELD governance status');
    }
    validateMarkdownLinks(readmePath, readmeText);
  }

  return {
    status: 'OFFLINE_CLEAN_CHECKOUT_PASS',
    governance: {
      sourceAuthentication: matrix.governance.sourceAuthentication,
      rights: matrix.governance.rights,
      editorialRelease: matrix.governance.editorialRelease,
      modernCopyrightedTextExcluded: matrix.governance.modernCopyrightedTextExcluded
    },
    counts: {
      editionLineages: matrix.editionLineages.length,
      blockedEndpoints: matrix.blockedAndGatedEndpoints.length,
      committedRepoWitnesses: matrix.committedRepoWitnesses.length,
      externalWitnessManifestEntries: matrix.externalWitnessManifest.length,
      structuralFindings: collations.structuralAndProvenanceFindings.length,
      juan4Collations: collations.juan4PalaceDefectAndLexicalCollations.length,
      juan2Juan3Juan5Collations: collations.juan2Juan3Juan5Collations.length,
      verifiedCommittedAnchors,
      verifiedPinnedWikitextAnchors
    }
  };
}

export function verifyHistoricalWitnesses({ repoRoot = REPO_ROOT, packetRelDir = DEFAULT_PACKET_REL_DIR } = {}) {
  const packetDir = resolveContainedPath(repoRoot, packetRelDir, 'packetDir');
  const matrixPath = join(packetDir, 'edition-witness-matrix.json');
  const collationsPath = join(packetDir, 'primary-passage-collations.json');
  const readmePath = join(packetDir, 'README.md');

  const matrix = JSON.parse(readVerifiedFile(matrixPath, 'edition-witness-matrix.json', { requireLf: true }).toString('utf8'));
  const collations = JSON.parse(readVerifiedFile(collationsPath, 'primary-passage-collations.json', { requireLf: true }).toString('utf8'));
  const readmeText = readVerifiedFile(readmePath, 'README.md', { requireLf: true }).toString('utf8');

  return validateLoadedPacket({ repoRoot, packetDir, matrix, collations, readmeText, readmePath });
}

export function verifyExternalWitnesses({ repoRoot = REPO_ROOT, packetRelDir = DEFAULT_PACKET_REL_DIR, externalRoot } = {}) {
  if (!externalRoot) {
    throw new Error('verifyExternalWitnesses requires externalRoot');
  }
  const offlineResult = verifyHistoricalWitnesses({ repoRoot, packetRelDir });
  const packetDir = resolveContainedPath(repoRoot, packetRelDir, 'packetDir');
  const matrix = JSON.parse(readFileSync(join(packetDir, 'edition-witness-matrix.json'), 'utf8'));
  const collations = JSON.parse(readFileSync(join(packetDir, 'primary-passage-collations.json'), 'utf8'));

  let verifiedExternalFiles = 0;
  for (const item of matrix.externalWitnessManifest) {
    validateRequiredKeys(item, ['relativePath', 'category', 'bytes', 'sha256'], `extManifest:${item?.relativePath}`);
    const full = resolveContainedPath(externalRoot, item.relativePath, `extManifest:${item.relativePath}`);
    const buf = readVerifiedFile(full, item.relativePath);
    if (buf.length !== item.bytes || sha256Hex(buf) !== item.sha256) {
      throw new Error(`External witness mismatch for ${item.relativePath}`);
    }
    if (item.relativePath.endsWith('.txt') || item.relativePath.endsWith('.wikitext')) {
      const txt = buf.toString('utf8');
      if ((txt.match(/地空/g) || []).length !== item.diKongCount || (txt.match(/天空/g) || []).length !== item.tianKongCount) {
        throw new Error(`External text star count mismatch for ${item.relativePath}`);
      }
    }
    verifiedExternalFiles += 1;
  }

  let verifiedExternalImages = 0;
  let verifiedExternalWikitextSpans = 0;
  const allEntries = [
    ...collations.structuralAndProvenanceFindings,
    ...collations.juan4PalaceDefectAndLexicalCollations,
    ...collations.juan2Juan3Juan5Collations
  ];
  for (const entry of allEntries) {
    const imgs = [entry.w1ImageAnchor, ...(entry.externalImageAnchors || [])].filter(Boolean);
    for (const img of imgs) {
      const full = resolveContainedPath(externalRoot, img.relativePath, `extImage:${img.relativePath}`);
      const buf = readVerifiedFile(full, img.relativePath);
      if (buf.length !== img.bytes || sha256Hex(buf) !== img.sha256) {
        throw new Error(`External image hash/byte mismatch for ${img.relativePath}`);
      }
      verifiedExternalImages += 1;
    }
    const wikis = [entry.externalWikitextAnchor, ...(entry.externalWikitextAnchors || [])].filter(Boolean);
    for (const wa of wikis) {
      validateTextLineAnchor(externalRoot, wa, `extWikitext:${wa.relativePath}`, { isExternal: true });
      verifiedExternalWikitextSpans += 1;
    }
  }

  return {
    ...offlineResult,
    status: 'FULL_OFFLINE_AND_EXTERNAL_PASS',
    externalCounts: {
      verifiedExternalFiles,
      verifiedExternalImages,
      verifiedExternalWikitextSpans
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
      throw new Error(`Unknown argument: ${argv[i]}`);
    }
  }
  return { externalRoot };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const { externalRoot } = parseCliArgs(process.argv.slice(2));
    const report = externalRoot
      ? verifyExternalWitnesses({ repoRoot: REPO_ROOT, externalRoot })
      : verifyHistoricalWitnesses({ repoRoot: REPO_ROOT });
    console.log(JSON.stringify(report, null, 2));
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
