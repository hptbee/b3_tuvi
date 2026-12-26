// [Anti1 Wave 20] Isolated Private `combo_21` (*Linh Xương Đà Vũ* D-7 Prototype)
// & Multi-Plate Natal <-> Đại Vận <-> Lưu Niên Phi Tinh Interaction Engine test suite.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateHypotheticalCombo21Fixture } from './fixtures/combo21HypotheticalReference.mjs';
import {
    COMBO21_CORE_STAR_IDS,
    COMBO21_GOVERNANCE_LOCKS,
    COMBO21_STATES,
    COMBO21_TEMPORAL_PROTOTYPE_SCHEMA,
    COMBO21_THIN_TUAT_BRANCHES,
    evaluateCombo21LinhXuongDaVu,
} from '../private/trungChau60/index.js';
import {
    MULTI_PLATE_GOVERNANCE_LOCKS,
    MULTI_PLATE_PHI_TINH_SCHEMA,
    MULTI_PLATE_SCHOOL_IDS,
    chartDigestLocal,
    createTemporalEvalContext,
    evaluateMultiPlatePhiTinhInteractions,
    evaluateMultiPlatePhiTinhInteractionsWithContext,
} from '../private/phiTinh/index.js';

const __filename = fileURLToPath(import.meta.url);
const WORKTREE_ROOT = path.resolve(path.dirname(__filename), '../..');

// Real ENGINE_CAST witness charts for combo_21 (*Linh Xương Đà Vũ*, Thìn/Tuất convergence)
const COMBO21_POSITIVE_WITNESS = Object.freeze({
    day: 16,
    month: 3,
    year: 1981,
    hour: 4,
    gender: 1,
});

const COMBO21_MITIGATED_WITNESS = Object.freeze({
    day: 19,
    month: 2,
    year: 1981,
    hour: 20,
    gender: 1,
});

const COMBO21_NEGATIVE_WITNESS = Object.freeze({
    day: 5,
    month: 1,
    year: 1975,
    hour: 1,
    gender: 1,
});

// Real ENGINE_CAST charts for Multi-Plate Phi Tinh interactions across distinct Đại Vận / Lưu Niên years
const MULTI_PLATE_CHARTS = Object.freeze([
    {
        label: '1970-M-2029',
        birthInput: { day: 28, month: 3, year: 1970, hour: 14, gender: 1 },
        viewDate: '2029-06-15',
    },
    {
        label: '1988-M-2028',
        birthInput: { day: 15, month: 6, year: 1988, hour: 10, gender: 1 },
        viewDate: '2028-06-15',
    },
    {
        label: '1995-F-2025',
        birthInput: { day: 9, month: 9, year: 1995, hour: 8, gender: -1 },
        viewDate: '2025-06-15',
    },
]);

function walkFiles(dir, exts) {
    const out = [];
    if (!fs.existsSync(dir)) return out;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.name === 'node_modules' || entry.name === '.git') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            out.push(...walkFiles(full, exts));
        } else if (exts.some((ext) => entry.name.endsWith(ext))) {
            out.push(full);
        }
    }
    return out;
}

describe('Workstream F — Isolated Private combo_21 (Linh Xương Đà Vũ) D-7 Prototype', () => {
    it('fails closed to D7_NOT_ADOPTED by default and enforces strict WITHHELD/D-7 locks', () => {
        const cast = castLocalChart(COMBO21_POSITIVE_WITNESS);
        assert.equal(cast.normalizedChart.ok, true);

        const liveDefault = evaluateCombo21LinhXuongDaVu(cast.normalizedChart, { daiVanBranchId: 5 });
        assert.equal(liveDefault.ok, false);
        assert.equal(liveDefault.schemaVersion, COMBO21_TEMPORAL_PROTOTYPE_SCHEMA);
        assert.equal(liveDefault.state, 'UNRESOLVED');
        assert.equal(liveDefault.reasonCode, 'D7_NOT_ADOPTED');
        assert.equal(liveDefault.publication, 'WITHHELD');
        assert.equal(liveDefault.interpretationAllowed, false);
        assert.equal(liveDefault.publicExposure, false);
        assert.equal(liveDefault.temporalActivation, 'BLOCKED_UNADOPTED');
        assert.equal(liveDefault.netting, false);
        assert.equal(liveDefault.winner, null);
        assert.equal(liveDefault.definitePersonalPredictionAllowed, false);
        assert.equal(liveDefault.productionAuthorityGranted, false);
        assert.equal(liveDefault.simulationMode, false);

        // Missing exact simulation label must also fail closed to D7_NOT_ADOPTED
        const wrongLabel = evaluateCombo21LinhXuongDaVu(
            cast.normalizedChart,
            { daiVanBranchId: 5 },
            { simulateD7TemporalContext: true, label: 'PRODUCTION_OVERRIDE' },
        );
        assert.equal(wrongLabel.state, 'UNRESOLVED');
        assert.equal(wrongLabel.reasonCode, 'D7_NOT_ADOPTED');
        assert.equal(wrongLabel.temporalActivation, 'BLOCKED_UNADOPTED');
    });

    it('rejects spoof keys, Proxy/getter inputs, extra arguments, and uncertain natal calendars', () => {
        const cast = castLocalChart(COMBO21_POSITIVE_WITNESS);
        const chart = cast.normalizedChart;

        for (const spoofKey of ['d7Adopted', 'publicExposure', 'interpretationAllowed', 'winner', 'score', 'productionAuthorityGranted']) {
            const spoofedChart = { ...chart, [spoofKey]: true };
            const resChart = evaluateCombo21LinhXuongDaVu(spoofedChart, { daiVanBranchId: 5 });
            assert.equal(resChart.state, 'UNRESOLVED', `Expected spoof rejection on chart.${spoofKey}`);
            assert.equal(resChart.reasonCode, 'SPOOF_KEY_REJECTED');
            assert.equal(resChart.temporalActivation, 'BLOCKED_UNADOPTED');

            const resOpt = evaluateCombo21LinhXuongDaVu(chart, { daiVanBranchId: 5 }, { [spoofKey]: true });
            assert.equal(resOpt.state, 'UNRESOLVED', `Expected spoof rejection on options.${spoofKey}`);
            assert.equal(resOpt.reasonCode, 'SPOOF_KEY_REJECTED');
        }

        // Proxy input rejected
        const proxied = new Proxy(chart, {});
        const proxyRes = evaluateCombo21LinhXuongDaVu(proxied, { daiVanBranchId: 5 });
        assert.equal(proxyRes.state, 'UNRESOLVED');
        assert.equal(proxyRes.reasonCode, 'PROXY_INPUT_REJECTED');

        // Getter input rejected
        const getterOpt = {};
        Object.defineProperty(getterOpt, 'simulateD7TemporalContext', {
            enumerable: true,
            get() {
                return true;
            },
        });
        const getterRes = evaluateCombo21LinhXuongDaVu(chart, { daiVanBranchId: 5 }, getterOpt);
        assert.equal(getterRes.state, 'UNRESOLVED');
        assert.equal(getterRes.reasonCode, 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED');

        // Extra arguments rejected
        const extraRes = evaluateCombo21LinhXuongDaVu(chart, {}, {}, 'extra');
        assert.equal(extraRes.state, 'UNRESOLVED');
        assert.equal(extraRes.reasonCode, 'EXTRA_ARGUMENTS_FORBIDDEN');

        // Uncertain natal calendar fails closed even under TEST_ONLY_D7_SIMULATION
        const uncertainChart = {
            ...chart,
            calendar: { ...chart.calendar, certainty: 'BOUNDARY_UNCERTAIN' },
        };
        const uncertainRes = evaluateCombo21LinhXuongDaVu(
            uncertainChart,
            { daiVanBranchId: 5 },
            { simulateD7TemporalContext: true, label: 'TEST_ONLY_D7_SIMULATION' },
        );
        assert.equal(uncertainRes.state, 'UNRESOLVED');
        assert.equal(uncertainRes.reasonCode, 'NATAL_CALENDAR_UNCERTAIN');
        assert.equal(uncertainRes.temporalActivation, 'BLOCKED_UNADOPTED');
    });

    it('retains natal cast witness geometry without inferring temporal formation status', () => {
        const starsAt = (chart, branch) => chart.palaces.find((p) => p.branchId === branch).stars.map((s) => s.starId);
        const positive = castLocalChart(COMBO21_POSITIVE_WITNESS).normalizedChart;
        assert.ok(starsAt(positive, 5).includes('vu_khuc'));
        assert.ok(starsAt(positive, 1).includes('linh_tinh'));
        assert.ok(starsAt(positive, 9).includes('van_xuong'));
        assert.ok(starsAt(positive, 9).includes('da_la'));
        const additionalStars = castLocalChart(COMBO21_MITIGATED_WITNESS).normalizedChart;
        assert.ok(starsAt(additionalStars, 5).includes('ta_phu'));
        assert.ok(starsAt(additionalStars, 11).includes('huu_bat'));
        const comparison = castLocalChart(COMBO21_NEGATIVE_WITNESS).normalizedChart;
        assert.equal(starsAt(comparison, 5).includes('vu_khuc'), false);
        assert.equal(starsAt(comparison, 11).includes('vu_khuc'), false);
    });

    it('preserves old geometry only as a labelled hypothetical test fixture', () => {
        const positive = castLocalChart(COMBO21_POSITIVE_WITNESS).normalizedChart;
        const same = evaluateHypotheticalCombo21Fixture(positive, { daiVanBranchId: 5 });
        assert.equal(same.hypotheticalFixtureOnly, true);
        assert.equal(same.sourceRuleEstablished, false);
        assert.equal(same.state, 'THANH_CACH_TEMPORAL_TRIGGER');
        assert.equal(same.convergence.anchorBranchId, 5);
        assert.equal(same.convergence.coreConverged, true);
        assert.deepEqual(Object.keys(same.convergence.matchedStars).sort(), [...COMBO21_CORE_STAR_IDS].sort());
        assert.ok(same.temporalArrival.arrivalTriggers.includes('DAI_VAN_ARRIVAL_SAME_PALACE'));
        const opposite = evaluateHypotheticalCombo21Fixture(positive, { luuNienBranchId: 11 });
        assert.ok(opposite.temporalArrival.arrivalTriggers.includes('LUU_NIEN_ARRIVAL_OPPOSITE_AXIS'));
        const noArrival = evaluateHypotheticalCombo21Fixture(positive, { daiVanBranchId: 3, luuNienBranchId: 7 });
        assert.equal(noArrival.reasonCode, 'HAN_CHI_TEMPORAL_ARRIVAL_NOT_MET');
        const mitigated = evaluateHypotheticalCombo21Fixture(castLocalChart(COMBO21_MITIGATED_WITNESS).normalizedChart, { daiVanBranchId: 5 });
        assert.equal(mitigated.state, 'BIEN_CACH_MITIGATED');
        assert.ok(mitigated.mitigators.length > 0);
        const negative = evaluateHypotheticalCombo21Fixture(castLocalChart(COMBO21_NEGATIVE_WITNESS).normalizedChart, { daiVanBranchId: 5, luuNienBranchId: 11 });
        assert.equal(negative.reasonCode, 'CORE_STARS_NOT_CONVERGED_IN_THIN_TUAT');
        for (const result of [same, opposite, noArrival, mitigated, negative]) {
            assert.equal(result.publication, 'WITHHELD');
            assert.equal(result.productionAuthorityGranted, false);
            assert.equal(result.sourceRuleEstablished, false);
        }
    });

    it('keeps incomplete and positive-looking simulated contexts unresolved without asserting absence', () => {
        const simOpts = { simulateD7TemporalContext: true, label: 'TEST_ONLY_D7_SIMULATION' };
        for (const birth of [COMBO21_POSITIVE_WITNESS, COMBO21_MITIGATED_WITNESS, COMBO21_NEGATIVE_WITNESS]) {
            const chart = castLocalChart(birth).normalizedChart;
            const before = structuredClone(chart);
            for (const context of [
                {},
                { daiVanBranchId: 5 },
                { luuNienBranchId: 11 },
                { daiVanBranchId: 3, luuNienBranchId: 7 },
                { daiVanBranchId: 5, luuNienBranchId: 11,
                  temporalStarsByBranch: { 5: ['linh_tinh', 'van_xuong', 'da_la', 'vu_khuc', 'loc_ton'] },
                  temporalTuHoa: [{ slot: 'hoa_loc', branchId: 5 }] },
            ]) {
                const r = evaluateCombo21LinhXuongDaVu(chart, context, simOpts);
                assert.equal(r.ok, false);
                assert.equal(r.state, 'UNRESOLVED');
                assert.equal(r.reasonCode, 'SOURCE_AND_TEMPORAL_EVIDENCE_UNRESOLVED');
                assert.equal(r.simulationMode, true);
                assert.equal(r.convergence, null);
                assert.equal(r.temporalArrival, null);
                assert.equal(r.mitigators, null);
                assert.equal(r.warningPreserved, null);
                assert.equal(r.netting, false);
                assert.equal(r.winner, null);
                assert.equal(r.definitePersonalPredictionAllowed, false);
                assert.equal(r.productionAuthorityGranted, false);
                assert.equal(r.publication, 'WITHHELD');
                assert.equal(r.interpretationAllowed, false);
                assert.equal(r.publicExposure, false);
                assert.equal(r.temporalActivation, 'BLOCKED_UNADOPTED');
            }
            assert.deepEqual(chart, before);
        }
        const chart = castLocalChart(COMBO21_POSITIVE_WITNESS).normalizedChart;
        assert.equal(evaluateCombo21LinhXuongDaVu(chart, { daiVanBranchId: 13 }, simOpts).reasonCode, 'INVALID_DAI_VAN_BRANCH_ID');
        assert.equal(evaluateCombo21LinhXuongDaVu(chart, { temporalStarsByBranch: { 5: 'da_la' } }, simOpts).reasonCode, 'INVALID_TEMPORAL_STARS_BY_BRANCH');
        assert.deepEqual(COMBO21_THIN_TUAT_BRANCHES, [5, 11]);
        assert.equal(COMBO21_CORE_STAR_IDS.length, 4);
        assert.equal(COMBO21_STATES.length, 4);
        assert.equal(COMBO21_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    });
});

describe('Workstream G — Multi-Plate Natal <-> Đại Vận <-> Lưu Niên Phi Tinh Interaction Engine', () => {
    it('rejects natal charts inconsistent with their independently recast birth input', () => {
        const birth = MULTI_PLATE_CHARTS[0].birthInput;
        const chart = castLocalChart(birth).normalizedChart;
        const original = structuredClone(chart);
        const baseline = evaluateMultiPlatePhiTinhInteractions(chart, { viewDate: '2029-06-15' });
        assert.equal(baseline.ok, true);
        assert.deepEqual(evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: '2029-06-15' }), baseline);
        const named = { ...Object.fromEntries(Object.entries(chart).reverse()), input: { ...chart.input, name: 'Test name' } };
        assert.deepEqual(evaluateMultiPlatePhiTinhInteractions(named, { viewDate: '2029-06-15' }), baseline);

        const alteredInput = structuredClone(chart);
        alteredInput.input.year += 1;
        const alteredLunar = structuredClone(chart);
        alteredLunar.lunar.canIndex = alteredLunar.lunar.canIndex === 10 ? 1 : alteredLunar.lunar.canIndex + 1;
        const alteredStars = structuredClone(chart);
        const from = alteredStars.palaces.find((p) => p.stars.length > 0);
        const to = alteredStars.palaces.find((p) => p !== from);
        to.stars.push(from.stars.pop());
        for (const candidate of [alteredInput, alteredLunar, alteredStars]) {
            const result = evaluateMultiPlatePhiTinhInteractions(candidate, { viewDate: '2029-06-15' });
            assert.equal(result.ok, false);
            assert.equal(result.reasonCode, 'CHART_INPUT_MISMATCH');
            assert.equal(result.publication, 'WITHHELD');
            assert.equal(result.interpretationAllowed, false);
        }
        assert.deepEqual(chart, original);

        const uncertainNatal = castLocalChart({ day: 1, month: 2, year: 2117, hour: 14, gender: 1 }).normalizedChart;
        assert.notEqual(uncertainNatal.calendar.certainty, 'COMPUTED');
        const forgedCalendar = structuredClone(uncertainNatal);
        forgedCalendar.calendar.certainty = 'COMPUTED';
        forgedCalendar.calendar.lunarYearUncertain = false;
        const unresolved = evaluateMultiPlatePhiTinhInteractions(forgedCalendar, { viewDate: '2150-06-15' });
        assert.equal(unresolved.ok, false);
        assert.equal(unresolved.reasonCode, 'NATAL_CALENDAR_UNCERTAIN');
    });

    it('requires the viewing date and nominal age to describe the same resolved annual plate', () => {
        const birth = MULTI_PLATE_CHARTS[0].birthInput;
        const date = '2029-06-15';
        const baseline = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: date });
        assert.equal(baseline.ok, true);
        const age = baseline.plates.daiVan.nominalAge;
        const matching = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: date, nominalAge: age });
        assert.deepEqual(matching, baseline);
        const mismatch = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: date, nominalAge: age - 1 });
        assert.equal(mismatch.ok, false);
        assert.equal(mismatch.reasonCode, 'NOMINAL_AGE_VIEW_DATE_MISMATCH');
        assert.equal(mismatch.publication, 'WITHHELD');
        assert.equal(mismatch.netting, false);
        assert.equal(mismatch.winner, null);

        const uncertainBirth = { day: 28, month: 3, year: 2000, hour: 14, gender: 1 };
        for (const input of [{ viewDate: '2117-02-01' }, { viewDate: '2117-02-01', nominalAge: 118 }]) {
            const unresolved = evaluateMultiPlatePhiTinhInteractions(uncertainBirth, input);
            assert.equal(unresolved.ok, false);
            assert.match(unresolved.reasonCode, /UNCERTAIN|UNRESOLVED/);
            assert.equal(unresolved.temporalActivation, 'BLOCKED_UNADOPTED');
            assert.equal(unresolved.interpretationAllowed, false);
        }
        const beforeBirth = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: '1970-03-27' });
        assert.equal(beforeBirth.ok, false);
        assert.equal(beforeBirth.reasonCode, 'VIEW_DATE_BEFORE_BIRTH');
        const beforeFirstPeriod = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: '1970-03-28' });
        assert.equal(beforeFirstPeriod.ok, false);
        assert.equal(beforeFirstPeriod.reasonCode, 'before_first_period');
        const tooOld = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: '2090-06-15' });
        assert.equal(tooOld.ok, false);
        assert.equal(tooOld.reasonCode, 'INVALID_NOMINAL_AGE');
        const invalidDate = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: '2029-02-30' });
        assert.equal(invalidDate.ok, false);
        assert.equal(invalidDate.reasonCode, 'INVALID_VIEW_DATE');
        const invalidAge = evaluateMultiPlatePhiTinhInteractions(birth, { viewDate: date, nominalAge: 121 });
        assert.equal(invalidAge.ok, false);
        assert.equal(invalidAge.reasonCode, 'INVALID_NOMINAL_AGE');
    });

    it('evaluates 3 real ENGINE_CAST charts across distinct Đại Vận / Lưu Niên years with cross-school preservation and D-7 locks', () => {
        for (const item of MULTI_PLATE_CHARTS) {
            const cast = castLocalChart(item.birthInput);
            assert.equal(cast.normalizedChart.ok, true);

            const res = evaluateMultiPlatePhiTinhInteractions(cast.normalizedChart, { viewDate: item.viewDate });
            assert.equal(res.ok, true, `Failed for ${item.label}: ${res.reasonCode}`);
            assert.equal(res.schemaVersion, MULTI_PLATE_PHI_TINH_SCHEMA);
            assert.equal(res.status, 'EVALUATED_INERT_WITHHELD');

            // Strict governance locks
            assert.equal(res.publication, 'WITHHELD');
            assert.equal(res.editorialRelease, 'WITHHELD');
            assert.equal(res.interpretationAllowed, false);
            assert.equal(res.publicExposure, false);
            assert.equal(res.temporalActivation, 'BLOCKED_UNADOPTED');
            assert.equal(res.definitePersonalPredictionsAllowed, false);
            assert.equal(res.netting, false);
            assert.equal(res.numericScore, null);
            assert.equal(res.winner, null);
            assert.equal(res.decisionOutcome, 'AI_NO_DECISION');

            // Three plates resolved
            assert.ok(res.plates.natal.stemName);
            assert.equal(res.plates.natal.palaceStems.length, 12);
            assert.ok(res.plates.daiVan.decadeStemName);
            assert.ok(res.plates.daiVan.branchId >= 1 && res.plates.daiVan.branchId <= 12);
            assert.ok(res.plates.luuNien.stemName);
            assert.ok(res.plates.luuNien.branchId >= 1 && res.plates.luuNien.branchId <= 12);

            // Overlaps & trigger chains present on each real witness
            assert.ok(res.songKyOverlaps.length > 0, `Expected songKyOverlaps for ${item.label}`);
            assert.ok(res.songLocOverlaps.length > 0, `Expected songLocOverlaps for ${item.label}`);
            assert.ok(res.tuHoaTriggerChains.length > 0, `Expected tuHoaTriggerChains for ${item.label}`);

            // Cross-school comparison across NAM_PHAI, TRUNG_CHAU, BAC_PHAI, KHAM_THIEN
            assert.deepEqual(res.crossSchoolComparison.schools, MULTI_PLATE_SCHOOL_IDS);
            assert.equal(res.crossSchoolComparison.winner, null);
            assert.equal(res.crossSchoolComparison.decisionOutcome, 'AI_NO_DECISION');
            for (const schoolId of MULTI_PLATE_SCHOOL_IDS) {
                const schoolData = res.crossSchoolComparison.bySchool[schoolId];
                assert.ok(schoolData, `Missing school ${schoolId}`);
                assert.equal(schoolData.schoolId, schoolId);
                assert.ok(Array.isArray(schoolData.songKyOverlaps));
                assert.ok(Array.isArray(schoolData.songLocOverlaps));
                assert.ok(Array.isArray(schoolData.tuHoaTriggerChains));
            }
        }

        // Verify XUNG_BAN_MENH & XUNG_DAI_VAN overlap classifications on real charts
        const chart1988 = castLocalChart(MULTI_PLATE_CHARTS[1].birthInput).normalizedChart;
        const xungBanMenhRes = evaluateMultiPlatePhiTinhInteractions(chart1988, { viewDate: '2029-06-15' });
        assert.equal(xungBanMenhRes.ok, true);
        assert.ok(xungBanMenhRes.songKyOverlaps.some((o) => o.overlapType === 'XUNG_BAN_MENH'));

        const chart1995 = castLocalChart(MULTI_PLATE_CHARTS[2].birthInput).normalizedChart;
        const xungDaiVanRes = evaluateMultiPlatePhiTinhInteractions(chart1995, { viewDate: '2025-06-15' });
        assert.equal(xungDaiVanRes.ok, true);
        assert.ok(xungDaiVanRes.songKyOverlaps.some((o) => o.overlapType === 'XUNG_DAI_VAN'));
        assert.ok(xungDaiVanRes.songKyOverlaps.some((o) => o.overlapType === 'TRUNG_DIEP_HOA_KY'));
        assert.ok(xungDaiVanRes.songLocOverlaps.some((o) => o.overlapType === 'TRUNG_DIEP_HOA_LOC'));

        // Also supports direct birthInput + object viewDate `{ day, month, year }`
        const directRes = evaluateMultiPlatePhiTinhInteractions(
            MULTI_PLATE_CHARTS[0].birthInput,
            { viewDate: { day: 15, month: 6, year: 2029 } },
        );
        assert.equal(directRes.ok, true);
        assert.equal(directRes.temporalActivation, 'BLOCKED_UNADOPTED');
        assert.equal(MULTI_PLATE_GOVERNANCE_LOCKS.numericScore, null);
    });

    it('rejects spoof keys, Proxy inputs, extra args, and uncertain natal calendars', () => {
        const chart = castLocalChart(MULTI_PLATE_CHARTS[0].birthInput).normalizedChart;

        for (const spoofKey of ['d7Adopted', 'publicExposure', 'interpretationAllowed', 'winner', 'numericScore']) {
            const r1 = evaluateMultiPlatePhiTinhInteractions({ ...chart, [spoofKey]: true }, { viewDate: '2029-06-15' });
            assert.equal(r1.ok, false);
            assert.equal(r1.reasonCode, 'SPOOF_KEY_REJECTED');
            assert.equal(r1.temporalActivation, 'BLOCKED_UNADOPTED');

            const r2 = evaluateMultiPlatePhiTinhInteractions(chart, { viewDate: '2029-06-15' }, { [spoofKey]: true });
            assert.equal(r2.ok, false);
            assert.equal(r2.reasonCode, 'SPOOF_KEY_REJECTED');
        }

        const proxyRes = evaluateMultiPlatePhiTinhInteractions(new Proxy(chart, {}), { viewDate: '2029-06-15' });
        assert.equal(proxyRes.ok, false);
        assert.equal(proxyRes.reasonCode, 'PROXY_INPUT_REJECTED');

        const extraRes = evaluateMultiPlatePhiTinhInteractions(chart, { viewDate: '2029-06-15' }, {}, 'extra');
        assert.equal(extraRes.ok, false);
        assert.equal(extraRes.reasonCode, 'EXTRA_ARGUMENTS_FORBIDDEN');

        const uncertainChart = {
            ...chart,
            calendar: { ...chart.calendar, certainty: 'BOUNDARY_UNCERTAIN' },
        };
        const uncRes = evaluateMultiPlatePhiTinhInteractions(uncertainChart, { viewDate: '2029-06-15' });
        assert.equal(uncRes.ok, false);
        assert.equal(uncRes.reasonCode, 'NATAL_CALENDAR_UNCERTAIN');

        // P6B Bug 6: late-Ty hour 23, canhGioBoundary, and leap-month day 15 fail closed UNRESOLVED
        const lateTyChart = castLocalChart({ ...MULTI_PLATE_CHARTS[0].birthInput, hour: 23 }).normalizedChart;
        const lateTyRes = evaluateMultiPlatePhiTinhInteractions(lateTyChart, { viewDate: '2029-06-15' });
        assert.equal(lateTyRes.ok, false);
        assert.equal(lateTyRes.status, 'UNRESOLVED');
        assert.equal(lateTyRes.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

        const evenCanhBoundaryRes = evaluateMultiPlatePhiTinhInteractions(
            { ...chart, canhGioBoundary: true },
            { viewDate: '2029-06-15' },
        );
        assert.equal(evenCanhBoundaryRes.ok, false);
        assert.equal(evenCanhBoundaryRes.status, 'BLOCKED');
        assert.equal(evenCanhBoundaryRes.reasonCode, 'INVALID_CANH_GIO_BOUNDARY_HOUR');

        const oddHourChart = castLocalChart({ ...MULTI_PLATE_CHARTS[0].birthInput, hour: 15 }).normalizedChart;
        const canhBoundaryRes = evaluateMultiPlatePhiTinhInteractions(
            { ...oddHourChart, canhGioBoundary: true },
            { viewDate: '2029-06-15' },
        );
        assert.equal(canhBoundaryRes.ok, false);
        assert.equal(canhBoundaryRes.status, 'UNRESOLVED');
        assert.equal(canhBoundaryRes.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');

        const leap15Res = evaluateMultiPlatePhiTinhInteractions(
            { day: 7, month: 7, year: 1990, hour: 8, gender: 1 },
            { viewDate: '2026-06-15' },
        );
        assert.equal(leap15Res.ok, false);
        assert.equal(leap15Res.status, 'UNRESOLVED');
        assert.equal(leap15Res.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');

        // P6B Bug 6: crossSchoolComparison discloses DV1/DV4 divergence & extended 6-slot Tu Hoa disputes
        const quyRes = evaluateMultiPlatePhiTinhInteractions(
            { day: 15, month: 6, year: 1993, hour: 8, gender: -1 },
            { viewDate: '2026-06-15' },
        );
        assert.equal(quyRes.ok, true);
        assert.equal(quyRes.crossSchoolComparison.dv1VsDv4Disclosure.dv1VsDv4Diverges, true);
        assert.ok(
            quyRes.crossSchoolComparison.extendedDisputedSlotsDisclosure.affectedUncoveredActiveCells.includes('Quý:hoa_khoa'),
        );
        assert.equal(quyRes.crossSchoolComparison.allSchoolsAgreeTuHoaTriggerChains, false);

        // S3: Array index 0 getter never fires; sparse array & huge graph fail closed
        let arrGetterFired = false;
        const hostileArr = [];
        Object.defineProperty(hostileArr, '0', {
            enumerable: true,
            configurable: true,
            get() {
                arrGetterFired = true;
                return 1;
            },
        });
        const arrRes = evaluateMultiPlatePhiTinhInteractions(
            { ...MULTI_PLATE_CHARTS[0].birthInput, extra: hostileArr },
            { viewDate: '2029-06-15' },
        );
        assert.equal(arrGetterFired, false, 'S3: array index 0 getter must never fire');
        assert.equal(arrRes.ok, false);
        assert.equal(arrRes.reasonCode, 'ACCESSOR_OR_NON_ENUMERABLE_REJECTED');

        const sparseArr = [];
        sparseArr.length = 1e9;
        const sparseRes = evaluateMultiPlatePhiTinhInteractions(
            { ...MULTI_PLATE_CHARTS[0].birthInput, extra: sparseArr },
            { viewDate: '2029-06-15' },
        );
        assert.equal(sparseRes.ok, false);
        assert.equal(sparseRes.reasonCode, 'INPUT_KEY_LIMIT_EXCEEDED');

        const hugeGraph = { items: Array.from({ length: 1500 }, (_, i) => ({ a: i, b: i + 1, c: i + 2 })) };
        const hugeRes = evaluateMultiPlatePhiTinhInteractions(hugeGraph, { viewDate: '2029-06-15' });
        assert.equal(hugeRes.ok, false);
        assert.equal(hugeRes.reasonCode, 'INPUT_NODE_LIMIT_EXCEEDED');

        // S6: Spoofed cached chart.calendar.certainty === 'COMPUTED' on BOUNDARY_UNCERTAIN birth date (1967-07-07) cannot bypass fail-closed gate
        const boundaryBirth = { day: 7, month: 7, year: 1967, hour: 8, gender: 1 };
        const realBoundaryChart = castLocalChart(boundaryBirth).normalizedChart;
        const spoofedCachedChart = {
            ...realBoundaryChart,
            calendar: { ...realBoundaryChart.calendar, certainty: 'COMPUTED', lunarYearUncertain: false },
        };
        const spoofCtx = createTemporalEvalContext({
            input: boundaryBirth,
            chart: spoofedCachedChart,
            digest: chartDigestLocal(spoofedCachedChart),
            viewDate: { year: 2026, month: 6, day: 15 },
        });
        const spoofCtxRes = evaluateMultiPlatePhiTinhInteractionsWithContext(
            boundaryBirth,
            { viewDate: '2026-06-15' },
            {},
            spoofCtx,
        );
        assert.equal(spoofCtxRes.ok, false);
        assert.equal(spoofCtxRes.reasonCode, 'NATAL_CALENDAR_UNCERTAIN');
    });
});

describe('Wave 20 Static Isolation, LF-Only, and Zero Local Path Leak Guards', () => {
    const newAndUpdatedFiles = [
        path.join(WORKTREE_ROOT, 'backend/private/trungChau60/combo21TemporalPrototype.js'),
        path.join(WORKTREE_ROOT, 'backend/private/trungChau60/index.js'),
        path.join(WORKTREE_ROOT, 'backend/private/phiTinh/multiPlateInteractions.js'),
        path.join(WORKTREE_ROOT, 'backend/private/phiTinh/index.js'),
        __filename,
    ];

    it('enforces LF-only line endings (zero CR) and zero local filesystem path leaks', () => {
        const leakPatterns = [
            /[A-Za-z]:\\Users\\/i,
            /[A-Za-z]:\\Project\\/i,
            /\/Users\/[A-Za-z0-9._-]+\//,
            /file:\/\/\/[A-Za-z]:\//i,
        ];

        for (const filePath of newAndUpdatedFiles) {
            const raw = fs.readFileSync(filePath);
            assert.equal(raw.includes(0x0d), false, `CR byte found in ${path.basename(filePath)}`);
            const text = raw.toString('utf8');
            for (const rx of leakPatterns) {
                assert.equal(rx.test(text), false, `Local path leak (${rx}) in ${path.basename(filePath)}`);
            }
        }
    });

    it('guarantees zero public route or runtime imports under backend/src and frontend/src', () => {
        const scanRoots = [
            path.join(WORKTREE_ROOT, 'backend/src'),
            path.join(WORKTREE_ROOT, 'frontend/src'),
        ];
        const forbiddenRefs = [
            'combo21TemporalPrototype',
            'evaluateCombo21LinhXuongDaVu',
            'multiPlateInteractions',
            'evaluateMultiPlatePhiTinhInteractions',
        ];
        for (const root of scanRoots) {
            const files = walkFiles(root, ['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx']);
            for (const f of files) {
                const text = fs.readFileSync(f, 'utf8');
                for (const ref of forbiddenRefs) {
                    assert.equal(text.includes(ref), false, `Forbidden public reference ${ref} in ${f}`);
                }
            }
        }
    });
});
