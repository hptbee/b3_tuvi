// Deterministic engineering registration of the Tài Bạch unit packet. Never rewrites research, ledgers or release artifacts.
// Grants no interpretation authority and no publication: it only pins the exact packet, source and convention bytes.
//   node backend/scripts/registerTaiBach.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const R='docs/knowledge/research/';
export const TAI_BACH_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'taibach1',packetRef:`${R}v3-p2-tai-bach-units/tai-bach-units.json`},{id:'taibach2',packetRef:`${R}v3-p2-tai-bach-units-2/tai-bach-units-2.json`},{id:'taibach4',packetRef:`${R}v3-p2-tai-bach-units-4/tai-bach-units-4.json`},{id:'taibach5',packetRef:`${R}v3-p2-tai-bach-units-5/tai-bach-units-5.json`},
        // Non-Tài Bạch palace families reuse this registration and name their palace explicitly (default tai_bach).
        {id:'thiendi1',palace:'thien_di',packetRef:`${R}v3-p2-thien-di-units/thien-di-units.json`},
        {id:'noboc1',palace:'no_boc',packetRef:`${R}v3-p2-no-boc-units/no-boc-units.json`},
        {id:'thiendi2',palace:'thien_di',packetRef:`${R}v3-p2-thien-di-units-2/thien-di-units-2.json`},
        {id:'noboc2',palace:'no_boc',packetRef:`${R}v3-p2-no-boc-units-2/no-boc-units-2.json`}],
};
const source=json(TAI_BACH_REFS.specsRef).sources.J2;
const families=TAI_BACH_REFS.families.map(f=>{
    const packet=json(f.packetRef);
    if(packet.units.some(u=>u.palace!==(f.palace??'tai_bach')||u.encodeStatus!=='READY'))throw Error('TAI_BACH_PACKET_SCOPE');
    return {id:f.id,...(f.palace?{palace:f.palace}:{}),packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(TAI_BACH_REFS.p1Ref)),p2Conventions:reviewedDigest(json(TAI_BACH_REFS.p2Ref)),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const files=[TAI_BACH_REFS.p1Ref,TAI_BACH_REFS.p2Ref,TAI_BACH_REFS.specsRef,source.path,`${R}v3-domain-rulings-p1/relations.json`,...families.map(f=>f.packetRef)];
const pins={schema:'b3.tai-bach-registration/1',p1Ref:TAI_BACH_REFS.p1Ref,p2Ref:TAI_BACH_REFS.p2Ref,specsRef:TAI_BACH_REFS.specsRef,relationsRef:`${R}v3-domain-rulings-p1/relations.json`,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/tai-bach-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('TAI_BACH_REGISTRATION_DRIFT');
console.log(`Tài Bạch exact source registrations ${process.argv[2]==='--write'?'written':'verified'}: ${families.reduce((n,f)=>n+Object.keys(f.units).length,0)} units; publication WITHHELD.`);
