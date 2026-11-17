#!/usr/bin/env node
// Deterministic offline validator for classical-formations-predicates-v2.
// Recomputes all 161 committed source-span SHA-256 digests, enforces epistemic locks and
// quarantine/non-evaluative rules, re-casts all 84 real B3 charts through convertB3/calculateTuVi/normalizeChart,
// runs all 30 synthetic formationsV3 AST evaluations, and executes all 10 exhaustive combinatorial impossibility proofs.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const PACKAGE_DIR = 'docs/engineering/classical-source-research/classical-formations-predicates-v2';
export const DEFAULT_SPECS_PATH = `${PACKAGE_DIR}/formation-predicate-specs.json`;
export const DEFAULT_WITNESSES_PATH = `${PACKAGE_DIR}/formation-chart-witnesses.json`;
export const DEFAULT_README_PATH = `${PACKAGE_DIR}/README.md`;
export const COMBINATION_RESEARCH_PATH = 'docs/knowledge/combination-research.json';

export const EXPECTED_SPECS_SCHEMA = 'b3.classical-formations-predicates/2';
export const EXPECTED_WITNESSES_SCHEMA = 'b3.classical-formation-chart-witnesses/2';
export const EXPECTED_PACKAGE_ID = 'classical-formations-predicates-v2';

export const FORBIDDEN_EVAL_TOKENS = Object.freeze([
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
  'percent',
  'pct',
  'ratio',
  'rate',
  'rates',
  'rating',
  'ratings',
  'strength',
  'probability',
  'prob'
]);
const FORBIDDEN_TOKEN_SET = new Set(FORBIDDEN_EVAL_TOKENS);

const EXPECTED_GOVERNANCE = Object.freeze({
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  editorialRelease: 'WITHHELD',
  promotedToCatalog: false,
  expertVerified: false
});
const EXPECTED_TOP_GOVERNANCE = Object.freeze({
  ...EXPECTED_GOVERNANCE,
  sourceFidelity: 'NOT_REVIEWED',
  traditionalValidation: 'NONE'
});
const DENIED_TRUE_FLAGS = new Set([
  'promotedToCatalog',
  'expertVerified',
  'bookVerified',
  'authenticated',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource'
]);

const QUARANTINE_PATTERNS = Object.freeze([
  { label: 'lib/nihai', regex: /lib\/nihai/i },
  { label: 'docs/tianji-ziwei', regex: /docs\/tianji-ziwei/i },
  { label: 'ni_quote', regex: /ni_quote/i },
  { label: '.jsonl.zst', regex: /year-[^"'\s]*\.jsonl\.zst|\.jsonl\.zst/i },
  { label: '心一堂', regex: /心一堂/ },
  { label: 'shixingji', regex: /shixingji/i },
  { label: 'lib/classics/data', regex: /lib\/classics\/data/i }
]);

const EXPECTED_CONFLICT_GROUPS = Object.freeze([
  'combo_05', 'combo_07', 'combo_11', 'combo_12', 'combo_26', 'combo_34', 'combo_38', 'combo_48', 'combo_55'
]);
const EXPECTED_EXTENSION_PREFIXES = Object.freeze([
  'than_anchor',
  'sole_major',
  'co_host_any_palace',
  'birth_stem',
  'birth_time',
  'gender',
  'relative_offset_branch',
  'tu_hoa_on_star',
  'palace_co_residence',
  'temporal_limit'
]);
const EXPECTED_PROOF_IDS = Object.freeze([
  'PROOF-01-dinggui-27',
  'PROOF-02-dingfu-04',
  'PROOF-03-dingpin-07-literal',
  'PROOF-04-combo-42-w1-flanks',
  'PROOF-05-combo-30-default',
  'PROOF-06-combo-56-same',
  'PROOF-07-combo-04-miao',
  'PROOF-08-dingfu-03-rev',
  'PROOF-09-V05-V38A-Suu',
  'PROOF-10-V48-all-an'
]);

const ALLOWED_UNENCODED_DISPOSITIONS = new Set([
  'SAFE_GATED_ON_EXISTING_CONTRACT',
  'DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE',
  'UNSUPPORTED_OR_DEPRECATE'
]);
const ALLOWED_W1_DISPOSITIONS = new Set([
  'SAFE_PURE_GEOMETRY_NOW',
  'SAFE_GATED_ON_EXISTING_CONTRACT',
  'DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE',
  'ASTRONOMICALLY_UNREACHABLE',
  'TEMPORAL_GATED_ON_D7'
]);

const normalizeLf = (text) => String(text).replace(/\r\n/g, '\n');
const sha256Hex = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;

let runtimeCache = null;
async function loadLiveRuntime(root) {
  if (runtimeCache && runtimeCache.root === root) return runtimeCache.mods;
  const localAjv = path.join(root, 'backend', 'node_modules', 'ajv', 'package.json');
  if (!fs.existsSync(localAjv)) {
    try {
      const commonGitDir = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim();
      const mainRoot = path.resolve(root, commonGitDir, '..');
      const commonAjv = path.join(mainRoot, 'backend', 'node_modules', 'ajv', 'package.json');
      if (fs.existsSync(commonAjv)) {
        const commonBase = pathToFileURL(path.join(mainRoot, 'backend', 'package.json')).href;
        const hookSrc = `export async function resolve(specifier, context, nextResolve) {
          try { return await nextResolve(specifier, context); }
          catch (err) {
            if (err && err.code === 'ERR_MODULE_NOT_FOUND' && !specifier.startsWith('.') && !specifier.startsWith('/') && !specifier.startsWith('node:') && !specifier.startsWith('file:')) {
              return nextResolve(specifier, { ...context, parentURL: ${JSON.stringify(commonBase)} });
            }
            throw err;
          }
        }`;
        register(`data:text/javascript;base64,${Buffer.from(hookSrc).toString('base64')}`);
      }
    } catch {
      // Fall through to standard ESM import if git common dir is unavailable.
    }
  }
  const imp = (rel) => import(pathToFileURL(path.join(root, rel)).href);
  const [calMod, tuviMod, normMod, hourMod, defMod, cat1Mod, factsMod, evalMod] = await Promise.all([
    imp('backend/src/calendar/b3Calendar.js'),
    imp('backend/src/engine/tuviRules.mjs'),
    imp('backend/src/engine/normalizeChart.js'),
    imp('backend/src/engine/hourBranch.js'),
    imp('backend/src/knowledge/semantics/formationsV3/definitions.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogV1.js'),
    imp('backend/src/knowledge/semantics/formationsV3/chartFacts.js'),
    imp('backend/src/knowledge/semantics/formationsV3/evaluate.js')
  ]);
  const mods = {
    convertB3: calMod.convertB3,
    calculateTuVi: tuviMod.calculateTuVi,
    normalizeChart: normMod.normalizeChart,
    hourBranchIndex: hourMod.hourBranchIndex,
    validateFormationDefinition: defMod.validateFormationDefinition,
    TRUSTED_FORMATION_DEFINITIONS: cat1Mod.TRUSTED_FORMATION_DEFINITIONS,
    prepareFormationChart: factsMod.prepareFormationChart,
    evaluateFormation: evalMod.evaluateFormation
  };
  runtimeCache = { root, mods };
  return mods;
}

function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

function scanTreeForForbiddenFields(value, pointer, problems) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanTreeForForbiddenFields(item, `${pointer}[${idx}]`, problems));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPtr = pointer ? `${pointer}.${key}` : key;
    const toks = splitIdentifierTokens(key);
    if (toks.some((t) => FORBIDDEN_TOKEN_SET.has(t))) {
      problems.push(`Forbidden evaluative numeric key "${key}" at ${childPtr}`);
    }
    if (DENIED_TRUE_FLAGS.has(key) && child === true) {
      problems.push(`Research record cannot set ${key}=true at ${childPtr}`);
    }
    scanTreeForForbiddenFields(child, childPtr, problems);
  }
}

function checkQuarantineStrings(text, label, problems) {
  for (const { label: qName, regex } of QUARANTINE_PATTERNS) {
    if (regex.test(text)) {
      problems.push(`${label}: contains quarantined source/string "${qName}"`);
    }
  }
}

function checkPackageFileHygiene(rawText, label, problems) {
  if (typeof rawText !== 'string') {
    problems.push(`${label}: missing text content`);
    return;
  }
  if (rawText.includes('\r')) {
    problems.push(`${label}: must use LF (\\n) line endings, found CR (\\r)`);
  }
  if (!rawText.endsWith('\n')) {
    problems.push(`${label}: must end with a single trailing LF (\\n)`);
  } else if (rawText.endsWith('\n\n')) {
    problems.push(`${label}: must not have extra trailing blank lines at EOF`);
  }
  const lines = rawText.split('\n');
  lines.forEach((line, idx) => {
    if (/[ \t]+$/.test(line)) {
      problems.push(`${label}:${idx + 1}: trailing whitespace detected`);
    }
  });
}

function validateGovernanceObject(obj, expectedMap, label, problems) {
  if (!isPlainObject(obj)) {
    problems.push(`${label}: missing governance object`);
    return;
  }
  for (const [k, exp] of Object.entries(expectedMap)) {
    if (obj[k] !== exp) {
      problems.push(`${label}: ${k} must be ${JSON.stringify(exp)}, got ${JSON.stringify(obj[k])}`);
    }
  }
}

function isSafeRepoRelativePath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\')) return false;
  if (/^[a-zA-Z]:/.test(relPath) || relPath.includes('\\')) return false;
  const parts = relPath.split('/');
  if (parts.some((seg) => !seg || seg === '.' || seg === '..')) return false;
  return true;
}

function validateSpanAnchor(anchor, label, readText, fileCache, problems) {
  let ok = true;
  const fail = (msg) => { ok = false; problems.push(msg); };
  if (!isPlainObject(anchor)) {
    fail(`${label}: anchor must be an object`);
    return false;
  }
  if (!isSafeRepoRelativePath(anchor.path)) {
    fail(`${label}: unsafe or invalid anchor path "${anchor.path}"`);
    return false;
  }
  for (const { label: qName, regex } of QUARANTINE_PATTERNS) {
    if (regex.test(anchor.path)) {
      fail(`${label}: quarantined path "${qName}" forbidden in "${anchor.path}"`);
      return false;
    }
  }
  if (!Number.isInteger(anchor.startLine) || !Number.isInteger(anchor.endLine) || anchor.startLine < 1 || anchor.endLine < anchor.startLine) {
    fail(`${label}: invalid line range [${anchor.startLine}..${anchor.endLine}] in ${anchor.path}`);
    return false;
  }
  if (!/^[a-f0-9]{64}$/.test(anchor.fileLfSha256 ?? '') || !/^[a-f0-9]{64}$/.test(anchor.spanLfSha256 ?? '')) {
    fail(`${label}: invalid SHA-256 hex digest format`);
  }
  let cached = fileCache.get(anchor.path);
  if (!cached) {
    let raw;
    try {
      raw = readText(anchor.path);
    } catch (error) {
      fail(`${label}: unreadable local witness file "${anchor.path}" (${error.message})`);
      return false;
    }
    const lf = normalizeLf(raw);
    cached = {
      fileLfSha256: sha256Hex(lf),
      lines: lf.split('\n')
    };
    fileCache.set(anchor.path, cached);
  }
  if (cached.fileLfSha256 !== anchor.fileLfSha256) {
    fail(`${label}: fileLfSha256 mismatch for "${anchor.path}" (expected ${anchor.fileLfSha256}, computed ${cached.fileLfSha256})`);
  }
  if (anchor.endLine > cached.lines.length) {
    fail(`${label}: endLine ${anchor.endLine} exceeds file length ${cached.lines.length} in "${anchor.path}"`);
    return false;
  }
  const actualSpan = cached.lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
  const actualSpanSha = sha256Hex(actualSpan);
  if (actualSpanSha !== anchor.spanLfSha256) {
    fail(`${label}: spanLfSha256 mismatch for "${anchor.path}:${anchor.startLine}-${anchor.endLine}" (expected ${anchor.spanLfSha256}, computed ${actualSpanSha})`);
  }
  if (actualSpan !== anchor.verbatimExcerpt) {
    fail(`${label}: verbatimExcerpt mismatch for "${anchor.path}:${anchor.startLine}-${anchor.endLine}"`);
  }
  return ok;
}

export function validateReadmeContent(readmeText, { repoRoot, readmePath = DEFAULT_README_PATH, existsSync = fs.existsSync, readText = (rel) => fs.readFileSync(path.join(repoRoot, rel), 'utf8') } = {}) {
  const problems = [];
  checkPackageFileHygiene(readmeText, readmePath, problems);
  checkQuarantineStrings(readmeText ?? '', readmePath, problems);
  if (typeof readmeText !== 'string') return { problems, checkedLinks: 0 };

  if (/file:\/\//i.test(readmeText)) {
    problems.push(`${readmePath}: contains forbidden machine-local file:// link`);
  }
  for (const requiredLock of ['sourceAuthentication: UNRESOLVED', 'rights: UNRESOLVED', 'editorialRelease: WITHHELD', 'promotedToCatalog: false', 'expertVerified: false']) {
    if (!readmeText.includes(requiredLock)) {
      problems.push(`${readmePath}: missing mandatory epistemic lock statement "${requiredLock}"`);
    }
  }

  const readmeAbs = path.resolve(repoRoot, readmePath);
  const readmeDir = path.dirname(readmeAbs);
  const linkPattern = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let checkedLinks = 0;
  for (const match of readmeText.matchAll(linkPattern)) {
    const rawTarget = match[1].trim();
    if (!rawTarget || /^https?:\/\//i.test(rawTarget) || rawTarget.startsWith('#')) continue;
    checkedLinks += 1;
    const [targetPath, fragment] = rawTarget.split('#');
    if (path.isAbsolute(targetPath) || /^[a-zA-Z]:/.test(targetPath)) {
      problems.push(`${readmePath}: non-relative link target "${rawTarget}"`);
      continue;
    }
    const resolved = path.resolve(readmeDir, targetPath);
    const relFromRoot = path.relative(repoRoot, resolved).replaceAll('\\', '/');
    if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
      problems.push(`${readmePath}: link escapes repository root "${rawTarget}"`);
      continue;
    }
    if (!existsSync(resolved)) {
      problems.push(`${readmePath}: broken relative link "${rawTarget}"`);
      continue;
    }
    if (fragment && /^L(\d+)(?:-L(\d+))?$/.test(fragment)) {
      const m = /^L(\d+)(?:-L(\d+))?$/.exec(fragment);
      const maxLine = Number(m[2] ?? m[1]);
      const lineCount = normalizeLf(readText(relFromRoot)).split('\n').length;
      if (maxLine > lineCount) {
        problems.push(`${readmePath}: link line anchor out of range (${rawTarget}, file has ${lineCount} lines)`);
      }
    }
  }
  if (checkedLinks === 0) {
    problems.push(`${readmePath}: must contain verified relative repository links`);
  }
  return { problems, checkedLinks };
}

export function executeCombinatorialImpossibilityProofs(readText) {
  const tuviRing = JSON.parse(readText('backend/src/data/tuviRing.json'));
  const phuRing = JSON.parse(readText('backend/src/data/phuRing.json'));
  const starStatus = JSON.parse(readText('backend/src/data/starStatus.json'));
  const locMap = JSON.parse(readText('backend/src/data/locMap.json'));
  const bsArray = JSON.parse(readText('backend/src/data/bsArray.json'));

  const majorPositions = (tuViPos) => {
    const phuPos = fix12(18 - tuViPos);
    const pos = {};
    for (let i = 0; i < 12; i++) {
      if (tuviRing[i]) pos[tuviRing[i]] = fix12(tuViPos - i);
      if (phuRing[i]) pos[phuRing[i]] = fix12(phuPos + i);
    }
    return pos;
  };

  // PROOF-01: dinggui-27 Thái Dương + Thái Âm flank Tử Vi
  let p1 = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    const flanks = new Set([fix12(tv - 1), fix12(tv + 1)]);
    if (flanks.has(m['Thái Dương']) && flanks.has(m['Thái Âm'])) p1++;
  }

  // PROOF-02: dingfu-04 Thiên Lương + Thiên Tướng both in aspect(Điền Trạch) = {+4, +6, +8}
  let p2 = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    for (let dt = 1; dt <= 12; dt++) {
      const aspect = new Set([fix12(dt + 4), fix12(dt + 6), fix12(dt + 8)]);
      if (aspect.has(m['Thiên Tướng']) && aspect.has(m['Thiên Lương'])) p2++;
    }
  }

  // PROOF-03: dingpin-07 literal all-4 Sát in Mệnh ∪ Thân under valid Sexagenary stems/branches
  const hoaStarts = { 3: 2, 7: 2, 11: 2, 9: 3, 1: 3, 5: 3, 6: 4, 10: 4, 2: 4, 12: 10, 4: 10, 8: 10 };
  const linhStarts = { 3: 4, 7: 4, 11: 4, 9: 11, 1: 11, 5: 11, 6: 11, 10: 11, 2: 11, 12: 11, 4: 11, 8: 11 };
  let p3Sexagenary = 0;
  let p3Unconstrained = 0;
  for (let can = 0; can < 10; can++) {
    const isDuong = can % 2 === 0;
    const loc = locMap[String(can)];
    const kinh = fix12(loc + 1);
    const da = fix12(loc - 1);
    for (let chi = 1; chi <= 12; chi++) {
      const sexValid = (can % 2) === ((chi - 1) % 2);
      const hs = hoaStarts[chi];
      const ls = linhStarts[chi];
      for (let month = 1; month <= 12; month++) {
        const posThang = fix12(3 + month - 1);
        for (let hour = 1; hour <= 12; hour++) {
          const menh = fix12(posThang - (hour - 1));
          const than = fix12(posThang + (hour - 1));
          const mt = new Set([menh, than]);
          for (const gender of [1, -1]) {
            const isThuan = (gender === 1 && isDuong) || (gender === -1 && !isDuong);
            const hoa = isThuan ? fix12(hs + hour - 1) : fix12(hs - hour + 1);
            const linh = isThuan ? fix12(ls - hour + 1) : fix12(ls + hour - 1);
            if (mt.has(kinh) && mt.has(da) && mt.has(hoa) && mt.has(linh)) {
              if (sexValid) p3Sexagenary += 30;
              p3Unconstrained += 30;
            }
          }
        }
      }
    }
  }

  // PROOF-04: combo_42 W1 dinggui-07 (Lương+Tướng flank Lộc) & dingfu-01 (Vũ+Lương flank Tướng)
  let p4a = 0;
  let p4b = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    for (let loc = 1; loc <= 12; loc++) {
      const locFlanks = new Set([fix12(loc - 1), fix12(loc + 1)]);
      if (locFlanks.has(m['Thiên Lương']) && locFlanks.has(m['Thiên Tướng'])) p4a++;
    }
    const tuongFlanks = new Set([fix12(m['Thiên Tướng'] - 1), fix12(m['Thiên Tướng'] + 1)]);
    if (tuongFlanks.has(m['Vũ Khúc']) && tuongFlanks.has(m['Thiên Lương'])) p4b++;
  }

  // PROOF-05: combo_30 B3 Sprint 9C default (Sun+Cự in 12,1,2 OR Moon+Cự in 6,7,8)
  let p5 = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    const sun = m['Thái Dương'];
    const moon = m['Thái Âm'];
    const cu = m['Cự Môn'];
    if ((sun === cu && [12, 1, 2].includes(cu)) || (moon === cu && [6, 7, 8].includes(cu))) p5++;
  }

  // PROOF-06: combo_56 literal co-residence of Tiểu Hao & Đại Hao
  let p6 = 0;
  const tieuIdx = bsArray.indexOf('Tiểu Hao');
  const daiIdx = bsArray.indexOf('Đại Hao');
  for (let loc = 1; loc <= 12; loc++) {
    for (const sgn of [1, -1]) {
      if (fix12(loc + sgn * tieuIdx) === fix12(loc + sgn * daiIdx)) p6++;
    }
  }

  // PROOF-07: combo_04 strict all-3 入廟 (M) in starStatus.json
  let p7 = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    const sat = m['Thất Sát'];
    const pha = m['Phá Quân'];
    const tham = m['Tham Lang'];
    for (let menh = 1; menh <= 12; menh++) {
      const th = new Set([menh, fix12(menh + 4), fix12(menh + 8)]);
      if (
        th.has(sat) && th.has(pha) && th.has(tham) &&
        starStatus['Thất Sát'][String(sat)] === 'M' &&
        starStatus['Phá Quân'][String(pha)] === 'M' &&
        starStatus['Tham Lang'][String(tham)] === 'M'
      ) {
        p7++;
      }
    }
  }

  // PROOF-08: dingfu-03 reversed direction (Lộc Tồn = prevBranch(Thiên Mã))
  let p8 = 0;
  for (let chi = 1; chi <= 12; chi++) {
    const ma = [3, 7, 11].includes(chi) ? 9 : [9, 1, 5].includes(chi) ? 3 : [6, 10, 2].includes(chi) ? 12 : 6;
    for (let can = 0; can < 10; can++) {
      if (locMap[String(can)] === fix12(ma - 1)) p8++;
    }
  }

  // PROOF-09: FD-V05A/B & FD-V38A Sửu disjunct (Thái Dương = 1 Tý && Thái Âm = 12 Hợi)
  let p9 = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    if (m['Thái Dương'] === 1 && m['Thái Âm'] === 12) p9++;
  }

  // PROOF-10: FD-V48A/B literal flank under BOTH Thiên Tướng AND Quốc Ấn
  let p10Tuong = 0;
  let p10QuocAn = 0;
  for (let tv = 1; tv <= 12; tv++) {
    const m = majorPositions(tv);
    const fl = new Set([fix12(m['Thiên Tướng'] - 1), fix12(m['Thiên Tướng'] + 1)]);
    if (fl.has(m['Liêm Trinh'])) p10Tuong++;
  }
  for (let loc = 1; loc <= 12; loc++) {
    const quocAn = fix12(loc - 4);
    const kinh = fix12(loc + 1);
    if (kinh === fix12(quocAn - 1) || kinh === fix12(quocAn + 1)) p10QuocAn++;
  }

  return {
    'PROOF-01-dinggui-27': { hits: p1, space: 12 },
    'PROOF-02-dingfu-04': { hits: p2, space: 144 },
    'PROOF-03-dingpin-07-literal': { hits: p3Sexagenary, space: 518400, unconstrainedGeometricHits: p3Unconstrained },
    'PROOF-04-combo-42-w1-flanks': { hits: p4a + p4b, space: 156, partA: p4a, partB: p4b },
    'PROOF-05-combo-30-default': { hits: p5, space: 12 },
    'PROOF-06-combo-56-same': { hits: p6, space: 24 },
    'PROOF-07-combo-04-miao': { hits: p7, space: 144 },
    'PROOF-08-dingfu-03-rev': { hits: p8, space: 120 },
    'PROOF-09-V05-V38A-Suu': { hits: p9, space: 12 },
    'PROOF-10-V48-all-an': { hits: p10Tuong + p10QuocAn, space: 24, tuongHits: p10Tuong, quocAnHits: p10QuocAn },
    combo55NgoGrade: starStatus['Thái Dương']?.['7'] ?? null
  };
}

export async function validateFormationPredicatesV2({
  root = DEFAULT_ROOT,
  specsPath = DEFAULT_SPECS_PATH,
  witnessesPath = DEFAULT_WITNESSES_PATH,
  readmePath = DEFAULT_README_PATH,
  readText = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8'),
  existsSync = fs.existsSync,
  specsData = null,
  witnessesData = null,
  readmeText = null
} = {}) {
  const problems = [];
  const runtime = await loadLiveRuntime(root);

  let rawSpecs = null;
  let rawWitnesses = null;
  let specs = specsData;
  let witnesses = witnessesData;
  let readme = readmeText;

  if (specs === null) {
    try {
      rawSpecs = readText(specsPath);
      checkPackageFileHygiene(rawSpecs, specsPath, problems);
      checkQuarantineStrings(rawSpecs, specsPath, problems);
      specs = JSON.parse(rawSpecs);
    } catch (err) {
      return { valid: false, problems: [`Unreadable or invalid JSON "${specsPath}": ${err.message}`], summary: null };
    }
  } else {
    checkQuarantineStrings(JSON.stringify(specs), specsPath, problems);
  }

  if (witnesses === null) {
    try {
      rawWitnesses = readText(witnessesPath);
      checkPackageFileHygiene(rawWitnesses, witnessesPath, problems);
      checkQuarantineStrings(rawWitnesses, witnessesPath, problems);
      witnesses = JSON.parse(rawWitnesses);
    } catch (err) {
      return { valid: false, problems: [`Unreadable or invalid JSON "${witnessesPath}": ${err.message}`], summary: null };
    }
  } else {
    checkQuarantineStrings(JSON.stringify(witnesses), witnessesPath, problems);
  }

  if (readme === null) {
    try {
      readme = readText(readmePath);
    } catch (err) {
      problems.push(`Unreadable README "${readmePath}": ${err.message}`);
    }
  }
  const readmeCheck = validateReadmeContent(readme, { repoRoot: root, readmePath, existsSync, readText });
  problems.push(...readmeCheck.problems);

  if (!isPlainObject(specs) || !isPlainObject(witnesses)) {
    return { valid: false, problems: [...problems, 'Top-level specs and witnesses must be plain JSON objects'], summary: null };
  }

  // Schema & governance checks
  if (specs.schema !== EXPECTED_SPECS_SCHEMA) problems.push(`specs.schema mismatch: "${specs.schema}"`);
  if (witnesses.schema !== EXPECTED_WITNESSES_SCHEMA) problems.push(`witnesses.schema mismatch: "${witnesses.schema}"`);
  if (specs.packageId !== EXPECTED_PACKAGE_ID) problems.push(`specs.packageId mismatch: "${specs.packageId}"`);
  if (witnesses.packageId !== EXPECTED_PACKAGE_ID) problems.push(`witnesses.packageId mismatch: "${witnesses.packageId}"`);

  validateGovernanceObject(specs.policyCompliance, EXPECTED_TOP_GOVERNANCE, 'specs.policyCompliance', problems);
  validateGovernanceObject(witnesses.policyCompliance, EXPECTED_TOP_GOVERNANCE, 'witnesses.policyCompliance', problems);
  scanTreeForForbiddenFields(specs, 'specs', problems);
  scanTreeForForbiddenFields(witnesses, 'witnesses', problems);

  // Load combination-research & live formationsV3 IDs for collision checks
  let validCombos = new Set();
  try {
    const comboDoc = JSON.parse(readText(COMBINATION_RESEARCH_PATH));
    validCombos = new Set((comboDoc.entries ?? []).map((e) => e.combinationId));
  } catch (err) {
    problems.push(`Unreadable ${COMBINATION_RESEARCH_PATH}: ${err.message}`);
  }
  const trustedDefIds = new Set(runtime.TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
  const trustedFormationIds = new Set(runtime.TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));

  // Validate 26 unencoded & 29 W1-missing formations + 161 spans + AST trees
  const p1u = specs.priority1Unencoded26;
  const p1w = specs.priority1W1Missing29;
  if (!Array.isArray(p1u) || p1u.length !== 26) {
    problems.push(`priority1Unencoded26 must have length 26 (got ${Array.isArray(p1u) ? p1u.length : 'non-array'})`);
  }
  if (!Array.isArray(p1w) || p1w.length !== 29) {
    problems.push(`priority1W1Missing29 must have length 29 (got ${Array.isArray(p1w) ? p1w.length : 'non-array'})`);
  }

  const seenCandidateIds = new Set();
  const seenResearchSpecIds = new Set();
  const fileCache = new Map();
  let totalVerifiedSpans = 0;

  const checkFormationRecord = (item, label, isW1Missing) => {
    if (!isPlainObject(item)) {
      problems.push(`${label}: record must be an object`);
      return;
    }
    validateGovernanceObject(item, EXPECTED_GOVERNANCE, label, problems);
    for (const idField of ['candidateId', 'researchSpecId', 'syntheticFormationId']) {
      if (!isNonEmptyString(item[idField])) {
        problems.push(`${label}: missing ${idField}`);
      }
    }
    if (seenCandidateIds.has(item.candidateId)) problems.push(`Duplicate candidateId "${item.candidateId}"`);
    seenCandidateIds.add(item.candidateId);
    if (seenResearchSpecIds.has(item.researchSpecId)) problems.push(`Duplicate researchSpecId "${item.researchSpecId}"`);
    seenResearchSpecIds.add(item.researchSpecId);

    if (!String(item.researchSpecId).startsWith('RESEARCH-SPEC-')) {
      problems.push(`${label}: researchSpecId must be prefixed with "RESEARCH-SPEC-"`);
    }
    if (!String(item.syntheticFormationId).startsWith('synthetic_')) {
      problems.push(`${label}: syntheticFormationId must be prefixed with "synthetic_"`);
    }
    if (trustedDefIds.has(item.candidateId) || trustedDefIds.has(item.researchSpecId)) {
      problems.push(`${label}: definition/candidate ID collides with live formationsV3`);
    }
    if (trustedFormationIds.has(item.syntheticFormationId)) {
      problems.push(`${label}: syntheticFormationId collides with live formationsV3`);
    }

    if (isW1Missing) {
      if (!ALLOWED_W1_DISPOSITIONS.has(item.disposition)) {
        problems.push(`${label}: invalid W1 disposition "${item.disposition}"`);
      }
    } else {
      if (!ALLOWED_UNENCODED_DISPOSITIONS.has(item.disposition)) {
        problems.push(`${label}: invalid unencoded disposition "${item.disposition}"`);
      }
      if (!validCombos.has(item.combinationId)) {
        problems.push(`${label}: unknown combinationId "${item.combinationId}"`);
      }
    }

    const spans = isW1Missing ? item.verifiedW1Spans : item.verifiedWitnessAnchors;
    if (!Array.isArray(spans) || spans.length === 0) {
      problems.push(`${label}: missing verified source spans`);
    } else {
      let hasW1 = false;
      spans.forEach((span, idx) => {
        const ok = validateSpanAnchor(span, `${label}.spans[${idx}]`, readText, fileCache, problems);
        if (ok) totalVerifiedSpans += 1;
        if (typeof span?.path === 'string' && span.path.startsWith('docs/knowledge/research/knowledge-wave-2/w1-transcriptions/')) {
          hasW1 = true;
        }
      });
      if (isW1Missing && !hasW1) {
        problems.push(`${label}: W1-missing formation must have at least one committed W1 span`);
      }
    }

    const supportedTree = item.astMapping?.supportedNowTree;
    if (supportedTree != null) {
      const defCheck = runtime.validateFormationDefinition({
        definitionId: item.researchSpecId,
        formationId: item.syntheticFormationId,
        name: `synthetic_${item.name}`,
        usage: 'synthetic_test_fixture',
        formulaRef: null,
        readings: [{ readingId: 'R', origin: 'SYNTHETIC', evidenceRef: item.researchSpecId, condition: supportedTree, exclusion: null }],
        qualifiers: [],
        grades: [],
        anchors: ['menh', 'quan_loc', 'tai_bach', 'dien_trach'],
        unencodedClauses: []
      });
      if (!defCheck.valid) {
        problems.push(`${label}: supportedNowTree failed validateFormationDefinition: ${JSON.stringify(defCheck.errors)}`);
      }
    }
  };

  if (Array.isArray(p1u)) p1u.forEach((item, i) => checkFormationRecord(item, `priority1Unencoded26[${i}]`, false));
  if (Array.isArray(p1w)) p1w.forEach((item, i) => checkFormationRecord(item, `priority1W1Missing29[${i}]`, true));
  if (totalVerifiedSpans !== 161) {
    problems.push(`Expected 161 verified local source spans, got ${totalVerifiedSpans}`);
  }

  // 10 AST extensions
  const exts = specs.astOperatorTaxonomy?.requiredNewAstExtensions;
  if (!Array.isArray(exts) || exts.length !== 10) {
    problems.push(`requiredNewAstExtensions must have length 10 (got ${Array.isArray(exts) ? exts.length : 'non-array'})`);
  } else {
    for (const prefix of EXPECTED_EXTENSION_PREFIXES) {
      if (!exts.some((e) => String(e?.opName ?? '').startsWith(prefix))) {
        problems.push(`Missing required AST extension "${prefix}"`);
      }
    }
  }

  // 9 catalogV2 conflicts
  const conflicts = specs.catalogV2Conflict9Adjudication;
  if (!Array.isArray(conflicts) || conflicts.length !== 9) {
    problems.push(`catalogV2Conflict9Adjudication must have length 9 (got ${Array.isArray(conflicts) ? conflicts.length : 'non-array'})`);
  } else {
    const groups = conflicts.map((c) => c.conflictGroup);
    for (const g of EXPECTED_CONFLICT_GROUPS) {
      if (!groups.includes(g)) problems.push(`Missing catalogV2 conflict group "${g}"`);
    }
  }

  // 91 external rules crosswalk
  const cwRules = specs.external91RulesCrosswalk?.rules;
  if (!Array.isArray(cwRules) || cwRules.length !== 91 || new Set(cwRules.map((r) => r.ruleId)).size !== 91) {
    problems.push('external91RulesCrosswalk.rules must have 91 unique ruleIds');
  } else {
    const upCounts = {};
    const dispCounts = {};
    const fileCounts = {};
    for (const r of cwRules) {
      upCounts[r.auditStatus] = (upCounts[r.auditStatus] || 0) + 1;
      dispCounts[r.disposition] = (dispCounts[r.disposition] || 0) + 1;
      fileCounts[r.file] = (fileCounts[r.file] || 0) + 1;
    }
    const checkSumMap = (actual, expected, label) => {
      for (const [k, v] of Object.entries(expected)) {
        if (actual[k] !== v) problems.push(`${label}[${k}] mismatch: expected ${v}, got ${actual[k]}`);
      }
    };
    checkSumMap(fileCounts, {
      'lib/ziwei/patterns.ts': 42,
      'lib/ziwei/patterns-dinggui.ts': 27,
      'lib/ziwei/patterns-dingfu.ts': 6,
      'lib/ziwei/patterns-dingpin.ts': 8,
      'lib/ziwei/patterns-dingza.ts': 8
    }, 'external91.fileCounts');
    checkSumMap(upCounts, {
      PREDICATE_DISCREPANCY: 36,
      MISSING_FROM_B3_CLASSICAL: 28,
      MODERN_HEURISTIC_DO_NOT_ADOPT_AS_CLASSICAL: 19,
      CLASSICAL_ALIGNED_CORE: 4,
      UNATTESTED_OR_BUGGY_CLASSICAL_CLAIM: 4
    }, 'external91.upstreamCategoryCounts');
    checkSumMap(dispCounts, {
      DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE: 41,
      UNSUPPORTED_OR_DEPRECATE: 20,
      SAFE_GATED_ON_EXISTING_CONTRACT: 7,
      SAFE_PURE_GEOMETRY_NOW: 10,
      ASTRONOMICALLY_UNREACHABLE: 5,
      TEMPORAL_GATED_ON_D7: 8
    }, 'external91.b3DispositionCounts');
  }

  // Check specs.counts
  const expectedSpecsCounts = {
    priority1UnencodedTotal: 26,
    priority1UnencodedWithoutWave3Specs: 15,
    priority1UnencodedWithWave3Specs: 11,
    priority1W1MissingTotal: 29,
    priority1W1MissingNatal: 21,
    priority1W1MissingTemporal: 8,
    externalAuditRulesTotal: 91,
    catalogV2ConflictGroupsTotal: 9,
    requiredNewAstExtensionsTotal: 10,
    mathematicalImpossibilityProofsTotal: 10,
    verifiedLocalSourceSpansTotal: 161,
    distinctVerifiedLocalFiles: fileCache.size
  };
  for (const [k, v] of Object.entries(expectedSpecsCounts)) {
    if (specs.counts?.[k] !== v) problems.push(`specs.counts.${k} mismatch: declared ${specs.counts?.[k]}, actual ${v}`);
  }

  // Independent execution of all 10 combinatorial impossibility proofs
  const proofRuns = executeCombinatorialImpossibilityProofs(readText);
  if (proofRuns.combo55NgoGrade !== 'M') {
    problems.push(`Live starStatus['Thái Dương']['7'] expected 'M', got ${proofRuns.combo55NgoGrade}`);
  }
  const proofs = witnesses.mathematicalImpossibilityProofs;
  if (!Array.isArray(proofs) || proofs.length !== 10) {
    problems.push(`witnesses.mathematicalImpossibilityProofs must have length 10`);
  } else {
    const seenProofs = new Set();
    for (const p of proofs) {
      validateGovernanceObject(p, EXPECTED_GOVERNANCE, `proof[${p?.proofId}]`, problems);
      seenProofs.add(p.proofId);
      if (p.sexagenaryMatchCount !== 0 || p.sexagenaryTotalStates !== 518400 || p.unconstrainedTotalStates !== 1036800) {
        problems.push(`Impossibility proof "${p.proofId}" has invalid Sexagenary/unconstrained totals or non-zero Sexagenary match count`);
      }
      if (p.proofId !== 'PROOF-03-dingpin-07-literal' && p.unconstrainedMatchCount !== 0) {
        problems.push(`Impossibility proof "${p.proofId}" must have unconstrainedMatchCount === 0, got ${p.unconstrainedMatchCount}`);
      }
      const liveProof = proofRuns[p.proofId];
      if (!liveProof || liveProof.hits !== 0) {
        problems.push(`Live combinatorial proof "${p.proofId}" failed zero-hit invariant: ${JSON.stringify(liveProof)}`);
      }
    }
    for (const id of EXPECTED_PROOF_IDS) {
      if (!seenProofs.has(id)) problems.push(`Missing impossibility proof "${id}"`);
    }
  }

  // Re-cast all 84 real B3 charts + check all 105 sweep bindings
  const uniqueCharts = witnesses.uniqueRealCharts;
  const chartHandles = new Map();
  const chartById = new Map();
  if (!Array.isArray(uniqueCharts) || uniqueCharts.length !== 84) {
    problems.push(`witnesses.uniqueRealCharts must have length 84 (got ${Array.isArray(uniqueCharts) ? uniqueCharts.length : 'non-array'})`);
  } else {
    const seenSolar = new Set();
    for (const w of uniqueCharts) {
      const solarSig = JSON.stringify([w.year, w.month, w.day, w.hour, w.gender]);
      if (seenSolar.has(solarSig)) problems.push(`Duplicate solar chart in uniqueRealCharts: ${solarSig}`);
      seenSolar.add(solarSig);

      const cal = runtime.convertB3({ year: w.year, month: w.month, day: w.day });
      if (!cal.ok) {
        problems.push(`${w.chartWitnessId}: convertB3 failed (${cal.code})`);
        continue;
      }
      const hb = runtime.hourBranchIndex(w.hour);
      const raw = runtime.calculateTuVi(cal.lunar.canIndex, cal.lunar.chiIndex, cal.lunar.lunarDay, cal.lunar.lunarMonth, hb, w.gender, cal.lunar.isLeapMonth);
      const norm = runtime.normalizeChart({ tuviInfo: raw, lunarInfo: cal.lunar, input: { year: w.year, month: w.month, day: w.day, hour: w.hour, gender: w.gender } });
      const prep = runtime.prepareFormationChart({ chart: norm, provenance: { kind: 'ENGINE_CAST' } });
      const actualMenh = norm.palaces.find((p) => p.id === norm.menhPalaceId)?.branchName;
      const actualThan = norm.palaces.find((p) => p.id === norm.thanPalaceId)?.branchName;

      if (!prep.valid) problems.push(`${w.chartWitnessId}: prepareFormationChart failed`);
      if (cal.lunar.canName !== w.expectedCanYear) problems.push(`${w.chartWitnessId}: expectedCanYear mismatch (${cal.lunar.canName} vs ${w.expectedCanYear})`);
      if (cal.lunar.chiName !== w.expectedChiYear) problems.push(`${w.chartWitnessId}: expectedChiYear mismatch (${cal.lunar.chiName} vs ${w.expectedChiYear})`);
      if (actualMenh !== w.expectedMenhBranch) problems.push(`${w.chartWitnessId}: expectedMenhBranch mismatch (${actualMenh} vs ${w.expectedMenhBranch})`);
      if (actualThan !== w.expectedThanBranch) problems.push(`${w.chartWitnessId}: expectedThanBranch mismatch (${actualThan} vs ${w.expectedThanBranch})`);
      if (raw.cucInfo !== w.expectedCuc) problems.push(`${w.chartWitnessId}: expectedCuc mismatch (${raw.cucInfo} vs ${w.expectedCuc})`);
      if (cal.calendar.certainty !== w.expectedCalendarCertainty) problems.push(`${w.chartWitnessId}: expectedCalendarCertainty mismatch`);

      chartHandles.set(w.chartWitnessId, prep.handle);
      chartById.set(w.chartWitnessId, w);
    }
  }

  const sweepBindings = witnesses.sweepWitnessBindings;
  if (!Array.isArray(sweepBindings) || sweepBindings.length !== 105) {
    problems.push(`witnesses.sweepWitnessBindings must have length 105`);
  } else {
    for (const sb of sweepBindings) {
      for (const [role, ref] of [['positiveWitness', sb.positiveWitness], ['negativeCounterexample', sb.negativeCounterexample]]) {
        if (ref === null) continue;
        const base = chartById.get(ref.chartWitnessId);
        if (!base) {
          problems.push(`sweepWitnessBindings[${sb.sweepKey}].${role}: unknown chartWitnessId "${ref.chartWitnessId}"`);
          continue;
        }
        for (const field of ['year', 'month', 'day', 'hour', 'gender', 'expectedCanYear', 'expectedChiYear', 'expectedMenhBranch', 'expectedCuc']) {
          if (ref[field] !== base[field]) {
            problems.push(`sweepWitnessBindings[${sb.sweepKey}].${role}.${field} mismatch against ${ref.chartWitnessId}`);
          }
        }
      }
    }
  }

  // Live 30 formationsV3 AST evaluations
  const fixtures = witnesses.astEvaluationFixtures;
  if (!Array.isArray(fixtures) || fixtures.length !== 30) {
    problems.push(`witnesses.astEvaluationFixtures must have length 30 (got ${Array.isArray(fixtures) ? fixtures.length : 'non-array'})`);
  } else {
    const seenFxDefIds = new Set();
    for (const fx of fixtures) {
      const def = fx.definition;
      if (!def || !String(def.definitionId).startsWith('SYNTH-') || !String(def.formationId).startsWith('synthetic_')) {
        problems.push(`AST fixture "${fx.evaluationKey}": definitionId must start with "SYNTH-" and formationId with "synthetic_"`);
        continue;
      }
      if (seenFxDefIds.has(def.definitionId)) problems.push(`Duplicate AST fixture definitionId "${def.definitionId}"`);
      seenFxDefIds.add(def.definitionId);
      if (trustedDefIds.has(def.definitionId) || trustedFormationIds.has(def.formationId)) {
        problems.push(`AST fixture "${fx.evaluationKey}" collides with live formationsV3`);
      }

      const defVal = runtime.validateFormationDefinition(def);
      if (!defVal.valid) {
        problems.push(`AST fixture "${fx.evaluationKey}" failed validateFormationDefinition: ${JSON.stringify(defVal.errors)}`);
        continue;
      }
      const posH = chartHandles.get(fx.positiveChartWitnessId);
      const negH = chartHandles.get(fx.negativeChartWitnessId);
      if (!posH || !negH) {
        problems.push(`AST fixture "${fx.evaluationKey}" references missing chart handle`);
        continue;
      }
      const resPosNoSrc = runtime.evaluateFormation(def.definitionId, posH, { definitions: [def] });
      const resPosWithSrc = runtime.evaluateFormation(def.definitionId, posH, { definitions: [def], sources: new Map([[def.definitionId, { state: 'COMPLETE' }]]) });
      const resNegNoSrc = runtime.evaluateFormation(def.definitionId, negH, { definitions: [def] });

      const actualPosReading = resPosNoSrc.readings?.[0]?.outcome;
      const actualNegReading = resNegNoSrc.readings?.[0]?.outcome;
      const actualBlocked = resPosNoSrc.blockedOperands.map((b) => b.reasonCode);

      if (actualPosReading !== fx.expectedPositiveReadingOutcome) {
        problems.push(`AST fixture "${fx.evaluationKey}" positive reading mismatch: got ${actualPosReading}, expected ${fx.expectedPositiveReadingOutcome}`);
      }
      if (resPosNoSrc.status !== fx.expectedPositiveTopStatusWithoutSource) {
        problems.push(`AST fixture "${fx.evaluationKey}" positive no-source top status mismatch: got ${resPosNoSrc.status}, expected ${fx.expectedPositiveTopStatusWithoutSource}`);
      }
      if (resPosWithSrc.status !== fx.expectedPositiveTopStatusWithCompleteSource) {
        problems.push(`AST fixture "${fx.evaluationKey}" positive complete-source top status mismatch: got ${resPosWithSrc.status}, expected ${fx.expectedPositiveTopStatusWithCompleteSource}`);
      }
      if (actualNegReading !== fx.expectedNegativeReadingOutcome) {
        problems.push(`AST fixture "${fx.evaluationKey}" negative reading mismatch: got ${actualNegReading}, expected ${fx.expectedNegativeReadingOutcome}`);
      }
      if (resNegNoSrc.status !== fx.expectedNegativeTopStatus) {
        problems.push(`AST fixture "${fx.evaluationKey}" negative top status mismatch: got ${resNegNoSrc.status}, expected ${fx.expectedNegativeTopStatus}`);
      }
      if (JSON.stringify(actualBlocked) !== JSON.stringify(fx.expectedBlockedOperands)) {
        problems.push(`AST fixture "${fx.evaluationKey}" blocked operands mismatch: got ${JSON.stringify(actualBlocked)}, expected ${JSON.stringify(fx.expectedBlockedOperands)}`);
      }
    }
  }

  const summary = {
    schemaSpecs: specs.schema,
    schemaWitnesses: witnesses.schema,
    packageId: specs.packageId,
    priority1UnencodedTotal: Array.isArray(p1u) ? p1u.length : 0,
    priority1W1MissingTotal: Array.isArray(p1w) ? p1w.length : 0,
    externalAuditRulesTotal: Array.isArray(cwRules) ? cwRules.length : 0,
    catalogV2ConflictGroupsTotal: Array.isArray(conflicts) ? conflicts.length : 0,
    requiredNewAstExtensionsTotal: Array.isArray(exts) ? exts.length : 0,
    mathematicalImpossibilityProofs: Array.isArray(proofs) ? proofs.length : 0,
    uniqueRealChartsCastAndVerified: chartHandles.size,
    sweptPredicatesTotal: Array.isArray(sweepBindings) ? sweepBindings.length : 0,
    astEvaluationsVerified: Array.isArray(fixtures) ? fixtures.length : 0,
    totalVerifiedLocalSpans: totalVerifiedSpans,
    distinctVerifiedLocalFiles: fileCache.size,
    readmeLinksChecked: readmeCheck.checkedLinks,
    policyCompliance: EXPECTED_TOP_GOVERNANCE
  };

  return {
    valid: problems.length === 0,
    problems,
    summary
  };
}

export async function assertValidFormationPredicatesV2(options = {}) {
  const result = await validateFormationPredicatesV2(options);
  if (!result.valid) {
    throw new Error(`Formation predicates V2 validation failed (${result.problems.length} problem(s)):\n${result.problems.join('\n')}`);
  }
  return result;
}

async function main() {
  const result = await validateFormationPredicatesV2();
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  await main();
}
