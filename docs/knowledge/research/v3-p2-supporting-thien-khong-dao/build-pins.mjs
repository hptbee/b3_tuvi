// Additive source-bound successor. Never rewrites the frozen two-unit Giai Than descriptor.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const packetRef='docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json';
const sourceScope='docs/engineering/supporting-campaign/thien-khong-menh/';
const p1Ref='docs/knowledge/research/v3-domain-rulings-p1/conventions.json';
const p2Ref='docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json';
const relationsRef='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const files=[packetRef,'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.22.txt','docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.36.txt',sourceScope+'candidates.authored.json',sourceScope+'sources.json',sourceScope+'evidence/t1-section-3.36.txt',
 'docs/engineering/release-preparation/supporting-source-closure-2/evidence/t1-khong.txt',
 'docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt',
 'docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-dao.txt',p1Ref,p2Ref,relationsRef];
const expectedFiles={
  "docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json": "2cd0475af2d6157094f69dfee5240a45b110f0d2d05ab3cfbb96e6c75a021187",
  "docs/engineering/supporting-campaign/thien-khong-menh/candidates.authored.json": "5951c18b2b41ef70be34da23c8d8c46b02a0a1d3ac4548677db9e9e0438503f1",
  "docs/engineering/supporting-campaign/thien-khong-menh/sources.json": "346739251958b97c4ac45e02ca2b991543936b05b26b3bef3dbb1e93bbbaa703",
  "docs/engineering/supporting-campaign/thien-khong-menh/evidence/t1-section-3.36.txt": "7be3ba1908e03e6ae0fa285f9ddecb387a5a7c994c95821b8cead91c3cb61199",
  "docs/engineering/release-preparation/supporting-source-closure-2/evidence/t1-khong.txt": "cde6fc18e72f542632f207fcf2cfeaa541c03b95410ed22422ba0bd7222d7206",
  "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-thien-khong.txt": "3cee2a0d697fb16179e326496ec489efd4a0a6f544fe99fa12a80a80086e242b",
  "docs/knowledge/research/v3-f01-supporting-placement-audit/evidence/k-t1-dao.txt": "9d86cb04199be6416a031a414cc3304d08aa223e394c1f145bac1d7769628b0f",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362",
  "docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.22.txt": "cde6fc18e72f542632f207fcf2cfeaa541c03b95410ed22422ba0bd7222d7206",
  "docs/knowledge/research/v3-p2-supporting-thien-khong-dao/evidence/t1-section-3.36.txt": "7be3ba1908e03e6ae0fa285f9ddecb387a5a7c994c95821b8cead91c3cb61199"
};
const text=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
for(const file of files)assert.equal(createHash('sha256').update(text(file),'utf8').digest('hex'),expectedFiles[file],`REVIEWED_INPUT_CHANGED:${file}`);
const json=file=>JSON.parse(text(file)),packet=json(packetRef);
assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),[['P2:thien_khong:menh:1','thien_khong','menh']]);
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,
 files:expectedFiles,families:[{
 id:'supporting-thien-khong-dao-t1',packetRef,stars:['thien_khong'],palaces:['menh'],packet:reviewedDigest(packet),source:reviewedDigest(packet.source),
 p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(json(p2Ref)),units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))}]};
const target=root+'backend/src/knowledge/semantics/interpretationV3/supporting-thien-khong-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert.ok(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(target,serialized);else assert.equal(text(target.slice(root.length)),serialized,'REGISTRY_METADATA_STALE');
console.log('Additive private Khong/Dao metadata matches retained sources; no source, review or publication changed.');
