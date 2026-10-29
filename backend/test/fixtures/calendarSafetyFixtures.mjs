// Constructed engineering fixtures, not personal data or independent astronomical
// oracles. Certainty expectations pin the existing B3 uncertainty table, unchanged.
export const calendarSafetyFixtures = Object.freeze([
    {id: 'uncertain-1967', input: {year: 1967, month: 7, day: 20, hour: 12, gender: 1}, certainty: 'BOUNDARY_UNCERTAIN'},
    {id: 'uncertain-2031', input: {year: 2031, month: 5, day: 1, hour: 12, gender: 1}, certainty: 'BOUNDARY_UNCERTAIN'},
    {id: 'uncertain-2054', input: {year: 2054, month: 5, day: 20, hour: 12, gender: 1}, certainty: 'BOUNDARY_UNCERTAIN'},
    {id: 'tet-eve-2024', input: {year: 2024, month: 2, day: 9, hour: 12, gender: 1}, certainty: 'COMPUTED', lunarYear: 2023},
    {id: 'tet-2024', input: {year: 2024, month: 2, day: 10, hour: 12, gender: 1}, certainty: 'COMPUTED', lunarYear: 2024}
].map(f => Object.freeze({...f, input: Object.freeze(f.input)})));
