import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate} from './validate.mjs';
import {buildControls,serializeControls,root,DIR} from './build-controls.mjs';
const read=p=>fs.readFileSync(root+p,'utf8').replaceAll('\r\n','\n');
const packet=JSON.parse(read(DIR+'/candidates.authored.json'));
test('exact complete-source scope, private status and six actual engine controls are deterministic',()=>{
 assert.deepEqual(validate(),{sourceFiles:5,privateProposals:2,preciseCells:1,engineCastControls:6,t1HongPlacement:'SOURCE_AMBIGUOUS',canonicalRegistrations:0,editorialApprovals:0,released:0});
 assert.equal(serializeControls(buildControls()),read(DIR+'/engine-controls.json'));
});
test('source changes fail and CRLF transport normalizes in memory without source rewriting',()=>{
 const sources=JSON.parse(read(DIR+'/sources.json'));
 for(const source of Object.values(sources.sources))assert.throws(()=>validate(p=>p===source.path?read(p)+'changed':read(p),{verifyEngine:false}),/SOURCE_HASH/);
 assert.equal(validate(p=>read(p).replaceAll('\n','\r\n'),{verifyEngine:false}).privateProposals,2);
});
test('identity, cross-palace, condition, valence, digest and authority mutations cannot promote private proposals',()=>{
 const changes=[r=>r.records[0].starId='dia_khong',r=>r.records[0].cohostStarIds=['hong_loan'],r=>r.records[0].palaceId='than',r=>r.records[0].predicateProposal.items.pop(),r=>r.records[0].valenceProposal.value='FAVOURABLE',r=>r.records[0].editorial.interpretationVi='Invented',r=>r.records[0].status.publication='RELEASED',r=>r.records[1].dependencies.pop(),r=>r.newEditorialApprovals=1];
 for(const change of changes){const p=structuredClone(packet);change(p);assert.throws(()=>validate(file=>file===DIR+'/candidates.authored.json'?JSON.stringify(p):read(file),{verifyEngine:false}),/DEFINITION_PIN/);}
});
test('real controls distinguish cohost, actual host palace, sex and uncertain nominal positive',()=>{
 const {observations}=buildControls(),at=id=>observations.find(o=>o.id===id);
 assert.equal(at('dao-positive').expectedSourceConjunction.dao_hoa,'TRUE');assert.equal(at('dao-positive').expectedSourceConjunction.hong_loan,'FALSE');
 assert.equal(at('hong-positive-profile-only').expectedSourceConjunction.hong_loan,'TRUE');assert.equal(at('hong-positive-profile-only').expectedSourceConjunction.dao_hoa,'FALSE');
 assert.deepEqual(at('host-without-either-cohost').expectedStructuralMatch,{dao_hoa:false,hong_loan:false});
 assert.equal(at('dao-pair-outside-menh').observed.namedStarBranches.thien_khong,at('dao-pair-outside-menh').observed.namedStarBranches.dao_hoa);
 assert.notEqual(at('dao-pair-outside-menh').observed.menhBranch,at('dao-pair-outside-menh').observed.namedStarBranches.thien_khong);
 assert.equal(at('dao-female-positive').input.gender,-1);assert.equal(at('dao-female-positive').expectedSourceConjunction.dao_hoa,'TRUE');
 assert.equal(at('uncertain-nominal-hong-positive').expectedStructuralMatch.hong_loan,true);assert.equal(at('uncertain-nominal-hong-positive').expectedSourceConjunction.hong_loan,'NOT_EVALUABLE');
 assert(observations.every(o=>o.class==='ENGINE_CAST'&&o.actualInterpretationEvaluation==='NOT_IMPLEMENTED'));
});
