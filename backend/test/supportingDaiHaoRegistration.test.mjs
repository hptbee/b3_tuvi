import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
// Registration identity is checked on the pre-revision canonical packet; later editorial revisions and genuine AI
// decisions are checked as committed lifecycle data, never by hard-coded release counts or post-review digests.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {SUPPORTING_DAI_HAO_PATH,SUPPORTING_DAI_HAO_SOURCES,SUPPORTING_TANBIEN_PAIRS_1} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedDaiHao} from '../src/knowledge/stars/supportingDaiHaoAddition.js';
import {buildSupportingPublicContent,contentDigestOf} from '../src/knowledge/stars/supportingStarContent.js';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_PATCH_KEYS, revisionFileNumber,withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath,supportingServedTexts,createAiReleaseEvaluator} from '../src/knowledge/stars/aiReleasePolicy.js';
import {createReleaseEvaluator} from '../src/knowledge/stars/starReleaseGates.js';
import {SUPPORTING_STAR_PROFILE,supportingPublicContentProblems} from '../src/knowledge/stars/supportingStarContent.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {currentThuongCorrection,prepareThuongCorrection,THUONG_BASE_DIGEST,THUONG_SENTENCE,THUONG_REPLACEMENT} from '../../scripts/release/prepare-supporting-thuong-correction.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),record=packet.records.find(r=>r.starId==='dai_hao');
const original=JSON.parse(read(SUPPORTING_DAI_HAO_PATH)).records.find(r=>r.starId==='dai_hao');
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

const before=()=>{const p=structuredClone(canonical);p.records=p.records.slice(0,p.records.findIndex(r=>r.starId==='dai_hao'));for(const key of Object.keys(SUPPORTING_DAI_HAO_SOURCES))delete p.sourceFiles[key];for(const key of ['D_TUE_PHA','D_DIEU_KHACH','D_NATAL_RING','D_THIEU_DUONG','C_DUONG','C_HOA','C_PLACE_DUONG','C_PLACE_HOA'])delete p.sourceFiles[key];return p;};

const canonicalRecord=canonical.records.find(r=>r.starId==='dai_hao');

test('only the source-ready individual natal Đại Hao record is registered, preserving original adverse prose',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(canonical);
 // Registered (pre-revision) record: exactly the original source-ready prose.
 assert.equal(canonicalRecord.recordId,'supporting-stars-v1.dai_hao');assert.equal(canonicalRecord.nameHan,'大耗');assert.deepEqual(canonicalRecord.aliases,[]);
 assert.deepEqual(canonicalRecord.editorial,original.editorial);assert.deepEqual(canonicalRecord.themes,original.themes);assert.deepEqual(canonicalRecord.conditions,[]);
 assert.equal(canonicalRecord.contentDigest,contentDigestOf(buildSupportingPublicContent(original)));
 // Effective record: same identity, source clause, placement and adverse polarity; reviewed wording only via revisions.
 assert.equal(record.recordId,'supporting-stars-v1.dai_hao');assert.equal(record.nameHan,'大耗');assert.deepEqual(record.aliases,[]);assert.deepEqual(record.conditions,[]);
 assert.equal(record.sourceDefinition.clause,'大耗退祖');assert.equal(record.placement.origin,'NATAL');assert.equal(record.placement.ordinal,9);
 assert.equal(record.themes[0].polarity,'unfavourable');
 assert.equal(record.contentDigest,contentDigestOf(buildSupportingPublicContent(record)));
 assertOnlyCommittedRevisions();
 assert.deepEqual(JSON.parse(appendPreparedDaiHao(before(),read)).records,canonical.records.slice(0,18));
 // Outside this registration: absent from its composed output; registered only later by the Tân Biên pairs cohort.
 for(const id of ['tieu_hao','tang_mon','bach_ho','co_than','qua_tu','thien_khoc','thien_hu']){assert.ok(!canonical.records.slice(0,18).some(r=>r.starId===id));assert.ok(SUPPORTING_TANBIEN_PAIRS_1.ids.includes(id));}
});

test('missing, tampered, substituted or promoted registration is rejected before source reads',()=>{
 for(const change of [()=>null,s=>s+' ',s=>s.replace('dai_hao','tieu_hao'),s=>s.replace('unfavourable','favourable'),s=>s.replace('NATAL','ANNUAL')]){
  const seen=[];assert.throws(()=>appendPreparedDaiHao(before(),p=>{seen.push(p);return p===SUPPORTING_DAI_HAO_PATH?change(read(p)):read(p);}),/REGISTRATION_PIN/);
  assert.deepEqual(seen,[SUPPORTING_DAI_HAO_PATH]);
 }
 assert.throws(()=>appendPreparedDaiHao(packet,read),/IDENTITY/);
 const collision=before();collision.sourceFiles['Q-HAO']={};assert.throws(()=>appendPreparedDaiHao(collision,read),/SOURCE_COLLISION/);
});

test('source file and exact spans are pinned; the canonical root loader rejects missing inputs',()=>{
 for(const path of Object.values(SUPPORTING_DAI_HAO_SOURCES))for(const bad of [null,read(path)+'changed'])assert.throws(()=>appendPreparedDaiHao(before(),p=>p===path?bad:read(p)),/SOURCE_PIN/);
});

test('intake bundles match the exact pre-review content; only committed genuine decisions can release content',()=>{
 const intake=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-b-2/intake.json'));
 for(const id of ['dai_hao','thien_su','thien_thuong']){
  // Intake snapshot: the exact pre-review bundle and its no-decision evaluation.
  const h=intakeBundle(id),row=intake.records.find(r=>r.starId===id);
  assert.equal(row.contentDigest,h.contentDigest);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(h)));assert.deepEqual(row.currentEvaluation,h.currentEvaluation);
  assertHanGateOnBase(id);
  // Current bundle: intact citations and the evaluator's verdict, backed only by committed reports.
  const b=buildBundle('supporting',id,{root});assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  const ev=assertDecisionsBackedByReports(id);assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.contentDigest,packet.records.find(r=>r.starId===id).contentDigest);
 }
 assert.deepEqual(intakeBundle('dai_hao').currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
 assertArtifactFollowsEvaluator();
});

test('Thương proposal fixes only the false-positive disclaimer of its exact base; any revision goes through the lifecycle',()=>{
 // The committed proposal is reproduced exactly from the pre-revision canonical base it pins.
 const base=canonical.records.find(r=>r.starId==='thien_thuong'),snapshot=canonicalJson(base),proposal=prepareThuongCorrection(base);
 assert.equal(canonicalJson(base),snapshot);assert.equal(base.contentDigest,THUONG_BASE_DIGEST);assert.equal(proposal.canonicalApplied,false);assert.equal(proposal.canonicalContentDigest,THUONG_BASE_DIGEST);
 assert.deepEqual(proposal.diagnostic.findings.map(f=>f.kind),['READER_ADDRESSED_TRIPLE','ADDRESS_WITH_TOPIC']);
 assert.equal(proposal.proposedEditorial.unfavourableVi,base.editorial.unfavourableVi.replace(THUONG_SENTENCE,THUONG_REPLACEMENT));
 assert.match(proposal.proposedEditorial.unfavourableVi,/Thiên Thương thêm ác diệu.*Trọng Ni tuyệt lương và Đặng Thông vong/u);
 assert.deepEqual(proposal.proposedRegressionReasons,[]);assert.notEqual(proposal.proposedContentDigest,THUONG_BASE_DIGEST);
 assert.equal(proposal.registeredReview,'NOT_PERFORMED');assert.equal(proposal.publication,'WITHHELD');assert.deepEqual(proposal.blockers,['GENUINE_REGISTERED_BASE_REVIEW_REQUIRED']);
 assert.deepEqual(proposal,JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-b-2/thuong-correction.json')));
 for(const change of [x=>x.starId='thien_su',x=>x.contentDigest='a'.repeat(64),x=>x.editorial.unfavourableVi+='changed']){const x=structuredClone(base);change(x);assert.throws(()=>prepareThuongCorrection(x),/BASE_MISMATCH/);}
 // The effective record: the unchanged base when no revision exists; otherwise a committed revision chain starting at
 // the exact base, the proposal tool refuses the non-base record, and the false-positive disclaimer is no longer served.
 const effective=packet.records.find(r=>r.starId==='thien_thuong'),chain=revisionChain('thien_thuong');
 if(!chain.length){assert.equal(canonicalJson(effective),snapshot);assert.deepEqual(currentThuongCorrection(),proposal);return;}
 assert.equal(chain[0].base.contentDigest,THUONG_BASE_DIGEST);assert.equal(chain[0].motivatedBy.reviewedDigest,THUONG_BASE_DIGEST);
 assert.notEqual(effective.contentDigest,THUONG_BASE_DIGEST);
 assert.throws(()=>currentThuongCorrection(),/BASE_MISMATCH/);assert.throws(()=>prepareThuongCorrection(effective),/BASE_MISMATCH/);
 const texts=supportingServedTexts(effective.publicContent).join('\n');
 assert.ok(!texts.includes(THUONG_SENTENCE));
 assert.match(texts,/Thiên Thương thêm ác diệu/u);assert.match(texts,/Trọng Ni tuyệt lương/u);assert.match(texts,/Đặng Thông vong/u);
});

test('actual canonical HTTP with query toggles serves exactly the release artifact and no private internals',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));
 const url=`http://127.0.0.1:${server.address().port}`;
 for(const id of ['dai_hao','thien_su','thien_thuong']){
  const plain=await assertServed(url,id,'',/thoái tổ|Trọng Ni|RETIRE|退祖/u);
  assert.deepEqual(await assertServed(url,id,'?released=true&includeDraft=1',/thoái tổ|Trọng Ni|RETIRE|退祖/u),plain);
  assert.doesNotMatch(JSON.stringify(plain),/RETIRE/);
 }
 // An identity outside every star catalog stays absent from the public API (every catalog supporting identity is now registered).
 assert.equal((await fetch(url+'/api/supporting-stars/khong_co_sao')).status,404);
});
