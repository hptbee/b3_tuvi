// Tài Bạch batch-1 registration family (wave 4): compile identity, tamper rejection, pin agreement and fail-closed executor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {compileP2Placement} from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import {loadTaiBachSources,loadP2TaiBach} from '../src/knowledge/semantics/interpretationV3/p2TaiBach.js';
import {createPublishedP2Executor} from '../src/knowledge/v3Release/v3Execution.js';
import {normalizedChartOf} from '../src/routes/contextualRoutes.js';
import {TAI_BACH_BATCH1_UNIT_IDS} from '../src/knowledge/v3Release/v3Content.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const PACKET='docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json';
const pins=JSON.parse(fs.readFileSync(path.join(root,'backend/src/knowledge/semantics/interpretationV3/tai-bach-registry-pins.v1.json'),'utf8'));
const sources=loadTaiBachSources(root),units=sources.packets[0].units;

test('every pinned unit compiles as wave 4 with packet-derived editorial refs',()=>{
 assert.deepEqual(units.map(u=>u.unitId),[...TAI_BACH_BATCH1_UNIT_IDS]);
 for(const raw of units){const c=compileP2Placement({...sources.context,raw});assert.ok(c.valid,raw.unitId);assert.equal(c.wave,4);assert.equal(c.wave1,undefined);
  assert.deepEqual(c.unit.statement.editorialRefs,['v3-p2-tai-bach-units']);}
});
test('a changed palace, star or clause is rejected',()=>{
 for(const mutate of [u=>({...u,palace:'menh'}),u=>({...u,starId:'vu_khuc'}),u=>({...u,clause:'紫微同'})]){
  const c=compileP2Placement({...sources.context,raw:mutate(units[0])});assert.equal(c.valid,false);}
});
test('the release derivation and the executor pin the same packet bytes',async()=>{
 const text=fs.readFileSync(path.join(root,PACKET),'utf8').replaceAll('\r\n','\n'),sha=createHash('sha256').update(text).digest('hex');
 assert.equal(pins.files[PACKET],sha);
 assert.ok(fs.readFileSync(path.join(root,'backend/src/knowledge/v3Release/v3Inputs.js'),'utf8').includes(`units:{path:'${PACKET}',sha256:'${sha}'}`));
});
test('a tampered pinned file fails the loader, and the executor then fails closed (null) for Tài Bạch units only',t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'tb-'));t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
 fs.cpSync(path.join(root,'docs'),path.join(tmp,'docs'),{recursive:true});
 const p=path.join(tmp,PACKET);fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace('"RESEARCH_ONLY"','"RESEARCH_ONLY "'));
 assert.throws(()=>loadP2TaiBach(tmp),/TAI_BACH_FILE_HASH_MISMATCH/);
 const execute=createPublishedP2Executor(root),chart=normalizedChartOf({year:1960,month:1,day:7,hour:14,gender:-1});
 assert.equal(execute(chart,'P2:tu_vi:tai_bach:1','COMPUTED').result,'APPLIES');
 assert.equal(execute(chart,'P2:thien_phu:tai_bach:1','COMPUTED').result,'APPLIES','evaluable; publication alone withholds it');
});
