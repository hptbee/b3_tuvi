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

test('WAVE_7_1_SUPCTX_CLEAN_J2 with P2:loc_ton:dien_trach:2 yields 19 units, 19 net-new cells (14 -> 33/948), 0 conflicts/DTO errors, deterministic planSha256, and never mutates release files', () => {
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
  assert.equal(plan1.activationAuthorized, true);
  assert.equal(plan1.activationStatus, 'AUTHORIZED_READY_FOR_WITHHELD_REGISTRATION_AND_GEMINI_REVIEW');
  assert.equal(plan1.planClean, true);

  assert.equal(plan1.summary.waveBucketCohortCount, 20);
  assert.equal(plan1.summary.selectedUnitCount, 19);
  assert.equal(plan1.summary.excludedAlternativeCount, 1);
  assert.equal(plan1.summary.distinctCellCount, 19);
  assert.equal(plan1.summary.netNewCellCount, 19);
  assert.equal(plan1.summary.startingSupportingReleasedCells, 14);
  assert.equal(plan1.summary.projectedSupportingReleasedCells, 33);
  assert.equal(plan1.summary.projectedCoverageRatio, '33/948');
  assert.equal(plan1.summary.dtoValidatedCount, 19);
  assert.equal(plan1.summary.dtoPassedCount, 19);
  assert.equal(plan1.summary.dtoErrorCount, 0);
  assert.equal(plan1.summary.preflightErrorCount, 0);
  assert.equal(plan1.summary.activeConflictCount, 0);
  assert.equal(plan1.summary.blockerCount, 0);

  assert.deepEqual(plan1.activeConflicts, []);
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

test('WAVE_7_1_SUPCTX_CLEAN_J2 with P2:loc_ton:dien_trach:3 yields 19 units, 19 net-new cells, 0 conflicts, and records P2:loc_ton:dien_trach:2 in excludedMutualExclusionAlternatives', () => {
  const plan = planWave7SupportingActivation({
    repoRoot: ROOT,
    wave: 'WAVE_7_1_SUPCTX_CLEAN_J2',
    exclusiveSelections: {
      LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES: 'P2:loc_ton:dien_trach:3',
    },
  });

  assert.equal(plan.summary.selectedUnitCount, 19);
  assert.equal(plan.summary.netNewCellCount, 19);
  assert.equal(plan.summary.projectedSupportingReleasedCells, 33);
  assert.deepEqual(plan.activeConflicts, []);
  assert.deepEqual(plan.dtoErrors, []);
  assert.deepEqual(plan.blockers, []);
  assert.equal(plan.activationAuthorized, true);
  assert.equal(plan.activationStatus, 'AUTHORIZED_READY_FOR_WITHHELD_REGISTRATION_AND_GEMINI_REVIEW');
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

test('CLI exits 0 on authorized WAVE_7_1 plan with --require-authorized, exits 2 on unadopted wave with --require-authorized, and supports --json', () => {
  const ioClean = makeIo();
  const codeClean = runActivationPlanCli(
    [
      '--wave',
      'WAVE_7_1_SUPCTX_CLEAN_J2',
      '--select-exclusive',
      'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:2',
    ],
    { repoRoot: ROOT, ...ioClean },
  );
  assert.equal(codeClean, 0, ioClean.getErr());
  assert.match(ioClean.getOut(), /projectedCoverage: 14 -> 33\/948/);
  assert.match(ioClean.getOut(), /activationAuthorized: true \(AUTHORIZED_READY_FOR_WITHHELD_REGISTRATION_AND_GEMINI_REVIEW\)/);

  const ioAuth = makeIo();
  const codeAuth = runActivationPlanCli(
    [
      '--wave=WAVE_7_1_SUPCTX_CLEAN_J2',
      '--select-exclusive=LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES=P2:loc_ton:dien_trach:2',
      '--require-authorized',
      '--json',
    ],
    { repoRoot: ROOT, ...ioAuth },
  );
  assert.equal(codeAuth, 0);
  const parsedAuth = JSON.parse(ioAuth.getOut());
  assert.equal(parsedAuth.activationAuthorized, true);
  assert.equal(parsedAuth.activationStatus, 'AUTHORIZED_READY_FOR_WITHHELD_REGISTRATION_AND_GEMINI_REVIEW');

  const ioBlocked = makeIo();
  const codeBlocked = runActivationPlanCli(
    [
      '--wave=WAVE_7_2_SUPBR_CLEAN_J2',
      '--require-authorized',
      '--json',
    ],
    { repoRoot: ROOT, ...ioBlocked },
  );
  assert.equal(codeBlocked, 2);
  const parsedBlocked = JSON.parse(ioBlocked.getOut());
  assert.equal(parsedBlocked.activationAuthorized, false);
  assert.equal(parsedBlocked.activationStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');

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
  assert.equal(genuinePlan.activationAuthorized, false);
  assert.equal(genuinePlan.activationStatus, 'BLOCKED_AWAITING_OWNER_ADOPTION');
  assert.deepEqual(genuinePlan.dtoErrors, []);
  assert.equal(genuinePlan.summary.selectedUnitCount, 6);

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
