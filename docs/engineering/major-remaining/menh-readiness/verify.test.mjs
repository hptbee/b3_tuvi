import test from 'node:test';
import assert from 'node:assert/strict';
import {packet,read,digest,verify} from './verify.mjs';
test('three source-bound units retain exact current unresolved readiness',()=>assert.deepEqual(verify(),{checkedUnits:3,adopted:0,registered:0,released:0}));
test('unselected S3, fabricated positive and source changes cannot establish readiness',()=>{
 for(const change of [x=>x.statementsSelected.push('S3'),x=>x.scope.leftUnresolved=[]]){
  const p=structuredClone(packet),path=p.sourcePins[0].path,data=JSON.parse(read(path));change(data);const text=JSON.stringify(data);
  p.sourcePins[0].sha256=digest(text);assert.throws(()=>verify(p,k=>k===path?text:read(k)));
 }
 const p=structuredClone(packet),path=p.sourcePins[3].path,data=JSON.parse(read(path));data.observations[0].result='APPLIES_UNDER_CONVENTION';const text=JSON.stringify(data);
 p.sourcePins[3].sha256=digest(text);assert.throws(()=>verify(p,k=>k===path?text:read(k)));
 assert.throws(()=>verify(packet,k=>read(k)+' '));
});
test('duplicate identities, false source readiness and publication promotion are refused',()=>{
 for(const change of [x=>x.sourcePins=[],x=>x.rows[1].unitId=x.rows[0].unitId,x=>x.rows[1].disposition='READY',x=>x.rows[2].publication='RELEASED']){const p=structuredClone(packet);change(p);assert.throws(()=>verify(p));}
});
