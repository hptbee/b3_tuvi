import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadPublishedP2SupportingToanThuWave3CContext } from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { deriveSupportingToanThuWave3CRecords } from '../src/knowledge/v3Release/v3Inputs.js';
import { SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS, validPublicContent, rightsWordingIn, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { readV3Text, readV3Inputs, V3_LIBRARY, deriveV3Release } from '../scripts/buildV3Release.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => readV3Text(root, p);

test('supporting wave3 batch C compiles and preserves closure with 0 CO-1 relations/disputes', () => {
  const ctx = loadPublishedP2SupportingToanThuWave3CContext(root);
  assert.deepEqual(ctx.inventory.map(r => r.unitId), [...SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS]);
  assert.equal(ctx.closure.relationCount, 0);
  assert.equal(ctx.closure.cellDisputeIds.length, 0);
  assert.ok(ctx.inventory.every(r => r.compiled && r.publication === 'WITHHELD' && !r.interpretationAllowed));
});

test('supporting wave3 batch C V3 record is WITHHELD (AI_NO_DECISION) with valid public identity', () => {
  const recs = deriveSupportingToanThuWave3CRecords(read);
  assert.equal(recs.length, 1);
  for (const r of recs) {
    assert.ok(validPublicContent(r.publicContent, r.definition.unitId));
    assert.equal(rightsWordingIn(r.publicContent), false);
  }
  const inputs = readV3Inputs(V3_LIBRARY, root);
  const { artifact, evaluation } = deriveV3Release(inputs);
  for (const id of SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS) {
    const token = tokenOf(id);
    const item = artifact.candidates.find(c => c.candidateId === token);
    const ev = evaluation.records.find(r => r.starId === token);
    assert.ok(item && ev, `candidate present: ${id}`);
    assert.equal(item.publication, 'withheld');
    assert.deepEqual(ev.reasons, ['AI_NO_DECISION']);
  }
});

test('supporting wave3 batch C executor evaluates real natal ENGINE_CAST controls for loc_ton:dien_trach', () => {
  const exec = createPublishedP2Executor(root);
  const pos = normalizedChartCastOf({ day: 1, month: 1, year: 1985, hour: 4, gender: 1, name: '' });
  const neg = normalizedChartCastOf({ day: 1, month: 1, year: 1985, hour: 0, gender: 1, name: '' });
  assert.equal(exec(pos.chart, 'P2:loc_ton:dien_trach:1', 'COMPUTED', { calculationIdentity: pos.calculationIdentity }).result, 'APPLIES');
  assert.equal(exec(neg.chart, 'P2:loc_ton:dien_trach:1', 'COMPUTED', { calculationIdentity: neg.calculationIdentity }).result, 'DOES_NOT_APPLY');
  assert.equal(exec(pos.chart, 'P2:loc_ton:dien_trach:1', 'UNCERTAIN', { calculationIdentity: pos.calculationIdentity }), null);
});
