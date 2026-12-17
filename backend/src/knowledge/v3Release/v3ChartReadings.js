// Product projection of the existing released P2 contract, never a synthesis/release verifier.
import {PALACE_FUNCTION_ORDER} from '../../engine/palaceCatalog.js';
import {normalizedChartCastOf} from '../../routes/contextualRoutes.js';
import {convertB3} from '../../calendar/b3Calendar.js';
import {defaultV3Release} from './v3Runtime.js';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const CHART_READINGS_SCHEMA='b3.v3-public-chart-readings/2';
const withheld=()=>({availability:'withheld',interpretation:null,method:'NONE'});
const response=(availability,palaces=PALACE_FUNCTION_ORDER.map(palaceId=>({palaceId,readings:[]})))=>freeze({
 schema:CHART_READINGS_SCHEMA,availability,palaces,formations:withheld(),synthesis:withheld()
});
/** The runtime is server-owned; public callers supply birth input only, never units or permissions. */
export function releasedChartReadings(input,runtime=defaultV3Release){
 try{
  if(runtime.releasedCount()===0)return response('none_released');
  const conversion=convertB3(input);
  if(!conversion.ok||conversion.calendar.certainty!=='COMPUTED')return response('not_evaluable');
  const cleanInput={...input,name:''};
  const cast=normalizedChartCastOf(cleanInput),chart=cast?.chart;if(!chart?.ok)return response('not_evaluable');
  const preparedChart=typeof runtime.prepareCast==='function'?runtime.prepareCast(cast):null;
  const formationPeersByPalace=new Map();
  if(typeof runtime.authorizedFormationSelections==='function'){
   for(const sel of runtime.authorizedFormationSelections()){
    if(!sel?.palaceId||!sel?.starId)continue;
    let set=formationPeersByPalace.get(sel.palaceId);
    if(!set){set=new Set();formationPeersByPalace.set(sel.palaceId,set);}
    set.add(sel.starId);
   }
  }
  let released=false,unknown=false;
  const palaces=PALACE_FUNCTION_ORDER.map(palaceId=>{
   const palace=chart.palaces.find(p=>p.functionId===palaceId);
   if(!palace)throw Error('INVALID_CHART');
   const readings=[];
   const seenStarIds=new Set();
   const evaluateStar=(starId,formationPeerOnly=false)=>{
    if(seenStarIds.has(starId))return;
    seenStarIds.add(starId);
    const item=typeof runtime.interpretCast==='function'
     ?runtime.interpretCast(cast,conversion.calendar.certainty,{starId,palaceId},preparedChart)
     :runtime.interpret(cleanInput,{starId,palaceId});
    if(formationPeerOnly){
     if(item.availability==='released'){
      const peerItems=(item.interpretations??[]).filter(r=>r?.regime==='formation_peer');
      if(!peerItems.length)return;
      released=true;
      readings.push(peerItems.length===item.interpretations.length?item:freeze({...item,interpretations:peerItems}));
     }else if(item.availability==='not_evaluable'){unknown=true;readings.push(item);}
     return;
    }
    if(item.availability==='released'){released=true;readings.push(item);}
    else if(item.availability==='not_evaluable'){unknown=true;readings.push(item);}
   };
   for(const star of palace.stars.filter(s=>s.category==='chinh_tinh'))evaluateStar(star.starId,false);
   const authFormationStars=formationPeersByPalace.get(palaceId);
   if(authFormationStars){
    for(const star of palace.stars)if(authFormationStars.has(star.starId))evaluateStar(star.starId,true);
   }
   return {palaceId,readings};
  });
  const out=response(released?'released':unknown?'not_evaluable':'no_applicable',palaces);
  // Complete paragraphs are never truncated to fit the public envelope.
  return Buffer.byteLength(JSON.stringify(out))<=256*1024?out:response('not_evaluable');
 }catch{return response('not_evaluable');}
}
