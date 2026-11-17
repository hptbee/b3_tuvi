import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';

const active = new Set([DK.SUP_EX1, DK.SUP_ZONE]);
const ADVERSE_STARS = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];

const locTonFav = {
  unitId: 'P2:loc_ton:dien_trach:2',
  requiredDecisions: [DK.SUP_EX1, DK.SUP_ZONE],
  predicate: {
    op: 'and',
    items: [
      { op: 'star_present', target: 'dien_trach', starId: 'loc_ton' },
      { op: 'supctx_zone_tail', target: 'dien_trach', hostStarId: 'loc_ton', verb: 'gia', tailStars: ADVERSE_STARS },
    ],
  },
};

const locTonAdv = {
  unitId: 'P2:loc_ton:dien_trach:3',
  requiredDecisions: [DK.SUP_EX1, DK.SUP_ZONE],
  predicate: {
    op: 'and',
    items: [
      { op: 'star_present', target: 'dien_trach', starId: 'loc_ton' },
      { op: 'supctx_zone_tail', target: 'dien_trach', hostStarId: 'loc_ton', verb: 'gia', tailStars: ADVERSE_STARS, mode: 'adverse_only' },
    ],
  },
};

function makeChart({ host = [], opp = [], tri1 = [], tri2 = [] }) {
  return {
    palaces: [
      { functionId: 'dien_trach', branchId: 1, stars: host.map(starId => ({ starId })) },
      { functionId: 'tu_tuc', branchId: 7, stars: opp.map(starId => ({ starId })) },
      { functionId: 'huynh_de', branchId: 5, stars: tri1.map(starId => ({ starId })) },
      { functionId: 'no_boc', branchId: 9, stars: tri2.map(starId => ({ starId })) },
    ],
  };
}

test('P2:loc_ton:dien_trach:2 (favorable) and :3 (adverse) are mutually exclusive and faithful across all 6 conditions', () => {
  // 1. Loc Ton present, no adverse stars -> :2 MATCH, :3 NO_MATCH
  const clean = makeChart({ host: ['loc_ton'] });
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: clean, active }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: clean, active }).status, 'NO_MATCH');

  // 2. Loc Ton present with each adverse star individually -> :2 EXCLUDED, :3 MATCH
  for (const adv of ADVERSE_STARS) {
    const ch = makeChart({ host: ['loc_ton', adv] });
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: ch, active }).status, 'EXCLUDED', `fav must exclude ${adv}`);
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: ch, active }).status, 'MATCH', `adv must match ${adv}`);
  }

  // 3. Loc Ton present with multiple adverse stars -> :2 EXCLUDED, :3 MATCH
  const multi = makeChart({ host: ['loc_ton', 'kinh_duong', 'dia_kiep'] });
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: multi, active }).status, 'EXCLUDED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: multi, active }).status, 'MATCH');

  // 4a. Adverse star only in opposite palace -> both UNRESOLVED (S2 OPPOSITE_ONLY)
  const oppOnly = makeChart({ host: ['loc_ton'], opp: ['hoa_tinh'] });
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: oppOnly, active }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: oppOnly, active }).status, 'UNRESOLVED');

  // 4b. Adverse star only in trine palace -> :2 MATCH (SAN_FANG_DISCLOSED), :3 NO_MATCH
  const triOnly = makeChart({ host: ['loc_ton'], tri1: ['linh_tinh'] });
  const triFav = evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: triOnly, active });
  assert.equal(triFav.status, 'MATCH');
  assert.equal(triFav.leaves[1].reason, 'SAN_FANG_DISCLOSED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: triOnly, active }).status, 'NO_MATCH');

  // 5. Loc Ton absent -> both NO_MATCH
  const absent = makeChart({ host: ['kinh_duong'] });
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: absent, active }).status, 'NO_MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: absent, active }).status, 'NO_MATCH');

  // 6. Inactive authority -> both UNRESOLVED
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonFav, chart: clean, active: new Set() }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonAdv, chart: multi, active: new Set() }).status, 'UNRESOLVED');
});
