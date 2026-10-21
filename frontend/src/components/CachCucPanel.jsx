import React, { useEffect, useId, useRef, useState } from 'react';
import { API_BASE } from '../apiBase';
import { FORMATION_TYPES, certaintyLabel, gradeLabel, mapFormations, palacePhrase, palaceText } from '../tuvi/formationModel';
import './CachCucPanel.css';

// Presentation tones only; the type classification itself comes from the API.
const TYPE_CONFIG = {
  cat_cach:       { label: 'Cát Cách',       color: '#755512', bg: '#f8f1df', icon: '✦' },
  dac_biet_cach:   { label: 'Đặc Biệt Cách', color: '#663b74', bg: '#f4ecf6', icon: '◈' },
  hung_bai_cach:   { label: 'Hung Bại Cách', color: '#674339', bg: '#f7f0eb', icon: '◇' },
};
const toneStyle = cfg => ({ '--tone': cfg.color, '--tone-soft': cfg.bg });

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
  const profile = formation.sourceProfile ?? 'chưa khai báo';
  return formation.formulaVersion
    ? `Hồ sơ nguồn: ${profile} · phiên bản công thức ${formation.formulaVersion}`
    : `Hồ sơ nguồn: ${profile}`;
}

export default function CachCucPanel({ chartData, userInfo, onFormations, highlightedId = null, onHighlight }) {
  const chartKey = chartFingerprint(chartData, userInfo);
  const instanceId = useId();
  const [retry, setRetry] = useState(0);
  const requestKey = `${chartKey}:${retry}`;
  const [result, setResult] = useState({ key: '', formations: [], error: '' });
  const [expanded, setExpanded] = useState(null);
  const [palaceFilter, setPalaceFilter] = useState({ key: '', value: '' });
  const heading = useRef(null);
  const retryButton = useRef(null);
  const focusAfterRetry = useRef(null);
  const onFormationsRef = useRef(onFormations);
  const loading = Boolean(chartData?.tuviInfo?.boxes) && result.key !== requestKey;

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
    if (!chartData?.tuviInfo?.boxes) return;

    const { boxes, menh } = chartData.tuviInfo;
    let menhChi = '';
    Object.values(boxes).forEach(box => {
      if (box.cungName?.includes('MỆNH')) {
        menhChi = box.chi || box.chiName || '';
      }
    });

    const key = requestKey;
    const controller = new AbortController();
    onFormationsRef.current?.([]);
    fetch(`${API_BASE}/api/combinations/match`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        boxes,
        menhIndex: menh,
        menhChi
      })
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error('Invalid combination response');
        return mapFormations(data);
      })
      .then(formations => {
        if (controller.signal.aborted) return;
        setResult({ key, formations, error: '' });
        setExpanded(null);
        onFormationsRef.current?.(formations);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setResult({ key, formations: [], error: 'Không tải được cách cục. Vui lòng thử lại.' });
        onFormationsRef.current?.([]);
      });
    return () => controller.abort();
  }, [chartData, requestKey]);

  const formations = result.key === requestKey ? result.formations : [];
  const error = result.key === requestKey ? result.error : '';

  if (!chartData) return null;

  const palaceOptions = [...new Set(formations.flatMap(f => f.palaceIds))].sort((a, b) => a - b);
  const chosen = palaceFilter.key === chartKey ? Number(palaceFilter.value) : 0;
  const activePalace = palaceOptions.includes(chosen) ? chosen : 0;
  const visible = activePalace ? formations.filter(f => f.palaceIds.includes(activePalace)) : formations;
  const filterId = `${instanceId}-palace-filter`;

  const grouped = Object.fromEntries(FORMATION_TYPES.map(type => [type, formations.filter(f => f.type === type)]));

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

      <p className="cach-cuc-boundary">Chỉ đối chiếu cấu trúc sao, không phải lời luận về cuộc đời. Các nhãn Cát / Hung là tên phân loại truyền thống; lời luận công khai chưa được phát hành.</p>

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

      {!loading && palaceOptions.length > 0 && (
        <div className="cach-cuc-filter">
          <label htmlFor={filterId}>Lọc theo cung</label>
          <select id={filterId} value={activePalace || ''} onChange={event => setPalaceFilter({ key: chartKey, value: event.target.value })}>
            <option value="">Tất cả cung</option>
            {palaceOptions.map(id => <option key={id} value={id}>{palaceText(chartData, id)}</option>)}
          </select>
          {activePalace > 0 && <span className="cach-cuc-filter-count" role="status">Đang hiển thị {visible.length} / {formations.length} cách cục</span>}
        </div>
      )}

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
                  <p className="card-desc card-grade">{gradeLabel(formation.gradeStatus)}</p>
                  <p className="card-desc card-status">{certaintyLabel(formation.certainty)}</p>
                  <p className="card-desc card-withheld">Lời luận cho cách cục này chưa được phát hành.</p>
                  {typeof onHighlight === 'function' && (
                    <button type="button" className="cach-cuc-highlight" aria-pressed={isHighlighted} aria-label={`Xem trên lá số: ${formation.name}`} onClick={() => onHighlight(isHighlighted ? null : formation.id)}>
                      Xem trên lá số
                    </button>
                  )}
                    <div className="card-detail" id={detailId} hidden={!isExpanded}>
                      <span className="formula-label">Chi tiết kỹ thuật</span>
                      <span className="card-source">{sourceLine(formation)}</span>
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
