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
const frozen=JSON.parse(read(frozenPath)),inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet);
const record=packet.records.find(r=>r.starId==='quoc_an');

test('one additive canonical record preserves all frozen records and source definitions exactly',()=>{
 assert.equal(SUPPORTING_STAR_IDS.length,12);
 assert.deepEqual(CANONICAL_SUPPORTING_STAR_IDS,[...SUPPORTING_STAR_IDS,'quoc_an','thien_thuong','thien_su','thien_tru','thien_tho','dai_hao','duong_phu','hoa_cai','thieu_duong','tue_pha','dieu_khach','thien_hinh','thien_dieu','thien_hy','bac_si','luc_si','thanh_long','tau_thu','phi_liem','hi_than','phuc_binh','benh_phu','thien_y','kiep_sat','van_tinh','thien_tai','giai_than','thai_tue','quan_phu_f9','thieu_am','tuong_quan','dau_quan','pha_toai','thien_quan','phuong_cac','long_tri','thien_phuc']);
 assert.deepEqual(packet.records.slice(0,12),frozen.records);
 for(const [key,value] of Object.entries(frozen.sourceFiles))assert.deepEqual(packet.sourceFiles[key],value);
 assert.equal(record.recordId,'supporting-stars-v1.quoc_an');
 assert.equal(record.nameHan,null);assert.deepEqual(record.aliases,[]);
 assert.equal(record.classification.value,'unclassified');
 assert.deepEqual(record.attributes.element.values,['Thổ']);
 assert.deepEqual(record.themes.map(t=>t.polarity),['favourable','unfavourable']);
 assert.equal(record.conditions[0].kind,'SOURCE_PROSE_ONLY');
 assert.match(record.editorial.unfavourableVi,/bãi miễn/);
 assert.equal(composeSupportingPacket(read(frozenPath),read),inputs.packet);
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

test('canonical review bundle has actual current digest, cited text and no registered approval',()=>{
 const b=buildBundle('supporting','quoc_an',{root});
 assert.equal(b.contentDigest,record.contentDigest);
 assert.equal(b.sourceRevision,record.sourceRevision);
 assert.equal(b.editorialVersion,record.editorialVersion);
 assert.ok(b.citations.length>0);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 assert.deepEqual(b.currentEvaluation.reasons,['AI_NO_DECISION']);
 assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 assert.match(b.reportTemplate.decision,/^</);
 const ledger=JSON.parse(inputs.aiLedger),entry=ledger.entries.find(e=>e.starId==='quoc_an');
 assert.equal(entry.starId,'quoc_an');assert.deepEqual(entry.aiVerification,[]);
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const artifact=deriveSupportingStarRelease(inputs).artifact;
 assert.equal(artifact.stars.length,49);assert.ok(artifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-blessing-1/handoff.json'));
 assert.equal(intake.contentDigest,b.contentDigest);assert.equal(intake.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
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

test('actual HTTP with generated private bundle keeps new knowledge withheld and private',async t=>{
 const b=buildBundle('supporting','quoc_an',{root});writeBundle(root,'supporting','quoc_an',b);
 const server=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 for(const url of ['/api/supporting-stars/quoc_an','/api/supporting-stars/quoc_an?approved=true&includeDraft=1']){
  const r=await fetch(base+url),body=await r.json();assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
  assert.equal(body.publication.state,'withheld');assert.equal(body.displayName,'Quốc Ấn');
  assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
  assert.doesNotMatch(JSON.stringify(body),/sourceRevision|editorialVersion|reviewer|bãi miễn|[㐀-鿿]/u);
 }
 const hidden=await fetch(base+'/.b3/ai-review/supporting/quoc_an.json');assert.equal(hidden.status,404);
 assert.ok(!(await hidden.text()).includes(record.contentDigest));
 for(const id of ['tam_thai','bat_toa'])assert.equal((await fetch(base+'/api/supporting-stars/'+id)).status,404);
});
