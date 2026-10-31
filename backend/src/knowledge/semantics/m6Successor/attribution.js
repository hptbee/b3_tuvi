// Pure indexing, never a source registration or sentence-authorization API.
import {canonicalJson,sha256Hex} from '../../stars/starContent.js';
import {snapshot,freeze} from '../m6Evidence/bounds.js';
export const digest=value=>sha256Hex(canonicalJson(value));
export const compare=(a,b)=>a<b?-1:a>b?1:0;
export const sortedUnique=values=>[...new Set(values)].sort(compare);
export const SUCCESSOR_STATUSES=Object.freeze(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED','UNRESOLVED','NOT_EVALUABLE','DOES_NOT_APPLY','EXCLUDED']);

/** Exact typed identities only. Different source/meaning digests are retained, never voted or averaged. */
export function indexAttributionRows(raw){
    const rows=snapshot(raw),groups=new Map();let duplicates=0;
    if(!Array.isArray(rows)||rows.length>1024)throw Error('M6V2_RECORD_LIMIT');
    for(const row of rows){
        if(!row?.identity||!['P2_UNIT','FORMATION_DEFINITION','NATAL_RELATION'].includes(row.identity.domain)
            ||typeof row.identity.namespace!=='string'||typeof row.identity.canonicalId!=='string'
            ||!SUCCESSOR_STATUSES.includes(row.evaluationStatus))throw Error('M6V2_INVALID_ATTRIBUTION');
        const key=canonicalJson(row.identity),contentDigest=digest(row);
        const variants=groups.get(key)??new Map();
        if(variants.has(contentDigest))duplicates++;else variants.set(contentDigest,row);
        groups.set(key,variants);
    }
    const records=[],conflicts=[];
    for(const [key,variants] of [...groups].sort(([a],[b])=>compare(a,b))){
        const ids=[...variants.keys()].sort(compare);
        if(ids.length>1)conflicts.push({identity:JSON.parse(key),variantDigests:ids,status:'CONFLICTING_IDENTITY'});
        for(const id of ids)records.push({...variants.get(id),recordDigest:id,identityConflict:ids.length>1});
    }
    return freeze({records,conflicts,duplicatesSuppressed:duplicates});
}

/** No proposition/entailment, editorial or release verifier is registered in this version. */
export function prepareClaimReference(row,context){
    const claimId=`m6claim:${digest({identity:row.identity,recordDigest:row.recordDigest,chart:context.chart.revision,source:context.sourceRevision})}`;
    const evidenceId=`m6evidence:${digest({claimId,originalRef:row.originalRef})}`;
    return freeze({claimId,evidenceId,identity:row.identity,chartRevision:context.chart.revision,
        calculationRevision:context.chart.revision,profileDigest:context.chart.conventionDigest,
        sourceRevision:row.sourceRevision,sourceUnitDigest:row.sourceUnitDigest,
        palaceIds:row.palaceIds,matchedPalaceIds:row.matchedPalaceIds,sourcePassages:row.sourcePassages,
        evaluationStatus:row.evaluationStatus,
        conditions:{evidenceId,pointer:'/conditions',digest:row.conditionDigest},
        exclusions:{evidenceId,pointer:'/exclusions',digest:row.exclusionDigest},
        peerDependencies:row.peerDependencies,conventionDependencies:row.conventionDependencies,
        contradictions:row.contradictions,migration:row.migration,
        supportingEvidenceRefs:[evidenceId],limitingEvidenceRefs:[`${evidenceId}#/conditions`,`${evidenceId}#/exclusions`,`${evidenceId}#/evaluation`],
        completeness:row.completeness,identityConflict:row.identityConflict,
        axes:{SOURCE_BOUND:row.sourceBound?'SOURCE_BOUND':'NOT_ESTABLISHED',
            STRUCTURALLY_APPLICABLE:row.evaluationStatus==='APPLIES'?'STRUCTURALLY_APPLICABLE':'NOT_ESTABLISHED',
            SEMANTICALLY_SUPPORTED:'NOT_ESTABLISHED',EDITORIALLY_APPROVED:'NOT_ESTABLISHED',PUBLICATION_AUTHORIZED:'NOT_AUTHORIZED'},
        editorialReviewId:null,releaseAuthorityId:null,claimEligible:false,sentenceEligible:false,
        ineligibilityReasons:sortedUnique(['CLAIM_ENTAILMENT_CONTRACT_MISSING','EDITORIAL_REVIEW_NOT_BOUND','RELEASE_AUTHORITY_NOT_BOUND',
            'D4_AUTHORITY_NOT_VERIFIED','D5_AUTHORITY_NOT_VERIFIED','UNIFIED_M3_M5_CONTEXT_MISSING',
            ...(row.identity.domain==='FORMATION_DEFINITION'?['D2_AUTHORITY_NOT_VERIFIED']:[]),
            ...(row.identityConflict?['CONFLICTING_IDENTITY']:[]),...(row.migration.status!=='NONE'?['MIGRATION_UNRESOLVED']:[])]),
        method:'NONE',publication:'WITHHELD'});
}
