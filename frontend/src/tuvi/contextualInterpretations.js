import { PALACE_LABELS } from '../components/structuredAnalysisContract.js';
import { CONTEXT_STAR_NAMES } from './publicStarIdentities.js';
import { normalizePublicProvenance } from './publicProvenance.js';
import { mapPublicStarIdentity } from './starKnowledge.js';
import { PRIVATE_PUBLIC_TEXT } from './publicTextGuard.js';

export const CONTEXT_POLARITIES = Object.freeze({ favourable: 'Cát', unfavourable: 'Hung', mixed: 'Cát hung lẫn lộn', neutral: 'Trung tính' });
const exact = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value)
  && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const plainText = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 4096
  && !PRIVATE_PUBLIC_TEXT.test(value)
  && !/[<>`]|\*\*|\]\(|&(?:#\d+|#x[\da-f]+|[a-z]+);|[\p{Cc}\p{Cf}\u2028\u2029]/iu.test(value.replace(/[\t\n\r]/g, ''));
const invalid = () => ({ status: 'invalid_response' });

export function normalizeContextualInterpretations(payload) {
  if (!exact(payload, ['schema', 'availability', 'interpretations']) || payload.schema !== 'b3.public-contextual/1'
    || !['none_released', 'released'].includes(payload.availability) || !Array.isArray(payload.interpretations)
    || payload.interpretations.length > 200 || (payload.availability === 'none_released' && payload.interpretations.length)) return invalid();
  const interpretations = [];
  for (const item of payload.interpretations) {
    if (!exact(item, ['starId', 'palace', 'polarity', 'paragraphs', 'conditionVi', 'cautionVi', 'provenance'])
      || typeof item.starId !== 'string' || !Object.hasOwn(CONTEXT_STAR_NAMES, item.starId)
      || typeof item.palace !== 'string' || !Object.hasOwn(PALACE_LABELS, item.palace)
      || typeof item.polarity !== 'string' || !Object.hasOwn(CONTEXT_POLARITIES, item.polarity)
      || !Array.isArray(item.paragraphs) || item.paragraphs.length < 1 || item.paragraphs.length > 8
      || !item.paragraphs.every(plainText) || !plainText(item.conditionVi)
      || !(item.cautionVi === null || plainText(item.cautionVi))) return invalid();
    if ([...item.paragraphs, item.conditionVi, item.cautionVi].reduce((sum, value) => sum + (value?.length || 0), 0) > 24000) return invalid();
    const provenance = normalizePublicProvenance(item.provenance);
    if (!provenance) return invalid();
    interpretations.push(Object.freeze({ starId: item.starId, starName: CONTEXT_STAR_NAMES[item.starId], palace: item.palace,
      polarity: item.polarity, paragraphs: Object.freeze([...item.paragraphs]), conditionVi: item.conditionVi, cautionVi: item.cautionVi, provenance }));
  }
  return Object.freeze({ status: 'available', availability: payload.availability, interpretations: Object.freeze(interpretations) });
}

// Function palace identity is distinct from its physical branch position.
export function functionPalaceId(palace) {
  const label = palace?.functionLabel || palace?.cungName;
  if (typeof label !== 'string') return null;
  return Object.keys(PALACE_LABELS).find(id => PALACE_LABELS[id].toLocaleUpperCase('vi') === label.normalize('NFC').trim().toLocaleUpperCase('vi')) || null;
}

const NONE = Object.freeze([]);

/**
 * Released contextual readings for exactly this star in this FUNCTION palace, in server order. Matching is by
 * identity only (starId and function palace id); prose is never searched, and nothing else substitutes for a
 * missing reading.
 */
export function contextualForStar(contextualByPalace, palace, star) {
  const palaceId = functionPalaceId(palace);
  const starId = contextualStarId(star);
  if (!palaceId || !starId) return NONE;
  return (contextualByPalace?.[palaceId] || NONE).filter(item => item.starId === starId && item.palace === palaceId);
}

// The engine starId when the chart carries one (its catalog name must agree). A legacy chart star (starId null) maps
// only through mapPublicStarIdentity's exact name rule for the 14 main stars; like supporting-star knowledge, no other
// chart label is ever identity.
export function contextualStarId(star) {
  const name = typeof star?.name === 'string' ? star.name.normalize('NFC').trim() : '';
  if (star?.starId !== null && star?.starId !== undefined) {
    return Object.hasOwn(CONTEXT_STAR_NAMES, star.starId) && CONTEXT_STAR_NAMES[star.starId] === name ? star.starId : null;
  }
  return mapPublicStarIdentity(star)?.starId ?? null;
}
