/* global __V3_LOCAL_PREVIEW__ */
import './UxSimplification.css';
import CalendarNotice from './CalendarNotice';
import React, { memo, useCallback, useMemo, useState } from 'react';
import TuViChart from './TuViChart';
import ChartScroll from './ChartScroll';
import CachCucPanel from './CachCucPanel';
import StructuredAnalysis from './StructuredAnalysis';
import ChartActions from './ChartActions';
import { mapAnalysis } from '../tuvi/chartModel';
import useContextualInterpretations from '../tuvi/useContextualInterpretations';
import useChartReadings from '../tuvi/useChartReadings';
import ChartReadings from './ChartReadings';
import ElevenLayerReadingHub from './ElevenLayerReadingHub';

// Owns cross-panel state so the chart can show formation and time-position data
// that the side panels fetch. Each panel stays independently usable.
function TuViWorkspace({ chartData, userInfo }) {
  const contextualByPalace = useContextualInterpretations(chartData, userInfo);
  const chartReadings = useChartReadings(chartData, userInfo);
  // Analysis depends on the birth input only; the panels re-report when it changes.
  const birth = [userInfo?.year, userInfo?.month, userInfo?.day, userInfo?.hour, userInfo?.gender].join('-');
  const [analysisState, setAnalysisState] = useState({ birth: null, status: 'loading', body: null });
  const [formationState, setFormationState] = useState({ birth: null, list: [] });
  const [highlight, setHighlight] = useState({ chart: null, id: null });
  const [timeSelection, setTimeSelection] = useState(null);
  // Read-only projection for the formation panel; the chart reducer owns selection.
  const [selectionContext, setSelectionContext] = useState(null);
  const [navigation, setNavigation] = useState(null);
  const onAnalysis = useCallback((status, body) => setAnalysisState({ birth, status, body }), [birth]);
  const onFormations = useCallback((list, status = 'ready') => setFormationState({ birth, chart: chartData, list, status }), [birth, chartData]);
  const formationsCurrent = formationState.birth === birth && formationState.chart === chartData;
  const formations = formationsCurrent ? formationState.list : [];
  const formationsStatus = formationsCurrent ? formationState.status : 'loading';
  const onHighlight = useCallback(id => setHighlight({ chart: chartData, id }), [chartData]);
  const current = analysisState.birth === birth ? analysisState : { status: 'loading', body: null };
  const analysis = useMemo(() => mapAnalysis(current.body), [current.body]);
  const onTimeFocus = useCallback(id => setTimeSelection(id ? { birth, body: current.body, id } : null), [birth, current.body]);
  const timeFocus = current.status === 'ready' && timeSelection?.birth === birth && timeSelection?.body === current.body
    ? analysis.overlays.find(item => item.id === timeSelection.id) || null : null;
  const temporalPalace = timeFocus && current.body?.statements.find(item => !item.thanOverlay && String(item.palaceId) === String(timeFocus.palaceId));
  const highlightedId = highlight.chart === chartData ? highlight.id : null;
  const formation = formations.find(item => item.id === highlightedId) || null;
  const onSelectionChange = useCallback(selection => setSelectionContext(previous => {
    if (previous?.chart === chartData && previous.selection?.palaceId === selection?.palaceId && previous.selection?.star?.key === selection?.star?.key) return previous;
    return { chart: chartData, selection };
  }), [chartData]);
  const onNavigateAnchor = useCallback((palaceId, formationId = null, starKey = null) => {
    onHighlight(formationId ?? null);
    setNavigation(previous => ({ chart: chartData, palaceId, starKey: starKey ?? null, sequence: (previous?.sequence || 0) + 1 }));
  }, [chartData, onHighlight]);

  return <>
    <div className="chart-view">
      <CalendarNotice calendar={chartData.calendar} />
      <ChartScroll skipTargetId="chart-actions-heading">
        <TuViChart internalPreviewContext={__V3_LOCAL_PREVIEW__ && import.meta.env.MODE === 'internal-preview' ? { chartData, userInfo } : undefined} lunarInfo={chartData.lunarInfo} tuviInfo={chartData.tuviInfo} normalizedChart={chartData.normalizedChart} userInfo={userInfo} calendar={chartData.calendar}
          contextualByPalace={contextualByPalace} releasedChartResource={chartReadings} analysis={analysis} analysisStatus={current.status} formations={formations} formationsStatus={formationsStatus} formation={formation} onClearFormation={() => onHighlight(null)}
          timeFocus={timeFocus} onClearTimeFocus={() => onTimeFocus(null)} onSelectionChange={onSelectionChange}
          onHighlightFormation={onHighlight} navigation={navigation?.chart === chartData ? navigation : null} />
      </ChartScroll>
      <ChartActions chartData={chartData} />
      <ChartReadings resource={chartReadings} temporalFocus={temporalPalace ? {...timeFocus,functionPalaceId:temporalPalace.functionId} : null} onClearTimeFocus={() => onTimeFocus(null)} />
      <ElevenLayerReadingHub
        chartData={chartData}
        userInfo={userInfo}
        chartReadings={chartReadings}
        analysis={analysis}
        formations={formations}
        formationsStatus={formationsStatus}
        selection={selectionContext?.chart === chartData ? selectionContext.selection : null}
        onNavigateAnchor={onNavigateAnchor}
      />
    </div>
    <details className="chart-more-tools evidence-panel">
      <summary id="chart-more-tools">Khám phá thêm</summary>
      <p>Cách cục, vị trí theo thời gian và thông tin đối chiếu.</p>
    <CachCucPanel chartData={chartData} userInfo={userInfo} onFormations={onFormations} highlightedId={highlightedId} onHighlight={onHighlight}
      selection={selectionContext?.chart === chartData ? selectionContext.selection : null} onNavigateAnchor={onNavigateAnchor} releasedChartResource={chartReadings} />
    <StructuredAnalysis userInfo={userInfo} onAnalysis={onAnalysis} onTimeFocus={onTimeFocus} showPalaces={false} />
    </details>
  </>;
}

// Memoized: the birth form's draft state lives in App and changes on every keystroke.
export default memo(TuViWorkspace);
