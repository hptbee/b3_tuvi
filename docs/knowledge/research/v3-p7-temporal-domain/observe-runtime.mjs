// Observation-side only. Research builder/tests do not import this module.
import {writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire,registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {HERE,ROOT,local,checkPins,json,sha} from './common.mjs';
import {build,natalContexts} from './build.mjs';
const arg=process.argv.indexOf('--dependency-root');
const dep=arg<0?null:resolve(process.argv[arg+1]);
const hook=dep?registerHooks({resolve(specifier,context,next){try{return next(specifier,context);}catch(e){if(!specifier.startsWith('.')&&!specifier.startsWith('/')&&!specifier.startsWith('node:'))return next(createRequire(resolve(dep,'package.json')).resolve(specifier),context);throw e;}}}):null;
try{
 checkPins();const d=build(),contexts=natalContexts(),get=id=>contexts.find(f=>f.id===id);
 const load=p=>import(pathToFileURL(resolve(ROOT,p)));
 const {classicalMajorPeriod}=await load('backend/src/time/classicalMajor.js');
 const {modernMajorPeriod}=await load('backend/src/time/modernMajor.js');
 const {modernMinorBranch}=await load('backend/src/time/modernMinor.js');
 const {luuThaiTuePosition}=await load('backend/src/time/temporalStructure.js');
 const {convertB3}=await load('backend/src/calendar/b3Calendar.js');
 const {calculateTuVi}=await load('backend/src/engine/tuviRules.mjs');
 const {normalizeChart}=await load('backend/src/engine/normalizeChart.js');
 const names=['Tí','Sửu','Dần','Mão','Thìn','Tị','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'],stems=['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
 const rows=[];const append=(id,kind,observed,expected)=>{assert.deepEqual(observed,expected,kind+' '+id);rows.push({id,kind,observed,comparison:'MATCH'});};
 for(const r of d.major){const f=get(r.fixtureId);const c=classicalMajorPeriod({menhBranchId:f.menh+1,cucNumber:f.cuc,birthYearStem:stems[f.stem],gender:f.sex==='male'?1:-1,nominalAge:r.nominalAge,natalLunar:{lunarMonth:f.lunar.month,lunarDay:f.lunar.day,isLeapMonth:f.lunar.leap}});assert.equal(c.status,'SUPPORTED_WITH_CONVENTION');append(f.id+'@'+r.nominalAge,'classical_branch',Number(c.palaceId)-1,r.classicalBranch);
 const m=modernMajorPeriod({menhBranchId:f.menh+1,cucNumber:f.cuc,birthYearBranch:names[f.branch],gender:f.sex==='male'?1:-1,nominalAge:r.nominalAge});append(f.id+'@'+r.nominalAge,'modern_branch',names.indexOf(m.branch),r.modernBranch);}
 for(const r of d.minor){const f=get(r.fixtureId);append(f.id+'@'+r.age,'minor_branch',names.indexOf(modernMinorBranch({birthYearBranch:names[f.branch],gender:f.sex==='male'?1:-1,nominalAge:r.age})),r.branch);}
 const f=get('REF001'),[year,month,day]=f.solar.split('-').map(Number),input={name:'',year,month,day,hour:12,gender:1},conv=convertB3(input);assert.equal(conv.ok,true);const l=conv.lunar;
 const chart=normalizeChart({tuviInfo:calculateTuVi(l.canIndex,l.chiIndex,l.lunarDay,l.lunarMonth,f.hourIndex+1,input.gender,l.isLeapMonth),lunarInfo:l,input});assert.equal(chart.ok,true);append('REF001','engine_menh_observation',Number(chart.menhPalaceId)-1,f.menh);
 for(const v of d.views){const[y,m,day]=v.solar.split('-').map(Number);const p=luuThaiTuePosition(chart,{view:{date:{year:y,month:m,day},timezone:'Asia/Ho_Chi_Minh'},conventions:{yearBoundary:'lunar_new_year'}});assert.equal(p.status,'SUPPORTED');assert.equal(p.publicFortune,false);assert.equal(p.interpretation,null);append(v.id,'dated_year_branch',Number(p.palaceId)-1,v.yearBranch);}
 const missing=luuThaiTuePosition(chart,{});append('MISSING_YEAR','pointer_guard',missing.reason,'MISSING_VIEW_YEAR_IDENTITY');
 const out={evidenceClass:'ENGINE_CAST',baseline:d.governance.baseline,observedGitHead:execFileSync('git',['rev-parse','HEAD'],{cwd:ROOT,encoding:'utf8'}).trim(),method:'Read-only current time APIs; expected values loaded from hand/source-derived research; no expected cell generated from runtime',dependencyResolution:dep?'Installed backend dependency tree selected explicitly; no dependency installation or application edits':'Native worktree dependencies',expectedArtifactSha256:sha(readFileSync(resolve(HERE,'temporal-evidence.json'))),rows,interpretationReviewed:false,publicRelease:false};
 const path=resolve(HERE,'evidence/runtime-observed.json');if(process.argv.includes('--capture'))writeFileSync(path,json(out));else{const old=JSON.parse(readFileSync(path,'utf8'));assert.deepEqual(out.rows,old.rows);assert.equal(out.expectedArtifactSha256,old.expectedArtifactSha256);}console.log('Read-only runtime comparisons: '+rows.length+' MATCH; ENGINE_CAST only');
}finally{hook?.deregister();}
