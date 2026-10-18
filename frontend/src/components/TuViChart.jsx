import { useEffect, useId, useRef, useState } from 'react';
import PalaceBox from './PalaceBox';
import CenterInfo from './CenterInfo';
import { API_BASE } from '../apiBase';
import './Chart.css';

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
                ? `${API_BASE}/api/meanings/star/${encodeURIComponent(starName)}?palace=${encodeURIComponent(cungName)}`
                : `${API_BASE}/api/meanings/palace/${encodeURIComponent(cungName)}`;
            const response = await fetch(url, { signal: next.signal, cache: 'no-store' });
            if (!response.ok) throw new Error('Meaning unavailable');
            const data = await response.json();
            const valid = kind === 'star'
                ? typeof data?.text === 'string' && data.text.length <= 50_000
                : Array.isArray(data) && data.length <= 32 && data.every(item => typeof item?.title === 'string' && typeof item?.desc === 'string' && item.title.length <= 200 && item.desc.length <= 50_000);
            if (!valid) throw new Error('Invalid meaning response');
            if (next.signal.aborted || id !== sequence.current) return;
            setLookup({ ...intent, status: 'ready', data });
        } catch (error) {
            if (next.signal.aborted || id !== sequence.current || error?.name === 'AbortError') return;
            setLookup({ ...intent, status: 'error', data: null });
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
                    {current.kind === 'star' && <p className="cung-subtitle">Tại cung <strong>{current.cungName}</strong></p>}
                    <p className="chart-reference-note">Thông tin tra cứu chung từ tài liệu truyền thống, không phải luận giải cá nhân đã được xác minh. Vị trí trên lá số không xác nhận các nhận định trong tài liệu.</p>
                    {current.status === 'loading' && <p role="status">Đang tải thông tin…</p>}
                    {current.status === 'error' && <div><p role="alert">Không tải được thông tin. Vui lòng thử lại.</p><button type="button" onClick={() => { heading.current?.focus(); loadInfo(current, false); }}>Thử lại</button></div>}
                    {current.status === 'ready' && <div className="star-meaning-body">
                        {current.kind === 'star' ? <p>{current.data.text || 'Chưa có nội dung tra cứu.'}</p> : current.data.length === 0 ? <p>Chưa có nội dung tra cứu.</p> : current.data.map((item, index) => <div key={index} className="palace-meaning-item"><h4>{item.title}</h4><p>{item.desc}</p></div>)}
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
