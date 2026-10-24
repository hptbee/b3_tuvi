import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import { mapPublicStarIdentity } from '../tuvi/starKnowledge';
import './Explorer.css';

const PAGE_SIZE = 24;
const normalizeName = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLocaleLowerCase('vi').trim().replace(/\s+/g, ' ');
const emptyFilters = chart => ({ chart, query: '', category: '', directory: false, limit: PAGE_SIZE });

// Search is presentation-only. Identity, placement, categories and facts all come
// from the same mapped chart used to render the palace grid.
function StarExplorer({ chart, selectedPalaceId = null, selectedStarKey = null, onSelect, onOpenKnowledge }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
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
  const directoryEntries = useMemo(() => entries.filter(({ star }) => mapPublicStarIdentity(star)), [entries]);
  const identityCount = useMemo(() => new Set(directoryEntries.map(({ star }) => mapPublicStarIdentity(star).starId)).size, [directoryEntries]);
  const candidates = current.directory ? directoryEntries : entries;
  const categories = useMemo(() => [...new Set(candidates.map(({ star }) => star.category || 'unknown'))], [candidates]);
  const query = normalizeName(current.query);
  const matches = useMemo(() => candidates.filter(entry => (!query || entry.search.includes(query))
    && (!current.category || (entry.star.category || 'unknown') === current.category)), [candidates, query, current.category]);
  const visible = matches.slice(0, current.limit);
  useEffect(() => {
    if (nextResultFocus.current === null) return;
    results.current?.querySelectorAll('button[data-star-result]')[nextResultFocus.current]?.focus();
    nextResultFocus.current = null;
  }, [current.limit]);
  const change = patch => setFilters({ ...current, ...patch, limit: PAGE_SIZE });

  return <details className="chart-star-explorer" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>Tìm sao</summary>
    {open && <div className="star-explorer-body">
      <p id={`${id}-help`}>Nhập tên sao, có thể không dấu, rồi chọn kết quả.</p>
      <div className="star-explorer-controls">
        <label htmlFor={`${id}-query`}>Tìm tên sao<input id={`${id}-query`} type="search" maxLength={80} value={current.query}
          aria-describedby={`${id}-help`} placeholder="Ví dụ: Tử Vi" onChange={event => change({ query: event.target.value })} /></label>
        <button type="button" disabled={!current.query && !current.category} onClick={() => {
          setFilters({ ...emptyFilters(chart), directory: current.directory });
          document.getElementById(`${id}-query`)?.focus();
        }}>Xóa bộ lọc sao</button>
      </div>
      <button type="button" className="star-explorer-more" aria-expanded={filtersOpen} aria-controls={`${id}-filters`} onClick={() => setFiltersOpen(value => !value)}>Lọc sao</button>
      <div id={`${id}-filters`} hidden={!filtersOpen}>
      <div className="star-explorer-modes" role="group" aria-label="Phạm vi tìm sao">
        <button type="button" aria-pressed={!current.directory} onClick={() => change({ directory: false })}>Tất cả sao</button>
        <button type="button" aria-pressed={current.directory} onClick={() => change({ directory: true, category: '' })}>Danh mục chính tinh</button>
      </div>
      {current.directory && <p className="star-explorer-directory-note">Danh mục trên lá số hiện tại: {identityCount} / 14 chính tinh, {directoryEntries.length} vị trí đã xác định. {identityCount < 14 ? 'Dữ liệu hiện tại chưa có đủ 14 chính tinh hợp lệ; không tạo sao hoặc vị trí còn thiếu. ' : ''}Chọn “Xem ý nghĩa sao” để đọc khi nội dung có sẵn.</p>}
        <label htmlFor={`${id}-category`}>Nhóm sao<select id={`${id}-category`} value={current.category} onChange={event => change({ category: event.target.value })}>
          <option value="">Tất cả nhóm sao</option>
          {categories.map(category => <option key={category} value={category}>{CATEGORY_LABELS[category] || 'Chưa có phân loại'}</option>)}
        </select></label>
      </div>
      <p className="star-explorer-count" role="status">Hiển thị {visible.length} / {matches.length} vị trí sao{current.category ? ` · ${CATEGORY_LABELS[current.category] || 'Chưa có phân loại'}` : ''}{matches.length !== candidates.length ? ` (tổng ${candidates.length})` : ''}.</p>
      {matches.length === 0 && <p>{entries.length === 0 ? 'Chưa có sao trong dữ liệu lá số.' : current.directory && directoryEntries.length === 0 ? 'Chưa xác định được chính tinh hợp lệ trong dữ liệu lá số hiện tại.' : 'Không có sao phù hợp bộ lọc. Thử tên khác hoặc xóa bộ lọc sao.'}</p>}
      <ul className="star-explorer-results" aria-label="Kết quả tìm sao" ref={results}>
        {visible.map(({ palace, star, hoa }) => <li key={`${palace.id}:${star.key}`}>
          <button type="button" data-star-result="true" aria-label={`Xem sao ${star.name} tại cung ${palaceTitle(palace)}`}
            aria-current={selectedPalaceId === palace.id && selectedStarKey === star.key ? 'true' : undefined}
            onClick={() => onSelect?.(palace.id, star.key)}>
            <strong>{star.name}</strong><span>{palaceTitle(palace)}{palace.branchName ? ` · ${palace.branchName}` : ''}</span>
            <span className="star-explorer-facts">{[star.brightnessLabel ? `Độ sáng ${star.brightnessLabel} (${star.brightness})` : null,
              CATEGORY_LABELS[star.category] || 'Chưa có phân loại', star.element ? `Ngũ hành ${star.element}` : null, hoa ? `mang ${hoa}` : null,
              star.tuHoa ? `gắn với ${star.tuHoa.sourceName}` : null].filter(Boolean).join(' · ')}</span>
          </button>
          {current.directory && onOpenKnowledge && <button type="button" className="star-explorer-knowledge"
            aria-label={`Xem ý nghĩa sao ${star.name} tại cung ${palaceTitle(palace)}`}
            onClick={() => onOpenKnowledge(palace.id, star.key)}>Xem ý nghĩa sao</button>}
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
