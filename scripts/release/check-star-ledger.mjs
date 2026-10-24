#!/usr/bin/env node
// Base-anchored append-only check for the star release governance files (CI research job): the Star Knowledge V2
// ledger, the Supporting Star Knowledge V1 ledger and the shared reviewer list.
//   node scripts/release/check-star-ledger.mjs
// Trust root: the merge-base of the change, resolved exactly as scripts/research/validate-research.mjs does
// (RESEARCH_CI_BASE, or the GitHub pull_request/push event, or origin/main for a local run). Against that base:
//   - each review-ledger.json: no entry removed; in every gate list the base decisions are unchanged (same keys, values and
//     key order) and new decisions are only appended. Identity fields may change (buildStarRelease --sync-ledger).
//   - authorized-reviewers.json: no reviewer removed (removal is not supported: revoking a reviewer is a policy change
//     to this check, reviewed by the code owner); an existing entry keeps every field, and its roles may only be
//     appended to.
//   - every head file passes the evaluator's file validation (no duplicate key, duplicate entry or malformed entry).
// CI fails closed without a trusted base; a local run without origin/main needs STAR_LEDGER_LOCAL_UNTRUSTED=1.
// There is no signing: authenticity rests on the reviewed pull request (CODEOWNERS and the owner's branch ruleset).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { makeGit, resolveRange } from '../research/validate-research.mjs';
import { GATES, REVIEWER_KEYS, evaluateStarRelease, parseStrictJson, readLedger, supportingStarEvaluator } from '../../backend/src/knowledge/stars/starReleaseGates.js';

export const LEDGER_PATH = 'docs/knowledge/releases/star-library-v2/review-ledger.json';
export const REVIEWERS_PATH = 'docs/knowledge/releases/authorized-reviewers.json';
export const PACKET_PATH = 'docs/knowledge/research/star-library-v2/STAR_LIBRARY.json';
// Supporting Star Knowledge V1 (docs/tuvi/SUPPORTING_STAR_KNOWLEDGE_V1.md): same rules, its own ledger.
export const SUPPORTING_LEDGER_PATH = 'docs/knowledge/releases/supporting-stars-v1/review-ledger.json';
export const SUPPORTING_PACKET_PATH = 'docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json';

const lf = (text) => (text === null || text === undefined ? null : text.replace(/\r\n/g, '\n'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function parse(text, label, problems) {
    if (text === null) return null;
    try { return parseStrictJson(text); } catch { problems.push(`${label}: not valid JSON (or a duplicate key)`); return undefined; }
}

/** Append-only comparison of two ledger texts (null = file absent); `ledgerPath` labels the problems. */
export function compareLedgers(baseText, headText, ledgerPath = LEDGER_PATH) {
    const problems = [];
    if (baseText === null) return problems; // new file: nothing to preserve
    if (headText === null) return [`${ledgerPath}: removed (the ledger is append-only)`];
    const base = parse(baseText, `${ledgerPath} at base`, problems);
    const head = parse(headText, ledgerPath, problems);
    if (!base || !head) return problems;
    const headEntries = new Map((Array.isArray(head.entries) ? head.entries : []).map((e) => [e?.starId, e]));
    for (const entry of Array.isArray(base.entries) ? base.entries : []) {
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
    const headById = new Map((Array.isArray(head.reviewers) ? head.reviewers : []).map((r) => [r?.reviewerId, r]));
    for (const r of Array.isArray(base.reviewers) ? base.reviewers : []) {
        const now = headById.get(r?.reviewerId);
        if (!now) { problems.push(`${REVIEWERS_PATH}: reviewer ${r?.reviewerId} removed (removal is not supported)`); continue; }
        for (const key of REVIEWER_KEYS.filter((k) => k !== 'roles')) if (!same(r[key], now[key])) problems.push(`${REVIEWERS_PATH}: reviewer ${r.reviewerId}: ${key} rewritten`);
        const roles = Array.isArray(r.roles) ? r.roles : [];
        if (!Array.isArray(now.roles) || !same(roles, now.roles.slice(0, roles.length))) problems.push(`${REVIEWERS_PATH}: reviewer ${r.reviewerId}: roles may only be appended`);
    }
    if (base.schema !== head.schema) problems.push(`${REVIEWERS_PATH}: schema changed`);
    return problems;
}

/** Head-file validation shared with the evaluator (`supportingLedger` absent or null = no supporting ledger). */
export function headFileProblems({ packet, ledger, reviewers, supportingLedger = null }) {
    const problems = [];
    for (const [text, read, label] of [[ledger, readLedger, LEDGER_PATH], [supportingLedger, supportingStarEvaluator.readLedger, SUPPORTING_LEDGER_PATH]]) {
        if (text === null) continue;
        const checked = read(text);
        if (checked.reason) problems.push(`${label}: ${checked.reason}${checked.starId ? ` (${checked.starId})` : ''}`);
    }
    if (reviewers !== null) {
        const { fileReasons } = evaluateStarRelease({ packet, ledger, reviewers });
        for (const reason of fileReasons.filter((r) => r.startsWith('REVIEWERS_'))) problems.push(`${REVIEWERS_PATH}: ${reason}`);
    }
    return problems;
}

export function checkStarLedger({ env = process.env, git = makeGit(), read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null) } = {}) {
    const range = resolveRange(env, git);
    const ci = env.CI === 'true' || env.GITHUB_ACTIONS === 'true' || Boolean(env.GITHUB_EVENT_NAME);
    if (!range.base && (ci || env.STAR_LEDGER_LOCAL_UNTRUSTED !== '1')) throw new Error('Trusted base unavailable; CI fails closed. Local non-authoritative mode requires STAR_LEDGER_LOCAL_UNTRUSTED=1.');
    const atBase = (p) => (range.base ? lf(git.show(range.base, p)?.toString('utf8') ?? null) : null);
    const head = { packet: lf(read(PACKET_PATH)), ledger: lf(read(LEDGER_PATH)), reviewers: lf(read(REVIEWERS_PATH)), supportingLedger: lf(read(SUPPORTING_LEDGER_PATH)) };
    const problems = [
        ...compareLedgers(atBase(LEDGER_PATH), head.ledger),
        ...compareLedgers(atBase(SUPPORTING_LEDGER_PATH), head.supportingLedger, SUPPORTING_LEDGER_PATH),
        ...compareReviewers(atBase(REVIEWERS_PATH), head.reviewers),
        ...headFileProblems(head)
    ];
    return { base: range.base ?? null, problems };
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
