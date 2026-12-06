// Deterministic validator for docs/engineering/classical-source-research/cross-school-comparative-v1/.
// Never executes upstream code or evaluates unverified external claims as classical authority.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKAGE_DIR = 'docs/engineering/classical-source-research/cross-school-comparative-v1';
export const DISPUTES_JSON_PATH = `${PACKAGE_DIR}/cross-school-disputes.json`;
export const README_MD_PATH = `${PACKAGE_DIR}/README.md`;
export const UPSTREAM_REPO = 'Renhuai123/ziwei-doushu';
export const UPSTREAM_COMMIT = 'd4ae2ac231a47146d9e2801fc9a017d712cb3289';

export const ALLOWED_EVIDENCE_CLASSES = Object.freeze([
  'B3_VERIFIED_REPO_FACT',
  'INSPECTED_EXTERNAL_CODE',
  'PRIMARY_OR_PUBLISHED_SCHOOL_REF',
  'UNRESOLVED_OR_UNVERIFIED_SECONDARY',
]);

export const ALLOWED_CONSENSUS_STATUSES = Object.freeze([
  'DISPUTED',
  'SPLIT_WITH_SHARED_CORE',
  'SCHOOL_SPECIFIC',
]);

export const EXPECTED_PROFILES = Object.freeze([
  'nam_phai_quanshu',
  'trung_chau',
  'bac_phai',
  'vn_tam_hop',
  'software_modern_comparators',
]);

export const EXPECTED_AXES = Object.freeze([
  { axisNumber: 1, axisId: 'menh_than_cuc', minSubtopics: 5 },
  { axisNumber: 2, axisId: 'main_supporting_combinations', minSubtopics: 5 },
  { axisNumber: 3, axisId: 'cat_hung_conditions_exceptions', minSubtopics: 3 },
  { axisNumber: 4, axisId: 'tuan_triet_sat_giai', minSubtopics: 2 },
  { axisNumber: 5, axisId: 'phuc_tai_quan_tam_phuong_vcd', minSubtopics: 2 },
  { axisNumber: 6, axisId: 'classical_formations_predicates', minSubtopics: 6 },
  { axisNumber: 7, axisId: 'temporal_rules_m7', minSubtopics: 3 },
]);

export const EXPECTED_DECISION_IDS = Object.freeze([
  'D-1',
  'D-2',
  'D-3',
  'D-4',
  'D-5',
  'D-6',
  'D-7',
  'D-8',
  'D-8a',
  'P2-SETS',
  'SP-01',
  'P7-T01',
  'OD-CALC-LH-01',
  'schoolProfile.js',
  'tuviRules.mjs',
]);

export const EXPECTED_SCHOOL_CONFIG_SWITCHES = Object.freeze([
  'brightnessSchool',
  'gengYearSihua',
  'tianmaSchool',
  'tiankongSchool',
  'jiekongSchool',
  'kuiyueSchool',
  'tianshiTianshang',
  'changshengSchool',
  'lateZishi',
  'leapMonth',
]);

const FORBIDDEN_EVAL_TOKENS = new Set([
  'score',
  'scores',
  'weight',
  'weights',
  'points',
  'point',
  'confidence',
  'rank',
  'ranks',
  'ranking',
  'percentage',
  'percentages',
  'pct',
]);

const FORBIDDEN_NUMERIC_EVAL_TOKENS = new Set([
  ...FORBIDDEN_EVAL_TOKENS,
  'rating',
  'ratings',
  'strength',
  'probability',
  'prob',
]);

const SCHOOL_POSITION_KEYS = Object.freeze([
  'nam_phai_quanshu',
  'trung_chau',
  'bac_phai',
  'vn_tam_hop',
  'software_comparators',
]);

const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function findForbiddenEvaluativeFields(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findForbiddenEvaluativeFields(item, `${currentPath}[${index}]`, out));
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const tokens = splitIdentifierTokens(key);
      const childPath = `${currentPath}.${key}`;
      if (tokens.some((tok) => FORBIDDEN_EVAL_TOKENS.has(tok))) {
        out.push(`Forbidden evaluative key at ${childPath}`);
      } else if (typeof child === 'number' && tokens.some((tok) => FORBIDDEN_NUMERIC_EVAL_TOKENS.has(tok))) {
        out.push(`Forbidden evaluative numeric value at ${childPath}`);
      }
      findForbiddenEvaluativeFields(child, childPath, out);
    }
  }
  return out;
}

export function isSafeRepoRelPath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\') || /^[a-zA-Z]:/.test(relPath) || relPath.includes('://')) {
    return false;
  }
  const normalized = relPath.replaceAll('\\', '/');
  if (normalized.split('/').some((seg) => seg === '..' || seg === '')) return false;
  return true;
}

export function collectCitedB3RepoPaths(data) {
  const refs = new Set();
  const addAll = (arr) => {
    if (!Array.isArray(arr)) return;
    for (const item of arr) {
      if (typeof item === 'string') refs.add(item);
    }
  };
  addAll(data?.b3BaselineFilesCited);
  for (const profile of data?.traditionProfiles ?? []) addAll(profile?.b3RepoRefs);
  for (const axis of data?.comparativeAxes ?? []) {
    for (const subtopic of axis?.subtopics ?? []) addAll(subtopic?.b3RepoRefs);
  }
  for (const decision of data?.b3DomainDecisionCrosswalk ?? []) addAll(decision?.b3RepoRefs);
  addAll(data?.externalSchoolConfigCrosswalk?.b3ComparisonFiles);
  for (const sw of data?.externalSchoolConfigCrosswalk?.switches ?? []) addAll(sw?.b3RepoRefs);
  return [...refs];
}

export function assertLfOnly(text, label, errors) {
  if (text.includes('\r')) {
    errors.push(`${label} must use LF (\\n) line endings, found CR (\\r)`);
  }
}

export function validateReadmeLinks(readmeText, { repoRoot, readmePath = README_MD_PATH } = {}) {
  const errors = [];
  assertLfOnly(readmeText, readmePath, errors);
  if (/file:\/\//i.test(readmeText)) {
    errors.push(`${readmePath} contains forbidden machine-local file:// link`);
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
      const lineCount = fs.readFileSync(resolved, 'utf8').split('\n').length;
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

function validateSubtopic(subtopic, axisId, errors) {
  const prefix = `comparativeAxes[${axisId}].subtopics[${subtopic?.topicId ?? 'unknown'}]`;
  if (!isNonEmptyString(subtopic?.topicId)) errors.push(`${prefix}: missing topicId`);
  if (!isNonEmptyString(subtopic?.topic)) errors.push(`${prefix}: missing topic`);

  if (!ALLOWED_CONSENSUS_STATUSES.includes(subtopic?.consensusStatus)) {
    errors.push(`${prefix}: invalid or consensus-inventing consensusStatus "${subtopic?.consensusStatus}"`);
  }

  if (!Array.isArray(subtopic?.evidenceClassesPresent) || subtopic.evidenceClassesPresent.length === 0) {
    errors.push(`${prefix}: evidenceClassesPresent must be a non-empty array`);
  } else {
    for (const cls of subtopic.evidenceClassesPresent) {
      if (!ALLOWED_EVIDENCE_CLASSES.includes(cls)) {
        errors.push(`${prefix}: invalid evidenceClass "${cls}"`);
      }
    }
  }

  const positions = subtopic?.positionsBySchool;
  if (!positions || typeof positions !== 'object' || Array.isArray(positions)) {
    errors.push(`${prefix}: missing positionsBySchool object`);
  } else {
    for (const schoolKey of SCHOOL_POSITION_KEYS) {
      const pos = positions[schoolKey];
      if (!pos || typeof pos !== 'object' || !isNonEmptyString(pos.summary)) {
        errors.push(`${prefix}.positionsBySchool.${schoolKey}: missing summary`);
      }
      if (!ALLOWED_EVIDENCE_CLASSES.includes(pos?.evidenceClass)) {
        errors.push(`${prefix}.positionsBySchool.${schoolKey}: invalid evidenceClass "${pos?.evidenceClass}"`);
      }
    }
  }

  if (!Array.isArray(subtopic?.disputedBetweenSchools) || subtopic.disputedBetweenSchools.length === 0) {
    errors.push(`${prefix}: disputedBetweenSchools must be non-empty to preserve disagreements`);
  } else {
    for (const d of subtopic.disputedBetweenSchools) {
      if (!isNonEmptyString(d?.disputeId) || !Array.isArray(d?.parties) || d.parties.length < 2 || !isNonEmptyString(d?.summary)) {
        errors.push(`${prefix}: malformed disputedBetweenSchools entry`);
      }
      if (!ALLOWED_EVIDENCE_CLASSES.includes(d?.evidenceClass)) {
        errors.push(`${prefix}: invalid evidenceClass on dispute "${d?.disputeId}"`);
      }
    }
  }

  if (!Array.isArray(subtopic?.preservedDisagreements) || subtopic.preservedDisagreements.length === 0 || !subtopic.preservedDisagreements.every(isNonEmptyString)) {
    errors.push(`${prefix}: preservedDisagreements must be a non-empty array of strings`);
  }

  if (!Array.isArray(subtopic?.unverifiedOrOpenFlags)) {
    errors.push(`${prefix}: unverifiedOrOpenFlags must be an array`);
  }

  if (!subtopic?.b3Impact || !isNonEmptyString(subtopic.b3Impact.summary) || subtopic.b3Impact.evidenceClass !== 'B3_VERIFIED_REPO_FACT') {
    errors.push(`${prefix}: b3Impact must carry summary and evidenceClass B3_VERIFIED_REPO_FACT`);
  }

  if (!Array.isArray(subtopic?.b3RepoRefs) || subtopic.b3RepoRefs.length === 0) {
    errors.push(`${prefix}: b3RepoRefs must be a non-empty array`);
  }
}

export function verifyLiveB3RepoFiles(data, repoRoot) {
  const errors = [];
  const readUtf8 = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8');
  const readJson = (rel) => JSON.parse(readUtf8(rel));

  const schoolProfileText = readUtf8('backend/src/engine/schoolProfile.js');
  for (const snippet of [
    "id: 'vn-tam-hop-default'",
    "chuMenhBy: 'yearChi'",
    "chuThanNgo: 'Linh Tinh'",
    'thienThuongSwap: false',
    "luuHaTable: 't1-tan-bien-8-31'",
    "tyHour: 'keepSolarDate'",
    "leapMonth: 'day15'",
  ]) {
    if (!schoolProfileText.includes(snippet)) {
      errors.push(`Live schoolProfile.js mismatch: missing "${snippet}"`);
    }
  }

  const variantsDoc = readUtf8('docs/tuvi/TU_VI_SCHOOL_VARIANTS.md');
  for (const snippet of ['vn-tam-hop-default', 'OD-CALC-LH-01', 'Canh, Khoa', 'Tân, Quyền', 'Nhâm, Khoa']) {
    if (!variantsDoc.includes(snippet)) {
      errors.push(`Live TU_VI_SCHOOL_VARIANTS.md mismatch: missing "${snippet}"`);
    }
  }

  const v3Runtime = readUtf8('backend/src/knowledge/v3Release/v3Runtime.js');
  if (!v3Runtime.includes("V3_DOMAIN_AUTHORITY_BASE='57eee2073cd44fc8c19cfb8aad15f92f2804af3f'")) {
    errors.push('Live v3Runtime.js V3_DOMAIN_AUTHORITY_BASE mismatch');
  }
  if (!v3Runtime.includes("V3_DOMAIN_AUTHORITY_V2_BASE='e66d483bd6d244bee657a0181f06be2f9faf6b64'")) {
    errors.push('Live v3Runtime.js V3_DOMAIN_AUTHORITY_V2_BASE mismatch');
  }

  const p2Br = readJson('docs/planning/adoption/v2/P2-BR.adoption.v2.json');
  if (p2Br.status !== 'ADOPTED' || p2Br.decisionRef?.decisionId !== 'P2-DFR-BR/1') {
    errors.push('Live P2-BR.adoption.v2.json state mismatch');
  }

  const d3 = readJson('docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json');
  if (d3.status !== 'DELEGATED_DECISION_RECORDED' || !d3.scope?.decisionKeys?.includes('MDC-D3/1#L-10')) {
    errors.push('Live M3-D3.ai-delegated.v2.json mismatch');
  }

  const d1d6 = readJson('docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json');
  if (d1d6.status !== 'DELEGATED_DECISION_RECORDED' || !d1d6.scope?.decisionKeys?.includes('MDC-D1-D6/1#D1')) {
    errors.push('Live M3-D1-D6.ai-delegated.v2.json mismatch');
  }

  const p2Sets = readJson('docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json');
  if (p2Sets.status !== 'DELEGATED_DECISION_RECORDED' || !p2Sets.scope?.decisionKeys?.includes('MDC-P2SETS/1#P2-KONG')) {
    errors.push('Live P2-SETS.ai-delegated.v2.json mismatch');
  }

  for (const file of ['docs/planning/adoption/M3-D8.adoption.json', 'docs/planning/adoption/M3-D8A.adoption.json']) {
    if (readJson(file).status !== 'ADOPTED') errors.push(`Live ${file} is not ADOPTED`);
  }

  const khoiMap = readJson('backend/src/data/khoiMap.json');
  const vietMap = readJson('backend/src/data/vietMap.json');
  if (khoiMap['6'] !== 2 || vietMap['6'] !== 8 || khoiMap['7'] !== 7 || vietMap['7'] !== 3 || khoiMap['2'] !== 12 || vietMap['2'] !== 10) {
    errors.push('Live khoiMap.json / vietMap.json stem expectations mismatch');
  }

  const tuHoaMap = readJson('backend/src/data/tuHoaMap.json');
  if (JSON.stringify(tuHoaMap['6']) !== JSON.stringify(['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'])
    || JSON.stringify(tuHoaMap['8']) !== JSON.stringify(['Thiên Lương', 'Tử Vi', 'Tả Phù', 'Vũ Khúc'])) {
    errors.push('Live tuHoaMap.json GYWYT/Nhâm Tả Phù expectations mismatch');
  }

  const starStatus = readJson('backend/src/data/starStatus.json');
  if (Object.keys(starStatus).length !== 22) {
    errors.push(`Live starStatus.json row count mismatch: expected 22 (14+8), got ${Object.keys(starStatus).length}`);
  }

  const d5File = readUtf8('backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js');
  if (!d5File.includes('D5-B/v1-narrow') || !d5File.includes('D5_NOT_ADOPTED')) {
    errors.push('Live d5VoChinhDieu.js mismatch');
  }

  const t01Doc = readUtf8('docs/planning/OD_P7_T01_SCOPE_DECISION.md');
  if (!t01Doc.includes('SCOPE_APPROVED_CONTRACT_PENDING') || !t01Doc.includes('LUU_THAI_TUE')) {
    errors.push('Live OD_P7_T01_SCOPE_DECISION.md mismatch');
  }

  const tuviRules = readUtf8('backend/src/engine/tuviRules.mjs');
  if (!tuviRules.includes('if (lunarDay < 15) return lunarMonth;')) {
    errors.push('Live tuviRules.mjs resolveAnSaoMonth lunarDay < 15 boundary mismatch');
  }

  // Ensure the crosswalk entries reflect the verified live states.
  const crosswalkById = new Map((data.b3DomainDecisionCrosswalk ?? []).map((item) => [item.id, item]));
  if (!String(crosswalkById.get('D-1')?.state).includes('ADOPTED') || !String(crosswalkById.get('D-6')?.state).includes('ADOPTED')) {
    errors.push('Crosswalk D-1 / D-6 must reflect adopted AUTHORITY_V2 records');
  }
  if (!String(crosswalkById.get('D-5')?.state).includes('INERT') || !String(crosswalkById.get('SP-01')?.state).includes('REFUSED')) {
    errors.push('Crosswalk D-5 / SP-01 state mismatch');
  }
  if (!String(crosswalkById.get('P7-T01')?.state).includes('SCOPE_APPROVED_CONTRACT_PENDING')) {
    errors.push('Crosswalk P7-T01 state mismatch');
  }
  for (const draftId of ['D-2', 'D-4', 'D-7']) {
    if (!String(crosswalkById.get(draftId)?.state).includes('DRAFT_PENDING_OWNER_ADOPTION')) {
      errors.push(`Crosswalk ${draftId} must remain DRAFT_PENDING_OWNER_ADOPTION`);
    }
  }

  const leapSwitch = (data.externalSchoolConfigCrosswalk?.switches ?? []).find((s) => s.switchKey === 'leapMonth');
  if (leapSwitch?.b3HybridAlignment !== 'DIVERGES_ON_DAY_15_BOUNDARY') {
    errors.push('leapMonth crosswalk must record DIVERGES_ON_DAY_15_BOUNDARY (tuviRules.mjs lunarDay < 15 vs upstream > 15)');
  }

  return errors;
}

export function validateDisputesData(data, { repoRoot = DEFAULT_ROOT, checkDiskPaths = true, checkLiveRepo = true } = {}) {
  const errors = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['Root document must be a JSON object'];
  }

  if (data.schema !== 'b3.cross-school-disputes/1') {
    errors.push(`Unexpected schema: ${data.schema}`);
  }
  if (data.sourceAuthentication !== 'UNRESOLVED') {
    errors.push(`sourceAuthentication must be "UNRESOLVED", got "${data.sourceAuthentication}"`);
  }
  if (data.rights !== 'UNRESOLVED') {
    errors.push(`rights must be "UNRESOLVED", got "${data.rights}"`);
  }
  if (data.editorialRelease !== 'WITHHELD') {
    errors.push(`editorialRelease must be "WITHHELD", got "${data.editorialRelease}"`);
  }

  // Forbidden evaluative numeric scoring keys/fields anywhere in the document.
  errors.push(...findForbiddenEvaluativeFields(data));

  // Evidence taxonomy check.
  for (const cls of ALLOWED_EVIDENCE_CLASSES) {
    if (!isNonEmptyString(data.evidenceTaxonomy?.[cls])) {
      errors.push(`evidenceTaxonomy missing description for ${cls}`);
    }
  }

  // 5 tradition profiles check.
  const profiles = data.traditionProfiles;
  if (!Array.isArray(profiles) || profiles.length !== EXPECTED_PROFILES.length) {
    errors.push(`traditionProfiles must contain exactly ${EXPECTED_PROFILES.length} profiles`);
  } else {
    const seen = new Set();
    for (const profile of profiles) {
      if (!isNonEmptyString(profile?.id) || seen.has(profile.id)) {
        errors.push(`Duplicate or missing traditionProfile id: ${profile?.id}`);
      } else {
        seen.add(profile.id);
      }
      if (!Array.isArray(profile?.sources) || profile.sources.length === 0) {
        errors.push(`traditionProfile ${profile?.id} must list sources`);
      } else {
        for (const s of profile.sources) {
          if (!isNonEmptyString(s?.citation) || !ALLOWED_EVIDENCE_CLASSES.includes(s?.evidenceClass)) {
            errors.push(`traditionProfile ${profile?.id} source missing citation or valid evidenceClass`);
          }
        }
      }
      if (!Array.isArray(profile?.b3RepoRefs) || profile.b3RepoRefs.length === 0) {
        errors.push(`traditionProfile ${profile?.id} must list b3RepoRefs`);
      }
    }
    for (const expectedId of EXPECTED_PROFILES) {
      if (!seen.has(expectedId)) errors.push(`Missing required traditionProfile: ${expectedId}`);
    }
  }

  // 7 axes and 26 subtopics check.
  const axes = data.comparativeAxes;
  if (!Array.isArray(axes) || axes.length !== EXPECTED_AXES.length) {
    errors.push(`comparativeAxes must contain exactly ${EXPECTED_AXES.length} axes`);
  } else {
    const seenTopicIds = new Set();
    let totalSubtopics = 0;
    for (const expected of EXPECTED_AXES) {
      const axis = axes.find((a) => a.axisId === expected.axisId && a.axisNumber === expected.axisNumber);
      if (!axis) {
        errors.push(`Missing required axis ${expected.axisNumber}: ${expected.axisId}`);
        continue;
      }
      if (!isNonEmptyString(axis.title)) {
        errors.push(`Axis ${expected.axisId} missing title`);
      }
      if (!Array.isArray(axis.subtopics) || axis.subtopics.length !== expected.minSubtopics) {
        errors.push(`Axis ${expected.axisId} expected ${expected.minSubtopics} subtopics, got ${axis.subtopics?.length ?? 0}`);
        continue;
      }
      for (const subtopic of axis.subtopics) {
        totalSubtopics += 1;
        if (seenTopicIds.has(subtopic?.topicId)) {
          errors.push(`Duplicate topicId: ${subtopic?.topicId}`);
        } else {
          seenTopicIds.add(subtopic?.topicId);
        }
        validateSubtopic(subtopic, axis.axisId, errors);
      }
    }
    if (totalSubtopics !== 26) {
      errors.push(`Expected 26 total subtopics across 7 axes, got ${totalSubtopics}`);
    }
  }

  // B3 domain decision & engine crosswalk check.
  const decisions = data.b3DomainDecisionCrosswalk;
  if (!Array.isArray(decisions)) {
    errors.push('b3DomainDecisionCrosswalk must be an array');
  } else {
    const decisionIds = new Set();
    for (const item of decisions) {
      if (!isNonEmptyString(item?.id) || decisionIds.has(item.id)) {
        errors.push(`Duplicate or missing decision crosswalk id: ${item?.id}`);
      } else {
        decisionIds.add(item.id);
      }
      if (!isNonEmptyString(item?.state) || !isNonEmptyString(item?.crossSchoolBoundaryEnforced)) {
        errors.push(`Decision crosswalk ${item?.id} missing state or crossSchoolBoundaryEnforced`);
      }
      if (item?.evidenceClass !== 'B3_VERIFIED_REPO_FACT') {
        errors.push(`Decision crosswalk ${item?.id} must have evidenceClass B3_VERIFIED_REPO_FACT`);
      }
      if (!Array.isArray(item?.b3RepoRefs) || item.b3RepoRefs.length === 0) {
        errors.push(`Decision crosswalk ${item?.id} must have non-empty b3RepoRefs`);
      }
    }
    for (const expectedId of EXPECTED_DECISION_IDS) {
      if (!decisionIds.has(expectedId)) errors.push(`Missing required B3 decision/engine crosswalk entry: ${expectedId}`);
    }
  }

  // Renhuai123/ziwei-doushu 10-switch SchoolConfig crosswalk check.
  const ext = data.externalSchoolConfigCrosswalk;
  if (!ext || ext.upstreamRepo !== UPSTREAM_REPO || ext.upstreamCommit !== UPSTREAM_COMMIT || ext.evidenceClass !== 'INSPECTED_EXTERNAL_CODE') {
    errors.push('externalSchoolConfigCrosswalk must pin Renhuai123/ziwei-doushu@d4ae2ac231a47146d9e2801fc9a017d712cb3289 as INSPECTED_EXTERNAL_CODE');
  } else {
    const switches = ext.switches;
    if (!Array.isArray(switches) || switches.length !== EXPECTED_SCHOOL_CONFIG_SWITCHES.length) {
      errors.push(`externalSchoolConfigCrosswalk.switches must enumerate all ${EXPECTED_SCHOOL_CONFIG_SWITCHES.length} SchoolConfig switches`);
    } else {
      const seenKeys = new Set();
      for (const sw of switches) {
        if (!isNonEmptyString(sw?.switchKey) || seenKeys.has(sw.switchKey)) {
          errors.push(`Duplicate or missing SchoolConfig switchKey: ${sw?.switchKey}`);
        } else {
          seenKeys.add(sw.switchKey);
        }
        if (!Array.isArray(sw?.externalOptions) || sw.externalOptions.length < 2 || !isNonEmptyString(sw?.b3RuntimeBehavior)) {
          errors.push(`SchoolConfig switch ${sw?.switchKey} missing options or b3RuntimeBehavior`);
        }
        if (!Array.isArray(sw?.b3RepoRefs) || sw.b3RepoRefs.length === 0) {
          errors.push(`SchoolConfig switch ${sw?.switchKey} missing b3RepoRefs`);
        }
      }
      for (const expectedKey of EXPECTED_SCHOOL_CONFIG_SWITCHES) {
        if (!seenKeys.has(expectedKey)) errors.push(`Missing SchoolConfig switch: ${expectedKey}`);
      }
    }
  }

  // Verify every cited B3 repository path exists on disk.
  if (checkDiskPaths) {
    const allRefs = collectCitedB3RepoPaths(data);
    if (allRefs.length === 0) errors.push('No B3 repository references cited');
    for (const relPath of allRefs) {
      if (!isSafeRepoRelPath(relPath)) {
        errors.push(`Unsafe or non-relative B3 repo path: ${relPath}`);
        continue;
      }
      const absPath = path.resolve(repoRoot, relPath);
      if (!fs.existsSync(absPath)) {
        errors.push(`Referenced B3 repository file does not exist on disk: ${relPath}`);
      }
    }
  }

  if (checkDiskPaths && checkLiveRepo) {
    errors.push(...verifyLiveB3RepoFiles(data, repoRoot));
  }

  return errors;
}

export function validateRepository(repoRoot = DEFAULT_ROOT) {
  const errors = [];
  const jsonAbs = path.join(repoRoot, DISPUTES_JSON_PATH);
  const readmeAbs = path.join(repoRoot, README_MD_PATH);

  if (!fs.existsSync(jsonAbs)) {
    return { valid: false, errors: [`Missing ${DISPUTES_JSON_PATH}`] };
  }
  if (!fs.existsSync(readmeAbs)) {
    return { valid: false, errors: [`Missing ${README_MD_PATH}`] };
  }

  const rawJson = fs.readFileSync(jsonAbs, 'utf8');
  assertLfOnly(rawJson, DISPUTES_JSON_PATH, errors);
  let data;
  try {
    data = JSON.parse(rawJson);
  } catch (err) {
    return { valid: false, errors: [`Invalid JSON in ${DISPUTES_JSON_PATH}: ${err.message}`] };
  }

  errors.push(...validateDisputesData(data, { repoRoot, checkDiskPaths: true, checkLiveRepo: true }));

  const readmeText = fs.readFileSync(readmeAbs, 'utf8');
  errors.push(...validateReadmeLinks(readmeText, { repoRoot, readmePath: README_MD_PATH }));

  return {
    valid: errors.length === 0,
    errors,
    summary: {
      schema: data.schema,
      baselineCommit: data.baselineCommit,
      profiles: data.traditionProfiles?.length ?? 0,
      axes: data.comparativeAxes?.length ?? 0,
      subtopics: (data.comparativeAxes ?? []).reduce((n, a) => n + (a.subtopics?.length ?? 0), 0),
      b3Decisions: data.b3DomainDecisionCrosswalk?.length ?? 0,
      schoolConfigSwitches: data.externalSchoolConfigCrosswalk?.switches?.length ?? 0,
      citedB3PathsChecked: collectCitedB3RepoPaths(data).length,
      sourceAuthentication: data.sourceAuthentication,
      rights: data.rights,
      editorialRelease: data.editorialRelease,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = validateRepository(DEFAULT_ROOT);
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}
