import '../knowledge-first-batch-28/validate.test.mjs';
import fs from 'node:fs';import test from 'node:test';import assert from 'node:assert/strict';import {checkHistory} from '../knowledge-first-batch-25/validate.mjs';import {checkFormations,checkEngineeringRead} from './validate-formations.mjs';
const dir='docs/knowledge/research/knowledge-first-batch-29',read=p=>JSON.parse(fs.readFileSync(`${dir}/${p}`,'utf8'));
test('formation research cannot rename catalog, transfer approval, lose contrary clauses or mutate engine evidence',()=>{
 const e=read('evidence.json');checkHistory(e,29);const bad=structuredClone(e);delete bad.historicalSnapshots['docs/knowledge/research/knowledge-first-batch-28/supporting-context-evidence.json'];assert.throws(()=>checkHistory(bad,29));
 const f=read('formation-evidence.json');checkFormations(f);for(const [key,v]of [['name','invented'],['sourceReview','approved'],['contraryOrBreakingLimits','']]){const b=structuredClone(f);b.comparisons[0][key]=v;assert.throws(()=>checkFormations(b));}
 const a=read('engineering-read-evidence.json');checkEngineeringRead(a);a.files[0].sha256LF='0'.repeat(64);assert.throws(()=>checkEngineeringRead(a));
});
