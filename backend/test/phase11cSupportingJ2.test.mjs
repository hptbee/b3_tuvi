// Phase 11C (`supporting-p11c-j2-explicit`, 44 pure-J2 supporting-star explicit units:
// 42 RELEASED + 2 honestly AI_REJECTED/WITHHELD P2:loc_ton:tu_tuc:2 & P2:linh_tinh:phuc_duc:3)
// live release, ENGINE_CAST runtime serving, negative controls, zero shadowed LEVEL_C,
// zero new AUTHORITY_V2 keys, and strict prose-hygiene verification suite.
import { LIVE, NEW_UNIT_IDS } from '../private/integrationHub/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,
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

const P11C_WITHHELD_IDS = Object.freeze([
  'P2:loc_ton:tu_tuc:2',
  'P2:linh_tinh:phuc_duc:3',
]);
const P11C_WITHHELD_SET = new Set(P11C_WITHHELD_IDS);
const P11C_RELEASED_IDS = Object.freeze(
  SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.filter((id) => !P11C_WITHHELD_SET.has(id)),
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

test('1: canonical release counts (1840/1593/247), 42/44 P11C released, 2/44 honestly AI_REJECTED/WITHHELD, and zero new AUTHORITY_V2 keys', () => {
  assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.length, 44);
  assert.equal(P11C_RELEASED_IDS.length, 42);
  assert.equal(P11C_WITHHELD_IDS.length, 2);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, 1593);
  assert.equal(withheld.length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);
  assert.equal(defaultV3Release.releasedCount(), 1593);

  // Exact 21 withheld IDs with ZERO publicContent
  const actualWithheldIds = withheld.map((c) => unitIdOf(c.candidateId)).sort();
  assert.deepEqual(actualWithheldIds, [...EXPECTED_WITHHELD_21, ...NEW_UNIT_IDS].sort());
  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  // Verify the 2 honestly rejected P11C units carry AI_REJECTED ledger receipts
  for (const uid of P11C_WITHHELD_IDS) {
    const token = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(token);
    assert.equal(cand.publication, 'withheld', `${uid} must be withheld`);
    const entry = LEDGER_BY_ID.get(token);
    assert.ok(entry, `${uid} must exist in ledger`);
    const last = entry.aiVerification.at(-1);
    assert.equal(last.decision, 'rejected', `${uid} last decision must be rejected`);
    assert.equal(last.profileId, 'carbon-high-editorial');
    assert.equal(last.model, 'gemini-4-carbon-high');
    assert.equal(last.reviewedDigest, entry.contentDigest);
  }

  // Verify all 42 released P11C units carry carbon-high-editorial approval bound to exact digest + pass hygiene
  for (const uid of P11C_RELEASED_IDS) {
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

test('2: all 42/42 released P11C units serve live on real ENGINE_CAST charts, 2/2 withheld never serve, and 0 LEVEL_C cards shadowed', () => {
  assert.equal(defaultV3Release.warm(), true);

  const cells = [...new Set(
    SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.map((uid) => {
      const [, starId, palaceId] = uid.split(':');
      return `${starId}|${palaceId}`;
    }),
  )];

  const servedHits = new Map(P11C_RELEASED_IDS.map((id) => [id, 0]));
  const withheldServed = [];
  let shadowedLevelC = 0;

  // Sweep deterministic real ENGINE_CAST charts covering all 42 released units + negative controls
  for (let year = 1970; year <= 1981; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (let hour = 0; hour < 24; hour += 2) {
        const day = ((year * 7 + month * 5 + (hour / 2) * 3) % 28) + 1;
        const cast = normalizedChartCastOf({ year, month, day, hour, gender: 1, name: '' });
        if (!cast?.chart?.ok) continue;
        const prepared = defaultV3Release.prepareCast(cast);
        for (const cellKey of cells) {
          const [starId, palaceId] = cellKey.split('|');
          const tr = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId, palaceId }, prepared);
          if (tr.response.availability !== 'released') continue;
          for (const s of tr.served) {
            if (servedHits.has(s.unitId)) servedHits.set(s.unitId, servedHits.get(s.unitId) + 1);
            if (P11C_WITHHELD_SET.has(s.unitId)) withheldServed.push(s.unitId);
          }
          if (tr.response.interpretations.some((it) => it.regime === 'derived_rule' || it.regime === 'derived_fallback')) {
            shadowedLevelC += 1;
          }
        }
        if ([...servedHits.values()].every((n) => n > 0) && year >= 1973) break;
      }
      if ([...servedHits.values()].every((n) => n > 0) && year >= 1973) break;
    }
    if ([...servedHits.values()].every((n) => n > 0) && year >= 1973) break;
  }

  const dead = [...servedHits.entries()].filter(([, n]) => n === 0).map(([id]) => id);
  assert.deepEqual(dead, [], `all 42 released P11C units must serve on real ENGINE_CAST charts; dead=${dead.join(', ')}`);
  assert.deepEqual(withheldServed, [], 'withheld P11C units must NEVER serve publicly');
  assert.equal(shadowedLevelC, 0, 'zero LEVEL_C cards may be shadowed on P11C cells');

  // Explicit negative control: host absent from palace never serves P11C reading
  const negCast = normalizedChartCastOf({ year: 1970, month: 4, day: 6, hour: 18, gender: 1, name: '' });
  const negPrep = defaultV3Release.prepareCast(negCast);
  const taPhuPalace = negCast.chart.palaces.find((p) => p.stars.some((s) => s.starId === 'ta_phu'))?.functionId;
  assert.ok(taPhuPalace, 'expected ta_phu placed on witness chart');
  const nonHostPalace = taPhuPalace === 'huynh_de' ? 'tat_ach' : 'huynh_de';
  const negRes = defaultV3Release.interpretCastIdentified(negCast, 'COMPUTED', { starId: 'ta_phu', palaceId: nonHostPalace }, negPrep);
  assert.equal(negRes.served.some((s) => P11C_RELEASED_IDS.includes(s.unitId)), false, 'P11C unit must not serve when host star is absent from target palace');
});

test('3: strict V3 prose hygiene passes globally with 0 offenders after Phase 11C', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC, { strict: true });
  assert.equal(result.ok, true);
  assert.equal(result.counts.released, 1593);
  assert.equal(result.counts.offendingUnits, 0);
});
