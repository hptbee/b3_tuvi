// Derives the Star Knowledge V2 runtime artifact backend/src/knowledge/stars/star-release.v2.json from the packet,
// the review ledger and the authorized reviewers (see docs/tuvi/STAR_KNOWLEDGE_V2.md).
//   node scripts/buildStarRelease.mjs                report: per-star publication state and WITHHELD reasons
//   node scripts/buildStarRelease.mjs --write        write the artifact
//   node scripts/buildStarRelease.mjs --check        exit 1 if the artifact is stale or the ledger is out of sync
//   node scripts/buildStarRelease.mjs --sync-ledger  align ledger entry identity fields (recordId, starId, contentDigest,
//                                                    sourceRevision, editorialVersion) with the packet; adds missing
//                                                    entries with empty gates. It NEVER writes, edits or removes a decision.
// The artifact lists all 14 stars; publicContent and contentDigest appear ONLY for records that pass every gate,
// so while nothing is approved the image carries no draft text. Run from backend/ or the repository root.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CONTENT_VERSION, STAR_IDS, STAR_LIBRARY_V2_ID, STAR_RELEASE_SCHEMA, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { GATES, RELEASE_LEDGER_SCHEMA, evaluateStarRelease, parseStrictJson, readLedger } from '../src/knowledge/stars/starReleaseGates.js';

// STAR_RELEASE_ROOT points the CLI at another checkout (tests use a temporary copy); the default is this repository.
export const REPO_ROOT = path.resolve(process.env.STAR_RELEASE_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
export const PATHS = Object.freeze({
    packet: 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json',
    ledger: 'docs/knowledge/releases/star-library-v2/review-ledger.json',
    reviewers: 'docs/knowledge/releases/authorized-reviewers.json',
    artifact: 'backend/src/knowledge/stars/star-release.v2.json'
});
export const LEDGER_POLICY = 'Append-only human review decisions per record and gate. Only authorized human reviewers (authorized-reviewers.json) record decisions, each bound to the record contentDigest it reviewed; an AI agent never writes a decision. Identity fields are kept in sync with the packet by buildStarRelease.mjs --sync-ledger, which never touches decisions. See docs/tuvi/STAR_KNOWLEDGE_V2.md.';

const lf = (value) => value.replace(/\r\n/g, '\n');
const readText = (root, rel) => { const file = path.join(root, rel); return fs.existsSync(file) ? lf(fs.readFileSync(file, 'utf8')) : null; };
export const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`;

export function readInputs(root = REPO_ROOT) {
    return { packet: readText(root, PATHS.packet), ledger: readText(root, PATHS.ledger), reviewers: readText(root, PATHS.reviewers) };
}

/** Pure derivation: { artifact, evaluation }. Content is copied only for eligible records. `now` is the build time (ms). */
export function deriveStarRelease(texts, { now = Date.now() } = {}) {
    const evaluation = evaluateStarRelease({ ...texts, now });
    const records = new Map();
    if (!evaluation.fileReasons.length) for (const record of JSON.parse(texts.packet).records) records.set(record.starId, record);
    const hash = (value) => (value === null || value === undefined ? null : sha256Hex(value));
    const artifact = {
        schema: STAR_RELEASE_SCHEMA,
        libraryId: STAR_LIBRARY_V2_ID,
        contentVersion: CONTENT_VERSION,
        derivedFrom: { packetSha256: hash(texts.packet), ledgerSha256: hash(texts.ledger), reviewersSha256: hash(texts.reviewers) },
        stars: evaluation.records.map((result) => (result.eligible
            ? { starId: result.starId, publication: 'released', contentDigest: result.contentDigest, publicContent: records.get(result.starId).publicContent }
            : { starId: result.starId, publication: 'withheld' }))
    };
    return { artifact, evaluation };
}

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
 * Ledger with identity fields aligned to the packet. Refuses (throws) unless the current ledger passes the full
 * ledger validation: no duplicate, unknown, mismatched or malformed entry. It never drops an entry, only adds a
 * missing one with empty gates, and asserts the decision set is unchanged before returning.
 */
export function syncLedger(packetText, ledgerText) {
    const library = JSON.parse(packetText);
    let current = null;
    if (ledgerText !== null) {
        const checked = readLedger(ledgerText);
        if (checked.reason) throw new Error(checked.starId ? `duplicate ledger entry for ${checked.starId}` : `ledger fails validation (${checked.reason})`);
        current = parseStrictJson(ledgerText);
    }
    const existing = new Map((current?.entries ?? []).map((entry) => [entry.starId, entry]));
    const synced = {
        schema: RELEASE_LEDGER_SCHEMA,
        libraryId: STAR_LIBRARY_V2_ID,
        policy: current?.policy ?? LEDGER_POLICY,
        entries: STAR_IDS.map((starId) => {
            const record = library.records.find((item) => item.starId === starId);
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

/** Ledger identity drift against the packet (empty = in sync). Duplicates get their own message. */
export function ledgerDrift(packetText, ledgerText) {
    if (packetText === null || ledgerText === null) return ['packet or ledger missing'];
    const checked = readLedger(ledgerText);
    if (checked.reason === 'LEDGER_DUPLICATE_ENTRY') return [`${PATHS.ledger} has a duplicate entry for ${checked.starId}`];
    if (checked.reason) return [`${PATHS.ledger} fails validation (${checked.reason})`];
    let synced;
    try { synced = syncLedger(packetText, ledgerText); } catch (error) { return [`${PATHS.ledger}: ${error.message}`]; }
    return serialize(synced) === ledgerText ? [] : [`${PATHS.ledger} is out of sync with the packet: run scripts/buildStarRelease.mjs --sync-ledger`];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const texts = readInputs();
    const args = process.argv.slice(2);
    const now = Date.now();
    if (args.includes('--sync-ledger')) {
        if (texts.packet === null) { console.error(`FAIL missing ${PATHS.packet}`); process.exit(1); }
        let synced;
        try { synced = syncLedger(texts.packet, texts.ledger); } catch (error) { console.error(`FAIL --sync-ledger refused: ${error.message}`); process.exit(1); }
        fs.mkdirSync(path.dirname(path.join(REPO_ROOT, PATHS.ledger)), { recursive: true });
        fs.writeFileSync(path.join(REPO_ROOT, PATHS.ledger), serialize(synced));
        console.log(`synced ${PATHS.ledger} (identity fields only; decisions untouched)`);
        process.exit(0);
    }
    const { artifact, evaluation } = deriveStarRelease(texts, { now });
    for (const record of evaluation.records) {
        console.log(`${record.starId.padEnd(12)} ${record.eligible ? 'RELEASED' : 'WITHHELD'}${record.eligible ? '' : `  ${record.reasons.join(', ')}`}`);
    }
    const future = futureTimestamps(texts, now);
    const text = serialize(artifact);
    const target = path.join(REPO_ROOT, PATHS.artifact);
    if (args.includes('--write')) {
        if (future.length) { for (const item of future) console.error(`FAIL ${item}`); process.exit(1); }
        fs.writeFileSync(target, text);
        console.log(`wrote ${PATHS.artifact}`);
    } else if (args.includes('--check')) {
        const problems = [...future, ...ledgerDrift(texts.packet, texts.ledger)];
        if (readText(REPO_ROOT, PATHS.artifact) !== text) problems.push(`${PATHS.artifact} is stale: run scripts/buildStarRelease.mjs --write`);
        if (problems.length) { for (const item of problems) console.error(`FAIL ${item}`); process.exit(1); }
        console.log(`${PATHS.artifact} is up to date (${evaluation.eligibleStarIds.length} released, ${STAR_IDS.length - evaluation.eligibleStarIds.length} withheld)`);
    }
}
