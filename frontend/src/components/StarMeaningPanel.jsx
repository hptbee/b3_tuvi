import { useId } from 'react';
import { KNOWLEDGE_FLAG_TEXT, THEME_POLARITY_TEXT } from '../tuvi/vocabulary';
import { POLARITY_ORDER, MAJOR_THEME_POLARITY_ORDER, starKnowledgePresentation } from './starKnowledgePresentation';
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


/** Complete released prose only, shared by the compact inspector and the chart-free glossary. */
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
