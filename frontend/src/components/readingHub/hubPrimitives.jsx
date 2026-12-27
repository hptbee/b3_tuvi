import { useState } from 'react';
import { functionPalaceId } from '../../tuvi/contextualInterpretations.js';
import { palaceTitle } from '../../tuvi/chartModel.js';
import { getEpistemicBadge } from '../../tuvi/epistemicBadges.js';
import { FORMATION_LIFECYCLE_BADGES } from '../../tuvi/readingLayers.js';
import { mapStarKnowledgeIdentity } from '../../tuvi/starKnowledge.js';
import useStarKnowledge from '../../tuvi/useStarKnowledge.js';
import PublicProvenanceNote from '../PublicProvenanceNote';
import { ReleasedStarKnowledge } from '../StarMeaningPanel';
import { STATUS_TEXT, starKnowledgePresentation } from '../starKnowledgePresentation';
import {
  ERROR_STAR_STATUSES,
  HELD_TUAN_TRIET_VI,
  RETRYABLE_STAR_STATUSES,
  starNameWithBrightness,
} from './hubHelpers.js';

export function ReadingsFetchState({ status, retry }) {
  if (status === 'loading') {
    return <p className="hub-neutral-box" role="status">Đang tải diễn giải đã phát hành...</p>;
  }
  if (status === 'invalid_response') {
    return (
      <div className="hub-neutral-box" role="alert">
        <p>Không tải được diễn giải đã phát hành (dữ liệu phản hồi không hợp lệ).</p>
        {typeof retry === 'function' && (
          <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
        )}
      </div>
    );
  }
  if (status === 'unavailable' || status === 'error') {
    return (
      <div className="hub-neutral-box" role="alert">
        <p>Không tải được diễn giải đã phát hành.</p>
        {typeof retry === 'function' && (
          <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
        )}
      </div>
    );
  }
  return null;
}

export function EpistemicBadge({ badgeId }) {
  const badge = getEpistemicBadge(badgeId);
  return (
    <span className={`epistemic-badge epistemic-badge--${badge.tone}`} data-epistemic={badge.id}>
      {badge.label}
    </span>
  );
}

export function FormationLifecycleBadges({ lifecycle }) {
  const primary = lifecycle || FORMATION_LIFECYCLE_BADGES.unresolved;
  const axes = Array.isArray(primary.activeAxes) ? primary.activeAxes : [];
  const heldAxes = Array.isArray(primary.heldAxes) ? primary.heldAxes : [];
  const extraAxes = axes.filter((ax) => ax.badge?.id && ax.badge.id !== primary.id);
  return (
    <span className="hub-lifecycle-group">
      <span className={`hub-lifecycle-badge hub-lifecycle--${primary.tone}`}>
        {primary.label}
      </span>
      {extraAxes.map((ax) => (
        <span key={ax.axis} className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>
          {ax.badge.label}
        </span>
      ))}
      {primary.hasSimultaneousBreakAndRescue && (
        <span className="hub-lifecycle-note-pill">
          Phá Cách &amp; Cứu Giải đồng hiện — không cộng trừ
        </span>
      )}
      {heldAxes.map((ax) => (
        <span key={`held-${ax.axis}`} className="hub-lifecycle-badge hub-lifecycle--unresolved">
          {ax.shortPillVi}
        </span>
      ))}
    </span>
  );
}

export function TuanTrietMarkerPills({ tuanTriet }) {
  if (!tuanTriet?.hasMarker) return null;
  return (
    <>
      {tuanTriet.markers.map((marker) => (
        <span key={marker} className="hub-school-pill">An {marker}</span>
      ))}
    </>
  );
}

export function PalaceInteractionCard({ interaction, mode, onSwitchLayer, held = false }) {
  if (!interaction) return null;
  const { cohostingMajors, supportingStars, tamPhuongTuChinh, vcdBorrowing, tuanTriet, epistemicBadges } = interaction;
  const benNames = supportingStars.beneficial.map((s) => s.name);
  const advNames = supportingStars.adverse.map((s) => s.name);
  const otherNames = supportingStars.other.map((s) => s.name);
  const doiCung = tamPhuongTuChinh.doiCung;
  const tamHop = tamPhuongTuChinh.tamHop || [];

  return (
    <section
      className="hub-interaction-summary"
      aria-label={`Tương tác tại cung ${interaction.palaceTitle}`}
    >
      <div className="hub-inline-meta">
        <p className="hub-section-label hub-interaction-title">
          Tổng quan tương tác tại cung {interaction.palaceTitle} ({interaction.branchName})
        </p>
        <EpistemicBadge badgeId={epistemicBadges.occupancy} />
      </div>
      <dl className="hub-facts-grid hub-facts-grid--compact">
        <div>
          <dt>Chính tinh đồng cung</dt>
          <dd>
            {cohostingMajors.length > 0
              ? cohostingMajors.map(starNameWithBrightness).join(', ')
              : 'Vô Chính Diệu (không có chính tinh tọa thủ)'}
          </dd>
        </div>
        <div>
          <dt>Phụ tinh cùng cung</dt>
          <dd>
            {supportingStars.all.length === 0 ? (
              'Chưa ghi nhận phụ tinh'
            ) : (
              <>
                {benNames.length > 0 && <span>Cát/Phụ: {benNames.join(', ')}. </span>}
                {advNames.length > 0 && <span>Sát/Bại: {advNames.join(', ')}. </span>}
                {otherNames.length > 0 && <span>Khác: {otherNames.join(', ')}.</span>}
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Tam Phương Tứ Chính</dt>
          <dd>
            {doiCung
              ? `Đối cung ${doiCung.title}: ${doiCung.majorStarNames.join(', ') || 'Vô Chính Diệu'}`
              : 'Đối cung: chưa xác định'}
            {tamHop.length > 0 && ` · Tam hợp: ${tamHop.map((item) => `${item.title} (${item.majorStarNames.join(', ') || 'VCD'})`).join(' / ')}`}
          </dd>
        </div>
        {tuanTriet && (
          <div>
            <dt>Tuần / Triệt tại bản cung</dt>
            <dd>
              {held ? (
                <div className="hub-inline-meta">
                  <span>{HELD_TUAN_TRIET_VI}</span>
                  <EpistemicBadge badgeId="unresolved" />
                </div>
              ) : (
                <>
                  <div className="hub-inline-meta">
                    <strong>{tuanTriet.summaryLabelVi}</strong>
                    <TuanTrietMarkerPills tuanTriet={tuanTriet} />
                    <EpistemicBadge badgeId={tuanTriet.badgeId} />
                  </div>
                  <p className="hub-muted">{tuanTriet.noteVi}</p>
                </>
              )}
            </dd>
          </div>
        )}
        <div>
          <dt>Trạng thái Vô Chính Diệu / mượn sao</dt>
          <dd>
            <EpistemicBadge badgeId={vcdBorrowing.badgeId} />{' '}
            <span>{vcdBorrowing.noteVi}</span>
          </dd>
        </div>
      </dl>
      {typeof onSwitchLayer === 'function' && (
        <div className="hub-inline-actions">
          {mode === 'major' && supportingStars.all.length > 0 && (
            <button
              type="button"
              className="secondary-button hub-inline-switch-btn"
              onClick={() => onSwitchLayer('phu_tinh')}
            >
              Xem {supportingStars.all.length} phụ tinh cùng cung →
            </button>
          )}
          {mode === 'supporting' && cohostingMajors.length > 0 && (
            <button
              type="button"
              className="secondary-button hub-inline-switch-btn"
              onClick={() => onSwitchLayer('chinh_tinh')}
            >
              Xem {cohostingMajors.length} chính tinh đồng cung →
            </button>
          )}
          <button
            type="button"
            className="secondary-button hub-inline-switch-btn"
            onClick={() => onSwitchLayer('tam_phuong_tu_chinh')}
          >
            Xem chi tiết Tam Phương Tứ Chính
          </button>
        </div>
      )}
    </section>
  );
}

export function GeneralStarDisclosure({ star }) {
  const [open, setOpen] = useState(false);
  const canLoad = Boolean(star && mapStarKnowledgeIdentity(star));
  const { knowledge, retry } = useStarKnowledge(star, Boolean(canLoad && open));
  if (!star || !canLoad) return null;
  const { available, status } = starKnowledgePresentation(star, knowledge);
  const isError = ERROR_STAR_STATUSES.includes(status);
  const retryable = RETRYABLE_STAR_STATUSES.includes(status);
  return (
    <details
      className="hub-details hub-general-knowledge"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Kiến thức chung về sao {star.name}</summary>
      <p className="hub-muted">Tham khảo chung về sao, không thay thế diễn giải riêng tại cung đang xem.</p>
      {open && status === 'loading' && <p role="status">Đang tải kiến thức chung về sao…</p>}
      {open && !available && status !== 'loading' && (
        isError ? (
          <div className="hub-neutral-box" role="alert">
            <p>{STATUS_TEXT[status] || 'Kiến thức chung về sao này hiện chưa khả dụng.'}</p>
            {retryable && typeof retry === 'function' && (
              <button type="button" className="secondary-button" onClick={retry}>Thử lại</button>
            )}
          </div>
        ) : (
          <p role="status">{STATUS_TEXT[status] || 'Kiến thức chung về sao này hiện chưa khả dụng.'}</p>
        )
      )}
      {open && available && (
        <div className="hub-general-body">
          <PublicProvenanceNote provenance={knowledge.record.provenance} />
          <ReleasedStarKnowledge star={star} knowledge={knowledge} progressive showProvenance={false} />
        </div>
      )}
    </details>
  );
}

export function PalacePickerBar({
  activePalacePos,
  activePalace,
  palaceOptions,
  palaceCoverageByFnId,
  activePalaceCoverage,
  activePalaceReleasedCount,
  readingsStatus,
  activeLayerId,
  activeMajorStar,
  activeSupportingStar,
  onSelectPalace,
  onNavigateAnchor,
}) {
  return (
    <div className="hub-layer-controls">
      <label className="hub-control-label">
        Cung đang đối chiếu (11 tầng)
        <select
          value={activePalacePos ?? ''}
          onChange={(e) => onSelectPalace(Number(e.target.value))}
        >
          {palaceOptions.map((p) => {
            const fnId = functionPalaceId(p);
            const cov = fnId ? palaceCoverageByFnId.get(fnId) : null;
            const cnt = cov?.totalCount || 0;
            return (
              <option key={p.id} value={p.id}>
                {palaceTitle(p)} ({p.branchName || `vị trí ${p.id}`}){readingsStatus === 'available' && cnt > 0 ? ` — ${cnt} mục` : ''}
              </option>
            );
          })}
        </select>
      </label>
      {readingsStatus === 'available' && activePalace && (
        <span className="hub-palace-coverage-note">
          Cung {palaceTitle(activePalace)}:{' '}
          {activePalaceReleasedCount > 0
            ? (activePalaceCoverage?.supportingCount > 0
              ? `${activePalaceReleasedCount} mục đã phát hành (${activePalaceCoverage.majorCount} chính tinh · ${activePalaceCoverage.supportingCount} phụ tinh${activePalaceCoverage.formationCount > 0 ? ` · ${activePalaceCoverage.formationCount} cách cục` : ''})`
              : `${activePalaceReleasedCount} mục đã phát hành`)
            : 'chưa có mục phát hành'}
        </span>
      )}
      {typeof onNavigateAnchor === 'function' && activePalace && (
        <button
          type="button"
          className="secondary-button hub-jump-btn"
          onClick={() => {
            const activeStarKey = activeLayerId === 'chinh_tinh'
              ? (activeMajorStar?.key ?? null)
              : activeLayerId === 'phu_tinh'
                ? (activeSupportingStar?.key ?? null)
                : null;
            if (activeStarKey) onNavigateAnchor(activePalace.id, null, activeStarKey);
            else onNavigateAnchor(activePalace.id);
          }}
        >
          Mở cung {palaceTitle(activePalace)} trên lá số
        </button>
      )}
    </div>
  );
}
