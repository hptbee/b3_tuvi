// Offline engineering verification for Wave2; source expectations never come from the production evaluator.
// Premise checks reuse each research packet's own factProblems (research premise checkers, not the evaluator under test).
import {factProblems as facts2a} from '../../../../../docs/knowledge/research/v3-m3-menh-wave2a-units/tools/eval-lib.mjs';
import {factProblems as facts2b} from '../../../../../docs/knowledge/research/v3-m3-menh-wave2b-units/tools/eval-lib.mjs';
import {factProblems as facts2c} from '../../../../../docs/knowledge/research/v3-m3-menh-wave2c-units/tools/eval-lib.mjs';
import {factProblems as factsGap} from '../../../../../docs/knowledge/research/v3-m3-menh-wave1b-units/tools/eval-lib.mjs';
import {factProblems as facts2e} from '../../../../../docs/knowledge/research/v3-m3-menh-wave2e-thien-dong-units/tools/eval-lib.mjs';
import {factProblems as facts2f} from '../../../../../docs/knowledge/research/v3-m3-menh-wave2f-tu-vi-thien-phu-units/tools/eval-lib.mjs';
import {castLocalChart,LOCAL_PROFILE} from './natalCast.js';
import {prepareV3Chart,evaluateV3Batch} from './applicability.js';
import {hourBranchIndex} from '../../../engine/hourBranch.js';
const BRANCHES=['Tí','Sửu','Dần','Mão','Thìn','Tị','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const positives=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED']);
const AXES=['UNRESOLVED','EXCLUDED','APPLIES_UNDER_CONVENTION','CONTESTED','DOES_NOT_APPLY','APPLIES'];
// Pinned literal policy differences between a research expectation and the runtime contract.
const PINNED_POLICY={'M3:menh:thien_co:15|negative_1|DOES_NOT_APPLY':{expected:'UNRESOLVED',rule:'D3_NO_ADOPTION_TU_HOA_CARRIER_GUARD'}};
const premise=(family,chart,w)=>{
    const {birthStem,...facts}=w.requiredFacts,hb=BRANCHES[hourBranchIndex(w.cast.hour)-1];
    const out=family==='wave2a'?facts2a(chart,facts):family==='wave2b'?facts2b(chart,facts):family==='wave2c'?facts2c(chart,facts,hb):family==='wave2e'?facts2e(chart,facts,hb):family==='wave2f'?facts2f(chart,facts,hb):factsGap(chart,facts);
    return [...out];
};
const same=(a,b)=>JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
export function verifyP2Wave2(wave){
    const inventory=new Map(wave.inventory.map(r=>[r.unitId,r]));
    const cases=wave.sources.contexts.flatMap(({family,packet})=>packet.units.flatMap(unit=>wave.sources.effectiveWitnesses.get(unit.unitId).filter(w=>w.kind==='ENGINE_CAST').map(witness=>({family,unit,witness}))));
    const groups=new Map();
    for(const c of cases){const key=JSON.stringify(Object.entries(c.witness.cast).sort());if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);}
    const observations=[];
    for(const group of groups.values()){
        const cast=group[0].witness.cast,{normalizedChart:chart,calendar}=castLocalChart(cast);
        const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(cast.hour)});
        if(!prepared.valid)throw Error('WAVE2_WITNESS_CHART_INVALID');
        const batch=evaluateV3Batch(wave.handles,prepared.handle);if(!batch.valid)throw Error('WAVE2_WITNESS_BATCH_INVALID');
        const results=new Map(batch.results.map(r=>[r.unitId,r]));
        for(const {family,unit:u,witness:w} of group){
            const row=inventory.get(u.unitId),ready=row.interpretationAllowed;
            const premiseProblems=premise(family,chart,w);
            if(w.requiredFacts.birthStem&&w.requiredFacts.birthStem!==chart.lunar.canName)premiseProblems.push('birthStem differs');
            if(calendar.certainty!=='COMPUTED')premiseProblems.push('calendar is not COMPUTED');
            if(w.calendarCertainty&&w.calendarCertainty!=='COMPUTED')premiseProblems.push('recorded calendar certainty is not COMPUTED');
            let expected=w.expected,rule=null;
            const pinned=PINNED_POLICY[`${u.unitId}|${w.id}|${w.expected}`];
            if(!row.compiled){expected='NOT_EVALUABLE';rule='ARCHIVED_UNIT_NOT_EVALUABLE';}
            else if(pinned){expected=pinned.expected;rule=pinned.rule;}
            else if(!ready&&positives.has(w.expected)){expected='UNRESOLVED';rule='AUTHORITY_PENDING_POSITIVE_DOWNGRADE';}
            const actual=results.get(u.unitId)??{result:'NOT_EVALUABLE',conventions:[],peers:[]};
            const unchecked=[];let decisiveMatches=null,peerCheck=null;
            if(ready){
                decisiveMatches=same(actual.conventions,w.decisive??[]);
                const listed=w.livePeers??[],liveActual=(actual.peers??[]).filter(p=>p.live).map(p=>p.unitId);
                const external=[...listed.filter(id=>id.includes('@')),...liveActual.filter(id=>id.startsWith('W2-EXTERNAL-'))];
                if(external.length)unchecked.push({axis:'LIVE_PEERS_EXTERNAL',reason:'external research peer id does not map to a unit id',ids:external});
                else peerCheck=same(liveActual,listed);
                if(Object.keys(w.alternativeResults??{}).length&&(actual.alternativeChecks??[]).length)unchecked.push({axis:'ALTERNATIVES',reason:'READY unit unexpectedly has alternative checks'});
            }else{
                if((w.decisive??[]).length)unchecked.push({axis:'DECISIVE',reason:'non-READY unit: convention set not authoritative',value:[...w.decisive]});
                if(Object.keys(w.alternativeResults??{}).length)unchecked.push({axis:'ALTERNATIVES',reason:'non-READY unit: alternative results are research-only',keys:Object.keys(w.alternativeResults).sort()});
                if((w.livePeers??[]).length)unchecked.push({axis:'LIVE_PEERS',reason:'non-READY unit: peers are research-only',ids:[...w.livePeers]});
            }
            observations.push({unitId:u.unitId,witnessId:w.id,family,evidenceClass:'ENGINE_CAST',source:u.locator,encodeStatus:row.encodeStatus,
                sourceExpected:w.expected,expected,rule,actual:actual.result,authority:ready?'READY_PRIVATE_ONLY':row.authority,
                decisiveMatches,peerCheck,unchecked,premiseProblems,
                passed:!premiseProblems.length&&expected===actual.result&&decisiveMatches!==false&&peerCheck!==false});
        }
    }
    observations.sort((a,b)=>a.unitId.localeCompare(b.unitId)||a.witnessId.localeCompare(b.witnessId));
    const coverage=wave.inventory.map(row=>{
        const witnessed=observations.filter(o=>o.unitId===row.unitId),all=witnessed.length>0&&witnessed.every(o=>o.passed);
        const positive=witnessed.some(o=>o.passed&&['APPLIES','APPLIES_UNDER_CONVENTION'].includes(o.actual)),negative=witnessed.some(o=>o.passed&&o.actual==='DOES_NOT_APPLY');
        const status=row.interpretationAllowed?(!all?'UNVERIFIED':positive&&negative?'VERIFIED':'PARTIAL'):all?'BLOCKED_OUTCOMES_VERIFIED':'UNVERIFIED';
        return {...row,witnesses:witnessed.length,passingWitnesses:witnessed.filter(o=>o.passed).length,positive,negative,
            contested:witnessed.some(o=>o.passed&&o.actual==='CONTESTED'),status,
            missing:AXES.filter(s=>!witnessed.some(o=>o.passed&&o.actual===s))};
    });
    const policyDifferences=observations.filter(o=>o.expected!==o.sourceExpected).map(o=>({unitId:o.unitId,witnessId:o.witnessId,sourceExpected:o.sourceExpected,expected:o.expected,rule:o.rule}));
    const countBy=(rows,key)=>rows.reduce((m,r)=>{const k=key(r);m[k]=(m[k]??0)+1;return m;},{});
    const sortKeys=o=>Object.fromEntries(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
    const summary={};
    for(const o of observations){
        const s=(summary[o.family]??={});const e=(s[o.encodeStatus]??={witnesses:0,passed:0,actual:{}});
        e.witnesses++;if(o.passed)e.passed++;e.actual[o.actual]=(e.actual[o.actual]??0)+1;
    }
    return {schemaVersion:'b3.p2-wave2-verification/1',publication:'WITHHELD',evidenceClass:'ENGINE_CAST',
        inputWitnesses:cases.length,castCount:groups.size,passed:observations.every(o=>o.passed),
        policyDifferences,countsByActual:sortKeys(countBy(observations,o=>o.actual)),
        coverageCounts:sortKeys(countBy(coverage,r=>r.status)),summary,observations,coverage};
}
