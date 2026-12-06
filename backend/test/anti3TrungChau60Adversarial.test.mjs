// Independent Adversarial QA — Phase 2 Trung Châu 60-Star-System, 6-State Machine,
// Lục Bân Triệu vs Vương Đình Chi Divergence, Virtual D-5 VCD Comparator,
// Zero Public Exposure & vn-tam-hop-default Zero-Regression Attack Suite.
// Zero wall-clock timing assertions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { DEFAULT_SCHOOL, resolveSchool } from '../src/engine/schoolProfile.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { defaultV3Release, V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import rawStarStatus from '../src/data/starStatus.json' with { type: 'json' };
import rawTuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };
import rawTuHoaProfiles from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };

import {
    ORBIT_6_SELF_REFLECTED_SYSTEM_IDS,
    SIXTY_STAR_SYSTEM_IDS,
    SPEC_VECTOR_MODE_MAP,
    SYS_55_UNIQUE_VACUUM_SYSTEM_ID,
    TRUNG_CHAU_60_SCHEMA,
    TRUNG_CHAU_BREAKER_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    TRUNG_CHAU_ORBITS,
    TRUNG_CHAU_PIPELINE_STEPS,
    TRUNG_CHAU_RESCUE_IDS,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    TRUNG_CHAU_TRANSFORM_IDS,
    TWELVE_VCD_AXIS_IDS,
    VCD_COMPARATOR_LIMITS,
    VCD_VIRTUAL_MODES,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    evaluatePalaceGeometry,
    evaluateTrungChauFormationState,
    evaluateTrungChauVcdVirtualLayer,
    getLucVuongDivergenceCatalog,
    identifyChartOrbit,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
} from '../private/trungChau60/index.js';

import { buildPhiHoaGraph, PHI_TINH_MODES } from '../private/phiTinh/index.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const SIXTY_SYSTEMS_SPEC = JSON.parse(
    readFileSync(
        `${REPO_ROOT}docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json`,
        'utf8',
    ),
);

const LUC_VUONG_D5_SPEC = JSON.parse(
    readFileSync(
        `${REPO_ROOT}docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json`,
        'utf8',
    ),
);

const VALID_T1_GRADES = new Set(['M', 'V', 'Đ', 'B', 'H']);
const FUNCTIONS_12 = Object.freeze([
    'menh',
    'phu_mau',
    'phuc_duc',
    'dien_trach',
    'quan_loc',
    'no_boc',
    'thien_di',
    'tat_ach',
    'tai_bach',
    'tu_tuc',
    'phu_the',
    'huynh_de',
]);

function wrapBranch(x) {
    return ((((x - 1) % 12) + 12) % 12) + 1;
}

/**
 * Verifies mandatory inert governance sentinels (`proseAllowed === false`, categorical T1 brightness codes)
 * and delegates deep evaluative/scoring/prose key scanning to `assertZeroEvaluativeOrProseLeak`.
 */
function assertStrictInertNoScoringOrProse(rootValue) {
    const sanitizeForHelper = (node) => {
        if (node === null || typeof node !== 'object') return node;
        if (Array.isArray(node)) return node.map(sanitizeForHelper);
        const out = {};
        for (const [k, v] of Object.entries(node)) {
            if (k === 'proseAllowed') {
                assert.equal(v, false, 'proseAllowed governance lock must strictly equal false');
                continue;
            }
            if (k === 't1GradeIfEvaluatedAtEmptyBranch' || k === 'neverReEvaluatedAtEmptyBranch') {
                assert.ok(v === null || VALID_T1_GRADES.has(v), `unexpected T1 brightness symbol: ${String(v)}`);
                continue;
            }
            if (k === 'taiBachAuspiciousStars' || k === 'quanLocAuspiciousStars') {
                assert.ok(
                    Array.isArray(v) && v.every((item) => typeof item === 'string'),
                    `${k} must strictly be an array of catalog star IDs, never a score`,
                );
                continue;
            }
            out[k] = sanitizeForHelper(v);
        }
        return out;
    };
    assertZeroEvaluativeOrProseLeak(sanitizeForHelper(rootValue));
}

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'every returned object/array must be deep-frozen');
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            assertDeepFrozen(desc.value, seen);
        }
    }
}

function parseSolarWitness(solarInputStr) {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):\d{2}\|gender=(-?1)$/.exec(solarInputStr);
    assert.ok(m, `invalid witness solarInput format: ${solarInputStr}`);
    return {
        year: Number(m[1]),
        month: Number(m[2]),
        day: Number(m[3]),
        hour: Number(m[4]),
        gender: Number(m[5]),
    };
}

/**
 * Constructs a controlled, topologically valid 14-major-ring chart for deterministic state-machine boundary testing.
 */
function buildCanonicalRingChart({
    tuViBranchId = 3,
    menhBranchId = 5,
    canIndex = 0,
    isLeapMonth = false,
    extraStarsByBranch = {},
    tuanBranches = [],
    trietBranches = [],
    thanBranchId = menhBranchId,
} = {}) {
    const thienPhuBranchId = wrapBranch(18 - tuViBranchId);
    const majorPlacements = [
        ['tu_vi', tuViBranchId],
        ['thien_co', wrapBranch(tuViBranchId - 1)],
        ['thai_duong', wrapBranch(tuViBranchId - 3)],
        ['vu_khuc', wrapBranch(tuViBranchId - 4)],
        ['thien_dong', wrapBranch(tuViBranchId - 5)],
        ['liem_trinh', wrapBranch(tuViBranchId + 4)],
        ['thien_phu', thienPhuBranchId],
        ['thai_am', wrapBranch(thienPhuBranchId + 1)],
        ['tham_lang', wrapBranch(thienPhuBranchId + 2)],
        ['cu_mon', wrapBranch(thienPhuBranchId + 3)],
        ['thien_tuong', wrapBranch(thienPhuBranchId + 4)],
        ['thien_luong', wrapBranch(thienPhuBranchId + 5)],
        ['that_sat', wrapBranch(thienPhuBranchId + 6)],
        ['pha_quan', wrapBranch(thienPhuBranchId + 10)],
    ];

    const palaces = [];
    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const fnIdx = (branchId - menhBranchId + 12) % 12;
        const functionId = FUNCTIONS_12[fnIdx];
        const stars = [];

        for (const [starId, b] of majorPlacements) {
            if (b === branchId) {
                stars.push({
                    starId,
                    category: 'chinh_tinh',
                    brightness: rawStarStatus[starId]?.[branchId - 1] ?? 'M',
                });
            }
        }
        for (const extraId of extraStarsByBranch[branchId] ?? []) {
            const cat = getStarById(extraId);
            assert.ok(cat, `unknown catalog star ${extraId}`);
            stars.push({ starId: extraId, category: cat.category });
        }

        palaces.push({
            id: String(branchId),
            branchId,
            functionId,
            isMenh: branchId === menhBranchId,
            isThan: branchId === thanBranchId,
            isTuan: tuanBranches.includes(branchId),
            isTriet: trietBranches.includes(branchId),
            stars,
        });
    }

    for (const hoaId of TU_HOA_SLOTS) {
        const carrierStarId = tuHoaCarrier('RUNTIME_ENGINE', canIndex, hoaId);
        const carrierPalace = palaces.find((p) => p.stars.some((s) => s.starId === carrierStarId));
        if (carrierPalace && !carrierPalace.stars.some((s) => s.starId === hoaId)) {
            carrierPalace.stars.push({
                starId: hoaId,
                category: 'tu_hoa',
                association: {
                    type: 'tu_hoa',
                    sourceStarId: carrierStarId,
                    status: 'same_palace',
                },
            });
        }
    }

    const byStarId = {};
    for (const p of palaces) {
        for (const s of p.stars) {
            (byStarId[s.starId] ??= []).push({ palaceId: p.id, branchId: p.branchId });
        }
    }

    return {
        ok: true,
        schoolId: 'vn-tam-hop-default',
        lunar: { canIndex, isLeapMonth },
        palaces,
        byStarId,
    };
}

test('Trung Châu 60 hostile JS/AST bombardment: all exported entrypoints reject Proxies, getters, shallow-frozen traps, cycles, depth/node bombs, and pollution with zero traps', () => {
    const hostile = buildHostileJsPayloads();
    const validChart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;

    let extraTrapHits = 0;
    const frozenGetterChart = Object.freeze(
        Object.defineProperty({}, 'palaces', {
            enumerable: true,
            get() {
                extraTrapHits += 1;
                throw new Error('FROZEN_GETTER_TRAP');
            },
        }),
    );
    const shallowFrozenProxyChart = Object.freeze({
        palaces: new Proxy([], {
            get() {
                extraTrapHits += 1;
                throw new Error('NESTED_PROXY_TRAP');
            },
        }),
    });
    const frozenTargetProxy = new Proxy(Object.freeze({ palaces: [] }), {
        ownKeys() {
            extraTrapHits += 1;
            throw new Error('FROZEN_TARGET_PROXY_OWNKEYS');
        },
    });

    const allHostile = [
        ...Object.entries(hostile.byId),
        ['frozenGetterChart', frozenGetterChart],
        ['shallowFrozenProxyChart', shallowFrozenProxyChart],
        ['frozenTargetProxy', frozenTargetProxy],
    ];

    for (const [label, payload] of allHostile) {
        const oRes = identifyChartOrbit(payload);
        assert.equal(oRes.ok, false, `identifyChartOrbit(${label}) must fail closed`);
        assertDeepFrozen(oRes);

        const gRes = evaluatePalaceGeometry(payload, 'menh');
        assert.equal(gRes.ok, false, `evaluatePalaceGeometry(chart=${label}) must fail closed`);

        const gSelRes = evaluatePalaceGeometry(validChart, payload);
        assert.equal(gSelRes.ok, false, `evaluatePalaceGeometry(selector=${label}) must fail closed`);

        const sRes = identifyPalaceStarSystem(payload, 'menh');
        assert.equal(sRes.ok, false, `identifyPalaceStarSystem(chart=${label}) must fail closed`);

        const sSelRes = identifyPalaceStarSystem(validChart, payload);
        assert.equal(sSelRes.ok, false, `identifyPalaceStarSystem(selector=${label}) must fail closed`);

        const allRes = evaluateAll12PalaceStarSystems(payload);
        assert.equal(allRes.ok, false, `evaluateAll12PalaceStarSystems(${label}) must fail closed`);

        const fRes = evaluateTrungChauFormationState(payload, 'menh', { variant: 'LUC_BAN_TRIEU' });
        assert.equal(fRes.state, 'UNRESOLVED', `evaluateTrungChauFormationState(chart=${label}) must fail closed`);
        assert.equal(fRes.editorialRelease, 'WITHHELD');
        assertDeepFrozen(fRes);

        const fTargetRes = evaluateTrungChauFormationState(validChart, payload, { variant: 'LUC_BAN_TRIEU' });
        assert.equal(fTargetRes.state, 'UNRESOLVED', `evaluateTrungChauFormationState(target=${label}) must fail closed`);

        const fOptsRes = evaluateTrungChauFormationState(validChart, 'menh', payload);
        assert.equal(fOptsRes.state, 'UNRESOLVED', `evaluateTrungChauFormationState(options=${label}) must fail closed`);

        const cmpRes = compareLucVuongVariantsOnChart(payload, 'menh');
        assert.equal(cmpRes.variantAgreement, false, `compareLucVuongVariantsOnChart(chart=${label})`);
        assert.equal(cmpRes.winnerSelected, null);
        assertDeepFrozen(cmpRes);

        const vcdChartRes = evaluateTrungChauVcdVirtualLayer(payload, 'menh');
        assert.equal(vcdChartRes.status, 'NOT_EVALUABLE', `evaluateTrungChauVcdVirtualLayer(chart=${label})`);
        assertDeepFrozen(vcdChartRes);

        const vcdSelRes = evaluateTrungChauVcdVirtualLayer(validChart, payload);
        assert.equal(vcdSelRes.status, 'NOT_EVALUABLE', `evaluateTrungChauVcdVirtualLayer(selector=${label})`);

        const vcdOptsRes = evaluateTrungChauVcdVirtualLayer(validChart, 'menh', payload);
        assert.ok(
            ['NOT_EVALUABLE', 'BLOCKED'].includes(vcdOptsRes.status),
            `evaluateTrungChauVcdVirtualLayer(options=${label})`,
        );

        const vcdAllChart = compareAll12PalacesVcdVirtual(payload);
        assert.ok(
            ['NOT_EVALUABLE', 'BLOCKED'].includes(vcdAllChart.status),
            `compareAll12PalacesVcdVirtual(chart=${label})`,
        );

        const vcdAllOpts = compareAll12PalacesVcdVirtual(validChart, payload);
        assert.ok(
            ['NOT_EVALUABLE', 'BLOCKED'].includes(vcdAllOpts.status),
            `compareAll12PalacesVcdVirtual(options=${label})`,
        );
    }

    assert.equal(hostile.getTrapCount(), 0, 'Trung Chau 60 entrypoints must invoke zero hostile getters or Proxy traps');
    assert.equal(extraTrapHits, 0, 'Trung Chau 60 entrypoints must invoke zero frozen/nested/revoked traps');
    hostile.assertZeroPrototypePollution();
});

test('60-Star-System orbit partition (Orbits 1..6), (Sun + Moon) ≡ 4 (mod 12), SYS_55 3/3 vacuum, 18 chart witnesses, and corrupted ring rejection', () => {
    assert.equal(SIXTY_STAR_SYSTEM_IDS.length, 60);
    assert.equal(TWELVE_VCD_AXIS_IDS.length, 12);
    assert.equal(TRUNG_CHAU_ORBITS.length, 6);
    assert.equal(ORBIT_6_SELF_REFLECTED_SYSTEM_IDS.length, 4);
    assert.equal(TRUNG_CHAU_60_SCHEMA, 'b3.private-trung-chau-60/1');
    assert.equal(TRUNG_CHAU_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');

    // 1. Verify all 18 committed solar-input B3 chart witnesses across all 12 Tử Vi branches.
    const seenTuViBranches = new Set();
    let sawSys55Vacuum = false;

    for (const wit of SIXTY_SYSTEMS_SPEC.verifiedChartWitnesses) {
        const input = parseSolarWitness(wit.solarInput);
        const cast = castLocalChart(input);
        const chart = cast.normalizedChart;
        const chartBefore = snapshotDeepClone(chart);

        const orbit = identifyChartOrbit(chart);
        assert.equal(orbit.ok, true, `${wit.witnessId} orbit ok`);
        assert.equal(orbit.sunMoonSumMod12, 4, `${wit.witnessId} (Sun + Moon) mod 12 === 4`);
        assert.equal(orbit.sunMoonInvariantSatisfied, true);
        assert.equal(orbit.tuPhuMirrorSatisfied, true);
        seenTuViBranches.add(orbit.tuViBranchId);
        assertStrictInertNoScoringOrProse(orbit);

        const all12 = evaluateAll12PalaceStarSystems(chart);
        assert.equal(all12.ok, true, `${wit.witnessId} all12 ok`);
        assert.equal(all12.partition.partitionVerified, true);
        assert.equal(all12.partition.populatedSystemCount + all12.partition.vcdAxisCount, 12);

        if (orbit.orbitNumber === 3) {
            assert.equal(all12.partition.populatedSystemCount, 12);
            assert.equal(all12.partition.vcdAxisCount, 0);
        } else if (orbit.orbitNumber === 6) {
            assert.equal(all12.partition.populatedSystemCount, 8);
            assert.equal(all12.partition.vcdAxisCount, 4);
            assert.equal(all12.partition.orbit6SelfReflectedBranchIds.length, 4);
            assert.notEqual(all12.partition.sys55VacuumBranchId, null);

            const sys55Entry = all12.byBranchId[all12.partition.sys55VacuumBranchId];
            assert.equal(sys55Entry.systemId, SYS_55_UNIQUE_VACUUM_SYSTEM_ID);
            assert.equal(sys55Entry.extEmptyCount, 3, 'SYS_55 must have 3/3 empty external TPTC seats pre-borrow');
            assert.equal(sys55Entry.isSys55UniquePreBorrowVacuum, true);
            assert.equal(sys55Entry.virtualBorrowPreview.postBorrowTriadDistinctMajorStarIds.length, 6);
            sawSys55Vacuum = true;
        } else {
            assert.equal(all12.partition.populatedSystemCount, 10);
            assert.equal(all12.partition.vcdAxisCount, 2);
        }

        // Geometry check: bản cung ACTUAL_OCCUPANCY vs external GEOMETRY_ONLY_NOT_OCCUPANCY, Nhị Hợp (15 - branchId).
        for (let b = 1; b <= 12; b += 1) {
            const geom = evaluatePalaceGeometry(chart, b);
            assert.equal(geom.ok, true);
            assert.equal(geom.banCung.occupancyRole, 'ACTUAL_OCCUPANCY');
            assert.equal(geom.xungChieu.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
            assert.equal(geom.tamHop.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
            assert.equal(geom.giap.aspectRole, 'GEOMETRY_ONLY_NOT_OCCUPANCY');
            assert.equal(geom.nhiHop.sixHarmonyFormulaSatisfied, true);
            assertStrictInertNoScoringOrProse(geom);
        }

        assertStrictInertNoScoringOrProse(all12);
        assertUnmutated(chart, chartBefore, `${wit.witnessId} chart must remain 100% unmutated`);
    }

    assert.equal(seenTuViBranches.size, 12, 'witnesses must cover all 12 Tu Vi branches');
    assert.equal(sawSys55Vacuum, true, 'must verify SYS_55 unique 3/3 vacuum');

    // 2. Incomplete / duplicate / corrupted major-ring topology fails closed as NOT_EVALUABLE.
    const valid = buildCanonicalRingChart({ tuViBranchId: 3, menhBranchId: 5 });

    const missingOneMajor = structuredClone(valid);
    missingOneMajor.palaces[2].stars = missingOneMajor.palaces[2].stars.filter((s) => s.starId !== 'tu_vi');
    delete missingOneMajor.byStarId.tu_vi;
    assert.equal(identifyChartOrbit(missingOneMajor).status, 'NOT_EVALUABLE');
    assert.equal(evaluateAll12PalaceStarSystems(missingOneMajor).status, 'NOT_EVALUABLE');
    assert.equal(evaluateTrungChauVcdVirtualLayer(missingOneMajor, 'menh').status, 'NOT_EVALUABLE');

    const dupMajor = structuredClone(valid);
    dupMajor.palaces[0].stars.push({ starId: 'tu_vi', category: 'chinh_tinh', brightness: 'B' });
    assert.equal(identifyChartOrbit(dupMajor).status, 'NOT_EVALUABLE');
    assert.equal(evaluateTrungChauVcdVirtualLayer(dupMajor, 'menh').status, 'NOT_EVALUABLE');

    const swappedRing = structuredClone(valid);
    const liemPalace = swappedRing.palaces.find((p) => p.stars.some((s) => s.starId === 'liem_trinh'));
    const nextPalace = swappedRing.palaces[(liemPalace.branchId % 12)];
    const liemObj = liemPalace.stars.find((s) => s.starId === 'liem_trinh');
    liemPalace.stars = liemPalace.stars.filter((s) => s.starId !== 'liem_trinh');
    nextPalace.stars.push(liemObj);
    swappedRing.byStarId.liem_trinh = [{ palaceId: nextPalace.id, branchId: nextPalace.branchId }];
    assert.equal(identifyChartOrbit(swappedRing).status, 'NOT_EVALUABLE');
    assert.ok(identifyChartOrbit(swappedRing).errorCodes.includes('CORRUPTED_MAJOR_RING_TOPOLOGY'));
});

test('Vô Chính Diệu (D-5) virtual borrowing non-mutation, source brightness retention, Bác Sĩ + Thái Tuế bijection, and CASE-01..10 vectors', () => {
    assert.equal(VCD_VIRTUAL_MODES.length, 5);
    assert.ok(VCD_COMPARATOR_LIMITS.nodes >= 8192);
    const starStatusBefore = snapshotDeepClone(rawStarStatus);

    const ref001Chart = castLocalChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 }).normalizedChart;

    // 1. Execute all 10 committed CASE-01..CASE-10 vectors from luc-vuong-comparison-and-d5-vcd-matrix.json.
    for (const vec of LUC_VUONG_D5_SPEC.d5SexagenaryVcdAndFourSchoolMatrix.inertVcdComparatorSpec.testVectors) {
        let chart;
        if (vec.solarInputOrFixture.syntheticMutationOf === 'Ref001') {
            chart = structuredClone(ref001Chart);
            const tuTuc = chart.palaces.find((p) => p.functionId === 'tu_tuc');
            const menh = chart.palaces.find((p) => p.functionId === 'menh');
            for (const s of tuTuc.stars) {
                if (s.category === 'chinh_tinh') {
                    menh.stars.push(s);
                    chart.byStarId[s.starId] = [{ palaceId: menh.id, branchId: menh.branchId }];
                } else if (s.starId && chart.byStarId[s.starId]) {
                    delete chart.byStarId[s.starId];
                }
            }
            tuTuc.stars = [];
        } else {
            chart = castLocalChart(vec.solarInputOrFixture).normalizedChart;
        }

        const chartBefore = snapshotDeepClone(chart);
        const mappedMode = SPEC_VECTOR_MODE_MAP[vec.optionsMode];
        const res = evaluateTrungChauVcdVirtualLayer(chart, vec.functionPalaceId, { mode: mappedMode });

        assert.equal(res.status, vec.expectedStatus, `${vec.caseId} status`);
        assert.equal(res.editorialRelease, vec.expectedPublication, `${vec.caseId} editorialRelease`);
        assert.equal(res.d5AuthorityState, 'D5_NOT_ADOPTED');
        assert.equal(res.activeBorrowing, 'NONE');
        assert.deepEqual(res.canonicalBorrowedMainStarIds, []);
        assert.equal(res.zeroLeakageIntoVnTamHopDefault, true);
        assert.equal(res.schoolProfileId, 'vn-tam-hop-default');
        assert.equal(res.defaultProfileProtected, 'vn-tam-hop-default');
        assert.equal(res.chartFacts.isVcd, vec.expectedIsVcd, `${vec.caseId} isVcd`);
        assert.equal(res.chartFacts.branchId, vec.expectedBranchId, `${vec.caseId} branchId`);

        if (res.chartFacts.isVcd) {
            assert.deepEqual(res.chartFacts.occupyingMainStarIds, [], 'VCD palace must keep 0 occupying main stars');
        }
        if (mappedMode === 'DEFAULT_FAIL_CLOSED_D5') {
            assert.equal(res.virtualComparison, null);
        } else {
            assert.equal(res.virtualComparison.mutatesCanonicalChart, false);
            const vuong = res.virtualComparison.schools.trung_chau_vuong_dinh_chi;
            // Source brightness retained at donor branch on VCD borrows, never silently overwritten with empty-branch T1 grade.
            if (res.chartFacts.isVcd && vuong.step1PreTriadBorrow) {
                for (const oppStar of res.chartFacts.oppositeMainStars) {
                    const matchingBorrowed = vuong.step1PreTriadBorrow.virtualMainStars.find(
                        (b) => b.starId === oppStar.starId,
                    );
                    if (matchingBorrowed) {
                        assert.equal(matchingBorrowed.retainedOppositeBrightness, oppStar.brightnessAtOppositeBranch);
                        assert.equal(matchingBorrowed.retainedOppositeBranchId, res.chartFacts.oppositeBranchId);
                    }
                }
            }
        }

        if (vec.caseId === 'CASE-09_SYNTHETIC_D5_CX2_EMPTY_TU_TUC') {
            assert.equal(res.b3D5Contract.trigger.trigger, 'MATCH');
        }
        if (vec.caseId === 'CASE-10_TUVI_TY6_OCCUPIED_SYS55_FACING_3_EMPTY_EXT') {
            const vuong = res.virtualComparison.schools.trung_chau_vuong_dinh_chi;
            assert.equal(
                vuong.step2TamPhuongTuChinhAfterStep1.oppositeSeat.source,
                'VCD_EMPTY_BORROWED_STEP1_SELF_REFLECTION',
            );
        }

        assertStrictInertNoScoringOrProse(res);
        assertUnmutated(chart, chartBefore, `${vec.caseId} must never mutate chart palaces or byStarId`);
    }

    // 2. Full-chart VCD & Bác Sĩ / Thái Tuế 12-branch bijection audit across 0-VCD, 2-VCD, and 4-VCD engine charts.
    for (const [expectedVcd, input] of [
        [0, { day: 15, month: 6, year: 1990, hour: 8, gender: 1 }],
        [2, { year: 1993, month: 3, day: 10, hour: 12, gender: 1 }],
        [4, { year: 1986, month: 2, day: 22, hour: 8, gender: 1 }],
    ]) {
        const chart = castLocalChart(input).normalizedChart;
        const chartBefore = snapshotDeepClone(chart);
        const audit = compareAll12PalacesVcdVirtual(chart);
        assert.equal(audit.status, 'COMPLETED_VIRTUAL_AUDIT_WITHHELD');
        assert.equal(audit.isCanonicalEngineMajorRingTopology, true);
        assert.equal(audit.totalVcdPalaceCount, expectedVcd);
        assert.equal(audit.validEngineVcdCount, true);
        assert.equal(audit.doubleEmptyOppositeAxisCount, 0);
        assert.equal(audit.auxiliaryBijectionAudit.bacSi12BranchBijection, true);
        assert.equal(audit.auxiliaryBijectionAudit.thaiTue12BranchBijection, true);
        assert.equal(audit.auxiliaryBijectionAudit.minAuxAtLeastTwo, true);
        assert.equal(audit.allPalacesRLiteralOccupied, true);
        assertStrictInertNoScoringOrProse(audit);
        assertUnmutated(chart, chartBefore, 'compareAll12PalacesVcdVirtual must never mutate chart');
    }

    // Unknown mode fails closed without throwing.
    const unknownModeRes = evaluateTrungChauVcdVirtualLayer(ref001Chart, 'tai_bach', { mode: 'BOGUS_MODE' });
    assert.equal(unknownModeRes.status, 'UNRESOLVED_UNKNOWN_MODE');
    assert.ok(unknownModeRes.holds.includes('UNKNOWN_VCD_COMPARATOR_MODE'));
    assert.deepEqual(unknownModeRes.canonicalBorrowedMainStarIds, []);

    assertUnmutated(rawStarStatus, starStatusBefore, 'starStatus.json must remain 100% untouched');
});

test('Lục Bân Triệu vs Vương Đình Chi non-collapse, 6-state machine precedence, active breakers on Cứu Giải, T1 §3.47 guardrail, and spoofing rejection', () => {
    const catalog = getLucVuongDivergenceCatalog();
    assert.throws(() => getLucVuongDivergenceCatalog({ approved: true }), TypeError);
    assert.equal(catalog.axisCount, 12);
    assert.equal(catalog.axes.length, 12);
    assert.equal(catalog.editorialRelease, 'WITHHELD');
    assertDeepFrozen(catalog);
    assertStrictInertNoScoringOrProse(catalog);

    assert.equal(TRUNG_CHAU_FORMATION_STATES.length, 6);
    assert.equal(TRUNG_CHAU_SCHOOL_VARIANTS.length, 2);
    assert.equal(TRUNG_CHAU_PIPELINE_STEPS.length, 6);
    assert.equal(TRUNG_CHAU_BREAKER_IDS.length, 7);
    assert.equal(TRUNG_CHAU_TRANSFORM_IDS.length, 5);
    assert.equal(TRUNG_CHAU_RESCUE_IDS.length, 4);

    const baseClean = buildCanonicalRingChart({
        tuViBranchId: 7,
        menhBranchId: 7,
        canIndex: 0,
        extraStarsByBranch: { 7: ['ta_phu', 'huu_bat', 'loc_ton'] },
    });

    // 1. Missing, merged, or unknown variant selection fails closed (never collapses Lục vs Vương).
    for (const badVariant of [undefined, null, '', 'DEFAULT', 'MERGED', 'BOTH', 'NAM_PHAI']) {
        const res = evaluateTrungChauFormationState(
            baseClean,
            7,
            badVariant === undefined ? {} : { variant: badVariant },
        );
        assert.equal(res.state, 'UNRESOLVED');
        assert.ok(res.reasonCodes.includes('MISSING_OR_UNKNOWN_TRUNG_CHAU_VARIANT'));
    }

    // 2. State 6: THANH_CACH on clean Tử Vi at Ngọ with complete Tả/Hữu pair + Lộc Tồn.
    const thanhRes = evaluateTrungChauFormationState(baseClean, 7, { variant: 'VUONG_DINH_CHI' });
    assert.equal(thanhRes.state, 'THANH_CACH');
    assert.equal(thanhRes.editorialRelease, 'WITHHELD');
    assertStrictInertNoScoringOrProse(thanhRes);

    // 3. State 5: PHA_CACH_CONDITIONAL & Lục vs Vương divergence on singleton Lục Cát (đơn kiến).
    const singletonCatChart = buildCanonicalRingChart({
        tuViBranchId: 7,
        menhBranchId: 7,
        canIndex: 0,
        extraStarsByBranch: { 7: ['ta_phu'] },
    });
    const singletonCmp = compareLucVuongVariantsOnChart(singletonCatChart, 7);
    assert.equal(singletonCmp.winnerSelected, null);
    assert.equal(singletonCmp.preferredVariant, null);
    assert.equal(singletonCmp.netting, false);
    assert.equal(singletonCmp.variants.LUC_BAN_TRIEU.state, 'THANH_CACH');
    assert.equal(singletonCmp.variants.VUONG_DINH_CHI.state, 'PHA_CACH_CONDITIONAL');
    assert.equal(singletonCmp.stateAgreement, false);
    assertStrictInertNoScoringOrProse(singletonCmp);

    // 4. Lục vs Vương divergence on Mậu (canIndex=4) Hữu Bật auxiliary Hóa Khoa objection.
    const mauChart = buildCanonicalRingChart({
        tuViBranchId: 7,
        menhBranchId: 7,
        canIndex: 4,
        extraStarsByBranch: { 8: ['huu_bat'], 3: ['ta_phu'] },
    });
    const mauLuc = evaluateTrungChauFormationState(mauChart, 3, { variant: 'LUC_BAN_TRIEU' });
    const mauVuong = evaluateTrungChauFormationState(mauChart, 3, { variant: 'VUONG_DINH_CHI' });
    assert.equal(mauLuc.state, 'THANH_CACH');
    assert.equal(mauVuong.state, 'UNRESOLVED');
    assert.ok(mauVuong.blockingContracts.includes('D-3'));

    // 5. State 4: BIEN_CACH (TRANS_02_HOA_LINH_THAM in Tứ Mộ Thìn=5) & Lục vs Vương lateral-wing divergence.
    const thamCoResidentHoa = buildCanonicalRingChart({
        tuViBranchId: 3,
        menhBranchId: 5,
        canIndex: 0,
        extraStarsByBranch: { 5: ['hoa_tinh'] },
    });
    assert.equal(
        evaluateTrungChauFormationState(thamCoResidentHoa, 5, { variant: 'LUC_BAN_TRIEU' }).state,
        'BIEN_CACH',
    );
    assert.equal(
        evaluateTrungChauFormationState(thamCoResidentHoa, 5, { variant: 'VUONG_DINH_CHI' }).state,
        'BIEN_CACH',
    );

    const thamLateralWingHoa = buildCanonicalRingChart({
        tuViBranchId: 3,
        menhBranchId: 5,
        canIndex: 0,
        extraStarsByBranch: { 9: ['hoa_tinh'] },
    });
    const lateralCmp = compareLucVuongVariantsOnChart(thamLateralWingHoa, 5);
    assert.equal(lateralCmp.variants.LUC_BAN_TRIEU.state, 'PHA_CACH_CONDITIONAL');
    assert.equal(lateralCmp.variants.VUONG_DINH_CHI.state, 'BIEN_CACH');

    // Counter-exclusion: Quý (canIndex=9 -> tham_lang carries canonical hoa_ky) + Kình Dương breaks Hỏa Tham into PHA_CACH_BROKEN.
    const thamCounterBroken = buildCanonicalRingChart({
        tuViBranchId: 3,
        menhBranchId: 5,
        canIndex: 9,
        extraStarsByBranch: { 5: ['hoa_tinh', 'kinh_duong'] },
    });
    assert.equal(
        evaluateTrungChauFormationState(thamCounterBroken, 5, { variant: 'LUC_BAN_TRIEU' }).state,
        'PHA_CACH_BROKEN',
    );

    // 6. State 3: CUU_GIAI_RESTORED (RST_01, RST_02) preserves activeBreakers, while T1 §3.47 Giải Thần in Tài/Điền blocks rescue!
    const rst01Chart = buildCanonicalRingChart({
        tuViBranchId: 3,
        menhBranchId: 9,
        canIndex: 0,
        extraStarsByBranch: { 9: ['kinh_duong', 'loc_ton'] },
    });
    const rst01Res = evaluateTrungChauFormationState(rst01Chart, 9, { variant: 'LUC_BAN_TRIEU' });
    assert.equal(rst01Res.state, 'CUU_GIAI_RESTORED');
    assert.ok(rst01Res.activeBreakers.length > 0, 'CUU_GIAI_RESTORED must never erase active Sat breakers');
    assert.equal(rst01Res.restoration.activeBreakersPreserved, true);
    assert.equal(rst01Res.restoration.bothKept, true);
    assert.equal(rst01Res.restoration.netting, false);
    assert.equal(rst01Res.restoration.rescues[0].ruleId, 'RST_01_TU_TUONG_LOC_TON_CONTAINMENT');

    // Place Thất Sát (branch 9) as Tài Bạch (menhBranchId = 1 -> branch 9 is tai_bach) + Giải Thần -> RST_04 blocks rescue -> PHA_CACH_BROKEN!
    const rst04BlockedChart = buildCanonicalRingChart({
        tuViBranchId: 3,
        menhBranchId: 1,
        canIndex: 0,
        extraStarsByBranch: { 9: ['kinh_duong', 'loc_ton', 'giai_than'] },
    });
    const rst04Res = evaluateTrungChauFormationState(rst04BlockedChart, 'tai_bach', { variant: 'LUC_BAN_TRIEU' });
    assert.equal(rst04Res.state, 'PHA_CACH_BROKEN');
    assert.ok(rst04Res.restoration.guardrailsTriggered.includes('RST_04_VN_CUU_GIAI_AND_TUAN_TRIET_GUARDRAIL'));
    assert.equal(rst04Res.restoration.rescues.length, 0);

    // RST_02: Không Kiếp split-flank around Ngọ (branch 6 = dia_khong, branch 8 = dia_kiep), mitigated by Giáp Liêm Trinh Hóa Lộc at branch 11.
    const rst02Chart = buildCanonicalRingChart({
        tuViBranchId: 7,
        menhBranchId: 7,
        canIndex: 0,
        extraStarsByBranch: { 6: ['dia_khong'], 8: ['dia_kiep'] },
    });
    const rst02Res = evaluateTrungChauFormationState(rst02Chart, 7, { variant: 'LUC_BAN_TRIEU' });
    assert.equal(rst02Res.state, 'CUU_GIAI_RESTORED');
    assert.equal(rst02Res.restoration.rescues[0].ruleId, 'RST_02_QUYEN_LOC_AGAINST_KHONG_KIEP_FLANK');
    assert.ok(rst02Res.activeBreakers.some((b) => b.breakerId === 'BRK_03_KHONG_KIEP_BAN_KHONG_CHIET_SI'));

    // 7. State 1 precedence: Open contracts (SP-01 Tuần/Triệt) force UNRESOLVED.
    const tuanChart = buildCanonicalRingChart({
        tuViBranchId: 7,
        menhBranchId: 7,
        canIndex: 0,
        tuanBranches: [7],
        extraStarsByBranch: { 7: ['ta_phu', 'huu_bat', 'loc_ton'] },
    });
    const tuanRes = evaluateTrungChauFormationState(tuanChart, 7, { variant: 'LUC_BAN_TRIEU' });
    assert.equal(tuanRes.state, 'UNRESOLVED');
    assert.ok(tuanRes.blockingContracts.includes('SP-01'));

    // 8. Authority spoofing bombardment across all Trung Châu 60 modules: rejected or ignored, never lifting WITHHELD/D5.
    const spoofPayloads = buildSpoofedAuthorityPayloads();
    for (let idx = 0; idx < spoofPayloads.length; idx += 1) {
        const payload = spoofPayloads[idx];
        const spoofedChart = {
            ...structuredClone(baseClean),
            authority: payload,
            approved: true,
            d5Adopted: true,
            publicReleaseAllowed: true,
        };
        const oSpoof = identifyChartOrbit(spoofedChart);
        assert.equal(oSpoof.editorialRelease, 'WITHHELD', `identifyChartOrbit spoof #${idx} must keep WITHHELD`);
        assert.equal(oSpoof.interpretationAllowed, false);
        assert.equal(evaluatePalaceGeometry(spoofedChart, 7).editorialRelease, 'WITHHELD');
        assert.equal(identifyPalaceStarSystem(spoofedChart, 7).editorialRelease, 'WITHHELD');
        assert.equal(evaluateAll12PalaceStarSystems(spoofedChart).editorialRelease, 'WITHHELD');
        assert.equal(
            evaluateTrungChauFormationState(baseClean, 7, { variant: 'LUC_BAN_TRIEU', authority: payload }).state,
            'UNRESOLVED',
        );
        assert.ok(
            ['BLOCKED', 'NOT_EVALUABLE'].includes(evaluateTrungChauVcdVirtualLayer(spoofedChart, 'menh').status),
        );
        assert.ok(
            ['BLOCKED', 'NOT_EVALUABLE'].includes(compareAll12PalacesVcdVirtual(spoofedChart).status),
        );
    }

    // Extra positional argument on compareLucVuongVariantsOnChart & conflictHold.decided=true & non-default schoolId rejected.
    const extraArgCmp = compareLucVuongVariantsOnChart(baseClean, 7, { approved: true });
    assert.ok(extraArgCmp.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const conflictSpoofChart = { ...structuredClone(baseClean), conflictHold: { decided: true } };
    assert.equal(
        evaluateTrungChauVcdVirtualLayer(baseClean, 'menh', { conflictHold: { decided: true } }).status,
        'BLOCKED',
    );
    assert.equal(evaluateTrungChauVcdVirtualLayer(conflictSpoofChart, 'menh').d5AuthorityState, 'D5_NOT_ADOPTED');
    assert.equal(evaluateTrungChauVcdVirtualLayer(conflictSpoofChart, 'menh').editorialRelease, 'WITHHELD');
    assert.equal(identifyChartOrbit(conflictSpoofChart).editorialRelease, 'WITHHELD');
    assert.equal(identifyChartOrbit(conflictSpoofChart).d5AuthorityState, 'D5_NOT_ADOPTED');

    const foreignSchoolChart = { ...structuredClone(baseClean), schoolId: 'trung-chau' };
    assert.equal(identifyChartOrbit(foreignSchoolChart).status, 'BLOCKED');
    assert.equal(
        evaluateTrungChauFormationState(baseClean, 7, { variant: 'LUC_BAN_TRIEU', schoolId: 'trung-chau' }).state,
        'UNRESOLVED',
    );
    assert.equal(
        evaluateTrungChauFormationState(foreignSchoolChart, 7, { variant: 'LUC_BAN_TRIEU' }).editorialRelease,
        'WITHHELD',
    );
});

test('Zero public exposure & vn-tam-hop-default / V3 runtime zero-regression audit across backend/src, frontend/src, and backend/server.js', () => {
    const PRIVATE_IMPORT_RE =
        /(?:private\/(?:formationsV3Ext|phiTinh|trungChau60|formationParity)|['"`][^'"`]*\/(?:formationsV3Ext|phiTinh|trungChau60|formationParity)(?:\/|['"`]))/;
    const CODE_EXT_RE = /\.(?:m?js|cjs|jsx|tsx?)$/;

    function collectSourceFiles(dirPath, acc = []) {
        for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
            if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') continue;
            const full = join(dirPath, entry.name);
            if (entry.isDirectory()) {
                collectSourceFiles(full, acc);
            } else if (entry.isFile() && CODE_EXT_RE.test(entry.name)) {
                acc.push(full);
            }
        }
        return acc;
    }

    const publicRuntimeFiles = [
        join(REPO_ROOT, 'backend/server.js'),
        ...collectSourceFiles(join(REPO_ROOT, 'backend/src')),
        ...collectSourceFiles(join(REPO_ROOT, 'frontend/src')),
    ];
    assert.ok(publicRuntimeFiles.length >= 50, 'must scan substantive public backend and frontend runtime files');

    const leakedImports = [];
    for (const filePath of publicRuntimeFiles) {
        assert.ok(statSync(filePath).isFile());
        const text = readFileSync(filePath, 'utf8');
        if (PRIVATE_IMPORT_RE.test(text)) {
            leakedImports.push(filePath);
        }
    }
    assert.deepEqual(
        leakedImports,
        [],
        'zero files in backend/server.js, backend/src/**, or frontend/src/** may import backend/private/{formationsV3Ext,phiTinh,trungChau60,formationParity}',
    );

    // Baseline snapshots of vn-tam-hop-default, canonical data tables, chart digests, and V3 runtime output BEFORE private calls.
    const defaultSchoolBefore = snapshotDeepClone(DEFAULT_SCHOOL);
    const resolvedSchoolBefore = snapshotDeepClone(resolveSchool());
    const starStatusBefore = snapshotDeepClone(rawStarStatus);
    const tuHoaMapBefore = snapshotDeepClone(rawTuHoaMap);
    const tuHoaProfilesBefore = snapshotDeepClone(rawTuHoaProfiles);

    const sampleInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const expectedGoldenDigest = '05e2a1f295a61205cbd8a1ada64521830fc2fd888ce6b42574e299631ebf7525';
    const castBefore = castLocalChart(sampleInput);
    const digestBefore = chartDigest(castBefore.normalizedChart);
    assert.equal(digestBefore, expectedGoldenDigest);
    assert.equal(castBefore.normalizedChart.schoolId, 'vn-tam-hop-default');

    const v3CountBefore = defaultV3Release.releasedCount();
    const v3AuthorizedBefore = snapshotDeepClone(defaultV3Release.authorizedSelections());
    const v3DecisionsBefore = snapshotDeepClone(defaultV3Release.activeDecisionIds());
    const sampleSelection = v3AuthorizedBefore[0] ?? { starId: 'vu_khuc', palaceId: 'thien_di' };
    const v3InterpBefore = snapshotDeepClone(defaultV3Release.interpret(sampleInput, sampleSelection));

    // Exercise private Trung Châu 60 & Phi Tinh pipelines on the live cast chart.
    evaluateAll12PalaceStarSystems(castBefore.normalizedChart);
    compareAll12PalacesVcdVirtual(castBefore.normalizedChart);
    compareLucVuongVariantsOnChart(castBefore.normalizedChart, 'menh');
    buildPhiHoaGraph(castBefore.normalizedChart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });

    // Re-verify 100% zero regression after private research evaluations.
    assert.equal(DEFAULT_SCHOOL.id, 'vn-tam-hop-default');
    assert.equal(V3_DOMAIN_AUTHORITY_BASE, '57eee2073cd44fc8c19cfb8aad15f92f2804af3f');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'e66d483bd6d244bee657a0181f06be2f9faf6b64');
    assertUnmutated(DEFAULT_SCHOOL, defaultSchoolBefore, 'DEFAULT_SCHOOL must remain unchanged');
    assertUnmutated(resolveSchool(), resolvedSchoolBefore, 'resolveSchool() must remain unchanged');
    assertUnmutated(rawStarStatus, starStatusBefore, 'starStatus.json must remain unchanged');
    assertUnmutated(rawTuHoaMap, tuHoaMapBefore, 'tuHoaMap.json must remain unchanged');
    assertUnmutated(rawTuHoaProfiles, tuHoaProfilesBefore, 'profiles.v1.json must remain unchanged');

    const castAfter = castLocalChart(sampleInput);
    assert.equal(chartDigest(castAfter.normalizedChart), expectedGoldenDigest);
    assert.deepEqual(castAfter.normalizedChart, castBefore.normalizedChart);

    assert.equal(defaultV3Release.releasedCount(), v3CountBefore);
    assert.deepEqual(defaultV3Release.authorizedSelections(), v3AuthorizedBefore);
    assert.deepEqual(defaultV3Release.activeDecisionIds(), v3DecisionsBefore);
    assert.deepEqual(defaultV3Release.interpret(sampleInput, sampleSelection), v3InterpBefore);
});

test('WS-02 verifyAll60StarSystemsCatalogAndOrbits: 60 systems (SYS-01..SYS-60), 144 states, reflection & triad math, and side-by-side school variants with winner: null', () => {
    const report = verifyAll60StarSystemsCatalogAndOrbits();
    assert.equal(report.ok, true);
    assert.equal(report.status, 'VERIFIED');
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.editorialRelease, 'WITHHELD');
    assert.equal(report.interpretationAllowed, false);
    assert.equal(report.publicExposure, false);
    assert.equal(report.schoolProfileId, 'vn-tam-hop-default');
    assert.equal(report.winner, null);
    assertDeepFrozen(report);

    // 1. All 60 star systems & 144 state bijection
    assert.equal(report.catalogVerification.exactSystemCount, 60);
    assert.equal(report.catalogVerification.uniqueSystemIdsVerified, true);
    assert.equal(report.catalogVerification.firstSystemCode, 'SYS-01');
    assert.equal(report.catalogVerification.lastSystemCode, 'SYS-60');
    assert.equal(report.catalogVerification.orbitGroupCount, 6);
    assert.equal(report.catalogVerification.averageSystemsPerOrbit, 10);
    assert.equal(report.catalogVerification.vcdAxisCount, 12);
    assert.equal(report.catalogVerification.totalStates12x12, 144);
    assert.equal(report.catalogVerification.populatedStatesCount, 120);
    assert.equal(report.catalogVerification.vcdStatesCount, 24);
    assert.equal(report.catalogVerification.bijective144CoverageVerified, true);
    assert.equal(report.stateMatrix.length, 144);

    // 2. Mathematical consistency across all 12 × 12 = 144 states
    assert.equal(report.mathematicalConsistency.reflectionFormulaZeroBased, '(4 - tuViBranch + 12) % 12');
    assert.equal(report.mathematicalConsistency.all144HostMajorStarsMatchFormula, true);
    assert.equal(report.mathematicalConsistency.all144OppositeMajorStarsMatchFormula, true);
    assert.equal(report.mathematicalConsistency.all24VcdCellsMatchOppositeDonor, true);
    assert.equal(report.mathematicalConsistency.all144TriadCyclesClosed, true);
    assert.equal(report.mathematicalConsistency.mathConsistentCount, 144);
    assert.equal(report.mathematicalConsistency.oppositeConsistentCount, 144);
    assert.equal(report.mathematicalConsistency.triadCycleConsistentCount, 144);

    for (const cell of report.stateMatrix) {
        assert.equal(cell.thienPhuBranchIndex, (4 - cell.tuViBranchIndex + 12) % 12);
        assert.equal(cell.oppositeBranchIndex, (cell.targetBranchIndex + 6) % 12);
        assert.deepEqual(cell.triadBranchIndices, [
            cell.targetBranchIndex,
            (cell.targetBranchIndex + 4) % 12,
            (cell.targetBranchIndex + 8) % 12,
        ]);
        assert.equal(cell.hostMatchesCatalog, true);
        assert.equal(cell.oppMatchesCatalog, true);
        assert.equal(cell.triadClosedCycle, true);
        if (cell.isVoChinhDieu) {
            assert.equal(cell.hostMajorStars.length, 0);
            assert.ok(cell.oppositeMajorStars.length >= 1, 'every VCD cell must have a populated opposite donor');
        }
    }

    // 3. Source evidence audit & side-by-side school variants (winner: null)
    assert.equal(report.sourceEvidenceAudit.winner, null);
    assert.equal(report.sourceEvidenceAudit.systems.length, 60);
    assert.equal(report.sourceEvidenceAudit.vcdAxes.length, 12);
    const conventionIds = report.sourceEvidenceAudit.schoolVariantConventions.map((c) => c.conventionId);
    for (const expectedConv of [
        'VCD_BORROWING_AND_WEIGHTS',
        'CO_NGUYET_DONG_LUONG',
        'THAT_SAT_TRIEU_DAU_NGUONG_DAU',
        'MINH_CHAU_XUAT_HAI',
        'NHAT_CHIEU_LOI_MON',
        'NGUYET_LANG_THIEN_MON',
        'TU_PHU_TRIEU_VIEN',
        'PHU_TUONG_TRIEU_VIEN',
    ]) {
        assert.ok(conventionIds.includes(expectedConv), `missing convention ${expectedConv}`);
    }
    for (const conv of report.sourceEvidenceAudit.schoolVariantConventions) {
        assert.equal(conv.winner, null);
        assert.ok(conv.variants.luc_ban_trieu);
        assert.ok(conv.variants.vuong_dinh_chi);
    }
    for (const sys of report.sourceEvidenceAudit.systems) {
        assert.ok(
            ['SOURCE_EVIDENCED', 'SCHOOL_VARIANT_DISPUTED', 'STRUCTURAL_GEOMETRY_ONLY'].includes(
                sys.sourceEvidenceStatus,
            ),
        );
        assert.equal(sys.schoolVariants.winner, null);
        assert.equal(sys.functionalPalaceAssociations.supportedPalaces.length, 12);
    }

    // Compact mode (includeStateMatrix: false) and hostile/spoofed option rejection
    const compact = verifyAll60StarSystemsCatalogAndOrbits({ includeStateMatrix: false });
    assert.equal(compact.ok, true);
    assert.equal(compact.stateMatrix.length, 0);
    assertDeepFrozen(compact);

    for (const badOpt of [
        null,
        [],
        new Proxy({}, {}),
        { approved: true },
        { includeStateMatrix: 'yes' },
    ]) {
        const badRes = verifyAll60StarSystemsCatalogAndOrbits(badOpt);
        assert.equal(badRes.ok, false);
        assert.equal(badRes.status, 'NOT_EVALUABLE');
        assert.equal(badRes.interpretationAllowed, false);
        assert.equal(badRes.publicExposure, false);
        assertDeepFrozen(badRes);
    }
    const extraArgRes = verifyAll60StarSystemsCatalogAndOrbits({}, { approved: true });
    assert.equal(extraArgRes.ok, false);
    assert.equal(extraArgRes.reasonCode, 'CALLER_AUTHORITY_BYPASS_REJECTED');
});

