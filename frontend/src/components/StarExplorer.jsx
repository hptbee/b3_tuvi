import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import './Explorer.css';

const PAGE_SIZE = 24;
const normalizeName = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLocaleLowerCase('vi').trim().replace(/\s+/g, ' ');
const emptyFilters = chart => ({ chart, query: '', category: '', limit: PAGE_SIZE });

// Search is presentation-only. Identity, placement, categories and facts all come
// from the same mapped chart used to render the palace grid.
function StarExplorer({ chart, selectedPalaceId = null, selectedStarKey = null, onSelect }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState(() => emptyFilters(chart));
  const results = useRef(null);
  const nextResultFocus = useRef(null);
  if (filters.chart !== chart) setFilters(emptyFilters(chart));
  const current = filters.chart === chart ? filters : emptyFilters(chart);
  const entries = useMemo(() => Object.values(chart?.palaces || {}).flatMap(palace => {
    const hoaBySource = Object.fromEntries(palace.stars.filter(star => star.tuHoa?.samePalace)
      .map(star => [star.tuHoa.sourceStarId || star.tuHoa.sourceName, star.name]));
    return palace.stars.map(star => ({ palace, star, search: normalizeName(star.name),
      hoa: hoaBySource[star.starId] || hoaBySource[star.name] || null }));
  }), [chart]);
  const categories = useMemo(() => [...new Set(entries.map(({ star }) => star.category || 'unknown'))], [entries]);
  const query = normalizeName(current.query);
  const matches = useMemo(() => entries.filter(entry => (!query || entry.search.includes(query))
    && (!current.category || (entry.star.category || 'unknown') === current.category)), [entries, query, current.category]);
  const visible = matches.slice(0, current.limit);
  useEffect(() => {
    if (nextResultFocus.current === null) return;
    results.current?.querySelectorAll('button')[nextResultFocus.current]?.focus();
    nextResultFocus.current = null;
  }, [current.limit]);
  const change = patch => setFilters({ ...current, ...patch, limit: PAGE_SIZE });

  return <details className="chart-star-explorer" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Tìm sao trên lá số</summary>
    {open && <div className="star-explorer-body">
      <p id={`${id}-help`}>Tìm theo tên sao, có thể nhập không dấu. Chọn kết quả để xem đúng cung chứa sao; không kèm lời luận.</p>
      <div className="star-explorer-controls">
        <label htmlFor={`${id}-query`}>Tìm tên sao<input id={`${id}-query`} type="search" maxLength={80} value={current.query}
          aria-describedby={`${id}-help`} placeholder="Ví dụ: Tử Vi" onChange={event => change({ query: event.target.value })} /></label>
        <label htmlFor={`${id}-category`}>Nhóm sao<select id={`${id}-category`} value={current.category} onChange={event => change({ category: event.target.value })}>
          <option value="">Tất cả nhóm sao</option>
          {categories.map(category => <option key={category} value={category}>{CATEGORY_LABELS[category] || 'Chưa có phân loại'}</option>)}
        </select></label>
        <button type="button" disabled={!current.query && !current.category} onClick={() => {
          setFilters(emptyFilters(chart));
          document.getElementById(`${id}-query`)?.focus();
        }}>Xóa bộ lọc sao</button>
      </div>
      <p className="star-explorer-count" role="status">Hiển thị {visible.length} / {matches.length} vị trí sao{matches.length !== entries.length ? ` (tổng ${entries.length})` : ''}.</p>
      {matches.length === 0 && <p>{entries.length === 0 ? 'Chưa có sao trong dữ liệu lá số.' : 'Không có sao phù hợp bộ lọc. Thử tên khác hoặc xóa bộ lọc sao.'}</p>}
      <ul className="star-explorer-results" aria-label="Kết quả tìm sao" ref={results}>
        {visible.map(({ palace, star, hoa }) => <li key={`${palace.id}:${star.key}`}>
          <button type="button" aria-label={`Xem sao ${star.name} tại cung ${palaceTitle(palace)}`}
            aria-current={selectedPalaceId === palace.id && selectedStarKey === star.key ? 'true' : undefined}
            onClick={() => onSelect?.(palace.id, star.key)}>
            <strong>{star.name}</strong><span>{palaceTitle(palace)}{palace.branchName ? ` · ${palace.branchName}` : ''}</span>
            <span className="star-explorer-facts">{[star.brightnessLabel ? `Độ sáng ${star.brightnessLabel} (${star.brightness})` : null,
              CATEGORY_LABELS[star.category] || 'Chưa có phân loại', hoa ? `mang ${hoa}` : null,
              star.tuHoa ? `gắn với ${star.tuHoa.sourceName}` : null].filter(Boolean).join(' · ')}</span>
          </button>
        </li>)}
      </ul>
      {visible.length < matches.length && <button className="star-explorer-more" type="button" onClick={() => {
        nextResultFocus.current = visible.length;
        setFilters({ ...current, limit: current.limit + PAGE_SIZE });
      }}>Xem thêm vị trí sao</button>}
    </div>}
  </details>;
}

export default memo(StarExplorer);
