import {
  HELD_TUAN_TRIET_VI,
  formatTuanTrietTag,
} from './hubHelpers.js';
import {
  EpistemicBadge,
  TuanTrietMarkerPills,
} from './hubPrimitives.jsx';

export function Layer5TamPhuongPanel({ palacePicker, geometry, menhThanCucModel }) {
  if (!geometry) return null;
  const relatedMarked = [
    ...(geometry.xungChieu?.tuanTriet?.hasMarker ? [`Xung chiếu ${geometry.xungChieu.title} (${geometry.xungChieu.branchName})${formatTuanTrietTag(geometry.xungChieu)}`] : []),
    ...geometry.tamHop.filter((it) => it.tuanTriet?.hasMarker).map((it) => `Tam hợp ${it.title} (${it.branchName})${formatTuanTrietTag(it)}`),
    ...(geometry.nhiHop?.tuanTriet?.hasMarker ? [`Nhị hợp ${geometry.nhiHop.title} (${geometry.nhiHop.branchName})${formatTuanTrietTag(geometry.nhiHop)}`] : []),
  ];

  return (
    <div className="hub-layer-content">
      {palacePicker}
      <p className="hub-lead">
        Hình học hội chiếu của cung <strong>{geometry.self.title}</strong> ({geometry.self.branchName}): tam hợp, xung chiếu, nhị giáp và nhị hợp địa chi, kèm dấu hiệu Tuần / Triệt ở mức cấu trúc.
      </p>
      <dl className="hub-facts-grid">
        <div>
          <dt>Bản cung</dt>
          <dd>
            {geometry.self.title} ({geometry.self.branchName}) — {geometry.self.majorStarNames.join(', ') || 'Vô Chính Diệu'}
            {menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.self)}
          </dd>
        </div>
        <div>
          <dt>Xung chiếu (đối cung)</dt>
          <dd>
            {geometry.xungChieu
              ? `${geometry.xungChieu.title} (${geometry.xungChieu.branchName}) — ${geometry.xungChieu.majorStarNames.join(', ') || 'Vô Chính Diệu'}${menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.xungChieu)}`
              : 'Chưa xác định'}
          </dd>
        </div>
        <div>
          <dt>Tam hợp (2 cung chiếu)</dt>
          <dd>
            {geometry.tamHop.map((item) => `${item.title} (${item.branchName}: ${item.majorStarNames.join(', ') || 'Vô Chính Diệu'})${menhThanCucModel.held ? '' : formatTuanTrietTag(item)}`).join(' · ')}
          </dd>
        </div>
        <div>
          <dt>Nhị giáp (2 cung kề)</dt>
          <dd>
            {geometry.giap.map((item) => `${item.title} (${item.branchName})${menhThanCucModel.held ? '' : formatTuanTrietTag(item)}`).join(' · ')}
          </dd>
        </div>
        <div>
          <dt>Nhị hợp (Lục hợp địa chi)</dt>
          <dd>
            {geometry.nhiHop
              ? `${geometry.nhiHop.title} (${geometry.nhiHop.branchName}) — ${geometry.nhiHop.majorStarNames.join(', ') || 'Vô Chính Diệu'}${menhThanCucModel.held ? '' : formatTuanTrietTag(geometry.nhiHop)}`
              : 'Chưa xác định'}
            <p className="hub-muted">{geometry.nhiHopNoteVi}</p>
          </dd>
        </div>
        <div>
          <dt>Tuần / Triệt tại bản cung &amp; khung chiếu</dt>
          <dd>
            {menhThanCucModel.held ? (
              <div className="hub-inline-meta">
                <span>{HELD_TUAN_TRIET_VI}</span>
                <EpistemicBadge badgeId="unresolved" />
              </div>
            ) : (
              <>
                <div className="hub-inline-meta">
                  <strong>{geometry.self.tuanTriet.summaryLabelVi}</strong>
                  <TuanTrietMarkerPills tuanTriet={geometry.self.tuanTriet} />
                  <EpistemicBadge badgeId={geometry.self.tuanTriet.badgeId} />
                </div>
                {relatedMarked.length > 0 ? (
                  <p className="hub-muted">Cung chiếu có Tuần / Triệt: {relatedMarked.join(' · ')}.</p>
                ) : (
                  <p className="hub-muted">Các cung Xung chiếu, Tam hợp và Nhị hợp hiện không an Tuần hoặc Triệt.</p>
                )}
                <p className="hub-muted">{geometry.self.tuanTriet.noteVi}</p>
              </>
            )}
          </dd>
        </div>
      </dl>
      <details className="hub-details">
        <summary>Nguyên tắc phân biệt tọa thủ và hội chiếu</summary>
        <p>
          Sao hội chiếu ở Tam hợp hoặc Xung chiếu chỉ mang ý nghĩa quan hệ hình học; không gộp thành sao tọa thủ tại bản cung và không cộng trừ cát hung.
        </p>
      </details>
    </div>
  );
}

export function Layer6TrungChauPanel({ palacePicker, starSystem }) {
  if (!starSystem) return null;
  return (
    <div className="hub-layer-content">
      {palacePicker}
      <p className="hub-lead">
        Cấu trúc trục sao tại cung <strong>{starSystem.palaceTitle}</strong> trên trục <strong>{starSystem.axisLabel}</strong>: <strong>{starSystem.systemLabel}</strong>.
      </p>
      <div className="hub-two-regime-grid">
        <article className="hub-card">
          <h4>Chế độ đối chiếu nguồn Nam Phái</h4>
          <EpistemicBadge badgeId="source_conditional" />
          <p>{starSystem.regimeDALabel}.</p>
        </article>
        <article className="hub-card">
          <h4>Chế độ cấu trúc tinh hệ có kiểm soát</h4>
          <EpistemicBadge badgeId={starSystem.regimeDBBadge} />
          <p>{starSystem.regimeDBStatusVi}</p>
        </article>
      </div>
      <details className="hub-details">
        <summary>Minh bạch nguồn và giới hạn Trung Châu</summary>
        <p>
          Trạng thái xác minh bản in Trung Châu Phái: chưa đối chiếu trực tiếp. Hệ thống không phát sinh lời luận Trung Châu chưa xác minh, giữ khóa chưa tách biến thể cho các cung Phụ mẫu, Nô bộc, Huynh đệ, và tuyệt đối không đổi sao tọa thủ của cung Vô Chính Diệu.
        </p>
      </details>
    </div>
  );
}
