#!/usr/bin/env node
// Release policy V2 (docs/tuvi/RELEASE_GOVERNANCE_V2.md section 6, step 3): records ONE AI editorial review report.
//   node scripts/release/record-ai-review.mjs --library main|supporting|contextual <report.json>
// It validates the b3.ai-review-report/1 report against the CURRENT record digest, the registered AI profile
// (docs/knowledge/releases/ai-reviewers.json, authorized by the owner chain) and the report rules, then copies the report
// (LF text) to docs/knowledge/releases/<libraryId>/ai-reviews/<starId>-<digest12>.json and appends the decision to that
// library's ai-release-ledger.json. It refuses (exit 1, nothing written) on any problem. It never rewrites or removes an
// existing report or decision: recording the same report again is a no-op, a different report for the same digest is
// refused, except a commissioned post-publication REJECTION of an approved digest listed in
// RECORDED_POST_PUBLICATION_REVIEWS (owner decision OD-PP-1), which is written to its own `-pp<n>` path (never over an
// existing file) and appended after the earlier approval. It never touches a status, a human reviewer, a profile or a
// legacy ledger. An approval must carry a non-empty `provenanceEvidence` (session or transcript reference, API request
// id); a review by an escalation-tier profile must carry a non-empty `escalationReason` (revision 3, OD-P2-03).
// MODEL PROVENANCE IS NOT VERIFIABLE FROM THE REPOSITORY: the report is plain JSON that anyone can write, and
// `provenanceEvidence`, `profileId` and `model` are claims, not proof. Merging the pull request that carries the report
// is an act of trust by the owner, who must check the evidence in the pull request (RELEASE_GOVERNANCE_V2.md section 7).
// The ledger, its directory and the ai-reviews/ directory are refused when reached through a symlink.
// STAR_RELEASE_ROOT points it at another checkout (tests).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO_ROOT, aiLedgerDrift, serialize } from '../../backend/scripts/buildStarRelease.mjs';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import { aiReportPath, commissionedRejectionOf, decisionFromReport, decisionProblem, lf, postPublicationReviewsFor, readReport } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { LIBRARY_USAGE, REVIEW_LIBRARIES, inputsOf } from './prepare-ai-review.mjs';

function statIfPresent(target) {
    try { return fs.lstatSync(target); } catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
/** Refuses a symlinked or non-directory path component between `root` and `target` (inclusive). */
function checkInside(root, target) {
    const base = path.resolve(root);
    const relative = path.relative(base, path.resolve(target));
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Refusing a path outside the repository');
    let current = base;
    for (const part of relative.split(path.sep).filter(Boolean)) {
        current = path.join(current, part);
        const stat = statIfPresent(current);
        if (stat && stat.isSymbolicLink()) throw new Error(`Refusing symlinked path ${path.relative(base, current)}`);
    }
}

function args(argv) {
    let libraryName = null;
    let file = null;
    for (let i = 0; i < argv.length; i += 1) {
        if (argv[i] === '--library' && libraryName === null && i + 1 < argv.length) libraryName = argv[++i];
        else if (!argv[i].startsWith('--') && file === null) file = argv[i];
        else throw new Error(`Usage: record-ai-review.mjs --library ${LIBRARY_USAGE} <report.json>`);
    }
    if (!Object.hasOwn(REVIEW_LIBRARIES, libraryName ?? '') || !file) throw new Error(`Usage: record-ai-review.mjs --library ${LIBRARY_USAGE} <report.json>`);
    return { library: REVIEW_LIBRARIES[libraryName], file };
}

/**
 * Validates and records one report. Returns { status: 'recorded' | 'already-recorded', reportPath, starId }; throws
 * (writing nothing) on any problem. `now` (ms) rejects a review dated after the recording time.
 */
export function recordReview(library, reportFile, { root = REPO_ROOT, now = Date.now() } = {}) {
    const stat = statIfPresent(reportFile);
    if (!stat || !stat.isFile() || stat.isSymbolicLink()) throw new Error('The report must be a regular file');
    const text = lf(fs.readFileSync(reportFile, 'utf8'));
    const parsed = readReport(text);
    if (parsed.reason) throw new Error(`Report refused: ${parsed.reason}`);
    const report = parsed.value;
    if (report.libraryId !== library.libraryId) throw new Error(`Report refused: libraryId is not ${library.libraryId}`);
    if (!library.starIds.includes(report.starId)) throw new Error('Report refused: unknown star for this library');
    // Symlinked release paths are refused first, before anything is read through them.
    checkInside(root, path.join(root, library.reviewsDir));
    checkInside(root, path.join(root, library.paths.aiLedger));
    const inputs = inputsOf(library, root);
    if (inputs.revisionProblem) throw new Error(`Per-record revisions refused: ${inputs.revisionProblem}`);
    const drift = aiLedgerDrift(library, inputs.packet, inputs.aiLedger);
    if (drift.length) throw new Error(`AI ledger refused: ${drift.join('; ')}`);
    const evaluation = library.evaluator.evaluate({ ...inputs, now });
    if (evaluation.fileReasons.length) throw new Error(`Release files refused: ${evaluation.fileReasons.join(', ')}`);
    // A star may have a declared secondary record (OD-SUP-TQ-01): the report binds its record by the reviewed digest.
    const ofStar = evaluation.records.filter((r) => r.starId === report.starId);
    const byDigest = ofStar.filter((r) => r.contentDigest === report.reviewedDigest);
    if (ofStar.length > 1 && byDigest.length > 1) throw new Error('Report refused: reviewedDigest matches more than one record of this star');
    const result = ofStar.length === 1 ? ofStar[0] : byDigest[0];
    if (!result) throw new Error('Report refused: reviewedDigest is the current digest of no record of this star');
    if (!result.checks.integrity || !result.contentDigest) throw new Error(`Record refused: ${result.reasons.join(', ')}`);
    const registries = library.evaluator.readRegistries({ ...inputs, now });
    const ledger = parseStrictJson(inputs.aiLedger);
    const entry = ledger.entries.find((e) => e.recordId === `${library.libraryId}.${result.recordKey ?? result.starId}`);
    if (!entry) throw new Error('AI ledger refused: no entry for this record');
    let decision = decisionFromReport(report, text, { libraryId: library.libraryId });
    // OD-PP-1: a digest that already holds a decision accepts a second report only as a commissioned post-publication
    // rejection listed in RECORDED_POST_PUBLICATION_REVIEWS, stored at its own -pp path. Re-recording the report already
    // at the ordinary path stays the usual no-op, and an unlisted second report is refused exactly as before.
    const ordinaryPath = path.join(root, decision.reportPath);
    const ordinaryStat = statIfPresent(ordinaryPath);
    const sameAsOrdinary = Boolean(ordinaryStat?.isFile()) && !ordinaryStat.isSymbolicLink() && lf(fs.readFileSync(ordinaryPath, 'utf8')) === text;
    const decided = entry.aiVerification.filter((d) => d?.reviewedDigest === decision.reviewedDigest);
    const listed = postPublicationReviewsFor(library.libraryId, report.starId, report.reviewedDigest);
    if (decided.length && !sameAsOrdinary && listed.length) {
        const commissioned = listed.find((e) => commissionedRejectionOf({ ...decision, reportPath: e.reportPath }, { libraryId: library.libraryId, starId: report.starId }));
        if (!commissioned) throw new Error('Report refused: not the commissioned post-publication review listed in RECORDED_POST_PUBLICATION_REVIEWS (decision or report sha256 differs)');
        const already = entry.aiVerification.some((d) => d?.reportPath === commissioned.reportPath);
        if (!already) {
            const earlier = entry.aiVerification.filter((d) => d?.reviewedDigest === decision.reviewedDigest || d?.reportPath === commissioned.reportPath);
            if (earlier.length !== 1 || earlier[0].decision !== 'approved' || earlier[0].reportPath !== aiReportPath(library.libraryId, report.starId, decision.reviewedDigest)) {
                throw new Error('Report refused: a commissioned post-publication rejection needs exactly one earlier decision for its digest, an approval');
            }
        }
        decision = { ...decision, reportPath: commissioned.reportPath };
    }
    const context = { libraryId: library.libraryId, starId: report.starId, contentDigest: result.contentDigest, profiles: registries.profiles, reports: { [decision.reportPath]: text }, now };
    const problem = decisionProblem(decision, { ...context, requireApproval: false })
        ?? (decision.decision === 'approved' ? decisionProblem(decision, context) : null);
    if (problem) throw new Error(`Report refused: ${problem}`);

    const target = path.join(root, decision.reportPath);
    const ledgerFile = path.join(root, library.paths.aiLedger);
    checkInside(root, path.dirname(target));
    checkInside(root, ledgerFile);
    const ledgerStat = statIfPresent(ledgerFile);
    if (!ledgerStat || !ledgerStat.isFile() || ledgerStat.isSymbolicLink() || ledgerStat.nlink !== 1) throw new Error('Refusing a non-regular AI ledger file');
    const existing = statIfPresent(target);
    const recorded = entry.aiVerification.find((d) => d?.reportPath === decision.reportPath);
    if (existing) {
        if (!existing.isFile() || existing.isSymbolicLink()) throw new Error('Refusing a non-regular report file');
        if (lf(fs.readFileSync(target, 'utf8')) !== text) throw new Error('A different report is already recorded for this record and digest; reports are never rewritten');
    }
    if (recorded) {
        if (JSON.stringify(recorded) !== JSON.stringify(decision) || !existing) throw new Error('The ledger already holds a different decision for this report path');
        return { status: 'already-recorded', reportPath: decision.reportPath, starId: report.starId };
    }
    const latest = entry.aiVerification.at(-1);
    if (latest && !(Date.parse(decision.reviewedAt) > Date.parse(latest.reviewedAt))) throw new Error('Report refused: AI_DECISION_ORDER_INVALID (not later than the latest decision)');
    entry.aiVerification.push(decision);
    // All checks passed: write the report (never over an existing one), then the ledger.
    fs.mkdirSync(path.dirname(target), { recursive: true });
    checkInside(root, path.dirname(target));
    if (!existing) fs.writeFileSync(target, text, { encoding: 'utf8', flag: 'wx' });
    checkInside(root, ledgerFile);
    fs.writeFileSync(ledgerFile, serialize(ledger));
    return { status: 'recorded', reportPath: decision.reportPath, starId: report.starId };
}

export function runRecord(argv, options = {}) {
    const { library, file } = args(argv);
    return recordReview(library, path.resolve(file), options);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const { status, reportPath, starId } = runRecord(process.argv.slice(2));
        const library = args(process.argv.slice(2)).library;
        const build = library.buildCommand ?? (library.readInputs ? 'backend/scripts/buildContextualRelease.mjs' : 'backend/scripts/buildStarRelease.mjs');
        console.log(status === 'recorded'
            ? `recorded ${starId}: ${reportPath} and one appended decision. Next: node ${build} --write, then --check.`
            : `${starId}: this report is already recorded (${reportPath}); nothing changed.`);
    } catch (error) {
        console.error(`FAIL ${error.message}`);
        process.exit(1);
    }
}
