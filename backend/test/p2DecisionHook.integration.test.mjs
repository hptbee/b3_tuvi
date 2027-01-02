// MDC-P2SETS/1 (P2-DFR/1) and the P2 palace decision hook. The M3 spec M3-DFR/1 is unchanged; P2 keys are inactive on this branch and
// activate only from a trusted base (origin/main) that carries the record and its pin. Every record built here exists only in memory or in
// an isolated synthetic Git fixture.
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
import { createD1Hook } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { simulatedApprovedProfiles } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { loadM3Units } from '../src/knowledge/semantics/domainContracts/m3Units.js';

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
    // D-1 is Menh-scoped: the record leaves "DK.D1 extension to P2 palace units" UNRESOLVED, so it is not P2-reachable. Palace brightness has
    // its own keys (MDC-P2BR/1, owner decision OD-D1D6-P2-01; p2PalaceBrightness.test.mjs).
    assert.deepEqual(P2_REACHABLE_DECISION_KEYS, [DK.L10, ...P2_KEYS, DK.P2_BR, DK.P2_BR_DN].sort());
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.D1), false);
    assert.ok(P2_KEYS.every((k) => ALL_DECISION_KEYS.includes(k)));
    // JI needs KIAN, SHA needs SISHA (closure)
    assert.deepEqual([...closeDecisions([DK.P2_JI])], []);
    assert.deepEqual([...closeDecisions([DK.P2_SHA])], []);
    assert.deepEqual([...closeDecisions([DK.P2_JI, DK.P2_KIAN])].sort(), [DK.P2_JI, DK.P2_KIAN].sort());
});

test('this branch: the real records at the pinned accepted base keep D8-REG and D8A-SOLO active and no P2 key active', () => {
    const base = /V3_DOMAIN_AUTHORITY_BASE='([a-f0-9]{40})'/.exec(readRepo('backend/src/knowledge/v3Release/v3Runtime.js'))[1];
    assert.equal(base, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
    const loaded = loadDomainContractAuthority(root, NOW, { trustedBase: makeTrustedBase({ repoRoot: root, revision: base }) });
    const active = activeDecisions(loaded.capability);
    assert.deepEqual([...active].sort(), [DK.D8A, DK.D8_REG].sort());
    assert.equal(loaded.report.contracts['MDC-D8/1'].adopted, true);
    assert.equal(loaded.report.contracts['MDC-D8A/1'].adopted, true);
    assert.equal(loaded.report.contracts[P2.id].adopted, false);
    // The P2-SETS AI_DELEGATED record and its pin exist on this branch but not on the accepted base: closed, never active.
    const codes = loaded.report.contracts[P2.id].problems.map((p) => p.code);
    assert.ok(codes.includes('ADOPTION_NOT_ON_TRUSTED_BASE') && codes.includes('ADOPTION_PIN_NOT_ON_TRUSTED_BASE'), codes.join(','));
    for (const k of P2_REACHABLE_DECISION_KEYS) assert.equal(active.has(k), false, k);
});

test('registered palace units wait only in pending decision packets (decisions-2, batch E-H/G1/G2/G3/BR1/WHB, CM2, and NOD), each on P2-reachable keys; every other packet waits on none', () => {
    const pins = JSON.parse(readRepo('backend/src/knowledge/semantics/interpretationV3/palace-registry-pins.v1.json'));
    let n = 0; const waiting = [];
    for (const f of pins.families) for (const u of JSON.parse(readRepo(f.packetRef)).units) {
        const keys = palacePendingDecisions(u); n++;
        if (keys.length) {
            assert.match(f.packetRef, /-units-d2[/]|v3-p2-batch-[efgh]-units[/]|v3-p2-tat-ach-units-g1[/]|v3-p2-wave-g2-br-successor[/]|v3-p2-batch-(?:g3-br|br1)-units-r2[/]|v3-p2-wave-h-br-units[/]|v3-p2-tu-tuc-cu-mon-successor[/]|nod-wave-units[/]/, u.unitId);
            assert.ok(keys.every((k) => P2_REACHABLE_DECISION_KEYS.includes(k)), `${u.unitId}: unexpected decision key ${keys.join(',')}`);
            waiting.push(u.unitId);
        }
    }
    assert.ok(n > 0);
    assert.equal(waiting.length, 88);
});

test('palacePendingDecisions: only READY_PENDING_DECISION with known, unique P2-reachable keys; everything else fails closed', () => {
    assert.deepEqual(palacePendingDecisions({ encodeStatus: 'READY', blockers: [] }), []);
    assert.deepEqual(palacePendingDecisions({ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_SISHA, DK.L10] }), [DK.L10, DK.P2_SISHA].sort());
    const bad = [
        [{ encodeStatus: 'READY', blockers: [DK.P2_SISHA] }, 'PALACE_BLOCKERS_NOT_EXECUTABLE'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_SISHA, DK.P2_SISHA] }, 'PALACE_DECISION_BLOCKER_INVALID'],
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.D8_REG] }, 'PALACE_DECISION_BLOCKER_INVALID'], // an M3-only key never reaches P2
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.D1] }, 'PALACE_DECISION_BLOCKER_INVALID'], // D-1 is not extended to palace units
        [{ encodeStatus: 'READY_PENDING_DECISION', blockers: [DK.P2_SISHA, DK.D1] }, 'PALACE_DECISION_BLOCKER_INVALID'],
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

test('p2PendingOutcome: chart guards, an unused L-10 key and a decisive convention never yield a served positive', () => {
    const keys = [DK.P2_SISHA];
    const cal = p2PendingOutcome(infoOf(keys), ctxOf(keys, { calendarCertainty: 'BOUNDARY_UNCERTAIN' }), { baseline: null, overlay: () => row('APPLIES', keys) });
    assert.equal(cal.result, 'UNRESOLVED');
    assert.ok(cal.domainContracts.reasons.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'));
    const inv = p2PendingOutcome(infoOf(keys, { op: 'host_stars', target: 'tat_ach', mode: 'exact', stars: ['liem_trinh'] }), ctxOf(keys, { inventory: { complete: false } }),
        { baseline: null, overlay: () => row('APPLIES', keys) });
    assert.ok(inv.domainContracts.reasons.includes('HOST_STARS_INVENTORY_INCOMPLETE'));
    for (const k of [DK.L10]) {
        const r = p2PendingOutcome(infoOf([k]), ctxOf([k]), { baseline: null, overlay: () => row('APPLIES', [k]) });
        assert.equal(r.result, 'UNRESOLVED', k);
        assert.ok(r.domainContracts.reasons.includes(`P2_DECISION_NOT_USED:${k}`), k);
    }
    // a decisive convention stays on the row: the runtime serves only a convention-free lift (servedUnderDecision)
    const conv = p2PendingOutcome(infoOf(keys), ctxOf(keys), { baseline: null, overlay: () => row('APPLIES_UNDER_CONVENTION', keys, { conventions: ['EX-1'] }) });
    assert.deepEqual(conv.conventions, ['EX-1']);
});

test('record scope gate: a palace unit listing D-1 is never lifted, even with D-1 and DN-COMBINED active and a positive overlay', () => {
    const bright = { op: 'and', items: [{ op: 'star_present', target: 'phu_the', starId: 'thai_duong' }, { op: 'brightness', target: 'phu_the', star: 'thai_duong', grades: ['M'] }] };
    for (const keys of [[DK.D1], [DK.D1, DK.P2_SISHA]]) {
        const allActive = [DK.D1, DK.DN_COMBINED, ...keys];
        const r = p2PendingOutcome(infoOf(keys, bright), ctxOf(allActive, { d1Hook: () => ({ status: 'MATCH', detail: {} }) }),
            { baseline: () => baselineRow(keys), overlay: () => assert.fail('D-1 never reaches a palace overlay') });
        assert.equal(r.result, 'UNRESOLVED', keys.join(','));
        assert.equal(r.domainContracts.lifted, false);
        assert.ok(r.domainContracts.reasons.includes('PALACE_BRIGHTNESS_NOT_DECIDED'), r.domainContracts.reasons.join(','));
        assert.deepEqual(r.domainContracts.details.p2Pending, [...keys].sort());
        assert.deepEqual(r.domainContracts.decisions, []); // nothing was applied
        // D-1 inactive: still never lifted, and the inactive key is named
        const off = p2PendingOutcome(infoOf(keys, bright), ctxOf([]), { baseline: () => baselineRow(keys), overlay: () => assert.fail('no overlay') });
        assert.equal(off.result, 'UNRESOLVED');
        assert.ok(off.domainContracts.reasons.includes(`P2_DECISION_NOT_ACTIVE:${DK.D1}`));
    }
});

test('record scope gate: the D-1 hook decides only Menh-targeted leaves; a palace Thai Duong leaf is DN_GRADE_OPEN even with DN-COMBINED', () => {
    const hook = createD1Hook({ profiles: simulatedApprovedProfiles(true), dnCombined: true });
    const env = (target, star, branch, hour) => ({ normalized: { palaces: [{ functionId: target, branchId: branch, stars: [{ starId: star }] }] }, chartRef: { hourBranch: hour }, inputMissing: false });
    // Menh witness: hour 子, Menh Ty, Thai Duong 陷 leaf => MATCH under DN-AGREE/1 + COMBINED (unchanged)
    assert.equal(hook({ op: 'brightness', target: 'menh', star: 'thai_duong', grades: ['H'] }, 'condition', '$', env('menh', 'thai_duong', 1, 1)).status, 'MATCH');
    // the same chart cell in a palace: never decided
    for (const target of ['phu_the', 'phuc_duc', 'tai_bach', 'quan_loc']) {
        const td = hook({ op: 'brightness', target, star: 'thai_duong', grades: ['H'] }, 'condition', '$', env(target, 'thai_duong', 1, 1));
        assert.equal(td.status, 'UNRESOLVED', target);
        assert.deepEqual(td.detail.reasons, ['DN_GRADE_OPEN'], target);
        const other = hook({ op: 'brightness', target, star: 'tu_vi', grades: ['V'] }, 'condition', '$', env(target, 'tu_vi', 3, 1));
        assert.equal(other.status, 'UNRESOLVED', target);
        assert.deepEqual(other.detail.reasons, ['PALACE_BRIGHTNESS_NOT_DECIDED'], target);
    }
    // Menh tu_vi 旺 at 寅 stays determinate (unchanged)
    assert.notEqual(hook({ op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['V'] }, 'condition', '$', env('menh', 'tu_vi', 3, 1)).status, 'UNRESOLVED');
});

test('record scope gate leaves Menh unchanged: every M3 unit brightness leaf targets menh', () => {
    const leaves = [];
    const walk = (t) => { if (!t || typeof t !== 'object') return; if (t.op === 'brightness') leaves.push(t); Object.values(t).forEach(walk); };
    for (const [, v] of loadM3Units().units) walk(v);
    assert.ok(leaves.length > 1000, `${leaves.length}`);
    assert.deepEqual([...new Set(leaves.map((l) => l.target))], ['menh']);
});

test('record scope gate: an L-10 palace unit with a brightness leaf never receives the D-1 hook', () => {
    const keys = [DK.L10];
    const cond = { op: 'and', items: [{ op: 'brightness', target: 'tai_bach', star: 'thien_tuong', grades: ['M'] }, { op: 'tu_hoa', target: 'tai_bach', hoa: 'loc' }] };
    const hooks = [];
    p2PendingOutcome(infoOf(keys, cond), ctxOf([DK.D1, DK.DN_COMBINED, DK.L10], { d1Hook: () => ({ status: 'MATCH', detail: {} }) }),
        { baseline: () => baselineRow(keys), overlay: (h) => { hooks.push(h); return row('UNRESOLVED', null); } });
    assert.ok(hooks.length > 0);
    for (const h of hooks) if (h) assert.equal(h({ op: 'brightness', target: 'tai_bach', star: 'thien_tuong', grades: ['M'] }, 'condition', '/c', { normalized: { palaces: [] } }), undefined);
});

// ---- simulated merge to main: the real trusted-base adapter on an isolated synthetic Git history --------------------------------------
const DECISION_NOW = Date.parse('2026-12-31T12:00:00.000Z');
const REG = DELEGATION_INSTRUCTIONS.find(x => x.id === 'OWNER-DELEGATION-2026-12-31');
const PRIMARY = 'docs/x/p2-primary.md', ADVERSARIAL = 'docs/x/p2-adversarial.md';
const FILES = { [PRIMARY]: 'B3-DOMAIN/1 PRIMARY_ANALYSIS a1111111111111111 gemini-4-carbon-high google\nP2 primary analysis\n', [ADVERSARIAL]: 'B3-DOMAIN/1 INDEPENDENT_ADVERSARIAL_REVIEW a2222222222222222 gemini-4-carbon-high google\nP2 adversarial review\n' };
const p2Record = (reviewedCommit, statements, keys) => ({
    id: 'P2-SETS.ai-delegated', schema: DELEGATED_SCHEMA, decisionKind: DELEGATED_KIND, status: 'DELEGATED_DECISION_RECORDED',
    decisionRef: { spec: P2_DECISION_SPEC.path, specSha256: P2_DECISION_SPEC.sha256, decisionId: P2.decisionId, reviewedContract: P2.docPath },
    statementsSelected: statements, scope: { decisionKeys: keys, leftUnresolved: ['GUI'] },
    delegation: { instructionId: REG.id, date: REG.date, channel: REG.channel, ownerLogin: REG.ownerLogin, verbatim: REG.verbatim, signature: null },
    analyses: {
        primary: { role: 'PRIMARY_ANALYSIS', agentId: 'a1111111111111111', model: 'gemini-4-carbon-high', provider: 'google', path: PRIMARY, sha256: sha(FILES[PRIMARY]) },
        adversarial: { role: 'INDEPENDENT_ADVERSARIAL_REVIEW', agentId: 'a2222222222222222', model: 'gemini-4-carbon-high', provider: 'google', path: ADVERSARIAL, sha256: sha(FILES[ADVERSARIAL]) },
    },
    leadSelection: { by: 'Lead', option: 'RECOMMENDED_DECISIONS', rationale: 'synthetic fixture' },
    profileApproval: null, reviewedCommit, recordedAt: '2026-12-31T02:00:00.000Z', effectiveness: 'ONLY_AFTER_OWNER_MERGE_TO_MAIN',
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
        .loadDomainContractAuthority(dir, DECISION_NOW, { trustedBase: makeTrustedBase({ repoRoot: dir, revision }) });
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
    const ctx = (text) => ({ readText: (p) => FILES[p] ?? null, docText: readRepo(P2.docPath), specText: readRepo(P2_DECISION_SPEC.path), now: DECISION_NOW, trusted: [sha(text)] });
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
