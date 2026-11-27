import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_PATCH_KEYS,revisionFileNumber,withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_INDIVIDUAL_SUCCESSORS as d,SUPPORTING_SOURCE_CLOSURE_1,SUPPORTING_SOURCE_CLOSURE_2} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle,runPrepare} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-individual-successors/';
const t=readSupportingInputs(root),p=JSON.parse(t.packet),baseline=JSON.parse(read(dir+'baseline.json'));
// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
// The registration baseline was pinned before any genuine review or per-record revision. It is checked on the
// pre-revision canonical packet with a freshly synced, decision-free ledger; the current lifecycle (committed revisions,
// report-backed decisions, evaluator-derived publication) is checked separately.
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=p=>p.records.filter(isPrimary);
function assertOnlySecondaryLast(p){const others=p.records.filter(r=>!isPrimary(r));assert.deepEqual(others.map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(p.records.at(-1).recordId,SECONDARY_ID);}
const lib=LIBRARIES.supportingStarsV1;
const canonicalText=composeSupportingPacket(t.rawPacket,read),canonical=JSON.parse(canonicalText);
const revisionChain=id=>Object.entries(t.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,x])=>JSON.parse(x).revisions).filter(r=>r.starId===id);
const withoutRevisable=r=>{const x=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete x[k];for(const k of SUPPORTING_PATCH_KEYS)delete x.editorial[k];for(const th of x.themes)delete th.labelVi;return withoutClaimsDisclosure(x,Object.values(t.revisions));};
function assertOnlyCommittedRevisions(){
 const {records:a,...effectiveRest}=p,{records:b,...canonicalRest}=canonical;
 assert.deepEqual(effectiveRest,canonicalRest);assert.equal(a.length,b.length);
 a.forEach((r,i)=>{const c=b[i],chain=isPrimary(r)?revisionChain(r.starId):[];assert.equal(r.recordId,c.recordId);assert.equal(r.starId,c.starId);
  if(!chain.length){assert.deepEqual(r,c);return;}
  assert.deepEqual(chain[0].base,{recordId:c.recordId,contentDigest:c.contentDigest,sourceRevision:c.sourceRevision,editorialVersion:c.editorialVersion});
  assert.equal(r.editorialVersion,[c.editorialVersion,...chain.map(x=>x.revisionId)].join('+'));
  assert.ok(chain.every(x=>typeof t.reports[x.motivatedBy.reportPath]==='string'));
  assert.deepEqual(withoutRevisable(r),withoutRevisable(c));
 });
}
const preReviewInputs={...t,packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),reports:{}};
const currentEvaluation=lib.evaluator.evaluate({...t,now:Date.now()});
// Release boundary: effective public content carrying Han is not releasable (RECORD_MALFORMED, integrity false).
const hanBearing=r=>/\p{Script=Han}/u.test(JSON.stringify(r.publicContent));
// Keyed by record (a star's primary record by default); report paths are per star, so they cover all of the star's records.
function assertDecisionsBackedByReports(id,r=p.records.find(x=>x.starId===id&&isPrimary(x))){
 const entries=JSON.parse(t.aiLedger).entries,entry=entries.find(e=>e.recordId===r.recordId);
 assert.deepEqual([entry.recordId,entry.contentDigest,entry.sourceRevision,entry.editorialVersion],[r.recordId,r.contentDigest,r.sourceRevision,r.editorialVersion]);
 for(const x of entry.aiVerification){const text=t.reports[x.reportPath];assert.equal(typeof text,'string');assert.equal(sha256Hex(text),x.reportSha256);
  const report=JSON.parse(text);assert.equal(report.starId,id);assert.equal(report.reviewedDigest,x.reviewedDigest);assert.equal(report.decision,x.decision);assert.equal(x.reportPath,aiReportPath(lib.libraryId,id,x.reviewedDigest));}
 assert.deepEqual(Object.keys(t.reports).filter(q=>q.startsWith(`${lib.reviewsDir}/${id}-`)).sort(),entries.filter(e=>e.starId===id).flatMap(e=>e.aiVerification.map(x=>x.reportPath)).sort());
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const ev=currentEvaluation.records.find(x=>x.recordKey===lib.evaluator.recordKeyOf(r));
 if(ev.eligible)assert.ok(entry.aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===r.contentDigest));
 if(hanBearing(r)){assert.equal(ev.eligible,false);assert.deepEqual(ev.reasons,['RECORD_MALFORMED']);assert.equal(ev.checks.integrity,false);}
 return ev;
}
function assertArtifactFollowsEvaluator(){
 const {artifact:a,evaluation}=deriveSupportingStarRelease(t);assert.deepEqual(a.stars.map(s=>s.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of a.stars){const ev=servedResultOf(evaluation.records,s.starId),r=ev&&p.records.find(x=>lib.evaluator.recordKeyOf(x)===ev.recordKey);
  if(ev){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
 return a;
}
const throughIndividual=structuredClone(canonical);throughIndividual.records=throughIndividual.records.slice(0,45);for(const k of [...Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_2.sources)])delete throughIndividual.sourceFiles[k];
const before=()=>{const b=structuredClone(throughIndividual);b.records=b.records.slice(0,42);for(const k of Object.keys(d.sources))delete b.sourceFiles[k];return b;};
test('three independent source-scoped additions preserve every previous42 complete record and decision',()=>{
 assert.equal(t.revisionProblem,null);assert.deepEqual(primaryOf(p).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(p);assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(canonical);
 // Registration baseline: pre-revision records, sources, decision-free ledger and all-withheld artifact, byte-exact.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,42))),baseline.recordsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,canonical.sourceFiles[k]])))),baseline.sourcesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(preReviewInputs.aiLedger).entries.slice(0,42))),baseline.ledgerEntriesSha256);
 const preArtifact=deriveSupportingStarRelease(preReviewInputs).artifact;assert.equal(sha256Hex(canonicalJson(preArtifact.stars.slice(0,42))),baseline.artifactEntriesSha256);
 assert.ok(preArtifact.stars.every(s=>s.publication==='withheld'&&!Object.hasOwn(s,'publicContent')));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,d)),throughIndividual);
 // Current lifecycle: effective records differ only through committed revisions; every ledger decision is a committed
 // report; publication follows the evaluator (a Han-bearing record is never eligible).
 assertOnlyCommittedRevisions();
 for(const r of p.records)assertDecisionsBackedByReports(r.starId,r);
 assertArtifactFollowsEvaluator();
});
const preReviewEvaluation=lib.evaluator.evaluate({...preReviewInputs,now:Date.now()});
// OD-REV-CLAIMS-01: citations cited only by a dispute a committed claimsPatch added are dropped from the canonical rebuild.
function intakeBundle(id,b){
 const r=canonical.records.find(x=>x.recordId===`supporting-stars-v1.${id}`),e=preReviewEvaluation.records.find(x=>x.recordKey===lib.evaluator.recordKeyOf(r));
 // Historical placeholder from fd8d01185655b5b625f668c9ef069cb75a513089:scripts/release/prepare-ai-review.mjs; it grants no review or authorization.
 assert.equal(b.reportTemplate.profileId, '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>');
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],citations:b.citations.map(c=>({...c,citedAt:c.citedAt.filter(at=>{const m=/^\$\.disputes\[(\d+)\]/.exec(at);return !m||Number(m[1])<(r.disputedReadings??[]).length;})})),reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:'<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>'}};
}
test('intact digest-bound inspection is distinct from a complete editorial bundle or approval',()=>{
 for(const row of JSON.parse(read(dir+'intake.json')).records){
  const r=p.records.find(r=>r.starId===row.starId&&isPrimary(r)),c=canonical.records.find(x=>x.recordId===r.recordId);
  // Intake pins the registered (pre-revision) identity; later wording changes only through committed revisions.
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],c[k]);
  const e=JSON.parse(t.aiLedger).entries.find(e=>e.recordId===r.recordId);
  if(hanBearing(r)){
   // Not releasable: no review bundle is built, no prepare can succeed, never eligible and never served.
   assert.throws(()=>buildBundle('supporting',row.starId,{root}),/RECORD_MALFORMED/);
   assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/RECORD_MALFORMED/);
   const ev=currentEvaluation.records.find(x=>x.recordKey===row.starId);assert.equal(ev.eligible,false);assert.deepEqual(ev.reasons,['RECORD_MALFORMED']);
   // This record is never served; the star's artifact item is withheld or served from another (declared secondary) record.
   const item=deriveSupportingStarRelease(t).artifact.stars.find(s=>s.starId===row.starId),other=servedResultOf(currentEvaluation.records,row.starId);
   if(other){assert.notEqual(other.recordKey,row.starId);assert.equal(item.contentDigest,other.contentDigest);assert.notEqual(item.contentDigest,r.contentDigest);}
   else assert.deepEqual(item,{starId:row.starId,publication:'withheld'});
   assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
   continue;
  }
  const b=buildBundle('supporting',row.starId,{root});
  // Intake snapshot: the current bundle rebuilt with the canonical record and decision-free evaluation is byte-exact.
  const h=intakeBundle(row.starId,b);
  assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(h)));assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  assert.deepEqual(h.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  // Current bundle: the effective record; committed review input stays blocked without the private full-context completion.
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(b[k],r[k]);
  assert.equal(b.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');assert.throws(()=>runPrepare(['--library','supporting','--star',row.starId],{root}),/Full original source context/);
  // Inspection is not approval: every decision is a committed genuine report; eligibility needs an approval of this exact digest.
  const ev=assertDecisionsBackedByReports(row.starId,r);assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});
  assert.ok(!e.aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===c.contentDigest),row.starId+': registered digest was never approved');
  assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('conditional tails, adverse meanings, natal identity and unresolved variants stay explicit',()=>{
 const [tuong,dau,pha]=d.ids.map(id=>p.records.find(r=>r.starId===id));
 for(const term of ['Tuần, Triệt','truất giáng','bãi cách','dao súng','sát hại','đàn bà','Mệnh'])assert.ok(tuong.editorial.unfavourableVi.toLowerCase().includes(term.toLowerCase()),term);
 assert.equal(tuong.conditions[0].binding,'UNRESOLVED_SOURCE_NAME_SEGMENTATION');assert.equal(tuong.conditions[1].connective,'UNRESOLVED_SOURCE_PUNCTUATION');assert.equal(tuong.conditions[2].sex,'FEMALE');assert.ok(tuong.disputedReadings.every(x=>!x.affects.length));assert.match(tuong.editorial.disputesVi,/chưa kiểm ảnh/u);
 assert.match(dau.editorial.unfavourableVi,/sinh nở/u);assert.equal(dau.conditions[1].palaceToken,'Quan Lộc');assert.match(dau.editorial.favourableVi,/Tử, Phủ/u);
 assert.equal(pha.themes[1].conditional,true);assert.equal(pha.conditions[0].sourceSubject,'Lưu Hà');assert.equal(pha.conditions[0].palaceToken,'Mệnh');assert.equal(pha.conditions[0].scope,'PAIR_ONLY');assert.equal(pha.conditions[0].schoolBinding,'LUU_HA_PROFILE_UNRESOLVED_NOT_EXECUTABLE');
 for(const r of [tuong,dau,pha])assert.ok(r.conditions.every(c=>c.kind==='SOURCE_PROSE_ONLY'));
});
test('missing/forged source, altered condition and duplicate identity never enter canonical composition',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 const bad=read(d.path).replace('PAIR_ONLY','UNCONDITIONAL');assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('actual HTTP exposes only the committed artifact, never source tails, private packets or annual substitutions',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
 for(const id of d.ids)for(const q of ['', '?approved=1&includeDraft=true']){const response=await fetch(base+'/api/supporting-stars/'+id+q),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);
  if(id==='tuong_quan'){
   // OD-SUP-TQ-01: Tướng Quân is served from its released Toàn Thư secondary record; the Han-bearing Tân Biên primary
   // record registered here stays withheld and none of its content or source tail is exposed.
   const item=served.stars.find(s=>s.starId===id),secondary=p.records.find(r=>r.recordId===SECONDARY_ID),primary=p.records.find(r=>r.recordId==='supporting-stars-v1.tuong_quan');
   assert.equal(item.publication,'released');assert.equal(item.contentDigest,secondary.contentDigest);assert.notEqual(item.contentDigest,primary.contentDigest);
   assert.equal(body.publication.state,'released');assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});
   assert.doesNotMatch(JSON.stringify(body),/\p{Script=Han}/u);assert.doesNotMatch(JSON.stringify(body),new RegExp(primary.contentDigest));
  }else{
   // Đẩu Quân and Phá Toái: the body is exactly the committed artifact item (released only through an approval of the
   // current effective digest); query toggles change nothing and no private field, source tail or Han text is exposed.
   const item=served.stars.find(s=>s.starId===id),r=p.records.find(x=>x.starId===id&&isPrimary(x));assert.equal(body.publication.state,item.publication);
   if(item.publication==='released'){
    assert.equal(item.contentDigest,r.contentDigest);assert.ok(JSON.parse(t.aiLedger).entries.find(e=>e.recordId===r.recordId).aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===r.contentDigest));
    assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);
    assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});assert.deepEqual(body.provenance,item.provenance);
   }else assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
   assert.doesNotMatch(JSON.stringify(body),/\p{Script=Han}|contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|docs\/knowledge|\.b3\//u);
  }
 }
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const id of ['annual_dau_quan','luu_nien_tuong_quan','thien_tuong_quan'])assert.equal((await fetch(base+'/api/supporting-stars/'+id)).status,404);
});
