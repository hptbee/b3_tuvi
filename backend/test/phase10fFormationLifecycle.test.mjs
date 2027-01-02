// Phase 10F (P10F-01..04) — Formation Lifecycle Reconciliation, Priority-4 Quan Lộc P3 Formations,
// LUMINARY_KHONG_TAT_ACH Direct-Executor Symmetry, Tuần/Triệt 8-Row Anchor Guard, Order Invariance,
// Polarity Preservation, Recurring Evidence, and Canh/Tân/Nhâm D-3 Disagreement Fail-Closed Suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  P3_FORMATION_UNIT_IDS,
  P3_FORMATION_PEER_STARS,
  validPublicContent,
  rightsWordingIn,
  servedTexts,
  tokenOf
} from '../src/knowledge/v3Release/v3Content.js';
import {
  V3_P3_FORMATION_REGISTRATIONS,
  deriveP3FormationRecords
} from '../src/knowledge/v3Release/v3Inputs.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { publicFormationLifecycleFor } from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import {
  evaluateDynamicFormationLifecycle,
  evaluateChartFormationLifecycles
} from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import { evaluateScope006FormationReadiness } from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { analyzeFormationSet } from '../src/knowledge/semantics/formationsV3/structure.js';
import { resolveD3FiveProfileUnanimousCarrier } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';
import { buildFormationLayerModel } from '../../frontend/src/tuvi/readingLayers.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const readLf = (rel) => {
  const full = path.join(ROOT, rel);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf8').replaceAll('\r\n', '\n') : null;
};
const sha256 = (v) => crypto.createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v), 'utf8').digest('hex');
const cast = (year, month, day, hour, gender = 1) => {
  const out = normalizedChartCastOf({ year, month, day, hour, gender });
  assert.ok(out?.chart, `Failed to cast ${year}-${month}-${day} h=${hour} g=${gender}`);
  return out.chart;
};
const prep = (chart, provenance = { kind: 'ENGINE_CAST' }) => {
  const fullProv = provenance.kind === 'SYNTHETIC_PARTIAL' && !provenance.castStarIds
    ? { ...provenance, castStarIds: [...new Set(chart.palaces.flatMap((p) => p.stars.map((s) => s.starId)))] }
    : provenance;
  const p = prepareFormationChart({ chart, provenance: fullProv });
  assert.equal(p.valid, true, `prepareFormationChart failed: ${JSON.stringify(p.errors ?? p.reason)}`);
  return p.handle;
};

const AUTHORITY = loadPublishedDomainAuthority(ROOT);
assert.ok(AUTHORITY, 'Expected live domain authority capability');
const EXEC = createPublishedP2Executor(ROOT, { capability: AUTHORITY });
const RELEASE_DOC = JSON.parse(readLf('backend/src/knowledge/v3Release/v3-release.v1.json'));

test('P10F-01: all 37 registered P3 formations align across registries, lifecycle metadata, dynamic engine, and strict prose hygiene', () => {
  assert.equal(P3_FORMATION_UNIT_IDS.length, 37);
  assert.equal(V3_P3_FORMATION_REGISTRATIONS.length, 37);

  const records = deriveP3FormationRecords(readLf);
  assert.equal(records.length, 37);

  const sampleChart = cast(1970, 1, 16, 2, 1);
  const sampleHandle = prep(sampleChart);

  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    const pin = V3_P3_FORMATION_REGISTRATIONS[i];
    const uid = rec.definition.unitId;
    assert.equal(uid, pin.unitId);
    assert.equal(validPublicContent(rec.publicContent, uid), true, `validPublicContent failed: ${uid}`);
    assert.equal(rightsWordingIn(rec.publicContent), false, `rightsWordingIn failed: ${uid}`);
    for (const s of servedTexts(rec.publicContent)) {
      assert.deepEqual(personalPredictionHits(s), [], `personalPredictionHits failed: ${uid}`);
      assert.deepEqual(textRegressionReasons(s), [], `textRegressionReasons failed: ${uid}`);
    }
    const staticLc = publicFormationLifecycleFor(pin.definitionId);
    assert.ok(staticLc, `publicFormationLifecycleFor missing: ${pin.definitionId}`);
    const dynLc = evaluateDynamicFormationLifecycle(pin.definitionId, sampleHandle, { sp01MarkerActive: true });
    assert.equal(dynLc.found, true, `evaluateDynamicFormationLifecycle not found: ${pin.definitionId}`);
    assert.equal(dynLc.definitionId, pin.definitionId);
  }

  const hygiene = evaluateV3ProseHygiene({
    candidates: records.map((r) => ({
      candidateId: r.starId,
      publication: 'released',
      contentDigest: r.contentDigest,
      publicContent: r.publicContent
    }))
  }, { strict: true });
  assert.equal(hygiene.offenders.length, 0, `Hygiene offenders: ${JSON.stringify(hygiene.offenders)}`);
});

test('P10F-01: P3:formation:tai_loc_giap_ma:1 is legitimately RELEASED under Scope-009 Carbon High editorial approval', () => {
  const cid = tokenOf('P3:formation:tai_loc_giap_ma:1');
  const item = RELEASE_DOC.candidates.find((c) => c.candidateId === cid);
  assert.ok(item, 'tai_loc_giap_ma:1 must be registered in v3-release.v1.json');
  assert.equal(item.publication, 'released');
  assert.ok(item.publicContent);
  assert.equal(item.contentDigest, '5bac434b5dee255daad9133703136018b1f1553dfa7701417c63e7d080469917');
});

test('P10F-01 / P10F-04: Priority-4 quan_loc P3 formations fire on Tết 2027 witnesses, miss on adjacent near-misses, keep thai_am-only peer stars, and never overlap Mệnh anchors', () => {
  assert.deepEqual(P3_FORMATION_PEER_STARS['P3:formation:minh_chau_xuat_hai_quan_loc:1'], ['thai_am']);
  assert.deepEqual(P3_FORMATION_PEER_STARS['P3:formation:nguyet_lang_thien_mon_quan_loc:1'], ['thai_am']);

  const fd06Pos = cast(2027, 1, 31, 9, 1);
  const fd06Near = cast(2027, 1, 31, 11, 1);
  const fd04Pos = cast(2027, 1, 30, 11, 1);
  const fd04Near = cast(2027, 1, 30, 13, 1);
  const menhFd06Pos = cast(1970, 1, 16, 2, 1);

  const r06Pos = EXEC(fd06Pos, 'P3:formation:minh_chau_xuat_hai_quan_loc:1', 'COMPUTED', { underDecision: true });
  assert.equal(r06Pos?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(r06Pos?.formationAttachment?.matchedAnchor, 'quan_loc');
  assert.equal(EXEC(fd06Pos, 'P3:formation:minh_chau_xuat_hai:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  assert.equal(EXEC(fd06Pos, 'P3:formation:nguyet_lang_thien_mon_quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  assert.equal(EXEC(fd06Near, 'P3:formation:minh_chau_xuat_hai_quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');

  const r04Pos = EXEC(fd04Pos, 'P3:formation:nguyet_lang_thien_mon_quan_loc:1', 'COMPUTED', { underDecision: true });
  assert.equal(r04Pos?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(r04Pos?.formationAttachment?.matchedAnchor, 'quan_loc');
  assert.equal(EXEC(fd04Pos, 'P3:formation:nguyet_lang_thien_mon:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  assert.equal(EXEC(fd04Pos, 'P3:formation:minh_chau_xuat_hai_quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  assert.equal(EXEC(fd04Near, 'P3:formation:nguyet_lang_thien_mon_quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');

  // Mệnh FD-P3-06 witness must NOT trigger quan_loc FD-P3-06
  assert.equal(EXEC(menhFd06Pos, 'P3:formation:minh_chau_xuat_hai:1', 'COMPUTED', { underDecision: true })?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(EXEC(menhFd06Pos, 'P3:formation:minh_chau_xuat_hai_quan_loc:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
});

test('P10F-01-F1: LUMINARY_KHONG_TAT_ACH direct-executor guard enforces strict Mệnh/Tật Ách symmetry', () => {
  const menhOnly1 = cast(1970, 1, 1, 20, 1);
  const menhOnly2 = cast(1970, 4, 5, 16, 1);
  const tatAchOnly = cast(1970, 1, 1, 10, 1);

  for (const ch of [menhOnly1, menhOnly2]) {
    assert.equal(EXEC(ch, 'P3:formation:nhat_nguyet_tat_ach_menh:1', 'COMPUTED', { underDecision: true })?.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(EXEC(ch, 'P3:formation:nhat_nguyet_tat_ach:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  }
  assert.equal(EXEC(tatAchOnly, 'P3:formation:nhat_nguyet_tat_ach:1', 'COMPUTED', { underDecision: true })?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(EXEC(tatAchOnly, 'P3:formation:nhat_nguyet_tat_ach_menh:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
});

test('P10F-02: Thành Cách, Phá Cách, Biến Cách, and Cứu Giải witness triples (positive, 1-condition near-miss, unknown operand)', () => {
  // 1. THANH_CACH (FD-P3-06)
  const tcPos = evaluateDynamicFormationLifecycle('FD-P3-06', prep(cast(1970, 1, 16, 2, 1)), { sp01MarkerActive: true });
  assert.equal(tcPos.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
  assert.ok(tcPos.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
  const tcNear = evaluateDynamicFormationLifecycle('FD-P3-06', prep(cast(1970, 1, 5, 10, 1)), { sp01MarkerActive: true });
  assert.equal(tcNear.canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
  const tcUnkHandle = prep(cast(1970, 1, 16, 2, 1), { kind: 'SYNTHETIC_PARTIAL', markersCast: false });
  const tcUnkReadiness = evaluateScope006FormationReadiness('FD-P3-06', tcUnkHandle, {
    simulatedScope006Gates: { d2p3AllowedReadings: true, d2p7NonGatingPreface: true, d2p8CompleteEvidence: true, d2Struct: true, sp01Marker: true }
  });
  assert.equal(tcUnkReadiness.structuralStatus, 'UNRESOLVED');
  assert.ok(b3LunarYearUncertainDates().length > 0);

  // 2. PHA_CACH (FD-P3-19)
  const pcPos = evaluateDynamicFormationLifecycle('FD-P3-19', prep(cast(1974, 2, 15, 12, 1)), { sp01MarkerActive: true });
  assert.equal(pcPos.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
  assert.ok(pcPos.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
  assert.ok(pcPos.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
  const pcNear = evaluateDynamicFormationLifecycle('FD-P3-19', prep(cast(1980, 2, 20, 0, 1)), { sp01MarkerActive: true });
  assert.equal(pcNear.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
  const pcUnk = evaluateDynamicFormationLifecycle('FD-P3-19', prep(cast(1974, 2, 15, 12, 1)), { sp01MarkerActive: false });
  assert.equal(pcUnk.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

  // 3. BIEN_CACH (W3-W1-COMBO_57)
  const bcPos = evaluateDynamicFormationLifecycle('W3-W1-COMBO_57', prep(cast(1971, 10, 19, 10, 1)), { d3AllTuHoaUnanimousActive: true });
  assert.equal(bcPos.canonicalLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
  assert.equal(bcPos.canonicalLifecycle.axes.transformation.status, 'MATCH');
  const bcNear = evaluateDynamicFormationLifecycle('W3-W1-COMBO_57', prep(cast(1970, 1, 1, 2, 1)), { d3AllTuHoaUnanimousActive: true });
  assert.equal(bcNear.canonicalLifecycle.axes.transformation.status, 'NO_MATCH');
  assert.equal(EXEC(cast(1970, 1, 1, 2, 1), 'P3:formation:khong_kiep_giap_menh:1', 'COMPUTED', { underDecision: true })?.result, 'DOES_NOT_APPLY');
  const bcUnk = evaluateDynamicFormationLifecycle('W3-W1-COMBO_57', prep(cast(1970, 10, 5, 10, 1)), { d3AllTuHoaUnanimousActive: true });
  assert.equal(bcUnk.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

  // 4. CUU_GIAI (FD-01)
  const cgPos = evaluateDynamicFormationLifecycle('FD-01', prep(cast(1974, 5, 2, 6, 1)), { d3TuHoaActive: true });
  assert.equal(cgPos.canonicalLifecycle.primaryLifecycleState, 'CUU_GIAI_RESTORED');
  assert.ok(cgPos.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
  assert.ok(cgPos.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'));
  assert.equal(cgPos.canonicalLifecycle.bothBreakAndRescuePreserved, true);
  assert.equal(cgPos.netting, false);
  assert.equal(cgPos.scoring, 'NONE');
  const cgNear = evaluateDynamicFormationLifecycle('FD-01', prep(cast(1977, 6, 23, 8, 1)), { d3TuHoaActive: true });
  assert.equal(cgNear.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
  const cgUnk = evaluateDynamicFormationLifecycle('FD-01', prep(cast(1974, 5, 2, 6, 1)), { d3TuHoaActive: false });
  assert.ok(cgUnk.canonicalLifecycle.activeStates.includes('EXPLICITLY_UNRESOLVED'));
  assert.equal(cgUnk.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'), false);
});

test('P10F-02: 8-row Tuần & Triệt anchor fix (target vs flanking vs opposite vs thiên_không vs markersKnown:false)', () => {
  const cases = [
    // Target isTuan -> MATCH
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 1, 1, 20, 1], 'APPLIES_UNDER_CONVENTION'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 1, 1, 10, 1], 'APPLIES_UNDER_CONVENTION'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 1, 3, 20, 1], 'APPLIES_UNDER_CONVENTION'],
    // Target isTriet -> MATCH
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 1, 5, 6, 1], 'APPLIES_UNDER_CONVENTION'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 1, 5, 20, 1], 'APPLIES_UNDER_CONVENTION'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 1, 9, 10, 1], 'APPLIES_UNDER_CONVENTION'],
    // Flanking isTuan ONLY -> DOES_NOT_APPLY
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 1, 5, 16, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 1, 1, 6, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 1, 23, 0, 1], 'DOES_NOT_APPLY'],
    // Flanking isTriet ONLY -> DOES_NOT_APPLY
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 1, 15, 6, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 1, 15, 20, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 1, 7, 4, 1], 'DOES_NOT_APPLY'],
    // Opposite isTuan ONLY -> DOES_NOT_APPLY
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 2, 19, 10, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 2, 25, 2, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 2, 11, 12, 1], 'DOES_NOT_APPLY'],
    // Opposite isTriet ONLY -> DOES_NOT_APPLY
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1970, 2, 9, 2, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:nhat_nguyet_tat_ach:1', [1970, 2, 11, 18, 1], 'DOES_NOT_APPLY'],
    ['P3:formation:sinh_bat_phung_thoi:1', [1970, 2, 19, 4, 1], 'DOES_NOT_APPLY'],
    // thien_khong ONLY at anchor -> DOES_NOT_APPLY
    ['P3:formation:nhat_nguyet_tat_ach_menh:1', [1984, 3, 9, 4, 1], 'DOES_NOT_APPLY']
  ];
  for (const [uid, [y, m, d, h, g], expected] of cases) {
    const res = EXEC(cast(y, m, d, h, g), uid, 'COMPUTED', { underDecision: true });
    assert.equal(res?.result, expected, `${uid} on ${y}-${m}-${d} h=${h} expected ${expected}, got ${res?.result}`);
  }

  // Row 8: markersKnown: false (no dia_khong at anchor) -> UNRESOLVED
  const partialTat = prep(cast(1970, 1, 5, 20, 1), { kind: 'SYNTHETIC_PARTIAL', markersCast: false });
  const readiness = evaluateScope006FormationReadiness('W3-GATED-03-COMBO_45', partialTat, {
    simulatedScope006Gates: { d2p8CompleteEvidence: true, d2Struct: true, sp01Marker: true }
  });
  assert.equal(readiness.structuralStatus, 'UNRESOLVED');
});

test('P10F-03: byte-identical order invariance, simultaneous opposite-polarity formations, recurring evidence, and Canh/Tân/Nhâm D-3 fail-closed disagreement', () => {
  const baseChart = cast(1970, 1, 1, 20, 1);
  const revChart = {
    ...baseChart,
    palaces: [...baseChart.palaces].reverse().map((p) => ({
      ...p,
      stars: [...p.stars].reverse()
    }))
  };

  // 1. Order invariance across all 29 P3 formation units in v3Execution.js
  const runAll = (ch) => P3_FORMATION_UNIT_IDS.map((uid) => EXEC(ch, uid, 'COMPUTED', { underDecision: true }));
  assert.equal(sha256(runAll(baseChart)), sha256(runAll(revChart)));

  // 2. Simultaneous opposite-polarity formations at menh (cu_nhat_dong_cung favourable + nhat_nguyet_tat_ach_menh unfavourable)
  const rPos = EXEC(baseChart, 'P3:formation:cu_nhat_dong_cung:1', 'COMPUTED', { underDecision: true });
  const rNeg = EXEC(baseChart, 'P3:formation:nhat_nguyet_tat_ach_menh:1', 'COMPUTED', { underDecision: true });
  assert.equal(rPos?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(rNeg?.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(rPos?.formationAttachment?.peerPolicy?.netting, false);
  assert.equal(rNeg?.formationAttachment?.peerPolicy?.netting, false);

  // 3. Order invariance + recurring evidence in evaluateChartFormationLifecycles & analyzeFormationSet
  const lcFwd = evaluateChartFormationLifecycles(prep(baseChart), { formationIds: ['FD-V07A', 'W3-GATED-03-COMBO_45'], sp01MarkerActive: true });
  const lcRev = evaluateChartFormationLifecycles(prep(revChart), { formationIds: ['W3-GATED-03-COMBO_45', 'FD-V07A'], sp01MarkerActive: true });
  assert.equal(sha256(lcFwd), sha256(lcRev));
  const co = lcFwd.crossFormationAnalysis?.coOccurringFormations?.[0];
  assert.ok(co, 'Expected coOccurringFormations entry');
  assert.deepEqual(co.sharedAnchors, ['menh']);
  assert.deepEqual(co.sharedStars, ['thai_duong']);
  assert.equal(co.netting, false);
  assert.equal(co.winner, null);

  const setFwd = analyzeFormationSet(lcFwd.results.map((r) => ({ formationId: r.formationId, definitionId: r.definitionId, status: 'APPLIES' })), { lifecycles: lcFwd.results });
  const setRev = analyzeFormationSet([...lcFwd.results].reverse().map((r) => ({ formationId: r.formationId, definitionId: r.definitionId, status: 'APPLIES' })), { lifecycles: [...lcFwd.results].reverse() });
  assert.equal(sha256(setFwd.interactions), sha256(setRev.interactions));

  // 4. Frontend buildFormationLayerModel order invariance & recurring-star deduplication
  const f1CuMon = { regime: 'formation_peer', starId: 'cu_mon', formationId: 'cu-nhat-dong-cung', formationName: 'Cự Nhật Đồng Cung', polarity: 'favourable', paragraphs: ['a'], conditionVi: 'c', exclusionVi: 'e', cautionVi: 'ca' };
  const f1ThaiDuong = { regime: 'formation_peer', starId: 'thai_duong', formationId: 'cu-nhat-dong-cung', formationName: 'Cự Nhật Đồng Cung', polarity: 'favourable', paragraphs: ['a'], conditionVi: 'c', exclusionVi: 'e', cautionVi: 'ca' };
  const f2ThaiDuong = { regime: 'formation_peer', starId: 'thai_duong', formationId: 'nhat-nguyet-tat-ach-menh', formationName: 'Nhật Nguyệt Tật Ách (Nhánh Cung Mệnh)', polarity: 'unfavourable', paragraphs: ['b'], conditionVi: 'c', exclusionVi: 'e', cautionVi: 'ca' };
  const readingsFwd = {
    status: 'available',
    palaces: [{
      palaceId: 'menh',
      readings: [
        { starId: 'cu_mon', starName: 'Cự Môn', availability: 'released', interpretations: [f1CuMon] },
        { starId: 'thai_duong', starName: 'Thái Dương', availability: 'released', interpretations: [f1ThaiDuong, f2ThaiDuong] }
      ]
    }]
  };
  const readingsRev = {
    status: 'available',
    palaces: [{
      palaceId: 'menh',
      readings: [
        { starId: 'thai_duong', starName: 'Thái Dương', availability: 'released', interpretations: [f2ThaiDuong, f1ThaiDuong] },
        { starId: 'cu_mon', starName: 'Cự Môn', availability: 'released', interpretations: [f1CuMon] }
      ]
    }]
  };
  const modelFwd = buildFormationLayerModel(readingsFwd, []);
  const modelRev = buildFormationLayerModel(readingsRev, []);
  assert.equal(sha256(modelFwd), sha256(modelRev));
  assert.equal(modelFwd.releasedPeers.length, 2);
  assert.deepEqual(modelFwd.releasedPeers[0].peerStarIds, ['cu_mon', 'thai_duong']);
  assert.deepEqual(modelFwd.releasedPeers[1].peerStarIds, ['thai_duong']);
  assert.equal(modelFwd.netting, false);
  assert.equal(modelFwd.scoring, 'NONE');

  // 5. Conflicting D-3 Tứ Hóa profiles (Canh, Tân, Nhâm) fail closed UNRESOLVED
  const canhChart = cast(1970, 10, 5, 10, 1);
  assert.equal(EXEC(canhChart, 'P3:formation:khong_kiep_giap_menh:1', 'COMPUTED', { underDecision: true })?.result, 'UNRESOLVED');
  const tanChart1 = cast(1971, 2, 25, 0, 1);
  assert.equal(EXEC(tanChart1, 'P3:formation:quyen_loc_sinh_phung:1', 'COMPUTED', { underDecision: true })?.result, 'UNRESOLVED');
  const tanChart2 = cast(1971, 6, 25, 8, 1);
  assert.equal(EXEC(tanChart2, 'P3:formation:de_ngo_hung_do:1', 'COMPUTED', { underDecision: true })?.result, 'UNRESOLVED');
  const nhamChart = cast(1972, 6, 15, 8, 1);
  const nhamKhoa = resolveD3FiveProfileUnanimousCarrier('hoa_khoa', nhamChart, { d3TuHoaActive: true, d3AllTuHoaUnanimousActive: true });
  assert.equal(nhamKhoa.ok, false);
  assert.equal(nhamKhoa.reasonCode, 'D3_PROFILE_DISAGREEMENT');
});
