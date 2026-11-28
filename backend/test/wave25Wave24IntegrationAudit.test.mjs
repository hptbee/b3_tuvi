/**
 * backend/test/wave25Wave24IntegrationAudit.test.mjs
 *
 * Wave 25 Lane 5 (Workstream G: G01–G07) — Wave 24 Integration, Privacy &
 * Cross-Anti Handoff Verification Suite.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { evaluateTreeV3Ext, prepareFormationChartV3Ext } from '../private/formationsV3Ext/index.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { verifyWave25IntegrationAudit } from '../../docs/engineering/release-preparation/wave25-integration-handoffs/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const REPO_ROOT = path.resolve(path.dirname(__filename), '../..');

test('Wave 25 integration audit package verifies cleanly and reproduces combo_22 D-3 bypass witness cleanly without mutating private code', () => {
  const res = verifyWave25IntegrationAudit();
  assert.equal(res.ok, true);
  assert.equal(res.authItemsCount, 6);
  assert.equal(res.catalogTotal, 63);
  assert.match(res.packageSha256, /^[a-f0-9]{64}$/);

  const w23 = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json'),
      'utf8'
    )
  );
  const c22Spec = w23.workstreamD01_formationImplementationReadiness.actionableFormationSpecs.find(
    (s) => s.canonicalId === 'A3-SPEC-WM22-07'
  );
  const input = c22Spec.liveWitnesses[0].input;
  const conv = convertB3({ day: input.day, month: input.month, year: input.year });
  const { normalizedChart } = castLocalChart({
    day: input.day,
    month: input.month,
    year: input.year,
    hour: input.hour,
    gender: input.gender,
    calendarType: 'SOLAR',
    lunarOverride: {
      day: conv.lunar.lunarDay,
      month: conv.lunar.lunarMonth,
      year: conv.lunar.lunarYear,
      isLeap: conv.lunar.isLeapMonth,
      source: 'COMPUTED',
    },
  });
  const prep = prepareFormationChartV3Ext({
    chart: normalizedChart,
    schoolProfileId: 'TRUNG_CHAU',
    provenance: { kind: 'ENGINE_CAST' },
    birthContext: { hour: input.hour, gender: input.gender },
  });
  const evalBypass = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, prep.handle, {
    schoolProfileId: 'TRUNG_CHAU',
    leafGates: { d3TuHoaActive: false },
  });
  assert.equal(evalBypass.status, 'MATCH');
});
