import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),ids=['phi_liem','hi_than','phuc_binh','benh_phu'];
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,30);for(const d of [SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3])for(const id of Object.keys(d.sources))delete p.sourceFiles[id];return p;};
test('four exact individual clauses append after unchanged30 records with no source or permission transfer',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,30))),'9f7164468d4b83a641ccd5e38e3efa2e7bf669c2f8409e7bd0ee2d14c8e54003');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_LOC_RING_2)),read,SUPPORTING_LOC_RING_3)).records,packet.records.slice(0,34));
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 assert.deepEqual(packet.records.slice(30,34).map(r=>[r.starId,r.sourceDefinition.clause]),[['phi_liem','飛廉屬火主孤'],['hi_than','喜神屬火主喜氣'],['phuc_binh','伏兵屬火主口舌'],['benh_phu','病符主病']]);
 for(const id of ['tuong_quan','quan_phu_1ee7'])assert.ok(!packet.records.some(r=>r.starId===id));
 assert.deepEqual(packet.records.find(r=>r.starId==='benh_phu').attributes,{});
 assert.deepEqual(packet.records.slice(30,34).map(r=>r.themes[0].polarity),['unfavourable','favourable','unfavourable','unfavourable']);
 for(const d of [SUPPORTING_LOC_RING_2,SUPPORTING_LOC_RING_3]){assert.ok(SUPPORTING_ADDITION_FILES.includes(d.path));for(const p of Object.values(d.sources))assert.ok(SUPPORTING_ADDITION_FILES.includes(p));}
 assert.throws(()=>appendPreparedSupportingCohort(before(),read,{...SUPPORTING_LOC_RING_2,registeredIds:['tuong_quan']}),/SOURCE_READINESS/);
 for(const registeredIds of [[],['phi_liem','phi_liem'],['not_catalogued']])assert.throws(()=>appendPreparedSupportingCohort(before(),read,{...SUPPORTING_LOC_RING_2,registeredIds}),/SELECTION/);

});
test('altered, missing and duplicate cohort/source inputs fail closed before any dynamic discovery',()=>{
 for(const bad of [null,read(SUPPORTING_LOC_RING_2.path)+' ',read(SUPPORTING_LOC_RING_2.path).replace('phi_liem','tuong_quan')]){
  const seen=[];assert.throws(()=>appendPreparedSupportingCohort(before(),p=>{seen.push(p);return p===SUPPORTING_LOC_RING_2.path?bad:read(p);},SUPPORTING_LOC_RING_2),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_LOC_RING_2.path]);
 }
 for(const source of new Set(Object.values(SUPPORTING_LOC_RING_2.sources)))assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===source?read(p)+'changed':read(p),SUPPORTING_LOC_RING_2),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_LOC_RING_2),/SOURCE_COLLISION|IDENTITY/);
});
test('independent natal sequence covers ten stem anchors and both sex/direction branches, not birth-hour placement',()=>{
 // Literal Tân Biên retained stem table (Tý1) and source order: Phi6 Hỉ7 Phục10 Bệnh8.
 // No production constants or observed chart positions are used as expected values.
 const anchors=[3,4,6,7,6,7,9,10,12,1],rows=[['Phi Liêm',6],['Hỉ Thần',7],['Phục Binh',10],['Bệnh Phù',8]];
 const wrap=n=>((n-1)%12+12)%12+1;
 for(let stem=0;stem<10;stem++)for(const sex of [1,-1])for(const [month,hour]of [[1,1],[12,12]]){
  const direction=(stem%2===0?1:-1)*sex,chart=calculateTuVi(stem,stem%2+1,15,month,hour,sex,false);
  for(const [name,ordinal]of rows)assert.deepEqual(findStarOnChart(chart.boxes,name).map(s=>s.index),[wrap(anchors[stem]+direction*ordinal)],`${name}:${stem}:${sex}:${month}:${hour}`);
 }
});
test('current-digest intake and release evaluator verify technical integrity; only recorded decisions on exact digests release',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-loc-ring-3/intake.json'));
 const artifact=deriveSupportingStarRelease(inputs).artifact;assert.equal(artifact.stars.length,37);
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  const e=effective.records.find(r=>r.starId===id),decisions=decisionsOf(id),served=artifact.stars.find(s=>s.starId===id);
  // The bundle carries the effective record: the canonical one unless a revision names it.
  assert.equal(b.contentDigest,e.contentDigest);if(!revisedIds.has(id))assert.equal(b.contentDigest,r.contentDigest);
  assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  if(row.contentDigest!==undefined)assert.equal(row.contentDigest,r.contentDigest);
  if(decisions.length===0){
   // No decision recorded yet: the registration-time snapshot is still exactly current.
   assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
   assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  }else{
   // The first recorded review reviewed exactly the canonical digest the intake handed off. The intake bundle hash bound
   // the pre-review bundle, whose currentEvaluation necessarily changes once a decision is recorded.
   assert.equal(decisions[0].reviewedDigest,r.contentDigest);assert.match(row.canonicalBundleSha256,/^[a-f0-9]{64}$/);
   assert.deepEqual(b.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:served.publication==='released'});
  }
  if(served.publication==='released'){
   // Only an approved review of exactly the served (effective) digest releases it.
   assert.equal(served.contentDigest,e.contentDigest);assert.deepEqual(served.publicContent,e.publicContent);
   assert.ok(decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===e.contentDigest));
  }else assert.equal(Object.hasOwn(served,'publicContent'),false);
  const entry=JSON.parse(inputs.aiLedger).entries.find(r=>r.starId===id);assert.deepEqual(entry.rights,{status:'UNRESOLVED'});assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
  // The intake rows name the CANONICAL record identity.
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);
 }
 assert.ok(artifact.stars.every(s=>s.publication==='released'||!Object.hasOwn(s,'publicContent')));
});
test('real HTTP serves exactly the committed publication state and never leaks private meanings, source paths or reviewer provenance via flags',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const served=artifact.stars.find(s=>s.starId===id);assert.equal(body.publication.state,served.publication);
  assert.deepEqual(Object.keys(body).sort(),served.publication==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/Q-phi|reviewer|reviewedDigest|reportTemplate|sourceRevision|sourceDefinition|contentDigest|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, exactly the committed content is served, adverse readings included.
  if(served.publication==='withheld')assert.doesNotMatch(JSON.stringify(body),/主孤|chủ khẩu thiệt/u);else assert.deepEqual(body.content,served.publicContent);
 }
 for(const target of ['/api/supporting-stars/tuong_quan','/api/supporting-stars/quan_phu_1ee7','/'+SUPPORTING_LOC_RING_2.path,'/.b3/ai-review/supporting/benh_phu.json'])assert.equal((await fetch(base+target)).status,404);
});
