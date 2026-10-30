// Offline engineering verification; source expectations never come from the production evaluator.
import {factProblems as authoredFacts} from '../../../../../docs/knowledge/research/v3-m3-menh-wave1a-units/lib.mjs';
import {castLocalChart,LOCAL_PROFILE} from './natalCast.js';
import {prepareV3Chart,evaluateV3Batch} from './applicability.js';
import {hourBranchIndex} from '../../../engine/hourBranch.js';
const positives=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','CONTESTED']);
export function verifyP2Wave1(wave){
    const units=wave.sources.contexts.flatMap(f=>f.packet.units),inventory=new Map(wave.inventory.map(r=>[r.unitId,r]));
    const handles=[...wave.corpus.entries.map(e=>e.handle),...wave.handles];
    const cases=units.flatMap(u=>u.witnesses.map(w=>({unit:u,witness:w}))),groups=new Map();
    for(const c of cases){const key=JSON.stringify(Object.entries(c.witness.cast).sort());if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c);}
    const observations=[];
    for(const group of groups.values()){
        const {normalizedChart:chart,calendar}=castLocalChart(group[0].witness.cast);
        const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(group[0].witness.cast.hour)});
        if(!prepared.valid)throw Error('WAVE1_WITNESS_CHART_INVALID');
        const batch=evaluateV3Batch(handles,prepared.handle);if(!batch.valid)throw Error('WAVE1_WITNESS_BATCH_INVALID');
        const results=new Map(batch.results.map(r=>[r.unitId,r]));
        for(const {unit:u,witness:w} of group){
            const row=inventory.get(u.unitId),{birthStem,...facts}=w.requiredFacts;
            const premiseProblems=authoredFacts(chart,facts);
            if(birthStem&&birthStem!==chart.lunar.canName)premiseProblems.push('birthStem differs');
            if(calendar.certainty!=='COMPUTED')premiseProblems.push('calendar is not COMPUTED');
            const expected=!row.compiled?'NOT_EVALUABLE':!row.interpretationAllowed&&positives.has(w.expected)?'UNRESOLVED':w.expected;
            const actual=results.get(u.unitId)??{result:'NOT_EVALUABLE',conventions:[]};
            const decisiveMatches=row.interpretationAllowed?JSON.stringify([...actual.conventions].sort())===JSON.stringify([...w.decisive].sort()):null;
            const alternatives=w.alternatives??w.alternativeResults??{},alternativeChecks=[];
            for(const check of actual.alternativeChecks??[]){
                const suffix=`${check.convention}/${check.alternative}@${check.side}:${check.path}`;
                const researchKey=Object.keys(alternatives).find(key=>key===suffix);
                const checked=row.interpretationAllowed&&check.status==='ADMISSIBLE'&&!!researchKey;
                // Research alternatives hold other units fixed. Their literal
                // livePeers witness supplies Rule E independently of production.
                const projected=check.results.map(r=>positives.has(r)&&(w.livePeers??[]).length?'CONTESTED':r);
                alternativeChecks.push({key:suffix,researchExpected:researchKey?alternatives[researchKey]:null,
                    results:check.results,status:check.status,reason:check.reason,checked,
                    matches:checked?projected.every(r=>r===alternatives[researchKey]):null});
            }
            observations.push({unitId:u.unitId,witnessId:w.id,evidenceClass:'ENGINE_CAST',source:u.locator,
                sourceExpected:w.expected,expected,actual:actual.result,authority:row.interpretationAllowed?'READY_PRIVATE_ONLY':row.encodeStatus,
                decisiveMatches,premiseProblems,alternativeChecks,passed:!premiseProblems.length&&expected===actual.result&&decisiveMatches!==false&&!alternativeChecks.some(c=>c.matches===false)});
        }
    }
    observations.sort((a,b)=>a.unitId.localeCompare(b.unitId)||a.witnessId.localeCompare(b.witnessId));
    const coverage=wave.inventory.map(row=>{const witnessed=observations.filter(o=>o.unitId===row.unitId);
        const positive=witnessed.some(o=>o.passed&&['APPLIES','APPLIES_UNDER_CONVENTION'].includes(o.actual)),negative=witnessed.some(o=>o.passed&&o.actual==='DOES_NOT_APPLY');
        return {...row,passingWitnesses:witnessed.filter(o=>o.passed).length,positive,negative,contested:witnessed.some(o=>o.passed&&o.actual==='CONTESTED'),
            status:!row.interpretationAllowed?'BLOCKED':positive&&negative?'VERIFIED_POSITIVE_NEGATIVE':'PARTIAL',
            missing:['UNRESOLVED','EXCLUDED','APPLIES_UNDER_CONVENTION','CONTESTED'].filter(s=>!witnessed.some(o=>o.passed&&o.actual===s))};});
    return {schemaVersion:'b3.p2-wave1-verification/1',publication:'WITHHELD',evidenceClass:'ENGINE_CAST',
        inputWitnesses:cases.length,castCount:groups.size,passed:observations.every(o=>o.passed),observations,coverage};
}
