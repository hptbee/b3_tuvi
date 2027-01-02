// Product projection of the existing released P2 contract, never a synthesis/release verifier.
import {PALACE_FUNCTION_ORDER} from '../../engine/palaceCatalog.js';
import {normalizedChartCastOf} from '../../routes/contextualRoutes.js';
import {convertB3} from '../../calendar/b3Calendar.js';
import {defaultV3Release} from './v3Runtime.js';
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const CHART_READINGS_SCHEMA='b3.v3-public-chart-readings/2';
const withheld=()=>({availability:'withheld',interpretation:null,method:'NONE'});
const emptySupportingSummary=()=>({
 releasedCount:0,explicitCount:0,derivedCount:0,
 favourableCount:0,unfavourableCount:0,mixedOrNeutralCount:0,
 notEvaluableCount:0,stars:[],explicitStars:[]
});
const response=(availability,palaces=PALACE_FUNCTION_ORDER.map(palaceId=>({palaceId,readings:[],supportingSummary:emptySupportingSummary()})))=>freeze({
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
  const authorizedByPalace=new Map();
  if(typeof runtime.authorizedSelections==='function'){
   for(const sel of runtime.authorizedSelections()){
    if(!sel?.palaceId||!sel?.starId)continue;
    let set=authorizedByPalace.get(sel.palaceId);
    if(!set){set=new Set();authorizedByPalace.set(sel.palaceId,set);}
    set.add(sel.starId);
   }
  }
  let released=false,unknown=false;
  const palaces=PALACE_FUNCTION_ORDER.map(palaceId=>{
   const palace=chart.palaces.find(p=>p.functionId===palaceId);
   if(!palace)throw Error('INVALID_CHART');
   const readings=[];
   const seenStarIds=new Set();
   const pushedReadingStarIds=new Set();
   const evaluatedByStarId=new Map();
   const runSelection=(starId)=>{
    if(evaluatedByStarId.has(starId))return evaluatedByStarId.get(starId);
    const item=typeof runtime.interpretCast==='function'
     ?runtime.interpretCast(cast,conversion.calendar.certainty,{starId,palaceId},preparedChart)
     :runtime.interpret(cleanInput,{starId,palaceId});
    evaluatedByStarId.set(starId,item);
    return item;
   };
   const evaluateStar=(starId,formationPeerOnly=false,absentStarPeerStrict=false)=>{
    if(seenStarIds.has(starId))return;
    seenStarIds.add(starId);
    const item=runSelection(starId);
    if(formationPeerOnly){
     if(item.availability==='released'){
      const peerItems=(item.interpretations??[]).filter(r=>r?.regime==='formation_peer');
      if(!peerItems.length)return;
      released=true;
      // T2A-01: when the anchor star is absent from palace.stars (VCD menh flanking), push formation_peer items only.
      // When the star occupies the palace, preserve individual contextual + formation_peer readings (WS10 #2).
      readings.push(absentStarPeerStrict&&peerItems.length!==(item.interpretations?.length??0)?{...item,interpretations:peerItems}:item);
      pushedReadingStarIds.add(starId);
     }else if(item.availability==='not_evaluable'){unknown=true;readings.push(item);pushedReadingStarIds.add(starId);}
     return;
    }
    if(item.availability==='released'){released=true;readings.push(item);pushedReadingStarIds.add(starId);}
    else if(item.availability==='not_evaluable'){unknown=true;readings.push(item);pushedReadingStarIds.add(starId);}
   };
   const hasChinhTinh=palace.stars.some(s=>s.category==='chinh_tinh');
   for(const star of palace.stars.filter(s=>s.category==='chinh_tinh'))evaluateStar(star.starId,false);
   const authFormationStars=formationPeersByPalace.get(palaceId);
   if(authFormationStars){
    for(const star of palace.stars)if(authFormationStars.has(star.starId))evaluateStar(star.starId,true);
    if(palaceId==='menh'&&!hasChinhTinh&&typeof runtime.authorizedVcdFlankingMenhStars==='function'){
     for(const starId of runtime.authorizedVcdFlankingMenhStars()){
      if(authFormationStars.has(starId))evaluateStar(starId,true,!palace.stars.some(s=>s.starId===starId));
     }
    }
   }
   const supportingSummary=emptySupportingSummary();
   const explicitSupportingReadings=[];
   const authStars=authorizedByPalace.get(palaceId);
   if(authStars){
    const seenSupportIds=new Set();
    for(const star of palace.stars){
     if(star.category==='chinh_tinh'||seenSupportIds.has(star.starId)||!authStars.has(star.starId))continue;
     seenSupportIds.add(star.starId);
     const item=runSelection(star.starId);
     if(item.availability==='not_evaluable'){
      if(!pushedReadingStarIds.has(star.starId))supportingSummary.notEvaluableCount+=1;
      continue;
     }
     if(item.availability!=='released')continue;
     const individualItems=(item.interpretations??[]).filter(r=>r?.regime!=='formation_peer');
     if(!individualItems.length)continue;
     const regimes=[];
     let starExplicitCount=0;
     const explicitPolarities=[];
     const explicitItems=[];
     for(const r of individualItems){
      supportingSummary.releasedCount+=1;
      const reg=r?.regime==='derived_rule'||r?.regime==='derived_fallback'?r.regime:'explicit_rule';
      if(reg==='derived_rule'||reg==='derived_fallback')supportingSummary.derivedCount+=1;
      else{
       supportingSummary.explicitCount+=1;
       starExplicitCount+=1;
       explicitItems.push(r);
       const pol=r?.polarity==='favourable'||r?.polarity==='unfavourable'||r?.polarity==='mixed'||r?.polarity==='neutral'?r.polarity:'neutral';
       if(!explicitPolarities.includes(pol))explicitPolarities.push(pol);
      }
      if(!regimes.includes(reg))regimes.push(reg);
      if(r?.polarity==='favourable')supportingSummary.favourableCount+=1;
      else if(r?.polarity==='unfavourable')supportingSummary.unfavourableCount+=1;
      else supportingSummary.mixedOrNeutralCount+=1;
     }
     supportingSummary.stars.push({starId:star.starId,releasedCount:individualItems.length,regimes});
     if(starExplicitCount>0){
      supportingSummary.explicitStars.push({starId:star.starId,releasedCount:starExplicitCount,polarities:explicitPolarities});
      if(!pushedReadingStarIds.has(star.starId)){
       explicitSupportingReadings.push({...item,interpretations:explicitItems});
      }
     }
    }
   }
   return explicitSupportingReadings.length>0
    ?{palaceId,readings,supportingSummary,explicitSupportingReadings}
    :{palaceId,readings,supportingSummary};
  });
  let totalReadings=0,totalSupportingStars=0,totalExplicitSupporting=0;
  for(const p of palaces){
   totalReadings+=p.readings.length;
   if(p.readings.length>64||totalReadings>64)return response('not_evaluable');
   for(const r of p.readings)if((r.interpretations?.length??0)>16)return response('not_evaluable');
   const stars=p.supportingSummary.stars;
   totalSupportingStars+=stars.length;
   if(stars.length>64||totalSupportingStars>128)return response('not_evaluable');
   for(const st of stars)if(st.releasedCount>16)return response('not_evaluable');
   const expReadings=p.explicitSupportingReadings??[];
   totalExplicitSupporting+=expReadings.length;
   if(expReadings.length>64||totalExplicitSupporting>128)return response('not_evaluable');
   for(const r of expReadings)if((r.interpretations?.length??0)>16)return response('not_evaluable');
  }
  const status=released?'released':unknown?'not_evaluable':'no_applicable';
  const out=response(status,palaces);
  // Complete paragraphs are never truncated to fit the public envelope.
  if(Buffer.byteLength(JSON.stringify(out))<=256*1024)return out;
  // Deterministic overflow fallback: strip pre-hydrated explicitSupportingReadings so clients fall back to /v3 per-star fetches.
  const stripped=response(status,palaces.map(({explicitSupportingReadings:_drop,...rest})=>rest));
  return Buffer.byteLength(JSON.stringify(stripped))<=256*1024?stripped:response('not_evaluable');
 }catch{return response('not_evaluable');}
}
