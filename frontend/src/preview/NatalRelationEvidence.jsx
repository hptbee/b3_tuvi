// Only the authenticated internal whole-chart inspector imports this presentation.
const titles={favourable:'Luận điểm thuận lợi',unfavourable:'Luận điểm bất lợi',unresolved:'Chưa xác định / chưa thể đánh giá',not_applicable:'Không áp dụng',mixed:'Hỗn hợp',contested:'Tranh chấp',context:'Bối cảnh'};
const Evidence=({value})=><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(value,null,2)}</pre>;
export default function NatalRelationEvidence({evidence,onNavigate,menhBranchId}){
 if(!evidence)return null;
 return <section aria-label="Quan hệ nguyên cục theo nguồn">
  <h4>Quan hệ dữ kiện nguyên cục — năm nhánh từ hai đoạn nguồn</h4>
  <p>Nội bộ · WITHHELD · method: NONE. Dữ kiện tính toán, quan hệ theo nguồn và lời luận là các lớp riêng biệt. Không chấm điểm, không kết luận cát/hung tổng thể. Chi giờ/Mệnh theo bản Thanh khác Âm/Dương năm sinh, giới tính, thuận lý và ngày/đêm.</p>
  <details><summary>Dữ kiện và xuất xứ tính toán của quan hệ</summary><Evidence value={evidence.facts} /></details>
  {evidence.sections.filter(s=>s.kind!=='conditions').map(section=><section key={section.kind} aria-label={`Quan hệ nguyên cục · ${titles[section.kind]}`}>
   <h5>{titles[section.kind]}</h5>
   {section.citedUnits.map(id=>{const row=evidence.units[id],u=row.unit,a=row.applicability;return <article key={id} data-natal-unit-id={id}>
    <h6>{id} — {a.result}</h6>
    <p>Nguồn: {u.binding.sourceProfile} · {u.statement.valence}</p>
    <p>{u.statement.vietnameseGloss}</p>
    <details><summary>Nguyên văn, điều kiện, loại trừ và giới hạn nguồn</summary>
     <p>{u.statement.original}</p>
     <Evidence value={{anchors:u.anchors,condition:u.condition,exclusion:u.exclusion,alternatives:u.alternatives,
      sourceProfile:u.binding.sourceProfile,calculationProfile:u.binding.calculationProfile,sources:u.binding.sources,
      witnessIndependence:u.binding.witnessIndependence,provenance:u.provenance,status:u.status}} />
    </details>
    <details><summary>Quan hệ thực tế và khả năng áp dụng</summary><Evidence value={{calculationRevision:row.calculationRevision,applicability:a}} /></details>
   </article>;})}
  </section>)}
  <details open><summary>Nghĩa chưa có đơn vị nguồn</summary><Evidence value={evidence.missingMeanings} />
   <p>Thân, Âm/Dương năm sinh và giới tính, Chủ Mệnh/Chủ Thân vẫn NO_UNIT. Chưa thực thi H-BODY-01/02. Bản Minh với dị văn [己/巳] vẫn là bối cảnh nghiên cứu chưa giải quyết, không thay cho bản Thanh.</p>
  </details>
  <button type="button" onClick={()=>onNavigate(menhBranchId)}>Xem dữ kiện Mệnh cho quan hệ nguyên cục</button>
 </section>;
}
