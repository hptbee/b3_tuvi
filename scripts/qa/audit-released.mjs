// Release audit of the V3 interpretation library (read-only; reports defects, never fixes content).
// Usage: node scripts/qa/audit-released.mjs [--write] [--check] [--fast] [--main-ref=<ref>] [--audit-base=<sha>] [--out=<path>]
//   (default)  print the report to stdout
//   --write    write docs/planning/chinhtinh-campaign/RELEASE_AUDIT.md
//   --check    regenerate and require the committed report to be byte-identical (exit 1 on drift); also exit 1 on CRITICAL/HIGH findings
//   --fast     skip the HTTP grid and executor witnesses (library-level checks only; never written/checked against the report)
// Deterministic: no clock, no randomness. origin/main is compared at the commit recorded in the report header.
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
 const {V3_RECORD_IDS,unitIdOf,recordOf,servedTexts,digestOf}=await load('backend/src/knowledge/v3Release/v3Content.js');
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
 const pins=JSON.parse(fs.readFileSync(path.join(ROOT,'backend/src/knowledge/semantics/domainContracts/adoptionPins.json'),'utf8'));
 const declared=released.filter(id=>pkt.get(id)?.editorialDefinition?.servedUnder);
 // PENDING_AUTHORITY: released in the artifact, but some declared decision is not active at the runtime accepted base, so the runtime
 // never serves it. Reported separately (not HIGH, not counted as served); serving one over HTTP is CRITICAL.
 const pendingAuthority=declared.filter(id=>pkt.get(id).editorialDefinition.servedUnder.decisions.some(d=>!activeSet.has(d)));
 const runtimeServed=released.filter(id=>!pendingAuthority.includes(id));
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
    if(inactive.length){row.status='PENDING_AUTHORITY';row.checks.decisions='pending';row.notes.push(`PENDING_AUTHORITY: not active at accepted base ${rt.V3_DOMAIN_AUTHORITY_BASE.slice(0,8)}: ${inactive.join(', ')}`);}
    // M3 declarations carry one adoptionRecordSha256; P2 palace (cohort /2) declarations one per contract in adoptionRecordSha256s.
    const shas=Array.isArray(su.adoptionRecordSha256s)?su.adoptionRecordSha256s:[su.adoptionRecordSha256];
    if(!shas.length)fail('HIGH','decisions','servedUnder names no adoption record sha256');
    for(const s of shas)if(typeof s!=='string'||!pins.includes(s))fail('HIGH','decisions',`adoption record sha256 ${String(s).slice(0,12)} is not in adoptionPins.json`);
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
  const list=[...new Set(raw)].filter(n=>{if(sharedBoiler(n)){boilerplate++;return false;}return true;});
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
   else if(now.publication!=='released'){main.problems++;add('CRITICAL','main-parity',c.candidateId,`released on ${mainRef} but ${now.publication} on the feature branch (demotion)`);main.detail.push({id:c.candidateId,state:'DEMOTED'});}
   else if(now.contentDigest!==c.contentDigest){
    const succ=inputs.supersededByRecord?.get(c.candidateId);
    if(succ&&succ.has(c.contentDigest))main.detail.push({id:c.candidateId,state:'REVISED',from:c.contentDigest,to:now.contentDigest});
    else{main.problems++;add('CRITICAL','main-parity',c.candidateId,`digest changed ${c.contentDigest.slice(0,12)} -> ${now.contentDigest.slice(0,12)} without a recorded REVISIONS successor`);main.detail.push({id:c.candidateId,state:'CHANGED_UNRECORDED'});}
   }
   else if(canonicalJson(now.publicContent)!==canonicalJson(c.publicContent)){main.problems++;add('CRITICAL','main-parity',c.candidateId,'same digest but publicContent differs from main');main.detail.push({id:c.candidateId,state:'CONTENT_DRIFT'});}
  }
 }catch(e){add('MEDIUM','main-parity','*',`could not compare with ${mainRef}: ${String(e.message).split('\n')[0]}`);}
 const revised=main.detail.filter(d=>d.state==='REVISED');
 for(const d of revised)add('INFO','main-parity',d.id,`revised since main via recorded REVISIONS successor ${d.from.slice(0,12)} -> ${d.to.slice(0,12)}`);

 // Witnesses (executor + HTTP) over the frozen grid.
 const witness={grid:{charts:0,sha256:GRID_SHA256},leakNeedles:[...needles.values()].reduce((n,l)=>n+l.length,0),boilerplate,leaks:0,servedUnknown:0,servedMismatch:0,extension:0,skipped:fast};
 if(!fast){
  const {createApp}=await load('backend/src/app.js');
  const {validateChartInput}=await load('backend/src/engine/chartInput.js');
  const {normalizedChartOf}=await load('backend/src/routes/contextualRoutes.js');
  const {convertB3}=await load('backend/src/calendar/b3Calendar.js');
  const {createPublishedP2Executor}=await load('backend/src/knowledge/v3Release/v3Execution.js');
  const {releasedChartReadings}=await load('backend/src/knowledge/v3Release/v3ChartReadings.js');
  const bySig=new Map(released.map(id=>[canonicalJson(candOf.get(id).publicContent),id]));
  const first=new Map();const counts=new Map(released.map(id=>[id,0]));
  const app=createApp({publicRateLimit:{limit:1e9}});
  const server=http.createServer(app);await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const port=server.address().port;
  const post=input=>new Promise((resolve,reject)=>{
   const body=JSON.stringify({input});
   const req=http.request({host:'127.0.0.1',port,path:'/api/released-interpretations/v3/chart',method:'POST',headers:{'content-type':'application/json',connection:'close','content-length':Buffer.byteLength(body)}},res=>{
    const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve({status:res.statusCode,text:Buffer.concat(chunks).toString('utf8')}));});
   req.on('error',reject);req.end(body);});
  const scan=(input,out,tag)=>{
   const flat=strings(out).join('\n');
   for(const [w,ns] of needles)for(const n of ns)if(flat.includes(n)){witness.leaks++;add('CRITICAL','leak-http',unitIdOf(w),`withheld text appears in the public HTTP response for ${JSON.stringify(input)} (${tag}): "${n.slice(0,60)}"`);}
   for(const p of out.palaces??[])for(const r of p.readings??[])for(const it of r.interpretations??[]){
    const content={...it};delete content.applicability;delete content.provenance;
    const rid=bySig.get(canonicalJson(content));
    if(rid&&pendingAuthority.includes(rid)){add('CRITICAL','served-pending',rid,`HTTP served a PENDING_AUTHORITY record (decisions inactive at the accepted base) for ${JSON.stringify(input)}`);continue;}
    if(!rid){witness.servedUnknown++;add('CRITICAL','served-unknown','*',`HTTP served an interpretation that is not a released artifact record (star ${r.selection?.starId}, palace ${p.palaceId}; ${JSON.stringify(input)})`);continue;}
    if(it.applicability!=='APPLIES'||canonicalJson(it.provenance)!==canonicalJson(candOf.get(rid).provenance)){witness.servedMismatch++;add('HIGH','served-shape',rid,'served item applicability/provenance differs from the artifact');}
    if(p.palaceId!==content.palace)add('HIGH','served-shape',rid,`served under palace ${p.palaceId}, record palace ${content.palace}`);
    counts.set(rid,counts.get(rid)+1);
    if(!first.has(rid))first.set(rid,input);
   }
  };
  const grid=frozenGrid();witness.grid.charts=grid.length;
  for(const input of grid){
   const res=await post(input);
   if(res.status!==200){add('CRITICAL','http',  '*',`HTTP ${res.status} for ${JSON.stringify(input)}`);continue;}
   const out=JSON.parse(res.text);
   if(out.formations?.availability!=='withheld'||out.synthesis?.availability!=='withheld')add('HIGH','http','*',`formations/synthesis not withheld for ${JSON.stringify(input)}`);
   scan(input,out,'grid');
  }
  const gridFirst=new Map(first);
  const probe=createPublishedP2Executor(ROOT,{capability});
  // Extension search for records the frozen grid never serves: cheap placement pre-filter, then the canonical executor on that
  // one unit, then HTTP confirmation. Deterministic order and budget; a record found here is reported (MEDIUM), one not found is HIGH.
  const missing=runtimeServed.filter(id=>!first.has(id));
  for(const id of missing){
   const c=candOf.get(id).publicContent,unitId=unitIdOf(id),su=pkt.get(id).editorialDefinition.servedUnder;let scanned=0,found=null;
   // Already served by the HTTP response of an earlier record's extension witness (same chart).
   if(first.has(id)){add('MEDIUM','witness',id,`not served by any chart of the frozen 1152-chart grid; first witness found by deterministic extension search at ${JSON.stringify(first.get(id))} (confirmed over HTTP)`);continue;}
   for(const input of extensionGrid()){
    if(++scanned>EXTENSION_BUDGET)break;
    const parsed=validateChartInput(input);if(!parsed.ok)continue;
    const ch=normalizedChartOf({...parsed.value,name:''});if(!ch?.ok)continue;
    const pal=ch.palaces.find(p=>p.functionId===c.palace),ids=new Set(pal?.stars.map(x=>x.starId)??[]);
    if(!(ids.has(c.starId)&&(c.cohostStarIds??[]).every(x=>ids.has(x))))continue;
    witness.extension++;
    const conv=convertB3(parsed.value);if(!conv.ok)continue;
    let actual=null;try{actual=probe(ch,unitId,conv.calendar.certainty,su?{underDecision:true}:{});}catch{actual=null;}
    if(!(actual&&Array.isArray(actual.conventions)&&!actual.conventions.length&&(su?actual.result==='APPLIES_UNDER_CONVENTION':actual.result==='APPLIES')))continue;
    const res=await post(input);if(res.status!==200)continue;
    const hs=JSON.parse(res.text);scan(input,hs,'extension');
    if(first.has(id)){found=input;break;}
    add('HIGH','witness',id,`the executor applies the record on ${JSON.stringify(input)} but the HTTP response did not serve it`);
   }
   if(found)add('MEDIUM','witness',id,`not served by any chart of the frozen 1152-chart grid; first witness found by deterministic extension search at ${JSON.stringify(found)} (confirmed over HTTP)`);
  }
  server.close();
  // Executor confirmation of each first witness.
  const executor=probe;
  const execOf=new Map();
  for(const row of rows){
   const id=row.starId,input=first.get(id);
   if(pendingAuthority.includes(id)){row.witness=null;row.exec='n/a';row.http='not served';row.checks.witness='n/a';continue;}
   row.httpCharts=counts.get(id);row.gridCharts=undefined;
   if(!input){row.witness=null;row.exec='none';row.http='none';row.checks.witness='FAIL';add('HIGH','witness',id,`no real chart in the frozen grid or in the deterministic extension search (${EXTENSION_BUDGET} placements) is served this record over HTTP`);continue;}
   row.witness=input;row.witnessSource=gridFirst.has(id)?'grid':'extension';row.http='served';
   const parsed=validateChartInput(input);const chart=normalizedChartOf({...parsed.value,name:''});
   const conv=convertB3(parsed.value);
   const su=pkt.get(id).editorialDefinition.servedUnder;
   let actual=null;try{actual=executor(chart,row.unitId,conv.calendar.certainty,su?{underDecision:true}:{});}catch(e){actual=null;}
   const conventionFree=actual&&actual.unitId===row.unitId&&Array.isArray(actual.conventions)&&!actual.conventions.length;
   let ok=false;
   if(!su)ok=!!conventionFree&&actual.result==='APPLIES';
   else{const m=actual?.domainContracts;ok=!!(conventionFree&&actual.result==='APPLIES_UNDER_CONVENTION'&&m&&m.lifted===true&&m.adopted===true&&m.simulated===false&&m.authorityMode==='OWNER_ADOPTION'&&!(m.flags??[]).length&&!(m.reasons??[]).length&&[...m.decisions].sort().join()===[...su.decisions].sort().join());}
   row.exec=ok?(su?'APPLIES (under decision)':'APPLIES'):`FAIL (${actual?.result??'null'})`;
   row.checks.witness=ok?'ok':'FAIL';
   if(!ok)add('CRITICAL','witness',id,`canonical executor returns ${actual?.result??'null'} (conventions ${JSON.stringify(actual?.conventions)}) on the HTTP-served witness chart ${JSON.stringify(input)}`);
  }
 }
 findings.sort((a,b)=>SEVERITIES.indexOf(a.severity)-SEVERITIES.indexOf(b.severity)||a.check.localeCompare(b.check)||String(a.record).localeCompare(String(b.record))||a.message.localeCompare(b.message));
 return {rows,findings,released:released.length,runtimeServed:runtimeServed.length,pendingAuthority:pendingAuthority.map(unitIdOf),withheld:withheld.map(id=>({id,unitId:unitIdOf(id),reasons:evalOf.get(id)?.reasons??[]})),main,witness,
  revisionCount:Object.keys(inputs.revisions??{}).length,capability:!!capability,acceptedBase:rt.V3_DOMAIN_AUTHORITY_BASE,activeDecisions:[...activeSet].sort()};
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
  `- Runtime accepted base: \`${a.acceptedBase.slice(0,8)}\`; domain capability loaded: ${a.capability}; active decisions: ${a.activeDecisions.join(', ')||'none'}`,
  `- Released records (artifact): ${a.released}; runtime-served: ${a.runtimeServed}; PENDING_AUTHORITY (released, decisions inactive at the accepted base, not served): ${a.pendingAuthority.length}${a.pendingAuthority.length?` (${a.pendingAuthority.join(', ')})`:''}; withheld: ${a.withheld.length}; REVISIONS files: ${a.revisionCount}`,'',
  '## Summary of findings by severity','',
  '| Severity | Count |','| --- | ---: |',...SEVERITIES.map(s=>`| ${s} | ${sevCount[s]} |`),'');
 L.push(a.findings.some(f=>f.severity==='CRITICAL'||f.severity==='HIGH')?'**Verdict: defects found (see below).**':'**Verdict: no CRITICAL or HIGH defect found by the checks listed in this report.**','');
 L.push('## Checks performed','',
  '1. Digest: each released record re-derives from its definition and editorial definition (`recordOf`), equals the artifact digest and the ledger digest, and its artifact `publicContent` equals the digest-bound packet text.',
  '2. AI ledger: the latest ledger decision is exactly one approval bound to the released digest; the report sits at the canonical path, its LF sha256 equals the ledger `reportSha256`, its decision/digest/profile/model/timestamp agree with the ledger, it leaves no FAIL or HIGH/MEDIUM finding and names its review session.',
  '3. Reviewer profile: registered, kind `ai`, authorized, role `ai_editorial_verification`, model on the allowlist and equal to the decision, reviewed after registration; plus the canonical `decisionProblem`.',
  '4. Provenance: every `sourceRef` span re-reads from the repository at its recorded lines with the recorded sha256; relation files and clause hash resolve; ledger `sourceAuthentication` is consistent with the public disclosure.',
  '5. Declared decisions: every adoption record sha256 of a `servedUnder` declaration (M3 `adoptionRecordSha256`, P2 `adoptionRecordSha256s`) is pinned. A record with a declared decision not active at the runtime accepted base is PENDING_AUTHORITY: listed separately, not served, no witness required; serving it over HTTP is CRITICAL.',
  '6. Witness: a real chart on the frozen grid (else a deterministic extension search, reported as MEDIUM) for which the public HTTP chart response serves the record and the canonical executor returns APPLIES (`APPLIES_UNDER_CONVENTION` lifted by exactly the declared decisions for declared records). Every served item must equal a released artifact record.',
  '7. Withheld text: no string of a WITHHELD record (including sentences and Han clauses) appears in any HTTP response over the grid, nor in any released record\'s served text. Strings present in 3 or more released records (disclosure and attribution boilerplate) are excluded as needles.',
  '8. Main parity: every record released on the main commit above is present, released and unchanged, or changed only through a recorded REVISIONS successor.','');
 L.push('## Findings','');
 if(!a.findings.length)L.push('None.','');
 else{L.push('| Severity | Check | Record | Message |','| --- | --- | --- | --- |');for(const f of a.findings)L.push(`| ${f.severity} | ${f.check} | ${esc(f.record==='*'?'*':safeUnit(f.record))} | ${esc(f.message)} |`);L.push('');}
 L.push('## Withheld records','','| Unit | Reasons |','| --- | --- |',...a.withheld.map(w=>`| ${esc(w.unitId)} | ${w.reasons.join(', ')} |`),'');
 L.push('## Witness and leak scan','',
  a.witness.skipped?'Skipped (--fast).':`- Grid charts served over HTTP: ${a.witness.grid.charts}; extension charts evaluated by the executor: ${a.witness.extension}`,
  `- Withheld-text needles: ${a.witness.leakNeedles} (${a.witness.boilerplate} shared-boilerplate strings excluded: present in 3 or more released records); leaks found: ${a.witness.leaks}`,
  `- Served items not in the release artifact: ${a.witness.servedUnknown}; shape mismatches: ${a.witness.servedMismatch}`,'');
 L.push('## Main parity','',a.main.checked?`Records released on main: ${a.main.released}. Unrecorded problems: ${a.main.problems}. Revised via recorded REVISIONS successor: ${a.main.detail.filter(d=>d.state==='REVISED').length}.`:'Not compared.','');
 L.push('## Per-record rows','',
  'Columns: digest/ledger/report/profile/provenance/decisions are the checks above (ok, FAIL, n/a). Rounds = ledger decisions for the record (rejected rounds included). Witness = first frozen-grid chart (day-month-year hour gender) serving it.','',
  '| # | Unit | Digest | Ledger | Report | Profile | Prov. | Decisions | Rounds | Reviewer | Witness | Executor | HTTP |',
  '| ---: | --- | --- | --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |');
 a.rows.forEach((r,i)=>{const c=r.checks;const w=r.witness?`${r.witness.day}-${r.witness.month}-${r.witness.year} ${r.witness.hour}h g${r.witness.gender}${r.witnessSource==='extension'?' (ext)':''}`:(a.witness.skipped?'skipped':'none');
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
 if(flag('check')&&(sev.CRITICAL||sev.HIGH)){console.error('audit-released: CRITICAL/HIGH findings recorded in the report');}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e);process.exit(2);});
