// node:test for the palace-family helpers: the validator passes and clean() / nodesOf() agree on a small tree.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { trees, clean, nodesOf } from './lib.mjs';
const here = p => fileURLToPath(new URL(p, import.meta.url));
test('validator passes', () => assert.match(execFileSync(process.execPath, [here('validate-palace-units-lib.mjs')], { encoding: 'utf8' }), /OK/));
test('one provenance record per node, palace-bound leaves', () => {
    const { pair } = trees('phuc_duc'), t = pair('thien_co', 'thien_luong');
    assert.deepEqual(clean(t), { op: 'and', items: [{ op: 'star_present', target: 'phuc_duc', starId: 'thien_co' }, { op: 'same_palace', target: 'phuc_duc', starIds: ['thien_co', 'thien_luong'] }] });
    assert.deepEqual(nodesOf(t, 'condition').map(n => n.path), ['$', '$.items[0]', '$.items[1]']);
});
