// Actual prepared content and canonical pipeline, no fabricated reviews.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../../backend/src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_TRU_THO_PATH,SUPPORTING_TRU_THO_SOURCES} from '../../backend/src/knowledge/stars/supportingRegistrations.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../../backend/scripts/buildStarRelease.mjs';
import {prepareSupportingTruTho} from './prepare-supporting-tru-tho.mjs';
import {buildBundle,writeBundle} from './prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {createApp} from '../../backend/src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-tru-tho-canonical/';
const baseline=JSON.parse(read(dir+'baseline.json')),handoff=JSON.parse(read(dir+'handoff.json'));
const texts=readSupportingInputs(root),packet=JSON.parse(texts.packet),prepared=prepareSupportingTruTho();
const basePath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';

test('canonical addition preserves all 15 prior identities, digests, decisions and release entries',()=>{
 const identities=packet.records.slice(0,15).map(({recordId,starId,contentDigest,sourceRevision,editorialVersion})=>({recordId,starId,contentDigest,sourceRevision,editorialVersion}));
 assert.equal(sha256Hex(canonicalJson(identities)),baseline.priorIdentitiesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(texts.aiLedger).entries.slice(0,15))),baseline.priorLedgerEntriesSha256);
 const artifact=deriveSupportingStarRelease(texts).artifact;
 assert.equal(sha256Hex(canonicalJson(artifact.stars.slice(0,15))),baseline.priorArtifactEntriesSha256);
 assert.equal(packet.records.length,17);assert.equal(artifact.stars.length,17);
 for(const old of JSON.parse(read(basePath)).records)assert.deepEqual(packet.records.find(r=>r.starId===old.starId),old);
 for(const p of prepared.records){
  const actual=packet.records.find(r=>r.starId===p.starId);
  assert.equal(actual.contentDigest,p.contentDigest);assert.equal(actual.editorialVersion,p.editorialVersion);
  assert.equal(actual.recordId,'supporting-stars-v1.'+p.starId);
  assert.equal(actual.status.canonicalRegistration,'REGISTERED_WITHHELD');
  assert.deepEqual(actual.conditions,[]);assert.equal(actual.nameHan,null);assert.deepEqual(actual.aliases,[]);
 }
});

test('missing/altered new cohort and sources cannot overwrite or borrow an old registration',()=>{
 const cohort={path:SUPPORTING_TRU_THO_PATH,sources:SUPPORTING_TRU_THO_SOURCES};
 for(const change of [()=>null,s=>s+' ',s=>s.replace('thien_tru','loc_ton'),s=>s.replace('Thiên Trù','Thiên Quan')]){
  assert.throws(()=>composeSupportingPacket(read(basePath),p=>p===cohort.path?change(read(p)):read(p)),/REGISTRATION_PIN/);
 }
 for(const source of Object.values(cohort.sources))assert.throws(()=>composeSupportingPacket(read(basePath),p=>p===source?'wrong text':read(p)),/SOURCE_PIN/);
 assert.equal(composeSupportingPacket(read(basePath),p=>read(p).replace(/\n/g,'\r\n')),texts.packet);
});

test('exact-current canonical bundles retain prepared digests and require genuine reviews',()=>{
 for(const p of handoff.records){
  const b=buildBundle('supporting',p.starId,{root});
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(b[key],p[key]);
  assert.equal(sha256Hex(canonicalJson(b)),p.canonicalBundleSha256);
  assert.ok(b.citations.length>0&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation.reasons,['AI_NO_DECISION']);
  assert.deepEqual(b.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:false});
  assert.match(b.reportTemplate.decision,/^</);
  const e=JSON.parse(texts.aiLedger).entries.find(e=>e.starId===p.starId);
  assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});

test('actual API keeps both new identities withheld and real private bundles unreachable',async t=>{
 for(const {starId} of handoff.records)writeBundle(root,'supporting',starId,buildBundle('supporting',starId,{root}));
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 for(const {starId}of handoff.records){
  for(const query of ['', '?approved=true&includeDraft=1']){
   const r=await fetch(base+'/api/supporting-stars/'+starId+query),body=await r.json();
   assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');
   assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
   assert.doesNotMatch(JSON.stringify(body),/reviewer|sourceRevision|sourceDefinition|phúc thọ|rượu thịt|[㐀-鿿]/u);
  }
  assert.equal((await fetch(base+'/.b3/ai-review/supporting/'+starId+'.json')).status,404);
 }
});
