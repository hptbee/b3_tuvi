import { useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import ChartScroll from '../../components/ChartScroll';
import TuViChart from '../../components/TuViChart';
import { isCalendarBoundaryUncertain } from '../../tuvi/readingLayers';
import { BRANCH_NAMES, compareCharts, foldSearch, normalizeComparisonChart, PALACE_FUNCTIONS } from './structure.mjs';
import './details.css';

const UNCERTAIN_RELEASED_RESOURCE = Object.freeze({ status: 'available', availability: 'not_evaluable', palaces: Object.freeze([]) });

const TABS = [
  ['overview', 'Tổng quan'], ['anchors', 'Mệnh và Thân'], ['palaces', '12 cung'],
  ['stars', 'Vị trí sao'], ['summary', 'Điểm giống và khác'], ['charts', 'Lá số đối chiếu'],
];
const SUMMARY_LIMIT = 10;
const PALACE_LABELS = Object.fromEntries(PALACE_FUNCTIONS.map(({ id, label }) => [id, label]));
const UNKNOWN = 'Chưa có dữ liệu';
const ANCHOR_FACTS = new Set(['menhBranch', 'thanBranch', 'thanFunction', 'cuc', 'banMenh', 'menhCuc', 'amDuong', 'thuanLy']);
const hasDifference = row => row.status !== 'shared' && row.status !== 'unknown';
const STATUSES = {
  shared: 'Giống nhau', partial: 'Giống một phần', unique: 'Riêng', changed: 'Khác nhau', unknown: 'Chưa đủ dữ liệu',
};

function labelOf(value) {
  return STATUSES[value] ?? STATUSES.unknown;
}

function branchOf(id) {
  return BRANCH_NAMES[id] ?? UNKNOWN;
}

function palaceOf(id) {
  return PALACE_LABELS[id] ?? UNKNOWN;
}

function factText(id, value) {
  if (value == null) return UNKNOWN;
  if (id === 'menhBranch' || id === 'thanBranch') return branchOf(value);
  if (id === 'thanFunction') return palaceOf(value);
  if (id === 'calendarCertainty') return value === 'COMPUTED' ? 'Đã tính' : value === 'BOUNDARY_UNCERTAIN' ? 'Sát ranh giới lịch' : value === 'YEAR_UNCERTAIN' ? 'Năm âm lịch chưa chắc chắn' : UNKNOWN;
  if (id === 'isLeapMonth') return value ? 'Tháng nhuận' : 'Tháng thường';
  if (Array.isArray(value)) {
    if (!value.length) return id === 'menhMajor' ? 'Mệnh Vô Chính Diệu' : 'Không có';
    return (id === 'tuanBranches' || id === 'trietBranches' ? value.map(branchOf) : value).join(', ');
  }
  return typeof value === 'string' || typeof value === 'number' ? value : UNKNOWN;
}

function scrollable(node) {
  if (node) node.scrollIntoView?.({ block: 'nearest' });
}

function ComparisonTable({ candidates, label, firstHeading, children }) {
  return (
    <div className="bhc-table-wrap">
      <p className="bhc-table-scroll-hint">Vuốt hoặc cuộn ngang để xem thêm.</p>
      <div className="bhc-table-frame" role="region" aria-label={label} tabIndex={0}>
        <table className="bhc-table">
          <caption className="visually-hidden">{label}</caption>
          <thead><tr><th scope="col">{firstHeading}</th>{candidates.map(({ id, label: name }) => <th scope="col" key={id}>{name}</th>)}</tr></thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

function FactTable({ candidates, rows, label }) {
  if (!rows.length) return <p className="bhc-empty">Không có khác biệt đã xác nhận trong mục này.</p>;
  return <ComparisonTable candidates={candidates} label={label} firstHeading="Đặc điểm">
    {rows.map(row => <tr key={row.id}>
      <th scope="row">{row.label}<small>{labelOf(row.status)}</small></th>
      {row.values.map((value, index) => <td key={candidates[index].id}>{factText(row.id, value)}</td>)}
    </tr>)}
  </ComparisonTable>;
}

function markText(value) {
  return value === true ? 'Có' : value === false ? 'Không' : UNKNOWN;
}

function PalaceFacts({ palace, perspective }) {
  if (!palace) return <span>{UNKNOWN}</span>;
  const majors = palace.stars.filter(star => star.category === 'chinh_tinh');
  const others = palace.stars.filter(star => star.category !== 'chinh_tinh');
  return (
    <dl className="bhc-palace-facts">
      <div><dt>{perspective === 'branch' ? 'Cung' : 'Địa chi'}</dt><dd>{perspective === 'branch' ? palaceOf(palace.functionId) : branchOf(palace.branchId)}</dd></div>
      <div><dt>Chính tinh</dt><dd>{majors.map(star => star.name).join(', ') || (palace.starsKnown ? (palace.functionId === 'menh' ? 'Mệnh Vô Chính Diệu' : 'Không có') : UNKNOWN)}</dd></div>
      <div><dt>Các sao khác</dt><dd>{others.map(star => star.name).join(', ') || (palace.starsKnown ? 'Không có' : UNKNOWN)}</dd></div>
      {!palace.starsKnown && palace.stars.length > 0 && <div><dt>Danh sách sao</dt><dd>Chưa đầy đủ</dd></div>}
      <div><dt>Tuần</dt><dd>{markText(palace.isTuan)}</dd></div>
      <div><dt>Triệt</dt><dd>{markText(palace.isTriet)}</dd></div>
    </dl>
  );
}

function AnchorTable({ candidates, overview, changedOnly }) {
  const rows = overview.filter(row => ANCHOR_FACTS.has(row.id));
  const anchors = [
    { id: 'menh', label: 'Cung Mệnh', values: candidates.map(({ normalized }) => normalized.byFunction.menh ?? null) },
    { id: 'than', label: 'Cung có Thân', values: candidates.map(({ normalized }) => normalized.byBranch[normalized.facts.thanBranch] ?? null) },
  ];
  const visible = changedOnly ? rows.filter(hasDifference) : rows;
  return <>
    <FactTable candidates={candidates} rows={visible} label="Vị trí Mệnh, Thân và Cục" />
    <ComparisonTable candidates={candidates} label="Sao, Tuần và Triệt tại Mệnh và Thân" firstHeading="Cung">
      {anchors.map(row => <tr key={row.id}><th scope="row">{row.label}</th>
        {row.values.map((palace, index) => <td key={candidates[index].id}><PalaceFacts palace={palace} perspective="branch" /></td>)}
      </tr>)}
    </ComparisonTable>
  </>;
}

function PalaceTable({ candidates, comparison, changedOnly }) {
  const [perspective, setPerspective] = useState('function');
  const [palace, setPalace] = useState('');
  const [material, setMaterial] = useState(false);
  const options = perspective === 'branch' ? comparison.branches : comparison.functions;
  const shown = options.filter(row => (!palace || String(row.id) === palace) && (!(changedOnly || material) || hasDifference(row)));
  return <>
    <div className="bhc-detail-tools">
      <label>Xếp theo<select value={perspective} onChange={event => { setPerspective(event.target.value); setPalace(''); }}>
        <option value="function">Cung chức năng</option><option value="branch">Vị trí địa chi</option>
      </select></label>
      <label>{perspective === 'branch' ? 'Chọn địa chi' : 'Chọn cung'}
        <select value={palace} onChange={event => setPalace(event.target.value)}>
          <option value="">Tất cả 12 vị trí</option>{options.map(row => <option key={row.id} value={row.id}>{row.label}</option>)}
        </select>
      </label>
      <button type="button" className="bhc-detail-control" aria-pressed={material} onClick={() => { setMaterial(value => !value); setPalace(''); }}>Đến các cung có thay đổi</button>
    </div>
    {shown.length ? <ComparisonTable candidates={candidates} label="Đối chiếu 12 cung" firstHeading={perspective === 'branch' ? 'Địa chi' : 'Cung'}>
      {shown.map(row => <tr key={row.id}><th scope="row">{row.label}<small>{labelOf(row.status)}</small></th>
        {row.values.map((value, index) => <td key={candidates[index].id}><PalaceFacts palace={value} perspective={perspective} /></td>)}
      </tr>)}
    </ComparisonTable> : <p className="bhc-empty">Không có cung nào phù hợp với bộ lọc.</p>}
  </>;
}

function StarTable({ candidates, stars, changedOnly }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [filter, setFilter] = useState('');
  const [perspective, setPerspective] = useState('both');
  const needle = foldSearch(query);
  const visible = stars.filter(row => foldSearch(row.name).includes(needle)
      && (!category || row.category === category)
      && (filter !== 'common' || row.common)
      && (!(changedOnly || filter === 'changed') || row.changed));
  return <>
    <div className="bhc-detail-tools">
      <label>Tìm tên sao<input type="search" placeholder="Ví dụ: Tử Vi" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Loại sao<select value={category} onChange={event => setCategory(event.target.value)}>
        <option value="">Tất cả</option><option value="chinh_tinh">Chính tinh</option><option value="phu_tinh">Phụ tinh</option>
      </select></label>
      <label>Mức độ giống nhau<select value={filter} onChange={event => setFilter(event.target.value)}>
        <option value="">Tất cả</option><option value="changed">Sao có thay đổi</option><option value="common">Sao có ở mọi lá số</option>
      </select></label>
      <label>Vị trí hiển thị<select value={perspective} onChange={event => setPerspective(event.target.value)}>
        <option value="both">Địa chi và cung</option><option value="branch">Địa chi</option><option value="function">Cung chức năng</option>
      </select></label>
    </div>
    <p className="bhc-table-count" aria-live="polite">{visible.length} sao phù hợp</p>
    {visible.length ? <ComparisonTable candidates={candidates} label="Đối chiếu vị trí sao" firstHeading="Sao">
      {visible.map(row => <tr key={row.starId}>
        <th scope="row">{row.name}<small>{labelOf(row.status)}</small>
          {row.addedOrAbsent && <small>Chỉ có ở một số lá số</small>}
          {(row.positionChanged || row.functionChanged) && <small>{[row.positionChanged && 'Đổi địa chi', row.functionChanged && 'Đổi cung'].filter(Boolean).join(' · ')}</small>}
        </th>
        {row.values.map((placement, index) => <td key={candidates[index].id}>
          {placement ? [perspective !== 'function' && branchOf(placement.branchId), perspective !== 'branch' && palaceOf(placement.functionId)].filter(Boolean).join(' · ')
            : row.presence[index] === 'absent' ? 'Không xuất hiện' : UNKNOWN}
        </td>)}
      </tr>)}
    </ComparisonTable> : <p className="bhc-empty">Không tìm thấy sao theo bộ lọc.</p>}
  </>;
}

const WIDE = '(min-width: 1200px)';
function onWidthChange(callback) {
  const media = window.matchMedia?.(WIDE);
  media?.addEventListener('change', callback);
  return () => media?.removeEventListener('change', callback);
}
function isWide() {
  return window.matchMedia?.(WIDE).matches ?? false;
}

function ChartPanels({ candidates, onOpenChart }) {
  const [left, setLeft] = useState(candidates[0].id);
  const [right, setRight] = useState(candidates[1].id);
  const [highlight, setHighlight] = useState('');
  const [inspectorOwner, setInspectorOwner] = useState(null);
  const wide = useSyncExternalStore(onWidthChange, isWide, () => false);
  const skipId = useId();
  const first = candidates.find(candidate => candidate.id === left) ?? candidates[0];
  const second = candidates.find(candidate => candidate.id === right && candidate.id !== first.id)
    ?? candidates.find(candidate => candidate.id !== first.id);
  const shown = wide && second ? [first, second] : [first];
  return <>
    <div className="bhc-detail-tools">
      <label>{wide ? 'Lá số bên trái' : 'Lá số đang xem'}<select value={first.id} onChange={event => setLeft(event.target.value)}>
        {candidates.map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.label}</option>)}
      </select></label>
      {wide && second && <label>Lá số bên phải<select value={second.id} onChange={event => setRight(event.target.value)}>
        {candidates.filter(candidate => candidate.id !== first.id).map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.label}</option>)}
      </select></label>}
      <label>Đánh dấu cùng cung<select value={highlight} onChange={event => setHighlight(event.target.value)}>
        <option value="">Không đánh dấu</option>{PALACE_FUNCTIONS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </select></label>
    </div>
    <div className="bhc-chart-panels" data-columns={shown.length}>
    {shown.map(({ id, label, chart, birth, normalized, scenario }) => <section className="bhc-chart-panel" key={id} aria-label={label}>
      <header><h3>{label}</h3>{onOpenChart && <button type="button" className="bhc-detail-control" onClick={event => onOpenChart(id, event)}>Mở lá số riêng</button>}</header>
      {highlight && <p className="bhc-marked-palace">Cung {palaceOf(highlight)} ở {branchOf(normalized.byFunction[highlight]?.branchId)}</p>}
      <div data-compare-branch={normalized.byFunction[highlight]?.branchId ?? undefined}>
        <ChartScroll skipTargetId={skipId}>
          <TuViChart lunarInfo={chart.lunarInfo} tuviInfo={chart.tuviInfo} normalizedChart={chart.normalizedChart}
            calendar={chart.calendar} userInfo={birth}
            releasedChartResource={isCalendarBoundaryUncertain(chart) ? UNCERTAIN_RELEASED_RESOURCE : null}
            birthHourLabel={`${scenario.selectedRange ?? scenario.range} · ${label}`}
            inspectorAllowed={inspectorOwner === id} onInspectorRequest={() => setInspectorOwner(id)}
            onSelectionChange={selection => {
              const functionId = selection && normalized.byBranch[selection.palaceId]?.functionId;
              if (functionId) setHighlight(functionId);
            }} />
        </ChartScroll>
      </div>
    </section>)}
    </div>
    <p id={skipId} tabIndex={-1} className="bhc-table-count">{highlight ? 'Cung được đánh dấu theo chức năng ở từng lá số.' : 'Chọn một cung để đối chiếu vị trí ở các lá số đang xem.'}</p>
  </>;
}

export default function ComparisonDetails({ candidates, comparison: preparedComparison, changedOnly = false, onOpenChart, inactive = false }) {
  const [tab, setTab] = useState('overview');
  const baseId = useId();
  const tabsRef = useRef([]);
  const normalized = useMemo(() => candidates.map(candidate => ({
    ...candidate, normalized: candidate.normalized ?? normalizeComparisonChart(candidate.chart),
  })), [candidates]);
  const comparison = useMemo(() => preparedComparison ?? compareCharts(normalized.map(({ id, label, normalized: chart }) => ({
    id, label, chart,
  }))), [normalized, preparedComparison]);

  if (candidates.length < 2) return null;
  const sameFacts = comparison.overview.filter(row => row.status === 'shared');
  const sameStars = comparison.stars.filter(row => row.status === 'shared').length;
  const selectTab = (event, index) => {
    const offset = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const boundary = event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : -1;
    if (offset === 0 && boundary < 0) return;
    event.preventDefault();
    const next = boundary >= 0 ? boundary : (index + offset + TABS.length) % TABS.length;
    setTab(TABS[next][0]);
    tabsRef.current[next]?.focus({ preventScroll: true });
    scrollable(tabsRef.current[next]);
  };
  return (
    <section className="bhc-details" aria-label="Đối chiếu chi tiết">
      <div className="bhc-tab-list" role="tablist" aria-label="Nội dung đối chiếu">
        {TABS.map(([id, label], index) => <button type="button" role="tab" key={id} ref={node => { tabsRef.current[index] = node; }}
          id={baseId + '-tab-' + id} aria-controls={baseId + '-panel-' + id} aria-selected={id === tab}
          tabIndex={id === tab ? 0 : -1} onClick={() => setTab(id)} onKeyDown={event => selectTab(event, index)}>{label}</button>)}
      </div>
      {TABS.map(([id]) => <div key={id} role="tabpanel" id={baseId + '-panel-' + id}
        aria-labelledby={baseId + '-tab-' + id} hidden={id !== tab}>
        {id === tab && <>
          {tab === 'overview' && <FactTable candidates={candidates} label="Tổng quan cấu trúc" rows={changedOnly ? comparison.overview.filter(hasDifference) : comparison.overview} />}
          {tab === 'anchors' && <AnchorTable candidates={normalized} overview={comparison.overview} changedOnly={changedOnly} />}
          {tab === 'palaces' && <PalaceTable candidates={candidates} comparison={comparison} changedOnly={changedOnly} />}
          {tab === 'stars' && <StarTable candidates={normalized} stars={comparison.stars} changedOnly={changedOnly} />}
          {tab === 'summary' && <>
            {!changedOnly && <div className="bhc-shared-summary">
              <h3>Điểm giống nhau</h3>
              {sameFacts.length > 0 ? <p>{sameFacts.map(row => row.label).join(', ')}.</p> : <p>Chưa có đặc điểm chung đã xác nhận.</p>}
              {sameStars > 0 && <p>{sameStars} sao cùng địa chi và cung chức năng trên mọi lá số đang đối chiếu.</p>}
            </div>}
            <h3>Điểm khác nhau</h3>
            {comparison.summary.length ? <>
            <ul className="bhc-difference-list">{comparison.summary.slice(0, SUMMARY_LIMIT).map(row => <li key={row.id}>{row.text}</li>)}</ul>
            {comparison.summary.length > SUMMARY_LIMIT && <details className="bhc-more-differences">
              <summary>Xem thêm {comparison.summary.length - SUMMARY_LIMIT} khác biệt</summary>
              <ul className="bhc-difference-list">{comparison.summary.slice(SUMMARY_LIMIT).map(row => <li key={row.id}>{row.text}</li>)}</ul>
            </details>}
          </> : <p className="bhc-empty">Chưa ghi nhận khác biệt cấu trúc từ dữ liệu hiện có.</p>}
          </>}
          {tab === 'charts' && !inactive && <ChartPanels candidates={normalized} onOpenChart={onOpenChart} />}
        </>}
      </div>)}
    </section>
  );
}
