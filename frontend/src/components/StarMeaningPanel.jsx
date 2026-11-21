import { useEffect, useId, useRef } from 'react';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import { brightnessText } from '../tuvi/brightnessProvenance';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { KNOWLEDGE_FLAG_TEXT, THEME_POLARITY_TEXT } from '../tuvi/vocabulary';
import { STATUS_TEXT, POLARITY_ORDER, MAJOR_THEME_POLARITY_ORDER, starKnowledgePresentation } from './starKnowledgePresentation';
import './StarMeaningPanel.css';
import PublicProvenanceNote from './PublicProvenanceNote';

const disputedNote = <p className="star-meaning-note">{KNOWLEDGE_FLAG_TEXT.disputed[0].toUpperCase() + KNOWLEDGE_FLAG_TEXT.disputed.slice(1)}</p>;
const filterElementFacts = (facts, starElement) =>
  (facts || []).filter(fact => fact.key !== 'element' || !starElement || fact.value !== starElement);
const hasHiddenElementDispute = (facts, starElement) =>
  Boolean(starElement && (facts || []).some(fact => fact.key === 'element' && fact.value === starElement && fact.disputed));

function StarThemeList({ id, themes, polarities, progressive }) {
  if (!themes?.length) return null;
  const ThemeContainer = progressive ? 'details' : 'div';
  const ThemeHeading = progressive ? 'h4' : 'h5';
  const PolarityHeading = progressive ? 'h5' : 'h6';
  return <ThemeContainer className="star-meaning-section star-meaning-theme-details">
    {progressive && <summary>Chủ đề theo nguồn</summary>}
    <section aria-labelledby={`${id}-themes`}>
      <ThemeHeading id={`${id}-themes`} className={progressive ? 'visually-hidden' : undefined}>Chủ đề theo nguồn</ThemeHeading>
      {polarities.map(polarity => {
        const items = themes.filter(theme => theme.polarity === polarity);
        if (!items.length) return null;
        return <div key={polarity} className="star-meaning-themes" data-polarity={polarity}>
          <PolarityHeading id={`${id}-themes-${polarity}`}>{THEME_POLARITY_TEXT[polarity]}</PolarityHeading>
          <ul aria-labelledby={`${id}-themes-${polarity}`}>{items.map(theme => {
            const flags = [theme.conditional && KNOWLEDGE_FLAG_TEXT.conditional, theme.disputed && KNOWLEDGE_FLAG_TEXT.disputed].filter(Boolean);
            return <li key={theme.key}>{theme.labelVi}{flags.length > 0 && ` (${flags.join('; ')})`}</li>;
          })}</ul>
        </div>;
      })}
    </section>
  </ThemeContainer>;
}

/** Released general supporting-star knowledge, rendered as text only. */
function SupportingKnowledge({ id, record, star, progressive = false }) {
  const attributes = filterElementFacts(record.attributes, star.element);
  const chartElementDisputed = hasHiddenElementDispute(record.attributes, star.element);
  const { classification } = record;
  return <div className="star-meaning-prose">
    <p className="star-meaning-note">{KNOWLEDGE_FLAG_TEXT.generalOnly}</p>
    <dl className="star-meaning-facts" aria-label="Thuộc tính kiến thức tổng quan">
      <div><dt>Phân loại theo nguồn</dt><dd>{classification.label}{classification.groupVi ? ` · ${classification.groupVi}` : ''}
        {classification.disputed && disputedNote}</dd></div>
      {attributes.map(fact => <div key={fact.key}><dt>{fact.label}</dt><dd>{fact.value}{fact.disputed && disputedNote}</dd></div>)}
      {record.aliases.length > 0 && <div><dt>Tên gọi khác</dt><dd>{record.aliases.join(', ')}</dd></div>}
    </dl>
    {chartElementDisputed && <p className="star-meaning-note">Ngũ hành: {KNOWLEDGE_FLAG_TEXT.disputed}</p>}
    {record.sections.map(section => progressive ? <details key={section.key} className="star-meaning-section" data-section={section.key} open={section.key === 'overview'}>
      <summary>{section.titleVi}</summary>
      {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </details> : <section key={section.key} className="star-meaning-section" data-section={section.key}
      aria-labelledby={`${id}-section-${section.key}`}>
      <h5 id={`${id}-section-${section.key}`}>{section.titleVi}</h5>
      {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </section>)}
    <StarThemeList id={id} themes={record.themes} polarities={POLARITY_ORDER} progressive={progressive} />
  </div>;
}


/** Complete released prose only, shared by the legacy panel and the compact inspector's optional reading. */
export function ReleasedStarKnowledge({ star, knowledge, progressive = false, showProvenance = true }) {
  const id = useId();
  const { available, supporting } = starKnowledgePresentation(star, knowledge);
  if (!available) return null;
  if (supporting) return <>{showProvenance && <PublicProvenanceNote provenance={knowledge.record.provenance} />}
    <SupportingKnowledge id={id} record={knowledge.record} star={star} progressive={progressive} /></>;
  const facts = filterElementFacts(knowledge.record.facts, star.element);
  const chartElementDisputed = hasHiddenElementDispute(knowledge.record.facts, star.element);
  return <div className="star-meaning-prose">
    {showProvenance && <PublicProvenanceNote provenance={knowledge.record.provenance} />}
    <p className="star-meaning-note">Kiến thức chung về sao theo truyền thống, không phải nhận định về người có lá số này.</p>
    {knowledge.record.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    {chartElementDisputed && <p className="star-meaning-note">Ngũ hành: Có cách giải thích khác nhau giữa các nguồn</p>}
    {facts.length > 0 && <dl className="star-meaning-facts" aria-label="Thuộc tính kiến thức tổng quan">
      {facts.map(fact => <div key={fact.key}><dt>{fact.label}</dt><dd>{fact.value}
        {fact.disputed && <p className="star-meaning-note">Có cách giải thích khác nhau giữa các nguồn</p>}
      </dd></div>)}
    </dl>}
    <StarThemeList id={id} themes={knowledge.record.themes} polarities={MAJOR_THEME_POLARITY_ORDER} progressive={progressive} />
  </div>;
}

/** Public structural context plus a normalized, explicitly released knowledge result. */
export default function StarMeaningPanel({ star, palace, formations = [], knowledge, onRetry, onClose }) {
  const id = useId();
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, [star?.key, palace?.id]);
  if (!star || !palace) return null;

  const { available, status } = starKnowledgePresentation(star, knowledge);
  const retryable = ['network_failure', 'server_error', 'rate_limited'].includes(status);
  const related = formations.filter(formation => formationMatchesSelection(formation, { palaceId: palace.id, star }));
  const classification = CATEGORY_LABELS[star.category] || (star.list === 'major' ? 'Chính tinh' : 'Chưa có phân loại');
  const carriedHoa = (palace.stars || []).filter(item => item.tuHoa?.samePalace && (star.starId && item.tuHoa.sourceStarId
    ? star.starId === item.tuHoa.sourceStarId : star.name === item.tuHoa.sourceName)).map(item => item.name);
  const hoaFacts = [
    star.tuHoa?.sourceName ? `Gắn với ${star.tuHoa.sourceName}${star.tuHoa.samePalace ? ' (cùng cung)' : ''}` : null,
    carriedHoa.length ? `Mang ${carriedHoa.join(', ')} (cùng cung)` : null
  ].filter(Boolean).join(' · ');

  return <section className="star-meaning-panel" aria-labelledby={`${id}-heading`} data-status={status}>
    <header className="star-meaning-header">
      <h3 id={`${id}-heading`} ref={heading} tabIndex={-1}>Ý nghĩa sao {star.name}</h3>
      <button type="button" onClick={onClose}>Đóng ý nghĩa sao</button>
    </header>
    <p className="star-meaning-context">Sao {star.name} tại cung <strong>{palaceTitle(palace)}</strong>{palace.branchName ? ` (${palace.branchName})` : ''}.</p>

    <section aria-labelledby={`${id}-properties`}>
      <h4 id={`${id}-properties`}>Thuộc tính cấu trúc</h4>
      <dl className="star-meaning-facts">
        <div><dt>Phân loại</dt><dd>{classification}</dd></div>
        <div><dt>Ngũ hành</dt><dd>{star.element || 'Chưa có dữ liệu'}</dd></div>
        <div><dt>Độ sáng trên lá số</dt><dd>{brightnessText(star) ?? 'Chưa có dữ liệu'}</dd></div>
        <div><dt>Liên kết Tứ Hóa</dt><dd>{hoaFacts || 'Chưa có dữ liệu liên kết'}</dd></div>
      </dl>
      <p className="star-meaning-note">Thuộc tính giữ nguyên theo dữ liệu lá số; không dùng để suy ra lời luận cá nhân.</p>
    </section>

    <section aria-labelledby={`${id}-general`} aria-busy={status === 'loading'}>
      <h4 id={`${id}-general`}>Ý nghĩa tổng quan</h4>
      {available ? <ReleasedStarKnowledge star={star} knowledge={knowledge} /> : <p role={retryable ? 'alert' : 'status'}>{STATUS_TEXT[status]}</p>}
      {retryable && onRetry && <button type="button" onClick={() => {
        // The retry button disappears during loading. Keep focus on a stable
        // point in this panel instead of allowing it to fall back to the body.
        heading.current?.focus();
        onRetry();
      }}>Thử lại thông tin sao</button>}
    </section>

    <section aria-labelledby={`${id}-chart`}>
      <h4 id={`${id}-chart`}>Trong lá số hiện tại</h4>
      <p>Vị trí: cung {palaceTitle(palace)}{palace.branchName ? ` · ${palace.branchName}` : ''}.</p>
      {(palace.isMenh || palace.isThan) && <p>{[palace.isMenh && 'Cung Mệnh', palace.isThan && 'Thân cư tại đây'].filter(Boolean).join(' · ')}.</p>}
      {related.length > 0 && <><p>Cách cục cấu trúc có sao này tại cung đang xem:</p>
        <ul>{related.map(formation => <li key={formation.id}>{formation.name}</li>)}</ul>
        <p className="star-meaning-note">Khớp cấu trúc không phải kết luận về cuộc đời.</p></>}
    </section>

    <section aria-labelledby={`${id}-personal`}>
      <h4 id={`${id}-personal`}>Luận giải cá nhân</h4>
      <p>Luận giải cá nhân chưa được phát hành.</p>
    </section>
    {available && <nav className="star-meaning-return" aria-label="Điều hướng thông tin sao">
      <button type="button" onClick={() => heading.current?.focus()}>Về đầu thông tin sao</button>
      <button type="button" onClick={onClose}>Trở lại cung đang xem</button>
    </nav>}
  </section>;
}
