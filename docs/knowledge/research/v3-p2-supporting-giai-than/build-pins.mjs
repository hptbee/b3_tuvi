// Reproduce metadata for the reviewed bounded packet, not a discovery/approval mechanism.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const packetRef='docs/knowledge/research/v3-p2-supporting-giai-than/units.json';
const sourcePath='docs/knowledge/research/v3-p2-supporting-giai-than/evidence/t1-section-3.47.txt';
const p1Ref='docs/knowledge/research/v3-domain-rulings-p1/conventions.json';
const p2Ref='docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json';
const relationsRef='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const expected={
 [packetRef]:'2b00ba12c4bdc16eab7f97e959e1999f1b4fd88af7525d4f20095c49a25117d4',
 [sourcePath]:'05316a7e2b303d7daf281a89578efb7156074255d3433284d6b722a3207a1bda',
 [p1Ref]:'87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe',
 [p2Ref]:'57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e',
 [relationsRef]:'e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362'
};
const hash=text=>createHash('sha256').update(text,'utf8').digest('hex');
const data=new Map(Object.keys(expected).map(file=>{
 const text=fs.readFileSync(path.join(root,file),'utf8').replaceAll('\r\n','\n');
 assert.equal(hash(text),expected[file],`REVIEWED_INPUT_CHANGED:${file}`);return[file,text];
}));
const json=file=>JSON.parse(data.get(file)),packet=json(packetRef);
assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),[['P2:giai_than:dien_trach:1','giai_than','dien_trach'],['P2:giai_than:tai_bach:1','giai_than','tai_bach']]);
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files:expected,families:[{
 id:'supporting-giai-than-t1',packetRef,stars:['giai_than'],palaces:['dien_trach','tai_bach'],packet:reviewedDigest(packet),source:reviewedDigest(packet.source),
 p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(json(p2Ref)),units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))
}]};
const target=path.join(root,'backend/src/knowledge/semantics/interpretationV3/supporting-context-registry-pins.v1.json');
const text=JSON.stringify(descriptor,null,2)+'\n';
assert.ok(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(target,text);else assert.equal(fs.readFileSync(target,'utf8').replaceAll('\r\n','\n'),text,'REGISTRY_METADATA_STALE');
console.log('Supporting registry metadata matches exact reviewed inputs; no source, review or publication changed.');
