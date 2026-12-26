import React, { useEffect, useId, useRef, useState } from 'react';
import { API_BASE } from '../apiBase';
import { FORMATION_TYPES, certaintyLabel, formationMatchesSelection, gradeLabel, mapFormations, palacePhrase, palaceText } from '../tuvi/formationModel';
import './CachCucPanel.css';
import { publicApiFailure } from '../utils/publicApiFailure';
import { sourceProfileText } from '../tuvi/vocabulary';
import { canonicalCatalogFormationIdOf, canonicalFormationIdOf } from '../tuvi/readingLayers';

// Presentation tones only; the type classification itself comes from the API.
const TYPE_CONFIG = {
  cat_cach:       { label: 'Cát Cách',       color: '#755512', bg: '#f8f1df', icon: '✦' },
  dac_biet_cach:   { label: 'Đặc Biệt Cách', color: '#663b74', bg: '#f4ecf6', icon: '◈' },
  hung_bai_cach:   { label: 'Hung Bại Cách', color: '#674339', bg: '#f7f0eb', icon: '◇' },
};
const toneStyle = cfg => ({ '--tone': cfg.color, '--tone-soft': cfg.bg });
class FormationRequestError extends Error {
  constructor(message) { super('Formation request failed'); this.publicMessage = message; }
}

function chartFingerprint(chartData, userInfo) {
  const tv = chartData?.tuviInfo;
  const ld = chartData?.lunarInfo;
  if (!tv?.boxes || !tv.menh) return '';
  const starSig = Array.from({ length: 12 }, (_, offset) => {
    const box = tv.boxes[offset + 1];
    if (!box) return '';
    return [
      offset + 1,
      box.cungName,
      ...(box.majorStars || []),
      ...(box.goodStars || []),
      ...(box.badStars || []),
      box.daiHan,
      box.isTuan ? 'T' : '',
      box.isTriet ? 'R' : ''
    ].join(',');
  }).join(';');
  return [
    userInfo?.year, userInfo?.month, userInfo?.day, userInfo?.hour, userInfo?.gender,
    ld?.lunarDay, ld?.lunarMonth, ld?.lunarYear, ld?.isLeapMonth,
    tv.menh, tv.than, tv.textAmDuong, tv.anSaoMonth,
    starSig
  ].join('#');
}

function sourceLine(formation) {
  const profile = sourceProfileText(formation.sourceProfile);
  return formation.formulaVersion
    ? `Hồ sơ nguồn: ${profile} · phiên bản công thức ${formation.formulaVersion}`
    : `Hồ sơ nguồn: ${profile}`;
}

function hasFiniteBirth(userInfo) {
  return ['day', 'month', 'year', 'hour', 'gender'].every(key => {
    const raw = userInfo?.[key];
    if (typeof raw === 'number') return Number.isFinite(raw);
    if (typeof raw === 'string' && raw.trim() !== '') return Number.isFinite(Number(raw));
    return false;
  });
}

export default function CachCucPanel({ chartData, userInfo, onFormations, highlightedId = null, onHighlight, selection = null, onNavigateAnchor, releasedChartResource = null }) {
  const chartKey = chartFingerprint(chartData, userInfo);
  const instanceId = useId();
  const [retry, setRetry] = useState(0);
  const requestKey = `${chartKey}:${retry}`;
  const [result, setResult] = useState({ key: '', formations: [], error: '' });
  const [expanded, setExpanded] = useState(null);
  const [palaceFilter, setPalaceFilter] = useState({ key: '', value: '' });
  const [typeFilter, setTypeFilter] = useState({ key: '', value: '' });
  const [contextFilter, setContextFilter] = useState(null);
  const heading = useRef(null);
  const retryButton = useRef(null);
  const contextToggle = useRef(null);
  const focusAfterRetry = useRef(null);
  const hasBoxes = Boolean(chartData?.tuviInfo?.boxes);
  const hasBirth = hasFiniteBirth(userInfo);
  const chartDataRef = useRef(chartData);
  const userInfoRef = useRef(userInfo);
  const onFormationsRef = useRef(onFormations);
  const loading = hasBoxes && hasBirth && result.key !== requestKey;

  useEffect(() => { chartDataRef.current = chartData; }, [chartData]);
  useEffect(() => { userInfoRef.current = userInfo; }, [userInfo]);
  useEffect(() => { onFormationsRef.current = onFormations; }, [onFormations]);

  useEffect(() => {
    if (focusAfterRetry.current !== requestKey) {
      focusAfterRetry.current = null;
      return;
    }
    if (result.key !== requestKey) return;
    focusAfterRetry.current = null;
    (result.error ? retryButton.current : heading.current)?.focus();
  }, [result, requestKey]);

  useEffect(() => {
    const tuviInfo = chartDataRef.current?.tuviInfo;
    const birth = userInfoRef.current;
    if (!hasBoxes || !tuviInfo?.boxes || !hasBirth || !hasFiniteBirth(birth)) return undefined;

    const key = requestKey;
    const controller = new AbortController();
    onFormationsRef.current?.([], 'loading');
    fetch(`${API_BASE}/api/combinations/match`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        day: Number(birth.day),
        month: Number(birth.month),
        year: Number(birth.year),
        hour: Number(birth.hour),
        gender: Number(birth.gender)
      })
    })
      .then(async response => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new FormationRequestError(publicApiFailure(response, data).message);
        }
        return mapFormations(data);
      })
      .then(formations => {
        if (controller.signal.aborted) return;
        setResult({ key, formations, error: '' });
        setExpanded(null);
        onFormationsRef.current?.(formations, 'ready');
      })
      .catch(failure => {
        if (controller.signal.aborted) return;
        // Only messages constructed above may leave the request boundary.
        const message = failure instanceof FormationRequestError ? failure.publicMessage : publicApiFailure({ status: failure instanceof TypeError ? 0 : 500 }, null).message;
        setResult({ key, formations: [], error: message });
        onFormationsRef.current?.([], 'error');
      });
    return () => controller.abort();
  }, [requestKey, hasBoxes, hasBirth]);

  const formations = result.key === requestKey ? result.formations : [];
  const error = result.key === requestKey ? result.error : '';

  if (!chartData) return null;

  const palaceOptions = [...new Set(formations.flatMap(f => f.palaceIds))].sort((a, b) => a - b);
  const chosen = palaceFilter.key === chartKey ? Number(palaceFilter.value) : 0;
  const activePalace = palaceOptions.includes(chosen) ? chosen : 0;
  const activeType = typeFilter.key === chartKey && FORMATION_TYPES.includes(typeFilter.value) ? typeFilter.value : '';
  const hasPalace = id => Number.isInteger(id) && id >= 1 && id <= 12 && Boolean(chartData.tuviInfo?.boxes?.[id]
    || chartData.normalizedChart?.palaces?.some(palace => palace?.id === String(id)));
  const context = hasPalace(selection?.palaceId) ? selection : null;
  const activeContext = Boolean(context && contextFilter === chartKey);
  const visible = formations.filter(f => (!activePalace || f.palaceIds.includes(activePalace)) && (!activeType || f.type === activeType)
    && (!activeContext || formationMatchesSelection(f, context)));
  const highlighted = formations.find(f => f.id === highlightedId);
  const filterId = `${instanceId}-palace-filter`;

  const grouped = Object.fromEntries(FORMATION_TYPES.map(type => [type, formations.filter(f => f.type === type)]));
  const resourceProvided = releasedChartResource != null;
  const resourceStatus = releasedChartResource?.status ?? null;
  const resourceAvailable = resourceStatus === 'available';
  const resourceLoading = resourceProvided && (resourceStatus === 'loading' || resourceStatus === 'idle');
  const resourceUnavailable = resourceProvided && !resourceAvailable && !resourceLoading;
  const releasedFormationIds = new Set();
  if (resourceAvailable && Array.isArray(releasedChartResource.palaces)) {
    for (const p of releasedChartResource.palaces) {
      for (const r of p.readings || []) {
        if (r.availability !== 'released') continue;
        for (const it of r.interpretations || []) {
          if (it.regime === 'formation_peer') {
            const fid = canonicalFormationIdOf(it.formationId);
            if (fid) releasedFormationIds.add(fid);
          }
        }
      }
    }
  }
  const isFormationReleased = (formation) => {
    const fid = canonicalCatalogFormationIdOf(formation);
    return fid !== null && releasedFormationIds.has(fid);
  };
  const hasOverlappingReleasedFormation = resourceAvailable && formations.some(isFormationReleased);
  const boundaryNotice = resourceLoading
    ? 'Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; đang kiểm tra trạng thái phát hành lời luận cho lá số này.'
    : resourceUnavailable
      ? 'Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; hiện chưa tải được trạng thái phát hành lời luận của lá số.'
      : hasOverlappingReleasedFormation
        ? 'Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; những cách cục đã phát hành lời luận song song được đánh dấu riêng bên dưới (xem chi tiết tại Diễn giải theo cung / Tầng 7).'
        : resourceAvailable
          ? 'Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; hiện chưa có lời luận công khai phát hành cho các cách cục cấu trúc liệt kê bên dưới.'
          : 'Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; lời luận công khai chưa được phát hành.';

  return (
    <div className="panel cach-cuc-panel">
      <div className="panel-header cach-cuc-header">
        <h2 id="cach-cuc-heading" className="cach-cuc-title" ref={heading} tabIndex={-1}>
          <span className="cach-cuc-title-icon" aria-hidden="true">☯</span>
          Cách cục
        </h2>
        <p className="cach-cuc-subtitle">
          Các tổ hợp sao khớp điều kiện trên lá số
        </p>
      </div>

      <p className="cach-cuc-boundary">{boundaryNotice}</p>
      {context && <div className="cach-cuc-selection-context">
        <p>Đang khám phá: {typeof context.star?.name === 'string' ? `sao ${context.star.name} tại ` : ''}{palaceText(chartData, context.palaceId)}.</p>
        <button ref={contextToggle} type="button" aria-pressed={activeContext} disabled={loading || formations.length === 0} onClick={() => setContextFilter(activeContext ? null : chartKey)}>Chỉ hiện cách cục liên quan</button>
        {activeContext && <button type="button" onClick={() => { setContextFilter(null); contextToggle.current?.focus(); }}>Bỏ lọc theo lựa chọn</button>}
        <p className="field-hint">Bộ lọc này dùng cung hoặc sao đang chọn, kết hợp với bộ lọc nhóm và cung bên dưới.</p>
      </div>}

      {loading && (
        <div className="cach-cuc-loading" role="status">
          <span className="spinner" aria-hidden="true">⟳</span> Đang phân tích cách cục...
        </div>
      )}

      {error && <div className="cach-cuc-error"><p className="cach-cuc-empty" role="alert">{error}</p><button type="button" className="cach-cuc-retry" ref={retryButton} onClick={() => {
        focusAfterRetry.current = `${chartKey}:${retry + 1}`;
        setRetry(value => value + 1);
      }}>Thử lại cách cục</button></div>}
      {!loading && !error && formations.length === 0 && (
        <div className="cach-cuc-empty" role="status">
          Chưa có tổ hợp sao khớp trong phạm vi đang hỗ trợ. Điều này không đánh giá lá số tốt hay xấu.
        </div>
      )}

      {!loading && formations.length > 0 && (
        <div className="cach-cuc-summary-bar">
          {FORMATION_TYPES.map(type =>
            grouped[type].length > 0 ? (
              <span key={type} className="summary-badge" style={toneStyle(TYPE_CONFIG[type])}>
                {TYPE_CONFIG[type].icon} {TYPE_CONFIG[type].label}: <strong>{grouped[type].length}</strong>
              </span>
            ) : null
          )}
          <span className="summary-total">Tổng: <strong>{formations.length}</strong> cách cục</span>
        </div>
      )}

      {!loading && formations.length > 0 && (
        <div className="cach-cuc-filter">
          <label htmlFor={`${instanceId}-type-filter`}>Lọc theo nhóm</label>
          <select id={`${instanceId}-type-filter`} value={activeType} onChange={event => setTypeFilter({ key: chartKey, value: event.target.value })}>
            <option value="">Tất cả nhóm</option>
            {FORMATION_TYPES.map(type => <option key={type} value={type}>{TYPE_CONFIG[type].label} ({grouped[type].length})</option>)}
          </select>
          <label htmlFor={filterId}>Lọc theo cung</label>
          <select id={filterId} value={activePalace || ''} onChange={event => setPalaceFilter({ key: chartKey, value: event.target.value })}>
            <option value="">Tất cả cung</option>
            {palaceOptions.map(id => <option key={id} value={id}>{palaceText(chartData, id)}</option>)}
          </select>
          <span className="cach-cuc-filter-count" role="status">Đang hiển thị {visible.length} / {formations.length} cách cục</span>
          {(activePalace > 0 || activeType) && <button type="button" onClick={() => {
            setPalaceFilter({ key: chartKey, value: '' });
            setTypeFilter({ key: chartKey, value: '' });
            document.getElementById(`${instanceId}-type-filter`)?.focus();
          }}>Xóa bộ lọc</button>}
        </div>
      )}
      {highlighted && <div className="cach-cuc-highlight-status" role="status">
        <p>Đang đánh dấu cách cục <strong>{highlighted.name}</strong> trên lá số, gồm {highlighted.palaceIds.length} cung.</p>
        {onHighlight && <button type="button" onClick={() => { onHighlight(null); heading.current?.focus(); }}>Bỏ đánh dấu cách cục</button>}
      </div>}
      {!loading && formations.length > 0 && visible.length === 0 && <p className="cach-cuc-empty" role="status">Không có cách cục phù hợp bộ lọc đang chọn. Hãy xóa bộ lọc để xem tất cả kết quả.</p>}

      {FORMATION_TYPES.map(type => {
        const list = visible.filter(f => f.type === type);
        if (list.length === 0) return null;
        const cfg = TYPE_CONFIG[type];
        return (
          <div key={type} className="cach-cuc-group" style={toneStyle(cfg)}>
            <h3 className="group-label">
              {cfg.icon} {cfg.label} ({list.length})
            </h3>
            <div className="cach-cuc-grid">
              {list.map(formation => {
                const index = grouped[type].indexOf(formation);
                const detailId = `${instanceId}-${type}-${index}`;
                const starsId = `${detailId}-stars`;
                const isExpanded = expanded?.key === requestKey && expanded?.id === detailId;
                const isHighlighted = highlightedId != null && highlightedId === formation.id;
                return (
                <div
                  key={formation.id}
                  className={`cach-cuc-card ${isExpanded ? 'expanded' : ''} ${isHighlighted ? 'highlighted' : ''}`}
                >
                  <button type="button" className="card-top cach-cuc-toggle" aria-expanded={isExpanded} aria-controls={detailId} onClick={() => setExpanded(isExpanded ? null : { key: requestKey, id: detailId })}>
                    <span className="card-icon" aria-hidden="true">{cfg.icon}</span>
                    <strong className="card-name">{formation.name}</strong>
                    <span className="card-arrow" aria-hidden="true">{isExpanded ? '▲' : '▼'}</span>
                  </button>
                  {formation.placements.length > 0 && (
                    <div className="card-stars">
                      <p className="formula-label" id={starsId}>Sao tham gia</p>
                      <ul aria-labelledby={starsId}>
                        {formation.placements.map((placement, placementIndex) => (
                          <li key={`${placement.starId ?? placement.star}-${placementIndex}`}>
                            {placement.star}
                            {placement.palaces.length > 0 && ` — ${placement.palaces.map(id => palacePhrase(chartData, id)).join(', ')}`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {formation.anchorPalaceId && (
                    <p className="card-desc card-anchor">Cung đối chiếu: {palaceText(chartData, formation.anchorPalaceId, { withBranch: false })}</p>
                  )}
                  {typeof onNavigateAnchor === 'function' && hasPalace(formation.anchorPalaceId) && <button type="button" className="cach-cuc-anchor" onClick={() => onNavigateAnchor(formation.anchorPalaceId, formation.id)}>
                    Đến cung đối chiếu: {palaceText(chartData, formation.anchorPalaceId, { withBranch: false })}
                  </button>}
                  <p className="card-desc card-grade">{gradeLabel(formation.gradeStatus)}</p>
                  <p className="card-desc card-status">{certaintyLabel(formation.certainty)}</p>
                  {resourceLoading
                    ? <p className="card-desc card-pending">Đang kiểm tra trạng thái phát hành lời luận cho cách cục này.</p>
                    : resourceUnavailable
                      ? <p className="card-desc card-unavailable">Chưa tải được trạng thái phát hành lời luận cho cách cục này.</p>
                      : isFormationReleased(formation)
                        ? <p className="card-desc card-released">Cách cục này đã có lời luận song song phát hành (xem tại mục Diễn giải theo cung / Tầng 7).</p>
                        : <p className="card-desc card-withheld">Lời luận cho cách cục này chưa được phát hành.</p>}
                  {typeof onHighlight === 'function' && (
                    <button type="button" className="cach-cuc-highlight" aria-pressed={isHighlighted} aria-label={`Xem trên lá số: ${formation.name}`} onClick={() => onHighlight(isHighlighted ? null : formation.id)}>
                      {isHighlighted ? 'Bỏ đánh dấu trên lá số' : 'Xem trên lá số'}
                    </button>
                  )}
                    <div className="card-detail" id={detailId} hidden={!isExpanded}>
                      <span className="formula-label">Chi tiết kỹ thuật</span>
                      <span className="card-source">{sourceLine(formation)}</span>
                      {formation.sourceProfile && <span className="card-source">Mã hồ sơ: <code>{formation.sourceProfile}</code></span>}
                    </div>
                </div>
              ); })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
