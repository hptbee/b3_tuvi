import { mutantsV2 } from './verificationMutantsV2.mjs';

// Keep the nineteen prior selected mutations; these five target additional
// semantic-input reliability barriers, not whole-engine mutation coverage.
export const mutantsSemanticV1 = [...mutantsV2,
    { id: 'semantic-v1-ambiguity-bypassed', file: 'src/knowledge/conditional/evaluate.js',
        from: 'else if (checked.unsupported.length)', to: 'else if (false && checked.unsupported.length)', test: 'test/semanticReliabilityV1.test.mjs' },
    { id: 'semantic-v1-fact-capability-forged', file: 'src/knowledge/conditional/evaluate.js',
        from: 'const chart = normalizedFacts(facts);', to: 'const chart = normalizedFacts(facts) || facts;', test: 'test/semanticReliabilityV1.test.mjs' },
    { id: 'semantic-v1-node-limit-off-by-one', file: 'src/knowledge/conditional/contract.js',
        from: '++nodes > LIMITS.nodes', to: '++nodes > LIMITS.nodes + 1', test: 'test/semanticReliabilityV1.test.mjs' },
    { id: 'semantic-v1-child-limit-off-by-one', file: 'src/knowledge/conditional/contract.js',
        from: 'e.items.length > LIMITS.children', to: 'e.items.length > LIMITS.children + 1', test: 'test/semanticReliabilityV1.test.mjs' },
    { id: 'semantic-v1-option-accessor-invoked', file: 'src/knowledge/conditional/evaluate.js',
        from: 'Object.getOwnPropertyDescriptors(options)', to: 'Object.getOwnPropertyDescriptors({ ...options })', test: 'test/semanticReliabilityV1.test.mjs' }
];
