import test from'node:test';import assert from'node:assert/strict';import{local,read,sha}from'./common.mjs';import{checkSourceMetadata}from'./source-contract.mjs';import{sources}from'./build.mjs';
import{build,generate,checkSources,resolveRef,cucFromT1Table}from'./build.mjs';import{validate,checkUnits,checkP2}from'./validate.mjs';import{sourceTruth,relation,branchClass}from'./derive.mjs';
test('deterministic source-pinned successor and independent cells',()=>{assert.equal(validate().predicateReady,5);assert.deepEqual(generate(true),generate(true));});
for(const[label,mutate]of [
 ['removed source condition',u=>u[0].condition={op:'none_stated',origin:'SOURCE_STATED',evidence:['T1-MENH-CUC']}],
 ['reversed polarity',u=>u[2].statement.valence='FAVOURABLE'],
 ['reversed element arrow',u=>{u[0].condition.left='CUC_ELEMENT';u[0].condition.right='BIRTH_YEAR_NAP_AM_ELEMENT';}],
 ['ordinary stem element substituted',u=>u[0].condition.left='BIRTH_STEM_ELEMENT'],
 ['year branch substituted for hour',u=>u[3].condition.left='YEAR_BRANCH'],
 ['day/night substituted',u=>u[3].condition.tableRef='DAY_NIGHT_06_18'],
 ['fabricated source binding',u=>u[0].binding.primarySource='H-Q-HOUR'],
 ['lost node evidence',u=>u[4].condition.evidence=[]],
 ['lost node origin',u=>delete u[3].condition.origin],
 ['body selector becomes branch Thân',u=>u[5].condition.items[0].functionId='than_branch'],
 ['lord substituted for occupant',u=>u[5].condition.items[1].starId='chu_than'],
 ['missing sex-scope unknown',u=>u[5].condition.items.pop()],
 ['missing body rescue',u=>u[6].exclusion={op:'none_stated',origin:'SOURCE_STATED',evidence:['T1-BODY-CONTEXT']}],
 ['body proposition falsely ready',u=>u[5].readiness.predicate='PREDICATE_READY'],
 ['runtime activation',u=>u[0].readiness.execution='EXECUTABLE'],
 ['source-profile substitution',u=>u[4].binding.sourceProfile='ENGINE_DEFAULT'],
 ['source text softened',u=>u[2].statement.vietnameseGloss='Tốt đẹp.'],
 ['invented global precedence',u=>u[2].statement.original='Always overrides every other unit'],
 ['duplicate unit drops ready case',u=>u[4]=structuredClone(u[3])],
 ['owner choice pretended',u=>u[6].ownerDependencies=[]]
])test('reject '+label,()=>{const u=local('units.authored.json');mutate(u);assert.throws(()=>checkUnits(u));});
for(const[label,mutate]of [
 ['lost original P2 condition',r=>r[1].originalConditionRef.pointer='/units/0/condition'],
 ['wrong P2 valence',r=>r[1].originalValence='UNFAVOURABLE'],
 ['removed source node target',r=>r[1].nodeTargets=[]],
 ['invented unrelated peer',r=>{const path='docs/knowledge/research/v3-domain-rulings-p1/relations.json';r[0].peerRefs.push({path,pointer:'/relations/0',sha256:sha(JSON.stringify(read(path).relations[0]))});}],
 ['owner decision erased',r=>r[0].ownerDependencies=[]],
 ['false current applies',r=>r[0].currentRef001Result='APPLIES'],
 ['changed old expected result',r=>r[1].frozenResearchExpected='APPLIES'],
 ['fourth blocker added',r=>r.push(structuredClone(r[0]))]
])test('P2 lineage guard rejects '+label,()=>{const r=local('p2-priorities.authored.json');mutate(r);assert.throws(()=>checkP2(r));});
test('all five ready proposals have real positive negative and missing fact controls',()=>{const d=build();assert.equal(d.witnesses.length,5);for(const w of d.witnesses){assert.notEqual(w.positive,w.negative);assert.equal(w.unknownTruth,'NOT_EVALUABLE');}assert.ok(d.contexts.every(f=>f.evidenceClass==='SOURCE_RULE_DERIVED'));});
test('Bản Mệnh is nạp âm, not ordinary Quý water or Mệnh branch element',()=>{const fs=build().contexts,r=fs.find(f=>f.id==='REF001'),f=fs.find(f=>f.id==='F02-F03-PT');assert.deepEqual([r.birthElement,r.cucElement],['METAL','WOOD']);assert.equal(sourceTruth('H-MC-03',r,'T1_TANBIEN'),'MATCH');assert.equal(sourceTruth('H-MC-01',{...r,birthElement:'WATER'},'T1_TANBIEN'),'MATCH');assert.equal(sourceTruth('H-MC-01',r,'T1_TANBIEN'),'NO_MATCH');assert.equal(sourceTruth('H-MC-01',f,'T1_TANBIEN'),'MATCH');assert.equal(sourceTruth('H-MC-01',{...f,birthElement:'WOOD'},'T1_TANBIEN'),'NO_MATCH');});
test('hour/Mệnh parity cannot be replaced by engine year/Mệnh thuận lý',()=>{const r=build().contexts[0];assert.equal(r.hourClass,'YANG');assert.equal(r.menhClass,'YIN');assert.equal(sourceTruth('H-HOUR-01',r,'QING_QUANSHU'),'NO_MATCH');assert.equal(branchClass((r.lunarYear-4)%12),r.menhClass);});
test('valid source classes include all twelve branches once',()=>{const classes=Array.from({length:12},(_,i)=>branchClass(i));assert.equal(classes.filter(x=>x==='YANG').length,6);assert.equal(classes.filter(x=>x==='YIN').length,6);assert.throws(()=>branchClass(12));});
test('five element relations do not invent a meaning for same or reverse overcoming',()=>{assert.equal(relation('METAL','METAL'),'SAME');assert.equal(relation('FIRE','WATER'),'OVERCOME_BY');assert.equal(local('units.authored.json').filter(u=>u.proposedId.startsWith('H-MC-')).length,3);assert.equal(local('meaning-gaps.authored.json')[1].subcases.slice(3).every(s=>s.status==='NO_UNIT'),true);});
test('wrong source profile and absent operands do not become positive',()=>{const r=build().contexts[0];for(const id of ['H-MC-01','H-MC-02','H-MC-03','H-HOUR-01','H-HOUR-02'])assert.equal(sourceTruth(id,r,'UNSELECTED_DEFAULT'),'NOT_EVALUABLE');assert.equal(sourceTruth('H-MC-03',{...r,birthElement:null},'T1_TANBIEN'),'NOT_EVALUABLE');assert.equal(sourceTruth('H-HOUR-02',{...r,hourIndex:null},'QING_QUANSHU'),'NOT_EVALUABLE');assert.throws(()=>sourceTruth('H-MC-03',{...r,birthElement:'UNKNOWN'},'T1_TANBIEN'));});
test('actual cohost/Moon base witnesses retain missing source meanings',()=>{const d=build(),p=d.extraInputs[0],b=d.extraInputs[1];assert.equal(p.mainSubset.tu_vi,3);assert.equal(p.mainSubset.tham_lang,3);assert.equal(p.palaceSubset.phu_the,3);assert.equal(b.than,2);assert.equal(b.mainSubset.thai_am,2);assert.equal(b.palaceSubset.phu_the,2);assert.ok(d.extraInputs.every(f=>f.interpretationTruth==='UNRESOLVED_SEMANTICS_NOT_MATCH'));});
test('temporal context is not reclassified as natal and four current meaning gaps remain',()=>{const d=build();assert.equal(d.p5Assessments.at(-1).after.predicate,'PREDICATE_BLOCKED');assert.ok(d.meaningGaps.every(g=>g.currentRuntime==='NO_UNIT_UNCHANGED'));assert.equal(d.counts.resolvedP2RuntimeBlockers,0);});
test('inherited exact pointers cannot be swapped without digest detection',()=>{const r=structuredClone(local('p5-assessments.authored.json')[0].candidateRef);r.pointer='/candidates/1';assert.throws(()=>resolveRef(r));});
test('every source span replays from retained bytes',()=>assert.doesNotThrow(checkSources));

for(const[field,value]of [['edition','QING_IZTRO_TRANSCRIPTION'],['sourceClass','CLASSICAL_AUTHENTICATED'],['witnessFamily','INDEPENDENT_QING_WITNESS'],['sourceAuthentication','AUTHENTICATED'],['rights','CLEARED']])test('source metadata cannot promote '+field,()=>{const records=sources();for(const s of records.filter(s=>s.id.startsWith('T1-')))s[field]=value;assert.throws(()=>checkSourceMetadata(records));});
test('source role cannot turn modern restatement into independent corroboration',()=>{const u=local('units.authored.json');u[3].binding.sourceRoles['T1-HOUR-PARITY']='corroborating';assert.throws(()=>checkUnits(u));});
test('entry split provenance cannot disappear',()=>{const u=local('units.authored.json');delete u[0].splitProvenance;assert.throws(()=>checkUnits(u));});

test('independent year-stem/Mệnh Cục table agrees with all covered contexts',()=>{const d=build();assert.ok(d.contexts.every(c=>c.cucTableCheck==='MATCH_T1_P7_TABLE'));assert.equal(cucFromT1Table(9,9),3);assert.equal(cucFromT1Table(9,2),2);assert.equal(cucFromT1Table(6,1),6);assert.throws(()=>cucFromT1Table(10,1));});
