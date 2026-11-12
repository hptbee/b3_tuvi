// ENGINE_CAST source/HTTP regressions. Synthetic approval below exists only in memory and never changes canonical reviews.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {deriveSupportingContextRecords,V3_SUPPORTING_CONTEXT_REGISTRATION as pin} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_CONTEXT_UNIT_IDS,tokenOf,validPublicContent} from '../src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {assertGenuinelyReleased,INTERNALS,HAN} from './fixtures/supportingContextualRelease.mjs';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=readV3Inputs();
assert.equal(raw.revisionProblem,null);
const packet=JSON.parse(raw.packet),tokens=SUPPORTING_CONTEXT_UNIT_IDS.map(tokenOf);
const inputs={...raw,aiLedger:serialize(syncAiLedger(V3_LIBRARY,raw.packet,raw.aiLedger))};
const derived=deriveV3Release(inputs);
const controls=JSON.parse(read('docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json'));
const records=packet.records.filter(r=>tokens.includes(r.starId));
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|lineage|docs\/|P2:|v3u-|rights|05316a7e/u;

test('bounded additive supporting records preserve committed peers and are RELEASED only by their genuine committed approvals',()=>{
 assert.deepEqual(records.map(r=>r.definition.unitId),SUPPORTING_CONTEXT_UNIT_IDS);
 assert.deepEqual(derived.evaluation.fileReasons,[]);
 const committed=JSON.parse(read(V3_LIBRARY.paths.artifact));
 for(const old of committed.candidates.filter(r=>!tokens.includes(r.candidateId)))
  assert.deepEqual(derived.artifact.candidates.find(r=>r.candidateId===old.candidateId),old,old.candidateId);
 const oldLedger=JSON.parse(raw.aiLedger),newLedger=JSON.parse(inputs.aiLedger);
 for(const old of oldLedger.entries)assert.deepEqual(newLedger.entries.find(e=>e.starId===old.starId),old);
 for(const r of records){
  assert.equal(validPublicContent(r.publicContent,r.definition.unitId),true);
  assert.equal(r.definition.anchors.hostStarId,'giai_than');assert.equal(r.publicContent.polarity,'unfavourable');
  assert.deepEqual(r.publicContent.cohostStarIds,[]);assert.deepEqual(r.definition.exclusion,null);
  assert.deepEqual(r.definition.conventions,[]);assert.deepEqual(r.definition.alternatives,[]);
  assert.deepEqual(r.definition.lineage.sourceRefs.map(s=>s.id),['T1-GIAI-CLAUSE','T1-GIAI-CONTEXT','T1-GIAI-UNITS']);
  assert.deepEqual(r.definition.lineage.sourceRefs.filter(s=>s.id!=='T1-GIAI-UNITS').map(s=>[s.startLine,s.endLine]),[[4,5],[1,5]]);
  assert.match(r.publicContent.paragraphs[0],/không thể giàu có lớn, của cải hay bị hao hụt/u);
  assert.doesNotMatch(JSON.stringify(r.publicContent),/quyền sử dụng|xác thực|review|AST|predicate/u);
  // Released after two independent approvals: every committed decision approves exactly this digest.
  assertGenuinelyReleased({record:r,evaluation:derived.evaluation,ledger:newLedger,artifact:derived.artifact});
  assertGenuinelyReleased({record:r,ledger:newLedger,artifact:committed});
 }
});

test('whole cohort/source pins reject wrong star, palace, clause, context or sentence mapping without affecting the legacy derivation',()=>{
 assert.equal(deriveSupportingContextRecords(read).length,2);
 for(const file of [pin.cohort,pin.units,records[0].definition.lineage.sourceRefs[0].path])
  for(const replacement of [null,read(file)+'changed'])
   assert.throws(()=>deriveSupportingContextRecords(p=>p===file?replacement:read(p)));
 for(const [from,to]of [['giai_than','thien_giai'],['dien_trach','menh'],['T1-GIAI-CONTEXT','unrelated'],['hao hụt','tăng thêm']])
  assert.throws(()=>deriveSupportingContextRecords(p=>p===pin.cohort?read(p).replace(from,to):read(p)));
 assert.deepEqual(deriveSupportingContextRecords(p=>p===pin.units?read(p):read(p).replaceAll('\n','\r\n')),deriveSupportingContextRecords(read));
});

test('published executor reuses exact source/Rule E cells and calendar closure on real engine casts',()=>{
 const execute=createPublishedP2Executor(root);
 for(const fixture of controls.cases){
  const cast=castLocalChart(fixture.input);
  for(const id of SUPPORTING_CONTEXT_UNIT_IDS){
   const actual=execute(cast.normalizedChart,id,cast.calendar.certainty);
   if(cast.calendar.certainty!=='COMPUTED')assert.equal(actual,null,fixture.id);
   else {assert.equal(actual.unitId,id);assert.equal(actual.result,fixture.expected[id],fixture.id+':'+id);assert.deepEqual(actual.conventions,[]);}
  }
 }
 const positive=controls.cases.find(c=>c.id==='positive_dien'),chart=castLocalChart(positive.input).normalizedChart;
 for(const certainty of [undefined,'UNKNOWN','BOUNDARY_UNCERTAIN'])assert.equal(execute(chart,SUPPORTING_CONTEXT_UNIT_IDS[0],certainty),null);
 assert.equal(execute(chart,SUPPORTING_CONTEXT_UNIT_IDS[0],'COMPUTED',{underDecision:true}),null,'no owner-decision capability may be inferred for supporting content');
});

async function host(t,runtime){
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));const url='http://127.0.0.1:'+server.address().port;
 return {url,post:(input,selection,suffix='')=>fetch(url+'/api/released-interpretations/v3'+suffix,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input,selection})})};
}
test('actual canonical HTTP serves the released prose only on matching computed charts, regardless of query flags, and hides source/review paths',async t=>{
 const runtime=createV3ReleaseRuntime(inputs,serialize(derived.artifact),{root}),h=await host(t,runtime);
 for(const fixture of controls.cases)for(const [i,palaceId]of ['dien_trach','tai_bach'].entries()){
  const id=SUPPORTING_CONTEXT_UNIT_IDS[i],selection={starId:'giai_than',palaceId},res=await h.post(fixture.input,selection,'?approved=true&includeDraft=1&completeSourceContext=1');
  assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');
  const body=await res.json(),text=JSON.stringify(body);assert.doesNotMatch(text,privatePattern);assert.doesNotMatch(text,INTERNALS);
  const expected=fixture.observed.calendarCertainty!=='COMPUTED'?'not_evaluable':fixture.expected[id]==='APPLIES'?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id+':'+id);assert.equal(body.interpretations.length,expected==='released'?1:0,fixture.id+':'+id);
  if(expected==='released'){const record=records[i],[item]=body.interpretations;
   assert.equal(item.starId,'giai_than');assert.equal(item.palace,palaceId);assert.equal(item.applicability,'APPLIES');
   assert.deepEqual(item.paragraphs,record.publicContent.paragraphs);assert.doesNotMatch(item.paragraphs.join(' '),HAN);
   assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,'the canonical provenance note appears once');}
  else assert.ok(!records.some(r=>text.includes(r.publicContent.paragraphs[0])),fixture.id+':'+id+' serves no Giải Thần prose');
 }
 for(const file of [pin.cohort,pin.units,records[0].definition.lineage.sourceRefs[0].path,'.b3/ai-review/v3/'+tokens[0]+'.json'])
  assert.equal((await fetch(h.url+'/'+file)).status,404);
});

test('SYNTHETIC approved test artifacts exercise future matching/nonmatching/uncertain HTTP without real approvals',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:tokens});
 const {artifact,evaluation}=deriveV3Release(fake);
 assert.deepEqual(evaluation.fileReasons,[]);assert.equal(evaluation.eligibleStarIds.length,2);
 const runtime=createV3ReleaseRuntime(fake,serialize(artifact),{root}),h=await host(t,runtime);
 for(const fixture of controls.cases)for(const [i,palaceId]of ['dien_trach','tai_bach'].entries()){
  const id=SUPPORTING_CONTEXT_UNIT_IDS[i],res=await h.post(fixture.input,{starId:'giai_than',palaceId});
  assert.equal(res.status,200);const dto=await res.json();
  const expected=fixture.observed.calendarCertainty!=='COMPUTED'?'not_evaluable':fixture.expected[id]==='APPLIES'?'released':'no_applicable';
  assert.equal(dto.availability,expected,fixture.id+':'+id);assert.equal(dto.interpretations.length,expected==='released'?1:0);
  assert.doesNotMatch(JSON.stringify(dto),privatePattern);
  if(expected==='released'){const item=dto.interpretations[0];assert.equal(item.starId,'giai_than');assert.equal(item.palace,palaceId);assert.equal(item.polarity,'unfavourable');assert.equal(item.applicability,'APPLIES');assert.match(item.paragraphs[0],/của cải hay bị hao hụt/u);}
 }
});
