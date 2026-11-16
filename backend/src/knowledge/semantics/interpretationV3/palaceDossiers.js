// Private P4 evidence organization. No synthesis prose, scoring, profile activation or publication consumer.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { materialize } from '../../../../../docs/knowledge/research/v3-p4-ref001-palace-dossiers/compact.mjs';
import { snapshotP2Data } from './p2Encoding.js';
import { loadP2ExecutionCorpus, registeredP2Units } from './p2Corpus.js';
import { loadP3Runtime, evaluateP3Runtime } from './p3Runtime.js';
import { inspectV3Chart } from './applicability.js';
import { atPath } from './alternatives.js';
import { relatedBranchIds } from '../../../engine/palaceRelation.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
const pins=JSON.parse(readFileSync(new URL('./p4-runtime-pins.v1.json',import.meta.url)));
const sourcePath='docs/knowledge/research/v3-p4-ref001-palace-dossiers/palace-dossiers.json';
const registries=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const kinds=['favourable','unfavourable','mixed','context','contested','unresolved','not_applicable','conditions'];
const same=(a,b)=>isDeepStrictEqual(a,b);
const pick=(v,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(v,k)).map(k=>[k,v[k]]));
export function loadPalaceDossierRuntime(root,corpus=loadP2ExecutionCorpus(root)){
    const fileBytes=readFileSync(resolve(root,sourcePath));
    if(fileBytes.length>4*1024*1024)throw Error('P4_ARTIFACT_PIN_MISMATCH');
    // The pin is the SHA-256 of the LF form (repo lfDigest convention), so a Windows autocrlf checkout verifies the same text.
    const bytes=fileBytes.toString('utf8').replace(/\r\n/g,'\n');
    if(createHash('sha256').update(bytes).digest('hex')!==pins.artifactSha256)throw Error('P4_ARTIFACT_PIN_MISMATCH');
    const research=materialize(snapshotP2Data(JSON.parse(bytes)),root),p3=loadP3Runtime(root,corpus);
    const raw=new Map(registeredP2Units(corpus).map(u=>[u.unitId,u])),registered=research.dossiers.flatMap(d=>d.unitIds);
    if(registered.length!==raw.size||new Set(registered).size!==raw.size||registered.some(id=>!raw.has(id))||Object.keys(research.sourceUnits).length!==raw.size)throw Error('P4_UNIT_REGISTRY_MISMATCH');
    for(const d of research.dossiers)for(const id of d.unitIds){
        if(raw.get(id).palace!==d.palaceId||!same(research.sourceUnits[id].sourceUnit,raw.get(id)))throw Error('P4_SOURCE_BINDING_MISMATCH');
    }
    // Membership comes from the registered packet; the frozen dossier is checked
    // against it before retaining its source-bound cross-reference metadata.
    for(const d of research.dossiers){
        const ids=[...raw.values()].filter(unit=>unit.palace===d.palaceId).map(unit=>unit.unitId);
        if(!same(d.unitIds,ids))throw Error('P4_UNIT_REGISTRY_MISMATCH');
        d.unitIds=ids;
    }
    const handle=Object.freeze({kind:'p4-evidence-registry'});registries.set(handle,freeze({research,corpus,p3,raw}));return handle;
}
function sectionFor(unit){
    switch(unit.applicability.result){
        case 'APPLIES':case 'APPLIES_UNDER_CONVENTION':return ({FAVOURABLE:'favourable',UNFAVOURABLE:'unfavourable',MIXED:'mixed',NEUTRAL:'context'})[unit.statement.valence];
        case 'CONTESTED':return 'contested';case 'UNRESOLVED':case 'NOT_EVALUABLE':return 'unresolved';
        case 'DOES_NOT_APPLY':case 'EXCLUDED':return 'not_applicable';default:throw Error('P4_UNKNOWN_RESULT');
    }
}
function unitEvidence(id,data,actual){
    const raw=data.raw.get(id),source=data.research.sourceUnits[id],entry=data.corpus.authored.find(e=>e.id===id)??data.corpus.entries.find(e=>e.id===id);
    const result=actual??{unitId:id,result:'NOT_EVALUABLE',errors:entry?.errors??[{code:'MISSING_ENCODING'}]};
    const evidence=[],intern=locator=>{let i=evidence.findIndex(v=>same(v,locator));if(i<0){i=evidence.length;evidence.push(locator);}return i;};
    const trace=rows=>(rows??[]).map(row=>({...pick(row,['side','path','op','status','reasonCode','operand','blocker','additionalReasons','operandIdentity','dependency','originalOperand']),evidenceRefs:(row.evidence??[]).map(intern)}));
    return {id,starId:raw.starId,palaceId:raw.palace,disposition:entry?.disposition??(result.result==='NOT_EVALUABLE'?'BLOCKED_MIGRATION':'EXISTING_P2_EXECUTION'),
        statement:pick(raw,['clause','gloss','valence','domains','kinRole','timing','notes']),condition:raw.condition,exclusion:raw.exclusion,
        source:{sourceRef:source.sourceRef,evidence:pick(source.sourceEvidence,['path','startLine','endLine','lfSha256','hashMethod']),
            statementStatus:source.statementStatus,nodeProvenance:source.nodeProvenance,conditionRef:source.conditionRef,exclusionRef:source.exclusionRef},
        applicability:{...pick(result,['result','intrinsicResult','conventions','nonDecisiveConventions','errors']),
            determiningNodes:trace(result.determiningNodes),unresolved:trace(result.unresolved),maskedUnresolved:trace(result.maskedUnresolved),
            alternatives:(result.alternativeChecks??[]).map(a=>({...pick(a,['convention','alternative','alternativeOrdinal','scopes','side','path','status','results','decisive','reason','alternativeMissing']),dependencyTraces:trace(a.dependencyTraces)})),
            uncomputableAlternatives:result.uncomputableAlternatives??[],peers:(result.peers??[]).map(p=>({...pick(p,['relationId','unitId','result','availability','live','peerEffect','relationStatus','relationType']),
                libraryBinding:data.raw.has(p.unitId)?'REGISTERED_P2_UNIT':'RELATION_CONTEXT_ONLY',relationRef:p.relation.id})),
            cellDisputeRefs:(result.cellDisputes??[]).map(d=>d.id)},nodeEvidence:evidence,
        cautions:[...(raw.notes?[raw.notes]:[]),...(raw.blockers??[]),...(source.statementStatus==='SOURCE_CLAUSE_UNRESOLVED'?['SOURCE_CLAUSE_UNRESOLVED: no verified exact source clause; inherited gloss is research context, not an applicable prediction.']:[])],
        status:{sourceFidelity:'NOT_REVIEWED',editorialRelease:'WITHHELD',traditionalValidation:'NONE',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}};
}
function factsFor(p,chartRef){
    return {branch:{id:p.branchId,name:p.branchName,factStatus:'CALCULATED'},isBodyPalace:{value:p.isThan,factStatus:'CALCULATED'},
        stars:p.stars.map(s=>({starId:s.starId,name:s.canonicalName,category:s.category,placement:{palaceId:p.functionId,branchId:p.branchId,factStatus:s.category==='tu_hoa'?'SCHOOL_SPECIFIC':'CALCULATED'},
            brightness:{value:s.category==='tu_hoa'||['van_xuong','van_khuc'].includes(s.starId)?null:s.brightness,
                factStatus:s.category==='tu_hoa'||['van_xuong','van_khuc'].includes(s.starId)?'UNSOURCED':'SCHOOL_SPECIFIC',
                profile:chartRef.schoolId,interpretationApproval:'UNRESOLVED_D1'}}))};
}
function crossReferences(d,data,chart){
    const groups=new Map(),seen=new Set();
    for(const ref of d.crossRefs){
        for(const id of ref.citedUnits){
            const key=`${id}:${ref.nodeRef.side}:${ref.nodeRef.path}`;if(seen.has(key))continue;seen.add(key);
            const unit=data.raw.get(id),node=atPath(unit?.[ref.nodeRef.side],ref.nodeRef.path);
            if(!node||node.op!==ref.nodeRef.op||!d.unitIds.includes(id))throw Error('P4_CROSS_REFERENCE_NODE_MISMATCH');
            const relation=({opposite:'xung_chieu',tam_hop:'tam_hop',tam_phuong_tu_chinh:'tam_phuong_tu_chinh'})[node.op];
            const target=chart.palaces.find(p=>p.functionId===node.target),branches=target&&relatedBranchIds(target.branchId,relation);
            if(!branches)throw Error('P4_CROSS_REFERENCE_GEOMETRY_MISSING');
            for(const branch of branches){
                const palaceId=chart.palaces.find(p=>p.branchId===branch).functionId;if(palaceId===d.palaceId)continue;
                const groupKey=`${palaceId}:${relation}:${id}`;
                if(!groups.has(groupKey))groups.set(groupKey,{palaceId,relation,citedUnits:[id],nodes:[],purpose:'SOURCE_OPERAND_ZONE_ONLY_NO_ADDED_INTERPRETATION'});
                groups.get(groupKey).nodes.push(ref.nodeRef);
            }
        }
    }
    return [...groups.values()];
}
function formationEvidence(row){
    return {id:row.id,label:row.specification.label,text:row.specification.explanationVi,formationId:row.formationId,
        geometry:{status:row.geometry.status,scope:row.geometry.scope},legacyRecognition:row.legacyRecognition,
        applicability:{result:row.applicability.result,condition:row.applicability.condition.status,exclusion:row.applicability.exclusion.status},
        definition:row.definition,readiness:row.readiness,condition:row.specification.condition,exclusion:row.specification.exclusion,
        sources:row.specification.sources,disputes:row.specification.disputes??[],publication:row.publication,sourceAuthentication:row.sourceAuthentication,rights:row.rights};
}
function dossierEvidence(d,data,context,units){
    const palace=context.chart.palaces.find(p=>p.functionId===d.palaceId),vcd=!palace.stars.some(s=>s.category==='chinh_tinh');
    const sections=kinds.map(kind=>({kind,citedUnits:d.unitIds.filter(id=>kind==='conditions'||sectionFor(units[id])===kind)})).filter(s=>s.citedUnits.length);
    const gaps=[{id:`D4-${d.palaceId}`,status:'UNRESOLVED',ownerDecision:'D-4',reason:'No synthesis method is activated; source clauses remain separate.'}];
    if(vcd)gaps.push({id:`D5-${d.palaceId}`,status:'UNRESOLVED',ownerDecision:'D-5',reason:'No authorized VCD borrowing; no star or unit is relocated.'});
    if(!d.unitIds.length)gaps.push({id:`NO_LOCAL_P2_UNIT:${d.palaceId}`,status:'NOT_EVALUABLE',reason:'No local P2 interpretation unit is registered; no generic replacement.'});
    for(const id of d.unitIds){const unit=units[id];if(['UNRESOLVED','NOT_EVALUABLE'].includes(unit.applicability.result))gaps.push({id:`UNIT_GAP:${id}`,unitId:id,status:unit.applicability.result,
        reasons:[...(unit.applicability.errors??[]).map(e=>e.code),...unit.applicability.unresolved.map(n=>n.blocker??n.reasonCode??'UNRESOLVED_OPERAND')]});}
    return {palaceId:d.palaceId,name:d.nameVi,method:'NONE',facts:factsFor(palace,context.chartRef),unitIds:d.unitIds,sections,
        absentSections:kinds.filter(k=>!sections.some(s=>s.kind===k)),crossRefs:crossReferences(d,data,context.chart),
        interactionRefs:d.p3ProjectionRefs,formationRefs:d.formationResearchRefs,
        vcd:{isVcd:vcd,borrowing:vcd?'UNRESOLVED_D5':'NOT_APPLICABLE',borrowedUnitIds:[],borrowedMainStarIds:[]},gaps,researchGaps:d.gaps,
        coverage:{registeredUnits:d.unitIds.length,status:d.unitIds.length?'REGISTERED_P2_EVIDENCE':'NO_LOCAL_P2_UNIT'},publication:'WITHHELD'};
}
export function buildPalaceDossiers(handle,chartHandle){
    const data=registries.get(handle),context=inspectV3Chart(chartHandle);if(!data||!context)throw Error('P4_UNPREPARED_CONTEXT');
    const p3=evaluateP3Runtime(data.p3,chartHandle),actual=new Map(p3.p2Batch.results.map(r=>[r.unitId,r]));
    const units=Object.fromEntries([...data.raw.keys()].map(id=>[id,unitEvidence(id,data,actual.get(id))]));
    return freeze({schemaVersion:'b3.palace-evidence/1',calculationRevision:context.contextId,chartRef:context.chartRef,method:'NONE',publication:'WITHHELD',units,
        interactions:p3.interactions.map(i=>({projectionId:i.projectionId,sourceUnitId:i.sourceUnitId,result:i.applicability.result})),
        formations:Object.fromEntries(p3.formations.map(f=>[f.id,formationEvidence(f)])),
        relations:Object.fromEntries([...new Map(p3.p2Batch.results.flatMap(r=>(r.peers??[]).map(p=>[p.relation.id,p.relation])))].map(([id,relation])=>[id,relation])),
        disputes:Object.fromEntries([...new Set(Object.values(units).flatMap(u=>u.applicability.cellDisputeRefs))].map(id=>[id,data.corpus.legacy.inputs.documents.relations.cellDisputes.find(d=>d.id===id)])),
        dossiers:data.research.dossiers.map(d=>dossierEvidence(d,data,context,units))});
}
export function validatePalaceDossiers(input,handle,chartHandle){
    try{
        const candidate=snapshotP2Data(input),data=registries.get(handle),context=inspectV3Chart(chartHandle);
        if(!data||!context)throw Error('P4_UNPREPARED_CONTEXT');
        const exact=(value,keys)=>same(Object.keys(value).sort(),keys.sort());
        if(!exact(candidate,['schemaVersion','calculationRevision','chartRef','method','publication','units','interactions','formations','relations','disputes','dossiers'])
            ||candidate.schemaVersion!=='b3.palace-evidence/1'||candidate.calculationRevision!==context.contextId||!same(candidate.chartRef,context.chartRef)
            ||candidate.method!=='NONE'||candidate.publication!=='WITHHELD')throw Error('P4_IDENTITY_OR_METHOD_MISMATCH');
        if(!same(Object.keys(candidate.units).sort(),[...data.raw.keys()].sort())||candidate.dossiers.length!==12
            ||new Set(candidate.dossiers.map(d=>d.palaceId)).size!==12||candidate.dossiers.some(d=>!PALACE_FUNCTION_ORDER.includes(d.palaceId)))throw Error('P4_UNIT_ACCOUNTING_MISMATCH');
        const actual=evaluateP3Runtime(data.p3,chartHandle),byId=new Map(actual.p2Batch.results.map(r=>[r.unitId,r]));
        for(const id of data.raw.keys())if(!same(candidate.units[id],unitEvidence(id,data,byId.get(id))))throw Error('P4_UNIT_SOURCE_OR_RESULT_MISMATCH');
        for(const d of candidate.dossiers){
            const source=data.research.dossiers.find(p=>p.palaceId===d.palaceId);
            if(!same(d,dossierEvidence(source,data,context,candidate.units)))throw Error('P4_DOSSIER_ACCOUNTING_OR_FACT_MISMATCH');
        }
        const disputeIds=[...new Set(Object.values(candidate.units).flatMap(u=>u.applicability.cellDisputeRefs))];
        const relations=Object.fromEntries([...new Map(actual.p2Batch.results.flatMap(r=>(r.peers??[]).map(p=>[p.relation.id,p.relation])))].map(([id,relation])=>[id,relation]));
        if(!same(candidate.relations,relations))throw Error('P4_RELATION_METADATA_MISMATCH');
        if(!same(candidate.disputes,Object.fromEntries(disputeIds.map(id=>[id,data.corpus.legacy.inputs.documents.relations.cellDisputes.find(d=>d.id===id)]))))throw Error('P4_DISPUTE_EVIDENCE_MISMATCH');
        if(!same(candidate.interactions,actual.interactions.map(i=>({projectionId:i.projectionId,sourceUnitId:i.sourceUnitId,result:i.applicability.result})))
            ||!same(candidate.formations,Object.fromEntries(actual.formations.map(f=>[f.id,formationEvidence(f)]))))throw Error('P4_FORMATION_OR_PROJECTION_MISMATCH');
        return {valid:true,errors:[]};
    }catch(e){return {valid:false,errors:[e.message]};}
}

/** Selected-palace transport projection. Full registered accounting stays on the server. */
export function selectPalaceDossier(bundle,selection){
    const dossier=bundle.dossiers.find(d=>d.palaceId===selection.palaceId);if(!dossier)throw Error('P4_SELECTION_MISMATCH');
    const units=Object.fromEntries(dossier.unitIds.map(id=>[id,bundle.units[id]]));
    const ids=[...new Set(Object.values(units).flatMap(u=>u.applicability.cellDisputeRefs))];
    const response={schemaVersion:'v3-palace-preview/1',selection:{...selection},state:'ready',calculationRevision:bundle.calculationRevision,chartRef:bundle.chartRef,
        method:'NONE',publication:'WITHHELD',dossier,units,formations:Object.fromEntries(dossier.formationRefs.map(id=>[id,bundle.formations[id]])),
        relations:Object.fromEntries([...new Set(Object.values(units).flatMap(u=>u.applicability.peers.map(p=>p.relationRef)))].map(id=>[id,bundle.relations[id]])),
        disputes:Object.fromEntries(ids.map(id=>[id,bundle.disputes[id]]))};
    if(Buffer.byteLength(JSON.stringify(response))>256*1024)throw Error('P4_RESPONSE_BUDGET_EXCEEDED');
    return response;
}
