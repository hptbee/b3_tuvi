// Additive private successor. P4/P5/M6 transports, Rule E and source decisions stay unchanged.
import Ajv from 'ajv';
import {fileURLToPath} from 'node:url';
import {types,isDeepStrictEqual} from 'node:util';
import {PALACE_FUNCTION_ORDER} from '../../../engine/palaceCatalog.js';
import {hourBranchIndex} from '../../../engine/hourBranch.js';
import {castLocalChart,LOCAL_PROFILE} from '../interpretationV3/natalCast.js';
import {prepareV3Chart,inspectPreparedP2Unit} from '../interpretationV3/applicability.js';
import {p2RegistryMembers,p2IntegrationUnits} from '../interpretationV3/p2Integration.js';
import {registeredP2Units} from '../interpretationV3/p2Corpus.js';
import {loadP2Wave1} from '../interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../interpretationV3/p2Wave2.js';
import {evaluateP2CrossWave,CROSS_WAVE_SCHEMA} from '../interpretationV3/crossWave.js';
import {loadM6Evidence,prepareM6Chart,aggregateM6Evidence,projectM6Evidence} from '../m6Evidence/index.js';
import {loadM5P3Adapter,prepareM5P3Chart,evaluateM5ForP3,projectM5P3Evidence} from '../m5P3Adapter/index.js';
import {fingerprintM6Software} from '../m6Evidence/fingerprint.js';
import {snapshot,checkBytes,freeze,M6_INPUT_LIMITS,M6_LIMITS} from '../m6Evidence/bounds.js';
import {digest,compare,sortedUnique,indexAttributionRows,prepareClaimReference} from './attribution.js';
import schema from './contract.v2.schema.json' with {type:'json'};

export const M6_SUCCESSOR_VERSION='b3.private-m6-evidence/2';
export const M6_SUCCESSOR_LIMITS=Object.freeze({...M6_LIMITS,records:1024,sources:3});
const root=fileURLToPath(new URL('../../../../../',import.meta.url));
const sources=new WeakMap(),runtimes=new WeakMap(),charts=new WeakMap(),evaluations=new WeakMap();
const kinds=Object.freeze(['LEGACY_V1','M3_CROSS_WAVE_V1','M5_P3_V1']);
const fail=code=>{throw Error(code);};
const exact=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).sort().join()===keys.slice().sort().join();
const check=new Ajv({strict:true,allErrors:false}).compile(schema);
const authority=freeze({D2:'NOT_VERIFIED',D4:'NOT_VERIFIED',D5:'NOT_VERIFIED',semanticEntailment:'NO_REGISTERED_VERIFIER',
    editorialReview:'NOT_BOUND',releaseAuthority:'NOT_BOUND',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
function mintSource(kind,data){const handle=Object.freeze({kind:`m6v2-source:${kind}`});sources.set(handle,{kind,...data});return handle;}

export function loadM6LegacySource(){
    if(arguments.length)fail('M6V2_OVERRIDES_FORBIDDEN');
    return mintSource('LEGACY_V1',{runtime:loadM6Evidence()});
}
export function loadM6M5Source(){
    if(arguments.length)fail('M6V2_OVERRIDES_FORBIDDEN');
    return mintSource('M5_P3_V1',{runtime:loadM5P3Adapter()});
}
export function loadM6M3Source(){
    if(arguments.length)fail('M6V2_OVERRIDES_FORBIDDEN');
    const w1=loadP2Wave1(root),w2=loadP2Wave2(root,w1),registries=[w1.registry,w2.registry];
    // The prepared inspector intentionally omits Wave2 archives. Metadata comes only
    // from these pinned loaders, never from a caller record or a shape-only check.
    const pinned=new Map();
    for(const {packet} of [...w1.sources.contexts,...w2.sources.contexts])for(const raw of packet.units){
        if(pinned.has(raw.unitId))fail('M6V2_CONFLICTING_M3_METADATA');pinned.set(raw.unitId,raw);
    }
    const pool=new Map(),archives=[];
    for(const registry of registries){
        const members=p2RegistryMembers(registry);
        for(const handle of members.handles){
            const data=inspectPreparedP2Unit(handle);if(!data)fail('M6V2_INVALID_M3_SOURCE');
            const id=data.unit.unitId,known=pool.get(id);
            if(known&&known.handle!==handle)fail('M6V2_CONFLICTING_M3_IDENTITY');
            if(known)known.registryIds.push(members.registryId);
            else {
                // Retain validated provider metadata for both waves, excluding test-only witnesses.
                const raw=pinned.get(id)??data.archive??{};
                if(pinned.has(id)&&(raw.palace!==data.unit.anchors.palace.functionPalaceId||raw.starId!==data.unit.anchors.stars.find(s=>s.role==='host').starId))fail('M6V2_M3_METADATA_ANCHOR_MISMATCH');
                const archive=Object.fromEntries(Object.entries(raw).filter(([key])=>!['expected','witnesses','coverage'].includes(key)));
                const source=freeze({definition:data.unit,archive,relations:data.relations,disputes:data.disputes??[]});
                pool.set(id,{handle,data,source,registryIds:[members.registryId],sourceDigest:digest(source),
                    conditionDigest:digest(data.unit.condition),exclusionDigest:digest(data.unit.exclusion??null),passages:passages(data.unit.binding.sources)});
            }
        }
        for(const record of p2IntegrationUnits(registry))if(record.kind==='SOURCE_BLOCKED')archives.push(record);
    }
    const revision=digest({schema:CROSS_WAVE_SCHEMA,units:[...pool].sort(([a],[b])=>compare(a,b)).map(([id,r])=>({id,digest:r.sourceDigest,registryIds:r.registryIds})),archives});
    // Additive, read-only corpus identity facts (see inspectM6SuccessorCorpusBinding). Not part of the source revision.
    const corpusHandles=new Map(w1.corpus.entries.filter(e=>e.handle).map(e=>[e.id,e.handle]));
    const corpusBinding=freeze({corpusUnitsDigest:digest(registeredP2Units(w1.corpus)),
        corpusHandleUnitIds:[...pool].filter(([id,r])=>corpusHandles.get(id)===r.handle).map(([id])=>id).sort(compare)});
    return mintSource('M3_CROSS_WAVE_V1',{registries,pool,archives,revision,corpusBinding});
}

/** This status object is deliberately NOT a registered source capability. */
export function pendingM6UnifiedSource(){
    if(arguments.length)fail('M6V2_UNIFIED_CONTRACT_NOT_REGISTERED');
    return freeze({state:'MISSING_TRUSTED_INPUT',requiredContract:'VERSIONED_UNIFIED_M3_M5_SOURCE_AND_PEER_CAPABILITY',
        reasonCodes:['NO_REGISTERED_UNIFIED_SOURCE_VERIFIER'],method:'NONE',publication:'WITHHELD'});
}

/** Dense capability containers only. No default provider, callback, DTO, root or decision override. */
export function createM6Successor(input){
    if(arguments.length!==1||types.isProxy(input)||!Array.isArray(input)||Object.getPrototypeOf(input)!==Array.prototype)fail('M6V2_INVALID_SOURCE_LIST');
    const length=Object.getOwnPropertyDescriptor(input,'length').value;
    if(length>3||Reflect.ownKeys(input).length!==length+1)fail('M6V2_INVALID_SOURCE_LIST');
    const byKind=new Map(),seen=new Set();let duplicates=0;
    for(let i=0;i<length;i++){
        const d=Object.getOwnPropertyDescriptor(input,String(i));
        if(!d?.enumerable||!Object.hasOwn(d,'value'))fail('M6V2_INVALID_SOURCE_LIST');
        const source=sources.get(d.value);if(!source)fail('M6V2_UNREGISTERED_SOURCE');
        if(seen.has(d.value)){duplicates++;continue;}seen.add(d.value);
        if(byKind.has(source.kind))fail('M6V2_CONFLICTING_SOURCE_CAPABILITIES');byKind.set(source.kind,source);
    }
    const handle=Object.freeze({kind:'m6v2-runtime'});
    runtimes.set(handle,{providers:[...byKind.values()].sort((a,b)=>compare(a.kind,b.kind)),software:fingerprintM6Software(),duplicates});return handle;
}

export function prepareM6SuccessorChart(raw){
    try{
        if(arguments.length!==1)fail('M6V2_OVERRIDES_FORBIDDEN');
        const committed=snapshot(raw,M6_INPUT_LIMITS);
        if(!exact(committed,['input','chartDigest','profile'])||!exact(committed.input,['day','month','year','hour','gender'])
            ||!Object.values(committed.input).every(Number.isSafeInteger)||!isDeepStrictEqual(committed.profile,LOCAL_PROFILE)
            ||typeof committed.chartDigest!=='string'||!/^[a-f0-9]{64}$/.test(committed.chartDigest))fail('M6V2_INVALID_COMMITTED_CHART');
        const cast=castLocalChart(committed.input),chart=cast.normalizedChart,{calendar:_calendar,...chartCore}=chart,revision=digest({...chartCore,input:{...chart.input,name:''}});
        if(revision!==committed.chartDigest)fail('M6V2_STALE_CHART');
        const p2=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(committed.input.hour)});
        const legacy=prepareM6Chart(committed),m5=prepareM5P3Chart(committed);
        if(!p2.valid||!legacy.valid||!m5.valid)fail('M6V2_CHART_PREPARATION_FAILED');
        const handle=Object.freeze({kind:'m6v2-chart'});
        charts.set(handle,{chart,p2:p2.handle,legacy:legacy.handle,m5:m5.handle,
            identity:freeze({chartId:`natal:${revision}`,revision,conventionDigest:digest(LOCAL_PROFILE),profile:LOCAL_PROFILE,calendar:cast.calendar})});
        return freeze({valid:true,handle,reasonCodes:[]});
    }catch(error){return freeze({valid:false,handle:null,reasonCodes:[error.message.startsWith('M6V2_')?error.message:'M6V2_INVALID_COMMITTED_CHART']});}
}

// Locator metadata binds the complete source object retained by the capability resolver.
function passages(input){return input.map(raw=>{
    const fields=['sourceId','editionId','locator','path','file','spanFile','decisionFile','startLine','endLine','lfSha256','passageDigest','hash','hashMethod','role'];
    return {...Object.fromEntries(fields.filter(k=>raw[k]!==undefined).map(k=>[k,raw[k]])),metadataDigest:digest(raw)};
});}
function descriptor(kind,namespace,id,domain,palaceIds,revision,full,options={}){
    const sourceUnitDigest=options.sourceUnitDigest??digest(full.source);
    const originalRef=`${kind}:${namespace}:${id}:${digest({sourceUnitDigest,evaluation:full.evaluation})}`;
    return {originalRef,full,header:{identity:{domain,namespace,canonicalId:id},originalRef,sourceRevision:revision,sourceUnitDigest,
        palaceIds:sortedUnique(palaceIds),matchedPalaceIds:options.matchedPalaceIds??[],
        sourcePassages:options.sourcePassages??passages(options.passages??[]),
        conditionDigest:options.conditionDigest??digest(full.conditions),exclusionDigest:options.exclusionDigest??digest(full.exclusions),
        evaluationStatus:options.status??'NOT_EVALUABLE',peerDependencies:options.peers??[],conventionDependencies:options.conventions??[],
        contradictions:options.contradictions??[],sourceBound:options.sourceBound??false,
        completeness:options.completeness??['PROVIDER_SCOPED_EVIDENCE_ONLY'],migration:options.migration??{status:'NONE',target:null}}};
}

function legacyRecords(provider,chart){
    const dto=projectM6Evidence(aggregateM6Evidence(provider.runtime,chart.legacy)),rows=[];
    for(const c of dto.citations){
        const natal=c.kind==='NATAL_RELATION',unit=natal?dto.evidence.natalRelations.units[c.unitId]:dto.evidence.units[c.unitId],spec=natal?unit.unit:unit;
        rows.push(descriptor(provider.kind,natal?'LEGACY_NATAL_V1':'LEGACY_P2_V1',c.unitId,natal?'NATAL_RELATION':'P2_UNIT',
            natal?[]:[unit.palaceId],dto.context.sourceRevision,
            {source:spec,conditions:spec.condition??null,exclusions:spec.exclusion??null,evaluation:unit.applicability},
            {sourceUnitDigest:c.sourceUnitDigest,passages:c.sourcePassages,status:unit.applicability.result,sourceBound:c.sourceCompleteness!=='MISSING_CLAUSE',
                peers:unit.applicability.peers??[],conventions:c.conventionDependencies,contradictions:c.conflictRefs??[],completeness:[c.sourceCompleteness,'LEGACY_PROVIDER_ONLY']}));
    }
    for(const [id,f] of Object.entries(dto.evidence.formations)){
        const palaceIds=dto.palaces.filter(p=>p.formationRefs.includes(id)).map(p=>p.palaceId);
        rows.push(descriptor(provider.kind,'LEGACY_FORMATION_V1',id,'FORMATION_DEFINITION',palaceIds,dto.context.sourceRevision,
            {source:f,conditions:f.condition??null,exclusions:f.exclusion??null,evaluation:f.applicability},
            {sourceUnitDigest:digest({id,formationId:f.formationId,sources:f.sources,condition:f.condition,exclusion:f.exclusion,definition:f.definition,disputes:f.disputes}),
                passages:f.sources,status:f.applicability.result,sourceBound:f.sources.length>0,contradictions:f.disputes??[],
                completeness:['LEGACY_SOURCE_SCOPED_FORMATION','FULL_M5_BINDING_NOT_IMPORTED']}));
    }
    return {rows,revision:dto.context.sourceRevision,unitsDigest:dto.context.sourceManifest.unitsDigest,context:{schemaVersion:dto.schemaVersion,scope:'PINNED_P4_P5_LIBRARY',
        crossPalaceOperands:dto.wholeChart.crossPalaceOperands,declaredRelationIds:dto.wholeChart.declaredRelationIds,
        disputeIds:dto.wholeChart.disputeIds,interactionReferences:Object.entries(dto.evidence.interactions).map(([id,r])=>({projectionId:id,sourceUnitId:r.sourceUnitId})),
        missingPrerequisites:dto.wholeChart.unresolvedPrerequisites}};
}

function m3Records(provider,chart){
    const dto=evaluateP2CrossWave(provider.registries,chart.p2);if(!dto.valid)fail('M6V2_M3_CONTEXT_REJECTED');
    const rows=[];
    for(const [id,entry] of [...provider.pool].sort(([a],[b])=>compare(a,b))){
        const data=entry.data,result=dto.units[id];if(!result)fail('M6V2_M3_RESULT_MISSING');
        rows.push(descriptor(provider.kind,'M3_P2_V1',id,'P2_UNIT',[data.unit.anchors.palace.functionPalaceId],provider.revision,
            {source:entry.source,conditions:data.unit.condition,exclusions:data.unit.exclusion??null,evaluation:result},
            {sourceUnitDigest:entry.sourceDigest,sourcePassages:entry.passages,conditionDigest:entry.conditionDigest,exclusionDigest:entry.exclusionDigest,
                status:result.result,sourceBound:data.unit.binding.sources.length>0,peers:result.peers,
                conventions:entry.source.archive.conventions??[],contradictions:data.relations.filter(r=>r.type==='contradicts'),
                completeness:['COMPACT_CROSS_WAVE_RESULT','FULL_EVALUATION_TRACE_NOT_EXPORTED','M3_PEER_SCOPE_ONLY']}));
    }
    for(const record of provider.archives){
        const source=record.archive,migration=source.existingEncoding??null;
        rows.push(descriptor(provider.kind,'M3_ARCHIVE_V1',record.unitId,'P2_UNIT',[record.palaceId],provider.revision,
            {source,conditions:source.condition??null,exclusions:source.exclusion??null,evaluation:{result:'NOT_EVALUABLE',blockers:record.executionBlockers}},
            {passages:source.locator?[source.locator]:[],sourceBound:!!source.locator,
                migration:{status:migration?'MIGRATION_UNRESOLVED':'ARCHIVE_ONLY',target:migration?.candidateId??null},completeness:['ARCHIVE_ONLY_NOT_AN_ACTIVE_DUPLICATE']}));
    }
    return {rows,revision:provider.revision,context:{schemaVersion:dto.schemaVersion,registryIds:dto.registryIds,batches:dto.batches,plan:dto.plan,
        unifiedM5PeerScope:'MISSING_TRUSTED_INPUT'}};
}

function m5Records(provider,chart){
    const dto=projectM5P3Evidence(evaluateM5ForP3(provider.runtime,chart.m5));
    const rows=dto.records.map(r=>descriptor(provider.kind,'M5_DEFINITION_V1',r.definitionId,'FORMATION_DEFINITION',
        r.specification.anchors.filter(id=>PALACE_FUNCTION_ORDER.includes(id)),dto.sourceRevision,
        {source:r,conditions:r.specification.readings.map(x=>x.condition),exclusions:r.specification.readings.map(x=>x.exclusion??null),evaluation:r.m5Evidence},
        {sourceUnitDigest:r.definitionDigest,passages:r.sourceIdentity?[r.sourceIdentity]:[],status:r.structural.applicability,
            matchedPalaceIds:r.m5Evidence.matchedAnchors.filter(id=>PALACE_FUNCTION_ORDER.includes(id)),
            sourceBound:r.sourceEvidence.state==='COMPLETE',peers:r.peerReferences,conventions:r.conventionDependencies,
            contradictions:r.peerReferences,completeness:['M5_ONLY_PEER_CONTEXT','D2_AUTHORITY_NOT_VERIFIED','STAR_UNIT_PEERS_NOT_INTEGRATED']}));
    return {rows,revision:dto.sourceRevision,context:{schemaVersion:dto.schemaVersion,peerContext:dto.peerContext,authority:dto.interpretation}};
}

export function aggregateM6Successor(runtimeHandle,chartHandle){
    if(arguments.length!==2)fail('M6V2_OVERRIDES_FORBIDDEN');
    const runtime=runtimes.get(runtimeHandle),chart=charts.get(chartHandle);if(!runtime||!chart)fail('M6V2_UNPREPARED_CONTEXT');
    const values=runtime.providers.map(p=>({kind:p.kind,...(p.kind==='LEGACY_V1'?legacyRecords(p,chart):p.kind==='M3_CROSS_WAVE_V1'?m3Records(p,chart):m5Records(p,chart))}));
    const raw=values.flatMap(v=>v.rows);
    // String equality across differently versioned source identities is NOT an approved migration mapping.
    const aliases=new Map();
    for(const row of raw){const key=`${row.header.identity.domain}:${row.header.identity.canonicalId}`;const group=aliases.get(key)??[];group.push(row);aliases.set(key,group);}
    for(const group of aliases.values())if(new Set(group.map(r=>r.header.identity.namespace)).size>1)
        for(const row of group)row.header.migration={status:'MIGRATION_UNRESOLVED',target:row.header.identity.canonicalId};
    const indexed=indexAttributionRows(raw.map(r=>r.header)),originals=new Map(raw.map(r=>[r.originalRef,r.full]));
    const sourceRevision=digest({version:M6_SUCCESSOR_VERSION,software:runtime.software,sources:values.map(v=>({kind:v.kind,revision:v.revision}))});
    const context=freeze({chart:chart.identity,sourceRevision,software:runtime.software,authority,
        sources:values.map(v=>({kind:v.kind,sourceRevision:v.revision,context:v.context})),unifiedSource:pendingM6UnifiedSource()});
    const claims=indexed.records.map(r=>prepareClaimReference(r,context)),handle=Object.freeze({kind:'m6v2-evaluation'});
    const corpusBinding=freeze({legacyUnitsDigest:values.find(v=>v.kind==='LEGACY_V1')?.unitsDigest??null,
        m3:runtime.providers.find(p=>p.kind==='M3_CROSS_WAVE_V1')?.corpusBinding??null});
    evaluations.set(handle,{runtime,chart,context,indexed,claims:freeze(claims),originals,corpusBinding,
        claimRows:new Map(claims.map((c,i)=>[c.evidenceId,indexed.records[i]]))});return handle;
}

export function projectM6Successor(evaluationHandle){
    if(arguments.length!==1)fail('M6V2_OVERRIDES_FORBIDDEN');
    const state=evaluations.get(evaluationHandle);if(!state)fail('M6V2_UNPREPARED_EVALUATION');
    const {chart,context,claims,indexed,runtime}=state;
    const missing=sortedUnique([...kinds.filter(k=>!runtime.providers.some(p=>p.kind===k)).map(k=>`${k}:MISSING_TRUSTED_INPUT`),
        'UNIFIED_M3_M5_CONTEXT_MISSING','D2_AUTHORITY_NOT_VERIFIED','D4_AUTHORITY_NOT_VERIFIED','D5_AUTHORITY_NOT_VERIFIED','CLAIM_ENTAILMENT_CONTRACT_MISSING']);
    const palaces=PALACE_FUNCTION_ORDER.map(id=>{
        const p=chart.chart.palaces.find(p=>p.functionId===id);if(!p)fail('M6V2_PALACE_ACCOUNTING');
        const ids=claims.filter(c=>c.palaceIds.includes(id)).map(c=>c.claimId),isVcd=!p.stars.some(s=>s.category==='chinh_tinh');
        const opposite=chart.chart.palaces.find(other=>other.branchId===(p.branchId+5)%12+1);
        return {palaceId:id,branchId:p.branchId,claimIds:ids,evidenceAvailability:ids.length?'PROVIDER_SCOPED':'NO_SOURCE',
            vcd:{isVcd,oppositePalaceId:opposite?.functionId??null,geometryClass:'CALCULATED_PROJECT_GEOMETRY',borrowing:isVcd?'UNRESOLVED_D5':'NOT_APPLICABLE',borrowedUnitIds:[]},
            missingDependencies:missing,interpretation:null,method:'NONE',publication:'WITHHELD'};
    });
    const content={schemaVersion:M6_SUCCESSOR_VERSION,contextId:`m6v2:${digest(context)}`,context,claims,palaces,
        wholeChart:{palaceIds:[...PALACE_FUNCTION_ORDER],menhPalaceId:'menh',bodyPalaceId:chart.chart.palaces.find(p=>p.isThan)?.functionId??null,
            unassignedClaimIds:claims.filter(c=>!c.palaceIds.length).map(c=>c.claimId),identityConflicts:indexed.conflicts,
            migrationReferences:claims.filter(c=>c.migration.status!=='NONE').map(c=>({claimId:c.claimId,...c.migration})),
            contestedClaimIds:claims.filter(c=>c.evaluationStatus==='CONTESTED').map(c=>c.claimId),missingDependencies:missing,interpretation:null},
        statistics:{evidenceRecords:claims.length,duplicateRecordsSuppressed:indexed.duplicatesSuppressed,duplicateSourceHandlesSuppressed:runtime.duplicates,
            eligibleClaims:0,registeredSourceKinds:runtime.providers.map(p=>p.kind)},
        interpretation:null,method:'NONE',publication:'WITHHELD'};
    checkBytes(content);const dto=snapshot({...content,resultDigest:digest(content)});
    if(!check(dto))fail(`M6V2_OUTPUT_SCHEMA:${check.errors[0].instancePath}:${check.errors[0].keyword}`);return freeze(dto);
}

/**
 * Additive read-only inspector for the private unified evidence successor (b3.private-unified-evidence/2).
 * Returns corpus identity facts only: the legacy M6 pinned-corpus units digest and, for M3, the Wave1 corpus units digest
 * plus the M3 unit ids whose registry member IS the pinned corpus entry's own prepared handle. It verifies nothing,
 * registers nothing and never changes a projection; a mapping decision belongs to the consumer.
 */
export function inspectM6SuccessorCorpusBinding(evaluationHandle){
    if(arguments.length!==1)fail('M6V2_OVERRIDES_FORBIDDEN');
    const state=evaluations.get(evaluationHandle);if(!state)fail('M6V2_UNPREPARED_EVALUATION');
    return state.corpusBinding;
}

/** Complete provider evidence is resolved by opaque provenance, not caller citation JSON. */
export function resolveM6SuccessorEvidence(evaluationHandle,evidenceId){
    if(arguments.length!==2)fail('M6V2_OVERRIDES_FORBIDDEN');
    const state=evaluations.get(evaluationHandle);if(!state||typeof evidenceId!=='string'||evidenceId.length>128)fail('M6V2_INVALID_EVIDENCE_REFERENCE');
    const row=state.claimRows.get(evidenceId);if(!row)fail('M6V2_UNKNOWN_EVIDENCE_REFERENCE');
    return freeze({evidenceId,chartRevision:state.chart.identity.revision,sourceRevision:row.sourceRevision,identity:row.identity,...state.originals.get(row.originalRef)});
}

/** Current capabilities are mandatory; a stale reference cannot choose its own source/chart context. */
export function validateM6Successor(raw,evaluationHandle,currentRuntime,currentChart){
    try{
        if(arguments.length!==4)fail('M6V2_OVERRIDES_FORBIDDEN');
        const state=evaluations.get(evaluationHandle);
        if(!state||state.runtime!==runtimes.get(currentRuntime)||state.chart!==charts.get(currentChart))return freeze({valid:false});
        const value=snapshot(raw);return freeze({valid:check(value)&&isDeepStrictEqual(value,projectM6Successor(evaluationHandle))});
    }catch{return freeze({valid:false});}
}
