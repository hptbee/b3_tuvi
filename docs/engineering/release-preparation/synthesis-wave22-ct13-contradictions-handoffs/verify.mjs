#!/usr/bin/env node
/**
 * Fail-closed deterministic verifier (--check) for Anti 2 Wave 22 (Cohort M4B):
 * docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave22-ct13-synthesis-contradictions-handoffs.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave22Ct13SynthesisHandoffs.test.mjs');

const PR971_PATH =
  'docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/wave21-domain-94-and-ct13-evidence.v1.json';
const WAVE14_CT_PATH =
  'docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json';
const HISTORICAL_COMMIT = 'c9f6188c9e1f79d4da17a55f6305406615bf3714';
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const EXPECTED_PROVENANCE_TIERS = new Set([
  'DIRECTLY_SOURCE_ATTESTED',
  'SCHOOL_SPECIFIC_INTERPRETATION',
  'RESEARCH_SUPPORTED_COMBINATION',
  'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
  'UNRESOLVED_INFERENCE',
]);

const EXPECTED_10_CLASSES = new Set([
  'TECHNICALLY_IMPLEMENTABLE_PRIVATE',
  'READY_FOR_EDITORIAL_CONSIDERATION',
  'NEEDS_DOMAIN_DECISION',
  'NEEDS_SOURCE_AUTHENTICATION',
  'NEEDS_RIGHTS_CLEARANCE',
  'SCHOOL_RECONCILIATION_REQUIRED',
  'BLOCKED_WITH_EVIDENCE',
  'INSUFFICIENT_EVIDENCE',
  'BARRED',
  'QUARANTINED',
]);

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyWave22Ct13SynthesisHandoffs: ${msg}`);
}

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function checkLfAndPathHygiene(absPath) {
  assert(fs.existsSync(absPath), `Missing file: ${path.relative(REPO_ROOT, absPath)}`);
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-2) !== 0x0a, `Double trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak in ${path.relative(REPO_ROOT, absPath)}`);
  return text;
}

function assertInertGovernance(obj, label) {
  assert(obj.status === 'INERT', `${label}: status must be INERT`);
  assert(obj.publication === 'WITHHELD', `${label}: publication must be WITHHELD`);
  assert(obj.registeredInV3Release === false, `${label}: registeredInV3Release must be false`);
  assert(obj.interpretationAllowed === false, `${label}: interpretationAllowed must be false`);
  assert(obj.ownerAuthorized === false, `${label}: ownerAuthorized must be false`);
  assert(obj.releaseAuthorized === false, `${label}: releaseAuthorized must be false`);
  assert(obj.isPermissionToPublish === false, `${label}: isPermissionToPublish must be false`);
  assert(obj.claimedReleasedDelta === 0, `${label}: claimedReleasedDelta must be 0`);
  assert(obj.sourceAuthentication === 'UNRESOLVED', `${label}: sourceAuthentication must be UNRESOLVED`);
  assert(obj.rights === 'UNRESOLVED', `${label}: rights must be UNRESOLVED`);
}

function scanForbiddenKeys(node, p = '$') {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    node.forEach((item, idx) => scanForbiddenKeys(item, `${p}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(node)) {
    assert(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${p}.${k}`);
    scanForbiddenKeys(v, `${p}.${k}`);
  }
}

function verifyQuotesRecursively(node, p = '$') {
  if (!node || typeof node !== 'object') return 0;
  if (Array.isArray(node)) {
    return node.reduce((acc, item, idx) => acc + verifyQuotesRecursively(item, `${p}[${idx}]`), 0);
  }
  let count = 0;
  if (typeof node.verbatim === 'string' && typeof node.verbatimSha256 === 'string') {
    assert(node.verbatim.length > 0, `Empty verbatim at ${p}`);
    assert(sha256Lf(node.verbatim) === node.verbatimSha256, `verbatimSha256 mismatch at ${p}`);
    count += 1;
  }
  for (const [k, v] of Object.entries(node)) {
    count += verifyQuotesRecursively(v, `${p}.${k}`);
  }
  return count;
}

function verifyWitness(w, label) {
  assert(w && w.mode === 'ENGINE_CAST', `${label}: missing ENGINE_CAST mode`);
  const res = castLocalChart(w.cast);
  const { normalizedChart, calendar, lunarInfo } = res;
  assert(calendar.certainty === w.calendarCertainty, `${label}: calendarCertainty mismatch`);
  if ('lunarYearUncertain' in w) {
    assert(normalizedChart.calendar.lunarYearUncertain === w.lunarYearUncertain, `${label}: lunarYearUncertain mismatch`);
  }
  if ('isLeapMonth' in w) {
    assert(lunarInfo.isLeapMonth === w.isLeapMonth, `${label}: isLeapMonth mismatch`);
  }
  if ('anSaoMonth' in w) {
    assert(res.tuviInfo.anSaoMonth === w.anSaoMonth, `${label}: anSaoMonth mismatch`);
  }
  if (w.menh) {
    const menh = normalizedChart.palaces.find((p) => p.functionId === 'menh');
    assert(menh.branchId === w.menh.branchId && menh.branchName === w.menh.branchName, `${label}: menh mismatch`);
  }
  if (w.than) {
    const than = normalizedChart.palaces.find((p) => p.isThan);
    assert(than.functionId === w.than.functionId && than.branchId === w.than.branchId, `${label}: than mismatch`);
  }
  if (w.starId) {
    const actualPalaces = normalizedChart.palaces
      .filter((p) => p.stars.some((s) => s.starId === w.starId))
      .map((p) => p.functionId)
      .sort();
    assert(JSON.stringify(actualPalaces) === JSON.stringify(w.actualPalaces), `${label}: actualPalaces mismatch`);
    if ('matchedTargetPalace' in w && w.expectedPalace) {
      assert(actualPalaces.includes(w.expectedPalace) === w.matchedTargetPalace, `${label}: matchedTargetPalace mismatch`);
    }
  }
}

function verifyPr971StyleWitness(w, expectedMatch, label) {
  assert(w && w.mode === 'ENGINE_CAST', `${label}: missing ENGINE_CAST mode`);
  const { normalizedChart, calendar } = castLocalChart(w.cast);
  assert(calendar.certainty === 'COMPUTED' && w.calendarCertainty === 'COMPUTED', `${label}: must be COMPUTED`);
  const actualPalaces = normalizedChart.palaces
    .filter((p) => p.stars.some((s) => s.starId === w.starId))
    .map((p) => p.functionId)
    .sort();
  assert(JSON.stringify(actualPalaces) === JSON.stringify(w.actualPalaces), `${label}: actualPalaces mismatch`);
  assert(actualPalaces.includes(w.expectedPalace) === expectedMatch && w.matchedTargetPalace === expectedMatch, `${label}: match mismatch`);
}

function runFastLiveMathChecks() {
  const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;
  // Verify across all 60 Jiazi * 12 months * 12 hours (8,640 structural orbits/palace-rings) + 12 Tu Vi orbits
  // that Thân, Lộc Tồn, Hao, Co-stars, Thiên Thương/Sứ, 1607 Mệnh, and Luminary invariants hold 100%
  let checkedTuples = 0;
  for (let c = 0; c < 10; c++) {
    for (let z = 1; z <= 12; z++) {
      if ((c % 2) !== ((z - 1) % 2)) continue;
      for (let m = 1; m <= 12; m++) {
        for (let h = 1; h <= 12; h++) {
          checkedTuples++;
          const ch = calculateTuVi(c, z, 1, m, h, 1, false);
          const thanOff = (ch.than - ch.menh + 12) % 12;
          assert(thanOff % 2 === 0, 'Thân must stay in 6 even-offset palaces');
          assert(fix12(6 - m - h) !== ch.menh, '1607 Mệnh must never match B3 Mệnh');
          const pos = {};
          for (let b = 1; b <= 12; b++) {
            const box = ch.boxes[b];
            assert(box.goodStars.length + box.badStars.length >= 2, 'minAuxPerPalace must be >= 2');
            for (const s of [...box.majorStars, ...box.goodStars, ...box.badStars]) pos[s.split(' (')[0]] = b;
          }
          assert((pos['Thái Dương'] + pos['Thái Âm']) % 12 === 4, 'Sun+Moon mod 12 must equal 4');
          const loc = pos['Lộc Tồn'];
          assert(![2, 5, 8, 11].includes(loc), 'Lộc Tồn never in Four Tombs');
          assert(pos['Thiên Khôi'] !== pos['Thiên Việt'], 'Khôi-Việt never same palace');
          assert(pos['Thiên Thương'] === fix12(ch.menh + 5), 'Thiên Thương fixed at Nô Bộc');
          assert(pos['Thiên Sứ'] === fix12(ch.menh + 7), 'Thiên Sứ fixed at Tật Ách');
          const locTptc = new Set([loc, fix12(loc + 4), fix12(loc + 8), fix12(loc + 6)]);
          assert(!locTptc.has(pos['Đại Hao']) && !locTptc.has(pos['Tiểu Hao']), 'Bác Sĩ Hao never in Lộc Tồn TPTC');
        }
      }
    }
  }
  // Check leap-month & boundary-uncertain live calendar behavior
  const leapEarly = convertB3({ year: 1960, month: 7, day: 24 });
  const leapLate = convertB3({ year: 1960, month: 8, day: 7 });
  assert(leapEarly.lunar.isLeapMonth === true && leapLate.lunar.isLeapMonth === true, '1960 leap month check');
  const yrUnc = isB3LunarYearUncertain({ year: 2117, month: 2, day: 1 });
  assert(yrUnc === true, '2117-02-01 lunarYearUncertain check');
  return { checkedStructuralOrbits: checkedTuples };
}

export function verifyWave22Ct13SynthesisHandoffs() {
  const pkgText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(TEST_PATH);

  const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert(!brokenLinks || brokenLinks.length === 0, `Broken README links: ${JSON.stringify(brokenLinks)}`);

  const pkg = JSON.parse(pkgText);
  assert(pkg.schema === 'b3.anti2-wave22-ct13-synthesis-contradictions-handoffs/1', 'Unexpected schema');
  assert(pkg.cohort === 'M4B', 'Unexpected cohort');
  assertInertGovernance(pkg, 'topLevel');
  assert(pkg.scoring === 'NONE' && pkg.netting === false && pkg.universalPrecedence === null, 'Non-scoring/non-netting lock violated');
  assert(pkg.definiteFutureEventPredictionsAllowed === false, 'definiteFutureEventPredictionsAllowed must be false');
  scanForbiddenKeys(pkg);

  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = sha256Lf(canonicalJson(pkgWithoutSha));
  assert(recordedSha === computedSha, `packageSha256 mismatch: ${recordedSha} !== ${computedSha}`);
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  // Verify input pins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 13, 'Expected 13 inputArtifactPins');
  const historicalInputs = new Map();
  for (const pin of pkg.inputArtifactPins) {
    const text = execFileSync('git', ['show', HISTORICAL_COMMIT + ':' + pin.path], {
      cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
    });
    assert(sha256Lf(text) === pin.lfSha256, 'Historical SHA mismatch for ' + pin.path);
    historicalInputs.set(pin.path, text);
  }

  // Verify all verbatimSha256 digests
  const quotesVerified = verifyQuotesRecursively(pkg);
  assert(quotesVerified >= 25, `Expected >= 25 verbatim quotes, got ${quotesVerified}`);

  // Verify Workstream J (8 Group A + 6 Group B = 14)
  const wsJ = pkg.workstreamJ_final13AndThatSat19;
  assertInertGovernance(wsJ, 'workstreamJ');
  assert(wsJ.groupA_noNewPrimaryEvidence8.length === 8, 'Expected 8 Group A cells');
  assert(wsJ.groupB_newlyContextualized5AndThatSat19.length === 6, 'Expected 6 Group B records');

  const w14Ct = JSON.parse(historicalInputs.get(WAVE14_CT_PATH));
  const expectedMissing13 = new Set(w14Ct.v3ReleaseCountsOnHead.missingMajorCells);
  const seenCt13 = new Set();
  let seenTs19 = false;
  let witnessesVerified = 0;

  for (const rec of [...wsJ.groupA_noNewPrimaryEvidence8, ...wsJ.groupB_newlyContextualized5AndThatSat19]) {
    assertInertGovernance(rec, rec.id);
    assert(rec.editorialReadySemanticSuccessorSpec?.status === 'PROPOSED_INERT_UNADOPTED', `Invalid successor status on ${rec.id}`);
    if (rec.id === 'M3:menh:that_sat:19') {
      seenTs19 = true;
      verifyPr971StyleWitness(rec.witnesses.positive, true, 'that_sat_19:pos');
      verifyPr971StyleWitness(rec.witnesses.negative, true, 'that_sat_19:neg');
      verifyPr971StyleWitness(rec.witnesses.caseACounterexampleDanGiap, true, 'that_sat_19:caseA');
      verifyPr971StyleWitness(rec.witnesses.caseBCounterexampleDanKy, true, 'that_sat_19:caseB');
      witnessesVerified += 4;
    } else {
      assert(expectedMissing13.has(rec.cell), `Unexpected CT13 cell: ${rec.cell}`);
      assert(!seenCt13.has(rec.cell), `Duplicate CT13 cell: ${rec.cell}`);
      seenCt13.add(rec.cell);
      verifyPr971StyleWitness(rec.witnesses.positive, true, `${rec.cell}:pos`);
      verifyPr971StyleWitness(rec.witnesses.negative, false, `${rec.cell}:neg`);
      witnessesVerified += 2;
      if (rec.witnesses.specialDomainWitness) {
        verifyPr971StyleWitness(rec.witnesses.specialDomainWitness, true, `${rec.cell}:special`);
        witnessesVerified += 1;
      }
    }
  }
  assert(seenCt13.size === 13 && seenTs19, 'Missing CT13 cells or M3:menh:that_sat:19');

  // Verify Workstream R (7 axes + 5 provenance tiers)
  const wsR = pkg.workstreamR_controlledSynthesisResearch;
  assertInertGovernance(wsR, 'workstreamR');
  assert(wsR.scoring === 'NONE' && wsR.netting === false && wsR.universalPrecedence === null, 'WS-R non-scoring violated');
  assert(wsR.provenanceTiers.length === 5 && wsR.provenanceTiers.every((t) => EXPECTED_PROVENANCE_TIERS.has(t)), 'Invalid provenanceTiers');
  assert(wsR.axes7.length === 7, 'Expected 7 synthesis axes');
  for (const ax of wsR.axes7) {
    assertInertGovernance(ax, ax.axisId);
    assert(ax.scoring === 'NONE' && ax.netting === false && ax.universalPrecedence === null, `${ax.axisId} non-scoring violated`);
    assert(Array.isArray(ax.synthesisRules) && ax.synthesisRules.length >= 2, `${ax.axisId} needs >= 2 rules`);
    for (const rule of ax.synthesisRules) {
      assert(EXPECTED_PROVENANCE_TIERS.has(rule.provenanceTier), `${rule.ruleId} invalid provenanceTier`);
      assert(typeof rule.countervailingEvidence === 'string' && rule.countervailingEvidence.length > 0, `${rule.ruleId} missing countervailingEvidence`);
      assert(typeof rule.abstentionCondition === 'string' && rule.abstentionCondition.length > 0, `${rule.ruleId} missing abstentionCondition`);
    }
    for (const w of ax.distinguishingWitnesses) {
      verifyWitness(w, `${ax.axisId}:${w.role}`);
      witnessesVerified += 1;
    }
  }

  // Verify Workstream S (7 dispute clusters covering all 94 PR #971 cells)
  const wsS = pkg.workstreamS_contradictionResolution94;
  assertInertGovernance(wsS, 'workstreamS');
  assert(wsS.disputeClusters7.length === 7, 'Expected 7 dispute clusters');
  const pr971 = JSON.parse(historicalInputs.get(PR971_PATH));
  const pr971CellSet = new Set(pr971.workstreamD_nonTier1Domain94.cells94.map((c) => c.cell));
  const covered94 = new Set();
  for (const dc of wsS.disputeClusters7) {
    assertInertGovernance(dc, dc.disputeId);
    assert(dc.affectedCells.length === dc.affectedCellCount && dc.affectedCellCount > 0, `${dc.disputeId} count mismatch`);
    for (const c of dc.affectedCells) {
      assert(pr971CellSet.has(c), `${dc.disputeId} cell not in PR #971: ${c}`);
      covered94.add(c);
    }
    assert(Array.isArray(dc.originalPassages) && dc.originalPassages.length >= 1, `${dc.disputeId} missing originalPassages`);
    assert(typeof dc.linguisticDifference === 'string' && dc.linguisticDifference.length > 0, `${dc.disputeId} missing linguisticDifference`);
    assert(Array.isArray(dc.semanticAlternatives) && dc.semanticAlternatives.length >= 2, `${dc.disputeId} needs >= 2 alternatives`);
    assert(typeof dc.exactRequiredOwnerDecision === 'string' && dc.exactRequiredOwnerDecision.length > 0, `${dc.disputeId} missing exactRequiredOwnerDecision`);
    assert(Array.isArray(dc.distinguishingWitnesses) && dc.distinguishingWitnesses.length >= 2, `${dc.disputeId} needs >= 2 witnesses`);
    for (const w of dc.distinguishingWitnesses) {
      verifyWitness(w, `${dc.disputeId}:${w.role}`);
      witnessesVerified += 1;
    }
  }
  assert(covered94.size === 94 && wsS.totalUniquePr971CellsCovered === 94, `Expected 94 unique cells covered in WS-S, got ${covered94.size}`);

  // Verify Workstream T (10 math findings + live invariant check)
  const wsT = pkg.workstreamT_mathematicalVerificationMethodology;
  assertInertGovernance(wsT, 'workstreamT');
  assert(wsT.mathematicalFindings.length === 10, 'Expected 10 mathematical findings');
  for (const mf of wsT.mathematicalFindings) {
    for (const w of [...mf.positiveWitnesses, ...mf.negativeWitnesses]) {
      verifyWitness(w, `${mf.findingId}:${w.role}`);
      witnessesVerified += 1;
    }
  }
  const mathCheck = runFastLiveMathChecks();

  // Verify Workstream V (10-class handoff registry)
  const wsV = pkg.workstreamV_handoffRegistry10Class;
  assertInertGovernance(wsV, 'workstreamV');
  assert(wsV.exact10Classes.length === 10 && wsV.exact10Classes.every((c) => EXPECTED_10_CLASSES.has(c)), 'Invalid exact10Classes');
  const seenClasses = new Set();
  for (const ent of wsV.registryEntries) {
    assert(EXPECTED_10_CLASSES.has(ent.handoffClass), `Invalid handoffClass on ${ent.entryId}`);
    seenClasses.add(ent.handoffClass);
    assert(fs.existsSync(path.join(REPO_ROOT, ent.packageRef)), `Missing packageRef on ${ent.entryId}: ${ent.packageRef}`);
  }
  assert(seenClasses.size === 10, `Expected all 10 handoff classes populated, got ${seenClasses.size}`);

  // Verify release accounting against the historical V3 artifact.
  const v3 = JSON.parse(historicalInputs.get(V3_RELEASE_PATH));
  const released = v3.candidates.filter((u) => u.publication === 'released');
  const withheld = v3.candidates.filter((u) => u.publication === 'withheld');
  assert(released.length === 237 && withheld.length === 11, 'Historical V3 release baseline drifted');

  const liveV3 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, V3_RELEASE_PATH), 'utf8'));
  for (const candidate of liveV3.candidates.filter((unit) => unit.publication === 'withheld')) {
    assert(Object.keys(candidate).length === 2 && typeof candidate.candidateId === 'string',
      'Live V3 withheld candidate exposes extra fields: ' + candidate.candidateId);
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    quotesVerified,
    witnessesVerified,
    wsJGroupA: wsJ.groupA_noNewPrimaryEvidence8.length,
    wsJGroupB: wsJ.groupB_newlyContextualized5AndThatSat19.length,
    wsRAxes: wsR.axes7.length,
    wsSDisputeClusters: wsS.disputeClusters7.length,
    wsSCellsCovered: covered94.size,
    wsTMathFindings: wsT.mathematicalFindings.length,
    wsTCheckedOrbits: mathCheck.checkedStructuralOrbits,
    wsVClassesPopulated: seenClasses.size,
    wsVEntries: wsV.registryEntries.length,
    historicalV3ReleasedUnits: released.length,
    historicalV3WithheldUnits: withheld.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyWave22Ct13SynthesisHandoffs();
  console.log(JSON.stringify(res, null, 2));
}
