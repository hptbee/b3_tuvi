import React, { memo } from 'react';
import { CHART_GRID } from './chartGridOrder';
import { palaceTitle } from '../tuvi/chartModel';

const RELATION_TEXT = { tamHop: 'Tam hợp', xungChieu: 'Xung chiếu', giap: 'Giáp' };

/**
 * Compact 12-palace map for single-palace reading on narrow screens. It keeps the
 * traditional arrangement so the reader knows where the current palace sits.
 */
function ChartOverview({ palaces, focusPosition, onFocus, overlaysByPalace, formationPalaces, roles, anchorName }) {
    return (
        <div className="chart-overview" role="group" aria-label="Sơ đồ 12 cung">
            {CHART_GRID.map(position => {
                if (position === 'center') return <span key="center" className="overview-center" aria-hidden="true">Lá số</span>;
                const palace = palaces[position];
                if (!palace) return <span key={position} className={`overview-cell overview-pos-${position} empty`} />;
                const title = palaceTitle(palace);
                const marks = [
                    ...(overlaysByPalace[position] || []).map(overlay => overlay.short),
                    formationPalaces.has(position) ? 'CC' : null
                ].filter(Boolean);
                const states = [
                    palace.isThan && !title.includes('THÂN') ? 'Thân cư' : null,
                    // Relations are relative to the selected palace, which may differ from the one being read.
                    RELATION_TEXT[roles[position]] ? `${RELATION_TEXT[roles[position]]} với ${anchorName}` : null,
                    formationPalaces.has(position) ? 'thuộc cách cục đang đánh dấu' : null,
                    ...(overlaysByPalace[position] || []).map(overlay => overlay.label)
                ].filter(Boolean);
                return (
                    <button key={position} type="button"
                        className={`overview-cell overview-pos-${position}${position === focusPosition ? ' is-current' : ''}${palace.isMenh ? ' is-menh' : ''}${roles[position] ? ` overview-${roles[position]}` : ''}`}
                        aria-current={position === focusPosition ? 'true' : undefined}
                        aria-label={[title, palace.branchName || (title === `Vị trí ${position}` ? null : `vị trí ${position}`), ...states].filter(Boolean).join(', ')}
                        onClick={() => onFocus(position)}>
                        <span className="overview-name">{title}</span>
                        <span className="overview-meta">{palace.branchName}{marks.length > 0 && <span className="overview-marks"> · {marks.join(' ')}</span>}</span>
                    </button>
                );
            })}
        </div>
    );
}

export default memo(ChartOverview);
