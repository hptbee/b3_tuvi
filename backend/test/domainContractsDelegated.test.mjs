// AI_DELEGATED_DOMAIN_DECISION: the delegated decision kind validates (a)-(f) and is inactive unless the record and its pin are on
// the trusted base (origin/main). Every record built here exists only in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTRACTS, DECISION_SPEC, DK, D1_PROFILE_PIN, specOf } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { resolveDomainContractAuthority, activeDecisions, trustedBaseProblems, ADOPTION_PINS_PATH, TRUSTED_ADOPTION_RECORD_SHA256 } from '../src/knowledge/semantics/domainContracts/authority.js';
import { adoptionPathFor } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    delegatedRecordProblems, delegatedPathFor, DELEGATION_INSTRUCTIONS, DELEGATED_SCHEMA, DELEGATED_KIND, DELEGATED_KEYS,
} from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readRepo = (p) => readFileSync(join(root, p), 'utf8');
const NOW = Date.parse('2026-12-31T12:00:00.000Z');
const D1D6 = CONTRACTS.find((c) => c.id === 'MDC-D1-D6/1');
const D8 = CONTRACTS.find((c) => c.id === 'MDC-D8/1');
const REG = DELEGATION_INSTRUCTIONS.find(x => x.id === 'OWNER-DELEGATION-2026-12-31');
const PRIMARY = 'docs/x/primary.md', ADVERSARIAL = 'docs/x/adversarial.md';
const FILES = { [PRIMARY]: 'B3-DOMAIN/1 PRIMARY_ANALYSIS a8687825c973c9fd4 gemini-4-carbon-high google\nprimary analysis\n', [ADVERSARIAL]: 'B3-DOMAIN/1 INDEPENDENT_ADVERSARIAL_REVIEW a25a980a4da3ea07d gemini-4-carbon-high google\nadversarial review\n' };

const recordOf = (over = {}) => ({
    id: 'M3-D1-D6.ai-delegated', schema: DELEGATED_SCHEMA, decisionKind: DELEGATED_KIND, status: 'DELEGATED_DECISION_RECORDED',
    decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D1D6.decisionId, reviewedContract: D1D6.docPath },
    statementsSelected: ['S1', 'S2', 'S4'],
    scope: { decisionKeys: [DK.D1, DK.DN_COMBINED], leftUnresolved: ['Q-BR-01a overlay'] },
    delegation: { instructionId: REG.id, date: REG.date, channel: REG.channel, ownerLogin: REG.ownerLogin, verbatim: REG.verbatim, signature: null },
    analyses: {
        primary: { role: 'PRIMARY_ANALYSIS', agentId: 'a8687825c973c9fd4', model: 'gemini-4-carbon-high', provider: 'google', path: PRIMARY, sha256: sha(FILES[PRIMARY]) },
        adversarial: { role: 'INDEPENDENT_ADVERSARIAL_REVIEW', agentId: 'a25a980a4da3ea07d', model: 'gemini-4-carbon-high', provider: 'google', path: ADVERSARIAL, sha256: sha(FILES[ADVERSARIAL]) },
    },
    leadSelection: { by: 'Lead', option: 'D1-B', rationale: 'evidence' },
    profileApproval: { profileId: D1_PROFILE_PIN.profileId, version: D1_PROFILE_PIN.profileVersion, contentSha256: D1_PROFILE_PIN.profileContentSha256, covers: [D1_PROFILE_PIN.foldInferenceId] },
    reviewedCommit: 'd'.repeat(40), recordedAt: '2026-12-31T02:00:00.000Z', effectiveness: 'ONLY_AFTER_OWNER_MERGE_TO_MAIN', ...over,
});
const ctxFor = (text, over = {}) => ({ readText: (p) => FILES[p] ?? null, docText: readRepo(D1D6.docPath), specText: readRepo(DECISION_SPEC.path), now: NOW, trusted: [sha(text)], ...over });
const codes = (r) => r.problems.map((p) => p.code).sort();

test('delegated record: a complete record activates exactly D1 + DN-COMBINED and carries the fold-covering profile approval', () => {
    const text = JSON.stringify(recordOf());
    const r = delegatedRecordProblems(D1D6, text, ctxFor(text));
    assert.deepEqual(r.problems, []);
    assert.deepEqual(r.decisions, ['D1', 'DN-COMBINED']);
    assert.deepEqual(r.d1ProfileApproval.reviewers, ['a8687825c973c9fd4', 'a25a980a4da3ea07d']);
    assert.deepEqual(Object.keys(recordOf()), [...DELEGATED_KEYS]);
});

test('delegated record: each of (a)-(e) is its own refusal', () => {
    const cases = [
        [{ delegation: { ...recordOf().delegation, verbatim: `${REG.verbatim} Adopt D1-B.` } }, ['DELEGATION_NOT_REGISTERED']],
        [{ delegation: { ...recordOf().delegation, channel: 'github-issue-comment' } }, ['DELEGATION_NOT_REGISTERED']],
        [{ delegation: { ...recordOf().delegation, ownerLogin: 'someone-else' } }, ['DELEGATION_NOT_REGISTERED']],
        [{ delegation: { ...recordOf().delegation, signature: 'sig' } }, ['DELEGATION_SIGNATURE_FORBIDDEN']],
        [{ analyses: { ...recordOf().analyses, adversarial: { ...recordOf().analyses.primary, role: 'INDEPENDENT_ADVERSARIAL_REVIEW' } } }, ['DELEGATED_EVIDENCE_IDENTITY', 'DELEGATED_REVIEW_NOT_INDEPENDENT']],
        [{ analyses: { ...recordOf().analyses, primary: { ...recordOf().analyses.primary, sha256: 'e'.repeat(64) } } }, ['DELEGATED_ANALYSIS_DIGEST']],
        [{ analyses: { ...recordOf().analyses, primary: { ...recordOf().analyses.primary, agentId: 'human-reviewer' } } }, ['DELEGATED_ANALYSIS_INVALID', 'DELEGATED_EVIDENCE_IDENTITY']],
        [{ analyses: { ...recordOf().analyses, primary: { ...recordOf().analyses.primary, path: 'docs/x/missing.md' } } }, ['DELEGATED_ANALYSIS_DIGEST']],
        [{ scope: { decisionKeys: [DK.D1, DK.DN_COMBINED, DK.D6], leftUnresolved: [] } }, ['DELEGATED_SCOPE_INVALID']],
        [{ scope: { decisionKeys: [DK.D1], leftUnresolved: [] } }, ['DELEGATED_SCOPE_INVALID']],
        [{ profileApproval: { ...recordOf().profileApproval, covers: [] } }, ['DELEGATED_PROFILE_APPROVAL_INVALID']],
        [{ profileApproval: null }, ['DELEGATED_PROFILE_APPROVAL_INVALID']],
        [{ recordedAt: '2027-01-01T00:00:00.000Z' }, ['DELEGATED_TIMESTAMP_IN_FUTURE']],
        [{ leadSelection: { by: 'Lead', option: 'D1-B', rationale: 'TBD' } }, ['DELEGATED_PLACEHOLDER']],
    ];
    for (const [over, expected] of cases) {
        const text = JSON.stringify(recordOf(over));
        const r = delegatedRecordProblems(D1D6, text, ctxFor(text));
        assert.deepEqual(codes(r), expected, JSON.stringify(over));
        assert.deepEqual(r.decisions, []);
    }
    const text = JSON.stringify(recordOf());
    assert.deepEqual(codes(delegatedRecordProblems(D1D6, text, ctxFor(text, { trusted: [] }))), ['ADOPTION_RECORD_NOT_TRUSTED']);
    assert.deepEqual(codes(delegatedRecordProblems(D1D6, text, ctxFor(text, { docText: 'changed' }))), ['CONTRACT_TEXT_CHANGED']);
    assert.deepEqual(codes(delegatedRecordProblems(D1D6, '{"schema":"b3.owner-adoption/1"}', ctxFor(text))), ['DELEGATED_SCHEMA_UNKNOWN']);
    assert.deepEqual(codes(delegatedRecordProblems(D1D6, JSON.stringify({ ...recordOf(), extra: 1 }), ctxFor(text))), ['DELEGATED_MALFORMED']);
});

test('delegated record: a non-D-1 contract may not carry a profile approval', () => {
    const rec = recordOf({ id: 'M3-D8.ai-delegated', decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D8.decisionId, reviewedContract: D8.docPath },
        statementsSelected: ['S3'], scope: { decisionKeys: [DK.D8_L_AGREE], leftUnresolved: [] } });
    const text = JSON.stringify(rec);
    assert.deepEqual(codes(delegatedRecordProblems(D8, text, ctxFor(text, { docText: readRepo(D8.docPath) }))), ['DELEGATED_PROFILE_APPROVAL_INVALID']);
    const ok = JSON.stringify({ ...rec, profileApproval: null });
    assert.deepEqual(delegatedRecordProblems(D8, ok, ctxFor(ok, { docText: readRepo(D8.docPath) })).decisions, ['D8-L-AGREE/2']);
});

// (f): the authority treats a delegated record exactly like an Owner record for trusted-base purposes.
test('(f) delegated record is inactive without a trusted base, when absent from main, and when an Owner record also exists', () => {
    const text = JSON.stringify(recordOf());
    const head = { ...FILES, [delegatedPathFor(D1D6.id)]: text, [DECISION_SPEC.path]: readRepo(DECISION_SPEC.path), [D1D6.docPath]: readRepo(D1D6.docPath) };
    const noBase = resolveDomainContractAuthority({ readText: (p) => head[p] ?? null, now: NOW });
    const c = noBase.report.contracts[D1D6.id];
    assert.equal(c.authorityKind, DELEGATED_KIND);
    assert.equal(c.adopted, false);
    assert.ok(c.problems.some((p) => p.code === 'TRUSTED_BASE_UNAVAILABLE'));
    assert.ok(!activeDecisions(noBase.capability).has(DK.D1));
    // a base (main) that does not contain the record: inactive
    const base = { revision: 'c'.repeat(40), readText: (p) => ({ [DECISION_SPEC.path]: readRepo(DECISION_SPEC.path), [D1D6.docPath]: readRepo(D1D6.docPath), [ADOPTION_PINS_PATH]: JSON.stringify([sha(text)]) })[p] ?? null,
        isAncestor: () => true, readTextAt: (_r, p) => readRepo(p), recordHistoryProblems: () => [] };
    assert.ok(trustedBaseProblems(D1D6, text, base, delegatedPathFor(D1D6.id)).some((p) => p.code === 'ADOPTION_NOT_ON_TRUSTED_BASE'));
    // with an Owner record for the same contract present: closed (Owner wins, never merged)
    const both = resolveDomainContractAuthority({ readText: (p) => ({ ...head, [adoptionPathFor(D1D6.id)]: '{}' })[p] ?? null, now: NOW, trustedBase: base });
    assert.ok(both.report.contracts[D1D6.id].problems.some((p) => p.code === 'DELEGATED_CONFLICTS_WITH_OWNER_RECORD'));
    assert.equal(both.report.contracts[D1D6.id].adopted, false);
    // the record is not in the frozen head pin list here, so even a perfect base cannot activate it
    assert.ok(!TRUSTED_ADOPTION_RECORD_SHA256.includes(sha(text)));
});

test('the registered delegations are the Owner instructions quoted verbatim (2026-11-09, 2026-12-06, 2026-12-07, 2026-12-27, 2026-12-29, and 2026-12-30, chat channels) and no others', () => {
    assert.equal(DELEGATION_INSTRUCTIONS.length, 7);
    const REG = DELEGATION_INSTRUCTIONS[0];
    assert.equal(REG.date, '2026-11-09');
    assert.equal(REG.channel, 'chat with Claude Code session');
    assert.match(REG.verbatim, /^Complete the QA and coverage work autonomously\. .* do not repeatedly ask me for approval\.$/);
    assert.ok(!/ADOPT|D1-B|W2/.test(REG.verbatim), 'the delegation names no profile or statement set');
    const reg2 = DELEGATION_INSTRUCTIONS[1];
    assert.equal(reg2.id, 'OWNER-DELEGATION-2026-12-06');
    assert.equal(reg2.date, '2026-12-06');
    assert.equal(reg2.channel, 'chat with Antigravity session');
    assert.equal(reg2.ownerLogin, 'hptbee');
    assert.equal(reg2.verbatim, 'cho prompt để anti làm tiếp đi, có gì cần quyết định thì có Carbon High tự quyết định như trước\nLàm cho xong hết phụ tinh đi');
    const reg3 = DELEGATION_INSTRUCTIONS[2];
    assert.equal(reg3.id, 'OWNER-DELEGATION-2026-12-07');
    assert.equal(reg3.date, '2026-12-07');
    assert.equal(reg3.channel, 'chat with Antigravity session');
    assert.equal(reg3.ownerLogin, 'hptbee');
    assert.equal(reg3.verbatim, 'The Owner authorizes eligible technical, semantic, interpretive, editorial, and domain-contract decisions within this new campaign to be evaluated and selected by Gemini Carbon High (`gemini-4-carbon-high`), following the successful `OD-DEL-CARBON-ULTIMATE-01` precedent.\nWhen directly submitted by the Owner, this instruction provides bounded written delegation for this campaign.');
    const reg4 = DELEGATION_INSTRUCTIONS[3];
    assert.equal(reg4.id, 'OWNER-DELEGATION-2026-12-27');
    assert.equal(reg4.date, '2026-12-27');
    assert.equal(reg4.channel, 'chat with Antigravity session');
    assert.equal(reg4.ownerLogin, 'hptbee');
    assert.equal(reg4.verbatim, 'dùng Carbon high để quyết định thay owner nha');
    const reg5 = DELEGATION_INSTRUCTIONS[4];
    assert.equal(reg5.id, 'OWNER-DELEGATION-2026-12-29');
    assert.equal(reg5.date, '2026-12-29');
    assert.equal(reg5.channel, 'chat with Antigravity session');
    assert.equal(reg5.ownerLogin, 'hptbee');
    assert.equal(reg5.verbatim, 'Ok ủy quyền luôn cho Carbon High xử lý Scope-008 như Scope-006 và 007 đi, cập nhật lại prompt để Anti 1 chạy liên tục ko cần dừng chờ mình duyệt nha');
    const reg6 = DELEGATION_INSTRUCTIONS[5];
    assert.equal(reg6.id, 'OWNER-DELEGATION-2026-12-30');
    assert.equal(reg6.date, '2026-12-30');
    assert.equal(reg6.channel, 'chat with Antigravity session');
    assert.equal(reg6.ownerLogin, 'hptbee');
    assert.match(reg6.verbatim, /^The owner explicitly authorizes Anti 1 to execute Phase 13/);
    assert.match(reg6.verbatim, /- Scope-009\./);
});

// ---- (f) through the REAL trusted-base adapter on an isolated synthetic Git history ---------------------------------------------
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';

function gitFixture(t, useDot = false, together = false) {
    const dir = mkdtempSync(join(tmpdir(), 'b3-delegated-fixture-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
    const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
    const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text); };
    const commit = () => { git('add', '.'); git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'SYNTHETIC'); return git('rev-parse', 'HEAD'); };
    git('init', '-q', '-b', 'main');
    cpSync(join(root, 'backend/src'), join(dir, 'backend/src'), { recursive: true }); put('backend/package.json', '{"type":"module"}');
    put(ADOPTION_PINS_PATH, '[]\n');
    for (const p of [DECISION_SPEC.path, ...CONTRACTS.map((c) => c.docPath)]) put(p, readRepo(p));
    for (const [p, body] of Object.entries(FILES)) put(p, body);
    const reviewed = commit();
    git('update-ref', 'refs/remotes/origin/main', reviewed);
    let text = JSON.stringify(recordOf({ reviewedCommit: reviewed }), null, 2) + '\n', registerText;
    if (useDot) {
        const raw = execFileSync('git', ['cat-file','commit',reviewed], { cwd: dir });
        const fixture = dotFixture(undefined, reviewed, createHash('sha256').update(raw).digest('hex'));
        text = fixture.text;
        for (const [p, body] of Object.entries(fixture.files)) put(p, body);
        registerText = JSON.stringify(fixture.rows) + '\n';
        put(DOT_REGISTER, registerText);
        if (!together) commit();
    }
    put(delegatedPathFor(D1D6.id), text); put(ADOPTION_PINS_PATH, JSON.stringify([sha(text)]));
    const branchHead = commit(); // a feature-branch commit: NOT on origin/main
    const load = async (revision) => (await import(pathToFileURL(join(dir, 'backend/src/knowledge/semantics/domainContracts/loadAuthority.js'))))
        .loadDomainContractAuthority(dir, NOW, { trustedBase: makeTrustedBase({ repoRoot: dir, revision }) });
    return { git, reviewed, branchHead, load, text, put, commit, registerText };
}

test('(f) real adapter: inactive while only on a branch; active (D1 + DN-COMBINED, nothing else) once on origin/main', async (t) => {
    const f = gitFixture(t);
    const before = await f.load(f.reviewed); // main does not have the record yet
    assert.equal(before.report.contracts[D1D6.id].adopted, false);
    assert.ok(before.report.contracts[D1D6.id].problems.some((p) => p.code === 'ADOPTION_NOT_ON_TRUSTED_BASE'));
    assert.throws(() => makeTrustedBase({ repoRoot: '.', revision: f.branchHead, trustedRef: 'refs/heads/feature' }), /TRUSTED_REF/);
    f.git('update-ref', 'refs/remotes/origin/main', f.branchHead); // the Owner merged it into main
    const after = await f.load(f.branchHead);
    assert.deepEqual(after.report.contracts[D1D6.id].problems, []);
    assert.deepEqual(after.report.decisions, [DK.D1, DK.DN_COMBINED].sort());
    assert.deepEqual(after.report.delegatedDecisions, [DK.D1, DK.DN_COMBINED].sort());
    for (const c of CONTRACTS) if (c.id !== D1D6.id) assert.equal(after.report.contracts[c.id].adopted, false);
});

test('W10A-L1: delegatedRecordProblems closes intra-contract requires while leaving cross-contract requires to closeDecisions', () => {
    const D4SUM = CONTRACTS.find((c) => c.id === 'MDC-D4-SUMMARY/1');
    const D7ASSESS = CONTRACTS.find((c) => c.id === 'MDC-D7-ASSESS/1');
    assert.ok(D4SUM && D7ASSESS);
    const makeCrossRec = (c, id, dk) => {
        const s = specOf(c);
        return {
            id, schema: DELEGATED_SCHEMA, decisionKind: DELEGATED_KIND, status: 'DELEGATED_DECISION_RECORDED',
            decisionRef: { spec: s.path, specSha256: s.sha256, decisionId: c.decisionId, reviewedContract: c.docPath },
            statementsSelected: ['S1'],
            scope: { decisionKeys: [dk], leftUnresolved: [] },
            delegation: { instructionId: REG.id, date: REG.date, channel: REG.channel, ownerLogin: REG.ownerLogin, verbatim: REG.verbatim, signature: null },
            analyses: {
                primary: { role: 'PRIMARY_ANALYSIS', agentId: 'a8687825c973c9fd4', model: 'gemini-4-carbon-high', provider: 'google', path: PRIMARY, sha256: sha(FILES[PRIMARY]) },
                adversarial: { role: 'INDEPENDENT_ADVERSARIAL_REVIEW', agentId: 'a25a980a4da3ea07d', model: 'gemini-4-carbon-high', provider: 'google', path: ADVERSARIAL, sha256: sha(FILES[ADVERSARIAL]) },
            },
            leadSelection: { by: 'Lead', option: 'OPTION-1', rationale: 'cross-contract prereq test' },
            profileApproval: null,
            reviewedCommit: 'd'.repeat(40), recordedAt: '2026-12-31T02:00:00.000Z', effectiveness: 'ONLY_AFTER_OWNER_MERGE_TO_MAIN',
        };
    };
    const d4Text = JSON.stringify(makeCrossRec(D4SUM, 'D4-SUMMARY.ai-delegated', DK.D4_SUMMARY_V1));
    const d4Res = delegatedRecordProblems(D4SUM, d4Text, ctxFor(d4Text, { docText: readRepo(D4SUM.docPath), specText: readRepo(specOf(D4SUM).path) }));
    assert.deepEqual(d4Res.problems, []);
    assert.deepEqual(d4Res.decisions, ['D4-SUMMARY-V1']);
    const d7Text = JSON.stringify(makeCrossRec(D7ASSESS, 'D7-ASSESS.ai-delegated', DK.D7_ASSESS_V1));
    const d7Res = delegatedRecordProblems(D7ASSESS, d7Text, ctxFor(d7Text, { docText: readRepo(D7ASSESS.docPath), specText: readRepo(specOf(D7ASSESS).path) }));
    assert.deepEqual(d7Res.problems, []);
    assert.deepEqual(d7Res.decisions, ['D7-ASSESS-V1']);
    // Intra-contract missing prerequisite (DN-COMBINED requires D1 inside MDC-D1-D6/1) is refused
    const intraText = JSON.stringify(recordOf({ scope: { decisionKeys: [DK.DN_COMBINED], leftUnresolved: [] } }));
    const intraRes = delegatedRecordProblems(D1D6, intraText, ctxFor(intraText));
    assert.deepEqual(codes(intraRes), ['DELEGATED_SCOPE_INVALID']);
    assert.deepEqual(intraRes.decisions, []);
});

import { DOMAIN_PROVIDERS } from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { LEGACY_DELEGATIONS } from '../src/knowledge/semantics/domainContracts/legacyDelegationDigests.js';
import { REVIEWER_MODEL_POLICY } from '../src/knowledge/stars/aiReleasePolicy.js';

test('domain extension: both roles check the exact pair independently, including when only Carbon is available', () => {
    const check = (record) => {
        const text = JSON.stringify(record);
        return delegatedRecordProblems(D1D6, text, ctxFor(text, { baseReadText: p => FILES[p] }));
    };
    assert.deepEqual(check(recordOf()).problems, []);
    for (const role of ['primary', 'adversarial']) {
        for (const override of [
            { provider: 'unregistered' }, { model: 'toString' }, { model: 'gemini-4-carbon-medium' },
            { model: 'gemini-4-hydrogen-high' }, { model: 'gpt-6.3-astra', provider: null },
            { model: 'gpt-6.3-astra', provider: 'google' },
        ]) {
            const r = recordOf();
            Object.assign(r.analyses[role], override);
            assert.ok(codes(check(r)).includes('DELEGATED_PROVIDER_INVALID'));
        }
        const missing = recordOf();
        delete missing.analyses[role].provider;
        assert.ok(codes(check(missing)).includes('DELEGATED_MALFORMED'));
    }
    assert.ok(codes(check(recordOf({ recordedAt: '2026-12-30T02:00:00.000Z' }))).includes('DELEGATION_PREDATES_DIRECTIVE'));
});

test('domain extension: old snapshots remain byte-bound and cannot authorize a new record even if re-pinned', () => {
    assert.equal(Object.keys(LEGACY_DELEGATIONS).length, 37);
    for (const [path, digest] of Object.entries(LEGACY_DELEGATIONS)) assert.equal(sha(readRepo(path)), digest, path);
    const reg = DELEGATION_INSTRUCTIONS[5];
    const r = recordOf();
    r.delegation = { ...r.delegation, instructionId: reg.id, date: reg.date, channel: reg.channel, verbatim: reg.verbatim };
    for (const a of Object.values(r.analyses)) delete a.provider;
    const text = JSON.stringify(r);
    assert.ok(codes(delegatedRecordProblems(D1D6, text, ctxFor(text))).includes('DELEGATION_RETIRED'));
});

test('domain authorization does not grant Astra publication rights', () => {
    const astra = Object.keys(DOMAIN_PROVIDERS).filter(id => id.endsWith('-astra'));
    assert.equal(astra.length, 3);
    for (const id of astra) {
        assert.equal(Object.hasOwn(REVIEWER_MODEL_POLICY.modelProviders, id), false);
        for (const tier of Object.values(REVIEWER_MODEL_POLICY.tiers)) assert.equal(tier.includes(id), false);
    }
});

test('new delegation rejects empty, header-only or wrongly attributed evidence even with matching pins and base', () => {
    for (const body of ['', '  ', FILES[PRIMARY].split('\n')[0] + '\n  ', FILES[ADVERSARIAL] + 'wrong role',
        FILES[PRIMARY].replace('google', 'other'), FILES[PRIMARY].replace('a8687825c973c9fd4', 'a1111111111111111')]) {
        const r = recordOf();
        r.analyses.primary.sha256 = sha(body);
        const text = JSON.stringify(r);
        const readText = path => path === PRIMARY ? body : FILES[path];
        const result = delegatedRecordProblems(D1D6, text, ctxFor(text, { readText, baseReadText: readText }));
        assert.ok(codes(result).includes('DELEGATED_EVIDENCE_IDENTITY'));
        assert.deepEqual(result.decisions, []);
    }
});

test('independent reviews cannot reuse the same text under different identity headers', () => {
    const r = recordOf();
    const copy = FILES[ADVERSARIAL].split('\n')[0] + '\r\n  primary analysis  \r\n';
    r.analyses.adversarial.sha256 = sha(copy);
    const text = JSON.stringify(r);
    const readText = path => path === ADVERSARIAL ? copy : FILES[path];
    const result = delegatedRecordProblems(D1D6, text, ctxFor(text, { readText, baseReadText: readText }));
    assert.deepEqual(codes(result), ['DELEGATED_REVIEW_NOT_INDEPENDENT']);
    assert.deepEqual(result.decisions, []);
});

// Synthetic only: no reviewer identity, receipt or decision from these tests is published.
import { DOT_REGISTER } from '../src/knowledge/semantics/domainContracts/dotReceipts.js';
function dotFixture(roles = ['primary', 'adversarial'], reviewedCommit = 'd'.repeat(40), commitSha256 = sha('synthetic commit')) {
    const r = recordOf({ reviewedCommit, recordedAt: '2026-12-31T03:00:00.000Z' });
    const files = { ...FILES }, rows = [], recordPath = delegatedPathFor(D1D6.id);
    for (const k of roles) {
        const a = r.analyses[k], taskSha256 = sha('task-' + k), result = 'Synthetic independent analysis ' + k;
        Object.assign(a, { agentId: 'dot-' + taskSha256, model: 'gpt-6.3-astra', provider: null,
            executionHost: 'ChatGPT Dot', turnSha256: sha('turn-' + k), receiptSha256: sha('receipt-' + k) });
        files[a.path] = ['B3-DOMAIN/2', a.role, a.agentId, a.model, 'Dot', a.receiptSha256, a.turnSha256].join(' ') + '\n' + result + '\n';
        a.sha256 = sha(files[a.path]);
        rows.push({ taskSha256, turnSha256: sha('turn-' + k), receiptSha256: a.receiptSha256, resultSha256: sha(result),
            model: a.model, provider: null, executionHost: a.executionHost, role: a.role, status: 'completed',
            completedAt: '2026-12-31T02:30:00.000Z', reviewedCommit, commitSha256, recordPath });
    }
    const text = JSON.stringify(r);
    for (const row of rows) row.recordSha256 = sha(text);
    function evaluate(over = {}) {
        const current = JSON.stringify(r);
        const readText = path => path === DOT_REGISTER ? JSON.stringify(rows) : files[path];
        return delegatedRecordProblems(D1D6, current, ctxFor(current, { readText, baseReadText: readText,
            recordPath, verifyDotHistory: row => row.commitSha256 === commitSha256, ...over }));
    }
    return { r, rows, files, text, evaluate };
}

test('Dot admission: two independent Astra or either mixed role order, no provider inference', () => {
    for (const roles of [['primary','adversarial'], ['primary'], ['adversarial'], []]) {
        const result = dotFixture(roles).evaluate();
        assert.deepEqual(result.problems, []);
        assert.deepEqual(result.decisions, ['D1', 'DN-COMBINED']);
    }
});

test('Dot admission: reject unsupported metadata, absent, reused or wrongly bound receipts', () => {
    for (const [key, value] of Object.entries({ executionHost: 'other', model: 'gpt-6.2-sol', provider: 'google',
        status: 'running', role: 'INDEPENDENT_ADVERSARIAL_REVIEW', completedAt: '2026-12-31T03:01:00.000Z',
        reviewedCommit: 'e'.repeat(40), recordPath: 'docs/planning/adoption/OTHER.ai-delegated.json',
        taskSha256: sha('different agent'), receiptSha256: sha('wrong'), resultSha256: sha('wrong'),
        recordSha256: sha('wrong'), commitSha256: sha('wrong'), turnSha256: sha('different turn') })) {
        const f = dotFixture();
        f.rows[0][key] = value;
        assert.deepEqual(f.evaluate().decisions, [], key);
    }
    for (const key of ['receiptSha256', 'taskSha256', 'turnSha256']) {
        const f = dotFixture();
        f.rows[1][key] = f.rows[0][key];
        assert.deepEqual(f.evaluate().decisions, [], key);
    }
    for (const change of [
        f => f.rows.pop(), f => delete f.r.analyses.primary.receiptSha256,
        f => { f.r.analyses.primary.executionHost = 'other'; },
        f => { f.r.analyses.primary.model = 'gpt-6.2-sol'; },
        f => { f.r.analyses.primary.agentId = f.r.analyses.adversarial.agentId; },
        f => { f.r.leadSelection.rationale = 'changed after review'; },
        f => { delete f.files[PRIMARY]; },
    ]) {
        const f = dotFixture();
        change(f);
        assert.deepEqual(f.evaluate().decisions, []);
    }
    const f = dotFixture();
    for (const over of [{ verifyDotHistory: undefined }, { baseReadText: null },
        { baseReadText: p => p === DOT_REGISTER ? '[]' : f.files[p] }]) {
        assert.deepEqual(f.evaluate(over).decisions, []);
    }
});

test('Dot admission: real Git adapter requires separate prior register and rejects later deletion', async t => {
    const f = gitFixture(t, true);
    f.git('update-ref', 'refs/remotes/origin/main', f.branchHead);
    const after = await f.load(f.branchHead);
    assert.deepEqual(after.report.contracts[D1D6.id].problems, []);
    assert.deepEqual(after.report.delegatedDecisions, [DK.D1, DK.DN_COMBINED].sort());
    f.put(DOT_REGISTER, '[]\n');
    f.commit();
    f.put(DOT_REGISTER, f.registerText);
    const restored = f.commit();
    f.git('update-ref', 'refs/remotes/origin/main', restored);
    assert.equal((await f.load(restored)).report.contracts[D1D6.id].adopted, false);
    // An older pinned view must not hide a deletion/restoration on accepted main.
    assert.equal((await f.load(f.branchHead)).report.contracts[D1D6.id].adopted, false);
});

test('Dot admission: a candidate must preserve every append accepted after its runtime pin', async t => {
    const f = gitFixture(t, true);
    f.git('update-ref', 'refs/remotes/origin/main', f.branchHead);
    const rows = JSON.parse(f.registerText);
    const extra = { ...rows[0], taskSha256: sha('later task'), turnSha256: sha('later turn'),
        receiptSha256: sha('later receipt'), recordSha256: sha('later record') };
    f.put(DOT_REGISTER, JSON.stringify([...rows, extra]) + '\n');
    const appended = f.commit();
    f.git('update-ref', 'refs/remotes/origin/main', appended);
    assert.deepEqual((await f.load(f.branchHead)).report.contracts[D1D6.id].problems, []);
    // Only the pinned rows authorize; a candidate cannot silently drop an accepted append.
    f.put(DOT_REGISTER, f.registerText);
    assert.equal((await f.load(f.branchHead)).report.contracts[D1D6.id].adopted, false);
});

test('Dot admission: adding receipts in the decision commit fails closed', async t => {
    const f = gitFixture(t, true, true);
    f.git('update-ref', 'refs/remotes/origin/main', f.branchHead);
    assert.equal((await f.load(f.branchHead)).report.contracts[D1D6.id].adopted, false);
});

test('Dot admission: append preserves earlier decisions, never authorizes candidate-only rows', () => {
    const f = dotFixture();
    const [a,b] = f.rows;
    const extra = { ...a, taskSha256: sha('extra task'), turnSha256: sha('extra turn'),
        receiptSha256: sha('extra receipt'), recordSha256: sha('extra record') };
    const reader = rows => p => p === DOT_REGISTER ? JSON.stringify(rows) : f.files[p];
    const check = (candidate, base = [a,b]) => f.evaluate({ readText: reader(candidate), baseReadText: reader(base) });
    assert.deepEqual(check([a,b,extra]).problems, []);
    for (const rows of [[a], [b,a], [a,b,a], [{...a, model:'gpt-6-astra'}, b]]) {
        assert.deepEqual(check(rows).decisions, []);
    }
    assert.deepEqual(check([a,b], [a]).decisions, []);
});

test('Dot admission: a merged side tip cannot pretend two side commits were separate main approvals', async t => {
    const f = gitFixture(t, true);
    f.git('checkout', '-qb', 'accepted-main', f.reviewed);
    f.git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid',
        'merge', '--no-ff', '-qm', 'Single acceptance', f.branchHead);
    const merged = f.git('rev-parse', 'HEAD');
    f.git('update-ref', 'refs/remotes/origin/main', merged);
    for (const revision of [f.branchHead, merged]) {
        const result = (await f.load(revision)).report.contracts[D1D6.id];
        assert.equal(result.adopted, false);
        assert.ok(result.problems.some(p => p.code === 'DELEGATED_DOT_RECEIPT_INVALID'));
    }
});
