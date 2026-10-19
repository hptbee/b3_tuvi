import React from 'react';
import { getStarColor } from '../engine/constants';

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

function PalaceBox({ data, position, onStarClick, onPalaceClick, selected = false, selectedStar, focused = false }) {
    if (!data) return <div className={`palace-box empty pos-${position}`} />;

    const { cungName, fullCanChi, chiName, majorStars, goodStars, badStars, trangSinh, daiHan, thang, isTuan, isTriet } = data;
    const starButton = (star, index, major = false) => (
        <button
            key={`${star}-${index}`}
            type="button"
            className={`${major ? 'major-star' : 'minor-star'} clickable ${selectedStar === star ? 'is-selected' : ''}`}
            aria-pressed={selectedStar === star}
            style={{ color: chartStarColor(star) }}
            onClick={() => onStarClick?.(star, cungName)}
        >
            {starLabel(star)}
        </button>
    );

    return (
        <section className={`palace-box pos-${position} ${isTuan ? 'has-tuan' : ''} ${isTriet ? 'has-triet' : ''} ${selected ? 'is-selected' : ''} ${focused ? 'is-focused' : ''}`} data-position={position} aria-label={`Cung ${cungName}`}>
            <div className="box-header">
                <span className="chi-name">{fullCanChi}</span>
                <button
                    type="button"
                    className="cung-name-group clickable"
                    onClick={() => onPalaceClick?.(cungName)}
                >
                    <span className="cung-name">{cungName}</span>
                    <span className="dai-han" title="Nhãn đại hạn trên lá số nguyên cục. Không phải luận vận hạn đã duyệt.">{daiHan}</span>
                </button>
            </div>

            {(isTuan || isTriet) && <div className="palace-boundary-labels" aria-label="Tuần và Triệt">
                {isTuan && <span className="tuan-label">Tuần</span>}
                {isTriet && <span className="triet-label">Triệt</span>}
            </div>}

            <div className="major-stars-container">
                {majorStars.length ? majorStars.map((star, index) => starButton(star, index, true)) : <span className="no-major-stars">Không có chính tinh</span>}
            </div>

            <div className="minor-stars-container">
                <div className="good-stars">{goodStars.map((star, index) => starButton(star, index))}</div>
                <div className="bad-stars">{badStars.map((star, index) => starButton(star, index))}</div>
            </div>

            <div className="box-footer">
                <span className="chi-bottom">{chiName}</span>
                <span className="trang-sinh">{trangSinh}</span>
                <span className="thang-lap">Tháng {thang}</span>
            </div>
        </section>
    );
}

export default PalaceBox;
