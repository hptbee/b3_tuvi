import {useEffect,useMemo,useRef,useState} from 'react';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import {functionPalaceId} from '../tuvi/contextualInterpretations.js';
import {mapChart} from '../tuvi/chartModel.js';
import {validateBirthInput} from '../tuvi/birthInput.js';
import {loadV3PublicInterpretations} from '../tuvi/v3PublicClient.js';
import {formationPeerDedupeKey,isCalendarYearUncertain} from '../tuvi/readingLayers.js';
import ReleasedV3Readings from './ReleasedV3Readings';
const BIRTH_INPUT_KEYS=['day','month','year','hour','gender'];
const MAX_SUPPORTING_CONCURRENCY=4;
async function runWithConcurrency(items,limit,worker,shouldStop){
 let nextIndex=0;
 const workerCount=Math.min(limit,items.length);
 await Promise.all(Array.from({length:workerCount},async()=>{
  while(nextIndex<items.length&&!shouldStop()){
   const current=items[nextIndex++];
   await worker(current);
  }
 }));
}
function parseFetchToken(token){
 return token.split(',').filter(Boolean).map(part=>{
  const sep=part.lastIndexOf(':');
  return {starId:part.slice(0,sep),nonce:Number(part.slice(sep+1))||0};
 });
}
function isVisibleSupportingEntry({entry,dedupedItems}){
 return !(entry?.status==='available'&&entry.availability==='released'&&dedupedItems.length===0);
}
function sanitizeBirthInput(userInfo){
 if(!userInfo||typeof userInfo!=='object')return null;
 const input=Object.fromEntries(BIRTH_INPUT_KEYS.map(key=>[key,userInfo[key]]));
 return validateBirthInput({...input,name:''})?null:input;
}
function dedupePalaceReadings(readings,palaceId){
 const seenFormations=new Set();
 const result=[];
 for(const r of readings){
  if(r.availability!=='released')continue;
  const filtered=[];
  for(const item of r.interpretations??[]){
   if(item.regime==='formation_peer'){
    const key=formationPeerDedupeKey(palaceId,item,`${r.selection?.starId??''}:${filtered.length}`);
    if(seenFormations.has(key))continue;
    seenFormations.add(key);
   }
   filtered.push(item);
  }
  if(filtered.length)result.push({...r,interpretations:filtered});
 }
 return result;
}
function collectUniqueReleasedFormations(resource){
 if(resource?.status!=='available')return [];
 const seen=new Set();
 const list=[];
 for(const p of resource.palaces??[]){
  for(const r of p.readings??[]){
   if(r.availability!=='released')continue;
   for(const item of r.interpretations??[]){
    if(item.regime!=='formation_peer'||!item.formationName)continue;
    const key=formationPeerDedupeKey(p.palaceId,item,list.length);
    if(seen.has(key))continue;
    seen.add(key);
    list.push({palaceId:p.palaceId,formationName:item.formationName});
   }
  }
 }
 return list;
}
function dedupeSupportingItems(interpretations,palaceId,seenFormations,starId=''){
 const filtered=[];
 for(const item of interpretations??[]){
  if(item.regime==='formation_peer'){
   const key=formationPeerDedupeKey(palaceId,item,`${starId}:${filtered.length}`);
   if(seenFormations.has(key))continue;
   seenFormations.add(key);
  }
  filtered.push(item);
 }
 return filtered;
}
function SupportingStarEntry({starId,palaceName,entry,dedupedItems,onRetry,headingLevel=4}){
 const starName=CONTEXT_STAR_NAMES[starId]||starId;
 if(!entry||entry.status==='loading'){
  return <p className="chart-readings-neutral" role="status" aria-live="polite">Đang tải diễn giải phụ tinh {starName}…</p>;
 }
 if(entry.status!=='available'){
  return <div className="chart-readings-neutral" role="alert">
   <p>Chưa tải được diễn giải cho phụ tinh {starName} tại cung {palaceName}.</p>
   {onRetry&&<button type="button" className="secondary-button" onClick={()=>onRetry(starId)}>Thử lại tải {starName}</button>}
  </div>;
 }
 if(entry.availability==='no_applicable'){
  return <p className="chart-readings-neutral" aria-live="polite"><strong>{starName} tại cung {palaceName}:</strong> Không khớp điều kiện áp dụng trong lá số này.</p>;
 }
 if(entry.availability==='not_evaluable'){
  return <p className="chart-readings-neutral" aria-live="polite"><strong>{starName} tại cung {palaceName}:</strong> Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải.</p>;
 }
 if(entry.availability==='released'&&dedupedItems.length>0){
  return <ReleasedV3Readings interpretations={dedupedItems} undetermined={entry.undetermined===true} starName={starName} palaceName={palaceName} headingLevel={headingLevel}/>;
 }
 if(entry.availability==='released'){
  return null;
 }
 return <p className="chart-readings-neutral" aria-live="polite"><strong>{starName} tại cung {palaceName}:</strong> Chưa có diễn giải đã phát hành phù hợp trong lá số này.</p>;
}
function PalaceReadings({resource,palaceId,chart=null,calendarUncertain=false,birthKey=null,enableSupportingFetch=true}){
 const [supResults,setSupResults]=useState(()=>new Map());
 const [requestedDerivedKeys,setRequestedDerivedKeys]=useState(()=>new Set());
 const [retryNonceByKey,setRetryNonceByKey]=useState(()=>new Map());
 const loadedAvailableRef=useRef(new Map());

 const palaceEntry=resource.status==='available'?resource.palaces?.find(p=>p.palaceId===palaceId):null;
 const readings=useMemo(()=>palaceEntry?.readings??[],[palaceEntry]);
 const released=useMemo(()=>dedupePalaceReadings(readings,palaceId),[readings,palaceId]);
 const supStars=useMemo(()=>palaceEntry?.supportingSummary?.stars??[],[palaceEntry]);
 const prehydratedExplicitByStar=useMemo(()=>new Map(
  (palaceEntry?.explicitSupportingReadings??[])
   .filter(r=>r?.availability==='released'&&r?.selection?.starId)
   .map(r=>[r.selection.starId,r])
 ),[palaceEntry]);
 const releasedNonFormationStarIds=useMemo(()=>new Set(
  released.filter(r=>r.interpretations.some(it=>it.regime!=='formation_peer')).map(r=>r.selection.starId)
 ),[released]);
 const explicitSupStars=useMemo(
  ()=>supStars.filter(s=>s.regimes.includes('explicit_rule')&&!releasedNonFormationStarIds.has(s.starId)),
  [supStars,releasedNonFormationStarIds]
 );
 const explicitSupStarsToFetch=useMemo(
  ()=>explicitSupStars.filter(s=>!prehydratedExplicitByStar.has(s.starId)),
  [explicitSupStars,prehydratedExplicitByStar]
 );
 const derivedOnlySupStars=useMemo(
  ()=>supStars.filter(s=>!s.regimes.includes('explicit_rule')&&(s.regimes.includes('derived_rule')||s.regimes.includes('derived_fallback'))&&!releasedNonFormationStarIds.has(s.starId)),
  [supStars,releasedNonFormationStarIds]
 );

 const chartWide=resource.status==='available'&&resource.availability==='not_evaluable'&&!(resource.palaces??[]).some(p=>(p.readings??[]).length>0);
 const canFetchSupporting=enableSupportingFetch&&resource.status==='available'&&Boolean(birthKey)&&!calendarUncertain&&!chartWide;
 const canShowExplicitSupporting=enableSupportingFetch&&resource.status==='available'&&!calendarUncertain&&!chartWide&&(Boolean(birthKey)||prehydratedExplicitByStar.size>0);
 const keyPrefix=birthKey?`${birthKey}|${palaceId}|`:'';
 const explicitKey=canFetchSupporting?explicitSupStarsToFetch.map(s=>s.starId).sort().join(','):'';
 const explicitRetryToken=canFetchSupporting
  ?explicitSupStarsToFetch.map(s=>{
   const k=`${keyPrefix}${s.starId}`;
   return `${s.starId}:${retryNonceByKey.get(k)||0}`;
  }).sort().join(',')
  :'';
 const activeDerivedStarIds=useMemo(
  ()=>canFetchSupporting?derivedOnlySupStars.map(s=>s.starId).filter(starId=>requestedDerivedKeys.has(`${keyPrefix}${starId}`)):[],
  [canFetchSupporting,derivedOnlySupStars,requestedDerivedKeys,keyPrefix]
 );
 const derivedFetchToken=canFetchSupporting
  ?activeDerivedStarIds.map(starId=>{
   const k=`${keyPrefix}${starId}`;
   return `${starId}:${retryNonceByKey.get(k)||0}`;
  }).sort().join(',')
  :'';

 useEffect(()=>{
  if(!canFetchSupporting||!explicitKey)return undefined;
  const controller=new AbortController();
  let active=true;
  const parsedInput=JSON.parse(birthKey);
  const toFetch=parseFetchToken(explicitRetryToken).filter(({starId,nonce})=>{
   const k=`${keyPrefix}${starId}`;
   const seenNonce=loadedAvailableRef.current.get(k);
   return seenNonce===undefined||nonce>seenNonce;
  });
  if(!toFetch.length)return undefined;

  setSupResults(prev=>{
   let next=null;
   for(const {starId,nonce} of toFetch){
    const k=`${keyPrefix}${starId}`;
    if(nonce===0&&prev.get(k)?.status==='available')continue;
    if(!next)next=new Map(prev);
    next.set(k,{status:'loading'});
   }
   return next??prev;
  });

  runWithConcurrency(toFetch,MAX_SUPPORTING_CONCURRENCY,async({starId,nonce})=>{
   const k=`${keyPrefix}${starId}`;
   try{
    const result=await loadV3PublicInterpretations(
     parsedInput,
     {starId,palaceId},
     nonce>0?{signal:controller.signal,bypassCache:true}:{signal:controller.signal}
    );
    if(!active||controller.signal.aborted)return;
    if(result?.status==='available')loadedAvailableRef.current.set(k,nonce);
    setSupResults(prev=>{
     const next=new Map(prev);
     next.set(k,result);
     return next;
    });
   }catch{
    if(!active||controller.signal.aborted)return;
    setSupResults(prev=>{
     const next=new Map(prev);
     next.set(k,{status:'unavailable'});
     return next;
    });
   }
  },()=>!active||controller.signal.aborted);

  return ()=>{
   active=false;
   controller.abort();
  };
 },[canFetchSupporting,birthKey,palaceId,keyPrefix,explicitKey,explicitRetryToken]);

 useEffect(()=>{
  if(!canFetchSupporting||!derivedFetchToken)return undefined;
  const controller=new AbortController();
  let active=true;
  const parsedInput=JSON.parse(birthKey);
  const toFetch=parseFetchToken(derivedFetchToken).filter(({starId,nonce})=>{
   const k=`${keyPrefix}${starId}`;
   const seenNonce=loadedAvailableRef.current.get(k);
   return seenNonce===undefined||nonce>seenNonce;
  });
  if(!toFetch.length)return undefined;

  setSupResults(prev=>{
   let next=null;
   for(const {starId,nonce} of toFetch){
    const k=`${keyPrefix}${starId}`;
    if(nonce===0&&prev.get(k)?.status==='available')continue;
    if(!next)next=new Map(prev);
    next.set(k,{status:'loading'});
   }
   return next??prev;
  });

  runWithConcurrency(toFetch,MAX_SUPPORTING_CONCURRENCY,async({starId,nonce})=>{
   const k=`${keyPrefix}${starId}`;
   try{
    const result=await loadV3PublicInterpretations(
     parsedInput,
     {starId,palaceId},
     nonce>0?{signal:controller.signal,bypassCache:true}:{signal:controller.signal}
    );
    if(!active||controller.signal.aborted)return;
    if(result?.status==='available')loadedAvailableRef.current.set(k,nonce);
    setSupResults(prev=>{
     const next=new Map(prev);
     next.set(k,result);
     return next;
    });
   }catch{
    if(!active||controller.signal.aborted)return;
    setSupResults(prev=>{
     const next=new Map(prev);
     next.set(k,{status:'unavailable'});
     return next;
    });
   }
  },()=>!active||controller.signal.aborted);

  return ()=>{
   active=false;
   controller.abort();
  };
 },[canFetchSupporting,birthKey,palaceId,keyPrefix,derivedFetchToken]);

 if(resource.status==='loading')return <p role="status" aria-live="polite">Đang tải diễn giải đã phát hành…</p>;
 if(resource.status==='idle')return <p role="status" aria-live="polite">Chọn hoặc lập lá số để xem diễn giải theo cung.</p>;
 if(resource.status!=='available')return <p role="alert" aria-live="assertive">Chưa tải được diễn giải cho lá số này.</p>;

 const onRetryStar=starId=>{
  const k=`${keyPrefix}${starId}`;
  setRetryNonceByKey(prev=>{
   const next=new Map(prev);
   next.set(k,(prev.get(k)||0)+1);
   return next;
  });
 };
 const onLoadDerivedStar=starId=>{
  const k=`${keyPrefix}${starId}`;
  setRequestedDerivedKeys(prev=>{
   if(prev.has(k))return prev;
   const next=new Set(prev);
   next.add(k);
   return next;
  });
 };

 const seenFormations=new Set();
 for(const r of released){
  let idx=0;
  for(const item of r.interpretations){
   if(item.regime==='formation_peer'){
    seenFormations.add(formationPeerDedupeKey(palaceId,item,`${r.selection?.starId??''}:${idx}`));
   }
   idx+=1;
  }
 }
 const explicitEntries=canShowExplicitSupporting?explicitSupStars
  .filter(s=>prehydratedExplicitByStar.has(s.starId)||canFetchSupporting)
  .map(s=>{
   const prehydrated=prehydratedExplicitByStar.get(s.starId);
   const entry=prehydrated??supResults.get(`${keyPrefix}${s.starId}`);
   const dedupedItems=entry?.status==='available'&&entry.availability==='released'
    ?dedupeSupportingItems(entry.interpretations,palaceId,seenFormations,s.starId)
    :[];
   return {starId:s.starId,entry,dedupedItems};
  }):[];
 const visibleExplicitEntries=explicitEntries.filter(isVisibleSupportingEntry);
 const derivedEntries=canFetchSupporting?derivedOnlySupStars.map(s=>{
  const k=`${keyPrefix}${s.starId}`;
  const requested=requestedDerivedKeys.has(k);
  const entry=requested?supResults.get(k):null;
  const dedupedItems=requested&&entry?.status==='available'&&entry.availability==='released'
   ?dedupeSupportingItems(entry.interpretations,palaceId,seenFormations,s.starId)
   :[];
  return {starId:s.starId,requested,entry,dedupedItems};
 }):[];

 const allRenderedItems=[
  ...released.flatMap(r=>r.interpretations),
  ...explicitEntries.flatMap(item=>item.dedupedItems),
  ...derivedEntries.flatMap(item=>item.dedupedItems),
 ];
 const showNonNettingBanner=allRenderedItems.some(it=>it.polarity==='favourable')
  &&allRenderedItems.some(it=>it.polarity==='unfavourable');

 const summarizedSupStarIds=new Set(supStars.map(s=>s.starId));
 const renderedMajorSupUnits=released.reduce((sum,r)=>summarizedSupStarIds.has(r.selection.starId)
  ?sum+r.interpretations.filter(it=>it.regime!=='formation_peer').length
  :sum,0);
 const renderedFetchedSupUnits=[...explicitEntries,...derivedEntries].reduce(
  (sum,item)=>sum+item.dedupedItems.filter(it=>it.regime!=='formation_peer').length,
  0
 );
 const remainingSupportingCount=Math.max(0,(palaceEntry?.supportingSummary?.releasedCount??0)-(renderedMajorSupUnits+renderedFetchedSupUnits));
 // Top-level not_evaluable is chart-wide only when no palace lists a per-star reading; otherwise it just means some star is undetermined.
 const unknown=chartWide||readings.some(r=>r.availability==='not_evaluable')||(palaceEntry?.supportingSummary?.notEvaluableCount??0)>0;
 const chartPalace=chart?.palaces?Object.values(chart.palaces).find(p=>functionPalaceId(p)===palaceId):null;
 const isVcd=Boolean(chartPalace&&!chartPalace.stars.some(s=>s.list==='major'));
 const hasExplicitVisible=visibleExplicitEntries.length>0;
 const palaceName=PALACE_LABELS[palaceId];

 // OD-UX-01: an unmatched or uncertain cell shows only a neutral availability message, never general star knowledge.
 return <div className="chart-readings-palace">
  {unknown&&<p className="chart-readings-neutral" aria-live="polite">Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ diễn giải tại cung này.</p>}
  {isVcd&&<p className="chart-readings-neutral chart-readings-vcd">Cung {palaceName} là cung Vô Chính Diệu (không có chính tinh tọa thủ). Hệ thống không tự mượn chính tinh đối cung làm sao tọa thủ tại đây.</p>}
  {showNonNettingBanner&&<p role="note" className="chart-readings-neutral chart-readings-non-netting"><strong>Đồng hiện Cát và Hung — không cộng trừ:</strong> Cung {palaceName} đồng thời có diễn giải thuận lợi (Cát) và bất lợi (Hung). Mọi mục được giữ nguyên song song theo nguồn sách cổ; hệ thống không chấm điểm, không cộng trừ cát hung và không chọn bên thắng thế.</p>}
  {!released.length&&!unknown&&!hasExplicitVisible&&<p className="chart-readings-neutral" aria-live="polite">
   {remainingSupportingCount>0
    ?`Chưa có diễn giải chính tinh đã phát hành tại cung ${palaceName} trong lá số này.`
    :`Chưa có diễn giải đã phát hành phù hợp với cung ${palaceName} trong lá số này.`}
  </p>}
  {released.map(r=><ReleasedV3Readings key={r.selection.starId} interpretations={r.interpretations} undetermined={r.undetermined===true} starName={CONTEXT_STAR_NAMES[r.selection.starId]||r.selection.starId} palaceName={palaceName}/>)}
  {hasExplicitVisible&&<div className="chart-readings-explicit-supporting" aria-label="Phụ tinh có diễn giải sách cổ">
   <h3>Phụ tinh có diễn giải sách cổ</h3>
   {visibleExplicitEntries.map(({starId,entry,dedupedItems})=><SupportingStarEntry
    key={starId}
    starId={starId}
    palaceId={palaceId}
    palaceName={palaceName}
    entry={entry}
    dedupedItems={dedupedItems}
    onRetry={onRetryStar}
    headingLevel={4}
   />)}
  </div>}
  {canFetchSupporting&&derivedEntries.length>0&&<section className="chart-readings-derived-group" aria-label="Phụ tinh suy dẫn có kiểm soát">
   <h3>Phụ tinh suy dẫn có kiểm soát</h3>
   <p className="chart-readings-note">{derivedEntries.some(e=>e.dedupedItems.some(it=>it.regime==='derived_fallback'))?'Các phụ tinh dưới đây hiển thị diễn giải suy dẫn có kiểm soát (không có điều kiện sách cổ riêng khớp trên lá số này, hoặc chưa có diễn giải sách cổ riêng tại cung này). Chọn từng sao để tải khi cần.':'Các phụ tinh dưới đây chỉ có diễn giải suy dẫn có kiểm soát (chưa có diễn giải sách cổ riêng tại cung này). Chọn từng sao để tải khi cần.'}</p>
   <ul className="chart-readings-derived-list">
    {derivedEntries.map(({starId,requested,entry,dedupedItems})=>{
     const starName=CONTEXT_STAR_NAMES[starId]||starId;
     return <li key={starId} className="chart-readings-derived-item">
      {!requested
       ?<button type="button" className="secondary-button" onClick={()=>onLoadDerivedStar(starId)}>Xem diễn giải suy dẫn: {starName}</button>
       :<SupportingStarEntry
        starId={starId}
        palaceId={palaceId}
        palaceName={palaceName}
        entry={entry}
        dedupedItems={dedupedItems}
        onRetry={onRetryStar}
        headingLevel={4}
       />}
     </li>;
    })}
   </ul>
  </section>}
  {enableSupportingFetch&&calendarUncertain&&birthKey&&supStars.length>0&&<p className="chart-readings-neutral" aria-live="polite">Chưa tải diễn giải phụ tinh tại cung {palaceName} do năm âm lịch chưa chắc chắn.</p>}
  <p className="chart-readings-note">
   Mục này liệt kê diễn giải của chính tinh{remainingSupportingCount>0?` (cung ${palaceName} còn có ${remainingSupportingCount} diễn giải phụ tinh đã phát hành khi chọn từng sao phụ trên lá số hoặc tại Tầng 4).`:'. Diễn giải đã phát hành của sao phụ hiện khi chọn sao đó trên lá số.'}
  </p>
 </div>;
}
export default function ChartReadings({resource,temporalFocus=null,onClearTimeFocus,palaceId:controlledPalaceId=null,onPalaceChange=null,onOpenPalaceOnChart=null,chartData=null,userInfo=null}){
 const [localPalaceId,setLocalPalaceId]=useState('menh');
 const validControlled=controlledPalaceId&&Object.hasOwn(PALACE_LABELS,controlledPalaceId)?controlledPalaceId:null;
 const palaceId=validControlled??localPalaceId;
 const setPalaceId=nextId=>{
  if(!Object.hasOwn(PALACE_LABELS,nextId))return;
  if(!validControlled)setLocalPalaceId(nextId);
  onPalaceChange?.(nextId);
 };
 const readingsHeading=useRef(null);
 const temporalHeading=useRef(null);
 const chart=useMemo(()=>mapChart(chartData),[chartData]);
 const calendarUncertain=useMemo(()=>isCalendarYearUncertain(chartData),[chartData]);
 const sanitizedBirth=useMemo(()=>sanitizeBirthInput(userInfo),[userInfo]);
 const birthKey=useMemo(()=>sanitizedBirth?JSON.stringify(sanitizedBirth):null,[sanitizedBirth]);
 const availablePalaces=resource.status==='available'?(resource.palaces??[]).flatMap(p=>{
  const count=dedupePalaceReadings(p.readings,p.palaceId).reduce((n,r)=>n+r.interpretations.length,0);
  return count?[{palaceId:p.palaceId,count}]:[];
 }):[];
 const releasedFormations=collectUniqueReleasedFormations(resource);
 const focus=temporalFocus&&Object.hasOwn(PALACE_LABELS,temporalFocus.functionPalaceId)?temporalFocus:null;
 return <section className="panel evidence-panel chart-readings-panel" aria-label="Diễn giải theo cung" aria-busy={resource.status==='loading'}>
  <h2 id="chart-readings-heading" ref={readingsHeading} tabIndex={-1}>Diễn giải theo cung</h2>
  {availablePalaces.length>0&&<details className="released-palace-shortcuts">
   <summary>Xem các cung có diễn giải chính tinh / cách cục ({availablePalaces.length})</summary>
   <nav className="released-palace-navigation" aria-label="Cung có diễn giải đã phát hành">
    {availablePalaces.map(p=><button type="button" key={p.palaceId} aria-pressed={palaceId===p.palaceId} onClick={()=>setPalaceId(p.palaceId)}>{PALACE_LABELS[p.palaceId]} · {p.count} mục đã phát hành</button>)}
   </nav>
  </details>}
  <label className="chart-readings-select">Cung đang đọc <select value={palaceId} onChange={e=>setPalaceId(e.target.value)}>{Object.entries(PALACE_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  {onOpenPalaceOnChart&&<button type="button" className="secondary-button" onClick={()=>onOpenPalaceOnChart(palaceId)}>Mở cung {PALACE_LABELS[palaceId]} trên lá số</button>}
  <PalaceReadings key={birthKey??'none'} resource={resource} palaceId={palaceId} chart={chart} calendarUncertain={calendarUncertain} birthKey={birthKey} enableSupportingFetch/>
  {resource.retry&&resource.status!=='available'&&<button className="secondary-button" type="button" disabled={resource.status==='loading'} onClick={()=>{readingsHeading.current?.focus();resource.retry();}}>Tải lại diễn giải</button>}
  <p>Các mục trên là diễn giải riêng theo sao và cung, không phải kết luận tổng hợp cho toàn cung hay toàn lá số.</p>
  <details>
   <summary>Cách cục và tổng hợp lá số</summary>
   {resource.status==='loading'
    ?<p>Đang tải trạng thái cách cục và diễn giải cho lá số này…</p>
    :resource.status==='idle'
     ?<p>Chọn hoặc lập lá số để kiểm tra cách cục đã phát hành và phạm vi tổng hợp.</p>
     :resource.status!=='available'
      ?<p>Chưa tải được trạng thái cách cục đã phát hành cho lá số này. Bản luận tổng hợp toàn lá số hiện chưa được phát hành.</p>
      :releasedFormations.length>0
       ?<p>Lá số này có {releasedFormations.length} cách cục có lời luận đã phát hành hiển thị song song tại cung tương ứng ({releasedFormations.map(f=>`${f.formationName} — cung ${PALACE_LABELS[f.palaceId]}`).join('; ')}). Bản luận tổng hợp toàn lá số hiện chưa được phát hành; việc khớp cấu trúc khác không tự tạo thành lời luận.</p>
       :<p>Chưa có bản luận cách cục hoặc tổng hợp đã phát hành cho lá số này. Việc khớp cấu trúc không tự tạo thành lời luận.</p>}
  </details>
  <section aria-label="Diễn giải và bối cảnh vận hạn">
   <h3 ref={temporalHeading} tabIndex={-1}>Diễn giải vận hạn</h3>
   <p>Chưa có diễn giải vận hạn đã phát hành cho mốc đang xem. Vị trí tính toán không phải dự đoán.</p>
   {!focus?<details className="chart-time-help"><summary>Cách đối chiếu vận hạn</summary><p>Chọn hồ sơ và tuổi mụ trong công cụ thời gian, rồi chọn xem vị trí trên lá số để đối chiếu nguyên cục.</p></details>
    :<>
     <p><strong>{focus.label}</strong> — {focus.detail}, cung {PALACE_LABELS[focus.functionPalaceId]}.</p>
     {focus.profile&&<p>Hồ sơ tính vị trí: {focus.profile}. Đây là vị trí tính toán, không phải thẩm quyền diễn giải vận hạn.</p>}
     {onClearTimeFocus&&<button type="button" onClick={()=>{temporalHeading.current?.focus();onClearTimeFocus();}}>Bỏ đối chiếu vận hạn</button>}
     <details key={`${focus.id??focus.label}:${focus.detail}:${focus.functionPalaceId}:${focus.profile??''}`}>
     <summary>Đối chiếu nguyên cục tại cung {PALACE_LABELS[focus.functionPalaceId]}</summary>
     <p>Các mục bên dưới chỉ nói về sao trong lá số gốc, không áp dụng thành lời luận cho thời kỳ đang xem.</p>
     <PalaceReadings resource={resource} palaceId={focus.functionPalaceId} chart={chart} calendarUncertain={calendarUncertain} birthKey={birthKey} enableSupportingFetch={false}/>
     </details>
    </>}
  </section>
 </section>;
}
