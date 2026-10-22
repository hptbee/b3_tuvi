import { POSITIONS, palaceTitle, listLabel } from '../tuvi/chartModel';

const GROUPS = ['major', 'good', 'bad', 'minor'];
const placeLabel = palace => [palaceTitle(palace), palace.branchName && `(${palace.branchName})`].filter(Boolean).join(' ');

// This is an explicit presentation whitelist. Never spread a formation object or
// serialize API payloads into the print DOM: source/prose fields are not printable.
function placementText(placement, chart) {
    const matches = (placement.palaces || []).flatMap(id => {
        const palace = chart.palaces[id];
        const star = palace?.stars.find(item => placement.starId && item.starId
            ? placement.starId === item.starId : placement.star === item.name);
        return star ? [`${star.displayName} tại ${placeLabel(palace)}`] : [];
    });
    return matches.join('; ');
}

export default function ChartPrintSummary({ chart, formations = [], formationsStatus = 'idle', calendarConvention = null }) {
    if (!chart) return null;
    const palaces = POSITIONS.map(id => chart.palaces[id]).filter(Boolean);
    return <section className="chart-print-summary" aria-label="Chi tiết lá số để in">
        <h2>Chi tiết lá số</h2>
        <p>Danh sách sao đầy đủ theo từng cung; ký hiệu độ sáng và Tứ Hóa giữ nguyên như trên lá số. Đây là dữ liệu cấu trúc, không phải luận giải.</p>
        {calendarConvention && <p>Quy ước lịch: {calendarConvention}</p>}
        <div className="print-palace-inventory">
            {palaces.map(palace => <section className="print-palace-detail" key={palace.id}>
                <h3>{placeLabel(palace)}</h3>
                <p className="print-palace-facts">{[palace.isMenh && 'Mệnh', palace.isThan && 'Thân cư', palace.isTuan && 'Tuần', palace.isTriet && 'Triệt', palace.trangSinh].filter(Boolean).join(' · ')}</p>
                {palace.stars.length === 0 ? <p>Chưa có dữ liệu sao.</p> : GROUPS.map(list => {
                    const stars = palace.stars.filter(star => star.list === list);
                    return stars.length ? <div key={list} className="print-star-group"><h4>{listLabel(list)}</h4><ul>{stars.map(star => <li key={star.key}>
                        {star.displayName}{star.tuHoa?.samePalace && <> — gắn với {star.tuHoa.sourceName || 'sao cùng cung'}</>}
                    </li>)}</ul></div> : null;
                })}
            </section>)}
        </div>
        <section className="print-formations">
            <h2>Cách cục cấu trúc</h2>
            <p>Chỉ ghi nhận tên và vị trí sao đã khớp; không phải kết luận về cuộc đời.</p>
            {formationsStatus !== 'ready' ? <p>Thông tin cách cục chưa có sẵn cho bản in.</p>
                : formations.length === 0 ? <p>Không ghi nhận cách cục cấu trúc trong kết quả hiện tại.</p>
                    : formations.map((formation, index) => {
                        const anchor = chart.palaces[formation.anchorPalaceId];
                        const placements = (formation.placements || []).map(item => placementText(item, chart)).filter(Boolean);
                        return <section className="print-formation-detail" key={index}>
                            <h3>{formation.name}</h3>
                            {anchor && <p>Cung neo: {placeLabel(anchor)}</p>}
                            {placements.length ? <ul>{placements.map((text, i) => <li key={i}>{text}</li>)}</ul> : <p>Chưa có vị trí sao đối chiếu được trên lá số.</p>}
                        </section>;
                    })}
        </section>
    </section>;
}
