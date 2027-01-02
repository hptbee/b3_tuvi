// Build/tool-only source derivation; never imported by a browser/public asset.
import {types as _utilTypes} from 'node:util';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {sha256Hex,canonicalJson} from '../stars/starContent.js';
import {compileP2Placement,quanLocRelationDigest} from '../semantics/interpretationV3/p2Encoding.js';
import {applyQuanLocRelationSuccessors,QUAN_LOC_RELATION_SUCCESSORS_PATH} from '../semantics/interpretationV3/quanLocRelations.js';
import {reviewedDigest} from '../semantics/interpretationV3/reviewedPacket.js';
import {SECTION_SCOPE_NOTICES} from './sectionScopeNotices.js';
// Pure, frozen decision registry data only (no authority, no fs): which decision keys a palace unit may name and where their records live.
import {CONTRACTS,DECISION_INFO,P2_REACHABLE_DECISION_KEYS,QUAN_LOC_R2_REACHABLE_DECISION_KEYS,adoptionPathFor,delegatedRecordPathFor} from '../semantics/domainContracts/contracts.js';
import {V3_LIBRARY_ID,V3_PACKET_SCHEMA,PILOT_UNIT_ID,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,WAVE_UNIT_IDS,recordOf,equal,exact,EDITORIAL_FIELDS,digestOf,validEditorial,PREPARED_PALACE_UNIT_IDS,TAI_BACH_BATCH1_UNIT_IDS,TAI_BACH_BATCH2_UNIT_IDS,TAI_BACH_BATCH4_UNIT_IDS,TAI_BACH_BATCH5_UNIT_IDS,THIEN_DI_BATCH1_UNIT_IDS,THIEN_DI_BATCH2_UNIT_IDS,NO_BOC_BATCH1_UNIT_IDS,NO_BOC_BATCH2_UNIT_IDS,PHUC_DUC_BATCH1_UNIT_IDS,PHU_THE_BATCH1_UNIT_IDS,PHUC_DUC_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH1_UNIT_IDS,TU_TUC_BATCH1_UNIT_IDS,PHU_MAU_BATCH1_UNIT_IDS,PHU_MAU_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH3_UNIT_IDS,PHU_THE_BATCH2_UNIT_IDS,QUAN_LOC_BATCH3_UNIT_IDS,HUYNH_DE_BATCH1_UNIT_IDS,HUYNH_DE_BATCH2_UNIT_IDS,DIEN_TRACH_BATCH4_UNIT_IDS,QUAN_LOC_BATCH1_UNIT_IDS,TAT_ACH_BATCH1_UNIT_IDS,DIEN_TRACH_D2_UNIT_IDS,HUYNH_DE_D2_UNIT_IDS,PHU_THE_D2_UNIT_IDS,PHUC_DUC_D2_UNIT_IDS,TAI_BACH_D2_UNIT_IDS,TAT_ACH_D2_UNIT_IDS,TU_TUC_D2_UNIT_IDS,TU_TUC_E_UNIT_IDS,NO_BOC_E_UNIT_IDS,DIEN_TRACH_E_UNIT_IDS,HUYNH_DE_E_UNIT_IDS,PHU_MAU_F_UNIT_IDS,PHUC_DUC_F_UNIT_IDS,TAI_BACH_F_UNIT_IDS,PHU_THE_F_UNIT_IDS,TU_TUC_F_UNIT_IDS,QUAN_LOC_G_UNIT_IDS,TU_TUC_G_UNIT_IDS,PHU_MAU_H_UNIT_IDS,TU_TUC_H_UNIT_IDS,TAT_ACH_G1_UNIT_IDS,HUYNH_DE_G2_UNIT_IDS,TAI_BACH_G2_UNIT_IDS,TAT_ACH_G2_UNIT_IDS,TU_TUC_G2_UNIT_IDS,DIEN_TRACH_G2_UNIT_IDS,NO_BOC_G3_UNIT_IDS,THIEN_DI_G3_UNIT_IDS,TAI_BACH_G3_UNIT_IDS,HUYNH_DE_G3_UNIT_IDS,PHUC_DUC_G3_UNIT_IDS,HUYNH_DE_BR1_UNIT_IDS,NO_BOC_BR1_UNIT_IDS,TAT_ACH_BR1_UNIT_IDS,PHU_MAU_WHB_UNIT_IDS,TU_TUC_WHB_UNIT_IDS,TAT_ACH_WHB_UNIT_IDS,DIEN_TRACH_CM5_UNIT_IDS,QUAN_LOC_G2_UNIT_IDS,THIEN_DI_G2_UNIT_IDS,QUAN_LOC_BR1_UNIT_IDS,NO_BOC_TD_BR1_UNIT_IDS,TAI_BACH_TD_BR1_UNIT_IDS,PHU_MAU_NOD_UNIT_IDS,QUAN_LOC_NOD_UNIT_IDS,NO_BOC_NOD_UNIT_IDS,NO_BOC_THAI_AM_NOD_UNIT_IDS,NO_BOC_TL_CM_NOD_UNIT_IDS,TAI_BACH_NOD_UNIT_IDS,HUYNH_DE_W6_NOD_UNIT_IDS,QUAN_LOC_W6_NOD_UNIT_IDS,TU_TUC_W6_NOD_UNIT_IDS,DIEN_TRACH_W6_NOD_UNIT_IDS,HUYNH_DE_W7_NOD_UNIT_IDS,PHU_THE_W7_NOD_UNIT_IDS,PHU_MAU_W7_NOD_UNIT_IDS,TAT_ACH_W7_NOD_UNIT_IDS,THIEN_DI_W7_NOD_UNIT_IDS,PHU_THE_TD_W72_NOD_UNIT_IDS,PHU_MAU_TD_W72_NOD_UNIT_IDS,DIEN_TRACH_TD_W72_NOD_UNIT_IDS,SUPPORTING_CONTEXT_UNIT_IDS,SUPPORTING_KHONG_DAO_UNIT_IDS,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,SUPPORTING_LUU_PHA_UNIT_IDS,SUPPORTING_KIEP_SAT_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,PHA_QUAN_MENH_R2_UNIT_IDS,TU_TUC_CM2_UNIT_IDS,P3_FORMATION_UNIT_IDS,P3_FORMATION_PEER_STARS,P3_SCOPE009_ALL_FORMATION_UNIT_IDS,P3_SCOPE009_FORMATION_PEER_STARS} from './v3Content.js';
import {SUPPORTING_LEVELC_COHORTS,SUPPORTING_LEVELC_UNIT_IDS,SUPPORTING_LEVELC_CONTENT_DIGESTS} from './supportingLevelCCohorts.js';
import {MAJOR_COMPLETION_COHORTS,MAJOR_CT13_EXPLICIT_UNIT_IDS,MAJOR_LEVELC_DERIVED_UNIT_IDS,MAJOR_COMPLETION_UNIT_IDS,MAJOR_COMPLETION_CONTENT_DIGESTS} from './majorCompletionCohorts.js';
export const V3_SOURCE_PATHS=Object.freeze({sourceDescriptor:'docs/knowledge/research/contextual-stars-v2/SPECS.json',pilot:'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
 units:'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',relations:'docs/knowledge/research/v3-domain-rulings-p1/relations.json'});
const R='docs/knowledge/research/',W1A=`${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,W1B=`${R}v3-m3-menh-wave1b-units/wave1b-units.json`;
// One frozen editorial cohort per star, in WAVE_UNIT_IDS order. Exact LF bytes. Each units file hash is the same pin the
// private wave registry verifies (wave1-registry-pins.v1.json), so the published definition and the executed unit are read
// from one byte-identical source. A cohort file is never edited: later wording is a revisions/REVISIONS-<n>.json successor.
const cohortOf=(cohort,cohortSha256,units,unitsSha256,unitIds)=>Object.freeze({cohort,cohortSha256,units,unitsSha256,unitIds:Object.freeze(unitIds)});
export const V3_WAVE_COHORTS=Object.freeze([
 cohortOf(`${R}v3-m3-menh-pha-quan-editorial/candidates.authored.json`,'700c6b5a34ef19025e1da147e9964bcfee927eb2e81b1c4a64731cd3456c5f79',
  W1A,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(0,6)),
 cohortOf(`${R}v3-m3-menh-vu-khuc-editorial/candidates.authored.json`,'1debf6097a3ec8af62e3e6bdf5e88d708a844a60827dc324d22a556575ec082c',
  W1A,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(6,8)),
 cohortOf(`${R}v3-m3-menh-cu-mon-editorial/candidates.authored.json`,'986f80f457c68da929df4cb671b64de843ba0de79f3c2ef194277a80a38f3bb7',
  W1B,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(8,11)),
 cohortOf(`${R}v3-m3-menh-thien-tuong-editorial/candidates.authored.json`,'131563a3a3dccbeac119b59a61e6cee2397d18cb7c1e277b2c2efee9b25fa364',
  W1B,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(11,12)),
 cohortOf(`${R}v3-m3-menh-liem-trinh-editorial/candidates.authored.json`,'223e7018fd7cc07b932886fb77f14d7a0f4acd70143f291ce41b12010bfc6193',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(12,13)),
 cohortOf(`${R}v3-m3-menh-liem-trinh-09-editorial/candidates.authored.json`,'172a4cf1528d1353ba3b8f1f38111c505262bc04180b28fb182b573493a86275',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(13,14)),
 cohortOf(`${R}v3-m3-menh-thai-am-editorial/candidates.authored.json`,'8f5c07c2df4d329614c2029e1ec13be987e4da702def156faec3a80b72f37233',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(14,16)),
 cohortOf(`${R}v3-m3-menh-tu-vi-editorial/candidates.authored.json`,'3fe49e8b266f74d487c030725aa918886bc5fc1f9cc725e5bd7b34c2891f9d13',
  `${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`,'f8b504ff38d08c7946a1697113b2cb2b6510d048c032abcbfc55f0f74257b40d',WAVE_UNIT_IDS.slice(16,18)),
 cohortOf(`${R}v3-m3-menh-thien-phu-editorial/candidates.authored.json`,'4ea9aaefdd0c0bab360752933ba54e92dc60a3a03e6096033abe2c74996bd47d',
  `${R}v3-m3-menh-wave2f-tu-vi-thien-phu-units/wave2f-units.json`,'f8b504ff38d08c7946a1697113b2cb2b6510d048c032abcbfc55f0f74257b40d',WAVE_UNIT_IDS.slice(18,21)),
 cohortOf('docs/knowledge/releases/v3-interpretation-units/cohorts/menh-thien-dong-04a.json','05ca2f5c242c6d9caf6e27e8435f41abe98d87a89ca2685c2cfbf1e7354ed906','backend/src/knowledge/semantics/interpretationV3/wave2-unit-successors.v1.json','81a75069c4248b7a87040f557e5f64f67cef3d86529356ef50f809a014da6177',WAVE_UNIT_IDS.slice(21,22)),
 cohortOf(`${R}v3-m3-menh-tham-lang-d8a-editorial/candidates.authored.json`,'57f59a64d5730ac807deed8b1b43208258c05413b7543919210a986efcde5cd9',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(22,23)),
 cohortOf(`${R}v3-m3-menh-thien-luong-d8a-editorial/candidates.authored.json`,'3a47a1b1bd147bbae7a161ea298b5658efe15e8808d0a8aa86d79e8e05dc0712',
  `${R}v3-m3-menh-wave2a-units/wave2a-units.json`,'ef645dc1a73e4492fe2a630589c66220ea118a3449a8a84c6612e28f59f91dee',WAVE_UNIT_IDS.slice(23,25)),
 cohortOf('docs/engineering/release-preparation/menh-that-sat-19-isolated-cohort/candidates.authored.json','ec9be32874a55ca9eceb802940f6af04f9649df67bf90e66fa13b0b54780aad4',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(25,26)),
 cohortOf(`${R}v3-m3-menh-pha-quan-d8a-editorial/candidates.authored.json`,'80f61d8d6f52267d514874a2fd01f243787bd08074bbd407df6fc7c479ea7b9e',
  `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(26,29)),
 cohortOf(`${R}v3-m3-menh-vu-khuc-d8a-editorial/candidates.authored.json`,'5bebf7b67b69537e315b7967853889db8029dce9ef776b0abce80f64b7d783d6',
  `${R}v3-m3-menh-wave1a-units/menh-wave1a-units.json`,'1bf3d59d03c23a484e3dcb278ab66e7b59c01519842ed7d1ecdb363bbdf6ebda',WAVE_UNIT_IDS.slice(29,30)),
 cohortOf(`${R}v3-m3-menh-cu-mon-d8a-editorial/candidates.authored.json`,'1be4ec14a11a981f8c2caad6dd587ef97807123269792a8ae3b2d89791dbc210',
  `${R}v3-m3-menh-wave1b-units/wave1b-units.json`,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(30,31)),
 cohortOf(`${R}v3-m3-menh-thien-tuong-d8a-editorial/candidates.authored.json`,'89e8986a5bb607b8141759a5ec173638aa638ffc627df54af6f3f4dedb9bbfcf',
  `${R}v3-m3-menh-wave1b-units/wave1b-units.json`,'63b9770b9341bee8bef129895fbcacbef7f4a93b2ac5acce47403bc4a27caa1b',WAVE_UNIT_IDS.slice(31,32)),
 cohortOf(`${R}v3-m3-menh-thai-am-d8a-editorial/candidates.authored.json`,'c942ddca59f6f8d77f7494c0d16d51975b32465d8762ead3349915ffd4030167',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(32,33)),
 cohortOf(`${R}v3-m3-menh-thien-co-d8-editorial/candidates.authored.json`,'d9ba63d72fdf3e193d8a9b9b854ad7ba6070b30020bac1536c1eae8db2a1bbb8',
  `${R}v3-m3-menh-wave2a-units/wave2a-units.json`,'ef645dc1a73e4492fe2a630589c66220ea118a3449a8a84c6612e28f59f91dee',WAVE_UNIT_IDS.slice(33,34)),
 cohortOf('docs/engineering/release-preparation/menh-that-sat-02-d8a-cohort/candidates.authored.json','94a0a3392e5fd624ada87c925e1236d5750231c840314d2eda7e4394f6cf60ca',
  `${R}v3-m3-menh-wave2b-units/wave2b-units.json`,'93a2103caee3f203f0ff8958e99ca42a700bada9e3cab169b101c6efb376c230',WAVE_UNIT_IDS.slice(34,35)),
 cohortOf('docs/engineering/release-preparation/menh-thai-duong-02a-cohort/candidates.authored.json','97ebf4704a09e883f21d443c9467fe8d65c209f23d5ab2e41255d23083762f75',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(35,36)),
 cohortOf('docs/engineering/release-preparation/menh-thai-duong-06a-cohort/candidates.authored.json','cc33276c5849a0d85c5053ac79ad8524759141f3d187fe89ec54f66226feee36',
  `${R}v3-m3-menh-wave2c-units/wave2c-units.json`,'477e823108d79b5e9b829aaac1e066f55c9afda9bda99ddaedbddd89a7de8194',WAVE_UNIT_IDS.slice(36,37))]);
// Reviewed relation successors (wave2-relation-successors.v1.json) that touch a unit are part of its digest-bound lineage.
// OD-THAT-SAT-19-ISOLATED-01: W2B-TS19-TS09A is bound exclusively to M3:menh:that_sat:19 so M3:menh:liem_trinh:09 retains 0 digest drift.
const SUCCESSOR_FILE='backend/src/knowledge/semantics/interpretationV3/wave2-relation-successors.v1.json';
const THAT_SAT_19_ISOLATED_REL_FILE='docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-09a-relation.v1.json';
const THAT_SAT_19_ISOLATED_REL_SHA256='d0453daa11ae2ff742888f4013a05c25d53b1c1546ea78329a3376a2ba2db4cd';
const successorLineage=(read,id)=>{
 const t=lfRead(read,SUCCESSOR_FILE);if(t===null)throw Error();
 const s=parseStrictJson(t).successors.filter(r=>r.left===id||r.right===id);
 if(id!=='M3:menh:that_sat:19')return s.length?{relationSuccessors:s,relationSuccessorsFileSha256:sha256Hex(t)}:{};
 const iso=lfRead(read,THAT_SAT_19_ISOLATED_REL_FILE);
 if(iso===null||sha256Hex(iso)!==THAT_SAT_19_ISOLATED_REL_SHA256)throw Error();
 const rel=parseStrictJson(iso).relation;
 if(!rel||rel.id!=='W2B-TS19-TS09A'||rel.left!=='M3:menh:that_sat:19'||rel.right!=='M3:menh:that_sat:09a'||rel.peerEffect!=='LIVE_PEER')throw Error();
 return {relationSuccessors:[...s,rel],relationSuccessorsFileSha256:sha256Hex(t),isolatedRelationSuccessorFileSha256:THAT_SAT_19_ISOLATED_REL_SHA256};
};
// Ref001 co-host cohort: the same wave-style cohort file, read against the frozen Ref001 star-specs units (not a wave packet).
export const V3_REF001_COHORTS=Object.freeze([
 cohortOf(`${R}v3-ref001-cohost-editorial-1/candidates.authored.json`,'d214ba9b15c30c0c4b566925fdeea46b629b29c253d804d64b2c326223aebd7e',
  `${R}v3-p2-ref001-star-specs/star-specs.json`,'8fdd5ee15684c4bf6843f7f2f203a994aa5fd34a6aa5e8519604bc2fdebf99bb',REF001_COHORT_UNIT_IDS)]);
const semanticUnit=u=>Object.fromEntries(Object.entries(u).filter(([k])=>!['expected','witnesses','coverage'].includes(k)));
const lfRead=(read,p)=>{const t=read(p);return typeof t==='string'?t.replaceAll('\r\n','\n'):null;};
// Hash-only external citation (OD-SRC-TB-01): a source span identified by its working-PDF locator and the sha256 of its exact LF text,
// whose text is NOT committed (reviewers rebuild it into the Git-ignored .b3/ai-review/source-context/). It is accepted only for a
// registration that declares externalSources, never reads a file, and grants nothing: source authentication and rights stay UNRESOLVED.
const EXTERNAL_KEYS=Object.freeze(['id','hashMethod','role','sourceUrl','pdfSha256','pdfPage1Based','section','physicalLines','transform','sha256','sourceAuthentication','rights','sourceId','editionId','sourceFamily']);
const HEX64=/^[0-9a-f]{64}$/;
function verifyExternal(ref){
 const l=ref.physicalLines;
 if(!exact(ref,EXTERNAL_KEYS)||ref.role!=='external_source_span'||typeof ref.sourceUrl!=='string'||!/^https:\/\/[^\s]+\.pdf$/u.test(ref.sourceUrl)||!HEX64.test(ref.pdfSha256??'')||!HEX64.test(ref.sha256??'')
  ||!Number.isInteger(ref.pdfPage1Based)||ref.pdfPage1Based<1||typeof ref.section!=='string'||!/^[0-9]+(\.[0-9]+)+$/u.test(ref.section)
  ||!Array.isArray(l)||l.length!==2||!l.every(Number.isInteger)||l[0]<1||l[1]<l[0]||l[1]-l[0]>=16||typeof ref.transform!=='string'||!ref.transform.trim()
  ||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED'||typeof ref.sourceId!=='string'||typeof ref.editionId!=='string'||typeof ref.sourceFamily!=='string')throw Error('V3_EXTERNAL_SOURCE_INVALID');
 return ref;
}
/** Test/tool seam: the same citation check cohortRecords applies (external hash-only citations only with {external:true}). */
export const verifyV3CohortSource=(read,ref,options)=>verifySpan(read,ref,options);
function verifySpan(read,ref,{external=false}={}){
 if(ref?.hashMethod==='EXTERNAL_PDF_TEXT_SHA256'){if(!external)throw Error('V3_EXTERNAL_SOURCE_NOT_ALLOWED');return verifyExternal(ref);}
 const raw=read(ref.path);if(typeof raw!=='string')throw Error();
 if(ref.hashMethod==='FULL_FILE_BYTES'){if(!exact(ref,['id','path','sha256','hashMethod','role'])||sha256Hex(raw)!==ref.sha256)throw Error();}
 else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){const t=raw.replaceAll('\r\n','\n'),lines=t.split('\n');if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length||sha256Hex(t)!==ref.fullFileSha256||lines.slice(ref.startLine-1,ref.endLine).join('\n')!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')throw Error();}
 else throw Error();return ref;
}
export const namedStars=(n,out=new Set())=>{if(Array.isArray(n))n.forEach(x=>namedStars(x,out));else if(n&&typeof n==='object'){if(typeof n.starId==='string')out.add(n.starId);if(Array.isArray(n.starIds))n.starIds.forEach(s=>{if(typeof s==='string')out.add(s);});if(n.op==='supgrp_cohost'&&Array.isArray(n.stars))n.stars.forEach(s=>{if(typeof s==='string')out.add(s);});Object.values(n).forEach(v=>{if(v&&typeof v==='object')namedStars(v,out);});}return out;};
/** Records for released-candidate M3 Mệnh wave units: frozen encoding + separately pinned authored editorial. Any mismatch throws. */
export function deriveWaveRecords(read){
 if(V3_WAVE_COHORTS.flatMap(c=>c.unitIds).join('\n')!==WAVE_UNIT_IDS.join('\n'))throw Error();
 return V3_WAVE_COHORTS.flatMap(pin=>cohortRecords(read,pin));
}
// Frozen Ref001 star-specs units carry no status block or relation list: authentication and rights are UNRESOLVED, relations come from the P1 rulings.
const REF001_STATUS=Object.freeze({sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'});
const ref001Relations=read=>{const t=lfRead(read,V3_SOURCE_PATHS.relations);if(t===null)throw Error();return parseStrictJson(t).relations;};
export function deriveRef001CohortRecords(read){
 if(V3_REF001_COHORTS.flatMap(c=>c.unitIds).join('|')!==REF001_COHORT_UNIT_IDS.join('|'))throw Error();
 return V3_REF001_COHORTS.flatMap(pin=>cohortRecords(read,pin));
}
// Cohort schema /2 (INTERPRETATION_F_PUBLIC_GATEWAY.md, "Served under an owner-adopted decision"): a candidate whose source unit is
// READY_PENDING_DECISION carries `servedUnder`, the reviewed, digest-bound declaration of the exact owner decision(s) it may be served
// under. Each source blocker maps to exactly one decision key; the declaration must name exactly those decisions and cite the pinned
// owner adoption record. A declaration grants nothing by itself: the runtime still needs the decision to be
// active from the accepted base, the evaluated result lifted by exactly those decisions and no decisive convention left.
const COHORT_SCHEMAS=Object.freeze(['b3.v3-wave-editorial-candidates/1','b3.v3-wave-editorial-candidates/2']);
const ADOPTION_PINS='backend/src/knowledge/semantics/domainContracts/adoptionPins.json';
const ADOPTION_PINS_V2='backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json';
// Wave 1a writes the same SCOPE-1 blocker without its parenthetical ('D-8a'); both spellings name exactly D-8a.
const D8A_SOLO=Object.freeze({decision:'MDC-D8A/1#D8A-SOLO',adoptionRecord:'docs/planning/adoption/M3-D8A.adoption.json',pinsPath:ADOPTION_PINS});
// D-8 (M3-DFR-D8/1, statements S1, S2) adopts D8-REG for its named p1 registry entries (contracts.js D8_REG_IDS); a unit blocker that is
// exactly one of those ids is classified D8_REG (blockerGroups.js). Only the ids a declared unit carries are listed here.
const D8_REG=Object.freeze({decision:'MDC-D8/1#D8-REG',adoptionRecord:'docs/planning/adoption/M3-D8.adoption.json',pinsPath:ADOPTION_PINS});
// D-1 (SCH.BRIGHTNESS) is active on the AUTHORITY_V2 lane via M3-D1-D6.ai-delegated.v2.json (pinned in adoptionPins.v2.json).
const D1_BRIGHTNESS=Object.freeze({decision:'MDC-D1-D6/1#D1',adoptionRecord:'docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const D1_DN_COMBINED=Object.freeze({decision:'MDC-D1-D6/1#DN-COMBINED',adoptionRecord:'docs/planning/adoption/v2/M3-D1-D6.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const BR_MV_PAIR=Object.freeze({decision:'MDC-BR-COMPLETE/1#BR-MV-PAIR',adoptionRecord:'docs/planning/adoption/v2/BR-COMPLETE.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPCTX_EX1=Object.freeze({decision:'MDC-SUPCTX/1#SUP-EX1',adoptionRecord:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPCTX_ZONE=Object.freeze({decision:'MDC-SUPCTX/1#SUP-ZONE',adoptionRecord:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPCTX_SOLO=Object.freeze({decision:'MDC-SUPCTX/1#SUP-SOLO',adoptionRecord:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPCTX_S4_XIANGSHENG=Object.freeze({decision:'MDC-SUPCTX-S4/1#SUP-XIANGSHENG',adoptionRecord:'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPCTX_S4_PRE553=Object.freeze({decision:'MDC-SUPCTX-S4/1#PRE553-MENH',adoptionRecord:'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPBR_BR=Object.freeze({decision:'MDC-SUPBR/1#SUP-BR',adoptionRecord:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPSET_JI=Object.freeze({decision:'MDC-SUPSET/1#SUP-JI',adoptionRecord:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPSET_SISHA=Object.freeze({decision:'MDC-SUPSET/1#SUP-SISHA',adoptionRecord:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPSET_SHA=Object.freeze({decision:'MDC-SUPSET/1#SUP-SHA',adoptionRecord:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPGRP_GRP=Object.freeze({decision:'MDC-SUPGRP/1#SUP-GRP',adoptionRecord:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2_HAO_OD=Object.freeze({decision:'MDC-P2-HAO/1#OD-P2-HAO-01',adoptionRecord:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2_HAO_ID05=Object.freeze({decision:'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',adoptionRecord:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_PAIRING=Object.freeze({decision:'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_P3=Object.freeze({decision:'MDC-COSTAR/1#OD-P3-COSTARS',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_Q1=Object.freeze({decision:'MDC-COSTAR/1#OD-Q1-COSTAR-01',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_VERB_HAO=Object.freeze({decision:'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_GEO_DK=Object.freeze({decision:'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const COSTAR_THAN=Object.freeze({decision:'MDC-COSTAR/1#OD-SUP-THAN-01',adoptionRecord:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUPBR_EXT_OD=Object.freeze({decision:'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',adoptionRecord:'docs/planning/adoption/v2/SUPBR-EXT.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SPEC_AUX_VAR_OD=Object.freeze({decision:'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',adoptionRecord:'docs/planning/adoption/v2/SPEC-AUX-VAR.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const SUP_LEVELC_DERIVED=Object.freeze({decision:'MDC-LEVELC/1#OD-SUP-DERIVED-01',adoptionRecord:'docs/planning/adoption/v2/SUP-LEVELC.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const D3_L10=Object.freeze({decision:'MDC-D3/1#L-10',adoptionRecord:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_HAO=Object.freeze({decision:'MDC-P2SETS/1#P2-HAO',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_KONG=Object.freeze({decision:'MDC-P2SETS/1#P2-KONG',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_SISHA=Object.freeze({decision:'MDC-P2SETS/1#P2-SISHA',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_J2_604=Object.freeze({decision:'MDC-P2SETS/1#P2-J2-604',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_JI=Object.freeze({decision:'MDC-P2SETS/1#P2-JI',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_KIAN=Object.freeze({decision:'MDC-P2SETS/1#P2-KIAN',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2SETS_SHA=Object.freeze({decision:'MDC-P2SETS/1#P2-SHA',adoptionRecord:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2BR_BR=Object.freeze({decision:'MDC-P2BR/1#P2-BR',adoptionRecord:'docs/planning/adoption/v2/P2-BR.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const P2BR_DN=Object.freeze({decision:'MDC-P2BR/1#P2-BR-DN',adoptionRecord:'docs/planning/adoption/v2/P2-BR.adoption.v2.json',pinsPath:ADOPTION_PINS_V2});
const CT13_01=Object.freeze({decision:'MDC-CT13/1#OD-CT13-01',adoptionRecord:'docs/planning/adoption/v2/CT13.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const CT13_02=Object.freeze({decision:'MDC-CT13/1#OD-CT13-02',adoptionRecord:'docs/planning/adoption/v2/CT13.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const CT13_04=Object.freeze({decision:'MDC-CT13/1#OD-CT13-04',adoptionRecord:'docs/planning/adoption/v2/CT13.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const CT13_CO1_REPORT_BOTH=Object.freeze({decision:'MDC-CT13/1#CO1-REPORT-BOTH',adoptionRecord:'docs/planning/adoption/v2/CT13.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const CO1_NONNET_OPPOSING=Object.freeze({decision:'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',adoptionRecord:'docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
// Scope-009 authorized this exact three-palace Thái Dương lane; it is not
// a general CT13 or supporting-star authority extension. Bind only the four
// checkpoint units whose complete raw reviewed ASTs were separately pinned.
const P13F_DN_KEY='MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01';
const P13F_DN_REF='DECISION-RECORD:P2BR-DN-EXT';
const P13F_DN_RECORD=Object.freeze({decision:P13F_DN_KEY,adoptionRecord:'docs/planning/adoption/v2/P2BR-DN-EXT.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P13F_DN_RECORD_SHA='93c8eb6ec0cbd95df4de66aa5b24c23dc489af366eb1d2bb4043816df8286ccd';
const P13F_DN_RAW_UNIT_DIGESTS=Object.freeze({
 'P2:thai_duong:phu_the:4':'09b810b10ceb79277a46651599fd5ee1a2661d72029722743acb83266fcc412e',
 'P2:thai_duong:dien_trach:4':'23be13185a1304352f3d6b0d569d4d7b268a8dffe80079f0c9e46066776a3be4',
 'P2:thai_duong:phu_mau:3':'53e1c404897a85a212c7cddc2fcec6af42560e83b2186342eaf3c66ed19536f5',
 'P2:thai_duong:phu_mau:4':'c55b6fa1a09668bda9ee2c10bdd8e4388166317ec934c3472760e338fe2161ea'
});
const p13fDnUnit=u=>Object.hasOwn(P13F_DN_RAW_UNIT_DIGESTS,u?.unitId)&&reviewedDigest(u)===P13F_DN_RAW_UNIT_DIGESTS[u.unitId];
const p13fDnPin=p=>p?.cohortId==='major-p13f-p2br-dn-ext-4'&&p.sourceFamily==='MAJOR_CT13_EXPLICIT'
 &&p.cohort==='docs/engineering/release-preparation/major-p13f-p2br-dn-ext/candidates.authored.json'
 &&p.cohortSha256==='dbfdf08d2fe546ca3a4724b23e98c418b253eb6e00c6dd6551bc2cf268fd1619'
 &&p.units==='docs/knowledge/research/v3-p2-major-p13f-p2br-dn-ext/units.json'
 &&p.unitsSha256==='39da418ceeddef78be0deb7a1b0a6fe901aa71d13feb74d2817d7a363e54c12b'
 &&equal(p.unitIds,Object.keys(P13F_DN_RAW_UNIT_DIGESTS));
// Scope-009 supporting J1 source preparation only. These seven encoding drafts
// use domain-authorized clause groups, NOT per-unit editorial approvals. The two new
// Phúc Đức rows still require independent same-PR approved complements.
const P13F_J1_KEY='MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01';
const P13F_J1_RECORD=Object.freeze({decision:P13F_J1_KEY,adoptionRecord:'docs/planning/adoption/v2/CT13-06-J1-SUP.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
const P13F_J1_RECORD_SHA='5fa8492efaefcf1413cd8f1987f95118a0628484c3b50708d861fc6f334267ff';
const P13F_J1_CELLS=Object.freeze({
 "P2:ta_phu:menh:5":Object.freeze({"rawDigest":"48bc853bc4a998191e69570adbdf69dc999d405b06071890b1e13412d7badc48","cohortId":"supporting-p13f-j1-sup-qa-assistants","anchors":{"hostStarId":"ta_phu","functionPalaceId":"menh","cohostStarIds":[],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","DECISION-RECORD:M3-D3","J1-QA-L3-CLAUSE","J1-SUP-QA-UNITS"]}),
 "P2:huu_bat:menh:4":Object.freeze({"rawDigest":"06cbdddd74bd4893aafd01da8673e0cf9b906a8ba6787e7c273a43655979237a","cohortId":"supporting-p13f-j1-sup-qa-assistants","anchors":{"hostStarId":"huu_bat","functionPalaceId":"menh","cohostStarIds":[],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","DECISION-RECORD:M3-D3","J1-QA-L6-CLAUSE","J1-SUP-QA-UNITS"]}),
 "P2:huu_bat:menh:5":Object.freeze({"rawDigest":"c3dee0ff0a759a04b2e8b0f2f050f81c8ed4141ddb5050624a7fa285f0bc36c7","cohortId":"supporting-p13f-j1-sup-qa-assistants","anchors":{"hostStarId":"huu_bat","functionPalaceId":"menh","cohostStarIds":[],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","DECISION-RECORD:M3-D3","J1-QA-L6-CLAUSE","J1-SUP-QA-UNITS"]}),
 "P2:hoa_tinh:thien_di:4":Object.freeze({"rawDigest":"34d4f5cb3aed77de4398483b6a9863035b5f45b25a670f000d9c579b2d84e191","cohortId":"supporting-p13f-j1-sup-juan1-fawei","anchors":{"hostStarId":"hoa_tinh","functionPalaceId":"thien_di","cohostStarIds":["linh_tinh"],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","J1-FAWEI-L17-CLAUSE","J1-SUP-FAWEI-UNITS"]}),
 "P2:linh_tinh:thien_di:3":Object.freeze({"rawDigest":"2600af7369dbdbdcd4e641eac4e3cfad73aef1941bae89773b6068a08c5c12e3","cohortId":"supporting-p13f-j1-sup-juan1-fawei","anchors":{"hostStarId":"linh_tinh","functionPalaceId":"thien_di","cohostStarIds":["hoa_tinh"],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","J1-FAWEI-L17-CLAUSE","J1-SUP-FAWEI-UNITS"]}),
 "P2:dia_khong:phuc_duc:2":Object.freeze({"rawDigest":"1f97b868219d2d84d8a89628e5fb6c6380a1364f05395b131d13c137e7c2a058","cohortId":"supporting-p13f-j1-sup-juan1-fawei","anchors":{"hostStarId":"dia_khong","functionPalaceId":"phuc_duc","cohostStarIds":["dia_kiep"],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","J1-FAWEI-L20-CLAUSE","J1-SUP-FAWEI-UNITS"]}),
 "P2:dia_kiep:phuc_duc:2":Object.freeze({"rawDigest":"44cb73c3934953ad64cc636de339f96780be1d43efbb1659073388ef6cdcce7e","cohortId":"supporting-p13f-j1-sup-juan1-fawei","anchors":{"hostStarId":"dia_kiep","functionPalaceId":"phuc_duc","cohostStarIds":["dia_khong"],"cohostMode":"NAMED_IN_CONDITION"},"sourceIds":["DECISION-RECORD:CT13-06-J1-SUP","J1-FAWEI-L20-CLAUSE","J1-SUP-FAWEI-UNITS"]})
});
const p13fJ1Unit=u=>Object.hasOwn(P13F_J1_CELLS,u?.unitId)&&reviewedDigest(u)===P13F_J1_CELLS[u.unitId].rawDigest;
export const P13F_J1_DRAFT_REGISTRATIONS=Object.freeze([
 {"cohortId":"supporting-p13f-j1-sup-qa-assistants","cohort":"docs/engineering/release-preparation/supporting-p13f-j1-sup/qa-assistants.authored.json","cohortSha256":"d0d6908f8ec5c743aba9368f150d6b10c42eedcb7680ce0f68d2e16cbdf1eaac","units":"docs/knowledge/research/v3-p2-supporting-p13f-j1-sup/qa-assistants-units.json","unitsSha256":"bbb81086eb0ba3cfc1694c8d2ebe85c1d74836b2ccd6884bf74adb0c5ced8333","sourceFamily":"TT_SUPPORTING_P13F_J1_DRAFT_ONLY","unitIds":["P2:ta_phu:menh:5","P2:huu_bat:menh:4","P2:huu_bat:menh:5"]},
 {"cohortId":"supporting-p13f-j1-sup-juan1-fawei","cohort":"docs/engineering/release-preparation/supporting-p13f-j1-sup/juan1-fawei.authored.json","cohortSha256":"b657a47e8a9c1f172cd79cceb8b9841db1d9ea85e4fd4c3a8a08b88a616040a9","units":"docs/knowledge/research/v3-p2-supporting-p13f-j1-sup/juan1-fawei-units.json","unitsSha256":"6761048b0699b6b99220abe8eb11a51f13510bbe68c9d0b63b9c854ea276e920","sourceFamily":"TT_SUPPORTING_P13F_J1_DRAFT_ONLY","unitIds":["P2:hoa_tinh:thien_di:4","P2:linh_tinh:thien_di:3","P2:dia_khong:phuc_duc:2","P2:dia_kiep:phuc_duc:2"]}
].map(p=>Object.freeze({...p,unitIds:Object.freeze(p.unitIds)})));
// Canonical candidate registration is WITHHELD until editorial approval. This seam derives
// exact records for independent editorial review while all existing holds remain.
export function deriveP13fJ1DraftRecords(read){
 return P13F_J1_DRAFT_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
}
export function verifyP13fJ1DraftCandidate(read,u,c,refs,cohortSources,pin){
 const f=()=>{throw Error('V3_P13F_J1_DRAFT_SCOPE');};
 const cell=P13F_J1_CELLS[u?.unitId];
 if(!p13fJ1Unit(u)||!P13F_J1_DRAFT_REGISTRATIONS.some(p=>equal(p,pin)&&p.cohortId===cell.cohortId)||u.supporting!==true||u.locator.source!=='J1'||!equal(c.anchors,cell.anchors)||!equal(refs.map(r=>r.id),cell.sourceIds))f();
 // Bind exact authored file, unit bytes and every source reference, not a
 // generic J1 prefix. The standard cohort validator also checks sentences.
 const authored=lfRead(read,pin.cohort),units=lfRead(read,pin.units);
 if(sha256Hex(authored)!==pin.cohortSha256||sha256Hex(units)!==pin.unitsSha256)f();
 const packet=parseStrictJson(authored);
 if(!equal(packet.sources,cohortSources)||!equal(packet.candidates.find(x=>x.unitId===u.unitId),c))f();
 for(const ref of refs){
  if(!equal(ref,packet.sources.find(x=>x.id===ref.id)))f();
  verifySpan(read,ref);
 }
 const j1=refs.find(r=>r.id==='DECISION-RECORD:CT13-06-J1-SUP');
 if(j1?.path!==P13F_J1_RECORD.adoptionRecord||j1.sha256!==P13F_J1_RECORD_SHA||j1.role!=='ai_delegated_decision_record'||j1.hashMethod!=='FULL_FILE_BYTES')f();
}
const MAJ_LEVELC_DERIVED=Object.freeze({decision:'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',adoptionRecord:'docs/planning/adoption/v2/MAJ-LEVELC.ai-delegated.v2.json',pinsPath:ADOPTION_PINS_V2});
export const V3_DECISION_FOR_BLOCKER=Object.freeze({'D-8a (SCOPE-1)':D8A_SOLO,'D-8a':D8A_SOLO,'DSP-11':D8_REG,'DSP-64':D8_REG,'D-1 (SCH.BRIGHTNESS)':D1_BRIGHTNESS,'MDC-D1-D6/1#DN-COMBINED':D1_DN_COMBINED,'MDC-BR-COMPLETE/1#BR-MV-PAIR':BR_MV_PAIR,'MDC-SUPCTX/1#SUP-EX1':SUPCTX_EX1,'MDC-SUPCTX/1#SUP-ZONE':SUPCTX_ZONE,'MDC-SUPCTX/1#SUP-SOLO':SUPCTX_SOLO,'MDC-SUPCTX-S4/1#SUP-XIANGSHENG':SUPCTX_S4_XIANGSHENG,'MDC-SUPCTX-S4/1#PRE553-MENH':SUPCTX_S4_PRE553,'MDC-SUPBR/1#SUP-BR':SUPBR_BR,'MDC-SUPSET/1#SUP-JI':SUPSET_JI,'MDC-SUPSET/1#SUP-SISHA':SUPSET_SISHA,'MDC-SUPSET/1#SUP-SHA':SUPSET_SHA,'MDC-SUPGRP/1#SUP-GRP':SUPGRP_GRP,'MDC-P2-HAO/1#OD-P2-HAO-01':P2_HAO_OD,'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05':P2_HAO_ID05,'MDC-COSTAR/1#OD-COSTAR-PAIRING-01':COSTAR_PAIRING,'MDC-COSTAR/1#OD-P3-COSTARS':COSTAR_P3,'MDC-COSTAR/1#OD-Q1-COSTAR-01':COSTAR_Q1,'MDC-COSTAR/1#OD-SUP-VERB-HAO-01':COSTAR_VERB_HAO,'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT':COSTAR_GEO_DK,'MDC-COSTAR/1#OD-SUP-THAN-01':COSTAR_THAN,'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01':SUPBR_EXT_OD,'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01':SPEC_AUX_VAR_OD,'MDC-LEVELC/1#OD-SUP-DERIVED-01':SUP_LEVELC_DERIVED,'MDC-D3/1#L-10':D3_L10,'MDC-P2SETS/1#P2-HAO':P2SETS_HAO,'MDC-P2SETS/1#P2-KONG':P2SETS_KONG,'MDC-P2SETS/1#P2-SISHA':P2SETS_SISHA,'MDC-P2SETS/1#P2-J2-604':P2SETS_J2_604,'MDC-P2SETS/1#P2-JI':P2SETS_JI,'MDC-P2SETS/1#P2-KIAN':P2SETS_KIAN,'MDC-P2SETS/1#P2-SHA':P2SETS_SHA,'MDC-P2BR/1#P2-BR':P2BR_BR,'MDC-P2BR/1#P2-BR-DN':P2BR_DN,'MDC-CT13/1#OD-CT13-01':CT13_01,'MDC-CT13/1#OD-CT13-02':CT13_02,'MDC-CT13/1#OD-CT13-04':CT13_04,'MDC-CT13/1#CO1-REPORT-BOTH':CT13_CO1_REPORT_BOTH,'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET':CO1_NONNET_OPPOSING,'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01':MAJ_LEVELC_DERIVED});
const hasExactMvBrightnessLeaf=n=>Array.isArray(n)?n.some(hasExactMvBrightnessLeaf):!!(n&&typeof n==='object'&&((n.op==='brightness'&&Array.isArray(n.grades)&&n.grades.length===2&&n.grades[0]==='M'&&n.grades[1]==='V')||Object.values(n).some(v=>v&&typeof v==='object'&&hasExactMvBrightnessLeaf(v))));
export function servedUnderOf(read,c,u,sources){
 const d=c.servedUnder,map=u.blockers.map(b=>b===P13F_DN_KEY?(p13fDnUnit(u)?P13F_DN_RECORD:null):b===P13F_J1_KEY?(p13fJ1Unit(u)?P13F_J1_RECORD:null):V3_DECISION_FOR_BLOCKER[b]);
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||map.some(m=>!m))throw Error();
 if(u.blockers.includes('D-1 (SCH.BRIGHTNESS)')&&hasExactMvBrightnessLeaf([u.condition,u.exclusion])){
  map.push(BR_MV_PAIR);
  if(u.starId==='thai_duong'&&u.palace==='menh')map.push(D1_DN_COMBINED);
 }
 const keys=[...new Set(map.map(m=>m.decision))].sort();
 if(!d||!Array.isArray(d.decisions)||d.decisions.length!==keys.length||d.decisions.some((x,i)=>x!==keys[i]))throw Error();
 const records=[...new Map(map.map(m=>[m.adoptionRecord,m])).values()].sort((a,b)=>a.adoptionRecord.localeCompare(b.adoptionRecord));
 const verifyPinned=(rec,sha)=>{
  if((rec===P13F_DN_RECORD&&sha!==P13F_DN_RECORD_SHA)||(rec===P13F_J1_RECORD&&sha!==P13F_J1_RECORD_SHA))throw Error();
  const pins=lfRead(read,rec.pinsPath);if(pins===null||!parseStrictJson(pins).includes(sha))throw Error();
  if(![...sources.values()].some(r=>r.path===rec.adoptionRecord&&r.hashMethod==='FULL_FILE_BYTES'&&r.sha256===sha))throw Error();
 };
 if(records.length===1){
  if(!exact(d,['decisions','adoptionRecordSha256']))throw Error();
  verifyPinned(records[0],d.adoptionRecordSha256);
  return Object.freeze({decisions:Object.freeze([...d.decisions]),adoptionRecordSha256:d.adoptionRecordSha256});
 }
 if(!exact(d,['decisions','adoptionRecordSha256s'])||!Array.isArray(d.adoptionRecordSha256s)||d.adoptionRecordSha256s.length!==records.length)throw Error();
 records.forEach((rec,i)=>verifyPinned(rec,d.adoptionRecordSha256s[i]));
 return Object.freeze({decisions:Object.freeze([...d.decisions]),adoptionRecordSha256s:Object.freeze([...d.adoptionRecordSha256s])});
}
function cohortRecordsUncached(read,pin){
 const cohortText=lfRead(read,pin.cohort),unitsText=lfRead(read,pin.units);
 if(sha256Hex(cohortText)!==pin.cohortSha256||sha256Hex(unitsText)!==pin.unitsSha256)throw Error();
 const cohort=parseStrictJson(cohortText),units=parseStrictJson(unitsText),v2=cohort.schema===COHORT_SCHEMAS[1];
 if(!exact(cohort,['schema','cohortId','about','author','unitsRef','sources','candidates'])||!COHORT_SCHEMAS.includes(cohort.schema)
  ||cohort.unitsRef?.path!==pin.units||cohort.unitsRef?.sha256!==pin.unitsSha256||!Array.isArray(cohort.candidates)||cohort.candidates.length!==pin.unitIds.length
  ||!Array.isArray(cohort.sources)||new Set(cohort.sources.map(s=>s?.id)).size!==cohort.sources.length)throw Error();
 const sources=new Map(cohort.sources.map(s=>[s.id,verifySpan(read,s,{external:pin.externalSources===true})]));
 return pin.unitIds.map((id,i)=>{
  const c=cohort.candidates[i],found=units.units.filter(u=>u.unitId===id);if(found.length!==1)throw Error();const u=found[0];
  if(!exact(c,v2?['unitId','scope','anchors','editorialVersion','editorial','sentenceMap','servedUnder']:['unitId','scope','anchors','editorialVersion','editorial','sentenceMap'])||c.unitId!==id||c.scope!=='STAR_PLACEMENT'
   ||(!v2&&(u.encodeStatus!=='READY'||u.blockers.length))||(u.status??REF001_STATUS).sourceAuthentication!=='UNRESOLVED'||(u.status??REF001_STATUS).rights!=='UNRESOLVED'
   ||!exact(c.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace
   ||!Array.isArray(c.anchors.cohostStarIds)||new Set(c.anchors.cohostStarIds).size!==c.anchors.cohostStarIds.length
   ||c.anchors.cohostStarIds.some(s=>s===u.starId||!namedStars([u.condition,u.exclusion]).has(s))
   ||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length
   ||!c.sentenceMap.every(m=>exact(m,['field','sha256','sourceIds'])&&EDITORIAL_FIELDS.includes(m.field)&&m.sha256===digestOf(c.editorial?.[m.field])&&Array.isArray(m.sourceIds)&&m.sourceIds.length&&m.sourceIds.every(s=>sources.has(s))))throw Error();
  const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(s=>sources.get(s));
  // Cite the exact source line (or the explicitly registered T1 span) and the frozen units file.
  const luuPha=pin.sourceFamily==='T1_SUPPORTING_LUU_PHA',khongDao=pin.sourceFamily==='T1_SUPPORTING_KHONG_DAO',tueTuong=pin.sourceFamily==='T1_SUPPORTING_TUE_CAI_TUONG',kiepSat=pin.sourceFamily==='T1_SUPPORTING_KIEP_SAT',toanThu3=pin.sourceFamily==='TT_SUPPORTING_WAVE3'||pin.sourceFamily==='TT_SUPPORTING_WAVE3_B'||pin.sourceFamily==='TT_SUPPORTING_WAVE3_C',supCtxW7=pin.sourceFamily==='TT_SUPPORTING_SUPCTX_W7',tier1W26=pin.sourceFamily==='TT_SUPPORTING_TIER1_W26',explicitS004=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_S004',explicitExp1=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_EXP1',explicitExp23=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_EXP23',explicitExp4=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_EXP4',explicitP9d=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_P9D',explicitP10e=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_P10E',explicitP11c=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_P11C',explicitP12c=pin.sourceFamily==='TT_SUPPORTING_EXPLICIT_P12C',p13fJ1=pin.sourceFamily==='TT_SUPPORTING_P13F_J1_DRAFT_ONLY',levelC=pin.sourceFamily==='SUPPORTING_LEVEL_C_DERIVED',majorCt13=pin.sourceFamily==='MAJOR_CT13_EXPLICIT',majorLevelC=pin.sourceFamily==='MAJOR_LEVEL_C_DERIVED',supporting=luuPha||khongDao||tueTuong||kiepSat||toanThu3||supCtxW7||tier1W26||explicitS004||explicitExp1||explicitExp23||explicitExp4||explicitP9d||explicitP10e||explicitP11c||explicitP12c||p13fJ1||levelC||pin.sourceFamily==='T1_SUPPORTING_GIAI_THAN';
  if(toanThu3)verifyToanThu3Candidate(read,u,c,refs,cohort.sources,pin);
  else if(supCtxW7)verifyToanThuSupCtxW7Candidate(read,u,c,refs,cohort.sources,pin);
  else if(tier1W26)verifyToanThuTier1W26Candidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitS004)verifyToanThuExplicitS004Candidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitExp1)verifyToanThuExplicitExp1Candidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitExp23)verifyToanThuExplicitExp23Candidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitExp4)verifyToanThuExplicitExp4Candidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitP9d)verifyToanThuExplicitP9dCandidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitP10e)verifyToanThuExplicitP10eCandidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitP11c)verifyToanThuExplicitP11cCandidate(read,u,c,refs,cohort.sources,pin);
  else if(explicitP12c)verifyToanThuExplicitP12cCandidate(read,u,c,refs,cohort.sources,pin);
  else if(p13fJ1)verifyP13fJ1DraftCandidate(read,u,c,refs,cohort.sources,pin);
  else if(levelC)verifySupportingLevelCCandidate(read,u,c,refs,cohort.sources,pin);
  else if(majorCt13)verifyMajorCt13ExplicitCandidate(read,u,c,refs,cohort.sources,pin);
  else if(majorLevelC)verifyMajorLevelCCandidate(read,u,c,refs,cohort.sources,pin);
  else if(supporting&&(u.supporting!==true||u.locator.source!=='T1'||(luuPha?(!SUPPORTING_LUU_PHA_UNIT_IDS.includes(u.unitId)||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,u.starId==='pha_toai'?(pin.successorOf?['luu_ha','pha_quan']:['luu_ha']):[])||!equal(u.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'})):(kiepSat?(!SUPPORTING_KIEP_SAT_UNIT_IDS.includes(u.unitId)||u.starId!=='kiep_sat'||!['menh','tat_ach'].includes(u.palace)||!equal(c.anchors.cohostStarIds,[])):(tueTuong?(!SUPPORTING_TUE_CAI_TUONG_UNIT_IDS.includes(u.unitId)||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,u.starId==='thai_tue'?['hoa_cai']:[])):(khongDao?(u.starId!=='thien_khong'||u.palace!=='menh'||!equal(c.anchors.cohostStarIds,['dao_hoa'])):(u.starId!=='giai_than'||!['dien_trach','tai_bach'].includes(u.palace))))))))throw Error();
  if(khongDao&&!['T1-KHONG-CLAUSE','T1-KHONG-CONTEXT','T1-DAO-HONG-CONTEXT','T1-KHONG-MAPPING','T1-KHONG-SOURCE-DESCRIPTOR','T1-KHONG-UNITS'].every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');
  if(kiepSat&&!['T1-KIEP-CLAUSE','T1-KIEP-CONTEXT','T1-KIEP-MAPPING','T1-KIEP-SOURCE-DESCRIPTOR','T1-KIEP-UNITS'].every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');
  if(tueTuong){const required=u.starId==='thai_tue'?['T1-TUE-CAI-CLAUSE','T1-THAI-TUE-CONTEXT','T1-HOA-CAI-CONTEXT','T1-TUE-CAI-MAPPING','T1-TUE-CAI-SOURCE-DESCRIPTOR','T1-TUE-CAI-UNITS']:['T1-TUONG-CLAUSE','T1-TUONG-QUAN-CONTEXT','T1-TUONG-MAPPING','T1-TUONG-SOURCE-DESCRIPTOR','T1-TUONG-UNITS'];if(!required.every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');}
  if(luuPha){const code=u.starId==='luu_ha'?'LUU-HA':'PHA-TOAI';if(![`T1-${code}-CLAUSE`,'T1-LUU-HA-CONTEXT','T1-PHA-TOAI-CONTEXT','T1-LUU-PHA-MAPPING','T1-LUU-PHA-SOURCE-DESCRIPTOR',`T1-${code}-UNITS`,'OD-CALC-LH-01'].every(id=>refs.some(r=>r.id===id)))throw Error('V3_SUPPORTING_SOURCE_SCOPE');}
  // A successor encoding cites the §8.44 gloss, its own descriptor and the exact superseded base packet, and binds the base unit it supersedes.
  if(luuPha&&pin.successorOf){const so=pin.successorOf;
   if(u.starId!=='pha_toai'||!['T1-LUONG-PHA-QUAN-LOC','T1-PHA-TOAI-R2-SOURCE-DESCRIPTOR','T1-PHA-TOAI-BASE-UNITS'].every(id=>refs.some(r=>r.id===id))
    ||!refs.some(r=>r.id==='T1-PHA-TOAI-BASE-UNITS'&&r.path===so.units&&r.sha256===so.unitsSha256)
    ||!equal(u.supersedes,{packetRef:so.units,packetFileSha256:so.unitsSha256,unitId:id,unitDigest:so.unitDigest}))throw Error('V3_SUPPORTING_SUCCESSOR_SCOPE');
   // The hash-only §8.44 citation must equal the hash-verified committed descriptor and the unit's own reading evidence.
   const ext=refs.find(r=>r.id==='T1-LUONG-PHA-QUAN-LOC'),desc=refs.find(r=>r.id==='T1-PHA-TOAI-R2-SOURCE-DESCRIPTOR');
   const d=desc&&parseStrictJson(lfRead(read,desc.path)),ds=d?.sources?.['T1-LUONG-PHA-QUAN-LOC'],ev=u.sourceScopeEvidence?.readingEvidence?.find(e=>e.source==='T1-LUONG-PHA-QUAN-LOC');
   if(ext?.hashMethod!=='EXTERNAL_PDF_TEXT_SHA256'||!ds||!ev||ev.textCommitted!==false||d.workingPdf.url!==ext.sourceUrl||d.workingPdf.sha256!==ext.pdfSha256||ev.sourceUrl!==ext.sourceUrl||ev.pdfSha256!==ext.pdfSha256
    ||ds.textLfSha256!==ext.sha256||ev.textLfSha256!==ext.sha256||ds.originalPdfPage1Based!==ext.pdfPage1Based||ev.pdfPage1Based!==ext.pdfPage1Based||ds.section!==ext.section
    ||!equal(ds.originalPhysicalLines,ext.physicalLines)||!equal(ev.physicalLines,ext.physicalLines)||ds.transform!==ext.transform||ev.transform!==ext.transform)throw Error('V3_SUPPORTING_SUCCESSOR_SCOPE');}
  const spanLocator=supporting||majorLevelC;
  const endLine=spanLocator?u.locator.endLine:u.locator.line,spanHash=spanLocator?u.locator.lfSpanSha256:u.locator.lfLineSha256;
  if(spanLocator&&(!Number.isInteger(endLine)||endLine<u.locator.line||endLine-u.locator.line>=16))throw Error();
  if(!refs.some(r=>r.path===u.locator.path&&r.startLine===u.locator.line&&r.endLine===endLine&&r.sha256===spanHash&&(spanLocator?r.original===u.clause:r.original.includes(u.clause)))
   ||!refs.some(r=>r.path===pin.units&&r.sha256===pin.unitsSha256))throw Error();
  const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:u.clause,clauseSha256:sha256Hex(u.clause),anchors:c.anchors,
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,...(luuPha||(levelC&&u.requiredCalculationIdentity)?{requiredCalculationIdentity:u.requiredCalculationIdentity}:{}),
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,nature:u.nature??null},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
   lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:(units.relations??ref001Relations(read)).filter(r=>r.left===id||r.right===id),...successorLineage(read,id)}};
  const servedUnder=v2?servedUnderOf(read,c,u,sources):null;
  return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap,...(servedUnder?{servedUnder}:{})});
 });
}
function isDeepFrozenPlain(root){
 if(root===null||typeof root!=='object')return false;
 const stack=[root],seen=new Set();
 while(stack.length>0){
  const cur=stack.pop();
  if(seen.has(cur))continue;
  if(_utilTypes.isProxy(cur)||!Object.isFrozen(cur))return false;
  const proto=Object.getPrototypeOf(cur);
  if(Array.isArray(cur)){if(proto!==Array.prototype)return false;}
  else if(proto!==Object.prototype&&proto!==null)return false;
  seen.add(cur);
  const descs=Object.getOwnPropertyDescriptors(cur);
  for(const k of Reflect.ownKeys(descs)){
   const d=descs[k];
   if(!Object.hasOwn(d,'value'))return false;
   const v=d.value;
   if(v!==null&&typeof v==='object')stack.push(v);
  }
 }
 return true;
}
function deepFreezePlain(root){
 if(root===null||typeof root!=='object')return root;
 const stack=[root],seen=new Set();
 while(stack.length>0){
  const cur=stack.pop();
  if(seen.has(cur))continue;
  seen.add(cur);
  if(Array.isArray(cur)){for(let i=0;i<cur.length;i+=1){const v=cur[i];if(v!==null&&typeof v==='object')stack.push(v);}}
  else{for(const k in cur){if(Object.hasOwn(cur,k)){const v=cur[k];if(v!==null&&typeof v==='object')stack.push(v);}}}
  if(!Object.isFrozen(cur))Object.freeze(cur);
 }
 return root;
}
const COHORT_RESULT_CACHE=new WeakMap();
export function cohortRecords(read,pin){
 const hit=typeof read==='function'&&pin!==null&&typeof pin==='object'?COHORT_RESULT_CACHE.get(pin):undefined;
 if(hit!==undefined){
  let valid=true;
  for(let i=0;i<hit.deps.length;i+=1){
   const [rel,expected]=hit.deps[i];
   if(read(rel)!==expected){valid=false;break;}
  }
  if(valid)return hit.records.slice();
 }
 if(typeof read!=='function'||!isDeepFrozenPlain(pin))return cohortRecordsUncached(read,pin);
 const deps=[],seen=new Map();
 let nonDeterministic=false;
 const trackedRead=rel=>{
  const val=read(rel);
  if(seen.has(rel)){if(seen.get(rel)!==val)nonDeterministic=true;}
  else{seen.set(rel,val);deps.push([rel,val]);}
  return val;
 };
 const records=cohortRecordsUncached(trackedRead,pin);
 if(!nonDeterministic){
  deepFreezePlain(records);
  COHORT_RESULT_CACHE.set(pin,{deps,records});
 }
 return records.slice();
}

// Existing prepared cohorts, shared with the offline preparation tool. Not a public registration allowlist.
const PREPARED_PALACE_SOURCES=Object.freeze({
 'p2-palaces-cohort-1':{ids:['P2:thai_am:phu_mau:5','P2:cu_mon:dien_trach:3'],lines:[828,776,768]},
 'p2-palaces-cohort-2':{ids:['P2:that_sat:thien_di:2','P2:that_sat:thien_di:5'],lines:[700,691,688]},
 // Tài Bạch batch 1: its own frozen units packet (not the Ref001 star-specs).
 'tai-bach-batch1-cohort':{ids:TAI_BACH_BATCH1_UNIT_IDS,lines:[635,643],
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json',sha256:'85a253d898488952a185ee9628a66fe12bb9633ec72d42ee385bf1c0d839c755'}},
 // Quan Lộc batch 1: its own frozen units packet (not the Ref001 star-specs) and the cell-dispute signals attached as disclosure.
 'quan-loc-batch1-cohort':{ids:QUAN_LOC_BATCH1_UNIT_IDS,lines:[753,744,746,740,738,742,743,745,747],
  units:{path:'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',sha256:'8629036f6a2950da972de0fcb8c4b8cc9ba3cebfdc1b1617ec493f68ecd679b9'},
  disputes:{'P2:thai_am:quan_loc:1':['CSI-D-052'],'P2:thai_duong:quan_loc:1':['CSI-D-056'],'P2:tu_vi:quan_loc:1':['CSI-D-053']},
  // Additive reviewed relation successor (SHOWN_TOGETHER pair Thất Sát + Liêm Trinh read from two entries); the frozen P1 registry is not edited.
  relationSuccessors:{path:QUAN_LOC_RELATION_SUCCESSORS_PATH,sha256:'5e2567528c43b0d7d8c809789ed39bba9f113fd4cf9fab1ddc65f7864a31389f'}},
 // Quan Lộc batch 2: the r2 successor encoding of P2:that_sat:quan_loc:2 (CO-1 supporting-star exclusion), from its own frozen packet. The
 // relation successor is resolved against the batch-1 unit ids (the pair partner P2:liem_trinh:quan_loc:2 lives in the batch-1 packet).
 'quan-loc-batch2-cohort':{ids:['P2:that_sat:quan_loc:2'],lines:[753,744,756,757,758,760,761,762,763],
  units:{path:'docs/knowledge/research/v3-p2-quan-loc-units-r2/quan-loc-units-r2.json',sha256:'974863d4d9f1340095d9d3596d28c1b6c04a09a519b277f41d3704db17ca7ef6'},
  relationUnits:{path:'docs/knowledge/research/v3-p2-quan-loc-units/quan-loc-units.json',sha256:'8629036f6a2950da972de0fcb8c4b8cc9ba3cebfdc1b1617ec493f68ecd679b9'},
  relationSuccessors:{path:QUAN_LOC_RELATION_SUCCESSORS_PATH,sha256:'5e2567528c43b0d7d8c809789ed39bba9f113fd4cf9fab1ddc65f7864a31389f'}},
 'quan-loc-thai-duong-r2-cohort':{ids:['P2:thai_duong:quan_loc:1'],lines:[740,746,756,757,758,760,761,762,763],
  disputes:{'P2:thai_duong:quan_loc:1':['CSI-D-056']},
  units:{path:'docs/engineering/release-preparation/quan-loc-thai-duong-r2-units/quan-loc-thai-duong-units-r2.json',sha256:'82c67f039a5a10cbc0247430dd156818c2b50c34bb96d3bffa32b5f4d7305b5d'}},
 'quan-loc-tu-vi-r2-cohort':{ids:['P2:tu_vi:quan_loc:1'],lines:[738,745,754,755,756,757,758,759,760,761,762,763],
  disputes:{'P2:tu_vi:quan_loc:1':['CSI-D-053']},
  units:{path:'docs/engineering/release-preparation/quan-loc-tu-vi-r2-units/quan-loc-tu-vi-units-r2.json',sha256:'8c8293490671bd4c97f7c54141dbb0195c59bd6a9bde2969ed574b28715079a2'}},
 'quan-loc-that-sat-1-r2-cohort':{ids:['P2:that_sat:quan_loc:1'],lines:[753,742,756,757,758,760,761,762,763],
  units:{path:'docs/engineering/release-preparation/quan-loc-that-sat-1-r2-units/quan-loc-that-sat-1-units-r2.json',sha256:'fa0b57375d9bece67e2e6f6421dad615d90cd01a5a21e29d7de371b8d3658c1b'}},
 'quan-loc-thai-am-1-r2-cohort':{ids:['P2:thai_am:quan_loc:1'],lines:[746,743,756,757,758,760,761,762,763],
  disputes:{'P2:thai_am:quan_loc:1':['CSI-D-052']},
  units:{path:'docs/engineering/release-preparation/quan-loc-thai-am-1-r2-units/quan-loc-thai-am-1-units-r2.json',sha256:'a05c74e76e4b3cfcaa18593cb965865ee5bbbd1aa159c17095b6c4e33046209b'}},
 'quan-loc-liem-trinh-1-r2-cohort':{ids:['P2:liem_trinh:quan_loc:1'],lines:[744,747],
  units:{path:'docs/engineering/release-preparation/quan-loc-liem-trinh-1-r2-units/quan-loc-liem-trinh-1-units-r2.json',sha256:'44fed34ad74edbd156bb5c18403efcabc4bbeb21f7104ba062d67d5ebf0607a3'}},
 // Tài Bạch batch 2: solo entry openings (no co-host; anchors NAMED_IN_CONDITION), own frozen packet. Lines: clauses, tails, CO-1 arms.
 'tai-bach-batch2-cohort':{ids:TAI_BACH_BATCH2_UNIT_IDS,lines:[634,636,640,646,647,653,654,655,656],soloIds:TAI_BACH_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-2/tai-bach-units-2.json',sha256:'fb45f55a561ad3f5c8a0548208562b86663a780823331e7ecd1251cdaa00aac5'}},
 // Tài Bạch batch 4: own frozen packet; all pair units (soloIds empty).
 'tai-bach-batch4-cohort':{ids:TAI_BACH_BATCH4_UNIT_IDS,lines:[636,640,647,653,654,655,656],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-4/tai-bach-units-4.json',sha256:'a5f5551dc64b7faf3a7f2f4752bb7cee8339929179f7cb2212762936afc979cf'}},
 // Tài Bạch batch 5: own frozen packet; one solo opening (Thiên Phủ). Lines: clause and qualifier, CO-1 arms.
 'tai-bach-batch5-cohort':{ids:TAI_BACH_BATCH5_UNIT_IDS,lines:[643,653,654,655,656],soloIds:TAI_BACH_BATCH5_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-5/tai-bach-units-5.json',sha256:'480f0e4bf45caa105e49f5008a0ae694a3cd3979f1b3b55154f5436a96d902aa'}},
 // Thiên Di batch 1: own frozen packet (registered as Tài Bạch-registry family thiendi1); two pair units and two solo openings.
 'thien-di-batch1-cohort':{ids:THIEN_DI_BATCH1_UNIT_IDS,lines:[688,690,692,694,698,702,706],soloIds:['P2:thai_duong:thien_di:1','P2:thien_dong:thien_di:1'],
  units:{path:'docs/knowledge/research/v3-p2-thien-di-units/thien-di-units.json',sha256:'a93eb4ea2fec458f308353c1e751148bea7e553a6428cd2ae16b3c0bda914c6b'}},
 // Nô Bộc batch 1: own frozen packet (registered as Tài Bạch-registry family noboc1); three pair units and one solo opening.
 'no-boc-batch1-cohort':{ids:NO_BOC_BATCH1_UNIT_IDS,lines:[713,719,723,728,729,730,731],soloIds:['P2:thien_phu:no_boc:1'],
  units:{path:'docs/knowledge/research/v3-p2-no-boc-units/no-boc-units.json',sha256:'05dac8f1df3bbb50709e7710c9382a7a9a5256a1bdceec34c59e166adc76d400'}},
 // Thiên Di batch 2: own frozen packet (registered as Tài Bạch-registry family thiendi2); four solo openings.
 'thien-di-batch2-cohort':{ids:THIEN_DI_BATCH2_UNIT_IDS,lines:[689,697,698,699,702,705,706,707,708],soloIds:THIEN_DI_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-thien-di-units-2/thien-di-units-2.json',sha256:'ce89cf8a246b53739a76a4dffb32dd8a38a4f26755797e6004c35db9789fcfbf'}},
 // Nô Bộc batch 2: own frozen packet (registered as Tài Bạch-registry family noboc2); one solo opening.
 'no-boc-batch2-cohort':{ids:NO_BOC_BATCH2_UNIT_IDS,lines:[725,728,729,730,731],soloIds:['P2:that_sat:no_boc:1'],
  units:{path:'docs/knowledge/research/v3-p2-no-boc-units-2/no-boc-units-2.json',sha256:'b6d98b8ea7cf991e021818e83579d326066d4587e6fcf0e3bc65fdd6a6bfad01'}},
 // Phúc Đức batch 1 (palace family, wave 5): own frozen packet; all pair units. Lines: clauses, end tails, CO-1 supporting-star arms.
 'phuc-duc-batch1-cohort':{ids:PHUC_DUC_BATCH1_UNIT_IDS,lines:[791,796,799,806,807,808,809,811,812,813,814],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-phuc-duc-units/phuc-duc-units.json',sha256:'7b0b8f4c0a3080c2680fb84c54dbbb8953bd900af6c84f63393f85c70c272308'}},
 // Phu Thê batch 1 (palace family, wave 5): own frozen packet; all pair units. Lines: clauses, end tails, CO-1 supporting-star arms.
 'phu-the-batch1-cohort':{ids:PHU_THE_BATCH1_UNIT_IDS,lines:[578,583,589,590,592,593,594,595,596,597],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-phu-the-units/phu-the-units.json',sha256:'d1e2c359047b905f68a197626e48d5ac7974ac3ae076157561b0ff24005793e4'}},
 // Phúc Đức batch 2 (palace family, wave 5): own frozen packet; all pair units. Lines: clauses, own and co-host tails, CO-1 supporting-star arms.
 'phuc-duc-batch2-cohort':{ids:PHUC_DUC_BATCH2_UNIT_IDS,lines:[790,791,797,801,802,805,806,807,808,809,811,812,813,814],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-phuc-duc-units-2/phuc-duc-units-2.json',sha256:'616f21413c076ff643af9f2e9e1835fac3aa1458089b532fe59277a54fa27665'}},
 // Điền Trạch batch 1 (palace family, wave 5): own frozen packet; all pair units.
 'dien-trach-batch1-cohort':{ids:DIEN_TRACH_BATCH1_UNIT_IDS,lines:[772,777,780,781,782,783,784,785,786,787],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-dien-trach-units/dien-trach-units.json',sha256:'39d68f4b3772e39efdec1072694015e660b03a8136c73672e3603e9607d3c7c1'}},
 // Tử Tức / Phụ Mẫu batch 1 (palace family, wave 5; OD-H5-SCOPE-01 section notice). Lines: section clause, clauses, tails, CO-1 lines.
 'tu-tuc-batch1-cohort':{ids:TU_TUC_BATCH1_UNIT_IDS,lines:[601,607,609,612,613,616,617,620,621,622,623,624,625,626,627,628],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tu-tuc-units/tu-tuc-units.json',sha256:'f1a362c5fa73f4157b65baa0e898f7dbcd101d303448a0cae4b3eb037c1e696f'}},
 'phu-mau-batch1-cohort':{ids:PHU_MAU_BATCH1_UNIT_IDS,lines:[818,819,826,827,831,836,837,838,839,840,841,842,843,844],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-phu-mau-units/phu-mau-units.json',sha256:'50baf819f06b0538e345370c99336ebb9c26d9750a36370d08149fe00214a16b'}},
 // Phụ Mẫu batch 2 (palace family, wave 5): own frozen packet; three solo openings. Lines: section clause, clauses, tails, CO-1 arms.
 'phu-mau-batch2-cohort':{ids:PHU_MAU_BATCH2_UNIT_IDS,lines:[818,824,834,835,836,839,840,841,843,845],soloIds:PHU_MAU_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-phu-mau-units-2/phu-mau-units-2.json',sha256:'203bcc94cdedaadf77fd9563296e45e035dfcba2f0d54eaa60843c68251ff88e'}},
 // Điền Trạch batch 3 (palace family, wave 5): own frozen packet; one pair unit.
 'dien-trach-batch3-cohort':{ids:DIEN_TRACH_BATCH3_UNIT_IDS,lines:[766,777,780,781,782,783,784,785,786,787],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-dien-trach-units-3/dien-trach-units.json',sha256:'1a7947dc3be15067ac525d2c27d8300bf7a3a3712615993d6d86bd2407962030'}},
 // Quan Lộc batch 3 (palace family, wave 5): own frozen packet; two reciprocal pair units.
 'quan-loc-batch3-cohort':{ids:QUAN_LOC_BATCH3_UNIT_IDS,lines:[738,754,756,757,758,760,761,762,763],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-quan-loc-units-3/quan-loc-units.json',sha256:'cf34157dcded549078597a9031acdf1f780f8d5baf25463e47d59e886a95e558'}},
 // Huynh Đệ batch 1 (palace family, wave 5): own frozen packet; both units are solo openings (SCOPE-1, D-8a S1).
 // Huynh Đệ batch 2 (palace family, wave 5): own frozen packet; Thất Sát opening + branch clause. Lines: clause, own tail, CO-1 arms.
 'huynh-de-batch2-cohort':{ids:HUYNH_DE_BATCH2_UNIT_IDS,lines:[566,568,569,570,571,572,573,574],soloIds:HUYNH_DE_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-huynh-de-units-2/huynh-de-units-2.json',sha256:'f68e98c5b7b2bda12ec49dd7c4f93c872172e12f9ebaef39de08087ee2013537'}},
 'huynh-de-batch1-cohort':{ids:HUYNH_DE_BATCH1_UNIT_IDS,lines:[554,560,568,569,570,571,572],soloIds:HUYNH_DE_BATCH1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-huynh-de-units/huynh-de-units.json',sha256:'9b3d692b0979067fafaa2046bd53601e836be9bdf664f921a5eb26ad4b381785'}},
 // Tật Ách batch 1 (palace family, wave 5): own frozen packet; five solo openings. Lines: method line, clauses, CO-1 supporting-star arms.
 'tat-ach-batch1-cohort':{ids:TAT_ACH_BATCH1_UNIT_IDS,lines:[664,665,671,675,676,677,678,679,680,681,682,683,684,685],soloIds:TAT_ACH_BATCH1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-tat-ach-units/tat-ach-units.json',sha256:'4747e3a06ef8ccb0328affecc09f5cd316580bcd6cad194f6147e24cb486b5bd'}},
 // Phu Thê batch 2 (palace family, wave 5): own frozen packet; three solo openings.
 'phu-the-batch2-cohort':{ids:PHU_THE_BATCH2_UNIT_IDS,lines:[577,587,588,592,593,594,595,596,597],soloIds:PHU_THE_BATCH2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-phu-the-units-2/phu-the-units-2.json',sha256:'7bca194d3a8f3e7a710017b2ef6c975901f73a8cfaf1e5931c9d3fc693a492af'}},
 // Điền Trạch batch 4 (palace family, wave 5): own frozen packet; three solo openings and one pair unit.
 'dien-trach-batch4-cohort':{ids:DIEN_TRACH_BATCH4_UNIT_IDS,lines:[766,767,773,778,780,781,782,783,784,785,786,787],soloIds:['P2:tu_vi:dien_trach:1','P2:thien_co:dien_trach:1','P2:thien_phu:dien_trach:1'],
  units:{path:'docs/knowledge/research/v3-p2-dien-trach-units-4/dien-trach-units.json',sha256:'6b0134eca3d8cf96ee0f334c5108313d1751994fed1cc62beae54373f5b923b8'}},
 // Decisions-2 palace cohorts (cohort /2, READY_PENDING_DECISION; servedUnder MDC-D3/1 / MDC-P2SETS/1).
 'dien-trach-d2-cohort':{ids:DIEN_TRACH_D2_UNIT_IDS,lines:[771,779,780,781,782,783,784,785,786,787],soloIds:['P2:pha_quan:dien_trach:1','P2:thien_dong:dien_trach:1'],
  units:{path:'docs/knowledge/research/v3-p2-dien-trach-units-d2/dien-trach-units.json',sha256:'d620e64f797cdb6741b00746a7e532ad50f67c844e1343b4de29ebf908f60c6f'}},
 'huynh-de-d2-cohort':{ids:HUYNH_DE_D2_UNIT_IDS,lines:[564,568,569,570,571,572],soloIds:['P2:thien_tuong:huynh_de:1'],
  units:{path:'docs/knowledge/research/v3-p2-huynh-de-units-d2/huynh-de-units-d2.json',sha256:'c2d85965269931113b0532487f4e29945986cdbeedaa164a0ad059bd803ba26f'}},
 'phu-the-d2-cohort':{ids:PHU_THE_D2_UNIT_IDS,lines:[582,592,593,594,595,596,597],soloIds:['P2:thien_dong:phu_the:1'],
  units:{path:'docs/knowledge/research/v3-p2-phu-the-units-d2/phu-the-units-d2.json',sha256:'2a06cc2631e10e6cd5c34332e10a0dedaf61bf0b12347a24b71368b8f50b06bf'}},
 // Same-ID source successor of the Phu Thê d2 unit (palace-successor-pins.v1.json; V3_PALACE_SOURCE_SUCCESSORS below). The frozen
 // phu-the-d2-cohort above stays derivable and verified; this cohort's record replaces it in place.
 'phu-the-d2-r2-cohort':{ids:PHU_THE_D2_UNIT_IDS,lines:[582,592,593,594,595,596,597],soloIds:['P2:thien_dong:phu_the:1'],
  units:{path:'docs/knowledge/research/v3-p2-phu-the-units-d2-r2/phu-the-units-d2-r2.json',sha256:'2ce8e86d7cec47ecb98d58b4c74112f89a80a1d95988751db151abeafe3e29d4'}},
 'phuc-duc-d2-cohort':{ids:PHUC_DUC_D2_UNIT_IDS,lines:[792,793,798,806,807,808,809,811,812,813,814],soloIds:['P2:thai_duong:phuc_duc:1','P2:thien_phu:phuc_duc:1'],
  units:{path:'docs/knowledge/research/v3-p2-phuc-duc-units-d2/phuc-duc-units-d2.json',sha256:'0f1fdae103c8f07d8273db8020593f5eacc8306c3c121ab63f220500e66a074e'}},
 'tai-bach-d2-cohort':{ids:TAI_BACH_D2_UNIT_IDS,lines:[634,648,653,654,655,656],soloIds:['P2:thien_tuong:tai_bach:2'],
  units:{path:'docs/knowledge/research/v3-p2-tai-bach-units-d2/tai-bach-units-d2.json',sha256:'3925c9e7a0dba1a6234cb3a9ec4f0a7333646f0928871a01d768d72b841724fa'}},
 'tat-ach-d2-cohort':{ids:TAT_ACH_D2_UNIT_IDS,lines:[664,674,678,679,680,681,682,683,684,685],soloIds:['P2:cu_mon:tat_ach:1'],
  units:{path:'docs/knowledge/research/v3-p2-tat-ach-units-d2/tat-ach-units.json',sha256:'0c67d5a83f34c8bb129d03cd687762a001d1509474389deeaaa380b076a0bf72'}},
 'tu-tuc-d2-cohort':{ids:TU_TUC_D2_UNIT_IDS,lines:[601,604,618,619,623,624,625,626,627,628,629,630],soloIds:['P2:thien_tuong:tu_tuc:1'],
  units:{path:'docs/knowledge/research/v3-p2-tu-tuc-units-d2/tu-tuc-units.json',sha256:'04a79324f100bfda86d0dd67bf720fc784fbbd53db588a9f56350a7ef6d82b95'}},
 // Batch E palace cohorts (cohort /2; research packets v3-p2-batch-e-units, one per function palace).
 'tu-tuc-e-cohort':{ids:TU_TUC_E_UNIT_IDS,lines:[601,604,605,621,623,624,625,626,627,628,629,630],soloIds:['P2:that_sat:tu_tuc:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units/tu-tuc-units-e.json',sha256:'c403a84311502f4a37a8838a65ba2921a629cce3c700f53639227e73f30cd81b'}},
 'no-boc-e-cohort':{ids:NO_BOC_E_UNIT_IDS,lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units/no-boc-units-e.json',sha256:'4614927be4649338f2f9a0816b0390e47c3d14f82d9609d0339bbe99575cce47'}},
 'dien-trach-e-cohort':{ids:DIEN_TRACH_E_UNIT_IDS,lines:[769,770,773,775,780,781,782,783,784,785,786,787],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units/dien-trach-units-e.json',sha256:'13604c7afe8ef140d62909aaca26396c5ed444eda8047eb070a91903fb8fad5f'}},
 'huynh-de-e-cohort':{ids:HUYNH_DE_E_UNIT_IDS,lines:[559,560,562,566,568,569,570,571,572,573,574],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units/huynh-de-units-e.json',sha256:'5274fc7f62ff92d8d07dfe355fdadc890c268e8af71fddc0fba874c56ab77f95'}},
 // Batch E r2 same-ID source successors (one unit per cohort; V3_PALACE_SOURCE_SUCCESSORS below).
 'no-boc-e-r2-vk1-cohort':{ids:['P2:vu_khuc:no_boc:1'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json',sha256:'3424dfddb51aae3eaf0413788ef555a7de14fde3a22baea78f2395c2297d40d4'}},
 'no-boc-e-r2-td2-cohort':{ids:['P2:thien_dong:no_boc:2'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json',sha256:'3424dfddb51aae3eaf0413788ef555a7de14fde3a22baea78f2395c2297d40d4'}},
 'no-boc-e-r3-td2-cohort':{ids:['P2:thien_dong:no_boc:2'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/engineering/release-preparation/no-boc-e-r3-units/no-boc-units-e-r3.json',sha256:'eb4859fe8b91b30eea18b9f4af2f533c66bebf603d0adeddcfdef463477ed05a'}},
 'no-boc-e-r2-td3-cohort':{ids:['P2:thien_dong:no_boc:3'],lines:[716,717,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units-r2/no-boc-units-e-r2.json',sha256:'3424dfddb51aae3eaf0413788ef555a7de14fde3a22baea78f2395c2297d40d4'}},
 'dien-trach-e-r2-vk3-cohort':{ids:['P2:vu_khuc:dien_trach:3'],lines:[769,770,773,775,780,781,782,783,784,785,786,787],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units-r2/dien-trach-units-e-r2.json',sha256:'8dacbcb51bed99acd6787b7ce8849a97adc6ac85eb495b801c6c98f8460b6ec7'}},
 'huynh-de-e-r2-lt3-cohort':{ids:['P2:liem_trinh:huynh_de:3'],lines:[559,560,562,566,568,569,570,571,572,573,574],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-e-units-r2/huynh-de-units-e-r2.json',sha256:'da9ef130192073e28eb032a0e4eb3a48be4fc5518ea25978c38c3feb72489aa1'}},
 // Batch F palace cohorts (cohort /2; research packets v3-p2-batch-f-units, one per function palace).
 'phu-mau-f-cohort':{ids:PHU_MAU_F_UNIT_IDS,lines:[818,825,828,832,833,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-f-units/phu-mau-units-f.json',sha256:'8700d9e68b1e8a7dca696f3edf3076affb60f3457e40cf6b1035f58a68337e34'}},
 'phuc-duc-f-cohort':{ids:PHUC_DUC_F_UNIT_IDS,lines:[794,795,802,805,806,807,808,809,810,811,812,813,814],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-f-units/phuc-duc-units-f.json',sha256:'da8f5259dfb213b06a5c8c8de0010bccb2006f1123be508292b19b3e42f1db30'}},
 'tai-bach-f-cohort':{ids:TAI_BACH_F_UNIT_IDS,lines:[638,639,645,653,654,655,656,657,658,659,660,661],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-f-units/tai-bach-units-f.json',sha256:'2492c3e0f603c279c29a55d2a6adb08d692291fcfa9daf4564b438169d860b55'}},
 'phu-the-f-cohort':{ids:PHU_THE_F_UNIT_IDS,lines:[583,586,592,593,594,595,596,597,598],soloIds:['P2:tham_lang:phu_the:1'],
  units:{path:'docs/knowledge/research/v3-p2-batch-f-units/phu-the-units-f.json',sha256:'6e9845c716c1810539924d2314c63ad175a7991d808fb4339f038925a50ef277'}},
 'tu-tuc-f-cohort':{ids:TU_TUC_F_UNIT_IDS,lines:[601,604,605,606,612,622,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-f-units/tu-tuc-units-f.json',sha256:'e59688e5ebac79b8f97e9d690532bc7ee5ffb2789222b40a352f4db43524db70'}},
 // Batch G palace cohorts (cohort /2; research packets v3-p2-batch-g-units, one per function palace).
 'quan-loc-g-cohort':{ids:QUAN_LOC_G_UNIT_IDS,lines:[738,739,743,745,752,755,756,757,758,759,760,761,762,763],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-g-units/quan-loc-units-g.json',sha256:'48a8775a78a00acf2c37811a5356a6b6040b9711b81c7975c26cfb0ee577fdd3'}},
 'tu-tuc-g-cohort':{ids:TU_TUC_G_UNIT_IDS,lines:[601,604,605,606,622,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-g-units/tu-tuc-units-g.json',sha256:'9015b4643d11579332218c9b78675a515b50ac0c59c5893a788e4b42c1b141f9'}},
 // Batch H palace cohorts (cohort /2; research packets v3-p2-batch-h-units, one per function palace): palace-family encodings of the two
 // clauses whose frozen REF001 units are not registrable. Lines: section notices, host / co-host entries, CO-1 arms.
 'phu-mau-h-cohort':{ids:PHU_MAU_H_UNIT_IDS,lines:[818,825,828,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-h-units/phu-mau-units-h.json',sha256:'93657b38c5aac769d6b69f9d3898f8377be7dc6f504c4392047b5e1db702dceb'}},
 'tu-tuc-h-cohort':{ids:TU_TUC_H_UNIT_IDS,lines:[601,604,607,614,615,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-batch-h-units/tu-tuc-units-h.json',sha256:'298568c7fb19891777f359630c57d800410504279928754cf5b9444271730c1e'}},
 // Tật Ách g1 palace cohort (cohort /2; research packet v3-p2-tat-ach-units-g1): the Thiên Đồng / Cự Môn pair clause. Lines: section
 // notices, host entry J2:669, co-host entry J2:674, CO-1 arms J2:678-685.
 'tat-ach-g1-cohort':{ids:TAT_ACH_G1_UNIT_IDS,lines:[663,664,669,674,678,679,680,681,682,683,684,685],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tat-ach-units-g1/tat-ach-units-g1.json',sha256:'8be2456d0309f0481d410149b87c425d69594d61f29450da3d4429ffdd6ef031'}},
 // P2-BR wave-G2 cohorts (wave-g2-br-<palace>, successor packets) (cohort /3): MDC-P2BR/1-gated solo clauses.
 'wave-g2-br-huynh-de':{ids:HUYNH_DE_G2_UNIT_IDS,lines:[57,273,275,276,277,282,294,295,296,297,298,299,562,563,568,569,570,571,572,573,574],soloIds:HUYNH_DE_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json',sha256:'22f23aea3facd4923fccb6b53cf8e320562a62dd611ac3895fcfa21c0dd86c2d'}},
 'wave-g2-br-tai-bach':{ids:TAI_BACH_G2_UNIT_IDS,lines:[57,255,256,257,258,260,273,275,276,277,282,639,641,644,645,653,654,655,656,657,658,659,660,661],soloIds:TAI_BACH_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tai-bach-units-g2s.json',sha256:'2d381d6e1b03899e807adbe2afb237d38a8a24b99c94e8dc21e34cc18ea6a255'}},
 'wave-g2-br-tat-ach':{ids:TAT_ACH_G2_UNIT_IDS,lines:[255,256,257,258,260,664,666,672,673,678,679,680,681,682,683,684,685],soloIds:TAT_ACH_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tat-ach-units-g2s.json',sha256:'585f4662bdc87b67b36debd9288e1405df92ec208e9a530c3c8462cc9318e991'}},
 'wave-g2-br-tu-tuc':{ids:TU_TUC_G2_UNIT_IDS,lines:[57,273,275,276,277,282,601,604,609,616,623,624,625,626,627,628,629,630],soloIds:TU_TUC_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json',sha256:'9af3cd27ad69bd815d637e41febbeee4d3588057ef70f13e78523f23fd40289b'}},
 // r4 successors of the two cohorts above (docs/engineering/release-preparation/wave-g2-br-r4/build-candidates.mjs; the r3 cohorts are
 // frozen): same packets and J2 lines, plus the opt-in Toàn Thư Q&A secondary citation (V3_QA_SOURCES) each unit states in its text.
 'wave-g2-br-huynh-de-r4':{ids:HUYNH_DE_G2_UNIT_IDS,lines:[57,273,275,276,277,282,294,295,296,297,298,299,562,563,568,569,570,571,572,573,574],soloIds:HUYNH_DE_G2_UNIT_IDS,
  qaLines:[{star:'cu_mon',line:3},{star:'tham_lang',line:3}],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/huynh-de-units-g2s.json',sha256:'22f23aea3facd4923fccb6b53cf8e320562a62dd611ac3895fcfa21c0dd86c2d'}},
 'wave-g2-br-tu-tuc-r4':{ids:TU_TUC_G2_UNIT_IDS,lines:[57,273,275,276,277,282,601,604,609,616,623,624,625,626,627,628,629,630],soloIds:TU_TUC_G2_UNIT_IDS,
  qaLines:[{star:'tham_lang',line:3}],
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/tu-tuc-units-g2s.json',sha256:'9af3cd27ad69bd815d637e41febbeee4d3588057ef70f13e78523f23fd40289b'}},
 'wave-g2-br-dien-trach':{ids:DIEN_TRACH_G2_UNIT_IDS,lines:[57,273,275,276,277,282,770,772,775,780,781,782,783,784,785,786,787],soloIds:DIEN_TRACH_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/dien-trach-units-g2s.json',sha256:'c3c6709cfc6dbf4e3a92c28d6b97fe1d4adbcd580b4ad8fa2d5aafbaf1534a60'}},
 // P2-BR G3 cohorts (*-g3-cohort, r2 packets) (cohort /2): MDC-P2BR/1-gated solo clauses.
 'no-boc-g3-cohort':{ids:NO_BOC_G3_UNIT_IDS,lines:[60,369,370,371,373,726,727,728,729,730,731,732,733,734,735],soloIds:NO_BOC_G3_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/no-boc-units-g3r2.json',sha256:'2beb1b7421ce8c32e2779bf029c59bb12f4b107b09dd28e277199f943a8295e5'}},
 'thien-di-g3-cohort':{ids:THIEN_DI_G3_UNIT_IDS,lines:[60,369,371,373,688,691,701,702,703,704,705,706],soloIds:THIEN_DI_G3_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/thien-di-units-g3r2.json',sha256:'96dc1961a0b3e8a3acac1478855e9aaba27f161f48d02d09f06f59801ae3a871'}},
 'tai-bach-g3-cohort':{ids:TAI_BACH_G3_UNIT_IDS,lines:[369,370,371,649,650,651,652,653,654,655,656,657,658,659,660],soloIds:TAI_BACH_G3_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/tai-bach-units-g3r2.json',sha256:'30c92f4acc521abe3b56aff4821f51b24ef7ff4196b1c0c3bd5168427cf0a9c6'}},
 'huynh-de-g3-cohort':{ids:HUYNH_DE_G3_UNIT_IDS,lines:[59,334,335,336,337,338,341,565,567,568,569,570,571,572,573,574],soloIds:HUYNH_DE_G3_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/huynh-de-units-g3r2.json',sha256:'f88058009d2ffdf8a07362e954ca3263b67a206ca83803b0816d077938761d5d'}},
 'phuc-duc-g3-cohort':{ids:PHUC_DUC_G3_UNIT_IDS,lines:[58,350,351,352,353,354,355,803,804,806,807,808,809,810,811,812,813,814],soloIds:PHUC_DUC_G3_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-g3-br-units-r2/phuc-duc-units-g3r2.json',sha256:'99d46fb60cbd4372adb455f541ca6e1a5442deacc62f63f1c8a430c7068f3e54'}},
 // P2-BR BR1 cohorts (*-br1r2-cohort, r2 packets) (cohort /2): MDC-P2BR/1-gated solo clauses.
 'huynh-de-br1r2-cohort':{ids:HUYNH_DE_BR1_UNIT_IDS,lines:[59,148,151,153,553,555,568,569,570,571,572,573,574],soloIds:HUYNH_DE_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/huynh-de-units-br1r2.json',sha256:'f7d857223e9c9f74143629c0710c73188b477dac623770f4c83467eb6236be11'}},
 // Same-ID source successor of P2:thien_co:huynh_de:1 (r3 packet; V3_PALACE_SOURCE_SUCCESSORS below): same cited lines as the r2 cohort.
 'huynh-de-br1r3-cohort':{ids:HUYNH_DE_BR1_UNIT_IDS,lines:[59,148,151,153,553,555,568,569,570,571,572,573,574],soloIds:HUYNH_DE_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r3/huynh-de-units-br1r3.json',sha256:'dcb753391d1334a330bdca172ba9be082758ce59fea7a910704193cb6e2edbbe'}},
 'no-boc-br1r2-cohort':{ids:NO_BOC_BR1_UNIT_IDS,lines:[59,148,151,153,712,714,727,728,729,730,731,732,733,734,735],soloIds:NO_BOC_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/no-boc-units-br1r2.json',sha256:'a6c9b2ca7da1c96c5580267d7309ad251a067488ab4cfdf504f7cec5839dd82c'}},
 'tat-ach-br1r2-cohort':{ids:TAT_ACH_BR1_UNIT_IDS,lines:[59,148,151,153,663,664,666,678,679,680,681,682,683,684,685],soloIds:TAT_ACH_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/tat-ach-units-br1r2.json',sha256:'0bbde55b9e803b945e1757eb94dbfab6d1001ff3f16b6d6541079d2bb69fee71'}},
 // Wave H cohorts (wave-h-br-<palace>, PR #650 packets): MDC-P2BR/1-gated solo clauses (P2-SETS keys per unit).
 'wave-h-br-phu-mau':{ids:PHU_MAU_WHB_UNIT_IDS,lines:[59,148,149,150,151,152,153,818,820,821,836,837,838,839,840,841,842,843,844,845],soloIds:PHU_MAU_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/phu-mau-units-whb.json',sha256:'19901721a374356013ab429ebccbce186b3b0e4e94afd706defe2dd50982dbef'}},
 'wave-h-br-tu-tuc':{ids:TU_TUC_WHB_UNIT_IDS,lines:[202,203,204,205,206,207,601,604,610,611,623,624,625,626,627,628,629,630],soloIds:TU_TUC_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/tu-tuc-units-whb.json',sha256:'d9faf2cfc185e97d5a0eb11e58ba128646a9e085ab3fb688ae13ccb6e3c8ed18'}},
 'wave-h-br-tat-ach':{ids:TAT_ACH_WHB_UNIT_IDS,lines:[184,185,186,187,188,189,664,668,678,679,680,681,682,685],soloIds:TAT_ACH_WHB_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-h-br-units/tat-ach-units-whb.json',sha256:'6dfdfe49f9320a7cb33dd664e70f13a9aca7d9160f82f6c942cf9e9cbff180a0'}},
 // Pre-authored P2-BR disputed cohorts (CSI-D-035, 043, 045, 047, 052, 061 in p2Palaces.js closure).
 'wave-g2-br-dien-trach-cm5':{ids:DIEN_TRACH_CM5_UNIT_IDS,lines:[294,295,296,297,298,299,776,780,781,782,783,784,785,786,787],soloIds:DIEN_TRACH_CM5_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/dien-trach-cu-mon-units-g2s.research.json',sha256:'82544eed826353fa82988c628b7ee2c990037a0cdf83379822799a371ea1dd26'}},
 'wave-g2-br-quan-loc':{ids:QUAN_LOC_G2_UNIT_IDS,lines:[255,256,257,258,260,746,755,756,757,758,759,760,761,762,763],soloIds:QUAN_LOC_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/quan-loc-units-g2s.research.json',sha256:'bf1a428ec0112c680822cc2999526a77eb14570115936cdf72e0d34c84050290'}},
 'wave-g2-br-thien-di':{ids:THIEN_DI_G2_UNIT_IDS,lines:[255,256,257,258,260,695,702,703,704,705,706,707,708,709,710],soloIds:THIEN_DI_G2_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-wave-g2-br-successor/thien-di-units-g2s.research.json',sha256:'1f25acee61b4e30a82168304b6d6ce1e2f7ff01a3fd0588e22084f96a0ca10ef'}},
 'quan-loc-br1r2-cohort':{ids:QUAN_LOC_BR1_UNIT_IDS,lines:[59,148,151,153,737,739,755,756,757,758,759,760,761,762,763],soloIds:QUAN_LOC_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/quan-loc-units-br1r2-disputed.json',sha256:'09dc1ba4092179ea4ff5f786ba26d39fe57c484397a2e1cb2793b371c7f40441'}},
 'no-boc-td-br1r2-cohort':{ids:NO_BOC_TD_BR1_UNIT_IDS,lines:[164,712,715,727,728,729,730,731,732,733,734,735],soloIds:NO_BOC_TD_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/no-boc-units-br1r2-disputed.json',sha256:'799d037f0348c005f135961ed002f6e0da62c7d9082dd494fcbf8d7bd6f4f051'}},
 'tai-bach-td-br1r2-cohort':{ids:TAI_BACH_TD_BR1_UNIT_IDS,lines:[164,633,637,653,654,655,656,657,658,659,660,661],soloIds:TAI_BACH_TD_BR1_UNIT_IDS,
  units:{path:'docs/knowledge/research/v3-p2-batch-br1-units-r2/tai-bach-units-br1r2-disputed.json',sha256:'936d990807cf612dd20364dc9f3de4bb20ca9dd08a705e8d787b4d5b2a6be64c'}},
 // NOD wave P2 cohorts (docs/engineering/release-preparation/nod-wave-units).
 'phu-mau-nod-cohort':{ids:PHU_MAU_NOD_UNIT_IDS,lines:[818,822,826,829,830,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/phu-mau-units-nod.json',sha256:'de85bda6d2b2c254ebec90525bc7186f0750e7dbd93cb1dbe42f8f1a17bdfc41'}},
 'quan-loc-nod-cohort':{ids:QUAN_LOC_NOD_UNIT_IDS,lines:[738,747,748,749,755,756,757,758,759,760,761,762,763],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/quan-loc-units-nod.json',sha256:'95dff5352a4829bf4c5d8bab1f6fe6bc6412648da8753116b4b1cf1c06279fd1'}},
 'no-boc-nod-cohort':{ids:NO_BOC_NOD_UNIT_IDS,lines:[718,721,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/no-boc-units-nod.json',sha256:'4cbee6143fda15c3b673d92b821f36c32d95615101f63005e5a57771115a8916'}},
 'no-boc-thai-am-nod-cohort':{ids:NO_BOC_THAI_AM_NOD_UNIT_IDS,lines:[714,720],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/no-boc-thai-am-nod.json',sha256:'1d24763b5793efb993598e94de0facd42d8c8dd4cfab2e4395f01e9b395e7557'}},
 'no-boc-tl-cm-nod-cohort':{ids:NO_BOC_TL_CM_NOD_UNIT_IDS,lines:[717,718,721,722,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/no-boc-tl-cm-nod.json',sha256:'61a770eefcf00423d37f58f080aa1fca103dcf0378ecf2d77d11fcf94f94a438'}},
 'tai-bach-nod-cohort':{ids:TAI_BACH_NOD_UNIT_IDS,lines:[641,642,649,650,653,654,655,656,657,658,659,660,661],soloIds:TAI_BACH_NOD_UNIT_IDS,
  units:{path:'docs/engineering/release-preparation/nod-wave-units/tai-bach-units-nod.json',sha256:'4af453bbe31b2e46a0d076d5d8969bf10cd67718a41e47cefd55c4326256c03d'}},
 'huynh-de-w6-nod-cohort':{ids:HUYNH_DE_W6_NOD_UNIT_IDS,lines:[554,557,558,564,565,567,568,569,570,571,572,573,574],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/huynh-de-w6-nod.json',sha256:'161cdf3d524010516fe0f2d695ef06f9baccc75aec36ea646d91b5d86ee57198'}},
 'quan-loc-w6-nod-cohort':{ids:QUAN_LOC_W6_NOD_UNIT_IDS,lines:[741,742,754,755,756,757,758,759,760,761,762,763],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/quan-loc-w6-nod.json',sha256:'34af877980a20a4c6e616cbfe1151afed81a2b7bd215c48fd0582171b4372ac9'}},
 'tu-tuc-w6-nod-cohort':{ids:TU_TUC_W6_NOD_UNIT_IDS,lines:[601,604,607,614,615,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/tu-tuc-w6-nod.json',sha256:'7bc346e38e0eab8bd2051c0b9ed6872182573983339beb6b4a8cb60bfbd282f4'}},
 'dien-trach-w6-nod-cohort':{ids:DIEN_TRACH_W6_NOD_UNIT_IDS,lines:[767,774,780,781,782,783,784,785,786,787],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/dien-trach-w6-nod.json',sha256:'91d532fda3f6a71e03df8e64062e2af1bc774a74317f29d01a5019cffbcc9e40'}},
 // NOD wave 7 P2 cohorts (docs/engineering/release-preparation/nod-wave-units).
 'huynh-de-w7-nod-cohort':{ids:HUYNH_DE_W7_NOD_UNIT_IDS,lines:[555,561,568,569,570,571,572,573,574],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/huynh-de-w7-nod.json',sha256:'d7f2204c9879bec84c2f7164c50917b581bfe00d2177c12e59efe821bb818f39'}},
 'phu-the-w7-nod-cohort':{ids:PHU_THE_W7_NOD_UNIT_IDS,lines:[581,590,592,593,594,595,596,597,598],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/phu-the-w7-nod.json',sha256:'ec1dc076f708d2fd5e2e0966239f2a1e88065bc31b1712de14dd9bf13641e2d8'}},
 'phu-mau-w7-nod-cohort':{ids:PHU_MAU_W7_NOD_UNIT_IDS,lines:[818,820,821,832,833,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/phu-mau-w7-nod.json',sha256:'7024cc247eb39ed35b5fe59522fa896691f9505127b522984cf242fbb414d256'}},
 'tat-ach-w7-nod-cohort':{ids:TAT_ACH_W7_NOD_UNIT_IDS,lines:[670,678,679,680,681,682,683,684,685],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/tat-ach-w7-nod.json',sha256:'76420057a56726ae23b79741d355321ffadc3356f92741f7e9e989b786c37b55'}},
 'thien-di-w7-nod-cohort':{ids:THIEN_DI_W7_NOD_UNIT_IDS,lines:[693,696,702,703,704,705,706,707,708,709,710],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/thien-di-w7-nod.json',sha256:'72e48174e6842d66b24c33a6311267c7fd246d9008c9e212006de1fa74ecfa81'}},
 // NOD wave 7.2 P2 cohorts (docs/engineering/release-preparation/nod-wave-units).
 'phu-the-td-w72-nod-cohort':{ids:PHU_THE_TD_W72_NOD_UNIT_IDS,lines:[579,580,587,592,593,594,595,596,597,598],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/phu-the-td-w72-nod.json',sha256:'be3ed00eef9c29f57051ee5c9d7bb919c11a736cc6e93886a54f8658feabcfff'}},
 'phu-mau-td-w72-nod-cohort':{ids:PHU_MAU_TD_W72_NOD_UNIT_IDS,lines:[818,822,823,830,833,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-units/phu-mau-td-w72-nod.json',sha256:'1a0f9fb9fd4d4a55c11d8adab6ae1b09a0651645653027098ea5c8e68809e840'}},
 'dien-trach-td-w72-nod-cohort':{ids:DIEN_TRACH_TD_W72_NOD_UNIT_IDS,lines:[768,776,780,781,782,783,784,785,786,787],soloIds:[],
  disputes:{'P2:thai_duong:dien_trach:1':['CSI-D-061']},
  units:{path:'docs/engineering/release-preparation/nod-wave-units/dien-trach-td-w72-nod.json',sha256:'e8482ecf56ca801ba8aa5a8cb2a3928e81f955c915d3652e5fc3c1c9b1a7e4ff'}},
 // NOD wave r2 same-ID source successors (one unit per cohort; V3_PALACE_SOURCE_SUCCESSORS below).
 'phu-mau-nod-r2-tl1-cohort':{ids:['P2:tham_lang:phu_mau:1'],lines:[818,822,826,829,830,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/phu-mau-units-nod-r2.json',sha256:'5d385b659754035efe291455e4a716d8f6ebc8375abf8033e0ba5e9ed6b98a04'}},
 'phu-mau-nod-r2-cm1-cohort':{ids:['P2:cu_mon:phu_mau:1'],lines:[818,822,826,829,830,836,837,838,839,840,841,842,843,844,845],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/phu-mau-units-nod-r2.json',sha256:'5d385b659754035efe291455e4a716d8f6ebc8375abf8033e0ba5e9ed6b98a04'}},
 'quan-loc-nod-r2-tl1-cohort':{ids:['P2:tham_lang:quan_loc:1'],lines:[738,747,748,749,755,756,757,758,759,760,761,762,763],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/quan-loc-units-nod-r2.json',sha256:'c4b0c10141878b39830cc540dbbda461161f5381a0b199688f13bc4b1f53dc4e'}},
 'quan-loc-nod-r2-cm1-cohort':{ids:['P2:cu_mon:quan_loc:1'],lines:[738,747,748,749,755,756,757,758,759,760,761,762,763],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/quan-loc-units-nod-r2.json',sha256:'c4b0c10141878b39830cc540dbbda461161f5381a0b199688f13bc4b1f53dc4e'}},
 'no-boc-nod-r2-lt1-cohort':{ids:['P2:liem_trinh:no_boc:1'],lines:[718,721,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/no-boc-units-nod-r2.json',sha256:'c9e0d1b27c9a04365663ba49c7bab8c81a11119949b14f8a20baee6ff4ff2876'}},
 'no-boc-thai-am-nod-r2-ta1-cohort':{ids:['P2:thai_am:no_boc:1'],lines:[714,720,727,728,729,730,731,732,733,734,735],soloIds:[],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/no-boc-thai-am-nod-r2.json',sha256:'212a403506eefaba02d1472b7e612575894de88df182acf7e3d9ec3ac78a07bf'}},
 'tai-bach-nod-r2-lt1-cohort':{ids:['P2:liem_trinh:tai_bach:1'],lines:[641,642,649,650,653,654,655,656,657,658,659,660,661],soloIds:['P2:liem_trinh:tai_bach:1'],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/tai-bach-units-nod-r2-lt1.json',sha256:'ab310d38c08e25c110b52f829da36f5a48d6606395a5a271f75fc705dde747d4'}},
 'tai-bach-nod-r2-tl1-cohort':{ids:['P2:thien_luong:tai_bach:1'],lines:[641,642,649,650,653,654,655,656,657,658,659,660,661],soloIds:['P2:thien_luong:tai_bach:1'],
  units:{path:'docs/engineering/release-preparation/nod-wave-r2-units/tai-bach-units-nod-r2.json',sha256:'10ed293cfea4e49097a2ac23642925b1f0210ee105d57d0ce7ec0ed85eebccc1'}},
 'tu-tuc-cm2-r2-cohort':{ids:['P2:cu_mon:tu_tuc:2'],lines:[601,604,607,617,623,624,625,626,627,628,629,630],soloIds:[],
  units:{path:'docs/knowledge/research/v3-p2-tu-tuc-cu-mon-successor/tu-tuc-units-cm2.json',sha256:'14face6dbb5604f153b09dcb8b9348a9ab9e4e9168319699fedd0b23076ea3a7'}}
});
// One independently registerable record. The complete proposal file is pinned; neither its sibling nor arbitrary ids activate.
export const V3_PREPARED_PALACE_REGISTRATION=Object.freeze({
 cohortId:'p2-palaces-cohort-2',
 cohort:'docs/engineering/release-preparation/p2-palaces-cohort-2/candidates.authored.json',
 cohortSha256:'de5413821717399c0ca68573592b4d5d844318db62db255ade2ce9b30ce95086',
 unitId:'P2:that_sat:thien_di:5',
 contentDigest:'0e0ee7bbf792b2a03c7a81b823ec72954d5b44a1ed9a94d87a78c3198b69f67b'
});
export function deriveRegisteredPalaceRecords(read){
 const pin=V3_PREPARED_PALACE_REGISTRATION;
 if(!equal(PREPARED_PALACE_UNIT_IDS,[pin.unitId]))throw Error('V3_PREPARED_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PREPARED_COHORT_PIN');
 const found=derivePreparedPalaceCohort(read,pin.cohortId).records.filter(r=>r.definition.unitId===pin.unitId);
 if(found.length!==1||found[0].contentDigest!==pin.contentDigest)throw Error('V3_PREPARED_RECORD_IDENTITY');
 return found;
}


// Bounded supporting-star cohort. It is independent of main-star coverage and grants no review or release.
export const V3_SUPPORTING_CONTEXT_REGISTRATION=Object.freeze({
  "cohortId": "supporting-giai-context-1",
  "cohort": "docs/engineering/release-preparation/supporting-giai-context-1/candidates.authored.json",
  "cohortSha256": "7b6cd39ce8de5fa6ba86e53c6a468846b039886e28e183443a3b7f834a427967",
  "units": "docs/knowledge/research/v3-p2-supporting-giai-than/units.json",
  "unitsSha256": "2b00ba12c4bdc16eab7f97e959e1999f1b4fd88af7525d4f20095c49a25117d4",
  "unitIds": SUPPORTING_CONTEXT_UNIT_IDS,
  "sourceFamily": "T1_SUPPORTING_GIAI_THAN",
  "contentDigests": Object.freeze({
    "P2:giai_than:dien_trach:1": "e3d4a74a804170e6cb9ec0e5af2bef6f529b8a31809d1c946e2b4ccb82ad9f32",
    "P2:giai_than:tai_bach:1": "037cfebc56cc5af196b8d2eda69742545231802318b1c4f03e63ef016c1bb51f"
  })
});
export function deriveSupportingContextRecords(read){
 const pin=V3_SUPPORTING_CONTEXT_REGISTRATION;
 if(!equal(SUPPORTING_CONTEXT_UNIT_IDS,pin.unitIds)||!equal(SUPPORTING_CONTEXT_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=cohortRecords(read,pin);
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_CONTEXT_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Bounded Không–Đào successor; the existing two-unit Giải Thần registration stays unchanged.
export const V3_SUPPORTING_KHONG_DAO_REGISTRATION=Object.freeze({
 cohortId:'supporting-khong-dao-context-1',cohort:'docs/engineering/release-preparation/supporting-khong-dao-context-1/candidates.authored.json',
 cohortSha256:'91368230ffd681cf0c557ff16e62cfe1351c3ea606e6e76db3d9443e9552c8b1',
 units:'docs/knowledge/research/v3-p2-supporting-thien-khong-dao/units.json',unitsSha256:'2cd0475af2d6157094f69dfee5240a45b110f0d2d05ab3cfbb96e6c75a021187',
 unitIds:SUPPORTING_KHONG_DAO_UNIT_IDS,sourceFamily:'T1_SUPPORTING_KHONG_DAO',
 contentDigests:Object.freeze({'P2:thien_khong:menh:1':'b049547913e0aa91a8916c3f8761215122c8c2152b248a32f7bad06b0c607560'})
});
export function deriveSupportingKhongDaoRecords(read){
 const pin=V3_SUPPORTING_KHONG_DAO_REGISTRATION;
 if(!equal(SUPPORTING_KHONG_DAO_UNIT_IDS,pin.unitIds)||!equal(SUPPORTING_KHONG_DAO_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=cohortRecords(read,pin);
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_KHONG_DAO_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Two independent source-bound Mệnh clauses. Registration only; the prior three supporting records stay unchanged.
export const V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS=Object.freeze([
 Object.freeze({cohort:'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/thai-tue.authored.json',cohortSha256:'11c5746968f3b68fa19f62c7cd670e9928e68ac5a27ee38839c7010fb4ec1a43',units:'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/thai-tue-units.json',unitsSha256:'5ad55aae81c3d507c1ce9814d82e054922ba3f43a922ca23b9667300b84088b9',unitIds:Object.freeze([SUPPORTING_TUE_CAI_TUONG_UNIT_IDS[0]]),sourceFamily:'T1_SUPPORTING_TUE_CAI_TUONG'}),
 Object.freeze({cohort:'docs/engineering/release-preparation/supporting-tue-cai-tuong-context-1/tuong-quan.authored.json',cohortSha256:'13bb10bfc327ceb1a83b1372ecee07bfd76623907c926c2da7ea9d2cae4dc963',units:'docs/knowledge/research/v3-p2-supporting-tue-cai-tuong/tuong-quan-units.json',unitsSha256:'8fbf429cd45780c1bc54126b6db4f8830aa94172493f75caf07f701974c49466',unitIds:Object.freeze([SUPPORTING_TUE_CAI_TUONG_UNIT_IDS[1]]),sourceFamily:'T1_SUPPORTING_TUE_CAI_TUONG'})
]);
export const SUPPORTING_TUE_CAI_TUONG_CONTENT_DIGESTS=Object.freeze({'P2:thai_tue:menh:1':'1c2098be3c9773037a419a9a38a18deba83f779aa0b50935d8090acf8a54e47e','P2:tuong_quan:menh:1':'e28031baaf3fa229661407e06ba11c7ad28ada06c266ba72a73f26ea38849fa4'});
export function deriveSupportingTueCaiTuongRecords(read){
 if(!equal(V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TUE_CAI_TUONG_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TUE_CAI_TUONG_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TUE_CAI_TUONG_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TUE_CAI_TUONG_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Three source-bound table-dependent Mệnh clauses, registered WITHHELD only.
export const V3_SUPPORTING_LUU_PHA_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-luu-pha-context-1/luu-ha.authored.json","cohortSha256":"2fcb56e3bcb2a9012fc9d8e55d6fd48f124d95a3d481bad2dfc2ba355baf8e9d","units":"docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/luu-ha-units.json","unitsSha256":"f8a7631c88483ea4473529e22c5c9317b53dc4ff42c8f566d845054a8e139a0a","sourceFamily":"T1_SUPPORTING_LUU_PHA",unitIds:Object.freeze(["P2:luu_ha:menh:1","P2:luu_ha:menh:2"])}),
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-luu-pha-context-1/pha-toai.authored.json","cohortSha256":"b3a3a0f711091e1b9dfac2ea574a331c134196ddaf5481d061f1ea2d04447b51","units":"docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json","unitsSha256":"864023e946e9cfa29225930e45b18de298be948318b38b9062c0cbbb0de3df30","sourceFamily":"T1_SUPPORTING_LUU_PHA",unitIds:Object.freeze(["P2:pha_toai:menh:1"])})
]);
export const SUPPORTING_LUU_PHA_CONTENT_DIGESTS=Object.freeze({"P2:luu_ha:menh:1":"7347ad93e6bde088611d8dcf1ffe16cb80611e4e7ee73cc5553f06c8efef9b00","P2:luu_ha:menh:2":"a17f4f219f6dccfad0826ecb1aaba3b9466a6a3112c9abfd861c303135014322","P2:pha_toai:menh:1":"1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7"});
/** The three records exactly as first registered (before any successor). */
export function deriveSupportingLuuPhaBaseRecords(read){
 if(!equal(V3_SUPPORTING_LUU_PHA_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_LUU_PHA_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_LUU_PHA_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_LUU_PHA_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_LUU_PHA_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
// Successor registration (supporting-pha-toai-context-2): the withheld base record of P2:pha_toai:menh:1 (never reviewed) is replaced, in
// place and under the same id/token, by the record of its r2 successor encoding (docs/knowledge/research/v3-p2-supporting-pha-toai-r2). The base
// cohort, packet and digest pins above are unchanged and still verified; the base digest must match. The successor is registered WITHHELD: no
// review, approval or release exists for it, and nothing about the base digest transfers.
export const V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS=Object.freeze([Object.freeze({
 cohort:'docs/engineering/release-preparation/supporting-pha-toai-context-2/pha-toai.authored.json',cohortSha256:'bc9664d1d312675ed219b7486360af7f5d97fb7cd93d3393f5439717fcc3f1df',
 units:'docs/knowledge/research/v3-p2-supporting-pha-toai-r2/pha-toai-units-r2.json',unitsSha256:'20c381da6466a2206eda677a643ab3d3b23f5b3099157afd82552512fcc5c0d3',
 sourceFamily:'T1_SUPPORTING_LUU_PHA',unitIds:Object.freeze(['P2:pha_toai:menh:1']),externalSources:true,
 successorOf:Object.freeze({units:'docs/knowledge/research/v3-p2-supporting-luu-ha-pha-toai/pha-toai-units.json',unitsSha256:'864023e946e9cfa29225930e45b18de298be948318b38b9062c0cbbb0de3df30',unitDigest:'e294d4e85b646c17dfa8cd391b4260115c41c9f0e7fef76b384b9922ffbe81d1'}),
 baseDigest:'1ae38750dc0cd3658cd327defa6c4c5a3fe656e7caff7dd2868ceb86d8c53ae7',contentDigest:'6480518a0c0d5bcf80a9d1b1f991927852ba5f15ae3749db63fdffd13c78d2b3'})]);
/** The current Lưu Hà / Phá Toái records: the base records with each registered successor substituted in place. */
export function deriveSupportingLuuPhaRecords(read){
 const records=[...deriveSupportingLuuPhaBaseRecords(read)];
 for(const pin of V3_SUPPORTING_LUU_PHA_SUCCESSOR_REGISTRATIONS){
  const i=records.findIndex(r=>r.definition.unitId===pin.unitIds[0]),found=cohortRecords(read,pin);
  if(pin.unitIds.length!==1||i<0||records[i].contentDigest!==pin.baseDigest||found.length!==1||found[0].definition.unitId!==pin.unitIds[0]||found[0].contentDigest!==pin.contentDigest
   ||found[0].definition.lineage.unit.supersedes?.unitId!==pin.unitIds[0])throw Error('V3_SUPPORTING_SUCCESSOR_IDENTITY');
  records[i]=found[0];
 }
 return records;
}

/**
 * SUPPORTING_TOAN_THU (J2) source family: host-only Toàn Thư quyển 2 supporting-star clauses. At least the SUPPORTING_T1 strictness and the
 * #649 Q&A span checks: every unit is pinned to its exact star, palace, J2 line and palace-section context; the clause and context are exact
 * LF spans of the one pinned J2 file (path and full LF SHA-256 fixed here, never taken from the cohort); a unit may cite only its own
 * TT3-<STAR>-<PALACE> spans (no cross-star citation); the condition is host occupation only and there is no exclusion.
 */
export const V3_TOAN_THU_J2_SOURCE=Object.freeze({path:'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
 fullFileSha256:'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7',sourceId:'ziwei-quanshu-iztro-transcription',editionId:'iztro-juan2-2f00e2ab0c80',
 sourceFamily:'TOAN_THU_J2_IZTRO_TRANSCRIPTION'});
export const V3_TOAN_THU_WAVE3_CELLS=Object.freeze({
 'P2:da_la:phu_mau:1':Object.freeze({starId:'da_la',palace:'phu_mau',line:842,context:Object.freeze([817,850])}),
 'P2:da_la:tat_ach:1':Object.freeze({starId:'da_la',palace:'tat_ach',line:683,context:Object.freeze([663,686])}),
 'P2:linh_tinh:phu_mau:1':Object.freeze({starId:'linh_tinh',palace:'phu_mau',line:844,context:Object.freeze([817,850])})
});
export const V3_TOAN_THU_WAVE3_B_CELLS=Object.freeze({
 'P2:hoa_tinh:phuc_duc:1':Object.freeze({starId:'hoa_tinh',palace:'phuc_duc',line:813,context:Object.freeze([789,816])}),
 'P2:dia_kiep:menh:2':Object.freeze({starId:'dia_kiep',palace:'menh',line:500,context:Object.freeze([498,502]),nativeSex:'female'})
});
export const V3_TOAN_THU_WAVE3_C_CELLS=Object.freeze({
 'P2:loc_ton:dien_trach:1':Object.freeze({starId:'loc_ton',palace:'dien_trach',line:783,context:Object.freeze([765,788])})
});
const TT3_SHARED_REFS=Object.freeze({
 'TT3-MAPPING':Object.freeze({path:'docs/engineering/supporting-campaign/contextual-wave-3/candidates.generated.json',role:'source_mapping'}),
 'TT3-SOURCE-DESCRIPTOR':Object.freeze({path:'docs/knowledge/research/phutinh-sources-wave3/sources.generated.json',role:'source_descriptor'}),
 'TT3-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/toan-thu-wave3-units.json',role:'source_units'})
});
const TT3_SPAN_KEYS=['id','path','startLine','endLine','sha256','fullFileSha256','hashMethod','original','sourceAuthentication','rights','sourceId','editionId','sourceFamily'];
export const tt3CodeOf=(starId,palace)=>`TT3-${starId.toUpperCase()}-${palace.toUpperCase()}`;
export function verifyToanThu3Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_'+fail);};
 const isB=pin?.sourceFamily==='TT_SUPPORTING_WAVE3_B';
 const isC=pin?.sourceFamily==='TT_SUPPORTING_WAVE3_C';
 const cells=isC?V3_TOAN_THU_WAVE3_C_CELLS:isB?V3_TOAN_THU_WAVE3_B_CELLS:V3_TOAN_THU_WAVE3_CELLS;
 const allowedIds=isC?SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS:isB?SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS:SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS;
 const cell=Object.hasOwn(cells,u.unitId)?cells[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!allowedIds.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 const expectedCond=cell.nativeSex?{op:'and',items:[{op:'star_present',target:cell.palace,starId:cell.starId},{op:'native_sex',sex:cell.nativeSex}]}:{op:'star_present',target:cell.palace,starId:cell.starId};
 if(!equal(u.condition,expectedCond)||u.exclusion!==null||u.alternatives.length||u.conventions.length)f('HOST_ONLY');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const line=t.split('\n')[cell.line-1];if(!line||line!==u.clause||sha256Hex(line)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),want=[code+'-CLAUSE',code+'-CONTEXT',...Object.keys(TT3_SHARED_REFS)];
 // Exactly its own spans plus the shared files: no other unit's TT3 span, no other source.
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(TT3_SHARED_REFS,r.id)){const x=TT3_SHARED_REFS[r.id];const expectedPath=r.id==='TT3-UNITS'&&pin?.units?pin.units:x.path;if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==expectedPath||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===code+'-CLAUSE'?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 // Every TT3 span in the cohort belongs to one registered cell and carries that cell's exact lines.
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.hasOwn(TT3_SHARED_REFS,s.id)
  &&!Object.values(cells).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-wave3-context-1/toan-thu-wave3.authored.json","cohortSha256":"90011d403b32ba490fb734ab624fc1c3b71d4bea12f32318aa96ef77a1f6f7e9","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-wave3/toan-thu-wave3-units.json","unitsSha256":"95a473542cba366e6991b1d15a84a484820f8c078d07904fbd1f2ab809896541","sourceFamily":"TT_SUPPORTING_WAVE3",unitIds:SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_WAVE3_CONTENT_DIGESTS=Object.freeze({"P2:da_la:phu_mau:1":"b35090623eee80342491ccd2ee13a31a774f94b575e9693c28da57710796d104","P2:da_la:tat_ach:1":"36904ccc6d14c6a6ffcc83a8d429c79fb0d39d3f6209bb4ea9a8a282a1ad9470","P2:linh_tinh:phu_mau:1":"f0b64a36270bf3f0c0ed9a2b5a2f3575ef33c277ebebc4e61fe838edb5e2146f"});
export function deriveSupportingToanThuWave3Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_WAVE3_CELLS),SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_WAVE3_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_WAVE3_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_SUPPORTING_TOAN_THU_WAVE3_B_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-wave3-context-2/toan-thu-wave3-b.authored.json","cohortSha256":"c2f763e062d672075e6c70d7753b8b59a1c20bf099d5ba9a514e7449bb8df633","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-wave3-b/toan-thu-wave3-units-b.json","unitsSha256":"e9948798bd0db4b1e44e31a0de884f01856c40292f189464831316358b1da0f2","sourceFamily":"TT_SUPPORTING_WAVE3_B",unitIds:SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_WAVE3_B_CONTENT_DIGESTS=Object.freeze({"P2:hoa_tinh:phuc_duc:1":"6fc5884d5f8c165d6e83037b9a4c0b51950bc59dcfec3d2d1fc7542da7412842","P2:dia_kiep:menh:2":"82d4a3f07891057ce6cc92929a03b445cc6fb85bbd37458d0f1e4a0e8192a166"});
export function deriveSupportingToanThuWave3BRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_WAVE3_B_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_WAVE3_B_CELLS),SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_WAVE3_B_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_WAVE3_B_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_SUPPORTING_TOAN_THU_WAVE3_C_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-wave3-context-3/toan-thu-wave3-c.authored.json","cohortSha256":"9c39ad8835480f5507b2e7c58c0c1e570f72cafddf8e0a4c88aea86257d58e92","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-wave3-c/toan-thu-wave3-units-c.json","unitsSha256":"1dead89f20f70d17e9d955583a651eff0f5a300e3e6722534126714d74445a31","sourceFamily":"TT_SUPPORTING_WAVE3_C",unitIds:SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_WAVE3_C_CONTENT_DIGESTS=Object.freeze({"P2:loc_ton:dien_trach:1":"86518ce6ba096fe292b7fb314c170d28e2a03cc6c202cddab6fd538fecbe2e96"});
export function deriveSupportingToanThuWave3CRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_WAVE3_C_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_WAVE3_C_CELLS),SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_WAVE3_C_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_WAVE3_C_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

export const V3_TOAN_THU_SUPCTX_W7_CELLS=Object.freeze({
 'P2:da_la:quan_loc:1':Object.freeze({starId:'da_la',palace:'quan_loc',line:761,context:Object.freeze([737,764]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:huynh_de:1':Object.freeze({starId:'huu_bat',palace:'huynh_de',line:570,context:Object.freeze([553,575]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:phu_mau:1':Object.freeze({starId:'huu_bat',palace:'phu_mau',line:839,context:Object.freeze([817,850]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:phuc_duc:1':Object.freeze({starId:'huu_bat',palace:'phuc_duc',line:808,context:Object.freeze([789,816]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:tat_ach:1':Object.freeze({starId:'huu_bat',palace:'tat_ach',line:681,context:Object.freeze([663,686]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:thien_di:1':Object.freeze({starId:'huu_bat',palace:'thien_di',line:705,context:Object.freeze([687,711]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:huu_bat:tu_tuc:1':Object.freeze({starId:'huu_bat',palace:'tu_tuc',line:624,context:Object.freeze([600,632]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:loc_ton:dien_trach:2':Object.freeze({starId:'loc_ton',palace:'dien_trach',line:783,context:Object.freeze([765,788]),batchRef:'SUPCTX-W7-BATCH-M'}),
 'P2:loc_ton:phu_mau:1':Object.freeze({starId:'loc_ton',palace:'phu_mau',line:840,context:Object.freeze([817,850]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:loc_ton:phuc_duc:1':Object.freeze({starId:'loc_ton',palace:'phuc_duc',line:809,context:Object.freeze([789,816]),batchRef:'SUPCTX-W7-BATCH-A'}),
 'P2:loc_ton:thien_di:1':Object.freeze({starId:'loc_ton',palace:'thien_di',line:706,context:Object.freeze([687,711]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:ta_phu:dien_trach:1':Object.freeze({starId:'ta_phu',palace:'dien_trach',line:782,context:Object.freeze([765,788]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:ta_phu:huynh_de:1':Object.freeze({starId:'ta_phu',palace:'huynh_de',line:569,context:Object.freeze([553,575]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:ta_phu:phu_mau:1':Object.freeze({starId:'ta_phu',palace:'phu_mau',line:838,context:Object.freeze([817,850]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:ta_phu:tat_ach:1':Object.freeze({starId:'ta_phu',palace:'tat_ach',line:680,context:Object.freeze([663,686]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:ta_phu:thien_di:1':Object.freeze({starId:'ta_phu',palace:'thien_di',line:704,context:Object.freeze([687,711]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:van_khuc:thien_di:1':Object.freeze({starId:'van_khuc',palace:'thien_di',line:703,context:Object.freeze([687,711]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:van_xuong:tat_ach:1':Object.freeze({starId:'van_xuong',palace:'tat_ach',line:678,context:Object.freeze([663,686]),batchRef:'SUPCTX-W7-BATCH-B'}),
 'P2:van_xuong:thien_di:1':Object.freeze({starId:'van_xuong',palace:'thien_di',line:702,context:Object.freeze([687,711]),batchRef:'SUPCTX-W7-BATCH-B'})
});
const SUPCTX_W7_SHARED_REFS=Object.freeze({
 'SUPCTX-W7-BATCH-A':Object.freeze({path:'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',role:'source_mapping'}),
 'SUPCTX-W7-BATCH-B':Object.freeze({path:'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',role:'source_mapping'}),
 'SUPCTX-W7-BATCH-M':Object.freeze({path:'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',role:'source_mapping'}),
 'SUPCTX-W7-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-supctx-w7/toan-thu-supctx-w7-units.json',role:'source_units'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuSupCtxW7Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_SUPCTX_W7_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_SUPCTX_W7_CELLS,u.unitId)?V3_TOAN_THU_SUPCTX_W7_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!b.startsWith('MDC-SUPCTX/1#')))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const line=t.split('\n')[cell.line-1];if(!line||line!==u.clause||sha256Hex(line)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),want=[code+'-CLAUSE',code+'-CONTEXT',cell.batchRef,'SUPCTX-W7-UNITS','DECISION-RECORD:SUPCTX'];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(SUPCTX_W7_SHARED_REFS,r.id)){const x=SUPCTX_W7_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===code+'-CLAUSE'?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_SUPCTX_W7_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-supctx-w7-context-1/toan-thu-supctx-w7.authored.json","cohortSha256":"104f012d9bef378273214f273f8ab59e36d078133ca164152543ec6a2da5857f","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-supctx-w7/toan-thu-supctx-w7-units.json","unitsSha256":"51106ed6bcbd7c83cb41f78fcadd707f199c29b27435b7a8c57d6e1f25f6caba","sourceFamily":"TT_SUPPORTING_SUPCTX_W7",unitIds:SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_SUPCTX_W7_CONTENT_DIGESTS=Object.freeze({"P2:da_la:quan_loc:1":"255c5c1da3b71b2b3a8117dd2a77c77dce31ef758bb59e9edf01a57d7cd49fc3","P2:huu_bat:huynh_de:1":"2333bbf1eaab4473ade2bd6fa9c0966984b6417f6dd04b5c8c355142f95d529c","P2:huu_bat:phu_mau:1":"82df6d1eaa228aff9d4dd7e75ffc5d122cc8fd9b88eba96803b3075b4a4890b5","P2:huu_bat:phuc_duc:1":"154a31cd6192487a503ab763ff97570bde039e9e1e0437562ad6dc4156b9f037","P2:huu_bat:tat_ach:1":"6acc535932e6ac83c318604ba3d51c900e11ee43a95c13c0936226692af23a4f","P2:huu_bat:thien_di:1":"0a1b2a171941383fb2bade06107c409b4b5d8d678821be9afac7cb4c503eb79a","P2:huu_bat:tu_tuc:1":"cf994f1d8cb697e3f6bced9936444e1e3e8c7f67fca47cb7454a17e13bd67f8d","P2:loc_ton:dien_trach:2":"94eaa05146f78f6667d03e9d498d3b1cc274715b489edbd6c8e15c2c636bd9b1","P2:loc_ton:phu_mau:1":"bb687a1ee0d40000093c5f0b5d063a62aa45f385c075658043d2a159fc291fb5","P2:loc_ton:phuc_duc:1":"29c3f53f97cf6179183f92b381edf41ab3558b4eaa4783e81ca598ded4b09f2d","P2:loc_ton:thien_di:1":"548610ff40ec2433a4f5b477e6020ffd9e5879d98097352db54e98328008b0ba","P2:ta_phu:dien_trach:1":"99172f628d1b104cbff294d2d893fc09375cec0e65da068178263d0de39711e0","P2:ta_phu:huynh_de:1":"8373897e2cbe685e53baf3a3e5e3a64619837b8e81fc6d91cbdbb09c1b098128","P2:ta_phu:phu_mau:1":"d77d2add54f320d7aa7a626b1a034513b7e2416213cfa7a05ae1b449dae2f34b","P2:ta_phu:tat_ach:1":"78153517d28b447572f8e625f217831f7cece1d92e4c61dde1c42d8cb9d35eb0","P2:ta_phu:thien_di:1":"1791185944f19db044f4798fe66485f703da7ca953ea45bc3951c6eec5ce0863","P2:van_khuc:thien_di:1":"f01556f16900fb32121709094d39bd140f60d4311e5b6b0e2ef51306419d48c3","P2:van_xuong:tat_ach:1":"354d45ee02d548c4175ea0db02e08047c78a0f0e8f6f554e0b4da397bde8f024","P2:van_xuong:thien_di:1":"ecfda13b5a46762b85f6b313896d8c9f5c93b58543685e6103ec6563836cdd4c"});
export function deriveSupportingToanThuSupCtxW7Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_SUPCTX_W7_CELLS),SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_SUPCTX_W7_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_TIER1_W26_CELLS=Object.freeze({
 'P2:da_la:menh:1':Object.freeze({starId:'da_la',palace:'menh',line:472,context:Object.freeze([466,477]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:kinh_duong:dien_trach:1':Object.freeze({starId:'kinh_duong',palace:'dien_trach',line:784,context:Object.freeze([765,788]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:kinh_duong:no_boc:1':Object.freeze({starId:'kinh_duong',palace:'no_boc',line:732,context:Object.freeze([712,736]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:kinh_duong:quan_loc:1':Object.freeze({starId:'kinh_duong',palace:'quan_loc',line:760,context:Object.freeze([737,764]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:kinh_duong:tai_bach:1':Object.freeze({starId:'kinh_duong',palace:'tai_bach',line:657,context:Object.freeze([633,662]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:van_khuc:phu_mau:1':Object.freeze({starId:'van_khuc',palace:'phu_mau',line:837,context:Object.freeze([817,850]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:da_la:dien_trach:1':Object.freeze({starId:'da_la',palace:'dien_trach',line:785,context:Object.freeze([765,788]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:hoa_tinh:dien_trach:1':Object.freeze({starId:'hoa_tinh',palace:'dien_trach',line:786,context:Object.freeze([765,788]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:hoa_tinh:phu_mau:1':Object.freeze({starId:'hoa_tinh',palace:'phu_mau',line:843,context:Object.freeze([817,850]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:hoa_tinh:thien_di:1':Object.freeze({starId:'hoa_tinh',palace:'thien_di',line:709,context:Object.freeze([687,711]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:kinh_duong:tat_ach:1':Object.freeze({starId:'kinh_duong',palace:'tat_ach',line:684,context:Object.freeze([663,686]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:linh_tinh:phuc_duc:1':Object.freeze({starId:'linh_tinh',palace:'phuc_duc',line:814,context:Object.freeze([789,816]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:loc_ton:quan_loc:1':Object.freeze({starId:'loc_ton',palace:'quan_loc',line:759,context:Object.freeze([737,764]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:loc_ton:tat_ach:1':Object.freeze({starId:'loc_ton',palace:'tat_ach',line:682,context:Object.freeze([663,686]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:da_la:no_boc:1':Object.freeze({starId:'da_la',palace:'no_boc',line:733,context:Object.freeze([712,736]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:da_la:thien_di:1':Object.freeze({starId:'da_la',palace:'thien_di',line:708,context:Object.freeze([687,711]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:loc_ton:tu_tuc:1':Object.freeze({starId:'loc_ton',palace:'tu_tuc',line:627,context:Object.freeze([600,632]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:van_xuong:dien_trach:1':Object.freeze({starId:'van_xuong',palace:'dien_trach',line:780,context:Object.freeze([765,788]),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:van_khuc:huynh_de:1':Object.freeze({starId:'van_khuc',palace:'huynh_de',line:568,context:Object.freeze([553,575]),cohostStarIds:Object.freeze(['van_xuong']),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:van_xuong:huynh_de:1':Object.freeze({starId:'van_xuong',palace:'huynh_de',line:568,context:Object.freeze([553,575]),cohostStarIds:Object.freeze(['van_khuc']),batchRef:'TIER1-W26-PURE-J2-V2'}),
 'P2:da_la:phuc_duc:1':Object.freeze({starId:'da_la',palace:'phuc_duc',line:812,context:Object.freeze([789,816]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:phuc_duc:2':Object.freeze({starId:'da_la',palace:'phuc_duc',line:812,context:Object.freeze([789,816]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:phuc_duc:3':Object.freeze({starId:'da_la',palace:'phuc_duc',line:812,context:Object.freeze([789,816]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:phuc_duc:4':Object.freeze({starId:'da_la',palace:'phuc_duc',line:812,context:Object.freeze([789,816]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:kinh_duong:thien_di:1':Object.freeze({starId:'kinh_duong',palace:'thien_di',line:707,context:Object.freeze([687,711]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:kinh_duong:thien_di:2':Object.freeze({starId:'kinh_duong',palace:'thien_di',line:707,context:Object.freeze([687,711]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:kinh_duong:thien_di:3':Object.freeze({starId:'kinh_duong',palace:'thien_di',line:707,context:Object.freeze([687,711]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:van_khuc:no_boc:1':Object.freeze({starId:'van_khuc',palace:'no_boc',line:728,context:Object.freeze([712,736]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:van_khuc:no_boc:2':Object.freeze({starId:'van_khuc',palace:'no_boc',line:728,context:Object.freeze([712,736]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:van_khuc:no_boc:3':Object.freeze({starId:'van_khuc',palace:'no_boc',line:728,context:Object.freeze([712,736]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:tai_bach:1':Object.freeze({starId:'da_la',palace:'tai_bach',line:658,context:Object.freeze([633,662]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:tai_bach:2':Object.freeze({starId:'da_la',palace:'tai_bach',line:658,context:Object.freeze([633,662]),batchRef:'TIER1-W26-SPLIT-V1'}),
 'P2:da_la:tai_bach:3':Object.freeze({starId:'da_la',palace:'tai_bach',line:658,context:Object.freeze([633,662]),batchRef:'TIER1-W26-SPLIT-V1'})
});
const TIER1_W26_SHARED_REFS=Object.freeze({
 'TIER1-W26-PURE-J2-V2':Object.freeze({path:'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',role:'source_mapping'}),
 'TIER1-W26-SPLIT-V1':Object.freeze({path:'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',role:'source_mapping'}),
 'TIER1-W26-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-tier1-w26/toan-thu-tier1-w26-units.json',role:'source_units'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPGRP':Object.freeze({path:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
const TIER1_W26_DECISION_REF=b=>b.startsWith('MDC-SUPBR/1#')?'DECISION-RECORD:SUPBR':b.startsWith('MDC-SUPCTX/1#')?'DECISION-RECORD:SUPCTX':b.startsWith('MDC-SUPGRP/1#')?'DECISION-RECORD:SUPGRP':b.startsWith('MDC-SUPSET/1#')?'DECISION-RECORD:SUPSET':null;
export function verifyToanThuTier1W26Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_TIER1_W26_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_TIER1_W26_CELLS,u.unitId)?V3_TOAN_THU_TIER1_W26_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!TIER1_W26_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const line=t.split('\n')[cell.line-1];if(!line||line!==u.clause||sha256Hex(line)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),decIds=[...new Set(u.blockers.map(TIER1_W26_DECISION_REF))];
 const want=[code+'-CLAUSE',code+'-CONTEXT',cell.batchRef,'TIER1-W26-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(TIER1_W26_SHARED_REFS,r.id)){const x=TIER1_W26_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===code+'-CLAUSE'?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_TIER1_W26_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-tier1-w26-context-1/toan-thu-tier1-w26.authored.json","cohortSha256":"a6521bf87d70b315f3d0ec38b2976778aa17b3e5daf48c472fb1b0f5ef5ffca5","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-tier1-w26/toan-thu-tier1-w26-units.json","unitsSha256":"c5195692b5b18455ca58af4acb838f177bf5e993bc555c3b8debb8b1beaf3849","sourceFamily":"TT_SUPPORTING_TIER1_W26",unitIds:SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_TIER1_W26_CONTENT_DIGESTS=Object.freeze({"P2:da_la:menh:1":"8956a16944a3e0fa753f2cd4781285a5f54c30fe20d49380039a53988c6bdd9b","P2:kinh_duong:dien_trach:1":"4ebda751981b0da994b1e4cb75901b19023ae7af73184d3917122473617af6b4","P2:kinh_duong:no_boc:1":"ffce114245ae2ca4cf9c38d51f7fae5a3c7f6a8843c074a2a89133b2261536a3","P2:kinh_duong:quan_loc:1":"640e00dae38a18ae2526298eda6cbf29633b5d3a5b7332defef0e3213905216d","P2:kinh_duong:tai_bach:1":"518894af0707eecd3ee3b006d2aedc793225ce789c4c208d15c7d9d64814d1b9","P2:van_khuc:phu_mau:1":"a5189e4eb02b79e382c98c9f29f3bc66d410e5845262152687128a1f2152da9c","P2:da_la:dien_trach:1":"c67c68785bddc920795a9db70508bd8ebdb29612989993432258094c9c3717ec","P2:hoa_tinh:dien_trach:1":"a16d4203ed1b84330c3e7f9209eb6278beb0c7813459153a6bb0bb02c26017b7","P2:hoa_tinh:phu_mau:1":"0ac822abf5fffadf673955b9e16ef82e808ae981b11b6d2d8aaa0a7591be8c8d","P2:hoa_tinh:thien_di:1":"9b9ee9cb9626c84129886d38b7fa02fd80bf43d1473efd59742e2b8286e7c731","P2:kinh_duong:tat_ach:1":"4050abf4ede419ca986f077c4ca42a736e05f56eaaadde0167eed4e21ef88b48","P2:linh_tinh:phuc_duc:1":"f9da2651c6d14f734d9d243fae445395d22e0e07085123f5272f76d7a0c03d65","P2:loc_ton:quan_loc:1":"102177cf885559d604b322ad812a8580710f74a2b4c94ad886897441267446bf","P2:loc_ton:tat_ach:1":"32337e442c9343b24f0fea876080ee5d5fa0a36ab26111a7aee472cf76dcdcd5","P2:da_la:no_boc:1":"ca7cce94a2b41c4dfd5fec5cebf600425552b12a48d82aa397cf8d063dbb2050","P2:da_la:thien_di:1":"b3f5ba81f957673de429180bc5ec6ab5d2068d21f1b7ae025f70156292d746b2","P2:loc_ton:tu_tuc:1":"ceeee9c1f6b6d78d3b20deab9d07bd8e9a62c21f4560fc19a9bfcf2304292e73","P2:van_xuong:dien_trach:1":"85191e027708eac85688de5cb817e7921d5c63c088b4d7bf4a6e453a9b2d7205","P2:van_khuc:huynh_de:1":"8f1b1a689e2759c2a1e51ca469d24c045e91c258f647917bf3631fff92bbd528","P2:van_xuong:huynh_de:1":"876f18d7869150b0976fa4c66f7327cf63eb1c683cd8f86912fbcc294807db0e","P2:da_la:phuc_duc:1":"4fe9f0652ab79697b8d1fc052dce27b34411218df9b5e8af756260c4485c48de","P2:da_la:phuc_duc:2":"e11506ec324a979d83fb03909ef9ec8353df1763a508c4457170f2396087e352","P2:da_la:phuc_duc:3":"978daf93844e53b0442f87a243596db6f9975ff6ec4c75fa8208682e4e47e64e","P2:da_la:phuc_duc:4":"32a0699359560fd391153da76d45063c3988eeac1b0c825c6821a7b07b70a038","P2:kinh_duong:thien_di:1":"9056ef307d4f1bddd0b163520da42e9cd929b6983b163e976b2f36109ba08406","P2:kinh_duong:thien_di:2":"c4b2037b0caf544fbe94cd48fcf100b0c2f5d7b353b85ec27c5af9cf86519b85","P2:kinh_duong:thien_di:3":"ce16626fe8b0db003fb623323f7c8bf9f30b0d66ad0009b91b6f265610b1d03d","P2:van_khuc:no_boc:1":"59b4ceb9aa8917ebff7b1351d70a6620a48b5dabe53d398a1b6cebf9fe6b45ca","P2:van_khuc:no_boc:2":"4ff7f39e855e019ffa11afb2d619e14c2847c92600088000658b4dfad9688ab3","P2:van_khuc:no_boc:3":"714174e519e212cbfaad99e6a883a78ecd5f9bcdca6a116ffc0ff426e627f371","P2:da_la:tai_bach:1":"3d5a2c86e0113f2780e50deb5fff3be730d95bc5d119cd900f7a386cd2aa5ebd","P2:da_la:tai_bach:2":"837d657a3c4a35ec54f98deea702a1ab7686bf0155b0916b7b1dea099fb053b1","P2:da_la:tai_bach:3":"50810c73d2a11fb1a213b7de6c346e254237116438a6275f455546904c6e4fc3"});
export function deriveSupportingToanThuTier1W26Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_TIER1_W26_CELLS),SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_TIER1_W26_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_S004_CELLS=Object.freeze({
 'P2:dia_khong:tat_ach:1':Object.freeze({starId:'dia_khong',palace:'tat_ach',line:665,context:Object.freeze([663,686]),cohostStarIds:Object.freeze(['dia_kiep','tu_vi'])}),
 'P2:dia_kiep:tat_ach:1':Object.freeze({starId:'dia_kiep',palace:'tat_ach',line:665,context:Object.freeze([663,686]),cohostStarIds:Object.freeze(['dia_khong','tu_vi'])}),
 'P2:dia_khong:no_boc:1':Object.freeze({starId:'dia_khong',palace:'no_boc',line:713,context:Object.freeze([712,736]),cohostStarIds:Object.freeze(['dia_kiep','tu_vi'])}),
 'P2:dia_kiep:no_boc:1':Object.freeze({starId:'dia_kiep',palace:'no_boc',line:713,context:Object.freeze([712,736]),cohostStarIds:Object.freeze(['dia_khong','tu_vi'])}),
 'P2:dia_khong:quan_loc:1':Object.freeze({starId:'dia_khong',palace:'quan_loc',line:745,context:Object.freeze([737,764]),cohostStarIds:Object.freeze(['dia_kiep','thien_phu'])}),
 'P2:dia_kiep:quan_loc:1':Object.freeze({starId:'dia_kiep',palace:'quan_loc',line:745,context:Object.freeze([737,764]),cohostStarIds:Object.freeze(['dia_khong','thien_phu'])}),
 'P2:dia_khong:huynh_de:1':Object.freeze({starId:'dia_khong',palace:'huynh_de',line:554,context:Object.freeze([553,575]),cohostStarIds:Object.freeze(['dia_kiep','tu_vi'])}),
 'P2:dia_kiep:huynh_de:1':Object.freeze({starId:'dia_kiep',palace:'huynh_de',line:554,context:Object.freeze([553,575]),cohostStarIds:Object.freeze(['dia_khong','tu_vi'])}),
 'P2:dia_khong:thien_di:1':Object.freeze({starId:'dia_khong',palace:'thien_di',line:688,context:Object.freeze([687,711]),cohostStarIds:Object.freeze(['dia_kiep','tu_vi'])}),
 'P2:dia_kiep:thien_di:1':Object.freeze({starId:'dia_kiep',palace:'thien_di',line:688,context:Object.freeze([687,711]),cohostStarIds:Object.freeze(['dia_khong','tu_vi'])}),
 'P2:dia_khong:dien_trach:1':Object.freeze({starId:'dia_khong',palace:'dien_trach',line:766,context:Object.freeze([765,788]),cohostStarIds:Object.freeze(['dia_kiep','tu_vi'])}),
 'P2:dia_kiep:dien_trach:1':Object.freeze({starId:'dia_kiep',palace:'dien_trach',line:766,context:Object.freeze([765,788]),cohostStarIds:Object.freeze(['dia_khong','tu_vi'])}),
 'P2:dai_hao:dien_trach:1':Object.freeze({starId:'dai_hao',palace:'dien_trach',line:769,context:Object.freeze([765,788]),cohostStarIds:Object.freeze(['vu_khuc','pha_quan'])}),
 'P2:tieu_hao:dien_trach:1':Object.freeze({starId:'tieu_hao',palace:'dien_trach',line:779,context:Object.freeze([765,788]),cohostStarIds:Object.freeze(['pha_quan'])}),
 'P2:dai_hao:phu_the:1':Object.freeze({starId:'dai_hao',palace:'phu_the',line:579,endLine:580,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(['thai_duong'])}),
 'P2:tieu_hao:phu_the:1':Object.freeze({starId:'tieu_hao',palace:'phu_the',line:579,endLine:580,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(['thai_duong'])}),
 'P2:dai_hao:phuc_duc:1':Object.freeze({starId:'dai_hao',palace:'phuc_duc',line:798,context:Object.freeze([789,816]),cohostStarIds:Object.freeze(['thien_phu'])}),
 'P2:tieu_hao:phuc_duc:1':Object.freeze({starId:'tieu_hao',palace:'phuc_duc',line:798,context:Object.freeze([789,816]),cohostStarIds:Object.freeze(['thien_phu'])}),
 'P2:dai_hao:tai_bach:1':Object.freeze({starId:'dai_hao',palace:'tai_bach',line:641,endLine:642,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['liem_trinh','dia_kiep','thien_khong','dia_khong'])}),
 'P2:tieu_hao:tai_bach:1':Object.freeze({starId:'tieu_hao',palace:'tai_bach',line:641,endLine:642,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['liem_trinh','dia_kiep','thien_khong','dia_khong'])}),
 'P2:kinh_duong:phu_the:1':Object.freeze({starId:'kinh_duong',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:kinh_duong:phu_the:2':Object.freeze({starId:'kinh_duong',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:kinh_duong:phu_the:3':Object.freeze({starId:'kinh_duong',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:da_la:phu_the:1':Object.freeze({starId:'da_la',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:da_la:phu_the:2':Object.freeze({starId:'da_la',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:da_la:phu_the:3':Object.freeze({starId:'da_la',palace:'phu_the',line:596,context:Object.freeze([576,599])}),
 'P2:kinh_duong:phuc_duc:1':Object.freeze({starId:'kinh_duong',palace:'phuc_duc',line:811,context:Object.freeze([789,816])}),
 'P2:kinh_duong:phuc_duc:2':Object.freeze({starId:'kinh_duong',palace:'phuc_duc',line:811,context:Object.freeze([789,816])}),
 'P2:kinh_duong:phuc_duc:3':Object.freeze({starId:'kinh_duong',palace:'phuc_duc',line:811,context:Object.freeze([789,816])}),
 'P2:kinh_duong:phuc_duc:4':Object.freeze({starId:'kinh_duong',palace:'phuc_duc',line:811,context:Object.freeze([789,816])}),
 'P2:linh_tinh:thien_di:1':Object.freeze({starId:'linh_tinh',palace:'thien_di',line:710,context:Object.freeze([687,711])}),
 'P2:linh_tinh:thien_di:2':Object.freeze({starId:'linh_tinh',palace:'thien_di',line:710,context:Object.freeze([687,711])}),
 'P2:huu_bat:no_boc:1':Object.freeze({starId:'huu_bat',palace:'no_boc',line:730,context:Object.freeze([712,736])}),
 'P2:loc_ton:no_boc:1':Object.freeze({starId:'loc_ton',palace:'no_boc',line:731,context:Object.freeze([712,736])}),
 'P2:loc_ton:tai_bach:1':Object.freeze({starId:'loc_ton',palace:'tai_bach',line:656,context:Object.freeze([633,662])}),
 'P2:ta_phu:tai_bach:1':Object.freeze({starId:'ta_phu',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['huu_bat'])}),
 'P2:ta_phu:tai_bach:2':Object.freeze({starId:'ta_phu',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['huu_bat'])}),
 'P2:huu_bat:tai_bach:1':Object.freeze({starId:'huu_bat',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['ta_phu'])}),
 'P2:huu_bat:tai_bach:2':Object.freeze({starId:'huu_bat',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['ta_phu'])}),
 'P2:van_khuc:quan_loc:1':Object.freeze({starId:'van_khuc',palace:'quan_loc',line:756,context:Object.freeze([737,764])}),
 'P2:van_khuc:quan_loc:2':Object.freeze({starId:'van_khuc',palace:'quan_loc',line:756,context:Object.freeze([737,764])})
});
const EXPLICIT_S004_SHARED_REFS=Object.freeze({
 'EXPLICIT-S004-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-s004/explicit-units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SPEC-AUX-VAR':Object.freeze({path:'docs/planning/adoption/v2/SPEC-AUX-VAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPGRP':Object.freeze({path:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
const EXPLICIT_S004_DECISION_REF=b=>b.startsWith('MDC-COSTAR/1#')?'DECISION-RECORD:SUP-COSTAR':b.startsWith('MDC-D3/1#')?'DECISION-RECORD:M3-D3':b.startsWith('MDC-P2-HAO/1#')?'DECISION-RECORD:P2-HAO':b.startsWith('MDC-P2SETS/1#')?'DECISION-RECORD:P2-SETS':b.startsWith('MDC-SPEC-AUX-VAR/1#')?'DECISION-RECORD:SPEC-AUX-VAR':TIER1_W26_DECISION_REF(b);
export function verifyToanThuExplicitS004Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_S004_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_S004_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_S004_DECISION_REF(b)))f('SCOPE');
 const cellEnd=cell.endLine??cell.line;
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cellEnd||cellEnd<cell.line||cellEnd-cell.line>=16)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n').slice(cell.line-1,cellEnd).join('\n');if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),decIds=[...new Set(u.blockers.map(EXPLICIT_S004_DECISION_REF))];
 const want=[code+'-CLAUSE',code+'-CONTEXT','EXPLICIT-S004-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_S004_SHARED_REFS,r.id)){const x=EXPLICIT_S004_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===code+'-CLAUSE'?[cell.line,cellEnd]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_S004_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-CLAUSE'&&s.startLine===x.line&&s.endLine===(x.endLine??x.line)||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-explicit-s004-context-1/explicit.authored.json","cohortSha256":"a98562fca5a512b0e8f66a1e275278823ead4668dcf9e3ee38e7beb471426a7d","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-s004/explicit-units.json","unitsSha256":"68c1a097506eb6f8f73df198db5a4fd8d47429a7ea5d2ba253184b8807e41199","sourceFamily":"TT_SUPPORTING_EXPLICIT_S004",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_S004_CONTENT_DIGESTS=Object.freeze({"P2:dia_khong:tat_ach:1":"c86800d7ab84fe848b6de0cf1dde936845d207ac293eb3d674b55390d73cf6a9","P2:dia_kiep:tat_ach:1":"d40e73e52eefef4984339b8461b995f106dec4897339f04e7217e745ae2dba88","P2:dia_khong:no_boc:1":"937bc698b3eb1d9f03f6caf1491b36840079fb6ed6b235b20907b5dd9f6861d6","P2:dia_kiep:no_boc:1":"5604882757d170d247b1bde845daf1b45c06cdf09951f5b0390294c80de35902","P2:dia_khong:quan_loc:1":"d6f177f1616a0f554075cc58d64a0f1f7fad7b6604238398d5d628292044fc83","P2:dia_kiep:quan_loc:1":"4114c99dc6ecc654f2ea20509996575c07f09664f1af622dfd21f0a48cd3a3f8","P2:dia_khong:huynh_de:1":"c6626c2136b266b9917d2b81e83842f00cc0c72d8751e1453169ee9ab71213e0","P2:dia_kiep:huynh_de:1":"26c94d603f7ceab691744d3202d3e3de1b5a3ab377280db4d0571dd88eccc049","P2:dia_khong:thien_di:1":"4234bfce2d6cc87e26abfa461000a577ca3736eb8c5966160a1527925d985181","P2:dia_kiep:thien_di:1":"5f32d620d40339946072d226a0ac6b7bffb053b00abed01e44d841d8f0caccd6","P2:dia_khong:dien_trach:1":"81b607ab0a1da05c3ce9550210d36774f1582a41fae4c3649a301f21b49a2d69","P2:dia_kiep:dien_trach:1":"b10820a4f43c3356f02c71ab2dfab9e17af6354d6162d2c019463ae231b8344b","P2:dai_hao:dien_trach:1":"5f115ffdc59bdb57882efe905a63a8b88035a7f644ddd2d0a895747a92fc7354","P2:tieu_hao:dien_trach:1":"92facefcf8726ca03b8667f8005c577c6dd1b86708497d1dd997a945b2ec1128","P2:dai_hao:phu_the:1":"073a8ae78cd9ea6ea8e10338a00e526ace343cb947fc0ee9e79c27ce585da46f","P2:tieu_hao:phu_the:1":"9f0a751c51e7e2852a6bac6ca1991615eb5a4b7aac913dd98210315d72d7d303","P2:dai_hao:phuc_duc:1":"06fbffb3f2702e1b8aabc8cff5afb45afb6921266ff19d576a72229179364584","P2:tieu_hao:phuc_duc:1":"b82cc7ae915213d2e96ff45e37d4c46091ff8ac00e4203e57227888693a8922e","P2:dai_hao:tai_bach:1":"e98442594f06b8d4b3cf8e7f4957c0124421c724a07fc901100a6de3a8dbe4b3","P2:tieu_hao:tai_bach:1":"091b4cfc4658f6b4b059c25679c7227f9b948eea16aaa26d5fb53c1907124b74","P2:kinh_duong:phu_the:1":"e6f7812463cfdee3097006df7ad6ef614406d8ee3b3289efbf09a9cb35d73d59","P2:kinh_duong:phu_the:2":"12058b0929fb6f4c25cc584dc8a68fd90d914b4b78e21a07692ed85433f845b9","P2:kinh_duong:phu_the:3":"80c0521f227173c293912c88ab8839151359acc75f7acc1abea4793ae86e5e09","P2:da_la:phu_the:1":"78523d53b0136c1a311fcbbb3401358e911fea8f7f3a257379d369886adc986d","P2:da_la:phu_the:2":"58af3059422bb35d6b1ec1d9c438f4ec06b0e22fd3774b70cbd7239c57bc24c4","P2:da_la:phu_the:3":"58657e0ed0faefbdaa281098fc5484cdd9b7146413f20d232fd2f89c7992daf5","P2:kinh_duong:phuc_duc:1":"16bd3c7aa1487c389d7ff40b28cfd5729a38a11abd5c1bd0079d9a16add85713","P2:kinh_duong:phuc_duc:2":"177690a7a3bdc5864c77d1da7610dbf2ac9a19298aeecc7e49d941416231e6a7","P2:kinh_duong:phuc_duc:3":"ec99d8b0a12f0ffb1aa7cc24ea11d9141f528ba27a24c64bef24b263b6f188de","P2:kinh_duong:phuc_duc:4":"9244a41f14b75173031c26671bb2ca493b5c0ab010b2e3766d127d3bc5354b5b","P2:linh_tinh:thien_di:1":"2951476be162a3a94c8d98bdd382ac90bbdf7fcf73e1439aee59fdc2b16630b9","P2:linh_tinh:thien_di:2":"c3e549550c13bbfb896240d3224fabb176bf25a57ec00b5b8752cc2a7fe4a667","P2:huu_bat:no_boc:1":"1fa45839b4b2ac95fc4d97372e2042ef32e0f763a95cbf1487932c2031871a59","P2:loc_ton:no_boc:1":"f053567dc0a74c71d76d969f3842421bafe97de7e172ad1eb7e8a82aa2085b2b","P2:loc_ton:tai_bach:1":"a7567dd9ed0d223fa8be6cdcf57f837c620185da4ce5ecfe15589c1b8be594fb","P2:ta_phu:tai_bach:1":"0fb05523a32138117093c5bf7bc35313ff15808630c042cc60c77d96ec2fac8a","P2:ta_phu:tai_bach:2":"6a3e8c07a5aed2cd8c9a2893859894c89a6ce663fdb6a5b1079bdfd32395cd1c","P2:huu_bat:tai_bach:1":"232878c375f1855a5279007b3cdf9fdb4f41478fd3802350436282cf3715a72d","P2:huu_bat:tai_bach:2":"8a2b7ed8ec082c5a71edb838bc48f0b095250e519a6fff517b941b152a9062da","P2:van_khuc:quan_loc:1":"564e395b1294a1ee1f2833de5717e74d67e421d175426ee92c875d28a00eb893","P2:van_khuc:quan_loc:2":"ab7ab8b00cda8313b41dc33d4409fa5fcbfa76b342e514f6484e2869b9691105"});
export function deriveSupportingToanThuExplicitS004Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_S004_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_S004_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_S004_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_EXP23_CELLS=Object.freeze({
 "P2:hoa_tinh:no_boc:2":Object.freeze({starId:"hoa_tinh",palace:"no_boc",line:734,context:Object.freeze([712,736])}),
 "P2:hoa_tinh:tai_bach:2":Object.freeze({starId:"hoa_tinh",palace:"tai_bach",line:659,context:Object.freeze([633,662])}),
 "P2:hoa_tinh:tai_bach:3":Object.freeze({starId:"hoa_tinh",palace:"tai_bach",line:659,context:Object.freeze([633,662])}),
 "P2:hoa_tinh:tu_tuc:2":Object.freeze({starId:"hoa_tinh",palace:"tu_tuc",line:629,context:Object.freeze([600,632])}),
 "P2:hoa_tinh:huynh_de:2":Object.freeze({starId:"hoa_tinh",palace:"huynh_de",line:573,context:Object.freeze([553,575])}),
 "P2:hoa_tinh:quan_loc:2":Object.freeze({starId:"hoa_tinh",palace:"quan_loc",line:762,context:Object.freeze([737,764])}),
 "P2:linh_tinh:dien_trach:2":Object.freeze({starId:"linh_tinh",palace:"dien_trach",line:787,context:Object.freeze([765,788])}),
 "P2:linh_tinh:dien_trach:3":Object.freeze({starId:"linh_tinh",palace:"dien_trach",line:787,context:Object.freeze([765,788])}),
 "P2:linh_tinh:no_boc:2":Object.freeze({starId:"linh_tinh",palace:"no_boc",line:735,context:Object.freeze([712,736])}),
 "P2:linh_tinh:no_boc:3":Object.freeze({starId:"linh_tinh",palace:"no_boc",line:735,context:Object.freeze([712,736])}),
 "P2:linh_tinh:quan_loc:2":Object.freeze({starId:"linh_tinh",palace:"quan_loc",line:763,context:Object.freeze([737,764])}),
 "P2:linh_tinh:tu_tuc:2":Object.freeze({starId:"linh_tinh",palace:"tu_tuc",line:630,context:Object.freeze([600,632])}),
 "P2:linh_tinh:huynh_de:2":Object.freeze({starId:"linh_tinh",palace:"huynh_de",line:574,context:Object.freeze([553,575])}),
 "P2:ta_phu:quan_loc:2":Object.freeze({starId:"ta_phu",palace:"quan_loc",line:757,context:Object.freeze([737,764])}),
 "P2:ta_phu:quan_loc:3":Object.freeze({starId:"ta_phu",palace:"quan_loc",line:757,context:Object.freeze([737,764])}),
 "P2:ta_phu:phuc_duc:2":Object.freeze({starId:"ta_phu",palace:"phuc_duc",line:807,context:Object.freeze([789,816])}),
 "P2:ta_phu:tu_tuc:3":Object.freeze({starId:"ta_phu",palace:"tu_tuc",line:623,context:Object.freeze([600,632]),cohostStarIds:Object.freeze(["tu_vi","thien_phu"])}),
 "P2:van_xuong:no_boc:2":Object.freeze({starId:"van_xuong",palace:"no_boc",line:727,context:Object.freeze([712,736])}),
 "P2:van_xuong:phu_mau:2":Object.freeze({starId:"van_xuong",palace:"phu_mau",line:836,context:Object.freeze([817,846])}),
 "P2:van_xuong:phu_the:2":Object.freeze({starId:"van_xuong",palace:"phu_the",line:592,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(["thien_co","thai_am"])}),
 "P2:van_xuong:phu_the:3":Object.freeze({starId:"van_xuong",palace:"phu_the",line:592,context:Object.freeze([576,599])}),
 "P2:van_xuong:quan_loc:2":Object.freeze({starId:"van_xuong",palace:"quan_loc",line:755,context:Object.freeze([737,764]),cohostStarIds:Object.freeze(["thien_phu","van_khuc"])}),
 "P2:van_xuong:tai_bach:2":Object.freeze({starId:"van_xuong",palace:"tai_bach",line:653,context:Object.freeze([633,662])}),
 "P2:van_xuong:tai_bach:3":Object.freeze({starId:"van_xuong",palace:"tai_bach",line:653,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(["cu_mon"])}),
 "P2:van_xuong:tu_tuc:2":Object.freeze({starId:"van_xuong",palace:"tu_tuc",line:625,context:Object.freeze([600,632])}),
 "P2:van_xuong:tu_tuc:3":Object.freeze({starId:"van_xuong",palace:"tu_tuc",line:625,context:Object.freeze([600,632])}),
 "P2:van_khuc:tu_tuc:2":Object.freeze({starId:"van_khuc",palace:"tu_tuc",line:626,context:Object.freeze([600,632])}),
 "P2:van_khuc:tu_tuc:3":Object.freeze({starId:"van_khuc",palace:"tu_tuc",line:626,context:Object.freeze([600,632])}),
 "P2:van_khuc:phu_the:2":Object.freeze({starId:"van_khuc",palace:"phu_the",line:593,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(["van_xuong"])}),
 "P2:van_khuc:phu_the:3":Object.freeze({starId:"van_khuc",palace:"phu_the",line:593,context:Object.freeze([576,599])}),
 "P2:loc_ton:huynh_de:2":Object.freeze({starId:"loc_ton",palace:"huynh_de",line:571,context:Object.freeze([553,575])}),
 "P2:kinh_duong:tu_tuc:2":Object.freeze({starId:"kinh_duong",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:kinh_duong:tu_tuc:3":Object.freeze({starId:"kinh_duong",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:kinh_duong:tu_tuc:4":Object.freeze({starId:"kinh_duong",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:da_la:tu_tuc:2":Object.freeze({starId:"da_la",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:da_la:tu_tuc:3":Object.freeze({starId:"da_la",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:da_la:tu_tuc:4":Object.freeze({starId:"da_la",palace:"tu_tuc",line:628,context:Object.freeze([600,632])}),
 "P2:kinh_duong:phu_mau:2":Object.freeze({starId:"kinh_duong",palace:"phu_mau",line:841,context:Object.freeze([817,846])}),
 "P2:van_khuc:menh:2":Object.freeze({starId:"van_khuc",palace:"menh",line:409,context:Object.freeze([402,415])}),
 "P2:van_khuc:menh:3":Object.freeze({starId:"van_khuc",palace:"menh",line:412,context:Object.freeze([402,415])}),
 "P2:van_khuc:menh:4":Object.freeze({starId:"van_khuc",palace:"menh",line:412,context:Object.freeze([402,415])}),
 "P2:ta_phu:menh:2":Object.freeze({starId:"ta_phu",palace:"menh",line:419,context:Object.freeze([416,426])}),
 "P2:ta_phu:menh:3":Object.freeze({starId:"ta_phu",palace:"menh",line:422,context:Object.freeze([416,426])}),
 "P2:ta_phu:menh:4":Object.freeze({starId:"ta_phu",palace:"menh",line:422,context:Object.freeze([416,426]),cohostStarIds:Object.freeze(["tu_vi","thien_phu"])}),
 "P2:loc_ton:menh:3":Object.freeze({starId:"loc_ton",palace:"menh",line:441,context:Object.freeze([435,447]),cohostStarIds:Object.freeze(["tu_vi","thien_phu"])}),
 "P2:kinh_duong:menh:2":Object.freeze({starId:"kinh_duong",palace:"menh",line:453,context:Object.freeze([452,465])}),
 "P2:kinh_duong:menh:4":Object.freeze({starId:"kinh_duong",palace:"menh",line:453,context:Object.freeze([452,465])}),
 "P2:hoa_tinh:menh:2":Object.freeze({starId:"hoa_tinh",palace:"menh",line:479,context:Object.freeze([478,483]),cohostStarIds:Object.freeze(["kinh_duong"])}),
 "P2:hoa_tinh:menh:3":Object.freeze({starId:"hoa_tinh",palace:"menh",line:479,context:Object.freeze([478,483])}),
 "P2:linh_tinh:menh:2":Object.freeze({starId:"linh_tinh",palace:"menh",line:485,context:Object.freeze([484,488])}),
 "P2:linh_tinh:menh:3":Object.freeze({starId:"linh_tinh",palace:"menh",line:485,context:Object.freeze([484,488])}),
 "P2:dia_khong:menh:2":Object.freeze({starId:"dia_khong",palace:"menh",line:507,context:Object.freeze([505,514])})
});
const EXPLICIT_EXP23_SHARED_REFS=Object.freeze({
 'EXPLICIT-EXP23-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX-S4':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPGRP':Object.freeze({path:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
const EXPLICIT_EXP23_DECISION_REF=b=>b.startsWith('MDC-SUPCTX-S4/1#')?'DECISION-RECORD:SUPCTX-S4':EXPLICIT_S004_DECISION_REF(b);
export function verifyToanThuExplicitExp23Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_EXP23_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_EXP23_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const want=[clauseId,contextId,'EXPLICIT-EXP23-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_EXP23_SHARED_REFS,r.id)){const x=EXPLICIT_EXP23_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_EXP23_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/explicit-exp23.authored.json","cohortSha256":"a6c121bb832e7063cd4a62cd22a60b2b00e02a3a95a2e643a7c00667d211d57e","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json","unitsSha256":"3da67ef4ae0dc390effcab7f3c2d97e286ee5035f9444cc7772aa90661fbacda","sourceFamily":"TT_SUPPORTING_EXPLICIT_EXP23",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP23_CONTENT_DIGESTS=Object.freeze({"P2:hoa_tinh:no_boc:2":"f314bfada465a4a6507cd6e33ee9c100abc9ff276e0e86a8d64f054b7a7dd4f0","P2:hoa_tinh:tai_bach:2":"044450af1c8077ea1f79c18c32173befa1d94a0a47c829481af39bc7444b289c","P2:hoa_tinh:tai_bach:3":"be3cdc6c9d5c8cd137170738993ecc219834a700779df91b369feee49261c359","P2:hoa_tinh:tu_tuc:2":"e815acab585360f981c51695a2e2be7ccec07174dbb67af92586dea7380b4e2c","P2:hoa_tinh:huynh_de:2":"831a91326bf43b84a4f28004fd71a64cf3447a6012431749822cc08f817b19c8","P2:hoa_tinh:quan_loc:2":"adae6cf05f3728053122e2cecd911f825902d2b5807128ef681d289d79e47c40","P2:linh_tinh:dien_trach:2":"047dab3e40a4dc47b52d6e9aa5c58d286a75b978592b50634f04f5fc807e79b7","P2:linh_tinh:dien_trach:3":"6a47332131364b2d292bd7e23da175dab4fc9bf3dc54219300cd4f97ce15928c","P2:linh_tinh:no_boc:2":"8379ed60d1729b5622cc6524eda774d11c44a361715bf4273e9ba970a04402a4","P2:linh_tinh:no_boc:3":"09923b3ba33d864ae899df7cb6fa81039a348e179bdae47a6d7aeccc5411a697","P2:linh_tinh:quan_loc:2":"7a0700fa7946ed344984e3dfb4a73a8cb676ef3a93bae45f0c3c913b088f364a","P2:linh_tinh:tu_tuc:2":"d85c6657010ce7bc6a8223629e35cb93d0caffb9059907b218c5f8fb71ee2a2f","P2:linh_tinh:huynh_de:2":"eba4f17e7215f382b206d315c7a046f813a9575728bed6683236d5a08ece3914","P2:ta_phu:quan_loc:2":"4778b3a1378f85f430a2931fb2eaaad2b838460ecf862b735788899f5a20db10","P2:ta_phu:quan_loc:3":"23ab0a88a35dcfa905f2cd4d1f9ce8f9bcbbd5d0bee5450416a8dd52977d925a","P2:ta_phu:phuc_duc:2":"aeb6dd2fab04af61507f0be11c70949a4144aeec805e9f4acd508e9b68505358","P2:ta_phu:tu_tuc:3":"49c79e4afa3f9369d9dbcdaae863427b4795b78e7986ae9e9acd77968b3c1a54","P2:van_xuong:no_boc:2":"cc76e647372b49a735eecdfedca657d95e6dce780fe294db33a521299f1b0ed1","P2:van_xuong:phu_mau:2":"ea0bd8ced3241c047669d0bbaf6189f008c1616c79bae35e981283e868af2511","P2:van_xuong:phu_the:2":"cae41a35b2010b3e297cef18269c4af208924b73156203ec4c043a73c79f541a","P2:van_xuong:phu_the:3":"a59185e6fc3558c421e9ffb9824235e6f6132e69be138e0295c1c6c7a601810e","P2:van_xuong:quan_loc:2":"c5628a6aaedd5553d7fbc0a57aa8d8af56a6b4a80aad84187b9867e7910ac4c0","P2:van_xuong:tai_bach:2":"95888a57dbd31292a80e28a032ef770bfc0c86151c5b0abaf677020782a282fd","P2:van_xuong:tai_bach:3":"8ef6fc7a0eb02d17a110adc53aa68801b9eea399bf1f4216caaf01409bef5644","P2:van_xuong:tu_tuc:2":"541517907e4d669ec1e78ee2c97a88ca4581ef384afc7a6a884919ef0a6df9fe","P2:van_xuong:tu_tuc:3":"ef1a7e00d1b7e4a253e917710466a946e7d0e5ffd013cb1e6bef99a4095c5461","P2:van_khuc:tu_tuc:2":"578cb4bb1ac5f3f48be9e57c4955dbfab7b32df4529adc95934d9fddcc71a6db","P2:van_khuc:tu_tuc:3":"b09010f1122ebbc4223edc03ffac4836b7a0bcf422f0e01073c7e8aff4923441","P2:van_khuc:phu_the:2":"adce13e9305b94835a91d89a5cc0aa732b02cb747727527e45abe00dcc011a4f","P2:van_khuc:phu_the:3":"5ab72f71988c4c784a226af36715e1bb389a79d124694a3e1ff994e02896c6f1","P2:loc_ton:huynh_de:2":"ba8d60ee353f64fc376d46e57e5d21a263417b550e344901ffa25c08dfc3d8cc","P2:kinh_duong:tu_tuc:2":"e444e190b8a8f789daa5887cee2ec0114e6325146800e295a15522b8d3298e07","P2:kinh_duong:tu_tuc:3":"71be1316f8395de736f505e903c6b8c2aac32fa0e974282e3a4d8b97dd79f757","P2:kinh_duong:tu_tuc:4":"31a00b4eec9da1912cd89826f8158358bb23cc3eb3b2e89b24fe945554bc4f00","P2:da_la:tu_tuc:2":"9854f026f6c7b99d3eedff4540e6a2e110edce175cb5d82022723d248e07a2bd","P2:da_la:tu_tuc:3":"98b66adc4607806b124f88dd7e9ef29e6eee1df635a45d49fe4a21ddc899c64d","P2:da_la:tu_tuc:4":"dc0173918f144c6d823f740a358307cb73fffb24bb4e0c12fe9b172eb81e4bf7","P2:kinh_duong:phu_mau:2":"22ed86bc78968b16f747563f8a37c383709ddb39f7cca21cd037b4913f6041cc","P2:van_khuc:menh:2":"ed3562406c0e5e6cb48e31d17de30d433931692c6b83bafca9e3cbc63cafc5a5","P2:van_khuc:menh:3":"2a09373c333cea06042a6dbbb9d95cc55dd053b985b88b2ed02d1d090dcfa5cc","P2:van_khuc:menh:4":"bd5d38aced4059569306baf9ffc3639632e36ca241c0edd99156683f8d008d76","P2:ta_phu:menh:2":"37ebd6d3f3154dc3a05959a90f0c7440bc603a94c5516a194757f078005060ed","P2:ta_phu:menh:3":"1db9b4229abdaf8350fb7f351fe3ad6a7bb0e9c62d1bc733b038644ff5a8dd67","P2:ta_phu:menh:4":"363d589ab2f448315bbddea6738c9f346ad5a620233b51bde276a8aef0b7af92","P2:loc_ton:menh:3":"147ba55fbd649b3bda702a201d32bc685fc3a1596d73c26161f28fe2356464ee","P2:kinh_duong:menh:2":"0c7e3fa7d77a17efc51433099bfab32c74496f446f3649ade20149ec3c67e4db","P2:kinh_duong:menh:4":"908bf436d63503d64a54e55528034d74a6a7db89573d93f05925078ec72ac896","P2:hoa_tinh:menh:2":"c619299bbfcfbe1282fabfadb338fb7e68fa14579b2e460ffcd4978df2b84125","P2:hoa_tinh:menh:3":"33e91b27812f31b88455b824fee5aafb3457b20b619039a1023f571b766b969d","P2:linh_tinh:menh:2":"e0d63db478f6b4bbe7d17152ec6a7c9d53b912b6de67a77017b2684ebb5bd7e7","P2:linh_tinh:menh:3":"10c0fc3483edaf987db3758d80f8a71f3c31da848e7646be385b3b3b1b370b21","P2:dia_khong:menh:2":"b1a2a5b3bcb7f332e841e90fc9dadf5924c8b4b32af6da53efdbc8f4431c4d96"});
export function deriveSupportingToanThuExplicitExp23Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_EXP23_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP23_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_EXP23_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_EXP4_CELLS=Object.freeze({
 'P2:huu_bat:menh:2':Object.freeze({starId:'huu_bat',palace:'menh',line:430,context:Object.freeze([427,434])}),
 'P2:huu_bat:menh:3':Object.freeze({starId:'huu_bat',palace:'menh',line:431,context:Object.freeze([427,434])}),
 'P2:ta_phu:no_boc:2':Object.freeze({starId:'ta_phu',palace:'no_boc',line:729,context:Object.freeze([712,736])})
});
const EXPLICIT_EXP4_SHARED_REFS=Object.freeze({
 'EXPLICIT-EXP4-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp4/explicit-exp4-units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX-S4':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuExplicitExp4Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_EXP4_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_EXP4_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const want=[clauseId,contextId,'EXPLICIT-EXP4-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_EXP4_SHARED_REFS,r.id)){const x=EXPLICIT_EXP4_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_EXP4_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-explicit-exp4-context-1/explicit-exp4.authored.json","cohortSha256":"21a4475cc0a6d31e1a5f474683da032f95985804950ee9d3b0c3608b79dbbc69","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp4/explicit-exp4-units.json","unitsSha256":"b1fd22448d53ff5dd8a4d05e95b0bde200e5f03b11341c09371b586ba103fb99","sourceFamily":"TT_SUPPORTING_EXPLICIT_EXP4",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP4_CONTENT_DIGESTS=Object.freeze({"P2:huu_bat:menh:2":"83a1fe883c29d35fd1c1888712397ec390d63fc3c4b28f3c0529f42e2fd98a5e","P2:huu_bat:menh:3":"f01958210a0521847122f3e704a7b6fb44ede61128c878320c72ab7ade6a50cd","P2:ta_phu:no_boc:2":"645921e95a6c6ae5bced9b8352523b5bebeeef982224ccbd0096b36d2355e156"});
export function deriveSupportingToanThuExplicitExp4Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_EXP4_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_EXP4_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_P9D_CELLS=Object.freeze({
 'P2:dia_kiep:menh:3':Object.freeze({starId:'dia_kiep',palace:'menh',line:502,context:Object.freeze([498,504])}),
 'P2:loc_ton:tai_bach:2':Object.freeze({starId:'loc_ton',palace:'tai_bach',line:656,context:Object.freeze([633,662])})
});
const EXPLICIT_P9D_SHARED_REFS=Object.freeze({
 'EXPLICIT-P9D-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-p9d-j2-explicit/units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SPEC-AUX-VAR':Object.freeze({path:'docs/planning/adoption/v2/SPEC-AUX-VAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX-S4':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX-S4.ai-delegated.v2.json',role:'AI-delegated decision record'})
});
export function verifyToanThuExplicitP9dCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_P9D_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_P9D_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const want=[clauseId,contextId,'EXPLICIT-P9D-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_P9D_SHARED_REFS,r.id)){const x=EXPLICIT_P9D_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_P9D_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-p9d-j2-explicit/candidates.authored.json","cohortSha256":"0591a3f5218066cf74952ff1b276afed5e1f962e0d99f5d30ddf4ee37a06f9b7","units":"docs/knowledge/research/v3-p2-supporting-p9d-j2-explicit/units.json","unitsSha256":"a3dd1465c2a7d1533eb4b963c450f0b9a0164a5f58e55e10e56256d6a49d46ec","sourceFamily":"TT_SUPPORTING_EXPLICIT_P9D",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_P9D_CONTENT_DIGESTS=Object.freeze({
 'P2:dia_kiep:menh:3':'c19f0a234dee75c82f21cb072456b63784f58cb08a81c98452a9252980522ac5',
 'P2:loc_ton:tai_bach:2':'e48a45f7391b71aad923b89d05bdd8ae5d7a990429d93fbe129daa8695506105'
});
export function deriveSupportingToanThuExplicitP9dRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_P9D_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_P9D_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_P9D_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_P10E_CELLS=Object.freeze({
 'P2:ta_phu:tai_bach:3':Object.freeze({starId:'ta_phu',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['huu_bat'])}),
 'P2:huu_bat:tai_bach:3':Object.freeze({starId:'huu_bat',palace:'tai_bach',line:655,context:Object.freeze([633,662]),cohostStarIds:Object.freeze(['ta_phu'])}),
 'P2:huu_bat:phuc_duc:2':Object.freeze({starId:'huu_bat',palace:'phuc_duc',line:808,context:Object.freeze([789,816])}),
 'P2:huu_bat:phuc_duc:3':Object.freeze({starId:'huu_bat',palace:'phuc_duc',line:808,context:Object.freeze([789,816])}),
 'P2:van_xuong:thien_di:2':Object.freeze({starId:'van_xuong',palace:'thien_di',line:702,context:Object.freeze([687,711])}),
 'P2:van_khuc:thien_di:2':Object.freeze({starId:'van_khuc',palace:'thien_di',line:703,context:Object.freeze([687,711])}),
 'P2:van_khuc:thien_di:3':Object.freeze({starId:'van_khuc',palace:'thien_di',line:703,context:Object.freeze([687,711])}),
 'P2:ta_phu:thien_di:2':Object.freeze({starId:'ta_phu',palace:'thien_di',line:704,context:Object.freeze([687,711])}),
 'P2:huu_bat:thien_di:2':Object.freeze({starId:'huu_bat',palace:'thien_di',line:705,context:Object.freeze([687,711])})
});
const EXPLICIT_P10E_SHARED_REFS=Object.freeze({
 'EXPLICIT-P10E-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-p10e-j2-explicit/units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPGRP':Object.freeze({path:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuExplicitP10eCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_P10E_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_P10E_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const want=[clauseId,contextId,'EXPLICIT-P10E-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_P10E_SHARED_REFS,r.id)){const x=EXPLICIT_P10E_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_P10E_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-p10e-j2-explicit/candidates.authored.json","cohortSha256":"8c44fbf898dcbdaf3143c7ecdd0f717e2e4472053352a6bf90fef0ab34b87d3d","units":"docs/knowledge/research/v3-p2-supporting-p10e-j2-explicit/units.json","unitsSha256":"2d0bc7656846f3813f88436b096a245ccb5bb4bd8fbc4ece31b4fd0633b07829","sourceFamily":"TT_SUPPORTING_EXPLICIT_P10E",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_P10E_CONTENT_DIGESTS=Object.freeze({
 'P2:ta_phu:tai_bach:3':'6288057086c882a9f5f9ec36c0026b6bda488680a7278b05e5f6675863f8ee04',
 'P2:huu_bat:tai_bach:3':'09f63636afd2a74917638a3e1210a8423f96cd46e7634ee2e0f36137b288e37f',
 'P2:huu_bat:phuc_duc:2':'8cddd3f2e0a3b79f2f944f1d3d8a580879e6da1f21b3c4953e3f1117a2d135a8',
 'P2:huu_bat:phuc_duc:3':'ba14117c1bb27df9225db94f3331478623247cc87b64ecfa7259c4d4a02ce6ca',
 'P2:van_xuong:thien_di:2':'611a8dc63c243e75ae4b4fa8fe67bafa43ac3d785388952ea37d071154eb71c6',
 'P2:van_khuc:thien_di:2':'5f7c70b8dd794790c5bc8d20dbc0b9f9ae61bfef3d4d106e63fbb01434da63ae',
 'P2:van_khuc:thien_di:3':'7921f361729d4c2cb28b5bf05a40ab175a47aa8a2e65085f24ce6f67b8fdfe28',
 'P2:ta_phu:thien_di:2':'bfe9de5752cce39fafd4baa842fa292698cbb223c17d9fbd69e4a56441d242ee',
 'P2:huu_bat:thien_di:2':'a89c79aa100092638074d06b9152c4d7a3c2f99799389cbe71bb78c06443f92b'
});
export function deriveSupportingToanThuExplicitP10eRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_P10E_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_P10E_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_P10E_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_P11C_CELLS=Object.freeze({
 'P2:ta_phu:huynh_de:2':Object.freeze({starId:'ta_phu',palace:'huynh_de',line:569,context:Object.freeze([553,575])}),
 'P2:ta_phu:huynh_de:3':Object.freeze({starId:'ta_phu',palace:'huynh_de',line:569,context:Object.freeze([553,575])}),
 'P2:huu_bat:huynh_de:2':Object.freeze({starId:'huu_bat',palace:'huynh_de',line:570,context:Object.freeze([553,575])}),
 'P2:huu_bat:huynh_de:3':Object.freeze({starId:'huu_bat',palace:'huynh_de',line:570,context:Object.freeze([553,575])}),
 'P2:huu_bat:tu_tuc:2':Object.freeze({starId:'huu_bat',palace:'tu_tuc',line:624,context:Object.freeze([600,632])}),
 'P2:huu_bat:tu_tuc:3':Object.freeze({starId:'huu_bat',palace:'tu_tuc',line:624,context:Object.freeze([600,632])}),
 'P2:loc_ton:tu_tuc:2':Object.freeze({starId:'loc_ton',palace:'tu_tuc',line:627,context:Object.freeze([600,632])}),
 'P2:van_xuong:tat_ach:2':Object.freeze({starId:'van_xuong',palace:'tat_ach',line:678,context:Object.freeze([663,686])}),
 'P2:ta_phu:tat_ach:2':Object.freeze({starId:'ta_phu',palace:'tat_ach',line:680,context:Object.freeze([663,686])}),
 'P2:ta_phu:tat_ach:3':Object.freeze({starId:'ta_phu',palace:'tat_ach',line:680,context:Object.freeze([663,686])}),
 'P2:huu_bat:tat_ach:2':Object.freeze({starId:'huu_bat',palace:'tat_ach',line:681,context:Object.freeze([663,686])}),
 'P2:loc_ton:tat_ach:2':Object.freeze({starId:'loc_ton',palace:'tat_ach',line:682,context:Object.freeze([663,686])}),
 'P2:loc_ton:tat_ach:3':Object.freeze({starId:'loc_ton',palace:'tat_ach',line:682,context:Object.freeze([663,686])}),
 'P2:loc_ton:tat_ach:4':Object.freeze({starId:'loc_ton',palace:'tat_ach',line:682,context:Object.freeze([663,686])}),
 'P2:kinh_duong:tat_ach:2':Object.freeze({starId:'kinh_duong',palace:'tat_ach',line:684,context:Object.freeze([663,686])}),
 'P2:loc_ton:thien_di:2':Object.freeze({starId:'loc_ton',palace:'thien_di',line:706,context:Object.freeze([687,711])}),
 'P2:hoa_tinh:thien_di:2':Object.freeze({starId:'hoa_tinh',palace:'thien_di',line:709,context:Object.freeze([687,711])}),
 'P2:hoa_tinh:thien_di:3':Object.freeze({starId:'hoa_tinh',palace:'thien_di',line:709,context:Object.freeze([687,711])}),
 'P2:huu_bat:no_boc:2':Object.freeze({starId:'huu_bat',palace:'no_boc',line:730,context:Object.freeze([712,736])}),
 'P2:loc_ton:no_boc:2':Object.freeze({starId:'loc_ton',palace:'no_boc',line:731,context:Object.freeze([712,736])}),
 'P2:loc_ton:no_boc:3':Object.freeze({starId:'loc_ton',palace:'no_boc',line:731,context:Object.freeze([712,736])}),
 'P2:kinh_duong:quan_loc:2':Object.freeze({starId:'kinh_duong',palace:'quan_loc',line:760,context:Object.freeze([737,764])}),
 'P2:da_la:quan_loc:2':Object.freeze({starId:'da_la',palace:'quan_loc',line:761,context:Object.freeze([737,764])}),
 'P2:van_xuong:dien_trach:2':Object.freeze({starId:'van_xuong',palace:'dien_trach',line:780,context:Object.freeze([765,788])}),
 'P2:ta_phu:dien_trach:2':Object.freeze({starId:'ta_phu',palace:'dien_trach',line:782,context:Object.freeze([765,788])}),
 'P2:loc_ton:dien_trach:3':Object.freeze({starId:'loc_ton',palace:'dien_trach',line:783,context:Object.freeze([765,788])}),
 'P2:loc_ton:dien_trach:4':Object.freeze({starId:'loc_ton',palace:'dien_trach',line:783,context:Object.freeze([765,788])}),
 'P2:da_la:dien_trach:2':Object.freeze({starId:'da_la',palace:'dien_trach',line:785,context:Object.freeze([765,788])}),
 'P2:da_la:dien_trach:3':Object.freeze({starId:'da_la',palace:'dien_trach',line:785,context:Object.freeze([765,788])}),
 'P2:hoa_tinh:dien_trach:2':Object.freeze({starId:'hoa_tinh',palace:'dien_trach',line:786,context:Object.freeze([765,788])}),
 'P2:hoa_tinh:dien_trach:3':Object.freeze({starId:'hoa_tinh',palace:'dien_trach',line:786,context:Object.freeze([765,788])}),
 'P2:loc_ton:phuc_duc:2':Object.freeze({starId:'loc_ton',palace:'phuc_duc',line:809,context:Object.freeze([789,816])}),
 'P2:loc_ton:phuc_duc:3':Object.freeze({starId:'loc_ton',palace:'phuc_duc',line:809,context:Object.freeze([789,816])}),
 'P2:linh_tinh:phuc_duc:2':Object.freeze({starId:'linh_tinh',palace:'phuc_duc',line:814,context:Object.freeze([789,816])}),
 'P2:linh_tinh:phuc_duc:3':Object.freeze({starId:'linh_tinh',palace:'phuc_duc',line:814,context:Object.freeze([789,816])}),
 'P2:van_khuc:phu_mau:2':Object.freeze({starId:'van_khuc',palace:'phu_mau',line:837,context:Object.freeze([817,846])}),
 'P2:ta_phu:phu_mau:2':Object.freeze({starId:'ta_phu',palace:'phu_mau',line:838,context:Object.freeze([817,846]),cohostStarIds:Object.freeze(['liem_trinh'])}),
 'P2:ta_phu:phu_mau:3':Object.freeze({starId:'ta_phu',palace:'phu_mau',line:838,context:Object.freeze([817,846])}),
 'P2:huu_bat:phu_mau:2':Object.freeze({starId:'huu_bat',palace:'phu_mau',line:839,context:Object.freeze([817,846])}),
 'P2:huu_bat:phu_mau:3':Object.freeze({starId:'huu_bat',palace:'phu_mau',line:839,context:Object.freeze([817,846])}),
 'P2:loc_ton:phu_mau:2':Object.freeze({starId:'loc_ton',palace:'phu_mau',line:840,context:Object.freeze([817,846])}),
 'P2:da_la:phu_mau:2':Object.freeze({starId:'da_la',palace:'phu_mau',line:842,context:Object.freeze([817,846]),cohostStarIds:Object.freeze(['thai_duong','thai_am'])}),
 'P2:da_la:phu_mau:3':Object.freeze({starId:'da_la',palace:'phu_mau',line:842,context:Object.freeze([817,846])}),
 'P2:hoa_tinh:phu_mau:2':Object.freeze({starId:'hoa_tinh',palace:'phu_mau',line:843,context:Object.freeze([817,846])})
});
const EXPLICIT_P11C_SHARED_REFS=Object.freeze({
 'EXPLICIT-P11C-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-p11c-j2-explicit/units.json',role:'source_units'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-HAO':Object.freeze({path:'docs/planning/adoption/v2/P2-HAO.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SPEC-AUX-VAR':Object.freeze({path:'docs/planning/adoption/v2/SPEC-AUX-VAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuExplicitP11cCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_P11C_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_P11C_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const want=[clauseId,contextId,'EXPLICIT-P11C-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_P11C_SHARED_REFS,r.id)){const x=EXPLICIT_P11C_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_P11C_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-p11c-j2-explicit/candidates.authored.json","cohortSha256":"5a78b5793b6071d9b5d2dfcc190aabc5b9e717f7751f10ac9f5ae4d231c46127","units":"docs/knowledge/research/v3-p2-supporting-p11c-j2-explicit/units.json","unitsSha256":"df83bc0016200742ce1f8626cbc923df2a42b4ad10c9ae39c4811627b20d9a2e","sourceFamily":"TT_SUPPORTING_EXPLICIT_P11C",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_P11C_CONTENT_DIGESTS=Object.freeze({
 'P2:ta_phu:huynh_de:2':'f22fe3e73c36ce01621a68cc324dd67cdca8260f106668267f243d531e449d97',
 'P2:ta_phu:huynh_de:3':'11c0921d2a38a89911bd4fcdd0a726ebc0b0802ac3db26aa796fead13d06d6ed',
 'P2:huu_bat:huynh_de:2':'25823cb363a3a480436c691aa423b1ccc82a327af31840c30f2eb6f14b14fdf0',
 'P2:huu_bat:huynh_de:3':'b1dc301588893b8d28818ff6a9d5bb901554b795111653233ec1584355f4c18b',
 'P2:huu_bat:tu_tuc:2':'27a67b902798ff714dfc8f47d9d3c22b4fd22a23a0e36a2771e61d0f74e84954',
 'P2:huu_bat:tu_tuc:3':'316d62e0168ed1d25467ddba301961f4406a8d18de1301e204757fe1553af1b2',
 'P2:loc_ton:tu_tuc:2':'ef41fdb0a1d123a1e96862a0e3e347237a1c16c3602b6f1dacd14321389c2bba',
 'P2:van_xuong:tat_ach:2':'dd93980e16ac061fa7fb026ee08fae362321df00783b084035347b7c78dafc5b',
 'P2:ta_phu:tat_ach:2':'804f36fa082ae1bbfd028429af746b841d2fa1a633cd4e8731b8257520cef1f3',
 'P2:ta_phu:tat_ach:3':'8cdddd2b18d0e5ccc464e0c3b5b8cd707e471360608bcfeb0dca77ea004d7e78',
 'P2:huu_bat:tat_ach:2':'ebe9826a064b432dc741b02db609ac0aa176bc24daee63081892c7c1dd08ed95',
 'P2:loc_ton:tat_ach:2':'13b6595b1933454680f920aeaa224fe17ab6ba47fe72a37cc41831ef58d0a9e7',
 'P2:loc_ton:tat_ach:3':'a95a4631a3352e68ea4180ebda9515d5231d9abd0bd973459fb84aa6bb8df048',
 'P2:loc_ton:tat_ach:4':'b2b22563de0ced1583e6d551d016f94db0d4773d257cd212e58bf37780ba971b',
 'P2:kinh_duong:tat_ach:2':'387ed4bc9f09a4f5e463e374008e604351c1c822fe955cadb8fa401d05a167e7',
 'P2:loc_ton:thien_di:2':'1f014a63ed6bb12b0361f00e022be5c5e35826d56aa98abf487acece8fb7bdbb',
 'P2:hoa_tinh:thien_di:2':'9d8a2cc89438d7de8ae1a6d4f2d5bf86e6765fb035c29a1cb7eaf1976147ab9c',
 'P2:hoa_tinh:thien_di:3':'81fc9d2291728c859c44503adb9be90b4dc42c9ca223f8259d2c630351ea0bbd',
 'P2:huu_bat:no_boc:2':'e598c1cd3bf8759a3822a2fcf86e855f4d4702c58b94656d640c2149799b7675',
 'P2:loc_ton:no_boc:2':'b06a6950d4f8d70f63f9f2441f6448e9e3ef37b8bf489d6d68e40bddfac374d6',
 'P2:loc_ton:no_boc:3':'37abef7621fdbd376683f97e8b774dfd4f8aa91a26b0884ffa1630d7c498575d',
 'P2:kinh_duong:quan_loc:2':'13990eb3782725b59a8b68b466e0816d179d1649afc8df6436e50c285f0593d5',
 'P2:da_la:quan_loc:2':'07cc88cf8c2940e2283fb209be0da01850ef0e46abc0b3192642472ce0fe4bf5',
 'P2:van_xuong:dien_trach:2':'78bcc232955986c48a224dd3134fba3d09a6c664ed27e9d20d2dd75d8fe943ce',
 'P2:ta_phu:dien_trach:2':'7fe29c734894abd7cd59b78fdbcb10343eba70389e7e0babc11bf431525a7ad9',
 'P2:loc_ton:dien_trach:3':'53840a610ac6ba56a42e01916efc9e2279cb44da67bae54c4cf55b11b458582d',
 'P2:loc_ton:dien_trach:4':'d8949208694f29ec60488196650ce286f4fde1791bde946de96c30e3d46ceebd',
 'P2:da_la:dien_trach:2':'43a04821f48b7b5328a3286d45b7d15ccb36dbab75b84fd448b78bb2866877e5',
 'P2:da_la:dien_trach:3':'142c7a1417a36be1d55c09a13ecc6a4cd2c768e501cbdf76ccf1b542dbbc78f1',
 'P2:hoa_tinh:dien_trach:2':'727ef661ca02660dbf9fc1313c1d3650e71ebb3c3fa3b470df297bf3ce010e0b',
 'P2:hoa_tinh:dien_trach:3':'ab28788be5c70b98e504844d0464e243ad87f3437009386e89d883bf40d296ce',
 'P2:loc_ton:phuc_duc:2':'abd64f50973e1a74e823e7b2fa115cf2955bcf8e233eb5785468f156f7d7324f',
 'P2:loc_ton:phuc_duc:3':'0e3166f69880b10c62145cd60b780be52963d153898838836f5ff9d9e7510e75',
 'P2:linh_tinh:phuc_duc:2':'187529bb6ac3ab9c61a78abbbc3bbee7c5796e1f8e26d92723e5c55948f13eb1',
 'P2:linh_tinh:phuc_duc:3':'f083f2dbdecb45b10ec7d7e76a69fb6061797564bd17c8d5abda87ce3bd69b25',
 'P2:van_khuc:phu_mau:2':'1a0a3e0d26d12421164baecce7ca032c2dda87a80b7128852f90541ae36bb2d7',
 'P2:ta_phu:phu_mau:2':'818f86301357f15c36c94591e92020406f5234a7a42d6946bd0433801c7d4937',
 'P2:ta_phu:phu_mau:3':'2fce5fd03f2e398ca26584559f51084e6d781d579dfdcaa8d3c9f5716656ce48',
 'P2:huu_bat:phu_mau:2':'0b65ba021571cfb81c20a1021102f24e188b81c15c9aeafbdcc423d96fcd1e12',
 'P2:huu_bat:phu_mau:3':'6262277cfe446966684ad5402807088d40919db899152712ed8ce95c01c34842',
 'P2:loc_ton:phu_mau:2':'af2f47a9c5148c2dbe79f1080e49886323965b741422d61b4e7397ccddfa890a',
 'P2:da_la:phu_mau:2':'42412c041a8cbe5c08c514aa37a2e65a7a6ac885998d5bd2fecb5461e3b700f0',
 'P2:da_la:phu_mau:3':'3a999c51e1bf9aed4f7779e74809c752cc0d24f292818833908efdfd9d525a48',
 'P2:hoa_tinh:phu_mau:2':'cab19ffbb5c6d3dd4ef505015c77cf0c1436eb9a8ae52213b370bbe4729c2b22'
});
export function deriveSupportingToanThuExplicitP11cRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_P11C_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_P11C_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_P11C_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}
export const V3_TOAN_THU_EXPLICIT_P12C_CELLS=Object.freeze({
 'P2:van_khuc:tai_bach:3':Object.freeze({starId:'van_khuc',palace:'tai_bach',line:654,context:Object.freeze([633,662])}),
 'P2:van_khuc:tai_bach:4':Object.freeze({starId:'van_khuc',palace:'tai_bach',line:654,context:Object.freeze([633,662])}),
 'P2:ta_phu:tu_tuc:4':Object.freeze({starId:'ta_phu',palace:'tu_tuc',line:623,context:Object.freeze([600,632])}),
 'P2:ta_phu:tu_tuc:5':Object.freeze({starId:'ta_phu',palace:'tu_tuc',line:623,context:Object.freeze([600,632])}),
 'P2:loc_ton:tu_tuc:3':Object.freeze({starId:'loc_ton',palace:'tu_tuc',line:627,context:Object.freeze([600,632])}),
 'P2:van_xuong:tat_ach:3':Object.freeze({starId:'van_xuong',palace:'tat_ach',line:678,context:Object.freeze([663,686])}),
 'P2:linh_tinh:phuc_duc:4':Object.freeze({starId:'linh_tinh',palace:'phuc_duc',line:814,context:Object.freeze([789,816])})
});
const EXPLICIT_P12C_SHARED_REFS=Object.freeze({
 'EXPLICIT-P12C-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-p12c-j2-tail/units.json',role:'source_units'}),
 'EXPLICIT-P12C-REM3-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-p12c-j2-tail/units-rem3.json',role:'source_units'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuExplicitP12cCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_P12C_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_P12C_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_EXP23_DECISION_REF(b)))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cell.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n')[cell.line-1];if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),clauseId=code+'-L'+cell.line+'-CLAUSE',contextId=code+'-CONTEXT',decIds=[...new Set(u.blockers.map(EXPLICIT_EXP23_DECISION_REF))];
 const unitsRefId=pin?.units?.endsWith('units-rem3.json')?'EXPLICIT-P12C-REM3-UNITS':'EXPLICIT-P12C-UNITS';
 const want=[clauseId,contextId,unitsRefId,...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_P12C_SHARED_REFS,r.id)){const x=EXPLICIT_P12C_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===clauseId?[cell.line,cell.line]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_P12C_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-L'+x.line+'-CLAUSE'&&s.startLine===x.line&&s.endLine===x.line||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-p12c-j2-tail/candidates.authored.json","cohortSha256":"e8c5037e76177496dc1c4e1aa9b1133c8bbbc30f17860ff6597d52f1957b1d03","units":"docs/knowledge/research/v3-p2-supporting-p12c-j2-tail/units.json","unitsSha256":"7626e365dbf659afbad5cbf3809ec15a87113cb6522fa192a3adad5ae47b2353","sourceFamily":"TT_SUPPORTING_EXPLICIT_P12C",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS})
]);
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REM3_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-p12c-j2-tail/candidates-rem3.authored.json","cohortSha256":"4d5ebf154632b53ebbdff47ef3208a80dcb8646ea37dc149f907858cec41974f","units":"docs/knowledge/research/v3-p2-supporting-p12c-j2-tail/units-rem3.json","unitsSha256":"bc7a97fae9ed84a55617e372b340a5505bdd034e79912c4a6b273df7dff6b488","sourceFamily":"TT_SUPPORTING_EXPLICIT_P12C",unitIds:Object.freeze(['P2:ta_phu:tu_tuc:4','P2:ta_phu:tu_tuc:5','P2:van_xuong:tat_ach:3'])})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_P12C_CONTENT_DIGESTS=Object.freeze({
 'P2:van_khuc:tai_bach:3':'fca8330be6d552acbe7676f71628066a4c6d337a29a7df0bc12f4a0e9f0d08be',
 'P2:van_khuc:tai_bach:4':'525b5e3ed2133510628d8f90d185aa5ad00b658d5781e2aed51f5ffdbb79ee39',
 'P2:ta_phu:tu_tuc:4':'0ee444ad448f220e0bec968ade430dd3d1ba9b3d731d55ebb104de9c61f9099e',
 'P2:ta_phu:tu_tuc:5':'1b577262d13fc5bb1d33b0dad31a1bdebead441d078dd61fef8b05955fc8b3ea',
 'P2:loc_ton:tu_tuc:3':'511c94f5146786d93ca3edfd0cf0302650269948d89627f29356a6bbe3c1bf18',
 'P2:van_xuong:tat_ach:3':'bd9904bae8a32390febf90927dd08990df2e7637b94ddea0083156ba1013a49c',
 'P2:linh_tinh:phuc_duc:4':'acddbd87a699817850467df8102dfca9362ee17e013302bb27a46a9399e90b06'
});
export function deriveSupportingToanThuExplicitP12cRecords(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_P12C_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=[...V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin))];
 for(const rec of V3_SUPPORTING_TOAN_THU_EXPLICIT_P12C_REM3_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin))){
  const i=records.findIndex(r=>r.definition.unitId===rec.definition.unitId);
  if(i<0)throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
  records[i]=rec;
 }
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_P12C_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

export const V3_TOAN_THU_EXPLICIT_EXP1_CELLS=Object.freeze({
 'P2:ta_phu:phu_the:2':Object.freeze({starId:'ta_phu',palace:'phu_the',line:595,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(['huu_bat'])}),
 'P2:huu_bat:phu_the:2':Object.freeze({starId:'huu_bat',palace:'phu_the',line:595,context:Object.freeze([576,599]),cohostStarIds:Object.freeze(['ta_phu'])}),
 'P2:van_khuc:dien_trach:2':Object.freeze({starId:'van_khuc',palace:'dien_trach',line:781,context:Object.freeze([765,788])}),
 'P2:van_khuc:dien_trach:3':Object.freeze({starId:'van_khuc',palace:'dien_trach',line:781,context:Object.freeze([765,788])}),
 'P2:van_khuc:dien_trach:4':Object.freeze({starId:'van_khuc',palace:'dien_trach',line:781,context:Object.freeze([765,788])}),
 'P2:van_khuc:tai_bach:2':Object.freeze({starId:'van_khuc',palace:'tai_bach',line:654,context:Object.freeze([633,662])}),
 'P2:van_khuc:tat_ach:2':Object.freeze({starId:'van_khuc',palace:'tat_ach',line:679,context:Object.freeze([663,686])}),
 'P2:van_khuc:tat_ach:3':Object.freeze({starId:'van_khuc',palace:'tat_ach',line:679,context:Object.freeze([663,686])}),
 'P2:van_khuc:tat_ach:4':Object.freeze({starId:'van_khuc',palace:'tat_ach',line:679,context:Object.freeze([663,686])})
});
const EXPLICIT_EXP1_SHARED_REFS=Object.freeze({
 'EXPLICIT-EXP1-UNITS':Object.freeze({path:'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp1/explicit-units.json',role:'source_units'}),
 'DECISION-RECORD:SUP-COSTAR':Object.freeze({path:'docs/planning/adoption/v2/SUP-COSTAR.ai-delegated.v2.json',role:'AI-delegated decision record'}),
 'DECISION-RECORD:SUPBR':Object.freeze({path:'docs/planning/adoption/v2/SUPBR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPCTX':Object.freeze({path:'docs/planning/adoption/v2/SUPCTX.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPGRP':Object.freeze({path:'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:SUPSET':Object.freeze({path:'docs/planning/adoption/v2/SUPSET.adoption.v2.json',role:'owner_adoption_record'})
});
export function verifyToanThuExplicitExp1Candidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_'+fail);};
 const cell=Object.hasOwn(V3_TOAN_THU_EXPLICIT_EXP1_CELLS,u.unitId)?V3_TOAN_THU_EXPLICIT_EXP1_CELLS[u.unitId]:null,w=V3_TOAN_THU_J2_SOURCE;
 if(!cell||!SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.starId!==cell.starId||u.palace!==cell.palace)f('SCOPE');
 if(!equal(c.anchors,{hostStarId:cell.starId,functionPalaceId:cell.palace,cohostStarIds:[...(cell.cohostStarIds??[])],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!EXPLICIT_S004_DECISION_REF(b)))f('SCOPE');
 const cellEnd=cell.endLine??cell.line;
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='J2'||u.locator.path!==w.path||u.locator.line!==cell.line||u.locator.endLine!==cellEnd||cellEnd<cell.line||cellEnd-cell.line>=16)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const span=t.split('\n').slice(cell.line-1,cellEnd).join('\n');if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 const code=tt3CodeOf(cell.starId,cell.palace),decIds=[...new Set(u.blockers.map(EXPLICIT_S004_DECISION_REF))];
 const want=[code+'-CLAUSE',code+'-CONTEXT','EXPLICIT-EXP1-UNITS',...decIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(Object.hasOwn(EXPLICIT_EXP1_SHARED_REFS,r.id)){const x=EXPLICIT_EXP1_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  const [start,end]=r.id===code+'-CLAUSE'?[cell.line,cellEnd]:cell.context;
  if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
   ||r.sourceFamily!==w.sourceFamily||r.startLine!==start||r.endLine!==end||r.original!==t.split('\n').slice(start-1,end).join('\n')||sha256Hex(r.original)!==r.sha256
   ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
 }
 for(const s of cohortSources)if(/^TT3-/.test(s.id)&&!Object.values(V3_TOAN_THU_EXPLICIT_EXP1_CELLS).some(x=>s.id===tt3CodeOf(x.starId,x.palace)+'-CLAUSE'&&s.startLine===x.line&&s.endLine===(x.endLine??x.line)||s.id===tt3CodeOf(x.starId,x.palace)+'-CONTEXT'&&s.startLine===x.context[0]&&s.endLine===x.context[1]))f('SOURCE_SCOPE');
}
export const V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-toan-thu-explicit-exp1-context-1/explicit.authored.json","cohortSha256":"e4cf1814d2bb9b1b72c5300cc5cdacdaea15eec8014442095a6e9b65126b4cb0","units":"docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp1/explicit-units.json","unitsSha256":"c4794c7a641d9a52f501e2d63384a714b010d0a050e80256b211a392819cc45b","sourceFamily":"TT_SUPPORTING_EXPLICIT_EXP1",unitIds:SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS})
]);
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP1_CONTENT_DIGESTS=Object.freeze({"P2:ta_phu:phu_the:2":"994bf697b1f6ed9b1a53f92fe046f43aad0790686a1b2f20d1907a9f1b9ce480","P2:huu_bat:phu_the:2":"b2d7d013542f470c2c7db8e3f735ef8e891677dbf428e41d01a1bc5de95917b3","P2:van_khuc:dien_trach:2":"cadcdd3a939baf583f2c2b28c4b4293c243220660ecb27d09a9500c76cb70792","P2:van_khuc:dien_trach:3":"41f67bd96e39e35c69c58a645512ebb5985684d717d851f72350d424805b01bd","P2:van_khuc:dien_trach:4":"d703de1fa0bdaf97bb85f268e8f76d81477e9b95c7f0cbcf1e21797a58f47bf9","P2:van_khuc:tai_bach:2":"e338109cf90b637ef152f7c839f59197e433c07c235333d49eb02955c23afff4","P2:van_khuc:tat_ach:2":"da535b71c8de03f5cf5b40493160674a0ded71dc173d449d2287b90d217331b1","P2:van_khuc:tat_ach:3":"65e460dfc58e3a14ba2e175139185d901d5dbaf3c6a6b82f443f9c6e9969302d","P2:van_khuc:tat_ach:4":"75a4684ab3e22320d0eafbb927eb4e88a3d3f1a73dcd45a287e307e4bf5d49de"});
export function deriveSupportingToanThuExplicitExp1Records(read){
 if(!equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS)||!equal(Object.keys(V3_TOAN_THU_EXPLICIT_EXP1_CELLS),SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_TOAN_THU_EXPLICIT_EXP1_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Controlled Level-C derived supporting contextual cohorts (MDC-LEVELC/1#OD-SUP-DERIVED-01), table-driven via SUPPORTING_LEVELC_COHORTS.
export const V3_SUPPORTING_LEVELC_BASIS_SOURCE=Object.freeze({
 sourceId:'b3-supporting-star-release-v1-basis',
 editionId:'supporting-star-release.v1',
 sourceFamily:'SUPPORTING_STAR_RELEASE_V1_GENERAL_BASIS',
 path:'docs/knowledge/research/v3-p2-supporting-levelc-general-basis/supporting-general-basis-79.txt',
 fullFileSha256:'b2b0c57619d380dcdbe7a5105b7c8072b14ebba90c8cb77e4337a0d78aec5c51'
});
const LEVELC_SHARED_REFS=Object.freeze({
 'SUPPORTING-STAR-RELEASE-V1':Object.freeze({path:'backend/src/knowledge/stars/supporting-star-release.v1.json',role:'released_general_supporting_stars'}),
 'PALACE-CATALOG':Object.freeze({path:'backend/src/engine/palaceCatalog.js',role:'canonical_palace_catalog'}),
 'DECISION-RECORD:SUP-LEVELC':Object.freeze({path:'docs/planning/adoption/v2/SUP-LEVELC.ai-delegated.v2.json',role:'ai_delegated_decision_record'})
});
const LEVELC_J2_NOTICE_SPAN_KEYS=Object.freeze(['id','path','startLine','endLine','sha256','fullFileSha256','hashMethod','original','sourceAuthentication','rights']);
const LEVELC_J2_NOTICE_LINES=Object.freeze({'J2-601':601,'J2-604':604,'J2-818':818});
export function verifySupportingLevelCCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_SUPPORTING_LEVELC_'+fail);};
 const w=V3_SUPPORTING_LEVELC_BASIS_SOURCE,j2=V3_TOAN_THU_J2_SOURCE;
 if(!pin||!SUPPORTING_LEVELC_UNIT_IDS.includes(u.unitId)||u.supporting!==true||u.source!=='SUPPORTING_LEVEL_C_DERIVED'||u.coverage!=='CONTROLLED_DERIVED_LEVEL_C'||u.kind!=='CONTROLLED_DERIVED_CONTEXTUAL')f('SCOPE');
 if(!equal(c.anchors,{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!equal(u.blockers,['MDC-LEVELC/1#OD-SUP-DERIVED-01']))f('SCOPE');
 if(u.starId==='luu_ha'){if(!equal(u.requiredCalculationIdentity,{luuHaTable:'t1-tan-bien-8-31'}))f('CALC_IDENTITY');}
 else if(u.requiredCalculationIdentity!==undefined)f('CALC_IDENTITY');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='LEVELC_BASIS'||u.locator.path!==w.path||!Number.isInteger(u.locator.line)||u.locator.line<1||u.locator.endLine!==u.locator.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const lines=t.split('\n'),span=lines[u.locator.line-1];
 if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 let basisRow=null;try{basisRow=JSON.parse(span);}catch{basisRow=null;}
 if(!basisRow||typeof basisRow!=='object'||Array.isArray(basisRow)||basisRow.starId!==u.starId)f('BASIS_ROW');
 const basisId='LEVELC-BASIS-'+u.starId.toUpperCase();
 const noticeIds=u.palace==='tu_tuc'?['J2-601','J2-604']:u.palace==='phu_mau'?['J2-818']:[];
 const want=[basisId,'SUPPORTING-STAR-RELEASE-V1','PALACE-CATALOG','LEVELC-UNITS','DECISION-RECORD:SUP-LEVELC',...noticeIds];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 const j2Text=noticeIds.length?lfRead(read,j2.path):null;
 if(noticeIds.length&&(j2Text===null||sha256Hex(j2Text)!==j2.fullFileSha256))f('J2_FILE');
 const j2Lines=j2Text?j2Text.split('\n'):null;
 for(const r of refs){
  if(r.id==='LEVELC-UNITS'){if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==pin.units||r.sha256!==pin.unitsSha256||r.role!=='source_units')f('SOURCE_SCOPE');continue;}
  if(Object.hasOwn(LEVELC_SHARED_REFS,r.id)){const x=LEVELC_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  if(r.id===basisId){
   if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
    ||r.sourceFamily!==w.sourceFamily||r.startLine!==u.locator.line||r.endLine!==u.locator.line||r.original!==span||sha256Hex(r.original)!==r.sha256
    ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
   continue;
  }
  if(Object.hasOwn(LEVELC_J2_NOTICE_LINES,r.id)){
   const ln=LEVELC_J2_NOTICE_LINES[r.id];
   if(!exact(r,LEVELC_J2_NOTICE_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==j2.path||r.fullFileSha256!==j2.fullFileSha256
    ||r.startLine!==ln||r.endLine!==ln||r.original!==j2Lines[ln-1]||sha256Hex(r.original)!==r.sha256
    ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('J2_SPAN');
   continue;
  }
  f('SOURCE_SCOPE');
 }
}
export function deriveSupportingLevelCRecords(read){
 if(!equal(SUPPORTING_LEVELC_COHORTS.flatMap(p=>p.unitIds),SUPPORTING_LEVELC_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=SUPPORTING_LEVELC_COHORTS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_LEVELC_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_LEVELC_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Phase B1-B2 Major-Star Completion cohorts (MDC-CT13/1 explicit + MDC-LEVELC-MAJOR/1 clean-room derived).
export const V3_MAJOR_LEVELC_BASIS_SOURCE=Object.freeze({
 sourceId:'b3-major-star-release-v2-clean-basis',
 editionId:'major-general-basis-14.v1',
 sourceFamily:'MAJOR_STAR_RELEASE_V2_CLEAN_GENERAL_BASIS',
 path:'docs/knowledge/research/v3-p2-major-levelc-general-basis/major-general-basis-14.txt',
 fullFileSha256:'8d0d2887fb419f4321e07e4af5cc21a84705cfcddd08287494fd7abcee1ccb5e'
});
const MAJOR_LEVELC_SHARED_REFS=Object.freeze({
 'MAJOR-STAR-RELEASE-V2':Object.freeze({path:'backend/src/knowledge/stars/star-release.v2.json',role:'released_general_major_stars'}),
 'PALACE-CATALOG':Object.freeze({path:'backend/src/engine/palaceCatalog.js',role:'canonical_palace_catalog'}),
 'DECISION-RECORD:MAJ-LEVELC':Object.freeze({path:'docs/planning/adoption/v2/MAJ-LEVELC.ai-delegated.v2.json',role:'ai_delegated_decision_record'})
});
const MAJOR_CT13_SHARED_REFS=Object.freeze({
 'DECISION-RECORD:CT13':Object.freeze({path:'docs/planning/adoption/v2/CT13.ai-delegated.v2.json',role:'ai_delegated_decision_record'}),
 'DECISION-RECORD:M3-D3':Object.freeze({path:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',role:'ai_delegated_decision_record'}),
 'DECISION-RECORD:P2-BR':Object.freeze({path:'docs/planning/adoption/v2/P2-BR.adoption.v2.json',role:'owner_adoption_record'}),
 'DECISION-RECORD:P2-SETS':Object.freeze({path:'docs/planning/adoption/v2/P2-SETS.ai-delegated.v2.json',role:'ai_delegated_decision_record'}),
 'DECISION-RECORD:CO1-NONNET':Object.freeze({path:'docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json',role:'ai_delegated_decision_record'}),
 'DECISION-RECORD:BR-COMPLETE':Object.freeze({path:'docs/planning/adoption/v2/BR-COMPLETE.ai-delegated.v2.json',role:'ai_delegated_decision_record'}),
 'QA-THAM-LANG-EXCERPT':Object.freeze({path:'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt',role:'classical_source_excerpt'})
});
const MAJOR_CT13_DECISION_REF=(b,p13fDn=false)=>b===P13F_DN_KEY?(p13fDn?P13F_DN_REF:null):b.startsWith('MDC-CT13/1#')?'DECISION-RECORD:CT13':b.startsWith('MDC-D3/1#')?'DECISION-RECORD:M3-D3':b.startsWith('MDC-P2BR/1#')?'DECISION-RECORD:P2-BR':b.startsWith('MDC-P2SETS/1#')?'DECISION-RECORD:P2-SETS':b==='MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET'?'DECISION-RECORD:CO1-NONNET':b==='MDC-BR-COMPLETE/1#BR-MV-PAIR'?'DECISION-RECORD:BR-COMPLETE':null;
export function verifyMajorCt13ExplicitCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_MAJOR_CT13_'+fail);};
 const j2=V3_TOAN_THU_J2_SOURCE;
 if(!pin||!MAJOR_CT13_EXPLICIT_UNIT_IDS.includes(u.unitId)||u.supporting!==false||u.source!=='MAJOR_CT13_EXPLICIT')f('SCOPE');
 const p13fDn=p13fDnPin(pin)&&p13fDnUnit(u);
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!u.blockers.length||u.blockers.some(b=>!MAJOR_CT13_DECISION_REF(b,p13fDn)))f('SCOPE');
 if(p13fDnPin(pin)&&!p13fDn)f('SCOPE');
 if(!exact(u.locator,['source','path','line','lfLineSha256'])||u.locator.source!=='J2'||u.locator.path!==j2.path||!Number.isInteger(u.locator.line)||u.locator.line<1)f('LOCATOR');
 const t=lfRead(read,j2.path);if(t===null||sha256Hex(t)!==j2.fullFileSha256)f('FILE');
 const lines=t.split('\n'),line=lines[u.locator.line-1];
 if(!line||!line.includes(u.clause)||sha256Hex(line)!==u.locator.lfLineSha256)f('LINE');
 const decIds=[...new Set(u.blockers.map(b=>MAJOR_CT13_DECISION_REF(b,p13fDn)))];
 for(const id of ['MAJOR-CT13-UNITS',...decIds])if(!refs.some(r=>r.id===id))f('SOURCE_SCOPE');
 if(!refs.some(r=>r.id===`J2-${u.locator.line}`&&r.startLine===u.locator.line&&r.endLine===u.locator.line&&r.sha256===u.locator.lfLineSha256))f('SOURCE_CLAUSE');
 if(u.blockers.includes('MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET')){
  if(!Array.isArray(u.exclusionSourceLines)||!u.exclusionSourceLines.length)f('CO1_EXCLUSION_LINES');
  for(const exRef of u.exclusionSourceLines){
   if(!refs.some(r=>r.id===`J2-${exRef.line}`&&r.startLine===exRef.line&&r.endLine===exRef.line&&r.sha256===exRef.lfLineSha256))f('CO1_EXCLUSION_SOURCE');
  }
 }
 if(p13fDn){
  if(!equal(c.anchors,{hostStarId:'thai_duong',functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
  if(u.palace==='phu_mau'&&(!refs.some(r=>r.id==='J2-818')||!c.editorial?.relationNoticeVi?.includes(SECTION_SCOPE_NOTICES.phu_mau.text)))f('SOURCE_SCOPE');
 }
 if(u.palace==='tu_tuc'&&(!refs.some(r=>r.id==='J2-601')||!refs.some(r=>r.id==='J2-604')))f('TU_TUC_NOTICE');
 for(const r of refs){
  if(r.id==='MAJOR-CT13-UNITS'){if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==pin.units||r.sha256!==pin.unitsSha256||r.role!=='source_units')f('SOURCE_SCOPE');continue;}
  if(r.id===P13F_DN_REF){
   if(!p13fDn||!u.blockers.includes(P13F_DN_KEY)||r.hashMethod!=='FULL_FILE_BYTES'||r.path!==P13F_DN_RECORD.adoptionRecord||r.role!=='ai_delegated_decision_record'||r.sha256!==P13F_DN_RECORD_SHA)f('SOURCE_SCOPE');
   continue;
  }
  if(Object.hasOwn(MAJOR_CT13_SHARED_REFS,r.id)){const x=MAJOR_CT13_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  if(/^J2-[1-9][0-9]*$/.test(r.id)){
   const ln=Number(r.id.slice(3));
   if(!exact(r,LEVELC_J2_NOTICE_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==j2.path||r.fullFileSha256!==j2.fullFileSha256
    ||r.startLine!==ln||r.endLine!==ln||r.original!==lines[ln-1]||sha256Hex(r.original)!==r.sha256
    ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('J2_SPAN');
   continue;
  }
  f('SOURCE_SCOPE');
 }
}
export function verifyMajorLevelCCandidate(read,u,c,refs,cohortSources,pin=null){
 const f=fail=>{throw Error('V3_MAJOR_LEVELC_'+fail);};
 const w=V3_MAJOR_LEVELC_BASIS_SOURCE;
 if(!pin||!MAJOR_LEVELC_DERIVED_UNIT_IDS.includes(u.unitId)||u.supporting!==false||u.source!=='MAJOR_LEVEL_C_DERIVED'||u.coverage!=='CONTROLLED_DERIVED_LEVEL_C'||u.kind!=='CONTROLLED_DERIVED_CONTEXTUAL')f('SCOPE');
 if(!equal(c.anchors,{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}))f('SCOPE');
 if(u.encodeStatus!=='READY_PENDING_DECISION'||!equal(u.blockers,['MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01']))f('SCOPE');
 if(!exact(u.locator,['source','path','line','endLine','lfSpanSha256'])||u.locator.source!=='LEVELC_BASIS'||u.locator.path!==w.path||!Number.isInteger(u.locator.line)||u.locator.line<1||u.locator.endLine!==u.locator.line)f('LOCATOR');
 const t=lfRead(read,w.path);if(t===null||sha256Hex(t)!==w.fullFileSha256)f('FILE');
 const lines=t.split('\n'),span=lines[u.locator.line-1];
 if(!span||span!==u.clause||sha256Hex(span)!==u.locator.lfSpanSha256)f('LINE');
 let basisRow=null;try{basisRow=JSON.parse(span);}catch{basisRow=null;}
 if(!basisRow||typeof basisRow!=='object'||Array.isArray(basisRow)||basisRow.starId!==u.starId)f('BASIS_ROW');
 const basisId='LEVELC-MAJOR-BASIS-'+u.starId.toUpperCase();
 const want=[basisId,'MAJOR-STAR-RELEASE-V2','PALACE-CATALOG','LEVELC-MAJOR-UNITS','DECISION-RECORD:MAJ-LEVELC'];
 if(!equal(refs.map(r=>r.id),[...want].sort()))f('SOURCE_SCOPE');
 for(const r of refs){
  if(r.id==='LEVELC-MAJOR-UNITS'){if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==pin.units||r.sha256!==pin.unitsSha256||r.role!=='source_units')f('SOURCE_SCOPE');continue;}
  if(Object.hasOwn(MAJOR_LEVELC_SHARED_REFS,r.id)){const x=MAJOR_LEVELC_SHARED_REFS[r.id];if(r.hashMethod!=='FULL_FILE_BYTES'||r.path!==x.path||r.role!==x.role)f('SOURCE_SCOPE');continue;}
  if(r.id===basisId){
   if(!exact(r,TT3_SPAN_KEYS)||r.hashMethod!=='LF_SPAN_NO_TERMINAL_LF'||r.path!==w.path||r.fullFileSha256!==w.fullFileSha256||r.sourceId!==w.sourceId||r.editionId!==w.editionId
    ||r.sourceFamily!==w.sourceFamily||r.startLine!==u.locator.line||r.endLine!==u.locator.line||r.original!==span||sha256Hex(r.original)!==r.sha256
    ||r.sourceAuthentication!=='UNRESOLVED'||r.rights!=='UNRESOLVED')f('SOURCE_SPAN');
   continue;
  }
  f('SOURCE_SCOPE');
 }
}
export function deriveMajorCompletionRecords(read){
 if(!equal(MAJOR_COMPLETION_COHORTS.flatMap(p=>p.unitIds),MAJOR_COMPLETION_UNIT_IDS))throw Error('V3_MAJOR_COMPLETION_REGISTRY_SCOPE');
 const records=MAJOR_COMPLETION_COHORTS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),MAJOR_COMPLETION_UNIT_IDS)||records.some(r=>r.contentDigest!==MAJOR_COMPLETION_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_MAJOR_COMPLETION_RECORD_IDENTITY');
 return records;
}

// Two source-bound Kiếp Sát contextual units (Mệnh & Tật Ách), registered WITHHELD only.
export const V3_SUPPORTING_KIEP_SAT_REGISTRATIONS=Object.freeze([
 Object.freeze({"cohort":"docs/engineering/release-preparation/supporting-kiep-sat-context-1/kiep-sat.authored.json","cohortSha256":"900422145d094f6308540b49eee5286fab4b8da57f44a675830a79a5310d220b","units":"docs/knowledge/research/v3-p2-supporting-kiep-sat/kiep-sat-units.json","unitsSha256":"582eee9b3ad99a33882f43bcf92f00e2c0df229747b3e1573af746f65f5c99dc","sourceFamily":"T1_SUPPORTING_KIEP_SAT",unitIds:Object.freeze(["P2:kiep_sat:menh:1","P2:kiep_sat:tat_ach:1"])})
]);
export const SUPPORTING_KIEP_SAT_CONTENT_DIGESTS=Object.freeze({"P2:kiep_sat:menh:1":"4ac4c79663c99e6f256a46781194f8e3bb5515e580e1fa2fccc2697ab35cf1a8","P2:kiep_sat:tat_ach:1":"11126fa2c397cd6b3cd6358fe6cb9c5d0e3e1254fe29997bd547d70d799001f8"});
export function deriveSupportingKiepSatRecords(read){
 if(!equal(V3_SUPPORTING_KIEP_SAT_REGISTRATIONS.flatMap(p=>p.unitIds),SUPPORTING_KIEP_SAT_UNIT_IDS))throw Error('V3_SUPPORTING_REGISTRY_SCOPE');
 const records=V3_SUPPORTING_KIEP_SAT_REGISTRATIONS.flatMap(pin=>cohortRecords(read,pin));
 if(!equal(records.map(r=>r.definition.unitId),SUPPORTING_KIEP_SAT_UNIT_IDS)||records.some(r=>r.contentDigest!==SUPPORTING_KIEP_SAT_CONTENT_DIGESTS[r.definition.unitId]))throw Error('V3_SUPPORTING_RECORD_IDENTITY');
 return records;
}

// Tài Bạch batch 1: two co-host units registered together WITHHELD. The complete cohort file and every digest are pinned; sibling
// or changed text fails closed. Registration grants nothing: each record still needs its own registered AI editorial review.
export const V3_TAI_BACH_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch1-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch1-cohort/candidates.authored.json',
 cohortSha256:'fa7579cf64678bd8ec4c7eaf059b0c46640f951a718b7ca79e9b2499bfd02741',
 contentDigests:Object.freeze({'P2:tu_vi:tai_bach:1':'56b3b4bd4effbb717caa7b915bcc18e966b61f275a04d65eb5dfeb2cd1a8164b','P2:thien_phu:tai_bach:1':'c96b5559fedbe486a0531d02b69c9962ca35b3cf0ea55d130ea11dbf36d91b74'})
});
export function deriveTaiBachBatch1Records(read){
 const pin=V3_TAI_BACH_BATCH1_REGISTRATION;
 if(!equal(TAI_BACH_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}
// Quan Lộc batch 1: seven co-host units registered together WITHHELD. The complete cohort file and every digest are pinned; sibling
// or changed text fails closed. Registration grants nothing: each record still needs its own registered AI editorial review.
export const V3_QUAN_LOC_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-batch1-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-batch1-cohort/candidates.authored.json',
 cohortSha256:'93c10fc79e438d4218fc1791af68562ff85ea77943c12f46593645551926b341',
 contentDigests:Object.freeze({'P2:that_sat:quan_loc:1':'4a3caea1364c9c8b9cd7fc5a239731699a4207fbbea5e162de7bca0557276b6b','P2:that_sat:quan_loc:2':'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0','P2:liem_trinh:quan_loc:1':'4442dcc34a0e71119f8edfe8dd76ab85097bc7a61a1f3f2d609069b23a31cb5d','P2:liem_trinh:quan_loc:2':'6af9af257e97817b332861b15921d34a507eb8f08587e35b807245f7eac71d4d','P2:thai_am:quan_loc:1':'a3ae38b3f116f3067b9edcab2eed7187f43900f3e5ef7513d25e527f51c06928','P2:thai_duong:quan_loc:1':'925e1bd9c2761e3699ccb785c70a2fd0012f891debfcf7be75c272af4ded633c','P2:tu_vi:quan_loc:1':'a85f37ecb6bc9070a24a8ba9cf4f9dddc2897283134911f05f8a0247ef2f07d6'})
});
// Successor registration (quan-loc-batch2-cohort): the record of one batch-1 unit is replaced, in place and under the same id, by the record
// of its r2 successor encoding. The batch-1 cohort file and digest pins above are unchanged and still verified; the base digest must match.
// The successor is registered WITHHELD: no review, approval or release exists for it, and no decision on the base digest transfers.
export const V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS=Object.freeze([Object.freeze({
 cohortId:'quan-loc-batch2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-batch2-cohort/candidates.authored.json',
 cohortSha256:'b6cf7365e37d87834d33ebace5565840a9406acde590d3968f180f559e3a94e0',
 unitId:'P2:that_sat:quan_loc:2',
 baseDigest:'fea8e81474b26ca321b2067992d921802caefac748338f004f56e6bbc41027b0',
 contentDigest:'6349d6858c27bd2050a39c4e622fce75f751467ce029af604f8f1f719fcdc59d'
}),Object.freeze({
 cohortId:'quan-loc-thai-duong-r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-thai-duong-r2-cohort/candidates.authored.json',
 cohortSha256:'59dc9b1ac70767ae6eb016262f07d00704e98f7970349f158963ffabaee78a49',
 unitId:'P2:thai_duong:quan_loc:1',
 baseDigest:'925e1bd9c2761e3699ccb785c70a2fd0012f891debfcf7be75c272af4ded633c',
 contentDigest:'62559d2d693c531daa2f6b50deb4ff4b7db76c6bd9cdfec0c87130c61d174ec4'
}),Object.freeze({
 cohortId:'quan-loc-tu-vi-r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-tu-vi-r2-cohort/candidates.authored.json',
 cohortSha256:'6360fc0a92c9ad56c79bd717c49bd147b2e6b082f62efebff1a75bbbd732a4ac',
 unitId:'P2:tu_vi:quan_loc:1',
 baseDigest:'a85f37ecb6bc9070a24a8ba9cf4f9dddc2897283134911f05f8a0247ef2f07d6',
 contentDigest:'d8d2e6e1dac3d40ad12296c87cdc089b4d225b54e3015b97c82da126a641b363'
}),Object.freeze({
 cohortId:'quan-loc-that-sat-1-r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-that-sat-1-r2-cohort/candidates.authored.json',
 cohortSha256:'664fe875037a93fc17b0360044e5fac703a4e5044c48471cf7c5188b5427cffd',
 unitId:'P2:that_sat:quan_loc:1',
 baseDigest:'4a3caea1364c9c8b9cd7fc5a239731699a4207fbbea5e162de7bca0557276b6b',
 contentDigest:'d94afc5739bb4d6a2cd555a83687cbd0264af41e78c7aaf836d8898185028f88'
}),Object.freeze({
 cohortId:'quan-loc-thai-am-1-r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-thai-am-1-r2-cohort/candidates.authored.json',
 cohortSha256:'a2a82576ba017d4349b5c5bdc9140fbadb4d25126b2f0a8480dcde86648a8a0d',
 unitId:'P2:thai_am:quan_loc:1',
 baseDigest:'a3ae38b3f116f3067b9edcab2eed7187f43900f3e5ef7513d25e527f51c06928',
 contentDigest:'e9f1c7cfc5cb28b9ac3628fbec42305abc52698410fbecd6cac055d43392a9e3'
}),Object.freeze({
 cohortId:'quan-loc-liem-trinh-1-r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-liem-trinh-1-r2-cohort/candidates.authored.json',
 cohortSha256:'05e82b2f75d9c74b66de8b52b92d8336199fc9154c9a769e9664b8332d902453',
 unitId:'P2:liem_trinh:quan_loc:1',
 baseDigest:'4442dcc34a0e71119f8edfe8dd76ab85097bc7a61a1f3f2d609069b23a31cb5d',
 contentDigest:'189282a25df561385051424b78402855e97052268e9cceff1b11836170d2acb1'
})]);
// Tài Bạch batch 2: four solo openings registered together WITHHELD, pinned the same way as batch 1.
export const V3_TAI_BACH_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch2-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch2-cohort/candidates.authored.json',
 cohortSha256:'0c2cf2ae12c39f2dfe183f7d2636dd14aa7c72178d8fda9751d34efbb1052efb',
 contentDigests:Object.freeze({'P2:tu_vi:tai_bach:2':'f346e985b8ce847e2bb801cc8f831638637007ee6e8493f73ba441af304e0d6e','P2:thien_co:tai_bach:1':'487c4b3b13c6c22e4ad6200bb70696d3a424b46ee754c204fbba06f682a66b96','P2:thien_dong:tai_bach:1':'c0d7c43edca7bf49afe6d1979a240fa081396ba958c87165e28e265cfc5f7713','P2:cu_mon:tai_bach:1':'3bebc3dd7f31f00027f27a8eb6cff41011801caa2b6db060a8ab275a8cfe6ba3'})
});
export function deriveTaiBachBatch2Records(read){
 const pin=V3_TAI_BACH_BATCH2_REGISTRATION;
 if(!equal(TAI_BACH_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}

/** The batch-1 records exactly as first registered (before any successor). */
// Tài Bạch batch 4, registered together and pinned the same way.
export const V3_TAI_BACH_BATCH4_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch4-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch4-cohort/candidates.authored.json',
 cohortSha256:'cbdfc85aa0237e3fb79775c27dfc666f078bfe0e8bde3dc89fbc07b019f64b97',
 contentDigests:Object.freeze({'P2:thien_co:tai_bach:2':'bd339bc44dcfc85506776b2b797cb5bf9afa38fb66d9d9ebcc259a31219229ab','P2:cu_mon:tai_bach:2':'87e1e5eb10e2d83192b5b64a6ef950149ffe0a901deb4a1d919c315e784847ec','P2:thien_dong:tai_bach:2':'a698f0b3eabf82e376e205785a62e11b8bf19203ce91354024a8ba893ed1a69a','P2:cu_mon:tai_bach:3':'05ad1db22bbb5f7e9ee8799ec67d0b148aa2f20fe93391f2bd64438c91ff2c60'})
});
export function deriveTaiBachBatch4Records(read){
 const pin=V3_TAI_BACH_BATCH4_REGISTRATION;
 if(!equal(TAI_BACH_BATCH4_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH4_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}
// Tài Bạch batch 5, registered and pinned the same way.
export const V3_TAI_BACH_BATCH5_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-batch5-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-batch5-cohort/candidates.authored.json',
 cohortSha256:'5f9dc9c3c8d4a63c99ffefe36ae15a897ca431178886c3a6b692ef0f7d6b403d',
 contentDigests:Object.freeze({'P2:thien_phu:tai_bach:2':'a6a9315c88dbeb8d3b666b6227d275f03248cc708f606fe99234959c2ac64be4'})
});
export function deriveTaiBachBatch5Records(read){
 const pin=V3_TAI_BACH_BATCH5_REGISTRATION;
 if(!equal(TAI_BACH_BATCH5_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAI_BACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAI_BACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAI_BACH_BATCH5_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAI_BACH_RECORD_IDENTITY');
 return records;
}

// Thiên Di batch 1, registered together and pinned the same way.
export const V3_THIEN_DI_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'thien-di-batch1-cohort',
 cohort:'docs/engineering/release-preparation/thien-di-batch1-cohort/candidates.authored.json',
 cohortSha256:'3edb6b9f1ff69a478a999f6ad725a3fdd7c60367f51313bb3659bca4a95d779c',
 contentDigests:Object.freeze({'P2:tu_vi:thien_di:1':'294803bfd13edb632ab4c8438fdd90152e5a280171a55d460a513c0542f0d97a','P2:tu_vi:thien_di:2':'4d7817605715525cb32f751bedddbf653cdd3aef6bc7be085807276eee8becbd','P2:thai_duong:thien_di:1':'9ed1eecd59c6252080086f6be0b706d67a6322f51edc0cd4d9d89126a23d4daa','P2:thien_dong:thien_di:1':'c6aaf61bec4ecfd763da8133d93265c5b85737ad5bd116140355b04346986ff9'})
});
export function deriveThienDiBatch1Records(read){
 const pin=V3_THIEN_DI_BATCH1_REGISTRATION;
 if(!equal(THIEN_DI_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_THIEN_DI_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_THIEN_DI_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),THIEN_DI_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_THIEN_DI_RECORD_IDENTITY');
 return records;
}

// Nô Bộc batch 1, registered together and pinned the same way.
export const V3_NO_BOC_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'no-boc-batch1-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-batch1-cohort/candidates.authored.json',
 cohortSha256:'3dbedfcbf75297f0badbae3e44839e603f11b1b2c00b87f8258c5c737386c549',
 contentDigests:Object.freeze({"P2:tu_vi:no_boc:1":"776f40edc610827891e1335cc8ae4f5b51977c413090990480756df14e9f7a67","P2:thien_phu:no_boc:1":"4e5914344a999f2bee88dd4288e4196aaf8b1c352c1525968b03498b7d9a53db","P2:thien_phu:no_boc:2":"9a02aa1e1a9c03ec9afb61bd280e9a12c9721f4edc4b9c48aa3149c5f9eb98a2","P2:thien_tuong:no_boc:1":"0e45b323bad1cccbfdf9bc17f8ec2ff07f764dee570bcee5fe2fd06f3656fff3"})
});
export function deriveNoBocBatch1Records(read){
 const pin=V3_NO_BOC_BATCH1_REGISTRATION;
 if(!equal(NO_BOC_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_NO_BOC_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_NO_BOC_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),NO_BOC_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_NO_BOC_RECORD_IDENTITY');
 return records;
}

// Thiên Di batch 2, registered together and pinned the same way.
export const V3_THIEN_DI_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'thien-di-batch2-cohort',
 cohort:'docs/engineering/release-preparation/thien-di-batch2-cohort/candidates.authored.json',
 cohortSha256:'9f88fc7848f49435931ae1bd600cf80b29a1003d7de43f1226afe1d7f8a1dd94',
 contentDigests:Object.freeze({"P2:thien_co:thien_di:1":"4110461c304f2eab7f336ef1a5010f1748b7ffc0549f4ea36209c9f4bc069693","P2:cu_mon:thien_di:1":"111fd141f7af72788aebd4e1315244534cac009e47c4b6e27e30426aba6fbe7a","P2:thien_tuong:thien_di:1":"fd7eccfa45ac14e429ed1fcdf8ff140e32412d7e7a40c0b9fd166d3487b21565","P2:thien_luong:thien_di:1":"afceaa4c2e5dcac5d644e22625f2e8265b4ff96008b3c6c5fb4a73686a93e5da"})
});
export function deriveThienDiBatch2Records(read){
 const pin=V3_THIEN_DI_BATCH2_REGISTRATION;
 if(!equal(THIEN_DI_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_THIEN_DI_2_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_THIEN_DI_2_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),THIEN_DI_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_THIEN_DI_2_RECORD_IDENTITY');
 return records;
}
// Nô Bộc batch 2, registered and pinned the same way.
export const V3_NO_BOC_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'no-boc-batch2-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-batch2-cohort/candidates.authored.json',
 cohortSha256:'1a85cbab123b9cebf1eeec57c2fe9d64bf03044f8cee7c30ab7c24967108e601',
 contentDigests:Object.freeze({"P2:that_sat:no_boc:1":"2cc4f7719d5287f5453bcdb7359ba67f82d468f34919fe21e968de82d765f813"})
});
export function deriveNoBocBatch2Records(read){
 const pin=V3_NO_BOC_BATCH2_REGISTRATION;
 if(!equal(NO_BOC_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_NO_BOC_2_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_NO_BOC_2_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),NO_BOC_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_NO_BOC_2_RECORD_IDENTITY');
 return records;
}

// Phúc Đức batch 1 (palace family), registered together and pinned the same way.
export const V3_PHUC_DUC_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'phuc-duc-batch1-cohort',
 cohort:'docs/engineering/release-preparation/phuc-duc-batch1-cohort/candidates.authored.json',
 cohortSha256:'491a53c0c7ab4e2feda48222d6eecabfd31feaf6f91efc57c53f8283e77d684b',
 contentDigests:Object.freeze({'P2:thien_co:phuc_duc:1':'b88b75f42574f874999d0536a04274e9589076c9cc58c3bb5e80e2fb548f09c5','P2:thien_dong:phuc_duc:1':'e3589366a7268e1f94dcffdab691ef130b1480c022e437a5e4fe7d5395587266','P2:thien_dong:phuc_duc:2':'cfe6f5c2ef9cc51b9e4370d7256beffaca1a58301cb0fedf0a670f131a0f6623','P2:thai_am:phuc_duc:1':'d1b1a6b6582efa9cd22f86422714e1803896026410401763b7553afc25ad1f62'})
});
export function derivePhucDucBatch1Records(read){
 const pin=V3_PHUC_DUC_BATCH1_REGISTRATION;
 if(!equal(PHUC_DUC_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_PHUC_DUC_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PHUC_DUC_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),PHUC_DUC_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_PHUC_DUC_RECORD_IDENTITY');
 return records;
}
// Tử Tức and Phụ Mẫu batch 1 (palace family), registered together and pinned the same way.
export const V3_TU_TUC_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-batch1-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-batch1-cohort/candidates.authored.json',
 cohortSha256:'a8eb5cf194d2c0293cf9afd4e53d7a00cb1cabca30eb866b23465d10fcc23da0',
 contentDigests:Object.freeze({"P2:vu_khuc:tu_tuc:1":"272899f654a6cc93a137b576d6754fb7de8a92653234b362d4f064a51b0c433d","P2:liem_trinh:tu_tuc:1":"b197e47257aba73bf5944b77a8e7b9484e7cfe5d2779316b40c0af4fbd4cca7c","P2:thien_phu:tu_tuc:1":"a760081b9a2811321fc7d6bf7c506b26355e6ea27aa1abf299906df69414932a","P2:cu_mon:tu_tuc:1":"bca52482c77c64efa5049492094d33cf18a7b8af3d2e101f2b929022fe5dc289","P2:thien_luong:tu_tuc:1":"1fd1fc71bd42089adfe48656e14b9879101144159e1feaf5dc4697b68f2d6bc9"})
});
export const V3_PHU_MAU_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-batch1-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-batch1-cohort/candidates.authored.json',
 cohortSha256:'c4b4c19bf8fbd051fe02825dd3ee59dc28d451a0b3cb426d85bc24affcc52223',
 contentDigests:Object.freeze({"P2:tu_vi:phu_mau:1":"e01e73893b4658fb5e2646942095d76bc26d453b2fb95bc81da3bc185056ddce","P2:liem_trinh:phu_mau:1":"93baf0811bb8760977d4ec708cc31732bad3933902562de47ce6ddd13f086a9e","P2:thien_phu:phu_mau:1":"8612976d939be7a5578d5f4b88954f77c2ffae4c33ecd93f787e4db6650707e5","P2:thien_tuong:phu_mau:1":"2a7e38374f73c8d08532a4c5d47cd0fa86387cf924342694dc4b81663c9b625c"})
});
function derivePinnedPalaceCohort(read,pin,ids,code){
 if(!equal(ids,Object.keys(pin.contentDigests)))throw Error(`V3_${code}_REGISTRY_SCOPE`);
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error(`V3_${code}_COHORT_PIN`);
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),ids)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error(`V3_${code}_RECORD_IDENTITY`);
 return records;
}
export const deriveTuTucBatch1Records=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_BATCH1_REGISTRATION,TU_TUC_BATCH1_UNIT_IDS,'TU_TUC');
export const V3_PHU_MAU_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-batch2-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-batch2-cohort/candidates.authored.json',
 cohortSha256:'ad72d0131f4d93f8c670eab4067b822f99b96c8118c8522db4ac219e4219358f',
 contentDigests:Object.freeze({"P2:vu_khuc:phu_mau:1":"a09b204fff4d1367fc9885021bc4d20995627e568ebcd31a2456ee473a4605b8","P2:that_sat:phu_mau:1":"e084f7eeaa82e8da94ca1e0677bcd3e2ea5ed3d9f097489482240175cc8d0fa2","P2:pha_quan:phu_mau:1":"cc72efa68e5afa7b701ac4198aa11fc5d19b04b6d8c57329de67df2c8c281b4f"})
});
export const derivePhuMauBatch2Records=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_BATCH2_REGISTRATION,PHU_MAU_BATCH2_UNIT_IDS,'PHU_MAU_2');
export const derivePhuMauBatch1Records=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_BATCH1_REGISTRATION,PHU_MAU_BATCH1_UNIT_IDS,'PHU_MAU');

// Phu Thê batch 1 (palace family), registered together and pinned the same way.
export const V3_PHU_THE_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'phu-the-batch1-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-batch1-cohort/candidates.authored.json',
 cohortSha256:'314aac18660e5b37ba9a6be0005e1164a4e8da67d6dc2ef94045047d3963d62d',
 contentDigests:Object.freeze({'P2:liem_trinh:phu_the:1':'8a68aca129aa45798a57ec5f0d6392849d7beaa35bf64cdc015a7cf6cffee0a3','P2:that_sat:phu_the:1':'8ead6b48d59d780a014c5d6a4be78287ca9f9818678f3c3299f1be1d50a12100','P2:thien_co:phu_the:1':'c5b0fe3b2a71c464bf66e1b877c8b6c940b5d15b4a5c65cbae775e0ffd86d88b','P2:thien_luong:phu_the:1':'74de262e354e3ae4a288b39039d6953888575fd91a46a807c0a14bae0e6e4a9b'})
});
export function derivePhuTheBatch1Records(read){
 const pin=V3_PHU_THE_BATCH1_REGISTRATION;
 if(!equal(PHU_THE_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_PHU_THE_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PHU_THE_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),PHU_THE_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_PHU_THE_RECORD_IDENTITY');
 return records;
}
// Phúc Đức batch 2 (palace family), registered together and pinned the same way.
export const V3_PHUC_DUC_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'phuc-duc-batch2-cohort',
 cohort:'docs/engineering/release-preparation/phuc-duc-batch2-cohort/candidates.authored.json',
 cohortSha256:'8c8565cbd5b6beeb7728c4e7a95f1f2cd3ac97e8859644f1ed68c94ae09e260b',
 contentDigests:Object.freeze({'P2:tu_vi:phuc_duc:1':'847098e10b3a229f233088293d3bec76b16afa0300ffc89ca30b7798df8b76e4','P2:cu_mon:phuc_duc:1':'70f5c007c2db305b31eeb2a4f1994cf7e7383a77a52835b53b9a1caceaef88ce','P2:thien_tuong:phuc_duc:1':'0b17e84c0d98e49917c8db1ce3833da52a0d7a32d1d2029cc3a062dc457ab3cd','P2:pha_quan:phuc_duc:1':'c9a3a99f734a0f7ad944a2ebe37873911a567f0ec229cd1442fb3f399d417fb7'})
});
export function derivePhucDucBatch2Records(read){
 const pin=V3_PHUC_DUC_BATCH2_REGISTRATION;
 if(!equal(PHUC_DUC_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_PHUC_DUC_2_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PHUC_DUC_2_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),PHUC_DUC_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_PHUC_DUC_2_RECORD_IDENTITY');
 return records;
}
// Điền Trạch batch 1 (palace family), registered together and pinned the same way.
export const V3_DIEN_TRACH_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-batch1-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-batch1-cohort/candidates.authored.json',
 cohortSha256:'f50946e50268f71cab248f850652410ba5ee664377a3e9a9b3bf325a8a05f16f',
 contentDigests:Object.freeze({'P2:liem_trinh:dien_trach:1':'e0e5f749806e6e5b8760e412a1da7ef86c640f43acfce54a7c1a8082ea041f68','P2:liem_trinh:dien_trach:2':'a914c2c057bcf43ee42e3570698efb5d9081badc4131b5bc8635d402c463af98'})
});
export function deriveDienTrachBatch1Records(read){
 const pin=V3_DIEN_TRACH_BATCH1_REGISTRATION;
 if(!equal(DIEN_TRACH_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_DIEN_TRACH_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_DIEN_TRACH_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),DIEN_TRACH_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_DIEN_TRACH_RECORD_IDENTITY');
 return records;
}

// Điền Trạch batch 3 (palace family), registered and pinned the same way.
export const V3_DIEN_TRACH_BATCH3_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-batch3-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-batch3-cohort/candidates.authored.json',
 cohortSha256:'c5989528e6c44fe79e5dd14f2b3efa6a165ea8f9744e3e8fd672e54e5439a219',
 contentDigests:Object.freeze({'P2:thien_tuong:dien_trach:1':'31e58f5bd0e43b223cf7344c521b006dd8cbc8f15bdf7fd36a0e0803c0dcb0b5'})
});
export function deriveDienTrachBatch3Records(read){
 const pin=V3_DIEN_TRACH_BATCH3_REGISTRATION;
 if(!equal(DIEN_TRACH_BATCH3_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_DIEN_TRACH_3_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_DIEN_TRACH_3_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),DIEN_TRACH_BATCH3_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_DIEN_TRACH_3_RECORD_IDENTITY');
 return records;
}

// Quan Lộc batch 3 (palace family), registered and pinned the same way.
export const V3_QUAN_LOC_BATCH3_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-batch3-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-batch3-cohort/candidates.authored.json',
 cohortSha256:'f364d1116ce3bdb1d80ced8dbe35640f9f87b161ee67e6d93b31463a5d27c9bf',
 contentDigests:Object.freeze({'P2:tu_vi:quan_loc:2':'69ac921bf415725023e26a0335085cc6e8369464d2754b9e5899d761a8d15bd1','P2:pha_quan:quan_loc:4':'1f9f254a737b11772dfc9ca61ed9cbb68ccbf2a2c641ff6898b07c6beaa7e743'})
});
export function deriveQuanLocBatch3Records(read){
 const pin=V3_QUAN_LOC_BATCH3_REGISTRATION;
 if(!equal(QUAN_LOC_BATCH3_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_QUAN_LOC_3_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_QUAN_LOC_3_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),QUAN_LOC_BATCH3_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_QUAN_LOC_3_RECORD_IDENTITY');
 return records;
}

// Huynh Đệ batch 1 (palace family), registered together and pinned the same way.
export const V3_HUYNH_DE_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-batch1-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-batch1-cohort/candidates.authored.json',
 cohortSha256:'e52ae13c9b5aec594a7bf82f6e8dca107e4cf38f363ddeb2a882532323459894',
 contentDigests:Object.freeze({'P2:tu_vi:huynh_de:1':'e975b5e9f96d8a56612149ece115ccc7faca972f9bc3cedde23c0043729c994b','P2:thien_phu:huynh_de:1':'deccd03e55e81ed67ff3e1f018535451630d3180fcacfdc94bd3f06929fec150'})
});
export function deriveHuynhDeBatch1Records(read){
 const pin=V3_HUYNH_DE_BATCH1_REGISTRATION;
 if(!equal(HUYNH_DE_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_HUYNH_DE_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_HUYNH_DE_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),HUYNH_DE_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_HUYNH_DE_RECORD_IDENTITY');
 return records;
}
// Huynh Đệ batch 2 (palace family), registered and pinned the same way.
export const V3_HUYNH_DE_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-batch2-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-batch2-cohort/candidates.authored.json',
 cohortSha256:'b0755db1d12e76441478642ca401dc51dd2925a0fdd04d7ad7dc770e96eea3c3',
 contentDigests:Object.freeze({'P2:that_sat:huynh_de:1':'e6ba5eaea7f9dcf44fadd134e9f5a833f4cd39563c9eab61dec7a1b58eca8c75'})
});
export const deriveHuynhDeBatch2Records=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_BATCH2_REGISTRATION,HUYNH_DE_BATCH2_UNIT_IDS,'HUYNH_DE_2');
// Điền Trạch batch 4 (palace family), registered and pinned the same way.
export const V3_DIEN_TRACH_BATCH4_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-batch4-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-batch4-cohort/candidates.authored.json',
 cohortSha256:'746ded8787ecf7f6c7351fc5cb5490f0761401eb1f5bc82671ed161ca2af27cf',
 contentDigests:Object.freeze({'P2:tu_vi:dien_trach:1':'5aa671119646d2f398b2354b5508a1f67b333976329eb87d5ede80d6f07d0360','P2:thien_co:dien_trach:1':'f30b62de1bf329a2cab94f76ac27e7e877443bb97e7d6917a851d91329234d34','P2:thien_phu:dien_trach:1':'b0fcd0e5591ff142b8a1985df08a14ee995c51a5ddc72d208f56af22a479494c','P2:thien_luong:dien_trach:1':'36fbf4f1ec5bd1a9b4724d404a4220854442d0cb0a528bd5d7513e75a332caf0'})
});
export function deriveDienTrachBatch4Records(read){
 const pin=V3_DIEN_TRACH_BATCH4_REGISTRATION;
 if(!equal(DIEN_TRACH_BATCH4_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_DIEN_TRACH_4_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_DIEN_TRACH_4_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),DIEN_TRACH_BATCH4_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_DIEN_TRACH_4_RECORD_IDENTITY');
 return records;
}

// Decisions-2 palace cohorts, registered and pinned the same way (WITHHELD until their decisions are active and each is reviewed).
export const V3_DIEN_TRACH_D2_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-d2-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-d2-cohort/candidates.authored.json',
 cohortSha256:'057b519a329775dc72b122007e1f979166d9e6e87ba46ecee7dbf005a420bbfa',
 contentDigests:Object.freeze({"P2:pha_quan:dien_trach:1":"07ba429df01917de02b058bb12a36254c08fffb1bf3115cbb60633b4f67451e1","P2:thien_dong:dien_trach:1":"d886f6c4876c1d6f2ffcf6eb50e9de15608ff61c64263f369f551704f37c91d7"})
});
export const deriveDienTrachD2Records=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_D2_REGISTRATION,DIEN_TRACH_D2_UNIT_IDS,'DIEN_TRACH_D2');
export const V3_HUYNH_DE_D2_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-d2-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-d2-cohort/candidates.authored.json',
 cohortSha256:'433d5968277240c9f45e7bb874f031ef421d18221ca9f357a928ed66da4b4630',
 contentDigests:Object.freeze({"P2:thien_tuong:huynh_de:1":"e9fa772dc18f942b2b871504df381b32c6961cf002c4c9ca3d49cc3681cb640f"})
});
export const deriveHuynhDeD2Records=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_D2_REGISTRATION,HUYNH_DE_D2_UNIT_IDS,'HUYNH_DE_D2');
export const V3_PHU_THE_D2_REGISTRATION=Object.freeze({
 cohortId:'phu-the-d2-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-d2-cohort/candidates.authored.json',
 cohortSha256:'ee5fbaccd4d9cc26801b9b63401b5e459d9bd980d1c4b64efd82e7f663331df4',
 contentDigests:Object.freeze({"P2:thien_dong:phu_the:1":"145e7882e1c27c756d53176b8ddf2dd64db99f67fadc1871de56b505711b2f82"})
});
export const derivePhuTheD2Records=read=>derivePinnedPalaceCohort(read,V3_PHU_THE_D2_REGISTRATION,PHU_THE_D2_UNIT_IDS,'PHU_THE_D2');
/**
 * Same-ID SOURCE successors of palace-family records (the general form of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS, which keeps its own path).
 * A text revision (REVISIONS-n) can never change a unit's encoded definition or servedUnder; a source successor can, and only this way:
 *  - the successor unit is registered in the append-only palace-successor-pins.v1.json (palaceSuccessors.js) against the frozen base
 *    unit digest; the frozen base packet, base cohort file and base registration pin below are unchanged and still derived and verified;
 *  - each entry pins the successor cohort file, the base record digest it replaces, the base and successor unit digests and the new
 *    content digest; the record replaces the base record in place, under the same id/token, and its lineage records `supersedes`;
 *  - at most one successor per unit id (append a new entry for a new unit; never edit or remove one);
 *  - governance: no source successor for a released or once-approved record. `baseDecisions` is the record's exact ledger history at
 *    registration (rejections only); the build (buildV3Release.mjs palaceSourceSuccessorProblem) requires the ledger to start with
 *    exactly that history, refuses any approval of a digest other than the successor's own, and binds every later decision to a
 *    successor digest. Such a record's only governed change is the post-release QA-finding text revision (v3Revisions.js), which
 *    cannot change the definition.
 * The successor is registered WITHHELD: no review, approval or release exists for its digest, and no decision on the base transfers.
 */
// A data path read through `read` (palaceSuccessors.js is not imported here; backendHardening pins this module's semantic imports).
const V3_PALACE_SUCCESSOR_PINS_PATH='backend/src/knowledge/semantics/interpretationV3/palace-successor-pins.v1.json';
export {V3_PALACE_SUCCESSOR_PINS_PATH};
export const V3_PALACE_SOURCE_SUCCESSORS=Object.freeze([Object.freeze({
 cohortId:'phu-the-d2-r2-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-d2-r2-cohort/candidates.authored.json',
 cohortSha256:'303fb1700ff16c8b1228dc90e1e1cf8e96d8ccd2cacf0270706b2a893de42178',
 unitId:'P2:thien_dong:phu_the:1',
 baseCohortId:'phu-the-d2-cohort',
 baseDigest:'145e7882e1c27c756d53176b8ddf2dd64db99f67fadc1871de56b505711b2f82',
 baseUnitDigest:'a9ffd5914545b194080b3db308318beb94292d7c8733a7accf1adc2c8ce93ad9',
 successorUnitDigest:'66eb3b99b1034395748e6d80d5df8765d09238e4063c3780aaa25c1ef23c0867',
 // The record's exact AI ledger history at registration, rejections only: the recorded rejection of 145e7882 (Văn Xương 空劫 arm
 // missing). The build requires the ledger to start with exactly these decisions and binds every later one to a successor digest.
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'145e7882e1c27c756d53176b8ddf2dd64db99f67fadc1871de56b505711b2f82',reportSha256:'c82ea601d9c482f129a9046601aacb755d76fda109a752924c219194bb6f24f9'})]),
 contentDigest:'a30ebd31769d32e4144344f38a747a5e68fbb467f17c30017f9c7aa3e0a05548'
}),
 // Batch E r2 (batch-e-r2-cohorts): rejections recorded 2026-11-13; each baseDecisions is that recorded rejection.
Object.freeze({
 cohortId:'no-boc-e-r2-vk1-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-e-r2-vk1-cohort/candidates.authored.json',
 cohortSha256:'67f2429a642153eaa2ef696f24e86d5d82dcbffb45eeb2a8bb20651942367f16',
 unitId:'P2:vu_khuc:no_boc:1',
 baseCohortId:'no-boc-e-cohort',
 baseDigest:'d901e740d21318d5571c8d15e7afae1e47256f60ff99446d2c789ef1ace1ba1a',
 baseUnitDigest:'fac3b6988540f8776172882ca9143bdeac6889a71702a2338b0147f8b0c35e84',
 successorUnitDigest:'c1fcb018ca77835e12a176de71b207ebf78da133ceeab83cc7aa396e3d6cfca7',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'d901e740d21318d5571c8d15e7afae1e47256f60ff99446d2c789ef1ace1ba1a',reportSha256:'0d3a061eb29a4a120e1acf4dd7e5c4dc3c1a09c5551dcfb3cd033c7bf05cc823'})]),
 contentDigest:'f748eed60407e192be01eafcdd6ed5eac407373cba2692a3d5d4a2b2ff31b726'
}),
Object.freeze({
 cohortId:'no-boc-e-r3-td2-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-e-r3-td2-cohort/candidates.authored.json',
 cohortSha256:'38d485020a2d510ed28707303a4524abfd540164f89a3703c0f8b7244da4605e',
 unitId:'P2:thien_dong:no_boc:2',
 baseCohortId:'no-boc-e-cohort',
 baseDigest:'0cfe4cdc526c74a96a4496c59aa21b0fe99f45224a001f29696f08b9d2a3301a',
 baseUnitDigest:'5e3e16452c68b72d6c4a3b3862147f24308ea25bd2c4cecef295e5018a8003ad',
 priorCohortId:'no-boc-e-r2-td2-cohort',
 priorUnitDigest:'2d79ab295a55c8a3df0b97c53a07e5ab5c76fa2f5759bb58029fece14ac95570',
 successorUnitDigest:'f52be39d49755536a649aa3334bf6a9a2e1c6518abbfd10f0ab96548cc5052a8',
 baseDecisions:Object.freeze([
  Object.freeze({decision:'rejected',reviewedDigest:'0cfe4cdc526c74a96a4496c59aa21b0fe99f45224a001f29696f08b9d2a3301a',reportSha256:'c3202abd7e74fe2ea3a1fe992e25893597908360dcc6af805fbf2902b5245fc4'}),
  Object.freeze({decision:'rejected',reviewedDigest:'8b8a776854f3195ba2f5180259854da8127bc3548dd806a24e271ea22753b8a9',reportSha256:'dd94ce118bcb428203ee79bf9b75df6c32062e62c93d5def7ab8172660fd3dd5'})
 ]),
 contentDigest:'f6ccc4791b39bc290c4049ae2e707c729177a09c843caed2f680737069c24e13'
}),
Object.freeze({
 cohortId:'no-boc-e-r2-td3-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-e-r2-td3-cohort/candidates.authored.json',
 cohortSha256:'9a3296ff1f10cb052092abe57498fc70881ff63dfed693dd957ec9efde5addb9',
 unitId:'P2:thien_dong:no_boc:3',
 baseCohortId:'no-boc-e-cohort',
 baseDigest:'8c9ac9915848ed0a9fa8f9ad41c04a71824a79548e4cb20e7d39a0a2628734b5',
 baseUnitDigest:'431bcd7f14d862de2211c099fd0f1ea0084a9b091a248acbc5a75f16fdb8a9f0',
 successorUnitDigest:'3476444f8c867c4793feb139eda9a3e8a19bbd4dc6327dc8f749af742a997163',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'8c9ac9915848ed0a9fa8f9ad41c04a71824a79548e4cb20e7d39a0a2628734b5',reportSha256:'348f4fc87b4b978fb32794a87ee4896a1037d117bf041c8c93516abcae854260'})]),
 contentDigest:'3b91bcdc589054551f52341f5d3ca6211dedb22108d05cfc27ce061832f26f25'
}),
Object.freeze({
 cohortId:'dien-trach-e-r2-vk3-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-e-r2-vk3-cohort/candidates.authored.json',
 cohortSha256:'ad5c2517c51ed7fc7085ef92e6afd63e1480d2d34c0256c955d01ec66f3b7059',
 unitId:'P2:vu_khuc:dien_trach:3',
 baseCohortId:'dien-trach-e-cohort',
 baseDigest:'bd98fc113401b565e567ce89f353e90e37142928caaabe5391d3aed2abd033a2',
 baseUnitDigest:'a91de14fd7aa9c8d8aecd470390724d80d3759d976e34940062337cab6a00ebe',
 successorUnitDigest:'1e3d38eaa88816ee5e8233661ddcc13dedb7a89d122484b52cf5132ba495c0e7',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'bd98fc113401b565e567ce89f353e90e37142928caaabe5391d3aed2abd033a2',reportSha256:'af6db97240f34f7559f4822ecd102d4c3a7111d35fe2a5161cd5f8d109640da8'})]),
 contentDigest:'594d7ccdf4f6fa4d726e9c0a7f89a3eaffad0b3a70df16d68812f48894463599'
}),
Object.freeze({
 cohortId:'huynh-de-e-r2-lt3-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-e-r2-lt3-cohort/candidates.authored.json',
 cohortSha256:'1a3c3cf07720f471464c630f7d601acd5d210d03273008a1735615d7df7c8843',
 unitId:'P2:liem_trinh:huynh_de:3',
 baseCohortId:'huynh-de-e-cohort',
 baseDigest:'2248170bc695417a49c9c137de90b6b06c5f9977869732781ae13ff4c8db141c',
 baseUnitDigest:'a73b3dc28c2c1489675889246a2d3688908957971d710c4fd67560a82444fc95',
 successorUnitDigest:'4a5ed98a7d84a232773eef031a24cb78621ff113fd9e247c006e25c7abcd2646',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'2248170bc695417a49c9c137de90b6b06c5f9977869732781ae13ff4c8db141c',reportSha256:'7b36d8f3d943941d52e01b93cb86aad435b02201608f2b4ebbf990e7a6409ca2'})]),
 contentDigest:'64ed993e5597331b23d5a6b7e9f43eebdf6215245cb0acee22ea34b0b8070167'
}),
 // Batch BR1 r3 (huynh-de-br1r3-cohort): the negated 廟旺 grade arm corrected to not(or(M, V)) (recorded rejection 2026-11-16).
Object.freeze({
 cohortId:'huynh-de-br1r3-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-br1r3-cohort/candidates.authored.json',
 cohortSha256:'cbae30c186a0bb2c795e6581ccf5463b5015e672bae094dd802e6dbb458d95ed',
 unitId:'P2:thien_co:huynh_de:1',
 baseCohortId:'huynh-de-br1r2-cohort',
 baseDigest:'a1a30448d1c3b4ba9440ebb6c56652b72d1ed9549e058d65358f3b2e3d89e251',
 baseUnitDigest:'30ea5332ef1838c9bab5207db72100caa2604265e1d382e3eacdd3045ae6aee5',
 successorUnitDigest:'f5ad5abf1faa2959227daf62d8468a28ccf5bb048ffac603a3e100649ad947ed',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'a1a30448d1c3b4ba9440ebb6c56652b72d1ed9549e058d65358f3b2e3d89e251',reportSha256:'e0da477e59ab895053e1d7ad393184b0ef5ab051a364de37d4f0f5b889775ac4'})]),
 contentDigest:'a5607774293dfb7d43d1b62a3460dc49fab30909d31c77ad6249f952036df78b'
}),
 // NOD-wave r2 source-grounded successors for the 2 unapproved NOD-wave units (DRIFT-S14-01; the other 6 units already have #740 approved REVISIONS-28 on origin/main and their r2 packets stay staged under docs/engineering/release-preparation/nod-wave-r2-units/).
 Object.freeze({
 cohortId:'no-boc-nod-r2-lt1-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-nod-r2-lt1-cohort/candidates.authored.json',
 cohortSha256:'422b44748aee01f6784d65ad2c93e7938ccd8b40381bfe66c516603d4677f0c7',
 unitId:'P2:liem_trinh:no_boc:1',
 baseCohortId:'no-boc-nod-cohort',
 baseDigest:'b6d5604cd4cdcfdbe16ed2457733e0aaa3a9d8e899fe6519439fe9194215fea1',
 baseUnitDigest:'24046a5eb8699ec394e9185a33700618bd34692af41a009447d9592a2d2024ac',
 successorUnitDigest:'4f17490ce2313b70dc18486718d9b7757de63c5eb183ae24350b6bf40a284889',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'b6d5604cd4cdcfdbe16ed2457733e0aaa3a9d8e899fe6519439fe9194215fea1',reportSha256:'52e5c81c3a5778b31d80ac3eb8ee833137e3fa8e4d16b7fffbd386479dcd7a39'})]),
 contentDigest:'f791aada9a0047d9c7f7a38e2dcf172c2ec8fb512a6eaec0e425522628f7e6ac'
}),
 Object.freeze({
 cohortId:'tai-bach-nod-r2-tl1-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-nod-r2-tl1-cohort/candidates.authored.json',
 cohortSha256:'b3e3a858dc8a7af7078a7f4dab2971bcf198e7c90ba2012d6a93477718f42087',
 unitId:'P2:thien_luong:tai_bach:1',
 baseCohortId:'tai-bach-nod-cohort',
 baseDigest:'e25accf089599787cb718e73e8c006ffef3a176b1b0ef7b4895e6830bbc86f05',
 baseUnitDigest:'b22328498b870597f7922924f699fc5d44ddfa9e85c593120efb6d63d39569d3',
 successorUnitDigest:'2d946213469d7d5e50c255d8150a4f9b1b157d55c9b919acf193a306cc2fa840',
 baseDecisions:Object.freeze([Object.freeze({decision:'rejected',reviewedDigest:'e25accf089599787cb718e73e8c006ffef3a176b1b0ef7b4895e6830bbc86f05',reportSha256:'640bd227cf226eb461b8c5fcc6199cf18dfd3ee587a7caf83d2d6d56d88ab1a2'})]),
 contentDigest:'2a7f5ede5df2931c3c5606017178e5a403549cfbbc36d1701b886d147c3e05ed'
})]);
/** records: the derived packet records; returns them with each registered source successor substituted in place. Fails closed. */
export function applyPalaceSourceSuccessors(read,records,registrations=V3_PALACE_SOURCE_SUCCESSORS){
 const fail=m=>{throw Error('V3_SOURCE_SUCCESSOR_'+m);},out=[...records],seen=new Set();
 const pinsText=lfRead(read,V3_PALACE_SUCCESSOR_PINS_PATH);let pins;try{pins=parseStrictJson(pinsText);}catch{fail('REGISTRY');}
 const unitOf=(cohortId,unitId)=>{const pin=PREPARED_PALACE_SOURCES[cohortId]?.units;if(!pin)fail('IDENTITY');const t=lfRead(read,pin.path);if(t===null||sha256Hex(t)!==pin.sha256)fail('PACKET_PIN');
  const found=parseStrictJson(t).units.filter(u=>u.unitId===unitId);if(found.length!==1)fail('IDENTITY');return {unit:found[0],path:pin.path};};
 for(const pin of registrations){
  if(seen.has(pin.unitId)||V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS.some(q=>q.unitId===pin.unitId))fail('DUPLICATE');seen.add(pin.unitId);
  // The pinned file must be the very file derivePreparedPalaceCohort reads for this cohort id.
  if(pin.cohort!==`docs/engineering/release-preparation/${pin.cohortId}/candidates.authored.json`||sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)fail('COHORT_PIN');
  const base=unitOf(pin.baseCohortId,pin.unitId),prior=pin.priorCohortId?unitOf(pin.priorCohortId,pin.unitId):base,next=unitOf(pin.cohortId,pin.unitId);
  const priorUnitDigest=pin.priorUnitDigest??pin.baseUnitDigest;
  // The encoding registry names exactly this base/prior and this successor (id AND digest), so the record is the executed definition.
  const families=(pins?.families??[]).filter(f=>Object.hasOwn(f.units??{},pin.unitId)),family=families.at(-1);
  if(reviewedDigest(base.unit)!==pin.baseUnitDigest||reviewedDigest(prior.unit)!==priorUnitDigest||reviewedDigest(next.unit)!==pin.successorUnitDigest||next.unit.supersedes?.unitDigest!==priorUnitDigest
   ||!family||family.units[pin.unitId]!==pin.successorUnitDigest||family.packetRef!==next.path
   ||family.supersedes?.[pin.unitId]?.unitDigest!==priorUnitDigest||family.supersedes[pin.unitId].packetRef!==prior.path)fail('UNIT_IDENTITY');
  const i=out.findIndex(r=>r.definition.unitId===pin.unitId),found=derivePreparedPalaceCohort(read,pin.cohortId).records;
  if(i<0||out[i].contentDigest!==pin.baseDigest||found.length!==1||found[0].definition.unitId!==pin.unitId||found[0].contentDigest!==pin.contentDigest
   ||found[0].definition.lineage.unit.supersedes?.unitDigest!==priorUnitDigest)fail('IDENTITY');
  out[i]=found[0];
 }
 return out;
}
export const V3_PHUC_DUC_D2_REGISTRATION=Object.freeze({
 cohortId:'phuc-duc-d2-cohort',
 cohort:'docs/engineering/release-preparation/phuc-duc-d2-cohort/candidates.authored.json',
 cohortSha256:'07a3351f88de5e339a76f416d555c93d98cb4f67d5f82926ebd850a0d3350aa0',
 contentDigests:Object.freeze({"P2:thai_duong:phuc_duc:1":"5c0a6e5416dda7fe75edac106cbd9705fdd965583bce19a9d5c36e4113624a84","P2:thien_phu:phuc_duc:1":"ec3b8118d6635fb8e42ab5018c9fe9ae1ba39c3d5fb054c60a74a348463d1d65"})
});
export const derivePhucDucD2Records=read=>derivePinnedPalaceCohort(read,V3_PHUC_DUC_D2_REGISTRATION,PHUC_DUC_D2_UNIT_IDS,'PHUC_DUC_D2');
export const V3_TAI_BACH_D2_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-d2-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-d2-cohort/candidates.authored.json',
 cohortSha256:'2d0c585828741749c5cd87664d70387188d9bdd2a5b21bb2dcfe2887b60c76c6',
 contentDigests:Object.freeze({"P2:thien_tuong:tai_bach:2":"bcb78003d7e9e176dcf9c1b6ca089f3678d8736e71e2f716f6eebe269223d405","P2:thien_tuong:tai_bach:3":"8ba57ec3f5f92bbb3441fbddde10d6d30729db12149f72890bf0435948177653"})
});
export const deriveTaiBachD2Records=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_D2_REGISTRATION,TAI_BACH_D2_UNIT_IDS,'TAI_BACH_D2');
export const V3_TAT_ACH_D2_REGISTRATION=Object.freeze({
 cohortId:'tat-ach-d2-cohort',
 cohort:'docs/engineering/release-preparation/tat-ach-d2-cohort/candidates.authored.json',
 cohortSha256:'79406a053705934e2edbe1c63c01ff7004bb3e2b00180b6c6402b7404fc8aeb4',
 contentDigests:Object.freeze({"P2:cu_mon:tat_ach:1":"5b5488145ea279dced32d9ebc2f74ecf7d2531cf238411df880021b8a17bb005"})
});
export const deriveTatAchD2Records=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_D2_REGISTRATION,TAT_ACH_D2_UNIT_IDS,'TAT_ACH_D2');
export const V3_TU_TUC_D2_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-d2-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-d2-cohort/candidates.authored.json',
 cohortSha256:'da68664c254e79c83aebde92243cff3e93581f4bfdc6736210fecdbad1c43754',
 contentDigests:Object.freeze({"P2:thien_tuong:tu_tuc:1":"01b2fcbbd5c95911a4a2864839858a2c0d6f78d494d676ac66fd1999c2b8da8d"})
});
export const deriveTuTucD2Records=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_D2_REGISTRATION,TU_TUC_D2_UNIT_IDS,'TU_TUC_D2');
// Batch E palace cohorts (v3-p2-batch-e-units), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_TU_TUC_E_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-e-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-e-cohort/candidates.authored.json',
 cohortSha256:'1772a9e1ca95a63f9bbf747c5c7cf85b7217ca0371b096c2e3e80af0bb344760',
 contentDigests:Object.freeze({"P2:that_sat:tu_tuc:1":"e83bba9fd628e364bda95ee58438c0ce1094b7b7194e7600726f4a334d13fe56","P2:that_sat:tu_tuc:2":"7e9978271998a77b8ba08cfe48be139aebf3ef1ef0f0f0dea4f1ae0a891e134b"})
});
export const deriveTuTucERecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_E_REGISTRATION,TU_TUC_E_UNIT_IDS,'TU_TUC_E');
export const V3_NO_BOC_E_REGISTRATION=Object.freeze({
 cohortId:'no-boc-e-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-e-cohort/candidates.authored.json',
 cohortSha256:'3d9d8551f21d3ddc9eac99f334e3d33117b8145331fcbdf8b89e0db3ae9eaedd',
 contentDigests:Object.freeze({"P2:vu_khuc:no_boc:1":"d901e740d21318d5571c8d15e7afae1e47256f60ff99446d2c789ef1ace1ba1a","P2:vu_khuc:no_boc:2":"f91d00eb6acd058a8bb0f07beffada55d650ffd6452d27c8508f3972c18bcde6","P2:vu_khuc:no_boc:3":"b94698fe52f091b559a6e82a11e4a546c9d97df43243dffa971221069e7d2183","P2:vu_khuc:no_boc:4":"0099e8d4230c69c71d7abbe8e1ef7e46019f095783c620a5ea12fda817be30f8","P2:vu_khuc:no_boc:5":"6f68423eadf21a1c97c5d344910ab03967fe78f4494c4c1d1ce09d8f16b4bec3","P2:thien_dong:no_boc:1":"6b40f334f5e94422136136c71e85d9137f2d3dced9802fbf102456c36ee7e0bb","P2:thien_dong:no_boc:2":"0cfe4cdc526c74a96a4496c59aa21b0fe99f45224a001f29696f08b9d2a3301a","P2:thien_dong:no_boc:3":"8c9ac9915848ed0a9fa8f9ad41c04a71824a79548e4cb20e7d39a0a2628734b5"})
});
export const deriveNoBocERecords=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_E_REGISTRATION,NO_BOC_E_UNIT_IDS,'NO_BOC_E');
export const V3_DIEN_TRACH_E_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-e-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-e-cohort/candidates.authored.json',
 cohortSha256:'d819cbdb0ad3e97f429e806f90c385c6075db40c3512dca5435dcc6dd8947c1b',
 contentDigests:Object.freeze({"P2:vu_khuc:dien_trach:1":"f3d3bdd03aacfbcbc2a40653c8709dd3086e764493c14648225653bc8d0da42b","P2:vu_khuc:dien_trach:2":"33ecf90a6c673826d8b51a28368e42837fdd9e7fa7bcb37261ace8e2b8484350","P2:vu_khuc:dien_trach:3":"bd98fc113401b565e567ce89f353e90e37142928caaabe5391d3aed2abd033a2"})
});
export const deriveDienTrachERecords=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_E_REGISTRATION,DIEN_TRACH_E_UNIT_IDS,'DIEN_TRACH_E');
export const V3_HUYNH_DE_E_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-e-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-e-cohort/candidates.authored.json',
 cohortSha256:'624c066b4509802458741de8c33180e81769a8564fbfc6c91a1b545cc12597f0',
 contentDigests:Object.freeze({"P2:liem_trinh:huynh_de:1":"424e09c5f581c56ba86ddccd37f91958c33d02684a99cf92594a68b5a4e7d91d","P2:liem_trinh:huynh_de:2":"4e2df7ad136affa97a433157002612e936c442a1eb16c4e5145e86e67eeef9a9","P2:liem_trinh:huynh_de:3":"2248170bc695417a49c9c137de90b6b06c5f9977869732781ae13ff4c8db141c"})
});
export const deriveHuynhDeERecords=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_E_REGISTRATION,HUYNH_DE_E_UNIT_IDS,'HUYNH_DE_E');
// End of batch E registrations.
// Batch F palace cohorts (v3-p2-batch-f-units), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_PHU_MAU_F_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-f-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-f-cohort/candidates.authored.json',
 cohortSha256:'b4ea90fb036341121e8635e449a57a3dad4cbaed8da241ac13408fa95ad07e3e',
 contentDigests:Object.freeze({"P2:thien_dong:phu_mau:1":"922a0586da33e07dff2a15459bec552149e359798ce3cd97b471240a9d154905","P2:thien_dong:phu_mau:2":"6cf01d586af6f9b879fa9b78bc80bce1c44e777a459f5655d8a3122a28175ea4"})
});
export const derivePhuMauFRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_F_REGISTRATION,PHU_MAU_F_UNIT_IDS,'PHU_MAU_F');
export const V3_PHUC_DUC_F_REGISTRATION=Object.freeze({
 cohortId:'phuc-duc-f-cohort',
 cohort:'docs/engineering/release-preparation/phuc-duc-f-cohort/candidates.authored.json',
 cohortSha256:'79ee317d1e702315016e10252c37d171ba5920a24c7ed2d4a36b4b0acdc046b3',
 contentDigests:Object.freeze({"P2:vu_khuc:phuc_duc:1":"57df168c057d9a22f8f09f0f19c7b40526a8f1cc66d13e82c7fc13828c54ea21","P2:vu_khuc:phuc_duc:2":"d4ccafb1ec3c915a16dbd40bb0e3870f95948c08d3b7e906ef68cb691786e200"})
});
export const derivePhucDucFRecords=read=>derivePinnedPalaceCohort(read,V3_PHUC_DUC_F_REGISTRATION,PHUC_DUC_F_UNIT_IDS,'PHUC_DUC_F');
export const V3_TAI_BACH_F_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-f-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-f-cohort/candidates.authored.json',
 cohortSha256:'0fd997582993b4a0ae3b171919025d1f465af0af9660a108a79012f9f0631403',
 contentDigests:Object.freeze({"P2:vu_khuc:tai_bach:1":"47a8c44195a0f072ff6f5c6b3ed4c21460e456b85e58773eeaeaae342989130b","P2:vu_khuc:tai_bach:2":"c776e3aaeb17ba2a5e814ae3a78d759c8ee950ae02a084e00d91616e37d779b4"})
});
export const deriveTaiBachFRecords=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_F_REGISTRATION,TAI_BACH_F_UNIT_IDS,'TAI_BACH_F');
export const V3_PHU_THE_F_REGISTRATION=Object.freeze({
 cohortId:'phu-the-f-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-f-cohort/candidates.authored.json',
 cohortSha256:'4019ed0c80b8b8e0f7952c53444722bfd6e30319e5fa0e3b12defcdc0678742c',
 contentDigests:Object.freeze({"P2:tham_lang:phu_the:1":"ddf77a5fd1b303f2308c7f7387ddff416a211e72633f40c2b7285351d4475c9a","P2:tham_lang:phu_the:2":"a30039c6f8d12edc5e73c93b27afe6273cf25491e83c80a2e8b9dea6ccec4694"})
});
export const derivePhuTheFRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_THE_F_REGISTRATION,PHU_THE_F_UNIT_IDS,'PHU_THE_F');
export const V3_TU_TUC_F_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-f-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-f-cohort/candidates.authored.json',
 cohortSha256:'3564d0cb787b085fb21c14cfef12eb66ac3ed5b3eabb5837d442973a71b63484',
 contentDigests:Object.freeze({"P2:pha_quan:tu_tuc:1":"94e5196d1a63964a36a4b71624e5c0e39f070e4e30b4fd56dc472599c07bda37","P2:pha_quan:tu_tuc:2":"aafde013833828f5fc64f44220b9dfb8ea927587bafba16e259a068ceccbec60"})
});
export const deriveTuTucFRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_F_REGISTRATION,TU_TUC_F_UNIT_IDS,'TU_TUC_F');
// End of batch F registrations.
// Batch G palace cohorts (v3-p2-batch-g-units), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_QUAN_LOC_G_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-g-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-g-cohort/candidates.authored.json',
 cohortSha256:'5cb4cd2f024506f6b246101b3aa86fb3d8004e4b063d5a411df30e2bc90cbb6e',
 contentDigests:Object.freeze({"P2:thien_luong:quan_loc:1":"3bb2d2a4008a483457a6cb8fa5222e53db2d08dd13dae0f361a02afab72baf53","P2:thien_luong:quan_loc:2":"6678d105ed5ab05923fbd55096094f9c480fe9c0a271a4ced5e4fdfc26415838","P2:thien_phu:quan_loc:1":"3cfa3ef6cba3248f0cf4d284d94ea9de2b4cbe323461cc6f344e3d83d22e8e40"})
});
export const deriveQuanLocGRecords=read=>derivePinnedPalaceCohort(read,V3_QUAN_LOC_G_REGISTRATION,QUAN_LOC_G_UNIT_IDS,'QUAN_LOC_G');
export const V3_TU_TUC_G_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-g-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-g-cohort/candidates.authored.json',
 cohortSha256:'3a7fe5faa014e1112ad214fb87bd81a6d827e81effcfb8c4003cf82dda35b23a',
 contentDigests:Object.freeze({"P2:tu_vi:tu_tuc:1":"ec395acd3661caf08639271049cfef6f0aeeb6386a79ed8925a7b6f05c4dc038"})
});
export const deriveTuTucGRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_G_REGISTRATION,TU_TUC_G_UNIT_IDS,'TU_TUC_G');
// End of batch G registrations.
// Batch H palace cohorts (v3-p2-batch-h-units), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_PHU_MAU_H_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-h-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-h-cohort/candidates.authored.json',
 cohortSha256:'6fe363ba0bb8920c4b31304439ee8818c72dd452f342050a2a9f970a17c889c6',
 contentDigests:Object.freeze({"P2:thai_am:phu_mau:6":"877ae5bbaf529b31148857de9a0c5c7cef786aff81356bc46f65cf064cdb0607"})
});
export const derivePhuMauHRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_H_REGISTRATION,PHU_MAU_H_UNIT_IDS,'PHU_MAU_H');
export const V3_TU_TUC_H_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-h-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-h-cohort/candidates.authored.json',
 cohortSha256:'7fbd182062d7aa681764f48d52ad6d349dc94d50f146f16a682569713bff3cc9',
 contentDigests:Object.freeze({"P2:thien_co:tu_tuc:7":"e1a4c906c2fc4d1adef1185c53c4029c8416bee97af40bfc643fed81a02d9d2a"})
});
export const deriveTuTucHRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_H_REGISTRATION,TU_TUC_H_UNIT_IDS,'TU_TUC_H');
// End of batch H registrations.
// Tật Ách g1 palace cohort (v3-p2-tat-ach-units-g1), registered and pinned the same way (WITHHELD until its digest is reviewed).
export const V3_TAT_ACH_G1_REGISTRATION=Object.freeze({
 cohortId:'tat-ach-g1-cohort',
 cohort:'docs/engineering/release-preparation/tat-ach-g1-cohort/candidates.authored.json',
 cohortSha256:'d720ca3a011618289d1edf74b6f57b23abd358f8055682dc863a1526392c51ba',
 contentDigests:Object.freeze({"P2:thien_dong:tat_ach:1":"64c5a33a8b2165ca72838f3eab15d3644e515230b5dbaf0436860dad73049fad"})
});
export const deriveTatAchG1Records=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_G1_REGISTRATION,TAT_ACH_G1_UNIT_IDS,'TAT_ACH_G1');
// P2-BR wave-G2 cohorts (wave-g2-br-<palace>, successor packets), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_HUYNH_DE_G2_REGISTRATION=Object.freeze({
 // r4 (wave-g2-br-vi/4): the r4 successor cohort; the frozen r3 cohort wave-g2-br-huynh-de is no longer registered. Tham Lang at
 // wave-g2-br-vi/5 (uncited copy-variant sentence removed); Cự Môn unchanged at wave-g2-br-vi/4.
 cohortId:'wave-g2-br-huynh-de-r4',
 cohort:'docs/engineering/release-preparation/wave-g2-br-huynh-de-r4/candidates.authored.json',
 cohortSha256:'17db8f95a9af345dd99fd6961038a20d4189441dfc23b9e6a75a7c31adf35013',
 contentDigests:Object.freeze({"P2:cu_mon:huynh_de:1":"386137f002658e65538192035e4ec3f3efcc5b18ddcdf4a7243ec96d49aede28","P2:tham_lang:huynh_de:1":"368ae4a4db805f34ed305fe1397ff8ebb46b53223a13e2cdf31c701ba6963634"})
});
export const deriveHuynhDeG2Records=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_G2_REGISTRATION,HUYNH_DE_G2_UNIT_IDS,'HUYNH_DE_G2');
export const V3_TAI_BACH_G2_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-tai-bach',
 cohort:'docs/engineering/release-preparation/wave-g2-br-tai-bach/candidates.authored.json',
 cohortSha256:'d2f98d369687396f622040299b5ca96463d893e993def625368292284372feb7',
 contentDigests:Object.freeze({"P2:thai_am:tai_bach:3":"1a901b24d735ef569f5f055cb3e8a9daba4c098575c1a59c13d6ce60b498c977","P2:tham_lang:tai_bach:2":"cb7d12bc1809cb44f414a124275a469284173ca0546a276074cbb529b3ed3d34"})
});
export const deriveTaiBachG2Records=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_G2_REGISTRATION,TAI_BACH_G2_UNIT_IDS,'TAI_BACH_G2');
export const V3_TAT_ACH_G2_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-tat-ach',
 cohort:'docs/engineering/release-preparation/wave-g2-br-tat-ach/candidates.authored.json',
 cohortSha256:'68402a8dcb1af894f044ce6b2af45e67251fbd23ca47c72b5f8ffd0d78dfe2dc',
 contentDigests:Object.freeze({"P2:thai_am:tat_ach:1":"e2c24061e9bdfabbd48dbb02dac2b179b6b3750347b6faae513a9f652e53660a"})
});
export const deriveTatAchG2Records=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_G2_REGISTRATION,TAT_ACH_G2_UNIT_IDS,'TAT_ACH_G2');
export const V3_TU_TUC_G2_REGISTRATION=Object.freeze({
 // r4 (wave-g2-br-vi/4): the r4 successor cohort; the frozen r3 cohort wave-g2-br-tu-tuc is no longer registered. Tham Lang at
 // wave-g2-br-vi/5 (uncited copy-variant sentence removed).
 cohortId:'wave-g2-br-tu-tuc-r4',
 cohort:'docs/engineering/release-preparation/wave-g2-br-tu-tuc-r4/candidates.authored.json',
 cohortSha256:'ac7037ac4c2d5b7d7cc190ad360e3e32bd131b0dde43fd9a25a57e2e8c7f7816',
 contentDigests:Object.freeze({"P2:tham_lang:tu_tuc:1":"f21b0d0d1913bbfb89d32f6372f51246d7817b24a73ce6361ae1d8f308b0c7fd"})
});
export const deriveTuTucG2Records=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_G2_REGISTRATION,TU_TUC_G2_UNIT_IDS,'TU_TUC_G2');
export const V3_DIEN_TRACH_G2_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-dien-trach',
 cohort:'docs/engineering/release-preparation/wave-g2-br-dien-trach/candidates.authored.json',
 cohortSha256:'a85d4839d865a266fe6fcbf7df939692aa6a6ad7568a5efb23d66dc0bd7f75ef',
 contentDigests:Object.freeze({"P2:tham_lang:dien_trach:1":"e512aa262e4da0db94bdd71e35ef4a41a81dc29cf62d39a06359cbac96e565c3"})
});
export const deriveDienTrachG2Records=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_G2_REGISTRATION,DIEN_TRACH_G2_UNIT_IDS,'DIEN_TRACH_G2');
// P2-BR G3 cohorts (*-g3-cohort, r2 packets), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_NO_BOC_G3_REGISTRATION=Object.freeze({
 cohortId:'no-boc-g3-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-g3-cohort/candidates.authored.json',
 cohortSha256:'960034bab599eb25ccd71fc3e3362db87b039d20c33de9188365f625f87e45ad',
 contentDigests:Object.freeze({"P2:pha_quan:no_boc:1":"4003adf04d777b97195daae1e153bf6827835d7db12d087fd5c902b638b0d986"})
});
export const deriveNoBocG3Records=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_G3_REGISTRATION,NO_BOC_G3_UNIT_IDS,'NO_BOC_G3');
export const V3_THIEN_DI_G3_REGISTRATION=Object.freeze({
 cohortId:'thien-di-g3-cohort',
 cohort:'docs/engineering/release-preparation/thien-di-g3-cohort/candidates.authored.json',
 cohortSha256:'9614d570d89c9fdd3efccaf9948fe798da50f02e7862bf30ce5369ebab81a819',
 contentDigests:Object.freeze({"P2:pha_quan:thien_di:1":"60b47eb5a6efa933a5618a4ea0d397b664e6a1cd9e79c9e195f4e7e4cc01f476"})
});
export const deriveThienDiG3Records=read=>derivePinnedPalaceCohort(read,V3_THIEN_DI_G3_REGISTRATION,THIEN_DI_G3_UNIT_IDS,'THIEN_DI_G3');
export const V3_TAI_BACH_G3_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-g3-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-g3-cohort/candidates.authored.json',
 cohortSha256:'a7570f0a8779a44ff126687d52351564480e7b3e6e01f5b6750c372377114237',
 contentDigests:Object.freeze({"P2:pha_quan:tai_bach:1":"0a7ec4c8ac9f516a7f94bf4e073e9cb6375d13531a656aa697a54a7b3f55e830","P2:pha_quan:tai_bach:2":"fff63841e08c10b397b40d6cb13d31adefaf5e6bfc6b71556ea30afe2917db25"})
});
export const deriveTaiBachG3Records=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_G3_REGISTRATION,TAI_BACH_G3_UNIT_IDS,'TAI_BACH_G3');
export const V3_HUYNH_DE_G3_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-g3-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-g3-cohort/candidates.authored.json',
 cohortSha256:'a834151e0ab46d235bdf12b6348bc1f5878da4139e546dbab5c84a51c3fddf93',
 contentDigests:Object.freeze({"P2:thien_luong:huynh_de:1":"ca451d8b0a1277cf751a14008a22659cf353c126a747b897fcbd19a9fbf57de3"})
});
export const deriveHuynhDeG3Records=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_G3_REGISTRATION,HUYNH_DE_G3_UNIT_IDS,'HUYNH_DE_G3');
export const V3_PHUC_DUC_G3_REGISTRATION=Object.freeze({
 cohortId:'phuc-duc-g3-cohort',
 cohort:'docs/engineering/release-preparation/phuc-duc-g3-cohort/candidates.authored.json',
 cohortSha256:'6fc207098a23dc8c969895b7042071961e6f0cc7002aec0988656ad560db2bfd',
 contentDigests:Object.freeze({"P2:that_sat:phuc_duc:1":"4eb868205b7db89dcf1ba1ea8e5875024ea90e3c7fc9e36b97b29411d98211e8"})
});
export const derivePhucDucG3Records=read=>derivePinnedPalaceCohort(read,V3_PHUC_DUC_G3_REGISTRATION,PHUC_DUC_G3_UNIT_IDS,'PHUC_DUC_G3');
// P2-BR BR1 cohorts (*-br1r2-cohort, r2 packets), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_HUYNH_DE_BR1_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-br1r2-cohort/candidates.authored.json',
 cohortSha256:'567a69bb50b37c90d718b93de56630e67207cf0ddf93d400a8908ef6f17a8c7c',
 contentDigests:Object.freeze({"P2:thien_co:huynh_de:1":"a1a30448d1c3b4ba9440ebb6c56652b72d1ed9549e058d65358f3b2e3d89e251"})
});
export const deriveHuynhDeBr1Records=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_BR1_REGISTRATION,HUYNH_DE_BR1_UNIT_IDS,'HUYNH_DE_BR1');
export const V3_NO_BOC_BR1_REGISTRATION=Object.freeze({
 cohortId:'no-boc-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-br1r2-cohort/candidates.authored.json',
 cohortSha256:'1a49f859d94221fffe0c7f3cd2284a67e2dc9eb848e61395b0f74e6b3c2764a1',
 contentDigests:Object.freeze({"P2:thien_co:no_boc:1":"d37e504e65a61fa0e81cf61019a143c3cfc29720210bbead85bd47b294def1d3"})
});
export const deriveNoBocBr1Records=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_BR1_REGISTRATION,NO_BOC_BR1_UNIT_IDS,'NO_BOC_BR1');
export const V3_TAT_ACH_BR1_REGISTRATION=Object.freeze({
 cohortId:'tat-ach-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/tat-ach-br1r2-cohort/candidates.authored.json',
 cohortSha256:'6435cd1a5ad405680707960e7430ad22092d1b1dda23a4010ab6c6b90de59719',
 contentDigests:Object.freeze({"P2:thien_co:tat_ach:1":"cf4ea40c2bde82ac5c93c3ee864bf27ab7ec3c4b9c9162d2d4a9f63863d22f30"})
});
export const deriveTatAchBr1Records=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_BR1_REGISTRATION,TAT_ACH_BR1_UNIT_IDS,'TAT_ACH_BR1');
// Wave H cohorts (wave-h-br-<palace>), registered and pinned the same way (WITHHELD until each digest is reviewed).
export const V3_PHU_MAU_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-phu-mau',
 cohort:'docs/engineering/release-preparation/wave-h-br-phu-mau/candidates.authored.json',
 cohortSha256:'59d24cc648922ab8efc3d8336ffbc0b156a9f2270fd67926c70176eeddb544d7',
 contentDigests:Object.freeze({"P2:thien_co:phu_mau:1":"a8f526fb6b33ceff6c4ad9bf51f6e519740390f12a5fe5289a76142febac2ffc"})
});
export const derivePhuMauWhbRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_WHB_REGISTRATION,PHU_MAU_WHB_UNIT_IDS,'PHU_MAU_WHB');
export const V3_TU_TUC_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-tu-tuc',
 cohort:'docs/engineering/release-preparation/wave-h-br-tu-tuc/candidates.authored.json',
 cohortSha256:'b44d151012222a25c86a8b748d507dd9d2fd1d431269e10a36550a20f8be4be9',
 contentDigests:Object.freeze({"P2:thien_dong:tu_tuc:1":"0e6cf147bffc92f5024e7eef41fa14caf36db62aca0fbe1ef24676b345235e7e"})
});
export const deriveTuTucWhbRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_WHB_REGISTRATION,TU_TUC_WHB_UNIT_IDS,'TU_TUC_WHB');
export const V3_TAT_ACH_WHB_REGISTRATION=Object.freeze({
 cohortId:'wave-h-br-tat-ach',
 cohort:'docs/engineering/release-preparation/wave-h-br-tat-ach/candidates.authored.json',
 cohortSha256:'3fe39da70e9a45327f01644defc4ec485f5fa4471bc9272fbe2c50cf43ddb088',
 contentDigests:Object.freeze({"P2:vu_khuc:tat_ach:1":"cfef2a45e4c61caa208d18d4d4ec327e25b7ac75628f593925230e3256822e46"})
});
export const deriveTatAchWhbRecords=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_WHB_REGISTRATION,TAT_ACH_WHB_UNIT_IDS,'TAT_ACH_WHB');
export const V3_DIEN_TRACH_CM5_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-dien-trach-cm5',
 cohort:'docs/engineering/release-preparation/wave-g2-br-dien-trach-cm5/candidates.authored.json',
 cohortSha256:'2de63c2705fc877c12d34a30ea5e1dedc4e32f2bcb198a3a22945c4082f76296',
 contentDigests:Object.freeze({"P2:cu_mon:dien_trach:5":"6d74e4a0ede8a5f6284bde248d20840dfd2622d3248e2c2536ec8eac3c7c4b00"})
});
export const deriveDienTrachCm5Records=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_CM5_REGISTRATION,DIEN_TRACH_CM5_UNIT_IDS,'DIEN_TRACH_CM5');
export const V3_QUAN_LOC_G2_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-quan-loc',
 cohort:'docs/engineering/release-preparation/wave-g2-br-quan-loc/candidates.authored.json',
 cohortSha256:'c3091114d1481cf13643ba3ffa0ebfa1db2d6feeb5b62ee18765e4c373e8ebcb',
 contentDigests:Object.freeze({"P2:thai_am:quan_loc:2":"cd1b4b678bc7fda42363b1c430106fb622f44fa5fd20bc02e339bfe7ff901a85"})
});
export const deriveQuanLocG2Records=read=>derivePinnedPalaceCohort(read,V3_QUAN_LOC_G2_REGISTRATION,QUAN_LOC_G2_UNIT_IDS,'QUAN_LOC_G2');
export const V3_THIEN_DI_G2_REGISTRATION=Object.freeze({
 cohortId:'wave-g2-br-thien-di',
 cohort:'docs/engineering/release-preparation/wave-g2-br-thien-di/candidates.authored.json',
 cohortSha256:'634b6ab9fe69a9e92de336301109a37783ba5027e6fb400f04e1c662da222893',
 contentDigests:Object.freeze({"P2:thai_am:thien_di:1":"9d43ad2401443863ad61730b5303672b7a683477c33759539158d9f21941919c"})
});
export const deriveThienDiG2Records=read=>derivePinnedPalaceCohort(read,V3_THIEN_DI_G2_REGISTRATION,THIEN_DI_G2_UNIT_IDS,'THIEN_DI_G2');
export const V3_QUAN_LOC_BR1_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-br1r2-cohort/candidates.authored.json',
 cohortSha256:'086cfa41f5d25f39f2a5db22901a309f51b4e4129a55dd8d2710909bb7bc9240',
 contentDigests:Object.freeze({"P2:thien_co:quan_loc:1":"61f069ced32231e4862fa24246934fe43b997cd04bc8f652be997f1f17f1b8ed","P2:thien_co:quan_loc:2":"36e685ad61c45da6a261977b9ef9ab137468fd316c46aff14b78226e4ef26ece"})
});
export const deriveQuanLocBr1Records=read=>derivePinnedPalaceCohort(read,V3_QUAN_LOC_BR1_REGISTRATION,QUAN_LOC_BR1_UNIT_IDS,'QUAN_LOC_BR1');
export const V3_NO_BOC_TD_BR1_REGISTRATION=Object.freeze({
 cohortId:'no-boc-td-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-td-br1r2-cohort/candidates.authored.json',
 cohortSha256:'9cadc14e0d0572ea3aa352192d57dc9fffc64899e11b13a1b2579a953226e886',
 contentDigests:Object.freeze({"P2:thai_duong:no_boc:1":"9e4f2bb0ada0be8eb1cd531936f3609f3be5355ec8f926ccc2a0b4c9e0a5afe2","P2:thai_duong:no_boc:2":"6195a0bc640592d935305e0774a5fefccb31f9ae0e14bd2aa977cb9c6a81c03e"})
});
export const deriveNoBocTdBr1Records=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_TD_BR1_REGISTRATION,NO_BOC_TD_BR1_UNIT_IDS,'NO_BOC_TD_BR1');
export const V3_TAI_BACH_TD_BR1_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-td-br1r2-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-td-br1r2-cohort/candidates.authored.json',
 cohortSha256:'539ea8d4e3685fd313fb418d3cd750357683e6ea6df06032814ac33fac322ec8',
 contentDigests:Object.freeze({"P2:thai_duong:tai_bach:1":"c070723c1a4ae4ccb1806e1b374e4e0c93d3a0a63aba436077374b2bdded95f8"})
});
export const deriveTaiBachTdBr1Records=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_TD_BR1_REGISTRATION,TAI_BACH_TD_BR1_UNIT_IDS,'TAI_BACH_TD_BR1');
export const V3_PHU_MAU_NOD_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-nod-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-nod-cohort/candidates.authored.json',
 cohortSha256:'7592587451b1b12906a647ae3229ef11d4bd98a98eb0f2cc5b52c67102765702',
 contentDigests:Object.freeze({"P2:tham_lang:phu_mau:1":"5c437fa0aa22c1a10d935cc1f5683498537325447b445fdf9ebf10fefb150228","P2:cu_mon:phu_mau:1":"3375e9bf537db5b0f9d7bea99430301f4c87b644b100aa1d48013453683a8eac"})
});
export const derivePhuMauNodRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_NOD_REGISTRATION,PHU_MAU_NOD_UNIT_IDS,'PHU_MAU_NOD');
export const V3_QUAN_LOC_NOD_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-nod-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-nod-cohort/candidates.authored.json',
 cohortSha256:'b9896deec6ce2bd5084a1105e63cae5da9da34c5bfa49d885651ba0f546966be',
 contentDigests:Object.freeze({"P2:tham_lang:quan_loc:1":"9325d05eb8a8863e77258bb1384cd4658f6898164bf1dca8f6cd6e3ae1939773","P2:cu_mon:quan_loc:1":"40d69fcb8b0282a71fe1762a1b60c7404f7b24eb6cc8c12e8aac29236fe44a04"})
});
export const deriveQuanLocNodRecords=read=>derivePinnedPalaceCohort(read,V3_QUAN_LOC_NOD_REGISTRATION,QUAN_LOC_NOD_UNIT_IDS,'QUAN_LOC_NOD');
export const V3_NO_BOC_NOD_REGISTRATION=Object.freeze({
 cohortId:'no-boc-nod-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-nod-cohort/candidates.authored.json',
 cohortSha256:'1fa5645de24a3c91d5a249928e63a1df908f0d2662eeb55792525c21d3ffad34',
 contentDigests:Object.freeze({"P2:liem_trinh:no_boc:1":"b6d5604cd4cdcfdbe16ed2457733e0aaa3a9d8e899fe6519439fe9194215fea1"})
});
export const deriveNoBocNodRecords=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_NOD_REGISTRATION,NO_BOC_NOD_UNIT_IDS,'NO_BOC_NOD');
export const V3_NO_BOC_THAI_AM_NOD_REGISTRATION=Object.freeze({
 cohortId:'no-boc-thai-am-nod-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-thai-am-nod-cohort/candidates.authored.json',
 cohortSha256:'4adf89514a4b14e81c2bb6a5a823082ea6a6bf363fa42183668257954cb40bfd',
 contentDigests:Object.freeze({"P2:thai_am:no_boc:1":"58e78d778ab0b44e9e65b44d4b8a75d5fc1f533998f363e898443067111e1b69"})
});
export const deriveNoBocThaiAmNodRecords=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_THAI_AM_NOD_REGISTRATION,NO_BOC_THAI_AM_NOD_UNIT_IDS,'NO_BOC_THAI_AM_NOD');
export const V3_NO_BOC_TL_CM_NOD_REGISTRATION=Object.freeze({
 cohortId:'no-boc-tl-cm-nod-cohort',
 cohort:'docs/engineering/release-preparation/no-boc-tl-cm-nod-cohort/candidates.authored.json',
 cohortSha256:'49dc2b4e89102441abc8cf992b6c77aefc67ea442dc66d1b58d534abfc725296',
 contentDigests:Object.freeze({"P2:tham_lang:no_boc:1":"7924c777d221aa0e1f16ed582ee7e163d6f019aa94fb8c6ae814c34414128c7f","P2:cu_mon:no_boc:1":"13daed33942d46f1650e4643e906f5677e691669b503b4ab2caf070fb815bc6f"})
});
export const deriveNoBocTlCmNodRecords=read=>derivePinnedPalaceCohort(read,V3_NO_BOC_TL_CM_NOD_REGISTRATION,NO_BOC_TL_CM_NOD_UNIT_IDS,'NO_BOC_TL_CM_NOD');
export const V3_TAI_BACH_NOD_REGISTRATION=Object.freeze({
 cohortId:'tai-bach-nod-cohort',
 cohort:'docs/engineering/release-preparation/tai-bach-nod-cohort/candidates.authored.json',
 cohortSha256:'e317893fef6a84c9a9782cb3660c0077b9899e376123e2ec5ca640f52ebda0ee',
 contentDigests:Object.freeze({"P2:liem_trinh:tai_bach:1":"0d170e6c727b239c5ca00a2690d7ab70c175a53d380df4077efcc5e349b5b843","P2:thien_luong:tai_bach:1":"e25accf089599787cb718e73e8c006ffef3a176b1b0ef7b4895e6830bbc86f05"})
});
export const deriveTaiBachNodRecords=read=>derivePinnedPalaceCohort(read,V3_TAI_BACH_NOD_REGISTRATION,TAI_BACH_NOD_UNIT_IDS,'TAI_BACH_NOD');
export const V3_HUYNH_DE_W6_NOD_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-w6-nod-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-w6-nod-cohort/candidates.authored.json',
 cohortSha256:'563e597de969439196810b8c2ddba1f3cbcbcc28ae0edd19b8f051eb88a822fc',
 contentDigests:Object.freeze({"P2:pha_quan:huynh_de:1":"26c5bc61d5bbcf7c53979224c3271cbfe241041303adebb834b266b85f696889","P2:vu_khuc:huynh_de:1":"029b6cca9a106063cd82057f74985b2e2009571e3f91702d411c6f4fab030138","P2:thien_dong:huynh_de:1":"363d63d3c1209b5e8b47ae1f08eaedb820a2ab10758258de208288d8dcc8e84e"})
});
export const deriveHuynhDeW6NodRecords=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_W6_NOD_REGISTRATION,HUYNH_DE_W6_NOD_UNIT_IDS,'HUYNH_DE_W6_NOD');
export const V3_QUAN_LOC_W6_NOD_REGISTRATION=Object.freeze({
 cohortId:'quan-loc-w6-nod-cohort',
 cohort:'docs/engineering/release-preparation/quan-loc-w6-nod-cohort/candidates.authored.json',
 cohortSha256:'d8b3b70d53bcf301ef8571b9efb3c3f055032750b79974a2f24fe8fbe258f454',
 contentDigests:Object.freeze({"P2:vu_khuc:quan_loc:1":"8d0fe371de53b1f89bb3e517bae0c3e32d5e99cda396380a3633f94dad879b56"})
});
export const deriveQuanLocW6NodRecords=read=>derivePinnedPalaceCohort(read,V3_QUAN_LOC_W6_NOD_REGISTRATION,QUAN_LOC_W6_NOD_UNIT_IDS,'QUAN_LOC_W6_NOD');
export const V3_TU_TUC_W6_NOD_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-w6-nod-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-w6-nod-cohort/candidates.authored.json',
 cohortSha256:'dd8cf44bc4440c87c937f9d3306d09f5496021fe654e7b0459b98bd965fec2bd',
 contentDigests:Object.freeze({"P2:thai_am:tu_tuc:1":"a05b1838d62b72271c6bc5730f11b7208350d41face03aa7cf7b2bffe17779f4"})
});
export const deriveTuTucW6NodRecords=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_W6_NOD_REGISTRATION,TU_TUC_W6_NOD_UNIT_IDS,'TU_TUC_W6_NOD');
export const V3_DIEN_TRACH_W6_NOD_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-w6-nod-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-w6-nod-cohort/candidates.authored.json',
 cohortSha256:'0528b0720e5c914265f977455e56d692b0474f6e1d89c6ce7047884736c70827',
 contentDigests:Object.freeze({"P2:thai_am:dien_trach:1":"d99c56b7daa31d8683a0e399905577c40a5e7bc291dc16a7f5f88bec7fb787f0"})
});
export const deriveDienTrachW6NodRecords=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_W6_NOD_REGISTRATION,DIEN_TRACH_W6_NOD_UNIT_IDS,'DIEN_TRACH_W6_NOD');
export const V3_HUYNH_DE_W7_NOD_REGISTRATION=Object.freeze({
 cohortId:'huynh-de-w7-nod-cohort',
 cohort:'docs/engineering/release-preparation/huynh-de-w7-nod-cohort/candidates.authored.json',
 cohortSha256:'a938b2bd90c0b4eaf6c36b5e9a5033d35b23952b1823e6803ee54c72f3a93fc4',
 contentDigests:Object.freeze({"P2:thai_am:huynh_de:1":"3a96c8ffde9ea7326b15b0a4d25322f0e54836f6babb8b3f1a37a11930afe4a2"})
});
export const deriveHuynhDeW7NodRecords=read=>derivePinnedPalaceCohort(read,V3_HUYNH_DE_W7_NOD_REGISTRATION,HUYNH_DE_W7_NOD_UNIT_IDS,'HUYNH_DE_W7_NOD');
export const V3_PHU_THE_W7_NOD_REGISTRATION=Object.freeze({
 cohortId:'phu-the-w7-nod-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-w7-nod-cohort/candidates.authored.json',
 cohortSha256:'7d674175262d69f4fb4578a4b8d4750150dfd8885ffe6e48fbbb5ce3a77f41f6',
 contentDigests:Object.freeze({"P2:vu_khuc:phu_the:1":"9c844033fbdcd1c5921e34aca9fdc956cce3845b54cf838d964760487d7976c7"})
});
export const derivePhuTheW7NodRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_THE_W7_NOD_REGISTRATION,PHU_THE_W7_NOD_UNIT_IDS,'PHU_THE_W7_NOD');
export const V3_PHU_MAU_W7_NOD_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-w7-nod-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-w7-nod-cohort/candidates.authored.json',
 cohortSha256:'2dc9addedf78c4fb7d9ae07a7f1d6088d3330b6e4a55dad668a7771b773e774c',
 contentDigests:Object.freeze({"P2:thien_luong:phu_mau:1":"ec83b1ee8f744f1770c54614e1f3e759fa57a191f51f484ea444e2f6a347a685"})
});
export const derivePhuMauW7NodRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_W7_NOD_REGISTRATION,PHU_MAU_W7_NOD_UNIT_IDS,'PHU_MAU_W7_NOD');
export const V3_TAT_ACH_W7_NOD_REGISTRATION=Object.freeze({
 cohortId:'tat-ach-w7-nod-cohort',
 cohort:'docs/engineering/release-preparation/tat-ach-w7-nod-cohort/candidates.authored.json',
 cohortSha256:'6f959ea865e1900ada6d540bfe4866ae52968887ddd4c2c4d30575d054bb0d48',
 contentDigests:Object.freeze({"P2:liem_trinh:tat_ach:1":"64cdbdbc432f48b749134fb3f69770fe576529479258f40ae270ec4f144b1c03"})
});
export const deriveTatAchW7NodRecords=read=>derivePinnedPalaceCohort(read,V3_TAT_ACH_W7_NOD_REGISTRATION,TAT_ACH_W7_NOD_UNIT_IDS,'TAT_ACH_W7_NOD');
export const V3_THIEN_DI_W7_NOD_REGISTRATION=Object.freeze({
 cohortId:'thien-di-w7-nod-cohort',
 cohort:'docs/engineering/release-preparation/thien-di-w7-nod-cohort/candidates.authored.json',
 cohortSha256:'2ab7556b97da535196d796a985f1fab2f9ac0a67f466f7f29db01d345aed80a1',
 contentDigests:Object.freeze({"P2:tham_lang:thien_di:1":"e9cde269845c7c0c9f3585036286ebef10d564357d58bd817c40e14fcd9aafcf"})
});
export const deriveThienDiW7NodRecords=read=>derivePinnedPalaceCohort(read,V3_THIEN_DI_W7_NOD_REGISTRATION,THIEN_DI_W7_NOD_UNIT_IDS,'THIEN_DI_W7_NOD');
export const V3_PHU_THE_TD_W72_NOD_REGISTRATION=Object.freeze({
 cohortId:'phu-the-td-w72-nod-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-td-w72-nod-cohort/candidates.authored.json',
 cohortSha256:'af4ea897f29290a1524354b49e4a01c653e132706169d3c9188ef05b907d3d44',
 contentDigests:Object.freeze({"P2:thai_duong:phu_the:1":"d4f1083cfe3f1bdb4f923cd5f9fb98f46de1c771cc16c0d5f94ce0952f1a7fe2"})
});
export const derivePhuTheTdW72NodRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_THE_TD_W72_NOD_REGISTRATION,PHU_THE_TD_W72_NOD_UNIT_IDS,'PHU_THE_TD_W72_NOD');
export const V3_PHU_MAU_TD_W72_NOD_REGISTRATION=Object.freeze({
 cohortId:'phu-mau-td-w72-nod-cohort',
 cohort:'docs/engineering/release-preparation/phu-mau-td-w72-nod-cohort/candidates.authored.json',
 cohortSha256:'2ea0659ee7dc5899702f9ec870cbd47f281c7f9e0491da60c39c41fc4cc4658a',
 contentDigests:Object.freeze({"P2:thai_duong:phu_mau:1":"cfdc19064cb55a09c894875ed0201c7652ad11f2b0fd8714d702268f564a1a77"})
});
export const derivePhuMauTdW72NodRecords=read=>derivePinnedPalaceCohort(read,V3_PHU_MAU_TD_W72_NOD_REGISTRATION,PHU_MAU_TD_W72_NOD_UNIT_IDS,'PHU_MAU_TD_W72_NOD');
export const V3_DIEN_TRACH_TD_W72_NOD_REGISTRATION=Object.freeze({
 cohortId:'dien-trach-td-w72-nod-cohort',
 cohort:'docs/engineering/release-preparation/dien-trach-td-w72-nod-cohort/candidates.authored.json',
 cohortSha256:'89ade7d393989eac219878027f73b54ba17aaf411239aa22bb011a905e41259f',
 contentDigests:Object.freeze({"P2:thai_duong:dien_trach:1":"be228e7633fabb585fa3378116b900941ff62b8075a2e0c672ae45a053894180"})
});
export const deriveDienTrachTdW72NodRecords=read=>derivePinnedPalaceCohort(read,V3_DIEN_TRACH_TD_W72_NOD_REGISTRATION,DIEN_TRACH_TD_W72_NOD_UNIT_IDS,'DIEN_TRACH_TD_W72_NOD');
export const V3_TU_TUC_CM2_REGISTRATION=Object.freeze({
 cohortId:'tu-tuc-cm2-r2-cohort',
 cohort:'docs/engineering/release-preparation/tu-tuc-cm2-r2-cohort/candidates.authored.json',
 cohortSha256:'42abc3111938c168b622797af09955416511ed9b43cb384c7a6409a0b1b0ebfe',
 contentDigests:Object.freeze({"P2:cu_mon:tu_tuc:2":"16ef77bf19bcff4e1e88e966b0bbb96121934b2cd8578e674d261815c81e6947"})
});
export const deriveTuTucCm2Records=read=>derivePinnedPalaceCohort(read,V3_TU_TUC_CM2_REGISTRATION,TU_TUC_CM2_UNIT_IDS,'TU_TUC_CM2');

// Tật Ách batch 1 (palace family), registered and pinned the same way.
export const V3_TAT_ACH_BATCH1_REGISTRATION=Object.freeze({
 cohortId:'tat-ach-batch1-cohort',
 cohort:'docs/engineering/release-preparation/tat-ach-batch1-cohort/candidates.authored.json',
 cohortSha256:'75d11d4dc97d28420561dbd60a232d6b0747cab16ad7138c1e5ffaee087f89bb',
 contentDigests:Object.freeze({'P2:tu_vi:tat_ach:1':'1ebf5602c10670962a6a2c88b32952188bdc6fcd420f4f28104a540629a5e519','P2:thien_phu:tat_ach:1':'761d4cbf664e0d2b445b0e84e9e685e93050b31ee5aa62dd279f14405a7aaf5f','P2:thien_tuong:tat_ach:1':'94da3b2f08882c0dfe6dba8764f790534c8490a37cd72bcbed41e73f22fe59f7','P2:that_sat:tat_ach:1':'0e6e8235dfe64b157e77025e9e9a4de16c5c9c301deb23525368ed5837db4f3e','P2:pha_quan:tat_ach:1':'f4100f067ab11dfe6ca8c3244bf14f1cdf4dd6ada4566e73eb21a549d015defe'})
});
export function deriveTatAchBatch1Records(read){
 const pin=V3_TAT_ACH_BATCH1_REGISTRATION;
 if(!equal(TAT_ACH_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_TAT_ACH_1_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_TAT_ACH_1_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),TAT_ACH_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_TAT_ACH_1_RECORD_IDENTITY');
 return records;
}
// Phu Thê batch 2 (palace family), registered and pinned the same way.
export const V3_PHU_THE_BATCH2_REGISTRATION=Object.freeze({
 cohortId:'phu-the-batch2-cohort',
 cohort:'docs/engineering/release-preparation/phu-the-batch2-cohort/candidates.authored.json',
 cohortSha256:'dff52e7f81d9faa513f1074ab9c5eec43e7c566a719c5e45e200bbabc7e2149f',
 contentDigests:Object.freeze({'P2:tu_vi:phu_the:1':'6b92511d12200fe8502d651d2a4fc3976433402ccb8d9c61488b708c3d23e317','P2:cu_mon:phu_the:1':'31989b2d486bc9f4e685bfa042f375baebf55ffa50f85726e889968fe4447a66','P2:thien_tuong:phu_the:1':'189c6babd091c2af661cc415290be1a47752463c96e1c5cbcefe7c03c638366a'})
});
export function derivePhuTheBatch2Records(read){
 const pin=V3_PHU_THE_BATCH2_REGISTRATION;
 if(!equal(PHU_THE_BATCH2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_PHU_THE_2_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_PHU_THE_2_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),PHU_THE_BATCH2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_PHU_THE_2_RECORD_IDENTITY');
 return records;
}

export function deriveQuanLocBatch1BaseRecords(read){
 const pin=V3_QUAN_LOC_BATCH1_REGISTRATION;
 if(!equal(QUAN_LOC_BATCH1_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_QUAN_LOC_REGISTRY_SCOPE');
 if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_QUAN_LOC_COHORT_PIN');
 const {records}=derivePreparedPalaceCohort(read,pin.cohortId);
 if(!equal(records.map(r=>r.definition.unitId),QUAN_LOC_BATCH1_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_QUAN_LOC_RECORD_IDENTITY');
 return records;
}
/** The current Quan Lộc records: the batch-1 records with each registered successor substituted in place. */
export function deriveQuanLocBatch1Records(read){
 const records=[...deriveQuanLocBatch1BaseRecords(read)];
 for(const pin of V3_QUAN_LOC_SUCCESSOR_REGISTRATIONS){
  if(sha256Hex(lfRead(read,pin.cohort))!==pin.cohortSha256)throw Error('V3_QUAN_LOC_SUCCESSOR_COHORT_PIN');
  const i=records.findIndex(r=>r.definition.unitId===pin.unitId),found=derivePreparedPalaceCohort(read,pin.cohortId).records;
  if(i<0||records[i].contentDigest!==pin.baseDigest||found.length!==1||found[0].definition.unitId!==pin.unitId||found[0].contentDigest!==pin.contentDigest
   ||found[0].definition.lineage.unit.supersedes?.unitId!==pin.unitId)throw Error('V3_QUAN_LOC_SUCCESSOR_IDENTITY');
  records[i]=found[0];
 }
 return records;
}

// Palace cohort /2: decision-record sources 'DECISION-RECORD:<adoptionName>' (one per contract, the owner adoption or the AI-delegated record).
const decisionRecordSources=sources=>Object.fromEntries(sources.filter(r=>typeof r?.id==='string'&&r.id.startsWith('DECISION-RECORD:')).map(r=>{
 const contract=CONTRACTS.find(x=>`DECISION-RECORD:${x.adoptionName}`===r.id);
 const paths=contract?[adoptionPathFor(contract.id),delegatedRecordPathFor(contract.id),v3V2AdoptionPathFor(contract.id),v3V2DelegatedPathFor(contract.id)]:[];
 return [r.id,paths.includes(r.path)?r.path:null];
}));
/**
 * servedUnder of a READY_PENDING_DECISION palace unit (cohort /2). The declaration names exactly the unit's pending keys and, per contract
 * they belong to (CONTRACTS order), the full-file sha256 of that contract's cited decision record, which must be pinned in adoptionPins.json.
 * It grants nothing by itself: the runtime still needs every key active from the accepted base and the unit lifted by exactly those keys.
 */
// AUTHORITY_V2 citation identity as pure data (no domain-contract code is imported here). These equal authorityV2.js V2_GENESIS_PATH,
// V2_GENESIS_SHA256, V2_PINS_PATH, v2AdoptionPathFor and v2DelegatedPathFor; v3ServedUnderV2Citation.test.mjs asserts the equality.
export const V3_V2_CITATION=Object.freeze({genesisPath:'docs/planning/adoption/v2/AUTHORITY_V2.genesis.json',
 genesisSha256:'a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e',pinsPath:'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'});
const contractName=id=>CONTRACTS.find(c=>c.id===id).adoptionName;
export const v3V2AdoptionPathFor=id=>`docs/planning/adoption/v2/${contractName(id)}.adoption.v2.json`;
export const v3V2DelegatedPathFor=id=>`docs/planning/adoption/v2/${contractName(id)}.ai-delegated.v2.json`;
/** Genesis contract scopes [{contractId,decisions}] from the exact pinned genesis bytes, or null. */
const v2GenesisScopes=readRaw=>{const t=lfRead(readRaw,V3_V2_CITATION.genesisPath);if(t===null||sha256Hex(t)!==V3_V2_CITATION.genesisSha256)return null;
 try{const g=parseStrictJson(t);return g.schema==='b3.domain-authority-v2-genesis/1'&&g.lane==='AUTHORITY_V2'&&Array.isArray(g.contracts)?g.contracts:null;}catch{return null;}};
// Add-only AUTHORITY_V2 scope extensions as pure data; equal to authorityV2.js V2_SCOPE_EXTENSIONS (asserted by
// domainAuthorityV2ScopeExtension.test.mjs). Nine add-only entries: scope-001 through scope-009 (OD-DEL-CARBON-PHASE13-01).
// This build-time mirror is WEAKER than the runtime check (see v2Scopes below); serving still requires the runtime capability at the accepted base.
export const V3_V2_SCOPE_EXTENSIONS=Object.freeze([
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json',sha256:'e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',sha256:'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',sha256:'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json',sha256:'ab644e26b2bba0fdaea088432b09e0a0327f9b30b68f5e573dd015acb9d514d5'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json',sha256:'7250ac801a3287b660cc5080c5c94d1340ba3190f262f30df81b73c92a271577'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json',sha256:'a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json',sha256:'453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json',sha256:'192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021'}),
 Object.freeze({path:'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json',sha256:'cfe4d98fc76427ac30ff4e6e0967413b97e69ab946ebf47fb0171f6aae4c670b'})]);
/**
 * Genesis scopes followed by each pinned extension with its exact bytes, in order; the first invalid extension ends the chain.
 * This mirror deliberately validates LESS than authorityV2.js parseV2ScopeExtension / effectiveV2Scope: it checks only the pinned bytes,
 * schema, lane, genesis link and add-only contract ids, and it reads the working tree, not the trusted base or history. It fails closed
 * (a citation it accepts grants nothing): serving still requires the runtime capability, which applies the full checks at the accepted base.
 */
const v2Scopes=readRaw=>{const genesis=v2GenesisScopes(readRaw);if(!genesis)return null;const out=[...genesis];
 for(const pin of V3_V2_SCOPE_EXTENSIONS){const t=lfRead(readRaw,pin.path);if(t===null||sha256Hex(t)!==pin.sha256)break;
  let x;try{x=parseStrictJson(t);}catch{break;}
  if(x?.schema!=='b3.domain-authority-v2-scope-extension/1'||x.lane!=='AUTHORITY_V2'||x.extendsGenesisSha256!==V3_V2_CITATION.genesisSha256||!Array.isArray(x.contracts)
   ||x.contracts.some(c=>!c||out.some(s=>s.contractId===c.contractId)))break;
  out.push(...x.contracts);}
 return out;};
/** Decision keys a v2 record grants: a delegated record's scope.decisionKeys; an owner record's decisions whose statements it all adopts. */
const v2RecordKeys=(record,x)=>{
 if(record?.schema==='b3.owner-adoption/1'){const st=record.statementsAdopted;
  return Array.isArray(st)&&record.decision==='ADOPT'?x.decisions.filter(d=>d.statements.every(s=>st.includes(s))).map(d=>`${x.id}#${d.id}`):null;}
 return Array.isArray(record?.scope?.decisionKeys)?record.scope.decisionKeys:null;};
const pinList=(readRaw,path)=>{const t=lfRead(readRaw,path);try{return t===null?null:parseStrictJson(t);}catch{return null;}};
/**
 * Lane of one DECISION-RECORD citation for contract x, or null when it is invalid. 'V1': the v1 adoption/delegated path with a sha pinned
 * in adoptionPins.json (existing records, unchanged). 'V2': exactly v2AdoptionPathFor/v3V2DelegatedPathFor(x), sha pinned in
 * adoptionPins.v2.json and equal to the LF bytes on disk, the contract in the hash-pinned AUTHORITY_V2 genesis scope with every key it is
 * cited for, and every such key in that record's own scope.decisionKeys. A sha never satisfies the other lane's pins.
 */
/** True only when the genesis scope lists contractId and every key's decision (`<contractId>#<decision>`) is in its decisions. */
export const v3GenesisCoversKeys=(scope,contractId,keys)=>!!scope&&scope.contractId===contractId&&Array.isArray(scope.decisions)
 && keys.every(k=>typeof k==='string'&&k.startsWith(contractId+'#')&&scope.decisions.includes(k.slice(contractId.length+1)));
function citationLane(readRaw,x,ref,keys){
 if(ref.path===adoptionPathFor(x.id)||ref.path===delegatedRecordPathFor(x.id)){const pins=pinList(readRaw,ADOPTION_PINS);return Array.isArray(pins)&&pins.includes(ref.sha256)?'V1':null;}
 if(ref.path!==v3V2AdoptionPathFor(x.id)&&ref.path!==v3V2DelegatedPathFor(x.id))return null;
 const pins=pinList(readRaw,V3_V2_CITATION.pinsPath),genesis=v2Scopes(readRaw),text=lfRead(readRaw,ref.path);
 if(!Array.isArray(pins)||!pins.includes(ref.sha256)||!genesis||text===null||sha256Hex(text)!==ref.sha256)return null;
 const scope=genesis.find(g=>g.contractId===x.id);
 if(!v3GenesisCoversKeys(scope,x.id,keys))return null;
 let record;try{record=parseStrictJson(text);}catch{return null;}
 const own=v2RecordKeys(record,x);
 return Array.isArray(own)&&keys.every(k=>own.includes(k))?'V2':null;
}
function palaceServedUnder(readRaw,candidate,pending,sources){
 const d=candidate.servedUnder,fail=m=>{throw Error('P2_COHORT_'+m);};
 const allowKeys=candidate?.unitId==='P2:liem_trinh:quan_loc:1'?QUAN_LOC_R2_REACHABLE_DECISION_KEYS:P2_REACHABLE_DECISION_KEYS;
 if(!exact(d,['decisions','adoptionRecordSha256s'])||!Array.isArray(d.decisions)||!equal(d.decisions,[...pending].sort())||pending.some(k=>!allowKeys.includes(k)))fail('SERVED_UNDER');
 const contracts=CONTRACTS.filter(x=>pending.some(k=>DECISION_INFO[k]?.contractId===x.id));
 if(!Array.isArray(d.adoptionRecordSha256s)||d.adoptionRecordSha256s.length!==contracts.length)fail('SERVED_UNDER');
 const lanes=contracts.map((x,i)=>{
  const sha=d.adoptionRecordSha256s[i],ref=sources.find(r=>r.id===`DECISION-RECORD:${x.adoptionName}`);
  if(typeof sha!=='string'||!ref||ref.hashMethod!=='FULL_FILE_BYTES'||ref.sha256!==sha)fail('SERVED_UNDER');
  return citationLane(readRaw,x,ref,pending.filter(k=>DECISION_INFO[k]?.contractId===x.id))??fail('SERVED_UNDER');
 });
 // One lane per record: v1 and v2 citations are never mixed (the genesis has no precedence or fallback between lanes).
 if(new Set(lanes).size>1)fail('SERVED_UNDER_MIXED_LANES');
 return Object.freeze({decisions:Object.freeze([...d.decisions]),adoptionRecordSha256s:Object.freeze([...d.adoptionRecordSha256s])});
}
/**
 * Pinned Toàn Thư question-and-answer (問答) excerpts that a prepared palace cohort may cite as a SECONDARY source, by opt-in only
 * (PREPARED_PALACE_SOURCES[cohort].qaLines = [{star,line}], allowlist key `QA-<star>-<line>`). Each file is pinned by the sha256 of its
 * full LF text; the witness is the iztro zh_TW-derived copy (Qing family B), source authentication and rights UNRESOLVED. A Q&A span
 * never satisfies the J2 primary-clause requirement: every unit still needs its own J2 locator line among its cited sources.
 */
export const V3_QA_SOURCES=Object.freeze({
 cu_mon:Object.freeze({path:'docs/knowledge/research/knowledge-first-batch-11/qa-cu_mon-excerpt.txt',fullFileSha256:'4c503875b071325bc67685b88b38bc166796b03c5456542060d4b1bbb0c2716c',
  witnessFamily:'QING_FAMILY_B_IZTRO_ZH_TW',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'}),
 tham_lang:Object.freeze({path:'docs/knowledge/research/knowledge-first-batch-11/qa-tham_lang-excerpt.txt',fullFileSha256:'cbfdd890129bf32c0ba913c44eae34a657824f0354efbf5774ca233589f7e52d',
  witnessFamily:'QING_FAMILY_B_IZTRO_ZH_TW',sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED'})
});
/** QA allowlist of one cohort: {`QA-<star>-<line>`: {path,line,fullFileSha256,witnessFamily}}; empty unless the cohort opts in. */
export const v3QaSpansOf=qaLines=>{
 if(qaLines===undefined)return {};
 if(!Array.isArray(qaLines)||!qaLines.length)throw Error('P2_COHORT_SOURCE_SCOPE');
 const out={};
 for(const q of qaLines){
  const pin=exact(q,['star','line'])&&Object.hasOwn(V3_QA_SOURCES,q.star)?V3_QA_SOURCES[q.star]:null;
  const id=`QA-${q?.star}-${q?.line}`;
  if(!pin||!Number.isInteger(q.line)||q.line<1||Object.hasOwn(out,id))throw Error('P2_COHORT_SOURCE_SCOPE');
  out[id]={path:pin.path,line:q.line,fullFileSha256:pin.fullFileSha256,witnessFamily:pin.witnessFamily};
 }
 return out;
};
let activeTextMemo=null;
function textMetaOf(memo,raw){
 let m=memo?.get(raw);
 if(!m){
  const sha256=sha256Hex(raw),lf=raw.replaceAll('\r\n','\n'),lfSha256=lf===raw?sha256:sha256Hex(lf);
  m={sha256,lf,lfSha256,lines:null,parsed:undefined,hasParsed:false};
  if(memo&&raw.length>=256)memo.set(raw,m);
 }
 return m;
}
export function derivePreparedPalaceCohort(readRaw,cohort){
 const memo=activeTextMemo??new Map();
 const rawCache=new Map();
 const readCachedRaw=p=>{if(!rawCache.has(p))rawCache.set(p,readRaw(p));return rawCache.get(p);};
 const readMeta=p=>{const raw=readCachedRaw(p);if(typeof raw!=='string')throw Error('P2_COHORT_MISSING_SOURCE');return textMetaOf(memo,raw);};
 const read=p=>readMeta(p).lf;
 const parseJson=p=>{const m=readMeta(p);if(!m.hasParsed){m.parsed=parseStrictJson(m.lf);m.hasParsed=true;}return m.parsed;};

 const config=id=>{if(!Object.hasOwn(PREPARED_PALACE_SOURCES,id))throw Error('P2_COHORT_UNKNOWN_COHORT');return {...PREPARED_PALACE_SOURCES[id],dir:'docs/engineering/release-preparation/'+id};};
 const sourcePath='docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',relationPath=V3_SOURCE_PATHS.relations;
 const fail=message=>{throw Error('P2_COHORT_'+message);};
 const semantic=semanticUnit;
 const selected=config(cohort);
 const qaSpans=v3QaSpansOf(selected.qaLines);
 const c=parseJson(selected.dir+'/candidates.authored.json');
 const unitsPin=selected.units??{path:V3_SOURCE_PATHS.units,sha256:V3_REF001_COHORTS[0].unitsSha256};
 const packet=parseJson(unitsPin.path);
 const source=parseJson(V3_SOURCE_PATHS.sourceDescriptor).sources.J2;
 if(source.path!==sourcePath)fail('SOURCE_SCOPE');
 const context={source,sourceText:read(source.path),p1Conventions:parseJson('docs/knowledge/research/v3-domain-rulings-p1/conventions.json'),p2Conventions:parseJson('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')};
 const v2=c.schema==='b3.v3-wave-editorial-candidates/2';
 if(!['b3.v3-wave-editorial-candidates/1','b3.v3-wave-editorial-candidates/2'].includes(c.schema)||c.cohortId!==cohort||canonicalJson(c.candidates.map(x=>x.unitId))!==canonicalJson(selected.ids))fail('IDENTITY');
 if(c.unitsRef.sha256!==unitsPin.sha256||c.unitsRef.path!==unitsPin.path||readMeta(c.unitsRef.path).lfSha256!==c.unitsRef.sha256)fail('PACKET_PIN');
 if(new Set(c.sources.map(s=>s.id)).size!==c.sources.length)fail('DUPLICATE_SOURCE');
 const allowedSources={'P2-PACKET':c.unitsRef.path,'P1-RELATIONS':relationPath,
  'P1-CONVENTIONS':'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
  'P2-CONVENTIONS':'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
  'EDITORIAL-POLICY':'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'P6-PRESENTATION':'docs/knowledge/research/v3-p6-editorial-presentation/contract.authored.json',
  ...(selected.relationSuccessors?{'QUAN-LOC-RELATIONS':selected.relationSuccessors.path}:{}),
  ...Object.fromEntries(selected.lines.map(n=>['J2-'+n,sourcePath])),
  // Opt-in Q&A secondary citations (V3_QA_SOURCES), only for a cohort that declares qaLines.
  ...Object.fromEntries(Object.entries(qaSpans).map(([id,q])=>[id,q.path])),
  // Cohort /2 only: the decision record (owner adoption or AI-delegated) of each contract a READY_PENDING_DECISION unit waits on.
  ...(v2?decisionRecordSources(c.sources):{})};
 if(c.sources.length!==Object.keys(allowedSources).length)fail('SOURCE_SCOPE');
 for(const ref of c.sources){
  if(!Object.hasOwn(allowedSources,ref.id)||allowedSources[ref.id]!==ref.path)fail('SOURCE_SCOPE');
  const raw=readCachedRaw(ref.path),m=typeof raw==='string'?textMetaOf(memo,raw):null;
  // A Q&A key is only ever an exact LF line span, never a whole-file citation.
  if(Object.hasOwn(qaSpans,ref.id)&&ref.hashMethod!=='LF_SPAN_NO_TERMINAL_LF')fail('SOURCE_METHOD');
  if(ref.hashMethod==='FULL_FILE_BYTES'){if(!m||m.sha256!==ref.sha256)fail('SOURCE_PIN');}
  else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){
   if(!m)fail('SOURCE_SPAN');
   const lines=(m.lines??=m.lf.split('\n')),qa=Object.hasOwn(qaSpans,ref.id)?qaSpans[ref.id]:null;
   // A Q&A span: the pinned path and line of its allowlist key, the same LF span hash method, the full LF text equal to the pin.
   if(qa){if(ref.path!==qa.path||ref.startLine!==qa.line||ref.endLine!==qa.line||m.lfSha256!==qa.fullFileSha256||ref.fullFileSha256!==qa.fullFileSha256||ref.witnessFamily!==qa.witnessFamily
    ||typeof ref.original!=='string'||!ref.original||lines[qa.line-1]!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')fail('SOURCE_SPAN');}
   else if(ref.path!==sourcePath||ref.startLine!==Number(ref.id.slice(3))||!Number.isInteger(ref.startLine)||ref.startLine<1||ref.endLine!==ref.startLine||m.lfSha256!==ref.fullFileSha256||lines[ref.startLine-1]!==ref.original||sha256Hex(ref.original)!==ref.sha256||ref.sourceAuthentication!=='UNRESOLVED'||ref.rights!=='UNRESOLVED')fail('SOURCE_SPAN');
  }else fail('SOURCE_METHOD');
 }
 const relationRef=c.sources.find(s=>s.id==='P1-RELATIONS');if(relationRef?.path!==relationPath)fail('RELATION_PIN');
 const relations=parseJson(relationPath);
 let effectiveRelations=relations.relations;
 if(selected.relationSuccessors){
  const text=read(selected.relationSuccessors.path);
  if(sha256Hex(text)!==selected.relationSuccessors.sha256)fail('RELATION_SUCCESSOR_PIN');
  // A successor cohort resolves the relation rows against the batch-1 unit ids it shares (pinned), never against arbitrary ids.
  const relationUnits=selected.relationUnits?(()=>{const t=read(selected.relationUnits.path);if(sha256Hex(t)!==selected.relationUnits.sha256)fail('RELATION_UNITS_PIN');return parseStrictJson(t).units;})():packet.units;
  const effective=applyQuanLocRelationSuccessors(relations,parseStrictJson(text),new Set([...relationUnits,...packet.units].map(x=>x.unitId)));
  if(reviewedDigest(effective)!==quanLocRelationDigest())fail('RELATION_SUCCESSOR_BINDING');
  effectiveRelations=effective.relations;
 }
 const records=c.candidates.map(candidate=>{
  const found=packet.units.filter(x=>x.unitId===candidate.unitId);if(found.length!==1)fail('SOURCE_IDENTITY');const u=found[0];
  const compiled=compileP2Placement({...context,raw:u});
  const pending=u.encodeStatus==='READY_PENDING_DECISION';
  if(!compiled.valid||(pending?!(v2&&compiled.pendingDecisions?.length):(u.encodeStatus!=='READY'||u.blockers.length)))fail('NOT_PREPARED');
  if(!pending&&Object.hasOwn(candidate,'servedUnder'))fail('SERVED_UNDER');
  const servedUnder=pending?palaceServedUnder(readRaw,candidate,compiled.pendingDecisions,c.sources):null;
  const pair=u.condition?.items?.find(n=>n.op==='same_palace');
  // A solo-cohort unit names no co-host (cohostStarId null) and is anchored NAMED_IN_CONDITION with no cohost; pair units are unchanged.
  // A cohort names its solo units explicitly (soloIds); every other unit is an ordinary pair unit. A unit whose co-host presence
  // disagrees with that declaration fails closed, so a packet regression can never switch paths silently.
  const solo=Array.isArray(selected.soloIds)&&selected.soloIds.includes(u.unitId);
  if(Array.isArray(selected.soloIds)&&(u.cohostStarId===null)!==solo)fail('EDITORIAL_OR_ANCHOR');
  // The solo gate itself must be the condition root (or its first conjunct), or the first arm of a root or: host_stars exact on the host alone.
  const gateOf=n=>n?.op==='host_stars'&&n.target===u.palace&&n.mode==='exact'&&canonicalJson(n.stars)===canonicalJson([u.starId]);
  const isSoloGate=n=>gateOf(n)||(n?.op==='and'&&gateOf(n.items?.[0]));
  if(solo&&!(isSoloGate(u.condition)||(u.condition?.op==='or'&&isSoloGate(u.condition.items?.[0]))))fail('EDITORIAL_OR_ANCHOR');
  if(solo&&(u.cohostStarId!==null||candidate.scope!=='STAR_PLACEMENT'||!exact(candidate.anchors,['hostStarId','functionPalaceId','cohostStarIds','cohostMode'])||candidate.anchors.hostStarId!==u.starId||candidate.anchors.functionPalaceId!==u.palace
   ||candidate.anchors.cohostMode!=='NAMED_IN_CONDITION'||!Array.isArray(candidate.anchors.cohostStarIds)||candidate.anchors.cohostStarIds.length!==0||!validEditorial(candidate.editorial)))fail('EDITORIAL_OR_ANCHOR');
  if(!solo&&(candidate.scope!=='STAR_PLACEMENT'||candidate.anchors.hostStarId!==u.starId||candidate.anchors.functionPalaceId!==u.palace||candidate.anchors.cohostMode!=='ALL_OF'||candidate.anchors.cohostStarIds.length!==1||!pair||pair.target!==u.palace||canonicalJson(pair.starIds)!==canonicalJson([u.starId,candidate.anchors.cohostStarIds[0]])||!validEditorial(candidate.editorial)))fail('EDITORIAL_OR_ANCHOR');
  if(!Array.isArray(candidate.sentenceMap)||candidate.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(candidate.sentenceMap.map(s=>s.field)).size!==EDITORIAL_FIELDS.length)fail('SENTENCE_MAP');
  for(const map of candidate.sentenceMap)if(!EDITORIAL_FIELDS.includes(map.field)||map.sha256!==digestOf(candidate.editorial[map.field])||!map.sourceIds.length||map.sourceIds.some(id=>!c.sources.some(s=>s.id===id)))fail('SENTENCE_MAP');
  const ids=new Set(candidate.sentenceMap.flatMap(m=>m.sourceIds));
  const refs=c.sources.filter(s=>ids.has(s.id));
  // A unit cites only its own host star's Q&A answer; the J2 primary clause below stays required.
  if(refs.some(s=>Object.hasOwn(qaSpans,s.id)&&!s.id.startsWith(`QA-${u.starId}-`)))fail('SOURCE_SCOPE');
  if(!refs.some(s=>s.path===sourcePath&&s.startLine===u.locator.line&&s.sha256===u.locator.lfLineSha256&&s.original.includes(u.clause))||!refs.some(s=>s.id==='P2-PACKET'&&s.path===c.unitsRef.path&&s.sha256===c.unitsRef.sha256))fail('SOURCE_CLAUSE');
  // The only selected reciprocal signal is Cự/Dương; Liêm/Phủ belongs to another, deferred clause.
  const cellDisputes=u.unitId==='P2:cu_mon:dien_trach:3'?relations.cellDisputes.filter(d=>d.id==='CSI-D-061'):[];
  if(u.unitId==='P2:cu_mon:dien_trach:3'&&(cellDisputes.length!==1||cellDisputes[0].kind!=='reciprocal_divergence'||cellDisputes[0].severity!=='soft'))fail('DISPUTE_SIGNAL');
  const wanted=selected.disputes?.[u.unitId]??[],signals=relations.cellDisputes.filter(d=>wanted.includes(d.id));
  if(signals.length!==wanted.length||signals.some(d=>d.severity!=='soft'||!d.cells.includes(`${u.starId}:${u.palace}`)))fail('DISPUTE_SIGNAL');
  const definition={schema:'b3.v3-publication-definition/1',unitId:u.unitId,scope:'STAR_PLACEMENT',clause:u.clause,clauseSha256:sha256Hex(u.clause),
   anchors:solo?{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[],cohostMode:'NAMED_IN_CONDITION'}:{hostStarId:u.starId,functionPalaceId:u.palace,cohostStarIds:[candidate.anchors.cohostStarIds[0]],cohostMode:'ALL_OF'},
   condition:u.condition,exclusion:u.exclusion,conventions:u.conventions,alternatives:u.alternatives,
   attributes:{valence:u.valence,domains:u.domains,sourceTiming:u.timing,compiledTiming:compiled.unit.statement.timing,nature:compiled.unit.statement.nature},
   sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',lineage:{unit:semantic(u),sourceDescriptor:context.source,sourceRefs:refs,
    relations:effectiveRelations.filter(r=>r.left===u.unitId||r.right===u.unitId),cellDisputes:cellDisputes.length?cellDisputes:signals}};
  const sentenceMap=candidate.sentenceMap;
  return recordOf(definition,{candidateVersion:candidate.editorialVersion,editorial:candidate.editorial,sentenceMap,...(servedUnder?{servedUnder}:{})});
 });
 // Exactly one DECISION-RECORD source per contract a pending unit waits on: no extra, none missing.
 const usedContracts=new Set(records.flatMap(r=>(r.editorialDefinition?.servedUnder?.decisions??[]).map(k=>DECISION_INFO[k].contractId)));
 const cited=c.sources.filter(r=>typeof r?.id==='string'&&r.id.startsWith('DECISION-RECORD:')).map(r=>r.id).sort();
 if(!equal(cited,CONTRACTS.filter(x=>usedContracts.has(x.id)).map(x=>`DECISION-RECORD:${x.adoptionName}`).sort()))fail('SOURCE_SCOPE');
 return {records,sourcePacketSha256:c.unitsRef.sha256,relationsSha256:relationRef.sha256};
}


// Registered P3 formation interpretation units (governed under adopted MDC-D2/1 S1-S3 [+ MDC-D2P3/1#D2P-3 / MDC-D8A/1#D8A-SOLO] and release policy V2).
// Registration grants zero automatic publication; each digest stays WITHHELD until an independent default-tier review approves it.
const D2_ADOPTION_V2_PIN=Object.freeze({
 d2AdoptionRecordPath:'docs/planning/adoption/v2/D2.ai-delegated.v2.json',
 d2AdoptionRecordSha256:'4b686f3e72503d80aadc39d19e15880a11f1b9b01c4780005024f9a76e2c761c'
});
const D2P3_ADOPTION_V2_PIN=Object.freeze({
 d2p3AdoptionRecordPath:'docs/planning/adoption/v2/D2P3.ai-delegated.v2.json',
 d2p3AdoptionRecordSha256:'3f9a2ea21be496e0725c381168471a2a87304188d89f9dbcf805b55302a50bb2'
});
const D2_BASE_DECISIONS=Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT']);
const D2P3_REQUIRED_DECISIONS=Object.freeze([...D2_BASE_DECISIONS,'MDC-D2P3/1#D2P-3']);
const SCOPE006_ADOPTION_V2_PIN=Object.freeze({
 scope006AdoptionRecordPath:'docs/planning/adoption/v2/SCOPE006-FORM.ai-delegated.v2.json',
 scope006AdoptionRecordSha256:'4552d72db51dcda5fc1918c888d23ed453250f047cede013f3630c5caae7e16c'
});
const SCOPE007_ADOPTION_V2_PIN=Object.freeze({
 scope007AdoptionRecordPath:'docs/planning/adoption/v2/SCOPE007-FORM.ai-delegated.v2.json',
 scope007AdoptionRecordSha256:'e0bcd48fe0e0bf6a9d957846e5e3eb5a8e5d718d271c5cefd2151794e5f3b26c'
});
const SCOPE009_ADOPTION_V2_PIN=Object.freeze({
 scope009AdoptionRecordPath:'docs/planning/adoption/v2/SCOPE009-FORM.ai-delegated.v2.json',
 scope009AdoptionRecordSha256:'e204aadea4fa392f44d1d7ab88bb05fbe910927dee209c11b3570cfab77e93eb'
});
const M3_D3_ADOPTION_V2_PIN=Object.freeze({
 m3D3AdoptionRecordPath:'docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json',
 m3D3AdoptionRecordSha256:'8463dc50f55ab351e6e7b75edef3e4f4d03a25a509b2a673faaa1efd3b8a5afc'
});
export const V3_P3_FORMATION_REGISTRATIONS=Object.freeze([
 Object.freeze({
  cohortId:'p3-pilot-fd-p3-28',
  cohort:'docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json',
  cohortSha256:'2ff8eb32f1455bbd89b8d347138b8dc2a85588886465efea585700d3c5e02b8d',
  unitId:'P3:formation:phiem_thuy_dao_hoa:1',
  candidateId:'P3C-28-02',
  definitionId:'FD-P3-28',
  formationId:'combo_28',
  formationName:'Phiếm Thủy Đào Hoa',
  definitionDigestV1:'3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd',
  passageDigest:'82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d',
  primarySourceId:'T1-PHU-GIAI-84',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze(['J1:145','J2:278']),
  ...D2_ADOPTION_V2_PIN,
  d8aAdoptionRecordPath:'docs/planning/adoption/M3-D8A.adoption.json',
  d8aAdoptionRecordSha256:'b00cd033e9d4902738f9ec75039814543cb68f480bded20842f685ff95405d21',
  requiredDecisions:Object.freeze([...D2_BASE_DECISIONS,'MDC-D8A/1#D8A-SOLO'])
 }),
 Object.freeze({
  cohortId:'p3-a2-cu-nhat-dong-cung',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/cu-nhat-dong-cung/candidate.authored.json',
  cohortSha256:'a67b106bd5ec2bb2fa683eb05ac996408fce4375d0c5159eb2c7496021be0cbe',
  unitId:'P3:formation:cu_nhat_dong_cung:1',
  candidateId:'P3C-07-01',
  definitionId:'FD-V07A',
  formationId:'combo_07',
  formationName:'Cự Nhật Đồng Cung',
  definitionDigestV1:'8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f',
  passageDigest:'92f5e2400be292d5b760020719797ed802624e53327982e3f30d3d284958b550',
  primarySourceId:'T1-PHU-GIAI-88',
  comparativeWitnessIds:Object.freeze(['COMP-D2-MEMO-48','COMP-SCOPE005-ADV-69','COMP-DELTA-C07','COMP-W1-GUSUI-F-106-108','COMP-DELTA-C07-W1']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...D2P3_ADOPTION_V2_PIN,
  requiredDecisions:D2P3_REQUIRED_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-tham-vu-dong-hanh',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/tham-vu-dong-hanh/candidate.authored.json',
  cohortSha256:'ae74ad1902cbafc75191c969a58fed6e4f562d40663344a08d33cf2e406b193a',
  unitId:'P3:formation:tham_vu_dong_hanh:1',
  candidateId:'P3C-12-01',
  definitionId:'FD-V12A',
  formationId:'combo_12',
  formationName:'Tham Vũ Đồng Hành',
  definitionDigestV1:'3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d',
  passageDigest:'d984566cbce8d7ed26acc141c078fc30557f1dc54b0aaa6ccd938fe1e1192786',
  primarySourceId:'T1-PHU-GIAI-83',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...D2P3_ADOPTION_V2_PIN,
  requiredDecisions:D2P3_REQUIRED_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-nhat-le-trung-thien',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/nhat-le-trung-thien/candidate.authored.json',
  cohortSha256:'2fc6f74d47d731a9fc76d406fde6e7cbca2f6f67e100c4f8f75dcb8c4514e4c2',
  unitId:'P3:formation:nhat_le_trung_thien:1',
  candidateId:'P3C-55-01',
  definitionId:'FD-V55A',
  formationId:'combo_55',
  formationName:'Nhật Lệ Trung Thiên',
  definitionDigestV1:'3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5',
  passageDigest:'54375e708b99f295a6700aca5548bff97fe8a558e4a0a04626353761e36cc265',
  primarySourceId:'T1-PHU-GIAI-70',
  comparativeWitnessIds:Object.freeze(['COMP-W1-DINGJU-C-31','COMP-W1-GUSUI-G-212-213','COMP-D2-MEMO-46','COMP-SCOPE005-ADV-68-76']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...D2P3_ADOPTION_V2_PIN,
  requiredDecisions:D2P3_REQUIRED_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-phu-bat-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/phu-bat-giap-menh/candidate.authored.json',
  cohortSha256:'54b93c32c715605d172b838595871d1f686571bad0ffe00f8051e3d8042c4c7e',
  unitId:'P3:formation:phu_bat_giap_menh:1',
  candidateId:'RF-P1-W1-patterns-19',
  definitionId:'W3-PURE-01-PATTERNS-19',
  formationId:'patterns-19',
  formationName:'Phụ Bật Giáp Mệnh',
  definitionDigestV1:'5a88aaae8fe593f6239f137f1ae9ea26de61240287b3652a0b352229d2a3999a',
  passageDigest:'9a07a9dc2b6364f0571672146f5a1aa8bc546c04ece251502867cd278c820f3e',
  primarySourceId:'W1-TONGYUAN-E-168',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-xuong-khuc-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/xuong-khuc-giap-menh/candidate.authored.json',
  cohortSha256:'2f1327768c673c6bc7c7711ea9d8f0cb3c88d17cdd929ef14b28c24779b124d8',
  unitId:'P3:formation:xuong_khuc_giap_menh:1',
  candidateId:'RF-P1-W1-patterns-20',
  definitionId:'W3-PURE-02-PATTERNS-20',
  formationId:'patterns-20',
  formationName:'Xương Khúc Giáp Mệnh',
  definitionDigestV1:'07fba04cf7bc6c5c5df13ecad2766265462d458c7f4467a9649c5bc9ae0adad5',
  passageDigest:'1c6b127083dab4a43ce6869a149dad5275be5711fb4edba13b11713618ca41b7',
  primarySourceId:'W1-SHISI-A-21-25',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-nguyet-sinh-thuong-hai',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/nguyet-sinh-thuong-hai/candidate.authored.json',
  cohortSha256:'6ef11cec3df685912e819e2913fa4efb780da770bb33af89e397ab80efbe2f1f',
  unitId:'P3:formation:nguyet_sinh_thuong_hai:1',
  candidateId:'RF-P1-W1-dinggui-04',
  definitionId:'W3-PURE-03-DINGGUI-04',
  formationId:'dinggui-04',
  formationName:'Nguyệt Sinh Thương Hải',
  definitionDigestV1:'590606862784939e1766d93a0fbe899d4345646b6a3aa122a442efbb2beb8a34',
  passageDigest:'8e96299af646837de5334c986ab827c8c40d3ee1cbe3720e0b5158aa801bf0e0',
  primarySourceId:'W1-DINGJU-C-36',
  comparativeWitnessIds:Object.freeze(['COMP-T1-MINH-CHAU-XUAT-HAI']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-phu-bat-cung-chu',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/phu-bat-cung-chu/candidate.authored.json',
  cohortSha256:'a555eee26f510e474fe0cbee7cb23d91133da6ef45a78b22e9c3aa2cdd047d3e',
  unitId:'P3:formation:phu_bat_cung_chu:1',
  candidateId:'RF-P1-W1-dinggui-05',
  definitionId:'W3-PURE-04-DINGGUI-05',
  formationId:'dinggui-05',
  formationName:'Phụ Bật Củng Chủ',
  definitionDigestV1:'9df65f8d78a6d8ad8865b7962b3e34a96e92820cddc8b4a9fd1e25c2a29233d8',
  passageDigest:'d2f827104a46afebf13cd3f60e63185e99a1d075ca252d62764d68de317ab5bc',
  primarySourceId:'W1-DINGJU-C-37',
  comparativeWitnessIds:Object.freeze(['COMP-T1-QUAN-THAN-KHANH-HOI']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-a2-vu-khuc-thu-vien',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/vu-khuc-thu-vien/candidate.authored.json',
  cohortSha256:'410fc664923d2d4edc6de767c3b03e53d09b266e17ed97275c966900a54359cb',
  unitId:'P3:formation:vu_khuc_thu_vien:1',
  candidateId:'RF-P1-W1-dinggui-18',
  definitionId:'W3-PURE-05-DINGGUI-18',
  formationId:'dinggui-18',
  formationName:'Vũ Khúc Thủ Viên',
  definitionDigestV1:'361545b24bd45b4c44449da776d1a1663d89fcb1fdb02b1c44c72b48196b1352',
  passageDigest:'d78f4c8c9b5f3b5c03d6c16b0649c4928f8615ff0917b1203060025d4f41ae0c',
  primarySourceId:'W1-DINGJU-C-43',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-p13g-tai-loc-giap-ma',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/tai-loc-giap-ma/candidate.authored.json',
  cohortSha256:'5afb130efcf4fdfd57c8dc8e74b9168dc2c218f30561122ff35f072a35ea1e21',
  unitId:'P3:formation:tai_loc_giap_ma:1',
  candidateId:'RF-P13G-W1-dingfu-03',
  definitionId:'W3-PURE-06-DINGFU-03',
  formationId:'dingfu-03',
  formationName:'Tài Lộc Giáp Mã',
  definitionDigestV1:'838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
  passageDigest:'b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c',
  primarySourceId:'W1-DINGJU-C-30',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON'])
 }),
 Object.freeze({
  cohortId:'p3-a2-nhat-nguyet-chieu-bich',
  cohort:'docs/engineering/release-preparation/p3-formations-a2/nhat-nguyet-chieu-bich/candidate.authored.json',
  cohortSha256:'35f6d06d1dd9ea2fecda03793e9bc24a584bed70d83c9b33eaefa1c1ac7a5aea',
  unitId:'P3:formation:nhat_nguyet_chieu_bich:1',
  candidateId:'RF-P1-W1-dingfu-05',
  definitionId:'W3-PURE-07-DINGFU-05',
  formationId:'dingfu-05',
  formationName:'Nhật Nguyệt Chiếu Bích',
  definitionDigestV1:'26efa3afeb29ed6149edafabd17dda7b37c6ca720e67bedc5a99f88f263a5389',
  passageDigest:'84c6335fe19185332e5e587997e92a8d6aae7e1d12db6512f65bdcc6a0d0d871',
  primarySourceId:'W1-DINGJU-C-31',
  comparativeWitnessIds:Object.freeze(['COMP-SOURCE-FINDINGS-18','COMP-SOURCE-FINDINGS-40','COMP-CROSS-SCHOOL-1391-1394']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  requiredDecisions:D2_BASE_DECISIONS
 }),
 Object.freeze({
  cohortId:'p3-w12-luong-trung-hoa-cai',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/luong-trung-hoa-cai/candidate.authored.json',
  cohortSha256:'a0e58cbab76c6d1a6ef5de4d7ba358191ef1dcd12f1587883605b0762b0c4ab7',
  unitId:'P3:formation:luong_trung_hoa_cai:1',
  candidateId:'RF-P1-W1-dingpin-08',
  definitionId:'W3-GATED-09-DINGPIN-08',
  formationId:'dingpin-08',
  formationName:'Lưỡng Trùng Hoa Cái',
  definitionDigestV1:'a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6',
  passageDigest:'b7c9c537f662160e565ce5a8adc202d674190b181663385d86f4087e21e76a69',
  primarySourceId:'W1-DINGJU-C-55',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-w12-de-ngo-hung-do',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/de-ngo-hung-do/candidate.authored.json',
  cohortSha256:'94b0824078c8cb7e6fc5fac2873610234262888486204188196f6079267b9dd8',
  unitId:'P3:formation:de_ngo_hung_do:1',
  candidateId:'RF-P1-combo_44',
  definitionId:'W3-GATED-02-COMBO_44',
  formationId:'combo_44',
  formationName:'Đế Ngộ Hung Đồ',
  definitionDigestV1:'6fd0861b1c04743166cb6265e48bca501464c9e1ece89eaf1bb285efd1ef10be',
  passageDigest:'cbe4bd5021de1b5ee8a7e715d615a4f0c5d8ee8564a97d32e52bb74b15fc832b',
  primarySourceId:'W1-TONGYUAN-D-40',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-w12-nhat-nguyet-tat-ach',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/nhat-nguyet-tat-ach/candidate.authored.json',
  cohortSha256:'50b67f4bfa79df1438fcaf2388b9e5bfadd84766a5bf415c877b9ed27c8644ad',
  unitId:'P3:formation:nhat_nguyet_tat_ach:1',
  candidateId:'RF-P1-combo_45',
  definitionId:'W3-GATED-03-COMBO_45',
  formationId:'combo_45',
  formationName:'Nhật Nguyệt Tật Ách',
  definitionDigestV1:'55704730bccb9da05ed58a1d9c2ec40a66a1edbf30e3076ba37b5193b6d9422a',
  passageDigest:'2f89f00ee302d22689028c7d9c6916de11e3943af541cf36e67ed51a290fa4f9',
  primarySourceId:'W1-TONGYUAN-D-152',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-w12-khoi-viet-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/khoi-viet-giap-menh/candidate.authored.json',
  cohortSha256:'ff340c4639fccd77472c60b79405effc4052be300d04416709b9ed9195a99a6a',
  unitId:'P3:formation:khoi_viet_giap_menh:1',
  candidateId:'RF-P1-W1-patterns-21',
  definitionId:'W3-DISP-20-PATTERNS_21',
  formationId:'patterns-21',
  formationName:'Khôi Việt Giáp Mệnh',
  definitionDigestV1:'50568125cc75946dc7ca0e6dc1a9cb8e54ca3dd8d128f0119acad3ef01fff533',
  passageDigest:'8e0c966c37bc6314387875b724b7156b0f572cc8e66e209f4cd48ce3046cd9fc',
  primarySourceId:'W1-TONGYUAN-E-159',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS'])
 }),
 Object.freeze({
  cohortId:'p3-w12-hoa-linh-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/hoa-linh-giap-menh/candidate.authored.json',
  cohortSha256:'766f1acf33e89a0e47a6bdb008ccb8391505a15d04e1bfb6bf5958d683cbfe5a',
  unitId:'P3:formation:hoa_linh_giap_menh:1',
  candidateId:'RF-P1-W1-patterns-27',
  definitionId:'W3-DISP-21-PATTERNS_27',
  formationId:'patterns-27',
  formationName:'Hỏa Linh Giáp Mệnh',
  definitionDigestV1:'a102942432fa022e5068b14f43dc8f4c7a6221774e18147b5b6a14faa779ad53',
  passageDigest:'fd854b7bebe94d9b2e281507e868d7d8bda0148b51e533585adb96ad7a85c155',
  primarySourceId:'W1-TONGYUAN-E-151',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS'])
 }),
 Object.freeze({
  cohortId:'p3-w12-quyen-loc-sinh-phung',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/quyen-loc-sinh-phung/candidate.authored.json',
  cohortSha256:'137bdd9dfedcf7f47301fb1892cf2d0bec58e7de5b6d0a8fa97c3dc606dc19fe',
  unitId:'P3:formation:quyen_loc_sinh_phung:1',
  candidateId:'RF-P1-W1-dinggui-22',
  definitionId:'W3-GATED-05-DINGGUI-22',
  formationId:'dinggui-22',
  formationName:'Quyền Lộc Sinh Phùng',
  definitionDigestV1:'cba82aac6c4faf416802c4be6b7417dcef3acd88e7b019f17224b71408df573b',
  passageDigest:'f34d9f899eeee38261a68a840b7e645966d6df1a542dc88a27804b10face1f44',
  primarySourceId:'W1-DINGJU-C-47',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-w12-sinh-bat-phung-thoi',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/sinh-bat-phung-thoi/candidate.authored.json',
  cohortSha256:'bbcd66f1b0781f2318581980170c9885ff8b235908b7f68ebe83a89aadb4eccf',
  unitId:'P3:formation:sinh_bat_phung_thoi:1',
  candidateId:'RF-P1-W1-dingpin-01',
  definitionId:'W3-GATED-06-DINGPIN-01',
  formationId:'dingpin-01',
  formationName:'Sinh Bất Phùng Thời',
  definitionDigestV1:'4abe93d75d5792dca7014e48a30b2245f9fd078fc6f650770617e10354b709d5',
  passageDigest:'479c80489176baf06f88d85f6dfb06e60eb772eeb541f0c299199a7d0005afc1',
  primarySourceId:'W1-DINGJU-C-52',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-w12-tai-du-tu-cuu',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/tai-du-tu-cuu/candidate.authored.json',
  cohortSha256:'34e541ab3b669fe8e00438393ba45c603fb94880ea6f57e2460fd19f7855b762',
  unitId:'P3:formation:tai_du_tu_cuu:1',
  candidateId:'RF-P1-W1-dingpin-05',
  definitionId:'W3-GATED-07-DINGPIN-05',
  formationId:'dingpin-05',
  formationName:'Tài Dữ Tù Cừu',
  definitionDigestV1:'337006f2a0baac340b65fd156f404c937a3b265fe6ce6fc3fe3513c472c4ba9c',
  passageDigest:'169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',
  primarySourceId:'W1-DINGJU-C-54',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS'])
 }),
 Object.freeze({
  cohortId:'p3-w12-nhat-sinh-co-ban',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/nhat-sinh-co-ban/candidate.authored.json',
  cohortSha256:'82de4a9d571b875d422e9dd9dd047e3ca7ef2718e98051193b90d5e02b1b8834',
  unitId:'P3:formation:nhat_sinh_co_ban:1',
  candidateId:'RF-P1-W1-dingpin-06',
  definitionId:'W3-GATED-08-DINGPIN-06',
  formationId:'dingpin-06',
  formationName:'Nhất Sinh Cô Bần',
  definitionDigestV1:'194b8c0df144001b639f7e6e105e1a48247d908190f1e2413ef436cbeb90f0b9',
  passageDigest:'169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',
  primarySourceId:'W1-DINGJU-C-54',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH'])
 }),
 Object.freeze({
  cohortId:'p3-w12-khong-kiep-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/khong-kiep-giap-menh/candidate.authored.json',
  cohortSha256:'c58dccff3d9f8e9460abcfec36a17b2514fedbeb074377bb296caad280f32edf',
  unitId:'P3:formation:khong_kiep_giap_menh:1',
  candidateId:'W4-W1-combo_57',
  definitionId:'W3-W1-COMBO_57',
  formationId:'combo_57',
  formationName:'Không Kiếp Giáp Mệnh',
  definitionDigestV1:'4739e1f3d6906238948d11a3368ad71cba51696c19774d9c8850b61d288f26f3',
  passageDigest:'5b60ded0d2f869654cec537b6b12257e69a851c425efa407a01ceec878cbdee3',
  primarySourceId:'W1-SHISI-A-30-34',
  comparativeWitnessIds:Object.freeze(['COMP-W1-TONGYUAN-H-17-19']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-w12-loc-ma-boi-an',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/loc-ma-boi-an/candidate.authored.json',
  cohortSha256:'749a067c51a5bea11ac10611fbcf94874c9ba124a4acebf7892a535210b60051',
  unitId:'P3:formation:loc_ma_boi_an:1',
  candidateId:'RF-P1-W1-dinggui-08-v2',
  definitionId:'W3-DISP-22-DINGGUI_08_V2',
  formationId:'dinggui-08',
  formationName:'Lộc Mã Bội Ấn',
  definitionDigestV1:'45192723512a6604dd2379675f52b2f93aa998543423058de4ec6bf3dba3a0a6',
  passageDigest:'f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20',
  primarySourceId:'W1-DINGJU-C-38',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE007_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET','MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62'])
 }),
 Object.freeze({
  cohortId:'p3-p9e4-ta-huu-dong-cung',
  cohort:'docs/engineering/release-preparation/p3-formations-p9e4/ta-huu-dong-cung/candidate.authored.json',
  cohortSha256:'01938b54002748ba0ee05608742425bf11c40abc7f03dd4b40581098f8545df6',
  unitId:'P3:formation:ta_huu_dong_cung:1',
  candidateId:'RF-P9E4-combo_36',
  definitionId:'FD-03',
  formationId:'combo_36',
  formationName:'Tả Hữu Đồng Cung',
  definitionDigestV1:'ddb6ef350f536b8304349d445d5b6655b750c76cfa32a1f35ab026b47b4f8b52',
  passageDigest:'7a9bc916e869db67b39a963ffd8e1dc965b3bd4cadbbf3bbec1b6e35ce56ee2b',
  primarySourceId:'TB-PHU-GIAI-109',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'])
 }),
 Object.freeze({
  cohortId:'p3-p9e4-am-loc',
  cohort:'docs/engineering/release-preparation/p3-formations-p9e4/am-loc/candidate.authored.json',
  cohortSha256:'c9fdbf45efaa366d17a5fecc9e84772981e642430a0ffc76f33a8480a6992788',
  unitId:'P3:formation:am_loc:1',
  candidateId:'RF-P9E4-combo_33',
  definitionId:'FD-P3-33',
  formationId:'combo_33',
  formationName:'Minh Lộc Ám Lộc',
  definitionDigestV1:'21c6f26c122365b4ea306871bd76958ee5236af111fdc9e299c882bc3d658ea6',
  passageDigest:'36f820279d7749885fea12f70fea6c3db8d6b87da57e66756b2509112eee7917',
  primarySourceId:'TB-PHU-GIAI-108',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-p9e4-minh-chau-xuat-hai',
  cohort:'docs/engineering/release-preparation/p3-formations-p9e4/minh-chau-xuat-hai/candidate.authored.json',
  cohortSha256:'1ba1a54fe1475eae393e54c3e593042d38a85e1c07e29ab38cfeeda4fb66e735',
  unitId:'P3:formation:minh_chau_xuat_hai:1',
  candidateId:'RF-P9E4-combo_06',
  definitionId:'FD-P3-06',
  formationId:'combo_06',
  formationName:'Minh Châu Xuất Hải',
  definitionDigestV1:'b4ee569b68590cd9ded44d2236178226b09dbc87cee9e136afc9467c58f1421b',
  passageDigest:'80539f3dfae40951f28fbd662d63b2d0966d05a6eb1dcb4b07ad03af25d4c5e2',
  primarySourceId:'TB-QUY-CUC-19-2-12',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-p9e4-nguyet-lang-thien-mon',
  cohort:'docs/engineering/release-preparation/p3-formations-p9e4/nguyet-lang-thien-mon/candidate.authored.json',
  cohortSha256:'0100cdc4281eb070533c9ce8e389fee31b28e1f7ee7a9bec56fa1988ff9419d6',
  unitId:'P3:formation:nguyet_lang_thien_mon:1',
  candidateId:'RF-P9E4-combo_09',
  definitionId:'FD-04',
  formationId:'combo_09',
  formationName:'Nguyệt Lãng Thiên Môn',
  definitionDigestV1:'7dba51cab569f0e8d61bfc3680311bf80df91abf22ba10ac170ec26a669185de',
  passageDigest:'950bae3902afe40ca2d65daff0e20bab3fdd0e8fe9667a4804f84d45c276ee3e',
  primarySourceId:'TB-QUY-CUC-19-2-11',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-p9e4-nhat-nguyet-tat-ach-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-p9e4/nhat-nguyet-tat-ach-menh/candidate.authored.json',
  cohortSha256:'3883e2ff2f268684477cfd3cd3af0d0fb63c55304e5421fed0c6b00c10f9fe15',
  unitId:'P3:formation:nhat_nguyet_tat_ach_menh:1',
  candidateId:'RF-P9E4-combo_45-menh',
  definitionId:'W3-GATED-03-COMBO_45',
  formationId:'combo_45',
  formationName:'Nhật Nguyệt Tật Ách (Nhánh Cung Mệnh)',
  definitionDigestV1:'55704730bccb9da05ed58a1d9c2ec40a66a1edbf30e3076ba37b5193b6d9422a',
  passageDigest:'2f89f00ee302d22689028c7d9c6916de11e3943af541cf36e67ed51a290fa4f9',
  primarySourceId:'W1-TONGYUAN-D-152',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-p10f-minh-chau-xuat-hai-quan-loc',
  cohort:'docs/engineering/release-preparation/p3-formations/candidates-phase10f/minh-chau-xuat-hai-quan-loc/candidate.authored.json',
  cohortSha256:'cc9d4b8a38fadc7dced46ef4d8861a193d30ea560f1776d106d96422c183e501',
  unitId:'P3:formation:minh_chau_xuat_hai_quan_loc:1',
  candidateId:'RF-P10F-combo_06-quan-loc',
  definitionId:'FD-P3-06',
  formationId:'combo_06',
  formationName:'Minh Châu Xuất Hải (Nhánh Cung Quan Lộc)',
  definitionDigestV1:'b4ee569b68590cd9ded44d2236178226b09dbc87cee9e136afc9467c58f1421b',
  passageDigest:'80539f3dfae40951f28fbd662d63b2d0966d05a6eb1dcb4b07ad03af25d4c5e2',
  primarySourceId:'TB-QUY-CUC-19-2-12',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-p10f-nguyet-lang-thien-mon-quan-loc',
  cohort:'docs/engineering/release-preparation/p3-formations/candidates-phase10f/nguyet-lang-thien-mon-quan-loc/candidate.authored.json',
  cohortSha256:'bd6ba47da15b9decf1f88668f39225b9e1a8b26a9ac9ff302b561e1efa629f10',
  unitId:'P3:formation:nguyet_lang_thien_mon_quan_loc:1',
  candidateId:'RF-P10F-combo_09-quan-loc',
  definitionId:'FD-04',
  formationId:'combo_09',
  formationName:'Nguyệt Lãng Thiên Môn (Nhánh Cung Quan Lộc)',
  definitionDigestV1:'7dba51cab569f0e8d61bfc3680311bf80df91abf22ba10ac170ec26a669185de',
  passageDigest:'950bae3902afe40ca2d65daff0e20bab3fdd0e8fe9667a4804f84d45c276ee3e',
  primarySourceId:'TB-QUY-CUC-19-2-11',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG'])
 }),
 Object.freeze({
  cohortId:'p3-w12-kinh-da-giap-menh',
  cohort:'docs/engineering/release-preparation/p3-formations-w12/kinh-da-giap-menh/candidate.authored.json',
  cohortSha256:'d1fedb9ea8604d6fdcc348387616ea33c413b33c78f5d0568693b099f45ac22e',
  unitId:'P3:formation:kinh_da_giap_menh:1',
  candidateId:'W4-W1-combo_58',
  definitionId:'W3-W1-COMBO_58',
  formationId:'combo_58',
  formationName:'Kình Đà Giáp Mệnh',
  definitionDigestV1:'fcdcabad9fd33a0fbd89d8e90dc1ee22c929fff001ec6e39417e4bb05dd78a5a',
  passageDigest:'f89951e7c107142f30daa6778836b2c64da6bdfeb3ba5e977234c8c380f94bad',
  primarySourceId:'W1-SHISI-B-26-30',
  comparativeWitnessIds:Object.freeze(['COMP-W1-TONGYUAN-E-138']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10'])
 }),
 // Phase 13G Scope-009 Category-C formations (7 net-new units promoted alongside tai_loc_giap_ma:1 Scope-009 successor).
 Object.freeze({
  cohortId:'p3-p13g-co-nguyet-dong-luong',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/co-nguyet-dong-luong/candidate.authored.json',
  cohortSha256:'ce4ba590a3ff0af0f8e6418f70e476658739807def157cd7e77ad37eaab71271',
  unitId:'P3:formation:co_nguyet_dong_luong:1',
  candidateId:'RF-P13G-combo_03',
  definitionId:'FD-06',
  formationId:'combo_03',
  formationName:'Cơ Nguyệt Đồng Lương',
  definitionDigestV1:'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672',
  passageDigest:'2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee',
  primarySourceId:'TB-PHU-GIAI-76',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP','MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-thach-trung-an-ngoc',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/thach-trung-an-ngoc/candidate.authored.json',
  cohortSha256:'0258c6be548d75c689370954790763ad9a933345bb6ab9791ed2945d29f537f7',
  unitId:'P3:formation:thach_trung_an_ngoc:1',
  candidateId:'RF-P13G-W1-combo_15',
  definitionId:'W3-GATED-01-COMBO_15',
  formationId:'combo_15',
  formationName:'Thạch Trung Ẩn Ngọc',
  definitionDigestV1:'177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98',
  passageDigest:'26a631c3d11dd465a14ff3d6f69c6065013372952446154e721cb84444fb8aa2',
  primarySourceId:'W1-SHISI-A-90-92',
  comparativeWitnessIds:Object.freeze(['W1-TONGYUAN-E-77']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-minh-loc-am-loc-w1',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/minh-loc-am-loc-w1/candidate.authored.json',
  cohortSha256:'7ae200c1e78bb4ca93462b134baa819c51f18d6b8c4c09b75b7fcec23bd4f35b',
  unitId:'P3:formation:minh_loc_am_loc_w1:1',
  candidateId:'RF-P13G-W1-dinggui-25',
  definitionId:'W3-DISP-23-DINGGUI_25',
  formationId:'dinggui-25',
  formationName:'Minh Lộc Ám Lộc (Toàn Thư)',
  definitionDigestV1:'3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
  passageDigest:'2eef57d9869aa60d0fc77e37abfe947a1ff33df4ace9897b0249d16237cd0739',
  primarySourceId:'W1-GUSUI-G-118-119',
  comparativeWitnessIds:Object.freeze(['W1-DINGJU-C-49','W1-SHISI-A-13','W1-DINGJU-C-55']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-that-sat-trieu-dau',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/that-sat-trieu-dau/candidate.authored.json',
  cohortSha256:'7981cccb6877ee6d2be5a2b78cb09ff98ab6076d29b4e4af8a38df251405d298',
  unitId:'P3:formation:that_sat_trieu_dau:1',
  candidateId:'RF-P13G-combo_11',
  definitionId:'FD-V11A',
  formationId:'combo_11',
  formationName:'Thất Sát Triều Đẩu',
  definitionDigestV1:'b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e',
  passageDigest:'d12a6735c86037ff271cea98193769dbd9f405f398e459b281e126c8ef0f84ee',
  primarySourceId:'TB-QUY-CUC-19-2-8',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-loc-ma-giao-tri',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/loc-ma-giao-tri/candidate.authored.json',
  cohortSha256:'be910235ed0e2962effbcab8751b39e2d43e811c6db5de462fa75897698e6982',
  unitId:'P3:formation:loc_ma_giao_tri:1',
  candidateId:'RF-P13G-combo_19',
  definitionId:'FD-P3-19',
  formationId:'combo_19',
  formationName:'Lộc Mã Giao Trì',
  definitionDigestV1:'d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212',
  passageDigest:'b9db6f04daeb0cc649911650b17e991665d7eb7659fb4942b9ea9ecd0c90a044',
  primarySourceId:'TB-PHU-GIAI-42',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-nhat-nguyet-tinh-minh',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/nhat-nguyet-tinh-minh/candidate.authored.json',
  cohortSha256:'df6031ca63735323e0318cc61c34475af5d574d71050da8bd92658671a30130b',
  unitId:'P3:formation:nhat_nguyet_tinh_minh:1',
  candidateId:'RF-P13G-combo_05',
  definitionId:'FD-V05A',
  formationId:'combo_05',
  formationName:'Nhật Nguyệt Tịnh Minh',
  definitionDigestV1:'1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed',
  passageDigest:'9a25d0c9264bdb03790256f8117f78975c9d56ca48e83a084b285ca049b0a519',
  primarySourceId:'TB-QUY-CUC-19-2-15',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-nhat-nguyet-dong-lam',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/nhat-nguyet-dong-lam/candidate.authored.json',
  cohortSha256:'37c193f3cce7c17decb2f2fcc3759f76f12736d270efae5be482e9567933ccd0',
  unitId:'P3:formation:nhat_nguyet_dong_lam:1',
  candidateId:'RF-P13G-combo_38',
  definitionId:'FD-V38B',
  formationId:'combo_38',
  formationName:'Nhật Nguyệt Đồng Lâm',
  definitionDigestV1:'531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a',
  passageDigest:'772523f5fecb776b9c291b82447b1099ddbec216755396c9a054898a433010c4',
  primarySourceId:'TB-QUY-CUC-19-2-14',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 })
]);
export function deriveP3FormationRecords(read){
 if(!equal(V3_P3_FORMATION_REGISTRATIONS.map(p=>p.unitId),P3_FORMATION_UNIT_IDS))throw Error('V3_P3_FORMATION_SCOPE');
 const d2Contract=CONTRACTS.find(x=>x.id==='MDC-D2/1'),d8aContract=CONTRACTS.find(x=>x.id==='MDC-D8A/1'),d2p3Contract=CONTRACTS.find(x=>x.id==='MDC-D2P3/1'),s6Contract=CONTRACTS.find(x=>x.id==='MDC-SCOPE006-FORM/2'),s7Contract=CONTRACTS.find(x=>x.id==='MDC-SCOPE007-FORM/1'),s9Contract=CONTRACTS.find(x=>x.id==='MDC-SCOPE009-FORM/1'),d3Contract=CONTRACTS.find(x=>x.id==='MDC-D3/1');
 if(!d2Contract||!d8aContract||!d2p3Contract||!s6Contract||!s7Contract||!s9Contract||!d3Contract)throw Error('V3_P3_FORMATION_CONTRACT');
 return V3_P3_FORMATION_REGISTRATIONS.map(pin=>{
  const text=lfRead(read,pin.cohort);
  if(text===null||sha256Hex(text)!==pin.cohortSha256)throw Error('V3_P3_FORMATION_COHORT_PIN');
  const pkg=parseStrictJson(text);
  if(pkg.schema!=='b3.v3-p3-formation-pilot-candidates/1'||pkg.cohortId!==pin.cohortId||pkg.publication!=='WITHHELD'||pkg.interpretationAllowed!==false
   ||!Array.isArray(pkg.sources)||new Set(pkg.sources.map(s=>s?.id)).size!==pkg.sources.length||!Array.isArray(pkg.candidates)||pkg.candidates.length!==1)throw Error('V3_P3_FORMATION_PACKAGE');
  const sources=new Map(pkg.sources.map(s=>[s.id,verifySpan(read,s,{external:false})]));
  if(pin.forbiddenSourceIds.some(id=>sources.has(id)))throw Error('V3_P3_FORMATION_FORBIDDEN_SOURCE');
  const c=pkg.candidates[0];
  if(c.unitId!==pin.unitId||c.candidateId!==pin.candidateId||c.definitionId!==pin.definitionId||c.formationId!==pin.formationId||c.formationName!==pin.formationName
   ||c.scope!=='FORMATION'||c.definitionDigestV1!==pin.definitionDigestV1||c.passageDigest!==pin.passageDigest
   ||!validEditorial(c.editorial)||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length)throw Error('V3_P3_FORMATION_CANDIDATE');
  for(const m of c.sentenceMap){
   if(!exact(m,['field','sha256','sourceIds'])||!EDITORIAL_FIELDS.includes(m.field)||m.sha256!==digestOf(c.editorial[m.field])
    ||!Array.isArray(m.sourceIds)||!m.sourceIds.length||m.sourceIds.some(id=>!sources.has(id))
    ||!m.sourceIds.includes(pin.primarySourceId)||m.sourceIds.some(id=>pin.forbiddenSourceIds.includes(id)||(!['detailVi','relationNoticeVi'].includes(m.field)&&pin.comparativeWitnessIds.includes(id))))throw Error('V3_P3_FORMATION_CITATION_SCOPE');
  }
  if(!Array.isArray(c.comparativeWitnesses)||!equal(c.comparativeWitnesses,pin.comparativeWitnessIds)||c.comparativeWitnesses.some(id=>!sources.has(id)))throw Error('V3_P3_FORMATION_COMPARATIVE');
  const primary=sources.get(pin.primarySourceId);
  if(!primary||primary.sha256!==pin.passageDigest)throw Error('V3_P3_FORMATION_PASSAGE_PIN');
  const d2Ref=sources.get('D2-ADOPTION-V2');
  if(!d2Ref||d2Ref.path!==pin.d2AdoptionRecordPath||d2Ref.sha256!==pin.d2AdoptionRecordSha256
   ||citationLane(read,d2Contract,d2Ref,['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT'])!=='V2')throw Error('V3_P3_FORMATION_D2_AUTHORITY');
  if(pin.d8aAdoptionRecordPath){
   const d8aRef=sources.get('D8A-ADOPTION');
   if(!d8aRef||d8aRef.path!==pin.d8aAdoptionRecordPath||d8aRef.sha256!==pin.d8aAdoptionRecordSha256
    ||citationLane(read,d8aContract,d8aRef,['MDC-D8A/1#D8A-SOLO'])!=='V1')throw Error('V3_P3_FORMATION_D8A_AUTHORITY');
  }
  if(pin.d2p3AdoptionRecordPath){
   const d2p3Ref=sources.get('D2P3-ADOPTION-V2');
   if(!d2p3Ref||d2p3Ref.path!==pin.d2p3AdoptionRecordPath||d2p3Ref.sha256!==pin.d2p3AdoptionRecordSha256
    ||citationLane(read,d2p3Contract,d2p3Ref,['MDC-D2P3/1#D2P-3'])!=='V2')throw Error('V3_P3_FORMATION_D2P3_AUTHORITY');
  }
  if(pin.scope006AdoptionRecordPath){
   const s6Ref=sources.get('SCOPE006-ADOPTION-V2');
   const s6Keys=pin.requiredDecisions.filter(k=>k.startsWith('MDC-SCOPE006-FORM/2#'));
   if(!s6Ref||s6Ref.path!==pin.scope006AdoptionRecordPath||s6Ref.sha256!==pin.scope006AdoptionRecordSha256
    ||!s6Keys.length||citationLane(read,s6Contract,s6Ref,s6Keys)!=='V2')throw Error('V3_P3_FORMATION_SCOPE006_AUTHORITY');
  }
  if(pin.scope007AdoptionRecordPath){
   const s7Ref=sources.get('SCOPE007-ADOPTION-V2');
   const s7Keys=pin.requiredDecisions.filter(k=>k.startsWith('MDC-SCOPE007-FORM/1#'));
   if(!s7Ref||s7Ref.path!==pin.scope007AdoptionRecordPath||s7Ref.sha256!==pin.scope007AdoptionRecordSha256
    ||!s7Keys.length||citationLane(read,s7Contract,s7Ref,s7Keys)!=='V2')throw Error('V3_P3_FORMATION_SCOPE007_AUTHORITY');
  }
  if(pin.scope009AdoptionRecordPath){
   const s9Ref=sources.get('SCOPE009-ADOPTION-V2');
   const s9Keys=pin.requiredDecisions.filter(k=>k.startsWith('MDC-SCOPE009-FORM/1#'));
   if(!s9Ref||s9Ref.path!==pin.scope009AdoptionRecordPath||s9Ref.sha256!==pin.scope009AdoptionRecordSha256
    ||!s9Keys.length||citationLane(read,s9Contract,s9Ref,s9Keys)!=='V2')throw Error('V3_P3_FORMATION_SCOPE009_AUTHORITY');
  }
  if(pin.m3D3AdoptionRecordPath){
   const d3Ref=sources.get('M3-D3-ADOPTION-V2');
   if(!d3Ref||d3Ref.path!==pin.m3D3AdoptionRecordPath||d3Ref.sha256!==pin.m3D3AdoptionRecordSha256
    ||citationLane(read,d3Contract,d3Ref,['MDC-D3/1#L-10'])!=='V2')throw Error('V3_P3_FORMATION_D3_AUTHORITY');
  }
  const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(id=>sources.get(id));
  const comparativeWitnessRefs=pin.comparativeWitnessIds.map(id=>sources.get(id));
  const definition={schema:'b3.v3-publication-definition/1',unitId:c.unitId,scope:'FORMATION',definitionId:c.definitionId,formationId:c.formationId,
   formationName:c.formationName,definitionDigestV1:c.definitionDigestV1,passageDigest:c.passageDigest,anchors:c.anchors,
   peerStarIds:[...(P3_FORMATION_PEER_STARS[c.unitId]??[c.anchors.hostStarId])],
   attributes:{valence:c.valence,polarity:c.polarity},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
   lineage:{candidateId:c.candidateId,sourceRefs:refs,comparativeWitnessRefs}};
  const servedUnder=Object.freeze({
   decisions:Object.freeze([...pin.requiredDecisions]),
   d2AdoptionRecordSha256:pin.d2AdoptionRecordSha256,
   ...(pin.d8aAdoptionRecordSha256?{d8aAdoptionRecordSha256:pin.d8aAdoptionRecordSha256}:{}),
   ...(pin.d2p3AdoptionRecordSha256?{d2p3AdoptionRecordSha256:pin.d2p3AdoptionRecordSha256}:{}),
   ...(pin.scope006AdoptionRecordSha256?{scope006AdoptionRecordSha256:pin.scope006AdoptionRecordSha256}:{}),
   ...(pin.scope007AdoptionRecordSha256?{scope007AdoptionRecordSha256:pin.scope007AdoptionRecordSha256}:{}),
   ...(pin.scope009AdoptionRecordSha256?{scope009AdoptionRecordSha256:pin.scope009AdoptionRecordSha256}:{}),
   ...(pin.m3D3AdoptionRecordSha256?{m3D3AdoptionRecordSha256:pin.m3D3AdoptionRecordSha256}:{})
  });
  return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap,servedUnder});
 });
}

// Phase 13G Scope-009 staged candidate packages (8 adopted Category-C formations; WITHHELD pending independent Gemini Carbon (High) editorial review).
// Kept separate from V3_P3_FORMATION_REGISTRATIONS / deriveV3Packet until Carbon High review & release integration (A-CORR-06).
export const V3_P3_SCOPE009_FORMATION_CANDIDATES=Object.freeze([
 Object.freeze({
  cohortId:'p3-p13g-co-nguyet-dong-luong',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/co-nguyet-dong-luong/candidate.authored.json',
  cohortSha256:'ce4ba590a3ff0af0f8e6418f70e476658739807def157cd7e77ad37eaab71271',
  unitId:'P3:formation:co_nguyet_dong_luong:1',
  candidateId:'RF-P13G-combo_03',
  definitionId:'FD-06',
  formationId:'combo_03',
  formationName:'Cơ Nguyệt Đồng Lương',
  definitionDigestV1:'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672',
  passageDigest:'2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee',
  primarySourceId:'TB-PHU-GIAI-76',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP','MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-tai-loc-giap-ma',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/tai-loc-giap-ma/candidate.authored.json',
  cohortSha256:'5afb130efcf4fdfd57c8dc8e74b9168dc2c218f30561122ff35f072a35ea1e21',
  unitId:'P3:formation:tai_loc_giap_ma:1',
  candidateId:'RF-P13G-W1-dingfu-03',
  definitionId:'W3-PURE-06-DINGFU-03',
  formationId:'dingfu-03',
  formationName:'Tài Lộc Giáp Mã',
  definitionDigestV1:'838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
  passageDigest:'b6c4080478fe221c08497caa7393e3e2feecc6298d3a0c70ad7aa170380d045c',
  primarySourceId:'W1-DINGJU-C-30',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-thach-trung-an-ngoc',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/thach-trung-an-ngoc/candidate.authored.json',
  cohortSha256:'0258c6be548d75c689370954790763ad9a933345bb6ab9791ed2945d29f537f7',
  unitId:'P3:formation:thach_trung_an_ngoc:1',
  candidateId:'RF-P13G-W1-combo_15',
  definitionId:'W3-GATED-01-COMBO_15',
  formationId:'combo_15',
  formationName:'Thạch Trung Ẩn Ngọc',
  definitionDigestV1:'177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98',
  passageDigest:'26a631c3d11dd465a14ff3d6f69c6065013372952446154e721cb84444fb8aa2',
  primarySourceId:'W1-SHISI-A-90-92',
  comparativeWitnessIds:Object.freeze(['W1-TONGYUAN-E-77']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-minh-loc-am-loc-w1',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/minh-loc-am-loc-w1/candidate.authored.json',
  cohortSha256:'7ae200c1e78bb4ca93462b134baa819c51f18d6b8c4c09b75b7fcec23bd4f35b',
  unitId:'P3:formation:minh_loc_am_loc_w1:1',
  candidateId:'RF-P13G-W1-dinggui-25',
  definitionId:'W3-DISP-23-DINGGUI_25',
  formationId:'dinggui-25',
  formationName:'Minh Lộc Ám Lộc (Toàn Thư)',
  definitionDigestV1:'3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
  passageDigest:'2eef57d9869aa60d0fc77e37abfe947a1ff33df4ace9897b0249d16237cd0739',
  primarySourceId:'W1-GUSUI-G-118-119',
  comparativeWitnessIds:Object.freeze(['W1-DINGJU-C-49','W1-SHISI-A-13','W1-DINGJU-C-55']),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  ...M3_D3_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-that-sat-trieu-dau',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/that-sat-trieu-dau/candidate.authored.json',
  cohortSha256:'7981cccb6877ee6d2be5a2b78cb09ff98ab6076d29b4e4af8a38df251405d298',
  unitId:'P3:formation:that_sat_trieu_dau:1',
  candidateId:'RF-P13G-combo_11',
  definitionId:'FD-V11A',
  formationId:'combo_11',
  formationName:'Thất Sát Triều Đẩu',
  definitionDigestV1:'b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e',
  passageDigest:'d12a6735c86037ff271cea98193769dbd9f405f398e459b281e126c8ef0f84ee',
  primarySourceId:'TB-QUY-CUC-19-2-8',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-loc-ma-giao-tri',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/loc-ma-giao-tri/candidate.authored.json',
  cohortSha256:'be910235ed0e2962effbcab8751b39e2d43e811c6db5de462fa75897698e6982',
  unitId:'P3:formation:loc_ma_giao_tri:1',
  candidateId:'RF-P13G-combo_19',
  definitionId:'FD-P3-19',
  formationId:'combo_19',
  formationName:'Lộc Mã Giao Trì',
  definitionDigestV1:'d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212',
  passageDigest:'b9db6f04daeb0cc649911650b17e991665d7eb7659fb4942b9ea9ecd0c90a044',
  primarySourceId:'TB-PHU-GIAI-42',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-nhat-nguyet-tinh-minh',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/nhat-nguyet-tinh-minh/candidate.authored.json',
  cohortSha256:'df6031ca63735323e0318cc61c34475af5d574d71050da8bd92658671a30130b',
  unitId:'P3:formation:nhat_nguyet_tinh_minh:1',
  candidateId:'RF-P13G-combo_05',
  definitionId:'FD-V05A',
  formationId:'combo_05',
  formationName:'Nhật Nguyệt Tịnh Minh',
  definitionDigestV1:'1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed',
  passageDigest:'9a25d0c9264bdb03790256f8117f78975c9d56ca48e83a084b285ca049b0a519',
  primarySourceId:'TB-QUY-CUC-19-2-15',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 Object.freeze({
  cohortId:'p3-p13g-nhat-nguyet-dong-lam',
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/nhat-nguyet-dong-lam/candidate.authored.json',
  cohortSha256:'37c193f3cce7c17decb2f2fcc3759f76f12736d270efae5be482e9567933ccd0',
  unitId:'P3:formation:nhat_nguyet_dong_lam:1',
  candidateId:'RF-P13G-combo_38',
  definitionId:'FD-V38B',
  formationId:'combo_38',
  formationName:'Nhật Nguyệt Đồng Lâm',
  definitionDigestV1:'531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a',
  passageDigest:'772523f5fecb776b9c291b82447b1099ddbec216755396c9a054898a433010c4',
  primarySourceId:'TB-QUY-CUC-19-2-14',
  comparativeWitnessIds:Object.freeze([]),
  forbiddenSourceIds:Object.freeze([]),
  ...D2_ADOPTION_V2_PIN,
  ...SCOPE006_ADOPTION_V2_PIN,
  ...SCOPE009_ADOPTION_V2_PIN,
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 })
]);
export function deriveScope009FormationCandidateRecords(read){
 if(!equal(V3_P3_SCOPE009_FORMATION_CANDIDATES.map(p=>p.unitId),P3_SCOPE009_ALL_FORMATION_UNIT_IDS))throw Error('V3_P3_SCOPE009_FORMATION_SCOPE');
 const d2Contract=CONTRACTS.find(x=>x.id==='MDC-D2/1'),s6Contract=CONTRACTS.find(x=>x.id==='MDC-SCOPE006-FORM/2'),s9Contract=CONTRACTS.find(x=>x.id==='MDC-SCOPE009-FORM/1'),d3Contract=CONTRACTS.find(x=>x.id==='MDC-D3/1');
 if(!d2Contract||!s6Contract||!s9Contract||!d3Contract)throw Error('V3_P3_SCOPE009_FORMATION_CONTRACT');
 return V3_P3_SCOPE009_FORMATION_CANDIDATES.map(pin=>{
  const text=lfRead(read,pin.cohort);
  if(text===null||sha256Hex(text)!==pin.cohortSha256)throw Error('V3_P3_SCOPE009_COHORT_PIN');
  const pkg=parseStrictJson(text);
  if(pkg.schema!=='b3.v3-p3-formation-pilot-candidates/1'||pkg.cohortId!==pin.cohortId||pkg.publication!=='WITHHELD'||pkg.interpretationAllowed!==false
   ||!Array.isArray(pkg.sources)||new Set(pkg.sources.map(s=>s?.id)).size!==pkg.sources.length||!Array.isArray(pkg.candidates)||pkg.candidates.length!==1)throw Error('V3_P3_SCOPE009_PACKAGE');
  const sources=new Map(pkg.sources.map(s=>[s.id,verifySpan(read,s,{external:false})]));
  if(pin.forbiddenSourceIds.some(id=>sources.has(id)))throw Error('V3_P3_SCOPE009_FORBIDDEN_SOURCE');
  const c=pkg.candidates[0];
  if(c.unitId!==pin.unitId||c.candidateId!==pin.candidateId||c.definitionId!==pin.definitionId||c.formationId!==pin.formationId||c.formationName!==pin.formationName
   ||c.scope!=='FORMATION'||c.definitionDigestV1!==pin.definitionDigestV1||c.passageDigest!==pin.passageDigest
   ||!validEditorial(c.editorial)||!Array.isArray(c.sentenceMap)||c.sentenceMap.length!==EDITORIAL_FIELDS.length||new Set(c.sentenceMap.map(m=>m?.field)).size!==EDITORIAL_FIELDS.length)throw Error('V3_P3_SCOPE009_CANDIDATE');
  for(const m of c.sentenceMap){
   if(!exact(m,['field','sha256','sourceIds'])||!EDITORIAL_FIELDS.includes(m.field)||m.sha256!==digestOf(c.editorial[m.field])
    ||!Array.isArray(m.sourceIds)||!m.sourceIds.length||m.sourceIds.some(id=>!sources.has(id))
    ||!m.sourceIds.includes(pin.primarySourceId)||m.sourceIds.some(id=>pin.forbiddenSourceIds.includes(id)||(!['detailVi','relationNoticeVi'].includes(m.field)&&pin.comparativeWitnessIds.includes(id))))throw Error('V3_P3_SCOPE009_CITATION_SCOPE');
  }
  if(!Array.isArray(c.comparativeWitnesses)||!equal(c.comparativeWitnesses,pin.comparativeWitnessIds)||c.comparativeWitnesses.some(id=>!sources.has(id)))throw Error('V3_P3_SCOPE009_COMPARATIVE');
  const primary=sources.get(pin.primarySourceId);
  if(!primary||primary.sha256!==pin.passageDigest)throw Error('V3_P3_SCOPE009_PASSAGE_PIN');
  const d2Ref=sources.get('D2-ADOPTION-V2');
  if(!d2Ref||d2Ref.path!==pin.d2AdoptionRecordPath||d2Ref.sha256!==pin.d2AdoptionRecordSha256
   ||citationLane(read,d2Contract,d2Ref,['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT'])!=='V2')throw Error('V3_P3_SCOPE009_D2_AUTHORITY');
  const s6Ref=sources.get('SCOPE006-ADOPTION-V2');
  const s6Keys=pin.requiredDecisions.filter(k=>k.startsWith('MDC-SCOPE006-FORM/2#'));
  if(!s6Ref||s6Ref.path!==pin.scope006AdoptionRecordPath||s6Ref.sha256!==pin.scope006AdoptionRecordSha256
   ||!s6Keys.length||citationLane(read,s6Contract,s6Ref,s6Keys)!=='V2')throw Error('V3_P3_SCOPE009_SCOPE006_AUTHORITY');
  const s9Ref=sources.get('SCOPE009-ADOPTION-V2');
  const s9Keys=pin.requiredDecisions.filter(k=>k.startsWith('MDC-SCOPE009-FORM/1#'));
  if(!s9Ref||s9Ref.path!==pin.scope009AdoptionRecordPath||s9Ref.sha256!==pin.scope009AdoptionRecordSha256
   ||!s9Keys.length||citationLane(read,s9Contract,s9Ref,s9Keys)!=='V2')throw Error('V3_P3_SCOPE009_SCOPE009_AUTHORITY');
  if(pin.m3D3AdoptionRecordPath){
   const d3Ref=sources.get('M3-D3-ADOPTION-V2');
   if(!d3Ref||d3Ref.path!==pin.m3D3AdoptionRecordPath||d3Ref.sha256!==pin.m3D3AdoptionRecordSha256
    ||citationLane(read,d3Contract,d3Ref,['MDC-D3/1#L-10'])!=='V2')throw Error('V3_P3_SCOPE009_D3_AUTHORITY');
  }
  const refs=[...new Set(c.sentenceMap.flatMap(m=>m.sourceIds))].sort().map(id=>sources.get(id));
  const comparativeWitnessRefs=pin.comparativeWitnessIds.map(id=>sources.get(id));
  const peerStars=P3_FORMATION_PEER_STARS[c.unitId]??P3_SCOPE009_FORMATION_PEER_STARS[c.unitId]??[c.anchors.hostStarId];
  const definition={schema:'b3.v3-publication-definition/1',unitId:c.unitId,scope:'FORMATION',definitionId:c.definitionId,formationId:c.formationId,
   formationName:c.formationName,definitionDigestV1:c.definitionDigestV1,passageDigest:c.passageDigest,anchors:c.anchors,
   peerStarIds:[...peerStars],
   attributes:{valence:c.valence,polarity:c.polarity},sourceAuthentication:'UNRESOLVED',rights:'UNRESOLVED',
   lineage:{candidateId:c.candidateId,sourceRefs:refs,comparativeWitnessRefs}};
  const servedUnder=Object.freeze({
   decisions:Object.freeze([...pin.requiredDecisions]),
   d2AdoptionRecordSha256:pin.d2AdoptionRecordSha256,
   scope006AdoptionRecordSha256:pin.scope006AdoptionRecordSha256,
   scope009AdoptionRecordSha256:pin.scope009AdoptionRecordSha256,
   ...(pin.m3D3AdoptionRecordSha256?{m3D3AdoptionRecordSha256:pin.m3D3AdoptionRecordSha256}:{})
  });
  return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,sentenceMap:c.sentenceMap,servedUnder});
 });
}

export const V3_PHA_QUAN_MENH_R2_REGISTRATION=Object.freeze({
 cohortId:'menh-pha-quan-r2-1',
 cohort:'docs/engineering/release-preparation/menh-pha-quan-r2-cohort/candidates.authored.json',
 cohortSha256:'add5c11d36c33dbdce9f8b91fdfe484e0551c2a2d525b55661f19a44fe91921f',
 units:'docs/engineering/release-preparation/menh-pha-quan-r2-units/menh-pha-quan-r2-units.json',
 unitsSha256:'0f3a3727f87ab0384cf6e3a1606b50e0a63d99daf1ed0688a0afa55b3f456414',
 unitIds:PHA_QUAN_MENH_R2_UNIT_IDS,
 contentDigests:Object.freeze({
  'P2M3:pha_quan:menh:25':'ccab0728e19103adc2dd7922cc406a225f23a305ca5838da403e3a6a4bb66ac9',
  'P2M3:pha_quan:menh:26':'cc4ddb6d9d0a72ac4aa57c0cbba2ec1dd138f693e9905aa6726e2633b7de72e4',
  'P2M3:pha_quan:menh:27':'7d28d9565ce18e23e9c804c8c67b3898ef18b567c5d5ae49c38c2caa28974454',
  'P2M3:pha_quan:menh:28':'55f913b6ff83118ca8313f9eb0a4324ea0219b8f4211b9a15ddcef1d7bba5cdd',
  'P2M3:pha_quan:menh:29':'fa6f3d2a4a68530cfc5e03ff7544d328407cc5a64dfaa1e6bcb45d56715e01b0'
 })
});
export function derivePhaQuanMenhR2Records(read){
 const pin=V3_PHA_QUAN_MENH_R2_REGISTRATION;
 if(!equal(PHA_QUAN_MENH_R2_UNIT_IDS,pin.unitIds)||!equal(PHA_QUAN_MENH_R2_UNIT_IDS,Object.keys(pin.contentDigests)))throw Error('V3_PHA_QUAN_R2_REGISTRY_SCOPE');
 const records=cohortRecords(read,pin);
 if(!equal(records.map(r=>r.definition.unitId),PHA_QUAN_MENH_R2_UNIT_IDS)||records.some(r=>r.contentDigest!==pin.contentDigests[r.definition.unitId]))throw Error('V3_PHA_QUAN_R2_RECORD_IDENTITY');
 return records;
}

const ownPointer=(v,p)=>{if(typeof p!=='string'||!p.startsWith('/'))throw Error();for(const raw of p.slice(1).split('/')){const k=raw.replaceAll('~1','/').replaceAll('~0','~');if(/~(?![01])/u.test(raw)||['__proto__','constructor','prototype'].includes(k)||!v||!Object.hasOwn(v,k))throw Error();v=v[k];}return v;};
/** All readers, including append-only CI, derive exactly the same current packet. Missing/tampered input fails closed. */
let LAST_DERIVED_PACKET=null;
export function deriveV3Packet(readRaw){
 const prevMemo=activeTextMemo;
 activeTextMemo=new Map();
 const readCache=new Map();
 const readOrder=[];
 const read=p=>{
  if(!readCache.has(p)){
   const v=readRaw(p);
   readCache.set(p,v);
   readOrder.push([p,v]);
  }
  return readCache.get(p);
 };
 try{
  if(LAST_DERIVED_PACKET!==null&&typeof readRaw==='function'){
   let hit=true;
   const deps=LAST_DERIVED_PACKET.deps;
   for(let i=0;i<deps.length;i+=1){
    const [p,expected]=deps[i];
    if(read(p)!==expected){hit=false;break;}
   }
   if(hit)return {packet:LAST_DERIVED_PACKET.packet,packetText:LAST_DERIVED_PACKET.packetText,problem:null};
  }
  const pilotText=read(V3_SOURCE_PATHS.pilot)?.replaceAll('\r\n','\n');if(sha256Hex(pilotText)!=='45346973dd5bb14dc1c3b85ba9f04511fcbe6e23f8589b2895fa5c6677dc42f6')throw Error();
  const pilot=parseStrictJson(pilotText),p2=parseStrictJson(read(V3_SOURCE_PATHS.units)),relations=parseStrictJson(read(V3_SOURCE_PATHS.relations));
  if(pilot.schema!=='b3.p6-release-candidate-pilot/1'||pilot.candidate.unitId!==PILOT_UNIT_ID)throw Error();
  for(const path of [V3_SOURCE_PATHS.units,V3_SOURCE_PATHS.relations]){const pin=pilot.inputs.find(p=>p.path===path);if(!pin||sha256Hex(read(path).replaceAll('\r\n','\n'))!==pin.sha256)throw Error();}
  const raw=p2.units.filter(u=>u.unitId===PILOT_UNIT_ID);if(raw.length!==1)throw Error();const u=raw[0],d=pilot.definition,c=pilot.candidate;
  if(d.unitId!==u.unitId||d.clause!==u.clause||d.clauseSha256!==sha256Hex(u.clause)||c.clause!==u.clause
   ||!equal(d.anchors,c.anchors)||d.anchors.hostStarId!==u.starId||d.anchors.functionPalaceId!==u.palace||!equal(d.anchors.cohostStarIds,['liem_trinh'])
   ||!['condition','exclusion','alternatives','conventions'].every(k=>equal(d[k],u[k])&&equal(d[k],c[k]))
   ||d.attributes.valence!==u.valence||!equal(d.attributes.domains,u.domains)||d.attributes.sourceTiming!==u.timing
   ||!equal(pilot.editorialDefinition.editorial,c.editorial)||pilot.editorialDefinition.candidateVersion!==c.candidateVersion)throw Error();
  const sourceRefs=pilot.sourceRefs.map(s=>{
   if(s.path!==u.locator.path||!Number.isInteger(s.startLine)||!Number.isInteger(s.endLine)||s.startLine<1||s.endLine<s.startLine)throw Error();
   const lines=read(s.path)?.replaceAll('\r\n','\n').split('\n');if(!lines||s.endLine>lines.length)throw Error();
   const original=lines.slice(s.startLine-1,s.endLine).join('\n');if(original!==s.original||sha256Hex(original)!==s.sha256||s.hashMethod!=='LF_SPAN_NO_TERMINAL_LF')throw Error();return s;
  });
  if(sourceRefs.length!==3||!sourceRefs.some(s=>s.startLine===u.locator.line&&s.endLine===u.locator.line&&s.sha256===u.locator.lfLineSha256))throw Error();
  const sourceRelations=d.relationRefs.map(ref=>{if(ref.path!==V3_SOURCE_PATHS.relations)throw Error();const r=ownPointer(relations,ref.pointer);
   if(sha256Hex(JSON.stringify(r,null,2)+'\n')!==ref.sha256||![r.left,r.right].includes(PILOT_UNIT_ID))throw Error();return r;});
  const expected=relations.relations.filter(r=>[r.left,r.right].includes(PILOT_UNIT_ID));if(!equal(sourceRelations,expected))throw Error();
  const definition={...d,schema:'b3.v3-publication-definition/1',lineage:{unit:semanticUnit(u),sourceRefs,relations:sourceRelations}};
  const record=recordOf(definition,pilot.editorialDefinition);
  const cohortRoot='docs/knowledge/research/v3-p6-editorial-cohort/';
  const pins={'candidates.authored.json':'6184e6721ba43bbcaf22ddbff1356110c9bd73f74ae96b8b5c31dd2156f4e47b','sources.authored.json':'ad2627c0603a540576532409aa3cd49a8d184afe912e0c680d93dbcbbee94d73','identity-proposals.authored.json':'d6f8ee722524e9fc47ce42573c5507bebc3ce9f8f70dfc43a99e0bced8e6e2e1','statement-map.authored.json':'0d79a6e231a363308a4993aa779ac11fb84be7d7117ffeb9f41b31d0f5687be4'};
  const files={};for(const [name,hash] of Object.entries(pins)){const t=read(cohortRoot+name)?.replaceAll('\r\n','\n');if(sha256Hex(t)!==hash)throw Error();files[name]=parseStrictJson(t);}
  const candidates=files['candidates.authored.json'].candidates, proposals=files['identity-proposals.authored.json'].records, spans=files['sources.authored.json'], maps=files['statement-map.authored.json'].candidates;
  // Verify every source named in the complete field and sentence mappings, including
  // policy and ruling files. The authored map and source catalog are separately pinned.
  const verifyRef=id=>{const found=spans.filter(s=>s.id===id);if(found.length!==1)throw Error();const ref=found[0],raw=read(ref.path);if(typeof raw!=='string')throw Error();
   if(ref.hashMethod==='FULL_FILE_BYTES'){if(sha256Hex(raw)!==ref.sha256)throw Error();}
   else if(ref.hashMethod==='LF_SPAN_NO_TERMINAL_LF'){const t=raw.replaceAll('\r\n','\n'),lines=t.split('\n');if(!Number.isInteger(ref.startLine)||!Number.isInteger(ref.endLine)||ref.startLine<1||ref.endLine<ref.startLine||ref.endLine>lines.length||sha256Hex(t)!==ref.fullFileSha256||lines.slice(ref.startLine-1,ref.endLine).join('\n')!==ref.original||sha256Hex(ref.original)!==ref.sha256)throw Error();}
   else throw Error();return ref;};
  const added=REF001_UNIT_IDS.slice(1).map((id,i)=>{
   const c=candidates[i],proposal=proposals[i],map=maps[i],u=ownPointer(p2,proposal.sourceUnitRef.pointer);
   if(c.unitId!==id||proposal.unitId!==id||map.unitId!==id||u.unitId!==id||sha256Hex(JSON.stringify(u))!==proposal.sourceUnitRef.sha256||c.clause!==u.clause||c.clauseSha256!==sha256Hex(u.clause)||!equal(c.condition,u.condition)||!equal(c.exclusion,u.exclusion)||!equal(c.conventions,u.conventions)||!equal(c.alternatives,u.alternatives)||c.attributes.valence!==u.valence||!equal(c.attributes.domains,u.domains)||c.attributes.sourceTiming!==u.timing||c.anchors.hostStarId!==u.starId||c.anchors.functionPalaceId!==u.palace)throw Error();
   const ids=new Set([...map.fields.flatMap(f=>[...f.sourceIds,...f.sentences.flatMap(s=>s.sourceIds)]),...map.schoolLimitationsSourceIds]);
   const refs=[...ids].map(verifyRef);
   const rulingRef=refs.find(r=>r.id==='P1-RELATION-RULINGS');if(!rulingRef)throw Error();
   const rulings=parseStrictJson(read(rulingRef.path)).rulings;
   // REL-R-07 documents the opening/tail context, not a peer of this candidate.
   const rulingIds=[['REL-R-02'],[],['REL-R-07']][i];
   const relevantRulings=rulingIds.map(rid=>{const matches=rulings.filter(r=>r.id===rid);if(matches.length!==1)throw Error();return matches[0];});
   const definition={schema:'b3.v3-publication-definition/1',unitId:id,scope:c.scope,clause:c.clause,clauseSha256:c.clauseSha256,anchors:c.anchors,condition:c.condition,exclusion:c.exclusion,conventions:c.conventions,alternatives:c.alternatives,attributes:c.attributes,sourceAuthentication:c.sourceAuthentication,rights:c.rights,lineage:{unit:semanticUnit(u),sourceRefs:refs,relations:relations.relations.filter(r=>[r.left,r.right].includes(id)),rulings:relevantRulings,relationships:c.relationships}};
   return recordOf(definition,{candidateVersion:c.editorialVersion,editorial:c.editorial,statementMap:c.statementMap,sentenceMap:map,schoolLimitations:c.schoolLimitations});
  });
  const packet={schema:V3_PACKET_SCHEMA,libraryId:V3_LIBRARY_ID,records:applyPalaceSourceSuccessors(read,[record,...added,...deriveWaveRecords(read),...deriveRef001CohortRecords(read),...deriveRegisteredPalaceRecords(read),...deriveTaiBachBatch1Records(read),...deriveQuanLocBatch1Records(read),...deriveTaiBachBatch2Records(read),...deriveTaiBachBatch4Records(read),...deriveTaiBachBatch5Records(read),...deriveThienDiBatch1Records(read),...deriveNoBocBatch1Records(read),...derivePhucDucBatch1Records(read),...derivePhuTheBatch1Records(read),...derivePhucDucBatch2Records(read),...deriveDienTrachBatch1Records(read),...deriveTuTucBatch1Records(read),...derivePhuMauBatch1Records(read),...deriveDienTrachBatch3Records(read),...deriveHuynhDeBatch1Records(read),...deriveThienDiBatch2Records(read),...deriveQuanLocBatch3Records(read),...deriveNoBocBatch2Records(read),...deriveTatAchBatch1Records(read),...derivePhuTheBatch2Records(read),...derivePhuMauBatch2Records(read),...deriveDienTrachBatch4Records(read),...deriveHuynhDeBatch2Records(read),...deriveDienTrachD2Records(read),...deriveHuynhDeD2Records(read),...derivePhuTheD2Records(read),...derivePhucDucD2Records(read),...deriveTaiBachD2Records(read),...deriveTatAchD2Records(read),...deriveTuTucD2Records(read),...deriveTuTucERecords(read),...deriveNoBocERecords(read),...deriveDienTrachERecords(read),...deriveHuynhDeERecords(read),...derivePhuMauFRecords(read),...derivePhucDucFRecords(read),...deriveTaiBachFRecords(read),...derivePhuTheFRecords(read),...deriveTuTucFRecords(read),...deriveQuanLocGRecords(read),...deriveTuTucGRecords(read),...derivePhuMauHRecords(read),...deriveTuTucHRecords(read),...deriveTatAchG1Records(read),...deriveHuynhDeG2Records(read),...deriveTaiBachG2Records(read),...deriveTatAchG2Records(read),...deriveTuTucG2Records(read),...deriveDienTrachG2Records(read),...deriveNoBocG3Records(read),...deriveThienDiG3Records(read),...deriveTaiBachG3Records(read),...deriveHuynhDeG3Records(read),...derivePhucDucG3Records(read),...deriveHuynhDeBr1Records(read),...deriveNoBocBr1Records(read),...deriveTatAchBr1Records(read),...derivePhuMauWhbRecords(read),...deriveTuTucWhbRecords(read),...deriveTatAchWhbRecords(read),...deriveSupportingContextRecords(read),...deriveSupportingKhongDaoRecords(read),...deriveSupportingTueCaiTuongRecords(read),...deriveSupportingLuuPhaRecords(read),...deriveSupportingKiepSatRecords(read),...deriveSupportingToanThuWave3Records(read),...deriveDienTrachCm5Records(read),...deriveQuanLocG2Records(read),...deriveThienDiG2Records(read),...deriveQuanLocBr1Records(read),...deriveNoBocTdBr1Records(read),...deriveTaiBachTdBr1Records(read),...derivePhuMauNodRecords(read),...deriveQuanLocNodRecords(read),...deriveNoBocNodRecords(read),...deriveTaiBachNodRecords(read),...deriveNoBocThaiAmNodRecords(read),...deriveNoBocTlCmNodRecords(read),...deriveHuynhDeW6NodRecords(read),...deriveQuanLocW6NodRecords(read),...deriveTuTucW6NodRecords(read),...deriveDienTrachW6NodRecords(read),...deriveHuynhDeW7NodRecords(read),...derivePhuTheW7NodRecords(read),...derivePhuMauW7NodRecords(read),...deriveTatAchW7NodRecords(read),...deriveThienDiW7NodRecords(read),...derivePhuTheTdW72NodRecords(read),...derivePhuMauTdW72NodRecords(read),...deriveDienTrachTdW72NodRecords(read),...deriveSupportingToanThuWave3BRecords(read),...deriveSupportingToanThuWave3CRecords(read),...deriveSupportingToanThuSupCtxW7Records(read),...deriveSupportingToanThuTier1W26Records(read),...deriveSupportingToanThuExplicitS004Records(read),...deriveTuTucCm2Records(read),...deriveSupportingLevelCRecords(read),...deriveP3FormationRecords(read),...deriveSupportingToanThuExplicitExp1Records(read),...deriveMajorCompletionRecords(read),...deriveSupportingToanThuExplicitExp23Records(read),...deriveSupportingToanThuExplicitExp4Records(read),...deriveSupportingToanThuExplicitP9dRecords(read),...deriveSupportingToanThuExplicitP10eRecords(read),...deriveSupportingToanThuExplicitP11cRecords(read),...derivePhaQuanMenhR2Records(read),...deriveSupportingToanThuExplicitP12cRecords(read),...deriveP13fJ1DraftRecords(read)])};
  const packetText=JSON.stringify(packet);
  if(typeof readRaw==='function'){
   deepFreezePlain(packet);
   LAST_DERIVED_PACKET={deps:readOrder,packet,packetText};
  }
  return {packet,packetText,problem:null};
 }catch{return {packet:null,packetText:'{}',problem:'V3_SOURCE_OR_DEFINITION_INVALID'};}
 finally{activeTextMemo=prevMemo;}
}
