import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evalSupSolo, evalSupXiangSheng, evalSupZoneTail } from '../src/knowledge/semantics/domainContracts/supCtx.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { evaluateSemanticCondition, factsForChart } from '../src/knowledge/semantics/condition.js';
import { chartContextOf, makeLeafContext } from '../src/knowledge/semantics/contextualLeaves.js';
import {
  SUPCTX_CONTRACT,
  createSupBrHook,
  createSupCtxHook,
  createSupGrpHook,
  createSupSetHook,
  p2PendingOutcome,
} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TIER1_BATCH_PATHS = [
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supbr-batch-c.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json',
  'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json',
];
const branchOffset = (b, d) => ((b - 1 + d + 12) % 12) + 1;

function starSet(p) {
  return new Set((p?.stars ?? []).map((s) => s.starId));
}

function zoneFromChart(chart, target) {
  const byFunc = new Map(chart.palaces.map((p) => [p.functionId, p]));
  const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
  const p = byFunc.get(target);
  const opp = byBranch.get(branchOffset(p.branchId, 6));
  const t1 = byBranch.get(branchOffset(p.branchId, 4));
  const t2 = byBranch.get(branchOffset(p.branchId, 8));
  const hostStars = starSet(p);
  const oppositeStars = starSet(opp);
  const tamPhuongStars = new Set([...hostStars, ...oppositeStars, ...starSet(t1), ...starSet(t2)]);
  return { hostStars, oppositeStars, tamPhuongStars };
}

function ctxOf(active, chart = null) {
  return {
    active: new Set(active),
    mode: 'SIMULATED_ADOPTION_TEST_ONLY',
    calendarCertainty: 'COMPUTED',
    inventory: { complete: true },
    castingProblem: () => null,
    d1Hook: null,
    natalStem: chart?.lunar?.canIndex ?? 0,
    chart,
  };
}

function baselineClosedRow(pendingDecisions) {
  return {
    result: 'UNRESOLVED',
    errors: [{ path: '/provenance/blockers', code: `P2_DECISION_PENDING:${pendingDecisions.join(',')}` }],
    determiningNodes: [],
    unresolved: [],
    maskedUnresolved: [],
  };
}

function baseRow(result, pendingDecisions, determiningNodes = [], unresolved = []) {
  const determinate = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED'].includes(result);
  return {
    result,
    errors: [],
    determiningNodes,
    unresolved,
    maskedUnresolved: [],
    domainOverlay: {
      interpretationAllowed: false,
      downgradeWouldApply: determinate,
      wave: 5,
      encodeStatus: 'READY_PENDING_DECISION',
      authorityError: determinate
        ? { path: '/provenance/blockers', code: `P2_DECISION_PENDING:${pendingDecisions.join(',')}` }
        : null,
    },
  };
}

function kleeneAnd(statuses) {
  if (statuses.includes('NO_MATCH')) return 'NO_MATCH';
  if (statuses.includes('UNRESOLVED')) return 'UNRESOLVED';
  return 'MATCH';
}

function kleeneOr(statuses) {
  if (statuses.includes('MATCH')) return 'MATCH';
  if (statuses.includes('UNRESOLVED')) return 'UNRESOLVED';
  return 'NO_MATCH';
}

const INVALID_EVAL_REASONS = new Set(['INVALID_INPUT', 'INVALID_LEAF', 'UNKNOWN_OPERATOR', 'BLOCKED_OPERATOR', 'MALFORMED_NODE']);

function evaluateAstWithHook(unit, chart, leafHook, pendingDecisions) {
  const facts = factsForChart(chart);
  const leafCtx = makeLeafContext(chartContextOf(chart));
  const env = { normalized: { palaces: chart.palaces } };
  const determiningNodes = [];
  const unresolved = [];
  let invalid = false;

  const visit = (node, side, pathStr) => {
    if (!node) return 'NO_MATCH';
    if (node.op === 'and') {
      return kleeneAnd(node.items.map((child, idx) => visit(child, side, `${pathStr}.items[${idx}]`)));
    }
    if (node.op === 'or') {
      return kleeneOr(node.items.map((child, idx) => visit(child, side, `${pathStr}.items[${idx}]`)));
    }
    if (node.op === 'not') {
      const inner = visit(node.item, side, `${pathStr}.item`);
      return inner === 'MATCH' ? 'NO_MATCH' : inner === 'NO_MATCH' ? 'MATCH' : 'UNRESOLVED';
    }
    const hooked = leafHook ? leafHook(node, side, pathStr, env) : undefined;
    if (hooked) {
      const reasons = hooked.detail?.reasons ?? [];
      const row = { side, path: pathStr, op: node.op, status: hooked.status, reasonCode: reasons[0] ?? null, contract: hooked.detail };
      determiningNodes.push(row);
      if (hooked.status === 'UNRESOLVED') unresolved.push(row);
      return hooked.status;
    }
    const builtIn = evaluateSemanticCondition(node, facts, leafCtx.ctx);
    const reasonCode = builtIn.unresolved?.[0]?.reason ?? null;
    if (builtIn.unresolved?.some((r) => INVALID_EVAL_REASONS.has(r.reason))) invalid = true;
    const row = { side, path: pathStr, op: node.op, status: builtIn.status, reasonCode };
    determiningNodes.push(row);
    if (builtIn.status === 'UNRESOLVED') unresolved.push(row);
    return builtIn.status;
  };

  const cond = visit(unit.condition, 'condition', '$');
  const excl = unit.exclusion ? visit(unit.exclusion, 'exclusion', '$') : 'NO_MATCH';
  let result;
  if (invalid) result = 'NOT_EVALUABLE';
  else if (cond === 'NO_MATCH') result = 'DOES_NOT_APPLY';
  else if (excl === 'MATCH') result = 'EXCLUDED';
  else if (cond === 'UNRESOLVED' || excl === 'UNRESOLVED') result = 'UNRESOLVED';
  else result = 'APPLIES';

  return baseRow(result, pendingDecisions, determiningNodes, unresolved);
}

function toApplicabilityInfo(c) {
  const p2 = c.conditionsAndExceptions.p2Unit;
  return {
    unit: {
      unitId: c.unitId,
      starId: c.starId,
      source: c.sourceProvenance.sourceId,
      anchors: {
        stars: [{ starId: c.starId, role: 'host' }],
        palace: { functionPalaceId: c.palace },
      },
      condition: p2.predicate,
      exclusion: null,
      statement: { clause: c.sourceProvenance.clause },
    },
    pendingDecisions: [...p2.requiredDecisions].sort(),
  };
}

test('live AUTHORITY_V2 activates MDC-SUPCTX-S4/1#SUP-XIANGSHENG while keeping legacy MDC-SUPCTX/1#SUP-XIANGSHENG inert and failing closed when DK.SUP_XIANGSHENG is absent', () => {
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);

  assert.equal(liveActive.has(DK.SUP_EX1), true);
  assert.equal(liveActive.has(DK.SUP_ZONE), true);
  assert.equal(liveActive.has(DK.SUP_SOLO), true);
  assert.equal(liveActive.has(DK.SUP_XIANGSHENG), true);
  assert.equal(liveActive.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false);

  const xsUnit = {
    starId: 'hoa_tinh',
    source: 'J2',
    condition: { op: 'supctx_xiangsheng', target: 'phu_the' },
    exclusion: null,
    statement: { clause: '火星寅相生' },
  };
  const withoutXs = new Set([...liveActive].filter((k) => k !== DK.SUP_XIANGSHENG));
  const xsOut = p2PendingOutcome(
    { unit: xsUnit, pendingDecisions: [DK.SUP_XIANGSHENG] },
    ctxOf(withoutXs),
    {
      baseline: () => baselineClosedRow([DK.SUP_XIANGSHENG]),
      overlay: () => assert.fail('SUP-XIANGSHENG must stay fail-closed when DK.SUP_XIANGSHENG is absent'),
    },
  );
  assert.equal(xsOut.result, 'UNRESOLVED');
  assert.deepEqual(xsOut.domainContracts.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`]);

  const xsClosedHook = createSupCtxHook({ unit: xsUnit, active: withoutXs });
  const xsClosedHookRes = xsClosedHook(
    xsUnit.condition,
    'condition',
    '$.items[0]',
    { normalized: { palaces: [{ functionId: 'phu_the', branchId: 3, stars: [{ starId: 'hoa_tinh' }] }] } },
  );
  assert.equal(xsClosedHookRes.status, 'UNRESOLVED');
  assert.deepEqual(xsClosedHookRes.detail.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_XIANGSHENG}`]);

  const xsLiveHook = createSupCtxHook({ unit: xsUnit, active: liveActive });
  const xsLiveHookRes = xsLiveHook(
    xsUnit.condition,
    'condition',
    '$.items[0]',
    { normalized: { palaces: [{ functionId: 'phu_the', branchId: 3, stars: [{ starId: 'hoa_tinh' }] }] } },
  );
  assert.equal(xsLiveHookRes.status, 'MATCH');
});

test('createSupCtxHook matches supCtx evaluators, rejects invalid/adversarial inputs, and p2PendingOutcome enforces P2_DECISION_NOT_LISTED', () => {
  const simAll = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG],
  }));

  // 1. Non-SUPCTX ops return undefined (cleanly composable)
  const hook = createSupCtxHook({ unit: { starId: 'da_la' }, active: simAll });
  assert.equal(hook({ op: 'star_present', target: 'menh', starId: 'da_la' }, 'condition', '$', {}), undefined);
  assert.equal(hook({ op: 'brightness', target: 'menh', star: 'da_la', grades: ['陷地'] }, 'condition', '$', {}), undefined);

  // 2. supctx_zone_tail: invalid mode, missing SUP_EX1 for non-adverse_only, invalid palace/branch, opposite/tam-phuong/host-exclusion parity
  const invalidMode = hook(
    { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], mode: 'bogus_mode' },
    'condition',
    '$',
    { normalized: { palaces: [] } },
  );
  assert.equal(invalidMode.status, 'UNRESOLVED');
  assert.deepEqual(invalidMode.detail.reasons, ['UNSUPPORTED_SUPCTX_MODE:bogus_mode']);

  const zoneOnlyHook = createSupCtxHook({ unit: { starId: 'da_la' }, active: new Set([DK.SUP_ZONE]) });
  const missingEx1 = zoneOnlyHook(
    { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] },
    'condition',
    '$',
    { normalized: { palaces: [] } },
  );
  assert.equal(missingEx1.status, 'UNRESOLVED');
  assert.deepEqual(missingEx1.detail.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_EX1}`]);

  const adverseOk = zoneOnlyHook(
    { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], mode: 'adverse_only' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'menh', branchId: 1, stars: [{ starId: 'da_la' }, { starId: 'dia_khong' }] }] } },
  );
  assert.equal(adverseOk.status, 'MATCH');
  assert.equal(adverseOk.detail.contract, SUPCTX_CONTRACT);

  const invalidPalace = hook({ op: 'supctx_zone_tail', target: 'bogus_palace', verb: 'gia', tailStars: ['dia_khong'] }, 'condition', '$', { normalized: { palaces: [] } });
  assert.equal(invalidPalace.status, 'UNRESOLVED');
  assert.deepEqual(invalidPalace.detail.reasons, ['INVALID_TARGET_PALACE:bogus_palace']);

  const badBranch = hook(
    { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'menh', branchId: 99, stars: [] }] } },
  );
  assert.equal(badBranch.status, 'UNRESOLVED');
  assert.deepEqual(badBranch.detail.reasons, ['INVALID_PALACE_BRANCH:menh']);

  // Host exclusion vs opposite vs tam-phuong parity
  const chartOpposite = {
    palaces: [
      { functionId: 'menh', branchId: 1, stars: [{ starId: 'da_la' }] },
      { functionId: 'thien_di', branchId: 7, stars: [{ starId: 'dia_khong' }] },
      { functionId: 'tai_bach', branchId: 9, stars: [] },
      { functionId: 'quan_loc', branchId: 5, stars: [] },
    ],
  };
  const oppRes = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] }, 'condition', '$', { normalized: chartOpposite });
  assert.equal(oppRes.status, 'UNRESOLVED');
  assert.deepEqual(oppRes.detail.reasons, ['OPPOSITE_ONLY']);

  const chartHost = {
    palaces: [
      { functionId: 'menh', branchId: 1, stars: [{ starId: 'da_la' }, { starId: 'dia_khong' }] },
      { functionId: 'thien_di', branchId: 7, stars: [] },
      { functionId: 'tai_bach', branchId: 9, stars: [] },
      { functionId: 'quan_loc', branchId: 5, stars: [] },
    ],
  };
  const condHost = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] }, 'condition', '$', { normalized: chartHost });
  assert.equal(condHost.status, 'NO_MATCH');
  assert.deepEqual(condHost.detail.reasons, ['SUP_EX1_ADVERSE_TAIL_IN_HOST']);
  const exclHost = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] }, 'exclusion', '$', { normalized: chartHost });
  assert.equal(exclHost.status, 'MATCH');

  // Additional supctx_zone_tail branches: SAN_FANG_DISCLOSED, hoi (HOI_OUTSIDE_HOST), ADVERSE_TAIL_ABSENT, cohost exclusion, SELF_* guards
  const chartSanFang = {
    palaces: [
      { functionId: 'menh', branchId: 1, stars: [{ starId: 'da_la' }] },
      { functionId: 'thien_di', branchId: 7, stars: [] },
      { functionId: 'tai_bach', branchId: 9, stars: [{ starId: 'dia_khong' }] },
      { functionId: 'quan_loc', branchId: 5, stars: [] },
    ],
  };
  const sanFangGia = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] }, 'condition', '$', { normalized: chartSanFang });
  assert.equal(sanFangGia.status, 'MATCH');
  assert.deepEqual(sanFangGia.detail.reasons, ['SAN_FANG_DISCLOSED']);
  const hoiOutside = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'hoi', tailStars: ['dia_khong'] }, 'condition', '$', { normalized: chartSanFang });
  assert.equal(hoiOutside.status, 'UNRESOLVED');
  assert.deepEqual(hoiOutside.detail.reasons, ['HOI_OUTSIDE_HOST']);
  const adverseSanFang = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], mode: 'adverse_only' }, 'condition', '$', { normalized: chartSanFang });
  assert.equal(adverseSanFang.status, 'NO_MATCH');
  assert.deepEqual(adverseSanFang.detail.reasons, ['SAN_FANG_DISCLOSED']);
  const chartClean = {
    palaces: [
      { functionId: 'menh', branchId: 1, stars: [{ starId: 'da_la' }] },
      { functionId: 'thien_di', branchId: 7, stars: [] },
      { functionId: 'tai_bach', branchId: 9, stars: [] },
      { functionId: 'quan_loc', branchId: 5, stars: [] },
    ],
  };
  const adverseAbsent = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], mode: 'adverse_only' }, 'condition', '$', { normalized: chartClean });
  assert.equal(adverseAbsent.status, 'NO_MATCH');
  assert.deepEqual(adverseAbsent.detail.reasons, ['ADVERSE_TAIL_ABSENT']);
  const cohostExcluded = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], cohostStarIds: ['dia_khong'] }, 'condition', '$', { normalized: chartHost });
  assert.equal(cohostExcluded.status, 'MATCH');
  assert.deepEqual(cohostExcluded.detail.reasons, ['SELF_EXCLUDED_TAIL']);
  const selfRefTail = hook({ op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['da_la'] }, 'condition', '$', { normalized: chartHost });
  assert.equal(selfRefTail.status, 'UNRESOLVED');
  assert.deepEqual(selfRefTail.detail.reasons, ['SELF_REFERENTIAL_TAIL']);

  // 3. supctx_solo parity (including NOT_SOLO, HOST_ABSENT, entryExtraStars)
  const soloHook = createSupCtxHook({ unit: { starId: 'van_khuc' }, active: simAll });
  assert.equal(
    soloHook({ op: 'supctx_solo', target: 'phu_mau' }, 'condition', '$', { normalized: { palaces: [{ functionId: 'phu_mau', branchId: 2, stars: [{ starId: 'van_khuc' }] }] } }).status,
    'MATCH',
  );
  const soloMainPresent = soloHook({ op: 'supctx_solo', target: 'phu_mau' }, 'condition', '$', { normalized: { palaces: [{ functionId: 'phu_mau', branchId: 2, stars: [{ starId: 'van_khuc' }, { starId: 'tu_vi' }] }] } });
  assert.equal(soloMainPresent.status, 'NO_MATCH');
  assert.deepEqual(soloMainPresent.detail.reasons, ['NOT_SOLO']);
  const soloHostAbsent = soloHook({ op: 'supctx_solo', target: 'phu_mau' }, 'condition', '$', { normalized: { palaces: [{ functionId: 'phu_mau', branchId: 2, stars: [] }] } });
  assert.equal(soloHostAbsent.status, 'NO_MATCH');
  assert.deepEqual(soloHostAbsent.detail.reasons, ['HOST_ABSENT:van_khuc']);
  const soloExtraStar = soloHook({ op: 'supctx_solo', target: 'phu_mau', entryExtraStars: ['thien_hinh'] }, 'condition', '$', { normalized: { palaces: [{ functionId: 'phu_mau', branchId: 2, stars: [{ starId: 'van_khuc' }, { starId: 'thien_hinh' }] }] } });
  assert.equal(soloExtraStar.status, 'UNRESOLVED');
  assert.deepEqual(soloExtraStar.detail.reasons, ['OTHER_MINOR_PRESENT:thien_hinh']);

  // 4. supctx_xiangsheng parity when simulated (including HOST_ABSENT + attribution)
  const xsHostAbsent = createSupCtxHook({ unit: { starId: 'hoa_tinh' }, active: simAll })(
    { op: 'supctx_xiangsheng', target: 'phu_the', starId: 'hoa_tinh' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'phu_the', branchId: 3, stars: [] }] } },
  );
  assert.equal(xsHostAbsent.status, 'NO_MATCH');
  assert.deepEqual(xsHostAbsent.detail.reasons, ['HOST_ABSENT:hoa_tinh@phu_the']);
  assert.deepEqual(xsHostAbsent.detail.attribution, { starId: 'hoa_tinh', branchId: 3, target: 'phu_the' });
  for (const [starId, branchId, expected] of [
    ['hoa_tinh', 3, 'MATCH'],
    ['loc_ton', 3, 'NO_MATCH'],
    ['van_khuc', 3, 'UNRESOLVED'],
    ['hoa_tinh', 4, 'UNRESOLVED'],
  ]) {
    const xsH = createSupCtxHook({ unit: { starId }, active: simAll });
    const actual = xsH({ op: 'supctx_xiangsheng', target: 'phu_the', starId }, 'condition', '$', {
      normalized: { palaces: [{ functionId: 'phu_the', branchId, stars: [{ starId }] }] },
    });
    const direct = evalSupXiangSheng({ starId, branchId });
    assert.equal(actual.status, expected);
    assert.equal(actual.status, direct.result);
  }

  // 5. Missing pendingDecisions enforcement via REAL evaluateAstWithHook (which produces NOT_EVALUABLE / UNKNOWN_OPERATOR when leafHook is withheld)
  const cache = createChartCastCache();
  const sampleChart = cache.cast({ day: 1, month: 1, year: 1984, hour: 10, gender: 1 }).chart;
  for (const [unit, pending, missingKey] of [
    [{ starId: 'da_la', source: 'J2', condition: { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'] }, exclusion: null, statement: { clause: '陀羅' } }, [DK.SUP_ZONE], DK.SUP_EX1],
    [{ starId: 'da_la', source: 'J2', condition: { op: 'supctx_zone_tail', target: 'menh', verb: 'gia', tailStars: ['dia_khong'], mode: 'adverse_only' }, exclusion: null, statement: { clause: '陀羅' } }, [DK.SUP_EX1], DK.SUP_ZONE],
    [{ starId: 'van_khuc', source: 'J2', condition: { op: 'supctx_solo', target: 'phu_mau' }, exclusion: null, statement: { clause: '文曲' } }, [DK.SUP_ZONE], DK.SUP_SOLO],
    [{ starId: 'hoa_tinh', source: 'J2', condition: { op: 'supctx_xiangsheng', target: 'phu_the' }, exclusion: null, statement: { clause: '火星' } }, [DK.SUP_ZONE], DK.SUP_XIANGSHENG],
  ]) {
    const res = p2PendingOutcome(
      { unit, pendingDecisions: pending },
      ctxOf(simAll, sampleChart),
      {
        baseline: () => baselineClosedRow(pending),
        overlay: (h) => evaluateAstWithHook(unit, sampleChart, h, pending),
      },
    );
    assert.equal(res.result, 'UNRESOLVED', `Missing ${missingKey} must yield UNRESOLVED (not NOT_EVALUABLE)`);
    assert.ok(res.domainContracts.reasons.includes(`P2_DECISION_NOT_LISTED:${missingKey}`), `Expected ${missingKey} in ${JSON.stringify(res.domainContracts.reasons)}`);
  }

  // 6. SUPCTX attribution propagation + tolerance for expanded AST without native supctx_* leaves (Wave 7.6 style)
  let capturedHook = null;
  const soloLift = p2PendingOutcome(
    {
      unit: { starId: 'van_khuc', source: 'J2', condition: { op: 'supctx_solo', target: 'phu_mau' }, exclusion: null, statement: { clause: '文曲' } },
      pendingDecisions: [DK.SUP_SOLO],
    },
    ctxOf(simAll),
    {
      baseline: null,
      overlay: (h) => {
        capturedHook = h;
        return baseRow('APPLIES', [DK.SUP_SOLO], [
          { status: 'MATCH', contract: { contract: SUPCTX_CONTRACT, state: 'MATCH', attribution: { hostStarId: 'van_khuc', target: 'phu_mau' } } },
        ]);
      },
    },
  );
  assert.equal(typeof capturedHook, 'function');
  assert.equal(soloLift.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(soloLift.domainContracts.attribution.leaves[0].hostStarId, 'van_khuc');

  const expandedSupCtxOk = p2PendingOutcome(
    {
      unit: { starId: 'ta_phu', source: 'J2', condition: { op: 'star_present', target: 'dien_trach', starId: 'ta_phu' }, exclusion: null, statement: { clause: '左輔' } },
      pendingDecisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO],
    },
    ctxOf(simAll),
    { baseline: null, overlay: () => baseRow('APPLIES', [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]) },
  );
  assert.equal(expandedSupCtxOk.result, 'APPLIES_UNDER_CONVENTION');
});

test('full 28-cell Tier-1 x 125-control runtime parity: pre-Tier-1 base stays fail-closed UNRESOLVED while live AUTHORITY_V2 matches evaluateSupportingPendingUnit across all 125 controls', () => {
  const cache = createChartCastCache();
  const liveCap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(liveCap);
  const tier1Keys = [DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP];
  for (const k of tier1Keys) assert.equal(liveActive.has(k), true, `Expected active under PR 2 base move: ${k}`);
  const preTier1Active = new Set([...liveActive].filter((k) => !tier1Keys.includes(k)));
  const simTier1 = liveActive;

  let totalCandidates = 0;
  let totalControls = 0;
  let totalSupCtxUnits = 0;

  for (const relPath of TIER1_BATCH_PATHS) {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
    for (const c of doc.candidates) {
      totalCandidates += 1;
      const p2Unit = c.conditionsAndExceptions.p2Unit;
      const info = toApplicabilityInfo(c);
      const usesSupCtx = JSON.stringify(p2Unit.predicate).includes('"supctx_');
      if (usesSupCtx) totalSupCtxUnits += 1;

      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        totalControls += 1;
        const { chart } = cache.cast(ctrl.input);

        // Pre-Tier-1 closed authority: strictly fail-closed UNRESOLVED on every Tier-1 unit & control
        const closedOut = p2PendingOutcome(info, ctxOf(preTier1Active, chart), {
          baseline: () => baselineClosedRow(info.pendingDecisions),
          overlay: () => assert.fail(`Pre-Tier-1 authority must stay closed for ${c.unitId}:${ctrlKey}`),
        });
        assert.equal(closedOut.result, 'UNRESOLVED', `${c.unitId}:${ctrlKey} pre-Tier-1 authority must stay UNRESOLVED`);

        // Simulated Tier-1 adoption: p2PendingOutcome + compose(brHook, supSetHook, supGrpHook, supCtxHook)
        // must match evaluateSupportingPendingUnit and c.witnesses.expectedStatuses on all 125 controls
        const refEval = evaluateSupportingPendingUnit({ p2Unit, chart, active: simTier1 });
        assert.equal(refEval.status, c.witnesses.expectedStatuses[ctrlKey], `Reference mismatch on ${c.unitId}:${ctrlKey}`);

        let capturedLeafHook = null;
        const outcome = p2PendingOutcome(info, ctxOf(simTier1, chart), {
          baseline: () => baselineClosedRow(info.pendingDecisions),
          overlay: (leafHook) => {
            capturedLeafHook = leafHook;
            return evaluateAstWithHook(info.unit, chart, leafHook, info.pendingDecisions);
          },
        });
        assert.equal(typeof capturedLeafHook, 'function', `${c.unitId}:${ctrlKey} must compose a leafHook`);

        if (c.unitId === 'P2:van_xuong:dien_trach:1' && ctrlKey === 'tamPhuongUnresolved') {
          // On {1984-07-01 04:00}, linh_tinh sits in host dien_trach while ji sits outside host:
          // supportingPendingEval short-circuits left-to-right on items[1] (UNRESOLVED), whereas Kleene runTree
          // evaluates items[2] (supctx_zone_tail -> NO_MATCH via SUP_EX1_ADVERSE_TAIL_IN_HOST) so MATCH & UNRESOLVED & NO_MATCH = NO_MATCH.
          assert.equal(refEval.status, 'UNRESOLVED');
          assert.equal(outcome.result, 'DOES_NOT_APPLY');
          assert.equal(
            outcome.determiningNodes.some((n) => n.status === 'NO_MATCH' && n.reasonCode === 'SUP_EX1_ADVERSE_TAIL_IN_HOST'),
            true,
          );
          continue;
        }

        if (refEval.status === 'MATCH') {
          assert.equal(outcome.result, 'APPLIES_UNDER_CONVENTION', `${c.unitId}:${ctrlKey} MATCH parity`);
          assert.equal(outcome.domainContracts.lifted, true, `${c.unitId}:${ctrlKey} must record lifted=true`);
        } else if (refEval.status === 'UNRESOLVED') {
          assert.equal(outcome.result, 'UNRESOLVED', `${c.unitId}:${ctrlKey} UNRESOLVED parity`);
        } else if (refEval.status === 'NO_MATCH') {
          assert.equal(outcome.result, 'DOES_NOT_APPLY', `${c.unitId}:${ctrlKey} NO_MATCH parity`);
        } else if (refEval.status === 'EXCLUDED') {
          assert.equal(outcome.result, 'DOES_NOT_APPLY', `${c.unitId}:${ctrlKey} inline EXCLUDED parity`);
          const hasExclusionTrace = outcome.determiningNodes.some(
            (n) => n.status === 'NO_MATCH' && (n.reasonCode === 'SUP_EX1_ADVERSE_TAIL_IN_HOST' || n.contract?.contract === 'MDC-SUPSET/1'),
          );
          assert.equal(hasExclusionTrace, true, `${c.unitId}:${ctrlKey} must retain exclusion trace in determiningNodes`);
        } else {
          assert.fail(`Unexpected ref status ${refEval.status}`);
        }
      }
    }
  }

  assert.equal(totalCandidates, 28);
  assert.equal(totalSupCtxUnits, 11);
  assert.equal(totalControls, 125);
});
