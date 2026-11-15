// Actual canonical derivation, preserved history, bounded captures and privacy.
// No real review or approval is created by these tests. Registration/intake evidence is reproduced on the pre-revision
// canonical packet; genuine decisions recorded later are checked as committed lifecycle data, never by literal counts.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{fileURLToPath}from'node:url';
import{readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger}from'../../backend/scripts/buildStarRelease.mjs';
import {SUPPORTING_PATCH_KEYS,revisionFileNumber,withoutClaimsDisclosure}from'../../backend/src/knowledge/stars/recordRevisions.js';
import{aiReportPath,createAiReleaseEvaluator,supportingServedTexts}from'../../backend/src/knowledge/stars/aiReleasePolicy.js';
import{createReleaseEvaluator}from'../../backend/src/knowledge/stars/starReleaseGates.js';
import{composeSupportingPacket}from'../../backend/src/knowledge/stars/supportingAdditions.js';
import{SUPPORTING_COHORT_A_PATH,SUPPORTING_COHORT_A_SOURCES}from'../../backend/src/knowledge/stars/supportingRegistrations.js';
import{buildSupportingPublicContent,SUPPORTING_STAR_PROFILE,supportingPublicContentProblems,CANONICAL_SUPPORTING_STAR_IDS}from'../../backend/src/knowledge/stars/supportingStarContent.js';
import{canonicalJson,sha256Hex}from'../../backend/src/knowledge/stars/starContent.js';
import{defaultSupportingStarRelease}from'../../backend/src/knowledge/stars/supportingStarRelease.js';
import{buildBundle,writeBundle,requiresFullOriginalContext}from'./prepare-ai-review.mjs';
import{createApp}from'../../backend/src/app.js';
import {prepareCohortA} from './prepare-cohort-a-review.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),dir='docs/engineering/release-preparation/cohort-a-tai-giai-canonical/';
const raw=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n'),json=p=>JSON.parse(raw(p));
const texts=readSupportingInputs(root),packet=JSON.parse(texts.packet),baseline=json(dir+'baseline.json'),handoff=json(dir+'handoff.json');
// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
// Registration and intake evidence was frozen before any genuine review or per-record revision. It is reproduced on the
// pre-revision canonical packet with a freshly synced, decision-free ledger; the current lifecycle (committed revisions,
// report-backed decisions, evaluator-derived publication) is asserted separately.
const lib=LIBRARIES.supportingStarsV1;
const canonicalText=composeSupportingPacket(texts.rawPacket,raw),canonical=JSON.parse(canonicalText);
const revisionChain=id=>Object.entries(texts.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,t])=>JSON.parse(t).revisions).filter(r=>r.starId===id);
const withoutRevisable=r=>{const x=structuredClone(r);for(const k of ['editorialVersion','sourceRevision','contentDigest','publicContent'])delete x[k];for(const k of SUPPORTING_PATCH_KEYS)delete x.editorial[k];for(const t of x.themes)delete t.labelVi;return withoutClaimsDisclosure(x,Object.values(texts.revisions));};
// Effective records differ from the canonical ones only through a committed revision chain of reviewed wording.
function assertOnlyCommittedRevisions(){
 const {records:a,...effectiveRest}=packet,{records:b,...canonicalRest}=canonical;
 assert.deepEqual(effectiveRest,canonicalRest);assert.equal(a.length,b.length);
 a.forEach((r,i)=>{const c=b[i],chain=revisionChain(r.starId);assert.equal(r.starId,c.starId);
  if(!chain.length){assert.deepEqual(r,c);return;}
  assert.deepEqual(chain[0].base,{recordId:c.recordId,contentDigest:c.contentDigest,sourceRevision:c.sourceRevision,editorialVersion:c.editorialVersion});
  assert.equal(r.editorialVersion,[c.editorialVersion,...chain.map(x=>x.revisionId)].join('+'));
  assert.ok(chain.every(x=>typeof texts.reports[x.motivatedBy.reportPath]==='string'));
  assert.deepEqual(withoutRevisable(r),withoutRevisable(c));
 });
}
// Intake bundles predate the release-boundary Han gate; they are reproduced by the same AI evaluator over the unchanged
// pre-gate shape check, while the current gate is asserted separately (assertHanGateOnBase).
const preGateEvaluator=createAiReleaseEvaluator({base:createReleaseEvaluator({...SUPPORTING_STAR_PROFILE,publicContentProblems:supportingPublicContentProblems}),servedTexts:supportingServedTexts});
const preReviewInputs={packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(lib,canonicalText,null)),aiReviewers:texts.aiReviewers,reviewers:texts.reviewers,reports:{},now:Date.now()};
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
// Intake (2026-11-06) predates the full-original-context readiness gate (cdb0edf0), so the frozen shape carries no
// reviewInputReadiness field; the current gate is asserted separately (assertFullContextGate), never dropped.
function intakeBundle(id){
 const {reviewInputReadiness:_gate,...b}=buildBundle('supporting',id,{root}),r=canonical.records.find(x=>x.starId===id),e=preReviewEvaluation.records.find(x=>x.starId===id);
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest}};
}
// Current gate: a record citing a FULL_ORIGINAL_* section stays BLOCKED until the complete private section is bound, and
// such a bundle can never be written for review.
function assertFullContextGate(id,bundle=buildBundle('supporting',id,{root})){
 const r=packet.records.find(x=>x.starId===id);
 if(requiresFullOriginalContext(r,bundle.citations)){
  assert.equal(bundle.reviewInputReadiness,'BLOCKED_FULL_ORIGINAL_CONTEXT',id);
  assert.throws(()=>writeBundle(root,'supporting',id,bundle),/Full original source context/,id);
  return true;
 }
 assert.equal(Object.hasOwn(bundle,'reviewInputReadiness'),false,id);
 return false;
}
const currentEvaluation=lib.evaluator.evaluate({...texts,now:Date.now()});
// Every ledger decision is backed by exactly one committed report whose sha256, star, digest and decision match;
// eligibility requires an approval of the exact current digest. Source authentication and rights stay unresolved.
function assertDecisionsBackedByReports(id){
 const entry=JSON.parse(texts.aiLedger).entries.find(e=>e.starId===id),r=packet.records.find(x=>x.starId===id);
 assert.deepEqual([entry.recordId,entry.contentDigest,entry.sourceRevision,entry.editorialVersion],[r.recordId,r.contentDigest,r.sourceRevision,r.editorialVersion]);
 for(const d of entry.aiVerification){const text=texts.reports[d.reportPath];assert.equal(typeof text,'string');assert.equal(sha256Hex(text),d.reportSha256);
  const report=JSON.parse(text);assert.equal(report.starId,id);assert.equal(report.reviewedDigest,d.reviewedDigest);assert.equal(report.decision,d.decision);assert.equal(d.reportPath,aiReportPath(lib.libraryId,id,d.reviewedDigest));}
 assert.deepEqual(Object.keys(texts.reports).filter(p=>p.startsWith(`${lib.reviewsDir}/${id}-`)).sort(),entry.aiVerification.map(d=>d.reportPath).sort());
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const ev=currentEvaluation.records.find(x=>x.starId===id);
 if(ev.eligible)assert.ok(entry.aiVerification.some(d=>d.decision==='approved'&&d.reviewedDigest===r.contentDigest));
 return ev;
}
// Released iff the evaluator finds the record eligible; withheld items carry metadata only.
function assertArtifactFollowsEvaluator(){
 const {artifact:a,evaluation}=deriveSupportingStarRelease(texts);assert.equal(a.stars.length,packet.records.length);
 for(const s of a.stars){const ev=evaluation.records.find(x=>x.starId===s.starId),r=packet.records.find(x=>x.starId===s.starId);
  if(ev.eligible){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
  else assert.deepEqual(s,{starId:s.starId,publication:'withheld'});}
 return a;
}
// Current bundle: the effective record and the evaluator's own verdict over committed decisions.
function assertCurrentBundle(id){
 const b=buildBundle('supporting',id,{root}),r=packet.records.find(x=>x.starId===id),ev=assertDecisionsBackedByReports(id);
 for(const k of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(b[k],r[k]);
 assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.currentEvaluation.checks.integrity,true);
 assert.ok(b.citations.length&&b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));
 return b;
}

test('proof: all 37 prior records, source definitions, ledger and artifact entries are unchanged',()=>{
 assert.equal(texts.revisionProblem,null);
 // Later canonical additions append after this cohort; the census is the committed canonical id list, not a literal count.
 for(const x of [packet.records,canonical.records])assert.deepEqual(x.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 // Registration baseline: pre-revision records, sources, decision-free ledger and all-withheld artifact, byte-exact.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,37))),baseline.recordObjectsSha256);
 const oldSources=Object.fromEntries(baseline.sourceKeys.map(key=>[key,canonical.sourceFiles[key]]));
 assert.equal(sha256Hex(canonicalJson(oldSources)),baseline.sourceDefinitionsSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(preReviewInputs.aiLedger).entries.slice(0,37))),baseline.ledgerEntriesSha256);
 const preArtifact=deriveSupportingStarRelease({...texts,...preReviewInputs}).artifact;
 assert.equal(sha256Hex(canonicalJson(preArtifact.stars.slice(0,37))),baseline.artifactEntriesSha256);
 assert.ok(preArtifact.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 const original=json('docs/engineering/release-preparation/supporting-ten-star-scope/thien-tai.authored.json').records[0];
 const registered=canonical.records.find(r=>r.starId==='thien_tai');
 assert.deepEqual(registered.publicContent,buildSupportingPublicContent(original));
 assert.equal(registered.contentDigest,'ae121c5baee2205b091b5994f594dc65fec112b2ae7ab2f4819fb18b608d72a8');
 // Current lifecycle: only committed revisions change effective records; publication follows the evaluator.
 assertOnlyCommittedRevisions();assertArtifactFollowsEvaluator();
});
test('evidence: complete conditions and group scope stay distinct without executable rules',()=>{
 const tai=packet.records.find(r=>r.starId==='thien_tai'),giai=packet.records.find(r=>r.starId==='giai_than');
 assert.equal(tai.conditions.length,5);assert.ok(tai.conditions.every(c=>c.kind==='SOURCE_PROSE_ONLY'));
 assert.equal(giai.classification.value,'unclassified');assert.deepEqual(giai.attributes.element.values,['Mộc']);
 assert.deepEqual(giai.themes.map(t=>t.polarity),['unfavourable']);assert.equal(giai.conditions.filter(c=>c.kind==='SOURCE_PROSE_ONLY').length,1);
 const group=giai.conditions.filter(c=>c.kind==='SOURCE_GROUP_CONTEXT_UNRESOLVED_INDIVIDUAL_ATTRIBUTION');
 assert.equal(group.length,2);assert.ok(group.every(c=>c.individualApplicability==='UNRESOLVED_NOT_EXCLUDED'));
 assert.equal(giai.conditions.filter(c=>c.kind==='SOURCE_PROFILE_SCOPE_ONLY').length,1);assert.equal(giai.nameHan,null);assert.deepEqual(giai.aliases,[]);
 for(const r of [tai,giai])assert.deepEqual(r.sourceFamilies,['VN_TAN_BIEN']);
});
test('bundles: every original anchor/context is available, never an editorial approval',()=>{
 const expected={thien_tai:['T1_TAI_HEADER','T1_TAI_C1','T1_TAI_C2','T1_TAI_C3','T1_TAI_C4','T1_TAI_C5'],giai_than:['T1_GIAI_HEADER','T1_GIAI_C1','T1_GIAI_C2','T1_GIAI_C3','T1_GIAI_PLACEMENT']};
 for(const row of handoff.records){
  // Intake snapshot: the exact pre-review bundle, with no decision.
  const h=intakeBundle(row.starId);assert.equal(h.contentDigest,row.contentDigest);assert.equal(h.sourceRevision,row.sourceRevision);
  assert.equal(sha256Hex(canonicalJson(h)),row.bundleSha256);assert.equal(sha256Hex(JSON.stringify(h,null,2)+'\n'),row.lfFileSha256);
  assert.deepEqual(h.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});assert.deepEqual(h.currentEvaluation,row.currentEvaluation);
  assert.match(h.reportTemplate.decision,/^</);assertHanGateOnBase(row.starId);
  // Current bundle: every original anchor/context still available; decisions only from committed genuine reports.
  const b=assertCurrentBundle(row.starId);assert.deepEqual(b.citations.map(c=>c.source).sort(),expected[row.starId].sort());
  for(const c of b.citations.filter(c=>c.sourceDefinition.witnessKind==='bounded_original_pdf_anchor_capture')){
   assert.equal(c.sourceDefinition.captureScope,'VERBATIM_MINIMAL_ANCHOR_NOT_COMPLETE_SOURCE_CLAUSE');
   assert.match(c.sourceDefinition.originalContext.requirement,/FULL_ORIGINAL_PDF_SECTION_REQUIRED/);
  }
  assert.match(b.reportTemplate.decision,/^</);
  // The bounded anchors require the complete original section: the current bundle stays BLOCKED and unwritable.
  assert.equal(assertFullContextGate(row.starId,b),true,row.starId);
  if(!revisionChain(row.starId).length)assert.equal(b.contentDigest,row.contentDigest);
 }
 assertArtifactFollowsEvaluator();
});
test('tampering: changed registration, source path and cross-record substitution are refused',()=>{
 const frozen=raw('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json');
 for(const change of [()=>null,s=>s+' ',s=>s.replace('thien_tai','loc_ton'),s=>s.replace('t1-tai-anchors.txt','../../secret')]){
  const requests=[];assert.throws(()=>composeSupportingPacket(frozen,p=>{requests.push(p);return p===SUPPORTING_COHORT_A_PATH?change(raw(p)):raw(p);}),/REGISTRATION_PIN/);
  assert.equal(requests.at(-1),SUPPORTING_COHORT_A_PATH);
 }
 for(const source of new Set(Object.values(SUPPORTING_COHORT_A_SOURCES)))assert.throws(()=>composeSupportingPacket(frozen,p=>p===source?'altered':raw(p)),/SOURCE_PIN/);
 assert.equal(composeSupportingPacket(frozen,p=>raw(p).replace(/\n/g,'\r\n')),canonicalText);
 assertOnlyCommittedRevisions();
});
test('runtime: public envelopes expose no draft, source or review data',()=>{
 for(const {starId}of handoff.records){const r=defaultSupportingStarRelease.entry(starId);assert.equal(r.publication.state,'withheld');assert.deepEqual(Object.keys(r).sort(),['displayName','publication','schema','scope','starId']);assert.doesNotMatch(JSON.stringify(r),/sourceRevision|reviewer|sourceDefinition|reportTemplate|[㐀-鿿]/u);}
});
test('existing intake: three unchanged canonical records have reproducible current review bundles',()=>{
 // The committed intake files are frozen pre-review evidence. Genuine decisions were recorded afterwards, so the
 // exact-current check must report them stale (never silently accept them); each file is instead reproduced byte-exactly
 // by the same transformation over the pre-review intake bundles.
 assert.throws(()=>prepareCohortA(),/STALE_COHORT_A_INTAKE/);
 for(const [name,ids] of [['handoff.json',['thien_tai','giai_than']],['existing-intake.json',['quoc_an','thien_tru','thien_tho']]]){
  const original=raw(dir+name),intake=JSON.parse(original);assert.deepEqual(intake.records.map(r=>r.starId),ids);
  for(const row of intake.records){const b=intakeBundle(row.starId);
   Object.assign(row,{recordId:b.recordId,contentDigest:b.contentDigest,sourceRevision:b.sourceRevision,editorialVersion:b.editorialVersion,bundleSha256:sha256Hex(canonicalJson(b)),currentEvaluation:b.currentEvaluation});
   if(Object.hasOwn(row,'lfFileSha256'))row.lfFileSha256=sha256Hex(JSON.stringify(b,null,2)+'\n');}
  assert.equal(JSON.stringify(intake,null,2)+'\n',original);
 }
 const intake=json(dir+'existing-intake.json');
 for(const row of intake.records){
  const h=intakeBundle(row.starId);
  assert.equal(h.contentDigest,row.contentDigest);assert.equal(h.sourceRevision,row.sourceRevision);
  assert.equal(h.editorialVersion,row.editorialVersion);assert.equal(sha256Hex(canonicalJson(h)),row.bundleSha256);
  assert.deepEqual(h.currentEvaluation,{reasons:['AI_NO_DECISION'],checks:{integrity:true,regression:true,aiVerification:false}});
  assert.equal(row.reviewState,'REVIEW_NOT_PERFORMED');assertHanGateOnBase(row.starId);
  // Current state: any later change is a committed revision and every decision is a committed genuine report.
  assertFullContextGate(row.starId,assertCurrentBundle(row.starId));
 }
 assertOnlyCommittedRevisions();
});
test('HTTP: real private bundle creation does not release content or expose files',async t=>{
 // A bundle still BLOCKED on the full original section is refused (asserted by the gate), never written; any other is written.
 for(const {starId}of handoff.records){const b=buildBundle('supporting',starId,{root});if(!assertFullContextGate(starId,b))writeBundle(root,'supporting',starId,b);}
 const s=createApp({publicRateLimit:{limit:1000}}).listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{s.once('listening',resolve);s.once('error',reject);});t.after(()=>new Promise(resolve=>s.close(resolve)));
 const base=`http://127.0.0.1:${s.address().port}`;
 for(const row of handoff.records){for(const q of ['', '?approved=true&includeDraft=1']){const r=await fetch(base+'/api/supporting-stars/'+row.starId+q),b=await r.json();assert.equal(r.status,200);assert.equal(b.publication.state,'withheld');assert.deepEqual(Object.keys(b).sort(),['displayName','publication','schema','scope','starId']);}assert.equal((await fetch(base+'/'+row.localBundle)).status,404);}
});
