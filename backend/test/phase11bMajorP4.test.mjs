// Phase 11B (`major-p11b-p4`, 42 pure-J2 major-star explicit units:
// 33 RELEASED including P2:cu_mon:tat_ach:3 superseding withheld :2 +
// 9 honestly AI_REJECTED/WITHHELD units with 0 publicContent)
// live release, ENGINE_CAST runtime serving, negative controls, zero new AUTHORITY_V2 keys,
// and strict prose-hygiene verification suite.
import { LIVE, NEW_UNIT_IDS } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import { RETIRED_BY_SUCCESSOR } from '../src/knowledge/v3Release/v3Policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { MAJOR_COMPLETION_COHORTS } from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import {
  tokenOf,
  unitIdOf,
  servedTexts,
  validPublicContent,
  rightsWordingIn,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const RELEASE_DOC = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const P11B_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p11b-p4');

const P11B_WITHHELD_IDS = Object.freeze([
  'P2:liem_trinh:tai_bach:4',
  'P2:liem_trinh:tai_bach:6',
  'P2:thien_co:quan_loc:5',
  'P2:cu_mon:quan_loc:5',
  'P2:thai_duong:phu_the:3',
  'P2:thien_phu:phuc_duc:3',
  'P2:thai_duong:phuc_duc:6',
  'P2:cu_mon:phuc_duc:4',
  'P2:thien_co:phuc_duc:4',
]);
const P11B_WITHHELD_SET = new Set(P11B_WITHHELD_IDS);
const P11B_RELEASED_IDS = Object.freeze(
  (P11B_COHORT?.unitIds ?? []).filter((id) => !P11B_WITHHELD_SET.has(id)),
);

const EXPECTED_WITHHELD_21 = Object.freeze([
  'P2M3:pha_quan:menh:04a',
  'P2M3:pha_quan:menh:05',
  'P2M3:pha_quan:menh:07',
  'P2M3:pha_quan:menh:12',
  'P2M3:pha_quan:menh:14',
  'P2:cu_mon:tu_tuc:1',
  'P2:loc_ton:dien_trach:1',
  'P3:formation:tai_loc_giap_ma:1',
  'P2:thien_phu:phu_the:2',
  'P2:cu_mon:tat_ach:2',
  'P2:loc_ton:tu_tuc:2',
  'P2:linh_tinh:phuc_duc:3',
  ...P11B_WITHHELD_IDS,
  'P2:van_khuc:tai_bach:3',
  'P2:van_khuc:tai_bach:4',
]);

const P11B_POSITIVE_WITNESSES = Object.freeze([
  { unitId: 'P2:cu_mon:tat_ach:3', pos: { year: 1970, month: 1, day: 15, hour: 12, gender: 1 } },
  { unitId: 'P2:tu_vi:tai_bach:7', pos: { year: 1970, month: 12, day: 3, hour: 12, gender: 1 } },
  { unitId: 'P2:thien_co:tai_bach:4', pos: { year: 1970, month: 6, day: 3, hour: 14, gender: 1 } },
  { unitId: 'P2:vu_khuc:tai_bach:6', pos: { year: 1970, month: 11, day: 3, hour: 18, gender: 1 } },
  { unitId: 'P2:thien_dong:tai_bach:4', pos: { year: 1970, month: 1, day: 3, hour: 6, gender: 1 } },
  { unitId: 'P2:liem_trinh:tai_bach:5', pos: { year: 1971, month: 5, day: 9, hour: 16, gender: 1 } },
  { unitId: 'P2:tham_lang:tai_bach:5', pos: { year: 1970, month: 11, day: 9, hour: 18, gender: 1 } },
  { unitId: 'P2:cu_mon:tai_bach:4', pos: { year: 1970, month: 6, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:cu_mon:tai_bach:5', pos: { year: 1970, month: 3, day: 21, hour: 22, gender: 1 } },
  { unitId: 'P2:thien_tuong:tai_bach:6', pos: { year: 1985, month: 8, day: 13, hour: 4, gender: 1 } },
  { unitId: 'P2:thien_luong:tai_bach:4', pos: { year: 1970, month: 3, day: 21, hour: 10, gender: 1 } },
  { unitId: 'P2:pha_quan:tai_bach:6', pos: { year: 1971, month: 3, day: 27, hour: 18, gender: 1 } },
  { unitId: 'P2:pha_quan:tai_bach:7', pos: { year: 1970, month: 4, day: 3, hour: 2, gender: 1 } },
  { unitId: 'P2:tu_vi:quan_loc:4', pos: { year: 1970, month: 11, day: 21, hour: 6, gender: 1 } },
  { unitId: 'P2:vu_khuc:quan_loc:3', pos: { year: 1971, month: 2, day: 15, hour: 6, gender: 1 } },
  { unitId: 'P2:vu_khuc:quan_loc:4', pos: { year: 1970, month: 8, day: 15, hour: 16, gender: 1 } },
  { unitId: 'P2:tham_lang:quan_loc:3', pos: { year: 1970, month: 7, day: 15, hour: 2, gender: 1 } },
  { unitId: 'P2:thien_tuong:quan_loc:11', pos: { year: 1970, month: 2, day: 21, hour: 14, gender: 1 } },
  { unitId: 'P2:pha_quan:quan_loc:7', pos: { year: 1970, month: 11, day: 9, hour: 18, gender: 1 } },
  { unitId: 'P2:tu_vi:phu_the:6', pos: { year: 1970, month: 5, day: 15, hour: 18, gender: 1 } },
  { unitId: 'P2:thien_co:phu_the:4', pos: { year: 1970, month: 2, day: 9, hour: 0, gender: 1 } },
  { unitId: 'P2:liem_trinh:phu_the:4', pos: { year: 1970, month: 4, day: 21, hour: 8, gender: 1 } },
  { unitId: 'P2:liem_trinh:phu_the:5', pos: { year: 1971, month: 8, day: 21, hour: 20, gender: 1 } },
  { unitId: 'P2:thai_am:phu_the:3', pos: { year: 1970, month: 1, day: 21, hour: 4, gender: 1 } },
  { unitId: 'P2:tham_lang:phu_the:4', pos: { year: 1970, month: 5, day: 27, hour: 18, gender: 1 } },
  { unitId: 'P2:cu_mon:phu_the:5', pos: { year: 1970, month: 1, day: 21, hour: 14, gender: 1 } },
  { unitId: 'P2:thien_tuong:phu_the:5', pos: { year: 1970, month: 1, day: 21, hour: 12, gender: 1 } },
  { unitId: 'P2:thien_luong:phu_the:4', pos: { year: 1970, month: 2, day: 3, hour: 12, gender: 1 } },
  { unitId: 'P2:liem_trinh:thien_di:3', pos: { year: 1985, month: 8, day: 13, hour: 4, gender: 1 } },
  { unitId: 'P2:liem_trinh:thien_di:4', pos: { year: 1981, month: 7, day: 11, hour: 12, gender: 1 } },
  { unitId: 'P2:pha_quan:thien_di:2', pos: { year: 1970, month: 1, day: 3, hour: 4, gender: 1 } },
  { unitId: 'P2:cu_mon:no_boc:2', pos: { year: 1970, month: 3, day: 15, hour: 12, gender: 1 } },
  { unitId: 'P2:thien_phu:phuc_duc:2', pos: { year: 1970, month: 3, day: 3, hour: 20, gender: 1 } },
]);

test('1: canonical release counts (1840/1593/247), 33/42 P11B released, 9/42 honestly AI_REJECTED/WITHHELD, and zero new AUTHORITY_V2 keys', () => {
  assert.ok(P11B_COHORT, 'major-p11b-p4 cohort must be registered');
  assert.equal(P11B_COHORT.unitIds.length, 42);
  assert.equal(P11B_RELEASED_IDS.length, 33);
  assert.equal(P11B_WITHHELD_IDS.length, 9);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);

  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  // Verify all 9 honestly rejected P11B units carry AI_REJECTED ledger receipts
  for (const uid of P11B_WITHHELD_IDS) {
    const token = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(token);
    assert.equal(cand.publication, 'withheld', `${uid} must be withheld`);
    assert.equal(Object.hasOwn(cand, 'publicContent'), false, `${uid} must carry no publicContent`);
    const entry = LEDGER_BY_ID.get(token);
    assert.ok(entry, `${uid} must exist in ledger`);
    const last = entry.aiVerification.at(-1);
    assert.equal(last.decision, 'rejected', `${uid} last decision must be rejected`);
    assert.equal(last.profileId, 'carbon-high-editorial');
    assert.equal(last.model, 'gemini-4-carbon-high');
    assert.equal(last.reviewedDigest, entry.contentDigest);
  }

  // Verify all 33 P11B units (or their live CO1-NONNET successor) carry carbon-high-editorial approval + pass hygiene
  for (const origUid of P11B_RELEASED_IDS) {
    const succId = RETIRED_BY_SUCCESSOR[origUid];
    const uid = succId && CANDIDATES_BY_ID.get(tokenOf(succId))?.publication === 'released' ? succId : origUid;
    if (uid !== origUid) {
      assert.equal(CANDIDATES_BY_ID.get(tokenOf(origUid))?.publication, 'withheld', `retired ${origUid} must be withheld`);
    }
    const token = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(token);
    assert.equal(cand.publication, 'released', `${uid} must be released`);
    const entry = LEDGER_BY_ID.get(token);
    assert.equal(entry.contentDigest, cand.contentDigest);
    const last = entry.aiVerification.at(-1);
    assert.equal(last.decision, 'approved');
    assert.equal(last.profileId, 'carbon-high-editorial');
    assert.equal(last.model, 'gemini-4-carbon-high');
    assert.equal(last.reviewedDigest, cand.contentDigest);

    const pc = cand.publicContent;
    assert.equal(validPublicContent(pc, uid), true, `${uid} validPublicContent`);
    assert.equal(rightsWordingIn(pc), false, `${uid} rightsWordingIn`);
    assert.equal(sectionNoticeProblem(pc), null, `${uid} sectionNoticeProblem`);
    assert.equal(j2_604NoticeProblem({ starId: token, contentDigest: cand.contentDigest, publicContent: pc }), null, `${uid} j2_604NoticeProblem`);

    const texts = servedTexts(pc);
    const wc = texts.join(' ').trim().split(/\s+/u).filter(Boolean).length;
    assert.ok(wc <= 599, `${uid} served word count ${wc} must be <= 599`);
    for (const t of texts) {
      assert.equal(/\p{Script=Han}/u.test(t), false, `${uid} must have 0 raw Han`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `${uid} PRIVATE_PUBLIC_TEXT`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(t), false, `${uid} PUBLIC_MARKUP_CONTROL`);
      assert.deepEqual(personalPredictionHits(t), [], `${uid} personalPredictionHits`);
      assert.deepEqual(textRegressionReasons(t), [], `${uid} textRegressionReasons`);
    }
  }

  // Live AUTHORITY_V2 active keys (86 post-Scope-009)
  const activeKeys = defaultV3Release.activeDecisionIds();
  assert.equal(activeKeys.length, 86, `expected 86 active AUTHORITY_V2 keys, got ${activeKeys.length}`);
});

test('2: all 33/33 released P11B units serve live on real ENGINE_CAST charts, P2:cu_mon:tat_ach:3 respects natal hoa_ky controls, and 9/9 withheld never serve', () => {
  assert.equal(defaultV3Release.warm(), true);
  assert.deepEqual(P11B_POSITIVE_WITNESSES.map((w) => w.unitId), [...P11B_RELEASED_IDS]);

  for (const { unitId, pos } of P11B_POSITIVE_WITNESSES) {
    const succId = RETIRED_BY_SUCCESSOR[unitId];
    const activeId = succId && CANDIDATES_BY_ID.get(tokenOf(succId))?.publication === 'released' ? succId : unitId;
    const [, starId, palaceId] = activeId.split(':');
    const cast = normalizedChartCastOf({ ...pos, name: '' });
    assert.equal(cast?.chart?.ok, true, `witness chart must cast for ${activeId}`);
    const prepared = defaultV3Release.prepareCast(cast);
    const tr = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId, palaceId }, prepared);
    assert.equal(tr.response.availability, 'released', `${activeId} must serve availability=released on positive witness`);
    assert.ok(tr.served.some((s) => s.unitId === activeId), `${activeId} must appear in served units`);
    assert.equal(tr.served.some((s) => P11B_WITHHELD_SET.has(s.unitId)), false, 'withheld P11B units must never serve');
    assert.equal(tr.served.some((s) => s.unitId === 'P2:cu_mon:tat_ach:2'), false, 'withheld P2:cu_mon:tat_ach:2 must never serve');
  }

  // Explicit natal hoa_ky negative controls for P2:cu_mon:tat_ach:3 (Giáp 1984-02-22 h=2 g=1 & Đinh 1987-09-22 h=16 g=1)
  for (const ctrl of [
    { year: 1984, month: 2, day: 22, hour: 2, gender: 1, name: '' },
    { year: 1987, month: 9, day: 22, hour: 16, gender: 1, name: '' },
  ]) {
    const cast = normalizedChartCastOf(ctrl);
    assert.equal(cast?.chart?.ok, true);
    const prepared = defaultV3Release.prepareCast(cast);
    const tr = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId: 'cu_mon', palaceId: 'tat_ach' }, prepared);
    assert.equal(
      tr.served.some((s) => s.unitId === 'P2:cu_mon:tat_ach:3'),
      false,
      `P2:cu_mon:tat_ach:3 must NOT unconditionally serve when natal hoa_ky is in tat_ach (${ctrl.year}-${ctrl.month}-${ctrl.day})`,
    );
  }

  // Explicit host-absent negative control: host absent from target palace never serves P11B reading
  const negCast = normalizedChartCastOf({ year: 1970, month: 1, day: 15, hour: 12, gender: 1, name: '' });
  const negPrep = defaultV3Release.prepareCast(negCast);
  const cuMonPalace = negCast.chart.palaces.find((p) => p.stars.some((s) => s.starId === 'cu_mon'))?.functionId;
  assert.equal(cuMonPalace, 'tat_ach');
  const negRes = defaultV3Release.interpretCastIdentified(negCast, 'COMPUTED', { starId: 'cu_mon', palaceId: 'tai_bach' }, negPrep);
  assert.equal(negRes.served.some((s) => P11B_RELEASED_IDS.includes(s.unitId)), false, 'P11B unit must not serve when host star is absent from target palace');

  // Sweep the 9 withheld P11B cells across deterministic charts to verify 0 public emission
  const withheldCells = [...new Set(P11B_WITHHELD_IDS.map((id) => {
    const [, starId, palaceId] = id.split(':');
    return `${starId}|${palaceId}`;
  }))];
  for (let month = 1; month <= 12; month += 1) {
    const cast = normalizedChartCastOf({ year: 1970, month, day: 15, hour: (month * 2) % 24, gender: 1, name: '' });
    if (!cast?.chart?.ok) continue;
    const prepared = defaultV3Release.prepareCast(cast);
    for (const cellKey of withheldCells) {
      const [starId, palaceId] = cellKey.split('|');
      const tr = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId, palaceId }, prepared);
      assert.equal(tr.served.some((s) => P11B_WITHHELD_SET.has(s.unitId)), false, `withheld P11B unit leaked on ${cellKey}`);
    }
  }
});

test('3: strict V3 prose hygiene passes globally with 0 offenders and exact stratum totals after Phase 11B', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.released, LIVE.released);
  assert.equal(result.counts.withheld, LIVE.withheld);
  assert.equal(result.counts.offendingUnits, 0);
  assert.equal(result.metrics.disclosureToBodyRatio.strata.MAJ_EXP.count, LIVE.majExp);
  assert.equal(result.metrics.disclosureToBodyRatio.strata.SUP_EXP.count, LIVE.supExp);
  assert.equal(result.metrics.disclosureToBodyRatio.strata.LEVEL_C.count, LIVE.levelC);
  assert.equal(result.metrics.disclosureToBodyRatio.strata.FORMATION.count, LIVE.releasedFormations);
  assert.equal(LIVE.majExp + LIVE.supExp + LIVE.levelC + LIVE.releasedFormations, LIVE.released);
});
