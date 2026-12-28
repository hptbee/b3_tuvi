// V3 runtime selection cardinality: 0/1/2 authorized matches. SYNTHETIC isolated approvals only.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {
 createV3Interpreter,
 createV3ReleaseRuntime,
 defaultV3Release,
 loadPublishedDomainAuthority,
 PUBLIC_V3_SCHEMA,
 V3_BOOT_ERRORS,
 V3_DOMAIN_AUTHORITY_BASE,
 V3_DOMAIN_AUTHORITY_V2_BASE
} from '../src/knowledge/v3Release/v3Runtime.js';
import {inspectAuthority,activeDecisions} from '../src/knowledge/semantics/domainContracts/authority.js';
import {readV3Inputs,readV3Text,V3_LIBRARY,V3_PATHS,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {createApp} from '../src/app.js';
import {normalizedChartCastOf,normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {aiFixtureTexts} from './fixtures/aiReleaseFixtures.mjs';
import {PILOT_TOKEN,PILOT_UNIT_ID,V3_RECORD_IDS,tokenOf,unitIdOf} from '../src/knowledge/v3Release/v3Content.js';

const root=fileURLToPath(new URL('../../',import.meta.url)),NOW=Date.parse('2026-10-27T00:00:00Z');
const input={day:10,month:3,year:1993,hour:12,gender:1},selection={starId:'tham_lang',palaceId:'phuc_duc'};
const real=readV3Inputs(V3_LIBRARY,root);
const approvedArtifact=approve=>deriveV3Release(aiFixtureTexts(V3_LIBRARY,real.packet,{approve}),{now:NOW}).artifact;
const pilotRecord=()=>structuredClone(approvedArtifact([PILOT_TOKEN]).candidates.find(c=>c.publication==='released'&&c.publicContent.starId==='tham_lang'));
const applies=()=>()=>({unitId:PILOT_UNIT_ID,result:'APPLIES',conventions:[]});
const emptyShape=(out,availability,sel=selection)=>{assert.deepEqual(Object.keys(out).sort(),['availability','interpretations','schema','selection','undetermined']);assert.equal(out.schema,PUBLIC_V3_SCHEMA);assert.equal(out.schema,'b3.v3-public-interpretations/2');assert.equal(out.availability,availability);assert.deepEqual(out.selection,sel);assert.deepEqual(out.interpretations,[]);assert.equal(out.undetermined,false);};

test('0 authorized records: none_released; executor never prepared',()=>{
 let calls=0;const r=createV3Interpreter([],{root,executorFactory:()=>{calls++;return applies();}});
 assert.equal(r.releasedCount(),0);emptyShape(r.interpret(input,selection),'none_released');assert.equal(calls,0);
});

test('a failing executor build is attempted once per interpreter and fails closed as not_evaluable',t=>{
 const record=pilotRecord();let calls=0;const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const r=createV3Interpreter([record],{root,executorFactory:()=>{calls++;throw Error('SYNTHETIC_BUILD_FAILURE');}});
 for(let i=0;i<3;i++)emptyShape(r.interpret(input,selection),'not_evaluable');
 assert.equal(calls,1);assert.equal(errors.length,1);assert.equal(errors[0],V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE);
 assert.ok(!errors[0].includes('SYNTHETIC_BUILD_FAILURE'));
 assert.deepEqual(r.bootDiagnostics(),[V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE]);
 assert.equal(r.readinessStatus(),'unavailable');
});

test('1 authorized match is unchanged: served through the real compiler; a non-matching selection is no_applicable',()=>{
 const record=pilotRecord();assert.ok(record,'synthetic approval must release the pilot');
 const r=createV3Interpreter([record],{root});assert.equal(r.releasedCount(),1);
 const out=r.interpret(input,selection);assert.equal(out.availability,'released');assert.equal(out.interpretations.length,1);
 assert.equal(out.interpretations[0].starId,'tham_lang');assert.equal(out.interpretations[0].applicability,'APPLIES');
 {const sel={starId:'tham_lang',palaceId:'menh'};emptyShape(r.interpret(input,sel),'no_applicable',sel);}
 // Parity with the governed runtime built from the same synthetic approval.
 const x=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[PILOT_TOKEN]}),a=deriveV3Release(x,{now:NOW}).artifact;
 assert.deepEqual(createV3ReleaseRuntime(x,JSON.stringify(a),{root,now:NOW}).interpret(input,selection),out);
});

test('a noncanonical duplicate record fails closed as not_evaluable in either order without disclosing either record',()=>{
 const first=pilotRecord(),second={...structuredClone(first),candidateId:first.candidateId+'-dup'};
 second.publicContent.paragraphs=['SYNTHETIC SECOND RECORD'];
 for(const records of [[first,second],[second,first]]){
  const r=createV3Interpreter(records,{root,executorFactory:()=>applies()});
  const out=r.interpret(input,selection);emptyShape(out,'not_evaluable');
  const text=JSON.stringify(out);
  for(const leak of [first.candidateId,'SYNTHETIC SECOND RECORD','-dup',first.publicContent.paragraphs[0],'"2"','count'])assert.ok(!text.includes(leak),`leaked ${leak}`);
  // Identical bytes to any other not_evaluable for this selection: nothing reveals the cardinality.
  assert.equal(text,JSON.stringify(createV3Interpreter([first],{root,executorFactory:()=>()=>null}).interpret(input,selection)));
  // Zero-match selection (this interpreter holds only tham_lang/phuc_duc records) stays no_applicable.
  {const sel={starId:'vu_khuc',palaceId:'thien_di'};emptyShape(r.interpret(input,sel),'no_applicable',sel);}
 }
});

test('contract /2: several canonical authorized matches are each evaluated and every unconditional APPLIES is served in artifact order',()=>{
 const first=pilotRecord(),second=structuredClone(first);
 second.candidateId=tokenOf('P2:tham_lang:phuc_duc:9');second.publicContent.paragraphs=['SYNTHETIC SECOND RECORD'];
 const ids=[unitIdOf(first.candidateId),unitIdOf(second.candidateId)];
 const executions=[];
 const run=(results,records=[first,second])=>createV3Interpreter(records,{root,executorFactory:()=>(chart,unitId)=>{executions.push(unitId);const r=results[unitId];return r?{unitId,...r}:null;}}).interpret(input,selection);
 const applies_={result:'APPLIES',conventions:[]},no={result:'DOES_NOT_APPLY',conventions:[]},excluded={result:'EXCLUDED',conventions:[]};
 const paragraphs=out=>out.interpretations.map(i=>i.paragraphs[0]);
 // Both apply: both served, artifact order, nothing undetermined; both records were evaluated.
 let out=run({[ids[0]]:applies_,[ids[1]]:applies_});
 assert.equal(out.availability,'released');assert.equal(out.undetermined,false);assert.equal(out.interpretations.length,2);
 assert.deepEqual(paragraphs(out),[first.publicContent.paragraphs[0],'SYNTHETIC SECOND RECORD']);assert.deepEqual(executions.splice(0),ids);
 assert.deepEqual(paragraphs(run({[ids[0]]:applies_,[ids[1]]:applies_},[second,first])),['SYNTHETIC SECOND RECORD',first.publicContent.paragraphs[0]]);
 for(const item of out.interpretations)assert.equal(item.applicability,'APPLIES');
 // One does not apply (or is excluded): served alone and NOT undetermined.
 for(const negative of [no,excluded]){out=run({[ids[0]]:applies_,[ids[1]]:negative});assert.equal(out.availability,'released');assert.equal(out.undetermined,false);assert.equal(out.interpretations.length,1);}
 // One cannot be determined (CONTESTED, convention-dependent APPLIES, unknown unit, failed execution): the other is served, undetermined is true.
 const throwing=()=>{throw Error('boom');};
 for(const unknown of [{result:'CONTESTED',conventions:[]},{result:'APPLIES',conventions:['X']},{result:'UNRESOLVED',conventions:[]},{result:'NOT_EVALUABLE',conventions:[]},null]){
  out=run({[ids[0]]:applies_,...(unknown?{[ids[1]]:unknown}:{})});
  assert.equal(out.availability,'released');assert.equal(out.undetermined,true);assert.deepEqual(paragraphs(out),[first.publicContent.paragraphs[0]]);
  assert.ok(!JSON.stringify(out).includes('SYNTHETIC SECOND RECORD'));
 }
 out=createV3Interpreter([first,second],{root,executorFactory:()=>(chart,unitId)=>{if(unitId===ids[1])throwing();return {unitId,...applies_};}}).interpret(input,selection);
 assert.equal(out.availability,'released');assert.equal(out.undetermined,true);assert.equal(out.interpretations.length,1);
 // A convention-dependent APPLIES is never served as unconditional.
 // No APPLIES item: any undetermined record makes the selection not_evaluable, otherwise no_applicable; undetermined is never true without released.
 emptyShape(run({[ids[0]]:no,[ids[1]]:{result:'CONTESTED',conventions:[]}}),'not_evaluable');
 emptyShape(run({[ids[0]]:{result:'APPLIES',conventions:['X']},[ids[1]]:no}),'not_evaluable');
 emptyShape(run({}),'not_evaluable');
 emptyShape(run({[ids[0]]:no,[ids[1]]:excluded}),'no_applicable');
 // A wrong unit id in a result never counts as an answer for the record.
 emptyShape(run({[ids[0]]:{unitId:'x',result:'APPLIES',conventions:[]}}),'not_evaluable');
});

test('a negative carrying a decisive convention is undetermined, never a settled negative; convention-free negatives stay no_applicable',()=>{
 const first=pilotRecord(),second=structuredClone(first);
 second.candidateId=tokenOf('P2:tham_lang:phuc_duc:9');second.publicContent.paragraphs=['SYNTHETIC SECOND RECORD'];
 const ids=[unitIdOf(first.candidateId),unitIdOf(second.candidateId)];
 const run=(results,records=[first,second])=>createV3Interpreter(records,{root,executorFactory:()=>(chart,unitId)=>{const r=results[unitId];return r?{unitId,...r}:null;}}).interpret(input,selection);
 const applies_={result:'APPLIES',conventions:[]};
 for(const negative of [{result:'EXCLUDED',conventions:['EX-1']},{result:'DOES_NOT_APPLY',conventions:['X']}]){
  // Nothing served: not_evaluable, not no_applicable.
  emptyShape(run({[ids[0]]:negative,[ids[1]]:negative}),'not_evaluable');
  emptyShape(run({[ids[0]]:negative,[ids[1]]:{result:'DOES_NOT_APPLY',conventions:[]}}),'not_evaluable');
  // Next to a served APPLIES: released, but undetermined.
  const out=run({[ids[0]]:applies_,[ids[1]]:negative});
  assert.equal(out.availability,'released');assert.equal(out.undetermined,true);assert.equal(out.interpretations.length,1);
 }
 for(const negative of [{result:'EXCLUDED',conventions:[]},{result:'DOES_NOT_APPLY',conventions:[]}]){
  emptyShape(run({[ids[0]]:negative,[ids[1]]:negative}),'no_applicable');
  const out=run({[ids[0]]:applies_,[ids[1]]:negative});
  assert.equal(out.availability,'released');assert.equal(out.undetermined,false);assert.equal(out.interpretations.length,1);
 }
});

test('ambiguity is per selection: another star with exactly one match still releases',()=>{
 const all=approvedArtifact(V3_RECORD_IDS).candidates.filter(c=>c.publication==='released');
 const pilot=all.find(c=>c.publicContent.starId==='tham_lang'),vu=all.find(c=>c.publicContent.starId==='vu_khuc');assert.ok(pilot&&vu);
 const r=createV3Interpreter([pilot,{...structuredClone(pilot),candidateId:pilot.candidateId+'-dup'},vu],{root});
 assert.equal(r.interpret(input,selection).availability,'not_evaluable');
 assert.equal(r.interpret(input,{starId:'vu_khuc',palaceId:'thien_di'}).availability,'released');
});

test('star absent from the selected palace is no_applicable for both 1 and 2 matching records (no cardinality oracle)',()=>{
 let absent=null;
 for(let hour=0;hour<24&&!absent;hour+=2)for(const day of [1,5,10,15,20,25]){const b={day,month:3,year:1993,hour,gender:1},c=normalizedChartOf(b);
  if(c?.ok&&!c.palaces.find(p=>p.functionId==='phuc_duc')?.stars.some(s=>s.starId==='tham_lang')){absent=b;break;}}
 assert.ok(absent,'need a chart without tham_lang in phuc_duc');
 const first=pilotRecord(),second={...structuredClone(first),candidateId:first.candidateId+'-dup'};
 let calls=0;const factory=()=>{calls++;return applies();};
 const one=createV3Interpreter([first],{root,executorFactory:factory}).interpret(absent,selection);
 const two=createV3Interpreter([first,second],{root,executorFactory:factory}).interpret(absent,selection);
 emptyShape(one,'no_applicable');emptyShape(two,'no_applicable');assert.equal(JSON.stringify(one),JSON.stringify(two));assert.equal(calls,0);
});

test('defaultV3Release with current strict clock reports 1354 released, ready status, and empty boot diagnostics',()=>{
 assert.equal(defaultV3Release.releasedCount(),1354);
 assert.equal(defaultV3Release.readinessStatus(),'ready');
 assert.deepEqual(defaultV3Release.bootDiagnostics(),[]);
 assert.equal(Object.isFrozen(defaultV3Release.bootDiagnostics()),true);
});

test('clock behind release evidence yields 0 authorized records, CLOCK_BEHIND_RELEASE_EVIDENCE, and unavailable readiness',t=>{
 const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const artifactText=readV3Text(root,V3_PATHS.artifact);
 const pastRuntime=createV3ReleaseRuntime(real,artifactText,{root,now:Date.parse('2025-01-01T00:00:00Z')});
 assert.equal(pastRuntime.releasedCount(),0);
 assert.equal(pastRuntime.readinessStatus(),'unavailable');
 assert.ok(pastRuntime.bootDiagnostics().includes(V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE));
 assert.ok(errors.includes(V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE));
 assert.ok(errors.every(msg=>Object.values(V3_BOOT_ERRORS).includes(msg)));
});

test('corrupt artifact JSON records ARTIFACT_MISMATCH_OR_CORRUPT and reports unavailable without leaking raw errors',t=>{
 const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const corruptRuntime=createV3ReleaseRuntime(real,'{not-valid-json-SECRET_SENTINEL',{root});
 assert.equal(corruptRuntime.releasedCount(),0);
 assert.equal(corruptRuntime.readinessStatus(),'unavailable');
 assert.deepEqual(corruptRuntime.bootDiagnostics(),[V3_BOOT_ERRORS.ARTIFACT_MISMATCH_OR_CORRUPT]);
 assert.deepEqual(errors,[V3_BOOT_ERRORS.ARTIFACT_MISMATCH_OR_CORRUPT]);
 assert.ok(!errors.join(' ').includes('SECRET_SENTINEL'));
});

test('missing V1 authority records AUTHORITY_V1_UNAVAILABLE and reports degraded readiness',t=>{
 const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const artifactText=readV3Text(root,V3_PATHS.artifact);
 const r=createV3ReleaseRuntime(real,artifactText,{root,domainAuthority:()=>null});
 assert.ok(r.releasedCount()>0,'undeclared records remain available when V1 authority is unavailable');
 assert.equal(r.readinessStatus(),'degraded');
 assert.deepEqual(r.bootDiagnostics(),[V3_BOOT_ERRORS.AUTHORITY_V1_UNAVAILABLE]);
 assert.deepEqual(errors,[V3_BOOT_ERRORS.AUTHORITY_V1_UNAVAILABLE]);
});

test('degraded V2 authority records AUTHORITY_V2_DEGRADED and reports degraded readiness',t=>{
 const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const artifactText=readV3Text(root,V3_PATHS.artifact);
 const r=createV3ReleaseRuntime(real,artifactText,{
  root,
  domainAuthority:(repoRoot,now)=>loadPublishedDomainAuthority(repoRoot,now,V3_DOMAIN_AUTHORITY_BASE,'0'.repeat(40))
 });
 assert.ok(r.releasedCount()>0,'V1 records remain available when V2 authority degrades');
 assert.equal(r.readinessStatus(),'degraded');
 assert.ok(r.bootDiagnostics().includes(V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED));
 assert.ok(errors.includes(V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED));
 assert.ok(errors.every(msg=>Object.values(V3_BOOT_ERRORS).includes(msg)));
});

test('throwing executor scrubs secret sentinel from logs and flips readinessStatus to unavailable',t=>{
 const errors=[];t.mock.method(console,'error',(...a)=>errors.push(a.join(' ')));
 const sentinel='SECRET_EXECUTOR_SENTINEL_XYZ';
 const record=pilotRecord();
 const r=createV3Interpreter([record],{root,executorFactory:()=>{throw Error(`boom ${sentinel}`);}});
 assert.equal(r.readinessStatus(),'ready');
 emptyShape(r.interpret(input,selection),'not_evaluable');
 assert.equal(r.readinessStatus(),'unavailable');
 assert.deepEqual(r.bootDiagnostics(),[V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE]);
 assert.deepEqual(errors,[V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE]);
 assert.ok(!errors.join(' ').includes(sentinel));
});

test('GET /api/health exposes v3Release readiness without invoking executorFactory',async t=>{
 t.mock.method(console,'log',()=>{});
 const getJson=async app=>{
  const server=http.createServer(app);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
   const {port}=server.address();
   const res=await fetch(`http://127.0.0.1:${port}/api/health`);
   assert.equal(res.status,200);
   return await res.json();
  }finally{
   await new Promise(resolve=>server.close(resolve));
  }
 };
 let executorCalls=0;
 const readyRuntime=createV3Interpreter([pilotRecord()],{root,executorFactory:()=>{executorCalls++;return applies();}});
 const artifactText=readV3Text(root,V3_PATHS.artifact);
 const degradedRuntime=createV3ReleaseRuntime(real,artifactText,{root,domainAuthority:()=>null,executorFactory:()=>{executorCalls++;return applies();}});
 const unavailableRuntime=createV3Interpreter([],{root,executorFactory:()=>{executorCalls++;return applies();}});
 for(const [runtime,expected] of [[readyRuntime,'ready'],[degradedRuntime,'degraded'],[unavailableRuntime,'unavailable']]){
  const body=await getJson(createApp({v3Release:runtime}));
  assert.deepEqual(Object.keys(body).sort(),['database','status','v3Release']);
  assert.equal(body.v3Release,expected);
 }
 assert.equal(executorCalls,0,'GET /api/health must never trigger executorFactory');
});

test('MDC-LEVELC/2 derived_fallback matrix (NC-01..NC-09, NC-11) and 4-key capability gate',()=>{
 const LEVELC2_KEYS=[
  'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01',
  'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01'
 ];
 const capability=loadPublishedDomainAuthority(root,Date.now(),V3_DOMAIN_AUTHORITY_BASE,V3_DOMAIN_AUTHORITY_V2_BASE);
 const capReport=inspectAuthority(capability);
 assert.equal(capReport?.adopted,true);
 const active=activeDecisions(capability);
 for(const k of LEVELC2_KEYS)assert.equal(active.has(k),true,`expected active MDC-LEVELC/2 key ${k}`);
 const v1OnlyCapability=loadPublishedDomainAuthority(root,Date.now(),V3_DOMAIN_AUTHORITY_BASE,null);
 const formDecision=[...active].find(k=>k.startsWith('MDC-D2P3/1#'))??'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01';
 const derivedDecision='MDC-LEVELC/1#OD-SUP-DERIVED-01';

 const findCast=pred=>{
  for(let year=1985;year<=1995;year+=1)for(let month=1;month<=12;month+=1)for(const day of [1,8,15,22])for(let hour=0;hour<24;hour+=2){
   const cast=normalizedChartCastOf({day,month,year,hour,gender:1,name:''});
   if(cast?.chart?.ok&&pred(cast.chart))return cast;
  }
  return null;
 };
 const sel={starId:'ta_phu',palaceId:'menh'};
 const presentCast=findCast(ch=>Boolean(ch.palaces.find(p=>p.functionId==='menh')?.stars.some(s=>s.starId==='ta_phu')));
 const vcdAbsentCast=findCast(ch=>{
  const p=ch.palaces.find(x=>x.functionId==='menh');
  return Boolean(p)&&!p.stars.some(s=>s.category==='chinh_tinh')&&!p.stars.some(s=>s.starId==='ta_phu');
 });
 assert.ok(presentCast,'need a real chart with ta_phu in menh');
 assert.ok(vcdAbsentCast,'need a real VCD menh chart without ta_phu');

 const baseContent=(tag,starId='ta_phu',palace='menh')=>({
  starId,palace,cohostStarIds:[],polarity:'mixed',paragraphs:[`SYN_${tag}`],
  conditionVi:'SYN điều kiện kiểm thử.',exclusionVi:'SYN không có loại trừ bổ sung.',cautionVi:'SYN lưu ý kiểm thử.',
  sourceExplanationVi:'SYN giải thích nguồn.',relationNoticeVi:'SYN phạm vi kiểm thử.',attributionVi:'SYN Nguồn giả lập.',
  sourceDisclosureVi:'SYN công bố nguồn.'
 });
 const expUnit1='P2:ta_phu:menh:2',expUnit2='P2:ta_phu:menh:3',drvUnit='P2:ta_phu:menh:1',frmUnit='P3:formation:phu_bat_giap_menh:1';
 const mkRec=(unitId,tag,{servedUnder,extra={}}={})=>({
  candidateId:tokenOf(unitId),
  contentDigest:'a'.repeat(64),
  publication:'released',
  provenance:{noteVi:'SYN nguồn kiểm thử'},
  ...(servedUnder?{servedUnder:{decisions:servedUnder}}:{}),
  publicContent:{...baseContent(tag),...extra}
 });
 const exp1=mkRec(expUnit1,'EXPLICIT_1');
 const exp2=mkRec(expUnit2,'EXPLICIT_2');
 const drv=mkRec(drvUnit,'DERIVED_1',{servedUnder:[derivedDecision]});
 const frm=mkRec(frmUnit,'FORMATION_PEER',{servedUnder:[formDecision],extra:{formationName:'Phụ Bật Giáp Mệnh',cohostStarIds:['huu_bat']}});
 const lifted=(unitId,decisions,report=capReport,extra={})=>({
  unitId,result:'APPLIES_UNDER_CONVENTION',conventions:[],
  domainContracts:{authorityMode:report.mode,adopted:true,simulated:false,lifted:true,flags:[],reasons:[],decisions:[...decisions]},
  ...extra
 });
 const formLifted=lifted(frmUnit,[formDecision],capReport,{formationAttachment:{matchedAnchor:'menh',peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false}}});
 const runWith=(records,resultsMap,{cap=capability,cast=presentCast,certainty='COMPUTED',onEval=null}={})=>{
  const r=createV3Interpreter(records,{root,capability:cap,executorFactory:()=>(chart,unitId)=>{
   onEval?.(unitId);
   const res=resultsMap[unitId];
   if(typeof res==='function')return res(unitId);
   return res??null;
  }});
  return r.interpretCastIdentified(cast,certainty,sel);
 };
 const cfDna=unitId=>({unitId,result:'DOES_NOT_APPLY',conventions:[]});
 const cfExc=unitId=>({unitId,result:'EXCLUDED',conventions:[]});
 const cfApp=unitId=>({unitId,result:'APPLIES',conventions:[]});

 // NC-01 (Happy path): all explicit results convention-free DOES_NOT_APPLY => derived_fallback served.
 {
  const evalOrder=[];
  const {response:out,served,undetermined,traceStatus}=runWith([drv,exp1,exp2],{
   [expUnit1]:cfDna(expUnit1),[expUnit2]:cfDna(expUnit2),[drvUnit]:lifted(drvUnit,[derivedDecision])
  },{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'released');
  assert.equal(out.undetermined,false);
  assert.equal(out.interpretations.length,1);
  assert.equal(out.interpretations[0].regime,'derived_fallback');
  assert.equal(out.interpretations[0].paragraphs[0],'SYN_DERIVED_1');
  assert.deepEqual(evalOrder,[expUnit1,expUnit2,drvUnit],'explicit records must evaluate before derived_fallback');
  assert.equal(traceStatus,'COMPLETE');
  assert.deepEqual(served.map(s=>s.unitId),[drvUnit]);
  assert.deepEqual(undetermined,[]);
 }
 // Gate check: without MDC-LEVELC/2 (V1-only capability), derived_fallback must NOT fire.
 {
  const evalOrder=[];
  const v1Report=inspectAuthority(v1OnlyCapability);
  const {response:out}=runWith([exp1,drv],{
   [expUnit1]:cfDna(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision],v1Report)
  },{cap:v1OnlyCapability,onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'no_applicable');
  assert.deepEqual(evalOrder,[expUnit1]);
 }
 // NC-02 (Mixed DOES_NOT_APPLY + APPLIES / lifted APPLIES_UNDER_CONVENTION): explicit only, no fallback.
 {
  const evalOrder=[];
  const {response:out}=runWith([exp1,exp2,drv],{
   [expUnit1]:cfDna(expUnit1),[expUnit2]:cfApp(expUnit2),[drvUnit]:lifted(drvUnit,[derivedDecision])
  },{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'released');
  assert.equal(out.undetermined,false);
  assert.deepEqual(out.interpretations.map(i=>i.paragraphs[0]),['SYN_EXPLICIT_2']);
  assert.equal(out.interpretations[0].regime,undefined);
  assert.deepEqual(evalOrder,[expUnit1,expUnit2]);

  const liftedExpDecision=[...active][0];
  const exp2Lifted=mkRec(expUnit2,'EXPLICIT_2_LIFTED',{servedUnder:[liftedExpDecision]});
  const liftedRes=runWith([exp1,exp2Lifted,drv],{
   [expUnit1]:cfDna(expUnit1),[expUnit2]:lifted(expUnit2,[liftedExpDecision]),[drvUnit]:lifted(drvUnit,[derivedDecision])
  }).response;
  assert.equal(liftedRes.availability,'released');
  assert.deepEqual(liftedRes.interpretations.map(i=>i.paragraphs[0]),['SYN_EXPLICIT_2_LIFTED']);
 }
 // NC-03 (EXCLUDED convention-free, alone or mixed with DOES_NOT_APPLY): never triggers fallback, no_applicable.
 for(const [recs,map] of [
  [[exp1,drv],{[expUnit1]:cfExc(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision])}],
  [[exp1,exp2,drv],{[expUnit1]:cfDna(expUnit1),[expUnit2]:cfExc(expUnit2),[drvUnit]:lifted(drvUnit,[derivedDecision])}]
 ]){
  const evalOrder=[];
  const {response:out}=runWith(recs,map,{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'no_applicable');
  assert.equal(out.undetermined,false);
  assert.equal(evalOrder.includes(drvUnit),false);
 }
 // NC-04 (undetermined — non-empty conventions): never triggers fallback, not_evaluable.
 for(const badNeg of [{result:'DOES_NOT_APPLY',conventions:['EX-1']},{result:'EXCLUDED',conventions:['EX-1']}]){
  const evalOrder=[];
  const {response:out}=runWith([exp1,exp2,drv],{
   [expUnit1]:cfDna(expUnit1),[expUnit2]:{unitId:expUnit2,...badNeg},[drvUnit]:lifted(drvUnit,[derivedDecision])
  },{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'not_evaluable');
  assert.equal(evalOrder.includes(drvUnit),false);
 }
 // NC-05 (undetermined — executor null, wrong unitId, or throw): never triggers fallback, not_evaluable.
 for(const badExec of [null,{unitId:'P2:wrong:menh:9',result:'DOES_NOT_APPLY',conventions:[]},()=>{throw Error('boom');}]){
  const evalOrder=[];
  const {response:out}=runWith([exp1,drv],{
   [expUnit1]:badExec,[drvUnit]:lifted(drvUnit,[derivedDecision])
  },{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'not_evaluable');
  assert.equal(evalOrder.includes(drvUnit),false);
 }
 // NC-06 (CONTESTED / UNRESOLVED / NOT_EVALUABLE): never triggers fallback, not_evaluable.
 for(const st of ['CONTESTED','UNRESOLVED','NOT_EVALUABLE']){
  const evalOrder=[];
  const {response:out}=runWith([exp1,drv],{
   [expUnit1]:{unitId:expUnit1,result:st,conventions:[]},[drvUnit]:lifted(drvUnit,[derivedDecision])
  },{onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'not_evaluable');
  assert.equal(evalOrder.includes(drvUnit),false);
 }
 // NC-07 (not_evaluable calendar / invalid chart): never triggers fallback.
 {
  let evals=0;
  const r1=runWith([exp1,drv],{[expUnit1]:cfDna(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision])},{certainty:'UNCERTAIN',onEval:()=>{evals+=1;}}).response;
  const r2=runWith([exp1,drv],{[expUnit1]:cfDna(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision])},{cast:{chart:{ok:false,palaces:[]}},onEval:()=>{evals+=1;}}).response;
  assert.equal(r1.availability,'not_evaluable');
  assert.equal(r2.availability,'not_evaluable');
  assert.equal(evals,0);
 }
 // NC-08 (formation_peer coexistence — F-06): both derived_fallback and formation_peer served in artifact order.
 {
  const {response:out,served,traceStatus}=runWith([frm,exp1,drv],{
   [expUnit1]:cfDna(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision]),[frmUnit]:formLifted
  });
  assert.equal(out.availability,'released');
  assert.equal(out.undetermined,false);
  assert.deepEqual(out.interpretations.map(i=>i.regime),['formation_peer','derived_fallback']);
  assert.equal(traceStatus,'COMPLETE');
  assert.deepEqual(served.map(s=>s.unitId),[frmUnit,drvUnit]);
 }
 // NC-09 (formation_peer alone with 0 explicit records): emits derived_rule (NOT derived_fallback) + formation_peer.
 {
  const {response:out,served,traceStatus}=runWith([drv,frm],{
   [drvUnit]:lifted(drvUnit,[derivedDecision]),[frmUnit]:formLifted
  });
  assert.equal(out.availability,'released');
  assert.equal(out.undetermined,false);
  assert.deepEqual(out.interpretations.map(i=>i.regime),['derived_rule','formation_peer']);
  assert.equal(traceStatus,'COMPLETE');
  assert.deepEqual(served.map(s=>s.unitId),[drvUnit,frmUnit]);
 }
 // NC-11 (VCD menh absent anchor star): only formation_peer eligible; derived_fallback never fires.
 {
  const evalOrder=[];
  const {response:out}=runWith([exp1,drv,frm],{
   [expUnit1]:cfDna(expUnit1),[drvUnit]:lifted(drvUnit,[derivedDecision]),[frmUnit]:formLifted
  },{cast:vcdAbsentCast,onEval:id=>evalOrder.push(id)});
  assert.equal(out.availability,'released');
  assert.deepEqual(out.interpretations.map(i=>i.regime),['formation_peer']);
  assert.deepEqual(evalOrder,[frmUnit]);
 }
});
