// Release audit of the V3 interpretation library (read-only; reports defects, never fixes content).
// Usage: node scripts/qa/audit-released.mjs [--write] [--check] [--fast] [--main-ref=<ref>] [--audit-base=<sha>] [--out=<path>]
//   (default)  print the report to stdout
//   --write    write docs/planning/chinhtinh-campaign/RELEASE_AUDIT.md
//   --check    regenerate and require the committed report to be byte-identical (exit 1 on drift); also exit 1 on CRITICAL/HIGH findings
//   --fast     skip the HTTP grid and executor witnesses (library-level checks only; never written/checked against the report)
// Deterministic: no clock, no randomness. origin/main is compared at the commit recorded in the report header.
// HTTP witness routes are the ones the product serves each record through: main-star (chinh_tinh) records via the chart batch route
// POST /api/released-interpretations/v3/chart; supporting-star records via the single-selection route POST /api/released-interpretations/v3
// with {input, selection:{starId, palaceId}} (the batch route serves main stars only, by product design).
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url));
export const ROOT=path.resolve(HERE,'../..');
const load=p=>import(pathToFileURL(path.join(ROOT,p)).href);
export const REPORT_PATH='docs/planning/chinhtinh-campaign/RELEASE_AUDIT.md';
export const GRID_SHA256='832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630';
const ARTIFACT_PATH='backend/src/knowledge/v3Release/v3-release.v1.json';
const EXTENSION_BUDGET=60000;
/** Committed engine-control charts of the supporting-star units; final witness candidates for supporting records only (after the grid and the extension search). */
const SUPPORTING_CONTROL_FILES=['docs/knowledge/research/v3-p2-supporting-giai-than/engine-controls.json','docs/engineering/supporting-campaign/thien-khong-menh/engine-controls.json',
 'docs/engineering/supporting-campaign/tue-cai-tuong-menh/engine-controls.json','docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json'];
const CHART_KEYS=['day','month','year','hour','gender'];
function supportingControlCharts(){
 const out=new Map();
 for(const f of SUPPORTING_CONTROL_FILES){
  const j=JSON.parse(fs.readFileSync(path.join(ROOT,f),'utf8'));
  for(const c of [...(j.cases??[]),...(j.observations??[])]){
   if(!c?.input||!CHART_KEYS.every(k=>Number.isInteger(c.input[k])))continue;
   const input=Object.fromEntries(CHART_KEYS.map(k=>[k,c.input[k]]));out.set(JSON.stringify(input),input);
  }
 }
 return [...out.values()];
}
const SEVERITIES=['CRITICAL','HIGH','MEDIUM','LOW','INFO'];
const sha=x=>createHash('sha256').update(x).digest('hex');
const lf=s=>s.replaceAll('\r\n','\n');

/** The frozen 1152-chart grid (day 15; years 1984-1995; every month; hours 0/6/12/18; both genders). */
export function frozenGrid(){
 const inputs=[];
 for(let year=1984;year<=1995;year++)for(let month=1;month<=12;month++)for(const hour of [0,6,12,18])for(const gender of [-1,1])inputs.push({day:15,month,year,hour,gender});
 if(sha(JSON.stringify(inputs))!==GRID_SHA256)throw Error('GRID_DRIFT');
 return inputs;
}
/** Deterministic extension used only to find witnesses the frozen grid cannot reach (days 15/1/8/22/28, years 1950-2010, even hours; at most 60000 placements per record). */
function* extensionGrid(){
 for(const day of [15,1,8,22,28])for(let year=1950;year<=2010;year++)for(let month=1;month<=12;month++)for(const hour of [0,2,4,6,8,10,12,14,16,18,20,22])for(const gender of [-1,1])yield {day,month,year,hour,gender};
}
const git=(args,opts={})=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:64*1024*1024,stdio:['ignore','pipe','pipe'],...opts});
const strings=(v,out=[])=>{if(typeof v==='string')out.push(v);else if(Array.isArray(v))v.forEach(x=>strings(x,out));else if(v&&typeof v==='object')Object.values(v).forEach(x=>strings(x,out));return out;};
const hex=s=>/^[0-9a-f]{64}$/.test(s);

export async function runAudit({mainRef='origin/main',mainSha=null,fast=false}={}){
 const findings=[];const add=(severity,check,record,message)=>findings.push({severity,check,record,message});
 const {readV3Inputs,deriveV3Release,V3_PATHS,V3_LIBRARY,readV3Text}=await load('backend/scripts/buildV3Release.mjs');
 const {V3_RECORD_IDS,unitIdOf,tokenOf,recordOf,servedTexts,digestOf}=await load('backend/src/knowledge/v3Release/v3Content.js');
 const {CU_MON_TU_TUC_RETIRED}=await load('backend/src/knowledge/v3Release/v3Policy.js');
 const policy=await load('backend/src/knowledge/stars/aiReleasePolicy.js');
 const {canonicalJson}=await load('backend/src/knowledge/stars/starContent.js');
 const {v3Base,v3AiReleaseEvaluator}=await load('backend/src/knowledge/v3Release/v3Policy.js');
 const inputs=readV3Inputs();
 if(inputs.revisionProblem)add('CRITICAL','inputs','*',`revision problem: ${inputs.revisionProblem}`);
 const {artifact,evaluation}=deriveV3Release(inputs);
 const committedText=readV3Text(ROOT,ARTIFACT_PATH);
 const committed=JSON.parse(committedText);
 if(canonicalJson(committed)!==canonicalJson(artifact))add('CRITICAL','artifact','*','committed v3-release.v1.json differs from the artifact the canonical builder derives (V3_ARTIFACT_STALE)');
 const packet=JSON.parse(inputs.packet);
 const pkt=new Map((packet.records??[]).map(r=>[r.starId,r]));
 const ledger=v3AiReleaseEvaluator.readLedger(inputs.aiLedger);
 const registries=v3AiReleaseEvaluator.readRegistries({aiReviewers:inputs.aiReviewers,reviewers:inputs.reviewers,now:Date.now()});
 if(ledger.reason)add('CRITICAL','ledger','*',`ledger unreadable: ${ledger.reason}`);
 if(registries.reason)add('CRITICAL','registry','*',`reviewer registries unreadable: ${registries.reason}`);
 const evalOf=new Map(evaluation.records.map(r=>[r.starId,r]));
 const candOf=new Map(committed.candidates.map(c=>[c.candidateId,c]));
 const released=V3_RECORD_IDS.filter(id=>candOf.get(id)?.publication==='released');
 const withheld=V3_RECORD_IDS.filter(id=>candOf.get(id)?.publication!=='released');
 // Domain authority at the runtime accepted base.
 const rt=await load('backend/src/knowledge/v3Release/v3Runtime.js');
 const auth=await load('backend/src/knowledge/semantics/domainContracts/authority.js');
 const capability=rt.loadPublishedDomainAuthority();
 const activeSet=capability?auth.activeDecisions(capability):new Set();
 // With the AUTHORITY_V2 lane on (V3_DOMAIN_AUTHORITY_V2_BASE set), the runtime capability is the combined v1+v2 one.
 const expectedModes=new Set(['OWNER_ADOPTION',...(rt.V3_DOMAIN_AUTHORITY_V2_BASE?[auth.COMBINED_AUTHORITY_MODE]:[])]);
 const {verifyV3CohortSource}=await load('backend/src/knowledge/v3Release/v3Inputs.js');
 const pins=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/semantics/domainContracts/adoptionPins.json'),'utf8'));
 const pinsV2=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'),'utf8'));
 const declared=released.filter(id=>pkt.get(id)?.editorialDefinition?.servedUnder);
 if(declared.length&&!capability)add('HIGH','decisions','*',`runtime accepted base ${rt.V3_DOMAIN_AUTHORITY_BASE} yields no domain capability; ${declared.length} declared records are not served`);

 const rows=[];
 for(const id of released){
  const row={starId:id,unitId:unitIdOf(id),checks:{},notes:[]};rows.push(row);
  const rec=pkt.get(id),cand=candOf.get(id),ev=evalOf.get(id),entry=ledger.value?.get(id);
  const fail=(sev,check,msg)=>{row.checks[check]='FAIL';add(sev,check,id,msg);};
  const pass=check=>{row.checks[check]??='ok';};
  // 1 digest
  row.digest=cand.contentDigest;
  if(!rec)fail('CRITICAL','digest','released record absent from effective packet');
  else{
   let re=null;try{re=recordOf(rec.definition,rec.editorialDefinition);}catch{}
   if(!re||canonicalJson(re)!==canonicalJson(rec))fail('CRITICAL','digest','record does not re-derive from its definition and editorial definition (recordOf)');
   if(rec.contentDigest!==cand.contentDigest)fail('CRITICAL','digest',`artifact digest ${cand.contentDigest} != packet digest ${rec.contentDigest}`);
   if(re&&re.contentDigest!==cand.contentDigest)fail('CRITICAL','digest','recomputed digest differs from artifact digest');
   if(canonicalJson(rec.publicContent)!==canonicalJson(cand.publicContent))fail('CRITICAL','digest','artifact publicContent differs from the digest-bound packet publicContent');
   const prob=v3Base.recordProblem(rec);if(prob)fail('CRITICAL','digest',`canonical recordProblem: ${prob}`);
   pass('digest');
  }
  if(!ev?.eligible)fail('CRITICAL','policy',`canonical evaluator does not mark the record eligible (${ev?.reasons?.join(',')})`);else pass('policy');
  // 2 ledger / report / profile
  if(!entry)fail('CRITICAL','ledger','no ledger entry');
  else{
   if(entry.contentDigest!==cand.contentDigest)fail('CRITICAL','ledger',`ledger contentDigest ${entry.contentDigest} != released digest`);
   if(rec&&entry.sourceRevision!==rec.sourceRevision)fail('HIGH','ledger','ledger sourceRevision differs from the record');
   if(rec&&entry.editorialVersion!==rec.editorialVersion)fail('HIGH','ledger','ledger editorialVersion differs from the record');
   const ds=entry.aiVerification;const latest=ds[ds.length-1];
   const mine=ds.filter(d=>d?.reviewedDigest===cand.contentDigest);
   row.rounds=ds.length;
   if(!latest||latest.decision!=='approved'||latest.reviewedDigest!==cand.contentDigest)fail('CRITICAL','ledger',`latest ledger decision is not an approval of the released digest (${latest?.decision} ${String(latest?.reviewedDigest).slice(0,12)})`);
   if(mine.filter(d=>d.decision==='approved').length!==1)fail('HIGH','ledger',`${mine.filter(d=>d.decision==='approved').length} approvals bound to the released digest (expected 1)`);
   if(mine.some(d=>d.decision==='rejected'&&ds.indexOf(d)>ds.indexOf(latest??d)))fail('CRITICAL','ledger','a rejection of the released digest follows its approval');
   pass('ledger');
   if(latest){
    const expectPath=policy.aiReportPath(V3_LIBRARY.libraryId,id,cand.contentDigest);
    if(latest.reportPath!==expectPath)fail('HIGH','report',`report path ${latest.reportPath} != ${expectPath}`);
    const text=inputs.reports?.[latest.reportPath];
    if(typeof text!=='string')fail('CRITICAL','report',`report ${latest.reportPath} missing`);
    else{
     if(sha(lf(text))!==latest.reportSha256)fail('CRITICAL','report','report LF sha256 != ledger reportSha256');
     let rp=null;try{rp=JSON.parse(text);}catch{fail('CRITICAL','report','report is not valid JSON');}
     if(rp){
      const bad=[];
      if(rp.decision!=='approved')bad.push(`decision=${rp.decision}`);
      if(rp.reviewedDigest!==cand.contentDigest)bad.push('reviewedDigest');
      if(rp.starId!==id)bad.push('starId');
      if(rp.libraryId!==V3_LIBRARY.libraryId)bad.push('libraryId');
      if(rp.profileId!==latest.profileId)bad.push('profileId');
      if(rp.model!==latest.model)bad.push('model');
      if(rp.reviewedAt!==latest.reviewedAt)bad.push('reviewedAt');
      if(rp.rubricVersion!==policy.AI_RUBRIC_VERSION)bad.push('rubricVersion');
      if(bad.length)fail('CRITICAL','report',`report/ledger disagreement: ${bad.join(', ')}`);
      const openBlockers=policy.DIMENSIONS.filter(k=>rp.dimensions?.[k]?.verdict==='FAIL'||(rp.dimensions?.[k]?.findings??[]).some(f=>policy.BLOCKING_SEVERITIES.includes(f.severity)));
      if(openBlockers.length)fail('CRITICAL','report',`approved report leaves FAIL or HIGH/MEDIUM findings under: ${openBlockers.join(', ')}`);
      if(!String(rp.provenanceEvidence??'').trim())fail('HIGH','report','approval report has no provenanceEvidence (review session reference)');
      row.reviewer=`${rp.profileId}/${rp.model}`;
     }
     pass('report');
    }
    const prof=registries.profiles?.get(latest.profileId);
    if(!prof)fail('CRITICAL','profile',`reviewer profile ${latest.profileId} not registered`);
    else{
     const pbad=[];
     if(prof.kind!=='ai')pbad.push('kind');if(!prof.authorized)pbad.push('unauthorized');if(!prof.roles.includes(policy.AI_ROLE))pbad.push('role');
     if(prof.model!==latest.model)pbad.push('model');if(!policy.REVIEWER_MODEL_POLICY.models.includes(latest.model))pbad.push('model-not-allowlisted');
     if(Date.parse(latest.reviewedAt)<Date.parse(prof.registeredAt))pbad.push('reviewed-before-registration');
     if(pbad.length)fail('CRITICAL','profile',`reviewer profile invalid: ${pbad.join(', ')}`);
     if(prof.tier==='escalation')row.notes.push('escalation-tier reviewer');
     pass('profile');
    }
    const dp=policy.decisionProblem(latest,{libraryId:V3_LIBRARY.libraryId,starId:id,contentDigest:cand.contentDigest,profiles:registries.profiles,reports:inputs.reports,now:Date.now()});
    if(dp)fail('CRITICAL','report',`canonical decisionProblem: ${dp}`);
   }
   // sourceAuthentication consistency with the public disclosure
   const authStatus=entry.sourceAuthentication?.status;row.sourceAuth=authStatus;
   const disclosed=cand.provenance?.sourceAuthentication;
   if(authStatus==='UNRESOLVED'&&disclosed!=='unverified')fail('HIGH','provenance',`ledger sourceAuthentication UNRESOLVED but public provenance says "${disclosed}"`);
   if(authStatus==='AUTHENTICATED'&&disclosed==='unverified')fail('HIGH','provenance','ledger AUTHENTICATED but public provenance says unverified');
  }
  // 3 source / provenance bindings
  if(rec){
   const refs=rec.definition.lineage?.sourceRefs??[];row.sourceRefs=refs.length;
   if(!refs.length)fail('HIGH','provenance','record has no sourceRefs');
   for(const s of refs){
    // Hash-only external citation (OD-SRC-TB-01: no source text committed): validated by the canonical V3 input check, no file to read.
    if(s.hashMethod==='EXTERNAL_PDF_TEXT_SHA256'){try{verifyV3CohortSource(null,s,{external:true});}catch{fail('HIGH','provenance',`${s.id}: invalid external hash-only citation`);}continue;}
    const t=readV3Text(ROOT,s.path);
    if(t===null){fail('HIGH','provenance',`source file ${s.path} unreadable`);continue;}
    if(s.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){
     const lines=t.split('\n');
     if(!(Number.isInteger(s.startLine)&&Number.isInteger(s.endLine)&&s.startLine>=1&&s.endLine>=s.startLine&&s.endLine<=lines.length)){fail('HIGH','provenance',`${s.id}: span ${s.startLine}-${s.endLine} out of range in ${s.path}`);continue;}
     const orig=lines.slice(s.startLine-1,s.endLine).join('\n');
     if(orig!==s.original||sha(orig)!==s.sha256)fail('HIGH','provenance',`${s.id}: source span ${s.path}:${s.startLine}-${s.endLine} does not match its recorded original/sha256`);
    }else if(s.hashMethod==='FULL_FILE_BYTES'){if(sha(t)!==s.sha256)fail('HIGH','provenance',`${s.id}: full-file sha256 mismatch for ${s.path}`);}
    else fail('MEDIUM','provenance',`${s.id}: unknown hashMethod ${s.hashMethod}`);
   }
   for(const r of rec.definition.relationRefs??[]){const t=readV3Text(ROOT,r.path);if(t===null)fail('HIGH','provenance',`relation file ${r.path} unreadable`);}
   if(rec.definition.clause&&sha(rec.definition.clause)!==rec.definition.clauseSha256)fail('HIGH','provenance','clauseSha256 does not match the clause text');
   pass('provenance');
   // 4 declared decisions at the runtime accepted base
   const su=rec.editorialDefinition.servedUnder;
   if(su){
    row.decisions=su.decisions.join(' ');
    const inactive=su.decisions.filter(d=>!activeSet.has(d));
    if(inactive.length)fail('HIGH','decisions',`declared decision(s) not active at accepted base ${rt.V3_DOMAIN_AUTHORITY_BASE.slice(0,8)}: ${inactive.join(', ')}`);
    // M3 shape cites one v1 record (adoptionRecordSha256, adoptionPins.json); the P2 shape cites records by adoptionRecordSha256s, each of
    // which must be pinned in adoptionPins.json or, for AUTHORITY_V2 records, adoptionPins.v2.json.
    const shas=[...(su.adoptionRecordSha256s??[]),...(su.adoptionRecordSha256?[su.adoptionRecordSha256]:[]),...(su.d2AdoptionRecordSha256?[su.d2AdoptionRecordSha256]:[]),...(su.d8aAdoptionRecordSha256?[su.d8aAdoptionRecordSha256]:[])];
    if(!shas.length)fail('HIGH','decisions','servedUnder cites no adoption record sha256');
    for(const sha of shas)if(!pins.includes(sha)&&!pinsV2.includes(sha))fail('HIGH','decisions',`adoption record ${String(sha).slice(0,12)} is not in adoptionPins.json or adoptionPins.v2.json`);
    pass('decisions');
   }else{row.decisions='none';row.checks.decisions='n/a';}
  }
 }

 // Withheld records and text needles.
 // A needle shared by 3 or more released records is boilerplate (disclosures, attribution), not withheld-specific text.
 const releasedTexts=released.map(id=>strings(pkt.get(id)?.publicContent));
 const sharedBoiler=n=>releasedTexts.filter(ts=>ts.some(s=>s.includes(n))).length>=3;
 const needles=new Map();let boilerplate=0;
 for(const id of withheld){
  const rec=pkt.get(id);if(!rec)continue;
  const raw=[],pc=rec.publicContent;
  for(const para of pc.paragraphs??[]){raw.push(para);for(const sent of para.split(/(?<=[.;。!?])\s+/))if(sent.length>=20&&/[“”]/u.test(sent))raw.push(sent);}
  for(const k of ['relationNoticeVi','sourceExplanationVi'])if(typeof pc[k]==='string'&&pc[k].length>=20)raw.push(pc[k]);
  for(const s of strings(pc))for(const m of s.match(/[㐀-鿿]{4,}/gu)??[])raw.push(m);
  if(rec.definition?.clause&&rec.definition.clause.length>=4)raw.push(rec.definition.clause);
  const cm1Tok=tokenOf('P2:cu_mon:tu_tuc:1'),cm2Tok=tokenOf('P2:cu_mon:tu_tuc:2');
  const cm2SuccTexts=id===cm1Tok&&candOf.get(cm2Tok)?.publication==='released'&&(evalOf.get(cm1Tok)?.reasons??[]).includes(CU_MON_TU_TUC_RETIRED)?strings(pkt.get(cm2Tok)?.publicContent):null;
  const list=[...new Set(raw)].filter(n=>{if(sharedBoiler(n)||(cm2SuccTexts&&cm2SuccTexts.some(s=>s.includes(n)))){boilerplate++;return false;}return true;});
  needles.set(id,list);
 }
 // Static: released served text must not quote a withheld unit's Han clause or distinctive sentence.
 for(const id of released)for(const [w,ns] of needles)for(const n of ns){
  if(strings(pkt.get(id).publicContent).some(s=>s.includes(n)))add('CRITICAL','leak-static',id,`released public text contains text of withheld ${unitIdOf(w)}: "${n.slice(0,60)}"`);
 }

 // main vs feature.
 const main={ref:mainRef,sha:null,released:0,problems:0,checked:false,detail:[]};
 try{
  main.sha=mainSha??git(['rev-parse',mainRef]).trim();
  const mainArt=JSON.parse(git(['show',`${main.sha}:${ARTIFACT_PATH}`]));
  main.checked=true;
  for(const c of mainArt.candidates.filter(c=>c.publication==='released')){
   main.released++;
   const now=candOf.get(c.candidateId);
   if(!now){main.problems++;add('CRITICAL','main-parity',c.candidateId,`released on ${mainRef} but absent from the feature artifact`);main.detail.push({id:c.candidateId,state:'MISSING'});}
   else if(now.publication!=='released'){
    if(c.candidateId===tokenOf('P2:cu_mon:tu_tuc:1')&&candOf.get(tokenOf('P2:cu_mon:tu_tuc:2'))?.publication==='released'&&(evalOf.get(c.candidateId)?.reasons??[]).includes(CU_MON_TU_TUC_RETIRED)){
     main.detail.push({id:c.candidateId,state:'SUPERSEDED',by:'P2:cu_mon:tu_tuc:2'});
     add('INFO','main-parity',c.candidateId,'retired since main via OD-CU-MON-TU-TUC-RETIRE-01 (SUPERSEDED_BY_CU_MON_TU_TUC_2) with P2:cu_mon:tu_tuc:2 released');
    }else{
     main.problems++;add('CRITICAL','main-parity',c.candidateId,`released on ${mainRef} but ${now.publication} on the feature branch (demotion)`);main.detail.push({id:c.candidateId,state:'DEMOTED'});
    }
   }
   else if(now.contentDigest!==c.contentDigest){
    const succ=inputs.supersededByRecord?.get(c.candidateId),post=inputs.postReleaseBases?.get(c.candidateId);
    if((succ&&succ.has(c.contentDigest))||(post&&post.has(c.contentDigest)))main.detail.push({id:c.candidateId,state:'REVISED',from:c.contentDigest,to:now.contentDigest});
    else{main.problems++;add('CRITICAL','main-parity',c.candidateId,`digest changed ${c.contentDigest.slice(0,12)} -> ${now.contentDigest.slice(0,12)} without a recorded REVISIONS successor`);main.detail.push({id:c.candidateId,state:'CHANGED_UNRECORDED'});}
   }
   else if(canonicalJson(now.publicContent)!==canonicalJson(c.publicContent)){main.problems++;add('CRITICAL','main-parity',c.candidateId,'same digest but publicContent differs from main');main.detail.push({id:c.candidateId,state:'CONTENT_DRIFT'});}
  }
 }catch(e){add('MEDIUM','main-parity','*',`could not compare with ${mainRef}: ${String(e.message).split('\n')[0]}`);}
 const revised=main.detail.filter(d=>d.state==='REVISED');
 for(const d of revised)add('INFO','main-parity',d.id,`revised since main via recorded REVISIONS successor ${d.from.slice(0,12)} -> ${d.to.slice(0,12)}`);

 // Witnesses (executor + HTTP) over the frozen grid.
 const witness={grid:{charts:0,sha256:GRID_SHA256},leakNeedles:[...needles.values()].reduce((n,l)=>n+l.length,0),boilerplate,leaks:0,servedUnknown:0,servedMismatch:0,extension:0,selections:0,supportingCells:0,withheldSupportingRecords:0,withheldOnlyCells:0,controls:0,skipped:fast};
 if(!fast){
  const {createApp}=await load('backend/src/app.js');
  const {validateChartInput}=await load('backend/src/engine/chartInput.js');
  const {normalizedChartCastOf}=await load('backend/src/routes/contextualRoutes.js');
  const {convertB3}=await load('backend/src/calendar/b3Calendar.js');
  const {createPublishedP2Executor}=await load('backend/src/knowledge/v3Release/v3Execution.js');
  const {releasedChartReadings}=await load('backend/src/knowledge/v3Release/v3ChartReadings.js');
  const {P3_FORMATION_PEER_STARS}=await load('backend/src/knowledge/v3Release/v3Content.js');
  const bySig=new Map(released.map(id=>[canonicalJson(candOf.get(id).publicContent),id]));
  const byFormationSig=new Map();
  for(const id of released){
   const pc=candOf.get(id).publicContent;
   const peers=P3_FORMATION_PEER_STARS[unitIdOf(id)];
   if(peers)for(const starId of peers)byFormationSig.set(canonicalJson({...pc,starId}),id);
  }
  const first=new Map(),firstTag=new Map();const counts=new Map(released.map(id=>[id,0]));
  const app=createApp({publicRateLimit:{limit:1e9}});
  const server=http.createServer(app);await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port;
  const request=(route,payload)=>new Promise((resolve,reject)=>{
   const body=JSON.stringify(payload);
   const req=http.request({host:'127.0.0.1',port,path:route,method:'POST',headers:{'content-type':'application/json',connection:'close','content-length':Buffer.byteLength(body)}},res=>{
    const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,text:Buffer.concat(chunks).toString('utf8')}));});
   req.on('error',reject);req.end(body);});
  // Main stars: the chart batch route. Supporting stars: the single-selection route the product uses for them.
  const post=input=>request('/api/released-interpretations/v3/chart',{input});
  const postSelection=async(input,sel)=>{
   witness.selections++;
   const res=await request('/api/released-interpretations/v3',{input,selection:sel});
   if(res.status!==200){add('CRITICAL','http','*',`HTTP ${res.status} for selection ${sel.starId}@${sel.palaceId} on ${JSON.stringify(input)}`);return null;}
   const dto=JSON.parse(res.text);
   if(dto.selection?.starId!==sel.starId||dto.selection?.palaceId!==sel.palaceId)add('HIGH','http','*',`selection response echoes ${JSON.stringify(dto.selection)} for requested ${sel.starId}@${sel.palaceId} on ${JSON.stringify(input)}`);
   // Same shape as one batch palace reading, so the same strict scan applies.
   return {raw:dto,palaces:[{palaceId:sel.palaceId,readings:[dto]}]};
  };
  const scan=(input,out,tag)=>{
   const flat=strings(out.raw??out).join('\n');
   for(const [w,ns] of needles)for(const n of ns)if(flat.includes(n)){witness.leaks++;add('CRITICAL','leak-http',unitIdOf(w),`withheld text appears in the public HTTP response for ${JSON.stringify(input)} (${tag}): "${n.slice(0,60)}"`);}
   for(const p of out.palaces??[])for(const r of p.readings??[])for(const it of r.interpretations??[]){
    const content={...it};delete content.applicability;delete content.provenance;
    const isFormationPeer=content.regime==='formation_peer';
    if(content.regime==='derived_rule'||content.regime==='derived_fallback'||content.regime==='explicit_rule'||isFormationPeer)delete content.regime;
    if(isFormationPeer)delete content.peerPolicy;
    const rid=isFormationPeer?byFormationSig.get(canonicalJson(content)):bySig.get(canonicalJson(content));
    if(!rid){witness.servedUnknown++;add('CRITICAL','served-unknown','*',`HTTP served an interpretation that is not a released artifact record (star ${r.selection?.starId}, palace ${p.palaceId}; ${JSON.stringify(input)})`);continue;}
    if(it.applicability!=='APPLIES'||canonicalJson(it.provenance)!==canonicalJson(candOf.get(rid).provenance)){witness.servedMismatch++;add('HIGH','served-shape',rid,'served item applicability/provenance differs from the artifact');}
    if(p.palaceId!==content.palace)add('HIGH','served-shape',rid,`served under palace ${p.palaceId}, record palace ${content.palace}`);
    if(r.selection?.starId!==content.starId)add('HIGH','served-shape',rid,`served under star ${r.selection?.starId}, record star ${content.starId}`);
    counts.set(rid,counts.get(rid)+1);
    if(!first.has(rid)){first.set(rid,input);firstTag.set(rid,tag);}
   }
  };
  const {getStarById}=await load('backend/src/engine/starCatalog.js');
  const isMain=id=>getStarById(candOf.get(id).publicContent.starId)?.category==='chinh_tinh';
  const selOf=id=>({starId:candOf.get(id).publicContent.starId,palaceId:candOf.get(id).publicContent.palace});
  // Withheld records have no artifact publicContent; their (star, function palace) comes from the effective packet record.
  const withheldSel=id=>{const c=pkt?.get(id)?.publicContent;return c&&typeof c.starId==='string'&&typeof c.palace==='string'?{starId:c.starId,palaceId:c.palace}:null;};
  const cellKey=s=>`${s.starId}:${s.palaceId}`;
  const cellMap=new Map(released.filter(id=>!isMain(id)).map(id=>[cellKey(selOf(id)),selOf(id)]));
  const releasedCellCount=cellMap.size;
  for(const id of withheld){
   const s=withheldSel(id);
   if(!s){add('HIGH','witness',id,'withheld record has no star/palace in the effective packet; its cell cannot be requested');continue;}
   if(getStarById(s.starId)?.category==='chinh_tinh')continue;
   witness.withheldSupportingRecords++;
   if(!cellMap.has(cellKey(s)))cellMap.set(cellKey(s),s);
  }
  const supportingCells=[...cellMap.values()];
  witness.supportingCells=supportingCells.length;witness.withheldOnlyCells=supportingCells.length-releasedCellCount;
  // The public response serving the record's star and palace, through the route the product serves that record by.
  const witnessResponse=async(id,input)=>{
   if(!isMain(id))return postSelection(input,selOf(id));
   const res=await post(input);return res.status===200?JSON.parse(res.text):null;
  };
  const grid=frozenGrid();witness.grid.charts=grid.length;
  for(const input of grid){
   const res=await post(input);
   if(res.status!==200){add('CRITICAL','http',  '*',`HTTP ${res.status} for ${JSON.stringify(input)}`);continue;}
   const out=JSON.parse(res.text);
   if(out.formations?.availability!=='withheld'||out.synthesis?.availability!=='withheld')add('HIGH','http','*',`formations/synthesis not withheld for ${JSON.stringify(input)}`);
   scan(input,out,'grid');
   // Every supporting (star, palace) cell of a released or withheld record is requested on every grid chart, placed there or not:
   // a serve without the star is still caught, and anything served for a withheld-only cell is served-unknown or a leak.
   for(const sel of supportingCells){const hs=await postSelection(input,sel);if(hs)scan(input,hs,'grid selection');}
  }
  const gridFirst=new Map(first);
  const probe=createPublishedP2Executor(ROOT,{capability});
  // Extension search for records the frozen grid never serves: cheap placement pre-filter, then the canonical executor on that
  // one unit, then HTTP confirmation. Deterministic order and budget; a record found here is reported (MEDIUM), one not found is HIGH.
  const missing=released.filter(id=>!first.has(id));
  const controlCharts=supportingControlCharts();
  for(const id of missing){
   const c=candOf.get(id).publicContent,unitId=unitIdOf(id),su=pkt.get(id).editorialDefinition.servedUnder;let scanned=0,found=null;
   // Already served by the HTTP response of an earlier record's extension witness (same chart).
   if(first.has(id)){add('MEDIUM','witness',id,firstTag.get(id)==='engine-control'?`not served by any chart of the frozen 1152-chart grid nor the deterministic extension search (${EXTENSION_BUDGET} placements); first witness found among the committed supporting-star engine-control charts at ${JSON.stringify(first.get(id))} (confirmed over HTTP)`:`not served by any chart of the frozen 1152-chart grid; first witness found by deterministic extension search at ${JSON.stringify(first.get(id))} (confirmed over HTTP)`);continue;}
   // Placement pre-filter, canonical executor on the one unit, then HTTP confirmation through the record's own route.
   const tryChart=async(input,tag)=>{
    const parsed=validateChartInput(input);if(!parsed.ok)return false;
    const cast=normalizedChartCastOf({...parsed.value,name:''}),ch=cast?.chart;if(!ch?.ok)return false;
    const pal=ch.palaces.find(p=>p.functionId===c.palace),ids=new Set(pal?.stars.map(x=>x.starId)??[]);
    if(!(ids.has(c.starId)&&(c.cohostStarIds??[]).every(x=>ids.has(x))))return false;
    if(tag==='extension')witness.extension++;else witness.controls++;
    const conv=convertB3(parsed.value);if(!conv.ok)return false;
    let actual=null;try{actual=probe(ch,unitId,conv.calendar.certainty,{...(su?{underDecision:true}:{}),calculationIdentity:cast.calculationIdentity});}catch{actual=null;}
    if(!(actual&&Array.isArray(actual.conventions)&&!actual.conventions.length&&(su?actual.result==='APPLIES_UNDER_CONVENTION':actual.result==='APPLIES')))return false;
    const hs=await witnessResponse(id,input);if(!hs)return false;
    scan(input,hs,tag);
    if(first.has(id))return true;
    add('HIGH','witness',id,`the executor applies the record on ${JSON.stringify(input)} but the HTTP response did not serve it`);
    return false;
   };
   for(const input of extensionGrid()){
    if(++scanned>EXTENSION_BUDGET)break;
    if(await tryChart(input,'extension')){found=input;break;}
   }
   if(found){add('MEDIUM','witness',id,`not served by any chart of the frozen 1152-chart grid; first witness found by deterministic extension search at ${JSON.stringify(found)} (confirmed over HTTP)`);continue;}
   // Supporting records only: the units' committed engine-control charts, after the grid and the extension search.
   if(!isMain(id))for(const input of controlCharts)if(await tryChart(input,'engine-control')){found=input;break;}
   if(found)add('MEDIUM','witness',id,`not served by any chart of the frozen 1152-chart grid nor the deterministic extension search (${EXTENSION_BUDGET} placements); first witness found among the committed supporting-star engine-control charts at ${JSON.stringify(found)} (confirmed over HTTP)`);
  }
  server.close();
  // Executor confirmation of each first witness, called as the runtime calls it (server cast with its producer calculation identity).
  const executor=probe;
  const execOf=new Map();
  for(const row of rows){
   const id=row.starId,input=first.get(id);
   row.httpCharts=counts.get(id);row.gridCharts=undefined;
   if(!input){row.witness=null;row.exec='none';row.http='none';row.checks.witness='FAIL';add('HIGH','witness',id,`no real chart in the frozen grid or in the deterministic extension search (${EXTENSION_BUDGET} placements)${isMain(id)?'':' or among the committed supporting-star engine-control charts'} is served this record over HTTP`);continue;}
   row.witness=input;row.witnessSource=gridFirst.has(id)?'grid':firstTag.get(id)==='engine-control'?'controls':'extension';row.http='served';
   const parsed=validateChartInput(input);const cast=normalizedChartCastOf({...parsed.value,name:''}),chart=cast?.chart;
   const conv=convertB3(parsed.value);
   const su=pkt.get(id).editorialDefinition.servedUnder;
   let actual=null;try{actual=executor(chart,row.unitId,conv.calendar.certainty,{...(su?{underDecision:true}:{}),calculationIdentity:cast.calculationIdentity});}catch(e){actual=null;}
   const conventionFree=actual&&actual.unitId===row.unitId&&Array.isArray(actual.conventions)&&!actual.conventions.length;
   let ok=false;
   if(!su)ok=!!conventionFree&&actual.result==='APPLIES';
   else{const m=actual?.domainContracts;ok=!!(conventionFree&&actual.result==='APPLIES_UNDER_CONVENTION'&&m&&m.lifted===true&&m.adopted===true&&m.simulated===false&&expectedModes.has(m.authorityMode)&&!(m.flags??[]).length&&!(m.reasons??[]).length&&[...m.decisions].sort().join()===[...su.decisions].sort().join());}
   row.exec=ok?(su?'APPLIES (under decision)':'APPLIES'):`FAIL (${actual?.result??'null'})`;
   row.checks.witness=ok?'ok':'FAIL';
   if(!ok)add('CRITICAL','witness',id,`canonical executor returns ${actual?.result??'null'} (conventions ${JSON.stringify(actual?.conventions)}) on the HTTP-served witness chart ${JSON.stringify(input)}`);
  }
 }
 findings.sort((a,b)=>SEVERITIES.indexOf(a.severity)-SEVERITIES.indexOf(b.severity)||a.check.localeCompare(b.check)||String(a.record).localeCompare(String(b.record))||a.message.localeCompare(b.message));
 return {rows,findings,released:released.length,withheld:withheld.map(id=>({id,unitId:unitIdOf(id),reasons:evalOf.get(id)?.reasons??[]})),main,witness,
  revisionCount:Object.keys(inputs.revisions??{}).length,capability:!!capability,acceptedBase:rt.V3_DOMAIN_AUTHORITY_BASE,acceptedBaseV2:rt.V3_DOMAIN_AUTHORITY_V2_BASE??null,activeDecisions:[...activeSet].sort()};
}

const esc=s=>String(s).replaceAll('|','\\|').replaceAll('\n',' ');
export function renderReport(a,{auditBase,mainSha}){
 unitDecoder=id=>a.rows.find(r=>r.starId===id)?.unitId??id;
 const L=[];const sevCount=Object.fromEntries(SEVERITIES.map(s=>[s,a.findings.filter(f=>f.severity===s).length]));
 L.push('# Release audit: V3 interpretation library','',
  'Generated by `node scripts/qa/audit-released.mjs --write`; verified by `--check`. Read-only audit: no content was changed, no record was demoted or approved.','',
  `- Audit base (origin/feature/chinhtinh): \`${auditBase}\``,
  `- Main comparison commit (origin/main): \`${mainSha}\``,
  `- Frozen chart grid: ${a.witness.grid.charts} charts, sha256 \`${GRID_SHA256.slice(0,12)}...\``+(a.witness.skipped?' (SKIPPED: --fast)':''),
  `- Runtime accepted base: \`${a.acceptedBase.slice(0,8)}\`; AUTHORITY_V2 base: ${a.acceptedBaseV2?`\`${a.acceptedBaseV2.slice(0,8)}\``:'none (lane off)'}; domain capability loaded: ${a.capability}; active decisions: ${a.activeDecisions.join(', ')||'none'}`,
  `- Released records: ${a.released}; withheld: ${a.withheld.length}; REVISIONS files: ${a.revisionCount}`,'',
  '## Summary of findings by severity','',
  '| Severity | Count |','| --- | ---: |',...SEVERITIES.map(s=>`| ${s} | ${sevCount[s]} |`),'');
 L.push(a.findings.some(f=>f.severity==='CRITICAL'||f.severity==='HIGH')?'**Verdict: defects found (see below).**':'**Verdict: no CRITICAL or HIGH defect found by the checks listed in this report.**','');
 L.push('## Checks performed','',
  '1. Digest: each released record re-derives from its definition and editorial definition (`recordOf`), equals the artifact digest and the ledger digest, and its artifact `publicContent` equals the digest-bound packet text.',
  '2. AI ledger: the latest ledger decision is exactly one approval bound to the released digest; the report sits at the canonical path, its LF sha256 equals the ledger `reportSha256`, its decision/digest/profile/model/timestamp agree with the ledger, it leaves no FAIL or HIGH/MEDIUM finding and names its review session.',
  '3. Reviewer profile: registered, kind `ai`, authorized, role `ai_editorial_verification`, model on the allowlist and equal to the decision, reviewed after registration; plus the canonical `decisionProblem`.',
  '4. Provenance: every `sourceRef` span re-reads from the repository at its recorded lines with the recorded sha256; relation files and clause hash resolve; ledger `sourceAuthentication` is consistent with the public disclosure.',
  '5. Declared decisions: every `servedUnder` decision is active in the domain capability at the runtime accepted base and its adoption record sha256 is pinned.',
  '6. Witness: a real chart on the frozen grid (else a deterministic extension search, then for supporting-star records the committed supporting-star engine-control charts, reported as MEDIUM) for which the public HTTP response serves the record (main-star records: the chart batch route `POST /api/released-interpretations/v3/chart`; supporting-star records: the single-selection route `POST /api/released-interpretations/v3` with the star and function palace of the record, requested on every grid chart) and the canonical executor returns APPLIES (`APPLIES_UNDER_CONVENTION` lifted by exactly the declared decisions for declared records). Every served item must equal a released artifact record.',
  '7. Withheld text: no string of a WITHHELD record (including sentences and Han clauses) appears in any HTTP response over the grid (the chart batch route, plus the single-selection route for the star and function palace of every released and every withheld supporting-star record, deduplicated, on every grid chart; any item served for such a cell must equal a released artifact record), nor in any released record\'s served text. Strings present in 3 or more released records (disclosure and attribution boilerplate) are excluded as needles.',
  '8. Main parity: every record released on the main commit above is present, released and unchanged, or changed only through a recorded REVISIONS successor.','');
 L.push('## Findings','');
 if(!a.findings.length)L.push('None.','');
 else{L.push('| Severity | Check | Record | Message |','| --- | --- | --- | --- |');for(const f of a.findings)L.push(`| ${f.severity} | ${f.check} | ${esc(f.record==='*'?'*':safeUnit(f.record))} | ${esc(f.message)} |`);L.push('');}
 L.push('## Withheld records','','| Unit | Reasons |','| --- | --- |',...a.withheld.map(w=>`| ${esc(w.unitId)} | ${w.reasons.join(', ')} |`),'');
 L.push('## Witness and leak scan','',
  a.witness.skipped?'Skipped (--fast).':`- Grid charts served over HTTP: ${a.witness.grid.charts}; extension charts evaluated by the executor: ${a.witness.extension}; supporting-star cells: ${a.witness.supportingCells} (of which ${a.witness.withheldOnlyCells} from withheld supporting-star records only; withheld supporting-star records covered: ${a.witness.withheldSupportingRecords}); single-selection requests: ${a.witness.selections}; engine-control charts evaluated by the executor: ${a.witness.controls}`,
  `- Withheld-text needles: ${a.witness.leakNeedles} (${a.witness.boilerplate} shared-boilerplate strings excluded: present in 3 or more released records); leaks found: ${a.witness.leaks}`,
  `- Served items not in the release artifact: ${a.witness.servedUnknown}; shape mismatches: ${a.witness.servedMismatch}`,'');
 L.push('## Main parity','',a.main.checked?`Records released on main: ${a.main.released}. Unrecorded problems: ${a.main.problems}. Revised via recorded REVISIONS successor: ${a.main.detail.filter(d=>d.state==='REVISED').length}.`:'Not compared.','');
 L.push('## Per-record rows','',
  'Columns: digest/ledger/report/profile/provenance/decisions are the checks above (ok, FAIL, n/a). Rounds = ledger decisions for the record (rejected rounds included). Witness = first frozen-grid chart (day-month-year hour gender) serving it over the route of the record; (ext) = extension search, (ctl) = supporting-star engine-control chart.','',
  '| # | Unit | Digest | Ledger | Report | Profile | Prov. | Decisions | Rounds | Reviewer | Witness | Executor | HTTP |',
  '| ---: | --- | --- | --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |');
 a.rows.forEach((r,i)=>{const c=r.checks;const w=r.witness?`${r.witness.day}-${r.witness.month}-${r.witness.year} ${r.witness.hour}h g${r.witness.gender}${r.witnessSource==='extension'?' (ext)':r.witnessSource==='controls'?' (ctl)':''}`:(a.witness.skipped?'skipped':'none');
  L.push(`| ${i+1} | ${esc(r.unitId)} | \`${r.digest.slice(0,12)}\` | ${c.ledger??'-'} | ${c.report??'-'} | ${c.profile??'-'} | ${c.provenance??'-'} | ${c.decisions??'-'}${r.decisions&&r.decisions!=='none'?` (${esc(r.decisions)})`:''} | ${r.rounds??'-'} | ${esc(r.reviewer??'-')}${r.notes.length?` ${esc(r.notes.join('; '))}`:''} | ${w} | ${esc(r.exec??'-')} | ${r.http??'-'}${r.httpCharts?` x${r.httpCharts}`:''} |`);});
 L.push('');
 return L.join('\n');
}
const safeUnit=id=>{try{return unitDecoder(id);}catch{return id;}};
let unitDecoder=id=>id;

async function main(){
 const args=process.argv.slice(2);const flag=n=>args.includes(`--${n}`);const val=n=>args.find(a=>a.startsWith(`--${n}=`))?.slice(n.length+3);
 const out=path.join(ROOT,val('out')??REPORT_PATH);
 const committed=fs.existsSync(out)?lf(fs.readFileSync(out,'utf8')):null;
 const parse=re=>committed?.match(re)?.[1];
 let mainSha=null,auditBase=val('audit-base')??null;
 if(flag('check')){
  if(committed===null){console.error(`audit-released: ${REPORT_PATH} is missing`);process.exit(1);}
  mainSha=parse(/origin\/main\):\s*`([0-9a-f]{40})`/);auditBase=parse(/origin\/feature\/chinhtinh\):\s*`([0-9a-f]{40})`/);
 }else{
  auditBase??=git(['rev-parse','HEAD']).trim();
 }
 const a=await runAudit({mainRef:val('main-ref')??'origin/main',mainSha,fast:flag('fast')});
 const text=renderReport(a,{auditBase,mainSha:a.main.sha??mainSha});
 if(flag('write')){fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,text);}
 else if(!flag('check'))process.stdout.write(text);
 const sev=Object.fromEntries(SEVERITIES.map(s=>[s,a.findings.filter(f=>f.severity===s).length]));
 console.error(JSON.stringify({released:a.released,withheld:a.withheld.length,findings:sev}));
 if(flag('check')){
  if(flag('fast'))console.error('audit-released: --fast cannot verify the committed report');
  else if(text!==committed){console.error('audit-released: committed RELEASE_AUDIT.md is stale; run --write');process.exit(1);}
 }
 if(flag('check')&&(sev.CRITICAL||sev.HIGH)){console.error('audit-released: CRITICAL/HIGH findings recorded in the report');process.exit(1);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e);process.exit(2);});
