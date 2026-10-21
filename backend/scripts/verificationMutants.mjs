// Small, deliberate semantic mutations; not a claim of exhaustive mutation coverage.
export const mutants = [
    { id: 'calendar-tet-inclusive', file: 'src/engine/lunar.js', from: 'if (jd < ly[0].jd)', to: 'if (jd <= ly[0].jd)', test: 'test/independentProperties.test.mjs' },
    { id: 'calendar-leap-day15', file: 'src/engine/tuviRules.mjs', from: 'lunarDay < 15', to: 'lunarDay <= 15', test: 'test/calendarConventions.test.mjs' },
    { id: 'palace-hour-direction', file: 'src/engine/tuviRules.mjs', from: 'posThang - (hour - 1)', to: 'posThang + (hour - 1)', test: 'test/calculationAudit.test.mjs' },
    { id: 'tuhoa-giap-source', file: 'src/data/tuHoaMap.json', from: '"0": [\n        "Liêm Trinh",', to: '"0": [\n        "Thiên Cơ",', test: 'test/calculationAudit.test.mjs' },
    { id: 'formation-all-to-any', file: 'src/engine/ruleEngine.js', from: 'ids.every((id) => hasStarAtPalace(chart, id, palace.id))', to: 'ids.some((id) => hasStarAtPalace(chart, id, palace.id))', test: 'test/independentFormation.test.mjs' },
    { id: 'conditional-flank-orientation', file: 'src/engine/conditionEval.js', from: 'orientations.some(', to: 'orientations.every(', test: 'test/conditionalOperators.test.mjs' },
    { id: 'claim-star-conjunction', file: 'src/engine/conditionEval.js', from: 'ids.every((id) => starsIn(chart, zone, id))', to: 'ids.some((id) => starsIn(chart, zone, id))', test: 'test/independentEligibility.test.mjs' },
    { id: 'claim-stem-inverted', file: 'src/interpretation/eligibility.js', from: 'if (stem !== claim.yearStem)', to: 'if (stem === claim.yearStem)', test: 'test/independentEligibility.test.mjs' },
    { id: 'age-newborn-zero', file: 'src/time/derivedAge.js', from: 'viewLunarYear - natalLunarYear + 1', to: 'viewLunarYear - natalLunarYear + 0', test: 'test/independentProperties.test.mjs' },
    { id: 'age-upper-exclusive', file: 'src/time/derivedAge.js', from: 'age > DERIVED_AGE_RANGE.max', to: 'age >= DERIVED_AGE_RANGE.max', test: 'test/independentProperties.test.mjs' }
];
