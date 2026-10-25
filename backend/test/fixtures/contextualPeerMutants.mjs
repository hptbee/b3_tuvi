// Opt-in engineering mutations for contextualPeerContract.test.mjs.
// Reuse verificationMutation.mjs; not run in ordinary CI and never write production bytes.
const file = 'src/knowledge/contextualRelease/contextualReleaseRuntime.js';
const test = 'test/contextualPeerContract.test.mjs';
export const contextualPeerMutants = [
    ['group-edge-lost', 'if (a.mutualExclusionGroup !== null && a.mutualExclusionGroup === b.mutualExclusionGroup) return true;', 'if (false) return true;'],
    ['scope-edge-lost', 'if (a.scope !== null && a.scope === b.scope) return true;', 'if (false) return true;'],
    ['incoming-dispute-lost', 'return disputes(a, b) || disputes(b, a);', 'return disputes(a, b);'],
    ['unknown-peer-ignored', "Object.freeze(['MATCH', 'UNRESOLVED'])", "Object.freeze(['MATCH'])"],
    ['one-peer-precedence-enough', 'const wins = blocking.every(', 'const wins = blocking.some('],
    ['tied-precedence-wins', 'own < peer.precedence', 'own <= peer.precedence'],
    ['cross-context-peer', 'e.palaceRole === entry.palaceRole && e.starId === entry.starId && related(entry, e)', 'related(entry, e)']
].map(([id, from, to]) => ({ id: `peer-${id}`, file, from, to, test }));
