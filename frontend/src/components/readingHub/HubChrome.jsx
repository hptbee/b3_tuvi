import { EPISTEMIC_BADGES, EPISTEMIC_BADGE_IDS } from '../../tuvi/epistemicBadges.js';
import { READING_LAYERS, SCHOOL_VIEWS } from '../../tuvi/readingLayers.js';
import { handleTabListKeyDown } from './hubHelpers.js';
import { EpistemicBadge } from './hubPrimitives.jsx';

export function HubHeader({
  baseId,
  schoolView,
  schoolPanelId,
  schoolTabRefs,
  onSelectSchool,
}) {
  return (
    <div className="panel-header hub-header">
      <div className="hub-header-top">
        <div>
          <p className="section-kicker">KHUNG ĐỌC 11 TẦNG CÓ KIỂM SOÁT</p>
          <h2 id={`${baseId}-heading`}>Không gian đọc lá số theo 11 tầng</h2>
        </div>
        <details className="hub-badge-legend">
          <summary>6 mức độ căn cứ</summary>
          <ul className="hub-legend-list">
            {EPISTEMIC_BADGE_IDS.map((id) => (
              <li key={id}>
                <EpistemicBadge badgeId={id} />
                <span>{EPISTEMIC_BADGES[id].shortDesc}</span>
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="hub-school-bar">
        <span className="hub-bar-label" id={`${baseId}-school-label`}>Trường phái đang xem:</span>
        <div
          className="hub-school-tablist"
          role="tablist"
          aria-labelledby={`${baseId}-school-label`}
        >
          {SCHOOL_VIEWS.map((school, idx) => {
            const selected = school.id === schoolView;
            return (
              <button
                key={school.id}
                ref={(node) => { schoolTabRefs.current[idx] = node; }}
                id={`${baseId}-school-${school.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={schoolPanelId}
                tabIndex={selected ? 0 : -1}
                className={`hub-school-tab${selected ? ' is-active' : ''}`}
                onClick={() => onSelectSchool(school.id)}
                onKeyDown={(e) => handleTabListKeyDown(e, SCHOOL_VIEWS, idx, onSelectSchool, schoolTabRefs)}
              >
                {school.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HubLayerTablist({
  baseId,
  activeLayerId,
  layerPanelId,
  layerTabRefs,
  onSelectLayer,
}) {
  return (
    <div
      className="hub-layer-tablist"
      role="tablist"
      aria-label="11 tầng đọc lá số"
    >
      {READING_LAYERS.map((layer, idx) => {
        const selected = layer.id === activeLayerId;
        return (
          <button
            key={layer.id}
            ref={(node) => { layerTabRefs.current[idx] = node; }}
            id={`${baseId}-layer-${layer.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={layerPanelId}
            tabIndex={selected ? 0 : -1}
            className={`hub-layer-tab${selected ? ' is-active' : ''}`}
            onClick={() => onSelectLayer(layer.id)}
            onKeyDown={(e) => handleTabListKeyDown(e, READING_LAYERS, idx, onSelectLayer, layerTabRefs, { scrollOnKey: false })}
          >
            <span className="hub-layer-num">{layer.number}</span>
            <span>{layer.shortTitle}</span>
          </button>
        );
      })}
    </div>
  );
}

export function HubLayerPanelHeader({
  headingRef,
  activeLayer,
  layerBadgeIds,
  layerHasFormationPeer,
  activeSchool,
  calendarUncertain,
  readingsStatus,
  controlledSummary,
}) {
  return (
    <header className="hub-layer-panel-header">
      <h3 ref={headingRef} tabIndex={-1}>
        Tầng {activeLayer.number}: {activeLayer.title}
      </h3>
      <div className="hub-badges-row">
        {layerBadgeIds.map((bId) => <EpistemicBadge key={bId} badgeId={bId} />)}
        {layerHasFormationPeer && (
          <span className="hub-formation-peer-pill">Cách cục song song</span>
        )}
        <span className="hub-school-pill">{activeSchool.shortLabel}</span>
        {!calendarUncertain && readingsStatus === 'available' && (() => {
          const { major, supporting, formations: formCounts } = controlledSummary.coverageBreakdown;
          const showBreakdown = supporting.total > 0 || formCounts.released > 0;
          const breakdownParts = [
            `${major.total} chính tinh`,
            ...(supporting.total > 0 ? [`${supporting.total} phụ tinh`] : []),
            ...(formCounts.released > 0 ? [`${formCounts.released} cách cục`] : []),
          ];
          return (
            <span className="hub-coverage-pill">
              Phủ {controlledSummary.knowledgeCounts.palacesWithReadingsCount}/12 cung · {controlledSummary.knowledgeCounts.totalReleasedUnits} mục
              {showBreakdown ? ` (${breakdownParts.join(' · ')})` : ''}
            </span>
          );
        })()}
      </div>
    </header>
  );
}

export function HubLayerFooterNav({ prevLayer, nextLayer, activeLayer, totalLayers, onNavigateLayer }) {
  return (
    <nav className="hub-layer-footer-nav" aria-label="Điều hướng giữa các tầng">
      <button
        type="button"
        className="secondary-button hub-layer-step-btn"
        disabled={!prevLayer}
        onClick={() => prevLayer && onNavigateLayer(prevLayer.id)}
      >
        ← Tầng trước{prevLayer ? `: ${prevLayer.shortTitle}` : ''}
      </button>
      <span className="hub-layer-step-pos">
        Tầng {activeLayer.number} / {totalLayers}
      </span>
      <button
        type="button"
        className="secondary-button hub-layer-step-btn"
        disabled={!nextLayer}
        onClick={() => nextLayer && onNavigateLayer(nextLayer.id)}
      >
        Tầng tiếp{nextLayer ? `: ${nextLayer.shortTitle}` : ''} →
      </button>
    </nav>
  );
}
