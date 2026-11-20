const PART_LABELS = { day: 'Ngày', month: 'Tháng', year: 'Năm', lifePath: 'Đường đời', expression: 'Biểu đạt', soulUrge: 'Nguyên âm', personality: 'Phụ âm', birthDay: 'Ngày sinh', birthMonth: 'Tháng sinh', targetYear: 'Năm xem', targetMonth: 'Tháng xem', targetDay: 'Ngày xem', personalYear: 'Năm cá nhân', personalMonth: 'Tháng cá nhân', reducedMonth: 'Tháng đã rút gọn', reducedDay: 'Ngày đã rút gọn', reducedYear: 'Năm đã rút gọn', pinnacle1: 'Đỉnh cao 1', pinnacle2: 'Đỉnh cao 2', initials: 'Chữ cái đầu', firstToken: 'Phần tên đứng đầu', namePlusDay: 'Phần tên đã rút và ngày dương lịch' };
export default function CalculationTrace({ label, metric }) {
  // Rational Thought combines two reductions. The API returns their steps in
  // order, so place the first reduction before the addition that uses it.
  const [first, second] = metric.parts;
  let split = 0;
  if (metric.formulaId === 'first-token-plus-calendar-day-no-master-v1' && first?.label === 'firstToken' && second?.label === 'namePlusDay') {
    let current = first.total;
    while (current !== second.values[0] && split < metric.steps.length && metric.steps[split].input === current) {
      current = metric.steps[split++].output;
    }
    if (current !== second.values[0]) split = 0;
  }
  const part = (item, key) => <p key={key}>{PART_LABELS[item.label] || item.label}: {item.values.join(' + ')} = {item.total}</p>;
  const step = (item, key) => <p key={key}>{item.input} → {item.digits.join(' + ')} = {item.output}</p>;
  return <details className="num-trace"><summary>Cách tính {label}</summary>
    {split > 0 ? <>{part(first, 'first')}{metric.steps.slice(0, split).map((item, index) => step(item, `first-${index}`))}{metric.parts.slice(1).map((item, index) => part(item, `part-${index}`))}{metric.steps.slice(split).map((item, index) => step(item, `last-${index}`))}</>
      : <>{metric.parts.map(part)}{metric.steps.map(step)}</>}
    <p>{metric.keepMasters ? 'Giữ 11, 22, 33 khi xuất hiện trong quá trình rút gọn.' : 'Rút gọn về một chữ số từ 1 đến 9.'}</p>
  </details>;
}
