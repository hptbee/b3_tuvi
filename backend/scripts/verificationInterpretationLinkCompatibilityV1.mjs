import assert from 'node:assert/strict';
import { validateKnowledgeBundle } from '../src/knowledge/validateKnowledge.js';
import sources from '../../docs/knowledge/sources.json' with { type: 'json' };
import pilot from '../../docs/knowledge/pilotClaims.json' with { type: 'json' };
import matrix from '../../docs/knowledge/combination-source-matrix.json' with { type: 'json' };
import contract from '../../docs/knowledge/provenance-contract.json' with { type: 'json' };
import combinations from '../src/data/combinations.json' with { type: 'json' };

// PR #145 explicit compatibility CLI. Run only in its isolated snapshot, not
// registered on baseline main where this opt-in capability does not yet exist.
// This is synthetic structural validation, not a real relationship declaration.
const base = { sources, pilot, matrix, contract, combinationNames: combinations.map(c => c.name) };
const original = JSON.stringify(validateKnowledgeBundle(base));
assert.equal(validateKnowledgeBundle(base).ok, true);
const first = { claimId: 'compat-a' }, second = { claimId: 'compat-b' };
const run = records => validateKnowledgeBundle({ ...base, interpretationClaims: records });
assert.equal(run([first, second]).ok, true);
assert.equal(run([{ ...first, supports: ['compat-b'] }, second]).ok, true);
assert.equal(run([{ ...first, contradicts: [pilot.claims[0].claimId] }, second]).ok, true);
let cases = 0;
for (const field of ['contradicts', 'supports']) for (const value of [null, true, false, 0, 1, '', 'compat-b', {}, [null], [1], [''], ['compat-missing'], ['compat-a']]) {
    const checked = run([{ ...first, [field]: value }, second]);
    assert.equal(checked.ok, false, `${field}: ${JSON.stringify(value)}`);
    assert.ok(checked.errors.some(e => ['malformed_json', 'broken_reference', 'self_link'].includes(e.code)));
    cases++;
}
assert.equal(JSON.stringify(validateKnowledgeBundle(base)), original, 'opt-in test mutated default bundle');
console.log(`PR145 isolated compatibility: ${cases} malformed/self/dangling field boundaries, valid links and default parity`);
