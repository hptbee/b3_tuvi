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
import { AI_REVIEWERS_FILE, ENFORCE_CODES as E, enforcementResult } from './validate-attestation-enforce.mjs';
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
const run = (base, head) => enforcementResult({ base, head, now: NOW });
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
    // Source scan: only the environment keys that trusted-base resolution and the CI test use.
    const source = fs.readFileSync(CLI, 'utf8');
    const keys = new Set([...source.matchAll(/\benv\.([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]));
    assert.deepEqual([...keys].sort(), ['CI', 'GITHUB_ACTIONS', 'GITHUB_EVENT_NAME', 'STAR_LEDGER_LOCAL_UNTRUSTED']);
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
    // Symlinked attestation entries are refused (skipped where the platform cannot create symlinks).
    const link = tempRepo(t, INERT_FILES, {});
    try { fs.mkdirSync(path.join(link.dir, path.dirname(aPath)), { recursive: true }); fs.symlinkSync(link.dir, path.join(link.dir, path.dirname(aPath), 'x.attestation.json'), 'dir'); } catch { return; }
    const l = cli(link.dir, { env: { RESEARCH_CI_BASE: link.base } });
    assert.equal(l.status, 1, l.all);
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
        assert(!/from 'node:(?:child_process|net|http|https)'/.test(text), `${path.basename(file)} imports no process or network module`);
    }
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
