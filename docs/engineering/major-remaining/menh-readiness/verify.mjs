// Incremental source/decision readiness check. No capabilities, adoption or publication.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
const root=new URL('../../../../',import.meta.url);
export const read=p=>fs.readFileSync(new URL(p,root),'utf8');
export const digest=text=>createHash('sha256').update(text.replaceAll('\r\n','\n')).digest('hex');
export const packet=JSON.parse(fs.readFileSync(new URL('./readiness.json',import.meta.url),'utf8'));
export function verify(p=packet,readSource=read){
 assert.deepEqual(Object.keys(p).sort(),['schema','sourcePins','rows'].sort());
 assert.equal(p.schema,'b3.private-menh-readiness/1');
 assert.deepEqual(p.sourcePins.map(x=>x.path),['docs/planning/adoption/M3-D3.ai-delegated.json','docs/planning/M3_DECISION_CONTRACT_D3.md','docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json','docs/engineering/release-preparation/menh-thai-duong-20a/simulation.observed.json']);
 for(const pin of p.sourcePins) assert.equal(digest(readSource(pin.path)),pin.sha256,pin.path);
 const decision=JSON.parse(readSource('docs/planning/adoption/M3-D3.ai-delegated.json'));
 assert.deepEqual(decision.statementsSelected,['S1','S2','S4']);
 assert(decision.scope.leftUnresolved.includes('S3 / D3-HUA-AGREE (not selected)'));
 const wave=JSON.parse(readSource('docs/knowledge/research/v3-m3-menh-wave2b-units/wave2b-units.json'));
 const simulated=JSON.parse(readSource('docs/engineering/release-preparation/menh-thai-duong-20a/simulation.observed.json'));
 assert.equal(simulated.mode,'SIMULATED_ADOPTION_TEST_ONLY');
 assert.deepEqual(simulated.observations.map(w=>w.result),['UNRESOLVED','DOES_NOT_APPLY','DOES_NOT_APPLY','DOES_NOT_APPLY']);
 assert.deepEqual(p.rows.map(r=>r.unitId),['M3:menh:thai_duong:20a','M3:menh:that_sat:17a','M3:menh:that_sat:20']);
 assert.deepEqual(p.rows.map(r=>r.disposition),['UNSELECTED_LEXICAL_CONVENTION','SOURCE_BRIGHTNESS_UNRESOLVED','RELATION_SCOPE_UNRESOLVED']);
 for(const r of p.rows){assert.deepEqual(Object.keys(r).sort(),['unitId','disposition','publication'].sort());assert.equal(r.publication,'NOT_REGISTERED_BY_THIS_PACKET');}
 const fallen=wave.units.find(u=>u.unitId===p.rows[1].unitId);
 assert(fallen.alternatives.some(a=>a.sourceBoundReasons?.includes('陷地: OVERLAY_PENDING_QBR01A')));
 assert.deepEqual(fallen.blockers,['D-1 (SCH.BRIGHTNESS)']);
 const relation=wave.units.find(u=>u.unitId===p.rows[2].unitId);
 assert.deepEqual(relation.blockers,['DSP-11','DSP-59','DSP-64']);
 return {checkedUnits:p.rows.length,adopted:0,registered:0,released:0};
}
if(process.argv[1]===fileURLToPath(import.meta.url)) console.log(JSON.stringify(verify()));
