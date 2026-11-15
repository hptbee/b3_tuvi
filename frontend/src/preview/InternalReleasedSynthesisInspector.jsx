/* global __V3_REAL_TRANSPORT__ */
// Private presentation of the M6 released-unit synthesis (b3.private-released-synthesis/1). Internal preview only.
// Every reading shown is a released, runtime-authorized record copied verbatim; this component writes no reading, score,
// verdict or ranking. Group order is a fixed presentation order, never a weight.
import { useState } from 'react';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { CONTEXT_POLARITIES } from '../tuvi/contextualInterpretations';
import { KNOWLEDGE_FLAG_TEXT } from '../tuvi/vocabulary';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import ReleasedV3Readings from '../components/ReleasedV3Readings';
import { adaptReleasedSynthesisPreview, fetchPrivatePreview, releasedSynthesisSelection, usePrivatePreviewRequest, PREVIEW_ERROR_TEXT } from './privateSynthesisPreview.js';
import './V3InterpretationPanel.css';
import './PrivateSynthesis.css';

const REFUSAL_TEXT = {
  INVALID_CHART_INPUT: 'Dữ kiện lá số không hợp lệ cho bộ tổng hợp.',
  RUNTIME_UNAVAILABLE: 'Bộ luận giải đã phát hành chưa sẵn sàng; không có tổng hợp thay thế.',
  NOT_EVALUABLE_CALENDAR: 'Ngày sinh nằm ở vùng lịch chưa chắc chắn nên chưa thể tổng hợp.',
  NOT_EVALUABLE_CHART: 'Lá số chưa đủ dữ kiện để tổng hợp.',
  STRUCTURE_UNAVAILABLE: 'Chưa dựng được cấu trúc lá số để tổng hợp.',
  SYNTHESIS_FAILED: 'Tổng hợp thất bại; không có kết quả thay thế.',
};
const UNRESOLVED_TEXT = {
  SELECTION_TRACE_INCOMPLETE: 'Không ghi nhận đủ định danh các luận giải đã phục vụ cho sao này, nên phần này được ghi là chưa xác định.',
  SELECTION_NOT_EVALUABLE: 'Chưa thể đánh giá luận giải đã phát hành của sao này trên lá số này.',
  AUTHORIZED_RECORD_UNDETERMINED: 'Có luận giải đã phát hành của sao này nhưng chưa xác định được có áp dụng cho lá số này hay không, nên chưa đưa ra.',
  VO_CHINH_DIEU_BORROWING: 'Cung Vô Chính Diệu: việc mượn chính tinh cung đối diện chưa được quyết định (D-5); không mượn hay chuyển sao.',
  FORMATION_STRUCTURE_ONLY: 'Có cách cục khớp về cấu trúc nhưng chưa có luận giải cách cục được phát hành.',
  BRIGHTNESS_PROFILE_INACTIVE: 'Độ sáng của chính tinh này chỉ là dữ kiện tính toán: quyết định độ sáng áp dụng cho cung này chưa có hiệu lực, nên mọi điều kiện độ sáng được ghi là chưa xác định.',
  BRIGHTNESS_DN_OUT_OF_SCOPE: 'Độ sáng ngày/đêm của Thái Dương tại cung này nằm ngoài phạm vi quyết định đã có (chỉ Nô Bộc và Tài Bạch), nên được ghi là chưa xác định.',
  BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH: 'Luận giải được phục vụ theo một quyết định độ sáng không thuộc phạm vi cung này; ghi nhận để kiểm tra, không coi là căn cứ.',
};
// Brightness authority per chính tinh per function palace. Mệnh: D-1 only; other palaces: MDC-P2BR/1#P2-BR only.
const BRIGHTNESS_AUTHORITY_TEXT = {
  MENH_D1: 'cung Mệnh: quyết định D-1 (MDC-D1-D6/1#D1)',
  MENH_D1_DN: 'cung Mệnh, Thái Dương ngày/đêm: D-1 cùng DN-COMBINED (MDC-D1-D6/1)',
  PALACE_P2BR: 'cung chức năng ngoài Mệnh: MDC-P2BR/1#P2-BR',
  PALACE_P2BR_DN: 'Thái Dương ngày/đêm tại Nô Bộc hoặc Tài Bạch: MDC-P2BR/1#P2-BR và #P2-BR-DN',
  NONE: 'Thái Dương ngày/đêm ngoài Nô Bộc và Tài Bạch: chưa có quyết định',
};
const BRIGHTNESS_STATUS_TEXT = {
  ACTIVE: 'có hiệu lực — chỉ quyết định từng điều kiện của luận giải đã phát hành trên lá số này, không quyết định độ sáng của sao',
  INACTIVE: 'chưa có hiệu lực — điều kiện độ sáng chưa xác định',
  UNKNOWN_NO_CAPABILITY: 'chưa xác định (không nạp được trạng thái quyết định)',
  NOT_IN_SCOPE: 'ngoài phạm vi — điều kiện độ sáng chưa xác định',
};
const READING_STATUS_TEXT = {
  RELEASED_SERVED: 'có luận giải đã phát hành áp dụng',
  AUTHORIZED_NOT_APPLICABLE: 'luận giải đã phát hành không áp dụng với lá số này',
  AUTHORIZED_NOT_EVALUABLE: 'luận giải đã phát hành chưa đánh giá được',
  NO_AUTHORIZED_RECORD: 'chưa có luận giải được phát hành',
};
function brightnessAuthorityLine(star) {
  const a = star?.brightnessAuthority;
  if (!a) return null;
  return `độ sáng: ${BRIGHTNESS_AUTHORITY_TEXT[a.authority] ?? 'chưa xác định'} · ${BRIGHTNESS_STATUS_TEXT[a.decisionStatus] ?? 'chưa xác định'}`;
}
const GAP_TEXT = {
  NO_RELEASED_READING_IN_PALACE: 'Cung này chưa có luận giải nào được phát hành cho lá số này.',
  NO_AUTHORIZED_RECORD: 'Chưa có luận giải nào được phát hành cho sao này tại cung này.',
  NO_APPLICABLE_RELEASED_READING: 'Các luận giải đã phát hành của sao này tại cung này không áp dụng với lá số này.',
};
const FACT_LABELS = { cuc: 'Cục', banMenh: 'Bản mệnh', menhCucRelation: 'Quan hệ Mệnh–Cục (nhãn của engine)', amDuong: 'Âm Dương', thuanLy: 'Thuận/nghịch lý', chuMenh: 'Chủ Mệnh', chuThan: 'Chủ Thân' };
const domainText = (status, on, off) => status === 'ACTIVE' ? on : status === 'UNKNOWN_NO_CAPABILITY' ? 'chưa xác định (không nạp được trạng thái quyết định)' : off;
const Code = ({ children }) => <code className="private-synthesis-code">{children}</code>;
const factText = v => v === null || v === undefined ? 'Chưa xác định' : typeof v === 'object' ? (v.name ?? v.label ?? JSON.stringify(v)) : String(v);

function starNamer(chart) {
  const fromChart = new Map((chart?.normalizedChart?.palaces ?? []).flatMap(p => p.stars ?? []).filter(s => s?.starId && s.canonicalName).map(s => [s.starId, s.canonicalName]));
  return id => CONTEXT_STAR_NAMES[id] ?? fromChart.get(id) ?? id;
}

function EvidenceCard({ item, starName, palaceName }) {
  return <article className="v3-preview-unit" data-unit-id={item.unitId}>
    <ReleasedV3Readings interpretations={[item.content]} starName={starName(item.starId)} palaceName={palaceName} />
    <p className="private-synthesis-cite">Trích dẫn đơn vị: <Code>{item.unitId}</Code> · mã nội dung <Code>{item.contentDigest.slice(0, 16)}</Code>
      {' '}· sắc thái theo nguồn: {CONTEXT_POLARITIES[item.sourcePolarity] ?? 'Chưa xác định'}</p>
    {item.requiredPairPeer && <p>Đi cặp bắt buộc với đơn vị <Code>{item.requiredPairPeer}</Code>; chỉ hiển thị khi cả hai cùng được phát hành.</p>}
    {item.servedUnder && <p>Áp dụng theo quyết định đã thông qua: {(Array.isArray(item.servedUnder) ? item.servedUnder : item.servedUnder.decisions ?? []).map(d => <Code key={String(d)}>{String(d)}</Code>)}</p>}
  </article>;
}

function PalaceDossier({ palace, evidenceById, starName, onNavigate, open }) {
  const s = palace.structure, g = palace.groups, name = PALACE_LABELS[palace.functionId] ?? palace.functionId;
  const cards = ids => ids.map(id => evidenceById.get(id)).filter(Boolean)
    .map(item => <EvidenceCard key={item.evidenceId} item={item} starName={starName} palaceName={name} />);
  const badges = [s.isMenh && 'Mệnh', s.isThan && 'Thân', s.voChinhDieu && 'Vô Chính Diệu', s.tuan && 'Tuần', s.triet && 'Triệt'].filter(Boolean);
  return <details className="private-synthesis-palace" open={open}>
    <summary><strong>{name}</strong> · {s.branchName}{badges.map(b => <span key={b} className="private-synthesis-badge">{b}</span>)}
      {' '}· {palace.evidence.length ? `${palace.evidence.length} luận giải đã phát hành` : 'chưa có luận giải đã phát hành'}</summary>
    <div className="private-synthesis-body">
      {typeof onNavigate === 'function' && Number.isInteger(s.branchId) && <button type="button" onClick={() => onNavigate(s.branchId)}>Mở cung {name} trên lá số</button>}
      <section aria-label={`Sao chính tinh tọa thủ — ${name}`}><h5>Sao chính tinh tọa thủ</h5>
        {g.majorStarHosted.length ? cards(g.majorStarHosted) : <p>Không có luận giải đã phát hành của chính tinh tọa thủ.</p>}</section>
      <section aria-label={`Phụ tinh — ${name}`}><h5>Phụ tinh có luận giải tại cung</h5>
        {g.supporting.length ? cards(g.supporting) : <p>Không có luận giải đã phát hành của phụ tinh tại cung này.</p>}</section>
      {g.countervailing.length > 0 && <section aria-label={`Luận điểm khác chiều — ${name}`}><h5>Luận điểm khác chiều — giữ nguyên cả hai phía</h5>
        <p>Các luận giải có sắc thái nguồn khác nhau cùng có mặt. Đây không phải mâu thuẫn; không chọn bên nào, không bù trừ cát hung.</p>
        {g.countervailing.map((c, i) => <ul key={i}>{Object.entries(c.bySourcePolarity ?? {}).map(([polarity, ids]) =>
          <li key={polarity}>{CONTEXT_POLARITIES[polarity] ?? polarity}: {ids.map(id => <Code key={id}>{id.replace(/^unit:/, '')}</Code>)}</li>)}</ul>)}
      </section>}
      {g.conditional.length > 0 && <section aria-label={`Phụ thuộc quyết định — ${name}`}><h5>Phụ thuộc quyết định đã thông qua</h5>
        <ul>{g.conditional.map(c => <li key={c.evidenceId}><Code>{c.evidenceId.replace(/^unit:/, '')}</Code> — {(c.decisions ?? []).map(d => <Code key={String(d)}>{String(d)}</Code>)}</li>)}</ul></section>}
      <section aria-label={`Phần chưa xác định — ${name}`}><h5>Phần chưa xác định</h5>
        {g.unresolved.length ? <ul>{g.unresolved.map((u, i) => <li key={i}>
          {u.starId && <strong>{starName(u.starId)}: </strong>}{UNRESOLVED_TEXT[u.kind] ?? 'Chưa xác định.'}
          {u.unitId && <> Mã đơn vị <Code>{u.unitId}</Code>{u.status && <> · trạng thái <Code>{u.status}</Code></>}</>}
          {u.traceStatus && <> · <Code>{u.traceStatus}</Code></>}
          {Array.isArray(u.decisions) && u.decisions.length > 0 && <> · quyết định {u.decisions.map(d => <Code key={String(d)}>{String(d)}</Code>)}{u.decisionStatus && <> ({BRIGHTNESS_STATUS_TEXT[u.decisionStatus] ?? u.decisionStatus})</>}</>}
          {u.catalogIds && <> Cách cục: {u.catalogIds.map(id => <Code key={String(id)}>{String(id)}</Code>)}</>}
        </li>)}</ul> : <p>Không có phần chưa xác định được ghi nhận.</p>}</section>
      <section aria-label={`Phụ thuộc thời hạn — ${name}`}><h5>Phụ thuộc thời hạn</h5>
        <p>{g.periodDependent.length ? `${g.periodDependent.length} mục` : 'Chưa có luận giải thời hạn được phát hành.'}</p></section>
      {palace.gaps.length > 0 && <section aria-label={`Khoảng trống — ${name}`}><h5>Khoảng trống</h5><ul>{palace.gaps.map((gap, i) =>
        <li key={i}>{gap.starId && <strong>{starName(gap.starId)}: </strong>}{gap.textVi} <span className="private-synthesis-muted">{GAP_TEXT[gap.code] ?? ''}</span></li>)}</ul></section>}
      <details><summary>Dữ kiện cấu trúc của cung (tính toán, không phải lời luận)</summary>
        <ul>{s.stars.map(star => <li key={star.starId} data-brightness-authority={star.brightnessAuthority?.authority} data-brightness-status={star.brightnessAuthority?.decisionStatus}>
          {starName(star.starId)}{star.brightness ? ` · độ sáng tính toán ${star.brightness} (chỉ hiển thị)` : ''}
          {star.brightnessAuthority && <> · {brightnessAuthorityLine(star)}</>}
          {star.category === 'chinh_tinh' && star.reading && <> · {READING_STATUS_TEXT[star.reading.status] ?? 'chưa xác định'}</>}
          {star.tuHoaCarried ? ' · mang Tứ Hóa' : ''}</li>)}</ul>
        {s.tuHoa.length > 0 && <p>Tứ Hóa tại cung: {s.tuHoa.map(starName).join(', ')} — chỉ có hiệu lực qua luận giải đã phát hành.</p>}
        {(s.tuan || s.triet) && <p>Tuần/Triệt chỉ có hiệu lực qua luận giải đã phát hành.</p>}
        {Array.isArray(s.satGiai?.tuSat) && s.satGiai.tuSat.length > 0 && <p>Tứ sát tại chính cung: {s.satGiai.tuSat.map(starName).join(', ')}; sự hiện diện ở tam phương chưa xác định.</p>}
        {s.satGiai?.resolverNamed?.length > 0 && <p>Sao thường được gọi là giải: {s.satGiai.resolverNamed.map(starName).join(', ')}; chưa có tập sao giải được thông qua, không suy ra tác dụng.</p>}
        {s.formations.length > 0 && <p>Cách cục khớp cấu trúc: {s.formations.map(f => f.name ?? f.catalogId).join(', ')} — chưa có luận giải cách cục được phát hành.</p>}
        {s.relations && <p>Tam phương tứ chính: {s.relations.tamPhuongTuChinh.filter(Boolean).map(id => PALACE_LABELS[id] ?? id).join(', ')} · xung chiếu: {PALACE_LABELS[s.relations.xungChieu] ?? 'Chưa xác định'}. Chỉ là quan hệ hình học, không khẳng định tác động.</p>}
      </details>
      {palace.generalKnowledgeRefs.length > 0 && <details className="private-synthesis-general"><summary>Kiến thức chung về sao</summary>
        <p>{KNOWLEDGE_FLAG_TEXT.generalOnly} Không thay thế luận giải theo cung; mở sao trên lá số để đọc.</p>
        <ul>{palace.generalKnowledgeRefs.map(r => <li key={r.starId}>{starName(r.starId)}</li>)}</ul></details>}
    </div>
  </details>;
}

function WholeChart({ whole, byFunction, onNavigate }) {
  const facts = whole.calculatedFacts ?? {};
  const go = fn => { const b = byFunction.get(fn)?.structure?.branchId; return typeof onNavigate === 'function' && Number.isInteger(b) ? () => onNavigate(b) : undefined; };
  return <section aria-label="Cấu trúc toàn lá số">
    <h4>Cấu trúc toàn lá số</h4>
    <p>Mệnh tại {whole.menh?.branchName ?? 'chưa xác định'}. Thân là lớp chồng lên cung {PALACE_LABELS[whole.than?.functionId] ?? 'chưa xác định'}
      {whole.than?.coLocatedWithMenh ? ' (Mệnh Thân đồng cung)' : ''}, không phải cung thứ mười ba.</p>
    <h5>Dữ kiện tính toán — chưa có luận giải được phát hành</h5>
    <dl>{Object.entries(FACT_LABELS).map(([k, label]) => <div key={k}><dt>{label}</dt><dd>{factText(facts[k])}</dd></div>)}</dl>
    <h5>Tham chiếu Mệnh – Tài – Quan – Phúc</h5>
    <p>Lối đi tới luận giải của từng cung; không suy ra quan hệ nhân quả hay thứ bậc giữa các cung.</p>
    <ul>{(whole.phucTaiQuan?.palaces ?? []).map(p => <li key={p.functionId}>{PALACE_LABELS[p.functionId] ?? p.functionId}: {p.hasReleasedReading ? `${p.evidenceIds.length} luận giải đã phát hành` : 'chưa có luận giải đã phát hành'}
      {go(p.functionId) && <> <button type="button" className="text-button" onClick={go(p.functionId)}>Mở cung</button></>}</li>)}</ul>
    <p>Tài Bạch và Quan Lộc {whole.phucTaiQuan?.taiQuanInMenhTamHop ? 'nằm' : 'không cùng nằm'} trong tam hợp Mệnh; cung đối của Phúc Đức: {PALACE_LABELS[whole.phucTaiQuan?.phucDucOpposite] ?? 'chưa xác định'}. Đây là dữ kiện hình học.</p>
    <details><summary>Tham chiếu liên cung (tam phương và cặp đơn vị bắt buộc)</summary>
      <ul>{(whole.crossPalace ?? []).filter(c => c.tamPhuongEvidence.length || c.pairPeers.length).map(c => <li key={c.functionId}>
        <strong>{PALACE_LABELS[c.functionId] ?? c.functionId}</strong>
        {c.tamPhuongEvidence.length > 0 && <> · tam phương có luận giải tại: {c.tamPhuongEvidence.map(t => PALACE_LABELS[t.functionId] ?? t.functionId).join(', ')}</>}
        {c.pairPeers.map(pp => <span key={pp.evidenceId}> · cặp <Code>{pp.evidenceId.replace(/^unit:/, '')}</Code> ↔ <Code>{pp.peerEvidenceId.replace(/^unit:/, '')}</Code> {pp.peerServed ? `(cùng phát hành, cung ${PALACE_LABELS[pp.peerFunctionId] ?? pp.peerFunctionId})` : '(đơn vị đi cặp chưa được phục vụ)'}</span>)}
      </li>)}</ul>
      <p>Chỉ là tham chiếu; không khẳng định tác động liên cung.</p>
    </details>
    <details><summary>Trạng thái quyết định miền</summary>
      <p>Phương pháp tổng hợp D-4: {domainText(whole.domain?.d4?.status, 'đã có hiệu lực', 'chưa được thông qua')}.</p>
      <p>Độ sáng — mỗi quyết định chỉ có hiệu lực trong phạm vi của nó; trạng thái từng sao xem ở hồ sơ từng cung:</p>
      <ul>
        <li>Cung Mệnh, D-1 <Code>MDC-D1-D6/1#D1</Code>: {domainText(whole.domain?.brightness?.menh?.status, 'có hiệu lực', 'chưa có hiệu lực')}</li>
        <li>Cung Mệnh, Thái Dương ngày/đêm <Code>MDC-D1-D6/1#DN-COMBINED</Code>: {domainText(whole.domain?.brightness?.menhDayNight?.status, 'có hiệu lực', 'chưa có hiệu lực')}</li>
        <li>Các cung ngoài Mệnh <Code>MDC-P2BR/1#P2-BR</Code> (không áp dụng cho Mệnh): {domainText(whole.domain?.brightness?.palaces?.status, 'có hiệu lực', 'chưa có hiệu lực')}</li>
        <li>Thái Dương ngày/đêm chỉ tại Nô Bộc và Tài Bạch <Code>MDC-P2BR/1#P2-BR-DN</Code>: {domainText(whole.domain?.brightness?.palaceDayNight?.status, 'có hiệu lực', 'chưa có hiệu lực')}</li>
        <li>Nhãn nguồn hiển thị D-6 <Code>MDC-P2BR/1#P2-D6-LABELS</Code>: chỉ là nhãn hiển thị, chưa gắn vào giao diện, không có hiệu lực diễn giải.</li>
      </ul>
      <p>Quyết định có hiệu lực không làm điều kiện độ sáng trở thành khớp hay không khớp; kết quả chỉ có trên từng điều kiện của luận giải đã phát hành và áp dụng trên lá số này.</p>
      <p>Quyết định đang có hiệu lực: {(whole.domain?.activeDecisions ?? []).length ? whole.domain.activeDecisions.map(d => <Code key={d}>{d}</Code>) : 'không có'}.</p>
    </details>
  </section>;
}

export function ReleasedSynthesisPanel({ resource, chart, onNavigate }) {
  if (!resource) return null;
  if (resource.state === 'loading') return <p role="status">Đang tổng hợp luận giải đã phát hành…</p>;
  if (resource.state === 'error') return <p role="alert">{PREVIEW_ERROR_TEXT[resource.code] ?? PREVIEW_ERROR_TEXT.EVALUATION_FAILED}</p>;
  if (resource.state === 'refused') return <p role="status">{REFUSAL_TEXT[resource.code] ?? 'Bộ tổng hợp từ chối lá số này; không có kết quả thay thế.'}</p>;
  if (resource.state !== 'ready') return null;
  const s = resource.synthesis, starName = starNamer(chart);
  const evidenceById = new Map(s.palaces.flatMap(p => p.evidence.map(e => [e.evidenceId, e])));
  const byFunction = new Map(s.palaces.map(p => [p.functionId, p]));
  return <section className="v3-preview private-synthesis" aria-label="Tổng hợp luận giải đã phát hành">
    <h4>Hồ sơ mười hai cung</h4>
    <p>Mỗi cung chỉ trích các luận giải đã phát hành và áp dụng cho lá số này, kèm mã đơn vị. Thứ tự nhóm là thứ tự trình bày cố định, không phải mức độ quan trọng. Không có điểm số, xếp hạng hay kết luận cát hung tổng thể.</p>
    {s.palaces.map(p => <PalaceDossier key={p.functionId} palace={p} evidenceById={evidenceById} starName={starName} onNavigate={onNavigate} open={p.functionId === 'menh'} />)}
    <WholeChart whole={s.wholeChart} byFunction={byFunction} onNavigate={onNavigate} />
    <p className="private-synthesis-muted">Mã tổng hợp <Code>{s.synthesisDigest.slice(0, 16)}</Code> · chỉ xem nội bộ, không công bố.</p>
  </section>;
}

export default function InternalReleasedSynthesisInspector({ context, chartId, onNavigate }) {
  const [requested, setRequested] = useState(0);
  const provider = context.synthesisProvider ?? (__V3_REAL_TRANSPORT__ ? fetchPrivatePreview : undefined);
  const selection = requested ? releasedSynthesisSelection(chartId) : null;
  const resource = usePrivatePreviewRequest(selection, { chart: context.chartData, input: context.userInfo }, provider, adaptReleasedSynthesisPreview, requested);
  return <details className="private-synthesis-root"><summary>Tổng hợp luận giải đã phát hành (nội bộ)</summary>
    <p>Chỉ gồm những luận giải đã được phát hành và áp dụng cho lá số này. Phát biểu truyền thống có điều kiện, không phải dự đoán chắc chắn. Cung hay sao chưa có luận giải được ghi rõ là khoảng trống, không thay bằng kiến thức chung.</p>
    <button type="button" disabled={typeof provider !== 'function' || resource?.state === 'loading'} onClick={() => setRequested(n => n + 1)}>
      {requested ? 'Tổng hợp lại' : 'Tổng hợp luận giải đã phát hành'}</button>
    {typeof provider !== 'function' && <p role="status">Chưa kết nối bộ tổng hợp nội bộ.</p>}
    <ReleasedSynthesisPanel resource={resource} chart={context.chartData} onNavigate={onNavigate} />
  </details>;
}
