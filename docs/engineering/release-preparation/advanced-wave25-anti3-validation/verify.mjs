#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { evaluateFormation } from '../../../../backend/src/knowledge/semantics/formationsV3/evaluate.js';
import { prepareFormationChart } from '../../../../backend/src/knowledge/semantics/formationsV3/chartFacts.js';
import {
  createInertSpecProbeToken,
  validateTreeV3Ext,
  prepareFormationChartV3Ext,
  evaluateTreeV3Ext,
  evaluateRelativeOffsetBranchLeaf,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
  WAVE24_COMBO41_SPLIT_CATALOG,
  WAVE24_GAP_RECONCILIATION_MATRIX_24,
  verifyTrungChau63CatalogDisposition,
  evaluateWave12Formation,
  evaluateWave16Formation,
  verifyCombo01LocTonKinhDaInvariant,
  evaluateWm22Combo01TuPhu,
  evaluateWm22Combo03CoNguyetDongLuong,
  verifyCombo10MaoCoHostInvariant,
  evaluateWm22Combo10NhatChieuLoiMon,
  verifyCombo09HoiSoleMajorInvariant,
  evaluateWm22Combo09NguyetLangThienMon,
  verifyCombo41MathematicalProofs,
  evaluateCombo41SplitFormations,
  evaluateCombo46ParityAudit,
  evaluateWm22Combo22ThienTuongFlankCanonical,
  verifyWave24Implemented11AndDeprecated4,
  verifyAllWave24MathematicalInvariants,
} from '../../../../backend/private/trungChau60/index.js';
import {
  EXTENDED_TU_HOA_PROFILES,
  chartDigestLocal,
  inspectCrossSchoolTuHoaStemMatrix,
  compareChartTuHoaPlacementsAcrossProfiles,
  inspectWanli1607HistoricalMatrix,
  lookupWanli1607RecordByCell,
  compareChartAgainstWanli1607Provenance,
  inspectWpqTemporalContractMapping,
  evaluateAllWpqTemporalPredicates,
  evaluateDauQuanAndLeapBoundaryContract,
} from '../../../../backend/private/phiTinh/index.js';
import {
  evaluatePrivateStructural,
  evaluateWholeChartPipeline,
  evaluateControlledSynthesisAxes,
  evaluateControlledSynthesisRule,
  deduplicateSynthesisClaims,
} from '../../../../backend/private/integrationHub/index.js';
import {
  getGoldenChartCorpus,
  verifyGoldenChartCorpus,
} from '../../../../backend/private/integrationHub/goldenChartCorpus.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const WAVE25_JSON_PATH = path.join(PKG_DIR, 'wave25-anti3-evidence-validation.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const AUDIT_E01_E07_PATH = path.join(PKG_DIR, 'FORMATIONS_AND_TUHOA_AUDIT_E01_E07.md');
export const SYNTH_E08_E10_PATH = path.join(PKG_DIR, 'SYNTHESIS_AND_GOLDEN_HANDOFF_E08_E10.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave25Anti3Validation.test.mjs');

export const MAX_JSON_LINES = 4500;

export const OWNED_FILES_REL = new Set([
  'docs/engineering/release-preparation/advanced-wave25-anti3-validation/wave25-anti3-evidence-validation.v1.json',
  'docs/engineering/release-preparation/advanced-wave25-anti3-validation/README.md',
  'docs/engineering/release-preparation/advanced-wave25-anti3-validation/FORMATIONS_AND_TUHOA_AUDIT_E01_E07.md',
  'docs/engineering/release-preparation/advanced-wave25-anti3-validation/SYNTHESIS_AND_GOLDEN_HANDOFF_E08_E10.md',
  'docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs',
  'backend/test/anti2Wave25Anti3Validation.test.mjs',
]);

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
  assertCondition(chartDigestLocal(chart) === snap.chartDigest, `${label} chartDigest mismatch`);
}

export function parsePorcelainV1Z(statusText) {
  const tokens = String(statusText).split('\0');
  const dirtyPaths = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const entry = tokens[i];
    if (!entry) continue;
    if (entry.length < 4 || entry[2] !== ' ') {
      return { ok: false, dirtyPaths: [] };
    }
    const xy = entry.slice(0, 2);
    const p1 = entry.slice(3);
    if (!p1) {
      return { ok: false, dirtyPaths: [] };
    }
    dirtyPaths.push(p1);
    if (xy[0] === 'R' || xy[0] === 'C' || xy[1] === 'R' || xy[1] === 'C') {
      i += 1;
      const p2 = tokens[i];
      if (typeof p2 !== 'string' || p2.length === 0) {
        return { ok: false, dirtyPaths: [] };
      }
      dirtyPaths.push(p2);
    }
  }
  return { ok: true, dirtyPaths };
}

export function isOwnedFilePath(rel) {
  return typeof rel === 'string' && OWNED_FILES_REL.has(rel);
}

export function checkGitScopePaths({ diffPaths = [], dirtyPaths = [] } = {}) {
  for (const rel of diffPaths) {
    if (!isOwnedFilePath(rel)) {
      return false;
    }
  }
  for (const rel of dirtyPaths) {
    if (!isOwnedFilePath(rel)) {
      return false;
    }
  }
  return { clean: true, diffCount: diffPaths.length, dirtyCount: dirtyPaths.length };
}

export function checkGitScopeClean({ baseRef = 'origin/main' } = {}) {
  const baseCommit = execFileSync('git', ['rev-parse', '--verify', `${baseRef}^{commit}`], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  }).trim();
  if (!/^[a-f0-9]{40}$/.test(baseCommit)) {
    return false;
  }

  const diffBuf = execFileSync('git', ['diff', '-z', '--name-only', `${baseRef}...HEAD`], {
    cwd: REPO_ROOT,
    encoding: 'buffer',
  });
  const diffPaths = diffBuf.toString('utf8').split('\0').filter(Boolean);

  const statusBuf = execFileSync('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], {
    cwd: REPO_ROOT,
    encoding: 'buffer',
  });
  const parsedStatus = parsePorcelainV1Z(statusBuf.toString('utf8'));
  if (!parsedStatus.ok) {
    return false;
  }

  const pathCheck = checkGitScopePaths({ diffPaths, dirtyPaths: parsedStatus.dirtyPaths });
  if (!pathCheck) {
    return false;
  }

  return { clean: true, baseCommit, diffCount: pathCheck.diffCount, dirtyCount: pathCheck.dirtyCount };
}

export function verifyGitScopeGuard() {
  const res = checkGitScopeClean();
  if (!res) {
    throw new Error('Git scope guard failed closed (non-owned file or invalid git state)');
  }
  return res;
}

export function verifyWave25Anti3Validation({
  strictPrScope = process.argv.includes('--strict-pr-scope'),
} = {}) {
  const gitScope = strictPrScope ? verifyGitScopeGuard() : null;

  const jsonText = checkFileHygiene(WAVE25_JSON_PATH, true);
  const readmeText = checkFileHygiene(README_PATH, true);
  checkFileHygiene(AUDIT_E01_E07_PATH, true);
  checkFileHygiene(SYNTH_E08_E10_PATH, true);
  checkFileHygiene(__filename, true);
  checkFileHygiene(TEST_PATH, true);

  const jsonLineCount = jsonText.split('\n').length - 1;
  assertCondition(jsonLineCount > 0 && jsonLineCount < MAX_JSON_LINES, `JSON line count ${jsonLineCount} must be < ${MAX_JSON_LINES}`);

  for (const mdPath of [README_PATH, AUDIT_E01_E07_PATH, SYNTH_E08_E10_PATH]) {
    const brokenLinks = checkMarkdownFile(mdPath, REPO_ROOT);
    assertCondition(brokenLinks.length === 0, `Broken markdown links in ${path.basename(mdPath)}: ${JSON.stringify(brokenLinks)}`);
  }

  const doc = JSON.parse(jsonText);
  scanForbiddenKeys(doc, 'wave25');
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'governance');

  const withoutPkgSha = { ...doc };
  delete withoutPkgSha.packageSha256;
  const computedPkgSha = sha256Hex(canonicalJson(withoutPkgSha));
  assertCondition(computedPkgSha === doc.packageSha256, `packageSha256 mismatch: expected ${doc.packageSha256}, got ${computedPkgSha}`);
  assertCondition(readmeText.includes(doc.packageSha256), 'README.md must pin exact packageSha256');

  const w23Path = path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json');
  const w23 = JSON.parse(fs.readFileSync(w23Path, 'utf8'));
  const w23SpecMap = Object.fromEntries(w23.workstreamD01_formationImplementationReadiness.actionableFormationSpecs.map((s) => [s.canonicalId, s]));
  const w24Path = path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/wave24-advanced-evidence-and-witnesses.v1.json');
  const w24 = JSON.parse(fs.readFileSync(w24Path, 'utf8'));

  const probeToken = createInertSpecProbeToken({
    mode: 'INERT_SPEC_PROBE', d1BrightnessActive: true, d3TuHoaActive: true, sp01MarkerActive: true, d7TemporalAdopted: false,
  });

  // ---- E01: combo_22 D-3 bypass ----
  const e01 = doc.workstreamE01_combo22D3BypassAudit;
  assertGovernanceLocks(e01, 'E01');
  assertProofReceipt(e01, 'E01');
  verifySnapshotMatchesEngine(e01.witnessSnapshot, 'E01-combo22');
  const { chart: c22Chart } = makeEngineChart(e01.witnessSnapshot.input);
  const c22Ast0 = w23SpecMap['A3-SPEC-WM22-07'].astTrees[0].ast;
  const c22V1Prep = prepareFormationChart({ chart: c22Chart, provenance: { kind: 'ENGINE_CAST' } });
  const c22V1Eval = evaluateFormation('FD-01', c22V1Prep.handle);
  assertCondition(c22V1Eval.status === e01.publicCallChains.fd01EvaluationStatus, 'E01 public V1 FD-01 status mismatch');
  const c22ExtPrep = prepareFormationChartV3Ext({
    chart: c22Chart, schoolProfileId: 'TRUNG_CHAU', provenance: { kind: 'ENGINE_CAST' }, birthContext: { hour: 22, gender: 1 },
  });
  const c22ExtTree = evaluateTreeV3Ext(c22Ast0, c22ExtPrep.handle, { schoolProfileId: 'TRUNG_CHAU' });
  const c22LeafDirect = evaluateRelativeOffsetBranchLeaf(c22Ast0.items[3].items[0], c22ExtPrep.handle, '$.items[3].items[0]');
  const c22Wf1208 = evaluateWave12Formation(c22Chart, 'WF12-08');
  const c22Recon = evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart);
  const c22ReconProbe = evaluateWm22Combo22ThienTuongFlankCanonical(c22Chart, { probeToken });
  const c22Hub = evaluatePrivateStructural(c22Chart, { includeWave24Reconciliation: true });
  const c22Pipe = evaluateWholeChartPipeline(e01.witnessSnapshot.input, { includeWave24Reconciliation: true });
  // Additive historical reconciliation (PR #1009 + Wave 26/Phase 3): preserve the immutable pre-#1009 Wave 25
  // receipt intact inside wave25-anti3-evidence-validation.v1.json while asserting current live post-#1009
  // fail-closed D-3 gating (UNRESOLVED by default; THANH_CACH only under explicit probeToken with d3TuHoaActive).
  assertCondition(e01.privateCallChains.evaluateTreeV3Ext.status === 'MATCH', 'E01 historical pre-#1009 receipt mutated');
  assertCondition(e01.privateCallChains.evaluateWm22Combo22ThienTuongFlankCanonical.state === 'THANH_CACH', 'E01 historical pre-#1009 recon receipt mutated');
  assertCondition(c22ExtTree.status === 'UNRESOLVED', 'E01 post-#1009 evaluateTreeV3Ext must fail closed UNRESOLVED');
  assertCondition(c22LeafDirect.status === 'UNRESOLVED', 'E01 post-#1009 evaluateRelativeOffsetBranchLeaf must fail closed UNRESOLVED');
  assertCondition(c22Wf1208.state === e01.privateCallChains.evaluateWave12Formation_WF12_08.state, 'E01 WF12-08 state mismatch');
  assertCondition(c22Recon.state === 'UNRESOLVED', 'E01 post-#1009 recon default must fail closed UNRESOLVED');
  assertCondition(c22ReconProbe.state === 'THANH_CACH', 'E01 post-#1009 recon with explicit D-3 probeToken must reach THANH_CACH');
  assertCondition(c22Hub.sections.trungChau60.data.wave24Reconciliation.workstreamC.C02_combo_22.state === 'UNRESOLVED', 'E01 post-#1009 hub C02 default must fail closed UNRESOLVED');
  assertCondition(c22Pipe.layers.layer2.wave24FormationsReconciliation.workstreamC.C02_combo_22.state === 'UNRESOLVED', 'E01 post-#1009 pipeline C02 default must fail closed UNRESOLVED');

  // ---- E02: combo_46 parity & budgets ----
  const e02 = doc.workstreamE02_combo46ParityAndBudgetAudit;
  assertGovernanceLocks(e02, 'E02');
  assertProofReceipt(e02, 'E02');
  const c46Tree49 = w23SpecMap['A3-W16-COMBO46-PARITY'].astTrees[1].ast;
  const c46Val = validateTreeV3Ext(c46Tree49);
  assertCondition(c46Val.valid === true && c46Val.nodeCount === 49, 'E02 combo_46 49-node validation failed');
  assertCondition(e02.geometryParityCases.length === 5, 'E02 expected 5 geometry cases');
  for (const gcCase of e02.geometryParityCases) {
    verifySnapshotMatchesEngine(gcCase.snapshot, gcCase.snapshot.witnessId);
    const { chart } = makeEngineChart(gcCase.snapshot.input);
    const prep = prepareFormationChartV3Ext({
      chart, schoolProfileId: 'TRUNG_CHAU', provenance: { kind: 'ENGINE_CAST' },
      birthContext: { hour: gcCase.snapshot.input.hour, gender: gcCase.snapshot.input.gender },
    });
    const evalTptc = evaluateTreeV3Ext(c46Tree49, prep.handle, { schoolProfileId: 'TRUNG_CHAU' });
    const wf16 = evaluateWave16Formation(chart, 'WF16-07');
    const audit = evaluateCombo46ParityAudit(chart);
    assertCondition(evalTptc.status === gcCase.evaluateTreeV3ExtStatus, `${gcCase.snapshot.witnessId} eval status mismatch`);
    assertCondition(wf16.state === gcCase.wf1607State, `${gcCase.snapshot.witnessId} WF16-07 state mismatch`);
    assertCondition(audit.kinhDaGeometry === gcCase.kinhDaGeometry, `${gcCase.snapshot.witnessId} geometry mismatch`);
    assertCondition(audit.proceduralMatchesCanonicalTptcAst === true, `${gcCase.snapshot.witnessId} parity failed`);
  }
  const valid64Ast = { op: 'or', items: Array.from({ length: 7 }, () => ({ op: 'or', items: Array.from({ length: 8 }, () => ({ op: 'branch', target: 'menh', branches: ['Tí'] })) })) };
  assertCondition(validateTreeV3Ext(valid64Ast).valid === true && evaluateTreeV3Ext(valid64Ast, c22ExtPrep.handle).status === 'NO_MATCH', 'E02 valid 64-node tree check failed');
  const huge300 = { op: 'or', items: Array.from({ length: 300 }, () => ({ op: 'branch', target: 'menh', branches: ['Tí'] })) };
  assertCondition(validateTreeV3Ext(huge300).valid === false && evaluateTreeV3Ext(huge300, c22ExtPrep.handle).blocked?.[0]?.reasonCode === 'TREE_NODES_EXCEEDED', 'E02 huge300 check failed');

  // ---- E03-E04: combo_01, 03, 09, 10, 41a/b & 63 dispositions ----
  const e03 = doc.workstreamE03_E04_formationsAndCatalog63Audit;
  assertGovernanceLocks(e03, 'E03-E04');
  assertProofReceipt(e03, 'E03-E04');
  assertCondition(verifyCombo01LocTonKinhDaInvariant().ok === true, 'combo_01 Loc/Kinh/Da invariant failed');
  verifySnapshotMatchesEngine(e03.combo01Audit.hoaLinhWitness.snapshot, 'E03-combo01-linh');
  const c01Hl = evaluateWm22Combo01TuPhu(makeEngineChart(e03.combo01Audit.hoaLinhWitness.snapshot.input).chart, { probeToken });
  assertCondition(c01Hl.state === e03.combo01Audit.hoaLinhWitness.probeState && c01Hl.matchedBreakerStars.length === 0 && c01Hl.activeBreakers.length === 0, 'E03 combo_01 Hoa/Linh omission check mismatch');
  verifySnapshotMatchesEngine(e03.combo01Audit.restorationWitness.snapshot, 'E03-combo01-restore');
  const c01Rst = evaluateWm22Combo01TuPhu(makeEngineChart(e03.combo01Audit.restorationWitness.snapshot.input).chart, { probeToken });
  assertCondition(c01Rst.state === 'CUU_GIAI_RESTORED' && c01Rst.bothKept === true, 'E03 combo_01 restoration check failed');

  verifySnapshotMatchesEngine(e03.combo03Audit.establishmentWitness.snapshot, 'E03-combo03-est');
  verifySnapshotMatchesEngine(e03.combo03Audit.targetHoaKyBreakerWitness.snapshot, 'E03-combo03-brk');
  const c03Est = evaluateWm22Combo03CoNguyetDongLuong(makeEngineChart(e03.combo03Audit.establishmentWitness.snapshot.input).chart, { probeToken, conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' } });
  const c03Brk = evaluateWm22Combo03CoNguyetDongLuong(makeEngineChart(e03.combo03Audit.targetHoaKyBreakerWitness.snapshot.input).chart, { probeToken, conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' } });
  assertCondition(c03Est.state === 'THANH_CACH' && c03Est.stabilizerActive === true, 'E03 combo_03 est mismatch');
  assertCondition(c03Brk.state === 'PHA_CACH_BROKEN' && c03Brk.hoaKyZoneBreakdown.samePalaceTarget === 'MATCH', 'E03 combo_03 brk mismatch');

  assertCondition(verifyCombo09HoiSoleMajorInvariant().ok === true, 'combo_09 sole_major invariant failed');
  verifySnapshotMatchesEngine(e03.combo09Audit.tyHourWitness.snapshot, 'E03-combo09-ty');
  verifySnapshotMatchesEngine(e03.combo09Audit.hoiHourDnGateWitness.snapshot, 'E03-combo09-hoi');
  const c09Hoi = evaluateWm22Combo09NguyetLangThienMon(makeEngineChart(e03.combo09Audit.hoiHourDnGateWitness.snapshot.input).chart, { probeToken });
  assertCondition(c09Hoi.state === 'UNRESOLVED' && c09Hoi.reasonCodes.includes('DN_BOUNDARY_OPEN'), 'E03 combo_09 DN gate failed');

  assertCondition(verifyCombo10MaoCoHostInvariant().ok === true, 'combo_10 Mao cohost invariant failed');
  verifySnapshotMatchesEngine(e03.combo10Audit.nonThaiDuongHoaKyExclusionWitness.snapshot, 'E03-combo10-non-td');
  const c10NonTd = evaluateWm22Combo10NhatChieuLoiMon(makeEngineChart(e03.combo10Audit.nonThaiDuongHoaKyExclusionWitness.snapshot.input).chart, { probeToken });
  assertCondition(c10NonTd.nonThaiDuongHoaKyExcluded === true && c10NonTd.thaiDuongHoaKyScopedStatus === 'NO_MATCH' && c10NonTd.anyStarHoaKyInTptcStatus === 'MATCH', 'E03 combo_10 sourceStarId scoping failed');

  assertCondition(
    e03.combo41SplitAudit.canonicalCombo41Count === 1 &&
    e03.combo41SplitAudit.catalogSubEntriesCount === 2 &&
    e03.combo41SplitAudit.subEntriesIndividuallyCountedToward63 === false,
    'E03 combo_41 split audit countsToward63 locks mismatch'
  );
  assertCondition(
    WAVE24_COMBO41_SPLIT_CATALOG.length === 2 &&
    WAVE24_COMBO41_SPLIT_CATALOG.every((x) => x.countsTowardCanonical63 === false) &&
    verifyCombo41MathematicalProofs().ok === true,
    'E03 combo_41 split catalog/proofs failed'
  );
  for (const w of e03.combo41SplitAudit.witnesses) {
    verifySnapshotMatchesEngine(w.snapshot, w.snapshot.witnessId);
    const res = evaluateCombo41SplitFormations(makeEngineChart(w.snapshot.input).chart, { probeToken });
    assertCondition(res.legacyWf1605State === w.legacyWf1605State && res.combo_41a.state === w.combo41aState && res.combo_41b.state === w.combo41bState, `${w.label} combo_41 state mismatch`);
  }

  const disp63 = verifyTrungChau63CatalogDisposition();
  const invAll = verifyAllWave24MathematicalInvariants();
  const c07Reg = verifyWave24Implemented11AndDeprecated4(c22Chart);
  assertCondition(disp63.ok === true && disp63.totalReconciled === 63 && disp63.overlapCount === 0 && disp63.forcedSyntheticFormationsCount === 0, 'E04 63-disposition failed');
  assertCondition(WAVE24_GAP_RECONCILIATION_MATRIX_24.length === 24 && invAll.ok === true && c07Reg.implemented11Summary.deprecated4VerifiedInAstExtProofs7 === true, 'E04 invariants/deprecated failed');

  // ---- E05-E07: Tu Hoa 400/381/19, Kham Thien 21/40, Wanli 44, WPQ Temporal ----
  const e05 = doc.workstreamE05_E07_tuHoaWanliAndWpqAudit;
  assertGovernanceLocks(e05, 'E05-E07');
  assertProofReceipt(e05, 'E05-E07');
  const tuHoaMatrix = inspectCrossSchoolTuHoaStemMatrix();
  assertCondition(tuHoaMatrix.winnerProfileId === null && tuHoaMatrix.counts.totalProfiles === 10, 'E05 Tu Hoa matrix check failed');
  let att = 0; let unres = 0; let ktAtt = 0; let ktUnres = 0;
  for (const [pid, prof] of Object.entries(EXTENDED_TU_HOA_PROFILES)) {
    for (const arr of Object.values(prof.rows)) {
      for (const c of arr) {
        if (c === 'UNRESOLVED_OR_GATED') unres += 1; else att += 1;
        if (pid === 'bac-phai-kham-thien-attested-partial') {
          if (c === 'UNRESOLVED_OR_GATED') ktUnres += 1; else ktAtt += 1;
        }
      }
    }
  }
  assertCondition(att === 381 && unres === 19 && ktAtt === 21 && ktUnres === 19, 'E05 400/381/19 or Kham Thien 21/40 count mismatch');
  const ktComp = compareChartTuHoaPlacementsAcrossProfiles({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
  for (let i = 0; i < 4; i += 1) {
    assertCondition(ktComp.slots[i].placementsByProfile['bac-phai-kham-thien-attested-partial'].resolutionStatus === e05.tuHoaMatrixAudit.canhChartKhamThienSample1990[i].khamThienResolution, 'E05 Kham Thien sample mismatch');
  }

  const wanli = inspectWanli1607HistoricalMatrix();
  assertCondition(wanli.totalRecords === 44 && wanli.dispositionCounts.VERIFIED_EQUIVALENT === 0 && wanli.namPhaiCastRulesUnchanged === true, 'E06 Wanli 44 check failed');
  const wanliComp = compareChartAgainstWanli1607Provenance({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
  assertCondition(wanliComp.conditionalEquivalenceAutoPromoted === false, 'E06 conditional auto-promotion check failed');
  const wanliSample = lookupWanli1607RecordByCell(e05.wanli1607Audit.sampleConditionalCell.cell);
  assertCondition(wanliSample.record.autoEquivalentToNamPhai === false && wanliSample.record.releasableInV3 === false, 'E06 conditional record isolation failed');

  const wpqMap = inspectWpqTemporalContractMapping();
  assertCondition(wpqMap.totalPredicates === 8 && wpqMap.predicates8.every((c) => c.silentSubstitutionAllowed === false), 'E07 WPQ-01..08 mapping failed');
  verifySnapshotMatchesEngine(e05.wpqTemporalAudit.leapDay15Rollover2023.snapshot, 'E07-2023-04-05');
  const wpq2023 = evaluateAllWpqTemporalPredicates({ day: 5, month: 4, year: 2023, hour: 10, gender: 1 }, { day: 15, month: 6, year: 2025 });
  assertCondition(wpq2023.ok === true && wpq2023.predicates.WPQ_08.b3AnSaoMonth === 3 && wpq2023.predicates.WPQ_04.canonicalBoundaryCheck.resolution === 'UNRESOLVED', 'E07 2023-04-05 leap day-15 rollover failed');
  verifySnapshotMatchesEngine(e05.wpqTemporalAudit.leapDay10Conflict1995.snapshot, 'E07-1995-10-03');
  const wpq1995 = evaluateAllWpqTemporalPredicates({ day: 3, month: 10, year: 1995, hour: 10, gender: 1 }, { day: 15, month: 6, year: 2025 });
  assertCondition(wpq1995.ok === true && wpq1995.predicates.WPQ_08.classicalMajorLeapGateStatus === 'BLOCKED', 'E07 1995-10-03 leap day-10 block failed');
  const wpq2117 = evaluateAllWpqTemporalPredicates({ day: 1, month: 2, year: 2117, hour: 10, gender: 1 }, { day: 15, month: 6, year: 2118 });
  const dq2117 = evaluateDauQuanAndLeapBoundaryContract({ day: 1, month: 2, year: 2117, hour: 10, gender: 1 }, { day: 15, month: 6, year: 2118 });
  assertCondition(isB3LunarYearUncertain({ day: 1, month: 2, year: 2117 }) === true && wpq2117.ok === false && wpq2117.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' && dq2117.ok === false, 'E07 2117-02-01 fail-closed check failed');

  // ---- E08-E10: Controlled Synthesis & Non-Duplicate Golden Handoff ----
  const e08 = doc.workstreamE08_E10_synthesisAndGoldenHandoff;
  assertGovernanceLocks(e08, 'E08-E10');
  assertProofReceipt(e08, 'E08-E10');
  const csBase = evaluateControlledSynthesisAxes({ day: 1, month: 1, year: 1974, hour: 0, gender: 1 });
  assertCondition(csBase.totalAxesCount === 7 && csBase.totalRulesCount === 18, 'E08 expected 7 axes / 18 rules');
  assertCondition(
    csBase.ruleImplementationStatusSummary.IMPLEMENTED === 5 &&
    csBase.ruleImplementationStatusSummary.PARTIAL === 8 &&
    csBase.ruleImplementationStatusSummary.BLOCKED_BY_GATE === 5,
    'E08 expected exact 5/8/5 rule status split'
  );
  assertCondition(csBase.conclusionCategories.length === 7 && csBase.conclusionCategories.every((c) => EXPECTED_CONCLUSION_CATEGORIES.has(c)), 'E08 expected 7 conclusion categories');
  const csVcdBorrow = evaluateControlledSynthesisRule('R-AX02-01', { day: 2, month: 1, year: 1984, hour: 10, gender: 1 }, { queryContext: { requireVcdBorrowing: true } });
  assertCondition(csVcdBorrow.evaluation.reasonCode === 'D5_NOT_ADOPTED', 'E08 VCD borrowing refusal failed');
  const sharedStarDedup = deduplicateSynthesisClaims([
    { source: 'W1_TONGYUAN_H', star: 'thai_am', condition: 'HOST_AT_HOI', anchor: 'menh@HOST', profile: 'NAM_PHAI_QUANSHU', period: 'NATAL', axisId: 'SYNTH-AX-01', ruleId: 'R-AX01-01' },
    { source: 'W1_TONGYUAN_H', star: 'thai_am', condition: 'HOST_AT_HOI', anchor: 'menh@HOST', profile: 'NAM_PHAI_QUANSHU', period: 'NATAL', axisId: 'SYNTH-AX-02', ruleId: 'R-AX02-01' },
    { source: 'W1_TONGYUAN_H', star: 'thai_am', condition: 'HOST_AT_HOI', anchor: 'menh@HOST', profile: 'TRUNG_CHAU_VUONG_DINH_CHI', period: 'NATAL', axisId: 'SYNTH-AX-01', ruleId: 'R-AX01-02' },
    { source: 'W1_TONGYUAN_H', star: 'thai_am', condition: 'HOST_AT_HOI', anchor: 'menh@HOST', profile: 'NAM_PHAI_QUANSHU', period: 'DAI_HAN', axisId: 'SYNTH-AX-01', ruleId: 'R-AX01-02' },
    { source: 'W1_TONGYUAN_H', star: 'thai_am', condition: 'BREAKER_KHONG_KIEP', anchor: 'menh@HOST', profile: 'NAM_PHAI_QUANSHU', period: 'NATAL', axisId: 'SYNTH-AX-02', ruleId: 'R-AX02-01' },
  ]);
  assertCondition(sharedStarDedup.claimsDigestSha256 === e08.controlledSynthesisAudit.targetedWitnesses.sharedStarNonCollapseProof.claimsDigestSha256, 'E08 shared-star non-collapse digest mismatch');

  const gc = verifyGoldenChartCorpus();
  assertCondition(gc.ok === true && gc.totalEntriesEvaluated === 106 && gc.corpusDigest === e08.goldenCorpusAndHandoff.committedGoldenCorpus.corpusDigest, 'E09 committed goldenCorpus check failed');

  // Verify all 10 Wave 25 golden additions match live engine AND do not duplicate Wave 24's 15 or committed goldenChartCorpus entries
  const corpus = getGoldenChartCorpus();
  const corpusBirthKeys = [];
  for (const entry of corpus.entries) {
    const candidates = [
      entry.birthInput,
      entry.input,
      ...(Array.isArray(entry.birthInputs) ? entry.birthInputs : []),
    ].filter(Boolean);
    for (const c of candidates) {
      if (Number.isInteger(c.year) && Number.isInteger(c.month) && Number.isInteger(c.day) && Number.isInteger(c.hour) && Number.isInteger(c.gender)) {
        corpusBirthKeys.push(`${c.year}-${c.month}-${c.day}-${c.hour}-${c.gender}`);
      }
    }
  }
  const existingKeys = new Set([
    ...corpusBirthKeys,
    ...w24.workstreamD09_crossSchoolGoldenEvidenceCorpus.representativeEntries
      .map((e) => `${e.liveSnapshot.input.year}-${e.liveSnapshot.input.month}-${e.liveSnapshot.input.day}-${e.liveSnapshot.input.hour}-${e.liveSnapshot.input.gender}`),
  ]);
  const w25Additions = e08.goldenCorpusAndHandoff.wave25CompactNonDuplicateAdditions10;
  assertCondition(w25Additions.length === 10, 'E09 expected 10 Wave 25 non-duplicate golden additions');
  const seenW25 = new Set();
  for (const entry of w25Additions) {
    verifySnapshotMatchesEngine(entry.liveSnapshot, entry.corpusEntryId);
    const k = `${entry.liveSnapshot.input.year}-${entry.liveSnapshot.input.month}-${entry.liveSnapshot.input.day}-${entry.liveSnapshot.input.hour}-${entry.liveSnapshot.input.gender}`;
    assertCondition(!existingKeys.has(k), `Wave 25 golden addition ${entry.corpusEntryId} duplicates existing entry (${k})`);
    assertCondition(!seenW25.has(k), `Wave 25 golden addition ${entry.corpusEntryId} duplicates sibling (${k})`);
    seenW25.add(k);
  }

  return {
    ok: true,
    strictPrScope,
    gitScopeGuardPassed: strictPrScope ? Boolean(gitScope?.clean) : null,
    ownedFilesCount: OWNED_FILES_REL.size,
    baseCommit: gitScope ? gitScope.baseCommit : null,
    jsonLineCount,
    packageSha256: doc.packageSha256,
    e01Combo22BypassReproduced: false,
    e01HistoricalBypassReceiptPreserved: true,
    e01Post1009D3ClosedDefaultVerified: true,
    e02Combo46ParityVerified: true,
    e03Combo01HoaLinhOmissionReproduced: true,
    e04Catalog63Total: disp63.totalReconciled,
    e05TuHoaTotalSlots: att + unres,
    e05KhamThienAttested: ktAtt,
    e06WanliTotalRecords: wanli.totalRecords,
    e07WpqContractsCount: wpqMap.totalPredicates,
    e08AxesCount: csBase.totalAxesCount,
    e08RulesCount: csBase.totalRulesCount,
    committedGoldenCorpusTotal: gc.totalEntriesEvaluated,
    wave25NonDuplicateGoldenAdditionsCount: w25Additions.length,
  };
}

if (process.argv.includes('--check')) {
  const summary = verifyWave25Anti3Validation();
  console.log(JSON.stringify(summary, null, 2));
}
