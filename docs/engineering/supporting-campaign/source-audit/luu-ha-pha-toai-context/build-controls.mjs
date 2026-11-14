// ENGINE_CAST geometry only; not independent natal verification or an interpreter.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {castLocalChart,LOCAL_PROFILE} from '../../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
export const root=fileURLToPath(new URL('../../../../../',import.meta.url));
export const DIR='docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context';
const cases=[
 ['luu-male-host',1984,3,10,12,1,10,'COMPUTED',true,false],
 ['luu-female-host',1984,3,10,12,-1,10,'COMPUTED',true,false],
 ['luu-male-nonhost',1984,3,10,0,1,4,'COMPUTED',false,false],
 ['luu-female-nonhost',1984,3,10,0,-1,4,'COMPUTED',false,false],
 ['uncertain-luu-male-nominal-host',1967,7,20,6,1,5,'BOUNDARY_UNCERTAIN',true,false],
 ['uncertain-luu-female-nominal-host',1967,7,20,6,-1,5,'BOUNDARY_UNCERTAIN',true,false],
 ['luu-pha-pair-host',2004,3,10,12,1,10,'COMPUTED',true,true],
 ['pha-host-without-luu',1984,3,10,20,1,6,'COMPUTED',false,true]
];
const files=['backend/src/engine/tuviRules.mjs','backend/src/engine/normalizeChart.js','backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json','backend/src/knowledge/semantics/interpretationV3/natalCast.js'];
const hash=text=>createHash('sha256').update(text).digest('hex');
export function buildControls(){
 const observations=cases.map(([id,year,month,day,hour,gender,branch,certainty,luu,pha])=>{
  const input={year,month,day,hour,gender},cast=castLocalChart(input),menh=cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.deepEqual([menh.branchId,cast.calendar.certainty,cast.normalizedChart.input.gender,cast.tuviInfo.luuHaTable],[branch,certainty,gender,'t1-tan-bien-8-31'],id+':literal cast anchors');
  const geometry=Object.fromEntries(['luu_ha','pha_toai'].map(star=>[star,menh.stars.some(s=>s.starId===star)]));
  assert.deepEqual(geometry,{luu_ha:luu,pha_toai:pha},id+':literal source geometry');
  const nominal={luu_male:luu&&gender===1,luu_female:luu&&gender===-1,luu_pha:luu&&pha};
  return {id,class:'ENGINE_CAST',input,observed:{menhBranch:branch,calendarCertainty:certainty,luuHaTable:cast.tuviInfo.luuHaTable,nativeSex:gender===1?'male':'female',menhStarIds:menh.stars.map(s=>s.starId),namedStarBranches:Object.fromEntries(['luu_ha','pha_toai'].map(star=>[star,cast.normalizedChart.palaces.find(p=>p.stars.some(s=>s.starId===star)).branchId]))},expectedSourceGeometry:geometry,expectedNominalConjunction:nominal,expectedFutureSourceResult:Object.fromEntries(Object.entries(nominal).map(([key,value])=>[key,certainty==='COMPUTED'?(value?'TRUE':'FALSE'):'NOT_EVALUABLE'])),actualInterpretationEvaluation:'NOT_IMPLEMENTED'};
 });
 return {schema:'b3.supporting-luu-pha-engine-controls/1',profile:LOCAL_PROFILE,limitations:['ENGINE_CAST_NOT_INDEPENDENT_NATAL_ORACLE','SOURCE_GEOMETRY_NOT_APPLICABILITY','CALCULATION_IDENTITY_REQUIRES_ACTUAL_PRODUCER','NO_SYNTHETIC_STAR_MOVES','NO_CANONICAL_REGISTRATION_REVIEW_OR_RELEASE'],enginePins:Object.fromEntries(files.map(file=>[file,hash(fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n'))])),observations,nonNatalRequirements:[{class:'SYNTHETIC_MISSING_OPERAND_REQUIREMENT',operand:'nativeSex',requiredLeaf:'UNKNOWN_OR_UNRESOLVED',actualInterpretationEvaluation:'NOT_IMPLEMENTED',notice:'Missing gender is rejected by normal birth validation; no reachable unknown-sex date invented.'},{class:'TECHNICAL_CALCULATION_IDENTITY_REQUIREMENT',operand:'luuHaTable',required:'t1-tan-bien-8-31',onMissingLegacyOrUnknown:'NOT_EVALUABLE',actualInterpretationEvaluation:'NOT_IMPLEMENTED',notice:'Seven stems share positions across tables; positions do not prove profile identity. Parent technical gate must enforce before registration.'}]};
}
export const serializeControls=value=>JSON.stringify(value,null,2)+'\n';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2);assert(args.length<=1&&args.every(a=>['--write','--check'].includes(a)));
 const output=serializeControls(buildControls()),file=root+DIR+'/engine-controls.json';
 if(args[0]==='--write')fs.writeFileSync(file,output);else assert.equal(fs.readFileSync(file,'utf8'),output,'ENGINE_CONTROLS_STALE');
 console.log('Eight literal ENGINE_CAST geometry controls reproduced; no interpretation or release executed.');
}
