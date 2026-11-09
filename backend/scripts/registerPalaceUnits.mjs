// Deterministic engineering registration of the P2 palace-family packets (non-Mệnh palaces other than Tài Bạch / Quan Lộc:
// Phúc Đức, Điền Trạch, ...). Never rewrites research, ledgers or release artifacts. Grants no interpretation authority and no
// publication: it only pins the exact packet, source and convention bytes (palace-registry-pins.v1.json, compiler wave 5).
//   node backend/scripts/registerPalaceUnits.mjs --write | --check
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const R='docs/knowledge/research/';
export const PALACE_REFS={
    p1Ref:`${R}v3-domain-rulings-p1/conventions.json`,p2Ref:`${R}v3-p2-ref001-star-specs/p2-conventions.json`,specsRef:`${R}contextual-stars-v2/SPECS.json`,
    families:[{id:'phucduc1',palace:'phuc_duc',packetRef:`${R}v3-p2-phuc-duc-units/phuc-duc-units.json`},{id:'phuthe1',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units/phu-the-units.json`},{id:'phucduc2',palace:'phuc_duc',packetRef:`${R}v3-p2-phuc-duc-units-2/phuc-duc-units-2.json`},{id:'dientrach1',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units/dien-trach-units.json`},{id:'tutuc1',palace:'tu_tuc',packetRef:`${R}v3-p2-tu-tuc-units/tu-tuc-units.json`},{id:'phumau1',palace:'phu_mau',packetRef:`${R}v3-p2-phu-mau-units/phu-mau-units.json`},{id:'dientrach3',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units-3/dien-trach-units.json`},{id:'huynhde1',palace:'huynh_de',packetRef:`${R}v3-p2-huynh-de-units/huynh-de-units.json`},{id:'huynhde2',palace:'huynh_de',packetRef:`${R}v3-p2-huynh-de-units-2/huynh-de-units-2.json`},{id:'quanloc3',palace:'quan_loc',packetRef:`${R}v3-p2-quan-loc-units-3/quan-loc-units.json`},{id:'tatach1',palace:'tat_ach',packetRef:`${R}v3-p2-tat-ach-units/tat-ach-units.json`},{id:'phuthe2',palace:'phu_the',packetRef:`${R}v3-p2-phu-the-units-2/phu-the-units-2.json`},{id:'phumau2',palace:'phu_mau',packetRef:`${R}v3-p2-phu-mau-units-2/phu-mau-units-2.json`},{id:'dientrach4',palace:'dien_trach',packetRef:`${R}v3-p2-dien-trach-units-4/dien-trach-units.json`}],
};
const source=json(PALACE_REFS.specsRef).sources.J2;
const families=PALACE_REFS.families.map(f=>{
    const packet=json(f.packetRef);
    if(packet.units.some(u=>u.palace!==f.palace||u.encodeStatus!=='READY'))throw Error('PALACE_PACKET_SCOPE');
    return {id:f.id,palace:f.palace,packetRef:f.packetRef,stars:[...new Set(packet.units.map(u=>u.starId))].sort(),
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(PALACE_REFS.p1Ref)),p2Conventions:reviewedDigest(json(PALACE_REFS.p2Ref)),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const files=[PALACE_REFS.p1Ref,PALACE_REFS.p2Ref,PALACE_REFS.specsRef,source.path,`${R}v3-domain-rulings-p1/relations.json`,...families.map(f=>f.packetRef)];
const pins={schema:'b3.palace-registration/1',p1Ref:PALACE_REFS.p1Ref,p2Ref:PALACE_REFS.p2Ref,specsRef:PALACE_REFS.specsRef,relationsRef:`${R}v3-domain-rulings-p1/relations.json`,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('PALACE_REGISTRATION_DRIFT');
console.log(`P2 palace-family exact source registrations ${process.argv[2]==='--write'?'written':'verified'}: ${families.reduce((n,f)=>n+Object.keys(f.units).length,0)} units; publication WITHHELD.`);
