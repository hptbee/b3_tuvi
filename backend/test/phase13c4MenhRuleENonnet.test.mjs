// Narrow real-evaluator checkpoint regression using already-approved canonical
// subset (not a public runtime or fresh approval). The combined WIP artifact
// still needs canonical ledger/build reconciliation before end-to-end serving.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {deriveWaveRecords,derivePhaQuanMenhR2Records} from '../src/knowledge/v3Release/v3Inputs.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {createV3Interpreter} from '../src/knowledge/v3Release/v3Runtime.js';
import {getCachedPublishedDomainAuthority,grantedAuthorityKeys,loadPublishedDomainAuthority,PUBLISHED_DOMAIN_AUTHORITY_BASE} from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import {normalizedChartCastOf} from '../src/routes/contextualRoutes.js';
import {convertB3} from '../src/calendar/b3Calendar.js';
import {normalizeV3PublicInterpretations} from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import {tokenOf,recordOf} from '../src/knowledge/v3Release/v3Content.js';

const ROOT=path.resolve(fileURLToPath(new URL('../../',import.meta.url)));
const BASE='0f96d3ff79fc2c26bf278a2ceb37cdaecead7dbc';
const CAP_KEY='MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01';
const PRE_S9='a4d1dd919f99771bd0484d9f01517e79edc9de9e';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const hist=p=>execFileSync('git',['--no-replace-objects','show',BASE+':'+p],{cwd:ROOT,maxBuffer:40*1024*1024});
const sha=b=>createHash('sha256').update(b).digest('hex');
const PQ='P2M3:pha_quan:menh:';
const TS='M3:menh:that_sat:';
const IDS=Object.freeze({
 [PQ+'24a']:'60594cc024a3af12daea9dd2bb68b96c43756ef9646a32d309d3fa59113f5627',
 [PQ+'25']:'ccab0728e19103adc2dd7922cc406a225f23a305ca5838da403e3a6a4bb66ac9',
 [PQ+'26']:'cc4ddb6d9d0a72ac4aa57c0cbba2ec1dd138f693e9905aa6726e2633b7de72e4',
 [PQ+'27']:'7d28d9565ce18e23e9c804c8c67b3898ef18b567c5d5ae49c38c2caa28974454',
 [PQ+'28']:'d7f88a1f8df25892e4c655661c6cc8a5deb91f3e5bd34857d349ffc907e84435',
 [TS+'02']:'9484d251342a3d5f13a2f29afe1c9adcb9fc2e0ffffb1c137c30345d46777cb7',
 [TS+'19']:'fbcde21cba9928c4701e41e85889077dc4fe5297156273c81e62b885cba8445f',
});
const REJECTED=['04a','05','07','12','14'].map(n=>PQ+n);
const UNREGISTERED=[PQ+'19',PQ+'20',PQ+'21a',PQ+'22',PQ+'23',TS+'03a'];
const ART='backend/src/knowledge/v3Release/v3-release.v1.json';
const LEDGER='docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json';
const NONNET={netting:false,scoring:'NONE',winner:null};
const selectionPQ={starId:'pha_quan',palaceId:'menh'};
const selectionTS={starId:'that_sat',palaceId:'menh'};

function approvedRecords(){
 const artifact=JSON.parse(read(ART)),accepted=JSON.parse(hist(ART));
 const ledger=JSON.parse(read(LEDGER)),acceptedLedger=JSON.parse(hist(LEDGER));
 const recordMap=new Map([...deriveWaveRecords(read),...derivePhaQuanMenhR2Records(read)].map(x=>[x.definition.unitId,x]));
 // :28's first version was rejected. Reconstruct its exact real approved
 // text revision from historical bytes; do not silently use rejected prose.
 const raw28=recordMap.get(PQ+'28'),token28=tokenOf(PQ+'28');
 const revisionPath='docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-48.json';
 assert.equal(read(revisionPath).replaceAll('\r\n','\n'),hist(revisionPath).toString('utf8'));
 const rev=JSON.parse(hist(revisionPath)).revisions.find(x=>x.starId===token28);
 assert.equal(rev.revision,1);
 assert.equal(rev.baseDigest,raw28.contentDigest);
 const entry28=acceptedLedger.entries.find(x=>x.starId===token28);
 const rejection=entry28.aiVerification.find(x=>x.reviewedDigest===rev.baseDigest);
 assert.equal(rejection.decision,'rejected');
 assert.equal(rejection.reportPath,rev.motivatedBy);
 assert.equal(sha(hist(rejection.reportPath)),rejection.reportSha256);
 const rejectedReport=JSON.parse(hist(rejection.reportPath));
 assert.equal(rejectedReport.reviewedDigest,raw28.contentDigest);
 assert.equal(rejectedReport.decision,'rejected');
 assert.equal(raw28.editorialDefinition.servedUnder,undefined);
 recordMap.set(PQ+'28',recordOf(raw28.definition,{
  candidateVersion:raw28.editorialDefinition.candidateVersion+'+r1',editorial:rev.editorial,sentenceMap:rev.sentenceMap,
  revision:{revision:rev.revision,baseDigest:rev.baseDigest,motivatedBy:rev.motivatedBy,rationale:rev.rationale}
 }));
 const map=new Map();
 for(const [uid,digest] of Object.entries(IDS)){
  const id=tokenOf(uid),r=recordMap.get(uid);
  const art=artifact.candidates.find(c=>c.candidateId===id);
  const entry=ledger.entries.find(x=>x.starId===id);
  assert.equal(r.contentDigest,digest,uid);
  assert.equal(art.publication,'released');
  assert.equal(art.contentDigest,digest);
  assert.deepEqual(art.publicContent,r.publicContent);
  assert.deepEqual(art,accepted.candidates.find(c=>c.candidateId===id));
  assert.deepEqual(entry,acceptedLedger.entries.find(c=>c.starId===id));
  assert.equal(entry.contentDigest,digest);
  assert.equal(entry.editorialVersion,r.editorialVersion);
  assert.equal(entry.sourceRevision,r.sourceRevision);
  const decision=entry.aiVerification.at(-1);
  assert.equal(decision.decision,'approved');
  assert.equal(decision.reviewedDigest,digest);
  const reportBytes=hist(decision.reportPath);
  assert.equal(sha(reportBytes),decision.reportSha256);
  assert.equal(sha(Buffer.from(read(decision.reportPath).replaceAll('\r\n','\n'))),decision.reportSha256);
  const report=JSON.parse(reportBytes);
  assert.equal(report.starId,id);
  assert.equal(report.reviewedDigest,digest);
  assert.equal(report.decision,'approved');
  assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
  assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
  map.set(uid,{...art,...(r.editorialDefinition.servedUnder?{servedUnder:r.editorialDefinition.servedUnder}:{})});
 }
 for(const uid of REJECTED){
  const id=tokenOf(uid);
  assert.deepEqual(artifact.candidates.find(c=>c.candidateId===id),{candidateId:id,publication:'withheld'});
  const e=ledger.entries.find(x=>x.starId===id);
  assert.deepEqual(e,acceptedLedger.entries.find(x=>x.starId===id));
  const rej=e.aiVerification.at(-1);
  assert.equal(rej.decision,'rejected');
  assert.equal(sha(hist(rej.reportPath)),rej.reportSha256);
 }
 for(const uid of UNREGISTERED){
  assert.ok(!artifact.candidates.some(c=>c.candidateId===tokenOf(uid)),uid);
  assert.ok(!ledger.entries.some(c=>c.starId===tokenOf(uid)),uid);
 }
 return map;
}
const birth=(year,month,day,hour,gender)=>({year,month,day,hour,gender});
function cast(input,branch,majors,stem=null){
 const c=normalizedChartCastOf({...input,name:''});
 assert.equal(convertB3(input).calendar.certainty,'COMPUTED');
 assert.ok(c?.chart?.ok);
 const p=c.chart.palaces.find(x=>x.functionId==='menh');
 assert.equal(p.branchId,branch);
 assert.deepEqual(p.stars.filter(s=>s.category==='chinh_tinh').map(s=>s.starId).sort(),[...majors].sort());
 if(stem!==null)assert.equal(c.chart.lunar.canName,stem);
 return {chart:c.chart,menh:p,calculationIdentity:c.calculationIdentity};
}
function assertProtected(trace,uid){
 assert.equal(trace.traceStatus,'COMPLETE');
 assert.ok(trace.undetermined.some(x=>x.unitId===uid),uid+' must remain undetermined');
 assert.ok(!trace.served.some(x=>x.unitId===uid),uid+' must never be served');
 assert.ok(trace.served.every(x=>!REJECTED.includes(x.unitId)&&!UNREGISTERED.includes(x.unitId)));
}
function peer(actual,uid){
 assert.ok(Array.isArray(actual.peers));
 const result=actual.peers.find(p=>p.unitId===uid&&p.peerEffect==='LIVE_PEER');
 assert.ok(result,'missing real LIVE_PEER evidence '+uid);
 return result;
}

test('Phase13C4 preflight: exact approved subset and genuine witness geometry',()=>{
 const rec=approvedRecords();
 assert.equal(rec.size,7);
 assert.ok(!cast(birth(1966,3,10,22,-1),5,['pha_quan'],'Bính').menh.stars.some(s=>s.starId==='van_khuc'));
 cast(birth(1969,5,10,6,-1),2,['pha_quan','tu_vi']);
 cast(birth(1996,3,3,14,-1),8,['pha_quan','tu_vi']);
 cast(birth(2005,1,3,4,-1),11,['pha_quan']);
 cast(birth(1973,3,17,6,-1),1,['pha_quan'],'Quý');
 cast(birth(2016,11,17,10,-1),7,['pha_quan'],'Bính');
 cast(birth(1966,5,24,10,1),1,['pha_quan'],'Bính');
});

test('Phase13C4 authentic S9 co-serving gate: real released subset, no simulated evaluator and no public-boot claim',()=>{
 const rec=approvedRecords();
 const cap=getCachedPublishedDomainAuthority();
 assert.ok(cap);
 const active=grantedAuthorityKeys(cap);
 assert.equal(active.size,86);
 assert.ok(active.has(CAP_KEY));
 const real=createPublishedP2Executor(ROOT,{capability:cap});
 const runtime=(uids)=>createV3Interpreter(uids.map(uid=>rec.get(uid)),{
  root:ROOT,capability:cap,executorFactory:()=>real
 });
 const pair=[PQ+'24a',PQ+'27'];
 const cohort=[PQ+'24a',PQ+'25',PQ+'26',PQ+'27',PQ+'28'];
 const interp=runtime(cohort);
 // Accepted Scope009 adversarial report specifically distinguishes the closed
 // :27/:24a female solo Bính/Mậu pair at Thìn/Tuất vs the one-sided :26 path.
 const positive=birth(1966,3,10,22,-1);
 const positiveCast=cast(positive,5,['pha_quan'],'Bính');
 assert.ok(!positiveCast.menh.stars.some(s=>s.starId==='van_khuc'));
 const actual=real(positiveCast.chart,PQ+'27','COMPUTED',{calculationIdentity:positiveCast.calculationIdentity});
 assert.equal(actual.result,'CONTESTED');
 assert.equal(actual.intrinsicResult,'APPLIES');
 assert.deepEqual(actual.conventions,[]);
 assert.equal(peer(actual,PQ+'24a').result,'APPLIES_UNDER_CONVENTION');
 const peerActual=real(positiveCast.chart,PQ+'24a','COMPUTED',{underDecision:true,calculationIdentity:positiveCast.calculationIdentity});
 assert.equal(peerActual.intrinsicResult,'APPLIES_UNDER_CONVENTION');
 assert.equal(peer(peerActual,PQ+'23').result,'DOES_NOT_APPLY');
 const served=interp.interpretIdentified(positive,selectionPQ);
 const nonnet=served.served.filter((_,i)=>served.response.interpretations[i]?.nonNetting);
 assert.deepEqual(nonnet.map(x=>x.unitId).sort(),[...pair].sort());
 for(const id of pair){
  const i=served.served.findIndex(x=>x.unitId===id);
  assert.ok(i>=0);
  assert.equal(served.served[i].contentDigest,IDS[id]);
  assert.equal(served.response.interpretations[i].polarity,rec.get(id).publicContent.polarity);
  assert.deepEqual(served.response.interpretations[i].nonNetting,NONNET);
 }
 assertProtected(served,PQ+'25'); // DSP-64 still open on this solo Thìn witness.
 const rawSolo=real(positiveCast.chart,PQ+'25','COMPUTED',{calculationIdentity:positiveCast.calculationIdentity});
 assert.ok(rawSolo.conventions.includes('DSP-64'));
 assert.equal(normalizeV3PublicInterpretations(served.response,selectionPQ).status,'available');
 for(const bad of [{...NONNET,netting:true},{...NONNET,winner:'favourable'},{...NONNET,scoring:1}]){
  const mutated=structuredClone(served.response);
  mutated.interpretations.find(x=>x.nonNetting).nonNetting=bad;
  assert.equal(normalizeV3PublicInterpretations(mutated,selectionPQ).status,'invalid_response');
 }
 // Dropping a genuinely released positive peer must not synthesize a one-sided
 // result, even though the actual source evaluator still sees that peer.
 assertProtected(runtime([PQ+'27']).interpretIdentified(positive,selectionPQ),PQ+'27');

 // Explicit permanently-held :25 classes: real dual-major Sửu and Mùi guards,
 // plus the real solo Thìn witness above (open intrinsic DSP-64).
 for(const [input,branch] of [[birth(1969,5,10,6,-1),2],[birth(1996,3,3,14,-1),8]]){
  const c=cast(input,branch,['pha_quan','tu_vi']);
  const intrinsic=real(c.chart,PQ+'25','COMPUTED',{calculationIdentity:c.calculationIdentity});
  assert.equal(intrinsic.intrinsicResult,'APPLIES');
  assert.equal(peer(intrinsic,PQ+'24a').result,'UNRESOLVED');
  assertProtected(interp.interpretIdentified(input,selectionPQ),PQ+'25');
 }
 const tuatInput=birth(2005,1,3,4,-1),tuat=cast(tuatInput,11,['pha_quan']);
 const rawTuat=real(tuat.chart,PQ+'25','COMPUTED',{calculationIdentity:tuat.calculationIdentity});
 assert.ok(rawTuat.conventions.includes('DSP-64'));
 assertProtected(interp.interpretIdentified(tuatInput,selectionPQ),PQ+'25');
 // Transitive closure must reject the actual Quý Tý female asymmetry:
 // :26 is positive intrinsically; :24a sees unreleased :23.
 const asymmetric=birth(1973,3,17,6,-1),asymCast=cast(asymmetric,1,['pha_quan'],'Quý');
 const a=real(asymCast.chart,PQ+'26','COMPUTED',{calculationIdentity:asymCast.calculationIdentity});
 assert.equal(a.result,'CONTESTED');
 assert.equal(a.intrinsicResult,'APPLIES');
 assert.equal(peer(a,PQ+'24a').result,'APPLIES_UNDER_CONVENTION');
 const blockedPeer=real(asymCast.chart,PQ+'24a','COMPUTED',{underDecision:true,calculationIdentity:asymCast.calculationIdentity});
 assert.equal(peer(blockedPeer,PQ+'23').result,'APPLIES');
 const blocked=interp.interpretIdentified(asymmetric,selectionPQ);
 assertProtected(blocked,PQ+'26');
 assert.ok(!blocked.served.some(x=>x.unitId===PQ+'24a'));
 // :28's prior rejection and current revised approval are both byte-bound
 // above. The actual opposite favourable testimony :23 or :19 remains
 // unregistered; dual-disclosure prose must not substitute for co-release.
 for(const [input,branch,gatingPeer,result] of [
  [birth(2016,11,17,10,-1),7,PQ+'23','APPLIES'],
  [birth(1966,5,24,10,1),1,PQ+'19','APPLIES_UNDER_CONVENTION']
 ]){
  const c=cast(input,branch,['pha_quan'],'Bính');
  const actual28=real(c.chart,PQ+'28','COMPUTED',{calculationIdentity:c.calculationIdentity});
  assert.equal(actual28.result,'CONTESTED');
  assert.equal(actual28.intrinsicResult,'APPLIES');
  assert.equal(peer(actual28,gatingPeer).result,result);
  assertProtected(interp.interpretIdentified(input,selectionPQ),PQ+'28');
 }
 // The same missing opposing-peer rule holds for Thất Sát :02 vs :03a.
 const tsInput=birth(1973,6,23,16,1);
 const tsTrace=runtime([TS+'02',TS+'19']).interpretIdentified(tsInput,selectionTS);
 assertProtected(tsTrace,TS+'02');
 assert.equal(tsTrace.response.availability,'not_evaluable');
 assert.deepEqual(tsTrace.response.interpretations,[]);

 // Genuine previous accepted capability (Scope008) MUST NOT unlock the
 // closed :27 pair. Use real executor, not simulated successful returns.
 const older=loadPublishedDomainAuthority(ROOT,Date.now(),PUBLISHED_DOMAIN_AUTHORITY_BASE,PRE_S9);
 assert.ok(older);
 assert.equal(grantedAuthorityKeys(older).size,74);
 assert.ok(!grantedAuthorityKeys(older).has(CAP_KEY));
 const oldRuntime=createV3Interpreter(pair.map(uid=>rec.get(uid)),{root:ROOT,capability:older});
 assertProtected(oldRuntime.interpretIdentified(positive,selectionPQ),PQ+'27');
});
