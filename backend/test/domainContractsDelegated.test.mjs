// AI_DELEGATED_DOMAIN_DECISION: the delegated decision kind validates (a)-(f) and is inactive unless the record and its pin are on
// the trusted base (origin/main). Every record built here exists only in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONTRACTS, DECISION_SPEC, DK, D1_PROFILE_PIN } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { resolveDomainContractAuthority, activeDecisions, trustedBaseProblems, ADOPTION_PINS_PATH, TRUSTED_ADOPTION_RECORD_SHA256 } from '../src/knowledge/semantics/domainContracts/authority.js';
import { adoptionPathFor } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    delegatedRecordProblems, delegatedPathFor, DELEGATION_INSTRUCTIONS, DELEGATED_SCHEMA, DELEGATED_KIND, DELEGATED_KEYS,
} from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readRepo = (p) => readFileSync(join(root, p), 'utf8');
const NOW = Date.parse('2026-11-09T12:00:00.000Z');
const D1D6 = CONTRACTS.find((c) => c.id === 'MDC-D1-D6/1');
const D8 = CONTRACTS.find((c) => c.id === 'MDC-D8/1');
const REG = DELEGATION_INSTRUCTIONS[0];
const PRIMARY = 'docs/x/primary.md', ADVERSARIAL = 'docs/x/adversarial.md';
const FILES = { [PRIMARY]: 'primary analysis\n', [ADVERSARIAL]: 'adversarial review\n' };

const recordOf = (over = {}) => ({
    id: 'M3-D1-D6.ai-delegated', schema: DELEGATED_SCHEMA, decisionKind: DELEGATED_KIND, status: 'DELEGATED_DECISION_RECORDED',
    decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D1D6.decisionId, reviewedContract: D1D6.docPath },
    statementsSelected: ['S1', 'S2', 'S4'],
    scope: { decisionKeys: [DK.D1, DK.DN_COMBINED], leftUnresolved: ['Q-BR-01a overlay'] },
    delegation: { instructionId: REG.id, date: REG.date, channel: REG.channel, ownerLogin: REG.ownerLogin, verbatim: REG.verbatim, signature: null },
    analyses: {
        primary: { role: 'PRIMARY_ANALYSIS', agentId: 'a8687825c973c9fd4', model: 'claude-opus', path: PRIMARY, sha256: sha(FILES[PRIMARY]) },
        adversarial: { role: 'INDEPENDENT_ADVERSARIAL_REVIEW', agentId: 'a25a980a4da3ea07d', model: 'claude-opus', path: ADVERSARIAL, sha256: sha(FILES[ADVERSARIAL]) },
    },
    leadSelection: { by: 'Lead', option: 'D1-B', rationale: 'evidence' },
    profileApproval: { profileId: D1_PROFILE_PIN.profileId, version: D1_PROFILE_PIN.profileVersion, contentSha256: D1_PROFILE_PIN.profileContentSha256, covers: [D1_PROFILE_PIN.foldInferenceId] },
    reviewedCommit: 'd'.repeat(40), recordedAt: '2026-11-09T00:00:00.000Z', effectiveness: 'ONLY_AFTER_OWNER_MERGE_TO_MAIN', ...over,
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
        [{ analyses: { ...recordOf().analyses, adversarial: { ...recordOf().analyses.primary, role: 'INDEPENDENT_ADVERSARIAL_REVIEW' } } }, ['DELEGATED_REVIEW_NOT_INDEPENDENT']],
        [{ analyses: { ...recordOf().analyses, primary: { ...recordOf().analyses.primary, sha256: 'e'.repeat(64) } } }, ['DELEGATED_ANALYSIS_DIGEST']],
        [{ analyses: { ...recordOf().analyses, primary: { ...recordOf().analyses.primary, agentId: 'human-reviewer' } } }, ['DELEGATED_ANALYSIS_INVALID']],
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

test('the registered delegation is the Owner instruction quoted verbatim (2026-11-09, chat channel) and no other', () => {
    assert.equal(DELEGATION_INSTRUCTIONS.length, 1);
    assert.equal(REG.date, '2026-11-09');
    assert.equal(REG.channel, 'chat with Claude Code session');
    assert.match(REG.verbatim, /^Complete the QA and coverage work autonomously\. .* do not repeatedly ask me for approval\.$/);
    assert.ok(!/ADOPT|D1-B|W2/.test(REG.verbatim), 'the delegation names no profile or statement set');
});
