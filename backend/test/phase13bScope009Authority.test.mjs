// Focused Phase 13B (P13B-07 / P13B-08) verification suite for AUTHORITY_V2 Scope-009 Base-Move PR B:
// 1. Live V3_DOMAIN_AUTHORITY_V2_BASE === PUBLISHED_DOMAIN_AUTHORITY_V2_BASE === 74af4ae8 (86 active keys = 2 V1 + 84 V2; all 12 Scope-009 keys active in V2 lane, 0 problems),
//    while pre-activation base a4d1dd91 stays 74 active keys (0 Scope-009 keys) and claimedReleasedDelta === 0 (1,593 released / 23 withheld unchanged).
// 2. Under live Scope-009 capability (loadPublishedDomainAuthority + defaultV3Release), isScope009FormationAuthorized authorizes all 8/8 unlockable Category-C formations and rejects
//    all 5/5 fail-closed WITHHELD definitions, quan_loc on FD-V05A/FD-V38B, missing/false sec03VcdMenhGuardVerified, missing markersKnown, banned conventions, and tampered digests,
//    while SCOPE006_DEFINITION_PROFILES (29) and isScope006CapabilityAuthorized remain untouched.
// 3. Negative controls reject tampered spec/doc/evidence digests, unregistered delegations, and non-independent agentIds; j1-contract-proposal.v1.json
//    stays byte-identical and INERT; frozen P2_REACHABLE_DECISION_KEYS and SUPPORTING_REACHABLE_DECISION_KEYS remain untouched.
import { LIVE, assertWithheldOnlySuccessor } from '../private/integrationHub/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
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
import {
    PUBLISHED_DOMAIN_AUTHORITY_V2_BASE,
    loadPublishedDomainAuthority,
} from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import {
    SCOPE006_DEFINITION_PROFILES,
    SCOPE009_DEFINITION_PROFILES,
    SCOPE009_FAIL_CLOSED_HELD_IDS,
    canonicalDefDigest,
    isScope006CapabilityAuthorized,
    isScope009FormationAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    V3_DOMAIN_AUTHORITY_BASE,
    V3_DOMAIN_AUTHORITY_V2_BASE,
    defaultV3Release,
} from '../src/knowledge/v3Release/v3Runtime.js';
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

const PREV_V2_BASE = 'a4d1dd919f99771bd0484d9f01517e79edc9de9e';
const ACTIVATED_SCOPE009_V2_BASE = '74af4ae876120e995cf869c94bcddac5d2725d35';

test('Base-Move PR B live activation: V3_DOMAIN_AUTHORITY_V2_BASE is 74af4ae8 with 86 active keys (84 V2 + 2 V1), prev a4d1dd91 stays 74, J1 proposal stays INERT, and claimedReleasedDelta === 0', (t) => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, ACTIVATED_SCOPE009_V2_BASE);
    assert.equal(PUBLISHED_DOMAIN_AUTHORITY_V2_BASE, ACTIVATED_SCOPE009_V2_BASE);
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

    // Base-Move PR B changes authority only (claimedReleasedDelta === 0): live defaultV3Release matches committed artifact counts
    const releaseDoc = JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json'));
    const releasedCount = releaseDoc.candidates.filter((c) => c.publication === 'released').length;
    const withheldCount = releaseDoc.candidates.filter((c) => c.publication === 'withheld').length;
    assert.equal(releaseDoc.candidates.length,LIVE.registered);
    assert.equal(releasedCount,LIVE.released);
    assert.equal(releasedCount + withheldCount, releaseDoc.candidates.length);
    const ledgerDoc = JSON.parse(readRepo('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'));
    assert.equal(ledgerDoc.entries.length, releaseDoc.candidates.length);
    assertWithheldOnlySuccessor(releaseDoc,ledgerDoc);
    const baseReleaseDoc = JSON.parse(execFileSync('git', ['-C', root, 'show', `${ACTIVATED_SCOPE009_V2_BASE}:backend/src/knowledge/v3Release/v3-release.v1.json`], { maxBuffer: 64 * 1024 * 1024, encoding: 'utf8' }));
    assert.equal(baseReleaseDoc.candidates.filter((c) => c.publication === 'released').length, 1593);
    assert.equal(baseReleaseDoc.candidates.filter((c) => c.publication === 'withheld').length, 23);

    // Live defaultV3Release resolves 86 active keys (84 V2 + 2 V1) and matches committed releasedCount exactly
    const defaultLiveIds = defaultV3Release.activeDecisionIds();
    assert.ok(Array.isArray(defaultLiveIds), 'defaultV3Release.activeDecisionIds() must resolve on live repo');
    const defaultLiveSet = new Set(defaultLiveIds);
    assert.equal(defaultLiveSet.size, 86, 'Live defaultV3Release must activate exactly 86 keys (2 V1 + 84 V2)');
    const v1Count = defaultLiveIds.filter((k) => k.startsWith('MDC-D8/1#') || k.startsWith('MDC-D8A/1#')).length;
    assert.equal(v1Count, 2, 'Live defaultV3Release must have 2 V1 keys');
    assert.equal(defaultLiveSet.size - v1Count, 84, 'Live defaultV3Release must have 84 V2 keys');
    for (const k of SCOPE009_KEYS) {
        assert.equal(defaultLiveSet.has(k), true, `Scope-009 key ${k} must be active on live defaultV3Release`);
    }
    assert.equal(defaultV3Release.releasedCount(), releasedCount, 'defaultV3Release.releasedCount() must equal committed releasedCount (0 silent release)');

    // Pre-activation base a4d1dd91 still resolves exactly 74 keys (0 Scope-009 keys)
    const prevCap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PREV_V2_BASE);
    assert.ok(prevCap);
    const prevKeys = activeDecisions(prevCap);
    assert.equal(prevKeys.size, 74, 'Pre-activation base a4d1dd91 must still activate exactly 74 keys (2 V1 + 72 V2)');
    for (const k of SCOPE009_KEYS) {
        assert.equal(prevKeys.has(k), false, `Scope-009 key ${k} must remain inactive on pre-activation base a4d1dd91`);
    }
});

test('Live Scope-009 base 74af4ae8: validates all 5 contracts (0 problems), activates 84 V2 + 2 V1 = 86 keys, and enforces 8 ADOPT vs 5 HELD formation profiles', (t) => {
    const v1 = loadDomainContractAuthority(root, Date.now(), {
        trustedBase: makeTrustedBase({ repoRoot: root, revision: V3_DOMAIN_AUTHORITY_BASE }),
    }).capability;
    const v2 = loadDomainContractAuthorityV2(root, Date.now(), {
        trustedBase: makeTrustedBaseV2({ repoRoot: root, revision: V3_DOMAIN_AUTHORITY_V2_BASE }),
        v1Capability: v1,
    });
    assert.deepEqual(v2.report.problems, []);
    for (const cid of SCOPE009_CONTRACT_IDS) {
        assert.deepEqual(v2.report.contracts[cid].problems, [], `${cid} problems`);
        assert.equal(v2.report.contracts[cid].adopted, true, `${cid} must adopt on live Scope-009 base`);
    }
    const v2Keys = activeDecisionsV2(v2.capability);
    assert.equal(v2Keys.size, 84, 'Live Scope-009 base must activate exactly 84 V2 keys');
    for (const k of SCOPE009_KEYS) assert.equal(v2Keys.has(k), true, `Missing Scope-009 V2 key ${k}`);

    const liveCombined = loadPublishedDomainAuthority(root, Date.now());
    assert.ok(liveCombined, 'Live loadPublishedDomainAuthority(root) must return combined capability');
    const combinedKeys = activeDecisions(liveCombined);
    assert.equal(combinedKeys.size, 86, 'Live combined capability on Scope-009 base must activate 86 keys (2 V1 + 84 V2)');
    assert.deepEqual([...combinedKeys].sort(), [...defaultV3Release.activeDecisionIds()].sort());
    const lanes = decisionLanes(liveCombined);
    for (const k of SCOPE009_KEYS) assert.equal(lanes[k], DECISION_LANES.V2, k);

    const defs = allFormationDefinitions();
    assert.equal(Object.keys(SCOPE006_DEFINITION_PROFILES).length, 29);
    assert.equal(Object.keys(SCOPE009_DEFINITION_PROFILES).length, 8);
    assert.equal(SCOPE009_FAIL_CLOSED_HELD_IDS.length, 5);

    const prevBaseCap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PREV_V2_BASE);
    const simCap = createSimulatedAdoption();

    // All 8 unlockable Category-C formations authorize ONLY under genuine live Scope-009 capability (never null/sim/prev base a4d1dd91)
    for (const [defId, profile] of Object.entries(SCOPE009_DEFINITION_PROFILES)) {
        const def = defs.get(defId);
        assert.ok(def, `Missing formation definition ${defId}`);
        assert.equal(canonicalDefDigest(def), profile.definitionDigestV1, defId);

        const okCtx = {
            markersKnown: true,
            ...(profile.menhOnly ? { anchorPalaceId: 'menh' } : {}),
            ...(profile.requiresSec03VcdMenhGuard ? { sec03VcdMenhGuardVerified: true } : {}),
        };
        assert.equal(isScope009FormationAuthorized(def, liveCombined, okCtx), true, `${defId} must authorize under live Scope-009`);
        assert.equal(isScope009FormationAuthorized(def, prevBaseCap, okCtx), false, `${defId} must stay closed on prev base a4d1dd91`);
        assert.equal(isScope009FormationAuthorized(def, simCap, okCtx), false, `${defId} must stay closed on simulated cap`);
        assert.equal(isScope009FormationAuthorized(def, null, okCtx), false, `${defId} must stay closed on null`);
        assert.equal(isScope009FormationAuthorized({ ...def, usage: 'experimental' }, liveCombined, okCtx), false, `${defId} non-source_bound rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, usage: 'capture_bound' }), false, `${defId} ctx.usage capture_bound rejected`);
        assert.equal(isScope009FormationAuthorized({ ...def, formationId: 'tampered' }, liveCombined, okCtx), false, `${defId} tampered digest rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, conventions: ['CONV-CHIEU-ZONE'] }), false, `${defId} banned convention CONV-CHIEU-ZONE rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, conventions: ['CONV-HOP-CHIEU-ZONE'] }), false, `${defId} banned convention CONV-HOP-CHIEU-ZONE rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, conventions: new Set(['CONV-CHIEU-ZONE']) }), false, `${defId} non-array conventions Set rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, new Proxy(okCtx, {})), false, `${defId} Proxy ctx rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, []), false, `${defId} Array ctx rejected`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, hasBreakingOrBeneficUndefinedSet: true }), false, `${defId} undefined_set breaker rejected`);

        if (profile.requiresMarkersKnown) {
            assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, markersKnown: false }), false, `${defId} markersKnown=false rejected`);
        }
        if (profile.menhOnly) {
            assert.equal(isScope009FormationAuthorized(def, liveCombined, { ...okCtx, anchorPalaceId: 'quan_loc' }), false, `${defId} quan_loc must stay WITHHELD`);
            assert.equal(isScope009FormationAuthorized(def, liveCombined, { markersKnown: true, sec03VcdMenhGuardVerified: true }), false, `${defId} omitted anchorPalaceId must fail closed`);
        }
        if (profile.requiresSec03VcdMenhGuard) {
            assert.equal(isScope009FormationAuthorized(def, liveCombined, { markersKnown: true, anchorPalaceId: 'menh' }), false, `${defId} omitted sec03VcdMenhGuardVerified must fail closed`);
            assert.equal(isScope009FormationAuthorized(def, liveCombined, { markersKnown: true, anchorPalaceId: 'menh', sec03VcdMenhGuardVerified: false }), false, `${defId} false sec03VcdMenhGuardVerified must fail closed`);
        }
        // SCOPE006_DEFINITION_PROFILES and isScope006CapabilityAuthorized remain untouched (returning false for Category-C)
        assert.equal(
            isScope006CapabilityAuthorized(`MDC-SCOPE006-FORM/2#${SCOPE006_DEFINITION_PROFILES[defId].requiredSuffixes[0]}`, def, liveCombined, { markersKnown: true }),
            false,
            `${defId} must stay false in isScope006CapabilityAuthorized`,
        );
    }

    // All 5 fail-closed WITHHELD definitions stay rejected even under genuine live Scope-009 capability
    for (const heldId of SCOPE009_FAIL_CLOSED_HELD_IDS) {
        const def = defs.get(heldId);
        assert.ok(def, `Missing held definition ${heldId}`);
        assert.equal(isScope009FormationAuthorized(def, liveCombined, { markersKnown: true }), false, `Held ${heldId} must NEVER authorize`);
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
