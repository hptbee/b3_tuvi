import {PALACE_LABELS} from '../components/structuredAnalysisContract.js';
import {normalizeV3PublicInterpretations} from './v3PublicInterpretations.js';
const PALACES=Object.keys(PALACE_LABELS);
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function normalizeChartReadings(value){
 try{
  if(!exact(value,['schema','availability','palaces','formations','synthesis'])||value.schema!=='b3.v3-public-chart-readings/2'
   ||!['none_released','no_applicable','not_evaluable','released'].includes(value.availability)
   ||!Array.isArray(value.palaces)||value.palaces.length!==12)throw Error();
  for(const hold of [value.formations,value.synthesis])if(!exact(hold,['availability','interpretation','method'])||hold.availability!=='withheld'||hold.interpretation!==null||hold.method!=='NONE')throw Error();
  let count=0,released=0,unknown=0;const stars=new Set();
  const palaces=value.palaces.map((p,i)=>{
   if(!exact(p,['palaceId','readings'])||p.palaceId!==PALACES[i]||!Array.isArray(p.readings)||p.readings.length>64)throw Error();
   const readings=p.readings.map(item=>{
    const selection=item?.selection;
    if(selection?.palaceId!==p.palaceId||stars.has(selection.starId)||++count>64)throw Error();
    const normalized=normalizeV3PublicInterpretations(item,selection);
    if(normalized.status!=='available'||!['released','not_evaluable'].includes(normalized.availability))throw Error();
    if(normalized.availability==='released')released++;else unknown++;
    stars.add(selection.starId);return normalized;
   });
   return Object.freeze({palaceId:p.palaceId,readings:Object.freeze(readings)});
  });
  if((value.availability==='released')!==Boolean(released)||unknown&&value.availability!=='released'&&value.availability!=='not_evaluable')throw Error();
  return Object.freeze({status:'available',availability:value.availability,palaces:Object.freeze(palaces)});
 }catch{return Object.freeze({status:'invalid_response'});}
}
