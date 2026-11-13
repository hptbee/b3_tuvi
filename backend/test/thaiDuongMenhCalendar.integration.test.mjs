// Real ENGINE_CAST uncertainty controls for existing private Sun/Menh 20a.
// Neither chart satisfies the source Sun/Moon-in-Suu/Mui positive. These are
// genuine uncertain natal inputs, not invented reachable positive witnesses.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {evaluateV3BatchUnderDomainContractsForSimulation} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import {createSimulatedAdoption} from '../src/knowledge/semantics/domainContracts/simulation.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),id='M3:menh:thai_duong:20a';
const w1=loadP2Wave1(root),w2=loadP2Wave2(root,w1);
const simulation=createSimulatedAdoption({decisions:['MDC-D3/1#L-10']});
function row(input,certainty){
 const c=castLocalChart(input),p=prepareV3Chart(c.normalizedChart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
 assert.equal(p.valid,true);
 return {cast:c,result:evaluateV3BatchUnderDomainContractsForSimulation(w2.handles,p.handle,simulation,{calendarCertainty:certainty??c.calendar.certainty}).results.find(r=>r.unitId===id)};
}
test('actual uncertain Sun-at-Menh natal casts remain unknown despite nominal source-negative geometry',()=>{
 for(const [input,branchId] of [[{year:1967,month:7,day:20,hour:16,gender:1},12],[{year:2054,month:5,day:20,hour:0,gender:1},6]]){
  const actual=row(input),menh=actual.cast.normalizedChart.palaces.find(p=>p.functionId==='menh');
  assert.equal(actual.cast.calendar.certainty,'BOUNDARY_UNCERTAIN');
  assert.equal(menh.branchId,branchId);assert(menh.stars.some(s=>s.starId==='thai_duong'));
  assert(!menh.stars.some(s=>s.starId==='thai_am'),'not a fabricated source-positive uncertain chart');
  assert.equal(actual.result.result,'UNRESOLVED');
  // Deliberately overriding certainty is a diagnostic, not an independent natal
  // oracle or an authorized interpretation. It demonstrates why the gate matters.
  assert.equal(row(input,'COMPUTED').result.result,'DOES_NOT_APPLY');
 }
});
test('existing source-negative ENGINE_CAST remains a settled negative when its date is certain',()=>{
 const observed=JSON.parse(fs.readFileSync(new URL('../../docs/engineering/release-preparation/menh-thai-duong-20a/simulation.observed.json',import.meta.url),'utf8'));
 const negative=observed.observations.find(w=>w.witness==='negative_seat');assert(negative);
 const actual=row(negative.cast);assert.equal(actual.cast.calendar.certainty,'COMPUTED');
 assert.equal(actual.result.result,'DOES_NOT_APPLY');
});
