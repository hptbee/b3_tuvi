import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger} from '../scripts/buildStarRelease.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_SOURCE_CLOSURE_1 as d} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {createApp} from '../src/app.js';
import {revisionFileNumber} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-source-closure-1/';
const t=readSupportingInputs(root),p=JSON.parse(t.packet),baseline=JSON.parse(read(dir+'baseline.json'));
const canonicalText=composeSupportingPacket(t.rawPacket,read),canonical=JSON.parse(canonicalText);
const preReviewInputs={...t,packet:canonicalText,aiLedger:JSON.stringify(syncAiLedger(LIBRARIES.supportingStarsV1,canonicalText,null)),reports:{}};
// OD-SUP-TQ-01: one declared secondary record (Tướng Quân, Toàn Thư) is appended last; every other record is a star's primary record.
const SECONDARY_ID='supporting-stars-v1.tuong_quan.toan_thu';
const isPrimary=r=>r.recordId===`supporting-stars-v1.${r.starId}`;
const primaryOf=x=>x.records.filter(isPrimary);
function assertOnlySecondaryLast(x){assert.deepEqual(x.records.filter(r=>!isPrimary(r)).map(r=>[r.recordId,r.starId]),[[SECONDARY_ID,'tuong_quan']]);assert.equal(x.records.at(-1).recordId,SECONDARY_ID);}
// ---- lifecycle helpers (derived from committed files; no literal release counts or post-review digests)
// The handoff was pinned on the pre-revision canonical records before any genuine review. It is reproduced byte-exactly
// from those records and a freshly synced, decision-free ledger; the current lifecycle (committed revisions,
// report-backed decisions, evaluator-derived publication) is checked separately.
const lib=LIBRARIES.supportingStarsV1,preReviewEvaluation=lib.evaluator.evaluate({...preReviewInputs,now:Date.now()}),current=deriveSupportingStarRelease(t);
const revisionChain=id=>Object.entries(t.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b)).flatMap(([,x])=>JSON.parse(x).revisions).filter(r=>r.starId===id);
const identityOf=r=>({recordId:r.recordId,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion});
const editorialText=v=>[].concat(v).join('\n');
// The private review bundle exactly as it stood at handoff: the current bundle with the canonical record and pre-review verdict.
function intakeBundle(id){
 const b=buildBundle('supporting',id,{root}),r=canonical.records.find(x=>x.starId===id),e=preReviewEvaluation.records.find(x=>x.starId===id);
 // Historical placeholder from fd8d01185655b5b625f668c9ef069cb75a513089:scripts/release/prepare-ai-review.mjs; it grants no review or authorization.
 assert.equal(b.reportTemplate.profileId, '<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: gemini-4-carbon-high or gemini-4-hydrogen-high)>');
 return {...b,contentDigest:r.contentDigest,sourceRevision:r.sourceRevision,editorialVersion:r.editorialVersion,currentEvaluation:{reasons:e.reasons,checks:e.checks},publicContent:r.publicContent,
  claims:Object.fromEntries(Object.keys(b.claims).map(k=>[k,r[k]])),disputes:r.disputedReadings??[],reportPath:aiReportPath(lib.libraryId,id,r.contentDigest),reportTemplate:{...b.reportTemplate,reviewedDigest:r.contentDigest,profileId:'<registered default-tier profileId from docs/knowledge/releases/ai-reviewers.json (tier default: claude-opus-5-5 or claude-sonnet-5-5)>'}};
}
// Current lifecycle of one record: wording changes only through a contiguous chain of committed, rejection-motivated
// revisions; every decision is a committed report; publication follows the evaluator; source/rights stay unresolved.
function assertCurrentLifecycle(id){
 const r=p.records.find(x=>x.starId===id),c=canonical.records.find(x=>x.starId===id),chain=revisionChain(id),e=JSON.parse(t.aiLedger).entries.find(x=>x.starId===id);
 if(!chain.length)assert.deepEqual(r,c,id);
 else{
  assert.deepEqual(chain[0].base,identityOf(c),id);for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,id);
  assert.equal(r.editorialVersion,chain.at(-1).editorialVersion,id);
  for(const rev of chain){const rep=JSON.parse(t.reports[rev.motivatedBy.reportPath]);assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,rev.base.contentDigest,'rejected']);
   assert.ok(e.aiVerification.some(x=>x.reportPath===rev.motivatedBy.reportPath&&x.reviewedDigest===rev.base.contentDigest&&x.decision==='rejected'),id);}
 }
 assert.deepEqual(identityOf(e),identityOf(r),id);
 for(const x of e.aiVerification){const text=t.reports[x.reportPath];assert.equal(typeof text,'string',x.reportPath);assert.equal(sha256Hex(text),x.reportSha256,x.reportPath);
  const rep=JSON.parse(text);assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,x.reviewedDigest,x.decision]);assert.equal(x.reportPath,aiReportPath(lib.libraryId,id,x.reviewedDigest));}
 assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 const ev=current.evaluation.records.find(x=>x.starId===id),s=current.artifact.stars.find(x=>x.starId===id);
 if(ev.eligible){assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);assert.ok(e.aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===r.contentDigest),id);}
 else assert.deepEqual(s,{starId:id,publication:'withheld'});
 return ev;
}
// Exact handoff row: pre-revision identity, byte-exact private bundle, pre-review (undecided) verdict, no approval.
function assertHandoffRow(row){
 const c=canonical.records.find(x=>x.starId===row.starId),pre=preReviewEvaluation.records.find(x=>x.starId===row.starId);
 assert.deepEqual(identityOf(row),identityOf(c),row.starId);assert.equal(row.canonicalBundleSha256,sha256Hex(canonicalJson(intakeBundle(row.starId))),row.starId);
 assert.deepEqual(pre.reasons,['AI_NO_DECISION']);assert.deepEqual(pre.checks,{integrity:true,regression:true,aiVerification:false});assert.deepEqual(row.currentEvaluation,{reasons:pre.reasons,checks:pre.checks});
 const e=JSON.parse(preReviewInputs.aiLedger).entries.find(x=>x.starId===row.starId);assert.deepEqual(e.aiVerification,[]);assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
}
// Current private bundle binds the effective record and the evaluator's own verdict over committed decisions.
function assertCurrentBundle(id){
 const b=buildBundle('supporting',id,{root}),r=p.records.find(x=>x.starId===id),ev=assertCurrentLifecycle(id);
 for(const k of ['recordId','contentDigest','sourceRevision','editorialVersion'])assert.equal(b[k],r[k]);
 assert.deepEqual(b.currentEvaluation,{reasons:ev.reasons,checks:ev.checks});assert.equal(b.currentEvaluation.checks.integrity,true);assert.equal(b.currentEvaluation.checks.regression,true);
 return b;
}
const served=JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
const PRIVATE=/contentDigest|sourceRevision|editorialVersion|reviewer|reportPath|reportSha256|profileId|UNRESOLVED|sourceDefinition|docs\/knowledge|\.b3\/|[\u3400-\u9fff]/u;
// One HTTP response: exactly the committed artifact item (released public content + provenance, or metadata only).
async function assertServed(base,id,query){
 const response=await fetch(base+'/api/supporting-stars/'+id+query),body=await response.json(),item=served.stars.find(s=>s.starId===id);
 assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal(body.starId,id);
 assert.deepEqual(item,current.artifact.stars.find(s=>s.starId===id));assert.equal(body.publication.state,item.publication);
 if(item.publication==='released'){assert.deepEqual(Object.keys(body).sort(),['content','contentVersion','displayName','provenance','publication','schema','scope','starId']);assert.deepEqual(body.content,{sections:item.publicContent.sections,facts:item.publicContent.facts});assert.deepEqual(body.provenance,item.provenance);}
 else{assert.deepEqual(Object.keys(body).sort(),['displayName','publication','schema','scope','starId']);const text=JSON.stringify(body);for(const v of Object.values(p.records.find(r=>r.starId===id).editorial))for(const line of [].concat(v))if(typeof line==='string'&&line.length>20)assert.ok(!text.includes(line),id);}
 assert.doesNotMatch(JSON.stringify(body),PRIVATE);
}
const before=()=>{const b=structuredClone(canonical);b.records=b.records.slice(0,45);for(const k of Object.keys(b.sourceFiles))if(Object.hasOwn(d.sources,k)||k.startsWith('SC2-'))delete b.sourceFiles[k];return b;};
test('four scoped source successors preserve all45 earlier full records, sources, decisions and releases',()=>{
 assert.equal(t.revisionProblem,null);assert.deepEqual(primaryOf(p).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(p);assert.deepEqual(primaryOf(canonical).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(canonical);
 // Registration baseline: pre-revision records, sources and a decision-free ledger/artifact, byte-exact.
 assert.equal(sha256Hex(canonicalJson(canonical.records.slice(0,45))),baseline.recordsSha256);
 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,canonical.sourceFiles[k]])))),baseline.sourceFilesSha256);
 assert.equal(sha256Hex(canonicalJson(JSON.parse(preReviewInputs.aiLedger).entries.slice(0,45))),baseline.ledgerEntriesSha256);
 const a=deriveSupportingStarRelease(preReviewInputs).artifact;assert.equal(sha256Hex(canonicalJson(a.stars.slice(0,45))),baseline.artifactEntriesSha256);assert.ok(a.stars.every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,d)),{...canonical,records:canonical.records.slice(0,49),sourceFiles:Object.fromEntries(Object.entries(canonical.sourceFiles).filter(([k])=>!k.startsWith('SC2-')))});
});
test('each exact-current private input includes heading, full verse and natal prose, never an approval',()=>{
 for(const row of JSON.parse(read(dir+'handoff.json')).records){
  assertHandoffRow(row);const b=assertCurrentBundle(row.starId);
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.ok(b.citations.some(c=>c.startLine===1&&c.endLine===3&&c.lines.length===3));
 }
});
test('individual named UTF8 clauses stay distinct and Tân/Quý condition never becomes universal or executable',()=>{
 const [quan,phuong,long,phuc]=d.ids.map(id=>p.records.find(r=>r.starId===id));
 const expected={thien_quan:'其人貴顯可先知。',phuong_cac:'鳳閣戌上逆數子，遇至生年是吉神。',long_tri:'龍池起子順行辰，生年便是福元真，',thien_phuc:'辛癸逢蛇爵祿優。'};
 for(const r of [quan,phuong,long,phuc]){const th=r.themes[0],e=th.evidence[0],line=read(p.sourceFiles[e.source].path).split('\n')[1],span=th.subjectUtf8Span;assert.equal(Buffer.from(line).subarray(span.startByte,span.startByte+span.lengthBytes).toString(),expected[r.starId]);assert.deepEqual(r.aliases,[]);assert.deepEqual(r.attributes,{});assert.equal(r.classification.value,'unclassified');assert.equal(r.sourceEvidence.printEditionIdentification,'UNVERIFIED');assert.ok(r.excludedScopes.some(e=>e.kind==='T1_SHARED_GROUP_MEANINGS_NOT_DISTRIBUTED'));}
 assert.equal(phuc.themes[0].conditional,true);assert.deepEqual(phuc.conditions[0].birthYearStemTokens,['辛','癸']);assert.deepEqual(phuc.conditions[0].birthYearStemsVi,['Tân','Quý']);assert.equal(phuc.conditions[0].physicalBranchToken,'巳');assert.equal(phuc.conditions[0].notViewingYear,true);assert.equal(phuc.conditions[0].operandBinding,'NOT_EXECUTABLE');
 assert.ok(phuc.excludedScopes.some(e=>e.kind==='OTHER_EIGHT_STEMS_HAVE_PLACEMENT_BUT_NO_MEANING_CLAUSE_HERE'));assert.match(editorialText(phuc.editorial.conditionsVi),/Tân hoặc Quý/u);assert.match(canonical.records.find(r=>r.starId==='thien_phuc').editorial.conditionsVi,/Tân hoặc Quý/u);
});
test('missing, forged, changed source, widened condition or duplicate registration fails closed',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 const bad=read(d.path).replace('ENUMERATED_SOURCE_ALTERNATIVES','UNCONDITIONAL');assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('real HTTP serves only the committed release item; no private source, main-star alias or draft flags authorize content',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of d.ids){assertCurrentLifecycle(id);for(const q of ['', '?approved=1&includeDraft=true'])await assertServed(base,id,q);}
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const path of ['/api/supporting-stars/thien_phu','/api/stars/thien_phuc','/.b3/ai-review/supporting/thien_quan.json','/api/supporting-stars/annual_thien_quan'])assert.equal((await fetch(base+path)).status,404);
});
