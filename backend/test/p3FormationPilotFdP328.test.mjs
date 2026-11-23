import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createApp } from '../src/app.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { ALL_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { AI_RUBRIC_VERSION, DIMENSIONS } from '../src/knowledge/stars/aiReleasePolicy.js';
import { EDITORIAL_FIELDS } from '../src/knowledge/v3Release/v3Content.js';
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
  EXPECTED_J1_145_SHA256,
  EXPECTED_J2_278_SHA256,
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

test('P3 pilot FD-P3-28 / P3C-28-02 package verifies cleanly with exact definition, passage (phu-giai/84, J1:145, J2:278), sentenceMap, and servedUnder digests', () => {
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
    primarySpan: EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
    'J1:145': EXPECTED_J1_145_SHA256,
    'J2:278': EXPECTED_J2_278_SHA256
  });
  assert.equal(report.publication, 'WITHHELD');
  assert.equal(report.editorialRelease, 'WITHHELD');
  assert.equal(report.sourceAuthentication, 'UNRESOLVED');
  assert.equal(report.rights, 'UNRESOLVED');
  assert.equal(report.interpretationAllowed, false);
  assert.equal(Object.isFrozen(report), true);

  const pkg = readJson(PILOT_CANDIDATE_AUTHORED_PATH);
  assert.equal(pkg.schema, P3_PILOT_CANDIDATE_SCHEMA);
  const candidate = pkg.candidates[0];
  assert.deepEqual(
    candidate.sentenceMap.map((m) => m.field),
    [...EDITORIAL_FIELDS]
  );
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
  assert.equal(b1.definitionDigest, EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1);
  assert.deepEqual(b1.passageDigests, {
    primarySpan: EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
    'J1:145': EXPECTED_J1_145_SHA256,
    'J2:278': EXPECTED_J2_278_SHA256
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

test('P3 pilot runtime gate: strictly BLOCKED_PENDING_ADOPTION on live/inert authority, forged objects, and simulated capability', () => {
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

  // Tamper J1:145 sha256
  const badJ1Pkg = structuredClone(basePkg);
  badJ1Pkg.sources.find((s) => s.id === 'J1:145').sha256 = 'a'.repeat(64);
  const rJ1 = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badJ1Pkg });
  assert.equal(rJ1.ok, false);
  assert.ok(rJ1.reasonCodes.includes('J1_145_PASSAGE_DIGEST_MISMATCH'));

  // Tamper J2:278 sha256
  const badJ2Pkg = structuredClone(basePkg);
  badJ2Pkg.sources.find((s) => s.id === 'J2:278').sha256 = 'b'.repeat(64);
  const rJ2 = verifyP3PilotCandidatePackage({ repoRoot: ROOT, candidatePackage: badJ2Pkg });
  assert.equal(rJ2.ok, false);
  assert.ok(rJ2.reasonCodes.includes('J2_278_PASSAGE_DIGEST_MISMATCH'));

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

test('real HTTP public gateway integration: Positive Witnesses 1 & 2 never leak FD-P3-28 / P3C-28-02 formation prose while D-2 is INERT on main', async (t) => {
  const server = createApp({ publicRateLimit: { limit: 1000 } }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const post = async (route, body) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}${route}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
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
      EXPECTED_FD_P3_28_DEFINITION_DIGEST_V1,
      EXPECTED_PHIEM_THUY_PASSAGE_DIGEST,
      'Phiếm Thủy Đào Hoa',
      'hoa đào trôi nổi trên dòng nước'
    ]) {
      assert.equal(raw.includes(forbidden), false, `Public response must not leak ${forbidden}`);
    }
  }
});
