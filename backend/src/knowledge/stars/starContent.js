/**
 * Star Knowledge V2 — public content derivation and digest (pure; no file access).
 *
 * One definition shared by the packet assembler and validator (docs/knowledge/research/star-library-v2),
 * the release-gate evaluator, the build script and the runtime. `publicContent` is exactly what the API
 * would serve for a released star; `contentDigest` (sha256 of its canonical JSON) is what the release reviewer
 * approves. Any text change changes the digest and voids earlier approvals.
 */
import crypto from 'node:crypto';

export const STAR_LIBRARY_V2_SCHEMA = 'b3.star-library/2';
export const STAR_LIBRARY_V2_ID = 'star-library-v2';
export const CONTENT_VERSION = 'star-library-v2';
// Runtime artifacts backend/src/knowledge/stars/star-release.v2.json and supporting-star-release.v1.json (derived by
// backend/scripts/buildStarRelease.mjs under release policy V2, docs/tuvi/RELEASE_GOVERNANCE_V2.md). The runtimes
// accept only this schema; the earlier `b3.star-release/1` (human four-gate policy) is history and fails closed.
export const STAR_RELEASE_SCHEMA = 'b3.star-release/2';
export const LEGACY_STAR_RELEASE_SCHEMA = 'b3.star-release/1';
// Revision 3 (OD-P2-01..04, docs/tuvi/RELEASE_GOVERNANCE_V2.md "Revision 3"): the release criteria of revision 2 are
// unchanged; the AI reviewer registry is b3.ai-reviewers/2 (owner record or recorded owner delegation) and Fable is an
// escalation reviewer. The runtimes accept only this policy id.
export const RELEASE_POLICY = 'b3-release-policy/3';
// Exact top-level keys of a b3.star-release/2 artifact (the runtimes refuse any other key set).
export const RELEASE_ARTIFACT_KEYS = Object.freeze(['schema', 'policy', 'libraryId', 'contentVersion', 'derivedFrom', 'stars']);
// OD-REL-04: the one disclosure sentence carried by a released entry whose source authentication is unresolved.
export const PROVENANCE_NOTE_VI = 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
export const PUBLIC_SOURCE_AUTHENTICATION = Object.freeze(['unverified', 'authenticated']);
/** Public provenance of a released entry: `unverified` always carries the fixed disclosure; nothing else is public. */
export const publicProvenance = (sourceAuthentication) => (sourceAuthentication === 'authenticated'
    ? { sourceAuthentication: 'authenticated' }
    : { sourceAuthentication: 'unverified', noteVi: PROVENANCE_NOTE_VI });
/** True only for exactly one of the two publicProvenance shapes (the runtimes fail closed on anything else). */
export function isPublicProvenance(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const keys = Object.keys(value).sort().join(',');
    if (value.sourceAuthentication === 'authenticated') return keys === 'sourceAuthentication';
    return value.sourceAuthentication === 'unverified' && keys === 'noteVi,sourceAuthentication' && value.noteVi === PROVENANCE_NOTE_VI;
}
// Same order and set as the V1 library (Juan2 per-star blocks); a test pins equality with V1 and the catalog.
export const STAR_IDS = Object.freeze([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
]);
export const FACT_KEYS = Object.freeze(['element', 'dipper', 'transformation', 'governs']);
// Limits of the merged frontend adapter (frontend/src/tuvi/starKnowledge.js, normalizeStarKnowledge).
export const PARAGRAPH_LIMITS = Object.freeze({ min: 1, max: 24, maxChars: 4000, maxTotal: 24000 });
export const CONTENT_DIGEST_METHOD = 'sha256 hex of the canonical JSON of publicContent (object keys sorted recursively, no whitespace, UTF-8)';

export const sha256Hex = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');

/** Canonical JSON: object keys sorted by code unit, arrays in order, no whitespace. Rejects non-JSON values. */
export function canonicalJson(value) {
    if (value === null) return 'null';
    const t = typeof value;
    if (t === 'boolean') return value ? 'true' : 'false';
    if (t === 'string') return JSON.stringify(value);
    if (t === 'number') {
        if (!Number.isFinite(value)) throw new TypeError('canonicalJson: non-finite number');
        return String(value);
    }
    if (t === 'object') {
        if (Array.isArray(value)) {
            const len = value.length;
            if (len === 0) return '[]';
            let out = '[' + canonicalJson(value[0]);
            for (let i = 1; i < len; i += 1) out += ',' + canonicalJson(value[i]);
            return out + ']';
        }
        const proto = Object.getPrototypeOf(value);
        if (proto === Object.prototype || proto === null) {
            const keys = Object.keys(value);
            const len = keys.length;
            if (len === 0) return '{}';
            let sorted = true;
            for (let i = 1; i < len; i += 1) {
                if (keys[i - 1] > keys[i]) { sorted = false; break; }
            }
            if (!sorted) keys.sort();
            let out = '{' + JSON.stringify(keys[0]) + ':' + canonicalJson(value[keys[0]]);
            for (let i = 1; i < len; i += 1) {
                const k = keys[i];
                out += ',' + JSON.stringify(k) + ':' + canonicalJson(value[k]);
            }
            return out + '}';
        }
    }
    throw new TypeError(`canonicalJson: unsupported value of type ${t}`);
}

export const contentDigestOf = (publicContent) => sha256Hex(canonicalJson(publicContent));

const asList = (value) => (value === undefined || value === null ? [] : Array.isArray(value) ? value : [value]);

/**
 * Attribute keys and `theme:<key>` markers that the record's disputed readings affect: the source `affects` list plus
 * the editorial `editorialAffects` links (a dispute the editor tied to a theme). A withdrawn dispute flags nothing.
 */
export function disputedMarkers(record) {
    const list = (value) => (Array.isArray(value) ? value : []);
    return new Set((record?.disputedReadings || [])
        .filter((item) => !NON_FLAGGING_NOTE_KINDS.includes(item?.editorialKind))
        .flatMap((item) => [...list(item?.affects), ...list(item?.editorialAffects)]));
}
// Editorial note kinds that describe a textual variant or a conditional exception rather than a disagreement about
// the fact; a dispute the editor classed this way flags nothing (`editorialKind` on the dispute).
export const NON_FLAGGING_NOTE_KINDS = Object.freeze(['textual_variant', 'conditional_exception']);

/**
 * Deterministic public content of one V2 record: paragraphs = summaryVi, explainerVi (zero or more), limitationsVi;
 * facts = element, dipper, transformation, governs and themes, each with a `disputed` flag. No locator, record id,
 * confidence, review state or evidence is carried.
 */
export function buildPublicContent(record) {
    const editorial = record.editorial;
    const attributes = record.attributes;
    const disputed = disputedMarkers(record);
    return {
        paragraphs: [editorial.summaryVi, ...asList(editorial.explainerVi), ...record.limitationsVi],
        facts: {
            element: { valuesVi: [...attributes.element.values], disputed: disputed.has('element') },
            dipper: { value: attributes.dipper.value, disputed: disputed.has('dipper') },
            transformation: { termVi: attributes.transformation?.termVi ?? null, disputed: disputed.has('transformation') },
            governs: {
                palaceIds: [...(attributes.governs?.palaceIds ?? [])],
                otherVi: attributes.governs?.otherVi ?? null,
                disputed: disputed.has('governs')
            },
            themes: record.themes.map((theme) => ({
                key: theme.key, labelVi: theme.labelVi, polarity: theme.polarity, disputed: disputed.has(`theme:${theme.key}`)
            }))
        }
    };
}

const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u;
/** Same rule as the adapter's safeString: non-blank, bounded, no angle brackets, no control characters except tab/LF/CR. */
export const isSafeText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max
    && !/[<>]/u.test(value) && !CONTROL.test(value);

const sameKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));

// A regex test only on an actual string (RegExp.test would coerce arrays and numbers).
const isToken = (value, pattern) => typeof value === 'string' && pattern.test(value);

/** Shape and adapter-limit problems of a publicContent block (empty array = acceptable). */
export function publicContentProblems(content) {
    const p = [];
    if (!sameKeys(content, ['paragraphs', 'facts'])) return ['publicContent must have exactly paragraphs and facts'];
    const { paragraphs, facts } = content;
    if (!Array.isArray(paragraphs) || paragraphs.length < PARAGRAPH_LIMITS.min || paragraphs.length > PARAGRAPH_LIMITS.max) {
        p.push(`paragraphs must be ${PARAGRAPH_LIMITS.min}-${PARAGRAPH_LIMITS.max} strings`);
    } else {
        paragraphs.forEach((text, index) => { if (!isSafeText(text, PARAGRAPH_LIMITS.maxChars)) p.push(`paragraph ${index} is empty, too long or unsafe`); });
        if (paragraphs.every((text) => typeof text === 'string') && paragraphs.reduce((n, text) => n + text.length, 0) > PARAGRAPH_LIMITS.maxTotal) {
            p.push(`paragraphs exceed ${PARAGRAPH_LIMITS.maxTotal} characters in total`);
        }
    }
    if (!sameKeys(facts, ['element', 'dipper', 'transformation', 'governs', 'themes'])) return [...p, 'facts must have exactly element, dipper, transformation, governs, themes'];
    const flag = (fact) => typeof fact?.disputed === 'boolean';
    if (!sameKeys(facts.element, ['valuesVi', 'disputed']) || !Array.isArray(facts.element.valuesVi) || !facts.element.valuesVi.every((v) => isSafeText(v, 20)) || !flag(facts.element)) p.push('facts.element invalid');
    if (!sameKeys(facts.dipper, ['value', 'disputed']) || !isToken(facts.dipper.value, /^[a-z_]{1,40}$/) || !flag(facts.dipper)) p.push('facts.dipper invalid');
    if (!sameKeys(facts.transformation, ['termVi', 'disputed']) || !(facts.transformation.termVi === null || isSafeText(facts.transformation.termVi, 80)) || !flag(facts.transformation)) p.push('facts.transformation invalid');
    if (!sameKeys(facts.governs, ['palaceIds', 'otherVi', 'disputed']) || !Array.isArray(facts.governs.palaceIds)
        || !facts.governs.palaceIds.every((id) => isToken(id, /^[a-z_]{1,20}$/)) || !(facts.governs.otherVi === null || isSafeText(facts.governs.otherVi, 400)) || !flag(facts.governs)) p.push('facts.governs invalid');
    if (!Array.isArray(facts.themes) || facts.themes.length > 12 || !facts.themes.every((t) => sameKeys(t, ['key', 'labelVi', 'polarity', 'disputed'])
        && isToken(t.key, /^[a-z][a-z0-9_]{2,40}$/) && isSafeText(t.labelVi, 200) && ['neutral', 'favourable', 'cautionary'].includes(t.polarity) && flag(t))) p.push('facts.themes invalid');
    return p;
}
