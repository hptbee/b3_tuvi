// Private source-bound supporting-star placements, using the same /3 compiler, preparation and Rule E registry.
// Compiled eligibility never grants editorial approval, public registration or source authentication.
import {readFileSync,lstatSync,openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {resolve,isAbsolute,join} from 'node:path';
import {createHash} from 'node:crypto';
import {compileP2Placement} from './p2Encoding.js';
import {prepareV3P2Unit} from './p2Preparation.js';
import {loadP2ExecutionCorpus} from './p2Corpus.js';
import {createP2IntegrationFromCorpus} from './p2Integration.js';
const pins=JSON.parse(readFileSync(new URL('./supporting-context-registry-pins.v1.json',import.meta.url),'utf8'));
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
freeze(pins);
const khongPins=JSON.parse(readFileSync(new URL('./supporting-thien-khong-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(khongPins);
const tueTuongPins=JSON.parse(readFileSync(new URL('./supporting-tue-cai-tuong-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(tueTuongPins);
const luuPhaPins=JSON.parse(readFileSync(new URL('./supporting-luu-ha-pha-toai-context-registry-pins.v1.json',import.meta.url),'utf8'));
freeze(luuPhaPins);
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const fail=code=>{throw Error(code);};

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
  const buffer=Buffer.alloc(MAX_SOURCE_BYTES+1);let count=0;
  for(;;){const n=readSync(fd,buffer,count,buffer.length-count,null);count+=n;if(!n||count===buffer.length)break;}
  if(count>MAX_SOURCE_BYTES)fail('SUPPORTING_CONTEXT_SOURCE_LIMIT');
  return buffer.subarray(0,count).toString('utf8').replaceAll('\r\n','\n');
 }finally{if(fd!==undefined)closeSync(fd);}
}

function loadSources(root,descriptor){
 const data={};
 for(const [file,digest] of Object.entries(descriptor.files)){
  const text=pinnedText(root,file);
  if(sha(text)!==digest)fail('SUPPORTING_CONTEXT_FILE_HASH_MISMATCH');data[file]=text;
 }
 const json=file=>{if(!Object.hasOwn(data,file))fail('SUPPORTING_CONTEXT_UNPINNED_INPUT');return JSON.parse(data[file]);};
 const p1Conventions=json(descriptor.p1Ref),p2Conventions=json(descriptor.p2Ref);
 return freeze({contexts:descriptor.families.map(f=>{
  const packet=json(f.packetRef),source=packet.source;
  if(!Object.hasOwn(data,source.path))fail('SUPPORTING_CONTEXT_UNPINNED_INPUT');
  return {packet,context:{source,sourceText:data[source.path],p1Conventions,p2Conventions}};
 })});
}

// Fixed exported entrypoints; callers cannot inject a registry or widen frozen families.
export const loadSupportingContextSources=root=>loadSources(root,pins);
export const loadSupportingThienKhongDaoSources=root=>loadSources(root,khongPins);
export const loadSupportingTueCaiTuongSources=root=>loadSources(root,tueTuongPins);
export const loadSupportingLuuHaPhaToaiSources=root=>loadSources(root,luuPhaPins);
export const loadP2SupportingLuuHaPhaToaiContext=root=>loadPrepared(root,luuPhaPins);
export const loadP2SupportingTueCaiTuongContext=root=>loadPrepared(root,tueTuongPins);
export const loadP2SupportingContext=root=>loadPrepared(root,pins);
export const loadP2SupportingThienKhongDaoContext=root=>loadPrepared(root,khongPins);
function loadPrepared(root,descriptor){
 const sources=loadSources(root,descriptor),corpus=loadP2ExecutionCorpus(root);
 const relations=corpus.legacy.inputs.documents.relations,known=new Set(corpus.entries.map(e=>e.id)),handles=[],inventory=[];
 for(const {packet,context} of sources.contexts)for(const raw of packet.units){
  if(known.has(raw.unitId))fail('SUPPORTING_CONTEXT_DUPLICATE_ID');known.add(raw.unitId);
  const input={...context,raw},compiled=compileP2Placement(input);
  if(!compiled.valid||compiled.sourceFamily!=='SUPPORTING_T1')fail(`SUPPORTING_CONTEXT_ENCODING_FAILED:${raw.unitId}:${compiled.errors.map(e=>e.code).join(',')}`);
  const prepared=prepareV3P2Unit(compiled.unit,input,relations);
  if(!prepared.valid)fail(`SUPPORTING_CONTEXT_PREPARATION_FAILED:${raw.unitId}:${prepared.errors.map(e=>e.code).join(',')}`);
  handles.push(prepared.handle);
  inventory.push({unitId:raw.unitId,starId:raw.starId,palaceId:raw.palace,source:raw.locator,compiled:true,publication:'WITHHELD',interpretationAllowed:false,blockers:raw.blockers});
 }
 return freeze({sources,corpus,relations,handles,inventory,registry:createP2IntegrationFromCorpus(corpus,handles)});
}
