import React, { useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE } from '../apiBase';
import './StructuredAnalysis.css';
import { publicApiFailure, WITHHELD_MESSAGE } from '../utils/publicApiFailure';
import { BRIGHTNESS_LABELS } from '../tuvi/chartModel.js';
import {
  STATE_TEXT, TIME_TEXT, UNKNOWN_VALUE_TEXT, MATCH_STATUS_TEXT, FORMATION_CONDITION_TEXT, BREAKING_CONDITION_TEXT,
  enumText, palacePickText
} from '../tuvi/vocabulary.js';
import {
  PALACE_LABELS, YEAR_BRANCHES, MINOR_PROFILE, MINOR_PIN,
  MAJOR_PROFILE, MAJOR_STEM_PROFILE, MAJOR_MUTAGEN_PROFILE, MAJOR_PROFILES,
  validAnalysisBody, validMinorResponse, validMajorResponse
} from './structuredAnalysisContract.js';

const ANNUAL_STARS = ['thien_duc', 'nguyet_duc'];
const EMPTY_MINOR_DRAFT = { profile: '', age: '' };

function minorSignature(option) {
  return option ? `${option.profile}:${option.nominalAge}` : 'omitted';
}

const CYCLE_LABELS = {
  tieu_han: 'Tiểu hạn',
  luu_nien: 'Lưu niên',
  luu_tinh: 'Lưu tinh',
  tu_hoa_han: 'Tứ hóa hạn',
  leap_month_fortune: 'Vận hạn tháng nhuận',
  thien_duc: 'Thiên Đức',
  nguyet_duc: 'Nguyệt Đức'
};

const INVALID_ANALYSIS_MESSAGE = 'Dữ liệu cấu trúc cung nhận được không hợp lệ. Vui lòng thử lại.';
const UNREADABLE_ANALYSIS_MESSAGE = 'Dữ liệu cấu trúc cung nhận được không đọc được. Vui lòng thử lại.';
const NETWORK_ERROR_MESSAGE = 'Không kết nối được máy chủ để tải cấu trúc cung. Vui lòng thử lại.';
const WITHHELD_ANALYSIS_MESSAGE = 'Phần cấu trúc theo từng cung hiện chưa được cung cấp công khai. Lá số của bạn vẫn hiển thị đầy đủ.';
const UNSUPPORTED_REASON = 'chưa áp dụng vì chưa có công thức được duyệt';

function palaceLabel(statement) {
  if (statement?.thanOverlay) return 'Thân (lớp phủ, không phải cung thứ 13)';
  const id = statement?.functionId;
  return typeof id === 'string' && Object.hasOwn(PALACE_LABELS, id) ? PALACE_LABELS[id] : 'Cung chưa xác định';
}

function birthKey(userInfo) {
  return [userInfo?.year, userInfo?.month, userInfo?.day, userInfo?.hour, userInfo?.gender].join('-');
}

function brightnessText(value) {
  if (value === undefined || value === null || value === '') return STATE_TEXT.missing.toLocaleLowerCase('vi');
  return Object.hasOwn(BRIGHTNESS_LABELS, value) ? `${BRIGHTNESS_LABELS[value]} (${value})` : UNKNOWN_VALUE_TEXT.toLocaleLowerCase('vi');
}

// Relation targets are palace positions; name them from the physical palaces in this response.
function positionText(position, statements) {
  if (!Number.isInteger(position) || position < 1 || position > 12) return 'vị trí chưa xác định';
  const matches = statements.filter((item) => !item.thanOverlay && String(item.palaceId) === String(position)
    && typeof item.functionId === 'string' && Object.hasOwn(PALACE_LABELS, item.functionId));
  return matches.length === 1 ? PALACE_LABELS[matches[0].functionId] : `vị trí ${position}`;
}

function relationText(relations, statements) {
  if (!relations) return 'Chưa có dữ liệu quan hệ cung.';
  const tamHop = Array.isArray(relations.tamHop) && relations.tamHop.length
    ? relations.tamHop.map((position) => positionText(position, statements)).join(', ') : 'không có';
  const xung = relations.xungChieu === undefined || relations.xungChieu === null ? 'không có' : positionText(relations.xungChieu, statements);
  return `Tam hợp: ${tamHop}. Xung chiếu: ${xung}.`;
}

function Detail({ statement, statements }) {
  return (
    <div className="evidence-detail">
      <h3>{palaceLabel(statement)}</h3>
      <p>{STATE_TEXT.structural}. {STATE_TEXT.interpretationWithheld}.</p>
      <p>Vị trí sao và việc khớp công thức do hệ thống tính tự động. Công thức chưa được duyệt nguồn thì không phải luận giải.</p>
      <h4>Sao trong cung</h4>
      {(statement.stars || []).length === 0 && <p>Không có sao trong dữ liệu cung này.</p>}
      <ul>
        {(statement.stars || []).map((star) => (
          <li key={star.starId || star.displayName}>
            {star.displayName || star.starId} — độ sáng {brightnessText(star.brightness)}
          </li>
        ))}
      </ul>
      <h4>Quan hệ</h4>
      <p>{relationText(statement.relations, statements)}</p>
      <details className="evidence-technical">
      <summary>Chi tiết kỹ thuật và nguồn đối chiếu</summary>
      <h4>Đối chiếu công thức tự động</h4>
      <p>Kết quả đối chiếu: {enumText(MATCH_STATUS_TEXT, statement.runtimeMatchStatus)}. Điều kiện thành cách theo nguồn: {enumText(FORMATION_CONDITION_TEXT, statement.formationConditions)}. Điều kiện phá cách: {enumText(BREAKING_CONDITION_TEXT, statement.breakingConditions)}.</p>
      <ul>
        {(statement.formulaEvaluations || []).map((item, index) => (
          <li key={index}>{item.name} — chỉ là khớp cấu trúc, không phải lời luận.</li>
        ))}
      </ul>
      <p>Phản hồi công khai này không kèm các nhận định nội bộ hay liên kết nguồn. Danh sách trống không có nghĩa là không có nhận định nội bộ nào áp dụng.</p>
      </details>
    </div>
  );
}

export default function StructuredAnalysis({ userInfo, onAnalysis, onTimeFocus, showPalaces = true }) {
  const key = birthKey(userInfo);
  const [viewYearBranch, setViewYearBranch] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [minorDraftState, setMinorDraftState] = useState(null);
  const [minorCommittedState, setMinorCommittedState] = useState(null);
  const [minorError, setMinorError] = useState('');
  const [majorDraftState, setMajorDraftState] = useState(null);
  const [majorCommittedState, setMajorCommittedState] = useState(null);
  const [majorError, setMajorError] = useState('');
  const [minorBirthKey, setMinorBirthKey] = useState(key);
  // Supplied age belongs to one birth input, including when navigating back.
  if (minorBirthKey !== key) {
    setMinorBirthKey(key);
    setViewYearBranch('');
    setMinorDraftState(null);
    setMinorCommittedState(null);
    setMinorError('');
    setMajorDraftState(null);
    setMajorCommittedState(null);
    setMajorError('');
  }
  const minorDraft = minorDraftState?.key === key ? minorDraftState : EMPTY_MINOR_DRAFT;
  const minorCommitted = minorCommittedState?.key === key ? minorCommittedState.option : null;
  const minorOptionProfile = minorCommitted?.profile ?? '';
  const minorOptionAge = minorCommitted?.nominalAge ?? null;
  const minorOption = useMemo(
    () => (minorOptionProfile && minorOptionAge !== null ? { profile: minorOptionProfile, nominalAge: minorOptionAge } : null),
    [minorOptionProfile, minorOptionAge]
  );
  const minorKey = minorSignature(minorOption);
  const minorDirty = minorDraft.profile !== (minorOption?.profile || '')
    || minorDraft.age !== (minorOption ? String(minorOption.nominalAge) : '');
  const majorDraft = majorDraftState?.key === key ? majorDraftState : EMPTY_MINOR_DRAFT;
  const majorCommitted = majorCommittedState?.key === key ? majorCommittedState.option : null;
  const majorOptionProfile = majorCommitted?.profile ?? '';
  const majorOptionAge = majorCommitted?.nominalAge ?? null;
  const majorOption = useMemo(
    () => (majorOptionProfile && majorOptionAge !== null ? { profile: majorOptionProfile, nominalAge: majorOptionAge } : null),
    [majorOptionProfile, majorOptionAge]
  );
  const majorKey = minorSignature(majorOption);
  const majorDirty = majorDraft.profile !== (majorOption?.profile || '')
    || majorDraft.age !== (majorOption ? String(majorOption.nominalAge) : '');
  const hasValidBirth = [userInfo?.day, userInfo?.month, userInfo?.year, userInfo?.hour, userInfo?.gender].every((value) => Number.isInteger(value));
  const requestKey = `${key}:${viewYearBranch}:${minorKey}:${majorKey}:${attempt}`;
  const [state, setState] = useState({ key: '', status: 'idle', body: null, error: '' });
  const [selectedId, setSelectedId] = useState(null);
  const sequence = useRef(0);
  const activeKey = useRef('');
  const heading = useRef(null);
  const viewYearControl = useRef(null);
  const retryButton = useRef(null);
  const focusAfterRetry = useRef(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    const nextRequestKey = `${key}:${viewYearBranch}:${minorKey}:${majorKey}:${attempt}`;
    activeKey.current = nextRequestKey;
    const day = userInfo?.day;
    const month = userInfo?.month;
    const year = userInfo?.year;
    const hour = userInfo?.hour;
    const gender = userInfo?.gender;
    if (![day, month, year, hour, gender].every((value) => Number.isInteger(value))) return undefined;

    const id = ++sequence.current;

    const controller = new AbortController();
    fetch(`${API_BASE}/api/interpretations/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, month, year, hour, gender, viewYearBranch, ...(minorOption ? { minorPeriod: minorOption } : {}),
        ...(majorOption ? { majorPeriod: majorOption } : {}) }),
      signal: controller.signal
    })
      .then(async (response) => {
        let body;
        let unreadable = false;
        try {
          body = await response.json();
        } catch {
          unreadable = true;
        }
        if (!mounted.current || id !== sequence.current || activeKey.current !== nextRequestKey) return;
        if (!response.ok) {
          const failure = publicApiFailure(response, body);
          setState({ key: nextRequestKey, status: failure.kind, body: null, error: failure.message });
          return;
        }
        if (unreadable) throw new Error('invalid_json');
        if (!validAnalysisBody(body) || !validMinorResponse(body, minorOption) || !validMajorResponse(body, majorOption)) {
          setState({ key: nextRequestKey, status: 'error', body: null, error: INVALID_ANALYSIS_MESSAGE });
          return;
        }
        setState({ key: nextRequestKey, status: 'ready', body, error: '' });
        setSelectedId(null);
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        if (!mounted.current || id !== sequence.current || activeKey.current !== nextRequestKey) return;
        if (error.message === 'invalid_json') {
          setState({ key: nextRequestKey, status: 'error', body: null, error: UNREADABLE_ANALYSIS_MESSAGE });
          return;
        }
        setState({ key: nextRequestKey, status: 'error', body: null, error: NETWORK_ERROR_MESSAGE });
      });
    return () => controller.abort();
  }, [key, userInfo, viewYearBranch, minorKey, minorOption, majorKey, majorOption, attempt]);

  useEffect(() => {
    if (focusAfterRetry.current !== requestKey) {
      focusAfterRetry.current = null;
      return;
    }
    if (state.key !== requestKey || !['error', 'ready', 'withheld'].includes(state.status)) return;
    focusAfterRetry.current = null;
    (state.status === 'error' ? retryButton.current : heading.current)?.focus();
  }, [state, requestKey]);

  const current = !hasValidBirth
    ? { key: requestKey, status: 'idle', body: null, error: '' }
    : state.key === requestKey ? state : { key: requestKey, status: 'loading', body: null, error: '' };
  const loading = hasValidBirth && (current.status === 'idle' || current.status === 'loading');
  const statements = current.status === 'ready' && Array.isArray(current.body?.statements) ? current.body.statements : [];
  const selected = statements.find((item) => item.statementId === selectedId) || null;
  const blocked = Object.entries(current.body?.time?.capabilities || {}).filter(([, value]) => (
    value && (value.status === 'blocked' || value.status === 'not_applied')
  )).filter(([id]) => !ANNUAL_STARS.includes(id) && id !== 'tieu_han_modern' && id !== 'dai_han_modern');

  // Shares only the validated public body with the chart (relations, overlays).
  const reportBody = current.status === 'ready' ? current.body : null;
  const reportStatus = loading ? 'loading' : current.status;
  const onAnalysisRef = useRef(onAnalysis);
  useEffect(() => { onAnalysisRef.current = onAnalysis; }, [onAnalysis]);
  useEffect(() => { onAnalysisRef.current?.(reportStatus, reportBody); }, [reportStatus, reportBody]);

  const onTimeFocusRef = useRef(onTimeFocus);
  useEffect(() => { onTimeFocusRef.current = onTimeFocus; }, [onTimeFocus]);
  // A changed request or draft invalidates any previously selected time placement.
  useEffect(() => { onTimeFocusRef.current?.(null); }, [requestKey, minorDraft.profile, minorDraft.age, majorDraft.profile, majorDraft.age]);

  const clearMinor = () => {
    onTimeFocusRef.current?.(null);
    setMinorDraftState(null);
    setMinorCommittedState(null);
    setMinorError('');
  };
  const clearMajor = () => {
    onTimeFocusRef.current?.(null);
    setMajorDraftState(null);
    setMajorCommittedState(null);
    setMajorError('');
  };

  const retry = () => {
    const nextAttempt = attempt + 1;
    focusAfterRetry.current = `${key}:${viewYearBranch}:${minorKey}:${majorKey}:${nextAttempt}`;
    setAttempt(nextAttempt);
  };

  const changeMinorDraft = (patch) => {
    setMinorError('');
    setMinorDraftState({ ...minorDraft, ...patch, key });
    if (patch.profile === '') {
      setMinorDraftState({ key, profile: '', age: '' });
      setMinorCommittedState(null);
    }
  };
  const applyMinor = (event) => {
    event.preventDefault();
    onTimeFocusRef.current?.(null);
    const age = Number(minorDraft.age);
    if (minorDraft.profile !== MINOR_PROFILE || minorDraft.age.trim() === ''
      || !Number.isInteger(age) || age < 1 || age > 120) {
      setMinorDraftState({ ...minorDraft, key });
      setMinorError('Chọn hồ sơ và nhập tuổi mụ là số nguyên từ 1 đến 120.');
      return;
    }
    setMinorError('');
    setMinorDraftState({ key, profile: MINOR_PROFILE, age: String(age) });
    setMinorCommittedState({ key, option: { profile: MINOR_PROFILE, nominalAge: age } });
  };
  const changeMajorDraft = (patch) => {
    setMajorError('');
    setMajorDraftState({ ...majorDraft, ...patch, key });
    if (patch.profile === '') {
      setMajorDraftState({ key, profile: '', age: '' });
      setMajorCommittedState(null);
    }
  };
  const applyMajor = (event) => {
    event.preventDefault();
    onTimeFocusRef.current?.(null);
    const age = Number(majorDraft.age);
    if (!MAJOR_PROFILES.includes(majorDraft.profile) || majorDraft.age.trim() === ''
      || !Number.isInteger(age) || age < 1 || age > 125) {
      setMajorError('Chọn hồ sơ và nhập tuổi mụ là số nguyên từ 1 đến 125.');
      return;
    }
    setMajorError('');
    setMajorDraftState({ key, profile: majorDraft.profile, age: String(age) });
    setMajorCommittedState({ key, option: { profile: majorDraft.profile, nominalAge: age } });
  };
  const majorPlacement = current.body?.time?.capabilities?.dai_han_modern;
  const minorPlacement = current.body?.time?.capabilities?.tieu_han_modern;

  return (
    <section className="panel evidence-panel" aria-labelledby="evidence-heading">
      <div className="panel-header evidence-header">
        <h2 id="evidence-heading" ref={heading} tabIndex={-1}>{showPalaces ? 'Cấu trúc theo từng cung' : 'Đối chiếu vị trí'}</h2>
        <p>{showPalaces ? 'Chỉ gồm dữ liệu cấu trúc của lá số: sao, độ sáng và quan hệ giữa các cung. Không phải luận giải đã duyệt, không có lời luận và không chấm điểm cuộc đời.' : 'Chỉ đối chiếu vị trí, không luận vận hạn.'}</p>
        {showPalaces && <p>Chọn một cung để xem sao và quan hệ trên lá số. Công cụ đối chiếu vị trí nằm ở phần chi tiết.</p>}
      </div>
      <div className="evidence-body">
        {current.status === 'ready' && current.body?.time?.natalCalendar?.certainty === 'BOUNDARY_UNCERTAIN' && (
          <p role="status">Ngày sinh gần ranh giới lịch chưa chắc chắn; chưa đối chiếu vị trí Đại hạn và Tiểu hạn. Lá số vẫn dùng ngày âm ước tính theo quy ước.</p>
        )}
        {showPalaces && <p className="evidence-note">{WITHHELD_MESSAGE}</p>}
        {current.status === 'withheld' && <p role="status">{WITHHELD_ANALYSIS_MESSAGE}</p>}
        {loading && <p role="status">Đang tải cấu trúc cung…</p>}
        {current.status === 'error' && (
          <>
            <p role="alert">{current.error}</p>
            <button type="button" className="secondary-button" ref={retryButton} onClick={retry}>Tải lại cấu trúc cung</button>
          </>
        )}
        {current.status === 'ready' && statements.length === 0 && <p>{STATE_TEXT.missing} về các cung trong lần tải này.</p>}
        {showPalaces && current.status === 'ready' && statements.length > 0 && (
          <>
            <h3>Khám phá theo cung</h3>
            <p className="evidence-selection-hint">{selected ? '' : 'Chọn một cung bên dưới để mở thông tin tương ứng. '}Mỗi cung đều có dữ liệu cấu trúc; {STATE_TEXT.interpretationWithheld.toLowerCase()}.</p>
            <div className="evidence-picks" role="group" aria-label="Chọn cung để xem cấu trúc">
              {statements.map((statement) => (
                <button
                  key={statement.statementId}
                  type="button"
                  className={statement.statementId === selectedId ? 'evidence-pick is-selected' : 'evidence-pick'}
                  aria-pressed={statement.statementId === selectedId}
                  aria-label={palacePickText(palaceLabel(statement))}
                  onClick={() => setSelectedId(statement.statementId)}
                >
                  {palaceLabel(statement)}
                </button>
              ))}
            </div>
            {selected && <Detail statement={selected} statements={statements} />}
            {blocked.length > 0 && (
              <p className="evidence-note">
                {STATE_TEXT.unsupported}: {[...new Set(blocked.map(([id]) => (Object.hasOwn(CYCLE_LABELS, id) ? CYCLE_LABELS[id] : 'cách tính khác')))].join(', ')} — {UNSUPPORTED_REASON}. Số đại hạn trên lá số là nhãn nguyên cục, không phải phép tính vận hạn đã duyệt.
              </p>
            )}
          </>
        )}
        <div className="evidence-time-tools">
          <h3>Công cụ đối chiếu vị trí theo thời gian</h3>
          <p className="evidence-tools-intro">Tùy chọn nâng cao. Chỉ hiển thị vị trí sao hoặc cung theo hồ sơ đã chọn; không cung cấp lời luận vận hạn.</p>
        <div className="view-year-controls">
        <label className="evidence-note">
          Chi năm xem
          <select ref={viewYearControl} aria-label="Chi năm xem" aria-describedby="view-year-help" value={viewYearBranch} onChange={(event) => setViewYearBranch(event.target.value)}>
            <option value="">Chưa chọn</option>
            {YEAR_BRANCHES.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
          </select>
        </label>
        <button type="button" className="secondary-button" disabled={!viewYearBranch} onClick={() => {
          onTimeFocusRef.current?.(null);
          setViewYearBranch('');
          viewYearControl.current?.focus();
        }}>Xóa chi năm xem</button>
        </div>
        <p id="view-year-help" className="evidence-selection-hint">Chọn chi để áp dụng ngay. Đây là chi năm do bạn chọn, không phải một năm dương lịch cụ thể; tuổi mụ vẫn nhập riêng.</p>
        {viewYearBranch && <p className="view-year-context" role="status">{loading ? 'Đang đối chiếu' : current.status === 'ready' ? 'Đã đối chiếu' : 'Chưa có kết quả đối chiếu'} theo chi năm xem: <strong>{viewYearBranch}</strong>.</p>}
        {current.status === 'ready' && (
          <section aria-labelledby="annual-placement-heading" className="evidence-note">
            <h3 id="annual-placement-heading">Vị trí sao theo chi năm xem</h3>
            {!viewYearBranch ? <p>Chọn chi năm xem để xem vị trí Thiên Đức và Nguyệt Đức trên lá số.</p> : (
              <ul>
                {ANNUAL_STARS.map((id) => {
                  const placement = current.body?.time?.capabilities?.[id];
                  return (
                    <li key={id}>
                      {CYCLE_LABELS[id]}: {placement?.status === 'branch_placed' && YEAR_BRANCHES.includes(placement.branch)
                        ? `chi ${placement.branch} — ${placement.palaceMapping === 'mapped' ? `cung ${PALACE_LABELS[placement.functionId]}` : 'chưa xác định cung'}`
                        : 'chưa xác định vị trí'}.
                    </li>
                  );
                })}
              </ul>
            )}
            <p>
              Nguồn truyền thống: <a href="https://zh.wikisource.org/zh-hant/紫微斗數全書/卷二">Tử Vi Đẩu Số Toàn Thư, quyển 2</a>, mục an Thiên Đức, Nguyệt Đức; bản chép Wikisource.
              {' '}Chỉ hiển thị vị trí trên lá số, chưa có lời luận vận hạn được duyệt.
            </p>
          </section>
        )}
        <section className="modern-minor-panel" aria-labelledby="modern-minor-heading">
          <h3 id="modern-minor-heading" tabIndex={-1}>Vị trí Tiểu hạn — hồ sơ phần mềm iztro</h3>
          <p>{TIME_TEXT.modernConvention}</p>
          <details className="evidence-technical">
            <summary>Phạm vi đối chiếu Tiểu hạn và cách nhập tuổi</summary>
          <p id="modern-minor-help">Bạn nhập tuổi mụ; ứng dụng không tự tính tuổi từ ngày hoặc năm xem. Chỉ đối chiếu vị trí trên lá số, chưa có luận vận hạn.</p>
          <p>Dùng chi năm sinh của lá số này; đây là phép đối chiếu theo hồ sơ phần mềm, không xác nhận toàn bộ lịch và lá số iztro.</p>
          </details>
          <form className="modern-minor-controls" onSubmit={applyMinor} noValidate>
            <label>Hồ sơ Tiểu hạn
              <select aria-label="Hồ sơ Tiểu hạn" value={minorDraft.profile} onChange={event => changeMinorDraft({ profile: event.target.value })}>
                <option value="">Chưa chọn</option>
                <option value={MINOR_PROFILE}>iztro — tuổi mụ nhập trực tiếp</option>
              </select>
            </label>
            <label>Tuổi mụ nhập trực tiếp
              <input aria-label="Tuổi mụ nhập trực tiếp" type="number" inputMode="numeric" min="1" max="120" step="1" value={minorDraft.age}
                aria-describedby={`modern-minor-help${minorError && minorDraftState?.key === key ? ' modern-minor-error' : ''}`}
                aria-invalid={Boolean(minorError && minorDraftState?.key === key)}
                onChange={event => changeMinorDraft({ age: event.target.value })} />
            </label>
            <button type="submit">Áp dụng tuổi mụ</button>
            <button type="button" onClick={clearMinor} disabled={!minorDraft.profile && !minorDraft.age && !minorOption}>{TIME_TEXT.clearMinor}</button>
          </form>
          {minorOption && <p>{minorDirty ? `${TIME_TEXT.draft}. Lựa chọn trước đó` : TIME_TEXT.applied}: Tiểu hạn, tuổi mụ {minorOption.nominalAge}.</p>}
          {minorError && minorDraftState?.key === key && <p id="modern-minor-error" role="alert">{minorError}</p>}
          <div aria-live="polite">
            {minorDirty ? <p>Chưa áp dụng thay đổi. Chọn hồ sơ, nhập tuổi mụ rồi chọn “Áp dụng tuổi mụ”.</p>
              : !minorOption ? <p>Chọn hồ sơ và nhập tuổi mụ để đối chiếu vị trí Tiểu hạn.</p>
                : current.status === 'ready' && minorPlacement?.status === 'branch_placed'
                  ? <p>Tuổi mụ {minorOption.nominalAge}: chi {minorPlacement.branch} — cung {PALACE_LABELS[minorPlacement.functionId]}.</p>
                  : current.status === 'ready' ? <p>Chưa thể đối chiếu vị trí theo hồ sơ này; chưa có vị trí được xác nhận.</p>
                    : <p>Chưa có vị trí được xác nhận cho tuổi mụ đã áp dụng.</p>}
          </div>
          {typeof onTimeFocus === 'function' && !minorDirty && minorOption && current.status === 'ready' && minorPlacement?.status === 'branch_placed' && minorPlacement.palaceMapping === 'mapped' && (
            <div className="modern-time-actions"><button type="button" onClick={() => onTimeFocusRef.current?.('tieu_han_modern')}>{TIME_TEXT.focusMinor}</button></div>
          )}
          <p>Nguồn phần mềm: <a href={`https://github.com/SylarLong/iztro/blob/${MINOR_PIN}/src/astro/palace.ts#L185-L233`}>iztro — mã nguồn Tiểu hạn tại phiên bản đã đối chiếu</a>.</p>
        </section>
        <section className="modern-minor-panel" aria-labelledby="modern-major-heading">
          <h3 id="modern-major-heading" tabIndex={-1}>Vị trí Đại hạn — hồ sơ phần mềm iztro</h3>
          <p>{TIME_TEXT.modernConvention}</p>
          <details className="evidence-technical">
            <summary>Phạm vi đối chiếu Đại hạn và cách nhập tuổi</summary>
          <p id="modern-major-help">Bạn nhập tuổi mụ; ứng dụng không tự tính tuổi từ ngày hoặc năm xem. Chỉ đối chiếu vị trí trên lá số, chưa có luận vận hạn. Hồ sơ can và chi dùng can năm sinh âm lịch do máy chủ tính trên lá số B3, không đồng nhất toàn bộ lịch iztro.</p>
          <p>Đối chiếu trên Mệnh, Cục và chi năm sinh của lá số này; không xác nhận toàn bộ lịch hoặc lá số iztro. Hồ sơ này độc lập với nhãn Đại hạn có sẵn và nguồn Toàn Thư cổ điển.</p>
          </details>
          <form className="modern-minor-controls" onSubmit={applyMajor} noValidate>
            <label>Hồ sơ Đại hạn
              <select aria-label="Hồ sơ Đại hạn" value={majorDraft.profile} onChange={event => changeMajorDraft({ profile: event.target.value })}>
                <option value="">Chưa chọn</option>
                <option value={MAJOR_MUTAGEN_PROFILE}>iztro ghim nguồn — can, chi và bảng Tứ Hóa mặc định</option>
                <option value={MAJOR_STEM_PROFILE}>iztro ghim nguồn — can và chi cung</option>
                <option value={MAJOR_PROFILE}>iztro — Mệnh, Cục, tuổi mụ nhập trực tiếp</option>
              </select>
            </label>
            <label>Tuổi mụ cho Đại hạn
              <input aria-label="Tuổi mụ cho Đại hạn" type="number" inputMode="numeric" min="1" max="125" step="1" value={majorDraft.age}
                aria-describedby={`modern-major-help${majorError ? ' modern-major-error' : ''}`}
                aria-invalid={Boolean(majorError)} onChange={event => changeMajorDraft({ age: event.target.value })} />
            </label>
            <button type="submit">Áp dụng tuổi mụ Đại hạn</button>
            <button type="button" onClick={clearMajor} disabled={!majorDraft.profile && !majorDraft.age && !majorOption}>{TIME_TEXT.clearMajor}</button>
          </form>
          {majorOption && <p>{majorDirty ? `${TIME_TEXT.draft}. Lựa chọn trước đó` : TIME_TEXT.applied}: Đại hạn, tuổi mụ {majorOption.nominalAge}.</p>}
          {majorError && <p id="modern-major-error" role="alert">{majorError}</p>}
          <div aria-live="polite">
            {majorDirty ? <p>Chưa áp dụng thay đổi Đại hạn. Chọn hồ sơ, nhập tuổi mụ rồi áp dụng.</p>
              : !majorOption ? <p>Chọn hồ sơ và nhập tuổi mụ để đối chiếu vị trí Đại hạn.</p>
                : current.status === 'ready' && majorPlacement?.status === 'branch_placed'
                  ? <p>Đại hạn tuổi mụ {majorOption.nominalAge}: {majorOption.profile !== MAJOR_PROFILE ? `can ${majorPlacement.heavenlyStem}, ` : ''}chi {majorPlacement.branch} — cung {PALACE_LABELS[majorPlacement.functionId]}; khoảng tuổi mụ {majorPlacement.decadeStartAge}–{majorPlacement.decadeEndAge}.</p>
                  : current.status === 'ready' && majorPlacement?.reason === 'before_first_period'
                    ? <p>Tuổi mụ {majorOption.nominalAge} chưa đến khoảng Đại hạn đầu tiên theo hồ sơ này; không gán cung tuổi nhỏ.</p>
                    : current.status === 'ready' && majorPlacement?.reason === 'after_last_period'
                      ? <p>Tuổi mụ {majorOption.nominalAge} vượt khoảng Đại hạn cuối cùng theo hồ sơ này; không lặp lại chu kỳ.</p>
                      : <p>Chưa có vị trí Đại hạn được xác nhận cho tuổi mụ đã áp dụng.</p>}
          </div>
          {typeof onTimeFocus === 'function' && !majorDirty && majorOption && current.status === 'ready' && majorPlacement?.status === 'branch_placed' && majorPlacement.palaceMapping === 'mapped' && (
            <div className="modern-time-actions"><button type="button" onClick={() => onTimeFocusRef.current?.('dai_han_modern')}>{TIME_TEXT.focusMajor}</button></div>
          )}
          {!majorDirty && majorOption?.profile === MAJOR_MUTAGEN_PROFILE && current.status === 'ready' && majorPlacement?.status === 'branch_placed' && (
            <div>
              <p>Tứ Hóa theo can Đại hạn, bảng mặc định iztro tại phiên bản ghim nguồn: đối chiếu sao gốc trên các cung vật lý của lá số gốc. Không thêm sao hoặc đổi vai trò cung; chưa có lời luận vận hạn.</p>
              <ul aria-label="Liên kết Tứ Hóa Đại hạn với sao gốc">
                {majorPlacement.mutagens.map(row => <li key={row.mutagenId}>{row.mutagenLabel}: sao gốc {row.sourceStarName} — cung {PALACE_LABELS[row.functionId]} (vị trí {row.palaceId}).</li>)}
              </ul>
            </div>
          )}
          <p>Nguồn phần mềm: <a href={`https://github.com/SylarLong/iztro/blob/${MINOR_PIN}/src/astro/palace.ts#L174-L214`}>iztro — mã nguồn Đại hạn tại phiên bản đã đối chiếu</a>.</p>
        </section>
        </div>
      </div>
    </section>
  );
}
