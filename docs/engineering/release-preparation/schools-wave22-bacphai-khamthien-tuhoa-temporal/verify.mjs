#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Cohort M3B Wave 22 (Workstreams N, O, P, Q):
 *   - `wave22-bacphai-khamthien-tuhoa-temporal.v1.json`
 *   - `README.md`
 *
 * Zero external npm dependencies (runs cleanly on clean worktrees).
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * all 3 workstream `proofReceiptSha256` digests, strict INERT/WITHHELD/AI_NO_DECISION locks,
 * 8 complementary on-disk primary text spans, 120-state Lai Nhan & 10-stem x 10-profile invariants,
 * live `castLocalChart`, `buildPhiHoaGraph`, `detectPhiHoaStructuralPatterns`,
 * temporal engines (`classicalMajorPeriod`, `modernMajorPeriod`, `modernMinorBranch`,
 * `luuThaiTuePosition`, `computeNatalVsAnnualDauQuanBoundary`), and live D-3 / D-7 boundary locks.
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
import {
  LAI_NHAN_BRANCH_BY_STEM,
  NHAT_LUC_CONG_TONG_RELATIONS,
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
export const DOSSIER_JSON_PATH = path.join(PKG_DIR, 'wave22-bacphai-khamthien-tuhoa-temporal.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const FORBIDDEN_DATED_EVENT_KEYS = new Set([
  'datedEvent', 'deathDate', 'eventDate', 'eventDates', 'eventDay', 'fortuneDate',
  'happensOn', 'marriageDate', 'occursAt', 'occursOn', 'predictedDate', 'predictedEvent',
  'predictionDate', 'when',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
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
  assertCondition(
    obj?.definiteFutureEventPredictionsAllowed === false,
    `${label} definiteFutureEventPredictionsAllowed must be false`,
  );
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (typeof obj === 'string') {
    assertCondition(
      !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(obj),
      `Absolute local path leaked in JSON string at ${prefix}`,
    );
    return;
  }
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    assertCondition(!FORBIDDEN_DATED_EVENT_KEYS.has(k), `Forbidden dated-event key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(section, label) {
  const clone = structuredClone(section);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && recorded.length === 64, `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

export function verifyWave22Package() {
  const trackedFiles = [__filename, DOSSIER_JSON_PATH, README_PATH];
  for (const fp of trackedFiles) {
    const raw = fs.readFileSync(fp);
    assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    if (fp === README_PATH) {
      const txt = raw.toString('utf8');
      assertCondition(
        !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(txt),
        `Absolute local path leaked in ${path.relative(REPO_ROOT, fp)}`,
      );
    }
  }

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const doc = JSON.parse(fs.readFileSync(DOSSIER_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanForbiddenKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');
  assertGovernanceLocks(doc.workstreamsNO.governanceLocks, 'workstreamsNO.governanceLocks');
  assertGovernanceLocks(doc.workstreamP.governanceLocks, 'workstreamP.governanceLocks');
  assertGovernanceLocks(doc.workstreamQ.governanceLocks, 'workstreamQ.governanceLocks');

  verifyProofReceipt(doc.workstreamsNO, 'workstreamsNO');
  verifyProofReceipt(doc.workstreamP, 'workstreamP');
  verifyProofReceipt(doc.workstreamQ, 'workstreamQ');

  // Verify 8 on-disk complementary text spans
  assertCondition(Array.isArray(doc.onDiskComplementarySpans) && doc.onDiskComplementarySpans.length === 8, 'Expected 8 spans');
  for (const sp of doc.onDiskComplementarySpans) {
    const fullPath = path.join(REPO_ROOT, sp.path);
    assertCondition(fs.existsSync(fullPath), `Missing span file ${sp.path}`);
    const fileRaw = lf(fs.readFileSync(fullPath, 'utf8'));
    assertCondition(sha256Lf(fileRaw) === sp.fileSha256Lf, `${sp.spanId} fileSha256Lf mismatch`);
    const lines = fileRaw.split('\n');
    const slice = lines.slice(sp.lineRange[0] - 1, sp.lineRange[1]).join('\n');
    assertCondition(slice === sp.excerpt, `${sp.spanId} excerpt mismatch`);
    assertCondition(sha256Lf(slice) === sp.excerptSha256Lf, `${sp.spanId} excerptSha256Lf mismatch`);
  }

  // Verify Workstreams N & O invariants & live graph witnesses
  const all120 = enumerateAll120LaiNhanStates();
  assertCondition(all120.length === 120, 'Expected 120 Lai Nhan states');
  assertCondition(all120.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12), 'Lai Nhan outside Dan..Hoi');
  assertCondition(LAI_NHAN_BRANCH_BY_STEM.every((b) => b >= 3 && b <= 12), 'LAI_NHAN_BRANCH_BY_STEM invariant failed');
  assertCondition(NHAT_LUC_CONG_TONG_RELATIONS.menh.counterClockwise6thFunctionId === 'tat_ach', '1-6 partner invariant failed');
  const lnAudit = doc.workstreamsNO.laiNhan120StateInvariant;
  assertCondition(lnAudit.totalStates === 120 && lnAudit.menhCoincidesCount === 10, 'Expected 10/120 Tu Lap Menh states');
  assertCondition(
    JSON.stringify(lnAudit.laiNhanCollisionAudit.find((x) => x.stemName === 'Tân').naive12BranchHits) === '[2,4]'
      && JSON.stringify(lnAudit.laiNhanCollisionAudit.find((x) => x.stemName === 'Nhâm').naive12BranchHits) === '[1,3]',
    'Tan/Nham naive collision proof mismatch',
  );

  assertCondition(doc.workstreamsNO.mechanicsDossiers.length === 10, 'Expected 10 N&O dossiers');
  assertCondition(doc.workstreamsNO.liveGraphWitnesses.length === 6, 'Expected 6 N&O live graph witnesses');
  for (const w of doc.workstreamsNO.liveGraphWitnesses) {
    assertCondition(w.castSource === 'ENGINE_CAST', `${w.role} castSource must be ENGINE_CAST`);
    const val = validateChartInput(w.input);
    assertCondition(val.ok === true, `${w.role} invalid input`);
    const conv = convertB3({ day: val.value.day, month: val.value.month, year: val.value.year });
    assertCondition(conv.ok && conv.calendar.certainty === 'COMPUTED', `${w.role} calendar not COMPUTED`);
    const ch = castLocalChart(val.value).normalizedChart;
    const ln = identifyLaiNhanCung(ch.lunar.canIndex, ch);
    assertCondition(ln.laiNhanBranchId === w.laiNhanCung.branchId && ln.laiNhanFunctionId === w.laiNhanCung.functionId, `${w.role} Lai Nhan mismatch`);

    const g18 = buildPhiHoaGraph(ch, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'bac-phai-kham-thien-18-star',
    });
    assertCondition(g18.edgeStats.resolvedEdgeCount === w.khamThienPartial18Graph.resolvedEdgeCount, `${w.role} g18 resolved mismatch`);
    assertCondition(g18.edgeStats.failedClosedEdgeCount === w.khamThienPartial18Graph.failedClosedEdgeCount, `${w.role} g18 failedClosed mismatch`);

    const g18Ref = buildPhiHoaGraph(ch, {
      mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const pat18Ref = detectPhiHoaStructuralPatterns(g18Ref);
    assertCondition(g18Ref.edgesSha256 === w.khamThien18RuntimeRefPatterns.edgesSha256, `${w.role} g18Ref sha mismatch`);
    assertCondition(pat18Ref.lyTamCount === w.khamThien18RuntimeRefPatterns.lyTamCount, `${w.role} lyTam mismatch`);
    assertCondition(pat18Ref.huongTamCount === w.khamThien18RuntimeRefPatterns.huongTamCount, `${w.role} huongTam mismatch`);

    const g93 = buildPhiHoaGraph(ch, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assertCondition(g93.edgesSha256 === w.phiTinh93FullPatterns.edgesSha256, `${w.role} g93 sha mismatch`);
  }

  // Verify Workstream P (10-stem x 10-profile matrix, untouched profiles.v1.json, live graph implications)
  const p = doc.workstreamP;
  assertCondition(p.b3RegistryBaselinePins.profileSetSha256 === profileSetIdentity().profileSetSha256, 'profileSetSha256 drift');
  assertCondition(verifyRuntimeEngineProfile().ok === true, 'verifyRuntimeEngineProfile failed');
  assertCondition(p.b3RegistryBaselinePins.activeD3Contract === D3_CONTRACT, 'D3_CONTRACT drift');
  assertCondition(p.tenStemDecisionMatrix.length === 10, 'Expected 10 stems in matrix');

  const disputedStems = p.tenStemDecisionMatrix.filter((s) => s.classification !== 'CONSENSUS_ACROSS_ALL_COMPLETE_PROFILES').map((s) => s.stemName);
  assertCondition(JSON.stringify(disputedStems) === JSON.stringify(['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']), `Unexpected disputed stems: ${JSON.stringify(disputedStems)}`);

  // Check Kham Thien partial 21 attested / 19 UNRESOLVED_OR_GATED
  let ktAttested = 0;
  let ktUnresolved = 0;
  for (const stemRow of p.tenStemDecisionMatrix) {
    for (const sl of stemRow.slots) {
      if (sl.byProfile['bac-phai-kham-thien-attested-partial'] === 'UNRESOLVED_OR_GATED') ktUnresolved += 1;
      else ktAttested += 1;
    }
  }
  assertCondition(ktAttested === 21 && ktUnresolved === 19, `Kham Thien partial cell count mismatch: ${ktAttested}/${ktUnresolved}`);

  assertCondition(p.liveGraphImplications.length === 5, 'Expected 5 disputed-stem graph witnesses');
  for (const imp of p.liveGraphImplications) {
    const ch = castLocalChart(imp.input).normalizedChart;
    const gRt = buildPhiHoaGraph(ch, {
      mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
      tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assertCondition(gRt.edgesSha256 === imp.byProfile.RUNTIME_ENGINE.edgesSha256, `${imp.role} RUNTIME_ENGINE graph sha mismatch`);
    for (const sl of imp.d3HookSummary) {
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
      const expectedMerged = new Set(statuses).size === 1 ? statuses[0] : 'UNRESOLVED_TU_HOA_PROFILE_DEPENDENT';
      assertCondition(expectedMerged === sl.mergedD3Outcome, `${imp.role} ${sl.slot} D-3 outcome mismatch`);
    }
  }

  // Verify Workstream Q (temporal predicate specs, live witnesses, D-7 boundary locks)
  const q = doc.workstreamQ;
  assertCondition(q.temporalPredicateSpecs.length === 8, 'Expected 8 temporal specs WPQ-01..08');
  assertCondition(q.temporalBoundaryLocks.d7Contract === D7_CONTRACT, 'D7_CONTRACT drift');
  assertCondition(q.temporalBoundaryLocks.d7Status === D7_WAVE2_BOUNDARY_LOCKS.status, 'D7 status drift');

  const forgedCap = {
    kind: 'forged-authority-capability',
    activeDecisions: Object.values(D7_CONVENTION_DECISIONS),
    lanes: Object.fromEntries(Object.values(D7_CONVENTION_DECISIONS).map((k) => [k, 'AUTHORITY_V2'])),
  };
  assertCondition(
    d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null) === 'NOT_ADOPTED'
      && d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', forgedCap) === 'NOT_ADOPTED',
    'D-7 fail-closed lock failed',
  );

  assertCondition(q.liveTemporalWitnesses.length === 6, 'Expected 6 live temporal witnesses');
  for (const w of q.liveTemporalWitnesses) {
    assertCondition(w.lifeEventPredictionsEmitted === 0, `${w.role} must emit 0 lifeEventPredictions`);
    const ch = castLocalChart(w.input).normalizedChart;
    const menh = ch.palaces.find((pl) => pl.isMenh);
    const cm = classicalMajorPeriod({
      menhBranchId: menh.branchId,
      cucNumber: ch.cuc.number,
      birthYearStem: ch.lunar.canName,
      gender: w.input.gender,
      nominalAge: w.nominalAge,
      natalLunar: { lunarMonth: ch.lunar.lunarMonth, lunarDay: ch.lunar.lunarDay, isLeapMonth: ch.lunar.isLeapMonth },
    });
    assertCondition(cm.status === w.classicalMajorQuanshu.status, `${w.role} classicalMajor status mismatch`);
    if (cm.status === 'SUPPORTED_WITH_CONVENTION') {
      assertCondition(cm.branch === w.classicalMajorQuanshu.branch, `${w.role} classicalMajor branch mismatch`);
    } else {
      assertCondition(cm.reason === w.classicalMajorQuanshu.reason, `${w.role} classicalMajor reason mismatch`);
    }

    const mm = modernMajorPeriod({
      menhBranchId: menh.branchId,
      cucNumber: ch.cuc.number,
      birthYearBranch: ch.lunar.chiName,
      gender: w.input.gender,
      nominalAge: w.nominalAge,
    });
    assertCondition(mm.branch === w.modernMajorIztro.branch, `${w.role} modernMajor branch mismatch`);
    assertCondition(
      modernMajorStem({ birthYearStemIndex: ch.lunar.canIndex, selectedBranchId: DIA_CHI.indexOf(mm.branch) }) === w.modernMajorIztro.decadeStem,
      `${w.role} modernMajorStem mismatch`,
    );
    assertCondition(
      modernMinorBranch({ birthYearBranch: ch.lunar.chiName, gender: w.input.gender, nominalAge: w.nominalAge }) === w.modernMinorBranch,
      `${w.role} modernMinorBranch mismatch`,
    );
    const ltt = luuThaiTuePosition(ch, {
      view: { date: w.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
      conventions: { yearBoundary: 'lunar_new_year' },
    });
    assertCondition(ltt.status === w.luuThaiTueQuanshu.status && ltt.branch === w.luuThaiTueQuanshu.branch, `${w.role} luuThaiTue mismatch`);
    const dq = computeNatalVsAnnualDauQuanBoundary({
      birthYearBranch: ch.lunar.chiIndex,
      viewingYearBranch: DIA_CHI.indexOf(ltt.branch),
      anSaoMonth: ch.lunar.lunarMonth,
      birthHour: ch.lunar.hourBranchIndex ?? (Math.floor(((w.input.hour + 1) % 24) / 2) + 1),
    });
    assertCondition(dq.resolution === 'UNRESOLVED' && dq.annualBranchId === w.dauQuanNatalVsAnnualBoundary.annualBranchId, `${w.role} Dau Quan boundary mismatch`);

    const decHook = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADE' })(
      { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
      'condition',
      '$',
      { natal: { canIndex: ch.lunar.canIndex }, evalLeaf: () => ({ status: 'MATCH' }) },
    );
    assertCondition(decHook.status === 'UNRESOLVED' && decHook.detail.reasons[0] === 'TU_HOA_DECADAL_OUT_OF_SCOPE', `${w.role} D-3 decade refusal mismatch`);
  }

  // Verify 2117-02-01 calendar uncertainty fail-closed witness
  const unc = q.calendarUncertaintyWitness2117;
  assertCondition(isB3LunarYearUncertain(unc.date) === true, '2117-02-01 must be lunar-year uncertain');
  assertCondition(convertB3(unc.date).calendar.certainty === 'BOUNDARY_UNCERTAIN', '2117-02-01 must be BOUNDARY_UNCERTAIN');
  const uncChart = castLocalChart({ ...unc.date, hour: 10, gender: 1 }).normalizedChart;
  const uncPhiTinh = resolvePalaceStemsAndLaiNhan(0, uncChart, {});
  assertCondition(uncPhiTinh.status === 'UNRESOLVED' && uncPhiTinh.reasonCode === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', '2117-02-01 phiTinh fail-closed mismatch');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    spansChecked: doc.onDiskComplementarySpans.length,
    noDossiersCount: doc.workstreamsNO.mechanicsDossiers.length,
    noGraphWitnessesCount: doc.workstreamsNO.liveGraphWitnesses.length,
    stemsCount: TU_HOA_STEMS.length,
    slotsCount: TU_HOA_SLOTS.length,
    profilesCount: p.profileCount,
    temporalSpecsCount: q.temporalPredicateSpecs.length,
    temporalWitnessesCount: q.liveTemporalWitnesses.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave22Package();
  console.log(
    `PASS Wave 22 M3B check: ${res.spansChecked} on-disk spans, ${res.noDossiersCount} N&O dossiers, `
    + `${res.noGraphWitnessesCount} N&O graph witnesses, ${res.stemsCount}x${res.slotsCount}x${res.profilesCount} Tứ Hóa matrix, `
    + `${res.temporalSpecsCount} temporal specs, ${res.temporalWitnessesCount} temporal witnesses `
    + `(sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
