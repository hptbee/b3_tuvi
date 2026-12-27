import { EpistemicBadge } from './hubPrimitives.jsx';

export function Layer8TuHoaPhiTinhPanel({ tuHoaSummary, schoolView, activeSchool }) {
  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        {tuHoaSummary.uncertainCalendar
          ? tuHoaSummary.leadNoticeVi
          : schoolView === 'bac_phai'
            ? <>Tứ Hóa nguyên cục theo thiên can năm sinh {tuHoaSummary.stemName ? <strong>{tuHoaSummary.stemName}</strong> : 'chưa xác định'}, kèm tóm tắt đồ thị Phi Tinh 12 cung / 48 cung-cạnh chỉ ở mức hình học.</>
            : <>Tứ Hóa nguyên cục theo thiên can năm sinh {tuHoaSummary.stemName ? <strong>{tuHoaSummary.stemName}</strong> : 'chưa xác định'} (chỉ cấu trúc hình học; chưa phát hành luận giải Tứ Hóa).</>}
      </p>
      {tuHoaSummary.available ? (
        <>
          <h4>Tứ Hóa nguyên cục — chỉ cấu trúc (Can {tuHoaSummary.stemName})</h4>
          {tuHoaSummary.natalSlots.some((s) => !s.unanimous) && (
            <p className="hub-muted">
              Các vị trí còn dị biệt giữa các trường phái (Can Mậu, Canh, Tân, Nhâm, Quý) được giữ nguyên trạng thái Chưa xác định và không chọn phe thắng.
            </p>
          )}
          <ul className="hub-list">
            {tuHoaSummary.natalSlots.map((slot) => (
              <li key={slot.slotId} className="hub-list-row">
                <span>
                  <strong>{slot.slotLabel}</strong>:{' '}
                  {slot.unanimous
                    ? `${slot.carrierName} — cung ${slot.palaceTitle}${slot.branchName ? ` (${slot.branchName})` : ''}`
                    : 'Chưa xác định'}
                </span>
                <EpistemicBadge badgeId={slot.badgeId} />
                <span className="hub-muted">{slot.proseStatusVi}</span>
              </li>
            ))}
          </ul>

          {schoolView === 'bac_phai' ? (
            <>
              <h4>Đồ thị Phi Tinh &amp; bảng Khâm Thiên — Bắc Phái (chỉ cấu trúc hình học, không mở lời luận)</h4>
              <dl className="hub-facts-grid">
                <div>
                  <dt>Quy mô đồ thị</dt>
                  <dd>{tuHoaSummary.topology.nodeCount} cung (nút) · {tuHoaSummary.topology.edgeCount} cung-cạnh Tứ Hóa</dd>
                </div>
                <div>
                  <dt>Trạng thái cung-cạnh Phi Tinh</dt>
                  <dd>
                    {tuHoaSummary.topology.resolvedEdges}/{tuHoaSummary.topology.edgeCount} cung-cạnh đồng thuận
                    {tuHoaSummary.topology.unresolvedEdges > 0
                      ? ` · ${tuHoaSummary.topology.unresolvedEdges}/${tuHoaSummary.topology.edgeCount} giữ trạng thái Chưa xác định (dị bản thiên can)`
                      : ''}
                  </dd>
                </div>
                <div>
                  <dt>Tự hóa hình học (chỉ tính trên cung-cạnh đồng thuận)</dt>
                  <dd>Ly tâm: {tuHoaSummary.topology.lyTamCount} · Hướng tâm: {tuHoaSummary.topology.huongTamCount}</dd>
                </div>
                <div>
                  <dt>Độ phủ bảng Khâm Thiên</dt>
                  <dd>{tuHoaSummary.khamThienAttestedSlots}/{tuHoaSummary.khamThienTotalSlots} ô có ghi nhận tư liệu Khâm Thiên; {tuHoaSummary.khamThienUnresolvedSlots}/{tuHoaSummary.khamThienTotalSlots} ô giữ trạng thái chưa phân giải</dd>
                </div>
                <div>
                  <dt>Tứ Hóa vận hạn</dt>
                  <dd>Chưa mở (chỉ áp dụng Tứ Hóa nguyên cục)</dd>
                </div>
              </dl>
            </>
          ) : (
            <div className="hub-neutral-box" role="status">
              <p><strong>Đồ thị Phi Tinh &amp; bảng Khâm Thiên không hiển thị trong góc nhìn {activeSchool.shortLabel}.</strong></p>
              <p className="hub-muted">
                Đồ thị Phi Tinh 12 cung / 48 cung-cạnh và bảng Khâm Thiên thuộc hệ quy chiếu Bắc Phái Phi Tinh; chuyển bộ chọn trường phái sang “Bắc Phái Phi Tinh (cấu trúc)” để xem phần cấu trúc này.
              </p>
            </div>
          )}
        </>
      ) : (
        <p className="hub-neutral-box" role="status">
          {tuHoaSummary.noticeVi}
        </p>
      )}

      <details className="hub-details">
        <summary>Trạng thái phát hành 4 Tứ Hóa (chỉ cấu trúc, chưa có luận giải)</summary>
        <ul className="hub-list">
          {tuHoaSummary.structuralSlots.map((slot) => (
            <li key={slot.id} className="hub-list-row">
              <span><strong>{slot.name}</strong>: {slot.statusVi}</span>
              <EpistemicBadge badgeId="structural_analysis" />
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

export function Layer9LaiNhanCungPanel({ laiNhan, schoolView }) {
  return (
    <div className="hub-layer-content">
      {!laiNhan.projected ? (
        <div className="hub-neutral-box" role="status">
          <p><strong>{laiNhan.noticeVi}</strong></p>
          <p>{laiNhan.detailVi}</p>
          {schoolView !== 'bac_phai' && (
            <p className="hub-muted">
              Để xem tọa độ cấu trúc Lai Nhân Cung (không kèm lời luận), hãy chuyển bộ chọn trường phái phía trên sang “Bắc Phái Phi Tinh (cấu trúc)”.
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="hub-lead">
            Tọa độ cấu trúc Lai Nhân Cung thuộc góc nhìn <strong>Bắc Phái Phi Tinh</strong> (chỉ quét từ Dần đến Hợi, loại trừ Tý và Sửu; không kèm lời luận).
          </p>
          <dl className="hub-facts-grid">
            <div>
              <dt>Cung Lai Nhân</dt>
              <dd><strong>{laiNhan.palaceTitle}</strong> ({laiNhan.branchName}) — trùng can {laiNhan.stemName}</dd>
            </div>
            <div>
              <dt>Quan hệ 1–6 (Nhất Lục cộng tông)</dt>
              <dd>{laiNhan.nhatLucPartnerLabel || 'Chưa xác định'}</dd>
            </div>
            <div>
              <dt>Quan hệ 1–9 (Khí số vị)</dt>
              <dd>{laiNhan.khiSoViPartnerLabel || 'Chưa xác định'}</dd>
            </div>
            <div>
              <dt>Phạm vi hiển thị</dt>
              <dd>Chỉ đánh dấu cấu trúc — chưa phát hành lời luận</dd>
            </div>
          </dl>
          <details className="hub-details">
            <summary>Nguyên tắc tách biệt trường phái</summary>
            <p>
              Lai Nhân Cung chỉ hiển thị khi người dùng chủ động chọn góc nhìn Bắc Phái. Khi quay về Nam Phái Toàn Thư hoặc Trung Châu, tọa độ này ẩn hoàn toàn để tránh trộn lẫn học thuật.
            </p>
          </details>
        </>
      )}
    </div>
  );
}
