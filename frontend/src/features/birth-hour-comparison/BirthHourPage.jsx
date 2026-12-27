import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { API_BASE } from '../../apiBase';
import { BIRTH_RANGE_TEXT, validateBirthInput } from '../../tuvi/birthInput';
import { formationPeerDedupeKey, isCalendarBoundaryUncertain } from '../../tuvi/readingLayers';
import { loadChartReadings } from '../../tuvi/useChartReadings';
import { PALACE_LABELS } from '../../components/structuredAnalysisContract.js';
import CalendarNotice from '../../components/CalendarNotice';
import ChartScroll from '../../components/ChartScroll';
import { BIRTH_HOURS, buildScenarios, clockLabel, validateComparisonBirth } from './hours.mjs';
import { createChartGeneration } from './generation.mjs';
import { BRANCH_NAMES, PALACE_FUNCTIONS, compareCharts } from './structure.mjs';
import { downloadComparisonJson } from './export.mjs';
import './birth-hour.css';

const ComparisonDetails = lazy(() => import('./ComparisonDetails.jsx'));
const TuViChart = lazy(() => import('../../components/TuViChart'));
const EMPTY_BIRTH = { day: '', month: '', year: '', gender: '' };
const LA_SO_QUERY_KEYS = Object.freeze(['day', 'month', 'year', 'hour', 'gender']);
const UNCERTAIN_RELEASED_RESOURCE = Object.freeze({ status: 'available', availability: 'not_evaluable', palaces: Object.freeze([]) });
const MODES = [['all', 'Chưa biết giờ sinh'], ['range', 'Nhớ khoảng giờ'], ['specific', 'Có vài giờ nghi ngờ']];
const LIMIT = 4;
const numberInput = (value) => value === '' ? '' : Number(value);
const display = (value) => value == null || value === '' ? 'Chưa có dữ liệu' : String(value);
const branch = (id) => BRANCH_NAMES[id] ?? 'Chưa có dữ liệu';
const major = (names) => names == null ? 'Chưa có dữ liệu' : names.join(', ') || 'Vô Chính Diệu';

function scenarioInputHour(scenario) {
  return Array.isArray(scenario?.selectedClockHours) && scenario.selectedClockHours[0] === 23
    ? 23
    : scenario?.calculationHour;
}

// SEC-07: Strict allowlist of birth-date/hour/gender fields only — never name or notes PII.
export function buildLaSoHref(birth, scenario) {
  const hour = scenarioInputHour(scenario);
  const allowlisted = {
    day: birth?.day,
    month: birth?.month,
    year: birth?.year,
    hour,
    gender: birth?.gender,
  };
  if (validateBirthInput({ ...allowlisted, name: '' })) return null;
  const params = new URLSearchParams();
  for (const key of LA_SO_QUERY_KEYS) {
    params.set(key, String(allowlisted[key]));
  }
  return `/la-so?${params.toString()}`;
}

function previewCacheKey(birth, scenario) {
  const hour = scenarioInputHour(scenario);
  return `${birth?.day}:${birth?.month}:${birth?.year}:${hour}:${birth?.gender}`;
}

function summarizeV3Preview(resource) {
  if (!resource || resource.status === 'loading') return { kind: 'loading', text: 'Đang tải tóm tắt luận giải đã phát hành…' };
  if (resource.status !== 'available') return { kind: 'error', text: 'Chưa tải được tóm tắt luận giải đã phát hành.' };
  const palaces = Array.isArray(resource.palaces) ? resource.palaces : [];
  const hasAnyReadings = palaces.some((p) => (p.readings ?? []).length > 0);
  if (resource.availability === 'not_evaluable' && !hasAnyReadings) {
    return { kind: 'not_evaluable', text: 'Luận giải đã phát hành: Chưa đủ dữ liệu chắc chắn để đánh giá.' };
  }
  let totalItems = 0;
  let hasNotEvaluable = false;
  const palaceNames = [];
  for (const p of palaces) {
    const sup = p.supportingSummary || null;
    if ((sup?.notEvaluableCount ?? 0) > 0) hasNotEvaluable = true;
    const supStarIds = new Set((sup?.stars || []).map((s) => s.starId));
    const seenFormations = new Set();
    let count = 0;
    for (const r of p.readings || []) {
      if (r.availability === 'not_evaluable') hasNotEvaluable = true;
      if (r.availability !== 'released') continue;
      for (const it of r.interpretations || []) {
        if (it.regime === 'formation_peer') {
          const key = formationPeerDedupeKey(p.palaceId, it, `${it.starId}:${count}`);
          if (seenFormations.has(key)) continue;
          seenFormations.add(key);
          count += 1;
        } else if (!supStarIds.has(it.starId)) {
          count += 1;
        }
      }
    }
    const palaceTotal = count + (sup?.releasedCount ?? 0);
    if (palaceTotal > 0) {
      totalItems += palaceTotal;
      if (Object.hasOwn(PALACE_LABELS, p.palaceId)) palaceNames.push(PALACE_LABELS[p.palaceId]);
    }
  }
  if (totalItems === 0 && hasNotEvaluable) {
    return { kind: 'not_evaluable', text: 'Luận giải đã phát hành: Chưa đủ dữ liệu chắc chắn để đánh giá.' };
  }
  if (totalItems === 0) {
    return { kind: 'empty', text: 'Luận giải đã phát hành: Chưa có mục khớp điều kiện áp dụng.' };
  }
  const palaceList = palaceNames.slice(0, 4).join(', ') + (palaceNames.length > 4 ? ` và ${palaceNames.length - 4} cung khác` : '');
  return {
    kind: 'released',
    text: `Luận giải đã phát hành: ${totalItems} mục tại ${palaceNames.length} cung${palaceList ? ` (${palaceList})` : ''}.`,
  };
}

// Intentionally conservative for CalendarNotice disclosure: warn whenever hour 23 falls in the scenario.
// Request/CTA hour selection uses scenarioInputHour (strictly preserving explicit leading late-Tý ranges).
function noticeBirthFor(scenario, birth) {
  const isLateTy = Array.isArray(scenario?.selectedClockHours)
    ? scenario.selectedClockHours.includes(23)
    : scenario?.id === 'ty';
  return isLateTy ? { hour: 23 } : { hour: birth?.hour };
}

function BirthHourForm({ birth, changeBirth, mode, setMode, range, setRange, specific, setSpecific, onSubmit, error, formError, busy, cancel }) {
  return <form className="bh-form bh-panel" aria-labelledby="bh-input-title" onSubmit={onSubmit} noValidate>
    <h2 id="bh-input-title">Thông tin để lập lá số</h2>
    <div className="bh-birth-fields">
      <fieldset aria-describedby="bh-date-hint"><legend>Ngày sinh dương lịch</legend>
        <div className="bh-date-fields">
          {[['day', 'Ngày', 1, 31], ['month', 'Tháng', 1, 12], ['year', 'Năm', 1960, 2199]].map(([key, name, min, max]) =>
            <label key={key}>{name}<input type="number" inputMode="numeric" min={min} max={max} placeholder={name}
              aria-invalid={error?.field === key || undefined} value={birth[key]} onChange={e => changeBirth(key, numberInput(e.target.value))} /></label>)}
        </div>
      </fieldset>
      <label><span id="bh-gender-label">Giới tính</span><select aria-labelledby="bh-gender-label" aria-invalid={error?.field === 'gender' || undefined}
        value={birth.gender} onChange={e => changeBirth('gender', numberInput(e.target.value))}>
        <option value="">Chưa chọn</option><option value="1">Nam</option><option value="-1">Nữ</option>
      </select></label>
    </div>
    <p className="bh-hint" id="bh-date-hint">{BIRTH_RANGE_TEXT} · Giờ Việt Nam (UTC+7)</p>
    <fieldset><legend>Bạn nhớ giờ sinh đến mức nào?</legend>
      <div className="bh-mode-options">{MODES.map(([id, label]) => <label key={id}>
        <input type="radio" name="birth-hour-mode" value={id} checked={mode === id} onChange={() => setMode(id)} /><span>{label}</span>
      </label>)}</div>
    </fieldset>
    {mode === 'range' && <fieldset className="bh-mode-detail" aria-describedby="bh-range-hint"><legend>Khoảng giờ đồng hồ</legend>
      <div className="bh-range-fields">{[['start', 'Từ giờ'], ['end', 'Đến hết giờ']].map(([id, label]) => <label key={id}>{label}
        <select value={range[id]} onChange={e => setRange({ ...range, [id]: Number(e.target.value) })}>
          {Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{clockLabel(hour)}</option>)}
        </select></label>)}</div>
      <p className="bh-hint" id="bh-range-hint">Khoảng có thể qua nửa đêm. Nếu bạn không chắc ngày sinh ở hai phía nửa đêm, hãy đối chiếu từng ngày riêng.</p>
    </fieldset>}
    {mode === 'specific' && <fieldset className="bh-mode-detail"><legend>Chọn ít nhất hai khung giờ</legend>
      <div className="bh-specific">{BIRTH_HOURS.map(item => <label key={item.id}>
        <input type="checkbox" checked={specific.includes(item.id)} onChange={e => setSpecific(e.target.checked
          ? [...specific, item.id] : specific.filter(id => id !== item.id))} />
        <span>{item.label} <small>{item.range}</small></span>
      </label>)}</div>
    </fieldset>}
    <p className="bh-hint">23:00 và 00:00 cùng thuộc giờ Tý. Mỗi lần lập dùng đúng ngày dương lịch đã nhập.</p>
    {error && <p className="bh-error" role="alert" tabIndex={-1} ref={formError}>{error.message}</p>}
    <div className="bh-actions">
      <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Đang lập lá số…' : 'Lập lá số theo giờ sinh'} <span aria-hidden="true">→</span></button>
      {busy && <button className="secondary-button" type="button" onClick={cancel}>Dừng lập</button>}
    </div>
  </form>;
}

function Facts({ facts }) {
  return <dl className="bh-facts">
    <div><dt>Cung Mệnh</dt><dd>{branch(facts.menhBranch)}</dd></div>
    <div><dt>Cung Thân</dt><dd>{branch(facts.thanBranch)}</dd></div>
    <div><dt>Thân cư</dt><dd>{display(PALACE_FUNCTIONS.find(item => item.id === facts.thanFunction)?.label)}</dd></div>
    <div><dt>Ngũ hành Cục</dt><dd>{display(facts.cuc)}</dd></div>
    <div><dt>Bản Mệnh</dt><dd>{display(facts.banMenh)}</dd></div>
    <div><dt>Mệnh – Cục</dt><dd>{display(facts.menhCuc)}</dd></div>
    <div><dt>Âm Dương</dt><dd>{[facts.amDuong, facts.thuanLy].filter(Boolean).join(' · ') || 'Chưa có dữ liệu'}</dd></div>
    <div><dt>Tuần / Triệt</dt><dd>{[facts.tuanBranches, facts.trietBranches].map(ids => Array.isArray(ids) ? ids.map(branch).join(', ') || '—' : 'Chưa rõ').join(' / ')}</dd></div>
    <div className="bh-major"><dt>Chính Tinh tại Mệnh</dt><dd>{major(facts.menhMajor)}</dd></div>
    <div><dt>Quan Lộc</dt><dd>{major(facts.careerMajor)}</dd></div>
    <div><dt>Tài Bạch</dt><dd>{major(facts.wealthMajor)}</dd></div>
    <div><dt>Phu Thê</dt><dd>{major(facts.spouseMajor)}</dd></div>
  </dl>;
}

function CandidateCard({ scenario, item, selected, full, excluded, busy, pin, note, preferred, previewResource, actions }) {
  const ready = item?.status === 'success';
  const title = 'Giờ ' + scenario.label;
  const noticeBirth = noticeBirthFor(scenario, item?.birth);
  const calendarUncertain = ready && isCalendarBoundaryUncertain(item.chart);
  const showNotice = ready && (
    calendarUncertain
    || item.chart?.lunarInfo?.isLeapMonth === true
    || noticeBirth.hour === 23
  );
  const laSoHref = ready ? buildLaSoHref(item.birth, scenario) : null;
  const preview = selected && ready
    ? (calendarUncertain
      ? { kind: 'not_evaluable', text: 'Luận giải đã phát hành: Chưa đủ dữ liệu chắc chắn để đánh giá (sát ranh giới lịch).' }
      : summarizeV3Preview(previewResource))
    : null;
  return <article className="bh-candidate bh-panel" data-selected={selected || undefined} aria-label={title}>
    <div className="bh-candidate-heading"><div><h3>{title}</h3><p>{scenario.selectedRange ?? scenario.range}</p></div>
      {pin && <span className="bh-tag">Đã ghim</span>}
      {preferred && <span className="bh-tag">Ưu tiên</span>}
      {selected && <span className="bh-tag">Đang đối chiếu</span>}
    </div>
    {excluded ? <button className="secondary-button" type="button" onClick={actions.exclude}>Khôi phục {title}</button>
      : ready ? <>
        <Facts facts={item.normalized.facts} />
        {showNotice &&
          <CalendarNotice calendar={item.chart.calendar} lunarInfo={item.chart.lunarInfo} birthInfo={noticeBirth} />}
        {preview && <p className="bh-v3-preview" data-preview-status={preview.kind} role="status" aria-live="polite">{preview.text}</p>}
        <div className="bh-card-actions">
          <label className="bh-select"><input type="checkbox" checked={selected} disabled={full && !selected}
            onChange={actions.select} aria-label={'Đối chiếu ' + title} /> Đối chiếu</label>
          <button type="button" className="secondary-button" aria-pressed={pin} onClick={actions.pin} aria-label={'Ghim ' + title}>Ghim</button>
          <button type="button" className="secondary-button" onClick={actions.open} aria-label={'Mở lá số ' + title}>Mở lá số</button>
          {laSoHref && <Link className="secondary-button" to={laSoHref} aria-label={'Đọc luận giải đầy đủ ' + title}>Đọc luận giải đầy đủ</Link>}
        </div>
        <details className="bh-candidate-options"><summary>Ghi chú và lựa chọn</summary>
          <label>Ghi chú riêng cho {title}<textarea rows={3} maxLength={2000} value={note} onChange={e => actions.note(e.target.value)} /></label>
          <div className="bh-actions">
            {note && <button type="button" className="secondary-button" onClick={() => actions.note('')}>Xóa ghi chú</button>}
            <button type="button" className="secondary-button" aria-pressed={preferred} onClick={actions.prefer}>{preferred ? 'Bỏ ưu tiên' : 'Đặt làm ưu tiên'}</button>
            <button type="button" className="secondary-button" onClick={actions.exclude}>Loại khỏi danh sách</button>
          </div>
        </details>
      </> : item?.status === 'error' ? <>
        <p className="bh-error">{item.message}</p><button className="secondary-button" type="button" disabled={busy} onClick={actions.retry}>Thử lại {title}</button>
      </> : <p className="bh-hint">{item?.status === 'cancelled' ? 'Đã dừng' : 'Đang chờ lập lá số'}</p>}
  </article>;
}

function PrintableComparison({ document }) {
  if (!document) return null;
  return <section className="bh-print" aria-label="Bản in đối chiếu giờ sinh">
    <h1>So sánh giờ sinh</h1>
    <p>Đối chiếu cấu trúc lá số Tử Vi · Lịch V4 · Giờ Việt Nam (UTC+7)</p>
    <p>Ngày in {new Date().toLocaleDateString('vi-VN')} · Chưa kèm luận giải đã duyệt</p>
    <p>{document.birth.day}/{document.birth.month}/{document.birth.year} · {document.birth.gender === 1 ? 'Nam' : 'Nữ'}</p>
    {document.rows.map(item => {
      const noticeBirth = noticeBirthFor(item.scenario, item.birth);
      const showNotice = item.normalized.facts.calendarCertainty !== 'COMPUTED'
        || item.chart?.lunarInfo?.isLeapMonth === true
        || noticeBirth.hour === 23;
      return <article key={item.id}>
        <h2>Giờ {item.label} · {item.scenario.selectedRange ?? item.scenario.range}</h2>
        {showNotice && <CalendarNotice calendar={item.chart.calendar} lunarInfo={item.chart.lunarInfo} birthInfo={noticeBirth} />}
        <Facts facts={item.normalized.facts} />
        {document.includeNotes && document.notes[item.id] && <p className="bh-print-note">Ghi chú riêng · {document.notes[item.id]}</p>}
      </article>;
    })}
    <h2>Điểm giống và khác</h2>
    {document.summary.length ? <ul>{document.summary.map(item => <li key={item.id}>{item.text}</li>)}</ul> : <p>Chưa có khác biệt được xác nhận.</p>}
  </section>;
}

export default function BirthHourPage({ prefill, onResetPrefill }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [birth, setBirth] = useState(() => {
    return Object.fromEntries(Object.keys(EMPTY_BIRTH).map(key => [key, Number.isInteger(prefill?.[key]) ? prefill[key] : '']));
  });
  const [mode, setMode] = useState('all');
  const [range, setRange] = useState({ start: 21, end: 2 });
  const [specific, setSpecific] = useState([]);
  const [scenarios, setScenarios] = useState([]);
  const [items, setItems] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState([]);
  const [pins, setPins] = useState([]);
  const [excluded, setExcluded] = useState([]);
  const [notes, setNotes] = useState({});
  const [preference, setPreference] = useState(null);
  const [includeNotes, setIncludeNotes] = useState(false);
  const [changedOnly, setChangedOnly] = useState(false);
  const [v3Previews, setV3Previews] = useState({});
  const v3CacheRef = useRef(new Map());
  const v3InFlightRef = useRef(new Map());
  const v3AttemptedActiveKeysRef = useRef(new Set());
  const v3TargetsRef = useRef([]);
  const [generation] = useState(() => createChartGeneration({ apiBase: API_BASE }));
  const controllerRef = useRef(null);
  const heading = useRef(null);
  const comparisonHeading = useRef(null);
  const chartOpener = useRef(null);
  const wasViewingChart = useRef(false);
  const formError = useRef(null);
  const openId = location.hash.startsWith('#gio-') ? location.hash.slice(5) : null;
  const openItem = openId && items[openId]?.status === 'success' ? items[openId] : null;

  useEffect(() => () => {
    controllerRef.current?.abort();
    for (const entry of v3InFlightRef.current.values()) entry.controller.abort();
    v3InFlightRef.current.clear();
  }, []);
  const viewingChart = Boolean(openItem);
  useEffect(() => {
    if (!viewingChart && wasViewingChart.current) {
      const returnTarget = chartOpener.current?.isConnected ? chartOpener.current : comparisonHeading.current;
      returnTarget?.focus();
    } else {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    wasViewingChart.current = viewingChart;
  }, [viewingChart]);
  useEffect(() => { if (error) formError.current?.focus(); }, [error]);

  const chosen = useMemo(() => selected.flatMap(id => {
    const item = items[id];
    return item?.status === 'success' ? [{ ...item, id, label: item.scenario.label }] : [];
  }), [selected, items]);
  const v3Targets = useMemo(() => chosen.slice(0, LIMIT), [chosen]);
  const v3TargetKeysSig = v3Targets.map(c => previewCacheKey(c.birth, c.scenario)).join('|');
  useEffect(() => {
    v3TargetsRef.current = v3Targets;
  }, [v3Targets]);
  useEffect(() => {
    const targets = v3TargetsRef.current;
    const activeKeys = new Set(targets.map(c => previewCacheKey(c.birth, c.scenario)));
    for (const [key, entry] of v3InFlightRef.current.entries()) {
      if (!activeKeys.has(key)) {
        entry.controller.abort();
        v3InFlightRef.current.delete(key);
      }
    }
    for (const key of v3AttemptedActiveKeysRef.current) {
      if (!activeKeys.has(key)) v3AttemptedActiveKeysRef.current.delete(key);
    }
    if (!targets.length) return;
    for (const candidate of targets) {
      const key = previewCacheKey(candidate.birth, candidate.scenario);
      if (v3CacheRef.current.has(key)) {
        const cached = v3CacheRef.current.get(key);
        setV3Previews(prev => prev[key] === cached ? prev : { ...prev, [key]: cached });
        continue;
      }
      if (isCalendarBoundaryUncertain(candidate.chart)) {
        v3CacheRef.current.set(key, UNCERTAIN_RELEASED_RESOURCE);
        setV3Previews(prev => prev[key] === UNCERTAIN_RELEASED_RESOURCE ? prev : { ...prev, [key]: UNCERTAIN_RELEASED_RESOURCE });
        continue;
      }
      if (v3InFlightRef.current.has(key) || v3AttemptedActiveKeysRef.current.has(key)) continue;
      const allowlisted = {
        day: candidate.birth?.day,
        month: candidate.birth?.month,
        year: candidate.birth?.year,
        hour: scenarioInputHour(candidate.scenario),
        gender: candidate.birth?.gender,
      };
      if (validateBirthInput({ ...allowlisted, name: '' })) continue;
      v3AttemptedActiveKeysRef.current.add(key);
      const controller = new AbortController();
      setV3Previews(prev => prev[key]?.status === 'loading' ? prev : { ...prev, [key]: { status: 'loading' } });
      const promise = loadChartReadings(allowlisted, { signal: controller.signal });
      const entry = { controller, promise };
      v3InFlightRef.current.set(key, entry);
      promise.then(result => {
        if (v3InFlightRef.current.get(key) === entry) v3InFlightRef.current.delete(key);
        if (controller.signal.aborted) return;
        // Cache only validated 'available' responses; transient 'unavailable' failures must remain retryable.
        if (result?.status === 'available') {
          v3CacheRef.current.set(key, result);
        }
        setV3Previews(prev => ({ ...prev, [key]: result }));
      }).catch(() => {
        if (v3InFlightRef.current.get(key) === entry) v3InFlightRef.current.delete(key);
        if (controller.signal.aborted) return;
        setV3Previews(prev => ({ ...prev, [key]: { status: 'unavailable' } }));
      });
    }
  }, [v3TargetKeysSig]);
  const comparison = useMemo(() => chosen.length >= 2 ? compareCharts(chosen.map(item =>
    ({ id: item.id, label: item.label, chart: item.normalized }))) : null, [chosen]);
  const completed = scenarios.filter(item => items[item.id]?.status === 'success').length;
  const failed = scenarios.filter(item => items[item.id]?.status === 'error').length;
  const activeCandidates = useMemo(() => [...scenarios].sort((left, right) =>
    Number(excluded.includes(left.id)) - Number(excluded.includes(right.id)) ||
    Number(pins.includes(right.id)) - Number(pins.includes(left.id))), [excluded, pins, scenarios]);

  function cancel() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setBusy(false);
    setItems(previous => Object.fromEntries(Object.entries(previous).map(([id, item]) =>
      [id, item.status === 'pending' ? { ...item, status: 'cancelled' } : item])));
  }

  function clearResults(nextBirth) {
    cancel();
    if (nextBirth) setBirth(nextBirth);
    setScenarios([]);
    setItems({});
    setSelected([]);
    setPins([]);
    setExcluded([]);
    setNotes({});
    setPreference(null);
    setIncludeNotes(false);
    setChangedOnly(false);
    for (const entry of v3InFlightRef.current.values()) entry.controller.abort();
    v3InFlightRef.current.clear();
    v3AttemptedActiveKeysRef.current.clear();
    v3CacheRef.current.clear();
    setV3Previews({});
    setError(null);
  }

  function resetSession() {
    clearResults(EMPTY_BIRTH);
    generation.clear();
    onResetPrefill?.();
    setMode('all');
    setRange({ start: 21, end: 2 });
    setSpecific([]);
    heading.current?.focus();
    window.scrollTo(0, 0);
  }

  async function run(targets, allScenarios = scenarios) {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setBusy(true);
    setScenarios(allScenarios);
    setItems(previous => {
      const retry = new Set(targets.map(item => item.id));
      return Object.fromEntries(allScenarios.map(scenario => [scenario.id, retry.has(scenario.id)
        ? { scenario, status: 'pending' } : previous[scenario.id]]).filter(([, item]) => item));
    });
    try {
      await generation.generate(birth, targets, { signal: controller.signal, onResult: result => {
        if (controllerRef.current !== controller || controller.signal.aborted) return;
        setItems(previous => ({ ...previous, [result.scenario.id]: { ...result,
          birth: { ...birth, hour: scenarioInputHour(result.scenario), name: '' } } }));
      } });
    } catch {
      if (controllerRef.current === controller && !controller.signal.aborted) {
        setItems(previous => Object.fromEntries(Object.entries(previous).map(([id, item]) =>
          [id, item.status === 'pending' ? { ...item, status: 'error', message: 'Chưa thể lập lá số. Vui lòng thử lại.' } : item])));
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setBusy(false);
      }
    }
  }

  function submit(event) {
    event.preventDefault();
    if (controllerRef.current) return;
    const issue = validateComparisonBirth(birth);
    if (issue) { setError(issue); return; }
    try {
      const next = buildScenarios({ mode, ...range, selected: specific });
      const valid = new Set(next.map(item => item.id));
      setSelected(old => old.filter(id => valid.has(id)));
      setError(null);
      void run(next, next);
    } catch (failure) {
      setError({ message: failure.message });
    }
  }

  function toggle(setter, id, max = Infinity) {
    setter(current => current.includes(id) ? current.filter(key => key !== id) : current.length < max ? [...current, id] : current);
  }

  function openChart(id, event) {
    chartOpener.current = event.currentTarget;
    navigate({ pathname: location.pathname, hash: 'gio-' + id }, { state: { comparisonChart: true } });
  }

  function backToComparison() {
    if (location.state?.comparisonChart) navigate(-1);
    else navigate(location.pathname, { replace: true });
  }

  function changeOptions(setter, value) {
    if (busy) cancel();
    setter(value);
    setError(null);
  }

  const openLaSoHref = openItem ? buildLaSoHref(openItem.birth, openItem.scenario) : null;
  const openPreviewKey = openItem ? previewCacheKey(openItem.birth, openItem.scenario) : null;
  const openPreviewResource = openItem
    ? (isCalendarBoundaryUncertain(openItem.chart)
      ? UNCERTAIN_RELEASED_RESOURCE
      : (v3Previews[openPreviewKey]?.status === 'available' ? v3Previews[openPreviewKey] : null))
    : null;
  return <div className="birth-hours">{openItem && <section className="bh-full-chart">
    <div className="bh-actions">
      <button className="secondary-button" type="button" onClick={backToComparison}>← Về so sánh giờ sinh</button>
      {openLaSoHref && <Link className="secondary-button" to={openLaSoHref}>Đọc luận giải đầy đủ giờ {openItem.scenario.label}</Link>}
    </div>
    <h1 tabIndex={-1} ref={heading}>Lá số giờ {openItem.scenario.label}</h1>
    <p>{openItem.scenario.selectedRange ?? openItem.scenario.range}</p>
    <CalendarNotice
      calendar={openItem.chart.calendar}
      lunarInfo={openItem.chart.lunarInfo}
      birthInfo={noticeBirthFor(openItem.scenario, openItem.birth)}
    />
    <Suspense fallback={<p role="status">Đang tải lá số…</p>}>
      <ChartScroll skipTargetId="bh-full-chart-end"><TuViChart lunarInfo={openItem.chart.lunarInfo} tuviInfo={openItem.chart.tuviInfo}
        normalizedChart={openItem.chart.normalizedChart} calendar={openItem.chart.calendar} userInfo={openItem.birth}
        releasedChartResource={openPreviewResource}
        birthHourLabel={`${openItem.scenario.selectedRange ?? openItem.scenario.range} · ${openItem.scenario.label}`} /></ChartScroll>
    </Suspense>
    <div id="bh-full-chart-end" />
  </section>}
    <div className="bh-screen" hidden={Boolean(openItem)}>
      <header className="bh-intro">
        <div><Link className="text-link" to="/">← Về trang bắt đầu</Link>
          <h1 tabIndex={-1} ref={openItem ? null : heading}>So sánh giờ sinh</h1>
          <p>Công cụ giúp bạn đối chiếu sự khác nhau giữa các lá số theo giờ sinh. Kết quả không xác định chính xác giờ sinh của bạn.</p></div>
        <div className="bh-intro-guide"><span>12 khung giờ</span><strong>Một ngày sinh</strong><p>Chọn tối đa bốn lá số để xem điểm giống và khác.</p></div>
      </header>
      <BirthHourForm birth={birth} changeBirth={(key, value) => clearResults({ ...birth, [key]: value })}
        mode={mode} setMode={value => changeOptions(setMode, value)} range={range} setRange={value => changeOptions(setRange, value)}
        specific={specific} setSpecific={value => changeOptions(setSpecific, value)}
        onSubmit={submit} error={error} formError={formError} busy={busy} cancel={cancel} />
      {!scenarios.length ? <section className="bh-empty"><h2>Các lá số theo giờ sinh</h2><p>Nhập ngày sinh, giới tính và phạm vi giờ để bắt đầu.</p></section>
        : <>
          <section className="bh-candidates" aria-labelledby="bh-results-title">
            <header className="bh-results-header"><div><h2 id="bh-results-title">Các lá số theo giờ sinh</h2>
              <p role="status">Đã lập {completed}/{scenarios.length} lá số{failed ? ' · ' + failed + ' lá số cần thử lại' : ''}.</p></div>
              <div className="bh-actions">{chosen.length >= 2 && <a className="secondary-button" href="#bh-comparison-title">Đến phần đối chiếu ({chosen.length})</a>}
                <button className="secondary-button" type="button" onClick={resetSession}>Đặt lại phiên</button></div>
            </header>
            <div className="bh-candidate-grid">{activeCandidates.map(scenario => {
              const item = items[scenario.id];
              const previewResource = item?.status === 'success' ? v3Previews[previewCacheKey(item.birth, scenario)] : null;
              return <CandidateCard key={scenario.id} scenario={scenario}
              item={item} selected={selected.includes(scenario.id)} full={selected.length >= LIMIT}
              excluded={excluded.includes(scenario.id)} busy={busy} pin={pins.includes(scenario.id)} note={notes[scenario.id] ?? ''}
              preferred={preference === scenario.id} previewResource={previewResource} actions={{
                select: () => toggle(setSelected, scenario.id, LIMIT),
                pin: () => toggle(setPins, scenario.id),
                open: event => openChart(scenario.id, event),
                retry: () => { if (!controllerRef.current) void run([scenario]); },
                exclude: () => {
                  toggle(setExcluded, scenario.id);
                  setSelected(old => old.filter(id => id !== scenario.id));
                },
                note: value => setNotes(old => ({ ...old, [scenario.id]: value })),
                prefer: () => setPreference(value => value === scenario.id ? null : scenario.id),
              }} />;
            })}</div>
          </section>
          <section className="bh-comparison" aria-labelledby="bh-comparison-title">
            <header className="bh-results-header"><div><h2 id="bh-comparison-title" tabIndex={-1} ref={comparisonHeading}>Đối chiếu lá số</h2>
              <p role="status">{chosen.length}/{LIMIT} lá số đã chọn{chosen.length ? ' · ' + chosen.map(item => item.label).join(', ') : ''}</p></div>
              {selected.length > 0 && <button type="button" className="secondary-button" onClick={() => setSelected([])}>Bỏ chọn tất cả</button>}
            </header>
            {comparison ? <>
              <div className="bh-toolbar">
                <label><input type="checkbox" checked={changedOnly} onChange={e => setChangedOnly(e.target.checked)} /> Chỉ hiện điểm khác biệt</label>
                <div className="bh-actions">
                  <label><input type="checkbox" checked={includeNotes} onChange={e => setIncludeNotes(e.target.checked)} /> Kèm ghi chú</label>
                  <button type="button" className="secondary-button" onClick={() => downloadComparisonJson({ comparison,
                    alternatives: chosen.map(item => ({ scenario: item.scenario, chart: item.normalized })), notes, includeNotes })}>Tải JSON</button>
                  <button type="button" className="secondary-button" onClick={() => window.print()}>In đối chiếu</button>
                </div>
              </div>
              <Suspense fallback={<p role="status">Đang tải phần đối chiếu…</p>}>
                <ComparisonDetails candidates={chosen} comparison={comparison} inactive={Boolean(openItem)} changedOnly={changedOnly} onOpenChart={openChart} />
              </Suspense>
            </> : <p className="bh-hint">Chọn từ hai đến bốn lá số để bắt đầu đối chiếu chi tiết.</p>}
          </section>
        </>}
    </div>
    <PrintableComparison document={!openItem && comparison && { birth, rows: chosen, summary: comparison.summary, includeNotes, notes }} />
  </div>;
}
