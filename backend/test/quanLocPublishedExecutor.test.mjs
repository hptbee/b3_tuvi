// Quan Lộc batch 1 in the published runtime: the executor runs all seven non-blocked candidates (three plain, four
// decision-keyed r2 including Liêm Trinh:1) through the real cross-wave evaluator exactly like other P2 records, and refuses
// the Thất Sát + Liêm Trinh pair without its reviewed SHOWN_TOGETHER relation. Nothing here reviews, approves or releases a record: "released" records below are
// synthetic fixtures handed to createV3Interpreter, the same device the gateway tests use for sets the governance cannot yet produce.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {createV3Interpreter,loadPublishedDomainAuthority,defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {QUAN_LOC_BATCH1_UNIT_IDS,QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS,QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,QUAN_LOC_REQUIRED_RELATION_PAIRS,requiredRelationProblem,tokenOf,V3_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
import {v3Base} from '../src/knowledge/v3Release/v3Policy.js';
import {MAJOR_COMPLETION_UNIT_IDS} from '../src/knowledge/v3Release/majorCompletionCohorts.js';
import {V3_COMMITTED_RELEASED_DIGESTS} from './fixtures/v3CommittedRelease.mjs';
import {deriveQuanLocBatch1Records} from '../src/knowledge/v3Release/v3Inputs.js';
import {publicProvenance} from '../src/knowledge/stars/starContent.js';
import {applyQuanLocRelationSuccessors,hasShownTogether,QUAN_LOC_RELATION_SUCCESSORS_PATH} from '../src/knowledge/semantics/interpretationV3/quanLocRelations.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const lf=p=>fs.readFileSync(root+p,'utf8').replaceAll('\r\n','\n');
const packet=JSON.parse(lf('docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json'));
// P2:that_sat:quan_loc:2, P2:thai_duong:quan_loc:1, and P2:tu_vi:quan_loc:1 execute their r2 successor encodings, so their witnesses come from their r2 packets.
const r2=JSON.parse(lf('docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json'));
const r2Td=JSON.parse(lf('docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json'));
const r2Tv=JSON.parse(lf('docs/engineering/release-preparation/quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json'));
const r2Ts1=JSON.parse(lf('docs/engineering/release-preparation/quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json'));
const r2Ta1=JSON.parse(lf('docs/engineering/release-preparation/quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json'));
const r2Lt1=JSON.parse(lf('docs/engineering/release-preparation/quan-loc-liem-trinh-1-r2-units/quan-loc-liem-trinh-1-units-r2.json'));
const DECISION_CANDIDATES=['P2:tu_vi:quan_loc:1','P2:that_sat:quan_loc:1','P2:thai_am:quan_loc:1','P2:liem_trinh:quan_loc:1'];
const PLAIN_CANDIDATES=QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS.filter(id=>!DECISION_CANDIDATES.includes(id));
const unit=id=>r2.units.find(u=>u.unitId===id)??r2Td.units.find(u=>u.unitId===id)??r2Tv.units.find(u=>u.unitId===id)??r2Ts1.units.find(u=>u.unitId===id)??r2Ta1.units.find(u=>u.unitId===id)??r2Lt1.units.find(u=>u.unitId===id)??packet.units.find(u=>u.unitId===id);
const witness=(id,role)=>unit(id).witnesses.find(w=>w.role===role);
const chartOf=cast=>normalizedChartOf({...cast,name:''});
const records=deriveQuanLocBatch1Records(p=>lf(p));
const capability=loadPublishedDomainAuthority(root);
const execute=createPublishedP2Executor(root);
const executeWithCap=createPublishedP2Executor(root,{capability});
// Selection tests reuse the same real, immutable source registry. Changed roots or authority profiles must never share it.
const sharedExecutorFactory=(actualRoot,{capability:cap})=>{
 assert.equal(actualRoot,root);return cap?executeWithCap:execute;
};
const synthetic=id=>{const r=records.find(x=>x.definition.unitId===id);
 return {candidateId:tokenOf(id),publication:'released',contentDigest:r.contentDigest,publicContent:r.publicContent,provenance:publicProvenance('UNRESOLVED'),
  ...(r.editorialDefinition.servedUnder?{servedUnder:structuredClone(r.editorialDefinition.servedUnder)}:{})};};

test('scope: all seven registered Quan Lộc units are candidates (zero blocked once liem_trinh:1 r2 is wired)', () => {
 assert.deepEqual(QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS,[]);
 assert.deepEqual(QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,['P2:that_sat:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:1','P2:liem_trinh:quan_loc:2','P2:thai_am:quan_loc:1','P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1']);
 assert.deepEqual([...QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,...QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS].sort(),[...QUAN_LOC_BATCH1_UNIT_IDS].sort());
});

test('the published executor runs each candidate through the real evaluator: plain READY units APPLY convention-free, decision-keyed r2 unit lifts under live Scope-004 capability', () => {
 for(const id of PLAIN_CANDIDATES){
  for(const role of ['positive_a','positive_b']){
   const r=execute(chartOf(witness(id,role).cast),id,'COMPUTED');
   assert.ok(r,`${id} ${role}`);assert.equal(r.unitId,id);assert.equal(r.result,'APPLIES',`${id} ${role}`);assert.deepEqual(r.conventions,[]);
  }
  for(const role of ['negative_host_only','negative_host_absent']){
   const r=execute(chartOf(witness(id,role).cast),id,'COMPUTED');
   assert.ok(r,`${id} ${role}`);assert.equal(r.result,'DOES_NOT_APPLY',`${id} ${role}`);
  }
  assert.equal(execute(chartOf(witness(id,'positive_a').cast),id,'BOUNDARY_UNCERTAIN'),null,id);
  assert.equal(execute(chartOf(witness(id,'positive_a').cast),id,undefined),null,id);
 }
 for(const [id,posRoles] of [['P2:tu_vi:quan_loc:1',['positive_dan','positive_than']],['P2:that_sat:quan_loc:1',['positive_a','positive_b']],['P2:thai_am:quan_loc:1',['positive_a','positive_b']],['P2:liem_trinh:quan_loc:1',['positive_a','positive_b']]]){
  assert.ok(capability,'live Scope-004 authority capability available');
  for(const role of posRoles){
   const chart=chartOf(witness(id,role).cast);
   const r=executeWithCap(chart,id,'COMPUTED',{underDecision:true});
   assert.ok(r,`${id} ${role}`);assert.equal(r.unitId,id);assert.equal(r.result,'APPLIES_UNDER_CONVENTION',`${id} ${role}`);
   assert.equal(r.domainContracts?.lifted,true,`${id} ${role}`);assert.deepEqual(r.conventions,[]);
   assert.equal(execute(chart,id,'COMPUTED',{underDecision:true}),null,`${id} fails closed without capability`);
  }
  for(const role of ['negative_host_only','negative_host_absent']){
   const r=executeWithCap(chartOf(witness(id,role).cast),id,'COMPUTED',{underDecision:true});
   assert.ok(r,`${id} ${role}`);assert.equal(r.result,'DOES_NOT_APPLY',`${id} ${role}`);
  }
  assert.equal(executeWithCap(chartOf(witness(id,posRoles[0]).cast),id,'BOUNDARY_UNCERTAIN',{underDecision:true}),null,id);
 }
});

test('the executor runs the r2 successor of Thất Sát:2: the batch-1 positive_b chart (Kình Dương + Hỏa Tinh) is EXCLUDED under CO-1, never APPLIES', () => {
 const old=packet.units.find(u=>u.unitId==='P2:that_sat:quan_loc:2').witnesses.find(w=>w.role==='positive_b');
 const r=execute(chartOf(old.cast),'P2:that_sat:quan_loc:2','COMPUTED');
 assert.equal(r.result,'EXCLUDED');assert.deepEqual(r.conventions,['CO-1']);
 for(const w of r2.units[0].witnesses.filter(w=>/^(excluded|unresolved|under_convention)/u.test(w.role))){
  const x=execute(chartOf(w.cast),'P2:that_sat:quan_loc:2','COMPUTED');assert.equal(x.result,w.expected,w.role);assert.notEqual(x.result,'APPLIES',w.role);
 }
 // The pair partner is unaffected by the successor: on the same chart it still APPLIES convention-free.
 const l=execute(chartOf(old.cast),'P2:liem_trinh:quan_loc:2','COMPUTED');assert.equal(l.result,'APPLIES');assert.deepEqual(l.conventions,[]);
});

test('the Thất Sát + Liêm Trinh pair is evaluated with the reviewed SHOWN_TOGETHER relation: not live, not netted', () => {
 const [liem,sat]=QUAN_LOC_REQUIRED_RELATION_PAIRS[0];
 assert.deepEqual([liem,sat],['P2:liem_trinh:quan_loc:2','P2:that_sat:quan_loc:2']);
 const chart=chartOf(witness(sat,'positive_a').cast);
 for(const [id,other] of [[sat,liem],[liem,sat]]){
  const r=execute(chart,id,'COMPUTED'),peer=r.peers.find(p=>p.unitId===other);
  assert.equal(r.result,'APPLIES');assert.ok(peer,`${id} peer`);
  assert.equal(peer.peerEffect,'SHOWN_TOGETHER');assert.equal(peer.live,false);assert.equal(peer.result,'APPLIES');
  assert.equal(peer.relationStatus,'COMPATIBLE_NO_RELATION');assert.equal(peer.relationType,null);
 }
 const thaiDuong=execute(chartOf(witness('P2:thai_duong:quan_loc:1','positive_a').cast),'P2:thai_duong:quan_loc:1','COMPUTED');
 assert.deepEqual(thaiDuong.peers,[],'Thái Dương + Thái Âm has no counterpart unit in the registry, so no relation is needed');
});

test('blocked and unregistered Quan Lộc ids are never executed, on any witness chart', () => {
 for(const id of QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS)for(const w of unit(id).witnesses){
  assert.equal(execute(chartOf(w.cast),id,'COMPUTED'),null,`${id} ${w.role}`);
 }
 const chart=chartOf(witness('P2:that_sat:quan_loc:2','positive_a').cast);
 // Later major-completion cohorts registered Thất Sát :3 and Tử Vi :3–:5.
 // Keep explicit absent ids, independently checked against the full registry.
 for(const id of ['P2:tu_vi:quan_loc:6','P2:thien_cu:quan_loc:1','P2:that_sat:quan_loc:99']){
  assert.ok(!V3_UNIT_IDS.includes(id),`${id}: must remain an unregistered negative control`);
  assert.equal(execute(chart,id,'COMPUTED'),null,id);
 }
});

test('Thất Sát Quan Lộc :4 is a Carbon-High-approved CO1 successor that atomically retires legacy :1',()=>{
 const id='P2:that_sat:quan_loc:4',token=tokenOf(id),legacy='P2:that_sat:quan_loc:1',legacyToken=tokenOf(legacy);
 const roster=JSON.parse(lf('backend/private/integrationHub/phase13-withheld-registration-roster.v1.json'));
 assert.ok(roster.newRegistration.unitIds.includes(id));
 const artifact=JSON.parse(lf('backend/src/knowledge/v3Release/v3-release.v1.json'));
 const ledger=JSON.parse(lf('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
 assert.ok(V3_UNIT_IDS.includes(id)&&MAJOR_COMPLETION_UNIT_IDS.includes(id));
 assert.ok(!QUAN_LOC_BATCH1_UNIT_IDS.includes(id));
 const candidate=artifact.candidates.find(c=>c.candidateId===token);
 assert.equal(candidate.publication,'released');
 assert.equal(candidate.contentDigest,'faaeadc62de74d54bfb7d8f04a7850ff35717f31d2bc9e24b0434301f136eb30');
 const entry=ledger.entries.find(e=>e.starId===token);
 assert.equal(entry.contentDigest,'faaeadc62de74d54bfb7d8f04a7850ff35717f31d2bc9e24b0434301f136eb30');
 assert.equal(entry.sourceRevision,'eaa76ebf1e0aadc11882870f8dabde2eda6b9bce5f5acb02a7704f0003ac0dcb');
 assert.equal(entry.aiVerification.at(-1)?.decision,'approved');
 assert.equal(entry.aiVerification.at(-1)?.reviewedDigest,entry.contentDigest);
 assert.deepEqual(entry.sourceAuthentication,{status:'UNRESOLVED'});
 assert.deepEqual(entry.rights,{status:'UNRESOLVED'});
 const old=artifact.candidates.find(c=>c.candidateId===legacyToken);
 assert.deepEqual(old,{candidateId:legacyToken,publication:'withheld'});
 const cast=witness('P2:that_sat:quan_loc:2','positive_a').cast,chart=chartOf(cast);
 const raw=execute(chart,id,'COMPUTED');
 assert.ok(raw===null||!['APPLIES','APPLIES_UNDER_CONVENTION'].includes(raw.result),id);
 assert.equal(defaultV3Release.releasedCount(),1655);
 const out=defaultV3Release.interpretIdentified(cast,{starId:'that_sat',palaceId:'quan_loc'});
 assert.equal(out.traceStatus,'COMPLETE');
 assert.ok(!out.served.some(e=>e.unitId===legacy));
});

test('historically unregistered Quan Lộc ids :3 now have digest-bound releases, but no capability means no serving',()=>{
 const artifact=JSON.parse(lf('backend/src/knowledge/v3Release/v3-release.v1.json'));
 const ledger=JSON.parse(lf('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
 for(const [id,sourceId,positive] of [
  ['P2:that_sat:quan_loc:3','P2:that_sat:quan_loc:2','positive_a'], // Phase 9C-K1, 3055fd94
  ['P2:tu_vi:quan_loc:3','P2:tu_vi:quan_loc:1','positive_dan'], // Phase 8B, 4c25f052
 ]){
  const token=tokenOf(id);
  assert.ok(V3_UNIT_IDS.includes(id)&&MAJOR_COMPLETION_UNIT_IDS.includes(id),id);
  assert.ok(!QUAN_LOC_BATCH1_UNIT_IDS.includes(id),'later cohort must not rewrite batch 1');
  const candidate=artifact.candidates.find(c=>c.candidateId===token);
  assert.equal(candidate?.publication,'released',id);
  assert.equal(candidate.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[token],id);
  const entry=ledger.entries.find(e=>e.starId===token);
  const reviewed=entry?.aiVerification.at(-1);
  assert.equal(entry?.contentDigest,candidate.contentDigest,id);
  assert.equal(reviewed?.decision,'approved',id);
  assert.equal(reviewed?.reviewedDigest,candidate.contentDigest,id);
  // A committed editorial release is not itself permission to lift domain decisions.
  // The existing witness supplies the same host star; the old unregistered assertion
  // must not be replaced by accepting an unauthorized positive on it.
  const cast=witness(sourceId,positive).cast,chart=chartOf(cast),selection={starId:unit(sourceId).starId,palaceId:'quan_loc'};
  const r=execute(chart,id,'COMPUTED');
  assert.ok(r,id);assert.equal(r.unitId,id);
  assert.ok(!['APPLIES','APPLIES_UNDER_CONVENTION'].includes(r.result),id);
  const out=createV3Interpreter([candidate],{root,executorFactory:sharedExecutorFactory,capability:null}).interpret(cast,selection);
  assert.notEqual(out.availability,'released',id);assert.deepEqual(out.interpretations,[],id);
 }
});

test('a hypothetical released candidate is served through the real runtime only on a chart where it applies', () => {
 for(const id of QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS){
  const isDecision=DECISION_CANDIDATES.includes(id);
  // The pair is served atomically, so a pair unit is authorized together with its peer.
  const peers=QUAN_LOC_REQUIRED_RELATION_PAIRS[0].includes(id)?QUAN_LOC_REQUIRED_RELATION_PAIRS[0]:[id];
  // Keep the first plain positive + negative on the production default-factory path.
  const options=id===PLAIN_CANDIDATES[0]?{root}:{root,executorFactory:sharedExecutorFactory,...(isDecision?{capability}:{})};
  const interpreter=createV3Interpreter(peers.map(synthetic),options),u=unit(id),selection={starId:u.starId,palaceId:'quan_loc'};
  const posRole=id==='P2:tu_vi:quan_loc:1'?'positive_dan':'positive_a';
  const hit=interpreter.interpret(witness(id,posRole).cast,selection);
  assert.equal(hit.availability,'released',id);assert.equal(hit.interpretations.length,1);
  assert.equal(hit.interpretations[0].starId,u.starId);assert.deepEqual(hit.interpretations[0].cohostStarIds,[u.cohostStarId]);assert.equal(hit.interpretations[0].applicability,'APPLIES');
  const miss=interpreter.interpret(witness(id,'negative_host_only').cast,selection);
  assert.notEqual(miss.availability,'released',id);assert.deepEqual(miss.interpretations,[]);
 }
});

test('a hypothetical released record of a blocked unit is never served', () => {
 for(const id of QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS){
  const u=unit(id),interpreter=createV3Interpreter([synthetic(id)],{root,executorFactory:sharedExecutorFactory}),selection={starId:u.starId,palaceId:'quan_loc'};
  for(const w of u.witnesses.filter(w=>w.role!=='uncertain')){
   const out=interpreter.interpret(w.cast,selection);
   assert.deepEqual(out.interpretations,[],`${id} ${w.role}`);assert.notEqual(out.availability,'released',`${id} ${w.role}`);
  }
 }
});

test('policy gate: the pair units cannot be released without the reviewed SHOWN_TOGETHER relation', () => {
 const row={left:'P2:liem_trinh:quan_loc:2',right:'P2:that_sat:quan_loc:2',type:null,status:'COMPATIBLE_NO_RELATION',peerEffect:'SHOWN_TOGETHER',anchors:{functionPalace:'quan_loc'}};
 for(const id of QUAN_LOC_REQUIRED_RELATION_PAIRS[0]){
  assert.equal(requiredRelationProblem(id,[row]),null);assert.equal(requiredRelationProblem(id,[{...row,left:row.right,right:row.left}]),null);
  for(const bad of [undefined,[],[{...row,peerEffect:'LIVE_PEER'}],[{...row,status:'UNRESOLVED'}],[{...row,type:'qualifies'}],[{...row,right:'P2:that_sat:quan_loc:1'}],[{...row,anchors:{functionPalace:'menh'}}]])
   assert.equal(requiredRelationProblem(id,bad),'QUAN_LOC_REQUIRED_RELATION_MISSING');
 }
 assert.equal(requiredRelationProblem('P2:thai_duong:quan_loc:1',[]),null,'thai_duong:1 has no required relation');
 // The registered records carry the relation; stripping it makes the record malformed, so it can never become eligible.
 for(const id of QUAN_LOC_REQUIRED_RELATION_PAIRS[0]){
  const r=records.find(x=>x.definition.unitId===id);
  assert.equal(requiredRelationProblem(id,r.definition.lineage.relations),null,id);
  assert.equal(v3Base.recordProblem(r),null,id);
  const stripped=structuredClone(r);stripped.definition.lineage.relations=[];
  assert.notEqual(v3Base.recordProblem(stripped),null,id);
 }
});

test('relation successor mechanism is additive-only and cannot hold a live peer, an exclusion or a rewrite of the frozen registry', () => {
 const base=JSON.parse(lf('docs/knowledge/research/v3-domain-rulings-p1/relations.json')),successors=JSON.parse(lf(QUAN_LOC_RELATION_SUCCESSORS_PATH));
 const ids=new Set(packet.units.map(u=>u.unitId)),before=JSON.stringify(base);
 const effective=applyQuanLocRelationSuccessors(base,successors,ids);
 assert.equal(JSON.stringify(base),before,'the frozen registry object is not mutated');
 assert.equal(effective.relations.length,base.relations.length+1);
 assert.deepEqual(effective.relations.slice(0,base.relations.length),base.relations,'every frozen row is unchanged and in place');
 assert.equal(hasShownTogether(effective.relations,'P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:2'),true);
 assert.equal(hasShownTogether(base.relations,'P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:2'),false);
 const mutate=change=>{const s=structuredClone(successors);change(s.successors[0]);return s;};
 const code=(s,units=ids)=>{try{applyQuanLocRelationSuccessors(base,s,units);return null;}catch(e){return e.message;}};
 assert.equal(code(mutate(r=>{r.peerEffect='LIVE_PEER';})),'QUAN_LOC_RELATION_NOT_SHOWN_TOGETHER');
 assert.equal(code(mutate(r=>{r.peerEffect='REPLACES_RIGHT';})),'QUAN_LOC_RELATION_NOT_SHOWN_TOGETHER');
 assert.equal(code(mutate(r=>{r.type='qualifies';})),'QUAN_LOC_RELATION_NOT_SHOWN_TOGETHER');
 assert.equal(code(mutate(r=>{r.op='replace';})),'QUAN_LOC_RELATION_OP');
 assert.equal(code(mutate(r=>{r.left='P2:that_sat:thien_di:2';})),'QUAN_LOC_RELATION_UNKNOWN_UNIT');
 assert.equal(code(mutate(r=>{r.right=r.left;})),'QUAN_LOC_RELATION_UNKNOWN_UNIT');
 assert.equal(code(mutate(r=>{r.ownerDecision='OD-X';})),'QUAN_LOC_RELATION_OWNER_DECISION');
 assert.equal(code(mutate(r=>{r.extra=1;})),'QUAN_LOC_RELATION_SHAPE');
 assert.equal(code(mutate(r=>{r.id='REL-R-02';})),'QUAN_LOC_RELATION_ID');
 assert.equal(code({...successors,schema:'b3.wave2-relation-successors/1'}),'QUAN_LOC_RELATION_SCHEMA');
 assert.equal(code({...successors,successors:[successors.successors[0],{...successors.successors[0],id:'QL1-REL-002'}]}),'QUAN_LOC_RELATION_PAIR_EXISTS');
});

test('atomic pair serving: neither pair record is served unless both are authorized', () => {
 const [liem,sat]=QUAN_LOC_REQUIRED_RELATION_PAIRS[0];
 const pairCast=witness(sat,'positive_a').cast;
 for(const [alone,star] of [[sat,'that_sat'],[liem,'liem_trinh']]){
  const out=createV3Interpreter([synthetic(alone)],{root}).interpret(pairCast,{starId:star,palaceId:'quan_loc'});
  assert.notEqual(out.availability,'released',alone);assert.deepEqual(out.interpretations,[],alone);
 }
 const both=createV3Interpreter([synthetic(sat),synthetic(liem)],{root,executorFactory:sharedExecutorFactory});
 assert.equal(both.releasedCount(),2);
 for(const [id,star] of [[sat,'that_sat'],[liem,'liem_trinh']]){
  const out=both.interpret(pairCast,{starId:star,palaceId:'quan_loc'});
  assert.equal(out.availability,'released',id);assert.equal(out.interpretations.length,1);
 }
 // A non-pair record is unaffected by the pair rule.
 const td='P2:thai_duong:quan_loc:1';
 assert.equal(createV3Interpreter([synthetic(td)],{root}).releasedCount(),1);
 assert.equal(createV3Interpreter([synthetic(td),synthetic(sat)],{root}).releasedCount(),1,'a pair record without its peer is dropped, the rest is kept');
});

test('atomic pair release: the evaluator withholds a pair record whose peer is not eligible at its current digest', async () => {
 const {readV3Inputs,V3_LIBRARY}=await import('../scripts/buildV3Release.mjs');
 const {v3AiReleaseEvaluator,PAIR_PEER_NOT_RELEASED}=await import('../src/knowledge/v3Release/v3Policy.js');
 const {aiFixtureTexts}=await import('./fixtures/aiReleaseFixtures.mjs');
 const [liem,sat]=QUAN_LOC_REQUIRED_RELATION_PAIRS[0],tokens=[tokenOf(sat),tokenOf(liem)];
 const real=readV3Inputs(V3_LIBRARY,root),NOW=Date.parse('2026-10-27T00:00:00Z');
 const evaluate=texts=>v3AiReleaseEvaluator.evaluate({...texts,now:NOW});
 const at=(evaluated,token)=>evaluated.records.find(r=>r.starId===token);
 const only=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[tokens[0]]});
 const onlyResult=evaluate(only),one=at(onlyResult,tokens[0]);
 assert.equal(one.eligible,false);assert.ok(one.reasons.includes(PAIR_PEER_NOT_RELEASED));
 assert.ok(!onlyResult.eligibleStarIds.includes(tokens[0]));
 const otherOnly=evaluate(aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[tokens[1]]}));
 assert.equal(at(otherOnly,tokens[1]).eligible,false);assert.ok(at(otherOnly,tokens[1]).reasons.includes(PAIR_PEER_NOT_RELEASED));
 const pair=evaluate(aiFixtureTexts(V3_LIBRARY,real.packet,{approve:tokens}));
 for(const t of tokens){assert.equal(at(pair,t).eligible,true,t);assert.ok(!at(pair,t).reasons.includes(PAIR_PEER_NOT_RELEASED));}
 // A stale approval of the peer (different digest) does not release the pair.
 const stale=aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[tokens[0]],edit:({review})=>review(tokens[1],{digest:'0'.repeat(64)})});
 assert.equal(at(evaluate(stale),tokens[0]).eligible,false);
 // Non-pair released record and all other withheld records keep their previous reasons.
 const td=tokenOf('P2:thai_duong:quan_loc:1');
 assert.equal(at(evaluate(aiFixtureTexts(V3_LIBRARY,real.packet,{approve:[td]})),td).eligible,true);
});
