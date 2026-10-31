// Phase 1 attestation enforcement tests E01-E13 (docs/engineering/M1_ATTESTATION_IMPLEMENTATION_SPEC.md section 11).
// Run: node --test scripts/release/validate-attestation-enforce.test.mjs
// Everything is SYNTHETIC: adoption records, governance texts, ledgers, reports, attestations, transcripts, ids and the fake pull request
// https://github.com/hptbee/b3_tuvi/pull/999999 are fixtures. Nothing here is a real owner statement and no real record is read or written.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { sha256Hex } from '../../backend/src/knowledge/stars/starContent.js';
import { attestationPath } from '../../backend/src/knowledge/attestation/reviewAttestation.js';
import {
    ADOPTION_PATH, ADOPTION_REASONS as A, ADOPTION_SCHEMA, GOVERNANCE_PATH, PRE_AMENDMENT_GOVERNANCE_SHA256, REVISION_3_1_MARKER, adoptionProblems, readAdoption
} from '../../backend/src/knowledge/attestation/policyAdoption.js';
import { ENFORCE_CODES as E, adoptionPathAllowed, enforcementResult, tipRefs } from './validate-attestation-enforce.mjs';
import {
    FIXTURE_AGENT, FIXTURE_DIGEST, FIXTURE_LIBRARY, FIXTURE_SESSION, FIXTURE_STAR, NOW, attestationText, fixtureAttestation, fixtureReport, fixtureTranscript,
    ledgerDecisionFor, reportText
} from './validate-attestation.fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const CLI = path.join(HERE, 'validate-attestation-enforce.mjs');
const MODULE = path.join(ROOT, 'backend/src/knowledge/attestation/policyAdoption.js');
const BASE_SHA = 'b'.repeat(40);
const PR_URL = 'https://github.com/hptbee/b3_tuvi/pull/999999'; // SYNTHETIC: not a real owner statement.
const GOV_AMENDED = `# SYNTHETIC governance\n\n## ${REVISION_3_1_MARKER}\n\nSynthetic amended text.\n`;
const GOV_OLD = '# SYNTHETIC governance\n\nSynthetic text without the amendment.\n';

const adoptionObject = (patch = {}, gov = GOV_AMENDED) => ({
    schema: ADOPTION_SCHEMA, decisionId: 'OD-M1-ATTEST-01', policy: 'b3-release-policy/3', revision: '3.1',
    adoptedBy: { kind: 'owner', login: 'hptbee' }, adoptedAt: '2026-09-30T00:00:00Z',
    ownerStatement: { kind: 'github-pull-request', url: PR_URL },
    governance: { path: GOVERNANCE_PATH, sha256: sha256Hex(gov) },
    gates: { G1: 'ADOPTED', G6: 'AUTHORIZED' },
    enforcement: { scope: 'appended-decisions', transcriptVerification: 'owner-local-cli' },
    ...patch
});
const adoptionText = (patch, gov) => `${JSON.stringify(adoptionObject(patch, gov), null, 2)}\n`;

const report = fixtureReport();
const rText = reportText(report);
const decision = ledgerDecisionFor(report, rText);
const aText = attestationText(fixtureAttestation(report, fixtureTranscript({ report })));
const aPath = attestationPath(FIXTURE_LIBRARY, FIXTURE_STAR, FIXTURE_DIGEST);
const ledger = (decisions) => JSON.stringify({ entries: [{ starId: FIXTURE_STAR, aiVerification: decisions }] });
const snap = (o = {}) => ({
    commit: null, adoptionText: null, governanceText: null, ledgers: {}, reports: {}, attestations: {}, otherAttestationEntries: [], aiReviewersText: null, ...o
});
const baseInert = () => snap({ commit: BASE_SHA, ledgers: { [FIXTURE_LIBRARY]: ledger([]) } });
const baseActive = (o = {}) => snap({ commit: BASE_SHA, adoptionText: adoptionText(), governanceText: GOV_AMENDED, ledgers: { [FIXTURE_LIBRARY]: ledger([]) }, ...o });
const headAppended = (o = {}) => snap({ ledgers: { [FIXTURE_LIBRARY]: ledger([decision]) }, reports: { [decision.reportPath]: rText }, ...o });
const headActive = (o = {}) => headAppended({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, attestations: { [aPath]: aText }, ...o });
// By default a change touches only the adoption record and the governance text (inside the adoption allowlist).
const run = (base, head, extra = {}) => enforcementResult({ base, head, now: NOW, changedPaths: [ADOPTION_PATH, GOVERNANCE_PATH], ...extra });
const codes = (result) => result.problems.map((p) => p.code);

test('E01 no adoption at base: an appended decision needs no attestation (today\'s behaviour)', () => {
    const r = run(baseInert(), headAppended());
    assert.equal(r.state, 'INERT');
    assert.deepEqual(r.problems, []);
});

test('E02 a change cannot activate enforcement for itself', () => {
    // Adoption together with an appended decision (no attestation): INERT, not isolated, no ATTESTATION_MISSING.
    const together = run(baseInert(), headAppended({ adoptionText: adoptionText(), governanceText: GOV_AMENDED }));
    assert.equal(together.state, 'INERT');
    assert.deepEqual(codes(together), [A.ADOPTION_NOT_ISOLATED]);
    // Adoption alone with amended governance: passes, still INERT.
    const alone = run(baseInert(), snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, ledgers: { [FIXTURE_LIBRARY]: ledger([]) } }));
    assert.equal(alone.state, 'INERT');
    assert.deepEqual(alone.problems, []);
    assert(alone.notes.some((n) => n.includes('activates only once it is on the trusted base')));
    // Unamended governance (no marker).
    const unamended = run(baseInert(), snap({ adoptionText: adoptionText({}, GOV_OLD), governanceText: GOV_OLD }));
    assert.equal(unamended.state, 'INERT');
    assert.deepEqual(codes(unamended), [A.ADOPTION_GOVERNANCE_UNAMENDED]);
    // Hash mismatch.
    const mismatch = run(baseInert(), snap({ adoptionText: adoptionText({ governance: { path: GOVERNANCE_PATH, sha256: 'a'.repeat(64) } }), governanceText: GOV_AMENDED }));
    assert.deepEqual(codes(mismatch), [A.ADOPTION_GOVERNANCE_HASH_MISMATCH]);
    // Missing governance text.
    assert.deepEqual(codes(run(baseInert(), snap({ adoptionText: adoptionText() }))), [A.ADOPTION_GOVERNANCE_MISSING]);
    // Adoption together with an attestation, and together with a new AI profile.
    const withAttestation = run(baseInert(), snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, attestations: { [aPath]: aText } }));
    assert(codes(withAttestation).includes(A.ADOPTION_NOT_ISOLATED));
    assert(codes(withAttestation).includes(E.ATTESTATION_BEFORE_ADOPTION));
    const baseReg = JSON.stringify({ profiles: [{ profileId: 'profile-one' }] });
    const headReg = JSON.stringify({ profiles: [{ profileId: 'profile-one' }, { profileId: 'profile-two' }] });
    const withProfile = run(snap({ commit: BASE_SHA, aiReviewersText: baseReg }), snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, aiReviewersText: headReg }));
    assert.deepEqual(codes(withProfile), [A.ADOPTION_NOT_ISOLATED]);
    const sameReg = run(snap({ commit: BASE_SHA, aiReviewersText: baseReg }), snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, aiReviewersText: baseReg }));
    assert.deepEqual(sameReg.problems, []);
    // A malformed head ledger fails closed even when only an adoption is added.
    const malformed = run(baseInert(), snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, ledgers: { [FIXTURE_LIBRARY]: '{not json' } }));
    assert(codes(malformed).includes(E.LEDGER_MALFORMED));
});

test('E03 ACTIVE: every appended decision needs a valid attestation', () => {
    const missing = run(baseActive(), headAppended({ adoptionText: adoptionText(), governanceText: GOV_AMENDED }));
    assert.equal(missing.state, 'ACTIVE');
    assert.deepEqual(missing.problems.map((p) => [p.code, p.path]), [[E.ATTESTATION_MISSING, aPath]]);
    const ok = run(baseActive(), headActive());
    assert.equal(ok.state, 'ACTIVE');
    assert.deepEqual(ok.problems, []);
    assert(ok.notes.some((n) => n.includes('ATTEST_TRANSCRIPT_NOT_VERIFIED') && n.includes('owner must verify the transcript locally with validate-attestation.mjs')));
});

test('E04 an invalid adoption record on the base is INVALID, never silently INERT', () => {
    const good = adoptionText();
    const cases = {
        malformed: ['{not json', A.ADOPTION_MALFORMED],
        duplicateKey: [good.replace('"revision": "3.1",', '"revision": "3.1",\n  "revision": "3.1",'), A.ADOPTION_MALFORMED],
        wrongLogin: [adoptionText({ adoptedBy: { kind: 'owner', login: 'someone-else' } }), A.ADOPTION_NOT_OWNER],
        badUrl: [adoptionText({ ownerStatement: { kind: 'github-pull-request', url: 'https://example.com/hptbee/b3_tuvi/pull/1' } }), A.ADOPTION_STATEMENT_INVALID],
        reviewOnIssue: [adoptionText({ ownerStatement: { kind: 'github-pull-request-review', url: 'https://github.com/hptbee/b3_tuvi/issues/999999' } }), A.ADOPTION_STATEMENT_INVALID],
        placeholder: [adoptionText({ adoptedBy: { kind: 'owner', login: '<owner>' } }), A.ADOPTION_PLACEHOLDER],
        schema2: [adoptionText({ schema: 'b3.policy-adoption/2' }), A.ADOPTION_SCHEMA_UNKNOWN],
        future: [adoptionText({ adoptedAt: '2099-01-01T00:00:00Z' }), A.ADOPTION_TIMESTAMP_IN_FUTURE],
        extraKey: [adoptionText({ extra: true }), A.ADOPTION_MALFORMED],
        wrongGate: [adoptionText({ gates: { G1: 'ADOPTED', G6: 'PENDING' } }), A.ADOPTION_MALFORMED]
    };
    for (const [name, [text, code]] of Object.entries(cases)) {
        const r = run(baseActive({ adoptionText: text }), headActive({ adoptionText: text }));
        assert.equal(r.state, 'INVALID', name);
        assert(codes(r).includes(A.ADOPTION_INVALID_AT_BASE), name);
        assert(codes(r).includes(code), `${name}: ${codes(r)}`);
    }
    // Governance on the base lacking the marker.
    const noMarker = run(baseActive({ governanceText: GOV_OLD }), headActive({ governanceText: GOV_OLD }));
    assert.equal(noMarker.state, 'INVALID');
    assert(codes(noMarker).includes(A.ADOPTION_INVALID_AT_BASE));
    assert(codes(noMarker).includes(A.ADOPTION_GOVERNANCE_UNAMENDED));
    // No governance text on the base at all.
    assert.equal(run(baseActive({ governanceText: null }), headActive()).state, 'INVALID');
    // Recorded hash is NOT compared at base (the governance file may be amended later); only the marker is.
    const later = run(baseActive({ governanceText: `${GOV_AMENDED}\nLater synthetic edit.\n` }), headActive());
    assert.equal(later.state, 'ACTIVE');
});

test('E05 the adoption record on the base is immutable', () => {
    const changed = run(baseActive(), headActive({ adoptionText: adoptionText({ adoptedAt: '2026-09-29T00:00:00Z' }) }));
    assert(codes(changed).includes(A.ADOPTION_IMMUTABLE_MODIFIED));
    assert.equal(changed.state, 'ACTIVE');
    const removed = run(baseActive(), headActive({ adoptionText: null }));
    assert(codes(removed).includes(A.ADOPTION_IMMUTABLE_REMOVED));
    assert.equal(removed.state, 'ACTIVE', 'a change cannot deactivate enforcement');
    assert(codes(removed).includes(E.ATTESTATION_MISSING) === false, 'the attestation is present');
    const missingAttestation = run(baseActive(), headAppended({ adoptionText: null }));
    assert(codes(missingAttestation).includes(E.ATTESTATION_MISSING), 'removing the record does not remove the requirement');
    // Line endings alone are not a modification.
    const crlf = run(baseActive(), headActive({ adoptionText: adoptionText().replace(/\n/g, '\r\n') }));
    assert.deepEqual(crlf.problems, []);
});

test('E06 INERT: any attestation or attestation directory entry is refused', () => {
    const r = run(baseInert(), headAppended({ attestations: { [aPath]: aText } }));
    assert.equal(r.state, 'INERT');
    assert.deepEqual(r.problems.map((p) => [p.code, p.path]), [[E.ATTESTATION_BEFORE_ADOPTION, aPath]]);
    const other = run(baseInert(), snap({ otherAttestationEntries: ['docs/knowledge/releases/star-library-v2/attestations/notes.txt'] }));
    assert.deepEqual(codes(other), [E.ATTESTATION_BEFORE_ADOPTION]);
    const unsafe = run(baseInert(), snap({ unsafePaths: ['docs/knowledge/releases/star-library-v2/attestations'] }));
    assert.deepEqual(codes(unsafe), [E.SNAPSHOT_UNSAFE_PATH]);
});

test('E07 ACTIVE: base decisions need no attestation; a later attestation for one is retroactive', () => {
    const base = baseActive({ ledgers: { [FIXTURE_LIBRARY]: ledger([decision]) }, reports: { [decision.reportPath]: rText } });
    const unchanged = run(base, headAppended({ adoptionText: adoptionText(), governanceText: GOV_AMENDED }));
    assert.equal(unchanged.state, 'ACTIVE');
    assert.deepEqual(unchanged.problems, []);
    const retro = run(base, headActive());
    assert(codes(retro).includes('ATTEST_RETROACTIVE'));
    assert(!codes(retro).includes(E.ATTESTATION_MISSING));
});

test('E08 ACTIVE: a tampered report fails with a hash mismatch', () => {
    const r = run(baseActive(), headActive({ reports: { [decision.reportPath]: rText.replace('synthetic review summary', 'tampered synthetic summary') } }));
    assert(codes(r).includes('ATTEST_REPORT_HASH_MISMATCH'));
    // An attestation that is itself malformed, and an unexpected directory entry.
    assert(codes(run(baseActive(), headActive({ attestations: { [aPath]: '{}' } }))).includes('ATTEST_MALFORMED'));
    const entry = 'docs/knowledge/releases/star-library-v2/attestations/subdir';
    assert(run(baseActive(), headActive({ otherAttestationEntries: [entry] })).problems.some((p) => p.code === E.ATTESTATION_ENTRY_INVALID && p.path === entry));
    // Fail closed on an unparseable ledger.
    assert(codes(run(baseActive(), headActive({ ledgers: { [FIXTURE_LIBRARY]: '{nope' } }))).includes(E.LEDGER_MALFORMED));
    assert(codes(run(baseActive({ ledgers: { [FIXTURE_LIBRARY]: '{nope' } }), headActive())).includes(E.LEDGER_MALFORMED));
});

// ---------- CLI (temporary git repositories) ----------

const git = (cwd, ...args) => {
    const r = spawnSync('git', ['-c', 'core.autocrlf=false', '-c', 'user.email=t@t', '-c', 'user.name=t', ...args], { cwd, encoding: 'utf8' });
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
};
function tempRepo(t, baseFiles, headFiles = {}) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-enforce-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const put = (files) => {
        for (const [rel, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); }
    };
    git(dir, 'init', '-q');
    put(baseFiles);
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '-m', 'base');
    const base = git(dir, 'rev-parse', 'HEAD');
    put(headFiles);
    git(dir, 'add', '-A');
    git(dir, 'commit', '-q', '--allow-empty', '-m', 'head');
    return { dir, base };
}
const cleanEnv = () => {
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (/^(?:CI|GITHUB_.*|RESEARCH_.*|STAR_LEDGER_.*|B3_.*|ATTESTATION_.*)$/.test(key)) delete env[key];
    return env;
};
const cli = (cwd, { env = {}, args = [] } = {}) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: 'utf8', env: { ...cleanEnv(), ...env } });
    return { status: r.status, stdout: r.stdout, stderr: r.stderr, all: r.stdout + r.stderr };
};
const ledgerFile = `docs/knowledge/releases/${FIXTURE_LIBRARY}/ai-release-ledger.json`;
const BASE_FILES = { [ledgerFile]: ledger([]), [GOVERNANCE_PATH]: GOV_AMENDED, [ADOPTION_PATH]: adoptionText({ adoptedAt: '2026-01-01T00:00:00Z' }) };
const INERT_FILES = { [ledgerFile]: ledger([]), [GOVERNANCE_PATH]: GOV_OLD };

test('E09 no environment variable or option can activate enforcement', (t) => {
    const { dir, base } = tempRepo(t, INERT_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    const plain = cli(dir, { env: { RESEARCH_CI_BASE: base } });
    assert.equal(plain.status, 0, plain.all);
    assert(plain.stdout.includes('attestation enforcement INERT'));
    assert(plain.stdout.includes('revision 3.1 not adopted'));
    for (const env of [{ B3_ATTESTATION_ENFORCE: '1' }, { ATTESTATION_ENFORCE: '1', B3_ATTESTATION_ENFORCEMENT: 'active', B3_HOME: dir }, { STAR_LEDGER_LOCAL_UNTRUSTED: '1' }]) {
        const r = cli(dir, { env: { RESEARCH_CI_BASE: base, ...env } });
        assert.deepEqual({ status: r.status, stdout: r.stdout }, { status: plain.status, stdout: plain.stdout }, JSON.stringify(env));
    }
    for (const args of [['--enforce'], ['--force'], ['--help'], ['x']]) {
        const r = cli(dir, { env: { RESEARCH_CI_BASE: base }, args });
        assert.equal(r.status, 2, args.join(' '));
        assert(r.stderr.includes('FAIL USAGE'));
    }
    // RESEARCH_CI_BASE only SELECTS the base (and the target tip); it never activates by itself. Activation still requires a valid
    // owner adoption record on that commit, so pointing it at a commit without a record is INERT (asserted above).
    // Source scan: only the environment keys that trusted-base and target-tip resolution and the CI test use.
    const source = fs.readFileSync(CLI, 'utf8');
    const keys = new Set([...source.matchAll(/\benv\.([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]));
    assert.deepEqual([...keys].sort(), ['CI', 'GITHUB_ACTIONS', 'GITHUB_BASE_REF', 'GITHUB_EVENT_NAME', 'GITHUB_EVENT_PATH', 'RESEARCH_CI_BASE', 'STAR_LEDGER_LOCAL_UNTRUSTED']);
    assert(!/\benv\s*\[/.test(source) && !/process\.env\s*\[/.test(source));
    assert.deepEqual([...source.matchAll(/process\.env\b/g)].length, 1, 'process.env only as the default env of runEnforcement');
    assert(!/process\.|\benv\b/.test(fs.readFileSync(MODULE, 'utf8').replace(/\/\/.*$/gm, '')), 'the policy module touches no process or environment');
});

test('E09b trusted base handling matches check-star-ledger', (t) => {
    const { dir } = tempRepo(t, INERT_FILES);
    const noBase = cli(dir);
    assert.equal(noBase.status, 1);
    assert(noBase.stderr.includes('FAIL Trusted base unavailable'));
    const local = cli(dir, { env: { STAR_LEDGER_LOCAL_UNTRUSTED: '1' } });
    assert.equal(local.status, 0, local.all);
    assert(local.stdout.includes('attestation enforcement LOCAL_NON_AUTHORITATIVE (base none): PASSED'));
    const ci = cli(dir, { env: { STAR_LEDGER_LOCAL_UNTRUSTED: '1', CI: 'true' } });
    assert.equal(ci.status, 1);
    assert(ci.stderr.includes('Trusted base unavailable'));
});

test('E10 CLI: ACTIVE scenarios fail without leaking identifiers; INERT passes; a valid attestation passes with a note', (t) => {
    const leaks = (text) => !/req_|TESTFIXTURE/.test(text) && !text.includes(FIXTURE_SESSION) && !text.includes(FIXTURE_AGENT);
    const missing = tempRepo(t, BASE_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    const m = cli(missing.dir, { env: { RESEARCH_CI_BASE: missing.base } });
    assert.equal(m.status, 1, m.all);
    assert(m.stdout.includes(`FAIL ATTESTATION_MISSING ${aPath}`));
    assert(m.stdout.includes('attestation enforcement ACTIVE') && m.stdout.includes('FAILED (1 problem(s)); revision 3.1 adopted at base; validation publishes nothing'));
    assert(leaks(m.all));
    const tampered = tempRepo(t, BASE_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText.replace('synthetic review summary', 'tampered'), [aPath]: aText });
    const x = cli(tampered.dir, { env: { RESEARCH_CI_BASE: tampered.base } });
    assert.equal(x.status, 1, x.all);
    assert(x.stdout.includes('ATTEST_REPORT_HASH_MISMATCH'));
    assert(leaks(x.all));
    const valid = tempRepo(t, BASE_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText, [aPath]: aText });
    const v = cli(valid.dir, { env: { RESEARCH_CI_BASE: valid.base } });
    assert.equal(v.status, 0, v.all);
    assert(v.stdout.includes('NOTE ') && v.stdout.includes('ATTEST_TRANSCRIPT_NOT_VERIFIED'));
    assert(v.stdout.trim().split('\n').pop().startsWith('attestation enforcement ACTIVE (base '));
    assert(leaks(v.all));
    const inert = tempRepo(t, INERT_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    assert.equal(cli(inert.dir, { env: { RESEARCH_CI_BASE: inert.base } }).status, 0);
    // Self-activation through the CLI: adoption and decision in one change.
    const self = tempRepo(t, INERT_FILES, { [ledgerFile]: ledger([decision]), [decision.reportPath]: rText, [GOVERNANCE_PATH]: GOV_AMENDED, [ADOPTION_PATH]: adoptionText({ adoptedAt: '2026-01-01T00:00:00Z' }) });
    const s = cli(self.dir, { env: { RESEARCH_CI_BASE: self.base } });
    assert.equal(s.status, 1, s.all);
    assert(s.stdout.includes('ADOPTION_NOT_ISOLATED') && s.stdout.includes('attestation enforcement INERT'));
});

test('E10b CLI: a symlinked attestation entry is refused against an ACTIVE base', (t) => {
    const link = tempRepo(t, BASE_FILES, {});
    try {
        fs.mkdirSync(path.join(link.dir, path.dirname(aPath)), { recursive: true });
        fs.symlinkSync(link.dir, path.join(link.dir, path.dirname(aPath), 'x.attestation.json'), 'dir');
    } catch { t.skip('symlinks are not permitted here'); return; }
    const l = cli(link.dir, { env: { RESEARCH_CI_BASE: link.base } });
    assert.equal(l.status, 1, l.all);
    assert(/ATTESTATION_ENTRY_INVALID|SNAPSHOT_UNSAFE_PATH/.test(l.stdout), l.stdout);
    assert(l.stdout.includes('attestation enforcement ACTIVE'));
});

test('E15 stale branch: a target tip that adopted 3.1 beats a merge-base that predates it', () => {
    const tipText = adoptionText();
    const tip = { adoptionText: tipText };
    const stale = run(baseInert(), headAppended(), { tip });
    assert.equal(stale.state, 'INVALID');
    assert.deepEqual(codes(stale), [A.ADOPTION_BRANCH_PREDATES]);
    // A different record on the tip is also a stale base; an identical one (CRLF aside) is not.
    assert(codes(run(baseActive(), headActive(), { tip: { adoptionText: adoptionText({ adoptedAt: '2026-09-29T00:00:00Z' }) } })).includes(A.ADOPTION_BRANCH_PREDATES));
    assert.deepEqual(run(baseActive(), headActive(), { tip: { adoptionText: tipText.replace(/\n/g, '\r\n') } }).problems, []);
    assert.deepEqual(run(baseInert(), headAppended(), { tip: { adoptionText: null } }).problems, []);
    // Unresolvable tip: fail closed unless the local-untrusted mode was chosen explicitly (then only a note).
    assert.deepEqual(codes(run(baseInert(), headAppended(), { tip: { unavailable: 'fail' } })), [E.TARGET_TIP_UNAVAILABLE]);
    const note = run(baseInert(), headAppended(), { tip: { unavailable: 'note' } });
    assert.deepEqual(note.problems, []);
    assert.equal(note.notes.length, 1);
});

test('E15b CLI: a branch cut before adoption fails after the target adopted; a branch cut after adoption needs the attestation', (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-enforce-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const put = (files) => { for (const [rel, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); } };
    const commit = (msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '--allow-empty', '-m', msg); return git(dir, 'rev-parse', 'HEAD'); };
    git(dir, 'init', '-q', '-b', 'main');
    put(INERT_FILES);
    const a = commit('A: no record');
    git(dir, 'checkout', '-q', '-b', 'adopted');
    put(BASE_FILES);
    const b = commit('B: adoption record');
    git(dir, 'update-ref', 'refs/remotes/origin/main', b); // the live target branch has adopted
    git(dir, 'checkout', '-q', '-b', 'stale', a);
    put({ [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    const staleTip = commit('stale branch appends a decision');
    git(dir, 'checkout', '-q', '-b', 'fresh', b);
    put({ [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    const freshTip = commit('fresh branch appends a decision');
    const event = (head, baseSha = b) => {
        const file = path.join(os.tmpdir(), `b3-attest-event-${process.pid}-${head.slice(0, 8)}-${baseSha.slice(0, 8)}.json`);
        fs.writeFileSync(file, JSON.stringify({ pull_request: { base: { sha: baseSha }, head: { sha: head } } }));
        t.after(() => fs.rmSync(file, { force: true }));
        return file;
    };
    git(dir, 'checkout', '-q', 'stale');
    const s = cli(dir, { env: { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main', GITHUB_EVENT_PATH: event(staleTip) } });
    assert.equal(s.status, 1, s.all);
    assert(s.stdout.includes('FAIL ADOPTION_BRANCH_PREDATES'), s.stdout);
    assert(s.stdout.includes('attestation enforcement INVALID'));
    // A stale payload (base.sha fixed before adoption) is still caught through the live target branch.
    const sp = cli(dir, { env: { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main', GITHUB_EVENT_PATH: event(staleTip, a) } });
    assert.equal(sp.status, 1, sp.all);
    assert(sp.stdout.includes('FAIL ADOPTION_BRANCH_PREDATES'), sp.stdout);
    git(dir, 'checkout', '-q', 'fresh');
    const f = cli(dir, { env: { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main', GITHUB_EVENT_PATH: event(freshTip) } });
    assert.equal(f.status, 1, f.all);
    assert(f.stdout.includes(`FAIL ATTESTATION_MISSING ${aPath}`), f.stdout);
    assert(f.stdout.includes('attestation enforcement ACTIVE'));
    assert(!f.stdout.includes('ADOPTION_BRANCH_PREDATES'));
});

test('E16 adding the adoption record is isolated by path allowlist', () => {
    const alone = snap({ adoptionText: adoptionText(), governanceText: GOV_AMENDED, ledgers: { [FIXTURE_LIBRARY]: ledger([]) } });
    const allowed = [ADOPTION_PATH, GOVERNANCE_PATH, '.github/CODEOWNERS', 'docs/engineering/meta/DOCUMENTATION_INVENTORY.json', 'docs/planning/OD_M1_ATTESTATION_DECISION.md',
        'docs/knowledge/research/star-library-v2/input-pins.json', 'docs/knowledge/research/star-library-v2/evidence/source-pins.json'];
    assert(allowed.every(adoptionPathAllowed));
    assert.deepEqual(run(baseInert(), alone, { changedPaths: allowed }).problems, []);
    for (const bad of ['backend/src/x.js', 'docs/planning/sub/x.md', 'docs/planning/x.json', 'docs/knowledge/research/a/b/input-pins.json', 'docs/knowledge/research/a/other.json', 'docs/knowledge/releases/ai-reviewers.json']) {
        assert.equal(adoptionPathAllowed(bad), false, bad);
        const r = run(baseInert(), alone, { changedPaths: [ADOPTION_PATH, bad] });
        assert.deepEqual(r.problems.map((p) => [p.code, p.detail]), [[A.ADOPTION_NOT_ISOLATED, '1 changed path(s) outside the adoption allowlist']], bad);
    }
    // Unknown changed paths fail closed only when a record is added.
    assert.deepEqual(run(baseInert(), alone, { changedPaths: undefined }).problems.map((p) => p.detail), ['the changed paths are unknown']);
    assert.deepEqual(run(baseInert(), headAppended(), { changedPaths: undefined }).problems, []);
});

test('E11 real repository: INERT today, and the run writes nothing', (t) => {
    const mb = spawnSync('git', ['merge-base', 'HEAD', 'origin/main'], { cwd: ROOT, encoding: 'utf8' });
    if (mb.status !== 0 || !/^[a-f0-9]{40}$/.test(mb.stdout.trim())) { t.skip('origin/main is not available'); return; }
    const status = () => spawnSync('git', ['status', '--porcelain'], { cwd: ROOT, encoding: 'utf8' }).stdout;
    const before = status();
    const r = cli(ROOT, { env: { RESEARCH_CI_BASE: mb.stdout.trim() } });
    assert.equal(r.status, 0, r.all);
    assert(r.stdout.includes('attestation enforcement INERT'), r.stdout);
    assert(r.stdout.includes('PASSED (0 problem(s)); revision 3.1 not adopted'));
    assert.equal(status(), before);
});

test('E12 the CLI and the policy module use no write API', () => {
    const writes = /\b(?:writeFile(?:Sync)?|appendFile(?:Sync)?|mkdir(?:Sync)?|mkdtemp(?:Sync)?|rmSync|rmdir(?:Sync)?|rename(?:Sync)?|copyFile(?:Sync)?|cp(?:Sync)?|unlink(?:Sync)?|symlink(?:Sync)?|link(?:Sync)?|createWriteStream|truncate(?:Sync)?|writeSync|chmod(?:Sync)?|utimes(?:Sync)?)\s*\(|\.rm\s*\(|\bopen(?:Sync)?\s*\([^)]*['"][wa+]/;
    for (const file of [CLI, MODULE]) {
        const text = fs.readFileSync(file, 'utf8').replace(/\/\/.*$/gm, '');
        assert.equal(writes.test(text), false, path.basename(file));
        assert(!/from 'node:(?:net|http|https)'/.test(text), `${path.basename(file)} imports no network module`);
        if (file === MODULE) assert(!/child_process/.test(text), 'the policy module spawns nothing');
    }
    // The CLI spawns only a read-only git rev-parse.
    const cliText = fs.readFileSync(CLI, 'utf8').replace(/\/\/.*$/gm, '');
    assert.deepEqual([...cliText.matchAll(/from 'node:child_process'/g)].length, 1);
    assert(/import \{ execFileSync \} from 'node:child_process'/.test(cliText));
    const spawns = [...cliText.matchAll(/execFileSync\(([^)]*)\)/g)].map((m) => m[1]);
    // Exactly two read-only git calls: rev-parse (resolve a ref) and merge-base --is-ancestor (prove the base is on the default branch).
    assert.equal(spawns.length, 2);
    assert(spawns.some((s) => s.startsWith("'git', ['rev-parse', '--verify', '--quiet'")));
    assert(spawns.some((s) => s.startsWith("'git', ['merge-base', '--is-ancestor', ancestor, ref]")));
    assert(spawns.every((s) => /^'git', \['(?:rev-parse|merge-base)'/.test(s)), 'no other git command');
    assert(!fs.readFileSync(MODULE, 'utf8').includes("from 'node:"), 'the policy module imports no node module');
});

test('E13 the enforcement decision is pure and deterministic', () => {
    const freeze = (v) => { if (v && typeof v === 'object') { Object.values(v).forEach(freeze); Object.freeze(v); } return v; };
    for (const [base, head] of [[baseActive(), headActive()], [baseActive(), headAppended()], [baseInert(), headAppended({ attestations: { [aPath]: aText } })]]) {
        const args = freeze({ base, head, now: NOW });
        const first = enforcementResult(args);
        const second = enforcementResult(args);
        assert.deepEqual(first, second);
        const sorted = [...first.problems].sort((a, b) => (a.code + a.path + a.detail < b.code + b.path + b.detail ? -1 : 1));
        assert.deepEqual(first.problems, sorted);
    }
    assert.equal(enforcementResult({ base: baseInert(), head: headAppended(), now: NOW }).state, 'INERT');
    // Local non-authoritative: no base commit means activation unknown.
    assert.equal(run(snap({ commit: null }), headAppended()).state, 'LOCAL_NON_AUTHORITATIVE');
});

test('E14 adoption reader: exact keys, strict JSON, pre-amendment pin', () => {
    assert.equal(PRE_AMENDMENT_GOVERNANCE_SHA256.length, 64);
    assert.equal(readAdoption(adoptionText()).value.schema, ADOPTION_SCHEMA);
    assert.equal(readAdoption(adoptionText({ adoptedBy: { kind: 'owner', login: 'hptbee', extra: 1 } })).reason, A.ADOPTION_MALFORMED);
    assert.deepEqual(adoptionProblems(adoptionText(), { governanceText: GOV_AMENDED, now: NOW, checkGovernanceHash: true }), []);
    assert.deepEqual(adoptionProblems(adoptionText({ adoptedBy: { kind: 'owner', login: 'HPTBEE' } }), { governanceText: GOV_AMENDED, now: NOW }), []);
    for (const p of adoptionProblems(adoptionText({ adoptedBy: { kind: 'owner', login: 'TODO' } }), { governanceText: GOV_AMENDED, now: NOW })) assert(!/TODO/.test(p.detail));
    assert.deepEqual(adoptionProblems(adoptionText(), { governanceText: GOV_AMENDED, now: undefined }).map((p) => p.code), [A.ADOPTION_TIMESTAMP_IN_FUTURE]);
});

test('E17 target tips: a stale pull_request payload, a feature-branch push and RESEARCH_CI_BASE in CI still check the live default branch', () => {
    const ev = (obj) => () => obj;
    const A = 'a'.repeat(40);
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x', GITHUB_BASE_REF: 'main' }, true, ev({ pull_request: { base: { sha: A } } })),
        [A, 'refs/remotes/origin/main'], 'stale payload base.sha plus the live target ref');
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x' }, true, ev({ pull_request: { base: { sha: A } } })),
        [A, null, 'refs/remotes/origin/main'], 'missing GITHUB_BASE_REF leaves an unresolvable tip (fails closed in CI)');
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: 'x' }, true, ev({ before: A, repository: { default_branch: 'main' } })),
        [A, 'refs/remotes/origin/main'], 'a push also checks the default branch tip');
    assert.deepEqual(tipRefs({ RESEARCH_CI_BASE: A }, true), [A, 'refs/remotes/origin/main'], 'in CI RESEARCH_CI_BASE never replaces the default branch tip');
    assert.deepEqual(tipRefs({ RESEARCH_CI_BASE: A }, false), [A, 'refs/remotes/origin/main'], 'the default branch tip is listed in every mode');
    assert.deepEqual(tipRefs({}, false), ['refs/remotes/origin/main']);
    assert.equal(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x' }, true, () => { throw new Error('unreadable'); }), null, 'unreadable event: unresolvable');
});

test('E18 every non-null target tip record is compared with the base record (not just the first)', () => {
    const other = adoptionText({ adoptedAt: '2026-02-02T00:00:00Z' });
    const same = adoptionText();
    const predates = (tip) => run(baseActive(), headActive(), { tip });
    // Tip #1 equals the base record, tip #2 holds a DIFFERENT non-null record.
    const bad = predates({ commit: 'c1', adoptionText: same, lacking: [], records: [{ commit: 'c1', adoptionText: same }, { commit: 'c2', adoptionText: other }] });
    assert(codes(bad).includes(A.ADOPTION_BRANCH_PREDATES), JSON.stringify(bad.problems));
    assert.equal(bad.state, 'INVALID');
    // Different record on the FIRST tip only (already caught through the legacy field) stays caught.
    assert(codes(predates({ adoptionText: other, records: [{ adoptionText: other }, { adoptionText: same }] })).includes(A.ADOPTION_BRANCH_PREDATES));
    // Two tips differing from each other while the base holds no record.
    const noBase = run(baseInert(), headAppended(), { tip: { records: [{ adoptionText: same }, { adoptionText: other }], adoptionText: same, lacking: [] } });
    assert(codes(noBase).includes(A.ADOPTION_BRANCH_PREDATES));
    // All tips equal the base record: no stale-branch problem.
    const ok = predates({ adoptionText: same, lacking: [], records: [{ adoptionText: same }, { adoptionText: same }] });
    assert(!codes(ok).includes(A.ADOPTION_BRANCH_PREDATES));
    // The legacy { adoptionText } tip shape is still accepted.
    assert(!codes(predates({ adoptionText: same, lacking: [] })).includes(A.ADOPTION_BRANCH_PREDATES));
    assert(codes(predates({ adoptionText: other, lacking: [] })).includes(A.ADOPTION_BRANCH_PREDATES));
});

test('E19 the default branch tip is always a target tip and a base record must be on it', (t) => {
    const ev = (obj) => () => obj;
    const A1 = 'a'.repeat(40);
    const pr = (extra = {}) => ({ pull_request: { base: { sha: A1 } }, ...extra });
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x', GITHUB_BASE_REF: 'evil' }, true, ev(pr({ repository: { default_branch: 'main' } }))),
        [A1, 'refs/remotes/origin/evil', 'refs/remotes/origin/main'], 'a PR into a non-default branch also checks the default branch');
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x', GITHUB_BASE_REF: 'evil' }, true, ev(pr({ repository: { default_branch: 'trunk' } }))),
        [A1, 'refs/remotes/origin/evil', 'refs/remotes/origin/trunk']);
    assert.deepEqual(tipRefs({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x', GITHUB_BASE_REF: 'main' }, true, ev(pr({ repository: { default_branch: 'bad branch;' } }))),
        [A1, 'refs/remotes/origin/main'], 'an invalid default branch name falls back to main (deduplicated)');
    assert(tipRefs({ RESEARCH_CI_BASE: A1 }, false).includes('refs/remotes/origin/main'));
    const r = run(baseActive(), headActive(), { tip: { adoptionText: adoptionText(), lacking: [], baseNotAncestor: true } });
    assert(codes(r).includes(E.ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH));

    // CLI: a PR whose target is an attacker branch `evil` holding the record (main holds none).
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-attest-enforce-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    const put = (files) => { for (const [rel, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); } };
    const commit = (msg) => { git(dir, 'add', '-A'); git(dir, 'commit', '-q', '--allow-empty', '-m', msg); return git(dir, 'rev-parse', 'HEAD'); };
    git(dir, 'init', '-q', '-b', 'main');
    put(INERT_FILES);
    const a = commit('A: no record');
    git(dir, 'update-ref', 'refs/remotes/origin/main', a);
    git(dir, 'checkout', '-q', '-b', 'evil');
    put(BASE_FILES);
    const b = commit('B: adoption record on an unmerged branch');
    git(dir, 'update-ref', 'refs/remotes/origin/evil', b);
    git(dir, 'checkout', '-q', '-b', 'pr', b);
    put({ [ledgerFile]: ledger([decision]), [decision.reportPath]: rText });
    const prTip = commit('PR appends a decision');
    const file = path.join(os.tmpdir(), `b3-attest-event-evil-${process.pid}.json`);
    fs.writeFileSync(file, JSON.stringify({ pull_request: { base: { sha: b }, head: { sha: prTip } }, repository: { default_branch: 'main' } }));
    t.after(() => fs.rmSync(file, { force: true }));
    const res = cli(dir, { env: { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'evil', GITHUB_EVENT_PATH: file } });
    assert.equal(res.status, 1, res.all);
    assert(res.stdout.includes('FAIL ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH'), res.stdout);
    assert(res.stdout.includes('attestation enforcement INVALID'), res.stdout);
});
test('E20 RESEARCH_CI_BASE in CI still checks the pull_request payload base and the live target branch tip', () => {
    const ev = (obj) => () => obj;
    const A = 'a'.repeat(40);
    const B = 'b'.repeat(40);
    const pr = { RESEARCH_CI_BASE: A, GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x', GITHUB_BASE_REF: 'release' };
    assert.deepEqual(tipRefs(pr, true, ev({ pull_request: { base: { sha: B } } })), [A, B, 'refs/remotes/origin/release', 'refs/remotes/origin/main'],
        'RESEARCH_CI_BASE first, then the payload base and the live target, then the default branch');
    assert.deepEqual(tipRefs({ ...pr, GITHUB_BASE_REF: 'main' }, true, ev({ pull_request: { base: { sha: A } } })), [A, 'refs/remotes/origin/main'], 'deduped');
    assert.deepEqual(tipRefs({ RESEARCH_CI_BASE: A, GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: 'x' }, true, ev({ before: B, repository: { default_branch: 'main' } })),
        [A, B, 'refs/remotes/origin/main']);
    assert.deepEqual(tipRefs({ RESEARCH_CI_BASE: A, GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'x' }, true, ev({ pull_request: { base: { sha: B } } })),
        [A, B, null, 'refs/remotes/origin/main'], 'unresolvable live target stays in the list (fails closed in CI)');
    assert.equal(tipRefs(pr, true, () => { throw new Error('unreadable'); }), null, 'unreadable event with RESEARCH_CI_BASE in CI: fail closed');
    assert.deepEqual(tipRefs(pr, false, () => { throw new Error('unreadable'); }), [A, 'refs/remotes/origin/main'], 'non-CI keeps the previous behaviour');
    assert.deepEqual(tipRefs({ RESEARCH_CI_BASE: A }, true), [A, 'refs/remotes/origin/main']);
});

test('E20 a missing default branch ref in a non-CI RESEARCH_CI_BASE run emits a NOTE', () => {
    const noted = run(baseInert(), headAppended(), { tip: { adoptionText: null, lacking: [], records: [{ adoptionText: null }], defaultMissing: true } });
    assert(noted.notes.includes('default branch tip not resolved locally; not checked'), JSON.stringify(noted.notes));
    const quiet = run(baseInert(), headAppended(), { tip: { adoptionText: null, lacking: [], records: [{ adoptionText: null }] } });
    assert(!quiet.notes.some((n) => n.includes('default branch tip not resolved')));
});
