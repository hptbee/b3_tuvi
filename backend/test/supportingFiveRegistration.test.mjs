// Canonical registration is distinct from source authentication and publication.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_FIVE_CORE} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {prepareSupportingFive} from '../../scripts/release/prepare-supporting-five.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
// Canonical identity is the composed packet BEFORE per-record editorial revisions; the effective packet applies them.
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.canonicalPacket),ids=['thien_hinh','thien_dieu','thien_hy'];
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const decisionsOf=starId=>JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===starId).aiVerification;
const RELEASED_KEYS=['content','contentVersion','displayName','provenance','publication','schema','scope','starId'];
const WITHHELD_KEYS=['displayName','publication','schema','scope','starId'];
const proposal=JSON.parse(read(SUPPORTING_FIVE_CORE.path));
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,23);for(const id of Object.keys(SUPPORTING_FIVE_CORE.sources))delete p.sourceFiles[id];return p;};
test('three bounded original cores preserve all23 preceding records byte-equivalently and exclude limited Dao/Hong',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,37);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,23))),'29b6cf6d4ab2c966b9b9f857f1bf60898109b859ff6db4714ec970f8f702d403');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_FIVE_CORE)).records,packet.records.slice(0,26));
 assert.deepEqual(proposal.records.map(r=>r.starId),ids);
 for(const id of ['dao_hoa','hong_loan'])assert.ok(!packet.records.some(r=>r.starId===id)&&!effective.records.some(r=>r.starId===id));
 // Revisions patch only the records they name; every other effective record is the canonical one.
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 const originals=prepareSupportingFive().prepared;
 for(const id of ids){const r=packet.records.find(r=>r.starId===id),p=originals.find(p=>p.record.starId===id).record;
  for(const key of ['identity','nameHan','aliases','attributes','themes','conditions','disputedReadings','excludedScopes','meaningEvidence'])assert.deepEqual(r[key],p[key],id+':'+key);
  assert.equal(r.recordId,'supporting-stars-v1.'+id);assert.equal(r.editorialVersion,'supporting-five-canonical.1');
 }
});
test('old source-faithful adverse clauses survive the explicitly versioned disclaimer-only revision',()=>{
 const h=packet.records.find(r=>r.starId==='thien_hinh').editorial,d=packet.records.find(r=>r.starId==='thien_dieu').editorial;
 assert.match(h.unfavourableVi,/nếu không làm tăng hoặc đạo thì chủ cô hình, không yểu thì bần; cha mẹ anh em khó toàn/);
 assert.match(d.unfavourableVi,/âm độc.*phá gia bại sản.*thêm Hồng Loan càng dâm.*thêm Hình và Nhận nói yểu/);
 assert.match(d.favourableVi,/Tuất, Mão, Dậu và Song Ngư chưa giải/);assert.match(d.disputesVi,/六合重逢.*雙魚/);
 const hy=packet.records.find(r=>r.starId==='thien_hy');assert.ok(!hy.themes.some(t=>t.polarity==='unfavourable'));
 assert.equal(proposal.sources['T1-OBS'].evidenceKind,'OBSERVATION_ONLY');
 for(const r of proposal.records)for(const claim of [...r.themes,...r.conditions])assert.ok(claim.evidence.every(e=>e.source!=='T1-OBS'));
});
test('missing, changed, swapped cohort or source bytes fail closed; duplicate identities cannot append twice',()=>{
 for(const bad of [null,read(SUPPORTING_FIVE_CORE.path)+' ',read(SUPPORTING_FIVE_CORE.path).replace('thien_hinh','dao_hoa')]){
  const seen=[];assert.throws(()=>appendPreparedSupportingCohort(before(),p=>{seen.push(p);return p===SUPPORTING_FIVE_CORE.path?bad:read(p);},SUPPORTING_FIVE_CORE),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_FIVE_CORE.path]);
 }
 for(const sourcePath of new Set(Object.values(SUPPORTING_FIVE_CORE.sources)))for(const bad of [null,read(sourcePath)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===sourcePath?bad:read(p),SUPPORTING_FIVE_CORE),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_FIVE_CORE),/SOURCE_COLLISION|IDENTITY/);
});
test('canonical evaluator and current-digest bundles verify integrity; only recorded decisions on exact digests release',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-five-canonical/intake.json'));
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
 }
 assert.ok(artifact.stars.every(s=>s.publication==='released'||!Object.hasOwn(s,'publicContent')));
});
test('real canonical HTTP serves exactly the committed publication state despite query toggles; private paths and aliases stay unavailable',async t=>{
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');
  const served=artifact.stars.find(s=>s.starId===id);assert.equal(body.publication.state,served.publication);
  assert.deepEqual(Object.keys(body).sort(),served.publication==='released'?RELEASED_KEYS:WITHHELD_KEYS);
  assert.doesNotMatch(JSON.stringify(body),/reviewer|reviewedDigest|reportTemplate|sourceRevision|sourceDefinition|contentDigest|[㐀-鿿]{5,}/u);
  // Draft prose never appears while withheld; once released, exactly the committed content is served, adverse readings included.
  if(served.publication==='withheld')assert.doesNotMatch(JSON.stringify(body),/âm độc|không yểu thì bần/u);else assert.deepEqual(body.content,served.publicContent);
 }
 for(const target of ['/api/supporting-stars/thien_rieu','/api/supporting-stars/dao_hoa','/'+SUPPORTING_FIVE_CORE.path,'/.b3/ai-review/supporting/thien_hinh.json'])assert.equal((await fetch(base+target)).status,404);
});
