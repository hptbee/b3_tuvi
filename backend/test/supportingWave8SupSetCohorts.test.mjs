import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { SUPSET_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/supSet.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J2:\d+|\bdòng \d+\b/;

test('All 17 MDC-SUPSET/1 prepared cohorts are NOT_REGISTERED, clean across all 8 editorial fields, fail closed without SUPSET, and evaluate accurately under live AUTHORITY_V2', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.count, 17);
  assert.equal(pkg.cohorts.length, 17);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const k of [
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    SUPSET_DECISION_KEYS.SUP_JI,
    SUPSET_DECISION_KEYS.SUP_SISHA,
    SUPSET_DECISION_KEYS.SUP_SHA,
  ]) {
    assert.equal(liveActive.has(k), true, `${k} expected active in AUTHORITY_V2`);
  }
  for (const k of [DK.SUP_XIANGSHENG]) {
    assert.equal(liveActive.has(k), false, `${k} must stay INERT in AUTHORITY_V2`);
  }
  const closedWithoutSupSet = new Set([...liveActive].filter(
    (k) => ![SUPSET_DECISION_KEYS.SUP_JI, SUPSET_DECISION_KEYS.SUP_SISHA, SUPSET_DECISION_KEYS.SUP_SHA].includes(k),
  ));

  let totalControls = 0;
  for (const c of pkg.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    const expectedEncodeStatus = c.tier === 'SUPSET_EXTRA_UNRESOLVED'
      ? 'PARTIAL_EXTRA_OPERANDS_UNRESOLVED'
      : 'READY_PENDING_DECISION';
    assert.equal(c.p2Unit?.encodeStatus, expectedEncodeStatus, `${c.unitId} unexpected encodeStatus`);
    assert.ok(Array.isArray(c.p2Unit?.requiredDecisions) && c.p2Unit.requiredDecisions.length > 0);
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);

    assert.ok(c.editorial && Array.isArray(c.editorial.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const p of c.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs must have no internal code`);
    }
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(typeof c.editorial[field], 'string', `${c.unitId} missing editorial.${field}`);
      assert.ok(c.editorial[field].trim().length > 0, `${c.unitId} empty editorial.${field}`);
      assert.equal(HAN_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no internal code`);
    }

    if (c.palace === 'phu_mau' || c.palace === 'tu_tuc') {
      assert.equal(
        sectionNoticeProblem({ palace: c.palace, relationNoticeVi: c.editorial.relationNoticeVi }),
        null,
        `${c.unitId} failed sectionNoticeProblem check`,
      );
    }

    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      totalControls += 1;
      const chart = normalizedChartCastOf(ctrl.input).chart;
      const closedRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: closedWithoutSupSet });
      assert.equal(closedRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must fail closed without MDC-SUPSET/1`);
      const liveUnlocked = c.p2Unit.requiredDecisions.every((d) => liveActive.has(d));
      const liveRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: liveActive });
      assert.equal(
        liveRes.status,
        liveUnlocked ? c.expectedStatuses[ctrlKey] : 'UNRESOLVED',
        `${c.unitId} [${ctrlKey}] live status mismatch`,
      );
    }
  }
  assert.equal(totalControls, 60);

  const ltDt4 = pkg.cohorts.find((c) => c.unitId === 'P2:loc_ton:dien_trach:4');
  assert.equal(ltDt4?.supersedes, 'P2:loc_ton:dien_trach:1');
  assert.equal(ltDt4?.valence, 'FAVOURABLE');

  for (const id of ['P2:kinh_duong:tat_ach:1', 'P2:da_la:dien_trach:1', 'P2:linh_tinh:phuc_duc:1']) {
    const c = pkg.cohorts.find((x) => x.unitId === id);
    assert.equal(c?.clauseMode, 'ADVERSE_BASE_SOFTENED_BY_JI', `${id} missing clauseMode`);
    assert.equal(c?.softeningTailSpec?.supEx1Applicable, false, `${id} must mark supEx1Applicable: false`);
    assert.equal(c?.p2Unit?.clauseMode, 'ADVERSE_BASE_SOFTENED_BY_JI', `${id} p2Unit missing clauseMode`);
    assert.equal(c?.p2Unit?.requiredDecisions.includes(DK.SUP_EX1), false, `${id} must not bind SUP-EX1`);
    const jiLeaf = c.p2Unit.predicate.items.find((i) => i.op === 'supset_ji');
    assert.equal(jiLeaf?.mode, 'softening', `${id} supset_ji must use mode: 'softening'`);
  }
});

test('Simulating active MDC-SUPSET/1 and MDC-SUPCTX/1 gates matches all 60 ENGINE_CAST controls and geometry metadata', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supset-prepared/supset-prepared-cohorts.json');
  const simActive = new Set([
    DK.SUP_EX1,
    DK.SUP_ZONE,
    DK.SUP_SOLO,
    SUPSET_DECISION_KEYS.SUP_JI,
    SUPSET_DECISION_KEYS.SUP_SISHA,
    SUPSET_DECISION_KEYS.SUP_SHA,
  ]);
  const supCtxOnly = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);

  for (const c of pkg.cohorts) {
    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      const chart = normalizedChartCastOf(ctrl.input).chart;
      const pal = chart.palaces.find((p) => p.functionId === c.palace);
      assert.ok(pal, `${c.unitId} [${ctrlKey}] missing palace ${c.palace}`);
      assert.equal(pal.branchId, ctrl.branchId, `${c.unitId} [${ctrlKey}] branchId mismatch`);
      const stars = new Set(pal.stars.map((s) => s.starId));
      assert.equal(stars.has(c.starId), ctrl.hostPresent, `${c.unitId} [${ctrlKey}] hostPresent mismatch`);
      assert.deepEqual([...stars].sort(), [...ctrl.palaceStars].sort(), `${c.unitId} [${ctrlKey}] palaceStars mismatch`);

      // Must fail closed if only MDC-SUPCTX/1 is active without MDC-SUPSET/1
      const ctxOnlyRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: supCtxOnly });
      assert.equal(ctxOnlyRes.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must stay UNRESOLVED without MDC-SUPSET/1`);

      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: simActive });
      assert.equal(
        simRes.status,
        c.expectedStatuses[ctrlKey],
        `${c.unitId} [${ctrlKey}] expected ${c.expectedStatuses[ctrlKey]}, got ${simRes.status} (${simRes.reasons?.join(',')})`,
      );
      if (ctrlKey === 'widerArmUnresolved') {
        const expectedReason = c.unitId === 'P2:thien_ma:phu_the:1' ? 'SHA_WIDER_ARM_UNRESOLVED' : 'JI_WIDER_ARM_UNRESOLVED';
        assert.deepEqual(simRes.reasons, [expectedReason], `${c.unitId} [${ctrlKey}] expected ${expectedReason}`);
        assert.ok(Array.isArray(simRes.disclosedWiderArm) && simRes.disclosedWiderArm.length > 0, `${c.unitId} [${ctrlKey}] missing disclosedWiderArm`);
      }
      if (c.unitId === 'P2:thien_ma:phu_the:1' && ctrlKey === 'oppositeUnresolved') {
        assert.deepEqual(simRes.reasons, ['OUTSIDE_HOST_PALACE_UNRESOLVED']);
      }
      if (c.clauseMode === 'ADVERSE_BASE_SOFTENED_BY_JI' && ctrlKey === 'exclusion') {
        assert.deepEqual(simRes.reasons, ['SUPSET_SOFTENING_TAIL_IN_HOST']);
      }
    }
  }
});
