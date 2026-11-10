// Private proposal validation only; no editorial approval, runtime authority or release.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sha256Hex} from '../../../../backend/src/knowledge/stars/starContent.js';
import {digestOf,validEditorial,V3_UNIT_IDS} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import {servedUnderOf} from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
const root=new URL('../../../../',import.meta.url),p=JSON.parse(fs.readFileSync(new URL('./candidates.authored.json',import.meta.url),'utf8'));
const read=path=>fs.readFileSync(new URL(path,root),'utf8').replaceAll('\r\n','\n');
const source=JSON.parse(read(p.unitsRef.path)).units.find(u=>u.unitId==='M3:menh:thai_duong:20a');
function verify(packet){
 assert.deepEqual(Object.keys(packet).sort(),['schema','cohortId','about','author','unitsRef','sources','candidates'].sort());
 assert.equal(packet.schema,'b3.v3-wave-editorial-candidates/2');assert.equal(packet.candidates.length,1);
 assert.equal(sha256Hex(read(packet.unitsRef.path)),packet.unitsRef.sha256);
 const c=packet.candidates[0];assert.deepEqual(Object.keys(c).sort(),['unitId','scope','anchors','editorialVersion','editorial','sentenceMap','servedUnder'].sort());assert.equal(c.unitId,source.unitId);assert.equal(c.scope,'STAR_PLACEMENT');
 assert.deepEqual(c.anchors,{hostStarId:'thai_duong',functionPalaceId:'menh',cohostStarIds:['thai_am'],cohostMode:'NAMED_IN_CONDITION'});
 assert(validEditorial(c.editorial));
 const refs=new Map(packet.sources.map(r=>[r.id,r]));
 for(const r of refs.values()){
  const text=read(r.path),span=r.hashMethod==='FULL_FILE_BYTES'?text:text.split('\n').slice(r.startLine-1,r.endLine).join('\n');
  assert.equal(sha256Hex(span),r.sha256);if(r.original!==undefined)assert.equal(span,r.original);
 }
 for(const m of c.sentenceMap){assert.equal(digestOf(c.editorial[m.field]),m.sha256);assert(m.sourceIds.every(id=>refs.has(id)));}
 assert.equal(c.sentenceMap.length,8);assert.equal(new Set(c.sentenceMap.map(m=>m.field)).size,8);
 assert(refs.get('J2-173').original.includes(source.clause));
 assert.deepEqual(c.servedUnder.decisions,['MDC-D3/1#L-10']);assert.equal(c.servedUnder.adoptionRecordSha256,refs.get('D3-RECORD').sha256);
}
test('existing wave candidate schema retains exact source, scope and sentence bindings',()=>{verify(p);assert.equal(V3_UNIT_IDS.includes(source.unitId),false);});
test('current canonical wave declaration refuses D3; private proposal cannot grant authority',()=>{
 assert.deepEqual(source.blockers,['D-3 (SCH.TU_HOA)']);
 assert.throws(()=>servedUnderOf(read,p.candidates[0],source,new Map(p.sources.map(s=>[s.id,s]))));
});
test('four real frozen casts retain observed simulated-only outcomes and Rule E peer disclosures',()=>{
 const s=JSON.parse(fs.readFileSync(new URL('./simulation.observed.json',import.meta.url),'utf8'));
 assert.equal(s.mode,'SIMULATED_ADOPTION_TEST_ONLY');assert.equal(s.sourceUnitSha256,digestOf(source));
 assert.equal(s.observations.length,4);assert.deepEqual(s.unknownCalendarDiagnostic,{kind:'CALENDAR_CERTAINTY_REMOVED_FROM_REAL_POSITIVE_CAST',result:'UNRESOLVED'});
 assert.deepEqual(s.observations.map(w=>w.result),['UNRESOLVED','DOES_NOT_APPLY','DOES_NOT_APPLY','DOES_NOT_APPLY']);
 for(const w of s.observations){assert.equal(w.simulationOnly,true);assert.deepEqual(w.cast,source.witnesses.find(x=>x.id===w.witness).cast);assert.equal(w.unitId,source.unitId);}
 assert.deepEqual(s.observations[0].contractReasons,['CONVENTION_NOT_ADOPTED:RU.READING_OPEN/HUA_AUSPICIOUS_ONLY']);
 assert(s.observations[0].peerStates.some(x=>x.relationStatus==='UNREACHABLE'&&x.peerEffect==='NONE'));
});
test('source, identity, anchors, wording and declaration mutations are refused',()=>{
 for(const mutate of [x=>x.publication='RELEASED',x=>x.candidates[0].publication='RELEASED',x=>x.sources[0].sha256='0'.repeat(64),x=>x.candidates[0].unitId='M3:menh:that_sat:17a',x=>x.candidates[0].anchors.functionPalaceId='tai_bach',x=>x.candidates[0].editorial.paragraphs=['Nội dung khác.'],x=>x.candidates[0].servedUnder.decisions=['MDC-D8/1#D8-REG']]){const x=structuredClone(p);mutate(x);assert.throws(()=>verify(x));}
});
