// Pre-publication correction motivation (V3-CORR-01). In-memory only: the committed files are read, never written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs} from '../scripts/buildV3Release.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../src/knowledge/v3Release/v3Content.js';
import {applyV3Revisions,RECORDED_V3_CORRECTIONS,V3_CORRECTION_KIND} from '../src/knowledge/v3Release/v3Revisions.js';
import {aiReportPath} from '../src/knowledge/stars/aiReleasePolicy.js';
import {fixtureReview} from './fixtures/aiReleaseFixtures.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
// Same-ID source successors are skipped for this pre-revision read (as in v3Publication, #572): their ledger gate binds approvals to the
// successor's text-revision chain, which does not exist without the later revision files (the gate is covered by palaceSourceSuccessors).
const base=JSON.parse(readV3Inputs(V3_LIBRARY,root,{revisions:{},sourceSuccessors:[]}).packet);
const committed=readV3Inputs(V3_LIBRARY,root);
const VU='v3u-UDI6dnVfa2h1Yzp0aGllbl9kaToy',vu=base.records.find(r=>r.starId===VU);
const C=RECORDED_V3_CORRECTIONS['V3-CORR-01'];
const clone=x=>structuredClone(x);
const motivation=(id='V3-CORR-01')=>({kind:V3_CORRECTION_KIND,correctionId:id});
function revisionOf(record,{n=1,motivatedBy=motivation()}={}){
 const editorial=clone(record.editorialDefinition.editorial);editorial.cautionVi+=' Lời luận cần được đọc cùng nguồn.';
 return {starId:record.starId,baseDigest:record.contentDigest,revision:n,motivatedBy,editorial,
  sentenceMap:EDITORIAL_FIELDS.map(field=>({field,sha256:digestOf(editorial[field]),sourceIds:[]})),rationale:'SYNTHETIC FIXTURE: correction path.'};
}
const fileOf=revisions=>JSON.stringify({schema:'b3.v3-editorial-revisions/1',libraryId:V3_LIBRARY_ID,policy:'b3-release-policy/3',revisions});
const never=()=>{throw Error('rejection verifier must not be consulted');};
const apply=(revs,verifyCorrection=()=>true)=>applyV3Revisions(base,revs.map(r=>fileOf([r])),{},never,verifyCorrection);

test('the recorded correction binds the Vũ Khúc record and the exact base digest of the committed packet',()=>{
 assert.deepEqual(Object.keys(RECORDED_V3_CORRECTIONS),['V3-CORR-01','V3-CORR-02','V3-CORR-03','V3-CORR-04']);
 assert.equal(C.starId,VU);assert.equal(C.baseDigest,vu.contentDigest);
 assert.equal(C.baseDigest,'8eb8605e1f5c60d61f2319ef2d59843fd557dd63281a641c34c82fde27e9f538');
 assert.ok(Object.isFrozen(RECORDED_V3_CORRECTIONS)&&Object.isFrozen(C));
 assert.equal(C.recordedBy.kind,'ai-agent');assert.ok(!('addedBy' in C),'a correction never names a human author');
});

test('a correction-motivated revision applies, changes only that record and is not offered as a superseded digest',()=>{
 const applied=apply([revisionOf(vu)]);
 const next=applied.packet.records.find(r=>r.starId===VU);assert.notEqual(next.contentDigest,vu.contentDigest);
 assert.deepEqual(next.editorialDefinition.revision.motivatedBy,motivation());
 for(const r of base.records.filter(r=>r.starId!==VU))assert.equal(applied.packet.records.find(x=>x.starId===r.starId).contentDigest,r.contentDigest);
 assert.equal(applied.superseded.size,0);assert.equal(applied.supersededByRecord.size,0);
});

test('a correction is refused for another record, another base, an unknown id, a malformed motivation or a second use',()=>{
 const other=base.records.find(r=>r.starId!==VU);
 assert.throws(()=>apply([revisionOf(other)]),/V3_REVISION_CORRECTION_MISMATCH/);
 assert.throws(()=>apply([revisionOf(vu,{motivatedBy:motivation('V3-CORR-99')})]),/V3_REVISION_CORRECTION_UNKNOWN/);
 for(const m of [{kind:'rejection',correctionId:'V3-CORR-01'},{kind:V3_CORRECTION_KIND},{kind:V3_CORRECTION_KIND,correctionId:'V3-CORR-01',extra:1},{kind:V3_CORRECTION_KIND,correctionId:'__proto__'},[]])
  assert.throws(()=>apply([revisionOf(vu,{motivatedBy:m})]),/V3_REVISION_CORRECTION_UNKNOWN/);
 // A second revision cannot reuse the correction (it would also no longer match the moved base digest).
 const first=revisionOf(vu),after=apply([first]).packet.records.find(r=>r.starId===VU);
 assert.throws(()=>apply([first,revisionOf(after,{n:2})]),/V3_REVISION_CORRECTION_MISMATCH/);
});

test('a correction is refused unless the ledger verifier confirms no decision exists for the base digest',()=>{
 for(const verify of [()=>false,undefined,()=>'yes',()=>1])assert.throws(()=>applyV3Revisions(base,[fileOf([revisionOf(vu)])],{},never,verify),/V3_REVISION_CORRECTION_BASE_REVIEWED/);
 let seen=null;apply([revisionOf(vu)],(digest,starId)=>{seen=[digest,starId];return true;});assert.deepEqual(seen,[C.baseDigest,VU]);
});

test('the build refuses the committed correction once ANY decision or report exists for the base digest',()=>{
 assert.equal(committed.revisionProblem,null);
 const ledger=JSON.parse(committed.aiLedger),entry=ledger.entries.find(e=>e.starId===VU);
 for(const decision of ['approved','rejected']){
  const r=fixtureReview(V3_LIBRARY_ID,VU,C.baseDigest,{decision});
  const l=clone(ledger);l.entries.find(e=>e.starId===VU).aiVerification=[...entry.aiVerification,r.decision];
  const x=readV3Inputs(V3_LIBRARY,root,{reports:{...committed.reports,[r.path]:r.text},read:p=>p===V3_LIBRARY.paths.aiLedger?JSON.stringify(l):readV3InputsText(p)});
  assert.equal(x.revisionProblem,'V3_REVISION_CORRECTION_BASE_REVIEWED',decision);assert.equal(x.packet,'{}');
 }
 // An uncommitted report file at the base report path is refused as well.
 const r=fixtureReview(V3_LIBRARY_ID,VU,C.baseDigest,{decision:'approved'});assert.equal(r.path,aiReportPath(V3_LIBRARY_ID,VU,C.baseDigest));
 assert.equal(readV3Inputs(V3_LIBRARY,root,{reports:{...committed.reports,[r.path]:r.text}}).revisionProblem,'V3_REVISION_CORRECTION_BASE_REVIEWED');
 // An unreadable ledger refuses the correction (fail closed).
 assert.ok(readV3Inputs(V3_LIBRARY,root,{read:p=>p===V3_LIBRARY.paths.aiLedger?'{':readV3InputsText(p)}).revisionProblem);
});

test('the rejection path is unchanged: a report-path motivation still needs a recorded rejection',()=>{
 const rejected=fixtureReview(V3_LIBRARY_ID,VU,vu.contentDigest,{decision:'rejected'});
 const rev=revisionOf(vu,{motivatedBy:rejected.path});
 assert.throws(()=>applyV3Revisions(base,[fileOf([rev])],{[rejected.path]:rejected.text},()=>false,()=>true),/V3_REVISION_UNREGISTERED_REPORT/);
 const ok=applyV3Revisions(base,[fileOf([rev])],{[rejected.path]:rejected.text},()=>true,()=>false);
 assert.deepEqual([...ok.supersededByRecord.get(VU)],[vu.contentDigest]);
});

function readV3InputsText(p){try{return fs.readFileSync(path.join(root,p),'utf8').replaceAll('\r\n','\n');}catch{return null;}}
