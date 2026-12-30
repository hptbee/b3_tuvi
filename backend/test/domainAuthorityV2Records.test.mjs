// Real AUTHORITY_V2 records against the real repository history. The candidate base is this checkout's own HEAD, accepted only
// inside a private shared clone whose refs/remotes/origin/main is set to HEAD for the test. The records are on actual origin/main
// (first at merge 8bb26890, #530; MDC-P2BR/1 at merge d539bf6e, #606; MDC-SUPCTX/1 S1-S3 at merge 048371b3, #854). v3Runtime.js loads the v2 lane
// at 048371b3 (V3_DOMAIN_AUTHORITY_V2_BASE).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { activeDecisionsV2 } from '../src/knowledge/semantics/domainContracts/authorityV2.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const EXPECTED = ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D3/1#L-10',
    ...['P2-HAO', 'P2-J2-604', 'P2-JI', 'P2-KIAN', 'P2-KONG', 'P2-RECIPROCAL', 'P2-SHA', 'P2-SISHA', 'P2-XIANGSHENG-ZHI'].map(d => `MDC-P2SETS/1#${d}`)].sort();
const SCOPED = ['MDC-D1-D6/1', 'MDC-D3/1', 'MDC-P2SETS/1'];
// One-off MDC-P2BR/1 (OD-D1D6-P2-02, #606): active only at a base that carries scope extension 001, its record and both pins.
const P2BR_KEYS = ['MDC-P2BR/1#P2-BR', 'MDC-P2BR/1#P2-BR-DN', 'MDC-P2BR/1#P2-D6-LABELS'];
const WITH_P2BR = [...EXPECTED, ...P2BR_KEYS].sort();
const carriesP2BR = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/P2-BR.adoption.v2.json'], { encoding: 'utf8' }).trim() !== '';
// One-off MDC-SUPCTX/1 (OD-SUPCTX-W7-01, #852): S1, S2, S3 (S4 deferred); active only at a base carrying scope extension 002, its record and pins.
const SUPCTX_KEYS = ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE'];
const WITH_SUPCTX = [...WITH_P2BR, ...SUPCTX_KEYS].sort();
const carriesSUPCTX = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Tier-1 supporting contracts (OD-SUP-TIER1-01, #1026): MDC-SUPBR/1 S1, MDC-SUPSET/1 S1-S3, MDC-SUPGRP/1 S1; active only at a base carrying scope-003, records and pins.
const TIER1_KEYS = ['MDC-SUPBR/1#SUP-BR', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA', 'MDC-SUPGRP/1#SUP-GRP'];
const WITH_TIER1 = [...WITH_SUPCTX, ...TIER1_KEYS].sort();
const carriesSUPBR = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/SUPBR.adoption.v2.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-004 Carbon High AI-delegated contracts (OD-DOM-CLUSTERS-94-01 / OD-DEL-CARBON-ULTIMATE-01, #1048); active only at a base carrying scope-004, records and pins.
const SCOPE004_CONTRACTS = ['MDC-P2-HAO/1', 'MDC-COSTAR/1', 'MDC-SUPBR-EXT/1', 'MDC-SPEC-AUX-VAR/1', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1', 'MDC-LEVELC/1'];
const SCOPE004_KEYS = [
    'MDC-P2-HAO/1#OD-P2-HAO-01', 'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
    'MDC-COSTAR/1#OD-COSTAR-PAIRING-01', 'MDC-COSTAR/1#OD-P3-COSTARS', 'MDC-COSTAR/1#OD-Q1-COSTAR-01',
    'MDC-COSTAR/1#OD-SUP-VERB-HAO-01', 'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT', 'MDC-COSTAR/1#OD-SUP-THAN-01',
    'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01', 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D4/1#D4-A', 'MDC-D7/1#D7-LN1',
    'MDC-LEVELC/1#OD-SUP-DERIVED-01',
];
const WITH_SCOPE004 = [...WITH_TIER1, ...SCOPE004_KEYS].sort();
const carriesSCOPE004 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-005 Carbon High AI-delegated contracts (OD-DOM-PHASE3-SCOPE005-01 / OD-DEL-CARBON-PHASE3-01, #1063); active only at a base carrying scope-005, records and pins.
const SCOPE005_CONTRACTS = ['MDC-D2P3/1', 'MDC-D5/1', 'MDC-SUPCTX-S4/1', 'MDC-CT13/1', 'MDC-LEVELC-MAJOR/1', 'MDC-D4-ENTAIL/1', 'MDC-D3-TUHOA/1', 'MDC-TINHHE-DERIVED/1'];
const SCOPE005_KEYS = [
    'MDC-D2P3/1#D2P-3',
    'MDC-D5/1#D5-1A',
    'MDC-SUPCTX-S4/1#SUP-XIANGSHENG', 'MDC-SUPCTX-S4/1#PRE553-MENH',
    'MDC-CT13/1#OD-CT13-01', 'MDC-CT13/1#OD-CT13-02', 'MDC-CT13/1#OD-CT13-04', 'MDC-CT13/1#CO1-REPORT-BOTH', 'MDC-CT13/1#OPENING-BEARING',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
    'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1',
    'MDC-D3-TUHOA/1#OD-D3-TUHOA-AB',
    'MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01',
];
const WITH_SCOPE005 = [...WITH_SCOPE004, ...SCOPE005_KEYS].sort();
const carriesSCOPE005 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-006 Carbon High AI-delegated contracts (OD-DOM-PHASE6C-7B-SCOPE006-01 / OD-DEL-CARBON-PHASE6C-7B-01, #1149).
const SCOPE006_CONTRACTS = ['MDC-LEVELC/2', 'MDC-SCOPE006-FORM/2', 'MDC-D4-SUMMARY/1', 'MDC-D5-MENH-STRUCT/1', 'MDC-D7-ASSESS/1'];
const SCOPE006_KEYS = [
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01',
    'MDC-SCOPE006-FORM/2#S6-D2P3-EXT', 'MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    'MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL', 'MDC-SCOPE006-FORM/2#S6-SP01-KONG', 'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    'MDC-D4-SUMMARY/1#D4-SUMMARY-V1', 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1', 'MDC-D7-ASSESS/1#D7-ASSESS-V1',
];
const WITH_SCOPE006 = [...WITH_SCOPE005, ...SCOPE006_KEYS].sort();
const carriesSCOPE006 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-007 Carbon High AI-delegated contracts (OD-DOM-W11-SCOPE007-01 / OWNER-DELEGATION-2026-12-27, #1149).
const SCOPE007_CONTRACTS = ['MDC-BR-COMPLETE/1', 'MDC-SCOPE007-FORM/1'];
const SCOPE007_KEYS = [
    'MDC-BR-COMPLETE/1#BR-MV-PAIR',
    'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
];
const WITH_SCOPE007 = [...WITH_SCOPE006, ...SCOPE007_KEYS].sort();
const carriesSCOPE007 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-008 Carbon High AI-delegated contracts (OD-DEL-CARBON-PHASE10-01 / OWNER-DELEGATION-2026-12-29, #1149).
const SCOPE008_CONTRACTS = ['MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1'];
const SCOPE008_KEYS = [
    'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
    'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
    'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',
];
const WITH_SCOPE008 = [...WITH_SCOPE007, ...SCOPE008_KEYS].sort();
const carriesSCOPE008 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json'], { encoding: 'utf8' }).trim() !== '';
// One-off Scope-009 Carbon High AI-delegated contracts (OD-DEL-CARBON-PHASE13-01 / OWNER-DELEGATION-2026-12-30, #1149).
const SCOPE009_CONTRACTS = ['MDC-SCOPE009-FORM/1', 'MDC-LEVELC-MAJOR/2', 'MDC-MENH-RULE-E-NONNET/1', 'MDC-P2BR-DN-EXT/1', 'MDC-CT13-06-J1-SUP/1'];
const SCOPE009_KEYS = [
    'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC',
    'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
    'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
    'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
    'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-PEER-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-CLEANROOM-01',
    'MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-NEGCTRL-01',
    'MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01',
    'MDC-P2BR-DN-EXT/1#OD-P2BR-DN-TY-NGO-3PAL-01',
    'MDC-CT13-06-J1-SUP/1#OD-J1-IZTRO-SUP-EXCERPTS-01',
];
const WITH_SCOPE009 = [...WITH_SCOPE008, ...SCOPE009_KEYS].sort();
const carriesSCOPE009 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json'], { encoding: 'utf8' }).trim() !== '';

function candidate(t) {
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const dir = mkdtempSync(join(tmpdir(), 'b3-v2-records-')); t.after(() => rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', root, dir], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', head], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });
    return { dir, head };
}

test('v2 records at this HEAD as a candidate accepted base activate exactly the scoped decisions; v1 stays invalid, so no ambiguity', t => {
    const { dir, head } = candidate(t);
    const v1 = loadDomainContractAuthority(root, Date.now(), { trustedBase: makeTrustedBase({ repoRoot: dir, revision: head }) });
    for (const id of SCOPED) {
        assert.equal(v1.report.contracts[id].adopted, false, id);
        assert(v1.report.contracts[id].problems.some(p => p.code === 'ADOPTION_HISTORY_INVALID'), id);
    }
    assert.equal([...activeDecisions(v1.capability)].some(k => SCOPED.some(id => k.startsWith(`${id}#`))), false);
    const r = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: v1.capability });
    for (const id of SCOPED) assert.deepEqual(r.report.contracts[id].problems, [], id);
    const expectedHead = carriesSCOPE009(head) ? WITH_SCOPE009 : carriesSCOPE008(head) ? WITH_SCOPE008 : carriesSCOPE007(head) ? WITH_SCOPE007 : carriesSCOPE006(head) ? WITH_SCOPE006 : carriesSCOPE005(head) ? WITH_SCOPE005 : carriesSCOPE004(head) ? WITH_SCOPE004 : carriesSUPBR(head) ? WITH_TIER1 : carriesSUPCTX(head) ? WITH_SUPCTX : carriesP2BR(head) ? WITH_P2BR : EXPECTED;
    if (carriesP2BR(head)) assert.deepEqual(r.report.contracts['MDC-P2BR/1'].problems, []);
    if (carriesSUPCTX(head)) {
        assert.deepEqual(r.report.contracts['MDC-SUPCTX/1'].problems, []);
        assert.equal(expectedHead.includes('MDC-SUPCTX/1#SUP-XIANGSHENG'), false, 'SUP-XIANGSHENG (S4) was deferred in OD-SUPCTX-W7-01');
    }
    if (carriesSUPBR(head)) {
        for (const id of ['MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1']) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE004(head)) {
        for (const id of SCOPE004_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE005(head)) {
        for (const id of SCOPE005_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE006(head)) {
        for (const id of SCOPE006_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE007(head)) {
        for (const id of SCOPE007_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE008(head)) {
        for (const id of SCOPE008_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    if (carriesSCOPE009(head)) {
        for (const id of SCOPE009_CONTRACTS) assert.deepEqual(r.report.contracts[id].problems, [], id);
    }
    assert.deepEqual([...activeDecisionsV2(r.capability)].sort(), expectedHead);
    assert.deepEqual(r.report.decisions, expectedHead);
    assert.equal(EXPECTED.includes('MDC-D1-D6/1#D6'), false, 'D6 (S3) was not selected in v1 and is not re-selected');
});

test('the real repository activates the v2 records on actual origin/main (main since merge 8bb26890, #530) and refuses a main commit before them', () => {
    const v2Base = (revision) => { try { return makeTrustedBaseV2({ repoRoot: root, revision }); } catch { return null; } };
    const v1 = loadDomainContractAuthority(root, Date.now()).capability;
    const at = (revision) => [...activeDecisionsV2(loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: v2Base(revision), v1Capability: v1 }).capability)].sort();
    const accepted = execFileSync('git', ['-C', root, 'rev-parse', 'refs/remotes/origin/main'], { encoding: 'utf8' }).trim();
    const merge = '8bb26890320da7fd7cf233428b1127339a704995';
    // Actual origin/main and the reviewed merge that first carried the records on the main line both activate exactly the v2 decisions.
    assert.deepEqual(at(accepted), carriesSCOPE009(accepted) ? WITH_SCOPE009 : carriesSCOPE008(accepted) ? WITH_SCOPE008 : carriesSCOPE007(accepted) ? WITH_SCOPE007 : carriesSCOPE006(accepted) ? WITH_SCOPE006 : carriesSCOPE005(accepted) ? WITH_SCOPE005 : carriesSCOPE004(accepted) ? WITH_SCOPE004 : carriesSUPBR(accepted) ? WITH_TIER1 : carriesSUPCTX(accepted) ? WITH_SUPCTX : carriesP2BR(accepted) ? WITH_P2BR : EXPECTED);
    assert.deepEqual(at(merge), EXPECTED);
    // The #606 merge (previous v2 base) adds the three MDC-P2BR/1 decisions; #854 merge (current v2 base) adds the three MDC-SUPCTX/1 decisions.
    assert.deepEqual(at('d539bf6e1f1c0464b448273265ad5457e93b8864'), WITH_P2BR);
    assert.deepEqual(at('048371b397227c5c585fb26be3c106e1a71eddd7'), WITH_SUPCTX);
    assert.deepEqual(at('84b94e339e3cecacdf661e5ed07ff06caca3804c'), WITH_TIER1);
    assert.deepEqual(at('e66d483bd6d244bee657a0181f06be2f9faf6b64'), WITH_SCOPE004);
    assert.deepEqual(at('fd6c5e1ad851531c5b3273fdcfc70be535bb4759'), WITH_SCOPE005);
    assert.deepEqual(at('53879db4082ff49a0860aa35b3f38ff3624d7b61'), WITH_SCOPE006);
    assert.deepEqual(at('cef7ab004cc4688c225f8e1d76e8c8da6d89ff17'), WITH_SCOPE007);
    assert.deepEqual(at('a4d1dd919f99771bd0484d9f01517e79edc9de9e'), WITH_SCOPE008);
    assert.deepEqual(at('74af4ae876120e995cf869c94bcddac5d2725d35'), WITH_SCOPE009);
    // The main-line commit before that merge (its first parent) has no genesis or v2 records: nothing is active.
    const before = execFileSync('git', ['-C', root, 'rev-parse', `${merge}^1`], { encoding: 'utf8' }).trim();
    assert.deepEqual(at(before), []);
    // No trusted base at all: nothing is active.
    assert.deepEqual([...activeDecisionsV2(loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: null, v1Capability: v1 }).capability)], []);
});
