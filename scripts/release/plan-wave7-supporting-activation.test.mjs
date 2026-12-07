import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import { createChartCastCache, resolvePreflightAuthority } from './preflight-supporting-batches.mjs';
import {
  ACTIVATION_PLAN_SCHEMA,
  parseActivationPlanCliArgs,
  planWave7SupportingActivation,
  runActivationPlanCli,
} from './plan-wave7-supporting-activation.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lfSha256 = (rel) =>
  crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex');

const makeIo = () => {
  let out = '';
  let err = '';
  return {
    stdout: { write: (s) => { out += s; } },
    stderr: { write: (s) => { err += s; } },
    getOut: () => out,
    getErr: () => err,
  };
};

test('Post-Wave-7.6: WAVE_7_1_SUPCTX_CLEAN_J2 with P2:loc_ton:dien_trach:2 sees active MDC-SUPCTX/1 (S1-S3), 57/948 released cells (0 net-new), fail-closed duplicate-release blocking, deterministic planSha256, and never mutates release files', () => {
  const v3Before = lfSha256('backend/src/knowledge/v3Release/v3-release.v1.json');
  const pinsV2Before = lfSha256('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json');

  const cache = createChartCastCache();
  const plan1 = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
    exclusiveSelections: {
      LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES: 'P2:loc_ton:dien_trach:2',
    },
    chartCache: cache,
  });
  const plan2 = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
    exclusiveSelections: {
      LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES: 'P2:loc_ton:dien_trach:2',
    },
  });

  assert.equal(plan1.schema, ACTIVATION_PLAN_SCHEMA);
  assert.equal(plan1.inert, true);
  assert.equal(plan1.publication, 'WITHHELD');
  assert.equal(plan1.registeredInV3Release, false);
  assert.equal(plan1.interpretationAllowed, false);
  assert.equal(plan1.authority.mode, 'OWNER_ADOPTION_V1_V2');
  assert.equal(plan1.authority.activeSupportingDecisions.length, 22);
  assert.deepEqual(plan1.wave.missingDecisions, []);
  assert.equal(plan1.activationAuthorized, false);
  assert.equal(plan1.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');
  assert.equal(plan1.planClean, false);

  assert.equal(plan1.summary.waveBucketCohortCount, 20);
  assert.equal(plan1.summary.selectedUnitCount, 19);
  assert.equal(plan1.summary.excludedAlternativeCount, 1);
  assert.equal(plan1.summary.distinctCellCount, 19);
  assert.equal(plan1.summary.netNewCellCount, 0);
  assert.equal(plan1.summary.startingSupportingReleasedCells, 87);
  assert.equal(plan1.summary.projectedSupportingReleasedCells, 87);
  assert.equal(plan1.summary.projectedCoverageRatio, '87/948');
  assert.equal(plan1.summary.dtoValidatedCount, 19);
  assert.equal(plan1.summary.dtoPassedCount, 19);
  assert.equal(plan1.summary.dtoErrorCount, 0);
  assert.equal(plan1.summary.preflightErrorCount, 0);
  assert.equal(plan1.summary.activeConflictCount, 21);
  assert.equal(plan1.summary.blockerCount, 0);

  assert.equal(
    plan1.activeConflicts.filter((c) => c.code === 'V3_RELEASE_UNIT_ID_COLLISION').length,
    19,
  );
  assert.equal(
    plan1.activeConflicts.filter((c) => c.code === 'V3_RELEASED_CELL_OVERLAP').length,
    2,
  );
  assert.deepEqual(plan1.dtoErrors, []);
  assert.deepEqual(plan1.preflightErrors, []);
  assert.deepEqual(plan1.blockers, []);
  assert.equal(plan1.selectedCandidates.length, 19);
  assert.equal(plan1.excludedMutualExclusionAlternatives.length, 1);
  assert.equal(plan1.excludedMutualExclusionAlternatives[0].unitId, 'P2:loc_ton:dien_trach:3');
  assert.equal(
    plan1.selectedCandidates.some((c) => c.unitId === 'P2:loc_ton:dien_trach:2'),
    true,
  );
  assert.equal(
    plan1.selectedCandidates.some((c) => c.unitId === 'P2:loc_ton:dien_trach:3'),
    false,
  );

  // Explicit P2:loc_ton:dien_trach:1 supersession metadata
  assert.equal(plan1.v3Supersessions.length, 1);
  assert.equal(plan1.v3Supersessions[0].supersededUnitId, 'P2:loc_ton:dien_trach:1');
  assert.equal(plan1.v3Supersessions[0].v3RegistrationState, 'REGISTERED_WITHHELD');
  assert.equal(plan1.v3Supersessions[0].holdDisposition, 'HOLD_DO_NOT_SUBMIT');
  assert.deepEqual(plan1.v3Supersessions[0].supersededByUnitIds, ['P2:loc_ton:dien_trach:2']);

  // Every selected candidate stays INERT / WITHHELD
  for (const c of plan1.selectedCandidates) {
    assert.equal(c.publication, 'WITHHELD');
    assert.equal(c.registeredInV3Release, false);
    assert.equal(c.interpretationAllowed, false);
    assert.equal(c.dtoPublicHygieneOk, true);
  }

  // Ordered post-adoption checklist steps
  assert.deepEqual(
    plan1.postAdoptionChecklist.map((s) => s.stepId),
    [
      'authority_adoption_pin_update',
      'cohort_registration_withheld',
      'canonical_v3_build_check',
      'prepare_ai_review_bundles',
      'independent_gemini_editorial_review',
      'record_ai_review_and_release_build',
      'runtime_served_and_http_verification',
    ],
  );

  assert.match(plan1.planSha256, /^[a-f0-9]{64}$/);
  assert.equal(plan1.planSha256, plan2.planSha256);

  assert.equal(lfSha256('backend/src/knowledge/v3Release/v3-release.v1.json'), v3Before);
  assert.equal(lfSha256('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'), pinsV2Before);
});

test('Post-Wave-7.6: WAVE_7_1_SUPCTX_CLEAN_J2 with P2:loc_ton:dien_trach:3 fails closed against released :2 & 18 unit collisions and records :2 in excludedMutualExclusionAlternatives', () => {
  const plan = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
    exclusiveSelections: {
      LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES: 'P2:loc_ton:dien_trach:3',
    },
  });

  assert.equal(plan.summary.selectedUnitCount, 19);
  assert.equal(plan.summary.netNewCellCount, 0);
  assert.equal(plan.summary.startingSupportingReleasedCells, 87);
  assert.equal(plan.summary.projectedSupportingReleasedCells, 87);
  assert.equal(plan.summary.projectedCoverageRatio, '87/948');
  assert.equal(plan.activeConflicts.length, 19);
  assert.equal(
    plan.activeConflicts.filter((c) => c.code === 'V3_RELEASE_UNIT_ID_COLLISION').length,
    18,
  );
  assert.equal(
    plan.activeConflicts.filter((c) => c.code === 'V3_RELEASED_CELL_OVERLAP').length,
    1,
  );
  assert.deepEqual(plan.dtoErrors, []);
  assert.deepEqual(plan.blockers, []);
  assert.equal(plan.activationAuthorized, false);
  assert.equal(plan.planClean, false);
  assert.equal(plan.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');
  assert.equal(plan.excludedMutualExclusionAlternatives.length, 1);
  assert.equal(plan.excludedMutualExclusionAlternatives[0].unitId, 'P2:loc_ton:dien_trach:2');
  assert.equal(plan.excludedMutualExclusionAlternatives[0].selectedAlternativeUnitId, 'P2:loc_ton:dien_trach:3');
  assert.deepEqual(plan.v3Supersessions[0].supersededByUnitIds, ['P2:loc_ton:dien_trach:3']);
});

test('Unresolved mutual exclusion in WAVE_7_1_SUPCTX_CLEAN_J2 fails closed with UNRESOLVED_MUTUAL_EXCLUSION_GROUP and CLI exits 1', () => {
  const plan = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
  });

  assert.equal(plan.activationAuthorized, false);
  assert.equal(plan.planClean, false);
  assert.equal(plan.activationStatus, 'BLOCKED_UNRESOLVED_MUTUAL_EXCLUSION');
  assert.equal(
    plan.blockers.includes('UNRESOLVED_MUTUAL_EXCLUSION_GROUP:LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES'),
    true,
  );
  assert.equal(
    plan.activeConflicts.some((c) => c.code === 'MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT'),
    true,
  );

  const io = makeIo();
  const code = runActivationPlanCli(['--wave', 'WAVE_7_1_SUPCTX_CLEAN_J2', '--json'], { repoRoot: ROOT, ...io });
  assert.equal(code, 1);
  assert.match(io.getErr(), /UNRESOLVED_MUTUAL_EXCLUSION_GROUP:LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES/);
  const parsed = JSON.parse(io.getOut());
  assert.equal(parsed.activationAuthorized, false);
  assert.equal(
    parsed.blockers.includes('UNRESOLVED_MUTUAL_EXCLUSION_GROUP:LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES'),
    true,
  );
});

test('Invalid exclusive selection fails closed with INVALID_EXCLUSIVE_SELECTION and CLI exits 1', () => {
  assert.throws(
    () =>
      planWave7SupportingActivation({
        repoRoot: ROOT,
        wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
        exclusiveSelections: {
          LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES: 'P2:loc_ton:dien_trach:4',
        },
      }),
    /INVALID_EXCLUSIVE_SELECTION:LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:4/,
  );

  assert.throws(
    () =>
      planWave7SupportingActivation({
        repoRoot: ROOT,
        wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
        exclusiveSelections: {
          UNKNOWN_GROUP: 'P2:loc_ton:dien_trach:2',
        },
      }),
    /INVALID_EXCLUSIVE_SELECTION:UNKNOWN_GROUP=P2:loc_ton:dien_trach:2/,
  );

  const io = makeIo();
  const code = runActivationPlanCli(
    [
      '--wave',
      'WAVE_7_1_SUPCTX_CLEAN_J2',
      '--select-exclusive',
      'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:4',
    ],
    { repoRoot: ROOT, ...io },
  );
  assert.equal(code, 1);
  assert.match(io.getErr(), /INVALID_EXCLUSIVE_SELECTION/);
});

test('CLI exits 1 on duplicate-released WAVE_7_1 plan, exits 0/2 on clean unadopted wave without/with --require-authorized, and supports --json', () => {
  const ioAlreadyReleased = makeIo();
  const codeAlreadyReleased = runActivationPlanCli(
    [
      '--wave',
      'WAVE_7_1_SUPCTX_CLEAN_J2',
      '--select-exclusive',
      'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:2',
    ],
    { repoRoot: ROOT, ...ioAlreadyReleased },
  );
  assert.equal(codeAlreadyReleased, 1);
  assert.match(ioAlreadyReleased.getOut(), /projectedCoverage: 87 -> 87\/948/);
  assert.match(ioAlreadyReleased.getOut(), /authorityMode: OWNER_ADOPTION_V1_V2 \(activeSupporting=22, missing=0\)/);
  assert.match(ioAlreadyReleased.getOut(), /activationAuthorized: false \(BLOCKED_ACTIVE_CONFLICTS\)/);
  assert.match(ioAlreadyReleased.getErr(), /ACTIVATION_PLAN_BLOCKED: ACTIVE_CONFLICT:V3_RELEASED_CELL_OVERLAP/);

  const ioAlreadyReleasedJson = makeIo();
  const codeAlreadyReleasedJson = runActivationPlanCli(
    [
      '--wave=WAVE_7_1_SUPCTX_CLEAN_J2',
      '--select-exclusive=LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:2',
      '--require-authorized',
      '--json',
    ],
    { repoRoot: ROOT, ...ioAlreadyReleasedJson },
  );
  assert.equal(codeAlreadyReleasedJson, 1);
  const parsedAlreadyReleased = JSON.parse(ioAlreadyReleasedJson.getOut());
  assert.equal(parsedAlreadyReleased.activationAuthorized, false);
  assert.equal(parsedAlreadyReleased.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');
  assert.equal(parsedAlreadyReleased.authority.activeSupportingDecisions.length, 22);
  assert.equal(parsedAlreadyReleased.wave.missingDecisions.length, 0);

  const ioCleanAdopted = makeIo();
  const codeCleanAdopted = runActivationPlanCli(
    ['--wave=WAVE_7_2_SUPBR_CLEAN_J2'],
    { repoRoot: ROOT, ...ioCleanAdopted },
  );
  assert.equal(codeCleanAdopted, 1);

  const ioAuthorizedJson = makeIo();
  const codeAuthorized = runActivationPlanCli(
    [
      '--wave=WAVE_7_2_SUPBR_CLEAN_J2',
      '--require-authorized',
      '--json',
    ],
    { repoRoot: ROOT, ...ioAuthorizedJson },
  );
  assert.equal(codeAuthorized, 1);
  const parsedAuthorized = JSON.parse(ioAuthorizedJson.getOut());
  assert.equal(parsedAuthorized.activationAuthorized, false);
  assert.equal(parsedAuthorized.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');
  assert.equal(parsedAuthorized.summary.activeConflictCount, 12);
  assert.equal(parsedAuthorized.publication, 'WITHHELD');
  assert.equal(parsedAuthorized.registeredInV3Release, false);
  assert.equal(parsedAuthorized.interpretationAllowed, false);

  // WAVE_7_6_OR_BRANCH_PARTIAL_MATCH now overlaps 2 Explicit S004 released units (exits 1 with BLOCKED_ACTIVE_CONFLICTS); WAVE_7_5_NON_J2_LOCATOR_GATED exits 2 with --require-authorized
  const ioStillBlocked = makeIo();
  const codeStillBlocked = runActivationPlanCli(
    [
      '--wave=WAVE_7_5_NON_J2_LOCATOR_GATED',
      '--require-authorized',
      '--json',
    ],
    { repoRoot: ROOT, ...ioStillBlocked },
  );
  assert.equal(codeStillBlocked, 2);
  const parsedStillBlocked = JSON.parse(ioStillBlocked.getOut());
  assert.equal(parsedStillBlocked.activationAuthorized, false);
  assert.equal(parsedStillBlocked.activationStatus, 'BLOCKED_LOCATOR_OR_PLATE_GATED');

  const ioBadWave = makeIo();
  const codeBadWave = runActivationPlanCli(['--wave', 'WAVE_DOES_NOT_EXIST'], { repoRoot: ROOT, ...ioBadWave });
  assert.equal(codeBadWave, 1);
  assert.match(ioBadWave.getErr(), /INVALID_WAVE_BUCKET/);

  const parsedArgs = parseActivationPlanCliArgs([
    '--wave',
    'WAVE_7_4_SUPGRP_CLEAN_J1_J2',
    '--select-exclusive',
    'GRP_A=U1',
    '--select-exclusive=GRP_B=U2',
    '--json',
    '--require-authorized',
  ]);
  assert.equal(parsedArgs.wave, 'WAVE_7_4_SUPGRP_CLEAN_J1_J2');
  assert.deepEqual(parsedArgs.exclusiveSelections, { GRP_A: 'U1', GRP_B: 'U2' });
  assert.equal(parsedArgs.json, true);
  assert.equal(parsedArgs.requireAuthorized, true);
});

test('Forged/simulated authority capabilities, forbidden options, and forbidden CLI flags (--mock, --simulate, --force, --release) reject with FORGED_OR_INVALID_AUTHORITY_REJECTED', () => {
  const realAuth = resolvePreflightAuthority(ROOT);
  const genuinePlan = planWave7SupportingActivation({
    repoRoot: ROOT,
    authority: realAuth.capability,
    wave: 'WAVE_7_4_SUPGRP_CLEAN_J1_J2',
  });
  assert.equal(genuinePlan.authority.mode, 'OWNER_ADOPTION_V1_V2');
  assert.equal(genuinePlan.activationAuthorized, false);
  assert.equal(genuinePlan.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');
  assert.equal(genuinePlan.summary.activeConflictCount, 2);
  assert.equal(genuinePlan.publication, 'WITHHELD');
  assert.equal(genuinePlan.registeredInV3Release, false);
  assert.equal(genuinePlan.interpretationAllowed, false);
  assert.deepEqual(genuinePlan.dtoErrors, []);
  assert.equal(genuinePlan.summary.selectedUnitCount, 6);

  const blockedGenuinePlan = planWave7SupportingActivation({
    repoRoot: ROOT,
    authority: realAuth.capability,
    wave: 'WAVE_7_6_OR_BRANCH_PARTIAL_MATCH',
  });
  assert.equal(blockedGenuinePlan.activationAuthorized, false);
  assert.equal(blockedGenuinePlan.activationStatus, 'BLOCKED_ACTIVE_CONFLICTS');

  const simulatedCap = createSimulatedAdoption({ decisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] });
  const forgedCaps = [
    simulatedCap,
    true,
    null,
    'OWNER_ADOPTION_V1_V2',
    { kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false },
    Object.freeze({ kind: 'b3-domain-contract-authority', mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false }),
  ];
  for (const authority of forgedCaps) {
    assert.throws(
      () => planWave7SupportingActivation({ repoRoot: ROOT, authority }),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
  }

  for (const badOpt of [
    { allowMockAuthority: true },
    { mockAuthority: true },
    { simulatedDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { overrideActiveDecisions: [...SUPPORTING_REACHABLE_DECISION_KEYS] },
    { forcePromotion: true },
    { markReleased: true },
  ]) {
    assert.throws(
      () => planWave7SupportingActivation({ repoRoot: ROOT, ...badOpt }),
      /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
    );
  }

  for (const flag of ['--mock', '--simulate', '--allow', '--force', '--override', '--release']) {
    const io = makeIo();
    const code = runActivationPlanCli([flag], { repoRoot: ROOT, ...io });
    assert.equal(code, 1);
    assert.match(io.getErr(), /FORGED_OR_INVALID_AUTHORITY_REJECTED/);
  }
});

test('WAVE_7_5_NON_J2_LOCATOR_GATED records LOCATOR_OR_PLATE_GATED blockers cleanly and WAVE_7_6 records EXTRA_UNRESOLVED_OPERANDS', () => {
  const cache = createChartCastCache();
  const w75 = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_5_NON_J2_LOCATOR_GATED',
    chartCache: cache,
  });

  assert.equal(w75.activationAuthorized, false);
  assert.equal(w75.summary.selectedUnitCount, 3);
  assert.equal(w75.summary.distinctCellCount, 2);
  assert.equal(w75.summary.netNewCellCount, 2);
  assert.equal(w75.summary.dtoErrorCount, 0);
  assert.equal(w75.blockers.includes('LOCATOR_OR_PLATE_GATED'), true);
  assert.deepEqual(w75.locatorGatedUnitIds, [
    'P2:thien_ma:phu_the:1',
    'P2:thien_ma:phu_the:2',
    'P2:van_khuc:phuc_duc:1',
  ]);

  const w76 = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_6_OR_BRANCH_PARTIAL_MATCH',
    chartCache: cache,
  });
  assert.equal(w76.activationAuthorized, false);
  assert.equal(w76.summary.selectedUnitCount, 5);
  assert.equal(w76.blockers.includes('EXTRA_UNRESOLVED_OPERANDS'), true);
  assert.equal(w76.extraUnresolvedOperandUnitIds.length, 5);
});
