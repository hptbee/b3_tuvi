// Server-side publication gate. A deploy snapshot, like existing release runtimes; no birth/result cache.
import {types} from 'node:util';
import {isBoundedPlainEnvelope} from '../semantics/plainSnapshot.js';
import {readV3Inputs,readV3Text,V3_PATHS,deriveV3Release} from '../../../scripts/buildV3Release.mjs';
import {REPO_ROOT} from '../../../scripts/buildStarRelease.mjs';
import {parseStrictJson} from '../stars/starReleaseGates.js';
import {V3_RECORD_IDS,P3_FORMATION_UNIT_IDS,P3_FORMATION_PEER_STARS,P3_SCOPE009_FORMATION_UNIT_IDS,P3_SCOPE009_FORMATION_PEER_STARS,PRIVATE_PUBLIC_TEXT,unitIdOf,requiredPairPeerOf,tokenOf} from './v3Content.js';
import {createPublishedP2Executor} from './v3Execution.js';
import {loadDomainContractAuthority} from '../semantics/domainContracts/loadAuthority.js';
import {inspectAuthority,activeDecisions,decisionLanes,DECISION_LANES,COMBINED_AUTHORITY_MODE} from '../semantics/domainContracts/authority.js';
import {DK} from '../semantics/domainContracts/contracts.js';
import {loadDomainContractAuthorityV2} from '../semantics/domainContracts/loadAuthorityV2.js';
import {combineDomainAuthority} from '../semantics/domainContracts/authorityCombined.js';
// The trust adapter lives under the repository's scripts/, which a packaged image may omit (DEPLOYMENT.md). Loaded
// once and optionally: when it is absent, no domain capability exists and declared records are not authorized.
let makeTrustedBase=null;
try{({makeTrustedBase}=await import('../../../../scripts/trust/oa1-adapter.mjs'));}catch{makeTrustedBase=null;}
// The AUTHORITY_V2 trust adapter, loaded the same optional way; its absence keeps the v2 lane closed (v1 alone).
let makeTrustedBaseV2=null;
try{({makeTrustedBaseV2}=await import('../../../../scripts/trust/authority-v2-adapter.mjs'));}catch{makeTrustedBaseV2=null;}
import {normalizedChartCastOf} from '../../routes/contextualRoutes.js';
import {convertB3} from '../../calendar/b3Calendar.js';
export const PUBLIC_V3_SCHEMA='b3.v3-public-interpretations/2';
export const V3_BOOT_ERRORS=Object.freeze({
 CLOCK_BEHIND_RELEASE_EVIDENCE:'V3_BOOT_ERROR:CLOCK_BEHIND_RELEASE_EVIDENCE',
 ARTIFACT_MISMATCH_OR_CORRUPT:'V3_BOOT_ERROR:ARTIFACT_MISMATCH_OR_CORRUPT',
 AUTHORITY_V1_UNAVAILABLE:'V3_BOOT_ERROR:AUTHORITY_V1_UNAVAILABLE',
 AUTHORITY_V2_DEGRADED:'V3_BOOT_ERROR:AUTHORITY_V2_DEGRADED',
 EXECUTOR_UNAVAILABLE:'V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE'
});
const recordBootError=(diagnostics,code)=>{
 if(!code)return;
 if(diagnostics){
  if(diagnostics.has(code))return;
  diagnostics.add(code);
 }
 console.error(code);
};
function maxLedgerReviewedAtMs(ledgerText){
 try{
  if(typeof ledgerText!=='string'||!ledgerText.length)return null;
  const parsed=JSON.parse(ledgerText);
  if(!Array.isArray(parsed?.entries))return null;
  let max=null;
  for(const entry of parsed.entries){
   if(!Array.isArray(entry?.aiVerification))continue;
   for(const d of entry.aiVerification){
    if(typeof d?.reviewedAt!=='string')continue;
    const ms=Date.parse(d.reviewedAt);
    if(Number.isFinite(ms)&&(max===null||ms>max))max=ms;
   }
  }
  return max;
 }catch{return null;}
}
// Accepted main commit that carries the owner adoption records the runtime may act on: M3-D8A (#391) and M3-DFR-D8/1 S1/S2 (D8-REG, #430; merge 57eee207). A later adoption
// is honoured only after a reviewed change moves this pin to an accepted commit that carries it.
export const V3_DOMAIN_AUTHORITY_BASE='57eee2073cd44fc8c19cfb8aad15f92f2804af3f';
// AUTHORITY_V2 lane (docs/engineering/M3_DOMAIN_CONTRACT_RUNTIME.md, v2 section). Set by a reviewed change to the full SHA of an accepted
// origin/main commit that contains the v2 records: merge 74af4ae8 (#1200) carries the genesis, the v2 records, all nine one-off scope
// extensions AUTHORITY_V2.scope-001 (MDC-P2BR/1, active since d539bf6e / #621), AUTHORITY_V2.scope-002 (MDC-SUPCTX/1 S1-S3, OD-SUPCTX-W7-01,
// active since 048371b3 / #854), AUTHORITY_V2.scope-003 (Tier-1 MDC-SUPBR/1, MDC-SUPSET/1, MDC-SUPGRP/1, OD-SUP-TIER1-01, active since
// 84b94e33 / #1027), AUTHORITY_V2.scope-004 (Cluster-94 MDC-P2-HAO/1, MDC-COSTAR/1, MDC-SUPBR-EXT/1, MDC-SPEC-AUX-VAR/1, minimal
// MDC-D2/1, MDC-D4/1, MDC-D7/1, and MDC-LEVELC/1, OD-DOM-CLUSTERS-94-01 / OD-DEL-CARBON-ULTIMATE-01, active since e66d483b / #1052),
// AUTHORITY_V2.scope-005 (Phase 3 MDC-D2P3/1, MDC-D5/1, MDC-SUPCTX-S4/1, MDC-CT13/1, MDC-LEVELC-MAJOR/1, MDC-D4-ENTAIL/1, MDC-D3-TUHOA/1,
// MDC-TINHHE-DERIVED/1, OD-DOM-PHASE3-SCOPE005-01 / OWNER-DELEGATION-2026-12-07, active since fd6c5e1a / #1066),
// AUTHORITY_V2.scope-006 (Phase 6C-7B MDC-LEVELC/2, MDC-SCOPE006-FORM/2, MDC-D4-SUMMARY/1, MDC-D5-MENH-STRUCT/1, MDC-D7-ASSESS/1,
// OD-DOM-PHASE6C-7B-SCOPE006-01 / OD-DEL-CARBON-PHASE6C-7B-01 / OWNER-DELEGATION-2026-12-27, active since 53879db4 / #1150),
// AUTHORITY_V2.scope-007 (Wave 11 MDC-BR-COMPLETE/1#BR-MV-PAIR, MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62,
// OD-DOM-W11-SCOPE007-01 / OWNER-DELEGATION-2026-12-27, active since cef7ab00 / #1157),
// AUTHORITY_V2.scope-008 (Phase 10B MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG, MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL,
// MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET, OD-DEL-CARBON-PHASE10-01, active since a4d1dd91 / #1184), and
// AUTHORITY_V2.scope-009 (Phase 13B MDC-SCOPE009-FORM/1, MDC-LEVELC-MAJOR/2, MDC-MENH-RULE-E-NONNET/1, MDC-P2BR-DN-EXT/1,
// MDC-CT13-06-J1-SUP/1, OD-DEL-CARBON-PHASE13-01 / OWNER-DELEGATION-2026-12-30), and the 39-pin adoptionPins.v2.json.
// Earlier v2 bases: 8bb26890 (#530/#600), d539bf6e (#606/#621), 048371b3 (#854), 84b94e33 (#1027), e66d483b (#1052), fd6c5e1a (#1066), 53879db4 (#1150), cef7ab00 (#1157), and a4d1dd91 (#1184). null would close the lane (v1 only).
// No environment variable, flag, option or request input sets or overrides it.
export const V3_DOMAIN_AUTHORITY_V2_BASE='74af4ae876120e995cf869c94bcddac5d2725d35';
const OWNER_MODES=new Set(['OWNER_ADOPTION',COMBINED_AUTHORITY_MODE]);
const DERIVED_DECISION_KEYS=new Set(['MDC-LEVELC/1#OD-SUP-DERIVED-01','MDC-LEVELC/2#OD-SUP-FALLBACK-01','MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01','MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01']);
// MDC-LEVELC/2 authorizes derived_fallback strictly for supporting-star Level-C records; MDC-LEVELC-MAJOR/2 authorizes derived_fallback strictly for major-star Level-C records when all 4 keys are active.
const SUPPORTING_FALLBACK_DERIVED_KEYS=new Set(['MDC-LEVELC/1#OD-SUP-DERIVED-01','MDC-LEVELC/2#OD-SUP-FALLBACK-01']);
const MAJOR_DERIVED_DECISION_KEYS=new Set(['MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01','MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01']);
const LEVELC2_DECISION_KEYS=Object.freeze([
 'MDC-LEVELC/2#OD-SUP-FALLBACK-01',
 'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01',
 'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01',
 'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01'
]);
const OD_PP1_PERMANENTLY_REJECTED_MENH_UNITS=Object.freeze(new Set([
 'P2M3:pha_quan:menh:04a',
 'P2M3:pha_quan:menh:05',
 'P2M3:pha_quan:menh:07',
 'P2M3:pha_quan:menh:12',
 'P2M3:pha_quan:menh:14'
]));
const MENH_RULE_E_NONNET_META=Object.freeze({netting:false,scoring:'NONE',winner:null});
const MENH_RULE_E_POSITIVE_RESULTS=new Set(['APPLIES','APPLIES_UNDER_CONVENTION']);
const MENH_RULE_E_CLEAN_PEER_RESULTS=new Set(['APPLIES','APPLIES_UNDER_CONVENTION','DOES_NOT_APPLY','EXCLUDED']);
const MAJ_LEVELC2_DECISION_KEYS=Object.freeze([
 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01',
 'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01'
]);
const isDerivedRecord=r=>Boolean(r.servedUnder?.decisions?.some(d=>DERIVED_DECISION_KEYS.has(d)));
const P3_FORMATION_UNIT_SET=new Set([...P3_FORMATION_UNIT_IDS,...P3_SCOPE009_FORMATION_UNIT_IDS]);
const P3_FLANKING_MENH_ANCHOR_STARS=Object.freeze({
 'P3:formation:phu_bat_giap_menh:1':'ta_phu',
 'P3:formation:xuong_khuc_giap_menh:1':'van_xuong',
 'P3:formation:khoi_viet_giap_menh:1':'thien_khoi',
 'P3:formation:hoa_linh_giap_menh:1':'hoa_tinh',
 // Phase 13G Scope-009 (A-CORR-03 & A-CORR-04): SEC-03 VCD Mệnh non-resident anchor stars
 // (activated only for legitimately authorized records; never mutates Mệnh occupancy).
 'P3:formation:co_nguyet_dong_luong:1':'thien_co',
 'P3:formation:nhat_nguyet_tinh_minh:1':'thai_duong',
 'P3:formation:nhat_nguyet_dong_lam:1':'thai_duong'
});
const P3_FLANKING_MENH_UNIT_SET=new Set(Object.keys(P3_FLANKING_MENH_ANCHOR_STARS));
const publicFormationIdOf=unitId=>{
 const m=/^P3:formation:([a-z0-9_]+):[0-9]+$/.exec(unitId);
 if(!m)return null;
 const id=m[1].replaceAll('_','-');
 return id.length>0&&id.length<=64&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)&&!PRIVATE_PUBLIC_TEXT.test(id)?id:null;
};
const isFormationRecord=r=>{try{return P3_FORMATION_UNIT_SET.has(unitIdOf(r.candidateId));}catch{return false;}};
const isFlankingMenhAnchorRecord=(r,selection)=>{
 if(selection.palaceId!=='menh'||!isFormationRecord(r))return false;
 try{
  const unitId=unitIdOf(r.candidateId);
  return P3_FLANKING_MENH_UNIT_SET.has(unitId)
   &&Boolean(r.servedUnder)
   &&r.publicContent?.palace==='menh'
   &&P3_FLANKING_MENH_ANCHOR_STARS[unitId]===selection.starId
   &&r.publicContent?.starId===selection.starId;
 }catch{return false;}
};
const formationPeerStarsOf=r=>{try{const uid=unitIdOf(r.candidateId);return P3_FORMATION_PEER_STARS[uid]??P3_SCOPE009_FORMATION_PEER_STARS[uid]??[r.publicContent.starId];}catch{return [r.publicContent.starId];}};
const validFormationAttachment=(actual,palaceId)=>{
 const a=actual?.formationAttachment,p=a?.peerPolicy;
 return Boolean(a&&a.matchedAnchor===palaceId&&p&&p.precedence==='NONE'&&p.netting===false&&p.suppression===false&&p.polarityRead===false);
};
const PUBLIC_LIFECYCLE_ALLOWED=Object.freeze({
 thanhCach:new Set(['SOURCE_BACKED','UNRESOLVED']),
 phaCach:new Set(['UNRESOLVED','QUALIFIER_HELD','DISPUTED_HELD']),
 bienCach:new Set(['UNRESOLVED']),
 cuuGiai:new Set(['UNRESOLVED','GATED_HELD'])
});
const isPlainOwnRecord=v=>{
 if(!v||typeof v!=='object'||types.isProxy(v)||Array.isArray(v))return false;
 const proto=Object.getPrototypeOf(v);
 return proto===Object.prototype||proto===null;
};
const ownData=(obj,key)=>{
 if(!isPlainOwnRecord(obj)||!Object.hasOwn(obj,key))return undefined;
 const d=Object.getOwnPropertyDescriptor(obj,key);
 if(!d||d.get!==undefined||d.set!==undefined||!Object.hasOwn(d,'value'))return undefined;
 return d.value;
};
/**
 * Sanitizes and projects static formation lifecycle metadata + optional authority-gated dynamicLifecycle
 * into the strict 4-axis public DTO accepted by frontend/src/tuvi/v3PublicInterpretations.js and
 * SC05_FOUR_AXIS_LIFECYCLE_ENUMS. Rejects proxied, prototype-inherited, getter-backed, or non-ok dynamic
 * payloads; never leaks dynamicLifecycle internals, AST/predicate/rule IDs, or non-allowlisted enum values;
 * fails closed to UNRESOLVED / QUALIFIER_HELD on missing/tampered/unsatisfied data.
 */
export function projectPublicFormationLifecycle(staticLifecycle,dynamicLifecycle=null){
 if(!isPlainOwnRecord(staticLifecycle))return null;
 const pick=(axis,val,fallback='UNRESOLVED')=>PUBLIC_LIFECYCLE_ALLOWED[axis].has(val)?val:fallback;
 let thanhCach=pick('thanhCach',ownData(staticLifecycle,'thanhCach'),'UNRESOLVED');
 let phaCach=pick('phaCach',ownData(staticLifecycle,'phaCach'),'UNRESOLVED');
 // Public DTO contract (v3PublicInterpretations.js / SC05_FOUR_AXIS_LIFECYCLE_ENUMS) currently pins
 // bienCach to 'UNRESOLVED'; live bien_cach matches remain observable via server-side dynamicLifecycle.
 const bienCach='UNRESOLVED';
 let cuuGiai=pick('cuuGiai',ownData(staticLifecycle,'cuuGiai'),'UNRESOLVED');
 if(isPlainOwnRecord(dynamicLifecycle)
  &&ownData(dynamicLifecycle,'ok')===true
  &&ownData(dynamicLifecycle,'scoring')==='NONE'
  &&ownData(dynamicLifecycle,'netting')===false
  &&ownData(dynamicLifecycle,'precedence')==='NONE'){
  const axes=ownData(dynamicLifecycle,'axes');
  if(isPlainOwnRecord(axes)){
   const fullSat=ownData(axes,'fullSatisfaction');
   if(isPlainOwnRecord(fullSat)&&ownData(fullSat,'status')==='MATCH'&&ownData(fullSat,'satisfied')===true){
    thanhCach='SOURCE_BACKED';
   }
   const breaker=ownData(axes,'breaker');
   if(isPlainOwnRecord(breaker)&&ownData(breaker,'sourceSupported')===true
    &&(ownData(breaker,'status')==='MATCH'||ownData(breaker,'status')==='UNRESOLVED')){
    if(phaCach!=='DISPUTED_HELD')phaCach='QUALIFIER_HELD';
   }
   const rescue=ownData(axes,'rescue');
   if(isPlainOwnRecord(rescue)&&ownData(rescue,'sourceSupported')===true
    &&ownData(rescue,'status')==='MATCH'&&ownData(rescue,'matched')===true){
    cuuGiai='GATED_HELD';
   }
  }
 }
 return Object.freeze({thanhCach,phaCach,bienCach,cuuGiai});
}
/**
 * Owner domain-contract capability from the pinned accepted base, or null. Any failure (no Git, shallow or rewritten history,
 * origin/main missing, base not an ancestor of origin/main or of HEAD, record or pin problems) yields null: declared records are
 * then never served, and every undeclared record is unaffected.
 * With a v2 base (V3_DOMAIN_AUTHORITY_V2_BASE, set in production since #600), the v2 lane is resolved against the genuine v1 capability and the two are combined into ONE
 * capability (authorityCombined.js). Any v2 failure (adapter absent, base refused, lane problem, ambiguity) closes the whole v2
 * contribution and returns the v1 capability unchanged; v2 never opens anything when v1 is closed.
 */
function loadDomainAuthorityInternal(root,now,revision,revisionV2,diagnostics,maxTimestampMs=null){
 const emitClockOrV1=()=>{
  const maxMs=maxTimestampMs??maxLedgerReviewedAtMs(readV3Text(root,V3_PATHS.aiLedger));
  const code=typeof now==='number'&&Number.isFinite(now)&&maxMs!==null&&now<maxMs
   ?V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE
   :V3_BOOT_ERRORS.AUTHORITY_V1_UNAVAILABLE;
  recordBootError(diagnostics,code);
 };
 let v1;
 try{
  if(typeof makeTrustedBase!=='function'){emitClockOrV1();return null;}
  const loaded=loadDomainContractAuthority(root,now,{trustedBase:makeTrustedBase({repoRoot:root,revision})});
  const report=inspectAuthority(loaded.capability);
  v1=report&&report.mode==='OWNER_ADOPTION'&&report.adopted===true&&report.simulated===false&&report.trustedBaseRevision===revision?loaded.capability:null;
  if(v1===null){emitClockOrV1();return null;}
 }catch{emitClockOrV1();return null;}
 if(revisionV2===null)return v1;
 try{
  if(typeof makeTrustedBaseV2!=='function'||typeof revisionV2!=='string'||!/^[a-f0-9]{40}$/.test(revisionV2)){
   recordBootError(diagnostics,V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED);
   return v1;
  }
  const v2=loadDomainContractAuthorityV2(root,now,{trustedBase:makeTrustedBaseV2({repoRoot:root,revision:revisionV2}),v1Capability:v1});
  const combined=combineDomainAuthority(v1,v2.capability,{expectedRevisionV2:revisionV2});
  const report=combined&&inspectAuthority(combined);
  if(report&&report.mode===COMBINED_AUTHORITY_MODE&&report.adopted===true&&report.simulated===false&&report.trustedBaseRevision===revision
   &&report.trustedBaseRevisionV2===revisionV2)return combined;
  recordBootError(diagnostics,V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED);
  return v1;
 }catch{
  recordBootError(diagnostics,V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED);
  return v1;
 }
}
export function loadPublishedDomainAuthority(root=REPO_ROOT,now=Date.now(),revision=V3_DOMAIN_AUTHORITY_BASE,revisionV2=V3_DOMAIN_AUTHORITY_V2_BASE){
 return loadDomainAuthorityInternal(root,now,revision,revisionV2,new Set());
}
const sortedEqual=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&[...a].sort().every((x,i)=>x===[...b].sort()[i]);
/**
 * A declared record is served only on a result lifted by exactly its reviewed declaration's owner decisions, with no decisive convention left.
 * The result's authorityMode must equal the capability's: a combined (v1+v2) lift is accepted only under a combined capability.
 */
function servedUnderDecision(actual,unitId,declared,capability){
 const report=inspectAuthority(capability),meta=actual?.domainContracts,active=capability?activeDecisions(capability):new Set();
 return !!(report&&OWNER_MODES.has(report.mode)&&report.adopted===true&&report.simulated===false
  &&declared.decisions.every(d=>active.has(d))&&actual&&actual.unitId===unitId&&actual.result==='APPLIES_UNDER_CONVENTION'
  &&meta&&meta.authorityMode===report.mode&&meta.adopted===true&&meta.simulated===false&&meta.lifted===true
  &&Array.isArray(meta.flags)&&!meta.flags.length&&Array.isArray(meta.reasons)&&!meta.reasons.length
  &&sortedEqual(meta.decisions,declared.decisions)&&Array.isArray(actual.conventions)&&!actual.conventions.length);
}
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const jsonEqual=(a,b)=>{
 if(a===b)return true;
 if(a===null||b===null||typeof a!=='object'||typeof b!=='object')return false;
 const arrA=Array.isArray(a);if(arrA!==Array.isArray(b))return false;
 if(arrA){if(a.length!==b.length)return false;for(let i=0;i<a.length;i+=1)if(!jsonEqual(a[i],b[i]))return false;return true;}
 const ka=Object.keys(a),kb=Object.keys(b);if(ka.length!==kb.length)return false;
 for(let i=0;i<ka.length;i+=1){const k=ka[i];if(!Object.hasOwn(b,k)||!jsonEqual(a[k],b[k]))return false;}
 return true;
};
const PREFROZEN_RECORDS=Symbol('b3.v3.prefrozenRecords');
const BOOT_DIAGNOSTICS=Symbol('b3.v3.bootDiagnostics');
const identityOf=(r,unitId)=>({unitId,candidateId:r.candidateId,contentDigest:r.contentDigest,servedUnder:r.servedUnder?[...r.servedUnder.decisions].sort():null});
const response=(availability,selection,interpretations=[],undetermined=false)=>freeze({schema:PUBLIC_V3_SCHEMA,availability,selection:{starId:selection.starId,palaceId:selection.palaceId},interpretations,undetermined});
/** Fixtures supply only server-owned input texts, never a frontend allowlist or approval boolean. */
export function createV3ReleaseRuntime(inputs,artifactText,{root=REPO_ROOT,now=Date.now(),executorFactory=createPublishedP2Executor,domainAuthority=loadPublishedDomainAuthority}={}){
 const authorized=new Map();
 const diagnostics=new Set();
 const maxReviewed=maxLedgerReviewedAtMs(inputs?.aiLedger);
 const isClockBehind=typeof now==='number'&&Number.isFinite(now)&&maxReviewed!==null&&now<maxReviewed;
 try{
  // Shared canonical evaluator derives permission from current exact content, registries, decisions and reports.
  const {artifact,evaluation}=deriveV3Release(inputs,{now});
  if(typeof artifactText!=='string'||!jsonEqual(parseStrictJson(artifactText),artifact))throw Error();
  const packet=JSON.parse(inputs.packet);
  const evalById=new Map(evaluation.records.map(r=>[r.starId,r]));
  const candById=new Map(artifact.candidates.map(r=>[r.candidateId,r]));
  const packetById=new Map((packet.records??[]).map(r=>[r.starId,r]));
  for(const id of V3_RECORD_IDS){const result=evalById.get(id),item=candById.get(id);
   if(!(result?.eligible&&item?.publication==='released'))continue;
   // The reviewed declaration is read from the record whose exact digest was approved, never from the artifact or a request.
   const record=packetById.get(id);if(!record||record.contentDigest!==item.contentDigest)continue;
   const servedUnder=record.editorialDefinition.servedUnder;
   authorized.set(id,freeze({...structuredClone(item),...(servedUnder?{servedUnder:structuredClone(servedUnder)}:{})}));}
 }catch{
  authorized.clear();/* malformed/missing/stale evidence always means no permission */
  recordBootError(diagnostics,isClockBehind?V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE:V3_BOOT_ERRORS.ARTIFACT_MISMATCH_OR_CORRUPT);
 }
 if(authorized.size===0&&isClockBehind){
  recordBootError(diagnostics,V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE);
 }
 // The capability is needed only when some authorized record declares a decision. Without it, declared records are not
 // authorized at all, so every selection behaves exactly as it would without them (never a spurious not_evaluable).
 let capability=null;
 if([...authorized.values()].some(r=>r.servedUnder)){
  const rawCapability=domainAuthority===loadPublishedDomainAuthority
   ?loadDomainAuthorityInternal(root,now,V3_DOMAIN_AUTHORITY_BASE,V3_DOMAIN_AUTHORITY_V2_BASE,diagnostics,maxReviewed)
   :domainAuthority(root,now);
  const capReport=rawCapability?inspectAuthority(rawCapability):null;
  capability=capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false?rawCapability:null;
  if(capability===null){
   if(!diagnostics.has(V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE)){
    recordBootError(diagnostics,V3_BOOT_ERRORS.AUTHORITY_V1_UNAVAILABLE);
   }
  }else if(V3_DOMAIN_AUTHORITY_V2_BASE!==null&&capReport.mode==='OWNER_ADOPTION'){
   recordBootError(diagnostics,V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED);
  }
 }
 // The same holds per record: one whose declared decisions are not all active under this capability (for example a decision
 // adopted after the pinned accepted base) is dropped, so it never turns a selection into a spurious not_evaluable either.
 const active=capability?activeDecisions(capability):new Set();
 for(const [id,r] of authorized)if(r.servedUnder&&!(capability&&r.servedUnder.decisions.every(d=>active.has(d))))authorized.delete(id);
 return createV3Interpreter(authorized.values(),{root,executorFactory,capability,[PREFROZEN_RECORDS]:true,[BOOT_DIAGNOSTICS]:diagnostics});
}
/**
 * Serves already-authorized records only. Exported so tests can exercise the selection
 * logic with synthetic authorized sets the governance derivation cannot yet produce.
 * Contract /2 (INTERPRETATION_F_PUBLIC_GATEWAY.md): every authorized record of the selected
 * star and function palace is evaluated on the chart; each one whose result is an
 * unconditional, convention-free APPLIES is served, in release (artifact) order.
 * `undetermined` is true only with `released`, when at least one other authorized record of
 * the selection could not be determined on this chart (CONTESTED, UNRESOLVED, a decisive
 * convention, NOT_EVALUABLE or a failed execution). With no APPLIES item, any undetermined
 * record makes the selection `not_evaluable`; otherwise it is `no_applicable`.
 */
export function createV3Interpreter(records,options={}){
 const {root=REPO_ROOT,executorFactory=createPublishedP2Executor,capability=null}=options;
 const diagnostics=options[BOOT_DIAGNOSTICS] instanceof Set?options[BOOT_DIAGNOSTICS]:new Set();
 let cachedBootDiagnostics=null;
 const addBootError=code=>{if(code&&!diagnostics.has(code)){diagnostics.add(code);cachedBootDiagnostics=null;console.error(code);}};
 const bootDiagnostics=()=>{if(cachedBootDiagnostics===null)cachedBootDiagnostics=Object.freeze([...diagnostics]);return cachedBootDiagnostics;};
 const readinessStatus=()=>{
  if(!authorized.length)return 'unavailable';
  if(diagnostics.has(V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE)
   ||diagnostics.has(V3_BOOT_ERRORS.CLOCK_BEHIND_RELEASE_EVIDENCE)
   ||diagnostics.has(V3_BOOT_ERRORS.ARTIFACT_MISMATCH_OR_CORRUPT))return 'unavailable';
  if(diagnostics.has(V3_BOOT_ERRORS.AUTHORITY_V1_UNAVAILABLE)
   ||diagnostics.has(V3_BOOT_ERRORS.AUTHORITY_V2_DEGRADED))return 'degraded';
  return 'ready';
 };
 const all=options[PREFROZEN_RECORDS]===true?[...records]:[...records].map(r=>freeze(structuredClone(r)));
 // Atomic pair: a record whose same-chart pair is read from two entries is served only while its peer is authorized too.
 const ids=new Set(all.map(r=>r.candidateId));
 // A noncanonical id is not a pair member here; the per-selection checks below keep failing it closed as before.
 const peerOf=r=>{try{return requiredPairPeerOf(unitIdOf(r.candidateId));}catch{return null;}};
 const authorized=Object.freeze(all.filter(r=>{const peer=peerOf(r);return peer===null||ids.has(tokenOf(peer));}));
 const bySelection=new Map();
 const selectionPairs=[];
 const formationSelectionPairs=[];
 const formationSelectionSet=new Set();
 const vcdFlankingMenhStars=[];
 const vcdFlankingMenhStarSet=new Set();
 for(const r of authorized){
  const isForm=isFormationRecord(r);
  if(isForm){
   try{
    const uid=unitIdOf(r.candidateId);
    const anchorStar=P3_FLANKING_MENH_ANCHOR_STARS[uid];
    if(anchorStar&&Boolean(r.servedUnder)&&r.publicContent?.palace==='menh'&&r.publicContent?.starId===anchorStar&&!vcdFlankingMenhStarSet.has(anchorStar)){
     vcdFlankingMenhStarSet.add(anchorStar);
     vcdFlankingMenhStars.push(anchorStar);
    }
   }catch{/* noncanonical id handled fail-closed in evaluateCast */}
  }
  const stars=isForm?formationPeerStarsOf(r):[r.publicContent.starId];
  const seenStars=stars.length>1?new Set(stars):stars;
  for(const starId of seenStars){
   const key=`${starId}|${r.publicContent.palace}`;
   let bucket=bySelection.get(key);
   if(!bucket){bucket=[];bySelection.set(key,bucket);selectionPairs.push({starId,palaceId:r.publicContent.palace});}
   bucket.push(r);
   if(isForm&&!formationSelectionSet.has(key)){formationSelectionSet.add(key);formationSelectionPairs.push({starId,palaceId:r.publicContent.palace});}
  }
 }
 for(const [key,bucket] of bySelection)bySelection.set(key,Object.freeze(bucket));
 const cachedAuthorizedSelections=freeze(selectionPairs);
 const cachedAuthorizedFormationSelections=freeze(formationSelectionPairs);
 const cachedVcdFlankingMenhStars=freeze(vcdFlankingMenhStars);
 const activeDecisionSet=capability?activeDecisions(capability):new Set();
 const cachedActiveDecisionIds=capability?freeze([...activeDecisionSet].sort()):null;
 const capReport=capability?inspectAuthority(capability):null;
 const capLanes=capability?decisionLanes(capability):null;
 const levelC2Active=Boolean(capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false&&LEVELC2_DECISION_KEYS.every(k=>activeDecisionSet.has(k)));
 const menhRuleENonnetActive=Boolean(capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false
  &&activeDecisionSet.has(DK.OD_MENH_RULE_E_NONNET_01)&&capLanes&&Object.hasOwn(capLanes,DK.OD_MENH_RULE_E_NONNET_01)&&capLanes[DK.OD_MENH_RULE_E_NONNET_01]===DECISION_LANES.V2);
 const majLevelC2Active=Boolean(capReport&&OWNER_MODES.has(capReport.mode)&&capReport.adopted===true&&capReport.simulated===false&&MAJ_LEVELC2_DECISION_KEYS.every(k=>activeDecisionSet.has(k)));
 let executor=null,executorReady=false,warmed=false;
 // Each prepared context is an ephemeral capability issued for one server cast by this interpreter.
 // A weak binding prevents cross-cast or cross-interpreter reuse without retaining birth input or
 // chart snapshots beyond their caller-owned lifetime.
 const preparedCastBindings=new WeakMap();
 // A successful preparation snapshots the chart, so the caller-owned server facts must not
 // change in place afterward. Validate the bounded plain graphs before freezing anything;
 // this is done once at preparation, including already-shallow-frozen roots, not per selection.
 // Do not freeze the wrapper: replacing its chart/identity with a newly prepared pair is supported.
 const freezePreparedFacts=(chart,calculationIdentity)=>{
  const limits={nodes:65536,depth:48,keys:1024,string:24000};
  if(!isBoundedPlainEnvelope(chart,limits)
   ||(calculationIdentity!==undefined&&!isBoundedPlainEnvelope(calculationIdentity,limits)))return false;
  const seen=new WeakSet();
  const deep=v=>{
   if(!v||typeof v!=='object'||seen.has(v))return;
   seen.add(v);
   for(const key of Reflect.ownKeys(v))deep(Object.getOwnPropertyDescriptor(v,key).value);
   Object.freeze(v);
  };
  deep(chart);deep(calculationIdentity);
  return true;
 };
 // Built once per process. A failed build is cached as an executor that determines nothing (fail closed, logged
 // once) instead of re-loading every pinned wave source on each request.
 const ensureExecutor=()=>{if(!executor){try{const built=executorFactory(root,{capability});if(typeof built!=='function')throw Error('V3_EXECUTOR_INVALID');executor=built;executorReady=true;}catch{addBootError(V3_BOOT_ERRORS.EXECUTOR_UNAVAILABLE);executor=()=>null;executorReady=false;}}return executor;};
 // Shared single/batch evaluation path. `trace`, when given, receives the identity of each served item (aligned with `interpretations`)
 // and of each undetermined record; it is a server-internal side channel (released-synthesis layer) and never changes the public response.
 function evaluateCast(cast,certainty,selection,trace,preparedChart=null){
  if(!authorized.length)return response('none_released',selection);
  try{
   if(certainty!=='COMPUTED')return response('not_evaluable',selection);
   const rawMatches=bySelection.get(`${selection.starId}|${selection.palaceId}`);
   if(!rawMatches?.length)return response('no_applicable',selection);
   const chart=cast?.chart;if(!chart?.ok)return response('not_evaluable',selection);
   const calculationIdentity=cast.calculationIdentity;
   if(preparedChart!==null){
    const binding=preparedCastBindings.get(preparedChart);
    if(!binding||binding.cast.deref()!==cast||binding.chart.deref()!==chart||binding.calculationIdentity!==calculationIdentity){
     // Occupancy is checked on this chart, while the executor reads the prepared snapshot. A
     // mismatched snapshot cannot establish either applicability or non-applicability.
     if(trace)trace.status='EVALUATION_FAILED';
     return response('not_evaluable',selection);
    }
   }
   const palace=chart.palaces.find(p=>p.functionId===selection.palaceId);
   const starInPalace=Boolean(palace?.stars.some(s=>s.starId===selection.starId));
   const evalRecord=(runFn,prepared,released,includeDynamicLifecycle=false)=>{
    const unitId=unitIdOf(released.candidateId);let actual=null;
    try{actual=runFn(chart,unitId,certainty,{...(released.servedUnder?{underDecision:true}:{}),calculationIdentity,...(prepared?{preparedChart:prepared}:{}),...(includeDynamicLifecycle===true?{includeDynamicLifecycle:true}:{})});}catch{actual=null;}
    return {unitId,actual};
   };
   const isConventionFreeNeg=(actual,unitId,released=null)=>{
    if(!(actual&&actual.unitId===unitId&&Array.isArray(actual.conventions)&&!actual.conventions.length&&['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result)))return false;
    if(released?.servedUnder&&actual.domainContracts){
     if(!capReport||actual.domainContracts.authorityMode!==capReport.mode||actual.domainContracts.adopted!==true||actual.domainContracts.simulated!==false)return false;
    }
    return true;
   };
   const isCleanFallbackNeg=(actual)=>Boolean(!(actual?.domainContracts?.flags?.length)&&!(actual?.domainContracts?.reasons?.length));
   const isLevelC2Record=r=>Boolean(r.servedUnder?.decisions?.some(d=>LEVELC2_DECISION_KEYS.includes(d)));
   const isMajLevelC2Record=r=>Boolean(r.servedUnder?.decisions?.some(d=>MAJ_LEVELC2_DECISION_KEYS.includes(d)));
   const isSupportingFallbackDerivedRecord=r=>Boolean(r.servedUnder?.decisions?.some(d=>SUPPORTING_FALLBACK_DERIVED_KEYS.has(d)))&&!r.servedUnder?.decisions?.some(d=>MAJOR_DERIVED_DECISION_KEYS.has(d));
   const isMajorFallbackDerivedRecord=r=>Boolean(r.servedUnder?.decisions?.some(d=>MAJOR_DERIVED_DECISION_KEYS.has(d)))&&!r.servedUnder?.decisions?.some(d=>SUPPORTING_FALLBACK_DERIVED_KEYS.has(d));
   const items=[];let undetermined=false;
   const servedEntries=[];
   const evalFormationRecord=(released,idx,runFn,prepared)=>{
    const {unitId,actual}=evalRecord(runFn,prepared,released,true);
    if(servedUnderDecision(actual,unitId,released.servedUnder,capability)&&validFormationAttachment(actual,selection.palaceId)){
     const peerCohosts=[...new Set([released.publicContent.starId,...(released.publicContent.cohostStarIds||[])])].filter(s=>s&&s!==selection.starId);
     const lifecycle=projectPublicFormationLifecycle(actual.formationAttachment?.lifecycle,actual.formationAttachment?.dynamicLifecycle);
     const formationId=publicFormationIdOf(unitId);
     servedEntries.push({idx,item:{...released.publicContent,starId:selection.starId,cohostStarIds:peerCohosts,applicability:'APPLIES',provenance:released.provenance,regime:'formation_peer',peerPolicy:{precedence:'NONE',netting:false,suppression:false,polarityRead:false},...(formationId?{formationId}:{}),...(lifecycle?{lifecycle}:{})},identity:identityOf(released,unitId)});
    }else if(!isConventionFreeNeg(actual,unitId,released)){undetermined=true;trace?.undetermined.push(identityOf(released,unitId));}
   };
   const evalStandardRecord=(released,idx,runFn,prepared,derivedRegime='derived_rule',preEvaluated=null,ruleEOpts=null)=>{
    const {unitId,actual}=preEvaluated??evalRecord(runFn,prepared,released);
    // SEC-01: MDC-LEVELC/2 and MDC-LEVELC-MAJOR/2 records require their 4-key authority gates in both explicit-present and explicit-absent branches.
    if((isLevelC2Record(released)&&!levelC2Active)||(isMajLevelC2Record(released)&&!majLevelC2Active)){
     if(isConventionFreeNeg(actual,unitId,released))return {conventionFree:true,result:actual.result,fallbackEligible:false};
     undetermined=true;trace?.undetermined.push(identityOf(released,unitId));
     return {conventionFree:false,result:'UNDETERMINED',fallbackEligible:false};
    }
    const nonNettingField=ruleEOpts?.coServedUnitIds?.has(unitId)?{nonNetting:MENH_RULE_E_NONNET_META}:{};
    // MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01: lift CONTESTED Menh STAR_PLACEMENT unit ONLY when all 5 invariants (I1)-(I5) hold.
    if(ruleEOpts?.liftedContestedUnitIds?.has(unitId)){
     servedEntries.push({idx,item:{...released.publicContent,applicability:'APPLIES',provenance:released.provenance,nonNetting:MENH_RULE_E_NONNET_META},identity:identityOf(released,unitId)});
     return {conventionFree:true,result:'APPLIES',fallbackEligible:false};
    }
    // A record served under an owner-adopted decision (owner choice 2026-11-05 UTC: presented as APPLIES, its dependency disclosed in
    // the record's reviewed prose) is served only by servedUnderDecision; any other positive on it is undetermined.
    if(released.servedUnder){
     if(servedUnderDecision(actual,unitId,released.servedUnder,capability)){
      const idBase=identityOf(released,unitId);
      const identity=(derivedRegime==='derived_fallback'&&isMajorFallbackDerivedRecord(released))
       ?{...idBase,servedUnder:[...new Set([...(idBase.servedUnder??[]),'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01'])].sort()}
       :idBase;
      servedEntries.push({idx,item:{...released.publicContent,applicability:'APPLIES',provenance:released.provenance,...(isDerivedRecord(released)?{regime:derivedRegime}:{}),...nonNettingField},identity});
      return {conventionFree:true,result:'APPLIES',fallbackEligible:false};
     }
     if(isConventionFreeNeg(actual,unitId,released))return {conventionFree:true,result:actual.result,fallbackEligible:actual.result==='DOES_NOT_APPLY'&&isCleanFallbackNeg(actual)};
     undetermined=true;trace?.undetermined.push(identityOf(released,unitId));
     return {conventionFree:false,result:'UNDETERMINED',fallbackEligible:false};
    }
    // CONTESTED or convention-dependent results require an independently reviewed typed
    // disclosure contract; the current records authorize only unconditional APPLIES.
    // A negative is determined only when it is convention-free too: a decisive convention (e.g. an EX-1 tail exclusion
    // whose alternative reading applies) leaves the record undetermined, never a settled DOES_NOT_APPLY/EXCLUDED.
    const conventionFree=Boolean(actual&&actual.unitId===unitId&&Array.isArray(actual.conventions)&&!actual.conventions.length);
    if(conventionFree&&actual.result==='APPLIES'){
     servedEntries.push({idx,item:{...released.publicContent,applicability:'APPLIES',provenance:released.provenance,...nonNettingField},identity:identityOf(released,unitId)});
     return {conventionFree:true,result:'APPLIES',fallbackEligible:false};
    }
    if(conventionFree&&['DOES_NOT_APPLY','EXCLUDED'].includes(actual.result))return {conventionFree:true,result:actual.result,fallbackEligible:actual.result==='DOES_NOT_APPLY'&&isCleanFallbackNeg(actual)};
    undetermined=true;trace?.undetermined.push(identityOf(released,unitId));
    return {conventionFree:false,result:'UNDETERMINED',fallbackEligible:false};
   };
   const resolveMenhRuleECoServing=(evaluatedExplicit)=>{
    const liftedContestedUnitIds=new Set();
    const coServedUnitIds=new Set();
    if(selection.palaceId!=='menh'||!menhRuleENonnetActive||!evaluatedExplicit.length)return {liftedContestedUnitIds,coServedUnitIds};
    const byUnitId=new Map();
    for(const entry of evaluatedExplicit){
     if(!entry.unitId||byUnitId.has(entry.unitId))continue;
     byUnitId.set(entry.unitId,entry);
    }
    const passesI2=(r,unitId,actual)=>{
     if(!actual||actual.unitId!==unitId)return false;
     if(!Array.isArray(actual.conventions)||actual.conventions.length!==0)return false;
     if(r.servedUnder){
      return servedUnderDecision({...actual,result:actual.intrinsicResult},unitId,r.servedUnder,capability);
     }
     if(actual.intrinsicResult!=='APPLIES')return false;
     if(actual.domainContracts!==undefined){
      const dc=actual.domainContracts;
      if(!dc||typeof dc!=='object'||!capReport||dc.authorityMode!==capReport.mode||dc.adopted!==true||dc.simulated!==false||!Array.isArray(dc.flags)||dc.flags.length!==0||!Array.isArray(dc.reasons)||dc.reasons.length!==0)return false;
     }
     return true;
    };
    const passesI3=(actual)=>{
     if(!Array.isArray(actual?.peers))return false;
     for(const p of actual.peers){
      if(!p||p.peerEffect!=='LIVE_PEER')continue;
      const availOk=p.availability==='EVALUATED'
       ||(p.availability==='MISSING_ENCODING_OR_BATCH_MEMBER'&&p.result==='DOES_NOT_APPLY'&&p.absenceProof?.status==='NO_MATCH');
      if(!availOk||!MENH_RULE_E_CLEAN_PEER_RESULTS.has(p.result))return false;
     }
     return true;
    };
    const closureFor=(startUnitId)=>{
     const start=byUnitId.get(startUnitId);
     if(!start||start.actual?.result!=='CONTESTED')return null;
     const visited=new Set([startUnitId]);
     const queue=[startUnitId];
     while(queue.length){
      const curId=queue.shift();
      const cur=byUnitId.get(curId);
      if(!cur||OD_PP1_PERMANENTLY_REJECTED_MENH_UNITS.has(curId))return null;
      if(isFormationRecord(cur.r)||isDerivedRecord(cur.r)||isLevelC2Record(cur.r))return null;
      if(cur.r.publicContent?.palace!=='menh'||cur.r.publicContent?.starId!==selection.starId)return null;
      if(!(cur.actual?.result==='CONTESTED'||MENH_RULE_E_POSITIVE_RESULTS.has(cur.actual?.result)))return null;
      if(!passesI2(cur.r,curId,cur.actual)||!passesI3(cur.actual))return null;
      const posPeers=cur.actual.peers.filter(p=>p&&p.peerEffect==='LIVE_PEER'&&MENH_RULE_E_POSITIVE_RESULTS.has(p.result));
      if(cur.actual.result==='CONTESTED'&&posPeers.length===0)return null;
      for(const p of posPeers){
       if(typeof p.unitId!=='string'||p.unitId===curId||OD_PP1_PERMANENTLY_REJECTED_MENH_UNITS.has(p.unitId))return null;
       const peerEntry=byUnitId.get(p.unitId);
       if(!peerEntry||!MENH_RULE_E_POSITIVE_RESULTS.has(peerEntry.actual?.intrinsicResult))return null;
       if(!visited.has(p.unitId)){visited.add(p.unitId);queue.push(p.unitId);}
      }
     }
     return visited.size>=2?visited:null;
    };
    for(const entry of evaluatedExplicit){
     if(entry.actual?.result!=='CONTESTED')continue;
     const closed=closureFor(entry.unitId);
     if(closed){
      liftedContestedUnitIds.add(entry.unitId);
      for(const uid of closed)coServedUnitIds.add(uid);
     }
    }
    return {liftedContestedUnitIds,coServedUnitIds};
   };
   if(starInPalace){
    const explicitIndexed=[],derivedIndexed=[],formationIndexed=[];
    for(let i=0;i<rawMatches.length;i+=1){
     const r=rawMatches[i];
     if(isFormationRecord(r))formationIndexed.push({r,idx:i});
     else if(isDerivedRecord(r))derivedIndexed.push({r,idx:i});
     else explicitIndexed.push({r,idx:i});
    }
    const run=ensureExecutor();
    const prepared=preparedChart??(typeof run.prepare==='function'?run.prepare(chart,calculationIdentity):null);
    if(explicitIndexed.length===0){
     for(let i=0;i<rawMatches.length;i+=1){
      const released=rawMatches[i];
      if(released.servedUnder&&isFormationRecord(released))evalFormationRecord(released,i,run,prepared);
      else evalStandardRecord(released,i,run,prepared,'derived_rule');
     }
    }else{
     const explicitResults=[];
     if(selection.palaceId==='menh'&&menhRuleENonnetActive){
      const evaluatedExplicit=explicitIndexed.map(({r,idx})=>({r,idx,...evalRecord(run,prepared,r)}));
      const ruleEOpts=resolveMenhRuleECoServing(evaluatedExplicit);
      for(const entry of evaluatedExplicit){
       explicitResults.push(evalStandardRecord(entry.r,entry.idx,run,prepared,'derived_rule',entry,ruleEOpts));
      }
     }else{
      for(const {r,idx} of explicitIndexed)explicitResults.push(evalStandardRecord(r,idx,run,prepared,'derived_rule'));
     }
     const allExplicitCleanDoesNotApply=explicitResults.length===explicitIndexed.length
      &&explicitResults.length>0
      &&explicitResults.every(res=>res.conventionFree===true&&res.result==='DOES_NOT_APPLY'&&res.fallbackEligible===true);
     const derivedFallbackIndexed=derivedIndexed.filter(({r})=>isSupportingFallbackDerivedRecord(r));
     if(levelC2Active&&derivedFallbackIndexed.length>0&&allExplicitCleanDoesNotApply){
      for(const {r,idx} of derivedFallbackIndexed)evalStandardRecord(r,idx,run,prepared,'derived_fallback');
     }
     const majorFallbackIndexed=derivedIndexed.filter(({r})=>isMajorFallbackDerivedRecord(r));
     if(majLevelC2Active&&majorFallbackIndexed.length>0&&allExplicitCleanDoesNotApply){
      for(const {r,idx} of majorFallbackIndexed)evalStandardRecord(r,idx,run,prepared,'derived_fallback');
     }
     for(const {r,idx} of formationIndexed){
      if(r.servedUnder)evalFormationRecord(r,idx,run,prepared);
      else evalStandardRecord(r,idx,run,prepared,'derived_rule');
     }
    }
   }else{
    // SEC-03: only canonical anchor stars of authorized flanking Mệnh formations may bypass occupancy on VCD Mệnh;
    // never spoof starId occupancy and never evaluate non-formation or non-Mệnh records when starId is absent.
    const isVcdMenh=selection.palaceId==='menh'&&Boolean(palace)&&!palace.stars.some(s=>s.category==='chinh_tinh');
    const matches=isVcdMenh?rawMatches.filter(r=>isFlankingMenhAnchorRecord(r,selection)):[];
    if(!matches.length)return response('no_applicable',selection);
    const run=ensureExecutor();
    const prepared=preparedChart??(typeof run.prepare==='function'?run.prepare(chart,calculationIdentity):null);
    for(let i=0;i<matches.length;i+=1){
     const released=matches[i];
     if(released.servedUnder&&isFormationRecord(released))evalFormationRecord(released,i,run,prepared);
     else evalStandardRecord(released,i,run,prepared,'derived_rule');
    }
   }
   servedEntries.sort((a,b)=>a.idx-b.idx);
   for(const entry of servedEntries){items.push(entry.item);trace?.served.push(entry.identity);}
   if(!items.length)return response(undetermined?'not_evaluable':'no_applicable',selection);
   const out=response('released',selection,items,undetermined);if(Buffer.byteLength(JSON.stringify(out))>64*1024){if(trace)trace.status='RESPONSE_BUDGET_EXCEEDED';return response('not_evaluable',selection);}
   return out;
  }catch{if(trace)trace.status='EVALUATION_FAILED';return response('not_evaluable',selection);}
 }
 function evaluate(input,selection,trace){
  if(!authorized.length)return response('none_released',selection);
  try{
   const conversion=convertB3(input);
   if(!conversion.ok||conversion.calendar.certainty!=='COMPUTED')return response('not_evaluable',selection);
   if(!bySelection.has(`${selection.starId}|${selection.palaceId}`))return response('no_applicable',selection);
   return evaluateCast(normalizedChartCastOf({...input,name:''}),conversion.calendar.certainty,selection,trace);
  }catch{if(trace)trace.status='EVALUATION_FAILED';return response('not_evaluable',selection);}
 }
 function formatIdentified(out,trace){
  const served=out.availability==='released'&&trace.served.length===out.interpretations.length?trace.served:[];
  const undetermined=out.availability==='released'||out.availability==='not_evaluable'?trace.undetermined:[];
  const traceStatus=trace.status==='COMPLETE'&&served.length!==trace.served.length?'SERVED_TRACE_DISCARDED':trace.status;
  return freeze({response:out,served:served.map(x=>({...x})),undetermined:undetermined.map(x=>({...x})),traceStatus});
 }
 return Object.freeze({
  releasedCount:()=>authorized.length,
  /** Pure non-initializing snapshot of unique constant non-PII V3_BOOT_ERROR:* codes recorded at boot / executor init. */
  bootDiagnostics,
  /** Pure non-initializing readiness state derived from authorized count and recorded boot diagnostics. */
  readinessStatus,
  /** Pre-warms the single fail-closed executor and all active lazy registries once without caching any birth input; returns true only when ready. */
  warm:()=>{
   if(!authorized.length)return false;
   const run=ensureExecutor();
   if(executorReady&&!warmed){warmed=true;try{run.warmUnits?.(authorized.map(r=>unitIdOf(r.candidateId)));}catch{}}
   return executorReady;
  },
  interpret:(input,selection)=>evaluate(input,selection,null),
  /** Server-internal only: prepares one validated chart handle once for batch interpretCast calls on the same cast.
   * Successful preparation makes the chart and producer identity read-only; caller may replace the wrapper fields only
   * by preparing again. This never accepts a client-supplied chart.
   */
  prepareCast:(cast)=>{
   if(!authorized.length||!cast?.chart?.ok)return null;
   const run=ensureExecutor();
   const chart=cast.chart,calculationIdentity=cast.calculationIdentity;
   const prepared=typeof run.prepare==='function'?run.prepare(chart,calculationIdentity):null;
   if(prepared!==null&&typeof prepared==='object'&&prepared.valid===true){
    if(!freezePreparedFacts(chart,calculationIdentity))return freeze({valid:false,errors:[{path:'/chart',code:'INVALID_CHART_CONTEXT'}],handle:null});
    preparedCastBindings.set(prepared,{cast:new WeakRef(cast),chart:new WeakRef(chart),calculationIdentity});
   }
   return prepared;
  },
  /** Server-internal only: reuses the exact cast + COMPUTED certainty (and optional interpreter-issued preparedChart handle) across selections in one batch request. */
  interpretCast:(cast,certainty,selection,preparedChart=null)=>evaluateCast(cast,certainty,selection,null,preparedChart),
  /** Server-internal only: reuses a pre-cast validated chart + preparedChart handle for identified synthesis sweeps (zero repeated chart casting). */
  interpretCastIdentified:(cast,certainty,selection,preparedChart=null)=>{
   const trace={served:[],undetermined:[],status:'COMPLETE'};
   return formatIdentified(evaluateCast(cast,certainty,selection,trace,preparedChart),trace);
  },
  /**
   * Server-internal (not routed): the same frozen public response plus the identity of every served and undetermined record.
   * Identities are copied from the authorized set only, so a WITHHELD record can never appear. A response that is not `released`
   * carries no served identity. traceStatus discloses why a trace is incomplete: RESPONSE_BUDGET_EXCEEDED (64 KiB overflow
   * turned a released selection into not_evaluable) or EVALUATION_FAILED (invalid prepared-context binding or late exception; undetermined may be partial).
   */
  interpretIdentified(input,selection){
   const trace={served:[],undetermined:[],status:'COMPLETE'};
   return formatIdentified(evaluate(input,selection,trace),trace);
  },
  /** Star × function-palace pairs that have at least one authorized record (no content). */
  authorizedSelections:()=>cachedAuthorizedSelections,
  /** Star × function-palace pairs for legitimately released & runtime-authorized peer formations (including phu_tinh / tu_hoa hosts). */
  authorizedFormationSelections:()=>cachedAuthorizedFormationSelections,
  /** Canonical anchor starIds for authorized flanking P3 formations evaluated strictly on VCD (chinh_tinh-less) menh palaces. */
  authorizedVcdFlankingMenhStars:()=>cachedVcdFlankingMenhStars,
  /**
   * Decision keys active under the capability this interpreter was built with, or null when no capability was loaded (the
   * runtime loads one only when an authorized record declares servedUnder). null means UNKNOWN, never "not adopted".
   */
  activeDecisionIds:()=>cachedActiveDecisionIds
 });
}
let lazyDefaultInstance=null;
const ensureDefaultV3Release=()=>{
 if(lazyDefaultInstance===null){
  try{
   lazyDefaultInstance=createV3ReleaseRuntime(readV3Inputs(),readV3Text(REPO_ROOT,V3_PATHS.artifact));
  }catch{
   const diagnostics=new Set();
   recordBootError(diagnostics,V3_BOOT_ERRORS.ARTIFACT_MISMATCH_OR_CORRUPT);
   lazyDefaultInstance=createV3Interpreter([],{[BOOT_DIAGNOSTICS]:diagnostics});
  }
 }
 return lazyDefaultInstance;
};
export const defaultV3Release=Object.freeze({
 releasedCount:()=>ensureDefaultV3Release().releasedCount(),
 bootDiagnostics:()=>ensureDefaultV3Release().bootDiagnostics(),
 readinessStatus:()=>ensureDefaultV3Release().readinessStatus(),
 warm:()=>ensureDefaultV3Release().warm(),
 interpret:(input,selection)=>ensureDefaultV3Release().interpret(input,selection),
 prepareCast:(cast)=>ensureDefaultV3Release().prepareCast(cast),
 interpretCast:(cast,certainty,selection,preparedChart=null)=>ensureDefaultV3Release().interpretCast(cast,certainty,selection,preparedChart),
 interpretCastIdentified:(cast,certainty,selection,preparedChart=null)=>ensureDefaultV3Release().interpretCastIdentified(cast,certainty,selection,preparedChart),
 interpretIdentified:(input,selection)=>ensureDefaultV3Release().interpretIdentified(input,selection),
 authorizedSelections:()=>ensureDefaultV3Release().authorizedSelections(),
 authorizedFormationSelections:()=>ensureDefaultV3Release().authorizedFormationSelections(),
 authorizedVcdFlankingMenhStars:()=>ensureDefaultV3Release().authorizedVcdFlankingMenhStars(),
 activeDecisionIds:()=>ensureDefaultV3Release().activeDecisionIds()
});
