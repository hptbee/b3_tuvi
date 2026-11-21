// Real fixed-source executor lifetime; mutations occur only in an isolated temporary copy.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {castLocalChart} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
test('palace preparation is cached at executor construction, not repeated per selected star',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-palace-lifetime-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.cpSync(path.join(root,'docs'),path.join(dir,'docs'),{recursive:true});
 fs.cpSync(path.join(root,'backend/src'),path.join(dir,'backend/src'),{recursive:true});
 const chart=castLocalChart({year:1993,month:3,day:10,hour:12,gender:1}).normalizedChart;
 const execute=createPublishedP2Executor(dir),pins=JSON.parse(fs.readFileSync(path.join(dir,'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json')));
 fs.unlinkSync(path.join(dir,pins.families[0].packetRef));
 const original=console.error,warnings=[];console.error=(...args)=>warnings.push(args);
 try{
  assert.equal(execute(chart,'P2:vu_khuc:thien_di:2','COMPUTED').result,'APPLIES');
  const id=Object.keys(pins.families[0].units)[0],row=execute(chart,id,'COMPUTED');
  assert.ok(row,'already verified palace source must remain available in the same executor');assert.equal(row.unitId,id);
  assert.deepEqual(warnings,[],'selection must not reload cached palace sources');
 }finally{console.error=original;}
});

// The Quan Lộc family is lazy, unlike the eager fixed palace family above.
test('Quan Loc source failure is isolated, cached closed, and retried only by a fresh executor',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-quan-loc-lifetime-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 fs.cpSync(path.join(root,'docs'),path.join(dir,'docs'),{recursive:true});
 fs.cpSync(path.join(root,'backend/src'),path.join(dir,'backend/src'),{recursive:true});
 const ref='docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',file=path.join(dir,ref),bytes=fs.readFileSync(file);
 const r2Units=JSON.parse(fs.readFileSync(path.join(dir,'docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json'),'utf8')).units;
 const unit=r2Units.find(u=>u.unitId==='P2:thai_duong:quan_loc:1');
 const chart=castLocalChart(unit.witnesses.find(w=>w.role==='positive_a').cast).normalizedChart;
 fs.unlinkSync(file);
 const original=console.error,warnings=[];console.error=(...args)=>warnings.push(args);
 try{
  const execute=createPublishedP2Executor(dir);
  assert.deepEqual(warnings,[],'an unused Quan Loc family does not load');
  assert.equal(execute(chart,unit.unitId,'COMPUTED'),null);
  assert.deepEqual(warnings,[['V3 Quan Lộc registry unavailable']]);
  fs.writeFileSync(file,bytes);
  assert.equal(execute(chart,unit.unitId,'COMPUTED'),null,'repair cannot revive the failed executor');
  assert.deepEqual(warnings,[['V3 Quan Lộc registry unavailable']],'failure is not retried');
  const fresh=createPublishedP2Executor(dir);
  assert.equal(fresh(chart,unit.unitId,'COMPUTED').result,'APPLIES');
  assert.deepEqual(warnings,[['V3 Quan Lộc registry unavailable']]);
 }finally{console.error=original;}
});
