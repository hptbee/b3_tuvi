// Read-only independent graph census: no planner, Unified Evidence or M6 imports.
// Run from repository root: node scripts/verification/unified-census.mjs
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=process.cwd(),base='backend/src/knowledge/semantics/interpretationV3/';
const load=relative=>import(pathToFileURL(path.join(root,relative)).href);
const {loadP2Wave1}=await load(base+'p2Wave1.js');
const {loadP2Wave2}=await load(base+'p2Wave2.js');
const {p2RegistryMembers}=await load(base+'p2Integration.js');
const {inspectPreparedP2Unit}=await load(base+'applicability.js');
const relative=base+'wave2-remaining-menh-relations.v1.json';
const text=fs.readFileSync(path.join(root,relative),'utf8').replace(/\r\n/g,'\n');
const sha=createHash('sha256').update(text).digest('hex');
assert.equal(sha,'e005d8e52e03d4441c4b73c9c64d4b59e4ca856c0f68a3324bb10e1563916a53');
const added=JSON.parse(text).successors;
const expected=[
 ['W2A-R5-TC17-AM07','M3:menh:thien_co:17','M3:menh:thai_am:07'],
 ['W2A-R5-TC17-AM09','M3:menh:thien_co:17','M3:menh:thai_am:09'],
 ['W2A-R5-TC17-AM15a','M3:menh:thien_co:17','M3:menh:thai_am:15a'],
 ['W2A-R5-TC17-AM15b','M3:menh:thien_co:17','M3:menh:thai_am:15b'],
 ['W2A-TL06B-05A','M3:menh:thien_luong:06b','M3:menh:thien_luong:05a'],
 ['W2A-TL06B-05B','M3:menh:thien_luong:06b','M3:menh:thien_luong:05b'],
 ['W2A-TL06B-06A','M3:menh:thien_luong:06b','M3:menh:thien_luong:06a'],
 ['W2A-R5-TL03-TC06','M3:menh:thien_luong:03','M3:menh:thien_co:06'],
 ['W2A-R5-TL03-TC15','M3:menh:thien_luong:03','M3:menh:thien_co:15']];
assert.deepEqual(added.map(r=>[r.id,r.left,r.right]),expected);
for(const r of added)assert.deepEqual([r.op,r.type,r.peerEffect,r.relationStatus],['add','qualifies','LIVE_PEER','UNRESOLVED']);
const wave1=loadP2Wave1(root),wave2=loadP2Wave2(root,wave1);
const data=[wave1,wave2].flatMap(x=>p2RegistryMembers(x.registry).handles.map(h=>inspectPreparedP2Unit(h)));
const units=new Set(data.map(x=>x.unit.unitId));
const pairs=new Map(),key=r=>[r.left,r.right].sort().join('|');
for(const unit of data)for(const r of unit.relations){
 const old=pairs.get(key(r));
 if(old)assert.deepEqual([old.left,old.right,old.type,old.peerEffect,old.status],[r.left,r.right,r.type,r.peerEffect,r.status]);
 pairs.set(key(r),r);
}
for(const r of added){assert.ok(units.has(r.left)&&units.has(r.right));assert.equal(pairs.get(key(r))?.id,r.id);}
function census(excluded){
 const adj=new Map([...units].map(id=>[id,new Set()]));
 let bound=0,missing=0;const external=new Set();
 for(const [pair,r]of pairs){
  if(excluded.has(pair))continue;
  if(units.has(r.left)&&units.has(r.right)){bound++;adj.get(r.left).add(r.right);adj.get(r.right).add(r.left);}
  else{missing++;external.add(units.has(r.left)?r.right:r.left);}
 }
 const sizes=[],seen=new Set();
 for(const id of units)if(!seen.has(id)){
  const stack=[id];seen.add(id);let size=0;
  while(stack.length){const current=stack.pop();size++;for(const peer of adj.get(current))if(!seen.has(peer)){seen.add(peer);stack.push(peer);}}
  sizes.push(size);
 }
 return {units:units.size,relations:bound+missing,bound,missing,external:external.size,components:sizes.length,largest:Math.max(...sizes)};
}
const before=census(new Set(added.map(key))),after=census(new Set());
assert.deepEqual(before,{units:640,relations:608,bound:467,missing:141,external:75,components:339,largest:52});
assert.deepEqual(after,{units:640,relations:617,bound:476,missing:141,external:75,components:333,largest:59});
console.log(JSON.stringify({classification:'ENGINEERING_SOURCE_COMPARISON_NOT_DOMAIN_APPROVAL',source:{path:relative,lfSha256:sha,introducedBy:['14a6859c','8543fb6e']},before,after,added:expected},null,2));
