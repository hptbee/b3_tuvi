import { mutantsShadow } from './verificationMutantsShadow.mjs';

// Selected new relation/brightness barriers. Gate/adapter regressions run in the
// detector but no mutation target data weakens the runtime no-import guard.
const test = 'test/adjudicationHardeningAudit.test.mjs';
export const newAuditMutants = [
    { id: 'audit-cross-palace-priority-lost', file: 'src/knowledge/semantics/shadowRelations.js',
        from: "if (r.sharedPalaces.length === 0) structuralState = 'DISTINCT_CONTEXT';",
        to: "if (false && r.sharedPalaces.length === 0) structuralState = 'DISTINCT_CONTEXT';", test },
    { id: 'audit-unlisted-relation-profile-known', file: 'src/knowledge/semantics/shadowRelations.js',
        from: '(!profileSet || profileSet.has(c.sourceProfile))', to: '(true)', test },
    { id: 'audit-cohost-conjunction-any', file: 'src/knowledge/semantics/shadowRelations.js',
        from: 'if (ring.every((id) => layout[id] === b)) out.add(b);',
        to: 'if (ring.some((id) => layout[id] === b)) out.add(b);', test },
    { id: 'audit-raw-label-truthy-option', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: 'if (useRawLabel === true)', to: 'if (useRawLabel)', test },
    { id: 'audit-fold-one-inference-suffices', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: 'if (!cell.inferenceIds.every((id) => covered.has(id)))',
        to: 'if (!cell.inferenceIds.some((id) => covered.has(id)))', test },
    { id: 'audit-unregistered-source-served', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: "if (p.kind === 'SOURCE_TABLE' && !p.source.registered) out.push('EDITION_NOT_REGISTERED');",
        to: "if (false && p.kind === 'SOURCE_TABLE' && !p.source.registered) out.push('EDITION_NOT_REGISTERED');", test },
    { id: 'audit-requested-version-ignored', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: "if (version !== undefined && version !== p.version) return fail('PROFILE_VERSION_MISMATCH');",
        to: "if (false && version !== undefined && version !== p.version) return fail('PROFILE_VERSION_MISMATCH');", test },
    { id: 'audit-brightness-grades-any-valid', file: 'src/knowledge/semantics/brightnessProfiles.js',
        from: "leaf.grades.every((g) => typeof g === 'string' && g !== '')",
        to: "leaf.grades.some((g) => typeof g === 'string' && g !== '')", test }
];
export const mutantsAudit = [...mutantsShadow, ...newAuditMutants];
