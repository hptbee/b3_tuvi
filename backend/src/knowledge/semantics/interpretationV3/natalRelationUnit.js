// AM-H-FACT/1: pure typed capability. Source packets are loaded only by the private P5 caller.
import {readFileSync} from 'node:fs';
import Ajv from 'ajv';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {snapshotP2Data} from './p2Encoding.js';
import {DEFAULT_SCHOOL} from '../../../engine/schoolProfile.js';
import {CUC_SO_MAP} from '../../../engine/constants.js';
const pins=JSON.parse(readFileSync(new URL('./natal-relation-pins.v1.json',import.meta.url),'utf8'));
const napAm=JSON.parse(readFileSync(new URL('../../../data/NAP_AM_MAP.json',import.meta.url),'utf8'));
const schema=new Ajv({strict:true,allErrors:true,ownProperties:true}).compile(JSON.parse(readFileSync(new URL('./schemas/interpretation-unit.v4.schema.json',import.meta.url),'utf8')));
const prepared=new WeakMap();
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const canonical=v=>v&&typeof v==='object'?Array.isArray(v)?v.map(canonical):Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
export const natalDigest=v=>createHash('sha256').update(JSON.stringify(canonical(v))).digest('hex');
const sha=t=>createHash('sha256').update(t.replaceAll('\r\n','\n')).digest('hex');
export const NATAL_RELATION_SCHEMA='b3.interpretation-v3/4';
export const NATAL_RELATION_IDS=Object.freeze([...pins.unitIds]);
export const NATAL_CALCULATION_BINDING=freeze({engineVersion:'b3-normalized-natal-v1',schoolId:DEFAULT_SCHOOL.id,calendarConvention:'b3-vietnamese-utc7/v1'});
const elementNames={Kim:'METAL','Mộc':'WOOD','Thủy':'WATER','Hỏa':'FIRE','Thổ':'EARTH'};
const cucElements={2:'WATER',3:'WOOD',4:'METAL',5:'EARTH',6:'FIRE'};
// Tân Biên p24 §§11.1.1–2: directed cycles, not generic interpretation rules.
const generates={METAL:'WATER',WATER:'WOOD',WOOD:'FIRE',FIRE:'EARTH',EARTH:'METAL'};
const overcomes={METAL:'WOOD',WOOD:'EARTH',EARTH:'WATER',WATER:'FIRE',FIRE:'METAL'};
// Qing juan3 L110 source order; explicit conversion from source Tý=0 to engine Tý=1.
const yang=[3,7,11,9,1,5],yin=[6,10,2,12,4,8];
const profileFor=id=>id.startsWith('H-MC-')?'T1_TANBIEN':'QING_QUANSHU';
const fault=code=>({path:'/',code});

function sourceContext(input){
 const c=snapshotP2Data(input);
 if(!c||Object.keys(c).sort().join()!=='documents,materials,resolvedSources')throw Error('NATAL_SOURCE_CONTEXT');
 if(!isDeepStrictEqual(Object.keys(c.documents).sort(),Object.keys(pins.inputs).sort()))throw Error('NATAL_INPUT_SET');
 for(const [path,hash] of Object.entries(pins.inputs))if(typeof c.documents[path]!=='string'||sha(c.documents[path])!==hash)throw Error('NATAL_INPUT_PIN');
 const base='docs/knowledge/research/v3-p5-domain-completeness/';
 const raw=JSON.parse(c.documents[base+'units.authored.json']),refs=JSON.parse(c.documents[base+'sources.authored.json']);
 if(!Array.isArray(c.resolvedSources)||c.resolvedSources.length!==refs.length||new Set(c.resolvedSources.map(s=>s.id)).size!==refs.length)throw Error('NATAL_SOURCE_SET');
 for(const ref of refs){
  const s=c.resolvedSources.find(s=>s.id===ref.id);if(!s)throw Error('NATAL_SOURCE_IDENTITY');
  if(ref.pointer? sha(JSON.stringify(s))!==ref.targetSha256:!isDeepStrictEqual(s,ref))throw Error('NATAL_SOURCE_IDENTITY');
 }
 const relevant=new Set(raw.filter(r=>NATAL_RELATION_IDS.includes(r.proposedId)).flatMap(r=>r.binding.sourceRefs));
 for(const id of relevant){
  const s=c.resolvedSources.find(s=>s.id===id),text=c.materials[s?.path];
  if(!s||typeof text!=='string'||!Number.isInteger(s.startLine)||!Number.isInteger(s.endLine)||s.startLine<1||s.endLine<s.startLine)throw Error('NATAL_SOURCE_UNAVAILABLE');
  const lines=text.replaceAll('\r\n','\n').split('\n');if(s.endLine>lines.length)throw Error('NATAL_SOURCE_LOCATOR');
  if(sha(lines.slice(s.startLine-1,s.endLine).join('\n'))!==s.lfSha256)throw Error('NATAL_SOURCE_HASH');
 }
 return {raw,sources:c.resolvedSources};
}

/** No research MATCH/expected-result fields are consumed. Frozen proposals remain unchanged. */
export function compileNatalRelation(id,input){
 if(!NATAL_RELATION_IDS.includes(id))throw Error('NATAL_UNIT_NOT_ADOPTED');
 const {raw,sources}=sourceContext(input),r=raw.find(r=>r.proposedId===id);
 if(!r||r.ownerDependencies.length||r.blockers.length||r.readiness.predicate!=='PREDICATE_READY'||r.readiness.owner!=='NOT_REQUIRED')throw Error('NATAL_PREPARATION_BLOCKED');
 const node=(n,side,path='$')=>n===null?null:{...n,originRef:{recordId:id,side,path},
  ...(n.items?{items:n.items.map((n,i)=>node(n,side,`${path}.items[${i}]`))}:{}),...(n.item?{item:node(n.item,side,path+'.item')}:{})};
 const unit={schemaVersion:NATAL_RELATION_SCHEMA,unitId:id,scope:'NATAL_RELATION',calculationLayer:'NATAL',
  anchors:{facts:r.anchors.facts,...(r.anchors.palace?{palace:{functionPalaceId:r.anchors.palace}}:{})},
  binding:{sourceProfile:r.binding.sourceProfile,calculationProfile:NATAL_CALCULATION_BINDING,
   sources:r.binding.sourceRefs.map(id=>({...sources.find(s=>s.id===id),role:r.binding.sourceRoles[id]})),witnessIndependence:r.binding.witnessIndependence},
  statement:r.statement,condition:node(r.condition,'condition'),exclusion:node(r.exclusion,'exclusion'),
  alternatives:r.alternatives,relations:[],disputes:[],preparationDisposition:'EXECUTABLE',
  status:{sourceFidelity:r.sourceFidelity,editorialRelease:'WITHHELD',traditionalValidation:'NONE',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'},
  provenance:{packetRef:'docs/knowledge/research/v3-p5-domain-completeness/units.authored.json',recordId:id,adoptionRef:pins.amendment,
   originalProposal:r,sourceInputs:pins.inputs}};
 return freeze({...unit,contentDigest:natalDigest(unit)});
}
export function validateNatalRelationUnit(input,context){
 try{
  const u=snapshotP2Data(input);
  if(!schema(u)||u?.schemaVersion!==NATAL_RELATION_SCHEMA||!isDeepStrictEqual(u,compileNatalRelation(u.unitId,context)))throw Error('NATAL_UNIT_SOURCE_MISMATCH');
  return freeze({valid:true,errors:[]});
 }catch(e){return freeze({valid:false,errors:[fault(e.message)]});}
}
export function prepareNatalRelationUnit(input,context){
 const valid=validateNatalRelationUnit(input,context);if(!valid.valid)return {...valid,handle:null};
 const unit=compileNatalRelation(input.unitId,context),handle=Object.freeze({unitId:unit.unitId});
 // There are no registered counterfactual trees or peer links for these five clauses. Alternative notes remain data.
 prepared.set(handle,freeze({unit,plan:[],relations:[],disputes:[],executionBlockers:[],natalRelation:true}));
 return freeze({valid:true,errors:[],handle});
}
export const preparedNatalRelationData=handle=>prepared.get(handle);

/** Existing prepared facts only: never calculate another chart or use a generic meaning string. */
export function inspectNatalOperands(chart){
 const {natal,chartRef,contextId}=chart;
 const expected=napAm[`${natal.canIndex}-${natal.chiIndex}`];
 const birth=expected&&expected===natal.banMenh?elementNames[expected.split(/\s+/).at(-1)]??null:null;
 const cuc=natal.cuc&&CUC_SO_MAP[natal.cuc.number]===natal.cuc.name?cucElements[natal.cuc.number]??null:null;
 const menh=chart.normalized.palaces.find(p=>p.functionId==='menh')?.branchId??null;
 const branch=v=>Number.isInteger(v)&&v>=1&&v<=12?v:null;
 const values={BIRTH_YEAR_NAP_AM_ELEMENT:birth,CUC_ELEMENT:cuc,NATIVE_HOUR_BRANCH:branch(chartRef.hourBranch),MENH_BRANCH:branch(menh)};
 return freeze({values,provenance:{kind:'CURRENT_PREPARED_SERVER_CALCULATION',calculationRevision:contextId,profile:chartRef,
  operands:{napAm:natal.banMenh,yearStemIndex:natal.canIndex,yearBranchId:natal.chiIndex,cuc:natal.cuc,hourBranchId:chartRef.hourBranch,menhBranchId:menh}}});
}
export function evaluateNatalRelationLeaf(node,chart,unit){
 const bad=reason=>({status:'UNRESOLVED',requiredInputMissing:true,reasonCode:reason});
 if(!Object.entries(unit.binding.calculationProfile).every(([k,v])=>chart.chartRef[k]===v))return bad('NATAL_CALCULATION_PROFILE');
 if(unit.binding.sourceProfile!==profileFor(unit.unitId))return bad('NATAL_SOURCE_PROFILE');
 if(node.op==='none_stated')return {status:'NO_MATCH',requiredInputMissing:false,reasonCode:null};
 const operands=inspectNatalOperands(chart),a=operands.values[node.left],b=operands.values[node.right];
 if(a===null||a===undefined||b===null||b===undefined)return {...bad('NATAL_REQUIRED_FACT_MISSING'),operands};
 let match;
 if(node.op==='element_relation'&&unit.binding.sourceProfile==='T1_TANBIEN'){
  if(node.left!=='BIRTH_YEAR_NAP_AM_ELEMENT'||node.right!=='CUC_ELEMENT')return bad('NATAL_ELEMENT_IDENTITY');
  const relation=a===b?'SAME':generates[a]===b?'GENERATES':generates[b]===a?'GENERATED_BY':overcomes[a]===b?'OVERCOMES':overcomes[b]===a?'OVERCOME_BY':null;
  if(!relation||!['GENERATES','GENERATED_BY','OVERCOMES'].includes(node.relation))return {status:'UNRESOLVED',requiredInputMissing:false,reasonCode:'NATAL_SOURCE_RELATION_UNDEFINED',operands};
  match=relation===node.relation;
  return {status:match?'MATCH':'NO_MATCH',requiredInputMissing:false,reasonCode:null,relation,operands};
 }
 if(node.op==='source_branch_class_pair'&&unit.binding.sourceProfile==='QING_QUANSHU'&&node.tableRef==='QING_SIX_YANG_YIN_BRANCHES'){
  if(node.left!=='NATIVE_HOUR_BRANCH'||node.right!=='MENH_BRANCH')return bad('NATAL_BRANCH_IDENTITY');
  const cls=v=>yang.includes(v)?'YANG':yin.includes(v)?'YIN':null;
  if(!cls(a)||!cls(b))return bad('NATAL_BRANCH_CLASS_UNAVAILABLE');
  if(!['SAME_CLASS','OPPOSITE_CLASS'].includes(node.relation))return {status:'UNRESOLVED',requiredInputMissing:false,reasonCode:'NATAL_SOURCE_RELATION_UNDEFINED',operands};
  match=node.relation==='SAME_CLASS'?cls(a)===cls(b):cls(a)!==cls(b);
  return {status:match?'MATCH':'NO_MATCH',requiredInputMissing:false,reasonCode:null,relation:{left:cls(a),right:cls(b),operator:node.relation},operands};
 }
 return bad('NATAL_SOURCE_PREDICATE_UNSUPPORTED');
}
