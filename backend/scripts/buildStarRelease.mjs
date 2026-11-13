// Derives the star release runtime artifacts under release policy V2, revision 3 (`b3-release-policy/3`,
// docs/tuvi/RELEASE_GOVERNANCE_V2.md) from each library's packet, AI release ledger and committed AI review reports, the
// AI reviewer registry and the shared authorized (human) reviewers:
//   Star Knowledge V2            backend/src/knowledge/stars/star-release.v2.json          (docs/tuvi/STAR_KNOWLEDGE_V2.md)
//   Supporting Star Knowledge V1 backend/src/knowledge/stars/supporting-star-release.v1.json (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md)
//   node scripts/buildStarRelease.mjs                report: per-star publication state, WITHHELD reasons and the
//                                                    internal rights status (both libraries; never written anywhere)
//   node scripts/buildStarRelease.mjs --write        write both artifacts
//   node scripts/buildStarRelease.mjs --check        exit 1 if an artifact is stale, an AI ledger is out of sync or a
//                                                    legacy (V1) human ledger fails validation
//   node scripts/buildStarRelease.mjs --sync-ledger  align AI ledger identity fields (recordId, starId, contentDigest,
//                                                    sourceRevision, editorialVersion) with each packet; creates missing
//                                                    entries with no decision and both statuses UNRESOLVED. It NEVER
//                                                    writes, edits or removes a decision or a status.
// A record is released automatically once it passes integrity, regression validation and AI editorial verification
// (OD-REL-02); publicContent, contentDigest and provenance appear ONLY for released records, so while nothing is verified
// the image carries no draft text. The legacy V1 human ledgers (review-ledger.json) are kept, still validated here and
// append-only (scripts/release/check-star-ledger.mjs), and no longer consulted. A missing packet withholds every star of
// that library (report, --write); --check and --sync-ledger fail on it. --check skips the supporting library only when
// none of its files exists in the root. Run from backend/ or the repository root.
import {composeSupportingPacket} from '../src/knowledge/stars/supportingAdditions.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CONTENT_VERSION, LEGACY_STAR_RELEASE_SCHEMA, RELEASE_POLICY, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_RELEASE_SCHEMA, publicProvenance, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { SUPPORTING_CONTENT_VERSION, SUPPORTING_LIBRARY_ID, CANONICAL_SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import { GATES, RELEASE_LEDGER_SCHEMA, parseStrictJson, starLibraryV2Evaluator, supportingStarEvaluator } from '../src/knowledge/stars/starReleaseGates.js';
import { applyRecordRevisions, revisionFileNumber, revisionFilesProblem, revisionsDir } from '../src/knowledge/stars/recordRevisions.js';
import {
    AI_RELEASE_LEDGER_SCHEMA, AI_REVIEWERS_PATH, UNRESOLVED_STATUS, aiLedgerPath, aiReviewsDir, mainAiReleaseEvaluator, supportingAiReleaseEvaluator
} from '../src/knowledge/stars/aiReleasePolicy.js';

// STAR_RELEASE_ROOT points the CLI at another checkout (tests use a temporary copy); the default is this repository.
export const REPO_ROOT = path.resolve(process.env.STAR_RELEASE_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const REVIEWERS_PATH = 'docs/knowledge/releases/authorized-reviewers.json';
export const PATHS = Object.freeze({
    packet: 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
    ledger: 'docs/knowledge/releases/star-library-v2/review-ledger.json',
    reviewers: REVIEWERS_PATH,
    aiLedger: aiLedgerPath(STAR_LIBRARY_V2_ID),
    aiReviewers: AI_REVIEWERS_PATH,
    artifact: 'backend/src/knowledge/stars/star-release.v2.json'
});
export const SUPPORTING_PATHS = Object.freeze({
    packet: 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json',
    ledger: 'docs/knowledge/releases/supporting-stars-v1/review-ledger.json',
    reviewers: REVIEWERS_PATH,
    aiLedger: aiLedgerPath(SUPPORTING_LIBRARY_ID),
    aiReviewers: AI_REVIEWERS_PATH,
    artifact: 'backend/src/knowledge/stars/supporting-star-release.v1.json'
});
// Legacy V1 ledger policies (history; the V1 ledgers are no longer consulted).
export const LEDGER_POLICY = 'Append-only human review decisions per record and gate. Only authorized human reviewers (authorized-reviewers.json) record decisions, each bound to the record contentDigest it reviewed; an AI agent never writes a decision. Identity fields are kept in sync with the packet by buildStarRelease.mjs --sync-ledger, which never touches decisions. See docs/tuvi/STAR_KNOWLEDGE_V2.md.';
export const SUPPORTING_LEDGER_POLICY = 'Append-only human review decisions per record and gate. Only authorized human reviewers (authorized-reviewers.json) record decisions, each bound to the record contentDigest it reviewed; an AI agent never writes a decision. Identity fields are kept in sync with the packet by buildStarRelease.mjs --sync-ledger, which never touches decisions. See docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md.';
export const AI_LEDGER_POLICY = 'Release policy V2, revision 3 (b3-release-policy/3, docs/tuvi/RELEASE_GOVERNANCE_V2.md). One entry per record: identity fields kept in sync with the packet by backend/scripts/buildStarRelease.mjs --sync-ledger (which never touches a decision or a status); an append-only aiVerification list of AI editorial decisions, each bound to the contentDigest it reviewed and to its committed report under ai-reviews/, appended only by scripts/release/record-ai-review.mjs from a report produced in a separate review session by a profile registered in ../ai-reviewers.json (an AI review is never a human approval); sourceAuthentication (UNRESOLVED or AUTHENTICATED) and rights (UNRESOLVED, CLEARED or NOT_REQUIRED), which start UNRESOLVED and change only with a basis recorded by the bootstrap owner or an authorized human product owner (recordedBy, recordedAt), never by an AI. Rights stay internal.';

/** The libraries this script builds, in report order. `evaluator` is policy V2; `legacyEvaluator` is the V1 human gates (history). */
export const LIBRARIES = Object.freeze({
    starLibraryV2: Object.freeze({
        libraryId: STAR_LIBRARY_V2_ID, contentVersion: CONTENT_VERSION, starIds: STAR_IDS, paths: PATHS, reviewsDir: aiReviewsDir(STAR_LIBRARY_V2_ID),
        revisionsDir: revisionsDir(STAR_LIBRARY_V2_ID),
        policy: LEDGER_POLICY, aiPolicy: AI_LEDGER_POLICY, evaluator: mainAiReleaseEvaluator, legacyEvaluator: starLibraryV2Evaluator
    }),
    supportingStarsV1: Object.freeze({
        libraryId: SUPPORTING_LIBRARY_ID, contentVersion: SUPPORTING_CONTENT_VERSION, starIds: CANONICAL_SUPPORTING_STAR_IDS, paths: SUPPORTING_PATHS, reviewsDir: aiReviewsDir(SUPPORTING_LIBRARY_ID),
        // The same per-record revision convention; no revision file exists for this library yet.
        revisionsDir: revisionsDir(SUPPORTING_LIBRARY_ID),
        policy: SUPPORTING_LEDGER_POLICY, aiPolicy: AI_LEDGER_POLICY, evaluator: supportingAiReleaseEvaluator, legacyEvaluator: supportingStarEvaluator
    })
});

const lf = (value) => value.replace(/\r\n/g, '\n');
/** True when any path component below `root` up to and including `rel` is a symbolic link (or junction). */
export function symlinkedUnder(root, rel) {
    let current = path.resolve(root);
    for (const part of rel.split(/[\\/]/).filter(Boolean)) {
        current = path.join(current, part);
        let stat;
        try { stat = fs.lstatSync(current); } catch { return false; }
        if (stat.isSymbolicLink()) return true;
    }
    return false;
}
// Governance inputs are read only as regular files reached without a symlink below the root; anything else is
// refused (read as missing, so the library fails closed) and reported by --write and --check.
const readText = (root, rel) => {
    if (symlinkedUnder(root, rel)) return null;
    const file = path.join(root, rel);
    try { if (!fs.lstatSync(file).isFile()) return null; } catch { return null; }
    return lf(fs.readFileSync(file, 'utf8'));
};
export const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

/**
 * Committed AI review reports of one library, keyed by repository path (POSIX), LF text. Only regular `*.json` files
 * directly under the library's ai-reviews/ directory count; a symlink or any other entry is ignored (a decision that
 * references it then fails AI_REPORT_MISSING). A symlinked ai-reviews/ directory yields no report at all.
 */
export function readReports(library, root = REPO_ROOT) {
    const dir = path.join(root, library.reviewsDir);
    if (symlinkedUnder(root, library.reviewsDir)) return {};
    let stat;
    try { stat = fs.lstatSync(dir); } catch { return {}; }
    if (!stat.isDirectory() || stat.isSymbolicLink()) return {};
    const reports = {};
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
        if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
        reports[`${library.reviewsDir}/${entry.name}`] = lf(fs.readFileSync(path.join(dir, entry.name), 'utf8'));
    }
    return reports;
}

/**
 * Per-record revision files of one library (docs/knowledge/releases/<libraryId>/revisions/REVISIONS-<n>.json), keyed by
 * repository path (POSIX), LF text, in numeric order. Every *.json of the directory is returned, so a misnamed file is
 * seen (revisionFilesProblem refuses it); an absent or symlinked directory yields none (a symlink is reported apart).
 */
export function readRevisions(library, root = REPO_ROOT) {
    if (!library.revisionsDir || symlinkedUnder(root, library.revisionsDir)) return {};
    const dir = path.join(root, library.revisionsDir);
    let entries;
    try { if (!fs.lstatSync(dir).isDirectory()) return {}; entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return {}; }
    const order = (name) => revisionFileNumber(name) ?? Number.MAX_SAFE_INTEGER;
    return Object.fromEntries(entries.filter((e) => e.isFile() && e.name.endsWith('.json')).sort((a, b) => order(a.name) - order(b.name) || (a.name < b.name ? -1 : 1))
        .map((e) => [`${library.revisionsDir}/${e.name}`, lf(fs.readFileSync(path.join(dir, e.name), 'utf8'))]));
}

/**
 * The effective packet of one library: the committed packet with its per-record revisions applied
 * (recordRevisions.js). { packet, revisionProblem }: on any revision problem the packet is '{}' (every record of the
 * library withheld as PACKET_MALFORMED) and revisionProblem names the reason.
 */
export function effectivePacket(library, rawPacket, revisions = {}, reports = {}) {
    const texts = Object.values(revisions ?? {});
    const names = revisionFilesProblem(Object.keys(revisions ?? {}));
    if (names) return { packet: '{}', revisionProblem: names };
    if (rawPacket === null || texts.length === 0) return { packet: rawPacket, revisionProblem: null };
    const applied = applyRecordRevisions(rawPacket, texts, { reports, starIds: library.starIds });
    return applied.reason ? { packet: '{}', revisionProblem: `${applied.reason} (${applied.detail})` } : { packet: applied.text, revisionProblem: null };
}

/**
 * Texts (null = missing) of one library: the EFFECTIVE packet (revisions applied; rawPacket is the committed one), the
 * legacy ledger, the AI ledger, both reviewer files, its reports and its revision files. Every consumer (build, ledger
 * sync and check, review tools) reads the packet through here, so all see the same records.
 */
export function readLibraryInputs(library, root = REPO_ROOT) {
    const rawPacket = readText(root, library.paths.packet);
    let canonicalPacket = rawPacket;
    if (library.libraryId === SUPPORTING_LIBRARY_ID) {
        try { canonicalPacket = composeSupportingPacket(rawPacket, p => readText(root,p)); }
        catch (error) { return {packet:'{}',rawPacket,revisions:{},revisionProblem:error.message,ledger:readText(root,library.paths.ledger),reviewers:readText(root,library.paths.reviewers),aiLedger:readText(root,library.paths.aiLedger),aiReviewers:readText(root,library.paths.aiReviewers),reports:readReports(library,root)}; }
    }
    const reports = readReports(library, root);
    const revisions = readRevisions(library, root);
    const { packet, revisionProblem } = effectivePacket(library, canonicalPacket, revisions, reports);
    return {
        packet, rawPacket, revisions, revisionProblem, ledger: readText(root, library.paths.ledger), reviewers: readText(root, library.paths.reviewers),
        aiLedger: readText(root, library.paths.aiLedger), aiReviewers: readText(root, library.paths.aiReviewers), reports
    };
}
export const readInputs = (root = REPO_ROOT) => readLibraryInputs(LIBRARIES.starLibraryV2, root);
export const readSupportingInputs = (root = REPO_ROOT) => readLibraryInputs(LIBRARIES.supportingStarsV1, root);

/** sha256 of the concatenation, in path order, of `<path>\n<sha256 of the LF report text>\n` (empty set = sha256 of ''). */
export function reportsSha256(reports = {}) {
    const entries = Object.entries(reports ?? {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return sha256Hex(entries.map(([p, value]) => `${p}\n${sha256Hex(typeof value === 'string' ? lf(value) : '')}\n`).join(''));
}

/**
 * The evaluation result a star is served from: its only eligible record (primary or declared secondary), else null.
 * Two eligible records of one star are withheld, because no precedence between them is adopted (OD-SUP-TQ-01).
 */
export function servedResultOf(results, starId) {
    const eligible = results.filter((result) => result.starId === starId && result.eligible);
    return eligible.length === 1 ? eligible[0] : null;
}

/** Pure derivation for one library: { artifact, evaluation }. Content and provenance are copied only for released records. */
export function deriveRelease(library, texts, { now = Date.now() } = {}) {
    const inputs = { packet: texts.packet ?? null, aiLedger: texts.aiLedger ?? null, aiReviewers: texts.aiReviewers ?? null, reviewers: texts.reviewers ?? null, reports: texts.reports ?? {} };
    const evaluation = library.evaluator.evaluate({ ...inputs, now });
    const records = new Map();
    if (!evaluation.fileReasons.length) for (const record of JSON.parse(inputs.packet).records) records.set(library.evaluator.recordKeyOf(record), record);
    const hash = (value) => (value === null || value === undefined ? null : sha256Hex(value));
    const artifact = {
        schema: STAR_RELEASE_SCHEMA,
        policy: RELEASE_POLICY,
        libraryId: library.libraryId,
        contentVersion: library.contentVersion,
        derivedFrom: {
            packetSha256: hash(inputs.packet), aiLedgerSha256: hash(inputs.aiLedger), aiReviewersSha256: hash(inputs.aiReviewers),
            reviewersSha256: hash(inputs.reviewers), reportsSha256: reportsSha256(inputs.reports), revisionsSha256: reportsSha256(texts.revisions ?? {})
        },
        // The rights status is internal (OD-REL-03): never copied here.
        // One item per star. A star is released when exactly one of its records (its primary record and any declared
        // secondary record, OD-SUP-TQ-01) is eligible; with two eligible records no precedence is adopted, so it is withheld.
        stars: library.starIds.map((starId) => {
            const result = servedResultOf(evaluation.records, starId);
            return result
                ? { starId, publication: 'released', contentDigest: result.contentDigest, publicContent: records.get(result.recordKey ?? starId).publicContent, provenance: publicProvenance(result.provenance.sourceAuthentication) }
                : { starId, publication: 'withheld' };
        })
    };
    return { artifact, evaluation };
}
/** Star Knowledge V2 derivation. `now` is the build time (ms). */
export const deriveStarRelease = (texts, options) => deriveRelease(LIBRARIES.starLibraryV2, texts, options);
/** Supporting Star Knowledge V1 derivation. */
export const deriveSupportingStarRelease = (texts, options) => deriveRelease(LIBRARIES.supportingStarsV1, texts, options);
export { LEGACY_STAR_RELEASE_SCHEMA };

/** Reviewer, profile, decision and status timestamps later than `now` (each is a --write / --check failure). */
export function futureTimestamps(texts, now = Date.now()) {
    const problems = [];
    const later = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value)) && Date.parse(value) > now;
    const each = (source, fn) => { try { if (typeof source === 'string') fn(parseStrictJson(source)); } catch { /* malformed files are reported by the evaluator */ } };
    each(texts.reviewers, (file) => { for (const r of file.reviewers ?? []) if (later(r?.addedAt)) problems.push(`reviewer ${r.reviewerId}: addedAt ${r.addedAt} is later than the build time`); });
    each(texts.aiReviewers, (file) => { for (const p of file.profiles ?? []) if (later(p?.registration?.registeredAt)) problems.push(`AI profile ${p.profileId}: registeredAt ${p.registration.registeredAt} is later than the build time`); });
    each(texts.ledger, (file) => {
        for (const e of file.entries ?? []) for (const gate of GATES) for (const d of e?.gates?.[gate] ?? []) {
            if (later(d?.reviewedAt)) problems.push(`${e.starId}.${gate}: reviewedAt ${d.reviewedAt} is later than the build time`);
        }
    });
    each(texts.aiLedger, (file) => {
        for (const e of file.entries ?? []) {
            for (const d of Array.isArray(e?.aiVerification) ? e.aiVerification : []) if (later(d?.reviewedAt)) problems.push(`${e.starId}.aiVerification: reviewedAt ${d.reviewedAt} is later than the build time`);
            for (const key of ['sourceAuthentication', 'rights']) if (later(e?.[key]?.recordedAt)) problems.push(`${e.starId}.${key}: recordedAt ${e[key].recordedAt} is later than the build time`);
        }
    });
    return problems;
}

// ---------------------------------------------------------------- AI ledgers (policy V2)

const verificationOf = (ledger) => Object.fromEntries((ledger?.entries ?? []).map((e) => [e.recordId, { aiVerification: e.aiVerification, sourceAuthentication: e.sourceAuthentication, rights: e.rights }]));

/**
 * One library's AI ledger with identity fields aligned to the packet. Refuses (throws) unless the current AI ledger
 * passes the full validation: no duplicate, unknown, mismatched or malformed entry. It never drops an entry; a missing
 * one is created with no decision and both statuses UNRESOLVED. It asserts every decision and status is unchanged.
 */
export function syncAiLedger(library, packetText, aiLedgerText) {
    const packet = JSON.parse(packetText);
    let current = null;
    if (aiLedgerText !== null && aiLedgerText !== undefined) {
        const checked = library.evaluator.readLedger(aiLedgerText);
        if (checked.reason) throw new Error(checked.starId ? `duplicate AI ledger entry for ${checked.starId}` : `AI ledger fails validation (${checked.reason})`);
        current = parseStrictJson(aiLedgerText);
    }
    const { evaluator } = library;
    const keyOfEntry = (entry) => (typeof entry?.recordId === 'string' && entry.recordId.startsWith(`${library.libraryId}.`) ? entry.recordId.slice(library.libraryId.length + 1) : entry?.starId);
    const existing = new Map((current?.entries ?? []).map((entry) => [keyOfEntry(entry), entry]));
    const synced = {
        schema: AI_RELEASE_LEDGER_SCHEMA,
        libraryId: library.libraryId,
        policy: current?.policy ?? library.aiPolicy,
        // One entry per record key: each star's primary record, then any declared secondary record.
        // A declared secondary record gets an entry only when the packet carries it.
        entries: (evaluator.recordKeys ?? library.starIds).filter((key) => library.starIds.includes(key) || packet.records.some((item) => evaluator.recordKeyOf(item) === key)).map((key) => {
            const record = packet.records.find((item) => evaluator.recordKeyOf(item) === key);
            if (!record) throw new Error(`packet has no record for ${key}`);
            const before = existing.get(key);
            return {
                recordId: record.recordId, starId: record.starId, contentDigest: record.contentDigest, sourceRevision: record.sourceRevision, editorialVersion: record.editorialVersion,
                aiVerification: before?.aiVerification ?? [],
                sourceAuthentication: before?.sourceAuthentication ?? { ...UNRESOLVED_STATUS },
                rights: before?.rights ?? { ...UNRESOLVED_STATUS }
            };
        })
    };
    if (current && synced.entries.length < current.entries.length) throw new Error('sync would drop an AI ledger entry');
    const before = verificationOf(current);
    const after = verificationOf(synced);
    for (const [recordId, value] of Object.entries(before)) if (JSON.stringify(value) !== JSON.stringify(after[recordId])) throw new Error(`sync would change the decisions or statuses of ${recordId}`);
    return synced;
}
export const syncMainAiLedger = (packetText, aiLedgerText) => syncAiLedger(LIBRARIES.starLibraryV2, packetText, aiLedgerText);
export const syncSupportingAiLedger = (packetText, aiLedgerText) => syncAiLedger(LIBRARIES.supportingStarsV1, packetText, aiLedgerText);

/** One library's AI ledger identity drift against its packet (empty = in sync). Duplicates get their own message. */
export function aiLedgerDrift(library, packetText, aiLedgerText) {
    const ledgerPath = library.paths.aiLedger;
    if (packetText === null || aiLedgerText === null) return [`${library.libraryId}: packet or AI ledger missing`];
    const checked = library.evaluator.readLedger(aiLedgerText);
    if (checked.reason === 'AI_LEDGER_DUPLICATE_ENTRY') return [`${ledgerPath} has a duplicate entry for ${checked.starId}`];
    if (checked.reason) return [`${ledgerPath} fails validation (${checked.reason})`];
    let synced;
    try { synced = syncAiLedger(library, packetText, aiLedgerText); } catch (error) { return [`${ledgerPath}: ${error.message}`]; }
    return serialize(synced) === aiLedgerText ? [] : [`${ledgerPath} is out of sync with the packet: run scripts/buildStarRelease.mjs --sync-ledger`];
}

// ---------------------------------------------------------------- legacy V1 human ledgers (history, validated only)

const decisionsOf = (ledger) => Object.fromEntries((ledger?.entries ?? []).map((e) => [e.starId, e.gates]));

/**
 * LEGACY (policy V1): one library's human ledger with identity fields aligned to the packet. Kept for the V1 evaluator's
 * history and its tests; the CLI no longer syncs V1 ledgers. Refuses on any validation reason and never touches a decision.
 */
export function syncLegacyLedger(library, packetText, ledgerText) {
    const packet = JSON.parse(packetText);
    let current = null;
    if (ledgerText !== null) {
        const checked = library.legacyEvaluator.readLedger(ledgerText);
        if (checked.reason) throw new Error(checked.starId ? `duplicate ledger entry for ${checked.starId}` : `ledger fails validation (${checked.reason})`);
        current = parseStrictJson(ledgerText);
    }
    const existing = new Map((current?.entries ?? []).map((entry) => [entry.starId, entry]));
    const synced = {
        schema: RELEASE_LEDGER_SCHEMA,
        libraryId: library.libraryId,
        policy: current?.policy ?? library.policy,
        entries: library.starIds.map((starId) => {
            const record = packet.records.find((item) => item.starId === starId);
            if (!record) throw new Error(`packet has no record for ${starId}`);
            const gates = existing.get(starId)?.gates ?? Object.fromEntries(GATES.map((gate) => [gate, []]));
            return { recordId: record.recordId, starId, contentDigest: record.contentDigest, sourceRevision: record.sourceRevision, editorialVersion: record.editorialVersion, gates };
        })
    };
    if (current && synced.entries.length < current.entries.length) throw new Error('sync would drop a ledger entry');
    const before = decisionsOf(current);
    const after = decisionsOf(synced);
    for (const [starId, gates] of Object.entries(before)) if (JSON.stringify(gates) !== JSON.stringify(after[starId])) throw new Error(`sync would change the decisions of ${starId}`);
    return synced;
}
/** LEGACY (policy V1) Star Knowledge V2 human ledger sync (test fixtures for the V1 evaluator). */
export const syncLedger = (packetText, ledgerText) => syncLegacyLedger(LIBRARIES.starLibraryV2, packetText, ledgerText);
/** LEGACY (policy V1) supporting human ledger sync (test fixtures for the V1 evaluator). */
export const syncSupportingLedger = (packetText, ledgerText) => syncLegacyLedger(LIBRARIES.supportingStarsV1, packetText, ledgerText);

/** LEGACY (policy V1): one library's human ledger identity drift against its packet (used by the V1 tests; not a --check rule). */
export function legacyLedgerDrift(library, packetText, ledgerText) {
    if (packetText === null || ledgerText === null) return [`${library.libraryId}: packet or ledger missing`];
    const problems = legacyLedgerProblems(library, ledgerText);
    if (problems.length) return problems;
    let synced;
    try { synced = syncLegacyLedger(library, packetText, ledgerText); } catch (error) { return [`${library.paths.ledger}: ${error.message}`]; }
    return serialize(synced) === ledgerText ? [] : [`${library.paths.ledger} is out of sync with the packet`];
}
export const ledgerDrift = (packetText, ledgerText) => legacyLedgerDrift(LIBRARIES.starLibraryV2, packetText, ledgerText);
export const supportingLedgerDrift = (packetText, ledgerText) => legacyLedgerDrift(LIBRARIES.supportingStarsV1, packetText, ledgerText);

/** Validation problems of a committed legacy V1 ledger (empty = valid or absent). It is no longer synced or consulted. */
export function legacyLedgerProblems(library, ledgerText) {
    if (ledgerText === null) return [];
    const checked = library.legacyEvaluator.readLedger(ledgerText);
    if (checked.reason === 'LEDGER_DUPLICATE_ENTRY') return [`${library.paths.ledger} has a duplicate entry for ${checked.starId}`];
    return checked.reason ? [`${library.paths.ledger} fails validation (${checked.reason})`] : [];
}

/** Governance input paths of a library reached through a symlink below the root (each is a --write / --check failure). */
export function symlinkedInputs(library, root = REPO_ROOT) {
    return [...new Set([...Object.values(library.paths), library.reviewsDir, ...(library.revisionsDir ? [library.revisionsDir] : [])])].filter((rel) => symlinkedUnder(root, rel)).map((rel) => `${rel}: reached through a symbolic link (refused)`);
}

/**
 * One prominent warning per RELEASED record, naming the AI profile, model and report of the decision that released it.
 * Release is automatic (OD-REL-02): the reviewed pull request is the only human check, so the warning is never silent.
 */
export function releaseWarnings(library, texts, evaluation) {
    let entries = new Map();
    try { entries = new Map(parseStrictJson(texts.aiLedger).entries.map((e) => [e.recordId, e])); } catch { /* no release without a valid ledger */ }
    // A star with two eligible records is withheld (deriveRelease), so only a sole eligible record is warned about.
    return evaluation.records.filter((r) => r.eligible && servedResultOf(evaluation.records, r.starId) === r).map((r) => {
        const recordId = `${library.libraryId}.${r.recordKey ?? r.starId}`;
        const d = entries.get(recordId)?.aiVerification?.at(-1) ?? {};
        return `WARNING ${recordId} is RELEASED (public) on the AI approval of profile ${d.profileId} (model ${d.model}), report ${d.reportPath}. `
            + 'Merging publishes it: confirm the report, its provenanceEvidence and the owner branch ruleset (RELEASE_GOVERNANCE_V2.md section 7).';
    });
}

// derivedFrom key -> the input it hashes (for the --check message).
const DERIVED_INPUTS = Object.freeze({
    packetSha256: 'the packet', aiLedgerSha256: 'the AI release ledger', aiReviewersSha256: 'ai-reviewers.json (an AI profile was registered or changed)',
    reviewersSha256: 'authorized-reviewers.json', reportsSha256: 'the ai-reviews/ reports', revisionsSha256: 'the per-record editorial revisions'
});
/**
 * The --check message for a stale artifact, naming every derivedFrom input that changed. Any change to these inputs,
 * including registering an AI profile in ai-reviewers.json, makes both artifacts stale: run --write in that same change.
 */
export function staleArtifactMessage(library, committedText, artifact) {
    let committed = null;
    try { committed = JSON.parse(committedText); } catch { /* missing or unreadable artifact */ }
    const changed = Object.keys(DERIVED_INPUTS).filter((key) => committed?.derivedFrom?.[key] !== artifact.derivedFrom[key]).map((key) => DERIVED_INPUTS[key]);
    const why = committed ? (changed.length ? ` (derivedFrom changed: ${changed.join('; ')})` : ' (its content differs from the derivation)') : ' (missing or unreadable)';
    return `${library.paths.artifact} is stale${why}: run scripts/buildStarRelease.mjs --write in this same change`;
}

/** True when the root carries no file of this library at all (no packet, ledger, AI ledger or artifact). */
export const libraryAbsent = (library, root = REPO_ROOT) => ['packet', 'ledger', 'aiLedger', 'artifact'].every((key) => readText(root, library.paths[key]) === null);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const libraries = Object.values(LIBRARIES);
    const inputs = new Map(libraries.map((library) => [library, readLibraryInputs(library)]));
    const args = process.argv.slice(2);
    const now = Date.now();
    if (args.includes('--sync-ledger')) {
        // All or nothing: every AI ledger is validated and synced in memory before any file is written.
        const writes = [];
        for (const library of libraries) {
            const texts = inputs.get(library);
            if (texts.packet === null) { console.error(`FAIL missing ${library.paths.packet}`); process.exit(1); }
            try { writes.push([library, syncAiLedger(library, texts.packet, texts.aiLedger)]); } catch (error) { console.error(`FAIL --sync-ledger refused: ${error.message}`); process.exit(1); }
        }
        for (const [library, synced] of writes) {
            fs.mkdirSync(path.dirname(path.join(REPO_ROOT, library.paths.aiLedger)), { recursive: true });
            fs.writeFileSync(path.join(REPO_ROOT, library.paths.aiLedger), serialize(synced));
            console.log(`synced ${library.paths.aiLedger} (identity fields only; decisions and statuses untouched)`);
        }
        process.exit(0);
    }
    const builds = libraries.map((library) => ({ library, texts: inputs.get(library), ...deriveRelease(library, inputs.get(library), { now }) }));
    for (const { library, evaluation } of builds) {
        console.log(`[${library.libraryId}] ${RELEASE_POLICY}`);
        for (const record of evaluation.records) {
            const state = record.eligible ? `RELEASED  provenance=${record.provenance.sourceAuthentication}` : `WITHHELD  ${record.reasons.join(', ')}`;
            console.log(`${(record.recordKey ?? record.starId).padEnd(12)} ${state}  (internal rights: ${record.rightsStatus})`);
        }
    }
    const future = [...new Set(builds.flatMap(({ texts }) => futureTimestamps(texts, now))), ...libraries.flatMap((library) => symlinkedInputs(library)),
        ...builds.filter(({ texts }) => texts.revisionProblem).map(({ library, texts }) => `${library.revisionsDir}: per-record revisions refused, every record of ${library.libraryId} withheld: ${texts.revisionProblem}`)];
    const warnings = builds.flatMap(({ library, texts, evaluation }) => releaseWarnings(library, texts, evaluation));
    if (args.includes('--write') || args.includes('--check')) for (const line of warnings) console.warn(`\n${'!'.repeat(12)} ${line}\n`);
    if (args.includes('--write')) {
        if (future.length) { for (const item of future) console.error(`FAIL ${item}`); process.exit(1); }
        for (const { library, artifact } of builds) {
            fs.writeFileSync(path.join(REPO_ROOT, library.paths.artifact), serialize(artifact));
            console.log(`wrote ${library.paths.artifact}`);
        }
    } else if (args.includes('--check')) {
        const problems = [...future];
        const summaries = [];
        for (const { library, texts, artifact, evaluation } of builds) {
            if (library !== LIBRARIES.starLibraryV2 && libraryAbsent(library)) { summaries.push(`${library.libraryId}: not present in this root (skipped)`); continue; }
            problems.push(...aiLedgerDrift(library, texts.packet, texts.aiLedger), ...legacyLedgerProblems(library, texts.ledger));
            const committedText = readText(REPO_ROOT, library.paths.artifact);
            if (committedText !== serialize(artifact)) problems.push(staleArtifactMessage(library, committedText, artifact));
            const released = artifact.stars.filter((item) => item.publication === 'released').length;
            summaries.push(`${library.paths.artifact} is up to date (${released} released, ${library.starIds.length - released} withheld; ${RELEASE_POLICY})`);
        }
        if (problems.length) { for (const item of problems) console.error(`FAIL ${item}`); process.exit(1); }
        for (const line of summaries) console.log(line);
    }
}
