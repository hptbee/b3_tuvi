// MDC-P2SETS/1 (P2-DFR/1) and the P2 palace decision hook. The M3 spec M3-DFR/1 is unchanged.
// The accepted #438 main pin activates the nine P2 keys; the older D-8 pin does not.
// Synthetic isolated Git fixtures below still verify source and adoption gates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
    CONTRACTS, DECISION_SPEC, P2_DECISION_SPEC, P2_STATEMENT_IDS, P2_REACHABLE_DECISION_KEYS, DK, ALL_DECISION_KEYS, specOf, closeDecisions,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH, activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { delegatedPathFor, DELEGATION_INSTRUCTIONS, DELEGATED_SCHEMA, DELEGATED_KIND } from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { palacePendingDecisions } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { p2PendingOutcome } from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(lf(s), 'utf8').digest('hex');
const readRepo = (p) => readFileSync(join(root, p), 'utf8');
const NOW = Date.parse('2026-11-09T12:00:00.000Z');
const P2 = CONTRACTS.find((c) => c.id === 'MDC-P2SETS/1');
const P2_KEYS = P2.decisions.map((d) => `MDC-P2SETS/1#${d.id}`).sort();
const M3_IDS = ['MDC-D8/1', 'MDC-D1-D6/1', 'MDC-D3/1', 'MDC-D8A/1'];

test('additive spec: M3-DFR/1 keeps its pinned sha (077a0803...) and P2-DFR/1 is a separate, pinned spec', () => {
    assert.equal(DECISION_SPEC.sha256, '077a0803c68204d426d4b4e78f1c922abd8ab86deb1483cea443c9cba107b67a');
    assert.equal(DECISION_SPEC.path, 'docs/planning/m3-domain-decisions.v1.json');
    assert.equal(sha(readRepo(DECISION_SPEC.path)), DECISION_SPEC.sha256);
    for (const id of M3_IDS) assert.equal(specOf(CONTRACTS.find((c) => c.id === id)), DECISION_SPEC, id);
    assert.equal(specOf(P2), P2_DECISION_SPEC);
    assert.notEqual(P2_DECISION_SPEC.path, DECISION_SPEC.path);
    assert.equal(sha(readRepo(P2_DECISION_SPEC.path)), P2_DECISION_SPEC.sha256);
    assert.equal(sha(readRepo(P2.docPath)), P2.docSha256);
    const spec = JSON.parse(readRepo(P2_DECISION_SPEC.path));
    assert.equal(spec.id, P2_DECISION_SPEC.id);
    assert.equal(sha(readRepo(spec.recommendations.path)), spec.recommendations.sha256);
    // statements S1..S9 map one to one onto the nine decision keys, exactly as the spec lists them
    const rows = spec.decisions[0].statements;
    assert.deepEqual(rows.map((r) => r.id), [...P2_STATEMENT_IDS]);
    assert.deepEqual(P2.decisions.map((d) => [d.statements, d.id, d.requires]), rows.map((r) => [[r.id], r.decision, r.requires]));
    assert.deepEqual(P2_KEYS, [DK.P2_HAO, DK.P2_J2_604, DK.P2_JI, DK.P2_KIAN, DK.P2_KONG, DK.P2_RECIPROCAL, DK.P2_SHA, DK.P2_SISHA, DK.P2_XIANGSHENG_ZHI].sort());
    assert.deepEqual(P2_REACHABLE_DECISION_KEYS, [DK.D1, DK.L10, ...P2_KEYS].sort());
    assert.ok(P2_KEYS.every((k) => ALL_DECISION_KEYS.includes(k)));
    // JI needs KIAN, SHA needs SISHA (closure)
    assert.deepEqual([...closeDecisions([DK.P2_JI])], []);
    assert.deepEqual([...closeDecisions([DK.P2_SHA])], []);
    assert.deepEqual([...closeDecisions([DK.P2_JI, DK.P2_KIAN])].sort(), [DK.P2_JI, DK.P2_KIAN].sort());
});

test('accepted #438 main pin carries the pinned D8, D1, D3 and all nine P2-SETS keys; prior pin does not', () => {
    const base = /V3_DOMAIN_AUTHORITY_BASE='([a-f0-9]{40})'/.exec(readRepo('backend/src/knowledge/v3Release/v3Runtime.js'))[1];
    assert.equal(base, '5bd73fd9deff2c33ec8e1e59680786f94ed4c44d');
    const loaded = loadDomainContractAuthority(root, NOW, {trustedBase: makeTrustedBase({repoRoot: root, revision: base})});
    const active = activeDecisions(loaded.capability);
    for (const key of [DK.D8A, DK.D8_REG, DK.D1, DK.DN_COMBINED, DK.L10, ...P2_KEYS]) {
        assert.ok(active.has(key), key + ' must be active at the accepted base');
    }
    for (const contract of ['MDC-D8/1','MDC-D8A/1','MDC-D1-D6/1','MDC-D3/1',P2.id]) {
        assert.equal(loaded.report.contracts[contract].adopted, true, contract);
    }
    const prior = loadDomainContractAuthority(root, NOW, {
        trustedBase: makeTrustedBase({repoRoot: root, revision: '57eee2073cd44fc8c19cfb8aad15f92f2804af3f'})
    });
    assert.deepEqual([...activeDecisions(prior.capability)].sort(), [DK.D8A, DK.D8_REG].sort());
    assert.equal(prior.report.contracts[P2.id].adopted, false);
    for (const key of P2_REACHABLE_DECISION_KEYS) assert.equal(activeDecisions(prior.capability).has(key), false, key);
});

test('registered palace units wait only in the decisions-2 (*-d2) packets, each on P2-reachable keys; every other packet waits on none', () => {
    const pins = JSON.parse(readRepo('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json'));
    let n = 0; const waiting = [];
    for (const f of pins.families) for (const u of JSON.parse(readRepo(f.packetRef)).units) {
        const keys = palacePendingDecisions(u); n++;
        if (keys.length) { assert.match(f.packetRef, /-units-d2[/]/, u.unitId); waiting.push(u.unitId); }
    }
    assert.ok(n > 0);
    assert.equal(waiting.length, 11); // 10 in release cohorts; P2:thai_duong:phuc_duc:2 registered but not in a cohort
});

test('palacePendingDecisions: only READY_PENDING_DECISION with known, unique P2-reachable keys; everything else fails closed', () => {
    assert.deepEqual(palacePendingDecisions({ encodeStatus: 'READY', blockers: [] }), []);
    assert.deepEqual(palacePendingDecisions({ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_SISHA, DK.D1] }), [DK.D1, DK.P2_SISHA].sort());
    const bad = [
        [{ encodeStatus: 'READY', blockers: [DK.P2_SISHA] }, 'PALACE_BLOCKERS_NOT_EXECUTABLE'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_SISHA, DK.P2_SISHA] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.D8_REG] }, 'PALACE_DECISION_BLOCKER_INVALID'], // an M3-only key never reaches P2
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: ['P2-SISHA'] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: ['MDC-P2SETS/1#P2-GUI'] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION' }, 'PALACE_BLOCKERS_INVALID'],
    ];
    for (const [raw, code] of bad) assert.throws(() => palacePendingDecisions(raw), new RegExp(code), JSON.stringify(raw));
});

// ---- p2PendingOutcome: the gate decision over injected evaluations ------------------------------------------------------------------
const PENDING = (keys) => ({ code: `P2_DECISION_PENDING:${keys.join(',')}`, path: '/provenance/blockers' });
const row = (result, keys, extra = {}) => ({ unitId: 'P2:x:y:1', result, conventions: [], errors: [], determiningNodes: [], unresolved: [], maskedUnresolved: [],
    domainOverlay: { interpretationAllowed: false, downgradeWouldApply: true, wave: 5, encodeStatus: 'READY_PENDING_DECISION', authorityError: keys ? PENDING(keys) : null }, ...extra });
const infoOf = (keys, condition = { op: 'star_in_palace', star: 'kinh_duong', target: 'tat_ach' }) =>
    ({ unit: { condition, exclusion: null, statement: { clause: '加殺' } }, pendingDecisions: keys, hoaLexicalAlternative: false });
const ctxOf = (active, over = {}) => ({ active: new Set(active), mode: 'OWNER_ADOPTION', calendarCertainty: 'COMPUTED', inventory: { complete: true },
    castingProblem: () => null, d1Hook: null, natalStem: 0, ...over });
const baselineRow = (keys) => ({ ...row('UNRESOLVED', null), domainOverlay: undefined, errors: [PENDING(keys)] });

test('p2PendingOutcome: a missing key keeps the default (UNRESOLVED) evaluation; all keys active lifts a positive by exactly those keys', () => {
    const keys = [DK.P2_SISHA];
    const closed = p2PendingOutcome(infoOf(keys), ctxOf([DK.D8_REG]), { baseline: () => baselineRow(keys), overlay: () => assert.fail('no overlay when a key is missing') });
    assert.equal(closed.result, 'UNRESOLVED');
    assert.deepEqual(closed.domainContracts.reasons, [`P2_DECISION_NOT_ACTIVE:${DK.P2_SISHA}`]);
    assert.equal(closed.domainContracts.lifted, false);
    const open = p2PendingOutcome(infoOf(keys), ctxOf([DK.P2_SISHA]), { baseline: () => assert.fail('no baseline'), overlay: () => row('APPLIES', keys) });
    assert.equal(open.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(open.domainContracts.lifted, true);
    assert.deepEqual(open.domainContracts.decisions, [DK.P2_SISHA]);
    assert.deepEqual(open.domainContracts.contracts, ['MDC-P2SETS/1']);
    assert.deepEqual(open.domainContracts.decisionIds, ['P2-DFR-SETS/1']);
    assert.equal(open.domainOverlay, undefined);
    // a negative is restored, never invented; UNRESOLVED / CONTESTED stay as they are
    assert.equal(p2PendingOutcome(infoOf(keys), ctxOf(keys), { baseline: null, overlay: () => row('DOES_NOT_APPLY', keys) }).result, 'DOES_NOT_APPLY');
    for (const r of ['UNRESOLVED', 'CONTESTED', 'NOT_EVALUABLE']) assert.equal(p2PendingOutcome(infoOf(keys), ctxOf(keys), { baseline: null, overlay: () => row(r, null) }).result, r);
    // two keys: both must be active
    const two = [DK.P2_KIAN, DK.P2_SISHA];
    assert.equal(p2PendingOutcome(infoOf(two), ctxOf([DK.P2_SISHA]), { baseline: () => baselineRow(two), overlay: null }).result, 'UNRESOLVED');
    assert.deepEqual(p2PendingOutcome(infoOf(two), ctxOf(two), { baseline: null, overlay: () => row('APPLIES', two) }).domainContracts.decisions, two);
});

test('p2PendingOutcome: chart guards, unused D-1 / L-10 keys and a decisive convention never yield a served positive', () => {
    const keys = [DK.P2_SISHA];
    const cal = p2PendingOutcome(infoOf(keys), ctxOf(keys, { calendarCertainty: 'BOUNDARY_UNCERTAIN' }), { baseline: null, overlay: () => row('APPLIES', keys) });
    assert.equal(cal.result, 'UNRESOLVED');
    assert.ok(cal.domainContracts.reasons.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'));
    const inv = p2PendingOutcome(infoOf(keys, { op: 'host_stars', target: 'tat_ach', mode: 'exact', stars: ['liem_trinh'] }), ctxOf(keys, { inventory: { complete: false } }),
        { baseline: null, overlay: () => row('APPLIES', keys) });
    assert.ok(inv.domainContracts.reasons.includes('HOST_STARS_INVENTORY_INCOMPLETE'));
    for (const k of [DK.D1, DK.L10]) {
        const r = p2PendingOutcome(infoOf([k]), ctxOf([k]), { baseline: null, overlay: () => row('APPLIES', [k]) });
        assert.equal(r.result, 'UNRESOLVED', k);
        assert.ok(r.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${k}`), k);
    }
    // a decisive convention stays on the row: the runtime serves only a convention-free lift (servedUnderDecision)
    const conv = p2PendingOutcome(infoOf(keys), ctxOf(keys), { baseline: null, overlay: () => row('APPLIES_UNDER_CONVENTION', keys, { conventions: ['EX-1'] }) });
    assert.deepEqual(conv.conventions, ['EX-1']);
});

// ---- simulated merge to main: the real trusted-base adapter on an isolated synthetic Git history --------------------------------------
const REG = DELEGATION_INSTRUCTIONS[0];
const PRIMARY = 'docs/x/p2-primary.md', ADVERSARIAL = 'docs/x/p2-adversarial.md';
const FILES = { [PRIMARY]: 'P2 primary analysis\n', [ADVERSARIAL]: 'P2 adversarial review\n' };
const p2Record = (reviewedCommit, statements, keys) => ({
    id: 'P2-SETS.ai-delegated', schema: DELEGATED_SCHEMA, decisionKind: DELEGATED_KIND, status: 'DELEGATED_DECISION_RECORDED',
    decisionRef: { spec: P2_DECISION_SPEC.path, specSha256: P2_DECISION_SPEC.sha256, decisionId: P2.decisionId, reviewedContract: P2.docPath },
    statementsSelected: statements, scope: { decisionKeys: keys, leftUnresolved: ['GUI'] },
    delegation: { instructionId: REG.id, date: REG.date, channel: REG.channel, ownerLogin: REG.ownerLogin, verbatim: REG.verbatim, signature: null },
    analyses: {
        primary: { role: 'PRIMARY_ANALYSIS', agentId: 'a1111111111111111', model: 'claude-opus', path: PRIMARY, sha256: sha(FILES[PRIMARY]) },
        adversarial: { role: 'INDEPENDENT_ADVERSARIAL_REVIEW', agentId: 'a2222222222222222', model: 'claude-opus', path: ADVERSARIAL, sha256: sha(FILES[ADVERSARIAL]) },
    },
    leadSelection: { by: 'Lead', option: 'RECOMMENDED_DECISIONS', rationale: 'synthetic fixture' },
    profileApproval: null, reviewedCommit, recordedAt: '2026-11-09T00:00:00.000Z', effectiveness: 'ONLY_AFTER_OWNER_MERGE_TO_MAIN',
});

function fixture(t, statements, keys) {
    const dir = mkdtempSync(join(tmpdir(), 'b3-p2-decision-fixture-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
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
    const text = `${JSON.stringify(p2Record(reviewed, statements, keys), null, 2)}\n`;
    put(delegatedPathFor(P2.id), text); put(ADOPTION_PINS_PATH, JSON.stringify([sha(text)]));
    const branchHead = commit(); // feature-branch commit, NOT on origin/main
    const load = async (revision) => (await import(pathToFileURL(join(dir, 'backend/src/knowledge/semantics/domainContracts/loadAuthority.js'))))
        .loadDomainContractAuthority(dir, NOW, { trustedBase: makeTrustedBase({ repoRoot: dir, revision }) });
    return { git, reviewed, branchHead, load };
}

test('simulated merge to main: a delegated MDC-P2SETS/1 record is inactive on a branch and activates exactly its nine keys on origin/main', async (t) => {
    const f = fixture(t, [...P2_STATEMENT_IDS], P2_KEYS);
    const before = await f.load(f.reviewed);
    assert.equal(before.report.contracts[P2.id].adopted, false);
    assert.ok(before.report.contracts[P2.id].problems.some((p) => p.code === 'ADOPTION_NOT_ON_TRUSTED_BASE'));
    assert.deepEqual(before.report.decisions, []);
    f.git('update-ref', 'refs/remotes/origin/main', f.branchHead); // the Owner merged it into main
    const after = await f.load(f.branchHead);
    assert.deepEqual(after.report.contracts[P2.id].problems, []);
    assert.equal(after.report.contracts[P2.id].authorityKind, DELEGATED_KIND);
    assert.deepEqual(after.report.decisions, P2_KEYS);
    assert.deepEqual(after.report.delegatedDecisions, P2_KEYS);
    for (const id of M3_IDS) assert.equal(after.report.contracts[id].adopted, false, id);
});

test('simulated merge to main: JI without KIAN never activates; JI with KIAN activates exactly both', async (t) => {
    // S1 alone: JI requires KIAN, so no decision has its requirements and the scope cannot be satisfied
    const ji = fixture(t, ['S1'], [DK.P2_JI]);
    ji.git('update-ref', 'refs/remotes/origin/main', ji.branchHead);
    const r = await ji.load(ji.branchHead);
    assert.equal(r.report.contracts[P2.id].adopted, false);
    assert.ok(r.report.contracts[P2.id].problems.some((p) => p.code === 'DELEGATED_SCOPE_INVALID'));
    assert.deepEqual(r.report.decisions, []);
    // S1 + S7 activates JI and KIAN only
    const both = fixture(t, ['S1', 'S7'], [DK.P2_JI, DK.P2_KIAN].sort());
    both.git('update-ref', 'refs/remotes/origin/main', both.branchHead);
    assert.deepEqual((await both.load(both.branchHead)).report.decisions, [DK.P2_JI, DK.P2_KIAN].sort());
});

test('cross-contract: a P2 record naming the M3 spec, S5..S9 on an M3 contract, or an M3-spec record for P2 is refused', async () => {
    const { delegatedRecordProblems } = await import('../src/knowledge/semantics/domainContracts/delegatedDecision.js');
    const ctx = (text) => ({ readText: (p) => FILES[p] ?? null, docText: readRepo(P2.docPath), specText: readRepo(P2_DECISION_SPEC.path), now: NOW, trusted: [sha(text)] });
    const ok = JSON.stringify(p2Record('d'.repeat(40), ['S2'], [DK.P2_SISHA]));
    assert.deepEqual(delegatedRecordProblems(P2, ok, ctx(ok)).decisions, ['P2-SISHA']);
    const m3Spec = JSON.stringify({ ...p2Record('d'.repeat(40), ['S2'], [DK.P2_SISHA]), decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: P2.decisionId, reviewedContract: P2.docPath } });
    assert.deepEqual(delegatedRecordProblems(P2, m3Spec, ctx(m3Spec)).problems.map((p) => p.code), ['DELEGATED_MALFORMED']);
    const D8 = CONTRACTS.find((c) => c.id === 'MDC-D8/1');
    const s5 = JSON.stringify({ ...p2Record('d'.repeat(40), ['S5'], ['MDC-D8/1#X']), id: 'M3-D8.ai-delegated',
        decisionRef: { spec: DECISION_SPEC.path, specSha256: DECISION_SPEC.sha256, decisionId: D8.decisionId, reviewedContract: D8.docPath } });
    assert.deepEqual(delegatedRecordProblems(D8, s5, { ...ctx(s5), docText: readRepo(D8.docPath), specText: readRepo(DECISION_SPEC.path) }).problems.map((p) => p.code), ['DELEGATED_MALFORMED']);
    // the P2 spec text never satisfies an M3 contract
    const d8ok = JSON.stringify({ ...JSON.parse(s5), statementsSelected: ['S3'], scope: { decisionKeys: [DK.D8_L_AGREE], leftUnresolved: [] } });
    assert.ok(delegatedRecordProblems(D8, d8ok, { ...ctx(d8ok), docText: readRepo(D8.docPath), specText: readRepo(P2_DECISION_SPEC.path) }).problems.some((p) => p.code === 'DECISION_SPEC_CHANGED'));
});
