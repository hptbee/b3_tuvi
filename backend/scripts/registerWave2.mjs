// Deterministic engineering registration only. Never rewrites research, ledgers or release artifacts.
// Positive authority is a reviewed literal allowlist; it must equal the research READY set, never exceed it.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {WAVE2_REFS,wave2Conventions,wave2Relations} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
// Lead-reviewed source authority (M3 Wave2 integration handoff): SOURCE_STATED structural predicates only.
const POSITIVE=['M3:menh:thien_luong:06b','M3:menh:liem_trinh:05','M3:menh:liem_trinh:08a','M3:menh:liem_trinh:09',
    'M3:menh:liem_trinh:15b','M3:menh:thai_am:05a','M3:menh:thai_am:05b'];
const {p1Ref,p2Ref,specsRef,inventoryRef,wave1Refs}=WAVE2_REFS,specs=json(specsRef),source=specs.sources.J2;
const families=WAVE2_REFS.families.map(f=>{
    const packet=json(f.packetRef),p2=wave2Conventions(json(p2Ref),f.conventionRefs.map(json));
    const ready=packet.units.filter(u=>u.encodeStatus==='READY').map(u=>u.unitId);
    const positiveUnitIds=ready.filter(id=>POSITIVE.includes(id));
    if(positiveUnitIds.length!==ready.length)throw Error(`WAVE2_UNREVIEWED_READY:${ready.filter(id=>!POSITIVE.includes(id))}`);
    return {id:f.id,packetRef:f.packetRef,conventionRefs:f.conventionRefs,stars:f.stars,
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(p2),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)])),positiveUnitIds};
});
if(families.flatMap(f=>f.positiveUnitIds).length!==POSITIVE.length)throw Error('WAVE2_POSITIVE_ALLOWLIST_UNUSED');
const files=[...new Set([p1Ref,p2Ref,specsRef,source.path,inventoryRef,...wave1Refs,...families.flatMap(f=>[f.packetRef,...f.conventionRefs])])];
const pins={schema:'b3.wave2-registration/1',p1Ref,p2Ref,specsRef,inventoryRef,wave1Refs,
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families,
    relations:reviewedDigest(wave2Relations(families.map(f=>json(f.packetRef)),{wave1Packets:wave1Refs.map(json),specs}))};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('WAVE2_REGISTRATION_DRIFT');
const units=families.reduce((n,f)=>n+Object.keys(f.units).length,0);
console.log(`Wave2 exact source registrations verified: ${units} units, ${POSITIVE.length} private positive-eligible; publication WITHHELD.`);
