import {useRef,useState} from 'react';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import {normalizeFormationName} from '../tuvi/readingLayers.js';
import ReleasedV3Readings from './ReleasedV3Readings';
function dedupePalaceReadings(readings,palaceId){
 const seenFormations=new Set();
 const result=[];
 for(const r of readings){
  if(r.availability!=='released')continue;
  const filtered=[];
  for(const item of r.interpretations??[]){
   if(item.regime==='formation_peer'){
    const key=`${palaceId}|${normalizeFormationName(item.formationName)}`;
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
    const key=`${p.palaceId}|${normalizeFormationName(item.formationName)}`;
    if(seen.has(key))continue;
    seen.add(key);
    list.push({palaceId:p.palaceId,formationName:item.formationName});
   }
  }
 }
 return list;
}
function PalaceReadings({resource,palaceId}){
 if(resource.status==='loading')return <p role="status" aria-live="polite">Đang tải diễn giải đã phát hành…</p>;
 if(resource.status==='idle')return <p role="status" aria-live="polite">Chọn hoặc lập lá số để xem diễn giải theo cung.</p>;
 if(resource.status!=='available')return <p role="alert" aria-live="assertive">Chưa tải được diễn giải cho lá số này.</p>;
 const palaceEntry=resource.palaces?.find(p=>p.palaceId===palaceId);
 const readings=palaceEntry?.readings??[];
 const released=dedupePalaceReadings(readings,palaceId);
 const summarizedSupStarIds=new Set((palaceEntry?.supportingSummary?.stars??[]).map(s=>s.starId));
 const renderedSupportingUnits=released.reduce((sum,r)=>summarizedSupStarIds.has(r.selection.starId)
  ?sum+r.interpretations.filter(it=>it.regime!=='formation_peer').length
  :sum,0);
 const remainingSupportingCount=Math.max(0,(palaceEntry?.supportingSummary?.releasedCount??0)-renderedSupportingUnits);
 // Top-level not_evaluable is chart-wide only when no palace lists a per-star reading; otherwise it just means some star is undetermined.
 const chartWide=resource.availability==='not_evaluable'&&!(resource.palaces??[]).some(p=>(p.readings??[]).length>0);
 const unknown=chartWide||readings.some(r=>r.availability==='not_evaluable')||(palaceEntry?.supportingSummary?.notEvaluableCount??0)>0;
 // OD-UX-01: an unmatched or uncertain cell shows only a neutral availability message, never general star knowledge.
 return <div className="chart-readings-palace">
  {unknown&&<p className="chart-readings-neutral" aria-live="polite">Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ diễn giải tại cung này.</p>}
  {!released.length&&!unknown&&<p className="chart-readings-neutral" aria-live="polite">
   {remainingSupportingCount>0
    ?`Chưa có diễn giải chính tinh đã phát hành tại cung ${PALACE_LABELS[palaceId]} trong lá số này.`
    :`Chưa có diễn giải đã phát hành phù hợp với cung ${PALACE_LABELS[palaceId]} trong lá số này.`}
  </p>}
  {released.map(r=><ReleasedV3Readings key={r.selection.starId} interpretations={r.interpretations} undetermined={r.undetermined===true} starName={CONTEXT_STAR_NAMES[r.selection.starId]||r.selection.starId} palaceName={PALACE_LABELS[palaceId]}/>)}
  <p className="chart-readings-note">
   Mục này liệt kê diễn giải của chính tinh{remainingSupportingCount>0?` (cung ${PALACE_LABELS[palaceId]} còn có ${remainingSupportingCount} diễn giải phụ tinh đã phát hành khi chọn từng sao phụ trên lá số hoặc tại Tầng 4).`:'. Diễn giải đã phát hành của sao phụ hiện khi chọn sao đó trên lá số.'}
  </p>
 </div>;
}
export default function ChartReadings({resource,temporalFocus=null,onClearTimeFocus,palaceId:controlledPalaceId=null,onPalaceChange=null,onOpenPalaceOnChart=null}){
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
  <PalaceReadings resource={resource} palaceId={palaceId}/>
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
     <PalaceReadings resource={resource} palaceId={focus.functionPalaceId}/>
     </details>
    </>}
  </section>
 </section>;
}
