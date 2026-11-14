// ENGINE_CAST source/HTTP controls. Synthetic review data stays in memory, never canonical.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {deriveSupportingKhongDaoRecords,V3_SUPPORTING_KHONG_DAO_REGISTRATION as pin} from '../src/knowledge/v3Release/v3Inputs.js';
import {SUPPORTING_KHONG_DAO_UNIT_IDS,SUPPORTING_CONTEXT_UNIT_IDS,tokenOf,validPublicContent} from '../src/knowledge/v3Release/v3Content.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {createV3ReleaseRuntime} from '../src/knowledge/v3Release/v3Runtime.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {createApp} from '../src/app.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {assertGenuinelyReleased,INTERNALS,HAN} from './fixtures/supportingContextualRelease.mjs';
import {PROVENANCE_NOTE_VI} from '../src/knowledge/stars/starContent.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const raw=readV3Inputs();assert.equal(raw.revisionProblem,null);
const packet=JSON.parse(raw.packet),id=SUPPORTING_KHONG_DAO_UNIT_IDS[0],token=tokenOf(id),record=packet.records.find(r=>r.starId===token);
const inputs={...raw,aiLedger:serialize(syncAiLedger(V3_LIBRARY,raw.packet,raw.aiLedger))},derived=deriveV3Release(inputs);
const controls=JSON.parse(read('docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json')).observations.map(c=>({id:c.id,input:c.input,expected:c.observed.calendarCertainty!=='COMPUTED'?'NOT_EVALUABLE':c.expectedStructuralMatch.dao_hoa?'APPLIES':'DOES_NOT_APPLY'}));
// Actual boundary-date nominal positive: year Hoi places both named stars at Ty; hour8 makes Ty the host Menh.
controls.push({id:'uncertain-nominal-dao-positive',input:{year:2031,month:5,day:1,hour:8,gender:1},expected:'NOT_EVALUABLE'});
const privatePattern=/contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|lineage|docs\/|P2:|v3u-|7be3ba19/u;

test('one bounded canonical successor preserves committed candidates and ledger entries and is RELEASED only by its genuine committed approvals',()=>{
 assert.deepEqual(SUPPORTING_KHONG_DAO_UNIT_IDS,['P2:thien_khong:menh:1']);
 assert.deepEqual(SUPPORTING_CONTEXT_UNIT_IDS,['P2:giai_than:dien_trach:1','P2:giai_than:tai_bach:1']);
 assert.equal(packet.records.filter(r=>r.starId===token).length,1);assert.deepEqual(derived.evaluation.fileReasons,[]);
 const committed=JSON.parse(read(V3_LIBRARY.paths.artifact));
 for(const old of committed.candidates.filter(r=>r.candidateId!==token))assert.deepEqual(derived.artifact.candidates.find(r=>r.candidateId===old.candidateId),old,old.candidateId);
 const previous=JSON.parse(raw.aiLedger),next=JSON.parse(inputs.aiLedger);
 for(const old of previous.entries.filter(e=>e.starId!==token))assert.deepEqual(next.entries.find(e=>e.starId===old.starId),old);
 assert.equal(validPublicContent(record.publicContent,id),true);
 assert.deepEqual(record.definition.anchors,{hostStarId:'thien_khong',functionPalaceId:'menh',cohostStarIds:['dao_hoa'],cohostMode:'NAMED_IN_CONDITION'});
 assert.equal(record.definition.condition.op,'and');assert.deepEqual(record.definition.condition.items.map(n=>[n.op,n.target,n.starId]),[['star_present','menh','thien_khong'],['star_present','menh','dao_hoa']]);
 assert.equal(record.definition.exclusion,null);assert.deepEqual(record.definition.conventions,[]);assert.deepEqual(record.definition.alternatives,[]);
 assert.equal(record.publicContent.polarity,'mixed');assert.match(record.publicContent.paragraphs[0],/xảo trá, đa mưu, túc trí/u);
 const refs=record.definition.lineage.sourceRefs;assert.deepEqual(refs.map(r=>r.id),['T1-DAO-HONG-CONTEXT','T1-KHONG-CLAUSE','T1-KHONG-CONTEXT','T1-KHONG-MAPPING','T1-KHONG-SOURCE-DESCRIPTOR','T1-KHONG-UNITS']);
 assert.deepEqual(refs.filter(r=>r.id==='T1-KHONG-CONTEXT'||r.id==='T1-DAO-HONG-CONTEXT').map(r=>[r.startLine,r.endLine]),[[1,15],[1,4]]);
 for(const map of record.editorialDefinition.sentenceMap)assert.deepEqual(map.sourceIds,[...JSON.parse(read(pin.cohort)).sources.map(r=>r.id)]);
  // Released after two independent approvals: every committed decision approves exactly this digest.
 assertGenuinelyReleased({record,evaluation:derived.evaluation,ledger:next,artifact:derived.artifact});
 assertGenuinelyReleased({record,ledger:next,artifact:committed});
});

test('exact complete scope and record identity reject missing or changed clauses, shorthand context, mapping and source-unit pins',()=>{
 assert.equal(deriveSupportingKhongDaoRecords(read).length,1);
 const cohort=JSON.parse(read(pin.cohort));
 for(const file of [pin.cohort,pin.units,...cohort.sources.map(s=>s.path)])for(const changed of [null,read(file)+'changed'])assert.throws(()=>deriveSupportingKhongDaoRecords(p=>p===file?changed:read(p)));
 for(const [from,to]of [['dao_hoa','hong_loan'],['thien_khong','dia_khong'],['menh','than'],['xảo trá','hiền lành'],['T1-DAO-HONG-CONTEXT','unrelated']])assert.throws(()=>deriveSupportingKhongDaoRecords(p=>p===pin.cohort?read(p).replace(from,to):read(p)));
 assert.deepEqual(deriveSupportingKhongDaoRecords(p=>p.endsWith('.txt')?read(p).replaceAll('\n','\r\n'):read(p)),deriveSupportingKhongDaoRecords(read));
});

test('published executor reuses source conjunction/Rule E on real positive, absent cohost, wrong palace, female and uncertain engine casts',()=>{
 const execute=createPublishedP2Executor(root);
 for(const fixture of controls){const cast=castLocalChart(fixture.input),actual=execute(cast.normalizedChart,id,cast.calendar.certainty);
  if(fixture.expected==='NOT_EVALUABLE')assert.equal(actual,null,fixture.id);else{assert.equal(actual.unitId,id);assert.equal(actual.result,fixture.expected,fixture.id);assert.deepEqual(actual.conventions,[]);}
 }
 const uncertain=castLocalChart(controls.at(-1).input),menh=uncertain.normalizedChart.palaces.find(p=>p.functionId==='menh');
 assert.equal(uncertain.calendar.certainty,'BOUNDARY_UNCERTAIN');assert.equal(menh.branchId,1);
 assert.ok(['thien_khong','dao_hoa'].every(id=>menh.stars.some(s=>s.starId===id)),'uncertainty masks an actual nominal positive, not a synthetic moved-star chart');
 const positive=castLocalChart(controls[0].input).normalizedChart;
 for(const certainty of [undefined,'UNKNOWN','BOUNDARY_UNCERTAIN'])assert.equal(execute(positive,id,certainty),null);
 assert.equal(execute(positive,id,'COMPUTED',{underDecision:true}),null);
});

async function host(t,runtime){
 const server=createApp({v3Release:runtime,publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url='http://127.0.0.1:'+server.address().port;
 return{url,post:(input,selection,suffix='')=>fetch(url+'/api/released-interpretations/v3'+suffix,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({input,selection})})};
}

test('actual released canonical HTTP serves only matching computed charts and cannot expose clause, source mappings, AST or reviewer data through query flags or private paths',async t=>{
 const h=await host(t,createV3ReleaseRuntime(inputs,serialize(derived.artifact),{root}));
 for(const fixture of controls){const response=await h.post(fixture.input,{starId:'thien_khong',palaceId:'menh'},'?approved=1&includeDraft=1&source=1');
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const body=await response.json(),text=JSON.stringify(body);
  assert.doesNotMatch(text,privatePattern);assert.doesNotMatch(text,INTERNALS);
  const expected=fixture.expected==='NOT_EVALUABLE'?'not_evaluable':fixture.expected==='APPLIES'?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id);assert.equal(body.interpretations.length,expected==='released'?1:0,fixture.id);
  if(expected==='released'){const [item]=body.interpretations;assert.equal(item.starId,'thien_khong');assert.equal(item.palace,'menh');assert.deepEqual(item.cohostStarIds,['dao_hoa']);
   assert.deepEqual(item.paragraphs,record.publicContent.paragraphs);assert.doesNotMatch(item.paragraphs.join(' '),HAN);assert.equal(text.split(PROVENANCE_NOTE_VI).length-1,1,fixture.id);}
  else assert.doesNotMatch(text,/xảo trá|túc trí/u,fixture.id);
 }
 // Wrong star or wrong palace on the matching chart serves nothing of this unit.
 for(const selection of [{starId:'dao_hoa',palaceId:'menh'},{starId:'thien_khong',palaceId:'phu_mau'}]){
  const body=await(await h.post(controls[0].input,selection,'?approved=1&includeDraft=1&source=1')).json();assert.doesNotMatch(JSON.stringify(body),/xảo trá|túc trí/u,JSON.stringify(selection));
 }
 for(const file of [pin.cohort,pin.units,...JSON.parse(read(pin.cohort)).sources.map(r=>r.path),'.b3/ai-review/v3/'+token+'.json'])assert.equal((await fetch(h.url+'/'+file)).status,404);
});

test('SYNTHETIC in-memory future approval exercises matching, wrong-star/palace, absent-cohost and actual uncertain positives without recording approval',async t=>{
 const fake=aiFixtureTexts(V3_LIBRARY,raw.packet,{approve:[token]}),{artifact,evaluation}=deriveV3Release(fake);
 assert.deepEqual(evaluation.fileReasons,[]);assert.deepEqual(evaluation.eligibleStarIds,[token]);
 const h=await host(t,createV3ReleaseRuntime(fake,serialize(artifact),{root}));
 for(const fixture of controls){const response=await h.post(fixture.input,{starId:'thien_khong',palaceId:'menh'});assert.equal(response.status,200);const body=await response.json();
  const expected=fixture.expected==='NOT_EVALUABLE'?'not_evaluable':fixture.expected==='APPLIES'?'released':'no_applicable';
  assert.equal(body.availability,expected,fixture.id);assert.equal(body.interpretations.length,expected==='released'?1:0);assert.doesNotMatch(JSON.stringify(body),privatePattern);
  if(expected==='released'){assert.equal(body.interpretations[0].starId,'thien_khong');assert.equal(body.interpretations[0].palace,'menh');assert.deepEqual(body.interpretations[0].cohostStarIds,['dao_hoa']);assert.equal(body.interpretations[0].polarity,'mixed');assert.match(body.interpretations[0].paragraphs[0],/xảo trá, đa mưu, túc trí/u);}
 }
 for(const selection of [{starId:'dao_hoa',palaceId:'menh'},{starId:'thien_khong',palaceId:'phu_mau'}]){
  const response=await h.post(controls[0].input,selection);assert.equal(response.status,200);assert.deepEqual((await response.json()).interpretations,[]);
 }
});
