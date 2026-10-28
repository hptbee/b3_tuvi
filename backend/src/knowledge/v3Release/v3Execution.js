// Reuse the existing source-pinned /3 preparation and intrinsic/Rule E pipeline. No P3 executable copy.
import fs from 'node:fs';
import path from 'node:path';
import {loadP2EncodingInputs,compileP2Placement} from '../semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../semantics/interpretationV3/p2Preparation.js';
import {prepareV3Chart,evaluateV3Batch} from '../semantics/interpretationV3/applicability.js';
import {DEFAULT_SCHOOL} from '../../engine/schoolProfile.js';
import {hourBranchIndex} from '../../engine/hourBranch.js';
import {PILOT_UNIT_ID,V3_UNIT_IDS} from './v3Content.js';
export function createPublishedP2Executor(root){
 const {packet,...context}=loadP2EncodingInputs(root);
 const relations=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'),'utf8'));
 const ids=new Set(V3_UNIT_IDS);
 let changed=true;while(changed){changed=false;for(const r of relations.relations)if(ids.has(r.left)||ids.has(r.right)){for(const id of [r.left,r.right])if(!ids.has(id)){ids.add(id);changed=true;}}}
 const handles=[...ids].map(id=>{
  const raw=packet.units.find(u=>u.unitId===id);if(!raw)throw Error('V3_MISSING_SOURCE_UNIT');
  const source={...context,raw},compiled=compileP2Placement(source);
  if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,source,relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');return prepared.handle;
 });
 return (chart,unitId=PILOT_UNIT_ID)=>{
  if(!V3_UNIT_IDS.includes(unitId))return null;
  const prepared=prepareV3Chart(chart,{engineVersion:'b3-normalized-natal-v1',schoolId:DEFAULT_SCHOOL.id,calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:null,tuHoaTable:'RUNTIME_ENGINE',chuMenhBy:DEFAULT_SCHOOL.chuMenhBy,hourBranch:hourBranchIndex(chart.input.hour)});
  if(!prepared.valid)return null;
  const actual=evaluateV3Batch(handles,prepared.handle);if(!actual.valid)return null;
  return actual.results.find(r=>r.unitId===unitId)??null;
 };
}
