import { EpistemicBadge, ReadingsFetchState } from './hubPrimitives.jsx';

export function Layer11TongHopPanel({
  controlledSummary,
  calendarUncertain,
  chartWideUncertain = false,
  readingsStatus,
  formationsStatus,
  chartReadings,
  onNavigateLayer,
}) {
  const effectiveChartWideUncertain = Boolean(chartWideUncertain || controlledSummary.chartWideUncertain);
  const canShowCounts = controlledSummary.readingsReady
    && readingsStatus === 'available'
    && !calendarUncertain
    && !effectiveChartWideUncertain;
  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        Bản tóm tắt cấu trúc toàn lá số theo nguyên tắc truy vết minh bạch: giữ song song cát và hung, không cộng trừ điểm số và không tạo lời luận tổng hợp tự do.
      </p>

      <div className="hub-two-regime-grid">
        <article className="hub-card">
          <h4>Vô Chính Diệu (phạm vi hẹp cung Tử Tức &amp; giữ khóa Mệnh)</h4>
          <EpistemicBadge badgeId={controlledSummary.vcdStatus.d5Status === 'UNRESOLVED' ? 'unresolved' : 'structural_analysis'} />
          <p>
            {!controlledSummary.vcdStatus.tuTucIsVcd
              ? 'Cung Tử tức có chính tinh tọa thủ nguyên cục. Quy tắc mượn sao phổ quát cho các cung Vô Chính Diệu khác vẫn giữ trạng thái chưa xác định.'
              : controlledSummary.vcdStatus.d5Reason === 'R_SECTION_OCCUPIED'
                ? `Cung Tử tức hiện không có chính tinh, nhưng đang có sao thuộc tập 31 sao xét cung trống (${controlledSummary.vcdStatus.rSectionStarNames.join(', ')}) nên không kích hoạt ngữ cảnh mượn sao đối cung. Sao đối cung chỉ tham chiếu hình học và không làm đổi sao tọa thủ.`
                : controlledSummary.vcdStatus.d5Reason === 'TUAN_TRIET_UNCERTAINTY'
                  ? 'Cung Tử tức hiện không có sao trong tập 31 sao xét cung trống, nhưng có Tuần hoặc Triệt tại bản cung hoặc đối cung nên hệ thống giữ trạng thái chưa xác định và không kích hoạt ngữ cảnh mượn sao.'
                  : controlledSummary.vcdStatus.d5Status === 'BORROWING_CONTEXT_ONLY'
                    ? `Cung Tử tức hiện trống cả 31 sao xét cung trống và không gặp Tuần/Triệt hai đầu trục (đối cung có: ${controlledSummary.vcdStatus.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao đối cung chỉ tham chiếu hình học, không làm thay đổi sao tọa thủ nguyên cục và không đưa ra dự đoán số con.`
                    : `Cung Tử tức hiện Vô Chính Diệu (đối cung có: ${controlledSummary.vcdStatus.tuTucOppositeMajors.join(', ') || 'chưa có chính tinh'}). Sao mượn đối cung chỉ tham chiếu, không làm thay đổi sao tọa thủ nguyên cục.`}
          </p>
          {controlledSummary.vcdStatus.menhIsVcd && (
            <p className="hub-muted">
              Cung Mệnh hiện Vô Chính Diệu (đối cung Thiên di: {controlledSummary.vcdStatus.menhOppositeMajors.join(', ') || 'chưa có chính tinh'}). Quy tắc mượn sao cho cung Mệnh chưa mở; sao đối cung chỉ tham chiếu hình học và không đổi sao tọa thủ tại Mệnh.
            </p>
          )}
        </article>

        <article className="hub-card">
          <h4>Truy vết diễn giải đã phát hành</h4>
          <EpistemicBadge badgeId="unresolved" />
          {calendarUncertain ? (
            <p className="hub-neutral-box" role="status">
              Ranh giới ngày âm lịch chưa chắc chắn — tạm giữ thống kê diễn giải đã phát hành ở trạng thái chưa xác định.
            </p>
          ) : effectiveChartWideUncertain ? (
            <p className="hub-neutral-box" role="status">
              Chưa đủ dữ liệu chắc chắn để đánh giá diễn giải đã phát hành cho toàn lá số.
            </p>
          ) : (readingsStatus === 'loading' || readingsStatus === 'invalid_response' || readingsStatus === 'unavailable' || readingsStatus === 'error') ? (
            <ReadingsFetchState status={readingsStatus} retry={chartReadings?.retry} />
          ) : (readingsStatus === 'idle' || !canShowCounts) ? (
            <p className="hub-neutral-box" role="status">
              Chọn hoặc lập lá số để tải thống kê diễn giải đã phát hành.
            </p>
          ) : (
            <>
              <p>
                Hiện có <strong>{controlledSummary.traceableSummary.uniqueCitedUnitCount ?? controlledSummary.traceableSummary.releasedUnitCount}</strong> mục diễn giải duy nhất trên <strong>{controlledSummary.traceableSummary.releasedPalaceCount}</strong> cung (Cát: {controlledSummary.traceableSummary.favourableCount} · Hung: {controlledSummary.traceableSummary.unfavourableCount} · Trung tính/Hỗn hợp: {controlledSummary.traceableSummary.mixedOrNeutralCount}). Không cộng trừ cát hung, không chấm điểm số, và chưa phát hành lời luận tổng hợp toàn lá số.
              </p>
              {controlledSummary.evidenceOverlapSummary?.sharedPalaceMap?.length > 0 && (
                <p className="hub-muted">
                  <strong>Đối chiếu chéo không đếm lặp:</strong> Một số cung ({controlledSummary.evidenceOverlapSummary.sharedPalaceMap.map((s) => s.palaceLabel).join(', ')}) xuất hiện ở nhiều nhóm chủ đề (tổng lượt tham chiếu qua các chủ đề nguyên cục: {controlledSummary.evidenceOverlapSummary.totalThemeUnitReferences}, tương ứng {controlledSummary.evidenceOverlapSummary.uniqueCitedUnitCount} mục duy nhất trên toàn lá số).
                </p>
              )}
              <dl className="hub-counts-grid">
                <div>
                  <dt>Chính tinh</dt>
                  <dd>{controlledSummary.coverageBreakdown.major.total} ({controlledSummary.coverageBreakdown.major.explicit} sách cổ · {controlledSummary.coverageBreakdown.major.derived} suy dẫn)</dd>
                </div>
                <div>
                  <dt>Phụ tinh</dt>
                  <dd>{controlledSummary.coverageBreakdown.supporting.total} ({controlledSummary.coverageBreakdown.supporting.explicit} sách cổ · {controlledSummary.coverageBreakdown.supporting.derived} suy dẫn)</dd>
                </div>
                <div>
                  <dt>Sách cổ / điều kiện</dt>
                  <dd>{controlledSummary.knowledgeCounts.explicitCount}</dd>
                </div>
                <div>
                  <dt>Suy dẫn có kiểm soát</dt>
                  <dd>{controlledSummary.knowledgeCounts.derivedCount}</dd>
                </div>
                <div>
                  <dt>Cách cục đã phát hành</dt>
                  <dd>{controlledSummary.knowledgeCounts.releasedFormationCount}</dd>
                </div>
                <div>
                  <dt>Cách cục cấu trúc</dt>
                  <dd>{formationsStatus === 'ready' ? controlledSummary.knowledgeCounts.structuralFormationCount : '…'}</dd>
                </div>
                <div>
                  <dt>Cung có diễn giải</dt>
                  <dd>{controlledSummary.knowledgeCounts.palacesWithReadingsCount}/12</dd>
                </div>
              </dl>
              {(controlledSummary.provenanceSummary.attributions.length > 0 || controlledSummary.provenanceSummary.notes.length > 0) && (
                <div className="hub-provenance-summary">
                  <p className="hub-muted">
                    <strong>Nguồn trích dẫn:</strong>{' '}
                    {controlledSummary.provenanceSummary.attributions.slice(0, 4).join(' · ')}
                    {controlledSummary.provenanceSummary.attributions.length > 4
                      ? ` (+${controlledSummary.provenanceSummary.attributions.length - 4} nguồn khác)`
                      : ''}
                  </p>
                  {controlledSummary.provenanceSummary.notes[0] && (
                    <p className="hub-muted">{controlledSummary.provenanceSummary.notes[0]}</p>
                  )}
                </div>
              )}
            </>
          )}
        </article>
      </div>

      <h4>Hình học 6+1 trục chuẩn</h4>
      <ul className="hub-axes-grid">
        {controlledSummary.axes.map((axis) => (
          <li key={axis.id} className="hub-axis-item">
            <strong>{axis.label}</strong>
            <span>
              {axis.palaceA ? `${axis.palaceA.majors.join(', ') || 'VCD'}` : '—'}
              {' ⇄ '}
              {axis.palaceB ? `${axis.palaceB.majors.join(', ') || 'VCD'}` : '—'}
            </span>
          </li>
        ))}
        {controlledSummary.standaloneTatAchAxis && (
          <li className="hub-axis-item">
            <strong>{controlledSummary.standaloneTatAchAxis.label}</strong>
            <span>
              {controlledSummary.standaloneTatAchAxis.palaceA
                ? `${controlledSummary.standaloneTatAchAxis.palaceA.majors.join(', ') || 'VCD'}`
                : '—'}
              {' · đối cung Phụ mẫu: '}
              {controlledSummary.standaloneTatAchAxis.palaceB
                ? `${controlledSummary.standaloneTatAchAxis.palaceB.majors.join(', ') || 'VCD'}`
                : '—'}
            </span>
          </li>
        )}
        {controlledSummary.thanOverlay && (
          <li className="hub-axis-item hub-axis-item--than">
            <strong>+1 Lớp phủ Thân</strong>
            <span>
              Thân cư {controlledSummary.thanOverlay.title}
              {controlledSummary.thanOverlay.branchName ? ` (${controlledSummary.thanOverlay.branchName})` : ''}
              {' — không phải cung thứ 13'}
            </span>
            {controlledSummary.analyticalOverlay?.schoolDivergenceNoteVi && (
              <span className="hub-muted">{controlledSummary.analyticalOverlay.schoolDivergenceNoteVi}</span>
            )}
          </li>
        )}
      </ul>

      {controlledSummary.crossPalaceStructuralLinks && (
        <section className="hub-cross-links-section" aria-label="Liên hệ hình học Nhất Lục 1–6 và Khí số vị 1–9">
          <h4>Liên hệ hình học Nhất Lục 1–6 &amp; Khí số vị 1–9</h4>
          <p className="hub-muted">{controlledSummary.crossPalaceStructuralLinks.noteVi}</p>
          <ul className="hub-axes-grid">
            {[
              ...controlledSummary.crossPalaceStructuralLinks.nhatLuc16Pairs,
              ...controlledSummary.crossPalaceStructuralLinks.khiSoVi19Pairs,
            ].map((pair) => (
              <li key={pair.id} className="hub-axis-item">
                <strong>{pair.relationTagVi}: {pair.from.title} → {pair.to.title}</strong>
                <span>
                  {pair.from.majors.join(', ') || 'VCD'}
                  {' → '}
                  {pair.to.majors.join(', ') || 'VCD'}
                </span>
                <div className="hub-inline-actions">
                  {pair.from.palacePos && (
                    <button
                      type="button"
                      className="secondary-button hub-jump-btn"
                      onClick={() => onNavigateLayer('chinh_tinh', pair.from.palacePos)}
                    >
                      Mở {pair.from.title} ({pair.relationTagVi})
                    </button>
                  )}
                  {pair.to.palacePos && (
                    <button
                      type="button"
                      className="secondary-button hub-jump-btn"
                      onClick={() => onNavigateLayer('chinh_tinh', pair.to.palacePos)}
                    >
                      Mở {pair.to.title} ({pair.relationTagVi})
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {controlledSummary.journeys && (
        <section className="hub-journeys-section" aria-label="Hành trình đối chiếu từng cung">
          <h4>6 hành trình đối chiếu chéo cung có căn cứ (không kéo nhận định, không chấm điểm)</h4>
          {(controlledSummary.journeys.crossPalaceList || [controlledSummary.journeys.menhTaiQuan, controlledSummary.journeys.phuTheFamily])
            .filter(Boolean)
            .map((journey) => (
              <div key={journey.id} className="hub-journey-block">
                <div className="hub-theme-head">
                  <h5>{journey.titleVi}</h5>
                  {Array.isArray(journey.geometryTagsVi) && journey.geometryTagsVi.length > 0 && (
                    <div className="hub-inline-meta">
                      {journey.geometryTagsVi.map((tag) => (
                        <span key={tag} className="hub-school-pill">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
                <p className="hub-muted">{journey.noteVi}</p>
                {journey.nonCertaintyBoundaryNoticeVi && (
                  <p className="hub-muted"><strong>Lưu ý giới hạn:</strong> {journey.nonCertaintyBoundaryNoticeVi}</p>
                )}
                {canShowCounts && Array.isArray(journey.matchedReleasedFormations) && (
                  <div className="hub-journey-formations">
                    {journey.matchedReleasedFormations.length > 0 ? (
                      <div className="hub-inline-meta">
                        <strong>Cách cục đã phát hành trên trục này:</strong>
                        {journey.matchedReleasedFormations.map((f) => (
                          <span key={f.key} className="hub-formation-peer-pill">
                            {f.name} ({f.palaceLabel})
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="hub-muted">Chưa có cách cục đã phát hành khớp trực tiếp trên 4 cung Mệnh – Tài – Quan – Di.</span>
                    )}
                    {journey.targetFormationLayerId && (
                      <button
                        type="button"
                        className="secondary-button hub-jump-btn"
                        onClick={() => onNavigateLayer(journey.targetFormationLayerId, null)}
                      >
                        Mở Tầng 7: Cách cục
                      </button>
                    )}
                  </div>
                )}
                <div className="hub-journey-grid">
                  {journey.palaces.map((card) => {
                    const isPrimaryTptcJourney = journey.id === 'menh_tai_quan_thien_di';
                    const buttonLabel = isPrimaryTptcJourney
                      ? `Xem cung ${card.title}`
                      : `Xem cung ${card.title} (${journey.titleVi.replace(/^Hành trình\s+/u, '')})`;
                    return (
                      <article key={`${journey.id}:${card.functionId}`} className="hub-card hub-journey-card">
                        <div className="hub-theme-head">
                          <strong>
                            Cung {card.title}
                            {card.branchName ? ` (${card.branchName})` : ''}
                          </strong>
                          {card.roleLabelVi && <span className="hub-muted">{card.roleLabelVi}</span>}
                        </div>
                        <p>
                          <strong>Chính tinh:</strong> {card.majors.length ? card.majors.join(', ') : 'Vô Chính Diệu'}
                        </p>
                        {card.catTinh.length > 0 && (
                          <p className="hub-muted"><strong>Cát tinh bản cung:</strong> {card.catTinh.join(', ')}</p>
                        )}
                        {card.satTinh.length > 0 && (
                          <p className="hub-muted"><strong>Sát tinh bản cung:</strong> {card.satTinh.join(', ')}</p>
                        )}
                        {card.tuanTriet.length > 0 && (
                          <p className="hub-muted"><strong>Tuần / Triệt:</strong> {card.tuanTriet.join(' · ')}</p>
                        )}
                        {card.unanimousTuHoa.length > 0 && (
                          <p className="hub-muted"><strong>Tứ Hóa đồng thuận:</strong> {card.unanimousTuHoa.join(', ')}</p>
                        )}
                        {canShowCounts && card.releasedStats && (
                          <p className="hub-muted">
                            <strong>Phân loại chứng cứ:</strong>{' '}
                            {card.releasedStats.explicitCount} sách cổ · {card.releasedStats.derivedCount} suy dẫn
                            {' · '}
                            Cát: {card.releasedStats.favourableCount} · Hung: {card.releasedStats.unfavourableCount}
                            {card.releasedStats.mixedOrNeutralCount > 0 ? ` · Trung tính/Hỗn hợp: ${card.releasedStats.mixedOrNeutralCount}` : ''}
                          </p>
                        )}
                        {canShowCounts && card.evidenceStateLabelVi && (
                          <p className="hub-muted"><strong>Trạng thái chứng cứ:</strong> {card.evidenceStateLabelVi}</p>
                        )}
                        <button
                          type="button"
                          className="secondary-button hub-jump-btn"
                          disabled={!card.palacePos}
                          aria-label={buttonLabel}
                          onClick={() => card.palacePos && onNavigateLayer(card.targetLayerId, card.palacePos)}
                        >
                          Xem cung {card.title}
                        </button>
                      </article>
                    );
                  })}
                </div>
                {journey.oppositeStructuralLink && (
                  <p className="hub-muted hub-journey-opposite-link">
                    <strong>Đối cung cấu trúc:</strong>{' '}
                    Cung {journey.oppositeStructuralLink.title}
                    {journey.oppositeStructuralLink.branchName ? ` (${journey.oppositeStructuralLink.branchName})` : ''}
                    {' — '}
                    {journey.oppositeStructuralLink.majors.length
                      ? journey.oppositeStructuralLink.majors.join(', ')
                      : 'Vô Chính Diệu'}
                    {canShowCounts && journey.oppositeStructuralLink.evidenceStateLabelVi
                      ? ` · ${journey.oppositeStructuralLink.evidenceStateLabelVi}`
                      : ''}
                    {journey.oppositeStructuralLink.palacePos && (
                      <>
                        {' '}
                        <button
                          type="button"
                          className="secondary-button hub-jump-btn"
                          aria-label={`Xem đối cung ${journey.oppositeStructuralLink.title} (${journey.titleVi.replace(/^Hành trình\s+/u, '')})`}
                          onClick={() => onNavigateLayer(journey.oppositeStructuralLink.targetLayerId, journey.oppositeStructuralLink.palacePos)}
                        >
                          Xem cung {journey.oppositeStructuralLink.title}
                        </button>
                      </>
                    )}
                  </p>
                )}
              </div>
            ))}
          {controlledSummary.journeys.phuTheFamily && (
            <details className="hub-details">
              <summary>{controlledSummary.journeys.phuTheFamily.titleVi}</summary>
              <p className="hub-muted">{controlledSummary.journeys.phuTheFamily.noteVi}</p>
              <div className="hub-journey-grid">
                {controlledSummary.journeys.phuTheFamily.palaces.map((card) => (
                  <article key={`family:${card.functionId}`} className="hub-card hub-journey-card">
                    <div className="hub-theme-head">
                      <strong>
                        Cung {card.title}
                        {card.branchName ? ` (${card.branchName})` : ''}
                      </strong>
                      {card.roleLabelVi && <span className="hub-muted">{card.roleLabelVi}</span>}
                    </div>
                    <p>
                      <strong>Chính tinh:</strong> {card.majors.length ? card.majors.join(', ') : 'Vô Chính Diệu'}
                    </p>
                    {canShowCounts && card.evidenceStateLabelVi && (
                      <p className="hub-muted"><strong>Trạng thái chứng cứ:</strong> {card.evidenceStateLabelVi}</p>
                    )}
                    <button
                      type="button"
                      className="secondary-button hub-jump-btn"
                      disabled={!card.palacePos}
                      aria-label={`Xem cung ${card.title} (Nhóm 4 cung Gia đạo)`}
                      onClick={() => card.palacePos && onNavigateLayer(card.targetLayerId, card.palacePos)}
                    >
                      Xem cung {card.title}
                    </button>
                  </article>
                ))}
              </div>
            </details>
          )}
        </section>
      )}

      <h4>7 nhóm chủ đề đối chiếu toàn lá số</h4>
      <div className="hub-themes-grid">
        {controlledSummary.thematicBuckets.map((bucket) => {
          const isTemporalTheme = bucket.timingScope === 'TEMPORAL_BOUNDARY_ONLY';
          const themeBadgeId = bucket.epistemicBadgeId || (
            calendarUncertain || effectiveChartWideUncertain
              ? 'unresolved'
              : bucket.hasReleasedEvidence
                ? 'source_conditional'
                : !bucket.readingsReady && (readingsStatus === 'error' || readingsStatus === 'unavailable' || readingsStatus === 'invalid_response')
                  ? 'unresolved'
                  : 'structural_analysis'
          );
          const showThemeCounts = !isTemporalTheme && canShowCounts && bucket.readingsReady && Boolean(bucket.epistemicCounts);
          return (
            <article key={bucket.id} className="hub-card hub-theme-card">
              <div className="hub-theme-head">
                <h5>{bucket.title}</h5>
                <EpistemicBadge badgeId={themeBadgeId} />
              </div>
              <p className="hub-muted">
                <strong>Phạm vi:</strong>{' '}
                {isTemporalTheme
                  ? 'Ranh giới vận hạn (tách biệt với nhận định nguyên cục)'
                  : 'Cấu trúc nguyên cục'}
              </p>
              {showThemeCounts && (
                <p className="hub-theme-counts" aria-label={`Phân loại chứng cứ của ${bucket.title}`}>
                  <span>Cát: <strong>{bucket.epistemicCounts.favourable}</strong></span>
                  {' · '}
                  <span>Hung: <strong>{bucket.epistemicCounts.unfavourable}</strong></span>
                  {' · '}
                  <span>Trung tính/Hỗn hợp: <strong>{bucket.epistemicCounts.mixedOrNeutral}</strong></span>
                  {' · '}
                  <span>Chưa xác định: <strong>{bucket.epistemicCounts.notEvaluable}</strong></span>
                </p>
              )}
              {isTemporalTheme && bucket.temporalBoundaryStatus && (
                <p className="hub-theme-temporal-status" aria-label="Trạng thái ranh giới vận hạn">
                  <strong>Lưu Thái Tuế:</strong> {bucket.temporalBoundaryStatus.luuThaiTueLabelVi}
                  {' · '}
                  <strong>Đại Vận:</strong> {bucket.temporalBoundaryStatus.daiVanLabelVi}
                  {bucket.temporalBoundaryStatus.viewOnlyTemporalHold
                    ? ' · Đang tạm giữ riêng theo thời điểm xem (Chủ đề 1–6 nguyên cục giữ nguyên).'
                    : ''}
                </p>
              )}
              <ul className="hub-theme-facts">
                {bucket.groundedFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
              {bucket.overlapNoticeVi && (
                <p className="hub-muted">
                  <strong>Ghi chú trùng cung:</strong> {bucket.overlapNoticeVi}
                </p>
              )}
              <p className="hub-muted">
                <strong>Nguồn căn cứ:</strong> {bucket.evidenceSources.join(' · ')}
              </p>
              <p className="hub-muted">
                <strong>Giới hạn &amp; phần chưa mở:</strong> {bucket.missingOrWithheldNoticeVi}
              </p>
              <div className="hub-theme-footer">
                <span className="hub-theme-guard">Không cộng trừ cát hung · Không chấm điểm số</span>
                <button
                  type="button"
                  className="secondary-button hub-theme-jump-btn"
                  disabled={!bucket.targetIsChartWide && !bucket.targetPalaceId}
                  onClick={() => (bucket.targetIsChartWide || bucket.targetPalaceId) && onNavigateLayer(bucket.targetLayerId, bucket.targetIsChartWide ? null : bucket.targetPalaceId)}
                >
                  Mở {bucket.targetLayerShortLabel}{!bucket.targetIsChartWide && bucket.targetPalaceTitle ? ` · cung ${bucket.targetPalaceTitle}` : ''}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <details className="hub-details">
        <summary>Cam kết kiểm soát tổng hợp</summary>
        <p>
          Mọi nhận định đã phát hành đều gắn với đúng sao và cung tương ứng. Các yếu tố cát và hung luôn hiển thị song song để người đọc tự đối chiếu; hệ thống không gán điểm số cuộc đời và không đưa ra kết luận y khoa, sinh sản hay tuổi thọ chắc chắn.
        </p>
      </details>
    </div>
  );
}
