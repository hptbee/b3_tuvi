// Reuse the existing source-pinned /3 preparation and intrinsic/Rule E pipeline. No P3 executable copy.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {loadP2EncodingInputs,compileP2Placement} from '../semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../semantics/interpretationV3/p2Preparation.js';
import {prepareV3Chart,evaluateV3Batch} from '../semantics/interpretationV3/applicability.js';
import {loadWave1Sources,wave1Blocked} from '../semantics/interpretationV3/wave1Sources.js';
import {loadWave2Sources} from '../semantics/interpretationV3/wave2Sources.js';
import {createP2Integration} from '../semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../semantics/interpretationV3/crossWave.js';
import {DEFAULT_SCHOOL} from '../../engine/schoolProfile.js';
import {hourBranchIndex} from '../../engine/hourBranch.js';
import {calculationIdentityFromProducer} from '../../engine/calculationIdentity.js';
import {loadPublishedP2QuanLoc} from '../semantics/interpretationV3/p2QuanLoc.js';
import {hasShownTogether} from '../semantics/interpretationV3/quanLocRelations.js';
import {loadPublishedP2SupportingContext,loadPublishedP2SupportingThienKhongDaoContext,loadPublishedP2SupportingTueCaiTuongContext,loadPublishedP2SupportingLuuHaPhaToaiContext,loadPublishedP2SupportingPhaToaiR2Context,loadPublishedP2SupportingKiepSatContext,loadPublishedP2SupportingToanThuWave3Context,loadPublishedP2SupportingToanThuWave3BContext,loadPublishedP2SupportingToanThuWave3CContext} from '../semantics/interpretationV3/p2SupportingContext.js';
import {loadPublishedP2TaiBach} from '../semantics/interpretationV3/p2TaiBach.js';
import {loadPublishedP2Palaces} from '../semantics/interpretationV3/p2Palaces.js';
import {PILOT_UNIT_ID,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,WAVE_UNIT_IDS,PREPARED_PALACE_UNIT_IDS,TAI_BACH_UNIT_IDS,PALACE_FAMILY_UNIT_IDS,QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,QUAN_LOC_REQUIRED_RELATION_PAIRS,SUPPORTING_CONTEXT_UNIT_IDS,SUPPORTING_KHONG_DAO_UNIT_IDS,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,SUPPORTING_LUU_PHA_UNIT_IDS,SUPPORTING_KIEP_SAT_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS} from './v3Content.js';
// The withheld base of P2:pha_toai:menh:1 is superseded by its r2 encoding; only the Lưu Hà units execute from the base descriptor.
const SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS=Object.freeze(['P2:pha_toai:menh:1']);
const SUPPORTING_LUU_PHA_BASE_EXECUTED_UNIT_IDS=Object.freeze(SUPPORTING_LUU_PHA_UNIT_IDS.filter(id=>!SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS.includes(id)));
const REF001_EXECUTED_IDS=Object.freeze([...REF001_UNIT_IDS,...REF001_COHORT_UNIT_IDS,...PREPARED_PALACE_UNIT_IDS]);
import {V3_WAVE_COHORTS} from './v3Inputs.js';
const prepareChart=(chart,calculationIdentity)=>prepareV3Chart(chart,{engineVersion:'b3-normalized-natal-v1',schoolId:DEFAULT_SCHOOL.id,calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:null,tuHoaTable:'RUNTIME_ENGINE',chuMenhBy:DEFAULT_SCHOOL.chuMenhBy,hourBranch:hourBranchIndex(chart.input.hour),...calculationIdentityFromProducer(calculationIdentity)});
const closure=(seed,relations)=>{const ids=new Set(seed);let changed=true;while(changed){changed=false;for(const r of relations)if(ids.has(r.left)||ids.has(r.right)){for(const id of [r.left,r.right])if(!ids.has(id)){ids.add(id);changed=true;}}}return ids;};
function ref001Handles(root){
 const {packet,...context}=loadP2EncodingInputs(root);
 const relations=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'),'utf8'));
 return [...closure(REF001_EXECUTED_IDS,relations.relations)].map(id=>{
  const raw=packet.units.find(u=>u.unitId===id);if(!raw)throw Error('V3_MISSING_SOURCE_UNIT');
  const source={...context,raw},compiled=compileP2Placement(source);
  if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,source,relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');return prepared.handle;
 });
}
/**
 * One pinned wave family (the same files and hashes the private Wave 1 / Wave 2 registries verify), compiled for the
 * released units it holds plus their full relation closure, so every Rule E peer (including literal absence guards for
 * blocked peers and external clauses) is evaluated with the unit. Wave 1 and Wave 2 relations never name a unit of the
 * other family (Wave 2 externals stay literal absence guards), so each family's closure is complete on its own.
 */
function familyRegistry(sources,externalPrefix){
 const units=sources.contexts.flatMap(c=>c.packet.units),known=new Set(units.map(u=>u.unitId));
 const seed=WAVE_UNIT_IDS.filter(id=>known.has(id));if(!seed.length)return null;
 const ids=closure(seed,sources.relations.relations),handles=[];
 // Every closure id must be a unit of this family (compiled, or blocked and evaluated by its literal absence guard) or an
 // external guard: otherwise a Rule E peer would silently be missing.
 for(const id of ids)if(!known.has(id)&&!id.startsWith(externalPrefix))throw Error('V3_WAVE_CLOSURE_INCOMPLETE');
 for(const {packet,context} of sources.contexts)for(const raw of packet.units){
  if(!ids.has(raw.unitId)||wave1Blocked(raw))continue;
  const input={...context,raw},compiled=compileP2Placement(input);if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,input,sources.relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');
  handles.push(prepared.handle);
 }
 // The cell of each released unit is read from its own source unit (never parsed from the id).
 const cells=new Map();
 for(const id of seed){
  const raw=units.filter(u=>u.unitId===id&&!wave1Blocked(u));
  if(raw.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:raw[0].palace,starId:raw[0].starId}));
 }
 return {registry:createP2Integration(handles),cells};
}
/** Released M3 Mệnh wave units from both pinned families, evaluated together with evaluateP2CrossWaveCells, never a per-cell subset. */
function waveRegistry(root){
 for(const pin of V3_WAVE_COHORTS){
  const unitsText=fs.readFileSync(path.join(root,pin.units),'utf8').replaceAll('\r\n','\n');
  if(createHash('sha256').update(unitsText).digest('hex')!==pin.unitsSha256)throw Error('V3_WAVE_UNITS_PIN_MISMATCH');
 }
 const families=[familyRegistry(loadWave1Sources(root),'W1-EXTERNAL-'),familyRegistry(loadWave2Sources(root),'W2-EXTERNAL-')].filter(Boolean);
 const cells=new Map();
 for(const f of families)for(const [id,cell] of f.cells){if(cells.has(id))throw Error('V3_WAVE_DUPLICATE_UNIT');cells.set(id,cell);}
 for(const id of WAVE_UNIT_IDS)if(!cells.has(id))throw Error('V3_MISSING_SOURCE_UNIT');
 return {registries:families.map(f=>f.registry),cells};
}
/**
 * Tài Bạch (non-Menh) pinned families. The loader compiles and prepares all 24 managed Tài Bạch / Thiên Di / Nô Bộc units after verifying their complete reviewed peer
 * closure, evaluated through the same cross-wave evaluator as the wave path (no second evaluator). The cell of
 * each unit is read from its own source unit. Built lazily once per executor so the Ref001 and Menh paths pay nothing.
 */
function taiBachRegistry(root){
 const loaded=loadPublishedP2TaiBach(root),cells=new Map();
 for(const id of TAI_BACH_UNIT_IDS){
  const row=loaded.inventory.filter(i=>i.unitId===id);
  if(row.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:row[0].palaceId,starId:row[0].starId}));
 }
 return {registries:[loaded.registry],cells};
}
/** P2 palace families: same compiler and complete verified peer/dispute closure, without unrelated legacy preparation. */
// Same-ID source successors (palace-successor-pins.v1.json) replace their frozen units in place, so the executed definition is the one
// the release record carries (v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS substitutes the same successor).
function palaceRegistry(root){
 const loaded=loadPublishedP2Palaces(root,{unitSuccessors:true}),cells=new Map();
 for(const id of PALACE_FAMILY_UNIT_IDS){
  const row=loaded.inventory.filter(i=>i.unitId===id);
  if(row.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:row[0].palaceId,starId:row[0].starId}));
 }
 return {registries:[loaded.registry],cells};
}
/**
 * Quan Lộc uses the same cross-wave evaluator and complete verified peer/dispute closure.
 * The fixed published closure is built once on first use; a failed build stays cached closed.
 * Blocked units and units missing required SHOWN_TOGETHER relations remain non-executable.
 */
function quanLocRegistry(root){
 // The r2 successor encodings (CO-1 supporting-star exclusion of P2:that_sat:quan_loc:2) replace their batch-1 units in place, so the
 // executed definition is the one the release record carries (deriveQuanLocBatch1Records substitutes the same successor).
 const loaded=loadPublishedP2QuanLoc(root),cells=new Map();
 for(const id of QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS){
  const row=loaded.inventory.filter(i=>i.unitId===id);
  if(row.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:row[0].palaceId,starId:row[0].starId}));
 }
 for(const [a,b] of QUAN_LOC_REQUIRED_RELATION_PAIRS)if(!hasShownTogether(loaded.relations.relations,a,b))throw Error('V3_QUAN_LOC_RELATION_MISSING');
 return {registries:[loaded.registry],cells};
}
// Same source-pinned /3 preparation and cross-wave guard as the existing families; never a second interpreter.
function supportingContextRegistry(root,loader=loadPublishedP2SupportingContext,unitIds=SUPPORTING_CONTEXT_UNIT_IDS){
 const loaded=loader(root),cells=new Map();
 for(const id of unitIds){
  const rows=loaded.inventory.filter(row=>row.unitId===id);
  if(rows.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:rows[0].palaceId,starId:rows[0].starId}));
 }
 return {registries:[loaded.registry],cells};
}
/**
 * executor(chart, unitId, calendarCertainty, {underDecision, calculationIdentity}) -> applicability row for one released unit, or null. The runtime
 * passes the certainty of its own calendar conversion; the wave path hands it to the cross-wave guard, which yields NOT_EVALUABLE
 * for anything but 'COMPUTED' (the runtime has already refused such charts before calling).
 * `underDecision` (wave and palace-family units only): evaluate under the owner domain-contract `capability` given at construction. Without that
 * capability the call returns null (fail closed); a record that does not declare a decision is never evaluated this way.
 */
export function createPublishedP2Executor(root,{capability=null}={}){
 let ref001;try{ref001=ref001Handles(root);}catch(e){ref001=null;console.error(`V3 Ref001 registry unavailable: ${e?.message??e}`);}
 let wave;try{wave=waveRegistry(root);}catch(e){wave=null;console.error(`V3 wave registry unavailable: ${e?.message??e}`);}
 // Each optional family is loaded only on its first selected unit. A failed build stays null: fail closed.
 let supportingKiepSat; // independent fixed-source T1 Kiếp Sát; cached failure closed independently
 let supportingToanThu3; // independent fixed-source Toàn Thư J2 (SUPPORTING_TOAN_THU) wave 3; cached failure closed independently
 let supportingToanThu3B; // independent fixed-source Toàn Thư J2 wave 3 batch B (hoa_tinh:phuc_duc, dia_kiep:menh:female)
 let supportingToanThu3C; // independent fixed-source Toàn Thư J2 wave 3 batch C (loc_ton:dien_trach, W3-J2-L783)
 let supportingLuuPha; // actual table identity remains a required source dependency
 let supportingPhaToaiR2; // successor encoding of the withheld base P2:pha_toai:menh:1; cached failure closed independently
 let supportingTueTuong; // independent fixed-source successor; no approval implied
 let supportingKhongDao; // fixed source successor, cached failure closed independently
 let supportingContext; // undefined: not built; null: failed, never retried.
 let quanLoc;// undefined: not built; null: build failed (fail closed, never retried)
 let taiBach; // undefined: not built; null: failed, never retried.
 // Fixed palace source is prepared once per executor, never per selected star.
 let palaces;try{palaces=palaceRegistry(root);}catch(e){palaces=null;console.error(`V3 palace-family registry unavailable: ${e?.message??e}`);}
 return (chart,unitId=PILOT_UNIT_ID,calendarCertainty,{underDecision=false,calculationIdentity}={})=>{
  const prepared=prepareChart(chart,calculationIdentity);if(!prepared.valid)return null;
  if(REF001_EXECUTED_IDS.includes(unitId)){
   if(!ref001)return null;
   const actual=evaluateV3Batch(ref001,prepared.handle);if(!actual.valid)return null;
   return actual.results.find(r=>r.unitId===unitId)??null;
  }
  // Wave (M3 Menh) and palace-family units may be evaluated under the owner/delegated capability; every other family never is.
  if(underDecision&&(!capability||!(WAVE_UNIT_IDS.includes(unitId)||PALACE_FAMILY_UNIT_IDS.includes(unitId))))return null;
  if(WAVE_UNIT_IDS.includes(unitId)){
   if(!wave)return null;
   const out=evaluateP2CrossWaveCells(wave.registries,prepared.handle,[wave.cells.get(unitId)],underDecision?{calendarCertainty,capability,unitIds:[unitId]}:{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(TAI_BACH_UNIT_IDS.includes(unitId)){
   if(taiBach===undefined){try{taiBach=taiBachRegistry(root);}catch{taiBach=null;console.error('V3 Tài Bạch registry unavailable');}}
   if(!taiBach)return null;
   const out=evaluateP2CrossWaveCells(taiBach.registries,prepared.handle,[taiBach.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_CONTEXT_UNIT_IDS.includes(unitId)){
   if(supportingContext===undefined){try{supportingContext=supportingContextRegistry(root);}catch(e){supportingContext=null;console.error(`V3 supporting registry unavailable (context): ${e?.message??e}`);}}
   if(!supportingContext)return null;
   const out=evaluateP2CrossWaveCells(supportingContext.registries,prepared.handle,[supportingContext.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_KHONG_DAO_UNIT_IDS.includes(unitId)){
   if(supportingKhongDao===undefined){try{supportingKhongDao=supportingContextRegistry(root,loadPublishedP2SupportingThienKhongDaoContext,SUPPORTING_KHONG_DAO_UNIT_IDS);}catch(e){supportingKhongDao=null;console.error(`V3 supporting registry unavailable (thien_khong_dao): ${e?.message??e}`);}}
   if(!supportingKhongDao)return null;
   const out=evaluateP2CrossWaveCells(supportingKhongDao.registries,prepared.handle,[supportingKhongDao.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_TUE_CAI_TUONG_UNIT_IDS.includes(unitId)){
   if(supportingTueTuong===undefined){try{supportingTueTuong=supportingContextRegistry(root,loadPublishedP2SupportingTueCaiTuongContext,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS);}catch(e){supportingTueTuong=null;console.error(`V3 supporting registry unavailable (tue_cai_tuong): ${e?.message??e}`);}}
   if(!supportingTueTuong)return null;
   const out=evaluateP2CrossWaveCells(supportingTueTuong.registries,prepared.handle,[supportingTueTuong.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS.includes(unitId)){
   // The r2 successor encoding of P2:pha_toai:menh:1 replaces its withheld base in place, so the executed definition is the one the release
   // record carries (deriveSupportingLuuPhaRecords substitutes the same successor). The base unit is never executed.
   if(supportingPhaToaiR2===undefined){try{supportingPhaToaiR2=supportingContextRegistry(root,loadPublishedP2SupportingPhaToaiR2Context,SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS);}catch(e){supportingPhaToaiR2=null;console.error(`V3 supporting registry unavailable (pha_toai_r2): ${e?.message??e}`);}}
   if(!supportingPhaToaiR2)return null;
   const out=evaluateP2CrossWaveCells(supportingPhaToaiR2.registries,prepared.handle,[supportingPhaToaiR2.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_LUU_PHA_UNIT_IDS.includes(unitId)){
   if(supportingLuuPha===undefined){try{supportingLuuPha=supportingContextRegistry(root,loadPublishedP2SupportingLuuHaPhaToaiContext,SUPPORTING_LUU_PHA_BASE_EXECUTED_UNIT_IDS);}catch(e){supportingLuuPha=null;console.error(`V3 supporting registry unavailable (luu_pha): ${e?.message??e}`);}}
   if(!supportingLuuPha)return null;
   const out=evaluateP2CrossWaveCells(supportingLuuPha.registries,prepared.handle,[supportingLuuPha.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_KIEP_SAT_UNIT_IDS.includes(unitId)){
   if(supportingKiepSat===undefined){try{supportingKiepSat=supportingContextRegistry(root,loadPublishedP2SupportingKiepSatContext,SUPPORTING_KIEP_SAT_UNIT_IDS);}catch(e){supportingKiepSat=null;console.error(`V3 supporting registry unavailable (kiep_sat): ${e?.message??e}`);}}
   if(!supportingKiepSat)return null;
   const out=evaluateP2CrossWaveCells(supportingKiepSat.registries,prepared.handle,[supportingKiepSat.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS.includes(unitId)){
   if(supportingToanThu3===undefined){try{supportingToanThu3=supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3Context,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS);}catch(e){supportingToanThu3=null;console.error(`V3 supporting registry unavailable (toan_thu_w3): ${e?.message??e}`);}}
   if(!supportingToanThu3)return null;
   const out=evaluateP2CrossWaveCells(supportingToanThu3.registries,prepared.handle,[supportingToanThu3.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS.includes(unitId)){
   if(supportingToanThu3B===undefined){try{supportingToanThu3B=supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3BContext,SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS);}catch(e){supportingToanThu3B=null;console.error(`V3 supporting registry unavailable (toan_thu_w3b): ${e?.message??e}`);}}
   if(!supportingToanThu3B)return null;
   const out=evaluateP2CrossWaveCells(supportingToanThu3B.registries,prepared.handle,[supportingToanThu3B.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS.includes(unitId)){
   if(supportingToanThu3C===undefined){try{supportingToanThu3C=supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3CContext,SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS);}catch(e){supportingToanThu3C=null;console.error(`V3 supporting registry unavailable (toan_thu_w3c): ${e?.message??e}`);}}
   if(!supportingToanThu3C)return null;
   const out=evaluateP2CrossWaveCells(supportingToanThu3C.registries,prepared.handle,[supportingToanThu3C.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(PALACE_FAMILY_UNIT_IDS.includes(unitId)){
   if(!palaces)return null;
   const out=evaluateP2CrossWaveCells(palaces.registries,prepared.handle,[palaces.cells.get(unitId)],underDecision?{calendarCertainty,capability,unitIds:[unitId]}:{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  if(QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS.includes(unitId)){
   if(quanLoc===undefined){try{quanLoc=quanLocRegistry(root);}catch{quanLoc=null;console.error('V3 Quan Lộc registry unavailable');}}
   if(!quanLoc)return null;
   const out=evaluateP2CrossWaveCells(quanLoc.registries,prepared.handle,[quanLoc.cells.get(unitId)],{calendarCertainty,unitIds:[unitId]});
   if(!out.valid||out.state!=='evaluated')return null;
   return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
  }
  return null;
 };
}
