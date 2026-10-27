import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {HERE,local,file,read,sourceText,sha,json,pointer} from './common.mjs';
import {build,generate,nodes} from './build.mjs';
export function checkAuthored(name,value){const c=local('review-contract.json'),names={'clauses.authored.json':'clauses','sources.authored.json':'sources','fixtures.authored.json':'fixtures','governance.authored.json':'governance','evidence/acquisition.json':'acquisition'};assert.equal(sha(json(value)),c[names[name]+'Sha256'],'REVIEW_TARGET_CHANGED '+name);}
export function checkSources(s=local('sources.authored.json')){
 checkAuthored('sources.authored.json',s);assert.equal(s.length,10);assert.equal(new Set(s.map(x=>x.id)).size,s.length);
 for(const x of s){assert.equal(sha(sourceText(x)),x.lfSha256,'SOURCE_SPAN '+x.id);assert.equal(x.authentication,'UNRESOLVED');assert.equal(x.rights,'UNRESOLVED');assert.ok(['T1_TANBIEN','QING_IZTRO'].includes(x.family));}
 return s;
}
export function checkClauses(us=local('clauses.authored.json')){
 checkAuthored('clauses.authored.json',us);const sources=checkSources(),sm=new Map(sources.map(s=>[s.id,s]));
 assert.deepEqual(us.map(u=>u.id),['J-BODY-01','J-BODY-02','J-DI','J-SPOUSE-MARKER','J-TAI-QUALITY','J-TAI-TRADE','J-TAI-LUU-KIEP','J-QUAN-MALE','J-QUAN-FEMALE','J-PHUC-GOOD','J-PHUC-BAD','J-CSI07']);
 for(const u of us){assert.equal(u.version,1);assert.equal(u.execution,'EXECUTION_NOT_AUTHORIZED');assert.equal(u.publication,'WITHHELD');assert.equal(u.sourceFidelity,'NOT_REVIEWED');assert.equal(u.readiness.predicate,'PREDICATE_BLOCKED');assert.equal(u.readiness.source,'SOURCE_AMBIGUOUS');assert.equal(u.method,'NONE');
 const primary=sm.get(u.binding.primary);assert.ok(primary);assert.ok(sourceText(primary).replace(/\s+/gu,'').includes(u.statement.original.replace(/\s+/gu,'')),'SOURCE_QUOTATION '+u.id);assert.ok(u.statement.vietnameseGloss);
 assert.deepEqual(Object.keys(u.binding.sourceRoles),u.binding.sourceRefs);assert.equal(u.binding.sourceRoles[u.binding.primary],'primary');
 for(const n of [...nodes(u.condition),...nodes(u.exclusion)]){assert.ok(n.evidence.length);assert.ok(['SOURCE_STATED','SCHOOL_RULE','PROJECT_CONVENTION','EDITORIAL_SPLIT','RESEARCH_UNRESOLVED'].includes(n.origin));for(const ref of n.evidence){assert.ok(u.binding.sourceRefs.includes(ref),'NODE_OUTSIDE_BINDING');assert.equal(sm.get(ref).family,u.binding.family,'CROSS_FAMILY_NODE');}}
 assert.ok(u.blockers.length&&u.ownerDependencies.length);
 }
 const csi=us.at(-1),orig=pointer(read(csi.originalUnitRef.path),csi.originalUnitRef.pointer);assert.equal(orig.unitId,csi.lineage[0]);assert.equal(sha(JSON.stringify(orig)),csi.originalUnitRef.sha256);assert.deepEqual(orig.condition.items[1].branchIds,csi.condition.items[1].branchIds1);assert.deepEqual(orig.condition.items[0].starIds,csi.condition.items[0].starIds);assert.equal(orig.exclusion,null);assert.equal(csi.condition.items[2].prospectiveNode,'condition:$.items[2]');assert.equal(csi.condition.items[2].origin,'RESEARCH_UNRESOLVED');assert.deepEqual(csi.condition.evidence,['J-Q-CSICONTEXT']);
 const body2=us[1];assert.equal(body2.exclusion.op,'or');assert.equal(body2.exclusion.effect,'MITIGATION_ATTACHMENT_UNRESOLVED_NOT_CANONICAL_EXCLUDED');assert.equal(body2.exclusion.items[0].operand,'TUAN_TRIET_COMMA_AND_OR');assert.deepEqual(body2.condition.items[1].branchIndex0,[1,4,7,10]);
 return us;
}
export function validate(){
 const pins=local('input-pins.json');assert.equal(new Set(pins.map(p=>p.path)).size,pins.length);for(const p of pins)assert.equal(sha(file(p.path)),p.lfSha256,'INPUT_PIN '+p.path);
 checkClauses();for(const n of ['fixtures.authored.json','governance.authored.json','evidence/acquisition.json'])checkAuthored(n,local(n));
 const g=local('governance.authored.json');assert.equal(g.baseline,'f1dcc3f06a72136f22c5dd73f13643830f44c32a');assert.equal(g.executionAuthorization,'NONE');assert.equal(g.registeredEditorialReview,'NOT_PERFORMED');
 const r=local('evidence/acquisition.json');assert.equal(r.pdfSha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');assert.equal(r.qingSha256,'438d8a20c62e9e27168f5b7e2f969d6ea196ce2b83732b8679ab14644118443a');assert.equal(r.originalScanAttempt.httpStatus,403);assert.equal(r.visualInspection.historicalScanVerified,false);
 build(true);const d=generate();assert.deepEqual(d.counts,{investigatedClauses:12,predicateReadyUnits:0,newExecutableUnits:0,newReleasedUnits:0,realInputs:4,baseProbes:3,sourceRecords:10});
 assert.ok(d.fixtures.every(f=>!f.interpretationPositive&&f.evidenceClass==='SOURCE_RULE_DERIVED'));
 const get=(id,fid)=>d.baseMatrix.find(m=>m.id===id).cells.find(c=>c.fixtureId===fid);
 for(const[id,fid]of [['J-BODY-01','J-MOON-BASE'],['J-BODY-02','J-BODY02-BASE'],['J-CSI07','J-CSI-BASE']]){assert.equal(get(id,fid).base,'MATCH');assert.equal(get(id,fid).candidate,'UNRESOLVED');assert.equal(get(id,'REF001').base,'NO_MATCH');assert.equal(get(id,'REF001').candidate,'DOES_NOT_APPLY');assert.equal(get(id,'REF001').maskedUnresolved,true);}
 assert.equal(d.syntheticControls[0].candidate,'DOES_NOT_APPLY');assert.equal(d.syntheticControls[1].actualUnknown,'UNRESOLVED');assert.equal(d.semanticNegativeRealWitness,'BLOCKED_UNDEFINED_GATE_NOT_AN_ABSENCE_CLAIM');
 return d.counts;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)console.log(json(validate()));
