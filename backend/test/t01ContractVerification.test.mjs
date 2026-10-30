import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import { prepareTemporalCanonicalProposal, buildTemporalCanonicalBinding, validateTemporalCanonicalBinding } from '../src/knowledge/semantics/interpretationV3/temporalCanonicalProposal.js';
import { b3TetDate } from '../src/calendar/b3TetDate.js';
import { buildT01Probe, validateT01Probe, identityDigest, testOnlySameBranch, proposedStatus, proposedConventionProblems, DELTA_SHA256, EVIDENCE_KIND } from './fixtures/t01ContractProbe.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const scenarios=JSON.parse(readFileSync(join(root,'docs/knowledge/research/v3-m7-t01-contract-readiness/scenarios.json'))).scenarios;
const scenario=id=>scenarios.find(s=>s.id===id);
const committed=input=>({input:structuredClone(input),chartDigest:chartDigest(castLocalChart(input).normalizedChart),profile:LOCAL_PROFILE});
const primary=scenario('S-P01'), chart=committed(primary.natal), request=primary.request;
const probe=buildT01Probe(chart,request);
const current=(c=chart,r=request)=>buildTemporalCanonicalBinding(prepareTemporalNatal(c).handle,r);
const clone=structuredClone;

test('source-pinned /1 remains unchanged; owner-approved assertions cover scope and denial only',()=>{
    const p=prepareTemporalCanonicalProposal('P7-T01');
    assert.equal(p.contentDigest,'ac68227f898c03a6e73c7c36e349452959f443a326b58f5685dce7bc808c20e9');
    assert.equal(p.sourceDefinition.contentDigest,'fb9bf287737c3600265adf992b491cf8027b5cf6d56e22a95beae25788ec0d6e');
    assert.equal(p.sourceDefinition.evidenceRevision,'d356d38604560685f50feb09dd8745b2d4eb314ad832005813aee85170a806c1');
    const delta=readFileSync(join(root,'docs/knowledge/research/v3-m7-t01-contract-readiness/CONTRACT_READINESS.md'),'utf8').replace(/\r\n/g,'\n');
    assert.equal(createHash('sha256').update(delta).digest('hex'),DELTA_SHA256);
    const approved={evidenceKind:EVIDENCE_KIND.owner,scope:'T01_ONLY_CONTRACT_PENDING',executionAuthorization:'NONE',interpretation:null,method:'NONE',publication:'WITHHELD'};
    for(const k of ['executionAuthorization','interpretation','method','publication'])assert.equal(p[k],approved[k]);
    assert.equal(current().schemaVersion,'b3.temporal-canonical-binding/1');
    assert.equal(probe.currentObservation.evidenceKind,EVIDENCE_KIND.current);
    assert.equal(probe.evidenceKind,EVIDENCE_KIND.proposed);
    assert.equal(probe.contractStatus,'PROPOSED_NOT_ADOPTED');
});

test('real chart probes bind exact source roles, period, calendar and independently specified branch facts',()=>{
    for(const id of ['S-P01','S-P03','S-P04','S-P05','S-N01','S-N04','S-N06','S-N09']){
        const s=scenario(id),c=committed(s.natal),p=buildT01Probe(c,s.request);
        assert.equal(validateT01Probe(p,c,s.request).valid,true,id);
        assert.equal(p.identity.natal.revision,c.chartDigest);
        assert.equal(p.identity.period.viewingLunarYear,s.independent.viewLunarYear,id);
        assert.deepEqual(p.operands.map(o=>o.value),[s.independent.pointerBranch,s.independent.menhBranch],id);
        assert.equal(testOnlySameBranch(...p.operands.map(o=>o.value)),s.expected.predicate,id);
        assert.equal(p.identity.calendarProvenance.natal.certainty,'COMPUTED');
        assert.equal(p.identity.sourceFamilyId,'QUANSHU_MING_QING');assert.equal(p.identity.researchProfileId,'P7-C-TAISUI');
        assert.equal(p.operands[1].calculationProfileId,'b3-normalized-natal-v1');
        assert.equal(p.operands[0].calculationProfileId,'quanshu-ming-qing-year-branch-palace-v1');
        assert.ok(p.operands.every(o=>o.bindingDigest===p.bindingDigest&&o.indexConvention==='TY_ZERO'));
        assert.deepEqual(p.identity.sourceSpans.map(s=>s.id),['Q-TAISUI','W1-TAISUI','Q-HEADINGS','Q-ANNUAL']);
        assert.ok(Object.isFrozen(p.identity.sourceSpans[0]));
    }
});

test('every proposed identity axis rejects coherent rehashed forgeries, not only broken digest strings',()=>{
    for(const edit of [
        x=>x.identity.natal.chartId='natal:foreign',x=>x.identity.natal.revision='0'.repeat(64),
        x=>x.identity.natal.conventionDigest='0'.repeat(64),x=>x.identity.contextId='temporal:foreign',
        x=>x.identity.period.id='period:foreign',x=>x.identity.period.viewingLunarYear=2044,
        x=>x.identity.period.yearBranch='Sửu',x=>x.identity.sourceFamilyId='QUANSHU_OTHER',
        x=>x.identity.researchProfileId='P7-C-IZTRO',x=>x.identity.calculationProfileId='foreign',
        x=>x.identity.technicalPeriodKind='dai_han',x=>x.identity.domainPeriod='OTHER',
        x=>x.identity.canonicalProposalDigest='0'.repeat(64),x=>x.identity.preparedDefinitionDigest='0'.repeat(64),
        x=>x.identity.evidenceRevision='0'.repeat(64),x=>x.identity.sourceSpans[1].startLine=145,
        x=>x.identity.sourceSpans[1].lfSha256='0'.repeat(64),x=>x.identity.sourceSpans[1].fileSha256='0'.repeat(64),
        x=>x.identity.profileEvidenceDigest='0'.repeat(64),x=>x.identity.calendarProvenance.natal.certainty='BOUNDARY_UNCERTAIN',
        x=>x.identity.calendarProvenance.view.overridesSha256='foreign',x=>x.identity.contractDeltaSha256='0'.repeat(64),
        x=>x.identity.evaluatorRevision='foreign',x=>x.operands[0].value=12,x=>x.operands[1].value=0.5,
        x=>x.operands[0].layer='NATAL',x=>x.operands[1].calculationProfileId=x.identity.calculationProfileId,
        x=>x.operands[0].indexConvention='DAN_ZERO',x=>x.publication='RELEASED',x=>x.executionAuthorization='APPROVED',
    ]){
        const x=clone(probe);edit(x);x.bindingDigest=identityDigest(x.identity);x.operands.forEach(o=>o.bindingDigest=x.bindingDigest);
        assert.equal(validateT01Probe(x,chart,request).valid,false);
    }
});

test('same-branch twelve-year replay, wrong chart, stale revisions and cross-request contamination fail closed',()=>{
    const later=clone(request);later.view.date.year=2044;
    const other=buildT01Probe(chart,later);
    assert.deepEqual(other.operands.map(o=>o.value),[0,0]);
    assert.notEqual(probe.bindingDigest,other.bindingDigest);
    assert.equal(validateT01Probe(probe,chart,later).valid,false);
    assert.equal(validateT01Probe(other,chart,request).valid,false);
    const foreign=committed(scenario('S-P03').natal);
    assert.equal(validateT01Probe(probe,foreign,request).valid,false);
    assert.equal(validateT01Probe(probe,{...chart,chartDigest:'0'.repeat(64)},request).valid,false);
    assert.deepEqual(buildT01Probe(chart,request),probe);
    const reversed=Object.fromEntries(Object.entries(request).reverse());
    assert.equal(buildT01Probe(chart,reversed).bindingDigest,probe.bindingDigest);
    // Independent SHA-256 known vector, not the implementation's calculated expected digest.
    assert.equal(identityDigest({b:2,a:1}),'43258cff783fe7036d8a43033f830adfc60ec037382473548ac742b888292777');
});

test('bounded probe validation rejects descriptors, proxies, pollution, cycles, extra properties and oversized input',()=>{
    let invoked=0;const getter=Object.defineProperty({},'identity',{enumerable:true,get(){invoked++;return probe.identity;}});
    const cyclic={};cyclic.self=cyclic;
    let deep={};for(let i=0;i<30;i++)deep={deep};
    const invalid=[null,[],getter,new Proxy(probe,{get(){invoked++;throw Error('trap');}}),cyclic,deep,
        JSON.parse('{"__proto__":{"polluted":true}}'),JSON.parse('{"constructor":{"prototype":{"polluted":true}}}'),
        {...probe,unexpected:true},{...probe,unexpected:'x'.repeat(1025)},
        {filler:Array(128).fill('x'.repeat(1024))},Object.assign(Object.create({inherited:true}),{...probe})];
    for(const x of invalid)assert.equal(validateT01Probe(x,chart,request).valid,false);
    assert.equal(invoked,0);assert.equal({}.polluted,undefined);
    assert.equal(validateT01Probe(probe,getter,request).valid,false);assert.equal(invoked,0);
});

test('current /1 request validation and proposed E-5 registry stay visibly different',()=>{
    const h=prepareTemporalNatal(chart).handle;
    for(const edit of [x=>x.sourceProfileId='QUANSHU_MING_QING',x=>x.calculationProfileId='foreign',
        x=>x.periodKind='LUU_THAI_TUE',x=>x.view.date.year=2200,x=>x.extra=true,
        x=>x.view.unexpected=0,x=>x.view.date.unexpected=0]){
        const r=clone(request);edit(r);assert.throws(()=>buildT01Probe(chart,r));
        assert.equal(validateTemporalCanonicalBinding(current(),h,r).valid,false);
    }
    const r=clone(request);r.conventions.ageConvention='unregistered';r.conventions.leapMonth='unregistered';
    assert.equal(current(chart,r).availability,'AVAILABLE'); // CURRENT_RUNTIME_OBSERVATION, not approval.
    const projected=buildT01Probe(chart,r);
    assert.deepEqual(projected.proposedUnregisteredConventionKeys,['ageConvention','leapMonth']);
    assert.equal(validateT01Probe(projected,chart,r).valid,true); // Faithful observation, not request admissibility.
    assert.deepEqual(proposedConventionProblems({yearBoundary:'lap_xuan'}),[]); // Named, still unsupported in /1.
    assert.equal(current(chart,{...request,conventions:{...request.conventions,yearBoundary:'lap_xuan'}}).availability,'NOT_EVALUABLE');
    assert.equal(validateT01Probe(projected,chart,request).valid,false);
});

test('missing or uncertain operands are unavailable, including branch-only requests and uncertain natal/view dates',()=>{
    for(const id of ['S-U01','S-U02','S-U03','S-U04','S-U05','S-U06','S-U07','S-U08','S-U09','S-U10']){
        const s=scenario(id),p=buildT01Probe(committed(s.natal),s.request);
        assert.equal(p.currentObservation.availability,'NOT_EVALUABLE',id);
        assert.deepEqual(p.operands.map(o=>o.value),[null,null],id);
        assert.equal(testOnlySameBranch(...p.operands.map(o=>o.value)),'UNKNOWN',id);
        assert.ok(p.currentObservation.reasonCodes.length>0,id);
    }
});

test('conflicting requests and invalid birth inputs stay rejected/unavailable without fabricated /2 statuses',()=>{
    for(const id of ['S-R05','S-R06','S-R13','S-R14']){
        const s=scenario(id),p=buildT01Probe(committed(s.natal),s.request);
        assert.equal(p.currentObservation.availability,'NOT_EVALUABLE',id);
        assert.ok(s.expected.reasonCodes.every(code=>p.currentObservation.reasonCodes.includes(code)),id);
        assert.equal(s.expected.status,'REJECTED_REQUEST'); // Explicit proposed expectation from frozen delta.
        assert.equal(p.currentObservation.schemaVersion,'b3.temporal-canonical-binding/1');
    }
    const invalid=clone(chart);invalid.input.day=32;
    assert.equal(validateT01Probe(probe,invalid,request).valid,false);
});

test('existing leap and 23h helpers supply four independently specified alternatives only to the test probe',()=>{
    for(const id of ['S-P06','S-P07','S-N07','S-N08']){
        const s=scenario(id),c=committed(s.natal),before=current(c,s.request),p=buildT01Probe(c,s.request);
        for(const [code,branch] of Object.entries(s.independent.alternativeMenh)){
            const alternative=p.identity.operandAlternatives.find(a=>a.code===code);
            assert.deepEqual(alternative,{code,available:true,branch},id);
            assert.notEqual(testOnlySameBranch(p.operands[0].value,branch),s.expected.predicate,id);
        }
        assert.deepEqual(current(c,s.request),before);assert.equal(before.operands[1].bindingDigest,undefined);
        assert.equal(before.identity.operandAlternatives,undefined);
        assert.equal(p.executionAuthorization,'NONE');
    }
});

test('literal near-Tết controls change period identity without a recalled Lập Xuân calculation',()=>{
    assert.deepEqual(b3TetDate(2024).date,{year:2024,month:2,day:10});
    const results=[];
    for(const [day,year,pointer] of [[9,2023,3],[10,2024,4]]){
        const r=clone(request);r.view.date={year:2024,month:2,day};const p=buildT01Probe(chart,r);
        assert.equal(p.identity.period.viewingLunarYear,year);assert.equal(p.operands[0].value,pointer);results.push(p.bindingDigest);
        assert.equal(p.identity.calendarProvenance.boundaries.requested.yearBoundary,'lunar_new_year');
        assert.equal('lapXuan' in p.identity,false);
    }
    assert.notEqual(results[0],results[1]);
});

test('synthetic ordered branch equality covers all 144 pairs and refuses missing, non-TY_ZERO or invalid values',()=>{
    for(let pointer=0;pointer<12;pointer++)for(let menh=0;menh<12;menh++)assert.equal(testOnlySameBranch(pointer,menh),pointer===menh?'MATCH':'NO_MATCH');
    for(const value of [null,undefined,-1,12,1.5,'0',NaN,Infinity,{},[]]){
        assert.equal(testOnlySameBranch(value,0),'UNKNOWN');assert.equal(testOnlySameBranch(0,value),'UNKNOWN');
    }
});

test('proposed status precedence is a separately labeled hypothetical table, never current applicability',()=>{
    const base={bindingTrusted:true,requestAccepted:true,operandsAvailable:true,truth:'MATCH',semanticUnresolved:false,livePeer:false,decisive:false};
    for(const [edit,expected] of [
        [{bindingTrusted:false,requestAccepted:false,operandsAvailable:false},'REJECTED_BINDING'],
        [{requestAccepted:false,operandsAvailable:false},'REJECTED_REQUEST'],
        [{operandsAvailable:false,semanticUnresolved:true,livePeer:true},'NOT_EVALUABLE'],
        [{truth:'UNKNOWN'},'NOT_EVALUABLE'],[{truth:'NO_MATCH',semanticUnresolved:true,livePeer:true,decisive:true},'DOES_NOT_APPLY'],
        [{semanticUnresolved:true,livePeer:true,decisive:true},'UNRESOLVED'],
        [{livePeer:true,decisive:true},'CONTESTED'],[{decisive:true},'APPLIES_UNDER_CONVENTION'],[{},'APPLIES'],
    ]){
        const result=proposedStatus({...base,...edit});assert.equal(result.status,expected);
        assert.equal(result.evidenceKind,EVIDENCE_KIND.proposed);assert.equal(result.executionAuthorization,'NONE');assert.equal(result.publication,'WITHHELD');
        assert.notEqual(result.status,'EXCLUDED'); // none_stated has no positive exclusion branch.
    }
    for(const invalid of [{...base,truth:'garbage'},{...base,livePeer:'false'},{...base,unknown:true},{}])assert.throws(()=>proposedStatus(invalid));
});

test('test harness has no production importers and exposes no prose, AST or birth inputs in its fixture',()=>{
    const walk=path=>readdirSync(path,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(join(path,d.name)):[join(path,d.name)]);
    for(const path of walk(join(root,'backend/src')).filter(p=>/\.(js|mjs|json)$/.test(p)))assert.doesNotMatch(readFileSync(path,'utf8'),/t01ContractProbe/);
    const text=JSON.stringify(probe);
    assert.doesNotMatch(text,/retainedText|禍福|conditionAST|"input"|"gender"|reviewer/);
    assert.equal(validateT01Probe({...probe,interpretation:'synthetic prose'},chart,request).valid,false);
});
