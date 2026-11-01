import {useState} from 'react';
import {PALACE_LABELS} from './structuredAnalysisContract.js';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities.js';
import ReleasedV3Readings from './ReleasedV3Readings';
function PalaceReadings({resource,palaceId}){
 if(resource.status==='loading')return <p role="status">Đang tải diễn giải đã phát hành…</p>;
 if(resource.status!=='available')return <p role="status">Chưa tải được diễn giải cho lá số này.</p>;
 const readings=resource.palaces?.find(p=>p.palaceId===palaceId)?.readings??[];
 const released=readings.filter(r=>r.availability==='released');
 const unknown=resource.availability==='not_evaluable'||readings.some(r=>r.availability==='not_evaluable');
 return <>
  {unknown&&<p>Chưa đủ dữ liệu chắc chắn để đánh giá đầy đủ diễn giải tại cung này.</p>}
  {!released.length&&!unknown&&<p>Chưa có diễn giải đã phát hành phù hợp với cung {PALACE_LABELS[palaceId]} trong lá số này.</p>}
  {released.map(r=><ReleasedV3Readings key={r.selection.starId} interpretations={r.interpretations} undetermined={r.undetermined===true} starName={CONTEXT_STAR_NAMES[r.selection.starId]} palaceName={PALACE_LABELS[palaceId]}/>)}
 </>;
}
export default function ChartReadings({resource,temporalFocus=null}){
 const [palaceId,setPalaceId]=useState('menh');
 return <section className="panel evidence-panel" aria-label="Diễn giải theo cung">
  <h2>Diễn giải theo cung</h2>
  <label>Cung đang đọc <select value={palaceId} onChange={e=>setPalaceId(e.target.value)}>{Object.entries(PALACE_LABELS).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
  <PalaceReadings resource={resource} palaceId={palaceId}/>
  {resource.retry&&resource.status!=='available'&&<button type="button" disabled={resource.status==='loading'} onClick={resource.retry}>Tải lại diễn giải</button>}
  <p>Các mục trên là diễn giải riêng theo sao và cung, không phải kết luận tổng hợp cho toàn cung hay toàn lá số.</p>
  <details><summary>Cách cục và tổng hợp lá số</summary><p>Chưa có bản luận cách cục hoặc tổng hợp đã phát hành cho lá số này. Việc khớp cấu trúc không tự tạo thành lời luận.</p></details>
  <section aria-label="Diễn giải và bối cảnh vận hạn">
   <h3>Diễn giải vận hạn</h3>
   <p>Chưa có diễn giải vận hạn đã phát hành cho mốc đang xem. Vị trí tính toán không phải dự đoán.</p>
   {!temporalFocus?<p>Chọn hồ sơ và tuổi mụ trong công cụ thời gian, rồi chọn xem vị trí trên lá số để đối chiếu nguyên cục.</p>
    :<>
     <p><strong>{temporalFocus.label}</strong> — {temporalFocus.detail}, cung {PALACE_LABELS[temporalFocus.functionPalaceId]}.</p>
     <h4>Nguyên cục tại cung đang đối chiếu</h4>
     <p>Các mục bên dưới chỉ nói về sao trong lá số gốc, không áp dụng thành lời luận cho thời kỳ đang xem.</p>
     <PalaceReadings resource={resource} palaceId={temporalFocus.functionPalaceId}/>
    </>}
  </section>
 </section>;
}
