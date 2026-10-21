import { mutants } from './verificationMutants.mjs';
export const mutantsV2 = [...mutants,
    { id: 'v2-and-false-ignored', file: 'src/engine/conditionEval.js', from: "if (statuses.includes('not_satisfied')) return 'not_satisfied';", to: "if (false) return 'not_satisfied';", test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-or-true-ignored', file: 'src/engine/conditionEval.js', from: "if (statuses.includes('satisfied')) return 'satisfied';", to: "if (false) return 'satisfied';", test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-not-unknown-promoted', file: 'src/engine/conditionEval.js', from: ': child.status;', to: ": 'satisfied';", test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-exclusion-inverted', file: 'src/engine/conditionEval.js', from: "present ? 'not_satisfied' : 'satisfied'", to: "present ? 'satisfied' : 'not_satisfied'", test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-profile-isolation-ignored', file: 'src/knowledge/conditional/evaluate.js', from: 'checked.ok && !sameProfile(selected, checked.condition.profile)', to: 'false && !sameProfile(selected, checked.condition.profile)', test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-formation-clauses-bypassed', file: 'src/engine/ruleEngine.js', from: 'if (rule.clauses) {', to: 'if (false && rule.clauses) {', test: 'test/conditionalBoundariesV2.test.mjs' },
    { id: 'v2-public-claimids-exposed', file: 'src/interpretation/publicAnalysis.js', from: 'claimIds: [], claimApplicability: [],', to: 'claimIds: s.claimIds, claimApplicability: [],', test: 'test/contradictionRegressionV2.test.mjs' },
    { id: 'v2-contradiction-winner-invented', file: 'src/engine/contradiction.js', from: "return { status: 'unresolved', winner: null, sides };", to: "return { status: 'unresolved', winner: sides[0].fromClaimId, sides };", test: 'test/contradictionRegressionV2.test.mjs' },
    { id: 'v2-calendar-monthstart-exclusive', file: 'src/engine/lunar.js', from: 'while (jd < ly[i].jd)', to: 'while (jd <= ly[i].jd)', test: 'test/calendarUtc7Oracle.test.mjs' }
];
