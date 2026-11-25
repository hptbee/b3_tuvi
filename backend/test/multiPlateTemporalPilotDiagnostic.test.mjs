import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTemporalPilotOnChart } from '../private/integrationHub/temporalPilot.js';
import { evaluateMultiPlatePhiTinhInteractions, PHI_TINH_MODES } from '../private/phiTinh/index.js';
import { auditTemporalThreePlateOutput } from '../private/phiTinh/temporalAndThreePlate.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';

const birth = { day: 28, month: 3, year: 1970, hour: 14, gender: 1 };
const viewDate = { day: 15, month: 6, year: 2029 };
const query = { viewDate };
const projection = (x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'numericScore'));

test('opt-in temporal multi-plate diagnostic remains private, audited and school-specific', () => {
  const before = structuredClone(birth);
  const normal = evaluateTemporalPilotOnChart(birth, query);
  const disabled = evaluateTemporalPilotOnChart(birth, query, { includeMultiPlateDiagnostic: false });
  assert.deepEqual(disabled, normal);
  assert.equal(Object.hasOwn(normal, 'multiPlateDiagnostic'), false);
  const result = evaluateTemporalPilotOnChart(birth, query, { includeMultiPlateDiagnostic: true });
  assert.equal(result.ok, true, result.reasonCode);
  const d = result.multiPlateDiagnostic;
  assert.deepEqual(d, projection(evaluateMultiPlatePhiTinhInteractions(castLocalChart(birth).normalizedChart, { viewDate })));
  assert.equal(auditTemporalThreePlateOutput(result).ok, true);
  assert.equal(d.publication, 'WITHHELD');
  assert.equal(d.interpretationAllowed, false);
  assert.equal(d.publicExposure, false);
  assert.equal(d.netting, false);
  assert.equal(d.winner, null);
  assert.equal(Object.hasOwn(d, 'numericScore'), false);
  for (const s of ['NAM_PHAI', 'TRUNG_CHAU']) assert.equal(d.crossSchoolComparison.bySchool[s].graphMode, PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX);
  for (const s of ['BAC_PHAI', 'KHAM_THIEN']) assert.equal(d.crossSchoolComparison.bySchool[s].graphMode, PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET);
  assert.deepEqual(birth, before);
});

test('opt-in rejects unsafe options and reports incoherent or uncertain dates', () => {
  assert.equal(evaluateTemporalPilotOnChart(birth, query, { includeMultiPlateDiagnostic: 'true' }).reasonCode, 'INVALID_OPTIONS');
  const getter = { get includeMultiPlateDiagnostic() { throw new Error('must not run'); } };
  assert.equal(evaluateTemporalPilotOnChart(birth, query, getter).reasonCode, 'INVALID_OPTIONS');
  assert.equal(evaluateTemporalPilotOnChart(birth, query, new Proxy({ includeMultiPlateDiagnostic: true }, {})).reasonCode, 'INVALID_OPTIONS');
  const mismatch = evaluateTemporalPilotOnChart(birth, query, { includeMultiPlateDiagnostic: true, nominalAge: 20 });
  assert.equal(mismatch.status, 'UNRESOLVED');
  assert.equal(mismatch.reasonCode, 'NOMINAL_AGE_VIEW_DATE_MISMATCH');
  assert.ok(mismatch.natalAnchor);
  assert.equal(mismatch.multiPlateDiagnostic.ok, false);
  assert.equal(mismatch.multiPlateDiagnostic.reasonCode, 'NOMINAL_AGE_VIEW_DATE_MISMATCH');
  const uncertain = evaluateTemporalPilotOnChart({ ...birth, year: 2000 }, { viewDate: { day: 1, month: 2, year: 2117 } }, { includeMultiPlateDiagnostic: true });
  assert.equal(uncertain.status, 'UNRESOLVED');
  assert.equal(uncertain.multiPlateDiagnostic.ok, false);
  assert.equal(auditTemporalThreePlateOutput(uncertain).ok, true);
  const prebirth = evaluateTemporalPilotOnChart(birth, { viewDate: { day: 1, month: 1, year: 1969 } }, { includeMultiPlateDiagnostic: true });
  assert.equal(prebirth.ok, false);
});
