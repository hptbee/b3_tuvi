// SOURCE_COMPARATIVE pins and ENGINE_CAST witnesses; no editorial or publication authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadP2TaiBach,loadPublishedP2TaiBach,verifyTaiBachPublishedClosure} from '../src/knowledge/semantics/interpretationV3/p2TaiBach.js';
import {preparedP2Data} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {p2RegistryMembers} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const pins=JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/tai-bach-registry-pins.v1.json',import.meta.url)));
const published=loadPublishedP2TaiBach(root),raw=published.sources.packets.flatMap(p=>p.units);
const ids=new Set(raw.map(u=>u.unitId));
const copy=x=>structuredClone(x);

test('published family retains identical preparation and full-corpus applicability on every real pinned witness',t=>{
 const full=loadP2TaiBach(root);
 assert.deepEqual(published.sources,full.sources);
 assert.deepEqual(published.relations,full.relations);
 assert.deepEqual(published.inventory,full.inventory);
 assert.equal(published.handles.length,24);
 assert.equal(pins.families.length,8);
 assert.deepEqual(Object.fromEntries(['tai_bach','thien_di','no_boc'].map(p=>[p,raw.filter(u=>u.palace===p).length])),{tai_bach:11,thien_di:8,no_boc:5});
 assert.deepEqual(published.handles.map(preparedP2Data),full.handles.map(preparedP2Data));
 assert.deepEqual(published.closure.cellDisputeIds,['CSI-D-033','CSI-D-034','CSI-D-035','CSI-D-037','CSI-D-043','CSI-D-044','CSI-D-046','CSI-D-048']);
 const disclosed=new Map(published.handles.flatMap(h=>preparedP2Data(h).disputes).map(d=>[d.id,d]));
 for(const id of published.closure.cellDisputeIds)assert.deepEqual(disclosed.get(id),full.relations.cellDisputes.find(d=>d.id===id));
 const casts=new Map(raw.flatMap(u=>u.witnesses).filter(w=>w.cast).map(w=>[JSON.stringify(w.cast),w.cast]));
 const results=new Set(),evaluated=new Map();
 assert.equal(casts.size,95);
 assert.equal(raw.flatMap(u=>u.witnesses).length,160);
 for(const input of casts.values()){
  const chart=castLocalChart(input).normalizedChart;
  const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  assert.equal(prepared.valid,true);
  const expected=evaluateV3Batch(p2RegistryMembers(full.registry).handles,prepared.handle);
  const actual=evaluateV3Batch(published.handles,prepared.handle);
  assert.equal(expected.valid,true);assert.equal(actual.valid,true);
  const byId=rows=>[...rows].sort((a,b)=>a.unitId.localeCompare(b.unitId));
  assert.deepEqual(byId(actual.results),byId(expected.results.filter(r=>ids.has(r.unitId))));
  evaluated.set(JSON.stringify(input),new Map(actual.results.map(row=>[row.unitId,row])));
  for(const row of actual.results){results.add(row.result);assert.deepEqual(row.peers,[]);}
 }
 // Assert the source's positive, excluded and unresolved outcomes as well as parity.
 for(const unit of raw){
  const data=preparedP2Data(published.handles.find(h=>h.unitId===unit.unitId));
  assert.deepEqual(data.sourceArchive,unit);
  assert.deepEqual(data.unit.provenance.blockers,unit.blockers);
  for(const witness of unit.witnesses){
   assert.equal(witness.kind,'ENGINE_CAST');
   const row=evaluated.get(JSON.stringify(witness.cast)).get(unit.unitId);
   assert.equal(row.result,witness.expected,`${unit.unitId}/${witness.id}`);
   if(witness.expected==='UNRESOLVED')assert.ok(row.unresolved.length||row.uncomputableAlternatives.length);
  }
 }
 // Missing chart context remains unknown/non-evaluable, never a positive shortcut.
 assert.deepEqual(evaluateV3Batch(published.handles,null),evaluateV3Batch(full.handles,null));
 assert.equal(evaluateV3Batch(published.handles,null).valid,false);
 assert.deepEqual([...results].sort(),['APPLIES','APPLIES_UNDER_CONVENTION','DOES_NOT_APPLY','EXCLUDED','UNRESOLVED']);
 t.diagnostic(`${casts.size} distinct ENGINE_CAST witnesses; results: ${[...results].sort().join(',')}`);
});

test('published closure rejects every peer reference mechanism and widened dispute dependencies',()=>{
 for(const edge of [
  {left:raw[0].unitId,right:'P2:unknown:menh:1'},
  {left:'external',right:raw[0].unitId},
  {left:'other',right:'external',absenceGuards:{[raw[0].unitId]:{condition:{}}}},
  {left:'other',right:'external',externalIdentity:{resolvesTo:[raw[0].unitId]}},
  {left:'other',right:'external',futureDependency:{unit:raw[0].unitId}}
 ]){
  const relations=copy(published.relations);relations.relations.push(edge);
  assert.throws(()=>verifyTaiBachPublishedClosure(relations,raw),/PEER_CLOSURE_REQUIRED/);
 }
 for(const patch of [{unitIds:['P2:unknown:menh:1']},{kind:'future_executable_dispute'},{kind:'witness_wording_variant'},{summary:raw[0].unitId},{summary:'P2:unknown:menh:1'},{cells:[raw[0].starId+':'+raw[0].palace]}]){
  const relations=copy(published.relations),d=relations.cellDisputes.find(d=>d.id==='CSI-D-033');Object.assign(d,patch);
  assert.throws(()=>verifyTaiBachPublishedClosure(relations,raw),/DISPUTE_CLOSURE_REQUIRED/);
 }
 for(const mutate of [d=>{d.summary={unitId:'P2:external:menh:1'};},d=>{d.locators[0].unitId='P2:external:menh:1';}]){
  const relations=copy(published.relations);mutate(relations.cellDisputes.find(d=>d.id==='CSI-D-033'));
  assert.throws(()=>verifyTaiBachPublishedClosure(relations,raw),/DISPUTE_CLOSURE_REQUIRED/);
 }
 for(const mutate of [
  ds=>ds.filter(d=>d.id!=='CSI-D-046'),
  ds=>[...ds,copy(ds.find(d=>d.id==='CSI-D-048'))],
  ds=>[...ds,{...copy(ds.find(d=>d.id==='CSI-D-048')),id:'CSI-D-UNKNOWN'}],
  ds=>ds.map(d=>d.id==='CSI-D-048'?{...d,cells:['thien_tuong:no_boc']}:d),
  ds=>ds.map(d=>d.id==='CSI-D-046'?{...d,kind:'reciprocal_divergence'}:d)
 ]){
  const relations=copy(published.relations);relations.cellDisputes=mutate(relations.cellDisputes);
  assert.throws(()=>verifyTaiBachPublishedClosure(relations,raw),/DISPUTE_CLOSURE_REQUIRED/);
 }
 for(const units of [raw.slice(1),[...raw,raw[0]],[...raw,{...raw[0],unitId:'P2:other:tai_bach:1'}],
  raw.map((u,i)=>i?u:{...u,unitId:'P2:other:tai_bach:1'}),
  raw.map((u,i)=>i?u:{...u,starId:'thien_phu'}),raw.map((u,i)=>i?u:{...u,palace:'thien_di'})])
  assert.throws(()=>verifyTaiBachPublishedClosure(published.relations,units),/UNIT_SCOPE/);
});

test('all thirteen complete pinned source inputs reject missing and changed bytes',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-published-tai-pins-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 assert.equal(Object.keys(pins.files).length,13);
 for(const ref of Object.keys(pins.files)){
  const dest=path.join(dir,ref);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,ref),dest);
 }
 for(const ref of Object.keys(pins.files)){
  const dest=path.join(dir,ref),bytes=fs.readFileSync(dest);
  fs.unlinkSync(dest);assert.throws(()=>loadPublishedP2TaiBach(dir),/ENOENT/);
  fs.writeFileSync(dest,Buffer.concat([bytes,Buffer.from('\nchanged')]));
  assert.throws(()=>loadPublishedP2TaiBach(dir),/TAI_BACH_FILE_HASH_MISMATCH/);
  fs.writeFileSync(dest,bytes);
 }
 assert.deepEqual(loadPublishedP2TaiBach(dir).inventory,published.inventory);
});
