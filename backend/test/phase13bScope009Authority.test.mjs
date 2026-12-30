// Focused Phase 13B (P13B-07) verification suite for AUTHORITY_V2 Scope-009 Adoption PR A:
// 1. Live V3_DOMAIN_AUTHORITY_V2_BASE stays a4d1dd91 (74 active keys = 2 V1 + 72 V2; 0 Scope-009 keys active before Base-Move PR B).
// 2. Simulating an accepted candidate base on Commit 2 activates all 5 Scope-009 contracts (84 V2 + 2 V1 = 86 total active keys, 0 problems).
// 3. Under that accepted Scope-009 capability, isScope009FormationAuthorized authorizes all 8/8 unlockable Category-C formations and rejects
//    all 5/5 fail-closed WITHHELD definitions, quan_loc on FD-V05A/FD-V38B, missing markersKnown, banned conventions, and tampered digests,
//    while SCOPE006_DEFINITION_PROFILES (29) and isScope006CapabilityAuthorized remain untouched.
// 4. Negative controls reject tampered spec/doc/evidence digests, unregistered delegations, and non-independent agentIds; j1-contract-proposal.v1.json
//    stays byte-identical and INERT; frozen P2_REACHABLE_DECISION_KEYS and SUPPORTING_REACHABLE_DECISION_KEYS remain untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import {
    ALL_DECISION_KEYS,
    CONTRACTS,
    DK,
    J1_SUP_REACHABLE_DECISION_KEYS,
    P2BR_DN_EXT_PALACES,
    P2BR_DN_EXT_REACHABLE_DECISION_KEYS,
    P2_REACHABLE_DECISION_KEYS,
    SUPPORTING_REACHABLE_DECISION_KEYS,
    contractById,
    specOf,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { activeDecisions, decisionLanes, DECISION_LANES } from '../src/knowledge/semantics/domainContracts/authority.js';
import { activeDecisionsV2, V2_SCOPE_EXTENSIONS, v2DelegatedPathFor } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { DELEGATION_INSTRUCTIONS, delegatedRecordProblems } from '../src/knowledge/semantics/domainContracts/delegatedDecision.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import {
    SCOPE006_DEFINITION_PROFILES,
    SCOPE009_DEFINITION_PROFILES,
    SCOPE009_FAIL_CLOSED_HELD_IDS,
    canonicalDefDigest,
    isScope006CapabilityAuthorized,
    isScope009FormationAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { V3_V2_SCOPE_EXTENSIONS } from '../src/knowledge/v3Release/v3Inputs.js';
import * as defsMod from '../src/knowledge/semantics/formationsV3/definitions.js';
import * as catV1 from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import * as catV2 from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import * as catW1 from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import * as catW1Ext from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const readRepo = (rel) => readFileSync(join(root, rel), 'utf8');
const lfSha = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n'), 'utf8').digest('hex');

const SCOPE009_CONTRACT_IDS = Object.freeze([
    'MDC-SCOPE009-FORM/1',
    'MDC-LEVELC-MAJOR/2',
    'MDC-MENH-RULE-E-NONNET/1',
    'MDC-P2BR-DN-EXT/1',
    'MDC-CT13-06-J1-SUP/1',
]);

const SCOPE009_KEYS = Object.freeze([
    DK.S9_HOIHOP_TPTC,
    DK.S9_PREFACE_BREAKERS,
    DK.S9_BARE_LOC_TON,
    DK.S9_MULTI_SCHOOL_CONTESTED,
    DK.S9_COMBO19_MENH_ANCHOR,
    DK.OD_MAJ_FALLBACK_01,
    DK.OD_MAJ_FALLBACK_PEER_01,
    DK.OD_MAJ_FALLBACK_CLEANROOM_01,
    DK.OD_MAJ_FALLBACK_NEGCTRL_01,
    DK.OD_MENH_RULE_E_NONNET_01,
    DK.OD_P2BR_DN_TY_NGO_3PAL_01,
    DK.OD_J1_IZTRO_SUP_EXCERPTS_01,
]);

const SCOPE009_COMMIT2_PATHS = Object.freeze([
    'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
    'backend/src/knowledge/semantics/domainContracts/authorityV2.js',
    'backend/src/knowledge/semantics/domainContracts/delegatedDecision.js',
    'backend/src/knowledge/v3Release/v3Inputs.js',
    'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json',
    ...SCOPE009_CONTRACT_IDS.map((cid) => v2DelegatedPathFor(cid)),
]);

function allFormationDefinitions() {
    const map = new Map();
    for (const mod of [defsMod, catV1, catV2, catW1, catW1Ext]) {
        for (const v of Object.values(mod)) {
            if (Array.isArray(v)) {
                for (const d of v) {
                    if (d && typeof d === 'object' && typeof d.definitionId === 'string') map.set(d.definitionId, d);
                }
            }
        }
    }
    return map;
}

let sharedCandidate = null;
function getCandidateScope009Repo() {
    if (sharedCandidate) return sharedCandidate;
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const dir = mkdtempSync(join(tmpdir(), 'b3-scope009-auth-'));
    process.once('exit', () => rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', head], { stdio: 'pipe' });
    const hasScope009 = execFileSync(
        'git',
        ['-C', dir, 'ls-tree', '--name-only', head, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json'],
        { encoding: 'utf8' },
    ).trim() !== '';
    let candidateRev = head;
    if (!hasScope009) {
        for (const rel of SCOPE009_COMMIT2_PATHS) {
            const dst = join(dir, rel);
            mkdirSync(dirname(dst), { recursive: true });
            writeFileSync(dst, readRepo(rel), 'utf8');
        }
        execFileSync('git', ['-C', dir, 'add', ...SCOPE009_COMMIT2_PATHS], { stdio: 'pipe' });
        execFileSync(
            'git',
            ['-C', dir, '-c', 'commit.gpgsign=false', '-c', 'user.name=Verify', '-c', 'user.email=verify@local', 'commit', '-qm', 'temp scope-009 commit 2'],
            { stdio: 'pipe' },
        );
        candidateRev = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    }
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', candidateRev], { stdio: 'pipe' });
    sharedCandidate = { dir, candidateRev };
    return sharedCandidate;
}

test('PR A boundary: V3_DOMAIN_AUTHORITY_V2_BASE stays a4d1dd91 with 74 active keys (0 Scope-009 keys active) and inert J1 proposal untouched', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'a4d1dd919f99771bd0484d9f01517e79edc9de9e');
    assert.equal(CONTRACTS.length, 41);
    assert.equal(ALL_DECISION_KEYS.length, 92);
    assert.equal(V2_SCOPE_EXTENSIONS.length, 9);
    assert.deepEqual(V3_V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })), V2_SCOPE_EXTENSIONS.map((x) => ({ ...x })));

    const pins = JSON.parse(readRepo('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
    assert.equal(pins.length, 39);

    assert.deepEqual(P2BR_DN_EXT_PALACES, ['phu_the', 'dien_trach', 'phu_mau']);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.OD_P2BR_DN_TY_NGO_3PAL_01), false);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.OD_J1_IZTRO_SUP_EXCERPTS_01), false);
    assert.equal(SUPPORTING_REACHABLE_DECISION_KEYS.length, 24);
    assert.equal(P2BR_DN_EXT_REACHABLE_DECISION_KEYS.includes(DK.OD_P2BR_DN_TY_NGO_3PAL_01), true);
    assert.equal(J1_SUP_REACHABLE_DECISION_KEYS.includes(DK.OD_J1_IZTRO_SUP_EXCERPTS_01), true);

    const j1Sha = lfSha(readRepo('docs/engineering/release-preparation/phase5d1-ws4-j1-contracts/j1-contract-proposal.v1.json'));
    assert.equal(j1Sha, 'ccf638735ed7e5e12eec6dafc58f923a15c8f42dec902fb46efecc2e49ca9c2f');

    const { dir } = getCandidateScope009Repo();
    const liveCap = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
    assert.ok(liveCap);
    const liveKeys = activeDecisions(liveCap);
    assert.equal(liveKeys.size, 74, 'Base a4d1dd91 must still activate exactly 74 keys (2 V1 + 72 V2)');
    for (const k of SCOPE009_KEYS) {
        assert.equal(liveKeys.has(k), false, `Scope-009 key ${k} must remain inactive before Base-Move PR B`);
    }
});

test('Candidate Scope-009 Commit 2 base: validates all 5 contracts (0 problems), activates 84 V2 + 2 V1 = 86 keys, and enforces 8 ADOPT vs 5 HELD formation profiles', (t) => {
    const { dir, candidateRev } = getCandidateScope009Repo();
    const v1 = loadDomainContractAuthority(dir, Date.now(), {
        trustedBase: makeTrustedBase({ repoRoot: dir, revision: V3_DOMAIN_AUTHORITY_BASE }),
    }).capability;
    const v2 = loadDomainContractAuthorityV2(dir, Date.now(), {
        trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: candidateRev }),
        v1Capability: v1,
    });
    for (const cid of SCOPE009_CONTRACT_IDS) {
        assert.deepEqual(v2.report.contracts[cid].problems, [], `${cid} problems`);
        assert.equal(v2.report.contracts[cid].adopted, true, `${cid} must adopt on candidate base`);
    }
    const v2Keys = activeDecisionsV2(v2.capability);
    assert.equal(v2Keys.size, 84, 'Candidate Scope-009 base must activate exactly 84 V2 keys');
    for (const k of SCOPE009_KEYS) assert.equal(v2Keys.has(k), true, `Missing Scope-009 V2 key ${k}`);

    const combined = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, candidateRev);
    const combinedKeys = activeDecisions(combined);
    assert.equal(combinedKeys.size, 86, 'Combined capability on Scope-009 base must activate 86 keys (2 V1 + 84 V2)');
    const lanes = decisionLanes(combined);
    for (const k of SCOPE009_KEYS) assert.equal(lanes[k], DECISION_LANES.V2, k);

    const defs = allFormationDefinitions();
    assert.equal(Object.keys(SCOPE006_DEFINITION_PROFILES).length, 29);
    assert.equal(Object.keys(SCOPE009_DEFINITION_PROFILES).length, 8);
    assert.equal(SCOPE009_FAIL_CLOSED_HELD_IDS.length, 5);

    const liveBaseCap = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
    const simCap = createSimulatedAdoption();

    // All 8 unlockable Category-C formations authorize ONLY under genuine Scope-009 capability (never null/sim/base a4d1dd91)
    for (const [defId, profile] of Object.entries(SCOPE009_DEFINITION_PROFILES)) {
        const def = defs.get(defId);
        assert.ok(def, `Missing formation definition ${defId}`);
        assert.equal(canonicalDefDigest(def), profile.definitionDigestV1, defId);

        const okCtx = {
            markersKnown: true,
            ...(profile.menhOnly ? { anchorPalaceId: 'menh' } : {}),
            ...(profile.requiresSec03VcdMenhGuard ? { sec03VcdMenhGuardVerified: true } : {}),
        };
        assert.equal(isScope009FormationAuthorized(def, combined, okCtx), true, `${defId} must authorize under Scope-009`);
        assert.equal(isScope009FormationAuthorized(def, liveBaseCap, okCtx), false, `${defId} must stay closed on a4d1dd91`);
        assert.equal(isScope009FormationAuthorized(def, simCap, okCtx), false, `${defId} must stay closed on simulated cap`);
        assert.equal(isScope009FormationAuthorized(def, null, okCtx), false, `${defId} must stay closed on null`);
        assert.equal(isScope009FormationAuthorized({ ...def, usage: 'experimental' }, combined, okCtx), false, `${defId} non-source_bound rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, usage: 'capture_bound' }), false, `${defId} ctx.usage capture_bound rejected`);
        assert.equal(isScope009FormationAuthorized({ ...def, formationId: 'tampered' }, combined, okCtx), false, `${defId} tampered digest rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, conventions: ['CONV-CHIEU-ZONE'] }), false, `${defId} banned convention CONV-CHIEU-ZONE rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, conventions: ['CONV-HOP-CHIEU-ZONE'] }), false, `${defId} banned convention CONV-HOP-CHIEU-ZONE rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, conventions: new Set(['CONV-CHIEU-ZONE']) }), false, `${defId} non-array conventions Set rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, new Proxy(okCtx, {})), false, `${defId} Proxy ctx rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, []), false, `${defId} Array ctx rejected`);
        assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, hasBreakingOrBeneficUndefinedSet: true }), false, `${defId} undefined_set breaker rejected`);

        if (profile.requiresMarkersKnown) {
            assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, markersKnown: false }), false, `${defId} markersKnown=false rejected`);
        }
        if (profile.menhOnly) {
            assert.equal(isScope009FormationAuthorized(def, combined, { ...okCtx, anchorPalaceId: 'quan_loc' }), false, `${defId} quan_loc must stay WITHHELD`);
            assert.equal(isScope009FormationAuthorized(def, combined, { markersKnown: true, sec03VcdMenhGuardVerified: true }), false, `${defId} omitted anchorPalaceId must fail closed`);
        }
        if (profile.requiresSec03VcdMenhGuard) {
            assert.equal(isScope009FormationAuthorized(def, combined, { markersKnown: true, anchorPalaceId: 'menh' }), false, `${defId} omitted sec03VcdMenhGuardVerified must fail closed`);
            assert.equal(isScope009FormationAuthorized(def, combined, { markersKnown: true, anchorPalaceId: 'menh', sec03VcdMenhGuardVerified: false }), false, `${defId} false sec03VcdMenhGuardVerified must fail closed`);
        }
        // SCOPE006_DEFINITION_PROFILES and isScope006CapabilityAuthorized remain untouched (returning false for Category-C)
        assert.equal(
            isScope006CapabilityAuthorized(`MDC-SCOPE006-FORM/2#${SCOPE006_DEFINITION_PROFILES[defId].requiredSuffixes[0]}`, def, combined, { markersKnown: true }),
            false,
            `${defId} must stay false in isScope006CapabilityAuthorized`,
        );
    }

    // All 5 fail-closed WITHHELD definitions stay rejected even under genuine Scope-009 capability
    for (const heldId of SCOPE009_FAIL_CLOSED_HELD_IDS) {
        const def = defs.get(heldId);
        assert.ok(def, `Missing held definition ${heldId}`);
        assert.equal(isScope009FormationAuthorized(def, combined, { markersKnown: true }), false, `Held ${heldId} must NEVER authorize`);
    }
});

test('Negative controls: tampered digests, missing/unregistered delegation, and non-independent agentId are rejected', () => {
    const reg = DELEGATION_INSTRUCTIONS.find((x) => x.id === 'OWNER-DELEGATION-2026-12-30');
    assert.ok(reg, 'OWNER-DELEGATION-2026-12-30 registered');
    const c = contractById('MDC-SCOPE009-FORM/1');
    const sp = specOf(c);
    const recPath = v2DelegatedPathFor(c.id);
    const recText = readRepo(recPath);
    const recObj = JSON.parse(recText);

    const checkWith = (obj, { docText = readRepo(c.docPath), specText = readRepo(sp.path) } = {}) => {
        const t = JSON.stringify(obj, null, 2) + '\n';
        return delegatedRecordProblems(c, t, {
            readText: (p) => readRepo(p),
            docText,
            specText,
            now: Date.now(),
            trusted: [lfSha(t)],
        });
    };

    // Baseline clean
    assert.deepEqual(checkWith(recObj).problems, []);

    // Tampered contract doc digest
    const badDoc = checkWith(recObj, { docText: `${readRepo(c.docPath)}\ntampered\n` });
    assert.ok(badDoc.problems.some((p) => p.code === 'CONTRACT_TEXT_CHANGED'));

    // Tampered spec digest
    const badSpec = checkWith(recObj, { specText: `${readRepo(sp.path)}\n` });
    assert.ok(badSpec.problems.some((p) => p.code === 'DECISION_SPEC_CHANGED'));

    // Missing / unregistered delegation instruction
    const badDel = checkWith({
        ...recObj,
        delegation: { ...recObj.delegation, instructionId: 'OWNER-DELEGATION-UNREGISTERED' },
    });
    assert.ok(badDel.problems.some((p) => p.code === 'DELEGATION_NOT_REGISTERED'));

    // Tampered analysis evidence digest
    const badEv = checkWith({
        ...recObj,
        analyses: {
            ...recObj.analyses,
            adversarial: { ...recObj.analyses.adversarial, sha256: '0'.repeat(64) },
        },
    });
    assert.ok(badEv.problems.some((p) => p.code === 'DELEGATED_ANALYSIS_DIGEST'));

    // Non-independent agentId
    const sameAgent = checkWith({
        ...recObj,
        analyses: {
            ...recObj.analyses,
            adversarial: { ...recObj.analyses.adversarial, agentId: recObj.analyses.primary.agentId },
        },
    });
    assert.ok(sameAgent.problems.some((p) => p.code === 'DELEGATED_REVIEW_NOT_INDEPENDENT'));
});
