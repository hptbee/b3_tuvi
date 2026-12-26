import { useEffect, useRef } from 'react';
import { BIRTH_RANGE_TEXT } from '../tuvi/birthInput';

const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];

export default function BirthForm({ input, onChange, onSubmit, onReset, loading, validationError, invalidField, legacyDefaults, notice, comparisonLink }) {
  const errorRef = useRef(null);
  const firstField = useRef(null);
  useEffect(() => { if (validationError) errorRef.current?.focus(); }, [validationError]);
  const change = (key, value) => onChange({ ...input, [key]: value });
  const fieldError = key => validationError?.field === key || invalidField === key;
  const describedBy = (hint, field) => `${hint}${validationError?.field === field ? ' birth-validation' : ''}`;
  return <section className="form-container tuvi-birth-form" aria-labelledby="form-heading">
    <div className="section-kicker">BẮT ĐẦU TỪ BẠN</div>
    <h2 id="form-heading">Lập lá số của bạn</h2>
    <p id="birth-date-hint" className="form-description">Nhập ngày sinh dương lịch và giờ sinh để xem lá số.</p>
    {legacyDefaults && <p className="birth-defaults-note">Liên kết chưa ghi đủ giờ sinh hoặc giới tính. Đang hiển thị lựa chọn mặc định trong biểu mẫu; hãy kiểm tra và chỉnh lại trước khi sử dụng lá số.</p>}
    <form onSubmit={onSubmit} className="tuviform" noValidate>
      {validationError && <p className="birth-validation" id="birth-validation" role="alert" tabIndex={-1} ref={errorRef}>{validationError.message}</p>}
      <fieldset className="date-fields"><legend>Ngày sinh dương lịch</legend>
        {[['day', 'Ngày', 'Ngày dương', 1, 31], ['month', 'Tháng', 'Tháng dương', 1, 12], ['year', 'Năm', 'Năm dương', 1960, 2199]].map(([key, label, placeholder, min, max]) =>
          <label key={key}>{label}<input ref={key === 'day' ? firstField : undefined} type="number" inputMode="numeric" aria-describedby={describedBy('birth-date-hint', key)} aria-invalid={fieldError(key) || undefined} min={min} max={max} required placeholder={placeholder} value={input[key]} onChange={e => change(key, e.target.value === '' ? '' : Number(e.target.value))} /></label>)}
      </fieldset>
      <div className="form-pair"><label>Giờ sinh
        <select required aria-describedby={describedBy('birth-hour-hint', 'hour')} aria-invalid={fieldError('hour') || undefined} value={input.hour} onChange={e => change('hour', e.target.value === '' ? '' : Number(e.target.value))}><option value="">Chưa chọn giờ sinh</option>{Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, '0')}:00 – {BRANCHES[Math.floor((h + 1) / 2) % 12]}</option>)}</select>
      </label><label>Giới tính
        <select required aria-describedby={describedBy('birth-gender-hint', 'gender')} aria-invalid={fieldError('gender') || undefined} value={input.gender} onChange={e => change('gender', e.target.value === '' ? '' : Number(e.target.value))}><option value="">Chưa chọn</option><option value="1">Nam</option><option value="-1">Nữ</option></select>
      </label></div>
      <p id="birth-hour-hint" className="field-hint">Chọn giờ sinh theo giờ Việt Nam (UTC+7); nếu sinh ở múi giờ khác, hãy quy đổi ngày và giờ dương lịch sang UTC+7 trước khi nhập.</p>
      {input.hour === 23 && (
        <p className="field-hint">Lưu ý giờ Tý muộn (23:00–23:59): hệ thống dùng cùng nhãn Tý và giữ nguyên ngày dương lịch đã nhập; các phần nhạy cảm với ranh giới ngày/giờ có thể được tạm giữ.</p>
      )}
      {comparisonLink && <p className="field-hint">{comparisonLink}</p>}
      <p id="birth-gender-hint" className="field-hint">Chọn Nam hoặc Nữ theo quy tắc lập lá số hiện có.</p>
    <div className="birth-calendar-mode" aria-labelledby="birth-calendar-heading">
      <h3 id="birth-calendar-heading">Lịch nhập: Dương lịch</h3>
      <p>{BIRTH_RANGE_TEXT}</p>
      <details><summary>Tôi chỉ biết ngày âm lịch hoặc tháng nhuận?</summary><p>Hiện chỉ nhận ngày dương lịch. Chưa hỗ trợ nhập ngày âm lịch hay chọn tháng nhuận; không tự đổi các số bạn nhập sang một lịch khác. Hãy xác nhận ngày dương lịch trước khi lập lá số. Ngày âm lịch trên kết quả do máy chủ chuyển đổi.</p></details>
      <details><summary>Quy ước lịch và giờ sinh</summary><p className="field-hint">Lịch âm trên kết quả theo quy ước sản phẩm B3 tại UTC+7 cho toàn bộ phạm vi hỗ trợ. Mức độ chắc chắn do máy chủ cung cấp khi có; quy ước này không xác nhận múi giờ lịch sử của từng địa phương. Chọn giờ đồng hồ 00–23; chưa nhận phút sinh hoặc múi giờ khác. 23:00 và 00:00 cùng nhãn Tí; giữ đúng ngày dương lịch đã nhập. Với tháng nhuận âm lịch, ngày 1–14 giữ tháng gốc, ngày 16–30 tính theo tháng kế tiếp và ngày 15 được tạm giữ tại các phân tích nhạy cảm với ranh giới.</p></details>
    </div>
      <label>Họ và tên <span className="optional">(không bắt buộc)</span>
        <input autoComplete="name" maxLength={100} placeholder="Họ Tên" value={input.name} aria-invalid={fieldError('name') || undefined} aria-describedby={validationError?.field === 'name' ? 'birth-validation' : undefined} onChange={e => change('name', e.target.value)} />
      </label>
      <div className="birth-form-actions"><button className="primary-button" type="submit" disabled={loading}>{loading ? 'Đang lập lá số…' : 'Lập Lá Số'} <span aria-hidden="true">→</span></button>
        <button className="secondary-button" type="button" onClick={() => { onReset(); firstField.current?.focus(); }}>Xóa bản nhập</button></div>
      {notice && <p className="field-hint" role="status">{notice}</p>}
      <p className="privacy-note">Ngày giờ sinh không được lưu vào cơ sở dữ liệu. Đường dẫn chia sẻ sẽ chứa thông tin bạn nhập.</p>
    </form>
  </section>;
}
