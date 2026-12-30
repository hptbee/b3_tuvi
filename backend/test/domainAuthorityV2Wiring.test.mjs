// AUTHORITY_V2 wiring into the public V3 runtime (switched ON at merge 8bb26890, #530; moved to #606 merge d539bf6e for MDC-P2BR/1;
// moved to #854 merge 048371b3 for the one-off MDC-SUPCTX/1 S1-S3 scope extension and owner record, OD-SUPCTX-W7-01).
// Candidate-base cases use a base injected ONLY through the existing test seam (loadPublishedDomainAuthority's revision
// parameters / createV3ReleaseRuntime's domainAuthority option), inside a private shared clone whose refs/remotes/origin/main is
// set to this checkout's HEAD. The production pin is asserted to be exactly the reviewed SHA; an explicit null base is the lane-off control.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readV3Inputs, deriveV3Release, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import { createV3ReleaseRuntime, loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { DECISIONS2_UNIT_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { inspectAuthority, activeDecisions, authorityMode, decisionLanes, simulationExtras, COMBINED_AUTHORITY_MODE, DECISION_LANES, __claimCombinedAuthorityMinter } from '../src/knowledge/semantics/domainContracts/authority.js';
import { inspectAuthorityV2, activeDecisionsV2, profileApprovalV2 } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { combineDomainAuthority } from '../src/knowledge/semantics/domainContracts/authorityCombined.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { aiFixtureTexts } from './fixtures/aiReleaseFixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const V2_EXPECTED = ['MDC-D1-D6/1#D1', 'MDC-D1-D6/1#DN-COMBINED', 'MDC-D3/1#L-10',
    ...['P2-HAO', 'P2-J2-604', 'P2-JI', 'P2-KIAN', 'P2-KONG', 'P2-RECIPROCAL', 'P2-SHA', 'P2-SISHA', 'P2-XIANGSHENG-ZHI'].map(d => `MDC-P2SETS/1#${d}`),
    ...['P2-BR', 'P2-BR-DN', 'P2-D6-LABELS'].map(d => `MDC-P2BR/1#${d}`)].sort();
const V2_SUPCTX = ['SUP-EX1', 'SUP-SOLO', 'SUP-ZONE'].map(d => `MDC-SUPCTX/1#${d}`);
const V2_WITH_SUPCTX = [...V2_EXPECTED, ...V2_SUPCTX].sort();
const carriesSUPCTX = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json'], { encoding: 'utf8' }).trim() !== '';
const V2_TIER1 = ['MDC-SUPBR/1#SUP-BR', 'MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA', 'MDC-SUPGRP/1#SUP-GRP'];
const V2_WITH_TIER1 = [...V2_WITH_SUPCTX, ...V2_TIER1].sort();
const carriesSUPBR = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/SUPBR.adoption.v2.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE004 = [
    'MDC-P2-HAO/1#OD-P2-HAO-01', 'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
    'MDC-COSTAR/1#OD-COSTAR-PAIRING-01', 'MDC-COSTAR/1#OD-P3-COSTARS', 'MDC-COSTAR/1#OD-Q1-COSTAR-01',
    'MDC-COSTAR/1#OD-SUP-VERB-HAO-01', 'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT', 'MDC-COSTAR/1#OD-SUP-THAN-01',
    'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01', 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT', 'MDC-D4/1#D4-A', 'MDC-D7/1#D7-LN1',
    'MDC-LEVELC/1#OD-SUP-DERIVED-01',
];
const V2_WITH_SCOPE004 = [...V2_WITH_TIER1, ...V2_SCOPE004].sort();
const carriesSCOPE004 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE005 = [
    'MDC-D2P3/1#D2P-3',
    'MDC-D5/1#D5-1A',
    'MDC-SUPCTX-S4/1#SUP-XIANGSHENG', 'MDC-SUPCTX-S4/1#PRE553-MENH',
    'MDC-CT13/1#OD-CT13-01', 'MDC-CT13/1#OD-CT13-02', 'MDC-CT13/1#OD-CT13-04', 'MDC-CT13/1#CO1-REPORT-BOTH', 'MDC-CT13/1#OPENING-BEARING',
    'MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01',
    'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1',
    'MDC-D3-TUHOA/1#OD-D3-TUHOA-AB',
    'MDC-TINHHE-DERIVED/1#OD-TINHHE-DERIVED-01',
];
const V2_WITH_SCOPE005 = [...V2_WITH_SCOPE004, ...V2_SCOPE005].sort();
const carriesSCOPE005 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE006 = [
    'MDC-LEVELC/2#OD-SUP-FALLBACK-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-PEER-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-CLEANROOM-01', 'MDC-LEVELC/2#OD-SUP-FALLBACK-NEGCTRL-01',
    'MDC-SCOPE006-FORM/2#S6-D2P3-EXT', 'MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP', 'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    'MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL', 'MDC-SCOPE006-FORM/2#S6-SP01-KONG', 'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    'MDC-D4-SUMMARY/1#D4-SUMMARY-V1', 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1', 'MDC-D7-ASSESS/1#D7-ASSESS-V1',
];
const V2_WITH_SCOPE006 = [...V2_WITH_SCOPE005, ...V2_SCOPE006].sort();
const carriesSCOPE006 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE007 = [
    'MDC-BR-COMPLETE/1#BR-MV-PAIR',
    'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
];
const V2_WITH_SCOPE007 = [...V2_WITH_SCOPE006, ...V2_SCOPE007].sort();
const carriesSCOPE007 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE008 = [
    'MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG',
    'MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL',
    'MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET',
];
const V2_WITH_SCOPE008 = [...V2_WITH_SCOPE007, ...V2_SCOPE008].sort();
const carriesSCOPE008 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json'], { encoding: 'utf8' }).trim() !== '';
const V2_SCOPE009 = [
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
const V2_WITH_SCOPE009 = [...V2_WITH_SCOPE008, ...V2_SCOPE009].sort();
const carriesSCOPE009 = (revision) => execFileSync('git', ['-C', root, 'ls-tree', '--name-only', revision, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json'], { encoding: 'utf8' }).trim() !== '';
// The 12 decisions of the first v2 base (8bb26890, #530), before the one-off MDC-P2BR/1 adoption (#606).
const V2_FIRST = V2_EXPECTED.filter(k => !k.startsWith('MDC-P2BR/1#'));
const FIRST_V2_MERGE = '8bb26890320da7fd7cf233428b1127339a704995';
const V1_ONLY = k => k.startsWith('MDC-D8/1#') || k.startsWith('MDC-D8A/1#');

let shared = null;
function candidate() {
    if (shared) return shared;
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-v2-wiring-'));
    process.once('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', head], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });
    shared = { dir, head };
    return shared;
}

// Reviewed AUTHORITY_V2 base: merge of #1184, carrying v2 genesis, records, scope extensions 001..008, and 34-pin adoptionPins.v2.json.
const REVIEWED_V2_BASE = 'a4d1dd919f99771bd0484d9f01517e79edc9de9e';
// Previous AUTHORITY_V2 base (#606 merge): carries genesis, P2-BR (scope-001) and earlier 12, before MDC-SUPCTX/1.
const PREV_V2_BASE = 'd539bf6e1f1c0464b448273265ad5457e93b8864';

test('production pin: V3_DOMAIN_AUTHORITY_V2_BASE is exactly the reviewed SHA and the published loader returns the combined capability', () => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, REVIEWED_V2_BASE);
    const src = fs.readFileSync(path.join(root, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
    assert.match(src, /^export const V3_DOMAIN_AUTHORITY_V2_BASE='a4d1dd919f99771bd0484d9f01517e79edc9de9e';$/m);
    assert.doesNotMatch(src, /process\.env|argv/);
    // The real checkout yields null (Git-less, shallow, base not accepted) or, when v1 opens, the combined capability on the reviewed bases.
    const cap = loadPublishedDomainAuthority(root, Date.now());
    if (cap !== null) {
        assert.equal(authorityMode(cap), COMBINED_AUTHORITY_MODE);
        assert.equal(inspectAuthority(cap).trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE);
        assert.equal(inspectAuthority(cap).trustedBaseRevisionV2, REVIEWED_V2_BASE);
    }
    // In an accepted clone the default loader is the combined capability on the reviewed base: v1 plus 18 v2 decisions (12 + MDC-P2BR/1 + MDC-SUPCTX/1 S1-S3).
    const { dir } = candidate();
    const published = loadPublishedDomainAuthority(dir, Date.now());
    assert.equal(authorityMode(published), COMBINED_AUTHORITY_MODE);
    assert.equal(inspectAuthority(published).trustedBaseRevisionV2, REVIEWED_V2_BASE);
    // Lane-off control: an explicit null v2 base never consults the v2 lane and yields the pure v1 capability.
    const v1Explicit = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
    assert.equal(authorityMode(v1Explicit), 'OWNER_ADOPTION');
    assert.ok([...activeDecisions(v1Explicit)].every(V1_ONLY));
    assert.equal(inspectAuthority(v1Explicit).decisionLanes, undefined);
    assert.deepEqual([...activeDecisions(published)].sort(), [...activeDecisions(v1Explicit), ...V2_WITH_SCOPE008].sort());
    // Previous v2 base (#606 merge) carries MDC-P2BR/1 and earlier 12, never MDC-SUPCTX/1; its first parent carries only the first 12.
    assert.deepEqual([...activeDecisions(loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PREV_V2_BASE))].sort(), [...activeDecisions(v1Explicit), ...V2_EXPECTED].sort());
    const pre606 = execFileSync('git', ['-C', dir, 'rev-parse', `${PREV_V2_BASE}^1`], { encoding: 'utf8' }).trim();
    assert.deepEqual([...activeDecisions(loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, pre606))].sort(), [...activeDecisions(v1Explicit), ...V2_FIRST].sort());
    // The main-line commit before the first v2 merge (without the v2 records) is refused as a v2 base: v1 unchanged.
    const before = execFileSync('git', ['-C', dir, 'rev-parse', `${FIRST_V2_MERGE}^1`], { encoding: 'utf8' }).trim();
    const refused = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, before);
    assert.equal(authorityMode(refused), 'OWNER_ADOPTION');
    assert.deepEqual([...activeDecisions(refused)].sort(), [...activeDecisions(v1Explicit)].sort());
});

test('candidate base: the combined capability activates exactly the candidate v2 decisions plus v1 D-8/D-8A, with lane provenance', () => {
    const { dir, head } = candidate();
    const v2Head = carriesSCOPE009(head) ? V2_WITH_SCOPE009 : carriesSCOPE008(head) ? V2_WITH_SCOPE008 : carriesSCOPE007(head) ? V2_WITH_SCOPE007 : carriesSCOPE006(head) ? V2_WITH_SCOPE006 : carriesSCOPE005(head) ? V2_WITH_SCOPE005 : carriesSCOPE004(head) ? V2_WITH_SCOPE004 : carriesSUPBR(head) ? V2_WITH_TIER1 : carriesSUPCTX(head) ? V2_WITH_SUPCTX : V2_EXPECTED;
    const v1 = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
    const cap = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head);
    const report = inspectAuthority(cap);
    assert.equal(report.mode, COMBINED_AUTHORITY_MODE);
    assert.equal(authorityMode(cap), COMBINED_AUTHORITY_MODE);
    assert.equal(report.trustedBaseRevision, V3_DOMAIN_AUTHORITY_BASE); assert.equal(report.trustedBaseRevisionV2, head); assert.equal(report.simulated, false);
    const v1Keys = [...activeDecisions(v1)].sort();
    assert.ok(v1Keys.length > 0 && v1Keys.every(V1_ONLY));
    assert.deepEqual([...activeDecisions(cap)].sort(), [...v1Keys, ...v2Head].sort());
    const lanes = decisionLanes(cap);
    for (const k of v2Head) assert.equal(lanes[k], DECISION_LANES.V2, k);
    for (const k of v1Keys) assert.equal(lanes[k], DECISION_LANES.V1, k);
    if (carriesSUPCTX(head)) assert.equal(lanes['MDC-SUPCTX/1#SUP-XIANGSHENG'], undefined);
    // D-1 profile approval: carried from the v2 delegated D-1 record with the same validation and the same in-memory profile set.
    const profiles = simulationExtras(cap)?.d1Profiles;
    assert.equal(profiles?.['w2-iztro-juan2']?.approval?.status, 'approved');
    assert.equal(profiles['w2-iztro-juan2'].approval.ref, 'M3-D1-D6.ai-delegated'); // the v2 record keeps the v1 record id (same schema)
});

test('candidate base: a D-3 / P2-SETS-dependent palace record is served only under the combined capability', () => {
    const { dir, head } = candidate();
    const combined = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head);
    const v1 = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
    const inputs = readV3Inputs(), packet = JSON.parse(inputs.packet);
    const texts = aiFixtureTexts(V3_LIBRARY, inputs.packet, { approve: DECISIONS2_UNIT_IDS.map(tokenOf) });
    const artifactText = JSON.stringify(deriveV3Release(texts).artifact);
    const on = createV3ReleaseRuntime(texts, artifactText, { root, domainAuthority: () => combined });
    const v1Only = createV3ReleaseRuntime(texts, artifactText, { root, domainAuthority: () => v1 });
    const w = JSON.parse(fs.readFileSync(`${root}docs/knowledge/research/v3-p2-tai-bach-units-d2/witness-inputs.json`, 'utf8'));
    const served = [];
    for (const c of w.cases) {
        if (!DECISIONS2_UNIT_IDS.includes(c.unitId) || !c.input || c.expected !== 'APPLIES' || c.id.includes('#opposite_only')) continue;
        const record = packet.records.find(r => r.starId === tokenOf(c.unitId));
        const [, starId, palaceId] = c.unitId.split(':');
        const mine = dto => dto.interpretations.filter(i => i.paragraphs[0] === record.publicContent.paragraphs[0]);
        const input = { ...c.input, name: '' };
        const got = mine(on.interpret(input, { starId, palaceId }));
        assert.equal(mine(v1Only.interpret(input, { starId, palaceId })).length, 0, `${c.id} not served under v1 alone`);
        if (got.length) { assert.equal(got[0].applicability, 'APPLIES'); served.push(c.id); }
    }
    assert.ok(served.length >= 1, 'at least one D-3/P2-SETS-dependent witness lifted and served');
    console.log(`v2 wiring lift: ${served.join(', ')}`);
});

test('negative: forged combined capability, raw v2 to v1 helpers, combined as v1 evidence, ambiguity, v2 error closes v2 only', () => {
    const { dir, head } = candidate();
    const combined = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, head);
    const forged = Object.freeze({ kind: 'b3-domain-contract-authority' });
    assert.equal(inspectAuthority(forged), null); assert.equal(activeDecisions(forged).size, 0); assert.equal(decisionLanes(forged), null);
    assert.equal(inspectAuthority({ ...combined }), null);
    // the combined minter is claimed once by authorityCombined.js
    assert.throws(() => __claimCombinedAuthorityMinter(), /COMBINED_MINTER_ALREADY_CLAIMED/);
    const v1 = loadDomainContractAuthority(root, Date.now(), { trustedBase: makeTrustedBase({ repoRoot: dir, revision: V3_DOMAIN_AUTHORITY_BASE }) }).capability;
    const v2 = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: v1 });
    // raw v2 capability is still refused by v1 helpers and vice versa
    assert.equal(inspectAuthority(v2.capability), null); assert.equal(activeDecisions(v2.capability).size, 0);
    assert.equal(inspectAuthorityV2(v1), null); assert.equal(inspectAuthorityV2(combined), null);
    assert.deepEqual([...activeDecisionsV2(v2.capability)].sort(), carriesSCOPE009(head) ? V2_WITH_SCOPE009 : carriesSCOPE008(head) ? V2_WITH_SCOPE008 : carriesSCOPE007(head) ? V2_WITH_SCOPE007 : carriesSCOPE006(head) ? V2_WITH_SCOPE006 : carriesSCOPE005(head) ? V2_WITH_SCOPE005 : carriesSCOPE004(head) ? V2_WITH_SCOPE004 : carriesSUPBR(head) ? V2_WITH_TIER1 : carriesSUPCTX(head) ? V2_WITH_SUPCTX : V2_EXPECTED);
    assert.ok(profileApprovalV2(v2.capability));
    // a combined capability is not v1 evidence for the v2 ambiguity rule
    const again = loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: combined });
    assert.equal(activeDecisionsV2(again.capability).size, 0);
    // combiner refuses forged / simulated / wrong-base inputs
    assert.throws(() => combineDomainAuthority(v1, forged, { expectedRevisionV2: head }), /COMBINED_V2_INVALID/);
    assert.throws(() => combineDomainAuthority(v1, v2.capability, { expectedRevisionV2: '0'.repeat(40) }), /BASE_MISMATCH/);
    assert.throws(() => combineDomainAuthority(forged, v2.capability, { expectedRevisionV2: head }), /COMBINED_V1_INVALID/);
    assert.throws(() => combineDomainAuthority(createSimulatedAdoption(), v2.capability, { expectedRevisionV2: head }), /COMBINED_V1_INVALID/);
    assert.throws(() => combineDomainAuthority(combined, v2.capability, { expectedRevisionV2: head }), /COMBINED_V1_INVALID/);
    // ambiguity: a v1 capability already active for a v2 contract closes the v2 lane for it (resolver) and the combiner refuses it too
    const simV1 = createSimulatedAdoption({ decisions: ['MDC-D3/1#L-10'] });
    assert.equal(activeDecisionsV2(loadDomainContractAuthorityV2(root, Date.now(), { trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: head }), v1Capability: simV1 }).capability).size, 0);
    const v1Base = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
    // v2 errors (refused base, bad SHA) close the whole v2 contribution and leave v1 unchanged
    for (const bad of ['0'.repeat(40), 'HEAD', 'not-a-sha']) {
        const cap = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, bad);
        assert.equal(authorityMode(cap), 'OWNER_ADOPTION', bad);
        assert.deepEqual([...activeDecisions(cap)].sort(), [...activeDecisions(v1Base)].sort(), bad);
    }
    // v1 closed => v2 never opens anything
    assert.equal(loadPublishedDomainAuthority(dir, Date.now(), '0'.repeat(40), head), null);
});

test('static: only authorityCombined.js claims the combined minter', () => {
    const walk = (d, out = []) => { for (const n of fs.readdirSync(d)) { const f = path.join(d, n); if (fs.statSync(f).isDirectory()) { if (n !== 'node_modules') walk(f, out); } else if (/\.(m?js)$/.test(n)) out.push(f); } return out; };
    const users = [...walk(path.join(root, 'backend/src')), ...walk(path.join(root, 'scripts'))]
        .filter(f => fs.readFileSync(f, 'utf8').includes('__claimCombinedAuthorityMinter('))
        .map(f => path.relative(root, f).replaceAll('\\', '/')).sort();
    assert.deepEqual(users, ['backend/src/knowledge/semantics/domainContracts/authority.js', 'backend/src/knowledge/semantics/domainContracts/authorityCombined.js']);
});
