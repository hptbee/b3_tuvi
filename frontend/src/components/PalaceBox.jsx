import React, { memo, useId } from 'react';
import { getStarColor } from '../engine/constants';
import { brightnessProvenance } from '../tuvi/brightnessProvenance';

// Presentation-only contrast adjustment. Element assignments remain in constants.js.
const chartPalette = {
    '#2e7d32': '#27653d',
    '#c62828': '#a82d32',
    '#ef6c00': '#8a4d10',
    '#616161': '#545861',
    '#000000': '#253d58',
    '#757575': '#555b64'
};
const chartStarColor = star => chartPalette[getStarColor(star)] || getStarColor(star);
// Typesets a trailing brightness marker such as "(M)" more quietly; the text itself is unchanged.
const starLabel = star => {
    const match = /^(.*\S)(\s+\([^()]+\))$/.exec(star);
    return match ? <>{match[1]}<span className="star-brightness">{match[2]}</span></> : star;
};
const RELATION_CLASS = { tamHop: 'rel-tam-hop', xungChieu: 'rel-xung-chieu', giap: 'rel-giap' };
const RELATION_LABEL = { tamHop: 'Tam hợp', xungChieu: 'Xung chiếu', giap: 'Giáp' };

/**
 * One chart cell. `palace` is a chartModel view model; overlays, formation and
 * relation props are display hints computed by the parent from API data.
 */
function PalaceBox({ palace, position, onStarClick, onPalaceClick, selected = false, selectedStar = null, focused = false,
    overlays = [], relation = null, formationStars = null, tuHoaBySource = null, timeFocused = false }) {
    const descriptionId = useId();
    if (!palace) return <div className={`palace-box empty pos-${position}`} />;

    const { id, cungName, canChi, branchName, stars, trangSinh, daiHan, thang, isTuan, isTriet, isMenh, isThan } = palace;
    // Formation membership is a Set of matched chart-instance keys in this palace.
    const inFormation = Boolean(formationStars);
    const starButton = star => {
        const hoa = tuHoaBySource?.[star.starId] || tuHoaBySource?.[star.name];
        const hoaDescriptionId = `${descriptionId}-${stars.indexOf(star)}`;
        const classes = [
            star.list === 'major' ? 'major-star' : 'minor-star', 'clickable',
            star.tuHoaShort ? 'tu-hoa-star' : '',
            formationStars?.has(star.key) ? 'in-formation' : '',
            selectedStar === star.key ? 'is-selected' : ''
        ].filter(Boolean).join(' ');
        return (
            <button
                key={star.key}
                data-star-key={star.key}
                type="button"
                className={classes}
                aria-pressed={selectedStar === star.key}
                aria-describedby={hoa ? hoaDescriptionId : undefined}
                style={{ color: chartStarColor(star.displayName) }}
                onClick={() => onStarClick?.(id, star.key)}
                title={brightnessProvenance(star) ? `Độ sáng ${brightnessProvenance(star)}` : undefined}
            >
                {starLabel(star.displayName)}
                {hoa && <><span className="tu-hoa-badge" aria-hidden="true">{hoa}</span><span id={hoaDescriptionId} className="visually-hidden" aria-hidden="true">Hóa {hoa}</span></>}
            </button>
        );
    };
    const byList = list => stars.filter(star => star.list === list);
    const majors = byList('major');
    // Presentation estimate for a 45mm A4 cell, not a domain classification.
    // Long labels consume extra lines; complete star text remains in the print appendix.
    const printLines = list => list.reduce((sum, star) => sum + Math.max(1, Math.ceil(star.displayName.length / 20)), 0);
    const majorLines = printLines(majors);
    const auxiliaryLines = Math.max(printLines(byList('good')), printLines([...byList('bad'), ...byList('minor')]));
    const denseForPrint = majorLines > 4 || auxiliaryLines > 7 || majorLines * 1.4 + auxiliaryLines > 9.5 || stars.length > 16;
    const boxClass = ['palace-box', `pos-${position}`, isTuan && 'has-tuan', isTriet && 'has-triet', isMenh && 'is-menh', isThan && 'is-than',
        denseForPrint && 'print-dense-palace', majorLines > 4 && 'print-stars-in-appendix',
        selected && 'is-selected', focused && 'is-focused', timeFocused && 'is-time-focused', inFormation && 'is-formation', relation && RELATION_CLASS[relation]].filter(Boolean).join(' ');

    return (
        <section className={boxClass} data-position={position} aria-label={`Cung ${cungName}`}>
            <div className="box-header">
                <span className="chi-name">{canChi}</span>
                <button
                    type="button"
                    className="cung-name-group clickable"
                    aria-haspopup="dialog"
                    aria-pressed={selected}
                    aria-label={daiHan != null ? `${cungName}, đại hạn ${daiHan}` : cungName}
                    onClick={() => onPalaceClick?.(id)}
                >
                    <span className="cung-name">{cungName}</span>
                    <span className="dai-han" title="Nhãn đại hạn trên lá số nguyên cục. Không phải luận vận hạn đã duyệt.">{daiHan}</span>
                </button>
            </div>

            {(isMenh || isThan || isTuan || isTriet || overlays.length > 0 || inFormation || relation || selected || timeFocused) && <div className="palace-boundary-labels">
                {isMenh && <span className="natal-anchor-label">Mệnh</span>}
                {isThan && <span className="natal-anchor-label">Thân cư</span>}
                {timeFocused && <span className="palace-label time-focus-label">Thời gian đang xem</span>}
                {selected && <span className="selected-label">Đang chọn</span>}
                {isTuan && <span className="tuan-label">Tuần</span>}
                {isTriet && <span className="triet-label">Triệt</span>}
                {overlays.map(overlay => <span key={overlay.id} className={`overlay-label overlay-${overlay.id}`} title={`${overlay.label}: ${overlay.detail} (${overlay.profile})`}>
                    <span aria-hidden="true">{overlay.short}</span><span className="visually-hidden">{overlay.label}</span>
                </span>)}
                {inFormation && <span className="formation-label">Cách cục</span>}
                {RELATION_LABEL[relation] && <span className="relation-label">{RELATION_LABEL[relation]}</span>}
            </div>}

            <div className="major-stars-container">
                {majors.length ? majors.map(starButton) : <span className="no-major-stars">Không có chính tinh</span>}
            </div>

            <div className="minor-stars-container">
                <div className="good-stars">{byList('good').map(starButton)}</div>
                <div className="bad-stars">{[...byList('bad'), ...byList('minor')].map(starButton)}</div>
            </div>
            {denseForPrint && <p className="print-density-note">Danh sách sao đầy đủ ở phần chi tiết</p>}

            <div className="box-footer">
                <span className="chi-bottom">{branchName}</span>
                <span className="trang-sinh">{trangSinh}</span>
                <span className="thang-lap" title="Tháng âm cố định theo chi (kiến Dần), không phải Nguyệt hạn">Tháng chi {thang}</span>
            </div>
        </section>
    );
}

export default memo(PalaceBox);
