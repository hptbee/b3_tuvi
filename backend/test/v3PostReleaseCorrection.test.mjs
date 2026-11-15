// Post-release correction path (RECORDED_V3_QA_FINDINGS, AI-QA-POST-RELEASE-01). In-memory only: committed files are read, never written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../src/knowledge/v3Release/v3Content.js';
import {applyV3Revisions,RECORDED_V3_CORRECTIONS,RECORDED_V3_QA_FINDINGS,V3_POST_RELEASE_KIND,qaFindingProblem,qaFindingsFor,qaFindingReportPath} from '../src/knowledge/v3Release/v3Revisions.js';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {QA_FINDING_OPEN} from '../src/knowledge/v3Release/v3Policy.js';
import {revisionFileNumber} from '../src/knowledge/stars/recordRevisions.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
// The packet before any post-release correction: every committed revision file numbered below the first one that cites a
// QA finding (revision files must stay numbered without a gap, so later files are left out too).
const committedRevs=readV3Inputs(V3_LIBRARY,root).revisions;
const firstQa=Math.min(...Object.entries(committedRevs).filter(([,t])=>t.includes('"post_release_correction"')).map(([p])=>revisionFileNumber(p.split('/').pop())));
const preQa=Object.fromEntries(Object.entries(committedRevs).filter(([p])=>revisionFileNumber(p.split('/').pop())<firstQa));
// Same-ID source successors are skipped for this pre-revision read (as in v3Publication, #572): their ledger gate binds approvals to the
// successor's text-revision chain, which does not exist without the later revision files (the gate is covered by palaceSourceSuccessors).
const preQaInputs=readV3Inputs(V3_LIBRARY,root,{revisions:preQa,sourceSuccessors:[]});
assert.equal(preQaInputs.revisionProblem,null,'the pre-QA revision files are numbered without a gap');
const base=JSON.parse(preQaInputs.packet);
const lf=p=>fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');
const reports=Object.fromEntries(Object.values(RECORDED_V3_QA_FINDINGS).map(e=>[e.reportPath,lf(e.reportPath)]));
const DT='v3u-UDI6dGhpZW5fdHVvbmc6ZGllbl90cmFjaDox',dt=base.records.find(r=>r.starId===DT);
const mot=(id='V3-QA-01')=>({kind:V3_POST_RELEASE_KIND,findingId:id});
function revisionOf(record,{n=1,motivatedBy=mot()}={}){
 const editorial=structuredClone(record.editorialDefinition.editorial);editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 return {starId:record.starId,baseDigest:record.contentDigest,revision:n,motivatedBy,editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC FIXTURE: post-release correction.'};
}
const fileOf=revs=>JSON.stringify({schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions:revs});
const never=()=>{throw Error('rejection verifier must not be consulted');};
const apply=(revs,reps=reports,has=()=>true)=>applyV3Revisions(base,[fileOf(revs)],reps,never,never,has);

test('each listed QA finding binds its own record, digest, report path and committed report bytes',()=>{
 assert.ok(Object.isFrozen(RECORDED_V3_QA_FINDINGS));
 for(const [id,e] of Object.entries(RECORDED_V3_QA_FINDINGS)){
  assert.equal(e.reportPath,qaFindingReportPath(e.starId,e.reviewedDigest));
  assert.equal(base.records.find(r=>r.starId===e.starId).contentDigest,e.reviewedDigest,`${id} binds the base digest`);
  assert.equal(qaFindingProblem(id,reports),null,id);
  assert.equal(e.recordedBy.kind,'ai-agent');
  const r=JSON.parse(reports[e.reportPath]);assert.equal(r.verdict,'defect_confirmed');assert.equal(r.reviewer.kind,'ai-agent');
 }
});

test('a finding-motivated revision applies even though the base digest is approved, and changes the digest',()=>{
 const next=apply([revisionOf(dt)]).packet.records.find(r=>r.starId===DT);
 assert.notEqual(next.contentDigest,dt.contentDigest);
 assert.deepEqual(next.editorialDefinition.revision.motivatedBy,mot());
});

test('the path cannot be used without a recorded, matching QA finding',()=>{
 assert.throws(()=>apply([revisionOf(dt,{motivatedBy:mot('V3-QA-99')})]),/V3_QA_FINDING_UNKNOWN/);
 assert.throws(()=>apply([revisionOf(dt)],{}),/V3_QA_FINDING_REPORT_MISSING/);
 const p=RECORDED_V3_QA_FINDINGS['V3-QA-01'].reportPath;
 assert.throws(()=>apply([revisionOf(dt)],{...reports,[p]:reports[p].replace('defect_confirmed','defect_not_confirmed')}),/V3_QA_FINDING_REPORT_MISMATCH/);
 // A base digest without a recorded decision is refused (that is the pre-publication path).
 assert.throws(()=>apply([revisionOf(dt)],reports,()=>false),/V3_QA_FINDING_BASE_UNREVIEWED/);
 // A finding of another record, or reuse of one finding, is refused.
 assert.throws(()=>apply([revisionOf(dt,{motivatedBy:mot('V3-QA-02')})]),/V3_QA_FINDING_MISMATCH/);
 const r1=revisionOf(dt),next=apply([r1]).packet.records.find(r=>r.starId===DT);
 assert.throws(()=>apply([r1,{...revisionOf(next,{n:2}),baseDigest:next.contentDigest}]),/V3_QA_FINDING_MISMATCH/);
 // Extra keys in motivatedBy are not the post-release kind.
 assert.throws(()=>apply([revisionOf(dt,{motivatedBy:{...mot(),correctionId:'V3-CORR-02'}})]),/V3_REVISION_CORRECTION_UNKNOWN/);
});

test('a listed finding withholds its digest (fail closed) and nothing else',()=>{
 const pre=readV3Inputs(V3_LIBRARY,root,{revisions:preQa,sourceSuccessors:[]}); // pre-revision read without source successors (see above)
 // The ledger as it stood before the corrected digests were reviewed: drop decisions bound to a corrected digest.
 const synced=syncAiLedger(V3_LIBRARY,pre.packet,pre.aiLedger),found=new Map(Object.values(RECORDED_V3_QA_FINDINGS).map(e=>[e.starId,e.reviewedDigest]));
 for(const entry of synced.entries)if(found.has(entry.starId)){const i=entry.aiVerification.findLastIndex(d=>d.reviewedDigest===found.get(entry.starId));entry.aiVerification=entry.aiVerification.slice(0,i+1);}
 const inputs={...pre,aiLedger:serialize(synced)};
 const {evaluation}=deriveV3Release(inputs);
 for(const e of Object.values(RECORDED_V3_QA_FINDINGS)){
  const r=evaluation.records.find(x=>x.starId===e.starId);assert.equal(r.eligible,false);
  assert.deepEqual(qaFindingsFor(e.starId,e.reviewedDigest).length,1);
 }
 assert.deepEqual(evaluation.records.find(x=>x.starId===DT).reasons,[QA_FINDING_OPEN]);
 assert.deepEqual(qaFindingsFor(DT,'0'.repeat(64)),[]);
});

test('no approval carries to a corrected digest: a committed release of it needs its own ledger decision',()=>{
 const inputs=readV3Inputs(V3_LIBRARY,root),{evaluation}=deriveV3Release(inputs);const ledger=JSON.parse(inputs.aiLedger);
 for(const e of Object.values(RECORDED_V3_QA_FINDINGS)){
  const cur=JSON.parse(inputs.packet).records.find(r=>r.starId===e.starId);assert.notEqual(cur.contentDigest,e.reviewedDigest);
  const decisions=ledger.entries.find(x=>x.starId===e.starId).aiVerification;
  const released=evaluation.records.find(x=>x.starId===e.starId).eligible;
  assert.equal(released,decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===cur.contentDigest));
 }
});

// H-D: a post-release correction may add a decision-mandated J2 single-line locator (addedSourceRefs), stored under the revision.
import {createHash} from 'node:crypto';
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2P='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const readSource=p=>lf(p);
const j2Ref=(n,over={})=>{const t=lf(J2P),line=t.split('\n')[n-1];
 return {id:`J2-${n}`,path:J2P,startLine:n,endLine:n,sha256:sha(line),fullFileSha256:sha(t),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:line,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',...over};};
const withAdded=(record,refs,motivatedBy=mot(),cite=refs.map(r=>r.id))=>{const r=revisionOf(record,{motivatedBy});
 r.sentenceMap=r.sentenceMap.map(m=>m.field==='relationNoticeVi'?{...m,sourceIds:cite}:m);return {...r,addedSourceRefs:refs};};
const applyAdded=(revs,read=readSource,reps=reports)=>applyV3Revisions(base,[fileOf(revs)],reps,never,never,()=>true,read);

test('J2:604 has the line sha256 that the Tử Tức correction binds, in the same file as the records\' own J2 refs',()=>{
 assert.equal(j2Ref(604).sha256,'fc3af239638eb0a3fd0b7d0ca7734b432325b2cf95fc7c0e88f425e31c81b12d');
 assert.equal(j2Ref(604).fullFileSha256,dt.definition.lineage.sourceRefs.find(s=>s.id==='J2-766').fullFileSha256);
});

test('a revision without addedSourceRefs emits no such field (existing revision digests stay byte-identical)',()=>{
 const plain=apply([revisionOf(dt)]).packet.records.find(r=>r.starId===DT);
 assert.equal(Object.hasOwn(plain.editorialDefinition.revision,'addedSourceRefs'),false);
});

test('a recorded finding whose report names an uncited J2 locator may add it; it is stored under the revision only',t=>{
 // Runs once such a finding is recorded (the J2:604 Tử Tức findings); the committed findings before them name no uncited locator.
 const cases=Object.entries(RECORDED_V3_QA_FINDINGS).flatMap(([id,e])=>{
  const rec=base.records.find(r=>r.starId===e.starId),own=rec.definition.lineage.sourceRefs.filter(s=>/^J2-\d+$/.test(s.id)&&s.path===J2P);
  if(!own.length)return [];
  const named=[...new Set([...reports[e.reportPath].matchAll(/J2[:-]([0-9]+)(?![0-9])/gu)].map(m=>Number(m[1])))];
  return named.filter(n=>!own.some(s=>s.startLine===n)).map(n=>({id,rec,n}));
 });
 if(!cases.length){t.skip('no recorded finding names an uncited J2 locator yet');return;}
 const {id,rec,n}=cases[0];
 const next=applyAdded([withAdded(rec,[j2Ref(n)],mot(id))]).packet.records.find(r=>r.starId===rec.starId);
 assert.deepEqual(next.editorialDefinition.revision.addedSourceRefs,[j2Ref(n)]);
 assert.deepEqual(next.definition,rec.definition,'the definition (and sourceRevision) is unchanged');
 assert.equal(next.sourceRevision,rec.sourceRevision);
 assert.ok(next.editorialDefinition.sentenceMap.find(m=>m.field==='relationNoticeVi').sourceIds.includes(`J2-${n}`));
 assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n)],mot(id))],undefined),/V3_REVISION_SOURCE_ADDITION_INVALID/,'unverifiable without the source bytes');
 assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n)],mot(id))],p=>`${lf(p)}x`),/V3_REVISION_SOURCE_ADDITION_INVALID/,'source bytes must hash to fullFileSha256');
});

test('the sentence map may not cite a locator that neither the definition nor the revision adds',()=>{
 const r=withAdded(dt,[j2Ref(604)]);delete r.addedSourceRefs;
 assert.throws(()=>apply([r]),/V3_REVISION_SENTENCE_MAP_INVALID/);
});

test('addedSourceRefs is refused on any other motivation',()=>{
 const raw=readV3Inputs(V3_LIBRARY,root).derivation.packet;
 const rec=raw.records.find(r=>r.starId===RECORDED_V3_CORRECTIONS['V3-CORR-02'].starId);
 const rev=withAdded(rec,[j2Ref(766)],{kind:'pre_publication_correction',correctionId:'V3-CORR-02'});
 assert.throws(()=>applyV3Revisions(raw,[fileOf([rev])],{},never,()=>true,()=>true,readSource),/V3_REVISION_SOURCE_ADDITION_NOT_ALLOWED/);
});

test('a malformed, already cited or unnamed added locator is refused',()=>{
 const bad=[
  [j2Ref(604,{sha256:'0'.repeat(64)})],[j2Ref(604,{original:'x'})],[j2Ref(604,{id:'J2-605'})],[j2Ref(604,{endLine:605})],
  [j2Ref(604,{path:'docs/other.txt'})],[j2Ref(604,{fullFileSha256:'0'.repeat(64)})],[j2Ref(604,{hashMethod:'FULL_FILE_BYTES'})],
  [j2Ref(604,{sourceAuthentication:'VERIFIED'})],[j2Ref(604,{rights:'CLEARED'})],[{...j2Ref(604),extra:1}],
  [j2Ref(766)], // already cited by the definition
  [j2Ref(604)], // not named in the V3-QA-01 report
  [j2Ref(766),j2Ref(766)],[],Array.from({length:9},(_,i)=>j2Ref(600+i))];
 for(const refs of bad)assert.throws(()=>applyAdded([withAdded(dt,refs,mot(),[])]),/V3_REVISION_SOURCE_ADDITION_INVALID/,JSON.stringify(refs).slice(0,80));
 assert.throws(()=>applyAdded([{...withAdded(dt,[j2Ref(604)],mot(),[]),addedSourceRefs:'J2-604'}]),/V3_REVISION_SOURCE_ADDITION_INVALID/);
});
