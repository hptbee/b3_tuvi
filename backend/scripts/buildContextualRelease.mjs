// Derives the contextual release artifact backend/src/knowledge/contextualRelease/contextual-release.v1.json under
// release policy V2, revision 3 (`b3-release-policy/3`, docs/tuvi/RELEASE_GOVERNANCE_V2.md; docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md)
// from the committed contextual profile, the Vietnamese editorial, the contextual AI release ledger and its committed AI
// review reports, the AI reviewer registry and the shared authorized (human) reviewers:
//   node scripts/buildContextualRelease.mjs                report: per-candidate publication state, WITHHELD reasons
//                                                          and the internal rights status (never written anywhere)
//   node scripts/buildContextualRelease.mjs --write        write the artifact
//   node scripts/buildContextualRelease.mjs --check        exit 1 if the artifact is stale, the AI ledger is out of
//                                                          sync, a derivation problem exists or an input is symlinked
//   node scripts/buildContextualRelease.mjs --sync-ledger  align AI ledger identity fields (recordId, starId =
//                                                          candidate id, contentDigest, sourceRevision = entry sha,
//                                                          editorialVersion = editorial sha) with the release units;
//                                                          creates missing entries with no decision and both statuses
//                                                          UNRESOLVED. It NEVER writes, edits or removes a decision or
//                                                          a status.
// A candidate is released automatically once it passes integrity, regression validation and AI editorial verification
// (OD-REL-02); publicContent, its digests and provenance appear ONLY for released candidates, so while nothing is
// verified the artifact carries no text. The release packet is derived in memory and never committed. The review tools
// (scripts/release/prepare-ai-review.mjs and record-ai-review.mjs, `--library contextual`) and the append-only check
// (scripts/release/check-star-ledger.mjs) read the same inputs through readContextualInputs. Run from backend/ or the
// repository root; STAR_RELEASE_ROOT points it at another checkout (tests).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { RELEASE_POLICY, publicProvenance, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { AI_REVIEWERS_PATH, aiLedgerPath, aiReviewsDir } from '../src/knowledge/stars/aiReleasePolicy.js';
import {
    CONTEXTUAL_CONTENT_VERSION, CONTEXTUAL_LIBRARY_ID, CONTEXTUAL_RELEASE_SCHEMA
} from '../src/knowledge/contextualRelease/contextualContent.js';
import { CONTEXTUAL_CANDIDATE_IDS, contextualAiReleaseEvaluator, deriveContextualPacket } from '../src/knowledge/contextualRelease/contextualReleasePolicy.js';
import {
    REPO_ROOT, aiLedgerDrift, futureTimestamps, readReports, releaseWarnings, reportsSha256, serialize, symlinkedUnder, syncAiLedger
} from './buildStarRelease.mjs';

export { REPO_ROOT };
export const CONTEXTUAL_AI_LEDGER_POLICY = 'Release policy V2, revision 3 (b3-release-policy/3, docs/tuvi/RELEASE_GOVERNANCE_V2.md) applied to contextual release units (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md). One entry per candidate; starId holds the candidate id. Identity fields are kept in sync with the derived release units by backend/scripts/buildContextualRelease.mjs --sync-ledger (which never touches a decision or a status): contentDigest is the unit digest, sourceRevision the entry sha256 and editorialVersion the editorial sha256. aiVerification is an append-only list of AI editorial decisions, each bound to the contentDigest it reviewed and to its committed report under ai-reviews/, appended only by scripts/release/record-ai-review.mjs --library contextual from a report produced in a separate review session by a profile registered in ../ai-reviewers.json (an AI review is never a human approval). sourceAuthentication and rights start UNRESOLVED and change only with a basis recorded by the bootstrap owner or an authorized human product owner, never by an AI. Rights stay internal.';
export const CONTEXTUAL_PATHS = Object.freeze({
    profile: 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json',
    editorial: 'docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json',
    reviewers: 'docs/knowledge/releases/authorized-reviewers.json',
    aiLedger: aiLedgerPath(CONTEXTUAL_LIBRARY_ID),
    aiReviewers: AI_REVIEWERS_PATH,
    artifact: 'backend/src/knowledge/contextualRelease/contextual-release.v1.json'
});

const lf = (value) => value.replace(/\r\n/g, '\n');
// Governance inputs are read only as regular files reached without a symlink below the root; anything else is
// refused (read as missing, so the library fails closed) and reported by --write and --check.
function readText(root, rel) {
    if (symlinkedUnder(root, rel)) return null;
    const file = path.join(root, rel);
    try { if (!fs.lstatSync(file).isFile()) return null; } catch { return null; }
    return lf(fs.readFileSync(file, 'utf8'));
}

/** Raw texts (null = missing) and the derived release packet of the contextual library. */
export function readContextualInputs(library = CONTEXTUAL_LIBRARY, root = REPO_ROOT) {
    const profile = readText(root, library.paths.profile);
    const editorial = readText(root, library.paths.editorial);
    const derivation = deriveContextualPacket(profile, editorial);
    return {
        profile, editorial, derivation, packet: derivation.packetText,
        reviewers: readText(root, library.paths.reviewers), aiLedger: readText(root, library.paths.aiLedger), aiReviewers: readText(root, library.paths.aiReviewers),
        reports: readReports(library, root), ledger: null
    };
}

/**
 * The contextual library, in the shape of buildStarRelease LIBRARIES entries (syncAiLedger, aiLedgerDrift, readReports,
 * releaseWarnings and the review tools take it as is). `readInputs` replaces readLibraryInputs: there is no packet file.
 */
export const CONTEXTUAL_LIBRARY = Object.freeze({
    libraryId: CONTEXTUAL_LIBRARY_ID, contentVersion: CONTEXTUAL_CONTENT_VERSION, starIds: CONTEXTUAL_CANDIDATE_IDS, paths: CONTEXTUAL_PATHS,
    reviewsDir: aiReviewsDir(CONTEXTUAL_LIBRARY_ID), aiPolicy: CONTEXTUAL_AI_LEDGER_POLICY, evaluator: contextualAiReleaseEvaluator,
    readInputs: (library, root) => readContextualInputs(library, root)
});

/** Pure derivation: { artifact, evaluation, derivation }. Content, digests and provenance only for released candidates. */
export function deriveContextualRelease(texts, { now = Date.now() } = {}) {
    const derivation = texts.derivation ?? deriveContextualPacket(texts.profile ?? null, texts.editorial ?? null);
    const inputs = { packet: derivation.packetText, aiLedger: texts.aiLedger ?? null, aiReviewers: texts.aiReviewers ?? null, reviewers: texts.reviewers ?? null, reports: texts.reports ?? {} };
    const evaluation = contextualAiReleaseEvaluator.evaluate({ ...inputs, now });
    const records = new Map((derivation.packet?.records ?? []).map((r) => [r.starId, r]));
    const hash = (value) => (value === null || value === undefined ? null : sha256Hex(value));
    const artifact = {
        schema: CONTEXTUAL_RELEASE_SCHEMA,
        policy: RELEASE_POLICY,
        libraryId: CONTEXTUAL_LIBRARY_ID,
        contentVersion: CONTEXTUAL_CONTENT_VERSION,
        derivedFrom: {
            profileSha256: hash(texts.profile), editorialSha256: hash(texts.editorial), aiLedgerSha256: hash(inputs.aiLedger),
            aiReviewersSha256: hash(inputs.aiReviewers), reviewersSha256: hash(inputs.reviewers), reportsSha256: reportsSha256(inputs.reports)
        },
        // The rights status is internal (OD-REL-03): never copied here.
        candidates: evaluation.records.map((result) => {
            if (!result.eligible) return { candidateId: result.starId, publication: 'withheld' };
            const r = records.get(result.starId);
            return {
                candidateId: result.starId, publication: 'released', contentDigest: result.contentDigest, entrySha256: r.entrySha256, editorialSha256: r.editorialSha256,
                publicContent: r.publicContent, provenance: publicProvenance(result.provenance.sourceAuthentication)
            };
        })
    };
    return { artifact, evaluation, derivation };
}

const DERIVED_INPUTS = Object.freeze({
    profileSha256: 'the contextual profile', editorialSha256: 'the editorial (editorial-vi.json)', aiLedgerSha256: 'the AI release ledger',
    aiReviewersSha256: 'ai-reviewers.json (an AI profile was registered or changed)', reviewersSha256: 'authorized-reviewers.json', reportsSha256: 'the ai-reviews/ reports'
});
/** The --check message for a stale artifact, naming every derivedFrom input that changed. */
export function staleContextualMessage(committedText, artifact) {
    let committed = null;
    try { committed = JSON.parse(committedText); } catch { /* missing or unreadable artifact */ }
    const changed = Object.keys(DERIVED_INPUTS).filter((key) => committed?.derivedFrom?.[key] !== artifact.derivedFrom[key]).map((key) => DERIVED_INPUTS[key]);
    const why = committed ? (changed.length ? ` (derivedFrom changed: ${changed.join('; ')})` : ' (its content differs from the derivation)') : ' (missing or unreadable)';
    return `${CONTEXTUAL_PATHS.artifact} is stale${why}: run scripts/buildContextualRelease.mjs --write in this same change`;
}

/** Problems --check reports (empty = up to date). */
export function contextualCheckProblems(texts, artifact, committedText, { now = Date.now(), root = REPO_ROOT } = {}) {
    const problems = [...futureTimestamps(texts, now)];
    for (const rel of [...new Set([...Object.values(CONTEXTUAL_PATHS), CONTEXTUAL_LIBRARY.reviewsDir])]) if (symlinkedUnder(root, rel)) problems.push(`${rel}: reached through a symbolic link (refused)`);
    if (texts.derivation.fileProblem) problems.push(`release units not derivable: ${texts.derivation.fileProblem}`);
    for (const { candidateId, problem } of texts.derivation.problems) problems.push(`release unit ${candidateId}: ${problem}`);
    if (!texts.derivation.fileProblem) problems.push(...aiLedgerDrift(CONTEXTUAL_LIBRARY, texts.packet, texts.aiLedger).map((p) => p.replace('scripts/buildStarRelease.mjs', 'scripts/buildContextualRelease.mjs')));
    if (committedText !== serialize(artifact)) problems.push(staleContextualMessage(committedText, artifact));
    return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const texts = readContextualInputs();
    const args = process.argv.slice(2);
    const now = Date.now();
    if (args.includes('--sync-ledger')) {
        if (texts.derivation.fileProblem) { console.error(`FAIL release units not derivable: ${texts.derivation.fileProblem}`); process.exit(1); }
        let synced;
        try { synced = syncAiLedger(CONTEXTUAL_LIBRARY, texts.packet, texts.aiLedger); } catch (error) { console.error(`FAIL --sync-ledger refused: ${error.message}`); process.exit(1); }
        const file = path.join(REPO_ROOT, CONTEXTUAL_PATHS.aiLedger);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, serialize(synced));
        console.log(`synced ${CONTEXTUAL_PATHS.aiLedger} (identity fields only; decisions and statuses untouched)`);
        process.exit(0);
    }
    const { artifact, evaluation } = deriveContextualRelease(texts, { now });
    console.log(`[${CONTEXTUAL_LIBRARY_ID}] ${RELEASE_POLICY}`);
    for (const record of evaluation.records) {
        const state = record.eligible ? `RELEASED  provenance=${record.provenance.sourceAuthentication}` : `WITHHELD  ${record.reasons.join(', ')}`;
        console.log(`${record.starId.padEnd(34)} ${state}  (internal rights: ${record.rightsStatus})`);
    }
    const warnings = releaseWarnings(CONTEXTUAL_LIBRARY, texts, evaluation).map((line) => line.replace('buildStarRelease', 'buildContextualRelease'));
    if (args.includes('--write') || args.includes('--check')) for (const line of warnings) console.warn(`\n${'!'.repeat(12)} ${line}\n`);
    if (args.includes('--write')) {
        const blocking = [...futureTimestamps(texts, now), ...(texts.derivation.fileProblem ? [`release units not derivable: ${texts.derivation.fileProblem}`] : [])];
        if (blocking.length) { for (const item of blocking) console.error(`FAIL ${item}`); process.exit(1); }
        fs.writeFileSync(path.join(REPO_ROOT, CONTEXTUAL_PATHS.artifact), serialize(artifact));
        console.log(`wrote ${CONTEXTUAL_PATHS.artifact}`);
    } else if (args.includes('--check')) {
        const problems = contextualCheckProblems(texts, artifact, readText(REPO_ROOT, CONTEXTUAL_PATHS.artifact), { now });
        if (problems.length) { for (const item of problems) console.error(`FAIL ${item}`); process.exit(1); }
        console.log(`${CONTEXTUAL_PATHS.artifact} is up to date (${evaluation.eligibleStarIds.length} released, ${CONTEXTUAL_CANDIDATE_IDS.length - evaluation.eligibleStarIds.length} withheld; ${RELEASE_POLICY})`);
    }
}
