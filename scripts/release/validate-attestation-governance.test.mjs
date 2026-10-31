// Phase 1 governance tests G01-G05 (docs/engineering/M1_PHASE1_ENFORCER_SECURITY_REVIEW.md). Decision-independent: they change no
// activation behaviour, adopt nothing and add no attestation. They fail closed when the enforcer's trust boundary drifts.
// Everything is SYNTHETIC (fake owner statement https://github.com/hptbee/b3_tuvi/pull/999999); no real record is read or written.
// Run: node --test scripts/release/validate-attestation-governance.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sha256Hex } from '../../backend/src/knowledge/stars/starContent.js';
import { attestationPath } from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import * as reviewAttestationModule from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import { ADOPTION_PATH, ADOPTION_SCHEMA, GOVERNANCE_PATH, REVISION_3_1_MARKER } from '../../backend/src/knowledge/attestation/policyAdoption.js';
import {
    FIXTURE_DIGEST, FIXTURE_LIBRARY, FIXTURE_STAR, NOW, fixtureRequestIds, attestationText, fixtureAttestation, fixtureReport, fixtureTranscript, ledgerDecisionFor, reportText
} from './validate-attestation.fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CLI = path.join(HERE, 'validate-attestation-enforce.mjs');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const lfText = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');

// ---------- CODEOWNERS model (only the pattern forms this repository uses; anything else fails closed) ----------
function codeowners() {
    const rules = [];
    for (const raw of lfText('.github/CODEOWNERS').split('\n')) {
        const line = raw.trim();
        if (!line || line.startsWith('#')) continue;
        const [pattern, ...owners] = line.split(/\s+/);
        assert(/^\/[A-Za-z0-9._/-]+$/.test(pattern), `unsupported CODEOWNERS pattern form (extend this model before relying on it): ${pattern}`);
        assert(owners.length > 0, `pattern without owners: ${pattern}`);
        rules.push({ pattern: pattern.slice(1), dir: pattern.endsWith('/'), owners });
    }
    return rules;
}
/** Owners of a repository path (last matching rule wins, as in GitHub). */
function ownersOf(rules, file) {
    let owners = null;
    for (const r of rules) if (r.dir ? file.startsWith(r.pattern) : file === r.pattern) owners = r.owners;
    return owners;
}

/** Every in-repository module the enforcer CLI loads (static and literal dynamic imports, transitively). */
function enforcerClosure() {
    const specifier = /(?:\bimport|\bexport)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
    const seen = new Set();
    const queue = [CLI];
    while (queue.length) {
        const file = queue.pop();
        if (seen.has(file)) continue;
        seen.add(file);
        for (const m of fs.readFileSync(file, 'utf8').matchAll(specifier)) {
            const spec = m[1] ?? m[2];
            if (!spec.startsWith('.')) continue;
            const target = path.resolve(path.dirname(file), spec);
            if (fs.existsSync(target) && fs.statSync(target).isFile()) queue.push(target);
        }
    }
    return [...seen].map(rel).sort();
}

// Modules the enforcer trusts that CODEOWNERS does NOT cover. Empty once the attestation directory is owner-coded
// (GAP-P1-01) and the shared release-gate helpers are owner-coded (GAP-P1-03). A module may be added here only together with a
// LF sha256 pin, in this CODEOWNERS-covered file, and only in a change the owner reviews; the ratchet below keeps both lists exact.
const UNCOVERED_PINS = Object.freeze({});
const UNCOVERED_SHARED = Object.freeze([]);

test('G01 every module the enforcer loads is CODEOWNERS-covered, except the listed known gaps (no new uncovered module)', () => {
    const rules = codeowners();
    const closure = enforcerClosure();
    assert(closure.length >= 8, `closure has ${closure.length} files`);
    assert(closure.includes('scripts/release/validate-attestation-enforce.mjs') && closure.includes('backend/src/knowledge/attestation/policyAdoption.js'));
    const uncovered = closure.filter((f) => !ownersOf(rules, f)?.includes('@hptbee'));
    const known = new Set([...Object.keys(UNCOVERED_PINS), ...UNCOVERED_SHARED]);
    assert.deepEqual(uncovered.filter((f) => !known.has(f)), [], 'a module the enforcer trusts is not owner-reviewed');
    // The attestation directory as a whole: any new file there is also unprotected.
    const dirFiles = fs.readdirSync(path.join(ROOT, 'backend/src/knowledge/attestation')).map((n) => `backend/src/knowledge/attestation/${n}`).sort();
    for (const f of dirFiles) if (!ownersOf(rules, f)) assert(known.has(f), `new uncovered attestation module: ${f}`);
    // A known gap that is closed must be removed from the lists (keeps the ratchet exact).
    for (const f of UNCOVERED_SHARED) assert(uncovered.includes(f), `${f} is now covered or no longer loaded: remove it from the known-gap list`);
    for (const f of Object.keys(UNCOVERED_PINS)) assert(!ownersOf(rules, f), `${f} is now covered: remove its pin`);
});

test('G01b CODEOWNERS covers backend/src/knowledge/attestation/ and the governance source text (GAP-P1-01, L5)', () => {
    const rules = codeowners();
    assert.deepEqual(enforcerClosure().filter((f) => f.startsWith('backend/src/knowledge/attestation/') && !ownersOf(rules, f)), []);
    assert(ownersOf(rules, GOVERNANCE_PATH)?.includes('@hptbee'), 'the governance source text decides REVISION_3_1_MARKER; it must be owner-reviewed');
    assert(ownersOf(rules, 'backend/src/knowledge/attestation/policyAdoption.js')?.includes('@hptbee'));
});

test('G01c CODEOWNERS covers the shared release-gate helpers the enforcer and the AI release evaluator load (GAP-P1-03)', () => {
    const rules = codeowners();
    assert.deepEqual(UNCOVERED_SHARED.filter((f) => !ownersOf(rules, f)), []);
    for (const f of ['backend/src/engine/palaceCatalog.js', 'backend/src/knowledge/semantics/personalPrediction.js']) {
        assert(ownersOf(rules, f)?.includes('@hptbee'), `${f} is loaded by the enforcer closure and must be owner-reviewed`);
    }
});

test('G02 tripwire: the uncovered modules that decide activation are byte-pinned in an owner-reviewed file', () => {
    const rules = codeowners();
    assert(ownersOf(rules, rel(fileURLToPath(import.meta.url)))?.includes('@hptbee'), 'this pin file itself must be owner-reviewed');
    for (const [file, pin] of Object.entries(UNCOVERED_PINS)) {
        if (ownersOf(rules, file)) continue; // once covered, the pin is no longer the control
        assert.equal(sha256Hex(lfText(file)), pin,
            `${file} changed while CODEOWNERS does not cover it. It decides ADOPTION_PATH, validity and attestation checks; update this pin only in an owner-reviewed change`);
    }
});

test('G03 mitigation pin: hosted CI never resolves the enforcer base from an untrusted branch or an injected RESEARCH_CI_BASE', () => {
    const ci = lfText('.github/workflows/ci.yml');
    const on = ci.slice(ci.indexOf('\non:\n'), ci.indexOf('\npermissions:'));
    assert.match(on, /\n {2}push:\n {4}branches: \[main\]\n/, 'push runs only on main (its base is the previous main tip)');
    assert.match(on, /\n {2}pull_request:\n {4}branches: \[main\]\n/, 'pull_request runs only for PRs targeting main');
    assert(!/pull_request_target|workflow_run/.test(on), 'no privileged trigger that runs head code with base secrets');
    assert(!/RESEARCH_CI_BASE/.test(ci), 'ci.yml does not set RESEARCH_CI_BASE (an injected base would decide activation)');
});

// ---------- G04: the activation base must be the trusted default branch (GAP-P1-02, fixed: ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH) ----------
const GOV = `# SYNTHETIC governance\n\n## ${REVISION_3_1_MARKER}\n\nSynthetic amended text.\n`;
const GOV_OLD = '# SYNTHETIC governance\n\nSynthetic text without the amendment.\n';
const ADOPTION = `${JSON.stringify({
    schema: ADOPTION_SCHEMA, decisionId: 'OD-M1-ATTEST-01', policy: 'b3-release-policy/3', revision: '3.1',
    adoptedBy: { kind: 'owner', login: 'hptbee' }, adoptedAt: '2026-01-01T00:00:00Z',
    ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/999999' },
    governance: { path: GOVERNANCE_PATH, sha256: sha256Hex(GOV) }, gates: { G1: 'ADOPTED', G6: 'AUTHORIZED' },
    enforcement: { scope: 'appended-decisions', transcriptVerification: 'owner-local-cli' }
}, null, 2)}\n`;
const report = fixtureReport();
const rText = reportText(report);
const decision = ledgerDecisionFor(report, rText);
const aText = attestationText(fixtureAttestation(report, fixtureTranscript({ report })));
const aPath = attestationPath(FIXTURE_LIBRARY, FIXTURE_STAR, FIXTURE_DIGEST);
const ledgerFile = `docs/knowledge/releases/${FIXTURE_LIBRARY}/ai-release-ledger.json`;
const ledger = (d) => JSON.stringify({ entries: [{ starId: FIXTURE_STAR, aiVerification: d }] });

const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.email=t@t', '-c', 'user.name=t', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
};
const cleanEnv = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(?:CI|GITHUB_.*|RESEARCH_.*|STAR_LEDGER_.*|B3_.*|ATTESTATION_.*)$/.test(k)));
const cli = (cwd, env) => {
    const r = spawnSync(process.execPath, [CLI], { cwd, encoding: 'utf8', env: { ...cleanEnv(), ...env } });
    return { status: r.status, stdout: r.stdout, all: r.stdout + r.stderr };
};
/** main = A (no record); an UNTRUSTED branch adds an isolated record (B), then a decision with a well-formed attestation (C). */
function untrustedBranchRepo(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-gov-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const put = (files) => { for (const [r, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, r)), { recursive: true }); fs.writeFileSync(path.join(dir, r), text); } };
    const commit = (msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '--allow-empty', '-m', msg); return git(dir, 'rev-parse', 'HEAD'); };
    git(dir, 'init', '-q', '-b', 'main');
    put({ [ledgerFile]: ledger([]), [GOVERNANCE_PATH]: GOV_OLD });
    const a = commit('A: main, no record');
    git(dir, 'update-ref', 'refs/remotes/origin/main', a);
    git(dir, 'checkout', '-q', '-b', 'untrusted');
    put({ [GOVERNANCE_PATH]: GOV, [ADOPTION_PATH]: ADOPTION });
    const b = commit('B: untrusted branch adds a record');
    put({ [ledgerFile]: ledger([decision]), [decision.reportPath]: rText, [aPath]: aText });
    const c = commit('C: untrusted branch appends a decision with an attestation');
    return { dir, a, b, c };
}

test('G04a control: on the untrusted branch, adding the record is INERT (it does not activate itself)', (t) => {
    const { dir, a } = untrustedBranchRepo(t);
    git(dir, 'checkout', '-q', '--detach', 'HEAD~1');
    const r = cli(dir, { RESEARCH_CI_BASE: a, CI: 'true' });
    assert.equal(r.status, 0, r.all);
    assert(r.stdout.includes('attestation enforcement INERT'), r.stdout);
    // Against the trusted main base, the branch with record + decision + attestation is refused and stays INERT.
    git(dir, 'checkout', '-q', 'untrusted');
    const c = cli(dir, { RESEARCH_CI_BASE: a, CI: 'true' });
    assert.equal(c.status, 1, c.all);
    assert(c.stdout.includes('attestation enforcement INERT'), c.stdout);
    assert(c.stdout.includes('ADOPTION_NOT_ISOLATED') && c.stdout.includes('ATTESTATION_BEFORE_ADOPTION'), c.stdout);
});

test('G04b in CI, a base whose record the default-branch tip lacks never yields ACTIVE (push on a non-default branch)', (t) => {
        const { dir, b, c } = untrustedBranchRepo(t);
        const event = path.join(os.tmpdir(), `b3-attest-gov-push-${process.pid}.json`);
        fs.writeFileSync(event, JSON.stringify({ before: b, after: c, repository: { default_branch: 'main' } }));
        t.after(() => fs.rmSync(event, { force: true }));
        const r = cli(dir, { CI: 'true', GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: event });
        assert.equal(r.status, 1, `expected fail closed, got: ${r.all}`);
        assert(!r.stdout.includes('revision 3.1 adopted at base'), r.stdout);
        assert(r.stdout.includes('ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH'), r.stdout);
    });

test('G04c in CI, RESEARCH_CI_BASE pointing at an unmerged record never yields ACTIVE', (t) => {
        const { dir, b } = untrustedBranchRepo(t);
        const r = cli(dir, { CI: 'true', RESEARCH_CI_BASE: b });
        assert.equal(r.status, 1, `expected fail closed, got: ${r.all}`);
        assert(!r.stdout.includes('revision 3.1 adopted at base'), r.stdout);
        assert(r.stdout.includes('ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH'), r.stdout);
    });

test('G05 the pinned modules are exactly the uncovered attestation modules, and the pins are well-formed', () => {
    for (const [f, h] of Object.entries(UNCOVERED_PINS)) {
        assert.match(h, /^[a-f0-9]{64}$/);
        assert(f.startsWith('backend/src/knowledge/attestation/') && fs.existsSync(path.join(ROOT, f)), f);
    }
    // Every attestation module is owner-coded or byte-pinned above (no third state).
    const rules = codeowners();
    for (const n of fs.readdirSync(path.join(ROOT, 'backend/src/knowledge/attestation'))) {
        const f = `backend/src/knowledge/attestation/${n}`;
        assert(ownersOf(rules, f) || UNCOVERED_PINS[f], `${f} is neither owner-coded nor pinned`);
    }
});

test('G10 independence: INDEPENDENCE_CHECKS enumerates exactly what the attestation code checks, and what it cannot', () => {
    const { INDEPENDENCE_CHECKS, ATTEST_REASONS, validateAttestation, attestationSetProblems, ATTESTATION_KEYS, REVIEWER_KEYS, CAPTURED_BY_AGENT_KEYS, CAPTURED_BY_OWNER_KEYS } = reviewAttestationModule;
    assert(INDEPENDENCE_CHECKS && Object.isFrozen(INDEPENDENCE_CHECKS), 'INDEPENDENCE_CHECKS must be exported and frozen');
    assert(Object.isFrozen(INDEPENDENCE_CHECKS.checked) && Object.isFrozen(INDEPENDENCE_CHECKS.notChecked));
    const report = fixtureReport();
    const rText = reportText(report);
    const decision = ledgerDecisionFor(report, rText);
    const validate = (attestation) => validateAttestation(attestationText(attestation), {
        path: attestationPath(report.libraryId, report.starId, report.reviewedDigest), reportText: rText, mode: 'recorded', ledgerDecision: decision, contentDigest: null, transcript: null, now: NOW
    });
    const valid = fixtureAttestation(report, fixtureTranscript({ report }));
    assert.deepEqual(validate(valid).problems, [], 'the baseline attestation is valid');
    const clone = (v) => JSON.parse(JSON.stringify(v));
    const violations = {
        'capturer-not-reviewer-profile': () => {
            const a = clone(valid); a.capturedBy.agent = a.reviewer.profileId;
            return validate(a).problems.map((p) => p.code);
        },
        'capturer-not-reviewer-agentRef': () => {
            const a = clone(valid); a.capturedBy = { kind: 'ai-agent', agent: 'claude-code', role: 'subagent', agentRef: a.reviewer.agentRef, model: 'claude-opus-5-5' };
            return validate(a).problems.map((p) => p.code);
        },
        'reviewer-agentRef-unique': () => {
            const reportB = fixtureReport({ starId: 'fixture_star_b' });
            const b = fixtureAttestation(reportB, fixtureTranscript({ report: reportB, agentId: 'a0000000000000003', requestIds: fixtureRequestIds(2, 10) }));
            b.reviewer.agentRef = valid.reviewer.agentRef;
            const head = {
                [attestationPath(report.libraryId, report.starId, report.reviewedDigest)]: attestationText(valid),
                [attestationPath(reportB.libraryId, reportB.starId, reportB.reviewedDigest)]: attestationText(b)
            };
            return attestationSetProblems({ head }).map((p) => p.code);
        }
    };
    assert.deepEqual(INDEPENDENCE_CHECKS.checked.map((c) => c.id).sort(), Object.keys(violations).sort(), 'every checked entry has a violating fixture');
    for (const entry of INDEPENDENCE_CHECKS.checked) {
        assert(Object.hasOwn(ATTEST_REASONS, entry.code), `${entry.code} is a real reason code`);
        assert(violations[entry.id]().includes(entry.code), `${entry.id} is enforced through ${entry.code}`);
    }
    // notChecked is true today: the schema has no source-author, transcriber or unit-author field to compare with the reviewer.
    assert.deepEqual([...INDEPENDENCE_CHECKS.notChecked].sort(), ['reviewer-outside-bundle-reliance', 'source-author-not-reviewer', 'transcriber-not-reviewer', 'unit-author-not-reviewer']);
    const keys = [...ATTESTATION_KEYS, ...REVIEWER_KEYS, ...CAPTURED_BY_AGENT_KEYS, ...CAPTURED_BY_OWNER_KEYS];
    for (const key of keys) assert(!/author|transcrib|locat|source|passage|unit/i.test(key), `schema key ${key} would identify a source author`);
    assert.deepEqual([...REVIEWER_KEYS], ['profileId', 'model', 'sessionRef', 'agentRef']);
});
