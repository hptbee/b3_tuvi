import { useEffect, useId, useRef } from 'react';
import { CATEGORY_LABELS, palaceTitle } from '../tuvi/chartModel';
import { formationMatchesSelection } from '../tuvi/formationModel';
import { mapStarKnowledgeIdentity } from '../tuvi/starKnowledge';
import { KNOWLEDGE_FLAG_TEXT, SUPPORTING_SECTION_TITLES, THEME_POLARITY_TEXT } from '../tuvi/vocabulary';
import './StarMeaningPanel.css';

const STATUS_TEXT = Object.freeze({
  loading: 'Đang tải thông tin sao…',
  withheld: 'Ý nghĩa tổng quan của sao này chưa được phát hành.',
  not_found: 'Chưa có bản ghi công khai cho sao này.',
  unsupported: 'Thư viện ý nghĩa tổng quan chưa hỗ trợ sao này.',
  invalid_response: 'Thông tin sao hiện chưa khả dụng.',
  server_error: 'Máy chủ chưa thể tải thông tin sao. Vui lòng thử lại sau.',
  rate_limited: 'Bạn đang tải thông tin quá nhanh. Vui lòng đợi một lát rồi thử lại.',
  network_failure: 'Chưa kết nối được máy chủ. Vui lòng kiểm tra kết nối rồi thử lại.'
});

const FACT_LABELS = Object.freeze({ element: 'Ngũ hành', dipper: 'Nam/Bắc đẩu', transformation: 'Hóa khí', governs: 'Cung chủ' });

// The API adapter is the publication boundary. This final presentation guard
// rejects empty/malformed records and a record belonging to a different star.
function readableRecord(record, star) {
  return record && record.publiclyReleased === true && record.scope === 'general'
    && typeof record.starId === 'string' && record.starId.length > 0
    && (star.starId ? record.starId === star.starId : record.displayName === star.name)
    && Array.isArray(record.paragraphs) && record.paragraphs.length > 0 && record.paragraphs.length <= 30
    && record.paragraphs.every(paragraph => typeof paragraph === 'string' && paragraph.trim().length > 0 && paragraph.length <= 10000)
    && (record.facts === undefined || (Array.isArray(record.facts) && record.facts.length <= 4
      && record.facts.every(fact => fact && typeof fact.key === 'string' && Object.hasOwn(FACT_LABELS, fact.key)
        && fact.label === FACT_LABELS[fact.key] && typeof fact.value === 'string'
        && fact.value.trim().length > 0 && fact.value.length <= 1000
        && typeof fact.disputed === 'boolean')));
}

const SUPPORTING_FACT_LABELS = Object.freeze({ element: 'Ngũ hành', dipper: 'Nam/Bắc đẩu', transformation: 'Hóa khí' });
const POLARITY_ORDER = Object.freeze(['favourable', 'unfavourable', 'neutral']);
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

// Final presentation guard for a normalized supporting-star record: it must be
// the adapter's supporting shape and belong to exactly this chart star.
function readableSupportingRecord(record, identity) {
  return Boolean(record && identity?.set === 'supporting' && record.kind === 'supporting'
    && record.publiclyReleased === true && record.scope === 'general'
    && record.starId === identity.starId && record.displayName === identity.displayName
    && Array.isArray(record.sections) && record.sections.length >= 5 && record.sections.length <= 6
    && record.sections.every(section => section && SUPPORTING_SECTION_TITLES[section.key] === section.titleVi
      && Array.isArray(section.paragraphs) && section.paragraphs.length > 0 && section.paragraphs.length <= 8
      && section.paragraphs.every(paragraph => text(paragraph, 4000)))
    && record.classification && text(record.classification.label, 80)
    && (record.classification.groupVi === null || text(record.classification.groupVi, 80))
    && typeof record.classification.disputed === 'boolean'
    && Array.isArray(record.aliases) && record.aliases.length <= 8 && record.aliases.every(alias => text(alias, 40))
    && Array.isArray(record.attributes) && record.attributes.length <= 3
    && record.attributes.every(fact => fact && SUPPORTING_FACT_LABELS[fact.key] === fact.label
      && text(fact.value, 1000) && typeof fact.disputed === 'boolean')
    && Array.isArray(record.themes) && record.themes.length > 0 && record.themes.length <= 16
    && record.themes.every(theme => theme && text(theme.key, 80) && text(theme.labelVi, 200)
      && POLARITY_ORDER.includes(theme.polarity) && typeof theme.conditional === 'boolean' && typeof theme.disputed === 'boolean'));
}

const disputedNote = <p className="star-meaning-note">{KNOWLEDGE_FLAG_TEXT.disputed[0].toUpperCase() + KNOWLEDGE_FLAG_TEXT.disputed.slice(1)}</p>;

/** Released general supporting-star knowledge, rendered as text only. */
function SupportingKnowledge({ id, record, star }) {
  const attributes = record.attributes.filter(fact => fact.key !== 'element' || !star.element);
  const chartElementDisputed = star.element && record.attributes.some(fact => fact.key === 'element' && fact.disputed);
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
    {record.sections.map(section => <section key={section.key} className="star-meaning-section" data-section={section.key}
      aria-labelledby={`${id}-section-${section.key}`}>
      <h5 id={`${id}-section-${section.key}`}>{section.titleVi}</h5>
      {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </section>)}
    <section className="star-meaning-section" aria-labelledby={`${id}-themes`}>
      <h5 id={`${id}-themes`}>Chủ đề theo nguồn</h5>
      {POLARITY_ORDER.map(polarity => {
        const themes = record.themes.filter(theme => theme.polarity === polarity);
        if (!themes.length) return null;
        return <div key={polarity} className="star-meaning-themes" data-polarity={polarity}>
          <h6 id={`${id}-themes-${polarity}`}>{THEME_POLARITY_TEXT[polarity]}</h6>
          <ul aria-labelledby={`${id}-themes-${polarity}`}>{themes.map(theme => {
            const flags = [theme.conditional && KNOWLEDGE_FLAG_TEXT.conditional, theme.disputed && KNOWLEDGE_FLAG_TEXT.disputed].filter(Boolean);
            return <li key={theme.key}>{theme.labelVi}{flags.length > 0 && ` (${flags.join('; ')})`}</li>;
          })}</ul>
        </div>;
      })}
    </section>
  </div>;
}

/** Public structural context plus a normalized, explicitly released knowledge result. */
export default function StarMeaningPanel({ star, palace, formations = [], knowledge, onRetry, onClose }) {
  const id = useId();
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus(); }, [star?.key, palace?.id]);
  if (!star || !palace) return null;

  const identity = mapStarKnowledgeIdentity(star);
  const supporting = identity?.set === 'supporting';
  const available = knowledge?.status === 'available' && (supporting
    ? readableSupportingRecord(knowledge.record, identity) : readableRecord(knowledge.record, star));
  const status = available ? 'available' : knowledge?.status === 'available' ? 'invalid_response'
    : Object.hasOwn(STATUS_TEXT, knowledge?.status ?? '') ? knowledge.status
      : knowledge?.status === undefined ? 'withheld' : 'invalid_response';
  const retryable = ['network_failure', 'server_error', 'rate_limited'].includes(status);
  const facts = available && !supporting ? (knowledge.record.facts || []).filter(fact => fact.key !== 'element' || !star.element) : [];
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
        <div><dt>Độ sáng trên lá số</dt><dd>{star.brightnessLabel ? `${star.brightnessLabel} (${star.brightness})` : 'Chưa có dữ liệu'}</dd></div>
        <div><dt>Liên kết Tứ Hóa</dt><dd>{hoaFacts || 'Chưa có dữ liệu liên kết'}</dd></div>
      </dl>
      <p className="star-meaning-note">Thuộc tính giữ nguyên theo dữ liệu lá số; không dùng để suy ra lời luận cá nhân.</p>
    </section>

    <section aria-labelledby={`${id}-general`} aria-busy={status === 'loading'}>
      <h4 id={`${id}-general`}>Ý nghĩa tổng quan</h4>
      {available && supporting ? <SupportingKnowledge id={id} record={knowledge.record} star={star} />
        : available ? <div className="star-meaning-prose">
        <p className="star-meaning-note">Kiến thức chung về sao theo truyền thống, không phải nhận định về người có lá số này.</p>
        {knowledge.record.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        {available && star.element && knowledge.record.facts?.some(fact => fact.key === 'element' && fact.disputed) &&
          <p className="star-meaning-note">Ngũ hành: Có cách giải thích khác nhau giữa các nguồn</p>}
        {facts.length > 0 && <dl className="star-meaning-facts" aria-label="Thuộc tính kiến thức tổng quan">
          {facts.map(fact => <div key={fact.key}><dt>{fact.label}</dt><dd>{fact.value}
            {fact.disputed && <p className="star-meaning-note">Có cách giải thích khác nhau giữa các nguồn</p>}
          </dd></div>)}
        </dl>}
      </div> : <p role={retryable ? 'alert' : 'status'}>{STATUS_TEXT[status]}</p>}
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
