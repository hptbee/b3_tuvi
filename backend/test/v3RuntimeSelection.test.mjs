// V3 runtime selection cardinality: 0/1/2 authorized matches. SYNTHETIC isolated approvals only.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createV3Interpreter,createV3ReleaseRuntime,PUBLIC_V3_SCHEMA} from '../src/knowledge/v3Release/v3Runtime.js';
import {readV3Inputs,V3_LIBRARY,deriveV3Release} from '../scripts/buildV3Release.mjs';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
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
 assert.equal(calls,1);assert.equal(errors.length,1);assert.match(errors[0],/SYNTHETIC_BUILD_FAILURE/);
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
