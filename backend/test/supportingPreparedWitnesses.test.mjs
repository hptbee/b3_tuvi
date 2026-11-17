import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadSupportingBrightnessProfile, evaluateSupBrLeaf } from '../src/knowledge/semantics/domainContracts/supBr.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const v3Release = JSON.parse(readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
const registeredIds = new Set((v3Release.candidates || []).map((c) => c.candidateId));
const profile = loadSupportingBrightnessProfile(path.join(root, 'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json'));

test('13 MDC-SUPCTX/1 prepared cohorts across 12 cells remain unregistered and pass real ENGINE_CAST host controls', () => {
  const doc = JSON.parse(readFileSync(path.join(root, 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supctx-prepared/supctx-prepared-cohorts.json'), 'utf8'));
  assert.equal(doc.count, 13);
  assert.equal(doc.cohorts.length, 13);
  assert.equal(doc.registeredInV3Release, false);

  for (const c of doc.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.equal(registeredIds.has(tokenOf(c.unitId)), false, `must not be registered: ${c.unitId}`);

    const pos = normalizedChartCastOf(c.engineCastControls.positive.input);
    const posPalace = pos.chart.palaces.find((p) => p.functionId === c.palace);
    assert.ok((posPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId), `${c.unitId} positive control`);

    const neg = normalizedChartCastOf(c.engineCastControls.negative.input);
    const negPalace = neg.chart.palaces.find((p) => p.functionId === c.palace);
    assert.equal((negPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId), false, `${c.unitId} negative control`);
  }
});

test('7 MDC-SUPBR/1 prepared cohorts remain unregistered, have 8-field editorial drafts, and pass ENGINE_CAST brightness controls', () => {
  const doc = JSON.parse(readFileSync(path.join(root, 'docs/engineering/release-preparation/supporting-toan-thu-wave3-supbr-prepared/supbr-prepared-cohorts.json'), 'utf8'));
  assert.equal(doc.count, 7);
  assert.equal(doc.registeredInV3Release, false);
  const active = new Set([DK.SUP_BR]);
  const editorialFields = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];

  for (const c of doc.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.equal(registeredIds.has(tokenOf(c.unitId)), false, `must not be registered: ${c.unitId}`);
    for (const f of editorialFields) assert.ok(c.editorial?.[f], `missing ${f} on ${c.unitId}`);
    if (c.unitId === 'P2:da_la:menh:1') assert.equal(c.nativeSex, 'male');

    const wantPositiveGrade = c.unitId === 'P2:da_la:menh:1' || c.unitId === 'P2:da_la:tai_bach:1'
      ? ['陷地']
      : c.unitId === 'P2:van_khuc:quan_loc:1' ? ['入廟', '旺地'] : ['入廟'];

    const pos = normalizedChartCastOf(c.engineCastControls.positive);
    const posPalace = pos.chart.palaces.find((p) => p.functionId === c.palace);
    const posPresent = (posPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId);
    assert.equal(posPresent, true, `${c.unitId} positive host`);
    const posEval = evaluateSupBrLeaf({ starId: c.starId, branchId: posPalace.branchId, grades: wantPositiveGrade, profile, active, unit: { source: 'J2' }, starPresentAtTarget: posPresent });
    assert.equal(posEval.status, 'MATCH', `${c.unitId} positive brightness`);

    const neg = normalizedChartCastOf(c.engineCastControls.negative);
    const negPalace = neg.chart.palaces.find((p) => p.functionId === c.palace);
    const negPresent = (negPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId);
    assert.equal(negPresent, true, `${c.unitId} negative host`);
    const negEval = evaluateSupBrLeaf({ starId: c.starId, branchId: negPalace.branchId, grades: wantPositiveGrade, profile, active, unit: { source: 'J2' }, starPresentAtTarget: negPresent });
    assert.equal(negEval.status, 'NO_MATCH', `${c.unitId} negative brightness`);
  }
});
