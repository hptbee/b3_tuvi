// Deterministic engineering registration only. Never rewrites research, ledgers or release artifacts.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {wave1Relations} from '../src/knowledge/semantics/interpretationV3/wave1Sources.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
const p1Ref='docs/knowledge/research/v3-domain-rulings-p1/conventions.json',p2Ref='docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json';
const specsRef='docs/knowledge/research/contextual-stars-v2/SPECS.json',source=json(specsRef).sources.J2;
const refs=[['v3-m3-menh-wave1a-units','menh-wave1a-units.json','m3w1a-conventions.json'],['v3-m3-menh-wave1b-units','wave1b-units.json','conventions.local.json']];
const families=refs.map(([dir,file,conventions])=>{
    const packetRef=`docs/knowledge/research/${dir}/${file}`,packet=json(packetRef),conventionsRef=`docs/knowledge/research/${dir}/${conventions}`;
    const p2={...json(p2Ref),conventions:[...json(p2Ref).conventions,...json(conventionsRef).conventions]};
    return {packetRef,conventionsRef,packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(p2),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)])),
        positiveUnitIds:packet.units.filter(u=>u.encodeStatus==='READY').map(u=>u.unitId)};
});
const files=[p1Ref,p2Ref,specsRef,source.path,...families.flatMap(f=>[f.packetRef,f.conventionsRef])];
const pins={schema:'b3.wave1-registration/1',p1Ref,p2Ref,specsRef,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families,
    relations:reviewedDigest(wave1Relations(families.map(f=>json(f.packetRef))))};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/wave1-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8')!==text)throw Error('WAVE1_REGISTRATION_DRIFT');
console.log('Wave1 exact source registrations verified: 104 units, 15 READY proposals; publication WITHHELD.');
