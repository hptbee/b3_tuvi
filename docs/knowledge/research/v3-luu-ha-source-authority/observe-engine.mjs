// ENGINE_CAST only. This module is never imported by the expectation builder.
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {HERE,read} from './derive.mjs';
import {readFileSync} from 'node:fs';
export async function capture(){
 const {convertB3}=await import('../../../../backend/src/calendar/b3Calendar.js');
 const {calculateTuVi}=await import('../../../../backend/src/engine/tuviRules.mjs');
 const {normalizeChart}=await import('../../../../backend/src/engine/normalizeChart.js');
 const {hourBranchIndex}=await import('../../../../backend/src/engine/hourBranch.js');
 const {enginePins}=await import('../v3-f01-supporting-placement-audit/observe-engine.mjs');
 const fixtures=read('fixtures.json').map(f=>{
  const [year,month,day]=f.solar.split('-').map(Number),input={name:'',year,month,day,hour:f.civilHour,gender:f.sex==='male'?1:-1},c=convertB3(input);if(!c.ok)throw Error('ENGINE_CALENDAR_UNAVAILABLE');
  const l=c.lunar,tv=calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(input.hour),input.gender,l.isLeapMonth),n=normalizeChart({tuviInfo:tv,lunarInfo:l,input});if(!n.ok||n.unknownStars.length)throw Error('NORMALIZATION_FAILED');
  const stars=n.palaces.flatMap(p=>p.stars.filter(s=>s.starId==='luu_ha').map(()=>p.branchId-1));if(stars.length!==1)throw Error('LUU_HA_IDENTITY');
  return {fixtureId:f.id,solar:f.solar,civilHour:f.civilHour,sex:f.sex,lunar:{year:l.lunarYear,month:l.lunarMonth,day:l.lunarDay,leap:l.isLeapMonth},stem:l.canIndex,branch:stars[0],profile:'vn-tam-hop-default'};
 });
 return {evidenceClass:'ENGINE_CAST',baseline:read('contract.json').baseline,enginePins:enginePins(),expectationFileSha256:createHash('sha256').update(readFileSync(HERE+'fixtures.json')).digest('hex'),fixtures};
}
if(process.argv.includes('--capture'))writeFileSync(HERE+'evidence/engine-observed.json',JSON.stringify(await capture(),null,2)+'\n');
if(process.argv.includes('--replay')){const got=await capture();if(JSON.stringify(got)!==JSON.stringify(read('evidence/engine-observed.json')))throw Error('ENGINE_OBSERVATION_CHANGED');console.log('10 live ENGINE_CAST observations replayed');}
