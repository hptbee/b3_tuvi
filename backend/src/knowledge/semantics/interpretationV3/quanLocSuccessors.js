// Quan Lộc successor encodings (packet r2). The frozen batch-1 packet and its registration are never edited: a successor unit
// replaces exactly one batch-1 unit of the same id, in place, only when the caller opts in, and only while the superseded unit's
// bytes still have the digest both registrations pin. The default batch-1 loader is unchanged (the frozen research witness
// verification keeps observing the batch-1 encoding).
import {readFileSync} from 'node:fs';
import {applySameIdSuccessors} from './sameIdSuccessors.js';
import {QUAN_LOC_R2_REACHABLE_DECISION_KEYS} from '../domainContracts/contracts.js';
export const QUAN_LOC_BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
export const QUAN_LOC_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-r2-registry-pins.v1.json';
export const QUAN_LOC_TD_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-thai-duong-r2-registry-pins.v1.json';
export const QUAN_LOC_MAJOR_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-major-r2-registry-pins.v1.json';
export const QUAN_LOC_MAJOR_BATCH2_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-major-batch2-r2-registry-pins.v1.json';
export const QUAN_LOC_LIEM_TRINH_1_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-liem-trinh-1-r2-registry-pins.v1.json';
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const pins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const tdPins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-thai-duong-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const majorPins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-major-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const majorBatch2Pins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-major-batch2-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const liemTrinh1Pins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-liem-trinh-1-r2-registry-pins.v1.json',import.meta.url),'utf8')));
const allPins=freeze({...pins,files:Object.freeze({...pins.files,...tdPins.files,...majorPins.files,...majorBatch2Pins.files,...liemTrinh1Pins.files}),families:Object.freeze([...pins.families,...tdPins.families,...majorPins.families,...majorBatch2Pins.families,...liemTrinh1Pins.families])});
export function quanLocR2Pins(){return pins;}
export function quanLocTdR2Pins(){return tdPins;}
export function quanLocMajorR2Pins(){return majorPins;}
export function quanLocMajorBatch2R2Pins(){return majorBatch2Pins;}
export function quanLocLiemTrinh1R2Pins(){return liemTrinh1Pins;}
export function quanLocAllR2Pins(){return allPins;}
/** The r2 family that registers exactly this unit id at exactly this digest, or null. */
export function quanLocR2Family(unitId,digest){return allPins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
const statusOk=unit=>{
    const b=unit?.blockers;
    if(!Array.isArray(b))return false;
    if(unit.encodeStatus==='READY')return b.length===0;
    if(unit.encodeStatus!=='READY_PENDING_DECISION')return false;
    return b.length>0&&new Set(b).size===b.length&&b.every(k=>typeof k==='string'&&QUAN_LOC_R2_REACHABLE_DECISION_KEYS.includes(k));
};
/**
 * basePackets: the batch-1 packets (pinned); r2Packets: the r2 packets in r2Pins.families order; basePins: the batch-1 registration.
 * Returns the effective packets: each superseded unit replaced in place by its successor. Every check fails closed.
 */
export function applyQuanLocUnitSuccessors(basePackets,r2Packets,basePins,r2Pins=pins){
    // The general same-ID mechanism (sameIdSuccessors.js) with the Quan Lộc r2 rule: palace quan_loc, READY or valid READY_PENDING_DECISION, pinned star set.
    return applySameIdSuccessors(basePackets,r2Packets,basePins,r2Pins,{code:'QUAN_LOC_R2',blocked:packet=>packet.blocked,
        anchorOk:(unit,family)=>unit.palace==='quan_loc'&&statusOk(unit)&&family.stars.includes(unit.starId)});
}
