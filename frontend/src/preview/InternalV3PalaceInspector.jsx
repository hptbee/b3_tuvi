/* global __V3_LOCAL_PREVIEW__, __V3_REAL_TRANSPORT__ */
import { functionPalaceId } from '../tuvi/contextualInterpretations';
import { committedRevision } from './committedRevision';
import useV3PreviewResource from './useV3PreviewResource';
import realProvider from './localPalaceProvider';
const labels = {favourable:'Thuận lợi',unfavourable:'Bất lợi',mixed:'Cả thuận và bất lợi',context:'Bối cảnh',contested:'Luận điểm tranh chấp',unresolved:'Chưa xác định / chưa thể đánh giá',not_applicable:'Không áp dụng / bị loại trừ'};
const Evidence = ({value}) => <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(value,null,2)}</pre>;
function Unit({unit, palace, onSelectStar, disputes, relations}) {
  const star = palace.stars.find(s=>s.starId===unit.starId);
  return <article data-unit-id={unit.id}>
    <h5>{unit.id} — {unit.applicability.result}</h5>
    {star && <button type="button" onClick={()=>onSelectStar(star.key)}>Xem sao {star.name}</button>}
    {unit.statement.clause && <p>{unit.statement.clause}</p>}
    {unit.statement.gloss && <p>{unit.statement.gloss}</p>}
    {!unit.statement.clause && <p>Chưa có nguyên văn nguồn đã xác minh.</p>}
    <p>Sắc thái nguồn: {unit.statement.valence}</p>
    <details><summary>Điều kiện, loại trừ, nguồn và kết quả kiểm tra</summary>
      <Evidence value={{condition:unit.condition,exclusion:unit.exclusion,source:unit.source,applicability:unit.applicability,nodeEvidence:unit.nodeEvidence,cautions:unit.cautions,status:unit.status,
        relations:unit.applicability.peers.map(p=>relations[p.relationRef]),
        disputes:unit.applicability.cellDisputeRefs.map(id=>disputes[id])}} />
    </details>
  </article>;
}
export function PalaceEvidencePanel({resource,palace,onSelectStar}) {
  if (resource?.state==='loading') return <p role="status">Đang tính chứng cứ cung…</p>;
  const model = resource?.response;
  if (model?.state!=='ready') return <p role="status">Chưa có chứng cứ cung từ bộ đánh giá nội bộ.</p>;
  const d=model.dossier;
  return <section aria-label="Chứng cứ cung V3 nội bộ">
    <h3>Chứng cứ cung {d.name}</h3>
    <p>Nội bộ · WITHHELD · method: NONE. Các luận điểm theo nguồn được giữ riêng; chưa có kết luận tổng hợp hay xác nhận công bố.</p>
    <details open><summary>Dữ kiện lá số đã tính</summary><Evidence value={{profile:model.chartRef,facts:d.facts}} /></details>
    {d.vcd.isVcd && <p>Vô Chính Diệu — chưa có quy tắc mượn sao được phê duyệt (UNRESOLVED_D5).</p>}
    {!d.unitIds.length && <p>Không có đơn vị P2 tại cung này. Không thay bằng diễn giải chung.</p>}
    {d.sections.filter(s=>s.kind!=='conditions').map(s=><section key={s.kind} aria-label={labels[s.kind]}><h4>{labels[s.kind]}</h4>
      {s.citedUnits.map(id=><Unit key={id} unit={model.units[id]} palace={palace} onSelectStar={onSelectStar} disputes={model.disputes} relations={model.relations} />)}
    </section>)}
    <details><summary>Cách cục: hình học, định nghĩa và khả năng áp dụng riêng biệt</summary>
      {Object.values(model.formations).map(f=><article key={f.id}><h4>{f.label}</h4><p>{f.text}</p><Evidence value={f} /></article>)}
    </details>
    <details><summary>Tham chiếu liên cung theo điều kiện nguồn</summary><Evidence value={d.crossRefs} /></details>
    <details open><summary>Khoảng trống hiện tại</summary><Evidence value={d.gaps} /></details>
    <details><summary>Bối cảnh nghiên cứu Ref001 đã đóng băng (không phải kết quả hiện tại)</summary><Evidence value={d.researchGaps} /></details>
  </section>;
}
function Selected({selection,context,palace,onSelectStar}) {
  const resource=useV3PreviewResource(selection,{chart:context.chartData,input:context.userInfo},context.palaceProvider ?? (__V3_REAL_TRANSPORT__ ? realProvider : undefined));
  return <PalaceEvidencePanel resource={resource} palace={palace} onSelectStar={onSelectStar} />;
}
export default function InternalV3PalaceInspector({context,palace,onSelectStar}) {
  if (!__V3_LOCAL_PREVIEW__ || !import.meta.env.DEV || import.meta.env.MODE!=='internal-preview' || !context?.chartData || !functionPalaceId(palace)) return null;
  const selection={kind:'palace',chartId:committedRevision(context.chartData,context.userInfo),palaceId:functionPalaceId(palace)};
  return <Selected key={`${selection.chartId}:${selection.palaceId}`} selection={selection} context={context} palace={palace} onSelectStar={onSelectStar} />;
}
