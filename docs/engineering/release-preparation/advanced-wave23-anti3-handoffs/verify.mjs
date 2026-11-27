#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 23 Cohort D (Workstreams D01-D03):
 *   - `wave23-advanced-anti3-handoffs.v1.json`
 *   - `README.md`
 *
 * Zero external npm dependencies (runs cleanly on clean worktrees).
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { DIA_CHI } from '../../../../backend/src/engine/constants.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  TU_HOA_PROFILE_IDS,
  TU_HOA_SLOTS,
  TU_HOA_STEMS,
  tuHoaCarrier,
  verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { D3_CONTRACT, createD3Hook, profileSetIdentity } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
  D7_CONTRACT,
  D7_CONVENTION_DECISIONS,
  D7_WAVE2_BOUNDARY_LOCKS,
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { classicalMajorPeriod } from '../../../../backend/src/time/classicalMajor.js';
import { modernMajorPeriod, modernMajorStem } from '../../../../backend/src/time/modernMajor.js';
import { modernMinorBranch } from '../../../../backend/src/time/modernMinor.js';
import { luuThaiTuePosition } from '../../../../backend/src/time/temporalStructure.js';
import { validateTreeV3Ext } from '../../../../backend/private/formationsV3Ext/schemaAndAuthority.js';
import { WAVE16_FORMATION_CATALOG } from '../../../../backend/private/trungChau60/wave16FormationsExt.js';
import {
  LAI_NHAN_BRANCH_BY_STEM,
  enumerateAll120LaiNhanStates,
  identifyLaiNhanCung,
} from '../../../../backend/private/phiTinh/palaceStemsAndLaiNhan.js';
import {
  PHI_TINH_MODES,
  buildPhiHoaGraph,
  detectPhiHoaStructuralPatterns,
  resolvePalaceStemsAndLaiNhan,
} from '../../../../backend/private/phiTinh/flyingAndGraph.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const WAVE23_JSON_PATH = path.join(PKG_DIR, 'wave23-advanced-anti3-handoffs.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave23AdvancedAnti3Handoffs.test.mjs');

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVALUATIVE = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const FORBIDDEN_INTERPRETIVE = new Set([
  'meaning', 'text', 'polarity', 'netpolarity', 'net_polarity', 'valence',
  'fortune', 'good', 'bad', 'prose', 'summary', 'advice',
]);

const FORBIDDEN_DATED = new Set([
  'datedevent', 'deathdate', 'eventdate', 'eventdates', 'eventday', 'fortunedate',
  'happenson', 'marriagedate', 'occursat', 'occurson', 'predicteddate', 'predictedevent',
  'predictiondate', 'when',
]);

const EXPECTED_GAP_CLASSES = new Set(['IMPLEMENTED', 'PARTIAL', 'DUPLICATED', 'MISSING']);
const EXPECTED_CONCLUSION_CATEGORIES = new Set([
  'INDEPENDENTLY_SUPPORTED',
  'COMPATIBLE',
  'CONDITIONAL_INTERACTION',
  'CONFLICTING_SCHOOL',
  'CONTEXT_DEPENDENT_PRECEDENCE',
  'UNRESOLVED_PRECEDENCE',
  'INSUFFICIENT_EVIDENCE',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');
const splitTokens = (k) => String(k).replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function checkFileHygiene(absPath, checkLocalPathLeak = true) {
  assertCondition(fs.existsSync(absPath), `Missing file: ${path.relative(REPO_ROOT, absPath)}`);
  const buf = fs.readFileSync(absPath);
  assertCondition(!buf.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(buf.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  if (checkLocalPathLeak) {
    assertCondition(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak in ${path.relative(REPO_ROOT, absPath)}`);
  }
  return text;
}

function assertGovernanceLocks(obj, label) {
  assertCondition(obj?.status === 'INERT', `${label} status must be INERT`);
  assertCondition(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assertCondition(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
  assertCondition(obj?.registeredInV3Release === false, `${label} registeredInV3Release must be false`);
  assertCondition(obj?.interpretationAllowed === false, `${label} interpretationAllowed must be false`);
  assertCondition(obj?.publicExposure === false, `${label} publicExposure must be false`);
  assertCondition(obj?.promotedToCatalog === false, `${label} promotedToCatalog must be false`);
  assertCondition(obj?.runtimeActivated === false, `${label} runtimeActivated must be false`);
  assertCondition(obj?.ownerAuthorized === false, `${label} ownerAuthorized must be false`);
  assertCondition(obj?.releaseAuthorized === false, `${label} releaseAuthorized must be false`);
  assertCondition(obj?.isPermissionToPublish === false, `${label} isPermissionToPublish must be false`);
  assertCondition(obj?.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  assertCondition(obj?.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assertCondition(obj?.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assertCondition(obj?.expertVerified === false, `${label} expertVerified must be false`);
  assertCondition(obj?.winnerProfileId === null, `${label} winnerProfileId must be null`);
  assertCondition(obj?.decisionOutcome === 'AI_NO_DECISION', `${label} decisionOutcome must be AI_NO_DECISION`);
  assertCondition(obj?.definiteFutureEventPredictionsAllowed === false, `${label} definiteFutureEventPredictionsAllowed must be false`);
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
  assertCondition(obj?.universalPrecedence === null, `${label} universalPrecedence must be null`);
}

function assertProofReceipt(item, label) {
  const clone = structuredClone(item);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && recorded.length === 64, `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

function scanKeysAndPaths(node, prefix = '$') {
  if (typeof node === 'string') {
    assertCondition(!LOCAL_PATH_LEAK_RE.test(node), `Local path leaked in JSON string at ${prefix}`);
    return;
  }
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((el, idx) => scanKeysAndPaths(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    const kl = k.toLowerCase();
    const toks = splitTokens(k);
    assertCondition(
      !FORBIDDEN_EVALUATIVE.has(kl) && !FORBIDDEN_INTERPRETIVE.has(kl) && !FORBIDDEN_DATED.has(kl) && !toks.some((t) => FORBIDDEN_EVALUATIVE.has(t)),
      `Forbidden key "${k}" at ${prefix}.${k}`,
    );
    scanKeysAndPaths(v, `${prefix}.${k}`);
  }
}

function verifyLiveWitness(w, label) {
  assertCondition(w?.castSource === 'ENGINE_CAST', `${label} castSource must be ENGINE_CAST`);
  const val = validateChartInput(w.input);
  assertCondition(val.ok === true, `${label} invalid chart input`);
  const conv = convertB3({ day: val.value.day, month: val.value.month, year: val.value.year });
  assertCondition(conv.ok === true && conv.calendar.certainty === 'COMPUTED', `${label} calendar not COMPUTED`);
  assertCondition(isB3LunarYearUncertain(val.value) === false, `${label} lunarYearUncertain must be false`);
  const ch = castLocalChart(val.value).normalizedChart;
  assertCondition(ch.ok === true, `${label} castLocalChart failed`);
  const menh = ch.palaces.find((p) => p.functionId === 'menh');
  const than = ch.palaces.find((p) => p.isThan);
  assertCondition(menh.branchId === w.menh.branchId && menh.branchName === w.menh.branchName, `${label} menh mismatch`);
  assertCondition(JSON.stringify(menh.stars.map((s) => s.starId)) === JSON.stringify(w.menh.starsInPalace), `${label} menh stars mismatch`);
  assertCondition(than.functionId === w.than.functionId && than.branchId === w.than.branchId, `${label} than mismatch`);
}

export function verifyWave23AdvancedAnti3Handoffs() {
  const pkgText = checkFileHygiene(WAVE23_JSON_PATH, true);
  const readmeText = checkFileHygiene(README_PATH, true);
  checkFileHygiene(__filename, true);
  checkFileHygiene(TEST_PATH, true);

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const doc = JSON.parse(pkgText);
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeysAndPaths(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');

  // ---- D01 verification ----
  const d01 = doc.workstreamD01_formationImplementationReadiness;
  assertGovernanceLocks(d01, 'D01');
  assertProofReceipt(d01, 'D01');
  assertCondition(Array.isArray(d01.gapMatrix24) && d01.gapMatrix24.length === 24, 'Expected 24 gapMatrix24 entries');
  const counts = { IMPLEMENTED: 0, PARTIAL: 0, DUPLICATED: 0, MISSING: 0 };
  for (const g of d01.gapMatrix24) {
    assertCondition(EXPECTED_GAP_CLASSES.has(g.classification), `${g.gapId} invalid classification ${g.classification}`);
    counts[g.classification] += 1;
  }
  assertCondition(JSON.stringify(counts) === JSON.stringify(d01.gapClassificationCounts), 'D01 gap counts mismatch');

  assertCondition(Array.isArray(d01.actionableFormationSpecs) && d01.actionableFormationSpecs.length === 14, 'Expected 14 D01 actionable specs');
  const wf1607 = WAVE16_FORMATION_CATALOG.find((d) => d.formationKey === 'WF16-07');
  const wf1607AstCheck = validateTreeV3Ext(wf1607.astProfiles[0].breakingConditions.ast);
  assertCondition(wf1607AstCheck.valid === true && wf1607AstCheck.nodeCount === 49 && wf1607AstCheck.maxDepth === 3, 'WF16-07 breaking AST check failed');
  let astCount = 0;
  let d01WitnessCount = 0;
  for (const spec of d01.actionableFormationSpecs) {
    assertGovernanceLocks(spec.governanceLocks, spec.canonicalId);
    assertProofReceipt(spec, spec.canonicalId);
    assertCondition(Array.isArray(spec.astTrees) && spec.astTrees.length === 3, `${spec.canonicalId} must have 3 AST trees`);
    for (const t of spec.astTrees) {
      const v = validateTreeV3Ext(t.ast);
      assertCondition(v.valid === true, `${spec.canonicalId}.${t.role} invalid AST: ${JSON.stringify(v.errors)}`);
      assertCondition(v.nodeCount === t.validation.nodeCount && v.maxDepth === t.validation.maxDepth, `${spec.canonicalId}.${t.role} AST metrics mismatch`);
      astCount += 1;
    }
    assertCondition(Array.isArray(spec.liveWitnesses) && spec.liveWitnesses.length >= 2, `${spec.canonicalId} needs >=2 live witnesses`);
    for (const w of spec.liveWitnesses) {
      verifyLiveWitness(w, `${spec.canonicalId}:${w.role}`);
      d01WitnessCount += 1;
    }
  }

  // ---- D02 verification ----
  const d02 = doc.workstreamD02_tuHoaPhiTinhKhamThienContracts;
  assertGovernanceLocks(d02, 'D02');
  assertProofReceipt(d02, 'D02');
  const th = d02.tuHoa10StemAndDisputedVariantsContract;
  assertGovernanceLocks(th, 'D02.tuHoa');
  assertCondition(th.profileSetSha256 === profileSetIdentity().profileSetSha256, 'profileSetSha256 mismatch');
  assertCondition(verifyRuntimeEngineProfile().ok === true, 'verifyRuntimeEngineProfile failed');
  assertCondition(th.activeD3Contract === D3_CONTRACT, 'D3_CONTRACT drift');
  assertCondition(th.tenStemMatrix10x10.length === TU_HOA_STEMS.length, 'Expected 10 stems in D02 matrix');

  const all120 = enumerateAll120LaiNhanStates();
  assertCondition(all120.length === 120 && all120.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12), '120 Lai Nhan bijection failed');
  assertCondition(LAI_NHAN_BRANCH_BY_STEM.every((b) => b >= 3 && b <= 12), 'LAI_NHAN_BRANCH_BY_STEM invariant failed');

  let d02WitnessCount = 0;
  for (const w of d02.discriminatingLiveWitnesses.phiTinhAndLaiNhanWitnesses6) {
    const ch = castLocalChart(w.input).normalizedChart;
    const ln = identifyLaiNhanCung(ch.lunar.canIndex, ch);
    assertCondition(ln.laiNhanBranchId === w.laiNhanCung.branchId && ln.laiNhanFunctionId === w.laiNhanCung.functionId, `${w.role} Lai Nhan mismatch`);
    const g18 = buildPhiHoaGraph(ch, { mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET, tuHoaProfileId: 'bac-phai-kham-thien-18-star' });
    assertCondition(g18.edgeStats.resolvedEdgeCount === w.khamThienPartial18.resolvedEdgeCount, `${w.role} g18 resolved mismatch`);
    const g18Rt = buildPhiHoaGraph(ch, { mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET, tuHoaProfileId: 'RUNTIME_ENGINE' });
    const pat = detectPhiHoaStructuralPatterns(g18Rt);
    assertCondition(g18Rt.edgesSha256 === w.khamThien18RuntimeRef.edgesSha256 && pat.lyTamCount === w.khamThien18RuntimeRef.lyTamCount && pat.huongTamCount === w.khamThien18RuntimeRef.huongTamCount, `${w.role} g18Rt mismatch`);
    d02WitnessCount += 1;
  }

  for (const imp of d02.discriminatingLiveWitnesses.disputedStemD3AndGraphWitnesses5) {
    const ch = castLocalChart(imp.input).normalizedChart;
    const gRt = buildPhiHoaGraph(ch, { mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX, tuHoaProfileId: 'RUNTIME_ENGINE' });
    assertCondition(gRt.edgesSha256 === imp.runtimeEdgesSha256, `${imp.role} runtimeEdgesSha256 mismatch`);
    for (const sl of imp.d3HookOutcomes) {
      const carrier = tuHoaCarrier('RUNTIME_ENGINE', ch.lunar.canIndex, sl.slot);
      assertCondition(carrier === sl.probeCarrierStarId, `${imp.role} ${sl.slot} carrier mismatch`);
      const statuses = TU_HOA_PROFILE_IDS.map((pid) =>
        createD3Hook(pid, { layer: 'NATAL' })(
          { op: 'tu_hoa', target: 'menh', star: carrier, hoa: sl.slot },
          'condition',
          '$',
          { natal: { canIndex: ch.lunar.canIndex }, evalLeaf: () => ({ status: 'MATCH' }) },
        ).status,
      );
      const merged = new Set(statuses).size === 1 ? statuses[0] : 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT';
      assertCondition(merged === sl.mergedD3Outcome, `${imp.role} ${sl.slot} D3 outcome mismatch`);
    }
    d02WitnessCount += 1;
  }

  const tp = d02.temporalPredicateContracts;
  assertGovernanceLocks(tp, 'D02.temporal');
  assertCondition(tp.activeD7Contract === D7_CONTRACT && tp.d7Status === D7_WAVE2_BOUNDARY_LOCKS.status, 'D7 contract/status drift');
  assertCondition(tp.predicates8.length === 8, 'Expected 8 temporal predicates WPQ-01..08');
  const forgedCap = {
    kind: 'forged-authority-capability',
    activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
    lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
  };
  assertCondition(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', forgedCap) === 'NOT_ADOPTED', 'D7 forged cap check failed');

  for (const tw of d02.discriminatingLiveWitnesses.temporalAndGateWitnesses6) {
    assertCondition(tw.lifeEventPredictionsEmitted === 0, `${tw.role} must emit 0 lifeEventPredictions`);
    const ch = castLocalChart(tw.input).normalizedChart;
    const menh = ch.palaces.find((p) => p.isMenh);
    const cm = classicalMajorPeriod({
      menhBranchId: menh.branchId,
      cucNumber: ch.cuc.number,
      birthYearStem: ch.lunar.canName,
      gender: tw.input.gender,
      nominalAge: tw.nominalAge,
      natalLunar: { lunarMonth: ch.lunar.lunarMonth, lunarDay: ch.lunar.lunarDay, isLeapMonth: ch.lunar.isLeapMonth },
    });
    assertCondition(cm.status === tw.classicalMajorQuanshu.status, `${tw.role} cm status mismatch`);
    const mm = modernMajorPeriod({ menhBranchId: menh.branchId, cucNumber: ch.cuc.number, birthYearBranch: ch.lunar.chiName, gender: tw.input.gender, nominalAge: tw.nominalAge });
    assertCondition(mm.branch === tw.modernMajorIztro.branch, `${tw.role} mm branch mismatch`);
    assertCondition(modernMajorStem({ birthYearStemIndex: ch.lunar.canIndex, selectedBranchId: DIA_CHI.indexOf(mm.branch) }) === tw.modernMajorIztro.decadeStem, `${tw.role} mmStem mismatch`);
    assertCondition(modernMinorBranch({ birthYearBranch: ch.lunar.chiName, gender: tw.input.gender, nominalAge: tw.nominalAge }) === tw.modernMinorBranch, `${tw.role} minor mismatch`);
    const ltt = luuThaiTuePosition(ch, { view: { date: tw.viewDate, timezone: 'Asia/Ho_Chi_Minh' }, conventions: { yearBoundary: 'lunar_new_year' } });
    assertCondition(ltt.status === tw.luuThaiTueQuanshu.status && ltt.branch === tw.luuThaiTueQuanshu.branch, `${tw.role} luuThaiTue mismatch`);
    const dq = computeNatalVsAnnualDauQuanBoundary({
      birthYearBranch: ch.lunar.chiIndex,
      viewingYearBranch: DIA_CHI.indexOf(ltt.branch),
      anSaoMonth: ch.lunar.lunarMonth,
      birthHour: ch.lunar.hourBranchIndex ?? (Math.floor(((tw.input.hour + 1) % 24) / 2) + 1),
    });
    assertCondition(dq.resolution === 'UNRESOLVED' && dq.annualBranchId === tw.dauQuanBoundary.annualBranchId, `${tw.role} Dau Quan mismatch`);
    d02WitnessCount += 1;
  }

  const b2117 = tp.boundaryCalendarWitness2117;
  assertCondition(isB3LunarYearUncertain(b2117.date) === true && convertB3(b2117.date).calendar.certainty === 'BOUNDARY_UNCERTAIN', '2117-02-01 check failed');
  const uncPhi = resolvePalaceStemsAndLaiNhan(0, castLocalChart({ ...b2117.date, hour: 10, gender: 1 }).normalizedChart, {});
  assertCondition(uncPhi.status === 'UNRESOLVED' && uncPhi.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', '2117-02-01 phiTinh fail-closed mismatch');

  // ---- D03 verification ----
  const d03 = doc.workstreamD03_controlledSynthesisContracts;
  assertGovernanceLocks(d03, 'D03');
  assertProofReceipt(d03, 'D03');
  assertCondition(d03.conclusionCategories7.length === 7 && d03.conclusionCategories7.every((c) => EXPECTED_CONCLUSION_CATEGORIES.has(c.categoryId)), 'Invalid D03 conclusionCategories7');
  assertCondition(d03.axisContracts7.length === 7, 'Expected 7 D03 axis contracts');
  const seenCategories = new Set();
  let d03RulesCount = 0;
  let d03WitnessCount = 0;
  for (const ax of d03.axisContracts7) {
    assertGovernanceLocks(ax, ax.axisId);
    assertProofReceipt(ax, ax.axisId);
    for (const r of ax.ruleSpecs) {
      assertGovernanceLocks(r, r.ruleId);
      assertCondition(EXPECTED_CONCLUSION_CATEGORIES.has(r.conclusionCategory), `${r.ruleId} invalid conclusionCategory`);
      seenCategories.add(r.conclusionCategory);
      d03RulesCount += 1;
    }
    for (const w of ax.liveCastLocalChartWitnesses) {
      verifyLiveWitness(w, `${ax.axisId}:${w.role}`);
      d03WitnessCount += 1;
    }
  }
  assertCondition(seenCategories.size === 7, `All 7 conclusion categories must be represented, got ${seenCategories.size}`);

  assertCondition(readmeText.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readmeText.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    ok: true,
    packageSha256,
    d01GapEntriesCount: d01.gapMatrix24.length,
    d01ActionableSpecsCount: d01.actionableFormationSpecs.length,
    d01AstTreesValidated: astCount,
    d01WitnessCount,
    d02WitnessCount,
    d03AxesCount: d03.axisContracts7.length,
    d03RulesCount,
    d03WitnessCount,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave23AdvancedAnti3Handoffs();
  console.log(
    `PASS Wave 23 Cohort D check: ${res.d01GapEntriesCount} D01 gap entries (${res.d01ActionableSpecsCount} actionable specs, `
    + `${res.d01AstTreesValidated} valid ASTs, ${res.d01WitnessCount} witnesses), ${res.d02WitnessCount} D02 live witnesses, `
    + `${res.d03AxesCount} D03 axes (${res.d03RulesCount} rules, ${res.d03WitnessCount} witnesses) (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
