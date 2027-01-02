// Focused P10B-04 / P10B-05 verification suite for AUTHORITY_V2 Scope-008:
//   - MDC-P2-SCOPE1/1#P2-SCOPE1-LISTED-PAIR-NEG (non-Menh J2:553-847 listed-pair DOES_NOT_APPLY settlement)
//   - MDC-P2-EX1/1#P2-EX1-ENTRY-TAIL-EXCL (non-Menh J2:553-847 PAIR_LEVEL/NO_TAIL EXCLUDED settlement; F-B1-03 ENTRY_LEVEL block)
//   - MDC-CO1-NONNET/1#CO1-OPPOSING-NONNET (11-palace additive non-netting channel; F-B2-01 top-level exclusionSourceLines check)
//   - Live activated trusted base a4d1dd91 (74 active keys: 72 V2 + 2 V1, 0 problems) vs pre-activation base cef7ab00 (71 active keys)
//   - All 8 mandatory Batch 1 adversarial witnesses + REF001 P2:that_sat:thien_di:5 + L-10 union + 4 deferred/rejected fail-closed holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeTrustedBase } from '../../scripts/trust/oa1-adapter.mjs';
import { makeTrustedBaseV2 } from '../../scripts/trust/authority-v2-adapter.mjs';
import { readV3Inputs } from '../scripts/buildV3Release.mjs';
import {
    createV3ReleaseRuntime,
    defaultV3Release,
    loadPublishedDomainAuthority,
    V3_DOMAIN_AUTHORITY_BASE,
    V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { PUBLISHED_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import {
    CONTRACTS,
    D1_PROFILE_PIN,
    DK,
    P2_CO1_NONNET_REACHABLE_DECISION_KEYS,
    P2_REACHABLE_DECISION_KEYS,
    QUAN_LOC_R2_REACHABLE_DECISION_KEYS,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import { activeDecisions, decisionLanes, DECISION_LANES, inspectAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { activeDecisionsV2 } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { loadDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import { loadDomainContractAuthorityV2 } from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import { createD1Hook } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { loadSourceProfiles } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import {
    applyScope008P2NegSettle,
    createDisjointBrightnessHook,
    p2PendingOutcome,
} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { TOAN_THU_J2_SOURCE, verifyCo1NonnetEncoding } from '../src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const PREV_V2_BASE = 'cef7ab004cc4688c225f8e1d76e8c8da6d89ff17';
const ACTIVATED_V2_BASE = 'a4d1dd919f99771bd0484d9f01517e79edc9de9e';
const SCOPE008_KEYS = Object.freeze([
    DK.P2_SCOPE1_LISTED_PAIR_NEG,
    DK.P2_EX1_ENTRY_TAIL_EXCL,
    DK.CO1_OPPOSING_NONNET,
]);
const COMMIT2_FILES = Object.freeze([
    'docs/planning/adoption/OD-DEL-CARBON-PHASE10-01.decision.md',
    'docs/planning/adoption/v2/P2-SCOPE1.ai-delegated.v2.json',
    'docs/planning/adoption/v2/P2-EX1.ai-delegated.v2.json',
    'docs/planning/adoption/v2/CO1-NONNET.ai-delegated.v2.json',
    'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json',
    'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
    'backend/src/knowledge/semantics/domainContracts/authorityV2.js',
    'backend/src/knowledge/semantics/domainContracts/contracts.js',
    'backend/src/knowledge/semantics/domainContracts/delegatedDecision.js',
    'backend/src/knowledge/v3Release/v3Inputs.js',
]);

let sharedEnv = null;
function getScope008Env() {
    if (sharedEnv) return sharedEnv;
    const head = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    const hasScope008 = execFileSync('git', ['-C', root, 'ls-tree', '--name-only', head, '--', 'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json'], { encoding: 'utf8' }).trim() !== '';
    const dir = mkdtempSync(join(tmpdir(), 'b3-scope008-suite-'));
    process.once('exit', () => rmSync(dir, { recursive: true, force: true }));
    execFileSync('git', ['clone', '-q', '--shared', root, dir], { stdio: 'pipe' });
    let rev = head;
    if (!hasScope008) {
        for (const rel of COMMIT2_FILES) cpSync(join(root, rel), join(dir, rel));
        execFileSync('git', ['-C', dir, 'add', '-A'], { stdio: 'pipe' });
        execFileSync('git', ['-C', dir, '-c', 'user.name=Verify', '-c', 'user.email=verify@local', 'commit', '-q', '-m', 'temp scope-008 commit 2'], { stdio: 'pipe' });
        rev = execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    }
    execFileSync('git', ['-C', dir, 'update-ref', 'refs/remotes/origin/main', rev], { stdio: 'pipe' });
    execFileSync('git', ['-C', dir, 'checkout', '-q', '--detach', rev], { stdio: 'pipe' });

    const capOff = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, PREV_V2_BASE);
    const capOn = loadPublishedDomainAuthority(dir, Date.now(), V3_DOMAIN_AUTHORITY_BASE, ACTIVATED_V2_BASE);
    const inputs = readV3Inputs();
    const artifactText = readFileSync(join(root, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8');
    const rtOff = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => capOff });
    const rtOn = createV3ReleaseRuntime(inputs, artifactText, { root, domainAuthority: () => capOn });
    sharedEnv = { dir, rev, capOff, capOn, rtOff, rtOn };
    return sharedEnv;
}

function approvedD1Profiles() {
    const all = loadSourceProfiles();
    const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
    copy.approval = {
        status: 'approved',
        ref: 'TEST-SCOPE008',
        decisionRef: 'Q-BR-01',
        reviewers: ['a08c8096374f153ff', 'a6facc98296324262'],
        version: copy.version,
        contentSha256: profileContentSha256(copy),
        covers: [D1_PROFILE_PIN.foldInferenceId],
        note: 'synthetic test approval',
    };
    return { ...all, [D1_PROFILE_PIN.profileId]: copy };
}

test('Base-Move PR B live activation: Scope-008 base a4d1dd91 activates 74 keys (72 V2 + 2 V1), pre-activation cef7ab00 stays 71, live V3_DOMAIN_AUTHORITY_V2_BASE stays synchronized with Scope-008 active, and allowlists stay isolated', () => {
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '74af4ae876120e995cf869c94bcddac5d2725d35');
    assert.equal(PUBLISHED_DOMAIN_AUTHORITY_V2_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);

    const { capOff, capOn } = getScope008Env();
    const activeOff = activeDecisions(capOff);
    assert.equal(activeOff.size, 71);
    for (const k of SCOPE008_KEYS) assert.equal(activeOff.has(k), false, `${k} must be inactive on pre-activation base cef7ab00`);

    const activeOn = activeDecisions(capOn);
    assert.equal(activeOn.size, 74);
    for (const k of SCOPE008_KEYS) assert.equal(activeOn.has(k), true, `${k} must be active on activated base a4d1dd91`);

    // Live defaultV3Release runtime resolves 86 active keys (84 V2 + 2 V1) when full Git repo is present, preserving all Scope-008 keys
    const liveIds = defaultV3Release.activeDecisionIds();
    if (liveIds !== null) {
        const liveSet = new Set(liveIds);
        assert.equal(liveSet.size, 86, 'defaultV3Release live runtime must resolve 86 active keys (84 V2 + 2 V1)');
        const v1Count = liveIds.filter((k) => k.startsWith('MDC-D8/1#') || k.startsWith('MDC-D8A/1#')).length;
        assert.equal(v1Count, 2, '2 V1 keys active');
        assert.equal(liveIds.length - v1Count, 84, '84 V2 keys active');
        for (const k of SCOPE008_KEYS) assert.equal(liveSet.has(k), true, `live defaultV3Release must activate ${k}`);
        // Deferred/rejected groups (B3-ADJ-v1-016, Q-BR-01a, DN_BOUNDARY_OPEN, SUPBR-EXT) must never appear as active keys
        for (const forbiddenKey of ['B3-ADJ-v1-016', 'Q-BR-01a', 'DN_BOUNDARY_OPEN', 'MDC-SUPBR-EXT/2']) {
            assert.equal(liveIds.some((k) => k.includes(forbiddenKey)), false, `${forbiddenKey} must remain fail-closed`);
        }
    }

    // F-B1-06: P2_SCOPE1_LISTED_PAIR_NEG and P2_EX1_ENTRY_TAIL_EXCL are never added to P2_REACHABLE_DECISION_KEYS.
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.P2_SCOPE1_LISTED_PAIR_NEG), false);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.P2_EX1_ENTRY_TAIL_EXCL), false);
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.CO1_OPPOSING_NONNET), false);
    assert.deepEqual(
        P2_CO1_NONNET_REACHABLE_DECISION_KEYS,
        [...QUAN_LOC_R2_REACHABLE_DECISION_KEYS, DK.CO1_OPPOSING_NONNET].sort(),
    );
});

test('Activated base a4d1dd91 resolves 74 active keys (72 V2 + 2 V1) with 0 problems across all 3 AI_DELEGATED_DOMAIN_DECISION records', () => {
    const { dir, capOn } = getScope008Env();
    const v1 = loadDomainContractAuthority(dir, Date.now(), {
        trustedBase: makeTrustedBase({ repoRoot: dir, revision: V3_DOMAIN_AUTHORITY_BASE }),
    });
    const v2 = loadDomainContractAuthorityV2(dir, Date.now(), {
        trustedBase: makeTrustedBaseV2({ repoRoot: dir, revision: ACTIVATED_V2_BASE }),
        v1Capability: v1.capability,
    });
    assert.deepEqual(v2.report.problems, []);
    for (const cid of ['MDC-P2-SCOPE1/1', 'MDC-P2-EX1/1', 'MDC-CO1-NONNET/1']) {
        assert.equal(v2.report.contracts[cid].adopted, true, cid);
        assert.deepEqual(v2.report.contracts[cid].problems, [], cid);
    }
    assert.equal(activeDecisionsV2(v2.capability).size, 72);

    const activeOn = activeDecisions(capOn);
    assert.equal(activeOn.size, 74);
    const lanes = decisionLanes(capOn);
    for (const k of SCOPE008_KEYS) {
        assert.equal(activeOn.has(k), true, `${k} active under PR A head base`);
        assert.equal(lanes[k], DECISION_LANES.V2, `${k} lane is AUTHORITY_V2`);
    }
    const report = inspectAuthority(capOn);
    assert.equal(report.simulated, false);
    assert.equal(report.adopted, true);
});

test('Batch 1 mandatory 8 adversarial witnesses + REF001 P2:that_sat:thien_di:5 under real V3 runtime (OFF vs ON)', () => {
    const { rtOff, rtOn } = getScope008Env();

    // 1. W-S1-POS-PEER: Tet 2027 Tu Vi + Thien Phu at Tai Bach -> clean released promotion without mutating positive meta.decisions
    const wPosPeer = { year: 2027, month: 1, day: 30, hour: 1, gender: 1, name: '' };
    const posOff = rtOff.interpret(wPosPeer, { starId: 'tu_vi', palaceId: 'tai_bach' });
    const posOn = rtOn.interpret(wPosPeer, { starId: 'tu_vi', palaceId: 'tai_bach' });
    assert.equal(posOff.availability, 'released');
    assert.equal(posOff.undetermined, true);
    assert.equal(posOn.availability, 'released');
    assert.equal(posOn.undetermined, false);
    assert.equal(posOn.interpretations.length, posOff.interpretations.length);
    assert.deepEqual(posOn.interpretations, posOff.interpretations);

    // 2. W-S1-NEG-NOAPP: Tet 2027 Thien Tuong + Liem Trinh at Huynh De -> not_evaluable -> no_applicable
    const wNegNoApp = { year: 2027, month: 1, day: 30, hour: 0, gender: 1, name: '' };
    const negOff = rtOff.interpret(wNegNoApp, { starId: 'thien_tuong', palaceId: 'huynh_de' });
    const negOn = rtOn.interpret(wNegNoApp, { starId: 'thien_tuong', palaceId: 'huynh_de' });
    assert.equal(negOff.availability, 'not_evaluable');
    assert.equal(negOn.availability, 'no_applicable');
    assert.equal(negOn.undetermined, false);

    // 3. W-S1-HOLD-UNLISTED: Tu Vi + That Sat at Phu The (unlisted co-host NM-S1-B) stays not_evaluable
    const wUnlisted = { year: 1990, month: 1, day: 17, hour: 0, gender: 1, name: '' };
    assert.equal(rtOff.interpret(wUnlisted, { starId: 'tu_vi', palaceId: 'phu_the' }).availability, 'not_evaluable');
    assert.equal(rtOn.interpret(wUnlisted, { starId: 'tu_vi', palaceId: 'phu_the' }).availability, 'not_evaluable');

    // 4. W-S1-HOLD-MENH: Pha Quan + Tu Vi at Menh stays isolated under MDC-D8A/1#D8A-SOLO (0 Menh drift)
    const wMenh = { year: 1990, month: 1, day: 2, hour: 12, gender: 1, name: '' };
    const menhOff = rtOff.interpret(wMenh, { starId: 'pha_quan', palaceId: 'menh' });
    const menhOn = rtOn.interpret(wMenh, { starId: 'pha_quan', palaceId: 'menh' });
    assert.deepEqual(menhOn, menhOff);
    assert.equal(menhOn.availability === 'not_evaluable' || menhOn.undetermined === true, true);

    // 5. W-EX1-EXCL-NOAPP: Tet 2027 host-palace adverse tail settles EXCLUDED -> no_applicable, 0 derived_fallback
    const ex1aOff = rtOff.interpret(wNegNoApp, { starId: 'pha_quan', palaceId: 'no_boc' });
    const ex1aOn = rtOn.interpret(wNegNoApp, { starId: 'pha_quan', palaceId: 'no_boc' });
    assert.equal(ex1aOff.availability, 'not_evaluable');
    assert.equal(ex1aOn.availability, 'no_applicable');
    assert.equal(ex1aOn.undetermined, false);
    assert.deepEqual(ex1aOn.interpretations, []);

    const wEx1b = { year: 2027, month: 1, day: 30, hour: 7, gender: 1, name: '' };
    const ex1bOff = rtOff.interpret(wEx1b, { starId: 'that_sat', palaceId: 'tu_tuc' });
    const ex1bOn = rtOn.interpretIdentified(wEx1b, { starId: 'that_sat', palaceId: 'tu_tuc' });
    assert.equal(ex1bOff.availability, 'not_evaluable');
    // Scope-008 still settles the two historical :1/:2 candidates. Phase 10E
    // (6b8387a0) added a separate J2:621 :3 reading with an unresolved formation
    // exclusion on a host-palace auspicious star. This chart has Thất Sát,
    // Kình Dương and Văn Xương together at Tử Tức, so :3 cannot be settled by
    // the older negative-tail authority. The whole live cell stays fail closed.
    const cast = normalizedChartCastOf(wEx1b);
    const palace = cast.chart.palaces.find(p => p.functionId === 'tu_tuc');
    assert.equal(palace.branchId, 7);
    assert.ok(['that_sat','kinh_duong','van_xuong'].every(s => palace.stars.some(x => x.starId === s)));
    const later = 'P2:that_sat:tu_tuc:3';
    const artifact = JSON.parse(readFileSync(join(root,'backend/src/knowledge/v3Release/v3-release.v1.json'),'utf8'));
    const cell = artifact.candidates.filter(c=>c.publication==='released'&&c.publicContent?.starId==='that_sat'&&c.publicContent?.palace==='tu_tuc');
    assert.deepEqual(cell.map(c=>c.candidateId).sort(),['P2:that_sat:tu_tuc:1','P2:that_sat:tu_tuc:2',later].map(tokenOf).sort());
    const candidate = cell.find(c=>c.candidateId===tokenOf(later));
    assert.equal(candidate.contentDigest,V3_COMMITTED_RELEASED_DIGESTS[tokenOf(later)]);
    const ledger = JSON.parse(readFileSync(join(root,'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'),'utf8'));
    const entry = ledger.entries.find(e=>e.starId===candidate.candidateId);
    assert.equal(entry.contentDigest,candidate.contentDigest);
    assert.equal(entry.aiVerification.at(-1).decision,'approved');
    assert.equal(entry.aiVerification.at(-1).reviewedDigest,candidate.contentDigest);
    assert.equal(ex1bOn.traceStatus,'COMPLETE');
    assert.equal(ex1bOn.response.availability,'not_evaluable');
    assert.deepEqual(ex1bOn.response.interpretations,[]);
    assert.deepEqual(ex1bOn.served,[]);
    // Only the later unresolved sibling may keep the live cell unevaluable:
    // neither historical :1 nor :2 may be served or remain undetermined.
    assert.deepEqual(ex1bOn.undetermined.map(s=>({unitId:s.unitId,contentDigest:s.contentDigest})),
        [{unitId:later,contentDigest:candidate.contentDigest}]);

    // REF001 P2:that_sat:thien_di:5 (NO_TAIL EX-1 via lazy ref001CrossWave F-B1-02): Tu Vi + That Sat + Da La at Thien Di
    const wRef001 = { year: 1990, month: 1, day: 25, hour: 4, gender: 1, name: '' };
    const refOff = rtOff.interpret(wRef001, { starId: 'that_sat', palaceId: 'thien_di' });
    const refOn = rtOn.interpret(wRef001, { starId: 'that_sat', palaceId: 'thien_di' });
    assert.equal(refOff.availability, 'not_evaluable');
    assert.equal(refOn.availability, 'no_applicable');
    assert.equal(refOn.undetermined, false);

    // 6. W-EX1-HOLD-CM2 (F-B1-03): P2:cu_mon:tu_tuc:2 carries PAIR_LEVEL + ENTRY_LEVEL -> MUST stay held!
    const wCm2 = { year: 1990, month: 1, day: 11, hour: 14, gender: 1, name: '' };
    assert.equal(rtOff.interpret(wCm2, { starId: 'cu_mon', palaceId: 'tu_tuc' }).availability, 'not_evaluable');
    assert.equal(rtOn.interpret(wCm2, { starId: 'cu_mon', palaceId: 'tu_tuc' }).availability, 'not_evaluable');

    // 7. W-EX1-HOLD-UNRES-AND-CO1: (a) D-04 Thien Khong UNRESOLVED stays held; (b) co-occurring CO-1+EX-1 clears EX-1 but retains CO-1 -> stays not_evaluable
    const wUnresTk = { year: 1990, month: 1, day: 8, hour: 6, gender: 1, name: '' };
    assert.equal(rtOn.interpret(wUnresTk, { starId: 'thien_luong', palaceId: 'tai_bach' }).availability, 'not_evaluable');

    const wCo1 = { year: 1990, month: 2, day: 9, hour: 18, gender: 1, name: '' };
    assert.equal(rtOff.interpret(wCo1, { starId: 'tu_vi', palaceId: 'phuc_duc' }).availability, 'not_evaluable');
    assert.equal(rtOn.interpret(wCo1, { starId: 'tu_vi', palaceId: 'phuc_duc' }).availability, 'not_evaluable');

    // 8. W-ADJ016-HOLD-OPPOSITE: B3-ADJ-v1-016 opposite-palace malefic on P2:thien_co:tai_bach:1 stays fail-closed (REJECT)
    const wAdj016 = { year: 1990, month: 1, day: 1, hour: 16, gender: 1, name: '' };
    assert.equal(rtOff.interpret(wAdj016, { starId: 'thien_co', palaceId: 'tai_bach' }).availability, 'not_evaluable');
    assert.equal(rtOn.interpret(wAdj016, { starId: 'thien_co', palaceId: 'tai_bach' }).availability, 'not_evaluable');
});

test('Unit guards (F-B1-03..06): L-10 per-profile convention union, uncomputableAlternatives, school/certainty/inventory boundaries', () => {
    const j2Unit = {
        unitId: 'P2:tu_vi:quan_loc:1',
        anchors: { stars: [{ starId: 'tu_vi', role: 'host' }], palace: { functionPalaceId: 'quan_loc' } },
        binding: {
            sources: [{
                sourceId: TOAN_THU_J2_SOURCE.sourceId,
                editionId: TOAN_THU_J2_SOURCE.editionId,
                locator: { file: TOAN_THU_J2_SOURCE.path, startLine: 740, endLine: 740 },
            }],
        },
        statement: { clause: 'test' },
        condition: { op: 'tu_hoa', hoa: 'hoa_ky', target: 'quan_loc' },
        exclusion: null,
    };
    const baseCtx = {
        active: new Set([DK.L10, DK.P2_SCOPE1_LISTED_PAIR_NEG, DK.P2_EX1_ENTRY_TAIL_EXCL]),
        mode: 'OWNER_ADOPTION_COMBINED',
        chartRef: { schoolId: 'vn-tam-hop-default' },
        natalStem: 0,
        canDedupeD3: false,
        m3: { units: new Set() },
        calendarCertainty: 'COMPUTED',
        inventory: { complete: true },
        castingProblem: () => null,
    };

    // F-B1-05: L-10 multi-profile convention union — Profile 0 has ['EX-1'], Profile 2 has ['CO-1', 'EX-1'].
    // Clearing EX-1 across all profiles MUST preserve CO-1 in merged conventions!
    let callIdx = 0;
    const l10Out = p2PendingOutcome(
        { unit: j2Unit, pendingDecisions: [DK.L10], hoaLexicalAlternative: false },
        baseCtx,
        {
            baseline: () => ({ result: 'UNRESOLVED', errors: [], conventions: [] }),
            overlay: () => {
                const idx = callIdx++;
                return {
                    unitId: j2Unit.unitId,
                    result: 'EXCLUDED',
                    errors: [],
                    unresolved: [],
                    maskedUnresolved: [],
                    determiningNodes: [],
                    conventions: idx === 2 ? ['CO-1', 'EX-1'] : ['EX-1'],
                    alternativeChecks: [{ convention: 'EX-1', alternative: 'PAIR_LEVEL (test)', side: 'exclusion', decisive: true }],
                    uncomputableAlternatives: [{ convention: 'EX-1', alternativeMissing: true, reasonCode: 'P2_ALTERNATIVE_NOT_COMPUTABLE' }],
                    domainOverlay: { authorityError: { path: '/provenance/blockers', code: 'P2_DECISION_PENDING' } },
                };
            },
        },
    );
    assert.equal(l10Out.result, 'EXCLUDED');
    assert.deepEqual(l10Out.conventions, ['CO-1']);
    assert.deepEqual(l10Out.domainContracts.details.p2ConventionSettlement, {
        cleared: ['EX-1'],
        keys: [DK.P2_EX1_ENTRY_TAIL_EXCL],
    });
    assert.deepEqual(l10Out.domainContracts.decisions, [DK.L10]);

    // F-B1-05: broken alternative (alternativeMissing: false) fails closed
    const brokenCore = {
        result: 'EXCLUDED',
        errors: [],
        unresolved: [],
        conventions: ['EX-1'],
        alternativeChecks: [{ convention: 'EX-1', alternative: 'PAIR_LEVEL (test)', side: 'exclusion', decisive: true }],
        uncomputableAlternatives: [{ convention: 'EX-1', alternativeMissing: false, reasonCode: 'AMBIGUOUS_P2_ALTERNATIVE_BINDING' }],
    };
    const brokenSettle = applyScope008P2NegSettle(j2Unit, brokenCore, baseCtx, null);
    assert.deepEqual(brokenSettle.cleared, []);
    assert.deepEqual(brokenSettle.core.conventions, ['EX-1']);

    // F-B1-03: dual-alternative unit carrying ENTRY_LEVEL alongside PAIR_LEVEL fails closed even when PAIR_LEVEL is decisive
    const cm2LikeCore = {
        result: 'EXCLUDED',
        errors: [],
        unresolved: [],
        conventions: ['EX-1'],
        alternativeChecks: [
            { convention: 'EX-1', alternative: 'PAIR_LEVEL (tail)', side: 'exclusion', decisive: true },
            { convention: 'EX-1', alternative: 'ENTRY_LEVEL (competing count)', side: 'exclusion', decisive: false },
        ],
        uncomputableAlternatives: [],
    };
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, cm2LikeCore, baseCtx, null).cleared, []);

    // F-B1-04 & F-B1-06: wrong school, non-COMPUTED certainty, incomplete inventory, or APPLIES never clear
    const cleanScope1Core = {
        result: 'DOES_NOT_APPLY',
        errors: [],
        unresolved: [],
        conventions: ['SCOPE-1'],
        alternativeChecks: [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', side: 'condition', decisive: true }],
        uncomputableAlternatives: [{ convention: 'SCOPE-1', alternativeMissing: true }],
    };
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, cleanScope1Core, baseCtx, null).cleared, ['SCOPE-1']);
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, cleanScope1Core, { ...baseCtx, chartRef: { schoolId: 'other-school' } }, null).cleared, []);
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, cleanScope1Core, { ...baseCtx, calendarCertainty: 'BOUNDARY_UNCERTAIN' }, null).cleared, []);
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, cleanScope1Core, { ...baseCtx, inventory: { complete: false } }, null).cleared, []);
    assert.deepEqual(applyScope008P2NegSettle(j2Unit, { ...cleanScope1Core, result: 'APPLIES' }, baseCtx, null).cleared, []);
});

test('Batch 2 CO1-NONNET compiler guard (F-B2-01) enforces top-level exclusionSourceLines J2 SHA-256 even when exclusion === null', () => {
    const j2Text = readFileSync(join(root, TOAN_THU_J2_SOURCE.path), 'utf8').replaceAll('\r\n', '\n');
    const lines = j2Text.split('\n');
    const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
    const source = { ...TOAN_THU_J2_SOURCE };
    const validRaw = {
        unitId: 'P2:liem_trinh:quan_loc:99',
        starId: 'liem_trinh',
        palace: 'quan_loc',
        blockers: [DK.CO1_OPPOSING_NONNET],
        exclusion: null,
        exclusionSourceLines: [
            { line: 744, lfLineSha256: sha(lines[743]) },
            { line: 747, lfLineSha256: sha(lines[746]) },
        ],
        nonNetting: { netting: false, scoring: 'NONE', winner: null },
    };

    // Valid CO1-NONNET unit with exclusion === null passes top-level check
    assert.deepEqual(verifyCo1NonnetEncoding({ raw: validRaw, source, sourceText: j2Text }), { checked: true, linesVerified: 2 });

    // SEC-02: Menh palace, non-major stars, and dual conflicting nonNetting/co1NonNetting keys fail closed
    assert.throws(() => verifyCo1NonnetEncoding({ raw: { ...validRaw, palace: 'menh' }, source, sourceText: j2Text }), /CO1_NONNET_SCOPE_INVALID/);
    assert.throws(() => verifyCo1NonnetEncoding({ raw: { ...validRaw, starId: 'van_xuong' }, source, sourceText: j2Text }), /CO1_NONNET_SCOPE_INVALID/);
    assert.throws(() => verifyCo1NonnetEncoding({
        raw: { ...validRaw, co1NonNetting: { netting: false, scoring: 'NONE', winner: null } },
        source,
        sourceText: j2Text,
    }), /CO1_NONNET_METADATA_INVALID/);

    // Non-CO1-NONNET unit is untouched
    assert.deepEqual(verifyCo1NonnetEncoding({ raw: { blockers: [DK.P2_BR], exclusion: null }, source, sourceText: j2Text }), { checked: false, linesVerified: 0 });

    // Missing/empty exclusionSourceLines fails closed
    assert.throws(() => verifyCo1NonnetEncoding({ raw: { ...validRaw, exclusionSourceLines: [] }, source, sourceText: j2Text }), /CO1_NONNET_EXCLUSION_SOURCE_LINES_REQUIRED/);
    assert.throws(() => verifyCo1NonnetEncoding({ raw: { ...validRaw, exclusionSourceLines: null }, source, sourceText: j2Text }), /CO1_NONNET_EXCLUSION_SOURCE_LINES_REQUIRED/);

    // Tampered line digest fails closed
    assert.throws(() => verifyCo1NonnetEncoding({
        raw: { ...validRaw, exclusionSourceLines: [{ line: 744, lfLineSha256: '0'.repeat(64) }] },
        source,
        sourceText: j2Text,
    }), /CO1_NONNET_EXCLUSION_SOURCE_LINES_DIGEST_MISMATCH/);

    // Invalid source pin fails closed
    assert.throws(() => verifyCo1NonnetEncoding({
        raw: validRaw,
        source: { ...source, fileLfSha256: 'f'.repeat(64) },
        sourceText: j2Text,
    }), /CO1_NONNET_SOURCE_INTEGRITY_FAILURE/);

    // Non-netting metadata violations fail closed
    for (const badMeta of [null, { netting: true, scoring: 'NONE', winner: null }, { netting: false, scoring: 'SUM', winner: null }, { netting: false, scoring: 'NONE', winner: 'A' }]) {
        assert.throws(() => verifyCo1NonnetEncoding({ raw: { ...validRaw, nonNetting: badMeta }, source, sourceText: j2Text }), /CO1_NONNET_METADATA_INVALID/);
    }
});

test('Batch 2 deferred groups (Q-BR-01a, DN_BOUNDARY_OPEN, MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01) remain fail-closed', () => {
    const profiles = approvedD1Profiles();
    const d1P2 = createD1Hook({ profiles, palace: { dn: true, ct13Dn: true }, mvPair: true });
    const makeEnv = (target, branchId, starId, hourBranch = 7) => ({
        normalized: { palaces: [{ functionId: target, branchId, stars: [{ starId }] }] },
        chartRef: { hourBranch },
        inputMissing: false,
    });

    // Q-BR-01a: tham_lang@Thin(5) carries overlay ['閑'] -> UNRESOLVED (OVERLAY_PENDING_QBR01A)
    const qbr = d1P2({ op: 'brightness', star: 'tham_lang', target: 'quan_loc', grades: ['M', 'V'] }, 'condition', '$', makeEnv('quan_loc', 5, 'tham_lang', 7));
    assert.equal(qbr.status, 'UNRESOLVED');
    assert.deepEqual(qbr.detail.reasons, ['OVERLAY_PENDING_QBR01A']);

    // DN_BOUNDARY_OPEN: all 10 intermediate hours stay UNRESOLVED (DN_BOUNDARY_OPEN) on thai_duong
    for (const hb of [2, 3, 4, 5, 6, 8, 9, 10, 11, 12]) {
        const dn = d1P2({ op: 'brightness', star: 'thai_duong', target: 'no_boc', grades: ['M', 'V'] }, 'condition', '$', makeEnv('no_boc', 5, 'thai_duong', hb));
        assert.equal(dn.status, 'UNRESOLVED', `hourBranch ${hb}`);
        assert.equal(dn.detail.reasons.includes('DN_BOUNDARY_OPEN'), true, `hourBranch ${hb} DN_BOUNDARY_OPEN`);
    }

    // SUPBR-EXT: van_xuong, hoa_tinh, linh_tinh, huu_bat stay unrouted (undefined -> BRIGHTNESS_UNAPPROVED), and MDC-SUPBR-EXT/2 does not exist
    const disjoint = createDisjointBrightnessHook({ d1Hook: d1P2, supBrHook: () => ({ status: 'MATCH' }) });
    for (const star of ['van_xuong', 'hoa_tinh', 'linh_tinh', 'huu_bat']) {
        assert.equal(disjoint({ op: 'brightness', star, target: 'quan_loc', grades: ['H'] }, 'exclusion', '$', makeEnv('quan_loc', 5, star, 7)), undefined, star);
    }
    assert.equal(CONTRACTS.some((c) => c.id === 'MDC-SUPBR-EXT/2'), false);
});

test('F-R1-01 / SEC-01 regression: underDecision:false with Scope-008 active NEVER lifts READY_PENDING_DECISION units out of P2_DECISION_PENDING', () => {
    const { capOn } = getScope008Env();
    const execPlain = createPublishedP2Executor(root);
    const execOn = createPublishedP2Executor(root, { capability: capOn });
    const cast = normalizedChartCastOf({ year: 1990, month: 6, day: 15, hour: 8, gender: 1, name: '' });
    assert.equal(cast.chart.ok, true);

    for (const pendingUid of ['P2:tu_vi:quan_loc:1', 'P2:thai_duong:no_boc:1', 'P2:thai_duong:tai_bach:1']) {
        const plainRes = execPlain(cast.chart, pendingUid, 'COMPUTED', { underDecision: false });
        const onRes = execOn(cast.chart, pendingUid, 'COMPUTED', { underDecision: false });
        assert.equal(plainRes.result, 'UNRESOLVED', `${pendingUid} plain must stay UNRESOLVED`);
        assert.equal(onRes.result, 'UNRESOLVED', `${pendingUid} underDecision:false must stay UNRESOLVED even when Scope-008 is active`);
        assert.equal(onRes.domainContracts, undefined, `${pendingUid} must not carry lifted domainContracts when underDecision:false`);
        assert.deepEqual(onRes, plainRes, `${pendingUid} underDecision:false must match plain executor byte-for-byte`);
    }
});
