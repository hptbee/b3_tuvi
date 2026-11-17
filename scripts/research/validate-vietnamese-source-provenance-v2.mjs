import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const REPO_ROOT = resolve(__dirname, '..', '..');
export const DEFAULT_PACKET_DIR =
  'docs/engineering/release-preparation/vietnamese-source-provenance-v2';
export const EXPECTED_SCHEMA = 'b3.vietnamese-source-provenance/2';

export const REQUIRED_WORK_IDS = [
  'thai-thu-lang-tan-bien',
  'vu-tai-luc-toan-thu',
  'vu-tai-luc-tinh-dien',
  'nguyen-phat-loc-ham-so',
  'nguyen-phat-loc-tong-hop',
  'thien-luong-nghiem-ly',
  'trung-chau-wang-tingzhi',
  'viet-viem-tu-ao-bi',
  'nguyen-manh-bao-bo-tuc-le-quy-don',
  'dang-son-khoa-hoc',
  'chieu-dau-so-tu-vi-1932',
  'buu-dinh-ung-dung-and-chiet-trung',
];

const VALID_TEXTUAL_STATUSES = new Set([
  'WORKING_TEXT_READ_IN_V1_PACKET',
  'BIBLIOGRAPHIC_LEAD_ONLY',
  'PARTIAL_EXCERPTS_ONLY',
  'NOT_READ_IN_REPO',
]);

const VALID_EVIDENCE_BASES = new Set([
  'VERIFIED_REPO_WITNESS',
  'SECONDARY_DISCOVERY_REQUIRES_PRIMARY_COLLATION',
  'CATALOG_METADATA_ONLY',
]);

const VALID_ACCESS_RESTRICTIONS = new Set([
  'catalog_metadata_only',
  'user_upload_unverified_rights',
  'google_books_snippet_only',
  'inlibrary_lending_restricted',
  'limited_search_only_ic',
]);

const BASELINE_PAIRS = [
  ['sourcesJsonPath', 'sourcesJsonLfSha256'],
  ['schoolsJsonPath', 'schoolsJsonLfSha256'],
  ['schoolVariantsPath', 'schoolVariantsLfSha256'],
  ['rightsMatrixPath', 'rightsMatrixLfSha256'],
  ['schoolProfilePath', 'schoolProfileLfSha256'],
];

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const MAX_FIELD_CHARS = 2000;

export function lf(text) {
  return String(text).replace(/\r\n/g, '\n');
}

export function sha256Hex(text) {
  return createHash('sha256').update(Buffer.from(lf(text), 'utf8')).digest('hex');
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function collectStrings(value, pathPrefix, out = []) {
  if (typeof value === 'string') {
    out.push({ path: pathPrefix, value });
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${pathPrefix}[${index}]`, out));
    return out;
  }
  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      collectStrings(nested, `${pathPrefix}.${key}`, out);
    }
  }
  return out;
}

export function validateBaselineHashes(repoRoot, baseline, errors = []) {
  if (!baseline || typeof baseline !== 'object') {
    errors.push('Missing baseline hash manifest object.');
    return errors;
  }

  for (const [pathKey, hashKey] of BASELINE_PAIRS) {
    const relPath = baseline[pathKey];
    const expectedHash = baseline[hashKey];
    if (!isNonEmptyString(relPath) || !isNonEmptyString(expectedHash)) {
      errors.push(`Baseline entry missing ${pathKey} or ${hashKey}.`);
      continue;
    }
    const absPath = resolve(repoRoot, relPath);
    if (!existsSync(absPath)) {
      errors.push(`Baseline file missing on disk: ${relPath}`);
      continue;
    }
    const actualHash = sha256Hex(readFileSync(absPath, 'utf8'));
    if (actualHash !== expectedHash) {
      errors.push(
        `Baseline LF SHA-256 mismatch for ${relPath}: expected ${expectedHash}, got ${actualHash}`
      );
    }
  }
  return errors;
}

function validateCatalogRecord(record, workId, errors) {
  if (!record || typeof record !== 'object') {
    errors.push(`${workId}: catalog record must be an object.`);
    return;
  }
  for (const field of ['recordId', 'repository', 'catalogUrl', 'catalogNote', 'observedAt']) {
    if (!isNonEmptyString(record[field])) {
      errors.push(`${workId}: catalog record missing ${field}.`);
    }
  }
  if (isNonEmptyString(record.catalogUrl) && !record.catalogUrl.startsWith('https://')) {
    errors.push(`${workId}: catalogUrl must use https:// (${record.catalogUrl}).`);
  }
  if (
    !record.identifiers ||
    typeof record.identifiers !== 'object' ||
    Object.keys(record.identifiers).length === 0
  ) {
    errors.push(`${workId}/${record.recordId}: identifiers must be a non-empty object.`);
  }
  if (!VALID_ACCESS_RESTRICTIONS.has(record.accessRestriction)) {
    errors.push(
      `${workId}/${record.recordId}: invalid accessRestriction '${record.accessRestriction}'.`
    );
  }
  if ('uploader' in record || 'uploaderEmail' in record) {
    errors.push(`${workId}/${record.recordId}: personal uploader fields are forbidden.`);
  }
  if (isNonEmptyString(record.observedAt) && !/^\d{4}-\d{2}-\d{2}$/.test(record.observedAt)) {
    errors.push(`${workId}/${record.recordId}: observedAt must be YYYY-MM-DD.`);
  }
}

export function validateWork(work, knownSourceIds, seenWorkIds, errors = []) {
  if (!work || typeof work !== 'object') {
    errors.push('Work entry must be an object.');
    return errors;
  }
  const workId = work.workId;
  if (!isNonEmptyString(workId)) {
    errors.push('Work entry missing workId.');
    return errors;
  }
  if (seenWorkIds.has(workId)) {
    errors.push(`Duplicate workId: ${workId}`);
  }
  seenWorkIds.add(workId);

  for (const field of [
    'title',
    'author',
    'role',
    'schoolId',
    'schoolTradition',
    'bibliographicStatus',
  ]) {
    if (!isNonEmptyString(work[field])) {
      errors.push(`${workId}: missing non-empty '${field}'.`);
    }
  }

  if (work.sourceAuthentication !== 'UNRESOLVED') {
    errors.push(`${workId}: sourceAuthentication must stay 'UNRESOLVED'.`);
  }
  if (work.rights !== 'UNRESOLVED') {
    errors.push(`${workId}: rights must stay 'UNRESOLVED'.`);
  }
  if (!VALID_TEXTUAL_STATUSES.has(work.textualEvidenceStatus)) {
    errors.push(`${workId}: invalid textualEvidenceStatus '${work.textualEvidenceStatus}'.`);
  }

  if (work.existingSourceId !== null) {
    if (!isNonEmptyString(work.existingSourceId) || !knownSourceIds.has(work.existingSourceId)) {
      errors.push(
        `${workId}: existingSourceId '${work.existingSourceId}' not found in docs/knowledge/sources.json.`
      );
    }
  }

  if (typeof work.catalogRecordVerified !== 'boolean') {
    errors.push(`${workId}: catalogRecordVerified must be boolean.`);
  } else if (!Array.isArray(work.catalogRecords)) {
    errors.push(`${workId}: catalogRecords must be an array.`);
  } else if (work.catalogRecordVerified && work.catalogRecords.length === 0) {
    errors.push(`${workId}: catalogRecordVerified=true requires at least one catalog record.`);
  } else if (!work.catalogRecordVerified && work.catalogRecords.length > 0) {
    errors.push(`${workId}: catalogRecordVerified=false cannot hold verified catalogRecords.`);
  }

  if (Array.isArray(work.catalogRecords)) {
    for (const record of work.catalogRecords) {
      validateCatalogRecord(record, workId, errors);
    }
  }

  if (!Array.isArray(work.editionDiscrepancies) || work.editionDiscrepancies.length === 0) {
    errors.push(`${workId}: editionDiscrepancies must be a non-empty array.`);
  }
  if (!Array.isArray(work.schoolAndTechnicalVariants)) {
    errors.push(`${workId}: schoolAndTechnicalVariants must be an array.`);
  } else {
    for (const variant of work.schoolAndTechnicalVariants) {
      if (!isNonEmptyString(variant?.topic) || !isNonEmptyString(variant?.summary)) {
        errors.push(`${workId}: variant entry requires topic and summary.`);
      }
      if (!VALID_EVIDENCE_BASES.has(variant?.evidenceBasis)) {
        errors.push(`${workId}: invalid variant evidenceBasis '${variant?.evidenceBasis}'.`);
      }
    }
  }

  const cr = work.copyrightAndRedistribution;
  if (!cr || typeof cr !== 'object') {
    errors.push(`${workId}: missing copyrightAndRedistribution object.`);
  } else {
    for (const field of [
      'authorRightsStatus',
      'editionLayerRisks',
      'onlineScanCaveat',
      'permittedRepoUse',
    ]) {
      if (!isNonEmptyString(cr[field])) {
        errors.push(`${workId}: copyrightAndRedistribution missing '${field}'.`);
      }
    }
  }

  return errors;
}

function validateDomainInvariants(worksById, errors) {
  for (const id of REQUIRED_WORK_IDS) {
    if (!worksById.has(id)) {
      errors.push(`Missing required workId '${id}'.`);
    }
  }

  const tinhDien = worksById.get('vu-tai-luc-tinh-dien');
  if (tinhDien) {
    if (!tinhDien.author?.includes('Vũ Tài Lục')) {
      errors.push('vu-tai-luc-tinh-dien must attribute authorship/compilation to Vũ Tài Lục.');
    }
    const hasSfplOclc = tinhDien.catalogRecords?.some(
      (r) => r.identifiers?.oclc === '881383270'
    );
    if (!hasSfplOclc) {
      errors.push('vu-tai-luc-tinh-dien must cite SFPL MARC OCLC 881383270.');
    }
  }

  const thienLuong = worksById.get('thien-luong-nghiem-ly');
  if (thienLuong) {
    const joined = JSON.stringify(thienLuong);
    if (!joined.includes('1974') || !joined.includes('cb31541646d')) {
      errors.push(
        'thien-luong-nghiem-ly must distinguish 1974 Nghiệm Lý, posthumous Toàn Thư, and BnF cb31541646d.'
      );
    }
  }

  const tanBien = worksById.get('thai-thu-lang-tan-bien');
  if (tanBien) {
    const has1981 = tanBien.catalogRecords?.some((r) => r.identifiers?.oclc === '41683818');
    const has2012 = tanBien.catalogRecords?.some((r) => r.identifiers?.emicId === '605898');
    if (!has1981 || !has2012) {
      errors.push('thai-thu-lang-tan-bien must record both OCLC 41683818 and EMIC 605898.');
    }
  }

  const trungChau = worksById.get('trung-chau-wang-tingzhi');
  if (trungChau) {
    const hasVol1 = trungChau.catalogRecords?.some((r) => r.identifiers?.oclc === '25352777');
    const hasAnXing = trungChau.catalogRecords?.some(
      (r) => r.identifiers?.isbn13 === '9787309096651'
    );
    if (!hasVol1 || !hasAnXing) {
      errors.push(
        'trung-chau-wang-tingzhi must include Harvard OCLC 25352777 and ISBN 9787309096651.'
      );
    }
  }

  const buuDinh = worksById.get('buu-dinh-ung-dung-and-chiet-trung');
  if (buuDinh && buuDinh.catalogRecordVerified !== false) {
    errors.push('buu-dinh-ung-dung-and-chiet-trung must remain catalogRecordVerified=false.');
  }
}

export function validatePacketData({ packet, knownSourceIds, repoRoot = REPO_ROOT, readmeText }) {
  const errors = [];

  if (!isNonEmptyString(readmeText)) {
    errors.push('README.md must exist and be non-empty.');
  } else {
    if (!readmeText.includes('UNRESOLVED')) {
      errors.push('README.md must state UNRESOLVED authentication/rights status.');
    }
    if (EMAIL_PATTERN.test(readmeText)) {
      errors.push('README.md must not contain email PII.');
    }
  }

  if (!packet || typeof packet !== 'object') {
    errors.push('sources.json must parse to an object.');
    return { ok: false, errors, summary: null };
  }

  if (packet.schema !== EXPECTED_SCHEMA) {
    errors.push(`Invalid schema: expected '${EXPECTED_SCHEMA}', got '${packet.schema}'.`);
  }
  if (packet.packetScope !== 'BIBLIOGRAPHIC_AND_SCHOOL_PROVENANCE_RESEARCH_ONLY') {
    errors.push(`Invalid packetScope '${packet.packetScope}'.`);
  }

  const gov = packet.governance;
  if (!gov || typeof gov !== 'object') {
    errors.push('Missing governance block.');
  } else {
    if (gov.sourceAuthentication !== 'UNRESOLVED') {
      errors.push('governance.sourceAuthentication must be UNRESOLVED.');
    }
    if (gov.rights !== 'UNRESOLVED') {
      errors.push('governance.rights must be UNRESOLVED.');
    }
    if (gov.eligibility !== 'RESEARCH_PROVENANCE_ONLY_NOT_RELEASE_AUTHORIZED') {
      errors.push(
        "governance.eligibility must be 'RESEARCH_PROVENANCE_ONLY_NOT_RELEASE_AUTHORIZED'."
      );
    }
    if (gov.noFullTextRedistribution !== true) {
      errors.push('governance.noFullTextRedistribution must be true.');
    }
  }

  validateBaselineHashes(repoRoot, packet.baseline, errors);

  if (!Array.isArray(packet.works) || packet.works.length === 0) {
    errors.push('works must be a non-empty array.');
  } else {
    const seenWorkIds = new Set();
    const worksById = new Map();
    for (const work of packet.works) {
      validateWork(work, knownSourceIds, seenWorkIds, errors);
      if (isNonEmptyString(work?.workId)) {
        worksById.set(work.workId, work);
      }
    }
    validateDomainInvariants(worksById, errors);
  }

  for (const { path, value } of collectStrings(packet, 'packet')) {
    if (EMAIL_PATTERN.test(value)) {
      errors.push(`Email PII pattern disallowed at ${path}.`);
    }
    if (value.length > MAX_FIELD_CHARS) {
      errors.push(`Field exceeds ${MAX_FIELD_CHARS} chars (copyright text guard) at ${path}.`);
    }
  }

  const works = Array.isArray(packet.works) ? packet.works : [];
  const summary = {
    schema: packet.schema,
    workCount: works.length,
    catalogVerifiedCount: works.filter((w) => w.catalogRecordVerified === true).length,
    unverifiedCount: works.filter((w) => w.catalogRecordVerified === false).length,
    catalogRecordCount: works.reduce(
      (sum, w) => sum + (Array.isArray(w.catalogRecords) ? w.catalogRecords.length : 0),
      0
    ),
    existingSourceLinkedCount: works.filter((w) => isNonEmptyString(w.existingSourceId)).length,
  };

  return { ok: errors.length === 0, errors, summary };
}

export function extractKnownSourceIds(registry) {
  return new Set(
    (registry?.sources || []).map((entry) => entry?.sourceId).filter(isNonEmptyString)
  );
}

export function validatePacket({ repoRoot = REPO_ROOT, packetDir = DEFAULT_PACKET_DIR } = {}) {
  const absPacketDir = resolve(repoRoot, packetDir);
  const sourcesPath = resolve(absPacketDir, 'sources.json');
  const readmePath = resolve(absPacketDir, 'README.md');
  const registryPath = resolve(repoRoot, 'docs/knowledge/sources.json');

  const packet = JSON.parse(readFileSync(sourcesPath, 'utf8'));
  const readmeText = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : '';
  const registry = JSON.parse(readFileSync(registryPath, 'utf8'));
  const knownSourceIds = extractKnownSourceIds(registry);

  return validatePacketData({ packet, knownSourceIds, repoRoot, readmeText });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = validatePacket();
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) {
    process.exitCode = 1;
  }
}
