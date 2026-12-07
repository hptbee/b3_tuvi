import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { evaluateSupBrLeaf, loadSupportingBrightnessProfile } from '../src/knowledge/semantics/domainContracts/supBr.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS, SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|OD-[A-Z0-9-]+|AUTHORITY_V2|SUPBR-BUG-\d+|P2:[a-z0-9_:]+|J2:\d+|W3-J2-L\d+|\bdòng \d+\b/;

const ALL_SUPBR_CTX_KEYS = new Set([DK.SUP_BR, DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);

function evalRegime(regime, chart, active, profile) {
  return evaluateSupportingPendingUnit({
    p2Unit: {
      unitId: regime.regimeId,
      requiredDecisions: regime.requiredDecisions,
      predicate: regime.predicate,
    },
    chart,
    active,
    profile,
  });
}

function collectBrightnessLeaves(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.op === 'brightness') out.push(node);
  if (Array.isArray(node.items)) {
    for (const child of node.items) collectBrightnessLeaves(child, out);
  }
  return out;
}

test('SUPBR prepared cohorts stay non-released unless Tier-1 W26 registered (RELEASED), closed when missing DK.SUP_BR, active under live AUTHORITY_V2, and clean of Han/internal codes in editorial', () => {
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');
  const v3Release = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
  const candidateById = new Map((v3Release.candidates || []).map((c) => [c.candidateId, c]));
  const tier1W26Set = new Set(SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS);
  const explicitS004Set = new Set(SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS);

  assert.equal(supbr.registeredInV3Release, false);
  assert.equal(supbr.count, 7);
  assert.equal(supbr.cohorts.length, 7);

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  assert.equal(liveActive.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false, 'legacy MDC-SUPCTX/1#SUP-XIANGSHENG must remain INERT under live AUTHORITY_V2');
  for (const k of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG, DK.SUP_BR]) {
    assert.equal(liveActive.has(k), true, `${k} is active under OD-SUPCTX-W7-01 / OD-SUP-TIER1-01 / OD-DOM-PHASE3-SCOPE005-01`);
  }
  const closedWithoutSupBr = new Set([...liveActive].filter((k) => k !== DK.SUP_BR));

  for (const c of supbr.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    const cand = candidateById.get(tokenOf(c.unitId));
    if (tier1W26Set.has(c.unitId)) {
      assert.equal(cand?.publication, 'released', `${c.unitId} Tier-1 W26 registration is released`);
    } else if (explicitS004Set.has(c.unitId)) {
      assert.ok(['withheld', 'released'].includes(cand?.publication), `${c.unitId} Explicit S004 registration must be valid`);
    } else {
      assert.equal(cand, undefined, `${c.unitId} must not be registered`);
    }
    assert.ok(Array.isArray(c.editorial?.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const p of c.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs must have no Han chars`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs must have no internal codes`);
    }
    for (const f of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      const val = c.editorial[f];
      assert.equal(typeof val, 'string', `${c.unitId} missing editorial.${f}`);
      assert.ok(val.trim().length > 0, `${c.unitId} empty editorial.${f}`);
      assert.equal(HAN_RE.test(val), false, `${c.unitId} editorial.${f} must have no Han chars`);
      assert.equal(INTERNAL_CODE_RE.test(val), false, `${c.unitId} editorial.${f} must have no internal codes`);
    }

    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      const ch = normalizedChartCastOf(ctrl).chart;
      const res = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart: ch, active: closedWithoutSupBr });
      assert.equal(res.status, 'UNRESOLVED', `${c.unitId} [${ctrlKey}] must fail closed without DK.SUP_BR`);
      for (const r of c.regimeSplit || []) {
        const rRes = evalRegime(r, ch, closedWithoutSupBr);
        if (r.requiredDecisions.some((d) => !closedWithoutSupBr.has(d))) {
          assert.equal(rRes.status, 'UNRESOLVED', `${r.regimeId} [${ctrlKey}] must fail closed without DK.SUP_BR`);
        }
      }
    }
  }
});

test('SUPBR-BUG-01: P2:kinh_duong:dien_trach:1 isolates 空劫 adverse_only to 陷地 and never falsely excludes 入廟先破後成', () => {
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');
  const profile = loadSupportingBrightnessProfile();
  const kdDt = supbr.cohorts.find((c) => c.unitId === 'P2:kinh_duong:dien_trach:1');

  assert.deepEqual(kdDt.p2Unit.requiredDecisions, [DK.SUP_BR, DK.SUP_ZONE]);
  assert.equal(kdDt.sentenceMap.length, 2);
  assert.equal(kdDt.sentenceMap[0].valence, 'MIXED');
  assert.equal(kdDt.sentenceMap[1].valence, 'UNFAVOURABLE');
  assert.ok(kdDt.polarityByRegime?.miao && kdDt.polarityByRegime?.xian_gia_khong_kiep);
  assert.equal(kdDt.polarityByRegime.miao.excludedByKongJie, false);
  assert.ok(Array.isArray(kdDt.disclosedUnresolvedBranches) && kdDt.disclosedUnresolvedBranches.length >= 2);
  assert.equal(kdDt.regimeSplit.length, 2);

  const [regMiao, regXianKK] = kdDt.regimeSplit;
  const active = new Set([DK.SUP_BR, DK.SUP_ZONE]);

  // positive: 入廟 without 空劫 -> MATCH (via 入廟先破後成)
  const posChart = normalizedChartCastOf(kdDt.engineCastControls.positive).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdDt.p2Unit, chart: posChart, active, profile }).status, 'MATCH');
  assert.equal(evalRegime(regMiao, posChart, active, profile).status, 'MATCH');
  assert.equal(evalRegime(regXianKK, posChart, active, profile).status, 'NO_MATCH');

  // miaoWithKongJie: 入廟 WITH dia_kiep in host -> STILL MATCH (must NOT be excluded by SUP-EX1)
  const miaoKKChart = normalizedChartCastOf(kdDt.engineCastControls.miaoWithKongJie).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdDt.p2Unit, chart: miaoKKChart, active, profile }).status, 'MATCH');
  assert.equal(evalRegime(regMiao, miaoKKChart, active, profile).status, 'MATCH');
  assert.equal(evalRegime(regXianKK, miaoKKChart, active, profile).status, 'NO_MATCH');

  // negative: 陷地 without 空劫 -> NO_MATCH
  const negChart = normalizedChartCastOf(kdDt.engineCastControls.negative).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdDt.p2Unit, chart: negChart, active, profile }).status, 'NO_MATCH');
  assert.equal(evalRegime(regMiao, negChart, active, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(regXianKK, negChart, active, profile).status, 'NO_MATCH');

  // xianWithKongJie: 陷地 WITH dia_khong in host -> MATCH (via adverse 陷地加空劫退祖業)
  const xianKKChart = normalizedChartCastOf(kdDt.engineCastControls.xianWithKongJie).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdDt.p2Unit, chart: xianKKChart, active, profile }).status, 'MATCH');
  assert.equal(evalRegime(regMiao, xianKKChart, active, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(regXianKK, xianKKChart, active, profile).status, 'MATCH');

  // xianOppositeKongJie: 陷地 WITH dia_khong only in opposite palace -> UNRESOLVED (OPPOSITE_ONLY)
  const xianOppChart = normalizedChartCastOf(kdDt.engineCastControls.xianOppositeKongJie).chart;
  const oppRes = evaluateSupportingPendingUnit({ p2Unit: kdDt.p2Unit, chart: xianOppChart, active, profile });
  assert.equal(oppRes.status, 'UNRESOLVED');
  assert.deepEqual(oppRes.reasons, ['OPPOSITE_ONLY']);

  // Impossible branches (寅=3, 巳=6, 申=9, 亥=12) fail closed
  for (const branchId of [3, 6, 9, 12]) {
    const r = evaluateSupBrLeaf({ starId: 'kinh_duong', branchId, grades: ['入廟'], profile, active: new Set([DK.SUP_BR]), unit: { source: 'J2' } });
    assert.equal(r.status, 'UNRESOLVED');
    assert.deepEqual(r.detail.reasons, ['IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG']);
  }
});

test('SUPBR-BUG-02: P2:van_khuc:quan_loc:1 wires SUP-SOLO, restores COSTAR_RELATION_SCOPE/OD-P3-COSTARS, and removes unsourced 得地/和平 match', () => {
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');
  const profile = loadSupportingBrightnessProfile();
  const vkQl = supbr.cohorts.find((c) => c.unitId === 'P2:van_khuc:quan_loc:1');

  assert.deepEqual(vkQl.p2Unit.requiredDecisions, [DK.SUP_BR, DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  assert.equal(vkQl.sentenceMap.length, 4);
  assert.equal(vkQl.coStarDependencies.length, 2);
  assert.equal(vkQl.disclosedUnresolvedCoStarBranches.length, 2);
  for (const dep of vkQl.coStarDependencies) {
    assert.equal(dep.blocker, 'COSTAR_RELATION_SCOPE');
    assert.equal(dep.policySeparation, 'OD-P3-COSTARS');
    assert.equal(dep.status, 'UNRESOLVED');
  }
  for (const br of vkQl.disclosedUnresolvedCoStarBranches) {
    assert.equal(br.blocker, 'COSTAR_RELATION_SCOPE');
    assert.equal(br.policySeparation, 'OD-P3-COSTARS');
    assert.equal(br.expectedStatus, 'UNRESOLVED');
  }

  const [regSolo, regXianCo, regHoiCo, regMal] = vkQl.regimeSplit;

  // Dual + solo gate enforcement: missing SUP_SOLO must fail closed UNRESOLVED
  const posChart = normalizedChartCastOf(vkQl.engineCastControls.positive).chart;
  const noSoloKeys = new Set([DK.SUP_BR, DK.SUP_EX1, DK.SUP_ZONE]);
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: posChart, active: noSoloKeys, profile }).status, 'UNRESOLVED');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: posChart, active: new Set([DK.SUP_BR]), profile }).status, 'UNRESOLVED');

  // positive (1986-11-01 h22, Mão 旺地 solo, clean): MATCH
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: posChart, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(regSolo, posChart, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(regMal, posChart, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');

  // miaoSolo (1998-11-01 h10, Dậu 入廟 solo, clean): MATCH
  const miaoSoloChart = normalizedChartCastOf(vkQl.engineCastControls.miaoSolo).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: miaoSoloChart, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(regSolo, miaoSoloChart, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');

  // negative & xianCoStar (Ngọ 陷地): UNRESOLVED on COSTAR_RELATION_SCOPE
  for (const key of ['negative', 'xianCoStar']) {
    const ch = normalizedChartCastOf(vkQl.engineCastControls[key]).chart;
    const res = evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: ch, active: ALL_SUPBR_CTX_KEYS, profile });
    assert.equal(res.status, 'UNRESOLVED', `${key} must fail closed on COSTAR_RELATION_SCOPE`);
    assert.match(res.reasons[0], /^COSTAR_RELATION_SCOPE/);
    assert.equal(evalRegime(regXianCo, ch, ALL_SUPBR_CTX_KEYS, profile).status, 'UNRESOLVED');
  }

  // miaoWithMalefic (Dậu 入廟 + hoa_tinh in host): solo branch EXCLUDED, malefic adverse/ordinary branch MATCH
  const malChart = normalizedChartCastOf(vkQl.engineCastControls.miaoWithMalefic).chart;
  const malRes = evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: malChart, active: ALL_SUPBR_CTX_KEYS, profile });
  assert.equal(malRes.status, 'EXCLUDED');
  assert.deepEqual(malRes.reasons, ['SUP_EX1_ADVERSE_TAIL_IN_HOST']);
  assert.equal(evalRegime(regMal, malChart, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');

  // miaoWithMainStar: main star in host -> NOT_SOLO -> NO_MATCH
  const mainChart = normalizedChartCastOf(vkQl.engineCastControls.miaoWithMainStar).chart;
  const mainRes = evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: mainChart, active: ALL_SUPBR_CTX_KEYS, profile });
  assert.equal(mainRes.status, 'NO_MATCH');
  assert.deepEqual(mainRes.reasons, ['NOT_SOLO']);

  // miaoWithMinorOnly: another 13-minor star in host -> UNRESOLVED (OTHER_MINOR_PRESENT)
  const minorChart = normalizedChartCastOf(vkQl.engineCastControls.miaoWithMinorOnly).chart;
  const minorRes = evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: minorChart, active: ALL_SUPBR_CTX_KEYS, profile });
  assert.equal(minorRes.status, 'UNRESOLVED');
  assert.match(minorRes.reasons[0], /^OTHER_MINOR_PRESENT:/);

  // deDiClean (Thìn 得地, no malefic): must evaluate NO_MATCH (unsourced 得地/和平 never falsely MATCH)
  const deDiChart = normalizedChartCastOf(vkQl.engineCastControls.deDiClean).chart;
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkQl.p2Unit, chart: deDiChart, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'NO_MATCH');

  // soloWithZiFuTrine: solo branch matches while co-star 會紫府左右 regime stays UNRESOLVED
  const zfChart = normalizedChartCastOf(vkQl.engineCastControls.soloWithZiFuTrine).chart;
  assert.equal(evalRegime(regSolo, zfChart, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  const zfCoRes = evalRegime(regHoiCo, zfChart, ALL_SUPBR_CTX_KEYS, profile);
  assert.equal(zfCoRes.status, 'UNRESOLVED');
  assert.equal(zfCoRes.reasons[0], 'COSTAR_RELATION_SCOPE:HOI_TU_PHU_TA_HUU');
});

test('SUPBR-BUG-03: tai_bach and no_boc cohorts separate opposing polarities across regimes and never falsely exclude adverse 陷地 bases', () => {
  const supbr = readJson('docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json');
  const profile = loadSupportingBrightnessProfile();

  for (const id of ['P2:kinh_duong:tai_bach:1', 'P2:kinh_duong:no_boc:1', 'P2:da_la:tai_bach:1', 'P2:van_khuc:no_boc:1']) {
    const c = supbr.cohorts.find((x) => x.unitId === id);
    const leaves = collectBrightnessLeaves(c.p2Unit.predicate);
    assert.ok(leaves.length >= 2, `${id} must separate opposing brightness limbs`);
    for (const l of leaves) {
      const hasMiaoWang = l.grades.some((g) => g === '入廟' || g === '旺地');
      const hasXian = l.grades.some((g) => g === '陷地');
      assert.equal(hasMiaoWang && hasXian, false, `${id} brightness leaf must never collapse 入廟/旺地 with 陷地`);
    }
    assert.ok(Array.isArray(c.regimeSplit) && c.regimeSplit.length >= 2, `${id} must define regimeSplit`);
    const valences = new Set(c.regimeSplit.map((r) => r.valence));
    assert.ok(valences.size >= 2 || id === 'P2:kinh_duong:no_boc:1', `${id} must distinguish regime polarities`);
    assert.ok(c.sentenceMap.length >= 2, `${id} must split sentenceMap by regime`);
  }

  // kinh_duong:tai_bach:1
  const kdTb = supbr.cohorts.find((c) => c.unitId === 'P2:kinh_duong:tai_bach:1');
  const [kdTbMiao, kdTbXian] = kdTb.regimeSplit;
  assert.equal(kdTbMiao.valence, 'FAVOURABLE');
  assert.equal(kdTbXian.valence, 'UNFAVOURABLE');
  const kdTbPos = normalizedChartCastOf(kdTb.engineCastControls.positive).chart;
  const kdTbNeg = normalizedChartCastOf(kdTb.engineCastControls.negative).chart;
  const kdTbAbs = normalizedChartCastOf(kdTb.engineCastControls.hostAbsent).chart;
  assert.equal(evalRegime(kdTbMiao, kdTbPos, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(kdTbXian, kdTbPos, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(kdTbMiao, kdTbNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(kdTbXian, kdTbNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdTb.p2Unit, chart: kdTbAbs, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'NO_MATCH');

  // kinh_duong:no_boc:1
  const kdNb = supbr.cohorts.find((c) => c.unitId === 'P2:kinh_duong:no_boc:1');
  const [kdNbMiao, kdNbXian] = kdNb.regimeSplit;
  assert.equal(kdNbMiao.valence, 'MIXED');
  assert.equal(kdNbXian.valence, 'UNFAVOURABLE');
  const kdNbPos = normalizedChartCastOf(kdNb.engineCastControls.positive).chart;
  const kdNbNeg = normalizedChartCastOf(kdNb.engineCastControls.negative).chart;
  const kdNbAbs = normalizedChartCastOf(kdNb.engineCastControls.hostAbsent).chart;
  assert.equal(evalRegime(kdNbMiao, kdNbPos, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(kdNbXian, kdNbPos, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(kdNbMiao, kdNbNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');
  assert.equal(evalRegime(kdNbXian, kdNbNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: kdNb.p2Unit, chart: kdNbAbs, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'NO_MATCH');

  // da_la:tai_bach:1
  const dlTb = supbr.cohorts.find((c) => c.unitId === 'P2:da_la:tai_bach:1');
  const [dlTbXian, dlTbMiao, dlTbKK] = dlTb.regimeSplit;
  assert.equal(dlTbXian.valence, 'UNFAVOURABLE');
  assert.equal(dlTbMiao.valence, 'FAVOURABLE');
  assert.equal(dlTbKK.valence, 'UNFAVOURABLE');
  const dlPos = normalizedChartCastOf(dlTb.engineCastControls.positive).chart;
  const dlNeg = normalizedChartCastOf(dlTb.engineCastControls.negative).chart;
  const dlMiaoClean = normalizedChartCastOf(dlTb.engineCastControls.miaoClean).chart;
  const dlXianKK = normalizedChartCastOf(dlTb.engineCastControls.xianWithKongJie).chart;
  const dlMiaoOpp = normalizedChartCastOf(dlTb.engineCastControls.miaoOppositeKongJie).chart;

  assert.equal(evaluateSupportingPendingUnit({ p2Unit: dlTb.p2Unit, chart: dlPos, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(dlTbXian, dlPos, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: dlTb.p2Unit, chart: dlNeg, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'EXCLUDED');
  assert.equal(evalRegime(dlTbMiao, dlNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'EXCLUDED');
  assert.equal(evalRegime(dlTbKK, dlNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: dlTb.p2Unit, chart: dlMiaoClean, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(dlTbMiao, dlMiaoClean, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  // 陷地 + 空劫 must NOT be excluded by SUP-EX1
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: dlTb.p2Unit, chart: dlXianKK, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(dlTbXian, dlXianKK, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(dlTbKK, dlXianKK, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: dlTb.p2Unit, chart: dlMiaoOpp, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'UNRESOLVED');

  // van_khuc:no_boc:1
  const vkNb = supbr.cohorts.find((c) => c.unitId === 'P2:van_khuc:no_boc:1');
  const [vkNbMiao, vkNbXian, vkNbMal] = vkNb.regimeSplit;
  assert.equal(vkNbMiao.valence, 'FAVOURABLE');
  assert.equal(vkNbXian.valence, 'UNFAVOURABLE');
  assert.equal(vkNbMal.valence, 'UNFAVOURABLE');
  const vkPos = normalizedChartCastOf(vkNb.engineCastControls.positive).chart;
  const vkNeg = normalizedChartCastOf(vkNb.engineCastControls.negative).chart;
  const vkMiaoMal = normalizedChartCastOf(vkNb.engineCastControls.miaoWithMalefic).chart;
  const vkUnstated = normalizedChartCastOf(vkNb.engineCastControls.unstatedBranchClean).chart;
  const vkMiaoOpp = normalizedChartCastOf(vkNb.engineCastControls.miaoOppositeMalefic).chart;

  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkNb.p2Unit, chart: vkPos, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(vkNbMiao, vkPos, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(vkNbXian, vkPos, ALL_SUPBR_CTX_KEYS, profile).status, 'NO_MATCH');
  // negative (Ngọ 陷地 + opposite malefic): 陷宮無分 matches without false EX-1 exclusion; malefic tail is UNRESOLVED
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkNb.p2Unit, chart: vkNeg, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'MATCH');
  assert.equal(evalRegime(vkNbXian, vkNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  assert.equal(evalRegime(vkNbMal, vkNeg, ALL_SUPBR_CTX_KEYS, profile).status, 'UNRESOLVED');
  // 入廟 + host malefic -> EXCLUDED on 入廟, MATCH on malefic tail
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkNb.p2Unit, chart: vkMiaoMal, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'EXCLUDED');
  assert.equal(evalRegime(vkNbMal, vkMiaoMal, ALL_SUPBR_CTX_KEYS, profile).status, 'MATCH');
  // Unstated 旺地/得地/和平 without malefics -> NO_MATCH (never falsely MATCH)
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkNb.p2Unit, chart: vkUnstated, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'NO_MATCH');
  assert.equal(evaluateSupportingPendingUnit({ p2Unit: vkNb.p2Unit, chart: vkMiaoOpp, active: ALL_SUPBR_CTX_KEYS, profile }).status, 'UNRESOLVED');
});

test('SUPBR-BUG-04: frozen Wave 3 research stays untouched and SUPBR_BUGFIX_AUDIT.md documents all four findings', () => {
  const manifest = readJson('scripts/research/frozen-research-manifest.json');
  for (const rel of [
    'docs/knowledge/research/phutinh-sources-wave3/rows.authored.json',
    'docs/knowledge/research/phutinh-sources-wave3/sources.generated.json',
    'docs/knowledge/research/phutinh-sources-wave3/lib.mjs',
  ]) {
    const lfText = fs.readFileSync(path.join(ROOT, rel), 'utf8').replaceAll('\r\n', '\n');
    const actual = createHash('sha256').update(lfText).digest('hex');
    assert.equal(actual, manifest.files[rel], `frozen Wave 3 file must not be mutated: ${rel}`);
  }

  const auditPath = path.join(ROOT, 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/SUPBR_BUGFIX_AUDIT.md');
  assert.ok(fs.existsSync(auditPath), 'SUPBR_BUGFIX_AUDIT.md must exist');
  const auditMd = fs.readFileSync(auditPath, 'utf8');
  for (const id of ['SUPBR-BUG-01', 'SUPBR-BUG-02', 'SUPBR-BUG-03', 'SUPBR-BUG-04', 'W3-J2-L783']) {
    assert.ok(auditMd.includes(id), `SUPBR_BUGFIX_AUDIT.md must document ${id}`);
  }
});
