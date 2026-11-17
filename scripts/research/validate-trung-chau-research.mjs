#!/usr/bin/env node
// Deterministic offline validator for docs/engineering/classical-source-research/trung-chau-star-systems-v1/.
// Recomputes 6x12 Tu-Phu topology, 150 (cucId, day) states, 60 star systems, 12 VCD pairs,
// phuRing & pair flanking theorems, live SB_ZZ vs starStatus.json/wqc-qing-ws2/supbr-j2-wave3 diffs,
// committed B3 line-span SHA-256 digests, governance locks, forbidden numeric keys, and quarantine rules.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { calculateTuVi } from '../../backend/src/engine/tuviRules.mjs';
import { getStarById } from '../../backend/src/engine/starCatalog.js';

export const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const PACKAGE_DIR = 'docs/engineering/classical-source-research/trung-chau-star-systems-v1';
export const MATRIX_JSON_PATH = `${PACKAGE_DIR}/star-systems-and-vcd-matrix.json`;
export const CONDITIONS_JSON_PATH = `${PACKAGE_DIR}/thanh-pha-bien-conditions.json`;
export const README_MD_PATH = `${PACKAGE_DIR}/README.md`;
export const EXPECTED_BASELINE_COMMIT = 'fe40f2c88249b44b081346d83e4ba6065dc4ed43';
export const EXPECTED_SCHOOL_ISOLATION = 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';

export const ALLOWED_CLAIM_CLASSES = Object.freeze([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'INSPECTED_EXTERNAL_SOFTWARE_RULE',
  'UNRESOLVED_OR_GATED',
]);

const FORBIDDEN_EVAL_TOKENS = new Set([
  'score', 'scores', 'weight', 'weights', 'point', 'points', 'confidence',
  'rank', 'ranks', 'ranking', 'percentage', 'percentages', 'pct',
  'ratio', 'ratios', 'rating', 'ratings', 'strength', 'probability', 'prob',
]);

const QUARANTINED_PATTERNS = [
  /lib\/nihai/i,
  /docs\/tianji-ziwei/i,
  /\bni_quote\b/i,
  /shixingji/i,
  /qiankunyoushu/i,
  /心一堂/,
  /heming-knowledge/i,
  /year-\d{4}\.jsonl\.zst/i,
];

const OVERRIDE_PATTERNS = [
  /\boverride_nam_phai\b/i,
  /(?<!never)overrideNamPhai/i,
  /\breplace_vn_tam_hop\b/i,
  /\badopted_in_default_profile\b/i,
  /\boverride_vn_tam_hop\b/i,
];

const BRANCH_VN = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const ZZ_POL = { '庙': 1, '旺': 1, '平': 0, '闲': 0, '陷': -1 };
const QS_POL = { '庙': 1, '旺': 1, '得': 1, '利': 0, '平': 0, '不': 0, '陷': -1 };
const T1_POL = { M: 1, V: 1, 'Đ': 1, B: 0, H: -1 };
const WQC_SHORT = { '廟': '庙', '旺': '旺', '得地': '得', '利益': '利', '平和': '平', '不得地': '不', '落陷': '陷' };
const ZZ_TO_T1_EXACT = { '庙': 'M', '旺': 'V', '平': 'B', '陷': 'H' };
const ORBIT_IDS = ['ORBIT_1_子午', 'ORBIT_2_丑未', 'ORBIT_3_寅申', 'ORBIT_4_卯酉', 'ORBIT_5_辰戌', 'ORBIT_6_巳亥'];

const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;
const sha256Hex = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function findForbiddenEvaluativeFields(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findForbiddenEvaluativeFields(item, `${currentPath}[${idx}]`, out));
    return out;
  }
  if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const tokens = splitIdentifierTokens(key);
      const childPath = `${currentPath}.${key}`;
      if (tokens.some((tok) => FORBIDDEN_EVAL_TOKENS.has(tok))) {
        out.push(`Forbidden evaluative key "${key}" at ${childPath}`);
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
  if (relPath.includes('\\')) return false;
  const parts = relPath.split('/');
  return !parts.some((seg) => seg === '' || seg === '.' || seg === '..');
}

export function assertCleanLfText(text, label, errors) {
  if (text.includes('\r')) {
    errors.push(`${label} must use LF (\\n) line endings only, found CR (\\r)`);
  }
  if (!text.endsWith('\n') || text.endsWith('\n\n')) {
    errors.push(`${label} must end with a single trailing LF`);
  }
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (/[ \t]+$/.test(lines[i])) {
      errors.push(`${label}:${i + 1} has trailing whitespace`);
      break;
    }
  }
}

function checkQuarantineAndOverrides(serializedText, label, errors) {
  for (const re of QUARANTINED_PATTERNS) {
    if (re.test(serializedText)) {
      errors.push(`${label} contains quarantined source or prose reference matching ${re}`);
    }
  }
  for (const re of OVERRIDE_PATTERNS) {
    if (re.test(serializedText)) {
      errors.push(`${label} contains forbidden Nam Phai override claim matching ${re}`);
    }
  }
}

export function validateReadmeLinks(readmeText, { repoRoot, readmePath = README_MD_PATH } = {}) {
  const errors = [];
  assertCleanLfText(readmeText, readmePath, errors);
  if (/file:\/\//i.test(readmeText)) {
    errors.push(`${readmePath} contains forbidden machine-local file:// link`);
  }
  for (const required of ['UNRESOLVED', 'WITHHELD', EXPECTED_SCHOOL_ISOLATION]) {
    if (!readmeText.includes(required)) {
      errors.push(`${readmePath} must explicitly declare ${required}`);
    }
  }
  checkQuarantineAndOverrides(readmeText, readmePath, errors);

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

function checkClaimClassesRecursive(value, label, errors, p = '$') {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => checkClaimClassesRecursive(item, label, errors, `${p}[${idx}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    if ('claimClass' in value && !ALLOWED_CLAIM_CLASSES.includes(value.claimClass)) {
      errors.push(`${label}: invalid claimClass "${value.claimClass}" at ${p}.claimClass`);
    }
    if ('topologyClaimClass' in value && !ALLOWED_CLAIM_CLASSES.includes(value.topologyClaimClass)) {
      errors.push(`${label}: invalid topologyClaimClass "${value.topologyClaimClass}" at ${p}.topologyClaimClass`);
    }
    for (const [k, child] of Object.entries(value)) {
      checkClaimClassesRecursive(child, label, errors, `${p}.${k}`);
    }
  }
}

function validateGovernanceBlock(doc, label, errors) {
  const checks = [
    ['sourceAuthentication', 'UNRESOLVED'],
    ['rights', 'UNRESOLVED'],
    ['editorialRelease', 'WITHHELD'],
    ['schoolProfileIsolation', EXPECTED_SCHOOL_ISOLATION],
  ];
  for (const [field, expected] of checks) {
    if (doc?.[field] !== expected) {
      errors.push(`${label}: ${field} must be "${expected}", got "${doc?.[field]}"`);
    }
    if (doc?.governance?.[field] !== expected) {
      errors.push(`${label}: governance.${field} must be "${expected}", got "${doc?.governance?.[field]}"`);
    }
  }
  if (!Array.isArray(doc?.governance?.layer2CompatibilityBoundary?.nonLeakageInvariants)
      || doc.governance.layer2CompatibilityBoundary.nonLeakageInvariants.length === 0) {
    errors.push(`${label}: governance.layer2CompatibilityBoundary.nonLeakageInvariants must be non-empty`);
  }
}

function verifyInspectedFilesAndAnchors(doc, label, repoRoot, errors) {
  const fileCache = new Map();
  const readLfCached = (relPath) => {
    if (!isSafeRepoRelPath(relPath)) {
      errors.push(`${label}: unsafe repo path "${relPath}"`);
      return null;
    }
    const abs = path.join(repoRoot, relPath);
    if (!fs.existsSync(abs)) {
      errors.push(`${label}: missing referenced file "${relPath}"`);
      return null;
    }
    if (!fileCache.has(relPath)) {
      const lf = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
      fileCache.set(relPath, { lf, sha256: sha256Hex(lf), lines: lf.split('\n') });
    }
    return fileCache.get(relPath);
  };

  if (!Array.isArray(doc.inspectedRepoFiles) || doc.inspectedRepoFiles.length === 0) {
    errors.push(`${label}: inspectedRepoFiles must be non-empty`);
  } else {
    for (const entry of doc.inspectedRepoFiles) {
      const cached = readLfCached(entry.path);
      if (cached && cached.sha256 !== entry.sha256Lf) {
        errors.push(`${label}: sha256Lf mismatch for ${entry.path} (expected ${entry.sha256Lf}, got ${cached.sha256})`);
      }
    }
  }

  let verifiedAnchors = 0;
  if (!Array.isArray(doc.witnessLineAnchors) || doc.witnessLineAnchors.length === 0) {
    errors.push(`${label}: witnessLineAnchors must be non-empty`);
  } else {
    for (const anchor of doc.witnessLineAnchors) {
      const cached = readLfCached(anchor.file);
      if (!cached) continue;
      if (cached.sha256 !== anchor.fileLfSha256) {
        errors.push(`${label}: anchor ${anchor.anchorId} fileLfSha256 mismatch for ${anchor.file}`);
        continue;
      }
      if (!Number.isInteger(anchor.startLine) || !Number.isInteger(anchor.endLine)
          || anchor.startLine < 1 || anchor.endLine < anchor.startLine || anchor.endLine > cached.lines.length) {
        errors.push(`${label}: anchor ${anchor.anchorId} invalid line range ${anchor.startLine}-${anchor.endLine}`);
        continue;
      }
      const actualText = cached.lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
      const actualSpanSha = sha256Hex(actualText);
      if (actualSpanSha !== anchor.spanLfSha256 || actualText !== anchor.text) {
        errors.push(`${label}: anchor ${anchor.anchorId} line-span SHA-256 or text mismatch (${anchor.file}:${anchor.startLine}-${anchor.endLine})`);
        continue;
      }
      verifiedAnchors += 1;
    }
  }
  return verifiedAnchors;
}

function validateTopologyAndSixtySystems(matrix, repoRoot, errors) {
  const tuviRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuviRing.json'), 'utf8'));
  const phuRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/phuRing.json'), 'utf8'));
  const topo = matrix.tuPhuTopology;
  if (!topo) {
    errors.push('Missing tuPhuTopology');
    return;
  }

  // 1. Recompute 150 (cucId, day) states
  const computedReach = new Array(12).fill(0);
  for (const cucId of [2, 3, 4, 5, 6]) {
    for (let day = 1; day <= 30; day += 1) {
      const x = (cucId - (day % cucId)) % cucId;
      const p = Math.floor((day + x) / cucId);
      let tv = fix12(2 + p);
      tv = x % 2 !== 0 ? fix12(tv - x) : fix12(tv + x);
      computedReach[tv - 1] += 1;
    }
  }
  if (topo.reachabilityAcross150CucDayStates?.totalStates !== 150
      || JSON.stringify(topo.reachabilityAcross150CucDayStates?.countsByTuViBranch0) !== JSON.stringify(computedReach)) {
    errors.push('150 (cucId, day) reachability counts mismatch against tuviRules.mjs formula');
  }

  // 2. Recompute 12-chart matrix via rings AND live calculateTuVi()
  const charts = topo.twelveChartsFullMatrix;
  if (!Array.isArray(charts) || charts.length !== 12) {
    errors.push(`Expected 12 charts in twelveChartsFullMatrix, got ${charts?.length}`);
    return;
  }
  let popTotal = 0;
  let soloTotal = 0;
  let dualTotal = 0;
  let vcdTotal = 0;
  let doubleEmptyAxes = 0;
  let vcdNonDualOpposite = 0;
  const distinctStarSets = new Set();
  const distinctSoloSets = new Set();
  const distinctDualSets = new Set();
  const computedByTuViIdx = [];

  for (let tv0 = 0; tv0 < 12; tv0 += 1) {
    const tv1 = tv0 + 1;
    const tp1 = fix12(18 - tv1);
    const chartRow = charts[tv0];
    if (!chartRow || chartRow.tuViIndex0 !== tv0 || chartRow.thienPhuIndex0 !== tp1 - 1) {
      errors.push(`twelveChartsFullMatrix[${tv0}] tuViIndex0/thienPhuIndex0 mismatch`);
      continue;
    }
    const inp = chartRow.sampleEngineInput;
    const liveChart = calculateTuVi(inp.canYearIndex, inp.chiYearIndex, inp.day, inp.month, inp.hour, inp.gender, inp.isLeapMonth);

    const ringSeats = Array.from({ length: 12 }, () => []);
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) ringSeats[fix12(tv1 - i) - 1].push(tuviRing[i]);
      if (phuRing[i]) ringSeats[fix12(tp1 + i) - 1].push(phuRing[i]);
    }
    computedByTuViIdx.push(ringSeats);

    for (let b0 = 0; b0 < 12; b0 += 1) {
      const liveMajors = liveChart.boxes[b0 + 1].majorStars.map((s) => s.replace(/\s*\([^)]*\)$/, ''));
      if (JSON.stringify(liveMajors) !== JSON.stringify(ringSeats[b0])) {
        errors.push(`Live calculateTuVi mismatch at tuVi=${BRANCH_VN[tv0]}, branch=${BRANCH_VN[b0]}`);
      }
      const pal = chartRow.palaces?.[b0];
      if (!pal || JSON.stringify(pal.starsVn) !== JSON.stringify(ringSeats[b0])) {
        errors.push(`Committed twelveChartsFullMatrix mismatch at tuVi=${BRANCH_VN[tv0]}, branch=${BRANCH_VN[b0]}`);
      } else {
        for (const sid of pal.starIds ?? []) {
          if (getStarById(sid)?.category !== 'chinh_tinh') {
            errors.push(`Invalid chinh_tinh starId "${sid}" in twelveChartsFullMatrix`);
          }
        }
      }
      if (ringSeats[b0].length === 0) {
        vcdTotal += 1;
        if (ringSeats[(b0 + 6) % 12].length !== 2) vcdNonDualOpposite += 1;
      } else {
        popTotal += 1;
        const setKey = [...ringSeats[b0]].sort().join('+');
        distinctStarSets.add(setKey);
        if (ringSeats[b0].length === 1) {
          soloTotal += 1;
          distinctSoloSets.add(setKey);
        } else if (ringSeats[b0].length === 2) {
          dualTotal += 1;
          distinctDualSets.add(setKey);
        }
      }
    }
    for (let axis = 0; axis < 6; axis += 1) {
      if (ringSeats[axis].length === 0 && ringSeats[axis + 6].length === 0) doubleEmptyAxes += 1;
    }
  }

  const gc = topo.globalCountsAcross12Charts144Palaces;
  const expectedCounts = {
    totalChartsEnumerated: 12,
    totalSymmetricalOrbits: 6,
    totalPalaceSlots: 144,
    totalPopulatedMajorSeats: popTotal,
    totalSoloMajorSeats: soloTotal,
    totalDualMajorSeats: dualTotal,
    totalVoChinhDieuSeats: vcdTotal,
    totalOppositeAxesAcross12Charts: 72,
    doubleEmptyOppositeAxesCount: doubleEmptyAxes,
    doubleEmptyOppositeSeatsCount: doubleEmptyAxes * 2,
    allVcdOppositesAreDualMajors: vcdNonDualOpposite === 0,
    distinctPopulatedStarSetsIgnoringBranch: distinctStarSets.size,
    distinctPopulatedStarSetsSolo: distinctSoloSets.size,
    distinctPopulatedStarSetsDual: distinctDualSets.size,
    distinctPopulatedOppositeBranchPairSystems: 60,
    distinctVcdOppositeBranchPairs: 12,
  };
  for (const [k, v] of Object.entries(expectedCounts)) {
    if (gc?.[k] !== v) {
      errors.push(`globalCountsAcross12Charts144Palaces.${k} mismatch: expected ${v}, got ${gc?.[k]}`);
    }
  }

  // 3. Recompute tuviRing/phuRing mod-6 zero-double-empty proof
  const tuviOffsets = [];
  const phuOffsets = [];
  for (let i = 0; i < 12; i += 1) {
    if (tuviRing[i]) tuviOffsets.push(i);
    if (phuRing[i]) phuOffsets.push(i);
  }
  const tuviNegMod6 = tuviOffsets.map((i) => (12 - i) % 6);
  const phuMod6 = phuOffsets.map((j) => j % 6);
  if (new Set(tuviNegMod6).size !== 6 || new Set(phuMod6).size !== 6) {
    errors.push('tuviRing/phuRing mod-6 coverage invariant failed');
  }
  const proof = topo.mathematicalProofZeroDoubleEmptyOppositeAxis;
  if (JSON.stringify(proof?.tuviRingOffsetsCounterclockwise) !== JSON.stringify(tuviOffsets)
      || JSON.stringify(proof?.tuviRingNegatedMod6) !== JSON.stringify(tuviNegMod6)
      || JSON.stringify(proof?.phuRingOffsetsClockwise) !== JSON.stringify(phuOffsets)
      || JSON.stringify(proof?.phuRingMod6) !== JSON.stringify(phuMod6)) {
    errors.push('mathematicalProofZeroDoubleEmptyOppositeAxis offsets mismatch live tuviRing.json/phuRing.json');
  }

  // 4. Recompute 6 symmetrical orbits and 60 systems + 12 VCD borrow pairs
  if (!Array.isArray(topo.sixSymmetricalOrbits) || topo.sixSymmetricalOrbits.length !== 6) {
    errors.push('sixSymmetricalOrbits must contain 6 orbits');
  } else {
    for (let orb = 0; orb < 6; orb += 1) {
      const orbitObj = topo.sixSymmetricalOrbits[orb];
      const c1 = computedByTuViIdx[orb];
      const c2 = computedByTuViIdx[orb + 6];
      const pop1 = c1.filter((s) => s.length > 0).length;
      const solo1 = c1.filter((s) => s.length === 1).length;
      const dual1 = c1.filter((s) => s.length === 2).length;
      const vcd1 = c1.filter((s) => s.length === 0).length;
      const counts = orbitObj?.perChartSeatCounts;
      if (counts?.populated !== pop1 || counts?.soloMajor !== solo1 || counts?.dualMajor !== dual1 || counts?.voChinhDieu !== vcd1) {
        errors.push(`Orbit ${orbitObj?.orbitId} perChartSeatCounts mismatch`);
      }
      if (JSON.stringify(c1) !== JSON.stringify([...c2.slice(6), ...c2.slice(0, 6)])) {
        errors.push(`180-degree chart duality broken at orbit ${orb}`);
      }
    }
  }

  const systems = matrix.sixtyStarSystemsDerivation?.sixtyStarSystems;
  const vcdPairs = matrix.sixtyStarSystemsDerivation?.twelveVcdBorrowPairs;
  if (!Array.isArray(systems) || systems.length !== 60) {
    errors.push(`Expected 60 star systems, got ${systems?.length}`);
  } else {
    const soloSys = systems.filter((s) => s.hostKind === 'SOLO_HOST').length;
    const dualSys = systems.filter((s) => s.hostKind === 'DUAL_HOST').length;
    if (soloSys !== 36 || dualSys !== 24) {
      errors.push(`Expected 36 SOLO_HOST + 24 DUAL_HOST systems, got ${soloSys} + ${dualSys}`);
    }
    const computedSystemKeys = new Set();
    const computedVcdKeys = new Set();
    for (let orb = 0; orb < 6; orb += 1) {
      const c1 = computedByTuViIdx[orb];
      for (let b0 = 0; b0 < 12; b0 += 1) {
        const pairIdx = b0 % 6;
        const pairLabel = `${BRANCH_VN[pairIdx]}/${BRANCH_VN[pairIdx + 6]}`;
        const starsKey = [...c1[b0]].sort().join('+');
        const oppKey = [...c1[(b0 + 6) % 12]].sort().join('+');
        if (c1[b0].length > 0) {
          computedSystemKeys.add(`${orb}|${pairLabel}|${starsKey}|${oppKey}`);
        } else {
          computedVcdKeys.add(`${orb}|${BRANCH_VN[b0]}|${BRANCH_VN[(b0 + 6) % 12]}|${oppKey}`);
        }
      }
    }
    const committedSystemKeys = new Set(systems.map((s) => {
      const orbIdx = BRANCH_VN.indexOf(s.firstChartTuViAt);
      const starsKey = [...(s.hostStarsVn ?? [])].sort().join('+');
      const oppKey = [...(s.oppositeStarsVn ?? [])].sort().join('+');
      return `${orbIdx}|${s.branchPairVn}|${starsKey}|${oppKey}`;
    }));
    if (computedSystemKeys.size !== 60 || committedSystemKeys.size !== 60
        || [...computedSystemKeys].some((k) => !committedSystemKeys.has(k))) {
      errors.push('60 star systems do not match 180-degree folded tuviRules.mjs orbits');
    }
    if (!Array.isArray(vcdPairs) || vcdPairs.length !== 12) {
      errors.push(`Expected 12 VCD borrow pairs, got ${vcdPairs?.length}`);
    } else {
      const committedVcdKeys = new Set(vcdPairs.map((v) => {
        const orbIdx = ORBIT_IDS.indexOf(v.orbitId);
        const oppKey = [...(v.borrowedOppositeStarsVn ?? [])].sort().join('+');
        return `${orbIdx}|${v.emptyBranchWhenFirstTuVi}|${v.emptyBranchWhenSecondTuVi}|${oppKey}`;
      }));
      if (computedVcdKeys.size !== 12 || committedVcdKeys.size !== 12
          || [...computedVcdKeys].some((k) => !committedVcdKeys.has(k))) {
        errors.push('12 VCD borrow pairs do not match empty seats in tuviRules.mjs orbits');
      }
    }
  }

  // 5. Recompute tamHopMultiVcdCascadeVerifiedCases for TuVi = Tỵ (idx 5) and Hợi (idx 11)
  const cascade = matrix.layer2TrungChauVcdBorrow?.formalSpecification?.tamHopMultiVcdCascadeVerifiedCases;
  if (!Array.isArray(cascade) || cascade.length !== 4) {
    errors.push('tamHopMultiVcdCascadeVerifiedCases must list the 4 multi-VCD triad cases in TuVi=Tỵ/Hợi');
  } else {
    for (const row of cascade) {
      const tvIdx = BRANCH_VN.indexOf(row.tuViBranch);
      const bIdx = BRANCH_VN.indexOf(row.targetEmptyBranch);
      const w1Idx = BRANCH_VN.indexOf(row.wing1Branch);
      const w2Idx = BRANCH_VN.indexOf(row.wing2Branch);
      if (tvIdx < 0 || bIdx < 0 || w1Idx < 0 || w2Idx < 0
          || computedByTuViIdx[tvIdx][bIdx].length !== 0
          || ((bIdx + 4) % 12 !== w1Idx && (bIdx + 8) % 12 !== w1Idx)
          || ((bIdx + 4) % 12 !== w2Idx && (bIdx + 8) % 12 !== w2Idx)) {
        errors.push(`Invalid tamHopMultiVcdCascadeVerifiedCases entry at TuVi=${row.tuViBranch} target=${row.targetEmptyBranch}`);
      }
    }
  }
}

function validateSbZzAudit(matrix, repoRoot, errors) {
  const starStatus = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/starStatus.json'), 'utf8'));
  const wqc = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json'), 'utf8'));
  const supbr = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json'), 'utf8'));

  const audit = matrix.sbZzBrightnessAudit;
  if (!audit) {
    errors.push('Missing sbZzBrightnessAudit');
    return;
  }
  const cells = audit.majorCells168FullTable;
  if (!Array.isArray(cells) || cells.length !== 168) {
    errors.push(`Expected 168 cells in majorCells168FullTable, got ${cells?.length}`);
    return;
  }

  const seenCells = new Set();
  const counts = {
    qs: { exact: 0, samePol: 0, rev: 0, neutral: 0, intDiff: 0 },
    wqc: { exact: 0, samePol: 0, rev: 0, neutral: 0, intDiff: 0 },
    t1: { exact: 0, samePol: 0, rev: 0, neutral: 0, intDiff: 0 },
  };
  for (const c of cells) {
    const key = `${c.starId}:${c.branchIndex0}`;
    if (seenCells.has(key)) errors.push(`Duplicate major cell ${key}`);
    seenCells.add(key);
    if (getStarById(c.starId)?.category !== 'chinh_tinh') {
      errors.push(`Unknown chinh_tinh starId "${c.starId}" in majorCells168FullTable`);
      continue;
    }
    const b1 = String(c.branchIndex0 + 1);
    const liveT1 = starStatus[c.starVn]?.[b1];
    const liveWqc = WQC_SHORT[wqc.cells?.[c.starId]?.[b1]?.grade];
    if (liveT1 !== c.b3T1) errors.push(`Live starStatus.json mismatch at ${c.starVn}:${c.branchVn} (${liveT1} vs ${c.b3T1})`);
    if (liveWqc !== c.wqc) errors.push(`Live wqc-qing-ws2.v1.json mismatch at ${c.starId}:${c.branchVn} (${liveWqc} vs ${c.wqc})`);

    const pz = ZZ_POL[c.sbZz];
    const pq = QS_POL[c.sbQs];
    const pw = QS_POL[liveWqc];
    const pt = T1_POL[liveT1];

    if (c.sbZz === c.sbQs) counts.qs.exact += 1;
    if (pz === pq) {
      counts.qs.samePol += 1;
      if (c.sbZz !== c.sbQs && pz !== 0) counts.qs.intDiff += 1;
    } else if (pz * pq === -1) counts.qs.rev += 1;
    if ((pz === 0 || pq === 0) && c.sbZz !== c.sbQs) counts.qs.neutral += 1;

    if (c.sbZz === liveWqc) counts.wqc.exact += 1;
    if (pz === pw) {
      counts.wqc.samePol += 1;
      if (c.sbZz !== liveWqc && pz !== 0) counts.wqc.intDiff += 1;
    } else if (pz * pw === -1) counts.wqc.rev += 1;
    if ((pz === 0 || pw === 0) && c.sbZz !== liveWqc) counts.wqc.neutral += 1;

    const t1Exact = ZZ_TO_T1_EXACT[c.sbZz] === liveT1;
    if (t1Exact) counts.t1.exact += 1;
    if (pz === pt) {
      counts.t1.samePol += 1;
      if (!t1Exact) counts.t1.intDiff += 1;
    } else if (pz * pt === -1) counts.t1.rev += 1;
    else counts.t1.neutral += 1;
  }
  if (seenCells.size !== 168) errors.push(`Expected 168 unique (starId, branchIndex0) cells, got ${seenCells.size}`);

  const s = audit.majorStars168CellsSummary;
  const checkSummary = (actual, committed, label, exactKey) => {
    if (committed?.[exactKey] !== actual.exact || committed?.samePolarityCount !== actual.samePol
        || committed?.polarityReversalCount !== actual.rev || committed?.neutralOrBoundaryDiffCount !== actual.neutral
        || committed?.samePolarityIntensityDiffCount !== actual.intDiff) {
      errors.push(`SB_ZZ ${label} diff counts mismatch: recomputed ${JSON.stringify(actual)}, committed ${JSON.stringify(committed)}`);
    }
  };
  checkSummary(counts.qs, s?.vsSbQs, 'vsSbQs', 'exactLabelMatchCount');
  checkSummary(counts.wqc, s?.vsWqcQingWs2, 'vsWqcQingWs2', 'exactLabelMatchCount');
  checkSummary(counts.t1, s?.vsB3StarStatusT1, 'vsB3StarStatusT1', 'exactFiveTierClassCount');

  // Supporting stars audit recomputation
  const sup = audit.supportingStarsAudit;
  const rows44 = sup?.supportingStars44Table;
  if (!Array.isArray(rows44) || rows44.length !== 44 || sup?.allZeroNamedStars?.length !== 3) {
    errors.push('supportingStarsAudit must cover 44 non-zero + 3 all-zero supporting stars');
    return;
  }
  let exact528 = 0;
  let diff528 = 0;
  let supRev = 0;
  let xianBu = 0;
  let deLi = 0;
  let otherDiff = 0;
  for (const row of rows44) {
    for (let i = 0; i < 12; i += 1) {
      const z = row.zzByBranch[i];
      const q = row.qsByBranch[i];
      if (z === q) exact528 += 1;
      else {
        diff528 += 1;
        if (z && q && ZZ_POL[z] * QS_POL[q] === -1) supRev += 1;
        if (z === '闲' && q === '不') xianBu += 1;
        else if (q === '得' || q === '利') deLi += 1;
        else otherDiff += 1;
      }
    }
  }
  const dc = sup.diffClassification;
  if (sup.vsSbQsExactCellCount !== exact528 || sup.vsSbQsDiffCellCount !== diff528
      || dc?.polarityReversalCount !== supRev
      || dc?.fiveTierXianVsSevenTierBuCount !== xianBu
      || dc?.sevenTierDeLiMappedToFiveTierCount !== deLi
      || dc?.otherIntensityOrBoundaryCount !== otherDiff) {
    errors.push(`Supporting 44-star SB_ZZ vs SB_QS diff mismatch: exact=${exact528}, diff=${diff528}, rev=${supRev}, xianBu=${xianBu}, deLi=${deLi}, other=${otherDiff}`);
  }
  const hoaRow = rows44.find((r) => r.id === 23);
  const linhRow = rows44.find((r) => r.id === 24);
  if (!hoaRow || !linhRow || JSON.stringify(hoaRow.qsByBranch) !== JSON.stringify(linhRow.qsByBranch)) {
    errors.push('SB_QS Hoa Tinh (#23) / Linh Tinh (#24) identical-copy check failed');
  }

  // Recompute supporting overlaps against live starStatus.json and supbr-j2-wave3.v1.json
  const rowById = new Map(rows44.map((r) => [r.id, r]));
  for (const [sbId, vnName, expectedExact] of [[15, 'Văn Xương', 1], [16, 'Văn Khúc', 1], [21, 'Lộc Tồn', 4], [22, 'Thiên Mã', 8]]) {
    const r = rowById.get(sbId);
    const liveRow = starStatus[vnName];
    let exact = 0;
    for (let i = 0; i < 12; i += 1) {
      const t1 = liveRow?.[String(i + 1)] ?? null;
      const zz = r?.zzByBranch?.[i] ?? null;
      if ((zz === null && t1 === null) || (zz !== null && ZZ_TO_T1_EXACT[zz] === t1)) exact += 1;
    }
    const committed = sup.vsB3StarStatusOverlapping4SupportingStars?.find((x) => x.sbId === sbId);
    if (exact !== expectedExact || committed?.exactCellCount !== exact) {
      errors.push(`Supporting starStatus overlap mismatch for ${vnName}: computed ${exact}, committed ${committed?.exactCellCount}`);
    }
  }
  const foldTradToSimp = (g) => (g === '廟' ? '庙' : g === '平和' ? '平' : g);
  for (const [sbId, starId, expectedExact] of [[16, 'van_khuc', 9], [25, 'kinh_duong', 11], [26, 'da_la', 12]]) {
    const r = rowById.get(sbId);
    const liveCells = supbr.cells?.[starId];
    let exact = 0;
    for (let i = 0; i < 12; i += 1) {
      const zz = r?.zzByBranch?.[i] ?? null;
      const sc = liveCells?.[String(i + 1)];
      const grade = foldTradToSimp(sc?.foldedGrade ?? sc?.grade ?? null);
      if ((zz === null && grade === null) || zz === grade) exact += 1;
    }
    const committed = sup.vsB3SupbrJ2Wave3Overlapping3SupportingStars?.find((x) => x.sbId === sbId);
    if (exact !== expectedExact || committed?.exactCellCount !== exact) {
      errors.push(`Supporting supbr-j2-wave3 overlap mismatch for ${starId}: computed ${exact}, committed ${committed?.exactCellCount}`);
    }
  }
}

function validateFlankingAndConditions(conditions, repoRoot, errors) {
  const tuviRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuviRing.json'), 'utf8'));
  const phuRing = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/phuRing.json'), 'utf8'));
  const tuHoaMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/tuHoaMap.json'), 'utf8'));
  const locMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/locMap.json'), 'utf8'));
  const khoiMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/khoiMap.json'), 'utf8'));
  const vietMap = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/vietMap.json'), 'utf8'));

  // 1. Recompute phuRing flanking invariants
  const tuongIdx = phuRing.indexOf('Thiên Tướng');
  const proofOffsets = conditions.permanentPhuRingFlankingProof?.offsetsFromThienTuongMod12;
  const checkOffset = (vn, key) => (phuRing.indexOf(vn) - tuongIdx + 12) % 12 === proofOffsets?.[key];
  if (!checkOffset('Cự Môn', 'cu_mon') || !checkOffset('Thiên Lương', 'thien_luong')
      || !checkOffset('Phá Quân', 'pha_quan') || !checkOffset('Thất Sát', 'that_sat')
      || !checkOffset('Thái Âm', 'thai_am')) {
    errors.push('permanentPhuRingFlankingProof offsets mismatch against live phuRing.json');
  }

  // 2. Exhaustive Hình Kỵ Giáp Ấn & Tài Ấm Giáp Ấn + Nhật/Nguyệt flanks across 12 orbits x 10 stems x 12 hours
  let majorHinhKyCount = 0;
  let xkHinhKyCount = 0;
  let taiAmLocCount = 0;
  const sunMoonFlankedBranches = new Set();
  let sunMoonFlankTuViCount = 0;

  for (let tv = 1; tv <= 12; tv += 1) {
    const tp = fix12(18 - tv);
    const posOf = new Map();
    for (let i = 0; i < 12; i += 1) {
      if (tuviRing[i]) posOf.set(tuviRing[i], fix12(tv - i));
      if (phuRing[i]) posOf.set(phuRing[i], fix12(tp + i));
    }
    const tuong = posOf.get('Thiên Tướng');
    const m1 = fix12(tuong - 1);
    const p1 = fix12(tuong + 1);
    const sun = posOf.get('Thái Dương');
    const moon = posOf.get('Thái Âm');
    for (let b = 1; b <= 12; b += 1) {
      const bm = fix12(b - 1);
      const bp = fix12(b + 1);
      if ((sun === bm && moon === bp) || (sun === bp && moon === bm)) {
        sunMoonFlankedBranches.add(BRANCH_VN[b - 1]);
        if (b === tv) sunMoonFlankTuViCount += 1;
      }
    }
    for (let can = 0; can < 10; can += 1) {
      const kinh = fix12(locMap[can] + 1);
      const [hl, , , hky] = tuHoaMap[can];
      const kyPos = posOf.get(hky);
      const locPos = posOf.get(hl);
      if ((kinh === m1 && kyPos === p1) || (kinh === p1 && kyPos === m1)) majorHinhKyCount += 1;
      if (locPos === m1) taiAmLocCount += 1;
      if (hky === 'Văn Xương' || hky === 'Văn Khúc') {
        for (let h = 1; h <= 12; h += 1) {
          const hkPos = hky === 'Văn Xương' ? fix12(11 - h + 1) : fix12(5 + h - 1);
          if ((kinh === m1 && hkPos === p1) || (kinh === p1 && hkPos === m1)) xkHinhKyCount += 1;
        }
      }
    }
  }

  const hkStats = conditions.flankingFormationsComparison?.hinhKyGiapAn?.verifiedEngineExhaustiveCounts;
  const taStats = conditions.flankingFormationsComparison?.taiAmGiapAn?.verifiedEngineExhaustiveCounts;
  if (hkStats?.natalKinhDuongPlusMajorHoaKyCount !== majorHinhKyCount
      || hkStats?.natalKinhDuongPlusXuongKhucHoaKyCount !== xkHinhKyCount) {
    errors.push(`Hình Kỵ Giáp Ấn exhaustive counts mismatch: major=${majorHinhKyCount}, xk=${xkHinhKyCount}`);
  }
  if (taStats?.hoaLocAtCuMonOrbitStemPairsCount !== taiAmLocCount || taStats?.vuLuongFlankingThienTuongCount !== 0) {
    errors.push(`Tài Ấm Giáp Ấn exhaustive counts mismatch: hoaLocAtCuMon=${taiAmLocCount}`);
  }

  // 3. Recompute 5 pair flanking theorems
  const taHuuBranches = new Set();
  for (let m = 1; m <= 12; m += 1) {
    const ta = fix12(5 + m - 1);
    const huu = fix12(11 - m + 1);
    const d = (ta - huu + 12) % 12;
    if (d === 2) taHuuBranches.add(BRANCH_VN[fix12(huu + 1) - 1]);
    if (d === 10) taHuuBranches.add(BRANCH_VN[fix12(ta + 1) - 1]);
  }
  const xuongKhucBranches = new Set();
  const khongKiepBranches = new Set();
  for (let h = 1; h <= 12; h += 1) {
    const vx = fix12(11 - h + 1);
    const vk = fix12(5 + h - 1);
    const dx = (vx - vk + 12) % 12;
    if (dx === 2) xuongKhucBranches.add(BRANCH_VN[fix12(vk + 1) - 1]);
    if (dx === 10) xuongKhucBranches.add(BRANCH_VN[fix12(vx + 1) - 1]);
    const dk = fix12(12 - h + 1);
    const dki = fix12(12 + h - 1);
    const dkD = (dk - dki + 12) % 12;
    if (dkD === 2) khongKiepBranches.add(BRANCH_VN[fix12(dki + 1) - 1]);
    if (dkD === 10) khongKiepBranches.add(BRANCH_VN[fix12(dk + 1) - 1]);
  }
  const khoiVietBranches = new Set();
  for (let c = 0; c < 10; c += 1) {
    const k = khoiMap[c];
    const v = vietMap[c];
    const d = (k - v + 12) % 12;
    if (d === 2) khoiVietBranches.add(BRANCH_VN[fix12(v + 1) - 1]);
    if (d === 10) khoiVietBranches.add(BRANCH_VN[fix12(k + 1) - 1]);
  }

  const theorems = new Map((conditions.branchConstrainedPairFlankingTheorems?.theorems ?? []).map((t) => [t.theoremId, t]));
  const checkFlankSet = (id, actualSet) => {
    const expected = [...actualSet].sort();
    const committed = [...(theorems.get(id)?.allowedFlankedBranchesVn ?? [])].sort();
    if (JSON.stringify(expected) !== JSON.stringify(committed)) {
      errors.push(`Pair flanking theorem ${id} mismatch: computed ${expected.join(',')}, committed ${committed.join(',')}`);
    }
  };
  checkFlankSet('FLANK_TA_HUU', taHuuBranches);
  checkFlankSet('FLANK_XUONG_KHUC', xuongKhucBranches);
  checkFlankSet('FLANK_KHONG_KIEP', khongKiepBranches);
  checkFlankSet('FLANK_NHAT_NGUYET', sunMoonFlankedBranches);
  checkFlankSet('FLANK_KHOI_VIET', khoiVietBranches);
  if (theorems.get('FLANK_NHAT_NGUYET')?.flankingTuViOrbitsCount !== sunMoonFlankTuViCount) {
    errors.push('FLANK_NHAT_NGUYET flankingTuViOrbitsCount must equal 0');
  }

  // 4. Verify live B3 contracts & combinations references exist as described
  const d5Text = fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js'), 'utf8');
  if (!d5Text.includes('D5_NOT_ADOPTED') || !d5Text.includes("status: 'WITHHELD'")) {
    errors.push('Live d5VoChinhDieu.js state mismatch');
  }
  const formulaText = fs.readFileSync(path.join(repoRoot, 'backend/src/data/formulaV1.mjs'), 'utf8');
  for (const snippet of ["id: 'hinh_ky_giap_an'", "identityStatus: 'SCHOOL_GATED'", "id: 'tai_an_giao_tri'", "id: 'cat_xu_tang_hung'", "engineeringState: 'DISABLED'"]) {
    if (!formulaText.includes(snippet)) errors.push(`Live formulaV1.mjs mismatch: missing ${snippet}`);
  }
  const combos = JSON.parse(fs.readFileSync(path.join(repoRoot, 'backend/src/data/combinations.json'), 'utf8'));
  if (combos.length !== 63 || combos[21]?.name !== 'Hình Kỵ Giáp Ấn' || combos[41]?.name !== 'Tài Ấn Giao Trì' || combos[47]?.name !== 'Hình Tù Giáp Ấn' || combos[52]?.name !== 'Cát Xứ Tàng Hung') {
    errors.push('Live combinations.json expected combo_22/42/48/53 entries mismatch');
  }
  const catV2 = fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/semantics/formationsV3/catalogV2.js'), 'utf8');
  if (!catV2.includes('AN_IDENTITY_UNRESOLVED') || !catV2.includes("combo: 'combo_48'")) {
    errors.push('Live catalogV2.js missing expected combo_48 AN_IDENTITY_UNRESOLVED conflict');
  }
}

export function validateTrungChauData({ matrix, conditions, readmeText = null, repoRoot = DEFAULT_ROOT, checkLiveRepo = true, checkDiskPaths = true } = {}) {
  const errors = [];
  if (!matrix || typeof matrix !== 'object' || Array.isArray(matrix)) {
    return { valid: false, errors: ['star-systems-and-vcd-matrix.json must be a JSON object'], summary: null };
  }
  if (!conditions || typeof conditions !== 'object' || Array.isArray(conditions)) {
    return { valid: false, errors: ['thanh-pha-bien-conditions.json must be a JSON object'], summary: null };
  }

  if (matrix.schema !== 'b3.classical-source-research.trung-chau-star-systems-matrix/1') {
    errors.push(`Unexpected matrix schema: ${matrix.schema}`);
  }
  if (conditions.schema !== 'b3.classical-source-research.trung-chau-thanh-pha-bien-conditions/1') {
    errors.push(`Unexpected conditions schema: ${conditions.schema}`);
  }
  if (matrix.packageId !== 'trung-chau-star-systems-v1' || conditions.packageId !== 'trung-chau-star-systems-v1') {
    errors.push('packageId must be trung-chau-star-systems-v1 on both JSON files');
  }
  if (matrix.baselineCommit !== EXPECTED_BASELINE_COMMIT || conditions.baselineCommit !== EXPECTED_BASELINE_COMMIT) {
    errors.push(`baselineCommit must equal ${EXPECTED_BASELINE_COMMIT}`);
  }

  validateGovernanceBlock(matrix, MATRIX_JSON_PATH, errors);
  validateGovernanceBlock(conditions, CONDITIONS_JSON_PATH, errors);

  if (matrix.layer2TrungChauVcdBorrow?.status !== 'RESEARCH_COMPARATOR_ONLY_NOT_ADOPTED_IN_B3') {
    errors.push('layer2TrungChauVcdBorrow.status must remain RESEARCH_COMPARATOR_ONLY_NOT_ADOPTED_IN_B3');
  }

  checkClaimClassesRecursive(matrix, MATRIX_JSON_PATH, errors);
  checkClaimClassesRecursive(conditions, CONDITIONS_JSON_PATH, errors);

  errors.push(...findForbiddenEvaluativeFields(matrix, MATRIX_JSON_PATH));
  errors.push(...findForbiddenEvaluativeFields(conditions, CONDITIONS_JSON_PATH));

  checkQuarantineAndOverrides(JSON.stringify(matrix), MATRIX_JSON_PATH, errors);
  checkQuarantineAndOverrides(JSON.stringify(conditions), CONDITIONS_JSON_PATH, errors);

  const matrixAnchors = checkDiskPaths ? verifyInspectedFilesAndAnchors(matrix, MATRIX_JSON_PATH, repoRoot, errors) : 0;
  const conditionAnchors = checkDiskPaths ? verifyInspectedFilesAndAnchors(conditions, CONDITIONS_JSON_PATH, repoRoot, errors) : 0;

  if (checkLiveRepo) {
    validateTopologyAndSixtySystems(matrix, repoRoot, errors);
    validateSbZzAudit(matrix, repoRoot, errors);
    validateFlankingAndConditions(conditions, repoRoot, errors);
  }

  if (readmeText !== null) {
    errors.push(...validateReadmeLinks(readmeText, { repoRoot, readmePath: README_MD_PATH }));
  }

  return {
    valid: errors.length === 0,
    errors,
    summary: {
      packageId: matrix.packageId,
      baselineCommit: matrix.baselineCommit,
      sourceAuthentication: matrix.sourceAuthentication,
      rights: matrix.rights,
      editorialRelease: matrix.editorialRelease,
      schoolProfileIsolation: matrix.schoolProfileIsolation,
      orbits: matrix.tuPhuTopology?.sixSymmetricalOrbits?.length ?? 0,
      charts: matrix.tuPhuTopology?.twelveChartsFullMatrix?.length ?? 0,
      populatedSeats: matrix.tuPhuTopology?.globalCountsAcross12Charts144Palaces?.totalPopulatedMajorSeats ?? 0,
      soloSeats: matrix.tuPhuTopology?.globalCountsAcross12Charts144Palaces?.totalSoloMajorSeats ?? 0,
      dualSeats: matrix.tuPhuTopology?.globalCountsAcross12Charts144Palaces?.totalDualMajorSeats ?? 0,
      vcdSeats: matrix.tuPhuTopology?.globalCountsAcross12Charts144Palaces?.totalVoChinhDieuSeats ?? 0,
      sixtyStarSystems: matrix.sixtyStarSystemsDerivation?.sixtyStarSystems?.length ?? 0,
      vcdBorrowPairs: matrix.sixtyStarSystemsDerivation?.twelveVcdBorrowPairs?.length ?? 0,
      sbZzMajorCells: matrix.sbZzBrightnessAudit?.majorCells168FullTable?.length ?? 0,
      sbZzVsSbQsExact: matrix.sbZzBrightnessAudit?.majorStars168CellsSummary?.vsSbQs?.exactLabelMatchCount ?? 0,
      sbZzVsWqcExact: matrix.sbZzBrightnessAudit?.majorStars168CellsSummary?.vsWqcQingWs2?.exactLabelMatchCount ?? 0,
      sbZzVsT1Exact: matrix.sbZzBrightnessAudit?.majorStars168CellsSummary?.vsB3StarStatusT1?.exactFiveTierClassCount ?? 0,
      sbZzSupportingNonZeroStars: matrix.sbZzBrightnessAudit?.supportingStarsAudit?.supportingStars44Table?.length ?? 0,
      verifiedLineAnchors: matrixAnchors + conditionAnchors,
    },
  };
}

export function validateTrungChauPackage(repoRoot = DEFAULT_ROOT, { checkLiveRepo = true, checkDiskPaths = checkLiveRepo } = {}) {
  const errors = [];
  const matrixAbs = path.join(repoRoot, MATRIX_JSON_PATH);
  const condAbs = path.join(repoRoot, CONDITIONS_JSON_PATH);
  const readmeAbs = path.join(repoRoot, README_MD_PATH);

  for (const [abs, rel] of [[matrixAbs, MATRIX_JSON_PATH], [condAbs, CONDITIONS_JSON_PATH], [readmeAbs, README_MD_PATH]]) {
    if (!fs.existsSync(abs)) {
      return { valid: false, errors: [`Missing required file: ${rel}`], summary: null };
    }
  }

  const rawMatrix = fs.readFileSync(matrixAbs, 'utf8');
  const rawCond = fs.readFileSync(condAbs, 'utf8');
  const readmeText = fs.readFileSync(readmeAbs, 'utf8');

  assertCleanLfText(rawMatrix, MATRIX_JSON_PATH, errors);
  assertCleanLfText(rawCond, CONDITIONS_JSON_PATH, errors);

  let matrix;
  let conditions;
  try {
    matrix = JSON.parse(rawMatrix);
  } catch (err) {
    return { valid: false, errors: [`Invalid JSON in ${MATRIX_JSON_PATH}: ${err.message}`], summary: null };
  }
  try {
    conditions = JSON.parse(rawCond);
  } catch (err) {
    return { valid: false, errors: [`Invalid JSON in ${CONDITIONS_JSON_PATH}: ${err.message}`], summary: null };
  }

  const inner = validateTrungChauData({ matrix, conditions, readmeText, repoRoot, checkLiveRepo, checkDiskPaths });
  errors.push(...inner.errors);

  return {
    valid: errors.length === 0,
    errors,
    summary: inner.summary,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = validateTrungChauPackage(DEFAULT_ROOT);
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}
