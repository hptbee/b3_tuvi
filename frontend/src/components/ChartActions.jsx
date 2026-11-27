import { downloadChartJson } from '../chartExport';

export default function ChartActions({ chartData }) {
  return (
    <div className="chart-actions">
      <h2 id="chart-actions-heading" tabIndex={-1}>In hoặc tải lá số</h2>
      <button type="button" className="secondary-button" onClick={() => window.print()}>In lá số</button>
      <button type="button" className="secondary-button" onClick={() => downloadChartJson(chartData)}>Tải JSON</button>
      <p>Bản in và file JSON là lá số vừa lập. Không kèm luận giải đã duyệt.</p>
      <p>Trong hộp thoại in của trình duyệt, chọn giấy A4 hoặc lưu PDF. Phần chi tiết sao có thể tiếp tục ở các trang sau.</p>
    </div>
  );
}
