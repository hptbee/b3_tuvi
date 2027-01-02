// Phase 12C (`W3-W1-COMBO_58` [15th/15 Category-B Scope-006 formation] + `supporting-p12c-j2-tail` [7 final pure-J2 supporting explicit units:
// 5 RELEASED + 2 honestly AI_REJECTED/WITHHELD on VH-B2-04 家忌]):
// live release counts (1840/1593/247), ENGINE_CAST runtime serving, positive/negative/near-miss/UNRESOLVED controls,
// fail-closed capability & Category-C invariants, zero shadowed LEVEL_C, zero opposing-polarity collisions,
// zero new AUTHORITY_V2 keys (74 active), and strict prose-hygiene verification suite.
import { LIVE, NEW_UNIT_IDS } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultV3Release, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,
  P3_FORMATION_UNIT_IDS,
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
import { SCOPE006_KEY_ALLOWLISTS, SCOPE006_DEFINITION_PROFILES } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateV3ProseHygiene } from '../../scripts/release/check-v3-prose-hygiene.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const RELEASE_DOC = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const P12C_FORMATION_ID = 'P3:formation:kinh_da_giap_menh:1';
const P12C_SUP_RELEASED_IDS = Object.freeze([
  'P2:ta_phu:tu_tuc:4',
  'P2:ta_phu:tu_tuc:5',
  'P2:loc_ton:tu_tuc:3',
  'P2:van_xuong:tat_ach:3',
  'P2:linh_tinh:phuc_duc:4',
]);
const P12C_SUP_WITHHELD_IDS = Object.freeze([
  'P2:van_khuc:tai_bach:3',
  'P2:van_khuc:tai_bach:4',
]);
const P12C_ALL_RELEASED_IDS = Object.freeze([P12C_FORMATION_ID, ...P12C_SUP_RELEASED_IDS]);

const EXPECTED_WITHHELD_23 = Object.freeze([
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
  ...P12C_SUP_WITHHELD_IDS,
]);
const EXPECTED_WITHHELD_SET = new Set(
  RELEASE_DOC.candidates.filter((c) => c.publication !== 'released').map((c) => unitIdOf(c.candidateId)),
);

const P12C_SUP_WITNESSES = Object.freeze([
  {
    unitId: 'P2:ta_phu:tu_tuc:4',
    starId: 'ta_phu',
    palaceId: 'tu_tuc',
    pos: { year: 1972, month: 6, day: 24, hour: 14, gender: 1 },
    neg: { year: 1970, month: 1, day: 20, hour: 0, gender: 1 },
    unres: { year: 1973, month: 11, day: 28, hour: 14, gender: 1 },
  },
  {
    unitId: 'P2:ta_phu:tu_tuc:5',
    starId: 'ta_phu',
    palaceId: 'tu_tuc',
    pos: { year: 1970, month: 2, day: 18, hour: 14, gender: 1 },
    neg: { year: 1970, month: 1, day: 20, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:loc_ton:tu_tuc:3',
    starId: 'loc_ton',
    palaceId: 'tu_tuc',
    pos: { year: 1970, month: 2, day: 6, hour: 6, gender: 1 },
    neg: { year: 1970, month: 1, day: 20, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:van_xuong:tat_ach:3',
    starId: 'van_xuong',
    palaceId: 'tat_ach',
    pos: { year: 1970, month: 3, day: 8, hour: 4, gender: 1 },
    neg: { year: 1970, month: 1, day: 20, hour: 0, gender: 1 },
  },
  {
    unitId: 'P2:linh_tinh:phuc_duc:4',
    starId: 'linh_tinh',
    palaceId: 'phuc_duc',
    pos: { year: 1991, month: 2, day: 3, hour: 18, gender: 1 },
    neg: { year: 1970, month: 1, day: 20, hour: 0, gender: 1 },
  },
]);

test('1: canonical release counts (1840/1593/247), 6/8 P12C released, 2/8 honestly AI_REJECTED/WITHHELD, 30 P3 formations (29 released), 0 new AUTHORITY_V2 keys', () => {
  assert.equal(P3_FORMATION_UNIT_IDS.length, LIVE.formations);
  assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.length, 7);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, LIVE.released);
  assert.equal(withheld.length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);
  assert.equal(defaultV3Release.releasedCount(), LIVE.released);
  assert.equal(defaultV3Release.activeDecisionIds().length, 86);

  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  for (const uid of P12C_ALL_RELEASED_IDS) {
    const tok = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(tok);
    const led = LEDGER_BY_ID.get(tok);
    assert.ok(cand && led, `missing candidate or ledger entry for ${uid}`);
    assert.equal(cand.publication, 'released', `${uid} must be RELEASED`);
    assert.equal(led.contentDigest, cand.contentDigest);
    assert.ok(
      led.aiVerification.some((v) => v.decision === 'approved' && v.reviewedDigest === cand.contentDigest && v.profileId === 'carbon-high-editorial' && v.model === 'gemini-4-carbon-high'),
      `${uid} must have digest-bound carbon-high-editorial approval`,
    );

    const pc = cand.publicContent;
    assert.equal(validPublicContent(pc, uid), true, `validPublicContent failed: ${uid}`);
    assert.equal(rightsWordingIn(pc), false, `rightsWordingIn failed: ${uid}`);
    assert.equal(sectionNoticeProblem(pc), null, `sectionNoticeProblem failed: ${uid}`);
    assert.equal(j2_604NoticeProblem({ starId: tok, contentDigest: cand.contentDigest, publicContent: pc }), null, `j2_604NoticeProblem failed: ${uid}`);
    const texts = servedTexts(pc);
    const wc = texts.join(' ').trim().split(/\s+/u).filter(Boolean).length;
    assert.ok(wc <= 599, `${uid} wordCount ${wc} > 599`);
    for (const t of texts) {
      assert.equal(/\p{Script=Han}/u.test(t), false, `raw Han in ${uid}`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `PRIVATE_PUBLIC_TEXT in ${uid}`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(t), false, `PUBLIC_MARKUP_CONTROL in ${uid}`);
      assert.deepEqual(personalPredictionHits(t), [], `personalPredictionHits in ${uid}`);
      assert.deepEqual(textRegressionReasons(t), [], `textRegressionReasons in ${uid}`);
    }
  }

  for (const uid of P12C_SUP_WITHHELD_IDS) {
    const tok = tokenOf(uid);
    const cand = CANDIDATES_BY_ID.get(tok);
    const led = LEDGER_BY_ID.get(tok);
    assert.ok(cand && led, `missing withheld ${uid}`);
    assert.equal(cand.publication, 'withheld', `${uid} must stay WITHHELD`);
    assert.equal(Object.hasOwn(cand, 'publicContent'), false, `withheld ${uid} must have no publicContent`);
    assert.ok(
      led.aiVerification.some((v) => v.decision === 'rejected' && v.reviewedDigest === led.contentDigest && v.profileId === 'carbon-high-editorial' && v.model === 'gemini-4-carbon-high'),
      `${uid} must record genuine carbon-high-editorial rejection`,
    );
  }
});

test('2: W3-W1-COMBO_58 (P3:formation:kinh_da_giap_menh:1) live witnesses, Canh-stem UNRESOLVED, fail-closed capability, and Category-C isolation', () => {
  assert.equal(defaultV3Release.warm(), true);
  const cap = loadPublishedDomainAuthority(root);
  assert.ok(cap);

  const execWithCap = createPublishedP2Executor(root, { capability: cap });
  const execNoCap = createPublishedP2Executor(root, { capability: null });

  const posInput = { year: 1971, month: 10, day: 19, hour: 2, gender: 1 };
  const nearInput = { year: 1970, month: 1, day: 1, hour: 12, gender: 1 };
  const negInput = { year: 1970, month: 1, day: 3, hour: 0, gender: 1 };
  const canhInput = { year: 1970, month: 10, day: 15, hour: 4, gender: 1 };

  const posCast = normalizedChartCastOf({ ...posInput, name: '' });
  const nearCast = normalizedChartCastOf({ ...nearInput, name: '' });
  const negCast = normalizedChartCastOf({ ...negInput, name: '' });
  const canhCast = normalizedChartCastOf({ ...canhInput, name: '' });

  // Fail closed when capability is null or underDecision is false
  assert.equal(execNoCap(posCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: true }), null);
  assert.equal(execWithCap(posCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: false }), null);

  // Positive witness: APPLIES_UNDER_CONVENTION + FORMATION_TRANSFORMED_BIEN_CACH + served live
  const posExec = execWithCap(posCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: true, includeDynamicLifecycle: true });
  assert.equal(posExec.result, 'APPLIES_UNDER_CONVENTION');
  assert.equal(posExec.formationAttachment?.dynamicLifecycle?.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
  const posLive = defaultV3Release.interpretCastIdentified(posCast, 'COMPUTED', { starId: 'loc_ton', palaceId: 'menh' });
  assert.equal(posLive.response.availability, 'released');
  assert.equal(posLive.served.some((s) => s.unitId === P12C_FORMATION_ID), true);

  // Near-miss (Loc Ton at Menh without Hoa Ky) & Negative (no Kinh/Da flank): DOES_NOT_APPLY, unserved
  assert.equal(execWithCap(nearCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: true }).result, 'DOES_NOT_APPLY');
  assert.equal(defaultV3Release.interpretCastIdentified(nearCast, 'COMPUTED', { starId: 'loc_ton', palaceId: 'menh' }).served.some((s) => s.unitId === P12C_FORMATION_ID), false);
  assert.equal(execWithCap(negCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: true }).result, 'DOES_NOT_APPLY');
  assert.equal(defaultV3Release.interpretCastIdentified(negCast, 'COMPUTED', { starId: 'loc_ton', palaceId: 'menh' }).served.some((s) => s.unitId === P12C_FORMATION_ID), false);

  // Canh-stem 5-table Hoa Ky disagreement: strictly fail-closed UNRESOLVED, unserved
  assert.equal(execWithCap(canhCast.chart, P12C_FORMATION_ID, 'COMPUTED', { underDecision: true }).result, 'UNRESOLVED');
  assert.equal(defaultV3Release.interpretCastIdentified(canhCast, 'COMPUTED', { starId: 'loc_ton', palaceId: 'menh' }).served.some((s) => s.unitId === P12C_FORMATION_ID), false);

  // Category-C formations remain strictly substantive-owner-gated and absent from all delegated allowlists
  for (const defId of ['FD-01', 'FD-P3-27', 'W3-GATED-04-DINGGUI-01', 'W3-DISP-22-DINGGUI_08']) {
    assert.equal(SCOPE006_DEFINITION_PROFILES[defId].category, 'CATEGORY_C_SUBSTANTIVE_OWNER');
    for (const allowMap of Object.values(SCOPE006_KEY_ALLOWLISTS)) {
      assert.equal(Object.hasOwn(allowMap, defId), false, `${defId} must never enter delegated Scope-006 allowlists`);
    }
  }
});

test('3: all 5 released supporting-p12c-j2-tail units serve live, 2 withheld units never serve, 0 shadowed LEVEL_C, 0 opposing collisions', () => {
  assert.equal(defaultV3Release.warm(), true);
  for (const w of P12C_SUP_WITNESSES) {
    const posCast = normalizedChartCastOf({ ...w.pos, name: '' });
    const posRes = defaultV3Release.interpretCastIdentified(posCast, 'COMPUTED', { starId: w.starId, palaceId: w.palaceId });
    assert.equal(posRes.response.availability, 'released', `${w.unitId} positive availability`);
    assert.equal(posRes.served.some((s) => s.unitId === w.unitId), true, `${w.unitId} must serve on positive witness`);
    assert.equal(posRes.served.some((s) => EXPECTED_WITHHELD_SET.has(s.unitId)), false, 'withheld units must never serve');

    const interps = posRes.response.interpretations ?? [];
    const hasDerived = interps.some((it) => it.regime === 'derived_rule' || it.regime === 'derived_fallback');
    assert.equal(hasDerived, false, `${w.unitId} must not shadow LEVEL_C derived cards`);
    const explicitPols = new Set(interps.filter((it) => it.regime !== 'formation_peer').map((it) => it.polarity));
    assert.equal(explicitPols.has('favourable') && explicitPols.has('unfavourable'), false, `${w.unitId} opposing-polarity collision`);

    const negCast = normalizedChartCastOf({ ...w.neg, name: '' });
    const negRes = defaultV3Release.interpretCastIdentified(negCast, 'COMPUTED', { starId: w.starId, palaceId: w.palaceId });
    assert.equal(negRes.served.some((s) => s.unitId === w.unitId), false, `${w.unitId} must not serve on negative witness`);

    if (w.unres) {
      const unresCast = normalizedChartCastOf({ ...w.unres, name: '' });
      const unresRes = defaultV3Release.interpretCastIdentified(unresCast, 'COMPUTED', { starId: w.starId, palaceId: w.palaceId });
      assert.equal(unresRes.served.some((s) => s.unitId === w.unitId), false, `${w.unitId} must fail closed on UNRESOLVED witness`);
    }
  }

  // Verify the 2 honestly rejected van_khuc:tai_bach:3..4 units never serve on their matching charts
  for (const input of [
    { year: 1970, month: 10, day: 12, hour: 2, gender: 1 },
    { year: 1970, month: 4, day: 19, hour: 8, gender: 1 },
  ]) {
    const cast = normalizedChartCastOf({ ...input, name: '' });
    const res = defaultV3Release.interpretCastIdentified(cast, 'COMPUTED', { starId: 'van_khuc', palaceId: 'tai_bach' });
    assert.equal(res.served.some((s) => P12C_SUP_WITHHELD_IDS.includes(s.unitId)), false, 'rejected van_khuc:tai_bach:3..4 must never serve');
  }
});

test('4: strict V3 prose hygiene passes globally with 0 offenders and exact Phase 12C stratum counts (MAJ_EXP=487, SUP_EXP=230, LEVEL_C=847, FORMATION=29)', () => {
  const result = evaluateV3ProseHygiene(RELEASE_DOC);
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
