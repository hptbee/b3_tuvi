import{createRequire}from'node:module';import{readFileSync,readdirSync,writeFileSync}from'node:fs';import{resolve,relative}from'node:path';import{pathToFileURL}from'node:url';
import{ROOT,DIR,PRIOR,read,json,sha}from'./common.mjs';import{BRANCHES}from'./derive.mjs';
const require=createRequire(import.meta.url);
function fingerprint(root){const rows=[];function walk(p){for(const e of readdirSync(p,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name,'en'))){const q=resolve(p,e.name);if(e.isDirectory())walk(q);else if(e.name.endsWith('.js')||q===resolve(root,'package.json'))rows.push([relative(root,q).replaceAll('\\','/'),sha(readFileSync(q))]);}}walk(root);return sha(json(rows));}
export function capture(iztroRoot,lunarRoot){
 if(!iztroRoot||!lunarRoot)throw Error('BLOCKED_EXTERNAL_PACKAGES_REQUIRED');
 if(JSON.parse(readFileSync(resolve(iztroRoot,'package.json'))).version!=='2.6.3'||JSON.parse(readFileSync(resolve(lunarRoot,'package.json'))).version!=='1.7.7')throw Error('BLOCKED_EXTERNAL_VERSION');
 const{astro}=require(resolve(iztroRoot)),{Solar}=require(resolve(lunarRoot)),prior=read(PRIOR+'/evidence/acquisition.json');
 for(const[path,hash]of Object.entries(prior.iztro.codeHashes))if(sha(readFileSync(resolve(iztroRoot,path)))!==hash)throw Error('BLOCKED_PRIOR_CODE_HASH');
 if(sha(readFileSync(resolve(lunarRoot,'lunar.js')))!==prior.calendarPackage.lunarJsSha256)throw Error('BLOCKED_CALENDAR_HASH');
 astro.resetConfig();const config=astro.getConfig();const fixtures=read(DIR+'/fixtures.authored.json');
 const rows=fixtures.map(f=>{const a=astro.bySolar(f.solar,f.hourIndex,f.sex==='male'?'男':'女',true,'zh-TW');const stars=a.palaces.flatMap(p=>[...p.majorStars,...p.minorStars].map(s=>({...s,branch:BRANCHES.indexOf(p.earthlyBranch)})));
 return{fixtureId:f.id,method:'astro.bySolar('+json([f.solar,f.hourIndex,f.sex==='male'?'男':'女',true,'zh-TW']).trim()+')',placements:Object.fromEntries(['火星','鈴星','天馬'].map(name=>{const hits=stars.filter(s=>s.name===name);if(hits.length!==1)throw Error('EXTERNAL_STAR_MISSING_OR_DUPLICATE');return[name,hits[0].branch];})),carriers:Object.fromEntries(['祿','權','科','忌'].map(k=>{const hits=stars.filter(s=>s.mutagen===k);if(hits.length!==1)throw Error('EXTERNAL_CARRIER_MISSING');return[k,{name:hits[0].name,branch:hits[0].branch}];})),periodLabels:Object.fromEntries(a.palaces.map(p=>[BRANCHES.indexOf(p.earthlyBranch),p.decadal.range[0]])),nominalAge1Branch:BRANCHES.indexOf(a.palaces.find(p=>p.ages.includes(1)).earthlyBranch)};});
 const calendars=[...new Set(fixtures.map(f=>f.solar))].sort().map(solar=>{const[y,m,d]=solar.split('-').map(Number);const l=Solar.fromYmd(y,m,d).getLunar();return{solar,year:l.getYear(),month:Math.abs(l.getMonth()),day:l.getDay(),leap:l.getMonth()<0,stem:l.getYearGanIndex(),branch:l.getYearZhiIndex()};});
 return{evidenceClass:'CROSS_IMPLEMENTATION',iztroVersion:'2.6.3',lunarVersion:'1.7.7',iztroFingerprint:fingerprint(iztroRoot),lunarFingerprint:fingerprint(lunarRoot),config,ancestry:'ONE_6TAIL_CALENDAR_FAMILY; SEPARATE_PLACEMENT_IMPLEMENTATION; SHARED_TRADITIONAL_ALGORITHMS',fixtures:rows,calendars};
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)){
 const arg=k=>{const i=process.argv.indexOf(k);return i<0?null:process.argv[i+1];};const d=capture(arg('--iztro'),arg('--lunar'));if(process.argv.includes('--capture'))writeFileSync(resolve(ROOT,DIR,'evidence/external-observed.json'),json(d));else{if(json(d)!==json(read(DIR+'/evidence/external-observed.json')))throw Error('EXTERNAL_REPLAY_CHANGED');console.log('External replay: '+d.fixtures.length+' fixtures, '+d.calendars.length+' dates; exact captured comparison reproduced');}
}
