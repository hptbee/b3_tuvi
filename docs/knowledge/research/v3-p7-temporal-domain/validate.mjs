import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {local,checkPins,checkSources,sourceText,sha,json} from './common.mjs';
import {checkSemanticContracts} from './semantic-contract.mjs';
import {generate,build} from './build.mjs';
const knownSources=new Set(['SOFTWARE_MAJOR_PIN','SOFTWARE_MINOR_PIN']);
const ready=['P7-T01','P7-T05'];
const ops={all:1,any:1,same_branch:0,none_stated:0,unresolved:0,absent_set:0,annual_star_at:0,function_mapping:0};
export function validate({governance=local('governance.authored.json'),sources=local('sources.authored.json'),units=local('units.authored.json'),profiles=local('profiles.authored.json'),capabilities=local('capabilities.authored.json')}={}){
 checkPins();checkSources(sources);checkSemanticContracts(profiles,units);assert.equal(governance.baseline,'530994c35e74dcaec4709ac518e539fcd2c4f384');assert.equal(governance.method,'NONE');assert.equal(governance.publication,'WITHHELD');assert.equal(governance.executionAuthorization,'NONE');assert.deepEqual(governance.ownerDecisions,{'D-1':'OPEN','D-3':'OPEN','D-7':'OPEN'});assert.equal(governance.sourceAuthentication,'UNRESOLVED');assert.equal(governance.expertApproval,'NONE');
 const sourceMap=new Map(sources.map(s=>[s.id,s]));const evidence=e=>{assert.ok(Array.isArray(e)&&e.length);e.forEach(id=>assert.ok(sourceMap.has(id)||knownSources.has(id),'unknown evidence '+id));};
 assert.equal(new Set(profiles.map(p=>p.id)).size,9);for(const p of profiles)evidence(p.evidence);
 assert.deepEqual(units.map(u=>u.id),['P7-T01','P7-T02','P7-T03','P7-T04-HUA','P7-T05']);assert.equal(units.length,5);assert.equal(new Set(units.map(u=>u.id)).size,5);assert.deepEqual(units.filter(u=>u.readiness.predicate==='PREDICATE_READY').map(u=>u.id),ready);
 const walk=(n,side)=>{assert.ok(n&&Object.hasOwn(ops,n.op),'unknown predicate');assert.ok(['SOURCE_STATED','PROJECT_CONVENTION','SCHOOL_RULE','RESEARCH_UNRESOLVED'].includes(n.origin));evidence(n.evidence);if(ops[n.op]){assert.ok(Array.isArray(n.items)&&n.items.length>0);n.items.forEach(c=>walk(c,side));}else assert.equal(n.items,undefined);if(n.op==='unresolved'){assert.equal(n.origin,'RESEARCH_UNRESOLVED');assert.ok(n.operand);}if(n.op==='none_stated')assert.equal(side,'exclusion');};
 const normalized=s=>s.replace(/\s+/gu,'');
 for(const u of units){assert.equal(u.scope,'TEMPORAL_RESEARCH_CANDIDATE');evidence(u.sourceRefs);assert.equal(u.executionAuthorization,'NONE');assert.equal(u.readiness.source,'SOURCE_CANDIDATE');assert.equal(u.readiness.profile,'PROFILE_DEPENDENT');assert.equal(u.readiness.owner,'OWNER_DECISION_BLOCKED');assert.equal(u.readiness.publication,'WITHHELD');assert.equal(u.readiness.runtime,'NOT_IMPLEMENTED');assert.ok(u.ownerDependencies.includes('D-7'));assert.ok(u.sourceRefs.some(id=>normalized(sourceText(sourceMap.get(id))).includes(normalized(u.quote))),'quote not in cited primary span '+u.id);assert.ok(u.vietnameseGloss&&u.operands.length&&u.alternatives.length&&u.relations.length);assert.ok(u.anchors&&u.witnessRequirements.positive&&u.witnessRequirements.negative&&u.witnessRequirements.unresolved);u.profiles.forEach(p=>assert.ok(profiles.some(a=>a.id===p)));walk(u.condition,'condition');walk(u.exclusion,'exclusion');if(ready.includes(u.id))assert.equal(u.blockers.length,0);else{assert.equal(u.readiness.predicate,'BLOCKED');assert.ok(u.blockers.length);}}
 const t01=units.find(u=>u.id==='P7-T01');assert.equal(t01.condition.op,'same_branch');assert.equal(t01.condition.left,'period.luu_thai_tue.branch');assert.equal(t01.condition.right,'natal.menh.branch');assert.equal(t01.polarity,'MIXED_EMPHASIS');
 const t05=units.find(u=>u.id==='P7-T05');assert.equal(t05.condition.items[0].star,'luu_thien_ma');assert.equal(t05.condition.items[0].placementProfile,'P7-C-T1-ANNUAL');assert.equal(t05.polarity,'NEUTRAL_MOVEMENT');
 const classical=profiles.find(p=>p.id==='P7-C-CLASSICAL'),modern=profiles.find(p=>p.id==='P7-C-IZTRO');assert.equal(classical.anchorOffset,1);assert.equal(modern.anchorOffset,0);assert.equal(modern.runtimeId,'iztro-pinned-menh-cuc-decadal');
 assert.equal(capabilities.length,13);for(const c of capabilities){for(const k of ['sourceRuleLocated','formulaDefined','profileSelection','requiredChartFacts','independentWitnesses','interpretationLocated','conditionTree','runtimeStatus','ownerDependencies','publication'])assert.ok(Object.hasOwn(c,k));assert.equal(c.publication,'WITHHELD');}
 validateReceipts();
 return {candidates:units.length,predicateReady:ready.length,executable:0,released:0};
}
export function validateReceipts({observation=local('evidence/runtime-observed.json'),receipt=local('evidence/t1-acquisition.json')}={}){
 const d=build();assert.equal(observation.evidenceClass,'ENGINE_CAST');assert.equal(observation.baseline,d.governance.baseline);assert.equal(observation.interpretationReviewed,false);assert.equal(observation.publicRelease,false);assert.equal(observation.expectedArtifactSha256,sha(json(d)));
 const expected=[];const add=(id,kind,observed)=>expected.push({id,kind,observed,comparison:'MATCH'});
 for(const r of d.major){add(r.fixtureId+'@'+r.nominalAge,'classical_branch',r.classicalBranch);add(r.fixtureId+'@'+r.nominalAge,'modern_branch',r.modernBranch);}
 for(const r of d.minor)add(r.fixtureId+'@'+r.age,'minor_branch',r.branch);
 add('REF001','engine_menh_observation',d.natal.find(f=>f.id==='REF001').menh);
 for(const r of d.views)add(r.id,'dated_year_branch',r.yearBranch);
 add('MISSING_YEAR','pointer_guard','MISSING_VIEW_YEAR_IDENTITY');assert.deepEqual(observation.rows,expected);
 assert.equal(receipt.pdfSha256,'941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');assert.equal(receipt.editionId,'tan-bien-retypeset-277-cover-1956');assert.deepEqual(receipt.pages,[268,269]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){console.log(JSON.stringify(validate()));generate(true);}
