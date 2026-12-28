// Phase 9B (Computable Operands under Active Authority) + Phase 9E (Q-19.5 Readiness Fix & Safe Public Dynamic Lifecycle)
// Verification suite covering:
// - P9B-01: P2-BR + SUP-BR disjoint star-class co-dispatch (positive on kinh_duong/da_la/van_khuc + major star,
//   P2_DECISION_CONFLICT preserved when not disjoint, non-SUPBR supporting stars fail-closed BRIGHTNESS_UNAPPROVED,
//   BR-MV-PAIR ["M","V"] vs split behavior, BR-CONTEST & UNKNOWN_CELL negative controls),
// - P9E-01/P9E-02: FD-P3-06 (combo_06) & FD-04 (combo_09) Q-19.5 non-gating fix (positive ENGINE_CAST witnesses,
//   near-miss, fail-closed when d2p7NonGatingPreface: false, Category-C FD-V38B/FD-V05A/FD-V11A strictly fail-closed),
// - P9E-02/P9E-03: live chart-evaluated authority-gated dynamicLifecycle + sanitized 4-axis public lifecycle DTO
//   projection on combo_57, combo_44, patterns-27 (positive + adjacent non-triggered control + disputed-stem fail-closed +
//   zero private AST/ID leakage + frontend normalizeV3PublicInterpretations parity + P6E-T001 quarantine intact),
// - P9B-03: natal vs viewing-time Tu Hoa separation (layer !== 'NATAL' -> TU_HOA_DECADAL_OUT_OF_SCOPE) and
//   Tuan/Triet markersKnown: false fail-closed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import {
    DK,
    D1_PROFILE_PIN,
    P2_REACHABLE_DECISION_KEYS,
    P2_CO_DISPATCH_REACHABLE_DECISION_KEYS,
    BR_CONTEST,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    createDisjointBrightnessHook,
    createSupBrHook,
    p2PendingOutcome,
} from '../src/knowledge/semantics/interpretationV3/domainContractBatch.js';
import { createD1Hook, D1_CONTRACT, P2BR_CONTRACT } from '../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { createD3Hook } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { SUPBR_CONTRACT, SUPBR_CONTRACT_STARS, loadSupportingBrightnessProfile } from '../src/knowledge/semantics/domainContracts/supBr.js';
import { loadSourceProfiles, decodeWave1Letters } from '../src/knowledge/semantics/sourceBrightness/sourceBrightness.js';
import { profileContentSha256 } from '../src/knowledge/semantics/brightnessProfiles.js';
import { makeLeafContext } from '../src/knowledge/semantics/contextualLeaves.js';
import {
    evaluateScope006FormationReadiness,
    isNonGatingQ195QualifierList,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { evaluateDynamicFormationLifecycle } from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { isScope006CapabilityAuthorized } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { FORMATION_DEFINITIONS_W1_EXT_33 } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
    defaultV3Release,
    loadPublishedDomainAuthority,
    projectPublicFormationLifecycle,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { PRIVATE_PUBLIC_TEXT } from '../src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const LIVE_CAP = loadPublishedDomainAuthority(ROOT);
const LIVE_EXEC = createPublishedP2Executor(ROOT, { capability: LIVE_CAP });

function approvedMajorProfiles() {
    const all = loadSourceProfiles();
    const copy = structuredClone(all[D1_PROFILE_PIN.profileId]);
    copy.approval = {
        status: 'approved',
        ref: 'TEST-P9B-BR',
        decisionRef: 'Q-BR-01',
        reviewers: ['afd0c3f94bc217f30', 'ac9f0508cb00716e8'],
        version: copy.version,
        contentSha256: profileContentSha256(copy),
        covers: [D1_PROFILE_PIN.foldInferenceId],
        note: 'synthetic test approval',
    };
    return { ...all, [D1_PROFILE_PIN.profileId]: copy };
}

const castChart = (birth) => normalizedChartCastOf({ ...birth, name: '' }).chart;

const makePendingRow = (result, keys, determiningNodes = []) => ({
    unitId: 'P2:tu_vi:quan_loc:99',
    result,
    conventions: [],
    errors: [],
    determiningNodes,
    unresolved: [],
    maskedUnresolved: [],
    domainOverlay: {
        interpretationAllowed: false,
        downgradeWouldApply: true,
        wave: 5,
        encodeStatus: 'READY_PENDING_DECISION',
        authorityError: { code: `P2_DECISION_PENDING:${keys.join(',')}`, path: '/provenance/blockers' },
    },
});

const SIM_SCOPE006_ALL = Object.freeze({
    d1Brightness: true,
    d3UnanimousLoc: true,
    d3AllTuHoa: true,
    sp01Marker: true,
    d2p7NonGatingPreface: true,
    d2p8CompleteEvidence: true,
    d2p3AllowedReadings: true,
    d2Struct: true,
    d5VcdBorrowing: true,
    ext07Direction: true,
});

const HAN_RE = /\p{Script=Han}/u;
const RAW_INTERNAL_ID_RE = /W3-(?:PURE|GATED|DISP|W1)-|FD-(?:P3-)?[0-9]|P3:formation:|bien_cach_giap_ky|cuu_giai_cat_da_thuong_kha|MDC-SCOPE006/u;

// ============================================================================
// 1. P9B-01: P2-BR + SUP-BR Disjoint Star-Class Co-Dispatch & Brightness Controls
// ============================================================================

test('P9B-01: P2_CO_DISPATCH_REACHABLE_DECISION_KEYS is additive while P2_REACHABLE_DECISION_KEYS keeps SUP-BR isolated', () => {
    assert.equal(P2_REACHABLE_DECISION_KEYS.includes(DK.SUP_BR), false);
    assert.equal(P2_CO_DISPATCH_REACHABLE_DECISION_KEYS.includes(DK.SUP_BR), true);
    assert.equal(P2_CO_DISPATCH_REACHABLE_DECISION_KEYS.includes(DK.P2_BR), true);
    assert.equal(P2_CO_DISPATCH_REACHABLE_DECISION_KEYS.includes(DK.D1), false);
    assert.deepEqual(SUPBR_CONTRACT_STARS, ['van_khuc', 'kinh_duong', 'da_la']);
});

test('P9B-01: P2-BR + SUP-BR disjoint star-class co-dispatch lifts major+SUPBR leaves and fails closed on non-SUPBR stars & non-disjoint conflict', () => {
    const majorProfiles = approvedMajorProfiles();
    const supBrProfile = loadSupportingBrightnessProfile();
    const activeBoth = new Set([DK.P2_BR, DK.SUP_BR]);
    const unitJ2 = {
        source: 'J2',
        binding: {
            sources: [{
                sourceId: 'ziwei-quanshu-iztro-transcription',
                editionId: 'iztro-juan2-2f00e2ab0c80',
            }],
        },
        anchors: { stars: [{ starId: 'tu_vi', role: 'host' }], palace: { functionPalaceId: 'quan_loc' } },
        condition: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'quan_loc', starId: 'tu_vi' },
                { op: 'brightness', target: 'quan_loc', star: 'tu_vi', grades: ['M'] },
            ],
        },
        exclusion: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'quan_loc', starId: 'kinh_duong' },
                { op: 'brightness', target: 'quan_loc', star: 'kinh_duong', grades: ['陷地'] },
            ],
        },
        statement: { clause: '紫微官祿入廟不遇擎羊陷地' },
    };

    const env = {
        normalized: {
            palaces: [
                {
                    functionId: 'quan_loc',
                    branchId: 7, // Ngọ: tu_vi is 廟 (J2), kinh_duong is 陷 (J2), da_la is impossible (7), van_khuc is 陷 (J2)
                    stars: [
                        { starId: 'tu_vi', brightness: 'M', brightnessLabel: 'Miếu' },
                        { starId: 'kinh_duong' },
                        { starId: 'van_khuc' },
                        { starId: 'van_xuong' },
                        { starId: 'hoa_tinh' },
                        { starId: 'linh_tinh' },
                        { starId: 'huu_bat' },
                    ],
                },
                {
                    functionId: 'tai_bach',
                    branchId: 3, // Dần: da_la is 陷 (J2)
                    stars: [{ starId: 'da_la' }],
                },
            ],
        },
        chartRef: { hourBranch: 7 },
        inputMissing: false,
    };

    // 1. Co-dispatch in p2PendingOutcome succeeds cleanly when major + SUPBR_CONTRACT_STARS partition cleanly
    let capturedHook = null;
    const lifted = p2PendingOutcome(
        { unit: unitJ2, pendingDecisions: [DK.P2_BR, DK.SUP_BR] },
        {
            active: activeBoth,
            mode: 'OWNER_ADOPTION',
            calendarCertainty: 'COMPUTED',
            inventory: { complete: true },
            castingProblem: () => null,
            d1Hook: null,
            natalStem: 0,
            extras: { d1Profiles: majorProfiles, supBrProfile },
        },
        {
            baseline: () => assert.fail('baseline should not run when all pending keys are active'),
            overlay: (leafHook) => {
                capturedHook = leafHook;
                const majRes = leafHook(unitJ2.condition.items[1], 'condition', '$.items[1]', env);
                const supRes = leafHook(unitJ2.exclusion.items[1], 'exclusion', '$.items[1]', env);
                assert.equal(majRes.status, 'MATCH');
                assert.equal(majRes.detail.contract, P2BR_CONTRACT);
                assert.equal(supRes.status, 'MATCH');
                assert.equal(supRes.detail.contract, SUPBR_CONTRACT);
                return makePendingRow('APPLIES', [DK.P2_BR, DK.SUP_BR], [
                    { side: 'condition', path: '$.items[1]', status: majRes.status, contract: majRes.detail },
                    { side: 'exclusion', path: '$.items[1]', status: supRes.status, contract: supRes.detail },
                ]);
            },
        },
    );
    assert.equal(lifted.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(lifted.domainContracts.lifted, true);
    assert.deepEqual(lifted.domainContracts.reasons, []);
    assert.deepEqual(lifted.domainContracts.decisions, [DK.P2_BR, DK.SUP_BR].sort());
    assert.ok(typeof capturedHook === 'function');

    // 2. Verify all three SUPBR_CONTRACT_STARS dispatch to SUPBR_CONTRACT via createDisjointBrightnessHook
    const d1Hook = createD1Hook({ profiles: majorProfiles, palace: { dn: false, ct13Dn: false }, mvPair: false });
    const supBrHook = createSupBrHook({ unit: unitJ2, active: activeBoth, profile: supBrProfile });
    const disjointHook = createDisjointBrightnessHook({ d1Hook, supBrHook });

    assert.equal(disjointHook({ op: 'brightness', target: 'quan_loc', star: 'kinh_duong', grades: ['陷地'] }, 'exclusion', '$', env).status, 'MATCH');
    assert.equal(disjointHook({ op: 'brightness', target: 'quan_loc', star: 'van_khuc', grades: ['陷地'] }, 'exclusion', '$', env).status, 'MATCH');
    assert.equal(disjointHook({ op: 'brightness', target: 'tai_bach', star: 'da_la', grades: ['陷地'] }, 'exclusion', '$', env).status, 'MATCH');
    assert.equal(disjointHook({ op: 'brightness', target: 'quan_loc', star: 'tu_vi', grades: ['M'] }, 'condition', '$', env).detail.contract, P2BR_CONTRACT);

    // 3. Non-SUPBR supporting stars (van_xuong, hoa_tinh, linh_tinh, huu_bat) return undefined from disjointHook
    //    and fail closed as BRIGHTNESS_UNAPPROVED in contextualLeaves.js
    const realChart = castChart({ year: 1984, month: 1, day: 1, hour: 2, gender: 1 });
    for (const nonSupBrStar of ['van_xuong', 'hoa_tinh', 'linh_tinh', 'huu_bat']) {
        const leaf = { op: 'brightness', target: 'quan_loc', star: nonSupBrStar, grades: ['H'] };
        assert.equal(disjointHook(leaf, 'exclusion', '$', env), undefined, `${nonSupBrStar} must bypass co-dispatch hook`);
        const { ctx, details } = makeLeafContext(realChart);
        assert.equal(ctx.resolvers.brightness(leaf, {}), 'UNRESOLVED');
        assert.equal(details[0].code, 'BRIGHTNESS_UNAPPROVED');
    }

    // 4. Non-disjoint combinations MUST STILL emit P2_DECISION_CONFLICT
    const majorOnlyUnit = { ...unitJ2, exclusion: null };
    const majorConflict = p2PendingOutcome(
        { unit: majorOnlyUnit, pendingDecisions: [DK.P2_BR, DK.SUP_BR] },
        {
            active: activeBoth,
            mode: 'OWNER_ADOPTION',
            calendarCertainty: 'COMPUTED',
            inventory: { complete: true },
            castingProblem: () => null,
            d1Hook: null,
            natalStem: 0,
            extras: { d1Profiles: majorProfiles, supBrProfile },
        },
        { baseline: null, overlay: () => makePendingRow('APPLIES', [DK.P2_BR, DK.SUP_BR]) },
    );
    assert.equal(majorConflict.result, 'UNRESOLVED');
    assert.ok(majorConflict.domainContracts.reasons.includes(`P2_DECISION_CONFLICT:${DK.P2_BR}+${DK.SUP_BR}`));

    const nonSupBrMixedUnit = {
        ...unitJ2,
        exclusion: { op: 'brightness', target: 'quan_loc', star: 'van_xuong', grades: ['H'] },
    };
    const nonSupBrConflict = p2PendingOutcome(
        { unit: nonSupBrMixedUnit, pendingDecisions: [DK.P2_BR, DK.SUP_BR] },
        {
            active: activeBoth,
            mode: 'OWNER_ADOPTION',
            calendarCertainty: 'COMPUTED',
            inventory: { complete: true },
            castingProblem: () => null,
            d1Hook: null,
            natalStem: 0,
            extras: { d1Profiles: majorProfiles, supBrProfile },
        },
        { baseline: null, overlay: () => makePendingRow('APPLIES', [DK.P2_BR, DK.SUP_BR]) },
    );
    assert.equal(nonSupBrConflict.result, 'UNRESOLVED');
    assert.ok(nonSupBrConflict.domainContracts.reasons.includes(`P2_DECISION_CONFLICT:${DK.P2_BR}+${DK.SUP_BR}`));
});

test('P9B-01: BR-MV-PAIR exact ["M","V"] vs rejected splits, BR-CONTEST & UNKNOWN_CELL fail-closed controls', () => {
    const profiles = approvedMajorProfiles();
    assert.equal(decodeWave1Letters(['M', 'V'], { allowMvPair: false }).ok, false);
    assert.deepEqual(decodeWave1Letters(['M', 'V'], { allowMvPair: true }), {
        ok: true,
        condition: { form: 'WORDS', words: ['廟', '旺'], negated: false },
    });
    assert.equal(decodeWave1Letters(['V', 'M'], { allowMvPair: true }).ok, false);
    assert.equal(decodeWave1Letters(['M', 'V', 'Đ'], { allowMvPair: true }).ok, false);

    const hookMvOn = createD1Hook({ profiles, dnCombined: true, mvPair: true });
    const makeEnv = (target, branchId, starId) => ({
        normalized: { palaces: [{ functionId: target, branchId, stars: [{ starId, brightness: 'M', brightnessLabel: 'Miếu' }] }] },
        chartRef: { hourBranch: 7 },
        inputMissing: false,
    });

    // Positive: that_sat@Ty(1) is 廟 -> MATCH under ["M","V"]
    const mvHit = hookMvOn({ op: 'brightness', target: 'menh', star: 'that_sat', grades: ['M', 'V'] }, 'condition', '$', makeEnv('menh', 1, 'that_sat'));
    assert.equal(mvHit.status, 'MATCH');
    assert.equal(mvHit.detail.contract, D1_CONTRACT);

    // BR-CONTEST negative control: a cell with disagreeing J2 candidate grades stays CONTESTED
    const contestEntry = BR_CONTEST.find((c) => c.star !== 'thai_duong');
    assert.ok(contestEntry, 'expected at least one non-thai_duong BR_CONTEST entry');
    const cRes = hookMvOn(
        { op: 'brightness', target: 'menh', star: contestEntry.star, grades: ['M'] },
        'condition',
        '$',
        makeEnv('menh', contestEntry.branch, contestEntry.star),
    );
    assert.equal(cRes.status, 'UNRESOLVED');
    assert.ok(cRes.detail.state === 'CONTESTED' || cRes.detail.reasons.includes('OVERLAY_PENDING_QBR01A') || cRes.detail.reasons.includes('CROSS_LINE_GRADE_CONTEST'));

    // UNKNOWN_CELL negative control: tu_vi@Ty(1) is UNRESOLVED (undocumented) in the J2 major table
    const unkRes = hookMvOn(
        { op: 'brightness', target: 'menh', star: 'tu_vi', grades: ['M'] },
        'condition',
        '$',
        makeEnv('menh', 1, 'tu_vi'),
    );
    assert.equal(unkRes.status, 'UNRESOLVED');
    assert.ok(unkRes.detail.reasons.includes('UNKNOWN_CELL'));
});

// ============================================================================
// 2. P9E-01 / P9E-02: scope006FormationReadiness.js Q-19.5 Non-Gating Fix
// ============================================================================

test('P9E-01/02: FD-P3-06 (combo_06) & FD-04 (combo_09) evaluate APPLIES under S6-D2P7-PREFACE while failing closed without it and keeping Cat-C locked', () => {
    const combo06Pos = prepareFormationChart({
        chart: castChart({ year: 1970, month: 1, day: 26, hour: 10, gender: 1 }),
        provenance: { kind: 'ENGINE_CAST' },
    }).handle;
    const combo06NearMiss = prepareFormationChart({
        chart: castChart({ year: 1970, month: 1, day: 5, hour: 0, gender: 1 }),
        provenance: { kind: 'ENGINE_CAST' },
    }).handle;
    const combo09Pos = prepareFormationChart({
        chart: castChart({ year: 1970, month: 1, day: 20, hour: 12, gender: 1 }),
        provenance: { kind: 'ENGINE_CAST' },
    }).handle;
    const combo09NearMiss = prepareFormationChart({
        chart: castChart({ year: 1970, month: 1, day: 5, hour: 2, gender: 1 }),
        provenance: { kind: 'ENGINE_CAST' },
    }).handle;

    for (const [defId, posHandle, nmHandle] of [
        ['FD-P3-06', combo06Pos, combo06NearMiss],
        ['FD-04', combo09Pos, combo09NearMiss],
    ]) {
        // Positive under S6-D2P7-PREFACE (d2p7NonGatingPreface: true) -> APPLIES (still WITHHELD publication lock)
        const posOpen = evaluateScope006FormationReadiness(defId, posHandle, { simulatedScope006Gates: SIM_SCOPE006_ALL });
        assert.equal(posOpen.ok, true, defId);
        assert.equal(posOpen.structuralStatus, 'APPLIES', `${defId} positive must reach APPLIES when d2p7NonGatingPreface is true`);
        assert.equal(posOpen.reasonCodes.includes('QUALIFIER_UNRESOLVED'), false, `${defId} must not emit QUALIFIER_UNRESOLVED when authorized`);
        assert.equal(posOpen.publication, 'WITHHELD');
        assert.equal(posOpen.scoring, 'NONE');
        assert.equal(posOpen.netting, false);

        // Near-miss -> DOES_NOT_APPLY
        const nmOpen = evaluateScope006FormationReadiness(defId, nmHandle, { simulatedScope006Gates: SIM_SCOPE006_ALL });
        assert.equal(nmOpen.ok, true, defId);
        assert.equal(nmOpen.structuralStatus, 'DOES_NOT_APPLY', `${defId} near-miss must be DOES_NOT_APPLY`);

        // Fail-closed when d2p7NonGatingPreface is false
        const posNoPreface = evaluateScope006FormationReadiness(defId, posHandle, {
            simulatedScope006Gates: { ...SIM_SCOPE006_ALL, d2p7NonGatingPreface: false },
        });
        assert.equal(posNoPreface.ok, true, defId);
        assert.equal(posNoPreface.structuralStatus, 'UNRESOLVED', `${defId} must fail closed without d2p7NonGatingPreface`);
        assert.ok(posNoPreface.reasonCodes.includes('QUALIFIER_UNRESOLVED'), `${defId} must cite QUALIFIER_UNRESOLVED when preface gate is off`);

        // ADV-01: Fail-closed when d2p7NonGatingPreface is true but sp01Marker is false
        const posNoSp01 = evaluateScope006FormationReadiness(defId, posHandle, {
            simulatedScope006Gates: { ...SIM_SCOPE006_ALL, sp01Marker: false },
        });
        assert.equal(posNoSp01.ok, true, defId);
        assert.equal(posNoSp01.structuralStatus, 'UNRESOLVED', `${defId} must fail closed without sp01Marker`);
        assert.ok(posNoSp01.reasonCodes.includes('QUALIFIER_UNRESOLVED'), `${defId} must cite QUALIFIER_UNRESOLVED when sp01Marker is off`);

        // ADV-01: Fail-closed when d2p7NonGatingPreface & sp01Marker are true but chart markersKnown is false
        const posChart = castChart(defId === 'FD-P3-06'
            ? { year: 1970, month: 1, day: 26, hour: 10, gender: 1 }
            : { year: 1970, month: 1, day: 20, hour: 12, gender: 1 });
        const noMarkersHandle = prepareFormationChart({
            chart: posChart,
            provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: ['thai_am'], markersCast: false },
        }).handle;
        const posNoMarkers = evaluateScope006FormationReadiness(defId, noMarkersHandle, {
            simulatedScope006Gates: SIM_SCOPE006_ALL,
        });
        assert.equal(posNoMarkers.ok, true, defId);
        assert.equal(posNoMarkers.structuralStatus, 'UNRESOLVED', `${defId} must fail closed when markersKnown is false`);
        assert.ok(posNoMarkers.reasonCodes.includes('QUALIFIER_UNRESOLVED'), `${defId} must cite QUALIFIER_UNRESOLVED when markersKnown is false`);

        // Default closed Scope-005 stays BLOCKED_SCOPE005_HOLD / UNRESOLVED
        const closed = evaluateScope006FormationReadiness(defId, posHandle);
        assert.equal(closed.readinessStatus, 'BLOCKED_SCOPE005_HOLD');
        assert.equal(closed.structuralStatus, 'UNRESOLVED');
    }

    // ADV-02: Sparse / prototype-inherited def.qualifiers arrays fail closed (never bypass QUALIFIER_UNRESOLVED)
    const sparse = new Array(1);
    const holey = [{ qualifierId: 'Q-19.5', effect: 'DIMINISHES' }];
    holey.length = 2; // hole at index 1
    const inheritedElem = [Object.create({ qualifierId: 'Q-19.5', effect: 'DIMINISHES' })];
    assert.equal(isNonGatingQ195QualifierList(sparse), false, 'sparse qualifier array must fail closed');
    assert.equal(isNonGatingQ195QualifierList(holey), false, 'holey qualifier array must fail closed');
    assert.equal(isNonGatingQ195QualifierList(inheritedElem), false, 'prototype-inherited qualifier element must fail closed');
    assert.equal(isNonGatingQ195QualifierList([]), false, 'empty qualifier array must return false');
    assert.equal(isNonGatingQ195QualifierList([{ qualifierId: 'Q-19.5', effect: 'DIMINISHES' }]), true);

    // Category-C Q-19.5 formations MUST remain strictly fail-closed even when d2p7NonGatingPreface === true
    const v38bChart = prepareFormationChart({
        chart: castChart({ year: 1970, month: 1, day: 3, hour: 6, gender: 1 }),
        provenance: { kind: 'ENGINE_CAST' },
    }).handle;
    const v38bSim = evaluateScope006FormationReadiness('FD-V38B', v38bChart, { simulatedScope006Gates: SIM_SCOPE006_ALL });
    assert.equal(v38bSim.structuralStatus, 'UNRESOLVED');
    assert.ok(v38bSim.reasonCodes.includes('QUALIFIER_UNRESOLVED'), 'Category-C FD-V38B must remain QUALIFIER_UNRESOLVED');
});

// ============================================================================
// 3. P9E-02 / P9E-03: Authority-Gated Dynamic Lifecycle & Public 4-Axis DTO
// ============================================================================

test('P9E-02/03: live authority-gated dynamicLifecycle on combo_57, combo_44 & patterns-27 with strict public DTO projection and zero private leakage', () => {
    assert.equal(defaultV3Release.warm(), true);

    // 1. W3-W1-COMBO_57 (khong_kiep_giap_menh:1): S6-D3-NATAL active -> live bien_cach_giap_ky in server-side dynamicLifecycle
    const c57PosBirth = { day: 19, month: 10, year: 1971, hour: 10, gender: 1 };
    const c57NmBirth = { day: 1, month: 1, year: 1970, hour: 2, gender: 1 };
    const c57Exec = LIVE_EXEC(castChart(c57PosBirth), 'P3:formation:khong_kiep_giap_menh:1', 'COMPUTED', {
        underDecision: true,
        includeDynamicLifecycle: true,
    });
    assert.equal(c57Exec?.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.ok, true);
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.axes.transformation.status, 'MATCH');
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.scoring, 'NONE');
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.netting, false);
    assert.equal(c57Exec.formationAttachment.dynamicLifecycle.precedence, 'NONE');

    // Disputed-stem negative control on combo_57 (Canh stem 1970-10-05 h=10 -> D3_PROFILE_DISAGREEMENT -> UNRESOLVED)
    const c57DisputedExec = LIVE_EXEC(castChart({ year: 1970, month: 10, day: 5, hour: 10, gender: 1 }), 'P3:formation:khong_kiep_giap_menh:1', 'COMPUTED', {
        underDecision: true,
        includeDynamicLifecycle: true,
    });
    assert.equal(c57DisputedExec?.result, 'UNRESOLVED');

    // Adjacent non-triggered near-miss does not apply
    const c57NmExec = LIVE_EXEC(castChart(c57NmBirth), 'P3:formation:khong_kiep_giap_menh:1', 'COMPUTED', {
        underDecision: true,
        includeDynamicLifecycle: true,
    });
    assert.equal(c57NmExec?.result, 'DOES_NOT_APPLY');

    // Public runtime serves sanitized 4-axis lifecycle DTO valid under frontend v3PublicInterpretations.js with ZERO dynamicLifecycle leak
    const c57Pub = defaultV3Release.interpret(c57PosBirth, { starId: 'hoa_ky', palaceId: 'menh' });
    assert.equal(c57Pub.availability, 'released');
    assert.equal(normalizeV3PublicInterpretations(c57Pub, { starId: 'hoa_ky', palaceId: 'menh' }).status, 'available');
    const c57Peer = c57Pub.interpretations.find((i) => i.regime === 'formation_peer' && i.formationId === 'khong-kiep-giap-menh');
    assert.ok(c57Peer);
    assert.equal(Object.hasOwn(c57Peer, 'dynamicLifecycle'), false, 'raw dynamicLifecycle must never leak into public item');
    assert.deepEqual(c57Peer.lifecycle, {
        thanhCach: 'SOURCE_BACKED',
        phaCach: 'UNRESOLVED',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'UNRESOLVED',
    });
    const c57Json = JSON.stringify(c57Pub);
    assert.equal(PRIVATE_PUBLIC_TEXT.test(c57Json), false);
    assert.equal(HAN_RE.test(c57Json), false);
    assert.equal(RAW_INTERNAL_ID_RE.test(c57Json), false);

    // 2. W3-GATED-02-COMBO_44 (de_ngo_hung_do:1): S6-D3-NATAL active -> live FORMATION_TRANSFORMED_BIEN_CACH in dynamicLifecycle
    const c44PosBirth = { day: 20, month: 6, year: 1972, hour: 0, gender: 1 };
    const c44Exec = LIVE_EXEC(castChart(c44PosBirth), 'P3:formation:de_ngo_hung_do:1', 'COMPUTED', {
        underDecision: true,
        includeDynamicLifecycle: true,
    });
    assert.equal(c44Exec?.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(c44Exec.formationAttachment.dynamicLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.equal(c44Exec.formationAttachment.dynamicLifecycle.axes.transformation.status, 'MATCH');

    // 3. W3-DISP-21-PATTERNS_27 (hoa_linh_giap_menh:1): S6-D3-NATAL is outside patterns-27's requiredSuffixes ->
    //    bien_cach_giap_ky stays fail-closed (BLOCKED_OPERAND:tu_hoa) and open rescue stays UNRESOLVED
    const p27Birth = { day: 12, month: 2, year: 1970, hour: 0, gender: 1 };
    const p27Exec = LIVE_EXEC(castChart(p27Birth), 'P3:formation:hoa_linh_giap_menh:1', 'COMPUTED', {
        underDecision: true,
        includeDynamicLifecycle: true,
    });
    assert.equal(p27Exec?.result, 'APPLIES_UNDER_CONVENTION');
    assert.equal(p27Exec.formationAttachment.dynamicLifecycle.ok, true);
    assert.equal(p27Exec.formationAttachment.dynamicLifecycle.axes.fullSatisfaction.status, 'MATCH');
    assert.equal(p27Exec.formationAttachment.dynamicLifecycle.axes.transformation.status, 'UNRESOLVED');
    assert.equal(p27Exec.formationAttachment.dynamicLifecycle.axes.rescue.status, 'UNRESOLVED');
    assert.ok(
        p27Exec.formationAttachment.dynamicLifecycle.axes.unresolved.blockedOperands.includes('BLOCKED_OPERAND:tu_hoa'),
        'patterns-27 must cite BLOCKED_OPERAND:tu_hoa when D-3 is not authorized on patterns-27',
    );
    const p27Pub = defaultV3Release.interpret(p27Birth, { starId: 'pha_quan', palaceId: 'menh' });
    assert.equal(normalizeV3PublicInterpretations(p27Pub, { starId: 'pha_quan', palaceId: 'menh' }).status, 'available');
    const p27Peer = p27Pub.interpretations.find((i) => i.regime === 'formation_peer' && i.formationId === 'hoa-linh-giap-menh');
    assert.ok(p27Peer);
    assert.equal(Object.hasOwn(p27Peer, 'dynamicLifecycle'), false);
    assert.equal(RAW_INTERNAL_ID_RE.test(JSON.stringify(p27Pub)), false);

    // 4. Direct unit checks for projectPublicFormationLifecycle: dynamic breaker/rescue projection, SEC-01/02/F1 fail-closed controls
    const cleanStatic = { thanhCach: 'SOURCE_BACKED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' };
    const unresStatic = { thanhCach: 'UNRESOLVED', phaCach: 'UNRESOLVED', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' };
    const withTriggeredBreakerAndRescue = projectPublicFormationLifecycle(cleanStatic, {
        ok: true,
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: {
            fullSatisfaction: { status: 'MATCH', satisfied: true },
            breaker: { status: 'MATCH', sourceSupported: true },
            transformation: { status: 'MATCH', sourceSupported: true },
            rescue: { status: 'MATCH', matched: true, sourceSupported: true },
        },
    });
    assert.deepEqual(withTriggeredBreakerAndRescue, {
        thanhCach: 'SOURCE_BACKED',
        phaCach: 'QUALIFIER_HELD',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'GATED_HELD',
    });

    // SEC-01 / F1 (a): False rescue (status: 'MATCH', matched: false) MUST NOT elevate cuuGiai
    const falseRescue = projectPublicFormationLifecycle(cleanStatic, {
        ok: true,
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: {
            fullSatisfaction: { status: 'MATCH', satisfied: true },
            rescue: { status: 'MATCH', matched: false, sourceSupported: true },
        },
    });
    assert.equal(falseRescue.cuuGiai, 'UNRESOLVED', 'false rescue with matched: false must stay UNRESOLVED');

    // SEC-01 / F1 (b): Unsatisfied establishment (status: 'MATCH', satisfied: false) MUST NOT elevate thanhCach
    const unsatEstablishment = projectPublicFormationLifecycle(unresStatic, {
        ok: true,
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: {
            fullSatisfaction: { status: 'MATCH', satisfied: false },
        },
    });
    assert.equal(unsatEstablishment.thanhCach, 'UNRESOLVED', 'unsatisfied fullSatisfaction must stay UNRESOLVED');

    // SEC-02 (c): Prototype-inherited lock object, missing ok: true, Proxy, and getter-backed fields MUST fail closed
    const protoInheritedDyn = Object.create({
        ok: true,
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: {
            fullSatisfaction: { status: 'MATCH', satisfied: true },
            breaker: { status: 'MATCH', sourceSupported: true },
            rescue: { status: 'MATCH', matched: true, sourceSupported: true },
        },
    });
    assert.deepEqual(projectPublicFormationLifecycle(unresStatic, protoInheritedDyn), unresStatic, 'prototype-inherited dynamicLifecycle must fail closed');

    const missingOkDyn = {
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: {
            fullSatisfaction: { status: 'MATCH', satisfied: true },
            breaker: { status: 'MATCH', sourceSupported: true },
            rescue: { status: 'MATCH', matched: true, sourceSupported: true },
        },
    };
    assert.deepEqual(projectPublicFormationLifecycle(unresStatic, missingOkDyn), unresStatic, 'missing ok: true must fail closed');

    const proxiedDyn = new Proxy({
        ok: true,
        scoring: 'NONE',
        netting: false,
        precedence: 'NONE',
        axes: { breaker: { status: 'MATCH', sourceSupported: true } },
    }, {});
    assert.deepEqual(projectPublicFormationLifecycle(cleanStatic, proxiedDyn), cleanStatic, 'Proxy dynamicLifecycle must fail closed');

    const getterDyn = { ok: true, scoring: 'NONE', netting: false, precedence: 'NONE' };
    Object.defineProperty(getterDyn, 'axes', {
        enumerable: true,
        get() { return { breaker: { status: 'MATCH', sourceSupported: true } }; },
    });
    assert.deepEqual(projectPublicFormationLifecycle(cleanStatic, getterDyn), cleanStatic, 'getter-backed axes must fail closed');

    // Tampered governance lock (netting: true) is ignored -> fails closed to static sanitized DTO
    const tamperedDyn = projectPublicFormationLifecycle(cleanStatic, {
        ok: true,
        scoring: 'WEIGHTED',
        netting: true,
        precedence: 'NONE',
        axes: {
            breaker: { status: 'MATCH', sourceSupported: true },
            rescue: { status: 'MATCH', matched: true, sourceSupported: true },
        },
    });
    assert.deepEqual(tamperedDyn, cleanStatic);

    // Disputed static phaCach stays DISPUTED_HELD and invalid enum inputs fail closed to UNRESOLVED
    assert.deepEqual(
        projectPublicFormationLifecycle(
            { thanhCach: 'BOGUS', phaCach: 'DISPUTED_HELD', bienCach: 'INJECTED', cuuGiai: 'BOGUS' },
            { ok: true, scoring: 'NONE', netting: false, precedence: 'NONE', axes: { breaker: { status: 'MATCH', sourceSupported: true } } },
        ),
        { thanhCach: 'UNRESOLVED', phaCach: 'DISPUTED_HELD', bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED' },
    );

    // 5. P6E-T001 quarantined school profile remains strictly rejected
    const quarRes = evaluateDynamicFormationLifecycle('W3-DISP-21-PATTERNS_27', castChart(p27Birth), {
        schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    });
    assert.equal(quarRes.ok, false);
    assert.ok(quarRes.canonicalLifecycle.reasonCodes.includes('QUARANTINED_SCHOOL_PROFILE_REJECTED'));
});

// ============================================================================
// 4. P9B-03: Natal vs Viewing-Time Tu Hoa Separation & Tuan/Triet markersKnown: false
// ============================================================================

test('P9B-03: non-NATAL Tu Hoa layer fails closed (TU_HOA_DECADAL_OUT_OF_SCOPE) and Tuan/Triet markersKnown: false fails closed', () => {
    // 1. D-3 hook strictly rejects non-NATAL layers with TU_HOA_DECADAL_OUT_OF_SCOPE
    const decadalHook = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADAL' });
    const annualHook = createD3Hook('RUNTIME_ENGINE', { layer: 'ANNUAL' });
    const env = {
        natal: { canIndex: 0 },
        evalLeaf: () => assert.fail('non-NATAL Tu Hoa must never evaluate natal leaf'),
    };
    const carrierLeaf = { op: 'tu_hoa', hoa: 'hoa_loc', star: 'liem_trinh', target: 'menh' };
    const markerLeaf = { op: 'star_present', target: 'menh', starId: 'hoa_loc' };

    for (const [label, hook] of [['DECADAL', decadalHook], ['ANNUAL', annualHook]]) {
        for (const leaf of [carrierLeaf, markerLeaf]) {
            const res = hook(leaf, 'condition', '$', env);
            assert.equal(res.status, 'UNRESOLVED', `${label}:${leaf.op}`);
            assert.deepEqual(res.detail.reasons, ['TU_HOA_DECADAL_OUT_OF_SCOPE'], `${label}:${leaf.op}`);
        }
    }

    // 2. Tuan/Triet SP-01 formation authority & readiness fail closed when markersKnown: false
    const combo45Def = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-03-COMBO_45');
    assert.ok(combo45Def);
    assert.equal(
        isScope006CapabilityAuthorized('MDC-SCOPE006-FORM/2#S6-SP01-KONG', combo45Def, LIVE_CAP, {
            markersKnown: false,
            brContest: false,
            nonMenhBrightness: false,
            hasBreakingOrBeneficUndefinedSet: false,
            isD5TuTuc: false,
            conventions: [],
            usage: 'source_bound',
        }),
        false,
        'S6-SP01-KONG must fail closed when markersKnown is false',
    );

    const prepNoMarkers = prepareFormationChart({
        chart: castChart({ day: 5, month: 1, year: 1970, hour: 20, gender: 1 }),
        provenance: {
            kind: 'SYNTHETIC_PARTIAL',
            castStarIds: ['thai_duong', 'thai_am', 'liem_trinh', 'dia_khong'],
            markersCast: false,
        },
    });
    assert.equal(prepNoMarkers.valid, true);
    const sp01Eval = evaluateScope006FormationReadiness('W3-GATED-03-COMBO_45', prepNoMarkers.handle, {
        simulatedScope006Gates: SIM_SCOPE006_ALL,
    });
    assert.equal(sp01Eval.ok, true);
    assert.equal(sp01Eval.structuralStatus, 'UNRESOLVED', 'W3-GATED-03-COMBO_45 must fail closed UNRESOLVED when markersKnown is false');
    assert.ok(
        sp01Eval.reasonCodes.includes('MARKER_PLACEMENT_MISSING')
        || sp01Eval.blockedOperands.some((b) => b.reasonCode === 'MARKER_PLACEMENT_MISSING'),
        'W3-GATED-03-COMBO_45 must cite MARKER_PLACEMENT_MISSING when markersKnown is false',
    );
});
