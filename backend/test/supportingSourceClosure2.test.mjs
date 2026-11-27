import {CANONICAL_SUPPORTING_STAR_IDS} from '../src/knowledge/stars/supportingStarContent.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readSupportingInputs,deriveSupportingStarRelease,LIBRARIES,syncAiLedger,servedResultOf} from '../scripts/buildStarRelease.mjs';
import {canonicalJson,sha256Hex} from '../src/knowledge/stars/starContent.js';
import {SUPPORTING_SOURCE_CLOSURE_2 as d} from '../src/knowledge/stars/supportingRegistrations.js';
import {appendPreparedSupportingCohort} from '../src/knowledge/stars/supportingPreparedCohort.js';
import {buildBundle} from '../../scripts/release/prepare-ai-review.mjs';
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import {effectiveLibraryText,applyRecordRevisions,revisionFileNumber} from '../src/knowledge/stars/recordRevisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {createApp} from '../src/app.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),read=p=>fs.readFileSync(root+p,'utf8').replace(/\r\n/g,'\n');
const dir='docs/engineering/release-preparation/supporting-source-closure-2/';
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
// A revision is motivated by a committed rejection of its base digest: the ledger-recorded rejection it cites, or (only
// for a post-release correction of an approved digest, e.g. REVISIONS-11) the ledger-recorded approval it cites plus a
// committed, sha256-pinned rejection of that exact base digest listed as unrecorded (reports are never rewritten, so a
// post-release rejection of an approved digest is committed beside the ledger and never counts as a ledger decision).
const UNRECORDED_REVIEWS=JSON.parse(read('docs/engineering/release-preparation/supporting-release-audit/unrecorded-reviews/INDEX.json')).reports;
function assertRejectionMotivated(rev,entry,id){
 const m=rev.motivatedBy,text=t.reports[m.reportPath];assert.equal(typeof text,'string',m.reportPath);const rep=JSON.parse(text);
 assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,rev.base.contentDigest,m.decision],id);
 assert.ok(entry.aiVerification.some(x=>x.reportPath===m.reportPath&&x.reviewedDigest===rev.base.contentDigest&&x.decision===m.decision),id);
 if(m.decision==='rejected')return;
 assert.equal(m.decision,'approved',id);
 const post=UNRECORDED_REVIEWS.filter(u=>u.record===rev.base.recordId&&u.starId===id&&u.reviewedDigest===rev.base.contentDigest&&u.decision==='rejected'&&u.recordedInLedger===false);
 assert.ok(post.length>0,id+': an approval-motivated revision needs a committed post-release rejection of its base digest');
 for(const u of post){const t=read(u.file);assert.equal(sha256Hex(t),u.lfSha256,u.file);const r=JSON.parse(t);assert.deepEqual([r.libraryId,r.starId,r.reviewedDigest,r.decision],['supporting-stars-v1',id,rev.base.contentDigest,'rejected'],u.file);}
}
// Current lifecycle of one record: wording changes only through a contiguous chain of committed, rejection-motivated
// revisions; every decision is a committed report; publication follows the evaluator; source/rights stay unresolved.
// Keyed by record (the star's primary record by default); revisions target primary records only.
function assertCurrentLifecycle(id,r=p.records.find(x=>x.starId===id&&isPrimary(x))){
 const c=canonical.records.find(x=>x.recordId===r.recordId),chain=isPrimary(r)?revisionChain(id):[],e=JSON.parse(t.aiLedger).entries.find(x=>x.recordId===r.recordId);
 if(!chain.length)assert.deepEqual(r,c,id);
 else{
  assert.deepEqual(chain[0].base,identityOf(c),id);for(let i=1;i<chain.length;i++)assert.equal(chain[i].base.editorialVersion,chain[i-1].editorialVersion,id);
  assert.equal(r.editorialVersion,chain.at(-1).editorialVersion,id);
  for(const rev of chain)assertRejectionMotivated(rev,e,id);
 }
 assert.deepEqual(identityOf(e),identityOf(r),id);
 for(const x of e.aiVerification){const text=t.reports[x.reportPath];assert.equal(typeof text,'string',x.reportPath);assert.equal(sha256Hex(text),x.reportSha256,x.reportPath);
  const rep=JSON.parse(text);assert.deepEqual([rep.starId,rep.reviewedDigest,rep.decision],[id,x.reviewedDigest,x.decision]);assert.equal(x.reportPath,aiReportPath(lib.libraryId,id,x.reviewedDigest));}
 assert.deepEqual(e.sourceAuthentication,{status:'UNRESOLVED'});assert.deepEqual(e.rights,{status:'UNRESOLVED'});
 const ev=current.evaluation.records.find(x=>x.recordKey===lib.evaluator.recordKeyOf(r)),s=current.artifact.stars.find(x=>x.starId===id),served=servedResultOf(current.evaluation.records,id);
 // A star is served from its only eligible record; an ineligible record is never served, though another record of the same star may be.
 if(served&&!ev.eligible){assert.notEqual(served.recordKey,ev.recordKey,id);assert.equal(s.publication,'released');assert.equal(s.contentDigest,served.contentDigest);assert.notEqual(s.contentDigest,r.contentDigest);}
 else if(ev.eligible){assert.equal(served,ev,id);assert.equal(s.publication,'released');assert.equal(s.contentDigest,r.contentDigest);assert.deepEqual(s.publicContent,r.publicContent);assert.ok(e.aiVerification.some(x=>x.decision==='approved'&&x.reviewedDigest===r.contentDigest),id);}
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
const before=()=>{const b=structuredClone(p);b.records=b.records.slice(0,49);for(const k of Object.keys(d.sources))delete b.sourceFiles[k];return b;};
test('two source-scoped successors preserve all49 earlier full records, source definitions, decisions and releases',()=>{
 assert.equal(t.revisionProblem,null);assert.deepEqual(primaryOf(p).map(r=>r.starId),CANONICAL_SUPPORTING_STAR_IDS);assertOnlySecondaryLast(p);
 // Keep the historical checksum intact. Remove only the separately registered R7
 // successor in memory, prove the old49-record baseline, then replay that exact
 // rejection-motivated successor to account for the current wording identities.
 const r7Path='docs/knowledge/releases/supporting-stars-v1/revisions/REVISIONS-7.json';
 const r7=JSON.parse(t.revisions[r7Path]);assert.deepEqual(r7.revisions.map(r=>r.starId),['thien_tai','giai_than']);
 const ordered=Object.entries(t.revisions).sort(([a],[b])=>revisionFileNumber(a)-revisionFileNumber(b));
 const earlier=ordered.filter(([path])=>revisionFileNumber(path)<revisionFileNumber(r7Path)).map(([,text])=>text);
 const later=ordered.filter(([path])=>revisionFileNumber(path)>revisionFileNumber(r7Path));
 const priorText=effectiveLibraryText(canonicalText,earlier,{reports:t.reports});
 const prior=JSON.parse(priorText);
 assert.equal(sha256Hex(canonicalJson(prior.records.slice(0,49))),baseline.recordsSha256);
 const replay=applyRecordRevisions(priorText,t.revisions[r7Path],{reports:t.reports});
 assert.equal(replay.reason,undefined,replay.detail);const afterR7=JSON.parse(replay.text);
 // Revisions committed after this registration (rejection-motivated, separately reviewed) account for the rest.
 assert.deepEqual(JSON.parse(effectiveLibraryText(replay.text,later.map(([,text])=>text),{reports:t.reports})),p);
 const ledger=JSON.parse(t.aiLedger),oldLedger=structuredClone(ledger.entries.slice(0,49));
 for(const revision of r7.revisions){
  const old=prior.records.find(r=>r.starId===revision.starId),revised=afterR7.records.find(r=>r.starId===revision.starId);
  const report=JSON.parse(t.reports[revision.motivatedBy.reportPath]);
  assert.equal(report.starId,old.starId);assert.equal(report.reviewedDigest,old.contentDigest);assert.equal(report.decision,'rejected');
  for(const key of Object.keys(old).filter(k=>!['editorial','editorialVersion','sourceRevision','publicContent','contentDigest'].includes(k)))assert.deepEqual(revised[key],old[key],old.starId+':'+key);
  const entry=oldLedger.find(e=>e.starId===old.starId);
  assert.ok(entry.aiVerification.some(d=>d.reportPath===revision.motivatedBy.reportPath&&d.reviewedDigest===old.contentDigest&&d.decision==='rejected'));
  // Any review of the revised digest postdates the revision and is a committed report (checked by assertCurrentLifecycle).
  entry.aiVerification=entry.aiVerification.filter(d=>d.reviewedDigest!==revised.contentDigest);
  // Restore only the three identity fields R7 changes. Every historical decision,
  // source/rights status and unrelated ledger entry remains under the old pin.
  for(const key of ['contentDigest','sourceRevision','editorialVersion'])entry[key]=revision.base[key];
 }
 // Records revised after R7 were registered undecided: restore their pinned identity and drop the genuine review
 // history that begins with the rejection motivating their first later revision.
 const laterRevisions=later.flatMap(([,text])=>JSON.parse(text).revisions);
 for(const entry of oldLedger){
  const first=laterRevisions.find(r=>r.starId===entry.starId);if(!first)continue;
  const i=entry.aiVerification.findIndex(x=>x.reportPath===first.motivatedBy.reportPath&&x.reviewedDigest===first.base.contentDigest&&x.decision==='rejected');
  assert.ok(i>=0,entry.starId);entry.aiVerification=entry.aiVerification.slice(0,i);
  for(const key of ['contentDigest','sourceRevision','editorialVersion'])entry[key]=first.base[key];
 }

 assert.equal(sha256Hex(canonicalJson(Object.fromEntries(baseline.sourceKeys.map(k=>[k,p.sourceFiles[k]])))),baseline.sourceFilesSha256);
 assert.equal(sha256Hex(canonicalJson(oldLedger)),baseline.ledgerEntriesSha256);
 // Registration-time artifact: the R7 packet with the restored ledger (later entries undecided), byte-exact.
 const afterR7Entries=syncAiLedger(LIBRARIES.supportingStarsV1,replay.text,null).entries;
 const registrationLedger={...ledger,entries:[...oldLedger,...afterR7Entries.slice(49)]};
 const a=deriveSupportingStarRelease({...t,packet:replay.text,aiLedger:JSON.stringify(registrationLedger)}).artifact;
 assert.equal(sha256Hex(canonicalJson(a.stars.slice(0,49))),baseline.artifactEntriesSha256);assert.equal(a.stars.slice(0,49).filter(r=>r.publication==='released').length,baseline.released);
 assert.ok(a.stars.slice(49,51).every(r=>r.publication==='withheld'&&!Object.hasOwn(r,'publicContent')));
 // Current lifecycle: every record's wording, decisions and publication follow committed revisions, reports and the evaluator.
 for(const r of p.records)assertCurrentLifecycle(r.starId,r);
 // The cohort registers the pre-revision records; their later wording comes only from committed revisions (above).
 assert.deepEqual(JSON.parse(appendPreparedSupportingCohort(before(),read,d)),{...p,records:[...p.records.slice(0,49),...canonical.records.slice(49,51)]});
});
test('exact-current private bundles retain complete source sections and require genuine review',()=>{
 for(const row of JSON.parse(read(dir+'handoff.json')).records){
  assertHandoffRow(row);const b=assertCurrentBundle(row.starId);
  assert.ok(b.citations.every(c=>c.lfSha256Matches===true&&!c.unavailable));assert.ok(b.citations.some(c=>c.startLine===1&&c.endLine===(row.starId==='thien_khong'?4:3)));
 }
});
test('Thiên Không natal-year identity never aliases hour-based Địa Không or executes compound/cohost prose',()=>{
 const r=p.records.find(r=>r.starId==='thien_khong'),earth=p.records.find(r=>r.starId==='dia_khong');assert.equal(r.nameHan,'天空');assert.equal(earth.nameHan,'地空');assert.deepEqual(r.aliases,[]);assert.deepEqual(r.attributes,{});assert.equal(r.placement.driver,'BIRTH_YEAR_BRANCH');assert.equal(r.placement.formulaChanged,false);
 assert.deepEqual(r.conditions.map(c=>c.samePalaceCohostSourceName),['Đào','Hồng']);assert.ok(r.conditions.every(c=>c.functionalPalaceVi==='Mệnh'&&c.operandBinding==='NOT_EXECUTABLE'));
 // Registered wording, then the reviewed successor wording: both keep the adverse and favourable readings.
 const c=canonical.records.find(x=>x.starId==='thien_khong');assert.match(c.editorial.unfavourableVi,/nhưng chẳng làm nên việc gì/);assert.match(c.editorial.unfavourableVi,/xảo trá cùng đa mưu, túc trí/);assert.match(c.editorial.favourableVi,/ẩn dật, tu hành/);
 const adverse=editorialText(r.editorial.unfavourableVi);assert.match(adverse,/nhưng chẳng làm nên việc gì/);assert.match(adverse,/xảo trá/);assert.match(adverse,/đa mưu, túc trí/);assert.match(editorialText(r.editorial.favourableVi),/ẩn dật, tu hành/);
 assert.ok(r.excludedScopes.some(e=>e.kind==='QUANJI_ERZHU_LUC_TON_COMPOUND_NOT_INTERPRETED'));assert.match(read(d.sources['SC2-T1-KHONG']),/tọa chủ/);
});
test('Đào Hoa individually attributed predicates retain exact birth-year alternatives, physical branches and terse scope',()=>{
 const r=p.records.find(r=>r.starId==='dao_hoa');assert.equal(r.nameHan,'桃花殺');assert.deepEqual(r.aliases,[]);assert.equal(r.conditions.length,2);
 assert.deepEqual(r.conditions.map(c=>[c.birthYearBranchTokens,c.physicalBranchToken]),[[['申','子','辰'],'酉'],[['亥','卯','未'],'子']]);
 for(const [i,clause]of ['申子辰雞亂人倫','亥卯未鼠當頭忌'].entries()){const th=r.themes[i],span=th.subjectUtf8Span,line=read(d.sources['SC2-Q-DAO']).split('\n')[1];assert.equal(Buffer.from(line).subarray(span.startByte,span.startByte+span.lengthBytes).toString(),clause);assert.equal(th.conditional,true);assert.equal(th.polarity,'unfavourable');const c=r.conditions[i];assert.equal(c.notDayBranch,true);assert.equal(c.notViewingYear,true);assert.equal(c.notFunctionalPalace,true);assert.equal(c.operandBinding,'NOT_EXECUTABLE');}
 assert.ok(r.excludedScopes.some(e=>e.kind==='OTHER_SIX_YEAR_BRANCHES_PLACEMENT_ONLY_NO_MEANING_HERE'));const c=canonical.records.find(x=>x.starId==='dao_hoa');assert.match(c.editorial.unfavourableVi,/chỉ dùng lời kỵ, không nói rõ sự việc/);
 const adverse=editorialText(r.editorial.unfavourableVi);assert.match(adverse,/loạn nhân luân/);assert.match(adverse,/không nói rõ kỵ việc gì/);
});
test('missing or changed source, wrong identity, widening conditional clauses and duplicate registration fail closed',()=>{
 for(const path of [d.path,...new Set(Object.values(d.sources))])for(const value of [null,read(path)+'changed'])assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===path?value:read(f),d),/REGISTRATION_PIN|SOURCE_PIN/);
 for(const [from,to]of [['BIRTH_YEAR_BRANCH','BIRTH_HOUR_BRANCH'],['NOT_EXECUTABLE','APPLIES'],['亂人倫','吉利'],['dao_hoa','hong_loan']]){const bad=read(d.path).replace(from,to);assert.throws(()=>appendPreparedSupportingCohort(before(),f=>f===d.path?bad:read(f),d),/REGISTRATION_PIN/);}
 assert.throws(()=>appendPreparedSupportingCohort(p,read,d),/SOURCE_COLLISION|IDENTITY/);
});
test('real canonical HTTP and query flags serve only the committed release item; private sources and annual aliases stay inaccessible',async task=>{
 const server=createApp().listen(0,'127.0.0.1');await new Promise((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject);});task.after(()=>new Promise(resolve=>server.close(resolve)));const base=`http://127.0.0.1:${server.address().port}`;
 for(const id of d.ids){assertCurrentLifecycle(id);for(const q of ['', '?approved=1&includeDraft=true'])await assertServed(base,id,q);}
 for(const path of [d.path,...new Set(Object.values(d.sources))])assert.equal((await fetch(base+'/'+path)).status,404);
 for(const path of ['/api/supporting-stars/annual_thien_khong','/api/supporting-stars/annual_dao_hoa','/.b3/ai-review/supporting/dao_hoa.json'])assert.equal((await fetch(base+path)).status,404);
});
