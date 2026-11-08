// Engine replay evidence only. Literal host/cohost expectations precede the cast.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {castLocalChart,LOCAL_PROFILE} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
export const root=fileURLToPath(new URL('../../../../',import.meta.url));
export const DIR='docs/engineering/supporting-campaign/thien-khong-menh';
const expectedCases=[
 ['dao-positive',1986,3,10,0,1,3,4,'COMPUTED',true,false],
 ['hong-positive-profile-only',1985,3,10,2,1,2,3,'COMPUTED',false,true],
 ['host-without-either-cohost',1987,3,10,22,1,4,5,'COMPUTED',false,false],
 ['dao-pair-outside-menh',1986,3,10,2,1,3,3,'COMPUTED',false,false],
 ['dao-female-positive',1986,3,10,0,-1,3,4,'COMPUTED',true,false],
 ['uncertain-nominal-hong-positive',1967,7,20,22,1,8,9,'BOUNDARY_UNCERTAIN',false,true]
];
const files=['backend/src/engine/tuviRules.mjs','backend/src/engine/normalizeChart.js','backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json','backend/src/knowledge/semantics/interpretationV3/natalCast.js'];
const hash=s=>createHash('sha256').update(s).digest('hex');
export function buildControls(){
 const observations=expectedCases.map(([id,year,month,day,hour,gender,yearBranch,menhBranch,certainty,dao,hong])=>{
  const input={year,month,day,hour,gender},cast=castLocalChart(input),menh=cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.deepEqual([cast.lunarInfo.chiIndex,menh.branchId,cast.calendar.certainty],[yearBranch,menhBranch,certainty],'LITERAL_ANCHOR:'+id);
  const expected={dao_hoa:dao,hong_loan:hong};
  const actual=Object.fromEntries(['dao_hoa','hong_loan'].map(cohost=>[cohost,menh.stars.some(s=>s.starId==='thien_khong')&&menh.stars.some(s=>s.starId===cohost)]));
  assert.deepEqual(actual,expected,'LITERAL_GEOMETRY:'+id);
  return {id,class:'ENGINE_CAST',input,observed:{calendarCertainty:certainty,birthYearBranch:yearBranch,menhBranch,menhStarIds:menh.stars.map(s=>s.starId),namedStarBranches:Object.fromEntries(['thien_khong','dia_khong','dao_hoa','hong_loan'].map(id=>[id,cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId===id)).branchId]))},expectedStructuralMatch:expected,expectedSourceConjunction:certainty==='COMPUTED'?Object.fromEntries(Object.entries(expected).map(([key,val])=>[key,val?'TRUE':'FALSE'])):{dao_hoa:'NOT_EVALUABLE',hong_loan:'NOT_EVALUABLE'},actualInterpretationEvaluation:'NOT_IMPLEMENTED'};
 });
 return {schema:'b3.supporting-thien-khong-engine-controls/1',profile:LOCAL_PROFILE,limitations:['ENGINE_CAST_NOT_INDEPENDENT_NATAL_ORACLE','LITERAL_NAMED_HOST_COHOST_GEOMETRY_NOT_APPLICABILITY','UNKNOWN_IS_REAL_NATAL_CALENDAR_CLOSURE','T1_HONG_LOAN_PLACEMENT_AMBIGUITY_UNRESOLVED','NO_RUNTIME_REGISTRATION_OR_EDITORIAL_APPROVAL'],enginePins:Object.fromEntries(files.map(p=>[p,hash(fs.readFileSync(root+p,'utf8').replaceAll('\r\n','\n'))])),observations};
}
export const serializeControls=value=>JSON.stringify(value,null,2)+'\n';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);assert(args.length<=1&&args.every(a=>['--write','--check'].includes(a)));
 const output=serializeControls(buildControls()),file=root+DIR+'/engine-controls.json';
 if(args[0]==='--write')fs.writeFileSync(file,output);else assert.equal(fs.readFileSync(file,'utf8'),output,'ENGINE_CONTROLS_STALE');
 console.log('Six ENGINE_CAST source-geometry controls reproduced; no interpretation evaluator or release invoked.');
}
