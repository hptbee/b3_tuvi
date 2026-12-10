import { memo, useId, useMemo, useRef, useState } from 'react';
import { YEAR_BRANCHES } from './structuredAnalysisContract.js';
import { mapChart, palaceTitle } from '../tuvi/chartModel.js';
import { contextualStarId, functionPalaceId } from '../tuvi/contextualInterpretations.js';
import { EPISTEMIC_BADGES, EPISTEMIC_BADGE_IDS, badgeForV3Reading, getEpistemicBadge } from '../tuvi/epistemicBadges.js';
import {
  FORMATION_LIFECYCLE_BADGES,
  READING_LAYERS,
  SCHOOL_VIEWS,
  buildControlledSummaryModel,
  buildFormationLayerModel,
  buildLaiNhanModel,
  buildStarSystemSummary,
  buildTemporalDisplayModel,
  buildTuHoaAndFlyingSummary,
  getPalaceGeometry,
  majorStarsOf,
  supportingStarsOf,
} from '../tuvi/readingLayers.js';
import { mapStarKnowledgeIdentity } from '../tuvi/starKnowledge.js';
import useStarKnowledge from '../tuvi/useStarKnowledge.js';
import useV3PublicInterpretations from '../tuvi/useV3PublicInterpretations.js';
import ReleasedV3Readings from './ReleasedV3Readings';
import PublicProvenanceNote from './PublicProvenanceNote';
import { ReleasedStarKnowledge } from './StarMeaningPanel';
import { STATUS_TEXT, starKnowledgePresentation } from './starKnowledgePresentation';
import './ElevenLayerReadingHub.css';

const RETRYABLE_STAR_STATUSES = ['network_failure', 'server_error', 'rate_limited'];
const ERROR_STAR_STATUSES = ['network_failure', 'server_error', 'rate_limited', 'invalid_response'];

function ReadingsFetchState({ status, retry }) {
  if (status === 'loading') {
    return <p className="hub-neutral-box" role="status">Đang tải diễn giải đã phát hành...</p>;
  }
  if (status === 'invalid_response') {
    return (
      <div className="hub-neutral-box" role="alert">
        <p>Không tải được diễn giải đã phát hành (dữ liệu phản hồi không hợp lệ).</p>
        {typeof retry === 'function' && (
          <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
        )}
      </div>
    );
  }
  if (status === 'unavailable' || status === 'error') {
    return (
      <div className="hub-neutral-box" role="alert">
        <p>Không tải được diễn giải đã phát hành.</p>
        {typeof retry === 'function' && (
          <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
        )}
      </div>
    );
  }
  return null;
}

function EpistemicBadge({ badgeId }) {
  const badge = getEpistemicBadge(badgeId);
  return (
    <span className={`epistemic-badge epistemic-badge--${badge.tone}`} data-epistemic={badge.id}>
      {badge.label}
    </span>
  );
}

function GeneralStarDisclosure({ star }) {
  const [open, setOpen] = useState(false);
  const canLoad = Boolean(star && mapStarKnowledgeIdentity(star));
  const { knowledge, retry } = useStarKnowledge(star, Boolean(canLoad && open));
  if (!star || !canLoad) return null;
  const { available, status } = starKnowledgePresentation(star, knowledge);
  const isError = ERROR_STAR_STATUSES.includes(status);
  const retryable = RETRYABLE_STAR_STATUSES.includes(status);
  return (
    <details
      className="hub-details hub-general-knowledge"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Kiến thức chung về sao {star.name}</summary>
      <p className="hub-muted">Tham khảo chung về sao, không thay thế diễn giải riêng tại cung đang xem.</p>
      {open && status === 'loading' && <p role="status">Đang tải kiến thức chung về sao…</p>}
      {open && !available && status !== 'loading' && (
        isError ? (
          <div className="hub-neutral-box" role="alert">
            <p>{STATUS_TEXT[status] || 'Kiến thức chung về sao này hiện chưa khả dụng.'}</p>
            {retryable && typeof retry === 'function' && (
              <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
            )}
          </div>
        ) : (
          <p role="status">{STATUS_TEXT[status] || 'Kiến thức chung về sao này hiện chưa khả dụng.'}</p>
        )
      )}
      {open && available && (
        <div className="hub-general-body">
          <PublicProvenanceNote provenance={knowledge.record.provenance} />
          <ReleasedStarKnowledge star={star} knowledge={knowledge} progressive showProvenance={false} />
        </div>
      )}
    </details>
  );
}

function SupportingStarContextualPanel({ star, palace, committedChart, committedBirth, chartReadings }) {
  const starId = contextualStarId(star);
  const palaceId = functionPalaceId(palace);
  const selected = useMemo(() => ({ starId, palaceId }), [starId, palaceId]);
  const batchStatus = chartReadings?.status ?? 'idle';
  const batchEntry = batchStatus === 'available'
    ? (chartReadings.palaces?.find((p) => p.palaceId === palaceId)
      ?.readings?.find((r) => r.selection?.starId === starId) || null)
    : null;
  const natalUncertain = committedChart?.calendar?.certainty === 'BOUNDARY_UNCERTAIN';
  const batchLoading = batchStatus === 'loading';
  const batchInvalid = batchStatus === 'invalid_response';
  const batchFailed = batchStatus === 'unavailable' || batchStatus === 'error';
  const needSingle = Boolean(
    star && palace && !batchEntry && !batchLoading && !batchInvalid && !batchFailed
    && !natalUncertain && starId && palaceId,
  );
  const single = useV3PublicInterpretations(needSingle ? committedChart : null, needSingle ? committedBirth : null, selected);

  const interpretations = batchEntry ? (batchEntry.interpretations ?? []) : (single.interpretations ?? []);
  const undetermined = batchEntry ? batchEntry.undetermined === true : single.undetermined === true;
  const loading = batchLoading || (!batchEntry && single.status === 'loading');
  const invalidResponse = batchInvalid || (!batchEntry && single.status === 'invalid_response');
  const fetchError = batchFailed || (!batchEntry && (single.status === 'error' || single.status === 'unavailable'));
  const uncertain = natalUncertain || batchEntry?.availability === 'not_evaluable' || single.status === 'uncertain';
  const retryFn = batchFailed || batchInvalid ? chartReadings?.retry : single.retry;
  const primaryBadge = interpretations.length > 0 ? badgeForV3Reading(interpretations[0]) : EPISTEMIC_BADGES.unresolved;

  if (!star || !palace) {
    return <p className="hub-muted">Không có phụ tinh trong cung đang đối chiếu.</p>;
  }

  return (
    <div className="hub-star-reading-wrap">
      <div className="hub-inline-meta">
        <strong>{star.name}</strong> tại cung <strong>{palaceTitle(palace)}</strong>
        <EpistemicBadge badgeId={primaryBadge.id} />
      </div>
      {loading && <p className="hub-neutral-box" role="status">Đang tải diễn giải đã phát hành...</p>}
      {!loading && invalidResponse && (
        <div className="hub-neutral-box" role="alert">
          <p>Không tải được diễn giải đã phát hành (dữ liệu phản hồi không hợp lệ).</p>
          {typeof retryFn === 'function' && (
            <button type="button" className="secondary-button" onClick={retryFn}>Thử lại</button>
          )}
        </div>
      )}
      {!loading && !invalidResponse && fetchError && (
        <div className="hub-neutral-box" role="alert">
          <p>Không tải được diễn giải đã phát hành.</p>
          {typeof retryFn === 'function' && (
            <button type="button" className="secondary-button" onClick={retryFn}>Thử lại</button>
          )}
        </div>
      )}
      {!loading && !invalidResponse && !fetchError && interpretations.length > 0 && (
        <ReleasedV3Readings
          interpretations={interpretations}
          undetermined={undetermined}
          starName={star.name}
          palaceName={palaceTitle(palace)}
        />
      )}
      {!loading && !invalidResponse && !fetchError && interpretations.length === 0 && (
        <p className="hub-neutral-box" role="status">
          {uncertain
            ? 'Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho phụ tinh này tại cung này.'
            : 'Chưa có diễn giải đã phát hành cho lựa chọn này. Hệ thống không tự thay thế bằng kiến thức chung.'}
        </p>
      )}
      <GeneralStarDisclosure key={`sup:${palace.id}:${star.key}`} star={star} />
    </div>
  );
}

function handleTabListKeyDown(event, items, currentIndex, onSelect, refs) {
  let next = null;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    next = (currentIndex + 1) % items.length;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    next = (currentIndex - 1 + items.length) % items.length;
  } else if (event.key === 'Home') {
    next = 0;
  } else if (event.key === 'End') {
    next = items.length - 1;
  }
  if (next === null) return;
  event.preventDefault();
  onSelect(items[next].id);
  refs.current[next]?.focus();
}

function ElevenLayerReadingHub({
  chartData,
  userInfo,
  chartReadings = null,
  analysis = null,
  formations = [],
  formationsStatus = 'ready',
  selection = null,
  onNavigateAnchor = null,
}) {
  const baseId = useId();
  const chart = useMemo(() => mapChart(chartData), [chartData]);
  const committedChart = useMemo(
    () => (chart ? { ...chart, calendar: chartData?.calendar ?? null } : null),
    [chart, chartData?.calendar],
  );
  const [schoolView, setSchoolView] = useState('nam_phai');
  const [activeLayerId, setActiveLayerId] = useState('la_so');
  const selectionSig = `${selection?.palaceId ?? ''}:${selection?.star?.key ?? ''}`;
  const [localPick, setLocalPick] = useState({ chart: null, sig: '', palacePos: null, majorKey: null, supportingKey: null });
  const [yearBranchPick, setYearBranchPick] = useState({ chart: null, branch: '' });

  const pickMatchesSelection = localPick.chart === chartData && localPick.sig === selectionSig;
  const pickedPalacePos = pickMatchesSelection ? localPick.palacePos : null;
  const pickedMajorKey = pickMatchesSelection ? localPick.majorKey : null;
  const pickedSupportingKey = pickMatchesSelection ? localPick.supportingKey : null;
  const viewYearBranch = yearBranchPick.chart === chartData ? yearBranchPick.branch : '';

  const schoolTabRefs = useRef([]);
  const layerTabRefs = useRef([]);

  const activePalacePos = useMemo(() => {
    if (!chart?.palaces) return null;
    if (pickedPalacePos && chart.palaces[pickedPalacePos]) return pickedPalacePos;
    if (selection?.palaceId && chart.palaces[selection.palaceId]) return selection.palaceId;
    if (chart.menhId && chart.palaces[chart.menhId]) return chart.menhId;
    const firstKey = Object.keys(chart.palaces)[0];
    return firstKey ? Number(firstKey) : null;
  }, [chart, pickedPalacePos, selection?.palaceId]);

  const activePalace = activePalacePos && chart?.palaces ? chart.palaces[activePalacePos] : null;
  const activeFnId = activePalace ? functionPalaceId(activePalace) : null;

  const palaceMajors = useMemo(() => majorStarsOf(activePalace), [activePalace]);
  const palaceSupportings = useMemo(() => supportingStarsOf(activePalace), [activePalace]);

  const selectedStarKey = selection?.star?.key ?? null;
  const activeMajorStar = useMemo(() => {
    if (!palaceMajors.length) return null;
    if (pickedMajorKey) {
      const hit = palaceMajors.find((s) => s.key === pickedMajorKey);
      if (hit) return hit;
    }
    if (selectedStarKey) {
      const hit = palaceMajors.find((s) => s.key === selectedStarKey);
      if (hit) return hit;
    }
    return palaceMajors[0];
  }, [palaceMajors, pickedMajorKey, selectedStarKey]);

  const activeSupportingStar = useMemo(() => {
    if (!palaceSupportings.length) return null;
    if (pickedSupportingKey) {
      const hit = palaceSupportings.find((s) => s.key === pickedSupportingKey);
      if (hit) return hit;
    }
    if (selectedStarKey) {
      const hit = palaceSupportings.find((s) => s.key === selectedStarKey);
      if (hit) return hit;
    }
    return palaceSupportings[0];
  }, [palaceSupportings, pickedSupportingKey, selectedStarKey]);

  const geometry = useMemo(
    () => getPalaceGeometry(chart, activePalacePos, analysis),
    [chart, activePalacePos, analysis],
  );
  const starSystem = useMemo(
    () => buildStarSystemSummary(chart, activePalacePos),
    [chart, activePalacePos],
  );
  const formationModel = useMemo(
    () => buildFormationLayerModel(chartReadings, formations),
    [chartReadings, formations],
  );
  const tuHoaSummary = useMemo(
    () => buildTuHoaAndFlyingSummary(chart, chartData?.lunarInfo, chartData?.calendar),
    [chart, chartData?.lunarInfo, chartData?.calendar],
  );
  const laiNhan = useMemo(
    () => buildLaiNhanModel(chart, chartData?.lunarInfo, schoolView, chartData?.calendar),
    [chart, chartData?.lunarInfo, schoolView, chartData?.calendar],
  );
  const temporalModel = useMemo(
    () => buildTemporalDisplayModel(chart, viewYearBranch),
    [chart, viewYearBranch],
  );
  const controlledSummary = useMemo(
    () => buildControlledSummaryModel(chart, chartReadings),
    [chart, chartReadings],
  );

  if (!chart || !Object.keys(chart.palaces).length) return null;

  const activeSchool = SCHOOL_VIEWS.find((s) => s.id === schoolView) || SCHOOL_VIEWS[0];
  const activeLayer = READING_LAYERS.find((l) => l.id === activeLayerId) || READING_LAYERS[0];
  const schoolPanelId = `${baseId}-school-panel`;
  const layerPanelId = `${baseId}-layer-panel`;

  const menhPalace = chart.menhId ? chart.palaces[chart.menhId] : null;
  const thanPalace = chart.thanId ? chart.palaces[chart.thanId] : null;
  const lunar = chartData?.lunarInfo;
  const tv = chartData?.tuviInfo;
  const cucLabel = chartData?.normalizedChart?.cuc?.name
    || (typeof tv?.cucInfo === 'string' && tv.cucInfo.trim() ? tv.cucInfo : null)
    || 'Chưa xác định';
  const amDuongLabel = tv?.textAmDuong || 'Theo thiên can năm sinh & giới tính';
  const calendarUncertain = chartData?.calendar?.certainty === 'BOUNDARY_UNCERTAIN';

  const readingsStatus = chartReadings?.status ?? 'idle';
  const chartWideUncertain = readingsStatus === 'available'
    && chartReadings.availability === 'not_evaluable'
    && !(chartReadings.palaces ?? []).some((p) => (p.readings ?? []).length > 0);
  const activeMajorReading = activeMajorStar && activeFnId && readingsStatus === 'available'
    ? chartReadings.palaces?.find((p) => p.palaceId === activeFnId)
      ?.readings?.find((r) => r.selection?.starId === contextualStarId(activeMajorStar)) || null
    : null;
  const activeMajorItems = activeMajorReading?.availability === 'released' ? activeMajorReading.interpretations : [];
  const activeMajorBadgeId = activeMajorItems.length > 0
    ? badgeForV3Reading(activeMajorItems[0]).id
    : 'unresolved';

  const palaceOptions = Object.values(chart.palaces).sort((a, b) => a.id - b.id);

  const renderPalacePicker = () => (
    <div className="hub-layer-controls">
      <label className="hub-control-label">
        Cung đang đối chiếu (11 tầng)
        <select
          value={activePalacePos ?? ''}
          onChange={(e) => {
            setLocalPick({
              chart: chartData,
              sig: selectionSig,
              palacePos: Number(e.target.value),
              majorKey: null,
              supportingKey: null,
            });
          }}
        >
          {palaceOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {palaceTitle(p)} ({p.branchName || `vị trí ${p.id}`})
            </option>
          ))}
        </select>
      </label>
      {typeof onNavigateAnchor === 'function' && activePalace && (
        <button
          type="button"
          className="secondary-button hub-jump-btn"
          onClick={() => onNavigateAnchor(activePalace.id)}
        >
          Mở cung {palaceTitle(activePalace)} trên lá số
        </button>
      )}
    </div>
  );

  let layerBadgeId = activeLayer.defaultBadge;
  if (activeLayerId === 'chinh_tinh') layerBadgeId = activeMajorBadgeId;
  else if (activeLayerId === 'trung_chau_tinh_he' && starSystem) layerBadgeId = starSystem.regimeDBBadge;
  else if (activeLayerId === 'cach_cuc') {
    layerBadgeId = readingsStatus === 'loading' || readingsStatus === 'error' || readingsStatus === 'unavailable' || readingsStatus === 'invalid_response'
      ? 'unresolved'
      : formationModel.releasedPeers.length > 0 ? 'source_conditional' : 'structural_analysis';
  } else if (activeLayerId === 'tu_hoa_phi_tinh') {
    layerBadgeId = tuHoaSummary.uncertainCalendar ? 'unresolved' : 'structural_analysis';
  } else if (activeLayerId === 'lai_nhan_cung') {
    layerBadgeId = laiNhan.uncertainCalendar ? 'unresolved' : 'school_specific';
  }

  return (
    <section
      id="eleven-layer-hub"
      className="panel eleven-layer-hub"
      aria-labelledby={`${baseId}-heading`}
    >
      <div className="panel-header hub-header">
        <div className="hub-header-top">
          <div>
            <p className="section-kicker">KHUNG ĐỌC 11 TẦNG CÓ KIỂM SOÁT</p>
            <h2 id={`${baseId}-heading`}>Không gian đọc lá số theo 11 tầng</h2>
          </div>
          <details className="hub-badge-legend">
            <summary>6 mức độ căn cứ</summary>
            <ul className="hub-legend-list">
              {EPISTEMIC_BADGE_IDS.map((id) => (
                <li key={id}>
                  <EpistemicBadge badgeId={id} />
                  <span>{EPISTEMIC_BADGES[id].shortDesc}</span>
                </li>
              ))}
            </ul>
          </details>
        </div>

        <div className="hub-school-bar">
          <span className="hub-bar-label" id={`${baseId}-school-label`}>Trường phái đang xem:</span>
          <div
            className="hub-school-tablist"
            role="tablist"
            aria-labelledby={`${baseId}-school-label`}
          >
            {SCHOOL_VIEWS.map((school, idx) => {
              const selected = school.id === schoolView;
              return (
                <button
                  key={school.id}
                  ref={(node) => { schoolTabRefs.current[idx] = node; }}
                  id={`${baseId}-school-${school.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={schoolPanelId}
                  tabIndex={selected ? 0 : -1}
                  className={`hub-school-tab${selected ? ' is-active' : ''}`}
                  onClick={() => setSchoolView(school.id)}
                  onKeyDown={(e) => handleTabListKeyDown(e, SCHOOL_VIEWS, idx, setSchoolView, schoolTabRefs)}
                >
                  {school.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        id={schoolPanelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-school-${activeSchool.id}`}
        className="hub-body"
      >
        <p className="hub-school-summary" role="status" aria-live="polite">
          <strong>{activeSchool.label}:</strong> {activeSchool.summary}
        </p>

        <div
          className="hub-layer-tablist"
          role="tablist"
          aria-label="11 tầng đọc lá số"
        >
          {READING_LAYERS.map((layer, idx) => {
            const selected = layer.id === activeLayerId;
            return (
              <button
                key={layer.id}
                ref={(node) => { layerTabRefs.current[idx] = node; }}
                id={`${baseId}-layer-${layer.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={layerPanelId}
                tabIndex={selected ? 0 : -1}
                className={`hub-layer-tab${selected ? ' is-active' : ''}`}
                onClick={() => setActiveLayerId(layer.id)}
                onKeyDown={(e) => handleTabListKeyDown(e, READING_LAYERS, idx, setActiveLayerId, layerTabRefs)}
              >
                <span className="hub-layer-num">{layer.number}</span>
                <span>{layer.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div
          id={layerPanelId}
          role="tabpanel"
          aria-labelledby={`${baseId}-layer-${activeLayer.id}`}
          tabIndex={0}
          className="hub-layer-panel"
        >
          <header className="hub-layer-panel-header">
            <h3>
              Tầng {activeLayer.number}: {activeLayer.title}
            </h3>
            <div className="hub-badges-row">
              <EpistemicBadge badgeId={layerBadgeId} />
              <span className="hub-school-pill">{activeSchool.shortLabel}</span>
            </div>
          </header>

          {activeLayerId === 'la_so' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Bàn lá số 12 cung là điểm neo gốc cho mọi tầng đọc. Chọn bất kỳ sao hoặc cung nào trên lá số để đối chiếu chi tiết.
              </p>
              <dl className="hub-facts-grid">
                <div>
                  <dt>Cung Mệnh</dt>
                  <dd>{menhPalace ? `${palaceTitle(menhPalace)} (${menhPalace.branchName || `vị trí ${menhPalace.id}`})` : 'Chưa xác định'}</dd>
                </div>
                <div>
                  <dt>Cung Thân</dt>
                  <dd>{thanPalace ? `${palaceTitle(thanPalace)} (${thanPalace.branchName || `vị trí ${thanPalace.id}`})` : 'Chưa xác định'}</dd>
                </div>
                <div>
                  <dt>Cục &amp; Âm Dương</dt>
                  <dd>{cucLabel} · {amDuongLabel}</dd>
                </div>
                <div>
                  <dt>Trạng thái lịch</dt>
                  <dd>{calendarUncertain ? 'Gần ranh giới âm lịch — cần lưu ý độ chắc chắn' : 'Đã tính theo quy ước giờ Việt Nam'}</dd>
                </div>
              </dl>
              <details className="hub-details">
                <summary>Phạm vi dữ liệu lá số 12 cung</summary>
                <p>
                  Lá số hiện có {palaceOptions.length} cung từ máy chủ. Toàn bộ phân tích cấu trúc ở các tầng sau chỉ đọc từ vị trí sao nguyên cục, không thay đổi sao tọa thủ và không chấm điểm tổng lá số.
                </p>
              </details>
            </div>
          )}

          {activeLayerId === 'menh_than_cuc' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Khung nguyên cục gồm cung Mệnh, lớp phủ cung Thân và số Cục. Hệ thống không áp đặt mốc cứng 30 tuổi chuyển từ Mệnh sang Thân.
              </p>
              <dl className="hub-facts-grid">
                <div>
                  <dt>Chính tinh tại Mệnh</dt>
                  <dd>{menhPalace ? (majorStarsOf(menhPalace).map((s) => s.name).join(', ') || 'Vô Chính Diệu') : 'Chưa xác định'}</dd>
                </div>
                <div>
                  <dt>Vị trí lớp phủ Thân</dt>
                  <dd>
                    {thanPalace
                      ? `Thân cư ${palaceTitle(thanPalace)} (${thanPalace.branchName || `vị trí ${thanPalace.id}`})${thanPalace.isMenh ? ' — Mệnh Thân đồng cung' : ' — lớp phủ, không phải cung thứ 13'}`
                      : 'Chưa xác định'}
                  </dd>
                </div>
                <div>
                  <dt>Cục nguyên cục</dt>
                  <dd>{cucLabel}</dd>
                </div>
                <div>
                  <dt>Can Chi năm sinh</dt>
                  <dd>{lunar?.canName && lunar?.chiName ? `${lunar.canName} ${lunar.chiName}` : 'Chưa xác định'}</dd>
                </div>
              </dl>
              <details className="hub-details">
                <summary>Lưu ý giữa các trường phái về mốc tuổi Mệnh – Thân</summary>
                <p>
                  Quan niệm dân gian thường nhắc mốc 30 tuổi chuyển trọng tâm sang cung Thân, nhưng các tài liệu cổ điển không thống nhất một ngưỡng tuổi cứng. Hệ thống giữ Mệnh và lớp phủ Thân song song, không cắt ngang theo tuổi 30 và không chọn một phái duy nhất làm mặc định.
                </p>
              </details>
            </div>
          )}

          {activeLayerId === 'chinh_tinh' && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              {palaceMajors.length > 1 && (
                <div className="hub-layer-controls">
                  <label className="hub-control-label">
                    Chọn chính tinh tại cung {palaceTitle(activePalace)}
                    <select
                      value={activeMajorStar?.key ?? ''}
                      onChange={(e) => setLocalPick({
                        chart: chartData,
                        sig: selectionSig,
                        palacePos: activePalacePos,
                        majorKey: e.target.value,
                        supportingKey: pickedSupportingKey,
                      })}
                    >
                      {palaceMajors.map((s) => (
                        <option key={s.key} value={s.key}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              {!activeMajorStar ? (
                <p className="hub-neutral-box" role="status">
                  Cung {palaceTitle(activePalace)} hiện không có chính tinh tọa thủ (Vô Chính Diệu). Hệ thống không tự mượn lời luận của sao đối cung để điền vào đây.
                </p>
              ) : (
                <div className="hub-star-reading-wrap">
                  {(readingsStatus === 'loading' || readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error') ? (
                    <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
                  ) : readingsStatus === 'idle' ? (
                    <p className="hub-neutral-box" role="status">Chọn hoặc lập lá số để xem diễn giải đã phát hành.</p>
                  ) : activeMajorItems.length > 0 ? (
                    <ReleasedV3Readings
                      interpretations={activeMajorItems}
                      undetermined={activeMajorReading?.undetermined === true}
                      starName={activeMajorStar.name}
                      palaceName={palaceTitle(activePalace)}
                    />
                  ) : (
                    <p className="hub-neutral-box" role="status">
                      {activeMajorReading?.availability === 'not_evaluable' || calendarUncertain || chartWideUncertain
                        ? `Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải của ${activeMajorStar.name} tại cung ${palaceTitle(activePalace)}.`
                        : 'Chưa có diễn giải đã phát hành cho lựa chọn này. Hệ thống không tự thay thế bằng kiến thức chung.'}
                    </p>
                  )}
                  <GeneralStarDisclosure key={`maj:${activePalace.id}:${activeMajorStar.key}`} star={activeMajorStar} />
                </div>
              )}
            </div>
          )}

          {activeLayerId === 'phu_tinh' && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              {palaceSupportings.length > 0 && (
                <div className="hub-layer-controls">
                  <label className="hub-control-label">
                    Chọn phụ tinh tại cung {palaceTitle(activePalace)}
                    <select
                      value={activeSupportingStar?.key ?? ''}
                      onChange={(e) => setLocalPick({
                        chart: chartData,
                        sig: selectionSig,
                        palacePos: activePalacePos,
                        majorKey: pickedMajorKey,
                        supportingKey: e.target.value,
                      })}
                    >
                      {palaceSupportings.map((s) => (
                        <option key={s.key} value={s.key}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <SupportingStarContextualPanel
                star={activeSupportingStar}
                palace={activePalace}
                committedChart={committedChart}
                committedBirth={userInfo}
                chartReadings={chartReadings}
              />
            </div>
          )}

          {activeLayerId === 'tam_phuong_tu_chinh' && geometry && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              <p className="hub-lead">
                Hình học hội chiếu của cung <strong>{geometry.self.title}</strong> ({geometry.self.branchName}): tam hợp, xung chiếu và nhị giáp.
              </p>
              <dl className="hub-facts-grid">
                <div>
                  <dt>Bản cung</dt>
                  <dd>{geometry.self.title} ({geometry.self.branchName}) — {geometry.self.majorStarNames.join(', ') || 'Vô Chính Diệu'}</dd>
                </div>
                <div>
                  <dt>Xung chiếu (đối cung)</dt>
                  <dd>
                    {geometry.xungChieu
                      ? `${geometry.xungChieu.title} (${geometry.xungChieu.branchName}) — ${geometry.xungChieu.majorStarNames.join(', ') || 'Vô Chính Diệu'}`
                      : 'Chưa xác định'}
                  </dd>
                </div>
                <div>
                  <dt>Tam hợp (2 cung chiếu)</dt>
                  <dd>
                    {geometry.tamHop.map((item) => `${item.title} (${item.branchName}: ${item.majorStarNames.join(', ') || 'Vô Chính Diệu'})`).join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt>Nhị giáp (2 cung kề)</dt>
                  <dd>
                    {geometry.giap.map((item) => `${item.title} (${item.branchName})`).join(' · ')}
                  </dd>
                </div>
              </dl>
              <details className="hub-details">
                <summary>Nguyên tắc phân biệt tọa thủ và hội chiếu</summary>
                <p>
                  Sao hội chiếu ở Tam hợp hoặc Xung chiếu chỉ mang ý nghĩa quan hệ hình học; không gộp thành sao tọa thủ tại bản cung và không cộng trừ cát hung.
                </p>
              </details>
            </div>
          )}

          {activeLayerId === 'trung_chau_tinh_he' && starSystem && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              <p className="hub-lead">
                Cấu trúc trục sao tại cung <strong>{starSystem.palaceTitle}</strong> trên trục <strong>{starSystem.axisLabel}</strong>: <strong>{starSystem.systemLabel}</strong>.
              </p>
              <div className="hub-two-regime-grid">
                <article className="hub-card">
                  <h4>Chế độ đối chiếu nguồn Nam Phái</h4>
                  <EpistemicBadge badgeId="source_conditional" />
                  <p>{starSystem.regimeDALabel}.</p>
                </article>
                <article className="hub-card">
                  <h4>Chế độ cấu trúc tinh hệ có kiểm soát</h4>
                  <EpistemicBadge badgeId={starSystem.regimeDBBadge} />
                  <p>{starSystem.regimeDBStatusVi}</p>
                </article>
              </div>
              <details className="hub-details">
                <summary>Minh bạch nguồn và giới hạn Trung Châu</summary>
                <p>
                  Trạng thái xác minh bản in Trung Châu Phái: chưa đối chiếu trực tiếp. Hệ thống không phát sinh lời luận Trung Châu chưa xác minh, giữ khóa chưa tách biến thể cho các cung Phụ mẫu, Nô bộc, Huynh đệ, và tuyệt đối không đổi sao tọa thủ của cung Vô Chính Diệu.
                </p>
              </details>
            </div>
          )}

          {activeLayerId === 'cach_cuc' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Cách cục đã phát hành được hiển thị song song cùng đơn tinh (không triệt tiêu cát hung, không chấm điểm). Tổ hợp cấu trúc chưa phát hành luôn ghi rõ trạng thái vòng đời cách cục.
              </p>
              {(readingsStatus === 'loading' || readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error') ? (
                <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
              ) : formationModel.releasedPeers.length > 0 ? (
                <div className="hub-released-formations">
                  <p className="hub-section-label">Cách cục đã phát hành trên lá số ({formationModel.releasedPeers.length})</p>
                  {formationModel.releasedPeers.map((entry, idx) => (
                    <div key={`${entry.palaceId}:${entry.starId}:${idx}`} className="hub-formation-peer-block">
                      <div className="hub-inline-meta">
                        <span className={`hub-lifecycle-badge hub-lifecycle--${entry.lifecycle.tone}`}>
                          {entry.lifecycle.label}
                        </span>
                        <EpistemicBadge badgeId="source_conditional" />
                      </div>
                      <ReleasedV3Readings
                        interpretations={[entry.item]}
                        starName={entry.starName}
                        palaceName={entry.palaceName}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="hub-neutral-box" role="status">
                  Chưa có lời luận cách cục đã phát hành áp dụng trên lá số này.
                </p>
              )}

              <h4>Đối chiếu cấu trúc &amp; trạng thái Thành–Phá–Biến ({formationsStatus === 'ready' ? formationModel.structuralMatches.length : '…'})</h4>
              {formationsStatus === 'loading' ? (
                <p className="hub-neutral-box" role="status">Đang đối chiếu cách cục cấu trúc…</p>
              ) : formationsStatus !== 'ready' ? (
                <p className="hub-neutral-box" role="alert">
                  Thông tin cách cục cấu trúc tạm chưa có sẵn. Dùng nút tải lại ở phần cách cục bên dưới lá số.
                </p>
              ) : formationModel.structuralMatches.length > 0 ? (
                <ul className="hub-list">
                  {formationModel.structuralMatches.map((item) => (
                    <li key={item.id} className="hub-list-row">
                      <span><strong>{item.name}</strong></span>
                      <span className={`hub-lifecycle-badge hub-lifecycle--${item.lifecycle.tone}`}>
                        {item.lifecycle.label}
                      </span>
                      <EpistemicBadge badgeId="structural_analysis" />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="hub-muted">Chưa ghi nhận tổ hợp cấu trúc khớp trong bộ công thức đang hỗ trợ.</p>
              )}

              <details className="hub-details">
                <summary>Thang trạng thái Thành Cách – Phá Cách – Biến Cách – Cứu Giải</summary>
                <ul className="hub-list">
                  {Object.values(FORMATION_LIFECYCLE_BADGES).map((state) => (
                    <li key={state.id} className="hub-list-row">
                      <span className={`hub-lifecycle-badge hub-lifecycle--${state.tone}`}>{state.label}</span>
                      <span>
                        {state.id === 'thanh_cach' && 'Đủ điều kiện cấu trúc và nguồn theo nguyên văn.'}
                        {state.id === 'pha_cach' && 'Có yếu tố phá cách theo nguồn; luôn hiển thị song song không triệt tiêu.'}
                        {state.id === 'bien_cach' && 'Biến đổi dạng thức khi gặp tổ hợp phụ trợ có căn cứ nguồn.'}
                        {state.id === 'cuu_giai' && 'Có yếu tố cứu giải đồng hiện cùng phá cách, không cộng trừ điểm.'}
                        {state.id === 'unresolved' && 'Chưa đủ căn cứ nguồn để xác định trạng thái thành, phá, biến hay cứu giải.'}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}

          {activeLayerId === 'tu_hoa_phi_tinh' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                {tuHoaSummary.uncertainCalendar
                  ? 'Chưa xác định do ranh giới lịch không chắc chắn; hệ thống không suy tính Tứ Hóa hay đồ thị Phi Tinh khi năm âm lịch chưa chắc chắn.'
                  : <>Tứ Hóa nguyên cục theo thiên can năm sinh {tuHoaSummary.stemName ? <strong>{tuHoaSummary.stemName}</strong> : 'chưa xác định'}, kèm tóm tắt đồ thị Phi Tinh 12 cung / 48 cung-cạnh chỉ ở mức hình học.</>}
              </p>
              {tuHoaSummary.available ? (
                <>
                  <h4>Tứ Hóa nguyên cục — chỉ cấu trúc (Can {tuHoaSummary.stemName})</h4>
                  <ul className="hub-list">
                    {tuHoaSummary.natalSlots.map((slot) => (
                      <li key={slot.slotId} className="hub-list-row">
                        <span>
                          <strong>{slot.slotLabel}</strong>:{' '}
                          {slot.unanimous
                            ? `${slot.carrierName} — cung ${slot.palaceTitle}${slot.branchName ? ` (${slot.branchName})` : ''}`
                            : 'Chưa xác định'}
                        </span>
                        <EpistemicBadge badgeId={slot.badgeId} />
                        <span className="hub-muted">{slot.proseStatusVi}</span>
                      </li>
                    ))}
                  </ul>

                  <h4>Đồ thị Phi Tinh (chỉ cấu trúc hình học, không mở lời luận)</h4>
                  <dl className="hub-facts-grid">
                    <div>
                      <dt>Quy mô đồ thị</dt>
                      <dd>{tuHoaSummary.topology.nodeCount} cung (nút) · {tuHoaSummary.topology.edgeCount} cung-cạnh Tứ Hóa</dd>
                    </div>
                    <div>
                      <dt>Tự hóa hình học (tham chiếu)</dt>
                      <dd>Ly tâm: {tuHoaSummary.topology.lyTamCount} · Hướng tâm: {tuHoaSummary.topology.huongTamCount}</dd>
                    </div>
                    <div>
                      <dt>Độ phủ bảng Khâm Thiên</dt>
                      <dd>{tuHoaSummary.khamThienTotalSlots - tuHoaSummary.khamThienUnresolvedSlots}/{tuHoaSummary.khamThienTotalSlots} ô có chứng cứ · {tuHoaSummary.khamThienUnresolvedSlots}/{tuHoaSummary.khamThienTotalSlots} ô giữ trạng thái Chưa xác định</dd>
                    </div>
                    <div>
                      <dt>Tứ Hóa vận hạn</dt>
                      <dd>Chưa mở (chỉ áp dụng Tứ Hóa nguyên cục)</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <p className="hub-neutral-box" role="status">
                  {tuHoaSummary.noticeVi}
                </p>
              )}

              <details className="hub-details">
                <summary>Trạng thái phát hành 4 Tứ Hóa (chỉ cấu trúc, chưa có luận giải)</summary>
                <ul className="hub-list">
                  {tuHoaSummary.structuralSlots.map((slot) => (
                    <li key={slot.id} className="hub-list-row">
                      <span><strong>{slot.name}</strong>: {slot.statusVi}</span>
                      <EpistemicBadge badgeId="structural_analysis" />
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          )}

          {activeLayerId === 'lai_nhan_cung' && (
            <div className="hub-layer-content">
              {!laiNhan.projected ? (
                <div className="hub-neutral-box" role="status">
                  <p><strong>{laiNhan.noticeVi}</strong></p>
                  <p>{laiNhan.detailVi}</p>
                  {schoolView !== 'bac_phai' && (
                    <p className="hub-muted">
                      Để xem tọa độ cấu trúc Lai Nhân Cung (không kèm lời luận), hãy chuyển bộ chọn trường phái phía trên sang “Bắc Phái Phi Tinh (cấu trúc)”.
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <p className="hub-lead">
                    Tọa độ cấu trúc Lai Nhân Cung thuộc góc nhìn <strong>Bắc Phái Phi Tinh</strong> (chỉ quét từ Dần đến Hợi, loại trừ Tý và Sửu; không kèm lời luận).
                  </p>
                  <dl className="hub-facts-grid">
                    <div>
                      <dt>Cung Lai Nhân</dt>
                      <dd><strong>{laiNhan.palaceTitle}</strong> ({laiNhan.branchName}) — trùng can {laiNhan.stemName}</dd>
                    </div>
                    <div>
                      <dt>Quan hệ 1–6 (Nhất Lục cộng tông)</dt>
                      <dd>{laiNhan.nhatLucPartnerLabel || 'Chưa xác định'}</dd>
                    </div>
                    <div>
                      <dt>Quan hệ 1–9 (Khí số vị)</dt>
                      <dd>{laiNhan.khiSoViPartnerLabel || 'Chưa xác định'}</dd>
                    </div>
                    <div>
                      <dt>Phạm vi hiển thị</dt>
                      <dd>Chỉ đánh dấu cấu trúc — chưa phát hành lời luận</dd>
                    </div>
                  </dl>
                  <details className="hub-details">
                    <summary>Nguyên tắc tách biệt trường phái</summary>
                    <p>
                      Lai Nhân Cung chỉ hiển thị khi người dùng chủ động chọn góc nhìn Bắc Phái. Khi quay về Nam Phái Toàn Thư hoặc Trung Châu, tọa độ này ẩn hoàn toàn để tránh trộn lẫn học thuật.
                    </p>
                  </details>
                </>
              )}
            </div>
          )}

          {activeLayerId === 'dai_van_luu_nien' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Hiển thị vị trí tính toán cho Lưu Thái Tuế và đối chiếu song song hai quy ước Đại Vận mà không chọn phái thắng, không đưa ra dự đoán sự kiện hay ngày giờ cụ thể.
              </p>
              <div className="hub-layer-controls">
                <label className="hub-control-label">
                  Địa chi năm xem (Lưu Thái Tuế)
                  <select
                    value={viewYearBranch}
                    onChange={(e) => setYearBranchPick({ chart: chartData, branch: e.target.value })}
                  >
                    <option value="">Chưa chọn chi năm xem</option>
                    {YEAR_BRANCHES.map((branch) => (
                      <option key={branch} value={branch}>{branch}</option>
                    ))}
                  </select>
                </label>
              </div>
              {temporalModel.luuThaiTue ? (
                <p className="hub-highlight-line" role="status">
                  <strong>Lưu Thái Tuế ({temporalModel.luuThaiTue.branch}):</strong> cung <strong>{temporalModel.luuThaiTue.palaceTitle}</strong> — {temporalModel.luuThaiTue.note}
                </p>
              ) : (
                <p className="hub-muted">Chọn địa chi năm xem để đối chiếu tọa độ Lưu Thái Tuế trên 12 cung.</p>
              )}

              <h4>Đối chiếu song song quy ước Đại Vận (không chọn một phái thắng)</h4>
              <div className="hub-two-regime-grid">
                <article className="hub-card">
                  <h5>Quy ước cổ điển (Toàn Thư)</h5>
                  <EpistemicBadge badgeId="school_specific" />
                  <p>{temporalModel.daiVanParallel.classicalLabel}.</p>
                </article>
                <article className="hub-card">
                  <h5>Quy ước đối chiếu hiện đại</h5>
                  <EpistemicBadge badgeId="school_specific" />
                  <p>{temporalModel.daiVanParallel.modernLabel}.</p>
                </article>
              </div>

              <h4>Hạng mục vận hạn giữ trạng thái chưa mở</h4>
              <ul className="hub-list">
                {temporalModel.heldItems.map((item) => (
                  <li key={item.name} className="hub-list-row">
                    <span><strong>{item.name}:</strong> {item.status}</span>
                    <EpistemicBadge badgeId="unresolved" />
                  </li>
                ))}
              </ul>

              {temporalModel.daiVanParallel.decades.length > 0 && (
                <details className="hub-details">
                  <summary>Bảng nhãn 12 Đại Vận nguyên cục (chỉ tọa độ tuổi)</summary>
                  <ul className="hub-decades-grid">
                    {temporalModel.daiVanParallel.decades.map((d) => (
                      <li key={d.position}>
                        <strong>{d.classicalRange} tuổi:</strong> {d.title} ({d.branchName})
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}

          {activeLayerId === 'tong_hop_kiem_soat' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Bản tóm tắt cấu trúc toàn lá số theo nguyên tắc truy vết minh bạch: giữ song song cát và hung, không cộng trừ điểm số và không tạo lời luận tổng hợp tự do.
              </p>

              <div className="hub-two-regime-grid">
                <article className="hub-card">
                  <h4>Vô Chính Diệu (phạm vi hẹp cung Tử Tức)</h4>
                  <EpistemicBadge badgeId="structural_analysis" />
                  <p>
                    {controlledSummary.vcdStatus.tuTucIsVcd
                      ? `Cung Tử tức hiện Vô Chính Diệu (đối cung có: ${controlledSummary.vcdStatus.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao mượn đối cung chỉ tham chiếu, không làm thay đổi sao tọa thủ nguyên cục.`
                      : 'Cung Tử tức có chính tinh tọa thủ nguyên cục. Quy tắc mượn sao phổ quát cho các cung Vô Chính Diệu khác vẫn giữ trạng thái chưa xác định.'}
                  </p>
                </article>

                <article className="hub-card">
                  <h4>Truy vết diễn giải đã phát hành</h4>
                  <EpistemicBadge badgeId="unresolved" />
                  {(readingsStatus === 'loading' || readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error') ? (
                    <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
                  ) : (
                    <p>
                      Hiện có <strong>{controlledSummary.traceableSummary.releasedUnitCount}</strong> mục diễn giải đơn lẻ trên <strong>{controlledSummary.traceableSummary.releasedPalaceCount}</strong> cung (Cát: {controlledSummary.traceableSummary.favourableCount} · Hung: {controlledSummary.traceableSummary.unfavourableCount} · Trung tính/Hỗn hợp: {controlledSummary.traceableSummary.mixedOrNeutralCount}). Không cộng trừ cát hung, không chấm điểm số, và chưa phát hành lời luận tổng hợp toàn lá số.
                    </p>
                  )}
                </article>
              </div>

              <h4>Hình học 6+1 trục chuẩn</h4>
              <ul className="hub-axes-grid">
                {controlledSummary.axes.map((axis) => (
                  <li key={axis.id} className="hub-axis-item">
                    <strong>{axis.label}</strong>
                    <span>
                      {axis.palaceA ? `${axis.palaceA.majors.join(', ') || 'VCD'}` : '—'}
                      {' ⇄ '}
                      {axis.palaceB ? `${axis.palaceB.majors.join(', ') || 'VCD'}` : '—'}
                    </span>
                  </li>
                ))}
                {controlledSummary.thanOverlay && (
                  <li className="hub-axis-item hub-axis-item--than">
                    <strong>+1 Lớp phủ Thân</strong>
                    <span>
                      Thân cư {controlledSummary.thanOverlay.title}
                      {controlledSummary.thanOverlay.branchName ? ` (${controlledSummary.thanOverlay.branchName})` : ''}
                      {' — không phải cung thứ 13'}
                    </span>
                  </li>
                )}
              </ul>

              <details className="hub-details">
                <summary>Cam kết kiểm soát tổng hợp</summary>
                <p>
                  Mọi nhận định đã phát hành đều gắn với đúng sao và cung tương ứng. Các yếu tố cát và hung luôn hiển thị song song để người đọc tự đối chiếu; hệ thống không gán điểm số cuộc đời và không đưa ra kết luận y khoa, sinh sản hay tuổi thọ chắc chắn.
                </p>
              </details>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default memo(ElevenLayerReadingHub);
