// Reproducible diagnostic using existing typed domain evaluator. Never a real authority or approval.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadP2Wave1} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {prepareV3Chart} from '../../../../backend/src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {evaluateV3BatchUnderDomainContractsForSimulation} from '../../../../backend/src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import {createSimulatedAdoption} from '../../../../backend/src/knowledge/semantics/domainContracts/simulation.js';
import {hourBranchIndex} from '../../../../backend/src/engine/hourBranch.js';
import {digestOf} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
const root=new URL('../../../../',import.meta.url).pathname,id='M3:menh:thai_duong:20a';
assert(process.argv.length===3&&['--check','--write'].includes(process.argv[2]),'Use --check or --write');
const w1=loadP2Wave1(root),w2=loadP2Wave2(root,w1),sim=createSimulatedAdoption({decisions:['MDC-D3/1#L-10']});
const source=w2.sources.contexts.flatMap(c=>c.packet.units).find(u=>u.unitId===id),observations=[];
let unknownCalendarResult;
for(const w of source.witnesses.filter(w=>w.kind==='ENGINE_CAST')){
 const c=castLocalChart(w.cast),p=prepareV3Chart(c.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(w.cast.hour)});assert.equal(p.valid,true);
 const evaluate=certainty=>evaluateV3BatchUnderDomainContractsForSimulation(w2.handles,p.handle,sim,{calendarCertainty:certainty}).results.find(r=>r.unitId===id);
 const row=evaluate(c.calendar.certainty);
 observations.push({unitId:id,witness:w.id,cast:w.cast,simulationOnly:true,result:row.result,unresolvedReasons:row.unresolved.map(x=>x.reasonCode),contractReasons:row.domainContracts?.reasons??[],peerStates:row.peers.map(x=>Object.fromEntries(['unitId','result','live','peerEffect','relationStatus'].map(k=>[k,x[k]])))});
 if(w.id==='positive'){unknownCalendarResult=evaluate(undefined).result;assert(!['APPLIES','APPLIES_UNDER_CONVENTION'].includes(unknownCalendarResult));}
}
const output={mode:'SIMULATED_ADOPTION_TEST_ONLY',sourceUnitSha256:digestOf(source),observations,unknownCalendarDiagnostic:{kind:'CALENDAR_CERTAINTY_REMOVED_FROM_REAL_POSITIVE_CAST',result:unknownCalendarResult}};
const target=new URL('./simulation.observed.json',import.meta.url),text=JSON.stringify(output,null,2)+'\n';
if(process.argv[2]==='--write')fs.writeFileSync(target,text);else assert.equal(fs.readFileSync(target,'utf8'),text,'simulation evidence drift');
console.log('Four ENGINE_CAST observations and removed-calendar diagnostic verified; simulation only, no publication or authority.');
