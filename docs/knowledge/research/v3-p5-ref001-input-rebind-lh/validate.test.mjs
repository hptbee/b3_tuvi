import test from 'node:test';
import assert from 'node:assert/strict';
import {DIR,OUTPUT,rebind,serialize,spec,text} from './build.mjs';
import {validate} from './validate.mjs';
const s=spec(),predecessor=text(s.predecessor.path),committed=text(DIR+'/'+OUTPUT);
const clone=x=>structuredClone(x);
const run=(over={})=>validate({committed,s,predecessor,...over});

test('committed successor re-binds exactly the declared pins of the frozen P5 artifact',()=>{
 assert.deepEqual(run(),{rebound:3,changedFields:5,ref001Stem:9});
});
test('only sha256 values change; every other P5 field is byte-identical after re-serialization',()=>{
 const before=JSON.parse(predecessor),after=JSON.parse(committed);
 for(const k of Object.keys(before))if(!['inputs','calculationAudit'].includes(k))assert.deepEqual(after[k],before[k],k);
 assert.deepEqual(after.inputs.map(p=>p.path),before.inputs.map(p=>p.path));
});
for(const [name,over,code] of [
 ['edited predecessor',{predecessor:predecessor.replace('"CHART_SYNTHESIS"','"OTHER"')},/PREDECESSOR_PIN_MISMATCH/],
 ['edited successor field',{committed:committed.replace('"CHART_SYNTHESIS"','"OTHER"')},/STALE_OR_EDITED_SUCCESSOR/],
 ['wrong previous pin',{s:(x=>{x.rebound[0].previousSha256='0'.repeat(64);return x;})(clone(s))},/PREVIOUS_PIN_MISMATCH/],
 ['unchanged file declared',{hashOf:p=>s.rebound.find(r=>r.path===p)?.previousSha256??'x'},/REBOUND_FILE_UNCHANGED/],
 ['duplicate path',{s:(x=>{x.rebound.push(clone(x.rebound[0]));return x;})(clone(s))},/DUPLICATE_REBOUND_PATH/],
 ['path not pinned by P5',{s:(x=>{x.rebound[0].path='backend/src/app.js';return x;})(clone(s))},/PREVIOUS_PIN_MISMATCH/],
 ['missing reason',{s:(x=>{x.rebound[1].reason=' ';return x;})(clone(s))},/REBOUND_REASON/],
 ['widened fields',{s:(x=>{x.reboundFields.push('sources[].sha256');return x;})(clone(s))},/REBOUND_FIELDS/],
 ['other decision',{s:{...clone(s),decision:'OD-OTHER'}},/SPEC_IDENTITY/],
 ['other predecessor path',{s:{...clone(s),predecessor:{...s.predecessor,path:'docs/x.json'}}},/PREDECESSOR_PATH/],
 ['Ref001 in a disputed stem',{readJson:p=>p.endsWith('baseline.json')?{calculation:{lunar:{canIndex:3}}}:JSON.parse(text(p))},/REF001_CELL_CHANGED/],
 ['Ref001 stem missing',{readJson:p=>p.endsWith('baseline.json')?{calculation:{lunar:{}}}:JSON.parse(text(p))},/POINTER_MISSING/],
]){
 test(`rejects ${name}`,()=>assert.throws(()=>run(over),code));
}
test('a stale unrelated P5 input is rejected, not silently re-bound',()=>{
 const doc=rebind(predecessor,s),other=doc.inputs.find(p=>!s.rebound.some(r=>r.path===p.path)).path;
 const hashOf=p=>p===other?'f'.repeat(64):doc.inputs.find(x=>x.path===p).sha256;
 assert.throws(()=>validate({committed:serialize(doc),s,predecessor,hashOf}),/INPUT_PIN_MISMATCH/);
});
test('an undeclared change that keeps the serialization rule is rejected',()=>{
 const doc=rebind(predecessor,s);doc.inputs[0].sha256='e'.repeat(64);
 assert.throws(()=>run({committed:serialize(doc)}),/STALE_OR_EDITED_SUCCESSOR/);
});
