#!/usr/bin/env node
// Deterministic offline & optional static-upstream validator for
// docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/.
// Never executes upstream code, never accesses quarantined paths, never activates runtime temporal evaluation.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { THIEN_CAN, DIA_CHI } from '../../backend/src/engine/constants.js';
import { normalizeChart } from '../../backend/src/engine/normalizeChart.js';
import { calculateTuVi } from '../../backend/src/engine/tuviRules.mjs';
import { verifyRuntimeEngineProfile } from '../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { createD3Hook, profileSetIdentity } from '../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { d7ConventionAdoption } from '../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { modernMajorStem } from '../../backend/src/time/modernMajor.js';

export const PACKAGE_DIR = 'docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1';
export const METHODOLOGY_PATH = `${PACKAGE_DIR}/tu-hoa-phi-tinh-methodology.json`;
export const SPECS_PATH = `${PACKAGE_DIR}/inert-layer3-specifications.json`;
export const README_PATH = `${PACKAGE_DIR}/README.md`;
export const EXPECTED_BASELINE_COMMIT = 'fe40f2c88249b44b081346d83e4ba6065dc4ed43';
export const EXPECTED_PROFILE_SET_SHA256 = 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';

export const ALLOWED_EPISTEMIC_CLASSES = Object.freeze([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'INSPECTED_EXTERNAL_SOFTWARE_RULE',
  'UNRESOLVED_OR_GATED',
]);

export const FORBIDDEN_EVALUATIVE_TOKENS = new Set([
  'score',
  'scores',
  'weight',
  'weights',
  'weighting',
  'points',
  'point',
  'confidence',
  'rank',
  'ranks',
  'ranking',
  'percentage',
  'percentages',
  'pct',
  'ratio',
  'ratios',
  'rating',
  'ratings',
  'probability',
  'prob',
  'strength',
]);

export const QUARANTINED_PATTERNS = Object.freeze([
  /lib\/nihai/i,
  /docs\/tianji-ziwei/i,
  /\bni_quote\b/i,
  /\bshixingji\b/i,
  /心一堂/,
  /\bqiankunyoushu\b/i,
  /\bheming-knowledge\b/i,
  /lib\/classics\/data/i,
  /\.jsonl\.zst\b/i,
]);

export const UPSTREAM_AUDIT_FILES = Object.freeze([
  'lib/ziwei/sihua.ts',
  'lib/ziwei/yunxian-context.ts',
  'lib/ziwei/school-data.ts',
]);

const EXPECTED_ONE_CHAR_PREFIXES = Object.freeze(['G', 'Ấ', 'B', 'Đ', 'M', 'K', 'C', 'T', 'N', 'Q']);
const EXPECTED_LAI_NHAN_BRANCH_BY_STEM = Object.freeze([11, 10, 9, 8, 7, 6, 5, 4, 3, 12]);
const EXPECTED_SCHEMA_KEYS = Object.freeze([
  ['nguHoDonPalaceStems', 'b3.inert-research.layer3/ngu-ho-don-palace-stems/1'],
  ['palacePhiHoaGraph', 'b3.inert-research.layer3/palace-phi-hoa-graph/1'],
  ['threePlateTemporalOverlay', 'b3.inert-research.layer3/three-plate-temporal-overlay/1'],
  ['temporalFormationModulation', 'b3.inert-research.layer3/temporal-formation-modulation/1'],
]);
const EXPECTED_PURE_FUNCTIONS = Object.freeze([
  'resolveNgũHổĐộnPalaceStems',
  'computePalacePhiHoaEdges',
  'detectTuHoaTuHoa',
  'buildThreePlateOverlay',
  'evaluateTemporalFormationModulation',
]);
const EXPECTED_NEGATIVE_CASE_IDS = Object.freeze([
  'NEG-L3-01',
  'NEG-L3-02',
  'NEG-L3-03',
  'NEG-L3-04',
  'NEG-L3-05',
]);

const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const lf = (text) => text.replaceAll('\r\n', '\n');
const sha256Utf8 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function checkFileCleanliness(text, label, errors) {
  if (typeof text !== 'string') {
    errors.push(`${label} is not a string`);
    return;
  }
  if (text.includes('\r')) {
    errors.push(`${label} must use LF (\\n) line endings, found CR (\\r)`);
  }
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    if (/[ \t]+$/.test(line)) {
      errors.push(`${label}:${idx + 1} has trailing whitespace`);
    }
  });
  if (!text.endsWith('\n') || text.endsWith('\n\n')) {
    errors.push(`${label} must end with exactly one trailing LF (\\n)`);
  }
}

export function findForbiddenEvaluativeFields(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findForbiddenEvaluativeFields(item, `${currentPath}[${index}]`, out));
    return out;
  }
  if (isPlainObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      const tokens = splitIdentifierTokens(key);
      const childPath = `${currentPath}.${key}`;
      if (tokens.some((tok) => FORBIDDEN_EVALUATIVE_TOKENS.has(tok))) {
        out.push(`Forbidden evaluative key "${key}" at ${childPath}`);
      }
      findForbiddenEvaluativeFields(child, childPath, out);
    }
  }
  return out;
}

export function findQuarantinedContent(value, currentPath = '$', out = []) {
  if (typeof value === 'string') {
    for (const re of QUARANTINED_PATTERNS) {
      if (re.test(value)) {
        out.push(`Quarantined token/path (${re}) detected at ${currentPath}`);
      }
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => findQuarantinedContent(item, `${currentPath}[${index}]`, out));
    return out;
  }
  if (isPlainObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      const childPath = `${currentPath}.${key}`;
      for (const re of QUARANTINED_PATTERNS) {
        if (re.test(key)) {
          out.push(`Quarantined key "${key}" (${re}) detected at ${childPath}`);
        }
      }
      findQuarantinedContent(child, childPath, out);
    }
  }
  return out;
}

export function isSafeRepoRelPath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\') || /^[a-zA-Z]:/.test(relPath) || relPath.includes('://')) {
    return false;
  }
  if (relPath.includes('\\')) return false;
  const parts = relPath.split('/');
  return parts.every((seg) => seg !== '' && seg !== '.' && seg !== '..');
}

function validateGovernanceAndInertTree(value, currentPath, errors) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => validateGovernanceAndInertTree(item, `${currentPath}[${idx}]`, errors));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPath = `${currentPath}.${key}`;
    if (key === 'expertVerified' && child !== false) {
      errors.push(`${childPath} must remain false, got ${JSON.stringify(child)}`);
    }
    if (key === 'temporalActivation') {
      const val = isPlainObject(child) ? child.const : child;
      if (val !== 'INERT_RESEARCH_SPEC_ONLY') {
        errors.push(`${childPath} must remain INERT_RESEARCH_SPEC_ONLY, got ${JSON.stringify(child)}`);
      }
    }
    if (key === 'editorialRelease') {
      const val = isPlainObject(child) ? child.const : child;
      if (val !== 'WITHHELD') {
        errors.push(`${childPath} must remain WITHHELD, got ${JSON.stringify(child)}`);
      }
    }
    if (key === 'proseAllowed') {
      const val = isPlainObject(child) ? child.const : child;
      if (val !== false) {
        errors.push(`${childPath} must remain false, got ${JSON.stringify(child)}`);
      }
    }
    if ((key === 'runtimeActivated' || key === 'temporalRuntimeActivated' || key === 'yearlyFortuneProseEmitted' || key === 'd3NonNatalAuthorized' || key === 'd7Adopted') && child === true) {
      errors.push(`${childPath} must remain false`);
    }
    validateGovernanceAndInertTree(child, childPath, errors);
  }
}

function validateEpistemicClassesTree(value, currentPath, errors) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => validateEpistemicClassesTree(item, `${currentPath}[${idx}]`, errors));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPath = `${currentPath}.${key}`;
    if (key === 'epistemicClass' && !ALLOWED_EPISTEMIC_CLASSES.includes(child)) {
      errors.push(`${childPath} invalid epistemicClass "${child}"`);
    }
    if (key === 'epistemicClasses') {
      if (!Array.isArray(child) || child.length === 0 || !child.every((c) => ALLOWED_EPISTEMIC_CLASSES.includes(c))) {
        errors.push(`${childPath} must be a non-empty array of allowed epistemic classes`);
      }
    }
    validateEpistemicClassesTree(child, childPath, errors);
  }
}

function validateTopGovernance(doc, label, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${label} must be a JSON object`);
    return;
  }
  if (doc.sourceAuthentication !== 'UNRESOLVED') {
    errors.push(`${label}.sourceAuthentication must be "UNRESOLVED", got ${JSON.stringify(doc.sourceAuthentication)}`);
  }
  if (doc.rights !== 'UNRESOLVED') {
    errors.push(`${label}.rights must be "UNRESOLVED", got ${JSON.stringify(doc.rights)}`);
  }
  if (doc.editorialRelease !== 'WITHHELD') {
    errors.push(`${label}.editorialRelease must be "WITHHELD", got ${JSON.stringify(doc.editorialRelease)}`);
  }
  if (doc.temporalActivation !== 'INERT_RESEARCH_SPEC_ONLY') {
    errors.push(`${label}.temporalActivation must be "INERT_RESEARCH_SPEC_ONLY", got ${JSON.stringify(doc.temporalActivation)}`);
  }
  if (doc.expertVerified !== false) {
    errors.push(`${label}.expertVerified must be false, got ${JSON.stringify(doc.expertVerified)}`);
  }
  for (const cls of ALLOWED_EPISTEMIC_CLASSES) {
    if (!isNonEmptyString(doc.epistemicTaxonomy?.[cls])) {
      errors.push(`${label}.epistemicTaxonomy missing description for ${cls}`);
    }
  }
  validateGovernanceAndInertTree(doc, label, errors);
  validateEpistemicClassesTree(doc, label, errors);
  errors.push(...findForbiddenEvaluativeFields(doc, label));
  errors.push(...findQuarantinedContent(doc, label));
}

export function validateReadmeContent(readmeText, { repoRoot, readmePath = README_PATH } = {}) {
  const errors = [];
  checkFileCleanliness(readmeText, readmePath, errors);
  if (/file:\/\//i.test(readmeText)) {
    errors.push(`${readmePath} contains forbidden machine-local file:// link`);
  }
  errors.push(...findQuarantinedContent(readmeText, readmePath));

  for (const requiredLock of [
    'sourceAuthentication`: `"UNRESOLVED"`',
    'rights`: `"UNRESOLVED"`',
    'editorialRelease`: `"WITHHELD"`',
    'temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"`',
    'expertVerified`: `false`',
  ]) {
    if (!readmeText.includes(requiredLock)) {
      errors.push(`${readmePath} missing mandatory governance lock marker: ${requiredLock}`);
    }
  }

  const readmeDir = path.dirname(path.resolve(repoRoot, readmePath));
  const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
  let checkedLinks = 0;
  for (const match of readmeText.matchAll(linkPattern)) {
    const rawTarget = match[1].trim();
    if (!rawTarget || /^https?:\/\//i.test(rawTarget) || rawTarget.startsWith('#')) continue;
    checkedLinks += 1;
    const [targetPath, fragment] = rawTarget.split('#');
    if (path.isAbsolute(targetPath) || /^[a-zA-Z]:/.test(targetPath)) {
      errors.push(`${readmePath} has non-relative link target: ${rawTarget}`);
      continue;
    }
    const resolved = path.resolve(readmeDir, targetPath);
    const relFromRoot = path.relative(repoRoot, resolved);
    if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
      errors.push(`${readmePath} link escapes repository root: ${rawTarget}`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      errors.push(`${readmePath} broken relative link: ${rawTarget}`);
      continue;
    }
    if (fragment && /^L(\d+)(?:-L(\d+))?$/.test(fragment)) {
      const m = /^L(\d+)(?:-L(\d+))?$/.exec(fragment);
      const maxLine = Number(m[2] ?? m[1]);
      const lineCount = lf(fs.readFileSync(resolved, 'utf8')).split('\n').length;
      if (maxLine > lineCount) {
        errors.push(`${readmePath} link line anchor out of range (${rawTarget}, file has ${lineCount} lines)`);
      }
    }
  }
  if (checkedLinks === 0) {
    errors.push(`${readmePath} must contain relative repository links`);
  }
  return errors;
}

export function verifyNguHoDonAndGaps(methodology, errors) {
  const parityInfo = methodology?.liveB3Infrastructure?.nguHoDonParity;
  if (!isPlainObject(parityInfo)) {
    errors.push('methodology.liveB3Infrastructure.nguHoDonParity missing');
    return 0;
  }
  if (parityInfo.totalStates !== 120 || parityInfo.parityResult !== '120/120 PASS') {
    errors.push('methodology nguHoDonParity must record totalStates=120 and parityResult="120/120 PASS"');
  }
  if (JSON.stringify(parityInfo.oneCharPrefixesObserved) !== JSON.stringify(EXPECTED_ONE_CHAR_PREFIXES)) {
    errors.push('methodology oneCharPrefixesObserved mismatch');
  }

  const gaps = parityInfo.implementations?.normalizeChart?.representationGaps;
  if (!Array.isArray(gaps) || gaps.length < 2) {
    errors.push('methodology normalizeChart.representationGaps must document missing canIndex and stemName');
  }

  const table = parityInfo.nguHoDonTable;
  if (!Array.isArray(table) || table.length !== 10) {
    errors.push('methodology nguHoDonTable must contain exactly 10 stem entries');
    return 0;
  }

  let verifiedStates = 0;
  const observedPrefixes = new Set();
  for (let can = 0; can < 10; can++) {
    const tuviInfo = calculateTuVi(can, 1, 1, 1, 1, 1, false);
    const chart = normalizeChart({
      tuviInfo,
      lunarInfo: {
        canIndex: can,
        chiIndex: 1,
        canName: THIEN_CAN[can],
        chiName: 'Tí',
        lunarDay: 1,
        lunarMonth: 1,
        lunarYear: 2024,
        isLeapMonth: false,
      },
    });
    if (!chart.ok || !Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
      errors.push(`Live normalizeChart failed for birthYearStemIndex=${can}`);
      continue;
    }

    // Verify normalizeChart() representation gap on live chart output.
    for (const p of chart.palaces) {
      if (Object.hasOwn(p, 'canIndex') || Object.hasOwn(p, 'stemName')) {
        errors.push(`Unexpectedly found canIndex or stemName on normalizeChart().palaces[${p.branchId - 1}]`);
      }
    }

    const row = table.find((r) => r.birthYearStemIndex === can);
    if (!row || row.birthYearStemName !== THIEN_CAN[can] || !Array.isArray(row.palaces) || row.palaces.length !== 12) {
      errors.push(`methodology nguHoDonTable missing or malformed row for stemIndex=${can}`);
      continue;
    }
    const expectedCanDan = (can * 2 + 2) % 10;
    if (row.canDanIndex !== expectedCanDan || row.canDanName !== THIEN_CAN[expectedCanDan]) {
      errors.push(`methodology nguHoDonTable canDan mismatch at stemIndex=${can}`);
    }

    for (let branchId = 1; branchId <= 12; branchId++) {
      const boxCanChi = tuviInfo.boxes[branchId].fullCanChi;
      const normCanChi = chart.palaces[branchId - 1].fullCanChi;
      const modStemName = modernMajorStem({ birthYearStemIndex: can, selectedBranchId: branchId });
      const modCanIndex = THIEN_CAN.indexOf(modStemName);
      const expectedFullCanChi = `${modStemName[0]}.${DIA_CHI[branchId]}`;

      if (boxCanChi !== normCanChi || normCanChi !== expectedFullCanChi) {
        errors.push(`Live B3 Ngũ Hổ Độn parity mismatch at can=${can}, branch=${branchId}: box=${boxCanChi}, norm=${normCanChi}, modernMajorStem=${modStemName}`);
      }
      observedPrefixes.add(normCanChi.split('.')[0]);

      const cell = row.palaces.find((p) => p.branchId === branchId);
      if (
        !cell ||
        cell.branchName !== DIA_CHI[branchId] ||
        cell.canIndex !== modCanIndex ||
        cell.stemName !== modStemName ||
        cell.fullCanChi !== normCanChi
      ) {
        errors.push(`methodology nguHoDonTable mismatch at can=${can}, branch=${branchId}`);
        continue;
      }
      verifiedStates += 1;
    }
  }

  if (observedPrefixes.size !== 10) {
    errors.push(`Expected 10 distinct 1-char stem prefixes, got ${observedPrefixes.size}`);
  }
  return verifiedStates;
}

export function verifyTuHoaProfilesAndAuthority(methodology, specs, repoRoot, errors) {
  const rtCheck = verifyRuntimeEngineProfile();
  if (!rtCheck.ok || rtCheck.mismatches.length > 0) {
    errors.push(`verifyRuntimeEngineProfile failed: ${rtCheck.mismatches.join('; ')}`);
  }

  const liveProfilesDoc = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/tuHoa/profiles.v1.json'), 'utf8'),
  );
  const stems = liveProfilesDoc.stems;
  const computedProfilePairs = [];
  const computedById = {};
  for (const prof of liveProfilesDoc.profiles) {
    const hash = sha256Utf8(JSON.stringify(stems.map((st) => [st, prof.rows[st]])));
    if (hash !== prof.contentSha256) {
      errors.push(`Live profiles.v1.json contentSha256 mismatch for ${prof.profileId}`);
    }
    computedProfilePairs.push([prof.profileId, hash]);
    computedById[prof.profileId] = hash;
  }
  computedProfilePairs.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  const computedSetSha = sha256Utf8(JSON.stringify(computedProfilePairs));
  const d3Identity = profileSetIdentity();
  if (computedSetSha !== d3Identity.profileSetSha256 || computedSetSha !== EXPECTED_PROFILE_SET_SHA256) {
    errors.push(`Live profileSetSha256 mismatch: computed=${computedSetSha}, d3=${d3Identity.profileSetSha256}`);
  }

  const reg = methodology?.liveB3Infrastructure?.tuHoaProfilesRegistry;
  if (!reg || reg.profileSetSha256 !== computedSetSha || !Array.isArray(reg.profiles) || reg.profiles.length !== 5) {
    errors.push('methodology tuHoaProfilesRegistry profileSetSha256 or profile count mismatch');
  } else {
    for (const p of reg.profiles) {
      if (computedById[p.profileId] !== p.contentSha256) {
        errors.push(`methodology profile contentSha256 mismatch for ${p.profileId}`);
      }
    }
  }

  const specParity = specs?.tuHoaProfilesParityInvariants;
  if (!specParity || specParity.immutableProfileSetSha256 !== computedSetSha) {
    errors.push('specs tuHoaProfilesParityInvariants.immutableProfileSetSha256 mismatch');
  } else {
    for (const [id, expectedHash] of Object.entries(computedById)) {
      if (specParity.registeredProfileContentSha256?.[id] !== expectedHash) {
        errors.push(`specs registeredProfileContentSha256 mismatch for ${id}`);
      }
    }
  }

  // Live D-3 fail-closed non-NATAL hook check + D-7 NOT_ADOPTED check.
  for (const nonNatalLayer of ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA']) {
    const hook = createD3Hook('RUNTIME_ENGINE', { layer: nonNatalLayer });
    const res = hook(
      { op: 'tu_hoa', hoa: 'hoa_loc', target: 'menh', star: 'liem_trinh' },
      'condition',
      '$',
      { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'APPLIES' }) },
    );
    if (res?.status !== 'UNRESOLVED' || !res?.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE')) {
      errors.push(`Live createD3Hook({ layer: '${nonNatalLayer}' }) did not fail closed with TU_HOA_DECADAL_OUT_OF_SCOPE`);
    }
  }
  if (d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null) !== 'NOT_ADOPTED') {
    errors.push('Live d7ConventionAdoption unexpectedly lifted LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
  }
  return computedProfilePairs.length;
}

export function verifyLaiNhanCungProof(methodology, specs, errors) {
  const proof = methodology?.fourNonCollapsibleSystems?.systemD_bacPhaiKhamThienVaPhiTinh?.laiNhanCungProof;
  const table = proof?.laiNhanCungTable;
  if (!Array.isArray(table) || table.length !== 10) {
    errors.push('methodology systemD laiNhanCungTable must contain 10 stem entries');
    return 0;
  }

  let checked = 0;
  for (let can = 0; can < 10; can++) {
    const naiveHits = [];
    const danToHoiHits = [];
    for (let branchId = 1; branchId <= 12; branchId++) {
      if (modernMajorStem({ birthYearStemIndex: can, selectedBranchId: branchId }) === THIEN_CAN[can]) {
        naiveHits.push(branchId);
        if (branchId >= 3) danToHoiHits.push(branchId);
      }
    }
    if (danToHoiHits.length !== 1 || danToHoiHits[0] !== EXPECTED_LAI_NHAN_BRANCH_BY_STEM[can]) {
      errors.push(`Computed Lai Nhân Cung uniqueness invariant failed at stem=${can}: ${JSON.stringify(danToHoiHits)}`);
    }
    if (can === 7 && JSON.stringify(naiveHits) !== JSON.stringify([2, 4])) {
      errors.push(`Expected Tân naive 12-branch collision [2, 4], got ${JSON.stringify(naiveHits)}`);
    }
    if (can === 8 && JSON.stringify(naiveHits) !== JSON.stringify([1, 3])) {
      errors.push(`Expected Nhâm naive 12-branch collision [1, 3], got ${JSON.stringify(naiveHits)}`);
    }

    const row = table.find((r) => r.stemIndex === can);
    if (!row) {
      errors.push(`Missing laiNhanCungTable row for stemIndex=${can}`);
      continue;
    }
    if (row.laiNhanBranchId < 3 || row.laiNhanBranchId > 12) {
      errors.push(`Invalid laiNhanBranchId=${row.laiNhanBranchId} at stemIndex=${can}: Tý(1) and Sửu(2) are forbidden`);
    }
    if (
      row.stemName !== THIEN_CAN[can] ||
      row.laiNhanBranchId !== danToHoiHits[0] ||
      row.laiNhanBranchName !== DIA_CHI[danToHoiHits[0]] ||
      JSON.stringify(row.naive12BranchHits) !== JSON.stringify(naiveHits)
    ) {
      errors.push(`laiNhanCungTable row mismatch at stemIndex=${can}`);
      continue;
    }
    checked += 1;
  }

  const branchSchema = specs?.schemas?.nguHoDonPalaceStems?.properties?.laiNhanCungBranchId;
  if (!branchSchema || branchSchema.minimum !== 3 || branchSchema.maximum !== 12) {
    errors.push('specs nguHoDonPalaceStems.properties.laiNhanCungBranchId must enforce minimum=3 and maximum=12');
  }
  return checked;
}

export function verifySchoolsAndSpecsStructure(methodology, specs, repoRoot, errors) {
  const sys = methodology?.fourNonCollapsibleSystems;
  if (!isPlainObject(sys) || !isNonEmptyString(sys.strictNonCollapsePolicy)) {
    errors.push('methodology missing fourNonCollapsibleSystems.strictNonCollapsePolicy');
    return;
  }

  const sysA = sys.systemA_namPhaiCoDienToanThu;
  if (!sysA?.tuHoaScope || sysA.tuHoaScope.birthYearStemTuHoa !== true || sysA.tuHoaScope.palaceStemPhiHoa !== false || sysA.tuHoaScope.tuHoaSelfTransforms !== false || sysA.tuHoaScope.separateDecadalOrAnnualStemTables !== false) {
    errors.push('System A (Nam Phái Cổ Điển) must forbid palaceStemPhiHoa, tuHoaSelfTransforms, and separateDecadalOrAnnualStemTables');
  }
  const w2d = sysA?.streamW2dPrimaryWoodblockProof;
  if (
    !w2d ||
    !String(w2d.v1F0076L_and_v1F0077R?.heading).includes('挨次') ||
    !String(w2d.v1F0076L_and_v1F0077R?.canhRow).includes('庚日武同相為首') ||
    !String(w2d.v1F0076L_and_v1F0077R?.tanRow).includes('辛巨陽曲昌至臨') ||
    !String(w2d.v1F0076L_and_v1F0077R?.nhamRow).includes('壬梁紫府武宿是') ||
    !Array.isArray(w2d.juan6WorkedChartsAudit?.charts) ||
    w2d.juan6WorkedChartsAudit.charts.length !== 9
  ) {
    errors.push('System A missing required Stream W2-D NAJ W1 woodblock & 9-chart 卷之六 proof');
  }
  if (!String(w2d?.v1F0078L_changShengGloss?.literalGlossCol6).includes('男命順') || !String(sysA?.w1InternalCanhContradictionAndNhamAgreement?.canhConflict?.w1Juan5bJLines177To181).includes('w1_juan5b_J.txt')) {
    errors.push('System A missing v1_f0078 L 長生 contradiction or w1_juan5b_J 戌-palace contradiction');
  }

  const sysB = sys.systemB_vietNamTamHop;
  if (!sysB?.tuHoaScope || sysB.tuHoaScope.birthYearStemTuHoa !== true || sysB.tuHoaScope.palaceStemPhiHoa !== false || sysB.tuHoaScope.tuHoaSelfTransforms !== false || sysB.tuHoaScope.luuTuHoa !== false) {
    errors.push('System B (Việt Nam Tam Hợp) must forbid palaceStemPhiHoa, tuHoaSelfTransforms, and luuTuHoa');
  }
  if (sysB?.knownB3Rejection?.conventionId !== 'LN-2') {
    errors.push('System B missing LN-2 rejection record');
  }

  const sysC = sys.systemC_trungChauPhai;
  if (!sysC || sysC.b3AuthenticationState?.status !== 'SECONDARY_ONLY_BLOCKED' || !Array.isArray(sysC.threePlateArchitecture?.plates) || sysC.threePlateArchitecture.plates.length !== 3) {
    errors.push('System C (Trung Châu Phái) missing secondary-only block or 3-plate architecture');
  }
  for (const disputedStem of ['Canh', 'Nhâm', 'Mậu', 'Quý']) {
    if (!Array.isArray(sysC?.unresolvedStemDisputes?.variantsByStem?.[disputedStem])) {
      errors.push(`System C missing unresolvedStemDisputes entry for ${disputedStem}`);
    }
  }

  const sysD = sys.systemD_bacPhaiKhamThienVaPhiTinh;
  if (
    !sysD?.subSchoolBoundaryMatrix?.khamThienMon ||
    sysD.subSchoolBoundaryMatrix.khamThienMon.brightnessUsed !== false ||
    !sysD.subSchoolBoundaryMatrix.phiTinhTamHopLai ||
    !sysD.corePhiTinhMechanics?.xuatVsNhap?.huongTamTuHoa ||
    !sysD.corePhiTinhMechanics?.xuatVsNhap?.lyTamTuHoa
  ) {
    errors.push('System D (Bắc Phái) missing Khâm Thiên vs Phi Tinh Tam Hợp lai separation or Hướng Tâm/Ly Tâm Tự Hóa');
  }

  // Verify external static audit digests & defect records.
  const ext = methodology?.renhuai123StaticAudit;
  if (!ext || ext.executed !== false || ext.upstreamCommit !== 'd4ae2ac231a47146d9e2801fc9a017d712cb3289') {
    errors.push('methodology renhuai123StaticAudit must pin d4ae2ac and executed=false');
  }
  for (const rel of UPSTREAM_AUDIT_FILES) {
    if (!/^[a-f0-9]{64}$/.test(ext?.inspectedFilesLfSha256?.[rel] ?? '')) {
      errors.push(`methodology renhuai123StaticAudit missing valid SHA-256 for ${rel}`);
    }
  }

  // Verify inert Layer-3 specs structure.
  for (const [key, expectedId] of EXPECTED_SCHEMA_KEYS) {
    const schema = specs?.schemas?.[key];
    if (!schema || schema.$id !== expectedId) {
      errors.push(`specs.schemas.${key} missing or unexpected $id (expected ${expectedId})`);
      continue;
    }
    if (
      schema.properties?.editorialRelease?.const !== 'WITHHELD' ||
      schema.properties?.temporalActivation?.const !== 'INERT_RESEARCH_SPEC_ONLY' ||
      schema.properties?.proseAllowed?.const !== false
    ) {
      errors.push(`specs.schemas.${key} must lock editorialRelease=WITHHELD, temporalActivation=INERT_RESEARCH_SPEC_ONLY, proseAllowed=false`);
    }
  }
  const phiHoaModes = specs?.schemas?.palacePhiHoaGraph?.properties?.schoolMode?.enum;
  if (JSON.stringify(phiHoaModes) !== JSON.stringify(['BAC_PHAI_KHAM_THIEN', 'BAC_PHAI_PHI_TINH_LAI'])) {
    errors.push(`specs palacePhiHoaGraph schoolMode enum must strictly exclude NAM_PHAI and TAM_HOP, got ${JSON.stringify(phiHoaModes)}`);
  }

  const fnNames = (specs?.pureFunctionSpecs ?? []).map((f) => f.name);
  if (JSON.stringify(fnNames) !== JSON.stringify(EXPECTED_PURE_FUNCTIONS)) {
    errors.push(`specs pureFunctionSpecs mismatch: expected ${JSON.stringify(EXPECTED_PURE_FUNCTIONS)}, got ${JSON.stringify(fnNames)}`);
  }

  if (!Array.isArray(specs?.blockerMatrix?.d3Blockers) || specs.blockerMatrix.d3Blockers.length < 3 || !Array.isArray(specs?.blockerMatrix?.d7Blockers) || specs.blockerMatrix.d7Blockers.length < 4) {
    errors.push('specs blockerMatrix must detail D-3 and D-7 blockers');
  }

  const negIds = (specs?.negativeSpecCases ?? []).map((c) => c.id);
  if (JSON.stringify(negIds) !== JSON.stringify(EXPECTED_NEGATIVE_CASE_IDS)) {
    errors.push(`specs negativeSpecCases mismatch: expected ${JSON.stringify(EXPECTED_NEGATIVE_CASE_IDS)}, got ${JSON.stringify(negIds)}`);
  }

  // Verify all cited B3 repo paths exist on disk.
  for (const [label, doc] of [['methodology', methodology], ['specs', specs]]) {
    const cited = doc?.b3BaselineFilesCited;
    if (!Array.isArray(cited) || cited.length === 0) {
      errors.push(`${label}.b3BaselineFilesCited must be a non-empty array`);
      continue;
    }
    for (const relPath of cited) {
      if (!isSafeRepoRelPath(relPath)) {
        errors.push(`${label}.b3BaselineFilesCited unsafe path: ${relPath}`);
        continue;
      }
      if (!fs.existsSync(path.join(repoRoot, relPath))) {
        errors.push(`${label}.b3BaselineFilesCited file missing on disk: ${relPath}`);
      }
    }
  }
}

export function verifyUpstreamStaticDigests(upstreamDir, methodology, errors) {
  const dir = path.resolve(upstreamDir);
  const pinned = methodology?.renhuai123StaticAudit?.inspectedFilesLfSha256 ?? {};
  const verified = {};
  for (const rel of UPSTREAM_AUDIT_FILES) {
    const abs = path.join(dir, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`Upstream file missing: ${rel}`);
      continue;
    }
    const actual = sha256Utf8(lf(fs.readFileSync(abs, 'utf8')));
    if (actual !== pinned[rel]) {
      errors.push(`Upstream LF SHA-256 mismatch for ${rel}: expected ${pinned[rel]}, got ${actual}`);
    }
    verified[rel] = actual;
  }
  return verified;
}

export function validateTuHoaPhiTinhPackage({
  repoRoot = DEFAULT_ROOT,
  upstreamDir = null,
  methodologyData = null,
  specsData = null,
  readmeText = null,
} = {}) {
  const errors = [];
  const root = path.resolve(repoRoot);

  let methodology = methodologyData;
  if (methodology === null) {
    const abs = path.join(root, METHODOLOGY_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${METHODOLOGY_PATH}`], summary: null };
    const raw = fs.readFileSync(abs, 'utf8');
    checkFileCleanliness(raw, METHODOLOGY_PATH, errors);
    try {
      methodology = JSON.parse(raw);
    } catch (err) {
      return { valid: false, errors: [`Invalid JSON in ${METHODOLOGY_PATH}: ${err.message}`], summary: null };
    }
  }

  let specs = specsData;
  if (specs === null) {
    const abs = path.join(root, SPECS_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${SPECS_PATH}`], summary: null };
    const raw = fs.readFileSync(abs, 'utf8');
    checkFileCleanliness(raw, SPECS_PATH, errors);
    try {
      specs = JSON.parse(raw);
    } catch (err) {
      return { valid: false, errors: [`Invalid JSON in ${SPECS_PATH}: ${err.message}`], summary: null };
    }
  }

  let readme = readmeText;
  if (readme === null) {
    const abs = path.join(root, README_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${README_PATH}`], summary: null };
    readme = fs.readFileSync(abs, 'utf8');
  }

  if (methodology?.schema !== 'b3.tu-hoa-phi-tinh-methodology/1') {
    errors.push(`Unexpected methodology schema: ${methodology?.schema}`);
  }
  if (specs?.schema !== 'b3.inert-layer3-specifications/1') {
    errors.push(`Unexpected specs schema: ${specs?.schema}`);
  }

  validateTopGovernance(methodology, 'methodology', errors);
  validateTopGovernance(specs, 'specs', errors);
  errors.push(...validateReadmeContent(readme, { repoRoot: root, readmePath: README_PATH }));

  const nguHoDonStates = verifyNguHoDonAndGaps(methodology, errors);
  const tuHoaProfiles = verifyTuHoaProfilesAndAuthority(methodology, specs, root, errors);
  const laiNhanStems = verifyLaiNhanCungProof(methodology, specs, errors);
  verifySchoolsAndSpecsStructure(methodology, specs, root, errors);

  const upstreamFilesVerified = upstreamDir
    ? verifyUpstreamStaticDigests(upstreamDir, methodology, errors)
    : null;

  return {
    valid: errors.length === 0,
    errors,
    summary: {
      mode: upstreamDir ? 'offline-plus-static-upstream' : 'offline-clean-checkout',
      baselineCommit: methodology?.baselineCommit ?? null,
      nguHoDonStates,
      tuHoaProfiles,
      laiNhanStems,
      schemas: Object.keys(specs?.schemas ?? {}).filter((k) => k !== 'epistemicClass').length,
      pureFunctions: specs?.pureFunctionSpecs?.length ?? 0,
      negativeCases: specs?.negativeSpecCases?.length ?? 0,
      sourceAuthentication: methodology?.sourceAuthentication ?? null,
      rights: methodology?.rights ?? null,
      editorialRelease: methodology?.editorialRelease ?? null,
      temporalActivation: methodology?.temporalActivation ?? null,
      expertVerified: methodology?.expertVerified ?? null,
      upstreamFilesVerified,
    },
  };
}

function parseCliArgs(argv) {
  let upstreamDir = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--upstream' && argv[i + 1]) {
      upstreamDir = argv[++i];
      continue;
    }
    throw new Error('Usage: node scripts/research/validate-tu-hoa-phi-tinh-specs.mjs [--upstream <dir>]');
  }
  return { upstreamDir };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { upstreamDir } = parseCliArgs(process.argv.slice(2));
    const result = validateTuHoaPhiTinhPackage({ repoRoot: DEFAULT_ROOT, upstreamDir });
    if (!result.valid) {
      console.error('tu-hoa-phi-tinh-temporal-v1 validation FAILED:');
      for (const err of result.errors) console.error(`  - ${err}`);
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify(result.summary, null, 2));
    }
  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;
  }
}
