// Reachable civil inputs, not fabricated palace/star arrangements. Expectations are
// engineering relations unless a test explicitly cites the independent calendar comparator.
export const COUNTEREXAMPLES = Object.freeze([
    ['same_ngo_11', { day: 10, month: 3, year: 1993, hour: 11, gender: 1 }],
    ['next_mui_13', { day: 10, month: 3, year: 1993, hour: 13, gender: 1 }],
    ['opposite_sex', { day: 10, month: 3, year: 1993, hour: 12, gender: -1 }],
    ['alternate_palaces', { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }],
    ['leap_month', { day: 5, month: 4, year: 2023, hour: 0, gender: 1 }],
    ['tet_boundary', { day: 10, month: 2, year: 2024, hour: 12, gender: -1 }]
].map(([id, input]) => Object.freeze({ id, input: Object.freeze({ name: '', ...input }) })));
