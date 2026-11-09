import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const u = JSON.parse(fs.readFileSync(new URL('./unlocks.generated.json', import.meta.url), 'utf8'));
test('validator passes', () => { execFileSync(process.execPath, [new URL('./validate-decisions-2.mjs', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')]); });
test('thresholds are not reachable under D1-B and counts are consistent', () => {
    assert.equal(u.basis.released + u.basis.blocked, 168);
    for (const t of u.thresholds) assert.equal(t.reachable, false);
    assert.ok(u.neverCells.every((c) => !u.allDecisions.includes(c.cell)));
});
