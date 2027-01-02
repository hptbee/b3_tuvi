// Reuse the existing source-pinned /3 preparation and intrinsic/Rule E pipeline. No P3 executable copy.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {types} from 'node:util';
import {loadP2EncodingInputs,compileP2Placement} from '../semantics/interpretationV3/p2Encoding.js';
import {prepareV3P2Unit} from '../semantics/interpretationV3/p2Preparation.js';
import {prepareV3Chart,evaluateV3Batch} from '../semantics/interpretationV3/applicability.js';
import {loadWave1Sources,wave1Blocked} from '../semantics/interpretationV3/wave1Sources.js';
import {loadWave2Sources} from '../semantics/interpretationV3/wave2Sources.js';
import {createP2Integration} from '../semantics/interpretationV3/p2Integration.js';
import {evaluateP2CrossWaveCells} from '../semantics/interpretationV3/crossWave.js';
import {DEFAULT_SCHOOL} from '../../engine/schoolProfile.js';
import {hourBranchIndex} from '../../engine/hourBranch.js';
import {calculationIdentityFromProducer} from '../../engine/calculationIdentity.js';
import {loadPublishedP2QuanLoc} from '../semantics/interpretationV3/p2QuanLoc.js';
import {hasShownTogether} from '../semantics/interpretationV3/quanLocRelations.js';
import {loadPublishedP2SupportingContext,loadPublishedP2SupportingThienKhongDaoContext,loadPublishedP2SupportingTueCaiTuongContext,loadPublishedP2SupportingLuuHaPhaToaiContext,loadPublishedP2SupportingPhaToaiR2Context,loadPublishedP2SupportingKiepSatContext,loadPublishedP2SupportingToanThuWave3Context,loadPublishedP2SupportingToanThuWave3BContext,loadPublishedP2SupportingToanThuWave3CContext,loadPublishedP2SupportingToanThuSupCtxW7Context,loadPublishedP2SupportingToanThuTier1W26Context,loadPublishedP2SupportingToanThuExplicitS004Context,loadPublishedP2SupportingToanThuExplicitExp1Context,loadPublishedP2SupportingToanThuExplicitExp23Context,loadPublishedP2SupportingToanThuExplicitExp4Context,loadPublishedP2SupportingToanThuExplicitP9dContext,loadPublishedP2SupportingToanThuExplicitP10eContext,loadPublishedP2SupportingToanThuExplicitP11cContext,loadPublishedP2SupportingToanThuExplicitP12cContext,loadPublishedP2SupportingToanThuExplicitP12cRem3Context,loadPublishedP2SupportingLevelCContext,loadPublishedP2SupportingP13fJ1SupContext} from '../semantics/interpretationV3/p2SupportingContext.js';
import {loadPublishedP2TaiBach} from '../semantics/interpretationV3/p2TaiBach.js';
import {loadPublishedP2Palaces} from '../semantics/interpretationV3/p2Palaces.js';
import {loadPublishedP2MajorCompletion} from '../semantics/interpretationV3/p2MajorCompletion.js';
import {TRUSTED_FORMATION_CONVENTIONS,TRUSTED_FORMATION_DEFINITIONS} from '../semantics/formationsV3/catalogV1.js';
import {FORMATION_DEFINITIONS_W1_PURE_7,loadW1FormationSources,evaluateW1Formation} from '../semantics/formationsV3/catalogW1.js';
import {FORMATION_DEFINITIONS_W1_EXT_33,FORMATION_DEFINITIONS_PHASE5B_MING_W1,FORMATION_DEFINITIONS_SCOPE007_MING_W1,evaluateW1ExtFormation,resolveD3FiveProfileUnanimousCarrier} from '../semantics/formationsV3/catalogW1Ext.js';
import {evaluateScope006FormationReadiness} from '../semantics/formationsV3/scope006FormationReadiness.js';
import {publicFormationLifecycleFor} from '../semantics/formationsV3/formationLifecycleMetadata.js';
import {evaluateDynamicFormationLifecycle} from '../semantics/formationsV3/lifecycleEngine.js';
import {prepareFormationChart,formationChartRecord} from '../semantics/formationsV3/chartFacts.js';
import {evaluateFormation} from '../semantics/formationsV3/evaluate.js';
import {loadFormationSources} from '../semantics/formationsV3/sources.js';
import {applyD2Policy,d2UnitEligibility,definitionDigestV1,attachFormationToPalace,formationStarPeers,isScope006CapabilityAuthorized,isScope007FormationAuthorized,isScope009FormationAuthorized,SCOPE009_DEFINITION_PROFILES} from '../semantics/domainContracts/d2FormationAuthority.js';
import {inspectAuthority,activeDecisions,decisionLanes,DECISION_LANES,simulationExtras,COMBINED_AUTHORITY_MODE} from '../semantics/domainContracts/authority.js';
import {DK} from '../semantics/domainContracts/contracts.js';
import {createD1Hook} from '../semantics/domainContracts/d1Brightness.js';
import {PILOT_UNIT_ID,REF001_UNIT_IDS,REF001_COHORT_UNIT_IDS,WAVE_UNIT_IDS,PHA_QUAN_MENH_R2_UNIT_IDS,PREPARED_PALACE_UNIT_IDS,TAI_BACH_UNIT_IDS,PALACE_FAMILY_UNIT_IDS,QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,QUAN_LOC_REQUIRED_RELATION_PAIRS,SUPPORTING_CONTEXT_UNIT_IDS,SUPPORTING_KHONG_DAO_UNIT_IDS,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,SUPPORTING_LUU_PHA_UNIT_IDS,SUPPORTING_KIEP_SAT_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,SUPPORTING_J1_SUP_P13F_UNIT_IDS,SUPPORTING_LEVELC_UNIT_IDS,P3_FORMATION_UNIT_IDS,P3_SCOPE009_FORMATION_UNIT_IDS,MAJOR_COMPLETION_UNIT_IDS} from './v3Content.js';
// The withheld base of P2:pha_toai:menh:1 is superseded by its r2 encoding; only the Lưu Hà units execute from the base descriptor.
const SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS=Object.freeze(['P2:pha_toai:menh:1']);
const SUPPORTING_LUU_PHA_BASE_EXECUTED_UNIT_IDS=Object.freeze(SUPPORTING_LUU_PHA_UNIT_IDS.filter(id=>!SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS.includes(id)));
const SUPPORTING_P12C_REM3_UNIT_IDS=Object.freeze(['P2:ta_phu:tu_tuc:4','P2:ta_phu:tu_tuc:5','P2:van_xuong:tat_ach:3']);
const SUPPORTING_P12C_BASE_EXECUTED_UNIT_IDS=Object.freeze(SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS.filter(id=>!SUPPORTING_P12C_REM3_UNIT_IDS.includes(id)));
// Quan Lộc r2 major-star successor that declares P2-reachable decision keys (MDC-P2SETS/1).
const QUAN_LOC_DECISION_UNIT_IDS=Object.freeze(['P2:tu_vi:quan_loc:1','P2:that_sat:quan_loc:1','P2:thai_am:quan_loc:1','P2:liem_trinh:quan_loc:1']);
const QUAN_LOC_DECISION_UNIT_SET=new Set(QUAN_LOC_DECISION_UNIT_IDS);
const REF001_EXECUTED_IDS=Object.freeze([...REF001_UNIT_IDS,...REF001_COHORT_UNIT_IDS,...PREPARED_PALACE_UNIT_IDS]);
const OWNER_MODES=new Set(['OWNER_ADOPTION',COMBINED_AUTHORITY_MODE]);
const CANONICAL_DIGEST_FORBIDDEN_KEYS=new Set(['__proto__','constructor','prototype']);
const CANONICAL_DIGEST_MAX_DEPTH=32;
const CANONICAL_DIGEST_MAX_NODES=4096;
function hasProxyOrAccessorDeep(v,seen=new WeakSet(),depth=0,budget={count:0}){if(v===null||v===undefined)return false;const t=typeof v;if(t==='function'||t==='bigint'||t==='symbol')return true;if(t!=='object')return false;if(types.isProxy(v))return true;if(depth>CANONICAL_DIGEST_MAX_DEPTH||++budget.count>CANONICAL_DIGEST_MAX_NODES)return true;if(seen.has(v))return true;seen.add(v);try{const isArr=Array.isArray(v);const proto=Object.getPrototypeOf(v);if(isArr?proto!==Array.prototype:(proto!==Object.prototype&&proto!==null))return true;if(Object.getOwnPropertySymbols(v).length>0)return true;const keys=Object.getOwnPropertyNames(v);if(isArr){if(v.length>CANONICAL_DIGEST_MAX_NODES||keys.length!==v.length+1)return true;for(let i=0;i<v.length;i+=1)if(keys[i]!==String(i))return true;if(keys[v.length]!=='length')return true;}for(const k of keys){if(CANONICAL_DIGEST_FORBIDDEN_KEYS.has(k))return true;const d=Object.getOwnPropertyDescriptor(v,k);if(!d||d.get!==undefined||d.set!==undefined||hasProxyOrAccessorDeep(d.value,seen,depth+1,budget))return true;}return false;}catch{return true;}finally{seen.delete(v);}}
export const canonicalDefDigest=def=>{if(!def||typeof def!=='object'||types.isProxy(def)||Array.isArray(def)||hasProxyOrAccessorDeep(def))return null;if(Object.hasOwn(def,'definitionDigestV1')){const core=Object.create(null);for(const k of Object.keys(def)){if(k!=='definitionDigestV1')core[k]=def[k];}return definitionDigestV1(core);}return definitionDigestV1(def);};
const P3_FORMATION_UNIT_SET=new Set(P3_FORMATION_UNIT_IDS);
const P3_D2_BASE=Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT']);
const P3_D2P3=Object.freeze([...P3_D2_BASE,'MDC-D2P3/1#D2P-3']);
const P3_FORMATION_SPECS=Object.freeze({
 'P3:formation:phiem_thuy_dao_hoa:1':Object.freeze({
  tier:'PILOT_TB',definitionId:'FD-P3-28',formationId:'combo_28',
  definitionDigestV1:'3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'PARTIAL',
  requiredDecisions:Object.freeze([...P3_D2_BASE,'MDC-D8A/1#D8A-SOLO'])
 }),
 'P3:formation:cu_nhat_dong_cung:1':Object.freeze({
  tier:'TIER_1_D2P3',definitionId:'FD-V07A',formationId:'combo_07',
  definitionDigestV1:'8efc1e4d77394a4b83a29221a76565129db1a43a11737274cb1cf4041cbf967f',
  anchorPalaceId:'menh',researchDecision:'CONFLICT',formulaComparison:'PARTIAL',
  requiredDecisions:P3_D2P3
 }),
 'P3:formation:tham_vu_dong_hanh:1':Object.freeze({
  tier:'TIER_1_D2P3',definitionId:'FD-V12A',formationId:'combo_12',
  definitionDigestV1:'3f8bc2004c2dbfc3e42a16afdb3bbd9072e5c7c6269e8cfc54f717732b4c3f8d',
  anchorPalaceId:'menh',researchDecision:'CONFLICT',formulaComparison:'MATCH',
  requiredDecisions:P3_D2P3
 }),
 'P3:formation:nhat_le_trung_thien:1':Object.freeze({
  tier:'TIER_1_D2P3',definitionId:'FD-V55A',formationId:'combo_55',
  definitionDigestV1:'3d6aa31077f2a0d57d98af6b4bf862d84609b1511d8b115840f54df2bdeef9f5',
  anchorPalaceId:'menh',researchDecision:'CONFLICT',formulaComparison:'MATCH',
  requiredDecisions:P3_D2P3
 }),
 'P3:formation:phu_bat_giap_menh:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-01-PATTERNS-19',formationId:'patterns-19',
  definitionDigestV1:'5a88aaae8fe593f6239f137f1ae9ea26de61240287b3652a0b352229d2a3999a',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:xuong_khuc_giap_menh:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-02-PATTERNS-20',formationId:'patterns-20',
  definitionDigestV1:'07fba04cf7bc6c5c5df13ecad2766265462d458c7f4467a9649c5bc9ae0adad5',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:nguyet_sinh_thuong_hai:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-03-DINGGUI-04',formationId:'dinggui-04',
  definitionDigestV1:'590606862784939e1766d93a0fbe899d4345646b6a3aa122a442efbb2beb8a34',
  anchorPalaceId:'dien_trach',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:phu_bat_cung_chu:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-04-DINGGUI-05',formationId:'dinggui-05',
  definitionDigestV1:'9df65f8d78a6d8ad8865b7962b3e34a96e92820cddc8b4a9fd1e25c2a29233d8',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:vu_khuc_thu_vien:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-05-DINGGUI-18',formationId:'dinggui-18',
  definitionDigestV1:'361545b24bd45b4c44449da776d1a1663d89fcb1fdb02b1c44c72b48196b1352',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:tai_loc_giap_ma:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-06-DINGFU-03',formationId:'dingfu-03',
  definitionDigestV1:'838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON'])
 }),
 'P3:formation:nhat_nguyet_chieu_bich:1':Object.freeze({
  tier:'TIER_2_W1',definitionId:'W3-PURE-07-DINGFU-05',formationId:'dingfu-05',
  definitionDigestV1:'26efa3afeb29ed6149edafabd17dda7b37c6ca720e67bedc5a99f88f263a5389',
  anchorPalaceId:'dien_trach',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:P3_D2_BASE
 }),
 'P3:formation:luong_trung_hoa_cai:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-09-DINGPIN-08',formationId:'dingpin-08',
  definitionDigestV1:'a7f2f96340842f05ad33f42e3271d88dcbb68f2f64a501377c28361c5294fad6',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),cohort:'docs/engineering/release-preparation/p3-formations-w12/luong-trung-hoa-cai/candidate.authored.json',primarySourceId:'W1-DINGJU-C-55',passageDigest:'b7c9c537f662160e565ce5a8adc202d674190b181663385d86f4087e21e76a69',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-D3-NATAL'])
 }),
 'P3:formation:de_ngo_hung_do:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-02-COMBO_44',formationId:'combo_44',
  definitionDigestV1:'6fd0861b1c04743166cb6265e48bca501464c9e1ece89eaf1bb285efd1ef10be',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),cohort:'docs/engineering/release-preparation/p3-formations-w12/de-ngo-hung-do/candidate.authored.json',primarySourceId:'W1-TONGYUAN-D-40',passageDigest:'cbe4bd5021de1b5ee8a7e715d615a4f0c5d8ee8564a97d32e52bb74b15fc832b',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-D3-NATAL'])
 }),
 'P3:formation:nhat_nguyet_tat_ach:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-03-COMBO_45',formationId:'combo_45',
  definitionDigestV1:'55704730bccb9da05ed58a1d9c2ec40a66a1edbf30e3076ba37b5193b6d9422a',
  anchorPalaceId:'tat_ach',requireAnchorPalaceMatch:'LUMINARY_KHONG_TAT_ACH',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),cohort:'docs/engineering/release-preparation/p3-formations-w12/nhat-nguyet-tat-ach/candidate.authored.json',primarySourceId:'W1-TONGYUAN-D-152',passageDigest:'2f89f00ee302d22689028c7d9c6916de11e3943af541cf36e67ed51a290fa4f9',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:khoi_viet_giap_menh:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-DISP-20-PATTERNS_21',formationId:'patterns-21',
  definitionDigestV1:'50568125cc75946dc7ca0e6dc1a9cb8e54ca3dd8d128f0119acad3ef01fff533',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS']),cohort:'docs/engineering/release-preparation/p3-formations-w12/khoi-viet-giap-menh/candidate.authored.json',primarySourceId:'W1-TONGYUAN-E-159',passageDigest:'8e0c966c37bc6314387875b724b7156b0f572cc8e66e209f4cd48ce3046cd9fc',requiredSuffixes:Object.freeze(['S6-D2P3-EXT','S6-D2P8-OPS'])
 }),
 'P3:formation:hoa_linh_giap_menh:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-DISP-21-PATTERNS_27',formationId:'patterns-27',
  definitionDigestV1:'a102942432fa022e5068b14f43dc8f4c7a6221774e18147b5b6a14faa779ad53',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS']),cohort:'docs/engineering/release-preparation/p3-formations-w12/hoa-linh-giap-menh/candidate.authored.json',primarySourceId:'W1-TONGYUAN-E-151',passageDigest:'fd854b7bebe94d9b2e281507e868d7d8bda0148b51e533585adb96ad7a85c155',requiredSuffixes:Object.freeze(['S6-D2P3-EXT','S6-D2P8-OPS'])
 }),
 'P3:formation:quyen_loc_sinh_phung:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-05-DINGGUI-22',formationId:'dinggui-22',
  definitionDigestV1:'cba82aac6c4faf416802c4be6b7417dcef3acd88e7b019f17224b71408df573b',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),cohort:'docs/engineering/release-preparation/p3-formations-w12/quyen-loc-sinh-phung/candidate.authored.json',primarySourceId:'W1-DINGJU-C-47',passageDigest:'f34d9f899eeee38261a68a840b7e645966d6df1a542dc88a27804b10face1f44',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-D1-MENH','S6-D3-NATAL'])
 }),
 'P3:formation:sinh_bat_phung_thoi:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-06-DINGPIN-01',formationId:'dingpin-01',
  definitionDigestV1:'4abe93d75d5792dca7014e48a30b2245f9fd078fc6f650770617e10354b709d5',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),cohort:'docs/engineering/release-preparation/p3-formations-w12/sinh-bat-phung-thoi/candidate.authored.json',primarySourceId:'W1-DINGJU-C-52',passageDigest:'479c80489176baf06f88d85f6dfb06e60eb772eeb541f0c299199a7d0005afc1',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:tai_du_tu_cuu:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-07-DINGPIN-05',formationId:'dingpin-05',
  definitionDigestV1:'337006f2a0baac340b65fd156f404c937a3b265fe6ce6fc3fe3513c472c4ba9c',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS']),cohort:'docs/engineering/release-preparation/p3-formations-w12/tai-du-tu-cuu/candidate.authored.json',primarySourceId:'W1-DINGJU-C-54',passageDigest:'169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',requiredSuffixes:Object.freeze(['S6-D2P8-OPS'])
 }),
 'P3:formation:nhat_sinh_co_ban:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-08-DINGPIN-06',formationId:'dingpin-06',
  definitionDigestV1:'194b8c0df144001b639f7e6e105e1a48247d908190f1e2413ef436cbeb90f0b9',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH']),cohort:'docs/engineering/release-preparation/p3-formations-w12/nhat-sinh-co-ban/candidate.authored.json',primarySourceId:'W1-DINGJU-C-54',passageDigest:'169cfa8ef12d35ade1e62fab8593f39e5b36e66e335fc48ed7523267528b553d',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-D1-MENH'])
 }),
 'P3:formation:khong_kiep_giap_menh:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-W1-COMBO_57',formationId:'combo_57',
  definitionDigestV1:'4739e1f3d6906238948d11a3368ad71cba51696c19774d9c8850b61d288f26f3',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),cohort:'docs/engineering/release-preparation/p3-formations-w12/khong-kiep-giap-menh/candidate.authored.json',primarySourceId:'W1-SHISI-A-30-34',passageDigest:'5b60ded0d2f869654cec537b6b12257e69a851c425efa407a01ceec878cbdee3',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-D3-NATAL'])
 }),
 'P3:formation:loc_ma_boi_an:1':Object.freeze({
  tier:'TIER_3_SCOPE007_W1EXT',definitionId:'W3-DISP-22-DINGGUI_08_V2',formationId:'dinggui-08',
  definitionDigestV1:'45192723512a6604dd2379675f52b2f93aa998543423058de4ec6bf3dba3a0a6',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET','MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62']),cohort:'docs/engineering/release-preparation/p3-formations-w12/loc-ma-boi-an/candidate.authored.json',primarySourceId:'W1-DINGJU-C-38',passageDigest:'f54b2f35f4e9b150ef8d5941fd01c557e51fe22026d2cd227269d87dca975e20'
 }),
 'P3:formation:ta_huu_dong_cung:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-03',formationId:'combo_36',
  definitionDigestV1:'ddb6ef350f536b8304349d445d5b6655b750c76cfa32a1f35ab026b47b4f8b52',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE']),requiredSuffixes:Object.freeze(['S6-D2P7-PREFACE'])
 }),
 'P3:formation:am_loc:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-P3-33',formationId:'combo_33',
  definitionDigestV1:'21c6f26c122365b4ea306871bd76958ee5236af111fdc9e299c882bc3d658ea6',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),requiredSuffixes:Object.freeze(['S6-D2P7-PREFACE','S6-D2P8-OPS','S6-D3-NATAL'])
 }),
 'P3:formation:minh_chau_xuat_hai:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-P3-06',formationId:'combo_06',
  definitionDigestV1:'b4ee569b68590cd9ded44d2236178226b09dbc87cee9e136afc9467c58f1421b',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'THAI_AM_TY',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),requiredSuffixes:Object.freeze(['S6-D2P3-EXT','S6-D2P7-PREFACE','S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:nguyet_lang_thien_mon:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-04',formationId:'combo_09',
  definitionDigestV1:'7dba51cab569f0e8d61bfc3680311bf80df91abf22ba10ac170ec26a669185de',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'THAI_AM_HOI',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),requiredSuffixes:Object.freeze(['S6-D2P7-PREFACE','S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:nhat_nguyet_tat_ach_menh:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-GATED-03-COMBO_45',formationId:'combo_45',
  definitionDigestV1:'55704730bccb9da05ed58a1d9c2ec40a66a1edbf30e3076ba37b5193b6d9422a',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'LUMINARY_KHONG_MENH',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),cohort:'docs/engineering/release-preparation/p3-formations-p9e4/nhat-nguyet-tat-ach-menh/candidate.authored.json',primarySourceId:'W1-TONGYUAN-D-152',passageDigest:'2f89f00ee302d22689028c7d9c6916de11e3943af541cf36e67ed51a290fa4f9',requiredSuffixes:Object.freeze(['S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:minh_chau_xuat_hai_quan_loc:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-P3-06',formationId:'combo_06',
  definitionDigestV1:'b4ee569b68590cd9ded44d2236178226b09dbc87cee9e136afc9467c58f1421b',
  anchorPalaceId:'quan_loc',requireAnchorPalaceMatch:'THAI_AM_TY_QUAN_LOC',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),requiredSuffixes:Object.freeze(['S6-D2P3-EXT','S6-D2P7-PREFACE','S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:nguyet_lang_thien_mon_quan_loc:1':Object.freeze({
  tier:'TIER_3_SCOPE006_TB',definitionId:'FD-04',formationId:'combo_09',
  definitionDigestV1:'7dba51cab569f0e8d61bfc3680311bf80df91abf22ba10ac170ec26a669185de',
  anchorPalaceId:'quan_loc',requireAnchorPalaceMatch:'THAI_AM_HOI_QUAN_LOC',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG']),requiredSuffixes:Object.freeze(['S6-D2P7-PREFACE','S6-D2P8-OPS','S6-SP01-KONG'])
 }),
 'P3:formation:kinh_da_giap_menh:1':Object.freeze({
  tier:'TIER_3_SCOPE006_W1EXT',definitionId:'W3-W1-COMBO_58',formationId:'combo_58',
  definitionDigestV1:'fcdcabad9fd33a0fbd89d8e90dc1ee22c929fff001ec6e39417e4bb05dd78a5a',
  anchorPalaceId:'menh',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D1-MENH','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-D3/1#L-10']),cohort:'docs/engineering/release-preparation/p3-formations-w12/kinh-da-giap-menh/candidate.authored.json',primarySourceId:'W1-SHISI-B-26-30',passageDigest:'f89951e7c107142f30daa6778836b2c64da6bdfeb3ba5e977234c8c380f94bad',requiredSuffixes:Object.freeze(['S6-D2P7-PREFACE','S6-D2P8-OPS','S6-D1-MENH','S6-D3-NATAL'])
 }),
 // Phase 13G Scope-009 Category-C adopted formations (7 new bindings + existing tai_loc_giap_ma:1 = 8 adopted; 37 total bindings).
 // All 5 held definitions (FD-01, FD-P3-27, W3-GATED-04-DINGGUI-01, FD-P3-25, W3-DISP-24-DINGFU_02) remain permanently excluded.
 'P3:formation:co_nguyet_dong_luong:1':Object.freeze({
  tier:'TIER_4_SCOPE009_TB',definitionId:'FD-06',formationId:'combo_03',
  definitionDigestV1:'c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'CO_NGUYET_DONG_LUONG_MENH',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP','MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC'])
 }),
 'P3:formation:thach_trung_an_ngoc:1':Object.freeze({
  tier:'TIER_4_SCOPE009_W1EXT',definitionId:'W3-GATED-01-COMBO_15',formationId:'combo_15',
  definitionDigestV1:'177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'THACH_TRUNG_AN_NGOC_MENH',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10']),
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/thach-trung-an-ngoc/candidate.authored.json',primarySourceId:'W1-SHISI-A-90-92',passageDigest:'26a631c3d11dd465a14ff3d6f69c6065013372952446154e721cb84444fb8aa2'
 }),
 'P3:formation:minh_loc_am_loc_w1:1':Object.freeze({
  tier:'TIER_4_SCOPE009_W1EXT',definitionId:'W3-DISP-23-DINGGUI_25',formationId:'dinggui-25',
  definitionDigestV1:'3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'MINH_LOC_AM_LOC_W1_MENH',researchDecision:'AI_ACCEPTED',formulaComparison:'MATCH',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-D3-NATAL','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED','MDC-D3/1#L-10']),
  cohort:'docs/engineering/release-preparation/p3-formations-p13g/minh-loc-am-loc-w1/candidate.authored.json',primarySourceId:'W1-GUSUI-G-118-119',passageDigest:'2eef57d9869aa60d0fc77e37abfe947a1ff33df4ace9897b0249d16237cd0739'
 }),
 'P3:formation:that_sat_trieu_dau:1':Object.freeze({
  tier:'TIER_4_SCOPE009_TB',definitionId:'FD-V11A',formationId:'combo_11',
  definitionDigestV1:'b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'THAT_SAT_TRIEU_DAU_MENH',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 'P3:formation:loc_ma_giao_tri:1':Object.freeze({
  tier:'TIER_4_SCOPE009_TB',definitionId:'FD-P3-19',formationId:'combo_19',
  definitionDigestV1:'d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'LOC_MA_GIAO_TRI_MENH',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR'])
 }),
 'P3:formation:nhat_nguyet_tinh_minh:1':Object.freeze({
  tier:'TIER_4_SCOPE009_TB',definitionId:'FD-V05A',formationId:'combo_05',
  definitionDigestV1:'1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'NHAT_NGUYET_TINH_MINH_MENH',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 }),
 'P3:formation:nhat_nguyet_dong_lam:1':Object.freeze({
  tier:'TIER_4_SCOPE009_TB',definitionId:'FD-V38B',formationId:'combo_38',
  definitionDigestV1:'531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a',
  anchorPalaceId:'menh',requireAnchorPalaceMatch:'NHAT_NGUYET_DONG_LAM_MENH',researchDecision:'AI_ACCEPTED',
  requiredDecisions:Object.freeze(['MDC-D2/1#D2-DIGEST','MDC-D2/1#D2-STRUCT','MDC-D2/1#D2-UNIT','MDC-SCOPE006-FORM/2#S6-D2P3-EXT','MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE','MDC-SCOPE006-FORM/2#S6-D2P8-OPS','MDC-SCOPE006-FORM/2#S6-SP01-KONG','MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED'])
 })
});
export const P3_FORMATION_BINDINGS=Object.freeze(Object.assign(
 Object.create(null),
 Object.fromEntries(Object.entries(P3_FORMATION_SPECS).map(([unitId,spec])=>[
  unitId,
  Object.freeze({
   definitionId:spec.definitionId,
   formationId:spec.formationId,
   anchorPalaceId:spec.anchorPalaceId,
   tier:spec.tier
  })
 ]))
));
const REF001_EXECUTED_SET=new Set(REF001_EXECUTED_IDS);
const WAVE_UNIT_SET=new Set(WAVE_UNIT_IDS);
const PHA_QUAN_MENH_R2_UNIT_SET=new Set(PHA_QUAN_MENH_R2_UNIT_IDS);
const PALACE_FAMILY_UNIT_SET=new Set(PALACE_FAMILY_UNIT_IDS);
const P2_NEG_SETTLE_FAMILY_SET=new Set([...TAI_BACH_UNIT_IDS,...QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS]);
const SUP_CTX_DECISION_SET=new Set([...SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,...SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,...SUPPORTING_J1_SUP_P13F_UNIT_IDS,...SUPPORTING_LEVELC_UNIT_IDS,...MAJOR_COMPLETION_UNIT_IDS]);
const indexInventoryCells=(inventory,unitIds)=>{
 const byId=new Map();
 for(const row of inventory){
  let list=byId.get(row.unitId);
  if(!list){list=[];byId.set(row.unitId,list);}
  list.push(row);
 }
 const cells=new Map();
 for(const id of unitIds){
  const rows=byId.get(id);
  if(!rows||rows.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:rows[0].palaceId,starId:rows[0].starId}));
 }
 return cells;
};
import {V3_WAVE_COHORTS} from './v3Inputs.js';
const prepareChart=(chart,calculationIdentity)=>prepareV3Chart(chart,{engineVersion:'b3-normalized-natal-v1',schoolId:DEFAULT_SCHOOL.id,calendarConvention:'b3-vietnamese-utc7/v1',brightnessProfile:null,tuHoaTable:'RUNTIME_ENGINE',chuMenhBy:DEFAULT_SCHOOL.chuMenhBy,hourBranch:hourBranchIndex(chart.input.hour),...calculationIdentityFromProducer(calculationIdentity)});
const closure=(seed,relations)=>{const ids=new Set(seed);let changed=true;while(changed){changed=false;for(const r of relations)if(ids.has(r.left)||ids.has(r.right)){for(const id of [r.left,r.right])if(!ids.has(id)){ids.add(id);changed=true;}}}return ids;};
function ref001HandlesAndCells(root){
 const {packet,...context}=loadP2EncodingInputs(root);
 const relations=JSON.parse(fs.readFileSync(path.join(root,'docs/knowledge/research/v3-domain-rulings-p1/relations.json'),'utf8'));
 const cells=new Map();
 const handles=[...closure(REF001_EXECUTED_IDS,relations.relations)].map(id=>{
  const raw=packet.units.find(u=>u.unitId===id);if(!raw)throw Error('V3_MISSING_SOURCE_UNIT');
  const source={...context,raw},compiled=compileP2Placement(source);
  if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,source,relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');
  if(REF001_EXECUTED_SET.has(id))cells.set(id,Object.freeze({palaceId:raw.palace,starId:raw.starId}));
  return prepared.handle;
 });
 return {handles,cells};
}
/**
 * One pinned wave family (the same files and hashes the private Wave 1 / Wave 2 registries verify), compiled for the
 * released units it holds plus their full relation closure, so every Rule E peer (including literal absence guards for
 * blocked peers and external clauses) is evaluated with the unit. Wave 1 and Wave 2 relations never name a unit of the
 * other family (Wave 2 externals stay literal absence guards), so each family's closure is complete on its own.
 */
function familyRegistry(sources,externalPrefix,seedIds=WAVE_UNIT_IDS){
 const units=sources.contexts.flatMap(c=>c.packet.units),known=new Set(units.map(u=>u.unitId));
 const seed=seedIds.filter(id=>known.has(id));if(!seed.length)return null;
 const ids=closure(seed,sources.relations.relations),handles=[];
 // Every closure id must be a unit of this family (compiled, or blocked and evaluated by its literal absence guard) or an
 // external guard: otherwise a Rule E peer would silently be missing.
 for(const id of ids)if(!known.has(id)&&!id.startsWith(externalPrefix))throw Error('V3_WAVE_CLOSURE_INCOMPLETE');
 for(const {packet,context} of sources.contexts)for(const raw of packet.units){
  if(!ids.has(raw.unitId)||wave1Blocked(raw))continue;
  const input={...context,raw},compiled=compileP2Placement(input);if(!compiled.valid)throw Error('V3_UNIT_NOT_EXECUTABLE');
  const prepared=prepareV3P2Unit(compiled.unit,input,sources.relations);if(!prepared.valid)throw Error('V3_UNIT_NOT_PREPARED');
  handles.push(prepared.handle);
 }
 // The cell of each released unit is read from its own source unit (never parsed from the id).
 const cells=new Map();
 for(const id of seed){
  const raw=units.filter(u=>u.unitId===id&&!wave1Blocked(u));
  if(raw.length!==1)throw Error('V3_MISSING_SOURCE_UNIT');
  cells.set(id,Object.freeze({palaceId:raw[0].palace,starId:raw[0].starId}));
 }
 return {registry:createP2Integration(handles),cells};
}
/** Phá Quân Mệnh clean-slate r2 successors (:25..:29) + Wave 1a relation closure, evaluated through the same cross-wave evaluator. */
function phaQuanMenhR2Registry(root){
 const fam=familyRegistry(loadWave1Sources(root,{r2Successors:true}),'W1-EXTERNAL-',PHA_QUAN_MENH_R2_UNIT_IDS);
 if(!fam)throw Error('V3_MISSING_SOURCE_UNIT');
 for(const id of PHA_QUAN_MENH_R2_UNIT_IDS)if(!fam.cells.has(id))throw Error('V3_MISSING_SOURCE_UNIT');
 return {registries:[fam.registry],cells:fam.cells};
}
function waveRegistry(root){
 for(const pin of V3_WAVE_COHORTS){
  const unitsText=fs.readFileSync(path.join(root,pin.units),'utf8').replaceAll('\r\n','\n');
  if(createHash('sha256').update(unitsText).digest('hex')!==pin.unitsSha256)throw Error('V3_WAVE_UNITS_PIN_MISMATCH');
 }
 const families=[familyRegistry(loadWave1Sources(root),'W1-EXTERNAL-'),familyRegistry(loadWave2Sources(root,{isolatedThatSat19:true}),'W2-EXTERNAL-')].filter(Boolean);
 const cells=new Map();
 for(const f of families)for(const [id,cell] of f.cells){if(cells.has(id))throw Error('V3_WAVE_DUPLICATE_UNIT');cells.set(id,cell);}
 for(const id of WAVE_UNIT_IDS)if(!cells.has(id))throw Error('V3_MISSING_SOURCE_UNIT');
 return {registries:families.map(f=>f.registry),cells};
}
/**
 * Tài Bạch (non-Menh) pinned families. The loader compiles and prepares all 24 managed Tài Bạch / Thiên Di / Nô Bộc units after verifying their complete reviewed peer
 * closure, evaluated through the same cross-wave evaluator as the wave path (no second evaluator). The cell of
 * each unit is read from its own source unit. Built lazily once per executor so the Ref001 and Menh paths pay nothing.
 */
function taiBachRegistry(root){
 const loaded=loadPublishedP2TaiBach(root);
 return {registries:loaded.registries??[loaded.registry],cells:indexInventoryCells(loaded.inventory,TAI_BACH_UNIT_IDS)};
}
/** P2 palace families: same compiler and complete verified peer/dispute closure, without unrelated legacy preparation. */
// Same-ID source successors (palace-successor-pins.v1.json) replace their frozen units in place, so the executed definition is the one
// the release record carries (v3Inputs.js V3_PALACE_SOURCE_SUCCESSORS substitutes the same successor).
function palaceRegistry(root){
 const loaded=loadPublishedP2Palaces(root,{unitSuccessors:true});
 return {registries:loaded.registries??[loaded.registry],cells:indexInventoryCells(loaded.inventory,PALACE_FAMILY_UNIT_IDS)};
}
/**
 * Quan Lộc uses the same cross-wave evaluator and complete verified peer/dispute closure.
 * The fixed published closure is built once on first use; a failed build stays cached closed.
 * Blocked units and units missing required SHOWN_TOGETHER relations remain non-executable.
 */
function quanLocRegistry(root){
 // The r2 successor encodings (CO-1 supporting-star exclusion of P2:that_sat:quan_loc:2) replace their batch-1 units in place, so the
 // executed definition is the one the release record carries (deriveQuanLocBatch1Records substitutes the same successor).
 const loaded=loadPublishedP2QuanLoc(root);
 const cells=indexInventoryCells(loaded.inventory,QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS);
 for(const [a,b] of QUAN_LOC_REQUIRED_RELATION_PAIRS)if(!hasShownTogether(loaded.relations.relations,a,b))throw Error('V3_QUAN_LOC_RELATION_MISSING');
 return {registries:loaded.registries??[loaded.registry],cells};
}
// Same source-pinned /3 preparation and cross-wave guard as the existing families; never a second interpreter.
function supportingContextRegistry(root,loader=loadPublishedP2SupportingContext,unitIds=SUPPORTING_CONTEXT_UNIT_IDS){
 const loaded=loader(root);
 return {registries:loaded.registries??[loaded.registry],cells:indexInventoryCells(loaded.inventory,unitIds)};
}
/**
 * executor(chart, unitId, calendarCertainty, {underDecision, calculationIdentity}) -> applicability row for one released unit, or null. The runtime
 * passes the certainty of its own calendar conversion; the wave path hands it to the cross-wave guard, which yields NOT_EVALUABLE
 * for anything but 'COMPUTED' (the runtime has already refused such charts before calling).
 * `underDecision` (wave and palace-family units only): evaluate under the owner domain-contract `capability` given at construction. Without that
 * capability the call returns null (fail closed); a record that does not declare a decision is never evaluated this way.
 */
export function createPublishedP2Executor(root,{capability=null}={}){
 return createP2Executor(root,{capability});
}

// Private draft witness path for the exact Scope-009 successor of the still-held
// A2 Tài Lộc Giáp Mã record. These are two identities at one unitId, not a
// publication replacement. The public factory above never selects this path.
const TAI_LOC_SCOPE009_UNIT='P3:formation:tai_loc_giap_ma:1';
const TAI_LOC_A2_DIGEST='04cdbb2649440892720b08fcdf54470faf98d643a3e374c98c6f1d11199a9293';
const TAI_LOC_SCOPE009_DRAFT_DIGEST='5bac434b5dee255daad9133703136018b1f1553dfa7701417c63e7d080469917';
const TAI_LOC_SCOPE009_DRAFT_KEYS=Object.freeze([
 ...P3_D2_BASE,DK.S6_D2P3_EXT,DK.S6_D2P8_OPS,DK.S9_BARE_LOC_TON
]);
const TAI_LOC_SCOPE009_DRAFT_SPEC=Object.freeze({
 ...P3_FORMATION_SPECS[TAI_LOC_SCOPE009_UNIT],requiredDecisions:TAI_LOC_SCOPE009_DRAFT_KEYS
});
const exactDecisionSet=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(k=>a.includes(k));

/** Build one non-public witness executor, only after proving the exact old held
 * record, new draft, source/lineage and adopted Scope-009 capability. It never
 * changes or emits a release record, ledger entry, or editorial decision.
 */
export async function createScope009TaiLocDraftExecutor(root,{capability=null,draftRecord=null}={}){
 try{
  // Fail closed before loading source derivation or any registry.
  if(!draftRecord||hasProxyOrAccessorDeep(draftRecord)||draftRecord.contentDigest!==TAI_LOC_SCOPE009_DRAFT_DIGEST)return null;
  const def=FORMATION_DEFINITIONS_W1_PURE_7.find(d=>d.definitionId===TAI_LOC_SCOPE009_DRAFT_SPEC.definitionId);
  const profile=SCOPE009_DEFINITION_PROFILES[TAI_LOC_SCOPE009_DRAFT_SPEC.definitionId];
  const ctx={anchorPalaceId:'menh',usage:'source_bound',conventions:[]};
  if(!def||profile?.rulingKey!==DK.S9_BARE_LOC_TON||!exactDecisionSet(profile.requiredAuthorityKeys,TAI_LOC_SCOPE009_DRAFT_KEYS)
   ||!isScope009FormationAuthorized(def,capability,ctx))return null;
  // Only this private entry point loads the source derivation modules.
  const {deriveP3FormationRecords,deriveScope009FormationCandidateRecords,V3_P3_FORMATION_REGISTRATIONS,V3_P3_SCOPE009_FORMATION_CANDIDATES}=await import('./v3Inputs.js');
  const {parseStrictJson}=await import('../stars/starReleaseGates.js');
  const {equal}=await import('./v3Content.js');
  const read=p=>fs.readFileSync(path.join(root,p),'utf8');
  const oldRecords=deriveP3FormationRecords(read).filter(r=>r.definition.unitId===TAI_LOC_SCOPE009_UNIT);
  const draftRecords=deriveScope009FormationCandidateRecords(read).filter(r=>r.definition.unitId===TAI_LOC_SCOPE009_UNIT);
  if(oldRecords.length!==1||draftRecords.length!==1)return null;
  const [old]=oldRecords,[draft]=draftRecords;
  if(old.contentDigest!==TAI_LOC_A2_DIGEST||draft.contentDigest!==TAI_LOC_SCOPE009_DRAFT_DIGEST||!equal(draft,draftRecord)
   ||old.definition.lineage.candidateId!=='RF-P1-W1-dingfu-03'||draft.definition.lineage.candidateId!=='RF-P13G-W1-dingfu-03'
   ||old.starId!==draft.starId||old.definition.definitionDigestV1!==draft.definition.definitionDigestV1
   ||old.definition.passageDigest!==draft.definition.passageDigest
   ||!exactDecisionSet(draft.editorialDefinition.servedUnder?.decisions,TAI_LOC_SCOPE009_DRAFT_KEYS))return null;
  const oldPin=V3_P3_FORMATION_REGISTRATIONS.find(p=>p.unitId===TAI_LOC_SCOPE009_UNIT);
  const draftPin=V3_P3_SCOPE009_FORMATION_CANDIDATES.find(p=>p.unitId===TAI_LOC_SCOPE009_UNIT);
  if(oldPin?.candidateId!=='RF-P1-W1-dingfu-03'||draftPin?.candidateId!=='RF-P13G-W1-dingfu-03')return null;
  const pkg=parseStrictJson(read(draftPin.cohort).replaceAll('\r\n','\n'));
  if(pkg.publication!=='WITHHELD'||pkg.reviewStatus!=='NOT_REVIEWED'||pkg.interpretationAllowed!==false
   ||pkg.definitionRef?.supersedesPhaseA2ContentDigest!==TAI_LOC_A2_DIGEST)return null;
  const release=parseStrictJson(read('backend/src/knowledge/v3Release/v3-release.v1.json').replaceAll('\r\n','\n'));
  const ledger=parseStrictJson(read('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json').replaceAll('\r\n','\n'));
  const publicRows=release.candidates.filter(r=>r.candidateId===old.starId);
  const ledgerRows=ledger.entries.filter(r=>r.starId===old.starId);
  if(publicRows.length!==1||!equal(publicRows[0],{candidateId:old.starId,publication:'withheld'})||ledgerRows.length!==1)return null;
  const l=ledgerRows[0];
  if(l.recordId!==old.recordId||l.contentDigest!==old.contentDigest||l.sourceRevision!==old.sourceRevision
   ||l.editorialVersion!==old.editorialVersion||!Array.isArray(l.aiVerification)||l.aiVerification.length!==0
   ||!equal(l.sourceAuthentication,{status:'UNRESOLVED'})||!equal(l.rights,{status:'UNRESOLVED'}))return null;
  if(fs.readdirSync(path.join(root,'docs/knowledge/releases/v3-interpretation-units/ai-reviews')).some(name=>name.startsWith(old.starId+'-')))return null;
  const execute=createP2Executor(root,{capability,scope009TaiLocDraft:true});
  return Object.freeze((chart,unitId,certainty,opts)=>unitId===TAI_LOC_SCOPE009_UNIT?execute(chart,unitId,certainty,opts):null);
 }catch{return null;}
}

function createP2Executor(root,{capability=null,scope009TaiLocDraft=false}={}){
 let ref001=null,ref001Cells=null;
 try{const loaded=ref001HandlesAndCells(root);ref001=loaded.handles;ref001Cells=loaded.cells;}catch(e){ref001=null;ref001Cells=null;console.error(`V3 Ref001 registry unavailable: ${e?.message??e}`);}
 let ref001CrossWave=undefined;
 const ensureRef001CrossWave=()=>{
  if(ref001CrossWave===undefined){
   try{ref001CrossWave=ref001&&ref001Cells?{registries:[createP2Integration(ref001)],cells:ref001Cells}:null;}
   catch(e){ref001CrossWave=null;console.error(`V3 Ref001 cross-wave registry unavailable: ${e?.message??e}`);}
  }
  return ref001CrossWave;
 };
 let wave;try{wave=waveRegistry(root);}catch(e){wave=null;console.error(`V3 wave registry unavailable: ${e?.message??e}`);}
 // Fixed palace source is prepared once per executor, never per selected star.
 let palaces;try{palaces=palaceRegistry(root);}catch(e){palaces=null;console.error(`V3 palace-family registry unavailable: ${e?.message??e}`);}
 // Each optional family loads lazily on its first selected unit (or explicitly via warmUnits). A failed build stays null: fail closed.
 const families=[
  {ids:TAI_BACH_UNIT_IDS,load:()=>taiBachRegistry(root),onError:()=>'V3 Tài Bạch registry unavailable'},
  {ids:SUPPORTING_CONTEXT_UNIT_IDS,load:()=>supportingContextRegistry(root),onError:e=>`V3 supporting registry unavailable (context): ${e?.message??e}`},
  {ids:SUPPORTING_KHONG_DAO_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingThienKhongDaoContext,SUPPORTING_KHONG_DAO_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (thien_khong_dao): ${e?.message??e}`},
  {ids:SUPPORTING_TUE_CAI_TUONG_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingTueCaiTuongContext,SUPPORTING_TUE_CAI_TUONG_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (tue_cai_tuong): ${e?.message??e}`},
  // The r2 successor encoding of P2:pha_toai:menh:1 replaces its withheld base in place; the base loader excludes it.
  {ids:SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingPhaToaiR2Context,SUPPORTING_LUU_PHA_SUCCESSOR_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (pha_toai_r2): ${e?.message??e}`},
  {ids:SUPPORTING_LUU_PHA_BASE_EXECUTED_UNIT_IDS,matchIds:SUPPORTING_LUU_PHA_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingLuuHaPhaToaiContext,SUPPORTING_LUU_PHA_BASE_EXECUTED_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (luu_pha): ${e?.message??e}`},
  {ids:SUPPORTING_KIEP_SAT_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingKiepSatContext,SUPPORTING_KIEP_SAT_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (kiep_sat): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3Context,SUPPORTING_TOAN_THU_WAVE3_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_w3): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3BContext,SUPPORTING_TOAN_THU_WAVE3_B_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_w3b): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuWave3CContext,SUPPORTING_TOAN_THU_WAVE3_C_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_w3c): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuSupCtxW7Context,SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_supctx_w7): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuTier1W26Context,SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_tier1_w26): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitS004Context,SUPPORTING_TOAN_THU_EXPLICIT_S004_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_s004): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitExp1Context,SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_exp1): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitExp23Context,SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_exp23): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitExp4Context,SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_exp4): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitP9dContext,SUPPORTING_TOAN_THU_EXPLICIT_P9D_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_p9d): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitP10eContext,SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_p10e): ${e?.message??e}`},
  {ids:SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitP11cContext,SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_p11c): ${e?.message??e}`},
  {ids:SUPPORTING_P12C_REM3_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitP12cRem3Context,SUPPORTING_P12C_REM3_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_p12c_rem3): ${e?.message??e}`},
  {ids:SUPPORTING_P12C_BASE_EXECUTED_UNIT_IDS,matchIds:SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingToanThuExplicitP12cContext,SUPPORTING_P12C_BASE_EXECUTED_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (toan_thu_explicit_p12c): ${e?.message??e}`},
  {ids:SUPPORTING_J1_SUP_P13F_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingP13fJ1SupContext,SUPPORTING_J1_SUP_P13F_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (j1_sup_p13f): ${e?.message??e}`},
  {ids:SUPPORTING_LEVELC_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2SupportingLevelCContext,SUPPORTING_LEVELC_UNIT_IDS),onError:e=>`V3 supporting registry unavailable (levelc_derived): ${e?.message??e}`},
  {ids:MAJOR_COMPLETION_UNIT_IDS,load:()=>supportingContextRegistry(root,loadPublishedP2MajorCompletion,MAJOR_COMPLETION_UNIT_IDS),onError:e=>`V3 major completion registry unavailable: ${e?.message??e}`},
  {ids:PHA_QUAN_MENH_R2_UNIT_IDS,load:()=>phaQuanMenhR2Registry(root),onError:e=>`V3 Pha Quan Menh r2 registry unavailable: ${e?.message??e}`},
  {ids:QUAN_LOC_BATCH1_CANDIDATE_UNIT_IDS,load:()=>quanLocRegistry(root),onError:()=>'V3 Quan Lộc registry unavailable'},
 ];
 const familyByUnitId=new Map();
 for(const entry of families)for(const id of (entry.matchIds??entry.ids))if(!familyByUnitId.has(id))familyByUnitId.set(id,entry);
 const ensureFamily=entry=>{
  if(entry.state===undefined){try{entry.state=entry.load();}catch(e){entry.state=null;console.error(entry.onError(e));}}
  return entry.state;
 };
 let formationState=undefined;
 const ensureFormationRegistry=()=>{
  if(formationState===undefined){
   try{
    const tbPool=new Map(TRUSTED_FORMATION_DEFINITIONS.map(d=>[d.definitionId,d]));
    const w1Pool=new Map(FORMATION_DEFINITIONS_W1_PURE_7.map(d=>[d.definitionId,d]));
    const w1ExtPool=new Map([...FORMATION_DEFINITIONS_W1_EXT_33,...FORMATION_DEFINITIONS_PHASE5B_MING_W1,...FORMATION_DEFINITIONS_SCOPE007_MING_W1].map(d=>[d.definitionId,d]));
    const tbDefs=[],w1Defs=[],allDefs=new Map(),w1ExtSources=new Map();
    for(const spec of Object.values(P3_FORMATION_SPECS)){
     const isW1Ext=spec.tier==='TIER_3_SCOPE006_W1EXT'||spec.tier==='TIER_3_SCOPE007_W1EXT'||spec.tier==='TIER_4_SCOPE009_W1EXT';
     const def=isW1Ext?w1ExtPool.get(spec.definitionId):spec.tier==='TIER_2_W1'?w1Pool.get(spec.definitionId):tbPool.get(spec.definitionId);
     if(!def||def.formationId!==spec.formationId||canonicalDefDigest(def)!==spec.definitionDigestV1)throw Error('V3_FORMATION_DEFINITION_DIGEST_MISMATCH');
     allDefs.set(def.definitionId,def);
     if(isW1Ext){
      const pkg=JSON.parse(fs.readFileSync(path.join(root,spec.cohort),'utf8').replaceAll('\r\n','\n'));
      const span=pkg.sources?.find(s=>s.id===spec.primarySourceId&&s.hashMethod==='LF_SPAN_NO_TERMINAL_LF');
      if(!span||span.sha256!==spec.passageDigest)throw Error('V3_FORMATION_EXT_SPAN_PIN');
      const fullText=fs.readFileSync(path.join(root,span.path),'utf8').replaceAll('\r\n','\n');
      if(createHash('sha256').update(fullText,'utf8').digest('hex')!==span.fullFileSha256)throw Error('V3_FORMATION_EXT_FILE_PIN');
      const sliced=fullText.split('\n').slice(span.startLine-1,span.endLine).join('\n');
      if(sliced!==span.original||createHash('sha256').update(sliced,'utf8').digest('hex')!==span.sha256)throw Error('V3_FORMATION_EXT_SLICE_PIN');
      w1ExtSources.set(spec.definitionId,{digestVerified:true,literalFound:true,state:'COMPLETE'});
     }else if(spec.tier==='TIER_2_W1')w1Defs.push(def);else tbDefs.push(def);
    }
    const tbSources=loadFormationSources(root,tbDefs);
    const w1Sources=loadW1FormationSources(root,w1Defs);
    formationState={defs:allDefs,tbSources,w1Sources,w1ExtSources};
   }catch(e){formationState=null;console.error(`V3 formation registry unavailable: ${e?.message??e}`);}
  }
  return formationState;
 };
 const V2_LANE_PREFIXES=['MDC-D2/1#','MDC-SCOPE006-FORM/2#','MDC-SCOPE007-FORM/1#','MDC-SCOPE009-FORM/1#','MDC-D3/1#','MDC-D1-D6/1#','MDC-BR-COMPLETE/1#'];
 const collectBrightnessLeaves=(node,out=[])=>{
  if(!node||typeof node!=='object')return out;
  if(node.op==='brightness'||(node.op==='tu_hoa_on_star'&&Array.isArray(node.brightnessGrades)&&node.brightnessGrades.length>0))out.push(node);
  if(Array.isArray(node.items))for(const it of node.items)collectBrightnessLeaves(it,out);
  if(node.item)collectBrightnessLeaves(node.item,out);
  return out;
 };
 const evalS6D1Node=(node,chart,d1Hook,d1Env,d3Opts,d3Active,evalCtx={})=>{
  if(!node||typeof node!=='object')return 'UNRESOLVED';
  if(node.op==='not'){
   const v=evalS6D1Node(node.item,chart,d1Hook,d1Env,d3Opts,d3Active,evalCtx);
   return v==='APPLIES'?'DOES_NOT_APPLY':v==='DOES_NOT_APPLY'?'APPLIES':'UNRESOLVED';
  }
  if(node.op==='and'){
   const vals=(node.items??[]).map(it=>evalS6D1Node(it,chart,d1Hook,d1Env,d3Opts,d3Active,evalCtx));
   if(vals.includes('DOES_NOT_APPLY'))return 'DOES_NOT_APPLY';
   if(vals.includes('UNRESOLVED'))return 'UNRESOLVED';
   return vals.length?'APPLIES':'UNRESOLVED';
  }
  if(node.op==='or'){
   const vals=(node.items??[]).map(it=>evalS6D1Node(it,chart,d1Hook,d1Env,d3Opts,d3Active,evalCtx));
   if(vals.includes('APPLIES'))return 'APPLIES';
   if(vals.includes('UNRESOLVED'))return 'UNRESOLVED';
   return vals.length?'DOES_NOT_APPLY':'UNRESOLVED';
  }
  const menh=chart.palaces?.find(p=>p.functionId==='menh');
  if(!menh)return 'UNRESOLVED';
  if(node.op==='stars_in_zone'){
   if(node.target!=='menh'||(node.at!=null&&node.at!=='target'))return 'UNRESOLVED';
   const ids=Array.isArray(node.starIds)?node.starIds:[];
   const hits=ids.map(id=>menh.stars.some(s=>s.starId===id));
   return (node.quantifier==='any'?hits.some(Boolean):hits.every(Boolean))?'APPLIES':'DOES_NOT_APPLY';
  }
  if(node.op==='flank_split'){
   if(node.target!=='menh'||!Number.isInteger(menh.branchId)||menh.branchId<1||menh.branchId>12)return 'UNRESOLVED';
   const ids=Array.isArray(node.starIds)?node.starIds:[];
   if(ids.length!==2)return 'UNRESOLVED';
   const prevBranch=((menh.branchId-2+12)%12)+1,nextBranch=(menh.branchId%12)+1;
   const prevP=chart.palaces?.find(p=>Number(p.branchId)===prevBranch);
   const nextP=chart.palaces?.find(p=>Number(p.branchId)===nextBranch);
   if(!prevP||!nextP)return 'UNRESOLVED';
   const has=(p,id)=>Array.isArray(p.stars)&&p.stars.some(s=>s.starId===id);
   return ((has(prevP,ids[0])&&has(nextP,ids[1]))||(has(prevP,ids[1])&&has(nextP,ids[0])))?'APPLIES':'DOES_NOT_APPLY';
  }
  if(node.op==='tu_hoa'){
   if(!d3Active||node.target!=='menh'||(node.at!=null&&node.at!=='target'))return 'UNRESOLVED';
   const ids=Array.isArray(node.starIds)?node.starIds:[node.huaId].filter(Boolean);
   if(!ids.length)return 'UNRESOLVED';
   const vals=ids.map(huaId=>{
    const resolved=resolveD3FiveProfileUnanimousCarrier(huaId,chart,d3Opts,'$');
    if(!resolved.ok)return 'UNRESOLVED';
    return menh.stars.some(s=>s.starId===resolved.carrierId)?'APPLIES':'DOES_NOT_APPLY';
   });
   if(node.quantifier==='any'){
    if(vals.includes('APPLIES'))return 'APPLIES';
    return vals.includes('UNRESOLVED')?'UNRESOLVED':'DOES_NOT_APPLY';
   }
   if(vals.includes('DOES_NOT_APPLY'))return 'DOES_NOT_APPLY';
   return vals.includes('UNRESOLVED')?'UNRESOLVED':'APPLIES';
  }
  if(node.op==='brightness'){
   if(node.target!=='menh'||(node.at!=null&&node.at!=='target'))return 'UNRESOLVED';
   if(!menh.stars.some(s=>s.starId===node.starId))return 'DOES_NOT_APPLY';
   const grades=Array.isArray(node.grade)?node.grade:(typeof node.grade==='string'?node.grade.split('|'):[node.grade]);
   const r=d1Hook({op:'brightness',star:node.starId,target:'menh',grades},'condition','$',d1Env);
   return r?.status==='MATCH'?'APPLIES':r?.status==='NO_MATCH'?'DOES_NOT_APPLY':'UNRESOLVED';
  }
  if(node.op==='tu_hoa_on_star'){
   if(!d3Active||node.target!=='menh'||(node.at!=null&&node.at!=='target'))return 'UNRESOLVED';
   const resolved=resolveD3FiveProfileUnanimousCarrier(node.huaId,chart,d3Opts,'$');
   if(!resolved.ok)return 'UNRESOLVED';
   if(typeof node.sourceStarId==='string'&&node.sourceStarId.length>0&&resolved.carrierId!==node.sourceStarId)return 'DOES_NOT_APPLY';
   if(!menh.stars.some(s=>s.starId===resolved.carrierId))return 'DOES_NOT_APPLY';
   if(Array.isArray(node.brightnessGrades)&&node.brightnessGrades.length>0){
    const r=d1Hook({op:'brightness',star:resolved.carrierId,target:'menh',grades:[...node.brightnessGrades]},'condition','$',d1Env);
    return r?.status==='MATCH'?'APPLIES':r?.status==='NO_MATCH'?'DOES_NOT_APPLY':'UNRESOLVED';
   }
   return 'APPLIES';
  }
  if(node.op==='undefined_set'){
   if(evalCtx.side==='exclusion'&&evalCtx.definitionId==='W3-W1-COMBO_58'&&evalCtx.allowCombo58NonGatingCatTinh===true&&node.label==='cát tinh (吉星)')return 'DOES_NOT_APPLY';
   return 'UNRESOLVED';
  }
  return 'UNRESOLVED';
 };
 const capReport=capability?inspectAuthority(capability):null;
 const capActive=capability?activeDecisions(capability):null;
 const capLanes=capability?decisionLanes(capability):null;
 const p2NegSettleActive=Boolean(capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false
  &&capActive&&capLanes&&((capActive.has(DK.P2_SCOPE1_LISTED_PAIR_NEG)&&capLanes[DK.P2_SCOPE1_LISTED_PAIR_NEG]===DECISION_LANES.V2)
   ||(capActive.has(DK.P2_EX1_ENTRY_TAIL_EXCL)&&capLanes[DK.P2_EX1_ENTRY_TAIL_EXCL]===DECISION_LANES.V2)));
 const menhRuleENonnetActive=Boolean(capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false
  &&capActive&&capLanes&&capActive.has(DK.OD_MENH_RULE_E_NONNET_01)&&Object.hasOwn(capLanes,DK.OD_MENH_RULE_E_NONNET_01)&&capLanes[DK.OD_MENH_RULE_E_NONNET_01]===DECISION_LANES.V2);
 let cachedD1Hook=null;
 const getD1Hook=()=>(cachedD1Hook??=createD1Hook({
  profiles:simulationExtras(capability)?.d1Profiles??null,
  dnCombined:capActive.has(DK.DN_COMBINED)&&capLanes?.[DK.DN_COMBINED]===DECISION_LANES.V2,
  mvPair:capActive.has(DK.BR_MV_PAIR)&&capLanes?.[DK.BR_MV_PAIR]===DECISION_LANES.V2
 }));
 const runFormation=(chart,unitId,calendarCertainty,underDecision,includeDynamicLifecycle=false)=>{
  if(calendarCertainty!=='COMPUTED'||!underDecision||!capability)return null;
  const useTaiLocDraft=scope009TaiLocDraft&&unitId===TAI_LOC_SCOPE009_UNIT;
  const spec=useTaiLocDraft?TAI_LOC_SCOPE009_DRAFT_SPEC:(Object.hasOwn(P3_FORMATION_SPECS,unitId)?P3_FORMATION_SPECS[unitId]:null);if(!spec)return null;
  const report=capReport,active=capActive,lanes=capLanes;
  if(!(report&&OWNER_MODES.has(report.mode)&&report.adopted===true&&report.simulated===false&&lanes&&spec.requiredDecisions.every(d=>active.has(d)&&(!V2_LANE_PREFIXES.some(p=>d.startsWith(p))||(Object.hasOwn(lanes,d)&&lanes[d]===DECISION_LANES.V2)))))return null;
  const reg=ensureFormationRegistry();if(!reg)return null;
  const def=reg.defs.get(spec.definitionId);
  if((useTaiLocDraft||unitId===TAI_LOC_SCOPE009_UNIT)&&!isScope009FormationAuthorized(def,capability,{anchorPalaceId:spec.anchorPalaceId,usage:'source_bound',conventions:[]}))return null;
  if(spec.tier==='TIER_4_SCOPE009_TB'||spec.tier==='TIER_4_SCOPE009_W1EXT'){
   const profile=Object.hasOwn(SCOPE009_DEFINITION_PROFILES,spec.definitionId)?SCOPE009_DEFINITION_PROFILES[spec.definitionId]:null;
   if(!profile||!def)return null;
   if(profile.menhOnly&&spec.anchorPalaceId!=='menh')return null;
   const evS9=spec.tier==='TIER_4_SCOPE009_TB'?reg.tbSources.get(spec.definitionId):reg.w1ExtSources.get(spec.definitionId);
   const evS9Ok=Boolean(evS9&&evS9.digestVerified===true&&evS9.literalFound===true
    &&(evS9.state==='COMPLETE'||(spec.tier==='TIER_4_SCOPE009_TB'&&(evS9.state==='CONFLICT'||evS9.state==='INCOMPLETE'))));
   if(!evS9Ok)return null;
   const preparedF=prepareFormationChart({chart,provenance:{kind:'ENGINE_CAST'}});
   if(!preparedF.valid)return null;
   const recF=formationChartRecord(preparedF.handle);
   const fChart=recF?.chart;
   if(!fChart)return null;
   const markersKnown=recF?.markersKnown===true;
   if(profile.requiresMarkersKnown&&!markersKnown)return null;
   const menhPalace=fChart.palaces?.find(p=>p.functionId==='menh');
   const isVcdMenh=Boolean(menhPalace&&!menhPalace.stars?.some(s=>s.category==='chinh_tinh'));
   // A-CORR-04 (SEC-03 + D-5): FD-V05A / FD-V38B execute ONLY on VCD Mệnh; non-VCD Mệnh settles cleanly
   // to convention-free DOES_NOT_APPLY once authority is verified, never mutating Mệnh occupancy or polluting undetermined.
   if(profile.requiresSec03VcdMenhGuard&&!isVcdMenh){
    const authPreCheck=isScope009FormationAuthorized(def,capability,{
     anchorPalaceId:spec.anchorPalaceId,markersKnown,sec03VcdMenhGuardVerified:true,
     hasBreakingOrBeneficUndefinedSet:false,brContest:false,nonMenhBrightness:false,isD5TuTuc:false,conventions:[],usage:'source_bound'
    });
    if(!authPreCheck)return null;
    return {unitId,result:'DOES_NOT_APPLY',conventions:[]};
   }
   const authOk=isScope009FormationAuthorized(def,capability,{
    anchorPalaceId:spec.anchorPalaceId,markersKnown,sec03VcdMenhGuardVerified:isVcdMenh,
    hasBreakingOrBeneficUndefinedSet:false,brContest:false,nonMenhBrightness:false,isD5TuTuc:false,conventions:[],usage:'source_bound'
   });
   if(!authOk)return null;
   const hasReq=k=>spec.requiredDecisions.includes(k)&&active.has(k);
   const d3Active=hasReq('MDC-SCOPE006-FORM/2#S6-D3-NATAL')&&hasReq('MDC-D3/1#L-10');
   const d3Opts={d3TuHoaActive:d3Active,d3AllTuHoaUnanimousActive:d3Active};
   const s9HoiHop=hasReq('MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC');
   const s9MultiSchool=hasReq('MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED');
   const authorizedGates={
    d2p3AllowedReadings:hasReq('MDC-SCOPE006-FORM/2#S6-D2P3-EXT'),
    d2p7NonGatingPreface:hasReq('MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'),
    d2p8CompleteEvidence:hasReq('MDC-SCOPE006-FORM/2#S6-D2P8-OPS')||s9HoiHop,
    d2Struct:active.has('MDC-D2/1#D2-STRUCT'),
    d3AllTuHoa:d3Active,
    d3CarrierByStem:d3Active,
    d3UnanimousLoc:d3Active,
    sp01Marker:hasReq('MDC-SCOPE006-FORM/2#S6-SP01-KONG'),
    ...(s9HoiHop?{d2p5ConventionAssignment:{'CONV-HOI-HOP-ZONE':'tam_phuong_tu_chinh'}}:{}),
    ...(s9MultiSchool?{s9MultiSchoolContested:true}:{})
   };
   const evalRes=evaluateScope006FormationReadiness(spec.definitionId,preparedF.handle,{simulatedScope006Gates:authorizedGates});
   if(!evalRes||!evalRes.ok)return null;
   let effectiveStatus=evalRes.structuralStatus;
   const wrapB=b=>(((b-1)%12)+12)%12+1;
   const palaceAt=b=>fChart.palaces?.find(p=>Number(p.branchId)===b);
   const hasStar=(p,sid)=>Boolean(p?.stars?.some(s=>s.starId===sid));
   const NHI_HOP={1:2,2:1,3:12,4:11,5:10,6:9,7:8,8:7,9:6,10:5,11:4,12:3};
   // A-CORR-05: requireAnchorPalaceMatch enforced across all Scope-009 formations.
   if(effectiveStatus==='APPLIES'&&spec.requireAnchorPalaceMatch){
    if(spec.requireAnchorPalaceMatch==='CO_NGUYET_DONG_LUONG_MENH'){
     const b=menhPalace?.branchId;
     const zonePalaces=Number.isInteger(b)?[b,wrapB(b+4),wrapB(b+8),wrapB(b+6)].map(palaceAt):[];
     const allFour=['thien_co','thai_am','thien_dong','thien_luong'].every(sid=>zonePalaces.some(p=>hasStar(p,sid)));
     if(!allFour)effectiveStatus='DOES_NOT_APPLY';
    }else if(spec.requireAnchorPalaceMatch==='THACH_TRUNG_AN_NGOC_MENH'){
     const b=menhPalace?.branchId;
     if(!(menhPalace&&(b===1||b===7)&&hasStar(menhPalace,'cu_mon'))){
      effectiveStatus='DOES_NOT_APPLY';
     }else{
      const tamHop=[b,wrapB(b+4),wrapB(b+8)].map(palaceAt);
      const huaStatuses=['hoa_khoa','hoa_quyen','hoa_loc'].map(hid=>{
       const r=resolveD3FiveProfileUnanimousCarrier(hid,fChart,d3Opts,'$');
       if(!r.ok)return 'UNRESOLVED';
       return tamHop.some(p=>hasStar(p,r.carrierId))?'APPLIES':'DOES_NOT_APPLY';
      });
      effectiveStatus=huaStatuses.includes('APPLIES')?'APPLIES':huaStatuses.includes('UNRESOLVED')?'UNRESOLVED':'DOES_NOT_APPLY';
     }
    }else if(spec.requireAnchorPalaceMatch==='MINH_LOC_AM_LOC_W1_MENH'){
     const b=menhPalace?.branchId;
     const nhiPalace=Number.isInteger(b)?palaceAt(NHI_HOP[b]):null;
     const r=resolveD3FiveProfileUnanimousCarrier('hoa_loc',fChart,d3Opts,'$');
     if(!menhPalace||!nhiPalace)effectiveStatus='DOES_NOT_APPLY';
     else if(!r.ok)effectiveStatus='UNRESOLVED';
     else{
      const br1=hasStar(menhPalace,'loc_ton')&&hasStar(nhiPalace,r.carrierId);
      const br2=hasStar(menhPalace,r.carrierId)&&hasStar(nhiPalace,'loc_ton');
      const br3=hasStar(menhPalace,'loc_ton')&&r.carrierId==='thien_co'&&hasStar(menhPalace,'thien_co');
      if(!(br1||br2||br3))effectiveStatus='DOES_NOT_APPLY';
     }
    }else if(spec.requireAnchorPalaceMatch==='THAT_SAT_TRIEU_DAU_MENH'){
     const b=menhPalace?.branchId;
     const opp=Number.isInteger(b)?palaceAt(wrapB(b+6)):null;
     if(!((b===3||b===9)&&hasStar(menhPalace,'that_sat')&&hasStar(opp,'tu_vi')&&hasStar(opp,'thien_phu')))effectiveStatus='DOES_NOT_APPLY';
    }else if(spec.requireAnchorPalaceMatch==='LOC_MA_GIAO_TRI_MENH'){
     const b=menhPalace?.branchId;
     const opp=Number.isInteger(b)?palaceAt(wrapB(b+6)):null;
     if(!(hasStar(menhPalace,'thien_ma')&&hasStar(opp,'loc_ton')))effectiveStatus='DOES_NOT_APPLY';
    }else if(spec.requireAnchorPalaceMatch==='NHAT_NGUYET_TINH_MINH_MENH'){
     const b=menhPalace?.branchId;
     const ok=isVcdMenh&&((b===2&&hasStar(palaceAt(1),'thai_duong')&&hasStar(palaceAt(12),'thai_am'))
      ||(b===8&&hasStar(palaceAt(4),'thai_duong')&&hasStar(palaceAt(12),'thai_am')));
     if(!ok)effectiveStatus='DOES_NOT_APPLY';
    }else if(spec.requireAnchorPalaceMatch==='NHAT_NGUYET_DONG_LAM_MENH'){
     const b=menhPalace?.branchId;
     const ok=isVcdMenh&&((b===2&&hasStar(palaceAt(8),'thai_duong')&&hasStar(palaceAt(8),'thai_am'))
      ||(b===8&&hasStar(palaceAt(2),'thai_duong')&&hasStar(palaceAt(2),'thai_am')));
     if(!ok)effectiveStatus='DOES_NOT_APPLY';
    }else{
     effectiveStatus='UNRESOLVED';
    }
   }
   const attachment=attachFormationToPalace({result:{status:effectiveStatus},functionId:spec.anchorPalaceId,anchors:def.anchors,via:'ANCHOR'});
   if(!attachment.attached||attachment.matchedAnchor!==spec.anchorPalaceId)return null;
   const peers=formationStarPeers({formations:[{definitionId:def.definitionId,unitId}],starUnits:[],relations:[]});
   const lifecycle=publicFormationLifecycleFor(spec.definitionId);
   if(effectiveStatus==='APPLIES'){
    let dynamicLifecycle=null;
    if(includeDynamicLifecycle===true){
     const dynLc=evaluateDynamicFormationLifecycle(spec.definitionId,preparedF.handle,{
      authorizationStatus:`RELEASED:${report.mode}`,
      d3TuHoaActive:Boolean(d3Active),
      d3AllTuHoaUnanimousActive:Boolean(d3Active),
      sp01MarkerActive:Boolean(authorizedGates.sp01Marker),
      ext01ThanActive:Boolean(authorizedGates.d2p8CompleteEvidence),
      ...(s9HoiHop?{conventionAssignment:{'CONV-HOI-HOP-ZONE':'tam_phuong_tu_chinh'}}:{})
     });
     dynamicLifecycle=dynLc.found&&dynLc.ok===true?{
      ok:true,
      primaryLifecycleState:dynLc.canonicalLifecycle.primaryLifecycleState,
      activeStates:dynLc.canonicalLifecycle.activeStates,
      axes:dynLc.canonicalLifecycle.axes,
      transitions:dynLc.canonicalLifecycle.transitions,
      bothBreakAndRescuePreserved:dynLc.canonicalLifecycle.bothBreakAndRescuePreserved,
      scoring:dynLc.scoring,
      netting:dynLc.netting,
      precedence:dynLc.precedence,
      explainability:dynLc.explainability
     }:null;
    }
    const vcdNonOccupancyGuard=profile.requiresSec03VcdMenhGuard
     ?Object.freeze({sec03VcdMenhVerified:true,borrowedStarsMutateOccupancy:false,residentMajorStarsInMenh:Object.freeze([])})
     :null;
    return {
     unitId,
     result:'APPLIES_UNDER_CONVENTION',
     conventions:[],
     domainContracts:{authorityMode:report.mode,adopted:true,simulated:false,lifted:true,flags:[],reasons:[],decisions:[...spec.requiredDecisions]},
     formationAttachment:{matchedAnchor:attachment.matchedAnchor,peerPolicy:{precedence:peers.precedence,netting:peers.netting,suppression:peers.suppression,polarityRead:peers.polarityRead},...(lifecycle?{lifecycle}:{}),...(dynamicLifecycle?{dynamicLifecycle}:{}),...(vcdNonOccupancyGuard?{vcdNonOccupancyGuard}:{})}
    };
   }
   if(effectiveStatus==='DOES_NOT_APPLY')return {unitId,result:'DOES_NOT_APPLY',conventions:[]};
   if(effectiveStatus==='EXCLUDED')return {unitId,result:'EXCLUDED',conventions:[]};
   return {unitId,result:'UNRESOLVED',conventions:[]};
  }
  if(spec.tier==='TIER_3_SCOPE006_W1EXT'||spec.tier==='TIER_3_SCOPE006_TB'||spec.tier==='TIER_3_SCOPE007_W1EXT'){
   const evExt=spec.tier==='TIER_3_SCOPE006_TB'?reg.tbSources.get(spec.definitionId):reg.w1ExtSources.get(spec.definitionId);
   const tbReqSuf=spec.tier==='TIER_3_SCOPE006_TB'?new Set(spec.requiredSuffixes??[]):null;
   const evStateOk=evExt?.state==='COMPLETE'||(tbReqSuf&&((tbReqSuf.has('S6-D2P3-EXT')&&evExt?.state==='CONFLICT')||(tbReqSuf.has('S6-D2P8-OPS')&&evExt?.state==='INCOMPLETE')));
   if(!def||!evExt||evExt.digestVerified!==true||evExt.literalFound!==true||!evStateOk)return null;
   const preparedF=prepareFormationChart({chart,provenance:{kind:'ENGINE_CAST'}});
   if(!preparedF.valid)return null;
   const recF=formationChartRecord(preparedF.handle);
   const fChart=recF?.chart;
   if(!fChart)return null;
   let effectiveStatus='UNRESOLVED';
   let dynamicLifecycleOpts={authorizationStatus:`RELEASED:${report.mode}`};
   if(spec.tier==='TIER_3_SCOPE007_W1EXT'){
    if(!isScope007FormationAuthorized(def,capability))return null;
    const evalRes=evaluateW1ExtFormation(spec.definitionId,preparedF.handle);
    if(!evalRes)return null;
    effectiveStatus=evalRes.status;
    dynamicLifecycleOpts={authorizationStatus:`RELEASED:${report.mode}`,ext01ThanActive:true,ext07DirectionActive:true};
   }else{
    const reqSuf=new Set(spec.requiredSuffixes);
    const markersKnown=recF?.markersKnown===true;
    const brLeaves=[...collectBrightnessLeaves(def.condition),...collectBrightnessLeaves(def.exclusion)];
    if(brLeaves.length&&!reqSuf.has('S6-D1-MENH'))return null;
    let nonMenhBrightness=false,brContest=false,d1Hook=null,d1Env=null;
    const d3Active=reqSuf.has('S6-D3-NATAL')&&active.has('MDC-SCOPE006-FORM/2#S6-D3-NATAL')&&active.has('MDC-D3/1#L-10')&&Object.hasOwn(lanes,'MDC-D3/1#L-10')&&lanes['MDC-D3/1#L-10']===DECISION_LANES.V2;
    const d3Opts={d3TuHoaActive:d3Active,d3AllTuHoaUnanimousActive:d3Active};
    if(reqSuf.has('S6-D1-MENH')){
     if(!active.has(DK.D1)||!Object.hasOwn(lanes,DK.D1)||lanes[DK.D1]!==DECISION_LANES.V2)return null;
     d1Hook=getD1Hook();
     const hBranch=Number.isInteger(fChart.hourBranch)?fChart.hourBranch:(Number.isInteger(fChart.input?.hour)?hourBranchIndex(fChart.input.hour):null);
     d1Env={normalized:fChart,chartRef:{hourBranch:hBranch},inputMissing:!Number.isInteger(hBranch)};
     const menh=fChart.palaces?.find(p=>p.functionId==='menh');
     for(const leaf of brLeaves){
      if(leaf.target!=='menh'||(leaf.at!=null&&leaf.at!=='target')){nonMenhBrightness=true;continue;}
      let starId=null,grades=null;
      if(leaf.op==='brightness'){starId=leaf.starId;grades=Array.isArray(leaf.grade)?leaf.grade:(typeof leaf.grade==='string'?leaf.grade.split('|'):[leaf.grade]);}
      else if(d3Active){
       const resolved=resolveD3FiveProfileUnanimousCarrier(leaf.huaId,fChart,d3Opts,'$');
       if(resolved.ok&&(!leaf.sourceStarId||resolved.carrierId===leaf.sourceStarId)){starId=resolved.carrierId;grades=[...leaf.brightnessGrades];}
      }
      if(starId&&menh?.stars?.some(s=>s.starId===starId)){
       const res=d1Hook({op:'brightness',star:starId,target:'menh',grades},'condition','$',d1Env);
       if(res?.detail?.state==='CONTESTED')brContest=true;
      }
     }
    }
    const authCtx={
     markersKnown,
     brContest,
     nonMenhBrightness,
     hasBreakingOrBeneficUndefinedSet:false,
     isD5TuTuc:false,
     conventions:[],
     usage:'source_bound'
    };
    if(!spec.requiredSuffixes.every(suf=>isScope006CapabilityAuthorized(`MDC-SCOPE006-FORM/2#${suf}`,def,capability,authCtx)))return null;
    const authorizedGates={
     d1Brightness:reqSuf.has('S6-D1-MENH')&&active.has('MDC-SCOPE006-FORM/2#S6-D1-MENH'),
     d2p3AllowedReadings:reqSuf.has('S6-D2P3-EXT')&&active.has('MDC-SCOPE006-FORM/2#S6-D2P3-EXT'),
     d2p7NonGatingPreface:reqSuf.has('S6-D2P7-PREFACE')&&active.has('MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE'),
     d2p8CompleteEvidence:reqSuf.has('S6-D2P8-OPS')&&active.has('MDC-SCOPE006-FORM/2#S6-D2P8-OPS'),
     d2Struct:active.has('MDC-D2/1#D2-STRUCT'),
     d3AllTuHoa:reqSuf.has('S6-D3-NATAL')&&active.has('MDC-SCOPE006-FORM/2#S6-D3-NATAL'),
     d3CarrierByStem:reqSuf.has('S6-D3-NATAL')&&active.has('MDC-SCOPE006-FORM/2#S6-D3-NATAL'),
     d3UnanimousLoc:reqSuf.has('S6-D3-NATAL')&&active.has('MDC-SCOPE006-FORM/2#S6-D3-NATAL'),
     sp01Marker:reqSuf.has('S6-SP01-KONG')&&active.has('MDC-SCOPE006-FORM/2#S6-SP01-KONG')
    };
    dynamicLifecycleOpts={
     authorizationStatus:`RELEASED:${report.mode}`,
     d3TuHoaActive:Boolean(d3Active&&authorizedGates.d3AllTuHoa),
     d3AllTuHoaUnanimousActive:Boolean(d3Active&&authorizedGates.d3AllTuHoa),
     d1BrightnessActive:Boolean(authorizedGates.d1Brightness),
     sp01MarkerActive:Boolean(authorizedGates.sp01Marker),
     ext01ThanActive:Boolean(authorizedGates.d2p8CompleteEvidence),
     ext07DirectionActive:reqSuf.has('S6-EXT07-OFFSET')&&active.has('MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET')
    };
    const evalRes=evaluateScope006FormationReadiness(spec.definitionId,preparedF.handle,{simulatedScope006Gates:authorizedGates});
    if(!evalRes||!evalRes.ok)return null;
    if(reqSuf.has('S6-D1-MENH')){
     const condStatus=evalS6D1Node(def.condition,fChart,d1Hook,d1Env,d3Opts,d3Active,{side:'condition',definitionId:def.definitionId});
     const allowCombo58NonGatingCatTinh=def.definitionId==='W3-W1-COMBO_58'&&authorizedGates.d2p7NonGatingPreface===true;
     const exclStatus=def.exclusion?evalS6D1Node(def.exclusion,fChart,d1Hook,d1Env,d3Opts,d3Active,{side:'exclusion',definitionId:def.definitionId,allowCombo58NonGatingCatTinh}):'DOES_NOT_APPLY';
     effectiveStatus=condStatus==='DOES_NOT_APPLY'?'DOES_NOT_APPLY'
      :exclStatus==='APPLIES'?'EXCLUDED'
      :(condStatus==='UNRESOLVED'||exclStatus==='UNRESOLVED')?'UNRESOLVED'
      :'APPLIES';
    }else{
     effectiveStatus=evalRes.structuralStatus;
    }
    if(effectiveStatus==='APPLIES'&&spec.requireAnchorPalaceMatch){
     const menh=fChart.palaces?.find(p=>p.functionId==='menh');
     const quanLoc=fChart.palaces?.find(p=>p.functionId==='quan_loc');
     const tatAch=fChart.palaces?.find(p=>p.functionId==='tat_ach');
     if(spec.requireAnchorPalaceMatch==='THAI_AM_TY'){
      if(!(menh?.branchId===1&&menh.stars?.some(s=>s.starId==='thai_am')))effectiveStatus='DOES_NOT_APPLY';
     }else if(spec.requireAnchorPalaceMatch==='THAI_AM_HOI'){
      if(!(menh?.branchId===12&&menh.stars?.some(s=>s.starId==='thai_am')))effectiveStatus='DOES_NOT_APPLY';
     }else if(spec.requireAnchorPalaceMatch==='THAI_AM_TY_QUAN_LOC'){
      if(!(quanLoc?.branchId===1&&quanLoc.stars?.some(s=>s.starId==='thai_am')))effectiveStatus='DOES_NOT_APPLY';
     }else if(spec.requireAnchorPalaceMatch==='THAI_AM_HOI_QUAN_LOC'){
      if(!(quanLoc?.branchId===12&&quanLoc.stars?.some(s=>s.starId==='thai_am')))effectiveStatus='DOES_NOT_APPLY';
     }else if(spec.requireAnchorPalaceMatch==='LUMINARY_KHONG_MENH'||spec.requireAnchorPalaceMatch==='LUMINARY_KHONG_TAT_ACH'){
      const anchor=spec.requireAnchorPalaceMatch==='LUMINARY_KHONG_MENH'?menh:tatAch;
      const hasLum=Boolean(anchor?.stars?.some(s=>s.starId==='thai_duong'||s.starId==='thai_am'));
      const hasDiaKhong=Boolean(anchor?.stars?.some(s=>s.starId==='dia_khong'));
      const hasTuanTriet=anchor?.isTuan===true||anchor?.isTriet===true;
      if(!hasLum)effectiveStatus='DOES_NOT_APPLY';
      else if(!hasDiaKhong&&!markersKnown)effectiveStatus='UNRESOLVED';
      else if(!hasDiaKhong&&!hasTuanTriet)effectiveStatus='DOES_NOT_APPLY';
     }else{
      effectiveStatus='UNRESOLVED';
     }
    }
   }
   const attachment=attachFormationToPalace({result:{status:effectiveStatus},functionId:spec.anchorPalaceId,anchors:def.anchors,via:'ANCHOR'});
   if(!attachment.attached||attachment.matchedAnchor!==spec.anchorPalaceId)return null;
   const peers=formationStarPeers({formations:[{definitionId:def.definitionId,unitId}],starUnits:[],relations:[]});
   const lifecycle=publicFormationLifecycleFor(spec.definitionId);
   if(effectiveStatus==='APPLIES'){
    let dynamicLifecycle=null;
    if(includeDynamicLifecycle===true){
     const dynLc=evaluateDynamicFormationLifecycle(spec.definitionId,preparedF.handle,dynamicLifecycleOpts);
     dynamicLifecycle=dynLc.found&&dynLc.ok===true?{
      ok:true,
      primaryLifecycleState:dynLc.canonicalLifecycle.primaryLifecycleState,
      activeStates:dynLc.canonicalLifecycle.activeStates,
      axes:dynLc.canonicalLifecycle.axes,
      transitions:dynLc.canonicalLifecycle.transitions,
      bothBreakAndRescuePreserved:dynLc.canonicalLifecycle.bothBreakAndRescuePreserved,
      scoring:dynLc.scoring,
      netting:dynLc.netting,
      precedence:dynLc.precedence,
      explainability:dynLc.explainability
     }:null;
    }
    return {
     unitId,
     result:'APPLIES_UNDER_CONVENTION',
     conventions:[],
     domainContracts:{authorityMode:report.mode,adopted:true,simulated:false,lifted:true,flags:[],reasons:[],decisions:[...spec.requiredDecisions]},
     formationAttachment:{matchedAnchor:attachment.matchedAnchor,peerPolicy:{precedence:peers.precedence,netting:peers.netting,suppression:peers.suppression,polarityRead:peers.polarityRead},...(lifecycle?{lifecycle}:{}),...(dynamicLifecycle?{dynamicLifecycle}:{})}
    };
   }
   if(effectiveStatus==='DOES_NOT_APPLY')return {unitId,result:'DOES_NOT_APPLY',conventions:[]};
   if(effectiveStatus==='EXCLUDED')return {unitId,result:'EXCLUDED',conventions:[]};
   return {unitId,result:'UNRESOLVED',conventions:[]};
  }
  const ev=spec.tier==='TIER_2_W1'?reg.w1Sources.get(spec.definitionId):reg.tbSources.get(spec.definitionId);
  const evOk=Boolean(def&&ev&&ev.digestVerified===true&&ev.literalFound===true
   &&(ev.state==='COMPLETE'||(spec.tier==='TIER_1_D2P3'&&ev.state==='CONFLICT')));
  if(!evOk)return null;
  const eligibility=d2UnitEligibility({definition:def,evidenceState:ev.state,authority:capability});
  if(!eligibility.eligibleForUnit||eligibility.definitionDigest!==spec.definitionDigestV1)return null;
  const preparedF=prepareFormationChart({chart,provenance:{kind:'ENGINE_CAST'}});
  if(!preparedF.valid)return null;
  const evalRes=spec.tier==='TIER_2_W1'
   ?evaluateW1Formation(spec.definitionId,preparedF.handle,{sources:reg.w1Sources})
   :evaluateFormation(spec.definitionId,preparedF.handle,{definitions:[def],conventions:TRUSTED_FORMATION_CONVENTIONS,sources:reg.tbSources});
  if(!evalRes||!Array.isArray(evalRes.readings)||!evalRes.readings.length
   ||(evalRes.conventions?.decisive?.length??0)>0||(evalRes.peers?.length??0)>0)return null;
  const readingStatuses=spec.tier==='TIER_1_D2P3'
   ?evalRes.readings.map(r=>({status:r.outcome}))
   :[{status:evalRes.status}];
  const d2Res=applyD2Policy({
   definition:{
    formationId:def.formationId,definitionId:def.definitionId,sourceId:def.source.sourceId,editionId:def.source.editionId,
    locator:def.source.locator,passageDigest:def.source.passageDigest,definitionDigest:spec.definitionDigestV1,
    researchDecision:spec.researchDecision,formulaComparison:spec.formulaComparison,readingRelation:null,openDisputes:[]
   },
   fullDefinition:def,
   readings:readingStatuses,
   evidenceState:evalRes.evidence?.state??'INCOMPLETE',
   usage:def.usage,
   authority:capability
  });
  const attachment=attachFormationToPalace({result:d2Res,functionId:spec.anchorPalaceId,anchors:def.anchors,via:'ANCHOR'});
  if(!attachment.attached||attachment.matchedAnchor!==spec.anchorPalaceId)return null;
  const peers=formationStarPeers({formations:[{definitionId:def.definitionId,unitId}],starUnits:[],relations:[]});
  const lifecycle=publicFormationLifecycleFor(spec.definitionId);
  const effectiveStatus=spec.tier==='TIER_1_D2P3'?readingStatuses[0].status:evalRes.status;
  if(effectiveStatus==='APPLIES'&&d2Res.status==='APPLIES'){
   let dynamicLifecycle=null;
   if(includeDynamicLifecycle===true){
    const dynLc=evaluateDynamicFormationLifecycle(spec.definitionId,preparedF.handle,{authorizationStatus:useTaiLocDraft?`DRAFT_DOMAIN_ELIGIBLE:${report.mode}`:`RELEASED:${report.mode}`});
    dynamicLifecycle=dynLc.found&&dynLc.ok===true?{
     ok:true,
     primaryLifecycleState:dynLc.canonicalLifecycle.primaryLifecycleState,
     activeStates:dynLc.canonicalLifecycle.activeStates,
     axes:dynLc.canonicalLifecycle.axes,
     transitions:dynLc.canonicalLifecycle.transitions,
     bothBreakAndRescuePreserved:dynLc.canonicalLifecycle.bothBreakAndRescuePreserved,
     scoring:dynLc.scoring,
     netting:dynLc.netting,
     precedence:dynLc.precedence,
     explainability:dynLc.explainability
    }:null;
   }
   return {
    unitId,
    result:'APPLIES_UNDER_CONVENTION',
    conventions:[],
    domainContracts:{authorityMode:report.mode,adopted:true,simulated:false,lifted:true,flags:[],reasons:[],decisions:[...spec.requiredDecisions]},
    formationAttachment:{matchedAnchor:attachment.matchedAnchor,peerPolicy:{precedence:peers.precedence,netting:peers.netting,suppression:peers.suppression,polarityRead:peers.polarityRead},...(lifecycle?{lifecycle}:{}),...(dynamicLifecycle?{dynamicLifecycle}:{})}
   };
  }
  if(effectiveStatus==='DOES_NOT_APPLY'&&d2Res.status==='DOES_NOT_APPLY')return {unitId,result:'DOES_NOT_APPLY',conventions:[]};
  if(effectiveStatus==='EXCLUDED'&&d2Res.status==='EXCLUDED')return {unitId,result:'EXCLUDED',conventions:[]};
  return {unitId,result:'UNRESOLVED',conventions:[]};
 };
 const runCrossWave=(reg,preparedHandle,unitId,opts)=>{
  if(!reg)return null;
  const out=evaluateP2CrossWaveCells(reg.registries,preparedHandle,[reg.cells.get(unitId)],{...opts,unitIds:[unitId],peerClosure:'direct'});
  if(!out.valid||out.state!=='evaluated')return null;
  return out.cells[0].units.find(u=>u.unitId===unitId)?.applicability??null;
 };
 function execute(chart,unitId=PILOT_UNIT_ID,calendarCertainty,{underDecision=false,calculationIdentity,preparedChart=null,includeDynamicLifecycle=false}={}){
  if(P3_FORMATION_UNIT_SET.has(unitId)||Object.hasOwn(P3_FORMATION_SPECS,unitId))return runFormation(chart,unitId,calendarCertainty,underDecision,includeDynamicLifecycle);
  const prepared=preparedChart??prepareChart(chart,calculationIdentity);if(!prepared?.valid)return null;
  if(REF001_EXECUTED_SET.has(unitId)){
   if(!ref001)return null;
   if(calendarCertainty==='COMPUTED'&&p2NegSettleActive){
    const reg=ensureRef001CrossWave();
    if(reg)return runCrossWave(reg,prepared.handle,unitId,{calendarCertainty,capability,p2NegSettleOnly:true});
   }
   const actual=evaluateV3Batch(ref001,prepared.handle);if(!actual.valid)return null;
   return actual.results.find(r=>r.unitId===unitId)??null;
  }
  // Wave (M3 Menh), Pha Quan Menh r2 successors, palace-family, Wave 7.1 SUPCTX, Wave 26 Tier-1, Scope-004 explicit, Level-C derived supporting, and Quan Lộc r2 decision-keyed units may be evaluated under the owner/delegated capability; every other family never is.
  const supCtxW7=SUP_CTX_DECISION_SET.has(unitId);
  const quanLocDecision=QUAN_LOC_DECISION_UNIT_SET.has(unitId);
  const isWaveMenh=WAVE_UNIT_SET.has(unitId);
  const isPhaQuanR2=PHA_QUAN_MENH_R2_UNIT_SET.has(unitId);
  const scope008NegEligible=calendarCertainty==='COMPUTED'&&p2NegSettleActive;
  const menhRuleEEligible=calendarCertainty==='COMPUTED'&&menhRuleENonnetActive;
  if(underDecision&&(!capability||!(isWaveMenh||isPhaQuanR2||PALACE_FAMILY_UNIT_SET.has(unitId)||supCtxW7||quanLocDecision)))return null;
  const runMenhCrossWave=(reg)=>{
   if(underDecision)return runCrossWave(reg,prepared.handle,unitId,{calendarCertainty,capability});
   const base=runCrossWave(reg,prepared.handle,unitId,{calendarCertainty});
   if(menhRuleEEligible&&base?.result==='CONTESTED'){
    const withCap=runCrossWave(reg,prepared.handle,unitId,{calendarCertainty,capability});
    if(withCap?.result==='CONTESTED')return withCap;
   }
   return base;
  };
  if(isWaveMenh)return runMenhCrossWave(wave);
  if(PALACE_FAMILY_UNIT_SET.has(unitId))return runCrossWave(palaces,prepared.handle,unitId,underDecision?{calendarCertainty,capability}:scope008NegEligible?{calendarCertainty,capability,p2NegSettleOnly:true}:{calendarCertainty});
  const entry=familyByUnitId.get(unitId);
  if(entry){
   if(isPhaQuanR2)return runMenhCrossWave(ensureFamily(entry));
   return runCrossWave(ensureFamily(entry),prepared.handle,unitId,(underDecision&&(supCtxW7||quanLocDecision))?{calendarCertainty,capability}:(scope008NegEligible&&P2_NEG_SETTLE_FAMILY_SET.has(unitId))?{calendarCertainty,capability,p2NegSettleOnly:true}:{calendarCertainty});
  }
  return null;
 }
 execute.prepare=(chart,calculationIdentity)=>prepareChart(chart,calculationIdentity);
 execute.warmUnits=(unitIds=[])=>{
  const idSet=new Set(unitIds);
  for(const entry of families)if(entry.ids.some(id=>idSet.has(id)))ensureFamily(entry);
  if(P3_FORMATION_UNIT_IDS.some(id=>idSet.has(id))||P3_SCOPE009_FORMATION_UNIT_IDS.some(id=>idSet.has(id)))ensureFormationRegistry();
 };
 return execute;
}
