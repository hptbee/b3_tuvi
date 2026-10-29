// ENGINE_CAST engineering witnesses, not independent placement/source goldens.
// Inputs are constructed fixtures. Expected physical rosters are literal controls;
// no star is moved to create any positive or negative natal witness.
export const m3PredicateCases = Object.freeze([
    {id: 'solo-main-host', input: {year: 1993, month: 3, day: 10, hour: 18, gender: 1},
        palace: 'phuc_duc', branchId: 9, main: ['liem_trinh']},
    {id: 'non-solo-main-host', input: {year: 1993, month: 3, day: 10, hour: 12, gender: 1},
        palace: 'phuc_duc', branchId: 12, main: ['liem_trinh', 'tham_lang']},
    {id: 'empty-main-host', input: {year: 1993, month: 3, day: 1, hour: 8, gender: 1},
        palace: 'tu_tuc', branchId: 9, main: []},
    {id: 'nonempty-main-host', input: {year: 1993, month: 3, day: 10, hour: 12, gender: 1},
        palace: 'tu_tuc', branchId: 7, main: ['thien_co']}
].map(f => Object.freeze({...f, input: Object.freeze(f.input), main: Object.freeze(f.main)})));
