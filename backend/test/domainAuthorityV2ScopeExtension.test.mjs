// AUTHORITY_V2 add-only scope extensions (mechanism only). No extension is pinned in the repository, so the effective scope equals the
// genesis scope and nothing activates. Synthetic extension bytes and isolated synthetic Git histories only; no real owner instruction,
// extension, record or pin is created. The pending MDC-P2BR/1 adoption is described in docs/planning/adoption/P2-BR.ADOPTION_HANDOFF.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { CONTRACTS, specOf } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH } from '../src/knowledge/semantics/domainContracts/authority.js';
import { V2_GENESIS_PATH, V2_GENESIS_SHA256, V2_PINS_PATH, V2_SCOPE_EXTENSIONS, V2_SCOPE_EXTENSION_SCHEMA, V2_SCOPE_EXTENSION_PATH_RE,
    parseV2Genesis, parseV2ScopeExtension, effectiveV2Scope, resolveDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { V3_V2_SCOPE_EXTENSIONS } from '../src/knowledge/v3Release/v3Inputs.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const hash = (s) => createHash('sha256').update(s.replaceAll('\r\n', '\n')).digest('hex');
const GENESIS_TEXT = readFileSync(join(root, V2_GENESIS_PATH), 'utf8');
const GENESIS = parseV2Genesis(GENESIS_TEXT);
const EXT_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json';
const EXT2_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json';
const EXT3_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
const EXT4_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json';
const extension = (patch = {}) => JSON.stringify({ schema: V2_SCOPE_EXTENSION_SCHEMA, lane: 'AUTHORITY_V2', purpose: 'SYNTHETIC test extension only',
    extendsGenesisSha256: V2_GENESIS_SHA256,
    ownerInstruction: { decisionId: 'SYNTHETIC-OD', url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1', verbatim: 'SYNTHETIC', recordedBy: 'synthetic fixture' },
    contracts: [{ contractId: 'MDC-P2BR/1', decisions: ['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'] }], ...patch }, null, 2) + '\n';
const PRIOR = GENESIS.contracts.map((c) => c.contractId);

test('repository state: exactly the one-off MDC-P2BR/1 (OD-D1D6-P2-02), MDC-SUPCTX/1 (OD-SUPCTX-W7-01), Tier-1 (OD-SUP-TIER1-01), and Scope-004 (OD-DOM-CLUSTERS-94-01) extensions are pinned; both pin lists agree; bytes match', () => {
    assert.deepEqual(V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })), [
        { path: EXT_PATH, sha256: 'e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089' },
        { path: EXT2_PATH, sha256: 'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295' },
        { path: EXT3_PATH, sha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a' },
        { path: EXT4_PATH, sha256: 'ab644e26b2bba0fdaea088432b09e0a0327f9b30b68f5e573dd015acb9d514d5' },
    ]);
    assert.deepEqual(V3_V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })), V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })));
    const text = readFileSync(join(root, EXT_PATH), 'utf8');
    assert.equal(hash(text), V2_SCOPE_EXTENSIONS[0].sha256);
    const ext = parseV2ScopeExtension(text, hash(text), PRIOR);
    assert.ok(ext);
    assert.equal(ext.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/pull/606#issuecomment-6893396379');
    assert.deepEqual(ext.contracts, [{ contractId: 'MDC-P2BR/1', decisions: ['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'] }]);
    const text2 = readFileSync(join(root, EXT2_PATH), 'utf8');
    assert.equal(hash(text2), V2_SCOPE_EXTENSIONS[1].sha256);
    const ext2 = parseV2ScopeExtension(text2, hash(text2), [...PRIOR, 'MDC-P2BR/1']);
    assert.ok(ext2);
    assert.equal(ext2.ownerInstruction.decisionId, 'OD-SUPCTX-W7-01');
    assert.equal(ext2.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/pull/852#issuecomment-7063630057');
    assert.deepEqual(ext2.contracts, [{ contractId: 'MDC-SUPCTX/1', decisions: ['SUP-EX1', 'SUP-ZONE', 'SUP-SOLO'] }]);
    assert.equal(ext2.contracts[0].decisions.includes('SUP-XIANGSHENG'), false);
    const text3 = readFileSync(join(root, EXT3_PATH), 'utf8');
    assert.equal(hash(text3), V2_SCOPE_EXTENSIONS[2].sha256);
    const ext3 = parseV2ScopeExtension(text3, hash(text3), [...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1']);
    assert.ok(ext3);
    assert.equal(ext3.ownerInstruction.decisionId, 'OD-SUP-TIER1-01');
    assert.equal(ext3.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1026#issuecomment-7418239685');
    assert.deepEqual(ext3.contracts, [
        { contractId: 'MDC-SUPBR/1', decisions: ['SUP-BR'] },
        { contractId: 'MDC-SUPSET/1', decisions: ['SUP-JI', 'SUP-SISHA', 'SUP-SHA'] },
        { contractId: 'MDC-SUPGRP/1', decisions: ['SUP-GRP'] },
    ]);
    const text4 = readFileSync(join(root, EXT4_PATH), 'utf8');
    assert.equal(hash(text4), V2_SCOPE_EXTENSIONS[3].sha256);
    const ext4 = parseV2ScopeExtension(text4, hash(text4), [...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1']);
    assert.ok(ext4);
    assert.equal(ext4.ownerInstruction.decisionId, 'OD-DOM-CLUSTERS-94-01');
    assert.equal(ext4.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1048#issuecomment-7455652225');
    assert.deepEqual(ext4.contracts, [
        { contractId: 'MDC-P2-HAO/1', decisions: ['OD-P2-HAO-01', 'GATE-P2-HAO-IDENTITY-05'] },
        { contractId: 'MDC-COSTAR/1', decisions: ['OD-COSTAR-PAIRING-01', 'OD-P3-COSTARS', 'OD-Q1-COSTAR-01', 'OD-SUP-VERB-HAO-01', 'GEOMETRIC-DIA-KIEP-INVARIANT', 'OD-SUP-THAN-01'] },
        { contractId: 'MDC-SUPBR-EXT/1', decisions: ['OD-SUPBR-EXT-01'] },
        { contractId: 'MDC-SPEC-AUX-VAR/1', decisions: ['OD-SPEC-AUX-VAR-01'] },
        { contractId: 'MDC-D2/1', decisions: ['D2-STRUCT', 'D2-DIGEST', 'D2-UNIT'] },
        { contractId: 'MDC-D4/1', decisions: ['D4-A'] },
        { contractId: 'MDC-D7/1', decisions: ['D7-LN1'] },
        { contractId: 'MDC-LEVELC/1', decisions: ['OD-SUP-DERIVED-01'] },
    ]);
    // Head-only, the extensions are never active: each needs the trusted base (moved by a separate PR after merge).
    const scoped = effectiveV2Scope({ genesis: GENESIS, readHead: (p) => readFileSync(join(root, p), 'utf8'), readBase: () => null, historyProblems: () => [] });
    assert.deepEqual(scoped.scope.map((s) => s.contractId), ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1']);
    const r = resolveDomainContractAuthorityV2({ readText: (p) => { try { return readFileSync(join(root, p), 'utf8'); } catch { return null; } }, now: Date.now() });
    assert.equal(r.report.contracts['MDC-P2BR/1'].adopted, false);
    assert.equal(r.report.contracts['MDC-SUPCTX/1'].adopted, false);
    assert.equal(r.report.contracts['MDC-SUPBR/1'].adopted, false);
    assert.equal(r.report.contracts['MDC-SUPSET/1'].adopted, false);
    assert.equal(r.report.contracts['MDC-SUPGRP/1'].adopted, false);
    for (const cid of ['MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1']) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[0].active, false);
    assert.equal(r.report.scopeExtensions[1].active, false);
    assert.equal(r.report.scopeExtensions[2].active, false);
    assert.equal(r.report.scopeExtensions[3].active, false);
});

test('parseV2ScopeExtension: exact pinned bytes, genesis link, owner-instruction URL and add-only contracts', () => {
    const text = extension();
    assert.ok(parseV2ScopeExtension(text, hash(text), PRIOR));
    assert.equal(parseV2ScopeExtension(text, '0'.repeat(64), PRIOR), null, 'wrong pin');
    assert.equal(parseV2ScopeExtension(text, hash(text), [...PRIOR, 'MDC-P2BR/1']), null, 'a contract already in scope is never re-declared or widened');
    const bad = [
        extension({ schema: 'b3.domain-authority-v2-genesis/1' }),
        extension({ lane: 'AUTHORITY_V1' }),
        extension({ extendsGenesisSha256: '0'.repeat(64) }),
        extension({ ownerInstruction: { decisionId: 'X', url: 'https://example.com/x', verbatim: 'x', recordedBy: 'x' } }),
        extension({ ownerInstruction: { decisionId: 'X', url: 'https://github.com/hptbee/b3_tuvi/pull/1', verbatim: '', recordedBy: 'x' } }),
        extension({ contracts: [{ contractId: 'MDC-D3/1', decisions: ['L-10'] }] }),
        extension({ contracts: [{ contractId: 'MDC-P2BR/1', decisions: ['P2-BR', 'NOT-A-DECISION'] }] }),
        extension({ contracts: [{ contractId: 'MDC-P2BR/1', decisions: [] }] }),
        extension({ contracts: [] }),
        extension({ extra: true }),
    ];
    for (const t of bad) assert.equal(parseV2ScopeExtension(t, hash(t), PRIOR), null, t.slice(0, 200));
});

test('parseV2ScopeExtension: an owner-instruction URL must be a comment or review permalink; a bare PR/issue URL fails closed', () => {
    const oi = (url) => ({ decisionId: 'SYNTHETIC-OD', url, verbatim: 'SYNTHETIC', recordedBy: 'synthetic fixture' });
    for (const url of ['https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1', 'https://github.com/hptbee/b3_tuvi/issues/7#issuecomment-12',
        'https://github.com/hptbee/b3_tuvi/pull/5#pullrequestreview-3']) {
        const t = extension({ ownerInstruction: oi(url) });
        assert.ok(parseV2ScopeExtension(t, hash(t), PRIOR), url);
    }
    for (const url of ['https://github.com/hptbee/b3_tuvi/pull/999999', 'https://github.com/hptbee/b3_tuvi/issues/7', 'https://github.com/hptbee/b3_tuvi/pull/5#discussion_r1',
        'https://github.com/hptbee/b3_tuvi/issues/7#pullrequestreview-3', 'https://github.com/hptbee/b3_tuvi/pull/5#issuecomment-0', 'https://github.com/other/repo/pull/5#issuecomment-1',
        '<https://github.com/hptbee/b3_tuvi/pull/N#issuecomment-M>']) {
        const t = extension({ ownerInstruction: oi(url) });
        assert.equal(parseV2ScopeExtension(t, hash(t), PRIOR), null, url);
    }
});

test('parseV2ScopeExtension: template placeholders (any < or >) in a text field fail closed', () => {
    const base = { decisionId: 'SYNTHETIC-OD', url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1', verbatim: 'SYNTHETIC', recordedBy: 'synthetic fixture' };
    for (const field of ['decisionId', 'verbatim', 'recordedBy']) for (const v of ['<owner decision id>', 'OD-1 <fill>', 'a > b']) {
        const t = extension({ ownerInstruction: { ...base, [field]: v } });
        assert.equal(parseV2ScopeExtension(t, hash(t), PRIOR), null, `${field}=${v}`);
    }
    for (const v of ['<purpose>', 'scope > genesis']) { const t = extension({ purpose: v }); assert.equal(parseV2ScopeExtension(t, hash(t), PRIOR), null, v); }
    // the shipped draft template itself never parses, even with its own bytes pinned
    const proposal = JSON.parse(readFileSync(join(root, 'docs/planning/adoption/P2-BR.adoption.v2.proposed.json'), 'utf8'));
    const tpl = JSON.stringify(proposal.ownerSection.scopeExtensionTemplate, null, 2) + '\n';
    assert.equal(parseV2ScopeExtension(tpl, hash(tpl), PRIOR), null);
    // the staged one-off extension (Option B) is exact except its owner placeholders, so it never parses as committed
    const staged = readFileSync(join(root, 'docs/planning/adoption/pending/P2-BR/AUTHORITY_V2.scope-001.staged.json'), 'utf8');
    assert.equal(parseV2ScopeExtension(staged, hash(staged), PRIOR), null);
    const filled = JSON.parse(staged);
    filled.ownerInstruction.url = 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1'; filled.ownerInstruction.verbatim = 'SYNTHETIC';
    const ft = JSON.stringify(filled, null, 2) + '\n';
    assert.ok(parseV2ScopeExtension(ft, hash(ft), PRIOR), 'with only the two owner fields filled, the staged extension parses');
});

test('effectiveV2Scope: an extension counts only at head AND on the base with valid history; failure adds no scope and stops the chain', () => {
    const text = extension(), pin = { path: EXT_PATH, sha256: hash(text) };
    const ok = effectiveV2Scope({ genesis: GENESIS, pins: [pin], readHead: () => text, readBase: () => text, historyProblems: () => [] });
    assert.deepEqual(ok.scope.map((s) => s.contractId), [...PRIOR, 'MDC-P2BR/1']);
    assert.equal(ok.extensions[0].active, true);
    const cases = [
        [{ readHead: () => null, readBase: () => text, historyProblems: () => [] }, 'V2_SCOPE_EXTENSION_MISSING'],
        [{ readHead: () => text, readBase: () => null, historyProblems: () => [] }, 'V2_SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE'],
        [{ readHead: () => text, readBase: () => text, historyProblems: () => ['SCOPE_EXTENSION_HISTORY_CHANGED'] }, 'V2_SCOPE_EXTENSION_HISTORY_INVALID'],
        [{ readHead: () => text, readBase: () => text, historyProblems: null }, 'V2_SCOPE_EXTENSION_HISTORY_INVALID'],
        [{ readHead: () => text + ' ', readBase: () => text, historyProblems: () => [] }, 'V2_SCOPE_EXTENSION_INVALID'],
    ];
    for (const [io, code] of cases) {
        const r = effectiveV2Scope({ genesis: GENESIS, pins: [pin], ...io });
        assert.deepEqual(r.scope.map((s) => s.contractId), PRIOR, code);
        assert.ok(r.extensions[0].problems.includes(code), code);
    }
    for (const badPin of [{ path: 'docs/planning/adoption/v2/other.json', sha256: pin.sha256 }, { path: EXT_PATH, sha256: 'x' }, null]) {
        const r = effectiveV2Scope({ genesis: GENESIS, pins: [badPin], readHead: () => text, readBase: () => text, historyProblems: () => [] });
        assert.deepEqual(r.extensions[0].problems, ['V2_SCOPE_EXTENSION_PIN_INVALID']);
    }
    const chain = effectiveV2Scope({ genesis: GENESIS, pins: [{ path: EXT_PATH, sha256: '1'.repeat(64) }, pin], readHead: () => text, readBase: () => text, historyProblems: () => [] });
    assert.equal(chain.extensions[1].active, false);
    assert.deepEqual(chain.extensions[1].problems, ['V2_SCOPE_EXTENSION_PREDECESSOR_INACTIVE']);
    assert.equal(effectiveV2Scope({ genesis: null, pins: [pin], readHead: () => text, readBase: () => text, historyProblems: () => [] }).extensions[0].active, false);
    assert.ok(V2_SCOPE_EXTENSION_PATH_RE.test(EXT_PATH));
});

function repo(t) {
    const dir = mkdtempSync(join(tmpdir(), 'b3-authority-v2-scope-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
    const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
    const put = (p, text) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), text); };
    const commit = () => { git('add', '-A'); git('-c', 'commit.gpgsign=false', '-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'SYNTHETIC scope extension test only', '--allow-empty'); return git('rev-parse', 'HEAD'); };
    git('init', '-q', '-b', 'main');
    for (const c of CONTRACTS) { put(c.docPath, readFileSync(join(root, c.docPath), 'utf8')); put(specOf(c).path, readFileSync(join(root, specOf(c).path), 'utf8')); }
    put(ADOPTION_PINS_PATH, '[]\n'); put(V2_GENESIS_PATH, GENESIS_TEXT); put(V2_PINS_PATH, '[]\n');
    const genesisCommit = commit();
    const accept = (sha) => git('update-ref', 'refs/remotes/origin/main', sha);
    return { dir, put, commit, accept, genesisCommit, base: () => makeTrustedBaseV2({ repoRoot: dir, revision: git('rev-parse', 'refs/remotes/origin/main') }) };
}

test('adapter scopeExtensionHistoryProblems: one immutable introduction after the genesis, pinned bytes on the base', (t) => {
    const f = repo(t), text = extension();
    f.put(EXT_PATH, text); f.accept(f.commit());
    assert.deepEqual(f.base().scopeExtensionHistoryProblems(EXT_PATH, hash(text)), []);
    assert.ok(f.base().scopeExtensionHistoryProblems(EXT_PATH, '0'.repeat(64)).length > 0, 'a different pin is refused');
    assert.deepEqual(f.base().scopeExtensionHistoryProblems('docs/planning/adoption/v2/x.json', hash(text)), ['INVALID_SCOPE_EXTENSION_IDENTITY']);
    // an edit after introduction is fatal for that extension (the earlier bytes stay pinned)
    f.put(EXT_PATH, extension({ purpose: 'SYNTHETIC edited' })); f.accept(f.commit());
    const edited = f.base().scopeExtensionHistoryProblems(EXT_PATH, hash(text));
    assert.ok(edited.includes('SCOPE_EXTENSION_HISTORY_CHANGED'));
    assert.ok(edited.includes('SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE'));
});

test('adapter: an extension not yet on the accepted base is refused', (t) => {
    const f = repo(t), text = extension();
    f.accept(f.genesisCommit);
    f.put(EXT_PATH, text); f.commit(); // head only
    const problems = f.base().scopeExtensionHistoryProblems(EXT_PATH, hash(text));
    assert.ok(problems.includes('SCOPE_EXTENSION_NOT_ON_TRUSTED_BASE'));
});
