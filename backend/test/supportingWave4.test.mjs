import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const v3Release = JSON.parse(readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'));
const registeredIds = new Set((v3Release.candidates || []).map((c) => c.candidateId));

test('Wave 4 prepared cohorts (co_than:tu_tuc:1, co_than:phu_the:1) remain unregistered and pass ENGINE_CAST controls', () => {
  const doc = JSON.parse(readFileSync(path.join(root, 'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json'), 'utf8'));
  assert.equal(doc.count, 2);
  assert.equal(doc.registeredInV3Release, false);
  const fields = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];

  for (const c of doc.cohorts) {
    assert.equal(c.registrationStatus, 'NOT_REGISTERED');
    assert.equal(registeredIds.has(tokenOf(c.unitId)), false);
    for (const f of fields) assert.ok(c.editorial?.[f], `missing ${f}`);

    const pos = normalizedChartCastOf(c.engineCastControls.positive);
    const posPalace = pos.chart.palaces.find((p) => p.functionId === c.palace);
    assert.ok((posPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId), `${c.unitId} positive`);

    const neg = normalizedChartCastOf(c.engineCastControls.negative);
    const negPalace = neg.chart.palaces.find((p) => p.functionId === c.palace);
    assert.equal((negPalace?.stars || []).some((s) => (s.id || s.starId) === c.starId), false, `${c.unitId} negative`);
  }
});

test('Wave 4 948-cell operational census accurately records +17 newly researched cells (225 SOURCE_RESEARCHED, 723 NO_SOURCE)', () => {
  const census = JSON.parse(readFileSync(path.join(root, 'docs/engineering/supporting-campaign/contextual-wave-4/census-wave4.generated.json'), 'utf8'));
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave4AddedResearched, 17);
  assert.equal(census.counts.SOURCE_RESEARCHED, 225);
  assert.equal(census.noSourceCells, 723);
  assert.equal(census.counts.SOURCE_READY, 101);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 109);
  assert.equal(census.counts.WAVE4_PREPARED, 2);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
