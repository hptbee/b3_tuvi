import '../knowledge-first-batch-31/validate.test.mjs';import test from 'node:test';import fs from 'node:fs';import assert from 'node:assert/strict';import {checkInventory,checkDeep,validatePreflight} from './validate-preflight.mjs';import {checkHistory} from '../knowledge-first-batch-31/validate.mjs';
const d='docs/knowledge/research/knowledge-first-batch-32',read=p=>JSON.parse(fs.readFileSync(`${d}/${p}`,'utf8'));
test('all63inventory cannot omit/duplicate identities, merge historical/currentstate or promote interpretations',()=>{
 const a=read('catalog-traceability.json');checkInventory(a);const bad=structuredClone(a);bad.rows.pop();assert.throws(()=>checkInventory(bad));for(const [k,v]of [['liveEngineeringState','APPROVED'],['historicalMatrixStateAsStored','ACTIVE'],['preciseNewInterpretationAllowed',true]]){const b=structuredClone(a);b.rows[0][k]=v;assert.throws(()=>checkInventory(b));}
});
test('boundedpreflight keeps source/approval limits and exactcanonical bytes',()=>{
 const a=read('formation-preflight.json');checkDeep(a);const bad=structuredClone(a);bad.cases[0].runtimeApproval='approved';assert.throws(()=>checkDeep(bad));const moved=structuredClone(a);moved.cases[0].sourceSpan.sha256='0'.repeat(64);assert.throws(()=>checkDeep(moved));
 assert.deepEqual(validatePreflight(),{catalogIdentities:63,deepCases:8,modifierGroups:6,crossPalaceExamples:6,canonicalIndexUnchanged:true});const e=read('evidence.json');checkHistory(e,32);const b=structuredClone(e);delete b.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-31/missing-cell-audit.json'];assert.throws(()=>checkHistory(b,32));
});
