import test from 'node:test';
import assert from 'node:assert/strict';
import {validateSuccessor} from './validate-successor.mjs';
test('J2:219 relation and witness successors are consistent with the frozen Wave 2B packet',()=>{
    const r=validateSuccessor();assert.deepEqual(r.problems,[]);assert.equal(r.successors,9);assert.equal(r.witnessSuccessors,5);
});
