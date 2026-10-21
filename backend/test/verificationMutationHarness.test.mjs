import assert from 'node:assert/strict';
import { classifyMutation } from '../scripts/verificationMutation.mjs';
import { mutants } from '../scripts/verificationMutants.mjs';
import { spawnSync } from 'node:child_process';

// Synthetic harness bookkeeping only, not a domain oracle or mutation score.
const applied = 'B3_MUTATION_APPLIED:probe\n';
const result = (status, stderr = applied, extra = {}) => ({ status, stderr, stdout: '', ...extra });
assert.equal(classifyMutation(result(1, `${applied}AssertionError [ERR_ASSERTION]`), 'probe'), 'KILLED');
assert.equal(classifyMutation(result(0), 'probe'), 'SURVIVED');
assert.equal(classifyMutation(result(1, `${applied}SyntaxError`), 'probe'), 'INCOMPLETE');
assert.equal(classifyMutation(result(1, 'AssertionError [ERR_ASSERTION]'), 'probe'), 'INCOMPLETE');
assert.equal(classifyMutation(result(0, applied, { error: { code: 'ETIMEDOUT' } }), 'probe'), 'INCOMPLETE');
assert.equal(classifyMutation(result(null, applied, { signal: 'SIGTERM' }), 'probe'), 'INCOMPLETE');
assert.equal(classifyMutation(result(0, 'B3_MUTATION_APPLIED:other\n'), 'probe'), 'INCOMPLETE');
assert.equal(new Set(mutants.map(m => m.id)).size, mutants.length);
assert.equal(mutants.length, 10);
// Exercise the actual Node loader, including a successful altered-value control.
// This synthetic control is not counted as a domain mutant.
const id = 'loader-control';
const mutation = { id, url: new URL('../src/time/derivedAge.js', import.meta.url).href,
    from: 'viewLunarYear - natalLunarYear + 1', to: 'viewLunarYear - natalLunarYear + 0' };
const preload = new URL('../scripts/verificationMutationPreload.mjs', import.meta.url).href;
const env = { ...process.env, B3_VERIFICATION_MUTATION: JSON.stringify(mutation) };
delete env.NODE_OPTIONS;
delete env.NODE_V8_COVERAGE;
for (const [expected, outcome] of [[1, 'SURVIVED'], [2, 'KILLED']]) {
    const code = `import assert from 'node:assert/strict'; import { deriveNominalAge } from ${JSON.stringify(mutation.url)};
        assert.equal(deriveNominalAge({ natalLunarYear: 2000, viewLunarYear: 2001 }).age, ${expected});`;
    const child = spawnSync(process.execPath, ['--import', preload, '--input-type=module', '-e', code],
        { env, encoding: 'utf8', timeout: 10000, maxBuffer: 1024 * 1024, shell: false });
    assert.equal(classifyMutation(child, id), outcome, `${child.error || ''} ${child.stderr}`);
}
console.log('mutation outcome bookkeeping is fail-closed');
