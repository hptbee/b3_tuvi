// Private, unwired M5 -> P3 evidence preparation. No consumer, route or interpretation authority.
import Ajv from 'ajv';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath } from 'node:url';
import { canonicalJson, sha256Hex } from '../../stars/starContent.js';
import { snapshotData } from '../plainSnapshot.js';
import { castLocalChart, LOCAL_PROFILE } from '../interpretationV3/natalCast.js';
import { prepareFormationChart } from '../formationsV3/chartFacts.js';
import { loadFormationSources } from '../formationsV3/sources.js';
import { evaluateFormationBatch } from '../formationsV3/evaluate.js';
import { FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1 } from '../formationsV3/definitions.js';
import { FORMATION_STATUSES } from '../formationsV3/status.js';
import schema from './contract.v1.schema.json' with {type:'json'};

export const M5_P3_VERSION='b3.private-m5-p3-evidence/1';
export const M5_P3_LIMITS=Object.freeze({nodes:65536,depth:24,keys:128,string:8192,bytes:2*1024*1024});
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const adapters=new WeakMap(),charts=new WeakMap(),evaluations=new WeakMap();
const check=new Ajv({strict:true,allErrors:true}).compile(schema);
const hash=x=>sha256Hex(canonicalJson(x));
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=code=>{throw Error(code);};
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join()===keys.slice().sort().join();
const sorted=x=>[...new Set(x)].sort();
// Account for JSON delimiters, escaped strings and UTF-8 incrementally. Never stringify
// an untrusted container to discover it exceeds the budget (repeated strings can be huge).
function withinBytes(value,limits){
    let bytes=0;
    const add=n=>{bytes+=n;if(bytes>(limits.bytes??M5_P3_LIMITS.bytes))fail('M5P3_INVALID_DATA');};
    const scalar=x=>{
        if(typeof x==='string'&&x.length>limits.string)fail('M5P3_INVALID_DATA');
        add(Buffer.byteLength(JSON.stringify(x),'utf8'));
    };
    const walk=x=>{
        if(x===null||typeof x!=='object'){scalar(x);return;}
        add(2);
        const array=Array.isArray(x),keys=Object.keys(x);
        for(let i=0;i<keys.length;i++){
            if(i)add(1);
            if(!array){scalar(keys[i]);add(1);}
            walk(x[keys[i]]);
        }
    };
    walk(value);return bytes;
}
function snapshot(raw,limits=M5_P3_LIMITS){
    const s=snapshotData(raw,limits);
    if(!s.ok)fail('M5P3_INVALID_DATA');
    withinBytes(s.value,limits);
    return s.value;
}
const interpretation=freeze({status:'UNAVAILABLE',authority:'OWNER_DECISION_BLOCKED',execution:'NONE',content:null});

/** Pure vocabulary mapping, not an evaluation or a trusted DTO constructor. */
export function mapM5StructuralStatus(status){
    if(!FORMATION_STATUSES.includes(status))fail('M5P3_UNKNOWN_STATUS');
    return freeze({applicability:status,interpretation,publication:'WITHHELD',method:'NONE'});
}

/** Fixed registered definitions/evidence only. No root, source/definition override or peer seam. */
export function loadM5P3Adapter(){
    if(arguments.length)fail('M5P3_OVERRIDES_FORBIDDEN');
    const sources=loadFormationSources(root);
    const definitions=[...FORMATION_DEFINITIONS_V1].sort((a,b)=>a.definitionId.localeCompare(b.definitionId));
    const conventions=[...FORMATION_CONVENTIONS_V1].sort((a,b)=>a.id.localeCompare(b.id));
    const relations=[...FORMATION_RELATIONS_V1].sort((a,b)=>a.relationId.localeCompare(b.relationId));
    const evidence=definitions.map(d=>({definitionId:d.definitionId,evidence:sources.get(d.definitionId)}));
    const sourceRevision=hash({definitions,conventions,relations,evidence});
    const handle=Object.freeze({kind:'m5-p3-source-capability/1'});
    adapters.set(handle,freeze({definitions,conventions,relations,sourceRevision,sources}));
    return handle;
}

/** Input must be the committed canonical chart inputs, digest and exact calculation profile.
 * Recast before acquiring M5 provenance. Caller-supplied boxes/ENGINE_CAST claims are never accepted. */
export function prepareM5P3Chart(raw){
    try{
        const data=snapshot(raw,{nodes:128,depth:6,keys:16,string:256,bytes:4096});
        if(!exact(data,['input','chartDigest','profile'])||!exact(data.input,['day','month','year','hour','gender'])||
            !Object.values(data.input).every(Number.isSafeInteger)||!isDeepStrictEqual(data.profile,LOCAL_PROFILE)||
            typeof data.chartDigest!=='string'||!/^[a-f0-9]{64}$/.test(data.chartDigest))fail('M5P3_INVALID_COMMITTED_CHART');
        const cast=castLocalChart(data.input),chart=cast.normalizedChart;
        // Same canonical digest convention as existing committed preview charts, without importing preview/P3/P4 consumers.
        const {calendar:_calendar,...chartCore}=chart;
        const revision=hash({...chartCore,input:{...chart.input,name:''}});
        if(revision!==data.chartDigest)fail('M5P3_STALE_CHART');
        const prepared=prepareFormationChart({chart,provenance:{kind:'ENGINE_CAST'}});
        if(!prepared.valid)fail('M5P3_INVALID_ENGINE_FACTS');
        const handle=Object.freeze({kind:'m5-p3-chart-capability/1'});
        charts.set(handle,freeze({m5:prepared.handle,identity:{chartId:`natal:${revision}`,revision,
            conventionDigest:hash(LOCAL_PROFILE),profile:LOCAL_PROFILE,calendar:cast.calendar}}));
        return Object.freeze({valid:true,handle,reasonCodes:Object.freeze([])});
    }catch(e){return Object.freeze({valid:false,handle:null,reasonCodes:Object.freeze([/^M5P3_|^INVALID_/.test(e.message)?e.message:'M5P3_INVALID_COMMITTED_CHART'])});}
}

/** Full registered peer batch, always including the unsourced peer. No external relation/status inputs. */
export function evaluateM5ForP3(adapterHandle,chartHandle){
    if(arguments.length!==2)fail('M5P3_OVERRIDES_FORBIDDEN');
    const adapter=adapters.get(adapterHandle),chart=charts.get(chartHandle);
    if(!adapter)fail('M5P3_UNPREPARED_SOURCE');if(!chart)fail('M5P3_UNPREPARED_CHART');
    const batch=evaluateFormationBatch(adapter.definitions.map(d=>d.definitionId),chart.m5,{sources:adapter.sources});
    if(!batch.valid)fail('M5P3_BATCH_FAILED');
    const handle=Object.freeze({kind:'m5-p3-evaluation-capability/1'});
    evaluations.set(handle,{adapter,chart,batch});
    return handle;
}

/** Lossless source/condition/exclusion/qualifier evidence, with a separate permanent interpretation hold. */
export function projectM5P3Evidence(evaluationHandle){
    if(arguments.length!==1)fail('M5P3_OVERRIDES_FORBIDDEN');
    const state=evaluations.get(evaluationHandle);if(!state)fail('M5P3_UNPREPARED_EVALUATION');
    const {adapter,chart,batch}=state;
    const peerContext={scope:'REGISTERED_M5_ONLY',chartRevision:chart.identity.revision,sourceRevision:adapter.sourceRevision,
        memberIds:adapter.definitions.map(d=>d.definitionId),relations:adapter.relations,
        starUnitIntegration:'NOT_INTEGRATED',crossWaveOverlap:'NOT_DECLARED'};
    const contextId=`m5p3:${hash({version:M5_P3_VERSION,chart:chart.identity,sourceRevision:adapter.sourceRevision,peerContext})}`;
    const results=new Map(batch.results.map(r=>[r.definitionId,r]));
    const records=adapter.definitions.map(definition=>{
        const result=results.get(definition.definitionId);
        if(!result)fail('M5P3_MISSING_RESULT');
        const statuses=sorted(result.readings.map(r=>r.condition.status));
        const conditionTruth=statuses.length===1&&['MATCH','NO_MATCH'].includes(statuses[0])?statuses[0]:'UNKNOWN';
        return {definitionId:definition.definitionId,formationId:definition.formationId,usage:definition.usage,
            definitionDigest:hash(definition),sourceIdentity:definition.source,sourceEvidence:result.evidence,
            structural:{...mapM5StructuralStatus(result.status),conditionTruth,intrinsicResult:result.intrinsicResult},
            specification:definition,m5Evidence:result,
            breakingConditions:{exclusions:result.readings.map(r=>({readingId:r.readingId,exclusion:r.exclusion})),
                qualifiers:result.readings.map(r=>({readingId:r.readingId,qualifiers:r.qualifiers})),interpretiveEffect:'NOT_AUTHORIZED'},
            peerReferences:[...result.peers].sort((a,b)=>a.relationId.localeCompare(b.relationId)||a.definitionId.localeCompare(b.definitionId)),
            unresolvedOperands:{missing:result.missingFacts,blocked:result.blockedOperands},conventionDependencies:result.conventions,
            interpretation,reasonCodes:{structural:sorted(result.reasonCodes),interpretation:['D2_NOT_ADOPTED','M5_P3_ADAPTER_UNWIRED','STAR_UNIT_PEERS_NOT_INTEGRATED']},
            publication:'WITHHELD'};
    });
    const content={schemaVersion:M5_P3_VERSION,contextId,chart:chart.identity,sourceRevision:adapter.sourceRevision,
        peerContext,records,interpretation,method:'NONE',publication:'WITHHELD'};
    withinBytes(content,M5_P3_LIMITS);
    const dto={...content,resultDigest:hash(content)};
    withinBytes(dto,M5_P3_LIMITS);
    if(!check(dto))fail('M5P3_OUTPUT_LIMIT_OR_SHAPE');
    return freeze(dto);
}

/** Schema is shape only. Trust requires bounded snapshot + full rederivation with current capabilities. */
export function validateM5P3Evidence(raw,adapterHandle,chartHandle){
    try{
        if(arguments.length!==3)fail('M5P3_OVERRIDES_FORBIDDEN');
        const value=snapshot(raw);
        return Object.freeze({valid:check(value)&&isDeepStrictEqual(value,projectM5P3Evidence(evaluateM5ForP3(adapterHandle,chartHandle)))});
    }catch{return Object.freeze({valid:false});}
}
