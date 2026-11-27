import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
// Registration identity is checked on the pre-revision canonical packet; later editorial revisions and genuine AI
// decisions are checked as committed lifecycle data, never by hard-coded release counts or post-review digests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,SUPPORTING_PATHS,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_COHORT_D,SUPPORTING_ADDITION_FILES,SUPPORTING_TANBIEN_PAIRS_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedCohortD} from '../src/knowledge/stars/supportingCohortDAddition.js';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_PATCH_KEYS, revisionFileNumber,withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),ids=['thieu_duong','tue_pha','dieu_khach'];
const source=JSON.parse(read(SUPPORTING_COHORT_D.path));

// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=p=>p.records.filter(isPrimary);
function assertOnlySecondaryLast(p){const others=p.records.filter(r=>!isPrimary(r));assert.deepEqual(others.map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(p.records.at(-1).recordId,SECONDARY_ID);}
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
const preReviewEvaluation=lib.evaluator.evaluate({packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),aiReviewers:inputs.aiReviewers,reviewers:inputs.reviewers,reports:{},now:Date.now()});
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

const before=()=>{const p=structuredClone(canonical);p.records=p.records.slice(0,20);for(const id of Object.keys(SUPPORTING_COHORT_D.sources))delete p.sourceFiles[id];return p;};
test('three canonical D records preserve every previous full record, source semantics and current content',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(canonical);
 // Engineering checkpoint from unchanged 18-record baseline at main2118c710 (pre-revision canonical records); not an astrological golden.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,18))),'98576f6e8574a68f3678e4bc1d60ccbdf3833fdeaf233d8a66313d0d4abc2fd4');
 for(const id of ids){const r=canonical.records.find(r=>r.starId===id),p=source.records.find(r=>r.starId===id);assert.equal(r.recordId,'supporting-stars-v1.'+id);assert.deepEqual(r.editorial,p.editorial);assert.deepEqual(r.conditions,p.conditions);assert.deepEqual(r.themes,p.themes);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);assert.equal(r.conditions[0].kind.startsWith('SOURCE_PROSE_ONLY'),true);
  // The effective record keeps the source conditions and theme polarity; only reviewed wording may differ.
  const e=packet.records.find(r=>r.starId===id);assert.deepEqual(e.conditions,p.conditions);assert.deepEqual(e.themes.map(t=>[t.key,t.polarity,t.conditional]),p.themes.map(t=>[t.key,t.polarity,t.conditional]));}
 assert.deepEqual(JSON.parse(appendPreparedCohortD(before(),read)).records,canonical.records.slice(0,23));
 assertOnlyCommittedRevisions();
 // Outside cohort D: absent from its composed output; registered only later by the Tân Biên pairs cohort.
 for(const id of ['tu_phu','truc_phu','long_duc','phuc_duc']){assert.ok(!canonical.records.slice(0,23).some(r=>r.starId===id));assert.ok(SUPPORTING_TANBIEN_PAIRS_1.ids.includes(id));}
});
test('changed/forged/missing cohort is refused before source reads, with no dynamic research loading',()=>{
 for(const mutation of [()=>null,s=>s+' ',s=>s.replace('thieu_duong','thai_duong'),s=>s.replace('unfavourable','favourable'),s=>s.replace('NOT_REGISTERED','RELEASED')]){
  const seen=[];assert.throws(()=>appendPreparedCohortD(before(),p=>{seen.push(p);return p===SUPPORTING_COHORT_D.path?mutation(read(p)):read(p);}),/REGISTRATION_PIN/);assert.deepEqual(seen,[SUPPORTING_COHORT_D.path]);
 }
 assert.throws(()=>appendPreparedCohortD(packet,read),/IDENTITY|SOURCE_COLLISION/);
});
test('all exact source captures/placement pins are mandatory and immutable',()=>{
 for(const p of Object.values(SUPPORTING_COHORT_D.sources))for(const bad of [null,read(p)+'changed'])assert.throws(()=>appendPreparedCohortD(before(),f=>f===p?bad:read(f)),/SOURCE_PIN/);
 assert.deepEqual(source.sources.D_THIEU_DUONG.webParserLineMap,[1447]);assert.equal(source.sources.D_THIEU_DUONG.captureScope,'FIRST_COMPLETE_SENTENCE_ONLY_OF_PARSER_LINE');
 assert.ok(Object.values(source.sources).every(s=>s.pdfBytesIndependentlyRehashedThisSession===false&&s.imageVerification==='NOT_PERFORMED_THIS_SESSION'&&s.sourceAuthentication==='UNRESOLVED'&&s.rights==='UNRESOLVED'));
});
test('intake review bundles match the exact pre-review content; current decisions are only committed genuine reports',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-d-canonical/intake.json'));
 for(const id of ids){
  // Intake snapshot: the exact pre-review bundle and its no-decision evaluation.
  const h=intakeBundle(id),row=intake.records.find(r=>r.starId===id);
  assert.equal(row.contentDigest,h.contentDigest);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(h)));
  assert.deepEqual(h.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.deepEqual(row.currentEvaluation,h.currentEvaluation);
  // Current bundle: the effective record, intact citations, the evaluator's verdict backed only by committed reports.
  const b=buildBundle('supporting',id,{root}),r=packet.records.find(r=>r.starId===id);
  assert.equal(b.contentDigest,r.contentDigest);assert.ok(b.citations.length);assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  const ev=assertDecisionsBackedByReports(id);assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.currentEvaluation.checks.integrity,true);
 }
 assertArtifactFollowsEvaluator();
});
test('canonical source loader rejects a new capture reached through a symlink',{skip:process.platform==='win32'},t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-d-'));t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 for(const p of [SUPPORTING_PATHS.packet,...SUPPORTING_ADDITION_FILES]){fs.mkdirSync(path.dirname(path.join(tmp,p)),{recursive:true});fs.writeFileSync(path.join(tmp,p),read(p));}
 const capture=SUPPORTING_COHORT_D.sources.D_THIEU_DUONG;fs.unlinkSync(path.join(tmp,capture));fs.symlinkSync(path.join(root,capture),path.join(tmp,capture));
 const result=readSupportingInputs(tmp);assert.equal(result.packet,'{}');assert.match(result.revisionProblem,/SOURCE_PIN/);
});
test('real canonical API serves exactly the release artifact; query/alias/private-source requests do not disclose drafts',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of ids){const plain=await assertServed(base,id,'',/ngang ngược|Nhật sáng|khinh người/);assert.deepEqual(await assertServed(base,id,'?approved=1&includeDraft=true',/ngang ngược|Nhật sáng|khinh người/),plain);}
 for(const target of ['/api/supporting-stars/quan_phu','/.b3/ai-review/supporting/thieu_duong.json','/'+SUPPORTING_COHORT_D.sources.D_THIEU_DUONG])assert.equal((await fetch(base+target)).status,404);
});
