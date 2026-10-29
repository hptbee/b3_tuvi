// Private CHART_SYNTHESIS evidence organization. Never a new evaluator, overall judgment or publication consumer.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {pointer,serialize} from '../../../../../docs/knowledge/research/v3-p5-ref001-whole-chart/build.mjs';
import {snapshotP2Data} from './p2Encoding.js';
import {loadPalaceDossierRuntime,buildPalaceDossiers} from './palaceDossiers.js';
import {inspectV3Chart,evaluateV3Batch} from './applicability.js';
import {loadNatalRelationCorpus} from './natalRelationCorpus.js';
import {inspectNatalOperands} from './natalRelationUnit.js';
const pins=JSON.parse(readFileSync(new URL('./p5-runtime-pins.v1.json',import.meta.url)));
// P5 synthesis re-bound to the OD-CALC-LH-01 engine inputs; the frozen P5 packet is unchanged (successor README).
export const P5_SYNTHESIS_PATH='docs/knowledge/research/v3-p5-ref001-input-rebind-lh/chart-synthesis.json';
const path=P5_SYNTHESIS_PATH;
const registries=new WeakMap(),origins=new WeakMap();
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const sha=text=>createHash('sha256').update(text).digest('hex');
/** P5's canonical LF-normalized full-file and own-pointer hashes. No research build()/expected-result invocation. */
export function loadWholeChartRuntime(root,corpus,existingPalaceRuntime){
 const documents=new Map();
 const read=path=>{
  if(typeof path!=='string'||!/^(docs|backend\/src)\/[A-Za-z0-9_./-]+$/.test(path)||path.split('/').some(s=>s==='..'||s==='.'||!s))throw Error('P5_UNSAFE_PATH');
  if(!documents.has(path)){const bytes=readFileSync(resolve(root,path));if(bytes.length>4*1024*1024)throw Error('P5_INPUT_LIMIT');documents.set(path,bytes.toString('utf8').replaceAll('\r\n','\n'));}
  return documents.get(path);
 };
 const text=read(path);if(sha(text)!==pins.artifactSha256)throw Error('P5_ARTIFACT_PIN_MISMATCH');
 const specification=snapshotP2Data(JSON.parse(text));
 for(const pin of specification.inputs)if(sha(read(pin.path))!==pin.sha256)throw Error('P5_INPUT_PIN_MISMATCH');
 const resolved=new Map();
 function visit(value){
  if(!value||typeof value!=='object')return;
  if(value.kind==='P5_PINNED_JSON'){
   if(!specification.inputs.some(p=>p.path===value.path))throw Error('P5_UNPINNED_POINTER');
   const target=pointer(JSON.parse(read(value.path)),value.pointer);
   if(sha(serialize(target))!==value.sha256)throw Error('P5_POINTER_PIN_MISMATCH');
   resolved.set(value,target);
  }else Object.values(value).forEach(visit);
 }
 visit(specification);
 const palaceRuntime=existingPalaceRuntime??loadPalaceDossierRuntime(root,corpus);
 const handle=Object.freeze({kind:'p5-evidence-runtime'});
 const natalCorpus=loadNatalRelationCorpus(root);
 registries.set(handle,freeze({specification,resolved,palaceRuntime,natalCorpus}));return handle;
}
const natalSection=result=>({CONTESTED:'contested',UNRESOLVED:'unresolved',NOT_EVALUABLE:'unresolved',DOES_NOT_APPLY:'not_applicable',EXCLUDED:'not_applicable'})[result];
function natalEvidence(corpus,chartHandle,context){
 const batch=evaluateV3Batch(corpus.entries.map(e=>e.handle),chartHandle);if(!batch.valid)throw Error('NATAL_BATCH_FAILED');
 const results=new Map(batch.results.map(r=>[r.unitId,r]));
 const units=Object.fromEntries(corpus.entries.map(e=>[e.id,{unit:e.unit,applicability:results.get(e.id),calculationRevision:context.contextId}]));
 if(Object.keys(units).length!==5)throw Error('NATAL_UNIT_ACCOUNTING');
 const kinds=['favourable','unfavourable','mixed','conditions','contested','unresolved','not_applicable','context'];
 const sections=kinds.map(kind=>({kind,citedUnits:Object.entries(units).filter(([,e])=>kind==='conditions'||(natalSection(e.applicability.result)??({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable'})[e.unit.statement.valence])===kind).map(([id])=>id)})).filter(s=>s.citedUnits.length);
 return {schemaVersion:'b3.natal-relation-evidence/1',unitIds:corpus.entries.map(e=>e.id),sourcePassageCount:2,
  calculationRevision:context.contextId,method:'NONE',publication:'WITHHELD',units,sections,
  facts:inspectNatalOperands({...context,normalized:context.chart}),
  missingMeanings:[{sourceProfile:'T1_TANBIEN',relation:'SAME',status:'NO_UNIT',meaning:'UNRESOLVED'},
   {sourceProfile:'T1_TANBIEN',relation:'OVERCOME_BY',status:'NO_UNIT',meaning:'UNRESOLVED'}]};
}
export function natalCoveredGap(g){
 return g.gapId==='P5-G-CUC'?{...g,status:'PARTIAL_SOURCE_COVERAGE',researchStatus:g.status,researchReason:g.reason,
  reason:'Three T1 source-bound branches implemented; SAME and OVERCOME_BY meanings remain NO_UNIT. No generic Mệnh–Cục verdict.',
  coveredUnitIds:['H-MC-01','H-MC-02','H-MC-03'],remainingRelations:['SAME','OVERCOME_BY']}:g;
}
function factsFor(context,spec){
 const {chart,natal,chartRef}=context,menh=chart.palaces.find(p=>p.functionId==='menh'),body=chart.palaces.find(p=>p.isThan);
 const starRows=category=>chart.palaces.flatMap(p=>p.stars.filter(s=>s.category===category).map(s=>({starId:s.starId,palaceId:p.functionId,value:s.brightness})));
 const element=label=>typeof label==='string'?label.split(/\s+/).find(s=>['Kim','Mộc','Thủy','Hỏa','Thổ'].includes(s))??null:null;
 const stem=Number.isInteger(natal.canIndex)&&natal.canIndex>=0&&natal.canIndex<=9;
 const year=Number.isInteger(natal.chiIndex)&&natal.chiIndex>=1&&natal.chiIndex<=12;
 const values={menhBranch:menh?{branchId:menh.branchId,name:menh.branchName}:null,
  bodyPalace:body?{palaceId:body.functionId,branchId:body.branchId,name:body.branchName}:null,
  menhElement:natal.banMenh&&element(natal.banMenh)?{napAm:natal.banMenh,element:element(natal.banMenh)}:null,
  cuc:natal.cuc?.name&&element(natal.cuc.name)?{...natal.cuc,element:element(natal.cuc.name)}:null,
  menhCucRelation:natal.banMenh&&natal.cuc?.name?natal.cucKhacMenh:null,
  yinYangSex:stem&&[1,-1].includes(natal.gender)?natal.amDuong:null,
  thuanLy:stem&&menh?natal.thuanLy:null,
  chuMenh:year?natal.chuMenh:null,chuThan:year?natal.chuThan:null,
  mainStarBrightness:starRows('chinh_tinh'),tuHoaTable:{table:chartRef.tuHoaTable,carriers:natal.carriers.map(c=>({...c,operandBinding:'RUNTIME_ASSOCIATION_NOT_SOURCE_BINDING'}))},hoaBrightness:starRows('tu_hoa')};
 const operands={yinYangSex:{yearStemIndex:natal.canIndex,gender:natal.gender},thuanLy:{yearStemIndex:natal.canIndex,menhBranchId:menh?.branchId??null},
  chuMenh:{by:chartRef.chuMenhBy,yearBranchId:natal.chiIndex},chuThan:{by:'yearChi',yearBranchId:natal.chiIndex}};
 const facts=spec.facts.map(def=>({factId:def.factId,value:values[def.factId]??null,factStatus:def.factStatus,
  availability:values[def.factId]===null||values[def.factId]===undefined?'NOT_EVALUABLE':'AVAILABLE',
  meaningStatus:({bodyPalace:'NO_UNIT_FOR_BODY_PALACE_MEANING',menhCucRelation:'NO_UNIT_FOR_MENH_CUC_RELATION_MEANING',yinYangSex:'NO_UNIT_FOR_YIN_YANG_SEX_NATAL_MEANING'})[def.factId]??def.meaningStatus,
  researchMeaningStatus:def.meaningStatus,operandEligible:!['mainStarBrightness','hoaBrightness','tuHoaTable'].includes(def.factId)&&def.operandEligible,
  provenance:{kind:'CURRENT_PREPARED_SERVER_CALCULATION',calculationRevision:context.contextId,profile:chartRef,
   ...(operands[def.factId]?{operands:operands[def.factId]}:{})},
  ...(def.operandHold?{operandHold:def.operandHold}:{})}));
 facts.push({factId:'menhThanColocation',value:menh&&body?menh.branchId===body.branchId:null,factStatus:'CALCULATED',availability:menh&&body?'AVAILABLE':'NOT_EVALUABLE',
  meaningStatus:'NO_UNIT_FOR_THAN_COLOCATION',operandEligible:false,provenance:{kind:'CURRENT_PREPARED_SERVER_CALCULATION',calculationRevision:context.contextId,profile:chartRef}});
 facts.push({factId:'hourMenhBranches',value:{hourBranchId:chartRef.hourBranch,menhBranchId:menh?.branchId??null},factStatus:'CALCULATED',availability:menh?'AVAILABLE':'NOT_EVALUABLE',
  meaningStatus:'UNRESOLVED_SOURCE_HOUR_PARITY_CANDIDATE_NOT_IU',operandEligible:false,provenance:{kind:'CURRENT_PREPARED_SERVER_CALCULATION',calculationRevision:context.contextId,profile:chartRef}});
 return facts;
}
/** One existing P4/P3/V3 evaluation for the request. Every IU appears once in units; every section cites that dictionary. */
export function buildWholeChartDossier(handle,chartHandle){
 const data=registries.get(handle),context=inspectV3Chart(chartHandle);if(!data||!context)throw Error('P5_UNPREPARED_CONTEXT');
 const p4=buildPalaceDossiers(data.palaceRuntime,chartHandle),spec=data.specification;
 if(spec.unitRefs.length!==119||new Set(spec.unitRefs.map(u=>u.unitId)).size!==119)throw Error('P5_UNIT_ACCOUNTING');
 for(const ref of spec.unitRefs){const raw=data.resolved.get(ref.source),unit=p4.units[ref.unitId];
  if(!unit||unit.id!==raw.unitId||unit.starId!==raw.starId||unit.palaceId!==raw.palace||!isDeepStrictEqual(unit.condition,raw.condition)||!isDeepStrictEqual(unit.exclusion,raw.exclusion))throw Error('P5_SOURCE_UNIT_BINDING');
 }
 for(const palace of spec.palaces)if(!isDeepStrictEqual(palace.unitIds,p4.dossiers.find(d=>d.palaceId===palace.palaceId)?.unitIds))throw Error('P5_PALACE_ACCOUNTING');
 const kinds=['favourable','unfavourable','mixed','conditions','contested','unresolved','not_applicable','context'];
 const sections=kinds.map(kind=>({kind,citedUnits:p4.dossiers.flatMap(d=>d.sections.filter(s=>s.kind===kind).flatMap(s=>s.citedUnits))})).filter(s=>s.citedUnits.length);
 const dossier=freeze({schemaVersion:'b3.chart-evidence/2',scope:'CHART_SYNTHESIS',synthesisId:`P5:${context.contextId}`,calculationRevision:context.contextId,
  chartRef:context.chartRef,method:'NONE',publication:'WITHHELD',traditionalValidation:'NONE',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
  facts:factsFor(context,spec),units:p4.units,sections,natalRelations:natalEvidence(data.natalCorpus,chartHandle,context),palaces:p4.dossiers,crossRefs:p4.dossiers.flatMap(d=>d.crossRefs.map(r=>({fromPalaceId:d.palaceId,...r}))),
  referencePalaces:['menh','tai_bach','quan_loc','thien_di','phuc_duc'].map(palaceId=>({palaceId,purpose:'NAVIGATION_CONTEXT_ONLY_NO_INFERRED_INFLUENCE'})),
  formations:p4.formations,interactions:p4.interactions,relations:p4.relations,disputes:p4.disputes,
  gaps:[...spec.gaps.map(natalCoveredGap).map(g=>({...g,...(g.gapId==='P5-G-ORACLE'?{researchReason:g.reason,reason:'Independent fixtures cover declared subsets only; no complete natal F-01 or source-authentication claim.'}:{})})),
   ...p4.dossiers.flatMap(d=>d.gaps.map(g=>({palaceId:d.palaceId,...g})))],
  candidates:spec.candidates.map(c=>({candidateId:c.candidateId,scope:c.scope,executableUnit:false,result:c.scope==='TEMPORAL_CONTEXT_NOT_NATAL'?'NOT_EVALUABLE':'UNRESOLVED',
   sourceRefs:c.sourceRefs,condition:c.condition,exclusion:c.exclusion,limitations:c.limitations,competingReadings:c.competingReadings,usage:'RESEARCH_CONTEXT_NOT_IU'})),
  researchSources:spec.sources,sourceBinding:{path,sha256:pins.artifactSha256},status:{sourceFidelity:'NOT_REVIEWED',editorialRelease:'WITHHELD',traditionalValidation:'NONE'}});
 origins.set(dossier,{handle,chartHandle});return dossier;
}
/** Candidate must exactly match a minted immutable artifact for this opaque chart. No second evaluator or result cache. */
export function validateWholeChartDossier(candidate,reference,chartHandle){
 try{
  const origin=origins.get(reference),context=inspectV3Chart(chartHandle);
  if(!origin||origin.chartHandle!==chartHandle||!context||reference.calculationRevision!==context.contextId)throw Error('P5_UNTRUSTED_OR_CROSS_CHART_REFERENCE');
  if(!isDeepStrictEqual(snapshotP2Data(candidate),reference))throw Error('P5_SOURCE_RESULT_OR_PROVENANCE_MISMATCH');
  return {valid:true,errors:[]};
 }catch(e){return {valid:false,errors:[e.message]};}
}
