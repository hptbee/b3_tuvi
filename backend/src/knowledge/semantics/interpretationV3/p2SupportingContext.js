// Private source-bound supporting-star placements, using the same /3 compiler, preparation and Rule E registry.
// Compiled eligibility never grants editorial approval, public registration or source authentication.
import {readFileSync,lstatSync,openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {resolve,isAbsolute,join} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2Integration,createP2IntegrationFromCorpus} from './p2Integration.js';
const pins=JSON.parse(readFileSync(new URL('./supporting-context-registry-pins.v1.json',import.meta.url),'utf8'));
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
freeze(pins);
const khongPins=JSON.parse(readFileSync(new URL('./supporting-thien-khong-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(khongPins);
const tueTuongPins=JSON.parse(readFileSync(new URL('./supporting-tue-cai-tuong-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(tueTuongPins);
const luuPhaPins=JSON.parse(readFileSync(new URL('./supporting-luu-ha-pha-toai-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(luuPhaPins);
// Successor r2 of the withheld P2:pha_toai:menh:1 (its own pinned descriptor; the base descriptor above is unchanged and still loads).
const phaToaiR2Pins=JSON.parse(readFileSync(new URL('./supporting-pha-toai-r2-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(phaToaiR2Pins);
const kiepSatPins=JSON.parse(readFileSync(new URL('./supporting-kiep-sat-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(kiepSatPins);
// SUPPORTING_TOAN_THU (J2) family: host-only Toàn Thư quyển 2 clauses (sourceKind TOAN_THU_J2; compiled family SUPPORTING_TOAN_THU only).
const toanThu3Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThu3Pins);
const toanThu3BPins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-b-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThu3BPins);
const toanThu3CPins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-wave3-c-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThu3CPins);
const toanThuSupCtxW7Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-supctx-w7-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuSupCtxW7Pins);
const toanThuTier1W26Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-tier1-w26-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuTier1W26Pins);
const toanThuExplicitS004Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-s004-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitS004Pins);
const toanThuExplicitExp1Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp1-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitExp1Pins);
const toanThuExplicitExp23Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitExp23Pins);
const toanThuExplicitExp4Pins=JSON.parse(readFileSync(new URL('./supporting-toan-thu-explicit-exp4-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitExp4Pins);
const toanThuExplicitP9dPins=JSON.parse(readFileSync(new URL('./supporting-p9d-j2-explicit-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitP9dPins);
const toanThuExplicitP10ePins=JSON.parse(readFileSync(new URL('./supporting-p10e-j2-explicit-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitP10ePins);
const toanThuExplicitP11cPins=JSON.parse(readFileSync(new URL('./supporting-p11c-j2-explicit-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitP11cPins);
const toanThuExplicitP12cPins=JSON.parse(readFileSync(new URL('./supporting-p12c-j2-tail-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitP12cPins);
const toanThuExplicitP12cRem3Pins=JSON.parse(readFileSync(new URL('./supporting-p12c-j2-tail-rem3-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(toanThuExplicitP12cRem3Pins);
// Controlled Level-C derived supporting-star contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01; sourceKind SUPPORTING_LEVEL_C_DERIVED).
const levelCPins=JSON.parse(readFileSync(new URL('./supporting-levelc-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(levelCPins);
// Phase 13F bounded local MIT iztro J1 supporting excerpts (MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01; sourceKind TOAN_THU_J1_SUP).
const p13fJ1SupPins=JSON.parse(readFileSync(new URL('./supporting-p13f-j1-sup-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(p13fJ1SupPins);
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const fail=code=>{throw Error(code);};
// The compiled source family a descriptor must yield: T1 descriptors never accept a Toàn Thư unit, and the reverse.
const isToanThuPin=d=>d===toanThu3Pins||d===toanThu3BPins||d===toanThu3CPins||d===toanThuSupCtxW7Pins||d===toanThuTier1W26Pins||d===toanThuExplicitS004Pins||d===toanThuExplicitExp1Pins||d===toanThuExplicitExp23Pins||d===toanThuExplicitExp4Pins||d===toanThuExplicitP9dPins||d===toanThuExplicitP10ePins||d===toanThuExplicitP11cPins||d===toanThuExplicitP12cPins||d===toanThuExplicitP12cRem3Pins;
const expectedFamily=descriptor=>{
 const kinds=new Set(descriptor.families.map(f=>f.sourceKind??'T1'));
 if(kinds.size!==1)fail('SUPPORTING_CONTEXT_MIXED_SOURCE_FAMILY');
 const kind=[...kinds][0];
 if(kind==='T1'&&!isToanThuPin(descriptor))return 'SUPPORTING_T1';
 if(kind==='TOAN_THU_J2'&&isToanThuPin(descriptor))return 'SUPPORTING_TOAN_THU';
 if(kind==='TOAN_THU_J1_SUP'&&descriptor===p13fJ1SupPins&&descriptor.families.every(f=>f.sourceKind==='TOAN_THU_J1_SUP'))return 'SUPPORTING_TOAN_THU_J1_SUP';
 if(kind==='SUPPORTING_LEVEL_C_DERIVED'&&!isToanThuPin(descriptor)&&descriptor.families.every(f=>f.sourceKind==='SUPPORTING_LEVEL_C_DERIVED'))return 'SUPPORTING_LEVEL_C_DERIVED';
 return fail('SUPPORTING_CONTEXT_SOURCE_FAMILY');
};

const MAX_SOURCE_BYTES=8<<20;
// Hash checks never turn a redirected or unbounded file into a trusted source.
function pinnedText(root,file){
 if(typeof file!=='string'||isAbsolute(file)||/^[A-Za-z]:/u.test(file)||file.includes(String.fromCharCode(92))||file.split('/').some(p=>!p||p==='.'||p==='..'))fail('SUPPORTING_CONTEXT_UNSAFE_PATH');
 let current=resolve(root);const parts=file.split('/');
 const base=lstatSync(current);if(!base.isDirectory()||base.isSymbolicLink())fail('SUPPORTING_CONTEXT_NONREGULAR_SOURCE');
 for(const [i,part]of parts.entries()){
  current=join(current,part);const stat=lstatSync(current);
  if(stat.isSymbolicLink()||(i<parts.length-1?!stat.isDirectory():!stat.isFile()))fail('SUPPORTING_CONTEXT_NONREGULAR_SOURCE');
 }
 let fd;
 try{
  fd=openSync(current,constants.O_RDONLY|(constants.O_NOFOLLOW??0));const stat=fstatSync(fd);
  if(!stat.isFile()||stat.nlink!==1)fail('SUPPORTING_CONTEXT_NONREGULAR_SOURCE');
  if(stat.size>MAX_SOURCE_BYTES)fail('SUPPORTING_CONTEXT_SOURCE_LIMIT');
  const buffer=Buffer.alloc(Math.min(stat.size+1,MAX_SOURCE_BYTES+1));let count=0;
  for(;;){const n=readSync(fd,buffer,count,buffer.length-count,null);count+=n;if(!n||count===buffer.length)break;}
  if(count>MAX_SOURCE_BYTES)fail('SUPPORTING_CONTEXT_SOURCE_LIMIT');
  return buffer.subarray(0,count).toString('utf8').replaceAll('\r\n','\n');
 }finally{if(fd!==undefined)closeSync(fd);}
}

function loadPinnedSources(root,descriptor){
 const data={};
 for(const [file,digest] of Object.entries(descriptor.files)){
  const text=pinnedText(root,file);
  if(sha(text)!==digest)fail('SUPPORTING_CONTEXT_FILE_HASH_MISMATCH');data[file]=text;
 }
 const json=file=>{if(!Object.hasOwn(data,file))fail('SUPPORTING_CONTEXT_UNPINNED_INPUT');return JSON.parse(data[file]);};
 const p1Conventions=json(descriptor.p1Ref),p2Conventions=json(descriptor.p2Ref);
 const sources=freeze({contexts:descriptor.families.map(f=>{
  const packet=json(f.packetRef),source=packet.source;
  if(!Object.hasOwn(data,source.path))fail('SUPPORTING_CONTEXT_UNPINNED_INPUT');
  return {packet,context:{source,sourceText:data[source.path],p1Conventions,p2Conventions}};
 })});
 return {sources,relations:freeze(json(descriptor.relationsRef))};
}
const loadSources=(root,descriptor)=>loadPinnedSources(root,descriptor).sources;

// Fixed exported entrypoints; callers cannot inject a registry or widen frozen families.
export const loadSupportingContextSources=root=>loadSources(root,pins);
export const loadSupportingThienKhongDaoSources=root=>loadSources(root,khongPins);
export const loadSupportingTueCaiTuongSources=root=>loadSources(root,tueTuongPins);
export const loadSupportingLuuHaPhaToaiSources=root=>loadSources(root,luuPhaPins);
export const loadP2SupportingLuuHaPhaToaiContext=root=>loadPrepared(root,luuPhaPins);
export const loadSupportingPhaToaiR2Sources=root=>loadSources(root,phaToaiR2Pins);
export const loadP2SupportingPhaToaiR2Context=root=>loadPrepared(root,phaToaiR2Pins);
export const loadP2SupportingTueCaiTuongContext=root=>loadPrepared(root,tueTuongPins);
export const loadP2SupportingContext=root=>loadPrepared(root,pins);
export const loadP2SupportingThienKhongDaoContext=root=>loadPrepared(root,khongPins);
export const loadSupportingKiepSatSources=root=>loadSources(root,kiepSatPins);
export const loadP2SupportingKiepSatContext=root=>loadPrepared(root,kiepSatPins);
export const loadSupportingToanThuWave3Sources=root=>loadSources(root,toanThu3Pins);
export const loadP2SupportingToanThuWave3Context=root=>loadPrepared(root,toanThu3Pins);
export const loadSupportingToanThuWave3BSources=root=>loadSources(root,toanThu3BPins);
export const loadP2SupportingToanThuWave3BContext=root=>loadPrepared(root,toanThu3BPins);
export const loadSupportingToanThuWave3CSources=root=>loadSources(root,toanThu3CPins);
export const loadP2SupportingToanThuWave3CContext=root=>loadPrepared(root,toanThu3CPins);
export const loadSupportingToanThuSupCtxW7Sources=root=>loadSources(root,toanThuSupCtxW7Pins);
export const loadP2SupportingToanThuSupCtxW7Context=root=>loadPrepared(root,toanThuSupCtxW7Pins);
export const loadSupportingToanThuTier1W26Sources=root=>loadSources(root,toanThuTier1W26Pins);
export const loadP2SupportingToanThuTier1W26Context=root=>loadPrepared(root,toanThuTier1W26Pins);
export const loadSupportingToanThuExplicitS004Sources=root=>loadSources(root,toanThuExplicitS004Pins);
export const loadP2SupportingToanThuExplicitS004Context=root=>loadPrepared(root,toanThuExplicitS004Pins);
export const loadSupportingToanThuExplicitExp1Sources=root=>loadSources(root,toanThuExplicitExp1Pins);
export const loadP2SupportingToanThuExplicitExp1Context=root=>loadPrepared(root,toanThuExplicitExp1Pins);
export const loadSupportingToanThuExplicitExp23Sources=root=>loadSources(root,toanThuExplicitExp23Pins);
export const loadP2SupportingToanThuExplicitExp23Context=root=>loadPrepared(root,toanThuExplicitExp23Pins);
export const loadSupportingToanThuExplicitExp4Sources=root=>loadSources(root,toanThuExplicitExp4Pins);
export const loadP2SupportingToanThuExplicitExp4Context=root=>loadPrepared(root,toanThuExplicitExp4Pins);
export const loadSupportingToanThuExplicitP9dSources=root=>loadSources(root,toanThuExplicitP9dPins);
export const loadP2SupportingToanThuExplicitP9dContext=root=>loadPrepared(root,toanThuExplicitP9dPins);
export const loadSupportingToanThuExplicitP10eSources=root=>loadSources(root,toanThuExplicitP10ePins);
export const loadP2SupportingToanThuExplicitP10eContext=root=>loadPrepared(root,toanThuExplicitP10ePins);
export const loadSupportingToanThuExplicitP11cSources=root=>loadSources(root,toanThuExplicitP11cPins);
export const loadP2SupportingToanThuExplicitP11cContext=root=>loadPrepared(root,toanThuExplicitP11cPins);
export const loadSupportingToanThuExplicitP12cSources=root=>loadSources(root,toanThuExplicitP12cPins);
export const loadP2SupportingToanThuExplicitP12cContext=root=>loadPrepared(root,toanThuExplicitP12cPins);
export const loadSupportingToanThuExplicitP12cRem3Sources=root=>loadSources(root,toanThuExplicitP12cRem3Pins);
export const loadP2SupportingToanThuExplicitP12cRem3Context=root=>loadPrepared(root,toanThuExplicitP12cRem3Pins);
export const loadSupportingLevelCSources=root=>loadSources(root,levelCPins);
export const loadP2SupportingLevelCContext=root=>loadPrepared(root,levelCPins);
export const loadSupportingP13fJ1SupSources=root=>loadSources(root,p13fJ1SupPins);
export const loadP2SupportingP13fJ1SupContext=root=>loadPrepared(root,p13fJ1SupPins);
function prepareSources(sources,relations,known,family){
 const handles=[],inventory=[];
 for(const {packet,context} of sources.contexts)for(const raw of packet.units){
  if(known.has(raw.unitId))fail('SUPPORTING_CONTEXT_DUPLICATE_ID');known.add(raw.unitId);
  const input={...context,raw},compiled=compileP2Placement(input);
  if(!compiled.valid||compiled.sourceFamily!==family)fail(`SUPPORTING_CONTEXT_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
  const prepared=prepareV3P2Unit(compiled.unit,input,relations);
  if(!prepared.valid)fail(`SUPPORTING_CONTEXT_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
  handles.push(prepared.handle);
  inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,source:raw.locator,compiled:true,publication:'WITHHELD',interpretationAllowed:false,blockers:raw.blockers});
 }
 return {handles,inventory};
}
function loadPrepared(root,descriptor){
 const sources=loadSources(root,descriptor),corpus=loadP2ExecutionCorpus(root);
 const relations=corpus.legacy.inputs.documents.relations;
 const {handles,inventory}=prepareSources(sources,relations,new Set(corpus.entries.map(e=>e.id)),expectedFamily(descriptor));
 return freeze({sources,corpus,relations,handles,inventory,registry:createP2IntegrationFromCorpus(corpus,handles)});
}

/** Pure scope/closure check, not a source-registration capability. Current pinned supporting families
 * have no peer edges or touching cell disputes. Any new dependency needs a reviewed closure adapter. */
export function verifySupportingPublishedClosure(relations,rawUnits){
 const ids=new Set(rawUnits.map(u=>u.unitId));
 const descriptor=[pins,khongPins,tueTuongPins,luuPhaPins,phaToaiR2Pins,kiepSatPins,toanThu3Pins,toanThu3BPins,toanThu3CPins,toanThuSupCtxW7Pins,toanThuTier1W26Pins,toanThuExplicitS004Pins,toanThuExplicitExp1Pins,toanThuExplicitExp23Pins,toanThuExplicitExp4Pins,toanThuExplicitP9dPins,toanThuExplicitP10ePins,toanThuExplicitP11cPins,toanThuExplicitP12cPins,toanThuExplicitP12cRem3Pins,levelCPins,p13fJ1SupPins].find(d=>{
  const expected=d.families.flatMap(f=>Object.keys(f.units));
  return ids.size===rawUnits.length&&expected.length===ids.size&&expected.every(id=>ids.has(id));
 });
 if(!descriptor||rawUnits.some(u=>!descriptor.families.some(f=>Object.hasOwn(f.units,u.unitId)&&f.stars.includes(u.starId)&&f.palaces.includes(u.palace))))fail('SUPPORTING_PUBLISHED_UNIT_SCOPE');
 const referencesUnit=value=>typeof value==='string'?ids.has(value):!!value&&typeof value==='object'&&Object.entries(value).some(([key,child])=>ids.has(key)||referencesUnit(child));
 if(relations.relations.some(referencesUnit))fail('SUPPORTING_PUBLISHED_PEER_CLOSURE_REQUIRED');
 const cells=new Set(rawUnits.map(u=>`${u.starId}:${u.palace}`));
 if(relations.cellDisputes.some(d=>referencesUnit(d)||d.cells.some(cell=>cells.has(cell))))fail('SUPPORTING_PUBLISHED_DISPUTE_CLOSURE_REQUIRED');
 return freeze({unitIds:[...ids],relationCount:0,cellDisputeIds:[]});
}
function loadPublishedPrepared(root,descriptor){
 const {sources,relations}=loadPinnedSources(root,descriptor),raw=sources.contexts.flatMap(c=>c.packet.units);
 const closure=verifySupportingPublishedClosure(relations,raw),{handles,inventory}=prepareSources(sources,relations,new Set(),expectedFamily(descriptor));
 const registries=[];
 for(let i=0;i<handles.length;i+=256)registries.push(createP2Integration(handles.slice(i,i+256)));
 return freeze({sources,relations,handles,inventory,closure,registry:registries.length===1?registries[0]:null,registries});
}
// Fixed public-executor loaders retain all pins and complete preparation without unrelated legacy migration.
export const loadPublishedP2SupportingContext=root=>loadPublishedPrepared(root,pins);
export const loadPublishedP2SupportingThienKhongDaoContext=root=>loadPublishedPrepared(root,khongPins);
export const loadPublishedP2SupportingTueCaiTuongContext=root=>loadPublishedPrepared(root,tueTuongPins);
export const loadPublishedP2SupportingLuuHaPhaToaiContext=root=>loadPublishedPrepared(root,luuPhaPins);
export const loadPublishedP2SupportingPhaToaiR2Context=root=>loadPublishedPrepared(root,phaToaiR2Pins);
export const loadPublishedP2SupportingKiepSatContext=root=>loadPublishedPrepared(root,kiepSatPins);
export const loadPublishedP2SupportingToanThuWave3Context=root=>loadPublishedPrepared(root,toanThu3Pins);
export const loadPublishedP2SupportingToanThuWave3BContext=root=>loadPublishedPrepared(root,toanThu3BPins);
export const loadPublishedP2SupportingToanThuWave3CContext=root=>loadPublishedPrepared(root,toanThu3CPins);
export const loadPublishedP2SupportingToanThuSupCtxW7Context=root=>loadPublishedPrepared(root,toanThuSupCtxW7Pins);
export const loadPublishedP2SupportingToanThuTier1W26Context=root=>loadPublishedPrepared(root,toanThuTier1W26Pins);
export const loadPublishedP2SupportingToanThuExplicitS004Context=root=>loadPublishedPrepared(root,toanThuExplicitS004Pins);
export const loadPublishedP2SupportingToanThuExplicitExp1Context=root=>loadPublishedPrepared(root,toanThuExplicitExp1Pins);
export const loadPublishedP2SupportingToanThuExplicitExp23Context=root=>loadPublishedPrepared(root,toanThuExplicitExp23Pins);
export const loadPublishedP2SupportingToanThuExplicitExp4Context=root=>loadPublishedPrepared(root,toanThuExplicitExp4Pins);
export const loadPublishedP2SupportingToanThuExplicitP9dContext=root=>loadPublishedPrepared(root,toanThuExplicitP9dPins);
export const loadPublishedP2SupportingToanThuExplicitP10eContext=root=>loadPublishedPrepared(root,toanThuExplicitP10ePins);
export const loadPublishedP2SupportingToanThuExplicitP11cContext=root=>loadPublishedPrepared(root,toanThuExplicitP11cPins);
export const loadPublishedP2SupportingToanThuExplicitP12cContext=root=>loadPublishedPrepared(root,toanThuExplicitP12cPins);
export const loadPublishedP2SupportingToanThuExplicitP12cRem3Context=root=>loadPublishedPrepared(root,toanThuExplicitP12cRem3Pins);
export const loadPublishedP2SupportingLevelCContext=root=>loadPublishedPrepared(root,levelCPins);
export const loadPublishedP2SupportingP13fJ1SupContext=root=>loadPublishedPrepared(root,p13fJ1SupPins);
