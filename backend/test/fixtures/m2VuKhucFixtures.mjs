// ENGINE_CAST engineering evidence, not independent natal/source authentication.
// Inputs are constructed fixtures. Expected geometry is explicit; the generator
// never moves stars or derives expected applicability from the evaluator output.
import {fileURLToPath} from 'node:url';
import {normalizedChartOf} from '../../src/routes/contextualRoutes.js';
import {convertB3} from '../../src/calendar/b3Calendar.js';
import {createPublishedP2Executor} from '../../src/knowledge/v3Release/v3Execution.js';

export const M2_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
export const M2_UNIT_ID = 'P2:vu_khuc:thien_di:2';
export const M2_SELECTION = Object.freeze({starId: 'vu_khuc', palaceId: 'thien_di'});
export const m2VuKhucCases = Object.freeze([
    {id: 'positive-that-sat', input: {year: 1993, month: 3, day: 10, hour: 12, gender: 1},
        branchId: 4, mainStarIds: ['that_sat', 'vu_khuc'], certainty: 'COMPUTED', unitResult: 'APPLIES', availability: 'released'},
    {id: 'positive-pha-quan', input: {year: 1960, month: 3, day: 25, hour: 8, gender: 1},
        branchId: 6, mainStarIds: ['pha_quan', 'vu_khuc'], certainty: 'COMPUTED', unitResult: 'APPLIES', availability: 'released'},
    {id: 'negative-no-cohost', input: {year: 1993, month: 3, day: 1, hour: 22, gender: 1},
        branchId: 11, mainStarIds: ['vu_khuc'], certainty: 'COMPUTED', unitResult: 'DOES_NOT_APPLY', availability: 'no_applicable'},
    {id: 'unknown-natal-calendar', input: {year: 1967, month: 7, day: 7, hour: 18, gender: 1},
        branchId: 4, mainStarIds: ['that_sat', 'vu_khuc'], certainty: 'BOUNDARY_UNCERTAIN', unitResult: 'APPLIES', availability: 'not_evaluable'}
].map(f => Object.freeze({...f, input: Object.freeze(f.input), mainStarIds: Object.freeze(f.mainStarIds)})));

export function castM2Evidence() {
    const execute = createPublishedP2Executor(M2_ROOT);
    return m2VuKhucCases.map(fixture => {
        const chart = normalizedChartOf(fixture.input);
        if (!chart?.ok) throw Error(`M2_FIXTURE_CAST_FAILED: ${fixture.id}`);
        const palace = chart.palaces.find(p => p.functionId === M2_SELECTION.palaceId);
        return {id: fixture.id, evidenceClass: 'ENGINE_CAST', input: fixture.input,
            observed: {branchId: palace.branchId, mainStarIds: palace.stars.filter(s => s.list === 'major').map(s => s.starId).sort(),
                calendar: convertB3(fixture.input).calendar, unitResult: execute(chart, M2_UNIT_ID).result},
            expected: {branchId: fixture.branchId, mainStarIds: fixture.mainStarIds, certainty: fixture.certainty,
                unitResult: fixture.unitResult, availabilityAfterSyntheticAuthorization: fixture.availability}};
    });
}
