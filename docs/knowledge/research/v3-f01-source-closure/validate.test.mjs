import test from 'node:test';
import assert from 'node:assert/strict';
import {anchors,monthFor,quyCandidates,boundaryControl,napAm,grade,bindWitness,bindQuy} from './derive.mjs';
import {pointer} from './common.mjs';
import {local} from './common.mjs';
import {checkQ1Controls,checkQ2,checkQ3,checkConsumers,checkContract,checkGates,checkGradeObservation} from './validate.mjs';
import {compareNames,build} from './build.mjs';

test('inclusive reverse count leaves T1 retreat unresolved',()=>{
 const x=quyCandidates(4,12,'T1_TANBIEN');
 assert.deepEqual(x,{endpoint:5,retrace:6,absoluteBackward:4,status:'SOURCE_AMBIGUOUS'});
 assert.notEqual(x.retrace,x.absoluteBackward);
 assert.throws(()=>quyCandidates(4,12,'MODERN_SETUP'),/SOURCE_AMBIGUOUS/);
 assert.throws(()=>quyCandidates(undefined,12,'T1_TANBIEN'),/INPUT_NOT_EVALUABLE/);
 assert.notDeepEqual(quyCandidates(8,12,'T1_TANBIEN'),x); // Synthetic branch inversion.
});
test('conditional boundary controls reproduce independent anchors',()=>{
 const controls=local('q2-controls.json').controls;
 for(const c of controls)assert.deepEqual(boundaryControl(c),c.expected,c.id);
 const c=controls.find(c=>c.id==='Q2-LEAP15-STAYS');
 for(const x of [{...c,effectiveMonth:null},{...c,hourBranchIndex:null},{...c,calendarProfile:'CHINESE'},{...c,sourceProfile:'T1_ANCHORS_CONDITIONAL_PRODUCT_DAY15_POLICY'}])assert.throws(()=>boundaryControl(x),/INPUT_NOT_EVALUABLE|SOURCE_AMBIGUOUS/);
 const inverted={...controls[0],hourBranchIndex:9};assert.notDeepEqual(boundaryControl(inverted),controls[0].expected);
});
test('natal comparisons require source, calendar, identity and chart revision',()=>{
 const c=local('q2-controls.json').controls[0],ctx={sourceProfile:c.sourceProfile,calendarProfile:c.calendarProfile,chartRevision:'2e6c5801e6eeef5ca7dd218f2ed0cdaf920614d9',observationBaseline:'7f5da6802fa8d1602e6006d824ef8b02e644fe45',solar:c.solar,clock:c.clock,lunar:c.lunar,hourBranchIndex:c.hourBranchIndex};
 assert.deepEqual(bindWitness(c,ctx),c.expected);
 for(const mutation of [{sourceProfile:'other'},{calendarProfile:'other'},{chartRevision:'other'},{lunar:{...c.lunar,day:15}},{hourBranchIndex:null}])assert.throws(()=>bindWitness(c,{...ctx,...mutation}),/INPUT_NOT_EVALUABLE|SOURCE_AMBIGUOUS/);
 const q=local('q1-controls.json').controls[0],qc={sourceProfile:'T1_TANBIEN',calendarProfile:'b3-vietnamese-utc7/v1',chartRevision:ctx.chartRevision,observationBaseline:ctx.observationBaseline,solar:q.operands.solar,civilHour:q.operands.civilHour,hourIndex:q.operands.hourIndex,lunarDay:q.operands.lunarDay};
 assert.equal(bindQuy(q,qc).status,'SOURCE_AMBIGUOUS');
 for(const mutation of [{sourceProfile:'MODERN_SETUP'},{calendarProfile:'other'},{chartRevision:'other'},{lunarDay:17},{hourIndex:null}])assert.throws(()=>bindQuy(q,{...qc,...mutation}),/INPUT_NOT_EVALUABLE|SOURCE_AMBIGUOUS/);
});
test('leap day 15 depends on selected calendar convention',()=>{
 for(const [day,b3,other] of [[14,2,2],[15,3,2],[16,3,3]]){
  const l={month:2,day,leap:true};
  assert.equal(monthFor(l,'B3_DECLARED_DAY15'),b3);
  assert.equal(monthFor(l,'IZTRO_AFTER15'),other);
 }
 assert.throws(()=>monthFor({month:2,day:15,leap:true},'UNKNOWN'),/calendar_profile/);
 assert.throws(()=>monthFor({month:2,day:15},'B3_DECLARED_DAY15'),/INPUT_NOT_EVALUABLE/);
 assert.deepEqual(anchors({month:2,day:15,leap:true},0,'B3_DECLARED_DAY15'),{menh:4,than:4});
 assert.deepEqual(anchors({month:2,day:15,leap:true},0,'IZTRO_AFTER15'),{menh:3,than:3});
 assert.throws(()=>anchors({month:2,day:15,leap:true},12,'B3_DECLARED_DAY15'),/INPUT_NOT_EVALUABLE/);
});
test('structured pointers reject absent and unsafe paths',()=>{
 assert.equal(pointer({a:[{id:'x'}]},'/a/0/id'),'x');
 assert.throws(()=>pointer({},'/a'),/POINTER/);
 assert.throws(()=>pointer({},'/__proto__'),/POINTER/);
});
test('source names require the complete sexagenary identity and source profile',()=>{
 const s=local('q3-sources.json');
 for(const c of local('q3-controls.json').sourceOnlyControls){
  if(['FULL_NAME','IDENTITY'].includes(c.kind)){
   const r=napAm(s.napAmRows,c.input,c.sourceProfile);
   assert.equal(r.fullName,c.expected.fullName);
   if(c.expected.rawPair)assert.equal(r.rawPair,c.expected.rawPair);
   if(c.expected.candidateResult)assert.notEqual(c.input.candidateFullName,r.fullName);
  }else {const r=grade(s.grades,c.input,c.sourceProfile);assert.equal(r.gradeLabel,c.expected.gradeLabel);assert.equal(r.predicateEligible,false);}
 }
 assert.throws(()=>napAm(s.napAmRows,{can:'Giáp'},'Q3-T1-NAPAM'),/INPUT_NOT_EVALUABLE/);
 assert.throws(()=>napAm(s.napAmRows,{can:'Giáp',chi:'Sửu'},'Q3-T1-NAPAM'),/INPUT_NOT_EVALUABLE/);
 assert.throws(()=>napAm(s.napAmRows,{can:'Giáp',chi:'Tý'},'ENGINE'),/SOURCE_AMBIGUOUS/);
 assert.throws(()=>grade(s.grades,{starId:'van_xuong',branch:'Thìn'},'ENGINE'),/SOURCE_AMBIGUOUS/);
});
test('source spans and hashes are binding',()=>{
 checkContract();checkQ1Controls();checkQ2();checkQ3();checkConsumers(local('q6-consumers.json'));checkGates();
 const s=local('q2-sources.json');s.sources[0].originalText='ALTERED SOURCE SPAN';assert.throws(()=>checkQ2(s),/SOURCE_SPAN/);
 const h=local('q2-sources.json');h.sources[0].sha256='0'.repeat(64);assert.throws(()=>checkQ2(h),/SOURCE_HASH/);
 const e=local('q3-sources.json');e.sources[0].sha256='0'.repeat(64);assert.throws(()=>checkQ3(e),/SOURCE_HASH/);
 const contract=local('authored-contract.json');contract.files['q1-controls.json']='0'.repeat(64);assert.throws(()=>checkContract(contract),/AUTHORED_CONTRACT/);
 const forged=local('q5-gates.json');forged.overallStatus='COMPLETE';assert.throws(()=>checkGates(local('q4-attempts.json'),forged));
});
test('observations cannot repair source identity or substitute element for full name',()=>{
 const source=local('q3-sources.json'),obs=local('engine-nap-am-observed.json'),out=compareNames(source,obs);
 assert.deepEqual(out.counts,{EXACT_CASEFOLD_MATCH:47,SOURCE_VARIANT_UNRESOLVED:10,SOURCE_AMBIGUOUS:3});
 assert.equal(out.rows[22].comparison,'SOURCE_AMBIGUOUS');
 const altered=structuredClone(obs);altered.entries[0].branch=1;assert.throws(()=>compareNames(source,altered),/INCOMPATIBLE_CHART_REVISION_OR_IDENTITY/);
 const reclass=structuredClone(obs);reclass.evidenceClass='SOURCE_ONLY';assert.throws(()=>compareNames(source,reclass),/OBSERVATION_CLASS/);
 const revision=structuredClone(obs);revision.captureCommit='0'.repeat(40);assert.throws(()=>compareNames(source,revision),/INCOMPATIBLE_CHART_REVISION/);
 build(true);
});
test('grade diagnostics cannot invent cells, identities, marks or authority',()=>{
 const original=local('evidence/q3-comparison.json');checkGradeObservation(original);
 for(const mutate of [x=>x.gradeCellComparison[0].engineMark='H',x=>x.gradeCellComparison[0].branch='Dần',x=>x.ref001GradesReusedObservation[0].starId='hoa_ky',x=>x.ref001GradesReusedObservation[0].sourceGrade='Đắc địa',x=>x.gradeSummary.unassertedCells=0,x=>x.ref001GradesReusedObservation[0].predicateEligible=true]){const x=structuredClone(original);mutate(x);assert.throws(()=>checkGradeObservation(x));}
});
