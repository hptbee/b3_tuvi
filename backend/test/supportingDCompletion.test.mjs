import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_PATCH_KEYS,revisionFileNumber,withoutClaimsDisclosure} from '../src/knowledge/stars/recordRevisions.js';
import {SUPPORTING_D_COMPLETION as descriptor,SUPPORTING_INDIVIDUAL_SUCCESSORS,SUPPORTING_SOURCE_CLOSURE_1,SUPPORTING_SOURCE_CLOSURE_2} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {buildBundle,writeBundle,runPrepare} from '../../scripts/release/prepare-ai-review.mjs';
import {verifyObservation} from '../../scripts/research/verify-supporting-d-capture.mjs';
import {createApp} from '../src/app.js';
import {applyRecordRevisions} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-d-canonical-completion/';
const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
const inputs=readSupportingInputs(root),packet=JSON.parse(inputs.packet),baseline=JSON.parse(read(dir+'baseline.json'));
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
const canonicalText=composeSupportingPacket(inputs.rawPacket,read),canonical=JSON.parse(canonicalText);
const revisionChain=id=>Object.entries(inputs.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,t])=>JSON.parse(t).revisions).filter(r=>r.starId===id);
const withoutRevisable=r=>{const x=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete x[k];for(const k of SUPPORTING_PATCH_KEYS)delete x.editorial[k];for(const t of x.themes)delete t.labelVi;return withoutClaimsDisclosure(x,Object.values(inputs.revisions));};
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
const preReviewInputs={...inputs,packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),reports:{}};
const currentEvaluation=lib.evaluator.evaluate({...inputs,now:Date.now()});
// Keyed by record (a star's primary record by default); report paths are per star, so they cover all of the star's records.
function assertDecisionsBackedByReports(id,r=packet.records.find(x=>x.starId===id&&isPrimary(x))){
 const entries=JSON.parse(inputs.aiLedger).entries,entry=entries.find(e=>e.recordId===r.recordId);
 assert.deepEqual([entry.recordId,entry.contentDigest,entry.sourceRevision,entry.editorialVersion],[r.recordId,r.contentDigest,r.sourceRevision,r.editorialVersion]);
 for(const d of entry.aiVerification){const text=inputs.reports[d.reportPath];assert.equal(typeof text,'string');assert.equal(sha256Hex(text),d.reportSha256);
  const report=JSON.parse(text);assert.equal(report.starId,id);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);assert.equal(d.reportPath,aiReportPath(lib.libraryId,id,d.reviewedDigest));}
 assert.deepEqual(Object.keys(inputs.reports).filter(p=>p.startsWith(`${lib.reviewsDir}/${id}-`)).sort(),entries.filter(e=>e.starId===id).flatMap(e=>e.aiVerification.map(d=>d.reportPath)).sort());
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const ev=currentEvaluation.records.find(x=>x.recordKey===lib.evaluator.recordKeyOf(r));
 if(ev.eligible)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest));
 return ev;
}
function assertArtifactFollowsEvaluator(){
 const {artifact:a,evaluation}=deriveSupportingStarRelease(inputs);assert.deepEqual(a.stars.map(s=>s.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // A star is served from its only eligible record (primary or declared secondary).
 for(const s of a.stars){const ev=servedResultOf(evaluation.records,s.starId),r=ev&&packet.records.find(x=>lib.evaluator.recordKeyOf(x)===ev.recordKey);
  if(ev){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
 return a;
}
// Later appended registrations (individual successors) are removed to reconstruct the D-completion append point.
const throughD=structuredClone(canonical);throughD.records=throughD.records.slice(0,42);for(const id of [...Object.keys(SUPPORTING_INDIVIDUAL_SUCCESSORS.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_1.sources),...Object.keys(SUPPORTING_SOURCE_CLOSURE_2.sources)])delete throughD.sourceFiles[id];
const before=()=>{const p=structuredClone(throughD);p.records=p.records.slice(0,39);for(const id of Object.keys(descriptor.sources))delete p.sourceFiles[id];return p;};
test('three additions preserve every previous full record, source, decision and release entry',()=>{
 assert.equal(inputs.revisionProblem,null);assert.deepEqual(primaryOf(packet).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(packet);assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(canonical);
 // Registration baseline: pre-revision records, sources, decision-free ledger and all-withheld artifact, byte-exact.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,39))),baseline.recordObjectsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,canonical.sourceFiles[k]])))),baseline.sourceFilesSha256);
 const preLedger=JSON.parse(preReviewInputs.aiLedger);
 assert.equal(sha256Hex(canonicalJson(preLedger.entries.slice(0,39))),baseline.ledgerEntriesSha256);
 const preArtifact=deriveSupportingStarRelease(preReviewInputs).artifact;
 assert.equal(sha256Hex(canonicalJson(preArtifact.stars.slice(0,39))),baseline.artifactEntriesSha256);
 assert.ok(preArtifact.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,descriptor)),throughD);
 // Current lifecycle: effective records differ only through committed revisions; every ledger decision is a committed
 // report; publication follows the evaluator. The three additions change only through rejection-motivated revisions.
 assertOnlyCommittedRevisions();
 for(const r of packet.records)assertDecisionsBackedByReports(r.starId,r);
 const artifact=assertArtifactFollowsEvaluator();
 // The three additions were registered unreviewed; each registered digest was genuinely rejected, revised only through a
 // committed chain motivated by those rejections, and is released only through an approval of its current effective digest.
 for(const id of descriptor.ids){
  const c=canonical.records.find(r=>r.starId===id),r=packet.records.find(r=>r.starId===id&&isPrimary(r)),chain=revisionChain(id);
  const decisions=JSON.parse(inputs.aiLedger).entries.find(e=>e.recordId===r.recordId).aiVerification;
  assert.ok(chain.length>0,id);assert.equal(chain[0].base.contentDigest,c.contentDigest);
  for(const x of chain){assert.equal(x.motivatedBy.decision,'rejected');assert.equal(x.motivatedBy.reviewedDigest,x.base.contentDigest);
   assert.ok(decisions.some(d=>d.decision==='rejected'&&d.reviewedDigest===x.base.contentDigest&&d.reportPath===x.motivatedBy.reportPath),id);}
  assert.ok(!decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===c.contentDigest),id+': registered digest was never approved');
  const star=artifact.stars.find(s=>s.starId===id);
  if(star.publication==='released'){assert.equal(star.contentDigest,r.contentDigest);assert.ok(decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest),id);}
  else assert.deepEqual(star,{starId:id,publication:'withheld'});
 }
});
// The review bundle as it stood at intake: the current bundle with the canonical (pre-revision) record and the
// decision-free evaluation; the intake snapshot pins that prior state byte-exactly.
const preReviewEvaluation=lib.evaluator.evaluate({...preReviewInputs,now:Date.now()});
function intakeBundle(id,b){
 const r=canonical.records.find(x=>x.starId===id),e=preReviewEvaluation.records.find(x=>x.starId===id);
 // Historical placeholder from fd8d01185655b5b625f668c9ef069cb75a513089:scripts/release/prepare-ai-review.mjs; it grants no review or authorization.
 assert.equal(b.reportTemplate.profileId, '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>');
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:'<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>'}};
}
test('exact source/content bundle bindings are valid, with no review or source/rights attestation',()=>{
 const intake=JSON.parse(read(dir+'intake.json'));
 for(const row of intake.records){
  const c=canonical.records.find(r=>r.starId===row.starId),r=packet.records.find(r=>r.starId===row.starId),b=buildBundle('supporting',row.starId,{root});
  // Intake snapshot: the registered (pre-revision) identity and its exact no-decision bundle.
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(row[k],c[k]);
  const h=intakeBundle(row.starId,b);
  assert.equal(sha256Hex(canonicalJson(h)),row.canonicalBundleSha256);
  assert.deepEqual(h.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  assert.deepEqual(row.currentEvaluation,h.currentEvaluation);
  // Current bundle: the effective record; committed review input stays blocked without the private full-context completion.
  for(const k of ['recordId','sourceRevision','editorialVersion','contentDigest'])assert.equal(b[k],r[k]);
  assert.equal(b.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
  assert.throws(()=>writeBundle(root,'supporting',row.starId,b),/Full original source context/);
  assert.equal(runPrepare(['--library','supporting','--star',row.starId,'--dry-run'],{root}).reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT');
  assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
  // Every current decision is a committed genuine report; eligibility requires an approval of the exact current digest.
  const ev=assertDecisionsBackedByReports(row.starId,r);
  assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});
  const e=JSON.parse(inputs.aiLedger).entries.find(e=>e.starId===row.starId);
  assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 }
});
test('natal source, identities, adverse scope and both explicit OR branches remain unchanged',()=>{
 const old=JSON.parse(read('docs/engineering/release-preparation/supporting-cohort-d-followup/drafts.authored.json'));
 for(const r of packet.records.slice(39,42)){
  const prior=old.records.find(p=>p.starId===r.starId),c=canonical.records.find(x=>x.recordId===r.recordId);
  // Registered wording is exactly the authored draft; reviewed wording may differ only through committed revisions
  // (assertOnlyCommittedRevisions), which cannot touch conditions, placement or source evidence.
  for(const field of ['overviewVi','favourableVi','unfavourableVi','conditionsVi','disputesVi'])assert.deepEqual(c.editorial[field],prior.editorial[field]);
  assert.deepEqual(r.conditions.map(({evidence,...c})=>c),prior.conditions);
  assert.equal(r.placement.origin,'NATAL');assert.equal(r.placement.yearDriver,'BIRTH_YEAR_BRANCH');
  assert.equal(r.sourceEvidence.pdfBytesIndependentlyRehashed,false);assert.equal(r.sourceEvidence.imageVerification,'NOT_PERFORMED');
  assert.equal(r.sourceEvidence.sourceAuthentication,'UNRESOLVED');
 }
 assert.equal(packet.records.find(r=>r.starId==='thieu_am').conditions[0].operandBinding,'NOT_EXECUTABLE');
 // Quan Phủ (quan_phu_1ee7) is never part of this completion: it is registered only later by its own cohort (OD-SUP-QPHU-01).
 assert.ok(!descriptor.ids.includes('quan_phu_1ee7'));assert.ok(!packet.records.slice(0,42).some(r=>r.starId==='quan_phu_1ee7'));
 assert.equal(sha256Hex(read(old.originalProposal??'docs/engineering/release-preparation/supporting-cohort-d-followup/drafts.authored.json')),baseline.originalProposalLfSha256);
});
test('forged/missing source, changed claims and duplicate registration fail closed',()=>{
 for(const path of [descriptor.path,...new Set(Object.values(descriptor.sources))])for(const replacement of [null,read(path)+'changed']){
  assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===path?replacement:read(p),descriptor),/REGISTRATION_PIN|SOURCE_PIN/);
 }
 const changed=read(descriptor.path).replace('SOURCE_EXPLICIT_OR','SOURCE_EXPLICIT_AND');
 assert.throws(()=>appendPreparedSupportingCohort(before(),p=>p===descriptor.path?changed:read(p),descriptor),/REGISTRATION_PIN/);
 assert.throws(()=>appendPreparedSupportingCohort(packet,read,descriptor),/SOURCE_COLLISION|IDENTITY/);
});
test('parsed-context verifier detects source, offsets and authentication mutations (synthetic mechanics only)',()=>{
 const observation={schema:'b3.parsed-source-observation/1',rawPdfSha256Verified:false,sourceUrl:'fixture-only',records:descriptor.ids.map(id=>({id,section:'fixture',range:[1,1],pdfPage1Based:1,originalLines:[{line:1,text:'synthetic clause'}]}))};
 const registration={records:descriptor.ids.map(starId=>({starId,sourceEvidence:{url:'fixture-only',localSourcePath:starId}})),sources:Object.fromEntries(descriptor.ids.map(id=>[id,{path:id,fileLfSha256:sha256Hex('synthetic clause\n'),rawPdfBytesIndependentlyRehashed:false,imageVerification:'NOT_PERFORMED',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',originalContext:{section:'fixture',pdfPage1Based:1,parserLinesInclusive:[1,1],clauseParserLinesInclusive:[1,1],parsedSectionLfSha256:sha256Hex('synthetic clause'),parsedClauseLfSha256:sha256Hex('synthetic clause'),anchorUtf8Offset:0,anchorUtf8Length:9}}]))};
 assert.equal(verifyObservation(observation,registration,()=> 'synthetic clause\n').rawPdfVerified,false);
 for(const [field,value,reason] of [['parsedSectionLfSha256','0'.repeat(64),'CONTEXT_HASH'],['parsedClauseLfSha256','0'.repeat(64),'CLAUSE_HASH'],['anchorUtf8Offset',100,'ANCHOR_MAPPING']]){
  const bad=structuredClone(registration);bad.sources[descriptor.ids[0]].originalContext[field]=value;assert.throws(()=>verifyObservation(observation,bad,()=> 'synthetic clause\n'),new RegExp(reason));
 }
 const forged=structuredClone(registration);forged.sources[descriptor.ids[0]].sourceAuthentication='AUTHENTICATED';assert.throws(()=>verifyObservation(observation,forged,()=> 'synthetic clause\n'),/EVIDENCE_LIMITS/);
});
test('real public HTTP serves exactly the release artifact for all three, digit identity is exact and private evidence stays unavailable',async t=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});t.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of descriptor.ids)for(const query of ['', '?approved=1&includeDraft=true']){
  const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json();assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);
  // Query toggles cannot release or unhide anything: the body is exactly the committed artifact item's public view.
  const item=served.stars.find(s=>s.starId===id);assert.equal(body.publication.state,item.publication);
  if(item.publication==='released'){assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});assert.deepEqual(body.provenance,item.provenance);}
  else assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);
  assert.doesNotMatch(JSON.stringify(body),/contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|docs\/knowledge|\.b3\//);
 }
 for(const path of ['/api/supporting-stars/khong_co_sao','/api/supporting-stars/quan_phu_f8','/api/supporting-stars/1quan_phu','/api/supporting-stars/quan_phu_%669','/'+descriptor.path,...new Set(Object.values(descriptor.sources).map(p=>'/'+p))])assert.equal((await fetch(base+path)).status,404,path);
});

test('digit-bearing Quan Phù revision keeps exact identity and cannot omit a genuine motivating report',()=>{
 const r=packet.records.find(r=>r.starId==='quan_phu_f9');
 const id=r.starId+'.r1';
 const rev={revisionId:id,starId:r.starId,base:Object.fromEntries(['recordId','contentDigest','sourceRevision','editorialVersion'].map(k=>[k,r[k]])),editorialVersion:r.editorialVersion+'+'+id,motivatedBy:{reportPath:aiReportPath(packet.libraryId,r.starId,r.contentDigest),reviewedDigest:r.contentDigest,decision:'rejected'},patch:{overviewVi:'TEST FIXTURE ONLY'},citationsUsed:['D4-PHU-0:1-1'],rationale:[{finding:'TEST FIXTURE',change:'TEST FIXTURE'}],author:{kind:'ai-agent',agent:'fixture',model:'fixture',method:'synthetic identity test'}};
 const apply=v=>applyRecordRevisions(inputs.packet,JSON.stringify({schema:'b3.star-record-revisions/1',libraryId:packet.libraryId,revisions:[v]}),{reports:{}});
 assert.equal(apply(rev).reason,'REVISION_REPORT_MISSING');
 assert.equal(apply({...rev,revisionId:'quan_phu_f.r1'}).reason,'REVISION_MALFORMED');
});
