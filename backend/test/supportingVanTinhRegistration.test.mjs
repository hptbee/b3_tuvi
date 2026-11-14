import {withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_VAN_TINH,SUPPORTING_ADDITION_FILES,SUPPORTING_COHORT_A_SOURCES,SUPPORTING_D_COMPLETION,SUPPORTING_INDIVIDUAL_SUCCESSORS,SUPPORTING_SOURCE_CLOSURE_1,SUPPORTING_SOURCE_CLOSURE_2} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SECTION_FIELDS} from '../src/knowledge/stars/supportingStarContent.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet);
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=x=>x.records.filter(isPrimary);
function assertOnlySecondaryLast(x){assert.deepEqual(x.records.filter(r=>!isPrimary(r)).map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(x.records.at(-1).recordId,SECONDARY_ID);}
// Pre-revision composed packet; committed per-record revisions are the only permitted difference from it.
const rawPacket=JSON.parse(composeSupportingPacket(inputs.rawPacket,read));
const revisionChain=id=>Object.values(inputs.revisions).flatMap(t=>JSON.parse(t).revisions).filter(r=>r.starId===id);
const identityOf=r=>({recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion});
const wordingFree=r=>{const c=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete c[k];for(const f of Object.values(SECTION_FIELDS))delete c.editorial[f];c.themes=c.themes.map(({labelVi,...t})=>t);return withoutClaimsDisclosure(c,Object.values(inputs.revisions));}; // OD-REV-CLAIMS-01 add-only disclosure excluded on both sides
// Revisions target a star's primary record only; a declared secondary record is never revised.
function assertOnlyRevised(effective,raw){
 assert.equal(effective.recordId,raw.recordId);const chain=isPrimary(raw)?revisionChain(raw.starId):[];
 if(!chain.length)return assert.deepEqual(effective,raw,raw.starId);
 assert.deepEqual(chain[0].base,identityOf(raw),raw.starId);
 for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,raw.starId);
 assert.equal(effective.editorialVersion,chain.at(-1).editorialVersion,raw.starId);
 assert.deepEqual(wordingFree(effective),wordingFree(raw),raw.starId);
}
const release=deriveSupportingStarRelease(inputs);
// Release only by the evaluator: every recorded decision is backed by a committed report with the pinned sha256.
function assertReleaseByEvaluator(id){
 const r=packet.records.find(r=>r.starId===id),ev=release.evaluation.records.find(r=>r.starId===id),e=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===id);
 for(const d of e.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string',d.reportPath);assert.equal(sha256Hex(text),d.reportSha256,d.reportPath);const rep=JSON.parse(text);assert.equal(rep.starId,id);for(const k of ['reviewedDigest','decision','profileId','model','rubricVersion','reviewedAt'])assert.equal(rep[k],d[k],k);}
 if(ev.eligible){const last=e.aiVerification.at(-1);assert.equal(last.decision,'approved');assert.equal(last.reviewedDigest,r.contentDigest);}
 assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 return ev;
}
function assertArtifactByEvaluator(){
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of release.artifact.stars){assert.equal(s.publication,servedResultOf(release.evaluation.records,s.starId)?'released':'withheld',s.starId);if(s.publication==='withheld')assert.equal(Object.hasOwn(s,'publicContent'),false,s.starId);}
}
// Registration is checked on the pre-revision records; revisions are checked separately against them.
const throughVan=structuredClone(rawPacket);throughVan.records=throughVan.records.slice(0,37);for(const id of [...Object.keys(SUPPORTING_COHORT_A_SOURCES),...Object.keys(SUPPORTING_D_COMPLETION.sources),...Object.keys(SUPPORTING_INDIVIDUAL_SUCCESSORS.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_2.sources)])delete throughVan.sourceFiles[id];
const before=()=>{const p=structuredClone(throughVan);p.records=p.records.slice(0,36);for(const id of Object.keys(SUPPORTING_VAN_TINH.sources))delete p.sourceFiles[id];return p;};
test('Văn Tinh appends after unchanged36 full records and preserves the accepted natal source-name binding',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(rawPacket).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(rawPacket);
 assert.equal(sha256Hex(canonicalJson(rawPacket.records.slice(0,36))),'75a212c7f42cbfa5e38bf25ee78ef7d131ba2ffd37a48dfda10ce7f1b8002c75');
 packet.records.forEach((r,i)=>assertOnlyRevised(r,rawPacket.records[i]));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_VAN_TINH)),throughVan);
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
test('current-digest bundle is technically valid; decisions only from committed reports and publication only by the evaluator',()=>{
 const r=packet.records.find(r=>r.starId==='van_tinh'),raw=rawPacket.records.find(r=>r.starId==='van_tinh'),b=buildBundle('supporting','van_tinh',{root}),row=JSON.parse(read('docs/engineering/release-preparation/supporting-van-tinh-1/intake.json')).records[0];
 // The intake binds the registered (pre-revision) record; the current bundle binds the current record.
 for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion']){assert.equal(row[key],raw[key]);assert.equal(b[key],r[key]);}
 assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 const ev=assertReleaseByEvaluator('van_tinh');assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 if(r.contentDigest!==raw.contentDigest)assert.notEqual(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
 assertArtifactByEvaluator();
});
test('real HTTP serves only the committed publication state and ignores draft flags; source files and annual aliases are unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/van_tinh'+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const expected=defaultSupportingStarRelease.entry('van_tinh'),released=expected.publication.state==='released';assert.deepEqual(body,expected);assert.deepEqual(Object.keys(body).sort(),released?['content','contentVersion','displayName','provenance','publication','schema','scope','starId']:['displayName','publication','schema','scope','starId']);const text=JSON.stringify(body);assert.doesNotMatch(text,/reviewer|sourceRevision|contentDigest|UNRESOLVED|supporting-stars-v1\./);for(const r of packet.records)assert.ok(!text.includes(r.contentDigest)&&!text.includes(r.sourceRevision));if(!released)assert.doesNotMatch(text,/chuộng bằng sắc/);}
 for(const target of ['/api/supporting-stars/luu_nien_van_tinh','/'+SUPPORTING_VAN_TINH.path,'/'+SUPPORTING_VAN_TINH.sources['VT1-T1-MEANING'],'/.b3/ai-review/supporting/van_tinh.json'])assert.equal((await fetch(base+target)).status,404);
});
