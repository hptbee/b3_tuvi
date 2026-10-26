import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {HERE,DIR,ROOT,authored,build,read,serialize,materialize,pointer,resolveRef,sha,matrix} from './build.mjs';
import {validate,validateAuthored} from './validate.mjs';
const clone=x=>structuredClone(x);
const a=authored(),doc=build();
test('canonical source/lineage validator covers all119 identities and12 palaces',()=>assert.equal(validate(doc).existingUnits,119));
test('regeneration is deterministic and committed artifact exact',()=>{assert.equal(serialize(build()),serialize(doc));assert.equal(readFileSync(resolve(HERE,'chart-synthesis.json'),'utf8'),serialize(doc));assert.equal(readFileSync(resolve(HERE,'REF001_MATRIX.md'),'utf8'),matrix(doc));});
for(const [name,mutate]of [
 ['wrong-valid candidate citation',x=>{x.candidates[0].sourceRefs=['P5-S-LORD'];x.candidates[0].condition.evidence=['P5-S-LORD'];}],
 ['rebinds source span',x=>{Object.assign(x.sources[0],{...x.sources[3],id:x.sources[0].id});}],
 ['promotes fact meaning',x=>x.facts[11].meaningStatus='APPLIES'],
 ['removes brightness hold',x=>delete x.facts[9].operandHold],
 ['conflates natal operands',x=>x.facts[6].calculationOperands=['nativeSex','hourBranch']],
 ['selects method',x=>x.method='P4-M-HOST-FIRST'],
 ['releases research',x=>x.publication='RELEASED'],
 ['claims expert review',x=>x.traditionalValidation='EXPERT_REVIEWED'],
 ['authenticates source',x=>x.sources[0].sourceAuthentication='AUTHENTICATED'],
 ['clears rights',x=>x.sources[0].rights='CLEARED'],
 ['promotes modern capture',x=>x.sources[4].evidenceLevel='LOCAL_CLASSICAL_AI_TRANSCRIPTION'],
 ['changes quotation',x=>x.sources[0].original+=' invented'],
 ['changes span',x=>x.sources[0].endLine=94],
 ['removes alternative',x=>x.candidates[0].competingReadings=[]],
 ['invents executable unit',x=>x.candidates[0].executableUnit=true],
 ['promotes candidate expectation',x=>x.candidates[0].ref001ResearchExpectation.result='APPLIES'],
 ['conflates NOT_EVALUABLE with UNRESOLVED',x=>x.candidates[5].ref001ResearchExpectation.result='UNRESOLVED'],
 ['invents supported predicate',x=>x.candidates[0].condition.op='same_palace'],
 ['drops node evidence',x=>x.candidates[0].condition.evidence=[]],
 ['drops owner hold',x=>x.ownerDecisionsNotTaken=x.ownerDecisionsNotTaken.filter(d=>d!=='D-4')],
 ['conflates lord factStatus',x=>x.facts[7].factStatus='CALCULATED'],
 ['uses unsourced fact',x=>x.facts[11].operandEligible=true],
 ['drops missing unit',x=>x.gaps.shift()],
 ['claims natal oracle',x=>x.fixtures[0].oracleClass='INDEPENDENT_ORACLE'],
 ['fails to discriminate F02',x=>x.fixtures[0].negative.bodyBranch='Dậu'],
 ['fails to discriminate F03',x=>x.fixtures[1].control.yearChiResult='Phá Quân'],
 ['adds score',x=>x.score=42],
 ['adds rank',x=>x.candidates[0].rank=1]
])test('reject authored mutation: '+name,()=>{const x=clone(a);mutate(x);assert.throws(()=>validateAuthored(x));});
for(const[name,mutate]of[
 ['drops unit',x=>x.unitRefs.pop()],
 ['duplicates unit',x=>x.unitRefs[1]=x.unitRefs[0]],
 ['drops cited clause',x=>x.sections[0].citedUnits.pop()],
 ['inserts uncited prose',x=>x.sections[0].text='A successful whole life.'],
 ['invents cross-palace influence',x=>x.palaces[0].crossRefs={influence:'phuc_duc'}],
 ['promotes unresolved formation',x=>x.formations[0].expected='APPLIES'],
 ['drops P4 correction lineage',x=>delete x.lineage.p4Corrections],
 ['wrong-valid source pointer',x=>x.unitRefs[0].source=x.unitRefs[1].source],
 ['stale file hash',x=>x.inputs[0].sha256='0'.repeat(64)],
 ['duplicate pin',x=>x.inputs.push(x.inputs[0])],
 ['unpins source',x=>x.inputs.shift()],
 ['changes chosen school',x=>x.chartRef.chuMenhBy='menhChi'],
 ['borrows VCD unit',x=>x.palaces.find(p=>p.palaceId==='huynh_de').unitIds.push(x.unitRefs[0].unitId)]
])test('reject projection mutation: '+name,()=>{const x=clone(doc);mutate(x);assert.throws(()=>validate(x));});
test('own-property pointers reject prototype traversal and malformed escape',()=>{assert.throws(()=>pointer({},'/toString'));assert.throws(()=>pointer({},'/__proto__'));assert.throws(()=>pointer({'x~3':1},'/x~3'));assert.equal(pointer({'x/y':{'~':3}},'/x~1y/~0'),3);});
test('materialization rejects path escape, unpinned and wrong target hashes',()=>{
 const ref=doc.unitRefs[0].source;
 for(const r of [{...ref,path:'docs/../../etc/passwd'},{...ref,path:'docs/no-such-file.json'},{...ref,sha256:'x'},{...ref,pointer:'/units/99999'}])assert.throws(()=>resolveRef(r,doc.inputs));
});
test('expanded references preserve full clauses, conditions, exclusions, disputes and witnesses',()=>{
 const expanded=materialize(doc),p2=read('docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json');
 assert.deepEqual(expanded.unitRefs.map(x=>x.source.value),p2.units);
 assert.deepEqual(expanded.lineage.p4Corrections.value,read('docs/knowledge/research/v3-p4-ref001-palace-dossiers/reconciliation.authored.json'));
 assert.equal(expanded.unitRefs.find(x=>x.unitId==='CSI-v1-thien_phu-menh-16').source.value.clause,null);
});
test('F02 and F03 abstract expected controls are source-derived and make no chart-oracle claim',()=>{assert.notEqual(a.fixtures[0].negative.bodyBranch,a.fixtures[0].negative.menhBranch);assert.notEqual(a.fixtures[1].control.yearChiResult,a.fixtures[1].control.menhChiResult);assert.equal(a.fixtures[1].nonDiscriminating.bothResults,'Văn Khúc');});
test('CLI expanded output drains piped stdout completely',()=>{
 const r=spawnSync(process.execPath,[resolve(HERE,'build.mjs'),'--expanded'],{cwd:ROOT,encoding:'utf8',maxBuffer:12*1024*1024});assert.equal(r.status,0,r.stderr);assert.equal(r.stdout,serialize(materialize(doc)));
});
