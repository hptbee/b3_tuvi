import { mutantsSemanticV1 } from './verificationMutantsSemanticV1.mjs';

// Selected semantic-layer barriers; no persistent runtime edits or whole-engine
// correctness claim. Detector expectations use independent set/shape contracts.
const test = 'test/semanticShadowAdversarial.test.mjs';
export const newShadowMutants = [
    { id: 'shadow-host-conjunction-any', file: 'src/knowledge/semantics/condition.js',
        from: 'const all = node.stars.every(id => main.has(id));', to: 'const all = node.stars.some(id => main.has(id));', test },
    { id: 'shadow-exact-host-extra-ignored', file: 'src/knowledge/semantics/condition.js',
        from: "const hit = node.mode === 'includes' ? all : all && main.size === node.stars.length;",
        to: "const hit = node.mode === 'includes' ? all : all;", test },
    { id: 'shadow-brightness-edition-bypassed', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: "if (!clauseMatches(p, expected)) return fail('PROFILE_MISMATCH');",
        to: "if (false && !clauseMatches(p, expected)) return fail('PROFILE_MISMATCH');", test },
    { id: 'shadow-brightness-stale-approval-accepted', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: "else if (!approvalIsCurrent(p)) out.push('APPROVAL_STALE');",
        to: "else if (false && !approvalIsCurrent(p)) out.push('APPROVAL_STALE');", test },
    { id: 'shadow-inactive-qualifier-active', file: 'src/knowledge/semantics/qualifiers.js',
        from: "counts: { active: q.activation === 'approved', hypothetical: true },",
        to: 'counts: { active: true, hypothetical: true },', test },
    { id: 'shadow-exclusion-removal-bypassed', file: 'src/knowledge/semantics/qualifiers.js',
        from: "case 'EXCLUSION':\n      if (cond === 'MATCH') return { effect: 'EXCLUDES', verdict: 'EXCLUDE' };",
        to: "case 'EXCLUSION':\n      if (cond === 'MATCH') return { effect: 'EXCLUDES', verdict: 'NONE' };", test },
    { id: 'shadow-child-boundary-off-by-one', file: 'src/knowledge/semantics/condition.js',
        from: 'node.items.length > LIMITS.children', to: 'node.items.length > LIMITS.children + 1', test },
    { id: 'shadow-unverified-relation-profile-active', file: 'src/knowledge/semantics/contradictionDiagnostics.js',
        from: 'const profileVerified = !profileMismatch && Boolean(profileA && profileB);',
        to: 'const profileVerified = true;', test }
];
export const mutantsShadow = [...mutantsSemanticV1, ...newShadowMutants];
