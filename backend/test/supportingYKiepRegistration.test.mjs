import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_Y_KIEP,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),ids=['thien_y','kiep_sat'];
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,34);for(const id of Object.keys(SUPPORTING_Y_KIEP.sources))delete p.sourceFiles[id];return p;};
test('two complete individual entries append after unchanged34 records; no Han/alias or medical claim is invented',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,34))),'137cf629d94874232cb56a0187bd7711376b3a743e5e9bdb590604f962ca8243');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_Y_KIEP)).records,packet.records.slice(0,36));
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 for(const id of ids){const r=packet.records.find(r=>r.starId===id);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.conditions,[]);}
 const k=packet.records.find(r=>r.starId==='kiep_sat');assert.ok(k.themes.every(t=>t.polarity==='unfavourable'));assert.match(k.editorial.unfavourableVi,/sát phạt giết chóc.*đâm chém, mổ cắt, châm chích/);assert.match(k.editorial.conditionsVi,/Mệnh hoặc Tật Ách.*so sánh có điều kiện, không phải bí danh/);
 assert.equal(packet.records.find(r=>r.starId==='thien_y').placement.leapMonthConvention,'UNRESOLVED_SOURCE_SILENT');
 for(const p of [SUPPORTING_Y_KIEP.path,...Object.values(SUPPORTING_Y_KIEP.sources)])assert.ok(SUPPORTING_ADDITION_FILES.includes(p));
});
test('missing/changed cohort or source bytes and duplicate identities fail closed',()=>{
 for(const bad of [null,read(SUPPORTING_Y_KIEP.path)+' ',read(SUPPORTING_Y_KIEP.path).replace('kiep_sat','dia_kiep')])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===SUPPORTING_Y_KIEP.path?bad:read(p),SUPPORTING_Y_KIEP),/REGISTRATION_PIN/);
 for(const source of Object.values(SUPPORTING_Y_KIEP.sources))for(const bad of [null,read(source)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===source?bad:read(p),SUPPORTING_Y_KIEP),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_Y_KIEP),/SOURCE_COLLISION|IDENTITY/);
});
test('Kiếp Sát engine positions match four literal independent natal triads over all twelve birth branches',()=>{
 // Tân Biên source, Tý0. Never use a production constant or calculated position as an oracle.
 const groups=[[[5,9,1],2],[[2,6,10],11],[[11,3,7],8],[[8,0,4],5]];
 for(const [branches,expected]of groups)for(const branch of branches)for(const gender of[1,-1]){
  const c=calculateTuVi(branch%2,branch+1,15,1,1,gender,false);
  assert.deepEqual(findStarOnChart(c.boxes,'Kiếp Sát').map(s=>s.index),[expected+1],`${branch}:${gender}`);
 }
 // Thiên Y's all-month/end-hour and silent-leap limitations reuse supportingPlacementAxes + F01 checks.
});
test('exact current review bundles verify source spans; only an independent recorded decision on the exact digest releases',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-y-kiep-1/intake.json'));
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
test('real HTTP discloses exactly the committed publication state; source/private files and invented aliases remain unavailable',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const served=artifact.stars.find(s=>s.starId===id);assert.equal(body.publication.state,served.publication);
  assert.deepEqual(Object.keys(body).sort(),served.publication==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/reviewer|reviewedDigest|reportTemplate|sourceRevision|sourceDefinition|contentDigest|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, exactly the committed content is served, adverse readings included.
  if(served.publication==='withheld')assert.doesNotMatch(JSON.stringify(body),/sát phạt|cứu giải/u);else assert.deepEqual(body.content,served.publicContent);
 }
 for(const target of['/api/supporting-stars/dia_kiep_thu_hai','/'+SUPPORTING_Y_KIEP.path,'/'+SUPPORTING_Y_KIEP.sources['YK1-T1-KIEP'],'/.b3/ai-review/supporting/thien_y.json'])assert.equal((await fetch(base+target)).status,404);
});
