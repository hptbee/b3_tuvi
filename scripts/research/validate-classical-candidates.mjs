#!/usr/bin/env node
// Research-only structural, catalog-ID, hash-integrity, and B3 policy validator.
// Verifies candidate schema, local UTF-8 LF file/span SHA-256 hashes, live B3 star/palace IDs,
// zero forbidden evaluative numeric keys, and mandatory UNRESOLVED/WITHHELD governance flags.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { getStarById } from '../../backend/src/engine/starCatalog.js';
import { getPalaceById } from '../../backend/src/engine/palaceCatalog.js';

export const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const DEFAULT_CANDIDATE_PATH = 'docs/engineering/classical-source-research/evidence-candidates-and-handoffs-v1/structured-candidates.json';
export const COMBINATION_RESEARCH_PATH = 'docs/knowledge/combination-research.json';

export const EXPECTED_SCHEMA = 'b3.classical-source-candidates/1';
export const EXPECTED_PACKAGE_ID = 'evidence-candidates-and-handoffs-v1';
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
const DENIED_APPROVAL_FLAGS = new Set([
  'expertVerified',
  'bookVerified',
  'authenticated',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource'
]);
const ALLOWED_WITNESS_FAMILIES = new Set([
  'MING_PRINT',
  'QING_QUANSHU',
  'RESEARCH_LOCATOR_RECORD'
]);
const EXPECTED_GOVERNANCE = Object.freeze({
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  editorialRelease: 'WITHHELD',
  sourceFidelity: 'NOT_REVIEWED',
  traditionalValidation: 'NONE'
});
const QUARANTINED_SOURCE_RE = /(?:^|\/)(?:lib\/nihai|docs\/tianji-ziwei|lib\/classics\/data)(?:\/|$)/i;

export const normalizeLf = (text) => text.replace(/\r\n/g, '\n');
export const sha256Hex = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isConditionField = (value) => isNonEmptyString(value) || (
  isPlainObject(value) &&
  Object.keys(value).length > 0 &&
  Object.values(value).every((v) => typeof v === 'string')
);

function scanTreeForForbiddenFields(value, pointer, problems) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanTreeForForbiddenFields(item, `${pointer}[${idx}]`, problems));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPtr = pointer ? `${pointer}.${key}` : key;
    if (FORBIDDEN_KEY_SET.has(key.toLowerCase())) {
      problems.push(`Forbidden evaluative numeric key "${key}" at ${childPtr}`);
    }
    if (DENIED_APPROVAL_FLAGS.has(key) && child === true) {
      problems.push(`Research record cannot set ${key}=true at ${childPtr}`);
    }
    if (key === 'releasePermission' && child !== 'withheld') {
      problems.push(`releasePermission must remain "withheld" at ${childPtr}`);
    }
    scanTreeForForbiddenFields(child, childPtr, problems);
  }
}

function isSafeRepoRelativePath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\')) return false;
  if (/^[a-zA-Z]:/.test(relPath)) return false;
  if (relPath.includes('\\')) return false;
  const parts = relPath.split('/');
  if (parts.some((seg) => !seg || seg === '.' || seg === '..')) return false;
  return true;
}

function validateGovernanceFlags(record, label, problems) {
  for (const [field, expected] of Object.entries(EXPECTED_GOVERNANCE)) {
    if (record[field] !== expected) {
      problems.push(`${label}: ${field} must be "${expected}", got ${JSON.stringify(record[field])}`);
    }
  }
}

function validateCatalogIds(record, label, problems, validCombos) {
  if (!Array.isArray(record.starIds)) {
    problems.push(`${label}: starIds must be an array`);
  } else {
    if (new Set(record.starIds).size !== record.starIds.length) {
      problems.push(`${label}: starIds contains duplicates`);
    }
    for (const starId of record.starIds) {
      if (!isNonEmptyString(starId) || !getStarById(starId)) {
        problems.push(`${label}: unknown B3 starId "${starId}"`);
      }
    }
  }
  if (!Array.isArray(record.palaceIds)) {
    problems.push(`${label}: palaceIds must be an array`);
  } else {
    if (new Set(record.palaceIds).size !== record.palaceIds.length) {
      problems.push(`${label}: palaceIds contains duplicates`);
    }
    for (const palaceId of record.palaceIds) {
      if (!isNonEmptyString(palaceId) || !getPalaceById(palaceId)) {
        problems.push(`${label}: unknown B3 palaceId "${palaceId}"`);
      }
    }
  }
  if (record.combinationId !== undefined && record.combinationId !== null) {
    if (!validCombos.has(record.combinationId)) {
      problems.push(`${label}: unknown combinationId "${record.combinationId}"`);
    }
  }
}

function validateAnchor(anchor, label, readText, fileCache, problems) {
  let ok = true;
  const fail = (msg) => { ok = false; problems.push(msg); };
  if (!isPlainObject(anchor)) {
    fail(`${label}: anchor must be an object`);
    return false;
  }
  if (!isSafeRepoRelativePath(anchor.file)) {
    fail(`${label}: unsafe or invalid anchor file path "${anchor.file}"`);
    return false;
  }
  if (QUARANTINED_SOURCE_RE.test(anchor.file)) {
    fail(`${label}: quarantined external prose path forbidden as witnessAnchor "${anchor.file}"`);
    return false;
  }
  if (!Number.isInteger(anchor.startLine) || !Number.isInteger(anchor.endLine) || anchor.startLine < 1 || anchor.endLine < anchor.startLine) {
    fail(`${label}: invalid line range [${anchor.startLine}..${anchor.endLine}] in ${anchor.file}`);
    return false;
  }
  if (anchor.hashMethod !== 'UTF8_LF_JOINED_LINES_NO_TRAILING_LF') {
    fail(`${label}: unsupported hashMethod "${anchor.hashMethod}"`);
  }
  if (!ALLOWED_WITNESS_FAMILIES.has(anchor.witnessFamily)) {
    fail(`${label}: invalid witnessFamily "${anchor.witnessFamily}"`);
  }
  if (!isNonEmptyString(anchor.schoolAttribution)) {
    fail(`${label}: missing anchor schoolAttribution`);
  }
  if (!isNonEmptyString(anchor.verbatimExcerpt)) {
    fail(`${label}: missing anchor verbatimExcerpt`);
  }
  if (!/^[a-f0-9]{64}$/.test(anchor.fileLfSha256 ?? '') || !/^[a-f0-9]{64}$/.test(anchor.spanLfSha256 ?? '')) {
    fail(`${label}: invalid SHA-256 hex digest format`);
  }
  let cached = fileCache.get(anchor.file);
  if (!cached) {
    let raw;
    try {
      raw = readText(anchor.file);
    } catch (error) {
      fail(`${label}: unreadable local witness file "${anchor.file}" (${error.message})`);
      return false;
    }
    const lf = normalizeLf(raw);
    cached = {
      fileLfSha256: sha256Hex(lf),
      lines: lf.split('\n')
    };
    fileCache.set(anchor.file, cached);
  }
  if (cached.fileLfSha256 !== anchor.fileLfSha256) {
    fail(`${label}: fileLfSha256 mismatch for "${anchor.file}" (expected ${anchor.fileLfSha256}, computed ${cached.fileLfSha256})`);
  }
  if (anchor.endLine > cached.lines.length) {
    fail(`${label}: endLine ${anchor.endLine} exceeds file length ${cached.lines.length} in "${anchor.file}"`);
    return false;
  }
  const actualSpan = cached.lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
  const actualSpanSha = sha256Hex(actualSpan);
  if (actualSpanSha !== anchor.spanLfSha256) {
    fail(`${label}: spanLfSha256 mismatch for "${anchor.file}:${anchor.startLine}-${anchor.endLine}" (expected ${anchor.spanLfSha256}, computed ${actualSpanSha})`);
  }
  if (actualSpan !== anchor.verbatimExcerpt) {
    fail(`${label}: verbatimExcerpt mismatch for "${anchor.file}:${anchor.startLine}-${anchor.endLine}"`);
  }
  return ok;
}

export function validateClassicalCandidates({
  root = DEFAULT_ROOT,
  candidatePath = DEFAULT_CANDIDATE_PATH,
  readText = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8'),
  data = null
} = {}) {
  const problems = [];
  let parsed = data;
  if (parsed === null) {
    try {
      parsed = JSON.parse(readText(candidatePath));
    } catch (error) {
      return {
        valid: false,
        problems: [`Invalid or unreadable candidate JSON "${candidatePath}": ${error.message}`],
        summary: null
      };
    }
  }
  if (!isPlainObject(parsed)) {
    return { valid: false, problems: ['Top-level candidate artifact must be a JSON object'], summary: null };
  }

  if (parsed.schema !== EXPECTED_SCHEMA) {
    problems.push(`Unexpected schema "${parsed.schema}" (expected "${EXPECTED_SCHEMA}")`);
  }
  if (parsed.packageId !== EXPECTED_PACKAGE_ID) {
    problems.push(`Unexpected packageId "${parsed.packageId}" (expected "${EXPECTED_PACKAGE_ID}")`);
  }
  if (!isPlainObject(parsed.policyCompliance)) {
    problems.push('Missing policyCompliance object');
  } else {
    validateGovernanceFlags(parsed.policyCompliance, 'policyCompliance', problems);
  }

  scanTreeForForbiddenFields(parsed, '', problems);

  let validCombos = new Set();
  try {
    const comboDoc = JSON.parse(readText(COMBINATION_RESEARCH_PATH));
    if (Array.isArray(comboDoc?.entries)) {
      validCombos = new Set(comboDoc.entries.map((entry) => entry.combinationId));
    } else {
      problems.push(`Missing entries array in ${COMBINATION_RESEARCH_PATH}`);
    }
  } catch (error) {
    problems.push(`Unreadable ${COMBINATION_RESEARCH_PATH}: ${error.message}`);
  }

  const groupKeys = [
    'priority1UnencodedFormations',
    'priority1W1MissingFormations',
    'priority2ChinhTinhAudits',
    'priority3SupportingCandidates'
  ];
  const seenIds = new Set();
  const fileCache = new Map();
  let totalVerifiedLocalAnchors = 0;

  for (const groupKey of groupKeys) {
    const arr = parsed[groupKey];
    if (!Array.isArray(arr)) {
      problems.push(`Missing or non-array candidate group "${groupKey}"`);
      continue;
    }
    for (let i = 0; i < arr.length; i += 1) {
      const candidate = arr[i];
      const label = `${groupKey}[${i}]`;
      if (!isPlainObject(candidate)) {
        problems.push(`${label}: candidate must be an object`);
        continue;
      }
      if (!isNonEmptyString(candidate.candidateId)) {
        problems.push(`${label}: missing candidateId`);
      } else {
        if (seenIds.has(candidate.candidateId)) {
          problems.push(`Duplicate candidateId "${candidate.candidateId}"`);
        }
        seenIds.add(candidate.candidateId);
      }
      const idLabel = isNonEmptyString(candidate.candidateId) ? candidate.candidateId : label;

      validateGovernanceFlags(candidate, idLabel, problems);
      validateCatalogIds(candidate, idLabel, problems, validCombos);

      for (const reqField of ['schoolAttribution', 'polarityClassification']) {
        if (!isNonEmptyString(candidate[reqField])) {
          problems.push(`${idLabel}: missing required non-empty string "${reqField}"`);
        }
      }
      for (const condField of ['requiredConditions', 'exclusions']) {
        if (!isConditionField(candidate[condField])) {
          problems.push(`${idLabel}: missing required condition field "${condField}"`);
        }
      }
      if (typeof candidate.hedgingRequired !== 'boolean') {
        problems.push(`${idLabel}: hedgingRequired must be boolean`);
      }
      for (const objField of ['starPalaceFormationScope', 'b3ExistingComparison']) {
        if (!isPlainObject(candidate[objField])) {
          problems.push(`${idLabel}: missing required object "${objField}"`);
        }
      }

      if (groupKey === 'priority2ChinhTinhAudits') {
        const star = getStarById(candidate.starId);
        const palace = getPalaceById(candidate.palaceId);
        if (!star || star.category !== 'chinh_tinh') {
          problems.push(`${idLabel}: invalid chinh_tinh starId "${candidate.starId}"`);
        }
        if (!palace || palace.kind !== 'function') {
          problems.push(`${idLabel}: invalid function palaceId "${candidate.palaceId}"`);
        }
        if (candidate.cell !== `${candidate.palaceId}:${candidate.starId}`) {
          problems.push(`${idLabel}: cell "${candidate.cell}" does not match palaceId:starId`);
        }
      }

      if (!Array.isArray(candidate.witnessAnchors) || candidate.witnessAnchors.length === 0) {
        problems.push(`${idLabel}: witnessAnchors must be a non-empty array`);
      } else {
        let hasW1LocalAnchor = false;
        for (let j = 0; j < candidate.witnessAnchors.length; j += 1) {
          const anchor = candidate.witnessAnchors[j];
          const ok = validateAnchor(anchor, `${idLabel}.witnessAnchors[${j}]`, readText, fileCache, problems);
          if (ok) totalVerifiedLocalAnchors += 1;
          if (
            anchor?.witnessFamily === 'MING_PRINT' &&
            typeof anchor?.file === 'string' &&
            anchor.file.startsWith('docs/knowledge/research/knowledge-wave-2/w1-transcriptions/')
          ) {
            hasW1LocalAnchor = true;
          }
        }
        if (groupKey === 'priority1W1MissingFormations' && !hasW1LocalAnchor) {
          problems.push(`${idLabel}: Priority-1 W1-missing formation must have at least one committed W1 local anchor`);
        }
      }
    }
  }

  if (!isPlainObject(parsed.counts)) {
    problems.push('Missing counts summary object');
  } else {
    const expectedCounts = {
      priority1UnencodedFormations: Array.isArray(parsed.priority1UnencodedFormations) ? parsed.priority1UnencodedFormations.length : -1,
      priority1W1MissingFormations: Array.isArray(parsed.priority1W1MissingFormations) ? parsed.priority1W1MissingFormations.length : -1,
      priority2ChinhTinhAudits: Array.isArray(parsed.priority2ChinhTinhAudits) ? parsed.priority2ChinhTinhAudits.length : -1,
      priority3SupportingCandidates: Array.isArray(parsed.priority3SupportingCandidates) ? parsed.priority3SupportingCandidates.length : -1,
      totalCandidates: seenIds.size,
      totalVerifiedLocalAnchors
    };
    for (const [k, expectedVal] of Object.entries(expectedCounts)) {
      if (parsed.counts[k] !== expectedVal) {
        problems.push(`counts.${k} mismatch: declared ${parsed.counts[k]}, actual ${expectedVal}`);
      }
    }
  }

  const summary = {
    schema: parsed.schema,
    packageId: parsed.packageId,
    priority1UnencodedFormations: parsed.priority1UnencodedFormations?.length ?? 0,
    priority1W1MissingFormations: parsed.priority1W1MissingFormations?.length ?? 0,
    priority2ChinhTinhAudits: parsed.priority2ChinhTinhAudits?.length ?? 0,
    priority3SupportingCandidates: parsed.priority3SupportingCandidates?.length ?? 0,
    totalCandidates: seenIds.size,
    totalVerifiedLocalAnchors,
    distinctVerifiedLocalFiles: fileCache.size,
    policyCompliance: EXPECTED_GOVERNANCE
  };

  return {
    valid: problems.length === 0,
    problems,
    summary
  };
}

export function assertValidClassicalCandidates(options = {}) {
  const result = validateClassicalCandidates(options);
  if (!result.valid) {
    throw new Error(`Classical candidate validation failed (${result.problems.length} problem(s)):\n${result.problems.join('\n')}`);
  }
  return result;
}

function main() {
  const result = validateClassicalCandidates();
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main();
}
