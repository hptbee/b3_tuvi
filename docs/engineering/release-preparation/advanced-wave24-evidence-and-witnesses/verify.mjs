#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  validateTreeV3Ext,
  prepareFormationChartV3Ext,
  evaluateTreeV3Ext,
} from '../../../../backend/private/formationsV3Ext/index.js';
import { evaluateWave12Formation, evaluateWave16Formation } from '../../../../backend/private/trungChau60/index.js';
import { evaluateTrungChauVcdVirtualLayer } from '../../../../backend/private/trungChau60/vcdVirtualComparator.js';
import { EXTENDED_TU_HOA_PROFILES } from '../../../../backend/private/phiTinh/index.js';
import { resolvePalaceStemsAndLaiNhan } from '../../../../backend/private/phiTinh/flyingAndGraph.js';
import { classicalMajorPeriod } from '../../../../backend/src/time/classicalMajor.js';
import { modernMajorPeriod } from '../../../../backend/src/time/modernMajor.js';
import { modernMinorBranch } from '../../../../backend/src/time/modernMinor.js';
import { luuThaiTuePosition } from '../../../../backend/src/time/temporalStructure.js';
import {
  computeNatalVsAnnualDauQuanBoundary,
  d7ConventionAdoption,
} from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { verifyGoldenChartCorpus } from '../../../../backend/private/integrationHub/goldenChartCorpus.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const WAVE24_JSON_PATH = path.join(PKG_DIR, 'wave24-advanced-evidence-and-witnesses.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const AUDIT_DOC_PATH = path.join(PKG_DIR, 'FORMATION_AND_SCHOOL_EVIDENCE_AUDIT.md');
export const SYNTH_DOC_PATH = path.join(PKG_DIR, 'SEVEN_AXIS_AND_GOLDEN_WITNESSES.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave24AdvancedEvidence.test.mjs');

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

const EXPECTED_CONCLUSION_CATEGORIES = new Set([
  'INDEPENDENTLY_SUPPORTED',
  'COMPATIBLE',
  'CONDITIONAL_INTERACTION',
  'CONFLICTING_SCHOOL',
  'CONTEXT_DEPENDENT_PRECEDENCE',
  'UNRESOLVED_PRECEDENCE',
  'INSUFFICIENT_EVIDENCE',
]);

const sha256Hex = (s) => crypto.createHash('sha256').update(String(s), 'utf8').digest('hex');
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

function scanForbiddenKeys(val, pathPrefix = 'root') {
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) scanForbiddenKeys(val[i], `${pathPrefix}[${i}]`);
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      const tokens = splitTokens(k);
      for (const t of tokens) {
        assertCondition(!FORBIDDEN_EVALUATIVE.has(t), `Forbidden evaluative key token "${t}" at ${pathPrefix}.${k}`);
        assertCondition(!FORBIDDEN_INTERPRETIVE.has(t), `Forbidden interpretive key token "${t}" at ${pathPrefix}.${k}`);
        assertCondition(!FORBIDDEN_DATED.has(t), `Forbidden dated key token "${t}" at ${pathPrefix}.${k}`);
      }
      scanForbiddenKeys(v, `${pathPrefix}.${k}`);
    }
  }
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

function assertProofReceipt(obj, label) {
  assertCondition(typeof obj?.proofReceiptSha256 === 'string' && /^[a-f0-9]{64}$/.test(obj.proofReceiptSha256), `${label} invalid proofReceiptSha256`);
  const clone = { ...obj };
  delete clone.proofReceiptSha256;
  const computed = sha256Hex(canonicalJson(clone));
  assertCondition(computed === obj.proofReceiptSha256, `${label} proofReceiptSha256 mismatch`);
}

function makeEngineChart(input) {
  const conv = convertB3({ day: input.day, month: input.month, year: input.year });
  const { normalizedChart } = castLocalChart({
    day: input.day, month: input.month, year: input.year,
    hour: input.hour, gender: input.gender,
    calendarType: 'SOLAR',
    lunarOverride: {
      day: conv.lunar.lunarDay, month: conv.lunar.lunarMonth, year: conv.lunar.lunarYear,
      isLeap: conv.lunar.isLeapMonth, source: 'COMPUTED',
    },
  });
  return { chart: normalizedChart, conv };
}

function verifySnapshotMatchesEngine(snap, label) {
  const { chart, conv } = makeEngineChart(snap.input);
  const menh = chart.palaces.find((p) => p.functionId === 'menh');
  const than = chart.palaces.find((p) => p.isThan);
  assertCondition(menh.branchId === snap.menh.branchId, `${label} menh branchId mismatch`);
  assertCondition(than.branchId === snap.than.branchId && than.functionId === snap.than.functionId, `${label} than mismatch`);
  assertCondition((than.branchId - menh.branchId + 12) % 12 === snap.thanEvenOffsetFromMenh, `${label} than offset mismatch`);
  assertCondition([0, 2, 4, 6, 8, 10].includes(snap.thanEvenOffsetFromMenh), `${label} odd than offset violation`);
  assertCondition(conv.lunar.canName === snap.stemName && conv.lunar.chiName === snap.branchName, `${label} stem/branch mismatch`);
}

const OWNED_FILES_REL = new Set([
  'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/wave24-advanced-evidence-and-witnesses.v1.json',
  'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/README.md',
  'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/FORMATION_AND_SCHOOL_EVIDENCE_AUDIT.md',
  'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/SEVEN_AXIS_AND_GOLDEN_WITNESSES.md',
  'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/verify.mjs',
  'backend/test/anti2Wave24AdvancedEvidence.test.mjs',
]);

const VALID_WAVE12_16_PROFILES = new Set([
  'NAM_PHAI_W1',
  'LUC_BAN_TRIEU',
  'VUONG_DINH_CHI',
  'TRUNG_CHAU_COMPARATIVE',
]);

function verifyGitScopeGuard() {
  const baseCommit = execFileSync('git', ['rev-parse', '--verify', 'origin/main^{commit}'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim();
  assertCondition(/^[a-f0-9]{40}$/.test(baseCommit), `Invalid origin/main commit: ${baseCommit}`);

  const diffBuf = execFileSync('git', ['diff', '-z', '--name-only', 'origin/main...HEAD'], {
    cwd: REPO_ROOT,
    encoding: 'buffer',
  });
  const diffPaths = diffBuf.toString('utf8').split('\0').filter(Boolean);
  for (const rel of diffPaths) {
    assertCondition(OWNED_FILES_REL.has(rel), `Scope violation in git diff origin/main...HEAD: ${rel}`);
  }

  const statusBuf = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: REPO_ROOT,
    encoding: 'buffer',
  });
  const statusStr = statusBuf.toString('utf8');
  const tokens = statusStr.split('\0');
  const dirtyPaths = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const entry = tokens[i];
    if (!entry) continue;
    assertCondition(entry.length >= 4 && entry[2] === ' ', `Malformed porcelain-z entry: ${entry}`);
    const xy = entry.slice(0, 2);
    const p1 = entry.slice(3);
    dirtyPaths.push(p1);
    if (xy[0] === 'R' || xy[0] === 'C' || xy[1] === 'R' || xy[1] === 'C') {
      i += 1;
      const p2 = tokens[i];
      if (p2) dirtyPaths.push(p2);
    }
  }
  for (const rel of dirtyPaths) {
    assertCondition(OWNED_FILES_REL.has(rel), `Scope violation in git status: ${rel}`);
  }
  return { baseCommit, diffCount: diffPaths.length, dirtyCount: dirtyPaths.length };
}

export function verifyWave24AdvancedEvidence() {
  const gitScope = verifyGitScopeGuard();
  const jsonText = checkFileHygiene(WAVE24_JSON_PATH, true);
  const readmeText = checkFileHygiene(README_PATH, true);
  checkFileHygiene(AUDIT_DOC_PATH, true);
  checkFileHygiene(SYNTH_DOC_PATH, true);
  checkFileHygiene(__filename, true);
  checkFileHygiene(TEST_PATH, true);

  for (const mdPath of [README_PATH, AUDIT_DOC_PATH, SYNTH_DOC_PATH]) {
    const brokenLinks = checkMarkdownFile(mdPath, REPO_ROOT);
    assertCondition(brokenLinks.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(brokenLinks)}`);
  }

  const doc = JSON.parse(jsonText);
  scanForbiddenKeys(doc, 'wave24');
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'governance');

  const withoutPkgSha = { ...doc };
  delete withoutPkgSha.packageSha256;
  const computedPkgSha = sha256Hex(canonicalJson(withoutPkgSha));
  assertCondition(computedPkgSha === doc.packageSha256, `packageSha256 mismatch: expected ${doc.packageSha256}, got ${computedPkgSha}`);
  assertCondition(readmeText.includes(doc.packageSha256), 'README.md must pin exact packageSha256');

  // Consume Wave 23 for cross-validation
  const w23Path = path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json');
  const w23 = JSON.parse(fs.readFileSync(w23Path, 'utf8'));
  const w23SpecMap = Object.fromEntries(w23.workstreamD01_formationImplementationReadiness.actionableFormationSpecs.map((s) => [s.canonicalId, s]));

  // ---- D01 verification ----
  const d01 = doc.workstreamD01_formationEvidenceAudit;
  assertGovernanceLocks(d01, 'D01');
  assertProofReceipt(d01, 'D01');
  assertCondition(d01.actionableSpecsAuditedCount === 14 && d01.validatedAstCount === 42, 'Expected 14 specs and 42 validated ASTs');
  const auditedCombos = new Set(d01.priorityDisputedCombinations6.map((c) => c.combinationId));
  for (const reqCombo of ['combo_01', 'combo_03', 'combo_09', 'combo_10', 'combo_41', 'combo_46']) {
    assertCondition(auditedCombos.has(reqCombo), `D01 missing priority disputed combo ${reqCombo}`);
  }
  // Verify combo_46 validateTreeV3Ext passes while evaluateTreeV3Ext fails closed on 256-node guardSafePlainData
  const c46Spec = w23SpecMap['A3-W16-COMBO46-PARITY'];
  const c46Valid = validateTreeV3Ext(c46Spec.astTrees[1].ast);
  assertCondition(c46Valid.valid === true && c46Valid.nodeCount === 49, 'combo_46 breaker AST expected valid=true, nodeCount=49');
  const { chart: c46Chart } = makeEngineChart(c46Spec.liveWitnesses[1].input);
  const c46Prep = prepareFormationChartV3Ext({
    chart: c46Chart, schoolProfileId: 'TRUNG_CHAU', provenance: { kind: 'ENGINE_CAST' },
    birthContext: { hour: c46Spec.liveWitnesses[1].input.hour, gender: c46Spec.liveWitnesses[1].input.gender },
  });
  const c46Eval = evaluateTreeV3Ext(c46Spec.astTrees[1].ast, c46Prep.handle, { schoolProfileId: 'TRUNG_CHAU' });
  assertCondition(
    c46Eval.status === 'UNRESOLVED' &&
    c46Eval.blocked?.[0]?.reasonCode === 'TREE_LIMIT_OR_SHAPE' &&
    c46Eval.trace?.[0]?.reasonCode === 'TREE_LIMIT_OR_SHAPE',
    'combo_46 must reproduce UNRESOLVED with TREE_LIMIT_OR_SHAPE in blocked/trace'
  );

  // Verify combo_22 relative_offset_branch D-3 bypass bug still present on base SHA
  const c22Spec = w23SpecMap['A3-SPEC-WM22-07'];
  const { chart: c22Chart } = makeEngineChart(c22Spec.liveWitnesses[0].input);
  const c22Prep = prepareFormationChartV3Ext({
    chart: c22Chart, schoolProfileId: 'TRUNG_CHAU', provenance: { kind: 'ENGINE_CAST' },
    birthContext: { hour: c22Spec.liveWitnesses[0].input.hour, gender: c22Spec.liveWitnesses[0].input.gender },
  });
  assertCondition(evaluateTreeV3Ext(c22Spec.astTrees[0].ast, c22Prep.handle, { schoolProfileId: 'TRUNG_CHAU' }).status === 'MATCH', 'combo_22 D-3 bypass reproduction failed');

  // Verify committed WF12-03 / WF16-05 / WF16-07 checks match using valid schoolProfile enums
  for (const chk of d01.committedEvaluatorChecks) {
    assertCondition(VALID_WAVE12_16_PROFILES.has(chk.schoolProfile), `Invalid schoolProfile in JSON: ${chk.schoolProfile}`);
    const { chart } = makeEngineChart(chk.input);
    const res = chk.evaluatorId === 'WF12-03'
      ? evaluateWave12Formation(chart, 'WF12-03', { schoolProfile: chk.schoolProfile })
      : evaluateWave16Formation(chart, chk.evaluatorId, { schoolProfile: chk.schoolProfile });
    const reasons = Array.isArray(res?.reasonCodes) ? res.reasonCodes : [];
    assertCondition(!reasons.includes('UNKNOWN_SCHOOL_PROFILE'), `${chk.evaluatorId}/${chk.schoolProfile} produced UNKNOWN_SCHOOL_PROFILE`);
    assertCondition(res?.state === chk.state, `${chk.evaluatorId}/${chk.schoolProfile} state mismatch: ${res?.state} vs ${chk.state}`);
    assertCondition(canonicalJson(reasons) === canonicalJson(chk.reasonCodes), `${chk.evaluatorId}/${chk.schoolProfile} reasonCodes mismatch`);
  }

  // ---- D02 verification ----
  const d02 = doc.workstreamD02_breakerRestorationAndCoexistence;
  assertGovernanceLocks(d02, 'D02');
  assertProofReceipt(d02, 'D02');
  assertCondition(d02.classicalImpossibilityProofs.length === 3, 'Expected 3 classical impossibility proofs');
  for (const w of d02.discriminatingWitnesses) {
    verifySnapshotMatchesEngine(w.snapshot, w.witnessId);
    const s = w23SpecMap[w.specId];
    const { chart } = makeEngineChart(w.snapshot.input);
    const prep = prepareFormationChartV3Ext({
      chart, schoolProfileId: 'TRUNG_CHAU', provenance: { kind: 'ENGINE_CAST' },
      birthContext: { hour: w.snapshot.input.hour, gender: w.snapshot.input.gender },
    });
    for (const a of s.astTrees) {
      const r = evaluateTreeV3Ext(a.ast, prep.handle, { schoolProfileId: 'TRUNG_CHAU' });
      const actual = r.reasonCode ? `${r.status}(${r.reasonCode})` : r.status;
      assertCondition(actual === w.outcomes[a.role], `${w.witnessId}/${a.role} outcome mismatch: ${actual} vs ${w.outcomes[a.role]}`);
    }
  }

  // ---- D03 verification ----
  const d03 = doc.workstreamD03_vcdAndMenhThanGeometry;
  assertGovernanceLocks(d03, 'D03');
  assertProofReceipt(d03, 'D03');
  assertCondition(d03.vcdHardInvariant.neverCopyOppositeStarsIntoNatalPlacements === true, 'VCD invariant flag must be true');
  const { chart: vcdChart } = makeEngineChart(d03.vcdHardInvariant.witnessInput);
  const vcdRes = evaluateTrungChauVcdVirtualLayer(vcdChart, 'menh');
  assertCondition(
    vcdRes.borrowedStarsMutateOccupancy === false &&
    vcdRes.geometryGrantsBorrowing === false &&
    vcdRes.d5AuthorityState === 'D5_NOT_ADOPTED' &&
    vcdRes.status === 'UNRESOLVED_D5' &&
    vcdRes.canonicalBorrowedMainStarIds.length === 0,
    'VCD comparator must remain non-mutating and fail-closed under D5_NOT_ADOPTED'
  );
  assertCondition(d03.evenOffsetThanGeometry.hourParityWitnesses12.length === 12, 'Expected 12 hour parity witnesses');
  for (const hw of d03.evenOffsetThanGeometry.hourParityWitnesses12) {
    const { chart } = makeEngineChart({ day: 15, month: 6, year: 1984, hour: hw.hour, gender: 1 });
    const m = chart.palaces.find((p) => p.functionId === 'menh');
    const t = chart.palaces.find((p) => p.isThan);
    assertCondition((t.branchId - m.branchId + 12) % 12 === hw.offsetMod12 && [0, 2, 4, 6, 8, 10].includes(hw.offsetMod12), `Hour ${hw.hour} even offset mismatch`);
  }

  // ---- D04 verification ----
  const d04 = doc.workstreamD04_tuHoaFiveDisputedStemsAudit;
  assertGovernanceLocks(d04, 'D04');
  assertProofReceipt(d04, 'D04');
  assertCondition(
    d04.khamThienLock.attestedCellCount === 21 &&
    d04.khamThienLock.unresolvedCellCount === 19 &&
    d04.khamThienLock.totalCellCount === 40 &&
    d04.khamThienLock.promotedToPrimaryAttestation === false &&
    d04.khamThienLock.winnerProfileId === null &&
    d04.khamThienLock.decisionOutcome === 'AI_NO_DECISION',
    'Kham Thien 21/40 lock mismatch'
  );
  const ktProf = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
  let ktAtt = 0;
  let ktUnres = 0;
  for (const arr of Object.values(ktProf.rows)) {
    for (const c of arr) {
      if (c === 'UNRESOLVED_OR_GATED') ktUnres += 1; else ktAtt += 1;
    }
  }
  assertCondition(ktAtt === 21 && ktUnres === 19, 'Live EXTENDED_TU_HOA_PROFILES Kham Thien count mismatch');
  assertCondition(d04.fiveUnresolvedStemsMatrix.length === 5, 'Expected 5 disputed stems');
  for (const row of d04.fiveUnresolvedStemsMatrix) {
    for (const [pid, prof] of Object.entries(EXTENDED_TU_HOA_PROFILES)) {
      assertCondition(canonicalJson(row.byProfile[pid]) === canonicalJson(prof.rows[row.stem]), `Stem ${row.stem} profile ${pid} mismatch`);
    }
  }

  // ---- D05 verification ----
  const d05 = doc.workstreamD05_temporalDoctrineAndCalendarBoundaries;
  assertGovernanceLocks(d05, 'D05');
  assertProofReceipt(d05, 'D05');
  assertCondition(d05.wpqPredicateScopes.length === 8, 'Expected WPQ-01..08');
  const tw = d05.classicalVsMultiPlateWitness;
  assertCondition(tw.lifeEventPredictionsEmitted === 0, 'Temporal witness must emit 0 lifeEventPredictions');
  const { chart: t90Chart, conv: t90Conv } = makeEngineChart(tw.input);
  const t90Menh = t90Chart.palaces.find((p) => p.isMenh);
  const cm90 = classicalMajorPeriod({
    menhBranchId: t90Menh.branchId, cucNumber: t90Chart.cuc.number, birthYearStem: t90Conv.lunar.canName,
    gender: 1, nominalAge: tw.nominalAge,
    natalLunar: { lunarMonth: t90Conv.lunar.lunarMonth, lunarDay: t90Conv.lunar.lunarDay, isLeapMonth: t90Conv.lunar.isLeapMonth },
  });
  const mm90 = modernMajorPeriod({ menhBranchId: t90Menh.branchId, cucNumber: t90Chart.cuc.number, birthYearBranch: t90Conv.lunar.chiName, gender: 1, nominalAge: tw.nominalAge });
  assertCondition(cm90.branch === tw.classicalMajorQuanshu.branch && mm90.branch === tw.modernMajorIztro.branch, 'Temporal major period divergence mismatch');
  assertCondition(modernMinorBranch({ birthYearBranch: t90Conv.lunar.chiName, gender: 1, nominalAge: tw.nominalAge }) === tw.modernMinorBranch, 'Minor branch mismatch');
  const ltt90 = luuThaiTuePosition(t90Chart, { view: { date: { day: 15, month: 6, year: 2006 }, timezone: 'Asia/Ho_Chi_Minh' }, conventions: { yearBoundary: 'lunar_new_year' } });
  assertCondition(ltt90.branch === tw.luuThaiTue2006.branch && ltt90.status === 'SUPPORTED', 'Luu Thai Tue mismatch');
  const dq90 = computeNatalVsAnnualDauQuanBoundary({ birthYearBranch: t90Conv.lunar.chiIndex, viewingYearBranch: 11, anSaoMonth: t90Conv.lunar.lunarMonth, birthHour: 5 });
  assertCondition(dq90.resolution === 'UNRESOLVED' && dq90.reasonCode === tw.dauQuanBoundary.reasonCode, 'Dau Quan boundary mismatch');

  const b2117 = d05.uncertainCalendarWitness2117;
  assertCondition(isB3LunarYearUncertain(b2117.date) === true && convertB3(b2117.date).calendar.certainty === 'BOUNDARY_UNCERTAIN', '2117-02-01 check failed');
  const phi2117 = resolvePalaceStemsAndLaiNhan(0, castLocalChart({ ...b2117.date, hour: 10, gender: 1 }).normalizedChart, {});
  assertCondition(phi2117.status === 'UNRESOLVED' && phi2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', '2117-02-01 Phi Tinh fail-closed check failed');

  const l1995 = d05.leapMonthWitness1995;
  const conv1995 = convertB3(l1995.date);
  assertCondition(isB3LunarYearUncertain(l1995.date) === false && conv1995.lunar.lunarMonth === 8 && conv1995.lunar.isLeapMonth === true, '1995-10-03 leap 8th check failed');
  assertCondition(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', { tampered: true }) === 'NOT_ADOPTED', 'D7 closed default failed');

  // ---- D06-D08 verification ----
  const d06_d08 = doc.workstreamD06_D08_sevenAxis18RuleSynthesisAudit;
  assertGovernanceLocks(d06_d08, 'D06-D08');
  assertProofReceipt(d06_d08, 'D06-D08');
  assertCondition(d06_d08.naturalGroupings3.length === 3, 'Expected 3 natural groupings');
  let axesSeen = 0;
  let rulesSeen = 0;
  const seenCats = new Set();
  for (const grp of d06_d08.naturalGroupings3) {
    assertGovernanceLocks(grp, grp.groupId);
    assertProofReceipt(grp, grp.groupId);
    for (const ax of grp.axes) {
      assertGovernanceLocks(ax, ax.axisId);
      assertProofReceipt(ax, ax.axisId);
      axesSeen += 1;
      for (const r of ax.auditedRules) {
        assertGovernanceLocks(r, r.ruleId);
        assertProofReceipt(r, r.ruleId);
        assertCondition(EXPECTED_CONCLUSION_CATEGORIES.has(r.conclusionCategory), `${r.ruleId} invalid conclusionCategory`);
        seenCats.add(r.conclusionCategory);
        verifySnapshotMatchesEngine(r.discriminatingWitness.snapshot, r.discriminatingWitness.witnessId);
        rulesSeen += 1;
      }
    }
  }
  assertCondition(axesSeen === 7 && rulesSeen === 18 && seenCats.size === 7, `Expected 7 axes, 18 rules, 7 categories; got ${axesSeen}/${rulesSeen}/${seenCats.size}`);

  // ---- D09 verification ----
  const d09 = doc.workstreamD09_crossSchoolGoldenEvidenceCorpus;
  assertGovernanceLocks(d09, 'D09');
  assertProofReceipt(d09, 'D09');
  const gc = verifyGoldenChartCorpus();
  assertCondition(gc.ok === true && gc.totalEntriesEvaluated === 106 && gc.passedEntriesCount === 106 && gc.failedEntriesCount === 0, 'Committed goldenChartCorpus check failed');
  assertCondition(gc.corpusDigest === d09.reusedCommittedCorpus.corpusDigest, 'Golden corpusDigest mismatch');
  assertCondition(d09.representativeEntries.length === 15, 'Expected 15 representative Wave 24 corpus entries');
  for (const entry of d09.representativeEntries) {
    verifySnapshotMatchesEngine(entry.liveSnapshot, entry.corpusEntryId);
  }

  // ---- D10 verification ----
  const d10 = doc.workstreamD10_rollingIndependentReviewStatus;
  assertGovernanceLocks(d10, 'D10');
  assertProofReceipt(d10, 'D10');
  assertCondition(d10.githubPullRequestsSnapshot.openAnti3FormationOrSynthesisPrsCount === 0, 'Expected 0 open Anti 3 formation/synthesis PRs');

  return {
    ok: true,
    gitScopeGuardPassed: true,
    ownedFilesCount: OWNED_FILES_REL.size,
    baseCommit: gitScope.baseCommit,
    packageSha256: doc.packageSha256,
    specsAudited: d01.actionableSpecsAuditedCount,
    validatedAsts: d01.validatedAstCount,
    executedW23Witnesses: d01.executedW23WitnessCount,
    d02DiscriminatingWitnesses: d02.discriminatingWitnesses.length,
    khamThienAttested: d04.khamThienLock.attestedCellCount,
    khamThienUnresolved: d04.khamThienLock.unresolvedCellCount,
    axesCount: axesSeen,
    rulesCount: rulesSeen,
    committedGoldenCorpusTotal: gc.totalEntriesEvaluated,
    wave24RepresentativeCorpusCount: d09.representativeEntries.length,
  };
}

if (process.argv.includes('--check')) {
  const summary = verifyWave24AdvancedEvidence();
  console.log(JSON.stringify(summary, null, 2));
}
