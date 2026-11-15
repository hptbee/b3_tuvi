import {withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_Y_KIEP,SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {calculateTuVi} from '../src/engine/tuviRules.mjs';
import {findStarOnChart} from '../src/engine/starNames.js';
import {createApp} from '../src/app.js';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SECTION_FIELDS} from '../src/knowledge/stars/supportingStarContent.js';
import {defaultSupportingStarRelease} from '../src/knowledge/stars/supportingStarRelease.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ids=['thien_y','kiep_sat'];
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
const before=()=>{const p=structuredClone(rawPacket);p.records=p.records.slice(0,34);for(const id of Object.keys(SUPPORTING_Y_KIEP.sources))delete p.sourceFiles[id];return p;};
test('two complete individual entries append after unchanged34 records; no Han/alias or medical claim is invented',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(rawPacket).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(rawPacket);
 assert.equal(sha256Hex(canonicalJson(rawPacket.records.slice(0,34))),'137cf629d94874232cb56a0187bd7711376b3a743e5e9bdb590604f962ca8243');
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,SUPPORTING_Y_KIEP)).records,rawPacket.records.slice(0,36));
 packet.records.forEach((r,i)=>assertOnlyRevised(r,rawPacket.records[i]));
 for(const id of ids){const r=packet.records.find(r=>r.starId===id);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.conditions,[]);}
 const k=packet.records.find(r=>r.starId==='kiep_sat');assert.ok(k.themes.every(t=>t.polarity==='unfavourable'));// The registered wording and any committed revision keep the full adverse reading (OD-INTERP-02).
 assert.match(rawPacket.records.find(r=>r.starId==='kiep_sat').editorial.unfavourableVi,/sát phạt giết chóc.*đâm chém, mổ cắt, châm chích/);assert.match(k.editorial.unfavourableVi,/sát phạt,? giết chóc.*đâm chém, mổ cắt, châm chích/);assert.match(rawPacket.records.find(r=>r.starId==='kiep_sat').editorial.conditionsVi,/Mệnh hoặc Tật Ách.*so sánh có điều kiện, không phải bí danh/);
 // Revised wording still limits the Địa Kiếp comparison to Mệnh/Tật Ách and still denies an alias.
 assert.match(k.editorial.conditionsVi,/Mệnh hoặc (cung )?Tật Ách.*so sánh.*điều kiện.*(không phải bí danh|không có nghĩa Kiếp Sát là Địa Kiếp)/);
 assert.equal(packet.records.find(r=>r.starId==='thien_y').placement.leapMonthConvention,'UNRESOLVED_SOURCE_SILENT');
 for(const p of [SUPPORTING_Y_KIEP.path,...Object.values(SUPPORTING_Y_KIEP.sources)])assert.ok(SUPPORTING_ADDITION_FILES.includes(p));
});
test('missing/changed cohort or source bytes and duplicate identities fail closed',()=>{
 for(const bad of [null,read(SUPPORTING_Y_KIEP.path)+' ',read(SUPPORTING_Y_KIEP.path).replace('kiep_sat','dia_kiep')])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===SUPPORTING_Y_KIEP.path?bad:read(p),SUPPORTING_Y_KIEP),/REGISTRATION_PIN/);
 for(const source of Object.values(SUPPORTING_Y_KIEP.sources))for(const bad of [null,read(source)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===source?bad:read(p),SUPPORTING_Y_KIEP),/SOURCE_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,SUPPORTING_Y_KIEP),/SOURCE_COLLISION|IDENTITY/);
});
test('Kiếp Sát engine positions match four literal independent natal triads over all twelve birth branches',()=>{
 // Tân Biên source, Tý0. Never use a production constant or calculated position as an oracle.
 const groups=[[[5,9,1],2],[[2,6,10],11],[[11,3,7],8],[[8,0,4],5]];
 for(const [branches,expected]of groups)for(const branch of branches)for(const gender of[1,-1]){
  const c=calculateTuVi(branch%2,branch+1,15,1,1,gender,false);
  assert.deepEqual(findStarOnChart(c.boxes,'Kiếp Sát').map(s=>s.index),[expected+1],`${branch}:${gender}`);
 }
 // Thiên Y's all-month/end-hour and silent-leap limitations reuse supportingPlacementAxes + F01 checks.
});
test('exact current review bundles verify source spans; decisions only from committed reports and release only by the evaluator',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-y-kiep-1/intake.json'));
 for(const id of ids){const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id),raw=rawPacket.records.find(r=>r.starId===id),row=intake.records.find(r=>r.starId===id);
  // The intake binds the registered (pre-revision) record; the current bundle binds the current record.
  for(const key of['recordId','contentDigest','sourceRevision','editorialVersion']){assert.equal(row[key],raw[key]);assert.equal(b[key],r[key]);}
  if(r.contentDigest!==raw.contentDigest)assert.notEqual(row.canonicalBundleSha256,sha256Hex(canonicalJson(b)));
  assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  const ev=assertReleaseByEvaluator(id);assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 }
 assertArtifactByEvaluator();
});
test('real HTTP discloses only the committed publication state; source/private files and invented aliases remain unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids)for(const query of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');const expected=defaultSupportingStarRelease.entry(id),released=expected.publication.state==='released';assert.deepEqual(body,expected);assert.deepEqual(Object.keys(body).sort(),released?['content','contentVersion','displayName','provenance','publication','schema','scope','starId']:['displayName','publication','schema','scope','starId']);const text=JSON.stringify(body);assert.doesNotMatch(text,/reviewer|sourceRevision|contentDigest|UNRESOLVED|supporting-stars-v1\./);for(const r of packet.records)assert.ok(!text.includes(r.contentDigest)&&!text.includes(r.sourceRevision));if(!released)assert.doesNotMatch(text,/sát phạt|cứu giải/);}
 for(const target of['/api/supporting-stars/dia_kiep_thu_hai','/'+SUPPORTING_Y_KIEP.path,'/'+SUPPORTING_Y_KIEP.sources['YK1-T1-KIEP'],'/.b3/ai-review/supporting/thien_y.json'])assert.equal((await fetch(base+target)).status,404);
});
