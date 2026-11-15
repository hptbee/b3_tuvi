import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('committed domain-blocker inventory matches a fresh build', () => {
    const v = fileURLToPath(new URL('./validate-inventory.mjs', import.meta.url));
    const r = spawnSync(process.execPath, [v], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr || r.stdout);
    assert.match(r.stdout, /: OK/);
});
