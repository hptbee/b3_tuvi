import { adaptV3Preview } from '../tuvi/v3Preview';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { functionPalaceId } from '../tuvi/contextualInterpretations';
import { palaceTitle } from '../tuvi/chartModel';
import './V3InterpretationPanel.css';

const LABELS = {
  APPLIES: 'Áp dụng', APPLIES_UNDER_CONVENTION: 'Áp dụng theo quy ước',
  CONTESTED: 'Còn tranh luận', UNRESOLVED: 'Chưa xác định', NOT_EVALUABLE: 'Không thể đánh giá',
  DOES_NOT_APPLY: 'Không áp dụng', EXCLUDED: 'Bị loại trừ'
};
const POLARITY = { favourable: 'Thuận lợi', unfavourable: 'Bất lợi', mixed: 'Cát hung đan xen', neutral: 'Trung tính' };
const MESSAGES = {
  loading: 'Đang đánh giá diễn giải…', unavailable: 'Chưa có kết nối xem trước nội bộ.',
  invalid_response: 'Dữ liệu xem trước không hợp lệ hoặc không khớp lựa chọn.',
  evaluation_failure: 'Đánh giá diễn giải thất bại.', withheld: 'Nội dung bị hạn chế xuất bản.',
  empty: 'Không có diễn giải áp dụng cho lựa chọn này.'
};
function Clauses({ title, items }) {
  return <div><h5>{title}</h5>{items.length ? <ul>{items.map((text, i) => <li key={i}>{text}</li>)}</ul> : <p>Không được cung cấp.</p>}</div>;
}
function Unit({ unit }) {
  return <article className="v3-preview-unit">
    <h4>{unit.id} · {LABELS[unit.status]} · {POLARITY[unit.polarity]}</h4>
    <p className="v3-preview-prose">{unit.text}</p>
    <Clauses title="Điều kiện" items={unit.conditions} />
    <Clauses title="Loại trừ" items={unit.exclusions} />
    <Clauses title="Quy ước phụ thuộc" items={unit.conventions} />
    <Clauses title="Lưu ý" items={unit.cautions} />
    {unit.reasons.length > 0 && <Clauses title="Lý do / điều kiện chưa biết" items={unit.reasons} />}
    {unit.relatedUnitIds.length > 0 && <p>{unit.relationLabel} · Liên hệ với đơn vị: {unit.relatedUnitIds.join(', ')}</p>}
    <h5>Nguồn và trích dẫn</h5>
    {!unit.sources.length && <p>Chưa được cung cấp chứng cứ nguồn.</p>}
    {unit.sources.map(source => <div key={source.id}><p>{source.label} — {source.citation}</p>
      <details><summary>Định vị và chứng cứ nút</summary>
        <p>{source.locator || 'Chưa được cung cấp định vị nguồn.'}</p>
        {source.evidence?.length ? <ul>{source.evidence.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p>Chưa được cung cấp chứng cứ cấp nút.</p>}
      </details></div>)}
  </article>;
}
function Group({ title, units, note }) {
  return units.length > 0 && <section aria-label={title}><h3>{title}</h3>{note && <p>{note}</p>}{units.map(unit => <Unit key={unit.id} unit={unit} />)}</section>;
}

/** Internal presentation boundary, mounted beside the unchanged public StarQuickView only in the local workflow.
 * selection must come from the committed chart, never draft form inputs. No transport or persistence.
 * resource: {state:'loading',selection} or {state:'response',response}; stale identities fail closed.
 */
export default function V3InterpretationPanel({ enabled = false, selection, star, palace, resource }) {
  if (!import.meta.env.DEV || enabled !== true) return null;
  const factsMatch = star?.starId === selection?.starId && CONTEXT_STAR_NAMES[star?.starId] === star?.name
    && functionPalaceId(palace) === selection?.palaceId && palace?.stars?.some(item => item.starId === star.starId);
  let model = { state: 'invalid_response', units: [] };
  if (factsMatch) {
    if (resource?.state === 'loading' && ['chartId', 'starId', 'palaceId'].every(key => resource.selection?.[key] === selection[key])) model = { state: 'loading', units: [] };
    else if (resource?.state === 'response') model = adaptV3Preview(resource.response, selection);
    else if (!resource) model = { state: 'unavailable', units: [] };
  }
  const units = model.units || [];
  const applicable = units.filter(unit => ['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(unit.status));
  const excluded = units.filter(unit => ['DOES_NOT_APPLY', 'EXCLUDED'].includes(unit.status));
  return <section className="v3-preview" aria-label="Xem trước diễn giải V3 nội bộ" key={`${selection?.chartId}:${selection?.starId}:${selection?.palaceId}`}>
    <h2>Xem trước diễn giải V3 nội bộ</h2>
    <p>Chưa phát hành. Kiểm tra toàn vẹn nguồn không chứng minh tính xác thực lịch sử hoặc sự phê duyệt của chuyên gia.</p>
    {factsMatch && <section aria-label="Dữ kiện lá số"><h3>{star.name} · {palaceTitle(palace)}</h3>
      <p>Dữ kiện lá số đã lập — tách biệt với diễn giải.</p>
      <dl><div><dt>Địa chi thực tế</dt><dd>{palace.branchName || 'Chưa có dữ liệu'}</dd></div>
        <div><dt>Độ sáng tính toán</dt><dd>{star.brightnessLabel || star.brightness || 'Chưa có dữ liệu'} — chưa xác minh quy ước nguồn cho diễn giải.</dd></div>
        <div><dt>Ngũ hành</dt><dd>{star.element || 'Chưa có dữ liệu'}</dd></div>
        <div><dt>Tứ Hóa cùng cung gắn với sao</dt><dd>{palace.stars.filter(item => item.tuHoa?.samePalace && item.tuHoa?.sourceStarId === star.starId).map(item => item.name).join(', ') || 'Chưa được cung cấp'}</dd></div>
        <div><dt>Sao đồng cung</dt><dd>{palace.stars.filter(item => item.starId !== star.starId).map(item => item.name).join(', ') || 'Không có'}</dd></div></dl>
    </section>}
    {MESSAGES[model.state] && <p role={['invalid_response', 'evaluation_failure'].includes(model.state) ? 'alert' : 'status'}>{MESSAGES[model.state]}</p>}
    {units.length > 0 && !applicable.length && <p>Không có diễn giải áp dụng; xem các trạng thái riêng bên dưới.</p>}
    <Group title="Diễn giải áp dụng" units={applicable} />
    <Group title="Diễn giải còn tranh luận" units={units.filter(unit => unit.status === 'CONTESTED')} note="Các cách đọc nguồn còn tranh luận; không chọn một bên thắng." />
    <Group title="Diễn giải chưa xác định" units={units.filter(unit => unit.status === 'UNRESOLVED')} note="Chưa thể kết luận áp dụng; đây không phải dự đoán." />
    <Group title="Diễn giải không thể đánh giá" units={units.filter(unit => unit.status === 'NOT_EVALUABLE')} note="Thiếu dữ liệu hoặc mã hóa bắt buộc; xem lý do để biết giới hạn đánh giá." />
    {excluded.length > 0 && <details><summary>Giải thích kỹ thuật: không áp dụng / bị loại trừ</summary><Group title="Không áp dụng hoặc bị loại trừ" units={excluded} /></details>}
  </section>;
}
