import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evalSupSetMatch } from '../src/knowledge/semantics/domainContracts/supSet.js';
import { evalSupGrpCohost } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { createSupBrHook, createSupGrpHook, createSupSetHook, p2PendingOutcome } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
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

function ctxOf(active) {
  return {
    active: new Set(active),
    mode: 'SIMULATED_ADOPTION_TEST_ONLY',
    calendarCertainty: 'COMPUTED',
    inventory: { complete: true },
    castingProblem: () => null,
    d1Hook: null,
    natalStem: 0,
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

function baseRow(result, pendingDecisions, determiningNodes = []) {
  return {
    result,
    errors: [],
    determiningNodes,
    unresolved: [],
    maskedUnresolved: [],
    domainOverlay: {
      interpretationAllowed: false,
      authorityError: { path: '/provenance/blockers', code: `P2_DECISION_PENDING:${pendingDecisions.join(',')}` },
    },
  };
}

test('live AUTHORITY_V2 activates MDC-SUPSET/1 and MDC-SUPGRP/1 while closed-authority control keeps runtime hooks fail-closed', () => {
  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  const closedActive = new Set([...liveActive].filter(
    (k) => ![DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP].includes(k),
  ));

  for (const [op, key] of [
    ['supset_ji', DK.SUP_JI],
    ['supset_sisha', DK.SUP_SISHA],
    ['supset_sha', DK.SUP_SHA],
  ]) {
    assert.equal(liveActive.has(key), true, `Expected active under OD-SUP-TIER1-01: ${key}`);
    const unit = { source: 'J2', condition: { op, target: 'dien_trach', hostStarId: 'da_la', mode: 'softening' }, exclusion: null, statement: { clause: '陀羅' } };
    const out = p2PendingOutcome(
      { unit, pendingDecisions: [key, DK.SUP_ZONE] },
      ctxOf(closedActive),
      { baseline: () => baselineClosedRow([key, DK.SUP_ZONE]), overlay: () => assert.fail(`must stay closed when missing ${key}`) },
    );
    assert.equal(out.result, 'UNRESOLVED');
    assert.equal(out.domainContracts.reasons.includes(`P2_DECISION_NOT_ACTIVE:${key}`), true);

    const hook = createSupSetHook({ unit, active: closedActive });
    const hookRes = hook(unit.condition, 'condition', '$.items[0]', { normalized: { palaces: [{ functionId: 'dien_trach', branchId: 1, stars: [] }] } });
    assert.equal(hookRes.status, 'UNRESOLVED');
    assert.equal(hookRes.detail.reasons.some((r) => r.startsWith('P2_DECISION_NOT_ACTIVE:')), true);
  }

  assert.equal(liveActive.has(DK.SUP_GRP), true, 'Expected MDC-SUPGRP/1#SUP-GRP active under OD-SUP-TIER1-01');
  const grpUnit = { source: 'J1', condition: { op: 'supgrp_cohost', target: 'menh', stars: ['thien_khoc', 'thien_hu'] }, exclusion: null, statement: { clause: '哭虛' } };
  const grpOut = p2PendingOutcome(
    { unit: grpUnit, pendingDecisions: [DK.SUP_GRP] },
    ctxOf(closedActive),
    { baseline: () => baselineClosedRow([DK.SUP_GRP]), overlay: () => assert.fail('SUP-GRP must stay closed when missing DK.SUP_GRP') },
  );
  assert.equal(grpOut.result, 'UNRESOLVED');
  assert.deepEqual(grpOut.domainContracts.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_GRP}`]);

  const grpHook = createSupGrpHook({ unit: grpUnit, active: closedActive });
  const grpHookRes = grpHook(grpUnit.condition, 'condition', '$.items[0]', { normalized: { palaces: [{ functionId: 'menh', branchId: 1, stars: [] }] } });
  assert.equal(grpHookRes.status, 'UNRESOLVED');
  assert.deepEqual(grpHookRes.detail.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_GRP}`]);
});

test('createSupSetHook matches evalSupSetMatch across all 14 clean Tier-1 DE units and enforces prerequisites & modes', () => {
  const cache = createChartCastCache();
  const deDoc = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supset-batch-de.v1.json'), 'utf8'),
  );
  assert.equal(deDoc.candidates.length, 14);

  const simActive = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
  }));

  const collectLeaves = (node, out = []) => {
    if (!node || typeof node !== 'object') return out;
    if (node.op === 'supset_ji' || node.op === 'supset_sisha' || node.op === 'supset_sha') out.push(node);
    if (Array.isArray(node.items)) node.items.forEach((n) => collectLeaves(n, out));
    if (node.item) collectLeaves(node.item, out);
    return out;
  };

  for (const c of deDoc.candidates) {
    const pred = c.conditionsAndExceptions.p2Unit.predicate;
    const supSetLeaves = collectLeaves(pred);
    const unit = { unitId: c.unitId, starId: c.starId, source: 'J2', condition: pred, exclusion: null, statement: { clause: c.sourceProvenance.clause } };
    const hook = createSupSetHook({ unit, active: simActive });
    const brHook = createSupBrHook({ unit, active: simActive });

    for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
      const { chart } = cache.cast(ctrl.input);
      const env = { normalized: { palaces: chart.palaces } };

      for (const leaf of supSetLeaves) {
        const { hostStars, oppositeStars, tamPhuongStars } = zoneFromChart(chart, leaf.target);
        const direct = evalSupSetMatch({
          kind: leaf.op === 'supset_ji' ? 'ji' : leaf.op === 'supset_sisha' ? 'sisha' : 'sha',
          ...(leaf.verb !== undefined ? { verb: leaf.verb } : {}),
          hostStarId: leaf.hostStarId ?? c.starId,
          cohostStarIds: leaf.cohostStarIds,
          hostStars,
          oppositeStars,
          tamPhuongStars,
          target: leaf.target,
          active: simActive,
        });

        const condRes = hook(leaf, 'condition', '$.items[1]', env);
        const exclRes = hook(leaf, 'exclusion', '$.items[0]', env);
        assert.equal(condRes.detail.contract, 'MDC-SUPSET/1', `${c.unitId}:${ctrlKey}`);

        if (direct.result === 'UNRESOLVED') {
          assert.equal(condRes.status, 'UNRESOLVED', `${c.unitId}:${ctrlKey} condition UNRESOLVED parity`);
          assert.equal(exclRes.status, 'UNRESOLVED', `${c.unitId}:${ctrlKey} exclusion UNRESOLVED parity`);
          assert.deepEqual(condRes.detail.reasons, [direct.reason]);
        } else {
          const positiveTail = leaf.mode === 'adverse_only' || leaf.mode === 'condition' || leaf.mode === 'positive';
          const expectedCond = positiveTail ? direct.result : (direct.result === 'MATCH' ? 'NO_MATCH' : 'MATCH');
          assert.equal(condRes.status, expectedCond, `${c.unitId}:${ctrlKey} condition parity`);
          assert.equal(exclRes.status, direct.result, `${c.unitId}:${ctrlKey} exclusion parity`);
          if (direct.disclosedWiderArm) {
            assert.deepEqual(condRes.detail.disclosedWiderArm, [...direct.disclosedWiderArm]);
          }
        }
      }

      // Also verify DE-2 Trio unit brightness leaf stays cleanly composable with SUPBR hook.
      if (c.tier1Subgroup === 'DE2_TRIO_SUPSET_AND_SUPBR_CLEAN_J2') {
        assert.ok(brHook({ op: 'brightness', target: c.palace, star: c.starId, grades: ['入廟'] }, 'condition', '$.items[1]', env));
      }
    }
  }

  // Prerequisite & mode boundaries:
  // 1) Host self-exclusion on loc_ton & van_xuong: matchedStars must never include hostStarId
  const locUnit = { starId: 'loc_ton', source: 'J2' };
  const locHook = createSupSetHook({ unit: locUnit, active: simActive });
  const locSelfOnly = locHook(
    { op: 'supset_ji', target: 'quan_loc', verb: 'hoi', mode: 'condition' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [{ starId: 'loc_ton' }] }] } },
  );
  assert.equal(locSelfOnly.status, 'NO_MATCH');
  assert.deepEqual(locSelfOnly.detail.matchedStars, []);
  assert.equal(locSelfOnly.detail.disclosedWiderArm, undefined);
  const locWithKhoi = locHook(
    { op: 'supset_ji', target: 'quan_loc', verb: 'hoi', mode: 'condition' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [{ starId: 'loc_ton' }, { starId: 'thien_khoi' }] }] } },
  );
  assert.equal(locWithKhoi.status, 'MATCH');
  assert.deepEqual(locWithKhoi.detail.matchedStars, ['thien_khoi']);

  // 2) Missing prerequisite failure: SUP_JI without SUP_ZONE fails closed UNRESOLVED
  const noZoneActive = new Set([DK.SUP_JI, DK.SUP_SHA]);
  const noZoneHook = createSupSetHook({ unit: locUnit, active: noZoneActive });
  const noZoneRes = noZoneHook(
    { op: 'supset_ji', target: 'quan_loc', mode: 'condition' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [] }] } },
  );
  assert.equal(noZoneRes.status, 'UNRESOLVED');
  assert.ok(noZoneRes.detail.reasons.includes(`P2_DECISION_NOT_ACTIVE:${DK.SUP_ZONE}`));

  // 3) Missing SUP_SISHA prerequisite for SUP_SHA fails closed UNRESOLVED
  const noSishaRes = noZoneHook(
    { op: 'supset_sha', target: 'quan_loc', mode: 'condition' },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [] }] } },
  );
  assert.equal(noSishaRes.status, 'UNRESOLVED');
  assert.ok(noSishaRes.detail.reasons.includes(`P2_DECISION_NOT_ACTIVE:${DK.SUP_SISHA}`));
});

test('createSupGrpHook matches evalSupGrpCohost across all 6 clean Tier-1 K units & p2PendingOutcome enforces P2_DECISION_NOT_LISTED and attribution propagation', () => {
  const cache = createChartCastCache();
  const kDoc = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'docs/engineering/release-preparation/supporting-wave10-tier1-readiness/tier1-supgrp-batch-k.v1.json'), 'utf8'),
  );
  assert.equal(kDoc.candidates.length, 6);

  const simActive = activeDecisions(createSimulatedAdoption({
    decisions: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_GRP, DK.SUP_JI],
  }));

  for (const c of kDoc.candidates) {
    const pred = c.conditionsAndExceptions.p2Unit.predicate;
    const grpLeaf = pred.items.find((n) => n.op === 'supgrp_cohost');
    assert.ok(grpLeaf, `${c.unitId} missing supgrp_cohost leaf`);
    const unit = { unitId: c.unitId, starId: c.starId, source: c.sourceProvenance.sourceFamily, condition: pred, exclusion: null, statement: { clause: c.sourceProvenance.clause } };
    const hook = createSupGrpHook({ unit, active: simActive });

    for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
      const { chart } = cache.cast(ctrl.input);
      const pal = chart.palaces.find((p) => p.functionId === grpLeaf.target);
      const direct = evalSupGrpCohost({
        stars: grpLeaf.stars,
        hostStars: starSet(pal),
        target: grpLeaf.target,
        hostStarId: c.starId,
        active: simActive,
      });
      const res = hook(grpLeaf, 'condition', '$.items[1]', { normalized: { palaces: chart.palaces } });
      assert.equal(res.detail.contract, 'MDC-SUPGRP/1');
      assert.equal(res.status, direct.result, `${c.unitId}:${ctrlKey}`);
    }
  }

  // Barred pairs stay UNRESOLVED (BARRED_COHOST_PAIR), and mismatched host gets HOST_NOT_IN_GROUP_PAIR
  for (const barredStars of [['thien_khoi', 'thien_viet'], ['kinh_duong', 'da_la']]) {
    const grpHook = createSupGrpHook({ unit: { starId: barredStars[0] }, active: simActive });
    const barred = grpHook(
      { op: 'supgrp_cohost', target: 'quan_loc', stars: barredStars },
      'condition',
      '$',
      { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [{ starId: barredStars[0] }, { starId: barredStars[1] }] }] } },
    );
    assert.equal(barred.status, 'UNRESOLVED');
    assert.deepEqual(barred.detail.reasons, ['BARRED_COHOST_PAIR']);
  }
  const wrongHostGrpHook = createSupGrpHook({ unit: { starId: 'thien_khoi' }, active: simActive });
  const wrongHost = wrongHostGrpHook(
    { op: 'supgrp_cohost', target: 'quan_loc', stars: ['kinh_duong', 'da_la'] },
    'condition',
    '$',
    { normalized: { palaces: [{ functionId: 'quan_loc', branchId: 1, stars: [{ starId: 'kinh_duong' }, { starId: 'da_la' }] }] } },
  );
  assert.equal(wrongHost.status, 'UNRESOLVED');
  assert.deepEqual(wrongHost.detail.reasons, ['HOST_NOT_IN_GROUP_PAIR']);

  // Missing pendingDecisions key for native SUPSET/SUPGRP leaf fails closed with P2_DECISION_NOT_LISTED
  const supsetMissingPending = p2PendingOutcome(
    {
      unit: {
        starId: 'loc_ton',
        source: 'J2',
        condition: { op: 'and', items: [{ op: 'supset_ji', target: 'quan_loc', mode: 'condition' }] },
        exclusion: null,
        statement: { clause: '祿存' },
      },
      pendingDecisions: [DK.SUP_ZONE],
    },
    ctxOf([DK.SUP_ZONE, DK.SUP_JI]),
    { baseline: () => baselineClosedRow([DK.SUP_ZONE]), overlay: () => baseRow('APPLIES', [DK.SUP_ZONE]) },
  );
  assert.equal(supsetMissingPending.result, 'UNRESOLVED');
  assert.ok(supsetMissingPending.domainContracts.reasons.includes(`P2_DECISION_NOT_LISTED:${DK.SUP_JI}`));

  const supgrpMissingPending = p2PendingOutcome(
    {
      unit: {
        starId: 'thien_khoc',
        source: 'J1',
        condition: { op: 'supgrp_cohost', target: 'menh', stars: ['thien_khoc', 'thien_hu'] },
        exclusion: null,
        statement: { clause: '哭虛' },
      },
      pendingDecisions: [DK.SUP_ZONE],
    },
    ctxOf([DK.SUP_ZONE, DK.SUP_GRP]),
    { baseline: () => baselineClosedRow([DK.SUP_ZONE]), overlay: () => baseRow('APPLIES', [DK.SUP_ZONE]) },
  );
  assert.equal(supgrpMissingPending.result, 'UNRESOLVED');
  assert.ok(supgrpMissingPending.domainContracts.reasons.includes(`P2_DECISION_NOT_LISTED:${DK.SUP_GRP}`));

  // Attribution propagation for both SUPSET and SUPGRP + tolerance for expanded AST without native leaves
  let hookPassed = null;
  const supSetLift = p2PendingOutcome(
    {
      unit: {
        starId: 'loc_ton',
        source: 'J2',
        condition: { op: 'supset_ji', target: 'quan_loc', mode: 'condition' },
        exclusion: null,
        statement: { clause: '祿存' },
      },
      pendingDecisions: [DK.SUP_JI, DK.SUP_ZONE],
    },
    ctxOf([DK.SUP_JI, DK.SUP_ZONE]),
    {
      baseline: null,
      overlay: (h) => {
        hookPassed = h;
        return baseRow('APPLIES', [DK.SUP_JI, DK.SUP_ZONE], [
          { status: 'MATCH', contract: { contract: 'MDC-SUPSET/1', state: 'MATCH', attribution: { kind: 'ji', hostStarId: 'loc_ton', matchedStars: ['ta_phu'] } } },
        ]);
      },
    },
  );
  assert.equal(typeof hookPassed, 'function');
  assert.equal(supSetLift.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(supSetLift.domainContracts.lifted, true);
  assert.equal(supSetLift.domainContracts.attribution.leaves[0].kind, 'ji');

  // Expanded AST listing SUP_JI/SUP_GRP in pendingDecisions without native supset/supgrp leaves does NOT trigger P2_DECISION_NOT_USED
  const expandedOk = p2PendingOutcome(
    {
      unit: {
        starId: 'da_la',
        source: 'J2',
        condition: { op: 'star_present', target: 'phuc_duc', starId: 'da_la' },
        exclusion: null,
        statement: { clause: '陀羅' },
      },
      pendingDecisions: [DK.SUP_JI, DK.SUP_GRP, DK.SUP_ZONE],
    },
    ctxOf([DK.SUP_JI, DK.SUP_GRP, DK.SUP_ZONE]),
    { baseline: null, overlay: () => baseRow('APPLIES', [DK.SUP_JI, DK.SUP_GRP, DK.SUP_ZONE]) },
  );
  assert.equal(expandedOk.result, 'APPLIES_UNDER_CONVENTION');
});
