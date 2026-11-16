// Fixed additive metadata only: changed accepted inputs fail instead of being repinned.
// SUPPORTING_TOAN_THU (J2) family: host-only Toàn Thư quyển 2 supporting-star clauses, one exact LF line of the pinned J2 file per unit.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const text=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
const json=file=>JSON.parse(text(file));
const J2='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const expectedFiles={
  "docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/toan-thu-wave3-units.json": "95a473542cba366e6991b1d15a84a484820f8c078d07904fbd1f2ab809896541",
  [J2]: "b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7",
  "docs/engineering/supporting-campaign/contextual-wave-3/candidates.generated.json": "8475d851658096c67f08a902e03ed96c090c01d99d472a2dfd9fbb31aae7e78a",
  "docs/engineering/supporting-campaign/contextual-wave-3/freeze.json": "1cc4cda4748eeb3fec1474c235a21e148e8a5a40d2fcfabc0db0c7132287247a",
  "docs/knowledge/research/phutinh-sources-wave3/sources.generated.json": "0a7afcc24d25f83d9c74fc18415c5522ad2279392fc48c0d1b63599e5c3e8d46",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362"
};
for(const[file,hash]of Object.entries(expectedFiles))assert.equal(createHash('sha256').update(text(file),'utf8').digest('hex'),hash,'REVIEWED_INPUT_CHANGED:'+file);
const p1Ref="docs/knowledge/research/v3-domain-rulings-p1/conventions.json",p2Ref="docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json",relationsRef="docs/knowledge/research/v3-domain-rulings-p1/relations.json";
assert.equal(/(?:da_la|linh_tinh):(?:phu_mau|tat_ach)/.test(text(relationsRef)),false,'UNEXPECTED_TOAN_THU_WAVE3_RELATION_EDGE');
const packetRef="docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/toan-thu-wave3-units.json";
const packet=json(packetRef);
// Exact registered cells and lines; every unit is host occupation only with no exclusion.
const cells=[['P2:da_la:phu_mau:1','da_la','phu_mau',842],['P2:da_la:tat_ach:1','da_la','tat_ach',683],['P2:linh_tinh:phu_mau:1','linh_tinh','phu_mau',844]];
assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace,u.locator.line]),cells);
assert.equal(packet.source.path,J2);assert.equal(packet.source.fileLfSha256,expectedFiles[J2]);
const lines=text(J2).split('\n');
for(const u of packet.units){
  assert.deepEqual(u.condition,{op:'star_present',target:u.palace,starId:u.starId},'HOST_ONLY:'+u.unitId);
  assert.equal(u.exclusion,null,'NO_EXCLUSION:'+u.unitId);
  assert.equal(u.locator.source,'J2');assert.equal(u.locator.endLine,u.locator.line);assert.equal(lines[u.locator.line-1],u.clause);
  assert.equal(createHash('sha256').update(u.clause,'utf8').digest('hex'),u.locator.lfSpanSha256);
}
const families=[{
  id:'supporting-toan-thu-j2-wave3',
  sourceKind:'TOAN_THU_J2',
  packetRef,
  stars:['da_la','linh_tinh'],
  palaces:['phu_mau','tat_ach'],
  cells:cells.map(([,s,p])=>`${s}:${p}`),
  packet:reviewedDigest(packet),
  source:reviewedDigest(packet.source),
  p1Conventions:reviewedDigest(json(p1Ref)),
  p2Conventions:reviewedDigest(json(p2Ref)),
  units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))
}];
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files:expectedFiles,families};
const target='backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-wave3-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(root+target,serialized);else assert.equal(text(target),serialized,'REGISTRY_METADATA_STALE');
console.log('Fixed private Toàn Thư wave 3 descriptor verified; no source or publication changed.');
