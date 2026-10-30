import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { observe } from '../../docs/knowledge/research/v3-m7-t01-contract-readiness/observe-runtime.mjs';
const historical = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-m7-t01-contract-readiness/scenarios.json', import.meta.url)));
const current = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-m7-t01-readiness-consistency/observations.json', import.meta.url)));

test('historical scenarios retain observed preparation facts, without asserting proposed applicability', async () => {
 for (const s of historical.scenarios.filter(x => x.observationKind !== 'CODE_INSPECTION')) {
  const now = await observe(s), recorded = current.observations.find(x => x.id === s.id);
  assert.ok(recorded, s.id); assert.deepEqual(now, recorded.observed, s.id);
  if (now.bindingAvailability === 'AVAILABLE') {
   assert.equal(now.bindingOperands.PERIOD_POINTER_BRANCH, s.independent.pointerBranch, s.id);
   assert.equal(now.bindingOperands.NATAL_MENH_BRANCH, s.independent.menhBranch, s.id);
  }
  if (now.governance) assert.deepEqual(now.governance, {executionAuthorization:'NONE',interpretation:null,publication:'WITHHELD',method:'NONE'}, s.id);
 }
});
test('missing year identity closes readiness and explains the binding', async () => {
 const s = historical.scenarios.find(x => x.id === 'S-U06'), now = await observe(s);
 assert.equal(now.viewLunarYear, null); assert.equal(now.pointerBranch, 0);
 assert.equal(now.readinessCalculationReadiness, 'BLOCKED');
 assert.equal(now.readinessOperands.PERIOD_POINTER_BRANCH, undefined);
 assert.equal(now.bindingAvailability, 'NOT_EVALUABLE');
 assert.deepEqual(now.reasonCodes, ['MISSING_VIEW_LUNAR_YEAR_IDENTITY']);
});
