#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { castLocalChart, LOCAL_PROFILE } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {
  prepareV3Chart,
  evaluateV3Condition,
  classifyApplicability,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const PKG_DIR = __dirname;
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_REL = 'docs/engineering/release-preparation/phase5d1-ws4-j1-contracts';

const LOCAL_PATH_RE = new RegExp(
  `(?:(?:^|[^A-Za-z0-9+.-])[A-Za-z]:[\\\\/]|${'file:'}///|/(?:Users|home)/|\\\\\\\\[A-Za-z0-9._-]+\\\\[A-Za-z0-9._-]+)`,
  'u',
);
const EXPECTED_CAST_KEYS = Object.freeze(['day', 'gender', 'hour', 'month', 'year']);

const REQUIRED_GOVERNANCE_LOCKS = Object.freeze({
  contractId: 'MDC-CT13-06-J1/1',
  proposalState: 'PROPOSED_NOT_ADOPTED',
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
  expertVerified: false,
  winner: null,
  netting: false,
  scoring: 'NONE',
});

const REQUIRED_README_LOCKS = Object.freeze([
  'contractId: "MDC-CT13-06-J1/1"',
  'proposalState: "PROPOSED_NOT_ADOPTED"',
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

const KEY_STARS = new Set([
  'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'hoa_ky', 'thien_hinh',
  'dia_khong', 'dia_kiep', 'thien_dieu', 'thien_co', 'thien_dong',
  'liem_trinh', 'tham_lang', 'thien_luong', 'that_sat', 'vu_khuc',
]);

// Non-circular independently locked witness expectations across all 15 ENGINE_CAST witnesses.
const CANONICAL_WITNESS_CONTRACTS = Object.freeze({
  'TS-DT-W1-VAR-A-THIEN-HINH': Object.freeze({
    cell: 'that_sat:dien_trach',
    cast: Object.freeze({ year: 1970, month: 9, day: 16, hour: 16, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_A_THIEN_HINH_NO_EXCLUSION: 'APPLIES',
      ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION: 'APPLIES',
      ALT_B_KINH_DUONG_NO_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_B_KINH_DUONG_WITH_J2_772_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
  'TS-DT-W2-VAR-B-KINH-DUONG': Object.freeze({
    cell: 'that_sat:dien_trach',
    cast: Object.freeze({ year: 1971, month: 7, day: 22, hour: 12, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_A_THIEN_HINH_NO_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_B_KINH_DUONG_NO_EXCLUSION: 'APPLIES',
      ALT_B_KINH_DUONG_WITH_J2_772_EXCLUSION: 'APPLIES',
    }),
  }),
  'TS-DT-W3-CONFLICT-J2-772-SUU': Object.freeze({
    cell: 'that_sat:dien_trach',
    cast: Object.freeze({ year: 1970, month: 7, day: 1, hour: 16, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_A_THIEN_HINH_NO_EXCLUSION: 'APPLIES',
      ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION: 'EXCLUDED',
      ALT_B_KINH_DUONG_NO_EXCLUSION: 'APPLIES',
      ALT_B_KINH_DUONG_WITH_J2_772_EXCLUSION: 'EXCLUDED',
    }),
  }),
  'TS-DT-W4-NEG-SOLO-NGO': Object.freeze({
    cell: 'that_sat:dien_trach',
    cast: Object.freeze({ year: 1970, month: 1, day: 25, hour: 20, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'DOES_NOT_APPLY',
      ALT_A_THIEN_HINH_NO_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_A_THIEN_HINH_WITH_J2_772_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_B_KINH_DUONG_NO_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_B_KINH_DUONG_WITH_J2_772_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
  'TL-TA-W1-OR-ONLY-KINH-KY': Object.freeze({
    cell: 'tham_lang:tat_ach',
    cast: Object.freeze({ year: 1971, month: 3, day: 19, hour: 0, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_OR_TPTC_ANSHA_HOA_KY: 'APPLIES',
      ALT_AND_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_KHONG_KIEP_OR_HINH: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_AM_SAT_UNRESOLVED: 'DOES_NOT_APPLY',
    }),
  }),
  'TL-TA-W2-NEW-AND-TPTC-WITH-KY': Object.freeze({
    cell: 'tham_lang:tat_ach',
    cast: Object.freeze({ year: 1971, month: 3, day: 7, hour: 12, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_OR_TPTC_ANSHA_HOA_KY: 'APPLIES',
      ALT_AND_TPTC_ANSHA_HOA_KY: 'APPLIES',
      ALT_AND_TPTC_ANSHA_KHONG_KIEP_OR_HINH: 'APPLIES',
      ALT_AND_TPTC_ANSHA_AM_SAT_UNRESOLVED: 'UNRESOLVED',
    }),
  }),
  'TL-TA-W3-NEW-AND-TPTC-NO-KY': Object.freeze({
    cell: 'tham_lang:tat_ach',
    cast: Object.freeze({ year: 1970, month: 1, day: 1, hour: 12, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_OR_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_KHONG_KIEP_OR_HINH: 'APPLIES',
      ALT_AND_TPTC_ANSHA_AM_SAT_UNRESOLVED: 'UNRESOLVED',
    }),
  }),
  'TL-TA-W4-NEG-SOLO-NO-YANG-TUO': Object.freeze({
    cell: 'tham_lang:tat_ach',
    cast: Object.freeze({ year: 1970, month: 3, day: 10, hour: 12, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'DOES_NOT_APPLY',
      ALT_OR_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_KHONG_KIEP_OR_HINH: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_AM_SAT_UNRESOLVED: 'DOES_NOT_APPLY',
    }),
  }),
  'TL-TA-W5-NEG-ABSENT': Object.freeze({
    cell: 'tham_lang:tat_ach',
    cast: Object.freeze({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'DOES_NOT_APPLY',
      ALT_OR_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_HOA_KY: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_KHONG_KIEP_OR_HINH: 'DOES_NOT_APPLY',
      ALT_AND_TPTC_ANSHA_AM_SAT_UNRESOLVED: 'DOES_NOT_APPLY',
    }),
  }),
  'TLU-TA-W1-SOLO-CLEAN': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1970, month: 1, day: 4, hour: 16, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'APPLIES',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'APPLIES',
    }),
  }),
  'TLU-TA-W2-SOLO-HOA-HINH': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1982, month: 7, day: 4, hour: 0, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'APPLIES',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
  'TLU-TA-W3-EXCLUDED-J2-666': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1970, month: 1, day: 10, hour: 20, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'EXCLUDED',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'EXCLUDED',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'EXCLUDED',
    }),
  }),
  'TLU-TA-W4-NEW-EXCLUDED-J2-669': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1970, month: 8, day: 16, hour: 14, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'EXCLUDED',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'EXCLUDED',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
  'TLU-TA-W5-CANH-DA-LA-TRIET': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1970, month: 2, day: 16, hour: 4, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'UNRESOLVED',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'APPLIES',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
  'TLU-TA-W6-NEG-ABSENT': Object.freeze({
    cell: 'thien_luong:tat_ach',
    cast: Object.freeze({ year: 1974, month: 1, day: 1, hour: 4, gender: 1 }),
    expected: Object.freeze({
      baselineInert: 'DOES_NOT_APPLY',
      ALT_UNCONDITIONAL_WITH_J2_666_669_EXCLUSION: 'DOES_NOT_APPLY',
      ALT_CLEAN_NO_FOUR_SAT_OR_HINH_WITH_J2_666_669_EXCLUSION: 'DOES_NOT_APPLY',
    }),
  }),
});

const lf = (s) => String(s).replaceAll('\r\n', '\n');
export const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
export const canonicalJson = (v) =>
  Array.isArray(v)
    ? `[${v.map(canonicalJson).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(v[k])}`).join(',')}}`
      : JSON.stringify(v);
export const canonicalSha256 = (v) => sha256Lf(canonicalJson(v));

function resolveContainedFile(baseDir, relPath, label) {
  if (typeof relPath !== 'string' || relPath.length === 0 || relPath.includes('\0') || relPath.includes('\\')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
  if (path.isAbsolute(relPath)) throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  const segments = relPath.split('/');
  if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    throw new Error(`PATH_TRAVERSAL_FORBIDDEN:${label}`);
  }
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
  for (const [key, expected] of Object.entries(REQUIRED_GOVERNANCE_LOCKS)) {
    if (doc?.[key] !== expected) {
      throw new Error(`GOVERNANCE_LOCK_BROKEN:${label}:${key}:${String(doc?.[key])}`);
    }
  }
}

function assertValidCast(cast, label) {
  if (!cast || typeof cast !== 'object' || Array.isArray(cast)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:NOT_OBJECT`);
  }
  if (JSON.stringify(Object.keys(cast).sort()) !== JSON.stringify(EXPECTED_CAST_KEYS)) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:BAD_KEYS`);
  }
  const { year, month, day, hour, gender } = cast;
  for (const [k, v] of Object.entries(cast)) {
    if (!Number.isInteger(v)) throw new Error(`INVALID_WITNESS_CAST:${label}:NON_INT_${k}`);
  }
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:RANGE`);
  }
  if (gender !== 1 && gender !== -1) throw new Error(`INVALID_WITNESS_CAST:${label}:GENDER`);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (probe.getUTCFullYear() !== year || probe.getUTCMonth() !== month - 1 || probe.getUTCDate() !== day) {
    throw new Error(`INVALID_WITNESS_CAST:${label}:ROLLOVER`);
  }
  const res = castLocalChart({ name: '', ...cast });
  if (res?.normalizedChart?.ok !== true) throw new Error(`INVALID_WITNESS_CAST:${label}:CHART_NOT_OK`);
  return res;
}

function evalAlternative(tree, handle) {
  const cond = evaluateV3Condition(tree.condition ?? tree, handle);
  const excl = tree.exclusion ? evaluateV3Condition(tree.exclusion, handle) : null;
  if (cond.invalid || excl?.invalid) throw new Error('AST_EVAL_INVALID');
  return {
    conditionStatus: cond.status,
    exclusionStatus: excl ? excl.status : null,
    applicability: classifyApplicability(cond.status, excl ? excl.status : null, false),
  };
}

export function verifyWs4J1Contracts({ root = REPO_ROOT, pkgDir = PKG_DIR } = {}) {
  const readPkgFile = (rel) => {
    const abs = resolveContainedFile(pkgDir, rel, rel);
    return assertHygiene(abs, rel);
  };
  const readRootText = (rel) => {
    const abs = resolveContainedFile(root, rel, rel);
    return lf(fs.readFileSync(abs, 'utf8'));
  };

  const proposalText = readPkgFile('j1-contract-proposal.v1.json').text;
  const readmeText = readPkgFile('README.md').text;
  readPkgFile('verify.mjs');
  readPkgFile('verify.test.mjs');
  readPkgFile('wave2OverlayReviewAdapter.test.mjs');

  const proposal = JSON.parse(proposalText);
  if (proposal.schema !== 'b3.phase5d1-ws4-j1-contract-proposal/1') {
    throw new Error(`SCHEMA_MISMATCH:${String(proposal.schema)}`);
  }
  assertGovernanceLocks(proposal, 'proposal');

  // 1. Canonical packageSha256 & README governance lock pins
  const { packageSha256, ...body } = proposal;
  if (canonicalSha256(body) !== packageSha256) {
    throw new Error('PACKAGE_SHA256_MISMATCH');
  }
  if (!readmeText.includes(packageSha256)) {
    throw new Error('README_MISSING_PACKAGE_SHA256');
  }
  for (const lockStr of REQUIRED_README_LOCKS) {
    if (!readmeText.includes(lockStr)) {
      throw new Error(`README_MISSING_GOVERNANCE_LOCK:${lockStr}`);
    }
  }

  // 2. Pinned repo input hashes
  if (!Array.isArray(proposal.pinnedInputs) || proposal.pinnedInputs.length !== 6) {
    throw new Error('PINNED_INPUTS_COUNT_INVALID');
  }
  for (const input of proposal.pinnedInputs) {
    const actualSha = sha256Lf(readRootText(input.path));
    if (actualSha !== input.lfSha256) {
      throw new Error(`PINNED_INPUT_SHA_MISMATCH:${input.path}`);
    }
  }

  const ws3 = JSON.parse(
    readRootText('docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/ws3-major5-classical-research.v1.json'),
  );
  const ws4 = JSON.parse(
    readRootText('docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/ws4-supporting34-source-recovery.v1.json'),
  );
  const j2Lines = readRootText('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt').split('\n');

  // 3. Verify 3 J1 candidates, exact local source spans, conflict/exclusion clauses, AST alternatives & all 15 live witnesses
  if (!Array.isArray(proposal.j1Candidates) || proposal.j1Candidates.length !== 3) {
    throw new Error('J1_CANDIDATES_COUNT_INVALID');
  }
  const expectedJ1Cells = ['that_sat:dien_trach', 'tham_lang:tat_ach', 'thien_luong:tat_ach'];
  if (JSON.stringify(proposal.j1Candidates.map((c) => c.cell)) !== JSON.stringify(expectedJ1Cells)) {
    throw new Error('J1_CANDIDATES_SET_MISMATCH');
  }

  const seenWitnessIds = new Set();
  let totalWitnesses = 0;
  let newDiscriminators = 0;

  for (const cand of proposal.j1Candidates) {
    if (cand.proposalState !== 'PROPOSED_NOT_ADOPTED' || cand.currentRuleBasis !== 'derived_rule') {
      throw new Error(`J1_CANDIDATE_STATE_INVALID:${cand.cell}`);
    }
    const [starId, palaceId] = cand.cell.split(':');
    const span = cand.j1SourceSpan;

    // Source span SHA-256 verification
    if (cand.committedLocalPrimaryWitness) {
      const lines = readRootText(span.file).split('\n');
      const lineText = lines[span.line - 1] ?? '';
      if (sha256Lf(lineText) !== span.lineLfSha256) {
        throw new Error(`J1_SOURCE_LINE_SHA_MISMATCH:${cand.cell}`);
      }
      if (!lineText.includes(span.clauseVerbatim)) {
        throw new Error(`J1_SOURCE_CLAUSE_NOT_IN_LINE:${cand.cell}`);
      }
      if (sha256Lf(span.clauseVerbatim) !== span.clauseSha256) {
        throw new Error(`J1_SOURCE_CLAUSE_SHA_MISMATCH:${cand.cell}`);
      }
    } else {
      if (cand.cell !== 'thien_luong:tat_ach' || span.fullMonographCommittedLocally !== false) {
        throw new Error(`J1_MISSING_CAPTURE_MISMATCH:${cand.cell}`);
      }
      if (span.missingCaptureBlocker !== 'MISSING_LOCAL_J1_FILE_CAPTURE' || !cand.openGates.includes('MISSING_LOCAL_J1_FILE_CAPTURE')) {
        throw new Error(`J1_MISSING_CAPTURE_GATE:${cand.cell}`);
      }
      const refText = readRootText(span.locatorOnlyFile);
      if (!refText.includes(span.phrase1Verbatim) || sha256Lf(span.phrase1Verbatim) !== span.phrase1Sha256) {
        throw new Error(`J1_LOCATOR_PHRASE1_MISMATCH:${cand.cell}`);
      }
      if (!refText.includes(span.phrase2Verbatim) || sha256Lf(span.phrase2Verbatim) !== span.phrase2Sha256) {
        throw new Error(`J1_LOCATOR_PHRASE2_MISMATCH:${cand.cell}`);
      }
    }

    // Conflict/exclusion J2 lines SHA-256 verification
    for (const clause of cand.conflictAndExclusionClauses) {
      const actualLine = j2Lines[clause.line - 1] ?? '';
      if (actualLine !== clause.verbatim || sha256Lf(actualLine) !== clause.lfSha256) {
        throw new Error(`J2_CLAUSE_SHA_MISMATCH:${cand.cell}:${clause.id}`);
      }
    }

    // Live ENGINE_CAST verification across all AST alternatives & TPTC geometry
    for (const w of cand.witnesses) {
      if (seenWitnessIds.has(w.id)) throw new Error(`DUPLICATE_WITNESS_ID:${w.id}`);
      seenWitnessIds.add(w.id);
      totalWitnesses += 1;
      if (w.sourceOrigin === 'phase5d1-ws4-j1-contracts') newDiscriminators += 1;

      const contract = CANONICAL_WITNESS_CONTRACTS[w.id];
      if (!contract || contract.cell !== cand.cell || canonicalJson(w.cast) !== canonicalJson(contract.cast)) {
        throw new Error(`CANONICAL_WITNESS_CONTRACT_MISMATCH:${w.id}`);
      }

      const castRes = assertValidCast(w.cast, w.id);
      if (castRes.calendar.certainty !== 'COMPUTED' || w.calendarCertainty !== 'COMPUTED') {
        throw new Error(`WITNESS_CALENDAR_UNCERTAIN:${w.id}`);
      }
      const ch = castRes.normalizedChart;
      const p = ch.palaces.find((x) => x.functionId === palaceId);
      const bid = Number(p.branchId);
      const majors = p.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
      const allStars = p.stars.map((s) => s.starId).sort();
      const tptcBids = new Set([bid, ((bid - 1 + 4) % 12) + 1, ((bid - 1 + 6) % 12) + 1, ((bid - 1 + 8) % 12) + 1]);
      const tptcKeyStars = [...new Set(
        ch.palaces
          .filter((x) => tptcBids.has(Number(x.branchId)))
          .flatMap((x) => x.stars.map((s) => s.starId).filter((s) => KEY_STARS.has(s))),
      )].sort();

      if (
        w.canChiYear !== `${castRes.lunarInfo.canName} ${castRes.lunarInfo.chiName}` ||
        w.targetPalace.functionId !== palaceId ||
        w.targetPalace.branchId !== bid ||
        w.targetPalace.branchName !== p.branchName ||
        JSON.stringify(w.targetPalace.majors) !== JSON.stringify(majors) ||
        JSON.stringify(w.targetPalace.allStars) !== JSON.stringify(allStars) ||
        w.targetPalace.isTuan !== Boolean(p.isTuan) ||
        w.targetPalace.isTriet !== Boolean(p.isTriet) ||
        JSON.stringify(w.tptcKeyStars) !== JSON.stringify(tptcKeyStars)
      ) {
        throw new Error(`WITNESS_CHART_FACT_MISMATCH:${w.id}`);
      }

      const prep = prepareV3Chart(ch, { ...LOCAL_PROFILE, hourBranch: hourBranchIndex(w.cast.hour) });
      if (!prep.valid) throw new Error(`WITNESS_PREPARE_V3_FAILED:${w.id}`);

      const altIds = Object.keys(cand.astAlternatives);
      if (JSON.stringify(altIds.sort()) !== JSON.stringify(Object.keys(contract.expected).sort())) {
        throw new Error(`AST_ALTERNATIVE_SET_MISMATCH:${w.id}`);
      }
      for (const altId of altIds) {
        const live = evalAlternative(cand.astAlternatives[altId], prep.handle);
        const recorded = w.expectedByAlternative?.[altId];
        if (!recorded || canonicalJson(live) !== canonicalJson(recorded)) {
          throw new Error(`WITNESS_AST_EVAL_MISMATCH:${w.id}:${altId}`);
        }
        if (live.applicability !== contract.expected[altId]) {
          throw new Error(`WITNESS_CANONICAL_OUTCOME_MISMATCH:${w.id}:${altId}:${live.applicability}!=${contract.expected[altId]}`);
        }
      }
      // Sanity check: NEGATIVE_ABSENT witnesses must have host star absent.
      if (w.role === 'NEGATIVE_ABSENT' && majors.includes(starId)) {
        throw new Error(`WITNESS_NEGATIVE_ABSENT_HAS_HOST:${w.id}`);
      }
    }
  }

  if (totalWitnesses !== 15 || seenWitnessIds.size !== 15 || newDiscriminators !== 3) {
    throw new Error(`WITNESS_COUNTS_INVALID:total=${totalWitnesses}:new=${newDiscriminators}`);
  }
  if (JSON.stringify([...seenWitnessIds].sort()) !== JSON.stringify(Object.keys(CANONICAL_WITNESS_CONTRACTS).sort())) {
    throw new Error('WITNESS_ID_SET_MISMATCH');
  }

  // 4. Verify explicit preservation of the 2 KEEP_DERIVED_NO_NEW_DIRECT_SOURCE major cells vs ws3
  const expectedKept = ws3.cells.filter((c) => c.recommendation === 'KEEP_DERIVED_NO_NEW_DIRECT_SOURCE');
  if (
    !Array.isArray(proposal.preservedDerivedMajorCells) ||
    proposal.preservedDerivedMajorCells.length !== 2 ||
    JSON.stringify(proposal.preservedDerivedMajorCells.map((c) => c.cell).sort()) !==
      JSON.stringify(['that_sat:tai_bach', 'thien_luong:phuc_duc'])
  ) {
    throw new Error('PRESERVED_DERIVED_MAJOR_CELLS_MISMATCH');
  }
  for (const kept of proposal.preservedDerivedMajorCells) {
    const src = expectedKept.find((c) => c.cell === kept.cell);
    if (
      !src ||
      kept.unitId !== src.unitId ||
      kept.currentRuleBasis !== 'derived_rule' ||
      kept.recommendation !== 'KEEP_DERIVED_NO_NEW_DIRECT_SOURCE' ||
      kept.readyForAuthoringToday !== false ||
      kept.committedLocalPrimaryWitness !== false
    ) {
      throw new Error(`PRESERVED_DERIVED_MAJOR_CELL_INVALID:${kept.cell}`);
    }
  }

  // 5. Verify explicit 34-cell Supporting-Star exhaustion record against ws4-supporting34-source-recovery.v1.json
  const sup = proposal.supporting34ExhaustionRecord;
  if (
    !sup ||
    sup.totalCells !== 34 ||
    sup.insufficientCount !== 33 ||
    sup.blockedCount !== 1 ||
    JSON.stringify(sup.blockedCells) !== JSON.stringify(['hoa_cai:menh']) ||
    sup.odSrcTb01BarredCount !== 34 ||
    sup.newLocalAdmissibleSourcesCount !== 0 ||
    sup.readyForAuthoringCount !== 0 ||
    sup.independentVerifierVerdict !== 'VERIFIED' ||
    sup.corpusScanProof?.tanBienBodyBytesCaptured !== 0 ||
    sup.corpusScanProof?.missedPalaceSpecificFound !== 0 ||
    !Array.isArray(sup.cells) ||
    sup.cells.length !== 34
  ) {
    throw new Error('SUPPORTING34_EXHAUSTION_SUMMARY_INVALID');
  }
  const ws4ByCell = new Map(ws4.cells.map((c) => [c.cell, c]));
  const seenSupCells = new Set();
  for (const row of sup.cells) {
    if (seenSupCells.has(row.cell)) throw new Error(`SUPPORTING34_DUPLICATE_CELL:${row.cell}`);
    seenSupCells.add(row.cell);
    const ref = ws4ByCell.get(row.cell);
    if (
      !ref ||
      row.unitId !== ref.unitId ||
      row.starId !== ref.starId ||
      row.palaceId !== ref.palaceId ||
      row.classification !== ref.classification ||
      row.nonBarredPalaceSpecificRecovered !== false ||
      !Array.isArray(row.barAndQuarantineGates) ||
      !row.barAndQuarantineGates.includes('OD-SRC-TB-01') ||
      JSON.stringify(row.barAndQuarantineGates) !== JSON.stringify(ref.barAndQuarantineGates) ||
      row.independentVerifierVerdict !== 'VERIFIED'
    ) {
      throw new Error(`SUPPORTING34_CELL_MISMATCH:${row.cell}`);
    }
  }
  if (seenSupCells.size !== ws4.cells.length) {
    throw new Error('SUPPORTING34_COVERAGE_MISMATCH');
  }
  const actualBlocked = sup.cells.filter((c) => c.classification === 'BLOCKED').map((c) => c.cell);
  const actualInsufficient = sup.cells.filter((c) => c.classification === 'INSUFFICIENT').length;
  if (actualInsufficient !== 33 || JSON.stringify(actualBlocked) !== JSON.stringify(['hoa_cai:menh'])) {
    throw new Error('SUPPORTING34_CLASSIFICATION_COUNTS_INVALID');
  }

  // 6. Summary count cross-check
  const sc = proposal.summaryCounts;
  if (
    sc.j1CandidateMajorCells !== 3 ||
    sc.preservedDerivedMajorCells !== 2 ||
    sc.totalMajorCellsReconciled !== 5 ||
    sc.j1LiveWitnessesTotal !== 15 ||
    sc.j1LiveWitnessesFromWs3 !== 12 ||
    sc.j1LiveWitnessesNewDiscriminators !== 3 ||
    sc.supportingTotalCells !== 34 ||
    sc.supportingInsufficient !== 33 ||
    sc.supportingBlocked !== 1 ||
    sc.supportingOdSrcTb01Barred !== 34 ||
    sc.supportingNewLocalAdmissibleSources !== 0 ||
    sc.readyForAuthoringToday !== 0
  ) {
    throw new Error('SUMMARY_COUNTS_MISMATCH');
  }

  return {
    ok: true,
    contractId: proposal.contractId,
    proposalState: proposal.proposalState,
    status: proposal.status,
    publication: proposal.publication,
    packageSha256,
    j1Candidates: proposal.j1Candidates.length,
    j1WitnessesVerified: totalWitnesses,
    newDiscriminatorsVerified: newDiscriminators,
    preservedDerivedMajorCells: proposal.preservedDerivedMajorCells.length,
    supporting34: {
      total: sup.totalCells,
      insufficient: sup.insufficientCount,
      blocked: sup.blockedCount,
      blockedCells: sup.blockedCells,
      odSrcTb01Barred: sup.odSrcTb01BarredCount,
      newLocalAdmissibleSources: sup.newLocalAdmissibleSourcesCount,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = new Set(process.argv.slice(2));
  if (args.has('--check') || args.size === 0) {
    console.log(JSON.stringify(verifyWs4J1Contracts(), null, 2));
  } else {
    throw new Error(`UNSUPPORTED_ARGS:${[...args].join(',')}`);
  }
}
