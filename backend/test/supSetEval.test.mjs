import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SUPSET_CONTRACT,
  SUPSET_DECISION_KEYS,
  SUPSET_JI_B_PRIME,
  SUPSET_SISHA,
  SUPSET_JI_WIDER_ARM_UNRESOLVED,
  SUPSET_SHA_WIDER_ARM_UNRESOLVED,
  checkSupSetGate,
  evalSupSetMatch,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const { SUP_JI, SUP_SISHA, SUP_SHA } = SUPSET_DECISION_KEYS;
const ALL_SUPSET_ACTIVE = new Set([SUP_JI, SUP_SISHA, SUP_SHA, DK.SUP_ZONE]);

function makeChart({ target = 'dien_trach', host = [], opp = [], tri1 = [], tri2 = [] }) {
  const others = ['tu_tuc', 'huynh_de', 'no_boc', 'quan_loc'].filter((p) => p !== target);
  return {
    palaces: [
      { functionId: target, branchId: 1, stars: host.map((starId) => ({ starId })) },
      { functionId: others[0], branchId: 7, stars: opp.map((starId) => ({ starId })) },
      { functionId: others[1], branchId: 5, stars: tri1.map((starId) => ({ starId })) },
      { functionId: others[2], branchId: 9, stars: tri2.map((starId) => ({ starId })) },
    ],
  };
}

test('MDC-SUPSET/1 constants, INERT posture under AUTHORITY_V2, and gate prerequisite closures', () => {
  assert.equal(SUPSET_CONTRACT, 'MDC-SUPSET/1');
  assert.deepEqual(SUPSET_DECISION_KEYS, {
    SUP_JI: 'MDC-SUPSET/1#SUP-JI',
    SUP_SISHA: 'MDC-SUPSET/1#SUP-SISHA',
    SUP_SHA: 'MDC-SUPSET/1#SUP-SHA',
  });
  assert.deepEqual(SUPSET_JI_B_PRIME, ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'thien_ma']);
  assert.deepEqual(SUPSET_SISHA, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
  assert.deepEqual(SUPSET_JI_WIDER_ARM_UNRESOLVED, ['loc_ton', 'tu_vi', 'thien_phu', 'thai_duong', 'thai_am']);
  assert.deepEqual(SUPSET_SHA_WIDER_ARM_UNRESOLVED, ['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const key of Object.values(SUPSET_DECISION_KEYS)) {
    assert.equal(liveActive.has(key), true, `${key} active in AUTHORITY_V2 under OD-SUP-TIER1-01`);
  }

  // Missing keys and missing prerequisites fail closed
  assert.equal(checkSupSetGate([SUP_JI], new Set()).ok, false);
  assert.deepEqual(checkSupSetGate([SUP_JI], new Set([SUP_JI])), {
    ok: false,
    reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`],
  });
  assert.deepEqual(checkSupSetGate([SUP_SISHA], new Set([SUP_SISHA])), {
    ok: false,
    reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`],
  });
  assert.deepEqual(checkSupSetGate([SUP_SHA], new Set([SUP_SHA, DK.SUP_ZONE])), {
    ok: false,
    reasons: [`P2_DECISION_NOT_ACTIVE:${SUP_SISHA}`],
  });
  assert.deepEqual(checkSupSetGate([SUP_SHA], new Set([SUP_SHA, SUP_SISHA])), {
    ok: false,
    reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`],
  });
  assert.equal(checkSupSetGate([SUP_JI], new Set([SUP_JI, DK.SUP_ZONE])).ok, true);
  assert.equal(checkSupSetGate([SUP_SISHA], new Set([SUP_SISHA, DK.SUP_ZONE])).ok, true);
  assert.equal(checkSupSetGate([SUP_SHA], new Set([SUP_SHA, SUP_SISHA, DK.SUP_ZONE])).ok, true);
  assert.equal(checkSupSetGate(['MDC-SUPSET/1#SUP-BOGUS'], new Set(['MDC-SUPSET/1#SUP-BOGUS'])).ok, false);
});

test('evalSupSetMatch fails closed on missing authority or invalid inputs', () => {
  const host = new Set(['ta_phu', 'kinh_duong']);
  assert.equal(evalSupSetMatch({ kind: 'ji', hostStarId: 'loc_ton', hostStars: host, active: new Set() }).result, 'UNRESOLVED');
  assert.equal(evalSupSetMatch({ kind: 'ji', hostStarId: 'loc_ton', hostStars: host, active: new Set([SUP_JI]) }).reason, `P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`);
  assert.equal(evalSupSetMatch({ kind: 'sisha', hostStarId: 'loc_ton', hostStars: host, active: new Set([SUP_SISHA]) }).reason, `P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`);
  assert.equal(evalSupSetMatch({ kind: 'sha', hostStarId: 'loc_ton', hostStars: host, active: new Set([SUP_SHA, DK.SUP_ZONE]) }).reason, `P2_DECISION_NOT_ACTIVE:${SUP_SISHA}`);
  assert.equal(evalSupSetMatch({ kind: 'sha', hostStarId: 'loc_ton', hostStars: host, active: new Set([SUP_SHA, SUP_SISHA]) }).reason, `P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`);

  assert.equal(evalSupSetMatch({ kind: 'invalid', hostStarId: 'loc_ton', hostStars: host, active: ALL_SUPSET_ACTIVE }).result, 'UNRESOLVED');
  assert.equal(evalSupSetMatch({ kind: 'ji', target: 'bad_palace', hostStarId: 'loc_ton', hostStars: host, active: ALL_SUPSET_ACTIVE }).result, 'UNRESOLVED');
  assert.equal(evalSupSetMatch({ kind: 'ji', hostStarId: '', hostStars: host, active: ALL_SUPSET_ACTIVE }).result, 'UNRESOLVED');
  assert.equal(evalSupSetMatch({ kind: 'ji', hostStarId: 'loc_ton', hostStars: ['ta_phu'], active: ALL_SUPSET_ACTIVE }).result, 'UNRESOLVED');
  assert.equal(evalSupSetMatch({ kind: 'ji', verb: 'huu', hostStarId: 'loc_ton', hostStars: host, active: ALL_SUPSET_ACTIVE }).result, 'UNRESOLVED');
});

test('Mandatory host and co-host self-exclusion prevents self-matching for all SUP-JI and SUP-SISHA members', () => {
  for (const star of SUPSET_JI_B_PRIME) {
    const res = evalSupSetMatch({
      kind: 'ji',
      verb: 'gia',
      hostStarId: star,
      hostStars: new Set([star]),
      tamPhuongStars: new Set([star]),
      target: 'dien_trach',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.deepEqual(
      { result: res.result, reason: res.reason, matchedStars: res.matchedStars },
      { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] },
      `${star} must never self-match SUP-JI`,
    );

    const withOther = evalSupSetMatch({
      kind: 'ji',
      verb: 'gia',
      hostStarId: star,
      hostStars: new Set([star, star === 'ta_phu' ? 'huu_bat' : 'ta_phu']),
      target: 'dien_trach',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(withOther.result, 'MATCH');
    assert.deepEqual(withOther.matchedStars, [star === 'ta_phu' ? 'huu_bat' : 'ta_phu']);
  }

  // Co-host exclusion: declared co-host inside JI-B' also cannot satisfy SUP-JI
  const cohostEx = evalSupSetMatch({
    kind: 'ji',
    verb: 'hoi',
    hostStarId: 'van_khuc',
    cohostStarIds: ['thai_am', 'ta_phu'],
    hostStars: new Set(['van_khuc', 'thai_am', 'ta_phu']),
    tamPhuongStars: new Set(['van_khuc', 'thai_am', 'ta_phu']),
    target: 'phu_the',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(cohostEx.result, 'NO_MATCH');
  assert.equal(cohostEx.reason, 'SELF_EXCLUDED');

  // Self-exclusion for wider-arm stars: host loc_ton or co-host thai_am does not trigger JI_WIDER_ARM_UNRESOLVED
  const widerSelf = evalSupSetMatch({
    kind: 'ji',
    verb: 'gia',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton']),
    tamPhuongStars: new Set(['loc_ton']),
    target: 'quan_loc',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(widerSelf.result, 'NO_MATCH');
  assert.equal(widerSelf.reason, null);
  assert.equal(widerSelf.disclosedWiderArm, undefined);

  const widerCohost = evalSupSetMatch({
    kind: 'ji',
    verb: 'gia',
    hostStarId: 'van_khuc',
    cohostStarIds: ['thai_am'],
    hostStars: new Set(['van_khuc', 'thai_am']),
    tamPhuongStars: new Set(['van_khuc', 'thai_am']),
    target: 'menh',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(widerCohost.result, 'NO_MATCH');
  assert.equal(widerCohost.disclosedWiderArm, undefined);

  const shaWiderSelf = evalSupSetMatch({
    kind: 'sha',
    hostStarId: 'dia_khong',
    hostStars: new Set(['dia_khong']),
    tamPhuongStars: new Set(['dia_khong']),
    target: 'menh',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(shaWiderSelf.result, 'NO_MATCH');
  assert.equal(shaWiderSelf.reason, null);

  // Self-exclusion for every SISHA member under both 'sisha' and 'sha'
  for (const star of SUPSET_SISHA) {
    for (const kind of ['sisha', 'sha']) {
      const selfOnly = evalSupSetMatch({
        kind,
        hostStarId: star,
        hostStars: new Set([star]),
        tamPhuongStars: new Set([star]),
        target: 'menh',
        active: ALL_SUPSET_ACTIVE,
      });
      assert.deepEqual(selfOnly, { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] }, `${star} must not self-match ${kind}`);

      const partner = star === 'hoa_tinh' ? 'linh_tinh' : 'hoa_tinh';
      const cohostSelf = evalSupSetMatch({
        kind,
        hostStarId: star,
        cohostStarIds: [partner],
        hostStars: new Set([star, partner]),
        tamPhuongStars: new Set([star, partner]),
        target: 'menh',
        active: ALL_SUPSET_ACTIVE,
      });
      assert.deepEqual(cohostSelf, { result: 'NO_MATCH', reason: 'SELF_EXCLUDED', matchedStars: [] });
    }
  }
});

test('SUP-JI handles hoi vs gia/kien zone semantics and JI_WIDER_ARM_UNRESOLVED disclosure', () => {
  // hoi: host -> MATCH; tamPhuong only -> UNRESOLVED (HOI_OUTSIDE_HOST); wider-arm in host -> UNRESOLVED (JI_WIDER_ARM_UNRESOLVED); clean -> NO_MATCH
  const hoiHost = evalSupSetMatch({
    kind: 'ji',
    verb: 'hoi',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton', 'thien_khoi']),
    tamPhuongStars: new Set(['loc_ton', 'thien_khoi']),
    target: 'dien_trach',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(hoiHost.result, 'MATCH');
  assert.deepEqual(hoiHost.matchedStars, ['thien_khoi']);

  const hoiOutside = evalSupSetMatch({
    kind: 'ji',
    verb: 'hoi',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton']),
    tamPhuongStars: new Set(['loc_ton', 'van_xuong']),
    target: 'dien_trach',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(hoiOutside.result, 'UNRESOLVED');
  assert.equal(hoiOutside.reason, 'HOI_OUTSIDE_HOST');

  const hoiWiderArm = evalSupSetMatch({
    kind: 'ji',
    verb: 'hoi',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton', 'tu_vi']),
    tamPhuongStars: new Set(['loc_ton', 'tu_vi']),
    target: 'dien_trach',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(hoiWiderArm.result, 'UNRESOLVED');
  assert.equal(hoiWiderArm.reason, 'JI_WIDER_ARM_UNRESOLVED');
  assert.deepEqual(hoiWiderArm.disclosedWiderArm, ['tu_vi']);

  const hoiClean = evalSupSetMatch({
    kind: 'ji',
    verb: 'hoi',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton']),
    tamPhuongStars: new Set(['loc_ton']),
    target: 'dien_trach',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(hoiClean.result, 'NO_MATCH');
  assert.equal(hoiClean.reason, null);

  // gia / kien: host -> MATCH; wider-arm in host -> UNRESOLVED (JI_WIDER_ARM_UNRESOLVED); opposite only -> UNRESOLVED; trine only -> NO_MATCH (SAN_FANG_DISCLOSED); clean -> NO_MATCH
  for (const verb of ['gia', 'kien']) {
    const widerInHost = evalSupSetMatch({
      kind: 'ji',
      verb,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton', 'thai_duong']),
      tamPhuongStars: new Set(['loc_ton', 'thai_duong']),
      target: 'quan_loc',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(widerInHost.result, 'UNRESOLVED');
    assert.equal(widerInHost.reason, 'JI_WIDER_ARM_UNRESOLVED');
    assert.deepEqual(widerInHost.disclosedWiderArm, ['thai_duong']);

    const oppOnly = evalSupSetMatch({
      kind: 'ji',
      verb,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton']),
      oppositeStars: new Set(['thien_viet']),
      tamPhuongStars: new Set(['loc_ton', 'thien_viet']),
      target: 'quan_loc',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(oppOnly.result, 'UNRESOLVED');
    assert.equal(oppOnly.reason, 'OPPOSITE_ONLY');

    const trineOnly = evalSupSetMatch({
      kind: 'ji',
      verb,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['loc_ton', 'thien_ma']),
      target: 'quan_loc',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(trineOnly.result, 'NO_MATCH');
    assert.equal(trineOnly.reason, 'SAN_FANG_DISCLOSED');

    const cleanAbsent = evalSupSetMatch({
      kind: 'ji',
      verb,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['loc_ton']),
      target: 'quan_loc',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(cleanAbsent.result, 'NO_MATCH');
    assert.equal(cleanAbsent.reason, null);
  }
});

test('SUP-SISHA returns NO_MATCH for non-SISHA malefics while SUP-SHA returns SHA_WIDER_ARM_UNRESOLVED for that_sat/dia_khong/dia_kiep/kiep_sat in host', () => {
  for (const kind of ['sisha', 'sha']) {
    const hostHit = evalSupSetMatch({
      kind,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton', 'da_la']),
      tamPhuongStars: new Set(['loc_ton', 'da_la']),
      target: 'huynh_de',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(hostHit.result, 'MATCH');
    assert.deepEqual(hostHit.matchedStars, ['da_la']);

    const oppUnresolved = evalSupSetMatch({
      kind,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton']),
      oppositeStars: new Set(['kinh_duong']),
      tamPhuongStars: new Set(['loc_ton', 'kinh_duong']),
      target: 'huynh_de',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(oppUnresolved.result, 'UNRESOLVED');
    assert.equal(oppUnresolved.reason, 'OUTSIDE_HOST_PALACE_UNRESOLVED');

    const trineUnresolved = evalSupSetMatch({
      kind,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['loc_ton', 'hoa_tinh']),
      target: 'huynh_de',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(trineUnresolved.result, 'UNRESOLVED');
    assert.equal(trineUnresolved.reason, 'OUTSIDE_HOST_PALACE_UNRESOLVED');

    const hoaKyClean = evalSupSetMatch({
      kind,
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton', 'hoa_ky']),
      oppositeStars: new Set(['hoa_ky']),
      tamPhuongStars: new Set(['loc_ton', 'hoa_ky']),
      target: 'huynh_de',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(hoaKyClean.result, 'NO_MATCH');
    assert.equal(hoaKyClean.reason, null);
  }

  // SUP-SISHA explicitly excludes that_sat, dia_khong, dia_kiep, kiep_sat -> NO_MATCH
  const sishaNonMembers = evalSupSetMatch({
    kind: 'sisha',
    hostStarId: 'loc_ton',
    hostStars: new Set(['loc_ton', 'that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']),
    oppositeStars: new Set(['dia_khong']),
    tamPhuongStars: new Set(['loc_ton', 'that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']),
    target: 'huynh_de',
    active: ALL_SUPSET_ACTIVE,
  });
  assert.equal(sishaNonMembers.result, 'NO_MATCH');
  assert.equal(sishaNonMembers.reason, null);

  // SUP-SHA evaluates UNRESOLVED (SHA_WIDER_ARM_UNRESOLVED) for those 4 stars in host when no SISHA hits host
  for (const widerStar of SUPSET_SHA_WIDER_ARM_UNRESOLVED) {
    const shaWider = evalSupSetMatch({
      kind: 'sha',
      hostStarId: 'loc_ton',
      hostStars: new Set(['loc_ton', widerStar]),
      tamPhuongStars: new Set(['loc_ton', widerStar]),
      target: 'huynh_de',
      active: ALL_SUPSET_ACTIVE,
    });
    assert.equal(shaWider.result, 'UNRESOLVED', `SUP-SHA must treat ${widerStar} in host as UNRESOLVED`);
    assert.equal(shaWider.reason, 'SHA_WIDER_ARM_UNRESOLVED');
    assert.deepEqual(shaWider.disclosedWiderArm, [widerStar]);
  }
});

test('supportingPendingEval wires MDC-SUPSET/1 fail-closed gating, bypass prevention, leaf modes, and unresolved leaves', () => {
  const locTonDienTrachJiUnit = {
    unitId: 'P2:loc_ton:dien_trach:4',
    requiredDecisions: [SUP_JI, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'dien_trach', starId: 'loc_ton' },
        { op: 'supset_ji', target: 'dien_trach', hostStarId: 'loc_ton', verb: 'hoi', mode: 'condition' },
      ],
    },
  };

  // Fails closed under empty active or missing prerequisite
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton', 'ta_phu'] }), active: new Set() }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton', 'ta_phu'] }), active: new Set([SUP_JI]) }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton', 'ta_phu'] }), active: new Set([DK.SUP_ZONE]) }).status, 'UNRESOLVED');

  // Condition mode: MATCH in host, UNRESOLVED in tamPhuong for hoi, NO_MATCH when absent
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton', 'ta_phu'] }), active: ALL_SUPSET_ACTIVE }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton'], tri1: ['ta_phu'] }), active: ALL_SUPSET_ACTIVE }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton'] }), active: ALL_SUPSET_ACTIVE }).status, 'NO_MATCH');

  // Real cast chart evaluation for loc_ton:dien_trach
  const castChart = normalizedChartCastOf({ name: 'c', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' }).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: castChart, active: new Set() }).status, 'UNRESOLVED');

  // Bypass attempt (omitting requiredDecisions) still fails closed on supset_ji, supset_sisha, supset_sha
  for (const [op, missingActive] of [
    ['supset_ji', new Set([SUP_JI])],
    ['supset_sisha', new Set([DK.SUP_ZONE])],
    ['supset_sha', new Set([SUP_SHA, DK.SUP_ZONE])],
  ]) {
    const bypassUnit = {
      requiredDecisions: [],
      predicate: {
        op: 'and',
        items: [{ op, target: 'menh', hostStarId: 'loc_ton', verb: 'gia', mode: 'condition' }],
      },
    };
    assert.equal(
      evaluateSupportingPendingUnit({ p2Unit: bypassUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'ta_phu', 'kinh_duong'] }), active: new Set() }).status,
      'UNRESOLVED',
      `${op} bypass with empty active must fail closed`,
    );
    assert.equal(
      evaluateSupportingPendingUnit({ p2Unit: bypassUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'ta_phu', 'kinh_duong'] }), active: missingActive }).status,
      'UNRESOLVED',
      `${op} bypass missing prerequisite must fail closed`,
    );
  }

  // Prerequisite missing in requiredDecisions itself still fails closed
  const partialReqShaUnit = {
    requiredDecisions: [SUP_SHA],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'menh', starId: 'loc_ton' },
        { op: 'supset_sha', target: 'menh', hostStarId: 'loc_ton', mode: 'adverse_only' },
      ],
    },
  };
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: partialReqShaUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'kinh_duong'] }), active: new Set([SUP_SHA, DK.SUP_ZONE]) }).status,
    'UNRESOLVED',
  );
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: partialReqShaUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'kinh_duong'] }), active: ALL_SUPSET_ACTIVE }).status,
    'MATCH',
  );
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: partialReqShaUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'dia_khong', 'dia_kiep'] }), active: ALL_SUPSET_ACTIVE }).status,
    'UNRESOLVED',
  );
  const shaPendingWider = evaluateSupportingPendingUnit({ p2Unit: partialReqShaUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'dia_khong', 'dia_kiep'] }), active: ALL_SUPSET_ACTIVE });
  assert.deepEqual(shaPendingWider.reasons, ['SHA_WIDER_ARM_UNRESOLVED']);
  assert.deepEqual(shaPendingWider.disclosedWiderArm, ['dia_khong', 'dia_kiep']);
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: partialReqShaUnit, chart: makeChart({ target: 'menh', host: ['loc_ton', 'hoa_ky'] }), active: ALL_SUPSET_ACTIVE }).status,
    'NO_MATCH',
  );

  // Condition mode propagates wider-arm UNRESOLVED and preserves disclosedWiderArm on UNRESOLVED & NO_MATCH
  const jiCondWider = evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton', 'tu_vi'] }), active: ALL_SUPSET_ACTIVE });
  assert.equal(jiCondWider.status, 'UNRESOLVED');
  assert.deepEqual(jiCondWider.reasons, ['JI_WIDER_ARM_UNRESOLVED']);
  assert.deepEqual(jiCondWider.disclosedWiderArm, ['tu_vi']);
  const jiCondTrineWider = evaluateSupportingPendingUnit({ p2Unit: locTonDienTrachJiUnit, chart: makeChart({ host: ['loc_ton'], tri1: ['thai_am'] }), active: ALL_SUPSET_ACTIVE });
  assert.equal(jiCondTrineWider.status, 'NO_MATCH');
  assert.deepEqual(jiCondTrineWider.disclosedWiderArm, ['thai_am']);

  // mode: 'softening' separates softening tails from SUP-EX1 while returning EXCLUDED on host JI-B' hit
  const softeningUnit = {
    requiredDecisions: [SUP_JI, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'tat_ach', starId: 'kinh_duong' },
        { op: 'supset_ji', target: 'tat_ach', hostStarId: 'kinh_duong', verb: 'gia', mode: 'softening' },
      ],
    },
  };
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: softeningUnit, chart: makeChart({ target: 'tat_ach', host: ['kinh_duong'] }), active: ALL_SUPSET_ACTIVE }).status, 'MATCH');
  const softened = evaluateSupportingPendingUnit({ p2Unit: softeningUnit, chart: makeChart({ target: 'tat_ach', host: ['kinh_duong', 'van_xuong'] }), active: ALL_SUPSET_ACTIVE });
  assert.equal(softened.status, 'EXCLUDED');
  assert.deepEqual(softened.reasons, ['SUPSET_SOFTENING_TAIL_IN_HOST']);
  const softeningWider = evaluateSupportingPendingUnit({ p2Unit: softeningUnit, chart: makeChart({ target: 'tat_ach', host: ['kinh_duong', 'tu_vi'] }), active: ALL_SUPSET_ACTIVE });
  assert.equal(softeningWider.status, 'UNRESOLVED');
  assert.deepEqual(softeningWider.reasons, ['JI_WIDER_ARM_UNRESOLVED']);
  assert.deepEqual(softeningWider.disclosedWiderArm, ['tu_vi']);

  // Default / mode: 'exclusion' matches supctx_zone_tail semantics (excluded when set hits host, MATCH when absent)
  const defaultExclusionUnit = {
    requiredDecisions: [SUP_SISHA, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'menh', starId: 'van_xuong' },
        { op: 'supset_sisha', target: 'menh', hostStarId: 'van_xuong' },
      ],
    },
  };
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: defaultExclusionUnit, chart: makeChart({ target: 'menh', host: ['van_xuong', 'linh_tinh'] }), active: ALL_SUPSET_ACTIVE }).status, 'EXCLUDED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: defaultExclusionUnit, chart: makeChart({ target: 'menh', host: ['van_xuong', 'dia_kiep'] }), active: ALL_SUPSET_ACTIVE }).status, 'MATCH');

  const explicitExclusionJiUnit = {
    requiredDecisions: [SUP_JI, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'dien_trach', starId: 'van_xuong' },
        { op: 'supset_ji', target: 'dien_trach', hostStarId: 'van_xuong', verb: 'gia', mode: 'exclusion' },
      ],
    },
  };
  // Only van_xuong present -> self-excluded, so exclusion does not fire -> base MATCHES
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: explicitExclusionJiUnit, chart: makeChart({ target: 'dien_trach', host: ['van_xuong'] }), active: ALL_SUPSET_ACTIVE }).status, 'MATCH');
  // Non-self ta_phu present -> exclusion fires -> EXCLUDED
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: explicitExclusionJiUnit, chart: makeChart({ target: 'dien_trach', host: ['van_xuong', 'ta_phu'] }), active: ALL_SUPSET_ACTIVE }).status, 'EXCLUDED');

  // Unresolved leaf in a multi-limb unit (e.g. loc_ton:huynh_de with unresolved XiangSheng off Yin)
  const multiLimbUnit = {
    requiredDecisions: [SUP_SHA, SUP_SISHA, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'huynh_de', starId: 'loc_ton' },
        { op: 'supset_sha', target: 'huynh_de', hostStarId: 'loc_ton', mode: 'exclusion' },
        { op: 'unresolved', key: 'XIANGSHENG_OFF_YIN', reason: 'XIANGSHENG_BRANCH_OPEN' },
      ],
    },
  };
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: multiLimbUnit, chart: makeChart({ target: 'huynh_de', host: [] }), active: ALL_SUPSET_ACTIVE }).status, 'NO_MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: multiLimbUnit, chart: makeChart({ target: 'huynh_de', host: ['loc_ton', 'kinh_duong'] }), active: ALL_SUPSET_ACTIVE }).status, 'EXCLUDED');
  const unresolvedLimb = evaluateSupportingPendingUnit({ p2Unit: multiLimbUnit, chart: makeChart({ target: 'huynh_de', host: ['loc_ton'] }), active: ALL_SUPSET_ACTIVE });
  assert.equal(unresolvedLimb.status, 'UNRESOLVED');
  assert.deepEqual(unresolvedLimb.reasons, ['XIANGSHENG_BRANCH_OPEN']);

  // Unknown MDC-SUPSET/1#* key still rejected fail-closed
  const unknownKeyUnit = {
    requiredDecisions: ['MDC-SUPSET/1#SUP-BOGUS'],
    predicate: { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: 'loc_ton' }] },
  };
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: unknownKeyUnit, chart: makeChart({ target: 'menh', host: ['loc_ton'] }), active: new Set(['MDC-SUPSET/1#SUP-BOGUS']) }).status,
    'UNRESOLVED',
  );

  // mode: 'positive' and multi-gated SUPBR + SUPSET + SUPCTX evaluation
  const multiGatedUnit = {
    unitId: 'P2:kinh_duong:phu_mau:1',
    requiredDecisions: [DK.SUP_BR, SUP_JI, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'phu_mau', starId: 'kinh_duong' },
        { op: 'brightness', target: 'phu_mau', star: 'kinh_duong', grades: ['陷地'] },
        { op: 'supset_ji', target: 'phu_mau', hostStarId: 'kinh_duong', verb: 'gia', mode: 'positive' },
      ],
    },
  };
  // branchId 1 (Tý) is 陷地 for kinh_duong
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: multiGatedUnit, chart: makeChart({ target: 'phu_mau', host: ['kinh_duong', 'ta_phu'] }), active: ALL_SUPSET_ACTIVE }).status,
    'UNRESOLVED',
  );
  const fullMultiActive = new Set([DK.SUP_BR, SUP_JI, DK.SUP_ZONE]);
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: multiGatedUnit, chart: makeChart({ target: 'phu_mau', host: ['kinh_duong', 'ta_phu'] }), active: fullMultiActive }).status,
    'MATCH',
  );
  assert.equal(
    evaluateSupportingPendingUnit({ p2Unit: multiGatedUnit, chart: makeChart({ target: 'phu_mau', host: ['kinh_duong'] }), active: fullMultiActive }).status,
    'NO_MATCH',
  );
});

test('REG-S9-08: SUP-SISHA and SUP-SHA reject unsupported verbs and enforce host-only SHA wider-arm policy', () => {
  const active = new Set([DK.SUP_ZONE, SUP_SISHA, SUP_SHA]);
  for (const kind of ['sisha', 'sha']) {
    for (const verb of ['huu', 'dong', 'tau', 'bogus', null]) {
      const r = evalSupSetMatch({
        kind, verb, hostStarId: 'van_xuong',
        hostStars: new Set(['kinh_duong', 'hoa_tinh']),
        oppositeStars: new Set(), tamPhuongStars: new Set(), active,
      });
      assert.equal(r.result, 'UNRESOLVED');
      assert.ok(r.reason.startsWith('UNSUPPORTED_SUPSET_VERB:'));
    }
  }
  const shaTrine = evalSupSetMatch({
    kind: 'sha', verb: 'hoi', hostStarId: 'van_khuc',
    hostStars: new Set(), oppositeStars: new Set(['that_sat']), tamPhuongStars: new Set(['that_sat']), active,
  });
  assert.equal(shaTrine.result, 'NO_MATCH');

  const shaHostWider = evalSupSetMatch({
    kind: 'sha', verb: 'hoi', hostStarId: 'van_khuc',
    hostStars: new Set(['that_sat']), oppositeStars: new Set(), tamPhuongStars: new Set(['that_sat']), active,
  });
  assert.equal(shaHostWider.result, 'UNRESOLVED');
  assert.equal(shaHostWider.reason, 'SHA_WIDER_ARM_UNRESOLVED');
  assert.deepEqual(shaHostWider.disclosedWiderArm, ['that_sat']);

  // Top-level disclosedWiderArm is also preserved when supset_sha excludes with a wider-arm co-star in host
  const exclWithWider = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_sha_excl_wider',
      requiredDecisions: [SUP_SHA, SUP_SISHA, DK.SUP_ZONE],
      predicate: { op: 'and', items: [{ op: 'supset_sha', target: 'quan_loc', mode: 'exclusion', hostStarId: 'van_xuong' }] },
    },
    chart: makeChart({ target: 'quan_loc', host: ['van_xuong', 'kinh_duong', 'that_sat'] }),
    active,
  });
  assert.equal(exclWithWider.status, 'EXCLUDED');
  assert.deepEqual(exclWithWider.disclosedWiderArm, ['that_sat']);
});

test('REG-S9-09: or combinator fails closed on empty items and does not escalate NO_MATCH + unrelated EXCLUDED to EXCLUDED', () => {
  const active = new Set([DK.SUP_ZONE, SUP_JI]);
  const chart = {
    palaces: [
      { functionId: 'menh', branchId: 1, stars: [] },
      { functionId: 'tai_bach', branchId: 9, stars: [{ starId: 'loc_ton' }, { starId: 'ta_phu' }] },
    ],
  };
  const emptyOr = evaluateSupportingPendingUnit({
    p2Unit: { unitId: 'reg_or_empty', requiredDecisions: [], predicate: { op: 'and', items: [{ op: 'or', items: [] }] } },
    chart,
    active,
  });
  assert.equal(emptyOr.status, 'UNRESOLVED');

  const mixedOr = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_or_nomatch_excl',
      requiredDecisions: [DK.SUP_ZONE, SUP_JI],
      predicate: {
        op: 'and',
        items: [{
          op: 'or',
          items: [
            { op: 'star_present', target: 'menh', starId: 'loc_ton' },
            { op: 'supset_ji', target: 'tai_bach', verb: 'hoi', mode: 'exclusion', hostStarId: 'loc_ton' },
          ],
        }],
      },
    },
    chart,
    active,
  });
  assert.equal(mixedOr.status, 'NO_MATCH');
});
