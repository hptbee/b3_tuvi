import test from 'node:test';
import assert from 'node:assert/strict';
import {calendarSafetyFixtures} from './fixtures/calendarSafetyFixtures.mjs';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {timeOverlay} from '../src/time/timeEngine.js';
import {createFortuneTimeContext} from '../src/time/timeContext.js';
import {castLocalChart, chartDigest, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {prepareTemporalNatal, buildTemporalContext} from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {buildTemporalClauseReadiness, validateTemporalClauseReadiness} from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
import {buildTemporalCanonicalBinding, validateTemporalCanonicalBinding} from '../src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';

const request = {schemaVersion: 'b3.temporal-context-request/1', periodKind: 'luu_thai_tue',
    calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1', sourceProfileId: 'P7-C-TAISUI',
    view: {timezone: 'Asia/Ho_Chi_Minh', date: {year: 2060, month: 7, day: 1}},
    conventions: {ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied'}};
const majorProfiles = ['iztro-pinned-menh-cuc-decadal', 'iztro-pinned-menh-cuc-decadal-stem', 'iztro-pinned-menh-cuc-decadal-mutagen'];

for (const fixture of calendarSafetyFixtures) {
    test(`${fixture.id}: real natal cast closes only uncertain T01 natal operands, not the viewing-year capability`, () => {
        const conversion = convertB3(fixture.input);
        assert.equal(conversion.calendar.certainty, fixture.certainty);
        if (fixture.lunarYear) assert.equal(conversion.lunar.lunarYear, fixture.lunarYear);
        const chart = castLocalChart(fixture.input).normalizedChart;
        const natal = prepareTemporalNatal({input: fixture.input, chartDigest: chartDigest(chart), profile: LOCAL_PROFILE});
        assert.equal(natal.valid, true);
        const context = buildTemporalContext(natal.handle, request);
        assert.equal(context.calculationStatus, 'SUPPORTED', 'viewing-year pointer remains valid');
        const ready = buildTemporalClauseReadiness(natal.handle, request, 'P7-T01');
        const binding = buildTemporalCanonicalBinding(natal.handle, request);
        assert.equal(validateTemporalClauseReadiness(ready, natal.handle, request, 'P7-T01').valid, true);
        assert.equal(validateTemporalCanonicalBinding(binding, natal.handle, request).valid, true);
        const uncertain = fixture.certainty === 'BOUNDARY_UNCERTAIN';
        assert.equal(ready.calculationReadiness, uncertain ? 'BLOCKED' : 'READY');
        assert.equal(binding.availability, uncertain ? 'NOT_EVALUABLE' : 'AVAILABLE');
        assert.equal(ready.operands.length, uncertain ? 0 : 2);
        assert.equal(binding.operands.length, uncertain ? 0 : 2);
        assert.equal(binding.reasonCodes.includes('NATAL_CALENDAR_BOUNDARY_UNCERTAIN'), uncertain);
        assert.equal(ready.executionReadiness, 'DENIED');
        assert.equal(binding.publication, 'WITHHELD');
        assert.equal(binding.interpretation, null);
        if (uncertain) {
            const forged = structuredClone(binding);
            forged.availability = 'AVAILABLE';
            assert.equal(validateTemporalCanonicalBinding(forged, natal.handle, request).valid, false);
        }
        const oldView = createFortuneTimeContext(chart, {view: request.view, conventions: request.conventions});
        assert.equal(oldView.capabilities.luu_thai_tue.status, 'SUPPORTED');
    });

    test(`${fixture.id}: all modern profiles preserve certain placements or return empty uncertainty closures`, () => {
        const chart = normalizedChartOf(fixture.input), calendar = convertB3(fixture.input).calendar;
        for (const profile of majorProfiles) {
            const options = {gender: 1, majorPeriod: {profile, nominalAge: 16}, minorPeriod: {profile: 'iztro-pinned-age1-sex-triad', nominalAge: 16}};
            const overlay = timeOverlay(chart, options, calendar);
            assert.equal(overlay.schemaVersion, 'b3.time-overlay/2');
            assert.deepEqual(overlay.natalCalendar, calendar);
            for (const id of ['dai_han_modern', 'tieu_han_modern']) {
                const cap = overlay.capabilities[id];
                if (fixture.certainty === 'COMPUTED') {
                    assert.deepEqual(cap, timeOverlay(chart, options).capabilities[id]);
                    assert.equal(cap.status, 'branch_placed');
                } else {
                    assert.equal(cap.status, 'blocked');
                    assert.equal(cap.reason, 'natal_calendar_uncertain');
                    for (const field of ['branch', 'palaceId', 'functionId', 'functionLabel']) assert.equal(cap[field], null);
                    if ('heavenlyStem' in cap) assert.equal(cap.heavenlyStem, null);
                    if ('mutagens' in cap) assert.deepEqual(cap.mutagens, []);
                }
            }
        }
        assert.equal(timeOverlay(chart, {}, calendar).capabilities.dai_han_modern.status, 'not_applied');
    });
}
