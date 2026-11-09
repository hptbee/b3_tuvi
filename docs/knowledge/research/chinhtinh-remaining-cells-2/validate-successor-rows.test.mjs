// node:test for the remaining-cells successor rows: the validator passes on the committed rows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
test('successor rows validate against the frozen rows, J2 and the release artifact', () => {
    assert.match(execFileSync(process.execPath, [fileURLToPath(new URL('./validate-successor-rows.mjs', import.meta.url))], { encoding: 'utf8' }), /OK \(1 successor rows\)/);
});
