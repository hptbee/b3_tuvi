import { mapStarKnowledgeIdentity } from '../tuvi/starKnowledge';
import { SUPPORTING_SECTION_TITLES } from '../tuvi/vocabulary';
import { normalizePublicProvenance } from '../tuvi/publicProvenance';

export const STATUS_TEXT = Object.freeze({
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
export const MAJOR_THEME_POLARITY_ORDER = Object.freeze(['favourable', 'cautionary', 'neutral']);

// The API adapter is the publication boundary. This final presentation guard
// rejects empty/malformed records and a record belonging to a different star.
export function readableRecord(record, star) {
  return record && record.publiclyReleased === true && record.scope === 'general'
    && Boolean(normalizePublicProvenance(record.provenance))
    && typeof record.starId === 'string' && record.starId.length > 0
    && (star.starId ? record.starId === star.starId : record.displayName === star.name)
    && Array.isArray(record.paragraphs) && record.paragraphs.length > 0 && record.paragraphs.length <= 30
    && record.paragraphs.every(paragraph => typeof paragraph === 'string' && paragraph.trim().length > 0 && paragraph.length <= 10000)
    && (record.facts === undefined || (Array.isArray(record.facts) && record.facts.length <= 4
      && record.facts.every(fact => fact && typeof fact.key === 'string' && Object.hasOwn(FACT_LABELS, fact.key)
        && fact.label === FACT_LABELS[fact.key] && typeof fact.value === 'string'
        && fact.value.trim().length > 0 && fact.value.length <= 1000
        && typeof fact.disputed === 'boolean')))
    && (record.themes === undefined || (Array.isArray(record.themes) && record.themes.length <= 12
      && record.themes.every(theme => theme && text(theme.key, 80) && text(theme.labelVi, 300)
        && MAJOR_THEME_POLARITY_ORDER.includes(theme.polarity) && typeof theme.disputed === 'boolean')));
}

const SUPPORTING_FACT_LABELS = Object.freeze({ element: 'Ngũ hành', dipper: 'Nam/Bắc đẩu', transformation: 'Hóa khí' });
export const POLARITY_ORDER = Object.freeze(['favourable', 'unfavourable', 'neutral']);
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

// Final presentation guard for a normalized supporting-star record: it must be
// the adapter's supporting shape and belong to exactly this chart star.
export function readableSupportingRecord(record, identity) {
  return Boolean(record && identity?.set === 'supporting' && record.kind === 'supporting'
    && record.publiclyReleased === true && record.scope === 'general'
    && Boolean(normalizePublicProvenance(record.provenance))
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

/** Shared final presentation guard; transport/schema/publication validation stays in the public client. */
export function starKnowledgePresentation(star, knowledge) {
  const identity = mapStarKnowledgeIdentity(star);
  const supporting = identity?.set === 'supporting';
  const available = knowledge?.status === 'available' && (supporting
    ? readableSupportingRecord(knowledge.record, identity) : readableRecord(knowledge.record, star));
  const status = available ? 'available' : knowledge?.status === 'available' ? 'invalid_response'
    : Object.hasOwn(STATUS_TEXT, knowledge?.status ?? '') ? knowledge.status
      : knowledge?.status === undefined ? 'withheld' : 'invalid_response';
  return { available: Boolean(available), status, supporting };
}
