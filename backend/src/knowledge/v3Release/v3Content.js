// Canonical publication identity. No applicability evaluation or publication decision lives here.
import {types as _utilTypes} from 'node:util';
import {canonicalJson,sha256Hex,PROVENANCE_NOTE_VI} from '../stars/starContent.js';
import {SUPPORTING_LEVELC_COHORTS,SUPPORTING_LEVELC_UNIT_IDS,SUPPORTING_LEVELC_PUBLIC_IDENTITIES} from './supportingLevelCCohorts.js';
import {MAJOR_COMPLETION_COHORTS,MAJOR_CT13_EXPLICIT_UNIT_IDS,MAJOR_LEVELC_DERIVED_UNIT_IDS,MAJOR_COMPLETION_UNIT_IDS,MAJOR_COMPLETION_PUBLIC_IDENTITIES} from './majorCompletionCohorts.js';
export {SUPPORTING_LEVELC_COHORTS,SUPPORTING_LEVELC_UNIT_IDS,MAJOR_COMPLETION_COHORTS,MAJOR_CT13_EXPLICIT_UNIT_IDS,MAJOR_LEVELC_DERIVED_UNIT_IDS,MAJOR_COMPLETION_UNIT_IDS};
export const V3_LIBRARY_ID='v3-interpretation-units';
export const V3_PACKET_SCHEMA='b3.v3-publication-packet/1';
export const V3_CONTENT_SCHEMA='b3.v3-publication-content/1';
export const V3_ARTIFACT_SCHEMA='b3.v3-release/1';
export const PILOT_UNIT_ID='P2:tham_lang:phuc_duc:2';
// Ref001 packet ids (P2:<star>:<palace>:<n>), M3 Mệnh Wave 1a ids (P2M3:<star>:<palace>:<nn>[a-z]) and the later wave ids
// (M3:<palace>:<star>:<nn>[a-z], palace first) and P3 formation ids (P3:formation:<slug>:<n>). A unit's cell is always read from its source unit, never from the id.
const UNIT_ID=/^(?:P2:[a-z][a-z0-9_]*:[a-z][a-z0-9_]*:[1-9][0-9]*|P2M3:[a-z][a-z0-9_]*:[a-z][a-z0-9_]*:[0-9]{2}[a-z]?|M3:[a-z][a-z0-9_]*:[a-z][a-z0-9_]*:[0-9]{2}[a-z]?|P3:formation:[a-z][a-z0-9_]*:[1-9][0-9]*)$/;
export function tokenOf(unitId){
 if(typeof unitId!=='string'||!UNIT_ID.test(unitId)||Buffer.byteLength(unitId)>128)throw Error('V3_INVALID_UNIT_ID');
 return 'v3u-'+Buffer.from(unitId,'utf8').toString('base64url');
}
export function unitIdOf(token){
 if(typeof token!=='string'||!/^v3u-[A-Za-z0-9_-]+$/.test(token)||token.length>176)throw Error('V3_INVALID_TOKEN');
 const id=new TextDecoder('utf-8',{fatal:true}).decode(Buffer.from(token.slice(4),'base64url'));
 if(tokenOf(id)!==token)throw Error('V3_NONCANONICAL_TOKEN');return id;
}
export const PILOT_TOKEN=tokenOf(PILOT_UNIT_ID);
export const REF001_UNIT_IDS=Object.freeze([PILOT_UNIT_ID,'P2:vu_khuc:thien_di:2','P2:thien_luong:no_boc:2','P2:thien_tuong:quan_loc:5']);
// Verified, gate-closed M3 Mệnh wave units with authored editorial content, one editorial cohort per star, in cohort order
// (v3Inputs.js V3_WAVE_COHORTS): menh-pha-quan-1, menh-vu-khuc-1, menh-cu-mon-1, menh-thien-tuong-1, menh-liem-trinh-1, menh-thai-am-1, menh-tu-vi-1, menh-thien-phu-1. P2M3:pha_quan:menh:20 is
// deliberately absent: it can never evaluate to an unconditional APPLIES (Tả Phù and Hữu Bật share a palace only at
// Sửu/Mùi, so the host-zone reading of 會 never holds at Tý/Ngọ), and presenting APPLIES_UNDER_CONVENTION would rule on
// DSP-64 / OQ-ML1 (D-8), which is not adopted. M3:menh:liem_trinh:09 is released with the reviewed J2:219
// relation successor (wave2-relation-successors.v1.json): at Tý/Ngọ the mitigation liem_trinh:15b (此星最喜天相同宮能化其惡,
// scope unstated) is a live peer, so 09 evaluates CONTESTED there and is not served; it is served at Mão/Dậu only.
export const WAVE_UNIT_IDS=Object.freeze([...['04a','05','07','10a','12','14'].map(n=>`P2M3:pha_quan:menh:${n}`),
 ...['03a','04a'].map(n=>`P2M3:vu_khuc:menh:${n}`),...['04','05','06'].map(n=>`M3:menh:cu_mon:${n}`),'M3:menh:thien_tuong:04c',
 ...['08a','09'].map(n=>`M3:menh:liem_trinh:${n}`),...['05a','05b'].map(n=>`M3:menh:thai_am:${n}`),
 ...['09','19b'].map(n=>`M3:menh:tu_vi:${n}`),...['05','06a','06b'].map(n=>`M3:menh:thien_phu:${n}`),'M3:menh:thien_dong:04a',
 // Served only under the owner-adopted D-8a decision (cohort schema /2, servedUnder; INTERPRETATION_F_PUBLIC_GATEWAY.md).
 'M3:menh:tham_lang:05a',...['02','07a'].map(n=>`M3:menh:thien_luong:${n}`),'M3:menh:that_sat:19',
 ...['02','03','24a'].map(n=>`P2M3:pha_quan:menh:${n}`),'P2M3:vu_khuc:menh:02','M3:menh:cu_mon:08d','M3:menh:thien_tuong:02','M3:menh:thai_am:02',
 // Served only under the owner-adopted D-8 decision MDC-D8/1#D8-REG (cohort schema /2, servedUnder).
 'M3:menh:thien_co:03a',
 // Served only under the owner-adopted D-8a decision (cohort schema /2, servedUnder).
 'M3:menh:that_sat:02',
 // Served under dual adoption records (MDC-D1-D6/1#D1 + MDC-D8A/1#D8A-SOLO).
 'M3:menh:thai_duong:02a',
 // Served under tri-record adoption (MDC-BR-COMPLETE/1#BR-MV-PAIR + MDC-D1-D6/1#D1 + MDC-D1-D6/1#DN-COMBINED + MDC-D8A/1#D8A-SOLO).
 'M3:menh:thai_duong:06a']);
// Convention-free Ref001 co-host units released through a wave-style editorial cohort (v3Inputs.js V3_REF001_COHORTS).
export const REF001_COHORT_UNIT_IDS=Object.freeze(['P2:pha_quan:phu_the:2','P2:tham_lang:phuc_duc:3','P2:liem_trinh:phuc_duc:5']);
// Bounded data-first registration. All newly registered records remain subject to the existing editorial gate.
export const PREPARED_PALACE_UNIT_IDS=Object.freeze(['P2:that_sat:thien_di:5']);
// Tài Bạch batch 1 (tai-bach-batch1-cohort): two own-entry co-host units (Tử Vi + Thiên Phủ read from both entries), registered WITHHELD; each needs its own registered review.
export const TAI_BACH_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:tai_bach:1','P2:thien_phu:tai_bach:1']);
// Quan Lộc batch-1 registration (quan-loc-batch1-cohort). Publication is governed per record, not by cohort membership.
export const QUAN_LOC_BATCH1_UNIT_IDS=Object.freeze(['P2:that_sat:quan_loc:1','P2:that_sat:quan_loc:2','P2:liem_trinh:quan_loc:1','P2:liem_trinh:quan_loc:2','P2:thai_am:quan_loc:1','P2:thai_duong:quan_loc:1','P2:tu_vi:quan_loc:1']);
// All 7 Quan Lộc batch-1 units now have clean executable encodings (including the CO1-REPORT-BOTH r2 successor for P2:liem_trinh:quan_loc:1).
export const QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS=Object.freeze([]);
// The only Quan Lộc batch-1 units that can ever be executed by the published runtime (still need a registered review to be released).
export const QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS=Object.freeze(QUAN_LOC_BATCH1_UNIT_IDS.filter(id=>!QUAN_LOC_BATCH1_BLOCKED_UNIT_IDS.includes(id)));
// A release of either unit of a pair is refused unless its definition carries the reviewed SHOWN_TOGETHER relation for that pair
// (the same chart pair is read from two entries and must be shown together, never netted).
export const QUAN_LOC_REQUIRED_RELATION_PAIRS=Object.freeze([Object.freeze(['P2:liem_trinh:quan_loc:2','P2:that_sat:quan_loc:2'])]);
export const TIER1_SPLIT_CELL_SIBLING_GROUPS=Object.freeze([
 Object.freeze(['P2:da_la:phuc_duc:1','P2:da_la:phuc_duc:2','P2:da_la:phuc_duc:3','P2:da_la:phuc_duc:4']),
 Object.freeze(['P2:kinh_duong:thien_di:1','P2:kinh_duong:thien_di:2','P2:kinh_duong:thien_di:3']),
 Object.freeze(['P2:van_khuc:no_boc:1','P2:van_khuc:no_boc:2','P2:van_khuc:no_boc:3']),
 Object.freeze(['P2:da_la:tai_bach:1','P2:da_la:tai_bach:2','P2:da_la:tai_bach:3'])
]);
export const EXPLICIT_S004_SPLIT_CELL_SIBLING_GROUPS=Object.freeze([
 Object.freeze(['P2:kinh_duong:phu_the:1','P2:kinh_duong:phu_the:2','P2:kinh_duong:phu_the:3']),
 Object.freeze(['P2:da_la:phu_the:1','P2:da_la:phu_the:2','P2:da_la:phu_the:3']),
 Object.freeze(['P2:kinh_duong:phuc_duc:1','P2:kinh_duong:phuc_duc:2','P2:kinh_duong:phuc_duc:3','P2:kinh_duong:phuc_duc:4']),
 Object.freeze(['P2:linh_tinh:thien_di:1','P2:linh_tinh:thien_di:2']),
 Object.freeze(['P2:huu_bat:tai_bach:1','P2:huu_bat:tai_bach:2']),
 Object.freeze(['P2:ta_phu:tai_bach:1','P2:ta_phu:tai_bach:2']),
 Object.freeze(['P2:van_khuc:quan_loc:1','P2:van_khuc:quan_loc:2'])
]);
export const EXPLICIT_EXP1_SPLIT_CELL_SIBLING_GROUPS=Object.freeze([
 Object.freeze(['P2:van_khuc:dien_trach:2','P2:van_khuc:dien_trach:3','P2:van_khuc:dien_trach:4']),
 Object.freeze(['P2:van_khuc:tat_ach:2','P2:van_khuc:tat_ach:3','P2:van_khuc:tat_ach:4'])
]);
export const EXPLICIT_EXP23_SPLIT_CELL_SIBLING_GROUPS=Object.freeze([Object.freeze(["P2:hoa_tinh:tai_bach:2","P2:hoa_tinh:tai_bach:3"]),Object.freeze(["P2:linh_tinh:dien_trach:2","P2:linh_tinh:dien_trach:3"]),Object.freeze(["P2:linh_tinh:no_boc:2","P2:linh_tinh:no_boc:3"]),Object.freeze(["P2:ta_phu:quan_loc:2","P2:ta_phu:quan_loc:3"]),Object.freeze(["P2:van_xuong:phu_the:2","P2:van_xuong:phu_the:3"]),Object.freeze(["P2:van_xuong:tai_bach:2","P2:van_xuong:tai_bach:3"]),Object.freeze(["P2:van_xuong:tu_tuc:2","P2:van_xuong:tu_tuc:3"]),Object.freeze(["P2:van_khuc:tu_tuc:2","P2:van_khuc:tu_tuc:3"]),Object.freeze(["P2:van_khuc:phu_the:2","P2:van_khuc:phu_the:3"]),Object.freeze(["P2:kinh_duong:tu_tuc:2","P2:kinh_duong:tu_tuc:3","P2:kinh_duong:tu_tuc:4"]),Object.freeze(["P2:da_la:tu_tuc:2","P2:da_la:tu_tuc:3","P2:da_la:tu_tuc:4"]),Object.freeze(["P2:van_khuc:menh:2","P2:van_khuc:menh:3","P2:van_khuc:menh:4"]),Object.freeze(["P2:ta_phu:menh:2","P2:ta_phu:menh:3","P2:ta_phu:menh:4"]),Object.freeze(["P2:kinh_duong:menh:2","P2:kinh_duong:menh:4"]),Object.freeze(["P2:hoa_tinh:menh:2","P2:hoa_tinh:menh:3"]),Object.freeze(["P2:linh_tinh:menh:2","P2:linh_tinh:menh:3"])]);
export const EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS=Object.freeze([Object.freeze(["P2:huu_bat:menh:2","P2:huu_bat:menh:3"])]);
export const SPLIT_CELL_GROUPS=Object.freeze([...TIER1_SPLIT_CELL_SIBLING_GROUPS,...EXPLICIT_S004_SPLIT_CELL_SIBLING_GROUPS,...EXPLICIT_EXP1_SPLIT_CELL_SIBLING_GROUPS,...EXPLICIT_EXP23_SPLIT_CELL_SIBLING_GROUPS,...EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS]);
export function splitCellSiblingsOf(unitId){
 return SPLIT_CELL_GROUPS.find(group=>group.includes(unitId))??null;
}
export function requiredRelationProblem(unitId,relations){
 for(const [a,b] of QUAN_LOC_REQUIRED_RELATION_PAIRS){
  if(unitId!==a&&unitId!==b)continue;
  const ok=Array.isArray(relations)&&relations.some(r=>r&&((r.left===a&&r.right===b)||(r.left===b&&r.right===a))&&r.peerEffect==='SHOWN_TOGETHER'&&r.status==='COMPATIBLE_NO_RELATION'&&r.type===null&&r.anchors?.functionPalace==='quan_loc');
  if(!ok)return 'QUAN_LOC_REQUIRED_RELATION_MISSING';
 }
 return null;
}
/** The required-relation peer of a pair unit, or null. The pair is released and served atomically: both or neither. */
export function requiredPairPeerOf(unitId){
 for(const [a,b] of QUAN_LOC_REQUIRED_RELATION_PAIRS){if(unitId===a)return b;if(unitId===b)return a;}
 return null;
}
// Tài Bạch batch 2 (tai-bach-batch2-cohort): four solo entry openings with a six-malefic exclusion and the CO-1 supporting-star arms.
export const TAI_BACH_BATCH2_UNIT_IDS=Object.freeze(['P2:tu_vi:tai_bach:2','P2:thien_co:tai_bach:1','P2:thien_dong:tai_bach:1','P2:cu_mon:tai_bach:1']);
// Every registered Tài Bạch unit (evaluated by the Tài Bạch family registry, wave 4).
// Tài Bạch batch 4 (tai-bach-batch4-cohort), registered WITHHELD until each record's own registered review.
export const TAI_BACH_BATCH4_UNIT_IDS=Object.freeze(['P2:thien_co:tai_bach:2','P2:cu_mon:tai_bach:2','P2:thien_dong:tai_bach:2','P2:cu_mon:tai_bach:3']);
// Tài Bạch batch 5 (tai-bach-batch5-cohort): the Thiên Phủ solo opening, registered WITHHELD until its own registered review.
export const TAI_BACH_BATCH5_UNIT_IDS=Object.freeze(['P2:thien_phu:tai_bach:2']);
// Thiên Di batch 1 (thien-di-batch1-cohort): registered through the Tài Bạch family registry (family thiendi1, palace thien_di).
export const THIEN_DI_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:thien_di:1','P2:tu_vi:thien_di:2','P2:thai_duong:thien_di:1','P2:thien_dong:thien_di:1']);
// Nô Bộc batch 1 (no-boc-batch1-cohort): registered through the Tài Bạch family registry (family noboc1, palace no_boc).
export const NO_BOC_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:no_boc:1','P2:thien_phu:no_boc:1','P2:thien_phu:no_boc:2','P2:thien_tuong:no_boc:1']);
// Nô Bộc batch 2 (no-boc-batch2-cohort): registered through the Tài Bạch family registry (family noboc2, palace no_boc).
export const NO_BOC_BATCH2_UNIT_IDS=Object.freeze(['P2:that_sat:no_boc:1']);
// Every unit evaluated by the Tài Bạch family registry (wave 4), whatever its palace.
// Thiên Di batch 2 (thien-di-batch2-cohort): registered through the Tài Bạch family registry (family thiendi2, palace thien_di).
export const THIEN_DI_BATCH2_UNIT_IDS=Object.freeze(['P2:thien_co:thien_di:1','P2:cu_mon:thien_di:1','P2:thien_tuong:thien_di:1','P2:thien_luong:thien_di:1']);
// Every unit evaluated by the Tài Bạch family registry (wave 4), whatever its palace.
export const TAI_BACH_UNIT_IDS=Object.freeze([...TAI_BACH_BATCH1_UNIT_IDS,...TAI_BACH_BATCH2_UNIT_IDS,...TAI_BACH_BATCH4_UNIT_IDS,...TAI_BACH_BATCH5_UNIT_IDS,...THIEN_DI_BATCH1_UNIT_IDS,...NO_BOC_BATCH1_UNIT_IDS,...NO_BOC_BATCH2_UNIT_IDS,...THIEN_DI_BATCH2_UNIT_IDS]);
// Phúc Đức batch 1 (phuc-duc-batch1-cohort): four pair clauses with the CO-1 supporting-star arms (J2:806-814), palace family (wave 5).
export const PHUC_DUC_BATCH1_UNIT_IDS=Object.freeze(['P2:thien_co:phuc_duc:1','P2:thien_dong:phuc_duc:1','P2:thien_dong:phuc_duc:2','P2:thai_am:phuc_duc:1']);
// Phu Thê batch 1 (phu-the-batch1-cohort): four pair clauses, one per newly covered star, with the CO-1 supporting-star arms (J2:592-597).
export const PHU_THE_BATCH1_UNIT_IDS=Object.freeze(['P2:liem_trinh:phu_the:1','P2:that_sat:phu_the:1','P2:thien_co:phu_the:1','P2:thien_luong:phu_the:1']);
// Every registered palace-family unit (evaluated by the palace-family registry, wave 5).
// Phúc Đức batch 2 (phuc-duc-batch2-cohort): four further pair clauses (J2:790, 801, 802, 805), palace family (wave 5).
export const PHUC_DUC_BATCH2_UNIT_IDS=Object.freeze(['P2:tu_vi:phuc_duc:1','P2:cu_mon:phuc_duc:1','P2:thien_tuong:phuc_duc:1','P2:pha_quan:phuc_duc:1']);
// Điền Trạch batch 1 (dien-trach-batch1-cohort): the two Liêm Trinh pair clauses with the CO-1 supporting-star arms (J2:780-787).
export const DIEN_TRACH_BATCH1_UNIT_IDS=Object.freeze(['P2:liem_trinh:dien_trach:1','P2:liem_trinh:dien_trach:2']);
// Tử Tức batch 1 (tu-tuc-batch1-cohort) and Phụ Mẫu batch 1 (phu-mau-batch1-cohort): pair clauses with the attributed section notice
// of owner decision OD-H5-SCOPE-01 (T-D / P-D), palace family (wave 5).
export const TU_TUC_BATCH1_UNIT_IDS=Object.freeze(['P2:vu_khuc:tu_tuc:1','P2:liem_trinh:tu_tuc:1','P2:thien_phu:tu_tuc:1','P2:cu_mon:tu_tuc:1','P2:thien_luong:tu_tuc:1']);
export const PHU_MAU_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:phu_mau:1','P2:liem_trinh:phu_mau:1','P2:thien_phu:phu_mau:1','P2:thien_tuong:phu_mau:1']);
// Phụ Mẫu batch 2 (phu-mau-batch2-cohort): three solo entry openings (J2:824, 834, 835) with the OD-H5-SCOPE-01 section notice, palace family (wave 5).
export const PHU_MAU_BATCH2_UNIT_IDS=Object.freeze(['P2:vu_khuc:phu_mau:1','P2:that_sat:phu_mau:1','P2:pha_quan:phu_mau:1']);
// Điền Trạch batch 3 (dien-trach-batch3-cohort): the Thiên Tướng + Tử Vi pair clause (J2:777) with the CO-1 supporting-star arms (J2:780-787).
export const DIEN_TRACH_BATCH3_UNIT_IDS=Object.freeze(['P2:thien_tuong:dien_trach:1']);
// Quan Lộc batch 3 (quan-loc-batch3-cohort, palace family): the reciprocal Tử Vi + Phá Quân pair clauses (J2:738 / J2:754) with both mid-entry tails and the CO-1 arms (J2:756-763).
export const QUAN_LOC_BATCH3_UNIT_IDS=Object.freeze(['P2:tu_vi:quan_loc:2','P2:pha_quan:quan_loc:4']);
// Huynh Đệ batch 1 (huynh-de-batch1-cohort): the Tử Vi and Thiên Phủ solo openings with the CO-1 supporting-star arms (J2:568-572).
export const HUYNH_DE_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:huynh_de:1','P2:thien_phu:huynh_de:1']);
// Huynh Đệ batch 2 (huynh-de-batch2-cohort): the Thất Sát opening with its branch clause (J2:566, Tý/Ngọ/Dần/Thân) and the CO-1 arms (J2:566, 568-574).
export const HUYNH_DE_BATCH2_UNIT_IDS=Object.freeze(['P2:that_sat:huynh_de:1']);
// Tật Ách batch 1 (tat-ach-batch1-cohort): five solo openings (J2:665, 671, 675, 676, 677) with the CO-1 supporting-star arms (J2:678-685), palace family (wave 5).
export const TAT_ACH_BATCH1_UNIT_IDS=Object.freeze(['P2:tu_vi:tat_ach:1','P2:thien_phu:tat_ach:1','P2:thien_tuong:tat_ach:1','P2:that_sat:tat_ach:1','P2:pha_quan:tat_ach:1']);
// Phu Thê batch 2 (phu-the-batch2-cohort): three solo entry openings (J2:577, 587, 588) with the CO-1 supporting-star arms (J2:592-597).
export const PHU_THE_BATCH2_UNIT_IDS=Object.freeze(['P2:tu_vi:phu_the:1','P2:cu_mon:phu_the:1','P2:thien_tuong:phu_the:1']);
// Điền Trạch batch 4 (dien-trach-batch4-cohort): solo openings J2:766 / 767 / 773 and the Thiên Lương + Thiên Cơ pair J2:778, with the CO-1 arms (J2:780-787).
export const DIEN_TRACH_BATCH4_UNIT_IDS=Object.freeze(['P2:tu_vi:dien_trach:1','P2:thien_co:dien_trach:1','P2:thien_phu:dien_trach:1','P2:thien_luong:dien_trach:1']);
// Decisions-2 palace cohorts (*-d2-cohort, cohort /2): READY_PENDING_DECISION units served only under the pinned MDC-D3/1 (L-10) and
// MDC-P2SETS/1 AI-delegated records once those are active on main; WITHHELD/inactive elsewhere.
export const DIEN_TRACH_D2_UNIT_IDS=Object.freeze(['P2:pha_quan:dien_trach:1','P2:thien_dong:dien_trach:1']);
export const HUYNH_DE_D2_UNIT_IDS=Object.freeze(['P2:thien_tuong:huynh_de:1']);
export const PHU_THE_D2_UNIT_IDS=Object.freeze(['P2:thien_dong:phu_the:1']);
export const PHUC_DUC_D2_UNIT_IDS=Object.freeze(['P2:thai_duong:phuc_duc:1','P2:thien_phu:phuc_duc:1']);
export const TAI_BACH_D2_UNIT_IDS=Object.freeze(['P2:thien_tuong:tai_bach:2','P2:thien_tuong:tai_bach:3']);
export const TAT_ACH_D2_UNIT_IDS=Object.freeze(['P2:cu_mon:tat_ach:1']);
export const TU_TUC_D2_UNIT_IDS=Object.freeze(['P2:thien_tuong:tu_tuc:1']);
export const DECISIONS2_UNIT_IDS=Object.freeze([...DIEN_TRACH_D2_UNIT_IDS,...HUYNH_DE_D2_UNIT_IDS,...PHU_THE_D2_UNIT_IDS,...PHUC_DUC_D2_UNIT_IDS,...TAI_BACH_D2_UNIT_IDS,...TAT_ACH_D2_UNIT_IDS,...TU_TUC_D2_UNIT_IDS]);
// Batch E palace cohorts (*-e-cohort, cohort /2; research packets docs/knowledge/research/v3-p2-batch-e-units): pair / solo units of five
// unreleased cells. Units naming a MDC-P2SETS/1 key are READY_PENDING_DECISION (servedUnder the AUTHORITY_V2 P2-SETS record); the four
// presence-only Vũ Khúc Nô Bộc pairs are READY. All WITHHELD until each digest has its own registered AI editorial review.
export const TU_TUC_E_UNIT_IDS=Object.freeze(['P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2']);
export const NO_BOC_E_UNIT_IDS=Object.freeze(['P2:vu_khuc:no_boc:1','P2:vu_khuc:no_boc:2','P2:vu_khuc:no_boc:3','P2:vu_khuc:no_boc:4','P2:vu_khuc:no_boc:5','P2:thien_dong:no_boc:1','P2:thien_dong:no_boc:2','P2:thien_dong:no_boc:3']);
export const DIEN_TRACH_E_UNIT_IDS=Object.freeze(['P2:vu_khuc:dien_trach:1','P2:vu_khuc:dien_trach:2','P2:vu_khuc:dien_trach:3']);
export const HUYNH_DE_E_UNIT_IDS=Object.freeze(['P2:liem_trinh:huynh_de:1','P2:liem_trinh:huynh_de:2','P2:liem_trinh:huynh_de:3']);
export const BATCH_E_UNIT_IDS=Object.freeze([...TU_TUC_E_UNIT_IDS,...NO_BOC_E_UNIT_IDS,...DIEN_TRACH_E_UNIT_IDS,...HUYNH_DE_E_UNIT_IDS]);
// Batch E units that carry a servedUnder declaration (READY_PENDING_DECISION).
export const BATCH_E_DECISION_UNIT_IDS=Object.freeze(BATCH_E_UNIT_IDS.filter(id=>!['P2:vu_khuc:no_boc:1','P2:vu_khuc:no_boc:2','P2:vu_khuc:no_boc:4','P2:vu_khuc:no_boc:5'].includes(id)));
// Batch F palace cohorts (*-f-cohort, cohort /2; research packets docs/knowledge/research/v3-p2-batch-f-units): pair / solo units of five
// unreleased cells. Units naming a MDC-P2SETS/1 key are READY_PENDING_DECISION (servedUnder the AUTHORITY_V2 P2-SETS record); the two
// presence-only Tham Lang Phu The units are READY. All WITHHELD until each digest has its own registered AI editorial review.
export const PHU_MAU_F_UNIT_IDS=Object.freeze(['P2:thien_dong:phu_mau:1','P2:thien_dong:phu_mau:2']);
export const PHUC_DUC_F_UNIT_IDS=Object.freeze(['P2:vu_khuc:phuc_duc:1','P2:vu_khuc:phuc_duc:2']);
export const TAI_BACH_F_UNIT_IDS=Object.freeze(['P2:vu_khuc:tai_bach:1','P2:vu_khuc:tai_bach:2']);
export const PHU_THE_F_UNIT_IDS=Object.freeze(['P2:tham_lang:phu_the:1','P2:tham_lang:phu_the:2']);
export const TU_TUC_F_UNIT_IDS=Object.freeze(['P2:pha_quan:tu_tuc:1','P2:pha_quan:tu_tuc:2']);
export const BATCH_F_UNIT_IDS=Object.freeze([...PHU_MAU_F_UNIT_IDS,...PHUC_DUC_F_UNIT_IDS,...TAI_BACH_F_UNIT_IDS,...PHU_THE_F_UNIT_IDS,...TU_TUC_F_UNIT_IDS]);
// Batch F units that carry a servedUnder declaration (READY_PENDING_DECISION).
export const BATCH_F_DECISION_UNIT_IDS=Object.freeze(BATCH_F_UNIT_IDS.filter(id=>!PHU_THE_F_UNIT_IDS.includes(id)));
// Batch G palace cohorts (*-g-cohort, cohort /2; research packets docs/knowledge/research/v3-p2-batch-g-units): pair units of three
// unreleased cells. Units naming a MDC-P2SETS/1 key are READY_PENDING_DECISION (servedUnder the AUTHORITY_V2 P2-SETS record); the two
// presence-only Thiên Lương Quan Lộc units are READY. All WITHHELD until each digest has its own registered AI editorial review.
export const QUAN_LOC_G_UNIT_IDS=Object.freeze(['P2:thien_luong:quan_loc:1','P2:thien_luong:quan_loc:2','P2:thien_phu:quan_loc:1']);
export const TU_TUC_G_UNIT_IDS=Object.freeze(['P2:tu_vi:tu_tuc:1']);
export const BATCH_G_UNIT_IDS=Object.freeze([...QUAN_LOC_G_UNIT_IDS,...TU_TUC_G_UNIT_IDS]);
// Batch G units that carry a servedUnder declaration (READY_PENDING_DECISION).
export const BATCH_G_DECISION_UNIT_IDS=Object.freeze(['P2:thien_phu:quan_loc:1','P2:tu_vi:tu_tuc:1']);
// Batch H palace cohorts (*-h-cohort, cohort /2; research packets docs/knowledge/research/v3-p2-batch-h-units): palace-family encodings of the
// two pair clauses whose frozen REF001 star-spec units (P2:thai_am:phu_mau:5, P2:thien_co:tu_tuc:5) cannot be registered (the REF001
// cohort path is convention-free only; the prepared registration is bounded to one record). Both are READY_PENDING_DECISION (servedUnder
// the AUTHORITY_V2 P2-SETS record). Each is WITHHELD until its own digest has a registered AI editorial review. The cell thien_co:tu_tuc
// carries the structural cell dispute CSI-D-032 (structural_impossible_branch), admitted as disclosure only by the published palace closure
// (p2Palaces.js; docs/engineering/semantic-engine/PUBLISHED_PALACES_CLOSURE_RECEIPT.md).
export const PHU_MAU_H_UNIT_IDS=Object.freeze(['P2:thai_am:phu_mau:6']);
export const TU_TUC_H_UNIT_IDS=Object.freeze(['P2:thien_co:tu_tuc:7']);
export const BATCH_H_UNIT_IDS=Object.freeze([...PHU_MAU_H_UNIT_IDS,...TU_TUC_H_UNIT_IDS]);
// Batch H units that carry a servedUnder declaration (READY_PENDING_DECISION): both.
export const BATCH_H_DECISION_UNIT_IDS=Object.freeze([...BATCH_H_UNIT_IDS]);
// Tật Ách g1 palace cohort (tat-ach-g1-cohort, cohort /2; research packet docs/knowledge/research/v3-p2-tat-ach-units-g1): the Thiên Đồng
// pair clause with Cự Môn (J2:669, co-host tails J2:674). READY_PENDING_DECISION, servedUnder the AUTHORITY_V2 MDC-D3/1#L-10 record; no
// brightness leaf. WITHHELD until its own digest has a registered AI editorial review.
export const TAT_ACH_G1_UNIT_IDS=Object.freeze(['P2:thien_dong:tat_ach:1']);
export const TAT_ACH_G1_DECISION_UNIT_IDS=Object.freeze([...TAT_ACH_G1_UNIT_IDS]);
// P2-BR wave-G2 palace cohorts (wave-g2-br-<palace>, cohort /2; successor packets docs/knowledge/research/v3-p2-wave-g2-br-successor, PR #633):
// MDC-P2BR/1 brightness-gated solo clauses in the solo-gate layout, READY_PENDING_DECISION servedUnder the AUTHORITY_V2 P2-BR owner adoption
// record (P2:tham_lang:tu_tuc:1 also P2-SETS #P2-J2-604). Research-only packets (*.research.json) are not registered. Each is WITHHELD until its own
// digest has a registered AI editorial review.
export const HUYNH_DE_G2_UNIT_IDS=Object.freeze(['P2:cu_mon:huynh_de:1','P2:tham_lang:huynh_de:1']);
export const TAI_BACH_G2_UNIT_IDS=Object.freeze(['P2:thai_am:tai_bach:3','P2:tham_lang:tai_bach:2']);
export const TAT_ACH_G2_UNIT_IDS=Object.freeze(['P2:thai_am:tat_ach:1']);
export const TU_TUC_G2_UNIT_IDS=Object.freeze(['P2:tham_lang:tu_tuc:1']);
export const DIEN_TRACH_G2_UNIT_IDS=Object.freeze(['P2:tham_lang:dien_trach:1']);
export const P2BR_G2_UNIT_IDS=Object.freeze([...HUYNH_DE_G2_UNIT_IDS,...TAI_BACH_G2_UNIT_IDS,...TAT_ACH_G2_UNIT_IDS,...TU_TUC_G2_UNIT_IDS,...DIEN_TRACH_G2_UNIT_IDS]);
// P2-BR G3 palace cohorts (*-g3-cohort, cohort /2; r2 successor packets docs/knowledge/research/v3-p2-batch-g3-br-units-r2, PR #629): MDC-P2BR/1
// brightness-gated solo clauses, READY_PENDING_DECISION servedUnder the AUTHORITY_V2 P2-BR owner adoption record (P2:thien_luong:huynh_de:1 also
// P2-SETS #P2-KIAN). The two disputed r2 packets are not registered. Each is WITHHELD until its own digest has a registered AI editorial review.
export const NO_BOC_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:no_boc:1']);
export const THIEN_DI_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:thien_di:1']);
export const TAI_BACH_G3_UNIT_IDS=Object.freeze(['P2:pha_quan:tai_bach:1','P2:pha_quan:tai_bach:2']);
export const HUYNH_DE_G3_UNIT_IDS=Object.freeze(['P2:thien_luong:huynh_de:1']);
export const PHUC_DUC_G3_UNIT_IDS=Object.freeze(['P2:that_sat:phuc_duc:1']);
export const P2BR_G3_UNIT_IDS=Object.freeze([...NO_BOC_G3_UNIT_IDS,...THIEN_DI_G3_UNIT_IDS,...TAI_BACH_G3_UNIT_IDS,...HUYNH_DE_G3_UNIT_IDS,...PHUC_DUC_G3_UNIT_IDS]);
// P2-BR BR1 palace cohorts (*-br1r2-cohort, cohort /2; cohort successors on the r2 packets docs/knowledge/research/v3-p2-batch-br1-units-r2,
// PR #630): the three clean Thiên Cơ MDC-P2BR/1 clauses in the solo-gate layout, servedUnder the AUTHORITY_V2 P2-BR owner adoption record
// (P2:thien_co:huynh_de:1 also P2-SETS #P2-KIAN). The disputed r2 packets (CSI-D-052, D-047, D-035) are not registered. WITHHELD until reviewed.
export const HUYNH_DE_BR1_UNIT_IDS=Object.freeze(['P2:thien_co:huynh_de:1']);
export const NO_BOC_BR1_UNIT_IDS=Object.freeze(['P2:thien_co:no_boc:1']);
export const TAT_ACH_BR1_UNIT_IDS=Object.freeze(['P2:thien_co:tat_ach:1']);
export const P2BR_BR1_UNIT_IDS=Object.freeze([...HUYNH_DE_BR1_UNIT_IDS,...NO_BOC_BR1_UNIT_IDS,...TAT_ACH_BR1_UNIT_IDS]);
// Wave H palace cohorts (wave-h-br-<palace>, docs/knowledge/research/v3-p2-wave-h-br-units, PR #650): new MDC-P2BR/1-gated solo units in the
// solo-gate layout, READY_PENDING_DECISION servedUnder the AUTHORITY_V2 P2-BR owner adoption record and the AUTHORITY_V2 P2-SETS record
// (P2:thien_co:phu_mau:1 #P2-SHA/#P2-SISHA, P2:thien_dong:tu_tuc:1 #P2-J2-604, P2:vu_khuc:tat_ach:1 #P2-SISHA). WITHHELD until reviewed.
export const PHU_MAU_WHB_UNIT_IDS=Object.freeze(['P2:thien_co:phu_mau:1']);
export const TU_TUC_WHB_UNIT_IDS=Object.freeze(['P2:thien_dong:tu_tuc:1']);
export const TAT_ACH_WHB_UNIT_IDS=Object.freeze(['P2:vu_khuc:tat_ach:1']);
export const P2BR_WHB_UNIT_IDS=Object.freeze([...PHU_MAU_WHB_UNIT_IDS,...TU_TUC_WHB_UNIT_IDS,...TAT_ACH_WHB_UNIT_IDS]);
// Pre-authored P2-BR disputed cohorts (CSI-D-035, 043, 045, 047, 052, 061 now in p2Palaces.js closure). WITHHELD until reviewed.
export const DIEN_TRACH_CM5_UNIT_IDS=Object.freeze(['P2:cu_mon:dien_trach:5']);
export const QUAN_LOC_G2_UNIT_IDS=Object.freeze(['P2:thai_am:quan_loc:2']);
export const THIEN_DI_G2_UNIT_IDS=Object.freeze(['P2:thai_am:thien_di:1']);
export const QUAN_LOC_BR1_UNIT_IDS=Object.freeze(['P2:thien_co:quan_loc:1','P2:thien_co:quan_loc:2']);
export const NO_BOC_TD_BR1_UNIT_IDS=Object.freeze(['P2:thai_duong:no_boc:1','P2:thai_duong:no_boc:2']);
export const TAI_BACH_TD_BR1_UNIT_IDS=Object.freeze(['P2:thai_duong:tai_bach:1']);
export const P2BR_DISPUTED_COHORTS_UNIT_IDS=Object.freeze([...DIEN_TRACH_CM5_UNIT_IDS,...QUAN_LOC_G2_UNIT_IDS,...THIEN_DI_G2_UNIT_IDS,...QUAN_LOC_BR1_UNIT_IDS,...NO_BOC_TD_BR1_UNIT_IDS,...TAI_BACH_TD_BR1_UNIT_IDS]);
// NOD wave P2 cohorts (phu-mau-nod-cohort, quan-loc-nod-cohort, no-boc-nod-cohort, tai-bach-nod-cohort). WITHHELD until reviewed.
export const PHU_MAU_NOD_UNIT_IDS=Object.freeze(['P2:tham_lang:phu_mau:1','P2:cu_mon:phu_mau:1']);
export const QUAN_LOC_NOD_UNIT_IDS=Object.freeze(['P2:tham_lang:quan_loc:1','P2:cu_mon:quan_loc:1']);
export const NO_BOC_NOD_UNIT_IDS=Object.freeze(['P2:liem_trinh:no_boc:1']);
export const NO_BOC_THAI_AM_NOD_UNIT_IDS=Object.freeze(['P2:thai_am:no_boc:1']);
export const NO_BOC_TL_CM_NOD_UNIT_IDS=Object.freeze(['P2:tham_lang:no_boc:1','P2:cu_mon:no_boc:1']);
export const TAI_BACH_NOD_UNIT_IDS=Object.freeze(['P2:liem_trinh:tai_bach:1','P2:thien_luong:tai_bach:1']);
export const HUYNH_DE_W6_NOD_UNIT_IDS=Object.freeze(['P2:pha_quan:huynh_de:1','P2:vu_khuc:huynh_de:1','P2:thien_dong:huynh_de:1']);
export const QUAN_LOC_W6_NOD_UNIT_IDS=Object.freeze(['P2:vu_khuc:quan_loc:1']);
export const TU_TUC_W6_NOD_UNIT_IDS=Object.freeze(['P2:thai_am:tu_tuc:1']);
export const DIEN_TRACH_W6_NOD_UNIT_IDS=Object.freeze(['P2:thai_am:dien_trach:1']);
export const HUYNH_DE_W7_NOD_UNIT_IDS=Object.freeze(['P2:thai_am:huynh_de:1']);
export const PHU_THE_W7_NOD_UNIT_IDS=Object.freeze(['P2:vu_khuc:phu_the:1']);
export const PHU_MAU_W7_NOD_UNIT_IDS=Object.freeze(['P2:thien_luong:phu_mau:1']);
export const TAT_ACH_W7_NOD_UNIT_IDS=Object.freeze(['P2:liem_trinh:tat_ach:1']);
export const THIEN_DI_W7_NOD_UNIT_IDS=Object.freeze(['P2:tham_lang:thien_di:1']);
export const PHU_THE_TD_W72_NOD_UNIT_IDS=Object.freeze(['P2:thai_duong:phu_the:1']);
export const PHU_MAU_TD_W72_NOD_UNIT_IDS=Object.freeze(['P2:thai_duong:phu_mau:1']);
export const DIEN_TRACH_TD_W72_NOD_UNIT_IDS=Object.freeze(['P2:thai_duong:dien_trach:1']);
export const NOD_WAVE_UNIT_IDS=Object.freeze([...PHU_MAU_NOD_UNIT_IDS,...QUAN_LOC_NOD_UNIT_IDS,...NO_BOC_NOD_UNIT_IDS,...TAI_BACH_NOD_UNIT_IDS,...NO_BOC_THAI_AM_NOD_UNIT_IDS,...NO_BOC_TL_CM_NOD_UNIT_IDS,...HUYNH_DE_W6_NOD_UNIT_IDS,...QUAN_LOC_W6_NOD_UNIT_IDS,...TU_TUC_W6_NOD_UNIT_IDS,...DIEN_TRACH_W6_NOD_UNIT_IDS,...HUYNH_DE_W7_NOD_UNIT_IDS,...PHU_THE_W7_NOD_UNIT_IDS,...PHU_MAU_W7_NOD_UNIT_IDS,...TAT_ACH_W7_NOD_UNIT_IDS,...THIEN_DI_W7_NOD_UNIT_IDS,...PHU_THE_TD_W72_NOD_UNIT_IDS,...PHU_MAU_TD_W72_NOD_UNIT_IDS,...DIEN_TRACH_TD_W72_NOD_UNIT_IDS]);
export const TU_TUC_CM2_UNIT_IDS=Object.freeze(['P2:cu_mon:tu_tuc:2']);
export const PALACE_FAMILY_UNIT_IDS=Object.freeze([...PHUC_DUC_BATCH1_UNIT_IDS,...PHU_THE_BATCH1_UNIT_IDS,...PHUC_DUC_BATCH2_UNIT_IDS,...DIEN_TRACH_BATCH1_UNIT_IDS,...TU_TUC_BATCH1_UNIT_IDS,...PHU_MAU_BATCH1_UNIT_IDS,...DIEN_TRACH_BATCH3_UNIT_IDS,...PHU_THE_BATCH2_UNIT_IDS,...HUYNH_DE_BATCH1_UNIT_IDS,...DIEN_TRACH_BATCH4_UNIT_IDS,...QUAN_LOC_BATCH3_UNIT_IDS,...PHU_MAU_BATCH2_UNIT_IDS,...TAT_ACH_BATCH1_UNIT_IDS,...HUYNH_DE_BATCH2_UNIT_IDS,...DECISIONS2_UNIT_IDS,...BATCH_E_UNIT_IDS,...BATCH_F_UNIT_IDS,...BATCH_G_UNIT_IDS,...BATCH_H_UNIT_IDS,...TAT_ACH_G1_UNIT_IDS,...P2BR_G2_UNIT_IDS,...P2BR_G3_UNIT_IDS,...P2BR_BR1_UNIT_IDS,...P2BR_WHB_UNIT_IDS,...P2BR_DISPUTED_COHORTS_UNIT_IDS,...NOD_WAVE_UNIT_IDS,...TU_TUC_CM2_UNIT_IDS]);
// Supporting-star contextual units are separate from the 168 major-star cell matrix. Registration is not release.
export const SUPPORTING_CONTEXT_UNIT_IDS=Object.freeze(['P2:giai_than:dien_trach:1','P2:giai_than:tai_bach:1']);
export const SUPPORTING_KHONG_DAO_UNIT_IDS=Object.freeze(['P2:thien_khong:menh:1']);
export const SUPPORTING_TUE_CAI_TUONG_UNIT_IDS=Object.freeze(['P2:thai_tue:menh:1','P2:tuong_quan:menh:1']);
export const SUPPORTING_LUU_PHA_UNIT_IDS=Object.freeze(['P2:luu_ha:menh:1','P2:luu_ha:menh:2','P2:pha_toai:menh:1']);
export const SUPPORTING_KIEP_SAT_UNIT_IDS=Object.freeze(['P2:kiep_sat:menh:1','P2:kiep_sat:tat_ach:1']);
// Host-only Toàn Thư quyển 2 supporting clauses (SUPPORTING_TOAN_THU J2 family, supporting-toan-thu-wave3-context-1); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS=Object.freeze(['P2:da_la:phu_mau:1','P2:da_la:tat_ach:1','P2:linh_tinh:phu_mau:1']);
// Host-only Toàn Thư quyển 2 supporting wave 3 batch B (supporting-toan-thu-wave3-context-2); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS=Object.freeze(['P2:hoa_tinh:phuc_duc:1','P2:dia_kiep:menh:2']);
// Host-only Toàn Thư quyển 2 supporting wave 3 batch C (supporting-toan-thu-wave3-context-3, W3-J2-L783); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS=Object.freeze(['P2:loc_ton:dien_trach:1']);
// Wave 7.1 (WAVE_7_1_SUPCTX_CLEAN_J2) Toàn Thư quyển 2 supporting contextual units under MDC-SUPCTX/1 (SUP-EX1, SUP-ZONE, SUP-SOLO); P2:loc_ton:dien_trach:2 selected under LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES.
export const SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS=Object.freeze(['P2:da_la:quan_loc:1','P2:huu_bat:huynh_de:1','P2:huu_bat:phu_mau:1','P2:huu_bat:phuc_duc:1','P2:huu_bat:tat_ach:1','P2:huu_bat:thien_di:1','P2:huu_bat:tu_tuc:1','P2:loc_ton:dien_trach:2','P2:loc_ton:phu_mau:1','P2:loc_ton:phuc_duc:1','P2:loc_ton:thien_di:1','P2:ta_phu:dien_trach:1','P2:ta_phu:huynh_de:1','P2:ta_phu:phu_mau:1','P2:ta_phu:tat_ach:1','P2:ta_phu:thien_di:1','P2:van_khuc:thien_di:1','P2:van_xuong:tat_ach:1','P2:van_xuong:thien_di:1']);
// Wave 26 Tier-1 Toàn Thư quyển 2 supporting contextual units (33 atomic units / 24 pure-J2 cells under MDC-SUPBR/1, MDC-SUPCTX/1, MDC-SUPGRP/1, MDC-SUPSET/1); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS=Object.freeze([
 'P2:da_la:menh:1','P2:kinh_duong:dien_trach:1','P2:kinh_duong:no_boc:1','P2:kinh_duong:quan_loc:1','P2:kinh_duong:tai_bach:1','P2:van_khuc:phu_mau:1',
 'P2:da_la:dien_trach:1','P2:hoa_tinh:dien_trach:1','P2:hoa_tinh:phu_mau:1','P2:hoa_tinh:thien_di:1','P2:kinh_duong:tat_ach:1','P2:linh_tinh:phuc_duc:1',
 'P2:loc_ton:quan_loc:1','P2:loc_ton:tat_ach:1','P2:da_la:no_boc:1','P2:da_la:thien_di:1','P2:loc_ton:tu_tuc:1','P2:van_xuong:dien_trach:1',
 'P2:van_khuc:huynh_de:1','P2:van_xuong:huynh_de:1',
 'P2:da_la:phuc_duc:1','P2:da_la:phuc_duc:2','P2:da_la:phuc_duc:3','P2:da_la:phuc_duc:4',
 'P2:kinh_duong:thien_di:1','P2:kinh_duong:thien_di:2','P2:kinh_duong:thien_di:3',
 'P2:van_khuc:no_boc:1','P2:van_khuc:no_boc:2','P2:van_khuc:no_boc:3',
 'P2:da_la:tai_bach:1','P2:da_la:tai_bach:2','P2:da_la:tai_bach:3'
]);
// Explicit pure-J2 Toàn Thư quyển 2 supporting contextual units unlocked under Scope-004 (41 atomic units / 30 pure-J2 cells); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS=Object.freeze([
 'P2:dia_khong:tat_ach:1','P2:dia_kiep:tat_ach:1','P2:dia_khong:no_boc:1','P2:dia_kiep:no_boc:1','P2:dia_khong:quan_loc:1','P2:dia_kiep:quan_loc:1',
 'P2:dia_khong:huynh_de:1','P2:dia_kiep:huynh_de:1','P2:dia_khong:thien_di:1','P2:dia_kiep:thien_di:1','P2:dia_khong:dien_trach:1','P2:dia_kiep:dien_trach:1',
 'P2:dai_hao:dien_trach:1','P2:tieu_hao:dien_trach:1','P2:dai_hao:phu_the:1','P2:tieu_hao:phu_the:1','P2:dai_hao:phuc_duc:1','P2:tieu_hao:phuc_duc:1',
 'P2:dai_hao:tai_bach:1','P2:tieu_hao:tai_bach:1',
 'P2:kinh_duong:phu_the:1','P2:kinh_duong:phu_the:2','P2:kinh_duong:phu_the:3',
 'P2:da_la:phu_the:1','P2:da_la:phu_the:2','P2:da_la:phu_the:3',
 'P2:kinh_duong:phuc_duc:1','P2:kinh_duong:phuc_duc:2','P2:kinh_duong:phuc_duc:3','P2:kinh_duong:phuc_duc:4',
 'P2:linh_tinh:thien_di:1','P2:linh_tinh:thien_di:2',
 'P2:huu_bat:no_boc:1','P2:loc_ton:no_boc:1','P2:loc_ton:tai_bach:1',
 'P2:ta_phu:tai_bach:1','P2:ta_phu:tai_bach:2','P2:huu_bat:tai_bach:1','P2:huu_bat:tai_bach:2',
 'P2:van_khuc:quan_loc:1','P2:van_khuc:quan_loc:2'
]);
// Phase C2 Wave EXP-1 explicit pure-J2 supporting contextual upgrade units unlocked under Scope-004 (9 registered atomic units / 5 cells, starting at :2 to avoid collision with Level-C :1; P2:kiep_sat:tu_tuc:2 dropped after editorial review); registered WITHHELD only.
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS=Object.freeze([
 'P2:ta_phu:phu_the:2','P2:huu_bat:phu_the:2',
 'P2:van_khuc:dien_trach:2','P2:van_khuc:dien_trach:3','P2:van_khuc:dien_trach:4',
 'P2:van_khuc:tai_bach:2',
 'P2:van_khuc:tat_ach:2','P2:van_khuc:tat_ach:3','P2:van_khuc:tat_ach:4'
]);
// Explicit pure-J2 Toàn Thư quyển 2 supporting contextual units (Phase C2 Wave EXP-2 & EXP-3: 52 atomic units / 32 net-new cells); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS=Object.freeze(["P2:hoa_tinh:no_boc:2","P2:hoa_tinh:tai_bach:2","P2:hoa_tinh:tai_bach:3","P2:hoa_tinh:tu_tuc:2","P2:hoa_tinh:huynh_de:2","P2:hoa_tinh:quan_loc:2","P2:linh_tinh:dien_trach:2","P2:linh_tinh:dien_trach:3","P2:linh_tinh:no_boc:2","P2:linh_tinh:no_boc:3","P2:linh_tinh:quan_loc:2","P2:linh_tinh:tu_tuc:2","P2:linh_tinh:huynh_de:2","P2:ta_phu:quan_loc:2","P2:ta_phu:quan_loc:3","P2:ta_phu:phuc_duc:2","P2:ta_phu:tu_tuc:3","P2:van_xuong:no_boc:2","P2:van_xuong:phu_mau:2","P2:van_xuong:phu_the:2","P2:van_xuong:phu_the:3","P2:van_xuong:quan_loc:2","P2:van_xuong:tai_bach:2","P2:van_xuong:tai_bach:3","P2:van_xuong:tu_tuc:2","P2:van_xuong:tu_tuc:3","P2:van_khuc:tu_tuc:2","P2:van_khuc:tu_tuc:3","P2:van_khuc:phu_the:2","P2:van_khuc:phu_the:3","P2:loc_ton:huynh_de:2","P2:kinh_duong:tu_tuc:2","P2:kinh_duong:tu_tuc:3","P2:kinh_duong:tu_tuc:4","P2:da_la:tu_tuc:2","P2:da_la:tu_tuc:3","P2:da_la:tu_tuc:4","P2:kinh_duong:phu_mau:2","P2:van_khuc:menh:2","P2:van_khuc:menh:3","P2:van_khuc:menh:4","P2:ta_phu:menh:2","P2:ta_phu:menh:3","P2:ta_phu:menh:4","P2:loc_ton:menh:3","P2:kinh_duong:menh:2","P2:kinh_duong:menh:4","P2:hoa_tinh:menh:2","P2:hoa_tinh:menh:3","P2:linh_tinh:menh:2","P2:linh_tinh:menh:3","P2:dia_khong:menh:2"]);
// Additive pure-J2 Toàn Thư quyển 2 explicit supporting contextual units (EXP-4: 3 atomic units / 2 cells starting at :2, keeping frozen EXP23 untouched); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS=Object.freeze(["P2:huu_bat:menh:2","P2:huu_bat:menh:3","P2:ta_phu:no_boc:2"]);
// Phase 9D additive pure-J2 supporting explicit cohort (2 contract-clean atomic units: P2:dia_kiep:menh:3 on J2:502 and P2:loc_ton:tai_bach:2 on J2:656; other researched J2 clauses remain honestly held under OD-SUP-KV-01, GATE-PLATE-NAJ-03, OD-SUPBR-EXT-01, MDC-SUPCTX/1, MDC-SUPSET/1 S3, OD-SUP-QUANTITY-01); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS=Object.freeze([
 'P2:dia_kiep:menh:3','P2:loc_ton:tai_bach:2'
]);
// Phase 10E-02 Tier-1 additive pure-J2 Lục Cát supporting explicit cohort (9 contract-clean atomic units across tai_bach, phuc_duc, thien_di; 0 new authority keys); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS=Object.freeze([
 'P2:ta_phu:tai_bach:3','P2:huu_bat:tai_bach:3',
 'P2:huu_bat:phuc_duc:2','P2:huu_bat:phuc_duc:3',
 'P2:van_xuong:thien_di:2','P2:van_khuc:thien_di:2','P2:van_khuc:thien_di:3',
 'P2:ta_phu:thien_di:2','P2:huu_bat:thien_di:2'
]);
// Phase 11C additive pure-J2 supporting explicit cohort (44 contract-clean atomic units across 9 non-Menh palaces; 0 new authority keys; P2:hoa_tinh:phuc_duc:2 excluded due to opposing-polarity overlap with legacy excl:null P2:hoa_tinh:phuc_duc:1); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS=Object.freeze([
 'P2:ta_phu:huynh_de:2','P2:ta_phu:huynh_de:3','P2:huu_bat:huynh_de:2','P2:huu_bat:huynh_de:3',
 'P2:huu_bat:tu_tuc:2','P2:huu_bat:tu_tuc:3','P2:loc_ton:tu_tuc:2',
 'P2:van_xuong:tat_ach:2','P2:ta_phu:tat_ach:2','P2:ta_phu:tat_ach:3','P2:huu_bat:tat_ach:2',
 'P2:loc_ton:tat_ach:2','P2:loc_ton:tat_ach:3','P2:loc_ton:tat_ach:4','P2:kinh_duong:tat_ach:2',
 'P2:loc_ton:thien_di:2','P2:hoa_tinh:thien_di:2','P2:hoa_tinh:thien_di:3',
 'P2:huu_bat:no_boc:2','P2:loc_ton:no_boc:2','P2:loc_ton:no_boc:3',
 'P2:kinh_duong:quan_loc:2','P2:da_la:quan_loc:2',
 'P2:van_xuong:dien_trach:2','P2:ta_phu:dien_trach:2','P2:loc_ton:dien_trach:3','P2:loc_ton:dien_trach:4',
 'P2:da_la:dien_trach:2','P2:da_la:dien_trach:3','P2:hoa_tinh:dien_trach:2','P2:hoa_tinh:dien_trach:3',
 'P2:loc_ton:phuc_duc:2','P2:loc_ton:phuc_duc:3','P2:linh_tinh:phuc_duc:2','P2:linh_tinh:phuc_duc:3',
 'P2:van_khuc:phu_mau:2','P2:ta_phu:phu_mau:2','P2:ta_phu:phu_mau:3','P2:huu_bat:phu_mau:2','P2:huu_bat:phu_mau:3',
 'P2:loc_ton:phu_mau:2','P2:da_la:phu_mau:2','P2:da_la:phu_mau:3','P2:hoa_tinh:phu_mau:2'
]);
// Phase 12C final pure-J2 supporting explicit tail cohort (7 contract-clean atomic units across tai_bach, tu_tuc, tat_ach, phuc_duc; 0 new authority keys; 100% pure-J2 supporting exhaustion); registered WITHHELD until independently approved.
export const SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS=Object.freeze([
 'P2:van_khuc:tai_bach:3','P2:van_khuc:tai_bach:4',
 'P2:ta_phu:tu_tuc:4','P2:ta_phu:tu_tuc:5',
 'P2:loc_ton:tu_tuc:3',
 'P2:van_xuong:tat_ach:3',
 'P2:linh_tinh:phuc_duc:4'
]);
// Phase 13F bounded local MIT iztro J1 supporting explicit cohort (7 atomic units across menh, thien_di, phuc_duc under MDC-CT13-06-J1-SUP/1); registered WITHHELD until independently approved.
export const SUPPORTING_J1_SUP_P13F_UNIT_IDS=Object.freeze([
 'P2:ta_phu:menh:5',
 'P2:huu_bat:menh:4',
 'P2:huu_bat:menh:5',
 'P2:hoa_tinh:thien_di:4',
 'P2:linh_tinh:thien_di:3',
 'P2:dia_khong:phuc_duc:2',
 'P2:dia_kiep:phuc_duc:2'
]);
// P3 formation interpretation units governed under MDC-D2/1 (D2-STRUCT, D2-DIGEST, D2-UNIT) [+ MDC-D2P3/1#D2P-3 for Tier-1] and release policy V2; registered WITHHELD until independently approved.
const P3_MAJOR_STAR_PEERS=Object.freeze(['tu_vi','thien_co','thai_duong','vu_khuc','thien_dong','liem_trinh','thien_phu','thai_am','tham_lang','cu_mon','thien_tuong','thien_luong','that_sat','pha_quan']);
// Additive Phase 13G Scope-009 formation units (8 adopted Category-C formations: 7 net-new + tai_loc_giap_ma:1 Scope-009 successor).
export const P3_SCOPE009_FORMATION_UNIT_IDS=Object.freeze([
 'P3:formation:co_nguyet_dong_luong:1',
 'P3:formation:thach_trung_an_ngoc:1',
 'P3:formation:minh_loc_am_loc_w1:1',
 'P3:formation:that_sat_trieu_dau:1',
 'P3:formation:loc_ma_giao_tri:1',
 'P3:formation:nhat_nguyet_tinh_minh:1',
 'P3:formation:nhat_nguyet_dong_lam:1'
]);
export const P3_SCOPE009_ALL_FORMATION_UNIT_IDS=Object.freeze([
 'P3:formation:co_nguyet_dong_luong:1',
 'P3:formation:tai_loc_giap_ma:1',
 'P3:formation:thach_trung_an_ngoc:1',
 'P3:formation:minh_loc_am_loc_w1:1',
 'P3:formation:that_sat_trieu_dau:1',
 'P3:formation:loc_ma_giao_tri:1',
 'P3:formation:nhat_nguyet_tinh_minh:1',
 'P3:formation:nhat_nguyet_dong_lam:1'
]);
export const P3_SCOPE009_FORMATION_PEER_STARS=Object.freeze({
 'P3:formation:co_nguyet_dong_luong:1':Object.freeze(['thien_co','thai_am','thien_dong','thien_luong']),
 'P3:formation:thach_trung_an_ngoc:1':Object.freeze(['cu_mon']),
 'P3:formation:minh_loc_am_loc_w1:1':Object.freeze(['loc_ton','hoa_loc',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:that_sat_trieu_dau:1':Object.freeze(['that_sat']),
 'P3:formation:loc_ma_giao_tri:1':Object.freeze(['thien_ma']),
 'P3:formation:nhat_nguyet_tinh_minh:1':Object.freeze(['thai_duong']),
 'P3:formation:nhat_nguyet_dong_lam:1':Object.freeze(['thai_duong'])
});
export const P3_FORMATION_UNIT_IDS=Object.freeze([
 'P3:formation:phiem_thuy_dao_hoa:1',
 'P3:formation:cu_nhat_dong_cung:1',
 'P3:formation:tham_vu_dong_hanh:1',
 'P3:formation:nhat_le_trung_thien:1',
 'P3:formation:phu_bat_giap_menh:1',
 'P3:formation:xuong_khuc_giap_menh:1',
 'P3:formation:nguyet_sinh_thuong_hai:1',
 'P3:formation:phu_bat_cung_chu:1',
 'P3:formation:vu_khuc_thu_vien:1',
 'P3:formation:tai_loc_giap_ma:1',
 'P3:formation:nhat_nguyet_chieu_bich:1',
 'P3:formation:luong_trung_hoa_cai:1',
 'P3:formation:de_ngo_hung_do:1',
 'P3:formation:nhat_nguyet_tat_ach:1',
 'P3:formation:khoi_viet_giap_menh:1',
 'P3:formation:hoa_linh_giap_menh:1',
 'P3:formation:quyen_loc_sinh_phung:1',
 'P3:formation:sinh_bat_phung_thoi:1',
 'P3:formation:tai_du_tu_cuu:1',
 'P3:formation:nhat_sinh_co_ban:1',
 'P3:formation:khong_kiep_giap_menh:1',
 'P3:formation:loc_ma_boi_an:1',
 'P3:formation:ta_huu_dong_cung:1',
 'P3:formation:am_loc:1',
 'P3:formation:minh_chau_xuat_hai:1',
 'P3:formation:nguyet_lang_thien_mon:1',
 'P3:formation:nhat_nguyet_tat_ach_menh:1',
 'P3:formation:minh_chau_xuat_hai_quan_loc:1',
 'P3:formation:nguyet_lang_thien_mon_quan_loc:1',
 'P3:formation:kinh_da_giap_menh:1',
 ...P3_SCOPE009_FORMATION_UNIT_IDS
]);
export const P3_FORMATION_PEER_STARS=Object.freeze({
 'P3:formation:phiem_thuy_dao_hoa:1':Object.freeze(['tham_lang','liem_trinh']),
 'P3:formation:cu_nhat_dong_cung:1':Object.freeze(['cu_mon','thai_duong']),
 'P3:formation:tham_vu_dong_hanh:1':Object.freeze(['tham_lang','vu_khuc']),
 'P3:formation:nhat_le_trung_thien:1':Object.freeze(['thai_duong']),
 'P3:formation:phu_bat_giap_menh:1':Object.freeze(['ta_phu','huu_bat',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:xuong_khuc_giap_menh:1':Object.freeze(['van_xuong','van_khuc',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:nguyet_sinh_thuong_hai:1':Object.freeze(['thai_am','thien_dong']),
 'P3:formation:phu_bat_cung_chu:1':Object.freeze(['tu_vi','ta_phu','huu_bat']),
 'P3:formation:vu_khuc_thu_vien:1':Object.freeze(['vu_khuc','that_sat']),
 'P3:formation:tai_loc_giap_ma:1':Object.freeze(['thien_ma','loc_ton',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:nhat_nguyet_chieu_bich:1':Object.freeze(['thai_duong','thai_am']),
 'P3:formation:luong_trung_hoa_cai:1':Object.freeze(['loc_ton','hoa_loc','dia_khong','dia_kiep']),
 'P3:formation:de_ngo_hung_do:1':Object.freeze(['tu_vi','kinh_duong','da_la']),
 'P3:formation:nhat_nguyet_tat_ach:1':Object.freeze(['thai_duong','thai_am']),
 'P3:formation:khoi_viet_giap_menh:1':Object.freeze(['thien_khoi','thien_viet',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:hoa_linh_giap_menh:1':Object.freeze(['hoa_tinh','linh_tinh',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:quyen_loc_sinh_phung:1':Object.freeze(['hoa_quyen','hoa_loc']),
 'P3:formation:sinh_bat_phung_thoi:1':Object.freeze(['liem_trinh']),
 'P3:formation:tai_du_tu_cuu:1':Object.freeze(['vu_khuc','liem_trinh']),
 'P3:formation:nhat_sinh_co_ban:1':Object.freeze(['pha_quan']),
 'P3:formation:khong_kiep_giap_menh:1':Object.freeze(['hoa_ky','dia_khong','dia_kiep']),
 'P3:formation:loc_ma_boi_an:1':Object.freeze(['thien_ma','loc_ton','thien_tuong']),
 'P3:formation:ta_huu_dong_cung:1':Object.freeze(['ta_phu','huu_bat']),
 'P3:formation:am_loc:1':Object.freeze(['loc_ton','hoa_loc',...P3_MAJOR_STAR_PEERS]),
 'P3:formation:minh_chau_xuat_hai:1':Object.freeze(['thai_am']),
 'P3:formation:nguyet_lang_thien_mon:1':Object.freeze(['thai_am']),
 'P3:formation:nhat_nguyet_tat_ach_menh:1':Object.freeze(['thai_duong','thai_am']),
 'P3:formation:minh_chau_xuat_hai_quan_loc:1':Object.freeze(['thai_am']),
 'P3:formation:nguyet_lang_thien_mon_quan_loc:1':Object.freeze(['thai_am']),
 'P3:formation:kinh_da_giap_menh:1':Object.freeze(['loc_ton','kinh_duong','da_la','hoa_ky']),
 ...P3_SCOPE009_FORMATION_PEER_STARS
});
// Clean-slate additive r2 Phá Quân × Mệnh successor units (P2M3:pha_quan:menh:25..29), keeping historical :04a/:05/:07/:12/:14 untouched and WITHHELD.
export const PHA_QUAN_MENH_R2_UNIT_IDS=Object.freeze(['25','26','27','28','29'].map(n=>`P2M3:pha_quan:menh:${n}`));
export const V3_UNIT_IDS=Object.freeze([...REF001_UNIT_IDS,...WAVE_UNIT_IDS,...REF001_COHORT_UNIT_IDS,...PREPARED_PALACE_UNIT_IDS,...TAI_BACH_BATCH1_UNIT_IDS,...QUAN_LOC_BATCH1_UNIT_IDS,...TAI_BACH_BATCH2_UNIT_IDS,...TAI_BACH_BATCH4_UNIT_IDS,...TAI_BACH_BATCH5_UNIT_IDS,...THIEN_DI_BATCH1_UNIT_IDS,...NO_BOC_BATCH1_UNIT_IDS,...PHUC_DUC_BATCH1_UNIT_IDS,...PHU_THE_BATCH1_UNIT_IDS,...PHUC_DUC_BATCH2_UNIT_IDS,...DIEN_TRACH_BATCH1_UNIT_IDS,...TU_TUC_BATCH1_UNIT_IDS,...PHU_MAU_BATCH1_UNIT_IDS,...DIEN_TRACH_BATCH3_UNIT_IDS,...HUYNH_DE_BATCH1_UNIT_IDS,...THIEN_DI_BATCH2_UNIT_IDS,...QUAN_LOC_BATCH3_UNIT_IDS,...NO_BOC_BATCH2_UNIT_IDS,...TAT_ACH_BATCH1_UNIT_IDS,...PHU_THE_BATCH2_UNIT_IDS,...PHU_MAU_BATCH2_UNIT_IDS,...DIEN_TRACH_BATCH4_UNIT_IDS,...HUYNH_DE_BATCH2_UNIT_IDS,...DECISIONS2_UNIT_IDS,...BATCH_E_UNIT_IDS,...BATCH_F_UNIT_IDS,...BATCH_G_UNIT_IDS,...BATCH_H_UNIT_IDS,...TAT_ACH_G1_UNIT_IDS,...P2BR_G2_UNIT_IDS,...P2BR_G3_UNIT_IDS,...P2BR_BR1_UNIT_IDS,...P2BR_WHB_UNIT_IDS,...SUPPORTING_CONTEXT_UNIT_IDS,...SUPPORTING_KHONG_DAO_UNIT_IDS,...SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,...SUPPORTING_LUU_PHA_UNIT_IDS,...SUPPORTING_KIEP_SAT_UNIT_IDS,...SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,...P2BR_DISPUTED_COHORTS_UNIT_IDS,...NOD_WAVE_UNIT_IDS,...SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,...SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,...SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,...TU_TUC_CM2_UNIT_IDS,...SUPPORTING_LEVELC_UNIT_IDS,...P3_FORMATION_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,...MAJOR_COMPLETION_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,...PHA_QUAN_MENH_R2_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,...SUPPORTING_J1_SUP_P13F_UNIT_IDS]);
export const V3_RECORD_IDS=Object.freeze(V3_UNIT_IDS.map(tokenOf));
// Exact public identity of each record: [starId, function palace, cohosts named in the condition, polarity].
const PUBLIC_IDENTITIES=Object.freeze({
 'P2:da_la:phu_mau:1':['da_la','phu_mau',[],'unfavourable'],
 'P2:da_la:tat_ach:1':['da_la','tat_ach',[],'unfavourable'],
 'P2:linh_tinh:phu_mau:1':['linh_tinh','phu_mau',[],'unfavourable'],
 'P2:hoa_tinh:phuc_duc:1':['hoa_tinh','phuc_duc',[],'unfavourable'],
 'P2:dia_kiep:menh:2':['dia_kiep','menh',[],'unfavourable'],
 'P2:loc_ton:dien_trach:1':['loc_ton','dien_trach',[],'favourable'],
 'P2:kiep_sat:menh:1':['kiep_sat','menh',[],'unfavourable'],
 'P2:kiep_sat:tat_ach:1':['kiep_sat','tat_ach',[],'unfavourable'],
 'P2:luu_ha:menh:1':['luu_ha','menh',[],'unfavourable'],
 'P2:luu_ha:menh:2':['luu_ha','menh',[],'unfavourable'],
 'P2:pha_toai:menh:1':['pha_toai','menh',['luu_ha','pha_quan'],'favourable'],
 'P2:thai_tue:menh:1':['thai_tue','menh',['hoa_cai'],'unfavourable'],
 'P2:tuong_quan:menh:1':['tuong_quan','menh',[],'unfavourable'],
 'P2:thien_khong:menh:1':['thien_khong','menh',['dao_hoa'],'mixed'],
 'P2:giai_than:dien_trach:1':['giai_than','dien_trach',[],'unfavourable'],
 'P2:giai_than:tai_bach:1':['giai_than','tai_bach',[],'unfavourable'],
 'P2:that_sat:thien_di:5':['that_sat','thien_di',['tu_vi'],'favourable'],
 'M3:menh:thien_dong:04a':['thien_dong','menh',[],'unfavourable'],
 'M3:menh:tham_lang:05a':['tham_lang','menh',[],'neutral'],'M3:menh:thien_luong:02':['thien_luong','menh',[],'favourable'],
 'M3:menh:thien_luong:07a':['thien_luong','menh',[],'neutral'],'M3:menh:that_sat:19':['that_sat','menh',[],'mixed'],
 'P2M3:pha_quan:menh:02':['pha_quan','menh',[],'neutral'],'P2M3:pha_quan:menh:03':['pha_quan','menh',[],'mixed'],'P2M3:pha_quan:menh:24a':['pha_quan','menh',[],'unfavourable'],
 'P2M3:vu_khuc:menh:02':['vu_khuc','menh',[],'neutral'],'M3:menh:cu_mon:08d':['cu_mon','menh',[],'unfavourable'],'M3:menh:thien_tuong:02':['thien_tuong','menh',[],'favourable'],'M3:menh:thai_am:02':['thai_am','menh',[],'mixed'],
 'M3:menh:thien_co:03a':['thien_co','menh',['thien_luong'],'favourable'],
 [PILOT_UNIT_ID]:['tham_lang','phuc_duc',['liem_trinh'],'unfavourable'],'P2:vu_khuc:thien_di:2':['vu_khuc','thien_di',['that_sat','pha_quan'],'unfavourable'],
 'P2:thien_luong:no_boc:2':['thien_luong','no_boc',['thien_co'],'unfavourable'],'P2:thien_tuong:quan_loc:5':['thien_tuong','quan_loc',['vu_khuc'],'mixed'],
 'P2M3:pha_quan:menh:04a':['pha_quan','menh',['tu_vi'],'favourable'],'P2M3:pha_quan:menh:05':['pha_quan','menh',[],'favourable'],
 'P2M3:pha_quan:menh:07':['pha_quan','menh',['tu_vi'],'favourable'],'P2M3:pha_quan:menh:10a':['pha_quan','menh',[],'neutral'],
 'P2M3:pha_quan:menh:12':['pha_quan','menh',[],'unfavourable'],'P2M3:pha_quan:menh:14':['pha_quan','menh',['liem_trinh'],'unfavourable'],
 'P2M3:vu_khuc:menh:03a':['vu_khuc','menh',[],'favourable'],'P2M3:vu_khuc:menh:04a':['vu_khuc','menh',['tham_lang','hoa_tinh'],'favourable'],
 'M3:menh:cu_mon:04':['cu_mon','menh',[],'unfavourable'],'M3:menh:cu_mon:05':['cu_mon','menh',[],'unfavourable'],
 'M3:menh:cu_mon:06':['cu_mon','menh',['kinh_duong'],'unfavourable'],'M3:menh:thien_tuong:04c':['thien_tuong','menh',['liem_trinh'],'favourable'],
 'M3:menh:liem_trinh:08a':['liem_trinh','menh',[],'favourable'],'M3:menh:liem_trinh:09':['liem_trinh','menh',[],'mixed'],
 'M3:menh:thai_am:05a':['thai_am','menh',[],'favourable'],'M3:menh:thai_am:05b':['thai_am','menh',[],'favourable'],
 'M3:menh:tu_vi:09':['tu_vi','menh',[],'unfavourable'],'M3:menh:tu_vi:19b':['tu_vi','menh',['tham_lang'],'unfavourable'],
 'M3:menh:thien_phu:05':['thien_phu','menh',[],'favourable'],'M3:menh:thien_phu:06a':['thien_phu','menh',[],'favourable'],'M3:menh:thien_phu:06b':['thien_phu','menh',[],'unfavourable'],
 'P2:pha_quan:phu_the:2':['pha_quan','phu_the',['vu_khuc'],'unfavourable'],'P2:tham_lang:phuc_duc:3':['tham_lang','phuc_duc',['tu_vi'],'favourable'],
 'P2:liem_trinh:phuc_duc:5':['liem_trinh','phuc_duc',['pha_quan'],'unfavourable'],
 'P2:tu_vi:tai_bach:1':['tu_vi','tai_bach',['thien_phu'],'favourable'],'P2:thien_phu:tai_bach:1':['thien_phu','tai_bach',['tu_vi'],'favourable'],
 'P2:that_sat:quan_loc:1':['that_sat','quan_loc',['vu_khuc'],'favourable'],'P2:that_sat:quan_loc:2':['that_sat','quan_loc',['liem_trinh'],'favourable'],
 'P2:liem_trinh:quan_loc:1':['liem_trinh','quan_loc',['tham_lang'],'favourable'],'P2:liem_trinh:quan_loc:2':['liem_trinh','quan_loc',['that_sat'],'neutral'],
 'P2:thai_am:quan_loc:1':['thai_am','quan_loc',['thien_dong'],'favourable'],'P2:thai_duong:quan_loc:1':['thai_duong','quan_loc',['thai_am'],'favourable'],
 'P2:tu_vi:quan_loc:1':['tu_vi','quan_loc',['thien_phu'],'favourable'],
 'P2:tu_vi:tai_bach:2':['tu_vi','tai_bach',[],'favourable'],'P2:thien_co:tai_bach:1':['thien_co','tai_bach',[],'mixed'],
 'P2:thien_dong:tai_bach:1':['thien_dong','tai_bach',[],'mixed'],'P2:cu_mon:tai_bach:1':['cu_mon','tai_bach',[],'mixed'],
 'P2:thien_co:tai_bach:2':['thien_co','tai_bach',['cu_mon'],'mixed'],'P2:cu_mon:tai_bach:2':['cu_mon','tai_bach',['thien_co'],'mixed'],'P2:thien_dong:tai_bach:2':['thien_dong','tai_bach',['cu_mon'],'mixed'],'P2:cu_mon:tai_bach:3':['cu_mon','tai_bach',['thien_dong'],'favourable'],
 'P2:thien_phu:tai_bach:2':['thien_phu','tai_bach',[],'favourable'],
 'P2:tu_vi:thien_di:1':['tu_vi','thien_di',['thien_phu'],'favourable'],'P2:tu_vi:thien_di:2':['tu_vi','thien_di',['thien_tuong'],'favourable'],
 'P2:thai_duong:thien_di:1':['thai_duong','thien_di',[],'favourable'],'P2:thien_dong:thien_di:1':['thien_dong','thien_di',[],'favourable'],
 'P2:tu_vi:no_boc:1':['tu_vi','no_boc',['thien_tuong'],'favourable'],'P2:thien_phu:no_boc:1':['thien_phu','no_boc',[],'favourable'],
 'P2:thien_phu:no_boc:2':['thien_phu','no_boc',['tu_vi'],'favourable'],'P2:thien_tuong:no_boc:1':['thien_tuong','no_boc',['tu_vi'],'favourable'],
 'P2:thien_co:thien_di:1':['thien_co','thien_di',[],'mixed'],'P2:cu_mon:thien_di:1':['cu_mon','thien_di',[],'unfavourable'],
 'P2:thien_tuong:thien_di:1':['thien_tuong','thien_di',[],'favourable'],'P2:thien_luong:thien_di:1':['thien_luong','thien_di',[],'favourable'],
 'P2:that_sat:no_boc:1':['that_sat','no_boc',[],'unfavourable'],
 'P2:thien_co:phuc_duc:1':['thien_co','phuc_duc',['thien_luong'],'favourable'],'P2:thien_dong:phuc_duc:1':['thien_dong','phuc_duc',['thien_luong'],'favourable'],
 'P2:thien_dong:phuc_duc:2':['thien_dong','phuc_duc',['thai_am'],'favourable'],'P2:thai_am:phuc_duc:1':['thai_am','phuc_duc',['thien_dong'],'favourable'],
 'P2:liem_trinh:phu_the:1':['liem_trinh','phu_the',['that_sat'],'unfavourable'],'P2:that_sat:phu_the:1':['that_sat','phu_the',['liem_trinh'],'unfavourable'],
 'P2:thien_co:phu_the:1':['thien_co','phu_the',['thien_luong'],'neutral'],'P2:thien_luong:phu_the:1':['thien_luong','phu_the',['thien_co'],'favourable'],
 'P2:tu_vi:phuc_duc:1':['tu_vi','phuc_duc',['pha_quan'],'unfavourable'],'P2:cu_mon:phuc_duc:1':['cu_mon','phuc_duc',['thien_co'],'unfavourable'],
 'P2:thien_tuong:phuc_duc:1':['thien_tuong','phuc_duc',['tu_vi'],'favourable'],'P2:pha_quan:phuc_duc:1':['pha_quan','phuc_duc',['liem_trinh'],'unfavourable'],
 'P2:liem_trinh:dien_trach:1':['liem_trinh','dien_trach',['that_sat'],'favourable'],'P2:liem_trinh:dien_trach:2':['liem_trinh','dien_trach',['thien_tuong'],'mixed'],
 'P2:vu_khuc:tu_tuc:1':['vu_khuc','tu_tuc',['tham_lang'],'neutral'],'P2:liem_trinh:tu_tuc:1':['liem_trinh','tu_tuc',['thien_phu'],'favourable'],
 'P2:thien_phu:tu_tuc:1':['thien_phu','tu_tuc',['vu_khuc'],'neutral'],'P2:cu_mon:tu_tuc:1':['cu_mon','tu_tuc',['thien_co'],'neutral'],'P2:thien_luong:tu_tuc:1':['thien_luong','tu_tuc',['thien_co'],'neutral'],
 'P2:tu_vi:phu_mau:1':['tu_vi','phu_mau',['thien_tuong'],'favourable'],'P2:liem_trinh:phu_mau:1':['liem_trinh','phu_mau',['thien_phu'],'favourable'],
 'P2:thien_phu:phu_mau:1':['thien_phu','phu_mau',['tu_vi'],'favourable'],'P2:thien_tuong:phu_mau:1':['thien_tuong','phu_mau',['tu_vi'],'favourable'],
 'P2:thien_tuong:dien_trach:1':['thien_tuong','dien_trach',['tu_vi'],'favourable'],
 'P2:tu_vi:quan_loc:2':['tu_vi','quan_loc',['pha_quan'],'mixed'],'P2:pha_quan:quan_loc:4':['pha_quan','quan_loc',['tu_vi'],'favourable'],
 'P2:tu_vi:huynh_de:1':['tu_vi','huynh_de',[],'favourable'],'P2:thien_phu:huynh_de:1':['thien_phu','huynh_de',[],'neutral'],'P2:that_sat:huynh_de:1':['that_sat','huynh_de',[],'unfavourable'],
 'P2:tu_vi:tat_ach:1':['tu_vi','tat_ach',[],'favourable'],'P2:thien_phu:tat_ach:1':['thien_phu','tat_ach',[],'favourable'],
 'P2:thien_tuong:tat_ach:1':['thien_tuong','tat_ach',[],'mixed'],'P2:that_sat:tat_ach:1':['that_sat','tat_ach',[],'unfavourable'],'P2:pha_quan:tat_ach:1':['pha_quan','tat_ach',[],'unfavourable'],
 'P2:tu_vi:phu_the:1':['tu_vi','phu_the',[],'favourable'],'P2:cu_mon:phu_the:1':['cu_mon','phu_the',[],'unfavourable'],'P2:thien_tuong:phu_the:1':['thien_tuong','phu_the',[],'favourable'],
 'P2:vu_khuc:phu_mau:1':['vu_khuc','phu_mau',[],'unfavourable'],'P2:that_sat:phu_mau:1':['that_sat','phu_mau',[],'unfavourable'],'P2:pha_quan:phu_mau:1':['pha_quan','phu_mau',[],'unfavourable'],
 'P2:tu_vi:dien_trach:1':['tu_vi','dien_trach',[],'favourable'],'P2:thien_co:dien_trach:1':['thien_co','dien_trach',[],'mixed'],'P2:thien_phu:dien_trach:1':['thien_phu','dien_trach',[],'favourable'],'P2:thien_luong:dien_trach:1':['thien_luong','dien_trach',['thien_co'],'favourable'],
 // Batch H palace cohorts.
 'P2:thai_am:phu_mau:6':['thai_am','phu_mau',['thien_dong'],'favourable'],'P2:thien_co:tu_tuc:7':['thien_co','tu_tuc',['thai_am'],'neutral'],
 // Tật Ách g1 palace cohort.
 'P2:thien_dong:tat_ach:1':['thien_dong','tat_ach',['cu_mon'],'unfavourable'],
 // P2-BR wave-G2 cohorts (wave-g2-br-<palace>, successor packets).
 'P2:cu_mon:huynh_de:1':['cu_mon','huynh_de',[],'neutral'],'P2:tham_lang:huynh_de:1':['tham_lang','huynh_de',[],'neutral'],'P2:thai_am:tai_bach:3':['thai_am','tai_bach',[],'unfavourable'],'P2:tham_lang:tai_bach:2':['tham_lang','tai_bach',[],'favourable'],'P2:thai_am:tat_ach:1':['thai_am','tat_ach',[],'unfavourable'],'P2:tham_lang:tu_tuc:1':['tham_lang','tu_tuc',[],'mixed'],'P2:tham_lang:dien_trach:1':['tham_lang','dien_trach',[],'mixed'],
 // P2-BR G3 cohorts (*-g3-cohort, r2 packets).
 'P2:pha_quan:no_boc:1':['pha_quan','no_boc',[],'favourable'],'P2:pha_quan:thien_di:1':['pha_quan','thien_di',[],'favourable'],'P2:pha_quan:tai_bach:1':['pha_quan','tai_bach',[],'favourable'],'P2:pha_quan:tai_bach:2':['pha_quan','tai_bach',[],'favourable'],'P2:thien_luong:huynh_de:1':['thien_luong','huynh_de',[],'mixed'],'P2:that_sat:phuc_duc:1':['that_sat','phuc_duc',[],'favourable'],
 // P2-BR BR1 cohorts (*-br1r2-cohort, r2 packets).
 'P2:thien_co:huynh_de:1':['thien_co','huynh_de',[],'neutral'],'P2:thien_co:no_boc:1':['thien_co','no_boc',[],'favourable'],'P2:thien_co:tat_ach:1':['thien_co','tat_ach',[],'unfavourable'],
 // Wave H palace cohorts (wave-h-br-<palace>).
 'P2:thien_co:phu_mau:1':['thien_co','phu_mau',[],'favourable'],'P2:thien_dong:tu_tuc:1':['thien_dong','tu_tuc',[],'favourable'],'P2:vu_khuc:tat_ach:1':['vu_khuc','tat_ach',[],'unfavourable'],
 // Batch G palace cohorts.
 'P2:thien_luong:quan_loc:1':['thien_luong','quan_loc',['thien_co'],'favourable'],'P2:thien_luong:quan_loc:2':['thien_luong','quan_loc',['thien_dong'],'favourable'],
 'P2:thien_phu:quan_loc:1':['thien_phu','quan_loc',['tu_vi'],'favourable'],'P2:tu_vi:tu_tuc:1':['tu_vi','tu_tuc',['pha_quan'],'neutral'],
 // Batch F palace cohorts.
 'P2:thien_dong:phu_mau:1':['thien_dong','phu_mau',['thai_am'],'favourable'],'P2:thien_dong:phu_mau:2':['thien_dong','phu_mau',['thien_luong'],'mixed'],
 'P2:vu_khuc:phuc_duc:1':['vu_khuc','phuc_duc',['pha_quan'],'unfavourable'],'P2:vu_khuc:phuc_duc:2':['vu_khuc','phuc_duc',['thien_tuong'],'favourable'],
 'P2:vu_khuc:tai_bach:1':['vu_khuc','tai_bach',['that_sat'],'favourable'],'P2:vu_khuc:tai_bach:2':['vu_khuc','tai_bach',['tham_lang'],'mixed'],
 'P2:tham_lang:phu_the:1':['tham_lang','phu_the',[],'unfavourable'],'P2:tham_lang:phu_the:2':['tham_lang','phu_the',['liem_trinh'],'unfavourable'],
 'P2:pha_quan:tu_tuc:1':['pha_quan','tu_tuc',['tu_vi'],'neutral'],'P2:pha_quan:tu_tuc:2':['pha_quan','tu_tuc',['liem_trinh'],'neutral'],
 // Batch E palace cohorts.
 'P2:that_sat:tu_tuc:1':['that_sat','tu_tuc',[],'unfavourable'],'P2:that_sat:tu_tuc:2':['that_sat','tu_tuc',['tu_vi'],'neutral'],
 'P2:vu_khuc:no_boc:1':['vu_khuc','no_boc',['thien_phu'],'favourable'],'P2:vu_khuc:no_boc:2':['vu_khuc','no_boc',['pha_quan'],'mixed'],'P2:vu_khuc:no_boc:3':['vu_khuc','no_boc',['thien_tuong'],'favourable'],'P2:vu_khuc:no_boc:4':['vu_khuc','no_boc',['that_sat'],'unfavourable'],'P2:vu_khuc:no_boc:5':['vu_khuc','no_boc',['tham_lang'],'unfavourable'],
 'P2:thien_dong:no_boc:1':['thien_dong','no_boc',['cu_mon'],'mixed'],'P2:thien_dong:no_boc:2':['thien_dong','no_boc',['thai_am'],'favourable'],'P2:thien_dong:no_boc:3':['thien_dong','no_boc',['thien_luong'],'favourable'],
 'P2:vu_khuc:dien_trach:1':['vu_khuc','dien_trach',['that_sat'],'unfavourable'],'P2:vu_khuc:dien_trach:2':['vu_khuc','dien_trach',['thien_phu'],'favourable'],'P2:vu_khuc:dien_trach:3':['vu_khuc','dien_trach',['tham_lang'],'mixed'],
 'P2:liem_trinh:huynh_de:1':['liem_trinh','huynh_de',['tham_lang'],'unfavourable'],'P2:liem_trinh:huynh_de:2':['liem_trinh','huynh_de',['that_sat'],'neutral'],'P2:liem_trinh:huynh_de:3':['liem_trinh','huynh_de',['thien_phu'],'neutral'],
 // Decisions-2 palace cohorts.
 'P2:pha_quan:dien_trach:1':['pha_quan','dien_trach',[],'mixed'],'P2:thien_dong:dien_trach:1':['thien_dong','dien_trach',[],'favourable'],'P2:thien_tuong:huynh_de:1':['thien_tuong','huynh_de',[],'neutral'],'P2:thien_dong:phu_the:1':['thien_dong','phu_the',[],'favourable'],'P2:thai_duong:phuc_duc:1':['thai_duong','phuc_duc',[],'favourable'],'P2:thien_phu:phuc_duc:1':['thien_phu','phuc_duc',[],'favourable'],'P2:thien_tuong:tai_bach:2':['thien_tuong','tai_bach',[],'favourable'],'P2:thien_tuong:tai_bach:3':['thien_tuong','tai_bach',['tu_vi'],'favourable'],'P2:cu_mon:tat_ach:1':['cu_mon','tat_ach',[],'unfavourable'],'P2:thien_tuong:tu_tuc:1':['thien_tuong','tu_tuc',[],'favourable'],
 'P2:cu_mon:dien_trach:5':['cu_mon','dien_trach',[],'favourable'],'P2:thai_am:quan_loc:2':['thai_am','quan_loc',[],'unfavourable'],'P2:thai_am:thien_di:1':['thai_am','thien_di',[],'unfavourable'],
 'P2:thien_co:quan_loc:1':['thien_co','quan_loc',[],'favourable'],'P2:thien_co:quan_loc:2':['thien_co','quan_loc',[],'unfavourable'],
 'P2:thai_duong:no_boc:1':['thai_duong','no_boc',[],'favourable'],'P2:thai_duong:no_boc:2':['thai_duong','no_boc',[],'unfavourable'],'P2:thai_duong:tai_bach:1':['thai_duong','tai_bach',[],'unfavourable'],
 'M3:menh:that_sat:02':['that_sat','menh',[],'unfavourable'],
 'M3:menh:thai_duong:02a':['thai_duong','menh',[],'favourable'],
 'M3:menh:thai_duong:06a':['thai_duong','menh',[],'favourable'],
 'P2:tham_lang:phu_mau:1':['tham_lang','phu_mau',['liem_trinh'],'unfavourable'],'P2:cu_mon:phu_mau:1':['cu_mon','phu_mau',['thai_duong'],'unfavourable'],
 'P2:tham_lang:quan_loc:1':['tham_lang','quan_loc',['tu_vi'],'favourable'],'P2:cu_mon:quan_loc:1':['cu_mon','quan_loc',['thien_co'],'favourable'],
 'P2:liem_trinh:no_boc:1':['liem_trinh','no_boc',['tham_lang'],'unfavourable'],
 'P2:thai_am:no_boc:1':['thai_am','no_boc',['thien_co'],'unfavourable'],
 'P2:tham_lang:no_boc:1':['tham_lang','no_boc',['liem_trinh'],'unfavourable'],'P2:cu_mon:no_boc:1':['cu_mon','no_boc',['thien_dong'],'mixed'],
 'P2:liem_trinh:tai_bach:1':['liem_trinh','tai_bach',[],'favourable'],'P2:thien_luong:tai_bach:1':['thien_luong','tai_bach',[],'favourable'],
 'P2:pha_quan:huynh_de:1':['pha_quan','huynh_de',['tu_vi'],'neutral'],'P2:vu_khuc:huynh_de:1':['vu_khuc','huynh_de',['thien_tuong'],'neutral'],'P2:thien_dong:huynh_de:1':['thien_dong','huynh_de',['thien_luong'],'neutral'],
 'P2:vu_khuc:quan_loc:1':['vu_khuc','quan_loc',['pha_quan'],'neutral'],'P2:thai_am:tu_tuc:1':['thai_am','tu_tuc',['thien_co'],'neutral'],'P2:thai_am:dien_trach:1':['thai_am','dien_trach',['thien_co'],'favourable'],
 // Wave 7 NOD P2 units.
 'P2:thai_am:huynh_de:1':['thai_am','huynh_de',['thien_co'],'neutral'],'P2:vu_khuc:phu_the:1':['vu_khuc','phu_the',['that_sat'],'unfavourable'],'P2:thien_luong:phu_mau:1':['thien_luong','phu_mau',['thien_co'],'favourable'],'P2:liem_trinh:tat_ach:1':['liem_trinh','tat_ach',['tham_lang'],'unfavourable'],'P2:tham_lang:thien_di:1':['tham_lang','thien_di',['liem_trinh'],'unfavourable'],
 // Wave 7.2 NOD P2 units.
 'P2:thai_duong:phu_the:1':['thai_duong','phu_the',['cu_mon'],'favourable'],'P2:thai_duong:phu_mau:1':['thai_duong','phu_mau',['cu_mon'],'unfavourable'],'P2:thai_duong:dien_trach:1':['thai_duong','dien_trach',['cu_mon'],'favourable'],
 // Wave 7.1 SUPCTX supporting contextual units (MDC-SUPCTX/1).
 'P2:da_la:quan_loc:1':['da_la','quan_loc',[],'unfavourable'],'P2:huu_bat:huynh_de:1':['huu_bat','huynh_de',[],'mixed'],'P2:huu_bat:phu_mau:1':['huu_bat','phu_mau',[],'mixed'],'P2:huu_bat:phuc_duc:1':['huu_bat','phuc_duc',[],'mixed'],'P2:huu_bat:tat_ach:1':['huu_bat','tat_ach',[],'mixed'],'P2:huu_bat:thien_di:1':['huu_bat','thien_di',[],'mixed'],'P2:huu_bat:tu_tuc:1':['huu_bat','tu_tuc',[],'mixed'],'P2:loc_ton:dien_trach:2':['loc_ton','dien_trach',[],'favourable'],'P2:loc_ton:phu_mau:1':['loc_ton','phu_mau',[],'mixed'],'P2:loc_ton:phuc_duc:1':['loc_ton','phuc_duc',[],'mixed'],'P2:loc_ton:thien_di:1':['loc_ton','thien_di',[],'mixed'],'P2:ta_phu:dien_trach:1':['ta_phu','dien_trach',[],'mixed'],'P2:ta_phu:huynh_de:1':['ta_phu','huynh_de',[],'mixed'],'P2:ta_phu:phu_mau:1':['ta_phu','phu_mau',[],'mixed'],'P2:ta_phu:tat_ach:1':['ta_phu','tat_ach',[],'mixed'],'P2:ta_phu:thien_di:1':['ta_phu','thien_di',[],'mixed'],'P2:van_khuc:thien_di:1':['van_khuc','thien_di',[],'mixed'],'P2:van_xuong:tat_ach:1':['van_xuong','tat_ach',[],'mixed'],'P2:van_xuong:thien_di:1':['van_xuong','thien_di',[],'mixed'],
 // Wave 26 Tier-1 supporting contextual units (33 atomic units / 24 pure-J2 cells).
 'P2:da_la:menh:1':['da_la','menh',[],'unfavourable'],'P2:kinh_duong:dien_trach:1':['kinh_duong','dien_trach',[],'mixed'],'P2:kinh_duong:no_boc:1':['kinh_duong','no_boc',[],'mixed'],'P2:kinh_duong:quan_loc:1':['kinh_duong','quan_loc',[],'mixed'],'P2:kinh_duong:tai_bach:1':['kinh_duong','tai_bach',[],'mixed'],'P2:van_khuc:phu_mau:1':['van_khuc','phu_mau',[],'mixed'],
 'P2:da_la:dien_trach:1':['da_la','dien_trach',[],'unfavourable'],'P2:hoa_tinh:dien_trach:1':['hoa_tinh','dien_trach',[],'unfavourable'],'P2:hoa_tinh:phu_mau:1':['hoa_tinh','phu_mau',[],'unfavourable'],'P2:hoa_tinh:thien_di:1':['hoa_tinh','thien_di',[],'unfavourable'],'P2:kinh_duong:tat_ach:1':['kinh_duong','tat_ach',[],'unfavourable'],'P2:linh_tinh:phuc_duc:1':['linh_tinh','phuc_duc',[],'unfavourable'],
 'P2:loc_ton:quan_loc:1':['loc_ton','quan_loc',[],'favourable'],'P2:loc_ton:tat_ach:1':['loc_ton','tat_ach',[],'unfavourable'],'P2:da_la:no_boc:1':['da_la','no_boc',[],'mixed'],'P2:da_la:thien_di:1':['da_la','thien_di',[],'mixed'],'P2:loc_ton:tu_tuc:1':['loc_ton','tu_tuc',[],'unfavourable'],'P2:van_xuong:dien_trach:1':['van_xuong','dien_trach',[],'mixed'],
 'P2:van_khuc:huynh_de:1':['van_khuc','huynh_de',['van_xuong'],'favourable'],'P2:van_xuong:huynh_de:1':['van_xuong','huynh_de',['van_khuc'],'favourable'],
 'P2:da_la:phuc_duc:1':['da_la','phuc_duc',[],'unfavourable'],'P2:da_la:phuc_duc:2':['da_la','phuc_duc',[],'favourable'],'P2:da_la:phuc_duc:3':['da_la','phuc_duc',[],'unfavourable'],'P2:da_la:phuc_duc:4':['da_la','phuc_duc',[],'favourable'],
 'P2:kinh_duong:thien_di:1':['kinh_duong','thien_di',[],'favourable'],'P2:kinh_duong:thien_di:2':['kinh_duong','thien_di',[],'favourable'],'P2:kinh_duong:thien_di:3':['kinh_duong','thien_di',[],'mixed'],
 'P2:van_khuc:no_boc:1':['van_khuc','no_boc',[],'favourable'],'P2:van_khuc:no_boc:2':['van_khuc','no_boc',[],'unfavourable'],'P2:van_khuc:no_boc:3':['van_khuc','no_boc',[],'unfavourable'],
 'P2:da_la:tai_bach:1':['da_la','tai_bach',[],'favourable'],'P2:da_la:tai_bach:2':['da_la','tai_bach',[],'unfavourable'],'P2:da_la:tai_bach:3':['da_la','tai_bach',[],'unfavourable'],
 // Explicit pure-J2 supporting contextual units unlocked under Scope-004 (41 atomic units / 30 pure-J2 cells).
 'P2:dia_khong:tat_ach:1':['dia_khong','tat_ach',['dia_kiep','tu_vi'],'unfavourable'],'P2:dia_kiep:tat_ach:1':['dia_kiep','tat_ach',['dia_khong','tu_vi'],'unfavourable'],'P2:dia_khong:no_boc:1':['dia_khong','no_boc',['dia_kiep','tu_vi'],'unfavourable'],'P2:dia_kiep:no_boc:1':['dia_kiep','no_boc',['dia_khong','tu_vi'],'unfavourable'],'P2:dia_khong:quan_loc:1':['dia_khong','quan_loc',['dia_kiep','thien_phu'],'mixed'],'P2:dia_kiep:quan_loc:1':['dia_kiep','quan_loc',['dia_khong','thien_phu'],'mixed'],'P2:dia_khong:huynh_de:1':['dia_khong','huynh_de',['dia_kiep','tu_vi'],'unfavourable'],'P2:dia_kiep:huynh_de:1':['dia_kiep','huynh_de',['dia_khong','tu_vi'],'unfavourable'],'P2:dia_khong:thien_di:1':['dia_khong','thien_di',['dia_kiep','tu_vi'],'unfavourable'],'P2:dia_kiep:thien_di:1':['dia_kiep','thien_di',['dia_khong','tu_vi'],'unfavourable'],'P2:dia_khong:dien_trach:1':['dia_khong','dien_trach',['dia_kiep','tu_vi'],'mixed'],'P2:dia_kiep:dien_trach:1':['dia_kiep','dien_trach',['dia_khong','tu_vi'],'mixed'],
 'P2:dai_hao:dien_trach:1':['dai_hao','dien_trach',['vu_khuc','pha_quan'],'unfavourable'],'P2:tieu_hao:dien_trach:1':['tieu_hao','dien_trach',['pha_quan'],'unfavourable'],'P2:dai_hao:phu_the:1':['dai_hao','phu_the',['thai_duong'],'unfavourable'],'P2:tieu_hao:phu_the:1':['tieu_hao','phu_the',['thai_duong'],'unfavourable'],'P2:dai_hao:phuc_duc:1':['dai_hao','phuc_duc',['thien_phu'],'unfavourable'],'P2:tieu_hao:phuc_duc:1':['tieu_hao','phuc_duc',['thien_phu'],'unfavourable'],'P2:dai_hao:tai_bach:1':['dai_hao','tai_bach',['liem_trinh','dia_kiep','thien_khong','dia_khong'],'unfavourable'],'P2:tieu_hao:tai_bach:1':['tieu_hao','tai_bach',['liem_trinh','dia_kiep','thien_khong','dia_khong'],'unfavourable'],
 'P2:kinh_duong:phu_the:1':['kinh_duong','phu_the',[],'mixed'],'P2:kinh_duong:phu_the:2':['kinh_duong','phu_the',[],'unfavourable'],'P2:kinh_duong:phu_the:3':['kinh_duong','phu_the',[],'unfavourable'],
 'P2:da_la:phu_the:1':['da_la','phu_the',[],'mixed'],'P2:da_la:phu_the:2':['da_la','phu_the',[],'unfavourable'],'P2:da_la:phu_the:3':['da_la','phu_the',[],'unfavourable'],
 'P2:kinh_duong:phuc_duc:1':['kinh_duong','phuc_duc',[],'favourable'],'P2:kinh_duong:phuc_duc:2':['kinh_duong','phuc_duc',[],'unfavourable'],'P2:kinh_duong:phuc_duc:3':['kinh_duong','phuc_duc',[],'mixed'],'P2:kinh_duong:phuc_duc:4':['kinh_duong','phuc_duc',[],'unfavourable'],
 'P2:linh_tinh:thien_di:1':['linh_tinh','thien_di',[],'favourable'],'P2:linh_tinh:thien_di:2':['linh_tinh','thien_di',[],'unfavourable'],
 'P2:huu_bat:no_boc:1':['huu_bat','no_boc',[],'favourable'],'P2:loc_ton:no_boc:1':['loc_ton','no_boc',[],'favourable'],'P2:loc_ton:tai_bach:1':['loc_ton','tai_bach',[],'favourable'],
 'P2:ta_phu:tai_bach:1':['ta_phu','tai_bach',['huu_bat'],'favourable'],'P2:ta_phu:tai_bach:2':['ta_phu','tai_bach',['huu_bat'],'favourable'],'P2:huu_bat:tai_bach:1':['huu_bat','tai_bach',['ta_phu'],'favourable'],'P2:huu_bat:tai_bach:2':['huu_bat','tai_bach',['ta_phu'],'favourable'],
 'P2:van_khuc:quan_loc:1':['van_khuc','quan_loc',[],'favourable'],'P2:van_khuc:quan_loc:2':['van_khuc','quan_loc',[],'mixed'],
 'P2:cu_mon:tu_tuc:2':['cu_mon','tu_tuc',['thien_co'],'neutral'],
 // Phase C2 Wave EXP-1 explicit pure-J2 supporting contextual upgrade units (9 registered atomic units / 5 cells).
 'P2:ta_phu:phu_the:2':['ta_phu','phu_the',['huu_bat'],'mixed'],'P2:huu_bat:phu_the:2':['huu_bat','phu_the',['ta_phu'],'mixed'],
 'P2:van_khuc:dien_trach:2':['van_khuc','dien_trach',[],'favourable'],'P2:van_khuc:dien_trach:3':['van_khuc','dien_trach',[],'favourable'],'P2:van_khuc:dien_trach:4':['van_khuc','dien_trach',[],'mixed'],
 'P2:van_khuc:tai_bach:2':['van_khuc','tai_bach',[],'unfavourable'],
 'P2:van_khuc:tat_ach:2':['van_khuc','tat_ach',[],'favourable'],'P2:van_khuc:tat_ach:3':['van_khuc','tat_ach',[],'favourable'],'P2:van_khuc:tat_ach:4':['van_khuc','tat_ach',[],'unfavourable'],
 // Explicit pure-J2 supporting contextual units (Wave EXP-2 & EXP-3: 52 atomic units / 32 cells).
 "P2:hoa_tinh:no_boc:2":["hoa_tinh","no_boc",[],"unfavourable"],
 "P2:hoa_tinh:tai_bach:2":["hoa_tinh","tai_bach",[],"mixed"],
 "P2:hoa_tinh:tai_bach:3":["hoa_tinh","tai_bach",[],"favourable"],
 "P2:hoa_tinh:tu_tuc:2":["hoa_tinh","tu_tuc",[],"favourable"],
 "P2:hoa_tinh:huynh_de:2":["hoa_tinh","huynh_de",[],"unfavourable"],
 "P2:hoa_tinh:quan_loc:2":["hoa_tinh","quan_loc",[],"favourable"],
 "P2:linh_tinh:dien_trach:2":["linh_tinh","dien_trach",[],"unfavourable"],
 "P2:linh_tinh:dien_trach:3":["linh_tinh","dien_trach",[],"unfavourable"],
 "P2:linh_tinh:no_boc:2":["linh_tinh","no_boc",[],"unfavourable"],
 "P2:linh_tinh:no_boc:3":["linh_tinh","no_boc",[],"unfavourable"],
 "P2:linh_tinh:quan_loc:2":["linh_tinh","quan_loc",[],"favourable"],
 "P2:linh_tinh:tu_tuc:2":["linh_tinh","tu_tuc",[],"unfavourable"],
 "P2:linh_tinh:huynh_de:2":["linh_tinh","huynh_de",[],"unfavourable"],
 "P2:ta_phu:quan_loc:2":["ta_phu","quan_loc",[],"favourable"],
 "P2:ta_phu:quan_loc:3":["ta_phu","quan_loc",[],"mixed"],
 "P2:ta_phu:phuc_duc:2":["ta_phu","phuc_duc",[],"unfavourable"],
 "P2:ta_phu:tu_tuc:3":["ta_phu","tu_tuc",["tu_vi","thien_phu"],"favourable"],
 "P2:van_xuong:no_boc:2":["van_xuong","no_boc",[],"unfavourable"],
 "P2:van_xuong:phu_mau:2":["van_xuong","phu_mau",[],"unfavourable"],
 "P2:van_xuong:phu_the:2":["van_xuong","phu_the",["thien_co","thai_am"],"favourable"],
 "P2:van_xuong:phu_the:3":["van_xuong","phu_the",[],"unfavourable"],
 "P2:van_xuong:quan_loc:2":["van_xuong","quan_loc",["thien_phu","van_khuc"],"favourable"],
 "P2:van_xuong:tai_bach:2":["van_xuong","tai_bach",[],"favourable"],
 "P2:van_xuong:tai_bach:3":["van_xuong","tai_bach",["cu_mon"],"favourable"],
 "P2:van_xuong:tu_tuc:2":["van_xuong","tu_tuc",[],"neutral"],
 "P2:van_xuong:tu_tuc:3":["van_xuong","tu_tuc",[],"unfavourable"],
 "P2:van_khuc:tu_tuc:2":["van_khuc","tu_tuc",[],"favourable"],
 "P2:van_khuc:tu_tuc:3":["van_khuc","tu_tuc",[],"neutral"],
 "P2:van_khuc:phu_the:2":["van_khuc","phu_the",["van_xuong"],"mixed"],
 "P2:van_khuc:phu_the:3":["van_khuc","phu_the",[],"unfavourable"],
 "P2:loc_ton:huynh_de:2":["loc_ton","huynh_de",[],"unfavourable"],
 "P2:kinh_duong:tu_tuc:2":["kinh_duong","tu_tuc",[],"unfavourable"],
 "P2:kinh_duong:tu_tuc:3":["kinh_duong","tu_tuc",[],"neutral"],
 "P2:kinh_duong:tu_tuc:4":["kinh_duong","tu_tuc",[],"unfavourable"],
 "P2:da_la:tu_tuc:2":["da_la","tu_tuc",[],"unfavourable"],
 "P2:da_la:tu_tuc:3":["da_la","tu_tuc",[],"neutral"],
 "P2:da_la:tu_tuc:4":["da_la","tu_tuc",[],"unfavourable"],
 "P2:kinh_duong:phu_mau:2":["kinh_duong","phu_mau",[],"unfavourable"],
 "P2:van_khuc:menh:2":["van_khuc","menh",[],"favourable"],
 "P2:van_khuc:menh:3":["van_khuc","menh",[],"favourable"],
 "P2:van_khuc:menh:4":["van_khuc","menh",[],"unfavourable"],
 "P2:ta_phu:menh:2":["ta_phu","menh",[],"favourable"],
 "P2:ta_phu:menh:3":["ta_phu","menh",[],"favourable"],
 "P2:ta_phu:menh:4":["ta_phu","menh",["tu_vi","thien_phu"],"favourable"],
 "P2:loc_ton:menh:3":["loc_ton","menh",["tu_vi","thien_phu"],"favourable"],
 "P2:kinh_duong:menh:2":["kinh_duong","menh",[],"unfavourable"],
 "P2:kinh_duong:menh:4":["kinh_duong","menh",[],"unfavourable"],
 "P2:hoa_tinh:menh:2":["hoa_tinh","menh",["kinh_duong"],"unfavourable"],
 "P2:hoa_tinh:menh:3":["hoa_tinh","menh",[],"unfavourable"],
 "P2:linh_tinh:menh:2":["linh_tinh","menh",[],"unfavourable"],
 "P2:linh_tinh:menh:3":["linh_tinh","menh",[],"mixed"],
 "P2:dia_khong:menh:2":["dia_khong","menh",[],"unfavourable"],
 "P2:huu_bat:menh:2":["huu_bat","menh",[],"favourable"],
 "P2:huu_bat:menh:3":["huu_bat","menh",[],"mixed"],
 "P2:ta_phu:no_boc:2":["ta_phu","no_boc",[],"unfavourable"],
 "P2:dia_kiep:menh:3":["dia_kiep","menh",[],"unfavourable"],
 "P2:loc_ton:tai_bach:2":["loc_ton","tai_bach",[],"mixed"],
 "P2:ta_phu:tai_bach:3":["ta_phu","tai_bach",["huu_bat"],"unfavourable"],
 "P2:huu_bat:tai_bach:3":["huu_bat","tai_bach",["ta_phu"],"unfavourable"],
 "P2:huu_bat:phuc_duc:2":["huu_bat","phuc_duc",[],"favourable"],
 "P2:huu_bat:phuc_duc:3":["huu_bat","phuc_duc",[],"unfavourable"],
 "P2:van_xuong:thien_di:2":["van_xuong","thien_di",[],"unfavourable"],
 "P2:van_khuc:thien_di:2":["van_khuc","thien_di",[],"favourable"],
 "P2:van_khuc:thien_di:3":["van_khuc","thien_di",[],"unfavourable"],
 "P2:ta_phu:thien_di:2":["ta_phu","thien_di",[],"unfavourable"],
 "P2:huu_bat:thien_di:2":["huu_bat","thien_di",[],"unfavourable"],
 "P2:ta_phu:huynh_de:2":["ta_phu","huynh_de",[],"mixed"],
 "P2:ta_phu:huynh_de:3":["ta_phu","huynh_de",[],"unfavourable"],
 "P2:huu_bat:huynh_de:2":["huu_bat","huynh_de",[],"mixed"],
 "P2:huu_bat:huynh_de:3":["huu_bat","huynh_de",[],"unfavourable"],
 "P2:huu_bat:tu_tuc:2":["huu_bat","tu_tuc",[],"favourable"],
 "P2:huu_bat:tu_tuc:3":["huu_bat","tu_tuc",[],"unfavourable"],
 "P2:loc_ton:tu_tuc:2":["loc_ton","tu_tuc",[],"mixed"],
 "P2:van_xuong:tat_ach:2":["van_xuong","tat_ach",[],"unfavourable"],
 "P2:ta_phu:tat_ach:2":["ta_phu","tat_ach",[],"favourable"],
 "P2:ta_phu:tat_ach:3":["ta_phu","tat_ach",[],"unfavourable"],
 "P2:huu_bat:tat_ach:2":["huu_bat","tat_ach",[],"unfavourable"],
 "P2:loc_ton:tat_ach:2":["loc_ton","tat_ach",[],"favourable"],
 "P2:loc_ton:tat_ach:3":["loc_ton","tat_ach",[],"unfavourable"],
 "P2:loc_ton:tat_ach:4":["loc_ton","tat_ach",[],"unfavourable"],
 "P2:kinh_duong:tat_ach:2":["kinh_duong","tat_ach",[],"favourable"],
 "P2:loc_ton:thien_di:2":["loc_ton","thien_di",[],"unfavourable"],
 "P2:hoa_tinh:thien_di:2":["hoa_tinh","thien_di",[],"favourable"],
 "P2:hoa_tinh:thien_di:3":["hoa_tinh","thien_di",[],"unfavourable"],
 "P2:huu_bat:no_boc:2":["huu_bat","no_boc",[],"unfavourable"],
 "P2:loc_ton:no_boc:2":["loc_ton","no_boc",[],"favourable"],
 "P2:loc_ton:no_boc:3":["loc_ton","no_boc",[],"unfavourable"],
 "P2:kinh_duong:quan_loc:2":["kinh_duong","quan_loc",[],"favourable"],
 "P2:da_la:quan_loc:2":["da_la","quan_loc",[],"unfavourable"],
 "P2:van_xuong:dien_trach:2":["van_xuong","dien_trach",[],"unfavourable"],
 "P2:ta_phu:dien_trach:2":["ta_phu","dien_trach",[],"unfavourable"],
 "P2:loc_ton:dien_trach:3":["loc_ton","dien_trach",[],"favourable"],
 "P2:loc_ton:dien_trach:4":["loc_ton","dien_trach",[],"unfavourable"],
 "P2:da_la:dien_trach:2":["da_la","dien_trach",[],"mixed"],
 "P2:da_la:dien_trach:3":["da_la","dien_trach",[],"unfavourable"],
 "P2:hoa_tinh:dien_trach:2":["hoa_tinh","dien_trach",[],"mixed"],
 "P2:hoa_tinh:dien_trach:3":["hoa_tinh","dien_trach",[],"unfavourable"],
 "P2:loc_ton:phuc_duc:2":["loc_ton","phuc_duc",[],"favourable"],
 "P2:loc_ton:phuc_duc:3":["loc_ton","phuc_duc",[],"unfavourable"],
 "P2:linh_tinh:phuc_duc:2":["linh_tinh","phuc_duc",[],"favourable"],
 "P2:linh_tinh:phuc_duc:3":["linh_tinh","phuc_duc",[],"unfavourable"],
 "P2:van_khuc:phu_mau:2":["van_khuc","phu_mau",[],"unfavourable"],
 "P2:ta_phu:phu_mau:2":["ta_phu","phu_mau",["liem_trinh"],"unfavourable"],
 "P2:ta_phu:phu_mau:3":["ta_phu","phu_mau",[],"unfavourable"],
 "P2:huu_bat:phu_mau:2":["huu_bat","phu_mau",[],"favourable"],
 "P2:huu_bat:phu_mau:3":["huu_bat","phu_mau",[],"unfavourable"],
 "P2:loc_ton:phu_mau:2":["loc_ton","phu_mau",[],"unfavourable"],
 "P2:da_la:phu_mau:2":["da_la","phu_mau",["thai_duong","thai_am"],"unfavourable"],
 "P2:da_la:phu_mau:3":["da_la","phu_mau",[],"unfavourable"],
 "P2:hoa_tinh:phu_mau:2":["hoa_tinh","phu_mau",[],"favourable"],
 "P2M3:pha_quan:menh:25":["pha_quan","menh",["tu_vi"],"favourable"],
 "P2M3:pha_quan:menh:26":["pha_quan","menh",[],"favourable"],
 "P2M3:pha_quan:menh:27":["pha_quan","menh",["tu_vi"],"favourable"],
 "P2M3:pha_quan:menh:28":["pha_quan","menh",[],"unfavourable"],
 "P2M3:pha_quan:menh:29":["pha_quan","menh",["liem_trinh"],"unfavourable"],
 "P2:van_khuc:tai_bach:3":["van_khuc","tai_bach",[],"favourable"],
 "P2:van_khuc:tai_bach:4":["van_khuc","tai_bach",[],"favourable"],
 "P2:ta_phu:tu_tuc:4":["ta_phu","tu_tuc",[],"neutral"],
 "P2:ta_phu:tu_tuc:5":["ta_phu","tu_tuc",[],"unfavourable"],
 "P2:loc_ton:tu_tuc:3":["loc_ton","tu_tuc",[],"mixed"],
 "P2:van_xuong:tat_ach:3":["van_xuong","tat_ach",[],"favourable"],
 "P2:linh_tinh:phuc_duc:4":["linh_tinh","phuc_duc",[],"unfavourable"],
 "P2:ta_phu:menh:5":["ta_phu","menh",[],"favourable"],
 "P2:huu_bat:menh:4":["huu_bat","menh",[],"favourable"],
 "P2:huu_bat:menh:5":["huu_bat","menh",[],"favourable"],
 "P2:hoa_tinh:thien_di:4":["hoa_tinh","thien_di",["linh_tinh"],"unfavourable"],
 "P2:linh_tinh:thien_di:3":["linh_tinh","thien_di",["hoa_tinh"],"unfavourable"],
 "P2:dia_khong:phuc_duc:2":["dia_khong","phuc_duc",["dia_kiep"],"unfavourable"],
 "P2:dia_kiep:phuc_duc:2":["dia_kiep","phuc_duc",["dia_khong"],"unfavourable"],
 ...SUPPORTING_LEVELC_PUBLIC_IDENTITIES,
 ...MAJOR_COMPLETION_PUBLIC_IDENTITIES});
const PUBLIC_FORMATION_IDENTITIES=Object.freeze({
 'P3:formation:phiem_thuy_dao_hoa:1':['tham_lang','menh',['kinh_duong','da_la'],'unfavourable','Phiếm Thủy Đào Hoa'],
 'P3:formation:cu_nhat_dong_cung:1':['cu_mon','menh',['thai_duong'],'favourable','Cự Nhật Đồng Cung'],
 'P3:formation:tham_vu_dong_hanh:1':['tham_lang','menh',['vu_khuc'],'favourable','Tham Vũ Đồng Hành'],
 'P3:formation:nhat_le_trung_thien:1':['thai_duong','menh',[],'mixed','Nhật Lệ Trung Thiên'],
 'P3:formation:phu_bat_giap_menh:1':['ta_phu','menh',['huu_bat'],'favourable','Phụ Bật Giáp Mệnh'],
 'P3:formation:xuong_khuc_giap_menh:1':['van_xuong','menh',['van_khuc'],'favourable','Xương Khúc Giáp Mệnh'],
 'P3:formation:nguyet_sinh_thuong_hai:1':['thai_am','dien_trach',[],'favourable','Nguyệt Sinh Thương Hải'],
 'P3:formation:phu_bat_cung_chu:1':['tu_vi','menh',['ta_phu','huu_bat'],'favourable','Phụ Bật Củng Chủ'],
 'P3:formation:vu_khuc_thu_vien:1':['vu_khuc','menh',[],'favourable','Vũ Khúc Thủ Viên'],
 'P3:formation:tai_loc_giap_ma:1':['thien_ma','menh',['vu_khuc','loc_ton'],'favourable','Tài Lộc Giáp Mã'],
 'P3:formation:nhat_nguyet_chieu_bich:1':['thai_duong','dien_trach',['thai_am'],'favourable','Nhật Nguyệt Chiếu Bích'],
 'P3:formation:luong_trung_hoa_cai:1':['loc_ton','menh',['hoa_loc','dia_khong','dia_kiep'],'unfavourable','Lưỡng Trùng Hoa Cái'],
 'P3:formation:de_ngo_hung_do:1':['tu_vi','menh',['kinh_duong','da_la'],'unfavourable','Đế Ngộ Hung Đồ'],
 'P3:formation:nhat_nguyet_tat_ach:1':['thai_duong','tat_ach',['thai_am'],'unfavourable','Nhật Nguyệt Tật Ách'],
 'P3:formation:khoi_viet_giap_menh:1':['thien_khoi','menh',['thien_viet'],'favourable','Khôi Việt Giáp Mệnh'],
 'P3:formation:hoa_linh_giap_menh:1':['hoa_tinh','menh',['linh_tinh'],'unfavourable','Hỏa Linh Giáp Mệnh'],
 'P3:formation:quyen_loc_sinh_phung:1':['hoa_quyen','menh',['hoa_loc'],'favourable','Quyền Lộc Sinh Phùng'],
 'P3:formation:sinh_bat_phung_thoi:1':['liem_trinh','menh',[],'unfavourable','Sinh Bất Phùng Thời'],
 'P3:formation:tai_du_tu_cuu:1':['vu_khuc','menh',['liem_trinh'],'unfavourable','Tài Dữ Tù Cừu'],
 'P3:formation:nhat_sinh_co_ban:1':['pha_quan','menh',[],'unfavourable','Nhất Sinh Cô Bần'],
 'P3:formation:khong_kiep_giap_menh:1':['hoa_ky','menh',['dia_khong','dia_kiep'],'unfavourable','Không Kiếp Giáp Mệnh'],
 'P3:formation:loc_ma_boi_an:1':['thien_ma','menh',['loc_ton','thien_tuong'],'favourable','Lộc Mã Bội Ấn'],
 'P3:formation:ta_huu_dong_cung:1':['ta_phu','menh',['huu_bat'],'favourable','Tả Hữu Đồng Cung'],
 'P3:formation:am_loc:1':['loc_ton','menh',[],'favourable','Minh Lộc Ám Lộc'],
 'P3:formation:minh_chau_xuat_hai:1':['thai_am','menh',[],'favourable','Minh Châu Xuất Hải'],
 'P3:formation:nguyet_lang_thien_mon:1':['thai_am','menh',[],'favourable','Nguyệt Lãng Thiên Môn'],
 'P3:formation:nhat_nguyet_tat_ach_menh:1':['thai_duong','menh',['thai_am'],'unfavourable','Nhật Nguyệt Tật Ách (Nhánh Cung Mệnh)'],
 'P3:formation:minh_chau_xuat_hai_quan_loc:1':['thai_am','quan_loc',[],'favourable','Minh Châu Xuất Hải (Nhánh Cung Quan Lộc)'],
 'P3:formation:nguyet_lang_thien_mon_quan_loc:1':['thai_am','quan_loc',[],'favourable','Nguyệt Lãng Thiên Môn (Nhánh Cung Quan Lộc)'],
 'P3:formation:kinh_da_giap_menh:1':['loc_ton','menh',['kinh_duong','da_la'],'unfavourable','Kình Đà Giáp Mệnh'],
 // Phase 13G Scope-009 formation public identities (distinct formationName on minh_loc_am_loc_w1:1 per A-CORR-02).
 'P3:formation:co_nguyet_dong_luong:1':['thien_co','menh',['thai_am','thien_dong','thien_luong'],'favourable','Cơ Nguyệt Đồng Lương'],
 'P3:formation:thach_trung_an_ngoc:1':['cu_mon','menh',[],'favourable','Thạch Trung Ẩn Ngọc'],
 'P3:formation:minh_loc_am_loc_w1:1':['loc_ton','menh',['hoa_loc'],'favourable','Minh Lộc Ám Lộc (Toàn Thư)'],
 'P3:formation:that_sat_trieu_dau:1':['that_sat','menh',['tu_vi','thien_phu'],'favourable','Thất Sát Triều Đẩu'],
 'P3:formation:loc_ma_giao_tri:1':['thien_ma','menh',['loc_ton'],'favourable','Lộc Mã Giao Trì'],
 'P3:formation:nhat_nguyet_tinh_minh:1':['thai_duong','menh',['thai_am'],'favourable','Nhật Nguyệt Tịnh Minh'],
 'P3:formation:nhat_nguyet_dong_lam:1':['thai_duong','menh',['thai_am'],'favourable','Nhật Nguyệt Đồng Lâm']
});
export const digestOf=value=>sha256Hex(canonicalJson(value));
export const equal=(a,b)=>canonicalJson(a)===canonicalJson(b);
export const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export const EDITORIAL_FIELDS=Object.freeze(['paragraphs','conditionVi','exclusionVi','cautionVi','detailVi','relationNoticeVi','attributionVi','sourceDisclosureVi']);
export const PUBLIC_FIELDS=Object.freeze(['starId','palace','cohostStarIds','polarity','paragraphs','conditionVi','exclusionVi','cautionVi','sourceExplanationVi','relationNoticeVi','attributionVi','sourceDisclosureVi']);
export const PUBLIC_FORMATION_FIELDS=Object.freeze([...PUBLIC_FIELDS,'formationName']);
// Reject private identifiers, internal tokens, and filesystem syntax in public prose (including all MDC-*/N tokens), while retaining ordinary cát/hung wording.
// LEGACY_EDITORIAL_TEXT preserves loading of immutable pre-revision historical packets (e.g. before V3-QA-10 / REVISIONS-32 removed CSI-D-056); validPublicContent and new revisions enforce PRIVATE_PUBLIC_TEXT.
const LEGACY_EDITORIAL_TEXT=/(?:(?:P[1-7]:|P2M3:|M3:|P3-[IF]-|P5-[CG]-|REL-R-|CSI-v[0-9]+-|v3u-)|\bfile:|\b(?:backend|frontend|scripts|docs|src|test|tests|deploy|node_modules)[\\/]|(?:^|[\s("'“‘[{=:;])(?:\.(?:b3|git|github|agents|cursor)[\\/]|\.{1,2}[\\/]|~[\\/]|[A-Za-z]:[\\/]|[\\/]{1,2})[^\s"'“”‘’<>]+)/iu;
export const PRIVATE_PUBLIC_TEXT=/(?:(?:P[1-7]:|P2M3:|P2S:|M3:|P3-[IF]-|P5-[CG]-|FD-P3-[A-Z0-9-]+|FD-V[0-9]+|W3-(?:PURE|GATED|DISP|W1)-|OD-S6-[A-Z0-9-]+|W1_QUANSHU|T1_TAN_BIEN|tu_hoa_on_star|S6-D3-NATAL|EXT-0[1-9]|RF-P1-|P3C-[A-Z0-9-]+|combo_[0-9]+|definitionDigestV1|passageDigest|REL-R-|CSI-(?:v[0-9]*|D-)[A-Za-z0-9_-]*|CLM-[A-Za-z0-9_.-]+|DE-P[0-9]+-[0-9]+|B3-[A-Z]+-v[0-9]+-[0-9]+|MDC-[A-Z0-9-]+\/[0-9]+|v3u-)|\bai-reviews\b|\bfile:|\b(?:backend|frontend|scripts|docs|src|test|tests|deploy|node_modules)[\\/]|(?:^|[\s("'“‘[{=:;])(?:\.(?:b3|git|github|agents|cursor)[\\/]|\.{1,2}[\\/]|~[\\/]|[A-Za-z]:[\\/]|[\\/]{1,2})[^\s"'“”‘’<>]+)/iu;
export const PUBLIC_MARKUP_CONTROL=/[<>`]|\*\*|\]\(|[\p{Cf}\u2028\u2029\p{Cc}]/u;
const boundedText=(v,re)=>typeof v==='string'&&v.trim().length>0&&v.length<=4000&&!re.test(v);
const TEXT_CACHE=new Map(),PUBLIC_TEXT_CACHE=new Map(),RIGHTS_TEXT_CACHE=new Map();
const TEXT_CACHE_MAX=32768;
const text=v=>{
 if(typeof v!=='string')return false;
 const hit=TEXT_CACHE.get(v);
 if(hit!==undefined)return hit;
 const ok=boundedText(v,LEGACY_EDITORIAL_TEXT);
 if(v.length<=4000&&TEXT_CACHE.size<TEXT_CACHE_MAX)TEXT_CACHE.set(v,ok);
 return ok;
};
const publicText=v=>{
 if(typeof v!=='string')return false;
 const hit=PUBLIC_TEXT_CACHE.get(v);
 if(hit!==undefined)return hit;
 const ok=boundedText(v,PRIVATE_PUBLIC_TEXT)&&!PUBLIC_MARKUP_CONTROL.test(v.replace(/[\t\n\r]/g,''));
 if(v.length<=4000&&PUBLIC_TEXT_CACHE.size<TEXT_CACHE_MAX)PUBLIC_TEXT_CACHE.set(v,ok);
 return ok;
};
// Rights status is internal (RELEASE_GOVERNANCE_V2 OD-REL-03, section 9.1): no served string may state or hint at it. The only public provenance wording is PROVENANCE_NOTE_VI.
export const PUBLIC_RIGHTS_WORDING=/quyền sử dụng|bản quyền|quyền tác giả|giấy phép|\b(?:rights?|copyright|licen[cs]e)\b/iu;
const rightsWordingText=t=>{
 if(typeof t!=='string')return false;
 const hit=RIGHTS_TEXT_CACHE.get(t);
 if(hit!==undefined)return hit;
 const hitWording=PUBLIC_RIGHTS_WORDING.test(t.normalize('NFC'));
 if(t.length<=4000&&RIGHTS_TEXT_CACHE.size<TEXT_CACHE_MAX)RIGHTS_TEXT_CACHE.set(t,hitWording);
 return hitWording;
};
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
const FROZEN_RIGHTS_CACHE=new WeakMap();
export const rightsWordingIn=c=>{
 if(c!==null&&typeof c==='object'&&Object.isFrozen(c)){
  const hit=FROZEN_RIGHTS_CACHE.get(c);
  if(hit!==undefined)return hit;
  const res=servedTexts(c).some(rightsWordingText);
  if(isDeepFrozenPlain(c))FROZEN_RIGHTS_CACHE.set(c,res);
  return res;
 }
 return servedTexts(c).some(rightsWordingText);
};
const editorialWith=(e,check)=>exact(e,EDITORIAL_FIELDS)&&Array.isArray(e.paragraphs)&&e.paragraphs.length>0&&e.paragraphs.length<=8&&e.paragraphs.every(check)&&EDITORIAL_FIELDS.filter(k=>k!=='paragraphs').every(k=>check(e[k]));
export function validEditorial(e){return editorialWith(e,text);}
export function validPublicEditorial(e){return editorialWith(e,publicText);}
// Bounded post-release polarity reconciliations for controlled Level-C supporting units (aligned with supporting-general-basis-79.txt
// and source scope on dao_hoa). Applied strictly via post_release_correction revisions without mutating frozen cohort definitions.
export const V3_LEVELC_POLARITY_CORRECTIONS=Object.freeze({
 ...Object.fromEntries(['menh','phu_mau','phuc_duc','quan_loc','no_boc','thien_di','tat_ach','tu_tuc','phu_the','huynh_de'].map(p=>[`P2:giai_than:${p}:1`,'mixed'])),
 ...Object.fromEntries(['phu_mau','phuc_duc','tai_bach','tu_tuc','phu_the'].map(p=>[`P2:dia_kiep:${p}:1`,'mixed'])),
 ...Object.fromEntries(['phu_mau','phuc_duc','dien_trach','quan_loc','no_boc','thien_di','tat_ach','tai_bach','tu_tuc','phu_the','huynh_de'].map(p=>[`P2:pha_toai:${p}:1`,'mixed'])),
 ...Object.fromEntries(['phu_mau','phuc_duc','dien_trach','quan_loc','no_boc','thien_di','tat_ach','tai_bach','tu_tuc','phu_the','huynh_de'].map(p=>[`P2:luu_ha:${p}:1`,'mixed'])),
 ...Object.fromEntries(['menh','phu_mau','phuc_duc','dien_trach','quan_loc','no_boc','thien_di','tat_ach','tai_bach','tu_tuc','phu_the','huynh_de'].map(p=>[`P2:dao_hoa:${p}:1`,'mixed']))
});
export function publicContentOf(definition,editorialDefinition){
 const a=definition.anchors,e=editorialDefinition.editorial;
 if(!validEditorial(e))throw Error('V3_EDITORIAL_SHAPE');
 const polarity=editorialDefinition.revision?.polarityCorrection??definition.attributes.valence.toLowerCase();
 return {starId:a.hostStarId,palace:a.functionPalaceId,cohostStarIds:a.cohostStarIds,polarity,
  paragraphs:e.paragraphs,conditionVi:e.conditionVi,exclusionVi:e.exclusionVi,cautionVi:e.cautionVi,sourceExplanationVi:e.detailVi,
  relationNoticeVi:e.relationNoticeVi,attributionVi:e.attributionVi,sourceDisclosureVi:e.sourceDisclosureVi,
  ...(definition.scope==='FORMATION'?{formationName:definition.formationName}:{})};
}
/** With a unitId the identity must be that record's exact identity; without one (legacy callers), any registered identity. */
export function validPublicContent(c,unitId){
 const isFormation=unitId!==undefined?Object.hasOwn(PUBLIC_FORMATION_IDENTITIES,unitId):Boolean(c&&typeof c==='object'&&Object.hasOwn(c,'formationName'));
 if(isFormation){
  const fids=unitId===undefined?Object.values(PUBLIC_FORMATION_IDENTITIES):[PUBLIC_FORMATION_IDENTITIES[unitId]];
  return exact(c,PUBLIC_FORMATION_FIELDS)&&fids.some(([star,palace,cohosts,polarity,formationName])=>c.starId===star&&c.palace===palace&&equal(c.cohostStarIds,cohosts)&&c.polarity===polarity&&c.formationName===formationName)
   &&publicText(c.formationName)&&Array.isArray(c.paragraphs)&&c.paragraphs.length>0&&c.paragraphs.length<=8&&c.paragraphs.every(publicText)
   &&PUBLIC_FIELDS.filter(k=>k.endsWith('Vi')).every(k=>publicText(c[k]));
 }
 const ids=unitId===undefined?Object.entries(PUBLIC_IDENTITIES):Object.hasOwn(PUBLIC_IDENTITIES,unitId)?[[unitId,PUBLIC_IDENTITIES[unitId]]]:[];
 return exact(c,PUBLIC_FIELDS)&&ids.some(([uid,[star,palace,cohosts,polarity]])=>c.starId===star&&c.palace===palace&&equal(c.cohostStarIds,cohosts)
  &&(c.polarity===polarity||(Object.hasOwn(V3_LEVELC_POLARITY_CORRECTIONS,uid)&&c.polarity===V3_LEVELC_POLARITY_CORRECTIONS[uid])))
  &&Array.isArray(c.paragraphs)&&c.paragraphs.length>0&&c.paragraphs.length<=8&&c.paragraphs.every(publicText)
  &&PUBLIC_FIELDS.filter(k=>k.endsWith('Vi')).every(k=>publicText(c[k]));
}
export function recordOf(definition,editorialDefinition){
 const starId=tokenOf(definition.unitId),recordId=`${V3_LIBRARY_ID}.${starId}`;
 const publicContent=publicContentOf(definition,editorialDefinition),sourceRevision=digestOf(definition),editorialVersion=digestOf(editorialDefinition);
 const contentDigest=digestOf({schema:V3_CONTENT_SCHEMA,libraryId:V3_LIBRARY_ID,recordId,unitId:definition.unitId,sourceRevision,editorialVersion,publicContent,provenanceDisclosureVi:PROVENANCE_NOTE_VI});
 return {recordId,starId,contentDigest,sourceRevision,editorialVersion,definition,editorialDefinition,publicContent};
}
export function servedTexts(c){return [...(c?.paragraphs??[]),...PUBLIC_FIELDS.filter(k=>k.endsWith('Vi')).map(k=>c?.[k]),...(typeof c?.formationName==='string'?[c.formationName]:[]),PROVENANCE_NOTE_VI];}
