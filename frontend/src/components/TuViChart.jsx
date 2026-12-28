/* global __V3_LOCAL_PREVIEW__ */
import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import ChartInspector from './ChartInspector';
import StarQuickView from './StarQuickView';
import PalaceBox from './PalaceBox';
import PalaceDetails from './PalaceDetails';
import CenterInfo from './CenterInfo';
import ChartOverview from './ChartOverview';
import { CHART_GRID, CHART_NAV_ORDER } from './chartGridOrder';
import StarExplorer from './StarExplorer';
import ChartPrintSummary from './ChartPrintSummary';
import { chartInteractionReducer, INITIAL_INTERACTION } from '../tuvi/chartInteraction';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { POSITIONS, mapChart, palaceTitle } from '../tuvi/chartModel';
import { isCalendarBoundaryUncertain } from '../tuvi/readingLayers';
import './Chart.css';
import './UxSimplification.css';
import './ChartReading.css';
import './ChartPrint.css';

// Command-selected compile-time boundary removes the entire preview import graph in production.
const InternalV3ChartInspector = __V3_LOCAL_PREVIEW__ ? lazy(() => import('../preview/InternalV3ChartInspector')) : null;
const InternalV3PalaceInspector = __V3_LOCAL_PREVIEW__ ? lazy(() => import('../preview/InternalV3PalaceInspector')) : null;
const InternalV3Inspector = __V3_LOCAL_PREVIEW__ ? lazy(() => import('../preview/InternalV3Inspector')) : null;

const NO_OVERLAYS = [];
const NO_CONTEXT = Object.freeze({});

function relationRoles(relations) {
    if (!relations) return {};
    const roles = {};
    relations.giap.forEach(id => { roles[id] = 'giap'; });
    relations.tamHop.forEach(id => { roles[id] = 'tamHop'; });
    if (relations.xungChieu) roles[relations.xungChieu] = 'xungChieu';
    return roles;
}

/**
 * Natal chart grid plus structural palace details. `analysis` (mapAnalysis) and
 * `formations` are optional; the chart stays usable from the chart response alone.
 */
function TuViChart({ internalPreviewContext, lunarInfo, tuviInfo, normalizedChart = null, userInfo, birthHourLabel, calendar = null, analysis = null, analysisStatus = 'idle', formations = [], formationsStatus = 'ready', formation = null, onClearFormation, timeFocus = null, onClearTimeFocus, onSelectionChange, onHighlightFormation, onReadPalace = null, navigation = null, contextualByPalace = NO_CONTEXT, releasedChartResource = null, inspectorAllowed = true, onInspectorRequest }) {
    const chart = useMemo(() => mapChart({ tuviInfo, normalizedChart }), [tuviInfo, normalizedChart]);
    // Keep server calendar certainty and lunarInfo with the committed selection resource, without changing grid interaction identity.
    const committedChart = useMemo(() => chart ? { ...chart, calendar, lunarInfo, normalizedChart } : null, [chart, calendar, lunarInfo, normalizedChart]);
    const [mode, setMode] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 600px)').matches ? 'focused' : 'traditional');
    const [interaction, dispatch] = useReducer(chartInteractionReducer, INITIAL_INTERACTION);
    const readingHeading = useRef(null);
    const pendingReadingFocus = useRef(false);
    const trigger = useRef(null);
    const triggerPalace = useRef(null);
    const consumedNavigation = useRef(null);
    const consumedTimeFocus = useRef(null);
    const chartElement = useRef(null);
    const owned = interaction.chart === chart ? interaction : INITIAL_INTERACTION;
    const current = owned.wholeChart || owned.palaceId ? owned : null;
    const isOpen = inspectorAllowed && owned.open && Boolean(current);
    const selectionRuntime = useRef({ isOpen, reading: mode === 'reading', palaceId: current?.palaceId, onSelectionChange, onClearTimeFocus, onInspectorRequest });
    useEffect(() => { selectionRuntime.current = { isOpen, reading: mode === 'reading', palaceId: current?.palaceId, onSelectionChange, onClearTimeFocus, onInspectorRequest }; }, [isOpen, mode, current?.palaceId, onSelectionChange, onClearTimeFocus, onInspectorRequest]);
    useEffect(() => {
        if (!isOpen || !triggerPalace.current || window.innerWidth >= 1200) return;
        const palace = chartElement.current?.querySelector(`[data-position="${current.palaceId}"]`);
        const target = current.starKey
            ? [...(palace?.querySelectorAll('[data-star-key]') || [])].find(node => node.dataset.starKey === current.starKey)
            : palace?.querySelector('.cung-name-group');
        const top = document.querySelector('.chart-inspector')?.getBoundingClientRect().top;
        const bounds = target?.getBoundingClientRect();
        // Keep the actual chart instance above the bottom sheet (mobile & tablet). Native focus
        // scrolling otherwise centers it behind the fixed inspector.
        if (bounds && top > 0 && (bounds.bottom > top || bounds.top < 0)) {
            window.scrollBy({ top: bounds.top - Math.max(16, (top - bounds.height) / 2), behavior: 'instant' });
        }
    }, [isOpen, current?.palaceId, current?.starKey]);

    const select = useCallback((palaceId, starKey = null) => {
        const runtime = selectionRuntime.current;
        const palace = chart?.palaces[palaceId];
        const star = starKey == null ? null : palace?.stars.find(item => item.key === starKey);
        if (!palace || (starKey != null && !star)) return;
        trigger.current = document.activeElement;
        triggerPalace.current = trigger.current?.closest?.('.palace-box')?.dataset.position;
        if (runtime.reading && palaceId !== runtime.palaceId) pendingReadingFocus.current = true;
        const open = !runtime.reading || starKey !== null;
        if (open) runtime.onInspectorRequest?.();
        dispatch({ type: 'select', chart, palaceId, starKey, open });
        runtime.onSelectionChange?.({ palaceId, star });
        if (starKey === null) runtime.onClearTimeFocus?.();
    }, [chart]);
    const selectWholeChart = useCallback(() => {
        trigger.current = document.activeElement;
        triggerPalace.current = null;
        onInspectorRequest?.();
        dispatch({ type: 'select_chart', chart });
        onSelectionChange?.(null);
    }, [chart, onSelectionChange, onInspectorRequest]);
    const selectStar = useCallback((palaceId, starKey) => {
        if (starKey !== null) { select(palaceId, starKey); return; }
        // Removing a star filter must not navigate or clear an independent time focus.
        if (selectionRuntime.current.palaceId !== palaceId) return;
        dispatch({ type: 'clear_star', chart, palaceId, close: selectionRuntime.current.reading });
        selectionRuntime.current.onSelectionChange?.({ palaceId, star: null });
    }, [chart, select]);
    useEffect(() => {
        if (!navigation || navigation === consumedNavigation.current) return;
        consumedNavigation.current = navigation;
        select(navigation.palaceId, navigation.starKey ?? null);
    }, [navigation, select]);
    // Per-palace display hints are memoized so memo(PalaceBox) skips palaces whose
    // display did not change (e.g. selecting one palace without relations).
    const tuHoaByPalace = useMemo(() => Object.fromEntries(POSITIONS.filter(position => chart?.palaces[position]).map(position => [position,
        Object.fromEntries(chart.palaces[position].stars.filter(star => star.tuHoa?.samePalace)
            .map(star => [star.tuHoa.sourceStarId || star.tuHoa.sourceName, star.tuHoaShort]))])), [chart]);
    const overlaysByPalace = useMemo(() => {
        const map = {};
        (analysis?.overlays || []).forEach(overlay => { (map[overlay.palaceId] ||= []).push(overlay); });
        return map;
    }, [analysis]);
    const formationPalaces = useMemo(() => new Set(formation?.palaceIds || []), [formation]);
    const formationStarsByPalace = useMemo(() => Object.fromEntries([...formationPalaces].map(position => [position,
        new Set((chart?.palaces[position]?.stars || []).filter(star => formationMatchesSelection(formation, { palaceId: position, star }))
            .map(star => star.key))])), [chart, formation, formationPalaces]);
    const relations = current ? analysis?.relations?.[current.palaceId] : null;
    const roles = useMemo(() => relationRoles(relations), [relations]);
    const timePalace = chart?.palaces[timeFocus?.palaceId] ? timeFocus.palaceId : null;
    useEffect(() => {
        if (!timePalace) return;
        dispatch({ type: 'focus', chart, palaceId: timePalace });
    }, [timePalace, timeFocus, chart]);
    useEffect(() => {
        // Focus only after the reducer has made this palace visible on phones.
        if (!timePalace) { consumedTimeFocus.current = null; return; }
        if (consumedTimeFocus.current === timeFocus) return;
        // An independent time update must not steal focus when the inspector
        // closes. It still updates the chart marker and focused palace.
        if (isOpen || mode === 'reading') { consumedTimeFocus.current = timeFocus; return; }
        if (owned.focusedPosition !== timePalace) return;
        consumedTimeFocus.current = timeFocus;
        const target = chartElement.current?.querySelector(`[data-position="${timePalace}"] .cung-name-group`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [timePalace, timeFocus, owned.focusedPosition, isOpen, mode]);
    useEffect(() => {
        if (mode === 'reading' && pendingReadingFocus.current) {
            pendingReadingFocus.current = false;
            readingHeading.current?.focus();
        }
    }, [mode, current?.palaceId]);

    if (!chart || !Object.keys(chart.palaces).length) return <p role="status">Chưa có dữ liệu cung để đọc hoặc in lá số.</p>;
    const { palaces } = chart;
    const available = CHART_NAV_ORDER.filter(position => palaces[position]);
    const focusPosition = available.includes(owned.focusedPosition) ? owned.focusedPosition : timePalace ?? (available.includes(chart.menhId) ? chart.menhId : null) ?? available.find(position => palaces[position].isMenh) ?? available[0];
    const focusPalace = position => { if (mode === 'reading') { select(position); return; } onClearTimeFocus?.(); dispatch({ type: 'focus', chart, palaceId: position }); };
    const movePalace = offset => {
        const index = available.indexOf(mode === 'reading' ? current?.palaceId ?? focusPosition : focusPosition);
        focusPalace(available[(index + offset + available.length) % available.length]);
    };
    const closeInfo = () => {
        dispatch({ type: 'close', chart });
        const movedPalace = triggerPalace.current && Number(triggerPalace.current) !== current?.palaceId;
        const target = movedPalace ? chartElement.current?.querySelector(`[data-position="${current?.palaceId}"] .cung-name-group`) : trigger.current;
        const targetPalace = target?.closest?.('.palace-box');
        const hiddenPalace = Boolean(targetPalace && (mode === 'reading' || (mode === 'focused' && !targetPalace.classList.contains('is-focused'))));
        if (target?.isConnected && !hiddenPalace) target.focus();
        else if (mode === 'reading') {
            (chartElement.current?.querySelector('.chart-reading-panel .detail-star[aria-current="true"] .detail-star-name') || readingHeading.current)?.focus();
        } else {
            const palace = chartElement.current?.querySelector(`[data-position="${current?.palaceId}"]`);
            const visiblePalace = palace && (mode !== 'focused' || palace.classList.contains('is-focused')) ? palace : null;
            const star = [...(visiblePalace?.querySelectorAll('[data-star-key]') || [])].find(node => node.dataset.starKey === current?.starKey);
            (star || visiblePalace?.querySelector('.cung-name-group') || chartElement.current?.querySelector('.palace-box.is-focused .cung-name-group') || chartElement.current?.querySelector('.chart-star-explorer > summary'))?.focus();
        }
    };
    const selectedPalace = current && palaces[current.palaceId];
    const readingPosition = current?.palaceId ?? focusPosition;
    const enterReading = () => {
        pendingReadingFocus.current = true;
        if (!current) {
            dispatch({ type: 'select', chart, palaceId: focusPosition, open: false });
            onSelectionChange?.({ palaceId: focusPosition, star: null });
        } else dispatch({ type: 'close', chart });
        setMode('reading');
    };

    return (
        <div className={`tuvi-chart chart-mode-${mode}`} ref={chartElement}>
            <div className="chart-toolbar" role="region" aria-label="Cách xem lá số">
                <details className="chart-view-options"><summary>Cách xem lá số</summary>
                <div className="chart-mode-switch" role="group" aria-label="Chế độ xem">
                    <button type="button" aria-pressed={mode === 'traditional'} onClick={() => setMode('traditional')}>Toàn bộ 12 cung</button>
                    <button type="button" aria-pressed={mode === 'focused'} onClick={() => setMode('focused')}>Đọc từng cung</button>
                    <button type="button" aria-pressed={mode === 'reading'} onClick={enterReading}>Đọc liên tục</button>
                </div>

                </details>
                {mode !== 'traditional' && <div className="chart-palace-nav">
                    <button type="button" aria-label="Cung trước" onClick={() => movePalace(-1)}>←</button>
                    <label>Cung đang xem<select value={mode === 'reading' ? readingPosition : focusPosition} onChange={event => focusPalace(Number(event.target.value))}>
                        {available.map(position => <option key={position} value={position}>{palaces[position].cungName} · {palaces[position].canChi}</option>)}
                    </select></label>
                    <button type="button" aria-label="Cung tiếp theo" onClick={() => movePalace(1)}>→</button>
                </div>}
            </div>
                {mode !== 'traditional' && <ChartOverview palaces={palaces} focusPosition={mode === 'reading' ? readingPosition : focusPosition} onFocus={focusPalace}
                overlaysByPalace={overlaysByPalace} formationPalaces={formationPalaces} roles={roles} anchorName={selectedPalace ? palaceTitle(selectedPalace) : ''} />}
            {available.length < 12 && <p className="chart-partial-notice" role="status">Dữ liệu lá số chưa đủ 12 cung. Chỉ hiển thị và in những cung đã được cung cấp.</p>}
            {__V3_LOCAL_PREVIEW__ && import.meta.env.MODE === 'internal-preview' && internalPreviewContext &&
                <button type="button" onClick={selectWholeChart}>Tổng quan lá số</button>}
            <StarExplorer chart={chart} selectedPalaceId={current?.palaceId} selectedStarKey={current?.starKey} onSelect={select} />
            {timePalace && <div className="chart-time-focus" role="status">
                <p>Đang đánh dấu thời gian: <strong>{timeFocus.label}</strong> — {timeFocus.detail}, cung {palaceTitle(palaces[timePalace])}.</p>
                {onClearTimeFocus && <button type="button" onClick={() => {
                    onClearTimeFocus();
                    const target = document.getElementById(timeFocus.id === 'dai_han_modern' ? 'modern-major-heading' : 'modern-minor-heading');
                    const tools = target?.closest('.chart-more-tools'); if (tools) tools.open = true; target?.focus();
                }}>Bỏ đánh dấu thời gian</button>}
            </div>}
            <p className="chart-reading-guide">Chọn tên sao để xem ý nghĩa. Chọn tên cung để khám phá các sao trong cung.</p>
            <p className="chart-dai-han-legend">Nhãn số đại hạn trên ô cung: Mốc Mệnh (DV-4 — ứng viên cấu trúc chưa phê duyệt làm chuẩn duy nhất; đối chiếu song song DV-1 cổ điển ở Tầng 10).</p>
            <details className="chart-legend"><summary>Ký hiệu trên lá số</summary><p>Chính tinh được in đậm; các sao phụ nằm ở hai cột bên dưới. Ký hiệu độ sáng giữ nguyên theo dữ liệu: M — Miếu, V — Vượng, Đ — Đắc, B — Bình, H — Hãm. Không có ký hiệu không đồng nghĩa với một mức độ sáng cụ thể.</p><p>Tuần và Triệt được ghi trong từng cung có dữ liệu tương ứng. Số bên cạnh tên cung là nhãn Đại hạn theo Mốc Mệnh (DV-4 — ứng viên cấu trúc chưa phê duyệt làm chuẩn duy nhất), không phải luận vận hạn đã duyệt; xem đối chiếu song song DV-1 cổ điển (khởi từ cung kế cận) tại Tầng 10. Nhãn nhỏ Lộc, Quyền, Khoa, Kỵ đặt cạnh sao gốc của Tứ Hóa trong cùng cung. Khi chọn một cung, các cung Tam hợp (viền liền), Xung chiếu (viền gạch) và Giáp (viền chấm) được ghi nhãn. ĐH, TH, T.Đức, N.Đức là vị trí theo công cụ đối chiếu thời gian bạn đã chọn. Màu sắc chỉ giúp phân biệt sao.</p></details>
            {(selectedPalace || formation) && <div className="chart-highlight-status" role="status">
                {selectedPalace && !isOpen && <p>Đang chọn cung <strong>{palaceTitle(selectedPalace)}</strong>{analysis?.relations?.[current.palaceId] ? ' — tam hợp, xung chiếu và giáp được đánh dấu trên lá số.' : '.'}
                    {' '}<button type="button" className="text-button" onClick={() => { const id = current.palaceId; dispatch({ type: 'clear_selection', chart }); onSelectionChange?.(null); const target = chartElement.current?.querySelector(`[data-position="${id}"] .cung-name-group`);
                        // In single-palace reading the selected palace may be hidden; fall back to the visible one.
                        (mode === 'reading' ? readingHeading.current : target?.getClientRects().length ? target : chartElement.current?.querySelector('.palace-box.is-focused .cung-name-group') || target)?.focus(); }}>Bỏ chọn cung</button></p>}
                {formation && <p>Đang đánh dấu cách cục <strong>{formation.name}</strong> trên lá số.{' '}
                    {onClearFormation && <button type="button" className="text-button" onClick={() => { onClearFormation(); const target = document.getElementById('cach-cuc-heading'); const tools = target?.closest('.chart-more-tools'); if (tools) tools.open = true; target?.focus(); }}>Bỏ đánh dấu</button>}</p>}
            </div>}
            {isOpen && <ChartInspector kind={current.wholeChart ? 'chart' : current.starKey ? 'star' : 'palace'} title={current.wholeChart ? 'Tổng quan lá số' : current.starKey
                ? selectedPalace.stars.find(star => star.key === current.starKey)?.name
                : `Cung ${palaceTitle(selectedPalace)}`}
                selection={current.wholeChart ? 'chart' : `${current.palaceId}:${current.starKey || ''}`} onClose={closeInfo}>
                {__V3_LOCAL_PREVIEW__ && current.wholeChart && internalPreviewContext ? <Suspense fallback={<p role="status">Đang mở tổng quan nội bộ…</p>}>
                    <InternalV3ChartInspector context={internalPreviewContext} onNavigate={select} temporalState={owned.internalPeriod}
                        onTemporalChange={value => dispatch({type:'internal_period_selection',chart,value})} />
                </Suspense> : <>
                {__V3_LOCAL_PREVIEW__ && import.meta.env.MODE === 'internal-preview' && internalPreviewContext && <nav aria-label="Điều hướng chứng cứ">
                    <button type="button" onClick={selectWholeChart}>Về tổng quan</button>
                    {current.starKey && <button type="button" onClick={() => selectStar(current.palaceId,null)}>Về cung</button>}
                </nav>}
                {current.starKey ? <StarQuickView star={selectedPalace.stars.find(star => star.key === current.starKey)} palace={selectedPalace} contextualByPalace={contextualByPalace} committedBirth={userInfo} committedChart={committedChart} releasedChartResource={releasedChartResource}
                    formations={formationsStatus === 'ready' ? formations : []} onHighlightFormation={onHighlightFormation} highlightedFormationId={formation?.id} />
                    : <PalaceDetails key={current.palaceId} contextualByPalace={contextualByPalace} chart={chart} palaceId={current.palaceId} analysis={analysis} analysisStatus={analysisStatus}
                        formations={formations} formationsStatus={formationsStatus} onNavigate={select} onSelectStar={selectStar}
                        onHighlightFormation={onHighlightFormation} onReadPalace={onReadPalace} highlightedFormationId={formation?.id} />}
                {__V3_LOCAL_PREVIEW__ && import.meta.env.MODE === 'internal-preview' && !current.starKey && internalPreviewContext &&
                    <Suspense fallback={<p role="status">Đang mở chứng cứ cung nội bộ…</p>}>
                        <InternalV3PalaceInspector context={internalPreviewContext} palace={selectedPalace} onSelectStar={key => selectStar(current.palaceId,key)} />
                    </Suspense>}
                {__V3_LOCAL_PREVIEW__ && import.meta.env.MODE === 'internal-preview' && current.starKey && internalPreviewContext &&
                    <Suspense fallback={<p role="status">Đang mở phần xem trước nội bộ…</p>}>
                        <InternalV3Inspector context={internalPreviewContext} palace={selectedPalace} star={selectedPalace.stars.find(star => star.key === current.starKey)} />
                    </Suspense>}
                </>}
            </ChartInspector>}


            {mode === 'reading' && <section className="chart-reading-panel" aria-label="Đọc cấu trúc lá số">
                <h2 ref={readingHeading} tabIndex={-1}>Cung {palaceTitle(palaces[readingPosition])}</h2>
                <p className="chart-reference-note">Chọn sao trong cung để xem diễn giải của sao tại cung này.</p>
                <PalaceDetails contextualByPalace={contextualByPalace} chart={chart} palaceId={readingPosition} starKey={current?.starKey}
                    analysis={analysis} analysisStatus={analysisStatus} formations={formations} formationsStatus={formationsStatus} showTimeState
                    onNavigate={select} onSelectStar={selectStar} onHighlightFormation={onHighlightFormation} onReadPalace={onReadPalace} highlightedFormationId={formation?.id} />
            </section>}
            <div className={`grid-container${mode === 'focused' ? ' chart-focused' : ''}`}>
                {CHART_GRID.map(position => position === 'center'
                    ? <div key="center" className="center-wrapper"><CenterInfo lunarInfo={lunarInfo} tuviInfo={tuviInfo} userInfo={userInfo} birthHourLabel={birthHourLabel} chart={chart} calendar={calendar} /></div>
                    : <PalaceBox key={position} palace={palaces[position]} position={position}
                        onStarClick={select} onPalaceClick={select}
                        focused={position === focusPosition}
                        timeFocused={position === timePalace}
                        selected={current?.palaceId === position}
                        selectedStar={current?.palaceId === position ? current.starKey : null}
                        overlays={overlaysByPalace[position] || NO_OVERLAYS}
                        relation={roles[position] || null}
                        formationStars={formationStarsByPalace[position] || null}
                        tuHoaBySource={tuHoaByPalace[position] || null} />)}
            </div>
            <ChartPrintSummary chart={chart} formations={formations} formationsStatus={formationsStatus} calendarConvention={calendar?.convention || null} releasedChartResource={releasedChartResource} calendarUncertain={isCalendarBoundaryUncertain(committedChart)} calendar={calendar} lunarInfo={lunarInfo} userInfo={userInfo} />
        </div>
    );
}

export default TuViChart;
