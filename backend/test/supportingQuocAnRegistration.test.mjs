// Real source/bundle/API boundary; no review or approval fixtures are written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_ADDITION_PATH,SUPPORTING_ADDITION_SOURCE} from '../src/knowledge/stars/supportingRegistrations.js';
import {CANONICAL_SUPPORTING_STAR_IDS,SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {buildBundle,writeBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {createApp} from '../src/app.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const frozenPath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const frozen=JSON.parse(read(frozenPath)),inputs=readSupportingInputs(root);
// The canonical composition (frozen packet + registrations), before per-record editorial revisions.
const canonicalText=composeSupportingPacket(read(frozenPath),read),packet=JSON.parse(canonicalText);
const effective=JSON.parse(inputs.packet);
const revisedIds=new Set(Object.values(inputs.revisions).flatMap(text=>JSON.parse(text).revisions.map(r=>r.starId)));
const record=packet.records.find(r=>r.starId==='quoc_an');

test('one additive canonical record preserves all frozen records and source definitions exactly',()=>{
 assert.equal(SUPPORTING_STAR_IDS.length,12);
 assert.deepEqual(CANONICAL_SUPPORTING_STAR_IDS,[...SUPPORTING_STAR_IDS,'quoc_an','thien_thuong','thien_su','thien_tru','thien_tho','dai_hao','duong_phu','hoa_cai','thieu_duong','tue_pha','dieu_khach','thien_hinh','thien_dieu','thien_hy','bac_si','luc_si','thanh_long','tau_thu','phi_liem','hi_than','phuc_binh','benh_phu','thien_y','kiep_sat','van_tinh']);
 assert.deepEqual(packet.records.slice(0,12),frozen.records);
 for(const [key,value] of Object.entries(frozen.sourceFiles))assert.deepEqual(packet.sourceFiles[key],value);
 assert.equal(record.recordId,'supporting-stars-v1.quoc_an');
 assert.equal(record.nameHan,null);assert.deepEqual(record.aliases,[]);
 assert.equal(record.classification.value,'unclassified');
 assert.deepEqual(record.attributes.element.values,['Thổ']);
 assert.deepEqual(record.themes.map(t=>t.polarity),['favourable','unfavourable']);
 assert.equal(record.conditions[0].kind,'SOURCE_PROSE_ONLY');
 assert.match(record.editorial.unfavourableVi,/bãi miễn/);
 // Revisions patch only the records they name; every other record of the effective packet is the canonical one.
 assert.equal(revisedIds.has('quoc_an'),false);
 for(const r of packet.records)if(!revisedIds.has(r.starId))assert.deepEqual(effective.records.find(x=>x.starId===r.starId),r,r.starId);
 assert.deepEqual(effective.records.map(r=>r.starId),packet.records.map(r=>r.starId));
});

test('missing, altered, cross-record and unsafe registration/source inputs fail closed',()=>{
 for(const change of [()=>null,s=>s+' ',s=>s.replace('quoc_an','loc_ton'),s=>s.replace('quoc_an','thien_quan'),s=>s.replace(SUPPORTING_ADDITION_SOURCE,'../../secret')]){
  const requested=[];
  assert.throws(()=>composeSupportingPacket(read(frozenPath),p=>{requested.push(p);return p===SUPPORTING_ADDITION_PATH?change(read(p)):read(p);}),/REGISTRATION_PIN/);
  assert.deepEqual(requested,[SUPPORTING_ADDITION_PATH]);
 }
 for(const bad of [null,'altered source'])assert.throws(()=>composeSupportingPacket(read(frozenPath),p=>p===SUPPORTING_ADDITION_SOURCE?bad:read(p)),/SOURCE_PIN/);
 const replaced=structuredClone(frozen);replaced.records.push(record);
 assert.throws(()=>composeSupportingPacket(JSON.stringify(replaced),read),/BASE_COHORT/);
});

test('canonical review bundle has actual current digest and cited text; the one recorded review approved exactly the handed-off digest',()=>{
 const b=buildBundle('supporting','quoc_an',{root});
 assert.equal(b.contentDigest,record.contentDigest);
 assert.equal(b.sourceRevision,record.sourceRevision);
 assert.equal(b.editorialVersion,record.editorialVersion);
 assert.ok(b.citations.length>0);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 assert.deepEqual(b.currentEvaluation.reasons,[]);
 assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 assert.match(b.reportTemplate.decision,/^</);
 const ledger=JSON.parse(inputs.aiLedger),entry=ledger.entries.find(e=>e.starId==='quoc_an');
 assert.equal(entry.starId,'quoc_an');
 assert.deepEqual(entry.aiVerification.map(d=>[d.decision,d.reviewedDigest,d.profileId]),[['approved',record.contentDigest,'claude-opus-editorial']]);
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 assert.equal(artifact.stars.length,37);
 const served=artifact.stars.find(s=>s.starId==='quoc_an');
 assert.equal(served.publication,'released');assert.equal(served.contentDigest,record.contentDigest);assert.deepEqual(served.publicContent,record.publicContent);
 assert.ok(artifact.stars.every(s=>s.publication==='released'||!Object.hasOwn(s,'publicContent')));
 // The handoff (a registration-time snapshot) named exactly the digest that was reviewed and released. Its bundle hash
 // bound the pre-review bundle, whose currentEvaluation necessarily changes once a decision is recorded.
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-blessing-1/handoff.json'));
 assert.equal(intake.contentDigest,b.contentDigest);assert.match(intake.canonicalBundleSha256,/^[a-f0-9]{64}$/);
});

test('canonical reader refuses a source reached through a symlink', {skip:process.platform==='win32'}, t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-addition-'));
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const p of [frozenPath,SUPPORTING_ADDITION_PATH]){
  fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),read(p));
 }
 fs.mkdirSync(path.dirname(path.join(tmp,SUPPORTING_ADDITION_SOURCE)),{recursive:true});
 fs.symlinkSync(root+SUPPORTING_ADDITION_SOURCE,path.join(tmp,SUPPORTING_ADDITION_SOURCE));
 const result=readSupportingInputs(tmp);
 assert.equal(result.packet,'{}');assert.match(result.revisionProblem,/SOURCE_PIN/);
});

test('actual HTTP with generated private bundle serves only the released envelope and keeps review data private',async t=>{
 const b=buildBundle('supporting','quoc_an',{root});writeBundle(root,'supporting','quoc_an',b);
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 for(const url of ['/api/supporting-stars/quoc_an','/api/supporting-stars/quoc_an?approved=true&includeDraft=1']){
  const r=await fetch(base+url),body=await r.json();assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(body.publication.state,'released');assert.equal(body.displayName,'Quốc Ấn');
  assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);
  assert.match(JSON.stringify(body.content),/bãi miễn/,'the adverse reading is published, not softened');
  assert.doesNotMatch(JSON.stringify(body),/sourceRevision|editorialVersion|reviewer|reviewedDigest|reportTemplate|[㐀-鿿]{5,}/u);
 }
 const hidden=await fetch(base+'/.b3/ai-review/supporting/quoc_an.json');assert.equal(hidden.status,404);
 assert.ok(!(await hidden.text()).includes(record.contentDigest));
 for(const id of ['thien_quan','thien_phuc','tam_thai','bat_toa','giai_than'])assert.equal((await fetch(base+'/api/supporting-stars/'+id)).status,404);
});
