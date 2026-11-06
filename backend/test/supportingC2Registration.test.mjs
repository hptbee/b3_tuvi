// Actual frozen-source registration and HTTP boundaries; no registered review is simulated in canonical files.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_C2_PATH, SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {readSupportingInputs, deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const basePath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const inputs=readSupportingInputs(root), packet=JSON.parse(inputs.packet);
const addition=JSON.parse(read(SUPPORTING_C2_PATH));
const ids=['thien_thuong','thien_su'];

test('C2 registration preserves exact source-ready identities, source revisions and digests',()=>{
 assert.equal(inputs.revisionProblem,null);
 assert.deepEqual(packet.records.slice(0,12),JSON.parse(read(basePath)).records);
 assert.equal(packet.records.length,37);
 assert.deepEqual(packet.records.slice(13,15),addition.records);
 assert.equal(new Set(packet.records.map(r=>r.starId)).size,37);
 assert.equal(packet.records.find(r=>r.starId==='quoc_an').contentDigest,'43091cda885dbc5425308c0eacb08ae616363881585b7d80aa7bddeec59327e8');
});

test('missing, altered or cross-record registration is refused before reading its source',()=>{
 for(const mutation of [()=>null,s=>s+' ',s=>s.replace('thien_su','thien_thuong'),s=>s.replace('WITHHELD','RELEASED')+'\n']){
  const reads=[];
  assert.throws(()=>composeSupportingPacket(read(basePath),p=>{reads.push(p);return p===SUPPORTING_C2_PATH?mutation(read(p)):read(p);}),/C2_REGISTRATION_PIN/);
  assert.equal(reads.at(-1),SUPPORTING_C2_PATH);
 }
 const changed=JSON.parse(read(basePath));changed.records[0].nameVi='wrong base';
 assert.throws(()=>composeSupportingPacket(JSON.stringify(changed),read),/C2_COHORT/);
});

test('all C2 sources are mandatory and pinned; natal position cannot authorize a general meaning',()=>{
 for(const p of Object.values(addition.sourceFiles).map(source=>source.path)){
  assert.throws(()=>composeSupportingPacket(read(basePath),f=>f===p?null:read(f)),/SOURCE_MISSING/);
  assert.throws(()=>composeSupportingPacket(read(basePath),f=>f===p?read(f)+'changed':read(f)),/SOURCE_PIN/);
 }
 const [thuong,su]=packet.records.slice(13,15);
 assert.equal(thuong.sourceDefinition.clause,'天傷乃上天虛耗之神');
 assert.equal(su.sourceDefinition.clause,'天使乃上天傳使之神');
 assert.equal(thuong.themes.find(t=>t.key==='adverse_allusion').conditional,true);
 assert.deepEqual(su.conditions,[]);assert.deepEqual(su.themes.map(t=>t.polarity),['neutral']);
});

test('current-content bundles disclose real regression blockers and grant no approval',()=>{
 for(const starId of ids){
  const b=buildBundle('supporting',starId,{root}),r=packet.records.find(r=>r.starId===starId);
  assert.equal(b.contentDigest,r.contentDigest);assert.equal(b.sourceRevision,r.sourceRevision);
  const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-thuong-su-1/intake.json')).records.find(x=>x.starId===starId);
  assert.equal(intake.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
  assert.deepEqual(intake.currentEvaluation,b.currentEvaluation);
  assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation.reasons,starId==='thien_thuong'?['REGRESSION_PREDICTION','AI_NO_DECISION']:['AI_NO_DECISION']);
  assert.equal(b.currentEvaluation.checks.integrity,true);
  assert.equal(b.currentEvaluation.checks.regression,starId!=='thien_thuong');
  const entry=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId);
  assert.deepEqual(entry.aiVerification,[]);assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 }
 const a=deriveSupportingStarRelease(inputs).artifact;
 assert.equal(a.stars.length,37);assert.ok(a.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
});

test('real HTTP exposes only withheld metadata, never new meaning, source or approval internals',async t=>{
 const server=createApp().listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const suffix of ['', '?approved=true&includeDraft=1']){
  const response=await fetch(url+'/api/supporting-stars/'+id+suffix),body=await response.json();
  assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal(body.publication.state,'withheld');assert.equal(body.starId,id);
  assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
  assert.doesNotMatch(JSON.stringify(body),/sourceRevision|reviewer|虛耗|傳使|Trọng Ni|Đặng Thông|contentDigest/);
 }
 for(const id of ['co_than','qua_tu','thien_khoc','thien_hu'])assert.equal((await fetch(url+'/api/supporting-stars/'+id)).status,404);
});
