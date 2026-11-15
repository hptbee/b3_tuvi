/* global __V3_REAL_TRANSPORT__ */
// Private presentation of the M7 temporal evaluation (b3.temporal-evaluation/1). Internal preview only.
// Structure only: candidate positions side by side with their profiles, never one picked; UNRESOLVED stays visible.
// No text is composed from structural fields, and no exact event date is stated.
import { useState } from 'react';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities';
import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import { TEMPORAL_PROFILES } from './temporalRegistry.js';
import { AGE_CONVENTIONS, adaptTemporalEvaluationPreview, fetchPrivatePreview, makeTemporalEvaluationRequest, temporalEvaluationSelection,
  usePrivatePreviewRequest, PREVIEW_ERROR_TEXT } from './privateSynthesisPreview.js';
import './V3InterpretationPanel.css';
import './PrivateSynthesis.css';

const RESOLUTION = { RESOLVED: 'Đã xác định', UNRESOLVED: 'Chưa xác định', NOT_EVALUABLE: 'Chưa thể tính', RESOLVED_PLACEMENT_ONLY: 'Chỉ xác định vị trí' };
const ADOPTION = { OWNER_ADOPTED: 'Đã được thông qua', ENGINE_CONVENTION: 'Quy ước của engine', PROVISIONAL_OPT_IN: 'Quy ước tạm, chỉ dùng khi chọn',
  NOT_ADOPTED: 'Chưa được thông qua (D-7 còn mở)', PROPOSED: 'Đề xuất nghiên cứu, chưa thông qua', BLOCKED: 'Chưa có quy tắc có nguồn — không tính' };
const AGREEMENT = { SINGLE_PROFILE: 'Chỉ một hồ sơ cho vị trí', PROFILES_DISAGREE: 'Các hồ sơ cho vị trí khác nhau — giữ cả hai, không chọn',
  SAME_BRANCH_IDENTITIES_SEPARATE: 'Các hồ sơ trùng vị trí nhưng vẫn là định danh riêng', NONE_PLACED: 'Chưa hồ sơ nào cho vị trí', NOT_APPLICABLE: 'Chưa có phép tính' };
const REASONS = {
  PROFILE_NOT_ADOPTED: 'Hồ sơ tính chưa được thông qua', D7_OPEN: 'Quyết định D-7 (chọn hồ sơ thời hạn) còn mở',
  GENERIC_LUU_NIEN_NOT_IMPLEMENTED: 'Chưa có phép tính lưu niên tổng quát', LUU_NIEN_MENH_ROTATION_NOT_APPLIED: 'Không xoay cung Mệnh theo năm',
  VIEWING_YEAR_MEANING_OPEN: 'Ý nghĩa của năm xem còn để mở', LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN: 'Con trỏ Lưu Thái Tuế không phải lưu niên tổng quát',
  NO_SUPPORTED_CALCULATION: 'Không có phép tính đủ điều kiện', ADOPTED_PROFILES_DISAGREE: 'Các hồ sơ đã thông qua cho vị trí khác nhau',
  TIEU_VAN_CLASSICAL_BLOCKED: 'Tiểu vận cổ điển chưa có quy tắc có nguồn',
  DECADE_TU_HOA_NOT_ADMITTED_BY_TEMPORAL_CONTEXT_V1: 'Tứ Hóa đại vận chưa được hợp đồng ngữ cảnh thời hạn chấp nhận',
  DECADE_BRANCH_INCONSISTENT_WITH_MODERN_CONTEXT: 'Vị trí đại vận không khớp ngữ cảnh hiện đại nên không tính',
  CLASSICAL_PROFILE_DEFINES_NO_DECADE_STEM: 'Hồ sơ cổ điển không định nghĩa can của đại vận', MODERN_PRACTICE_ONLY: 'Chỉ theo thực hành hiện đại',
  ANNUAL_STEM_TU_HOA_NOT_SOURCE_BACKED: 'Tứ Hóa theo can năm xem chưa có nguồn', TU_HOA_KEYED_TO_BIRTH_YEAR_STEM: 'Theo sách ghi, Tứ Hóa an theo can năm sinh',
  NO_WITNESS_GIVES_YEAR_STEM_RULE: 'Chưa bản nguồn nào nêu quy tắc theo can năm xem', TU_HOA_HAN_NO_APPROVED_FORMULA: 'Chưa có công thức Tứ Hóa hạn được duyệt',
  INTERPRETATION_BLOCKED_BRANCH_PLACEMENT_ONLY: 'Chỉ an vị trí, chưa được diễn giải', NO_SOURCE_BACKED_PLACEMENT_RULE: 'Chưa có quy tắc an sao có nguồn',
  ANNUAL_MA_PROPOSAL_UNAVAILABLE: 'Đề xuất an Thiên Mã lưu chưa sẵn sàng',
  DIRECTION_REVIEWER_DISAGREEMENT: 'Người thẩm định không thống nhất về chiều an sao; chiều hiện dùng là quy ước kỹ thuật',
  DECADE_MUTAGEN_PALACE_UNMAPPED: 'Không ánh xạ được Tứ Hóa đại vận vào cung nguyên cục nên không tính',
};
const SIGNALS = { PROFILE_DISAGREEMENT: 'Các hồ sơ cho vị trí khác nhau', PROFILE_POSITION_COINCIDENCE: 'Các hồ sơ trùng vị trí',
  POINTER_OVERLAP: 'Nhiều con trỏ cùng rơi vào một cung', MUTAGEN_STACKING: 'Tứ Hóa nguyên cục và Tứ Hóa đại vận cùng một cung',
  TU_HOA_SCHOOL_TABLE_VARIANT: 'Các bảng Tứ Hóa theo trường phái ghi khác nhau', CALENDAR_UNCERTAINTY: 'Lịch chưa chắc chắn', CALENDAR_CONVENTION_DISCLOSURE: 'Công bố quy ước lịch' };
const DISPOSITIONS = { KEPT_VISIBLE_NO_SELECTION: 'giữ nguyên, không chọn', NO_ALIAS_IDENTITIES_STAY_SEPARATE: 'không gộp định danh',
  STRUCTURAL_COINCIDENCE_NO_NETTING: 'trùng hợp cấu trúc, không bù trừ',
  UNRESOLVED_CANDIDATE_COINCIDENCE_NO_NETTING: 'trùng hợp giữa các vị trí ứng viên chưa xác định, không bù trừ', STRUCTURAL_NO_POLARITY_NETTING: 'chỉ là cấu trúc, không bù trừ cát hung',
  KEPT_VISIBLE_NO_TABLE_CHOSEN: 'giữ nguyên, không chọn bảng', AFFECTED_LAYERS_NOT_PLACED: 'các lớp bị ảnh hưởng không được an vị trí', DISCLOSED_POSITIONS_KEPT: 'đã công bố, vẫn giữ vị trí' };
const TARGETS = { DAI_VAN: 'Đại Vận', TIEU_VAN: 'Tiểu Vận', LUU_THAI_TUE: 'Lưu Thái Tuế', LUU_NIEN: 'Lưu Niên', DAI_VAN_TU_HOA: 'Tứ Hóa đại vận',
  ANNUAL_TU_HOA: 'Tứ Hóa năm', ANNUAL_STARS: 'Sao lưu năm', OVERLAYS: 'Chồng lớp lên nguyên cục', SIGNALS: 'Tín hiệu cấu trúc' };
const GAPS = { NO_RELEASED_TEMPORAL_CLAUSE: 'Chưa có luận giải thời hạn được phát hành.',
  RELEASED_CLAUSE_EVALUATOR_NOT_AUTHORIZED: 'Bộ đánh giá luận giải thời hạn chưa được cấp phép; không hiển thị luận giải.',
  RELEASE_ARTIFACT_UNAVAILABLE: 'Không đọc được dữ liệu phát hành; không hiển thị luận giải.' };
const ANNUAL_STARS = { thien_ma: 'Thiên Mã (lưu)', thien_duc: 'Thiên Đức', nguyet_duc: 'Nguyệt Đức', luu_loc_kinh_da: 'Lưu Lộc, Lưu Kình, Lưu Đà', tang_mon_group: 'Nhóm Tang Môn' };
const SOURCES = { DAI_VAN: 'Đại Vận', TIEU_VAN: 'Tiểu Vận', LUU_THAI_TUE: 'Lưu Thái Tuế', DAI_VAN_TU_HOA: 'Tứ Hóa đại vận' };
const Code = ({ children }) => <code className="private-synthesis-code">{children}</code>;
const Badge = ({ value }) => <span className={`private-synthesis-badge${value === 'UNRESOLVED' ? ' is-unresolved' : value === 'NOT_EVALUABLE' ? ' is-not-evaluable' : ''}`}>
  {RESOLUTION[value] ?? value}{value === 'UNRESOLVED' ? ' · UNRESOLVED' : ''}</span>;
const Reasons = ({ codes }) => codes?.length ? <ul className="private-synthesis-reasons">{codes.map(c => <li key={c}>{REASONS[c] ?? <Code>{c}</Code>}</li>)}</ul> : null;
const starName = id => CONTEXT_STAR_NAMES[id] ?? id;
const profileLabel = id => TEMPORAL_PROFILES.find(p => p.sourceProfileId === id)?.label ?? id;
const sourceLabel = s => SOURCES[s] ?? (s?.startsWith('ANNUAL_STAR:') ? ANNUAL_STARS[s.slice(12)] ?? s : s);

function Candidate({ c, schoolOf, onNavigate }) {
  const m = c.natalFunctionMapping;
  return <li className="private-temporal-candidate">
    <strong>{profileLabel(c.sourceProfileId)}</strong>
    <p>Trường phái: {schoolOf(c.conventionId) ?? 'chưa ghi'} · {ADOPTION[c.profileAdoption] ?? c.profileAdoption}</p>
    <p>{c.physicalBranch ? <>Vị trí tính được: {c.physicalBranch.name}{m ? ` · cung nguyên cục ${PALACE_LABELS[m.functionId] ?? m.functionId}` : ''}</> : 'Chưa có vị trí đủ điều kiện tính.'}
      {c.nominalAge ? ` · tuổi mụ ${c.nominalAge}` : ''}</p>
    {m && typeof onNavigate === 'function' && <button type="button" className="text-button" onClick={() => onNavigate(Number(m.palaceId))}>Mở cung {PALACE_LABELS[m.functionId] ?? m.functionId}</button>}
    <Reasons codes={c.reasonCodes} />
  </li>;
}

export function TemporalEvaluationPanel({ resource, onNavigate }) {
  if (!resource) return null;
  if (resource.state === 'loading') return <p role="status">Đang đánh giá các lớp thời hạn…</p>;
  if (resource.state === 'error') return <p role="alert">{PREVIEW_ERROR_TEXT[resource.code] ?? PREVIEW_ERROR_TEXT.EVALUATION_FAILED}</p>;
  if (resource.state !== 'ready') return null;
  const e = resource.evaluation, v = e.view ?? {};
  const overlayLabel = sig => { const fn = sig.natalFunctionId ?? e.overlays.find(o => o.branchIndex === sig.branchIndex)?.natalFunctionId; return PALACE_LABELS[fn] ?? fn ?? sig.branchIndex; };
  const schoolOf = id => e.conventions.find(c => c.id === id)?.school ?? null;
  const [decade, annual] = [e.transformations.find(t => t.transformationId === 'DAI_VAN_TU_HOA'), e.transformations.find(t => t.transformationId === 'ANNUAL_TU_HOA')];
  return <section className="v3-preview private-synthesis" aria-label="Kết quả đánh giá thời hạn nội bộ">
    <p>Năm âm lịch xem: {v.viewingLunarYear ?? 'chưa xác định'}{v.yearStem && v.yearBranch ? ` (${v.yearStem} ${v.yearBranch})` : ''} · tuổi mụ: {v.nominalAge ?? 'chưa xác định'}.</p>
    <p role="note">Mọi vị trí thời hạn hiện là ứng viên chưa xác định (UNRESOLVED) cho tới khi quyết định D-7 chọn hồ sơ. Chưa có luận giải thời hạn được phát hành. Các vị trí dưới đây là kết quả tính toán theo từng hồ sơ, không phải dự đoán, và không nêu ngày xảy ra sự việc. Không bù trừ cát hung, không chấm điểm.</p>
    <h4>Các lớp thời hạn</h4>
    {e.layers.map(layer => <article key={layer.layerId} className="v3-preview-unit" aria-label={layer.nameVi}>
      <h5>{layer.nameVi} <Badge value={layer.resolution} /></h5>
      <p>{AGREEMENT[layer.agreement] ?? layer.agreement}</p>
      <Reasons codes={layer.reasonCodes} />
      {layer.candidates.length > 0 && <ul className="private-temporal-candidates">{layer.candidates.map(c => <Candidate key={c.contextId} c={c} schoolOf={schoolOf} onNavigate={onNavigate} />)}</ul>}
    </article>)}
    <h4>Tứ Hóa theo thời hạn</h4>
    {decade && <article className="v3-preview-unit" aria-label="Tứ Hóa đại vận"><h5>Tứ Hóa đại vận <Badge value={decade.resolution} /></h5>
      <p>Trường phái: {decade.school} · {ADOPTION[decade.profileAdoption] ?? decade.profileAdoption}. Hồ sơ cổ điển: {REASONS[decade.classical?.reasonCodes?.[0]] ?? 'không định nghĩa'}.</p>
      {decade.heavenlyStem && <p>Can đại vận (hiện đại): {decade.heavenlyStem}</p>}
      {decade.mutagens.length > 0 && <ul>{decade.mutagens.map(m => <li key={m.mutagenId}>{starName(m.mutagenId)} theo {starName(m.sourceStarId)} — cung nguyên cục {PALACE_LABELS[m.functionId] ?? m.functionId}</li>)}</ul>}
      <Reasons codes={decade.reasonCodes} /></article>}
    {annual && <article className="v3-preview-unit" aria-label="Tứ Hóa năm"><h5>Tứ Hóa năm <Badge value={annual.resolution} /></h5>
      <p>{annual.school}</p><Reasons codes={annual.reasonCodes} /></article>}
    {[decade, annual].filter(t => t?.tableVariance?.disagreements?.length).map(t => <details key={t.transformationId}>
      <summary>Bảng Tứ Hóa theo trường phái — can {t.tableVariance.stem} (chỉ ghi nguồn, không chọn bảng)</summary>
      <ul>{t.tableVariance.disagreements.map(d => <li key={d.slot}>{starName(d.slot)}: {d.readings.map(r => `${r.tableId}: ${r.starId ? starName(r.starId) : 'không ghi'}`).join(' · ')}</li>)}</ul>
    </details>)}
    <h4>Sao lưu năm</h4>
    <ul>{e.annualStars.map(s => <li key={s.annualStarId}><strong>{ANNUAL_STARS[s.annualStarId] ?? s.annualStarId}</strong> <Badge value={s.resolution} />
      {Number.isInteger(s.branchIndex) && <> · vị trí tính được tại cung nguyên cục {PALACE_LABELS[s.natalFunctionId] ?? s.natalFunctionId}</>}
      {' '}· {ADOPTION[s.profileAdoption] ?? s.profileAdoption}{s.school ? ` · ${s.school}` : ''}<Reasons codes={s.reasonCodes} /></li>)}</ul>
    <h4>Chồng lớp lên cung nguyên cục</h4>
    <p>Mỗi cung được một hay nhiều con trỏ thời hạn chỉ tới. Quan hệ hình học, không phải tọa thủ; luận giải nguyên cục không được gán lại thành luận giải thời hạn.</p>
    {e.overlays.length ? e.overlays.map(o => <details key={o.branchIndex} className="private-synthesis-palace">
      <summary><strong>{PALACE_LABELS[o.natalFunctionId] ?? o.natalFunctionId ?? 'Chưa xác định'}</strong> · {o.branchName}
        {o.isMenh ? <span className="private-synthesis-badge">Mệnh</span> : null}{o.isThan ? <span className="private-synthesis-badge">Thân</span> : null}
        {' '}· {o.pointers.map(p => sourceLabel(p.source)).filter((x, i, a) => a.indexOf(x) === i).join(', ')}</summary>
      <div className="private-synthesis-body">
        <ul>{o.pointers.map((p, i) => <li key={i}>{sourceLabel(p.source)} — {p.source === 'DAI_VAN_TU_HOA' ? starName(p.ref) : p.source?.startsWith('ANNUAL_STAR:') ? (ANNUAL_STARS[p.source.slice(12)] ?? p.source) : profileLabel(p.sourceProfileId)} · {ADOPTION[p.profileAdoption] ?? p.profileAdoption} <Badge value={p.resolution} /></li>)}</ul>
        {o.natalStars?.length > 0 && <p>Sao nguyên cục: {o.natalStars.map(s => starName(s.starId)).join(', ')}</p>}
        {o.natalMutagens?.length > 0 && <p>Tứ Hóa nguyên cục: {o.natalMutagens.map(m => `${starName(m.mutagenId)}${m.sourceStarId ? ` (${starName(m.sourceStarId)})` : ''}`).join(', ')}</p>}
        {o.natalFormations?.length > 0 && <p>Cách cục nguyên cục liên quan: {o.natalFormations.map(f => `${f.name ?? f.formationId} (${f.status})`).join(', ')} — chưa có luận giải.</p>}
        {typeof onNavigate === 'function' && o.palaceId && <button type="button" className="text-button" onClick={() => onNavigate(Number(o.palaceId))}>Mở cung nguyên cục</button>}
      </div>
    </details>) : <p>Không có con trỏ nào cho vị trí tính được.</p>}
    <h4>Tín hiệu cấu trúc</h4>
    {e.signals.length ? <ul>{e.signals.map((s, i) => <li key={i}>{SIGNALS[s.kind] ?? s.kind}{s.layerId ? ` — ${TARGETS[s.layerId] ?? s.layerId}` : ''}
      {Number.isInteger(s.branchIndex) ? ` — cung ${overlayLabel(s)}` : ''}
      {' '}({DISPOSITIONS[s.disposition] ?? s.disposition}){s.resolution && <> <Badge value={s.resolution} /></>}
      {Array.isArray(s.provenance) && s.provenance.length > 0 && <ul className="private-synthesis-reasons">{s.provenance.map(x => <li key={x.source}>
        {sourceLabel(x.source)}: <Badge value={x.resolution} /> · {(x.profileAdoption ?? []).map(a => ADOPTION[a] ?? a).join(', ')}</li>)}</ul>}</li>)}</ul> : <p>Không có tín hiệu cấu trúc.</p>}
    <h4>Khoảng trống luận giải thời hạn</h4>
    <ul>{e.prose.gaps.map(g => <li key={g.target}>{TARGETS[g.target] ?? g.target}: {GAPS[g.gapCode] ?? GAPS.NO_RELEASED_TEMPORAL_CLAUSE}
      {g.candidateClauses?.length > 0 && <> Ứng viên nghiên cứu: {g.candidateClauses.map(c => <Code key={c.candidateId}>{`${c.candidateId} · ${c.publicationReadiness}`}</Code>)}</>}</li>)}</ul>
    <details><summary>Danh mục quy ước và trạng thái thông qua</summary>
      <ul>{e.conventions.map(c => <li key={c.id}><Code>{c.id}</Code> — {ADOPTION[c.adoption] ?? c.adoption}{c.school ? ` · ${c.school}` : ''}</li>)}</ul></details>
    <p className="private-synthesis-muted">Mã đánh giá <Code>{e.evaluationId.slice(20, 36)}</Code> · chỉ xem nội bộ, không công bố.</p>
  </section>;
}

const EMPTY = { date: '', ageConvention: 'lunar_year_difference_plus_one', age: '' };
export default function InternalTemporalEvaluationInspector({ context, chartId, onNavigate }) {
  // Draft and result live in component memory only; nothing is written to storage.
  const [draft, setDraft] = useState(EMPTY), [selection, setSelection] = useState(null), [error, setError] = useState(null);
  const provider = context.temporalEvaluationProvider ?? (__V3_REAL_TRANSPORT__ ? fetchPrivatePreview : undefined);
  const owned = selection?.chartId === chartId ? selection : null;
  const resource = usePrivatePreviewRequest(owned, { chart: context.chartData, input: context.userInfo }, provider, adaptTemporalEvaluationPreview);
  const edit = (key, value) => { setDraft(d => ({ ...d, [key]: value })); setSelection(null); setError(null); };
  const submit = event => {
    event.preventDefault();
    const request = makeTemporalEvaluationRequest(draft.date, draft.ageConvention, draft.age);
    if (!request) { setError('Chọn ngày xem trong khoảng 1960–2199 và, nếu tự nhập, tuổi mụ từ 1 đến 125.'); return; }
    setSelection(temporalEvaluationSelection(chartId, request));
  };
  return <details className="private-synthesis-root"><summary>Đánh giá thời hạn nội bộ</summary>
    <p>Gộp các lớp Đại Vận, Tiểu Vận, Lưu Thái Tuế và Lưu Niên cho một ngày xem do bạn chọn. Lịch B3 Việt Nam UTC+7, đổi năm tại Tết. Không chọn hộ ngày xem.</p>
    <form onSubmit={submit} className="private-temporal-form">
      <label>Ngày xem<input type="date" min="1960-01-01" max="2199-12-31" value={draft.date} onChange={e => edit('date', e.target.value)} /></label>
      <label>Cách tính tuổi mụ<select value={draft.ageConvention} onChange={e => edit('ageConvention', e.target.value)}>
        {AGE_CONVENTIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      {draft.ageConvention === 'caller_supplied_nominal_age' && <label>Tuổi mụ<input type="number" min="1" max="125" step="1" value={draft.age} onChange={e => edit('age', e.target.value)} /></label>}
      <button type="submit" disabled={typeof provider !== 'function' || !draft.date}>Đánh giá thời hạn</button>
    </form>
    {typeof provider !== 'function' && <p role="status">Chưa kết nối bộ đánh giá thời hạn nội bộ.</p>}
    {error && <p role="alert">{error}</p>}
    {owned && <TemporalEvaluationPanel resource={resource} onNavigate={onNavigate} />}
  </details>;
}
