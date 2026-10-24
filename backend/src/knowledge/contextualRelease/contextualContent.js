/**
 * Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the per-candidate RELEASE UNIT and its digest.
 * Pure: no file access, no semantics import. Shared by the build-time evaluator (contextualReleasePolicy.js), the build
 * script (backend/scripts/buildContextualRelease.mjs), the review tools and the runtime (contextualReleaseRuntime.js).
 *
 * A release unit is one contextual profile entry (its condition and exclusion trees, labels, locators and disputes,
 * everything but the `enabled` default) plus its Vietnamese editorial entry (inputs/editorial-vi.json), bound to one
 * `contentDigest`:
 *   entrySha256     = sha256(canonicalJson(entry without `enabled`))
 *   editorialSha256 = sha256(canonicalJson(editorial entry))
 *   publicContent   = exactly what the public endpoint serves when the unit is released and MATCHES a chart
 *   contentDigest   = sha256(canonicalJson({ schema, candidateId, entrySha256, editorialSha256, publicContent }))
 * Any change to the trees, a label, a locator, the text, a note or the attribution changes the digest and voids an
 * earlier AI approval. Only publicContent is served; entry and editorial internals (ids, locators, sources,
 * attribution, conflict note) are reviewed through the digest but never leave the backend.
 */
import { canonicalJson, isSafeText, sha256Hex } from '../stars/starContent.js';

export const CONTEXTUAL_LIBRARY_ID = 'contextual-stars-v2';
export const CONTEXTUAL_CONTENT_VERSION = 'contextual-stars-v2';
export const RELEASE_UNIT_SCHEMA = 'b3.contextual-release-unit/1';
export const RELEASE_PACKET_SCHEMA = 'b3.contextual-release-packet/1';
export const CONTEXTUAL_RELEASE_SCHEMA = 'b3.contextual-release/1';
export const PUBLIC_CONTEXTUAL_SCHEMA = 'b3.public-contextual/1';
export const CONTEXTUAL_PROFILE_ID = 'b3-contextual-stars';
export const CONTEXTUAL_PROFILE_VERSION = 'v2';
export const EDITORIAL_SCHEMA = 'b3.contextual-editorial-vi/2';
// Exact top-level keys of a b3.contextual-release/1 artifact (the runtime refuses any other key set).
export const CONTEXTUAL_ARTIFACT_KEYS = Object.freeze(['schema', 'policy', 'libraryId', 'contentVersion', 'derivedFrom', 'candidates']);
export const DERIVED_FROM_KEYS = Object.freeze(['profileSha256', 'editorialSha256', 'aiLedgerSha256', 'aiReviewersSha256', 'reviewersSha256', 'reportsSha256']);
export const RELEASED_ITEM_KEYS = Object.freeze(['candidateId', 'publication', 'contentDigest', 'entrySha256', 'editorialSha256', 'publicContent', 'provenance']);
export const PUBLIC_CONTENT_KEYS = Object.freeze(['starId', 'palace', 'polarity', 'paragraphs', 'conditionVi', 'cautionVi']);
// Public polarity label of the classical claim (cát / hung), from the profile's policy vocabulary.
export const PUBLIC_POLARITY = Object.freeze({
    TRADITIONAL_FAVOURABLE: 'favourable', TRADITIONAL_UNFAVOURABLE: 'unfavourable', MIXED: 'mixed', TRADITIONAL_NEUTRAL: 'neutral'
});
export const CONTENT_LIMITS = Object.freeze({ paragraphs: 8, maxChars: 4096, maxTotal: 24000 });

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const isDigest = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const ID_TOKEN = /^[a-z][a-z0-9_]{1,47}$/;

/** sha256 of the canonical JSON of a profile entry without its `enabled` default (the reviewed definition). */
export function entrySha256Of(entry) {
    if (!isObject(entry)) throw new TypeError('entrySha256Of: not an entry');
    const { enabled, ...definition } = entry;
    return sha256Hex(canonicalJson(definition));
}

/** sha256 of the canonical JSON of one editorial entry (text, notes and attribution; all reviewed). */
export const editorialSha256Of = (editorial) => sha256Hex(canonicalJson(editorial));

/** Exactly what is served for a released, matching unit. No id other than the public star and palace ids. */
export function buildContextualPublicContent(entry, editorial) {
    return {
        starId: entry.starId,
        palace: entry.palaceRole,
        polarity: PUBLIC_POLARITY[entry.polarity] ?? null,
        paragraphs: Array.isArray(editorial.paragraphs) ? [...editorial.paragraphs] : editorial.paragraphs,
        conditionVi: editorial.conditionNote,
        cautionVi: editorial.cautionNote ?? null
    };
}

/** Shape and limit problems of a contextual publicContent block (empty = acceptable). */
export function contextualPublicContentProblems(content) {
    if (!exactKeys(content, PUBLIC_CONTENT_KEYS)) return [`publicContent must have exactly ${PUBLIC_CONTENT_KEYS.join(', ')}`];
    const p = [];
    if (typeof content.starId !== 'string' || !ID_TOKEN.test(content.starId)) p.push('starId invalid');
    if (typeof content.palace !== 'string' || !ID_TOKEN.test(content.palace)) p.push('palace invalid');
    if (!Object.values(PUBLIC_POLARITY).includes(content.polarity)) p.push('polarity invalid');
    const { paragraphs } = content;
    if (!Array.isArray(paragraphs) || paragraphs.length < 1 || paragraphs.length > CONTENT_LIMITS.paragraphs) p.push(`paragraphs must be 1-${CONTENT_LIMITS.paragraphs} strings`);
    else {
        paragraphs.forEach((text, i) => { if (!isSafeText(text, CONTENT_LIMITS.maxChars)) p.push(`paragraph ${i} is empty, too long or unsafe`); });
        const total = [...paragraphs, content.conditionVi, content.cautionVi].reduce((n, text) => n + (typeof text === 'string' ? text.length : 0), 0);
        if (total > CONTENT_LIMITS.maxTotal) p.push(`content exceeds ${CONTENT_LIMITS.maxTotal} characters in total`);
    }
    if (!isSafeText(content.conditionVi, CONTENT_LIMITS.maxChars)) p.push('conditionVi is empty, too long or unsafe');
    if (!(content.cautionVi === null || isSafeText(content.cautionVi, CONTENT_LIMITS.maxChars))) p.push('cautionVi is not null and is empty, too long or unsafe');
    return p;
}

/** Every served Vietnamese string of a publicContent (what regression validation reads). */
export function contextualServedTexts(content) {
    return [...(Array.isArray(content?.paragraphs) ? content.paragraphs : []), content?.conditionVi, content?.cautionVi].filter((value) => typeof value === 'string');
}

/** The unit digest over its four bound parts. Throws on non-JSON input. */
export function unitDigestOf({ candidateId, entrySha256, editorialSha256, publicContent }) {
    return sha256Hex(canonicalJson({ schema: RELEASE_UNIT_SCHEMA, candidateId, entrySha256, editorialSha256, publicContent }));
}

/** True when `record` carries the four parts and its contentDigest re-derives from them. */
export function unitDigestMatches(record) {
    if (!isObject(record) || typeof record.candidateId !== 'string' || !isDigest(record.contentDigest) || !isDigest(record.entrySha256) || !isDigest(record.editorialSha256)) return false;
    try { return unitDigestOf(record) === record.contentDigest; } catch { return false; }
}
