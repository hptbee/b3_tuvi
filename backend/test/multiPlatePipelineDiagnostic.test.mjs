import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { evaluateFourLayerNormalizedChart, evaluateWholeChartPipeline, verifyWholeChartPipelineCompleteness } from '../private/integrationHub/wholeChartPipeline.js';
import { evaluateMultiPlatePhiTinhInteractions, PHI_TINH_MODES } from '../private/phiTinh/index.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';

const birth = { day: 28, month: 3, year: 1970, hour: 14, gender: 1 };
const viewDate = { day: 15, month: 6, year: 2029 };
const canonical = (v) => v && typeof v === 'object'
    ? Array.isArray(v) ? v.map(canonical) : Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
    : v;
const digest = (v) => createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');

test('optional multi-plate diagnostic preserves defaults and matches direct private engine', () => {
    const chart = castLocalChart(birth).normalizedChart;
    const original = structuredClone(chart);
    const defaults = evaluateFourLayerNormalizedChart(chart, { viewDate });
    const disabled = evaluateFourLayerNormalizedChart(chart, { viewDate, includeMultiPlateDiagnostic: false });
    assert.equal(defaults.ok, true);
    assert.deepEqual(disabled, defaults);
    assert.equal(Object.hasOwn(defaults.layers.layer3.temporalPointers, 'multiPlateDiagnostic'), false);

    const result = evaluateFourLayerNormalizedChart(chart, { viewDate, includeMultiPlateDiagnostic: true });
    assert.equal(result.ok, true);
    const diag = result.layers.layer3.temporalPointers.multiPlateDiagnostic;
    const direct = evaluateMultiPlatePhiTinhInteractions(chart, { viewDate });
    assert.deepEqual(diag, direct);
    assert.equal(diag.publication, 'WITHHELD');
    assert.equal(diag.interpretationAllowed, false);
    assert.equal(diag.publicExposure, false);
    assert.equal(diag.netting, false);
    assert.equal(diag.winner, null);
    assert.equal(diag.crossSchoolComparison.winner, null);
    for (const school of ['NAM_PHAI', 'TRUNG_CHAU']) {
        assert.equal(diag.crossSchoolComparison.bySchool[school].graphMode, PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX);
    }
    for (const school of ['BAC_PHAI', 'KHAM_THIEN']) {
        assert.equal(diag.crossSchoolComparison.bySchool[school].graphMode, PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET);
    }
    assert.deepEqual(chart, original);
    assert.notEqual(result.provenance.layerDigests.layer3, defaults.provenance.layerDigests.layer3);
    assert.equal(result.provenance.layerDigests.layer3, digest(result.layers.layer3));
    assert.equal(result.provenance.resultDigest, digest({ ...result, provenance: null }));
    const audit = verifyWholeChartPipelineCompleteness(chart, { viewDate, includeMultiPlateDiagnostic: true });
    assert.equal(audit.ok, true);
    assert.equal(audit.complete, true);
    assert.equal(audit.publication, 'WITHHELD');
    for (const input of [{ birthInput: birth }, { normalizedChart: chart }, birth]) {
        assert.deepEqual(evaluateWholeChartPipeline(input, { viewDate, includeMultiPlateDiagnostic: true }).layers.layer3.temporalPointers.multiPlateDiagnostic, diag);
    }
});

test('diagnostic rejects invalid options and inconsistent or uncertain contexts', () => {
    const chart = castLocalChart(birth).normalizedChart;
    assert.equal(evaluateFourLayerNormalizedChart(chart, { viewDate, includeMultiPlateDiagnostic: 'true' }).reasonCode, 'INVALID_OPTIONS');
    const getterOptions = { viewDate, get includeMultiPlateDiagnostic() { throw new Error('getter must not run'); } };
    assert.equal(evaluateFourLayerNormalizedChart(chart, getterOptions).reasonCode, 'INVALID_OPTIONS');
    assert.equal(evaluateFourLayerNormalizedChart(chart, new Proxy({ viewDate, includeMultiPlateDiagnostic: true }, {})).reasonCode, 'INVALID_OPTIONS');
    const mismatch = evaluateFourLayerNormalizedChart(chart, { viewDate, nominalAge: 20, includeMultiPlateDiagnostic: true });
    assert.equal(mismatch.ok, false);
    assert.equal(mismatch.reasonCode, 'NOMINAL_AGE_VIEW_DATE_MISMATCH');
    assert.equal(mismatch.layers.layer3.temporalPointers.multiPlateDiagnostic.ok, false);

    const changed = structuredClone(chart);
    changed.input.year += 1;
    const altered = evaluateFourLayerNormalizedChart(changed, { viewDate, includeMultiPlateDiagnostic: true });
    assert.equal(altered.ok, false);
    assert.equal(altered.reasonCode, 'CHART_INPUT_MISMATCH');
    const uncertain = castLocalChart({ day: 28, month: 3, year: 2000, hour: 14, gender: 1 }).normalizedChart;
    const boundary = evaluateFourLayerNormalizedChart(uncertain, { viewDate: { year: 2117, month: 2, day: 1 }, includeMultiPlateDiagnostic: true });
    assert.equal(boundary.ok, false);
    assert.match(boundary.reasonCode, /UNCERTAIN|NOT_EVALUABLE/);
});
