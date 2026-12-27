// Deterministic engineering registration of the Quan Lộc successor packet r2. Never rewrites research, ledgers or release artifacts.
// Grants no interpretation authority and no publication: it only pins the exact packet, source, convention and base-registration bytes.
// The batch-1 registration (quan-loc-registry-pins.v1.json) is read, never written: a successor unit is bound to the exact digest the
// batch-1 registration pins for the unit it supersedes.
//   node backend/scripts/registerQuanLocR2.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {P2_REACHABLE_DECISION_KEYS,QUAN_LOC_R2_REACHABLE_DECISION_KEYS} from '../src/knowledge/semantics/domainContracts/contracts.js';
// Same paths as quanLocSuccessors.js (not imported: that module reads the file this script writes).
const QUAN_LOC_BASE_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json';
const QUAN_LOC_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-r2-registry-pins.v1.json';
const QUAN_LOC_TD_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-thai-duong-r2-registry-pins.v1.json';
const QUAN_LOC_MAJOR_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-major-r2-registry-pins.v1.json';
const QUAN_LOC_MAJOR_BATCH2_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-major-batch2-r2-registry-pins.v1.json';
const QUAN_LOC_LIEM_TRINH_1_R2_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/quan-loc-liem-trinh-1-r2-registry-pins.v1.json';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const sha=t=>createHash('sha256').update(t).digest('hex');
const R='docs/knowledge/research/';
const E='docs/engineering/release-preparation/';
export const QUAN_LOC_R2_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'quanloc2',packetRef:`${R}v3-p2-quan-loc-units-r2/quan-loc-units-r2.json`}],
    thaiDuongFamilies:[{id:'quanloc2_td',packetRef:`${E}quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json`}],
    majorFamilies:[
        {id:'quanloc2_tv',packetRef:`${E}quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json`},
    ],
    majorBatch2Families:[
        {id:'quanloc2_ts1',packetRef:`${E}quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json`},
        {id:'quanloc2_ta1',packetRef:`${E}quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json`},
    ],
    liemTrinh1Families:[
        {id:'quanloc2_lt1',packetRef:`${E}quan-loc-liem-trinh-1-r2-units/quan-loc-liem-trinh-1-units-r2.json`},
    ],
};
const base=json(QUAN_LOC_BASE_PINS_PATH),source=json(QUAN_LOC_R2_REFS.specsRef).sources.J2;
const baseUnits=Object.assign({},...base.families.map(f=>f.units));
const statusOk=u=>{
    const b=u?.blockers;
    if(!Array.isArray(b))return false;
    if(u.encodeStatus==='READY')return b.length===0;
    if(u.encodeStatus!=='READY_PENDING_DECISION')return false;
    return b.length>0&&new Set(b).size===b.length&&b.every(k=>typeof k==='string'&&QUAN_LOC_R2_REACHABLE_DECISION_KEYS.includes(k));
};
const buildPins=familyDefs=>{
    const families=familyDefs.map(f=>{
        const packet=json(f.packetRef);
        if(packet.units.some(u=>u.palace!=='quan_loc'||!statusOk(u)))throw Error('QUAN_LOC_R2_PACKET_SCOPE');
        if(packet.blocked.some(b=>b.registered!==false||b.releaseCandidate!==false||b.encodeStatus==='READY'))throw Error('QUAN_LOC_R2_BLOCKED_SCOPE');
        const supersedes={};
        for(const u of packet.units){
            const s=u.supersedes;
            if(!s||s.unitId!==u.unitId||baseUnits[u.unitId]!==s.unitDigest)throw Error('QUAN_LOC_R2_SUPERSEDES_BASE');
            supersedes[u.unitId]={packetRef:s.packetRef,unitDigest:s.unitDigest};
        }
        return {id:f.id,packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
            packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(QUAN_LOC_R2_REFS.p1Ref)),p2Conventions:reviewedDigest(json(QUAN_LOC_R2_REFS.p2Ref)),
            units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)])),supersedes,
            notRegistered:packet.blocked.map(b=>b.unitId)};
    });
    const files=[QUAN_LOC_R2_REFS.p1Ref,QUAN_LOC_R2_REFS.p2Ref,QUAN_LOC_R2_REFS.specsRef,source.path,...families.map(f=>f.packetRef)];
    return {pins:{schema:'b3.quan-loc-r2-registration/1',p1Ref:QUAN_LOC_R2_REFS.p1Ref,p2Ref:QUAN_LOC_R2_REFS.p2Ref,specsRef:QUAN_LOC_R2_REFS.specsRef,
        base:{path:QUAN_LOC_BASE_PINS_PATH,fileSha256:sha(read(QUAN_LOC_BASE_PINS_PATH))},
        files:Object.fromEntries(files.map(p=>[p,sha(read(p))])),families},families};
};
const primary=buildPins(QUAN_LOC_R2_REFS.families);
const companion=buildPins(QUAN_LOC_R2_REFS.thaiDuongFamilies);
const major=buildPins(QUAN_LOC_R2_REFS.majorFamilies);
const majorBatch2=buildPins(QUAN_LOC_R2_REFS.majorBatch2Families);
const liemTrinh1=buildPins(QUAN_LOC_R2_REFS.liemTrinh1Families);
const allFamilies=[...primary.families,...companion.families,...major.families,...majorBatch2.families,...liemTrinh1.families];
const targets=[[resolve(root,QUAN_LOC_R2_PINS_PATH),JSON.stringify(primary.pins,null,2)+'\n'],
    [resolve(root,QUAN_LOC_TD_R2_PINS_PATH),JSON.stringify(companion.pins,null,2)+'\n'],
    [resolve(root,QUAN_LOC_MAJOR_R2_PINS_PATH),JSON.stringify(major.pins,null,2)+'\n'],
    [resolve(root,QUAN_LOC_MAJOR_BATCH2_R2_PINS_PATH),JSON.stringify(majorBatch2.pins,null,2)+'\n'],
    [resolve(root,QUAN_LOC_LIEM_TRINH_1_R2_PINS_PATH),JSON.stringify(liemTrinh1.pins,null,2)+'\n']];
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
    if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
    for(const [out,text] of targets){
        if(process.argv[2]==='--write')fs.writeFileSync(out,text);
        else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('QUAN_LOC_R2_REGISTRATION_DRIFT');
    }
    console.log(`Quan Lộc r2 successor registrations ${process.argv[2]==='--write'?'written':'verified'}: ${allFamilies.reduce((n,f)=>n+Object.keys(f.units).length,0)} successor unit(s), ${allFamilies.reduce((n,f)=>n+f.notRegistered.length,0)} blocked record(s) not registered; publication WITHHELD.`);
}
