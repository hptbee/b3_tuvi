// A deliberately narrow public contract: research/approval metadata is never accepted.
const RESPONSE_SCHEMA = 'b3.meaning-response/2';
const META_KEYS = ['responseSchema', 'kind', 'entryScope', 'requestedPalace', 'resolvedPalace', 'palaceSpecific', 'verificationStatus', 'releaseChannel', 'contentSchema', 'contentVersion', 'contentOrigin', 'expertVerified', 'sourceReview'];
const CONTENT_KEYS = ['verificationStatus', 'releaseChannel', 'contentSchema', 'contentVersion', 'contentOrigin', 'expertVerified', 'sourceReview'];
const normalize = value => value.normalize('NFC').trim().replace(/\s+/gu, ' ');
const sameLabel = (a, b) => typeof a === 'string' && typeof b === 'string' && normalize(a).toLocaleLowerCase('vi') === normalize(b).toLocaleLowerCase('vi');
const objectWithKeys = (value, keys) => value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
const boundedLabel = value => typeof value === 'string' && value.length > 0 && value.length <= 120 && /^[\p{L}\p{M} ]+$/u.test(value);

function validEntry(entry, kind, requestedPalace, resolvedPalace) {
    if (!objectWithKeys(entry, ['text', 'meta']) || !objectWithKeys(entry.meta, META_KEYS)) return false;
    const meta = entry.meta;
    if (meta.responseSchema !== RESPONSE_SCHEMA || meta.requestedPalace !== requestedPalace || !boundedLabel(meta.resolvedPalace) || !sameLabel(meta.resolvedPalace, resolvedPalace)) return false;
    if (meta.kind === 'UNAVAILABLE') return entry.text === null && meta.entryScope === null && meta.palaceSpecific === false && CONTENT_KEYS.every(key => meta[key] === null);
    const expectedScope = kind === 'palace' ? 'palace_reference' : meta.kind === 'PALACE_SPECIFIC_MEANING' ? 'star_in_palace' : 'star_general';
    if (!(kind === 'palace' ? meta.kind === 'PALACE_REFERENCE_MEANING' : ['PALACE_SPECIFIC_MEANING', 'GENERAL_STAR_MEANING'].includes(meta.kind))) return false;
    return typeof entry.text === 'string' && entry.text.trim().length > 0 && entry.text.length <= 50_000
        && meta.entryScope === expectedScope && meta.palaceSpecific === (meta.kind === 'PALACE_SPECIFIC_MEANING')
        && meta.verificationStatus === 'legacy_unverified' && meta.releaseChannel === 'legacy_public_reference'
        && meta.contentSchema === `b3.legacy-${kind === 'star' ? 'star' : 'palace'}-meanings/1`
        && meta.contentVersion === 1 && meta.contentOrigin === 'legacy_application_seed'
        && meta.expertVerified === false && meta.sourceReview === 'not_executed';
}

export function validMeaningResponse(data, { kind, cungName }) {
    const requestedPalace = normalize(cungName);
    const parts = requestedPalace.split('/').map(part => part.trim());
    if (parts.length > 2 || !parts.every(boundedLabel)) return false;
    if (kind === 'star') return validEntry(data, kind, requestedPalace, parts[0]);
    return objectWithKeys(data, ['items', 'meta']) && objectWithKeys(data.meta, ['responseSchema', 'requestedPalace'])
        && data.meta.responseSchema === RESPONSE_SCHEMA && data.meta.requestedPalace === requestedPalace
        && Array.isArray(data.items) && data.items.length === parts.length
        && data.items.every((item, index) => objectWithKeys(item, ['title', 'text', 'meta'])
            && typeof item.title === 'string' && item.title.length > 0 && item.title.length <= 200
            && validEntry({ text: item.text, meta: item.meta }, kind, requestedPalace, parts[index]));
}
