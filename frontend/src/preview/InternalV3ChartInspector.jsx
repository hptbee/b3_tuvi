/* global __V3_LOCAL_PREVIEW__, __V3_REAL_TRANSPORT__ */
import {committedRevision} from './committedRevision';
import useV3PreviewResource from './useV3PreviewResource';
import realProvider from './localChartProvider';
import {CONTEXT_STAR_NAMES} from '../tuvi/publicStarIdentities';
import NatalRelationEvidence from './NatalRelationEvidence';
import InternalTemporalInspector from './InternalTemporalInspector';
import InternalReleasedSynthesisInspector from './InternalReleasedSynthesisInspector';
import InternalTemporalEvaluationInspector from './InternalTemporalEvaluationInspector';
const labels={favourable:'Luận điểm thuận lợi',unfavourable:'Luận điểm bất lợi',mixed:'Luận điểm hỗn hợp',context:'Bối cảnh nguồn',contested:'Luận điểm tranh chấp',unresolved:'Chưa xác định / chưa thể đánh giá',not_applicable:'Không áp dụng / bị loại trừ'};
const factNames={menhBranch:'Mệnh',bodyPalace:'Thân',menhElement:'Ngũ hành bản Mệnh',cuc:'Cục',menhCucRelation:'Nhãn quan hệ Mệnh–Cục của engine — không phải lời luận nguồn',yinYangSex:'Âm/Dương và giới tính',thuanLy:'Thuận lý của engine',chuMenh:'Chủ Mệnh',chuThan:'Chủ Thân',mainStarBrightness:'Độ sáng chính tinh',tuHoaTable:'Tứ Hóa theo bảng engine',hoaBrightness:'Độ sáng Hóa chưa có nguồn',menhThanColocation:'Mệnh và Thân đồng cung',hourMenhBranches:'Chi giờ và chi Mệnh — dữ kiện, tách khỏi lời luận theo nguồn'};
const Evidence=({value})=><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(value,null,2)}</pre>;
export function ChartEvidencePanel({resource,onNavigate}){
 if(resource?.state==='loading')return <p role="status">Đang tính chứng cứ tổng quan…</p>;
 const d=resource?.response;if(d?.state!=='ready')return <p role="status">Chưa có hồ sơ tổng quan từ bộ đánh giá nội bộ.</p>;
 const palaceById=Object.fromEntries(d.palaces.map(p=>[p.palaceId,p]));
 return <section aria-label="Tổng quan chứng cứ V3">
  <h3>Hồ sơ chứng cứ tổng quan lá số</h3>
  <p>Nội bộ · WITHHELD · method: NONE. Luận điểm truyền thống có điều kiện, không phải dự đoán chắc chắn. Chưa có kết luận cát/hung tổng thể. Số lượng luận điểm chỉ dùng kiểm tra dữ liệu, không thể hiện sức mạnh hay cân bằng tốt/xấu.</p>
  <details><summary>Định danh và ngữ cảnh tính toán</summary><Evidence value={{calculationRevision:d.calculationRevision,chartRef:d.chartRef,sourceBinding:d.sourceBinding}} /></details>
  <section aria-label="Dữ kiện nguyên cục"><h4>Dữ kiện tính toán — tách riêng diễn giải</h4>
   {d.facts.map(f=><details key={f.factId}><summary>{factNames[f.factId]} · {f.factStatus} · {f.availability}</summary><Evidence value={f} /></details>)}
   <p>Chủ Mệnh/Chủ Thân là vai trò chủ quản, không phải vị trí cư cung. Dữ kiện trường phái không tự cấp phép dùng làm điều kiện diễn giải; độ sáng UNSOURCED không là toán hạng.</p>
  </section>
  <NatalRelationEvidence evidence={d.natalRelations} onNavigate={onNavigate} menhBranchId={palaceById.menh.branchId} />
  <nav aria-label="Mười hai cung"><h4>Đi tới chứng cứ cung</h4>{d.palaces.map(p=><button type="button" key={p.palaceId} onClick={()=>onNavigate(p.branchId)}>
   {p.name}{p.isBodyPalace?' · Thân':''}{p.vcd.isVcd?' · Vô Chính Diệu':''}
  </button>)}</nav>
  {d.palaces.filter(p=>p.vcd.isVcd).map(p=><p key={p.palaceId}>{p.name}: Vô Chính Diệu · {p.vcd.borrowing} · Không mượn hay chuyển sao chính tinh.{!p.unitIds.length?' Chưa có đơn vị P2 tại cung này; không bổ sung diễn giải chung.':''}</p>)}
  <nav aria-label="Tham chiếu Mệnh–Tài–Quan–Di–Phúc"><h4>Tham chiếu Mệnh–Tài–Quan–Di–Phúc</h4>
   <p>Lối đi tới chứng cứ, không tự suy ra ảnh hưởng liên cung hay thứ bậc nguồn.</p>
   {d.referencePalaces.map(ref=><button type="button" key={ref.palaceId} onClick={()=>onNavigate(palaceById[ref.palaceId].branchId)}>{palaceById[ref.palaceId].name}</button>)}
  </nav>
  <p>Các nhóm dưới đây giữ sắc thái nguồn. Thứ tự trình bày không xếp hạng cung, sao hay nguồn.</p>
  {d.sections.filter(s=>s.kind!=='conditions').map(s=><section key={s.kind} aria-label={labels[s.kind]}><h4>{labels[s.kind]}</h4>
   {s.citedUnits.map(id=>{const u=d.units[id],p=palaceById[u.palaceId];return <article key={id} data-unit-id={id}>
    <h5>{id} — {u.result}</h5><p>{CONTEXT_STAR_NAMES[u.starId]??'Chưa xác định chủ thể'} · {p.name} · {u.statement.valence}</p>
    {u.statement.clause?<p>{u.statement.clause}</p>:<p>Chưa có nguyên văn nguồn đã xác minh.</p>}{u.statement.gloss&&<p>{u.statement.gloss}</p>}
    <details><summary>Điều kiện, loại trừ và dẫn nguồn</summary><Evidence value={{condition:u.condition,exclusion:u.exclusion,source:u.source,provenance:u.provenance,
     conventions:u.conventions,nonDecisiveConventions:u.nonDecisiveConventions,reasons:u.reasons,sourceNotes:u.statement.notes,cautions:u.cautions,status:u.status,
     peers:u.peers.map(peer=>({runtime:peer,relation:d.relations[peer[0]],evidence:d.relations[peer[0]].evidenceRefs.map(i=>d.relationEvidence[i])})),
     disputes:u.cellDisputeRefs.map(ref=>d.disputes[ref])}} /></details>
    <button type="button" onClick={()=>onNavigate(p.branchId)}>Mở cung {p.name}: sao, toàn bộ đối chiếu và chứng cứ chi tiết</button>
   </article>;})}
  </section>)}
  <details><summary>Cách cục: hình học / định nghĩa / khả năng áp dụng</summary>{Object.values(d.formations).map(f=><article key={f.id}><h4>{f.label}</h4><p>{f.text}</p><Evidence value={f} /></article>)}</details>
  <details><summary>Tham chiếu liên cung theo đúng điều kiện nguồn</summary><Evidence value={d.crossRefs.map(r=>({...r,nodes:r.nodeRefs.map(i=>d.relationNodes[i])}))} /></details>
  <details open><summary>Khoảng trống NO_UNIT và các phụ thuộc chưa giải quyết</summary><Evidence value={d.gaps} /></details>
  <details><summary>Ứng viên nghiên cứu chưa thực thi — không phải InterpretationUnit</summary><Evidence value={d.candidates} /><Evidence value={d.researchSources} /></details>
  <p>Nguồn và quyền sử dụng vẫn UNRESOLVED. Mở cung để xem nguyên trạng đầy đủ quy định quan hệ, xuất xứ từng nút và đối chứng điều kiện; không tự bổ sung dự đoán.</p>
 </section>;
}
function Selected({context,selection,onNavigate,temporalState,onTemporalChange}){
 const resource=useV3PreviewResource(selection,{chart:context.chartData,input:context.userInfo},context.chartProvider??(__V3_REAL_TRANSPORT__?realProvider:undefined));
 return <><ChartEvidencePanel resource={resource} onNavigate={onNavigate} />
  {resource?.response?.state==='ready'&&<InternalTemporalInspector context={context} chartId={selection.chartId} state={temporalState} onChange={onTemporalChange} onNavigate={onNavigate} />}
  {/* Released-only M6 synthesis and M7 temporal evaluation: on-demand private requests, independent of the P5 evidence above. */}
  <InternalReleasedSynthesisInspector context={context} chartId={selection.chartId} onNavigate={onNavigate} />
  <InternalTemporalEvaluationInspector context={context} chartId={selection.chartId} onNavigate={onNavigate} /></>;
}
export default function InternalV3ChartInspector({context,onNavigate,temporalState,onTemporalChange}){
 if(!__V3_LOCAL_PREVIEW__||!import.meta.env.DEV||import.meta.env.MODE!=='internal-preview'||!context?.chartData)return null;
 const selection={kind:'chart',chartId:committedRevision(context.chartData,context.userInfo)};
 return <Selected key={selection.chartId} context={context} selection={selection} onNavigate={onNavigate} temporalState={temporalState} onTemporalChange={onTemporalChange} />;
}
