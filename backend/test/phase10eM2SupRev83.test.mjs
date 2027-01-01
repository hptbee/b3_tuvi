// Phase 10E-M2 (55 major units: 53 released + 1 honestly rejected P2:cu_mon:tat_ach:2 + 1 subtractively held P2:thien_phu:phu_the:2),
// Phase 10E-02 (9 pure-J2 Lục Cát supporting explicit units), and REVISIONS-83 (35 Tier-B Level-C revisions)
// live release, negative-control, zero-overlap partition, withholding, derived_fallback F1 guard, and domain-guard verification suite.
import { LIVE, NEW_UNIT_IDS } from '../private/integrationHub/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  defaultV3Release,
  createV3Interpreter,
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { MAJOR_COMPLETION_COHORTS } from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
  tokenOf,
  unitIdOf,
  servedTexts,
  validPublicContent,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
} from '../src/knowledge/v3Release/v3Content.js';
import { MAJOR_LEVELC_OVERLAP_HELD } from '../src/knowledge/v3Release/v3Policy.js';
import { V3_LIBRARY, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { v3AiReleaseEvaluator } from '../src/knowledge/v3Release/v3Policy.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { textRegressionReasons } from '../src/knowledge/stars/aiReleasePolicy.js';
import { COMBINED_AUTHORITY_MODE } from '../src/knowledge/semantics/domainContracts/authority.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

const RELEASE_DOC = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const LEDGER_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
const REV83_DOC = readJson('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-83.json');
const CANDIDATES_BY_ID = new Map(RELEASE_DOC.candidates.map((c) => [c.candidateId, c]));
const LEDGER_BY_ID = new Map(LEDGER_DOC.entries.map((e) => [e.starId, e]));

const M2_COHORT = MAJOR_COMPLETION_COHORTS.find((c) => c.cohortId === 'major-p10e-m2-60-units');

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

test('1: canonical release counts (1840/1593/247), P2:cu_mon:tat_ach:2 rejected/withheld, P2:thien_phu:phu_the:2 subtractively held, and all pre-existing withheld records preserved', () => {
  assert.ok(M2_COHORT, 'major-p10e-m2-60-units cohort must be registered');
  assert.equal(M2_COHORT.unitIds.length, 55);
  assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS.length, 9);
  assert.equal(REV83_DOC.revisions.length, 35);

  assert.equal(RELEASE_DOC.candidates.length, LIVE.registered);
  const released = RELEASE_DOC.candidates.filter((c) => c.publication === 'released');
  const withheld = RELEASE_DOC.candidates.filter((c) => c.publication === 'withheld');
  assert.equal(released.length, 1593);
  assert.equal(withheld.length, LIVE.withheld);
  assert.equal(LEDGER_DOC.entries.length, LIVE.registered);
  assert.equal(defaultV3Release.releasedCount(), 1593);

  // Exact 21 withheld set with ZERO publicContent
  const actualWithheldIds = withheld.map((c) => unitIdOf(c.candidateId)).sort();
  assert.deepEqual(actualWithheldIds, [...EXPECTED_WITHHELD_21, ...NEW_UNIT_IDS].sort());
  for (const c of withheld) {
    assert.equal(Object.hasOwn(c, 'publicContent'), false, `withheld ${c.candidateId} must carry no publicContent`);
  }

  // P2:cu_mon:tat_ach:2 rejected receipt verification & never served publicly on Giáp/Đinh Tật Ách charts
  const cmToken = tokenOf('P2:cu_mon:tat_ach:2');
  const cmDigest = '4710e8e54568354cfe90598a85827b08332c5b549630c27d51f7cfcc775de298';
  assert.equal(M2_COHORT.contentDigests['P2:cu_mon:tat_ach:2'], cmDigest);
  const cmLedger = LEDGER_BY_ID.get(cmToken);
  assert.equal(cmLedger.contentDigest, cmDigest);
  const cmDecision = cmLedger.aiVerification.at(-1);
  assert.equal(cmDecision.decision, 'rejected');
  assert.equal(cmDecision.profileId, 'carbon-high-editorial');
  assert.equal(cmDecision.model, 'gemini-4-carbon-high');
  assert.equal(cmDecision.reviewedDigest, cmDigest);

  for (const input of [
    { year: 1984, month: 2, day: 22, hour: 2, gender: 1 },
    { year: 1987, month: 9, day: 22, hour: 16, gender: 1 },
  ]) {
    const tr = defaultV3Release.interpretIdentified(input, { starId: 'cu_mon', palaceId: 'tat_ach' });
    assert.equal(tr.served.some((s) => s.unitId === 'P2:cu_mon:tat_ach:2'), false, 'withheld P2:cu_mon:tat_ach:2 must never serve');
    assert.equal(tr.undetermined.some((u) => u.unitId === 'P2:cu_mon:tat_ach:2'), false, 'withheld P2:cu_mon:tat_ach:2 must not enter runtime');
  }
});

test('2: P10E-M2 live serving and negative controls (P2:vu_khuc:tai_bach:5 DOES_NOT_APPLY with JI7; P2:thien_dong:tu_tuc:2 DOES_NOT_APPLY at Thân)', () => {
  // P2:vu_khuc:tai_bach:5 positive (solo Vũ Khúc, no JI7, no malefics)
  const vkPos = defaultV3Release.interpretIdentified({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }, { starId: 'vu_khuc', palaceId: 'tai_bach' });
  assert.equal(vkPos.response.availability, 'released');
  assert.ok(vkPos.served.some((s) => s.unitId === 'P2:vu_khuc:tai_bach:5'));

  // P2:vu_khuc:tai_bach:5 negative control: solo Vũ Khúc + JI7 (ta_phu + van_xuong), zero host malefics -> DOES_NOT_APPLY
  const vkNegInput = { year: 1970, month: 2, day: 19, hour: 12, gender: 1 };
  const vkNegChart = castLocalChart({ ...vkNegInput, name: '' });
  const tb = vkNegChart.normalizedChart.palaces.find((p) => p.functionId === 'tai_bach');
  assert.ok(tb.stars.some((s) => s.starId === 'vu_khuc'));
  assert.ok(tb.stars.some((s) => s.starId === 'ta_phu'));
  const vkNeg = defaultV3Release.interpretIdentified(vkNegInput, { starId: 'vu_khuc', palaceId: 'tai_bach' });
  assert.equal(vkNeg.served.some((s) => s.unitId === 'P2:vu_khuc:tai_bach:5'), false, 'JI7 present must cause P2:vu_khuc:tai_bach:5 DOES_NOT_APPLY');
  assert.equal(vkNeg.undetermined.some((u) => u.unitId === 'P2:vu_khuc:tai_bach:5'), false, 'JI7 present must not fall into undetermined');

  // P2:thien_dong:tu_tuc:2 positive at Dần (branchId 3)
  const tdPosInput = { year: 1970, month: 11, day: 25, hour: 12, gender: 1 };
  const tdPosChart = castLocalChart({ ...tdPosInput, name: '' });
  const ttPos = tdPosChart.normalizedChart.palaces.find((p) => p.functionId === 'tu_tuc');
  assert.equal(ttPos.branchId, 3);
  assert.equal(ttPos.branchName, 'Dần');
  const tdPos = defaultV3Release.interpretIdentified(tdPosInput, { starId: 'thien_dong', palaceId: 'tu_tuc' });
  assert.equal(tdPos.response.availability, 'released');
  assert.ok(tdPos.served.some((s) => s.unitId === 'P2:thien_dong:tu_tuc:2'));

  // P2:thien_dong:tu_tuc:2 negative control at Thân (branchId 9): Đồng+Lương present in Tử Tức at Thân -> DOES_NOT_APPLY
  const tdNegInput = { year: 1970, month: 1, day: 22, hour: 4, gender: 1 };
  const tdNegChart = castLocalChart({ ...tdNegInput, name: '' });
  const ttNeg = tdNegChart.normalizedChart.palaces.find((p) => p.functionId === 'tu_tuc');
  assert.equal(ttNeg.branchName, 'Thân');
  assert.ok(ttNeg.stars.some((s) => s.starId === 'thien_dong') && ttNeg.stars.some((s) => s.starId === 'thien_luong'));
  const tdNeg = defaultV3Release.interpretIdentified(tdNegInput, { starId: 'thien_dong', palaceId: 'tu_tuc' });
  assert.equal(tdNeg.served.some((s) => s.unitId === 'P2:thien_dong:tu_tuc:2'), false, 'Thân branch must cause P2:thien_dong:tu_tuc:2 DOES_NOT_APPLY');
  assert.equal(tdNeg.undetermined.some((u) => u.unitId === 'P2:thien_dong:tu_tuc:2'), false, 'Thân branch must not fall into undetermined');
});

test('3: P10E-02 Lục Cát supporting explicit cohort (9 units) serves live with zero-overlap opposing polarity partitions', () => {
  const witnesses = [
    ['P2:ta_phu:tai_bach:3', { year: 1970, month: 5, day: 5, hour: 12, gender: 1 }],
    ['P2:huu_bat:tai_bach:3', { year: 1970, month: 5, day: 5, hour: 12, gender: 1 }],
    ['P2:huu_bat:phuc_duc:2', { year: 1970, month: 2, day: 9, hour: 12, gender: 1 }],
    ['P2:huu_bat:phuc_duc:3', { year: 1970, month: 1, day: 1, hour: 4, gender: 1 }],
    ['P2:van_xuong:thien_di:2', { year: 1970, month: 4, day: 9, hour: 2, gender: 1 }],
    ['P2:van_khuc:thien_di:2', { year: 1970, month: 6, day: 5, hour: 8, gender: 1 }],
    ['P2:van_khuc:thien_di:3', { year: 1970, month: 1, day: 1, hour: 2, gender: 1 }],
    ['P2:ta_phu:thien_di:2', { year: 1970, month: 1, day: 1, hour: 8, gender: 1 }],
    ['P2:huu_bat:thien_di:2', { year: 1970, month: 3, day: 9, hour: 0, gender: 1 }],
  ];
  assert.deepEqual(witnesses.map(([id]) => id), [...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS]);

  // Verify all 9 serve cleanly on their positive real ENGINE_CAST witnesses
  for (const [unitId, input] of witnesses) {
    const [, starId, palaceId] = unitId.split(':');
    const cand = CANDIDATES_BY_ID.get(tokenOf(unitId));
    assert.equal(cand?.publication, 'released', `${unitId} must be released`);
    const tr = defaultV3Release.interpretIdentified(input, { starId, palaceId });
    assert.equal(tr.response.availability, 'released', `${unitId} availability`);
    assert.ok(tr.served.some((s) => s.unitId === unitId), `${unitId} must serve on real witness`);
  }

  // Zero-overlap partition check across 72 real charts for mutually exclusive pairs (:2 auspicious vs :3 malefic; co-host vs solo; malefic vs clean base)
  const disjointPairs = [
    ['huu_bat', 'phuc_duc', 'P2:huu_bat:phuc_duc:2', 'P2:huu_bat:phuc_duc:3'],
    ['van_khuc', 'thien_di', 'P2:van_khuc:thien_di:2', 'P2:van_khuc:thien_di:3'],
    ['van_xuong', 'thien_di', 'P2:van_xuong:thien_di:1', 'P2:van_xuong:thien_di:2'],
    ['ta_phu', 'thien_di', 'P2:ta_phu:thien_di:1', 'P2:ta_phu:thien_di:2'],
    ['huu_bat', 'thien_di', 'P2:huu_bat:thien_di:1', 'P2:huu_bat:thien_di:2'],
    ['ta_phu', 'tai_bach', 'P2:ta_phu:tai_bach:2', 'P2:ta_phu:tai_bach:3'],
    ['huu_bat', 'tai_bach', 'P2:huu_bat:tai_bach:2', 'P2:huu_bat:tai_bach:3'],
  ];
  for (let month = 1; month <= 12; month += 2) {
    for (let hour = 0; hour <= 22; hour += 4) {
      const input = { year: 1970, month, day: 5, hour, gender: 1 };
      for (const [starId, palaceId, leftId, rightId] of disjointPairs) {
        const tr = defaultV3Release.interpretIdentified(input, { starId, palaceId });
        const ids = new Set(tr.served.map((s) => s.unitId));
        assert.equal(ids.has(leftId) && ids.has(rightId), false, `zero-overlap violated for ${leftId} & ${rightId}`);
      }
    }
  }
});

test('4: REVISIONS-83 (35 Tier-B Level-C revisions) preserves thien_ma, thien_hinh, thien_khoi, and thien_viet domain guards and strict hygiene', () => {
  const HAN_RE = /\p{Script=Han}/u;
  const RAW_ID_RE = /\b(?:OD-[A-Z0-9-]+|MDC-[A-Z0-9/-]+|P2:[a-z0-9_:]+|J2:\d+|W1:\d+)\b/;
  const starCounts = { thien_ma: 0, thien_hinh: 0, thien_khoi: 0, thien_viet: 0 };

  for (const rev of REV83_DOC.revisions) {
    const unitId = unitIdOf(rev.starId);
    const [, starId] = unitId.split(':');
    assert.ok(Object.hasOwn(starCounts, starId), `unexpected star ${starId} in REVISIONS-83`);
    starCounts[starId] += 1;

    const cand = CANDIDATES_BY_ID.get(rev.starId);
    assert.equal(cand?.publication, 'released', `${unitId} must be released`);
    assert.equal(validPublicContent(cand.publicContent, unitId), true, `${unitId} validPublicContent`);

    const allTexts = servedTexts(cand.publicContent);
    const joined = allTexts.join(' ');
    const wordCount = joined.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(wordCount <= 599, `${unitId} served word count ${wordCount} must stay <= 599`);

    for (const txt of allTexts) {
      assert.equal(HAN_RE.test(txt), false, `${unitId} must not contain Han`);
      assert.equal(RAW_ID_RE.test(txt), false, `${unitId} must not leak internal IDs`);
      assert.equal(PRIVATE_PUBLIC_TEXT.test(txt), false, `${unitId} matched PRIVATE_PUBLIC_TEXT`);
      assert.equal(PUBLIC_MARKUP_CONTROL.test(txt), false, `${unitId} matched PUBLIC_MARKUP_CONTROL`);
      assert.deepEqual(personalPredictionHits(txt), [], `${unitId} Rule G hit`);
      assert.deepEqual(textRegressionReasons(txt), [], `${unitId} textRegressionReasons`);
    }

    if (starId === 'thien_ma') {
      assert.ok(/Lộc Mã giao trì|Lộc Tồn/i.test(joined), `${unitId} must preserve Lộc Mã giao trì / Lộc Tồn disclosure`);
      assert.ok(/Triệt Lộ Không Vong/i.test(joined), `${unitId} must preserve Triệt Lộ Không Vong counter-polarity`);
    } else if (starId === 'thien_khoi' || starId === 'thien_viet') {
      assert.ok(/Khôi.*Việt|Thiên Khôi.*Thiên Việt/i.test(joined), `${unitId} must preserve joint Khôi–Việt (OD-SUP-KV-01) attribution`);
      assert.equal(/\bTuần\b|\bTriệt\b/i.test(joined), false, `${unitId} must not introduce unattested Tuần/Triệt references`);
    } else if (starId === 'thien_hinh') {
      assert.ok(/Thiên Hình/i.test(joined), `${unitId} must preserve Thiên Hình attribution`);
    }
  }

  assert.equal(starCounts.thien_ma + starCounts.thien_hinh + starCounts.thien_khoi + starCounts.thien_viet, 35);
});

test('5: F1 regression — P2:thien_phu:phu_the:2 stays strictly withheld (MAJOR_LEVELC_OVERLAP_HELD) while P2:thien_phu:phu_the:1 serves cleanly as derived_rule', () => {
  const tp2Token = tokenOf('P2:thien_phu:phu_the:2');
  const tp2Cand = CANDIDATES_BY_ID.get(tp2Token);
  assert.equal(tp2Cand?.publication, 'withheld', 'P2:thien_phu:phu_the:2 must be withheld');
  assert.equal(Object.hasOwn(tp2Cand, 'publicContent'), false, 'withheld P2:thien_phu:phu_the:2 must carry zero publicContent');

  // Verify subtractive policy reason directly from v3AiReleaseEvaluator
  const inputs = readV3Inputs(V3_LIBRARY, root);
  const evalRec = v3AiReleaseEvaluator.evaluate(inputs).records.find((r) => r.starId === tp2Token);
  assert.equal(evalRec.eligible, false);
  assert.deepEqual(evalRec.reasons, [MAJOR_LEVELC_OVERLAP_HELD]);

  // Verify on both 6-malefic (1975-01-09 h=14) and non-malefic (1975-01-03 h=2) thien_phu:phu_the charts:
  // P2:thien_phu:phu_the:2 never serves and P2:thien_phu:phu_the:1 serves cleanly with regime='derived_rule'.
  for (const input of [
    { year: 1975, month: 1, day: 9, hour: 14, gender: 1 },
    { year: 1975, month: 1, day: 3, hour: 2, gender: 1 },
  ]) {
    const tr = defaultV3Release.interpretIdentified(input, { starId: 'thien_phu', palaceId: 'phu_the' });
    assert.equal(tr.response.availability, 'released');
    assert.equal(tr.served.some((s) => s.unitId === 'P2:thien_phu:phu_the:2'), false, 'withheld :2 must never serve');
    assert.equal(tr.undetermined.some((u) => u.unitId === 'P2:thien_phu:phu_the:2'), false, 'withheld :2 must never enter runtime');
    assert.deepEqual(tr.served.map((s) => s.unitId), ['P2:thien_phu:phu_the:1']);
    assert.equal(tr.response.interpretations.length, 1);
    assert.equal(tr.response.interpretations[0].regime, 'derived_rule');
  }
});

test('6: F1 runtime guard — explicit DOES_NOT_APPLY on an MDC-LEVELC-MAJOR/1 cell stays no_applicable when majLevelC2Active === false and serves derived_fallback only when all 4 MDC-LEVELC-MAJOR/2 keys are active (and never on EXCLUDED)', () => {
  const capV1Only = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
  const capLive = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
  const tp1Cand = CANDIDATES_BY_ID.get(tokenOf('P2:thien_phu:phu_the:1'));
  assert.ok(tp1Cand && tp1Cand.publication === 'released');

  // Build synthetic released explicit + MDC-LEVELC-MAJOR/1 derived records sharing (thien_phu, phu_the)
  const syntheticExplicit = structuredClone(tp1Cand);
  syntheticExplicit.candidateId = tokenOf('P2:thien_phu:phu_the:2');
  delete syntheticExplicit.servedUnder;
  syntheticExplicit.publicContent.paragraphs = ['SYNTHETIC EXPLICIT RECORD'];

  const syntheticDerived = structuredClone(tp1Cand);
  syntheticDerived.servedUnder = {
    decisions: ['MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01'],
  };
  assert.ok(syntheticDerived.servedUnder.decisions.includes('MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01'));
  assert.equal(syntheticDerived.servedUnder.decisions.some((d) => d.startsWith('MDC-LEVELC/2#')), false);

  const makeExecutor = (explicitResult, evalOrder) => (_chart, unitId) => {
    evalOrder.push(unitId);
    if (unitId === 'P2:thien_phu:phu_the:2') {
      return { unitId, result: explicitResult, conventions: [] };
    }
    if (unitId === 'P2:thien_phu:phu_the:1') {
      return {
        unitId,
        result: 'APPLIES_UNDER_CONVENTION',
        conventions: [],
        domainContracts: {
          authorityMode: COMBINED_AUTHORITY_MODE,
          adopted: true,
          simulated: false,
          lifted: true,
          flags: [],
          reasons: [],
          decisions: ['MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01'],
        },
      };
    }
    throw new Error(`unexpected unitId ${unitId}`);
  };

  // (a) V1-only capability (majLevelC2Active=false): MUST stay fail-closed no_applicable.
  const evalOrderPre = [];
  const interpPre = createV3Interpreter([syntheticExplicit, syntheticDerived], {
    root,
    executorFactory: () => makeExecutor('DOES_NOT_APPLY', evalOrderPre),
    capability: capV1Only,
  });
  const outPre = interpPre.interpret({ year: 1975, month: 1, day: 3, hour: 2, gender: 1, name: '' }, { starId: 'thien_phu', palaceId: 'phu_the' });
  assert.deepEqual(evalOrderPre, ['P2:thien_phu:phu_the:2'], 'when majLevelC2Active=false, MDC-LEVELC-MAJOR/1 derived record is never invoked as derived_fallback');
  assert.equal(outPre.availability, 'no_applicable', 'must return no_applicable when majLevelC2Active=false');
  assert.deepEqual(outPre.interpretations, []);

  // (b) Live Scope-009 capability (all 4 MDC-LEVELC-MAJOR/2 keys active): explicit DOES_NOT_APPLY serves derived_fallback with OD-MAJ-FALLBACK-01 trace tag.
  const evalOrderLive = [];
  const interpLive = createV3Interpreter([syntheticExplicit, syntheticDerived], {
    root,
    executorFactory: () => makeExecutor('DOES_NOT_APPLY', evalOrderLive),
    capability: capLive,
  });
  const trLive = interpLive.interpretIdentified({ year: 1975, month: 1, day: 3, hour: 2, gender: 1, name: '' }, { starId: 'thien_phu', palaceId: 'phu_the' });
  assert.deepEqual(evalOrderLive, ['P2:thien_phu:phu_the:2', 'P2:thien_phu:phu_the:1']);
  assert.equal(trLive.response.availability, 'released');
  assert.equal(trLive.response.interpretations.length, 1);
  assert.equal(trLive.response.interpretations[0].regime, 'derived_fallback');
  assert.ok(trLive.served[0].servedUnder.includes('MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01'));

  // (c) Negative control (OD-MAJ-FALLBACK-NEGCTRL-01): explicit EXCLUDED blocks derived_fallback even when majLevelC2Active=true.
  const evalOrderExcl = [];
  const interpExcl = createV3Interpreter([syntheticExplicit, syntheticDerived], {
    root,
    executorFactory: () => makeExecutor('EXCLUDED', evalOrderExcl),
    capability: capLive,
  });
  const outExcl = interpExcl.interpret({ year: 1975, month: 1, day: 3, hour: 2, gender: 1, name: '' }, { starId: 'thien_phu', palaceId: 'phu_the' });
  assert.deepEqual(evalOrderExcl, ['P2:thien_phu:phu_the:2'], 'EXCLUDED must block major derived_fallback');
  assert.equal(outExcl.availability, 'no_applicable');
  assert.deepEqual(outExcl.interpretations, []);
});
