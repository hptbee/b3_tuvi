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
import { CONTRACTS, DK, specOf } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { ADOPTION_PINS_PATH, activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DELEGATION_INSTRUCTIONS, DOMAIN_EXTENSION } from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { V2_GENESIS_PATH, V2_GENESIS_SHA256, V2_PINS_PATH, V2_SCOPE_EXTENSIONS, V2_SCOPE_EXTENSION_SCHEMA, V2_SCOPE_EXTENSION_PATH_RE,
    parseV2Genesis, parseV2ScopeExtension, effectiveV2Scope, resolveDomainContractAuthorityV2, v2DelegatedPathFor } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { V3_V2_SCOPE_EXTENSIONS } from '../src/knowledge/v3Release/v3Inputs.js';
import { D2P3_TIER1_ALLOWLIST, isD2P3Tier1Allowed, d2UnitEligibility, applyD2Policy } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { d5S1Trigger, d5BorrowingEvidence } from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { d245Authority } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { getStarById } from '../src/engine/starCatalog.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const hash = (s) => createHash('sha256').update(s.replaceAll('\r\n', '\n')).digest('hex');
const GENESIS_TEXT = readFileSync(join(root, V2_GENESIS_PATH), 'utf8');
const GENESIS = parseV2Genesis(GENESIS_TEXT);
const EXT_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json';
const EXT2_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json';
const EXT3_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json';
const EXT4_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json';
const EXT5_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json';
const EXT6_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json';
const EXT7_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json';
const EXT8_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json';
const EXT9_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json';
const extension = (patch = {}) => JSON.stringify({ schema: V2_SCOPE_EXTENSION_SCHEMA, lane: 'AUTHORITY_V2', purpose: 'SYNTHETIC test extension only',
    extendsGenesisSha256: V2_GENESIS_SHA256,
    ownerInstruction: { decisionId: 'SYNTHETIC-OD', url: 'https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-1', verbatim: 'SYNTHETIC', recordedBy: 'synthetic fixture' },
    contracts: [{ contractId: 'MDC-P2BR/1', decisions: ['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'] }], ...patch }, null, 2) + '\n';
const PRIOR = GENESIS.contracts.map((c) => c.contractId);

test('repository state: exactly the nine add-only AUTHORITY_V2 scope extensions (scope-001 through scope-009) are pinned; both pin lists agree; bytes match', () => {
    assert.deepEqual(V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })), [
        { path: EXT_PATH, sha256: 'e3ad08e9b49a68fe6432a1108be774237202e77474f4f1ab28cc12c8c3589089' },
        { path: EXT2_PATH, sha256: 'b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295' },
        { path: EXT3_PATH, sha256: 'e77bdd88acd723b73bf3bddb3c207e1a8168fb4b71ebdb20fb49c206f817a16a' },
        { path: EXT4_PATH, sha256: 'ab644e26b2bba0fdaea088432b09e0a0327f9b30b68f5e573dd015acb9d514d5' },
        { path: EXT5_PATH, sha256: '7250ac801a3287b660cc5080c5c94d1340ba3190f262f30df81b73c92a271577' },
        { path: EXT6_PATH, sha256: 'a5f8362242c57d8e37bb97bda5eb5990d3111736db4565c5d0bcada427009bf9' },
        { path: EXT7_PATH, sha256: '453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d' },
        { path: EXT8_PATH, sha256: '192942cf22789a28618114e292705ce22dcb7b0b09ec956b8edb110252693021' },
        { path: EXT9_PATH, sha256: 'cfe4d98fc76427ac30ff4e6e0967413b97e69ab946ebf47fb0171f6aae4c670b' },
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
    const text5 = readFileSync(join(root, EXT5_PATH), 'utf8');
    assert.equal(hash(text5), V2_SCOPE_EXTENSIONS[4].sha256);
    const ext5 = parseV2ScopeExtension(text5, hash(text5), [
        ...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1',
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
    ]);
    assert.ok(ext5);
    assert.equal(ext5.ownerInstruction.decisionId, 'OD-DOM-PHASE3-SCOPE005-01');
    assert.equal(ext5.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1063#issuecomment-7484175814');
    assert.deepEqual(ext5.contracts, [
        { contractId: 'MDC-D2P3/1', decisions: ['D2P-3'] },
        { contractId: 'MDC-D5/1', decisions: ['D5-1A'] },
        { contractId: 'MDC-SUPCTX-S4/1', decisions: ['SUP-XIANGSHENG', 'PRE553-MENH'] },
        { contractId: 'MDC-CT13/1', decisions: ['OD-CT13-01', 'OD-CT13-02', 'OD-CT13-04', 'CO1-REPORT-BOTH', 'OPENING-BEARING'] },
        { contractId: 'MDC-LEVELC-MAJOR/1', decisions: ['OD-MAJ-DERIVED-01'] },
        { contractId: 'MDC-D4-ENTAIL/1', decisions: ['D4-ENTAILMENT-V1'] },
        { contractId: 'MDC-D3-TUHOA/1', decisions: ['OD-D3-TUHOA-AB'] },
        { contractId: 'MDC-TINHHE-DERIVED/1', decisions: ['OD-TINHHE-DERIVED-01'] },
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
    for (const cid of [
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
        'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1',
    ]) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[0].active, false);
    assert.equal(r.report.scopeExtensions[1].active, false);
    assert.equal(r.report.scopeExtensions[2].active, false);
    assert.equal(r.report.scopeExtensions[3].active, false);
    assert.equal(r.report.scopeExtensions[4].active, false);
    const text6 = readFileSync(join(root, EXT6_PATH), 'utf8');
    assert.equal(hash(text6), V2_SCOPE_EXTENSIONS[5].sha256);
    const ext6 = parseV2ScopeExtension(text6, hash(text6), [
        ...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1',
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
        'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1',
    ]);
    assert.ok(ext6);
    assert.equal(ext6.ownerInstruction.decisionId, 'OD-DOM-PHASE6C-7B-SCOPE006-01');
    assert.equal(ext6.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8112154447');
    for (const cid of ['MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1']) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[5].active, false);
    const text7 = readFileSync(join(root, EXT7_PATH), 'utf8');
    assert.equal(hash(text7), V2_SCOPE_EXTENSIONS[6].sha256);
    const ext7 = parseV2ScopeExtension(text7, hash(text7), [
        ...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1',
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
        'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1',
        'MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1',
    ]);
    assert.ok(ext7);
    assert.equal(ext7.ownerInstruction.decisionId, 'OD-DOM-W11-SCOPE007-01');
    assert.equal(ext7.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8116541614');
    assert.deepEqual(ext7.contracts, [
        { contractId: 'MDC-BR-COMPLETE/1', decisions: ['BR-MV-PAIR'] },
        { contractId: 'MDC-SCOPE007-FORM/1', decisions: ['S7-DINGGUI08-CW62'] },
    ]);
    for (const cid of ['MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1']) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[6].active, false);
    const text8 = readFileSync(join(root, EXT8_PATH), 'utf8');
    assert.equal(hash(text8), V2_SCOPE_EXTENSIONS[7].sha256);
    const ext8 = parseV2ScopeExtension(text8, hash(text8), [
        ...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1',
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
        'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1',
        'MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1',
        'MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1',
    ]);
    assert.ok(ext8);
    assert.equal(ext8.ownerInstruction.decisionId, 'OD-DEL-CARBON-PHASE10-01');
    assert.equal(ext8.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8172912304');
    assert.deepEqual(ext8.contracts, [
        { contractId: 'MDC-P2-SCOPE1/1', decisions: ['P2-SCOPE1-LISTED-PAIR-NEG'] },
        { contractId: 'MDC-P2-EX1/1', decisions: ['P2-EX1-ENTRY-TAIL-EXCL'] },
        { contractId: 'MDC-CO1-NONNET/1', decisions: ['CO1-OPPOSING-NONNET'] },
    ]);
    for (const cid of ['MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1']) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[7].active, false);
    const text9 = readFileSync(join(root, EXT9_PATH), 'utf8');
    assert.equal(hash(text9), V2_SCOPE_EXTENSIONS[8].sha256);
    const ext9 = parseV2ScopeExtension(text9, hash(text9), [
        ...PRIOR, 'MDC-P2BR/1', 'MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1',
        'MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1',
        'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1',
        'MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1',
        'MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1',
        'MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1',
    ]);
    assert.ok(ext9);
    assert.equal(ext9.ownerInstruction.decisionId, 'OD-DEL-CARBON-PHASE13-01');
    assert.equal(ext9.ownerInstruction.url, 'https://github.com/hptbee/b3_tuvi/issues/1149#issuecomment-8207144479');
    assert.deepEqual(ext9.contracts, [
        { contractId: 'MDC-SCOPE009-FORM/1', decisions: ['S9-HOIHOP-TPTC', 'S9-PREFACE-BREAKERS', 'S9-BARE-LOC-TON', 'S9-MULTI-SCHOOL-CONTESTED', 'S9-COMBO19-MENH-ANCHOR'] },
        { contractId: 'MDC-LEVELC-MAJOR/2', decisions: ['OD-MAJ-FALLBACK-01', 'OD-MAJ-FALLBACK-PEER-01', 'OD-MAJ-FALLBACK-CLEANROOM-01', 'OD-MAJ-FALLBACK-NEGCTRL-01'] },
        { contractId: 'MDC-MENH-RULE-E-NONNET/1', decisions: ['OD-MENH-RULE-E-NONNET-01'] },
        { contractId: 'MDC-P2BR-DN-EXT/1', decisions: ['OD-P2BR-DN-TY-NGO-3PAL-01'] },
        { contractId: 'MDC-CT13-06-J1-SUP/1', decisions: ['OD-J1-IZTRO-SUP-EXCERPTS-01'] },
    ]);
    for (const cid of ['MDC-SCOPE009-FORM/1', 'MDC-LEVELC-MAJOR/2', 'MDC-MENH-RULE-E-NONNET/1', 'MDC-P2BR-DN-EXT/1', 'MDC-CT13-06-J1-SUP/1']) {
        assert.equal(r.report.contracts[cid].adopted, false, cid);
    }
    assert.equal(r.report.scopeExtensions[8].active, false);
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

test('synthetic Scope-005 activation on an accepted base unlocks D2P-3 exact allowlist and D5-1A with dual Tuan/Triet guard while keeping non-allowlisted items closed', (t) => {
    const f = repo(t);
    const readRepo = (p) => readFileSync(join(root, p), 'utf8');
    // Put all 5 scope extensions + Scope-004 D2 + all 8 Scope-005 delegated records + paired analysis docs + pins onto synthetic origin/main.
    for (const p of [
        EXT_PATH, EXT2_PATH, EXT3_PATH, EXT4_PATH, EXT5_PATH,
    ]) f.put(p, readRepo(p));
    const activeContracts = ['MDC-D2/1', 'MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1'];
    const pins = [];
    for (const cid of activeContracts) {
        const p = v2DelegatedPathFor(cid);
        const rec = JSON.parse(readRepo(p));
        // Isolated synthetic Git history: a changed reviewedCommit is a new record, not a frozen historical decision.
        // Exercise the current Carbon-only policy rather than re-pinning modified legacy bytes.
        const reg = DELEGATION_INSTRUCTIONS.find(x => x.id === DOMAIN_EXTENSION);
        rec.delegation = { instructionId: reg.id, date: reg.date, channel: reg.channel, ownerLogin: reg.ownerLogin, verbatim: reg.verbatim, signature: null };
        rec.reviewedCommit = f.genesisCommit;
        rec.recordedAt = '2026-12-31T02:00:00.000Z';
        for (const [key, analysis] of Object.entries(rec.analyses)) {
            analysis.provider = 'google';
            analysis.path = `docs/synthetic/${cid.replaceAll('/', '-')}.${key}.md`;
            const body = `B3-DOMAIN/1 ${analysis.role} ${analysis.agentId} ${analysis.model} ${analysis.provider}\nSynthetic ${key} test evidence for ${cid}; not a production review.\n`;
            analysis.sha256 = hash(body);
            f.put(analysis.path, body);
        }
        const txt = JSON.stringify(rec, null, 2) + '\n';
        f.put(p, txt);
        pins.push(hash(txt));
    }
    f.put(V2_PINS_PATH, JSON.stringify(pins, null, 2) + '\n');
    const rev = f.commit();
    f.accept(rev);

    const v1 = loadDomainContractAuthority(f.dir, Date.parse('2026-12-31T12:00:00.000Z')).capability;
    const v2 = resolveDomainContractAuthorityV2({
        readText: (p) => { try { return readFileSync(join(f.dir, p), 'utf8'); } catch { return null; } },
        now: Date.parse('2026-12-31T12:00:00.000Z'),
        trustedBase: f.base(),
        v1Capability: v1,
    });
    for (const cid of activeContracts) assert.deepEqual(v2.report.contracts[cid].problems, [], cid);
    const combined = combineDomainAuthority(v1, v2.capability, { expectedRevisionV2: rev });
    const keys = activeDecisions(combined);
    for (const k of [
        DK.D2P_3, DK.D5_1A, DK.SUP_XIANGSHENG, DK.PRE553_MENH,
        DK.OD_CT13_01, DK.OD_CT13_02, DK.OD_CT13_04, DK.CO1_REPORT_BOTH, DK.OPENING_BEARING,
        DK.OD_MAJ_DERIVED_01, DK.D4_ENTAILMENT_V1, DK.OD_D3_TUHOA_AB, DK.OD_TINHHE_DERIVED_01,
    ]) assert.equal(keys.has(k), true, `expected ${k} active`);

    // 1. D2P-3 unlocks ONLY FD-V07A, FD-V12A, FD-V55A (exact full-definition digest match + source_bound); FD-V07B/V12B/V55B, spoofed identity-only objects, capture_bound, & formulaComparison CONFLICT stay locked.
    for (const id of Object.keys(D2P3_TIER1_ALLOWLIST)) {
        const def = FORMATION_CONFLICT_VARIANTS_V1.find((d) => d.definitionId === id);
        assert.equal(isD2P3Tier1Allowed(def, null), false, `${id} closed without authority`);
        assert.equal(isD2P3Tier1Allowed(def, combined), true, `${id} allowed under D2P-3`);
        assert.equal(isD2P3Tier1Allowed(def, combined, { usage: 'capture_bound' }), false, `${id} capture_bound must stay locked (SEC-02)`);
        assert.equal(isD2P3Tier1Allowed(def, combined, { usage: 'unsourced_peer' }), false, `${id} unsourced_peer must stay locked (SEC-02)`);
        const elig = d2UnitEligibility({ definition: def, evidenceState: 'CONFLICT', authority: combined });
        assert.equal(elig.eligibleForUnit, true, `${id} unit-eligible under D2 + D2P-3: ${JSON.stringify(elig.reasons)}`);
        assert.equal(elig.interpretationAllowed, false);
        // Spoofed identity-only object carrying a copied definitionDigest without readings MUST fail closed (SEC-01 / F3).
        const spoofedIdentity = {
            formationId: def.formationId,
            definitionId: def.definitionId,
            sourceId: def.source.sourceId,
            editionId: def.source.editionId,
            locator: def.source.locator,
            passageDigest: def.source.passageDigest,
            definitionDigest: D2P3_TIER1_ALLOWLIST[id],
            researchDecision: 'CONFLICT',
        };
        assert.equal(isD2P3Tier1Allowed(spoofedIdentity, combined), false, `${id} spoofed identity without readings must fail closed (SEC-01)`);
        const polSpoof = applyD2Policy({
            definition: spoofedIdentity,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            authority: combined,
        });
        assert.equal(polSpoof.status, 'UNRESOLVED', `${id} applyD2Policy must fail closed on spoofed identity without readings`);
        // capture_bound usage MUST fail closed even on the real frozen definition (SEC-02).
        const polCapture = applyD2Policy({
            definition: def,
            readings: [{ label: 'R', status: 'APPLIES' }],
            evidenceState: 'CONFLICT',
            usage: 'capture_bound',
            authority: combined,
        });
        assert.equal(polCapture.status, 'UNRESOLVED', `${id} applyD2Policy capture_bound must fail closed (SEC-02)`);
    }
    for (const id of ['FD-V07B', 'FD-V12B', 'FD-V55B']) {
        const def = FORMATION_CONFLICT_VARIANTS_V1.find((d) => d.definitionId === id);
        assert.equal(isD2P3Tier1Allowed(def, combined), false, `${id} must stay locked`);
        const elig = d2UnitEligibility({ definition: def, evidenceState: 'CONFLICT', authority: combined });
        assert.equal(elig.eligibleForUnit, false, `${id} must not be unit-eligible`);
        assert.ok(elig.reasons.includes('CONFLICT_HOLD'));
    }
    const tampered = { ...FORMATION_CONFLICT_VARIANTS_V1.find((d) => d.definitionId === 'FD-V07A'), formulaComparison: 'CONFLICT' };
    assert.equal(isD2P3Tier1Allowed(tampered, combined), false, 'formulaComparison CONFLICT stays locked');

    // 2. D5-1A unlocks R_SECTION 31-star roster on tu_tuc while dual marker guard holds isTuan/isTriet UNRESOLVED.
    const FUNCTIONS = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
    const MAIN = ['tu_vi', 'thien_phu', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_co', 'thien_luong', 'that_sat', 'pha_quan'];
    const makeChart = (tuTucStars = [], tuTucFlags = {}) => {
        const palaces = FUNCTIONS.map((functionId, i) => ({ functionId, branchId: i + 1, stars: [], ...(functionId === 'tu_tuc' ? tuTucFlags : {}) }));
        const targets = palaces.filter((p) => p.functionId !== 'tu_tuc');
        MAIN.forEach((id, i) => targets[i % targets.length].stars.push({ starId: id, category: getStarById(id).category }));
        palaces.find((p) => p.functionId === 'tu_tuc').stars.push(...tuTucStars.map((id) => ({ starId: id, category: getStarById(id).category })));
        return { palaces };
    };
    const nonRosterOnly = makeChart(['hong_loan']);
    assert.equal(d5S1Trigger(nonRosterOnly).trigger, 'UNRESOLVED', 'fail-closed without capability');
    assert.equal(d5S1Trigger(nonRosterOnly, { capability: combined }).trigger, 'MATCH', 'D5-1A R_SECTION matches non-roster auxiliary');
    const evMatch = d5BorrowingEvidence(nonRosterOnly, { capability: combined });
    assert.equal(evMatch.status, 'BORROWING_CONTEXT_ONLY');
    assert.equal(evMatch.borrowedStarsMutateOccupancy, false);
    assert.equal(evMatch.oppositeStemBorrowed, false);
    assert.equal(evMatch.expertVerified, false);
    assert.equal(evMatch.sourceAuthentication, 'UNRESOLVED');
    assert.equal(evMatch.publication, 'WITHHELD');
    // Tuan/Triet boolean flags without marker star objects MUST hold UNRESOLVED!
    for (const flags of [{ isTuan: true }, { isTriet: true }]) {
        const flagged = makeChart(['hong_loan'], flags);
        const trig = d5S1Trigger(flagged, { capability: combined });
        assert.equal(trig.trigger, 'UNRESOLVED', JSON.stringify(flags));
        assert.equal(trig.reason, 'D5_MARKER_READING_OPEN');
        assert.equal(d5BorrowingEvidence(flagged, { capability: combined }).status, 'UNRESOLVED_D5');
    }
    assert.equal(d5S1Trigger(makeChart(['thien_hinh']), { capability: combined }).trigger, 'NO_MATCH', 'roster star occupies R_SECTION');
    assert.equal(d245Authority(combined).holds.includes('D5_NOT_ADOPTED'), false);
});
