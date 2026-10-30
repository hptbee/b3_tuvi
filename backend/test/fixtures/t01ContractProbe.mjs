// TEST ONLY. A verification fixture for an unadopted contract, not a runtime binding/evaluator.
import { isDeepStrictEqual } from 'node:util';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { prepareTemporalNatal, buildTemporalContext, temporalNatalFacts } from '../../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { prepareTemporalCanonicalProposal, buildTemporalCanonicalBinding } from '../../src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { classifyViewDate } from '../../src/time/calendarEvidence.js';
import { alternativeNatalMenh } from '../../src/time/alternativeNatalMenh.js';

export const EVIDENCE_KIND = Object.freeze({ current:'CURRENT_RUNTIME_OBSERVATION', proposed:'PROPOSED_CONTRACT_EXPECTATION', owner:'OWNER_APPROVED_EXPECTATION' });
export const DELTA_SHA256 = 'f43cc94fb1adcecf6e9e7db5daec87f701a7f61c06f47eb12df2709028a01342';
const freeze = x => { if(x && typeof x==='object' && !Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x; };
function snapshot(raw) {
    const s=snapshotData(raw,{nodes:4096,depth:20,keys:128,string:1024});
    if(!s.ok || Buffer.byteLength(JSON.stringify(s.value),'utf8')>65536)throw Error('INVALID_TEST_PROBE_DATA');
    return s.value;
}
export const identityDigest = raw => sha256Hex(canonicalJson(snapshot(raw)));

/** Proposed E-5 registry only. Omitted values remain missing, not unregistered.
 * lap_xuan is named but unsupported, rather than an unregistered value. */
export function proposedConventionProblems(raw) {
    const input=snapshot(raw), registry={ageConvention:['caller_supplied_nominal_age','lunar_year_difference_plus_one'],yearBoundary:['lunar_new_year','lap_xuan'],leapMonth:['not_applied']};
    if(!input || Array.isArray(input) || typeof input!=='object')throw Error('INVALID_TEST_CONVENTIONS');
    return Object.keys(input).filter(k=>!Object.hasOwn(registry,k)||!registry[k].includes(input[k])).sort();
}

/** Recast the committed chart and recheck current source pins for each probe.
 * The proposed role/digest fields and alternatives NEVER enter the active /1 binding. */
export function buildT01Probe(committed,request) {
    const input=snapshot({committed,request});
    const natal=prepareTemporalNatal(input.committed);
    if(!natal.valid)throw Error(natal.reasonCodes[0]);
    const context=buildTemporalContext(natal.handle,input.request);
    const current=buildTemporalCanonicalBinding(natal.handle,input.request);
    const proposal=prepareTemporalCanonicalProposal('P7-T01');
    const facts=temporalNatalFacts(natal.handle,context,input.request);
    const birth=input.committed.input, viewDate=input.request.view.date;
    const natalCalendar=convertB3(birth), viewCalendar=viewDate?convertB3(viewDate):null;
    const viewEvidence=viewDate&&viewCalendar.ok?classifyViewDate(viewDate):null;
    const alternatives=[];
    for(const [code,leapMonth,dayRollover] of [
        ['NATAL_LEAP_MONTH_CONVENTION','OPPOSITE_DAY15_SPLIT','MIDNIGHT'],
        ['NATAL_YEAR_TY_ROLLOVER_CONVENTION','DAY15_SPLIT','TY_23'],
    ])if(context.reasonCodes.includes(code)){
        const a=alternativeNatalMenh({date:{year:birth.year,month:birth.month,day:birth.day},hour:birth.hour,leapMonth,dayRollover});
        alternatives.push({code,available:a.ok,branch:a.ok?a.branch:null});
    }
    const identity={
        contractDeltaSha256:DELTA_SHA256, evaluatorRevision:'TEST_ONLY_NO_RUNTIME_EVALUATOR/v1',
        canonicalProposalDigest:proposal.contentDigest, preparedDefinitionDigest:proposal.sourceDefinition.contentDigest,
        evidenceRevision:proposal.sourceDefinition.evidenceRevision,
        sourceFamilyId:'QUANSHU_MING_QING',researchProfileId:'P7-C-TAISUI',
        calculationProfileId:context.calculationProfileId,domainPeriod:'LUU_THAI_TUE',technicalPeriodKind:'luu_thai_tue',
        sourceSpans:proposal.sourceBinding.sourceRecords.map(r=>({id:r.id,path:r.path,startLine:r.startLine,endLine:r.endLine,lfSha256:r.lfSha256,fileSha256:r.fileSha256})),
        natal:context.natal,contextId:context.contextId,period:context.periodIdentity,
        profileEvidenceDigest:context.profileEvidenceDigest,
        calendarProvenance:{natal:natalCalendar.calendar,view:viewCalendar?.ok?viewCalendar.calendar:null,viewLunarYearEvidence:viewEvidence,boundaries:context.boundaries},
        operandAlternatives:alternatives,
    };
    const bindingDigest=identityDigest(identity), available=current.availability==='AVAILABLE';
    const operand=(kind,layer,profileId,value)=>({kind,layer,calculationProfileId:profileId,bindingDigest,value:available?value:null,indexConvention:'TY_ZERO'});
    return freeze({fixtureVersion:'b3.test-only.t01-contract-probe/1',evidenceKind:EVIDENCE_KIND.proposed,
        contractStatus:'PROPOSED_NOT_ADOPTED',identity,bindingDigest,
        operands:[operand('PERIOD_POINTER_BRANCH','LUU_THAI_TUE_POINTER',context.calculationProfileId,context.physicalBranch?.index),
            operand('NATAL_MENH_BRANCH','NATAL','b3-normalized-natal-v1',facts.menhBranch)],
        currentObservation:{evidenceKind:EVIDENCE_KIND.current,schemaVersion:current.schemaVersion,availability:current.availability,reasonCodes:current.reasonCodes},
        proposedUnregisteredConventionKeys:proposedConventionProblems(input.request.conventions),
        executionAuthorization:'NONE',interpretation:null,method:'NONE',publication:'WITHHELD'});
}
export function validateT01Probe(candidate,committed,request) {
    try {return freeze({valid:isDeepStrictEqual(snapshot(candidate),buildT01Probe(committed,request))});}
    catch {return freeze({valid:false});}
}

/** Source clause's ordered TY_ZERO equality: no production predicate is called.
 * Missing/invalid operands have no truth value; the status contract then withholds evaluation. */
export function testOnlySameBranch(pointer,menh) {
    if(!Number.isInteger(pointer)||pointer<0||pointer>11||!Number.isInteger(menh)||menh<0||menh>11)return 'UNKNOWN';
    return pointer===menh?'MATCH':'NO_MATCH';
}

/** Synthetic reference table for CONTRACT_READINESS §6, never a runtime evaluator.
 * Caller supplies explicit hypothetical conditions; no owner option is selected here. */
export function proposedStatus(raw) {
    const data=snapshot(raw), bools=['bindingTrusted','requestAccepted','operandsAvailable','semanticUnresolved','livePeer','decisive'];
    if(!data || Array.isArray(data) || typeof data!=='object' || Object.keys(data).sort().join()!==[...bools,'truth'].sort().join() ||
        bools.some(k=>typeof data[k]!=='boolean') || !['MATCH','NO_MATCH','UNKNOWN'].includes(data.truth))throw Error('INVALID_TEST_HYPOTHESIS');
    const {bindingTrusted,requestAccepted,operandsAvailable,truth,semanticUnresolved,livePeer,decisive}=data;
    const status=!bindingTrusted?'REJECTED_BINDING':!requestAccepted?'REJECTED_REQUEST':!operandsAvailable||truth==='UNKNOWN'?'NOT_EVALUABLE'
        :truth==='NO_MATCH'?'DOES_NOT_APPLY':semanticUnresolved?'UNRESOLVED':livePeer?'CONTESTED':decisive?'APPLIES_UNDER_CONVENTION':'APPLIES';
    return freeze({evidenceKind:EVIDENCE_KIND.proposed,status,executionAuthorization:'NONE',interpretation:null,method:'NONE',publication:'WITHHELD'});
}
