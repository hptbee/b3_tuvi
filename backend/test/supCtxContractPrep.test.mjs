import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, contractById } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { checkSupCtxGate, evalSupZoneTail, evalSupSolo, evalSupXiangSheng } from '../src/knowledge/semantics/domainContracts/supCtx.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { evaluateSemanticCondition } from '../src/knowledge/semantics/condition.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';

const root = fileURLToPath(new URL('../../', import.meta.url));

test('MDC-SUPCTX/1 S1-S3 and Tier-1 supporting keys are active on live authority while SUP-XIANGSHENG (S4) remains INERT', () => {
  const c = contractById('MDC-SUPCTX/1');
  assert.ok(c);
  assert.equal(c.decisionId, 'SUP-CTX-DFR/1');
  const soloDecision = c.decisions.find(d => d.id === 'SUP-SOLO');
  assert.ok(soloDecision.title.includes('13 named minor stars'), 'SUP-SOLO title must match 13 named minor stars');
  const cap = loadPublishedDomainAuthority(root);
  const active = activeDecisions(cap);
  const expectedActiveSup = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    DK.SUP_BR,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.SUP_GRP,
  ]);
  for (const k of expectedActiveSup) {
    assert.equal(active.has(k), true, `expected active at current V3_DOMAIN_AUTHORITY_V2_BASE: ${k}`);
  }
  for (const k of SUPPORTING_REACHABLE_DECISION_KEYS) {
    if (!expectedActiveSup.has(k)) {
      assert.equal(active.has(k), false, `must stay inert: ${k}`);
    }
  }
  const activeGate = checkSupCtxGate([DK.SUP_EX1, DK.SUP_ZONE], active);
  assert.equal(activeGate.ok, true);
  const deferredGate = checkSupCtxGate([DK.SUP_XIANGSHENG], active);
  assert.equal(deferredGate.ok, false);
  assert.deepEqual(deferredGate.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`]);
  const emptyGate = checkSupCtxGate([DK.SUP_EX1, DK.SUP_ZONE], new Set());
  assert.equal(emptyGate.ok, false);
  assert.deepEqual(emptyGate.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_EX1}`, `P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`]);
});

test('S2 zone evaluation, linh_tinh:thien_di self-reference guard, S3 solo 3-way, and S4 at Yin', () => {
  // Host presence triggers MATCH; opposite-only is UNRESOLVED; san fang only is NO_MATCH + disclosed
  assert.equal(evalSupZoneTail({ verb: 'jia', tailStars: ['hoa_tinh'], hostStarId: 'loc_ton', hostStars: new Set(['hoa_tinh']), oppositeStars: new Set(), tamPhuongStars: new Set(['hoa_tinh']) }).result, 'MATCH');
  assert.equal(evalSupZoneTail({ verb: 'jian', tailStars: ['hoa_tinh'], hostStarId: 'loc_ton', hostStars: new Set(), oppositeStars: new Set(['hoa_tinh']), tamPhuongStars: new Set(['hoa_tinh']) }).result, 'UNRESOLVED');
  assert.deepEqual(evalSupZoneTail({ verb: 'jia', tailStars: ['hoa_tinh'], hostStarId: 'loc_ton', hostStars: new Set(), oppositeStars: new Set(), tamPhuongStars: new Set(['hoa_tinh']) }), { result: 'NO_MATCH', reason: 'SAN_FANG_DISCLOSED' });

  // Bare 會 (both hoi and hui): MATCH in host, UNRESOLVED outside host in tam phương, NO_MATCH if absent
  assert.equal(evalSupZoneTail({ verb: 'hoi', tailStars: ['dia_kiep'], hostStarId: 'loc_ton', hostStars: new Set(['dia_kiep']), oppositeStars: new Set(), tamPhuongStars: new Set(['dia_kiep']) }).result, 'MATCH');
  assert.equal(evalSupZoneTail({ verb: 'hui', tailStars: ['dia_kiep'], hostStarId: 'loc_ton', hostStars: new Set(), oppositeStars: new Set(), tamPhuongStars: new Set(['dia_kiep']) }).reason, 'HOI_OUTSIDE_HOST');
  assert.equal(evalSupZoneTail({ verb: 'hoi', tailStars: ['dia_kiep'], hostStarId: 'loc_ton', hostStars: new Set(), oppositeStars: new Set(), tamPhuongStars: new Set(['dia_kiep']) }).result, 'UNRESOLVED');
  assert.equal(evalSupZoneTail({ verb: 'hoi', tailStars: ['dia_kiep'], hostStarId: 'loc_ton', hostStars: new Set(), oppositeStars: new Set(), tamPhuongStars: new Set() }).result, 'NO_MATCH');

  // Unapproved tail verbs (e.g. 有 huu, 逢 phong, 同 dong, 湊 tau, undefined) must fail closed UNRESOLVED
  for (const badVerb of ['huu', 'phong', 'dong', 'tau', undefined]) {
    const badRes = evalSupZoneTail({
      verb: badVerb,
      tailStars: ['hoa_tinh'],
      hostStarId: 'loc_ton',
      hostStars: new Set(['hoa_tinh']),
      oppositeStars: new Set(),
      tamPhuongStars: new Set(['hoa_tinh']),
    });
    assert.deepEqual(badRes, { result: 'UNRESOLVED', reason: `UNSUPPORTED_TAIL_VERB:${String(badVerb)}` });
  }

  // linh_tinh:thien_di self-reference guard prevents tautological self-exclusion
  assert.equal(evalSupZoneTail({ verb: 'jia', tailStars: ['linh_tinh'], hostStarId: 'linh_tinh', hostStars: new Set(['linh_tinh']), oppositeStars: new Set(), tamPhuongStars: new Set(['linh_tinh']) }).reason, 'SELF_REFERENTIAL_TAIL');

  // S3 獨守 3-way
  assert.equal(evalSupSolo({ hostStarId: 'ta_phu', hostStars: new Set(['ta_phu', 'tu_vi']) }).result, 'NO_MATCH');
  assert.equal(evalSupSolo({ hostStarId: 'ta_phu', hostStars: new Set(['ta_phu', 'van_xuong']) }).result, 'UNRESOLVED');
  assert.equal(evalSupSolo({ hostStarId: 'ta_phu', hostStars: new Set(['ta_phu', 'thai_tue']) }).result, 'MATCH');

  // S4 相生 at Yin (branchId 3)
  assert.equal(evalSupXiangSheng({ starId: 'loc_ton', branchId: 3 }).result, 'NO_MATCH');
  assert.equal(evalSupXiangSheng({ starId: 'van_khuc', branchId: 3 }).result, 'UNRESOLVED');
  assert.equal(evalSupXiangSheng({ starId: 'hoa_tinh', branchId: 3 }).result, 'MATCH');
  assert.equal(evalSupXiangSheng({ starId: 'loc_ton', branchId: 4 }).result, 'UNRESOLVED');
});

test('截路空亡 marker operator remains blocked in condition.js', () => {
  const res = evaluateSemanticCondition({ op: 'marker', target: 'phu_the', marker: 'triet' }, { palaces: new Map() });
  assert.equal(res.status, 'UNRESOLVED');
  assert.deepEqual(res.reasons, ['BLOCKED_OPERATOR']);
});

test('supportingPendingEval wires supctx_xiangsheng fail-closed with bypass protection and S4 Yin semantics', () => {
  const xsChart = (branchId, starId) => ({
    palaces: [{ functionId: 'huynh_de', branchId, stars: [{ starId }] }],
  });
  const xsUnit = (starId) => ({
    requiredDecisions: [DK.SUP_XIANGSHENG],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'huynh_de', starId },
        { op: 'supctx_xiangsheng', target: 'huynh_de', hostStarId: starId },
      ],
    },
  });
  const xsBypassUnit = {
    requiredDecisions: [],
    predicate: {
      op: 'and',
      items: [{ op: 'supctx_xiangsheng', target: 'huynh_de', starId: 'hoa_tinh' }],
    },
  };

  // Inactive authority fails closed (including bypass when requiredDecisions is omitted)
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: xsUnit('hoa_tinh'), chart: xsChart(3, 'hoa_tinh'), active: new Set() }).status, 'UNRESOLVED');
  assert.deepEqual(
    evaluateSupportingPendingUnit({ p2Unit: xsBypassUnit, chart: xsChart(3, 'hoa_tinh'), active: new Set() }),
    { status: 'UNRESOLVED', reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`] },
  );

  // Active SUP_XIANGSHENG evaluates S4 cleanly
  const xsActive = new Set([DK.SUP_XIANGSHENG]);
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: xsUnit('hoa_tinh'), chart: xsChart(3, 'hoa_tinh'), active: xsActive }).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: xsUnit('loc_ton'), chart: xsChart(3, 'loc_ton'), active: xsActive }).status, 'NO_MATCH');
  assert.deepEqual(
    evaluateSupportingPendingUnit({ p2Unit: xsUnit('van_khuc'), chart: xsChart(3, 'van_khuc'), active: xsActive }),
    { status: 'UNRESOLVED', reasons: ['XIANGSHENG_OPEN'] },
  );
  assert.deepEqual(
    evaluateSupportingPendingUnit({ p2Unit: xsUnit('hoa_tinh'), chart: xsChart(4, 'hoa_tinh'), active: xsActive }),
    { status: 'UNRESOLVED', reasons: ['NOT_YIN_BRANCH'] },
  );
});

test('REG-S9-01: supctx_zone_tail and supctx_solo enforce active gate even if requiredDecisions is empty', () => {
  const chart = { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'van_xuong' }, { starId: 'van_khuc' }] }] };
  const ztRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_zt_bypass',
      requiredDecisions: [],
      predicate: { op: 'and', items: [{ op: 'supctx_zone_tail', target: 'menh', verb: 'hoi', tailStars: ['van_khuc'], hostStarId: 'van_xuong', mode: 'adverse_only' }] },
    },
    chart,
    active: new Set(),
  });
  assert.equal(ztRes.status, 'UNRESOLVED');
  assert.ok(ztRes.reasons.some(r => r.includes('MDC-SUPCTX/1#SUP-ZONE')));

  const ztExclRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_zt_excl_bypass',
      requiredDecisions: [],
      predicate: { op: 'and', items: [{ op: 'supctx_zone_tail', target: 'menh', verb: 'hoi', tailStars: ['van_khuc'], hostStarId: 'van_xuong' }] },
    },
    chart,
    active: new Set([DK.SUP_ZONE]),
  });
  assert.equal(ztExclRes.status, 'UNRESOLVED');
  assert.ok(ztExclRes.reasons.some(r => r.includes('MDC-SUPCTX/1#SUP-EX1')));

  const soloRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_solo_bypass',
      requiredDecisions: [],
      predicate: { op: 'and', items: [{ op: 'supctx_solo', target: 'menh', hostStarId: 'van_xuong' }] },
    },
    chart: { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'van_xuong' }] }] },
    active: new Set(),
  });
  assert.equal(soloRes.status, 'UNRESOLVED');
  assert.ok(soloRes.reasons.some(r => r.includes('MDC-SUPCTX/1#SUP-SOLO')));
});

test('REG-S9-02: missing or empty p2Unit.predicate fails closed UNRESOLVED', () => {
  const chart = { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'van_xuong' }] }] };
  for (const predicate of [undefined, null, {}, { op: 'and', items: [] }]) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: { unitId: 'reg_empty_pred', requiredDecisions: [], ...(predicate !== undefined ? { predicate } : {}) },
      chart,
      active: new Set([DK.SUP_ZONE]),
    });
    assert.equal(res.status, 'UNRESOLVED');
  }
});

test('REG-S9-04: supctx_solo enforces entryExtraStars and fails closed when host star is missing or hostStars is invalid', () => {
  const chart = { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'van_xuong' }, { starId: 'thien_hinh' }] }] };
  const res = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_solo_extra',
      requiredDecisions: [DK.SUP_SOLO],
      predicate: { op: 'and', items: [{ op: 'supctx_solo', target: 'menh', hostStarId: 'van_xuong', entryExtraStars: ['thien_hinh'] }] },
    },
    chart,
    active: new Set([DK.SUP_SOLO]),
  });
  assert.equal(res.status, 'UNRESOLVED');
  assert.ok(res.reasons.includes('OTHER_MINOR_PRESENT:thien_hinh'));

  assert.notEqual(evalSupSolo({ hostStarId: 'van_xuong', hostStars: new Set() }).result, 'MATCH');
  assert.equal(evalSupSolo({ hostStarId: 'van_xuong', hostStars: [] }).result, 'UNRESOLVED');
});

test('REG-S9-05: supctx_zone_tail fails closed on invalid branchId, unrecognized mode, null tailStars, and rejected verbs', () => {
  for (const verb of ['見', '會', '沖', '照', '加', '夾', '同宮', '有', '逢', '同', 'huu', 'phong', 'dong', 'tau', undefined]) {
    const r = evalSupZoneTail({
      verb,
      tailStars: ['ta_phu'],
      hostStarId: 'van_xuong',
      hostStars: new Set(['ta_phu']),
      oppositeStars: new Set(['ta_phu']),
      tamPhuongStars: new Set(['ta_phu']),
    });
    assert.equal(r.result, 'UNRESOLVED');
    assert.ok(r.reason.startsWith('UNSUPPORTED_TAIL_VERB:'));
  }
  assert.equal(evalSupZoneTail({
    verb: 'hoi', tailStars: null, hostStarId: 'van_xuong', hostStars: new Set(), oppositeStars: new Set(), tamPhuongStars: new Set(),
  }).result, 'UNRESOLVED');

  const badBranchRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_zt_bad_branch',
      requiredDecisions: [DK.SUP_ZONE],
      predicate: { op: 'and', items: [{ op: 'supctx_zone_tail', target: 'menh', verb: 'hoi', tailStars: ['hoa_ky'], hostStarId: 'van_xuong', mode: 'adverse_only' }] },
    },
    chart: { palaces: [{ functionId: 'menh', branchId: 'bad', stars: [{ starId: 'van_xuong' }] }, { functionId: 'thien_di', branchId: 7, stars: [{ starId: 'hoa_ky' }] }] },
    active: new Set([DK.SUP_ZONE]),
  });
  assert.equal(badBranchRes.status, 'UNRESOLVED');

  const badModeRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_zt_bad_mode',
      requiredDecisions: [DK.SUP_ZONE],
      predicate: { op: 'and', items: [{ op: 'supctx_zone_tail', target: 'menh', verb: 'hoi', tailStars: ['van_khuc'], hostStarId: 'van_xuong', mode: 'bogus_mode' }] },
    },
    chart: { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'van_xuong' }, { starId: 'van_khuc' }] }] },
    active: new Set([DK.SUP_ZONE]),
  });
  assert.equal(badModeRes.status, 'UNRESOLVED');
});

test('REG-S9-06: supctx_xiangsheng verifies host star presence at Yin and rejects invalid branchId', () => {
  assert.equal(evalSupXiangSheng({ starId: 'huu_bat', branchId: 3 }).result, 'UNRESOLVED');
  const badBranch = evalSupXiangSheng({ starId: 'loc_ton', branchId: 99 });
  assert.equal(badBranch.result, 'UNRESOLVED');
  assert.notEqual(badBranch.reason, 'NOT_YIN_BRANCH');

  const absentRes = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_xs_absent_host',
      requiredDecisions: [DK.SUP_XIANGSHENG],
      predicate: { op: 'and', items: [{ op: 'supctx_xiangsheng', target: 'phu_mau', starId: 'hoa_tinh' }] },
    },
    chart: { palaces: [{ functionId: 'phu_mau', branchId: 3, stars: [{ starId: 'ta_phu' }] }] },
    active: new Set([DK.SUP_XIANGSHENG]),
  });
  assert.equal(absentRes.status, 'NO_MATCH');
});
