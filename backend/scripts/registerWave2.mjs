// Deterministic engineering registration only. Never rewrites research, ledgers or release artifacts.
// Positive authority is a reviewed literal allowlist: a subset of the research READY set, never more.
// Every READY unit is either allowlisted or withheld with a recorded reason.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import {WAVE2_REFS,wave2Conventions,wave2Relations,applyWave2RelationSuccessors,applyWave2UnitSuccessors,WAVE2_UNIT_SUCCESSOR_PATH,WAVE2_REMAINING_RELATIONS_PATH} from '../src/knowledge/semantics/interpretationV3/wave2Sources.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const read=p=>fs.readFileSync(resolve(root,p),'utf8').replaceAll('\r\n','\n');
const json=p=>JSON.parse(read(p));
// Lead-reviewed source authority (M3 Wave2 integration handoff): SOURCE_STATED structural predicates only.
const POSITIVE=['M3:menh:liem_trinh:08a','M3:menh:liem_trinh:09','M3:menh:liem_trinh:15b','M3:menh:thai_am:05a','M3:menh:thai_am:05b',
    // Wave 2f (Tử Vi, Thiên Phủ): READY, SOURCE_STATED structural operands only, no convention and no owner decision.
    'M3:menh:tu_vi:09','M3:menh:tu_vi:19b','M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b','M3:menh:thien_dong:04a'];
// Independent review: same-line or same-entry conflicts the frozen packet does not relate (Rule E would be bypassed).
const WITHHELD_READY={
    'M3:menh:thien_luong:06b':'J2:332 要入廟方富貴 and 陷地…破局 (05a/05b) remain unresolved qualifying peers; J2 has no Thiên Lương Hợi seat row, so its grade is unknown, not 陷; attachment to 逢天機耗殺清閑 (06a) remains open (D-8). These explicit peers do not lift the positive-authority hold.',
    'M3:menh:liem_trinh:05':'J2:219 此星最喜天相同宮能化其惡 (15b) is unrelated to this adverse clause although it is live on the same charts; scope of 其惡 is a research ruling',
};
const {p1Ref,p2Ref,specsRef,inventoryRef,wave1Refs}=WAVE2_REFS,specs=json(specsRef),source=specs.sources.J2;
const originalPackets=WAVE2_REFS.families.map(f=>json(f.packetRef));
const unitSuccessor=json(WAVE2_UNIT_SUCCESSOR_PATH);
const effectivePackets=applyWave2UnitSuccessors(originalPackets,unitSuccessor);
const families=WAVE2_REFS.families.map((f,index)=>{
    const packet=effectivePackets[index],p2=wave2Conventions(json(p2Ref),f.conventionRefs.map(json));
    const ready=packet.units.filter(u=>u.encodeStatus==='READY').map(u=>u.unitId);
    const positiveUnitIds=ready.filter(id=>POSITIVE.includes(id));
    const unreviewed=ready.filter(id=>!POSITIVE.includes(id)&&!Object.hasOwn(WITHHELD_READY,id));
    if(unreviewed.length)throw Error(`WAVE2_UNREVIEWED_READY:${unreviewed}`);
    const withheldReady=Object.fromEntries(ready.filter(id=>Object.hasOwn(WITHHELD_READY,id)).map(id=>[id,WITHHELD_READY[id]]));
    return {id:f.id,packetRef:f.packetRef,conventionRefs:f.conventionRefs,stars:f.stars,
        packet:reviewedDigest(packet),source:reviewedDigest(source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(p2),
        units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)])),positiveUnitIds,withheldReady};
});
if(families.flatMap(f=>f.positiveUnitIds).length!==POSITIVE.length||families.flatMap(f=>Object.keys(f.withheldReady)).length!==Object.keys(WITHHELD_READY).length)throw Error('WAVE2_POSITIVE_ALLOWLIST_UNUSED');
const files=[...new Set([p1Ref,p2Ref,specsRef,source.path,inventoryRef,WAVE2_UNIT_SUCCESSOR_PATH,WAVE2_REMAINING_RELATIONS_PATH,...Object.keys(unitSuccessor.evidencePins),...wave1Refs,...families.flatMap(f=>[f.packetRef,...f.conventionRefs])])];
const frozenRelations=wave2Relations(families.map(f=>json(f.packetRef)),{wave1Packets:wave1Refs.map(json),specs});
const successorRel='backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json',successorText=read(successorRel);
const unitIds=new Set(families.flatMap(f=>Object.keys(f.units)));
const historical=applyWave2RelationSuccessors(frozenRelations,JSON.parse(successorText),unitIds);
const successorsApplied=applyWave2RelationSuccessors(historical,json(WAVE2_REMAINING_RELATIONS_PATH),unitIds);
const witnessRel='backend/src/knowledge/semantics/interpretationV3/wave2-witness-successors.v1.json';
const pins={schema:'b3.wave2-registration/1',p1Ref,p2Ref,specsRef,inventoryRef,wave1Refs,unitSuccessors:{path:WAVE2_UNIT_SUCCESSOR_PATH},
    files:Object.fromEntries(files.map(p=>[p,createHash('sha256').update(read(p)).digest('hex')])),families,
    relations:reviewedDigest(frozenRelations),
    witnessSuccessors:{path:witnessRel,fileSha256:createHash('sha256').update(read(witnessRel)).digest('hex')},
    relationSuccessors:{path:successorRel,fileSha256:createHash('sha256').update(successorText).digest('hex'),relations:reviewedDigest(successorsApplied)}};
const out=resolve(root,'backend/src/knowledge/semantics/interpretationV3/wave2-registry-pins.v1.json'),text=JSON.stringify(pins,null,2)+'\n';
if(process.argv.slice(2).length!==1||!['--write','--check'].includes(process.argv[2]))throw Error('Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(out,text);
else if(fs.readFileSync(out,'utf8').replaceAll('\r\n','\n')!==text)throw Error('WAVE2_REGISTRATION_DRIFT');
const units=families.reduce((n,f)=>n+Object.keys(f.units).length,0);
console.log(`Wave2 exact source registrations verified: ${units} units, ${POSITIVE.length} private positive-eligible; publication WITHHELD.`);
