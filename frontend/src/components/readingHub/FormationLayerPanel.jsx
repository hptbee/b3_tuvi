import { palaceTitle } from '../../tuvi/chartModel.js';
import { certaintyLabel, gradeLabel } from '../../tuvi/formationModel.js';
import { FORMATION_LIFECYCLE_BADGES, palaceByFunctionId } from '../../tuvi/readingLayers.js';
import { sourceProfileText } from '../../tuvi/vocabulary.js';
import ReleasedV3Readings from '../ReleasedV3Readings';
import { EpistemicBadge, FormationLifecycleBadges, ReadingsFetchState } from './hubPrimitives.jsx';

export function Layer7CachCucPanel({
  chart,
  formationModel,
  formationsStatus,
  readingsStatus,
  calendarUncertain,
  chartReadings,
  onNavigateAnchor,
}) {
  const readingsReady = readingsStatus === 'available' && !calendarUncertain;
  const readingsLoading = readingsStatus === 'loading';
  const readingsUnavailable = readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error';
  const structuralHeading = !readingsReady || formationModel.structuralMatches.some((m) => m.interpretationReleased)
    ? `Cách cục nhận diện cấu trúc (${formationsStatus === 'ready' ? formationModel.structuralMatches.length : '…'})`
    : `Cách cục nhận diện cấu trúc (chưa phát hành luận giải) (${formationsStatus === 'ready' ? formationModel.structuralMatches.length : '…'})`;

  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        Tách biệt rõ cách cục đã phát hành lời luận (hiển thị song song cùng đơn tinh, không triệt tiêu cát hung) và cách cục mới chỉ nhận diện cấu trúc sao trên lá số.
      </p>
      {calendarUncertain ? (
        <p className="hub-neutral-box" role="status">
          Ranh giới ngày âm lịch chưa chắc chắn nên hệ thống giữ trạng thái chưa xác định cho lời luận cách cục đã phát hành.
        </p>
      ) : (readingsLoading || readingsUnavailable) ? (
        <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
      ) : formationModel.releasedPeers.length > 0 ? (
        <div className="hub-released-formations">
          <h4 className="hub-section-heading">Cách cục có luận giải đã phát hành ({formationModel.releasedPeers.length})</h4>
          {formationModel.releasedPeers.map((entry, idx) => {
            const peerPalace = palaceByFunctionId(chart, entry.palaceId);
            const matchedStruct = entry.formationId !== null
              ? formationModel.structuralMatches.find((m) => m.formationId === entry.formationId) || null
              : null;
            const peerAnchorId = matchedStruct?.anchorPalaceId && chart.palaces[matchedStruct.anchorPalaceId]
              ? matchedStruct.anchorPalaceId
              : peerPalace?.id ?? null;
            return (
              <div key={`${entry.palaceId}:${entry.item?.formationName || entry.starId}:${idx}`} className="hub-formation-peer-block">
                <div className="hub-inline-meta">
                  <FormationLifecycleBadges lifecycle={entry.lifecycle} />
                  <EpistemicBadge badgeId="source_conditional" />
                  <span className="hub-formation-peer-pill">Cách cục song song</span>
                  {typeof onNavigateAnchor === 'function' && peerAnchorId && chart.palaces[peerAnchorId] && (
                    <button
                      type="button"
                      className="secondary-button hub-jump-btn"
                      aria-label={`Mở cung ${palaceTitle(chart.palaces[peerAnchorId])} trên lá số${entry.item?.formationName ? ` — ${entry.item.formationName}` : ''}`}
                      onClick={() => onNavigateAnchor(peerAnchorId, matchedStruct?.id ?? null)}
                    >
                      Mở cung {palaceTitle(chart.palaces[peerAnchorId])} trên lá số
                    </button>
                  )}
                </div>
                <ReleasedV3Readings
                  interpretations={[entry.item]}
                  starName={entry.starName}
                  palaceName={entry.palaceName}
                  headingLevel={5}
                />
                {(entry.lifecycle.activeAxes?.length > 0 || entry.lifecycle.heldAxes?.length > 0) && (
                  <details className="hub-details hub-formation-evidence">
                    <summary>Điều kiện &amp; đối chứng vòng đời 4 trục</summary>
                    <ul className="hub-list">
                      {entry.lifecycle.activeAxes.map((ax) => (
                        <li key={ax.axis} className="hub-list-row">
                          <span className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>{ax.badge.label}</span>
                          <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                        </li>
                      ))}
                      {(entry.lifecycle.heldAxes || []).map((ax) => (
                        <li key={`held-${ax.axis}`} className="hub-list-row">
                          <span className="hub-lifecycle-badge hub-lifecycle--unresolved">{ax.shortPillVi}</span>
                          <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="hub-neutral-box" role="status">
          Chưa có lời luận cách cục đã phát hành áp dụng trên lá số này.
        </p>
      )}

      <h4>{structuralHeading}</h4>
      {formationsStatus === 'loading' ? (
        <p className="hub-neutral-box" role="status">Đang đối chiếu cách cục cấu trúc…</p>
      ) : formationsStatus !== 'ready' ? (
        <p className="hub-neutral-box" role="alert">
          Thông tin cách cục cấu trúc tạm chưa có sẵn. Dùng nút tải lại ở phần cách cục bên dưới lá số.
        </p>
      ) : formationModel.structuralMatches.length > 0 ? (
        <ul className="hub-list">
          {formationModel.structuralMatches.map((item) => {
            const palaceTextList = item.palaceIds
              .map((pid) => (chart.palaces[pid] ? `${palaceTitle(chart.palaces[pid])} (${chart.palaces[pid].branchName || pid})` : `vị trí ${pid}`));
            const itemBadgeId = !readingsReady
              ? (calendarUncertain || readingsUnavailable ? 'unresolved' : 'structural_analysis')
              : (item.interpretationReleased ? 'source_conditional' : 'structural_analysis');
            const itemFooterNote = calendarUncertain
              ? 'Ranh giới ngày âm lịch chưa chắc chắn nên chưa thể xác định trạng thái phát hành lời luận cho cách cục này.'
              : readingsLoading
                ? 'Đang tải trạng thái phát hành lời luận — tạm thời chỉ hiển thị đối chiếu cấu trúc sao.'
                : readingsUnavailable
                  ? 'Chưa tải được trạng thái phát hành lời luận cho lá số này — phần này chỉ hiển thị đối chiếu cấu trúc sao.'
                  : readingsStatus === 'idle'
                    ? 'Chưa tải dữ liệu phát hành lời luận — phần này chỉ hiển thị đối chiếu cấu trúc sao.'
                    : item.interpretationReleased
                      ? 'Cách cục này đã có lời luận song song phát hành ở mục phía trên; phần này chỉ ghi nhận đối chiếu cấu trúc kỹ thuật.'
                      : 'Chỉ ghi nhận đối chiếu cấu trúc sao — chưa phát hành lời luận cho cách cục này.';
            const structAnchorId = (item.anchorPalaceId && chart.palaces[item.anchorPalaceId])
              ? item.anchorPalaceId
              : (item.palaceIds?.find((pid) => Boolean(chart.palaces[pid])) ?? null);
            return (
              <li key={item.id} className="hub-list-row hub-list-row--stacked">
                <div className="hub-inline-meta">
                  <span><strong>{item.name}</strong></span>
                  <FormationLifecycleBadges lifecycle={item.lifecycle} />
                  <EpistemicBadge badgeId={itemBadgeId} />
                  {readingsReady && item.interpretationReleased && (
                    <span className="hub-formation-peer-pill">Đã có lời luận song song phía trên</span>
                  )}
                  {typeof onNavigateAnchor === 'function' && structAnchorId && chart.palaces[structAnchorId] && (
                    <button
                      type="button"
                      className="secondary-button hub-jump-btn"
                      aria-label={`Mở cung ${palaceTitle(chart.palaces[structAnchorId])} trên lá số — ${item.name}`}
                      onClick={() => onNavigateAnchor(structAnchorId, item.id)}
                    >
                      Mở cung {palaceTitle(chart.palaces[structAnchorId])} trên lá số
                    </button>
                  )}
                </div>
                <details key={`ev:${item.id}`} className="hub-details hub-formation-evidence">
                  <summary>Điều kiện &amp; đối chứng cấu trúc ({item.name})</summary>
                  <div className="hub-formation-evidence-body">
                    {palaceTextList.length > 0 && (
                      <p><strong>Cung tham gia:</strong> {palaceTextList.join(', ')}</p>
                    )}
                    {item.placements?.length > 0 && (
                      <p>
                        <strong>Sao cấu thành:</strong>{' '}
                        {item.placements.map((pl) => pl.star).join(', ')}
                      </p>
                    )}
                    {(item.sourceProfile || item.formulaVersion) && (
                      <p>
                        <strong>Hồ sơ nguồn:</strong> {sourceProfileText(item.sourceProfile)}
                        {item.formulaVersion ? ` · phiên bản công thức ${item.formulaVersion}` : ''}
                      </p>
                    )}
                    {item.gradeStatus && (
                      <p><strong>Phân hạng cấu trúc:</strong> {gradeLabel(item.gradeStatus)}</p>
                    )}
                    {item.certainty && (
                      <p><strong>Độ chắc chắn đối chiếu:</strong> {certaintyLabel(item.certainty)}</p>
                    )}
                    {(item.lifecycle.activeAxes?.length > 0 || item.lifecycle.heldAxes?.length > 0) ? (
                      <ul className="hub-list">
                        {item.lifecycle.activeAxes.map((ax) => (
                          <li key={ax.axis} className="hub-list-row">
                            <span className={`hub-lifecycle-badge hub-lifecycle--${ax.badge.tone}`}>{ax.badge.label}</span>
                            <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                          </li>
                        ))}
                        {(item.lifecycle.heldAxes || []).map((ax) => (
                          <li key={`held-${ax.axis}`} className="hub-list-row">
                            <span className="hub-lifecycle-badge hub-lifecycle--unresolved">{ax.shortPillVi}</span>
                            <span><strong>{ax.statusLabelVi}</strong> — {ax.noteVi}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="hub-muted">Chưa có dữ liệu chi tiết 4 trục Thành–Phá–Biến–Cứu Giải từ nguồn cho tổ hợp này.</p>
                    )}
                    <p className="hub-muted">{itemFooterNote}</p>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="hub-muted">Chưa ghi nhận tổ hợp cấu trúc khớp trong bộ công thức đang hỗ trợ.</p>
      )}

      <details className="hub-details">
        <summary>Thang trạng thái Thành Cách – Phá Cách – Biến Cách – Cứu Giải</summary>
        <ul className="hub-list">
          {Object.values(FORMATION_LIFECYCLE_BADGES).map((state) => (
            <li key={state.id} className="hub-list-row">
              <span className={`hub-lifecycle-badge hub-lifecycle--${state.tone}`}>{state.label}</span>
              <span>
                {state.id === 'thanh_cach' && 'Đủ điều kiện cấu trúc và nguồn theo nguyên văn.'}
                {state.id === 'pha_cach' && 'Có yếu tố phá cách theo nguồn; luôn hiển thị song song không triệt tiêu.'}
                {state.id === 'bien_cach' && 'Biến đổi dạng thức khi gặp tổ hợp phụ trợ có căn cứ nguồn.'}
                {state.id === 'cuu_giai' && 'Có yếu tố cứu giải đồng hiện cùng phá cách, không cộng trừ điểm.'}
                {state.id === 'unresolved' && 'Chưa đủ căn cứ nguồn để xác định trạng thái thành, phá, biến hay cứu giải.'}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
