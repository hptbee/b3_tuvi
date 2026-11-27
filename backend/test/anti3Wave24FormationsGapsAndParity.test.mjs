// [Anti3][Formation] Wave 24 Comprehensive Acceptance, Gap-Reconciliation, Mathematical-Invariant,
// Cross-School Parity, Adversarial Anti-Spoofing & Public-Isolation Test Suite.
// Covers Workstreams A (A01-A04), B (B01-B08), and C (C01-C08).

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { THIEN_CAN } from '../src/engine/constants.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    createInertSpecProbeToken,
    evaluateTreeV3Ext,
    prepareFormationChartV3Ext,
    castWitnessChart,
} from '../private/formationsV3Ext/index.js';
import {
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    TRUNG_CHAU_63_CATALOG_DISPOSITION,
    WAVE23_HANDOFF_PACKAGE_SHA256,
    WAVE23_D01_PROOF_RECEIPT_SHA256,
    FROZEN_COMBO41_REVIEW_B_RELATIVE_PATH,
    WAVE24_GAP_RECONCILIATION_MATRIX_24,
    WAVE24_COMBO41_SPLIT_CATALOG,
    verifyTrungChau63CatalogDisposition,
    evaluateAllPrivateExtendedFormations,
    evaluatePrivateExtendedAndWave24Formations,
    verifyWave23FormationHandoffPin,
    verifyCombo01LocTonKinhDaInvariant,
    evaluateWm22Combo01TuPhu,
    evaluateWm22Combo03CoNguyetDongLuong,
    verifyCombo10MaoCoHostInvariant,
    evaluateWm22Combo10NhatChieuLoiMon,
    verifyCombo09HoiSoleMajorInvariant,
    evaluateWm22Combo09NguyetLangThienMon,
    verifyCombo18NhiHopInvariant,
    evaluateWm22CoexistenceCombo18And25,
    verifyVcdZeroDoubleEmptyInvariant,
    evaluateWm22VoChinhDieuCanonical,
    verifyCombo41MathematicalProofs,
    evaluateCombo41SplitFormations,
    verifyCombo46OppositeTrineAlgebraicTheorem,
    evaluateCombo46ParityAudit,
    verifyCombo13And14ThinTuatSoleInvariant,
    evaluateWm22HoaLinhThamCanonical,
    verifyCombo22PhuRingWrapAroundInvariant,
    evaluateWm22Combo22ThienTuongFlankCanonical,
    verifyTuongSatZeroOverlapInvariant,
    evaluateWm22ThatSatVsSatPhaThamCanonical,
    verifyTaPhuThanImpossibleConjunction,
    evaluateWm22MenhThanPhucDiExt,
    evaluateWm22Combo41bTemporalCoexistence,
    evaluateWave24Combo21Consumption,
    verifyWave24Implemented11AndDeprecated4,
    verifyAllWave24MathematicalInvariants,
    evaluateAllWave24ReconciledFormations,
} from '../private/trungChau60/index.js';
import {
    WAVE24_AUDIT_ARTIFACT_PATH,
    WAVE24_AUDIT_SCHEMA,
    buildWave24FormationsReconciliationArtifact,
    collectForbiddenEvaluativeKeys,
    verifyPublicToPrivateIsolationBoolean,
} from '../../docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const CATALOG_STAR_BY_ID = new Map(listCatalogStars().map((s) => [s.starId, s]));

const PROBE_TOKEN = createInertSpecProbeToken({
    mode: 'INERT_SPEC_PROBE',
    d1BrightnessActive: true,
    d3TuHoaActive: true,
    sp01MarkerActive: true,
    d7TemporalAdopted: false,
});

const PROBE_TOKEN_WITH_D7 = createInertSpecProbeToken({
    mode: 'INERT_SPEC_PROBE',
    d1BrightnessActive: true,
    d3TuHoaActive: true,
    sp01MarkerActive: true,
    d7TemporalAdopted: true,
});

function castChart(input) {
    return castWitnessChart(input).chart;
}

/**
 * Rebuilds `byStarId`, `menhPalaceId`, `thanPalaceId`, and per-star `palaceId`/`instanceId`/`brightness`/`list`
 * after a controlled minimal perturbation so `factConflicts(chart)` in `formationsV3/chartFacts.js` stays valid.
 */
function perturbChart(baseChart, mutator) {
    const copy = structuredClone(baseChart);
    mutator(copy);
    const byStarId = {};
    for (const p of copy.palaces) {
        p.id = String(p.branchId);
        const normalizedStars = [];
        for (const st of p.stars) {
            const cat = CATALOG_STAR_BY_ID.get(st.starId);
            const category = st.category ?? cat?.category ?? 'phu_tinh';
            const cleanStar = {
                ...st,
                starId: st.starId,
                displayName: st.displayName ?? cat?.displayName ?? st.starId,
                category,
                palaceId: p.id,
                instanceId: `${st.starId}@${p.id}`,
                brightness: st.brightness ?? null,
                list: st.list ?? (category === 'chinh_tinh' ? 'majorStars' : 'goodStars'),
            };
            normalizedStars.push(cleanStar);
            byStarId[cleanStar.starId] = [structuredClone(cleanStar)];
        }
        p.stars = normalizedStars;
    }
    const menhPalace = copy.palaces.find((p) => p.functionId === 'menh');
    const thanPalace = copy.palaces.find((p) => p.isThan === true);
    if (menhPalace) copy.menhPalaceId = Number(menhPalace.branchId);
    if (thanPalace) copy.thanPalaceId = Number(thanPalace.branchId);
    copy.byStarId = byStarId;
    return copy;
}

function assertGovernanceLocks(res) {
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.editorialRelease, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.publicExposure, false);
    assert.equal(res.scoring, 'NONE');
    assert.equal(res.netting, false);
    assert.equal(res.winnerProfileId, null);
    assert.equal(res.d2Adopted, false);
    assert.equal(res.d4Adopted, false);
    assert.equal(res.d5Adopted, false);
    assert.equal(res.d7Adopted, false);
    assert.deepEqual(collectForbiddenEvaluativeKeys(res), []);
    assert.deepEqual(datedEventProblems(res), []);
}

// ============================================================================
// Workstream A (A01-A04): Handoff Pin, 24 Gap Entries, 14 Specs, 42 ASTs, 30 Witnesses
// ============================================================================

test('A01-A04: pins #989 packageSha256, reconciles all 24 gapMatrix24 entries, validates 42 ASTs & 30 live witnesses', () => {
    assert.equal(
        WAVE23_HANDOFF_PACKAGE_SHA256,
        '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545'
    );
    assert.equal(
        WAVE23_D01_PROOF_RECEIPT_SHA256,
        '1d1349c8ac454f906bec1ec02ea72bd45c68a6cacbd85a89e8438e79657d7a32'
    );

    const pinRes = verifyWave23FormationHandoffPin({ repoRoot: REPO_ROOT });
    assert.equal(pinRes.ok, true, `Mismatches: ${JSON.stringify(pinRes.mismatches)}`);
    assert.equal(pinRes.gapMatrixCount, 24);
    assert.deepEqual(pinRes.gapClassificationCounts, {
        IMPLEMENTED: 11,
        PARTIAL: 8,
        DUPLICATED: 3,
        MISSING: 2,
    });
    assert.equal(pinRes.actionableSpecsCount, 14);
    assert.equal(pinRes.validatedAstCount, 42);
    assert.equal(pinRes.verifiedWitnessCount, 30);
    assert.equal(WAVE24_GAP_RECONCILIATION_MATRIX_24.length, 24);
    assertGovernanceLocks(pinRes);

    // Verify >64 AST nodes still fails closed with TREE_NODES_EXCEEDED while 49-node ASTs succeed
    const sampleChart = castChart({ year: 1976, month: 4, day: 1, hour: 4, gender: 1 });
    const prep = prepareFormationChartV3Ext({ chart: sampleChart, provenance: { kind: 'ENGINE_CAST' } });
    const oversizedTree = {
        op: 'or',
        items: Array.from({ length: 65 }, () => ({
            op: 'branch',
            target: 'menh',
            branches: ['Tý'],
        })),
    };
    const overRes = evaluateTreeV3Ext(oversizedTree, prep.handle);
    assert.equal(overRes.status, 'UNRESOLVED');
    assert.equal(overRes.blocked[0].reasonCode, 'TREE_NODES_EXCEEDED');

    const mathAll = verifyAllWave24MathematicalInvariants();
    assert.equal(mathAll.ok, true);
    assertGovernanceLocks(mathAll);
});

// ============================================================================
// Workstream B (B01-B08): 8 Partial Implementations
// ============================================================================

test('B01 (WM22-01 / combo_01): Tử Phủ Đồng Cung Thành-Phá-Cứu Giải preserves countervailing breakers & enforces D-3 gate', () => {
    const inv = verifyCombo01LocTonKinhDaInvariant();
    assert.equal(inv.ok, true);
    assert.equal(inv.coOccurrenceCount, 0);

    // 1. Clean Establishment witness: 1970-01-05 H8 (Mệnh Thân with Tử+Phủ + Tả/Hữu in TPTC, zero breakers)
    const estRes = evaluateWm22Combo01TuPhu(castChart({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(estRes.state, 'THANH_CACH');
    assert.equal(estRes.fd01IntrinsicConditionStatus, 'MATCH');
    assert.equal(estRes.taHuuWingEvidence.bothPairPresent, true);
    assert.equal(estRes.transformationPolicy, 'UNATTESTED_IN_SOURCE');
    assertGovernanceLocks(estRes);

    // 1b. #989 witness 1977-01-17 H8: both establishment (Tả+Hữu) AND breaker (Đà La) match -> PHA_CACH_BROKEN
    const estPlusBrk = evaluateWm22Combo01TuPhu(castChart({ year: 1977, month: 1, day: 17, hour: 8, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(estPlusBrk.astPhases.establishment, 'MATCH');
    assert.equal(estPlusBrk.astPhases.breaker, 'MATCH');
    assert.equal(estPlusBrk.state, 'PHA_CACH_BROKEN');

    // 2. Breaker witness: 1976-01-17 H22 (Ất Mão, Mệnh Dần with Tử+Phủ + Đà La, no Lộc Tồn)
    const brkRes = evaluateWm22Combo01TuPhu(castChart({ year: 1976, month: 1, day: 17, hour: 22, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(brkRes.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(brkRes.activeBreakers, ['BRK_TU_PHU_SAT_KIEP_TPTC']);
    assert.deepEqual(brkRes.rescues, []);
    assert.equal(brkRes.bothKept, false);

    // 3. Restoration witness: 1974-05-02 H6 (Giáp Dần, Mệnh Dần with Tử+Phủ+Lộc Tồn+Địa Kiếp + Liêm Trinh Hóa Lộc in TPTC)
    const rstChart = castChart({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 });
    const rstClosed = evaluateWm22Combo01TuPhu(rstChart);
    assert.equal(rstClosed.state, 'UNRESOLVED');
    assert.ok(rstClosed.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa_on_star'));

    const rstProbe = evaluateWm22Combo01TuPhu(rstChart, { probeToken: PROBE_TOKEN });
    assert.equal(rstProbe.state, 'CUU_GIAI_RESTORED');
    assert.deepEqual(rstProbe.activeBreakers, ['BRK_TU_PHU_SAT_KIEP_TPTC']);
    assert.deepEqual(rstProbe.rescues, ['RSC_LOC_TON_TAM_HOA_TPTC']);
    assert.equal(rstProbe.bothKept, true);
    assert.equal(rstProbe.countervailingEvidencePreserved, true);
    assertGovernanceLocks(rstProbe);

    // 4. Negative control: move Tam Hóa carriers outside Mệnh TPTC -> restoration must NOT apply
    const noTamHoaChart = perturbChart(rstChart, (c) => {
        const nonTptcPalace = c.palaces.find((p) => ![3, 9, 7, 11].includes(Number(p.branchId)));
        for (const p of c.palaces) {
            if ([3, 9, 7, 11].includes(Number(p.branchId))) {
                const moved = p.stars.filter((s) => ['liem_trinh', 'pha_quan', 'vu_khuc', 'hoa_loc', 'hoa_quyen', 'hoa_khoa'].includes(s.starId));
                p.stars = p.stars.filter((s) => !['liem_trinh', 'pha_quan', 'vu_khuc', 'hoa_loc', 'hoa_quyen', 'hoa_khoa'].includes(s.starId));
                nonTptcPalace.stars.push(...moved);
            }
        }
    });
    const noRst = evaluateWm22Combo01TuPhu(noTamHoaChart, { probeToken: PROBE_TOKEN });
    assert.equal(noRst.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(noRst.rescues, []);
});

test('B02 (WM22-02 / combo_03): Cơ Nguyệt Đồng Lương gates on CONV-HOI-HOP-ZONE and distinguishes target vs opposition vs trine Hóa Kỵ', () => {
    const estChart = castChart({ year: 1974, month: 1, day: 23, hour: 4, gender: 1 });
    const brkChart = castChart({ year: 1975, month: 3, day: 12, hour: 8, gender: 1 });

    // 1. Missing CONV-HOI-HOP-ZONE gate fails closed UNRESOLVED (matches V1 FD-06)
    const missingGate = evaluateWm22Combo03CoNguyetDongLuong(estChart, { probeToken: PROBE_TOKEN });
    assert.equal(missingGate.state, 'UNRESOLVED');
    assert.equal(missingGate.fd06V1Status, 'UNRESOLVED');
    assert.ok(missingGate.reasonCodes.includes('CONVENTION_UNASSIGNED:CONV-HOI-HOP-ZONE'));
    assertGovernanceLocks(missingGate);

    // 2. Establishment + Xương/Khúc stabilizer under CONV-HOI-HOP-ZONE = tam_phuong_tu_chinh
    const estRes = evaluateWm22Combo03CoNguyetDongLuong(estChart, {
        probeToken: PROBE_TOKEN,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    assert.equal(estRes.state, 'THANH_CACH');
    assert.equal(estRes.stabilizerActive, true);
    assert.deepEqual(estRes.stabilizers, ['STAB_XUONG_KHUC_HOI_HOP']);

    // 3. Same-palace Mệnh target Hóa Kỵ breaker (1975-03-12 H8 Ất Mão: Thái Âm Hóa Kỵ at Mệnh Tuất)
    const samePalaceKy = evaluateWm22Combo03CoNguyetDongLuong(brkChart, {
        probeToken: PROBE_TOKEN,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    assert.equal(samePalaceKy.state, 'PHA_CACH_BROKEN');
    assert.equal(samePalaceKy.hoaKyZoneBreakdown.samePalaceTarget, 'MATCH');
    assert.ok(samePalaceKy.activeBreakers.includes('BRK_MENH_TARGET_HOA_KY'));

    // Add Xương+Khúc to broken chart -> stabilizer coexists additively WITHOUT erasing breaker!
    const brkWithXuongKhuc = perturbChart(brkChart, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'van_xuong' && s.starId !== 'van_khuc');
            if (p.functionId === 'menh') {
                p.stars.push(
                    { starId: 'van_xuong', category: 'phu_tinh' },
                    { starId: 'van_khuc', category: 'phu_tinh' }
                );
            }
        }
    });
    const coexistStab = evaluateWm22Combo03CoNguyetDongLuong(brkWithXuongKhuc, {
        probeToken: PROBE_TOKEN,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    assert.equal(coexistStab.state, 'PHA_CACH_BROKEN');
    assert.equal(coexistStab.stabilizerActive, true);
    assert.equal(coexistStab.bothKept, true);

    // 4. Opposition Hóa Kỵ vs Trine Hóa Kỵ vs Wrong carrier star on Mệnh
    const oppKyChart = perturbChart(estChart, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'thai_duong' && s.starId !== 'hoa_ky');
            if (p.functionId === 'thien_di') {
                p.stars.push(
                    { starId: 'thai_duong', category: 'chinh_tinh' },
                    { starId: 'hoa_ky', category: 'tu_hoa' }
                );
            }
        }
    });
    const oppRes = evaluateWm22Combo03CoNguyetDongLuong(oppKyChart, {
        probeToken: PROBE_TOKEN,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    assert.equal(oppRes.state, 'THANH_CACH');
    assert.equal(oppRes.hoaKyZoneBreakdown.samePalaceTarget, 'NO_MATCH');
    assert.equal(oppRes.hoaKyZoneBreakdown.oppositionOnly, 'MATCH');

    const trineKyChart = perturbChart(estChart, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'thai_duong' && s.starId !== 'hoa_ky');
            if (p.functionId === 'quan_loc') {
                p.stars.push(
                    { starId: 'thai_duong', category: 'chinh_tinh' },
                    { starId: 'hoa_ky', category: 'tu_hoa' }
                );
            }
        }
    });
    const trineRes = evaluateWm22Combo03CoNguyetDongLuong(trineKyChart, {
        probeToken: PROBE_TOKEN,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    assert.equal(trineRes.state, 'THANH_CACH');
    assert.equal(trineRes.hoaKyZoneBreakdown.samePalaceTarget, 'NO_MATCH');
    assert.equal(trineRes.hoaKyZoneBreakdown.trineOnly, 'MATCH');

    // Wrong carrier: Giáp stem expects thai_duong to carry hoa_ky; Mệnh holds thien_co (not thai_duong)
    assert.equal(estRes.hoaKyZoneBreakdown.samePalaceTarget, 'NO_MATCH');
});

test('B03 (WM22-04 / combo_10): Nhật Chiếu Lôi Môn EXT-04 stem upgrader across all 10 stems, sourceStarId=thai_duong scoping, and non-override of breakers', () => {
    const inv = verifyCombo10MaoCoHostInvariant();
    assert.equal(inv.ok, true);
    assert.equal(inv.soleMajorCount, 0);

    const baseDayChart = castChart({ year: 1978, month: 9, day: 12, hour: 12, gender: 1 }); // Mậu Ngọ, Ngọ=12h strict DAY
    const dayRes = evaluateWm22Combo10NhatChieuLoiMon(baseDayChart, { probeToken: PROBE_TOKEN });
    assert.equal(dayRes.state, 'THANH_CACH');
    assert.ok(dayRes.activeUpgraders.includes('UPG_EXT04_STEM_LUC_CAT'));
    assertGovernanceLocks(dayRes);

    // Test all 10 stems on the Mão + Thái Dương + strict DAY + Lục Cát chart
    // Remove solar date `input` on stem-varied synthetic clones so calendar stem vs lunar.canName never conflicts!
    const specUpgraderStems = new Set(['Ất', 'Tân', 'Nhâm', 'Quý', 'Mậu']);
    const w1F142Stems = new Set(['Giáp', 'Ất', 'Canh', 'Tân']);
    const w2164Stems = new Set(['Canh', 'Nhâm']);

    for (let canIdx = 0; canIdx < THIEN_CAN.length; canIdx += 1) {
        const stem = THIEN_CAN[canIdx];
        const stemChart = perturbChart(baseDayChart, (c) => {
            delete c.input;
            c.lunar.canIndex = canIdx;
            c.lunar.canName = stem;
        });
        const res = evaluateWm22Combo10NhatChieuLoiMon(stemChart, {
            probeToken: PROBE_TOKEN,
            birthTimeOverride: { hourBranch: 'Ngọ' },
        });
        assert.equal(
            res.stemUpgraderProfiles.WM22_04_SPEC_AT_TAN_NHAM_QUY_MAU_LUC_CAT,
            specUpgraderStems.has(stem) ? 'MATCH' : 'NO_MATCH',
            `WM22_04_SPEC mismatch on ${stem}`
        );
        assert.equal(
            res.stemUpgraderProfiles.W1_F142_GIAP_AT_CANH_TAN,
            w1F142Stems.has(stem) ? 'MATCH' : 'NO_MATCH',
            `W1_F142 mismatch on ${stem}`
        );
        assert.equal(
            res.stemUpgraderProfiles.W2_164_CANH_NHAM,
            w2164Stems.has(stem) ? 'MATCH' : 'NO_MATCH',
            `W2_164 mismatch on ${stem}`
        );

        if (stem === 'Giáp') {
            assert.equal(res.thaiDuongHoaKyScopedStatus, 'MATCH');
            assert.equal(res.state, 'PHA_CACH_BROKEN');
            assert.ok(res.activeBreakers.includes('BRK_THAI_DUONG_HOA_KY'));
        } else if (stem === 'Canh') {
            // Canh disputes hoa_ky across D-3 profiles (thien_tuong vs thien_dong) -> fail-closed UNRESOLVED without profile
            assert.equal(res.thaiDuongHoaKyScopedStatus, 'UNRESOLVED');
            assert.equal(res.state, 'UNRESOLVED');
        } else {
            assert.equal(res.thaiDuongHoaKyScopedStatus, 'NO_MATCH');
            assert.equal(res.state, 'THANH_CACH');
        }
    }

    // Non-thai_duong Hóa Kỵ in TPTC (Đinh stem -> Cự Môn Hóa Kỵ placed in tai_bach trine) must NOT trigger BRK_THAI_DUONG_HOA_KY
    const dinhNonTdKy = perturbChart(baseDayChart, (c) => {
        delete c.input;
        c.lunar.canIndex = 3;
        c.lunar.canName = 'Đinh';
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'cu_mon');
            if (p.functionId === 'tai_bach') {
                p.stars.push({ starId: 'cu_mon', category: 'chinh_tinh' });
            }
        }
    });
    const nonTdRes = evaluateWm22Combo10NhatChieuLoiMon(dinhNonTdKy, {
        probeToken: PROBE_TOKEN,
        birthTimeOverride: { hourBranch: 'Ngọ' },
    });
    assert.equal(nonTdRes.anyStarHoaKyInTptcStatus, 'MATCH');
    assert.equal(nonTdRes.thaiDuongHoaKyScopedStatus, 'NO_MATCH');
    assert.equal(nonTdRes.nonThaiDuongHoaKyExcluded, true);
    assert.equal(nonTdRes.state, 'THANH_CACH');

    // Upgrader NEVER overrides genuine NIGHT birth breaker (1974-01-02 H20 Quý Sửu)
    const nightBreakerChart = castChart({ year: 1974, month: 1, day: 2, hour: 20, gender: 1 });
    const civilNightRes = evaluateWm22Combo10NhatChieuLoiMon(nightBreakerChart, {
        probeToken: PROBE_TOKEN,
        boundaryPolicy: 'MAO_THAN_CIVIL',
    });
    assert.equal(civilNightRes.upgraderMatchedRaw, true);
    assert.equal(civilNightRes.upgraderOverridesBreaker, false);
    assert.equal(civilNightRes.state, 'PHA_CACH_BROKEN');
    assert.ok(civilNightRes.reasonCodes.includes('STEM_UPGRADER_DOES_NOT_OVERRIDE_GENUINE_BREAKER'));
});

test('B04 (WM22-05 / combo_09): Nguyệt Lãng Thiên Môn enforces sole_major, DN_AGREE_STRICT hour boundaries, uncertain-time fail-closed, and rejects timezone substitution', () => {
    const inv = verifyCombo09HoiSoleMajorInvariant();
    assert.equal(inv.ok, true);

    const estChart = castChart({ year: 1990, month: 11, day: 15, hour: 22, gender: 1 }); // Canh Ngọ, H22=Hợi

    // 1. Under DN_AGREE_STRICT, H22 (Hợi) is DN_BOUNDARY_OPEN -> UNRESOLVED
    const strictH22 = evaluateWm22Combo09NguyetLangThienMon(estChart, { probeToken: PROBE_TOKEN });
    assert.equal(strictH22.state, 'UNRESOLVED');
    assert.ok(strictH22.reasonCodes.includes('DN_BOUNDARY_OPEN'));
    assertGovernanceLocks(strictH22);

    // 2. Under MAO_THAN_CIVIL without pinned tuHoaProfileId, Canh stem flags D3_PROFILE_SENSITIVE_STEM -> UNRESOLVED
    const canhDisputed = evaluateWm22Combo09NguyetLangThienMon(estChart, {
        probeToken: PROBE_TOKEN,
        boundaryPolicy: 'MAO_THAN_CIVIL',
    });
    assert.equal(canhDisputed.state, 'UNRESOLVED');
    assert.ok(canhDisputed.reasonCodes.includes('D3_PROFILE_SENSITIVE_STEM'));

    // 3. Cross-school Canh profile comparison on 1990-11-15 H22 (Mùi trine holds Đà La):
    const canhT1Profiled = evaluateWm22Combo09NguyetLangThienMon(estChart, {
        probeToken: PROBE_TOKEN,
        boundaryPolicy: 'MAO_THAN_CIVIL',
        tuHoaProfileId: 't1-tan-bien-8-23',
    });
    assert.equal(canhT1Profiled.state, 'CUU_GIAI_RESTORED');
    assert.equal(canhT1Profiled.bothKept, true);

    const canhW1Profiled = evaluateWm22Combo09NguyetLangThienMon(estChart, {
        probeToken: PROBE_TOKEN,
        boundaryPolicy: 'MAO_THAN_CIVIL',
        tuHoaProfileId: 'quanshu-ming-w1-ai',
    });
    assert.equal(canhW1Profiled.state, 'PHA_CACH_BROKEN');

    // 3b. Clean unassaulted Hợi NIGHT witness (1976-10-08 H22 Bính Thìn) -> THANH_CACH
    const cleanNightHoi = evaluateWm22Combo09NguyetLangThienMon(
        castChart({ year: 1976, month: 10, day: 8, hour: 22, gender: 1 }),
        { probeToken: PROBE_TOKEN, boundaryPolicy: 'MAO_THAN_CIVIL' }
    );
    assert.equal(cleanNightHoi.state, 'THANH_CACH');

    // 4. Real ENGINE_CAST strict Tý-hour Đinh restoration witness (1977-11-20 H0 Đinh Tị: Tý=strict NIGHT, Thái Âm Hóa Lộc + Địa Không/Kiếp at Hợi)
    const dinhStrictRst = evaluateWm22Combo09NguyetLangThienMon(
        castChart({ year: 1977, month: 11, day: 20, hour: 0, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(dinhStrictRst.state, 'CUU_GIAI_RESTORED');
    assert.equal(dinhStrictRst.bothKept, true);
    assert.ok(dinhStrictRst.activeBreakers.includes('BRK_KHONG_KIEP_KINH_DA_TPTC'));
    assert.ok(dinhStrictRst.rescues.includes('RSC_STEM_TAM_HOA_AT_HOI'));

    // 5. Missing / unknown birth time fails closed
    const unknownHourChart = structuredClone(estChart);
    unknownHourChart.input = { ...unknownHourChart.input, hour: null };
    const unknownRes = evaluateWm22Combo09NguyetLangThienMon(unknownHourChart, { probeToken: PROBE_TOKEN });
    assert.equal(unknownRes.state, 'UNRESOLVED');
    assert.ok(unknownRes.reasonCodes.includes('HOUR_UNKNOWN'));

    // 6. Arbitrary timezone conversion substitution rejected
    const tzRes = evaluateWm22Combo09NguyetLangThienMon(estChart, {
        timezoneOffsetHours: 8,
    });
    assert.equal(tzRes.state, 'UNRESOLVED');
    assert.ok(tzRes.reasonCodes.includes('TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED'));
});

test('B05 (WM22-08 / combo_18 + combo_25): simultaneous formations & opposing evidence without netting or winner selection', () => {
    assert.equal(verifyCombo18NhiHopInvariant().ok, true);

    const c18Witness = evaluateWm22CoexistenceCombo18And25(
        castChart({ year: 1974, month: 1, day: 7, hour: 0, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(c18Witness.formations[0].formationId, 'combo_18');
    assert.equal(c18Witness.formations[0].state, 'THANH_CACH');
    assert.equal(c18Witness.formations[1].formationId, 'combo_25');
    assert.equal(c18Witness.formations[1].state, 'KHONG_THANH_CACH');

    // Real ENGINE_CAST simultaneous coexistence (1970-01-12 H14 Kỷ Dậu: Mệnh Ngọ Lộc Tồn, Nhị Hợp Mùi Thiên Lương Hóa Khoa, Thiên Di Tý Phá Quân)
    const sim = evaluateWm22CoexistenceCombo18And25(
        castChart({ year: 1970, month: 1, day: 12, hour: 14, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(sim.state, 'COEXISTING_FAVORABLE_AND_ADVERSE');
    assert.deepEqual(sim.distinctFormationIds, ['combo_18', 'combo_25']);
    assert.deepEqual(sim.activeFormationIds, ['combo_18', 'combo_25']);
    assert.equal(sim.coexistenceActive, true);
    assert.equal(sim.opposingEvidencePreserved, true);
    assert.equal(sim.bothKept, true);
    assert.equal(sim.netting, false);
    assert.equal(sim.winnerProfileId, null);
    assert.ok(sim.sharedWitnessFacts.some((f) => f.includes('PALACE:menh:STAR:loc_ton')));
    assert.ok(sim.deduplicatedClaims.length < sim.rawClaimsCount);
    const sharedAnchorClaim = sim.deduplicatedClaims.find((c) => c.claimId === 'CLAIM_MENH_LOC_TON_ANCHOR');
    assert.deepEqual(sharedAnchorClaim.sourceFormations, ['combo_18', 'combo_25']);
    assertGovernanceLocks(sim);
});

test('B06 (WM22-10 / Vô Chính Diệu): reconciles FD-02, FD-C63, WF16-02, SP-01 & school borrowing without mutating natal placements', () => {
    const inv = verifyVcdZeroDoubleEmptyInvariant();
    assert.equal(inv.ok, true);
    assert.equal(inv.doubleEmptyCount, 0);
    assert.equal(inv.oppositeTwoMajorCount, 24);

    // 1. Positive VCD witness (1974-01-23 H0: Mệnh Dần VCD + Lộc Tồn, opposite Thân 2 majors)
    const vcdChart = castChart({ year: 1974, month: 1, day: 23, hour: 0, gender: 1 });
    const snapshotBefore = JSON.stringify(vcdChart.palaces);

    const posRes = evaluateWm22VoChinhDieuCanonical(vcdChart, {
        vcdMode: 'MENH_INCLUDES_TAI_QUAN',
    });
    assert.equal(JSON.stringify(vcdChart.palaces), snapshotBefore, 'Natal placements must never be mutated');
    assert.equal(posRes.state, 'THANH_CACH');
    assert.equal(posRes.isVcd, true);
    assert.equal(posRes.oppositePalace.majorStarIds.length, 2);
    assert.equal(posRes.borrowedStarsMutateOccupancy, false);
    assert.equal(posRes.reconciledRepresentations.fd02IntrinsicConditionStatus, 'MATCH');
    assert.equal(posRes.reconciledRepresentations.fdC63Status, 'UNRESOLVED');
    assert.ok(posRes.blockingContracts.includes('D5_NOT_ADOPTED'));
    assert.equal(posRes.reconciledRepresentations.schoolBorrowingComparison.NONE_STRICT.length, 0);
    assert.equal(posRes.reconciledRepresentations.schoolBorrowingComparison.OPPOSITE_PALACE_BORROW.length, 2);
    assert.ok(posRes.reconciledRepresentations.schoolBorrowingComparison.MENH_INCLUDES_TAI_QUAN.length >= 2);
    assertGovernanceLocks(posRes);

    // 2. Tài Bạch / Quan Lộc targetPalaceId scoping
    const taiRes = evaluateWm22VoChinhDieuCanonical(vcdChart, {
        targetPalaceId: 'tai_bach',
        vcdMode: 'OPPOSITE_PALACE_BORROW',
    });
    assert.equal(taiRes.targetPalaceId, 'tai_bach');
    assert.equal(taiRes.borrowedStarsMutateOccupancy, false);

    // 3. SP-01 gated witness (1975-11-14 H8: VCD Mệnh Mùi + Địa Không + Triệt)
    const sp01Chart = castChart({ year: 1975, month: 11, day: 14, hour: 8, gender: 1 });
    const sp01Closed = evaluateWm22VoChinhDieuCanonical(sp01Chart);
    assert.equal(sp01Closed.state, 'UNRESOLVED');
    assert.ok(sp01Closed.reasonCodes.includes('BLOCKED_OPERAND:marker'));
    assert.ok(sp01Closed.blockingContracts.includes('SP01_TUAN_TRIET_SCOPE'));

    const sp01Probe = evaluateWm22VoChinhDieuCanonical(sp01Chart, { probeToken: PROBE_TOKEN });
    assert.equal(sp01Probe.state, 'CUU_GIAI_RESTORED');
    assert.equal(sp01Probe.bothKept, true);

    // 3b. P2 regression: when probeToken is supplied with sp01MarkerActive=false, sp01Eval.status === U MUST stay fail-closed UNRESOLVED
    const d3OnlyNoSp01Token = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: false,
        d7TemporalAdopted: false,
    });
    const sp01StillUnresolvedWithToken = evaluateWm22VoChinhDieuCanonical(sp01Chart, {
        probeToken: d3OnlyNoSp01Token,
    });
    assert.equal(sp01StillUnresolvedWithToken.astPhases.sp01Gate, 'UNRESOLVED');
    assert.equal(sp01StillUnresolvedWithToken.state, 'UNRESOLVED');
    assert.equal(sp01StillUnresolvedWithToken.ok, false);
    assert.ok(sp01StillUnresolvedWithToken.reasonCodes.includes('BLOCKED_OPERAND:marker'));
    assert.ok(sp01StillUnresolvedWithToken.blockingContracts.includes('SP01_TUAN_TRIET_SCOPE'));

    // 4. Incomplete main-star inventory fails closed (never falsely reports VCD)
    const missingMainStarsChart = perturbChart(vcdChart, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'tu_vi' && s.starId !== 'thien_phu');
        }
    });
    const missingMainRes = evaluateWm22VoChinhDieuCanonical(missingMainStarsChart);
    assert.equal(missingMainRes.ok, false);
    assert.equal(missingMainRes.state, 'UNRESOLVED');
    assert.ok(missingMainRes.reasonCodes.includes('MAIN_STAR_INVENTORY_INCOMPLETE'));
});

test('B07 (WF16-05 / combo_41a & combo_41b): separates Tứ Mộ & Ngọ variants with host-scoped Không/Kiếp, zero collision, and 63/63 legacy compatibility', () => {
    const proofs = verifyCombo41MathematicalProofs();
    assert.equal(proofs.ok, true);
    assert.equal(proofs.duongHoaTuMoTotal, 60);
    assert.equal(proofs.axisKhongOrKiepForced, 60);
    assert.equal(proofs.hostCleanWithoutKhongKiep, 30);
    assert.equal(proofs.maKinhSamePalaceCount, 0);
    assert.deepEqual(proofs.kinhNgoStems, ['Bính', 'Mậu']);

    const reviewBAbs = resolve(REPO_ROOT, FROZEN_COMBO41_REVIEW_B_RELATIVE_PATH);
    assert.equal(existsSync(reviewBAbs), true);

    assert.equal(WAVE24_COMBO41_SPLIT_CATALOG.length, 2);
    assert.equal(WAVE24_COMBO41_SPLIT_CATALOG[0].formationKey, 'WF24-41A');
    assert.equal(WAVE24_COMBO41_SPLIT_CATALOG[1].formationKey, 'WF24-41B');
    assert.equal(WAVE24_COMBO41_SPLIT_CATALOG[0].combinationId, 'combo_41a');
    assert.equal(WAVE24_COMBO41_SPLIT_CATALOG[1].combinationId, 'combo_41b');

    // combo_41a positive (1974-01-01 H0 Quý Sửu: Mệnh Sửu + Kình Dương)
    const pos41a = evaluateCombo41SplitFormations(castChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(pos41a.combo_41a.state, 'THANH_CACH');
    assert.equal(pos41a.combo_41b.state, 'KHONG_THANH_CACH');
    assertGovernanceLocks(pos41a);

    // combo_41a Dương Hỏa Tứ Mộ where Không/Kiếp sits on OPPOSITE palace (must NOT break combo_41a!)
    const duongHoaHostClean = perturbChart(castChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }), (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep' && s.starId !== 'hoa_tinh');
            if (p.functionId === 'menh') p.stars.push({ starId: 'hoa_tinh', category: 'phu_tinh' });
            if (p.functionId === 'thien_di') {
                p.stars.push(
                    { starId: 'dia_khong', category: 'phu_tinh' },
                    { starId: 'dia_kiep', category: 'phu_tinh' }
                );
            }
        }
    });
    const dhRes = evaluateCombo41SplitFormations(duongHoaHostClean, { probeToken: PROBE_TOKEN });
    assert.equal(dhRes.combo_41a.state, 'BIEN_CACH');
    assert.deepEqual(dhRes.combo_41a.transformations, ['TRANS_DUONG_HOA_TUMO']);

    // combo_41a host Không/Kiếp breaker (1975-09-10 H10: Mệnh Thìn + Kình Dương + Địa Kiếp)
    const brk41a = evaluateCombo41SplitFormations(castChart({ year: 1975, month: 9, day: 10, hour: 10, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(brk41a.combo_41a.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(brk41a.combo_41a.activeBreakers, ['BRK_COMBO41A_HOST_KHONG_KIEP']);

    // NIT regression: when BOTH host Không/Kiếp AND host Hóa Kỵ hit combo_41a, record BOTH breakers without suppression
    const bothHostBreakers41a = perturbChart(castChart({ year: 1975, month: 9, day: 10, hour: 10, gender: 1 }), (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'thai_am');
            if (p.functionId === 'menh') {
                p.stars.push({ starId: 'thai_am', category: 'chinh_tinh' }); // Ất consensus hoa_ky = thai_am
            }
        }
    });
    const bothBrk41aRes = evaluateCombo41SplitFormations(bothHostBreakers41a, { probeToken: PROBE_TOKEN });
    assert.equal(bothBrk41aRes.combo_41a.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(bothBrk41aRes.combo_41a.activeBreakers, [
        'BRK_COMBO41A_HOST_KHONG_KIEP',
        'BRK_COMBO41A_HOST_HOA_KY',
    ]);

    // combo_41b Ngọ Mã Đầu Đới Tiễn positive (1976-05-12 H22) vs Hóa Kỵ breaker (1976-05-02 H22)
    const pos41b = evaluateCombo41SplitFormations(castChart({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(pos41b.combo_41b.state, 'THANH_CACH');
    assert.equal(pos41b.combo_41b.dongThamTptcAndStemMatched, true);
    assert.equal(pos41b.combo_41a.state, 'KHONG_THANH_CACH');

    const brk41b = evaluateCombo41SplitFormations(castChart({ year: 1976, month: 5, day: 2, hour: 22, gender: 1 }), {
        probeToken: PROBE_TOKEN,
    });
    assert.equal(brk41b.combo_41b.state, 'PHA_CACH_BROKEN');
});

test('B08 (WF16-07 / combo_46): reproduces target-only vs TPTC AST divergence and proves canonical parity across same-palace, trine, opposite, outside-zone & non-cohost', () => {
    const alg = verifyCombo46OppositeTrineAlgebraicTheorem();
    assert.equal(alg.ok, true);
    assert.equal(alg.oppositeImpliesTrineTwin, true);
    assert.equal(alg.daLaAtNgoStems, 0);

    // 1. Same-palace Kình/Đà (1971-02-15 H12: co-host at Tuất, Kình Dương at Tuất)
    const sameRes = evaluateCombo46ParityAudit(castChart({ year: 1971, month: 2, day: 15, hour: 12, gender: 1 }));
    assert.equal(sameRes.kinhDaGeometry, 'SAME_PALACE');
    assert.equal(sameRes.wave16State, 'PHA_CACH');
    assert.equal(sameRes.proceduralMatchesCanonicalTptcAst, true);
    assertGovernanceLocks(sameRes);

    // 2. Trine-only Kình/Đà (1971-08-15 H4: co-host at Ngọ=7, Kình Dương at Tuất=11 trine, Đà La at Thân=9 outside)
    const trineRes = evaluateCombo46ParityAudit(castChart({ year: 1971, month: 8, day: 15, hour: 4, gender: 1 }));
    assert.equal(trineRes.kinhDaGeometry, 'TRINE_ONLY');
    assert.equal(trineRes.astComparison.targetOnlyDivergesFromTptc, true);
    assert.equal(trineRes.astComparison.canonical12PalaceTptc49NodeAst, 'MATCH');
    assert.equal(trineRes.astComparison.legacyTargetOnly49NodeAst, 'NO_MATCH');
    assert.equal(trineRes.wave16State, 'PHA_CACH');
    assert.equal(trineRes.proceduralMatchesCanonicalTptcAst, true);

    // 3a. Real ENGINE_CAST opposite+trine Kình/Đà (1972-05-15 H4 Nhâm Tý: co-host at Ngọ=7, Kình Dương at Tý=1 opposite, Đà La at Tuất=11 trine, 0 in Ngọ)
    const oppEngineRes = evaluateCombo46ParityAudit(castChart({ year: 1972, month: 5, day: 15, hour: 4, gender: 1 }));
    assert.equal(oppEngineRes.kinhDaGeometry, 'OPPOSITE_AND_TRINE');
    assert.equal(oppEngineRes.astComparison.targetOnlyDivergesFromTptc, true);
    assert.equal(oppEngineRes.wave16State, 'PHA_CACH');
    assert.equal(oppEngineRes.proceduralMatchesCanonicalTptcAst, true);

    // 3b. Controlled pure-opposite Kình Dương (co-host at Ngọ=7, Kình Dương at Tý=1 opposite only, Đà La moved outside TPTC)
    const pureOppChart = perturbChart(castChart({ year: 1972, month: 5, day: 15, hour: 4, gender: 1 }), (c) => {
        const suuPalace = c.palaces.find((p) => Number(p.branchId) === 2);
        for (const p of c.palaces) {
            if (Number(p.branchId) === 11) {
                const da = p.stars.filter((s) => s.starId === 'da_la');
                p.stars = p.stars.filter((s) => s.starId !== 'da_la');
                suuPalace.stars.push(...da);
            }
        }
    });
    const pureOppRes = evaluateCombo46ParityAudit(pureOppChart);
    assert.equal(pureOppRes.kinhDaGeometry, 'OPPOSITE_ONLY');
    assert.equal(pureOppRes.astComparison.targetOnlyDivergesFromTptc, true);
    assert.equal(pureOppRes.wave16State, 'PHA_CACH');
    assert.equal(pureOppRes.proceduralMatchesCanonicalTptcAst, true);

    // 4. Outside-TPTC Kình/Đà (1970-01-05 H12: co-host at Tuất=11, Đà La at Tị=6, Kình Dương at Mùi=8)
    const outsideRes = evaluateCombo46ParityAudit(castChart({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 }));
    assert.equal(outsideRes.kinhDaGeometry, 'OUTSIDE_TPTC');
    assert.equal(outsideRes.wave16State, 'DAC_CACH');
    assert.equal(outsideRes.proceduralMatchesCanonicalTptcAst, true);

    // 5. Non-cohost negative control (1974-01-01 H0)
    const noCohostRes = evaluateCombo46ParityAudit(castChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }));
    assert.equal(noCohostRes.kinhDaGeometry, 'NO_COHOST');
    assert.equal(noCohostRes.wave16State, 'KHONG_THANH_CACH');
    assert.equal(noCohostRes.proceduralMatchesCanonicalTptcAst, true);
});

// ============================================================================
// Workstream C (C01-C08): Duplicates, Missing Structures, Catalog Cleanup & Audit
// ============================================================================

test('C01 (WM22-03 / combo_13 & 14): reconciles TRANS_02, WF12-04/05, and sole_major(tham_lang) Thìn/Tuất vs Sửu/Mùi', () => {
    assert.equal(verifyCombo13And14ThinTuatSoleInvariant().ok, true);

    const transRes = evaluateWm22HoaLinhThamCanonical(castChart({ year: 1979, month: 11, day: 3, hour: 0, gender: 1 }));
    assert.equal(transRes.state, 'BIEN_CACH');
    assert.equal(transRes.starSystemSeatType, 'SOLE_MAJOR_THAM_LANG_SYS_29');
    assert.equal(transRes.duplicateProceduralPathEliminated, true);
    assertGovernanceLocks(transRes);

    const brkRes = evaluateWm22HoaLinhThamCanonical(castChart({ year: 1975, month: 9, day: 28, hour: 22, gender: 1 }));
    assert.equal(brkRes.state, 'PHA_CACH_BROKEN');
    assert.ok(brkRes.activeBreakers.includes('BRK_W1_F105_KINH_DA_KHONG_KIEP_REVERSION'));
});

test('C02 (WM22-07 / combo_22): directed EXT-07 (-1/+1) geometry with Tý/Hợi wrap-around & negative controls', () => {
    const inv = verifyCombo22PhuRingWrapAroundInvariant();
    assert.equal(inv.ok, true);
    assert.equal(inv.wrapAroundTyVerified, true);
    assert.equal(inv.wrapAroundHoiVerified, true);

    const estRes = evaluateWm22Combo22ThienTuongFlankCanonical(
        castChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(estRes.state, 'THANH_CACH');
    assert.equal(estRes.directedOffsets.permanentCuMonMinus1ThienLuongPlus1, true);
    assertGovernanceLocks(estRes);

    // Real ENGINE_CAST wrap-around chart at branch 1 (Tý: -1 -> 12 Hợi, +1 -> 2 Sửu): 1971-06-15 H12
    const wrapTyRes = evaluateWm22Combo22ThienTuongFlankCanonical(
        castChart({ year: 1971, month: 6, day: 15, hour: 12, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(wrapTyRes.directedOffsets.menhBranchId, 1);
    assert.equal(wrapTyRes.directedOffsets.minus1BranchId, 12);
    assert.equal(wrapTyRes.directedOffsets.plus1BranchId, 2);
    assert.equal(wrapTyRes.directedOffsets.wrapAroundBoundaryActive, true);
    assert.equal(wrapTyRes.directedOffsets.permanentCuMonMinus1ThienLuongPlus1, true);
    assert.equal(wrapTyRes.state, 'THANH_CACH');

    // Negative control: non-Thiên-Tướng Mệnh -> KHONG_THANH_CACH
    const negRes = evaluateWm22Combo22ThienTuongFlankCanonical(
        castChart({ year: 1977, month: 1, day: 17, hour: 8, gender: 1 }),
        { probeToken: PROBE_TOKEN }
    );
    assert.equal(negRes.state, 'KHONG_THANH_CACH');
});

test('C03 (WM22-09 / combo_11 vs combo_04): distinguishes Thất Sát Triều Đẩu from Sát Phá Tham and preserves RST_01 containment', () => {
    const inv = verifyTuongSatZeroOverlapInvariant();
    assert.equal(inv.ok, true);
    assert.equal(inv.coTptcCount, 0);

    // 1. Thất Sát Triều Đẩu establishment (1974-01-07 H22)
    const c11Est = evaluateWm22ThatSatVsSatPhaThamCanonical(castChart({ year: 1974, month: 1, day: 7, hour: 22, gender: 1 }));
    assert.equal(c11Est.doctrinesCollapsed, false);
    assert.equal(c11Est.combo_11_that_sat_trieu_dau.state, 'THANH_CACH');
    assertGovernanceLocks(c11Est);

    // 2. RST_01 Tử Vi + Lộc Tồn containment (1980-03-12 H12: Thất Sát + Lộc Tồn + Hỏa Tinh at Thân, Tử Vi at Thìn trine)
    const c11Rst = evaluateWm22ThatSatVsSatPhaThamCanonical(castChart({ year: 1980, month: 3, day: 12, hour: 12, gender: 1 }));
    assert.equal(c11Rst.combo_11_that_sat_trieu_dau.state, 'CUU_GIAI_RESTORED');
    assert.equal(c11Rst.combo_11_that_sat_trieu_dau.bothKept, true);
    assert.ok(c11Rst.combo_11_that_sat_trieu_dau.activeBreakers.length > 0);
    assert.ok(c11Rst.combo_11_that_sat_trieu_dau.rescues.includes('RSC_RST01_TU_VI_LOC_TON_CONTAINMENT'));

    // 3. Sát Phá Tham without Thất Sát Triều Đẩu (1979-11-03 H0: Tham Lang at Mệnh Tuất -> combo_04 triad applies, combo_11 is KHONG_THANH_CACH!)
    const sptOnly = evaluateWm22ThatSatVsSatPhaThamCanonical(castChart({ year: 1979, month: 11, day: 3, hour: 0, gender: 1 }));
    assert.equal(sptOnly.doctrinesDistinctOnChart, true);
    assert.equal(sptOnly.combo_11_that_sat_trieu_dau.state, 'KHONG_THANH_CACH');
    assert.equal(sptOnly.combo_04_sat_pha_tham.triadPresentInMenhTptc, true);
});

test('C04 (WM22-11 / menh_than_phuc_di_ext): EXT-01 than + EXT-09 palace_co_residence & 0/518,400 Tả Phù/Thân TPTC impossibility', () => {
    const inv = verifyTaPhuThanImpossibleConjunction();
    assert.equal(inv.ok, true);
    assert.equal(inv.totalChartsChecked, 518400);
    assert.equal(inv.taPhuInThanTptcWhenRestrictedCount, 0);

    const phucRes = evaluateWm22MenhThanPhucDiExt(castChart({ year: 1974, month: 3, day: 26, hour: 2, gender: 1 }));
    assert.equal(phucRes.state, 'THANH_CACH');
    assert.equal(phucRes.thanCoResidenceByPalace.phuc_duc, true);
    assert.equal(phucRes.taPhuInThanTptc, false);
    assertGovernanceLocks(phucRes);

    // Thân at Thiên Di with target Sát breaker AND Xương/Khúc + Khôi/Việt mitigation -> CUU_GIAI_RESTORED (bothKept: true)
    const diMitAndBrkChart = perturbChart(castChart({ year: 1974, month: 3, day: 26, hour: 6, gender: 1 }), (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'dia_kiep');
            if (p.isThan === true) {
                p.stars.push({ starId: 'dia_kiep', category: 'phu_tinh' });
            }
        }
    });
    const diCoexist = evaluateWm22MenhThanPhucDiExt(diMitAndBrkChart);
    assert.equal(diCoexist.state, 'CUU_GIAI_RESTORED');
    assert.equal(diCoexist.bothKept, true);
    assert.equal(diCoexist.taPhuInThanTptc, false);
});

test('C05 (WM22-12) & C06 (combo_21): enforce D-7 temporal fail-closed gates and zero adverse-event predictions', () => {
    // C05: real ENGINE_CAST chart 1976-02-05 H16 (combo_41b THANH_CACH AND Đồng+Âm co-host at Tý + male gender)
    const c05Chart = castChart({ year: 1976, month: 2, day: 5, hour: 16, gender: 1 });
    const c05Default = evaluateWm22Combo41bTemporalCoexistence(c05Chart, { probeToken: PROBE_TOKEN });
    assert.equal(c05Default.state, 'UNRESOLVED');
    assert.equal(c05Default.natalCombo41b.state, 'THANH_CACH');
    assert.equal(c05Default.coexistingNatalFacts.natalPrerequisitesMet, true);
    assert.equal(c05Default.temporalOverlayEvaluation.fullCoexistenceTreeStatus, 'UNRESOLVED');
    assert.ok(c05Default.reasonCodes.includes('D7_NOT_ADOPTED'));
    assert.ok(c05Default.reasonCodes.includes('BLOCKED_OPERAND:temporal_limit'));
    assert.equal(c05Default.temporalOverlayEvaluation.datedEventPredictionEmitted, false);
    assertGovernanceLocks(c05Default);

    // Even with PROBE_TOKEN_WITH_D7, unencoded condition/sequence stays UNRESOLVED (BLOCKED_OPERAND:temporal_limit)
    const c05ProbeD7 = evaluateWm22Combo41bTemporalCoexistence(c05Chart, { probeToken: PROBE_TOKEN_WITH_D7 });
    assert.equal(c05ProbeD7.state, 'UNRESOLVED');
    assert.ok(c05ProbeD7.reasonCodes.includes('BLOCKED_OPERAND:temporal_limit'));

    // C06: combo_21 consumption
    const c06Chart = castChart({ year: 1975, month: 9, day: 28, hour: 22, gender: 1 }); // Mệnh at Tuất
    const c06Def = evaluateWave24Combo21Consumption(c06Chart);
    assert.equal(c06Def.state, 'UNRESOLVED');
    assert.equal(c06Def.prototypeState, 'UNRESOLVED');
    assert.ok(c06Def.reasonCodes.includes('D7_NOT_ADOPTED'));
    assert.equal(c06Def.adverseEventInterpretationEmitted, false);
    assert.equal(c06Def.definitePersonalPredictionAllowed, false);
    assertGovernanceLocks(c06Def);

    const c06Sim = evaluateWave24Combo21Consumption(c06Chart, {
        temporalSimulationMode: 'TEST_ONLY_D7_SIMULATION',
    });
    assert.equal(c06Sim.state, 'UNRESOLVED');
    assert.ok(c06Sim.reasonCodes.includes('SOURCE_AND_TEMPORAL_EVIDENCE_UNRESOLVED'));
    assert.equal(c06Sim.adverseEventInterpretationEmitted, false);
});

test('C07-C08: 11 implemented + 4 deprecated, non-inflated 63/63 partition, deterministic Wave 24 audit --check, hostile/calendar fail-closed, and public isolation', () => {
    const sampleChart = castChart({ year: 1988, month: 6, day: 15, hour: 10, gender: 1 });

    // 1. 63/63 partition & zero alias inflation
    const disp = verifyTrungChau63CatalogDisposition();
    assert.equal(disp.ok, true);
    assert.equal(disp.formula, '36 + 12 + 10 + 1 + 4 = 63 / 63');
    assert.equal(TRUNG_CHAU_63_CATALOG_DISPOSITION.entries.length, 63);
    assert.equal(EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalUniqueModeledCount, 58);

    const ext22 = evaluateAllPrivateExtendedFormations(sampleChart);
    assert.equal(ext22.ok, true);
    assert.equal(ext22.entries.length, 22);
    assert.equal(ext22.wave24SplitSubFormations.countsTowardCanonical63, false);

    const combined = evaluatePrivateExtendedAndWave24Formations(sampleChart);
    assert.equal(combined.ok, true);
    assert.equal(combined.countsInflatedByAliases, false);

    const c07 = verifyWave24Implemented11AndDeprecated4(sampleChart);
    assert.equal(c07.ok, true);

    // 2. Deterministic Wave 24 audit artifact byte-for-byte parity
    assert.equal(existsSync(WAVE24_AUDIT_ARTIFACT_PATH), true);
    const rawDisk = readFileSync(WAVE24_AUDIT_ARTIFACT_PATH, 'utf8');
    assert.equal(rawDisk.includes('\r'), false, 'Artifact must be LF-only');
    const built = buildWave24FormationsReconciliationArtifact();
    assert.equal(built.schema, WAVE24_AUDIT_SCHEMA);
    assert.equal(built.allChecksPassed, true);
    assert.equal(rawDisk, `${JSON.stringify(built, null, 2)}\n`);
    assert.deepEqual(collectForbiddenEvaluativeKeys(built), []);
    assert.deepEqual(datedEventProblems(built), []);

    // 3. Adversarial anti-spoofing, Proxy/getter rejection, extra-arg rejection, and calendar uncertainty fail-closed
    for (const spoofKey of ['authorized', 'd2Adopted', 'd7Adopted', 'publicExposure', 'interpretationAllowed', 'winnerProfileId', 'score']) {
        const spoofedChart = { ...sampleChart, [spoofKey]: true };
        const r = evaluateAllWave24ReconciledFormations(spoofedChart);
        assert.equal(r.ok, false, `Failed to reject spoof key ${spoofKey}`);
        assert.ok(r.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));
    }

    const forgedTokenRes = evaluateWm22Combo01TuPhu(sampleChart, { probeToken: { mode: 'INERT_SPEC_PROBE' } });
    assert.equal(forgedTokenRes.ok, false);
    assert.ok(forgedTokenRes.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const extraArgRes = evaluateWm22Combo01TuPhu(sampleChart, {}, { bypass: true });
    assert.equal(extraArgRes.ok, false);
    assert.ok(extraArgRes.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'));

    const proxyRes = evaluateAllWave24ReconciledFormations(new Proxy(sampleChart, {}));
    assert.equal(proxyRes.ok, false);

    // P1 regression: hostile Proxy / throwing getter on options.conventionAssignment fails closed with INVALID_OPTIONS and trapCount === 0
    let trapCount = 0;
    const hostileConventionProxy = new Proxy(
        {},
        {
            get() {
                trapCount += 1;
                throw new Error('hostile Proxy get trap should never execute');
            },
            ownKeys() {
                trapCount += 1;
                throw new Error('hostile Proxy ownKeys trap should never execute');
            },
            getPrototypeOf() {
                trapCount += 1;
                throw new Error('hostile Proxy getPrototypeOf trap should never execute');
            },
            getOwnPropertyDescriptor() {
                trapCount += 1;
                throw new Error('hostile Proxy descriptor trap should never execute');
            },
        }
    );
    const hostileProxyB02 = evaluateWm22Combo03CoNguyetDongLuong(sampleChart, {
        conventionAssignment: hostileConventionProxy,
    });
    assert.equal(hostileProxyB02.ok, false);
    assert.equal(hostileProxyB02.state, 'UNRESOLVED');
    assert.ok(hostileProxyB02.reasonCodes.includes('INVALID_OPTIONS'));
    assert.equal(trapCount, 0);

    const hostileProxyAll = evaluateAllWave24ReconciledFormations(sampleChart, {
        conventionAssignment: hostileConventionProxy,
    });
    assert.equal(hostileProxyAll.ok, false);
    assert.ok(hostileProxyAll.reasonCodes.includes('INVALID_OPTIONS'));
    assert.equal(trapCount, 0);

    let getterCount = 0;
    const hostileGetterConvention = {};
    Object.defineProperty(hostileGetterConvention, 'CONV-HOI-HOP-ZONE', {
        enumerable: true,
        get() {
            getterCount += 1;
            throw new Error('hostile getter should never execute');
        },
    });
    const hostileGetterB02 = evaluateWm22Combo03CoNguyetDongLuong(sampleChart, {
        conventionAssignment: hostileGetterConvention,
    });
    assert.equal(hostileGetterB02.ok, false);
    assert.equal(hostileGetterB02.state, 'UNRESOLVED');
    assert.ok(hostileGetterB02.reasonCodes.includes('INVALID_OPTIONS'));
    assert.equal(getterCount, 0);

    const nestedHostileConvention = { 'CONV-HOI-HOP-ZONE': hostileConventionProxy };
    const nestedHostileB02 = evaluateWm22Combo03CoNguyetDongLuong(sampleChart, {
        conventionAssignment: nestedHostileConvention,
    });
    assert.equal(nestedHostileB02.ok, false);
    assert.ok(nestedHostileB02.reasonCodes.includes('INVALID_OPTIONS'));
    assert.equal(trapCount, 0);

    const monthUncertainChart = { ...sampleChart, input: { year: 1967, month: 7, day: 7, hour: 12, gender: 1 } };
    const monthUncRes = evaluateAllWave24ReconciledFormations(monthUncertainChart);
    assert.equal(monthUncRes.ok, false);
    assert.ok(monthUncRes.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'));

    const yearUncertainChart = { ...sampleChart, input: { year: 2117, month: 2, day: 1, hour: 12, gender: 1 } };
    const yearUncRes = evaluateAllWave24ReconciledFormations(yearUncertainChart);
    assert.equal(yearUncRes.ok, false);
    assert.ok(yearUncRes.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    // 4. Static public-to-private isolation
    const iso = verifyPublicToPrivateIsolationBoolean(REPO_ROOT);
    assert.equal(iso.passed, true);
    assert.equal(iso.backendViolationCount, 0);
    assert.equal(iso.frontendViolationCount, 0);
});
