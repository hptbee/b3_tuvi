// #227 source-derived expectations, not engine-generated goldens. Mutations below are synthetic controls.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadNatalRelationCorpus} from '../src/knowledge/semantics/interpretationV3/natalRelationCorpus.js';
import {compileNatalRelation,validateNatalRelationUnit,prepareNatalRelationUnit,evaluateNatalRelationLeaf,inspectNatalOperands} from '../src/knowledge/semantics/interpretationV3/natalRelationUnit.js';
import {prepareV3Chart,evaluateV3Batch,inspectV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
const root=fileURLToPath(new URL('../../',import.meta.url)),corpus=loadNatalRelationCorpus(root);
const evidence=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p5-domain-completeness/completeness-evidence.json',import.meta.url)));
const inputOf=f=>{const [year,month,day]=f.solar.split('-').map(Number);return {year,month,day,hour:f.hourIndex*2,gender:f.sex==='female'?-1:1};};
const prepared=input=>{const chart=castLocalChart(input).normalizedChart,p=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});assert.equal(p.valid,true);return {chart,handle:p.handle};};
const batch=handle=>{const r=evaluateV3Batch(corpus.entries.map(e=>e.handle),handle);assert.equal(r.valid,true);return r.results;};
const ref=prepared(inputOf(evidence.contexts.find(f=>f.id==='REF001')));
test('AM-H-FACT prepares exactly five immutable source-bound /4 units, never raw proposals or BODY',()=>{
 assert.deepEqual(corpus.entries.map(e=>e.id),['H-MC-01','H-MC-02','H-MC-03','H-HOUR-01','H-HOUR-02']);
 for(const e of corpus.entries){
  assert.equal(e.unit.scope,'NATAL_RELATION');assert.equal(e.unit.schemaVersion,'b3.interpretation-v3/4');
  assert.equal(Object.hasOwn(e.unit.anchors,'stars'),false);assert.equal(e.unit.provenance.originalProposal.readiness.execution,'EXECUTION_NOT_AUTHORIZED');
  assert.equal(e.unit.status.editorialRelease,'WITHHELD');assert.ok(Object.isFrozen(e.unit));
  assert.equal(validateNatalRelationUnit(e.unit,corpus.context).valid,true);
  assert.equal(prepareNatalRelationUnit(e.unit.provenance.originalProposal,corpus.context).valid,false);
 }
 assert.throws(()=>compileNatalRelation('H-BODY-01',corpus.context),/NOT_ADOPTED/);
 assert.throws(()=>compileNatalRelation('H-BODY-02',corpus.context),/NOT_ADOPTED/);
 assert.equal(evaluateV3Batch([{unitId:'H-MC-03'}],ref.handle).valid,false);
});
test('all45 independent source-predicate cells on nine server-cast natal contexts pass canonical applicability',()=>{
 let cells=0;
 for(const fixture of evidence.contexts){
  const {handle}=prepared(inputOf(fixture)),actual=new Map(batch(handle).map(r=>[r.unitId,r]));
  const facts=inspectNatalOperands({...inspectV3Chart(handle),normalized:inspectV3Chart(handle).chart});
  assert.equal(facts.values.BIRTH_YEAR_NAP_AM_ELEMENT,fixture.birthElement,fixture.id);
  assert.equal(facts.values.CUC_ELEMENT,fixture.cucElement,fixture.id);
  assert.equal(facts.values.MENH_BRANCH,fixture.menh+1,fixture.id);
  assert.equal(facts.values.NATIVE_HOUR_BRANCH,fixture.hourIndex+1,fixture.id);
  for(const row of evidence.predicateMatrix){
   const expected=row.cells.find(c=>c.fixtureId===fixture.id).sourcePredicateTruth;
   assert.equal(actual.get(row.unitId).result,expected==='MATCH'?'APPLIES':'DOES_NOT_APPLY',`${fixture.id}/${row.unitId}`);
   assert.deepEqual(actual.get(row.unitId).conventions,[]);assert.deepEqual(actual.get(row.unitId).peers,[]);cells++;
  }
 }
 assert.equal(cells,45);
});
test('Ref001 source meanings/qualifiers and node provenance survive; no polarity-derived peer or arithmetic',()=>{
 const rows=batch(ref.handle);assert.deepEqual(rows.map(r=>r.result),['DOES_NOT_APPLY','DOES_NOT_APPLY','APPLIES','DOES_NOT_APPLY','APPLIES']);
 const byId=Object.fromEntries(corpus.entries.map(e=>[e.id,e.unit]));
 assert.match(byId['H-MC-01'].statement.original,/không bằng Bản Mệnh sinh Cục/);
 assert.match(byId['H-MC-02'].statement.vietnameseGloss,/không bằng/);
 assert.match(byId['H-MC-03'].statement.original,/rất xấu dù.*độ số cũng bị chiết giảm một phần/);
 assert.match(byId['H-HOUR-01'].alternatives.join(' '),/\[己\/巳\]/);
 for(const result of rows){for(const n of result.determiningNodes){assert.equal(n.origin,'SOURCE_STATED');assert.equal(n.originRef.recordId,result.unitId);assert.equal(n.originRef.path,n.path);assert.ok(n.evidence.length);}}
 const hour=rows.find(r=>r.unitId==='H-HOUR-02').determiningNodes.find(n=>n.side==='condition');
 assert.deepEqual(hour.relation,{left:'YANG',right:'YIN',operator:'OPPOSITE_CLASS'});
});
test('missing/invalid calculated operands are NOT_EVALUABLE; generic engine strings are never source meanings',()=>{
 const evaluate=chart=>{const p=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:7});assert.equal(p.valid,true);return batch(p.handle);};
 for(const change of [c=>c.banMenh=null,c=>c.banMenh='Giáp Mộc',c=>c.cuc.number=99,c=>c.cuc.name='Kim tứ cục']){
  const chart=structuredClone(ref.chart);change(chart);const rows=evaluate(chart);
  rows.filter(r=>r.unitId.startsWith('H-MC')).forEach(r=>{assert.equal(r.result,'NOT_EVALUABLE');assert.ok(r.errors.some(e=>e.code==='NATAL_REQUIRED_FACT_MISSING'));});
 }
 const missing=structuredClone(ref.chart);delete missing.input.hour;assert.ok(evaluate(missing).every(r=>r.result==='NOT_EVALUABLE'));
 const text=structuredClone(ref.chart);text.cucKhacMenh='Mệnh sinh Cục';text.thuanLy='Âm Dương thuận lý';text.amDuong='Dương Nữ';
 assert.deepEqual(evaluate(text).map(r=>r.result),batch(ref.handle).map(r=>r.result));
});
test('source/profile/predicate/origin/exclusion/attribution/digest changes cannot mint execution handles',()=>{
 for(const original of corpus.entries){
  for(const change of [u=>u.binding.sourceProfile='UNAPPROVED',u=>u.binding.calculationProfile.schoolId='other',u=>u.condition.left='MENH_BRANCH',
   u=>u.condition.relation='SAME',u=>u.condition.origin='PROJECT_CONVENTION',u=>delete u.condition.origin,u=>u.condition.evidence=[],
   u=>u.condition.originRef.path='$.items[1]',u=>u.exclusion=null,u=>u.binding.sources=[],u=>u.statement.vietnameseGloss='generic prediction',
   u=>u.status.editorialRelease='RELEASED',u=>u.anchors.stars=[{starId:'tu_vi',role:'host'}],u=>u.relations=[{peerEffect:'LIVE_PEER'}]]){
   const unit=structuredClone(original.unit);change(unit);assert.equal(prepareNatalRelationUnit(unit,corpus.context).valid,false,original.id);
  }
 }
 const context=structuredClone(corpus.context),path=Object.keys(context.documents)[0];context.documents[path]+=' ';
 assert.throws(()=>compileNatalRelation('H-MC-01',context),/INPUT_PIN/);
 const source=structuredClone(corpus.context);source.materials[Object.keys(source.materials)[0]]+='\n'; // harmless trailing data does not authenticate anything
 const bound=corpus.entries[0].unit.binding.sources[0];source.materials[bound.path]=source.materials[bound.path].replace(/./u,'X');
 // Corrupt the exact bound line, irrespective of a source's prefix.
 const lines=source.materials[bound.path].split('\n');lines[bound.startLine-1]+='X';source.materials[bound.path]=lines.join('\n');
 assert.throws(()=>compileNatalRelation('H-MC-01',source),/SOURCE_HASH/);
 let reads=0;const getter={get schemaVersion(){reads++;return 'b3.interpretation-v3/4';}};
 assert.equal(validateNatalRelationUnit(getter,corpus.context).valid,false);assert.equal(reads,0);
});
test('144 synthetic branch pairs preserve complementary matching/opposite classes; undefined meaning stays unresolved',()=>{
 const source=inspectV3Chart(ref.handle),base={...source,normalized:source.chart};
 const a=corpus.entries.find(e=>e.id==='H-HOUR-01').unit,b=corpus.entries.find(e=>e.id==='H-HOUR-02').unit;
 for(let hour=1;hour<=12;hour++)for(let menh=1;menh<=12;menh++){
  const chart={...base,chartRef:{...base.chartRef,hourBranch:hour},normalized:{...base.normalized,palaces:base.normalized.palaces.map(p=>p.functionId==='menh'?{...p,branchId:menh}:p)}};
  const x=evaluateNatalRelationLeaf(a.condition,chart,a),y=evaluateNatalRelationLeaf(b.condition,chart,b);
  assert.notEqual(x.status,y.status);assert.equal(x.status,(hour%2===menh%2)?'MATCH':'NO_MATCH');
 }
 const mc=corpus.entries[0].unit;
 assert.equal(evaluateNatalRelationLeaf({...mc.condition,relation:'UNDEFINED'},base,mc).status,'UNRESOLVED');
 assert.equal(evaluateNatalRelationLeaf(mc.condition,base,{...mc,binding:{...mc.binding,sourceProfile:'QING_QUANSHU'}}).requiredInputMissing,true);
 const reversed=structuredClone(a);reversed.condition.relation='OPPOSITE_CLASS';assert.equal(prepareNatalRelationUnit(reversed,corpus.context).valid,false);
});
