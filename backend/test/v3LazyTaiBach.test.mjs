// SOURCE_COMPARATIVE source pins plus real ENGINE_CAST geometry; no publication approvals.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const packetPath='docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json';
const packet=JSON.parse(fs.readFileSync(path.join(root,packetPath),'utf8'));
const taiUnit=packet.units.find(unit=>unit.unitId==='P2:tu_vi:tai_bach:1');
const witness=role=>taiUnit.witnesses.find(w=>w.role===role);
const chartOf=input=>castLocalChart(input).normalizedChart;
const pilotChart=chartOf({year:1993,month:3,day:10,hour:12,gender:1});
const taiChart=chartOf(witness('positive').cast);
const warning='V3 Tài Bạch registry unavailable';

function temporarySources(t){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-lazy-tai-'));
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.cpSync(path.join(root,'docs'),path.join(dir,'docs'),{recursive:true});
 fs.cpSync(path.join(root,'backend/src'),path.join(dir,'backend/src'),{recursive:true});
 return dir;
}
function withWarnings(run){
 const old=console.error,actual=[];console.error=(...args)=>actual.push(args);
 try{return run(actual);}finally{console.error=old;}
}

for(const corruption of ['missing','changed'])test(`unrelated ${corruption} Tai source is deferred; selected-family failure stays cached`,t=>{
 const dir=temporarySources(t),file=path.join(dir,packetPath),bytes=fs.readFileSync(file);
 if(corruption==='missing')fs.unlinkSync(file);else fs.appendFileSync(file,'\nchanged');
 withWarnings(warnings=>{
  const execute=createPublishedP2Executor(dir);
  assert.deepEqual(warnings,[],'an unused Tai family must not be loaded or warned about');
  assert.equal(execute(pilotChart,'P2:vu_khuc:thien_di:2','COMPUTED').result,'APPLIES');
  assert.equal(execute(taiChart,'P2:tu_vi:tai_bach:999','COMPUTED'),null);
  assert.equal(execute(taiChart,taiUnit.unitId,'COMPUTED',{underDecision:true}),null);
  assert.deepEqual(warnings,[],'unregistered or unauthorized units cannot trigger a family load');
  assert.equal(execute(taiChart,taiUnit.unitId,'COMPUTED'),null);
  assert.deepEqual(warnings,[[warning]],'the first actual Tai request validates source and fails closed');
  fs.writeFileSync(file,bytes);
  assert.equal(execute(taiChart,taiUnit.unitId,'COMPUTED'),null,'restoring source cannot revive a failed executor');
  assert.equal(execute(taiChart,'P2:thien_phu:tai_bach:1','COMPUTED'),null,'all Tai units share the failed family state');
  assert.deepEqual(warnings,[[warning]],'no retry or repeated diagnostic after failure');
  assert.equal(execute(pilotChart,'P2:vu_khuc:thien_di:2','COMPUTED').result,'APPLIES','Tai failure stays isolated');
 });
});

test('a fresh executor on the repaired same root retains real Tai conditions, Rule E and unknown closure',t=>{
 const dir=temporarySources(t),file=path.join(dir,packetPath),bytes=fs.readFileSync(file);fs.unlinkSync(file);
 withWarnings(warnings=>{
  const failed=createPublishedP2Executor(dir);assert.equal(failed(taiChart,taiUnit.unitId,'COMPUTED'),null);
  assert.deepEqual(warnings,[[warning]]);fs.writeFileSync(file,bytes);warnings.length=0;
  const execute=createPublishedP2Executor(dir);
  assert.deepEqual(warnings,[]);
  for(const role of ['positive','positive_with_malefic','negative_wrong_cohost','negative_solo_host']){
   const fixture=witness(role);assert.ok(fixture,role);
   const row=execute(chartOf(fixture.cast),taiUnit.unitId,'COMPUTED');
   assert.equal(row.unitId,taiUnit.unitId);assert.equal(row.result,fixture.expected,role);
  }
  for(const certainty of [undefined,'UNKNOWN','BOUNDARY_UNCERTAIN']){
   const row=execute(taiChart,taiUnit.unitId,certainty);
   assert.notEqual(row?.result,'APPLIES',String(certainty));
  }
  assert.deepEqual(warnings,[]);
 });
});
