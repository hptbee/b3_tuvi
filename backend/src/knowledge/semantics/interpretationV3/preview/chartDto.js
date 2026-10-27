// Private wire projection. Full original node traces/alternatives remain in the authenticated palace inspector.
import {validateWholeChartDossier} from '../wholeChartDossier.js';
import {isDeepStrictEqual} from 'node:util';
import {gzipSync} from 'node:zlib';
const resultTypes=['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED'];
const dispositionTypes=['EXECUTABLE','EXECUTABLE_WITH_UNRESOLVED_OPERANDS','BLOCKED_MIGRATION','BLOCKED_SOURCE','BLOCKED_DOMAIN'];
const pick=(v,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(v,k)).map(k=>[k,v[k]]));
export function createChartPreview(dossier,selection,chartHandle){
 if(!validateWholeChartDossier(dossier,dossier,chartHandle).valid||selection?.kind!=='chart'||Object.keys(selection).sort().join()!=='chartId,kind')throw Error('P5_PREVIEW_IDENTITY');
 const sources=[],statuses=[],relationNodes=[],predicateNodes=[],relationEvidence=[];
 const intern=(pool,value)=>{let n=pool.findIndex(row=>isDeepStrictEqual(row,value));if(n<0){n=pool.length;pool.push(value);}return n;};
 const treeRef=node=>{
  if(node===null)return null;
  const fields=Object.fromEntries(Object.entries(node).filter(([k])=>!['items','item'].includes(k)));
  return intern(predicateNodes,{fields,...(node.items?{items:node.items.map(treeRef)}:{}),...(node.item?{item:treeRef(node.item)}:{})});
 };
 const units=Object.fromEntries(Object.entries(dossier.units).map(([id,u])=>[id,{starId:u.starId,palaceId:u.palaceId,disposition:dispositionTypes.indexOf(u.disposition),result:resultTypes.indexOf(u.applicability.result),
  statement:u.statement,conditionRef:treeRef(u.condition),exclusionRef:treeRef(u.exclusion),sourceIndex:intern(sources,u.source.evidence),
  statusIndex:intern(statuses,u.status),
  conventions:u.applicability.conventions??[],nonDecisiveConventions:u.applicability.nonDecisiveConventions??[],
  reasons:[...(u.applicability.errors??[]).map(e=>({code:e.code,path:e.path??null})),...u.applicability.unresolved.map(r=>pick(r,['side','path','reasonCode','blocker','dependency','originalOperand']))],
  peers:u.applicability.peers.map(p=>[p.relationRef,p.unitId,resultTypes.indexOf(p.result),p.availability,p.live,p.libraryBinding]),cellDisputeRefs:u.applicability.cellDisputeRefs,cautions:u.cautions.filter(note=>note!==u.statement.notes)}]));
 const relationIds=[...new Set(Object.values(units).flatMap(u=>u.peers.map(p=>p[0])))];
 const natal=dossier.natalRelations;
 const natalSources=[],sourceInputs=Object.values(natal.units)[0].unit.provenance.sourceInputs;
 const natalTrace=rows=>rows.map(row=>{
  if(!row.operands)return row;
  if(!isDeepStrictEqual(row.operands,natal.facts))throw Error('NATAL_OPERAND_BINDING');
  const {operands,...fields}=row;return {...fields,operandsRef:'facts'};
 });
 const natalRelations={...natal,schemaVersion:'b3.natal-relation-preview/1',sources:natalSources,sourceInputs,units:Object.fromEntries(Object.entries(natal.units).map(([id,row])=>{
  const {originalProposal,sourceInputs:inputs,...provenance}=row.unit.provenance;
  const {sources,...binding}=row.unit.binding;
  const {chartRef,...result}=row.applicability;
  if(!isDeepStrictEqual(inputs,sourceInputs)||!isDeepStrictEqual(chartRef,dossier.chartRef))throw Error('NATAL_PROFILE_BINDING');
  const applicability={...result,chartRefRef:'chartRef',determiningNodes:natalTrace(result.determiningNodes),unresolved:natalTrace(result.unresolved),maskedUnresolved:natalTrace(result.maskedUnresolved)};
  return [id,{...row,applicability,unit:{...row.unit,binding:{...binding,sourceRefs:sources.map(s=>intern(natalSources,s))},provenance:{...provenance,sourceInputsRef:'sourceInputs'}}}];
 }))};
 const natalText=JSON.stringify(natalRelations),natalBytes=Buffer.byteLength(natalText),natalZip=gzipSync(natalText);
 if(natalBytes>32*1024||natalZip.length>8*1024)throw Error('NATAL_RESPONSE_BUDGET_EXCEEDED');
 const natalWire={schemaVersion:'b3.natal-relation-wire/1',encoding:'gzip-base64',uncompressedBytes:natalBytes,data:natalZip.toString('base64')};
 const dto={schemaVersion:'v3-chart-preview/2',selection:{...selection},state:'ready',scope:'CHART_SYNTHESIS',calculationRevision:dossier.calculationRevision,chartRef:dossier.chartRef,natalRelations:natalWire,
  method:'NONE',resultTypes,dispositionTypes,publication:dossier.publication,traditionalValidation:dossier.traditionalValidation,sourceAuthentication:dossier.sourceAuthentication,rights:dossier.rights,
  referencePalaces:dossier.referencePalaces,facts:dossier.facts.map(f=>({...f,provenance:{kind:f.provenance.kind,calculationRevision:f.provenance.calculationRevision,profileRef:'chartRef',...(f.provenance.operands?{operands:f.provenance.operands}:{})}})),sections:dossier.sections,units,sources,statuses,predicateNodes,formations:dossier.formations,
  palaces:dossier.palaces.map(p=>({palaceId:p.palaceId,name:p.name,branchId:p.facts.branch.id,isBodyPalace:p.facts.isBodyPalace.value,unitIds:p.unitIds,vcd:p.vcd})),
  crossRefs:dossier.crossRefs.map(r=>({...pick(r,['fromPalaceId','palaceId','relation','citedUnits','purpose']),nodeRefs:r.nodes.map(n=>intern(relationNodes,n))})),relationNodes,
  relations:Object.fromEntries(relationIds.map(id=>{const r=dossier.relations[id];return [id,{...pick(r,['id','left','right','type','status','peerEffect','anchors','scope','rationale','verdict','ownerDecision','rulingRef','witnessIndependence','source']),evidenceRefs:r.evidence.map(e=>intern(relationEvidence,e))}];})),relationEvidence,disputes:dossier.disputes,gaps:dossier.gaps,candidates:dossier.candidates,
  researchSources:dossier.researchSources.map(s=>pick(s,['id','path','startLine','endLine','lfSha256','hashMethod','edition','family','witnessFamily','evidenceLevel','originalLocator','sourceAuthentication','rights'])),
  sourceBinding:dossier.sourceBinding,evidenceInspection:'PALACE_INSPECTOR_PRESERVES_FULL_NODE_PROVENANCE_COUNTERFACTUAL_TRACES_AND_RULINGS'};
 if(Buffer.byteLength(JSON.stringify(dto))>256*1024)throw Error('P5_RESPONSE_BUDGET_EXCEEDED');
 return dto;
}
