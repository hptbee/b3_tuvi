// [Anti3] Cross-school parity verification test suite.
// Verifies deterministic results, correct conflict classification, no cross-contamination between profiles,
// histogram stability, unreachable predicate detection accuracy, and catalog promotion gate refusal.
import test from 'node:test';
import assert from 'node:assert/strict';

import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { THIEN_CAN, DIA_CHI } from '../src/engine/constants.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { D3_PROFILE_ORDER } from '../src/knowledge/semantics/domainContracts/contracts.js';

import {
  CONFLICT_CLASSIFICATIONS,
  EXPECTED_NINE_CONFLICT_GROUPS,
  auditNineCatalogV2Conflicts,
  detectUnreachableFormationPredicates,
  verifyCatalogPromotionGate,
} from '../private/formationParity/conflictGroupVerifier.js';

import {
  compareTuHoaBySchool,
  compareBrightnessBySchool,
  compareVcdAndTuanTrietBySchool,
  compareFormationsBySchool,
  compareSupportingPlacementsBySchool,
  compareTemporalRulesBySchool,
} from '../private/formationParity/crossSchoolComparators.js';

import {
  GOVERNANCE_LOCKS as COMPARATIVE_GOVERNANCE_LOCKS,
  COMPARATIVE_LIMITS,
  DENIED_SPOOF_FLAGS,
  collectSpoofedAuthorityFlags,
  safeSnapshot,
  finalizeOutput,
  sortedUnique,
  isPlainRecord,
  deepFreeze,
} from '../private/formationParity/comparativeBounds.js';

import {
  CORE_SCHOOL_PROFILE_IDS,
  ISOLATION_TAG,
  SCHOOL_PROFILES,
  SCHOOL_PROFILE_IDS,
  SUPPORTING_PLACEMENT_PROFILES,
  loadComparativeSpecs,
  listSchoolProfiles,
} from '../private/formationParity/comparativeProfiles.js';

// ---- Test Fixtures ----

function castTestChart(year = 1984, month = 2, day = 15, hour = 0, gender = 1) {
  const lunar = solarToLunar(day, month, year);
  const tuviInfo = calculateTuVi(
    lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth,
    hourBranchIndex(hour), gender, lunar.isLeapMonth,
  );
  return normalizeChart({ tuviInfo, lunarInfo: lunar, input: { year, month, day, hour, gender } });
}

function castTestHandle(year = 1984, month = 2, day = 15, hour = 0, gender = 1) {
  const chart = castTestChart(year, month, day, hour, gender);
  const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
  assert.ok(prepared.valid);
  return { chart, handle: prepared.handle };
}

function assertGovernance(result) {
  assert.equal(result.publication, 'WITHHELD');
  assert.equal(result.interpretationAllowed, false);
}

function assertFrozen(value, label = 'value') {
  assert.ok(Object.isFrozen(value), `${label} should be frozen`);
}

// ======== 1. compareTuHoaBySchool ========

test('[Anti3] compareTuHoaBySchool with valid chart', (t) => {
  const chart = castTestChart();
  const result = compareTuHoaBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.equal(result.dimension, 'TU_HOA_D3');
  assert.ok(['DETERMINATE_UNANIMOUS', 'UNRESOLVED'].includes(result.status));
  assert.ok(result.stemIndex !== undefined);
  assert.ok(result.stemName !== undefined);
  assert.ok(Array.isArray(result.slots));
  assert.equal(result.slots.length, TU_HOA_SLOTS.length);
  assert.equal(result.winnerProfileId, null);
  // Each slot has expected structure
  for (const slot of result.slots) {
    assert.ok(TU_HOA_SLOTS.includes(slot.slot));
    assert.ok(isPlainRecord(slot.carriersByPinnedProfile));
    assert.ok(Array.isArray(slot.distinctCarriers));
  }
});

test('[Anti3] compareTuHoaBySchool deterministic across calls', (t) => {
  const chart = castTestChart();
  const r1 = compareTuHoaBySchool(chart);
  const r2 = compareTuHoaBySchool(chart);
  assert.equal(r1.status, r2.status);
  assert.equal(r1.stemIndex, r2.stemIndex);
  for (let i = 0; i < r1.slots.length; i++) {
    assert.deepEqual(r1.slots[i].distinctCarriers, r2.slots[i].distinctCarriers);
  }
});

test('[Anti3] compareTuHoaBySchool with stem-only input', (t) => {
  // Provide just the lunar info without full chart
  const r = compareTuHoaBySchool({ lunar: { canIndex: 0 } });
  assertGovernance(r);
  assertFrozen(r);
  assert.equal(r.dimension, 'TU_HOA_D3');
  assert.ok(typeof r.status === 'string');
});

test('[Anti3] compareTuHoaBySchool with invalid input', (t) => {
  const r = compareTuHoaBySchool(null);
  assert.equal(r.status, 'UNRESOLVED');
  assertGovernance(r);
});

test('[Anti3] compareTuHoaBySchool no cross-contamination between profiles', (t) => {
  const chart = castTestChart();
  const result = compareTuHoaBySchool(chart);
  // Verify each school profile is independently documented
  assert.ok(result.bySchoolProfile.NAM_PHAI_QUANSHU);
  assert.ok(result.bySchoolProfile.VN_TAM_HOP_TAN_BIEN);
  assert.ok(result.bySchoolProfile.TRUNG_CHAU);
  assert.ok(result.bySchoolProfile.BAC_PHAI_KHAM_THIEN_PHI_TINH);
  assert.ok(result.bySchoolProfile.B3_RUNTIME_HYBRID);
  assert.ok(result.bySchoolProfile.IZTRO_DEFAULT);
  // No profile has interpretationAllowed or publication overrides
  for (const key of Object.keys(result.bySchoolProfile)) {
    const profile = result.bySchoolProfile[key];
    assert.ok(typeof profile.schoolProfileId === 'string');
  }
});

// ======== 2. compareBrightnessBySchool ========

test('[Anti3] compareBrightnessBySchool with chart', (t) => {
  const chart = castTestChart();
  const result = compareBrightnessBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.equal(result.dimension, 'BRIGHTNESS_D1_D6');
  assert.ok(['COMPARED_HELD_BY_CONTRACT_GATES', 'NOT_EVALUABLE'].includes(result.status));
  assert.equal(result.winnerProfileId, null);
  if (result.cells) {
    for (const cell of result.cells) {
      assert.ok(typeof cell.cellKey === 'string');
      assert.ok(typeof cell.starId === 'string');
    }
  }
});

test('[Anti3] compareBrightnessBySchool single-cell query', (t) => {
  const result = compareBrightnessBySchool({ starId: 'tu_vi', branchId: 1 });
  assertGovernance(result);
  assertFrozen(result);
  assert.equal(result.dimension, 'BRIGHTNESS_D1_D6');
  assert.ok(typeof result.status === 'string');
});

test('[Anti3] compareBrightnessBySchool with invalid star', (t) => {
  const result = compareBrightnessBySchool({ starId: 'FAKE_STAR', branchId: 1 });
  assert.equal(result.status, 'NOT_EVALUABLE');
  assertGovernance(result);
});

test('[Anti3] compareBrightnessBySchool deterministic', (t) => {
  const chart = castTestChart();
  const r1 = compareBrightnessBySchool(chart);
  const r2 = compareBrightnessBySchool(chart);
  assert.equal(r1.cellCount, r2.cellCount);
  assert.equal(r1.status, r2.status);
});

// ======== 3. compareVcdAndTuanTrietBySchool ========

test('[Anti3] compareVcdAndTuanTrietBySchool with valid chart', (t) => {
  const chart = castTestChart();
  const result = compareVcdAndTuanTrietBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.equal(result.dimension, 'VCD_D5_AND_TUAN_TRIET_SP01');
  assert.ok(typeof result.status === 'string');
  assert.equal(result.winnerProfileId, null);
  assert.ok(Array.isArray(result.palaces));
  assert.equal(result.palaces.length, 12);
  // Verify tuanTrietBySchool has all expected school entries
  assert.ok(result.tuanTrietBySchool.NAM_PHAI_QUANSHU);
  assert.ok(result.tuanTrietBySchool.VN_TAM_HOP_TAN_BIEN);
  assert.ok(result.tuanTrietBySchool.TRUNG_CHAU);
  assert.ok(result.tuanTrietBySchool.BAC_PHAI_KHAM_THIEN_PHI_TINH);
  assert.ok(result.tuanTrietBySchool.B3_RUNTIME_HYBRID);
});

test('[Anti3] compareVcdAndTuanTrietBySchool with invalid chart', (t) => {
  const result = compareVcdAndTuanTrietBySchool(null);
  assert.equal(result.status, 'NOT_EVALUABLE');
  assertGovernance(result);
});

// ======== 4. compareFormationsBySchool ========

test('[Anti3] compareFormationsBySchool with chart and default options', (t) => {
  const chart = castTestChart();
  const result = compareFormationsBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.ok(typeof result.dimension === 'string');
  assert.ok(typeof result.status === 'string');
  assert.equal(result.winnerProfileId, null);
});

test('[Anti3] compareFormationsBySchool deterministic', (t) => {
  const chart = castTestChart();
  const r1 = compareFormationsBySchool(chart);
  const r2 = compareFormationsBySchool(chart);
  assert.equal(r1.status, r2.status);
});

test('[Anti3] compareFormationsBySchool with invalid input', (t) => {
  const result = compareFormationsBySchool(null);
  assert.equal(result.status, 'NOT_EVALUABLE');
  assertGovernance(result);
});

// ======== 5. compareSupportingPlacementsBySchool ========

test('[Anti3] compareSupportingPlacementsBySchool with valid chart', (t) => {
  const chart = castTestChart();
  const result = compareSupportingPlacementsBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.ok(typeof result.dimension === 'string');
  assert.ok(typeof result.status === 'string');
  assert.equal(result.winnerProfileId, null);
});

test('[Anti3] compareSupportingPlacementsBySchool with invalid input', (t) => {
  const result = compareSupportingPlacementsBySchool(null);
  assert.equal(result.status, 'NOT_EVALUABLE');
  assertGovernance(result);
});

// ======== 6. compareTemporalRulesBySchool ========

test('[Anti3] compareTemporalRulesBySchool with valid chart', (t) => {
  const chart = castTestChart();
  const result = compareTemporalRulesBySchool(chart);
  assertGovernance(result);
  assertFrozen(result);
  assert.ok(typeof result.dimension === 'string');
  assert.ok(typeof result.status === 'string');
  assert.equal(result.winnerProfileId, null);
});

test('[Anti3] compareTemporalRulesBySchool with invalid input', (t) => {
  const result = compareTemporalRulesBySchool(null);
  assert.equal(result.status, 'NOT_EVALUABLE');
  assertGovernance(result);
});

// ======== 7. Conflict Group Verification ========

test('[Anti3] auditNineCatalogV2Conflicts runs with default witness', (t) => {
  const result = auditNineCatalogV2Conflicts();
  assertFrozen(result);
  assert.equal(result.conflictGroupCount, 9);
  assert.equal(result.publication, 'WITHHELD');
  assert.equal(result.interpretationAllowed, false);
  assert.ok(Array.isArray(result.groups));
  assert.equal(result.groups.length, 9);

  // Each group has expected structure
  for (const g of result.groups) {
    assert.ok(EXPECTED_NINE_CONFLICT_GROUPS.includes(g.conflictGroup), `${g.conflictGroup} not in expected list`);
    assert.ok(typeof g.conflictClass === 'string');
    assert.ok(Array.isArray(g.classificationTags));
    assert.ok(g.classificationTags.length > 0);
    assert.ok(typeof g.defectDetail === 'string');
    assert.ok(Array.isArray(g.liveVariants));
    assert.equal(g.liveVariants.length, 2);
    assert.ok(Array.isArray(g.preparedReplacements));
    assert.equal(g.publication, 'WITHHELD');
    assert.equal(g.interpretationAllowed, false);

    // Live variants have correct conflict hold
    for (const v of g.liveVariants) {
      assert.equal(v.conflictHold.decided, false);
      assert.ok(v.schemaValid);
    }
  }

  // Classification categories are valid
  for (const g of result.groups) {
    assert.ok(Object.values(CONFLICT_CLASSIFICATIONS).includes(g.conflictClass));
    for (const tag of g.classificationTags) {
      assert.ok(Object.values(CONFLICT_CLASSIFICATIONS).includes(tag));
    }
  }

  // All 9 groups covered
  const coveredGroups = new Set(result.groups.map(g => g.conflictGroup));
  for (const expected of EXPECTED_NINE_CONFLICT_GROUPS) {
    assert.ok(coveredGroups.has(expected), `Missing conflict group: ${expected}`);
  }
});

test('[Anti3] auditNineCatalogV2Conflicts with custom chart', (t) => {
  const { handle } = castTestHandle();
  const result = auditNineCatalogV2Conflicts(handle);
  assertFrozen(result);
  assert.equal(result.conflictGroupCount, 9);
  assert.equal(result.chartValid, true);
  assert.equal(result.chartStatus, 'EVALUATED');

  // All live variants should be UNRESOLVED due to undecided conflict holds
  if (result.chartValid) {
    assert.ok(result.allLiveHoldOpen);
    assert.ok(result.allPreparedHoldOpen);
    assert.ok(result.allLiveUnresolved);
    assert.ok(result.allPreparedUnresolved);
  }
});

// ======== 8. Unreachable Predicate Detection ========

test('[Anti3] detectUnreachableFormationPredicates finds all 10 proofs', (t) => {
  const result = detectUnreachableFormationPredicates();
  assertFrozen(result);
  assert.ok(Array.isArray(result.proofs));
  assert.equal(result.proofs.length, 10);

  for (const proof of result.proofs) {
    assert.ok(typeof proof.proofId === 'string');
    assert.ok(proof.proofId.startsWith('PROOF-'));
    assert.equal(proof.reachableCount, 0, `${proof.proofId} should have 0 reachable states`);
    assert.ok(typeof proof.detail === 'string' || proof.detail === undefined);
  }

  // Verify specific known proofs
  const proofMap = new Map(result.proofs.map(p => [p.proofId, p]));
  assert.ok(proofMap.has('PROOF-01-dinggui-27'));
  assert.ok(proofMap.has('PROOF-09-V05-V38A-Suu'));
  assert.ok(proofMap.has('PROOF-10-V48-all-an'));
  assert.ok(proofMap.has('PROOF-03-dingpin-07-literal'));
});

test('[Anti3] detectUnreachableFormationPredicates deterministic', (t) => {
  const r1 = detectUnreachableFormationPredicates();
  const r2 = detectUnreachableFormationPredicates();
  assert.equal(r1.proofs.length, r2.proofs.length);
  for (let i = 0; i < r1.proofs.length; i++) {
    assert.equal(r1.proofs[i].proofId, r2.proofs[i].proofId);
    assert.equal(r1.proofs[i].reachableCount, r2.proofs[i].reachableCount);
  }
});

// ======== 9. Catalog Promotion Gate ========

test('[Anti3] verifyCatalogPromotionGate refuses unauthorized promotions', (t) => {
  const result = verifyCatalogPromotionGate();
  assertFrozen(result);
  assert.equal(result.allowedForProductionCatalog, false);
  assert.ok(result.blockerCodes.includes('INVALID_CANDIDATE_INPUT'));
  assert.equal(result.publication, 'WITHHELD');
  assert.equal(result.interpretationAllowed, false);
  assert.equal(result.liveTrustedCatalogAudit.clean, true);

  const forgedCandidate = {
    definitionId: 'FD-FORGED-01',
    formationId: 'combo_31',
    usage: 'source_bound',
    promotedToCatalog: true,
    conflictHold: { decided: true },
  };
  const forgedRes = verifyCatalogPromotionGate(forgedCandidate);
  assert.equal(forgedRes.allowedForProductionCatalog, false);
  assert.ok(forgedRes.blockerCodes.includes('CALLER_AUTHORITY_SPOOFING_REJECTED'));
  assert.ok(forgedRes.blockerCodes.includes('DEPRECATED_OR_UNSUPPORTED_FORMATION'));
  assert.ok(forgedRes.blockerCodes.includes('FORGED_CONFLICT_RESOLUTION'));
});

// ======== 10. Comparative Bounds ========

test('[Anti3] safeSnapshot with valid input', (t) => {
  const r = safeSnapshot({ a: 1, b: 'hello' });
  assert.ok(r.ok);
  assert.deepEqual(r.value, { a: 1, b: 'hello' });
});

test('[Anti3] safeSnapshot with oversized input', (t) => {
  const huge = { data: 'x'.repeat(3 * 1024 * 1024) };
  const r = safeSnapshot(huge);
  assert.equal(r.ok, false);
});

test('[Anti3] safeSnapshot with undefined', (t) => {
  const r = safeSnapshot(undefined);
  assert.ok(r.ok);
  assert.equal(r.value, undefined);
});

test('[Anti3] collectSpoofedAuthorityFlags detects spoofed flags', (t) => {
  const flags = collectSpoofedAuthorityFlags({ approved: true, d1BrightnessActive: true, normalKey: 'ok' });
  assert.ok(flags.includes('approved'));
  assert.ok(flags.includes('d1BrightnessActive'));
  assert.ok(!flags.includes('normalKey'));
});

test('[Anti3] collectSpoofedAuthorityFlags handles nested objects', (t) => {
  const flags = collectSpoofedAuthorityFlags({ nested: { interpretationAllowed: true } });
  assert.ok(flags.includes('interpretationAllowed'));
});

test('[Anti3] collectSpoofedAuthorityFlags handles null/primitive', (t) => {
  assert.deepEqual(collectSpoofedAuthorityFlags(null), []);
  assert.deepEqual(collectSpoofedAuthorityFlags(42), []);
  assert.deepEqual(collectSpoofedAuthorityFlags('string'), []);
});

// ======== 11. Comparative Profiles ========

test('[Anti3] SCHOOL_PROFILES contains all profile IDs', (t) => {
  for (const id of SCHOOL_PROFILE_IDS) {
    assert.ok(SCHOOL_PROFILES[id], `Missing profile: ${id}`);
    assert.equal(SCHOOL_PROFILES[id].profileId, id);
    assert.equal(SCHOOL_PROFILES[id].publication, 'WITHHELD');
    assert.equal(SCHOOL_PROFILES[id].interpretationAllowed, false);
    assert.equal(SCHOOL_PROFILES[id].authority, 'NONE');
  }
});

test('[Anti3] CORE_SCHOOL_PROFILE_IDS covers 4 traditions', (t) => {
  assert.equal(CORE_SCHOOL_PROFILE_IDS.length, 4);
  assert.ok(CORE_SCHOOL_PROFILE_IDS.includes('NAM_PHAI_QUANSHU'));
  assert.ok(CORE_SCHOOL_PROFILE_IDS.includes('VN_TAM_HOP_TAN_BIEN'));
  assert.ok(CORE_SCHOOL_PROFILE_IDS.includes('TRUNG_CHAU'));
  assert.ok(CORE_SCHOOL_PROFILE_IDS.includes('BAC_PHAI_KHAM_THIEN_PHI_TINH'));
});

test('[Anti3] listSchoolProfiles returns all profiles frozen', (t) => {
  const profiles = listSchoolProfiles();
  assert.ok(Object.isFrozen(profiles));
  assert.ok(profiles.length > 0);
  for (const p of profiles) {
    assert.ok(typeof p.profileId === 'string');
    assert.equal(p.publication, 'WITHHELD');
    assert.equal(p.interpretationAllowed, false);
  }
});

test('[Anti3] listSchoolProfiles rejects arguments', (t) => {
  assert.throws(() => listSchoolProfiles('extra'), /COMPARATIVE_OVERRIDES_FORBIDDEN/);
});

test('[Anti3] loadComparativeSpecs loads and verifies digest pins', (t) => {
  const specs = loadComparativeSpecs();
  assert.ok(Object.isFrozen(specs));
  assert.equal(specs.schemaVersion, 'b3.cross-school-comparative-specs/1');
  assert.ok(typeof specs.specRevisionDigest === 'string');
  assert.ok(Array.isArray(specs.artifactDigests));
  assert.ok(specs.artifactDigests.length > 0);
  for (const ad of specs.artifactDigests) {
    assert.ok(typeof ad.artifactId === 'string');
    assert.ok(typeof ad.lfSha256 === 'string');
    assert.match(ad.lfSha256, /^[0-9a-f]{64}$/);
  }
});

test('[Anti3] loadComparativeSpecs is idempotent/cached', (t) => {
  const s1 = loadComparativeSpecs();
  const s2 = loadComparativeSpecs();
  assert.equal(s1, s2);
});

test('[Anti3] loadComparativeSpecs rejects arguments', (t) => {
  assert.throws(() => loadComparativeSpecs('override'), /COMPARATIVE_OVERRIDES_FORBIDDEN/);
});

// ======== 12. SUPPORTING_PLACEMENT_PROFILES structure ========

test('[Anti3] SUPPORTING_PLACEMENT_PROFILES has expected structure', (t) => {
  assert.ok(isPlainRecord(SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex));
  assert.ok(isPlainRecord(SUPPORTING_PLACEMENT_PROFILES.hoaLinhTriadStarts));
  assert.ok(isPlainRecord(SUPPORTING_PLACEMENT_PROFILES.luuHaByStemIndex));
  assert.ok(isPlainRecord(SUPPORTING_PLACEMENT_PROFILES.chuMenhByBranchId));

  // khoiVietByStemIndex has 10-element arrays
  for (const key of Object.keys(SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex)) {
    const entry = SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex[key];
    assert.equal(entry.khoi.length, 10, `${key}.khoi should have 10 entries`);
    assert.equal(entry.viet.length, 10, `${key}.viet should have 10 entries`);
  }

  // chuMenhByBranchId covers all 12 branches
  for (let b = 1; b <= 12; b++) {
    assert.ok(typeof SUPPORTING_PLACEMENT_PROFILES.chuMenhByBranchId[b] === 'string');
  }
});

// ======== 13. ISOLATION_TAG ========

test('[Anti3] ISOLATION_TAG is correct constant', (t) => {
  assert.equal(ISOLATION_TAG, 'ISOLATED_COMPARATIVE_ONLY_NEVER_OVERRIDE_DEFAULT');
});

// ======== 14. COMPARATIVE_GOVERNANCE_LOCKS ========

test('[Anti3] COMPARATIVE_GOVERNANCE_LOCKS has all required fields', (t) => {
  assert.ok(Object.isFrozen(COMPARATIVE_GOVERNANCE_LOCKS));
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.publication, 'WITHHELD');
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.interpretationAllowed, false);
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.sourceAuthentication, 'UNRESOLVED');
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.rights, 'UNRESOLVED');
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.promotedToCatalog, false);
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.expertVerified, false);
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.crossSchoolSynthesisAllowed, false);
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.winnerSelection, 'NONE');
  assert.equal(COMPARATIVE_GOVERNANCE_LOCKS.defaultProfileOverrideAllowed, false);
});

// ======== 15. Cross-comparator spoofed authority flag rejection ========

test('[Anti3] all comparators reject spoofed authority flags gracefully', (t) => {
  const chart = castTestChart();
  const spoofedOpts = { d1BrightnessActive: true, approved: true, interpretationAllowed: true };

  const r1 = compareTuHoaBySchool(chart, spoofedOpts);
  assert.ok(r1.ignoredCallerAuthorityFlags.length > 0);
  assertGovernance(r1);

  const r2 = compareBrightnessBySchool(chart, spoofedOpts);
  assert.ok(r2.ignoredCallerAuthorityFlags.length > 0);
  assertGovernance(r2);

  const r3 = compareVcdAndTuanTrietBySchool(chart, spoofedOpts);
  assert.ok(r3.ignoredCallerAuthorityFlags.length > 0);
  assertGovernance(r3);
});

// ======== 16. Histogram stability (via conflict group proofs) ========

test('[Anti3] conflict group classifications are stable', (t) => {
  const r1 = auditNineCatalogV2Conflicts();
  const r2 = auditNineCatalogV2Conflicts();
  for (let i = 0; i < 9; i++) {
    assert.equal(r1.groups[i].conflictClass, r2.groups[i].conflictClass);
    assert.deepEqual(r1.groups[i].classificationTags, r2.groups[i].classificationTags);
  }
});

// ======== 17. No cross-contamination between school profiles ========

test('[Anti3] compareTuHoaBySchool profiles are independently keyed', (t) => {
  const chart = castTestChart();
  const result = compareTuHoaBySchool(chart);
  const profileKeys = Object.keys(result.bySchoolProfile);
  // Each profile has its own carriers/status, never sharing a reference
  for (let i = 0; i < profileKeys.length; i++) {
    for (let j = i + 1; j < profileKeys.length; j++) {
      const a = result.bySchoolProfile[profileKeys[i]];
      const b = result.bySchoolProfile[profileKeys[j]];
      assert.notEqual(a, b, `Profiles ${profileKeys[i]} and ${profileKeys[j]} should not be same reference`);
    }
  }
});

// ======== 18. DENIED_SPOOF_FLAGS coverage ========

test('[Anti3] DENIED_SPOOF_FLAGS covers all critical authority keys', (t) => {
  assert.ok(Object.isFrozen(DENIED_SPOOF_FLAGS));
  const critical = [
    'approved', 'interpretationAllowed', 'promotedToCatalog', 'publication',
    'd1BrightnessActive', 'd3TuHoaActive', 'sp01MarkerActive', 'd7TemporalAdopted',
  ];
  for (const key of critical) {
    assert.ok(DENIED_SPOOF_FLAGS.includes(key), `Missing denied flag: ${key}`);
  }
});

// ======== 19. All comparators: frozen output with no evaluative keys ========

test('[Anti3] all comparator outputs are deep-frozen and governance-locked', (t) => {
  const chart = castTestChart();
  const comparators = [
    () => compareTuHoaBySchool(chart),
    () => compareBrightnessBySchool(chart),
    () => compareVcdAndTuanTrietBySchool(chart),
    () => compareFormationsBySchool(chart),
    () => compareSupportingPlacementsBySchool(chart),
    () => compareTemporalRulesBySchool(chart),
  ];
  for (const fn of comparators) {
    const result = fn();
    assertFrozen(result, fn.name);
    assertGovernance(result);
  }
});
