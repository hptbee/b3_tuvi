import {PALACE_LABELS} from '../components/structuredAnalysisContract.js';
import {CONTEXT_STAR_NAMES} from './publicStarIdentities.js';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';
const PALACES=Object.keys(PALACE_LABELS);
const MAJOR_STAR_IDS=new Set(['tu_vi','thien_phu','thai_duong','vu_khuc','thien_dong','liem_trinh','thai_am','tham_lang','cu_mon','thien_tuong','thien_co','thien_luong','that_sat','pha_quan']);
const SUPPORTING_SUMMARY_KEYS=['releasedCount','explicitCount','derivedCount','favourableCount','unfavourableCount','mixedOrNeutralCount','notEvaluableCount','stars'];
const SUPPORTING_SUMMARY_KEYS_WITH_EXPLICIT=[...SUPPORTING_SUMMARY_KEYS,'explicitStars'];
const SUPPORTING_STAR_KEYS=['starId','releasedCount','regimes'];
const SUPPORTING_EXPLICIT_STAR_KEYS=['starId','releasedCount','polarities'];
const SUPPORTING_REGIMES=new Set(['explicit_rule','derived_rule','derived_fallback']);
const SUPPORTING_POLARITIES=new Set(['favourable','unfavourable','mixed','neutral']);
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const nonNegInt=(v,max=256)=>Number.isInteger(v)&&v>=0&&v<=max;
function snapshotChartPayload(input){
 let nodes=0;
 const copy=(v,depth=0)=>{
  if(++nodes>8192||depth>10)throw Error();
  if(v===null||typeof v==='boolean'||(typeof v==='number'&&Number.isFinite(v)))return v;
  if(typeof v==='string'){if(v.length>4096)throw Error();return v;}
  if(!v||typeof v!=='object'||![Object.prototype,Array.prototype,null].includes(Object.getPrototypeOf(v)))throw Error();
  const isArr=Array.isArray(v),keys=Reflect.ownKeys(v);
  if(isArr){
   if(v.length>64||keys.length!==v.length+1)throw Error();
   const out=[];
   for(let i=0;i<v.length;i+=1){
    if(!Object.hasOwn(v,i))throw Error();
    const d=Object.getOwnPropertyDescriptor(v,i);
    if(!d||!Object.hasOwn(d,'value'))throw Error();
    out.push(copy(d.value,depth+1));
   }
   return out;
  }
  if(keys.length>32)throw Error();
  const out=Object.create(null);
  for(const k of keys){
   if(typeof k!=='string'||k.length>64||['__proto__','prototype','constructor'].includes(k))throw Error();
   const d=Object.getOwnPropertyDescriptor(v,k);
   if(!d||!Object.hasOwn(d,'value'))throw Error();
   out[k]=copy(d.value,depth+1);
  }
  return out;
 };
 const data=copy(input);
 if(new TextEncoder().encode(JSON.stringify(data)).length>256*1024)throw Error();
 return data;
}
function normalizeSupportingSummary(summary){
 if(summary===undefined)return null;
 const hasExplicitStars=Object.hasOwn(summary??{},'explicitStars');
 const validKeys=hasExplicitStars?exact(summary,SUPPORTING_SUMMARY_KEYS_WITH_EXPLICIT):exact(summary,SUPPORTING_SUMMARY_KEYS);
 if(!validKeys)throw Error();
 const {releasedCount,explicitCount,derivedCount,favourableCount,unfavourableCount,mixedOrNeutralCount,notEvaluableCount,stars,explicitStars}=summary;
 if(!nonNegInt(releasedCount)||!nonNegInt(explicitCount)||!nonNegInt(derivedCount)
  ||!nonNegInt(favourableCount)||!nonNegInt(unfavourableCount)||!nonNegInt(mixedOrNeutralCount)
  ||!nonNegInt(notEvaluableCount)||!Array.isArray(stars)||stars.length>64)throw Error();
 if(explicitCount+derivedCount!==releasedCount||favourableCount+unfavourableCount+mixedOrNeutralCount!==releasedCount)throw Error();
 const seen=new Set();const starById=new Map();let starUnits=0;
 const normalizedStars=stars.map(entry=>{
  if(!exact(entry,SUPPORTING_STAR_KEYS)||typeof entry.starId!=='string'||!Object.hasOwn(CONTEXT_STAR_NAMES,entry.starId)
   ||MAJOR_STAR_IDS.has(entry.starId)
   ||seen.has(entry.starId)||!Number.isInteger(entry.releasedCount)||entry.releasedCount<1||entry.releasedCount>16
   ||!Array.isArray(entry.regimes)||entry.regimes.length<1||entry.regimes.length>3
   ||!entry.regimes.every(r=>typeof r==='string'&&SUPPORTING_REGIMES.has(r))
   ||new Set(entry.regimes).size!==entry.regimes.length)throw Error();
  seen.add(entry.starId);starUnits+=entry.releasedCount;
  const frozenEntry=Object.freeze({starId:entry.starId,releasedCount:entry.releasedCount,regimes:Object.freeze([...entry.regimes])});
  starById.set(entry.starId,frozenEntry);
  return frozenEntry;
 });
 if(starUnits!==releasedCount)throw Error();
 let normalizedExplicitStars;
 if(hasExplicitStars){
  if(!Array.isArray(explicitStars)||explicitStars.length>64)throw Error();
  const seenExp=new Set();let expUnits=0;
  normalizedExplicitStars=explicitStars.map(entry=>{
   if(!exact(entry,SUPPORTING_EXPLICIT_STAR_KEYS)||typeof entry.starId!=='string'||!Object.hasOwn(CONTEXT_STAR_NAMES,entry.starId)
    ||MAJOR_STAR_IDS.has(entry.starId)||seenExp.has(entry.starId)
    ||!Number.isInteger(entry.releasedCount)||entry.releasedCount<1||entry.releasedCount>16
    ||!Array.isArray(entry.polarities)||entry.polarities.length<1||entry.polarities.length>4
    ||!entry.polarities.every(pol=>typeof pol==='string'&&SUPPORTING_POLARITIES.has(pol))
    ||new Set(entry.polarities).size!==entry.polarities.length)throw Error();
   const parent=starById.get(entry.starId);
   if(!parent||!parent.regimes.includes('explicit_rule')||entry.releasedCount>parent.releasedCount)throw Error();
   seenExp.add(entry.starId);expUnits+=entry.releasedCount;
   return Object.freeze({starId:entry.starId,releasedCount:entry.releasedCount,polarities:Object.freeze([...entry.polarities])});
  });
  if(expUnits!==explicitCount)throw Error();
 }
 return Object.freeze({
  releasedCount,explicitCount,derivedCount,
  favourableCount,unfavourableCount,mixedOrNeutralCount,
  notEvaluableCount,stars:Object.freeze(normalizedStars),
  ...(hasExplicitStars?{explicitStars:Object.freeze(normalizedExplicitStars)}:{})
 });
}
export function normalizeChartReadings(rawValue){
 try{
  const value=snapshotChartPayload(rawValue);
  if(!exact(value,['schema','availability','palaces','formations','synthesis'])||value.schema!=='b3.v3-public-chart-readings/2'
   ||!['none_released','no_applicable','not_evaluable','released'].includes(value.availability)
   ||!Array.isArray(value.palaces)||value.palaces.length!==12)throw Error();
  for(const hold of [value.formations,value.synthesis])if(!exact(hold,['availability','interpretation','method'])||hold.availability!=='withheld'||hold.interpretation!==null||hold.method!=='NONE')throw Error();
  let count=0,released=0,unknown=0,totalSupportingStars=0,totalSupportingReleased=0,totalSupportingUnknown=0,totalExplicitSup=0;const residentStars=new Set(),explicitSupStars=new Set();
  const palaces=value.palaces.map((p,i)=>{
   const hasSummary=Object.hasOwn(p??{},'supportingSummary');
   const hasExplicitSup=Object.hasOwn(p??{},'explicitSupportingReadings');
   const expectedKeys=['palaceId','readings',...(hasSummary?['supportingSummary']:[]),...(hasExplicitSup?['explicitSupportingReadings']:[])];
   const validPalace=exact(p,expectedKeys);
   if(!validPalace||p.palaceId!==PALACES[i]||!Array.isArray(p.readings)||p.readings.length>64)throw Error();
   const palaceStars=new Set();
   const readings=p.readings.map(item=>{
    const selection=item?.selection;
    if(selection?.palaceId!==p.palaceId||palaceStars.has(selection.starId)||++count>64)throw Error();
    const normalized=normalizeV3PublicInterpretations(item,selection);
    if(normalized.status!=='available'||!['released','not_evaluable'].includes(normalized.availability))throw Error();
    const isMenhNonResidentProbe=p.palaceId==='menh'&&(
     (normalized.availability==='released'&&normalized.interpretations.length>0&&normalized.interpretations.every(x=>x.regime==='formation_peer'))
     ||normalized.availability==='not_evaluable'
    );
    if(!isMenhNonResidentProbe){
     if(residentStars.has(selection.starId)||explicitSupStars.has(selection.starId))throw Error();
     residentStars.add(selection.starId);
    }
    if(normalized.availability==='released')released++;else unknown++;
    palaceStars.add(selection.starId);return normalized;
   });
   const supportingSummary=hasSummary?normalizeSupportingSummary(p.supportingSummary):null;
   if(supportingSummary){
    totalSupportingStars+=supportingSummary.stars.length;
    totalSupportingReleased+=supportingSummary.releasedCount;
    totalSupportingUnknown+=supportingSummary.notEvaluableCount;
    if(totalSupportingStars>128)throw Error();
   }
   let explicitSupportingReadings=[];
   if(hasExplicitSup){
    if(!Array.isArray(p.explicitSupportingReadings)||p.explicitSupportingReadings.length>64)throw Error();
    const palaceExpStars=new Set();
    explicitSupportingReadings=p.explicitSupportingReadings.map(item=>{
     const selection=item?.selection;
     if(selection?.palaceId!==p.palaceId||typeof selection?.starId!=='string'||!Object.hasOwn(CONTEXT_STAR_NAMES,selection.starId)
      ||MAJOR_STAR_IDS.has(selection.starId)||palaceStars.has(selection.starId)||palaceExpStars.has(selection.starId)
      ||residentStars.has(selection.starId)||explicitSupStars.has(selection.starId)||++totalExplicitSup>128)throw Error();
     const normalized=normalizeV3PublicInterpretations(item,selection);
     if(normalized.status!=='available'||normalized.availability!=='released'||normalized.interpretations.length<1
      ||!normalized.interpretations.every(x=>x.regime===undefined||x.regime==='explicit_rule'))throw Error();
     palaceExpStars.add(selection.starId);explicitSupStars.add(selection.starId);
     return normalized;
    });
   }
   return Object.freeze({
    palaceId:p.palaceId,
    readings:Object.freeze(readings),
    ...(hasSummary?{supportingSummary}:{}),
    ...(hasExplicitSup?{explicitSupportingReadings:Object.freeze(explicitSupportingReadings)}:{})
   });
  });
  if((value.availability==='released')!==Boolean(released)||unknown&&value.availability!=='released'&&value.availability!=='not_evaluable')throw Error();
  if(value.availability==='none_released'&&(totalSupportingReleased>0||totalSupportingUnknown>0||totalExplicitSup>0))throw Error();
  if(value.availability==='not_evaluable'&&!unknown&&totalExplicitSup>0)throw Error();
  return Object.freeze({status:'available',availability:value.availability,palaces:Object.freeze(palaces)});
 }catch{return Object.freeze({status:'invalid_response'});}
}
