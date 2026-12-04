import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { sectionNoticeProblem, SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const readLfLines = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n').split('\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');

const HAN_RE = /[\u4e00-\u9fff]/;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/;
const branchOffset = (branchId, delta) => ((branchId - 1 + delta + 12) % 12) + 1;

test('Wave 13 cohorts are NOT_REGISTERED, bind exact J2 hashes, have clean 8-field editorial + OD-H5 phu_mau notice, and fail closed under AUTHORITY_V2', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json');
  assert.equal(pkg.schema, 'b3.supporting-wave13-prepared-cohorts/1');
  assert.equal(pkg.registeredInV3Release, false);
  assert.equal(pkg.count, 2);
  assert.equal(pkg.cohorts.length, 2);

  const j2Lines = readLfLines('docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');
  const j3Lines = readLfLines('docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt');
  assert.equal(j3Lines[510 - 1], '祿存子午位遷移身命逢之利祿宜');

  const cap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(cap);
  for (const k of [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR]) {
    assert.equal(liveActive.has(k), true, `${k} expected active in AUTHORITY_V2`);
  }
  for (const k of [DK.SUP_XIANGSHENG]) {
    assert.equal(liveActive.has(k), false, `${k} must stay INERT in AUTHORITY_V2`);
  }
  const closedWithoutSupBr = new Set([...liveActive].filter((k) => k !== DK.SUP_BR));

  for (const c of pkg.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.equal(c.p2Unit?.encodeStatus, 'READY_PENDING_DECISION');
    assert.ok(Array.isArray(c.p2Unit?.requiredDecisions) && c.p2Unit.requiredDecisions.length > 0);
    assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length > 0, `${c.unitId} missing sentenceMap`);

    const exactLine = j2Lines[c.j2Line - 1];
    assert.equal(c.clause, exactLine, `${c.unitId} clause must match J2:${c.j2Line}`);
    assert.equal(c.j2LineSha256, sha256Lf(exactLine), `${c.unitId} j2LineSha256 mismatch`);

    assert.ok(c.editorial && Array.isArray(c.editorial.paragraphs) && c.editorial.paragraphs.length > 0);
    for (const p of c.editorial.paragraphs) {
      assert.equal(HAN_RE.test(p), false, `${c.unitId} paragraphs must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(p), false, `${c.unitId} paragraphs must have no internal code`);
      assert.deepEqual(personalPredictionHits(p), [], `${c.unitId} paragraph failed personalPredictionHits`);
    }
    for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
      assert.equal(typeof c.editorial[field], 'string', `${c.unitId} missing editorial.${field}`);
      assert.ok(c.editorial[field].trim().length > 0, `${c.unitId} empty editorial.${field}`);
      assert.equal(HAN_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no Han characters`);
      assert.equal(INTERNAL_CODE_RE.test(c.editorial[field]), false, `${c.unitId} editorial.${field} must have no internal code`);
    }

    const unlocked = c.p2Unit.requiredDecisions.every((d) => liveActive.has(d));
    const closedUnlocked = c.p2Unit.requiredDecisions.every((d) => closedWithoutSupBr.has(d));
    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      const chart = normalizedChartCastOf(ctrl.input).chart;
      const res = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: liveActive });
      assert.equal(
        res.status,
        unlocked ? c.expectedStatuses[ctrlKey] : 'UNRESOLVED',
        `${c.unitId} [${ctrlKey}] live AUTHORITY_V2 mismatch`,
      );
      const closedRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: closedWithoutSupBr });
      assert.equal(
        closedRes.status,
        closedUnlocked ? c.expectedStatuses[ctrlKey] : 'UNRESOLVED',
        `${c.unitId} [${ctrlKey}] closed-gate mismatch`,
      );
    }
  }

  const locTon = pkg.cohorts.find((c) => c.unitId === 'P2:loc_ton:thien_di:1');
  assert.ok(locTon);
  assert.equal(locTon.j3AttributionExcluded, true);
  assert.deepEqual(locTon.p2Unit.requiredDecisions, [DK.SUP_EX1, DK.SUP_ZONE]);
  assert.equal(locTon.p2Unit.predicate.items.some((i) => i.op === 'branch' || i.op === 'native_sex'), false);

  const vanKhuc = pkg.cohorts.find((c) => c.unitId === 'P2:van_khuc:phu_mau:1');
  assert.ok(vanKhuc);
  assert.deepEqual(vanKhuc.p2Unit.requiredDecisions, [DK.SUP_BR, DK.SUP_SOLO, DK.SUP_EX1, DK.SUP_ZONE]);
  assert.equal(sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: vanKhuc.editorial.relationNoticeVi }), null);
  assert.ok(vanKhuc.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text));
});

test('Simulating active MDC-SUPCTX/1 + MDC-SUPBR/1 matches all 9 ENGINE_CAST controls, chart geometry, and partial-gate UNRESOLVED checks', () => {
  const pkg = readJson('docs/engineering/release-preparation/supporting-wave13-prepared-cohorts/wave13-prepared-cohorts.json');
  const simAll = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_BR]);
  const supCtxOnly = new Set([DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO]);
  const supBrOnly = new Set([DK.SUP_BR]);

  for (const c of pkg.cohorts) {
    for (const [ctrlKey, ctrl] of Object.entries(c.engineCastControls)) {
      const chart = normalizedChartCastOf(ctrl.input).chart;
      const byBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));
      const pal = chart.palaces.find((p) => p.functionId === c.palace);
      assert.ok(pal, `${c.unitId} [${ctrlKey}] missing palace ${c.palace}`);
      assert.equal(pal.branchId, ctrl.branchId, `${c.unitId} [${ctrlKey}] branchId mismatch`);
      assert.equal(pal.branchName, ctrl.branchName, `${c.unitId} [${ctrlKey}] branchName mismatch`);

      const stars = new Set(pal.stars.map((s) => s.starId));
      assert.equal(stars.has(c.starId), ctrl.hostPresent, `${c.unitId} [${ctrlKey}] hostPresent mismatch`);
      assert.deepEqual([...stars].sort(), [...ctrl.palaceStars].sort(), `${c.unitId} [${ctrlKey}] palaceStars mismatch`);

      const opp = byBranch.get(branchOffset(pal.branchId, 6));
      assert.equal(opp.branchId, ctrl.oppositeBranchId, `${c.unitId} [${ctrlKey}] oppositeBranchId mismatch`);
      assert.deepEqual(opp.stars.map((s) => s.starId).sort(), [...ctrl.oppositeStars].sort(), `${c.unitId} [${ctrlKey}] oppositeStars mismatch`);

      const simRes = evaluateSupportingPendingUnit({ p2Unit: c.p2Unit, chart, active: simAll });
      assert.equal(
        simRes.status,
        c.expectedStatuses[ctrlKey],
        `${c.unitId} [${ctrlKey}] expected ${c.expectedStatuses[ctrlKey]}, got ${simRes.status} (${simRes.reasons?.join(',')})`,
      );
    }
  }

  // Partial-gate isolation on positive controls
  const locTon = pkg.cohorts.find((c) => c.unitId === 'P2:loc_ton:thien_di:1');
  const locPosChart = normalizedChartCastOf(locTon.engineCastControls.positive.input).chart;
  for (const partial of [new Set([DK.SUP_EX1]), new Set([DK.SUP_ZONE]), supBrOnly, new Set()]) {
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: locTon.p2Unit, chart: locPosChart, active: partial }).status, 'UNRESOLVED');
  }
  const locTamChart = normalizedChartCastOf(locTon.engineCastControls.tamPhuongUnresolved.input).chart;
  const locTamRes = evaluateSupportingPendingUnit({ p2Unit: locTon.p2Unit, chart: locTamChart, active: new Set([DK.SUP_EX1, DK.SUP_ZONE]) });
  assert.equal(locTamRes.status, 'UNRESOLVED');
  assert.ok(locTamRes.reasons.includes('HOI_OUTSIDE_HOST'));

  const vanKhuc = pkg.cohorts.find((c) => c.unitId === 'P2:van_khuc:phu_mau:1');
  const vkPosChart = normalizedChartCastOf(vanKhuc.engineCastControls.positive.input).chart;
  for (const partial of [
    supBrOnly,
    supCtxOnly,
    new Set([DK.SUP_BR, DK.SUP_EX1, DK.SUP_ZONE]),
    new Set([DK.SUP_BR, DK.SUP_SOLO, DK.SUP_ZONE]),
    new Set([DK.SUP_BR, DK.SUP_SOLO, DK.SUP_EX1]),
  ]) {
    assert.equal(evaluateSupportingPendingUnit({ p2Unit: vanKhuc.p2Unit, chart: vkPosChart, active: partial }).status, 'UNRESOLVED');
  }
});
