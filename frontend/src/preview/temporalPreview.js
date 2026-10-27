// Authenticated calculation-only presentation. No placement or interpretation evaluation.
import { snapshotPreviewData, exactPreviewKeys as exact } from '../tuvi/v3PreviewData.js';
import { createPreviewRequest } from './localProvider.js';
import { TEMPORAL_PROFILES } from './temporalRegistry.js';
const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
const digest=async x=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(canonical(x)))))].map(n=>n.toString(16).padStart(2,'0')).join('');
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(x);
const codes=x=>Array.isArray(x)&&x.length<=48&&new Set(x).size===x.length&&x.every(v=>typeof v==='string'&&v.length<=512&&/^[A-Za-z0-9_./:@#-]+$/.test(v));
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const branches=['Tí','Sửu','Dần','Mão','Thìn','Tị','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
const stems=['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
const CALC=['SUPPORTED','INSUFFICIENT_INPUT','UNSUPPORTED_CONVENTION','UNRESOLVED','BLOCKED_SOURCE','BLOCKED_APPROVAL','INVALID_INPUT','NOT_APPLIED'];
// Stable context axes for the admitted UI requests, not placement/calendar rules.
const EVIDENCE_BY_CALC={SUPPORTED:'SUPPORTED_WITH_CONVENTION',INSUFFICIENT_INPUT:'UNRESOLVED',UNRESOLVED:'UNRESOLVED',INVALID_INPUT:'BLOCKED',NOT_APPLIED:'BLOCKED',BLOCKED_SOURCE:'BLOCKED'};
const SUPPORTED_NATIVE={'P7-C-CLASSICAL':'SUPPORTED_WITH_CONVENTION','P7-C-IZTRO':'branch_placed','P7-C-MINOR-IZTRO':'branch_placed','P7-C-TAISUI':'SUPPORTED'};
export function validTemporalPeriod(p){
 if(!exact(p,['schemaVersion','periodKind','calculationProfileId','sourceProfileId','view','conventions'])||p.schemaVersion!=='b3.temporal-context-request/1')return false;
 const profile=TEMPORAL_PROFILES.find(b=>b.periodKind===p.periodKind&&b.sourceProfileId===p.sourceProfileId&&b.calculationProfileId===p.calculationProfileId);
 if(!profile||!p.view||Array.isArray(p.view)||Object.keys(p.view).some(k=>!['timezone','nominalAge','date'].includes(k))||p.view.timezone!=='Asia/Ho_Chi_Minh'
  ||!equal(p.conventions,{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}))return false;
 if(Object.hasOwn(p.view,'nominalAge')&&(!integer(p.view.nominalAge,1,125)||p.periodKind==='luu_thai_tue'))return false;
 if(Object.hasOwn(p.view,'date')){const d=p.view.date;if(p.periodKind!=='luu_thai_tue'||!exact(d,['day','month','year'])||!integer(d.year,1960,2199)||!integer(d.month,1,12)||!integer(d.day,1,31))return false;}
 return true;
}
export function temporalSelectionKey(selection){
 try{const s=snapshotPreviewData(selection);return exact(s,['kind','chartId','requestId','period'])&&s.kind==='temporal'&&id(s.chartId)&&id(s.requestId)&&validTemporalPeriod(s.period)?JSON.stringify(canonical(s)):null;}catch{return null;}
}
export function makeTemporalPeriod(sourceProfileId,age,date){
 const p=TEMPORAL_PROFILES.find(p=>p.sourceProfileId===sourceProfileId);if(!p)return null;
 const view={timezone:'Asia/Ho_Chi_Minh'};
 if(p.periodKind==='luu_thai_tue'){
  if(date){const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(date);if(!match)return null;view.date={year:Number(match[1]),month:Number(match[2]),day:Number(match[3])};}
 }else if(age!==''){if(!/^\d{1,3}$/.test(age))return null;view.nominalAge=Number(age);}
 const period={schemaVersion:'b3.temporal-context-request/1',periodKind:p.periodKind,calculationProfileId:p.calculationProfileId,sourceProfileId:p.sourceProfileId,view,
  conventions:{ageConvention:'caller_supplied_nominal_age',yearBoundary:'lunar_new_year',leapMonth:'not_applied'}};
 return validTemporalPeriod(period)?period:null;
}
export async function adaptTemporalPreview(raw,selection,committed){
 const invalid={state:'invalid_response'};
 try{
  const wire=snapshotPreviewData(raw),key=temporalSelectionKey(selection);
  if(new TextEncoder().encode(JSON.stringify(wire)).length>32768||!key||!exact(wire,['schemaVersion','selection','state','context'])||wire.schemaVersion!=='v3-temporal-preview/1'
   ||wire.state!=='ready'||temporalSelectionKey(wire.selection)!==key)return invalid;
  const c=wire.context,s=wire.selection,period=s.period,profile=TEMPORAL_PROFILES.find(p=>p.sourceProfileId===period.sourceProfileId);
  const expected=await createPreviewRequest({selection,committed});
  if(!exact(c,['schemaVersion','contextId','natal','periodKind','originLayer','calculationProfileId','sourceProfileId','profileEvidenceDigest','periodIdentity','boundaries',
   'physicalBranch','natalFunctionMapping','annualStarInstances','calculationStatus','nativeStatus','availability','evidenceStatus','reasonCodes','provenance','limitations','interpretation','interpretationStatus','publicRelease','method'])
   ||c.schemaVersion!=='b3.temporal-context/1'||c.periodKind!==profile.periodKind||c.originLayer!==profile.originLayer||c.calculationProfileId!==profile.calculationProfileId||c.sourceProfileId!==profile.sourceProfileId
   ||!exact(c.natal,['chartId','revision','conventionDigest','calculationProfile'])||c.natal.revision!==expected.chartDigest||c.natal.chartId!==`natal:${expected.chartDigest}`
   ||!equal(c.natal.calculationProfile,expected.profile)||!hash(c.profileEvidenceDigest)||!CALC.includes(c.calculationStatus)
   ||!(c.nativeStatus===null||typeof c.nativeStatus==='string'&&/^[A-Za-z0-9_:-]{1,128}$/.test(c.nativeStatus))
   ||!codes(c.reasonCodes)||c.interpretation!==null||c.interpretationStatus!=='UNAVAILABLE'||c.publicRelease!=='WITHHELD'||c.method!=='NONE'||!equal(c.annualStarInstances,[]))return invalid;
  const conventionDigest=await digest(expected.profile);
  if(c.natal.conventionDigest!==conventionDigest||c.contextId!==`temporal:${await digest({version:c.schemaVersion,natalRevision:expected.chartDigest,natalConventionDigest:conventionDigest,request:period,profileEvidenceDigest:c.profileEvidenceDigest})}`)return invalid;
  const pi=c.periodIdentity,b=c.boundaries,pv=c.provenance;
  if(!exact(pi,['id','requested','nominalAge','viewingLunarYear','yearBranch','yearStem'])||!equal(pi.requested,period.view)||pi.id!==`period:${await digest({contextId:c.contextId,view:period.view})}`
   ||!(pi.nominalAge===null||integer(pi.nominalAge,1,125))||!(pi.viewingLunarYear===null||integer(pi.viewingLunarYear,1959,2199))
   ||!(pi.yearBranch===null||branches.includes(pi.yearBranch))||!(pi.yearStem===null||stems.includes(pi.yearStem))
   ||!exact(b,['requested','timezone','natalCalendar','natalLeapConvention','dateBoundary','flowYearMenhRotation'])||!equal(b.requested,period.conventions)||b.timezone!==period.view.timezone
   ||b.natalCalendar!==expected.profile.calendarConvention||b.natalLeapConvention!=='ENGINE_DAY15_SPLIT;CLASSICAL_REFUSES_LEAP_DAYS_1_14'||b.dateBoundary!=='EXISTING_TIME_CONTEXT_ONLY'||b.flowYearMenhRotation!=='NOT_APPLIED'
   ||!exact(pv,['sourceRefs','sourceEvidenceVerified','evidencePins','capabilitySources','ageOrigin','ageDerivation','suppliedFields','derivedFields','requiredOperands'])||typeof pv.sourceEvidenceVerified!=='boolean'
   ||!codes(pv.capabilitySources)||!codes(pv.suppliedFields)||!codes(pv.derivedFields)||!['view.nominalAge','not_supplied','not_available'].includes(pv.ageOrigin)||pv.ageDerivation!=='not_applied')return invalid;
  if(period.periodKind!=='luu_thai_tue'&&[pi.viewingLunarYear,pi.yearBranch,pi.yearStem].some(v=>v!==null))return invalid;
  const metadata={schemaVersion:c.schemaVersion,periodKind:c.periodKind,originLayer:c.originLayer,calculationProfileId:c.calculationProfileId,sourceProfileId:c.sourceProfileId,
   profileEvidenceDigest:c.profileEvidenceDigest,sourceRefs:pv.sourceRefs,sourceEvidenceVerified:pv.sourceEvidenceVerified,evidencePins:pv.evidencePins,requiredOperands:pv.requiredOperands,limitations:c.limitations};
  if(await digest(metadata)!==profile.metadataFingerprints[pv.sourceEvidenceVerified?'verified':'blocked'])return invalid;
  if(c.availability!==(c.calculationStatus==='SUPPORTED'?'AVAILABLE':c.calculationStatus==='UNRESOLVED'?'UNRESOLVED':'NOT_EVALUABLE')
   // Unsupported-convention/approval gates retain their source-specific BLOCKED or UNRESOLVED evidence.
   ||(EVIDENCE_BY_CALC[c.calculationStatus]?c.evidenceStatus!==EVIDENCE_BY_CALC[c.calculationStatus]:!['BLOCKED','UNRESOLVED'].includes(c.evidenceStatus))
   ||!pv.sourceEvidenceVerified&&(c.calculationStatus!=='BLOCKED_SOURCE'||c.evidenceStatus!=='BLOCKED'))return invalid;
  if(c.calculationStatus==='SUPPORTED'){
   const branch=c.physicalBranch,m=c.natalFunctionMapping,natalPalaces=committed.chart.normalizedChart.palaces;
   if(!pv.sourceEvidenceVerified||c.nativeStatus!==SUPPORTED_NATIVE[profile.sourceProfileId]||!pv.capabilitySources.length||!exact(branch,['name','index','indexConvention'])||!integer(branch.index,0,11)||branch.name!==branches[branch.index]||branch.indexConvention!=='TY_ZERO'
    ||!exact(m,['palaceId','functionId','originLayer'])||m.originLayer!=='NATAL'||m.palaceId!==String(branch.index+1)
    ||!natalPalaces.some(p=>p.id===m.palaceId&&p.functionId===m.functionId)||pi.nominalAge!==(period.view.nominalAge??null))return invalid;
   if(period.periodKind==='luu_thai_tue'&&(!period.view.date||pi.yearBranch!==branch.name||pi.yearStem===null||pi.viewingLunarYear===null
    ||![period.view.date.year,period.view.date.year-1].includes(pi.viewingLunarYear)))return invalid;
  }else if(c.physicalBranch!==null||c.natalFunctionMapping!==null||!c.reasonCodes.length)return invalid;
  return {state:'ready',selection:s,context:c};
 }catch{return invalid;}
}
