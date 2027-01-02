import assert from 'node:assert/strict';
import test from 'node:test';
import { unionWitness } from './rankTet2027HeldContextual.mjs';

const r=(status,majorHost,key='k')=>({key,status,majorHost});
test('major-only unknowns filter supporting host just like positives',()=>{
  assert.equal(unionWitness([r('NEGATIVE',true),r('UNKNOWN',false)],true).status,'NEGATIVE');
  assert.equal(unionWitness([r('NEGATIVE',true),r('UNKNOWN',false)]).status,'UNKNOWN');
  assert.equal(unionWitness([r('MATCH',false),r('UNKNOWN',true)],true).status,'UNKNOWN');
  assert.equal(unionWitness([r('MATCH',false),r('UNKNOWN',true)]).status,'MATCH');
  assert.equal(unionWitness([r('MATCH',true),r('UNKNOWN',false)],true).status,'MATCH');
  assert.throws(()=>unionWitness([r('MATCH',true),r('NEGATIVE',true,'different')],true));
});
