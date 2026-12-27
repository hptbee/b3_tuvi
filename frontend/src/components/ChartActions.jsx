import { downloadChartJson } from '../chartExport';

export default function ChartActions({ chartData }) {
  return (
    <div className="chart-actions">
      <h2 id="chart-actions-heading" tabIndex={-1}>In hoặc tải lá số</h2>
      <button type="button" className="secondary-button" onClick={() => window.print()}>In lá số</button>
      <button type="button" className="secondary-button" onClick={() => downloadChartJson(chartData)}>Tải JSON</button>
      <p>Bản in gồm cấu trúc lá số vừa lập và phần luận giải sách cổ đã phát hành (khi đã tải). File JSON chỉ lưu cấu trúc lá số; không kèm luận giải đã duyệt.</p>
      <p>Trong hộp thoại in của trình duyệt, chọn giấy A4 hoặc lưu PDF. Phần chi tiết sao có thể tiếp tục ở các trang sau.</p>
    </div>
  );
}
