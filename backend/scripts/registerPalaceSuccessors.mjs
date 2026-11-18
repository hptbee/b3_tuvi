// Deterministic engineering registration of same-ID source successors of P2 palace-family units (palace-successor-pins.v1.json; the
// general form of registerQuanLocR2.mjs). Never rewrites research, ledgers, reviews or release artifacts. Grants no interpretation
// authority and no publication: it only pins the exact successor packet, the frozen base packet it supersedes, and the source and
// convention bytes. The frozen palace registration (palace-registry-pins.v1.json) is read, never written.
//  - Append-only: --write keeps every existing family byte-for-byte (same order) and may only append new ones.
//  - A NEW successor of a unit RELEASED in the committed V3 artifact is refused (no source successor for a released or once-approved
//    record). The build enforces the same rule from the AI ledger: the record's history must equal the declared baseDecisions
//    (rejections only), no approval of any non-successor digest, later decisions bound to the successor's digests.
//  - --check verifies the bytes only; append-only against the merge base is verified by backend/test/palaceSourceSuccessors.test.mjs.
//  - Encode status READY (no blockers) or READY_PENDING_DECISION on P2_REACHABLE_DECISION_KEYS only (palaceSuccessors.js).
//   node backend/scripts/registerPalaceSuccessors.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {P2_REACHABLE_DECISION_KEYS} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {tokenOf} from '../src/knowledge/v3Release/v3Content.js';
// Same constants and rule as palaceSuccessors.js (not imported: that module reads the file this script writes at import time).
const PALACE_BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json';
const PALACE_SUCCESSOR_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json';
const V3_ARTIFACT_PATH='backend/src/knowledge/v3Release/v3-release.v1.json';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const sha=t=>createHash('sha256').update(t).digest('hex');
const R='docs/knowledge/research/';
// Append-only list: add a new successor family at the end; never edit or remove an entry.
export const PALACE_SUCCESSOR_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'phuthed2r2',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json`},
        // Batch E r2 successors (v3-p2-batch-e-units-r2), one packet per function palace.
        {id:'noboce2',palace:'no_boc',packetRef:`${R}v3-p2-batch-e-units-r2/no-boc-units-e-r2.json`},{id:'dientrache2',palace:'dien_trach',packetRef:`${R}v3-p2-batch-e-units-r2/dien-trach-units-e-r2.json`},{id:'huynhdee2',palace:'huynh_de',packetRef:`${R}v3-p2-batch-e-units-r2/huynh-de-units-e-r2.json`},
        // Batch BR1 r3 successor (v3-p2-batch-br1-units-r3): P2:thien_co:huynh_de:1, negated 廟旺 arm corrected.
        {id:'huynhdebr1r3',palace:'huynh_de',packetRef:`${R}v3-p2-batch-br1-units-r3/huynh-de-units-br1r3.json`},
        // Batch E r3 successor: P2:thien_dong:no_boc:2, retains CO-1 / J2:720 6-malefic host-presence arm under EX-1 PAIR_LEVEL.
        {id:'noboce3',palace:'no_boc',packetRef:'docs/engineering/release-preparation/no-boc-e-r3-units/no-boc-units-e-r3.json'},
        // NOD wave r2 successors for the 2 unapproved NOD-wave units (P2:liem_trinh:no_boc:1, P2:thien_luong:tai_bach:1).
        {id:'nobocnodr2',palace:'no_boc',packetRef:'docs/engineering/release-preparation/nod-wave-r2-units/no-boc-units-nod-r2.json'},
        {id:'taibachnodr2',palace:'tai_bach',packetRef:'docs/engineering/release-preparation/nod-wave-r2-units/tai-bach-units-nod-r2.json'}],
};
const statusOk=u=>Array.isArray(u.blockers)&&(u.encodeStatus==='READY'?u.blockers.length===0:u.encodeStatus==='READY_PENDING_DECISION'
    &&u.blockers.length>0&&new Set(u.blockers).size===u.blockers.length&&u.blockers.every(k=>P2_REACHABLE_DECISION_KEYS.includes(k)));
/** The registration derived from the committed bytes (pure apart from reads). */
export function buildPalaceSuccessorRegistration({refs=PALACE_SUCCESSOR_REFS,basePins=json(PALACE_BASE_PINS_PATH)}={}){
    const source=json(refs.specsRef).sources.J2;
    const prior=new Map();
    for(const b of basePins.families)for(const [id,digest] of Object.entries(b.units??{}))prior.set(id,{id:b.id,palace:b.palace,packetRef:b.packetRef,unitDigest:digest});
    const families=refs.families.map(f=>{
        const packet=json(f.packetRef);
        if(packet.units.some(u=>u.palace!==f.palace||!statusOk(u)))throw Error('PALACE_SUCCESSOR_PACKET_SCOPE');
        if((packet.blocked??[]).some(b=>b.registered!==false||b.encodeStatus==='READY'))throw Error('PALACE_SUCCESSOR_BLOCKED_SCOPE');
        const supersedes={},familySeen=new Set();
        for(const u of packet.units){
            if(familySeen.has(u.unitId))throw Error('PALACE_SUCCESSOR_DUPLICATE_SUCCESSOR');familySeen.add(u.unitId);
            const prev=prior.get(u.unitId),s=u.supersedes;
            if(!prev||!s||prev.unitDigest!==s.unitDigest||prev.palace!==f.palace||(s.unitId!==undefined&&s.unitId!==u.unitId)||(s.packetRef!==undefined&&s.packetRef!==prev.packetRef))throw Error('PALACE_SUCCESSOR_SUPERSEDES_BASE');
            const prevUnit=json(prev.packetRef).units.find(x=>x.unitId===u.unitId);
            if(!prevUnit||reviewedDigest(prevUnit)!==s.unitDigest||prevUnit.starId!==u.starId||prevUnit.palace!==u.palace)throw Error('PALACE_SUCCESSOR_SUPERSEDES_BASE');
            supersedes[u.unitId]={familyId:prev.id,packetRef:prev.packetRef,packetFileSha256:sha(read(prev.packetRef)),unitDigest:s.unitDigest};
        }
        for(const u of packet.units)prior.set(u.unitId,{id:f.id,palace:f.palace,packetRef:f.packetRef,unitDigest:reviewedDigest(u)});
        return {id:f.id,palace:f.palace,packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
            packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(refs.p1Ref)),p2Conventions:reviewedDigest(json(refs.p2Ref)),
            units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)])),supersedes,
            notRegistered:(packet.blocked??[]).map(b=>b.unitId)};
    });
    const basePackets=[...new Set(families.flatMap(f=>Object.values(f.supersedes).map(s=>s.packetRef)))];
    const files=[refs.p1Ref,refs.p2Ref,refs.specsRef,source.path,...basePackets,...families.map(f=>f.packetRef)];
    return {schema:'b3.palace-successor-registration/1',p1Ref:refs.p1Ref,p2Ref:refs.p2Ref,specsRef:refs.specsRef,base:{path:PALACE_BASE_PINS_PATH},
        files:Object.fromEntries(files.map(p=>[p,sha(read(p))])),families};
}
/** Tokens of the records RELEASED in the committed V3 artifact. */
export function releasedTokens(){
    try{return new Set(json(V3_ARTIFACT_PATH).candidates.filter(c=>c.publication==='released').map(c=>c.candidateId));}
    catch{throw Error('PALACE_SUCCESSOR_ARTIFACT_UNREADABLE');}
}
/**
 * A NEW family (one not yet in the committed registry) may not supersede a unit whose record is RELEASED in the committed artifact.
 * Checked when a family is appended, so a successor that is itself later approved and released does not trip its own registration.
 */
export function releasedBaseProblem(previous,next,released=releasedTokens()){
    const fresh=next.families.slice(previous?.families?.length??0);
    return fresh.some(f=>Object.keys(f.units).some(id=>released.has(tokenOf(id))))?'PALACE_SUCCESSOR_OF_RELEASED_UNIT':null;
}
/** Append-only: every family of `previous` must stay, unchanged and in order, as a prefix of `next`. */
export function appendOnlyProblem(previous,next){
    if(!previous)return null;
    const old=previous.families??[];
    return next.families.length<old.length||old.some((f,i)=>!isDeepStrictEqual(f,next.families[i]))?'PALACE_SUCCESSOR_REGISTRY_NOT_APPEND_ONLY':null;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
    if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
    const out=resolve(root,PALACE_SUCCESSOR_PINS_PATH),pins=buildPalaceSuccessorRegistration(),text=JSON.stringify(pins,null,2)+'\n';
    const previous=fs.existsSync(out)?JSON.parse(fs.readFileSync(out,'utf8')):null;
    if(process.argv[2]==='--write'){const p=appendOnlyProblem(previous,pins)??releasedBaseProblem(previous,pins);if(p)throw Error(p);fs.writeFileSync(out,text);}
    else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('PALACE_SUCCESSOR_REGISTRATION_DRIFT');
    console.log(`P2 palace-family same-ID successor registrations ${process.argv[2]==='--write'?'written':'verified'}: ${pins.families.reduce((n,f)=>n+Object.keys(f.units).length,0)} successor unit(s); publication WITHHELD.`);
}
