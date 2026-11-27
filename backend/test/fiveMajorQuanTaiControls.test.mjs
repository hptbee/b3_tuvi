// Real chart-engine structural controls, not source authentication or interpretation applicability.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
const root=new URL('../../',import.meta.url);
const fixture=JSON.parse(fs.readFileSync(new URL('test/fixtures/five-major-cells/quan-tai.engine-cast.json',new URL('../',import.meta.url)),'utf8'));
const artifact=JSON.parse(fs.readFileSync(new URL('backend/src/knowledge/v3Release/v3-release.v1.json',root),'utf8'));
const targets=[['vu_khuc','quan_loc','tham_lang'],['thai_am','tai_bach','thien_dong']];
function verify(data){
 assert.equal(data.schema,'b3.engine-cast-structural-controls/1');
 assert.equal(data.classification,'ENGINE_CAST');assert.equal(data.scope,'STRUCTURAL_ONLY_NOT_INTERPRETATION_APPLICABILITY');assert.equal(data.publication,'NOT_REGISTERED');
 assert.deepEqual(data.cells.map(c=>[c.starId,c.palaceId,c.cohost]),targets);
 assert.deepEqual(data.sourceBindings.map(r=>[r.path,r.startLine,r.endLine]),[["docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt",737,743],["docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt",633,645]]);
 for(const ref of data.sourceBindings){
  const span=fs.readFileSync(new URL(ref.path,root),'utf8').replaceAll('\r\n','\n').split('\n').slice(ref.startLine-1,ref.endLine).join('\n');
  assert.equal(createHash('sha256').update(span).digest('hex'),ref.sha256);
 }
 for(const cell of data.cells)for(const [role,expected]of[['positive',true],['negative',false]]){
  const w=cell[role],cast=castLocalChart(w.input);assert.equal(cast.calendar.certainty,'COMPUTED');
  const palace=cast.normalizedChart.palaces.find(p=>p.functionId===cell.palaceId);assert.ok(palace);
  assert.equal(palace.branchId,w.branchId);const ids=palace.stars.map(s=>s.starId);
  assert.ok(ids.includes(cell.starId));assert.equal(ids.includes(cell.cohost),expected);
  assert.deepEqual(ids.filter(id=>[cell.starId,cell.cohost].includes(id)),w.stars);
 }
}
test('exact source scope and real ENGINE_CAST cohost positive/host-present negative controls',()=>verify(fixture));
test('structural matches do not create canonical units or public readings',()=>{
 for(const cell of fixture.cells)assert.deepEqual(artifact.candidates.filter(c=>c.publicContent?.starId===cell.starId&&c.publicContent?.palace===cell.palaceId&&(c.publicContent?.cohostStarIds??[]).includes(cell.cohost)),[]);
 assert.equal(castLocalChart(fixture.uncertainInput).calendar.certainty,'BOUNDARY_UNCERTAIN');
});
test('source identity, scope, fabricated placements and release promotion are rejected',()=>{
 for(const mutate of [x=>x.sourceBindings.pop(),x=>x.sourceBindings[0].sha256='0'.repeat(64),x=>x.cells[0].palaceId='menh',x=>x.cells[1].cohost='thai_duong',x=>x.cells[0].positive.branchId=12,x=>x.cells[1].negative.stars.push('thien_dong'),x=>x.publication='RELEASED',x=>x.scope='APPLIES']){
  const copy=structuredClone(fixture);mutate(copy);assert.throws(()=>verify(copy));
 }
});
