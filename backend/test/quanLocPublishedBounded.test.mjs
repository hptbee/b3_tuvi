// Engineering regression: real ENGINE_CAST witnesses compare the existing full peer batch with its closed published family.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,mkdirSync,copyFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {performance} from 'node:perf_hooks';
import {loadP2QuanLoc,loadPublishedP2QuanLoc} from '../src/knowledge/semantics/interpretationV3/p2QuanLoc.js';
import {preparedP2Data} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castApplicabilityChart} from '../src/knowledge/semantics/interpretationV3/applicabilityReport.js';
import {p2RegistryMembers,p2IntegrationUnits,buildP2PalaceEvidence} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {MIGRATION_INPUTS} from '../src/knowledge/semantics/interpretationV3/migration.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>readFileSync(join(root,p),'utf8');
const ms=performance.now(),bounded=loadPublishedP2QuanLoc(root),boundedMs=performance.now()-ms;
let full,fullMs;
const fullRegistry=()=>{if(!full){const start=performance.now();full=loadP2QuanLoc(root,{relationSuccessors:true,unitSuccessors:'all'});fullMs=performance.now()-start;}return full;};

test('fixed published Quan Lộc retains all seven exact prepared definitions, source archives, inventory and whole relation/dispute metadata',()=>{
 fullRegistry();
 assert.deepEqual(bounded.sources,full.sources);assert.deepEqual(bounded.inventory,full.inventory);assert.deepEqual(bounded.relations,full.relations);
 assert.equal(bounded.handles.length,7);assert.equal(p2RegistryMembers(bounded.registry).handles.length,7);
 assert.deepEqual(bounded.handles.map(preparedP2Data),full.handles.map(preparedP2Data));
 const own=new Set(bounded.inventory.map(x=>x.unitId));
 assert.deepEqual(p2IntegrationUnits(bounded.registry),p2IntegrationUnits(full.registry).filter(r=>own.has(r.unitId)));
 assert.deepEqual([...new Set(bounded.handles.flatMap(h=>preparedP2Data(h).disputes.map(d=>d.id)))].sort(),['CSI-D-052','CSI-D-053','CSI-D-056']);
 assert.equal(bounded.handles.flatMap(h=>preparedP2Data(h).relations).length,2);
 console.log(JSON.stringify({boundedMs,fullMs,handles:7,fullHandles:p2RegistryMembers(full.registry).handles.length}));
});

test('deduplicated existing ENGINE_CAST positive/negative/unknown and cohost Rule E witnesses preserve complete APP rows',()=>{
 fullRegistry();
 const casts=new Map();
 for(const packet of bounded.sources.packets)for(const raw of packet.units)for(const w of raw.witnesses){
  if(/positive_a|negative_host_only|negative_host_absent|excluded|unresolved|under_convention/.test(w.role))casts.set(JSON.stringify(w.cast),w.cast);
 }
 // Include the historical positive_b changed to EXCLUDED by the r2 CO-1 exclusion.
 const old=JSON.parse(read('docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json'));
 const changed=old.units.find(u=>u.unitId==='P2:that_sat:quan_loc:2').witnesses.find(w=>w.role==='positive_b').cast;
 casts.set(JSON.stringify(changed),changed);
 const own=new Set(bounded.inventory.map(x=>x.unitId)),statuses=new Set();let pairSeen=false;
 for(const cast of casts.values()){
  const chart=castApplicabilityChart(cast);assert.equal(chart.valid,true);
  const a=evaluateV3Batch(p2RegistryMembers(bounded.registry).handles,chart.handle),b=evaluateV3Batch(p2RegistryMembers(full.registry).handles,chart.handle);
  assert.equal(a.valid,true);assert.equal(b.valid,true);assert.deepEqual(a.results,b.results.filter(r=>own.has(r.unitId)));
  for(const row of a.results){statuses.add(row.result);if(row.result==='APPLIES'&&row.peers.some(p=>p.peerEffect==='SHOWN_TOGETHER'&&p.result==='APPLIES'))pairSeen=true;}
  const be=buildP2PalaceEvidence(bounded.registry,chart.handle),fe=buildP2PalaceEvidence(full.registry,chart.handle);
  assert.deepEqual(be.missingContextUnitIds,[]);
  for(const id of own)assert.deepEqual(be.units[id],fe.units[id]);
 }
 assert.ok(statuses.has('APPLIES'));assert.ok(statuses.has('DOES_NOT_APPLY'));assert.ok(statuses.has('UNRESOLVED'));assert.ok(statuses.has('EXCLUDED'));assert.ok(pairSeen);
 console.log(JSON.stringify({deduplicatedEngineCasts:casts.size,statuses:[...statuses].sort()}));
});

// Isolated filesystem fixtures copy required inputs; realpath source checks remain active.
const fixture=(path,text)=>{
 const temp=mkdtempSync(join(tmpdir(),'quanloc-bounded-')),needed=new Set(Object.values(MIGRATION_INPUTS));
 for(const pinsPath of ['backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json','backend/src/knowledge/semantics/interpretationV3/quan-loc-r2-registry-pins.v1.json','backend/src/knowledge/semantics/interpretationV3/quan-loc-thai-duong-r2-registry-pins.v1.json','backend/src/knowledge/semantics/interpretationV3/quan-loc-major-r2-registry-pins.v1.json','backend/src/knowledge/semantics/interpretationV3/quan-loc-major-batch2-r2-registry-pins.v1.json','backend/src/knowledge/semantics/interpretationV3/quan-loc-liem-trinh-1-r2-registry-pins.v1.json']){
  const p=JSON.parse(read(pinsPath));Object.keys(p.files).forEach(x=>needed.add(x));needed.add(pinsPath);
 }
 for(const source of Object.values(JSON.parse(read(MIGRATION_INPUTS.specs)).sources))needed.add(source.path);
 needed.add('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json');needed.add('backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json');
 for(const p of needed){mkdirSync(dirname(join(temp,p)),{recursive:true});if(p!==path)copyFileSync(join(root,p),join(temp,p));}
 if(text!==null)writeFileSync(join(temp,path),text);
 return temp;
};
test('missing inputs, tampered sources, stale r2 and foreign-peer successors refuse bounded registration',()=>{
 const cases=[
  ['docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',null,/ENOENT/],
  ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt','tampered',/QUAN_LOC_FILE_HASH_MISMATCH/],
  ['backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json','{}',/QUAN_LOC_R2_BASE_PINS_MISMATCH/],
  ['docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json','{}',/QUAN_LOC_R2_FILE_HASH_MISMATCH/],
  ['docs/engineering/release-preparation/quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json','{}',/QUAN_LOC_R2_FILE_HASH_MISMATCH/],
  ['backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json',read('backend/src/knowledge/semantics/interpretationV3/quan-loc-relation-successors.v1.json').replace('P2:liem_trinh:quan_loc:2','P2:foreign:quan_loc:2'),/QUAN_LOC_RELATION_SUCCESSOR_FILE_HASH_MISMATCH/],
  [MIGRATION_INPUTS.relations,read(MIGRATION_INPUTS.relations).replace('"left": "CSI-v1-thien_phu-tai_bach-02"','"left": "P2:that_sat:quan_loc:2"'),/QUAN_LOC_BASE_RELATIONS_MISMATCH/],
 ];
 for(const [path,text,error] of cases){const temp=fixture(path,text);try{assert.throws(()=>loadPublishedP2QuanLoc(temp),error,path);}finally{rmSync(temp,{recursive:true,force:true});}}
});
