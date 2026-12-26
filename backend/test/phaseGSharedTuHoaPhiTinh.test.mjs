import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
    L10_EXTENDED_CONSENSUS_PROFILE_ID,
    NHAT_LUC_1_6_MAP,
    TOPOLOGY_ONLY_BINDING,
    buildSharedPhiTinhTopologyGraph,
    evaluateNatalTuHoaAndSongLoc,
    evaluateSharedLaiNhanStructural,
    evaluateSharedTuHoaPhiTinh,
    getGeneralTuHoaLibraryProfiles,
    inspectSharedTuHoaConsensusMatrix,
} from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { NHAT_LUC_CONG_TONG_RELATIONS } from '../private/phiTinh/palaceStemsAndLaiNhan.js';

const AUTHORITY = loadPublishedDomainAuthority();

// Multi-stem real ENGINE_CAST witnesses with positive Lộc Tùy Kỵ Tẩu coLandings (>= 3 distinct birth-year stems!)
const MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES = Object.freeze([
    { label: 'Canh_1970', stem: 'Canh', input: { year: 1970, month: 2, day: 15, hour: 0, gender: 1 } },
    { label: 'Tan_1971', stem: 'Tân', input: { year: 1971, month: 2, day: 15, hour: 12, gender: 1 } },
    { label: 'Nham_1972', stem: 'Nhâm', input: { year: 1972, month: 2, day: 15, hour: 6, gender: 1 } },
    { label: 'Quy_1973', stem: 'Quý', input: { year: 1973, month: 2, day: 15, hour: 18, gender: 1 } },
    { label: 'Giap_1974', stem: 'Giáp', input: { year: 1974, month: 2, day: 15, hour: 18, gender: 1 } },
    { label: 'At_1975', stem: 'Ất', input: { year: 1975, month: 2, day: 15, hour: 12, gender: 1 } },
]);

test('Phase G fail-closed authority gate: rejects missing, null, forged, and simulated authority across all entrypoints', () => {
    const sampleBirth = MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES[4].input;
    const forged = { mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false, decisions: [DK.OD_D3_TUHOA_AB] };
    const simulated = createSimulatedAdoption([DK.OD_D3_TUHOA_AB]);

    for (const badAuth of [undefined, null, {}, forged, simulated]) {
        for (const res of [
            getGeneralTuHoaLibraryProfiles({ authority: badAuth }),
            inspectSharedTuHoaConsensusMatrix({ authority: badAuth }),
            evaluateNatalTuHoaAndSongLoc(sampleBirth, { authority: badAuth }),
            buildSharedPhiTinhTopologyGraph(sampleBirth, { authority: badAuth }),
            evaluateSharedLaiNhanStructural(sampleBirth, { authority: badAuth }),
            evaluateSharedTuHoaPhiTinh(sampleBirth, { authority: badAuth }),
        ]) {
            assert.equal(res.ok, false);
            assert.equal(res.status, 'UNRESOLVED_AUTHORITY');
            assert.equal(res.reasonCode, 'UNRESOLVED_AUTHORITY');
        }
    }
});

test('Phase G1 general star-library profiles: 4 J2:520-555 non-evaluative profiles disclosing anomalies and han quotes', () => {
    const lib = getGeneralTuHoaLibraryProfiles({ authority: AUTHORITY });
    assert.equal(lib.ok, true);
    assert.equal(lib.profileCount, 4);
    assert.equal(lib.sourceAuthentication, 'UNRESOLVED');
    assert.equal(lib.rights, 'UNRESOLVED');
    assert.equal(lib.publication, 'WITHHELD');
    assert.equal(lib.editorialRelease, 'WITHHELD');

    const ids = lib.profiles.map((p) => p.starId);
    assert.deepEqual(ids, ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);

    for (const p of lib.profiles) {
        assert.equal(p.evaluationMode, 'NON_EVALUATIVE_GENERAL_STAR_LIBRARY');
        assert.equal(p.contextualRuleExecutionAllowed, false);
        assert.equal(p.temporalRuleExecutionAllowed, false);
        assert.equal(p.deterministicPredictionsAllowed, false);
        assert.equal(p.sourceAuthentication, 'UNRESOLVED');
        assert.equal(p.rights, 'UNRESOLVED');
        assert.ok(p.disclosedTemporalQuotes.length >= 1, `${p.starId} must disclose non-executed han quotes`);
    }

    const ky = lib.profiles.find((p) => p.starId === 'hoa_ky');
    const anomBlob = ky.disclosedTextualAnomalies.join(' ');
    assert.match(anomBlob, /天同在戌化忌/);
    assert.match(anomBlob, /巨門在辰化忌/);
});

test('Phase G1 consensus matrix: 36/40 B3-unanimous, 4 B3 disputed + 2 extended splits + 19/40 Kham Thien UNRESOLVED_OR_GATED, that_sat === 0', () => {
    const m = inspectSharedTuHoaConsensusMatrix({ authority: AUTHORITY });
    assert.equal(m.ok, true);
    assert.equal(m.counts.totalStemSlots, 40);
    assert.equal(m.counts.b3UnanimousStemSlots, 36);
    assert.equal(m.counts.b3DisputedStemSlots, 4);
    assert.equal(m.counts.extendedSecondaryDisputedSlots, 2);
    assert.equal(m.counts.khamThienAttestedSlots, 21);
    assert.equal(m.counts.khamThienUnresolvedSlots, 19);
    assert.equal(m.counts.totalCarrierEntries, 43);
    assert.equal(m.counts.b3UnanimousCarrierEntries, 33);
    assert.equal(m.counts.b3DisputedOnlyCarrierEntries, 7);
    assert.equal(m.counts.mixedCarrierEntries, 3);
    assert.equal(m.counts.thatSatEntries, 0);

    const slotByKey = new Map(m.stemSlots.map((s) => [`${s.stemName}:${s.slot}`, s]));
    // 4 B3 disputed slots strictly UNRESOLVED_OR_GATED
    for (const key of ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']) {
        assert.equal(slotByKey.get(key).b3Unanimous, false, key);
        assert.equal(slotByKey.get(key).natalEvaluationStatus, 'UNRESOLVED_OR_GATED', key);
    }
    // 2 extended secondary splits strictly UNRESOLVED_OR_GATED
    for (const key of ['Mậu:hoa_khoa', 'Quý:hoa_khoa']) {
        assert.equal(slotByKey.get(key).extendedSecondaryDisputed, true, key);
        assert.equal(slotByKey.get(key).natalEvaluationStatus, 'UNRESOLVED_OR_GATED', key);
    }
    // Zero-verse entries stay UNRESOLVED_OR_GATED; no bare table w1_juan3_K.txt:51-58 or falsified w1_gusui_F.txt:68
    for (const entry of m.carrierEntries) {
        if (entry.directVerseCount === 0) {
            assert.equal(entry.status, 'UNRESOLVED_OR_GATED', `${entry.entryId} zero-verse must stay UNRESOLVED_OR_GATED`);
        }
        for (const loc of entry.directW1J2Locators) {
            assert.equal(loc.includes('w1_gusui_F.txt:68'), false, 'falsified F:68 must never be cited');
            assert.equal(/w1_juan3_K\.txt:5[1-8]\b/.test(loc), false, 'bare table K:51-58 must not be cited as verse');
        }
    }
});

test('Phase G1 natal-only L-10 enforcement: non-natal layers strictly WITHHELD; natal static Song Loc works on real charts', () => {
    const sampleBirth = { year: 1974, month: 2, day: 15, hour: 18, gender: 1 }; // Giáp stem

    for (const nonNatal of ['DECADE', 'DAI_HAN', 'DAI_VAN', 'ANNUAL', 'LUU_NIEN', 'TIEU_HAN', 'NGUYET_HAN', 'PHI_HOA']) {
        const r1 = evaluateNatalTuHoaAndSongLoc(sampleBirth, { authority: AUTHORITY, timing: nonNatal });
        assert.equal(r1.ok, false, nonNatal);
        assert.equal(r1.status, 'WITHHELD', nonNatal);
        assert.equal(r1.reasonCode, 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10', nonNatal);

        const r2 = evaluateSharedTuHoaPhiTinh(sampleBirth, { authority: AUTHORITY, timing: nonNatal });
        assert.equal(r2.ok, false, nonNatal);
        assert.equal(r2.status, 'WITHHELD', nonNatal);
    }

    // F6 regression: BOTH timing and layer must be checked independently (timing:'NATAL' must NOT mask layer:'DAI_HAN'!)
    for (const badOpts of [
        { authority: AUTHORITY, timing: 'NATAL', layer: 'DAI_HAN' },
        { authority: AUTHORITY, timing: 'DAI_VAN', layer: 'NATAL' },
        { authority: AUTHORITY, layer: 'LUU_NIEN' },
    ]) {
        const r1 = evaluateNatalTuHoaAndSongLoc(sampleBirth, badOpts);
        assert.equal(r1.ok, false);
        assert.equal(r1.status, 'WITHHELD');
        assert.equal(r1.reasonCode, 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10');

        const r2 = evaluateSharedTuHoaPhiTinh(sampleBirth, badOpts);
        assert.equal(r2.ok, false);
        assert.equal(r2.status, 'WITHHELD');
        assert.equal(r2.reasonCode, 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10');

        const r3 = buildSharedPhiTinhTopologyGraph(sampleBirth, badOpts);
        assert.equal(r3.ok, false);
        assert.equal(r3.status, 'WITHHELD');
        assert.equal(r3.reasonCode, 'NON_NATAL_PHI_TINH_WITHHELD_UNDER_L10');
    }

    // Check real charts across multiple stems for natal static Song Lộc (WN-04) & disputed stem fail-closed
    const songLocHits = [];
    for (const w of MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES) {
        const res = evaluateNatalTuHoaAndSongLoc(w.input, { authority: AUTHORITY, timing: 'NATAL' });
        assert.equal(res.ok, true, w.label);
        assert.equal(res.timing, 'NATAL');
        assert.equal(res.nonNatalMultiPlateStatus, 'WITHHELD');
        assert.equal(res.natalStaticSongLoc.wnRef, 'WN-04');
        assert.equal(res.natalStaticSongLoc.status, 'RESOLVED');
        assert.equal(res.natalStaticSongLoc.netting, false);
        assert.equal(res.natalStaticSongLoc.bothKept, true);
        if (res.natalStaticSongLoc.songLocTrungPhungMatched || res.natalStaticSongLoc.minhLocAmLocMatched) {
            songLocHits.push(w.stem);
        }
        if (w.stem === 'Canh') {
            const khoa = res.natalSlots.find((s) => s.hoaSlot === 'hoa_khoa');
            const ky = res.natalSlots.find((s) => s.hoaSlot === 'hoa_ky');
            assert.equal(khoa.slotStatus, 'UNRESOLVED_OR_GATED');
            assert.equal(ky.slotStatus, 'UNRESOLVED_OR_GATED');
        }
    }
    assert.ok(songLocHits.length >= 1, 'Expected at least 1 real chart hitting natal static Song Loc');
});

test('Phase G2 topology-only Phi Tinh graph: 12 nodes / 48 edges, TOPOLOGY_ONLY_NO_SEMANTIC_RULE, >= 3 multi-stem Loc Tuy Ky Tau coLandings witnesses', () => {
    const positiveStems = new Set();

    for (const w of MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES) {
        const g = buildSharedPhiTinhTopologyGraph(w.input, {
            authority: AUTHORITY,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            timing: 'NATAL',
        });
        assert.equal(g.ok, true, w.label);
        assert.equal(g.tuHoaProfileId, 'RUNTIME_ENGINE');
        assert.equal(g.semanticRuleBinding, TOPOLOGY_ONLY_BINDING);
        assert.equal(g.topologyOnly, true);
        assert.equal(g.semanticProseAuthorized, false);
        assert.equal(g.nodeCount, 12);
        assert.equal(g.edgeCount, 48);
        assert.equal(g.resolvedEdgeCount, 48);
        assert.equal(g.unresolvedEdgeCount, 0);
        assert.equal(g.patterns.detectorCount, 8);
        assert.equal(g.patterns.semanticRuleBinding, TOPOLOGY_ONLY_BINDING);
        assert.equal(g.patterns.topologyOnly, true);
        assert.equal(g.patterns.semanticProseAuthorized, false);
        assert.equal(g.patterns.songLocStaticPointer.dynamicMultiPlateStatus, 'WITHHELD');

        for (const e of g.edges) {
            assert.equal(e.semanticRuleBinding, TOPOLOGY_ONLY_BINDING);
            assert.equal(e.topologyOnly, true);
            assert.equal(e.semanticProseAuthorized, false);
        }

        assert.ok(g.patterns.locTuyKyTau.coLandingCount >= 1, `${w.label} (${w.stem}) must exhibit positive Loc Tuy Ky Tau coLanding`);
        positiveStems.add(w.stem);
    }

    assert.ok(positiveStems.size >= 3, `Expected >= 3 distinct stems with positive coLandings, got ${positiveStems.size}`);

    // Khâm Thiên strict partial profile must preserve UNRESOLVED_OR_GATED edges rather than filling them!
    const ktGraph = buildSharedPhiTinhTopologyGraph(MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES[0].input, {
        authority: AUTHORITY,
        tuHoaProfileId: 'bac-phai-kham-thien-attested-partial',
    });
    assert.equal(ktGraph.ok, true);
    assert.equal(ktGraph.edgeCount, 48);
    assert.ok(ktGraph.unresolvedEdgeCount >= 19, 'Kham Thien partial graph must keep all 19+ unattested edges UNRESOLVED_OR_GATED');
});

test('Phase G3 school-isolated Lai Nhan Cung: strict Bac Phai marker only, 0 projection onto Nam Phai / Trung Chau, 0 Ty/Suu hits', () => {
    for (const w of MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES) {
        const ln = evaluateSharedLaiNhanStructural(w.input, { authority: AUTHORITY, schoolView: 'bac_phai_kham_thien' });
        assert.equal(ln.ok, true, w.label);
        assert.equal(ln.schoolsMerged, false);
        assert.equal(ln.semanticProseAuthorized, false);

        // Nam Phái & Trung Châu strictly ABSENT, zero projection!
        assert.equal(ln.schools.nam_phai_toan_thu.applicability, 'ABSENT_NOT_USED');
        assert.equal(ln.schools.nam_phai_toan_thu.laiNhanProjected, false);
        assert.equal(ln.schools.nam_phai_toan_thu.laiNhanPalaceId, null);
        assert.equal(ln.schools.nam_phai_toan_thu.laiNhanBranchId, null);

        assert.equal(ln.schools.trung_chau_three_plate.applicability, 'ABSENT_REPLACED_BY_THREE_PLATE');
        assert.equal(ln.schools.trung_chau_three_plate.laiNhanProjected, false);
        assert.equal(ln.schools.trung_chau_three_plate.laiNhanPalaceId, null);
        assert.equal(ln.schools.trung_chau_three_plate.laiNhanBranchId, null);

        // Bắc Phái Khâm Thiên structural marker strictly in Dần..Hợi (3..12), never Tý (1) or Sửu (2)
        const bp = ln.schools.bac_phai_kham_thien;
        assert.equal(bp.laiNhanProjected, true);
        assert.equal(bp.semanticProseAuthorized, false);
        assert.ok(bp.laiNhanBranchId >= 3 && bp.laiNhanBranchId <= 12, `${w.label} Lai Nhan must be in 3..12`);
        assert.ok(typeof bp.laiNhanPalaceId === 'string' && bp.laiNhanPalaceId.length > 0);
        assert.ok(typeof bp.nhatLuc16Partner.functionId === 'string');
        assert.ok(typeof bp.khiSoVi19Partner.functionId === 'string');
        assert.equal(bp.theDungStructuralTag.semanticProseAuthorized, false);
        assert.equal(bp.theDungStructuralTag.theOriginPalaceId, bp.laiNhanPalaceId);

        // Requesting Nam Phái view returns ABSENT_NOT_USED active projection
        const namView = evaluateSharedLaiNhanStructural(w.input, { authority: AUTHORITY, schoolView: 'nam_phai_toan_thu' });
        assert.equal(namView.activeSchoolProjection.applicability, 'ABSENT_NOT_USED');
        assert.equal(namView.activeSchoolProjection.laiNhanProjected, false);
    }
});

test('Phase G F1 directed 1-6 Nhat Luc Cong Tong parity across all 12 palaces (NOT symmetric involution)', () => {
    const expectedDirected12 = {
        menh: 'tat_ach',
        phu_mau: 'tai_bach',
        phuc_duc: 'tu_tuc',
        dien_trach: 'phu_the',
        quan_loc: 'huynh_de',
        no_boc: 'menh',
        thien_di: 'phu_mau',
        tat_ach: 'phuc_duc',
        tai_bach: 'dien_trach',
        tu_tuc: 'quan_loc',
        phu_the: 'no_boc',
        huynh_de: 'thien_di',
    };
    assert.deepEqual(NHAT_LUC_1_6_MAP, expectedDirected12);
    for (const [palaceId, expectedPartner] of Object.entries(expectedDirected12)) {
        assert.equal(
            NHAT_LUC_1_6_MAP[palaceId],
            NHAT_LUC_CONG_TONG_RELATIONS[palaceId].partnerFunctionId,
            `1-6 partner parity mismatch for ${palaceId}`,
        );
        assert.equal(NHAT_LUC_1_6_MAP[palaceId], expectedPartner);
    }
    // Verify non-symmetry explicitly: menh -> tat_ach, but tat_ach -> phuc_duc (NOT menh!)
    assert.notEqual(NHAT_LUC_1_6_MAP[NHAT_LUC_1_6_MAP.menh], 'menh');
});

test('Phase G SEC-02 & F2 malformed pre-cast chart DoS guard: rejects null/empty palaces and out-of-range canIndex/chiIndex without TypeError', () => {
    const validPalaces = Array.from({ length: 12 }, (_, i) => ({
        branchId: i + 1,
        functionId: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'][i],
        stars: [],
    }));
    const malformedCharts = [
        { ok: true, palaces: Array(12).fill(null), lunar: { canIndex: 0, chiIndex: 1 } },
        { ok: true, palaces: Array(12).fill({}), lunar: { canIndex: 0, chiIndex: 1 } },
        { ok: true, palaces: validPalaces, lunar: { canIndex: 10, chiIndex: 1 } },
        { ok: true, palaces: validPalaces, lunar: { canIndex: -1, chiIndex: 1 } },
        { ok: true, palaces: validPalaces, lunar: { canIndex: 0, chiIndex: 0 } },
        { ok: true, palaces: validPalaces, lunar: { canIndex: 0, chiIndex: 13 } },
        { ok: true, palaces: validPalaces.map((p, i) => (i === 0 ? { ...p, stars: 'bad' } : p)), lunar: { canIndex: 0, chiIndex: 1 } },
    ];

    for (const badChart of malformedCharts) {
        for (const res of [
            evaluateNatalTuHoaAndSongLoc(badChart, { authority: AUTHORITY }),
            buildSharedPhiTinhTopologyGraph(badChart, { authority: AUTHORITY }),
            evaluateSharedLaiNhanStructural(badChart, { authority: AUTHORITY }),
            evaluateSharedTuHoaPhiTinh(badChart, { authority: AUTHORITY }),
        ]) {
            assert.equal(res.ok, false);
            assert.equal(res.status, 'BLOCKED');
            assert.equal(res.reasonCode, 'INVALID_CHART_INPUT');
        }
    }
});

test('Phase G F6.1-1 & adjacent regressions: 1-based chiIndex (Hoi=12, Ty=1), even-hour hourBoundaryUncertain distinct branches, pre-cast calendar guard & leapDay15 conflict', () => {
    // 1. Real Hoi-year (1995-06-15 h=10 -> chiIndex === 12) and Ty-year (1984-06-15 h=10 -> chiIndex === 1) pre-cast charts evaluate cleanly
    const hoiChart = normalizedChartCastOf({ day: 15, month: 6, year: 1995, hour: 10, gender: 1, name: '' }).chart;
    const tyChart = normalizedChartCastOf({ day: 15, month: 6, year: 1984, hour: 10, gender: 1, name: '' }).chart;
    assert.equal(hoiChart.lunar.chiIndex, 12);
    assert.equal(tyChart.lunar.chiIndex, 1);

    for (const [label, ch] of [['Hoi-1995-chi12', hoiChart], ['Ty-1984-chi1', tyChart]]) {
        const res = evaluateSharedTuHoaPhiTinh(ch, { authority: AUTHORITY });
        assert.equal(res.ok, true, `${label} must evaluate cleanly without INVALID_CHART_INPUT`);
        assert.equal(res.phiTinhTopologyGraph.nodeCount, 12, label);
        assert.equal(res.phiTinhTopologyGraph.edgeCount, 48, label);
    }

    // 2. Even-hour hourBoundaryUncertain splits across distinct adjacent hour branches; hour===0 splits previous civil date @23 vs birth date @0
    for (const evenHour of [2, 10, 22]) {
        const evRes = evaluateSharedTuHoaPhiTinh(
            { day: 15, month: 6, year: 1990, hour: evenHour, hourBoundaryUncertain: true, gender: 1 },
            { authority: AUTHORITY },
        );
        assert.equal(evRes.ok, false);
        assert.equal(evRes.status, 'UNRESOLVED');
        assert.equal(evRes.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
        const [lower, upper] = evRes.hourUncertainty.candidates;
        assert.notEqual(lower.hourBranchIndex, upper.hourBranchIndex, `even hour ${evenHour} must split across distinct branches`);
        assert.equal(lower.hour, (evenHour + 22) % 24);
        assert.equal(upper.hour, evenHour);
    }
    const zeroRes = evaluateSharedTuHoaPhiTinh(
        { day: 15, month: 6, year: 1990, hour: 0, hourBoundaryUncertain: true, gender: 1 },
        { authority: AUTHORITY },
    );
    assert.equal(zeroRes.ok, false);
    assert.equal(zeroRes.status, 'UNRESOLVED');
    assert.equal(zeroRes.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
    assert.equal(zeroRes.hourUncertainty.candidates[0].hour, 23);
    assert.equal(zeroRes.hourUncertainty.candidates[0].solarDateOffset, -1);
    assert.deepEqual(zeroRes.hourUncertainty.candidates[0].solarDate, { day: 14, month: 6, year: 1990 });
    assert.equal(zeroRes.hourUncertainty.candidates[1].hour, 0);
    assert.equal(zeroRes.hourUncertainty.candidates[1].solarDateOffset, 0);
    assert.deepEqual(zeroRes.hourUncertainty.candidates[1].solarDate, { day: 15, month: 6, year: 1990 });

    // 3. Pre-cast calendar validation (non-plain calendar -> BLOCKED, non-COMPUTED certainty -> UNRESOLVED) & partial/non-integer val.input date -> BLOCKED
    const nonPlainCal = evaluateSharedTuHoaPhiTinh({ ...hoiChart, calendar: 'COMPUTED' }, { authority: AUTHORITY });
    assert.equal(nonPlainCal.ok, false);
    assert.equal(nonPlainCal.status, 'BLOCKED');
    assert.equal(nonPlainCal.reasonCode, 'INVALID_CHART_INPUT');

    const nonComputedCal = evaluateSharedTuHoaPhiTinh({ ...hoiChart, calendar: { certainty: 'OUT_OF_RANGE' } }, { authority: AUTHORITY });
    assert.equal(nonComputedCal.ok, false);
    assert.equal(nonComputedCal.status, 'UNRESOLVED');
    assert.equal(nonComputedCal.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

    const partialDateChart = evaluateSharedTuHoaPhiTinh(
        { ...hoiChart, input: { day: '15', month: 6, year: 1995, hour: 10, gender: 1 } },
        { authority: AUTHORITY },
    );
    assert.equal(partialDateChart.ok, false);
    assert.equal(partialDateChart.status, 'BLOCKED');
    assert.equal(partialDateChart.reasonCode, 'INVALID_CHART_INPUT');

    const impossibleDateChart = evaluateSharedTuHoaPhiTinh(
        { ...hoiChart, input: { day: 31, month: 2, year: 2025, hour: 10, gender: 1 } },
        { authority: AUTHORITY },
    );
    assert.equal(impossibleDateChart.ok, false);
    assert.equal(impossibleDateChart.status, 'BLOCKED');
    assert.equal(impossibleDateChart.reasonCode, 'INVALID_CHART_INPUT');

    // 4. Natal leap month day === 15 (1990-07-07) -> UNRESOLVED / LEAP_MONTH_DAY15_SPLIT_CONFLICT (both birth input and pre-cast chart)
    const leapBirth = { day: 7, month: 7, year: 1990, hour: 8, gender: 1 };
    const leapBirthRes = evaluateSharedTuHoaPhiTinh(leapBirth, { authority: AUTHORITY });
    assert.equal(leapBirthRes.ok, false);
    assert.equal(leapBirthRes.status, 'UNRESOLVED');
    assert.equal(leapBirthRes.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');

    const leapPreCast = normalizedChartCastOf({ ...leapBirth, name: '' }).chart;
    const leapChartRes = evaluateSharedTuHoaPhiTinh(leapPreCast, { authority: AUTHORITY });
    assert.equal(leapChartRes.ok, false);
    assert.equal(leapChartRes.status, 'UNRESOLVED');
    assert.equal(leapChartRes.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
});

test('Phase G P6E-T002 default L10_EXTENDED_CONSENSUS_34 profile gates exact 6 disputed stem-slots (34/40 resolved) while preserving explicit RUNTIME_ENGINE', () => {
    assert.equal(L10_EXTENDED_CONSENSUS_PROFILE_ID, 'L10_EXTENDED_CONSENSUS_34');
    const expectedDisputed = new Set([
        'Mậu:hoa_khoa',
        'Canh:hoa_khoa',
        'Canh:hoa_ky',
        'Tân:hoa_quyen',
        'Nhâm:hoa_khoa',
        'Quý:hoa_khoa',
    ]);
    const sampleBirth = MULTI_STEM_LOC_TUY_KY_TAU_WITNESSES[0].input; // Canh_1970

    // Default calls (omitting tuHoaProfileId) use L10_EXTENDED_CONSENSUS_34
    const defaultGraph = buildSharedPhiTinhTopologyGraph(sampleBirth, { authority: AUTHORITY, timing: 'NATAL' });
    assert.equal(defaultGraph.ok, true);
    assert.equal(defaultGraph.tuHoaProfileId, 'L10_EXTENDED_CONSENSUS_34');
    assert.equal(defaultGraph.edgeCount, 48);
    assert.ok(defaultGraph.unresolvedEdgeCount > 0);
    assert.equal(defaultGraph.resolvedEdgeCount + defaultGraph.unresolvedEdgeCount, 48);

    const defaultFull = evaluateSharedTuHoaPhiTinh(sampleBirth, { authority: AUTHORITY, timing: 'NATAL' });
    assert.equal(defaultFull.ok, true);
    assert.equal(defaultFull.phiTinhTopologyGraph.tuHoaProfileId, 'L10_EXTENDED_CONSENSUS_34');
    assert.equal(defaultFull.phiTinhTopologyGraph.graphSha256, defaultGraph.graphSha256);

    // Every disputed stem-slot edge is UNRESOLVED_OR_GATED; exact 34/40 unique stem-slots resolve
    const slotStatusByKey = new Map();
    for (const edge of defaultGraph.edges) {
        const key = `${edge.sourceStem}:${edge.hoaSlot}`;
        if (expectedDisputed.has(key)) {
            assert.equal(edge.edgeStatus, 'UNRESOLVED_OR_GATED', `${key} must be gated`);
            assert.equal(edge.carrierStarId, null, `${key} must hide carrierStarId`);
        } else {
            assert.equal(edge.edgeStatus, 'RESOLVED', `${key} must resolve`);
            assert.ok(typeof edge.carrierStarId === 'string' && edge.carrierStarId.length > 0, `${key} must carry starId`);
        }
        slotStatusByKey.set(key, edge.edgeStatus);
    }
    assert.equal(slotStatusByKey.size, 40);
    assert.equal([...slotStatusByKey.values()].filter((s) => s === 'RESOLVED').length, 34);
    assert.equal([...slotStatusByKey.values()].filter((s) => s === 'UNRESOLVED_OR_GATED').length, 6);

    // Explicit RUNTIME_ENGINE remains 48/48 resolved backward-compatibly
    const rtGraph = buildSharedPhiTinhTopologyGraph(sampleBirth, {
        authority: AUTHORITY,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        timing: 'NATAL',
    });
    assert.equal(rtGraph.ok, true);
    assert.equal(rtGraph.tuHoaProfileId, 'RUNTIME_ENGINE');
    assert.equal(rtGraph.resolvedEdgeCount, 48);
    assert.equal(rtGraph.unresolvedEdgeCount, 0);
});
