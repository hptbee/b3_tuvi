import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_VAN_TINH,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),ids=['van_tinh'];
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,36);for(const id of Object.keys(SUPPORTING_VAN_TINH.sources))delete p.sourceFiles[id];return p;};
test('Văn Tinh appends after unchanged36 full records and preserves the accepted natal source-name binding',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,36))),'75a212c7f42cbfa5e38bf25ee78ef7d131ba2ffd37a48dfda10ce7f1b8002c75');
 assert.equal(appendPreparedSupportingCohort(before(),read,SUPPORTING_VAN_TINH),inputs.canonicalPacket);
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 const r=packet.records.find(r=>r.starId==='van_tinh');assert.equal(r.nameVi,'Văn Tinh');assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);
 assert.equal(r.identity.sourceNameVi,'Lưu Niên Văn Tinh');assert.equal(r.placement.anchor,'BIRTH_YEAR_STEM');assert.equal(r.placement.origin,'NATAL');
 assert.deepEqual(r.attributes.element.values,['Hỏa']);assert.ok(r.themes.every(t=>t.polarity==='favourable'));assert.deepEqual(r.conditions,[]);
 for(const p of [SUPPORTING_VAN_TINH.path,...Object.values(SUPPORTING_VAN_TINH.sources)])assert.ok(SUPPORTING_ADDITION_FILES.includes(p));
});
test('changed/forged/missing cohort or source and duplicate registration are rejected',()=>{
 for(const bad of [null,read(SUPPORTING_VAN_TINH.path)+' ',read(SUPPORTING_VAN_TINH.path).replace('BIRTH_YEAR_STEM','VIEW_YEAR_STEM')])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===SUPPORTING_VAN_TINH.path?bad:read(p),SUPPORTING_VAN_TINH),/REGISTRATION_PIN/);
 for(const p of Object.values(SUPPORTING_VAN_TINH.sources))for(const bad of [null,read(p)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===p?bad:read(f),SUPPORTING_VAN_TINH),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_VAN_TINH),/SOURCE_COLLISION|IDENTITY/);
});
test('current-digest bundle is technically valid; only a recorded decision on the exact digest grants publication',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-van-tinh-1/intake.json'));
 assert.deepEqual(intake.records.map(r=>r.starId),ids);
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
  // The intake row names the CANONICAL record identity.
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);
 }
 assert.ok(artifact.stars.every(s=>s.publication==='released'||!Object.hasOwn(s,'publicContent')));
});
test('real HTTP serves exactly the committed publication state and ignores draft flags; source files and annual aliases are unavailable',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const served=artifact.stars.find(s=>s.starId===id);assert.equal(body.publication.state,served.publication);
  assert.deepEqual(Object.keys(body).sort(),served.publication==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/reviewer|reviewedDigest|reportTemplate|sourceRevision|sourceDefinition|contentDigest|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, exactly the committed content is served, adverse readings included.
  if(served.publication==='withheld')assert.doesNotMatch(JSON.stringify(body),/chuộng bằng sắc/u);else assert.deepEqual(body.content,served.publicContent);
 }
 for(const target of ['/api/supporting-stars/luu_nien_van_tinh','/'+SUPPORTING_VAN_TINH.path,'/'+SUPPORTING_VAN_TINH.sources['VT1-T1-MEANING'],'/.b3/ai-review/supporting/van_tinh.json'])assert.equal((await fetch(base+target)).status,404);
});
