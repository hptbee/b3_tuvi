import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import PalaceBox from './PalaceBox';
import PalaceDetails from './PalaceDetails';
import CenterInfo from './CenterInfo';
import ChartOverview from './ChartOverview';
import { POSITIONS, mapChart, palaceTitle } from '../tuvi/chartModel';
import './Chart.css';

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
function TuViChart({ lunarInfo, tuviInfo, normalizedChart = null, userInfo, analysis = null, analysisStatus = 'idle', formations = [], formation = null, onClearFormation, timeFocus = null, onClearTimeFocus }) {
    const chart = useMemo(() => mapChart({ tuviInfo, normalizedChart }), [tuviInfo, normalizedChart]);
    const [mode, setMode] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 600px)').matches ? 'focused' : 'traditional');
    const [focusedPosition, setFocusedPosition] = useState(null);
    const [selection, setSelection] = useState(null);
    const [open, setOpen] = useState(false);
    const dialog = useRef(null);
    const trigger = useRef(null);
    const chartElement = useRef(null);
    const headingId = useId();
    const current = selection?.chart === chart ? selection : null;
    const isOpen = open && Boolean(current);
    useEffect(() => {
        if (isOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
    }, [isOpen]);
    useEffect(() => {
        if (!isOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, [isOpen]);

    const select = useCallback((palaceId, starKey = null) => {
        trigger.current = document.activeElement;
        setSelection({ chart, palaceId, starKey });
        setOpen(true);
    }, [chart]);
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
        // Match by id, or by name for older responses without normalized star ids.
        new Set((formation.placements || []).filter(row => row.palaces?.includes(position)).flatMap(row => [row.starId, row.star]).filter(Boolean))])),
    [formation, formationPalaces]);
    const relations = current ? analysis?.relations?.[current.palaceId] : null;
    const roles = useMemo(() => relationRoles(relations), [relations]);
    const timePalace = chart?.palaces[timeFocus?.palaceId] ? timeFocus.palaceId : null;
    useEffect(() => {
        if (!timePalace) return;
        const target = chartElement.current?.querySelector(`[data-position="${timePalace}"] .cung-name-group`);
        target?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }, [timePalace, timeFocus]);

    if (!chart) return null;
    const { palaces } = chart;
    const available = NAV_ORDER.filter(position => palaces[position]);
    const focusPosition = timePalace ?? (available.includes(focusedPosition) ? focusedPosition : (available.includes(chart.menhId) ? chart.menhId : null) ?? available.find(position => palaces[position].isMenh) ?? available[0]);
    const focusPalace = position => { onClearTimeFocus?.(); setFocusedPosition(position); };
    const movePalace = offset => {
        const index = available.indexOf(focusPosition);
        focusPalace(available[(index + offset + available.length) % available.length]);
    };
    const closeInfo = () => {
        dialog.current?.close();
        setOpen(false);
        if (trigger.current?.isConnected) trigger.current.focus();
    };
    const selectedPalace = current && palaces[current.palaceId];

    return (
        <div className={`tuvi-chart chart-mode-${mode}`} ref={chartElement}>
            <div className="chart-toolbar" aria-label="Cách xem lá số">
                <div className="chart-mode-switch" role="group" aria-label="Chế độ xem">
                    <button type="button" aria-pressed={mode === 'traditional'} onClick={() => setMode('traditional')}>Toàn bộ 12 cung</button>
                    <button type="button" aria-pressed={mode === 'focused'} onClick={() => setMode('focused')}>Đọc từng cung</button>
                </div>
                {mode === 'focused' && <div className="chart-palace-nav">
                    <button type="button" aria-label="Cung trước" onClick={() => movePalace(-1)}>←</button>
                    <label>Cung đang xem<select value={focusPosition} onChange={event => focusPalace(Number(event.target.value))}>
                        {available.map(position => <option key={position} value={position}>{palaces[position].cungName} · {palaces[position].canChi}</option>)}
                    </select></label>
                    <button type="button" aria-label="Cung tiếp theo" onClick={() => movePalace(1)}>→</button>
                </div>}
            </div>
            {timePalace && <div className="chart-time-focus" role="status">
                <p>Đang đánh dấu thời gian: <strong>{timeFocus.label}</strong> — {timeFocus.detail}, cung {palaceTitle(palaces[timePalace])}.</p>
                {onClearTimeFocus && <button type="button" onClick={() => {
                    onClearTimeFocus();
                    document.getElementById(timeFocus.id === 'dai_han_modern' ? 'modern-major-heading' : 'modern-minor-heading')?.focus();
                }}>Bỏ đánh dấu thời gian</button>}
            </div>}
            <p className="chart-reading-guide">{mode === 'traditional' ? 'Giữ bố cục truyền thống. Trên màn hình nhỏ, cuộn ngang hoặc chọn “Đọc từng cung”.' : 'Chọn cung hoặc dùng hai nút mũi tên để đọc. Bạn có thể trở lại toàn bộ lá số bất cứ lúc nào.'}</p>
            <details className="chart-legend"><summary>Ký hiệu trên lá số</summary><p>Chính tinh được in đậm; các sao phụ nằm ở hai cột bên dưới. Ký hiệu độ sáng giữ nguyên theo dữ liệu: M — Miếu, V — Vượng, Đ — Đắc, B — Bình, H — Hãm. Không có ký hiệu không đồng nghĩa với một mức độ sáng cụ thể.</p><p>Tuần và Triệt được ghi trong từng cung có dữ liệu tương ứng. Số bên cạnh tên cung là nhãn Đại hạn nguyên cục, không phải luận vận hạn đã duyệt. Nhãn nhỏ Lộc, Quyền, Khoa, Kỵ đặt cạnh sao gốc của Tứ Hóa trong cùng cung. Khi chọn một cung, các cung Tam hợp (viền liền), Xung chiếu (viền gạch) và Giáp (viền chấm) được ghi nhãn. ĐH, TH, T.Đức, N.Đức là vị trí theo công cụ đối chiếu thời gian bạn đã chọn. Màu sắc chỉ giúp phân biệt sao.</p></details>
            {(selectedPalace || formation) && <div className="chart-highlight-status" role="status">
                {selectedPalace && !isOpen && <p>Đang chọn cung <strong>{palaceTitle(selectedPalace)}</strong>{analysis?.relations?.[current.palaceId] ? ' — tam hợp, xung chiếu và giáp được đánh dấu trên lá số.' : '.'}
                    {' '}<button type="button" className="text-button" onClick={() => { const id = current.palaceId; setSelection(null); const target = document.querySelector(`.tuvi-chart [data-position="${id}"] .cung-name-group`);
                        // In single-palace reading the selected palace may be hidden; fall back to the visible one.
                        (target?.getClientRects().length ? target : document.querySelector('.tuvi-chart .palace-box.is-focused .cung-name-group') || target)?.focus(); }}>Bỏ chọn cung</button></p>}
                {formation && <p>Đang đánh dấu cách cục <strong>{formation.name}</strong> trên lá số.{' '}
                    {onClearFormation && <button type="button" className="text-button" onClick={() => { onClearFormation(); document.getElementById('cach-cuc-heading')?.focus(); }}>Bỏ đánh dấu</button>}</p>}
            </div>}
            {isOpen && (
                <dialog className="star-modal-content" ref={dialog} aria-labelledby={headingId} onCancel={event => { event.preventDefault(); closeInfo(); }} onKeyDown={event => {
                    if (event.key !== 'Tab') return;
                    const buttons = [...event.currentTarget.querySelectorAll('button')];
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
                    <p className="chart-reference-note">Thông tin cấu trúc từ lá số do máy chủ tính. Không phải luận giải cá nhân hay dự đoán.</p>
                    <PalaceDetails chart={chart} palaceId={current.palaceId} starKey={current.starKey} analysis={analysis} analysisStatus={analysisStatus} formations={formations} />
                </dialog>
            )}

            {mode === 'focused' && <ChartOverview palaces={palaces} focusPosition={focusPosition} onFocus={focusPalace}
                overlaysByPalace={overlaysByPalace} formationPalaces={formationPalaces} roles={roles} anchorName={selectedPalace ? palaceTitle(selectedPalace) : ''} />}
            <div className={`grid-container${mode === 'focused' ? ' chart-focused' : ''}`}>
                {GRID.map(position => position === 'center'
                    ? <div key="center" className="center-wrapper"><CenterInfo lunarInfo={lunarInfo} tuviInfo={tuviInfo} userInfo={userInfo} chart={chart} /></div>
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
        </div>
    );
}

export default TuViChart;
