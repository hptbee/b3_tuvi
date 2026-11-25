// Private, unwired evidence indexing. No evaluator, narrative provider or release authority.
import Ajv from 'ajv';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {canonicalJson,sha256Hex} from '../../stars/starContent.js';
import {PALACE_FUNCTION_ORDER} from '../../../engine/palaceCatalog.js';
import {hourBranchIndex} from '../../../engine/hourBranch.js';
import {castLocalChart,LOCAL_PROFILE} from '../interpretationV3/natalCast.js';
import {prepareV3Chart,inspectV3Chart} from '../interpretationV3/applicability.js';
import {loadP2ExecutionCorpus,registeredP2Units} from '../interpretationV3/p2Corpus.js';
import {loadWholeChartRuntime,buildWholeChartDossier} from '../interpretationV3/wholeChartDossier.js';
import {M6_LIMITS,M6_INPUT_LIMITS,snapshot,checkBytes,freeze,fail} from './bounds.js';
import {fingerprintM6Software} from './fingerprint.js';
import schema from './contract.v1.schema.json' with {type:'json'};

export {M6_LIMITS};
export const M6_VERSION='b3.private-m6-evidence/1';
export const M6_STATUSES=Object.freeze(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED']);
const root=new URL('../../../../../',import.meta.url);
const runtimes=new WeakMap(),charts=new WeakMap(),evaluations=new WeakMap();
const hash=x=>sha256Hex(canonicalJson(x));
const sorted=rows=>[...rows].sort();
const unique=rows=>sorted(new Set(rows));
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join()===keys.slice().sort().join();
const check=new Ajv({strict:true,allErrors:false}).compile(schema);
const authority=freeze({synthesis:'OWNER_DECISION_BLOCKED_D4',borrowing:'OWNER_DECISION_BLOCKED_D5',formations:'OWNER_DECISION_BLOCKED_D2',
    reviewedInterpretation:'NOT_ESTABLISHED',releasedInterpretation:'NONE',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const dependencies=freeze({p2:'PINNED_REF001_119',p3:'b3.p3-evidence/1',p4:'b3.palace-evidence/1',p5:'b3.chart-evidence/2',
    wave1:'NOT_INTEGRATED_CROSS_WAVE_CONTRACT_PENDING',wave2:'NOT_INTEGRATED_CROSS_WAVE_CONTRACT_PENDING',m5:'NOT_INTEGRATED_D2_AND_PEER_CONTRACT_PENDING'});
const requiredDependencies=Object.freeze(['D4_NOT_ADOPTED','D5_NOT_ADOPTED','M3_CROSS_WAVE_NOT_INTEGRATED','M5_SOURCE_BOUND_INPUT_NOT_INTEGRATED']);
// A load-time source snapshot, not a disk-freshness or deployment attestation.
const pinFiles=['reviewed-registry-pins.v1.json','p2-registry-pins.v1.json','p3-runtime-pins.v1.json','p4-runtime-pins.v1.json','p5-runtime-pins.v1.json','natal-relation-pins.v1.json'];

/** Fixed repository sources only; do not accept roots, packets, overrides or fabricated capabilities. */
export function loadM6Evidence(){
    if(arguments.length)fail('M6_OVERRIDES_FORBIDDEN');
    const corpus=loadP2ExecutionCorpus(fileURLToPath(root)),runtime=loadWholeChartRuntime(fileURLToPath(root),corpus);
    const read=name=>{
        const path=`backend/src/knowledge/semantics/interpretationV3/${name}`,bytes=readFileSync(new URL(path,root));
        if(bytes.length>4*1024*1024)fail('M6_SOURCE_LIMIT');
        return {path,lfSha256:sha256Hex(bytes.toString('utf8').replaceAll('\r\n','\n'))};
    };
    const sourceManifest={registries:pinFiles.map(read),software:fingerprintM6Software(),unitsDigest:hash(registeredP2Units(corpus))};
    const handle=Object.freeze({kind:'m6-source-capability/1'});
    runtimes.set(handle,freeze({runtime,sourceManifest,sourceRevision:hash(sourceManifest)}));return handle;
}

/** Canonical recast is required. Raw chart boxes and caller provenance never acquire trust. */
export function prepareM6Chart(raw){
    try{
        if(arguments.length!==1)fail('M6_OVERRIDES_FORBIDDEN');
        const input=snapshot(raw,M6_INPUT_LIMITS);
        if(!exact(input,['input','chartDigest','profile'])||!exact(input.input,['day','month','year','hour','gender'])||
            !Object.values(input.input).every(Number.isSafeInteger)||!isDeepStrictEqual(input.profile,LOCAL_PROFILE)||
            typeof input.chartDigest!=='string'||!/^[a-f0-9]{64}$/.test(input.chartDigest))fail('M6_INVALID_COMMITTED_CHART');
        const cast=castLocalChart(input.input),chart=cast.normalizedChart;
        const {calendar:_calendar,...chartCore}=chart;
        const revision=hash({...chartCore,input:{...chart.input,name:''}});
        if(revision!==input.chartDigest)fail('M6_STALE_CHART');
        const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.input.hour)});
        if(!prepared.valid)fail('M6_CHART_PREPARATION_FAILED');
        const handle=Object.freeze({kind:'m6-chart-capability/1'});
        charts.set(handle,freeze({handle:prepared.handle,ephemeralRevision:inspectV3Chart(prepared.handle).contextId,
            identity:{chartId:`natal:${revision}`,revision,profile:LOCAL_PROFILE,conventionDigest:hash(LOCAL_PROFILE),calendar:cast.calendar}}));
        return freeze({valid:true,handle,reasonCodes:[]});
    }catch(e){return freeze({valid:false,handle:null,reasonCodes:[e.message.startsWith('M6_')?e.message:'M6_INVALID_COMMITTED_CHART']});}
}

// Existing P5 uses request UUIDs. Rebind only its calculation metadata to the committed
// revision. Never alter unit IDs, source strings, conditions, applicability or peer semantics.
function stableEvidence(bundle,chart){
    const copy=snapshot(bundle);
    const visit=x=>{
        if(!x||typeof x!=='object')return;
        for(const [key,value] of Object.entries(x)){
            if(key==='calculationRevision'&&value===chart.ephemeralRevision)x[key]=chart.identity.revision;
            else visit(value);
        }
    };
    visit(copy);copy.synthesisId=`P5:${chart.identity.revision}`;return freeze(copy);
}

/** Evaluate the existing P5 -> P4 -> P3 -> P2 path once. No external evidence inputs. */
export function aggregateM6Evidence(runtimeHandle,chartHandle){
    if(arguments.length!==2)fail('M6_OVERRIDES_FORBIDDEN');
    const runtime=runtimes.get(runtimeHandle),chart=charts.get(chartHandle);
    if(!runtime||!chart)fail('M6_UNPREPARED_CONTEXT');
    const evidence=stableEvidence(buildWholeChartDossier(runtime.runtime,chart.handle),chart);
    const handle=Object.freeze({kind:'m6-evaluation-capability/1'});
    evaluations.set(handle,{runtime,chart,evidence});return handle;
}

function citation(id,unit,kind,context){
    const natal=kind==='NATAL_RELATION',spec=natal?unit.unit:unit;
    const path=`/evidence/${natal?'natalRelations/units':'units'}/${id.replaceAll('~','~0').replaceAll('/','~1')}`;
    const sourcePassages=natal?spec.binding.sources:[spec.source.evidence];
    return {citationId:`citation:${id}`,unitId:id,kind,chartRevision:context.chart.revision,sourceRevision:context.sourceRevision,
        evidenceRef:path,sourcePassages,sourceUnitDigest:hash(natal?spec:{source:unit.source,statement:unit.statement,condition:unit.condition,exclusion:unit.exclusion}),
        conditionRef:`${path}${natal?'/unit':''}/condition`,exclusionRef:`${path}${natal?'/unit':''}/exclusion`,
        conditionEvidenceRef:`${path}/applicability`,formationContextRef:'/evidence/formations',
        peerContextRef:`${path}/applicability/peers`,
        conventionDependencies:unit.applicability.conventions??[],conflictRefs:natal?[]:unit.applicability.cellDisputeRefs,
        sourceCompleteness:!natal&&(!spec.statement.clause||spec.source.statementStatus==='SOURCE_CLAUSE_UNRESOLVED')?'MISSING_CLAUSE':'PINNED_RESEARCH_SPAN',
        claimAuthorization:'EVIDENCE_REFERENCE_ONLY',sentenceEligible:false,reviewedInterpretation:'NOT_ESTABLISHED',publication:'WITHHELD'};
}
function palaceIndex(p,evidence,chart){
    const unitIds=sorted(p.unitIds);
    if(new Set(unitIds).size!==unitIds.length||unitIds.some(id=>!evidence.units[id]||evidence.units[id].palaceId!==p.palaceId))fail('M6_UNIT_ACCOUNTING');
    const oppositeBranchId=(p.facts.branch.id+5)%12+1;
    const opposite=evidence.palaces.find(palace=>palace.facts.branch.id===oppositeBranchId);
    const sourceBorrowIds=unitIds.filter(id=>id==='P2:tu_tuc:section:borrow');
    const missingSourceUnitIds=unitIds.filter(id=>!evidence.units[id].statement.clause||evidence.units[id].source.statementStatus==='SOURCE_CLAUSE_UNRESOLVED');
    const statusGroups=Object.fromEntries(M6_STATUSES.map(status=>[status,unitIds.filter(id=>evidence.units[id].applicability.result===status)]));
    if(Object.values(statusGroups).flat().length!==unitIds.length)fail('M6_UNKNOWN_STATUS');
    return {palaceId:p.palaceId,branchId:p.facts.branch.id,factsRef:`/evidence/palaces/${evidence.palaces.indexOf(p)}/facts`,unitIds,statusGroups,
        interpretation:{status:'UNAVAILABLE',content:null,authorizedUnitIds:[]},missingInterpretations:['NO_AUTHORIZED_SYNTHESIS',...(unitIds.length?[]:['NO_UNIT'])],
        formationRefs:sorted(p.formationRefs),interactionRefs:[...p.interactionRefs].sort((a,b)=>a.projectionId<b.projectionId?-1:a.projectionId>b.projectionId?1:0),crossPalaceOperands:p.crossRefs,
        vcd:{status:p.vcd.isVcd?'EMPTY':'OCCUPIED',factClass:'CALCULATED_CHART_FACT',borrowing:p.vcd.isVcd?'UNRESOLVED_D5':'NOT_APPLICABLE',borrowedUnitIds:[],borrowedMainStarIds:[],
            geometry:{relation:'OPPOSITE',origin:'PROJECT_CONVENTION',branchId:oppositeBranchId,palaceId:opposite?.palaceId??null,status:opposite?'KNOWN':'UNKNOWN'},
            sourceStatedBorrowingRefs:sourceBorrowIds,sourceScope:sourceBorrowIds.length?'TU_TUC_SECTION_ONLY_NOT_ADOPTED':'NO_LOCAL_BORROWING_RULE_BOUND'},
        completeness:{scope:'PINNED_REF001_LIBRARY_ONLY',registeredUnits:unitIds.length,missingSourceUnitIds,
            evidenceStatus:unitIds.length?'PARTIAL_SOURCE_COVERAGE':'NO_UNIT',synthesisAuthorized:false},
        reasonCodes:unique([...requiredDependencies,...(chart.identity.calendar.certainty==='BOUNDARY_UNCERTAIN'?['CALENDAR_BOUNDARY_UNCERTAIN']:[]),
            ...(!unitIds.length?['NO_UNIT']:[]),...(missingSourceUnitIds.length?['SOURCE_CLAUSE_MISSING']:[])]),method:'NONE',publication:'WITHHELD'};
}

/** Source-bound citation references are inert: none can certify or authorize a sentence. */
export function projectM6Evidence(evaluationHandle){
    if(arguments.length!==1)fail('M6_OVERRIDES_FORBIDDEN');
    const state=evaluations.get(evaluationHandle);if(!state)fail('M6_UNPREPARED_EVALUATION');
    const {runtime,chart,evidence}=state;
    const context={chart:chart.identity,sourceRevision:runtime.sourceRevision,sourceManifest:runtime.sourceManifest,dependencies,authority};
    const contextId=`m6:${hash({schemaVersion:M6_VERSION,...context})}`;
    const palaces=PALACE_FUNCTION_ORDER.map(id=>{
        const p=evidence.palaces.find(p=>p.palaceId===id);if(!p)fail('M6_PALACE_ACCOUNTING');return palaceIndex(p,evidence,chart);
    });
    const ids=palaces.flatMap(p=>p.unitIds);
    if(new Set(ids).size!==ids.length||ids.length!==Object.keys(evidence.units).length)fail('M6_UNIT_ACCOUNTING');
    const citations=[...sorted(Object.keys(evidence.units)).map(id=>citation(id,evidence.units[id],'P2_UNIT',context)),
        ...sorted(Object.keys(evidence.natalRelations.units)).map(id=>citation(id,evidence.natalRelations.units[id],'NATAL_RELATION',context))];
    const facts=id=>evidence.facts.find(f=>f.factId===id)??null;
    const content={schemaVersion:M6_VERSION,contextId,context,evidence,palaces,citations,
        wholeChart:{palaceIds:[...PALACE_FUNCTION_ORDER],menh:palaces.find(p=>p.palaceId==='menh').palaceId,
            bodyPalace: facts('bodyPalace'),menhThanColocation:facts('menhThanColocation'),natalRelationUnitIds:sorted(evidence.natalRelations.unitIds),
            crossPalaceOperands:evidence.crossRefs,declaredRelationIds:sorted(Object.keys(evidence.relations)),disputeIds:sorted(Object.keys(evidence.disputes)),
            contestedUnitIds:sorted(ids.filter(id=>evidence.units[id].applicability.result==='CONTESTED')),
            availableDomains:unique(Object.values(evidence.units).flatMap(u=>u.statement.domains??[])),domainCoverage:'SOURCE_RULES_ONLY_NOT_RELEASED_MEANINGS',
            missingDomains:evidence.gaps,missingNatalMeanings:evidence.natalRelations.missingMeanings,unresolvedPrerequisites:[...requiredDependencies],
            synthesisAuthorization:'OWNER_DECISION_BLOCKED_D4',interpretation:null},
        compatibility:{canonicalP3:'EXISTING_SOURCE_SCOPED_EVIDENCE_ONLY',m5:'MISSING_TRUSTED_INPUT',crossWave:'MISSING_APPROVED_CONTRACT',missingDependencies:[...requiredDependencies]},
        method:'NONE',publication:'WITHHELD',interpretation:null};
    // Validate trusted output budgets before canonical serialization. No truncation or dropped clauses.
    checkBytes(content);const dto=snapshot({...content,resultDigest:hash(content)});
    if(!check(dto))fail(`M6_OUTPUT_SCHEMA:${check.errors[0].instancePath}:${check.errors[0].keyword}`);return freeze(dto);
}

/** Shape/digest alone is not trust. Validate against a minted exact reference and bound capabilities. */
export function validateM6Evidence(raw,evaluationHandle){
    try{
        if(arguments.length!==2)fail('M6_OVERRIDES_FORBIDDEN');
        if(!evaluations.has(evaluationHandle))fail('M6_UNPREPARED_EVALUATION');
        const value=snapshot(raw);return freeze({valid:check(value)&&isDeepStrictEqual(value,projectM6Evidence(evaluationHandle))});
    }catch{return freeze({valid:false});}
}
