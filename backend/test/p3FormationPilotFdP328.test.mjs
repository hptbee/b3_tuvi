import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { ALL_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { AI_RUBRIC_VERSION, DIMENSIONS } from '../src/knowledge/stars/aiReleasePolicy.js';
import { EDITORIAL_FIELDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_LIBRARY, deriveV3Release, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { createV3ReleaseRuntime, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { CUNG_CHUC, DIA_CHI } from '../src/engine/constants.js';
import { aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';
import { V3_COMMITTED_RUNTIME_RELEASED_COUNT } from './fixtures/v3CommittedRelease.mjs';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import {
  P3_PILOT_READINESS_SCHEMA,
  P3_PILOT_REVIEW_BUNDLE_SCHEMA,
  P3_PILOT_CANDIDATE_SCHEMA,
  PILOT_DEFINITION_ID,
  PILOT_FORMATION_ID,
  PILOT_CANDIDATE_ID,
  PILOT_UNIT_ID,
  PILOT_CANDIDATE_AUTHORED_PATH,
  EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
  EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
  FORBIDDEN_MISPOINTED_WITNESS_IDS,
  REQUIRED_PILOT_SERVED_UNDER_KEYS,
  REQUIRED_CANONICAL_D2_KEYS,
  REQUIRED_ADVERSE_LIMBS,
  DENIED_PILOT_AUTHORITY_KEYS,
  PILOT_WITNESS_SPECS,
  RUBRIC_CHECKLIST_Q1_Q8,
  verifyP3PilotCandidatePackage,
  assertP3PilotCandidatePackage,
  buildP3PilotReviewBundle,
  verifyP3PilotStructuralWitnesses,
  evaluateP3PilotRuntimeGate,
  simulateP3PilotReleaseEligibility
} from '../src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';

import { expectedOn } from './fixtures/b3Utc7References.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (relPath) =>
  JSON.parse(readFileSync(join(ROOT, relPath), 'utf8').replaceAll('\r\n', '\n'));

test('P3 pilot FD-P3-28 / P3C-28-02 package verifies cleanly with exact definition, strict single-source passage (phu-giai/84), sentenceMap, and servedUnder digests', () => {
  const report = assertP3PilotCandidatePackage({ repoRoot: ROOT });
  assert.equal(report.schema, P3_PILOT_READINESS_SCHEMA);
  assert.equal(report.ok, true);
  assert.equal(report.valid, true);
  assert.equal(report.status, 'VERIFIED_PRE_ADOPTION_READY');
  assert.deepEqual(report.reasonCodes, []);
  assert.equal(report.candidateId, PILOT_CANDIDATE_ID);
  assert.equal(report.definitionId, PILOT_DEFINITION_ID);
  assert.equal(report.formationId, PILOT_FORMATION_ID);
  assert.equal(report.unitId, PILOT_UNIT_ID);
  assert.equal(report.definitionDigest, EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1);
  assert.deepEqual(report.passageDigests, {
    primarySpan: EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
  });
  assert.equal(report.publication, 'WITHHELD');
  assert.equal(report.editorialRelease, 'WITHHELD');
  assert.equal(report.sourceAuthentication, 'UNRESOLVED');
  assert.equal(report.rights, 'UNRESOLVED');
  assert.equal(report.interpretationAllowed, false);
  assert.equal(Object.isFrozen(report), true);

  const pkg = readJson(PILOT_CANDIDATE_AUTHORED_PATH);
  assert.equal(pkg.schema, P3_PILOT_CANDIDATE_SCHEMA);
  for (const id of FORBIDDEN_MISPOINTED_WITNESS_IDS) {
    assert.equal(pkg.sources.some((s) => s.id === id), false, `mis-pointed ${id} must be absent from sources`);
  }
  const candidate = pkg.candidates[0];
  assert.deepEqual(
    candidate.sentenceMap.map((m) => m.field),
    [...EDITORIAL_FIELDS]
  );
  assert.deepEqual(candidate.comparativeWitnesses, []);
  for (const m of candidate.sentenceMap) {
    assert.ok(m.sourceIds.includes('T1-PHU-GIAI-84'), `${m.field} must cite T1-PHU-GIAI-84`);
    for (const id of FORBIDDEN_MISPOINTED_WITNESS_IDS) {
      assert.equal(m.sourceIds.includes(id), false, `${m.field} must not cite mis-pointed ${id}`);
    }
  }
  assert.deepEqual(
    [...candidate.servedUnder.pilotDecisionKeys].sort(),
    [...REQUIRED_PILOT_SERVED_UNDER_KEYS].sort()
  );
  assert.deepEqual(
    [...candidate.servedUnder.decisions].sort(),
    [...REQUIRED_CANONICAL_D2_KEYS].sort()
  );
  for (const limb of REQUIRED_ADVERSE_LIMBS) {
    assert.ok(candidate.editorial.paragraphs[0].includes(limb), `missing adverse limb ${limb}`);
  }
});

test('P3 pilot FD-P3-28 structural witnesses: Positive Witness 1 (Tý solo Tham + Kình), Positive Witness 2 (Hợi Liêm + Tham + Đà), Negative Witness 1 (Hợi without Đà/Kình), Negative Witness 2 (Tý wrong palace / cohost)', () => {
  const res = verifyP3PilotStructuralWitnesses({ repoRoot: ROOT });
  assert.equal(res.ok, true);
  assert.equal(res.valid, true);
  assert.equal(res.status, 'VERIFIED');
  assert.equal(res.witnesses.length, 4);

  const [pos1, pos2, neg1, neg2] = res.witnesses;

  // Positive witness 1: Tham Lang solo at Tý (branchId: 1) + Kình Dương -> matches arm 1
  assert.equal(pos1.witnessId, 'POS-1-TY-SOLO-THAM-KINH');
  assert.equal(pos1.menhBranchId, 1);
  assert.equal(pos1.menhBranchName, 'Tí');
  assert.deepEqual(pos1.majorStarIds, ['tham_lang']);
  assert.deepEqual(pos1.maleficStarIds, ['kinh_duong']);
  assert.equal(pos1.conditionStatus, 'MATCH');
  assert.equal(pos1.formationStatus, 'APPLIES');
  assert.equal(pos1.d2InertStatus, 'UNRESOLVED');
  assert.equal(pos1.interpretationAllowed, false);
  assert.equal(pos1.verified, true);

  // Positive witness 2: Liêm Trinh + Tham Lang co-hosted at Hợi (branchId: 12) + Đà La -> matches arm 2
  assert.equal(pos2.witnessId, 'POS-2-HOI-LIEM-THAM-DA');
  assert.equal(pos2.menhBranchId, 12);
  assert.equal(pos2.menhBranchName, 'Hợi');
  assert.deepEqual([...pos2.majorStarIds].sort(), ['liem_trinh', 'tham_lang']);
  assert.deepEqual(pos2.maleficStarIds, ['da_la']);
  assert.equal(pos2.conditionStatus, 'MATCH');
  assert.equal(pos2.formationStatus, 'APPLIES');
  assert.equal(pos2.d2InertStatus, 'UNRESOLVED');
  assert.equal(pos2.interpretationAllowed, false);
  assert.equal(pos2.verified, true);

  // Negative witness 1: Liêm Trinh + Tham Lang at Hợi WITHOUT Đà La -> does not match
  assert.equal(neg1.witnessId, 'NEG-1-HOI-LIEM-THAM-NO-DA-KINH');
  assert.equal(neg1.menhBranchId, 12);
  assert.deepEqual([...neg1.majorStarIds].sort(), ['liem_trinh', 'tham_lang']);
  assert.deepEqual(neg1.maleficStarIds, []);
  assert.equal(neg1.conditionStatus, 'NO_MATCH');
  assert.equal(neg1.formationStatus, 'DOES_NOT_APPLY');
  assert.equal(neg1.verified, true);

  // Negative witness 2: Tham Lang at Tý in wrong palace (no_boc) or with co-hosted major star -> does not match
  assert.equal(neg2.witnessId, 'NEG-2-TY-WRONG-PALACE-OR-COHOST');
  assert.equal(neg2.menhBranchId, 8);
  assert.equal(neg2.conditionStatus, 'NO_MATCH');
  assert.equal(neg2.formationStatus, 'DOES_NOT_APPLY');
  assert.equal(neg2.secondaryControl.verified, true);
  assert.equal(neg2.secondaryControl.status, 'DOES_NOT_APPLY');
  assert.equal(neg2.syntheticCohostControl.verified, true);
  assert.equal(neg2.syntheticCohostControl.status, 'DOES_NOT_APPLY');
  assert.equal(neg2.verified, true);
});

test('P3 pilot review bundle (b3.p3-pilot-review-bundle/1) is deterministic and includes Q1..Q8 rubric checklist for b3-ai-editorial-rubric/1', () => {
  const b1 = buildP3PilotReviewBundle({ repoRoot: ROOT });
  const b2 = buildP3PilotReviewBundle({ repoRoot: ROOT });
  assert.equal(b1.schema, P3_PILOT_REVIEW_BUNDLE_SCHEMA);
  assert.equal(b1.ok, true);
  assert.equal(b1.rubricVersion, AI_RUBRIC_VERSION);
  assert.equal(b1.targetReviewer.profileId, 'carbon-high-editorial');
  assert.equal(b1.targetReviewer.model, 'gemini-4-carbon-high');
  assert.equal(b1.targetReviewer.tier, 'default');
  assert.equal(b1.bundleDigest, b2.bundleDigest);
  assert.equal(b1.contentDigest, b2.contentDigest);
  assert.equal(b1.contentDigest, '2169f40d6a235e0ff9f9df8edbda37e1a8653641f55617eb82ca33ff77bdbfa2');
  assert.equal(b1.bundleDigest, '573ba9d47b4ef266526507e0d407d53bca6351d54baf2d75b01fd88e09706512');
  assert.deepEqual(b1.comparativeWitnesses, []);
  assert.equal(b1.definitionDigest, EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1);
  assert.deepEqual(b1.passageDigests, {
    primarySpan: EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
  });
  assert.equal(b1.rubricChecklist.length, 8);
  assert.deepEqual(
    b1.rubricChecklist.map((q) => q.questionId),
    ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8']
  );
  assert.equal(b1.rubricChecklist.every((q) => q.ready === true), true);
  assert.deepEqual(b1, b2);
  assert.equal(Object.isFrozen(b1), true);
  assert.equal(Object.isFrozen(RUBRIC_CHECKLIST_Q1_Q8), true);
});

test('P3 pilot runtime gate: READY_FOR_EDITORIAL_REVIEW on live Scope-004 MDC-D2/1 authority (still WITHHELD) and strictly BLOCKED_PENDING_ADOPTION on null, forged, and simulated authority', () => {
  const liveCap = loadPublishedDomainAuthority(ROOT);
  assert.ok(liveCap, 'live Scope-004 domain authority must load from accepted base');
  const liveGate = evaluateP3PilotRuntimeGate({ authority: liveCap });
  assert.equal(liveGate.ok, true);
  assert.equal(liveGate.status, 'READY_FOR_EDITORIAL_REVIEW');
  assert.equal(liveGate.d2Adopted, true);
  assert.equal(liveGate.eligibleForUnit, true);
  assert.equal(liveGate.policyStatus, 'APPLIES');
  assert.equal(liveGate.interpretationAllowed, false);
  assert.equal(liveGate.publication, 'WITHHELD');
  assert.equal(liveGate.publicProse, null);
  assert.equal(liveGate.reasonCodes.includes('D2_NOT_ADOPTED'), false);
  assert.ok(liveGate.reasonCodes.includes('EDITORIAL_REVIEW_NOT_PERFORMED'));

  const livePackageReport = assertP3PilotCandidatePackage({ repoRoot: ROOT, authority: liveCap });
  assert.equal(livePackageReport.liveRuntimeGate.status, 'READY_FOR_EDITORIAL_REVIEW');
  assert.equal(livePackageReport.publication, 'WITHHELD');

  const simAll = createSimulatedAdoption(ALL_DECISION_KEYS);
  const candidates = [
    null,
    undefined,
    {},
    { adopted: true, mode: 'OWNER_ADOPTION', decisions: REQUIRED_PILOT_SERVED_UNDER_KEYS },
    simAll
  ];
  for (const cap of candidates) {
    const gate = evaluateP3PilotRuntimeGate({ authority: cap });
    assert.equal(gate.status, 'BLOCKED_PENDING_ADOPTION');
    assert.equal(gate.d2Adopted, false);
    assert.equal(gate.eligibleForUnit, false);
    assert.equal(gate.interpretationAllowed, false);
    assert.equal(gate.publication, 'WITHHELD');
    assert.equal(gate.publicProse, null);
    assert.ok(gate.reasonCodes.includes('D2_NOT_ADOPTED'));
    assert.ok(gate.reasonCodes.includes('EDITORIAL_REVIEW_NOT_PERFORMED'));
  }
});

test('P3 pilot simulated post-adoption eligibility: requires all 3 keys (MDC-D2/1#D2-CAT, MDC-D2/1#D2-ELIG, MDC-D8A/1#D8A-SOLO) AND approved review for exact contentDigest', () => {
  const bundle = buildP3PilotReviewBundle({ repoRoot: ROOT });
  const approvedReview = {
    decision: 'approved',
    reviewedDigest: bundle.contentDigest,
    rubricVersion: AI_RUBRIC_VERSION,
    dimensions: Object.fromEntries(DIMENSIONS.map((d) => [d, { verdict: 'PASS', findings: [] }]))
  };

  // 1. Missing D-2 or D-8a key -> BLOCKED_PENDING_ADOPTION
  for (const subset of [
    [],
    ['MDC-D2/1#D2-CAT'],
    ['MDC-D2/1#D2-CAT', 'MDC-D2/1#D2-ELIG'],
    ['MDC-D8A/1#D8A-SOLO']
  ]) {
    const r = simulateP3PilotReleaseEligibility({
      repoRoot: ROOT,
      simulatedActiveKeys: subset,
      simulatedReview: approvedReview
    });
    assert.equal(r.status, 'BLOCKED_PENDING_ADOPTION');
    assert.equal(r.runtimeEligible, false);
    assert.equal(r.servedProse, null);
  }

  // 2. Keys active, but no review -> WITHHELD_PENDING_EDITORIAL_REVIEW
  const noRev = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: null
  });
  assert.equal(noRev.status, 'WITHHELD_PENDING_EDITORIAL_REVIEW');
  assert.equal(noRev.runtimeEligible, false);
  assert.equal(noRev.servedProse, null);

  // 3. Keys active, digest mismatch -> WITHHELD_DIGEST_MISMATCH
  const badDigest = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: { ...approvedReview, reviewedDigest: '0'.repeat(64) }
  });
  assert.equal(badDigest.status, 'WITHHELD_DIGEST_MISMATCH');
  assert.equal(badDigest.runtimeEligible, false);
  assert.equal(badDigest.servedProse, null);

  // 4. Keys active, rejected review or MEDIUM finding -> WITHHELD_EDITORIAL_REJECTED
  const rejected = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: { ...approvedReview, decision: 'rejected' }
  });
  assert.equal(rejected.status, 'WITHHELD_EDITORIAL_REJECTED');
  assert.equal(rejected.runtimeEligible, false);
  assert.equal(rejected.servedProse, null);

  // 5. All keys active + approved review -> eligible on Positive Witnesses 1 & 2, no_applicable on Negative Witnesses 1 & 2
  const pos1Sim = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: approvedReview,
    birthInput: PILOT_WITNESS_SPECS[0].birthInput
  });
  assert.equal(pos1Sim.status, 'SIMULATED_ELIGIBLE_APPLIES');
  assert.equal(pos1Sim.runtimeEligible, true);
  assert.equal(pos1Sim.availability, 'released');
  assert.equal(pos1Sim.servedProse.candidateId, PILOT_CANDIDATE_ID);
  assert.equal(pos1Sim.servedProse.contentDigest, bundle.contentDigest);

  const pos2Sim = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: [...REQUIRED_CANONICAL_D2_KEYS, 'MDC-D8A/1#D8A-SOLO'],
    simulatedReview: approvedReview,
    birthInput: PILOT_WITNESS_SPECS[1].birthInput
  });
  assert.equal(pos2Sim.status, 'SIMULATED_ELIGIBLE_APPLIES');
  assert.equal(pos2Sim.runtimeEligible, true);
  assert.equal(pos2Sim.availability, 'released');
  assert.ok(pos2Sim.servedProse.editorial.paragraphs[0].includes('Phiếm Thủy Đào Hoa'));

  const neg1Sim = simulateP3PilotReleaseEligibility({
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: approvedReview,
    birthInput: PILOT_WITNESS_SPECS[2].birthInput
  });
  assert.equal(neg1Sim.status, 'SIMULATED_ELIGIBLE_NO_MATCH');
  assert.equal(neg1Sim.runtimeEligible, true);
  assert.equal(neg1Sim.availability, 'no_applicable');
  assert.equal(neg1Sim.servedProse, null);
});

test('P3 pilot simulation does not evaluate uncertain, invalid or unsupported birth input', () => {
  const bundle = buildP3PilotReviewBundle({ repoRoot: ROOT });
  const options = {
    repoRoot: ROOT,
    simulatedActiveKeys: REQUIRED_PILOT_SERVED_UNDER_KEYS,
    simulatedReview: { decision: 'approved', reviewedDigest: bundle.contentDigest }
  };

  // In the nominal lunar chart, Liêm Trinh, Tham Lang and Đà La occupy Hợi in Mệnh.
  // B3 applies its wider predicted-era margin to the Meeus-only witness on this span.
  const iso = '2073-08-15';
  assert.deepEqual(expectedOn(iso).lunar, { year: 2073, month: 7, day: 12, leap: false });
  const expected = readJson('docs/engineering/calendar/b3-calendar-v1-expected.json');
  const span = expected.uncertainSpans.find(({ from, to }) => from <= iso && iso <= to);
  assert.equal(span?.certainty, 'BOUNDARY_UNCERTAIN');
  assert.equal(span.reason, 'NEW_MOON_NEAR_LOCAL_MIDNIGHT');
  const uncertain = { day: 15, month: 8, year: 2073, hour: 18, gender: 1 };

  for (const [birthInput, reason, ok] of [
    [uncertain, 'CALENDAR_BOUNDARY_UNCERTAIN', true],
    [{ ...uncertain, day: 29, month: 2, year: 1965 }, 'INVALID_BIRTH_INPUT', false],
    [{ ...uncertain, day: 31, month: 12, year: 1959 }, 'INVALID_BIRTH_INPUT', false],
    [{ ...uncertain, day: 15, month: 3, year: 1960, hour: 24 }, 'INVALID_BIRTH_INPUT', false],
    [null, 'INVALID_BIRTH_INPUT', false]
  ]) {
    const result = simulateP3PilotReleaseEligibility({ ...options, birthInput });
    assert.equal(result.ok, ok);
    assert.equal(result.simulationOnly, true);
    assert.equal(result.status, 'NOT_EVALUABLE');
    assert.equal(result.chartStatus, 'NOT_EVALUABLE');
    assert.equal(result.availability, 'not_evaluable');
    assert.equal(result.runtimeEligible, false);
    assert.deepEqual(result.reasonCodes, [reason]);
    assert.equal(result.publication, 'WITHHELD_IN_LIVE_RUNTIME');
    assert.equal(result.servedProse, null);
  }
});

test('P3 pilot tamper and hostile-input resistance: detects tampered digests, omitted adverse limbs, Han characters, and authority-spoofing options', () => {
  const basePkg = readJson(PILOT_CANDIDATE_AUTHORED_PATH);

  // Tamper definitionDigestV1
  const badDefPkg = structuredClone(basePkg);
  badDefPkg.candidates[0].definitionDigestV1 = 'f'.repeat(64);
  const rDef = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badDefPkg });
  assert.equal(rDef.ok, false);
  assert.ok(rDef.reasonCodes.includes('CANDIDATE_IDENTITY_MISMATCH'));

  // Tamper primary T1-PHU-GIAI-84 sha256
  const badT1Pkg = structuredClone(basePkg);
  badT1Pkg.sources.find((s) => s.id === 'T1-PHU-GIAI-84').sha256 = 'a'.repeat(64);
  const rT1 = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badT1Pkg });
  assert.equal(rT1.ok, false);
  assert.ok(rT1.reasonCodes.includes('PRIMARY_PASSAGE_DIGEST_MISMATCH'));

  // Re-introduce mis-pointed J1:145 in sources -> rejected
  const badJ1Pkg = structuredClone(basePkg);
  badJ1Pkg.sources.push({ id: 'J1:145', path: 'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt', hashMethod: 'FULL_FILE_BYTES', sha256: 'a'.repeat(64) });
  const rJ1 = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badJ1Pkg });
  assert.equal(rJ1.ok, false);
  assert.ok(rJ1.reasonCodes.includes('MISPOINTED_WITNESS_FORBIDDEN'));

  // Tamper sentenceMap sha256
  const badMapPkg = structuredClone(basePkg);
  badMapPkg.candidates[0].sentenceMap[0].sha256 = 'c'.repeat(64);
  const rMap = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badMapPkg });
  assert.equal(rMap.ok, false);
  assert.ok(rMap.reasonCodes.includes('SENTENCE_MAP_DIGEST_MISMATCH'));

  // Inject Han characters into editorial field
  const hanPkg = structuredClone(basePkg);
  hanPkg.candidates[0].editorial.detailVi += ' 泛水桃花';
  const rHan = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: hanPkg });
  assert.equal(rHan.ok, false);
  assert.ok(rHan.reasonCodes.includes('EDITORIAL_CONTAINS_HAN_CHARS'));

  // Inject mis-pointed witness into sentenceMap -> rejected
  const leakedWitnessPkg = structuredClone(basePkg);
  leakedWitnessPkg.candidates[0].sentenceMap[0].sourceIds.push('J1:145');
  const rLeak = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: leakedWitnessPkg });
  assert.equal(rLeak.ok, false);
  assert.ok(rLeak.reasonCodes.includes('MISPOINTED_WITNESS_FORBIDDEN'));

  // Non-empty comparativeWitnesses -> rejected under strict single-source policy
  const extraCompPkg = structuredClone(basePkg);
  extraCompPkg.candidates[0].comparativeWitnesses = ['J1:145'];
  const rComp = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: extraCompPkg });
  assert.equal(rComp.ok, false);
  assert.ok(rComp.reasonCodes.includes('COMPARATIVE_WITNESSES_MUST_BE_EMPTY'));

  // Authority-spoofing keys and Proxy traps rejected
  for (const key of DENIED_PILOT_AUTHORITY_KEYS) {
    const spoof = verifyP3PilotCandidatePackage({ [key]: true });
    assert.equal(spoof.ok, false);
    assert.equal(spoof.status, 'BLOCKED');
    assert.ok(spoof.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED'));
  }

  let trapFired = false;
  const proxyOpts = new Proxy(
    {},
    {
      ownKeys() {
        trapFired = true;
        return [];
      }
    }
  );
  const proxyRes = verifyP3PilotCandidatePackage(proxyOpts);
  assert.equal(proxyRes.ok, false);
  assert.equal(trapFired, false);
});

test('real HTTP public gateway integration: LIVE RELEASED FD-P3-28 serves Phiếm Thủy Đào Hoa peer on Positive Witnesses 1 & 2 with zero internal leaks and keeps whole-chart formations block withheld', async (t) => {
  const server = createApp({ publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => new Promise((resolve) => {
    server.closeAllConnections?.();
    server.close(resolve);
  }));

  const post = async (route, body) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${route}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', connection: 'close' },
      body: JSON.stringify(body)
    });
    assert.equal(response.status, 200);
    return response.json();
  };

  for (const spec of PILOT_WITNESS_SPECS.slice(0, 2)) {
    const body = await post('/api/released-interpretations/v3/chart', {
      input: spec.birthInput
    });
    assert.equal(body.schema, 'b3.v3-public-chart-readings/2');
    assert.deepEqual(body.formations, {
      availability: 'withheld',
      interpretation: null,
      method: 'NONE'
    });
    const raw = JSON.stringify(body);
    for (const forbidden of [
      PILOT_DEFINITION_ID,
      PILOT_CANDIDATE_ID,
      PILOT_UNIT_ID,
      'combo_28',
      'v3u-',
      EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
      EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
    ]) {
      assert.equal(raw.includes(forbidden), false, `Public response must not leak ${forbidden}`);
    }
    const selBody = await post('/api/released-interpretations/v3', {
      input: spec.birthInput,
      selection: { starId: 'tham_lang', palaceId: 'menh' }
    });
    assert.equal(selBody.availability, 'released');
    const peers = selBody.interpretations.filter((i) => i.regime === 'formation_peer');
    assert.equal(peers.length, 1, 'LIVE RELEASED formation peer must attach on Positive Witness tham_lang/menh');
    assert.equal(peers[0].formationName, 'Phiếm Thủy Đào Hoa');
  }
});

test('canonical v3Release P3:formation:phiem_thuy_dao_hoa:1 is legitimately RELEASED (carbon-high-editorial) and passes all 9 real ENGINE_CAST controls + D2-R6/R7 peer display via live HTTP runtime', async (t) => {
  const formationToken = tokenOf(PILOT_UNIT_ID);
  const realInputs = readV3Inputs(V3_LIBRARY, ROOT);
  assert.equal(realInputs.revisionProblem, null);
  const realRelease = deriveV3Release(realInputs);
  const realEval = realRelease.evaluation.records.find((r) => r.starId === formationToken);
  const realArt = realRelease.artifact.candidates.find((c) => c.candidateId === formationToken);
  assert.equal(realEval?.eligible, true);
  assert.deepEqual(realEval?.reasons, []);
  assert.equal(realArt?.publication, 'released');
  assert.equal(realArt?.publicContent?.formationName, 'Phiếm Thủy Đào Hoa');

  const runtime = createV3ReleaseRuntime(realInputs, JSON.stringify(realRelease.artifact), { root: ROOT });
  assert.equal(runtime.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
  assert.equal(runtime.warm(), true);

  const NOW = Date.parse('2026-12-07T00:00:00Z');
  const approveIds = [
    formationToken,
    tokenOf('M3:menh:tham_lang:05a'),
    tokenOf('M3:menh:liem_trinh:08a'),
    tokenOf('M3:menh:liem_trinh:09')
  ];
  const approvedInputs = aiFixtureTexts(V3_LIBRARY, realInputs.packet, { approve: approveIds });
  const approvedArtifact = deriveV3Release(approvedInputs, { now: NOW }).artifact;

  const server = createApp({ v3Release: runtime, publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => new Promise((resolve) => {
    server.closeAllConnections?.();
    server.close(resolve);
  }));

  const postV3 = async (route, body) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${route}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', connection: 'close' },
      body: JSON.stringify(body)
    });
    assert.equal(response.status, 200);
    return response.json();
  };
  const assertNoPrivateLeaks = (payload) => {
    const raw = JSON.stringify(payload);
    for (const forbidden of [
      PILOT_DEFINITION_ID,
      PILOT_CANDIDATE_ID,
      PILOT_UNIT_ID,
      'combo_28',
      'v3u-',
      EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
      EXPECTED_PHIEM_THUY_PASSAGE_DIGEST
    ]) {
      assert.equal(raw.includes(forbidden), false, `Must not leak ${forbidden}`);
    }
  };

  // Control 1: POS-1-TY-SOLO-THAM-KINH (1962-09-15 h=18 g=1) — Tham Lang solo at Tý + Kình Dương in Mệnh
  const pos1 = { day: 15, month: 9, year: 1962, hour: 18, gender: 1 };
  const pos1Sel = { starId: 'tham_lang', palaceId: 'menh' };
  const pos1Body = await postV3('/api/released-interpretations/v3', { input: pos1, selection: pos1Sel });
  assert.equal(pos1Body.availability, 'released');
  assert.equal(normalizeV3PublicInterpretations(pos1Body, pos1Sel).status, 'available');
  assertNoPrivateLeaks(pos1Body);
  const pos1Formation = pos1Body.interpretations.filter((i) => i.regime === 'formation_peer');
  assert.equal(pos1Formation.length, 1, 'POS-1 must attach Phiếm Thủy Đào Hoa peer');
  assert.equal(pos1Formation[0].formationName, 'Phiếm Thủy Đào Hoa');
  assert.equal(pos1Formation[0].palace, 'menh');
  assert.deepEqual(pos1Formation[0].peerPolicy, {
    precedence: 'NONE',
    netting: false,
    suppression: false,
    polarityRead: false
  });
  for (const limb of REQUIRED_ADVERSE_LIMBS) {
    assert.ok(pos1Formation[0].paragraphs[0].includes(limb), `missing adverse limb ${limb}`);
  }
  const pos1ChartBody = await postV3('/api/released-interpretations/v3/chart', { input: pos1 });
  const pos1MenhTham = pos1ChartBody.palaces.find((p) => p.palaceId === 'menh')?.readings.find((r) => r.selection.starId === 'tham_lang');
  assert.ok(pos1MenhTham?.interpretations.some((i) => i.regime === 'formation_peer' && i.formationName === 'Phiếm Thủy Đào Hoa'));

  // D2-R7 peer co-existence on real ENGINE_CAST chart (female variant of POS-1: 1962-09-15 h=18 g=-1):
  // M3:menh:tham_lang:05a (female solo Tham Lang at Mệnh) AND Phiếm Thủy Đào Hoa formation peer BOTH serve side-by-side.
  const pos1Female = { day: 15, month: 9, year: 1962, hour: 18, gender: -1 };
  const pos1FemaleBody = await postV3('/api/released-interpretations/v3', { input: pos1Female, selection: pos1Sel });
  assert.equal(pos1FemaleBody.availability, 'released');
  assert.equal(normalizeV3PublicInterpretations(pos1FemaleBody, pos1Sel).status, 'available');
  assertNoPrivateLeaks(pos1FemaleBody);
  const pos1FemaleSingle = pos1FemaleBody.interpretations.filter((i) => i.regime !== 'formation_peer');
  const pos1FemaleFormation = pos1FemaleBody.interpretations.filter((i) => i.regime === 'formation_peer');
  assert.equal(pos1FemaleSingle.length >= 1, true, 'D2-R7: single-star Tham Lang reading must not be suppressed');
  assert.equal(pos1FemaleFormation.length, 1, 'D2-R7: formation peer must attach alongside single-star Tham Lang');

  // Control 2: POS-2-HOI-LIEM-THAM-DA (1973-02-15 h=6 g=1) — Liêm Trinh + Tham Lang at Hợi + Đà La in Mệnh
  const pos2 = { day: 15, month: 2, year: 1973, hour: 6, gender: 1 };
  for (const starId of ['tham_lang', 'liem_trinh']) {
    const sel = { starId, palaceId: 'menh' };
    const body = await postV3('/api/released-interpretations/v3', { input: pos2, selection: sel });
    assert.equal(body.availability, 'released', `POS-2 ${starId}/menh must release`);
    assert.equal(normalizeV3PublicInterpretations(body, sel).status, 'available');
    assertNoPrivateLeaks(body);
    const peers = body.interpretations.filter((i) => i.regime === 'formation_peer');
    assert.equal(peers.length, 1, `POS-2 ${starId}/menh must attach Phiếm Thủy Đào Hoa peer`);
    assert.equal(peers[0].starId, starId);
    assert.equal(peers[0].palace, 'menh');
    assert.deepEqual(peers[0].peerPolicy, {
      precedence: 'NONE',
      netting: false,
      suppression: false,
      polarityRead: false
    });
  }

  // Control 3: NEG-1-HOI-LIEM-THAM-NO-DA-KINH (1960-03-15 h=8 g=1)
  const neg1 = { day: 15, month: 3, year: 1960, hour: 8, gender: 1 };
  for (const starId of ['tham_lang', 'liem_trinh']) {
    const body = await postV3('/api/released-interpretations/v3', { input: neg1, selection: { starId, palaceId: 'menh' } });
    assert.equal(body.interpretations.some((i) => i.regime === 'formation_peer'), false, `NEG-1 ${starId} must not serve formation`);
  }

  // Control 4: NEG-2-TY-SOLO-THAM-NO-KINH-DA (1961-02-15 h=4 g=1, plus g=-1 single-star control)
  const neg2 = { day: 15, month: 2, year: 1961, hour: 4, gender: 1 };
  const neg2Body = await postV3('/api/released-interpretations/v3', { input: neg2, selection: { starId: 'tham_lang', palaceId: 'menh' } });
  assert.equal(neg2Body.interpretations.some((i) => i.regime === 'formation_peer'), false, 'NEG-2 must not serve formation');
  const neg2FemaleBody = await postV3('/api/released-interpretations/v3', { input: { ...neg2, gender: -1 }, selection: { starId: 'tham_lang', palaceId: 'menh' } });
  assert.equal(neg2FemaleBody.availability, 'released', 'NEG-2 female still serves single-star Tham Lang');
  assert.equal(neg2FemaleBody.interpretations.some((i) => i.regime === 'formation_peer'), false, 'NEG-2 female must not serve formation');

  // Control 5: ADV-1-AUTHORITY-SPOOF-REJECTED (null, forged, and simulated authority drop formation record & executor refuses)
  const simRuntime = createV3ReleaseRuntime(approvedInputs, JSON.stringify(approvedArtifact), {
    root: ROOT,
    now: NOW,
    domainAuthority: () => createSimulatedAdoption(ALL_DECISION_KEYS)
  });
  assert.equal(simRuntime.releasedCount(), 2, 'simulated authority must drop all decision-gated records (formation + D8A) while keeping non-decision records');
  assert.equal(simRuntime.interpret(pos1, pos1Sel).availability, 'no_applicable', 'simulated authority must not serve formation');
  for (const badAuth of [null, { adopted: true, mode: 'OWNER_ADOPTION' }, createSimulatedAdoption(ALL_DECISION_KEYS)]) {
    const badExec = createPublishedP2Executor(ROOT, { capability: badAuth });
    assert.equal(badExec(normalizedChartOf({ ...pos1, name: '' }), PILOT_UNIT_ID, 'COMPUTED', { underDecision: true }), null);
  }

  // Control 6: ADV-2-WRONG-PALACE-TY-NO-BOC (1962-02-15 h=14 g=1 — Tý=no_boc has Tham+Kình, Mệnh=Mùi)
  const adv2 = { day: 15, month: 2, year: 1962, hour: 14, gender: 1 };
  for (const palaceId of ['no_boc', 'menh']) {
    const body = await postV3('/api/released-interpretations/v3', { input: adv2, selection: { starId: 'tham_lang', palaceId } });
    assert.equal(body.interpretations.some((i) => i.regime === 'formation_peer'), false, `ADV-2 wrong palace (${palaceId}) must not serve formation`);
  }

  // Control 7: ADV-3-SYNTHETIC-COHOST-CONTROL (Synthetic Tý Tham + Tử Vi fails ENGINE_CAST / DOES_NOT_APPLY)
  const boxes = {};
  for (let branch = 1; branch <= 12; branch += 1) {
    const idx = ((branch - 1) % 12 + 12) % 12;
    boxes[branch] = {
      cungName: CUNG_CHUC[idx],
      chiName: DIA_CHI[branch],
      majorStars: branch === 1 ? ['Tham Lang', 'Tử Vi'] : [],
      goodStars: [],
      badStars: [],
      isTuan: false,
      isTriet: false
    };
  }
  const synthChart = normalizeChart({ tuviInfo: { boxes, menh: 1 } });
  const liveExec = createPublishedP2Executor(ROOT, { capability: loadPublishedDomainAuthority(ROOT) });
  const synthOut = liveExec(synthChart, PILOT_UNIT_ID, 'COMPUTED', { underDecision: true });
  assert.equal(synthOut, null, 'ADV-3 incomplete synthetic co-host chart must fail closed in ENGINE_CAST executor');

  // Control 8: ADV-4-FX02-CU-MON-EXCLUSION (1972-11-15 h=22 g=1 — Cự Môn at Tý Mệnh)
  const adv4 = { day: 15, month: 11, year: 1972, hour: 22, gender: 1 };
  const adv4Exec = liveExec(normalizedChartOf({ ...adv4, name: '' }), PILOT_UNIT_ID, 'COMPUTED', { underDecision: true });
  assert.equal(adv4Exec?.result, 'DOES_NOT_APPLY', 'ADV-4 FX-02 Cự Môn at Mệnh must evaluate DOES_NOT_APPLY');
  for (const starId of ['cu_mon', 'tham_lang']) {
    const body = await postV3('/api/released-interpretations/v3', { input: adv4, selection: { starId, palaceId: 'menh' } });
    // Scope solely to the pilot formation; unrelated released peers (e.g. hoa-linh-giap-menh from W12-1) may legitimately appear.
    assert.equal(body.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === 'phiem-thuy-dao-hoa'), false);
  }

  // Control 9: UNRES-1-LUNAR-YEAR-BOUNDARY-UNCERTAIN (2117-02-01 h=12 g=1)
  const unres1 = { day: 1, month: 2, year: 2117, hour: 12, gender: 1 };
  const unresBody = await postV3('/api/released-interpretations/v3', { input: unres1, selection: { starId: 'tham_lang', palaceId: 'menh' } });
  assert.equal(unresBody.availability, 'not_evaluable');
  assert.deepEqual(unresBody.interpretations, []);
});
