// Observation-side only. Never imported by derive.mjs or build.mjs.
import{writeFileSync}from'node:fs';import{execFileSync}from'node:child_process';import{pathToFileURL}from'node:url';import{resolve}from'node:path';
import{ROOT,DIR,read,file,sha,json,checkPins}from'./common.mjs';
export async function observe(){
 checkPins(read(DIR+'/evidence/input-pins.json'));
 const{convertB3}=await import(pathToFileURL(resolve(ROOT,'backend/src/calendar/b3Calendar.js')));
 const{calculateTuVi}=await import(pathToFileURL(resolve(ROOT,'backend/src/engine/tuviRules.mjs')));
 const{normalizeChart}=await import(pathToFileURL(resolve(ROOT,'backend/src/engine/normalizeChart.js')));
 const{hourBranchIndex}=await import(pathToFileURL(resolve(ROOT,'backend/src/engine/hourBranch.js')));
 const{DEFAULT_SCHOOL}=await import(pathToFileURL(resolve(ROOT,'backend/src/engine/schoolProfile.js')));
 const hoaTable=read('backend/src/data/tuHoaMap.json'),fixtures=read(DIR+'/fixtures.authored.json');
 const rows=fixtures.map(f=>{const[year,month,day]=f.solar.split('-').map(Number);const input={name:'',year,month,day,hour:f.civilHour,gender:f.sex==='male'?1:-1};const c=convertB3(input);if(!c.ok)throw Error('INPUT_NOT_EVALUABLE:engine_calendar');const l=c.lunar;
 // Civil hours are interior representatives; independent expected hour indices are asserted in validation.
 const tv=calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,hourBranchIndex(input.hour),input.gender,l.isLeapMonth);
 const n=normalizeChart({tuviInfo:tv,lunarInfo:l,input});if(!n.ok||n.unknownStars.length)throw Error('INPUT_NOT_EVALUABLE:normalize');
 return{fixtureId:f.id,input,lunar:l,school:DEFAULT_SCHOOL,engineHoaCarriers:hoaTable[l.canIndex],menh:tv.menh-1,than:tv.than-1,palaces:n.palaces.map(p=>({branch:p.branchId-1,functionId:p.functionId,daiHan:p.daiHan,trangSinh:p.trangSinh,isTuan:p.isTuan,isTriet:p.isTriet,stars:p.stars.map(s=>({id:s.starId,grade:s.brightness,raw:s.rawName??s.canonicalName,association:s.association}))}))};});
 return{evidenceClass:'ENGINE_CAST',observedMain:execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim(),enginePins:read(DIR+'/evidence/input-pins.json').filter(p=>p.path.startsWith('backend/src/')),fixtures:rows};
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 const d=await observe();if(process.argv.includes('--capture'))writeFileSync(resolve(ROOT,DIR,'evidence/engine-observed.json'),JSON.stringify(d)+'\n');else{const old=read(DIR+'/evidence/engine-observed.json');const clean=x=>({evidenceClass:x.evidenceClass,enginePins:x.enginePins,fixtures:x.fixtures});if(json(clean(d))!==json(clean(old)))throw Error('ENGINE_OBSERVATION_CHANGED; do not refresh independent expectations');console.log('Live read-only engine replay matches captured observations for '+d.fixtures.length+' inputs');}
}
