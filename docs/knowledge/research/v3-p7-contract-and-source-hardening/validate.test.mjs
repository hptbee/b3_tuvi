import test from'node:test';import assert from'node:assert/strict';import{local}from'./common.mjs';import{build,generate,checkSources}from'./build.mjs';import{validate,validateBundle,missingInputs,checkAjvReceipt}from'./validate.mjs';import{schemaCheck,inspectSchema}from'./schema-check.mjs';
test('deterministic source-pinned successor and schema proposals',()=>{assert.equal(validate().schemaProposals,6);assert.deepEqual(generate(true),generate(true));});
const mutations=[
 ['wrong chart reference',r=>r[1].contextId='different'],['wrong source profile',r=>r[1].sourceProfileId='T1_TANBIEN'],['wrong calculation profile',r=>r[1].calculationProfileId='modern_default'],['wrong period layer',r=>r[1].periodKind='ANNUAL_STAR'],['lost T05 function node',r=>r[4].condition.items.pop()],['T05 period instead of natal anchor',r=>r[4].condition.items[0].anchor.kind='PERIOD_POINTER_BRANCH'],['natal Mã substituted',r=>r[3].starInstances[0].originLayer='NATAL'],['wrong annual instance',r=>r[4].condition.items[0].instanceId='natal:thien_ma'],['implicit driving birth stem',r=>r[3].starInstances[0].placementDriver='VIEWING_STEM'],['lost node origin',r=>delete r[4].condition.items[1].origin],['lost node evidence',r=>r[1].condition.evidence=[]],['invented node evidence',r=>r[1].condition.evidence=['MADE_UP']],['favourable T01 prediction',r=>r[1].statement.valence='FAVOURABLE'],['favourable T05 judgment',r=>r[4].statement.claimKind='ANNUAL_GOOD_FORTUNE'],['owner activation',r=>r[0].proposalStatus='ADOPTED'],['execution promotion',r=>r[1].executionAuthorization='EXECUTABLE'],['publication promotion',r=>r[2].publication.permission='RELEASED'],['collapsed NOT_EVALUABLE',r=>r[2].applicability.result='UNRESOLVED'],['fake research approval',r=>r[1].sourceFidelity='AI_REVIEW_PASS'],['star origin wrong context',r=>r[3].starInstances[0].contextId='another'],['extra prediction field',r=>r[1].prediction='good year'],['missing counterfactual',r=>r[4].counterfactuals=[]],['native evidence promoted',r=>r[3].evidenceStatus='SUPPORTED_WITH_CONVENTION']];
for(const[label,mutate]of mutations)test('reject '+label,()=>{const r=build().proposals;mutate(r);assert.throws(()=>validateBundle(r));});
test('missing age is required only for age-driven layer',()=>{const c=build().proposals[0];c.period.nominalAge=null;assert.deepEqual(missingInputs(c),[]);c.period.kind='DAI_HAN';assert.deepEqual(missingInputs(c),['NOMINAL_AGE']);});
test('missing viewing year stays structurally valid, preparation unavailable',()=>{const c=build().proposals[0];c.period.yearBranch=null;c.period.physicalBranch=null;assert.ok(schemaCheck(c,local('temporal-proposal.schema.json')));assert.deepEqual(missingInputs(c),['VIEW_YEAR_IDENTITY']);});
test('undefined source meaning is an explicit node, not a false predicate',()=>{const s=local('temporal-proposal.schema.json'),n={path:'$.condition',origin:'RESEARCH_UNRESOLVED',evidence:['Q-HUAJI'],op:'unresolved',operand:'FENG_ZONE',reasonCode:'SOURCE_SILENT',blocker:'G-T04'};assert.ok(schemaCheck(n,{$defs:s.$defs,$ref:'#/$defs/node'}));n.origin='';assert.throws(()=>schemaCheck(n,{$defs:s.$defs,$ref:'#/$defs/node'}));});
test('profile mismatch control never substitutes school',()=>{const r=build().proposals;r[0].calculationProfileId='iztro-pinned-menh-cuc-decadal';assert.throws(()=>validateBundle(r));});
test('real input discriminates T01 on second natal and T05 annual palace change',()=>{const d=build();assert.deepEqual(d.newViews.map(v=>v.yearBranch),[2,3,5]);assert.equal(d.newViews[2].maBranch,11);assert.equal(d.newViews[2].oldSelectionResult,'NO_MATCH');assert.equal(d.newViews[2].newSelectionResult,'MATCH');assert.ok(d.newViews.every(v=>v.evidenceClass==='SOURCE_RULE_DERIVED'));});
test('all old nine inputs reused, no invented leap golden or fresh image transcription',()=>{const d=build();assert.equal(d.inheritedCoverage.natalInputs,9);assert.ok(d.imageStatus.every(i=>i.status==='BLOCKED_IMAGE_ACCESS'));assert.equal(local('fixtures.authored.json').leap.includes('BLOCKED'),true);});
test('unknown schema keyword fails closed',()=>assert.throws(()=>inspectSchema({type:'object',pretendToValidate:true})));
test('schema rejects wrong types, branch range and unknown fields',()=>{for(const b of [-1,12,'2']){const r=build().proposals;r[0].natal.menhBranch=b;assert.throws(()=>validateBundle(r));}});
test('source checks replay inherited and new spans',()=>assert.doesNotThrow(checkSources));
test('publication and applicability stay independent in schema',()=>{const s=local('temporal-proposal.schema.json'),r=build().proposals[2];for(const result of s.$defs.applicability.properties.result.enum){r.applicability.result=result;assert.ok(schemaCheck(r,s));assert.equal(r.publication.permission,'WITHHELD');}});

for(const[label,mutate]of [
 ['missing counterfactual target',r=>r[4].counterfactuals[0].nodePath='$.missing'],
 ['invented recorded alternative',r=>r[4].counterfactuals[0].admissibility='RECORDED_READING'],
 ['changed node path',r=>r[4].condition.items[0].path='$.other'],
 ['duplicate node path',r=>r[4].condition.items[1].path=r[4].condition.items[0].path],
 ['unrelated existing evidence',r=>r[1].condition.evidence=['Q-HUAJI']],
 ['unknown context source',r=>r[0].sourceRefs=['NONEXISTENT']],
 ['wrong profile evidence digest',r=>r[0].profileEvidenceDigest='0'.repeat(64)],
 ['wrong annual instance source',r=>r[3].starInstances[0].sourceRefs=['Q-HUAJI']],
 ['duplicate cohort replacing T05',r=>{r[4]=structuredClone(r[1]);r[5]=structuredClone(r[2]);}],
 ['unknown unit identity',r=>r[1].unitId='G:invented'],
 ['orphan context',r=>r[3].contextId='orphan'],
 ['duplicate result',r=>r[5]=structuredClone(r[2])]
])test('review regression rejects '+label,()=>{const records=build().proposals;mutate(records);assert.throws(()=>validateBundle(records));});

test('standards replay receipt cannot drift from schema bytes',()=>{const r=local('evidence/ajv-replay.json');r.schemaSha256='0'.repeat(64);assert.throws(()=>checkAjvReceipt(r));});
test('standards replay receipt cannot drift from proposal examples',()=>{const r=local('evidence/ajv-replay.json');r.proposalsSha256='0'.repeat(64);assert.throws(()=>checkAjvReceipt(r));});
