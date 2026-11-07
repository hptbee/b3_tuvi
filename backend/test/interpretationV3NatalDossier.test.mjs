// Existing P2/P3/P4 equivalence is engineering regression; natal outcomes use independent #227 source cells.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {loadP2ExecutionCorpus} from '../src/knowledge/semantics/interpretationV3/p2Corpus.js';
import {loadPalaceDossierRuntime,buildPalaceDossiers} from '../src/knowledge/semantics/interpretationV3/palaceDossiers.js';
import {loadWholeChartRuntime,buildWholeChartDossier,validateWholeChartDossier} from '../src/knowledge/semantics/interpretationV3/wholeChartDossier.js';
import {createChartPreview} from '../src/knowledge/semantics/interpretationV3/preview/chartDto.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {defaultV3Release} from '../src/knowledge/v3Release/v3Runtime.js';
import {V3_COMMITTED_RUNTIME_RELEASED_COUNT} from './fixtures/v3CommittedRelease.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),corpus=loadP2ExecutionCorpus(root),p4=loadPalaceDossierRuntime(root,corpus),runtime=loadWholeChartRuntime(root,corpus,p4);
const independent=JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-p5-domain-completeness/completeness-evidence.json',import.meta.url)));
function cast(f){const [year,month,day]=f.solar.split('-').map(Number),input={day,month,year,hour:f.hourIndex*2,gender:f.sex==='female'?-1:1};
 const chart=castLocalChart(input).normalizedChart,p=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});assert.equal(p.valid,true);return {chart,handle:p.handle,dossier:buildWholeChartDossier(runtime,p.handle)};}
const ref=cast(independent.contexts.find(f=>f.id==='REF001'));
test('Ref001 delta is five separate natal identities; all119 P2 units and all12 P4/P3 results remain identical',()=>{
 const before=buildPalaceDossiers(p4,ref.handle),after=ref.dossier;
 for(const key of ['units','formations','interactions','relations','disputes'])assert.deepEqual(after[key],before[key],key);
 assert.deepEqual(after.palaces,before.dossiers);assert.equal(Object.keys(after.units).length,119);assert.equal(after.palaces.length,12);
 const n=after.natalRelations;assert.equal(n.unitIds.length,5);assert.equal(n.sourcePassageCount,2);assert.equal(n.method,'NONE');
 assert.deepEqual(n.unitIds.map(id=>n.units[id].applicability.result),['DOES_NOT_APPLY','DOES_NOT_APPLY','APPLIES','DOES_NOT_APPLY','APPLIES']);
 assert.deepEqual(n.sections.find(s=>s.kind==='unfavourable').citedUnits,['H-MC-03','H-HOUR-02']);
 assert.equal(n.sections.find(s=>s.kind==='favourable'),undefined);
 assert.ok(n.unitIds.every(id=>!Object.hasOwn(after.units,id)&&n.units[id].unit.scope==='NATAL_RELATION'));
 assert.deepEqual(after.gaps.filter(g=>g.status==='NO_UNIT').map(g=>g.gapId),['P5-G-THAN','P5-G-YIN','P5-G-LORD']);
 assert.deepEqual(after.gaps.find(g=>g.gapId==='P5-G-CUC').remainingRelations,['SAME','OVERCOME_BY']);
 assert.ok(after.candidates.every(c=>!c.executableUnit));assert.equal(defaultV3Release.releasedCount(),V3_COMMITTED_RUNTIME_RELEASED_COUNT);
});
test('all nine P5 fixtures retain independent45 applicability outcomes and prepared source/fact provenance',()=>{
 for(const f of independent.contexts){
  const current=f.id==='REF001'?ref:cast(f),d=current.dossier,n=d.natalRelations;
  assert.ok(Buffer.byteLength(JSON.stringify(createChartPreview(d,{kind:'chart',chartId:'a'.repeat(128)},current.handle)))<=256*1024,f.id);
  for(const row of independent.predicateMatrix){
   const expected=row.cells.find(c=>c.fixtureId===f.id).sourcePredicateTruth;
   const entry=n.units[row.unitId];assert.equal(entry.applicability.result,expected==='MATCH'?'APPLIES':'DOES_NOT_APPLY',`${f.id}/${row.unitId}`);
   assert.equal(entry.calculationRevision,d.calculationRevision);assert.equal(entry.unit.binding.sourceProfile,row.sourceProfile);
   assert.equal(entry.unit.status.editorialRelease,'WITHHELD');assert.ok(entry.unit.binding.sources.some(s=>s.role==='primary'));
  }
  assert.deepEqual(n.facts.provenance.profile,d.chartRef);assert.equal(n.facts.provenance.calculationRevision,d.calculationRevision);
 }
});
test('private wire remains bounded and lossless; missing fact and stale/source/statement/status mutations fail closed',()=>{
 const wire=createChartPreview(ref.dossier,{kind:'chart',chartId:'natal-ref001'},ref.handle);
 assert.equal(wire.schemaVersion,'v3-chart-preview/2');assert.ok(Buffer.byteLength(JSON.stringify(wire))<=256*1024);
 const zip=Buffer.from(wire.natalRelations.data,'base64');assert.ok(zip.length<=8*1024);
 const decoded=gunzipSync(zip);assert.equal(decoded.length,wire.natalRelations.uncompressedBytes);assert.ok(decoded.length<=32*1024);
 const n=JSON.parse(decoded);assert.equal(n.unitIds.length,5);assert.equal(Object.keys(wire.units).length,119);
 assert.match(n.units['H-MC-03'].unit.statement.original,/rất xấu dù.*độ số/);assert.match(n.units['H-MC-02'].unit.statement.vietnameseGloss,/không bằng/);
 assert.deepEqual(n.units['H-HOUR-02'].unit.condition,ref.dossier.natalRelations.units['H-HOUR-02'].unit.condition);
 for(const change of [d=>delete d.natalRelations.units['H-MC-01'],d=>d.natalRelations.units['H-MC-03'].unit.statement.original='generic',
  d=>d.natalRelations.units['H-MC-03'].unit.binding.sources=[],d=>d.natalRelations.units['H-HOUR-02'].calculationRevision='stale',
  d=>d.natalRelations.units['H-HOUR-02'].applicability.result='APPLIES_UNDER_CONVENTION',d=>d.natalRelations.units['H-MC-01'].unit.status.editorialRelease='RELEASED']){
  const bad=structuredClone(ref.dossier);change(bad);assert.equal(validateWholeChartDossier(bad,ref.dossier,ref.handle).valid,false);
 }
 const missing=structuredClone(ref.chart);missing.banMenh=null;
 const p=prepareV3Chart(missing,{...LOCAL_PROFILE,hourBranch:7});assert.equal(p.valid,true);
 const d=buildWholeChartDossier(runtime,p.handle);
 assert.equal(d.natalRelations.facts.values.BIRTH_YEAR_NAP_AM_ELEMENT,null);
 assert.ok(Object.entries(d.natalRelations.units).filter(([id])=>id.startsWith('H-MC')).every(([,e])=>e.applicability.result==='NOT_EVALUABLE'));
 assert.equal(validateWholeChartDossier(ref.dossier,ref.dossier,p.handle).valid,false);
});
