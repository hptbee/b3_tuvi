// Derives the star release runtime artifacts from their packets, review ledgers and the shared authorized reviewers:
//   Star Knowledge V2            backend/src/knowledge/stars/star-release.v2.json          (docs/tuvi/STAR_KNOWLEDGE_V2.md)
//   Supporting Star Knowledge V1 backend/src/knowledge/stars/supporting-star-release.v1.json (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md)
//   node scripts/buildStarRelease.mjs                report: per-star publication state and WITHHELD reasons (both libraries)
//   node scripts/buildStarRelease.mjs --write        write both artifacts
//   node scripts/buildStarRelease.mjs --check        exit 1 if an artifact is stale or a ledger is out of sync
//   node scripts/buildStarRelease.mjs --sync-ledger  align ledger entry identity fields (recordId, starId, contentDigest,
//                                                    sourceRevision, editorialVersion) with each packet; adds missing
//                                                    entries with empty gates. It NEVER writes, edits or removes a decision.
// An artifact lists every star of its cohort; publicContent and contentDigest appear ONLY for records that pass every
// gate, so while nothing is approved the image carries no draft text. A missing packet withholds every star of that
// library (report, --write); --check and --sync-ledger fail on it, as for V2. --check skips a library only when its
// packet, ledger AND artifact are all absent from the root (a root that does not carry that library at all; the
// committed artifact is pinned by the backend tests). Run from backend/ or the repository root.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CONTENT_VERSION, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_RELEASE_SCHEMA, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { SUPPORTING_CONTENT_VERSION, SUPPORTING_LIBRARY_ID, SUPPORTING_STAR_IDS } from '../src/knowledge/stars/supportingStarContent.js';
import { GATES, RELEASE_LEDGER_SCHEMA, parseStrictJson, starLibraryV2Evaluator, supportingStarEvaluator } from '../src/knowledge/stars/starReleaseGates.js';

// STAR_RELEASE_ROOT points the CLI at another checkout (tests use a temporary copy); the default is this repository.
export const REPO_ROOT = path.resolve(process.env.STAR_RELEASE_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const REVIEWERS_PATH = 'docs/knowledge/releases/authorized-reviewers.json';
export const PATHS = Object.freeze({
    packet: 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
    ledger: 'docs/knowledge/releases/star-library-v2/review-ledger.json',
    reviewers: REVIEWERS_PATH,
    artifact: 'backend/src/knowledge/stars/star-release.v2.json'
});
export const SUPPORTING_PATHS = Object.freeze({
    packet: 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json',
    ledger: 'docs/knowledge/releases/supporting-stars-v1/review-ledger.json',
    reviewers: REVIEWERS_PATH,
    artifact: 'backend/src/knowledge/stars/supporting-star-release.v1.json'
});
export const LEDGER_POLICY = 'Append-only human review decisions per record and gate. Only authorized human reviewers (authorized-reviewers.json) record decisions, each bound to the record contentDigest it reviewed; an AI agent never writes a decision. Identity fields are kept in sync with the packet by buildStarRelease.mjs --sync-ledger, which never touches decisions. See docs/tuvi/STAR_KNOWLEDGE_V2.md.';
export const SUPPORTING_LEDGER_POLICY = 'Append-only human review decisions per record and gate. Only authorized human reviewers (authorized-reviewers.json) record decisions, each bound to the record contentDigest it reviewed; an AI agent never writes a decision. Identity fields are kept in sync with the packet by buildStarRelease.mjs --sync-ledger, which never touches decisions. See docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md.';

/** The libraries this script builds, in report order. */
export const LIBRARIES = Object.freeze({
    starLibraryV2: Object.freeze({ libraryId: STAR_LIBRARY_V2_ID, contentVersion: CONTENT_VERSION, starIds: STAR_IDS, paths: PATHS, policy: LEDGER_POLICY, evaluator: starLibraryV2Evaluator }),
    supportingStarsV1: Object.freeze({ libraryId: SUPPORTING_LIBRARY_ID, contentVersion: SUPPORTING_CONTENT_VERSION, starIds: SUPPORTING_STAR_IDS, paths: SUPPORTING_PATHS, policy: SUPPORTING_LEDGER_POLICY, evaluator: supportingStarEvaluator })
});

const lf = (value) => value.replace(/\r\n/g, '\n');
const readText = (root, rel) => { const file = path.join(root, rel); return fs.existsSync(file) ? lf(fs.readFileSync(file, 'utf8')) : null; };
export const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

/** Raw texts (null = missing) of one library's packet, ledger and the shared reviewers. */
export function readLibraryInputs(library, root = REPO_ROOT) {
    return { packet: readText(root, library.paths.packet), ledger: readText(root, library.paths.ledger), reviewers: readText(root, library.paths.reviewers) };
}
export const readInputs = (root = REPO_ROOT) => readLibraryInputs(LIBRARIES.starLibraryV2, root);
export const readSupportingInputs = (root = REPO_ROOT) => readLibraryInputs(LIBRARIES.supportingStarsV1, root);

/** Pure derivation for one library: { artifact, evaluation }. Content is copied only for eligible records. */
export function deriveRelease(library, texts, { now = Date.now() } = {}) {
    const evaluation = library.evaluator.evaluate({ ...texts, now });
    const records = new Map();
    if (!evaluation.fileReasons.length) for (const record of JSON.parse(texts.packet).records) records.set(record.starId, record);
    const hash = (value) => (value === null || value === undefined ? null : sha256Hex(value));
    const artifact = {
        schema: STAR_RELEASE_SCHEMA,
        libraryId: library.libraryId,
        contentVersion: library.contentVersion,
        derivedFrom: { packetSha256: hash(texts.packet), ledgerSha256: hash(texts.ledger), reviewersSha256: hash(texts.reviewers) },
        stars: evaluation.records.map((result) => (result.eligible
            ? { starId: result.starId, publication: 'released', contentDigest: result.contentDigest, publicContent: records.get(result.starId).publicContent }
            : { starId: result.starId, publication: 'withheld' }))
    };
    return { artifact, evaluation };
}
/** Star Knowledge V2 derivation. `now` is the build time (ms). */
export const deriveStarRelease = (texts, options) => deriveRelease(LIBRARIES.starLibraryV2, texts, options);
/** Supporting Star Knowledge V1 derivation. */
export const deriveSupportingStarRelease = (texts, options) => deriveRelease(LIBRARIES.supportingStarsV1, texts, options);

/** Reviewer addedAt and decision reviewedAt values later than `now` (each is a build failure). */
export function futureTimestamps(texts, now = Date.now()) {
    const problems = [];
    const later = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value)) && Date.parse(value) > now;
    try {
        for (const r of parseStrictJson(texts.reviewers).reviewers ?? []) if (later(r?.addedAt)) problems.push(`reviewer ${r.reviewerId}: addedAt ${r.addedAt} is later than the build time`);
    } catch { /* malformed files are reported by the evaluator */ }
    try {
        for (const e of parseStrictJson(texts.ledger).entries ?? []) for (const gate of GATES) for (const d of e?.gates?.[gate] ?? []) {
            if (later(d?.reviewedAt)) problems.push(`${e.starId}.${gate}: reviewedAt ${d.reviewedAt} is later than the build time`);
        }
    } catch { /* idem */ }
    return problems;
}

const decisionsOf = (ledger) => Object.fromEntries((ledger?.entries ?? []).map((e) => [e.starId, e.gates]));

/**
 * One library's ledger with identity fields aligned to the packet. Refuses (throws) unless the current ledger passes
 * the full ledger validation: no duplicate, unknown, mismatched or malformed entry. It never drops an entry, only adds
 * a missing one with empty gates, and asserts the decision set is unchanged before returning.
 */
export function syncLibraryLedger(library, packetText, ledgerText) {
    const packet = JSON.parse(packetText);
    let current = null;
    if (ledgerText !== null) {
        const checked = library.evaluator.readLedger(ledgerText);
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
            return {
                recordId: record.recordId, starId, contentDigest: record.contentDigest,
                sourceRevision: record.sourceRevision, editorialVersion: record.editorialVersion, gates
            };
        })
    };
    if (current && synced.entries.length < current.entries.length) throw new Error('sync would drop a ledger entry');
    const before = decisionsOf(current);
    const after = decisionsOf(synced);
    for (const [starId, gates] of Object.entries(before)) if (JSON.stringify(gates) !== JSON.stringify(after[starId])) throw new Error(`sync would change the decisions of ${starId}`);
    return synced;
}
export const syncLedger = (packetText, ledgerText) => syncLibraryLedger(LIBRARIES.starLibraryV2, packetText, ledgerText);
export const syncSupportingLedger = (packetText, ledgerText) => syncLibraryLedger(LIBRARIES.supportingStarsV1, packetText, ledgerText);

/** One library's ledger identity drift against its packet (empty = in sync). Duplicates get their own message. */
export function libraryLedgerDrift(library, packetText, ledgerText) {
    const ledgerPath = library.paths.ledger;
    if (packetText === null || ledgerText === null) return [`${library.libraryId}: packet or ledger missing`];
    const checked = library.evaluator.readLedger(ledgerText);
    if (checked.reason === 'LEDGER_DUPLICATE_ENTRY') return [`${ledgerPath} has a duplicate entry for ${checked.starId}`];
    if (checked.reason) return [`${ledgerPath} fails validation (${checked.reason})`];
    let synced;
    try { synced = syncLibraryLedger(library, packetText, ledgerText); } catch (error) { return [`${ledgerPath}: ${error.message}`]; }
    return serialize(synced) === ledgerText ? [] : [`${ledgerPath} is out of sync with the packet: run scripts/buildStarRelease.mjs --sync-ledger`];
}
export function ledgerDrift(packetText, ledgerText) {
    if (packetText === null || ledgerText === null) return ['packet or ledger missing'];
    return libraryLedgerDrift(LIBRARIES.starLibraryV2, packetText, ledgerText);
}
export const supportingLedgerDrift = (packetText, ledgerText) => libraryLedgerDrift(LIBRARIES.supportingStarsV1, packetText, ledgerText);

/** True when the root carries no file of this library at all (no packet, ledger or artifact). */
export const libraryAbsent = (library, root = REPO_ROOT) => ['packet', 'ledger', 'artifact'].every((key) => readText(root, library.paths[key]) === null);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const libraries = Object.values(LIBRARIES);
    const inputs = new Map(libraries.map((library) => [library, readLibraryInputs(library)]));
    const args = process.argv.slice(2);
    const now = Date.now();
    if (args.includes('--sync-ledger')) {
        // All or nothing: every ledger is validated and synced in memory before any file is written.
        const writes = [];
        for (const library of libraries) {
            const texts = inputs.get(library);
            if (texts.packet === null) { console.error(`FAIL missing ${library.paths.packet}`); process.exit(1); }
            try { writes.push([library, syncLibraryLedger(library, texts.packet, texts.ledger)]); } catch (error) { console.error(`FAIL --sync-ledger refused: ${error.message}`); process.exit(1); }
        }
        for (const [library, synced] of writes) {
            fs.mkdirSync(path.dirname(path.join(REPO_ROOT, library.paths.ledger)), { recursive: true });
            fs.writeFileSync(path.join(REPO_ROOT, library.paths.ledger), serialize(synced));
            console.log(`synced ${library.paths.ledger} (identity fields only; decisions untouched)`);
        }
        process.exit(0);
    }
    const builds = libraries.map((library) => ({ library, texts: inputs.get(library), ...deriveRelease(library, inputs.get(library), { now }) }));
    for (const { library, evaluation } of builds) {
        console.log(`[${library.libraryId}]`);
        for (const record of evaluation.records) {
            console.log(`${record.starId.padEnd(12)} ${record.eligible ? 'RELEASED' : 'WITHHELD'}${record.eligible ? '' : `  ${record.reasons.join(', ')}`}`);
        }
    }
    const future = [...new Set(builds.flatMap(({ texts }) => futureTimestamps(texts, now)))];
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
            problems.push(...(library === LIBRARIES.starLibraryV2 ? ledgerDrift(texts.packet, texts.ledger) : libraryLedgerDrift(library, texts.packet, texts.ledger)));
            if (readText(REPO_ROOT, library.paths.artifact) !== serialize(artifact)) problems.push(`${library.paths.artifact} is stale: run scripts/buildStarRelease.mjs --write`);
            summaries.push(`${library.paths.artifact} is up to date (${evaluation.eligibleStarIds.length} released, ${library.starIds.length - evaluation.eligibleStarIds.length} withheld)`);
        }
        if (problems.length) { for (const item of problems) console.error(`FAIL ${item}`); process.exit(1); }
        for (const line of summaries) console.log(line);
    }
}
