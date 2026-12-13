import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    ADVANCED_STRUCTURAL_MAX_BYTES,
    evaluateAdvancedStructural,
} from '../src/knowledge/semantics/advancedStructural/index.js';
import {
    evaluateNatalTuHoaAndSongLoc,
    evaluateSharedTuHoaPhiTinh,
} from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import {
    DEEP_RELATIONAL_BREAKER_MARKERS,
    DEEP_RELATIONAL_BREAKER_STARS,
    DEEP_RELATIONAL_CATALYSTS,
    DEEP_RELATIONAL_SCHEMA,
    DEEP_SUMMARY_SCHEMA,
    L10_DISPUTED_STEM_SLOTS,
    L10_TU_HOA_SLOTS,
    ORBIT_6_SELF_REFLECTED_IDS,
    PRIORITIZED_TINH_HE_PALACES,
    REGIME_DA_SOURCE_ATTRIBUTION,
    REGIME_DB_TYPED_BADGE_VI,
    SECONDARY_CONTRACT_BOUNDED_FILTERS,
    SYS_55_UNIQUE_VACUUM_ID,
    UNVARIANTED_SECONDARY_PALACES,
    evaluateDeepRelationalStarSystem,
    evaluateSharedTinhHe60,
    evaluateSharedTinhHe60Deep,
} from '../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import {
    assertUnmutated,
    assertZeroEvaluativeOrProseLeak,
    buildHostileJsPayloads,
    snapshotDeepClone,
} from './helpers/anti3AdversarialPayloads.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const AUTHORITY = loadPublishedDomainAuthority();
assert.ok(AUTHORITY, 'live published domain authority must load');

// 12 real ENGINE_CAST solar birth inputs covering all 12 Tử Vi branches (1..12) -> all 60 systems + 12 VCD axes (144 cells)
const TWELVE_ORBIT_INPUTS = Object.freeze([
    { year: 1990, month: 3, day: 1, hour: 19, gender: 1, expectedTuVi: 1 },
    { year: 1992, month: 11, day: 25, hour: 21, gender: 1, expectedTuVi: 2 },
    { year: 1987, month: 3, day: 1, hour: 17, gender: 1, expectedTuVi: 3 },
    { year: 1984, month: 1, day: 10, hour: 2, gender: 1, expectedTuVi: 4 },
    { year: 1984, month: 1, day: 5, hour: 18, gender: 1, expectedTuVi: 5 },
    { year: 1984, month: 1, day: 10, hour: 22, gender: 1, expectedTuVi: 6 },
    { year: 1984, month: 1, day: 4, hour: 11, gender: 1, expectedTuVi: 7 },
    { year: 1984, month: 2, day: 1, hour: 15, gender: 1, expectedTuVi: 8 },
    { year: 1991, month: 2, day: 28, hour: 11, gender: 1, expectedTuVi: 9 },
    { year: 1984, month: 1, day: 3, hour: 14, gender: 1, expectedTuVi: 10 },
    { year: 1984, month: 1, day: 20, hour: 6, gender: 1, expectedTuVi: 11 },
    { year: 1984, month: 1, day: 2, hour: 8, gender: 1, expectedTuVi: 12 },
]);

// 10 real ENGINE_CAST mid-year birth inputs covering all 10 Heavenly Stems (Giáp..Quý)
const TEN_STEM_INPUTS = Object.freeze([
    { stem: 'Giáp', disputedKeys: [], input: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Ất', disputedKeys: [], input: { year: 1985, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Bính', disputedKeys: [], input: { year: 1986, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Đinh', disputedKeys: [], input: { year: 1987, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Mậu', disputedKeys: ['Mậu:hoa_khoa'], input: { year: 1988, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Kỷ', disputedKeys: [], input: { year: 1989, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Canh', disputedKeys: ['Canh:hoa_khoa', 'Canh:hoa_ky'], input: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Tân', disputedKeys: ['Tân:hoa_quyen'], input: { year: 1991, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Nhâm', disputedKeys: ['Nhâm:hoa_khoa'], input: { year: 1992, month: 6, day: 15, hour: 10, gender: 1 } },
    { stem: 'Quý', disputedKeys: ['Quý:hoa_khoa'], input: { year: 1993, month: 6, day: 15, hour: 10, gender: 1 } },
]);

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'all returned objects and arrays must be deeply frozen');
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            assertDeepFrozen(desc.value, seen);
        }
    }
}

function assertCleanGovernance(node) {
    assert.equal(node.explicitTrungChauPrintVerified, false);
    assert.equal(node.sbZzQuarantined, true);
    assert.equal(node.borrowedStarsMutateOccupancy, false);
    assert.equal(node.publication, 'WITHHELD');
    assert.equal(node.scoring, 'NONE');
    assert.equal(node.netting, false);
    assert.equal(node.winner, null);
    assertZeroEvaluativeOrProseLeak(node);
    assert.doesNotMatch(JSON.stringify(node), /ZZ=|[SW]B_ZZ|Vương Đình Chi|Lục Bân Triệu/i);
}

test('WS-E 1: 12 real ENGINE_CAST orbits cover all 60 star systems + 12 VCD axes in both evaluateSharedTinhHe60 and evaluateSharedTinhHe60Deep', () => {
    const seenSystems = new Set();
    const seenVcdAxes = new Set();
    const seenCoherenceKinds = new Set();
    const seenTriadGroups = new Set();
    let sys55Observed = false;
    const orbit6SelfReflectedObserved = new Set();

    for (const { expectedTuVi, ...birth } of TWELVE_ORBIT_INPUTS) {
        const chart = normalizedChartCastOf({ ...birth, name: '' }).chart;
        const chartSnap = snapshotDeepClone(chart);

        const baseRes = evaluateSharedTinhHe60(birth, { authority: AUTHORITY });
        const deepRes = evaluateSharedTinhHe60Deep(chart, { authority: AUTHORITY });

        assert.equal(baseRes.ok, true);
        assert.equal(deepRes.ok, true);
        assert.equal(baseRes.tuViBranchId, expectedTuVi);
        assert.equal(deepRes.tuViBranchId, expectedTuVi);

        assertCleanGovernance(baseRes);
        assertCleanGovernance(deepRes);
        assertDeepFrozen(baseRes);
        assertDeepFrozen(deepRes);
        assertUnmutated(chartSnap, chart, `chart tv=${expectedTuVi}`);

        assert.equal(deepRes.deepSummary.schemaVersion, DEEP_SUMMARY_SCHEMA);
        assert.equal(deepRes.deepSummary.evaluatedCanonicalPalaceCount, 12);
        assert.equal(deepRes.deepSummary.thanOverlayEvaluated, true);
        assert.equal(deepRes.deepSummary.unvariantedLockedZeroCount, 3);
        assert.deepEqual(deepRes.deepSummary.unvariantedLockedZeroPalaces, [...UNVARIANTED_SECONDARY_PALACES]);
        assert.equal(deepRes.deepSummary.blind60x12MultiplicationPrevented, true);

        for (const pid of PALACE_FUNCTION_ORDER) {
            const pBase = baseRes.palaces[pid];
            const pDeep = deepRes.palaces[pid];
            assert.ok(pBase.deepRelational, `${pid} must attach deepRelational on evaluateSharedTinhHe60`);
            assert.deepEqual(pBase.deepRelational, pDeep.deepRelational);
            assert.equal(pBase.deepRelational.schemaVersion, DEEP_RELATIONAL_SCHEMA);

            // Standalone evaluateDeepRelationalStarSystem parity
            const standalone = evaluateDeepRelationalStarSystem(pBase, chart, { authority: AUTHORITY });
            assert.equal(standalone.ok, true);
            assertDeepFrozen(standalone);
            assertCleanGovernance(standalone);
            assert.deepEqual(standalone.catalystsAndBreakers, pBase.deepRelational.catalystsAndBreakers);
            assert.deepEqual(standalone.natalTuHoaL10, pBase.deepRelational.natalTuHoaL10);
            assert.deepEqual(standalone.structuralTransformations, pBase.deepRelational.structuralTransformations);
            assert.deepEqual(standalone.schoolProvenanceLedger, pBase.deepRelational.schoolProvenanceLedger);

            const dr = pBase.deepRelational;
            const st = dr.structuralTransformations;
            seenCoherenceKinds.add(st.tamPhuongTuChinhTriad.coherenceKind);
            for (const g of st.tamPhuongTuChinhTriad.trineGroupsPresent) seenTriadGroups.add(g);

            if (pBase.classificationKind === 'STAR_SYSTEM') {
                seenSystems.add(pBase.systemId);
                if (pBase.systemId === SYS_55_UNIQUE_VACUUM_ID) {
                    sys55Observed = true;
                    assert.equal(st.oppositePole.isVacuumSys55, true);
                    assert.equal(st.tamPhuongTuChinhTriad.externalEmptyTptcCount, 3);
                }
                if (ORBIT_6_SELF_REFLECTED_IDS.includes(pBase.systemId)) {
                    orbit6SelfReflectedObserved.add(pBase.systemId);
                    assert.equal(st.oppositePole.isSelfReflectedOrbit6, true);
                }
            } else {
                seenVcdAxes.add(pBase.vcdSystemId);
                assert.equal(dr.palaceVariantStatus, 'UNRESOLVED_D5_VCD_HELD');
                assert.equal(dr.applicableVariant, false);
                assert.equal(st.vcdStructuralMirror.isVcdHost, true);
                assert.equal(st.vcdStructuralMirror.status, 'UNRESOLVED_D5');
                assert.equal(st.vcdStructuralMirror.borrowedStarsMutateOccupancy, false);
                assert.deepEqual(st.vcdStructuralMirror.hostOccupyingMajorStars, []);
                assert.equal(st.vcdStructuralMirror.oppositeStemBorrowed, false);
                assert.equal(st.vcdStructuralMirror.brightnessAtEmptyBranch, 'NOT_EVALUATED');
            }
        }

        // Byte-budget verification against advancedStructural/index.js 256 KB guard
        const adv = evaluateAdvancedStructural(birth);
        assert.equal(adv.ok, true);
        const bytes = Buffer.byteLength(JSON.stringify(adv));
        assert.ok(bytes <= ADVANCED_STRUCTURAL_MAX_BYTES, `advStruct bytes (${bytes}) exceeded ${ADVANCED_STRUCTURAL_MAX_BYTES}`);
    }

    assert.equal(seenSystems.size, 60, 'must cover all 60/60 Tinh Hệ');
    assert.equal(seenVcdAxes.size, 12, 'must cover all 12/12 VCD axes');
    assert.equal(sys55Observed, true, 'must observe SYS_55 unique 3/3 vacuum');
    assert.equal(orbit6SelfReflectedObserved.size, 4, 'must observe all 4 Orbit-6 self-reflected axes');
    assert.ok(seenTriadGroups.has('Sát–Phá–Tham'));
    assert.ok(seenTriadGroups.has('Tử–Phủ–Vũ–Tướng'));
    assert.ok(seenTriadGroups.has('Cơ–Nguyệt–Đồng–Lương'));
    assert.ok(seenTriadGroups.has('Cự–Nhật'));
    assert.ok(seenCoherenceKinds.has('PURE_TRIAD_ALL_3_POPULATED'));
    assert.ok(seenCoherenceKinds.has('DUAL_GROUP_INTERACTION'));
});

test('WS-E 2: 4-zone catalysts & breakers (including flanking & isTuan/isTriet) coexist simultaneously without netting or scoring', () => {
    assert.deepEqual([...DEEP_RELATIONAL_CATALYSTS], ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'loc_ton', 'thien_ma']);
    assert.deepEqual([...DEEP_RELATIONAL_BREAKER_STARS], ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
    assert.deepEqual([...DEEP_RELATIONAL_BREAKER_MARKERS], ['isTuan', 'isTriet']);

    // Real ENGINE_CAST chart with simultaneous catalysts + breakers in TPTC and flanking zones
    const realBirth = { year: 1990, month: 6, day: 15, hour: 10, gender: 1 };
    const realEval = evaluateSharedTinhHe60Deep(realBirth, { authority: AUTHORITY });
    assert.equal(realEval.ok, true);
    assert.ok(realEval.deepSummary.coexistingCatalystBreakerPalaces.length >= 1, 'real chart must exhibit catalyst/breaker coexistence');

    // Controlled canonical chart placing ALL 8 catalysts + ALL 6 breaker stars + isTuan + isTriet across host, opposite, tam_hop, flanking
    const baseChart = structuredClone(normalizedChartCastOf({ year: 1984, month: 6, day: 15, hour: 10, gender: 1, name: '' }).chart);
    // Strip existing phu_tinh/markers so placement assertions are 100% deterministic
    for (const p of baseChart.palaces) {
        p.stars = p.stars.filter((s) => s.category === 'chinh_tinh');
        p.isTuan = false;
        p.isTriet = false;
    }
    const menh = baseChart.palaces.find((p) => p.functionId === 'menh');
    const mb = menh.branchId;
    const oppB = ((mb - 1 + 6) % 12) + 1;
    const fwdTamB = ((mb - 1 + 4) % 12) + 1;
    const bwdTamB = ((mb - 1 + 8) % 12) + 1;
    const prevAdjB = ((mb - 1 + 11) % 12) + 1;
    const nextAdjB = ((mb - 1 + 1) % 12) + 1;
    const byB = new Map(baseChart.palaces.map((p) => [p.branchId, p]));

    const addStar = (b, starId) => {
        const meta = getStarById(starId);
        byB.get(b).stars.push({ starId, canonicalName: meta.displayName, category: meta.category });
    };

    // Host: loc_ton + kinh_duong + isTuan
    addStar(mb, 'loc_ton');
    addStar(mb, 'kinh_duong');
    byB.get(mb).isTuan = true;
    // Opposite: thien_ma + dia_khong + marker triet star
    addStar(oppB, 'thien_ma');
    addStar(oppB, 'dia_khong');
    addStar(oppB, 'triet');
    // Tam hop: van_xuong, van_khuc, thien_khoi + da_la, hoa_tinh
    addStar(fwdTamB, 'van_xuong');
    addStar(fwdTamB, 'da_la');
    addStar(bwdTamB, 'van_khuc');
    addStar(bwdTamB, 'thien_khoi');
    addStar(bwdTamB, 'hoa_tinh');
    // Flanking (±1): ta_phu (mb-1), huu_bat (mb+1), thien_viet (mb+1) + linh_tinh (mb-1), dia_kiep (mb+1)
    addStar(prevAdjB, 'ta_phu');
    addStar(prevAdjB, 'linh_tinh');
    addStar(nextAdjB, 'huu_bat');
    addStar(nextAdjB, 'thien_viet');
    addStar(nextAdjB, 'dia_kiep');

    const res = evaluateSharedTinhHe60Deep(baseChart, { authority: AUTHORITY, palaceId: 'menh' });
    assert.equal(res.ok, true);
    const cb = res.palaceEvaluation.deepRelational.catalystsAndBreakers;

    assert.deepEqual(cb.zones.host.catalysts, ['loc_ton']);
    assert.deepEqual(cb.zones.host.breakers, ['isTuan', 'kinh_duong']);
    assert.deepEqual(cb.zones.opposite.catalysts, ['thien_ma']);
    assert.deepEqual(cb.zones.opposite.breakers, ['dia_khong', 'isTriet']);
    assert.deepEqual(cb.zones.tam_hop.catalysts, ['thien_khoi', 'van_khuc', 'van_xuong']);
    assert.deepEqual(cb.zones.tam_hop.breakers, ['da_la', 'hoa_tinh']);
    assert.deepEqual(cb.zones.flanking.catalysts, ['huu_bat', 'ta_phu', 'thien_viet']);
    assert.deepEqual(cb.zones.flanking.breakers, ['dia_kiep', 'linh_tinh']);

    assert.equal(cb.pairChecks.vanXuongVanKhuc.inTptc, 'PAIR_COMPLETE');
    assert.equal(cb.pairChecks.taPhuHuuBat.inTptc, 'ABSENT');
    assert.equal(cb.pairChecks.taPhuHuuBat.inFlanking, 'FLANKING_PAIR');
    assert.equal(cb.pairChecks.thienKhoiThienViet.inTptc, 'SINGLETON');
    assert.equal(cb.pairChecks.thienKhoiThienViet.inFlanking, 'SINGLE_FLANK');

    assert.equal(cb.coexistence.hasCatalysts, true);
    assert.equal(cb.coexistence.hasBreakers, true);
    assert.equal(cb.coexistence.simultaneousPresence, true);
    assert.equal(cb.coexistence.bothSidesKept, true);
    assert.equal(cb.coexistence.netting, false);
    assert.equal(cb.coexistence.scoring, 'NONE');
    assert.equal(cb.coexistence.winner, null);
});

test('WS-E 3: Natal L-10 Tứ Hóa unanimous vs UNRESOLVED_DISPUTED_STEM across all 10 stems + tuHoaContext locks', () => {
    assert.deepEqual([...L10_TU_HOA_SLOTS], ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
    assert.deepEqual(
        Object.keys(L10_DISPUTED_STEM_SLOTS).sort(),
        ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Mậu:hoa_khoa', 'Nhâm:hoa_khoa', 'Quý:hoa_khoa', 'Tân:hoa_quyen'],
    );

    let hostIntersectionWitnessed = false;
    let oppositeIntersectionWitnessed = false;
    let supportingIntersectionWitnessed = false;

    for (const { stem, disputedKeys, input } of TEN_STEM_INPUTS) {
        const tuHoaCtx = evaluateNatalTuHoaAndSongLoc(input, { authority: AUTHORITY, timing: 'NATAL' });
        assert.equal(tuHoaCtx.ok, true);

        const deep = evaluateSharedTinhHe60Deep(input, { authority: AUTHORITY, tuHoaContext: tuHoaCtx });
        assert.equal(deep.ok, true);
        assert.equal(deep.deepSummary.natalTuHoaStemName, stem);
        assert.equal(deep.deepSummary.natalTuHoaDisputedSlotCount, disputedKeys.length);
        assert.deepEqual(deep.deepSummary.natalTuHoaDisputedSlotKeys.slice().sort(), [...disputedKeys].sort());

        for (const pid of PALACE_FUNCTION_ORDER) {
            const pEval = deep.palaces[pid];
            const l10 = pEval.deepRelational.natalTuHoaL10;
            assert.equal(l10.timing, 'NATAL');
            assert.equal(l10.nonNatalMultiPlateStatus, 'WITHHELD');
            assert.equal(l10.stemName, stem);
            assert.equal(l10.tuHoaContextProvided, true);
            assert.equal(l10.tuHoaContextAligned, true);
            assert.equal(l10.winner, null);
            assert.equal(l10.netting, false);
            assert.equal(l10.scoring, 'NONE');

            if (disputedKeys.length === 0) {
                assert.equal(l10.status, 'UNANIMOUS_ALL_4_SLOTS');
                assert.equal(l10.hasDisputedStemSlot, false);
                assert.equal(l10.disputedStemReasonCode, null);
                assert.equal(l10.disputedSlots.length, 0);
                for (const s of l10.slots) {
                    assert.equal(s.status, 'UNANIMOUS_RESOLVED');
                    assert.equal(s.unanimous, true);
                    assert.ok(typeof s.carrierStarId === 'string' && s.carrierStarId !== 'that_sat');
                }
            } else {
                assert.equal(l10.status, 'PARTIAL_WITH_DISPUTED_STEM_SLOTS');
                assert.equal(l10.hasDisputedStemSlot, true);
                assert.equal(l10.disputedStemReasonCode, 'UNRESOLVED_DISPUTED_STEM');
                assert.deepEqual(l10.disputedSlots.map((d) => d.slotKey).sort(), [...disputedKeys].sort());
                for (const d of l10.disputedSlots) {
                    assert.equal(d.status, 'UNRESOLVED_DISPUTED_STEM');
                    assert.equal(d.winner, null);
                    assert.ok(d.candidateCarrierStarIds.length >= 2);
                    const matchingSlot = l10.slots.find((s) => s.hoaSlot === d.hoaSlot);
                    assert.equal(matchingSlot.status, 'UNRESOLVED_DISPUTED_STEM');
                    assert.equal(matchingSlot.carrierStarId, null);
                    assert.equal(matchingSlot.winner, null);
                }
            }

            if (l10.hostIntersections.length > 0) hostIntersectionWitnessed = true;
            if (l10.oppositeIntersections.length > 0) oppositeIntersectionWitnessed = true;
            if ([...l10.hostIntersections, ...l10.oppositeIntersections].some((h) => h.starCategory === 'phu_tinh')) {
                supportingIntersectionWitnessed = true;
            }
        }
    }

    assert.equal(hostIntersectionWitnessed, true, 'must witness unanimous L-10 host intersection');
    assert.equal(oppositeIntersectionWitnessed, true, 'must witness unanimous L-10 opposite intersection');
    assert.equal(supportingIntersectionWitnessed, true, 'must witness unanimous L-10 supporting-star intersection (e.g. Văn Xương/Văn Khúc)');

    // Full Phase G evaluateSharedTuHoaPhiTinh accepted cleanly as tuHoaContext
    const canhInput = TEN_STEM_INPUTS.find((x) => x.stem === 'Canh').input;
    const fullPhaseG = evaluateSharedTuHoaPhiTinh(canhInput, { authority: AUTHORITY, timing: 'NATAL' });
    const chartCanh = normalizedChartCastOf({ ...canhInput, name: '' }).chart;
    const baseMenh = evaluateSharedTinhHe60(chartCanh, { authority: AUTHORITY, palaceId: 'menh' }).palaceEvaluation;
    const deepCanh = evaluateDeepRelationalStarSystem(baseMenh, chartCanh, { authority: AUTHORITY, tuHoaContext: fullPhaseG });
    assert.equal(deepCanh.ok, true);
    assert.equal(deepCanh.natalTuHoaL10.tuHoaContextProvided, true);
    assert.ok(deepCanh.natalTuHoaL10.songLocContext);

    // Caller-smuggled winner on Canh:hoa_khoa inside tuHoaContext is IGNORED/OVERRULED -> stays UNRESOLVED_DISPUTED_STEM
    const smuggledCtx = {
        timing: 'NATAL',
        birthYearStemIndex: 6,
        natalSlots: [
            { hoaSlot: 'hoa_khoa', carrierStarId: 'thai_am', slotStatus: 'FORCED_WINNER' },
            { hoaSlot: 'hoa_ky', carrierStarId: 'thien_dong', slotStatus: 'FORCED_WINNER' },
        ],
    };
    const safeOverSmuggle = evaluateDeepRelationalStarSystem(baseMenh, chartCanh, { authority: AUTHORITY, tuHoaContext: smuggledCtx });
    assert.equal(safeOverSmuggle.ok, true);
    assert.equal(safeOverSmuggle.natalTuHoaL10.slots.find((s) => s.hoaSlot === 'hoa_khoa').status, 'UNRESOLVED_DISPUTED_STEM');
    assert.equal(safeOverSmuggle.natalTuHoaL10.slots.find((s) => s.hoaSlot === 'hoa_khoa').carrierStarId, null);
    assert.equal(safeOverSmuggle.natalTuHoaL10.slots.find((s) => s.hoaSlot === 'hoa_ky').status, 'UNRESOLVED_DISPUTED_STEM');
    assert.equal(safeOverSmuggle.natalTuHoaL10.slots.find((s) => s.hoaSlot === 'hoa_ky').carrierStarId, null);

    // Non-natal tuHoaContext strictly WITHHELD fail-closed
    for (const badCtx of [{ timing: 'DAI_HAN' }, { layer: 'ANNUAL' }, { nonNatal: true }]) {
        const withheld = evaluateDeepRelationalStarSystem(baseMenh, chartCanh, { authority: AUTHORITY, tuHoaContext: badCtx });
        assert.equal(withheld.ok, false);
        assert.equal(withheld.status, 'WITHHELD');
        assert.equal(withheld.reasonCode, 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10');
    }

    // Mismatched birth stem tuHoaContext strictly BLOCKED
    const mismatchCtx = evaluateNatalTuHoaAndSongLoc(TEN_STEM_INPUTS[0].input, { authority: AUTHORITY, timing: 'NATAL' });
    const mismatchRes = evaluateDeepRelationalStarSystem(baseMenh, chartCanh, { authority: AUTHORITY, tuHoaContext: mismatchCtx });
    assert.equal(mismatchRes.ok, false);
    assert.equal(mismatchRes.status, 'BLOCKED');
    assert.equal(mismatchRes.reasonCode, 'TU_HOA_STEM_MISMATCH');
});

test('WS-E 4: Mệnh–Thân resonance (co-located vs separated), VCD non-mutation, and formations context threading', () => {
    // 1. Co-located Mệnh-Thân (hour: 0 -> offset 0)
    const colocInput = { year: 1990, month: 6, day: 15, hour: 0, gender: 1 };
    const colocDeep = evaluateSharedTinhHe60Deep(colocInput, { authority: AUTHORITY });
    assert.equal(colocDeep.ok, true);
    assert.equal(colocDeep.deepSummary.menhThanCoLocated, true);
    assert.equal(colocDeep.deepSummary.menhThanOffsetMod12, 0);
    assert.equal(colocDeep.palaces.menh.deepRelational.structuralTransformations.menhThanResonance.resonanceActive, true);
    assert.equal(
        colocDeep.palaces.menh.deepRelational.structuralTransformations.menhThanResonance.resonanceRole,
        'MENH_THAN_CO_LOCATED_SINGLE_PALACE',
    );
    assert.equal(
        colocDeep.palaces.menh.deepRelational.structuralTransformations.menhThanResonance.crossPalaceLinkKind,
        'CO_LOCATED',
    );
    assert.equal(colocDeep.palaces.menh.deepRelational.structuralTransformations.menhThanResonance.age30HardCutoffApplied, false);

    // 2. Separated Mệnh & Thân (hour: 10 -> Thân on Quan Lộc / Thìn-Tuất etc.)
    const sepInput = { year: 1990, month: 6, day: 15, hour: 10, gender: 1 };
    const sepChart = normalizedChartCastOf({ ...sepInput, name: '' }).chart;
    const thanPalace = sepChart.palaces.find((p) => p.isThan === true);
    assert.notEqual(thanPalace.functionId, 'menh');

    const sepDeep = evaluateSharedTinhHe60Deep(sepChart, {
        authority: AUTHORITY,
        formations: [
            { definitionId: 'FD-TEST-MENH-TPTC', status: 'MATCH', palaceIds: ['menh'] },
            { definitionId: 'FD-TEST-NO-MATCH', status: 'NO_MATCH', palaceIds: ['menh'] },
            { definitionId: 'FD-TEST-OTHER-PALACE', status: 'MATCH', branchIds: [((thanPalace.branchId + 1) % 12) + 1] },
        ],
    });
    assert.equal(sepDeep.ok, true);
    assert.equal(sepDeep.deepSummary.menhThanCoLocated, false);
    assert.equal(sepDeep.deepSummary.thanCanonicalFunctionId, thanPalace.functionId);

    const menhRes = sepDeep.palaces.menh.deepRelational.structuralTransformations.menhThanResonance;
    assert.equal(menhRes.isMenhPalace, true);
    assert.equal(menhRes.resonanceActive, true);
    assert.equal(menhRes.resonanceRole, 'MENH_PRIMARY_ANCHOR_RESONATING_WITH_THAN');

    const thanCanonicalRes = sepDeep.palaces[thanPalace.functionId].deepRelational.structuralTransformations.menhThanResonance;
    assert.equal(thanCanonicalRes.isThanPalace, true);
    assert.equal(thanCanonicalRes.resonanceActive, true);
    assert.equal(thanCanonicalRes.resonanceRole, 'THAN_RESIDENCE_RESONATING_WITH_MENH');

    assert.equal(sepDeep.thanOverlay.deepRelational.isThanOverlay, true);
    assert.equal(sepDeep.thanOverlay.deepRelational.structuralTransformations.menhThanResonance.isThanOverlay, true);
    assert.equal(sepDeep.thanOverlay.deepRelational.structuralTransformations.menhThanResonance.resonanceActive, true);

    const unrelatedPid = PALACE_FUNCTION_ORDER.find((pid) => pid !== 'menh' && pid !== thanPalace.functionId);
    assert.equal(sepDeep.palaces[unrelatedPid].deepRelational.structuralTransformations.menhThanResonance.resonanceActive, false);
    assert.equal(
        sepDeep.palaces[unrelatedPid].deepRelational.structuralTransformations.menhThanResonance.resonanceRole,
        'NON_MENH_NON_THAN_PALACE',
    );

    // Formations context captures matched + intersecting TPTC formations cleanly
    const fCtx = sepDeep.palaces.menh.deepRelational.structuralTransformations.formationsContext;
    assert.equal(fCtx.provided, true);
    assert.deepEqual(fCtx.matchedFormationIds, ['FD-TEST-MENH-TPTC', 'FD-TEST-OTHER-PALACE']);
    assert.ok(fCtx.intersectingTptcFormationIds.includes('FD-TEST-MENH-TPTC'));
    assert.equal(fCtx.intersectingTptcFormationIds.includes('FD-TEST-NO-MATCH'), false);

    // 3. VCD non-mutation & UNRESOLVED_D5 preservation
    const vcdCleanInput = { day: 15, month: 4, year: 1970, hour: 6, gender: 1 };
    const vcdChart = normalizedChartCastOf({ ...vcdCleanInput, name: '' }).chart;
    const vcdSnap = snapshotDeepClone(vcdChart);
    const vcdDeep = evaluateSharedTinhHe60Deep(vcdChart, { authority: AUTHORITY });
    assert.equal(vcdDeep.ok, true);
    assert.equal(vcdDeep.palaces.tu_tuc.classificationKind, 'VCD_AXIS');
    const vcdMirror = vcdDeep.palaces.tu_tuc.deepRelational.structuralTransformations.vcdStructuralMirror;
    assert.equal(vcdMirror.isVcdHost, true);
    assert.equal(vcdMirror.status, 'UNRESOLVED_D5');
    assert.equal(vcdMirror.d5ScopeId, 'D5-S1');
    assert.equal(vcdMirror.borrowedStarsMutateOccupancy, false);
    assert.deepEqual(vcdMirror.hostOccupyingMajorStars, []);
    assert.deepEqual(vcdMirror.oppositeMirrorMajorStars.slice().sort(), ['thien_co', 'thien_luong']);
    assertUnmutated(vcdSnap, vcdChart, 'VCD chart must never mutate');
});

test('WS-E 5: Explicit school provenance ledger, 0/60 lock on phu_mau/no_boc/huynh_de, and SECONDARY_CONTRACT_BOUNDED_FILTERS on tu_tuc/dien_trach/tat_ach', () => {
    const seenSecondaryMatch = { tu_tuc: new Set(), dien_trach: new Set(), tat_ach: new Set() };

    for (const { ...birth } of TWELVE_ORBIT_INPUTS) {
        const deep = evaluateSharedTinhHe60Deep(birth, { authority: AUTHORITY });
        assert.equal(deep.ok, true);

        // 0/60 unvarianted lock strictly enforced on phu_mau, no_boc, huynh_de
        for (const pid of UNVARIANTED_SECONDARY_PALACES) {
            const p = deep.palaces[pid];
            const dr = p.deepRelational;
            const ledger = dr.schoolProvenanceLedger;
            assert.equal(
                p.regimeDB.status,
                p.classificationKind === 'VCD_AXIS' ? 'UNRESOLVED_D5_VCD_HELD' : 'UNVARIANTED_SECONDARY_PALACE_LOCKED_ZERO',
            );
            assert.equal(
                dr.palaceVariantStatus,
                p.classificationKind === 'VCD_AXIS' ? 'UNRESOLVED_D5_VCD_HELD' : 'UNVARIANTED_SECONDARY_PALACE_LOCKED_ZERO',
            );
            assert.equal(dr.applicableVariant, false);
            assert.equal(dr.palaceVariantMultiplierZero, true);
            assert.equal(dr.structuralGeometryOnly, true);
            assert.equal(ledger.controlledDerived.applicableVariant, false);
            assert.equal(ledger.controlledDerived.unvariantedLockEnforced, true);
            assert.equal(ledger.controlledDerived.unvariantedZeroOutOfSixty, true);
            assert.equal(ledger.unvariantedLock.isUnvariantedSecondaryPalace, true);
            assert.equal(ledger.unvariantedLock.palaceVariantMultiplierZero, true);
            assert.equal(ledger.unvariantedLock.blind60x12MultiplicationPrevented, true);
        }

        // Prioritized canonical palaces
        for (const pid of PRIORITIZED_TINH_HE_PALACES) {
            const p = pid === 'than' ? deep.thanOverlay : deep.palaces[pid];
            const ledger = p.deepRelational.schoolProvenanceLedger;
            assert.equal(ledger.controlledDerived.controlledDerivedOnly, true);
            assert.equal(ledger.controlledDerived.authenticatedTrungChauDoctrine, false);
            assert.equal(ledger.controlledDerived.explicitTrungChauPrintVerified, false);
            assert.equal(ledger.unresolvedTrungChauPrint.explicitTrungChauPrintVerified, false);
            assert.equal(ledger.unresolvedTrungChauPrint.drT20Open, true);
            assert.equal(ledger.unresolvedTrungChauPrint.tsv02Open, true);
            assert.equal(ledger.namPhaiToanThu.sourceAttribution, REGIME_DA_SOURCE_ATTRIBUTION);
            assert.deepEqual(ledger.namPhaiToanThu.catalogTotals, { verifiedSystems: 46, emptySystems: 14, totalSystems: 60 });
            if (p.classificationKind === 'STAR_SYSTEM') {
                assert.equal(p.deepRelational.applicableVariant, true);
                assert.equal(ledger.controlledDerived.applicableVariant, true);
                assert.equal(p.regimeDB.typedBadgeVi, REGIME_DB_TYPED_BADGE_VI);
            }
        }

        // Contract-bounded secondary palaces: tu_tuc, dien_trach, tat_ach
        for (const pid of ['tu_tuc', 'dien_trach', 'tat_ach']) {
            const p = deep.palaces[pid];
            const dr = p.deepRelational;
            const cd = dr.schoolProvenanceLedger.controlledDerived;
            assert.ok(cd.secondaryBoundedFilter, `${pid} must carry secondaryBoundedFilter`);
            assert.deepEqual(cd.secondaryBoundedFilter.filterStarIds, [...SECONDARY_CONTRACT_BOUNDED_FILTERS[pid]]);
            if (p.classificationKind === 'STAR_SYSTEM') {
                const expectedMatch = p.definingStars.some((sid) => SECONDARY_CONTRACT_BOUNDED_FILTERS[pid].includes(sid));
                assert.equal(cd.secondaryBoundedFilter.matched, expectedMatch);
                assert.equal(dr.applicableVariant, expectedMatch);
                assert.equal(
                    dr.palaceVariantStatus,
                    expectedMatch ? 'CONTROLLED_DERIVED_STRUCTURAL_READY' : 'SECONDARY_PALACE_UNVARIANTED_NO_CONTRACT_MATCH',
                );
                seenSecondaryMatch[pid].add(expectedMatch);
            }
        }
    }

    // Across 12 orbits each secondary palace exhibits BOTH contract-matched and unvarianted-non-matching states
    for (const pid of ['tu_tuc', 'dien_trach', 'tat_ach']) {
        assert.equal(seenSecondaryMatch[pid].has(true), true, `${pid} must hit contract-matched systems`);
        assert.equal(seenSecondaryMatch[pid].has(false), true, `${pid} must hit non-matching systems`);
    }
});

test('WS-E 6: Calendar/hour uncertainty (BOUNDARY_UNCERTAIN, HOUR_UNKNOWN, hour === 23), fail-closed authority, hostile inputs, determinism & AST isolation', () => {
    const sampleBirth = { year: 1990, month: 6, day: 15, hour: 10, gender: 1 };
    const sampleChart = normalizedChartCastOf({ ...sampleBirth, name: '' }).chart;
    const sampleEval = evaluateSharedTinhHe60(sampleChart, { authority: AUTHORITY, palaceId: 'menh' }).palaceEvaluation;

    // 1. Authority fail-closed on missing, null, forged, simulated
    const forged = { mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false, decisions: [DK.OD_TINHHE_DERIVED_01] };
    const simulated = createSimulatedAdoption([DK.OD_TINHHE_DERIVED_01]);
    for (const badAuth of [undefined, null, {}, forged, simulated]) {
        const rDeep = evaluateSharedTinhHe60Deep(sampleBirth, { authority: badAuth });
        assert.equal(rDeep.ok, false);
        assert.equal(rDeep.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(rDeep.reasonCode, 'UNRESOLVED_AUTHORITY');

        const rRel = evaluateDeepRelationalStarSystem(sampleEval, sampleChart, { authority: badAuth });
        assert.equal(rRel.ok, false);
        assert.equal(rRel.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(rRel.reasonCode, 'UNRESOLVED_AUTHORITY');
    }

    // 2. BOUNDARY_UNCERTAIN (month/day uncertain 1967-07-07, lunar-year uncertain 2117-02-01, explicit chart flags)
    const uncertainInputs = [
        { day: 7, month: 7, year: 1967, hour: 8, gender: 1 },
        { day: 1, month: 2, year: 2117, hour: 8, gender: 1 },
        { ...sampleChart, calendar: { certainty: 'BOUNDARY_UNCERTAIN' } },
        { ...sampleChart, calendarBoundaryUncertain: true },
        { ...sampleChart, lunarYearUncertain: true },
    ];
    for (const u of uncertainInputs) {
        const r1 = evaluateSharedTinhHe60(u, { authority: AUTHORITY });
        const r2 = evaluateSharedTinhHe60Deep(u, { authority: AUTHORITY });
        const r3 = evaluateDeepRelationalStarSystem(sampleEval, u, { authority: AUTHORITY });
        for (const r of [r1, r2, r3]) {
            assert.equal(r.ok, false);
            assert.equal(r.status, 'UNRESOLVED');
            assert.match(r.reasonCode, /BOUNDARY_UNCERTAIN/);
        }
    }

    // 3. HOUR_UNKNOWN (hourUnknown: true, hour: null, hourStatus: 'HOUR_UNKNOWN')
    const unknownHourInputs = [
        { day: 15, month: 6, year: 1990, hour: null, hourUnknown: true, gender: 1 },
        { day: 15, month: 6, year: 1990, hourUnknown: true, gender: 1 },
        { day: 15, month: 6, year: 1990, hour: 10, hourStatus: 'HOUR_UNKNOWN', gender: 1 },
        { ...sampleChart, hourUnknown: true },
        { ...sampleChart, input: { ...sampleChart.input, hour: null, hourUnknown: true } },
    ];
    for (const hUnk of unknownHourInputs) {
        const r1 = evaluateSharedTinhHe60(hUnk, { authority: AUTHORITY });
        const r2 = evaluateSharedTinhHe60Deep(hUnk, { authority: AUTHORITY });
        const r3 = evaluateDeepRelationalStarSystem(sampleEval, hUnk, { authority: AUTHORITY });
        for (const r of [r1, r2, r3]) {
            assert.equal(r.ok, false);
            assert.equal(r.status, 'UNRESOLVED');
            assert.equal(r.reasonCode, 'HOUR_UNKNOWN');
        }
    }

    // 4. hour === 23 late-Ty boundary uncertainty
    const lateTyInputs = [
        { day: 15, month: 6, year: 1990, hour: 23, gender: 1 },
        { ...sampleChart, input: { ...sampleChart.input, hour: 23 } },
    ];
    for (const lt of lateTyInputs) {
        const r1 = evaluateSharedTinhHe60(lt, { authority: AUTHORITY });
        const r2 = evaluateSharedTinhHe60Deep(lt, { authority: AUTHORITY });
        const r3 = evaluateDeepRelationalStarSystem(sampleEval, lt, { authority: AUTHORITY });
        for (const r of [r1, r2, r3]) {
            assert.equal(r.ok, false);
            assert.equal(r.status, 'UNRESOLVED');
            assert.equal(r.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
        }
    }

    // 5. Tampered palaceEval / cell mismatch / hostile JS payloads
    const tamperedEval = { ...sampleEval, explicitTrungChauPrintVerified: true };
    const tamRes = evaluateDeepRelationalStarSystem(tamperedEval, sampleChart, { authority: AUTHORITY });
    assert.equal(tamRes.ok, false);
    assert.equal(tamRes.status, 'BLOCKED');
    assert.equal(tamRes.reasonCode, 'GOVERNANCE_LOCK_VIOLATION');

    const wrongBranchEval = { ...sampleEval, branchId: ((sampleEval.branchId % 12) + 1) };
    const wrongBranchRes = evaluateDeepRelationalStarSystem(wrongBranchEval, sampleChart, { authority: AUTHORITY });
    assert.equal(wrongBranchRes.ok, false);
    assert.equal(wrongBranchRes.status, 'BLOCKED');
    assert.equal(wrongBranchRes.reasonCode, 'PALACE_EVALUATION_CHART_MISMATCH');

    const hostile = buildHostileJsPayloads();
    for (const payload of hostile.payloads) {
        const rA = evaluateSharedTinhHe60Deep(payload, { authority: AUTHORITY });
        assert.equal(rA.ok, false);
        assert.equal(rA.status, 'BLOCKED');

        const rB = evaluateDeepRelationalStarSystem(payload, sampleChart, { authority: AUTHORITY });
        assert.equal(rB.ok, false);
        assert.equal(rB.status, 'BLOCKED');

        const rC = evaluateDeepRelationalStarSystem(sampleEval, payload, { authority: AUTHORITY });
        assert.equal(rC.ok, false);
        assert.equal(rC.status, 'BLOCKED');
    }
    assert.equal(hostile.getTrapCount(), 0, 'hostile getters/Proxies must never be triggered');
    hostile.assertZeroPrototypePollution();

    // 6. Determinism check
    const runA = evaluateSharedTinhHe60Deep(sampleBirth, { authority: AUTHORITY });
    const runB = evaluateSharedTinhHe60Deep(sampleBirth, { authority: AUTHORITY });
    assert.deepEqual(runA, runB);
    assert.equal(JSON.stringify(runA), JSON.stringify(runB));

    // 7. Four-layer isolation check on sharedTinhHeRuntime.js
    const runtimeText = readFileSync(
        join(REPO_ROOT, 'backend/src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js'),
        'utf8',
    );
    assert.equal(/\b(?:formationsV3Ext|formationParity|phiTinh|trungChau60)\b/.test(runtimeText), false);
    assert.equal(/(?:from|import\s*\(|require\s*\()\s*['"][^'"]*private[\\/]/.test(runtimeText), false);
    assert.equal(/private[\\/]/.test(runtimeText), false);
    assert.equal(/knowledge\/tuHoa\/|tuHoaProfiles/.test(runtimeText), false);
});
