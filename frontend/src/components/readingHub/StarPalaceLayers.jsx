import { useEffect, useMemo } from 'react';
import { palaceTitle } from '../../tuvi/chartModel.js';
import { contextualStarId, functionPalaceId } from '../../tuvi/contextualInterpretations.js';
import { badgeIdsForV3Readings, partitionV3Readings } from '../../tuvi/epistemicBadges.js';
import {
  formationPeerDedupeKey,
  isCalendarBoundaryUncertain,
  supportingToneBucket,
} from '../../tuvi/readingLayers.js';
import useV3PublicInterpretations from '../../tuvi/useV3PublicInterpretations.js';
import ReleasedV3Readings from '../ReleasedV3Readings';
import {
  HELD_TUAN_TRIET_VI,
  regimeSummaryNoteVi,
  starNameWithBrightness,
} from './hubHelpers.js';
import {
  EpistemicBadge,
  GeneralStarDisclosure,
  PalaceInteractionCard,
  ReadingsFetchState,
  TuanTrietMarkerPills,
} from './hubPrimitives.jsx';

function deriveChartKey(chart, birth, lunarInfo = null) {
  const b = birth || chart?.input || chart?.normalizedChart?.input || null;
  const l = lunarInfo || chart?.lunarInfo || chart?.normalizedChart?.lunar || null;
  const menhId = chart?.menhId ?? chart?.normalizedChart?.menhPalaceId ?? '';
  const thanId = chart?.thanId ?? chart?.normalizedChart?.thanPalaceId ?? '';
  const cal = chart?.calendar?.certainty ?? '';
  return [
    b?.year ?? '', b?.month ?? '', b?.day ?? '', b?.hour ?? '', b?.gender ?? '',
    l?.lunarYear ?? '', l?.lunarMonth ?? '', l?.lunarDay ?? '', l?.isLeapMonth ? 1 : 0,
    menhId, thanId, cal,
  ].join(':');
}

function readingMergeDedupeKey(palaceId, item, idx) {
  if (item?.regime === 'formation_peer') {
    return `fp:${formationPeerDedupeKey(palaceId, item, `${item?.starId ?? ''}:${idx}`)}`;
  }
  return `std:${JSON.stringify([
    palaceId ?? '',
    item?.starId ?? '',
    item?.regime ?? '',
    item?.polarity ?? '',
    item?.conditionVi ?? '',
    Array.isArray(item?.paragraphs) ? item.paragraphs : [],
  ])}`;
}

export function SupportingStarContextualPanel({
  star,
  palace,
  committedChart,
  committedBirth,
  chartReadings,
  lunarInfo = null,
  chartKey = null,
  onResolvedState = null,
}) {
  const starId = contextualStarId(star);
  const palaceId = functionPalaceId(palace);
  const selected = useMemo(() => ({ starId, palaceId }), [starId, palaceId]);
  const batchStatus = chartReadings?.status ?? 'idle';
  const batchPalace = batchStatus === 'available'
    ? (chartReadings.palaces?.find((p) => p.palaceId === palaceId) || null)
    : null;
  const batchEntry = batchPalace?.readings?.find((r) => r.selection?.starId === starId) || null;
  const prehydratedExplicitEntry = batchPalace?.explicitSupportingReadings?.find((r) => r.selection?.starId === starId) || null;
  const summaryStarEntry = batchPalace?.supportingSummary?.stars?.find((s) => s.starId === starId) || null;
  const prehydratedExplicitCoversAllIndividual = Boolean(
    prehydratedExplicitEntry
    && prehydratedExplicitEntry.availability === 'released'
    && (prehydratedExplicitEntry.interpretations?.length ?? 0) > 0
    && (!summaryStarEntry || summaryStarEntry.regimes.every((reg) => reg === 'explicit_rule')),
  );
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
    star && palace && (!batchEntry || batchOnlyFormationPeers) && !prehydratedExplicitCoversAllIndividual
    && !batchLoading && !batchInvalid && !batchFailed && !batchIdle
    && !natalUncertain && starId && palaceId,
  );
  const single = useV3PublicInterpretations(needSingle ? committedChart : null, needSingle ? committedBirth : null, selected);

  const interpretations = useMemo(() => {
    if (natalUncertain) return [];
    if (batchEntry && !batchOnlyFormationPeers) return batchEntry.interpretations ?? [];
    if (prehydratedExplicitCoversAllIndividual) {
      if (!batchOnlyFormationPeers) return prehydratedExplicitEntry.interpretations ?? [];
      const merged = [];
      const seen = new Set();
      const pushItem = (it, idx) => {
        if (!it) return;
        const k = readingMergeDedupeKey(palaceId, it, idx);
        if (seen.has(k)) return;
        seen.add(k);
        merged.push(it);
      };
      (prehydratedExplicitEntry.interpretations ?? []).forEach((it, idx) => pushItem(it, `p${idx}`));
      (batchEntry?.interpretations ?? []).forEach((peer, idx) => pushItem(peer, `b${idx}`));
      return merged;
    }
    if (!batchOnlyFormationPeers) return single.interpretations ?? [];
    const merged = [];
    const seen = new Set();
    const pushItem = (it, idx) => {
      if (!it) return;
      const k = readingMergeDedupeKey(palaceId, it, idx);
      if (seen.has(k)) return;
      seen.add(k);
      merged.push(it);
    };
    (single.interpretations ?? []).forEach((it, idx) => pushItem(it, `s${idx}`));
    (batchEntry?.interpretations ?? []).forEach((peer, idx) => pushItem(peer, `b${idx}`));
    return merged;
  }, [natalUncertain, batchEntry, batchOnlyFormationPeers, prehydratedExplicitCoversAllIndividual, prehydratedExplicitEntry, single.interpretations, palaceId]);

  const undetermined = batchEntry && !batchOnlyFormationPeers
    ? batchEntry.undetermined === true
    : prehydratedExplicitCoversAllIndividual
      ? prehydratedExplicitEntry.undetermined === true || (batchOnlyFormationPeers && batchEntry?.undetermined === true)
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
      <GeneralStarDisclosure
        key={`sup:${chartKey ?? deriveChartKey(committedChart, committedBirth, lunarInfo)}:${palace.id}:${star.key}`}
        star={star}
      />
    </div>
  );
}

export function Layer3ChinhTinhPanel({
  palacePicker,
  menhThanCucModel,
  activePalace,
  palaceInteraction,
  palaceMajors,
  activeMajorStar,
  readingsStatus,
  activePalaceReadings,
  calendarUncertain,
  chartWideUncertain,
  activeMajorItems,
  activeMajorBadgeIds,
  activeMajorPartition,
  activeMajorReading,
  chartReadings,
  chartKey = '',
  onSelectMajorKey,
  onNavigateLayer,
}) {
  return (
    <div className="hub-layer-content">
      {palacePicker}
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
                  onClick={() => onSelectMajorKey(s.key)}
                >
                  <span>{starNameWithBrightness(s)}</span>
                  {chipTag && <span className="hub-chip-meta">{chipTag}</span>}
                </button>
              );
            })}
          </div>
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
          <GeneralStarDisclosure
            key={`maj:${chartKey}:${activePalace.id}:${activeMajorStar.key}`}
            star={activeMajorStar}
          />
        </div>
      )}
      <PalaceInteractionCard
        interaction={palaceInteraction}
        mode="major"
        held={menhThanCucModel.held}
        onSwitchLayer={(layerId) => onNavigateLayer(layerId)}
      />
    </div>
  );
}

export function Layer4PhuTinhPanel({
  palacePicker,
  menhThanCucModel,
  activePalace,
  palaceInteraction,
  palaceSupportings,
  activeSupportingStar,
  calendarUncertain,
  supportingSummaryByStarId,
  supportingExplicitByStarId = null,
  committedChart,
  userInfo,
  chartReadings,
  lunarInfo,
  chartKey = '',
  onSelectSupportingKey,
  onSupportingResolved,
  onNavigateLayer,
}) {
  const polarityShortVi = (pol) => (
    pol === 'favourable' ? 'Cát'
      : pol === 'unfavourable' ? 'Hung'
        : pol === 'mixed' ? 'Hỗn hợp'
          : 'Trung tính'
  );
  return (
    <div className="hub-layer-content">
      {palacePicker}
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
              const starId = contextualStarId(s);
              const supMeta = !calendarUncertain ? supportingSummaryByStarId.get(starId) : null;
              const expMeta = !calendarUncertain ? supportingExplicitByStarId?.get(starId) : null;
              const polText = expMeta?.polarities?.length
                ? ` (${expMeta.polarities.map(polarityShortVi).join('/')})`
                : '';
              const supStatusTag = supMeta
                ? (supMeta.regimes.includes('explicit_rule') ? ` · Sách cổ${polText}` : ' · Suy dẫn')
                : '';
              return (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={isSelected}
                  className={`hub-star-chip${isSelected ? ' is-active' : ''}`}
                  onClick={() => onSelectSupportingKey(s.key)}
                >
                  <span>{starNameWithBrightness(s)}</span>
                  <span className="hub-chip-meta">{toneTag}{supStatusTag}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <SupportingStarContextualPanel
        star={activeSupportingStar}
        palace={activePalace}
        committedChart={committedChart}
        committedBirth={userInfo}
        chartReadings={chartReadings}
        lunarInfo={lunarInfo}
        chartKey={chartKey}
        onResolvedState={onSupportingResolved}
      />
      <PalaceInteractionCard
        interaction={palaceInteraction}
        mode="supporting"
        held={menhThanCucModel.held}
        onSwitchLayer={(layerId) => onNavigateLayer(layerId)}
      />
    </div>
  );
}
