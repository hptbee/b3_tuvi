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
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ids=['thien_hinh','thien_dieu','thien_hy'];
const proposal=JSON.parse(read(SUPPORTING_FIVE_CORE.path));
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,23);for(const id of Object.keys(SUPPORTING_FIVE_CORE.sources))delete p.sourceFiles[id];return p;};
test('three bounded original cores preserve all23 preceding records byte-equivalently and exclude limited Dao/Hong',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,39);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,23))),'29b6cf6d4ab2c966b9b9f857f1bf60898109b859ff6db4714ec970f8f702d403');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_FIVE_CORE)).records,packet.records.slice(0,26));
 assert.deepEqual(proposal.records.map(r=>r.starId),ids);
 for(const id of ['dao_hoa','hong_loan'])assert.ok(!packet.records.some(r=>r.starId===id));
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
test('canonical evaluator and current-digest bundles verify integrity but grant no registered review',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-five-canonical/intake.json'));
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  assert.equal(b.contentDigest,r.contentDigest);assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  const entry=JSON.parse(inputs.aiLedger).entries.find(r=>r.starId===id);assert.deepEqual(entry.aiVerification,[]);assert.deepEqual(entry.rights,{status:'UNRESOLVED'});assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
 }
 const artifact=deriveSupportingStarRelease(inputs).artifact;assert.equal(artifact.stars.length,39);assert.ok(artifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
});
test('real canonical HTTP only serves withheld metadata despite query toggles; private paths and aliases stay unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/âm độc|không yểu thì bần|reviewer|sourceRevision|contentDigest/);}
 for(const target of ['/api/supporting-stars/thien_rieu','/api/supporting-stars/dao_hoa','/'+SUPPORTING_FIVE_CORE.path,'/.b3/ai-review/supporting/thien_hinh.json'])assert.equal((await fetch(base+target)).status,404);
});
