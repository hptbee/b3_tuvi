// Actual prepared content and canonical pipeline, no fabricated reviews. Registration/intake evidence is reproduced on the
// pre-revision canonical packet; genuine decisions recorded later are checked as committed lifecycle data, never by counts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {composeSupportingPacket} from '../../backend/src/knowledge/stars/supportingAdditions.js';
import {SUPPORTING_TRU_THO_PATH,SUPPORTING_TRU_THO_SOURCES} from '../../backend/src/knowledge/stars/supportingRegistrations.js';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../../backend/scripts/buildStarRelease.mjs';
// Primary records are `supporting-stars-v1.<starId>`; the only secondary record (OD-SUP-TQ-01) is appended last.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu',isPrimary=r=>r.recordId==='supporting-stars-v1.'+r.starId;
import {SUPPORTING_PATCH_KEYS,revisionFileNumber,withoutClaimsDisclosure} from '../../backend/src/knowledge/stars/recordRevisions.js';
import {aiReportPath,createAiReleaseEvaluator,supportingServedTexts} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import {createReleaseEvaluator} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {SUPPORTING_STAR_PROFILE,supportingPublicContentProblems,CANONICAL_SUPPORTING_STAR_IDS} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {prepareSupportingTruTho} from './prepare-supporting-tru-tho.mjs';
import {buildBundle,writeBundle} from './prepare-ai-review.mjs';
import {canonicalJson,sha256Hex} from '../../backend/src/knowledge/stars/starContent.js';
import {createApp} from '../../backend/src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-tru-tho-canonical/';
const baseline=JSON.parse(read(dir+'baseline.json')),handoff=JSON.parse(read(dir+'handoff.json'));
const texts=readSupportingInputs(root),packet=JSON.parse(texts.packet),prepared=prepareSupportingTruTho();
const basePath='docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
const raw=read;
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
 a.forEach((r,i)=>{const c=b[i],chain=isPrimary(r)?revisionChain(r.starId):[];assert.equal(r.recordId,c.recordId);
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
function intakeBundle(id){
 const b=buildBundle('supporting',id,{root}),r=canonical.records.find(x=>x.starId===id),e=preReviewEvaluation.records.find(x=>x.starId===id);
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest}};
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
 const {artifact:a,evaluation}=deriveSupportingStarRelease(texts);assert.equal(a.stars.length,packet.records.filter(isPrimary).length);
 assert.deepEqual(packet.records.filter(r=>!isPrimary(r)).map(r=>r.recordId),[SECONDARY_ID]);assert.equal(packet.records.at(-1).recordId,SECONDARY_ID);
 // A star is served from its only eligible record (primary or secondary).
 for(const s of a.stars){const ev=servedResultOf(evaluation.records,s.starId),r=ev&&packet.records.find(x=>LIBRARIES.supportingStarsV1.evaluator.recordKeyOf(x)===ev.recordKey);
  if(ev){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);}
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
const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
const PRIVATE=/contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|sourceDefinition|docs\/knowledge|\.b3\/|[㐀-鿿]/u;
// One HTTP response: exactly the served artifact item (released public content + public provenance, or metadata only).
async function assertServed(url,id,query,withheldPattern){
 const response=await fetch(url+'/api/supporting-stars/'+id+query),body=await response.json();
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);
 const item=served.stars.find(s=>s.starId===id),ev=currentEvaluation.records.find(x=>x.starId===id);
 assert.equal(item.publication,ev.eligible?'released':'withheld');
 if(item.publication==='released'){
  const r=packet.records.find(x=>x.starId===id),entry=JSON.parse(texts.aiLedger).entries.find(e=>e.starId===id);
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

test('canonical addition preserves all 15 prior identities, digests, decisions and release entries',()=>{
 assert.equal(texts.revisionProblem,null);
 // Registration baseline: pre-revision identities, decision-free ledger and all-withheld artifact, byte-exact.
 const identities=canonical.records.slice(0,15).map(({recordId,starId,contentDigest,sourceRevision,editorialVersion})=>({recordId,starId,contentDigest,sourceRevision,editorialVersion}));
 assert.equal(sha256Hex(canonicalJson(identities)),baseline.priorIdentitiesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(preReviewInputs.aiLedger).entries.slice(0,15))),baseline.priorLedgerEntriesSha256);
 const preArtifact=deriveSupportingStarRelease({...texts,...preReviewInputs}).artifact;
 assert.equal(sha256Hex(canonicalJson(preArtifact.stars.slice(0,15))),baseline.priorArtifactEntriesSha256);
 // Later canonical additions append after this cohort; the census is the committed canonical id list, not a literal count.
 for(const x of [packet.records.filter(isPrimary),canonical.records.filter(isPrimary),preArtifact.stars])assert.deepEqual(x.map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);
 for(const x of [packet.records,canonical.records])assert.deepEqual(x.filter(r=>!isPrimary(r)).map(r=>r.recordId),[SECONDARY_ID]);
 for(const old of JSON.parse(read(basePath)).records)assert.deepEqual(canonical.records.find(r=>r.starId===old.starId),old);
 for(const p of prepared.records){
  const registered=canonical.records.find(r=>r.recordId==='supporting-stars-v1.'+p.starId),actual=packet.records.find(r=>r.recordId==='supporting-stars-v1.'+p.starId);
  assert.equal(registered.contentDigest,p.contentDigest);assert.equal(registered.editorialVersion,p.editorialVersion);
  for(const r of [registered,actual]){
   assert.equal(r.recordId,'supporting-stars-v1.'+p.starId);
   assert.equal(r.status.canonicalRegistration,'REGISTERED_WITHHELD');
   assert.deepEqual(r.conditions,[]);assert.equal(r.nameHan,null);assert.deepEqual(r.aliases,[]);
  }
 }
 // Current lifecycle: only committed revisions change effective records; publication follows the evaluator.
 assertOnlyCommittedRevisions();assertArtifactFollowsEvaluator();
});

test('missing/altered new cohort and sources cannot overwrite or borrow an old registration',()=>{
 const cohort={path:SUPPORTING_TRU_THO_PATH,sources:SUPPORTING_TRU_THO_SOURCES};
 for(const change of [()=>null,s=>s+' ',s=>s.replace('thien_tru','loc_ton'),s=>s.replace('Thiên Trù','Thiên Quan')]){
  assert.throws(()=>composeSupportingPacket(read(basePath),p=>p===cohort.path?change(read(p)):read(p)),/REGISTRATION_PIN/);
 }
 for(const source of Object.values(cohort.sources))assert.throws(()=>composeSupportingPacket(read(basePath),p=>p===source?'wrong text':read(p)),/SOURCE_PIN/);
 assert.equal(composeSupportingPacket(read(basePath),p=>read(p).replace(/\n/g,'\r\n')),canonicalText);
 assertOnlyCommittedRevisions();
});

test('exact-current canonical bundles retain prepared digests and require genuine reviews',()=>{
 for(const p of handoff.records){
  // Intake snapshot: the exact pre-review bundle, with no decision.
  const h=intakeBundle(p.starId);
  for(const key of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(h[key],p[key]);
  assert.equal(sha256Hex(canonicalJson(h)),p.canonicalBundleSha256);assert.equal(sha256Hex(JSON.stringify(h,null,2)+'\n'),p.lfFileSha256);
  assert.deepEqual(h.currentEvaluation,p.currentEvaluation);
  assert.deepEqual(h.currentEvaluation.reasons,['AI_NO_DECISION']);
  assert.deepEqual(h.currentEvaluation.checks,{integrity:true,regression:true,aiVerification:false});
  assert.match(h.reportTemplate.decision,/^</);assertHanGateOnBase(p.starId);
  // Current bundle: intact citations; any decision is a committed genuine report; eligibility needs an exact approval.
  const b=assertCurrentBundle(p.starId);assert.match(b.reportTemplate.decision,/^</);
 }
 assertArtifactFollowsEvaluator();
});

test('actual API serves exactly the release artifact for both identities and real private bundles stay unreachable',async t=>{
 for(const {starId} of handoff.records)writeBundle(root,'supporting',starId,buildBundle('supporting',starId,{root}));
 const server=createApp({publicRateLimit:{maxRequests:1000}}).listen(0,'127.0.0.1');
 await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});
 t.after(()=>new Promise(resolve=>server.close(resolve)));
 const base=`http://127.0.0.1:${server.address().port}`;
 for(const {starId}of handoff.records){
  // Released only if the evaluator finds a genuine approval of the exact digest; withheld stays metadata-only.
  const plain=await assertServed(base,starId,'',/phúc thọ|rượu thịt/u);
  // Query toggles cannot release, unhide or change anything.
  assert.deepEqual(await assertServed(base,starId,'?approved=true&includeDraft=1',/phúc thọ|rượu thịt/u),plain);
  assert.equal((await fetch(base+'/.b3/ai-review/supporting/'+starId+'.json')).status,404);
 }
});
