import '../knowledge-first-batch-20/validate.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {checkReplication,checkHypotheses,checkHistory} from './validate.mjs';
const read=f=>JSON.parse(fs.readFileSync(`docs/knowledge/research/knowledge-first-batch-21/${f}`,'utf8'));
test('a valid source span from a different sentence cannot substantiate exact replication',()=>{
 const pairs=read('text-comparisons.json').pairs;checkReplication(pairs);
 const bad=structuredClone(pairs);bad[0].newEvidence=structuredClone(bad[1].newEvidence);assert.throws(()=>checkReplication(bad),/Replication mismatch/);
});
test('punctuation hypotheses cannot rearrange words or silently become approved',()=>{
 const h=read('segmentation-hypotheses.json');checkHypotheses(h);
 const changed=structuredClone(h);changed.hypotheses[0].text+='同';assert.throws(()=>checkHypotheses(changed),/character order/);
 const approved=structuredClone(h);approved.hypotheses[0].accepted=true;assert.throws(()=>checkHypotheses(approved));
});
test('zero-record Batch21 cannot drop previous evidence or canonical-index protection',()=>{
 const e=read('evidence.json');checkHistory(e);
 for(const p of ['docs/knowledge/research/knowledge-first-batch-20/semantic-audit.json','docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json']){const bad=structuredClone(e);delete bad.historicalSnapshots[p];assert.throws(()=>checkHistory(bad));}
});
