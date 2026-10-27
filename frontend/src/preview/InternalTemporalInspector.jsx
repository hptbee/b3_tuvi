/* global __V3_REAL_TRANSPORT__ */
import { TEMPORAL_PROFILES } from './temporalRegistry.js';
import { makeTemporalPeriod } from './temporalPreview.js';
import { fetchLocalPreview } from './localProvider.js';
import useV3PreviewResource from './useV3PreviewResource.js';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
const EMPTY={draft:{profile:'',age:'',date:''},selection:null,error:null};
const Evidence=({value})=><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(value,null,2)}</pre>;
const limitations={
 CLASSICAL_IMPLIED_START_AGE_STEP_NOMINAL_AGE:'Tuổi khởi hạn, bước hạn và tuổi mụ là phần suy ra từ ví dụ trong nguồn.',
 INHERITED_AI_IMAGE_READ_NOT_HUMAN_VERIFIED:'Kế thừa bản đọc ảnh bằng AI, chưa được người kiểm chứng ảnh nguồn.',
 LEAP_DAYS_1_14_INCOMPATIBLE:'Đại hạn cổ điển từ chối dữ kiện nguyên cục tháng nhuận ngày 1–14 không tương thích.',
 CHILD_HANDOVER_UNRESOLVED:'Chưa giải quyết thời điểm chuyển tiếp đồng hạn.',
 SOFTWARE_CONVENTION_NOT_CLASSICAL_AUTHORITY:'Quy ước phần mềm, không phải chứng thực quy tắc cổ điển.',
 NATAL_SPLIT_PROFILE_NOT_FULL_IZTRO_ASTROLABE:'Dùng dữ kiện nguyên cục B3 theo quy ước tách tháng nhuận; không phải toàn bộ lá số iztro.',
 SOFTWARE_AGE1_CONVENTION_NOT_CLASSICAL_AUTHORITY:'Tuổi 1 theo quy ước phần mềm, không tự xác lập thẩm quyền cổ điển.',
 BRANCH_SEX_AGE_PROJECTION_NOT_FULL_IZTRO_ASTROLABE:'Phép chiếu theo chi năm, giới tính và tuổi; không phải toàn bộ lá số iztro.',
 CHILD_INTERPRETATION_UNAUTHORIZED:'Không cấp phép diễn giải đồng hạn.',
 SOURCE_TRANSCRIPTION_NOT_AUTHENTICATED:'Bản chép nguồn chưa được xác thực.',
 NO_NATAL_FUNCTION_ROTATION:'Giữ chức năng cung nguyên cục, không xoay nhãn cung theo năm.',
 NOT_GENERIC_LUU_NIEN:'Con trỏ Lưu Thái Tuế riêng biệt, không phải diễn giải lưu niên tổng quát.',
 NOT_AN_ANNUAL_STAR_INSTANCE:'Đây là con trỏ vị trí, không phải một sao lưu được an mới.',
 D7_OPEN_NO_INTERPRETATION_PROFILE_ADOPTED:'D-7 vẫn OPEN; chưa chọn hồ sơ diễn giải thời hạn.',
 SOURCE_AUTHENTICATION_AND_RIGHTS_NOT_CLEARED:'Xác thực nguồn và quyền sử dụng chưa được xác nhận.',
};
export default function InternalTemporalInspector({context,chartId,state,onChange,onNavigate}){
 const owned=state?.chartId===chartId?state:{...EMPTY,chartId};
 const provider=context.temporalProvider??(__V3_REAL_TRANSPORT__?fetchLocalPreview:undefined);
 const resource=useV3PreviewResource(owned.selection,{chart:context.chartData,input:context.userInfo},provider);
 const profile=TEMPORAL_PROFILES.find(p=>p.sourceProfileId===owned.draft.profile);
 const edit=(key,value)=>onChange?.({...owned,draft:{...owned.draft,[key]:value},selection:null,error:null});
 const submit=e=>{
  e.preventDefault();const period=makeTemporalPeriod(owned.draft.profile,owned.draft.age,owned.draft.date);
  if(!period){onChange?.({...owned,selection:null,error:'Chọn hồ sơ và nhập tuổi hoặc ngày trong phạm vi hỗ trợ.'});return;}
  onChange?.({...owned,error:null,selection:{kind:'temporal',chartId,requestId:crypto.randomUUID(),period}});
 };
 const response=resource?.response,c=response?.state==='ready'?response.context:null;
 return <details><summary>Thời hạn — chỉ vị trí tính toán</summary>
  <section aria-label="Chứng cứ thời hạn nội bộ">
   <h3>Kiểm tra vị trí thời hạn</h3>
   <p>Chỉ tính toán nội bộ · D-7 OPEN · WITHHELD · method: NONE. Chưa có diễn giải thời hạn; vị trí tính được không phải dự đoán.</p>
   <form onSubmit={submit}>
    <label>Hồ sơ tính thời hạn<select value={owned.draft.profile} onChange={e=>edit('profile',e.target.value)}>
     <option value="">Chọn rõ một hồ sơ</option>{TEMPORAL_PROFILES.map(p=><option key={p.sourceProfileId} value={p.sourceProfileId}>{p.label}</option>)}
    </select></label>
    {profile?.periodKind==='luu_thai_tue'?<label>Ngày xem theo lịch B3 UTC+7<input type="date" min="1960-01-01" max="2199-12-31" value={owned.draft.date} onChange={e=>edit('date',e.target.value)} /></label>
     :<label>Tuổi mụ nhập trực tiếp<input type="number" min="1" max="125" step="1" value={owned.draft.age} onChange={e=>edit('age',e.target.value)} /></label>}
    <p>Quy ước hiển thị rõ: lịch B3 Việt Nam UTC+7, đổi năm tại Tết; tuổi mụ do người dùng nhập. Không tính thêm hạn tháng nhuận. Để trống dữ kiện sẽ được báo chưa thể tính, không suy đoán.</p>
    <button type="submit" disabled={!profile||typeof provider!=='function'||typeof onChange!=='function'}>Kiểm tra thời hạn</button>
   </form>
   {typeof provider!=='function'&&<p role="status">Chưa kết nối bộ kiểm tra thời hạn nội bộ.</p>}
   {owned.error&&<p role="alert">{owned.error}</p>}
   {!owned.selection&&<p role="status">Chọn hồ sơ rồi kiểm tra; thay đổi dữ kiện sẽ ẩn kết quả cũ ngay.</p>}
   {owned.selection&&resource?.state==='loading'&&<p role="status">Đang kiểm tra vị trí thời hạn…</p>}
   {owned.selection&&resource?.state==='response'&&!c&&<p role="status">Không nhận được chứng cứ thời hạn hợp lệ. Có thể kiểm tra lại.</p>}
   {c&&<article aria-label="Kết quả vị trí thời hạn">
    <h4>{profile.label}</h4><p>Hồ sơ nguồn: {c.sourceProfileId} · Hồ sơ tính: {c.calculationProfileId}</p>
    <p>Trạng thái tính: {c.calculationStatus} · Khả dụng: {c.availability} · Chứng cứ: {c.evidenceStatus}</p>
    {c.physicalBranch?<><p>Địa chi: {c.physicalBranch.name} · Cung nguyên cục: {PALACE_LABELS[c.natalFunctionMapping.functionId]}</p>
     <button type="button" onClick={()=>onNavigate(Number(c.natalFunctionMapping.palaceId))}>Mở cung nguyên cục {PALACE_LABELS[c.natalFunctionMapping.functionId]}</button></>
     :<p>Chưa có vị trí đủ điều kiện tính theo hồ sơ đã chọn.</p>}
    <details><summary>Định danh kỳ và dữ kiện yêu cầu</summary><Evidence value={{contextId:c.contextId,periodIdentity:c.periodIdentity,natalRevision:c.natal.revision,
     calculationProfile:c.natal.calculationProfile,boundaries:c.boundaries,requiredOperands:c.provenance.requiredOperands,ageOrigin:c.provenance.ageOrigin,ageDerivation:c.provenance.ageDerivation}} /></details>
    {c.reasonCodes.length>0&&<><h5>Lý do và phần chưa xác định</h5><ul>{c.reasonCodes.map(code=><li key={code}>{code}</li>)}</ul></>}
    <h5>Giới hạn và điều kiện nguồn</h5><ul>{c.limitations.map(code=><li key={code}>{limitations[code]??code}</li>)}</ul>
    <details><summary>Tham chiếu nguồn và kiểm tra toàn vẹn</summary><Evidence value={{sourceProfile:c.sourceProfileId,profileEvidenceDigest:c.profileEvidenceDigest,
     sourceEvidenceVerified:c.provenance.sourceEvidenceVerified,sourceRefs:c.provenance.sourceRefs,evidencePins:c.provenance.evidencePins}} /></details>
    <p>interpretation: null · publicRelease: WITHHELD. Băm dòng/tệp chỉ xác nhận khớp dữ liệu, không xác thực bản chép hoặc cấp phép công bố.</p>
   </article>}
  </section>
 </details>;
}
