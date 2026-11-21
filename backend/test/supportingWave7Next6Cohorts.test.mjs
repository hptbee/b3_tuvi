import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, J2_604_NOTICE } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J2:\d+|\bdòng \d+\b/;

test('6 additional MDC-SUPCTX/1 Wave 3 cohorts are NOT_REGISTERED, complete, and fail closed under AUTHORITY_V2', () => {
  const doc = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.cohorts.length, 6);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);

  for (const c of doc.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.ok(Array.isArray(c.editorial?.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(typeof c.editorial[field], 'string', `${c.unitId} missing editorial.${field}`);
      assert.ok(c.editorial[field].trim().length > 0, `${c.unitId} empty editorial.${field}`);
      assert.equal(HAN_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no internal contract code`);
    }
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0);
    assert.equal(c.p2Unit?.encodeStatus, 'READY_PENDING_DECISION');

    const unlocked = (c.p2Unit?.requiredDecisions ?? []).every((d) => liveActive.has(d));
    const posChart = normalizedChartCastOf(c.engineCastControls.positive.input).chart;
    assert.equal(
      evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: liveActive }).status,
      unlocked ? 'MATCH' : 'UNRESOLVED',
    );
  }

  for (const id of ['P2:ta_phu:phu_mau:1', 'P2:huu_bat:phu_mau:1']) {
    const c = doc.cohorts.find(x => x.unitId === id);
    assert.equal(sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: c.editorial.relationNoticeVi }), null);
  }
  const tuTuc = doc.cohorts.find(x => x.unitId === 'P2:huu_bat:tu_tuc:1');
  assert.equal(sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi: tuTuc.editorial.relationNoticeVi }), null);
  assert.ok(tuTuc.editorial.relationNoticeVi.includes(J2_604_NOTICE.required));

  for (const id of ['P2:huu_bat:phu_mau:1', 'P2:huu_bat:tu_tuc:1']) {
    const c = doc.cohorts.find(x => x.unitId === id);
    const zt = c.p2Unit.predicate.items.find(i => i.op === 'supctx_zone_tail');
    assert.equal(zt?.verb, 'kien', `${id} 見/見…湊 tail must use verb 'kien'`);
  }
  for (const id of ['P2:ta_phu:phu_mau:1', 'P2:van_xuong:tat_ach:1']) {
    const c = doc.cohorts.find(x => x.unitId === id);
    assert.ok(Array.isArray(c.disclosedUnresolvedBranches) && c.disclosedUnresolvedBranches.length >= 1, `${id} missing disclosedUnresolvedBranches`);
  }
});

test('Simulating active MDC-SUPCTX/1 evaluates all 6 next cohorts cleanly on positive/negative ENGINE_CAST controls', () => {
  const doc = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-next-prepared/supctx-next-6-cohorts.json');
  const supCtxActive = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);

  for (const c of doc.cohorts) {
    const posChart = normalizedChartCastOf(c.engineCastControls.positive.input).chart;
    const negChart = normalizedChartCastOf(c.engineCastControls.negative.input).chart;
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: supCtxActive }).status, 'MATCH', `${c.unitId} positive`);
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: negChart, active: supCtxActive }).status, 'NO_MATCH', `${c.unitId} negative`);
  }
});
