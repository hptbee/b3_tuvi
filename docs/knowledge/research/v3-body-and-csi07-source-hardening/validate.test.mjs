import test from 'node:test';
import assert from 'node:assert/strict';
import {local,json,sha,sourceText} from './common.mjs';
import {generate,fixtures,build} from './build.mjs';
import {validate,checkAuthored,checkClauses,checkSources} from './validate.mjs';
import {baseTruth,probe} from './probe.mjs';
const copy=structuredClone;
test('packet, exact source pins and deterministic outputs validate',()=>{assert.equal(validate().predicateReadyUnits,0);build(true);assert.equal(json(generate()),json(generate()));});
const fx=fixtures(),by=id=>fx.find(f=>f.id===id).core;
for(const [id,pos]of [['J-BODY-01','J-MOON-BASE'],['J-BODY-02','J-BODY02-BASE'],['J-CSI07','J-CSI-BASE']]){
 const profile=id==='J-CSI07'?'quanshu-iztro-2f00e2ab':'T1_TANBIEN';
 test(id+' reachable base never promotes unresolved semantics',()=>{assert.equal(baseTruth(id,by(pos)),'MATCH');assert.equal(probe(id,by(pos),{profile}).candidate,'UNRESOLVED');});
 test(id+' real negative masks but preserves the unknown',()=>{const t=probe(id,by('REF001'),{profile});assert.equal(t.candidate,'DOES_NOT_APPLY');assert.equal(t.maskedUnresolved,true);});
 test(id+' absent chart and wrong school are not semantic unknowns',()=>{assert.equal(probe(id,null,{profile}).candidate,'NOT_EVALUABLE');assert.equal(probe(id,by(pos),{profile:'SOME_OTHER_SCHOOL'}).candidate,'NOT_EVALUABLE');});
 test(id+' malformed branch refused',()=>{let f=copy(by(pos));f.than=12;assert.throws(()=>baseTruth(id,f),/INVALID_BRANCH/);});
}
test('CSI07 gate ablation demonstrates unsupported positive on real base',()=>{const f=by('J-CSI-BASE'),profile='quanshu-iztro-2f00e2ab';assert.equal(probe('J-CSI07',f,{profile}).candidate,'UNRESOLVED');assert.equal(probe('J-CSI07',f,{profile,semanticGate:'NO_MATCH'}).candidate,'DOES_NOT_APPLY');assert.equal(probe('J-CSI07',f,{profile,semanticGate:'MATCH'}).candidate,'CONDITION_MATCH_ONLY_NOT_APPLICABILITY');});
test('CSI branch IDs convert 0-based Mão3 to 1-based4, not Thìn4',()=>{const f=by('J-CSI-BASE');assert.equal(f.palaces.phu_the,3);assert.equal(baseTruth('J-CSI07',f),'MATCH');const move=copy(f);move.palaces.phu_the=4;move.main.tu_vi=4;move.main.tham_lang=4;assert.equal(baseTruth('J-CSI07',move),'NO_MATCH');});
test('VCD requires the complete principal-star placement set',()=>{const f=copy(by('J-BODY02-BASE'));delete f.main.pha_quan;assert.equal(baseTruth('J-BODY-02',f),'NOT_EVALUABLE');});
test('one actually occupying principal star refutes VCD',()=>{const f=copy(by('J-BODY02-BASE'));f.main.pha_quan=f.menh;assert.equal(baseTruth('J-BODY-02',f),'NO_MATCH');});
test('opposite Moon is not body occupancy',()=>{const f=copy(by('J-MOON-BASE'));f.main.thai_am=(f.than+6)%12;assert.equal(baseTruth('J-BODY-01',f),'NO_MATCH');});
test('body target is neither Mệnh nor branch Thân nor Chủ Thân',()=>{const f=by('J-MOON-BASE');assert.notEqual(f.than,f.menh);assert.notEqual(f.than,8);assert.equal(baseTruth('J-BODY-01',f),'MATCH');});
test('sex mutation cannot resolve missing wife-role semantics',()=>{const f=copy(by('J-MOON-BASE'));f.sex='female';assert.equal(probe('J-BODY-01',f,{profile:'T1_TANBIEN'}).candidate,'UNRESOLVED');});
test('rescue either true or false cannot bypass unadopted mitigation interpretation',()=>{for(const g of ['MATCH','NO_MATCH','UNKNOWN'])assert.equal(probe('J-BODY-02',by('J-BODY02-BASE'),{profile:'T1_TANBIEN',semanticGate:g}).candidate,'UNRESOLVED');});
test('new real body base uses lunar Nhâm year before Tết, not Gregorian Quý year',()=>{const f=fx.find(f=>f.id==='J-BODY02-BASE');assert.equal(f.lunar.year,1992);assert.equal(f.core.trace.stemIndex,8);assert.equal(f.core.trace.yearBranch,8);assert.equal(f.cuc,2);assert.deepEqual(f.core.main,{tu_vi:6,thien_co:5,thai_duong:3,vu_khuc:2,thien_dong:1,liem_trinh:10,thien_phu:10,thai_am:11,tham_lang:0,cu_mon:1,thien_tuong:2,thien_luong:3,that_sat:4,pha_quan:8});});
test('T1 literal definition is good characteristic OR source grade, with no numeric many',()=>{const s=local('sources.authored.json').find(s=>s.id==='J-T1-TERMS'),t=sourceText(s);assert.match(t,/Sao có đặc tính tốt, hay sao đã được an/);assert.match(t,/miếu địa, vượng địa, đắc địa/);assert.match(t,/cùng một cung, hay chiếu lẫn nhau/);assert.doesNotMatch(t,/ít nhất hai/);});
test('Qing partial 吉 membership does not define an exhaustive gate',()=>{const t=sourceText(local('sources.authored.json').find(s=>s.id==='J-Q-GOODMEMBERS'));assert.match(t,/魁鉞天馬亦是吉星俱不入正曜/);assert.ok(local('clauses.authored.json').at(-1).blockers.includes('JI_XING_ROSTER'));});
for(const id of local('clauses.authored.json').map(u=>u.id))test('reject interpretation promotion '+id,()=>{const us=local('clauses.authored.json');us.find(u=>u.id===id).readiness.predicate='PREDICATE_READY';assert.throws(()=>checkClauses(us),/REVIEW_TARGET_CHANGED/);});
for(const [name,mutate]of [
 ['strip rescue',u=>u[1].exclusion={op:'none_stated'}],
 ['replace rescue outer OR',u=>u[1].exclusion.op='and'],
 ['guess marker ANY',u=>u[1].exclusion.items[0].operand='ANY_TUAN_TRIET'],
 ['guess many=2',u=>u[1].exclusion.items[1].items[0].quorum=2],
 ['grade-only rescue',u=>u[1].exclusion.items[1].items[1].definition='MIẾU/VƯỢNG/ĐẮC_ONLY'],
 ['generic aspect Moon',u=>u[0].condition.items[1].op='tam_hop'],
 ['male gate labelled explicit',u=>u[0].condition.items[2]={op:'native_sex',sex:'male',origin:'SOURCE_STATED',evidence:['J-T1-BODY']}],
 ['female wife-to-husband rewrite',u=>u[0].statement.original=u[0].statement.original.replaceAll('vợ','chồng')],
 ['CSI gate deleted',u=>u.at(-1).condition.items.pop()],
 ['CSI roster transplanted',u=>u.at(-1).condition.items[2].stars=['ta_phu','huu_bat']],
 ['CSI cross-source operator',u=>u.at(-1).condition.evidence=['J-T1-BODY']],
 ['CSI branch index mixed',u=>u.at(-1).condition.items[1].branchIds1=[3,9]],
 ['false source-profile equivalence',u=>u.at(-1).binding.profile='T1_TANBIEN'],
 ['release research',u=>u[0].publication='RELEASED']
])test('adversarial '+name,()=>{const us=local('clauses.authored.json');mutate(us);assert.throws(()=>checkClauses(us),/REVIEW_TARGET_CHANGED/);});
for(const key of ['edition','family','sourceClass','locator','authentication','rights','role','lfSha256','startLine','endLine'])test('reject source '+key+' reassignment even after span rehash',()=>{const s=local('sources.authored.json');s[0][key]=typeof s[0][key]==='number'?s[0][key]+1:'FORGED';assert.throws(()=>checkSources(s),/REVIEW_TARGET_CHANGED/);});
for(const name of ['fixtures.authored.json','governance.authored.json','evidence/acquisition.json'])test('reject fixed evidence reclassification '+name,()=>{const v=local(name);v.falseApproval='EXPERT_VERIFIED';assert.throws(()=>checkAuthored(name,v),/REVIEW_TARGET_CHANGED/);});
test('all synthetic controls remain synthetic and semantic natal gap remains blocked',()=>{const d=generate();assert.ok(d.syntheticControls.every(c=>c.evidenceClass==='SYNTHETIC_MUTATION'));assert.ok(d.fixtures.every(f=>f.interpretationPositive===false));assert.equal(d.semanticNegativeRealWitness,'BLOCKED_UNDEFINED_GATE_NOT_AN_ABSENCE_CLAIM');});
for(const [id,fid,key]of [['J-BODY-01','J-MOON-BASE','thai_am'],['J-BODY-02','J-BODY02-BASE','thien_luong'],['J-CSI07','J-CSI-BASE','tu_vi']])test(id+' missing instance is unavailable, not false or invalid geometry',()=>{let f=copy(by(fid));delete f.main[key];assert.equal(baseTruth(id,f),'NOT_EVALUABLE');});
test('missing spouse palace input is unavailable; irrelevant palace is not required for VCD base',()=>{let f=copy(by('J-MOON-BASE'));delete f.palaces.phu_the;assert.equal(baseTruth('J-BODY-01',f),'NOT_EVALUABLE');f=copy(by('J-BODY02-BASE'));delete f.palaces;assert.equal(baseTruth('J-BODY-02',f),'MATCH');});
test('null required Moon is unavailable while unrelated missing star cannot invalidate this probe',()=>{let f=copy(by('J-MOON-BASE'));f.main.thai_am=null;assert.equal(baseTruth('J-BODY-01',f),'NOT_EVALUABLE');f=copy(by('J-MOON-BASE'));f.main.tu_vi=null;assert.equal(baseTruth('J-BODY-01',f),'MATCH');});
test('null CSI07 pair operand is unavailable',()=>{let f=copy(by('J-CSI-BASE'));f.main.tham_lang=null;assert.equal(baseTruth('J-CSI07',f),'NOT_EVALUABLE');});
