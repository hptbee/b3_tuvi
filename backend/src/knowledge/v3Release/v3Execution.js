// Reuse the existing source-pinned /3 preparation and intrinsic/Rule E pipeline. No P3 executable copy.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadP2EncodingInputs,compileP2Placement} from '../semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../semantics/interpretationV3/p2Preparation.js';
import {prepareV3Chart,evaluateV3Batch} from '../semantics/interpretationV3/applicability.js';
import {loadWave1Sources,wave1Blocked} from '../semantics/interpretationV3/wave1Sources.js';
import {createP2Integration} from '../semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../semantics/interpretationV3/crossWave.js';
import {DEFAULT_SCHOOL} from '../../engine/schoolProfile.js';
import {hourBranchIndex} from '../../engine/hourBranch.js';
import {PILOT_UNIT_ID,REF001_UNIT_IDS,WAVE_UNIT_IDS} from './v3Content.js';
import {V3_WAVE_COHORTS} from './v3Inputs.js';
const prepareChart=chart=>prepareV3Chart(chart,{engineVersion:'b3-normalized-natal-v1',schoolId:DEFAULT_SCHOOL.id,calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:null,tuHoaTable:'RUNTIME_ENGINE',chuMenhBy:DEFAULT_SCHOOL.chuMenhBy,hourBranch:hourBranchIndex(chart.input.hour)});
const closure=(seed,relations)=>{const ids=new Set(seed);let changed=true;while(changed){changed=false;for(const r of relations)if(ids.has(r.left)||ids.has(r.right)){for(const id of [r.left,r.right])if(!ids.has(id)){ids.add(id);changed=true;}}}return ids;};
function ref001Handles(root){
 const {packet,...context}=loadP2EncodingInputs(root);
 const relations=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'),'utf8'));
 return [...closure(REF001_UNIT_IDS,relations.relations)].map(id=>{
  const raw=packet.units.find(u=>u.unitId===id);if(!raw)throw Error('V3_MISSING_SOURCE_UNIT');
  const source={...context,raw},compiled=compileP2Placement(source);
  if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,source,relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');return prepared.handle;
 });
}
/**
 * Released M3 Mệnh wave units: the pinned Wave 1 sources (the same files and hashes the private Wave 1 registry verifies),
 * compiled for the released units plus their full relation closure, so every Rule E peer (including literal absence
 * guards for blocked peers) is evaluated with the unit. Evaluated with evaluateP2CrossWaveCells, never a per-cell subset.
 */
function waveRegistry(root){
 for(const pin of V3_WAVE_COHORTS){
  const unitsText=fs.readFileSync(path.join(root,pin.units),'utf8').replaceAll('\r\n','\n');
  if(createHash('sha256').update(unitsText).digest('hex')!==pin.unitsSha256)throw Error('V3_WAVE_UNITS_PIN_MISMATCH');
 }
 const sources=loadWave1Sources(root),relations=sources.relations.relations;
 const ids=closure(WAVE_UNIT_IDS,relations),handles=[];
 // Every closure id must be a Wave 1 unit (compiled, or blocked and evaluated by its literal absence guard) or an
 // external guard: otherwise a Rule E peer would silently be missing.
 const known=new Set(sources.contexts.flatMap(c=>c.packet.units.map(u=>u.unitId)));
 for(const id of ids)if(!known.has(id)&&!id.startsWith('W1-EXTERNAL-'))throw Error('V3_WAVE_CLOSURE_INCOMPLETE');
 for(const {packet,context} of sources.contexts)for(const raw of packet.units){
  if(!ids.has(raw.unitId)||wave1Blocked(raw))continue;
  const input={...context,raw},compiled=compileP2Placement(input);if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,input,sources.relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');
  handles.push(prepared.handle);
 }
 // The cell of each released unit is read from its own source unit (never parsed from the id).
 const cells=new Map();
 for(const id of WAVE_UNIT_IDS){
  const raw=sources.contexts.flatMap(c=>c.packet.units).filter(u=>u.unitId===id&&!wave1Blocked(u));
  if(raw.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:raw[0].palace,starId:raw[0].starId}));
 }
 return {registry:createP2Integration(handles),cells};
}
/**
 * executor(chart, unitId, calendarCertainty) -> applicability row for one released unit, or null. The runtime passes the
 * certainty of its own calendar conversion; the wave path hands it to the cross-wave guard, which yields NOT_EVALUABLE
 * for anything but 'COMPUTED' (the runtime has already refused such charts before calling).
 */
export function createPublishedP2Executor(root){
 const ref001=ref001Handles(root),wave=waveRegistry(root);
 return (chart,unitId=PILOT_UNIT_ID,calendarCertainty)=>{
  const prepared=prepareChart(chart);if(!prepared.valid)return null;
  if(REF001_UNIT_IDS.includes(unitId)){
   const actual=evaluateV3Batch(ref001,prepared.handle);if(!actual.valid)return null;
   return actual.results.find(r=>r.unitId===unitId)??null;
  }
  if(WAVE_UNIT_IDS.includes(unitId)){
   const out=evaluateP2CrossWaveCells([wave.registry],prepared.handle,[wave.cells.get(unitId)],{calendarCertainty});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  return null;
 };
}
