#!/usr/bin/env node
import {composeSupportingPacket} from '../../backend/src/knowledge/stars/supportingAdditions.js';
// Base-anchored append-only check for the star release governance files (CI research job).
//   node scripts/release/check-star-ledger.mjs
// Trust root: the merge-base of the change, resolved exactly as scripts/research/validate-research.mjs does
// (RESEARCH_CI_BASE, or the GitHub pull_request/push event, or origin/main for a local run). Against that base:
//   Legacy policy V1 (kept as history, no longer consulted by the build):
//   - each review-ledger.json: no entry removed; in every gate list the base decisions are unchanged (same keys, values
//     and key order) and new decisions are only appended. Identity fields may change.
//   - authorized-reviewers.json: no reviewer removed (removal is not supported: revoking a reviewer is a policy change
//     to this check, reviewed by the code owner); an existing entry keeps every field, and its roles may only be
//     appended to.
//   Release policy V2 (docs/tuvi/RELEASE_GOVERNANCE_V2.md section 7):
//   - each ai-release-ledger.json: no entry removed; every base aiVerification decision unchanged (same keys, values and
//     key order), new decisions only appended, each fully valid against the head files (current digest, committed
//     report with matching sha256, consistent report, provenance evidence for an approval) and later than the previous
//     one, by an AI profile that is ALREADY registered and owner-authorized AT BASE. A changed sourceAuthentication or
//     rights status must be a record (basis, recordedBy, recordedAt later than the base record) whose recordedBy is the
//     bootstrap owner or a human product owner ALREADY authorized AT BASE; an AI profile id never counts.
//   - one change may not both add an AI profile and append a decision or change a status (HIGH-1: no single change
//     can register a reviewer and use it).
//   - ai-reviewers.json (b3.ai-reviewers/2): add-only. No profile removed or rewritten (any field, registration and
//     tier included); an added profile must pass its registration rules (owner record or recorded owner delegation);
//     the /1 -> /2 schema migration is allowed only from an empty base registry.
//   - ai-reviews/*.json: a report on the base can be neither modified nor deleted; every head report is referenced by
//     an AI decision (no orphan); a symlinked ai-reviews/ directory is refused.
//   - every head file passes the evaluators' file validation (no duplicate key, duplicate entry or malformed entry), and
//     no record carries an unauthorized status.
//   Contextual publication V1 (docs/tuvi/CONTEXTUAL_PUBLICATION_V1.md): the contextual AI ledger
//   (docs/knowledge/releases/contextual-stars-v2/) and its ai-reviews/ follow exactly the same V2 rules; its release
//   units are derived from the head contextual profile and editorial, as backend/scripts/buildContextualRelease.mjs does.
// CI fails closed without a trusted base; a local run without origin/main needs STAR_LEDGER_LOCAL_UNTRUSTED=1.
// There is no signing: authenticity rests on the reviewed pull request (CODEOWNERS and the owner's branch ruleset).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { makeGit, readGitBlobs, resolveRange } from '../research/validate-research.mjs';
import { LIBRARIES, symlinkedUnder } from '../../backend/scripts/buildStarRelease.mjs';
import { applyRecordRevisions, revisionFileNumber, revisionFilesProblem } from '../../backend/src/knowledge/stars/recordRevisions.js';
import { GATES, REVIEWER_KEYS, evaluateStarRelease, parseStrictJson, readLedger, readReviewers, supportingStarEvaluator } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {
    AI_REVIEWERS_PATH, AI_REVIEWERS_SCHEMA, LEGACY_AI_REVIEWERS_SCHEMA, PROFILE_KEYS, REASONS as AI_REASONS, aiLedgerPath, aiReviewsDir, decisionProblem, mainAiReleaseEvaluator, readAiReviewers,
    statusProblem, supportingAiReleaseEvaluator
} from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { contextualAiReleaseEvaluator, deriveContextualPacket } from '../../backend/src/knowledge/contextualRelease/contextualReleasePolicy.js';

import {V3_LIBRARY,V3_PATHS,readV3Inputs} from '../../backend/scripts/buildV3Release.mjs';

export const LEDGER_PATH = 'docs/knowledge/releases/star-library-v2/review-ledger.json';
export const REVIEWERS_PATH = 'docs/knowledge/releases/authorized-reviewers.json';
export const PACKET_PATH = 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json';
// Supporting Star Knowledge V1 (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md): same rules, its own ledgers.
export const SUPPORTING_LEDGER_PATH = 'docs/knowledge/releases/supporting-stars-v1/review-ledger.json';
export const SUPPORTING_PACKET_PATH = 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';
// Release policy V2.
export { AI_REVIEWERS_PATH };
export const AI_LEDGER_PATH = aiLedgerPath(mainAiReleaseEvaluator.libraryId);
export const SUPPORTING_AI_LEDGER_PATH = aiLedgerPath(supportingAiReleaseEvaluator.libraryId);
export const CONTEXTUAL_AI_LEDGER_PATH = aiLedgerPath(contextualAiReleaseEvaluator.libraryId);
export const CONTEXTUAL_PROFILE_PATH = 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json';
export const CONTEXTUAL_EDITORIAL_PATH = 'docs/knowledge/research/contextual-stars-v2/inputs/editorial-vi.json';
export const V3_AI_LEDGER_PATH=V3_PATHS.aiLedger;
export const AI_LIBRARIES = Object.freeze([
    Object.freeze({ evaluator: mainAiReleaseEvaluator, packetKey: 'packet', ledgerKey: 'aiLedger', ledgerPath: AI_LEDGER_PATH, reviewsDir: aiReviewsDir(mainAiReleaseEvaluator.libraryId) }),
    Object.freeze({ evaluator: supportingAiReleaseEvaluator, packetKey: 'supportingPacket', ledgerKey: 'supportingAiLedger', ledgerPath: SUPPORTING_AI_LEDGER_PATH, reviewsDir: aiReviewsDir(supportingAiReleaseEvaluator.libraryId) }),
    Object.freeze({ evaluator: contextualAiReleaseEvaluator, packetKey: 'contextualPacket', ledgerKey: 'contextualAiLedger', ledgerPath: CONTEXTUAL_AI_LEDGER_PATH, reviewsDir: aiReviewsDir(contextualAiReleaseEvaluator.libraryId) }),
    Object.freeze({evaluator:V3_LIBRARY.evaluator,packetKey:'v3Packet',ledgerKey:'v3AiLedger',ledgerPath:V3_AI_LEDGER_PATH,reviewsDir:V3_LIBRARY.reviewsDir})
]);
const STATUS_FIELDS = ['sourceAuthentication', 'rights'];

const lf = (text) => (text === null || text === undefined ? null : text.replace(/\r\n/g, '\n'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const list = (value) => (Array.isArray(value) ? value : []);

function parse(text, label, problems) {
    if (text === null) return null;
    try { return parseStrictJson(text); } catch { problems.push(`${label}: not valid JSON (or a duplicate key)`); return undefined; }
}

/** Append-only comparison of two legacy V1 ledger texts (null = file absent); `ledgerPath` labels the problems. */
export function compareLedgers(baseText, headText, ledgerPath = LEDGER_PATH) {
    const problems = [];
    if (baseText === null) return problems; // new file: nothing to preserve
    if (headText === null) return [`${ledgerPath}: removed (the ledger is append-only)`];
    const base = parse(baseText, `${ledgerPath} at base`, problems);
    const head = parse(headText, ledgerPath, problems);
    if (!base || !head) return problems;
    const headEntries = new Map(list(head.entries).map((e) => [e?.starId, e]));
    for (const entry of list(base.entries)) {
        const now = headEntries.get(entry?.starId);
        if (!now) { problems.push(`${ledgerPath}: entry ${entry?.starId} removed`); continue; }
        for (const gate of GATES) {
            const before = Array.isArray(entry.gates?.[gate]) ? entry.gates[gate] : [];
            const after = Array.isArray(now.gates?.[gate]) ? now.gates[gate] : null;
            if (!after) { problems.push(`${ledgerPath}: ${entry.starId}.${gate} removed`); continue; }
            if (after.length < before.length) problems.push(`${ledgerPath}: ${entry.starId}.${gate}: a decision was removed`);
            before.forEach((decision, i) => {
                if (i < after.length && !same(decision, after[i])) problems.push(`${ledgerPath}: ${entry.starId}.${gate}[${i}]: an earlier decision was rewritten`);
            });
        }
    }
    return problems;
}

/** Add-only comparison of two reviewer-list texts: no removal, no rewrite, roles only appended. */
export function compareReviewers(baseText, headText) {
    const problems = [];
    if (baseText === null) return problems;
    if (headText === null) return [`${REVIEWERS_PATH}: removed`];
    const base = parse(baseText, `${REVIEWERS_PATH} at base`, problems);
    const head = parse(headText, REVIEWERS_PATH, problems);
    if (!base || !head) return problems;
    const headById = new Map(list(head.reviewers).map((r) => [r?.reviewerId, r]));
    for (const r of list(base.reviewers)) {
        const now = headById.get(r?.reviewerId);
        if (!now) { problems.push(`${REVIEWERS_PATH}: reviewer ${r?.reviewerId} removed (removal is not supported)`); continue; }
        for (const key of REVIEWER_KEYS.filter((k) => k !== 'roles')) if (!same(r[key], now[key])) problems.push(`${REVIEWERS_PATH}: reviewer ${r.reviewerId}: ${key} rewritten`);
        const roles = Array.isArray(r.roles) ? r.roles : [];
        if (!Array.isArray(now.roles) || !same(roles, now.roles.slice(0, roles.length))) problems.push(`${REVIEWERS_PATH}: reviewer ${r.reviewerId}: roles may only be appended`);
    }
    if (base.schema !== head.schema) problems.push(`${REVIEWERS_PATH}: schema changed`);
    return problems;
}

/** Add-only comparison of two AI reviewer registry texts: no profile removed, no field of a profile rewritten. */
export function compareAiReviewers(baseText, headText) {
    const problems = [];
    if (baseText === null) return problems;
    if (headText === null) return [`${AI_REVIEWERS_PATH}: removed (profiles are add-only)`];
    const base = parse(baseText, `${AI_REVIEWERS_PATH} at base`, problems);
    const head = parse(headText, AI_REVIEWERS_PATH, problems);
    if (!base || !head) return problems;
    const headById = new Map(list(head.profiles).map((p) => [p?.profileId, p]));
    for (const p of list(base.profiles)) {
        const now = headById.get(p?.profileId);
        if (!now) { problems.push(`${AI_REVIEWERS_PATH}: profile ${p?.profileId} removed (profiles are add-only)`); continue; }
        // Add-only over the b3.ai-reviewers/2 keys, registration and tier included.
        for (const key of PROFILE_KEYS) if (!same(p[key], now[key])) problems.push(`${AI_REVIEWERS_PATH}: profile ${p.profileId}: ${key} rewritten (profiles are add-only)`);
    }
    if (base.schema !== head.schema) {
        // Revision 3 migration: b3.ai-reviewers/1 -> /2 is allowed only while the base registry has no profile, so no
        // profile is ever re-registered or re-attributed by the migration.
        const migration = base.schema === LEGACY_AI_REVIEWERS_SCHEMA && head.schema === AI_REVIEWERS_SCHEMA;
        if (!migration) problems.push(`${AI_REVIEWERS_PATH}: schema changed`);
        else if (list(base.profiles).length > 0) problems.push(`${AI_REVIEWERS_PATH}: the ${LEGACY_AI_REVIEWERS_SCHEMA} -> ${AI_REVIEWERS_SCHEMA} migration is allowed only from an empty registry`);
    }
    return problems;
}

/** Head registries ({ humans, profiles }, empty maps when a file is unreadable: head validation reports that). */
export function headRegistries({ reviewers = null, aiReviewers = null } = {}, now = Date.now()) {
    const humans = readReviewers(reviewers, now);
    const humanMap = humans.value ?? new Map();
    const profiles = readAiReviewers(aiReviewers, humanMap, now);
    return { humans: humanMap, profiles: profiles.value ?? new Map() };
}

/**
 * Append-only comparison of two AI release ledger texts. `context` = { libraryId, records: Map(starId -> current
 * contentDigest), registries, reports, now } validates each appended decision and each changed status. `superseded`
 * (Map starId -> Set of digests) holds the base digests of the head's verified per-record revision chain.
 */
export function compareAiLedgers(baseText, headText, ledgerPath, context = {}) {
    const problems = [];
    const head = headText === null ? null : parse(headText, ledgerPath, problems);
    if (baseText !== null && headText === null) return [`${ledgerPath}: removed (the AI ledger is append-only)`];
    const base = baseText === null ? null : parse(baseText, `${ledgerPath} at base`, problems);
    if (!head || base === undefined) return problems;
    // Entries are keyed by record key (recordId without the `<libraryId>.` prefix; equal to starId for a star's primary
    // record), so a declared secondary record of the same star (OD-SUP-TQ-01) is compared with itself only.
    const prefix = `${context.libraryId ?? head.libraryId}.`;
    const keyOf = (e) => (typeof e?.recordId === 'string' && e.recordId.startsWith(prefix) ? e.recordId.slice(prefix.length) : e?.starId);
    const baseEntries = new Map(list(base?.entries).map((e) => [keyOf(e), e]));
    const headEntries = new Map(list(head.entries).map((e) => [keyOf(e), e]));
    for (const starId of baseEntries.keys()) if (!headEntries.has(starId)) problems.push(`${ledgerPath}: entry ${starId} removed`);
    const empty = { humans: new Map(), profiles: new Map() };
    // baseRegistries defaults to empty: without a trusted base no appended decision or status change is accepted.
    const { libraryId, records = new Map(), registries = empty, baseRegistries = empty, reports = {}, now = Date.now(), stats = { appended: 0, statusChanges: 0 }, superseded = new Map(), postReleaseApproved = new Map() } = context;
    const allProfiles = new Map([...baseRegistries.profiles, ...registries.profiles]);
    for (const [starId, entry] of headEntries) {
        const before = baseEntries.get(starId);
        const was = list(before?.aiVerification);
        const after = Array.isArray(entry?.aiVerification) ? entry.aiVerification : null;
        if (!after) { problems.push(`${ledgerPath}: ${starId}.aiVerification removed`); continue; }
        if (after.length < was.length) problems.push(`${ledgerPath}: ${starId}.aiVerification: a decision was removed`);
        was.forEach((decision, i) => {
            if (i < after.length && !same(decision, after[i])) problems.push(`${ledgerPath}: ${starId}.aiVerification[${i}]: an earlier decision was rewritten`);
        });
        // Every appended decision must be fully valid now (a rejection too) and later than the previous decision.
        for (let i = was.length; i < after.length; i += 1) {
            const d = after[i];
            stats.appended += 1;
            const atBase = baseRegistries.profiles.get(d?.profileId);
            if (!atBase || atBase.kind !== 'ai' || !atBase.authorized || !atBase.roles.includes('ai_editorial_verification')) {
                problems.push(`${ledgerPath}: ${starId}.aiVerification[${i}]: appended decision refused (profile ${d?.profileId} is not a registered, owner-authorized AI profile at base; register it in an earlier, separate change)`);
                continue;
            }
            // A rejection may be bound to a superseded digest of the record's verified revision chain: a revision must name
            // the committed rejection of its base digest, so both can land in one change. An approval binds only the
            // effective digest, except the recorded approval of a verified post-release-correction base (a QA finding
            // confirmed a defect in exactly that approved digest): it stays history for that digest and is still fully
            // validated against it (report, sha256, provenance); it never transfers to the corrected digest.
            const chained = d?.decision === 'approved'
                ? postReleaseApproved.get(starId)?.has(d?.reviewedDigest) === true
                : superseded.get(starId)?.has(d?.reviewedDigest) === true;
            const ctx = { libraryId, starId: entry?.starId, contentDigest: chained ? d.reviewedDigest : records.get(starId) ?? null, profiles: registries.profiles, reports, now };
            const problem = decisionProblem(d, { ...ctx, requireApproval: false }) ?? (d?.decision === 'approved' ? decisionProblem(d, ctx) : null)
                ?? (i > 0 && !(Date.parse(d.reviewedAt) > Date.parse(after[i - 1]?.reviewedAt)) ? AI_REASONS.AI_DECISION_ORDER_INVALID : null);
            if (problem) problems.push(`${ledgerPath}: ${starId}.aiVerification[${i}]: appended decision refused (${problem})`);
        }
        // A changed status is a human product-owner record, later than the record it replaces.
        for (const key of STATUS_FIELDS) {
            const old = before?.[key] ?? { status: 'UNRESOLVED' };
            const now2 = entry?.[key];
            if (same(old, now2)) continue;
            stats.statusChanges += 1;
            const bare = now2 && typeof now2 === 'object' && Object.keys(now2).length === 1 && now2.status === 'UNRESOLVED';
            // recordedBy must be authorized at BASE: a product owner added in the same change cannot record a status.
            if (bare || statusProblem(now2, { humans: baseRegistries.humans, profiles: allProfiles, now }) !== null) {
                problems.push(`${ledgerPath}: ${starId}.${key}: changed without an authorized human product-owner record (basis, recordedBy authorized at base, recordedAt)`);
            } else if (typeof old?.recordedAt === 'string' && !(Date.parse(now2.recordedAt) > Date.parse(old.recordedAt))) {
                problems.push(`${ledgerPath}: ${starId}.${key}: a new status record must be later than the one it replaces`);
            }
        }
    }
    return problems;
}

/** Reports on the base can be neither modified nor deleted (LF text comparison). Maps are path -> text. */
export function compareReports(baseReports = {}, headReports = {}) {
    const problems = [];
    for (const [p, text] of Object.entries(baseReports)) {
        if (!Object.hasOwn(headReports, p) || headReports[p] === null) problems.push(`${p}: removed (AI review reports are immutable)`);
        else if (lf(headReports[p]) !== lf(text)) problems.push(`${p}: modified (AI review reports are immutable)`);
    }
    return problems;
}

/**
 * Head-file validation shared with the evaluators. V1: `ledger`, `supportingLedger`, `reviewers` (absent or null = not
 * checked). V2: for each library whose AI ledger is given, the policy V2 evaluator's file reasons and any record with
 * an unauthorized status.
 */
export function headFileProblems({
    packet, ledger, reviewers, supportingLedger = null, supportingPacket = null, aiReviewers = null, aiLedger = null, supportingAiLedger = null,
    contextualPacket = null, contextualAiLedger = null, v3Packet=null,v3AiLedger=null, reports = {}, now
} = {}) {
    const problems = [];
    for (const [text, read, label] of [[ledger, readLedger, LEDGER_PATH], [supportingLedger, supportingStarEvaluator.readLedger, SUPPORTING_LEDGER_PATH]]) {
        if (text === null || text === undefined) continue;
        const checked = read(text);
        if (checked.reason) problems.push(`${label}: ${checked.reason}${checked.starId ? ` (${checked.starId})` : ''}`);
    }
    if (reviewers !== null && reviewers !== undefined) {
        const { fileReasons } = evaluateStarRelease({ packet, ledger, reviewers });
        for (const reason of fileReasons.filter((r) => r.startsWith('REVIEWERS_'))) problems.push(`${REVIEWERS_PATH}: ${reason}`);
    }
    const texts = { packet, supportingPacket, aiLedger, supportingAiLedger, contextualPacket, contextualAiLedger,v3Packet,v3AiLedger };
    for (const lib of AI_LIBRARIES) {
        if (texts[lib.ledgerKey] === null || texts[lib.ledgerKey] === undefined) continue;
        const evaluation = lib.evaluator.evaluate({ packet: texts[lib.packetKey] ?? null, aiLedger: texts[lib.ledgerKey], aiReviewers, reviewers, reports, now });
        for (const reason of evaluation.fileReasons) {
            const label = reason.startsWith('AI_REVIEWERS_') ? AI_REVIEWERS_PATH : reason.startsWith('REVIEWERS_') ? REVIEWERS_PATH : reason.startsWith('PACKET_') ? `${lib.evaluator.libraryId} packet` : lib.ledgerPath;
            problems.push(`${label}: ${reason}`);
        }
        for (const r of evaluation.records) if (r.reasons.includes(AI_REASONS.STATUS_UNAUTHORIZED) && !evaluation.fileReasons.length) problems.push(`${lib.ledgerPath}: ${r.recordKey ?? r.starId}: ${AI_REASONS.STATUS_UNAUTHORIZED}`);
    }
    return [...new Set(problems)];
}

/**
 * Repository paths of the regular *.json report files directly under `dir` in the working tree, or null when `dir`
 * (or a parent below the working directory) is a symbolic link: that is refused, never followed.
 */
export function listReportFiles(dir) {
    if (symlinkedUnder(process.cwd(), dir)) return null;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
    return entries.filter((e) => e.isFile() && e.name.endsWith('.json')).map((e) => `${dir}/${e.name}`).sort();
}

/** Ids of the profiles in `headText` that `baseText` does not have (raw JSON; malformed files count as none). */
export function addedProfileIds(baseText, headText) {
    const ids = (t) => { try { return list(parseStrictJson(t)?.profiles).map((p) => p?.profileId); } catch { return []; } };
    const base = new Set(baseText === null ? [] : ids(baseText));
    return (headText === null ? [] : ids(headText)).filter((id) => !base.has(id));
}

// Per-record editorial revisions (recordRevisions.js): the libraries that carry them, with the head key of their packet.
export const REVISION_LIBRARIES = Object.freeze([
    Object.freeze({ library: LIBRARIES.starLibraryV2, packetKey: 'packet', ledgerKey: 'aiLedger' }),
    Object.freeze({ library: LIBRARIES.supportingStarsV1, packetKey: 'supportingPacket', ledgerKey: 'supportingAiLedger' })
]);
const revisionOrder = (p) => revisionFileNumber(p) ?? Number.MAX_SAFE_INTEGER;

/**
 * Repository paths of the *.json files under a revisions `dir` (docs/knowledge/releases/<libraryId>/revisions), in
 * numeric order, or null when `dir` is reached through a symlink. Misnamed files are listed so they are refused.
 */
export function listRevisionFiles(dir) {
    if (symlinkedUnder(process.cwd(), dir)) return null;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; }
    return entries.filter((e) => e.isFile() && e.name.endsWith('.json')).map((e) => `${dir}/${e.name}`).sort((a, b) => revisionOrder(a) - revisionOrder(b));
}

/** Revision files on the base can be neither modified nor deleted (revisions are append-only: a later file appends). */
export function compareRevisionFiles(baseFiles = {}, headFiles = {}) {
    const problems = [];
    for (const [p, textAtBase] of Object.entries(baseFiles)) {
        if (!Object.hasOwn(headFiles, p) || headFiles[p] === null) problems.push(`${p}: removed (per-record revision files are immutable once on main)`);
        else if (lf(headFiles[p]) !== lf(textAtBase)) problems.push(`${p}: modified (per-record revision files are immutable once on main; append a new REVISIONS-<n>.json)`);
    }
    // New files are numbered next in sequence: the head set is exactly REVISIONS-1..N (base files included).
    const names = revisionFilesProblem(Object.keys(headFiles).filter((p) => headFiles[p] !== null));
    if (names) problems.push(`revision files: ${names}`);
    return problems;
}

/**
 * Orphan revisions: every revision must be motivated by a review RECORDED in the head AI ledger, a decision of that
 * star whose reportPath, reviewedDigest and decision equal its motivatedBy.
 */
export function orphanRevisionProblems(revisionTexts, aiLedgerText, label) {
    const problems = [];
    let entries = [];
    try { entries = list(parseStrictJson(aiLedgerText)?.entries); } catch { /* reported by head validation */ }
    for (const [p, text] of Object.entries(revisionTexts)) {
        let revisions = [];
        try { revisions = list(parseStrictJson(text)?.revisions); } catch { continue; }
        for (const rev of revisions) {
            const m = rev?.motivatedBy ?? {};
            const recorded = list(entries.find((e) => e?.starId === rev?.starId && String(e?.recordId).endsWith(`.${e.starId}`))?.aiVerification) // a star's primary record
                .some((d) => d?.reportPath === m.reportPath && d?.reviewedDigest === m.reviewedDigest && d?.decision === m.decision);
            if (!recorded) problems.push(`${p}: revision ${rev?.revisionId} is not motivated by an AI decision recorded in ${label} (orphan revision)`);
        }
    }
    return problems;
}

export function checkStarLedger({
    env = process.env, git = makeGit(), read = (p) => (fs.existsSync(p) && !fs.lstatSync(p).isSymbolicLink() ? fs.readFileSync(p, 'utf8') : null), list: listHead = listReportFiles,
    listRevisions = listRevisionFiles, now = Date.now()
} = {}) {
    const range = resolveRange(env, git);
    const ci = env.CI === 'true' || env.GITHUB_ACTIONS === 'true' || Boolean(env.GITHUB_EVENT_NAME);
    if (!range.base && (ci || env.STAR_LEDGER_LOCAL_UNTRUSTED !== '1')) throw new Error('Trusted base unavailable; CI fails closed. Local non-authoritative mode requires STAR_LEDGER_LOCAL_UNTRUSTED=1.');
    const baseBlobs = new Map();
    const preload = paths => {
        if (!range.base) return;
        for (const [p, bytes] of readGitBlobs(git, range.base, paths.filter(p => !baseBlobs.has(p)))) baseBlobs.set(p, bytes);
    };
    const atBase = p => {
        if (!range.base) return null;
        if (!baseBlobs.has(p)) preload([p]);
        return lf(baseBlobs.get(p)?.toString('utf8') ?? null);
    };
    if (range.base && typeof git.lsTree !== 'function') throw new Error('git.lsTree unavailable: cannot list the base reports');
    const baseReportPaths = range.base ? AI_LIBRARIES.flatMap((lib) => git.lsTree(range.base, [`${lib.reviewsDir}/`])).filter((p) => /\/ai-reviews\/[^/]+\.json$/.test(p)) : [];
    preload(baseReportPaths);
    const baseReports = Object.fromEntries(baseReportPaths.map((p) => [p, atBase(p)]));
    const listed = AI_LIBRARIES.map((lib) => [lib, listHead(lib.reviewsDir)]);
    const dirProblems = listed.filter(([, paths]) => paths === null).map(([lib]) => `${lib.reviewsDir}: a symlinked review directory is refused`);
    const headReports = Object.fromEntries(listed.flatMap(([, paths]) => paths ?? []).map((p) => [p, lf(read(p))]).filter(([, text]) => text !== null));
    for (const p of baseReportPaths) if (!Object.hasOwn(headReports, p)) headReports[p] = null;
    const head = {
        packet: lf(read(PACKET_PATH)), ledger: lf(read(LEDGER_PATH)), reviewers: lf(read(REVIEWERS_PATH)), supportingLedger: lf(read(SUPPORTING_LEDGER_PATH)),
        supportingPacket: lf(read(SUPPORTING_PACKET_PATH)), aiReviewers: lf(read(AI_REVIEWERS_PATH)), aiLedger: lf(read(AI_LEDGER_PATH)), supportingAiLedger: lf(read(SUPPORTING_AI_LEDGER_PATH)),
        contextualPacket: deriveContextualPacket(lf(read(CONTEXTUAL_PROFILE_PATH)), lf(read(CONTEXTUAL_EDITORIAL_PATH))).packetText, contextualAiLedger: lf(read(CONTEXTUAL_AI_LEDGER_PATH)),v3AiLedger:lf(read(V3_AI_LEDGER_PATH))
    };
    const reports = Object.fromEntries(Object.entries(headReports).filter(([, text]) => text !== null));
    try { head.supportingPacket = composeSupportingPacket(head.supportingPacket, p => symlinkedUnder(process.cwd(), p) ? null : lf(read(p))); }
    catch (error) { dirProblems.push(error.message); head.supportingPacket = '{}'; }
    // Per-record revisions: base files immutable, head files applied so record digests are the EFFECTIVE ones.
    const revisionProblems = [];
    const supersededByLedger = new Map();
    for (const { library, packetKey, ledgerKey } of REVISION_LIBRARIES) {
        const basePaths = range.base ? git.lsTree(range.base, [`${library.revisionsDir}/`]).filter((p) => p.endsWith('.json')) : [];
        preload(basePaths);
        const headPaths = listRevisions(library.revisionsDir);
        if (headPaths === null) { revisionProblems.push(`${library.revisionsDir}: a symlinked revision directory is refused`); continue; }
        const headTexts = Object.fromEntries(headPaths.map((p) => [p, lf(read(p))]).filter(([, text]) => text !== null));
        const headWithRemoved = { ...headTexts };
        for (const p of basePaths) if (!Object.hasOwn(headWithRemoved, p)) headWithRemoved[p] = null;
        revisionProblems.push(...compareRevisionFiles(Object.fromEntries(basePaths.map((p) => [p, atBase(p)])), headWithRemoved));
        if (Object.keys(headTexts).length === 0 || head[packetKey] === null) continue;
        const applied = applyRecordRevisions(head[packetKey], Object.values(headTexts), { reports, starIds: library.starIds });
        if (applied.reason) { revisionProblems.push(`${library.revisionsDir}: per-record revisions refused (${applied.reason}: ${applied.detail})`); head[packetKey] = '{}'; continue; }
        head[packetKey] = applied.text;
        // Applied without a reason: every revision's base equals the record as the chain left it.
        const superseded = new Map();
        for (const t of Object.values(headTexts)) for (const rev of list(parseStrictJson(t)?.revisions)) {
            if (!superseded.has(rev.starId)) superseded.set(rev.starId, new Set());
            superseded.get(rev.starId).add(rev.base.contentDigest);
        }
        supersededByLedger.set(ledgerKey, superseded);
        revisionProblems.push(...orphanRevisionProblems(headTexts, head[ledgerKey], library.paths.aiLedger));
    }
    // Same effective V3 packet used by the builder and review tools; immutable text-only revisions.
    const v3BasePaths=range.base?git.lsTree(range.base,[`${V3_LIBRARY.revisionsDir}/`]).filter(p=>p.endsWith('.json')):[];
    preload(v3BasePaths);
    const v3HeadPaths=listRevisions(V3_LIBRARY.revisionsDir);
    if(v3HeadPaths===null)revisionProblems.push('V3 revisions directory: symlink refused');
    const v3Revisions=Object.fromEntries((v3HeadPaths??[]).map(p=>[p,lf(read(p))]).filter(([,t])=>t!==null));
    const v3Compared={...v3Revisions};for(const p of v3BasePaths)if(!Object.hasOwn(v3Compared,p))v3Compared[p]=null;
    revisionProblems.push(...compareRevisionFiles(Object.fromEntries(v3BasePaths.map(p=>[p,atBase(p)])),v3Compared));
    // Match readV3Text's LF view, including Markdown pinned by FULL_FILE_BYTES.
    // Normalize only in memory; source files and their historical pins stay unchanged.
    const v3=readV3Inputs(V3_LIBRARY,process.cwd(),{read:p=>lf(read(p)),reports,revisions:v3Revisions});
    head.v3Packet=v3.packet;
    if(head.v3AiLedger!==null&&v3.revisionProblem)revisionProblems.push(`V3 effective packet: ${v3.revisionProblem}`);
    // Only a fully verified chain can authorize old rejection digests. Keep each digest under its revision's record identity,
    // never a library-wide union (the shared V3 function derives it).
    const v3Superseded = v3.revisionProblem ? new Map() : v3.supersededByRecord;
    supersededByLedger.set('v3AiLedger', v3Superseded);
    // Verified bases of post-release corrections (recorded QA finding for exactly that record and digest): only these
    // may carry an approval bound to a digest that is no longer effective (the shared V3 function derives them).
    const postReleaseByLedger = new Map([['v3AiLedger', v3.revisionProblem ? new Map() : v3.postReleaseBases ?? new Map()]]);
    const registries = headRegistries(head, now);
    const baseRegistries = headRegistries({ reviewers: atBase(REVIEWERS_PATH), aiReviewers: atBase(AI_REVIEWERS_PATH) }, now);
    const stats = { appended: 0, statusChanges: 0 };
    const aiProblems = AI_LIBRARIES.flatMap((lib) => {
        const evaluation = lib.evaluator.evaluate({ packet: head[lib.packetKey], aiLedger: head[lib.ledgerKey], aiReviewers: head.aiReviewers, reviewers: head.reviewers, reports, now });
        const records = new Map(evaluation.records.map((r) => [r.recordKey ?? r.starId, r.contentDigest]));
        return compareAiLedgers(atBase(lib.ledgerPath), head[lib.ledgerKey], lib.ledgerPath, { libraryId: lib.evaluator.libraryId, records, registries, baseRegistries, reports, now, stats, superseded: supersededByLedger.get(lib.ledgerKey), postReleaseApproved: postReleaseByLedger.get(lib.ledgerKey) });
    });
    const added = addedProfileIds(atBase(AI_REVIEWERS_PATH), head.aiReviewers);
    // A profile added in this change must pass its registration rules (owner record by an authorized owner, or a
    // recorded owner delegation: decision id, effective date, provider and model allowlist, AI-agent registrar).
    for (const id of added) {
        const profile = registries.profiles.get(id);
        if (profile && !profile.authorized) aiProblems.push(`${AI_REVIEWERS_PATH}: added profile ${id} is not authorized (${profile.authorizationProblem})`);
    }
    if (added.length && (stats.appended || stats.statusChanges)) {
        aiProblems.push(`${AI_REVIEWERS_PATH}: this change adds AI profile(s) ${added.join(', ')} and also appends AI decisions or changes a status; a profile must be registered in a separate, earlier change`);
    }
    // Every committed report is referenced by an AI decision of the head ledgers (no orphan report).
    const referenced = new Set(AI_LIBRARIES.flatMap((lib) => { try { return list(parseStrictJson(head[lib.ledgerKey])?.entries).flatMap((e) => list(e?.aiVerification).map((d) => d?.reportPath)); } catch { return []; } }));
    for (const p of Object.keys(reports)) if (!referenced.has(p)) aiProblems.push(`${p}: not referenced by any AI decision (orphan report)`);
    const problems = [
        ...compareLedgers(atBase(LEDGER_PATH), head.ledger),
        ...compareLedgers(atBase(SUPPORTING_LEDGER_PATH), head.supportingLedger, SUPPORTING_LEDGER_PATH),
        ...compareReviewers(atBase(REVIEWERS_PATH), head.reviewers),
        ...compareAiReviewers(atBase(AI_REVIEWERS_PATH), head.aiReviewers),
        ...compareReports(baseReports, headReports),
        ...dirProblems,
        ...revisionProblems,
        ...aiProblems,
        ...headFileProblems({ ...head, reports, now })
    ];
    return { base: range.base ?? null, problems: [...new Set(problems)] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        const { base, problems } = checkStarLedger();
        if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1); }
        console.log(`star release ledger checks PASSED (base ${base ?? 'none: LOCAL_NON_AUTHORITATIVE'})`);
    } catch (error) {
        console.error(`FAIL ${error.message}`);
        process.exit(1);
    }
}
