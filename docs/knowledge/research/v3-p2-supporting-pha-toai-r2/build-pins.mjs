// Fixed additive successor inputs: verify exact accepted bytes, never silently repin changed source. Tân Biên §8.44 is cited by
// locator and hash only (OD-SRC-TB-01): no new source text file is pinned or committed. The base packet and the
// base descriptor (supporting-luu-ha-pha-toai-context-registry-pins.v1.json) are unchanged and still verified on their own.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {reviewedDigest} from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
const root=fileURLToPath(new URL('../../../../',import.meta.url));
const text=file=>fs.readFileSync(root+file,'utf8').replaceAll('\r\n','\n');
const json=file=>JSON.parse(text(file));
const sha=t=>createHash('sha256').update(t,'utf8').digest('hex');
const packetRef='docs/knowledge/research/v3-p2-supporting-pha-toai-r2/pha-toai-units-r2.json';
const expectedFiles={
  [packetRef]: "20c381da6466a2206eda677a643ab3d3b23f5b3099157afd82552512fcc5c0d3",
  "docs/knowledge/research/v3-p2-supporting-pha-toai-r2/sources.json": "b92cc87dbb87a16c6f946278e2e15d62930b69d856ef70355e56828233a87be9",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json": "864023e946e9cfa29225930e45b18de298be948318b38b9062c0cbbb0de3df30",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.54.txt": "9e271d9e3637a743c1642e56543a825facd2652762b2cbe6c3d0b1ae6c58021c",
  "docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/evidence/t1-section-3.55.txt": "f770d38e81cdf91d2a083f7fe11be59f08b23895daf3d1cb8525088cb81978c8",
  "docs/engineering/supporting-campaign/source-audit/luu-ha-pha-toai-context/sources.json": "8cabdd271dbfafcdaad7a12dbf35cd517636c63f6117689854582bf01f43d641",
  "docs/engineering/supporting-campaign/placement/coverage.generated.json": "83dae3c0109f9a87ece83b61ad7b1ffb562ec21f23dc1df70674937794fc5cfa",
  "docs/planning/OD_CALC_LH_01_DECISION_RECORD.md": "02fedfc530b5ef0a8ce33a6408f18c70f7842abe222140dbe5f1fa8945ee62df",
  "docs/knowledge/research/v3-domain-rulings-p1/conventions.json": "87c7cae61c1ce10893e2a4267258360215a43a98f4476c89522d6a10245d9bbe",
  "docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json": "57157f09ce3b0bac15ed7284660f4360adfdb143a92a6d16e2e27e30c6f2354e",
  "docs/knowledge/research/v3-domain-rulings-p1/relations.json": "e269428566242f34d469e6458be1e81ea3ca4ec361c8fd656acd69d2323fb362"
};
for(const[file,hash]of Object.entries(expectedFiles))assert.equal(sha(text(file)),hash,'REVIEWED_INPUT_CHANGED:'+file);
const files=expectedFiles;
const p1Ref='docs/knowledge/research/v3-domain-rulings-p1/conventions.json',p2Ref='docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',relationsRef='docs/knowledge/research/v3-domain-rulings-p1/relations.json';
const packet=json(packetRef),base=json('docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json');
assert.deepEqual(packet.units.map(u=>[u.unitId,u.starId,u.palace]),[['P2:pha_toai:menh:1','pha_toai','menh']]);
const [unit]=packet.units;
assert.deepEqual(unit.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'});
assert.deepEqual(unit.supersedes,{packetRef:'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json',packetFileSha256:files['docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json'],unitId:'P2:pha_toai:menh:1',unitDigest:reviewedDigest(base.units[0])});
assert.equal(reviewedDigest(base.units[0]),'e294d4e85b646c17dfa8cd391b4260115c41c9f0e7fef76b384b9922ffbe81d1');
assert.notEqual(reviewedDigest(unit),unit.supersedes.unitDigest);
const families=[{id:'supporting-pha_toai-t1-r2',packetRef,stars:['pha_toai'],palaces:['menh'],packet:reviewedDigest(packet),source:reviewedDigest(packet.source),p1Conventions:reviewedDigest(json(p1Ref)),p2Conventions:reviewedDigest(json(p2Ref)),
 supersedes:unit.supersedes,units:{[unit.unitId]:reviewedDigest(unit)}}];
const descriptor={schema:'b3.supporting-p2-registration/1',p1Ref,p2Ref,relationsRef,files,families};
const target='backend/src/knowledge/semantics/interpretationV3/supporting-pha-toai-r2-context-registry-pins.v1.json';
const serialized=JSON.stringify(descriptor,null,2)+'\n';
assert(process.argv.length<=3&&[undefined,'--check','--write'].includes(process.argv[2]),'Use --check or --write');
if(process.argv[2]==='--write')fs.writeFileSync(root+target,serialized);else assert.equal(text(target),serialized,'REGISTRY_METADATA_STALE');
console.log('Fixed private Phá Toái r2 successor descriptor verified; the base descriptor, source and publication are unchanged.');
