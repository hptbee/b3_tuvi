import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadPublishedP2SupportingToanThuWave3BContext } from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { deriveSupportingToanThuWave3BRecords } from '../src/knowledge/v3Release/v3Inputs.js';
import { SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS, validPublicContent, rightsWordingIn, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { readV3Text, readV3Inputs, V3_LIBRARY, deriveV3Release } from '../scripts/buildV3Release.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => readV3Text(root, p);

test('supporting wave3 batch B compiles and preserves closure with 0 CO-1 relations/disputes', () => {
  const ctx = loadPublishedP2SupportingToanThuWave3BContext(root);
  assert.deepEqual(ctx.inventory.map(r => r.unitId), [...SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS]);
  assert.equal(ctx.closure.relationCount, 0);
  assert.equal(ctx.closure.cellDisputeIds.length, 0);
  assert.ok(ctx.inventory.every(r => r.compiled && r.publication === 'WITHHELD' && !r.interpretationAllowed));
});

test('supporting wave3 batch B V3 records are WITHHELD (AI_NO_DECISION) with valid public identities', () => {
  const recs = deriveSupportingToanThuWave3BRecords(read);
  assert.equal(recs.length, 2);
  for (const r of recs) {
    assert.ok(validPublicContent(r.publicContent, r.definition.unitId));
    assert.equal(rightsWordingIn(r.publicContent), false);
  }
  const inputs = readV3Inputs(V3_LIBRARY, root);
  const { artifact, evaluation } = deriveV3Release(inputs);
  for (const id of SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS) {
    const token = tokenOf(id);
    const item = artifact.candidates.find(c => c.candidateId === token);
    const ev = evaluation.records.find(r => r.starId === token);
    assert.ok(item && ev, `candidate present: ${id}`);
    assert.equal(item.publication, 'withheld');
    assert.deepEqual(ev.reasons, ['AI_NO_DECISION']);
  }
});

test('supporting wave3 batch B executor evaluates real natal ENGINE_CAST controls (including female-only dia_kiep:menh:2)', () => {
  const exec = createPublishedP2Executor(root);
  // Hỏa Tinh in Phúc Đức positive vs absent
  const htPos = normalizedChartCastOf({ day: 1, month: 1, year: 1990, hour: 0, gender: -1, name: '' });
  const htNeg = normalizedChartCastOf({ day: 1, month: 1, year: 1990, hour: 2, gender: -1, name: '' });
  assert.equal(exec(htPos.chart, 'P2:hoa_tinh:phuc_duc:1', 'COMPUTED', { calculationIdentity: htPos.calculationIdentity }).result, 'APPLIES');
  assert.equal(exec(htNeg.chart, 'P2:hoa_tinh:phuc_duc:1', 'COMPUTED', { calculationIdentity: htNeg.calculationIdentity }).result, 'DOES_NOT_APPLY');
  assert.equal(exec(htPos.chart, 'P2:hoa_tinh:phuc_duc:1', 'UNCERTAIN', { calculationIdentity: htPos.calculationIdentity }), null);

  // Địa Kiếp in Mệnh female-only positive vs male negative vs host absent
  const dkFem = normalizedChartCastOf({ day: 1, month: 1, year: 1990, hour: 2, gender: -1, name: '' });
  const dkMale = normalizedChartCastOf({ day: 1, month: 1, year: 1990, hour: 2, gender: 1, name: '' });
  const dkAbsent = normalizedChartCastOf({ day: 1, month: 1, year: 1990, hour: 0, gender: -1, name: '' });
  assert.equal(exec(dkFem.chart, 'P2:dia_kiep:menh:2', 'COMPUTED', { calculationIdentity: dkFem.calculationIdentity }).result, 'APPLIES');
  assert.equal(exec(dkMale.chart, 'P2:dia_kiep:menh:2', 'COMPUTED', { calculationIdentity: dkMale.calculationIdentity }).result, 'DOES_NOT_APPLY');
  assert.equal(exec(dkAbsent.chart, 'P2:dia_kiep:menh:2', 'COMPUTED', { calculationIdentity: dkAbsent.calculationIdentity }).result, 'DOES_NOT_APPLY');
});
