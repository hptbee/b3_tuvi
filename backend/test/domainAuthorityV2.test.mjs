// AUTHORITY_V2 lane (mechanism only). Isolated synthetic Git histories; no real v2 record, pin or owner decision is created.
// Covers the FORWARD_OPTIONS "Minimum decision and implementation acceptance" negative list. v1 controls live in
// domainAuthorityHistoryRegression.test.mjs and are re-asserted at the end against the real repository.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { CONTRACTS, adoptionPathFor, specOf } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH, inspectAuthority, activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { AUTHORITY_V2_MODE, V2_GENESIS_PATH, V2_GENESIS_SHA256, V2_PINS_PATH, inspectAuthorityV2, activeDecisionsV2, authorityModeV2, parseV2Genesis,
    resolveDomainContractAuthorityV2, v2AdoptionPathFor, v2DelegatedPathFor } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import adoptionPinsV2 from '../src/knowledge/semantics/domainContracts/adoptionPins.v2.json' with { type: 'json' };

const root = fileURLToPath(new URL('../../', import.meta.url));
const hash = s => createHash('sha256').update(s.replaceAll('\r\n', '\n')).digest('hex');
const NOW = Date.parse('2026-11-11T00:00:00Z');
const D3 = CONTRACTS.find(c => c.id === 'MDC-D3/1'), P2 = CONTRACTS.find(c => c.id === 'MDC-P2SETS/1'), D8 = CONTRACTS.find(c => c.id === 'MDC-D8/1');
const L10 = 'MDC-D3/1#L-10';
const GENESIS = readFileSync(join(root, V2_GENESIS_PATH), 'utf8');
const RETIRED_V1_D3 = 'f6ed211f13a1fa787e1f0ba5141440a7e843bdcb622f85fa16633fb1e071f0e2';

const recordFor = (contract, reviewed, statements, patch = {}) => JSON.stringify({ id: `${contract.adoptionName}.adoption`, schema: 'b3.owner-adoption/1', status: 'ADOPTED',
    decisionRef: { spec: specOf(contract).path, specSha256: specOf(contract).sha256, decisionId: contract.decisionId, reviewedContract: contract.docPath },
    decision: 'ADOPT', statementsAdopted: statements, owner: { kind: 'owner', login: 'hptbee' }, adoptedAt: '2026-11-01T00:00:00.000Z', reviewedCommit: reviewed,
    ownerStatement: { kind: 'github-issue', url: 'https://github.com/hptbee/b3_tuvi/issues/999999' }, answers: {}, ...patch }, null, 2) + '\n';

/** Synthetic repo: c0 contracts + genesis + empty v2 pins (genesis introduction), c1 a D3 L-10 v2 record pinned; origin/main = c1. */
function fixture(t, { withGenesis = true, statements = ['S1', 'S2', 'S4'] } = {}) {
    const dir = mkdtempSync(join(tmpdir(), 'b3-authority-v2-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
    const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
    const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text); };
    const del = p => rmSync(join(dir, p), { force: true });
    const commit = (msg = 'SYNTHETIC authority v2 test only') => { git('add', '-A'); git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', msg, '--allow-empty'); return git('rev-parse', 'HEAD'); };
    git('init', '-q', '-b', 'main');
    for (const c of CONTRACTS) { put(c.docPath, readFileSync(join(root, c.docPath), 'utf8')); put(specOf(c).path, readFileSync(join(root, specOf(c).path), 'utf8')); }
    put(ADOPTION_PINS_PATH, '[]\n');
    if (withGenesis) put(V2_GENESIS_PATH, GENESIS);
    put(V2_PINS_PATH, '[]\n');
    const genesisCommit = commit();
    const text = recordFor(D3, genesisCommit, statements), sha = hash(text);
    put(v2AdoptionPathFor(D3.id), text); put(V2_PINS_PATH, JSON.stringify([sha]) + '\n');
    const accepted = commit();
    const accept = (sha2 = git('rev-parse', 'HEAD')) => git('update-ref', 'refs/remotes/origin/main', sha2);
    accept(accepted);
    const v1 = () => loadDomainContractAuthority(dir, NOW).capability;
    const base = (revision = git('rev-parse', 'refs/remotes/origin/main'), more = {}) => makeTrustedBaseV2({ repoRoot: dir, revision, ...more });
    const load = (opts = {}) => loadDomainContractAuthorityV2(dir, NOW, { trustedBase: base(), v1Capability: v1(), ...opts });
    return { dir, git, put, del, commit, accept, genesisCommit, accepted, text, sha, base, load, v1 };
}
const codes = (r, id = D3.id) => r.report.contracts[id].problems.map(p => p.code);
const closed = (r) => { assert.equal(r.report.adopted, false); assert.deepEqual([...activeDecisionsV2(r.capability)], []); };

test('positive control: a pinned, accepted, immutable v2 record activates exactly its scoped decision in a distinguishable mode', t => {
    const f = fixture(t), r = f.load();
    assert.deepEqual(codes(r), []);
    assert.deepEqual(r.report.decisions, [L10]);
    assert.deepEqual([...activeDecisionsV2(r.capability)], [L10]);
    assert.equal(authorityModeV2(r.capability), AUTHORITY_V2_MODE);
    assert.equal(inspectAuthorityV2(r.capability).genesisSha256, V2_GENESIS_SHA256);
    assert.equal(f.base().genesisIntroduction(), f.genesisCommit);
    // Lanes never cross: the v1 helpers do not recognise a v2 capability and vice versa.
    assert.equal(inspectAuthority(r.capability), null); assert.deepEqual([...activeDecisions(r.capability)], []);
    assert.equal(inspectAuthorityV2(f.v1()), null); assert.deepEqual([...activeDecisionsV2({ kind: 'b3-domain-contract-authority-v2' })], []);
});

test('canonical v2 lane ships exactly the three genesis-scope delegated records and their pins; genesis parses only with its pinned bytes', () => {
    const shipped = ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1'].map(id => hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    // + the one-off MDC-P2BR/1 (OD-D1D6-P2-02, scope-001), MDC-SUPCTX/1 (OD-SUPCTX-W7-01, scope-002), Tier-1 (OD-SUP-TIER1-01, scope-003) owner records,
    // and Scope-004 Carbon High AI-delegated records (OD-DOM-CLUSTERS-94-01 / OD-DEL-CARBON-ULTIMATE-01), appended in order.
    shipped.push(hash(readFileSync(join(root, v2AdoptionPathFor('MDC-P2BR/1')), 'utf8')));
    shipped.push(hash(readFileSync(join(root, v2AdoptionPathFor('MDC-SUPCTX/1')), 'utf8')));
    shipped.push(hash(readFileSync(join(root, v2AdoptionPathFor('MDC-SUPBR/1')), 'utf8')));
    shipped.push(hash(readFileSync(join(root, v2AdoptionPathFor('MDC-SUPSET/1')), 'utf8')));
    shipped.push(hash(readFileSync(join(root, v2AdoptionPathFor('MDC-SUPGRP/1')), 'utf8')));
    const scope004Delegated = ['MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1'];
    for (const id of scope004Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    const scope005Delegated = ['MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1'];
    for (const id of scope005Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    const scope006Delegated = ['MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1'];
    for (const id of scope006Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    const scope007Delegated = ['MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1'];
    for (const id of scope007Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    const scope008Delegated = ['MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1'];
    for (const id of scope008Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    const scope009Delegated = ['MDC-SCOPE009-FORM/1', 'MDC-LEVELC-MAJOR/2', 'MDC-MENH-RULE-E-NONNET/1', 'MDC-P2BR-DN-EXT/1', 'MDC-CT13-06-J1-SUP/1'];
    for (const id of scope009Delegated) shipped.push(hash(readFileSync(join(root, v2DelegatedPathFor(id)), 'utf8')));
    assert.deepEqual(adoptionPinsV2, shipped);
    assert.equal(hash(GENESIS), V2_GENESIS_SHA256);
    const g = parseV2Genesis(GENESIS);
    assert.deepEqual(g.contracts.map(c => c.contractId), ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1']);
    assert.equal(g.retiredV1Edges[0].classification, 'INVALID_RETAINED');
    assert.equal(g.historicalRetiredV1RecordSha256.activeInV2, false);
    assert.equal(parseV2Genesis(GENESIS.replace('"COment B"', '"Comment B"')), null);
    assert.equal(parseV2Genesis(GENESIS.replaceAll('\n', '\r\n')) !== null, true, 'LF-normalised digest');
    const ownerAdopted = new Set(['MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1']);
    const delegatedAdopted = new Set(['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1', ...scope004Delegated, ...scope005Delegated, ...scope006Delegated, ...scope007Delegated, ...scope008Delegated, ...scope009Delegated]);
    for (const c of CONTRACTS) for (const p of [...(ownerAdopted.has(c.id) ? [] : [v2AdoptionPathFor(c.id)]), ...(delegatedAdopted.has(c.id) ? [] : [v2DelegatedPathFor(c.id)])]) assert.throws(() => readFileSync(join(root, p)), /ENOENT/);
});

test('missing or forged genesis closes the lane at head and on the base', t => {
    const f = fixture(t);
    f.del(V2_GENESIS_PATH);
    let r = f.load(); closed(r); assert(codes(r).includes('V2_GENESIS_MISSING'));
    f.put(V2_GENESIS_PATH, GENESIS.replace('"verbatim": "COment B"', '"verbatim": "B, adopt everything"'));
    r = f.load(); closed(r); assert(codes(r).includes('V2_GENESIS_DIGEST'));
    // A genesis forged into the accepted history (edited after its introduction) poisons every v2 record.
    f.put(V2_GENESIS_PATH, GENESIS + ' '); f.accept(f.commit());
    f.put(V2_GENESIS_PATH, GENESIS); f.accept(f.commit());
    r = f.load(); closed(r);
    assert(f.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), f.sha).includes('GENESIS_HISTORY_CHANGED'));
});

test('no genesis in history: records are refused even with matching pins', t => {
    const f = fixture(t, { withGenesis: false });
    f.put(V2_GENESIS_PATH, GENESIS); // head-only genesis
    const r = f.load(); closed(r);
    assert(codes(r).includes('V2_GENESIS_NOT_ON_TRUSTED_BASE'));
    assert(f.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), f.sha).includes('GENESIS_INVALID'));
});

test('records introduced before the genesis are refused', t => {
    const f = fixture(t, { withGenesis: false });
    f.put(V2_GENESIS_PATH, GENESIS); f.accept(f.commit());
    const problems = f.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), f.sha);
    assert(problems.includes('RECORD_HISTORY_BEFORE_GENESIS')); assert(problems.includes('PIN_HISTORY_BEFORE_GENESIS'));
    closed(f.load());
});

test('wrong source (contract), spec and record digests close the contract', t => {
    const f = fixture(t);
    f.put(D3.docPath, readFileSync(join(root, D3.docPath), 'utf8') + '\nedited');
    let r = f.load(); closed(r); assert(codes(r).includes('CONTRACT_TEXT_CHANGED'));
    f.put(D3.docPath, readFileSync(join(root, D3.docPath), 'utf8'));
    f.put(specOf(D3).path, 'not the spec');
    r = f.load(); closed(r); assert(codes(r).includes('DECISION_SPEC_CHANGED'));
    f.put(specOf(D3).path, readFileSync(join(root, specOf(D3).path), 'utf8'));
    f.put(v2AdoptionPathFor(D3.id), recordFor(D3, f.genesisCommit, ['S1', 'S2', 'S4'], { decisionRef: { spec: specOf(D3).path, specSha256: '0'.repeat(64), decisionId: D3.decisionId, reviewedContract: D3.docPath } }));
    r = f.load(); closed(r); assert(codes(r).includes('DECISION_SPEC_CHANGED'));
    assert(codes(r).includes('ADOPTION_RECORD_NOT_TRUSTED'));
});

test('wrong scopes: out-of-genesis contract and out-of-scope decision are refused', t => {
    const f = fixture(t);
    const d8 = recordFor(D8, f.genesisCommit, ['S1', 'S2']);
    f.put(v2AdoptionPathFor(D8.id), d8); f.put(V2_PINS_PATH, JSON.stringify([f.sha, hash(d8)]) + '\n'); f.accept(f.commit());
    let r = f.load();
    assert(codes(r, D8.id).includes('V2_CONTRACT_OUT_OF_SCOPE')); assert.equal(r.report.contracts[D8.id].adopted, false);
    const g = fixture(t, { statements: ['S1', 'S2', 'S3', 'S4'] }); // also selects D3-HUA-AGREE, outside genesis D-3 scope
    r = g.load(); closed(r); assert(codes(r).includes('V2_DECISION_OUT_OF_SCOPE'));
});

test('unaccepted base, base not preceding HEAD, short SHA and arbitrary trusted refs are refused', t => {
    const f = fixture(t);
    f.put('x.txt', 'side'); const side = f.commit();
    assert.throws(() => f.base(side), /DECISION_BASE_NOT_ACCEPTED/);
    f.git('checkout', '-q', f.genesisCommit);
    assert.throws(() => f.base(f.accepted), /DECISION_BASE_NOT_EVALUATED_ANCESTOR/);
    assert.throws(() => f.base(f.accepted.slice(0, 12)), /DECISION_BASE_REVISION/);
    assert.throws(() => f.base(f.accepted, { trustedRef: 'refs/heads/main' }), /DECISION_BASE_TRUSTED_REF/);
    assert.throws(() => f.base(f.accepted, { lane: 'v1' }), /DECISION_BASE_UNKNOWN_OPERAND/);
});

test('head-only pins grant nothing', t => {
    const f = fixture(t);
    f.accept(f.genesisCommit); // base predates record and pin
    const r = f.load(); closed(r);
    assert(codes(r).includes('ADOPTION_NOT_ON_TRUSTED_BASE')); assert(codes(r).includes('ADOPTION_PIN_NOT_ON_TRUSTED_BASE'));
});

test('record edit, removal/re-add and duplicate introduction are refused', t => {
    const edit = fixture(t);
    const edited = recordFor(D3, edit.genesisCommit, ['S1', 'S2', 'S4'], { adoptedAt: '2026-11-02T00:00:00.000Z' });
    edit.put(v2AdoptionPathFor(D3.id), edited); edit.put(V2_PINS_PATH, JSON.stringify([edit.sha, hash(edited)]) + '\n'); edit.accept(edit.commit());
    let r = edit.load(); closed(r);
    assert(edit.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), hash(edited)).includes('RECORD_HISTORY_CHANGED'));

    const readd = fixture(t);
    readd.del(v2AdoptionPathFor(D3.id)); readd.commit();
    readd.put(v2AdoptionPathFor(D3.id), readd.text); readd.accept(readd.commit());
    r = readd.load(); closed(r);
    assert(readd.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), readd.sha).includes('RECORD_HISTORY_DUPLICATE'));
    // Removal alone (record gone at head): nothing to load, nothing active.
    readd.del(v2AdoptionPathFor(D3.id)); closed(readd.load());

    const dup = fixture(t);
    dup.git('checkout', '-q', '-b', 'other', dup.genesisCommit);
    // A distinct message keeps this commit's SHA different from main's identical-tree commit made in the same second;
    // otherwise the merge is a no-op and there is no independent second introduction to detect.
    dup.put(v2AdoptionPathFor(D3.id), dup.text); dup.put(V2_PINS_PATH, JSON.stringify([dup.sha]) + '\n'); dup.commit('SYNTHETIC independent duplicate introduction');
    assert.notEqual(dup.git('rev-parse', 'HEAD'), dup.accepted, 'the duplicate is a separate commit');
    dup.git('checkout', '-q', 'main');
    dup.git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'merge', '-q', '--no-ff', '-m', 'merge', 'other');
    dup.accept();
    r = dup.load(); closed(r);
    assert(dup.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), dup.sha).includes('RECORD_HISTORY_DUPLICATE'));
});

test('pin deletion is refused even after the pin is restored', t => {
    const f = fixture(t);
    f.put(V2_PINS_PATH, '[]\n'); f.commit();
    f.put(V2_PINS_PATH, JSON.stringify([f.sha]) + '\n'); f.accept(f.commit());
    const r = f.load(); closed(r);
    assert(f.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), f.sha).includes('PIN_HISTORY_REWRITTEN'));
});

test('rename-deletion bypass regression: deleting V2_PINS_PATH or a v2 record while copying its exact bytes to another tracked path is still detected (--no-renames)', t => {
    const f = fixture(t);
    const pinsContent = JSON.stringify([f.sha]) + '\n';
    // Delete V2_PINS_PATH while moving its identical bytes into another PREINDEXED_PATHS entry (triggers Git rename detection without --no-renames).
    f.del(V2_PINS_PATH);
    f.put(v2AdoptionPathFor(P2.id), pinsContent);
    f.commit('rename-like pin deletion');
    f.del(v2AdoptionPathFor(P2.id));
    f.put(V2_PINS_PATH, pinsContent);
    f.accept(f.commit('restore pins after rename-like deletion'));
    const r = f.load(); closed(r);
    const probs = f.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), f.sha);
    assert(probs.includes('PIN_HISTORY_REWRITTEN') || probs.includes('PIN_HISTORY_INVALID'), `expected pin history problem, got ${JSON.stringify(probs)}`);

    // Same attack on a v2 record itself: delete D3 record while copying its exact bytes to P2 path, then restore D3.
    const g = fixture(t);
    g.del(v2AdoptionPathFor(D3.id));
    g.put(v2AdoptionPathFor(P2.id), g.text);
    g.commit('rename-like record deletion');
    g.del(v2AdoptionPathFor(P2.id));
    g.put(v2AdoptionPathFor(D3.id), g.text);
    g.accept(g.commit('restore record after rename-like deletion'));
    const r2 = g.load(); closed(r2);
    const probs2 = g.base().recordHistoryProblems(v2AdoptionPathFor(D3.id), g.sha);
    assert(probs2.includes('RECORD_HISTORY_CHANGED') || probs2.includes('RECORD_HISTORY_DUPLICATE'), `expected record history problem, got ${JSON.stringify(probs2)}`);
});

test('cross-contract substitution: D-3 record bytes at the P2-SETS identity are malformed', t => {
    const f = fixture(t);
    f.put(v2AdoptionPathFor(P2.id), f.text); f.accept(f.commit());
    const r = f.load();
    assert.equal(r.report.contracts[P2.id].adopted, false);
    assert(r.report.contracts[P2.id].problems.some(p => p.code === 'ADOPTION_MALFORMED' && p.detail === 'id'));
    assert(f.base().recordHistoryProblems(v2AdoptionPathFor(P2.id), f.sha).includes('RECORD_HISTORY_DUPLICATE') === false);
});

test('owner and delegated v2 records for one contract conflict', t => {
    const f = fixture(t);
    f.put(v2DelegatedPathFor(D3.id), f.text);
    const r = f.load(); closed(r); assert(codes(r).includes('V2_CONFLICTING_RECORDS'));
});

test('ambiguous simultaneous authorities: a contract active in v1 and v2 is closed; no precedence', async t => {
    const f = fixture(t);
    const v1Text = recordFor(D3, f.genesisCommit, ['S1', 'S2', 'S4']);
    f.put(adoptionPathFor(D3.id), v1Text); f.put(ADOPTION_PINS_PATH, JSON.stringify([hash(v1Text)]) + '\n');
    // v1 head pins are a code constant, so both lanes are loaded from a module copy inside the synthetic repository.
    cpSync(join(root, 'backend/src'), join(f.dir, 'backend/src'), { recursive: true, filter: s => !s.endsWith('adoptionPins.json') && !s.endsWith('adoptionPins.v2.json') });
    for (const m of ['oa1-adapter.mjs', 'verify-owner-range.mjs', 'authority-v2-adapter.mjs']) f.put(`scripts/trust/${m}`, readFileSync(join(root, 'scripts/trust', m), 'utf8'));
    f.put('backend/package.json', '{"type":"module"}'); f.put('package.json', '{"type":"module"}');
    f.accept(f.commit());
    const mod = rel => import(pathToFileURL(join(f.dir, 'backend/src/knowledge/semantics/domainContracts', rel)));
    const [v1Loader, v1Auth, v2Loader, v2Auth] = await Promise.all([mod('loadAuthority.js'), mod('authority.js'), mod('loadAuthorityV2.js'), mod('authorityV2.js')]);
    const v1 = v1Loader.loadDomainContractAuthority(f.dir, NOW, { trustedBase: makeTrustedBase({ repoRoot: f.dir, revision: f.git('rev-parse', 'HEAD') }) });
    assert.deepEqual([...v1Auth.activeDecisions(v1.capability)], [L10], 'v1 control must really be active for this case to mean anything');
    // The copy's adapter mints with the copy's registry; a base minted by another module instance is not accepted.
    const copyAdapter = await import(pathToFileURL(join(f.dir, 'scripts/trust/authority-v2-adapter.mjs')));
    const trustedBase = copyAdapter.makeTrustedBaseV2({ repoRoot: f.dir, revision: f.git('rev-parse', 'HEAD') });
    const r = v2Loader.loadDomainContractAuthorityV2(f.dir, NOW, { trustedBase, v1Capability: v1.capability });
    assert.equal(r.report.adopted, false); assert.deepEqual([...v2Auth.activeDecisionsV2(r.capability)], []);
    assert.deepEqual(codes(r), ['V2_AMBIGUOUS_WITH_V1']);
});

test('legacy downgrade: v1 base, retired v1 digests, retired pins and simulated/forged v1 evidence are refused', t => {
    const f = fixture(t);
    const v1Base = makeTrustedBase({ repoRoot: f.dir, revision: f.accepted });
    let r = f.load({ trustedBase: v1Base }); closed(r); assert(codes(r).includes('V2_TRUSTED_BASE_REQUIRED'));
    r = f.load({ trustedBase: { ...f.base(), lane: 'AUTHORITY_V1' } }); closed(r);
    r = f.load({ v1Capability: { kind: 'b3-domain-contract-authority' } }); closed(r); assert(codes(r).includes('V2_V1_AUTHORITY_UNAVAILABLE'));
    r = f.load({ lane: 'v1' }); closed(r); assert(codes(r).includes('V2_UNKNOWN_OPERAND'));
    r = f.load({ readText: () => GENESIS }); closed(r); assert(codes(r).includes('V2_UNKNOWN_OPERAND'));
    // Replaying the real retired v1 D-3 record bytes (pinned f6ed211f on v1) into the v2 identity.
    const retired = execFileSync('git', ['-C', root, 'show', `5bd73fd9deff2c33ec8e1e59680786f94ed4c44d:docs/planning/adoption/M3-D3.ai-delegated.json`], { encoding: 'utf8' });
    assert.equal(hash(retired), RETIRED_V1_D3);
    const g = fixture(t);
    g.put(v2DelegatedPathFor(D3.id), retired); g.del(v2AdoptionPathFor(D3.id));
    g.put(V2_PINS_PATH, JSON.stringify([g.sha, RETIRED_V1_D3]) + '\n'); g.accept(g.commit());
    r = g.load(); closed(r);
    assert(codes(r).includes('V2_RETIRED_V1_DIGEST')); assert(codes(r).includes('V2_PINS_INCLUDE_RETIRED'));
    assert(g.base().recordHistoryProblems(v2DelegatedPathFor(D3.id), RETIRED_V1_D3).includes('RECORD_RETIRED_V1_DIGEST'));
    // A v1-identity path is never a v2 identity.
    assert.deepEqual(g.base().recordHistoryProblems(adoptionPathFor(D3.id), g.sha), ['INVALID_RECORD_IDENTITY']);
});

test('v1 history damage (pin removal on adoptionPins.json) does not poison v2', t => {
    const f = fixture(t);
    f.put(ADOPTION_PINS_PATH, JSON.stringify(['a'.repeat(64)]) + '\n'); f.commit();
    f.put(ADOPTION_PINS_PATH, JSON.stringify(['b'.repeat(64)]) + '\n'); f.accept(f.commit());
    const r = f.load();
    assert.deepEqual(codes(r), []); assert.deepEqual(r.report.decisions, [L10]);
});

test('Git-less, shallow and replaced histories are refused', t => {
    const f = fixture(t);
    const plain = mkdtempSync(join(tmpdir(), 'b3-authority-v2-nogit-')); t.after(() => rmSync(plain, { recursive: true, force: true }));
    assert.throws(() => makeTrustedBaseV2({ repoRoot: plain, revision: f.accepted }), /DECISION_BASE_(REPO|REVISION)/);
    const shallow = mkdtempSync(join(tmpdir(), 'b3-authority-v2-shallow-')); t.after(() => rmSync(shallow, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--depth', '1', `file://${f.dir.replaceAll('\\', '/')}`, shallow], { stdio: 'pipe' });
    execFileSync('git', ['-C', shallow, 'update-ref', 'refs/remotes/origin/main', f.accepted], { stdio: 'pipe' });
    assert.throws(() => makeTrustedBaseV2({ repoRoot: shallow, revision: f.accepted }), /DECISION_BASE_REPOSITORY_INTEGRITY/);
    f.git('replace', f.genesisCommit, f.accepted);
    assert.throws(() => f.base(), /DECISION_BASE_REPOSITORY_INTEGRITY/);
});

test('unavailable evidence closes: throwing readers, missing v1 evidence, missing base, unparseable pins', t => {
    const f = fixture(t), b = f.base();
    assert.deepEqual(codes(f.load({ trustedBase: b })), []);
    // Evidence removed from the working tree after the base was taken: the record's contract text is unavailable.
    f.del(D3.docPath);
    let r = f.load({ trustedBase: b }); closed(r); assert(codes(r).includes('CONTRACT_TEXT_CHANGED'));
    r = f.load({ v1Capability: undefined }); closed(r); assert(codes(r).includes('V2_V1_AUTHORITY_UNAVAILABLE'));
    r = f.load({ trustedBase: null }); closed(r);
    f.put(V2_PINS_PATH, 'not json'); r = f.load(); closed(r); assert(codes(r).includes('V2_PINS_UNPARSEABLE'));
    r = resolveDomainContractAuthorityV2(undefined); closed(r);
    r = resolveDomainContractAuthorityV2({ readText: () => null, now: NOW }); closed(r);
});

test('trusted base is an unforgeable capability: hand-built, copied, mutated and v1 bases are refused', t => {
    const f = fixture(t), b = f.base();
    assert.deepEqual(codes(f.load({ trustedBase: b })), [], 'minted base is the positive control');
    assert.equal(Object.isFrozen(b), true);
    const realRead = rel => readFileSync(join(f.dir, rel), 'utf8');
    const forged = { lane: 'AUTHORITY_V2', revision: '0'.repeat(40), readText: realRead, readTextAt: (_s, rel) => realRead(rel), isAncestor: () => true, recordHistoryProblems: () => [] };
    for (const tb of [forged, { ...b }, { ...b, recordHistoryProblems: () => [] }, Object.freeze({ ...b }), makeTrustedBase({ repoRoot: f.dir, revision: f.accepted })]) {
        const r = f.load({ trustedBase: tb }); closed(r); assert(codes(r).includes('V2_TRUSTED_BASE_REQUIRED'));
    }
    assert.throws(() => { 'use strict'; b.recordHistoryProblems = () => []; }, TypeError);
    assert.throws(() => { b.revision = '0'.repeat(40); }, TypeError);
    assert.deepEqual(codes(f.load({ trustedBase: b })), []);
});

test('v2 trusted-base minter is claimed once by the adapter; no other module can mint', async () => {
    const registry = await import('../src/knowledge/semantics/domainContracts/trustedBaseV2Registry.js');
    assert.deepEqual(Object.keys(registry).sort(), ['__claimTrustedBaseV2Minter', 'isMintedTrustedBaseV2']);
    assert.throws(() => registry.__claimTrustedBaseV2Minter(), /ALREADY_CLAIMED/);
});

// The claim-once lock only protects a process that has already loaded the adapter. In any other process, the first claimer
// wins, so the only defence is that no other code calls the claim. Every reference outside the registry itself, the adapter
// and this test is an offender.
test('static guard: only the v2 adapter claims the trusted-base minter', () => {
    const repo = fileURLToPath(new URL('../../', import.meta.url));
    const allowed = new Set(['backend/src/knowledge/semantics/domainContracts/trustedBaseV2Registry.js',
        'scripts/trust/authority-v2-adapter.mjs', 'backend/test/domainAuthorityV2.test.mjs']);
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.js', '*.mjs', '*.cjs', '*.jsx'],
        { cwd: repo, encoding: 'utf8' }).split('\0').filter(Boolean);
    assert.ok(files.length > 500, 'scanned the whole repository');
    const offenders = files.filter(f => !allowed.has(f) && !f.includes('node_modules/')
        && readFileSync(join(repo, f), 'utf8').includes('__claimTrustedBaseV2Minter'));
    assert.deepEqual(offenders, []);
    assert.ok(readFileSync(join(repo, 'scripts/trust/authority-v2-adapter.mjs'), 'utf8').includes('__claimTrustedBaseV2Minter()'));
});

// Same defence for the combined (v1+v2) minter: whoever claims it first can mint a combined owner capability, so only
// authorityCombined.js may reference the claim (authority.js defines it; this test and the wiring test exercise it).
test('static guard: only authorityCombined.js claims the combined-authority minter', () => {
    const repo = fileURLToPath(new URL('../../', import.meta.url));
    const allowed = new Set(['backend/src/knowledge/semantics/domainContracts/authority.js',
        'backend/src/knowledge/semantics/domainContracts/authorityCombined.js',
        'backend/test/domainAuthorityV2.test.mjs', 'backend/test/domainAuthorityV2Wiring.test.mjs']);
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.js', '*.mjs', '*.cjs', '*.jsx'],
        { cwd: repo, encoding: 'utf8' }).split('\0').filter(Boolean);
    assert.ok(files.length > 500, 'scanned the whole repository');
    const offenders = files.filter(f => !allowed.has(f) && !f.includes('node_modules/')
        && readFileSync(join(repo, f), 'utf8').includes('__claimCombinedAuthorityMinter'));
    assert.deepEqual(offenders, []);
    assert.ok(readFileSync(join(repo, 'backend/src/knowledge/semantics/domainContracts/authorityCombined.js'), 'utf8').includes('__claimCombinedAuthorityMinter()'));
});

test('v2 is wired on: v3Runtime pins V3_DOMAIN_AUTHORITY_V2_BASE to the reviewed main merge and loads v2 only through the reviewed loader/combiner', () => {
    const runtime = readFileSync(join(root, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
    assert.match(runtime, /^export const V3_DOMAIN_AUTHORITY_V2_BASE='74af4ae876120e995cf869c94bcddac5d2725d35';$/m);
    assert.equal(runtime.match(/V3_DOMAIN_AUTHORITY_V2_BASE\s*=/g).length, 1);
    assert.deepEqual(runtime.match(/authorityV2[A-Za-z.]*|loadAuthorityV2[A-Za-z.]*|authority-v2-adapter[A-Za-z.]*/g).filter((x) => x.endsWith('.js') || x.endsWith('.mjs')).sort(),
        ['authority-v2-adapter.mjs', 'loadAuthorityV2.js']);
});
