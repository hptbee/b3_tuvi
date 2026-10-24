/**
 * Contextual publication V1 under release policy V2, revision 3 (`b3-release-policy/3`, docs/tuvi/RELEASE_GOVERNANCE_V2.md;
 * docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md). Pure: takes file TEXTS, reads nothing, writes nothing. Build-time only:
 * the public runtime (contextualReleaseRuntime.js, routes) never imports this module.
 *
 * The release packet is DERIVED in memory from two committed texts, never committed itself:
 *   - the contextual profile backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json (the trees);
 *   - the editorial docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json (the Vietnamese text).
 * One record per profile entry whose editorial entry exists and agrees with it on the labels (classification,
 * polarity, publicationRestriction, claimRef) and whose board verdict may ever be enabled. Each record is a release
 * unit (contextualContent.js) keyed by its candidate id (= entryId = editorialRef). A record with no editorial entry,
 * disagreeing labels or a never-enabled verdict is left out and so withheld (RECORD_MISSING), with a derivation problem
 * the build reports.
 *
 * The AI verification is EXACTLY release policy V2: createAiReleaseEvaluator of aiReleasePolicy.js over a contextual
 * base (readPacket, recordProblem). Same ledger schema (b3.ai-release-ledger/1, docs/knowledge/releases/
 * contextual-stars-v2/ai-release-ledger.json), same AI reviewer registry, rubric, report schema, reason codes,
 * regression (Rule G) checks, statuses and fail-closed rules. In the shared schemas the record key `starId` holds the
 * candidate id for this library (`recordId` = `contextual-stars-v2.<candidateId>`, report path
 * `ai-reviews/<candidateId>-<digest12>.json`).
 */
import committedProfile from '../semantics/profiles/b3-contextual-stars.v2.json' with { type: 'json' };
import { REASONS, createAiReleaseEvaluator } from '../stars/aiReleasePolicy.js';
import { parseStrictJson } from '../stars/starReleaseGates.js';
import {
    CONTEXTUAL_LIBRARY_ID, CONTEXTUAL_PROFILE_ID, CONTEXTUAL_PROFILE_VERSION, EDITORIAL_SCHEMA, RELEASE_PACKET_SCHEMA,
    buildContextualPublicContent, contextualPublicContentProblems, contextualServedTexts, editorialSha256Of, entrySha256Of, unitDigestOf
} from './contextualContent.js';

// Verdicts the profile never enables (K: REJECTED, ABSTAIN_INSUFFICIENT_EVIDENCE); such an entry has no release unit.
export const NEVER_RELEASED_VERDICTS = Object.freeze(['REJECTED', 'ABSTAIN_INSUFFICIENT_EVIDENCE']);
const LABELS = Object.freeze(['classification', 'polarity', 'publicationRestriction', 'claimRef']);
const CANDIDATE_ID = /^CSI-v[12]-[a-z][a-z0-9_]{1,47}-[a-z][a-z0-9_]{1,31}-\d{2}$/;
const RECORD_KEYS = Object.freeze(['recordId', 'starId', 'contentDigest', 'sourceRevision', 'editorialVersion', 'entrySha256', 'editorialSha256', 'publicContent']);

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const exactKeys = (value, keys) => isObject(value) && Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
const isDigest = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Candidate ids of the committed profile, in profile order (the evaluator's record set). */
export const CONTEXTUAL_CANDIDATE_IDS = Object.freeze(committedProfile.entries.map((e) => e.entryId));

function parse(text) {
    if (text === null || text === undefined) return { missing: true };
    try { return { value: parseStrictJson(text.replace(/\r\n/g, '\n')) }; } catch { return { malformed: true }; }
}

/**
 * Derives the release packet from the profile and editorial texts.
 * @returns {{ packet: object|null, packetText: string|null, problems: Array<{ candidateId, problem }>, fileProblem: string|null }}
 *   packetText is null when a file is missing (PACKET_MISSING) and '{}' when one is malformed (PACKET_MALFORMED).
 */
export function deriveContextualPacket(profileText, editorialText) {
    const profile = parse(profileText);
    const editorial = parse(editorialText);
    if (profile.missing || editorial.missing) return { packet: null, packetText: null, problems: [], fileProblem: 'profile or editorial missing' };
    const p = profile.value;
    const e = editorial.value;
    const profileOk = isObject(p) && p.profileId === CONTEXTUAL_PROFILE_ID && p.version === CONTEXTUAL_PROFILE_VERSION && Array.isArray(p.entries) && p.entries.every(isObject);
    const editorialOk = isObject(e) && e.schema === EDITORIAL_SCHEMA && isObject(e.entries) && typeof e.revision !== 'undefined';
    if (profile.malformed || editorial.malformed || !profileOk || !editorialOk) return { packet: null, packetText: '{}', problems: [], fileProblem: 'profile or editorial malformed' };
    const problems = [];
    const records = [];
    for (const entry of p.entries) {
        const candidateId = entry.entryId;
        if (typeof candidateId !== 'string' || !CANDIDATE_ID.test(candidateId)) { problems.push({ candidateId: String(candidateId), problem: 'invalid entry id' }); continue; }
        if (entry.editorialRef !== candidateId) { problems.push({ candidateId, problem: 'editorialRef is not the entry id' }); continue; }
        if (NEVER_RELEASED_VERDICTS.includes(entry.boardVerdict)) { problems.push({ candidateId, problem: `board verdict ${entry.boardVerdict} is never released` }); continue; }
        const text = Object.hasOwn(e.entries, candidateId) ? e.entries[candidateId] : null;
        if (!isObject(text) || text.candidateId !== candidateId) { problems.push({ candidateId, problem: 'no editorial entry' }); continue; }
        // The editorial file names a publication restriction by its code only (the entry holds { code, note }).
        const label = (source, key) => (key === 'publicationRestriction' && isObject(source[key]) ? source[key].code : source[key]) ?? null;
        const disagreeing = LABELS.filter((key) => !sameJson(label(entry, key), label(text, key)));
        if (disagreeing.length) { problems.push({ candidateId, problem: `editorial labels disagree with the entry: ${disagreeing.join(', ')}` }); continue; }
        let record;
        try {
            const entrySha256 = entrySha256Of(entry);
            const editorialSha256 = editorialSha256Of(text);
            const publicContent = buildContextualPublicContent(entry, text);
            record = {
                recordId: `${CONTEXTUAL_LIBRARY_ID}.${candidateId}`, starId: candidateId,
                contentDigest: unitDigestOf({ candidateId, entrySha256, editorialSha256, publicContent }),
                // Identity fields of the shared ledger schema, content-addressed: the entry and the editorial entry.
                sourceRevision: entrySha256, editorialVersion: editorialSha256,
                entrySha256, editorialSha256, publicContent
            };
        } catch {
            problems.push({ candidateId, problem: 'entry or editorial is not plain JSON' });
            continue;
        }
        records.push(record);
    }
    const packet = { schema: RELEASE_PACKET_SCHEMA, libraryId: CONTEXTUAL_LIBRARY_ID, profileId: p.profileId, profileVersion: p.version, editorialRevision: e.revision, records };
    return { packet, packetText: JSON.stringify(packet), problems, fileProblem: null };
}

/** The contextual base of createAiReleaseEvaluator: packet reading and record integrity for release units. */
export function createContextualBase(candidateIds = CONTEXTUAL_CANDIDATE_IDS) {
    if (!Array.isArray(candidateIds) || candidateIds.length === 0 || !candidateIds.every((id) => typeof id === 'string' && CANDIDATE_ID.test(id)) || new Set(candidateIds).size !== candidateIds.length) {
        throw new TypeError('createContextualBase: invalid candidate ids');
    }
    const starIds = Object.freeze([...candidateIds]);
    function readPacket(source) {
        const parsed = parse(source);
        if (parsed.missing) return { reason: REASONS.PACKET_MISSING };
        const lib = parsed.value;
        if (parsed.malformed || !isObject(lib) || lib.schema !== RELEASE_PACKET_SCHEMA || lib.libraryId !== CONTEXTUAL_LIBRARY_ID || !Array.isArray(lib.records)) return { reason: REASONS.PACKET_MALFORMED };
        const ids = lib.records.map((r) => r?.starId);
        if (new Set(ids).size !== ids.length) return { reason: REASONS.PACKET_MALFORMED };
        return { value: new Map(lib.records.map((r) => [r.starId, r])) };
    }
    /** RECORD_MISSING, RECORD_MALFORMED, CONTENT_DIGEST_INVALID or null. */
    function recordProblem(record) {
        if (!record) return REASONS.RECORD_MISSING;
        if (!exactKeys(record, RECORD_KEYS) || record.recordId !== `${CONTEXTUAL_LIBRARY_ID}.${record.starId}` || !isDigest(record.contentDigest)
            || !isDigest(record.entrySha256) || !isDigest(record.editorialSha256) || record.sourceRevision !== record.entrySha256 || record.editorialVersion !== record.editorialSha256) return REASONS.RECORD_MALFORMED;
        try {
            if (contextualPublicContentProblems(record.publicContent).length) return REASONS.RECORD_MALFORMED;
            if (unitDigestOf({ candidateId: record.starId, entrySha256: record.entrySha256, editorialSha256: record.editorialSha256, publicContent: record.publicContent }) !== record.contentDigest) return REASONS.CONTENT_DIGEST_INVALID;
        } catch {
            return REASONS.RECORD_MALFORMED;
        }
        return null;
    }
    return Object.freeze({ libraryId: CONTEXTUAL_LIBRARY_ID, starIds, readPacket, recordProblem });
}

/** Release policy V2 evaluator of the contextual library (same API as the star evaluators). */
export function createContextualAiEvaluator(candidateIds = CONTEXTUAL_CANDIDATE_IDS) {
    return createAiReleaseEvaluator({ base: createContextualBase(candidateIds), servedTexts: contextualServedTexts });
}
export const contextualAiReleaseEvaluator = createContextualAiEvaluator();
