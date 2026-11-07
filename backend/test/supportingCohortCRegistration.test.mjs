import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,SUPPORTING_PATHS} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_COHORT_C,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedCohortC} from '../src/knowledge/stars/supportingPreparedAdditions.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ids=['duong_phu','hoa_cai'];
const source=JSON.parse(read(SUPPORTING_COHORT_C.path));
const before=()=>{const p=structuredClone(packet);p.records=p.records.slice(0,18);for(const id of Object.keys(SUPPORTING_COHORT_C.sources))delete p.sourceFiles[id];return p;};
test('two canonical C records preserve every previous full record, source semantics and current content',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,49);
 // Engineering checkpoint from unchanged 18-record baseline at main2118c710; not an astrological golden.
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,18))),'98576f6e8574a68f3678e4bc1d60ccbdf3833fdeaf233d8a66313d0d4abc2fd4');
 for(const id of ids){const r=packet.records.find(r=>r.starId===id),p=source.records.find(r=>r.starId===id);assert.equal(r.recordId,'supporting-stars-v1.'+id);assert.deepEqual(r.editorial,p.editorial);assert.deepEqual(r.conditions,p.conditions);assert.deepEqual(r.themes,p.themes);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.themes[1].polarity,'unfavourable');assert.equal(r.themes[1].conditional,true);}
 assert.deepEqual(JSON.parse(appendPreparedCohortC(before(),read)).records,packet.records.slice(0,20));
 for(const id of ['long_tri','phuong_cac'])assert.equal(packet.records.find(r=>r.starId===id).sourceEvidence.sourceId,'quanji-juan3-destiny-1135494');
 for(const id of ['thai_phu','phong_cao','dia_giai','thien_giai','thien_duc','nguyet_duc'])assert.ok(!packet.records.some(r=>r.starId===id));
});
test('changed/forged/missing cohort is refused before source reads, with no dynamic research loading',()=>{
 for(const mutation of [()=>null,s=>s+' ',s=>s.replace('duong_phu','thai_phu'),s=>s.replace('unfavourable','favourable'),s=>s.replace('NOT_REGISTERED','RELEASED')]){
  const seen=[];assert.throws(()=>appendPreparedCohortC(before(),p=>{seen.push(p);return p===SUPPORTING_COHORT_C.path?mutation(read(p)):read(p);}),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_COHORT_C.path]);
 }
 assert.throws(()=>appendPreparedCohortC(packet,read),/IDENTITY|SOURCE_COLLISION/);
});
test('all exact source captures/placement pins are mandatory and immutable',()=>{
 for(const p of Object.values(SUPPORTING_COHORT_C.sources))for(const bad of [null,read(p)+'changed'])assert.throws(()=>appendPreparedCohortC(before(),f=>f===p?bad:read(f)),/SOURCE_PIN/);
 assert.deepEqual(source.sources.C_HOA.webParserLineMap,[1362,1363,1364,1367]);
 assert.ok(Object.values(source.sources).every(s=>s.pdfBytesIndependentlyRehashedThisSession===false&&s.imageVerification==='NOT_PERFORMED_THIS_SESSION'&&s.sourceAuthentication==='UNRESOLVED'&&s.rights==='UNRESOLVED'));
});
test('exact current-content review bundles carry capture limitations and no review decision',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-c-canonical/intake.json'));
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  assert.equal(b.contentDigest,r.contentDigest);assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
  assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.deepEqual(row.currentEvaluation,b.currentEvaluation);
  const entry=JSON.parse(inputs.aiLedger).entries.find(r=>r.starId===id);assert.deepEqual(entry.aiVerification,[]);assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 }
 const artifact=deriveSupportingStarRelease(inputs).artifact;assert.equal(artifact.stars.length,49);assert.ok(artifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
});
test('canonical source loader rejects a new capture reached through a symlink',{skip:process.platform==='win32'},t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-c-'));t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const p of [SUPPORTING_PATHS.packet,...SUPPORTING_ADDITION_FILES]){fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),read(p));}
 const capture=SUPPORTING_COHORT_C.sources.C_HOA;fs.unlinkSync(path.join(tmp,capture));fs.symlinkSync(path.join(root,capture),path.join(tmp,capture));
 const result=readSupportingInputs(tmp);assert.equal(result.packet,'{}');assert.match(result.revisionProblem,/SOURCE_PIN/);
});
test('real canonical API serves only withheld metadata; query/alias/private-source requests do not disclose drafts',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/bắt giữ|dâm đãng|Tấn|reviewer|sourceRevision|contentDigest/);}
 for(const target of ['/api/supporting-stars/annual_long_tri','/api/supporting-stars/華蓋','/.b3/ai-review/supporting/hoa_cai.json','/'+SUPPORTING_COHORT_C.sources.C_HOA])assert.equal((await fetch(base+target)).status,404);
});
