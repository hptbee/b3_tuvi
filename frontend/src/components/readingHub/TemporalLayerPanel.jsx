import { YEAR_BRANCHES } from '../structuredAnalysisContract.js';
import { EpistemicBadge } from './hubPrimitives.jsx';

export function Layer10DaiVanLuuNienPanel({
  baseId,
  temporalModel,
  viewYearInput,
  nominalAgeInput,
  viewYearBranch,
  hasTemporalOverride,
  onUpdateTemporalPick,
  onResetTemporalPick,
}) {
  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        Hiển thị vị trí tính toán cho Lưu Thái Tuế và đối chiếu song song hai quy ước Đại Vận mà không chọn phái thắng, không đưa ra dự đoán sự kiện hay ngày giờ cụ thể.
      </p>

      <div
        className={temporalModel.calendarUncertainty.hasUncertainty ? 'hub-uncertainty-guard' : 'hub-baseline-note'}
        role={temporalModel.calendarUncertainty.hasUncertainty ? 'status' : undefined}
      >
        <EpistemicBadge badgeId={temporalModel.calendarUncertainty.hasUncertainty ? 'unresolved' : 'structural_analysis'} />
        <span>
          <strong>Kiểm tra ranh giới lịch &amp; giờ sinh:</strong> {temporalModel.calendarUncertainty.noticeVi}
        </span>
      </div>

      {temporalModel.calendarUncertainty.boundaryDisclosures?.length > 0 && (
        <ul className="hub-list" aria-label="Cảnh báo ranh giới lịch âm và múi giờ">
          {temporalModel.calendarUncertainty.boundaryDisclosures.map((item) => (
            <li key={item.id} className="hub-list-row">
              <span><strong>{item.titleVi}:</strong> {item.noticeVi}</span>
              <EpistemicBadge badgeId="unresolved" />
            </li>
          ))}
        </ul>
      )}

      <h4>Phân biệt phạm vi các tầng vận hạn</h4>
      <ul className="hub-period-status-grid">
        {temporalModel.periodStatusLabels.map((row) => (
          <li key={row.id} className="hub-period-status-item">
            <div className="hub-inline-meta">
              <strong>{row.name}</strong>
              <EpistemicBadge badgeId={row.badgeId} />
            </div>
            <span>{row.statusLabel}</span>
          </li>
        ))}
      </ul>

      <div className="hub-layer-controls">
        <label className="hub-control-label" htmlFor={`${baseId}-view-year`}>
          Năm dương lịch cần xem
          <input
            id={`${baseId}-view-year`}
            type="text"
            inputMode="numeric"
            maxLength={8}
            placeholder="1960–2199"
            value={viewYearInput}
            aria-invalid={temporalModel.solarYearContext.invalidViewYearInput ? 'true' : undefined}
            aria-describedby={temporalModel.solarYearContext.invalidViewYearInput ? `${baseId}-view-year-error` : undefined}
            onChange={(e) => onUpdateTemporalPick({ viewYear: e.target.value })}
          />
        </label>
        <label className="hub-control-label" htmlFor={`${baseId}-nominal-age`}>
          Tuổi mụ đối chiếu Đại Vận
          <input
            id={`${baseId}-nominal-age`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="1–150"
            value={nominalAgeInput}
            aria-invalid={temporalModel.ageLookup.status === 'INVALID_AGE' ? 'true' : undefined}
            aria-describedby={temporalModel.ageLookup.status === 'INVALID_AGE' ? `${baseId}-nominal-age-error` : undefined}
            onChange={(e) => onUpdateTemporalPick({ nominalAge: e.target.value })}
          />
        </label>
        <label className="hub-control-label" htmlFor={`${baseId}-year-branch`}>
          Địa chi năm xem (Lưu Thái Tuế)
          <select
            id={`${baseId}-year-branch`}
            value={viewYearBranch}
            onChange={(e) => onUpdateTemporalPick({ branch: e.target.value })}
          >
            <option value="">
              {!temporalModel.calendarUncertainty.hasUncertainty && temporalModel.solarYearContext.derivedBranch
                ? `Tự suy từ năm xem (${temporalModel.solarYearContext.derivedBranch})`
                : 'Chưa chọn chi năm xem'}
            </option>
            {YEAR_BRANCHES.map((branch) => (
              <option key={branch} value={branch}>{branch}</option>
            ))}
          </select>
        </label>
        {hasTemporalOverride && (
          <button
            type="button"
            className="secondary-button"
            onClick={onResetTemporalPick}
          >
            Đặt lại đối chiếu năm / tuổi
          </button>
        )}
      </div>
      <p className="hub-muted">{temporalModel.solarYearContext.preTetNoteVi}</p>
      {temporalModel.solarYearContext.invalidViewYearInput && (
        <p id={`${baseId}-view-year-error`} className="hub-neutral-box">
          Năm dương lịch cần xem không hợp lệ (cần số nguyên từ 1960 đến 2199).
        </p>
      )}
      {temporalModel.solarYearContext.branchOverridden && (
        <p className="hub-muted">
          Đang dùng địa chi tự chọn ({viewYearBranch}) thay cho địa chi suy từ năm dương lịch ({temporalModel.solarYearContext.derivedBranch}).
        </p>
      )}
      {temporalModel.ageLookup.status !== 'HELD_UNCERTAIN' && temporalModel.ageLookup.noticeVi && (
        <p
          id={temporalModel.ageLookup.status === 'INVALID_AGE' ? `${baseId}-nominal-age-error` : undefined}
          className="hub-neutral-box"
        >
          {temporalModel.ageLookup.noticeVi}
        </p>
      )}
      {temporalModel.calendarUncertainty.hasUncertainty ? (
        <p className="hub-muted" role="status">
          Tọa độ Lưu Thái Tuế đang tạm giữ do dữ kiện lịch âm hoặc giờ sinh bất định.
        </p>
      ) : temporalModel.luuThaiTue ? (
        <p className="hub-highlight-line" role="status">
          <strong>Lưu Thái Tuế ({temporalModel.luuThaiTue.branch}):</strong> cung <strong>{temporalModel.luuThaiTue.palaceTitle}</strong> — {temporalModel.luuThaiTue.note}
        </p>
      ) : (
        <p className="hub-muted">Chọn địa chi năm xem hoặc nhập năm dương lịch để đối chiếu tọa độ Lưu Thái Tuế trên 12 cung.</p>
      )}

      <h4>Đối chiếu song song quy ước Đại Vận (không chọn một phái thắng)</h4>
      {temporalModel.daiVanParallel.held ? (
        <p className="hub-muted" role="status">
          {temporalModel.daiVanParallel.holdNoticeVi}
        </p>
      ) : (
        <>
          <div className="hub-two-regime-grid">
            <article className="hub-card">
              <h5>DV-1 — Quy ước cổ điển (Toàn Thư, ứng viên chưa phê duyệt làm chuẩn duy nhất)</h5>
              <EpistemicBadge badgeId="school_specific" />
              <p>{temporalModel.daiVanParallel.classicalLabel}.</p>
            </article>
            <article className="hub-card">
              <h5>DV-4 — Quy ước đối chiếu hiện đại (ứng viên chưa phê duyệt làm chuẩn duy nhất)</h5>
              <EpistemicBadge badgeId="school_specific" />
              <p>{temporalModel.daiVanParallel.modernLabel}.</p>
            </article>
          </div>
          {temporalModel.daiVanParallel.direction === null ? (
            <p className="hub-neutral-box">{temporalModel.daiVanParallel.directionNoticeVi}</p>
          ) : (
            <>
              <p className="hub-muted">{temporalModel.daiVanParallel.directionNoticeVi}</p>
              <div className="hub-table-wrap">
                <table>
                  <caption>
                    Bảng đối chiếu 12 đại vận song song DV-1 (cổ điển Toàn Thư) và DV-4 (hiện đại) — chưa phê duyệt làm chuẩn duy nhất
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Đại vận</th>
                      <th scope="col">Khoảng tuổi mụ</th>
                      <th scope="col">DV-1 cổ điển (khởi cung kế cận)</th>
                      <th scope="col">DV-4 hiện đại (khởi cung Mệnh)</th>
                      <th scope="col">Trạng thái đối chiếu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {temporalModel.daiVanParallel.comparisonRows.map((row) => (
                      <tr
                        key={row.periodIndex}
                        className={row.isActive ? 'is-active' : undefined}
                        aria-current={row.isActive ? 'true' : undefined}
                      >
                        <th scope="row">Đại vận {row.periodIndex + 1}</th>
                        <td>{row.ageRange} tuổi</td>
                        <td>{row.dv1Classical.title} ({row.dv1Classical.branchName})</td>
                        <td>{row.dv4Modern.title} ({row.dv4Modern.branchName})</td>
                        <td>{row.isActive ? 'Đang đối chiếu' : 'Chưa phê duyệt'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      <h4>Tiểu Vận — giữ trạng thái chưa mở</h4>
      <article className="hub-card hub-hold-card">
        <div className="hub-inline-meta">
          <strong>{temporalModel.tieuVan.label}</strong>
          <EpistemicBadge badgeId={temporalModel.tieuVan.badgeId} />
        </div>
        <p>{temporalModel.tieuVan.schoolDivergenceNoticeVi}</p>
      </article>

      <h4>Hạng mục vận hạn giữ trạng thái chưa mở</h4>
      <ul className="hub-list">
        {temporalModel.heldItems.map((item) => (
          <li key={item.name} className="hub-list-row">
            <span><strong>{item.name}:</strong> {item.status}</span>
            <EpistemicBadge badgeId="unresolved" />
          </li>
        ))}
      </ul>

      {temporalModel.daiVanParallel.decades.length > 0 && (
        <details className="hub-details">
          <summary>Bảng nhãn 12 Đại Vận trên lá số máy chủ (mốc khởi tại Mệnh; quy ước cổ điển Toàn Thư khởi tại cung kế cận)</summary>
          {!temporalModel.daiVanParallel.held && temporalModel.daiVanParallel.direction === null && (
            <p className="hub-neutral-box">{temporalModel.daiVanParallel.directionNoticeVi}</p>
          )}
          <ul className="hub-decades-grid">
            {temporalModel.daiVanParallel.decades.map((d) => (
              <li key={d.position}>
                <strong>{d.ageRange} tuổi (mốc Mệnh):</strong> {d.title} ({d.branchName})
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
