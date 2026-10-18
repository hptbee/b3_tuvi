import '../knowledge-first-batch-29/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import {checkHistory} from '../knowledge-first-batch-25/validate.mjs';import {checkDimensions,validateInventory,validateSupplement} from './validate-inventory.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-30',read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
test('final checkpoint inventories allcells, comparative scopes and separate approval states',()=>{
 assert.deepEqual(validateInventory(),{cells:168,contextual:140,comparisonObjects:155,sourceReviewCandidates:0});assert.deepEqual(validateSupplement(),{dimensions:26,domainRows:17,questionFlaggedRecords:29});
 const e=read('evidence.json');checkHistory(e,30);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-29/formation-evidence.json'];assert.throws(()=>checkHistory(bad,30));
});
test('quality dimensions cannot manufacture semantic readiness or independent exact counts',()=>{
 const d=read('quality-dimensions.json'),i=read('index-snapshot.json'),c=read('cell-maturity.json');checkDimensions(d,i,c);
 for(const mode of ['coverage','exact','candidate','review']){const b=structuredClone(d),r=b.rows[0];if(mode==='coverage')r.A_contextCoverage.contextual=99;if(mode==='exact')r.C_sourceComparison.independentExactTotal=100;if(mode==='candidate')r.D_newInterpretationReadiness.eligibleNewCandidates=1;if(mode==='review')r.F_researchVerification.sourceReviewNotExecuted=0;assert.throws(()=>checkDimensions(b,i,c));}
});
