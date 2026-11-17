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
import { SUPGRP_DECISION_KEY, SUPGRP_ALLOWED_PAIRS, SUPGRP_NEVER_COHOST_PAIRS } from '../src/knowledge/semantics/domainContracts/supGrp.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J2:\d+|\bdòng \d+\b/;

test('4 standalone MDC-SUPGRP/1 Khoc-Hu cohorts are NOT_REGISTERED, complete, and fail closed under AUTHORITY_V2', () => {
  const doc = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.cohorts.length, 4);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  assert.equal(liveActive.has(SUPGRP_DECISION_KEY), false);

  for (const c of doc.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.ok(Array.isArray(c.editorial?.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(typeof c.editorial[field], 'string', `${c.unitId} missing ${field}`);
      assert.ok(c.editorial[field].trim().length > 0, `${c.unitId} empty ${field}`);
      assert.equal(HAN_RE.test(c.editorial[field]), false, `${c.unitId} ${field} has Han`);
      assert.equal(INTERNAL_CODE_RE.test(c.editorial[field]), false, `${c.unitId} ${field} leaks internal code`);
    }
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0);
    assert.equal(c.p2Unit?.encodeStatus, 'READY_PENDING_DECISION');

    const posChart = normalizedChartCastOf(c.engineCastControls.positive.input).chart;
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: liveActive }).status, 'UNRESOLVED');
  }

  for (const c of doc.cohorts.filter(x => x.palace === 'phu_mau')) {
    assert.equal(sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: c.editorial.relationNoticeVi }), null);
  }
});

test('Real ENGINE_CAST co-host geometry: Khoc-Hu / Ta-Huu / Xuong-Khuc / Khong-Kiep co-occupy while Kinh-Da & Khoi-Viet never co-occupy', () => {
  const doc = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json');
  const grpActive = new Set([SUPGRP_DECISION_KEY]);

  for (const c of doc.cohorts) {
    const posChart = normalizedChartCastOf(c.engineCastControls.positive.input).chart;
    const negChart = normalizedChartCastOf(c.engineCastControls.negative.input).chart;
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: grpActive }).status, 'MATCH');
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: negChart, active: grpActive }).status, 'NO_MATCH');
  }

  const cohostObserved = new Set();
  const neverCohostObserved = new Set();
  const pairsToCheck = [
    ['thien_khoc', 'thien_hu'],
    ['ta_phu', 'huu_bat'],
    ['van_xuong', 'van_khuc'],
    ['dia_khong', 'dia_kiep'],
    ['long_tri', 'phuong_cac'],
    ['tam_thai', 'bat_toa'],
  ];

  for (let month = 1; month <= 12; month++) {
    for (let hour = 0; hour < 24; hour += 2) {
      for (const year of [1984, 1985, 1987]) {
        const ch = normalizedChartCastOf({ name: 'g', day: 5, month, year, hour, gender: 'nam' }).chart;
        for (const p of ch.palaces) {
          const stars = new Set(p.stars.map(s => s.starId));
          for (const pair of pairsToCheck) {
            if (pair.every(s => stars.has(s))) cohostObserved.add(pair.join(':'));
          }
          for (const pair of SUPGRP_NEVER_COHOST_PAIRS) {
            if (pair.every(s => stars.has(s))) neverCohostObserved.add(pair.join(':'));
          }
        }
      }
    }
  }

  for (const pair of pairsToCheck) {
    assert.ok(cohostObserved.has(pair.join(':')), `Expected real-chart co-host for ${pair.join(':')}`);
  }
  assert.equal(neverCohostObserved.size, 0, 'Kinh-Da and Khoi-Viet must never co-occupy any palace');
  assert.equal(SUPGRP_ALLOWED_PAIRS.length, 10);

  // Placement-invariant check across all 10 Heavenly Stems (years 1984..1993): Kinh-Da and Khoi-Viet never share a branch
  for (let year = 1984; year <= 1993; year++) {
    const ch = normalizedChartCastOf({ name: 'inv', day: 5, month: 1, year, hour: 0, gender: 'nam' }).chart;
    const branchOf = star => ch.palaces.find(p => p.stars.some(s => s.starId === star))?.branchId;
    const loc = branchOf('loc_ton');
    const kinh = branchOf('kinh_duong');
    const da = branchOf('da_la');
    assert.equal(kinh, ((loc % 12) + 1));
    assert.equal(da, (((loc + 10) % 12) + 1));
    assert.notEqual(kinh, da);
    assert.notEqual(branchOf('thien_khoi'), branchOf('thien_viet'));
  }
});
