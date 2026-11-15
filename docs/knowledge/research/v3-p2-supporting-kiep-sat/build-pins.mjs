// Fixed additive metadata only: changed accepted inputs fail instead of being repinned.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const text=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
const json=file=>JSON.parse(text(file));
const expectedFiles={
  "docs/knowledge/research/v3-p2-supporting-kiep-sat/kiep-sat-units.json": "582eee9b3ad99a33882f43bcf92f00e2c0df229747b3e1573af746f65f5c99dc",
  "docs/knowledge/research/v3-p2-supporting-kiep-sat/evidence/t1-section-3.53.txt": "024db155662a7dc099e0ee4f4b90c91628c43bfa0690243f43db42f4c92daa40",
  "docs/engineering/release-preparation/supporting-y-kiep-1/evidence/kiep-sat.txt": "024db155662a7dc099e0ee4f4b90c91628c43bfa0690243f43db42f4c92daa40",
  "docs/engineering/release-preparation/supporting-y-kiep-1/acquisition.json": "61a681efb6a68e92b623a305a49903db71f79933dc6f612a5de9d1c506939e4d",
  "docs/engineering/supporting-campaign/contextual-wave-2/pins.generated.json": "3d690aaac5ca4ea0c2f6c05862ef049956b03b5ec9f886c0c4a931779a9837ef",
  "docs/engineering/supporting-campaign/contextual-wave-2/candidates.authored.json": "27f5aa93dac20761bbb706b53d0b71b5ffe31153ed66e45de3f1b33a27f8d87b",
  "docs/engineering/supporting-campaign/contextual-wave-2/p2-units.proposed/t1-3-53.json": "90e9da847a52e7412558f1e697cf9721d582bc985dbcd0eec84187b1d59fb845",
  "docs/engineering/supporting-campaign/placement/coverage.generated.json": "83dae3c0109f9a87ece83b61ad7b1ffb562ec21f23dc1df70674937794fc5cfa",
  "backend/src/knowledge/semantics/contextualLeaves.js": "c25183956b3c9dbcec0f8204e2aa577b33f9d71adc2abfd45147921e883c4c25",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362"
};
for(const[file,hash]of Object.entries(expectedFiles))assert.equal(createHash('sha256').update(text(file),'utf8').digest('hex'),hash,'REVIEWED_INPUT_CHANGED:'+file);
const p1Ref="docs/knowledge/research/v3-domain-rulings-p1/conventions.json",p2Ref="docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json",relationsRef="docs/knowledge/research/v3-domain-rulings-p1/relations.json";
assert.equal(/kiep_sat:(?:menh|tat_ach)/.test(text(relationsRef)),false,'UNEXPECTED_KIEP_SAT_RELATION_EDGE');
const packetRef="docs/knowledge/research/v3-p2-supporting-kiep-sat/kiep-sat-units.json";
const packet=json(packetRef);
assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),[
  ['P2:kiep_sat:menh:1','kiep_sat','menh'],
  ['P2:kiep_sat:tat_ach:1','kiep_sat','tat_ach']
]);
const families=[{
  id:'supporting-kiep_sat-t1',
  packetRef,
  stars:['kiep_sat'],
  palaces:['menh','tat_ach'],
  packet:reviewedDigest(packet),
  source:reviewedDigest(packet.source),
  p1Conventions:reviewedDigest(json(p1Ref)),
  p2Conventions:reviewedDigest(json(p2Ref)),
  units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))
}];
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files:expectedFiles,families};
const target='backend/src/knowledge/semantics/interpretationV3/supporting-kiep-sat-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(root+target,serialized);else assert.equal(text(target),serialized,'REGISTRY_METADATA_STALE');
console.log('Fixed private Kiếp Sát descriptor verified; no source or publication changed.');
