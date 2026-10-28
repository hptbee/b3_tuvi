import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validate,checkObservation,sha} from './validate.mjs';
const here=dirname(fileURLToPath(import.meta.url));
const controls=JSON.parse(readFileSync(resolve(here,'controls.authored.json')));
const editorialBytes=readFileSync(resolve(here,'editorial.authored.json'));
const sourceBinding=JSON.parse(readFileSync(resolve(here,'source-binding.authored.json')));
const attestation=JSON.parse(readFileSync(resolve(here,'semantic-attestation.authored.json')));
const changed=fn=>{const c=structuredClone(controls);fn(c);return validate({controls:c,editorialBytes,attestation})};
test('original controls validate',()=>assert.deepEqual(validate(),[]));
test('actual fixture mutations fail against literal independent controls',()=>{
 for(const change of [c=>c.controls[0].lunarYear=2024,c=>c.controls[0].menh=2,c=>c.controls[0].pointer=10,c=>c.controls[0].expected='NO_MATCH',c=>c.boundary[0].lunarYear=2024,c=>c.profile.source='OTHER',c=>c.profile.calculation='OTHER',c=>c.profile.branchConvention='ONE_BASED',c=>c.statusRows.reverse(),c=>c.statusRows[1][3]='APPLIES',c=>c.statusRows[7][3]='DOES_NOT_APPLY',c=>c.authorization.publication='RELEASED',c=>c.exclusion.truth='UNRESOLVED',c=>c.ruleE.functionOverlap='INFERRED',c=>c.counterfactual.sourceStatedRewritesAllowed=true]) assert.notEqual(changed(change).length,0);
});
test('source byte drift and missing source fail',()=>{
 const root=resolve(here,'../../../..');
 for(const missing of [false,true]) {const reader=p=>{if(p===controls.sourcePins[1].path){if(missing) throw Error('missing'); return Buffer.from('changed')} return readFileSync(resolve(root,p))}; assert.ok(validate({controls,editorialBytes,attestation,fileReader:reader}).length)}
});
test('changed meaning and omitted qualifier require semantic reassessment',()=>{
 const editor=JSON.parse(editorialBytes); editor.meaning.valence='FAVOURABLE';
 assert.ok(validate({controls,editorialBytes:Buffer.from(JSON.stringify(editor)),attestation}).some(e=>e.includes('meaning scope')));
 const altered=JSON.parse(editorialBytes); const field=Object.keys(altered.editorial).find(k=>typeof altered.editorial[k]==='string'); assert.ok(field); altered.editorial[field]='';
 assert.ok(validate({controls,editorialBytes:Buffer.from(JSON.stringify(altered)),attestation}).some(e=>e.includes('manual semantic reassessment')));
});
test('binding and uncertainty attacks cannot become clean match',()=>{
 const trusted={chartId:'REF001',revision:'trusted-r1',contextId:'ctx-2029',periodId:'period-2029',source:'QUANSHU_MING_QING',calculation:'quanshu-ming-qing-year-branch-palace-v1',periodKind:'LUU_THAI_TUE',branchConvention:'TY_ZERO_BASED',lunarYear:2029,menh:9,pointer:9};
 const base={...trusted,yearCertainty:'DECIDED',sourceAttachment:'RESOLVED'};
 assert.equal(checkObservation(trusted,base),'MATCH');
 for(const [key,value] of [['revision','stale'],['lunarYear',2024],['menh',2],['pointer',10],['branchConvention','ONE_BASED'],['source','OTHER'],['calculation','OTHER'],['contextId','other'],['periodId','other']]) assert.equal(checkObservation(trusted,{...base,[key]:value}),'REJECT_BINDING',key);
 assert.equal(checkObservation(trusted,{...base,lunarYear:null}),'NOT_EVALUABLE');
 assert.equal(checkObservation(trusted,{...base,pointer:null}),'NOT_EVALUABLE');
 assert.equal(checkObservation(trusted,{...base,lunarYear:null,sourceAttachment:'UNRESOLVED'}),'NOT_EVALUABLE');
 assert.equal(checkObservation(trusted,{...base,yearCertainty:'UNCERTAIN'}),'NOT_EVALUABLE');
 assert.equal(checkObservation(trusted,{...base,sourceAttachment:'UNRESOLVED'}),'UNRESOLVED');
 const noMatchTrusted={...trusted,lunarYear:2024,pointer:4};
 assert.equal(checkObservation(noMatchTrusted,{...noMatchTrusted,yearCertainty:'DECIDED',sourceAttachment:'UNRESOLVED'}),'NO_MATCH');
 for(const [key,value] of [['source','OTHER'],['revision','stale']]) assert.equal(checkObservation(trusted,{...base,[key]:value,sourceAttachment:'UNRESOLVED'}),'REJECT_BINDING');
});

test('source span, line bounds and original clause are independently pinned',()=>{
 for(const change of [s=>s.sourceRecords[0].retainedText+=' altered',s=>s.sourceRecords[0].startLine++,s=>s.sourceRecords[0].endLine--,s=>s.sourceRecords[0].lfSha256='0'.repeat(64),s=>s.clause='太歲在命宮']) {const b=structuredClone(sourceBinding); change(b); assert.ok(validate({controls,editorialBytes,attestation,sourceBinding:b}).some(e=>e.includes('source') || e.includes('span')));}
});

test('refreshed hashes cannot bless changes to frozen source semantics',()=>{
 const root=resolve(here,'../../../..');
 const attacks=[b=>{b.predicate.op='different_branch'; b.predicate.origin='PROJECT_CONVENTION'},b=>b.exclusion.op='gui_only',b=>b.binding.calculationProfileId='other',b=>b.meaning.valence='FAVOURABLE',b=>b.qualifications.followingQingExample='',b=>b.qualifications.retainedReading='Only Gui births apply',b=>b.qualifications.threeDirections='Hidden favourable-star gate'];
 for(const attack of attacks) {
  const binding=structuredClone(sourceBinding); attack(binding); const bindingBytes=Buffer.from(JSON.stringify(binding));
  const editor=JSON.parse(editorialBytes); editor.sourceBindingFileSha256=sha(bindingBytes); const changedBytes=Buffer.from(JSON.stringify(editor));
  const refreshed={...attestation,researchInputSha256:sha(changedBytes)};
  const reader=p=>p===editor.sourceBindingPath?bindingBytes:readFileSync(resolve(root,p));
  assert.ok(validate({controls,editorialBytes:changedBytes,attestation:refreshed,sourceBinding:binding,fileReader:reader}).some(e=>e.includes('frozen T01')||e.includes('qualif')));
 }
});
