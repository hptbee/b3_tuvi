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
  "docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json": "5ad55aae81c3d507c1ce9814d82e054922ba3f43a922ca23b9667300b84088b9",
  "docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json": "8fbf429cd45780c1bc54126b6db4f8830aa94172493f75caf07f701974c49466",
  "docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.58.txt": "55416e6d27dceb53d70a4d889eb9a95a84b991afb20e9e5a381053eadd0b76aa",
  "docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.44.txt": "9559cc218437df4cc5156274f90b6b59db09952f86bb7883dadd71459f1c471a",
  "docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/evidence/t1-section-3.67.txt": "3e6882ffec587bee172f8bd40a1be0be01098d26422527a5b963a4d160648aa9",
  "docs/engineering/supporting-campaign/tue-cai-tuong-menh/candidates.authored.json": "8000085317df2b3e3cf116454aa157ab7d3a1f7dde00dc93f7923c0933e84fca",
  "docs/engineering/supporting-campaign/tue-cai-tuong-menh/sources.json": "2ba5f3577e4bb65ae878f6846d8c03dc08f6dcbd7b6d2af02b99fc13edceb39f",
  "docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.58.txt": "55416e6d27dceb53d70a4d889eb9a95a84b991afb20e9e5a381053eadd0b76aa",
  "docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.44.txt": "9559cc218437df4cc5156274f90b6b59db09952f86bb7883dadd71459f1c471a",
  "docs/engineering/supporting-campaign/tue-cai-tuong-menh/evidence/t1-section-3.67.txt": "3e6882ffec587bee172f8bd40a1be0be01098d26422527a5b963a4d160648aa9",
  "docs/engineering/supporting-campaign/placement/coverage.generated.json": "83dae3c0109f9a87ece83b61ad7b1ffb562ec21f23dc1df70674937794fc5cfa",
  "backend/src/knowledge/semantics/contextualLeaves.js": "c25183956b3c9dbcec0f8204e2aa577b33f9d71adc2abfd45147921e883c4c25",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362"
};
for(const[file,hash]of Object.entries(expectedFiles))assert.equal(createHash('sha256').update(text(file),'utf8').digest('hex'),hash,'REVIEWED_INPUT_CHANGED:'+file);
const p1Ref="docs/knowledge/research/v3-domain-rulings-p1/conventions.json",p2Ref="docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json",relationsRef="docs/knowledge/research/v3-domain-rulings-p1/relations.json";
const families=[["docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json", "thai_tue"], ["docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json", "tuong_quan"]].map(([packetRef,star])=>{
 const packet=json(packetRef);assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),[[`P2:${star}:menh:1`,star,'menh']]);
 return {id:`supporting-${star}-t1`,packetRef,stars:[star],palaces:['menh'],packet:reviewedDigest(packet),source:reviewedDigest(packet.source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(json(p2Ref)),units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files:expectedFiles,families};
const target='backend/src/knowledge/semantics/interpretationV3/supporting-tue-cai-tuong-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(root+target,serialized);else assert.equal(text(target),serialized,'REGISTRY_METADATA_STALE');
console.log('Fixed private Thái Tuế / Tướng Quân successor descriptor verified; no source or publication changed.');
