// Phase 9C-K1 Pure-J2 Priority-4 & Symmetry Major Depth (`major-p9c-k1-priority4-core`, 21 units):
//   - Lead Case 1 (Tài Bạch +2): P2:thien_luong:tai_bach:2, P2:thien_luong:tai_bach:3
//   - Lead Case 2 (Quan Lộc +1): P2:tham_lang:quan_loc:2
//   - Symmetry Pair 1 (Phụ Mẫu +2, CSI-D-071 + OD-H5-SCOPE-01): P2:thien_luong:phu_mau:2, P2:thai_duong:phu_mau:2
//   - Quan Lộc Tier-A (+13): that_sat:3, pha_quan:6, liem_trinh:3..5, thien_phu:2..4, thien_co:3..4, thien_tuong:8..9, vu_khuc:2
//   - Tài Bạch Liêm Trinh (+2): liem_trinh:2..3 (P2-KONG Thiên Không + P2-HAO)
//   - Thiên Di 0-hit closure (+1): liem_trinh:2 (OD-CT13-04 P2-SANFANG)
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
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
  unitIdOf,
  validPublicContent,
  servedTexts,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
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

const K1_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p9c-k1-priority4-core');
assert.ok(K1_COHORT, 'major-p9c-k1-priority4-core cohort must exist in majorCompletionCohorts.js');

const K1_CASES = Object.freeze([
  { unitId: 'P2:thien_luong:tai_bach:2', starId: 'thien_luong', palaceId: 'tai_bach', cohost: 'thien_dong', polarity: 'favourable', pos: { year: 1970, month: 5, day: 22, hour: 22, gender: 1, name: '' } },
  { unitId: 'P2:thien_luong:tai_bach:3', starId: 'thien_luong', palaceId: 'tai_bach', cohost: 'thien_co', polarity: 'mixed', pos: { year: 1970, month: 4, day: 7, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:tham_lang:quan_loc:2', starId: 'tham_lang', palaceId: 'quan_loc', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 3, day: 25, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:thien_luong:phu_mau:2', starId: 'thien_luong', palaceId: 'phu_mau', cohost: 'thai_duong', polarity: 'unfavourable', pos: { year: 1971, month: 3, day: 13, hour: 2, gender: 1, name: '' } },
  { unitId: 'P2:thai_duong:phu_mau:2', starId: 'thai_duong', palaceId: 'phu_mau', cohost: 'thien_luong', polarity: 'favourable', pos: { year: 1971, month: 3, day: 13, hour: 2, gender: 1, name: '' } },
  { unitId: 'P2:that_sat:quan_loc:3', starId: 'that_sat', palaceId: 'quan_loc', cohost: null, polarity: 'mixed', pos: { year: 1970, month: 2, day: 16, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:pha_quan:quan_loc:6', starId: 'pha_quan', palaceId: 'quan_loc', cohost: null, polarity: 'favourable', pos: { year: 1970, month: 2, day: 7, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:quan_loc:3', starId: 'liem_trinh', palaceId: 'quan_loc', cohost: 'thien_tuong', polarity: 'favourable', pos: { year: 1970, month: 2, day: 10, hour: 0, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:quan_loc:4', starId: 'liem_trinh', palaceId: 'quan_loc', cohost: 'thien_phu', polarity: 'favourable', pos: { year: 1970, month: 4, day: 22, hour: 20, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:quan_loc:5', starId: 'liem_trinh', palaceId: 'quan_loc', cohost: null, polarity: 'mixed', pos: { year: 1972, month: 4, day: 1, hour: 22, gender: 1, name: '' } },
  { unitId: 'P2:thien_phu:quan_loc:2', starId: 'thien_phu', palaceId: 'quan_loc', cohost: 'liem_trinh', polarity: 'favourable', pos: { year: 1970, month: 4, day: 22, hour: 20, gender: 1, name: '' } },
  { unitId: 'P2:thien_phu:quan_loc:3', starId: 'thien_phu', palaceId: 'quan_loc', cohost: 'vu_khuc', polarity: 'favourable', pos: { year: 1970, month: 3, day: 7, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:thien_phu:quan_loc:4', starId: 'thien_phu', palaceId: 'quan_loc', cohost: null, polarity: 'favourable', pos: { year: 1971, month: 1, day: 28, hour: 6, gender: 1, name: '' } },
  { unitId: 'P2:thien_co:quan_loc:3', starId: 'thien_co', palaceId: 'quan_loc', cohost: 'thien_luong', polarity: 'favourable', pos: { year: 1970, month: 5, day: 4, hour: 8, gender: 1, name: '' } },
  { unitId: 'P2:thien_co:quan_loc:4', starId: 'thien_co', palaceId: 'quan_loc', cohost: 'thai_am', polarity: 'favourable', pos: { year: 1970, month: 1, day: 1, hour: 16, gender: 1, name: '' } },
  { unitId: 'P2:thien_tuong:quan_loc:8', starId: 'thien_tuong', palaceId: 'quan_loc', cohost: null, polarity: 'unfavourable', pos: { year: 1970, month: 1, day: 1, hour: 2, gender: 1, name: '' } },
  { unitId: 'P2:thien_tuong:quan_loc:9', starId: 'thien_tuong', palaceId: 'quan_loc', cohost: null, polarity: 'favourable', pos: { year: 1971, month: 3, day: 4, hour: 12, gender: 1, name: '' } },
  { unitId: 'P2:vu_khuc:quan_loc:2', starId: 'vu_khuc', palaceId: 'quan_loc', cohost: 'tham_lang', polarity: 'unfavourable', pos: { year: 1971, month: 2, day: 19, hour: 10, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:tai_bach:2', starId: 'liem_trinh', palaceId: 'tai_bach', cohost: 'thien_tuong', polarity: 'favourable', pos: { year: 1970, month: 7, day: 1, hour: 4, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:tai_bach:3', starId: 'liem_trinh', palaceId: 'tai_bach', cohost: 'that_sat', polarity: 'mixed', pos: { year: 1971, month: 4, day: 1, hour: 10, gender: 1, name: '' } },
  { unitId: 'P2:liem_trinh:thien_di:2', starId: 'liem_trinh', palaceId: 'thien_di', cohost: 'thien_tuong', polarity: 'favourable', pos: { year: 1974, month: 6, day: 13, hour: 0, gender: 1, name: '' } },
]);

test('1: all 21 major-p9c-k1-priority4-core units are RELEASED with digest-bound carbon-high-editorial approvals and clean hygiene', () => {
  assert.equal(K1_COHORT.unitIds.length, 21);
  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication === 'released').length, LIVE.released);
  assert.equal(RELEASE_DOC.candidates.filter((c) => c.publication !== 'released').length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);

  for (const sc of K1_CASES) {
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
      assert.deepEqual(cand.publicContent.cohostStarIds ?? [], [], `expected solo/non-cohost on ${sc.unitId}`);
    }
    assert.equal(validPublicContent(cand.publicContent, sc.unitId), true);

    const texts = servedTexts(cand.publicContent);
    assert.deepEqual(texts.flatMap((t) => textRegressionReasons(t)), [], `textRegressionReasons on ${sc.unitId}`);
    assert.deepEqual(personalPredictionHits(texts.join('\n')), [], `personalPredictionHits on ${sc.unitId}`);
    assert.equal(texts.some((t) => PRIVATE_PUBLIC_TEXT.test(t) || PUBLIC_MARKUP_CONTROL.test(t)), false);
    assert.equal(cand.publicContent.sourceDisclosureVi.includes('đã phê duyệt'), false, `${sc.unitId} must not claim authenticated approval`);

    assert.equal(entry.contentDigest, K1_COHORT.contentDigests[sc.unitId]);
    assert.equal(entry.sourceAuthentication?.status, 'UNRESOLVED');
    assert.equal(entry.rights?.status, 'UNRESOLVED');
    const approval = entry.aiVerification.find(
      (v) => v.decision === 'approved' && v.reviewedDigest === entry.contentDigest && v.profileId === 'carbon-high-editorial',
    );
    assert.ok(approval, `missing digest-bound carbon-high-editorial approval for ${sc.unitId}`);
    assert.ok(fs.existsSync(path.join(root, approval.reportPath)), `missing report file ${approval.reportPath}`);
  }
});

test('2: real ENGINE_CAST witnesses fire all 21 K1 units cleanly with CSI-D-071 non-netting, OD-H5-SCOPE-01 & BR-ATTRIBUTION/1 disclosures', () => {
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);

  for (const sc of K1_CASES) {
    const res = defaultV3Release.interpretIdentified(sc.pos, { starId: sc.starId, palaceId: sc.palaceId });
    assert.equal(res.response.availability, 'released', `expected released for ${sc.unitId}`);
    assert.equal(res.served.some((row) => row.unitId === sc.unitId), true, `expected ${sc.unitId} to serve on witness chart`);
  }

  // Symmetry Pair 1 (CSI-D-071): both contrary polarities serve side-by-side on the same chart with verbatim OD-H5-SCOPE-01 notice
  const symChart = { year: 1971, month: 3, day: 13, hour: 2, gender: 1, name: '' };
  const tlPm = defaultV3Release.interpretIdentified(symChart, { starId: 'thien_luong', palaceId: 'phu_mau' });
  const tdPm = defaultV3Release.interpretIdentified(symChart, { starId: 'thai_duong', palaceId: 'phu_mau' });
  assert.equal(tlPm.served.some((r) => r.unitId === 'P2:thien_luong:phu_mau:2'), true);
  assert.equal(tlPm.response.interpretations.some((it) => it.polarity === 'unfavourable'), true);
  assert.equal(tdPm.served.some((r) => r.unitId === 'P2:thai_duong:phu_mau:2'), true);
  assert.equal(tdPm.response.interpretations.some((it) => it.polarity === 'favourable'), true);
  for (const uid of ['P2:thien_luong:phu_mau:2', 'P2:thai_duong:phu_mau:2']) {
    const pc = CANDIDATES_BY_ID.get(tokenOf(uid)).publicContent;
    assert.equal(pc.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true, `${uid} must embed verbatim OD-H5-SCOPE-01 notice`);
  }

  // BR-ATTRIBUTION/1 separation on ALL 7 brightness-gated K1 units (no "đã phê duyệt", explicit Tân Biên separation)
  for (const uid of [
    'P2:tham_lang:quan_loc:2',
    'P2:that_sat:quan_loc:3',
    'P2:pha_quan:quan_loc:6',
    'P2:liem_trinh:quan_loc:5',
    'P2:thien_phu:quan_loc:4',
    'P2:thien_tuong:quan_loc:8',
    'P2:thien_tuong:quan_loc:9',
  ]) {
    const pc = CANDIDATES_BY_ID.get(tokenOf(uid)).publicContent;
    assert.equal(pc.conditionVi.includes('Tân Biên'), true, `${uid} must separate Juan 2 from Tân Biên in conditionVi`);
    assert.equal(pc.sourceDisclosureVi.includes('Tân Biên'), true, `${uid} must separate Juan 2 from Tân Biên in sourceDisclosureVi`);
    assert.equal(pc.sourceDisclosureVi.includes('đã phê duyệt'), false, `${uid} must not claim authenticated approval`);
  }

  // Negative absent-star controls: selecting a star absent from that palace returns no_applicable with zero K1 unit served
  const negChart = { year: 1970, month: 1, day: 1, hour: 2, gender: 1, name: '' };
  for (const [starId, palaceId] of [
    ['thien_luong', 'tai_bach'],
    ['tham_lang', 'quan_loc'],
    ['thien_luong', 'phu_mau'],
    ['liem_trinh', 'thien_di'],
  ]) {
    const negRes = defaultV3Release.interpret(negChart, { starId, palaceId });
    assert.equal(negRes.availability, 'no_applicable', `expected no_applicable absent negative for ${starId}:${palaceId}`);
    assert.deepEqual(negRes.interpretations, []);
  }
});

test('3: live HTTP POST /api/released-interpretations/v3 serves lead cases & fails closed on uncertain calendar; strict prose hygiene passes', async (t) => {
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

  for (const sc of [K1_CASES[0], K1_CASES[1], K1_CASES[2], K1_CASES[3], K1_CASES[4], K1_CASES[20]]) {
    const body = await postV3(sc.pos, { starId: sc.starId, palaceId: sc.palaceId });
    assert.equal(body.availability, 'released', `HTTP released expected for ${sc.unitId}`);
    assert.ok(body.interpretations.length >= 1);
  }

  const uncertain = await postV3({ year: 1967, month: 7, day: 7, hour: 12, gender: 1, name: '' }, { starId: 'thien_luong', palaceId: 'tai_bach' });
  assert.equal(uncertain.availability, 'not_evaluable');
  assert.deepEqual(uncertain.interpretations, []);

  // Confirm honestly withheld P2:loc_ton:dien_trach:1 remains WITHHELD
  const held = CANDIDATES_BY_ID.get(tokenOf('P2:loc_ton:dien_trach:1'));
  assert.equal(held.publication, 'withheld');
  assert.deepEqual(Object.keys(held).sort(), ['candidateId', 'publication']);
});
