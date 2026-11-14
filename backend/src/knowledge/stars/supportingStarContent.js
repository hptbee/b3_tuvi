/**
 * Supporting Star Knowledge V1 — public content derivation and digest (pure; no file access).
 *
 * Contract: docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md (sections 2-3). One definition shared by the packet assembler
 * (docs/knowledge/research/supporting-stars-v1), the release-gate evaluator (library profile below), the build script
 * and the runtime. `publicContent` is exactly what GET /api/supporting-stars/:starId would serve for a released star;
 * `contentDigest` (sha256 of its canonical JSON, the V2 rule) binds the registered AI editorial review. Unfavourable meanings,
 * conditions and disputes are part of the content and part of the digest: they can never be dropped silently.
 */
import {SUPPORTING_ADDITION_IDS} from './supportingRegistrations.js';
import { NON_FLAGGING_NOTE_KINDS, STAR_RELEASE_SCHEMA, canonicalJson, contentDigestOf, isSafeText as isV2SafeText } from './starContent.js';

export { STAR_RELEASE_SCHEMA, canonicalJson, contentDigestOf };
export const SUPPORTING_LIBRARY_ID = 'supporting-stars-v1';
export const SUPPORTING_LIBRARY_SCHEMA = 'b3.supporting-star-library/1';
export const SUPPORTING_CONTENT_VERSION = 'supporting-stars-v1';
// Frozen historical cohort (12) in original order: the ten pilot stars, then ta_phu and huu_bat, whose evidence held (thien_khoi
// and thien_viet are excluded). Frozen historical IDs remain stable; canonical additions are listed separately.
export const SUPPORTING_STAR_IDS = Object.freeze([
    'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'van_xuong', 'van_khuc', 'thien_ma', 'ta_phu', 'huu_bat'
]);
export const CANONICAL_SUPPORTING_STAR_IDS = Object.freeze([...SUPPORTING_STAR_IDS, ...SUPPORTING_ADDITION_IDS]);
// Secondary records (record key -> starId): a star's second, separately reviewed general record
// `supporting-stars-v1.<starId>.<scope>`. Owner decision OD-SUP-TQ-01 (docs/planning/adoption/OD-SUP-TQ-01.decision.md):
// Tướng Quân's record bound solely to the 全書 element-list entry, beside its Tân Biên §3.67 primary record. A star is
// served from at most one record: with two releasable records no precedence is adopted and the star stays withheld.
export const SUPPORTING_SECONDARY_RECORDS = Object.freeze({ 'tuong_quan.toan_thu': 'tuong_quan' });
// Fixed section order; `disputes` is the only optional section.
export const SECTION_KEYS = Object.freeze(['overview', 'favourable', 'unfavourable', 'conditions', 'disputes', 'limitations']);
export const SECTION_TITLES = Object.freeze({
    overview: 'Tổng quan',
    favourable: 'Ý nghĩa cát',
    unfavourable: 'Ý nghĩa hung',
    conditions: 'Điều kiện và tương tác',
    disputes: 'Khác biệt nguồn',
    limitations: 'Giới hạn'
});
export const OPTIONAL_SECTIONS = Object.freeze(['disputes']);
// Section key -> editorial field of the packet record.
export const SECTION_FIELDS = Object.freeze({
    overview: 'overviewVi', favourable: 'favourableVi', unfavourable: 'unfavourableVi',
    conditions: 'conditionsVi', disputes: 'disputesVi', limitations: 'limitationsVi'
});
export const CLASSIFICATION_VALUES = Object.freeze(['cat_tinh', 'sat_tinh', 'trung_tinh', 'unclassified']);
export const THEME_POLARITIES = Object.freeze(['favourable', 'unfavourable', 'neutral']);
// Optional attribute keys: present only when a source records them (brightness, governed palace etc. are never carried).
export const ATTRIBUTE_KEYS = Object.freeze(['element', 'dipper', 'transformation']);
// Closed dipper vocabulary (shared with the frontend adapter).
export const DIPPER_VALUES = Object.freeze(['nam_dau', 'bac_dau', 'nam_bac_dau', 'trung_thien_nam_bac_dau', 'unspecified']);
export const SUPPORTING_LIMITS = Object.freeze({
    paragraphsPerSection: { min: 1, max: 8 }, maxChars: 4000, maxTotal: 24000,
    themes: { min: 1, max: 16 }, themeLabel: 200, aliases: { max: 8 }, aliasChars: 40,
    groupVi: 80, elementValues: { min: 1, max: 4 }, elementChars: 20, termVi: 80
});

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const sameKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const isToken = (value, pattern) => typeof value === 'string' && pattern.test(value);
// The V2 safe-text rule plus no C1 control characters (U+0080-U+009F), which the frontend adapter refuses.
// starContent.js isSafeText (main stars) is unchanged.
const C1_CONTROL = /[-]/u;
export const isSupportingSafeText = (value, max) => isV2SafeText(value, max) && !C1_CONTROL.test(value);
const isSafeText = isSupportingSafeText;

/** An editorial field as paragraphs: a string is one paragraph; absent, null or '' is none; an array is kept in order. */
function asParagraphs(value, field) {
    if (value === undefined || value === null || value === '') return [];
    if (typeof value === 'string') return [value];
    if (Array.isArray(value)) return [...value];
    throw new TypeError(`editorial.${field} must be a string or an array of strings`);
}

/**
 * Markers that the record's disputed readings affect (`classification`, an attribute key, `theme:<key>`): the source
 * `affects` list plus the editorial `editorialAffects` links. A dispute the editor classed as a textual variant or a
 * conditional exception (NON_FLAGGING_NOTE_KINDS) flags nothing. Same rule as Star Knowledge V2.
 */
export function supportingDisputedMarkers(record) {
    const list = (value) => (Array.isArray(value) ? value : []);
    return new Set(list(record?.disputedReadings)
        .filter((item) => !NON_FLAGGING_NOTE_KINDS.includes(item?.editorialKind))
        .flatMap((item) => [...list(item?.affects), ...list(item?.editorialAffects)]));
}

/**
 * Deterministic public content of one supporting-star record (contract section 3). Throws on a record that cannot
 * be derived honestly (unknown attribute key, disputes without a disputes text or the reverse); the evaluator turns
 * a throw into RECORD_MALFORMED. No locator, record id, Han text, confidence, evidence or review state is carried.
 */
export function buildSupportingPublicContent(record) {
    const editorial = record.editorial;
    if (!isObject(editorial)) throw new TypeError('record.editorial must be an object');
    const hasDisputes = Array.isArray(record.disputedReadings) && record.disputedReadings.length > 0;
    const disputesText = asParagraphs(editorial.disputesVi, 'disputesVi');
    if (hasDisputes && disputesText.length === 0) throw new TypeError('a record with disputed readings needs editorial.disputesVi');
    if (!hasDisputes && disputesText.length > 0) throw new TypeError('editorial.disputesVi without disputed readings');
    const sections = SECTION_KEYS.filter((key) => key !== 'disputes' || hasDisputes).map((key) => ({
        key, titleVi: SECTION_TITLES[key], paragraphs: asParagraphs(editorial[SECTION_FIELDS[key]], SECTION_FIELDS[key])
    }));
    const disputed = supportingDisputedMarkers(record);
    const attributes = record.attributes ?? {};
    if (!isObject(attributes) || !Object.keys(attributes).every((key) => ATTRIBUTE_KEYS.includes(key))) throw new TypeError('record.attributes carries an unknown key');
    const facts = {};
    if (Object.hasOwn(attributes, 'element')) facts.element = { valuesVi: [...attributes.element.values], disputed: disputed.has('element') };
    if (Object.hasOwn(attributes, 'dipper')) facts.dipper = { value: attributes.dipper.value, disputed: disputed.has('dipper') };
    if (Object.hasOwn(attributes, 'transformation')) facts.transformation = { termVi: attributes.transformation.termVi, disputed: disputed.has('transformation') };
    const classification = record.classification;
    return {
        sections,
        facts: {
            classification: {
                value: classification.value,
                groupVi: classification.groupVi ?? null,
                // The record's own flag can only add a dispute, never remove one.
                disputed: disputed.has('classification') || classification.disputed === true
            },
            aliases: (record.aliases ?? []).map((alias) => alias.name),
            attributes: facts,
            // As for classification, a theme's own `disputed: true` (OD-REV-CLAIMS-01 add-only revision) can only add a dispute.
            themes: record.themes.map((theme) => ({
                key: theme.key, labelVi: theme.labelVi, polarity: theme.polarity, conditional: theme.conditional,
                disputed: disputed.has(`theme:${theme.key}`) || theme.disputed === true
            }))
        }
    };
}

/** Shape and limit problems of a supporting publicContent block (empty array = acceptable). */
export function supportingPublicContentProblems(content) {
    const p = [];
    const L = SUPPORTING_LIMITS;
    if (!sameKeys(content, ['sections', 'facts'])) return ['publicContent must have exactly sections and facts'];
    const { sections, facts } = content;
    if (!Array.isArray(sections)) {
        p.push('sections must be an array');
    } else {
        const keys = sections.map((section) => section?.key);
        const expected = SECTION_KEYS.filter((key) => !OPTIONAL_SECTIONS.includes(key) || keys.includes(key));
        if (keys.length !== expected.length || keys.some((key, i) => key !== expected[i])) p.push(`sections must be ${expected.join(', ')} in that order`);
        let total = 0;
        sections.forEach((section, i) => {
            if (!sameKeys(section, ['key', 'titleVi', 'paragraphs']) || !Object.hasOwn(SECTION_TITLES, section.key) || section.titleVi !== SECTION_TITLES[section.key]) {
                p.push(`section ${i} must have exactly key, titleVi (the fixed title) and paragraphs`);
                return;
            }
            const { paragraphs } = section;
            if (!Array.isArray(paragraphs) || paragraphs.length < L.paragraphsPerSection.min || paragraphs.length > L.paragraphsPerSection.max) {
                p.push(`section ${section.key} must have ${L.paragraphsPerSection.min}-${L.paragraphsPerSection.max} paragraphs`);
                return;
            }
            paragraphs.forEach((text, j) => {
                if (!isSafeText(text, L.maxChars)) p.push(`section ${section.key} paragraph ${j} is empty, too long or unsafe`);
                else total += text.length;
            });
        });
        if (total > L.maxTotal) p.push(`paragraphs exceed ${L.maxTotal} characters in total`);
    }
    if (!sameKeys(facts, ['classification', 'aliases', 'attributes', 'themes'])) return [...p, 'facts must have exactly classification, aliases, attributes, themes'];
    const flag = (fact) => typeof fact?.disputed === 'boolean';
    const c = facts.classification;
    if (!sameKeys(c, ['value', 'groupVi', 'disputed']) || !CLASSIFICATION_VALUES.includes(c.value) || !(c.groupVi === null || isSafeText(c.groupVi, L.groupVi)) || !flag(c)) p.push('facts.classification invalid');
    if (!Array.isArray(facts.aliases) || facts.aliases.length > L.aliases.max || !facts.aliases.every((alias) => isSafeText(alias, L.aliasChars))) p.push('facts.aliases invalid');
    const a = facts.attributes;
    if (!isObject(a) || !Object.keys(a).every((key) => ATTRIBUTE_KEYS.includes(key))) {
        p.push('facts.attributes may carry only element, dipper, transformation');
    } else {
        if (Object.hasOwn(a, 'element') && (!sameKeys(a.element, ['valuesVi', 'disputed']) || !Array.isArray(a.element.valuesVi)
            || a.element.valuesVi.length < L.elementValues.min || a.element.valuesVi.length > L.elementValues.max
            || !a.element.valuesVi.every((v) => isSafeText(v, L.elementChars)) || !flag(a.element))) p.push('facts.attributes.element invalid');
        if (Object.hasOwn(a, 'dipper') && (!sameKeys(a.dipper, ['value', 'disputed']) || !DIPPER_VALUES.includes(a.dipper.value) || !flag(a.dipper))) p.push('facts.attributes.dipper invalid');
        if (Object.hasOwn(a, 'transformation') && (!sameKeys(a.transformation, ['termVi', 'disputed']) || !isSafeText(a.transformation.termVi, L.termVi) || !flag(a.transformation))) p.push('facts.attributes.transformation invalid');
    }
    if (!Array.isArray(facts.themes) || facts.themes.length < L.themes.min || facts.themes.length > L.themes.max
        || !facts.themes.every((t) => sameKeys(t, ['key', 'labelVi', 'polarity', 'conditional', 'disputed']) && isToken(t.key, /^[a-z][a-z0-9_]{2,40}$/)
            && isSafeText(t.labelVi, L.themeLabel) && THEME_POLARITIES.includes(t.polarity) && typeof t.conditional === 'boolean' && flag(t))) p.push('facts.themes invalid');
    else if (new Set(facts.themes.map((t) => t.key)).size !== facts.themes.length) p.push('facts.themes has a duplicate key');
    return p;
}

/**
 * Release-boundary check: everything the public runtime may serve carries NO Han/CJK character
 * (docs/tuvi/STAR_KNOWLEDGE_V2.md "Never present ... Han source text"). The shape check above stays unchanged so registered
 * pre-revision records still compose; a record whose public content still holds Han is simply not releasable.
 */
const HAN_CHARACTER = /[\u3400-\u9fff]/u;
export function supportingReleaseContentProblems(content) {
    const problems = supportingPublicContentProblems(content);
    if (problems.length) return problems;
    return HAN_CHARACTER.test(JSON.stringify(content)) ? ['public content must not carry Han source text'] : [];
}

/** Release-gate library profile (starReleaseGates.js createReleaseEvaluator). */
export const SUPPORTING_STAR_PROFILE = Object.freeze({
    libraryId: SUPPORTING_LIBRARY_ID,
    packetSchema: SUPPORTING_LIBRARY_SCHEMA,
    starIds: CANONICAL_SUPPORTING_STAR_IDS,
    secondaryRecords: SUPPORTING_SECONDARY_RECORDS,
    buildPublicContent: buildSupportingPublicContent,
    publicContentProblems: supportingReleaseContentProblems
});
