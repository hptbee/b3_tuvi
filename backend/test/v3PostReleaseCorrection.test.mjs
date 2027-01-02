// Post-release correction path (RECORDED_V3_QA_FINDINGS, AI-QA-POST-RELEASE-01). In-memory only: committed files are read, never written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {V3_LIBRARY,readV3Inputs,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {V3_LIBRARY_ID,EDITORIAL_FIELDS,digestOf} from '../src/knowledge/v3Release/v3Content.js';
import {applyV3Revisions,RECORDED_V3_CORRECTIONS,RECORDED_V3_QA_FINDINGS,DECISION_REQUIRED_SOURCE_REFS,reportBindsSourceRef,genesisListsDecision,AUTHORITY_V2_GENESIS_PATH,V3_POST_RELEASE_KIND,qaFindingProblem,qaFindingsFor,qaFindingReportPath} from '../src/knowledge/v3Release/v3Revisions.js';
import {syncAiLedger,serialize} from '../scripts/buildStarRelease.mjs';
import {QA_FINDING_OPEN,CO1_NONNET_SUCCESSOR_RETIRED} from '../src/knowledge/v3Release/v3Policy.js';
import {revisionFileNumber,REVISION_FILE} from '../src/knowledge/stars/recordRevisions.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
// The packet before any post-release correction: every committed revision file numbered below the first one that cites a
// QA finding (revision files must stay numbered without a gap, so later files are left out too).
const revDir=path.join(root,V3_LIBRARY.revisionsDir);
const committedRevs=Object.fromEntries(fs.readdirSync(revDir).filter(f=>REVISION_FILE.test(f))
 .sort((a,b)=>revisionFileNumber(a)-revisionFileNumber(b))
 .map(f=>[`${V3_LIBRARY.revisionsDir}/${f}`,fs.readFileSync(path.join(revDir,f),'utf8').replaceAll('\r\n','\n')]));
const firstQa=Math.min(...Object.entries(committedRevs).filter(([,t])=>t.includes('"post_release_correction"')).map(([p])=>revisionFileNumber(p.split('/').pop())));
const revsBelow=n=>Object.fromEntries(Object.entries(committedRevs).filter(([p])=>revisionFileNumber(p.split('/').pop())<n));
const preQa=revsBelow(firstQa);
// Same-ID source successors are skipped for pre-Wave-7.6 reads (n <= 30, as in v3Publication, #572): their ledger gate binds approvals
// to the successor's text-revision chain, which does not exist without the later revision files (the gate is covered by palaceSourceSuccessors).
const qaRevNum=new Map();
for(const [p,t] of Object.entries(committedRevs)){
 const n=revisionFileNumber(p.split('/').pop()),f=JSON.parse(t);
 for(const rev of f.revisions??[])if(rev?.motivatedBy?.kind===V3_POST_RELEASE_KIND)qaRevNum.set(rev.motivatedBy.findingId,n);
}
const firstQaRaw=readV3Inputs(V3_LIBRARY,root,{revisions:preQa,sourceSuccessors:[]});
assert.equal(firstQaRaw.revisionProblem,null,`pre-QA revision files below REVISIONS-${firstQa} are numbered without a gap`);
const base=JSON.parse(firstQaRaw.packet);
const firstQaDigests=new Map(base.records.map(r=>[r.starId,r.contentDigest]));
const preQaInputs={...firstQaRaw,derivation:undefined};
// Keep at most one non-firstQa full checkpoint snapshot in memory at once so peak V8 heap stays well below 2 GiB.
let rollingPre={n:-1,inputs:null,digestByStar:null};
function preStateAt(n){
 if(n===firstQa)return {inputs:preQaInputs,digestByStar:firstQaDigests};
 if(rollingPre.n!==n){
  rollingPre={n:-1,inputs:null,digestByStar:null};
  const inp=readV3Inputs(V3_LIBRARY,root,{revisions:revsBelow(n),sourceSuccessors:[]});
  assert.equal(inp.revisionProblem,null,`pre-QA revision files below REVISIONS-${n} are numbered without a gap`);
  const digestByStar=new Map(JSON.parse(inp.packet).records.map(r=>[r.starId,r.contentDigest]));
  rollingPre={n,inputs:{...inp,derivation:undefined},digestByStar};
 }
 return rollingPre;
}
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
 const entries=[...Object.entries(RECORDED_V3_QA_FINDINGS)].sort((a,b)=>(qaRevNum.get(a[0])??firstQa)-(qaRevNum.get(b[0])??firstQa));
 for(const [id,e] of entries){
  assert.equal(e.reportPath,qaFindingReportPath(e.starId,e.reviewedDigest));
  const revN=qaRevNum.get(id)??firstQa;
  assert.equal(preStateAt(revN).digestByStar.get(e.starId),e.reviewedDigest,`${id} binds the base digest`);
  assert.equal(qaFindingProblem(id,reports),null,id);
  assert.equal(e.recordedBy.kind,'ai-agent');
  const r=JSON.parse(reports[e.reportPath]);assert.equal(r.verdict,'defect_confirmed');assert.equal(r.reviewer.kind,'ai-agent');
 }
 rollingPre={n:-1,inputs:null,digestByStar:null};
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
 const byRevN=new Map();
 for(const [id,e] of Object.entries(RECORDED_V3_QA_FINDINGS)){
  const n=qaRevNum.get(id)??firstQa;
  if(!byRevN.has(n))byRevN.set(n,[]);
  byRevN.get(n).push([id,e]);
 }
 for(const [n,items] of byRevN){
  const pre=preStateAt(n).inputs;
  const synced=syncAiLedger(V3_LIBRARY,pre.packet,pre.aiLedger),found=new Map(items.map(([,e])=>[e.starId,e.reviewedDigest]));
  for(const entry of synced.entries)if(found.has(entry.starId)){const i=entry.aiVerification.findLastIndex(d=>d.reviewedDigest===found.get(entry.starId));entry.aiVerification=entry.aiVerification.slice(0,i+1);}
  const {evaluation}=deriveV3Release({...pre,aiLedger:serialize(synced)});
  for(const [,e] of items){
   const r=evaluation.records.find(x=>x.starId===e.starId);assert.equal(r.eligible,false);
   assert.deepEqual(qaFindingsFor(e.starId,e.reviewedDigest).length,1);
  }
  if(n===firstQa)assert.deepEqual(evaluation.records.find(x=>x.starId===DT).reasons,[QA_FINDING_OPEN]);
 }
 rollingPre={n:-1,inputs:null,digestByStar:null};
 assert.deepEqual(qaFindingsFor(DT,'0'.repeat(64)),[]);
});

test('no approval carries to a corrected digest: a committed release of it needs its own ledger decision',()=>{
 const inputs=readV3Inputs(V3_LIBRARY,root),{evaluation}=deriveV3Release(inputs);const ledger=JSON.parse(inputs.aiLedger);
 const curByStar=new Map(JSON.parse(inputs.packet).records.map(r=>[r.starId,r]));
 const ledgerByStar=new Map(ledger.entries.map(x=>[x.starId,x.aiVerification]));
 const evalByStar=new Map(evaluation.records.map(x=>[x.starId,x]));
 for(const e of Object.values(RECORDED_V3_QA_FINDINGS)){
  const cur=curByStar.get(e.starId);assert.notEqual(cur.contentDigest,e.reviewedDigest);
  const decisions=ledgerByStar.get(e.starId);
  const ev=evalByStar.get(e.starId);
  const hasOwnApproval=decisions.some(d=>d.decision==='approved'&&d.reviewedDigest===cur.contentDigest);
  if(!ev.eligible&&ev.reasons.length===1&&ev.reasons[0]===CO1_NONNET_SUCCESSOR_RETIRED){
   assert.equal(hasOwnApproval,true);
  }else{
   assert.equal(ev.eligible,hasOwnApproval);
  }
 }
});

// OD-REL-HD-01 option A: a post-release correction may add a decision-required J2 single-line locator (addedSourceRefs).
import {createHash} from 'node:crypto';
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const J2P='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const readSource=p=>lf(p);
const j2Ref=(n,over={})=>{const t=lf(J2P),line=t.split('\n')[n-1];
 return {id:`J2-${n}`,path:J2P,startLine:n,endLine:n,sha256:sha(line),fullFileSha256:sha(t),hashMethod:'LF_SPAN_NO_TERMINAL_LF',original:line,sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',...over};};
const withAdded=(record,refs,motivatedBy=mot(),cite=refs.map(r=>r.id))=>{const r=revisionOf(record,{motivatedBy});
 r.sentenceMap=r.sentenceMap.map(m=>m.field==='relationNoticeVi'?{...m,sourceIds:cite}:m);return {...r,addedSourceRefs:refs};};
const applyAdded=(revs,read=readSource,reps=reports)=>applyV3Revisions(base,[fileOf(revs)],reps,never,never,()=>true,read);

test('the decision-required source map has exactly the J2:604 entry, and that decision is in the AUTHORITY_V2 genesis',()=>{
 assert.ok(Object.isFrozen(DECISION_REQUIRED_SOURCE_REFS));
 assert.deepEqual(JSON.parse(JSON.stringify(DECISION_REQUIRED_SOURCE_REFS)),{'MDC-P2SETS/1#P2-J2-604':['J2-604']});
 const genesis=lf(AUTHORITY_V2_GENESIS_PATH);
 assert.equal(genesisListsDecision(genesis,'MDC-P2SETS/1#P2-J2-604'),true);
 for(const k of ['MDC-P2SETS/1#P2-J2-605','MDC-P2SETS/2#P2-J2-604','P2-J2-604','#P2-J2-604',''])assert.equal(genesisListsDecision(genesis,k),false,k);
 assert.equal(genesisListsDecision('not json','MDC-P2SETS/1#P2-J2-604'),false);
 assert.equal(j2Ref(604).sha256,'fc3af239638eb0a3fd0b7d0ca7734b432325b2cf95fc7c0e88f425e31c81b12d');
});

test('strict report binding: a structured field or a MEDIUM-or-above defect text only; passing mentions do not count',()=>{
 const f=(severity,defect,extra={})=>({severity,defect,evidence:'',servingUnsafe:false,...extra});
 assert.equal(reportBindsSourceRef({requiredSourceRefs:['J2-604'],findings:[]},604),true);
 for(const s of ['MEDIUM','medium','major','Major','high','critical','blocking'])assert.equal(reportBindsSourceRef({findings:[f(s,'No served field renders J2:604.')]},604),true,s);
 assert.equal(reportBindsSourceRef({findings:[f('medium','J2-604 is missing')]},604),true);
 // Lower severities, observations and other fields never bind.
 for(const s of ['low','LOW','info','observation','none',''])assert.equal(reportBindsSourceRef({findings:[f(s,'No served field renders J2:604.')]},604),false,s);
 assert.equal(reportBindsSourceRef({findings:[f('medium','x',{evidence:'J2:604'})]},604),false);
 assert.equal(reportBindsSourceRef({recommendedFix:'add J2-604',allegedDefect:'J2:604',findings:[f('medium','unrelated')]},604),false);
 // Exact token only: no prefix or suffix digits or letters.
 for(const d of ['J2:6040','J2:60','XJ2:604','J2604','J2 604'])assert.equal(reportBindsSourceRef({findings:[f('medium',d)]},604),false,d);
 assert.equal(reportBindsSourceRef({requiredSourceRefs:'J2-604',findings:[]},604),false);
 assert.equal(reportBindsSourceRef(null,604),false);
});

test('a revision without addedSourceRefs emits no such field (existing revision digests stay byte-identical)',()=>{
 const plain=apply([revisionOf(dt)]).packet.records.find(r=>r.starId===DT);
 assert.equal(Object.hasOwn(plain.editorialDefinition.revision,'addedSourceRefs'),false);
});

test('a finding that declares a decision key may add exactly the required ref of that decision, stored under the revision only',t=>{
 // Runs once such a finding is recorded (the J2:604 Tử Tức correction); the findings recorded before it declare no decision key.
 const cases=Object.entries(RECORDED_V3_QA_FINDINGS).filter(([,e])=>typeof e.decisionKey==='string');
 if(!cases.length){t.skip('no recorded finding declares a decisionKey yet');return;}
 for(const [id,e] of cases){
  const rec=base.records.find(r=>r.starId===e.starId),[refId]=DECISION_REQUIRED_SOURCE_REFS[e.decisionKey],n=Number(refId.slice(3));
  const next=applyAdded([withAdded(rec,[j2Ref(n)],mot(id))]).packet.records.find(r=>r.starId===rec.starId);
  assert.deepEqual(next.editorialDefinition.revision.addedSourceRefs,[j2Ref(n)]);
  assert.deepEqual(next.definition,rec.definition,'the definition (and sourceRevision) is unchanged');
  assert.ok(next.editorialDefinition.sentenceMap.find(m=>m.field==='relationNoticeVi').sourceIds.includes(refId));
  assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n+1)],mot(id))]),/V3_REVISION_SOURCE_ADDITION_INVALID/,'not a required ref of the decision');
  assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n)],mot(id))],null),/V3_REVISION_SOURCE_ADDITION_INVALID/,'unverifiable without source bytes');
  assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n)],mot(id))],p=>p===J2P?`${lf(p)}x`:lf(p)),/V3_REVISION_SOURCE_ADDITION_INVALID/,'source bytes must hash');
  assert.throws(()=>applyAdded([withAdded(rec,[j2Ref(n)],mot(id))],p=>p===AUTHORITY_V2_GENESIS_PATH?'{}':lf(p)),/V3_REVISION_SOURCE_ADDITION_INVALID/,'decision must be in the genesis');
 }
});

test('a finding without a decision key cannot add any ref, even one its report names',()=>{
 assert.equal(RECORDED_V3_QA_FINDINGS['V3-QA-01'].decisionKey,undefined);
 for(const refs of [[j2Ref(604)],[j2Ref(778)],[j2Ref(766)]])assert.throws(()=>applyAdded([withAdded(dt,refs,mot(),[])]),/V3_REVISION_SOURCE_ADDITION_INVALID/);
});

test('the sentence map may not cite a locator that neither the definition nor the revision adds',()=>{
 const r=withAdded(dt,[j2Ref(604)]);delete r.addedSourceRefs;
 assert.throws(()=>apply([r]),/V3_REVISION_SENTENCE_MAP_INVALID/);
});

let rawPacketCache=null;
const getRawPacket=()=>(rawPacketCache??=readV3Inputs(V3_LIBRARY,root).derivation.packet);

test('addedSourceRefs is refused on any other motivation',()=>{
 const raw=getRawPacket();
 const rec=raw.records.find(r=>r.starId===RECORDED_V3_CORRECTIONS['V3-CORR-02'].starId);
 const rev=withAdded(rec,[j2Ref(604)],{kind:'pre_publication_correction',correctionId:'V3-CORR-02'});
 assert.throws(()=>applyV3Revisions(raw,[fileOf([rev])],{},never,()=>true,()=>true,readSource),/V3_REVISION_SOURCE_ADDITION_NOT_ALLOWED/);
});

test('malformed added refs are refused',()=>{
 const bad=[[j2Ref(604,{sha256:'0'.repeat(64)})],[j2Ref(604,{original:'x'})],[j2Ref(604,{id:'J2-605'})],[j2Ref(604,{endLine:605})],
  [j2Ref(604,{path:'docs/other.txt'})],[j2Ref(604,{hashMethod:'FULL_FILE_BYTES'})],[j2Ref(604,{sourceAuthentication:'VERIFIED'})],[j2Ref(604,{rights:'CLEARED'})],
  [{...j2Ref(604),extra:1}],[],Array.from({length:9},(_,i)=>j2Ref(600+i))];
 for(const refs of bad)assert.throws(()=>applyAdded([withAdded(dt,refs,mot(),[])]),/V3_REVISION_SOURCE_ADDITION_INVALID/,JSON.stringify(refs).slice(0,80));
 assert.throws(()=>applyAdded([{...withAdded(dt,[j2Ref(604)],mot(),[]),addedSourceRefs:'J2-604'}]),/V3_REVISION_SOURCE_ADDITION_INVALID/);
});

test('bounded polarityCorrection is refused outside declared Level-C post-release corrections and omitted otherwise',()=>{
 const plain=apply([revisionOf(dt)]).packet.records.find(r=>r.starId===DT);
 assert.equal(Object.hasOwn(plain.editorialDefinition.revision,'polarityCorrection'),false);
 assert.throws(()=>apply([{...revisionOf(dt),polarityCorrection:'mixed'}]),/V3_REVISION_POLARITY_CORRECTION_INVALID/);
 const raw=getRawPacket();
 const rec=raw.records.find(r=>r.starId===RECORDED_V3_CORRECTIONS['V3-CORR-02'].starId);
 const rev={...revisionOf(rec,{motivatedBy:{kind:'pre_publication_correction',correctionId:'V3-CORR-02'}}),polarityCorrection:'mixed'};
 assert.throws(()=>applyV3Revisions(raw,[fileOf([rev])],{},never,()=>true,()=>true,readSource),/V3_REVISION_POLARITY_CORRECTION_NOT_ALLOWED/);
});
