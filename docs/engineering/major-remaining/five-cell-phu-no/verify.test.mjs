// Structural/source regression only: no interpretation unit, authority or approval is created.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {castLocalChart} from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import {evaluateSemanticCondition,factsForChart} from '../../../../backend/src/knowledge/semantics/condition.js';
import {makeLeafContext} from '../../../../backend/src/knowledge/semantics/contextualLeaves.js';
const root=new URL('../../../../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8'),sha=s=>createHash('sha256').update(s).digest('hex');
const source=JSON.parse(fs.readFileSync(new URL('./source-bindings.json',import.meta.url))),fixtures=JSON.parse(fs.readFileSync(new URL('./engine-casts.json',import.meta.url)));
const keys=['tham_lang:phu_the','thien_co:no_boc'];
function verifySource(s){
 assert.equal(s.scope,'STRUCTURAL_ENGINE_CAST_AND_SOURCE_BLOCKERS_ONLY');
 assert.equal(s.sourcePath,'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt');
 assert.equal(s.sourceLfSha256,'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
 const text=read(s.sourcePath).replaceAll('\r\n','\n');assert.equal(sha(text),s.sourceLfSha256);
 assert.deepEqual(s.cells.map(c=>c.starId+':'+c.palaceId),keys);
 assert.equal(s.decisionPath,'docs/planning/adoption/M3-D1-D6.ai-delegated.json');
 const decision=read(s.decisionPath);assert.equal(sha(decision),s.decisionSha256);
 assert(JSON.parse(decision).scope.leftUnresolved.includes('DK.D1 extension to P2 palace units'));
 const expectedLines=[[577,586],[714,720,724]];
 s.cells.forEach((c,i)=>{
  assert.deepEqual(c.sourceSpans.map(r=>r.line),expectedLines[i]);
  assert(c.unresolved.includes('DK.D1 extension to P2 palace units'));
  c.sourceSpans.forEach(r=>{const line=text.split('\n')[r.line-1];assert.equal(r.original,line);assert.equal(sha(line),r.lfSha256);});
 });
}
const host=(starId,target)=>({op:'star_present',target,starId});
const evaluate=(chart,node)=>evaluateSemanticCondition(node,factsForChart(chart),makeLeafContext({}).ctx).status;
test('exact complete host/reciprocal source entries and unselected palace scope stay bound',()=>verifySource(source));
test('all eight actual engine casts preserve physical host and cohost anchors',()=>{
 assert.equal(fixtures.kind,'ENGINE_CAST');assert.equal(fixtures.independentNatalOracle,false);
 assert.deepEqual(Object.keys(fixtures.witnesses).sort(), keys.flatMap(k => ['host_present','host_absent',...(k.startsWith('tham_lang:')?['cohost_tu_vi','cohost_liem_trinh']:['cohost_thai_am','cohost_thien_luong'])].map(role => k+':'+role)).sort());
 for(const [key,w] of Object.entries(fixtures.witnesses)){
  const [star,palace,role]=key.split(':'),cast=castLocalChart(w.cast);assert.equal(cast.calendar.certainty,'COMPUTED');
  const p=cast.normalizedChart.palaces.find(p=>p.functionId===palace);assert.equal(p.branchId,w.branchId);assert.deepEqual(p.stars.map(s=>s.starId),w.starIds);
  assert.equal(evaluate(cast.normalizedChart,host(star,palace)),role==='host_absent'?'NO_MATCH':'MATCH');
  if(role.startsWith('cohost_'))assert.equal(evaluate(cast.normalizedChart,{op:'same_palace',target:palace,starIds:[star,role.slice(7)]}),'MATCH');
 }
});
test('unapproved source brightness stays unresolved on matching real casts and false on absent hosts',()=>{
 for(const cell of source.cells)for(const role of ['host_present','host_absent']){
  const w=fixtures.witnesses[`${cell.starId}:${cell.palaceId}:${role}`],c=castLocalChart(w.cast).normalizedChart;
  // This is only the 入廟 fragment, not a full condition or interpretation for either cell.
  const fragment={op:'and',items:[host(cell.starId,cell.palaceId),{op:'brightness',target:cell.palaceId,star:cell.starId,grades:['M']}]};
  assert.equal(evaluate(c,fragment),role==='host_absent'?'NO_MATCH':'UNRESOLVED');
  assert.equal(evaluate(c,{op:'and',items:[host(cell.starId,cell.palaceId),{op:'unresolved',operand:'formation'}]}),role==='host_absent'?'NO_MATCH':'UNRESOLVED');
 }
});
test('source/identity/line omission and false scope promotions are rejected',()=>{
 for(const mutate of [s=>s.scope='APPLIES',s=>s.cells[0].starId='tu_vi',s=>s.cells[1].palaceId='menh',s=>s.cells[0].sourceSpans.pop(),s=>s.cells[1].sourceSpans[0].original+='改',s=>s.cells[0].unresolved=[],s=>s.decisionSha256='0'.repeat(64)]){
  const changed=structuredClone(source);mutate(changed);assert.throws(()=>verifySource(changed));
 }
});
