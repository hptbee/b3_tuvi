/**
 * Per-record editorial revisions (b3.star-record-revisions/1; docs/tuvi/RELEASE_GOVERNANCE_V2.md, "Per-record editorial
 * revisions"). Pure: takes file TEXTS, reads nothing, writes nothing. Build-time only (the public runtime never imports
 * it).
 *
 * A frozen packet (docs/knowledge/research/star-library-v2/STAR_LIBRARY.json) applies one editorialVersion to every
 * record, so revising one record by reassembly would change all of them. A revision instead patches ONE record's
 * Vietnamese wording, after a committed AI review report motivated it, and every consumer (build, ledger sync and check,
 * review tools) reads the same EFFECTIVE packet: effectiveLibraryText(packetText, revisionsTexts, { reports }).
 *
 * Revisions are release content, not historical research: docs/knowledge/releases/<libraryId>/revisions/
 * REVISIONS-<n>.json, starting at REVISIONS-1.json, applied in numeric order (revisionsDir, revisionFilesProblem).
 * No file means no revision.
 *
 * Rules (fail closed: any problem gives { reason } and callers withhold the whole library):
 *   - a file is { schema: b3.star-record-revisions/1, libraryId, policy?, revisions: [...] }; files are applied in
 *     numeric order (a later file appends; a file is never edited once on main);
 *   - a revision has exactly revisionId (<starId>.r<n>), starId, base, editorialVersion, motivatedBy, patch,
 *     citationsUsed, rationale and author;
 *   - base equals the record as it stands (the packet record, or the output of the previous revision of that star);
 *   - editorialVersion is `<base.editorialVersion>+<revisionId>`;
 *   - motivatedBy names a committed AI review report of that record at base.contentDigest, with its decision;
 *   - main patches carry summaryVi, explainerVi, limitationsVi and themeLabelsVi; supporting patches carry only
 *     the existing Vietnamese section fields, themeLabelsVi and, optionally, claimsPatch (below). Structured claims,
 *     evidence, polarity, gaps and status are otherwise never patched. Every changed digest needs its own genuine
 *     editorial review before publication;
 *   - claimsPatch (supporting library under OD-REV-CLAIMS-01; main library under OD-REV-CLAIMS-02):
 *     On supporting-stars-v1 (OD-REV-CLAIMS-01), claimsPatch is an ADD-ONLY disclosure of a reading the source leaves
 *     unresolved: { addDisputedReadings?, markThemesDisputed?, markCohostUnresolved? } (at least one, no other key).
 *       . addDisputedReadings: new entries { key, affects, editorialKind, note, evidence } whose keys the record does not
 *         have; `affects` names only `classification`, an attribute the record has, or `theme:<existing key>`; every
 *         evidence locator is one the record already cites (same lfSha256) and is listed in citationsUsed. When the
 *         record had no dispute, the same patch must carry disputesVi (buildSupportingPublicContent's disputes section);
 *       . markThemesDisputed: existing theme keys whose public `disputed` is false; each theme gets `disputed: true`
 *         (false -> true only; the content builder lets the flag add a dispute, never remove one);
 *       . markCohostUnresolved: [{ conditionKey, cohostAlternatives }] for a NON-EXECUTABLE condition that names one
 *         cohostStarId: the condition gets cohostStarId null, cohostAlternatives (2-4 distinct lists of distinct star ids, one
 *         containing the former co-host) and cohostBinding UNRESOLVED_SOURCE_ABBREVIATION; every other field of the
 *         condition (evidence, binding, palace, geometry) is kept, so it stays non-executable.
 *     On star-library-v2 (OD-REV-CLAIMS-02, docs/planning/adoption/OD-REV-CLAIMS-02.decision.md), claimsPatch permits only
 *     bounded corrections resolving contradictions between revised prose and frozen structured claims:
 *     { governsOtherVi?, themePolarities?, disputeNotes?, dropExternalDisputes?, gaps? } (at least one, no other key),
 *     and allows motivatedBy to cite a recorded rejection report of base.contentDigest or an ancestor digest in the star's
 *     revision chain. Every failure closes with REVISION_CLAIMS_NOT_ALLOWED / REVISION_CLAIMS_INVALID.
 *   - citationsUsed are locator ids (<source>:<startLine>-<endLine>) already cited by the record: no new citation;
 *   - the patched publicContent passes the shape checks.
 * The revised record gets editorialVersion as above, sourceRevision = sha256(base.sourceRevision + '\n' +
 * sha256(canonicalJson(revision))), publicContent = buildPublicContent(record) and its contentDigest. Every other
 * record stays byte-identical in the returned text.
 */
import { buildPublicContent, canonicalJson, contentDigestOf, isSafeText, publicContentProblems, sha256Hex } from './starContent.js';
import { aiReportPath, readReport } from './aiReleasePolicy.js';
import { parseStrictJson } from './starReleaseGates.js';
import { ATTRIBUTE_KEYS, SUPPORTING_LIBRARY_ID, SECTION_FIELDS, buildSupportingPublicContent, supportingDisputedMarkers, supportingPublicContentProblems } from './supportingStarContent.js';

export const RECORD_REVISIONS_SCHEMA = 'b3.star-record-revisions/1';
export const REVISION_KEYS = Object.freeze(['revisionId', 'starId', 'base', 'editorialVersion', 'motivatedBy', 'patch', 'citationsUsed', 'rationale', 'author']);
export const REVISION_BASE_KEYS = Object.freeze(['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion']);
export const PATCH_KEYS = Object.freeze(['summaryVi', 'explainerVi', 'limitationsVi', 'themeLabelsVi', 'claimsPatch']);
export const SUPPORTING_PATCH_KEYS = Object.freeze([...Object.values(SECTION_FIELDS), 'themeLabelsVi', 'claimsPatch']);
/** OD-REV-CLAIMS-01: the add-only structural operations a supporting revision's claimsPatch may carry. */
export const CLAIMS_PATCH_KEYS = Object.freeze(['addDisputedReadings', 'markThemesDisputed', 'markCohostUnresolved']);
/** OD-REV-CLAIMS-02: the bounded structured-claim correction keys a star-library-v2 revision's claimsPatch may carry. */
export const MAIN_CLAIMS_PATCH_KEYS = Object.freeze(['governsOtherVi', 'themePolarities', 'disputeNotes', 'dropExternalDisputes', 'gaps']);
export const THEME_POLARITIES = Object.freeze(['neutral', 'favourable', 'cautionary']);
export const CLAIMS_DISPUTE_KEYS = Object.freeze(['key', 'affects', 'editorialKind', 'note', 'evidence']);
export const CLAIMS_DISPUTE_KINDS = Object.freeze(['source_reading_uncertainty', 'source_identity_scope', 'textual_variant', 'conditional_exception']);
export const CLAIMS_COHOST_KEYS = Object.freeze(['conditionKey', 'cohostAlternatives']);
export const COHOST_UNRESOLVED_BINDING = 'UNRESOLVED_SOURCE_ABBREVIATION';
export const REVISION_REASONS = Object.freeze({
    REVISIONS_MALFORMED: 'REVISIONS_MALFORMED', REVISION_MALFORMED: 'REVISION_MALFORMED', REVISION_DUPLICATE: 'REVISION_DUPLICATE',
    REVISION_UNKNOWN_STAR: 'REVISION_UNKNOWN_STAR', REVISION_BASE_STALE: 'REVISION_BASE_STALE', REVISION_VERSION_INVALID: 'REVISION_VERSION_INVALID',
    REVISION_PATCH_NOT_ALLOWED: 'REVISION_PATCH_NOT_ALLOWED', REVISION_PATCH_INVALID: 'REVISION_PATCH_INVALID',
    REVISION_CITATION_UNKNOWN: 'REVISION_CITATION_UNKNOWN', REVISION_REPORT_MISSING: 'REVISION_REPORT_MISSING',
    REVISION_REPORT_MISMATCH: 'REVISION_REPORT_MISMATCH', REVISION_CONTENT_INVALID: 'REVISION_CONTENT_INVALID',
    REVISION_CLAIMS_NOT_ALLOWED: 'REVISION_CLAIMS_NOT_ALLOWED', REVISION_CLAIMS_INVALID: 'REVISION_CLAIMS_INVALID'
});
const R = REVISION_REASONS;

/** The revisions directory of a library (release content beside its AI ledger). */
export const revisionsDir = (libraryId) => `docs/knowledge/releases/${libraryId}/revisions`;
/** Revision file names: REVISIONS-1.json, REVISIONS-2.json, ... */
export const REVISION_FILE = /^REVISIONS-([1-9]\d{0,3})\.json$/;
/** Number of a revision file path or name, or null when the name is not a revision file name. */
export const revisionFileNumber = (p) => { const m = REVISION_FILE.exec(String(p).split('/').pop()); return m ? Number(m[1]) : null; };
/**
 * Problem with the set of file names in a revisions directory, or null: every *.json is REVISIONS-<n>.json, and the
 * numbers are exactly 1..N (no gap, no duplicate). An absent or empty directory is fine (no revision).
 */
export function revisionFilesProblem(paths) {
    const names = [...paths].map((p) => String(p).split('/').pop());
    const unexpected = names.filter((n) => revisionFileNumber(n) === null);
    if (unexpected.length) return `${R.REVISIONS_MALFORMED}: unexpected file(s) ${unexpected.join(', ')} (only REVISIONS-<n>.json)`;
    const numbers = names.map(revisionFileNumber).sort((a, b) => a - b);
    if (numbers.some((n, i) => n !== i + 1)) return `${R.REVISIONS_MALFORMED}: files must be numbered REVISIONS-1.json to REVISIONS-${numbers.length}.json with no gap`;
    return null;
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const keysWithin = (value, keys) => isObject(value) && Object.keys(value).every((key) => keys.includes(key));
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const textList = (value, max, maxItems) => Array.isArray(value) && value.length <= maxItems && value.every((v) => text(v, max));
const DIGEST = /^[a-f0-9]{64}$/;
const SLUG = /^[a-z0-9][a-z0-9-]{2,63}$/;
const MODEL = /^[A-Za-z0-9][\w.:/@+-]{0,119}$/;

/** Error carrying a REVISION_REASONS code (effectiveLibraryText throws it; applyRecordRevisions returns { reason }). */
export class RevisionError extends Error {
    constructor(reason, detail) { super(`${reason}: ${detail}`); this.reason = reason; this.detail = detail; }
}
const fail = (reason, detail) => { throw new RevisionError(reason, detail); };

/** Locator ids (<source>:<startLine>-<endLine>) of every evidence locator anywhere in a record. */
export function recordLocatorIds(record) {
    const ids = new Set();
    const walk = (value) => {
        if (Array.isArray(value)) value.forEach(walk);
        else if (isObject(value)) {
            if (typeof value.source === 'string' && Number.isInteger(value.startLine) && Number.isInteger(value.endLine)) ids.add(`${value.source}:${value.startLine}-${value.endLine}`);
            Object.values(value).forEach(walk);
        }
    };
    walk(record);
    return ids;
}

/** Revisions of one file text, shape-checked (file level). */
function revisionsOf(source, libraryId) {
    let file;
    try { file = parseStrictJson(String(source).replace(/\r\n/g, '\n')); } catch { fail(R.REVISIONS_MALFORMED, 'not strict JSON'); }
    if (!keysWithin(file, ['schema', 'libraryId', 'policy', 'revisions']) || file.schema !== RECORD_REVISIONS_SCHEMA || file.libraryId !== libraryId
        || !Array.isArray(file.revisions) || (file.policy !== undefined && typeof file.policy !== 'string')) fail(R.REVISIONS_MALFORMED, `schema ${RECORD_REVISIONS_SCHEMA} for ${libraryId} expected`);
    return file.revisions;
}

/** Shape problems of one revision (reason or null), before it is matched against the record. */
function revisionShape(rev) {
    if (!exactKeys(rev, REVISION_KEYS)) return R.REVISION_MALFORMED;
    const ok = typeof rev.starId === 'string' && /^[a-z_][a-z0-9_]{0,31}$/.test(rev.starId) && typeof rev.revisionId === 'string' && new RegExp(`^${rev.starId}\\.r[1-9]\\d{0,2}$`).test(rev.revisionId)
        && exactKeys(rev.base, REVISION_BASE_KEYS) && typeof rev.base.recordId === 'string' && DIGEST.test(rev.base.contentDigest ?? '') && DIGEST.test(rev.base.sourceRevision ?? '')
        && typeof rev.base.editorialVersion === 'string' && typeof rev.editorialVersion === 'string'
        && exactKeys(rev.motivatedBy, ['reportPath', 'reviewedDigest', 'decision']) && typeof rev.motivatedBy.reportPath === 'string'
        && DIGEST.test(rev.motivatedBy.reviewedDigest ?? '') && ['approved', 'rejected'].includes(rev.motivatedBy.decision)
        && Array.isArray(rev.citationsUsed) && rev.citationsUsed.length > 0 && rev.citationsUsed.every((c) => typeof c === 'string' && /^[A-Za-z0-9_.-]+:\d+-\d+$/.test(c))
        && new Set(rev.citationsUsed).size === rev.citationsUsed.length
        && Array.isArray(rev.rationale) && rev.rationale.length > 0 && rev.rationale.every((x) => exactKeys(x, ['finding', 'change']) && text(x.finding, 2000) && text(x.change, 2000))
        && exactKeys(rev.author, ['kind', 'agent', 'model', 'method']) && rev.author.kind === 'ai-agent' && typeof rev.author.agent === 'string' && SLUG.test(rev.author.agent)
        && typeof rev.author.model === 'string' && MODEL.test(rev.author.model) && text(rev.author.method, 2000)
        && isObject(rev.patch);
    return ok ? null : R.REVISION_MALFORMED;
}

/** Applies one shape-checked revision to a clone of `record` (the record as it stands). */
function applyOne(record, rev, { libraryId, reports, ancestorDigests }) {
    const current = { recordId: record.recordId, contentDigest: record.contentDigest, sourceRevision: record.sourceRevision, editorialVersion: record.editorialVersion };
    if (canonicalJson(current) !== canonicalJson(rev.base)) fail(R.REVISION_BASE_STALE, `${rev.revisionId}: base does not equal the record as it stands`);
    if (rev.editorialVersion !== `${rev.base.editorialVersion}+${rev.revisionId}`) fail(R.REVISION_VERSION_INVALID, `${rev.revisionId}: editorialVersion must be ${rev.base.editorialVersion}+${rev.revisionId}`);
    const supporting = libraryId === SUPPORTING_LIBRARY_ID;
    // The motivating review: a committed report of this record at the base digest (or, for main-library claimsPatch under
    // OD-REV-CLAIMS-02, an ancestor rejection digest of the same star), with that decision.
    const m = rev.motivatedBy;
    const canCiteAncestor = !supporting && isObject(rev.patch) && Object.hasOwn(rev.patch, 'claimsPatch') && ancestorDigests?.get(rev.starId)?.has(m.reviewedDigest);
    const digestOk = m.reviewedDigest === rev.base.contentDigest || (canCiteAncestor && m.decision === 'rejected');
    if (!digestOk || m.reportPath !== aiReportPath(libraryId, rev.starId, m.reviewedDigest)) fail(R.REVISION_REPORT_MISMATCH, `${rev.revisionId}: motivatedBy must name the report of the base digest`);
    const reportText = isObject(reports) && typeof reports[m.reportPath] === 'string' ? reports[m.reportPath] : null;
    if (reportText === null) fail(R.REVISION_REPORT_MISSING, `${rev.revisionId}: ${m.reportPath} is not committed`);
    const report = readReport(reportText);
    if (report.reason || report.value.starId !== rev.starId || report.value.libraryId !== libraryId || report.value.reviewedDigest !== m.reviewedDigest || report.value.decision !== m.decision) {
        fail(R.REVISION_REPORT_MISMATCH, `${rev.revisionId}: the report does not match motivatedBy (${report.reason ?? 'fields differ'})`);
    }
    // Patch: whitelisted keys only, existing theme keys only.
    const patch = rev.patch;
    const keys = Object.keys(patch);
    const allowed = supporting ? SUPPORTING_PATCH_KEYS : PATCH_KEYS;
    if (keys.length === 0 || !keys.every((key) => allowed.includes(key))) fail(R.REVISION_PATCH_NOT_ALLOWED, `${rev.revisionId}: patch keys must be among ${allowed.join(', ')}`);
    const themeKeys = record.themes.map((t) => t.key);
    const patchOk = (patch.summaryVi === undefined || text(patch.summaryVi, 4000))
        && (patch.explainerVi === undefined || textList(patch.explainerVi, 4000, 24))
        && (supporting || patch.limitationsVi === undefined || textList(patch.limitationsVi, 4000, 24))
        && (patch.themeLabelsVi === undefined || (isObject(patch.themeLabelsVi) && Object.keys(patch.themeLabelsVi).length > 0
            && Object.entries(patch.themeLabelsVi).every(([k, v]) => themeKeys.includes(k) && text(v, 200))));
    if (!patchOk) fail(R.REVISION_PATCH_INVALID, `${rev.revisionId}: patch values invalid, or a theme key the record does not have`);
    if (supporting && keys.some(key => key !== 'themeLabelsVi' && key !== 'claimsPatch' && !(text(patch[key], 4000) || textList(patch[key], 4000, 8)))) {
        fail(R.REVISION_PATCH_INVALID, `${rev.revisionId}: supporting sections must be text or bounded paragraph arrays`);
    }
    const cited = recordLocatorIds(record);
    const unknown = rev.citationsUsed.filter((c) => !cited.has(c));
    if (unknown.length) fail(R.REVISION_CITATION_UNKNOWN, `${rev.revisionId}: ${unknown.join(', ')} not cited by the record`);
    // Apply to a clone.
    const next = JSON.parse(JSON.stringify(record));
    if (Object.hasOwn(patch, 'claimsPatch')) (supporting ? applyClaimsPatch : applyMainClaimsPatch)(next, record, rev);
    if (patch.summaryVi !== undefined) { next.editorial.summaryVi = patch.summaryVi; next.editorial.wordingSha256 = sha256Hex(patch.summaryVi); }
    if (patch.explainerVi !== undefined) next.editorial.explainerVi = [...patch.explainerVi];
    if (supporting) {
        for (const field of Object.values(SECTION_FIELDS)) if (Object.hasOwn(patch, field)) next.editorial[field] = structuredClone(patch[field]);
    } else if (patch.limitationsVi !== undefined) next.limitationsVi = [...patch.limitationsVi];
    if (patch.themeLabelsVi !== undefined) {
        for (const theme of next.themes) if (Object.hasOwn(patch.themeLabelsVi, theme.key)) theme.labelVi = patch.themeLabelsVi[theme.key];
        if (isObject(next.editorial.themeLabelsVi)) for (const [k, v] of Object.entries(patch.themeLabelsVi)) next.editorial.themeLabelsVi[k] = v;
    }
    next.editorialVersion = rev.editorialVersion;
    next.sourceRevision = sha256Hex(`${rev.base.sourceRevision}\n${sha256Hex(canonicalJson(rev))}`);
    let content;
    try { content = supporting ? buildSupportingPublicContent(next) : buildPublicContent(next); } catch { fail(R.REVISION_CONTENT_INVALID, `${rev.revisionId}: public content cannot be derived`); }
    const problems = supporting ? supportingPublicContentProblems(content) : publicContentProblems(content);
    if (problems.length) fail(R.REVISION_CONTENT_INVALID, `${rev.revisionId}: ${problems.join('; ')}`);
    next.publicContent = content;
    next.contentDigest = contentDigestOf(content);
    return next;
}

const STAR_ID = /^[a-z_][a-z0-9_]{0,31}$/;
const locatorId = (l) => `${l.source}:${l.startLine}-${l.endLine}`;
/** lfSha256 of every evidence locator the record cites, by locator id (null when one id carries two hashes). */
function citedHashes(record) {
    const out = new Map();
    const walk = (value) => {
        if (Array.isArray(value)) value.forEach(walk);
        else if (isObject(value)) {
            if (typeof value.source === 'string' && Number.isInteger(value.startLine) && Number.isInteger(value.endLine)) {
                const id = locatorId(value);
                out.set(id, out.has(id) && out.get(id) !== value.lfSha256 ? null : value.lfSha256);
            }
            Object.values(value).forEach(walk);
        }
    };
    walk(record);
    return out;
}
/** Not executable: a SOURCE_PROSE_ONLY condition, or one with a `*Binding` ending in NOT_EXECUTABLE; never `executable: true`. */
const nonExecutable = (c) => isObject(c) && c.executable !== true
    && (c.kind === 'SOURCE_PROSE_ONLY' || Object.entries(c).some(([k, v]) => /binding$/i.test(k) && typeof v === 'string' && /NOT_EXECUTABLE$/.test(v)));

/**
 * OD-REV-CLAIMS-01 add-only structural patch (supporting library only). Mutates `next` (a clone of `record`, the
 * record as it stands) and validates against `record`. Throws a RevisionError for anything that is not one of the
 * three add-only disclosures.
 */
function applyClaimsPatch(next, record, rev) {
    const c = rev.patch.claimsPatch;
    const id = rev.revisionId;
    const invalid = (detail) => fail(R.REVISION_CLAIMS_INVALID, `${id}: ${detail}`);
    if (!isObject(c) || Object.keys(c).length === 0 || !keysWithin(c, CLAIMS_PATCH_KEYS)) fail(R.REVISION_CLAIMS_NOT_ALLOWED, `${id}: claimsPatch keys must be among ${CLAIMS_PATCH_KEYS.join(', ')}`);
    const themeKeys = record.themes.map((t) => t.key);
    const baseMarkers = supportingDisputedMarkers(record);
    const baseDisputes = Array.isArray(record.disputedReadings) ? record.disputedReadings : [];
    if (c.addDisputedReadings !== undefined) {
        const list = c.addDisputedReadings;
        if (!Array.isArray(list) || list.length === 0 || list.length > 8) invalid('addDisputedReadings must list 1-8 entries');
        const existing = new Set(baseDisputes.map((d) => d?.key));
        const added = new Set();
        const hashes = citedHashes(record);
        const allowedMarkers = new Set(['classification', ...ATTRIBUTE_KEYS.filter((k) => Object.hasOwn(record.attributes ?? {}, k)), ...themeKeys.map((k) => `theme:${k}`)]);
        for (const d of list) {
            if (!exactKeys(d, CLAIMS_DISPUTE_KEYS)) fail(R.REVISION_CLAIMS_NOT_ALLOWED, `${id}: a dispute has exactly ${CLAIMS_DISPUTE_KEYS.join(', ')}`);
            if (typeof d.key !== 'string' || !/^[a-z][a-z0-9_]{2,63}$/.test(d.key)) invalid('dispute key invalid');
            if (existing.has(d.key) || added.has(d.key)) invalid(`dispute ${d.key} already exists (disputes are added, never edited)`);
            added.add(d.key);
            if (!Array.isArray(d.affects) || d.affects.length > 8 || new Set(d.affects).size !== d.affects.length || !d.affects.every((m) => allowedMarkers.has(m))) invalid(`dispute ${d.key}: affects names a marker the record does not have`);
            if (!CLAIMS_DISPUTE_KINDS.includes(d.editorialKind)) invalid(`dispute ${d.key}: editorialKind must be one of ${CLAIMS_DISPUTE_KINDS.join(', ')}`);
            if (!text(d.note, 2000)) invalid(`dispute ${d.key}: note required`);
            if (!Array.isArray(d.evidence) || d.evidence.length === 0 || d.evidence.length > 8) invalid(`dispute ${d.key}: 1-8 evidence locators`);
            for (const e of d.evidence) {
                if (!exactKeys(e, ['source', 'startLine', 'endLine', 'lfSha256']) || typeof e.source !== 'string' || !Number.isInteger(e.startLine) || !Number.isInteger(e.endLine)) invalid(`dispute ${d.key}: evidence locator shape`);
                const lid = locatorId(e);
                if (!hashes.has(lid) || !rev.citationsUsed.includes(lid)) fail(R.REVISION_CITATION_UNKNOWN, `${id}: dispute ${d.key} cites ${lid}, which the record does not cite or citationsUsed does not list`);
                if (hashes.get(lid) !== e.lfSha256) fail(R.REVISION_CITATION_UNKNOWN, `${id}: dispute ${d.key} evidence ${lid} differs from the record's locator`);
            }
        }
        if (baseDisputes.length === 0 && !Object.hasOwn(rev.patch, 'disputesVi')) invalid('a record without disputes that gains one needs disputesVi in the same patch');
        next.disputedReadings = [...baseDisputes.map((d) => structuredClone(d)), ...list.map((d) => structuredClone(d))];
    }
    if (c.markThemesDisputed !== undefined) {
        const list = c.markThemesDisputed;
        if (!Array.isArray(list) || list.length === 0 || new Set(list).size !== list.length || !list.every((k) => themeKeys.includes(k))) invalid('markThemesDisputed must list distinct existing theme keys');
        for (const key of list) {
            const theme = record.themes.find((t) => t.key === key);
            if (theme.disputed === true || baseMarkers.has(`theme:${key}`)) invalid(`theme ${key} is already disputed (false -> true only)`);
            next.themes.find((t) => t.key === key).disputed = true;
        }
    }
    if (c.markCohostUnresolved !== undefined) {
        const list = c.markCohostUnresolved;
        if (!Array.isArray(list) || list.length === 0) invalid('markCohostUnresolved must list 1 or more conditions');
        const seen = new Set();
        for (const op of list) {
            if (!exactKeys(op, CLAIMS_COHOST_KEYS)) fail(R.REVISION_CLAIMS_NOT_ALLOWED, `${id}: a cohost operation has exactly ${CLAIMS_COHOST_KEYS.join(', ')}`);
            const matches = (record.conditions ?? []).filter((x) => x?.key === op.conditionKey);
            if (typeof op.conditionKey !== 'string' || matches.length !== 1 || seen.has(op.conditionKey)) invalid(`condition ${op.conditionKey} must name exactly one existing condition, once`);
            seen.add(op.conditionKey);
            const base = matches[0];
            if (typeof base.cohostStarId !== 'string' || Object.hasOwn(base, 'cohostAlternatives') || Object.hasOwn(base, 'cohostBinding')) invalid(`condition ${op.conditionKey} must name one resolved cohostStarId`);
            if (!nonExecutable(base)) invalid(`condition ${op.conditionKey} is executable; only a non-executable condition may be marked unresolved`);
            const alts = op.cohostAlternatives;
            const okAlt = (a) => Array.isArray(a) && a.length >= 1 && a.length <= 4 && a.every((s) => typeof s === 'string' && STAR_ID.test(s))
                && new Set(a).size === a.length;
            if (!Array.isArray(alts) || alts.length < 2 || alts.length > 4 || !alts.every(okAlt) || new Set(alts.map((a) => a.join(','))).size !== alts.length
                || !alts.some((a) => a.includes(base.cohostStarId))) invalid(`condition ${op.conditionKey}: cohostAlternatives must be 2-4 distinct lists of distinct star ids, one containing ${base.cohostStarId}`);
            const target = next.conditions.find((x) => x.key === op.conditionKey);
            target.cohostStarId = null;
            target.cohostAlternatives = alts.map((a) => [...a]);
            target.cohostBinding = COHOST_UNRESOLVED_BINDING;
        }
    }
}

/**
 * OD-REV-CLAIMS-02 bounded structured-claim corrections (star-library-v2 only). Mutates `next` and validates strictly
 * against `record` and `rev.citationsUsed`, failing closed on any unauthorized key or unsupported claim.
 */
function applyMainClaimsPatch(next, record, rev) {
    const c = rev.patch.claimsPatch;
    const id = rev.revisionId;
    const invalid = (detail) => fail(R.REVISION_CLAIMS_INVALID, `${id}: ${detail}`);
    if (!isObject(c) || Object.keys(c).length === 0 || !keysWithin(c, MAIN_CLAIMS_PATCH_KEYS)) {
        fail(R.REVISION_CLAIMS_NOT_ALLOWED, `${id}: claimsPatch keys must be among ${MAIN_CLAIMS_PATCH_KEYS.join(', ')}`);
    }
    if (c.governsOtherVi !== undefined) {
        if (!isSafeText(c.governsOtherVi, 400)) invalid('governsOtherVi must be safe non-empty text (<= 400 chars)');
        const governs = record.attributes?.governs;
        if (!isObject(governs) || !Array.isArray(governs.evidence) || governs.evidence.length === 0) invalid('governs attribute lacks cited evidence');
        if (!governs.evidence.every((e) => rev.citationsUsed.includes(locatorId(e)))) fail(R.REVISION_CITATION_UNKNOWN, `${id}: governsOtherVi requires all governs evidence locators in citationsUsed`);
        if (c.governsOtherVi === governs.otherVi) invalid('governsOtherVi must differ from existing value');
        next.attributes.governs.otherVi = c.governsOtherVi;
    }
    if (c.themePolarities !== undefined) {
        if (!isObject(c.themePolarities) || Object.keys(c.themePolarities).length === 0) invalid('themePolarities must be a non-empty object');
        for (const [k, pol] of Object.entries(c.themePolarities)) {
            const baseTheme = (record.themes ?? []).find((t) => t.key === k);
            if (!baseTheme) invalid(`unknown theme key ${k}`);
            if (!THEME_POLARITIES.includes(pol)) invalid(`invalid polarity ${pol} for theme ${k}`);
            if (pol === baseTheme.polarity) invalid(`theme ${k} already has polarity ${pol}`);
            if (!Array.isArray(baseTheme.evidence) || baseTheme.evidence.length === 0 || !baseTheme.evidence.every((e) => rev.citationsUsed.includes(locatorId(e)))) {
                fail(R.REVISION_CITATION_UNKNOWN, `${id}: theme ${k} polarity change requires all theme evidence locators in citationsUsed`);
            }
            next.themes.find((t) => t.key === k).polarity = pol;
        }
    }
    if (c.disputeNotes !== undefined) {
        const baseNotes = record.editorial?.disputeNotes;
        if (!isObject(c.disputeNotes) || Object.keys(c.disputeNotes).length === 0 || !isObject(baseNotes)) invalid('disputeNotes requires existing editorial.disputeNotes');
        for (const [k, val] of Object.entries(c.disputeNotes)) {
            if (!Object.hasOwn(baseNotes, k)) invalid(`unknown disputeNote key ${k}`);
            if (val === null) delete next.editorial.disputeNotes[k];
            else if (isSafeText(val, 600) && val !== baseNotes[k]?.textVi) next.editorial.disputeNotes[k].textVi = val;
            else invalid(`disputeNotes.${k} must be null or changed safe text (<= 600 chars)`);
        }
    }
    if (c.dropExternalDisputes !== undefined) {
        if (c.dropExternalDisputes !== true) invalid('dropExternalDisputes must be strictly true');
        const hasExtDispute = Array.isArray(record.disputedReadings) && record.disputedReadings.some((d) => Array.isArray(d?.externalEvidence) && d.externalEvidence.length > 0);
        if (!hasExtDispute) invalid('no external-evidence dispute exists on the base record');
        next.disputedReadings = next.disputedReadings.filter((d) => !(Array.isArray(d?.externalEvidence) && d.externalEvidence.length > 0));
        for (const item of [...Object.values(next.attributes ?? {}), ...(next.themes ?? [])]) {
            if (!isObject(item?.sourceCheck)) continue;
            delete item.sourceCheck.externalWitnesses;
            if (typeof item.sourceCheck.note === 'string' && /WS1|new dispute/i.test(item.sourceCheck.note)) {
                item.sourceCheck.note = 'External uncommitted witness note removed under OD-REV-CLAIMS-02.';
            }
        }
        if (Array.isArray(next.sourceCorrections)) {
            next.sourceCorrections = next.sourceCorrections.filter((sc) => !(sc?.kind === 'missing_alternative' && typeof sc?.correction === 'string' && /external,\s*uncommitted/i.test(sc.correction)));
        }
    }
    if (c.gaps !== undefined) {
        const baseGaps = record.gaps;
        if (!Array.isArray(baseGaps) || !Array.isArray(c.gaps) || c.gaps.length === 0 || c.gaps.length >= baseGaps.length || !c.gaps.every((g) => isSafeText(g, 500))) {
            invalid('gaps must be a non-empty strict subset of existing record gaps');
        }
        let idx = -1;
        for (const g of c.gaps) {
            idx = baseGaps.indexOf(g, idx + 1);
            if (idx === -1) invalid('gaps must be a strict ordered subset of existing record gaps');
        }
        next.gaps = [...c.gaps];
    }
}

/**
 * Audit helper (tests comparing an effective record with its registered one): `record` with the structured fields that
 * the OD-REV-CLAIMS-01 claimsPatches of its star's revisions may have added removed: the added disputes (by key), the
 * `disputed` flag of the marked themes, and cohostStarId / cohostAlternatives / cohostBinding of the marked conditions.
 * Applied to both sides, every other structured field must still be equal. `revisions` are revision file texts or
 * parsed revisions. Pure; returns a clone.
 */
export function withoutClaimsDisclosure(record, revisions) {
    const list = [...(revisions ?? [])].flatMap((x) => (typeof x === 'string' ? parseStrictJson(x.replace(/\r\n/g, '\n')).revisions : [x]));
    const patches = list.filter((rev) => rev?.starId === record.starId && record.recordId === `${SUPPORTING_LIBRARY_ID}.${rev.starId}` && isObject(rev.patch?.claimsPatch)).map((rev) => rev.patch.claimsPatch);
    const x = structuredClone(record);
    const disputeKeys = new Set(patches.flatMap((c) => (c.addDisputedReadings ?? []).map((d) => d.key)));
    const themeKeys = new Set(patches.flatMap((c) => c.markThemesDisputed ?? []));
    const conditionKeys = new Set(patches.flatMap((c) => (c.markCohostUnresolved ?? []).map((op) => op.conditionKey)));
    if (Array.isArray(x.disputedReadings)) x.disputedReadings = x.disputedReadings.filter((d) => !disputeKeys.has(d?.key));
    for (const theme of x.themes ?? []) if (themeKeys.has(theme.key)) delete theme.disputed;
    for (const c of x.conditions ?? []) if (conditionKeys.has(c.key)) { delete c.cohostStarId; delete c.cohostAlternatives; delete c.cohostBinding; }
    return x;
}

/**
 * The effective packet text: `packetText` with every revision of `revisionsTexts` (one text or a list of texts, applied
 * in order; null / [] = none) applied. Returns the packet text unchanged when there is no revision. Throws a
 * RevisionError on any problem. Records that no revision touches keep their exact JSON (the packet is re-serialized
 * with 2-space JSON, as committed; only revised records change).
 * @param {string} packetText the committed packet
 * @param {string|string[]|null} revisionsTexts revision file texts
 * @param {{ reports?: Record<string,string>, starIds?: readonly string[] }} options committed report texts by path
 */
export function effectiveLibraryText(packetText, revisionsTexts, { reports = {}, starIds } = {}) {
    const texts = (Array.isArray(revisionsTexts) ? revisionsTexts : [revisionsTexts]).filter((t) => t !== null && t !== undefined);
    if (texts.length === 0 || packetText === null || packetText === undefined) return packetText;
    const packet = JSON.parse(String(packetText).replace(/\r\n/g, '\n'));
    const revisions = texts.flatMap((t) => revisionsOf(t, packet.libraryId));
    if (revisions.length === 0) return packetText;
    const ids = new Set();
    // A revision names a star, so it targets that star's primary record only: a secondary record
    // (`<libraryId>.<starId>.<scope>`, OD-SUP-TQ-01) is never revised through this path.
    const isSecondary = (r) => typeof r?.recordId === 'string' && r.recordId.startsWith(`${packet.libraryId}.${r.starId}.`);
    const byStar = new Map(packet.records.map((r, i) => [r, i]).filter(([r]) => !isSecondary(r)).map(([r, i]) => [r.starId, i]));
    const ancestorDigests = new Map();
    for (const rev of revisions) {
        const shape = revisionShape(rev);
        if (shape) fail(shape, `${rev?.revisionId ?? '?'}: keys or field shapes invalid`);
        if (ids.has(rev.revisionId)) fail(R.REVISION_DUPLICATE, rev.revisionId);
        ids.add(rev.revisionId);
        if (!byStar.has(rev.starId) || (starIds && !starIds.includes(rev.starId))) fail(R.REVISION_UNKNOWN_STAR, rev.starId);
        const i = byStar.get(rev.starId);
        const prevDigest = packet.records[i].contentDigest;
        packet.records[i] = applyOne(packet.records[i], rev, { libraryId: packet.libraryId, reports, ancestorDigests });
        if (!ancestorDigests.has(rev.starId)) ancestorDigests.set(rev.starId, new Set());
        ancestorDigests.get(rev.starId).add(prevDigest);
    }
    return `${JSON.stringify(packet, null, 2)}\n`;
}

/** Structured form of effectiveLibraryText: { text, revisionIds } or { reason, detail } (never throws on content). */
export function applyRecordRevisions(packetText, revisionsTexts, options = {}) {
    try {
        const textOut = effectiveLibraryText(packetText, revisionsTexts, options);
        const ids = (Array.isArray(revisionsTexts) ? revisionsTexts : [revisionsTexts]).filter((t) => t !== null && t !== undefined)
            .flatMap((t) => { try { return parseStrictJson(String(t).replace(/\r\n/g, '\n')).revisions.map((r) => r.revisionId); } catch { return []; } });
        return { text: textOut, revisionIds: ids };
    } catch (error) {
        if (error instanceof RevisionError) return { reason: error.reason, detail: error.detail };
        return { reason: R.REVISIONS_MALFORMED, detail: 'the packet or a revision file is not JSON' };
    }
}
