import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {HERE,local,file,bytes,sha,pointer} from './common.mjs';
import {boundaryControl,napAm,quyCandidates,mod} from './derive.mjs';
import {build} from './build.mjs';
const prefix='docs/knowledge/research/v3-f01-source-closure/';
export function checkSource(s,base=''){
 const path=base+s.path,text=file(path);
 assert.equal(sha(text),s.sha256,'SOURCE_HASH:'+s.id);
 if(s.originalText)assert.ok(text.includes(s.originalText),'SOURCE_SPAN:'+s.id);
}
export function checkQ2(s=local('q2-sources.json'),c=local('q2-controls.json')){
 assert.equal(new Set(s.sources.map(x=>x.id)).size,s.sources.length);
 for(const x of s.sources)checkSource(x);
 assert.equal(sha(file(c.calendarReuse.path)),c.calendarReuse.sha256,'CALENDAR_PIN');
 assert.equal(c.evidenceClass,'SOURCE_ONLY_CONDITIONAL_PARTIAL');
 assert.equal(c.fullGoldenStatus,'NOT_VERIFIED');
 for(const x of c.controls){assert.equal(x.fullGolden,false);assert.deepEqual(boundaryControl(x),x.expected,x.id);}
}
export function checkQ1Controls(c=local('q1-controls.json')){
 assert.equal(c.readiness,'SOURCE_AMBIGUOUS_NOT_VERIFIED');
 for(const x of c.controls.filter(x=>x.kind!=='SOURCE_DIAGRAM_CONTROL')){
  const h=x.operands.hourIndex,d=x.operands.lunarDay;
  assert.ok(Number.isInteger(h)&&h>=0&&h<12,'INPUT_NOT_EVALUABLE:hour');
  const k=mod(4+h),r=quyCandidates(k,d,'T1_TANBIEN'),e=x.expected;
  assert.equal(e.khuc,k);assert.equal(e.reverseEndpoint,r.endpoint);assert.equal(e.T1_RETRACE_CANDIDATE,r.retrace);assert.equal(e.T1_ABSOLUTE_BACKWARD_CANDIDATE,r.absoluteBackward);assert.equal(e.MODERN_FORWARD_REUSED,mod(k+d-2));assert.equal(e.thien_quy,null);
 }
 assert.equal(sha(file(c.engineComparison.path)),c.engineComparison.sha256,'REUSED_OBSERVATION_PIN');
}
export function checkQ1Sources(s=local('q1-sources.json')){
 assert.equal(s.readiness,'SOURCE_AMBIGUOUS_NOT_VERIFIED');assert.equal(s.uniquePlacementCoverageDelta,0);
 for(const item of [...s.sources,...s.searches])for(const a of [item.artifact,item.image,item.metadata,...(item.relatedArtifacts||[])]){
  if(!a?.path||!a.sha256)continue;
  const path=a.path.startsWith('docs/')?a.path:prefix+a.path;
  assert.equal(sha(bytes(path)),a.sha256,'SOURCE_HASH:'+item.id);
  if(a.spanSha256){const lines=file(path).split('\n');assert.equal(sha(lines.slice(a.lineStart-1,a.lineEnd).join('\n')),a.spanSha256,'SOURCE_SPAN:'+item.id);}
 }
}
export function checkQ3(s=local('q3-sources.json')){
 for(const x of s.sources)checkSource(x,prefix);
 assert.equal(s.napAmRows.length,60);assert.equal(new Set(s.napAmRows.map(r=>r.cycleIndex)).size,60);
 const sourceLines=file(prefix+s.sources.find(x=>x.id==='Q3-T1-NAPAM').path).split('\n').map(l=>l.trim().replace(/\s+/gu,' '));
 for(const row of s.napAmRows){assert.equal(napAm(s.napAmRows,row,'Q3-T1-NAPAM'),row);assert.ok(row.fullName&&row.rawPair&&row.element);assert.ok(sourceLines.some(line=>line.includes(row.rawPair+' '+row.fullName)),'SOURCE_NAME_ROW:'+row.cycleIndex);}
 assert.deepEqual(s.napAmRows.filter(r=>r.status==='SOURCE_AMBIGUOUS').map(r=>r.cycleIndex),[22,55,56]);
 assert.equal(s.grades.length,8);assert.equal(new Set(s.grades.map(g=>g.starId)).size,8);assert.ok(s.grades.every(g=>g.predicateApproval===false));
}
export function checkConsumers(s){for(const p of s.pins)assert.equal(sha(file(p.path)),p.sha256,'CONSUMER_PIN:'+p.path);for(const c of s.consumers){assert.ok(s.pins.some(p=>p.path===c.path),'UNPINNED_CONSUMER');if(c.pointer?.startsWith('/'))pointer(JSON.parse(file(c.path)),c.pointer);}}
export function checkGates(q4=local('q4-attempts.json'),q5=local('q5-gates.json')){
 assert.equal(q4.status,'UNRESOLVED_SOURCE_AUTHORITY');assert.ok(q4.attempts.every(a=>a.newIndependentEvidence===false));assert.equal(q4.ownerDecision.selectedOption,null);
 assert.equal(q5.overallStatus,'PARTIAL_NOT_COMPLETE');assert.equal(q5.noCombinedPercentage,true);assert.equal(q5.coverage.verifiedUniqueInstances,96);assert.equal(q5.coverage.totalUniqueInstances,97);assert.deepEqual(q5.coverage.pending,['thien_quy']);
 assert.equal(new Set(q5.gates.map(g=>g.id)).size,q5.gates.length);assert.ok(q5.gates.every(g=>q5.statusVocabulary.includes(g.status)));
}
export function checkGradeObservation(o=local('evidence/q3-comparison.json'),s=local('q3-sources.json')){
 for(const p of o.pins)assert.equal(sha(bytes(p.path)),p.sha256,'OBSERVATION_PIN:'+p.path);
 assert.equal(o.observationRepositoryHead,'23fa836f50cee42820526c1bd011b536753ed4bd','INCOMPATIBLE_CHART_REVISION');
 const map=JSON.parse(file('backend/src/data/starStatus.json')),branches=['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
 const expected=s.grades.flatMap(g=>g.branches.map(branch=>({g,branch})));
 assert.equal(o.gradeCellComparison.length,expected.length);assert.equal(expected.length,18);
 for(const {g,branch} of expected){const rows=o.gradeCellComparison.filter(x=>x.starId===g.starId&&x.branch===branch);assert.equal(rows.length,1);const x=rows[0],mark=map[g.displayName]?.[branches.indexOf(branch)+1];assert.equal(x.sourceGrade,g.gradeLabel);assert.equal(x.sourceId,g.sourceId);assert.equal(x.engineMark,mark);assert.equal(x.status,mark==='Đ'?'SOURCE_PROFILE_MATCH_DISPLAY_DIAGNOSTIC':'SOURCE_PROFILE_CONFLICT_DISPLAY_DIAGNOSTIC');}
 const matches=o.gradeCellComparison.filter(x=>x.status==='SOURCE_PROFILE_MATCH_DISPLAY_DIAGNOSTIC').length;
 const summary=o.gradeSummary;assert.equal(summary.explicitCells,expected.length);assert.equal(summary.matchingCells,matches);assert.equal(summary.conflictingCells,expected.length-matches);assert.equal(summary.unassertedCells,s.grades.length*12-expected.length);assert.equal(summary.completeTablesStillUNSOURCED,s.grades.length);
 const prior=JSON.parse(file('docs/knowledge/research/v3-f01-independent-placement-audit/evidence/engine-observed.json')).fixtures.find(f=>f.fixtureId==='REF001');
 assert.equal(o.ref001GradesReusedObservation.length,s.grades.length);
 for(const g of s.grades){const cells=prior.palaces.flatMap(p=>p.stars.filter(x=>x.id===g.starId).map(x=>({branch:p.branch,grade:x.grade})));assert.equal(cells.length,1);const rows=o.ref001GradesReusedObservation.filter(x=>x.starId===g.starId);assert.equal(rows.length,1);const row=rows[0],branch=branches[cells[0].branch],supported=g.branches.includes(branch);assert.equal(row.branch,branch);assert.equal(row.engineMark,cells[0].grade);assert.equal(row.sourceId,g.sourceId);assert.equal(row.sourceGrade,supported?g.gradeLabel:null);assert.equal(row.status,!supported?'UNSOURCED':row.engineMark==='Đ'?'SOURCE_PROFILE_MATCH_DISPLAY_DIAGNOSTIC':'SOURCE_PROFILE_CONFLICT_DISPLAY_DIAGNOSTIC');assert.equal(row.fullTableAuthority,'UNSOURCED');assert.equal(row.predicateEligible,false);}
 const refMatches=o.ref001GradesReusedObservation.filter(r=>r.status==='SOURCE_PROFILE_MATCH_DISPLAY_DIAGNOSTIC').length;
 assert.equal(summary.ref001ShownGradesSourceMatched,refMatches);assert.equal(summary.ref001ShownGradesUNSOURCED,o.ref001GradesReusedObservation.filter(r=>r.status==='UNSOURCED').length);assert.equal(sha(bytes(prefix+o.consumerScan.path)),o.consumerScan.sha256,'CONSUMER_SCAN_PIN');
}
export function checkContract(contract=local('authored-contract.json')){
 for(const [name,digest] of Object.entries(contract.files))assert.equal(sha(bytes(prefix+name)),digest,'AUTHORED_CONTRACT:'+name);
 assert.equal(sha(bytes(contract.observedMap.path)),contract.observedMap.sha256,'INCOMPATIBLE_ENGINE_REVISION');
 const observation=local('engine-nap-am-observed.json');assert.equal(observation.sha256,contract.observedMap.sha256,'INCOMPATIBLE_ENGINE_REVISION');
}
export function validate(){checkContract();checkQ1Controls();checkQ1Sources();checkQ2();checkQ3();checkConsumers(local('q6-consumers.json'));checkGates();checkGradeObservation();build(true);return 'SOURCE_CONTROLS_VALID';}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log(validate());
