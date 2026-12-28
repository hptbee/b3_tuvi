import { POSITIONS, palaceTitle, listLabel } from '../tuvi/chartModel';
import { PALACE_LABELS } from './structuredAnalysisContract.js';
import { CONTEXT_STAR_NAMES } from '../tuvi/publicStarIdentities.js';
import { CONTEXT_POLARITIES } from '../tuvi/contextualInterpretations.js';
import {
    buildControlledSummaryModel,
    buildTemporalDisplayModel,
    computePalaceCoverageByFnId,
    formationPeerDedupeKey,
    isCalendarBoundaryUncertain,
    resolveFormationLifecycle,
} from '../tuvi/readingLayers.js';
import PublicProvenanceNote from './PublicProvenanceNote';
import { UNDETERMINED_NOTE, SCOPE_NOTE, FORMATION_PEER_SCOPE_NOTE } from './ReleasedV3Readings';

const GROUPS = ['major', 'good', 'bad', 'minor'];
const PALACE_ORDER = Object.keys(PALACE_LABELS);
const hasSourceLabel = text => /^\s*Nguồn\s*:/u.test(text);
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

function collectPrintPalaces(resource) {
    const coverageByFnId = computePalaceCoverageByFnId(resource, { calendarUncertain: false });
    const byPalace = new Map(
        (Array.isArray(resource?.palaces) ? resource.palaces : [])
            .filter(p => p && typeof p.palaceId === 'string' && Object.hasOwn(PALACE_LABELS, p.palaceId))
            .map(p => [p.palaceId, p])
    );
    const sections = [];
    for (const palaceId of PALACE_ORDER) {
        const entry = byPalace.get(palaceId);
        if (!entry) continue;
        const cov = coverageByFnId.get(palaceId);
        const sup = entry.supportingSummary || null;
        const supStarIds = new Set((sup?.stars || []).map(s => s.starId));
        const seenFormations = new Set();
        const items = [];
        let undetermined = Boolean(cov?.hasNotEvaluable);
        let renderedSupportingUnits = 0;

        let idx = 0;
        for (const r of Array.isArray(entry.readings) ? entry.readings : []) {
            if (r?.undetermined === true) undetermined = true;
            if (r?.availability !== 'released') continue;
            for (const c of Array.isArray(r.interpretations) ? r.interpretations : []) {
                if (!c || c.applicability !== 'APPLIES' || !Array.isArray(c.paragraphs) || !Object.hasOwn(CONTEXT_STAR_NAMES, c.starId) || c.palace !== palaceId) continue;
                if (c.regime === 'formation_peer') {
                    const key = formationPeerDedupeKey(palaceId, c, `${c.starId}:${idx}`);
                    idx += 1;
                    if (seenFormations.has(key)) continue;
                    seenFormations.add(key);
                } else if (supStarIds.has(c.starId)) {
                    renderedSupportingUnits += 1;
                }
                items.push(c);
            }
        }
        const remainingSupporting = Math.max(0, (cov?.supportingCount ?? 0) - renderedSupportingUnits);
        const supFavourable = (sup?.favourableCount ?? 0) > 0;
        const supUnfavourable = (sup?.unfavourableCount ?? 0) > 0;
        if (items.length > 0 || remainingSupporting > 0 || undetermined) {
            sections.push({
                palaceId,
                palaceLabel: PALACE_LABELS[palaceId],
                items,
                remainingSupporting,
                supFavourable,
                supUnfavourable,
                undetermined,
            });
        }
    }
    return sections;
}

// Static, uncollapsed print-only V3 projection: zero interactive controls, zero <details>/<summary>
// caveats (OD-UX-01 INV6), and zero raw internal IDs in text or DOM attributes.
function PrintV3Readings({ resource, calendarUncertain }) {
    const hasAnyReadings = Array.isArray(resource?.palaces) && resource.palaces.some(p => (p?.readings ?? []).length > 0);
    let body = null;
    if (calendarUncertain || (resource?.status === 'available' && resource.availability === 'not_evaluable' && !hasAnyReadings)) {
        body = <p>Chưa đủ dữ liệu chắc chắn về ranh giới lịch để in luận giải đã phát hành.</p>;
    } else if (!resource || resource.status === 'idle' || resource.status === 'loading') {
        body = <p>Thông tin luận giải đã phát hành chưa có sẵn cho bản in.</p>;
    } else if (resource.status !== 'available') {
        body = <p>Chưa tải được luận giải đã phát hành cho bản in.</p>;
    } else {
        const sections = collectPrintPalaces(resource);
        if (!sections.length) {
            body = <p>Chưa có luận giải đã phát hành khớp điều kiện áp dụng cho lá số này.</p>;
        } else {
            body = sections.map(section => {
                const hasFavourable = section.items.some(c => c.polarity === 'favourable') || section.supFavourable;
                const hasUnfavourable = section.items.some(c => c.polarity === 'unfavourable') || section.supUnfavourable;
                const hasBothPolarities = hasFavourable && hasUnfavourable;
                return <section className="print-v3-palace" key={section.palaceId}>
                <h3>Cung {section.palaceLabel}</h3>
                {hasBothPolarities && <p className="print-v3-non-netting">Các mục thuận lợi (Cát) và bất lợi (Hung) tại cung {section.palaceLabel} được giữ song song theo nguồn sách cổ; không cộng trừ điểm số và không chọn bên thắng thế.</p>}
                {section.items.map((c, index) => {
                    const isFormation = c.regime === 'formation_peer';
                    const polarityLabel = Object.hasOwn(CONTEXT_POLARITIES, c.polarity) ? CONTEXT_POLARITIES[c.polarity] : 'Chưa xác định';
                    const starLabel = CONTEXT_STAR_NAMES[c.starId];
                    const cohosts = (Array.isArray(c.cohostStarIds) ? c.cohostStarIds : [])
                        .filter(id => Object.hasOwn(CONTEXT_STAR_NAMES, id))
                        .map(id => CONTEXT_STAR_NAMES[id]);
                    const lifecycle = isFormation && c.lifecycle ? resolveFormationLifecycle(c) : null;
                    const ownDisclosure = c.sourceDisclosureVi && c.sourceDisclosureVi !== c.provenance?.noteVi;
                    return <article className="print-v3-item" key={index}>
                        <h4>
                            {isFormation
                                ? `Cách cục · ${c.formationName} — ${polarityLabel}${lifecycle ? ` · Trạng thái: ${lifecycle.label}` : ''}`
                                : `${starLabel} tại cung ${section.palaceLabel} — ${polarityLabel}${c.regime === 'derived_rule' ? ' · Diễn giải suy dẫn có kiểm soát' : c.regime === 'derived_fallback' ? ' · Diễn giải suy dẫn bổ sung có kiểm soát' : ''}`}
                        </h4>
                        {lifecycle?.heldAxes?.length > 0 && <p>{lifecycle.heldAxes.map(ax => ax.shortPillVi).join(' · ')}</p>}
                        {cohosts.length > 0 && <p>Sao nêu trong điều kiện: {cohosts.join(', ')}.</p>}
                        {Array.isArray(c.paragraphs) && c.paragraphs.map((text, pIndex) => <p key={pIndex}>{text}</p>)}
                        <dl className="print-v3-qualifiers">
                            <div><dt>Điều kiện:</dt><dd>{c.conditionVi}</dd></div>
                            <div><dt>Loại trừ:</dt><dd>{c.exclusionVi}</dd></div>
                            <div><dt>Lưu ý:</dt><dd>{c.cautionVi}</dd></div>
                        </dl>
                        <div className="print-v3-source">
                            <p>{hasSourceLabel(c.attributionVi) ? c.attributionVi : <><strong>Nguồn: </strong>{c.attributionVi}</>}</p>
                            {c.provenance && <PublicProvenanceNote provenance={c.provenance} />}
                            {ownDisclosure && <p>{c.sourceDisclosureVi}</p>}
                            <p><strong>Phạm vi và điểm chưa thống nhất: </strong>{c.relationNoticeVi}</p>
                            <p>{c.sourceExplanationVi}</p>
                            <p>{isFormation ? FORMATION_PEER_SCOPE_NOTE : SCOPE_NOTE}</p>
                        </div>
                    </article>;
                })}
                {section.undetermined && <p>{UNDETERMINED_NOTE}</p>}
                {section.remainingSupporting > 0 && <p>Cung {section.palaceLabel} còn ghi nhận {section.remainingSupporting} diễn giải phụ tinh đã phát hành trên giao diện đọc lá số.</p>}
            </section>;
            });
        }
    }
    return <section className="print-v3-readings">
        <h2>Luận giải sách cổ đã phát hành</h2>
        {body}
    </section>;
}

function PrintControlledSummary({ chart, formations, releasedChartResource, calendar, lunarInfo, userInfo, calendarUncertain }) {
    const effectiveCalendar = calendarUncertain
        ? { convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: calendar?.reason || 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' }
        : (calendar ?? chart?.calendar ?? null);
    const controlledSummary = buildControlledSummaryModel(
        chart,
        releasedChartResource,
        'nam_phai',
        formations,
        effectiveCalendar,
        lunarInfo ?? chart?.lunarInfo ?? null,
        userInfo ?? chart?.input ?? null,
    );
    const temporalModel = buildTemporalDisplayModel(
        chart,
        '',
        effectiveCalendar,
        lunarInfo ?? chart?.lunarInfo ?? null,
        userInfo ?? chart?.input ?? null,
    );
    const canShowNatalCounts = !calendarUncertain
        && controlledSummary.readingsReady
        && !controlledSummary.chartWideUncertain;
    const vcd = controlledSummary.vcdStatus;
    const vcdSummaryVi = !vcd.tuTucIsVcd
        ? 'Cung Tử tức có chính tinh tọa thủ nguyên cục. Quy tắc mượn sao phổ quát cho các cung Vô Chính Diệu khác vẫn giữ trạng thái chưa xác định.'
        : vcd.d5Reason === 'R_SECTION_OCCUPIED'
            ? `Cung Tử tức không có chính tinh nhưng có sao thuộc nhóm xét cung trống (${vcd.rSectionStarNames.join(', ')}) nên không mở ngữ cảnh mượn sao đối cung.`
            : vcd.d5Reason === 'TUAN_TRIET_UNCERTAINTY'
                ? 'Cung Tử tức hoặc đối cung có Tuần/Triệt nên giữ trạng thái chưa xác định, không mở ngữ cảnh mượn sao.'
                : `Cung Tử tức Vô Chính Diệu (đối cung có: ${vcd.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao đối cung chỉ tham chiếu hình học, không đổi sao tọa thủ nguyên cục.`;

    return <section className="print-controlled-summary">
        <h2>Tóm tắt cấu trúc 7 chủ đề, 6+1 trục &amp; ranh giới vận hạn</h2>
        <p>Giữ song song các yếu tố thuận lợi và bất lợi theo sách cổ; không cộng trừ điểm số và không phát hành dự đoán sự kiện.</p>

        <section className="print-axes-summary">
            <h3>Hình học 6+1 trục chuẩn</h3>
            <ul>
                {controlledSummary.axes.map((axis, idx) => (
                    <li key={idx}>
                        <strong>{axis.label}:</strong>{' '}
                        {axis.palaceA ? (axis.palaceA.majors.join(', ') || 'Vô Chính Diệu') : 'Chưa xác định'}
                        {' ⇄ '}
                        {axis.palaceB ? (axis.palaceB.majors.join(', ') || 'Vô Chính Diệu') : 'Chưa xác định'}
                    </li>
                ))}
                {controlledSummary.standaloneTatAchAxis && (
                    <li>
                        <strong>{controlledSummary.standaloneTatAchAxis.label}:</strong>{' '}
                        {controlledSummary.standaloneTatAchAxis.palaceA
                            ? (controlledSummary.standaloneTatAchAxis.palaceA.majors.join(', ') || 'Vô Chính Diệu')
                            : 'Chưa xác định'}
                        {' · đối cung Phụ mẫu: '}
                        {controlledSummary.standaloneTatAchAxis.palaceB
                            ? (controlledSummary.standaloneTatAchAxis.palaceB.majors.join(', ') || 'Vô Chính Diệu')
                            : 'Chưa xác định'}
                    </li>
                )}
                {controlledSummary.thanOverlay && (
                    <li>
                        <strong>+1 Lớp phủ Thân:</strong> Thân cư {controlledSummary.thanOverlay.title}
                        {controlledSummary.thanOverlay.branchName ? ` (${controlledSummary.thanOverlay.branchName})` : ''} — không phải cung thứ 13.
                    </li>
                )}
            </ul>
        </section>

        <section className="print-vcd-summary">
            <h3>Trạng thái Vô Chính Diệu</h3>
            <p>{vcdSummaryVi}</p>
            {vcd.menhIsVcd && (
                <p>Cung Mệnh Vô Chính Diệu (đối cung Thiên di: {vcd.menhOppositeMajors.join(', ') || 'chưa có chính tinh'}). Quy tắc mượn sao cung Mệnh giữ trạng thái chưa mở; không đổi sao tọa thủ tại Mệnh.</p>
            )}
        </section>

        <section className="print-temporal-boundary">
            <h3>Ranh giới vận hạn (Lưu Thái Tuế &amp; đối chiếu DV-1 / DV-4)</h3>
            {calendarUncertain || temporalModel.calendarUncertainty.hasUncertainty ? (
                <p>Tọa độ Lưu Thái Tuế và bảng đối chiếu Đại Vận đang tạm giữ ở trạng thái chưa xác định do ranh giới lịch âm hoặc giờ sinh.</p>
            ) : (
                <>
                    <p>
                        {temporalModel.daiVanParallel.firstAge !== null
                            ? `Đại Vận khởi từ ${temporalModel.daiVanParallel.firstAge} tuổi: đối chiếu song song DV-1 (cổ điển Toàn Thư khởi tại cung kế cận) và DV-4 (hiện đại khởi tại cung Mệnh), không chọn phái thắng.`
                            : 'Đối chiếu song song hai quy ước Đại Vận DV-1 (cổ điển khởi cung kế cận) và DV-4 (hiện đại khởi cung Mệnh), không chọn phái thắng.'}
                    </p>
                    <p>Lưu Thái Tuế chỉ ghi nhận tọa độ địa chi năm xem; Tiểu Vận, Đẩu Quân, Nguyệt Hạn và Tứ Hóa vận hạn giữ trạng thái chưa mở.</p>
                </>
            )}
        </section>

        <section className="print-seven-themes">
            <h3>7 nhóm chủ đề đối chiếu</h3>
            {controlledSummary.thematicBuckets.map((bucket, idx) => {
                const isTemporal = bucket.timingScope === 'TEMPORAL_BOUNDARY_ONLY';
                return <article className="print-theme-item" key={idx}>
                    <h4>{bucket.title}</h4>
                    {!isTemporal && canShowNatalCounts && bucket.epistemicCounts && (
                        <p>
                            Cát: {bucket.epistemicCounts.favourable} · Hung: {bucket.epistemicCounts.unfavourable} · Trung tính/Hỗn hợp: {bucket.epistemicCounts.mixedOrNeutral} · Chưa xác định: {bucket.epistemicCounts.notEvaluable}
                        </p>
                    )}
                    <ul>
                        {bucket.groundedFacts.map((fact, fIdx) => <li key={fIdx}>{fact}</li>)}
                    </ul>
                    {bucket.overlapNoticeVi && <p>{bucket.overlapNoticeVi}</p>}
                    <p>{bucket.missingOrWithheldNoticeVi}</p>
                </article>;
            })}
        </section>
    </section>;
}

export default function ChartPrintSummary({
    chart,
    formations = [],
    formationsStatus = 'idle',
    calendarConvention = null,
    releasedChartResource = null,
    calendarUncertain = false,
    calendar = null,
    lunarInfo = null,
    userInfo = null,
}) {
    if (!chart) return null;
    const effectiveCalendarUncertain = Boolean(
        calendarUncertain
        || calendar?.hasUncertainty === true
        || isCalendarBoundaryUncertain(calendar ?? chart?.calendar ?? null, lunarInfo ?? chart?.lunarInfo ?? null),
    );
    const palaces = POSITIONS.map(id => chart.palaces[id]).filter(Boolean);
    return <section className="chart-print-summary" aria-label="Chi tiết lá số để in">
        {effectiveCalendarUncertain && (
            <div className="print-uncertainty-banner" role="note">
                <strong>Cảnh báo ranh giới lịch âm:</strong> Ngày sinh nằm gần ranh giới chuyển đổi lịch âm hoặc năm âm lịch chưa chắc chắn theo quy ước UTC+7. Danh sách sao bên dưới chỉ là dữ liệu cấu trúc tạm thời; toàn bộ luận giải đã phát hành và tọa độ vận hạn đang giữ trạng thái chưa xác định.
            </div>
        )}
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
        <PrintControlledSummary
            chart={chart}
            formations={formations}
            releasedChartResource={releasedChartResource}
            calendar={calendar}
            lunarInfo={lunarInfo}
            userInfo={userInfo}
            calendarUncertain={effectiveCalendarUncertain}
        />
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
        <PrintV3Readings resource={releasedChartResource} calendarUncertain={effectiveCalendarUncertain} />
    </section>;
}
