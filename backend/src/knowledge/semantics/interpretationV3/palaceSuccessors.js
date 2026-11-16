// Same-ID source successors for P2 palace-family units (wave 5, palace-registry-pins.v1.json): the general form of the Quan Lộc r2
// successor (quanLocSuccessors.js), through the shared mechanism in sameIdSuccessors.js.
//  - Registry: palace-successor-pins.v1.json, written only by backend/scripts/registerPalaceSuccessors.mjs, which is append-only (an
//    existing family is never rewritten or removed) and refuses a successor of a unit released in the committed V3 artifact.
//  - Frozen originals: the superseded base packet and the base registration are never edited. Each successor names the base family,
//    its packet path, the sha256 of that packet file and the base unit digest; any edit of the frozen packet bytes refuses the successor.
//  - Encode status: READY with no blockers, or READY_PENDING_DECISION whose blockers are a non-empty, duplicate-free list of
//    P2_REACHABLE_DECISION_KEYS (so MDC-D1-D6/1#D1 is refused). The keys activate nothing (domainContractBatch.js decides that).
//  - Opt-in: loadP2Palaces substitutes successors only when asked; the default loader keeps the frozen encodings, exactly as the frozen
//    research witness verifications observed them. The compiler resolves a successor by id AND digest, so the base bytes still resolve
//    to the base registration.
//  - Release: a registered successor grants nothing. Its V3 record is a new digest with no review (V3_PALACE_SOURCE_SUCCESSORS in
//    v3Inputs.js). No source successor for a released or once-approved record: the build (buildV3Release.mjs
//    palaceSourceSuccessorProblem) requires the record's ledger to start with exactly the declared baseDecisions (rejections only),
//    refuses any approval of a digest other than the successor's own, and binds every later decision to a successor digest.
//  - Append-only is enforced by the registrar's --write and verified against the merge base by palaceSourceSuccessors.test.mjs.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {applySameIdSuccessors} from './sameIdSuccessors.js';
import {P2_REACHABLE_DECISION_KEYS} from '../domainContracts/contracts.js';
export const PALACE_BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json';
export const PALACE_SUCCESSOR_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json';
export const PALACE_SUCCESSOR_SCHEMA='b3.palace-successor-registration/1';
const fail=code=>{throw Error(code);};
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const sha=text=>createHash('sha256').update(text,'utf8').digest('hex');
const pins=freeze(JSON.parse(readFileSync(new URL('./palace-successor-pins.v1.json',import.meta.url),'utf8')));
export function palaceSuccessorPins(){return pins;}
/** The successor family that registers exactly this unit id at exactly this digest, or null. */
export function palaceSuccessorFamily(unitId,digest){return pins.families.find(f=>Object.hasOwn(f.units,unitId)&&f.units[unitId]===digest)??null;}
/** True when a palace successor unit's encode status is executable: READY without blockers, or pending only on P2-reachable keys. */
export function palaceSuccessorStatusOk(unit){
    const b=unit?.blockers;
    if(!Array.isArray(b))return false;
    if(unit.encodeStatus==='READY')return b.length===0;
    if(unit.encodeStatus!=='READY_PENDING_DECISION')return false;
    return b.length>0&&new Set(b).size===b.length&&b.every(k=>typeof k==='string'&&P2_REACHABLE_DECISION_KEYS.includes(k));
}
const anchorOk=(unit,family)=>unit.palace===family.palace&&family.stars.includes(unit.starId)&&palaceSuccessorStatusOk(unit);
/**
 * Checks one successor registration against the frozen base registration: schema, unique family ids, every superseded unit named by
 * its base family (same palace), packet path, packet-file sha256 and base unit digest, and no id superseded twice. Pure.
 */
export function checkPalaceSuccessorRegistration(registration,basePins){
    if(registration?.schema!==PALACE_SUCCESSOR_SCHEMA||!Array.isArray(registration.families)||registration.base?.path!==PALACE_BASE_PINS_PATH)fail('PALACE_SUCCESSOR_SCHEMA');
    if(new Set(registration.families.map(f=>f.id)).size!==registration.families.length)fail('PALACE_SUCCESSOR_DUPLICATE_FAMILY');
    const prior=new Map(),superseded=new Set();
    for(const b of basePins.families)for(const [id,digest] of Object.entries(b.units??{}))prior.set(id,{familyId:b.id,packetRef:b.packetRef,palace:b.palace,unitDigest:digest});
    for(const f of registration.families){
        const ids=Object.keys(f.units??{});
        if(!ids.length||ids.length!==Object.keys(f.supersedes??{}).length||ids.some(id=>!Object.hasOwn(f.supersedes,id)))fail('PALACE_SUCCESSOR_SCOPE');
        for(const id of ids){
            const s=f.supersedes[id],prev=prior.get(id),targetKey=`${s?.familyId}:${id}:${s?.unitDigest}`;
            if(superseded.has(targetKey))fail('PALACE_SUCCESSOR_DUPLICATE_SUCCESSOR');
            if(!prev||prev.familyId!==s.familyId||prev.packetRef!==s.packetRef||prev.palace!==f.palace||prev.unitDigest!==s.unitDigest||!/^[0-9a-f]{64}$/.test(s.packetFileSha256??''))fail('PALACE_SUCCESSOR_BASE_MISMATCH');
            if(!Object.hasOwn(registration.files,s.packetRef)||registration.files[s.packetRef]!==s.packetFileSha256)fail('PALACE_SUCCESSOR_FROZEN_BASE_UNPINNED');
            superseded.add(targetKey);
        }
        if(!Object.hasOwn(registration.files,f.packetRef))fail('PALACE_SUCCESSOR_UNPINNED_INPUT');
        for(const id of ids)prior.set(id,{familyId:f.id,packetRef:f.packetRef,palace:f.palace,unitDigest:f.units[id]});
    }
    return registration;
}
/** The pinned successor packets (palace-successor-pins.v1.json order), each file hash-checked, frozen base packets included. */
export function loadPalaceSuccessorPackets(root,basePins,registration=pins){
    checkPalaceSuccessorRegistration(registration,basePins);
    const read=p=>{const bytes=readFileSync(resolve(root,p));if(bytes.length>8<<20)fail('PALACE_SOURCE_LIMIT');return bytes.toString('utf8').replaceAll('\r\n','\n');};
    for(const [path,digest] of Object.entries(registration.files))if(sha(read(path))!==digest)fail('PALACE_SUCCESSOR_FILE_HASH_MISMATCH');
    return freeze(registration.families.map(f=>JSON.parse(read(f.packetRef))));
}
/**
 * basePackets: the frozen palace-family packets (palace-registry-pins.v1.json order); successorPackets: loadPalaceSuccessorPackets;
 * basePins: the frozen palace registration. Returns the effective packets, each superseded unit replaced in place under its id.
 */
export function applyPalaceUnitSuccessors(basePackets,successorPackets,basePins,registration=pins){
    checkPalaceSuccessorRegistration(registration,basePins);
    const effective=applySameIdSuccessors(basePackets,successorPackets,basePins,registration,{code:'PALACE_SUCCESSOR',anchorOk,blocked:packet=>packet.blocked??[],allowChain:true});
    // Same cell as the superseded unit (the id is never parsed): host star and function palace are unchanged.
    basePackets.forEach((p,i)=>p.units.forEach((u,j)=>{const s=effective[i].units[j];if(s!==u&&(s.starId!==u.starId||s.palace!==u.palace))fail('PALACE_SUCCESSOR_INVALID_ANCHOR');}));
    return effective;
}
