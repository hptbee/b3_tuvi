import {useRef,useState} from 'react';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import ReleasedV3Readings from './ReleasedV3Readings';
function PalaceReadings({resource,palaceId}){
 if(resource.status==='loading')return <p role="status" aria-live="polite">Đang tải diễn giải đã phát hành…</p>;
 if(resource.status==='idle')return <p role="status" aria-live="polite">Chọn hoặc lập lá số để xem diễn giải theo cung.</p>;
 if(resource.status!=='available')return <p role="alert" aria-live="assertive">Chưa tải được diễn giải cho lá số này.</p>;
 const readings=resource.palaces?.find(p=>p.palaceId===palaceId)?.readings??[];
 const released=readings.filter(r=>r.availability==='released');
 // Top-level not_evaluable is chart-wide only when no palace lists a per-star reading; otherwise it just means some star is undetermined.
 const chartWide=resource.availability==='not_evaluable'&&!(resource.palaces??[]).some(p=>(p.readings??[]).length>0);
 const unknown=chartWide||readings.some(r=>r.availability==='not_evaluable');
 // OD-UX-01: an unmatched or uncertain cell shows only a neutral availability message, never general star knowledge.
 return <div className="chart-readings-palace">
  {unknown&&<p className="chart-readings-neutral" aria-live="polite">Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ diễn giải tại cung này.</p>}
  {!released.length&&!unknown&&<p className="chart-readings-neutral" aria-live="polite">Chưa có diễn giải đã phát hành phù hợp với cung {PALACE_LABELS[palaceId]} trong lá số này.</p>}
  {released.map(r=><ReleasedV3Readings key={r.selection.starId} interpretations={r.interpretations} undetermined={r.undetermined===true} starName={CONTEXT_STAR_NAMES[r.selection.starId]||r.selection.starId} palaceName={PALACE_LABELS[palaceId]}/>)}
  <p className="chart-readings-note">Mục này liệt kê diễn giải của chính tinh. Diễn giải đã phát hành của sao phụ hiện khi chọn sao đó trên lá số.</p>
 </div>;
}
export default function ChartReadings({resource,temporalFocus=null,onClearTimeFocus}){
 const [palaceId,setPalaceId]=useState('menh');
 const readingsHeading=useRef(null);
 const temporalHeading=useRef(null);
 const availablePalaces=resource.status==='available'?(resource.palaces??[]).flatMap(p=>{
  const count=p.readings.reduce((n,r)=>n+(r.availability==='released'?r.interpretations.length:0),0);
  return count?[{palaceId:p.palaceId,count}]:[];
 }):[];
 const focus=temporalFocus&&Object.hasOwn(PALACE_LABELS,temporalFocus.functionPalaceId)?temporalFocus:null;
 return <section className="panel evidence-panel chart-readings-panel" aria-label="Diễn giải theo cung" aria-busy={resource.status==='loading'}>
  <h2 id="chart-readings-heading" ref={readingsHeading} tabIndex={-1}>Diễn giải theo cung</h2>
  {availablePalaces.length>0&&<details className="released-palace-shortcuts">
   <summary>Xem các cung có diễn giải ({availablePalaces.length})</summary>
   <nav className="released-palace-navigation" aria-label="Cung có diễn giải đã phát hành">
    {availablePalaces.map(p=><button type="button" key={p.palaceId} aria-pressed={palaceId===p.palaceId} onClick={()=>setPalaceId(p.palaceId)}>{PALACE_LABELS[p.palaceId]} · {p.count} mục đã phát hành</button>)}
   </nav>
  </details>}
  <label className="chart-readings-select">Cung đang đọc <select value={palaceId} onChange={e=>setPalaceId(e.target.value)}>{Object.entries(PALACE_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  <PalaceReadings resource={resource} palaceId={palaceId}/>
  {resource.retry&&resource.status!=='available'&&<button className="secondary-button" type="button" disabled={resource.status==='loading'} onClick={()=>{readingsHeading.current?.focus();resource.retry();}}>Tải lại diễn giải</button>}
  <p>Các mục trên là diễn giải riêng theo sao và cung, không phải kết luận tổng hợp cho toàn cung hay toàn lá số.</p>
  <details><summary>Cách cục và tổng hợp lá số</summary><p>Chưa có bản luận cách cục hoặc tổng hợp đã phát hành cho lá số này. Việc khớp cấu trúc không tự tạo thành lời luận.</p></details>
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
