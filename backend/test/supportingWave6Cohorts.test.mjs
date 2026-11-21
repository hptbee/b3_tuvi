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

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J2:\d+|\bdòng \d+\b/;

test('All 13 SUPCTX + 7 SUPBR prepared cohorts are NOT_REGISTERED, clean across all 8 editorial fields, and fail closed under AUTHORITY_V2', () => {
  const supctx = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json');
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');

  assert.equal(supctx.registeredInV3Release, false);
  assert.equal(supbr.registeredInV3Release, false);
  assert.equal(supctx.count, 13);
  assert.equal(supctx.cohorts.length, 13);
  assert.ok(supctx.about.includes('13') && supctx.about.includes('12 cells'), 'supctx.about must describe 13 cohorts across 12 cells');
  assert.equal(supbr.cohorts.length, 7);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const k of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]) {
    assert.equal(liveActive.has(k), true, `${k} expected active in live AUTHORITY_V2`);
  }
  assert.equal(liveActive.has(DK.SUP_BR), false, `${DK.SUP_BR} must stay INERT in AUTHORITY_V2`);
  assert.equal(liveActive.has(DK.SUP_XIANGSHENG), false, `${DK.SUP_XIANGSHENG} must stay INERT in AUTHORITY_V2`);

  for (const c of [...supctx.cohorts, ...supbr.cohorts]) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.ok(c.editorial && Array.isArray(c.editorial.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const p of c.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs must have no internal codes`);
    }
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(typeof c.editorial[field], 'string', `${c.unitId} missing editorial.${field}`);
      assert.ok(c.editorial[field].trim().length > 0, `${c.unitId} empty editorial.${field}`);
      assert.equal(HAN_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no internal code`);
    }
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);
    assert.equal(c.p2Unit?.encodeStatus, 'READY_PENDING_DECISION');
    assert.ok(Array.isArray(c.p2Unit?.requiredDecisions) && c.p2Unit.requiredDecisions.length > 0);

    const unlocked = c.p2Unit.requiredDecisions.every((d) => liveActive.has(d));
    const posInput = c.engineCastControls.positive.input ?? c.engineCastControls.positive;
    const posChart = normalizedChartCastOf(posInput).chart;
    const res = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: liveActive });
    assert.equal(res.status, unlocked ? 'MATCH' : 'UNRESOLVED', `${c.unitId} live AUTHORITY_V2 mismatch`);
  }

  const phuMau = supctx.cohorts.find(c => c.unitId === 'P2:loc_ton:phu_mau:1');
  assert.equal(sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: phuMau.editorial.relationNoticeVi }), null);

  for (const id of ['P2:ta_phu:thien_di:1', 'P2:huu_bat:thien_di:1']) {
    const c = supctx.cohorts.find(x => x.unitId === id);
    assert.equal(c.editorial.relationNoticeVi.includes('quyển 3'), false);
  }

  const ltDt2 = supctx.cohorts.find(c => c.unitId === 'P2:loc_ton:dien_trach:2');
  const ltDt3 = supctx.cohorts.find(c => c.unitId === 'P2:loc_ton:dien_trach:3');
  assert.equal(ltDt2?.supersedes, 'P2:loc_ton:dien_trach:1');
  assert.equal(ltDt2?.valence, 'FAVOURABLE');
  assert.equal(ltDt3?.supersedes, 'P2:loc_ton:dien_trach:1');
  assert.equal(ltDt3?.valence, 'UNFAVOURABLE');

  for (const id of ['P2:loc_ton:phuc_duc:1', 'P2:huu_bat:phuc_duc:1', 'P2:ta_phu:tat_ach:1', 'P2:huu_bat:tat_ach:1']) {
    const c = supctx.cohorts.find(x => x.unitId === id);
    const zt = c.p2Unit.predicate.items.find(i => i.op === 'supctx_zone_tail');
    assert.equal(zt?.verb, 'kien', `${id} 見/見…湊 tail must use verb 'kien'`);
  }
  for (const id of ['P2:ta_phu:huynh_de:1', 'P2:huu_bat:huynh_de:1']) {
    const c = supctx.cohorts.find(x => x.unitId === id);
    assert.ok(Array.isArray(c.disclosedUnresolvedBranches) && c.disclosedUnresolvedBranches.length >= 2, `${id} missing disclosedUnresolvedBranches`);
  }
});

test('Simulating active MDC-SUPCTX/1 and MDC-SUPBR/1 gates evaluates positive/negative controls and enforces dual-gate isolation', () => {
  const supctx = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json');
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');

  const allKeys = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR]);
  const supCtxOnly = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  const supBrOnly = new Set([DK.SUP_BR]);

  const multiLimbIds = new Set([
    'P2:kinh_duong:tai_bach:1',
    'P2:kinh_duong:no_boc:1',
    'P2:kinh_duong:dien_trach:1',
    'P2:da_la:tai_bach:1',
    'P2:van_khuc:no_boc:1',
    'P2:van_khuc:quan_loc:1',
  ]);

  for (const c of [...supctx.cohorts, ...supbr.cohorts]) {
    const negInput = c.engineCastControls.negative.input ?? c.engineCastControls.negative;
    const negChart = normalizedChartCastOf(negInput).chart;
    if (multiLimbIds.has(c.unitId)) {
      const limb1Brightness = {
        op: 'brightness',
        target: c.palace,
        star: c.starId,
        grades: c.unitId === 'P2:da_la:tai_bach:1' ? ['陷地'] : ['入廟', '旺地'],
      };
      const limb1Only = {
        ...c.p2Unit,
        predicate: {
          op: 'and',
          items: [limb1Brightness, ...c.p2Unit.predicate.items.filter(i => i.op !== 'or')],
        },
      };
      const negLimb1 = evaluateSupportingPendingUnit({ p2Unit: limb1Only, chart: negChart, active: allKeys });
      assert.equal(negLimb1.status, 'NO_MATCH', `${c.unitId} negative control must not match limb 1 (got ${negLimb1.status})`);
    } else {
      const negRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: negChart, active: allKeys });
      assert.equal(negRes.status, 'NO_MATCH', `${c.unitId} negative control should evaluate NO_MATCH`);
    }
  }

  // Dual-gated cohorts must fail closed when only one of SUPBR or SUPCTX is active
  for (const c of supbr.cohorts.filter(x => x.tier === 'DUAL_SUPBR_SUPCTX')) {
    const posInput = c.engineCastControls.positive.input ?? c.engineCastControls.positive;
    const posChart = normalizedChartCastOf(posInput).chart;
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: supBrOnly }).status, 'UNRESOLVED');
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: supCtxOnly }).status, 'UNRESOLVED');
    const full = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: allKeys });
    assert.equal(full.status, 'MATCH', `${c.unitId} positive control should evaluate MATCH when both gates active`);
  }

  // SUPBR-only cohorts evaluate MATCH with SUP_BR alone
  for (const c of supbr.cohorts.filter(x => x.tier === 'SUPBR_ONLY_READY')) {
    const posInput = c.engineCastControls.positive.input ?? c.engineCastControls.positive;
    const posChart = normalizedChartCastOf(posInput).chart;
    const res = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: supBrOnly });
    assert.equal(res.status, 'MATCH', `${c.unitId} positive control should evaluate MATCH with SUP_BR`);
  }
});
