import { useCallback, useEffect, useId, useMemo, useReducer, useRef, useState } from 'react';
import PalaceBox from './PalaceBox';
import PalaceDetails from './PalaceDetails';
import CenterInfo from './CenterInfo';
import ChartOverview from './ChartOverview';
import StarExplorer from './StarExplorer';
import ChartPrintSummary from './ChartPrintSummary';
import { chartInteractionReducer, INITIAL_INTERACTION } from '../tuvi/chartInteraction';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { POSITIONS, mapChart, palaceTitle } from '../tuvi/chartModel';
import './Chart.css';
import './UxSimplification.css';
import './ChartReading.css';
import './ChartPrint.css';

// Traditional grid order: Tị Ngọ Mùi Thân / Thìn · Dậu / Mão · Tuất / Dần Sửu Tí Hợi.
const GRID = [6, 7, 8, 9, 5, 'center', 10, 4, 11, 3, 2, 1, 12];
const NAV_ORDER = [6, 7, 8, 9, 5, 10, 4, 11, 3, 2, 1, 12];
const NO_OVERLAYS = [];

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
function TuViChart({ lunarInfo, tuviInfo, normalizedChart = null, userInfo, calendar = null, analysis = null, analysisStatus = 'idle', formations = [], formationsStatus = 'ready', formation = null, onClearFormation, timeFocus = null, onClearTimeFocus, onSelectionChange, onHighlightFormation, navigation = null }) {
    const chart = useMemo(() => mapChart({ tuviInfo, normalizedChart }), [tuviInfo, normalizedChart]);
    const [mode, setMode] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 600px)').matches ? 'focused' : 'traditional');
    const [interaction, dispatch] = useReducer(chartInteractionReducer, INITIAL_INTERACTION);
    const dialog = useRef(null);
    const readingHeading = useRef(null);
    const pendingReadingFocus = useRef(false);
    const trigger = useRef(null);
    const triggerPalace = useRef(null);
    const pendingHeadingFocus = useRef(false);
    const consumedNavigation = useRef(null);
    const chartElement = useRef(null);
    const headingId = useId();
    const owned = interaction.chart === chart ? interaction : INITIAL_INTERACTION;
    const current = owned.palaceId ? owned : null;
    const isOpen = mode !== 'reading' && owned.open && Boolean(current);
    const selectionRuntime = useRef({ isOpen, reading: mode === 'reading', palaceId: current?.palaceId, onSelectionChange, onClearTimeFocus });
    useEffect(() => { selectionRuntime.current = { isOpen, reading: mode === 'reading', palaceId: current?.palaceId, onSelectionChange, onClearTimeFocus }; }, [isOpen, mode, current?.palaceId, onSelectionChange, onClearTimeFocus]);
    useEffect(() => {
        if (isOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
        if (isOpen && owned.knowledgeOpen) {
            pendingHeadingFocus.current = false;
            dialog.current?.querySelector('.star-meaning-panel h3')?.focus();
        } else if (isOpen && pendingHeadingFocus.current) {
            pendingHeadingFocus.current = false;
            dialog.current?.querySelector('h2')?.focus();
        }
    }, [isOpen, current?.palaceId, current?.starKey, owned.knowledgeOpen]);
    useEffect(() => {
        if (!isOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, [isOpen]);

    const select = useCallback((palaceId, starKey = null, knowledge = false) => {
        const runtime = selectionRuntime.current;
        const palace = chart?.palaces[palaceId];
        const star = starKey == null ? null : palace?.stars.find(item => item.key === starKey);
        if (!palace || (starKey != null && !star)) return;
        if (!runtime.isOpen) {
            trigger.current = document.activeElement;
            triggerPalace.current = trigger.current?.closest?.('.palace-box')?.dataset.position;
        } else if (palaceId !== runtime.palaceId) pendingHeadingFocus.current = true;
        if (runtime.reading && palaceId !== runtime.palaceId) pendingReadingFocus.current = true;
        dispatch({ type: 'select', chart, palaceId, starKey, open: !runtime.reading, knowledge });
        runtime.onSelectionChange?.({ palaceId, star });
        if (!knowledge) runtime.onClearTimeFocus?.();
    }, [chart]);
    const openKnowledge = useCallback((palaceId, starKey) => select(palaceId, starKey, true), [select]);
    const onKnowledgeOpenChange = useCallback(open => dispatch({ type: 'knowledge_visibility', chart, open }), [chart]);
    const selectStar = useCallback((palaceId, starKey) => {
        if (starKey !== null) { select(palaceId, starKey); return; }
        // Removing a star filter must not navigate or clear an independent time focus.
        if (selectionRuntime.current.palaceId !== palaceId) return;
        dispatch({ type: 'clear_star', chart, palaceId });
        selectionRuntime.current.onSelectionChange?.({ palaceId, star: null });
    }, [chart, select]);
    useEffect(() => {
        if (!navigation || navigation === consumedNavigation.current) return;
        consumedNavigation.current = navigation;
        select(navigation.palaceId);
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
        if (!timePalace || isOpen || mode === 'reading' || owned.focusedPosition !== timePalace) return;
        const target = chartElement.current?.querySelector(`[data-position="${timePalace}"] .cung-name-group`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [timePalace, timeFocus, owned.focusedPosition, isOpen, mode]);
    useEffect(() => {
        if (mode === 'reading' && pendingReadingFocus.current) {
            pendingReadingFocus.current = false;
            (owned.knowledgeOpen ? chartElement.current?.querySelector('.star-meaning-panel h3') : readingHeading.current)?.focus();
        }
    }, [mode, current?.palaceId, owned.knowledgeOpen]);

    if (!chart || !Object.keys(chart.palaces).length) return <p role="status">Chưa có dữ liệu cung để đọc hoặc in lá số.</p>;
    const { palaces } = chart;
    const available = NAV_ORDER.filter(position => palaces[position]);
    const focusPosition = available.includes(owned.focusedPosition) ? owned.focusedPosition : timePalace ?? (available.includes(chart.menhId) ? chart.menhId : null) ?? available.find(position => palaces[position].isMenh) ?? available[0];
    const focusPalace = position => { if (mode === 'reading') { select(position); return; } onClearTimeFocus?.(); dispatch({ type: 'focus', chart, palaceId: position }); };
    const movePalace = offset => {
        const index = available.indexOf(mode === 'reading' ? current?.palaceId ?? focusPosition : focusPosition);
        focusPalace(available[(index + offset + available.length) % available.length]);
    };
    const closeInfo = () => {
        dialog.current?.close();
        dispatch({ type: 'close', chart });
        const movedPalace = triggerPalace.current && Number(triggerPalace.current) !== current?.palaceId;
        const target = movedPalace ? chartElement.current?.querySelector(`[data-position="${current?.palaceId}"] .cung-name-group`) : trigger.current;
        const targetPalace = target?.closest?.('.palace-box');
        const hiddenPalace = mode === 'focused' && targetPalace && !targetPalace.classList.contains('is-focused');
        if (target?.isConnected && !hiddenPalace) target.focus();
        else chartElement.current?.querySelector('.palace-box.is-focused .cung-name-group')?.focus();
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
            <div className="chart-toolbar" aria-label="Cách xem lá số">
                <details className="chart-view-options"><summary>Cách xem lá số</summary>
                <div className="chart-mode-switch" role="group" aria-label="Chế độ xem">
                    <button type="button" aria-pressed={mode === 'traditional'} onClick={() => setMode('traditional')}>Toàn bộ 12 cung</button>
                    <button type="button" aria-pressed={mode === 'focused'} onClick={() => setMode('focused')}>Đọc từng cung</button>
                    <button type="button" aria-pressed={mode === 'reading'} onClick={enterReading}>Đọc liên tục</button>
                </div>
                {mode !== 'traditional' && <ChartOverview palaces={palaces} focusPosition={mode === 'reading' ? readingPosition : focusPosition} onFocus={focusPalace}
                overlaysByPalace={overlaysByPalace} formationPalaces={formationPalaces} roles={roles} anchorName={selectedPalace ? palaceTitle(selectedPalace) : ''} />}
                </details>
                {mode !== 'traditional' && <div className="chart-palace-nav">
                    <button type="button" aria-label="Cung trước" onClick={() => movePalace(-1)}>←</button>
                    <label>Cung đang xem<select value={mode === 'reading' ? readingPosition : focusPosition} onChange={event => focusPalace(Number(event.target.value))}>
                        {available.map(position => <option key={position} value={position}>{palaces[position].cungName} · {palaces[position].canChi}</option>)}
                    </select></label>
                    <button type="button" aria-label="Cung tiếp theo" onClick={() => movePalace(1)}>→</button>
                </div>}
            </div>
            {available.length < 12 && <p className="chart-partial-notice" role="status">Dữ liệu lá số chưa đủ 12 cung. Chỉ hiển thị và in những cung đã được cung cấp.</p>}
            <StarExplorer chart={chart} selectedPalaceId={current?.palaceId} selectedStarKey={current?.starKey} onSelect={select} onOpenKnowledge={openKnowledge} />
            {timePalace && <div className="chart-time-focus" role="status">
                <p>Đang đánh dấu thời gian: <strong>{timeFocus.label}</strong> — {timeFocus.detail}, cung {palaceTitle(palaces[timePalace])}.</p>
                {onClearTimeFocus && <button type="button" onClick={() => {
                    onClearTimeFocus();
                    const target = document.getElementById(timeFocus.id === 'dai_han_modern' ? 'modern-major-heading' : 'modern-minor-heading');
                    const tools = target?.closest('.chart-more-tools'); if (tools) tools.open = true; target?.focus();
                }}>Bỏ đánh dấu thời gian</button>}
            </div>}
            <p className="chart-reading-guide">{mode === 'traditional' ? 'Chọn một cung, rồi chọn sao để xem ý nghĩa.' : 'Chọn cung bằng danh sách hoặc mũi tên, rồi chọn sao để xem ý nghĩa.'}</p>
            <details className="chart-legend"><summary>Ký hiệu trên lá số</summary><p>Chính tinh được in đậm; các sao phụ nằm ở hai cột bên dưới. Ký hiệu độ sáng giữ nguyên theo dữ liệu: M — Miếu, V — Vượng, Đ — Đắc, B — Bình, H — Hãm. Không có ký hiệu không đồng nghĩa với một mức độ sáng cụ thể.</p><p>Tuần và Triệt được ghi trong từng cung có dữ liệu tương ứng. Số bên cạnh tên cung là nhãn Đại hạn nguyên cục, không phải luận vận hạn đã duyệt. Nhãn nhỏ Lộc, Quyền, Khoa, Kỵ đặt cạnh sao gốc của Tứ Hóa trong cùng cung. Khi chọn một cung, các cung Tam hợp (viền liền), Xung chiếu (viền gạch) và Giáp (viền chấm) được ghi nhãn. ĐH, TH, T.Đức, N.Đức là vị trí theo công cụ đối chiếu thời gian bạn đã chọn. Màu sắc chỉ giúp phân biệt sao.</p></details>
            {(selectedPalace || formation) && <div className="chart-highlight-status" role="status">
                {selectedPalace && !isOpen && <p>Đang chọn cung <strong>{palaceTitle(selectedPalace)}</strong>{analysis?.relations?.[current.palaceId] ? ' — tam hợp, xung chiếu và giáp được đánh dấu trên lá số.' : '.'}
                    {' '}<button type="button" className="text-button" onClick={() => { const id = current.palaceId; dispatch({ type: 'clear_selection', chart }); onSelectionChange?.(null); const target = chartElement.current?.querySelector(`[data-position="${id}"] .cung-name-group`);
                        // In single-palace reading the selected palace may be hidden; fall back to the visible one.
                        (mode === 'reading' ? readingHeading.current : target?.getClientRects().length ? target : chartElement.current?.querySelector('.palace-box.is-focused .cung-name-group') || target)?.focus(); }}>Bỏ chọn cung</button></p>}
                {formation && <p>Đang đánh dấu cách cục <strong>{formation.name}</strong> trên lá số.{' '}
                    {onClearFormation && <button type="button" className="text-button" onClick={() => { onClearFormation(); const target = document.getElementById('cach-cuc-heading'); const tools = target?.closest('.chart-more-tools'); if (tools) tools.open = true; target?.focus(); }}>Bỏ đánh dấu</button>}</p>}
            </div>}
            {isOpen && (
                <dialog className="star-modal-content" ref={dialog} aria-labelledby={headingId} onCancel={event => { event.preventDefault(); closeInfo(); }} onKeyDown={event => {
                    if (event.key !== 'Tab') return;
                    const buttons = [...event.currentTarget.querySelectorAll('button:not(:disabled), select:not(:disabled), a[href], input:not(:disabled), summary')].filter(node => {
                        if (node.closest('[hidden]')) return false;
                        const closed = node.closest('details:not([open])');
                        return !closed || (node.tagName === 'SUMMARY' && node.parentElement === closed);
                    });
                    const first = buttons[0];
                    const last = buttons.at(-1);
                    const active = document.activeElement;
                    if (!buttons.includes(active) || (event.shiftKey ? active === first : active === last)) {
                        event.preventDefault();
                        (event.shiftKey ? last : first)?.focus();
                    }
                }} onClick={event => {
                    if (event.target !== event.currentTarget) return;
                    const bounds = event.currentTarget.getBoundingClientRect();
                    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeInfo();
                }}>
                    <button type="button" className="close-btn" aria-label="Đóng thông tin" onClick={closeInfo}>×</button>
                    <h2 id={headingId} tabIndex={-1}>Cung {selectedPalace.cungName}</h2>
                    <div className="palace-detail-navigation" aria-label="Di chuyển giữa các cung">
                        <button type="button" onClick={() => select(available[(available.indexOf(current.palaceId) - 1 + available.length) % available.length])}>Cung trước trong chi tiết</button>
                        <label>Chọn cung trong chi tiết<select value={current.palaceId} onChange={event => select(Number(event.target.value))}>
                            {available.map(id => <option key={id} value={id}>{palaceTitle(palaces[id])} · {palaces[id].branchName}</option>)}
                        </select></label>
                        <button type="button" onClick={() => select(available[(available.indexOf(current.palaceId) + 1) % available.length])}>Cung tiếp theo trong chi tiết</button>
                    </div>
                    <p className="chart-reference-note">Chọn sao trong cung để xem ý nghĩa tổng quan.</p>
                    <PalaceDetails chart={chart} palaceId={current.palaceId} starKey={current.starKey} analysis={analysis} analysisStatus={analysisStatus} formations={formations} formationsStatus={formationsStatus}
                        onNavigate={select} onSelectStar={selectStar} onHighlightFormation={onHighlightFormation} highlightedFormationId={formation?.id} knowledgeOpen={owned.knowledgeOpen} onKnowledgeOpenChange={onKnowledgeOpenChange} />
                </dialog>
            )}


            {mode === 'reading' && <section className="chart-reading-panel" aria-label="Đọc cấu trúc lá số">
                <h2 ref={readingHeading} tabIndex={-1}>Cung {palaceTitle(palaces[readingPosition])}</h2>
                <p className="chart-reference-note">Chọn sao trong cung để xem ý nghĩa tổng quan.</p>
                <PalaceDetails chart={chart} palaceId={readingPosition} starKey={current?.starKey}
                    analysis={analysis} analysisStatus={analysisStatus} formations={formations} formationsStatus={formationsStatus} showTimeState
                    onNavigate={select} onSelectStar={selectStar} onHighlightFormation={onHighlightFormation} highlightedFormationId={formation?.id} knowledgeOpen={owned.knowledgeOpen} onKnowledgeOpenChange={onKnowledgeOpenChange} />
            </section>}
            <div className={`grid-container${mode === 'focused' ? ' chart-focused' : ''}`}>
                {GRID.map(position => position === 'center'
                    ? <div key="center" className="center-wrapper"><CenterInfo lunarInfo={lunarInfo} tuviInfo={tuviInfo} userInfo={userInfo} chart={chart} calendar={calendar} /></div>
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
            <ChartPrintSummary chart={chart} formations={formations} formationsStatus={formationsStatus} />
        </div>
    );
}

export default TuViChart;
