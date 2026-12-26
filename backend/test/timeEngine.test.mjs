import assert from 'assert';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { timeOverlay } from '../src/time/timeEngine.js';
import { analyzeChartRequest } from '../src/interpretation/analyze.js';
import { publicAnalysis } from '../src/interpretation/publicAnalysis.js';
import { validAnalysisBody } from '../../frontend/src/components/structuredAnalysisContract.js';

const tuviInfo = calculateTuVi(0, 1, 10, 1, 4, 1, false);
const before = tuviInfo.boxes[1].daiHan;
const chart = normalizeChart({ tuviInfo, lunarInfo: { canIndex: 0, chiIndex: 1 }, input: {} });
const overlay = timeOverlay(chart);
assert.strictEqual(overlay.ok, true);
assert.strictEqual(overlay.interpretation, null);
assert.strictEqual(overlay.capabilities.dai_han_modern.status, 'not_applied');
assert.strictEqual(overlay.capabilities.dai_han_modern.reason, 'missing_explicit_profile_and_nominal_age');
assert.strictEqual(overlay.capabilities.dai_han_modern.branch, null);
assert.strictEqual(overlay.capabilities.dai_han_modern.publicFortune, false);
assert.strictEqual(overlay.capabilities.tieu_han.status, 'blocked');
assert.strictEqual(overlay.capabilities.tieu_han_modern.status, 'not_applied');
assert.strictEqual(overlay.capabilities.tieu_han_modern.reason, 'missing_explicit_profile_and_nominal_age');
assert.strictEqual(overlay.capabilities.tieu_han_modern.branch, null);
assert.strictEqual(overlay.capabilities.tieu_han_modern.interpretation, null);
assert.strictEqual(overlay.capabilities.luu_nien.status, 'blocked');
assert.strictEqual(overlay.capabilities.luu_tinh.status, 'blocked');
assert.strictEqual(overlay.capabilities.tu_hoa_han.status, 'blocked');
assert.strictEqual(overlay.capabilities.leap_month_fortune.status, 'not_applied');
assert.strictEqual(overlay.capabilities.dai_han_label.interpretation, 'not_approved');
assert.strictEqual(overlay.capabilities.dai_han_label.fortuneFormula, 'not_applied');
assert.strictEqual(overlay.research.tieu_han, 'BLOCKED_SOURCE');
assert.strictEqual(overlay.research.blockReason, 'direction_without_age_step');
assert.strictEqual(overlay.research.annualStarReasons.luu_loc, 'example_only_not_a_general_rule');
assert.strictEqual(overlay.research.annualStarReasons.tang_mon, 'opposite_offset_not_agreed');
assert.deepStrictEqual(overlay.research.missingParameters.tieu_han, ['age_on_start_palace', 'step_size']);
assert.strictEqual(overlay.research.luu_loc, 'BLOCKED_SOURCE');
assert.ok(!overlay.capabilities.tieu_han.branch);
assert.strictEqual(overlay.boundaries.leapMonthFortune, 'not_evaluated');
assert.strictEqual(overlay.boundaries.genderEffect, 'not_evaluated');
assert.notStrictEqual(overlay.boundaries.genderEffect, false);
assert.strictEqual(overlay.natalDecadeLabels.length, 12);
assert.ok(overlay.natalDecadeLabels.every((item) => item.daiHan !== undefined));
assert.strictEqual(tuviInfo.boxes[1].daiHan, before);
assert.deepStrictEqual(timeOverlay(chart), overlay);
assert.strictEqual(timeOverlay({ ok: false }).ok, false);

const response = analyzeChartRequest({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
assert.strictEqual(response.body.time.capabilities.tieu_han.status, 'blocked');
assert.strictEqual(response.body.time.interpretation, null);

// P6D-T001: BOUNDARY_UNCERTAIN suppresses natal functional palace mapping on annual stars while keeping branch calculation intact
const uncertainRes = analyzeChartRequest({ day: 7, month: 7, year: 1967, hour: 8, gender: 1, viewYearBranch: 'Ngọ' });
const uncertainPublic = publicAnalysis(uncertainRes.body);
assert.strictEqual(uncertainPublic.calendar.certainty, 'BOUNDARY_UNCERTAIN');
assert.strictEqual(validAnalysisBody(uncertainPublic), true);
for (const starKey of ['thien_duc', 'nguyet_duc']) {
    const cap = uncertainPublic.time.capabilities[starKey];
    assert.strictEqual(cap.status, 'branch_placed');
    assert.ok(typeof cap.branch === 'string' && cap.branch.length > 0);
    assert.strictEqual(cap.palaceMapping, 'not_applied');
    assert.strictEqual(cap.palaceId, null);
    assert.strictEqual(cap.functionId, null);
    assert.strictEqual(cap.functionLabel, null);
}

// Non-COMPUTED certainty (e.g. YEAR_UNCERTAIN) also suppresses annual-star functional palace mapping
const yearUncOverlay = timeOverlay(chart, { viewYearBranch: 'Ngọ' }, { certainty: 'YEAR_UNCERTAIN' });
for (const starKey of ['thien_duc', 'nguyet_duc']) {
    const cap = yearUncOverlay.capabilities[starKey];
    assert.strictEqual(cap.status, 'branch_placed');
    assert.strictEqual(cap.palaceMapping, 'not_applied');
    assert.strictEqual(cap.palaceId, null);
    assert.strictEqual(cap.functionId, null);
    assert.strictEqual(cap.functionLabel, null);
}

// Non-uncertain COMPUTED chart keeps annual-star functional palace mapping enabled
const computedRes = analyzeChartRequest({ day: 15, month: 6, year: 1990, hour: 8, gender: 1, viewYearBranch: 'Ngọ' });
const computedPublic = publicAnalysis(computedRes.body);
assert.strictEqual(computedPublic.calendar.certainty, 'COMPUTED');
assert.strictEqual(validAnalysisBody(computedPublic), true);
for (const starKey of ['thien_duc', 'nguyet_duc']) {
    const cap = computedPublic.time.capabilities[starKey];
    assert.strictEqual(cap.status, 'branch_placed');
    assert.strictEqual(cap.palaceMapping, 'mapped');
    assert.ok(cap.palaceId !== null && cap.functionId !== null && cap.functionLabel !== null);
}

console.log('time overlay reads natal decade labels and blocks unapproved cycles');
