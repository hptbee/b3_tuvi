// Deterministic engineering registration of the Quan Lộc unit packet. Never rewrites research, ledgers or release artifacts.
// Grants no interpretation authority and no publication: it only pins the exact packet, source and convention bytes.
//   node backend/scripts/registerQuanLoc.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {applyQuanLocRelationSuccessors,QUAN_LOC_RELATION_SUCCESSORS_PATH} from '../src/knowledge/semantics/interpretationV3/quanLocRelations.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const R='docs/knowledge/research/';
export const QUAN_LOC_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'quanloc1',packetRef:`${R}v3-p2-quan-loc-units/quan-loc-units.json`}],
};
const source=json(QUAN_LOC_REFS.specsRef).sources.J2;
const families=QUAN_LOC_REFS.families.map(f=>{
    const packet=json(f.packetRef);
    if(packet.units.some(u=>u.palace!=='quan_loc'||u.encodeStatus!=='READY'))throw Error('QUAN_LOC_PACKET_SCOPE');
    return {id:f.id,packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(QUAN_LOC_REFS.p1Ref)),p2Conventions:reviewedDigest(json(QUAN_LOC_REFS.p2Ref)),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const files=[QUAN_LOC_REFS.p1Ref,QUAN_LOC_REFS.p2Ref,QUAN_LOC_REFS.specsRef,source.path,...families.map(f=>f.packetRef)];
// Additive relation successor: the frozen P1 relation registry plus reviewed SHOWN_TOGETHER pairs between Quan Loc units only.
const P1_RELATIONS=`${R}v3-domain-rulings-p1/relations.json`;
const unitIds=new Set(families.flatMap(f=>Object.keys(f.units)));
const effective=applyQuanLocRelationSuccessors(json(P1_RELATIONS),JSON.parse(read(QUAN_LOC_RELATION_SUCCESSORS_PATH)),unitIds);
const relationSuccessors={path:QUAN_LOC_RELATION_SUCCESSORS_PATH,fileSha256:createHash('sha256').update(read(QUAN_LOC_RELATION_SUCCESSORS_PATH)).digest('hex'),
    baseRelations:reviewedDigest(json(P1_RELATIONS)),relations:reviewedDigest(effective)};
const pins={schema:'b3.quan-loc-registration/1',p1Ref:QUAN_LOC_REFS.p1Ref,p2Ref:QUAN_LOC_REFS.p2Ref,specsRef:QUAN_LOC_REFS.specsRef,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families,relationSuccessors};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/quan-loc-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('QUAN_LOC_REGISTRATION_DRIFT');
console.log(`Quan Lộc exact source registrations ${process.argv[2]==='--write'?'written':'verified'}: ${families.reduce((n,f)=>n+Object.keys(f.units).length,0)} units; publication WITHHELD.`);
