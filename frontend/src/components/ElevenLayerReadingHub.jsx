import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { YEAR_BRANCHES } from './structuredAnalysisContract.js';
import { mapChart, palaceTitle } from '../tuvi/chartModel.js';
import { brightnessText } from '../tuvi/brightnessProvenance.js';
import { contextualStarId, functionPalaceId } from '../tuvi/contextualInterpretations.js';
import { EPISTEMIC_BADGES, EPISTEMIC_BADGE_IDS, badgeIdsForV3Readings, getEpistemicBadge, partitionV3Readings } from '../tuvi/epistemicBadges.js';
import {
  FORMATION_LIFECYCLE_BADGES,
  READING_LAYERS,
  SCHOOL_VIEWS,
  buildControlledSummaryModel,
  buildFormationLayerModel,
  buildLaiNhanModel,
  buildLayer1TuHoaAttribution,
  buildMenhThanCucModel,
  buildPalaceInteractionSummary,
  buildStarSystemSummary,
  buildTemporalDisplayModel,
  buildTuHoaAndFlyingSummary,
  formationPeerDedupeKey,
  getPalaceGeometry,
  isCalendarBoundaryUncertain,
  majorStarsOf,
  palaceByFunctionId,
  supportingStarsOf,
  supportingToneBucket,
} from '../tuvi/readingLayers.js';
import { certaintyLabel, gradeLabel } from '../tuvi/formationModel.js';
import { sourceProfileText } from '../tuvi/vocabulary.js';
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

function starNameWithBrightness(star) {
  const b = brightnessText(star);
  return b ? `${star.name} — ${b}` : star.name;
}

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

function FormationLifecycleBadges({ lifecycle }) {
  const primary = lifecycle || FORMATION_LIFECYCLE_BADGES.unresolved;
  const axes = Array.isArray(primary.activeAxes) ? primary.activeAxes : [];
  const heldAxes = Array.isArray(primary.heldAxes) ? primary.heldAxes : [];
  const extraAxes = axes.filter((ax) => ax.badge?.id && ax.badge.id !== primary.id);
  return (
    <span className="hub-lifecycle-group">
      <span className={`hub-lifecycle-badge hub-lifecycle--${primary.tone}`}>
        {primary.label}
      </span>
      {extraAxes.map((ax) => (
        <span key={ax.axis} className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>
          {ax.badge.label}
        </span>
      ))}
      {primary.hasSimultaneousBreakAndRescue && (
        <span className="hub-lifecycle-note-pill">
          Phá Cách &amp; Cứu Giải đồng hiện — không cộng trừ
        </span>
      )}
      {heldAxes.map((ax) => (
        <span key={`held-${ax.axis}`} className="hub-lifecycle-badge hub-lifecycle--unresolved">
          {ax.shortPillVi}
        </span>
      ))}
    </span>
  );
}

function regimeSummaryNoteVi({ hasExplicit, hasDerived, hasFormation }) {
  if (hasExplicit && hasDerived && hasFormation) {
    return 'Gồm luận giải theo sách cổ, suy dẫn có kiểm soát và cách cục hiển thị song song (tách biệt với kiến thức chung bên dưới).';
  }
  if (hasExplicit && hasDerived) {
    return 'Gồm cả luận giải theo sách cổ và suy dẫn có kiểm soát (tách biệt với kiến thức chung bên dưới).';
  }
  if (hasExplicit && hasFormation) {
    return 'Gồm luận giải theo sách cổ và cách cục hiển thị song song (không cộng trừ hay triệt tiêu; tách biệt kiến thức chung).';
  }
  if (hasDerived && hasFormation) {
    return 'Gồm suy dẫn có kiểm soát và cách cục hiển thị song song (chưa có nguyên văn đơn tinh tại cung này; không cộng trừ cát hung).';
  }
  if (hasDerived) {
    return 'Suy dẫn có kiểm soát — không thay thế nguyên văn sách cổ.';
  }
  if (hasFormation) {
    return 'Cách cục theo sách cổ hiển thị song song — chưa có diễn giải đơn tinh riêng tại cung này.';
  }
  return 'Luận giải theo sách cổ cho sao tại cung này (tách biệt với kiến thức chung bên dưới).';
}

function formatTuanTrietTag(item) {
  const markers = item?.tuanTriet?.markers;
  if (!Array.isArray(markers) || markers.length === 0) return '';
  return ` [${markers.join(' / ')}]`;
}

function TuanTrietMarkerPills({ tuanTriet }) {
  if (!tuanTriet?.hasMarker) return null;
  return (
    <>
      {tuanTriet.markers.map((marker) => (
        <span key={marker} className="hub-school-pill">An {marker}</span>
      ))}
    </>
  );
}

const HELD_VALUE_VI = 'Chưa xác định — tạm giữ do ranh giới lịch / giờ sinh chưa chắc chắn';
const HELD_TUAN_TRIET_VI = 'Tạm giữ dấu Tuần / Triệt do ranh giới lịch hoặc giờ sinh chưa chắc chắn';

function PalaceInteractionCard({ interaction, mode, onSwitchLayer, held = false }) {
  if (!interaction) return null;
  const { cohostingMajors, supportingStars, tamPhuongTuChinh, vcdBorrowing, tuanTriet, epistemicBadges } = interaction;
  const benNames = supportingStars.beneficial.map((s) => s.name);
  const advNames = supportingStars.adverse.map((s) => s.name);
  const otherNames = supportingStars.other.map((s) => s.name);
  const doiCung = tamPhuongTuChinh.doiCung;
  const tamHop = tamPhuongTuChinh.tamHop || [];

  return (
    <section
      className="hub-interaction-summary"
      aria-label={`Tương tác tại cung ${interaction.palaceTitle}`}
    >
      <div className="hub-inline-meta">
        <p className="hub-section-label hub-interaction-title">
          Tổng quan tương tác tại cung {interaction.palaceTitle} ({interaction.branchName})
        </p>
        <EpistemicBadge badgeId={epistemicBadges.occupancy} />
      </div>
      <dl className="hub-facts-grid hub-facts-grid--compact">
        <div>
          <dt>Chính tinh đồng cung</dt>
          <dd>
            {cohostingMajors.length > 0
              ? cohostingMajors.map(starNameWithBrightness).join(', ')
              : 'Vô Chính Diệu (không có chính tinh tọa thủ)'}
          </dd>
        </div>
        <div>
          <dt>Phụ tinh cùng cung</dt>
          <dd>
            {supportingStars.all.length === 0 ? (
              'Chưa ghi nhận phụ tinh'
            ) : (
              <>
                {benNames.length > 0 && <span>Cát/Phụ: {benNames.join(', ')}. </span>}
                {advNames.length > 0 && <span>Sát/Bại: {advNames.join(', ')}. </span>}
                {otherNames.length > 0 && <span>Khác: {otherNames.join(', ')}.</span>}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Tam Phương Tứ Chính</dt>
          <dd>
            {doiCung
              ? `Đối cung ${doiCung.title}: ${doiCung.majorStarNames.join(', ') || 'Vô Chính Diệu'}`
              : 'Đối cung: chưa xác định'}
            {tamHop.length > 0 && ` · Tam hợp: ${tamHop.map((item) => `${item.title} (${item.majorStarNames.join(', ') || 'VCD'})`).join(' / ')}`}
          </dd>
        </div>
        {tuanTriet && (
          <div>
            <dt>Tuần / Triệt tại bản cung</dt>
            <dd>
              {held ? (
                <div className="hub-inline-meta">
                  <span>{HELD_TUAN_TRIET_VI}</span>
                  <EpistemicBadge badgeId="unresolved" />
                </div>
              ) : (
                <>
                  <div className="hub-inline-meta">
                    <strong>{tuanTriet.summaryLabelVi}</strong>
                    <TuanTrietMarkerPills tuanTriet={tuanTriet} />
                    <EpistemicBadge badgeId={tuanTriet.badgeId} />
                  </div>
                  <p className="hub-muted">{tuanTriet.noteVi}</p>
                </>
              )}
            </dd>
          </div>
        )}
        <div>
          <dt>Trạng thái Vô Chính Diệu / mượn sao</dt>
          <dd>
            <EpistemicBadge badgeId={vcdBorrowing.badgeId} />{' '}
            <span>{vcdBorrowing.noteVi}</span>
          </dd>
        </div>
      </dl>
      {typeof onSwitchLayer === 'function' && (
        <div className="hub-inline-actions">
          {mode === 'major' && supportingStars.all.length > 0 && (
            <button
              type="button"
              className="secondary-button hub-inline-switch-btn"
              onClick={() => onSwitchLayer('phu_tinh')}
            >
              Xem {supportingStars.all.length} phụ tinh cùng cung →
            </button>
          )}
          {mode === 'supporting' && cohostingMajors.length > 0 && (
            <button
              type="button"
              className="secondary-button hub-inline-switch-btn"
              onClick={() => onSwitchLayer('chinh_tinh')}
            >
              Xem {cohostingMajors.length} chính tinh đồng cung →
            </button>
          )}
          <button
            type="button"
            className="secondary-button hub-inline-switch-btn"
            onClick={() => onSwitchLayer('tam_phuong_tu_chinh')}
          >
            Xem chi tiết Tam Phương Tứ Chính
          </button>
        </div>
      )}
    </section>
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

function SupportingStarContextualPanel({ star, palace, committedChart, committedBirth, chartReadings, lunarInfo = null, onResolvedState = null }) {
  const starId = contextualStarId(star);
  const palaceId = functionPalaceId(palace);
  const selected = useMemo(() => ({ starId, palaceId }), [starId, palaceId]);
  const batchStatus = chartReadings?.status ?? 'idle';
  const batchEntry = batchStatus === 'available'
    ? (chartReadings.palaces?.find((p) => p.palaceId === palaceId)
      ?.readings?.find((r) => r.selection?.starId === starId) || null)
    : null;
  const batchOnlyFormationPeers = Boolean(
    batchEntry
    && batchEntry.availability === 'released'
    && (batchEntry.interpretations?.length ?? 0) > 0
    && batchEntry.interpretations.every((it) => it.regime === 'formation_peer'),
  );
  const natalUncertain = isCalendarBoundaryUncertain(committedChart, lunarInfo);
  const batchLoading = batchStatus === 'loading';
  const batchInvalid = batchStatus === 'invalid_response';
  const batchFailed = batchStatus === 'unavailable' || batchStatus === 'error';
  const batchIdle = chartReadings != null && batchStatus === 'idle';
  const needSingle = Boolean(
    star && palace && (!batchEntry || batchOnlyFormationPeers) && !batchLoading && !batchInvalid && !batchFailed && !batchIdle
    && !natalUncertain && starId && palaceId,
  );
  const single = useV3PublicInterpretations(needSingle ? committedChart : null, needSingle ? committedBirth : null, selected);

  const interpretations = useMemo(() => {
    if (natalUncertain) return [];
    if (batchEntry && !batchOnlyFormationPeers) return batchEntry.interpretations ?? [];
    if (!batchOnlyFormationPeers) return single.interpretations ?? [];
    const merged = [...(single.interpretations ?? [])];
    const seen = new Set(merged.map((it) => JSON.stringify(it)));
    for (const peer of batchEntry?.interpretations ?? []) {
      const k = JSON.stringify(peer);
      if (!seen.has(k)) {
        seen.add(k);
        merged.push(peer);
      }
    }
    return merged;
  }, [natalUncertain, batchEntry, batchOnlyFormationPeers, single.interpretations]);

  const undetermined = batchEntry && !batchOnlyFormationPeers
    ? batchEntry.undetermined === true
    : single.undetermined === true || (batchOnlyFormationPeers && batchEntry?.undetermined === true);
  const loading = batchLoading || (needSingle && single.status === 'loading');
  const invalidResponse = batchInvalid || (needSingle && single.status === 'invalid_response');
  const fetchError = batchFailed || (needSingle && (single.status === 'error' || single.status === 'unavailable'));
  const uncertain = natalUncertain || batchEntry?.availability === 'not_evaluable' || (needSingle && single.status === 'uncertain');
  const noApplicable = batchEntry && !batchOnlyFormationPeers
    ? batchEntry.availability === 'no_applicable'
    : Boolean(needSingle && single.availability === 'no_applicable');
  const retryFn = batchFailed || batchInvalid ? chartReadings?.retry : single.retry;

  const { explicit, derived, formation } = useMemo(() => partitionV3Readings(interpretations), [interpretations]);
  const distinctBadgeIds = useMemo(() => badgeIdsForV3Readings(interpretations), [interpretations]);
  const hasExplicit = explicit.length > 0;
  const hasDerived = derived.length > 0;
  const hasFormation = formation.length > 0;

  useEffect(() => {
    if (typeof onResolvedState !== 'function') return;
    const selKey = `${palaceId ?? ''}:${starId ?? ''}`;
    if (interpretations.length > 0) {
      onResolvedState({ key: selKey, resolved: true, badgeIds: distinctBadgeIds, hasFormation });
      return;
    }
    if (loading || batchIdle) {
      onResolvedState({ key: selKey, resolved: false, badgeIds: [], hasFormation: false });
      return;
    }
    onResolvedState({ key: selKey, resolved: true, badgeIds: ['unresolved'], hasFormation: false });
  }, [onResolvedState, palaceId, starId, loading, batchIdle, interpretations.length, distinctBadgeIds, hasFormation]);

  if (!star || !palace) {
    return <p className="hub-muted">Không có phụ tinh trong cung đang đối chiếu.</p>;
  }

  return (
    <div className="hub-star-reading-wrap">
      <div className="hub-inline-meta">
        <strong>{star.name}</strong> tại cung <strong>{palaceTitle(palace)}</strong>
        {distinctBadgeIds.length > 0
          ? distinctBadgeIds.map((bId) => <EpistemicBadge key={bId} badgeId={bId} />)
          : <EpistemicBadge badgeId="unresolved" />}
        {hasFormation && (
          <span className="hub-formation-peer-pill">Cách cục song song</span>
        )}
        {interpretations.length > 0 && (
          <span className="hub-regime-note">
            {regimeSummaryNoteVi({ hasExplicit, hasDerived, hasFormation })}
          </span>
        )}
      </div>
      {interpretations.length > 0 && (
        <ReleasedV3Readings
          interpretations={interpretations}
          undetermined={undetermined}
          starName={star.name}
          palaceName={palaceTitle(palace)}
          headingLevel={4}
        />
      )}
      {loading && (
        <p className="hub-neutral-box" role="status">
          {interpretations.length > 0
            ? 'Đang tải thêm diễn giải đơn tinh cho phụ tinh này...'
            : 'Đang tải diễn giải đã phát hành...'}
        </p>
      )}
      {!loading && invalidResponse && (
        <div className="hub-neutral-box" role="alert">
          <p>
            {interpretations.length > 0
              ? 'Một phần diễn giải đơn tinh không hợp lệ (đang giữ hiển thị cách cục song song).'
              : 'Không tải được diễn giải đã phát hành (dữ liệu phản hồi không hợp lệ).'}
          </p>
          {typeof retryFn === 'function' && (
            <button type="button" className="secondary-button" onClick={retryFn}>Thử lại</button>
          )}
        </div>
      )}
      {!loading && !invalidResponse && fetchError && (
        <div className="hub-neutral-box" role="alert">
          <p>
            {interpretations.length > 0
              ? 'Một phần diễn giải đơn tinh chưa tải được (đang giữ hiển thị cách cục song song).'
              : 'Không tải được diễn giải đã phát hành.'}
          </p>
          {typeof retryFn === 'function' && (
            <button type="button" className="secondary-button" onClick={retryFn}>Thử lại</button>
          )}
        </div>
      )}
      {!loading && !invalidResponse && !fetchError && interpretations.length === 0 && (
        <p className="hub-neutral-box" role="status">
          {uncertain
            ? 'Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải cho phụ tinh này tại cung này.'
            : noApplicable
              ? 'Các luận giải đã phát hành cho lựa chọn này không khớp điều kiện trên lá số đang xem. Hệ thống không tự thay thế bằng kiến thức chung.'
              : 'Chưa có diễn giải đã phát hành cho lựa chọn này. Hệ thống không tự thay thế bằng kiến thức chung.'}
        </p>
      )}
      <GeneralStarDisclosure key={`sup:${palace.id}:${star.key}`} star={star} />
    </div>
  );
}

function scrollTabIntoView(node) {
  if (typeof node?.scrollIntoView === 'function') {
    node.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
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
  scrollTabIntoView(refs.current[next]);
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
    () => (chart ? { ...chart, calendar: chartData?.calendar ?? null, lunarInfo: chartData?.lunarInfo ?? null, normalizedChart: chartData?.normalizedChart ?? null } : null),
    [chart, chartData?.calendar, chartData?.lunarInfo, chartData?.normalizedChart],
  );
  const [schoolView, setSchoolView] = useState('nam_phai');
  const [activeLayerId, setActiveLayerId] = useState('la_so');
  const selectionSig = `${selection?.palaceId ?? ''}:${selection?.star?.key ?? ''}`;
  const [localPick, setLocalPick] = useState({ chart: null, sig: '', palacePos: null, majorKey: null, supportingKey: null });
  const [temporalPick, setTemporalPick] = useState({ chart: null, branch: '', viewYear: '', nominalAge: '' });
  const [resolvedSupState, setResolvedSupState] = useState({ chart: null, key: '', resolved: false, badgeIds: [], hasFormation: false });
  const handleSupportingResolved = useMemo(() => (next) => {
    setResolvedSupState((prev) => {
      if (
        prev.chart === chartData
        && prev.key === next.key
        && prev.resolved === next.resolved
        && prev.hasFormation === next.hasFormation
        && prev.badgeIds.length === next.badgeIds.length
        && prev.badgeIds.every((id, i) => id === next.badgeIds[i])
      ) {
        return prev;
      }
      return { chart: chartData, ...next };
    });
  }, [chartData]);

  const pickMatchesSelection = localPick.chart === chartData && localPick.sig === selectionSig;
  const pickedPalacePos = pickMatchesSelection ? localPick.palacePos : null;
  const pickedMajorKey = pickMatchesSelection ? localPick.majorKey : null;
  const pickedSupportingKey = pickMatchesSelection ? localPick.supportingKey : null;
  const temporalMatchesChart = temporalPick.chart === chartData;
  const viewYearBranch = temporalMatchesChart ? temporalPick.branch : '';
  const viewYearInput = temporalMatchesChart ? temporalPick.viewYear : '';
  const nominalAgeInput = temporalMatchesChart ? temporalPick.nominalAge : '';
  const hasTemporalOverride = Boolean(viewYearBranch || viewYearInput || nominalAgeInput);
  const updateTemporalPick = (patch) => {
    setTemporalPick((prev) => {
      const base = prev.chart === chartData
        ? prev
        : { chart: chartData, branch: '', viewYear: '', nominalAge: '' };
      return { ...base, chart: chartData, ...patch };
    });
  };

  const schoolTabRefs = useRef([]);
  const layerTabRefs = useRef([]);
  const layerHeadingRef = useRef(null);
  const pendingFocusHeadingRef = useRef(false);
  const previousLayerIdRef = useRef(activeLayerId);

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
  const menhThanCucModel = useMemo(
    () => buildMenhThanCucModel(chartData, chart, userInfo),
    [chartData, chart, userInfo],
  );
  const palaceInteraction = useMemo(
    () => buildPalaceInteractionSummary(chart, activePalacePos, analysis),
    [chart, activePalacePos, analysis],
  );
  const starSystem = useMemo(
    () => buildStarSystemSummary(chart, activePalacePos),
    [chart, activePalacePos],
  );
  const formationModel = useMemo(
    () => buildFormationLayerModel(chartReadings, formations, chartData?.calendar, chartData?.lunarInfo),
    [chartReadings, formations, chartData?.calendar, chartData?.lunarInfo],
  );
  const layer1TuHoaAttribution = useMemo(
    () => buildLayer1TuHoaAttribution(chart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo),
    [chart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo],
  );
  const tuHoaSummary = useMemo(
    () => buildTuHoaAndFlyingSummary(chart, chartData?.lunarInfo, chartData?.calendar, userInfo),
    [chart, chartData?.lunarInfo, chartData?.calendar, userInfo],
  );
  const laiNhan = useMemo(
    () => buildLaiNhanModel(chart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo),
    [chart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo],
  );
  const temporalModel = useMemo(
    () => buildTemporalDisplayModel(
      chart,
      viewYearBranch,
      chartData?.calendar,
      chartData?.lunarInfo,
      userInfo,
      { viewYear: viewYearInput, nominalAge: nominalAgeInput },
    ),
    [chart, viewYearBranch, chartData?.calendar, chartData?.lunarInfo, userInfo, viewYearInput, nominalAgeInput],
  );
  const controlledSummary = useMemo(
    () => buildControlledSummaryModel(chart, chartReadings, schoolView, formations, chartData?.calendar, chartData?.lunarInfo, userInfo),
    [chart, chartReadings, schoolView, formations, chartData?.calendar, chartData?.lunarInfo, userInfo],
  );

  useEffect(() => {
    if (previousLayerIdRef.current !== activeLayerId) {
      previousLayerIdRef.current = activeLayerId;
      const idx = READING_LAYERS.findIndex((l) => l.id === activeLayerId);
      if (idx >= 0) scrollTabIntoView(layerTabRefs.current[idx]);
    }
    if (!pendingFocusHeadingRef.current) return;
    pendingFocusHeadingRef.current = false;
    layerHeadingRef.current?.focus();
  }, [activeLayerId, activePalacePos]);

  if (!chart || !Object.keys(chart.palaces).length) return null;

  const activeSchool = SCHOOL_VIEWS.find((s) => s.id === schoolView) || SCHOOL_VIEWS[0];
  const activeLayerIndex = Math.max(0, READING_LAYERS.findIndex((l) => l.id === activeLayerId));
  const activeLayer = READING_LAYERS[activeLayerIndex] || READING_LAYERS[0];
  const prevLayer = activeLayerIndex > 0 ? READING_LAYERS[activeLayerIndex - 1] : null;
  const nextLayer = activeLayerIndex < READING_LAYERS.length - 1 ? READING_LAYERS[activeLayerIndex + 1] : null;
  const schoolPanelId = `${baseId}-school-panel`;
  const layerPanelId = `${baseId}-layer-panel`;

  const menhPalace = chart.menhId ? chart.palaces[chart.menhId] : null;
  const thanPalace = chart.thanId ? chart.palaces[chart.thanId] : null;
  const tv = chartData?.tuviInfo;
  const cucLabel = chartData?.normalizedChart?.cuc?.name
    || (typeof tv?.cucInfo === 'string' && tv.cucInfo.trim() ? tv.cucInfo : null)
    || 'Chưa xác định';
  const amDuongLabel = tv?.textAmDuong || 'Theo thiên can năm sinh & giới tính';
  const calendarUncertain = isCalendarBoundaryUncertain(chartData);

  const readingsStatus = chartReadings?.status ?? 'idle';
  const chartWideUncertain = readingsStatus === 'available'
    && chartReadings.availability === 'not_evaluable'
    && !(chartReadings.palaces ?? []).some((p) => (p.readings ?? []).length > 0);
  const activePalaceEntry = activeFnId && readingsStatus === 'available'
    ? (chartReadings.palaces?.find((p) => p.palaceId === activeFnId) || null)
    : null;
  const activePalaceReadings = activePalaceEntry?.readings || [];
  const activePalaceSupportingSummary = activePalaceEntry?.supportingSummary || null;
  const supportingSummaryByStarId = new Map(
    (activePalaceSupportingSummary?.stars || []).map((entry) => [entry.starId, entry]),
  );

  const palaceCoverageByFnId = new Map();
  if (!calendarUncertain && readingsStatus === 'available' && Array.isArray(chartReadings.palaces)) {
    for (const p of chartReadings.palaces) {
      const sup = p.supportingSummary || null;
      const supStarIds = new Set((sup?.stars || []).map((s) => s.starId));
      const seenFormations = new Set();
      let majorCount = 0;
      let formationCount = 0;
      for (const r of p.readings || []) {
        if (r.availability !== 'released') continue;
        for (const it of r.interpretations || []) {
          if (it.regime === 'formation_peer') {
            const key = formationPeerDedupeKey(p.palaceId, it, `${it.starId}:${formationCount}`);
            if (seenFormations.has(key)) continue;
            seenFormations.add(key);
            formationCount += 1;
          } else if (!supStarIds.has(it.starId)) {
            majorCount += 1;
          }
        }
      }
      const supportingCount = sup?.releasedCount ?? 0;
      palaceCoverageByFnId.set(p.palaceId, {
        majorCount,
        supportingCount,
        formationCount,
        totalCount: majorCount + supportingCount + formationCount,
      });
    }
  }
  const activePalaceCoverage = activeFnId ? palaceCoverageByFnId.get(activeFnId) || null : null;
  const activePalaceReleasedCount = activePalaceCoverage?.totalCount ?? 0;

  const activeMajorReading = activeMajorStar && activeFnId && readingsStatus === 'available'
    ? activePalaceReadings.find((r) => r.selection?.starId === contextualStarId(activeMajorStar)) || null
    : null;
  const activeMajorItems = !calendarUncertain && activeMajorReading?.availability === 'released'
    ? activeMajorReading.interpretations
    : [];
  const activeMajorPartition = partitionV3Readings(activeMajorItems);
  const activeMajorBadgeIds = badgeIdsForV3Readings(activeMajorItems);
  const activeSupportingReading = activeSupportingStar && activeFnId && readingsStatus === 'available'
    ? activePalaceReadings.find((r) => r.selection?.starId === contextualStarId(activeSupportingStar)) || null
    : null;
  const activeSupportingItems = !calendarUncertain && activeSupportingReading?.availability === 'released'
    ? activeSupportingReading.interpretations
    : [];
  const activeSupSelectionKey = `${activeFnId ?? ''}:${activeSupportingStar ? contextualStarId(activeSupportingStar) ?? '' : ''}`;
  const currentResolvedSup = resolvedSupState.chart === chartData && resolvedSupState.key === activeSupSelectionKey
    ? resolvedSupState
    : null;
  const activeSupSummaryEntry = activeSupportingStar ? supportingSummaryByStarId.get(contextualStarId(activeSupportingStar)) || null : null;

  const palaceOptions = Object.values(chart.palaces).sort((a, b) => a.id - b.id);

  const navigateToLayer = (layerId, palacePos = null) => {
    pendingFocusHeadingRef.current = true;
    setActiveLayerId(layerId);
    if (palacePos && chart?.palaces?.[palacePos]) {
      setLocalPick({
        chart: chartData,
        sig: selectionSig,
        palacePos: Number(palacePos),
        majorKey: null,
        supportingKey: null,
      });
    }
  };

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
          {palaceOptions.map((p) => {
            const fnId = functionPalaceId(p);
            const cov = fnId ? palaceCoverageByFnId.get(fnId) : null;
            const cnt = cov?.totalCount || 0;
            return (
              <option key={p.id} value={p.id}>
                {palaceTitle(p)} ({p.branchName || `vị trí ${p.id}`}){readingsStatus === 'available' && cnt > 0 ? ` — ${cnt} mục` : ''}
              </option>
            );
          })}
        </select>
      </label>
      {readingsStatus === 'available' && activePalace && (
        <span className="hub-palace-coverage-note">
          Cung {palaceTitle(activePalace)}:{' '}
          {activePalaceReleasedCount > 0
            ? (activePalaceCoverage?.supportingCount > 0
              ? `${activePalaceReleasedCount} mục đã phát hành (${activePalaceCoverage.majorCount} chính tinh · ${activePalaceCoverage.supportingCount} phụ tinh${activePalaceCoverage.formationCount > 0 ? ` · ${activePalaceCoverage.formationCount} cách cục` : ''})`
              : `${activePalaceReleasedCount} mục đã phát hành`)
            : 'chưa có mục phát hành'}
        </span>
      )}
      {typeof onNavigateAnchor === 'function' && activePalace && (
        <button
          type="button"
          className="secondary-button hub-jump-btn"
          onClick={() => {
            const activeStarKey = activeLayerId === 'chinh_tinh'
              ? (activeMajorStar?.key ?? null)
              : activeLayerId === 'phu_tinh'
                ? (activeSupportingStar?.key ?? null)
                : null;
            if (activeStarKey) onNavigateAnchor(activePalace.id, null, activeStarKey);
            else onNavigateAnchor(activePalace.id);
          }}
        >
          Mở cung {palaceTitle(activePalace)} trên lá số
        </button>
      )}
    </div>
  );

  let layerBadgeIds = [activeLayer.defaultBadge];
  let layerHasFormationPeer = false;
  if (activeLayerId === 'la_so') {
    layerBadgeIds = calendarUncertain ? ['unresolved'] : [activeLayer.defaultBadge];
  } else if (activeLayerId === 'menh_than_cuc') {
    layerBadgeIds = menhThanCucModel.held ? ['unresolved'] : [activeLayer.defaultBadge];
  } else if (activeLayerId === 'chinh_tinh') {
    layerBadgeIds = !calendarUncertain && activeMajorBadgeIds.length > 0 ? activeMajorBadgeIds : ['unresolved'];
    layerHasFormationPeer = !calendarUncertain && activeMajorPartition.formation.length > 0;
  } else if (activeLayerId === 'phu_tinh') {
    if (calendarUncertain) {
      layerBadgeIds = ['unresolved'];
    } else if (currentResolvedSup?.resolved) {
      layerBadgeIds = currentResolvedSup.badgeIds.length > 0 ? currentResolvedSup.badgeIds : ['unresolved'];
      layerHasFormationPeer = currentResolvedSup.hasFormation;
    } else if (activeSupportingItems.length > 0) {
      layerBadgeIds = badgeIdsForV3Readings(activeSupportingItems);
      layerHasFormationPeer = partitionV3Readings(activeSupportingItems).formation.length > 0;
    } else if (activeSupSummaryEntry?.regimes?.length > 0) {
      layerBadgeIds = activeSupSummaryEntry.regimes.map((reg) => (reg === 'derived_rule' ? 'controlled_derived' : 'source_conditional'));
    } else {
      layerBadgeIds = ['unresolved'];
    }
  } else if (activeLayerId === 'trung_chau_tinh_he' && starSystem) {
    layerBadgeIds = [starSystem.regimeDBBadge];
  } else if (activeLayerId === 'cach_cuc') {
    layerBadgeIds = calendarUncertain || readingsStatus === 'loading' || readingsStatus === 'error' || readingsStatus === 'unavailable' || readingsStatus === 'invalid_response'
      ? ['unresolved']
      : formationModel.releasedPeers.length > 0 ? ['source_conditional'] : ['structural_analysis'];
  } else if (activeLayerId === 'tu_hoa_phi_tinh') {
    layerBadgeIds = [tuHoaSummary.uncertainCalendar ? 'unresolved' : 'structural_analysis'];
  } else if (activeLayerId === 'lai_nhan_cung') {
    layerBadgeIds = [laiNhan.uncertainCalendar ? 'unresolved' : 'school_specific'];
  } else if (activeLayerId === 'dai_van_luu_nien') {
    layerBadgeIds = [temporalModel.calendarUncertainty.hasUncertainty ? 'unresolved' : 'structural_analysis'];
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
            <h3 ref={layerHeadingRef} tabIndex={-1}>
              Tầng {activeLayer.number}: {activeLayer.title}
            </h3>
            <div className="hub-badges-row">
              {layerBadgeIds.map((bId) => <EpistemicBadge key={bId} badgeId={bId} />)}
              {layerHasFormationPeer && (
                <span className="hub-formation-peer-pill">Cách cục song song</span>
              )}
              <span className="hub-school-pill">{activeSchool.shortLabel}</span>
              {!calendarUncertain && readingsStatus === 'available' && (() => {
                const { major, supporting, formations: formCounts } = controlledSummary.coverageBreakdown;
                const showBreakdown = supporting.total > 0 || formCounts.released > 0;
                const breakdownParts = [
                  `${major.total} chính tinh`,
                  ...(supporting.total > 0 ? [`${supporting.total} phụ tinh`] : []),
                  ...(formCounts.released > 0 ? [`${formCounts.released} cách cục`] : []),
                ];
                return (
                  <span className="hub-coverage-pill">
                    Phủ {controlledSummary.knowledgeCounts.palacesWithReadingsCount}/12 cung · {controlledSummary.knowledgeCounts.totalReleasedUnits} mục
                    {showBreakdown ? ` (${breakdownParts.join(' · ')})` : ''}
                  </span>
                );
              })()}
            </div>
          </header>

          {activeLayerId === 'la_so' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Bàn lá số 12 cung là điểm neo gốc cho mọi tầng đọc. Chọn bất kỳ sao hoặc cung nào trên lá số để đối chiếu chi tiết.
              </p>
              {calendarUncertain && (
                <p className="hub-uncertainty-guard" role="status">
                  Ranh giới ngày âm lịch chưa chắc chắn — các tầng diễn giải nguyên cục và vận hạn giữ trạng thái chưa xác định.
                </p>
              )}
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
              {calendarUncertain || layer1TuHoaAttribution.uncertainCalendar ? (
                <p className="hub-neutral-box" role="status">
                  {layer1TuHoaAttribution.uncertainCalendar
                    ? layer1TuHoaAttribution.noticeVi
                    : 'Chưa xác định thiên can năm sinh hay phân bổ Tứ Hóa trên lá số do ranh giới lịch hoặc giờ sinh chưa chắc chắn.'}
                </p>
              ) : layer1TuHoaAttribution.available && layer1TuHoaAttribution.hasDisputedSlots ? (
                <section className="hub-neutral-box" aria-label="Lưu ý bảng Tứ Hóa trên lá số">
                  <div className="hub-inline-meta">
                    <strong>Lưu ý bảng Tứ Hóa trên lá số (Can {layer1TuHoaAttribution.stemName})</strong>
                    <EpistemicBadge badgeId={layer1TuHoaAttribution.badgeId} />
                  </div>
                  <p>{layer1TuHoaAttribution.noticeVi}</p>
                  <ul className="hub-list">
                    {layer1TuHoaAttribution.disputedSlots.map((slot) => (
                      <li key={slot.slotId} className="hub-list-row">
                        <span>
                          <strong>{slot.slotLabel} (Can {slot.stemName}):</strong>{' '}
                          bảng an sao mặc định an vào <strong>{slot.defaultCarrier}</strong> · {slot.sourceNoteVi}
                        </span>
                        <EpistemicBadge badgeId={slot.badgeId} />
                      </li>
                    ))}
                  </ul>
                </section>
              ) : layer1TuHoaAttribution.available ? (
                <p className="hub-muted">{layer1TuHoaAttribution.noticeVi}</p>
              ) : null}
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
                Khung nguyên cục gồm cung Mệnh, lớp phủ cung Thân, Cục, Bản mệnh (Nạp Âm), Âm Dương, Mệnh Chủ và Thân Chủ. Hệ thống không áp đặt mốc cứng 30 tuổi chuyển từ Mệnh sang Thân.
              </p>
              {menhThanCucModel.held ? (
                <>
                  <p className="hub-uncertainty-guard" role="status">
                    {menhThanCucModel.holdNoticeVi}
                  </p>
                  <dl className="hub-facts-grid">
                    <div>
                      <dt>Chính tinh tại Mệnh</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Vị trí lớp phủ Thân</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Cục &amp; Bản mệnh (Nạp Âm)</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Quan hệ Mệnh – Cục</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Âm Dương &amp; Thuận / Nghịch lý</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Can Chi năm sinh</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Mệnh Chủ (thuộc tính cấp lá số)</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                    <div>
                      <dt>Thân Chủ (thuộc tính cấp lá số)</dt>
                      <dd>{HELD_VALUE_VI}</dd>
                    </div>
                  </dl>
                </>
              ) : (
                <dl className="hub-facts-grid">
                  <div>
                    <dt>Chính tinh tại Mệnh</dt>
                    <dd>
                      <div className="hub-inline-meta">
                        <span>{menhPalace ? (majorStarsOf(menhPalace).map((s) => s.name).join(', ') || 'Vô Chính Diệu') : 'Chưa xác định'}</span>
                        <TuanTrietMarkerPills tuanTriet={menhThanCucModel.menhTuanTriet} />
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt>Vị trí lớp phủ Thân</dt>
                    <dd>
                      <div className="hub-inline-meta">
                        <span>
                          {thanPalace
                            ? `Thân cư ${palaceTitle(thanPalace)} (${thanPalace.branchName || `vị trí ${thanPalace.id}`})${thanPalace.isMenh ? ' — Mệnh Thân đồng cung' : ' — lớp phủ, không phải cung thứ 13'}`
                            : 'Chưa xác định'}
                        </span>
                        <TuanTrietMarkerPills tuanTriet={menhThanCucModel.thanTuanTriet} />
                      </div>
                    </dd>
                  </div>
                  <div>
                    <dt>Cục &amp; Bản mệnh (Nạp Âm)</dt>
                    <dd>{menhThanCucModel.cucLabel || 'Chưa xác định'} · {menhThanCucModel.banMenh || 'Chưa xác định'}</dd>
                  </div>
                  <div>
                    <dt>Quan hệ Mệnh – Cục</dt>
                    <dd>
                      <strong>{menhThanCucModel.menhCucRelation || 'Chưa xác định'}</strong>
                      <p className="hub-muted">{menhThanCucModel.menhCucNoteVi}</p>
                    </dd>
                  </div>
                  <div>
                    <dt>Âm Dương &amp; Thuận / Nghịch lý</dt>
                    <dd>
                      <strong>
                        {menhThanCucModel.amDuongLabel || 'Chưa xác định'}
                        {menhThanCucModel.thuanLyLabel ? ` · ${menhThanCucModel.thuanLyLabel}` : ''}
                      </strong>
                      <p className="hub-muted">{menhThanCucModel.amDuongNoteVi}</p>
                    </dd>
                  </div>
                  <div>
                    <dt>Can Chi năm sinh</dt>
                    <dd>{menhThanCucModel.canChiYear || 'Chưa xác định'}</dd>
                  </div>
                  <div>
                    <dt>Mệnh Chủ (thuộc tính cấp lá số)</dt>
                    <dd>
                      <strong>{menhThanCucModel.chuMenh || 'Chưa xác định'}</strong>
                      <p className="hub-muted">{menhThanCucModel.chuAttributeScopeVi}.</p>
                      {menhThanCucModel.chuMenhHasSchoolVariant && menhThanCucModel.chuMenhVariantNoteVi && (
                        <p className="hub-muted">{menhThanCucModel.chuMenhVariantNoteVi}</p>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Thân Chủ (thuộc tính cấp lá số)</dt>
                    <dd>
                      <strong>{menhThanCucModel.chuThan || 'Chưa xác định'}</strong>
                      <p className="hub-muted">{menhThanCucModel.chuAttributeScopeVi} theo địa chi năm sinh.</p>
                    </dd>
                  </div>
                </dl>
              )}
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
              {menhThanCucModel.held ? (
                <div className="hub-inline-meta" role="group" aria-label={`Dấu hiệu cấu trúc tại cung ${palaceTitle(activePalace)}`}>
                  <span>{HELD_TUAN_TRIET_VI}</span>
                  <EpistemicBadge badgeId="unresolved" />
                </div>
              ) : palaceInteraction?.tuanTriet?.hasMarker && (
                <div className="hub-inline-meta" role="group" aria-label={`Dấu hiệu cấu trúc tại cung ${palaceTitle(activePalace)}`}>
                  <TuanTrietMarkerPills tuanTriet={palaceInteraction.tuanTriet} />
                  <EpistemicBadge badgeId={palaceInteraction.tuanTriet.badgeId} />
                </div>
              )}
              {palaceMajors.length > 0 && (
                <div className="hub-cohost-bar" role="group" aria-label={`Chuyển nhanh chính tinh tại cung ${palaceTitle(activePalace)}`}>
                  <span className="hub-cohost-label">
                    Chính tinh {palaceMajors.length > 1 ? 'đồng cung' : 'tọa thủ'} ({palaceMajors.length}):
                  </span>
                  <div className="hub-chip-list">
                    {palaceMajors.map((s) => {
                      const isSelected = s.key === activeMajorStar?.key;
                      const starReading = readingsStatus === 'available'
                        ? activePalaceReadings.find((r) => r.selection?.starId === contextualStarId(s)) || null
                        : null;
                      const starItems = !calendarUncertain && starReading?.availability === 'released' ? starReading.interpretations : [];
                      const starPart = partitionV3Readings(starItems);
                      const chipTag = readingsStatus !== 'available'
                        ? null
                        : starItems.length > 0
                          ? (starPart.explicit.length > 0
                            ? 'Có luận giải'
                            : starPart.derived.length > 0 && starPart.formation.length > 0
                              ? 'Suy dẫn + Cách cục'
                              : starPart.derived.length > 0
                                ? 'Suy dẫn'
                                : 'Cách cục')
                          : (starReading?.availability === 'not_evaluable' || calendarUncertain || chartWideUncertain)
                            ? 'Chưa xác định'
                            : starReading?.availability === 'no_applicable'
                              ? 'Không khớp điều kiện'
                              : 'Chưa phát hành';
                      return (
                        <button
                          key={s.key}
                          type="button"
                          aria-pressed={isSelected}
                          className={`hub-star-chip${isSelected ? ' is-active' : ''}`}
                          onClick={() => setLocalPick({
                            chart: chartData,
                            sig: selectionSig,
                            palacePos: activePalacePos,
                            majorKey: s.key,
                            supportingKey: pickedSupportingKey,
                          })}
                        >
                          <span>{starNameWithBrightness(s)}</span>
                          {chipTag && <span className="hub-chip-meta">{chipTag}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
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
                  <div className="hub-inline-meta">
                    <strong>{activeMajorStar.name}</strong> tại cung <strong>{palaceTitle(activePalace)}</strong>
                    {activeMajorItems.length > 0 ? (
                      <>
                        {activeMajorBadgeIds.map((bId) => (
                          <EpistemicBadge key={bId} badgeId={bId} />
                        ))}
                        {activeMajorPartition.formation.length > 0 && (
                          <span className="hub-formation-peer-pill">Cách cục song song</span>
                        )}
                        <span className="hub-regime-note">
                          {regimeSummaryNoteVi({
                            hasExplicit: activeMajorPartition.explicit.length > 0,
                            hasDerived: activeMajorPartition.derived.length > 0,
                            hasFormation: activeMajorPartition.formation.length > 0,
                          })}
                        </span>
                      </>
                    ) : (
                      <EpistemicBadge badgeId="unresolved" />
                    )}
                  </div>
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
                      headingLevel={4}
                    />
                  ) : (
                    <p className="hub-neutral-box" role="status">
                      {activeMajorReading?.availability === 'not_evaluable' || calendarUncertain || chartWideUncertain
                        ? `Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải của ${activeMajorStar.name} tại cung ${palaceTitle(activePalace)}.`
                        : activeMajorReading?.availability === 'no_applicable'
                          ? 'Các luận giải đã phát hành cho lựa chọn này không khớp điều kiện trên lá số đang xem. Hệ thống không tự thay thế bằng kiến thức chung.'
                          : 'Chưa có diễn giải đã phát hành cho lựa chọn này. Hệ thống không tự thay thế bằng kiến thức chung.'}
                    </p>
                  )}
                  <GeneralStarDisclosure key={`maj:${activePalace.id}:${activeMajorStar.key}`} star={activeMajorStar} />
                </div>
              )}
              <PalaceInteractionCard
                interaction={palaceInteraction}
                mode="major"
                held={menhThanCucModel.held}
                onSwitchLayer={(layerId) => navigateToLayer(layerId)}
              />
            </div>
          )}

          {activeLayerId === 'phu_tinh' && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              {menhThanCucModel.held ? (
                <div className="hub-inline-meta" role="group" aria-label={`Dấu hiệu cấu trúc tại cung ${palaceTitle(activePalace)}`}>
                  <span>{HELD_TUAN_TRIET_VI}</span>
                  <EpistemicBadge badgeId="unresolved" />
                </div>
              ) : palaceInteraction?.tuanTriet?.hasMarker && (
                <div className="hub-inline-meta" role="group" aria-label={`Dấu hiệu cấu trúc tại cung ${palaceTitle(activePalace)}`}>
                  <TuanTrietMarkerPills tuanTriet={palaceInteraction.tuanTriet} />
                  <EpistemicBadge badgeId={palaceInteraction.tuanTriet.badgeId} />
                </div>
              )}
              {palaceSupportings.length > 0 && (
                <div className="hub-cohost-bar" role="group" aria-label={`Chuyển nhanh phụ tinh tại cung ${palaceTitle(activePalace)}`}>
                  <span className="hub-cohost-label">
                    Phụ tinh cùng cung ({palaceSupportings.length}):
                  </span>
                  <div className="hub-chip-list">
                    {palaceSupportings.map((s) => {
                      const isSelected = s.key === activeSupportingStar?.key;
                      const bucket = supportingToneBucket(s);
                      const toneTag = bucket === 'beneficial'
                        ? 'Cát/Phụ'
                        : bucket === 'adverse'
                          ? 'Sát/Bại'
                          : 'Khác';
                      const supMeta = !calendarUncertain ? supportingSummaryByStarId.get(contextualStarId(s)) : null;
                      const supStatusTag = supMeta
                        ? (supMeta.regimes.includes('explicit_rule') ? ' · Sách cổ' : ' · Suy dẫn')
                        : '';
                      return (
                        <button
                          key={s.key}
                          type="button"
                          aria-pressed={isSelected}
                          className={`hub-star-chip${isSelected ? ' is-active' : ''}`}
                          onClick={() => setLocalPick({
                            chart: chartData,
                            sig: selectionSig,
                            palacePos: activePalacePos,
                            majorKey: pickedMajorKey,
                            supportingKey: s.key,
                          })}
                        >
                          <span>{starNameWithBrightness(s)}</span>
                          <span className="hub-chip-meta">{toneTag}{supStatusTag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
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
                lunarInfo={chartData?.lunarInfo}
                onResolvedState={handleSupportingResolved}
              />
              <PalaceInteractionCard
                interaction={palaceInteraction}
                mode="supporting"
                held={menhThanCucModel.held}
                onSwitchLayer={(layerId) => navigateToLayer(layerId)}
              />
            </div>
          )}

          {activeLayerId === 'tam_phuong_tu_chinh' && geometry && (
            <div className="hub-layer-content">
              {renderPalacePicker()}
              <p className="hub-lead">
                Hình học hội chiếu của cung <strong>{geometry.self.title}</strong> ({geometry.self.branchName}): tam hợp, xung chiếu, nhị giáp và nhị hợp địa chi, kèm dấu hiệu Tuần / Triệt ở mức cấu trúc.
              </p>
              <dl className="hub-facts-grid">
                <div>
                  <dt>Bản cung</dt>
                  <dd>
                    {geometry.self.title} ({geometry.self.branchName}) — {geometry.self.majorStarNames.join(', ') || 'Vô Chính Diệu'}
                    {menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.self)}
                  </dd>
                </div>
                <div>
                  <dt>Xung chiếu (đối cung)</dt>
                  <dd>
                    {geometry.xungChieu
                      ? `${geometry.xungChieu.title} (${geometry.xungChieu.branchName}) — ${geometry.xungChieu.majorStarNames.join(', ') || 'Vô Chính Diệu'}${menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.xungChieu)}`
                      : 'Chưa xác định'}
                  </dd>
                </div>
                <div>
                  <dt>Tam hợp (2 cung chiếu)</dt>
                  <dd>
                    {geometry.tamHop.map((item) => `${item.title} (${item.branchName}: ${item.majorStarNames.join(', ') || 'Vô Chính Diệu'})${menhThanCucModel.held ? '' : formatTuanTrietTag(item)}`).join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt>Nhị giáp (2 cung kề)</dt>
                  <dd>
                    {geometry.giap.map((item) => `${item.title} (${item.branchName})${menhThanCucModel.held ? '' : formatTuanTrietTag(item)}`).join(' · ')}
                  </dd>
                </div>
                <div>
                  <dt>Nhị hợp (Lục hợp địa chi)</dt>
                  <dd>
                    {geometry.nhiHop
                      ? `${geometry.nhiHop.title} (${geometry.nhiHop.branchName}) — ${geometry.nhiHop.majorStarNames.join(', ') || 'Vô Chính Diệu'}${menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.nhiHop)}`
                      : 'Chưa xác định'}
                    <p className="hub-muted">{geometry.nhiHopNoteVi}</p>
                  </dd>
                </div>
                <div>
                  <dt>Tuần / Triệt tại bản cung &amp; khung chiếu</dt>
                  <dd>
                    {menhThanCucModel.held ? (
                      <div className="hub-inline-meta">
                        <span>{HELD_TUAN_TRIET_VI}</span>
                        <EpistemicBadge badgeId="unresolved" />
                      </div>
                    ) : (
                      <>
                        <div className="hub-inline-meta">
                          <strong>{geometry.self.tuanTriet.summaryLabelVi}</strong>
                          <TuanTrietMarkerPills tuanTriet={geometry.self.tuanTriet} />
                          <EpistemicBadge badgeId={geometry.self.tuanTriet.badgeId} />
                        </div>
                        {(() => {
                          const relatedMarked = [
                            ...(geometry.xungChieu?.tuanTriet?.hasMarker ? [`Xung chiếu ${geometry.xungChieu.title} (${geometry.xungChieu.branchName})${formatTuanTrietTag(geometry.xungChieu)}`] : []),
                            ...geometry.tamHop.filter((it) => it.tuanTriet?.hasMarker).map((it) => `Tam hợp ${it.title} (${it.branchName})${formatTuanTrietTag(it)}`),
                            ...(geometry.nhiHop?.tuanTriet?.hasMarker ? [`Nhị hợp ${geometry.nhiHop.title} (${geometry.nhiHop.branchName})${formatTuanTrietTag(geometry.nhiHop)}`] : []),
                          ];
                          return relatedMarked.length > 0 ? (
                            <p className="hub-muted">Cung chiếu có Tuần / Triệt: {relatedMarked.join(' · ')}.</p>
                          ) : (
                            <p className="hub-muted">Các cung Xung chiếu, Tam hợp và Nhị hợp hiện không an Tuần hoặc Triệt.</p>
                          );
                        })()}
                        <p className="hub-muted">{geometry.self.tuanTriet.noteVi}</p>
                      </>
                    )}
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

          {activeLayerId === 'cach_cuc' && (() => {
            const readingsReady = readingsStatus === 'available' && !calendarUncertain;
            const readingsLoading = readingsStatus === 'loading';
            const readingsUnavailable = readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error';
            const structuralHeading = !readingsReady || formationModel.structuralMatches.some((m) => m.interpretationReleased)
              ? `Cách cục nhận diện cấu trúc (${formationsStatus === 'ready' ? formationModel.structuralMatches.length : '…'})`
              : `Cách cục nhận diện cấu trúc (chưa phát hành luận giải) (${formationsStatus === 'ready' ? formationModel.structuralMatches.length : '…'})`;
            return (
            <div className="hub-layer-content">
              <p className="hub-lead">
                Tách biệt rõ cách cục đã phát hành lời luận (hiển thị song song cùng đơn tinh, không triệt tiêu cát hung) và cách cục mới chỉ nhận diện cấu trúc sao trên lá số.
              </p>
              {calendarUncertain ? (
                <p className="hub-neutral-box" role="status">
                  Ranh giới ngày âm lịch chưa chắc chắn nên hệ thống giữ trạng thái chưa xác định cho lời luận cách cục đã phát hành.
                </p>
              ) : (readingsLoading || readingsUnavailable) ? (
                <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
              ) : formationModel.releasedPeers.length > 0 ? (
                <div className="hub-released-formations">
                  <h4 className="hub-section-heading">Cách cục có luận giải đã phát hành ({formationModel.releasedPeers.length})</h4>
                  {formationModel.releasedPeers.map((entry, idx) => {
                    const peerPalace = palaceByFunctionId(chart, entry.palaceId);
                    const matchedStruct = entry.formationId !== null
                      ? formationModel.structuralMatches.find((m) => m.formationId === entry.formationId) || null
                      : null;
                    const peerAnchorId = matchedStruct?.anchorPalaceId && chart.palaces[matchedStruct.anchorPalaceId]
                      ? matchedStruct.anchorPalaceId
                      : peerPalace?.id ?? null;
                    return (
                    <div key={`${entry.palaceId}:${entry.item?.formationName || entry.starId}:${idx}`} className="hub-formation-peer-block">
                      <div className="hub-inline-meta">
                        <FormationLifecycleBadges lifecycle={entry.lifecycle} />
                        <EpistemicBadge badgeId="source_conditional" />
                        <span className="hub-formation-peer-pill">Cách cục song song</span>
                        {typeof onNavigateAnchor === 'function' && peerAnchorId && chart.palaces[peerAnchorId] && (
                          <button
                            type="button"
                            className="secondary-button hub-jump-btn"
                            aria-label={`Mở cung ${palaceTitle(chart.palaces[peerAnchorId])} trên lá số${entry.item?.formationName ? ` — ${entry.item.formationName}` : ''}`}
                            onClick={() => onNavigateAnchor(peerAnchorId, matchedStruct?.id ?? null)}
                          >
                            Mở cung {palaceTitle(chart.palaces[peerAnchorId])} trên lá số
                          </button>
                        )}
                      </div>
                      <ReleasedV3Readings
                        interpretations={[entry.item]}
                        starName={entry.starName}
                        palaceName={entry.palaceName}
                        headingLevel={5}
                      />
                      {(entry.lifecycle.activeAxes?.length > 0 || entry.lifecycle.heldAxes?.length > 0) && (
                        <details className="hub-details hub-formation-evidence">
                          <summary>Điều kiện &amp; đối chứng vòng đời 4 trục</summary>
                          <ul className="hub-list">
                            {entry.lifecycle.activeAxes.map((ax) => (
                              <li key={ax.axis} className="hub-list-row">
                                <span className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>{ax.badge.label}</span>
                                <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                              </li>
                            ))}
                            {(entry.lifecycle.heldAxes || []).map((ax) => (
                              <li key={`held-${ax.axis}`} className="hub-list-row">
                                <span className="hub-lifecycle-badge hub-lifecycle--unresolved">{ax.shortPillVi}</span>
                                <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                    );
                  })}
                </div>
              ) : (
                <p className="hub-neutral-box" role="status">
                  Chưa có lời luận cách cục đã phát hành áp dụng trên lá số này.
                </p>
              )}

              <h4>{structuralHeading}</h4>
              {formationsStatus === 'loading' ? (
                <p className="hub-neutral-box" role="status">Đang đối chiếu cách cục cấu trúc…</p>
              ) : formationsStatus !== 'ready' ? (
                <p className="hub-neutral-box" role="alert">
                  Thông tin cách cục cấu trúc tạm chưa có sẵn. Dùng nút tải lại ở phần cách cục bên dưới lá số.
                </p>
              ) : formationModel.structuralMatches.length > 0 ? (
                <ul className="hub-list">
                  {formationModel.structuralMatches.map((item) => {
                    const palaceTextList = item.palaceIds
                      .map((pid) => (chart.palaces[pid] ? `${palaceTitle(chart.palaces[pid])} (${chart.palaces[pid].branchName || pid})` : `vị trí ${pid}`));
                    const itemBadgeId = !readingsReady
                      ? (calendarUncertain || readingsUnavailable ? 'unresolved' : 'structural_analysis')
                      : (item.interpretationReleased ? 'source_conditional' : 'structural_analysis');
                    const itemFooterNote = calendarUncertain
                      ? 'Ranh giới ngày âm lịch chưa chắc chắn nên chưa thể xác định trạng thái phát hành lời luận cho cách cục này.'
                      : readingsLoading
                        ? 'Đang tải trạng thái phát hành lời luận — tạm thời chỉ hiển thị đối chiếu cấu trúc sao.'
                        : readingsUnavailable
                          ? 'Chưa tải được trạng thái phát hành lời luận cho lá số này — phần này chỉ hiển thị đối chiếu cấu trúc sao.'
                          : readingsStatus === 'idle'
                            ? 'Chưa tải dữ liệu phát hành lời luận — phần này chỉ hiển thị đối chiếu cấu trúc sao.'
                            : item.interpretationReleased
                              ? 'Cách cục này đã có lời luận song song phát hành ở mục phía trên; phần này chỉ ghi nhận đối chiếu cấu trúc kỹ thuật.'
                              : 'Chỉ ghi nhận đối chiếu cấu trúc sao — chưa phát hành lời luận cho cách cục này.';
                    const structAnchorId = (item.anchorPalaceId && chart.palaces[item.anchorPalaceId])
                      ? item.anchorPalaceId
                      : (item.palaceIds?.find((pid) => Boolean(chart.palaces[pid])) ?? null);
                    return (
                      <li key={item.id} className="hub-list-row hub-list-row--stacked">
                        <div className="hub-inline-meta">
                          <span><strong>{item.name}</strong></span>
                          <FormationLifecycleBadges lifecycle={item.lifecycle} />
                          <EpistemicBadge badgeId={itemBadgeId} />
                          {readingsReady && item.interpretationReleased && (
                            <span className="hub-formation-peer-pill">Đã có lời luận song song phía trên</span>
                          )}
                          {typeof onNavigateAnchor === 'function' && structAnchorId && chart.palaces[structAnchorId] && (
                            <button
                              type="button"
                              className="secondary-button hub-jump-btn"
                              aria-label={`Mở cung ${palaceTitle(chart.palaces[structAnchorId])} trên lá số — ${item.name}`}
                              onClick={() => onNavigateAnchor(structAnchorId, item.id)}
                            >
                              Mở cung {palaceTitle(chart.palaces[structAnchorId])} trên lá số
                            </button>
                          )}
                        </div>
                        <details key={`ev:${item.id}`} className="hub-details hub-formation-evidence">
                          <summary>Điều kiện &amp; đối chứng cấu trúc ({item.name})</summary>
                          <div className="hub-formation-evidence-body">
                            {palaceTextList.length > 0 && (
                              <p><strong>Cung tham gia:</strong> {palaceTextList.join(', ')}</p>
                            )}
                            {item.placements?.length > 0 && (
                              <p>
                                <strong>Sao cấu thành:</strong>{' '}
                                {item.placements.map((pl) => pl.star).join(', ')}
                              </p>
                            )}
                            {(item.sourceProfile || item.formulaVersion) && (
                              <p>
                                <strong>Hồ sơ nguồn:</strong> {sourceProfileText(item.sourceProfile)}
                                {item.formulaVersion ? ` · phiên bản công thức ${item.formulaVersion}` : ''}
                              </p>
                            )}
                            {item.gradeStatus && (
                              <p><strong>Phân hạng cấu trúc:</strong> {gradeLabel(item.gradeStatus)}</p>
                            )}
                            {item.certainty && (
                              <p><strong>Độ chắc chắn đối chiếu:</strong> {certaintyLabel(item.certainty)}</p>
                            )}
                            {(item.lifecycle.activeAxes?.length > 0 || item.lifecycle.heldAxes?.length > 0) ? (
                              <ul className="hub-list">
                                {item.lifecycle.activeAxes.map((ax) => (
                                  <li key={ax.axis} className="hub-list-row">
                                    <span className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>{ax.badge.label}</span>
                                    <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                                  </li>
                                ))}
                                {(item.lifecycle.heldAxes || []).map((ax) => (
                                  <li key={`held-${ax.axis}`} className="hub-list-row">
                                    <span className="hub-lifecycle-badge hub-lifecycle--unresolved">{ax.shortPillVi}</span>
                                    <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="hub-muted">Chưa có dữ liệu chi tiết 4 trục Thành–Phá–Biến–Cứu Giải từ nguồn cho tổ hợp này.</p>
                            )}
                            <p className="hub-muted">{itemFooterNote}</p>
                          </div>
                        </details>
                      </li>
                    );
                  })}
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
            );
          })()}

          {activeLayerId === 'tu_hoa_phi_tinh' && (
            <div className="hub-layer-content">
              <p className="hub-lead">
                {tuHoaSummary.uncertainCalendar
                  ? tuHoaSummary.leadNoticeVi
                  : schoolView === 'bac_phai'
                    ? <>Tứ Hóa nguyên cục theo thiên can năm sinh {tuHoaSummary.stemName ? <strong>{tuHoaSummary.stemName}</strong> : 'chưa xác định'}, kèm tóm tắt đồ thị Phi Tinh 12 cung / 48 cung-cạnh chỉ ở mức hình học.</>
                    : <>Tứ Hóa nguyên cục theo thiên can năm sinh {tuHoaSummary.stemName ? <strong>{tuHoaSummary.stemName}</strong> : 'chưa xác định'} (chỉ cấu trúc hình học; chưa phát hành luận giải Tứ Hóa).</>}
              </p>
              {tuHoaSummary.available ? (
                <>
                  <h4>Tứ Hóa nguyên cục — chỉ cấu trúc (Can {tuHoaSummary.stemName})</h4>
                  {tuHoaSummary.natalSlots.some((s) => !s.unanimous) && (
                    <p className="hub-muted">
                      Các vị trí còn dị biệt giữa các trường phái (Can Mậu, Canh, Tân, Nhâm, Quý) được giữ nguyên trạng thái Chưa xác định và không chọn phe thắng.
                    </p>
                  )}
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

                  {schoolView === 'bac_phai' ? (
                    <>
                      <h4>Đồ thị Phi Tinh &amp; bảng Khâm Thiên — Bắc Phái (chỉ cấu trúc hình học, không mở lời luận)</h4>
                      <dl className="hub-facts-grid">
                        <div>
                          <dt>Quy mô đồ thị</dt>
                          <dd>{tuHoaSummary.topology.nodeCount} cung (nút) · {tuHoaSummary.topology.edgeCount} cung-cạnh Tứ Hóa</dd>
                        </div>
                        <div>
                          <dt>Trạng thái cung-cạnh Phi Tinh</dt>
                          <dd>
                            {tuHoaSummary.topology.resolvedEdges}/{tuHoaSummary.topology.edgeCount} cung-cạnh đồng thuận
                            {tuHoaSummary.topology.unresolvedEdges > 0
                              ? ` · ${tuHoaSummary.topology.unresolvedEdges}/${tuHoaSummary.topology.edgeCount} giữ trạng thái Chưa xác định (dị bản thiên can)`
                              : ''}
                          </dd>
                        </div>
                        <div>
                          <dt>Tự hóa hình học (chỉ tính trên cung-cạnh đồng thuận)</dt>
                          <dd>Ly tâm: {tuHoaSummary.topology.lyTamCount} · Hướng tâm: {tuHoaSummary.topology.huongTamCount}</dd>
                        </div>
                        <div>
                          <dt>Độ phủ bảng Khâm Thiên</dt>
                          <dd>{tuHoaSummary.khamThienAttestedSlots}/{tuHoaSummary.khamThienTotalSlots} ô có ghi nhận tư liệu Khâm Thiên; {tuHoaSummary.khamThienUnresolvedSlots}/{tuHoaSummary.khamThienTotalSlots} ô giữ trạng thái chưa phân giải</dd>
                        </div>
                        <div>
                          <dt>Tứ Hóa vận hạn</dt>
                          <dd>Chưa mở (chỉ áp dụng Tứ Hóa nguyên cục)</dd>
                        </div>
                      </dl>
                    </>
                  ) : (
                    <div className="hub-neutral-box" role="status">
                      <p><strong>Đồ thị Phi Tinh &amp; bảng Khâm Thiên không hiển thị trong góc nhìn {activeSchool.shortLabel}.</strong></p>
                      <p className="hub-muted">
                        Đồ thị Phi Tinh 12 cung / 48 cung-cạnh và bảng Khâm Thiên thuộc hệ quy chiếu Bắc Phái Phi Tinh; chuyển bộ chọn trường phái sang “Bắc Phái Phi Tinh (cấu trúc)” để xem phần cấu trúc này.
                      </p>
                    </div>
                  )}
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

              <div
                className={temporalModel.calendarUncertainty.hasUncertainty ? 'hub-uncertainty-guard' : 'hub-baseline-note'}
                role={temporalModel.calendarUncertainty.hasUncertainty ? 'status' : undefined}
              >
                <EpistemicBadge badgeId={temporalModel.calendarUncertainty.hasUncertainty ? 'unresolved' : 'structural_analysis'} />
                <span>
                  <strong>Kiểm tra ranh giới lịch &amp; giờ sinh:</strong> {temporalModel.calendarUncertainty.noticeVi}
                </span>
              </div>

              {temporalModel.calendarUncertainty.boundaryDisclosures?.length > 0 && (
                <ul className="hub-list" aria-label="Cảnh báo ranh giới lịch âm và múi giờ">
                  {temporalModel.calendarUncertainty.boundaryDisclosures.map((item) => (
                    <li key={item.id} className="hub-list-row">
                      <span><strong>{item.titleVi}:</strong> {item.noticeVi}</span>
                      <EpistemicBadge badgeId="unresolved" />
                    </li>
                  ))}
                </ul>
              )}

              <h4>Phân biệt phạm vi các tầng vận hạn</h4>
              <ul className="hub-period-status-grid">
                {temporalModel.periodStatusLabels.map((row) => (
                  <li key={row.id} className="hub-period-status-item">
                    <div className="hub-inline-meta">
                      <strong>{row.name}</strong>
                      <EpistemicBadge badgeId={row.badgeId} />
                    </div>
                    <span>{row.statusLabel}</span>
                  </li>
                ))}
              </ul>

              <div className="hub-layer-controls">
                <label className="hub-control-label" htmlFor={`${baseId}-view-year`}>
                  Năm dương lịch cần xem
                  <input
                    id={`${baseId}-view-year`}
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="1960–2199"
                    value={viewYearInput}
                    aria-invalid={temporalModel.solarYearContext.invalidViewYearInput ? 'true' : undefined}
                    aria-describedby={temporalModel.solarYearContext.invalidViewYearInput ? `${baseId}-view-year-error` : undefined}
                    onChange={(e) => updateTemporalPick({ viewYear: e.target.value })}
                  />
                </label>
                <label className="hub-control-label" htmlFor={`${baseId}-nominal-age`}>
                  Tuổi mụ đối chiếu Đại Vận
                  <input
                    id={`${baseId}-nominal-age`}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="1–150"
                    value={nominalAgeInput}
                    aria-invalid={temporalModel.ageLookup.status === 'INVALID_AGE' ? 'true' : undefined}
                    aria-describedby={temporalModel.ageLookup.status === 'INVALID_AGE' ? `${baseId}-nominal-age-error` : undefined}
                    onChange={(e) => updateTemporalPick({ nominalAge: e.target.value })}
                  />
                </label>
                <label className="hub-control-label" htmlFor={`${baseId}-year-branch`}>
                  Địa chi năm xem (Lưu Thái Tuế)
                  <select
                    id={`${baseId}-year-branch`}
                    value={viewYearBranch}
                    onChange={(e) => updateTemporalPick({ branch: e.target.value })}
                  >
                    <option value="">
                      {!temporalModel.calendarUncertainty.hasUncertainty && temporalModel.solarYearContext.derivedBranch
                        ? `Tự suy từ năm xem (${temporalModel.solarYearContext.derivedBranch})`
                        : 'Chưa chọn chi năm xem'}
                    </option>
                    {YEAR_BRANCHES.map((branch) => (
                      <option key={branch} value={branch}>{branch}</option>
                    ))}
                  </select>
                </label>
                {hasTemporalOverride && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setTemporalPick({ chart: chartData, branch: '', viewYear: '', nominalAge: '' })}
                  >
                    Đặt lại đối chiếu năm / tuổi
                  </button>
                )}
              </div>
              <p className="hub-muted">{temporalModel.solarYearContext.preTetNoteVi}</p>
              {temporalModel.solarYearContext.invalidViewYearInput && (
                <p id={`${baseId}-view-year-error`} className="hub-neutral-box">
                  Năm dương lịch cần xem không hợp lệ (cần số nguyên từ 1960 đến 2199).
                </p>
              )}
              {temporalModel.solarYearContext.branchOverridden && (
                <p className="hub-muted">
                  Đang dùng địa chi tự chọn ({viewYearBranch}) thay cho địa chi suy từ năm dương lịch ({temporalModel.solarYearContext.derivedBranch}).
                </p>
              )}
              {temporalModel.ageLookup.status !== 'HELD_UNCERTAIN' && temporalModel.ageLookup.noticeVi && (
                <p
                  id={temporalModel.ageLookup.status === 'INVALID_AGE' ? `${baseId}-nominal-age-error` : undefined}
                  className="hub-neutral-box"
                >
                  {temporalModel.ageLookup.noticeVi}
                </p>
              )}
              {temporalModel.calendarUncertainty.hasUncertainty ? (
                <p className="hub-muted" role="status">
                  Tọa độ Lưu Thái Tuế đang tạm giữ do dữ kiện lịch âm hoặc giờ sinh bất định.
                </p>
              ) : temporalModel.luuThaiTue ? (
                <p className="hub-highlight-line" role="status">
                  <strong>Lưu Thái Tuế ({temporalModel.luuThaiTue.branch}):</strong> cung <strong>{temporalModel.luuThaiTue.palaceTitle}</strong> — {temporalModel.luuThaiTue.note}
                </p>
              ) : (
                <p className="hub-muted">Chọn địa chi năm xem hoặc nhập năm dương lịch để đối chiếu tọa độ Lưu Thái Tuế trên 12 cung.</p>
              )}

              <h4>Đối chiếu song song quy ước Đại Vận (không chọn một phái thắng)</h4>
              {temporalModel.daiVanParallel.held ? (
                <p className="hub-muted" role="status">
                  {temporalModel.daiVanParallel.holdNoticeVi}
                </p>
              ) : (
                <>
                  <div className="hub-two-regime-grid">
                    <article className="hub-card">
                      <h5>DV-1 — Quy ước cổ điển (Toàn Thư, ứng viên chưa phê duyệt làm chuẩn duy nhất)</h5>
                      <EpistemicBadge badgeId="school_specific" />
                      <p>{temporalModel.daiVanParallel.classicalLabel}.</p>
                    </article>
                    <article className="hub-card">
                      <h5>DV-4 — Quy ước đối chiếu hiện đại (ứng viên chưa phê duyệt làm chuẩn duy nhất)</h5>
                      <EpistemicBadge badgeId="school_specific" />
                      <p>{temporalModel.daiVanParallel.modernLabel}.</p>
                    </article>
                  </div>
                  {temporalModel.daiVanParallel.direction === null ? (
                    <p className="hub-neutral-box">{temporalModel.daiVanParallel.directionNoticeVi}</p>
                  ) : (
                    <>
                      <p className="hub-muted">{temporalModel.daiVanParallel.directionNoticeVi}</p>
                      <div className="hub-table-wrap">
                        <table>
                          <caption>
                            Bảng đối chiếu 12 đại vận song song DV-1 (cổ điển Toàn Thư) và DV-4 (hiện đại) — chưa phê duyệt làm chuẩn duy nhất
                          </caption>
                          <thead>
                            <tr>
                              <th scope="col">Đại vận</th>
                              <th scope="col">Khoảng tuổi mụ</th>
                              <th scope="col">DV-1 cổ điển (khởi cung kế cận)</th>
                              <th scope="col">DV-4 hiện đại (khởi cung Mệnh)</th>
                              <th scope="col">Trạng thái đối chiếu</th>
                            </tr>
                          </thead>
                          <tbody>
                            {temporalModel.daiVanParallel.comparisonRows.map((row) => (
                              <tr
                                key={row.periodIndex}
                                className={row.isActive ? 'is-active' : undefined}
                                aria-current={row.isActive ? 'true' : undefined}
                              >
                                <th scope="row">Đại vận {row.periodIndex + 1}</th>
                                <td>{row.ageRange} tuổi</td>
                                <td>{row.dv1Classical.title} ({row.dv1Classical.branchName})</td>
                                <td>{row.dv4Modern.title} ({row.dv4Modern.branchName})</td>
                                <td>{row.isActive ? 'Đang đối chiếu' : 'Chưa phê duyệt'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </>
              )}

              <h4>Tiểu Vận — giữ trạng thái chưa mở</h4>
              <article className="hub-card hub-hold-card">
                <div className="hub-inline-meta">
                  <strong>{temporalModel.tieuVan.label}</strong>
                  <EpistemicBadge badgeId={temporalModel.tieuVan.badgeId} />
                </div>
                <p>{temporalModel.tieuVan.schoolDivergenceNoticeVi}</p>
              </article>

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
                  <summary>Bảng nhãn 12 Đại Vận trên lá số máy chủ (mốc khởi tại Mệnh; quy ước cổ điển Toàn Thư khởi tại cung kế cận)</summary>
                  {!temporalModel.daiVanParallel.held && temporalModel.daiVanParallel.direction === null && (
                    <p className="hub-neutral-box">{temporalModel.daiVanParallel.directionNoticeVi}</p>
                  )}
                  <ul className="hub-decades-grid">
                    {temporalModel.daiVanParallel.decades.map((d) => (
                      <li key={d.position}>
                        <strong>{d.ageRange} tuổi (mốc Mệnh):</strong> {d.title} ({d.branchName})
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
                  <h4>Vô Chính Diệu (phạm vi hẹp cung Tử Tức &amp; giữ khóa Mệnh)</h4>
                  <EpistemicBadge badgeId={controlledSummary.vcdStatus.d5Status === 'UNRESOLVED' ? 'unresolved' : 'structural_analysis'} />
                  <p>
                    {!controlledSummary.vcdStatus.tuTucIsVcd
                      ? 'Cung Tử tức có chính tinh tọa thủ nguyên cục. Quy tắc mượn sao phổ quát cho các cung Vô Chính Diệu khác vẫn giữ trạng thái chưa xác định.'
                      : controlledSummary.vcdStatus.d5Reason === 'R_SECTION_OCCUPIED'
                        ? `Cung Tử tức hiện không có chính tinh, nhưng đang có sao thuộc tập 31 sao xét cung trống (${controlledSummary.vcdStatus.rSectionStarNames.join(', ')}) nên không kích hoạt ngữ cảnh mượn sao đối cung. Sao đối cung chỉ tham chiếu hình học và không làm đổi sao tọa thủ.`
                        : controlledSummary.vcdStatus.d5Reason === 'TUAN_TRIET_UNCERTAINTY'
                          ? 'Cung Tử tức hiện không có sao trong tập 31 sao xét cung trống, nhưng có Tuần hoặc Triệt tại bản cung hoặc đối cung nên hệ thống giữ trạng thái chưa xác định và không kích hoạt ngữ cảnh mượn sao.'
                          : controlledSummary.vcdStatus.d5Status === 'BORROWING_CONTEXT_ONLY'
                            ? `Cung Tử tức hiện trống cả 31 sao xét cung trống và không gặp Tuần/Triệt hai đầu trục (đối cung có: ${controlledSummary.vcdStatus.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao đối cung chỉ tham chiếu hình học, không làm thay đổi sao tọa thủ nguyên cục và không đưa ra dự đoán số con.`
                            : `Cung Tử tức hiện Vô Chính Diệu (đối cung có: ${controlledSummary.vcdStatus.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao mượn đối cung chỉ tham chiếu, không làm thay đổi sao tọa thủ nguyên cục.`}
                  </p>
                  {controlledSummary.vcdStatus.menhIsVcd && (
                    <p className="hub-muted">
                      Cung Mệnh hiện Vô Chính Diệu (đối cung Thiên di: {controlledSummary.vcdStatus.menhOppositeMajors.join(', ') || 'chưa có chính tinh'}). Quy tắc mượn sao cho cung Mệnh chưa mở; sao đối cung chỉ tham chiếu hình học và không đổi sao tọa thủ tại Mệnh.
                    </p>
                  )}
                </article>

                <article className="hub-card">
                  <h4>Truy vết diễn giải đã phát hành</h4>
                  <EpistemicBadge badgeId="unresolved" />
                  {calendarUncertain ? (
                    <p className="hub-neutral-box" role="status">
                      Ranh giới ngày âm lịch chưa chắc chắn — tạm giữ thống kê diễn giải đã phát hành ở trạng thái chưa xác định.
                    </p>
                  ) : (readingsStatus === 'loading' || readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error') ? (
                    <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
                  ) : (
                    <>
                      <p>
                        Hiện có <strong>{controlledSummary.traceableSummary.releasedUnitCount}</strong> mục diễn giải đơn lẻ trên <strong>{controlledSummary.traceableSummary.releasedPalaceCount}</strong> cung (Cát: {controlledSummary.traceableSummary.favourableCount} · Hung: {controlledSummary.traceableSummary.unfavourableCount} · Trung tính/Hỗn hợp: {controlledSummary.traceableSummary.mixedOrNeutralCount}). Không cộng trừ cát hung, không chấm điểm số, và chưa phát hành lời luận tổng hợp toàn lá số.
                      </p>
                      <dl className="hub-counts-grid">
                        <div>
                          <dt>Chính tinh</dt>
                          <dd>{controlledSummary.coverageBreakdown.major.total} ({controlledSummary.coverageBreakdown.major.explicit} sách cổ · {controlledSummary.coverageBreakdown.major.derived} suy dẫn)</dd>
                        </div>
                        <div>
                          <dt>Phụ tinh</dt>
                          <dd>{controlledSummary.coverageBreakdown.supporting.total} ({controlledSummary.coverageBreakdown.supporting.explicit} sách cổ · {controlledSummary.coverageBreakdown.supporting.derived} suy dẫn)</dd>
                        </div>
                        <div>
                          <dt>Sách cổ / điều kiện</dt>
                          <dd>{controlledSummary.knowledgeCounts.explicitCount}</dd>
                        </div>
                        <div>
                          <dt>Suy dẫn có kiểm soát</dt>
                          <dd>{controlledSummary.knowledgeCounts.derivedCount}</dd>
                        </div>
                        <div>
                          <dt>Cách cục đã phát hành</dt>
                          <dd>{controlledSummary.knowledgeCounts.releasedFormationCount}</dd>
                        </div>
                        <div>
                          <dt>Cách cục cấu trúc</dt>
                          <dd>{formationsStatus === 'ready' ? controlledSummary.knowledgeCounts.structuralFormationCount : '…'}</dd>
                        </div>
                        <div>
                          <dt>Cung có diễn giải</dt>
                          <dd>{controlledSummary.knowledgeCounts.palacesWithReadingsCount}/12</dd>
                        </div>
                      </dl>
                      {(controlledSummary.provenanceSummary.attributions.length > 0 || controlledSummary.provenanceSummary.notes.length > 0) && (
                        <div className="hub-provenance-summary">
                          <p className="hub-muted">
                            <strong>Nguồn trích dẫn:</strong>{' '}
                            {controlledSummary.provenanceSummary.attributions.slice(0, 4).join(' · ')}
                            {controlledSummary.provenanceSummary.attributions.length > 4
                              ? ` (+${controlledSummary.provenanceSummary.attributions.length - 4} nguồn khác)`
                              : ''}
                          </p>
                          {controlledSummary.provenanceSummary.notes[0] && (
                            <p className="hub-muted">{controlledSummary.provenanceSummary.notes[0]}</p>
                          )}
                        </div>
                      )}
                    </>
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
                {controlledSummary.standaloneTatAchAxis && (
                  <li className="hub-axis-item">
                    <strong>{controlledSummary.standaloneTatAchAxis.label}</strong>
                    <span>
                      {controlledSummary.standaloneTatAchAxis.palaceA
                        ? `${controlledSummary.standaloneTatAchAxis.palaceA.majors.join(', ') || 'VCD'}`
                        : '—'}
                      {' · đối cung Phụ mẫu: '}
                      {controlledSummary.standaloneTatAchAxis.palaceB
                        ? `${controlledSummary.standaloneTatAchAxis.palaceB.majors.join(', ') || 'VCD'}`
                        : '—'}
                    </span>
                  </li>
                )}
                {controlledSummary.thanOverlay && (
                  <li className="hub-axis-item hub-axis-item--than">
                    <strong>+1 Lớp phủ Thân</strong>
                    <span>
                      Thân cư {controlledSummary.thanOverlay.title}
                      {controlledSummary.thanOverlay.branchName ? ` (${controlledSummary.thanOverlay.branchName})` : ''}
                      {' — không phải cung thứ 13'}
                    </span>
                    {controlledSummary.analyticalOverlay?.schoolDivergenceNoteVi && (
                      <span className="hub-muted">{controlledSummary.analyticalOverlay.schoolDivergenceNoteVi}</span>
                    )}
                  </li>
                )}
              </ul>

              <h4>7 nhóm chủ đề đối chiếu toàn lá số</h4>
              <div className="hub-themes-grid">
                {controlledSummary.thematicBuckets.map((bucket) => (
                  <article key={bucket.id} className="hub-card hub-theme-card">
                    <div className="hub-theme-head">
                      <h5>{bucket.title}</h5>
                      <EpistemicBadge
                        badgeId={
                          bucket.hasReleasedEvidence
                            ? 'source_conditional'
                            : !bucket.readingsReady && (readingsStatus === 'error' || readingsStatus === 'unavailable' || readingsStatus === 'invalid_response')
                              ? 'unresolved'
                              : 'structural_analysis'
                        }
                      />
                    </div>
                    <p className="hub-muted">
                      <strong>Phạm vi:</strong>{' '}
                      {bucket.timingScope === 'TEMPORAL_BOUNDARY_ONLY'
                        ? 'Ranh giới vận hạn (tách biệt với nhận định nguyên cục)'
                        : 'Cấu trúc nguyên cục'}
                    </p>
                    <ul className="hub-theme-facts">
                      {bucket.groundedFacts.map((fact, idx) => (
                        <li key={idx}>{fact}</li>
                      ))}
                    </ul>
                    <p className="hub-muted">
                      <strong>Nguồn căn cứ:</strong> {bucket.evidenceSources.join(' · ')}
                    </p>
                    <p className="hub-muted">
                      <strong>Giới hạn &amp; phần chưa mở:</strong> {bucket.missingOrWithheldNoticeVi}
                    </p>
                    <div className="hub-theme-footer">
                      <span className="hub-theme-guard">Không cộng trừ cát hung · Không chấm điểm số</span>
                      <button
                        type="button"
                        className="secondary-button hub-theme-jump-btn"
                        disabled={!bucket.targetIsChartWide && !bucket.targetPalaceId}
                        onClick={() => (bucket.targetIsChartWide || bucket.targetPalaceId) && navigateToLayer(bucket.targetLayerId, bucket.targetIsChartWide ? null : bucket.targetPalaceId)}
                      >
                        Mở {bucket.targetLayerShortLabel}{!bucket.targetIsChartWide && bucket.targetPalaceTitle ? ` · cung ${bucket.targetPalaceTitle}` : ''}
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <details className="hub-details">
                <summary>Cam kết kiểm soát tổng hợp</summary>
                <p>
                  Mọi nhận định đã phát hành đều gắn với đúng sao và cung tương ứng. Các yếu tố cát và hung luôn hiển thị song song để người đọc tự đối chiếu; hệ thống không gán điểm số cuộc đời và không đưa ra kết luận y khoa, sinh sản hay tuổi thọ chắc chắn.
                </p>
              </details>
            </div>
          )}

          <nav className="hub-layer-footer-nav" aria-label="Điều hướng giữa các tầng">
            <button
              type="button"
              className="secondary-button hub-layer-step-btn"
              disabled={!prevLayer}
              onClick={() => prevLayer && navigateToLayer(prevLayer.id)}
            >
              ← Tầng trước{prevLayer ? `: ${prevLayer.shortTitle}` : ''}
            </button>
            <span className="hub-layer-step-pos">
              Tầng {activeLayer.number} / {READING_LAYERS.length}
            </span>
            <button
              type="button"
              className="secondary-button hub-layer-step-btn"
              disabled={!nextLayer}
              onClick={() => nextLayer && navigateToLayer(nextLayer.id)}
            >
              Tầng tiếp{nextLayer ? `: ${nextLayer.shortTitle}` : ''} →
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
}

export default memo(ElevenLayerReadingHub);
