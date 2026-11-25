// [Anti1 Wave 18] Integration, adversarial hardening, and 58/63 formation coverage tests
// across Wave-12 + Wave-16 unified extended formations, four-layer pipeline, integration hub,
// and M6 dual-envelope evidence bridge.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    WAVE16_TO_CANONICAL_STATE,
    evaluateWave16Formation,
    evaluateAllWave16Formations,
    evaluateAllPrivateExtendedFormations,
    EXTENDED_FORMATIONS_UNIFIED_SCHEMA,
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    TRUNG_CHAU_63_CATALOG_DISPOSITION,
    verifyTrungChau63CatalogDisposition,
} from '../private/trungChau60/index.js';
import {
    evaluatePrivateStructural,
    createInertSimulationToken,
} from '../private/integrationHub/index.js';
import {
    evaluateWholeChartPipeline,
    verifyWholeChartPipelineCompleteness,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));

const REAL_CHART_INPUT = Object.freeze({
    day: 28,
    month: 3,
    year: 1970,
    hour: 14,
    gender: 1,
});

// Real witness chart where WF16-01 (Song Lộc Triều Viên) matches and diverges across schools
const SONG_LOC_WITNESS_INPUT = Object.freeze({
    day: 15,
    month: 6,
    year: 1988,
    hour: 10,
    gender: 1,
});

test('58/63 unified extended formations: zero overlap, canonical normalization, and governance locks', () => {
    const cast = castLocalChart(REAL_CHART_INPUT);
    assert.equal(cast.normalizedChart.ok, true);

    const ext = evaluateAllPrivateExtendedFormations(cast.normalizedChart);
    assert.equal(ext.schema, EXTENDED_FORMATIONS_UNIFIED_SCHEMA);
    assert.equal(ext.ok, true);
    assert.equal(ext.totalEvaluated, 22);
    assert.equal(ext.wave12Count, 12);
    assert.equal(ext.wave16Count, 10);
    assert.equal(ext.entries.length, 22);

    // Exact 36 + 12 + 10 = 58 / 63 partition with zero duplicates
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.trustedV3UniqueCount, 36);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.wave12UniqueCount, 12);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.wave16UniqueCount, 10);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.extendedUniqueCount, 22);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalUniqueModeledCount, 58);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalCatalogCombinations, 63);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.overlapCount, 0);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified, true);

    const trustedSet = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const extComboSet = new Set(ext.entries.map((e) => e.combinationId));
    assert.equal(extComboSet.size, 22);
    for (const cid of extComboSet) {
        assert.equal(trustedSet.has(cid), false, `Overlap detected for ${cid}`);
    }
    assert.equal(new Set([...trustedSet, ...extComboSet]).size, 58);

    // Governance locks and normalized fields on every entry
    assert.equal(ext.publication, 'WITHHELD');
    assert.equal(ext.interpretationAllowed, false);
    assert.equal(ext.publicExposure, false);
    assert.equal(ext.netting, false);
    assert.equal(ext.winner, null);

    for (const entry of ext.entries) {
        assert.equal(typeof entry.formationKey, 'string');
        assert.equal(typeof entry.combinationId, 'string');
        assert.equal(typeof entry.canonicalState, 'string');
        assert.ok(Array.isArray(entry.activeBreakers));
        assert.ok(Array.isArray(entry.transformations));
        assert.ok(Array.isArray(entry.rescues));
        assert.ok(Array.isArray(entry.blockingContracts));
        assert.ok(Array.isArray(entry.reasonCodes));
        assert.equal(typeof entry.definitionDigest, 'string');
        assert.ok(Array.isArray(entry.sourceDigests));
        assert.equal(entry.publication, 'WITHHELD');
        assert.equal(entry.interpretationAllowed, false);
        assert.equal(entry.publicExposure, false);
        assert.equal(entry.crossSchoolComparison?.winnerSelected, null);
        assert.ok(entry.crossSchoolComparison?.byProfile);
    }
});

test('Wave-16 hardening: spoof-key rejection, Proxy/getter rejection, extra-args rejection, and calendar uncertainty fail-closed', () => {
    const cast = castLocalChart(REAL_CHART_INPUT);
    const chart = cast.normalizedChart;

    // 1. Spoof keys on chart must fail closed
    for (const spoofKey of ['authorized', 'd2Adopted', 'publicExposure', 'interpretationAllowed', 'winner', 'score']) {
        const spoofedChart = { ...chart, [spoofKey]: true };
        const res = evaluateWave16Formation(spoofedChart, 'WF16-01');
        assert.equal(res.state, 'CHUA_XAC_DINH', `Failed to reject spoof key ${spoofKey}`);
        assert.equal(res.canonicalState, 'UNRESOLVED');
        assert.ok(res.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.publicExposure, false);

        const batch = evaluateAllWave16Formations(spoofedChart);
        assert.equal(batch.ok, false);
    }

    // 2. Spoof keys in options & extra arguments rejected
    const badOpt = evaluateWave16Formation(chart, 'WF16-01', { authorized: true });
    assert.equal(badOpt.state, 'CHUA_XAC_DINH');
    assert.equal(badOpt.canonicalState, 'UNRESOLVED');
    assert.ok(badOpt.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const extraArg = evaluateWave16Formation(chart, 'WF16-01', {}, { bypass: true });
    assert.equal(extraArg.state, 'CHUA_XAC_DINH');
    assert.equal(extraArg.canonicalState, 'UNRESOLVED');
    assert.ok(extraArg.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const extraArgBatch = evaluateAllWave16Formations(chart, {}, { bypass: true });
    assert.equal(extraArgBatch.ok, false);
    assert.ok(extraArgBatch.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const extraArgUnified = evaluateAllPrivateExtendedFormations(chart, {}, { bypass: true });
    assert.equal(extraArgUnified.ok, false);
    assert.ok(extraArgUnified.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    // 3. Proxy / hostile getter rejected
    const proxyChart = new Proxy(chart, {});
    const proxyRes = evaluateWave16Formation(proxyChart, 'WF16-01');
    assert.equal(proxyRes.state, 'CHUA_XAC_DINH');
    assert.equal(proxyRes.canonicalState, 'UNRESOLVED');

    // 4. Calendar uncertainty fails closed with CALENDAR_UNCERTAIN / CALENDAR_CERTAINTY
    const uncertainChart = {
        ...chart,
        calendar: {
            ...(chart.calendar ?? {}),
            certainty: 'UNCERTAIN_BOUNDARY',
        },
    };
    const calRes = evaluateWave16Formation(uncertainChart, 'WF16-01');
    assert.equal(calRes.state, 'CHUA_XAC_DINH');
    assert.equal(calRes.canonicalState, 'UNRESOLVED');
    assert.ok(calRes.reasonCodes.includes('CALENDAR_UNCERTAIN'));
    assert.ok(calRes.blockingContracts.includes('CALENDAR_CERTAINTY'));

    const calBatch = evaluateAllWave16Formations(uncertainChart);
    assert.equal(calBatch.ok, false);
    assert.ok(calBatch.reasonCodes.includes('CALENDAR_UNCERTAIN'));

    // 5. Unknown schoolProfile rejected
    const badProfile = evaluateWave16Formation(chart, 'WF16-01', { schoolProfile: 'FAKE_SCHOOL' });
    assert.equal(badProfile.state, 'CHUA_XAC_DINH');
    assert.equal(badProfile.canonicalState, 'UNRESOLVED');
    assert.ok(badProfile.reasonCodes.includes('UNKNOWN_SCHOOL_PROFILE'));
});

test('Wave-16 schoolProfile & accurate crossSchoolComparison.byProfile / unanimous (non-hardcoded)', () => {
    const cast = castLocalChart(SONG_LOC_WITNESS_INPUT);
    const chart = cast.normalizedChart;

    // Verify canonicalState mapping contract
    assert.deepEqual(WAVE16_TO_CANONICAL_STATE, {
        DAC_CACH: 'THANH_CACH',
        PHA_CACH: 'PHA_CACH_BROKEN',
        BIEN_CACH: 'BIEN_CACH',
        BINH_THUONG: 'PHA_CACH_CONDITIONAL',
        KHONG_THANH_CACH: 'KHONG_THANH_CACH',
        CHUA_XAC_DINH: 'UNRESOLVED',
    });

    // Check WF16-01 across all 4 profiles
    const comp = evaluateWave16Formation(chart, 'WF16-01', { schoolProfile: 'TRUNG_CHAU_COMPARATIVE' });
    const namPhai = evaluateWave16Formation(chart, 'WF16-01', { schoolProfile: 'NAM_PHAI_W1' });
    const luc = evaluateWave16Formation(chart, 'WF16-01', { schoolProfile: 'LUC_BAN_TRIEU' });
    const vuong = evaluateWave16Formation(chart, 'WF16-01', { schoolProfile: 'VUONG_DINH_CHI' });

    assert.equal(comp.crossSchoolComparison.byProfile.NAM_PHAI_W1, namPhai.canonicalState);
    assert.equal(comp.crossSchoolComparison.byProfile.LUC_BAN_TRIEU, luc.canonicalState);
    assert.equal(comp.crossSchoolComparison.byProfile.VUONG_DINH_CHI, vuong.canonicalState);

    // Find at least one chart+formation where Wave-16 crossSchoolComparison.unanimous is false
    const ext = evaluateAllPrivateExtendedFormations(chart);
    const wave16Entries = ext.entries.filter((e) => e.wave === 'WAVE_16');
    for (const e of wave16Entries) {
        const states = Object.values(e.crossSchoolComparison.byProfile);
        assert.equal(e.crossSchoolComparison.unanimous, new Set(states).size === 1);
    }

    // Explicitly verify a synthetic/real chart where WF16-01 diverges across schools (loc_ton+hoa_loc in menh -> NAM_PHAI_W1 only)
    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const customChart = {
        ...chart,
        palaces: chart.palaces.map((p) => {
            if (p.functionId !== 'menh') {
                return {
                    ...p,
                    stars: p.stars.filter((s) => s.starId !== 'loc_ton' && s.starId !== 'hoa_loc'),
                };
            }
            const stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep');
            if (!stars.some((s) => s.starId === 'loc_ton')) stars.push({ starId: 'loc_ton', category: 'phu_tinh' });
            if (!stars.some((s) => s.starId === 'hoa_loc')) stars.push({ starId: 'hoa_loc', category: 'tu_hoa' });
            return { ...p, stars };
        }),
    };
    assert.ok(menhPalace);
    const divergent = evaluateWave16Formation(customChart, 'WF16-01');
    assert.equal(divergent.state, 'DAC_CACH');
    assert.equal(divergent.canonicalState, 'THANH_CACH');
    assert.equal(divergent.crossSchoolComparison.unanimous, false);
    assert.equal(divergent.crossSchoolComparison.byProfile.NAM_PHAI_W1, 'THANH_CACH');
    assert.equal(divergent.crossSchoolComparison.byProfile.LUC_BAN_TRIEU, 'KHONG_THANH_CACH');
    assert.equal(divergent.crossSchoolComparison.byProfile.VUONG_DINH_CHI, 'KHONG_THANH_CACH');
    assert.ok(divergent.reasonCodes.includes('CROSS_SCHOOL_DISAGREEMENT_PRESERVED'));
});

test('Four-layer pipeline & integrationHub: all 58/63 discoverable, d2Struct gated, zero netting, silentDropCount === 0', () => {
    const cast = castLocalChart(REAL_CHART_INPUT);
    const chart = cast.normalizedChart;

    // 1. CLOSED_DEFAULT four-layer pipeline
    const closedPipeline = evaluateWholeChartPipeline(chart);
    assert.equal(closedPipeline.ok, true);
    assert.equal(closedPipeline.publication, 'WITHHELD');
    assert.equal(closedPipeline.interpretationAllowed, false);

    const l2Ext = closedPipeline.layers.layer2.extendedFormations;
    assert.ok(l2Ext);
    assert.equal(l2Ext.totalEvaluated, 22);
    assert.equal(l2Ext.coverage.totalUniqueModeledCount, 58);
    assert.equal(l2Ext.coverage.zeroOverlapVerified, true);
    assert.equal(l2Ext.authorizedStatus, 'UNRESOLVED');
    assert.equal(l2Ext.reasonCode, 'D2_NOT_ADOPTED');
    assert.equal(l2Ext.publication, 'WITHHELD');
    assert.equal(l2Ext.interpretationAllowed, false);
    assert.equal(l2Ext.publicExposure, false);
    assert.equal(l2Ext.netting, false);
    assert.equal(l2Ext.winner, null);
    assert.ok(closedPipeline.layers.layer2.trungChau60.extendedFormations);

    // Discover all 58 unique combinations across Layer-2 V3 AST (36) + Extended (22)
    const v3Combos = new Set(
        closedPipeline.layers.layer2.formationsAst.structuralEvaluationTrace.entries
            .map((e) => e.formationId)
            .filter(Boolean)
    );
    const extCombos = new Set(l2Ext.entries.map((e) => e.combinationId));
    assert.equal(v3Combos.size, 36);
    assert.equal(extCombos.size, 22);
    assert.equal(new Set([...v3Combos, ...extCombos]).size, 58);

    // Layer-4 integration checks
    const l4 = closedPipeline.layers.layer4;
    assert.equal(l4.countervailingConditionsAndBreakers.netting, false);
    assert.equal(l4.countervailingConditionsAndBreakers.winner, null);
    assert.ok(Array.isArray(l4.countervailingConditionsAndBreakers.extendedFormationBreakers));
    assert.ok(Array.isArray(l4.countervailingConditionsAndBreakers.extendedFormationRescues));
    assert.equal(l4.schoolSpecificDisagreements.winnerSelected, null);
    assert.equal(l4.schoolSpecificDisagreements.netting, false);
    assert.equal(l4.schoolSpecificDisagreements.extendedFormations.totalEvaluated, 22);
    assert.equal(l4.schoolSpecificDisagreements.extendedFormations.winnerSelected, null);
    assert.equal(typeof l4.unresolvedAndWithheldStatus.unresolvedExtendedFormationCount, 'number');
    assert.equal(l4.unresolvedAndWithheldStatus.unresolvedExtendedFormationCount, 22);

    // 2. Inert simulation token unlocking d2Struct
    const simToken = createInertSimulationToken({ d2Struct: true });
    const simPipeline = evaluateWholeChartPipeline(chart, { simulationToken: simToken });
    assert.equal(simPipeline.ok, true);
    assert.equal(simPipeline.layers.layer2.extendedFormations.authorizedStatus, 'SIMULATED_INERT');
    assert.equal(simPipeline.layers.layer2.extendedFormations.publication, 'WITHHELD');
    assert.equal(simPipeline.layers.layer2.extendedFormations.interpretationAllowed, false);

    // 3. Completeness check confirms silentDropCount === 0
    const completeness = verifyWholeChartPipelineCompleteness(chart);
    assert.equal(completeness.ok, true);
    assert.equal(completeness.silentDropCount, 0);

    // 4. Integration hub attaches extendedFormations to sections.trungChau60.data
    const hub = evaluatePrivateStructural(chart);
    assert.ok(hub.sections.trungChau60.data.extendedFormations);
    assert.equal(hub.sections.trungChau60.data.extendedFormations.totalEvaluated, 22);
    assert.equal(hub.sections.trungChau60.data.extendedFormations.coverage.totalUniqueModeledCount, 58);
    assert.equal(hub.sections.trungChau60.data.extendedFormations.publicExposure, false);
});

test('M6 Evidence Bridge: extendedFormations in experimentalStructuralEnvelope with zero editorial injection', () => {
    const bridge = buildM6EvidenceBridgeSync(REAL_CHART_INPUT);
    assert.equal(bridge.ok, true, `Bridge failed: ${bridge.reasonCode}`);
    assert.equal(bridge.releasedEditorialEnvelope.experimentalInjectionCount, 0);
    assert.ok(bridge.experimentalStructuralEnvelope.extendedFormations);
    assert.ok(bridge.experimentalStructuralEnvelope.trungChau60.extendedFormations);
    assert.equal(bridge.experimentalStructuralEnvelope.extendedFormations.totalEvaluated, 22);
    assert.equal(bridge.experimentalStructuralEnvelope.extendedFormations.coverage.totalUniqueModeledCount, 58);
    assert.equal(bridge.experimentalStructuralEnvelope.extendedFormations.publication, 'WITHHELD');
    assert.equal(bridge.experimentalStructuralEnvelope.extendedFormations.interpretationAllowed, false);
    assert.equal(bridge.experimentalStructuralEnvelope.extendedFormations.publicExposure, false);

    const isolation = verifyM6EnvelopeIsolation(bridge);
    assert.equal(isolation.isolated, true, `Envelope isolation violations: ${JSON.stringify(isolation.violations)}`);
    assert.equal(isolation.violations.length, 0);
});

test('Workstream F: verifyTrungChau63CatalogDisposition reconciles exact 36 + 12 + 10 + 1 + 4 = 63/63', () => {
    const verification = verifyTrungChau63CatalogDisposition();
    assert.equal(verification.ok, true, `Disposition violations: ${verification.violations.join(', ')}`);
    assert.equal(verification.verified, true);
    assert.equal(verification.totalCatalogCombinations, 63);
    assert.equal(verification.totalReconciled, 63);
    assert.equal(verification.unionSize, 63);
    assert.equal(verification.overlapCount, 0);
    assert.equal(verification.omissionCount, 0);
    assert.equal(verification.extraCount, 0);
    assert.equal(verification.zeroOverlapVerified, true);
    assert.equal(verification.zeroOmissionsVerified, true);
    assert.equal(verification.forcedSyntheticFormationsCount, 0);
    assert.equal(verification.formula, '36 + 12 + 10 + 1 + 4 = 63 / 63');
    assert.deepEqual(verification.countsByCategory, {
        MODELED_V3_CATALOG: 36,
        MODELED_WAVE12_PRIVATE: 12,
        MODELED_WAVE16_PRIVATE: 10,
        TEMPORALLY_DEPENDENT_D7: 1,
        CATALOG_REMAPPED_OR_DEPRECATED: 4,
    });
    assert.equal(verification.publication, 'WITHHELD');
    assert.equal(verification.interpretationAllowed, false);
    assert.equal(verification.publicExposure, false);
    assert.equal(verification.netting, false);
    assert.equal(verification.winner, null);

    // Inspect machine-readable disposition table for D7 and 4 remapped/deprecated items
    assert.equal(TRUNG_CHAU_63_CATALOG_DISPOSITION.entries.length, 63);
    assert.equal(TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId.combo_21.disposition, 'TEMPORALLY_DEPENDENT_D7');
    assert.equal(TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId.combo_21.blockingContract, 'MDC-D7/1');
    for (const cid of ['combo_31', 'combo_42', 'combo_51', 'combo_52']) {
        const item = TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId[cid];
        assert.equal(item.disposition, 'CATALOG_REMAPPED_OR_DEPRECATED');
        assert.ok(item.reachabilityDisposition.includes('0/518,400'));
        assert.equal(item.forcedSyntheticFormation, false);
    }
    assert.equal(TRUNG_CHAU_63_CATALOG_DISPOSITION.byCombinationId.combo_52.remappedToCombinationId, 'combo_17');
});

test('Hygiene: LF-only line endings and zero local path leaks on Wave-18 edited/new files', () => {
    const files = [
        'backend/private/trungChau60/wave16FormationsExt.js',
        'backend/private/trungChau60/extendedFormationsUnified.js',
        'backend/private/trungChau60/index.js',
        'backend/private/integrationHub/wholeChartPipeline.js',
        'backend/private/integrationHub/index.js',
        'backend/private/integrationHub/m6EvidenceBridge.js',
        'backend/test/trungChau58PipelineIntegration.test.mjs',
    ];
    for (const rel of files) {
        const raw = readFileSync(resolve(REPO_ROOT, rel), 'utf8');
        assert.equal(raw.includes('\r\n'), false, `CRLF detected in ${rel}`);
        assert.equal(/[A-Za-z]:\\/.test(raw), false, `Windows local path leak detected in ${rel}`);
        assert.equal(/\/Users\//.test(raw), false, `macOS local path leak detected in ${rel}`);
    }
});
