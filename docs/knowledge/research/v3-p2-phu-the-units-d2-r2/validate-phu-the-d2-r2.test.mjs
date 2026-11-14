// node:test for the Phu Thê d2 r2 successor packet: exact regeneration and the validator passes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { build } from './build-units.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));

test('the committed d2 r2 packet regenerates exactly and the validator passes', () => {
    assert.equal(readFileSync(here('phu-the-units-d2-r2.json'), 'utf8').replaceAll('\r\n', '\n'), JSON.stringify(build(), null, 2) + '\n');
    assert.match(execFileSync(process.execPath, [here('validate-phu-the-d2-r2.mjs')], { encoding: 'utf8' }), /OK/);
});
