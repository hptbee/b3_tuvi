import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { mapChart } from '../tuvi/chartModel.js';
import { contextualStarId, functionPalaceId } from '../tuvi/contextualInterpretations.js';
import { badgeIdsForV3Readings, partitionV3Readings } from '../tuvi/epistemicBadges.js';
import {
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
  computePalaceEvidenceDetailByFnId,
  getPalaceGeometry,
  isCalendarBoundaryUncertain,
  majorStarsOf,
  supportingStarsOf,
} from '../tuvi/readingLayers.js';
import {
  computePalaceCoverageByFnId,
  scrollTabIntoView,
} from './readingHub/hubHelpers.js';
import { PalacePickerBar } from './readingHub/hubPrimitives.jsx';
import {
  HubHeader,
  HubLayerFooterNav,
  HubLayerPanelHeader,
  HubLayerTablist,
} from './readingHub/HubChrome.jsx';
import { Layer1LaSoPanel, Layer2MenhThanCucPanel } from './readingHub/FoundationalLayers.jsx';
import { Layer3ChinhTinhPanel, Layer4PhuTinhPanel } from './readingHub/StarPalaceLayers.jsx';
import { Layer5TamPhuongPanel, Layer6TrungChauPanel } from './readingHub/StructuralSystemLayers.jsx';
import { Layer7CachCucPanel } from './readingHub/FormationLayerPanel.jsx';
import { Layer8TuHoaPhiTinhPanel, Layer9LaiNhanCungPanel } from './readingHub/CrossSchoolLayers.jsx';
import { Layer10DaiVanLuuNienPanel } from './readingHub/TemporalLayerPanel.jsx';
import { Layer11TongHopPanel } from './readingHub/ControlledSummaryLayerPanel.jsx';
import './ElevenLayerReadingHub.css';

function computeLayerBadgeState({
  activeLayer,
  activeLayerId,
  calendarUncertain,
  chartWideUncertain,
  menhThanCucModel,
  activeMajorBadgeIds,
  activeMajorPartition,
  currentResolvedSup,
  activeSupportingItems,
  activeSupSummaryEntry,
  starSystem,
  readingsStatus,
  formationModel,
  tuHoaSummary,
  laiNhan,
  temporalModel,
  controlledSummary,
}) {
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
      layerBadgeIds = activeSupSummaryEntry.regimes.map((reg) => (reg === 'derived_rule' || reg === 'derived_fallback' ? 'controlled_derived' : 'source_conditional'));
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
  } else if (activeLayerId === 'tong_hop_kiem_soat') {
    layerBadgeIds = calendarUncertain
      || chartWideUncertain
      || readingsStatus === 'error'
      || readingsStatus === 'unavailable'
      || readingsStatus === 'invalid_response'
      ? ['unresolved']
      : controlledSummary?.readingsReady && (controlledSummary?.traceableSummary?.releasedUnitCount ?? 0) > 0
        ? ['source_conditional']
        : ['structural_analysis'];
  }
  return { layerBadgeIds, layerHasFormationPeer };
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
  const [temporalPick, setTemporalPick] = useState({ chart: null, branch: '', viewYear: '', viewMonth: '', viewDay: '', nominalAge: '' });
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
  const viewMonthInput = temporalMatchesChart ? temporalPick.viewMonth : '';
  const viewDayInput = temporalMatchesChart ? temporalPick.viewDay : '';
  const nominalAgeInput = temporalMatchesChart ? temporalPick.nominalAge : '';
  const hasTemporalOverride = Boolean(viewYearBranch || viewYearInput || viewMonthInput || viewDayInput || nominalAgeInput);
  const updateTemporalPick = (patch) => {
    setTemporalPick((prev) => {
      const base = prev.chart === chartData
        ? prev
        : { chart: chartData, branch: '', viewYear: '', viewMonth: '', viewDay: '', nominalAge: '' };
      return { ...base, chart: chartData, ...patch };
    });
  };
  const resetTemporalPick = () => {
    setTemporalPick({ chart: chartData, branch: '', viewYear: '', viewMonth: '', viewDay: '', nominalAge: '' });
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
    () => buildFormationLayerModel(chartReadings, formations, committedChart ?? chartData?.calendar, chartData?.lunarInfo),
    [chartReadings, formations, committedChart, chartData?.calendar, chartData?.lunarInfo],
  );
  const layer1TuHoaAttribution = useMemo(
    () => buildLayer1TuHoaAttribution(committedChart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo),
    [committedChart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo],
  );
  const tuHoaSummary = useMemo(
    () => buildTuHoaAndFlyingSummary(committedChart, chartData?.lunarInfo, chartData?.calendar, userInfo),
    [committedChart, chartData?.lunarInfo, chartData?.calendar, userInfo],
  );
  const laiNhan = useMemo(
    () => buildLaiNhanModel(committedChart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo),
    [committedChart, chartData?.lunarInfo, schoolView, chartData?.calendar, userInfo],
  );
  const temporalModel = useMemo(
    () => buildTemporalDisplayModel(
      committedChart,
      viewYearBranch,
      chartData?.calendar,
      chartData?.lunarInfo,
      userInfo,
      {
        viewYear: viewYearInput,
        viewMonth: viewMonthInput,
        viewDay: viewDayInput,
        nominalAge: nominalAgeInput,
        chartReadings,
      },
    ),
    [committedChart, viewYearBranch, chartData?.calendar, chartData?.lunarInfo, userInfo, viewYearInput, viewMonthInput, viewDayInput, nominalAgeInput, chartReadings],
  );
  const controlledSummary = useMemo(
    () => buildControlledSummaryModel(
      committedChart,
      chartReadings,
      schoolView,
      formations,
      chartData?.calendar,
      chartData?.lunarInfo,
      userInfo,
      {
        viewYear: viewYearInput,
        viewMonth: viewMonthInput,
        viewDay: viewDayInput,
        nominalAge: nominalAgeInput,
        temporalModel,
      },
    ),
    [committedChart, chartReadings, schoolView, formations, chartData?.calendar, chartData?.lunarInfo, userInfo, viewYearInput, viewMonthInput, viewDayInput, nominalAgeInput, temporalModel],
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
  const supportingExplicitByStarId = new Map(
    (activePalaceSupportingSummary?.explicitStars || []).map((entry) => [entry.starId, entry]),
  );

  const palaceCoverageByFnId = computePalaceCoverageByFnId(chartReadings, { calendarUncertain, readingsStatus });
  const palaceEvidenceByFnId = computePalaceEvidenceDetailByFnId(chartReadings, { calendarUncertain, chartWideUncertain, readingsStatus });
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
  const birthSource = userInfo || chartData?.normalizedChart?.input || null;
  const chartIdentityKey = [
    birthSource?.year ?? '',
    birthSource?.month ?? '',
    birthSource?.day ?? '',
    birthSource?.hour ?? '',
    birthSource?.gender ?? '',
    chartData?.lunarInfo?.lunarYear ?? '',
    chartData?.lunarInfo?.lunarMonth ?? '',
    chartData?.lunarInfo?.lunarDay ?? '',
    chartData?.lunarInfo?.isLeapMonth ? 1 : 0,
    chart.menhId ?? '',
    chart.thanId ?? '',
    chartData?.calendar?.certainty ?? '',
  ].join(':');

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

  const selectPalacePos = (palacePos) => {
    setLocalPick({
      chart: chartData,
      sig: selectionSig,
      palacePos,
      majorKey: null,
      supportingKey: null,
    });
  };

  const selectMajorKey = (majorKey) => {
    setLocalPick({
      chart: chartData,
      sig: selectionSig,
      palacePos: activePalacePos,
      majorKey,
      supportingKey: pickedSupportingKey,
    });
  };

  const selectSupportingKey = (supportingKey) => {
    setLocalPick({
      chart: chartData,
      sig: selectionSig,
      palacePos: activePalacePos,
      majorKey: pickedMajorKey,
      supportingKey,
    });
  };

  const palacePicker = (
    <PalacePickerBar
      activePalacePos={activePalacePos}
      activePalace={activePalace}
      palaceOptions={palaceOptions}
      palaceCoverageByFnId={palaceCoverageByFnId}
      activePalaceCoverage={activePalaceCoverage}
      activePalaceReleasedCount={activePalaceReleasedCount}
      readingsStatus={readingsStatus}
      activeLayerId={activeLayerId}
      activeMajorStar={activeMajorStar}
      activeSupportingStar={activeSupportingStar}
      onSelectPalace={selectPalacePos}
      onNavigateAnchor={onNavigateAnchor}
    />
  );

  const { layerBadgeIds, layerHasFormationPeer } = computeLayerBadgeState({
    activeLayer,
    activeLayerId,
    calendarUncertain,
    chartWideUncertain,
    menhThanCucModel,
    activeMajorBadgeIds,
    activeMajorPartition,
    currentResolvedSup,
    activeSupportingItems,
    activeSupSummaryEntry,
    starSystem,
    readingsStatus,
    formationModel,
    tuHoaSummary,
    laiNhan,
    temporalModel,
    controlledSummary,
  });

  return (
    <section
      id="eleven-layer-hub"
      className="panel eleven-layer-hub"
      aria-labelledby={`${baseId}-heading`}
    >
      <HubHeader
        baseId={baseId}
        schoolView={schoolView}
        schoolPanelId={schoolPanelId}
        schoolTabRefs={schoolTabRefs}
        onSelectSchool={setSchoolView}
      />

      <div
        id={schoolPanelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-school-${activeSchool.id}`}
        className="hub-body"
      >
        <p className="hub-school-summary" role="status" aria-live="polite">
          <strong>{activeSchool.label}:</strong> {activeSchool.summary}
        </p>

        <HubLayerTablist
          baseId={baseId}
          activeLayerId={activeLayerId}
          layerPanelId={layerPanelId}
          layerTabRefs={layerTabRefs}
          onSelectLayer={setActiveLayerId}
        />

        <div
          id={layerPanelId}
          role="tabpanel"
          aria-labelledby={`${baseId}-layer-${activeLayer.id}`}
          tabIndex={0}
          className="hub-layer-panel"
        >
          <HubLayerPanelHeader
            headingRef={layerHeadingRef}
            activeLayer={activeLayer}
            layerBadgeIds={layerBadgeIds}
            layerHasFormationPeer={layerHasFormationPeer}
            activeSchool={activeSchool}
            calendarUncertain={calendarUncertain}
            readingsStatus={readingsStatus}
            controlledSummary={controlledSummary}
          />

          {activeLayerId === 'la_so' && (
            <Layer1LaSoPanel
              calendarUncertain={calendarUncertain}
              menhPalace={menhPalace}
              thanPalace={thanPalace}
              cucLabel={cucLabel}
              amDuongLabel={amDuongLabel}
              layer1TuHoaAttribution={layer1TuHoaAttribution}
              palaceCount={palaceOptions.length}
            />
          )}

          {activeLayerId === 'menh_than_cuc' && (
            <Layer2MenhThanCucPanel
              menhThanCucModel={menhThanCucModel}
              menhPalace={menhPalace}
              thanPalace={thanPalace}
              onNavigateLayer={navigateToLayer}
            />
          )}

          {activeLayerId === 'chinh_tinh' && (
            <Layer3ChinhTinhPanel
              palacePicker={palacePicker}
              menhThanCucModel={menhThanCucModel}
              activePalace={activePalace}
              palaceInteraction={palaceInteraction}
              palaceMajors={palaceMajors}
              activeMajorStar={activeMajorStar}
              readingsStatus={readingsStatus}
              activePalaceReadings={activePalaceReadings}
              calendarUncertain={calendarUncertain}
              chartWideUncertain={chartWideUncertain}
              activeMajorItems={activeMajorItems}
              activeMajorBadgeIds={activeMajorBadgeIds}
              activeMajorPartition={activeMajorPartition}
              activeMajorReading={activeMajorReading}
              chartReadings={chartReadings}
              chartKey={chartIdentityKey}
              onSelectMajorKey={selectMajorKey}
              onNavigateLayer={(layerId) => navigateToLayer(layerId)}
            />
          )}

          {activeLayerId === 'phu_tinh' && (
            <Layer4PhuTinhPanel
              palacePicker={palacePicker}
              menhThanCucModel={menhThanCucModel}
              activePalace={activePalace}
              palaceInteraction={palaceInteraction}
              palaceSupportings={palaceSupportings}
              activeSupportingStar={activeSupportingStar}
              calendarUncertain={calendarUncertain}
              supportingSummaryByStarId={supportingSummaryByStarId}
              supportingExplicitByStarId={supportingExplicitByStarId}
              committedChart={committedChart}
              userInfo={userInfo}
              chartReadings={chartReadings}
              lunarInfo={chartData?.lunarInfo}
              chartKey={chartIdentityKey}
              onSelectSupportingKey={selectSupportingKey}
              onSupportingResolved={handleSupportingResolved}
              onNavigateLayer={(layerId) => navigateToLayer(layerId)}
            />
          )}

          {activeLayerId === 'tam_phuong_tu_chinh' && (
            <Layer5TamPhuongPanel
              palacePicker={palacePicker}
              geometry={geometry}
              menhThanCucModel={menhThanCucModel}
              palaceEvidenceByFnId={palaceEvidenceByFnId}
              readingsStatus={readingsStatus}
              calendarUncertain={calendarUncertain}
              chartWideUncertain={chartWideUncertain}
              onNavigateLayer={navigateToLayer}
            />
          )}

          {activeLayerId === 'trung_chau_tinh_he' && (
            <Layer6TrungChauPanel
              palacePicker={palacePicker}
              starSystem={starSystem}
            />
          )}

          {activeLayerId === 'cach_cuc' && (
            <Layer7CachCucPanel
              chart={chart}
              formationModel={formationModel}
              formationsStatus={formationsStatus}
              readingsStatus={readingsStatus}
              calendarUncertain={calendarUncertain}
              chartReadings={chartReadings}
              onNavigateAnchor={onNavigateAnchor}
            />
          )}

          {activeLayerId === 'tu_hoa_phi_tinh' && (
            <Layer8TuHoaPhiTinhPanel
              tuHoaSummary={tuHoaSummary}
              schoolView={schoolView}
              activeSchool={activeSchool}
            />
          )}

          {activeLayerId === 'lai_nhan_cung' && (
            <Layer9LaiNhanCungPanel
              laiNhan={laiNhan}
              schoolView={schoolView}
            />
          )}

          {activeLayerId === 'dai_van_luu_nien' && (
            <Layer10DaiVanLuuNienPanel
              baseId={baseId}
              temporalModel={temporalModel}
              viewYearInput={viewYearInput}
              viewMonthInput={viewMonthInput}
              viewDayInput={viewDayInput}
              nominalAgeInput={nominalAgeInput}
              viewYearBranch={viewYearBranch}
              hasTemporalOverride={hasTemporalOverride}
              onUpdateTemporalPick={updateTemporalPick}
              onResetTemporalPick={resetTemporalPick}
            />
          )}

          {activeLayerId === 'tong_hop_kiem_soat' && (
            <Layer11TongHopPanel
              controlledSummary={controlledSummary}
              calendarUncertain={calendarUncertain}
              chartWideUncertain={chartWideUncertain}
              readingsStatus={readingsStatus}
              formationsStatus={formationsStatus}
              chartReadings={chartReadings}
              onNavigateLayer={navigateToLayer}
            />
          )}

          <HubLayerFooterNav
            prevLayer={prevLayer}
            nextLayer={nextLayer}
            activeLayer={activeLayer}
            totalLayers={READING_LAYERS.length}
            onNavigateLayer={(layerId) => navigateToLayer(layerId)}
          />
        </div>
      </div>
    </section>
  );
}

export default memo(ElevenLayerReadingHub);
