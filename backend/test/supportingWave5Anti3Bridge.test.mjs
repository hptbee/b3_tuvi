import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS, closeDecisions } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';

import {
    SUPPORTING_BRIDGE_VERSION,
    FOUR_SYNTHESIS_PALACES,
    TRACKED_14_SUPPORTING_STARS,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    QUARANTINED_SCHOOL_PROFILE_ID,
    loadBridgePublishedAuthority,
    resolveBridgeAuthority,
    projectSupportingUnitToFormationSignals,
    evaluateSupportingTrungChauContext,
    buildFourPalaceSupportingEvidence,
    runOfflineSupportingCrossEngineComparison,
} from '../private/supportingBridge/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = (relPath) => JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));

const WAVE14_PKG = readJson('docs/engineering/release-preparation/supporting-wave14-prepared-cohorts/wave14-prepared-cohorts.json');
const WAVE15_PKG = readJson('docs/engineering/release-preparation/supporting-wave15-prepared-cohorts/wave15-prepared-cohorts.json');
const ALL_50_COHORTS = [...WAVE14_PKG.cohorts, ...WAVE15_PKG.cohorts];

const HAN_RE = /[\u4e00-\u9fff]/;

const CHART_CAST_CACHE = new Map();
function getCachedChart(rawInput) {
    const input = rawInput?.input || rawInput;
    const cacheKey = JSON.stringify(input);
    let chart = CHART_CAST_CACHE.get(cacheKey);
    if (!chart) {
        const { name, day, month, year, hour, gender } = input;
        const conversion = convertB3({ day, month, year });
        assert.equal(conversion.ok, true, `convertB3 failed for ${cacheKey}`);
        const ld = conversion.lunar;
        const tvInfo = calculateTuVi(
            ld.canIndex,
            ld.chiIndex,
            ld.lunarDay,
            ld.lunarMonth,
            hourBranchIndex(hour),
            gender,
            ld.isLeapMonth,
        );
        chart = normalizeChart({ tuviInfo: tvInfo, lunarInfo: ld, input: { name, day, month, year, hour, gender } });
        assert.equal(chart.ok, true, `normalizeChart failed for ${cacheKey}`);
        CHART_CAST_CACHE.set(cacheKey, chart);
    }
    return chart;
}

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'expected frozen object/array');
    for (const k of Object.keys(value)) {
        assertDeepFrozen(value[k], seen);
    }
}

function assertZeroHanStrings(value, seen = new WeakSet()) {
    if (typeof value === 'string') {
        assert.equal(HAN_RE.test(value), false, `unexpected Han string in bridge structural output: ${value}`);
        return;
    }
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
        value.forEach((v) => assertZeroHanStrings(v, seen));
        return;
    }
    for (const [k, v] of Object.entries(value)) {
        assert.equal(HAN_RE.test(k), false);
        // trungChauSystem canonical IDs from trungChau60 carry canonical systemId slugs (e.g. SYS_01_tu_vi_子午);
        // skip only canonical Trung Châu system/orbit IDs while checking all unit/editorial/evidence fields.
        if (k === 'systemId' || k === 'canonicalEntryId' || k === 'orbitId' || k === 'vcdAxisId') continue;
        assertZeroHanStrings(v, seen);
    }
}

test('1. resolveBridgeAuthority enforces live Owner AUTHORITY_V2, keeps SUP-XIANGSHENG/D-5/SP-01 UNRESOLVED while reflecting Scope-004 gates, and rejects all spoof attempts', () => {
    const liveAuth = resolveBridgeAuthority();
    assertDeepFrozen(liveAuth);
    assert.equal(liveAuth.bridgeVersion, SUPPORTING_BRIDGE_VERSION);
    assert.equal(liveAuth.ok, true);
    assert.equal(liveAuth.authorityVerified, true);
    assert.equal(liveAuth.spoofRejected, false);
    assert.deepEqual(liveAuth.spoofedKeys, []);
    assert.equal(liveAuth.publication, 'WITHHELD');
    assert.equal(liveAuth.editorialRelease, 'WITHHELD');
    assert.equal(liveAuth.interpretationAllowed, false);
    assert.equal(liveAuth.publicServingAllowed, false);
    assert.equal(liveAuth.registeredInV3Release, false);

    // 22/23 supporting decision keys are active under Scope-004; SUP-XIANGSHENG stays inactive
    for (const supKey of SUPPORTING_REACHABLE_DECISION_KEYS) {
        const expectedActive = supKey !== DK.SUP_XIANGSHENG;
        assert.equal(liveAuth.activeDecisionKeys.includes(supKey), expectedActive, `${supKey} active mismatch`);
        assert.equal(liveAuth.inactiveSupportingKeys.includes(supKey), !expectedActive, `${supKey} inactive list mismatch`);
    }

    // Adopted Scope-003/004 gates reflect OWNER_ADOPTED; supCtx stays PARTIALLY_ADOPTED (S4 open); d5 & sp01 stay UNRESOLVED
    for (const gateKey of ['supBr', 'supGrp', 'supSet', 'd2', 'd4', 'd7']) {
        assert.equal(liveAuth.gates[gateKey].status, 'ADOPTED', `gate ${gateKey} status`);
        assert.equal(liveAuth.gates[gateKey].gateState, 'OWNER_ADOPTED', `gate ${gateKey} gateState`);
        assert.equal(liveAuth.gates[gateKey].allActive, true);
    }
    assert.equal(liveAuth.gates.supCtx.status, 'PARTIALLY_ADOPTED');
    assert.equal(liveAuth.gates.supCtx.gateState, 'AI_NO_DECISION');
    assert.equal(liveAuth.gates.supCtx.allActive, false);
    for (const gateKey of ['d5', 'sp01']) {
        assert.equal(liveAuth.gates[gateKey].status, 'UNRESOLVED', `gate ${gateKey} status`);
        assert.equal(liveAuth.gates[gateKey].gateState, 'AI_NO_DECISION', `gate ${gateKey} gateState`);
        assert.equal(liveAuth.gates[gateKey].allActive, false);
    }

    // Genuine Owner capability is accepted both via options and directly
    const realCap = loadBridgePublishedAuthority(ROOT);
    const viaOpt = resolveBridgeAuthority({ authorityCapability: realCap });
    const viaDirect = resolveBridgeAuthority(realCap);
    assert.equal(viaOpt.ok, true);
    assert.equal(viaOpt.authorityVerified, true);
    assert.deepEqual(viaOpt.activeDecisionKeys, liveAuth.activeDecisionKeys);
    assert.deepEqual(viaDirect.activeDecisionKeys, liveAuth.activeDecisionKeys);

    // Caller-supplied booleans, plain objects, Sets, Arrays, simulated capabilities, and hostile getters/Proxies MUST fail closed
    const simCap = createSimulatedAdoption({ decisions: [DK.SUP_ZONE] });
    let getterTriggered = false;
    const hostileGetterObj = {};
    Object.defineProperty(hostileGetterObj, 'supCtx', {
        enumerable: true,
        get() {
            getterTriggered = true;
            return true;
        },
    });
    const proxyObj = new Proxy({ supCtx: true }, {
        get() {
            getterTriggered = true;
            return true;
        },
    });

    const spoofAttempts = [
        { d2: true },
        { supCtx: true },
        { d5: true },
        { supBr: true, supGrp: true, supSet: true },
        { sp01: true },
        { interpretationAllowed: true },
        { publication: 'RELEASED' },
        { active: new Set([DK.SUP_ZONE]) },
        { capability: { kind: 'b3-domain-contract-authority', simulated: false } },
        { authorityCapability: undefined },
        { capability: null },
        { authorityCapability: simCap },
        simCap,
        new Set([DK.SUP_ZONE]),
        [DK.SUP_ZONE],
        true,
        hostileGetterObj,
        proxyObj,
    ];

    for (const attempt of spoofAttempts) {
        const res = resolveBridgeAuthority(attempt);
        assertDeepFrozen(res);
        assert.equal(res.ok, false);
        assert.equal(res.authorityVerified, false);
        assert.equal(res.spoofRejected, true);
        assert.equal(res.authorityMode, 'AI_NO_DECISION');
        assert.deepEqual(res.activeDecisionKeys, []);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.publicServingAllowed, false);
    }
    assert.equal(getterTriggered, false, 'hostile getter or Proxy trap must never execute');
});

test('2. projectSupportingUnitToFormationSignals verifies 100% zone agreement across Wave 14 + Wave 15 cohorts and all 7 structural leaf ops while isolating school profiles', () => {
    assert.equal(ALL_50_COHORTS.length, 50);

    const liveActive = new Set(resolveBridgeAuthority().activeDecisionKeys);

    // Exercise first ENGINE_CAST control of all 50 Wave 14 + Wave 15 prepared cohorts (passing full cohort wrapper to prove editorial stripping)
    const seenOps = new Set();
    let sawVkPhucDucProfileNotBound = false;
    for (const cohort of ALL_50_COHORTS) {
        const [firstCtrlKey, firstCtrl] = Object.entries(cohort.engineCastControls)[0];
        const chart = getCachedChart(firstCtrl);
        const proj = projectSupportingUnitToFormationSignals(chart, cohort);
        const reqClosed = closeDecisions(cohort.p2Unit.requiredDecisions ?? []);
        const unlocked = [...reqClosed].every((k) => liveActive.has(k));
        const live = proj.unit.liveStatusUnderAuthorityV2;
        const expected = cohort.expectedStatuses[firstCtrlKey];

        assertDeepFrozen(proj);
        assertZeroHanStrings(proj);
        assert.equal(proj.ok, true, `${cohort.unitId} projection ok`);
        assert.equal(proj.status, 'PROJECTED_STRUCTURAL_SIGNALS');
        assert.equal(proj.schoolProfileId, DEFAULT_V1_SCHOOL_PROFILE_ID);
        assert.equal(proj.schoolProfileIsolation, 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI');
        assert.equal(proj.unit.unitId, cohort.unitId);

        // 1. Bridge parity (preserving cohort.source as extractPlainP2Unit does, without profile)
        const unitWithSource = typeof cohort.source === 'string' && !cohort.p2Unit.source
            ? { ...cohort.p2Unit, source: cohort.source }
            : cohort.p2Unit;
        const directNoProfile = evaluateSupportingPendingUnit({ p2Unit: unitWithSource, chart, active: liveActive });
        assert.equal(live, directNoProfile.status, `${cohort.unitId} bridge parity mismatch`);

        // 2 & 3. Locked -> UNRESOLVED; Unlocked -> expected OR SUP_BR + UNRESOLVED + PROFILE_NOT_BOUND
        if (!unlocked) {
            assert.equal(live, 'UNRESOLVED', `${cohort.unitId} locked unit must stay UNRESOLVED`);
        } else if (live === expected) {
            // matches expected witness status cleanly
        } else {
            assert.equal(reqClosed.has(DK.SUP_BR), true, `${cohort.unitId} unlocked mismatch only permitted on SUP_BR PROFILE_NOT_BOUND`);
            assert.equal(live, 'UNRESOLVED', `${cohort.unitId} unlocked non-expected status must be UNRESOLVED`);
            assert.equal(
                Array.isArray(proj.unit.liveReasons) && proj.unit.liveReasons.includes('PROFILE_NOT_BOUND'),
                true,
                `${cohort.unitId} unlocked SUP_BR UNRESOLVED must cite PROFILE_NOT_BOUND`,
            );
            if (cohort.unitId === 'P2:van_khuc:phuc_duc:1') sawVkPhucDucProfileNotBound = true;
        }

        // 4. Fail-closed check when required decisions removed
        if (unlocked && reqClosed.size > 0 && live !== 'UNRESOLVED') {
            const closedActive = new Set([...liveActive].filter((k) => !reqClosed.has(k)));
            const closedEval = evaluateSupportingPendingUnit({ p2Unit: cohort.p2Unit, chart, active: closedActive });
            assert.equal(closedEval.status, 'UNRESOLVED', `${cohort.unitId} must fail closed UNRESOLVED when required keys removed`);
        }
        assert.equal(proj.structuralZoneAgreement, true, `${cohort.unitId} structuralZoneAgreement`);
        assert.equal(proj.tamPhuongCatSatComparison.agreed, true);
        assert.equal(proj.publication, 'WITHHELD');
        assert.equal(proj.interpretationAllowed, false);
        assert.equal(proj.publicServingAllowed, false);

        for (const lp of proj.leafProjections) {
            seenOps.add(lp.op);
            assert.equal(lp.agreedWithFormationsExt, true, `${cohort.unitId} leaf ${lp.op} agreement`);
        }
    }
    assert.equal(sawVkPhucDucProfileNotBound, true, 'P2:van_khuc:phuc_duc:1 must explicitly hit branch (b) PROFILE_NOT_BOUND');

    // Explicitly cover any remaining of the 7 required leaf ops (`supctx_solo`, `supset_sha`, `supset_sisha`, `supset_ji`, `supgrp_cohost`, `supctx_zone_tail`, `star_present`)
    const sampleChart = getCachedChart({
        name: 'bridge-ctrl',
        day: 3,
        month: 11,
        year: 1986,
        hour: 5,
        gender: 'nam',
    });

    const syntheticSevenOpsUnit = {
        unitId: 'P2:van_xuong:huynh_de:bridge_probe',
        starId: 'van_xuong',
        palace: 'huynh_de',
        requiredDecisions: [
            DK.SUP_ZONE,
            DK.SUP_SOLO,
            DK.SUP_GRP,
            DK.SUP_JI,
            DK.SUP_SISHA,
            DK.SUP_SHA,
        ],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'huynh_de', starId: 'van_xuong' },
                { op: 'supctx_zone_tail', target: 'huynh_de', hostStarId: 'van_xuong', verb: 'gia', tailStars: ['kinh_duong', 'da_la'] },
                { op: 'supctx_solo', target: 'huynh_de', hostStarId: 'van_xuong', entryExtraStars: ['thien_ma'] },
                { op: 'supgrp_cohost', target: 'huynh_de', hostStarId: 'van_xuong', stars: ['van_xuong', 'van_khuc'] },
                { op: 'supset_ji', target: 'huynh_de', hostStarId: 'van_xuong', cohostStarIds: ['van_khuc'], verb: 'hoi' },
                { op: 'supset_sisha', target: 'huynh_de', hostStarId: 'van_xuong', verb: 'gia' },
                { op: 'supset_sha', target: 'huynh_de', hostStarId: 'van_xuong', verb: 'gia' },
            ],
        },
    };

    const sevenRes = projectSupportingUnitToFormationSignals(sampleChart, syntheticSevenOpsUnit, {
        schoolProfileId: 'TRUNG_CHAU',
    });
    assertDeepFrozen(sevenRes);
    assert.equal(sevenRes.ok, true);
    assert.equal(sevenRes.schoolProfileId, 'TRUNG_CHAU');
    assert.equal(sevenRes.structuralZoneAgreement, true);
    assert.equal(sevenRes.unit.liveStatusUnderAuthorityV2, 'UNRESOLVED');
    for (const lp of sevenRes.leafProjections) seenOps.add(lp.op);

    for (const reqOp of [
        'star_present',
        'supctx_zone_tail',
        'supctx_solo',
        'supgrp_cohost',
        'supset_ji',
        'supset_sisha',
        'supset_sha',
    ]) {
        assert.equal(seenOps.has(reqOp), true, `verified projection of ${reqOp}`);
    }

    // Verify self-exclusion in supset_ji excluded both van_xuong (host) and van_khuc (cohost)
    const jiProjection = sevenRes.leafProjections.find((lp) => lp.op === 'supset_ji');
    assert.deepEqual(jiProjection.excludedHostAndCohosts, ['van_khuc', 'van_xuong']);
    assert.equal(jiProjection.candidateStarIds.includes('van_xuong'), false);
    assert.equal(jiProjection.candidateStarIds.includes('van_khuc'), false);

    // Quarantined & unknown school profiles fail closed
    const quarantinedRes = projectSupportingUnitToFormationSignals(sampleChart, syntheticSevenOpsUnit, {
        schoolProfileId: QUARANTINED_SCHOOL_PROFILE_ID,
    });
    assert.equal(quarantinedRes.ok, false);
    assert.equal(quarantinedRes.status, 'BLOCKED');
    assert.equal(quarantinedRes.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    const spoofProj = projectSupportingUnitToFormationSignals(sampleChart, syntheticSevenOpsUnit, {
        supCtx: true,
    });
    assert.equal(spoofProj.ok, false);
    assert.equal(spoofProj.spoofRejected, true);
});

test('3. evaluateSupportingTrungChauContext combines 12-palace 60-star-systems & Lục/Vương variants with 14-star occupancy and strictly enforces VCD non-borrowing', () => {
    // Test across multiple charts covering VCD palaces (including 2-VCD and 4-VCD orbits)
    const testInputs = [
        { name: 'c1', day: 3, month: 11, year: 1986, hour: 5, gender: 'nam' },
        { name: 'c2', day: 12, month: 5, year: 1990, hour: 10, gender: 'nu' },
        { name: 'c3', day: 18, month: 8, year: 1988, hour: 2, gender: 'nam' },
    ];

    let totalVcdPalacesObserved = 0;

    for (const inp of testInputs) {
        const chart = getCachedChart(inp);
        const ctx = evaluateSupportingTrungChauContext(chart);

        assertDeepFrozen(ctx);
        assert.equal(ctx.ok, true);
        assert.equal(ctx.status, 'EVALUATED_STRUCTURAL_MATRIX');
        assert.equal(ctx.d5Status, 'UNRESOLVED');
        assert.equal(ctx.d5AuthorityState, 'D5_NOT_ADOPTED');
        assert.equal(ctx.vcdNonBorrowingEnforced, true);
        assert.equal(ctx.borrowedOppositePreviewOnly, true);
        assert.deepEqual(ctx.trackedSupportingStars, TRACKED_14_SUPPORTING_STARS);
        assert.equal(ctx.palaces.length, 12);
        assert.equal(ctx.publication, 'WITHHELD');
        assert.equal(ctx.interpretationAllowed, false);
        assert.equal(ctx.publicServingAllowed, false);

        for (const pal of ctx.palaces) {
            assert.equal(pal.d5Status, 'UNRESOLVED');
            assert.equal(pal.vcdBorrowingAllowed, false);
            assert.equal(pal.borrowedStarsTreatedAsHost, false);
            assert.equal(pal.borrowedStarsMutateOccupancy, false);
            assert.equal(pal.oppositeMajorPreview.borrowedOppositePreviewOnly, true);
            assert.equal(pal.oppositeMajorPreview.treatedAsToaThuHost, false);
            assert.equal(pal.lucVuongComparison.winnerSelected, null);

            if (pal.isVoChinhDieu) {
                totalVcdPalacesObserved += 1;
                assert.deepEqual(pal.hostMajorStarIds, [], 'VCD palace must have zero tọa thủ host majors');
                assert.equal(pal.d5FailClosedStatus, 'UNRESOLVED_D5');
                assert.equal(pal.trungChauSystem.classificationKind, 'VCD_AXIS');
                assert.equal(pal.trungChauSystem.systemId, null);
                assert.ok(pal.trungChauSystem.vcdAxisId);
                assert.ok(pal.oppositeMajorPreview.previewOppositeMajorStarIds.length >= 1, 'opposite majors stay preview-only');
            } else {
                assert.ok(pal.hostMajorStarIds.length >= 1);
                assert.equal(pal.trungChauSystem.classificationKind, 'STAR_SYSTEM');
                assert.ok(pal.trungChauSystem.systemId);
                assert.deepEqual(pal.oppositeMajorPreview.previewOppositeMajorStarIds, []);
            }
        }
    }

    assert.ok(totalVcdPalacesObserved >= 4, `expected >= 4 VCD palaces across test charts, saw ${totalVcdPalacesObserved}`);

    // Spoof attempts on options or chart fail closed
    const baseChart = getCachedChart(testInputs[0]);
    const optSpoof = evaluateSupportingTrungChauContext(baseChart, { d5: true });
    assert.equal(optSpoof.ok, false);
    assert.equal(optSpoof.status, 'BLOCKED');
    assert.equal(optSpoof.spoofRejected, true);

    const taintedChart = { ...structuredClone(baseChart), d5Adopted: true };
    const chartSpoof = evaluateSupportingTrungChauContext(taintedChart);
    assert.equal(chartSpoof.ok, false);
    assert.equal(chartSpoof.status, 'BLOCKED');
    assert.equal(chartSpoof.spoofRejected, true);
});

test('4. buildFourPalaceSupportingEvidence emits deterministic structural-only Mệnh–Phúc–Tài–Quan vectors with prose/score/netPolarity strictly null', () => {
    const chart = getCachedChart({
        name: 'm6-bridge-ctrl',
        day: 22,
        month: 5,
        year: 1985,
        hour: 0,
        gender: 'nam',
    });

    const fourPalaceCohorts = ALL_50_COHORTS.filter((c) => FOUR_SYNTHESIS_PALACES.includes(c.palace));
    assert.ok(fourPalaceCohorts.length >= 10, `expected >= 10 Wave 14+15 units in 4 synthesis palaces, got ${fourPalaceCohorts.length}`);

    const ev1 = buildFourPalaceSupportingEvidence(chart, ALL_50_COHORTS);
    const ev2 = buildFourPalaceSupportingEvidence(chart, [...ALL_50_COHORTS].reverse());

    assertDeepFrozen(ev1);
    assertZeroHanStrings(ev1);
    assert.equal(ev1.ok, true);
    assert.equal(ev1.status, 'STRUCTURAL_EVIDENCE_READY_INERT');
    // Order-independent deterministic canonical digest
    assert.equal(ev1.digestSha256, ev2.digestSha256);
    assert.deepEqual(ev1.allCitedUnitIds, ev2.allCitedUnitIds);

    assert.equal(ev1.prose, null);
    assert.equal(ev1.score, null);
    assert.equal(ev1.netPolarity, null);
    assert.equal(ev1.d4SynthesisAuthority, 'ADOPTED');
    assert.equal(ev1.d5VcdAuthority, 'UNRESOLVED');
    assert.equal(ev1.supportingContractsAuthority, 'PARTIALLY_ACTIVE');
    assert.equal(ev1.publication, 'WITHHELD');
    assert.equal(ev1.editorialRelease, 'WITHHELD');
    assert.equal(ev1.interpretationAllowed, false);
    assert.equal(ev1.publicServingAllowed, false);
    assert.equal(ev1.registeredInV3Release, false);
    assert.deepEqual(Object.keys(ev1.palaces), [...FOUR_SYNTHESIS_PALACES]);

    const liveActiveSet = new Set(resolveBridgeAuthority().activeDecisionKeys);
    const byUnitId = new Map(fourPalaceCohorts.map((c) => [c.unitId, c]));
    let totalCited = 0;
    for (const pid of FOUR_SYNTHESIS_PALACES) {
        const palEv = ev1.palaces[pid];
        assert.equal(palEv.functionId, pid);
        assert.equal(palEv.prose, null);
        assert.equal(palEv.score, null);
        assert.equal(palEv.netPolarity, null);
        assert.equal(palEv.d5Status, 'UNRESOLVED');
        assert.equal(palEv.borrowedOppositePreview.borrowedOppositePreviewOnly, true);
        assert.equal(palEv.borrowedOppositePreview.treatedAsToaThuHost, false);
        if (palEv.isVoChinhDieu) {
            assert.deepEqual(palEv.hostMajorStarIds, []);
        }

        for (const cu of palEv.citedUnits) {
            totalCited += 1;
            assert.equal(cu.palace, pid);
            const rawCohort = byUnitId.get(cu.unitId);
            const unitWithSource = typeof rawCohort?.source === 'string' && !rawCohort.p2Unit.source
                ? { ...rawCohort.p2Unit, source: rawCohort.source }
                : rawCohort.p2Unit;
            const expectedLive = evaluateSupportingPendingUnit({ p2Unit: unitWithSource, chart, active: liveActiveSet }).status;
            assert.equal(cu.statusUnderAuthorityV2, expectedLive);
            assert.equal(cu.prose, null);
            assert.equal(cu.score, null);
            assert.equal(cu.netPolarity, null);
            assert.equal(cu.publication, 'WITHHELD');
            assert.equal(cu.interpretationAllowed, false);
        }
    }
    assert.equal(totalCited, fourPalaceCohorts.length);

    // Reject spoofed options
    const spoofEv = buildFourPalaceSupportingEvidence(chart, fourPalaceCohorts, { d4: true });
    assert.equal(spoofEv.ok, false);
    assert.equal(spoofEv.spoofRejected, true);
    assert.equal(spoofEv.prose, null);
    assert.equal(spoofEv.score, null);
    assert.equal(spoofEv.netPolarity, null);
});

test('5. runOfflineSupportingCrossEngineComparison stays strictly quarantined OFFLINE_STRUCTURAL_RESEARCH_ONLY and matches cohort expectedStatuses', () => {
    const sampleCohorts = [
        WAVE14_PKG.cohorts[0], // P2:van_xuong:huynh_de:1
        WAVE15_PKG.cohorts[0], // P2:hoa_tinh:huynh_de:1
        WAVE15_PKG.cohorts[1], // P2:loc_ton:phu_the:1
        WAVE15_PKG.cohorts.find((c) => c.unitId === 'P2:van_khuc:menh:1'),
        WAVE15_PKG.cohorts.find((c) => c.unitId === 'P2:loc_ton:menh:1'),
    ];

    const ctrl = Object.values(sampleCohorts[0].engineCastControls)[0];
    const chart = getCachedChart(ctrl);

    const report = runOfflineSupportingCrossEngineComparison(chart, sampleCohorts);
    assertDeepFrozen(report);
    assert.equal(report.ok, true);
    assert.equal(report.mode, 'OFFLINE_STRUCTURAL_RESEARCH_ONLY');
    assert.equal(report.authorityVerified, false);
    assert.equal(report.decisionAdopted, false);
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.editorialRelease, 'WITHHELD');
    assert.equal(report.interpretationAllowed, false);
    assert.equal(report.publicServingAllowed, false);
    assert.equal(report.registeredInV3Release, false);
    assert.equal(report.prose, null);
    assert.equal(report.score, null);
    assert.equal(report.netPolarity, null);
    assert.equal(report.unitComparisons.length, sampleCohorts.length);

    // First cohort on its own positiveMui control should match offline structural probe when unlocked while keeping governance WITHHELD
    const liveActive = new Set(resolveBridgeAuthority().activeDecisionKeys);
    const reqClosed0 = closeDecisions(sampleCohorts[0].p2Unit.requiredDecisions ?? []);
    const unlocked0 = [...reqClosed0].every((k) => liveActive.has(k));
    assert.equal(report.unitComparisons[0].unitId, sampleCohorts[0].unitId);
    assert.equal(report.unitComparisons[0].liveAuthorityV2Status, unlocked0 ? 'MATCH' : 'UNRESOLVED');
    if (unlocked0 && reqClosed0.size > 0) {
        const closed0 = new Set([...liveActive].filter((k) => !reqClosed0.has(k)));
        assert.equal(
            evaluateSupportingPendingUnit({ p2Unit: sampleCohorts[0].p2Unit, chart, active: closed0 }).status,
            'UNRESOLVED',
        );
    }
    assert.equal(report.unitComparisons[0].offlineStructuralProbeStatus, 'MATCH');
    assert.equal(report.unitComparisons[0].structuralZoneAgreement, true);
    assert.equal(report.unitComparisons[0].authorityVerified, false);
    assert.equal(report.unitComparisons[0].decisionAdopted, false);
    assert.equal(report.unitComparisons[0].prose, null);

    // Research comparison stays WITHHELD even when live decisions unlock evaluation
    for (const [idx, row] of report.unitComparisons.entries()) {
        const reqClosedRow = closeDecisions(sampleCohorts[idx].p2Unit.requiredDecisions ?? []);
        const unlockedRow = [...reqClosedRow].every((k) => liveActive.has(k));
        assert.equal(row.liveAuthorityV2Status, unlockedRow ? row.offlineStructuralProbeStatus : 'UNRESOLVED');
        assert.equal(row.publication, 'WITHHELD');
        assert.equal(row.interpretationAllowed, false);
        assert.equal(row.publicServingAllowed, false);
    }

    // Spoofed authority flags in offline helper still fail closed
    const spoofOffline = runOfflineSupportingCrossEngineComparison(chart, sampleCohorts, {
        authorityVerified: true,
    });
    assert.equal(spoofOffline.ok, false);
    assert.equal(spoofOffline.spoofRejected, true);
    assert.equal(spoofOffline.authorityVerified, false);
    assert.equal(spoofOffline.publication, 'WITHHELD');
});

test('6. Public isolation guard: zero files in backend/src/ or frontend/src/ import or reference supportingBridge', () => {
    const walkCodeFiles = (dir, out = []) => {
        if (!fs.existsSync(dir)) return out;
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walkCodeFiles(full, out);
            else if (/\.(?:js|mjs|cjs|jsx|ts|tsx)$/.test(entry.name)) out.push(full);
        }
        return out;
    };

    const prodFiles = [
        ...walkCodeFiles(path.join(ROOT, 'backend/src')),
        ...walkCodeFiles(path.join(ROOT, 'frontend/src')),
    ];
    assert.ok(prodFiles.length > 50);

    const offenders = prodFiles.filter((f) => /supportingBridge/.test(fs.readFileSync(f, 'utf8')));
    assert.deepEqual(offenders, [], `production files must never reference supportingBridge: ${offenders.join(', ')}`);
});
