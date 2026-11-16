// General same-ID source successor substitution (generalised from the Quan Lộc r2 successor, quanLocSuccessors.js). Pure: no I/O,
// no registry file of its own. A caller supplies the frozen base packets, the pinned successor packets (in its pins.families order),
// the frozen base registration and its own pinned successor registration; this returns the effective packets, each superseded unit
// replaced in place under the same id. The frozen base packets and their registration are only read, never edited. Every check fails
// closed with `${code}_<REASON>`, so the Quan Lộc wrapper keeps its exact historical error codes.
import {reviewedDigest} from './reviewedPacket.js';
const fail=code=>{throw Error(code);};
/**
 * basePackets: the frozen base packets (pinned by basePins); successorPackets: the successor packets in pins.families order;
 * basePins: the frozen base registration ({families:[{units:{id:digest}}]}); pins: the successor registration
 * ({families:[{packet, units:{id:digest}, supersedes:{id:{unitDigest,...}}}]}).
 * options.code: error-code prefix; options.anchorOk(unit, family): the family's own anchor/encode-status rule (true to accept);
 * options.blocked(packet): the packet's not-registered (blocked) rows, each of which must stay unregistered.
 */
export function applySameIdSuccessors(basePackets,successorPackets,basePins,pins,{code,anchorOk,blocked,allowChain=false}){
    if(successorPackets.length!==pins.families.length)fail(`${code}_FAMILY_SCOPE`);
    const baseDigests=Object.assign({},...basePins.families.map(f=>f.units)),successors=new Map();
    successorPackets.forEach((packet,i)=>{
        const family=pins.families[i];
        if(reviewedDigest(packet)!==family.packet)fail(`${code}_PACKET_MISMATCH`);
        if(packet.units.length!==Object.keys(family.units).length)fail(`${code}_UNIT_SCOPE`);
        const familySeen=new Set();
        for(const unit of packet.units){
            if(familySeen.has(unit.unitId))fail(`${code}_DUPLICATE_SUCCESSOR`);
            familySeen.add(unit.unitId);
            const s=family.supersedes[unit.unitId];
            const prev=successors.get(unit.unitId);
            const expectedPrior=prev?(allowChain?reviewedDigest(prev):null):baseDigests[unit.unitId];
            // Bound to the exact digest of the frozen base (or immediately preceding successor in an append-only chain).
            if(!s||reviewedDigest(unit)!==family.units[unit.unitId]||unit.supersedes?.unitDigest!==s.unitDigest||expectedPrior!==s.unitDigest)fail(prev&&!allowChain?`${code}_DUPLICATE_SUCCESSOR`:`${code}_SUPERSEDES_BASE`);
            if(!anchorOk(unit,family))fail(`${code}_INVALID_ANCHOR`);
            successors.set(unit.unitId,unit);
        }
        if(blocked(packet).some(b=>Object.hasOwn(family.units,b.unitId)||b.registered!==false||b.encodeStatus==='READY'))fail(`${code}_BLOCKED_REGISTERED`);
    });
    const used=new Set();
    const packets=basePackets.map(p=>({...p,units:p.units.map(u=>{
        if(!successors.has(u.unitId))return u;
        if(reviewedDigest(u)!==baseDigests[u.unitId])fail(`${code}_SUPERSEDES_BASE`);
        used.add(u.unitId);return successors.get(u.unitId);
    })}));
    if(used.size!==successors.size)fail(`${code}_SUCCESSOR_WITHOUT_BASE`);
    return packets;
}
