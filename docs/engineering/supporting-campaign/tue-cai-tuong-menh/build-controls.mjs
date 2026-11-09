// Literal ENGINE_CAST geometry controls, not interpretation or independent natal truth.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {castLocalChart,LOCAL_PROFILE} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
export const root=fileURLToPath(new URL('../../../../',import.meta.url));
export const DIR='docs/engineering/supporting-campaign/tue-cai-tuong-menh';
const cases=[
 ['tue-cai-positive',1985,3,10,4,1,2,'COMPUTED',true,true,false],
 ['tue-cai-pair-outside-menh',1985,3,10,2,1,3,'COMPUTED',false,false,false],
 ['tue-host-without-cai',1986,3,10,2,1,3,'COMPUTED',true,false,false],
 ['uncertain-tue-cai-nominal-positive',1967,7,20,0,1,8,'BOUNDARY_UNCERTAIN',true,true,false],
 ['tuong-female-host-positive',1985,3,10,16,-1,8,'COMPUTED',false,false,true],
 ['tuong-male-host-sex-negative',1985,3,10,8,1,12,'COMPUTED',false,false,true],
 ['tuong-female-nonhost',1985,3,10,8,-1,12,'COMPUTED',false,false,false],
 ['uncertain-tuong-female-nominal-positive',1967,7,20,18,-1,11,'BOUNDARY_UNCERTAIN',false,false,true]
];
const files=['backend/src/engine/tuviRules.mjs','backend/src/engine/normalizeChart.js','backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json','backend/src/knowledge/semantics/interpretationV3/natalCast.js'];
const hash=s=>createHash('sha256').update(s).digest('hex');
export function buildControls(){
 const observations=cases.map(([id,year,month,day,hour,gender,branch,certainty,tue,cai,tuong])=>{
  const input={year,month,day,hour,gender},cast=castLocalChart(input),menh=cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.deepEqual([menh.branchId,cast.calendar.certainty,cast.normalizedChart.input.gender],[branch,certainty,gender],id+':literal natal anchors');
  const geometric=Object.fromEntries(['thai_tue','hoa_cai','tuong_quan'].map(star=>[star,menh.stars.some(s=>s.starId===star)]));
  assert.deepEqual(geometric,{thai_tue:tue,hoa_cai:cai,tuong_quan:tuong},id+':literal star geometry');
  const nominal={tue_cai:tue&&cai,tuong_female:tuong&&gender===-1};
  return {id,class:'ENGINE_CAST',input,observed:{calendarCertainty:certainty,menhBranch:branch,nativeSex:gender===1?'male':'female',menhStarIds:menh.stars.map(s=>s.starId),namedStarBranches:Object.fromEntries(['thai_tue','hoa_cai','tuong_quan'].map(id=>[id,cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId===id)).branchId]))},expectedSourceGeometry:geometric,expectedNominalConjunction:nominal,expectedFutureSourceResult:Object.fromEntries(Object.entries(nominal).map(([id,value])=>[id,certainty==='COMPUTED'?(value?'TRUE':'FALSE'):'NOT_EVALUABLE'])),actualInterpretationEvaluation:'NOT_IMPLEMENTED'};
 });
 return {schema:'b3.supporting-tue-cai-tuong-engine-controls/1',profile:LOCAL_PROFILE,limitations:['ENGINE_CAST_NOT_INDEPENDENT_NATAL_ORACLE','LITERAL_SOURCE_GEOMETRY_NOT_APPLICABILITY','ACTUAL_UNCERTAIN_NOMINAL_POSITIVES_NOT_SYNTHETIC_STAR_MOVES','NO_CANONICAL_REGISTRATION_REVIEW_OR_RELEASE'],enginePins:Object.fromEntries(files.map(file=>[file,hash(fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n'))])),observations,syntheticMissingSex:{class:'SYNTHETIC_MISSING_OPERAND_REQUIREMENT',basedOn:'tuong-female-host-positive',missingOperand:'nativeSex',requiredLeafStatus:'UNKNOWN_OR_UNRESOLVED',requiredApplicability:'NOT_EVALUABLE_IF_REQUIRED_NATAL_INPUT_MISSING',actualInterpretationEvaluation:'NOT_IMPLEMENTED',notice:'Do not invent a reachable birth input with unknown sex; the chart input validator rejects missing gender.'}};
}
export const serializeControls=data=>JSON.stringify(data,null,2)+'\n';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);assert(args.length<=1&&args.every(a=>['--write','--check'].includes(a)));
 const output=serializeControls(buildControls()),file=root+DIR+'/engine-controls.json';
 if(args[0]==='--write')fs.writeFileSync(file,output);else assert.equal(fs.readFileSync(file,'utf8'),output,'ENGINE_CONTROLS_STALE');
 console.log('Eight ENGINE_CAST geometry controls reproduced; no interpretation evaluator or release invoked.');
}
