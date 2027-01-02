// Phase 9C-K2 Pure-J2 Phu Thê, Symmetry Closure & 8 Secondary Palaces Major Depth (`major-p9c-k2-phuthe-secondary8-depth`, 46 units):
//   - 24/24 global dual-major symmetry closure (+1): P2:tu_vi:tai_bach:3 (J2:635 七殺同加吉財帛橫發 via MDC-P2SETS/1#P2-JI + P2-KIAN)
//   - Phu Thê Priority-4 (+13): thai_duong:2, vu_khuc:2, thien_dong:2..3, tham_lang:3, cu_mon:2..3, thien_tuong:2..3, thien_luong:3, that_sat:3, pha_quan:4..5
//   - Tử Tức (+6, verbatim J2:601 + J2:604 notices): thien_phu:3..4, liem_trinh:2..3, vu_khuc:2..3
//   - Huynh Đệ (+5): tu_vi:2..3, thien_dong:2 (P2-BR + D-3 L-10), pha_quan:2..3
//   - Phụ Mẫu (+4, verbatim J2:818 OD-H5-SCOPE-01 notice): vu_khuc:2..3, thien_phu:2, liem_trinh:2
//   - Nô Bộc (+5): thai_duong:3..4, thien_dong:4, tham_lang:2 (P2-BR + BR-ATTRIBUTION/1), thien_luong:3
//   - Phúc Đức (+5): tu_vi:2, thien_dong:3, thien_co:2, cu_mon:2, thien_tuong:2
//   - Điền Trạch (+3), Thiên Di (+3), Tật Ách (+1): thien_luong:2, tham_lang:3, liem_trinh:3; thai_duong:2, tham_lang:2 (P2-HAO), that_sat:6; tu_vi:2
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import { RETIRED_BY_SUCCESSOR } from '../src/knowledge/v3Release/v3Policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { readV3Text } from '../scripts/buildV3Release.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  tokenOf,
  validPublicContent,
  servedTexts,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { SECTION_SCOPE_NOTICES, J2_604_NOTICE } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { MAJOR_COMPLETION_COHORTS } from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readV3Text(root, p);

const RELEASE_DOC = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
const LEDGER_DOC = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const K2_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p9c-k2-phuthe-secondary8-depth');
assert.ok(K2_COHORT, 'major-p9c-k2-phuthe-secondary8-depth cohort must exist in majorCompletionCohorts.js');

const K2_CASES = Object.freeze([
  { unitId: 'P2:tu_vi:tai_bach:3', starId: 'tu_vi', palaceId: 'tai_bach', cohost: 'that_sat', polarity: 'favourable', pos: { year: 1972, month: 2, day: 13, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:thai_duong:phu_the:2', starId: 'thai_duong', palaceId: 'phu_the', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1971, month: 2, day: 25, hour: 0, gender: 1, name: '' } },
  { unitId: 'P2:vu_khuc:phu_the:2', starId: 'vu_khuc', palaceId: 'phu_the', cohost: 'tham_lang', polarity: 'favourable', pos: { year: 1971, month: 10, day: 1, hour: 0, gender: 1, name: '' } },
  { unitId: 'P2:thien_dong:phu_the:2', starId: 'thien_dong', palaceId: 'phu_the', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1970, month: 2, day: 13, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:thien_dong:phu_the:3', starId: 'thien_dong', palaceId: 'phu_the', cohost: 'thien_luong', polarity: 'favourable', pos: { year: 1970, month: 4, day: 19, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:tham_lang:phu_the:3', starId: 'tham_lang', palaceId: 'phu_the', cohost: 'tu_vi', polarity: 'mixed', pos: { year: 1976, month: 11, day: 25, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:cu_mon:phu_the:2', starId: 'cu_mon', palaceId: 'phu_the', cohost: 'thien_co', polarity: 'favourable', pos: { year: 1972, month: 6, day: 7, hour: 12, gender: -1, name: '' } },
  { unitId: 'P2:cu_mon:phu_the:3', starId: 'cu_mon', palaceId: 'phu_the', cohost: 'thien_dong', polarity: 'favourable', pos: { year: 1971, month: 3, day: 13, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:thien_tuong:phu_the:2', starId: 'thien_tuong', palaceId: 'phu_the', cohost: 'tu_vi', polarity: 'favourable', pos: { year: 1970, month: 5, day: 1, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:thien_tuong:phu_the:3', starId: 'thien_tuong', palaceId: 'phu_the', cohost: 'vu_khuc', polarity: 'unfavourable', pos: { year: 1970, month: 4, day: 25, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:thien_luong:phu_the:3', starId: 'thien_luong', palaceId: 'phu_the', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 6, day: 19, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:that_sat:phu_the:3', starId: 'that_sat', palaceId: 'phu_the', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 3, day: 7, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:pha_quan:phu_the:4', starId: 'pha_quan', palaceId: 'phu_the', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 2, day: 19, hour: 12, gender: -1, name: '' } },
  { unitId: 'P2:pha_quan:phu_the:5', starId: 'pha_quan', palaceId: 'phu_the', cohost: 'tu_vi', polarity: 'mixed', pos: { year: 1972, month: 4, day: 1, hour: 12, gender: -1, name: '' } },
  { unitId: 'P2:thien_phu:tu_tuc:3', starId: 'thien_phu', palaceId: 'tu_tuc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 12, day: 19, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:thien_phu:tu_tuc:4', starId: 'thien_phu', palaceId: 'tu_tuc', cohost: 'tu_vi', polarity: 'favourable', pos: { year: 1970, month: 9, day: 7, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:tu_tuc:2', starId: 'liem_trinh', palaceId: 'tu_tuc', cohost: null, polarity: 'neutral', pos: { year: 1972, month: 9, day: 19, hour: 20, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:tu_tuc:3', starId: 'liem_trinh', palaceId: 'tu_tuc', cohost: 'thien_tuong', polarity: 'neutral', pos: { year: 1970, month: 5, day: 7, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:vu_khuc:tu_tuc:2', starId: 'vu_khuc', palaceId: 'tu_tuc', cohost: 'pha_quan', polarity: 'unfavourable', pos: { year: 1970, month: 6, day: 13, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:vu_khuc:tu_tuc:3', starId: 'vu_khuc', palaceId: 'tu_tuc', cohost: 'that_sat', polarity: 'unfavourable', pos: { year: 1972, month: 12, day: 7, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:tu_vi:huynh_de:2', starId: 'tu_vi', palaceId: 'huynh_de', cohost: 'thien_phu', polarity: 'neutral', pos: { year: 1970, month: 5, day: 13, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:tu_vi:huynh_de:3', starId: 'tu_vi', palaceId: 'huynh_de', cohost: 'thien_tuong', polarity: 'favourable', pos: { year: 1970, month: 3, day: 19, hour: 20, gender: 1, name: '' } },
  { unitId: 'P2:thien_dong:huynh_de:2', starId: 'thien_dong', palaceId: 'huynh_de', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1974, month: 3, day: 1, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:pha_quan:huynh_de:2', starId: 'pha_quan', palaceId: 'huynh_de', cohost: 'vu_khuc', polarity: 'neutral', pos: { year: 1970, month: 3, day: 1, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:pha_quan:huynh_de:3', starId: 'pha_quan', palaceId: 'huynh_de', cohost: 'liem_trinh', polarity: 'neutral', pos: { year: 1972, month: 4, day: 19, hour: 12, gender: -1, name: '' } },
  { unitId: 'P2:vu_khuc:phu_mau:2', starId: 'vu_khuc', palaceId: 'phu_mau', cohost: 'tham_lang', polarity: 'unfavourable', pos: { year: 1971, month: 12, day: 25, hour: 0, gender: 1, name: '' } },
  { unitId: 'P2:vu_khuc:phu_mau:3', starId: 'vu_khuc', palaceId: 'phu_mau', cohost: 'that_sat', polarity: 'unfavourable', pos: { year: 1976, month: 2, day: 19, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:thien_phu:phu_mau:2', starId: 'thien_phu', palaceId: 'phu_mau', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 2, day: 13, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:liem_trinh:phu_mau:2', starId: 'liem_trinh', palaceId: 'phu_mau', cohost: 'tham_lang', polarity: 'unfavourable', pos: { year: 1970, month: 8, day: 7, hour: 20, gender: -1, name: '' } },
  { unitId: 'P2:thai_duong:no_boc:3', starId: 'thai_duong', palaceId: 'no_boc', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1971, month: 2, day: 13, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:thai_duong:no_boc:4', starId: 'thai_duong', palaceId: 'no_boc', cohost: 'cu_mon', polarity: 'mixed', pos: { year: 1970, month: 2, day: 1, hour: 8, gender: -1, name: '' } },
  { unitId: 'P2:thien_dong:no_boc:4', starId: 'thien_dong', palaceId: 'no_boc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 1, day: 13, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:tham_lang:no_boc:2', starId: 'tham_lang', palaceId: 'no_boc', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 2, day: 1, hour: 12, gender: -1, name: '' } },
  { unitId: 'P2:thien_luong:no_boc:3', starId: 'thien_luong', palaceId: 'no_boc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 7, day: 19, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:tu_vi:phuc_duc:2', starId: 'tu_vi', palaceId: 'phuc_duc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 2, day: 25, hour: 20, gender: -1, name: '' } },
  { unitId: 'P2:thien_dong:phuc_duc:3', starId: 'thien_dong', palaceId: 'phuc_duc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 5, day: 25, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:thien_co:phuc_duc:2', starId: 'thien_co', palaceId: 'phuc_duc', cohost: null, polarity: 'mixed', pos: { year: 1970, month: 2, day: 19, hour: 20, gender: -1, name: '' } },
  { unitId: 'P2:cu_mon:phuc_duc:2', starId: 'cu_mon', palaceId: 'phuc_duc', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 3, day: 7, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:thien_tuong:phuc_duc:2', starId: 'thien_tuong', palaceId: 'phuc_duc', cohost: null, polarity: 'favourable', pos: { year: 1971, month: 4, day: 25, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:thien_luong:dien_trach:2', starId: 'thien_luong', palaceId: 'dien_trach', cohost: 'thien_dong', polarity: 'mixed', pos: { year: 1970, month: 3, day: 13, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:tham_lang:dien_trach:3', starId: 'tham_lang', palaceId: 'dien_trach', cohost: 'tu_vi', polarity: 'favourable', pos: { year: 1972, month: 12, day: 13, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:liem_trinh:dien_trach:3', starId: 'liem_trinh', palaceId: 'dien_trach', cohost: 'thien_phu', polarity: 'favourable', pos: { year: 1970, month: 5, day: 13, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:thai_duong:thien_di:2', starId: 'thai_duong', palaceId: 'thien_di', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1971, month: 7, day: 7, hour: 0, gender: -1, name: '' } },
  { unitId: 'P2:tham_lang:thien_di:2', starId: 'tham_lang', palaceId: 'thien_di', cohost: 'vu_khuc', polarity: 'favourable', pos: { year: 1972, month: 7, day: 19, hour: 0, gender: 1, name: '' } },
  { unitId: 'P2:that_sat:thien_di:6', starId: 'that_sat', palaceId: 'thien_di', cohost: null, polarity: 'neutral', pos: { year: 1970, month: 1, day: 7, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:tu_vi:tat_ach:2', starId: 'tu_vi', palaceId: 'tat_ach', cohost: 'thien_phu', polarity: 'favourable', pos: { year: 1970, month: 7, day: 7, hour: 0, gender: 1, name: '' } },
]);

test('1: all 46 major-p9c-k2-phuthe-secondary8-depth units are RELEASED with digest-bound carbon-high-editorial approvals and clean hygiene', () => {
  assert.equal(K2_COHORT.unitIds.length, 46);
  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication !== 'released').length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);

  for (const sc of K2_CASES) {
    const succId = RETIRED_BY_SUCCESSOR[sc.unitId];
    const succCand = succId ? CANDIDATES_BY_ID.get(tokenOf(succId)) : null;
    if (succCand?.publication === 'released') {
      const legacyCand = CANDIDATES_BY_ID.get(tokenOf(sc.unitId));
      assert.equal(legacyCand?.publication, 'withheld', `retired ${sc.unitId} must be withheld`);
      assert.equal(Object.hasOwn(legacyCand, 'publicContent'), false);
      const succEntry = LEDGER_BY_ID.get(tokenOf(succId));
      assert.ok(succEntry?.aiVerification?.some((v) => v.decision === 'approved' && v.reviewedDigest === succEntry.contentDigest), `missing approval for successor ${succId}`);
      continue;
    }
    const token = tokenOf(sc.unitId);
    const cand = CANDIDATES_BY_ID.get(token);
    const entry = LEDGER_BY_ID.get(token);
    assert.ok(cand, `missing release candidate ${sc.unitId}`);
    assert.ok(entry, `missing ledger entry ${sc.unitId}`);
    assert.equal(cand.publication, 'released', `${sc.unitId} must be RELEASED`);
    assert.equal(cand.publicContent.starId, sc.starId);
    assert.equal(cand.publicContent.palace, sc.palaceId);
    assert.equal(cand.publicContent.polarity, sc.polarity);
    if (sc.cohost) {
      assert.deepEqual(cand.publicContent.cohostStarIds, [sc.cohost], `expected cohost ${sc.cohost} on ${sc.unitId}`);
    } else {
      assert.deepEqual(cand.publicContent.cohostStarIds ?? [], [], `expected solo on ${sc.unitId}`);
    }
    assert.equal(validPublicContent(cand.publicContent, sc.unitId), true);

    const texts = servedTexts(cand.publicContent);
    assert.deepEqual(texts.flatMap((t) => textRegressionReasons(t)), [], `textRegressionReasons on ${sc.unitId}`);
    assert.deepEqual(personalPredictionHits(texts.join('\n')), [], `personalPredictionHits on ${sc.unitId}`);
    assert.equal(texts.some((t) => PRIVATE_PUBLIC_TEXT.test(t) || PUBLIC_MARKUP_CONTROL.test(t)), false);
    assert.equal(cand.publicContent.sourceDisclosureVi.includes('đã phê duyệt'), false, `${sc.unitId} must not claim authenticated approval`);

    if (sc.palaceId === 'tu_tuc') {
      assert.equal(cand.publicContent.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text), true, `${sc.unitId} missing J2:601 notice`);
      assert.equal(cand.publicContent.relationNoticeVi.includes(J2_604_NOTICE.text), true, `${sc.unitId} missing J2:604 notice`);
    }
    if (sc.palaceId === 'phu_mau') {
      assert.equal(cand.publicContent.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true, `${sc.unitId} missing J2:818 notice`);
    }

    const expectedDigest = sc.unitId === 'P2:tu_vi:tai_bach:3'
      ? '3e00243383c3a13d79354e4b5abc85471a816ca0f39e1dd1bebbf74b872c2a9e'
      : K2_COHORT.contentDigests[sc.unitId];
    assert.equal(entry.contentDigest, expectedDigest);
    assert.equal(entry.sourceAuthentication?.status, 'UNRESOLVED');
    assert.equal(entry.rights?.status, 'UNRESOLVED');
    const approval = entry.aiVerification.find(
      (v) => v.decision === 'approved' && v.reviewedDigest === entry.contentDigest && v.profileId === 'carbon-high-editorial',
    );
    assert.ok(approval, `missing digest-bound carbon-high-editorial approval for ${sc.unitId}`);
    assert.ok(fs.existsSync(path.join(root, approval.reportPath)), `missing report file ${approval.reportPath}`);
  }
});

test('2: real ENGINE_CAST witnesses fire all 46 K2 units cleanly (closing 24/24 global dual-major symmetry), with BR-ATTRIBUTION/1 & absent-star negative controls', () => {
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);

  for (const sc of K2_CASES) {
    const succId = RETIRED_BY_SUCCESSOR[sc.unitId];
    const activeId = succId && CANDIDATES_BY_ID.get(tokenOf(succId))?.publication === 'released' ? succId : sc.unitId;
    const res = defaultV3Release.interpretIdentified(sc.pos, { starId: sc.starId, palaceId: sc.palaceId });
    assert.equal(res.response.availability, 'released', `expected released for ${activeId}`);
    assert.equal(res.served.some((row) => row.unitId === activeId), true, `expected ${activeId} to serve on witness chart`);
  }

  // BR-ATTRIBUTION/1 separation on both brightness-gated K2 units
  for (const uid of ['P2:thien_dong:huynh_de:2', 'P2:tham_lang:no_boc:2']) {
    const pc = CANDIDATES_BY_ID.get(tokenOf(uid)).publicContent;
    assert.equal(pc.sourceDisclosureVi.includes('Tân Biên'), true, `${uid} must separate Juan 2 from Tân Biên in sourceDisclosureVi`);
    assert.equal(pc.sourceDisclosureVi.includes('đã phê duyệt'), false, `${uid} must not claim authenticated approval`);
  }

  // Negative absent-star controls
  const negChart = { year: 1970, month: 1, day: 1, hour: 2, gender: 1, name: '' };
  for (const [starId, palaceId] of [
    ['tu_vi', 'tai_bach'],
    ['thai_duong', 'phu_the'],
    ['thien_dong', 'huynh_de'],
    ['tham_lang', 'no_boc'],
    ['tu_vi', 'tat_ach'],
  ]) {
    const negRes = defaultV3Release.interpret(negChart, { starId, palaceId });
    assert.equal(negRes.availability, 'no_applicable', `expected no_applicable absent negative for ${starId}:${palaceId}`);
    assert.deepEqual(negRes.interpretations, []);
  }
});

test('3: live HTTP POST /api/released-interpretations/v3 serves key K2 units & fails closed on uncertain calendar; strict prose hygiene passes', async (t) => {
  const hygiene = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(hygiene.ok, true);
  assert.equal(hygiene.counts.released, LIVE.released);
  assert.equal(hygiene.counts.withheld, LIVE.withheld);
  assert.equal(hygiene.counts.offendingUnits, 0);
  assert.equal(hygiene.metrics.disclosureToBodyRatio.strata.MAJ_EXP.count, LIVE.majExp);

  const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 100 } }).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;
  const postV3 = async (input, selection) => {
    const res = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ input, selection }) });
    assert.equal(res.status, 200);
    return res.json();
  };

  for (const uid of [
    'P2:tu_vi:tai_bach:3',
    'P2:thai_duong:phu_the:2',
    'P2:thien_dong:huynh_de:2',
    'P2:tham_lang:no_boc:2',
    'P2:thien_luong:dien_trach:2',
    'P2:tu_vi:tat_ach:2',
  ]) {
    const sc = K2_CASES.find((c) => c.unitId === uid);
    const body = await postV3(sc.pos, { starId: sc.starId, palaceId: sc.palaceId });
    assert.equal(body.availability, 'released', `HTTP released expected for ${uid}`);
    assert.ok(body.interpretations.length >= 1);
  }

  const uncertain = await postV3({ year: 1967, month: 7, day: 7, hour: 12, gender: 1, name: '' }, { starId: 'tu_vi', palaceId: 'tai_bach' });
  assert.equal(uncertain.availability, 'not_evaluable');
  assert.deepEqual(uncertain.interpretations, []);

  // Confirm honestly withheld P2:loc_ton:dien_trach:1 remains WITHHELD
  const held = CANDIDATES_BY_ID.get(tokenOf('P2:loc_ton:dien_trach:1'));
  assert.equal(held.publication, 'withheld');
  assert.deepEqual(Object.keys(held).sort(), ['candidateId', 'publication']);
});
