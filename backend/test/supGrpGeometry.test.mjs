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
import {
  SUPGRP_DECISION_KEY,
  SUPGRP_ALLOWED_PAIRS,
  SUPGRP_REACHABLE_COHOST_PAIRS,
  SUPGRP_FIXED_TRINE_ONLY_PAIRS,
  SUPGRP_NEVER_COHOST_PAIRS,
} from '../src/knowledge/semantics/domainContracts/supGrp.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J2:\d+|\bdòng \d+\b/;

test('4 standalone MDC-SUPGRP/1 Khoc-Hu cohorts are NOT_REGISTERED, active under AUTHORITY_V2, and fail closed when missing SUP-GRP', () => {
  const doc = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.cohorts.length, 4);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  assert.equal(liveActive.has(SUPGRP_DECISION_KEY), true);
  const closedWithoutSupGrp = new Set([...liveActive].filter((k) => k !== SUPGRP_DECISION_KEY));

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
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: closedWithoutSupGrp }).status, 'UNRESOLVED');
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: posChart, active: liveActive }).status, 'MATCH');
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

  assert.ok(doc.supplementalNegativeControls, 'supgrp-prepared-cohorts must carry supplementalNegativeControls');
  const liveActive = activeDecisions(loadPublishedDomainAuthority(ROOT));
  const closedWithoutSupGrp = new Set([...liveActive].filter((k) => k !== SUPGRP_DECISION_KEY));
  let supNegCount = 0;
  for (const c of doc.cohorts) {
    const extra = doc.supplementalNegativeControls[c.unitId];
    assert.ok(extra, `missing supplementalNegativeControls for ${c.unitId}`);
    for (const [k, ctrl] of Object.entries(extra)) {
      supNegCount += 1;
      const ch = normalizedChartCastOf(ctrl.input).chart;
      assert.equal(evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: ch, active: closedWithoutSupGrp }).status, 'UNRESOLVED');
      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: ch, active: grpActive });
      assert.equal(simRes.status, ctrl.verifiedSimStatus, `${c.unitId} [${k}] sim status mismatch`);
      assert.deepEqual(simRes.reasons, ctrl.verifiedSimReasons, `${c.unitId} [${k}] sim reasons mismatch`);
    }
  }
  assert.equal(supNegCount, 8);

  const cohostObserved = new Set();
  const neverCohostObserved = new Set();
  const trineCohostObserved = new Set();
  const minTrineDist = new Map(SUPGRP_FIXED_TRINE_ONLY_PAIRS.map(p => [p.join(':'), 12]));

  // Sweep across years 1984..1995 (10 stems + 12 branches), days [2, 5, 8], months 1..12, even hours 0..22
  for (const year of [1984, 1985, 1986, 1987, 1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995]) {
    for (const day of [2, 5, 8]) {
      for (let month = 1; month <= 12; month++) {
        for (let hour = 0; hour < 24; hour += 2) {
          if (day !== 5 && !(year === 1984 && month === 1)) continue;
          const ch = normalizedChartCastOf({ name: 'g', day, month, year, hour, gender: 'nam' }).chart;
          const branchOf = new Map();
          for (const p of ch.palaces) {
            const stars = new Set(p.stars.map(s => s.starId));
            for (const s of stars) branchOf.set(s, p.branchId);
            for (const pair of SUPGRP_REACHABLE_COHOST_PAIRS) {
              if (pair.every(s => stars.has(s))) cohostObserved.add(pair.join(':'));
            }
            for (const pair of SUPGRP_FIXED_TRINE_ONLY_PAIRS) {
              if (pair.every(s => stars.has(s))) trineCohostObserved.add(pair.join(':'));
            }
            for (const pair of SUPGRP_NEVER_COHOST_PAIRS) {
              if (pair.every(s => stars.has(s))) neverCohostObserved.add(pair.join(':'));
            }
          }
          for (const pair of SUPGRP_FIXED_TRINE_ONLY_PAIRS) {
            const b1 = branchOf.get(pair[0]);
            const b2 = branchOf.get(pair[1]);
            if (b1 && b2) {
              const raw = Math.abs(b1 - b2);
              const d = Math.min(raw, 12 - raw);
              if (d < minTrineDist.get(pair.join(':'))) minTrineDist.set(pair.join(':'), d);
            }
          }
        }
      }
    }
  }

  for (const pair of SUPGRP_REACHABLE_COHOST_PAIRS) {
    assert.ok(cohostObserved.has(pair.join(':')), `Expected real-chart co-host for ${pair.join(':')}`);
  }
  assert.equal(trineCohostObserved.size, 0, 'Thai Phu-Phong Cao and Co Than-Qua Tu must never co-occupy any palace');
  for (const pair of SUPGRP_FIXED_TRINE_ONLY_PAIRS) {
    assert.equal(minTrineDist.get(pair.join(':')), 4, `Expected fixed trine distance 4 for ${pair.join(':')}`);
  }
  assert.equal(neverCohostObserved.size, 0, 'Kinh-Da and Khoi-Viet must never co-occupy any palace');
  assert.equal(SUPGRP_REACHABLE_COHOST_PAIRS.length, 8);
  assert.equal(SUPGRP_FIXED_TRINE_ONLY_PAIRS.length, 2);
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
