import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CONTRACTS, DK, SUPPORTING_REACHABLE_DECISION_KEYS, P2_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadSourceProfiles } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';
import { makeLeafContext } from '../src/knowledge/semantics/contextualLeaves.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  SUPBR_CONTRACT,
  SUPBR_CONTRACT_STARS,
  KINH_DUONG_IMPOSSIBLE_BRANCHES,
  DA_LA_IMPOSSIBLE_BRANCHES,
  loadSupportingBrightnessProfile,
  supBrProfilePinProblem,
  checkSupBrGate,
  checkSupportingDualGates,
  evaluateSupBrLeaf,
} from '../src/knowledge/semantics/domainContracts/supBr.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const profilePath = path.join(root, 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json');

test('MDC-SUPBR/1 is active via OD-SUP-TIER1-01, isolated from MDC-P2BR/1 and major loadSourceProfiles()', () => {
  const c = CONTRACTS.find((x) => x.id === SUPBR_CONTRACT);
  assert.ok(c);
  assert.equal(c.decisionId, 'SUP-BR-DFR/1');
  assert.ok(SUPPORTING_REACHABLE_DECISION_KEYS.includes(DK.SUP_BR));
  assert.ok(!P2_REACHABLE_DECISION_KEYS.includes(DK.SUP_BR));
  assert.deepEqual(SUPBR_CONTRACT_STARS, ['van_khuc', 'kinh_duong', 'da_la']);

  // Major-star loadSourceProfiles() must remain completely unaffected.
  const majorProfiles = loadSourceProfiles();
  assert.equal(Object.hasOwn(majorProfiles, 'supbr-j2-wave3'), false);

  // Published AUTHORITY_V2 activates MDC-SUPBR/1 after OD-SUP-TIER1-01 PR 2 base move.
  const cap = loadPublishedDomainAuthority(root);
  const active = activeDecisions(cap);
  assert.equal(active.has(DK.SUP_BR), true);

  // Default contextualLeaves.js fails closed on brightness leaves.
  const cast = normalizedChartCastOf({ day: 1, month: 1, year: 1984, hour: 2, gender: 1, name: '' });
  const { ctx, details } = makeLeafContext(cast.chart);
  const res = ctx.resolvers.brightness({ op: 'brightness', star: 'van_khuc', target: 'thien_di', grades: ['M'] }, {});
  assert.equal(res, 'UNRESOLVED');
  assert.equal(details[0].code, 'BRIGHTNESS_UNAPPROVED');
});

test('supbr-j2-wave3 v1 validates, matches pin, and evaluates all supported J2 branches & impossible geometry', () => {
  const profile = loadSupportingBrightnessProfile(profilePath);
  assert.equal(supBrProfilePinProblem(profile), null);
  const active = new Set([DK.SUP_BR]);

  // Tampered hash fails closed
  const tampered = { ...profile, contentSha256: '0'.repeat(64) };
  assert.equal(supBrProfilePinProblem(tampered), 'PROFILE_HASH_MISMATCH');
  assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 6, grades: ['入廟'], profile: tampered, active }).status, 'UNRESOLVED');

  // Unadopted (empty active) fails closed
  const unapproved = evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 6, grades: ['入廟'], profile, active: new Set() });
  assert.equal(unapproved.status, 'UNRESOLVED');
  assert.deepEqual(unapproved.detail.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`]);

  // MDC-P2BR/1 never activates MDC-SUPBR/1
  const p2brOnly = evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 6, grades: ['入廟'], profile, active: new Set([DK.P2_BR]) });
  assert.equal(p2brOnly.status, 'UNRESOLVED');

  // Văn Khúc 12-branch J2 partition
  for (const b of [2, 6, 10]) assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: b, grades: ['入廟'], profile, active }).status, 'MATCH');
  for (const b of [4, 8, 12]) assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: b, grades: ['旺地'], profile, active }).status, 'MATCH');
  for (const b of [1, 5, 9]) {
    assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: b, grades: ['入廟', '旺地'], profile, active }).status, 'NO_MATCH');
    assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: b, grades: ['得地'], profile, active }).status, 'MATCH');
  }
  assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 3, grades: ['和平'], profile, active }).status, 'MATCH');
  for (const b of [7, 11]) assert.equal(evaluateSupBrLeaf({ starId: 'van_khuc', branchId: b, grades: ['陷地'], profile, active }).status, 'MATCH');

  // Kình Dương: 8 reachable vs 4 impossible (寅=3, 巳=6, 申=9, 亥=12)
  for (const b of [2, 5, 8, 11]) assert.equal(evaluateSupBrLeaf({ starId: 'kinh_duong', branchId: b, grades: ['入廟'], profile, active }).status, 'MATCH');
  for (const b of [1, 4, 7, 10]) assert.equal(evaluateSupBrLeaf({ starId: 'kinh_duong', branchId: b, grades: ['陷地'], profile, active }).status, 'MATCH');
  for (const b of KINH_DUONG_IMPOSSIBLE_BRANCHES) {
    const r = evaluateSupBrLeaf({ starId: 'kinh_duong', branchId: b, grades: ['入廟'], profile, active });
    assert.equal(r.status, 'UNRESOLVED');
    assert.deepEqual(r.detail.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG']);
  }

  // Đà La: 8 reachable vs 4 impossible (子=1, 卯=4, 午=7, 酉=10)
  for (const b of [2, 5, 8, 11]) assert.equal(evaluateSupBrLeaf({ starId: 'da_la', branchId: b, grades: ['入廟'], profile, active }).status, 'MATCH');
  for (const b of [3, 6, 9, 12]) assert.equal(evaluateSupBrLeaf({ starId: 'da_la', branchId: b, grades: ['陷地'], profile, active }).status, 'MATCH');
  for (const b of DA_LA_IMPOSSIBLE_BRANCHES) {
    const r = evaluateSupBrLeaf({ starId: 'da_la', branchId: b, grades: ['入廟'], profile, active });
    assert.equal(r.status, 'UNRESOLVED');
    assert.deepEqual(r.detail.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG']);
  }

  // Unmapped token (閑宮 at J2:459) and out-of-contract stars fail closed
  const xian = evaluateSupBrLeaf({ starId: 'kinh_duong', branchId: 1, grades: ['入廟'], rawToken: '閑宮', profile, active });
  assert.equal(xian.status, 'UNRESOLVED');
  assert.deepEqual(xian.detail.reasons, ['UNMAPPED_BRIGHTNESS_TOKEN']);

  for (const starId of ['van_xuong', 'hoa_tinh', 'tu_vi']) {
    const out = evaluateSupBrLeaf({ starId, branchId: 1, grades: ['入廟'], profile, active });
    assert.equal(out.status, 'UNRESOLVED');
    assert.deepEqual(out.detail.reasons, ['STAR_NOT_IN_SUPBR_CONTRACT']);
  }
});

test('dual-gate isolation: MDC-SUPBR/1 and MDC-SUPCTX/1 remain independent and fail closed when either is absent', () => {
  const dual = [DK.SUP_BR, DK.SUP_ZONE];
  assert.equal(checkSupportingDualGates(dual, new Set([DK.SUP_BR])).allowed, false);
  assert.equal(checkSupportingDualGates(dual, new Set([DK.SUP_ZONE])).allowed, false);
  assert.equal(checkSupportingDualGates(dual, new Set([DK.SUP_BR, DK.SUP_ZONE])).allowed, true);
  assert.equal(checkSupBrGate([DK.SUP_BR], new Set([DK.SUP_ZONE])).allowed, false);
});

test('real ENGINE_CAST chart witnesses for van_khuc, kinh_duong, and da_la (positive, negative, wrong-palace)', () => {
  const profile = loadSupportingBrightnessProfile(profilePath);
  const active = new Set([DK.SUP_BR]);
  const checkCast = (birth, starId, palaceId, grades, wantStatus) => {
    const { chart } = normalizedChartCastOf({ ...birth, day: 1, month: 1, gender: 1, name: '' });
    const p = chart.palaces.find((x) => x.functionId === palaceId);
    const present = (p?.stars || []).some((s) => (s.id || s.starId) === starId);
    const r = evaluateSupBrLeaf({
      starId,
      branchId: p.branchId,
      grades,
      profile,
      active,
      unit: { source: 'J2' },
      starPresentAtTarget: present,
    });
    assert.equal(r.status, wantStatus);
  };

  // Văn Khúc: 1984 h=2 -> Thiên Di at Tị(6) 入廟; 1984 h=4 -> Tài Bạch at Ngọ(7) 陷地
  checkCast({ year: 1984, hour: 2 }, 'van_khuc', 'thien_di', ['入廟'], 'MATCH');
  checkCast({ year: 1984, hour: 4 }, 'van_khuc', 'tai_bach', ['入廟'], 'NO_MATCH');
  checkCast({ year: 1984, hour: 4 }, 'van_khuc', 'tai_bach', ['陷地'], 'MATCH');
  // Wrong palace control
  checkCast({ year: 1984, hour: 2 }, 'van_khuc', 'menh', ['入廟'], 'UNRESOLVED');

  // Kình Dương: 1984 h=0 -> Phụ Mẫu at Sửu(2) 入廟; 1985 h=0 -> Phúc Đức at Mão(4) 陷地
  checkCast({ year: 1984, hour: 0 }, 'kinh_duong', 'phu_mau', ['入廟'], 'MATCH');
  checkCast({ year: 1985, hour: 0 }, 'kinh_duong', 'phuc_duc', ['入廟'], 'NO_MATCH');
  checkCast({ year: 1985, hour: 0 }, 'kinh_duong', 'phuc_duc', ['陷地'], 'MATCH');

  // Đà La: 1985 h=0 -> Mệnh at Sửu(2) 入廟; 1984 h=0 -> Huynh Đệ at Hợi(12) 陷地
  checkCast({ year: 1985, hour: 0 }, 'da_la', 'menh', ['陷地'], 'NO_MATCH');
  checkCast({ year: 1984, hour: 0 }, 'da_la', 'huynh_de', ['陷地'], 'MATCH');
});

test('REG-S9-03: brightness leaf enforces J2 source, active gate before host-absent, and star vs starId schema', () => {
  const chart = {
    palaces: [
      { functionId: 'quan_loc', branchId: 5, stars: [{ starId: 'kinh_duong' }] },
      { functionId: 'thien_di', branchId: 7, stars: [] },
    ],
  };
  const nonJ2 = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_br_nonj2',
      source: 'NON_J2',
      requiredDecisions: [DK.SUP_BR],
      predicate: { op: 'and', items: [{ op: 'brightness', target: 'quan_loc', star: 'kinh_duong', grades: ['廟', '得地', '旺', '平和', '陷'] }] },
    },
    chart,
    active: new Set([DK.SUP_BR]),
  });
  assert.equal(nonJ2.status, 'UNRESOLVED');
  assert.ok(nonJ2.reasons.includes('PROFILE_NOT_BOUND'));

  const inactiveAbsent = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_br_inactive_absent',
      source: 'J2',
      requiredDecisions: [],
      predicate: { op: 'or', items: [{ op: 'brightness', target: 'thien_di', star: 'kinh_duong', grades: ['廟'] }] },
    },
    chart,
    active: new Set(),
  });
  assert.equal(inactiveAbsent.status, 'UNRESOLVED');

  const wrongKey = evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: 'reg_br_starId_key',
      source: 'J2',
      requiredDecisions: [DK.SUP_BR],
      predicate: { op: 'and', items: [{ op: 'brightness', target: 'quan_loc', starId: 'kinh_duong', grades: ['廟'] }] },
    },
    chart,
    active: new Set([DK.SUP_BR]),
  });
  assert.equal(wrongKey.status, 'UNRESOLVED');
});

test('REG-S9-07: evaluateSupBrLeaf rejects non-array grades and isolates out-of-scope stars', () => {
  const profile = loadSupportingBrightnessProfile();
  const active = new Set([DK.SUP_BR]);
  const unit = { source: 'J2' };
  for (const starId of ['hoa_tinh', 'linh_tinh', 'ta_phu', 'tu_vi']) {
    const r = evaluateSupBrLeaf({ starId, branchId: 3, grades: ['廟'], profile, active, unit, starPresentAtTarget: true });
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.detail.reasons.includes('STAR_NOT_IN_SUPBR_CONTRACT'));
  }
  for (const badGrades of ['廟', '得地', null, undefined, []]) {
    const r = evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 1, grades: badGrades, profile, active, unit, starPresentAtTarget: true });
    assert.equal(r.status, 'UNRESOLVED');
    assert.ok(r.detail.reasons.includes('UNSUPPORTED_LEAF_ENCODING'));
  }
});
