// Phase 12B (`major-p12b-j2-expansion`, 48 pure-J2 major-star explicit units:
// 5 clean additive successors to Wave 11B withheld units + 43 high-impact reachable pure-J2 clauses
// across 10 non-Menh palaces; 48/48 first-pass approved by `carbon-high-editorial`, 0 rejected)
// live release, ENGINE_CAST runtime serving, positive/negative controls, CO-1 [2,5,8,11] hold controls,
// zero new AUTHORITY_V2 keys, and strict prose-hygiene verification suite.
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

const P12B_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p12b-j2-expansion');
const P12B_UNIT_IDS = Object.freeze([...(P12B_COHORT?.unitIds ?? [])]);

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
  'P2:liem_trinh:tai_bach:4',
  'P2:liem_trinh:tai_bach:6',
  'P2:thien_co:quan_loc:5',
  'P2:cu_mon:quan_loc:5',
  'P2:thai_duong:phu_the:3',
  'P2:thien_phu:phuc_duc:3',
  'P2:thai_duong:phuc_duc:6',
  'P2:cu_mon:phuc_duc:4',
  'P2:thien_co:phuc_duc:4',
  'P2:van_khuc:tai_bach:3',
  'P2:van_khuc:tai_bach:4',
]);
const EXPECTED_WITHHELD_SET = new Set(
  RELEASE_DOC.candidates.filter((c) => c.publication !== 'released').map((c) => unitIdOf(c.candidateId)),
);

const MAJOR_STARS = new Set([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
  'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
]);

const P12B_WITNESSES = Object.freeze([
  { unitId: 'P2:cu_mon:quan_loc:6', pos: { year: 1970, month: 7, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_phu:phuc_duc:4', pos: { year: 1970, month: 2, day: 15, hour: 14, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_duong:phuc_duc:7', pos: { year: 1970, month: 5, day: 15, hour: 4, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:cu_mon:phuc_duc:5', pos: { year: 1971, month: 11, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_co:phuc_duc:5', pos: { year: 1971, month: 12, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:phuc_duc:3', pos: { year: 1970, month: 5, day: 15, hour: 10, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:phuc_duc:4', pos: { year: 1974, month: 4, day: 15, hour: 4, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:phuc_duc:5', pos: { year: 1972, month: 7, day: 15, hour: 18, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_co:phuc_duc:6', pos: { year: 1970, month: 6, day: 15, hour: 12, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:vu_khuc:phuc_duc:3', pos: { year: 1976, month: 6, day: 15, hour: 10, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:vu_khuc:phuc_duc:4', pos: { year: 1971, month: 4, day: 15, hour: 22, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_dong:phuc_duc:4', pos: { year: 1971, month: 6, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:liem_trinh:phuc_duc:6', pos: { year: 1974, month: 12, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:liem_trinh:phuc_duc:7', pos: { year: 1970, month: 4, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_phu:phuc_duc:5', pos: { year: 1970, month: 5, day: 15, hour: 10, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:that_sat:phuc_duc:2', pos: { year: 1974, month: 2, day: 15, hour: 22, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_am:tai_bach:7', pos: { year: 1976, month: 7, day: 15, hour: 20, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_duong:tai_bach:4', pos: { year: 1977, month: 2, day: 15, hour: 8, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_phu:tai_bach:6', pos: { year: 1974, month: 7, day: 5, hour: 8, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:quan_loc:5', pos: { year: 1980, month: 4, day: 15, hour: 4, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 2, gender: 1 } },
  { unitId: 'P2:pha_quan:quan_loc:8', pos: { year: 1970, month: 3, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:thien_di:3', pos: { year: 1972, month: 2, day: 15, hour: 14, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_duong:thien_di:3', pos: { year: 1972, month: 3, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:vu_khuc:thien_di:3', pos: { year: 1971, month: 8, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_am:thien_di:2', pos: { year: 1972, month: 8, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_tuong:thien_di:3', pos: { year: 1973, month: 12, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:that_sat:thien_di:7', pos: { year: 1973, month: 10, day: 15, hour: 2, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:dien_trach:3', pos: { year: 1971, month: 11, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_co:dien_trach:4', pos: { year: 1973, month: 4, day: 15, hour: 18, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 2, gender: 1 } },
  { unitId: 'P2:thien_co:dien_trach:5', pos: { year: 1970, month: 4, day: 15, hour: 10, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 2, gender: 1 } },
  { unitId: 'P2:thai_duong:dien_trach:2', pos: { year: 1974, month: 3, day: 15, hour: 20, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:pha_quan:dien_trach:2', pos: { year: 1972, month: 9, day: 15, hour: 6, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_co:huynh_de:3', pos: { year: 1971, month: 1, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_duong:huynh_de:2', pos: { year: 1971, month: 9, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_phu:huynh_de:3', pos: { year: 1970, month: 7, day: 15, hour: 16, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_am:huynh_de:2', pos: { year: 1971, month: 9, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 2, gender: 1 } },
  { unitId: 'P2:thien_tuong:huynh_de:3', pos: { year: 1970, month: 9, day: 15, hour: 8, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_co:tu_tuc:8', pos: { year: 1976, month: 3, day: 15, hour: 18, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tham_lang:tu_tuc:3', pos: { year: 1976, month: 10, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_duong:tu_tuc:2', pos: { year: 1973, month: 10, day: 15, hour: 22, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_dong:tu_tuc:3', pos: { year: 1972, month: 4, day: 15, hour: 0, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thai_am:no_boc:4', pos: { year: 1970, month: 1, day: 15, hour: 12, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:liem_trinh:no_boc:2', pos: { year: 1971, month: 2, day: 15, hour: 12, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:that_sat:no_boc:2', pos: { year: 1976, month: 11, day: 15, hour: 12, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:thien_tuong:tat_ach:2', pos: { year: 1974, month: 11, day: 15, hour: 4, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:tu_vi:phu_mau:2', pos: { year: 1970, month: 5, day: 15, hour: 8, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:pha_quan:phu_mau:3', pos: { year: 1973, month: 1, day: 15, hour: 14, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
  { unitId: 'P2:liem_trinh:phu_mau:3', pos: { year: 1971, month: 12, day: 9, hour: 18, gender: 1 }, neg: { year: 1970, month: 1, day: 15, hour: 0, gender: 1 } },
]);

const CO1_PHUC_DUC_COLLISION_CONTROLS = Object.freeze([
  {
    unitId: 'P2:thien_phu:phuc_duc:4',
    withheldPredecessor: 'P2:thien_phu:phuc_duc:3',
    starId: 'thien_phu',
    malefic: 'kinh_duong',
    expectedBranch: 8,
    input: { year: 1970, month: 1, day: 3, hour: 14, gender: 1 },
  },
  {
    unitId: 'P2:thai_duong:phuc_duc:7',
    withheldPredecessor: 'P2:thai_duong:phuc_duc:6',
    starId: 'thai_duong',
    malefic: 'kinh_duong',
    expectedBranch: 11,
    input: { year: 1971, month: 5, day: 9, hour: 18, gender: 1 },
  },
  {
    unitId: 'P2:cu_mon:phuc_duc:5',
    withheldPredecessor: 'P2:cu_mon:phuc_duc:4',
    starId: 'cu_mon',
    malefic: 'kinh_duong',
    expectedBranch: 11,
    input: { year: 1971, month: 3, day: 27, hour: 16, gender: 1 },
  },
  {
    unitId: 'P2:thien_co:phuc_duc:5',
    withheldPredecessor: 'P2:thien_co:phuc_duc:4',
    starId: 'thien_co',
    malefic: 'kinh_duong',
    expectedBranch: 2,
    input: { year: 1973, month: 6, day: 3, hour: 14, gender: 1 },
  },
]);

test('1: canonical release counts (1840/1593/247), 48/48 P12B released with carbon-high-editorial approvals, 0 new AUTHORITY_V2 keys', () => {
  assert.ok(P12B_COHORT, 'major-p12b-j2-expansion cohort must be registered');
  assert.equal(P12B_UNIT_IDS.length, 48);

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

  // Verify all 48 P12B units (or their live CO1-NONNET successor) carry carbon-high-editorial approval + pass hygiene
  for (const origUid of P12B_UNIT_IDS) {
    const succId = RETIRED_BY_SUCCESSOR[origUid];
    const uid = succId && CANDIDATES_BY_ID.get(tokenOf(succId))?.publication === 'released' ? succId : origUid;
    if (uid !== origUid) {
      assert.equal(CANDIDATES_BY_ID.get(tokenOf(origUid))?.publication, 'withheld', `retired ${origUid} must be withheld`);
    }
    const token = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(token);
    assert.ok(cand, `${uid} must exist in v3-release.v1.json`);
    assert.equal(cand.publication, 'released', `${uid} must be released`);
    const entry = LEDGER_BY_ID.get(token);
    assert.ok(entry, `${uid} must exist in ai-release-ledger.json`);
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
    assert.equal(
      j2_604NoticeProblem({ starId: token, contentDigest: cand.contentDigest, publicContent: pc }),
      null,
      `${uid} j2_604NoticeProblem`,
    );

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

test('2: all 48/48 released P12B units serve live on ENGINE_CAST positive witnesses, pass negative controls, verify cu_mon:quan_loc:6 occupancy, and hold UNRESOLVED on all 4 CO-1 [2,5,8,11] phuc_duc collision charts', () => {
  assert.equal(defaultV3Release.warm(), true);
  assert.deepEqual(P12B_WITNESSES.map((w) => w.unitId), [...P12B_UNIT_IDS]);

  for (const { unitId, pos, neg } of P12B_WITNESSES) {
    const succId = RETIRED_BY_SUCCESSOR[unitId];
    const activeId = succId && CANDIDATES_BY_ID.get(tokenOf(succId))?.publication === 'released' ? succId : unitId;
    const [, starId, palaceId] = activeId.split(':');

    // Positive witness
    const posCast = normalizedChartCastOf({ ...pos, name: '' });
    assert.equal(posCast?.chart?.ok, true, `positive witness chart must cast for ${activeId}`);
    const posPrep = defaultV3Release.prepareCast(posCast);
    const posRes = defaultV3Release.interpretCastIdentified(posCast, 'COMPUTED', { starId, palaceId }, posPrep);
    assert.equal(posRes.response.availability, 'released', `${activeId} must serve availability=released on positive witness`);
    assert.ok(posRes.served.some((s) => s.unitId === activeId), `${activeId} must appear in served units`);
    assert.equal(posRes.served.some((s) => EXPECTED_WITHHELD_SET.has(s.unitId)), false, 'withheld units must never serve');

    // Exact star occupancy check on P2:cu_mon:quan_loc:6 (solo cu_mon in quan_loc + malefic present; withheld :5 never served)
    if (unitId === 'P2:cu_mon:quan_loc:6') {
      const qlPalace = posCast.chart.palaces.find((p) => p.functionId === 'quan_loc');
      assert.ok(qlPalace, 'quan_loc palace must exist');
      const majorsInQl = qlPalace.stars.filter((s) => MAJOR_STARS.has(s.starId)).map((s) => s.starId);
      assert.deepEqual(majorsInQl, ['cu_mon'], 'P2:cu_mon:quan_loc:6 witness must have cu_mon solo in quan_loc');
      assert.equal(posRes.served.some((s) => s.unitId === 'P2:cu_mon:quan_loc:5'), false, 'withheld P2:cu_mon:quan_loc:5 must never serve');
    }

    // Negative control
    const negCast = normalizedChartCastOf({ ...neg, name: '' });
    assert.equal(negCast?.chart?.ok, true, `negative control chart must cast for ${activeId}`);
    const negPrep = defaultV3Release.prepareCast(negCast);
    const negRes = defaultV3Release.interpretCastIdentified(negCast, 'COMPUTED', { starId, palaceId }, negPrep);
    assert.equal(negRes.served.some((s) => s.unitId === activeId), false, `${activeId} must NOT serve on negative control`);
  }

  // Explicit CO-1 [2,5,8,11] Kinh/Da collision controls on all 4 Group A phuc_duc successors:
  // Each chart has host star + Kinh/Da in phuc_duc at Sửu/Thìn/Mùi/Tuất, so the successor MUST hold UNRESOLVED (not serve).
  for (const ctrl of CO1_PHUC_DUC_COLLISION_CONTROLS) {
    const cast = normalizedChartCastOf({ ...ctrl.input, name: '' });
    assert.equal(cast?.chart?.ok, true, `CO-1 collision chart must cast for ${ctrl.unitId}`);
    const pdPalace = cast.chart.palaces.find((p) => p.functionId === 'phuc_duc');
    assert.ok(pdPalace, `phuc_duc palace must exist for ${ctrl.unitId}`);
    assert.equal(pdPalace.branchId, ctrl.expectedBranch, `${ctrl.unitId} CO-1 chart must place phuc_duc at branch ${ctrl.expectedBranch}`);
    assert.ok(pdPalace.stars.some((s) => s.starId === ctrl.starId), `${ctrl.starId} must occupy phuc_duc on CO-1 chart`);
    assert.ok(pdPalace.stars.some((s) => s.starId === ctrl.malefic), `${ctrl.malefic} must occupy phuc_duc on CO-1 chart`);

    const prepared = defaultV3Release.prepareCast(cast);
    const tr = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId: ctrl.starId, palaceId: 'phuc_duc' }, prepared);
    assert.equal(
      tr.served.some((s) => s.unitId === ctrl.unitId),
      false,
      `retired ${ctrl.unitId} must never serve on [2,5,8,11] ${ctrl.malefic} CO-1 collision chart`,
    );
    assert.equal(
      tr.served.some((s) => s.unitId === ctrl.withheldPredecessor),
      false,
      `withheld ${ctrl.withheldPredecessor} must never serve`,
    );
    const co1SuccId = RETIRED_BY_SUCCESSOR[ctrl.unitId];
    if (co1SuccId && CANDIDATES_BY_ID.get(tokenOf(co1SuccId))?.publication === 'released') {
      assert.ok(
        tr.served.some((s) => s.unitId === co1SuccId),
        `CO1-NONNET successor ${co1SuccId} must serve non-netting on [2,5,8,11] ${ctrl.malefic} chart`,
      );
    } else {
      assert.ok(
        (tr.undetermined ?? []).some((u) => u.unitId === ctrl.unitId),
        `${ctrl.unitId} must appear in undetermined (UNRESOLVED CO-1 hold) on [2,5,8,11] ${ctrl.malefic} chart`,
      );
    }
  }
});

test('3: strict V3 prose hygiene passes globally with 0 offenders and exact stratum totals after Phase 12B', () => {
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
  assert.ok(result.metrics.crossPalaceSimilarity.strata.LEVEL_C.pairsAboveThreshold <= 3132);
});
