// Source-derived records only. No registered editorial review or canonical approval fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {ROOT,prepareC2,checkC2,BASE_PACKET} from './prepare-supporting-adverse-c2.mjs';
import {C2_DIR,deriveC2Records} from '../../backend/src/knowledge/stars/supportingAdditionContent.js';
import {supportingStarEvaluator,createReleaseEvaluator} from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {SUPPORTING_STAR_PROFILE,supportingPublicContentProblems} from '../../backend/src/knowledge/stars/supportingStarContent.js';
import {calculateTuVi} from '../../backend/src/engine/tuviRules.mjs';
import {normalizeChart} from '../../backend/src/engine/normalizeChart.js';
const ready=JSON.parse(fs.readFileSync(path.join(ROOT,C2_DIR,'ready-records.authored.json'))),sources=JSON.parse(fs.readFileSync(path.join(ROOT,C2_DIR,'sources.json')));
// Prepared records are the registered pre-revision base, frozen before the release-boundary Han gate existed: they are
// shape-checked by the unchanged pre-gate profile; the current release gate must still refuse any Han-bearing base record.
const preGateEvaluator=createReleaseEvaluator({...SUPPORTING_STAR_PROFILE,publicContentProblems:supportingPublicContentProblems});
const HAN=/[㐀-鿿]/u;
function copied(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'supporting-c2-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));for(const f of new Set([BASE_PACKET,C2_DIR+'/sources.json',C2_DIR+'/ready-records.authored.json',C2_DIR+'/blocked-records.authored.json',...Object.values(sources).map(s=>s.path)])){const to=path.join(root,f);fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(path.join(ROOT,f),to);}return root;}
function change(root,rel,fn){const p=path.join(root,rel),d=JSON.parse(fs.readFileSync(p));fn(d);fs.writeFileSync(p,JSON.stringify(d));}
test('two exact standalone definitions derive reproducible supporting records and all ten source pins',()=>{
 const a=checkC2();assert.deepEqual(prepareC2(),a);assert.deepEqual(a.addition.records.map(r=>r.starId),['thien_thuong','thien_su']);for(const r of a.addition.records){assert.equal(preGateEvaluator.recordProblem(r),null);assert.equal(supportingStarEvaluator.recordProblem(r),HAN.test(JSON.stringify(r.publicContent))?'RECORD_MALFORMED':null);assert.equal(r.editorial.sourceTextVisibleToAuthor,true);assert.equal(r.attributes.element,undefined);}
 assert.equal(a.addition.records[1].themes[0].polarity,'neutral');assert.equal(a.addition.records[1].conditions.length,0);
});
test('normalization keeps exactly one Thương at Nô Bộc and one Sứ at Tật Ách across all twelve physical Mệnh positions',()=>{
 const menh=new Set();for(let hour=1;hour<=12;hour++)for(const gender of [1,-1]){const tuviInfo=calculateTuVi(0,1,1,1,hour,gender,false),chart=normalizeChart({tuviInfo,lunarInfo:{canIndex:0,chiIndex:1}});menh.add(chart.palaces.find(p=>p.functionId==='menh').branchId);
 for(const [id,palace] of [['thien_thuong','no_boc'],['thien_su','tat_ach']]){const found=chart.palaces.filter(p=>p.stars.some(s=>s.starId===id));assert.equal(found.length,1);assert.equal(found[0].functionId,palace);}}
 assert.equal(menh.size,12);
});
test('wrong source pins/classes, identity, polarity, absent or unrelated claim evidence fail closed',t=>{
 const mutations=[r=>r[0].sourceDefinition.clause='天使乃上天傳使之神',r=>r[0].nameHan='天使',r=>r[1].themes[0].polarity='unfavourable',r=>r[0].identity.evidence=[{}],r=>r[0].themes[0].evidence=[],r=>r[0].themes[0].evidence=[r[0].conditions[0].evidence[0]],r=>r[0].conditions[0].op='true',r=>r[0].themes[1].conditional=false,r=>r[0].status.runtimeApproval='approved',r=>r[0].status.sourceReview='human_verified'];
 for(const fn of mutations){const root=copied(t);change(root,C2_DIR+'/ready-records.authored.json',fn);assert.throws(()=>prepareC2(root),undefined,fn.toString());}
 for(const fn of [s=>s['C2-Q-SHANG-SHI'].family='INDEPENDENT_AUTHENTICATED',s=>s['C2-Q-SHANG-SHI'].lfSha256='0'.repeat(64),s=>s['C2-Q-SHANG-SHI'].path='../../etc/passwd',s=>s['C2-M-SHANG-ADVERSE'].witnessKind='human_verified']){const root=copied(t);change(root,C2_DIR+'/sources.json',fn);assert.throws(()=>prepareC2(root));}
});
test('prose revisions change exact content digest but acquire no review or release permission',t=>{
 const root=copied(t);change(root,C2_DIR+'/ready-records.authored.json',r=>r[1].editorial.limitationsVi.push('Nội dung này chỉ là bản định nghĩa có phạm vi nguồn hẹp.'));const changed=prepareC2(root),old=prepareC2();assert.notEqual(changed.addition.records[1].contentDigest,old.addition.records[1].contentDigest);assert.equal(changed.addition.records[1].sourceRevision,old.addition.records[1].sourceRevision);assert.ok(changed.handoff.records.every(r=>r.releasePermission==='NONE'&&r.registeredEditorialReview==='NOT_PERFORMED'));
});
test('four unresolved records retain individual identities and full shared-source qualifications without fabricated meanings',()=>{
 const blocked=JSON.parse(fs.readFileSync(path.join(ROOT,C2_DIR,'blocked-records.authored.json')));assert.deepEqual(blocked.map(r=>r.starId),['co_than','qua_tu','thien_khoc','thien_hu']);for(const r of blocked){assert.equal(r.generalMeaning,null);assert.equal(r.individualApproval,'NONE');assert.equal(r.publication,'WITHHELD');}
 for(const r of blocked.slice(2)){assert.equal(r.sharedSource.scope,'PAIR_ONLY_NOT_INDIVIDUAL_APPROVAL');assert.ok(r.sharedSource.retainedQualifications.includes('丑卯申宮吉，遇祿名顯揚'));assert.equal(r.sharedSource.execution,'NONE');}
});
test('general definition does not infer events from names or activate the excluded pair-temporal context',()=>{
 const r=prepareC2().addition.records;assert.match(r[1].editorial.overviewVi,/không hiểu thành sứ giả của cái chết/);assert.match(r[1].editorial.conditionsVi,/không phải một chẩn đoán/);assert.match(r[0].editorial.unfavourableVi,/Trọng Ni tuyệt lương và Đặng Thông vong/);for(const x of r)assert.deepEqual(x.excludedScopes.map(e=>e.kind),['PAIR_TEMPORAL_CONTEXT_NOT_GENERAL_OR_EXECUTABLE']);
 assert.ok(prepareC2().handoff.records.every(r=>r.releasePermission==='NONE'),'a frozen source handoff grants nothing; actual future canonical permission is evaluated separately');
});

test('blocked identities/evidence and heading-only claim mutations are rejected by preparation',t=>{
 for(const mutate of [r=>r[0].nameHan='天使',r=>r[0].identityEvidence[0].lfSha256='0'.repeat(64),r=>r[2].sharedSource.retainedQualifications=[],r=>r[2].sharedSource.execution='APPLIES']){const root=copied(t);change(root,C2_DIR+'/blocked-records.authored.json',mutate);assert.throws(()=>prepareC2(root));}
 const missing=copied(t);change(missing,C2_DIR+'/sources.json',s=>delete s['C2-Q-KU-XU']);assert.throws(()=>prepareC2(missing));
 const heading=copied(t);change(heading,C2_DIR+'/ready-records.authored.json',r=>{const e=r[0].themes[1].evidence[0];e.endLine=e.startLine;e.lfSha256=createHash('sha256').update(fs.readFileSync(path.join(heading,sources[e.source].path),'utf8').replaceAll('\r\n','\n').split('\n')[e.startLine-1]).digest('hex');});assert.throws(()=>prepareC2(heading));
});
