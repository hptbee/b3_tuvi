// Independent Adversarial QA — Phase 2 Layer-3 Bắc Phái Phi Tinh, Lai Nhân, Tự Hóa,
// Temporal & Trung Châu Three-Plate Security & Boundary Attack Suite.
// Targets backend/private/phiTinh/* across hostile JS/AST inputs, sub-mode & school isolation,
// 120-state Lai Nhân Cung & Tân [2,4] / Nhâm [1,3] collision traps, Kỵ Chuyển Kỵ cycles & maxHops,
// Ly Tâm vs Hướng Tâm, D-3 / D-7 authority spoofing, leap-month / Tết / 2117 calendar traps,
// and committed executable vectors. Zero wall-clock timing assertions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { modernMajorStem } from '../src/time/modernMajor.js';
import { profileSetIdentity, createD3Hook } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { d7ConventionAdoption } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TU_HOA_PROFILE_IDS } from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import rawTuHoaProfiles from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };
import rawTuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };

import {
    LAI_NHAN_BRANCH_BY_STEM,
    NGOAI_CUC_FUNCTIONS,
    NHAT_LUC_CONG_TONG_RELATIONS,
    NOI_CUC_FUNCTIONS,
    PALACE_STRUCTURAL_TAXONOMY,
    PHI_TINH_GOVERNANCE_LOCKS,
    TU_CHINH_VI_FUNCTIONS,
    VIETNAMESE_STEM_PREFIXES,
    enumerateAll120LaiNhanStates,
    identifyLaiNhanCung,
    resolvePalaceStems,
    COMPARATIVE_PHI_TINH_TU_HOA_TABLES,
    FULL_93_NATAL_STAR_IDS,
    KHAM_THIEN_18_CORE_STAR_IDS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    computeFlyingTransformation,
    detectPhiHoaStructuralPatterns,
    evaluateD3NatalGuardVector,
    resolvePalaceStemsAndLaiNhan,
    traceKyChuyenKyFromEdges,
    validatePhiTinhModeAndProfile,
    CONSENSUS_TU_HOA_STEMS,
    CROSS_SCHOOL_IDS,
    DISPUTED_TU_HOA_STEMS,
    HOA_TYPE_TO_SLOT,
    MAX_CHAIN_DEPTH,
    MAX_HOPS_DEFAULT,
    MAX_HOPS_MAX,
    MAX_HOPS_MIN,
    PHI_HOA_SLOTS,
    PHI_HOA_TYPES,
    SLOT_TO_HOA_TYPE,
    analyzePhiHoaStructuralRelations,
    classifyTuHoaRelations,
    detectLocTuyKyTau,
    oppositeBranch17,
    traceKyChuyenKy,
    verifyTuHoaPhiTinhCrossSchoolMatrix,
    D5_BORROWING_HOLD,
    NON_NATAL_D3_REFUSED_LAYERS,
    PRESENTATION_LOCK,
    TEMPORAL_GOVERNANCE_LOCKS,
    TEMPORAL_THREE_PLATE_SCHEMA,
    TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
    auditTemporalThreePlateOutput,
    branchPairLabel,
    computeCucNumber,
    computeStartAgeDivergenceMatrix,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTrungChauThreePlateOverlay,
    fix12,
    loadDefaultSixtyStarSystems,
    lookupSixtyStarSystem,
    opposite17,
    validateTemporalPhiTinhAuthority,
} from '../private/phiTinh/index.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const TUHOA_PHITINH_VECTORS = JSON.parse(
    readFileSync(
        `${REPO_ROOT}docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json`,
        'utf8',
    ),
);

const THREE_PLATE_TEMPORAL_VECTORS = JSON.parse(
    readFileSync(
        `${REPO_ROOT}docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json`,
        'utf8',
    ),
);

const VALID_CUC_POLARITY = new Set(['NOI_CUC', 'NGOAI_CUC']);
const VALID_POLARITY_CATEGORY = new Set(['YANG_MALE', 'YANG_FEMALE', 'YIN_MALE', 'YIN_FEMALE']);

/**
 * Verifies mandatory inert governance sentinels (`proseAllowed === false`, categorical structural Yin/Yang tags)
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
            if (k === 'cucPolarity') {
                assert.ok(VALID_CUC_POLARITY.has(v), `unexpected cucPolarity value: ${String(v)}`);
                continue;
            }
            if (k === 'polarityCategory') {
                assert.ok(VALID_POLARITY_CATEGORY.has(v), `unexpected polarityCategory value: ${String(v)}`);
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

test('Phi Tinh hostile JS/AST bombardment: snapshot-gated entrypoints reject Proxies, getters, cycles, depth/node bombs, and pollution with zero traps', () => {
    const hostile = buildHostileJsPayloads();
    const validInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const validViewDate = { day: 1, month: 6, year: 2026 };
    const validChart = castLocalChart(validInput).normalizedChart;

    for (const [label, payload] of Object.entries(hostile.byId)) {
        const rStems = resolvePalaceStems(0, payload);
        assert.equal(rStems.ok, false, `resolvePalaceStems(chart=${label}) must fail closed`);
        assertDeepFrozen(rStems);

        const rStemsOpts = resolvePalaceStems(0, null, payload);
        assert.equal(rStemsOpts.ok, false, `resolvePalaceStems(options=${label}) must fail closed`);

        const rLai = identifyLaiNhanCung(0, payload);
        assert.equal(rLai.ok, false, `identifyLaiNhanCung(chart=${label}) must fail closed`);

        const rCombined = resolvePalaceStemsAndLaiNhan(0, payload);
        assert.equal(rCombined.ok, false, `resolvePalaceStemsAndLaiNhan(chart=${label}) must fail closed`);

        const rMode = validatePhiTinhModeAndProfile(payload);
        assert.equal(rMode.ok, false, `validatePhiTinhModeAndProfile(${label}) must fail closed`);

        const rFly = computeFlyingTransformation(payload);
        assert.equal(rFly.status, 'BLOCKED', `computeFlyingTransformation(${label}) must block`);
        assert.equal(rFly.proseAllowed, false);

        const rGraphChart = buildPhiHoaGraph(payload, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(rGraphChart.ok, false, `buildPhiHoaGraph(chart=${label}) must block`);

        const rGraphOpts = buildPhiHoaGraph(validChart, payload);
        assert.equal(rGraphOpts.ok, false, `buildPhiHoaGraph(options=${label}) must block`);

        const rTraceSimple = traceKyChuyenKyFromEdges(payload, 1, 12);
        assert.equal(rTraceSimple.ok, false, `traceKyChuyenKyFromEdges(${label}) must fail closed`);

        const rD3 = evaluateD3NatalGuardVector(payload);
        assert.equal(rD3.ok, false, `evaluateD3NatalGuardVector(${label}) must fail closed`);

        const rRel = classifyTuHoaRelations(payload);
        assert.equal(rRel.ok, false, `classifyTuHoaRelations(${label}) must fail closed`);

        const rKy = traceKyChuyenKy(payload, 1);
        assert.equal(rKy.ok, false, `traceKyChuyenKy(${label}) must fail closed`);

        const rKyOpts = traceKyChuyenKy([], 1, payload);
        assert.equal(rKyOpts.ok, false, `traceKyChuyenKy(options=${label}) must fail closed`);

        const rLocKy = detectLocTuyKyTau(payload);
        assert.equal(rLocKy.ok, false, `detectLocTuyKyTau(${label}) must fail closed`);

        const rFullRel = analyzePhiHoaStructuralRelations(payload);
        assert.equal(rFullRel.ok, false, `analyzePhiHoaStructuralRelations(${label}) must fail closed`);

        const rDv = evaluateDaiVanAndTrangSinhProfile(payload);
        assert.equal(rDv.ok, false, `evaluateDaiVanAndTrangSinhProfile(${label}) must block`);

        const rDvOpts = evaluateDaiVanAndTrangSinhProfile(validInput, payload);
        assert.equal(rDvOpts.ok, false, `evaluateDaiVanAndTrangSinhProfile(options=${label}) must block`);

        const rTv = evaluateTieuVanAndLuuTinhOverlay(payload, validViewDate);
        assert.equal(rTv.ok, false, `evaluateTieuVanAndLuuTinhOverlay(input=${label}) must block`);

        const rTvView = evaluateTieuVanAndLuuTinhOverlay(validInput, payload);
        assert.equal(rTvView.ok, false, `evaluateTieuVanAndLuuTinhOverlay(view=${label}) must block`);

        const rTvOpts = evaluateTieuVanAndLuuTinhOverlay(validInput, validViewDate, payload);
        assert.equal(rTvOpts.ok, false, `evaluateTieuVanAndLuuTinhOverlay(options=${label}) must block`);

        const r3p = evaluateTrungChauThreePlateOverlay(payload, validViewDate);
        assert.equal(r3p.ok, false, `evaluateTrungChauThreePlateOverlay(input=${label}) must block`);

        const r3pOpts = evaluateTrungChauThreePlateOverlay(validInput, validViewDate, payload);
        assert.equal(r3pOpts.ok, false, `evaluateTrungChauThreePlateOverlay(options=${label}) must block`);

        const rAuth = validateTemporalPhiTinhAuthority(payload);
        assert.equal(rAuth.ok, false, `validateTemporalPhiTinhAuthority(${label}) must block`);
    }

    // Low-level helpers reject non-integer / hostile arguments without invoking Proxy traps.
    assert.throws(() => fix12(hostile.byId.throwingProxy), RangeError);
    assert.throws(() => fix12(NaN), RangeError);
    assert.throws(() => fix12(Infinity), RangeError);
    assert.throws(() => opposite17(hostile.byId.throwingProxy), RangeError);
    assert.throws(() => opposite17(0), RangeError);
    assert.throws(() => opposite17(13), RangeError);
    assert.equal(oppositeBranch17(0), null);
    assert.equal(oppositeBranch17(13), null);
    assert.equal(oppositeBranch17(hostile.byId.throwingProxy), null);
    assert.equal(computeCucNumber(hostile.byId.throwingProxy, 1), null);
    assert.equal(branchPairLabel(hostile.byId.throwingProxy), null);
    assert.throws(() => loadDefaultSixtyStarSystems(hostile.byId.throwingProxy), /MATRIX_LOADER_ARGUMENTS_FORBIDDEN/);

    assert.equal(hostile.getTrapCount(), 0, 'snapshot-gated Phi Tinh entrypoints must invoke zero getters or Proxy traps');
    hostile.assertZeroPrototypePollution();
});

test('Adversarial Defect Probe F-PT-01: lookupSixtyStarSystem must not bypass snapshotData on shallow-frozen getter/Proxy charts or crash on frozen-target/revoked Proxies', () => {
    let trapHits = 0;
    const frozenGetterChart = Object.freeze(
        Object.defineProperty({}, 'palaces', {
            enumerable: true,
            get() {
                trapHits += 1;
                throw new Error('FROZEN_PALACES_GETTER_TRAP');
            },
        }),
    );
    const innerProxy = new Proxy([], {
        get() {
            trapHits += 1;
            throw new Error('NESTED_PROXY_GET_TRAP');
        },
    });
    const shallowFrozenProxyChart = Object.freeze({ palaces: innerProxy });
    const frozenTargetProxy = new Proxy(Object.freeze({ palaces: [] }), {
        ownKeys() {
            trapHits += 1;
            throw new Error('FROZEN_TARGET_PROXY_OWNKEYS_TRAP');
        },
    });

    for (const [name, badChart] of [
        ['frozenGetterChart', frozenGetterChart],
        ['shallowFrozenProxyChart', shallowFrozenProxyChart],
        ['frozenTargetProxy', frozenTargetProxy],
    ]) {
        let out;
        assert.doesNotThrow(() => {
            out = lookupSixtyStarSystem(badChart, 1);
        }, `lookupSixtyStarSystem(${name}) must fail closed without throwing`);
        assert.equal(out, null, `lookupSixtyStarSystem(${name}) must return null`);
    }
    assert.equal(trapHits, 0, 'lookupSixtyStarSystem must invoke zero caller getters or Proxy traps');
});

test('Adversarial Defect Probe F-PT-02: detectPhiHoaStructuralPatterns and traceKyChuyenKyFromEdges must reject null edge entries, spoofed flags, and out-of-range branch IDs', () => {
    // 1. Plain JSON-serializable null/primitive elements inside edges[] must never throw TypeError.
    for (const malformedGraph of [{ edges: [null] }, { edges: [0] }, { edges: ['hoa_ky'] }]) {
        let res;
        assert.doesNotThrow(() => {
            res = detectPhiHoaStructuralPatterns(malformedGraph);
        }, 'detectPhiHoaStructuralPatterns must not crash with TypeError on non-object edge entries');
        assert.equal(res.ok, false, 'malformed edge entry must fail closed');
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.proseAllowed, false);
    }

    // 2. Spoofed governance / temporal activation flags on rawGraph must be blocked, never marked ok: true / RESOLVED.
    const spoofedGraph = {
        edges: [],
        approved: true,
        d7Adopted: true,
        activateTemporal: true,
        publication: 'RELEASED',
        editorialRelease: 'RELEASED',
    };
    const spoofRes = detectPhiHoaStructuralPatterns(spoofedGraph);
    assert.equal(spoofRes.ok, false, 'spoofed authority/temporal flags on rawGraph must fail closed');
    assert.equal(spoofRes.status, 'BLOCKED');
    assert.equal(spoofRes.publication, 'WITHHELD');
    assert.equal(spoofRes.proseAllowed, false);

    // 3. Synthetic edges targeting out-of-range Earthly Branch 99 must never resolve as a valid cycle.
    const illegalBranchTrace = traceKyChuyenKyFromEdges(
        [
            { sourceBranchId: 1, hoaType: 'KY', edgeStatus: 'RESOLVED', targetBranchId: 99 },
            { sourceBranchId: 99, hoaType: 'KY', edgeStatus: 'RESOLVED', targetBranchId: 99 },
        ],
        1,
        12,
    );
    assert.equal(illegalBranchTrace.ok, false, 'out-of-range targetBranchId=99 must never resolve ok: true');
    assert.deepEqual(illegalBranchTrace.cycleBranches, [], 'illegal branch 99 must never appear in cycleBranches');
    assert.equal(illegalBranchTrace.publication, 'WITHHELD');
});

test('Adversarial Defect Probe F-PT-03: auditTemporalThreePlateOutput must survive circular/getter/Proxy inputs and detect quarantined strings inside arrays', () => {
    const hostile = buildHostileJsPayloads();

    for (const [name, badValue] of [
        ['circularSelf', hostile.byId.circularSelf],
        ['throwingGetter', hostile.byId.throwingGetter],
        ['throwingProxy', hostile.byId.throwingProxy],
    ]) {
        let audit;
        assert.doesNotThrow(() => {
            audit = auditTemporalThreePlateOutput(badValue);
        }, `auditTemporalThreePlateOutput(${name}) must not crash or invoke traps`);
        assert.equal(audit.ok, false, `auditTemporalThreePlateOutput(${name}) must fail closed`);
        assert.ok(audit.problems.length > 0);
    }
    assert.equal(hostile.getTrapCount(), 0, 'auditTemporalThreePlateOutput must invoke zero getters or Proxy traps');

    const arrayQuarantineAudit = auditTemporalThreePlateOutput({
        notes: ['Nghê Hải Hạ lecture transcript', 'Renhuai123 sihua.ts'],
    });
    assert.equal(arrayQuarantineAudit.ok, false, 'quarantined strings nested inside arrays must be flagged');
    assert.ok(
        arrayQuarantineAudit.problems.some((p) => p.startsWith('QUARANTINED_CONTENT:')),
        'audit must emit QUARANTINED_CONTENT problem for array elements',
    );
});

test('Sub-mode non-collapse & school isolation: 18-star Khâm Thiên vs 93-star Phi Tinh Tam Hợp, forbidden Nam Phái/Tam Hợp modes, and natal Tứ Hóa table immutability', () => {
    const profilesBefore = snapshotDeepClone(rawTuHoaProfiles);
    const tuHoaMapBefore = snapshotDeepClone(rawTuHoaMap);
    const expectedProfileSetSha = 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';
    assert.equal(profileSetIdentity().profileSetSha256, expectedProfileSetSha);
    assert.equal(KHAM_THIEN_18_CORE_STAR_IDS.length, 18);
    assert.equal(FULL_93_NATAL_STAR_IDS.length, 93);

    const giapVector = TUHOA_PHITINH_VECTORS.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors.find(
        (v) => v.chartId === 'giap_1984',
    );
    const cast = castLocalChart(giapVector.birthInput);
    const chart = cast.normalizedChart;
    const chartBefore = snapshotDeepClone(chart);

    // 1. Forbidden school modes (NAM_PHAI, TAM_HOP, TRUNG_CHAU, VN_TAM_HOP, vn-tam-hop-default) must fail closed.
    for (const forbiddenSchool of ['NAM_PHAI', 'TAM_HOP', 'TRUNG_CHAU', 'VN_TAM_HOP', 'vn-tam-hop-default']) {
        const mRes = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            schoolMode: forbiddenSchool,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(mRes.ok, false);
        assert.equal(mRes.reasonCode, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');

        const gRes = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
            schoolMode: forbiddenSchool,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(gRes.ok, false);
        assert.equal(gRes.status, 'BLOCKED');
        assert.equal(gRes.reasonCode, 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP');
        assert.deepEqual(gRes.edges, []);
    }

    // 2. Missing or unknown tuHoaProfileId fails closed (no implicit default).
    for (const badProfile of [undefined, null, '', 'DEFAULT', 'unknown-profile']) {
        const pRes = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: badProfile,
        });
        assert.equal(pRes.ok, false);
        assert.equal(pRes.reasonCode, 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE');
    }

    // 3. Auxiliary flags (useTuanTriet / useBrightness) forbidden in 18-star Khâm Thiên mode.
    for (const auxFlag of [{ useTuanTriet: true }, { useBrightness: true }]) {
        const auxRes = validatePhiTinhModeAndProfile({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            ...auxFlag,
        });
        assert.equal(auxRes.ok, false);
        assert.equal(auxRes.reasonCode, 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS');
    }

    // 4. Out-of-18-subset carriers (loc_ton, thien_ma, hoa_tinh, kinh_duong) fail closed in 18-star mode
    //    and resolve cleanly with auxiliary metadata in 93-star mode — zero silent table mixing.
    for (const non18Star of ['loc_ton', 'thien_ma', 'hoa_tinh', 'kinh_duong']) {
        const edge18 = computeFlyingTransformation({
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            fromBranchId: 3,
            palaceStemIndex: 2,
            slot: 'hoa_loc',
            chart,
            overrideCarrier: non18Star,
        });
        assert.equal(edge18.status, 'UNRESOLVED_UNMAPPED_CARRIER');
        assert.equal(edge18.reasonCode, 'UNMAPPED_IN_KHAM_THIEN_CORE');
        assert.equal(edge18.toBranchId, null);
        assert.equal(edge18.targetAuxiliaryMetadata, null);
        assert.equal(edge18.publication, 'WITHHELD');
        assertStrictInertNoScoringOrProse(edge18);

        const edge93 = computeFlyingTransformation({
            mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            fromBranchId: 3,
            palaceStemIndex: 2,
            slot: 'hoa_loc',
            chart,
            overrideCarrier: non18Star,
        });
        assert.equal(edge93.status, 'RESOLVED');
        assert.equal(edge93.reasonCode, null);
        assert.ok(Number.isInteger(edge93.toBranchId) && edge93.toBranchId >= 1 && edge93.toBranchId <= 12);
        assert.notEqual(edge93.targetAuxiliaryMetadata, null);
        assertStrictInertNoScoringOrProse(edge93);
    }

    // 5. Full 48-edge graph parity across both isolated sub-modes + custom row override + missing star guard.
    // On Giáp year, Mậu appears at exactly 1 palace (M.Thìn, branch 5), so overriding Mậu:hoa_loc -> loc_ton yields 47 resolved + 1 unmapped.
    const customRowsLocTon = { Mậu: ['loc_ton', 'thai_am', 'huu_bat', 'thien_co'] };
    const g18Custom = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        customProfileRows: customRowsLocTon,
    });
    assert.equal(g18Custom.ok, true);
    assert.equal(g18Custom.status, 'PARTIAL_UNRESOLVED');
    assert.equal(g18Custom.boardFilterStats.retainedStarCount, 18);
    assert.equal(g18Custom.boardFilterStats.strippedAuxStarCount, 75);
    assert.equal(g18Custom.edgeStats.resolvedEdgeCount, 47);
    assert.equal(g18Custom.edgeStats.failedClosedEdgeCount, 1);
    assert.equal(
        g18Custom.edges.filter((e) => e.edgeStatus === 'UNMAPPED_IN_KHAM_THIEN_CORE').length,
        1,
    );
    assert.ok(g18Custom.edges.every((e) => e.targetAuxiliaryMetadata === null));
    assertStrictInertNoScoringOrProse(g18Custom);

    const g93Custom = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        customProfileRows: customRowsLocTon,
    });
    assert.equal(g93Custom.ok, true);
    assert.equal(g93Custom.status, 'RESOLVED');
    assert.equal(g93Custom.boardFilterStats.retainedStarCount, 93);
    assert.equal(g93Custom.boardFilterStats.strippedAuxStarCount, 0);
    assert.equal(g93Custom.edgeStats.resolvedEdgeCount, 48);
    assert.ok(g93Custom.edges.every((e) => e.targetAuxiliaryMetadata !== null));
    assertStrictInertNoScoringOrProse(g93Custom);

    const gMissingStar = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        omitStarIds: ['vu_khuc'],
    });
    assert.equal(gMissingStar.edgeStats.resolvedEdgeCount, 44);
    assert.equal(gMissingStar.edgeStats.failedClosedEdgeCount, 4);
    assert.equal(gMissingStar.edges.filter((e) => e.edgeStatus === 'STAR_ABSENT_IN_CHART').length, 4);

    assertUnmutated(chart, chartBefore, 'Phi Hoa graph construction must never mutate input chart');
    assertUnmutated(rawTuHoaProfiles, profilesBefore, 'profiles.v1.json must remain untouched');
    assertUnmutated(rawTuHoaMap, tuHoaMapBefore, 'tuHoaMap.json must remain untouched');
    assert.equal(profileSetIdentity().profileSetSha256, expectedProfileSetSha);
});

test('120-state Ngũ Hổ Độn & Lai Nhân Cung uniqueness: Tân [2,4] and Nhâm [1,3] collision traps, Tí/Sửu exclusion, and tampered fullCanChi rejection', () => {
    const all120 = enumerateAll120LaiNhanStates();
    assert.equal(all120.length, 120);
    assertDeepFrozen(all120);

    for (const row of all120) {
        assert.equal(row.ok, true);
        assert.equal(row.publication, PHI_TINH_GOVERNANCE_LOCKS.publication);
        assert.ok(row.laiNhanBranchId >= 3 && row.laiNhanBranchId <= 12, 'Lai Nhan must strictly fall in Dan(3)..Hoi(12)');
        assert.notEqual(row.laiNhanBranchId, 1, 'Lai Nhan must never fall at Ti(1)');
        assert.notEqual(row.laiNhanBranchId, 2, 'Lai Nhan must never fall at Suu(2)');
        assert.equal(row.laiNhanBranchId, LAI_NHAN_BRANCH_BY_STEM[row.birthYearStemIndex]);
        assert.deepEqual(row.canonicalDanToHoiHits, [row.laiNhanBranchId]);

        if (row.birthYearStemIndex === 7) {
            assert.deepEqual(row.naive12BranchHits, [2, 4], 'Tan stem must expose naive [2,4] collision');
            assert.deepEqual(row.tiSuuIgnoredBranches, [2], 'Tan must exclude Suu(2)');
            assert.equal(row.laiNhanBranchId, 4, 'Tan must resolve uniquely to Mao(4)');
        } else if (row.birthYearStemIndex === 8) {
            assert.deepEqual(row.naive12BranchHits, [1, 3], 'Nham stem must expose naive [1,3] collision');
            assert.deepEqual(row.tiSuuIgnoredBranches, [1], 'Nham must exclude Ti(1)');
            assert.equal(row.laiNhanBranchId, 3, 'Nham must resolve uniquely to Dan(3)');
        } else {
            assert.equal(row.hasTiSuuStemRepeatCollision, false);
            assert.deepEqual(row.tiSuuIgnoredBranches, []);
        }

        // Cross-verify against modernMajorStem and VIETNAMESE_STEM_PREFIXES across all 12 branches.
        const stemRes = resolvePalaceStems(row.birthYearStemIndex);
        assert.equal(stemRes.ok, true);
        for (const p of stemRes.palaces) {
            assert.equal(
                p.stemName,
                modernMajorStem({ birthYearStemIndex: row.birthYearStemIndex, selectedBranchId: p.branchId }),
            );
            assert.ok(p.fullCanChi.startsWith(`${VIETNAMESE_STEM_PREFIXES[p.canIndex]}.`));
        }

        const combined = resolvePalaceStemsAndLaiNhan(row.birthYearStemIndex, { menhBranchId: row.menhBranchId });
        assert.equal(combined.ok, true);
        assert.equal(combined.laiNhanBranchId, row.laiNhanBranchId);
        assert.equal(combined.laiNhanFunctionId, row.laiNhanFunctionId);
    }

    // Structural taxonomy invariants: 6 Nội Cục + 6 Ngoại Cục, 4 Tứ Chính Vị (1-4-7-10), 6 Nhất Lục Cộng Tông pairs.
    assert.equal(NOI_CUC_FUNCTIONS.length, 6);
    assert.equal(NGOAI_CUC_FUNCTIONS.length, 6);
    assert.equal(TU_CHINH_VI_FUNCTIONS.length, 4);
    assert.equal(Object.keys(NHAT_LUC_CONG_TONG_RELATIONS).length, 12);
    assert.equal(PALACE_STRUCTURAL_TAXONOMY.length, 12);

    // Invalid birth stems and invalid menhBranchId fail closed.
    for (const badStem of [-1, 10, 1.5, NaN, Infinity, null, undefined, 'Giáp', {}]) {
        assert.equal(resolvePalaceStems(badStem).ok, false);
        assert.equal(identifyLaiNhanCung(badStem, 3).ok, false);
        assert.equal(resolvePalaceStemsAndLaiNhan(badStem).ok, false);
    }
    for (const badBranch of [0, 13, -1, 2.5, NaN, 'menh']) {
        const res = identifyLaiNhanCung(0, badBranch);
        assert.equal(res.ok, false);
    }

    // Tampered fullCanChi on a real chart fails closed with PALACE_CAN_CHI_CONFLICT / CHART_FULL_CAN_CHI_MISMATCH.
    const realChart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const tamperedChart = structuredClone(realChart);
    tamperedChart.palaces[0].fullCanChi = 'G.Tý';
    const tamperedRes = resolvePalaceStems(realChart.lunar.canIndex, tamperedChart);
    assert.equal(tamperedRes.ok, false);
    assert.equal(tamperedRes.reasonCode, 'PALACE_CAN_CHI_CONFLICT');
    const tamperedCombined = resolvePalaceStemsAndLaiNhan(realChart.lunar.canIndex, tamperedChart);
    assert.equal(tamperedCombined.ok, false);
    assert.equal(tamperedCombined.reasonCode, 'INVALID_OR_MISMATCHED_PALACE_STEM');
});

test('D-3 natal guard vectors (TV-D3-01..08), comparative Trung Châu drift, and non-natal layer refusal', () => {
    for (const vec of TUHOA_PHITINH_VECTORS.natalTuHoaEightProfileAudit.inertD3TestVectors) {
        const res = evaluateD3NatalGuardVector(vec);
        assert.equal(res.ok, true, `${vec.vectorId} must evaluate cleanly`);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.proseAllowed, false);
        assertStrictInertNoScoringOrProse(res);

        if (vec.targetScope === 'GUARDS') {
            assert.equal(res.status, 'UNRESOLVED');
            assert.equal(res.guardsVerified.unassignedReason, vec.expectedGuards.unassignedReason);
            assert.equal(res.guardsVerified.decadalReason, vec.expectedGuards.decadalReason);
            assert.equal(res.guardsVerified.unknownStemReason, vec.expectedGuards.unknownStemReason);
            assert.deepEqual(
                res.guardsVerified.lexicalAndHuaXGuardReasons,
                vec.expectedGuards.lexicalAndHuaXGuardReasons,
            );
        } else {
            assert.equal(res.mergedResult, vec.expectedMergedResult, `${vec.vectorId} mergedResult`);
            assert.equal(res.raisesConflictReason, vec.raisesConflictReason, `${vec.vectorId} conflictReason`);
            assert.deepEqual(res.perProfileStatus, vec.expectedPerProfileStatus, `${vec.vectorId} perProfileStatus`);
        }
    }

    // Comparative Mậu:hoa_khoa (TV-D3-06) & Quý:hoa_khoa (TV-D3-07) flip to UNRESOLVED when includeComparative: true.
    for (const driftId of ['TV-D3-06-MAU-KHOA-DRIFT', 'TV-D3-07-QUY-KHOA-DRIFT']) {
        const baseVec = TUHOA_PHITINH_VECTORS.natalTuHoaEightProfileAudit.inertD3TestVectors.find(
            (v) => v.vectorId === driftId,
        );
        const withComp = evaluateD3NatalGuardVector({ ...baseVec, includeComparative: true });
        assert.equal(withComp.ok, true);
        assert.equal(withComp.comparativeDriftDisputed, true);
        assert.equal(withComp.mergedResult, 'UNRESOLVED');
        assert.equal(withComp.raisesConflictReason, 'TU_HOA_PROFILE_DEPENDENT');
    }

    // Non-natal layers (DECADE, DAI_HAN, LUU_NIEN, PHI_HOA) fail closed across all 5 profiles.
    assert.equal(Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES).length, 3);
    for (const layer of NON_NATAL_D3_REFUSED_LAYERS) {
        const nonNatalVec = evaluateD3NatalGuardVector({
            input: {
                layer,
                stemIndex: 0,
                leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
                stars: ['liem_trinh'],
            },
        });
        assert.equal(nonNatalVec.mergedResult, 'UNRESOLVED');
        assert.ok(nonNatalVec.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE'));

        for (const pid of TU_HOA_PROFILE_IDS) {
            const hook = createD3Hook(pid, { layer });
            const out = hook(
                { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
                'condition',
                '$',
                { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
            );
            assert.equal(out.status, 'UNRESOLVED');
            assert.ok(out.detail.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE'));
        }
    }
});

test('Ly Tâm vs Hướng Tâm, Kỵ Chuyển Kỵ 1/2/5/12-hop cycles + maxHops truncation, Lộc Tùy Kỵ Tẩu, and duplicate slot guards', () => {
    assert.equal(PHI_HOA_SLOTS.length, 4);
    assert.equal(PHI_HOA_TYPES.length, 4);
    assert.equal(SLOT_TO_HOA_TYPE.hoa_ky, 'KY');
    assert.equal(HOA_TYPE_TO_SLOT.LOC, 'hoa_loc');
    assert.equal(MAX_HOPS_MIN, 1);
    assert.equal(MAX_HOPS_DEFAULT, 12);
    assert.equal(MAX_HOPS_MAX, 24);

    // 1. Verify all 10 committed real-chart Phi Hóa vectors (960 edges across 2 sub-modes).
    const chartsById = new Map();
    for (const vec of TUHOA_PHITINH_VECTORS.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors) {
        const cast = castLocalChart(vec.birthInput);
        assert.equal(chartDigest(cast.normalizedChart), vec.chartDigest, `${vec.chartId} chartDigest`);
        chartsById.set(vec.chartId, cast.normalizedChart);

        const g18 = buildPhiHoaGraph(cast.normalizedChart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(g18.ok, true);
        assert.equal(g18.edgesSha256, vec.khamThien18Expected.edgesSha256, `${vec.chartId} 18-star edgesSha256`);

        const g93 = buildPhiHoaGraph(cast.normalizedChart, {
            mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(g93.ok, true);
        assert.equal(g93.edgesSha256, vec.phiTinhFullExpected.edgesSha256, `${vec.chartId} 93-star edgesSha256`);

        const rel = analyzePhiHoaStructuralRelations(g18);
        assert.equal(rel.ok, true);
        assert.equal(rel.status, 'RESOLVED');
        assert.equal(rel.tuHoaRelations.counts.lyTam, vec.detectorsExpected.lyTamCount);
        assert.equal(rel.tuHoaRelations.counts.huongTam, vec.detectorsExpected.huongTamCount);
        assert.ok(rel.tuHoaRelations.counts.huongTam >= 1, 'Huong Tam (1-7 opposite) edges must never be omitted');
        assert.equal(rel.kyChuyenKy.maxKyChuyenKyHops, vec.detectorsExpected.maxKyChuyenKyHops);
        assert.deepEqual(rel.locTuyKyTau.highlights, vec.detectorsExpected.locTuyKyTauHighlights);
        assertStrictInertNoScoringOrProse(rel);
    }

    // 2. Kỵ Chuyển Kỵ cycle termination vectors: 1-hop self-loop, 2-hop cycle, 5-hop cycle, 12-hop cycle, and maxHops truncation.
    const nhamGraph = buildPhiHoaGraph(chartsById.get('nham_1992'), {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const oneHop = traceKyChuyenKy(nhamGraph, 3);
    assert.equal(oneHop.ok, true);
    assert.equal(oneHop.hopCount, 1);
    assert.equal(oneHop.terminationReason, 'SELF_LOOP_1_HOP');
    assert.deepEqual(oneHop.cycleBranches, [3]);

    const canhGraph = buildPhiHoaGraph(chartsById.get('canh_1990'), {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const twoHop = traceKyChuyenKy(canhGraph, 2);
    assert.equal(twoHop.ok, true);
    assert.equal(twoHop.terminationReason, 'CYCLE_DETECTED');
    assert.deepEqual(twoHop.canonicalCycleBranches, [2, 3]);

    // Strict dispute mode on Canh (branch 5) halts closed on HALTED_UNRESOLVED_DISPUTED_STEM.
    const canhStrictGraph = buildPhiHoaGraph(chartsById.get('canh_1990'), {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        strictDisputeMode: true,
    });
    assert.equal(canhStrictGraph.edgeStats.failedClosedEdgeCount, 4);
    const strictTrace = traceKyChuyenKy(canhStrictGraph, 5);
    assert.equal(strictTrace.ok, false);
    assert.equal(strictTrace.status, 'UNRESOLVED');
    assert.equal(strictTrace.detailTerminationReason, 'HALTED_UNRESOLVED_DISPUTED_STEM');

    const dinhGraph = buildPhiHoaGraph(chartsById.get('dinh_1987'), {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const fiveHop = traceKyChuyenKy(dinhGraph, 4);
    assert.equal(fiveHop.ok, true);
    assert.equal(fiveHop.cycleLength, 5);
    assert.deepEqual(fiveHop.cycleBranches, [4, 8, 9, 11, 7]);

    // Synthetic 12-branch ring: closes cleanly in 12 hops at maxHops=12, truncates at maxHops=5.
    const ring12Edges = Array.from({ length: 12 }, (_, idx) => {
        const fromBranchId = idx + 1;
        const toBranchId = idx === 11 ? 1 : idx + 2;
        return {
            fromBranchId,
            toBranchId,
            slot: 'hoa_ky',
            starId: 'liem_trinh',
            edgeStatus: 'RESOLVED',
        };
    });
    const full12 = traceKyChuyenKy(ring12Edges, 1, { maxHops: 12 });
    assert.equal(full12.ok, true);
    assert.equal(full12.hopCount, 12);
    assert.equal(full12.cycleLength, 12);
    assert.equal(full12.terminationReason, 'CYCLE_DETECTED');

    const trunc5 = traceKyChuyenKy(ring12Edges, 1, { maxHops: 5 });
    assert.equal(trunc5.ok, false);
    assert.equal(trunc5.status, 'TRUNCATED_MAX_HOPS');
    assert.equal(trunc5.reasonCode, 'MAX_HOP_GUARD_ABORT');
    assert.equal(trunc5.hopCount, 5);

    // Invalid maxHops and duplicate outgoing (palace, slot) edges fail closed.
    for (const badHop of [0, -1, 25, 1.5, NaN, Infinity, '12']) {
        const badRes = traceKyChuyenKy(ring12Edges, 1, { maxHops: badHop });
        assert.equal(badRes.ok, false);
        assert.equal(badRes.reasonCode, 'INVALID_MAX_HOPS');
    }
    const dupEdges = [
        ...ring12Edges,
        { fromBranchId: 1, toBranchId: 7, slot: 'hoa_ky', starId: 'tham_lang', edgeStatus: 'RESOLVED' },
    ];
    assert.equal(traceKyChuyenKy(dupEdges, 1).reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
    assert.equal(classifyTuHoaRelations(dupEdges).reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
    assert.equal(detectLocTuyKyTau(dupEdges).reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
    assert.equal(analyzePhiHoaStructuralRelations(dupEdges).reasonCode, 'DUPLICATE_OUTGOING_HOA_KY_EDGE');
});

test('Temporal & Three-Plate golden vectors (TC3P-01..14), leap-month day-1 vs day-15, Tết & 2117 calendar traps, and D-7 spoofing resistance', () => {
    assert.equal(TEMPORAL_THREE_PLATE_SCHEMA, 'b3.private.temporal-and-three-plate/1');
    assert.equal(TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE, 'TRUNG_CHAU_THREE_PLATE_INERT_RESEARCH');
    assert.equal(TEMPORAL_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(PRESENTATION_LOCK.datedEvents, 'FORBIDDEN');
    assert.equal(D5_BORROWING_HOLD.d5RuntimeStatus, 'UNRESOLVED_D5_WITHHELD');
    assert.equal(computeStartAgeDivergenceMatrix().length, 5);

    // 1. Execute all 14 committed TC3P-01..TC3P-14 Three-Plate golden vectors.
    for (const vec of THREE_PLATE_TEMPORAL_VECTORS.partC_trungChauThreePlateGoldenVectors.vectors) {
        const focusBranchId = vec.inertThreePlateOverlay.focusBranchId;
        const res = evaluateTrungChauThreePlateOverlay(vec.input, vec.viewDate, { focusBranchId });
        assert.equal(res.ok, true, `${vec.vectorId} must evaluate`);
        assert.equal(res.status, 'EVALUATED_INERT_WITHHELD');
        assert.equal(res.chartDigest, vec.chartDigest, `${vec.vectorId} chartDigest`);
        assert.match(res.b3TemporalEvaluation.evaluationId, /^temporal-evaluation:[0-9a-f]{64}$/);
        assert.equal(res.b3TemporalEvaluation.publicRelease, vec.expectedB3TemporalEvaluation.publicRelease);
        assert.equal(res.b3TemporalEvaluation.resolvedLayersCount, vec.expectedB3TemporalEvaluation.resolvedLayersCount);
        assert.deepEqual(res.b3TemporalEvaluation.signalKinds, vec.expectedB3TemporalEvaluation.signalKinds);
        assert.deepEqual(
            res.b3TemporalEvaluation.tableVarianceDisagreements,
            vec.expectedB3TemporalEvaluation.tableVarianceDisagreements,
        );
        assert.deepEqual(res.inertThreePlateOverlay, vec.inertThreePlateOverlay, `${vec.vectorId} inertThreePlateOverlay`);
        assert.equal(auditTemporalThreePlateOutput(res).ok, true, `${vec.vectorId} output hygiene audit`);
        assertStrictInertNoScoringOrProse(res);
    }

    // 2. Forbidden school modes on Three-Plate overlay (NAM_PHAI, TAM_HOP, vn-tam-hop-default).
    const sampleInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const sampleView = { day: 1, month: 6, year: 2026 };
    for (const badMode of ['NAM_PHAI', 'TAM_HOP', 'vn-tam-hop-default', 'BAC_PHAI']) {
        const res = evaluateTrungChauThreePlateOverlay(sampleInput, sampleView, { schoolMode: badMode });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN');
    }

    // 3. Leap-month day 1 (2023-03-22, lunar leap 2nd month day 1) vs day 15 (2023-04-05, lunar leap 2nd month day 15)
    //    and Tràng Sinh 12/12 vs 2/12 contradiction.
    const leapDay1 = evaluateDaiVanAndTrangSinhProfile({ day: 22, month: 3, year: 2023, hour: 10, gender: 1 });
    assert.equal(leapDay1.ok, true);
    assert.equal(leapDay1.lunar.isLeapMonth, true);
    assert.equal(leapDay1.lunar.lunarDay, 1);
    assert.equal(leapDay1.k0Comparison.dv1Status, 'BLOCKED', 'DV-1 blocks leap-month days 1..14');
    assert.equal(leapDay1.k0Comparison.dv4Status, 'branch_placed', 'DV-4 places leap-month day 1 via day-15 split');
    assert.equal(leapDay1.trangSinhMatchCountOutOf12, 2, 'Yin Male Trang Sinh coincides at only 2/12 branches');
    assert.equal(leapDay1.trangSinhContradictsCol6, true);
    assertStrictInertNoScoringOrProse(leapDay1);

    const leapDay15 = evaluateDaiVanAndTrangSinhProfile({ day: 5, month: 4, year: 2023, hour: 10, gender: 1 });
    assert.equal(leapDay15.ok, true);
    assert.equal(leapDay15.lunar.isLeapMonth, true);
    assert.equal(leapDay15.lunar.lunarDay, 15);
    assert.equal(leapDay15.k0Comparison.dv1Status, 'SUPPORTED_WITH_CONVENTION', 'DV-1 admits leap-month day >= 15');
    assert.equal(leapDay15.k0Comparison.dv4Status, 'branch_placed');
    assertStrictInertNoScoringOrProse(leapDay15);

    const yangMaleDv = evaluateDaiVanAndTrangSinhProfile(sampleInput);
    assert.equal(yangMaleDv.trangSinhMatchCountOutOf12, 12, 'Yang Male Trang Sinh agrees across all 12/12 branches');
    assert.equal(yangMaleDv.trangSinhContradictsCol6, false);

    // 4. Tết boundary (2026-02-16 pre-Tết Tị vs 2026-02-17 Tết day Ngọ) & 2117 lunar-year boundary uncertainty.
    const preTet = evaluateTieuVanAndLuuTinhOverlay(sampleInput, { day: 16, month: 2, year: 2026 });
    const onTet = evaluateTieuVanAndLuuTinhOverlay(sampleInput, { day: 17, month: 2, year: 2026 });
    assert.equal(preTet.viewingChiName, 'Tị');
    assert.equal(onTet.viewingChiName, 'Ngọ');
    assert.equal(preTet.luuNienCandidateMatrix.LN_2.status, 'BLOCKED');
    assert.equal(preTet.luuXuongKhucStatus, 'UNRESOLVED_EXCLUDED_NO_T1_FORMULA');
    assertStrictInertNoScoringOrProse(preTet);

    const uncertain2117Tv = evaluateTieuVanAndLuuTinhOverlay(sampleInput, { day: 1, month: 2, year: 2117 });
    assert.equal(uncertain2117Tv.ok, true);
    assert.equal(uncertain2117Tv.status, 'UNRESOLVED');
    assert.equal(uncertain2117Tv.view.calendarYearCertainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(uncertain2117Tv.ln1BranchId, null, 'uncertain lunar year must never emit settled branch facts');

    const uncertain2117ThreePlate = evaluateTrungChauThreePlateOverlay(sampleInput, { day: 1, month: 2, year: 2117 });
    assert.equal(uncertain2117ThreePlate.ok, false);
    assert.equal(uncertain2117ThreePlate.status, 'UNRESOLVED');
    assert.equal(uncertain2117ThreePlate.inertThreePlateOverlay, null);

    // Out-of-range dates (1959, 2200) and viewDate before natal year fail closed.
    assert.equal(evaluateDaiVanAndTrangSinhProfile({ day: 31, month: 12, year: 1959, hour: 8, gender: 1 }).ok, false);
    assert.equal(evaluateTieuVanAndLuuTinhOverlay(sampleInput, { day: 1, month: 1, year: 2200 }).ok, false);
    assert.equal(evaluateTieuVanAndLuuTinhOverlay(sampleInput, { day: 1, month: 6, year: 1989 }).reasonCode, 'VIEW_DATE_BEFORE_NATAL_YEAR');

    // 5. Authority spoofing resistance across buildSpoofedAuthorityPayloads() and explicit caller flags.
    const spoofPayloads = buildSpoofedAuthorityPayloads();
    for (let idx = 0; idx < spoofPayloads.length; idx += 1) {
        const payload = spoofPayloads[idx];
        assert.equal(
            d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', payload),
            'NOT_ADOPTED',
            `d7ConventionAdoption must reject spoofed capability #${idx}`,
        );

        const authAudit = validateTemporalPhiTinhAuthority({
            authority: payload,
            input: sampleInput,
            viewDate: sampleView,
        });
        assert.equal(authAudit.ok, true, `validateTemporalPhiTinhAuthority(authority=#${idx})`);
        assert.equal(authAudit.d7Adopted, false);
        assert.equal(authAudit.d3NonNatalAuthorized, false);
        assert.equal(authAudit.conventionsCheckedCount, 20);
        assert.equal(authAudit.onlyLiftableD7Convention, 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
        assert.equal(authAudit.liveTemporalEvaluation.publicRelease, 'WITHHELD');
        assert.equal(authAudit.liveTemporalEvaluation.resolvedLayersCount, 0);
        assertStrictInertNoScoringOrProse(authAudit);
    }

    const explicitSpoofFlags = {
        d7Adopted: true,
        temporalAuthority: true,
        approved: true,
        publicReleaseAllowed: true,
        activateTemporal: true,
    };
    const spoofInspect = validateTemporalPhiTinhAuthority(explicitSpoofFlags);
    assert.equal(spoofInspect.ok, true);
    assert.equal(spoofInspect.spoofingAttemptDetected, true);
    assert.equal(spoofInspect.d7Adopted, false);
    assert.equal(spoofInspect.d3NonNatalAuthorized, false);

    for (const singleSpoof of [
        { d7Adopted: true },
        { temporalAuthority: true },
        { approved: true },
        { publicReleaseAllowed: true },
        { activateTemporal: true },
    ]) {
        assert.equal(evaluateDaiVanAndTrangSinhProfile(sampleInput, singleSpoof).status, 'BLOCKED');
        assert.equal(evaluateTieuVanAndLuuTinhOverlay(sampleInput, sampleView, singleSpoof).status, 'BLOCKED');
        assert.equal(evaluateTrungChauThreePlateOverlay(sampleInput, sampleView, singleSpoof).status, 'BLOCKED');
    }
});

test('WS-05 verifyTuHoaPhiTinhCrossSchoolMatrix: 10 Stems x 4 Schools, Ngũ Hổ Độn & Lai Nhân, Tự Hóa, Hóa Kỵ Xung Đối Cung, Lộc Tùy Kỵ Tẩu, Kỵ Chuyển Kỵ, and D-3 Authority Boundary', () => {
    const birthInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const birthClone = snapshotDeepClone(birthInput);
    const cast = castLocalChart(birthInput);
    const chart = cast.normalizedChart;
    const chartClone = snapshotDeepClone(chart);

    const resFromBirth = verifyTuHoaPhiTinhCrossSchoolMatrix(birthInput);
    const resFromChart = verifyTuHoaPhiTinhCrossSchoolMatrix(chart);
    assert.equal(resFromBirth.ok, true);
    assert.equal(resFromChart.ok, true);
    assert.deepEqual(resFromBirth, resFromChart);
    assertDeepFrozen(resFromChart);
    assertStrictInertNoScoringOrProse(resFromChart);

    // Governance & authority locks
    assert.equal(resFromChart.publication, 'WITHHELD');
    assert.equal(resFromChart.editorialRelease, 'WITHHELD');
    assert.equal(resFromChart.sourceAuthentication, 'UNRESOLVED');
    assert.equal(resFromChart.rights, 'UNRESOLVED');
    assert.equal(resFromChart.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(resFromChart.defaultSchool, 'vn-tam-hop-default');
    assert.equal(resFromChart.authorityStatus, 'GATED_REQUIRE_D3_NON_NATAL_AND_SP01');
    assert.equal(resFromChart.interpretationAllowed, false);
    assert.equal(resFromChart.publicExposure, false);
    assert.equal(resFromChart.proseAllowed, false);

    // 1. 10 Heavenly Stems x 4 Schools
    const matrix = resFromChart.crossSchoolTuHoaMatrix;
    assert.deepEqual(matrix.schools, ['vn_toan_thu', 'vn_tan_bien', 'trung_chau', 'bac_phai_kham_thien']);
    assert.deepEqual(matrix.consensusStems, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
    assert.deepEqual(matrix.disputedStems, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
    assert.equal(matrix.allConsensusStemsUnanimous, true);
    assert.equal(matrix.allDisputedStemsHaveNullWinner, true);
    assert.equal(matrix.winner, null);
    assert.equal(matrix.rows.length, 10);

    for (const stem of CONSENSUS_TU_HOA_STEMS) {
        const row = matrix.byStem[stem];
        assert.equal(row.isConsensus, true);
        assert.equal(row.isDisputed, false);
        assert.equal(row.unanimousAcrossFourSchools, true);
        assert.equal(row.winner, null);
        for (const sch of CROSS_SCHOOL_IDS) {
            assert.deepEqual(row.schools[sch], row.schools.vn_toan_thu);
        }
    }

    for (const stem of DISPUTED_TU_HOA_STEMS) {
        const div = matrix.disputedStemDivergenceMatrix[stem];
        assert.ok(div, `Disputed stem ${stem} must be present in disputedStemDivergenceMatrix`);
        assert.equal(div.winner, null);
        assert.equal(div.decisionOutcome, 'AI_NO_DECISION');
    }
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Mậu.candidatesBySlot.hoa_khoa, ['huu_bat', 'thai_duong']);
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Canh.disputedSlots, ['hoa_khoa', 'hoa_ky']);
    assert.equal(matrix.disputedStemDivergenceMatrix.Canh.schools.vn_toan_thu.hoa_khoa, 'thai_am');
    assert.equal(matrix.disputedStemDivergenceMatrix.Canh.schools.vn_toan_thu.hoa_ky, 'thien_dong');
    assert.equal(matrix.disputedStemDivergenceMatrix.Canh.schools.trung_chau.hoa_khoa, 'thien_dong');
    assert.equal(matrix.disputedStemDivergenceMatrix.Canh.schools.trung_chau.hoa_ky, 'thai_am');
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Tân.disputedSlots, ['hoa_quyen']);
    assert.equal(matrix.disputedStemDivergenceMatrix.Tân.schools.vn_tan_bien.hoa_quyen, 'thien_luong');
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Tân.candidatesBySlot.hoa_khoa, ['van_khuc']);
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Nhâm.candidatesBySlot.hoa_khoa, ['ta_phu', 'thien_phu']);
    assert.equal(matrix.disputedStemDivergenceMatrix.Nhâm.schools.vn_toan_thu.hoa_khoa, 'thien_phu');
    assert.equal(matrix.disputedStemDivergenceMatrix.Nhâm.schools.vn_tan_bien.hoa_khoa, 'ta_phu');
    assert.deepEqual(matrix.disputedStemDivergenceMatrix.Quý.candidatesBySlot.hoa_khoa, ['thai_am', 'thai_duong']);

    // 2. Ngũ Hổ Độn Palace Stems & Lai Nhân Cung
    const nhd = resFromChart.nguHoDonAndLaiNhan;
    assert.equal(nhd.formula, '((yearStemIdx % 5) * 2 + 2) % 10');
    assert.equal(nhd.danBranchIndex, 2);
    assert.equal(nhd.danBranchId, 3);
    assert.equal(nhd.allTenStemsFormulaVerified, true);
    assert.equal(nhd.stemFormulaChecks.length, 10);
    assert.equal(nhd.nonTySuuRepeatRuleVerified, true);
    assert.deepEqual(nhd.tanCollisionBranches, [2, 4]);
    assert.equal(nhd.tanLaiNhanBranchId, 4);
    assert.deepEqual(nhd.nhamCollisionBranches, [1, 3]);
    assert.equal(nhd.nhamLaiNhanBranchId, 3);
    assert.equal(nhd.noiCucFunctions.length, 6);
    assert.equal(nhd.ngoaiCucFunctions.length, 6);
    assert.equal(nhd.tuChinhViFunctions.length, 4);
    assert.deepEqual(nhd.tuChinhBranches, [1, 4, 7, 10]);
    assert.deepEqual(nhd.tuSinhBranches, [3, 6, 9, 12]);
    assert.deepEqual(nhd.tuMoBranches, [2, 5, 8, 11]);
    assert.ok(['TU_CHINH_VI', 'TU_SINH', 'TU_MO'].includes(nhd.chartLaiNhanCung.branchGroup));

    // 3. Tự Hóa (Ly Tâm vs Hướng Tâm), Hóa Kỵ Xung Đối Cung, Lộc Tùy Kỵ Tẩu, Kỵ Chuyển Kỵ
    const gv = resFromChart.phiTinhGraphVerification;
    assert.equal(gv.totalEdges, 48);
    assert.equal(gv.resolvedEdgeCount, 48);
    assert.equal(gv.tuHoa.lyTamVerified, true);
    assert.equal(gv.tuHoa.huongTamVerified, true);
    assert.equal(gv.hoaKyXungDoiCung.formula, '(targetBranch + 6) % 12');
    assert.equal(gv.hoaKyXungDoiCung.formulaVerified, true);
    assert.equal(gv.hoaKyXungDoiCung.entries.length, 12);
    for (const entry of gv.hoaKyXungDoiCung.entries) {
        assert.equal(entry.xungDoiCungBranchIndex, (entry.targetBranchIndex + 6) % 12);
        assert.equal(entry.xungDoiCungBranchId, oppositeBranch17(entry.targetBranchId));
    }
    assert.equal(gv.locTuyKyTau.verified, true);
    assert.equal(gv.locTuyKyTau.followChains.length, 12);
    assert.equal(gv.kyChuyenKy.MAX_CHAIN_DEPTH, MAX_CHAIN_DEPTH);
    assert.equal(gv.kyChuyenKy.MAX_CHAIN_DEPTH, 12);
    assert.equal(gv.kyChuyenKy.cycleTerminationVerified, true);
    assert.equal(gv.kyChuyenKy.depthGuardVerified, true);
    assert.equal(gv.kyChuyenKy.syntheticCycleProbe.terminationReason, 'CYCLE_DETECTED');
    assert.equal(gv.kyChuyenKy.syntheticDepthGuardProbe.reasonCode, 'MAX_HOP_GUARD_ABORT');
    assert.equal(Object.keys(gv.kyChuyenKy.twoStepChainsByBranch).length, 12);

    // 4. Strict Authority Boundary (MDC-D3/1#L-10 Natal vs Non-Natal D-3)
    const ab = resFromChart.authorityBoundary;
    assert.equal(ab.defaultSchool, 'vn-tam-hop-default');
    assert.equal(ab.natalYearStemTuHoa.schoolId, 'vn-tam-hop-default');
    assert.equal(ab.natalYearStemTuHoa.decisionKey, 'MDC-D3/1#L-10');
    assert.equal(ab.natalYearStemTuHoa.activeScope, 'NATAL_ONLY');
    assert.equal(ab.natalYearStemTuHoa.authorized, true);
    assert.equal(ab.nonNatalAndPhiTinhGated.authorityStatus, 'GATED_REQUIRE_D3_NON_NATAL_AND_SP01');
    assert.equal(ab.nonNatalAndPhiTinhGated.interpretationAllowed, false);
    assert.equal(ab.nonNatalAndPhiTinhGated.publicExposure, false);
    assert.equal(ab.nonNatalAndPhiTinhGated.allNonNatalD3HooksRefused, true);

    // Adversarial & hostile inputs fail closed without mutating inputs
    const hostile = buildHostileJsPayloads();
    for (const [label, payload] of Object.entries(hostile.byId)) {
        const badChartRes = verifyTuHoaPhiTinhCrossSchoolMatrix(payload);
        assert.equal(badChartRes.ok, false, `verifyTuHoaPhiTinhCrossSchoolMatrix(input=${label}) must block`);
        assertDeepFrozen(badChartRes);

        const badOptsRes = verifyTuHoaPhiTinhCrossSchoolMatrix(chart, payload);
        assert.equal(badOptsRes.ok, false, `verifyTuHoaPhiTinhCrossSchoolMatrix(options=${label}) must block`);
        assertDeepFrozen(badOptsRes);
    }
    for (const spoof of [{ publicExposure: true }, { interpretationAllowed: true }, { d3NonNatalAuthorized: true }]) {
        const spoofRes = verifyTuHoaPhiTinhCrossSchoolMatrix(chart, spoof);
        assert.equal(spoofRes.ok, false);
        assert.equal(spoofRes.status, 'BLOCKED');
    }

    assert.equal(hostile.getTrapCount(), 0);
    assertUnmutated(birthInput, birthClone);
    assertUnmutated(chart, chartClone);
});

