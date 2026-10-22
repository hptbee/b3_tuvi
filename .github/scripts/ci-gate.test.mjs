import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, REQUIRED_JOBS } from './ci-gate.mjs';

const ok = result => ({ result });
const allSuccess = () => ({ scope: ok('success'), docs: ok('success'), research: ok('success'), e2e: ok('success'),
    backend: ok('success'), frontend: ok('success'), images: ok('success') });
const scopeOut = (over = {}) => ({ backend: 'true', frontend: 'true', images: 'true', e2e: 'true', ...over });
const gate = (needs, outputs) => {
    const withScope = { scope: { result: 'success', outputs }, ...needs };
    return evaluate(withScope, outputs);
};

test('all selected jobs succeeded => PASS', () => {
    assert.equal(gate(allSuccess(), scopeOut()).ok, true);
});

test('intentionally skipped, unselected jobs pass and are labelled SKIPPED', () => {
    const needs = { ...allSuccess(), backend: ok('skipped'), images: ok('skipped') };
    const { ok: pass, rows } = gate(needs, scopeOut({ backend: 'false', images: 'false' }));
    assert.equal(pass, true);
    assert.equal(rows.find(r => r.job === 'backend').verdict, 'SKIPPED (not in scope)');
    assert.equal(rows.find(r => r.job === 'frontend').verdict, 'PASS');
});

test('a selected job that was skipped fails (cannot be mistaken for success)', () => {
    assert.equal(gate({ ...allSuccess(), backend: ok('skipped') }, scopeOut()).ok, false);
});

test('failure of a required validation blocks, even if scoped out jobs are skipped', () => {
    for (const job of Object.keys(REQUIRED_JOBS)) {
        assert.equal(gate({ ...allSuccess(), [job]: ok('failure') }, scopeOut()).ok, false, job);
    }
});

test('cancelled and missing jobs fail', () => {
    assert.equal(gate({ ...allSuccess(), research: ok('cancelled') }, scopeOut()).ok, false);
    const missing = allSuccess(); delete missing.docs;
    assert.equal(gate(missing, scopeOut()).ok, false);
    assert.equal(gate({ ...allSuccess(), frontend: ok('cancelled') }, scopeOut({ frontend: 'false' })).ok, false);
});

test('unconditional jobs can never be skipped, whatever the scope says', () => {
    for (const job of ['docs', 'research']) {
        assert.equal(gate({ ...allSuccess(), [job]: ok('skipped') }, scopeOut({ [job]: 'false' })).ok, false, job);
    }
});

test('browser E2E: skipped only when the scope did not select it, otherwise it must pass', () => {
    const skipped = { ...allSuccess(), e2e: ok('skipped') };
    const { ok: pass, rows } = gate(skipped, scopeOut({ e2e: 'false' }));
    assert.equal(pass, true);
    assert.equal(rows.find(r => r.job === 'e2e').verdict, 'SKIPPED (not in scope)');
    assert.equal(gate(skipped, scopeOut({ e2e: 'true' })).ok, false);
    assert.equal(gate({ ...allSuccess(), e2e: ok('failure') }, scopeOut({ e2e: 'true' })).ok, false);
    assert.equal(gate({ ...allSuccess(), e2e: ok('cancelled') }, scopeOut({ e2e: 'true' })).ok, false);
    assert.equal(gate(skipped, scopeOut({ e2e: undefined })).ok, false, 'unreadable e2e scope is treated as required');
});

test('scope job failure => skipped dependants are not accepted', () => {
    const needs = { scope: ok('failure'), docs: ok('skipped'), research: ok('success'), e2e: ok('success'),
        backend: ok('skipped'), frontend: ok('skipped'), images: ok('skipped') };
    assert.equal(evaluate(needs, {}).ok, false);
});
