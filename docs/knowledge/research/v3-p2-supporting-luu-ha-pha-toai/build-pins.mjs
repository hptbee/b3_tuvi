// Fixed additive inputs: verify exact accepted bytes, never silently repin changed source.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const text=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
const json=file=>JSON.parse(text(file));
const expectedFiles={
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json": "f8a7631c88483ea4473529e22c5c9317b53dc4ff42c8f566d845054a8e139a0a",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json": "864023e946e9cfa29225930e45b18de298be948318b38b9062c0cbbb0de3df30",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.54.txt": "9e271d9e3637a743c1642e56543a825facd2652762b2cbe6c3d0b1ae6c58021c",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.55.txt": "f770d38e81cdf91d2a083f7fe11be59f08b23895daf3d1cb8525088cb81978c8",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/candidates.authored.json": "3c1c13f6642ec3281c1f6b470f4fa0bad8473921ef3ab07c22240b613299ce8a",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/sources.json": "8cabdd271dbfafcdaad7a12dbf35cd517636c63f6117689854582bf01f43d641",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/engine-controls.json": "17d185b6f26fdfdf36365a9ecbdaeb7c3f7c01486afe9607a5741256d6066736",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.54.txt": "9e271d9e3637a743c1642e56543a825facd2652762b2cbe6c3d0b1ae6c58021c",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/evidence/t1-section-3.55.txt": "f770d38e81cdf91d2a083f7fe11be59f08b23895daf3d1cb8525088cb81978c8",
  "docs/engineering/supporting-campaign/placement/coverage.generated.json": "83dae3c0109f9a87ece83b61ad7b1ffb562ec21f23dc1df70674937794fc5cfa",
  "backend/src/knowledge/semantics/contextualLeaves.js": "c25183956b3c9dbcec0f8204e2aa577b33f9d71adc2abfd45147921e883c4c25",
  "docs/planning/OD_CALC_LH_01_DECISION_RECORD.md": "02fedfc530b5ef0a8ce33a6408f18c70f7842abe222140dbe5f1fa8945ee62df",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362"
};
for(const[file,hash]of Object.entries(expectedFiles))assert.equal(createHash('sha256').update(text(file),'utf8').digest('hex'),hash,'REVIEWED_INPUT_CHANGED:'+file);
const p1Ref='docs/knowledge/research/v3-domain-rulings-p1/conventions.json',p2Ref='docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',relationsRef='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const families=[['docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json','luu_ha',2],['docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json','pha_toai',1]].map(([packetRef,star,count])=>{
 const packet=json(packetRef);assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),Array.from({length:count},(_,i)=>[`P2:${star}:menh:${i+1}`,star,'menh']));
 assert(packet.units.every(u=>u.requiredCalculationIdentity?.luuHaTable==='t1-tan-bien-8-31'));
 return {id:`supporting-${star}-t1`,packetRef,stars:[star],palaces:['menh'],packet:reviewedDigest(packet),source:reviewedDigest(packet.source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(json(p2Ref)),units:Object.fromEntries(packet.units.map(u=>[u.unitId,reviewedDigest(u)]))};
});
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files:expectedFiles,families};
const target='backend/src/knowledge/semantics/interpretationV3/supporting-luu-ha-pha-toai-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(root+target,serialized);else assert.equal(text(target),serialized,'REGISTRY_METADATA_STALE');
console.log('Fixed private Lưu Hà/Phá Toái descriptor verified; no source or publication changed.');
