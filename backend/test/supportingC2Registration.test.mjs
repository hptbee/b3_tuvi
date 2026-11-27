import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
// Actual frozen-source registration and HTTP boundaries; no registered review is simulated in canonical files.
// Registration identity is checked on the pre-revision canonical packet; later editorial revisions and genuine AI
// decisions are checked as committed lifecycle data, never by hard-coded release counts or post-review digests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_C2_PATH, SUPPORTING_ADDITION_FILES} from '../src/knowledge/stars/supportingRegistrations.js';
import {readSupportingInputs, deriveSupportingStarRelease, LIBRARIES, syncAiLedger, servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_PATCH_KEYS, revisionFileNumber,withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath,createAiReleaseEvaluator,supportingServedTexts} from '../src/knowledge/stars/aiReleasePolicy.js';
import {createReleaseEvaluator} from '../src/knowledge/stars/starReleaseGates.js';
import {SUPPORTING_STAR_PROFILE,supportingPublicContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const basePath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const inputs=readSupportingInputs(root), packet=JSON.parse(inputs.packet);
const addition=JSON.parse(read(SUPPORTING_C2_PATH));
const ids=['thien_thuong','thien_su'];
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=p=>p.records.filter(isPrimary);
function assertOnlySecondaryLast(p){const others=p.records.filter(r=>!isPrimary(r));assert.deepEqual(others.map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(p.records.at(-1).recordId,SECONDARY_ID);}

// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
const lib=LIBRARIES.supportingStarsV1;
// The canonical packet before any per-record editorial revision (registrations composed, nothing patched).
const canonicalText=composeSupportingPacket(inputs.rawPacket,read), canonical=JSON.parse(canonicalText);
const revisionChain=id=>Object.entries(inputs.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,t])=>JSON.parse(t).revisions).filter(r=>r.starId===id);
const withoutRevisable=r=>{const x=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete x[k];for(const k of SUPPORTING_PATCH_KEYS)delete x.editorial[k];for(const t of x.themes)delete t.labelVi;return withoutClaimsDisclosure(x,Object.values(inputs.revisions));};
// Effective records differ from the canonical ones only through a committed revision chain of reviewed wording.
function assertOnlyCommittedRevisions(){
 const {records:a,...effectiveRest}=packet,{records:b,...canonicalRest}=canonical;
 assert.deepEqual(effectiveRest,canonicalRest);assert.equal(a.length,b.length);
 a.forEach((r,i)=>{const c=b[i],chain=isPrimary(r)?revisionChain(r.starId):[];assert.equal(r.recordId,c.recordId);assert.equal(r.starId,c.starId);
  if(!chain.length){assert.deepEqual(r,c);return;}
  assert.deepEqual(chain[0].base,{recordId:c.recordId,contentDigest:c.contentDigest,sourceRevision:c.sourceRevision,editorialVersion:c.editorialVersion});
  assert.equal(r.editorialVersion,[c.editorialVersion,...chain.map(x=>x.revisionId)].join('+'));
  assert.ok(chain.every(x=>typeof inputs.reports[x.motivatedBy.reportPath]==='string'));
  assert.deepEqual(withoutRevisable(r),withoutRevisable(c));
 });
}
// The evaluation before any review: canonical records, a freshly synced ledger with no decision, no report.
// Intake bundles were frozen before the release-boundary Han gate (supportingReleaseContentProblems) existed. They are
// reproduced byte-exactly by the same AI evaluator over the unchanged pre-gate shape check; the current gate is asserted
// separately (assertHanGateOnBase): any Han-bearing base record is non-releasable, and the effective record is Han-free.
const preGateEvaluator=createAiReleaseEvaluator({base:createReleaseEvaluator({...SUPPORTING_STAR_PROFILE,publicContentProblems:supportingPublicContentProblems}),servedTexts:supportingServedTexts});
const preReviewInputs={packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),aiReviewers:inputs.aiReviewers,reviewers:inputs.reviewers,reports:{},now:Date.now()};
const preReviewEvaluation=preGateEvaluator.evaluate(preReviewInputs),baseUnderCurrentGate=lib.evaluator.evaluate(preReviewInputs);
const HAN=/[㐀-鿿]/u;
function assertHanGateOnBase(id){
 const r=canonical.records.find(x=>x.starId===id),now=baseUnderCurrentGate.records.find(x=>x.starId===id),pre=preReviewEvaluation.records.find(x=>x.starId===id);
 assert.equal(now.eligible,false);
 if(HAN.test(JSON.stringify(r.publicContent)))assert.deepEqual([now.reasons,now.checks.integrity],[['RECORD_MALFORMED'],false]);
 else assert.deepEqual(now,pre);
 assert.doesNotMatch(JSON.stringify(packet.records.find(x=>x.starId===id).publicContent),HAN);
}
// The review bundle as it stood at intake: the current bundle with the canonical record and the pre-review evaluation.
function intakeBundle(id){
 const b=buildBundle('supporting',id,{root}),r=canonical.records.find(x=>x.starId===id),e=preReviewEvaluation.records.find(x=>x.starId===id);
 // Historical placeholder from fd8d01185655b5b625f668c9ef069cb75a513089:scripts/release/prepare-ai-review.mjs; it grants no review or authorization.
 assert.equal(b.reportTemplate.profileId, '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>');
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:'<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>'}};
}
const currentEvaluation=lib.evaluator.evaluate({...inputs,now:Date.now()});
// Every ledger decision is backed by exactly one committed report whose sha256, star, digest and decision match;
// eligibility requires an approval of the exact current digest. Source authentication and rights stay unresolved.
// Keyed by record (a star's primary record by default); report paths are per star, so they cover all of the star's records.
function assertDecisionsBackedByReports(id,r=packet.records.find(x=>x.starId===id&&isPrimary(x))){
 const entries=JSON.parse(inputs.aiLedger).entries,entry=entries.find(e=>e.recordId===r.recordId);
 for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string');assert.equal(sha256Hex(text),d.reportSha256);
  const report=JSON.parse(text);assert.equal(report.starId,id);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);assert.equal(d.reportPath,aiReportPath(lib.libraryId,id,d.reviewedDigest));}
 assert.deepEqual(Object.keys(inputs.reports).filter(p=>p.startsWith(`${lib.reviewsDir}/${id}-`)).sort(),entries.filter(e=>e.starId===id).flatMap(e=>e.aiVerification.map(d=>d.reportPath)).sort());
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const ev=currentEvaluation.records.find(x=>x.recordKey===lib.evaluator.recordKeyOf(r));
 if(ev.eligible)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest));
 return ev;
}
// Released iff the evaluator finds the record eligible; withheld items carry metadata only.
function assertArtifactFollowsEvaluator(){
 const {artifact:a,evaluation}=deriveSupportingStarRelease(inputs);assert.deepEqual(a.stars.map(s=>s.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of a.stars){const ev=servedResultOf(evaluation.records,s.starId),r=ev&&packet.records.find(x=>lib.evaluator.recordKeyOf(x)===ev.recordKey);
  if(ev){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
}
const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
const PRIVATE=/contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|docs\/knowledge|\.b3\//;
// One HTTP response: exactly the served artifact item (released public content + public provenance, or metadata only).
async function assertServed(url,id,query,withheldPattern){
 const response=await fetch(url+'/api/supporting-stars/'+id+query),body=await response.json();
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);
 const item=served.stars.find(s=>s.starId===id);
 if(item.publication==='released'){
  const r=packet.records.find(x=>x.starId===id),entry=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===id);
  assert.equal(item.contentDigest,r.contentDigest);assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===item.contentDigest));
  assert.equal(body.publication.state,'released');
  assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);
  assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});assert.deepEqual(body.provenance,item.provenance);
 }else{
  assert.equal(body.publication.state,'withheld');
  assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
  assert.doesNotMatch(JSON.stringify(body),withheldPattern);
 }
 assert.doesNotMatch(JSON.stringify(body),PRIVATE);
 return body;
}

test('C2 registration preserves exact source-ready identities, source revisions and digests',()=>{
 assert.equal(inputs.revisionProblem,null);
 assert.deepEqual(canonical.records.slice(0,12),JSON.parse(read(basePath)).records);
 assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 assertOnlySecondaryLast(canonical);assertOnlySecondaryLast(packet);
 assert.deepEqual(canonical.records.slice(13,15),addition.records);
 assert.equal(new Set(packet.records.map(r=>r.starId)).size,CANONICAL_SUPPORTING_STAR_IDS.length);
 // Pre-revision registration pin; any later wording change must go through a committed revision.
 assert.equal(canonical.records.find(r=>r.starId==='quoc_an').contentDigest,'43091cda885dbc5425308c0eacb08ae616363881585b7d80aa7bddeec59327e8');
 assertOnlyCommittedRevisions();
});

test('missing, altered or cross-record registration is refused before reading its source',()=>{
 for(const mutation of [()=>null,s=>s+' ',s=>s.replace('thien_su','thien_thuong'),s=>s.replace('WITHHELD','RELEASED')+'\n']){
  const reads=[];
  assert.throws(()=>composeSupportingPacket(read(basePath),p=>{reads.push(p);return p===SUPPORTING_C2_PATH?mutation(read(p)):read(p);}),/C2_REGISTRATION_PIN/);
  assert.equal(reads.at(-1),SUPPORTING_C2_PATH);
 }
 const changed=JSON.parse(read(basePath));changed.records[0].nameVi='wrong base';
 assert.throws(()=>composeSupportingPacket(JSON.stringify(changed),read),/C2_COHORT/);
});

test('all C2 sources are mandatory and pinned; natal position cannot authorize a general meaning',()=>{
 for(const p of Object.values(addition.sourceFiles).map(source=>source.path)){
  assert.throws(()=>composeSupportingPacket(read(basePath),f=>f===p?null:read(f)),/SOURCE_MISSING/);
  assert.throws(()=>composeSupportingPacket(read(basePath),f=>f===p?read(f)+'changed':read(f)),/SOURCE_PIN/);
 }
 const [thuong,su]=packet.records.slice(13,15);
 assert.equal(thuong.sourceDefinition.clause,'天傷乃上天虛耗之神');
 assert.equal(su.sourceDefinition.clause,'天使乃上天傳使之神');
 assert.equal(thuong.themes.find(t=>t.key==='adverse_allusion').conditional,true);
 assert.deepEqual(su.conditions,[]);assert.deepEqual(su.themes.map(t=>t.polarity),['neutral']);
});

test('intake bundles disclose the real base regression blocker; current decisions are only committed genuine reports',()=>{
 for(const starId of ids){
  // Intake snapshot: the exact pre-review bundle, including the real Thương regression blocker at its base.
  const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-thuong-su-1/intake.json')).records.find(x=>x.starId===starId);
  const h=intakeBundle(starId);
  assert.equal(intake.contentDigest,h.contentDigest);assert.equal(intake.sourceRevision,h.sourceRevision);
  assert.equal(intake.canonicalBundleSha256,sha256Hex(canonicalJson(h)));
  assert.deepEqual(intake.currentEvaluation,h.currentEvaluation);
  assert.deepEqual(h.currentEvaluation.reasons,starId==='thien_thuong'?['REGRESSION_PREDICTION','AI_NO_DECISION']:['AI_NO_DECISION']);
  assert.equal(h.currentEvaluation.checks.regression,starId!=='thien_thuong');
  assertHanGateOnBase(starId);
  // Current bundle: the effective record, the evaluator's own verdict, intact citations.
  const b=buildBundle('supporting',starId,{root}),r=packet.records.find(r=>r.starId===starId);
  assert.equal(b.contentDigest,r.contentDigest);assert.equal(b.sourceRevision,r.sourceRevision);
  assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  const ev=assertDecisionsBackedByReports(starId);
  assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});
  assert.equal(b.currentEvaluation.checks.integrity,true);
 }
 assertArtifactFollowsEvaluator();
});

test('real HTTP serves exactly the release artifact, never draft meaning, source or approval internals',async t=>{
 const server=createApp().listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids){
  const plain=await assertServed(url,id,'',/虛耗|傳使|Trọng Ni|Đặng Thông/);
  // Query toggles cannot release, unhide or change anything.
  assert.deepEqual(await assertServed(url,id,'?approved=true&includeDraft=1',/虛耗|傳使|Trọng Ni|Đặng Thông/),plain);
 }
 // An identity outside every star catalog stays absent from the public API (every catalog supporting identity is now registered).
 for(const id of ['khong_co_sao'])assert.equal((await fetch(url+'/api/supporting-stars/'+id)).status,404);
});
