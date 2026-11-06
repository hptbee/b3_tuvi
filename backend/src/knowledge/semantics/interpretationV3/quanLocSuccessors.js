// Quan Lộc successor encodings (packet r2). The frozen batch-1 packet and its registration are never edited: a successor unit
// replaces exactly one batch-1 unit of the same id, in place, only when the caller opts in, and only while the superseded unit's
// bytes still have the digest both registrations pin. The default batch-1 loader is unchanged (the frozen research witness
// verification keeps observing the batch-1 encoding).
import {readFileSync} from 'node:fs';
import {reviewedDigest} from './reviewedPacket.js';
export const QUAN_LOC_BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
export const QUAN_LOC_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-r2-registry-pins.v1.json';
const fail=code=>{throw Error(code);};
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const pins=freeze(JSON.parse(readFileSync(new URL('./quan-loc-r2-registry-pins.v1.json',import.meta.url),'utf8')));
export function quanLocR2Pins(){return pins;}
/** The r2 family that registers exactly this unit id at exactly this digest, or null. */
export function quanLocR2Family(unitId,digest){return pins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
/**
 * basePackets: the batch-1 packets (pinned); r2Packets: the r2 packets in pins.families order; basePins: the batch-1 registration.
 * Returns the effective packets: each superseded unit replaced in place by its successor. Every check fails closed.
 */
export function applyQuanLocUnitSuccessors(basePackets,r2Packets,basePins){
    if(r2Packets.length!==pins.families.length)fail('QUAN_LOC_R2_FAMILY_SCOPE');
    const baseDigests=Object.assign({},...basePins.families.map(f=>f.units)),successors=new Map();
    r2Packets.forEach((packet,i)=>{
        const family=pins.families[i];
        if(reviewedDigest(packet)!==family.packet)fail('QUAN_LOC_R2_PACKET_MISMATCH');
        if(packet.units.length!==Object.keys(family.units).length)fail('QUAN_LOC_R2_UNIT_SCOPE');
        for(const unit of packet.units){
            const s=family.supersedes[unit.unitId];
            if(!s||reviewedDigest(unit)!==family.units[unit.unitId]||unit.supersedes?.unitDigest!==s.unitDigest||baseDigests[unit.unitId]!==s.unitDigest)fail('QUAN_LOC_R2_SUPERSEDES_BASE');
            if(unit.palace!=='quan_loc'||unit.encodeStatus!=='READY'||!family.stars.includes(unit.starId))fail('QUAN_LOC_R2_INVALID_ANCHOR');
            if(successors.has(unit.unitId))fail('QUAN_LOC_R2_DUPLICATE_SUCCESSOR');
            successors.set(unit.unitId,unit);
        }
        if(packet.blocked.some(b=>Object.hasOwn(family.units,b.unitId)||b.registered!==false||b.encodeStatus==='READY'))fail('QUAN_LOC_R2_BLOCKED_REGISTERED');
    });
    const used=new Set();
    const packets=basePackets.map(p=>({...p,units:p.units.map(u=>{
        if(!successors.has(u.unitId))return u;
        if(reviewedDigest(u)!==successors.get(u.unitId).supersedes.unitDigest)fail('QUAN_LOC_R2_SUPERSEDES_BASE');
        used.add(u.unitId);return successors.get(u.unitId);
    })}));
    if(used.size!==successors.size)fail('QUAN_LOC_R2_SUCCESSOR_WITHOUT_BASE');
    return packets;
}
