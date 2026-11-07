import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_VAN_TINH,SUPPORTING_ADDITION_FILES,SUPPORTING_COHORT_A_SOURCES,SUPPORTING_D_COMPLETION,SUPPORTING_INDIVIDUAL_SUCCESSORS,SUPPORTING_SOURCE_CLOSURE_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet);
const throughVan=structuredClone(packet);throughVan.records=throughVan.records.slice(0,37);for(const id of [...Object.keys(SUPPORTING_COHORT_A_SOURCES),...Object.keys(SUPPORTING_D_COMPLETION.sources),...Object.keys(SUPPORTING_INDIVIDUAL_SUCCESSORS.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources)])delete throughVan.sourceFiles[id];
const before=()=>{const p=structuredClone(throughVan);p.records=p.records.slice(0,36);for(const id of Object.keys(SUPPORTING_VAN_TINH.sources))delete p.sourceFiles[id];return p;};
test('Văn Tinh appends after unchanged36 full records and preserves the accepted natal source-name binding',()=>{
 assert.equal(inputs.revisionProblem,null);assert.equal(packet.records.length,49);
 assert.equal(sha256Hex(canonicalJson(packet.records.slice(0,36))),'75a212c7f42cbfa5e38bf25ee78ef7d131ba2ffd37a48dfda10ce7f1b8002c75');
 assert.equal(appendPreparedSupportingCohort(before(),read,SUPPORTING_VAN_TINH),JSON.stringify(throughVan,null,2)+'\n');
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
test('current-digest bundle is technically valid but provides no reviewer decision or publication grant',()=>{
 const r=packet.records.find(r=>r.starId==='van_tinh'),b=buildBundle('supporting','van_tinh',{root}),row=JSON.parse(read('docs/engineering/release-preparation/supporting-van-tinh-1/intake.json')).records[0];
 for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(row[key],r[key]);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
 assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.deepEqual(b.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
 const e=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId==='van_tinh');assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 assert.ok(deriveSupportingStarRelease(inputs).artifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
});
test('real HTTP stays metadata-only and ignores draft flags; source files and annual aliases are unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/van_tinh'+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.publication.state,'withheld');assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(body),/chuộng bằng sắc|reviewer|sourceRevision|contentDigest/);}
 for(const target of ['/api/supporting-stars/luu_nien_van_tinh','/'+SUPPORTING_VAN_TINH.path,'/'+SUPPORTING_VAN_TINH.sources['VT1-T1-MEANING'],'/.b3/ai-review/supporting/van_tinh.json'])assert.equal((await fetch(base+target)).status,404);
});
