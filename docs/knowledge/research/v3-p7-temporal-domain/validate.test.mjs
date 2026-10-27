import test from 'node:test';
import assert from 'node:assert/strict';
import {local,checkPins,checkSources,pointer,sha,sourceText} from './common.mjs';
import {validate,validateReceipts} from './validate.mjs';
import {generate,natalContexts} from './build.mjs';
import {major,minor,annual,sameBranch} from './derive.mjs';
test('source spans, inherited pins and deterministic outputs',()=>{assert.doesNotThrow(()=>validate());assert.deepEqual(generate(true),generate(true));});
for(const field of ['method','publication','executionAuthorization'])test('reject false promotion '+field,()=>{const governance=local('governance.authored.json');governance[field]='RELEASED';assert.throws(()=>validate({governance}));});
for(const field of ['D-1','D-3','D-7'])test('reject owner activation '+field,()=>{const governance=local('governance.authored.json');governance.ownerDecisions[field]='SELECTED';assert.throws(()=>validate({governance}));});
for(const field of ['origin','evidence'])test('reject missing node '+field,()=>{const units=local('units.authored.json');delete units[1].condition.items[0][field];assert.throws(()=>validate({units}));});
for(const field of ['publication','runtime','owner'])test('reject candidate promotion '+field,()=>{const units=local('units.authored.json');units[0].readiness[field]='EXECUTABLE';assert.throws(()=>validate({units}));});
test('reject unsupported blocker removal',()=>{const units=local('units.authored.json');units[1].readiness.predicate='PREDICATE_READY';units[1].blockers=[];assert.throws(()=>validate({units}));});
test('reject mismapped Thái Tuế to Tiểu hạn',()=>{const units=local('units.authored.json');units[0].condition.left='period.tieu_han.branch';assert.throws(()=>validate({units}));});
test('reject substituted quote',()=>{const units=local('units.authored.json');units[0].quote='unsupported modern fortune';assert.throws(()=>validate({units}));});
test('source hash corruption fails',()=>{const sources=local('sources.authored.json');sources[0].lfSha256='0'.repeat(64);assert.throws(()=>checkSources(sources));});
test('span move without repin fails',()=>{const sources=local('sources.authored.json');sources[0].startLine++;assert.throws(()=>checkSources(sources));});
test('inherited file pin corruption fails',()=>{const pins=local('input-pins.json');pins[0].lfSha256='0'.repeat(64);assert.throws(()=>checkPins(pins));});
test('all node evidence must resolve',()=>{const units=local('units.authored.json');units[2].condition.evidence=['MADE_UP'];assert.throws(()=>validate({units}));});
test('school anchor mutation fails',()=>{const profiles=local('profiles.authored.json');profiles[0].anchorOffset=0;assert.throws(()=>validate({profiles}));});
test('annual carrier cannot silently become natal carrier',()=>{const units=local('units.authored.json');units[4].condition.items[0].star='thien_ma';assert.throws(()=>validate({units}));});
test('chronology keeps all four sex/polarity directions, five Cục, four triads',()=>{const d=generate(true);assert.deepEqual(d.coverage.cucNumbers,[2,3,4,5,6]);assert.equal(d.coverage.sexPolarityDirections.length,4);assert.deepEqual(d.coverage.birthTriads,[0,1,2,3]);});
test('hand-boundary witness catches old k rather than k+1',()=>{const f=natalContexts()[0];assert.equal(major(f,12,1).branch,8);assert.equal(major(f,13,1).branch,7);assert.notEqual(major(f,13,0).branch,7);assert.equal(major(f,2,1).reason,'before_first_period');assert.equal(major(f,122,1).status,'SOURCE_RULE_DERIVED');assert.equal(major(f,123,1).reason,'after_last_period');});
test('male/female minor directions discriminate actual inputs',()=>{const a=natalContexts(),m=a.find(f=>f.id==='KV-GONG-CONTRAST'),f=a.find(f=>f.id==='FEMALE-HL');assert.equal(minor(m,2),2);assert.equal(minor(f,2),0);});
test('missing age remains NOT_EVALUABLE; undefined source semantics not guessed',()=>{assert.equal(major(natalContexts()[0],null,1).status,'NOT_EVALUABLE');assert.equal(sameBranch(null,9),'NOT_EVALUABLE');assert.equal(local('units.authored.json')[2].condition.items[0].op,'unresolved');});
test('gate-only leap witness and synthetic day15 do not invent natal golden',()=>{const d=generate(true);assert.equal(d.leapGate.fullNatalPositions,'BLOCKED_NOT_DERIVED');const f={...natalContexts()[0],lunar:d.leapGate.lunar};assert.equal(major(f,33,1).reason,'CLASSICAL_NATAL_CONVENTION_CONFLICT');assert.equal(major({...f,lunar:{...f.lunar,day:15}},33,1).status,'SOURCE_RULE_DERIVED');});
test('Tết boundary changes nominal age and year pointer independently of Tiểu hạn',()=>{const d=generate(true);assert.deepEqual(d.views.slice(0,2).map(v=>[v.lunarYear,v.nominalAge,v.yearBranch,v.minorBranch]),[[2023,31,3,1],[2024,32,4,2]]);assert.ok(d.views.every(v=>v.minorVsThaiTue==='DISTINCT'));});
test('only natal Hóa differential controls, no annual expected outcomes',()=>{assert.ok(generate(true).transformationDifferentials.every(d=>d.annualExpected===null&&d.annualStatus==='SOURCE_BLOCKED_D3_D7'));});
test('annual source controls preserve viewing stem and exact geometry',()=>{assert.deepEqual(annual(1,7),{loc:3,kinh:4,da:2,tang:9,bach:3,khoc:11,hu:1,ma:5});assert.notEqual(annual(1,7).loc,annual(9,7).loc);});
test('impossible/malformed operands rejected rather than reachable witness invented',()=>{for(const f of [{stem:20},{sex:'unknown'},{cuc:7},{menh:12}])assert.throws(()=>major({...natalContexts()[0],...f},32,1));assert.throws(()=>annual(0,12));assert.throws(()=>minor({branch:12,sex:'male'},1));});
test('prototype/path attacks cannot resolve inherited fixtures',()=>{for(const p of ['/__proto__','/constructor','/~2'])assert.throws(()=>pointer({},p));});

test('captured engine evidence cannot become independent or reviewed',()=>{for(const key of ['evidenceClass','interpretationReviewed','publicRelease']){const observation=local('evidence/runtime-observed.json');observation[key]=key==='evidenceClass'?'SOURCE_RULE_DERIVED':true;assert.throws(()=>validateReceipts({observation}));}});
test('captured comparison and independent artifact identity cannot drift',()=>{for(const kind of ['rows','expectedArtifactSha256']){const observation=local('evidence/runtime-observed.json');if(kind==='rows')observation.rows[0].observed=11;else observation[kind]='0'.repeat(64);assert.throws(()=>validateReceipts({observation}));}});
test('PDF provenance cannot substitute another edition',()=>{const receipt=local('evidence/t1-acquisition.json');receipt.pdfSha256='0'.repeat(64);assert.throws(()=>validateReceipts({receipt}));});

for(const [label,mutate] of [
 ['missing T05 function mapping',u=>u[4].condition.items.pop()],
 ['T05 wrong period anchor',u=>u[4].condition.items[0].anchor='period.tieu_han.branch'],
 ['T05 wrong function operand',u=>u[4].condition.items[1].operand='natal.menh.branch'],
 ['missing T02 grade and GI gates',u=>u[1].condition.items.splice(0,2)],
 ['T04 unknown semantics replaced by truth',u=>u[3].condition.items[0]={op:'none_stated',origin:'SOURCE_STATED',evidence:['Q-HUAJI']}],
 ['T03 lost half boundary',u=>u[2].condition.items.pop()],
 ['empty composite',u=>u[4].condition.items=[]]
])test('source predicate contract rejects '+label,()=>{const units=local('units.authored.json');mutate(units);assert.throws(()=>validate({units}));});
for(const [label,mutate] of [
 ['annual Lộc table',p=>p[8].locByViewingStem[0]=0],
 ['classical minor triad',p=>p[4].anchors[0][3]=9],
 ['classical period duration',p=>p[0].duration=12],
 ['annual Mã triad',p=>p[8].maByTriad[0][3]=8],
 ['T1 Bạch offset',p=>p[8].bachOffset=6],
 ['software scope/source binding',p=>p[3].evidence=['Q-LIMITS']],
 ['unknown school selection',p=>p[0].selected=true]
])test('source profile contract rejects '+label,()=>{const profiles=local('profiles.authored.json');mutate(profiles);assert.throws(()=>validate({profiles}));});
