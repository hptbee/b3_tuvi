import React, { memo } from 'react';

// Same order as the traditional board: Tị Ngọ Mùi Thân / Thìn · Dậu / Mão · Tuất / Dần Sửu Tí Hợi.
// The centre sits after Thìn so auto-placement matches the main board grid.
const CELLS = [6, 7, 8, 9, 5, 'center', 10, 4, 11, 3, 2, 1, 12];
const RELATION_TEXT = { tamHop: 'Tam hợp', xungChieu: 'Xung chiếu', giap: 'Giáp' };

/**
 * Compact 12-palace map for single-palace reading on narrow screens. It keeps the
 * traditional arrangement so the reader knows where the current palace sits.
 */
function ChartOverview({ palaces, focusPosition, onFocus, overlaysByPalace, formationPalaces, roles, anchorName }) {
    return (
        <div className="chart-overview" role="group" aria-label="Sơ đồ 12 cung">
            {CELLS.map(position => {
                if (position === 'center') return <span key="center" className="overview-center" aria-hidden="true">Lá số</span>;
                const palace = palaces[position];
                if (!palace) return <span key={position} className={`overview-cell overview-pos-${position} empty`} />;
                const marks = [
                    ...(overlaysByPalace[position] || []).map(overlay => overlay.short),
                    formationPalaces.has(position) ? 'CC' : null
                ].filter(Boolean);
                const states = [
                    palace.isThan && !palace.cungName.includes('THÂN') ? 'Thân cư' : null,
                    // Relations are relative to the selected palace, which may differ from the one being read.
                    RELATION_TEXT[roles[position]] ? `${RELATION_TEXT[roles[position]]} với ${anchorName}` : null,
                    formationPalaces.has(position) ? 'thuộc cách cục đang đánh dấu' : null,
                    ...(overlaysByPalace[position] || []).map(overlay => overlay.label)
                ].filter(Boolean);
                return (
                    <button key={position} type="button"
                        className={`overview-cell overview-pos-${position}${position === focusPosition ? ' is-current' : ''}${palace.isMenh ? ' is-menh' : ''}${roles[position] ? ` overview-${roles[position]}` : ''}`}
                        aria-current={position === focusPosition ? 'true' : undefined}
                        aria-label={[`${palace.cungName}, ${palace.branchName || `vị trí ${position}`}`, ...states].join(', ')}
                        onClick={() => onFocus(position)}>
                        <span className="overview-name">{palace.functionLabel || palace.cungName}</span>
                        <span className="overview-meta">{palace.branchName}{marks.length > 0 && <span className="overview-marks"> · {marks.join(' ')}</span>}</span>
                    </button>
                );
            })}
        </div>
    );
}

export default memo(ChartOverview);
