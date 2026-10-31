#!/usr/bin/env node
// Phase 1 attestation enforcement (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 11), INERT until an authentic
// owner adoption record (b3.policy-adoption/1) is on the TRUSTED BASE.
//   node scripts/release/validate-attestation-enforce.mjs        (no flags, no options)
// Activation is decided only from the base snapshot (resolved like check-star-ledger.mjs: RESEARCH_CI_BASE, the GitHub event,
// or origin/main). A change cannot activate, deactivate or modify enforcement for itself. There is no environment variable,
// flag or option that activates enforcement or skips the adoption check. Read-only: this file and the policy module use no
// write API. NOT imported by check-star-ledger.mjs, any builder or any runtime (owner gate G6).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeGit, resolveRange } from '../research/validate-research.mjs';
import { aiLedgerPath, aiReviewsDir, lf } from '../../backend/src/knowledge/stars/aiReleasePolicy.js';
import { parseStrictJson } from '../../backend/src/knowledge/stars/starReleaseGates.js';
import {
    ATTESTATION_LIBRARY_IDS, ATTEST_WARNINGS, attestationPath, attestationSetProblems, attestationsDir, validateAttestation
} from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import {
    ADOPTION_PATH, ADOPTION_REASONS as A, GOVERNANCE_PATH, adoptionChangeProblems, adoptionProblems
} from '../../backend/src/knowledge/attestation/policyAdoption.js';

export const AI_REVIEWERS_FILE = 'docs/knowledge/releases/ai-reviewers.json';
export const ENFORCE_CODES = Object.freeze(Object.fromEntries(['ATTESTATION_MISSING', 'ATTESTATION_BEFORE_ADOPTION', 'ATTESTATION_ENTRY_INVALID', 'LEDGER_MALFORMED', 'SNAPSHOT_UNSAFE_PATH', 'TARGET_TIP_UNAVAILABLE', 'ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH']
    .map((c) => [c, c])));
const E = ENFORCE_CODES;

/** Paths a change that ADDS the adoption record may touch (everything else breaks isolation). */
const ADOPTION_ALLOWED_PATHS = new Set([ADOPTION_PATH, GOVERNANCE_PATH, '.github/CODEOWNERS', 'docs/engineering/meta/DOCUMENTATION_INVENTORY.json']);
const ADOPTION_ALLOWED_PATTERNS = [/^docs\/planning\/[^/]+\.md$/, /^docs\/knowledge\/research\/[^/]+\/(?:evidence\/)?(?:input-pins|source-pins)\.json$/];
export const adoptionPathAllowed = (p) => typeof p === 'string' && (ADOPTION_ALLOWED_PATHS.has(p) || ADOPTION_ALLOWED_PATTERNS.some((re) => re.test(p)));

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const isText = (v) => typeof v === 'string';

/** Decisions of one ledger text: { decisions: Array<{ starId, d }> } | { malformed: true }. null/undefined text = no ledger = no decisions. */
function ledgerDecisions(text) {
    if (text === null || text === undefined) return { decisions: [] };
    if (!isText(text)) return { malformed: true };
    let ledger;
    try { ledger = parseStrictJson(lf(text)); } catch { return { malformed: true }; }
    if (!isObject(ledger) || !Array.isArray(ledger.entries)) return { malformed: true };
    const decisions = [];
    for (const entry of ledger.entries) {
        if (!isObject(entry) || !isText(entry.starId) || !Array.isArray(entry.aiVerification)) return { malformed: true };
        for (const d of entry.aiVerification) {
            if (!isObject(d) || !isText(d.reportPath)) return { malformed: true };
            decisions.push({ starId: entry.starId, d });
        }
    }
    return { decisions };
}

function profileIds(text) {
    try { const v = parseStrictJson(lf(text)); return Array.isArray(v?.profiles) ? v.profiles.map((p) => p?.profileId) : null; } catch { return null; }
}

/** True when the head AI reviewer registry adds a profile (or cannot be compared: fail closed). */
function addsProfile(baseText, headText) {
    if (!isText(headText)) return false;
    if (isText(baseText) && lf(baseText) === lf(headText)) return false;
    const head = profileIds(headText);
    if (head === null) return true;
    const base = isText(baseText) ? profileIds(baseText) : [];
    if (base === null) return true;
    const known = new Set(base);
    return head.some((id) => !known.has(id));
}

/** Every non-null adoption record held by the target tips. Accepts records: [{commit, adoptionText}] and the legacy { adoptionText } shape. */
const tipRecords = (tip) => (Array.isArray(tip.records) ? tip.records.map((r) => r?.adoptionText) : [tip.adoptionText]).filter(isText);

/**
 * Pure enforcement decision. base/head: { commit, adoptionText, governanceText, ledgers, reports, attestations, otherAttestationEntries,
 * aiReviewersText, unsafePaths? }. Returns { state, problems: [{code, path, detail}], notes }.
 * tip: { adoptionText } of the TARGET branch tip, or { unavailable: 'fail'|'note' } (the CLI always supplies it; absent = not checked).
 * changedPaths: paths changed by this change (absent = unknown; fails closed only when an adoption record is added).
 */
export function enforcementResult({ base, head, now, tip, changedPaths } = {}) {
    const problems = [];
    const notes = [];
    const seen = new Set();
    const add = (code, p, detail) => {
        const key = `${code}\u0000${p}\u0000${detail}`;
        if (!seen.has(key)) { seen.add(key); problems.push({ code, path: p, detail }); }
    };
    let predates = false;
    let offDefault = false;
    const finish = (state) => ({
        state: (predates || offDefault) && state !== 'LOCAL_NON_AUTHORITATIVE' ? 'INVALID' : state,
        problems: problems.sort((a, b) => cmp(a.code, b.code) || cmp(a.path, b.path) || cmp(a.detail, b.detail)),
        notes: [...new Set(notes)].sort(cmp)
    });
    const nonAuthoritative = !base || base.commit === null || base.commit === undefined;
    // Without a trusted base the base snapshot is treated as empty: activation is unknown and the INERT rules apply.
    const b = nonAuthoritative ? { adoptionText: null, governanceText: null, ledgers: {}, attestations: {}, otherAttestationEntries: [], aiReviewersText: null } : base;
    const h = head ?? {};
    const headAttestations = isObject(h.attestations) ? h.attestations : {};
    const baseAttestations = isObject(b.attestations) ? b.attestations : {};
    const headOthers = Array.isArray(h.otherAttestationEntries) ? h.otherAttestationEntries : [];
    for (const p of Array.isArray(h.unsafePaths) ? h.unsafePaths : []) add(E.SNAPSHOT_UNSAFE_PATH, p, 'symbolic link or unreadable entry refused');

    // 0. Stale branch: the target tip adopted revision 3.1 but this change's merge-base predates it (or holds a different record).
    if (!nonAuthoritative && isObject(tip)) {
        if (tip.unavailable === 'fail') add(E.TARGET_TIP_UNAVAILABLE, 'target branch tip', 'the target branch tip could not be resolved; activation cannot be confirmed');
        else if (tip.unavailable === 'note') notes.push('target branch tip not resolved (STAR_LEDGER_LOCAL_UNTRUSTED=1): a stale local branch was not checked');
        else if (tipRecords(tip).some((t) => !(isText(b.adoptionText) && lf(b.adoptionText) === lf(t)))) {
            predates = true;
            add(A.ADOPTION_BRANCH_PREDATES, ADOPTION_PATH, 'the target branch has adopted revision 3.1 but this change\'s merge-base predates it; rebase onto the adopted base');
        }
        // GAP-P1-02: a base that holds a record is trusted only when EVERY resolved target tip holds the same record, and (when
        // RESEARCH_CI_BASE selected the base) the base is an ancestor of the default branch. Otherwise the record may live on an
        // unmerged branch; activation is not trusted and the change fails.
        if (tip.unavailable === undefined) {
            if (tip.defaultMissing) notes.push('default branch tip not resolved locally; not checked');
            if (tip.baseNotAncestor) {
                offDefault = true;
                add(E.ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH, ADOPTION_PATH, 'the supplied base is not an ancestor of the default branch; activation is not trusted');
            }
            if (isText(b.adoptionText) && Array.isArray(tip.lacking) && tip.lacking.length) {
                offDefault = true;
                add(E.ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH, ADOPTION_PATH, 'the base holds an adoption record that a target branch tip does not; the record is not on the default branch');
            }
        }
    }

    // 1. Activation, from the BASE snapshot only.
    let state = 'INERT';
    let baseAdopted = false;
    if (b.adoptionText !== null && b.adoptionText !== undefined) {
        baseAdopted = true;
        const inner = isText(b.adoptionText)
            ? adoptionProblems(b.adoptionText, { governanceText: b.governanceText ?? null, now, checkGovernanceHash: false })
            : [{ code: A.ADOPTION_MALFORMED, detail: 'adoption text' }];
        if (inner.length) {
            state = 'INVALID';
            add(A.ADOPTION_INVALID_AT_BASE, ADOPTION_PATH, 'the adoption record on the trusted base is not valid');
            for (const p of inner) add(p.code, ADOPTION_PATH, p.detail);
        } else state = 'ACTIVE';
        // 2. Immutability: a change cannot modify or remove the record that governs it.
        for (const p of adoptionChangeProblems(b.adoptionText, h.adoptionText ?? null)) add(p.code, ADOPTION_PATH, p.detail);
    }

    const baseDecisionSets = {};
    const headDecisionSets = {};
    const appended = [];
    let ledgerMalformed = false;
    const needDecisions = state === 'ACTIVE' || (!baseAdopted && isText(h.adoptionText));
    if (needDecisions) {
        for (const id of ATTESTATION_LIBRARY_IDS) {
            const ledgerPath = aiLedgerPath(id);
            const baseL = ledgerDecisions(b.ledgers?.[id]);
            const headL = ledgerDecisions(h.ledgers?.[id]);
            if (baseL.malformed) { add(E.LEDGER_MALFORMED, ledgerPath, 'ledger at base'); ledgerMalformed = true; }
            if (headL.malformed) { add(E.LEDGER_MALFORMED, ledgerPath, 'ledger at head'); ledgerMalformed = true; }
            if (baseL.malformed || headL.malformed) continue;
            const baseSet = new Set(baseL.decisions.map((x) => x.d.reportPath));
            baseDecisionSets[id] = baseSet;
            headDecisionSets[id] = new Set(headL.decisions.map((x) => x.d.reportPath));
            for (const x of headL.decisions) if (!baseSet.has(x.d.reportPath)) appended.push({ libraryId: id, ...x });
        }
    }

    if (state === 'ACTIVE') {
        // 5. Every appended decision needs a valid attestation.
        for (const { libraryId, starId, d } of appended) {
            const p = attestationPath(libraryId, starId, d.reviewedDigest);
            const text = headAttestations[p];
            if (!isText(text)) { add(E.ATTESTATION_MISSING, p, 'appended decision has no attestation'); continue; }
            const result = validateAttestation(text, {
                path: p, reportText: isObject(h.reports) && isText(h.reports[d.reportPath]) ? h.reports[d.reportPath] : null, mode: 'recorded',
                ledgerDecision: d, contentDigest: null, transcript: null, now
            });
            for (const pr of result.problems) add(pr.code, p, pr.detail);
            for (const w of result.warnings) {
                notes.push(w.code === ATTEST_WARNINGS.ATTEST_TRANSCRIPT_NOT_VERIFIED
                    ? `${p}: ${w.code}: owner must verify the transcript locally with validate-attestation.mjs`
                    : `${p}: ${w.code}: ${w.detail}`);
            }
        }
        if (!ledgerMalformed) {
            const union = (sets) => new Set(Object.values(sets).flatMap((s) => [...s]));
            for (const pr of attestationSetProblems({
                head: headAttestations, base: baseAttestations, baseDecisionReportPaths: union(baseDecisionSets), headDecisionReportPaths: union(headDecisionSets)
            })) add(pr.code, pr.path, pr.detail);
        }
        for (const entry of headOthers) add(E.ATTESTATION_ENTRY_INVALID, entry, 'not a regular *.attestation.json file');
        return finish('ACTIVE');
    }
    if (state === 'INVALID') return finish('INVALID');

    // INERT (or local non-authoritative).
    const headAdded = isText(h.adoptionText);
    if (headAdded) {
        // 3. Adoption added in this change: its own validity, and isolation from everything it would govern.
        for (const p of adoptionProblems(h.adoptionText, { governanceText: h.governanceText ?? null, now, checkGovernanceHash: true })) add(p.code, ADOPTION_PATH, p.detail);
        const attestationChanged = Object.keys(headAttestations).length > 0 || headOthers.length > 0
            || Object.keys(baseAttestations).some((p) => !isText(headAttestations[p]) || lf(headAttestations[p]) !== lf(baseAttestations[p]));
        if (appended.length) add(A.ADOPTION_NOT_ISOLATED, ADOPTION_PATH, `this change also appends ${appended.length} AI decision(s)`);
        if (attestationChanged) add(A.ADOPTION_NOT_ISOLATED, ADOPTION_PATH, 'this change also adds or modifies attestations');
        if (!Array.isArray(changedPaths)) add(A.ADOPTION_NOT_ISOLATED, ADOPTION_PATH, 'the changed paths are unknown');
        else {
            const outside = changedPaths.filter((p) => !adoptionPathAllowed(p)).length;
            if (outside) add(A.ADOPTION_NOT_ISOLATED, ADOPTION_PATH, `${outside} changed path(s) outside the adoption allowlist`);
        }
        if (addsProfile(b.aiReviewersText, h.aiReviewersText)) add(A.ADOPTION_NOT_ISOLATED, ADOPTION_PATH, 'this change also adds an AI reviewer profile');
        notes.push('adoption record added in this change; enforcement activates only once it is on the trusted base');
    }
    // 4. Nothing may be attested before adoption.
    for (const p of Object.keys(headAttestations)) add(E.ATTESTATION_BEFORE_ADOPTION, p, 'attestation present while revision 3.1 is not adopted at base');
    for (const p of headOthers) add(E.ATTESTATION_BEFORE_ADOPTION, p, 'attestation directory entry present while revision 3.1 is not adopted at base');
    if (nonAuthoritative) notes.push('no trusted base: activation unknown, treated as not adopted (LOCAL_NON_AUTHORITATIVE)');
    return finish(nonAuthoritative ? 'LOCAL_NON_AUTHORITATIVE' : 'INERT');
}

// ---------- snapshots (read-only) ----------

const fileExistsKind = (rel) => {
    try { return fs.lstatSync(rel); } catch { return null; }
};
/** Refuse a path whose any existing component below the working directory is a symbolic link. */
function symlinkedPath(rel) {
    const parts = rel.split('/');
    let cur = '';
    for (const part of parts) {
        cur = cur ? `${cur}/${part}` : part;
        const st = fileExistsKind(cur);
        if (st === null) return false;
        if (st.isSymbolicLink()) return true;
    }
    return false;
}

function headSnapshot(unsafe) {
    const read = (rel) => {
        if (symlinkedPath(rel)) { unsafe.push(rel); return null; }
        const st = fileExistsKind(rel);
        if (st === null) return null;
        if (!st.isFile()) { unsafe.push(rel); return null; }
        return lf(fs.readFileSync(rel, 'utf8'));
    };
    const ledgers = {};
    const reports = {};
    const attestations = {};
    const others = [];
    for (const id of ATTESTATION_LIBRARY_IDS) {
        ledgers[id] = read(aiLedgerPath(id));
        const rdir = aiReviewsDir(id);
        if (symlinkedPath(rdir)) unsafe.push(rdir);
        else {
            let entries = [];
            try { entries = fs.readdirSync(rdir, { withFileTypes: true }); } catch { /* absent */ }
            for (const e of entries) if (e.name.endsWith('.json')) { const t = read(`${rdir}/${e.name}`); if (t !== null) reports[`${rdir}/${e.name}`] = t; }
        }
        const adir = attestationsDir(id);
        if (symlinkedPath(adir)) { unsafe.push(adir); others.push(adir); continue; }
        let entries = [];
        try { entries = fs.readdirSync(adir, { withFileTypes: true }); } catch { /* absent */ }
        for (const e of entries) {
            const rel = `${adir}/${e.name}`;
            if (e.isFile() && e.name.endsWith('.attestation.json')) { const t = read(rel); if (t !== null) attestations[rel] = t; else others.push(rel); } else others.push(rel);
        }
    }
    return {
        commit: null, adoptionText: read(ADOPTION_PATH), governanceText: read(GOVERNANCE_PATH), ledgers, reports, attestations,
        otherAttestationEntries: others.sort(cmp), aiReviewersText: read(AI_REVIEWERS_FILE), unsafePaths: [...new Set(unsafe)].sort(cmp)
    };
}

function baseSnapshot(git, base) {
    const show = (p) => { const buf = git.show(base, p); return buf === null || buf === undefined ? null : lf(buf.toString('utf8')); };
    const ledgers = {};
    const attestations = {};
    const others = [];
    for (const id of ATTESTATION_LIBRARY_IDS) {
        ledgers[id] = show(aiLedgerPath(id));
        const adir = attestationsDir(id);
        for (const p of git.lsTree(base, [`${adir}/`])) {
            const name = p.slice(adir.length + 1);
            if (!name.includes('/') && name.endsWith('.attestation.json')) attestations[p] = show(p) ?? ''; else others.push(p);
        }
    }
    return {
        commit: base, adoptionText: show(ADOPTION_PATH), governanceText: show(GOVERNANCE_PATH), ledgers, reports: {}, attestations,
        otherAttestationEntries: others.sort(cmp), aiReviewersText: show(AI_REVIEWERS_FILE)
    };
}

// ---------- target branch tip (stale-branch guard) ----------

const ZERO_SHA = /^0{40}$/;
/** Read-only rev-parse: the commit sha of a ref or sha, or null. */
const revParse = (ref) => {
    try { return execFileSync('git', ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { encoding: 'utf8', stdio: 'pipe' }).trim() || null; } catch { return null; }
};
/** The ref of the target branch tip, resolved like the base: RESEARCH_CI_BASE, the GitHub event, or origin/main for a local run. */
const BRANCH = /^[\w./-]+$/;
/**
 * Every ref that must be checked as a target tip; null when the event cannot be read. A stale pull_request payload is
 * covered by also checking the LIVE target branch (refs/remotes/origin/<GITHUB_BASE_REF>). In CI the default branch tip is
 * listed next to RESEARCH_CI_BASE, and tipSnapshot compares EVERY listed tip (not just the first that holds a record) and
 * proves the supplied base is an ancestor of the default branch.
 */
const DEFAULT_REF = 'refs/remotes/origin/main';
/** The default branch tip ref: the event's repository.default_branch when it is a valid branch name, else origin/main. */
const defaultRefOf = (event) => {
    const branch = event?.repository?.default_branch;
    return typeof branch === 'string' && BRANCH.test(branch) ? `refs/remotes/origin/${branch}` : DEFAULT_REF;
};
const dedupe = (refs) => refs.filter((r, i) => r === null || refs.indexOf(r) === i);
export function tipRefs(env, ci, readEvent = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))) {
    const name = env.GITHUB_EVENT_NAME;
    let event = {};
    try { if (env.GITHUB_EVENT_PATH) event = readEvent(env.GITHUB_EVENT_PATH); } catch { if (!env.RESEARCH_CI_BASE || (ci && (name === 'pull_request' || name === 'push'))) return null; }
    const def = defaultRefOf(event);
    // The default branch tip is ALWAYS a target tip, in every mode: a record on a non-default target branch is never trusted.
    // A trusted-base runner sets RESEARCH_CI_BASE in CI; the event's own tips (payload base, live target, push `before`) are still checked.
    const withEvent = (rest) => (env.RESEARCH_CI_BASE ? dedupe([env.RESEARCH_CI_BASE, ...rest]) : rest);
    if (env.RESEARCH_CI_BASE && !(ci && (name === 'pull_request' || name === 'push'))) return dedupe([env.RESEARCH_CI_BASE, def]);
    if (name === 'pull_request') {
        const live = typeof env.GITHUB_BASE_REF === 'string' && BRANCH.test(env.GITHUB_BASE_REF) ? `refs/remotes/origin/${env.GITHUB_BASE_REF}` : null;
        return withEvent(dedupe([event.pull_request?.base?.sha ?? null, live, def]));
    }
    if (name === 'push') {
        const before = typeof event.before === 'string' && !ZERO_SHA.test(event.before) ? event.before : null;
        // A push to a feature branch: its own previous tip is not the target; the default branch tip is checked too.
        return withEvent(dedupe([before ?? def, def]));
    }
    return [DEFAULT_REF];
}
/** True when `ancestor` is an ancestor of (or equal to) `ref`. Read-only; any error is false (fail closed). */
const isAncestor = (ancestor, ref) => {
    try { execFileSync('git', ['merge-base', '--is-ancestor', ancestor, ref], { stdio: 'pipe' }); return true; } catch { return false; }
};
function tipSnapshot({ env, git, strict, ci, base }) {
    const refs = tipRefs(env, ci);
    const commits = Array.isArray(refs) ? refs.map((ref) => (typeof ref === 'string' ? revParse(ref) : null)) : [null];
    // The default branch ref is mandatory in CI/strict mode. A non-CI run that selected its base with RESEARCH_CI_BASE and has no
    // default branch ref at all cannot check that tip (the other tips still are); it is non-authoritative for it.
    const defaultMissing = !ci && Array.isArray(refs) && Boolean(env.RESEARCH_CI_BASE) && refs.length > 1 && !commits[commits.length - 1];
    const usable = defaultMissing ? commits.slice(0, -1) : commits;
    if (usable.some((c) => !c)) return { unavailable: strict ? 'fail' : 'note' };
    // Read every tip. The first one holding a record is compared with the merge-base record (stale-branch guard); tips that
    // hold NO record are returned in `lacking`, so a base record missing from any target tip is never trusted.
    const texts = usable.map((commit) => { const buf = git.show(commit, ADOPTION_PATH); return buf === null || buf === undefined ? null : lf(buf.toString('utf8')); });
    const first = texts.findIndex((t) => t !== null);
    // The base must be an ancestor of the default branch tip whenever it holds an adoption record (any mode), and for an injected
    // RESEARCH_CI_BASE in CI. A record that lives only on a non-default target branch is therefore never trusted.
    const baseHoldsRecord = Boolean(base) && git.show(base, ADOPTION_PATH) != null;
    const defaultCommit = defaultMissing ? null : commits[commits.length - 1];
    const baseNotAncestor = Boolean(base && defaultCommit && (baseHoldsRecord || (ci && env.RESEARCH_CI_BASE)) && !isAncestor(base, defaultCommit));
    const lacking = usable.filter((_, i) => texts[i] === null);
    const records = usable.map((commit, i) => ({ commit, adoptionText: texts[i] }));
    return { commit: first >= 0 ? usable[first] : usable[0], adoptionText: first >= 0 ? texts[first] : null, lacking, baseNotAncestor, records, ...(defaultMissing ? { defaultMissing: true } : {}) };
}

const redact = (s) => String(s).replace(/req_[A-Za-z0-9]+/g, 'req_[redacted]').replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '[redacted-id]');

/** Runs the whole check against the working tree and the trusted base. Returns { exitCode, lines }. */
export function runEnforcement({ env = process.env, git = makeGit(), now = Date.now() } = {}) {
    const range = resolveRange(env, git);
    const ci = Boolean(env.CI) || env.GITHUB_ACTIONS === 'true' || Boolean(env.GITHUB_EVENT_NAME);
    if (!range.base && (ci || env.STAR_LEDGER_LOCAL_UNTRUSTED !== '1')) {
        throw new Error('Trusted base unavailable; CI fails closed. Local non-authoritative mode requires STAR_LEDGER_LOCAL_UNTRUSTED=1.');
    }
    const base = range.base ? baseSnapshot(git, range.base) : { commit: null };
    const head = headSnapshot([]);
    const tip = range.base ? tipSnapshot({ env, git, ci, base: range.base, strict: ci || env.STAR_LEDGER_LOCAL_UNTRUSTED !== '1' }) : undefined;
    const result = enforcementResult({ base, head, now, tip, changedPaths: range.base ? range.paths : undefined });
    const lines = result.problems.map((p) => redact(`FAIL ${p.code} ${p.path} ${p.detail}`));
    for (const n of result.notes) lines.push(redact(`NOTE ${n}`));
    const failed = result.problems.length > 0;
    const predates = result.problems.some((p) => p.code === A.ADOPTION_BRANCH_PREDATES);
    const offDefault = result.problems.some((p) => p.code === E.ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH);
    const adoption = offDefault ? 'record at base not on the default branch; activation not trusted' : predates ? 'adopted on the target tip, not at this base' : result.state === 'ACTIVE' ? 'adopted at base'
        : result.state === 'INVALID' ? 'adoption record at base invalid' : 'not adopted';
    lines.push(`attestation enforcement ${result.state} (base ${range.base ?? 'none'}): ${failed ? 'FAILED' : 'PASSED'} (${result.problems.length} problem(s)); revision 3.1 ${adoption}; validation publishes nothing`);
    return { exitCode: failed ? 1 : 0, lines };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
    if (process.argv.length > 2) {
        console.error('FAIL USAGE node scripts/release/validate-attestation-enforce.mjs (no arguments, flags or options)');
        process.exit(2);
    }
    try {
        const { exitCode, lines } = runEnforcement();
        for (const line of lines) console.log(line);
        process.exit(exitCode);
    } catch (error) {
        console.error(redact(`FAIL ${error.message}`));
        process.exit(1);
    }
}
