import { useEffect, useId, useRef, useState } from 'react';
import PalaceBox from './PalaceBox';
import CenterInfo from './CenterInfo';
import { API_BASE } from '../apiBase';
import { validMeaningResponse } from '../utils/meaningResponse';
import './Chart.css';
import { publicApiFailure, WITHHELD_MESSAGE } from '../utils/publicApiFailure';

function TuViChart({ lunarInfo, tuviInfo, userInfo }) {
    const [lookup, setLookup] = useState(null);
    const [mode, setMode] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 600px)').matches ? 'focused' : 'traditional');
    const [focusedPosition, setFocusedPosition] = useState(null);
    const controller = useRef(null);
    const sequence = useRef(0);
    const dialog = useRef(null);
    const trigger = useRef(null);
    const heading = useRef(null);
    const headingId = useId();
    const current = lookup?.chart === tuviInfo ? lookup : null;
    const isOpen = Boolean(current);
    useEffect(() => () => {
        sequence.current += 1;
        controller.current?.abort();
    }, [tuviInfo]);
    useEffect(() => {
        if (isOpen && dialog.current && !dialog.current.open) dialog.current.showModal();
    }, [isOpen]);
    useEffect(() => {
        if (!isOpen) return undefined;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = previous; };
    }, [isOpen]);
    const loadInfo = async ({ kind, starName, cungName }, captureFocus = true) => {
        if (captureFocus) trigger.current = document.activeElement;
        controller.current?.abort();
        const next = new AbortController();
        controller.current = next;
        const id = ++sequence.current;
        const intent = { kind, starName, cungName, chart: tuviInfo };
        setLookup({ ...intent, status: 'loading', data: null });
        try {
            const url = kind === 'star'
                ? `${API_BASE}/api/meanings/v2/star/${encodeURIComponent(starName)}?palace=${encodeURIComponent(cungName)}`
                : `${API_BASE}/api/meanings/v2/palace/${encodeURIComponent(cungName)}`;
            const response = await fetch(url, { signal: next.signal, cache: 'no-store' });
            const data = await response.json();
            if (next.signal.aborted || id !== sequence.current) return;
            if (!response.ok) {
                const failure = publicApiFailure(response, data);
                setLookup({ ...intent, status: failure.kind, message: failure.message, data: null });
                return;
            }
            const valid = validMeaningResponse(data, intent);
            if (!valid) throw new Error('Invalid meaning response');
            if (next.signal.aborted || id !== sequence.current) return;
            setLookup({ ...intent, status: 'ready', data });
        } catch (error) {
            if (next.signal.aborted || id !== sequence.current || error?.name === 'AbortError') return;
            setLookup({ ...intent, status: 'error', message: publicApiFailure({}).message, data: null });
        }
    };
    const handleStarClick = (starName, cungName) => loadInfo({ kind: 'star', starName, cungName });
    const handlePalaceClick = cungName => loadInfo({ kind: 'palace', cungName });
    const closeInfo = () => {
        sequence.current += 1;
        controller.current?.abort();
        dialog.current?.close();
        setLookup(null);
        if (trigger.current?.isConnected) trigger.current.focus();
    };

    if (!tuviInfo) return null;
    const { boxes } = tuviInfo;
    const positions = [6, 7, 8, 9, 5, 10, 4, 11, 3, 2, 1, 12];
    const available = positions.filter(position => boxes[position]);
    const natalMenh = available.includes(Number(tuviInfo.menh)) ? Number(tuviInfo.menh)
        : available.find(position => boxes[position].cungName.split('/')[0].trim().toUpperCase() === 'MỆNH');
    const focusPosition = available.includes(focusedPosition) ? focusedPosition : natalMenh ?? available[0];
    const movePalace = offset => {
        const index = available.indexOf(focusPosition);
        setFocusedPosition(available[(index + offset + available.length) % available.length]);
    };
    const palaceProps = position => ({
        data: boxes[position], position, onStarClick: handleStarClick, onPalaceClick: handlePalaceClick,
        focused: position === focusPosition,
        selected: current?.cungName === boxes[position]?.cungName,
        selectedStar: current?.cungName === boxes[position]?.cungName ? current?.starName : null
    });

    return (
        <div className={`tuvi-chart chart-mode-${mode}`}>
            <div className="chart-toolbar" aria-label="Cách xem lá số">
                <div className="chart-mode-switch" role="group" aria-label="Chế độ xem">
                    <button type="button" aria-pressed={mode === 'traditional'} onClick={() => setMode('traditional')}>Toàn bộ 12 cung</button>
                    <button type="button" aria-pressed={mode === 'focused'} onClick={() => setMode('focused')}>Đọc từng cung</button>
                </div>
                {mode === 'focused' && <div className="chart-palace-nav">
                    <button type="button" aria-label="Cung trước" onClick={() => movePalace(-1)}>←</button>
                    <label>Cung đang xem<select value={focusPosition} onChange={event => setFocusedPosition(Number(event.target.value))}>
                        {available.map(position => <option key={position} value={position}>{boxes[position].cungName} · {boxes[position].fullCanChi}</option>)}
                    </select></label>
                    <button type="button" aria-label="Cung tiếp theo" onClick={() => movePalace(1)}>→</button>
                </div>}
            </div>
            <p className="chart-reading-guide">{mode === 'traditional' ? 'Giữ bố cục truyền thống. Trên màn hình nhỏ, cuộn ngang hoặc chọn “Đọc từng cung”.' : 'Chọn cung hoặc dùng hai nút mũi tên để đọc. Bạn có thể trở lại toàn bộ lá số bất cứ lúc nào.'}</p>
            <details className="chart-legend"><summary>Ký hiệu trên lá số</summary><p>Chính tinh được in đậm; các sao phụ nằm ở hai cột bên dưới. Ký hiệu độ sáng giữ nguyên theo dữ liệu: M — Miếu, V — Vượng, Đ — Đắc, B — Bình, H — Hãm. Không có ký hiệu không đồng nghĩa với một mức độ sáng cụ thể.</p><p>Tuần và Triệt được ghi trong từng cung có dữ liệu tương ứng. Số bên cạnh tên cung là nhãn Đại hạn nguyên cục, không phải luận vận hạn đã duyệt. Màu sắc chỉ giúp phân biệt sao.</p></details>
            {current && (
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
                    <h2 id={headingId} ref={heading} tabIndex={-1}>{current.kind === 'star' ? `Sao ${current.starName}` : current.cungName}</h2>
                    {current.kind === 'star' && <p className="cung-subtitle">Cung đang chọn trên lá số: <strong>{current.cungName}</strong></p>}
                    <p className="chart-reference-note">Thông tin tra cứu chung, không phải luận giải cá nhân hay dự đoán đã được xác minh. Vị trí trên lá số không xác nhận các nhận định trong tài liệu.</p>
                    {current.status === 'loading' && <p role="status">Đang tải thông tin…</p>}
                    {current.status === 'withheld' && <div role="status"><h3>Interpretation not available</h3><p>{WITHHELD_MESSAGE}</p><p>This restriction is intentional; retrying will not unlock the content.</p></div>}
                    {current.status === 'error' && <div><p role="alert">{current.message}</p><button type="button" onClick={() => { heading.current?.focus(); loadInfo(current, false); }}>Thử lại</button></div>}
                    {current.status === 'ready' && <div className="star-meaning-body">
                        {current.kind === 'star' ? <>
                            <h3 className="meaning-scope-heading">{current.data.meta.kind === 'PALACE_SPECIFIC_MEANING' ? `Ý nghĩa sao tại cung ${current.data.meta.resolvedPalace}` : current.data.meta.kind === 'GENERAL_STAR_MEANING' ? 'Ý nghĩa chung của sao' : 'Chưa có nội dung tra cứu'}</h3>
                            {current.data.meta.kind === 'GENERAL_STAR_MEANING' && <p className="meaning-scope-note">Nội dung chung về sao, không dành riêng cho cung đang chọn. Chưa có mục ý nghĩa sao tại cung này.</p>}
                            {current.data.meta.kind === 'UNAVAILABLE' ? <p>Chưa có nội dung tra cứu phù hợp trong tài liệu tham khảo hiện có.</p> : <><p className="meaning-verification">Nội dung tham khảo — chưa được xác minh nguồn độc lập</p><p>{current.data.text}</p></>}
                        </> : <>
                            <h3 className="meaning-scope-heading">Thông tin tham khảo về cung</h3>
                            {current.data.items.map((item, index) => <section key={index} className="palace-meaning-item"><h4>{item.title}</h4>{item.meta.kind === 'UNAVAILABLE' ? <p>Chưa có nội dung tra cứu phù hợp trong tài liệu tham khảo hiện có.</p> : <><p className="meaning-verification">Nội dung tham khảo — chưa được xác minh nguồn độc lập</p><p>{item.text}</p></>}</section>)}
                        </>}

                    </div>}
                </dialog>
            )}

            <div className={`grid-container${mode === 'focused' ? ' chart-focused' : ''}`}>
                {/* Row 1: Tị (6), Ngọ (7), Mùi (8), Thân (9) */}
                <PalaceBox {...palaceProps(6)} />
                <PalaceBox {...palaceProps(7)} />
                <PalaceBox {...palaceProps(8)} />
                <PalaceBox {...palaceProps(9)} />

                {/* Row 2 */}
                <PalaceBox {...palaceProps(5)} />
                <div className="center-wrapper">
                    <CenterInfo lunarInfo={lunarInfo} tuviInfo={tuviInfo} userInfo={userInfo} />
                </div>
                <PalaceBox {...palaceProps(10)} />

                {/* Row 3 */}
                <PalaceBox {...palaceProps(4)} />
                <PalaceBox {...palaceProps(11)} />

                {/* Row 4: Dần (3), Sửu (2), Tí (1), Hợi (12) */}
                <PalaceBox {...palaceProps(3)} />
                <PalaceBox {...palaceProps(2)} />
                <PalaceBox {...palaceProps(1)} />
                <PalaceBox {...palaceProps(12)} />
            </div>
        </div>
    );
}

export default TuViChart;
