import test from 'node:test';
import assert from 'node:assert/strict';
import { evalSupGrpCohost, SUPGRP_DECISION_KEY } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';

const active = new Set([SUPGRP_DECISION_KEY]);

test('supGrp.js enforces active authority, allowed-pair validation, duplicate rejection, and palace validation', () => {
  const host = new Set(['thien_khoc', 'thien_hu', 'kinh_duong', 'da_la', 'thien_khoi', 'thien_viet']);

  // Missing or omitted authority fails closed (including direct helper calls)
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoc', 'thien_hu'], hostStars: host, target: 'menh', active: new Set() }),
    { result: 'UNRESOLVED', reason: `P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}` }
  );
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoc', 'thien_hu'], hostStars: host, target: 'menh' }),
    { result: 'UNRESOLVED', reason: `P2_DECISION_NOT_ACTIVE:${SUPGRP_DECISION_KEY}` }
  );

  // Invalid palace fails closed
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoc', 'thien_hu'], hostStars: host, target: 'invalid_palace', active }),
    { result: 'UNRESOLVED', reason: 'INVALID_TARGET_PALACE:invalid_palace' }
  );

  // Duplicate star rejected
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoc', 'thien_khoc'], hostStars: host, target: 'menh', active }),
    { result: 'UNRESOLVED', reason: 'DUPLICATE_GROUP_STAR' }
  );

  // Wrong arity / non-string rejected
  assert.equal(evalSupGrpCohost({ stars: ['thien_khoc'], hostStars: host, target: 'menh', active }).result, 'UNRESOLVED');
  assert.equal(evalSupGrpCohost({ stars: ['thien_khoc', 'thien_hu', 'ta_phu'], hostStars: host, target: 'menh', active }).result, 'UNRESOLVED');
  assert.equal(evalSupGrpCohost({ stars: ['thien_khoc', 123], hostStars: host, target: 'menh', active }).result, 'UNRESOLVED');

  // Barred never-cohost pairs rejected
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['kinh_duong', 'da_la'], hostStars: host, target: 'menh', active }),
    { result: 'UNRESOLVED', reason: 'BARRED_COHOST_PAIR' }
  );
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoi', 'thien_viet'], hostStars: host, target: 'menh', active }),
    { result: 'UNRESOLVED', reason: 'BARRED_COHOST_PAIR' }
  );

  // Unsupported pair rejected
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['loc_ton', 'thien_ma'], hostStars: host, target: 'menh', active }),
    { result: 'UNRESOLVED', reason: 'UNSUPPORTED_GROUP_PAIR' }
  );

  // MATCH vs NO_MATCH separation
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_hu', 'thien_khoc'], hostStars: host, target: 'menh', active }),
    { result: 'MATCH', reason: null }
  );
  assert.deepEqual(
    evalSupGrpCohost({ stars: ['thien_khoc', 'thien_hu'], hostStars: new Set(['thien_khoc']), target: 'menh', active }),
    { result: 'NO_MATCH', reason: 'COHOST_PAIR_INCOMPLETE' }
  );

  // supportingPendingEval cannot bypass SUPGRP authority even if requiredDecisions omits SUPGRP_DECISION_KEY
  const bypassUnit = {
    requiredDecisions: [],
    predicate: { op: 'and', items: [{ op: 'supgrp_cohost', target: 'menh', stars: ['thien_khoc', 'thien_hu'] }] },
  };
  const fakeChart = { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'thien_khoc' }, { starId: 'thien_hu' }] }] };
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: bypassUnit, chart: fakeChart, active: new Set() }).status, 'UNRESOLVED');
});

test('REG-S9-10: supgrp_cohost refuses mismatch between unit.starId/hostStarId and leaf.stars', () => {
  const chart = { palaces: [{ functionId: 'dien_trach', branchId: 4, stars: [{ starId: 'thien_khoc' }, { starId: 'thien_hu' }] }] };
  const res = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_grp_mismatch',
      starId: 'loc_ton',
      requiredDecisions: [SUPGRP_DECISION_KEY],
      predicate: { op: 'and', items: [{ op: 'supgrp_cohost', target: 'dien_trach', stars: ['thien_khoc', 'thien_hu'] }] },
    },
    chart,
    active,
  });
  assert.equal(res.status, 'UNRESOLVED');
  assert.ok(res.reasons.includes('HOST_NOT_IN_GROUP_PAIR'));
});
