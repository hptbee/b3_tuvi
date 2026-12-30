import {
  HELD_TUAN_TRIET_VI,
  formatTuanTrietTag,
} from './hubHelpers.js';
import {
  EpistemicBadge,
  TuanTrietMarkerPills,
} from './hubPrimitives.jsx';

function GeometryPalaceLink({
  item,
  relationLabel,
  held,
  palaceEvidenceByFnId,
  readingsReady,
  calendarUncertain,
  chartWideUncertain,
  onNavigateLayer,
}) {
  if (!item) return <span>Chưa xác định</span>;
  const ev = readingsReady && item.functionId ? (palaceEvidenceByFnId?.get(item.functionId) || null) : null;
  const statusKind = calendarUncertain || chartWideUncertain
    ? 'unresolved'
    : !readingsReady
      ? null
      : (ev?.statusKind || 'none');
  const statusLabel = calendarUncertain || chartWideUncertain
    ? 'Chưa xác định'
    : !readingsReady
      ? null
      : (ev?.statusLabelVi || 'Chưa phát hành');
  const starsText = item.majorStarNames.join(', ') || 'Vô Chính Diệu';
  const markerTag = held ? '' : formatTuanTrietTag(item);
  const label = `${item.title} (${item.branchName}) — ${starsText}${markerTag}`;

  return (
    <span className="hub-geo-item">
      {typeof onNavigateLayer === 'function' && item.position ? (
        <button
          type="button"
          className="hub-geo-jump-chip"
          aria-label={`Mở Tầng 3 cung ${item.title} (${relationLabel})`}
          onClick={() => onNavigateLayer('chinh_tinh', item.position)}
        >
          <span>{label}</span>
          {statusLabel && (
            <span className={`hub-evidence-pill hub-evidence-pill--${statusKind}`}>
              {statusLabel}
            </span>
          )}
        </button>
      ) : (
        <span className="hub-geo-text">
          {label}
          {statusLabel && (
            <>
              {' '}
              <span className={`hub-evidence-pill hub-evidence-pill--${statusKind}`}>
                {statusLabel}
              </span>
            </>
          )}
        </span>
      )}
    </span>
  );
}

export function Layer5TamPhuongPanel({
  palacePicker,
  geometry,
  menhThanCucModel,
  palaceEvidenceByFnId = null,
  readingsStatus = 'idle',
  calendarUncertain = false,
  chartWideUncertain = false,
  onNavigateLayer = null,
}) {
  if (!geometry) return null;
  const readingsReady = readingsStatus === 'available' && !calendarUncertain && !chartWideUncertain;
  const linkProps = {
    held: menhThanCucModel.held,
    palaceEvidenceByFnId,
    readingsReady,
    calendarUncertain,
    chartWideUncertain,
    onNavigateLayer,
  };
  const relatedMarked = [
    ...(geometry.xungChieu?.tuanTriet?.hasMarker ? [`Xung chiếu ${geometry.xungChieu.title} (${geometry.xungChieu.branchName})${formatTuanTrietTag(geometry.xungChieu)}`] : []),
    ...geometry.tamHop.filter((it) => it.tuanTriet?.hasMarker).map((it) => `Tam hợp ${it.title} (${it.branchName})${formatTuanTrietTag(it)}`),
    ...(geometry.nhiHop?.tuanTriet?.hasMarker ? [`Nhị hợp ${geometry.nhiHop.title} (${geometry.nhiHop.branchName})${formatTuanTrietTag(geometry.nhiHop)}`] : []),
  ];

  return (
    <div className="hub-layer-content">
      {palacePicker}
      <p className="hub-lead">
        Hình học hội chiếu của cung <strong>{geometry.self.title}</strong> ({geometry.self.branchName}): tam hợp, xung chiếu, nhị giáp, nhị hợp địa chi, Nhất Lục 1–6 và Khí số vị 1–9, kèm trạng thái chứng cứ đã phát hành và dấu hiệu Tuần / Triệt ở mức cấu trúc.
      </p>
      <dl className="hub-facts-grid">
        <div>
          <dt>Bản cung</dt>
          <dd>
            <div className="hub-geo-list">
              <GeometryPalaceLink item={geometry.self} relationLabel="Bản cung" {...linkProps} />
            </div>
          </dd>
        </div>
        <div>
          <dt>Xung chiếu (đối cung)</dt>
          <dd>
            <div className="hub-geo-list">
              <GeometryPalaceLink item={geometry.xungChieu} relationLabel="Xung chiếu" {...linkProps} />
            </div>
          </dd>
        </div>
        <div>
          <dt>Tam hợp (2 cung chiếu)</dt>
          <dd>
            <div className="hub-geo-list">
              {geometry.tamHop.map((item) => (
                <GeometryPalaceLink key={item.position} item={item} relationLabel="Tam hợp" {...linkProps} />
              ))}
            </div>
          </dd>
        </div>
        <div>
          <dt>Nhị giáp (2 cung kề)</dt>
          <dd>
            <div className="hub-geo-list">
              {geometry.giap.map((item) => (
                <GeometryPalaceLink key={item.position} item={item} relationLabel="Nhị giáp" {...linkProps} />
              ))}
            </div>
          </dd>
        </div>
        <div>
          <dt>Nhị hợp (Lục hợp địa chi)</dt>
          <dd>
            <div className="hub-geo-list">
              <GeometryPalaceLink item={geometry.nhiHop} relationLabel="Nhị hợp" {...linkProps} />
            </div>
            <p className="hub-muted">{geometry.nhiHopNoteVi}</p>
          </dd>
        </div>
        <div>
          <dt>Nhất Lục 1–6 (Nhất Lục cộng tông)</dt>
          <dd>
            <div className="hub-geo-list">
              <span className="hub-geo-dir-label">Chiều đi ({geometry.self.title} →):</span>
              <GeometryPalaceLink item={geometry.nhatLuc16} relationLabel="Nhất Lục 1–6 chiều đi" {...linkProps} />
              {geometry.nhatLuc16Incoming && (
                <>
                  <span className="hub-geo-dir-label">Chiều đến (→ {geometry.self.title}):</span>
                  <GeometryPalaceLink item={geometry.nhatLuc16Incoming} relationLabel="Nhất Lục 1–6 chiều đến" {...linkProps} />
                </>
              )}
            </div>
            <p className="hub-muted">{geometry.nhatLucNoteVi}</p>
          </dd>
        </div>
        <div>
          <dt>Khí số vị 1–9</dt>
          <dd>
            <div className="hub-geo-list">
              <span className="hub-geo-dir-label">Chiều đi ({geometry.self.title} →):</span>
              <GeometryPalaceLink item={geometry.khiSoVi19} relationLabel="Khí số vị 1–9 chiều đi" {...linkProps} />
              {geometry.khiSoVi19Incoming && (
                <>
                  <span className="hub-geo-dir-label">Chiều đến (→ {geometry.self.title}):</span>
                  <GeometryPalaceLink item={geometry.khiSoVi19Incoming} relationLabel="Khí số vị 1–9 chiều đến" {...linkProps} />
                </>
              )}
            </div>
            <p className="hub-muted">{geometry.khiSoViNoteVi}</p>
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
          Sao hội chiếu ở Tam hợp, Xung chiếu, Nhất Lục 1–6 hoặc Khí số vị 1–9 chỉ mang ý nghĩa quan hệ hình học; không gộp thành sao tọa thủ tại bản cung và không cộng trừ cát hung.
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
