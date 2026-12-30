import { palaceTitle } from '../../tuvi/chartModel.js';
import { majorStarsOf } from '../../tuvi/readingLayers.js';
import { HELD_VALUE_VI } from './hubHelpers.js';
import { EpistemicBadge, TuanTrietMarkerPills } from './hubPrimitives.jsx';

export function Layer1LaSoPanel({
  calendarUncertain,
  menhPalace,
  thanPalace,
  cucLabel,
  amDuongLabel,
  layer1TuHoaAttribution,
  palaceCount,
}) {
  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        Bàn lá số 12 cung là điểm neo gốc cho mọi tầng đọc. Chọn bất kỳ sao hoặc cung nào trên lá số để đối chiếu chi tiết.
      </p>
      {calendarUncertain && (
        <p className="hub-uncertainty-guard" role="status">
          Ranh giới ngày âm lịch chưa chắc chắn — các tầng diễn giải nguyên cục và vận hạn giữ trạng thái chưa xác định.
        </p>
      )}
      <dl className="hub-facts-grid">
        <div>
          <dt>Cung Mệnh</dt>
          <dd>{menhPalace ? `${palaceTitle(menhPalace)} (${menhPalace.branchName || `vị trí ${menhPalace.id}`})` : 'Chưa xác định'}</dd>
        </div>
        <div>
          <dt>Cung Thân</dt>
          <dd>{thanPalace ? `${palaceTitle(thanPalace)} (${thanPalace.branchName || `vị trí ${thanPalace.id}`})` : 'Chưa xác định'}</dd>
        </div>
        <div>
          <dt>Cục &amp; Âm Dương</dt>
          <dd>{cucLabel} · {amDuongLabel}</dd>
        </div>
        <div>
          <dt>Trạng thái lịch</dt>
          <dd>{calendarUncertain ? 'Gần ranh giới âm lịch — cần lưu ý độ chắc chắn' : 'Đã tính theo quy ước giờ Việt Nam'}</dd>
        </div>
      </dl>
      {calendarUncertain || layer1TuHoaAttribution.uncertainCalendar ? (
        <p className="hub-neutral-box" role="status">
          {layer1TuHoaAttribution.uncertainCalendar
            ? layer1TuHoaAttribution.noticeVi
            : 'Chưa xác định thiên can năm sinh hay phân bổ Tứ Hóa trên lá số do ranh giới lịch hoặc giờ sinh chưa chắc chắn.'}
        </p>
      ) : layer1TuHoaAttribution.available && layer1TuHoaAttribution.hasDisputedSlots ? (
        <section className="hub-neutral-box" aria-label="Lưu ý bảng Tứ Hóa trên lá số">
          <div className="hub-inline-meta">
            <strong>Lưu ý bảng Tứ Hóa trên lá số (Can {layer1TuHoaAttribution.stemName})</strong>
            <EpistemicBadge badgeId={layer1TuHoaAttribution.badgeId} />
          </div>
          <p>{layer1TuHoaAttribution.noticeVi}</p>
          <ul className="hub-list">
            {layer1TuHoaAttribution.disputedSlots.map((slot) => (
              <li key={slot.slotId} className="hub-list-row">
                <span>
                  <strong>{slot.slotLabel} (Can {slot.stemName}):</strong>{' '}
                  bảng an sao mặc định an vào <strong>{slot.defaultCarrier}</strong> · {slot.sourceNoteVi}
                </span>
                <EpistemicBadge badgeId={slot.badgeId} />
              </li>
            ))}
          </ul>
        </section>
      ) : layer1TuHoaAttribution.available ? (
        <p className="hub-muted">{layer1TuHoaAttribution.noticeVi}</p>
      ) : null}
      <details className="hub-details">
        <summary>Phạm vi dữ liệu lá số 12 cung</summary>
        <p>
          Lá số hiện có {palaceCount} cung từ máy chủ. Toàn bộ phân tích cấu trúc ở các tầng sau chỉ đọc từ vị trí sao nguyên cục, không thay đổi sao tọa thủ và không chấm điểm tổng lá số.
        </p>
      </details>
    </div>
  );
}

export function Layer2MenhThanCucPanel({ menhThanCucModel, menhPalace, thanPalace, onNavigateLayer = null }) {
  return (
    <div className="hub-layer-content">
      <p className="hub-lead">
        Khung nguyên cục gồm cung Mệnh, lớp phủ cung Thân, Cục, Bản mệnh (Nạp Âm), Âm Dương, Mệnh Chủ và Thân Chủ. Hệ thống không áp đặt mốc cứng 30 tuổi chuyển từ Mệnh sang Thân.
      </p>
      {menhThanCucModel.held ? (
        <>
          <p className="hub-uncertainty-guard" role="status">
            {menhThanCucModel.holdNoticeVi}
          </p>
          <dl className="hub-facts-grid">
            <div>
              <dt>Chính tinh tại Mệnh</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Vị trí lớp phủ Thân</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Cục &amp; Bản mệnh (Nạp Âm)</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Quan hệ Mệnh – Cục</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Âm Dương &amp; Thuận / Nghịch lý</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Can Chi năm sinh</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Mệnh Chủ (thuộc tính cấp lá số)</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
            <div>
              <dt>Thân Chủ (thuộc tính cấp lá số)</dt>
              <dd>{HELD_VALUE_VI}</dd>
            </div>
          </dl>
        </>
      ) : (
        <dl className="hub-facts-grid">
          <div>
            <dt>Chính tinh tại Mệnh</dt>
            <dd>
              <div className="hub-inline-meta">
                <span>{menhPalace ? (majorStarsOf(menhPalace).map((s) => s.name).join(', ') || 'Vô Chính Diệu') : 'Chưa xác định'}</span>
                <TuanTrietMarkerPills tuanTriet={menhThanCucModel.menhTuanTriet} />
                {typeof onNavigateLayer === 'function' && menhPalace?.id && (
                  <button
                    type="button"
                    className="secondary-button hub-jump-btn"
                    onClick={() => onNavigateLayer('chinh_tinh', menhPalace.id)}
                  >
                    Đọc cung Mệnh (Tầng 3)
                  </button>
                )}
              </div>
            </dd>
          </div>
          <div>
            <dt>Vị trí lớp phủ Thân</dt>
            <dd>
              <div className="hub-inline-meta">
                <span>
                  {thanPalace
                    ? `Thân cư ${palaceTitle(thanPalace)} (${thanPalace.branchName || `vị trí ${thanPalace.id}`})${thanPalace.isMenh ? ' — Mệnh Thân đồng cung' : ' — lớp phủ, không phải cung thứ 13'}`
                    : 'Chưa xác định'}
                </span>
                <TuanTrietMarkerPills tuanTriet={menhThanCucModel.thanTuanTriet} />
                {typeof onNavigateLayer === 'function' && thanPalace?.id && (
                  <button
                    type="button"
                    className="secondary-button hub-jump-btn"
                    onClick={() => onNavigateLayer('chinh_tinh', thanPalace.id)}
                  >
                    {thanPalace.isMenh
                      ? 'Đọc Mệnh–Thân đồng cung (Tầng 3)'
                      : `Đọc Thân cư ${palaceTitle(thanPalace)} (Tầng 3)`}
                  </button>
                )}
              </div>
            </dd>
          </div>
          <div>
            <dt>Cục &amp; Bản mệnh (Nạp Âm)</dt>
            <dd>{menhThanCucModel.cucLabel || 'Chưa xác định'} · {menhThanCucModel.banMenh || 'Chưa xác định'}</dd>
          </div>
          <div>
            <dt>Quan hệ Mệnh – Cục</dt>
            <dd>
              <strong>{menhThanCucModel.menhCucRelation || 'Chưa xác định'}</strong>
              <p className="hub-muted">{menhThanCucModel.menhCucNoteVi}</p>
            </dd>
          </div>
          <div>
            <dt>Âm Dương &amp; Thuận / Nghịch lý</dt>
            <dd>
              <strong>
                {menhThanCucModel.amDuongLabel || 'Chưa xác định'}
                {menhThanCucModel.thuanLyLabel ? ` · ${menhThanCucModel.thuanLyLabel}` : ''}
              </strong>
              <p className="hub-muted">{menhThanCucModel.amDuongNoteVi}</p>
            </dd>
          </div>
          <div>
            <dt>Can Chi năm sinh</dt>
            <dd>{menhThanCucModel.canChiYear || 'Chưa xác định'}</dd>
          </div>
          <div>
            <dt>Mệnh Chủ (thuộc tính cấp lá số)</dt>
            <dd>
              <strong>{menhThanCucModel.chuMenh || 'Chưa xác định'}</strong>
              <p className="hub-muted">{menhThanCucModel.chuAttributeScopeVi}.</p>
              {menhThanCucModel.chuMenhHasSchoolVariant && menhThanCucModel.chuMenhVariantNoteVi && (
                <p className="hub-muted">{menhThanCucModel.chuMenhVariantNoteVi}</p>
              )}
            </dd>
          </div>
          <div>
            <dt>Thân Chủ (thuộc tính cấp lá số)</dt>
            <dd>
              <strong>{menhThanCucModel.chuThan || 'Chưa xác định'}</strong>
              <p className="hub-muted">{menhThanCucModel.chuAttributeScopeVi} theo địa chi năm sinh.</p>
            </dd>
          </div>
        </dl>
      )}
      <details className="hub-details">
        <summary>Lưu ý giữa các trường phái về mốc tuổi Mệnh – Thân</summary>
        <p>
          Quan niệm dân gian thường nhắc mốc 30 tuổi chuyển trọng tâm sang cung Thân, nhưng các tài liệu cổ điển không thống nhất một ngưỡng tuổi cứng. Hệ thống giữ Mệnh và lớp phủ Thân song song, không cắt ngang theo tuổi 30 và không chọn một phái duy nhất làm mặc định.
        </p>
      </details>
    </div>
  );
}
