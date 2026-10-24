import { useId, useRef, useState } from 'react';
import useStarKnowledge from '../tuvi/useStarKnowledge';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { ReleasedStarKnowledge } from './StarMeaningPanel';
import { starKnowledgePresentation } from './starKnowledgePresentation';
import PublicProvenanceNote from './PublicProvenanceNote';
import './StarQuickView.css';

const MESSAGES = Object.freeze({
  loading: 'Đang tải ý nghĩa sao…',
  withheld: 'Nội dung ý nghĩa sao này đang được hoàn thiện.',
  unsupported: 'Sao này chưa có trong thư viện ý nghĩa.',
  not_found: 'Chưa có thông tin công khai cho sao này.',
  invalid_response: 'Thông tin sao tạm chưa khả dụng.',
  server_error: 'Chưa tải được ý nghĩa sao. Bạn có thể thử lại.',
  rate_limited: 'Đang có nhiều yêu cầu. Hãy đợi một lát rồi thử lại.',
  network_failure: 'Chưa kết nối được máy chủ. Bạn có thể thử lại.'
});
const RETRYABLE = ['server_error', 'rate_limited', 'network_failure'];
// A long paragraph may carry qualifications at its end. Do not crop it into an
// apparently unconditional summary: offer the whole authorized reading instead.
const PREVIEW_LIMIT = 420;

/** Immediate public knowledge for the selected chart instance. Selection/focus belongs to ChartInspector. */
export default function StarQuickView({ star, palace, client, formations = [], onHighlightFormation, highlightedFormationId = null }) {
  const id = useId();
  const toggle = useRef(null);
  const heading = useRef(null);
  const { knowledge, retry } = useStarKnowledge(star, Boolean(star && palace), client);
  const [disclosure, setDisclosure] = useState(() => ({ starKey: star?.key, palaceId: palace?.id, open: false }));
  const sameSelection = disclosure.starKey === star?.key && disclosure.palaceId === palace?.id;
  if (!sameSelection) setDisclosure({ starKey: star?.key, palaceId: palace?.id, open: false });
  const expanded = sameSelection && disclosure.open;
  const setExpanded = open => setDisclosure({ starKey: star?.key, palaceId: palace?.id, open });
  if (!star || !palace) return null;
  const { available, status, supporting } = starKnowledgePresentation(star, knowledge);
  const firstParagraph = available ? supporting
    ? knowledge.record.sections.find(section => section.key === 'overview')?.paragraphs[0]
    : knowledge.record.paragraphs[0] : null;
  const preview = firstParagraph && firstParagraph.length <= PREVIEW_LIMIT ? firstParagraph : null;
  const classification = CATEGORY_LABELS[star.category] || (star.list === 'major' ? 'Chính tinh' : 'Sao trên lá số');
  const retryable = RETRYABLE.includes(status);
  const related = formations.filter(formation => formationMatchesSelection(formation, { palaceId: palace.id, star }));
  const carriedHoa = (palace.stars || []).filter(item => item.tuHoa?.samePalace && (star.starId && item.tuHoa.sourceStarId
    ? star.starId === item.tuHoa.sourceStarId : star.name === item.tuHoa.sourceName)).map(item => item.name);
  const hoaFacts = [star.tuHoa?.sourceName ? `Gắn với ${star.tuHoa.sourceName}${star.tuHoa.samePalace ? ' (cùng cung)' : ''}` : null,
    carriedHoa.length ? `Mang ${carriedHoa.join(', ')} (cùng cung)` : null].filter(Boolean).join(' · ');
  return <section className="star-quick-view" aria-label={`Thông tin nhanh sao ${star.name}`} data-status={status}
    onKeyDown={event => {
      if (expanded && event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation(); setExpanded(false); toggle.current?.focus();
      }
    }}>
    <p className="star-quick-context">{classification}<span aria-hidden="true"> · </span>Cung {palaceTitle(palace)}{palace.canChi || palace.branchName ? ` · ${palace.canChi || palace.branchName}` : ''}</p>
    {(star.brightnessLabel || star.element || hoaFacts) && <dl className="star-quick-facts" aria-label="Thông tin trên lá số">
      {star.brightnessLabel && <div><dt>Độ sáng</dt><dd>{star.brightnessLabel}{star.brightness ? ` (${star.brightness})` : ''}</dd></div>}
      {star.element && <div><dt>Ngũ hành</dt><dd>{star.element}</dd></div>}
      {hoaFacts && <div><dt>Tứ Hóa</dt><dd>{hoaFacts}</dd></div>}
    </dl>}
    <section className="star-quick-meaning" aria-labelledby={`${id}-meaning`} aria-busy={status === 'loading'}>
      <h3 id={`${id}-meaning`} ref={heading} tabIndex={-1}>Ý nghĩa</h3>
      {available && <PublicProvenanceNote provenance={knowledge.record.provenance} />}
      {!available && <p className="star-quick-status" role={retryable ? 'alert' : 'status'}>{MESSAGES[status]}</p>}
      {available && !expanded && <>
        {preview ? <p className="star-quick-preview">{preview}</p> : <p>Đã có nội dung. Mở phần chi tiết để đọc trọn vẹn.</p>}
        <p className="star-quick-note">Kiến thức chung về sao. Đọc đầy đủ điều kiện, các ý nghĩa cát/hung và giới hạn trong phần chi tiết.</p>
      </>}
      {retryable && <button type="button" className="explorer-action" onClick={() => { heading.current?.focus(); retry(); }}>Thử lại</button>}
      {available && <button type="button" className="star-quick-expand" ref={toggle}
        aria-expanded={expanded} aria-controls={`${id}-reading`} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Thu gọn ý nghĩa' : 'Đọc chi tiết'}<span aria-hidden="true"> {expanded ? '−' : '→'}</span>
      </button>}
      {available && expanded && <div id={`${id}-reading`} className="star-quick-reading">
        <ReleasedStarKnowledge star={star} knowledge={knowledge} progressive showProvenance={false} />
      </div>}
    </section>
    {related.length > 0 && <details className="star-quick-relations" key={`${palace.id}:${star.key}`}>
      <summary>Liên hệ trên lá số</summary>
      <ul>{related.map(formation => <li key={formation.id}>{formation.name}
        {onHighlightFormation && <button type="button" className="explorer-action" aria-pressed={highlightedFormationId === formation.id}
          aria-label={`Đánh dấu cách cục ${formation.name}`} onClick={() => onHighlightFormation(highlightedFormationId === formation.id ? null : formation.id)}>
          {highlightedFormationId === formation.id ? 'Bỏ đánh dấu cách cục' : 'Đánh dấu trên lá số'}
        </button>}
      </li>)}</ul>
    </details>}
  </section>;
}
