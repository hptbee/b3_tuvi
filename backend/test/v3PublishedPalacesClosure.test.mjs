// SOURCE_COMPARATIVE pins and ENGINE_CAST witnesses; no editorial or publication authority.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadP2Palaces,loadPublishedP2Palaces,verifyPalacesPublishedClosure} from '../src/knowledge/semantics/interpretationV3/p2Palaces.js';
import {preparedP2Data} from '../src/knowledge/semantics/interpretationV3/p2Preparation.js';
import {p2RegistryMembers} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart,evaluateV3Batch} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart,LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const pins=JSON.parse(fs.readFileSync(new URL('../src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json',import.meta.url)));
const published=loadPublishedP2Palaces(root),raw=published.sources.packets.flatMap(p=>p.units);
const ids=new Set(raw.map(u=>u.unitId));
const copy=x=>structuredClone(x);

test('published family retains identical preparation and full-corpus applicability on eight selected real pinned witnesses',t=>{
 const fullStart=performance.now(),full=loadP2Palaces(root),fullMs=performance.now()-fullStart;
 const boundedStart=performance.now();loadPublishedP2Palaces(root);const boundedMs=performance.now()-boundedStart;
 t.diagnostic(`source loaders (warm process, no HTTP): private ${fullMs.toFixed(1)}ms; bounded ${boundedMs.toFixed(1)}ms`);
 assert.deepEqual(published.sources,full.sources);
 assert.deepEqual(published.relations,full.relations);
 assert.deepEqual(published.inventory,full.inventory);
 const expectedUnitCount=pins.families.reduce((n,f)=>n+Object.keys(f.units).length,0);
 assert.equal(published.handles.length,expectedUnitCount);
 assert.equal(published.sources.packets.length,pins.families.length);
 assert.ok(published.handles.filter(h=>preparedP2Data(h).pendingDecisions?.length).length>0);
 assert.ok(published.handles.every(h=>preparedP2Data(h).relations.length===0));
 assert.equal(p2RegistryMembers(published.registry).recordCount,expectedUnitCount);
 assert.deepEqual(loadP2Palaces(root,{corpus:full.corpus}).handles.map(preparedP2Data),full.handles.map(preparedP2Data));
 assert.deepEqual(published.handles.map(preparedP2Data),full.handles.map(preparedP2Data));
 assert.ok(published.closure.cellDisputeIds.length>=31&&published.closure.cellDisputeIds.length<=published.relations.cellDisputes.length);
 assert.ok(published.closure.cellDisputeIds.includes('CSI-D-032')); // structural_impossible_branch, thien_co:tu_tuc (batch H), disclosure only
 const disclosed=new Map(published.handles.flatMap(h=>preparedP2Data(h).disputes).map(d=>[d.id,d]));
 for(const id of published.closure.cellDisputeIds)assert.deepEqual(disclosed.get(id),full.relations.cellDisputes.find(d=>d.id===id));
 // Bounded real natal casts: one witness for each declared role, plus a pending
 // decision unit, then packet order up to eight unique casts. No synthetic charts.
 const witnesses=raw.flatMap(u=>u.witnesses).filter(w=>w.kind==='ENGINE_CAST'&&w.cast);
 const roles=new Map(witnesses.map(w=>[w.role,w]));
 const candidates=[...roles.values(),...raw.filter(u=>preparedP2Data(published.handles.find(h=>h.unitId===u.unitId)).pendingDecisions?.length).map(u=>u.witnesses.find(w=>w.kind==='ENGINE_CAST'&&w.cast)).filter(Boolean),...witnesses];
 const casts=new Map();for(const w of candidates){if(casts.size===8)break;casts.set(JSON.stringify(w.cast),w.cast);}
 const results=new Set();
 for(const input of casts.values()){
  const chart=castLocalChart(input).normalizedChart;
  const prepared=prepareV3Chart(chart,{...LOCAL_PROFILE,hourBranch:hourBranchIndex(input.hour)});
  assert.equal(prepared.valid,true);
  const expected=evaluateV3Batch(p2RegistryMembers(full.registry).handles,prepared.handle);
  const actual=evaluateV3Batch(published.handles,prepared.handle);
  assert.equal(expected.valid,true);assert.equal(actual.valid,true);
  const byId=rows=>[...rows].sort((a,b)=>a.unitId.localeCompare(b.unitId));
  assert.deepEqual(byId(actual.results),byId(expected.results.filter(r=>ids.has(r.unitId))));
  for(const row of actual.results)results.add(row.result);
 }
 // Missing chart context remains unknown/non-evaluable, never a positive shortcut.
 assert.deepEqual(evaluateV3Batch(published.handles,null),evaluateV3Batch(full.handles,null));
 assert.equal(evaluateV3Batch(published.handles,null).valid,false);
 assert.ok(results.has('APPLIES'));assert.ok(results.has('DOES_NOT_APPLY'));assert.ok(results.has('UNRESOLVED'));
 t.diagnostic(`${casts.size} distinct ENGINE_CAST witnesses; results: ${[...results].sort().join(',')}`);
});

test('published closure rejects every peer reference mechanism and widened dispute dependencies',()=>{
 for(const edge of [
  {left:raw[0].unitId,right:'external'},
  {left:'external',right:raw[0].unitId},
  {left:'other',right:'external',absenceGuards:{[raw[0].unitId]:{condition:{}}}},
  {left:'other',right:'external',externalIdentity:{resolvesTo:[raw[0].unitId]}},
  {left:'other',right:'external',futureDependency:{unit:raw[0].unitId}}
 ]){
  const relations=copy(published.relations);relations.relations.push(edge);
  assert.throws(()=>verifyPalacesPublishedClosure(relations,raw),/PEER_CLOSURE_REQUIRED/);
 }
 for(const patch of [{unitIds:[raw[0].unitId]},{kind:'future_executable_dispute'},{summary:raw[0].unitId}]){
  const relations=copy(published.relations),d=relations.cellDisputes.find(d=>d.id==='CSI-D-022');Object.assign(d,patch);
  assert.throws(()=>verifyPalacesPublishedClosure(relations,raw),/DISPUTE_CLOSURE_REQUIRED/);
 }
 for(const mutate of [d=>{d.summary={unitId:'P2:external:menh:1'};},d=>{d.locators[0].unitId='P2:external:menh:1';}]){
  const relations=copy(published.relations);mutate(relations.cellDisputes.find(d=>d.id==='CSI-D-022'));
  assert.throws(()=>verifyPalacesPublishedClosure(relations,raw),/DISPUTE_CLOSURE_REQUIRED/);
 }
 for(const mutate of [r=>{r.cellDisputes.push({...copy(r.cellDisputes.find(d=>d.id==='CSI-D-022')),id:'NEW-DISCLOSURE'});},
  r=>{r.cellDisputes=r.cellDisputes.filter(d=>d.id!=='CSI-D-022');},r=>{r.futureDependencies={unitId:raw[0].unitId};}]){
  const relations=copy(published.relations);mutate(relations);
  assert.throws(()=>verifyPalacesPublishedClosure(relations,raw),/CLOSURE_REQUIRED/);
 }
 for(const units of [raw.slice(1),[...raw,raw[0]],raw.map((u,i)=>i?u:{...u,unitId:'P2:other:tai_bach:1'}),raw.map((u,i)=>i?u:{...u,starId:'tu_vi'})])
  assert.throws(()=>verifyPalacesPublishedClosure(published.relations,units),/UNIT_SCOPE/);
});

test('all complete pinned source inputs reject missing and changed bytes',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'b3-published-palace-pins-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
 assert.ok(Object.keys(pins.files).length>=39);
 for(const ref of Object.keys(pins.files)){
  const dest=path.join(dir,ref);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,ref),dest);
 }
 for(const ref of Object.keys(pins.files)){
  const dest=path.join(dir,ref),bytes=fs.readFileSync(dest);
  fs.unlinkSync(dest);assert.throws(()=>loadPublishedP2Palaces(dir),/ENOENT/);
  fs.writeFileSync(dest,Buffer.concat([bytes,Buffer.from('\nchanged')]));
  assert.throws(()=>loadPublishedP2Palaces(dir),/PALACE_FILE_HASH_MISMATCH/);
  fs.writeFileSync(dest,bytes);
 }
 assert.deepEqual(loadPublishedP2Palaces(dir).inventory,published.inventory);
});
