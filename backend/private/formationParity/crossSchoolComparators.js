// Pure structural cross-school comparators across the 6 comparative dimensions:
//   1. compareTuHoaBySchool
//   2. compareBrightnessBySchool
//   3. compareVcdAndTuanTrietBySchool
//   4. compareFormationsBySchool
//   5. compareSupportingPlacementsBySchool
//   6. compareTemporalRulesBySchool
// Zero numeric scoring, zero ranking, zero polarity netting, zero cross-school synthesis, zero prose.
import { THIEN_CAN, DIA_CHI, CUC_SO_MAP } from '../../src/engine/constants.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { FUNCTION_ID_BY_CHART_LABEL, PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { getPalaceByFunction } from '../../src/engine/chartQuery.js';
import { zoneIds } from '../../src/engine/ruleEngine.js';
import { TU_HOA_PROFILE_IDS, TU_HOA_SLOTS, TU_HOA_STEMS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import { BR_CONTEST, D3_PROFILE_ORDER } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { profilePinsProblem, profileSetIdentity } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { dnAgree } from '../../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { d5BorrowingEvidence, d5PalaceEvidence, d5S1Trigger, oppositeBranch } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import { prepareFormationChart, formationChartRecord } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { ZONES, TREE_LIMITS, MARKER_LEAF_CONTRACT, BRIGHTNESS_LEAF_CONTRACT, scopedMarkerFacts } from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { M, N, U, kleeneAnd, kleeneOr, kleeneNot } from '../../src/knowledge/semantics/formationsV3/status.js';
import { evaluateFormation } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { TRUSTED_FORMATION_CONVENTIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { classicalMajorPeriod, CLASSICAL_MAJOR_PROFILE } from '../../src/time/classicalMajor.js';
import { modernMajorPeriod, modernMajorStem, MODERN_MAJOR_PROFILE } from '../../src/time/modernMajor.js';
import { modernMinorBranch, MODERN_MINOR_PROFILE } from '../../src/time/modernMinor.js';
import {
    collectSpoofedAuthorityFlags,
    finalizeOutput,
    GOVERNANCE_LOCKS,
    isPlainRecord,
    safeSnapshot,
    sortedUnique
} from './comparativeBounds.js';
import {
    CORE_SCHOOL_PROFILE_IDS,
    ISOLATION_TAG,
    loadComparativeSpecs,
    SCHOOL_PROFILES,
    SUPPORTING_PLACEMENT_PROFILES
} from './comparativeProfiles.js';

const ALL_CATALOG_STARS = listCatalogStars();
const STAR_BY_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.starId, s]));
const MAIN_STAR_IDS = Object.freeze(ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));
const MAIN_STAR_SET = new Set(MAIN_STAR_IDS);
const SUPPORTING_STAR_STATUS_IDS = new Set([
    'van_khuc', 'van_xuong', 'thien_ma', 'loc_ton',
    'hoa_loc', 'hoa_khoa', 'hoa_quyen', 'hoa_ky'
]);
const TARGET_IDS_EXT = new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than']);
const VALID_CHI_NORM = new Map(DIA_CHI.slice(1).map((c, idx) => [normalizeChi(c), idx + 1]));

const FAVOURABLE_GRADES = new Set(['M', 'V', 'Đ', '廟', '入廟', '旺', '旺地', '旺宮', '得地', '利', '利益']);
const NEUTRAL_GRADES = new Set(['B', '平和', '和平']);
const ADVERSE_GRADES = new Set(['H', '不得地', '陷', '陷地', '陷宮', '落陷']);

function failClosedEnvelope(dimension, status, reasonCodes, ignoredCallerAuthorityFlags = [], extra = {}) {
    return finalizeOutput({
        dimension,
        status,
        reasonCodes: sortedUnique(reasonCodes),
        ignoredCallerAuthorityFlags,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null,
        ...extra
    });
}

function isNormalizedChartShape(obj) {
    return isPlainRecord(obj)
        && obj.ok === true
        && Array.isArray(obj.palaces)
        && obj.palaces.length === 12
        && isPlainRecord(obj.byStarId);
}

function resolveBranchNumber(rawBranchOrId) {
    if (Number.isInteger(rawBranchOrId) && rawBranchOrId >= 1 && rawBranchOrId <= 12) {
        return rawBranchOrId;
    }
    if (typeof rawBranchOrId === 'string' && rawBranchOrId.trim().length > 0) {
        return VALID_CHI_NORM.get(normalizeChi(rawBranchOrId.trim())) ?? null;
    }
    return null;
}

function resolveStemIndexAndConflict(input) {
    if (!isPlainRecord(input)) {
        return { ok: false, reasonCode: 'BIRTH_STEM_MISSING' };
    }
    if (input.lunarYearUncertain === true || input.provenance?.lunarYearUncertain === true) {
        return { ok: false, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    const lunar = isPlainRecord(input.lunar) ? input.lunar : null;
    const rawIdx = lunar ? lunar.canIndex : input.canIndex;
    const rawName = lunar ? lunar.canName : (input.stem ?? input.canName ?? null);

    const hasIdx = rawIdx !== undefined && rawIdx !== null;
    const hasName = typeof rawName === 'string' && rawName.trim().length > 0;

    let fromIdx = null;
    if (hasIdx) {
        if (!Number.isInteger(rawIdx) || rawIdx < 0 || rawIdx >= TU_HOA_STEMS.length) {
            return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
        }
        fromIdx = rawIdx;
    }
    let fromName = null;
    if (hasName) {
        const norm = rawName.trim().normalize('NFC');
        const idx = TU_HOA_STEMS.findIndex((s) => s.normalize('NFC') === norm);
        if (idx === -1) {
            return { ok: false, reasonCode: 'BIRTH_STEM_INVALID' };
        }
        fromName = idx;
    }
    if (fromIdx !== null && fromName !== null && fromIdx !== fromName) {
        return { ok: false, reasonCode: 'BIRTH_STEM_FACT_CONFLICT' };
    }
    const stemIndex = fromIdx ?? fromName;
    if (stemIndex === null) {
        return { ok: false, reasonCode: 'BIRTH_STEM_MISSING' };
    }
    return { ok: true, stemIndex, stemName: TU_HOA_STEMS[stemIndex] };
}

function indexPalaceStars(palaces) {
    const placements = new Map();
    for (const palace of palaces) {
        if (!Array.isArray(palace?.stars)) continue;
        for (const star of palace.stars) {
            if (typeof star?.starId !== 'string') continue;
            if (!placements.has(star.starId)) placements.set(star.starId, []);
            placements.get(star.starId).push({ star, palace });
        }
    }
    return placements;
}

// ============================================================================
// 1. Tứ Hóa Comparator (D-3)
// ============================================================================

const TRUNG_CHAU_SECONDARY_DIVERGENCES = Object.freeze({
    4: {
        noteCode: 'MAU_EDITION_SPLIT_THAM_AM_DUONG_CO_VS_HUU_BAT',
        reportedCarriers: ['tham_lang', 'thai_am', 'thai_duong', 'thien_co']
    },
    6: {
        noteCode: 'CANH_GYWFT_DUONG_VU_PHU_DONG',
        reportedCarriers: ['thai_duong', 'vu_khuc', 'thien_phu', 'thien_dong']
    },
    8: {
        noteCode: 'NHAM_LUONG_TU_PHU_VU_THEORETICAL_NO_TA_PHU',
        reportedCarriers: ['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc']
    }
});

export function compareTuHoaBySchool(chartOrStemInput, options = {}) {
    const snapIn = safeSnapshot(chartOrStemInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'TU_HOA_D3',
            'NOT_EVALUABLE',
            [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT']
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const specs = loadComparativeSpecs();
    const d3PinErr = profilePinsProblem();
    if (d3PinErr !== null) {
        return failClosedEnvelope('TU_HOA_D3', 'BLOCKED', [d3PinErr], ignoredFlags);
    }

    const stemRes = resolveStemIndexAndConflict(snapIn.value);
    if (!stemRes.ok) {
        return failClosedEnvelope('TU_HOA_D3', 'UNRESOLVED', [stemRes.reasonCode], ignoredFlags, {
            contractId: 'MDC-D3/1',
            d3Rule: 'TUHOA_L10_UNANIMITY_ACROSS_5_PROFILES'
        });
    }

    const { stemIndex, stemName } = stemRes;
    const hasChart = isNormalizedChartShape(snapIn.value);
    const placements = hasChart ? indexPalaceStars(snapIn.value.palaces) : null;

    const slots = TU_HOA_SLOTS.map((slot) => {
        const carriersByPinnedProfile = Object.fromEntries(
            D3_PROFILE_ORDER.map((pid) => [pid, tuHoaCarrier(pid, stemIndex, slot)])
        );
        const distinctCarriers = sortedUnique(Object.values(carriersByPinnedProfile));
        const unanimousAcrossPinnedD3 = distinctCarriers.length === 1;
        const placementsByCarrier = placements
            ? Object.fromEntries(distinctCarriers.map((carrier) => [
                carrier,
                (placements.get(carrier) ?? []).map(({ palace }) => ({
                    palaceId: String(palace.id),
                    branchId: Number(palace.branchId),
                    branchName: palace.branchName,
                    functionId: palace.functionId ?? null
                }))
            ]))
            : null;
        return {
            slot,
            carriersByPinnedProfile,
            distinctCarriers,
            unanimousAcrossPinnedD3,
            d3Status: unanimousAcrossPinnedD3 ? 'DETERMINATE_UNANIMOUS' : 'UNRESOLVED',
            reasonCodes: unanimousAcrossPinnedD3 ? [] : ['TU_HOA_PROFILE_DISPUTED'],
            placementsByCarrier
        };
    });

    const mingRow = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier('quanshu-ming-w1-ai', stemIndex, slot)]));
    const qingRow = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier('quanshu-qing-ws2', stemIndex, slot)]));
    const t1Row = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier('t1-tan-bien-8-23', stemIndex, slot)]));
    const iztroRow = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier('iztro-nanpai-2f00e2ab', stemIndex, slot)]));
    const runtimeRow = Object.fromEntries(TU_HOA_SLOTS.map((slot) => [slot, tuHoaCarrier('RUNTIME_ENGINE', stemIndex, slot)]));

    const quanshuIntraSplit = TU_HOA_SLOTS.some((s) => mingRow[s] !== qingRow[s]);
    const tcSecondary = TRUNG_CHAU_SECONDARY_DIVERGENCES[stemIndex] ?? null;

    // The association and actual palace occupancy must both agree with the natal runtime profile.
    let chartRuntimeCastingStatus = 'NOT_SUPPLIED';
    if (placements) {
        const consistent = TU_HOA_SLOTS.every((slot) => {
            const markers = placements.get(slot) ?? [];
            const carriers = placements.get(runtimeRow[slot]) ?? [];
            const association = markers[0]?.star.association;
            return markers.length === 1 && carriers.length === 1
                && markers[0].palace === carriers[0].palace
                && association?.type === 'tu_hoa' && association.status === 'same_palace'
                && association.sourceStarId === runtimeRow[slot];
        });
        chartRuntimeCastingStatus = consistent ? 'CONSISTENT_WITH_RUNTIME_ENGINE' : 'RUNTIME_CASTING_INCONSISTENT_OR_UNRESOLVED';
    }

    const disputedSlots = slots.filter((s) => !s.unanimousAcrossPinnedD3).map((s) => s.slot);
    const overallStatus = chartRuntimeCastingStatus === 'RUNTIME_CASTING_INCONSISTENT_OR_UNRESOLVED'
        ? 'UNRESOLVED'
        : (disputedSlots.length === 0 ? 'DETERMINATE_UNANIMOUS' : 'UNRESOLVED');

    const reasonCodes = [
        ...(disputedSlots.length > 0 ? ['TU_HOA_PROFILE_DISPUTED'] : []),
        ...(chartRuntimeCastingStatus === 'RUNTIME_CASTING_INCONSISTENT_OR_UNRESOLVED' ? ['TU_HOA_RUNTIME_CASTING_INCONSISTENT'] : [])
    ];

    return finalizeOutput({
        dimension: 'TU_HOA_D3',
        status: overallStatus,
        reasonCodes: sortedUnique(reasonCodes),
        ignoredCallerAuthorityFlags: ignoredFlags,
        contractId: 'MDC-D3/1',
        d3Rule: 'TUHOA_L10_UNANIMITY_ACROSS_5_PROFILES',
        profileSetIdentity: profileSetIdentity(),
        stemIndex,
        stemName,
        chartRuntimeCastingStatus,
        disputedSlots,
        slots,
        bySchoolProfile: {
            NAM_PHAI_QUANSHU: {
                schoolProfileId: 'NAM_PHAI_QUANSHU',
                status: quanshuIntraSplit ? 'INTRA_SCHOOL_DISPUTED_MING_VS_QING' : 'AGREED_WITHIN_QUANSHU',
                mingW1Carriers: mingRow,
                qingWs2Carriers: qingRow,
                periodTuHoaPolicy: 'NATAL_BIRTH_STEM_ONLY'
            },
            VN_TAM_HOP_TAN_BIEN: {
                schoolProfileId: 'VN_TAM_HOP_TAN_BIEN',
                status: 'PINNED_RESEARCH_PROFILE_NOT_ADOPTED_ALONE',
                t1Carriers: t1Row,
                periodTuHoaPolicy: 'NATAL_BIRTH_STEM_ONLY'
            },
            TRUNG_CHAU: {
                schoolProfileId: 'TRUNG_CHAU',
                status: 'UNRESOLVED_EXCLUDED_UNVERIFIED_SECONDARY',
                reasonCodes: ['SECONDARY_CITATION_UNVERIFIED_IN_B3', 'EXCLUDED_FROM_PINNED_D3_SET'],
                disclosedSecondaryDivergence: tcSecondary,
                periodTuHoaPolicy: 'ASSERTS_DECADE_AND_ANNUAL_LUU_HOA_BLOCKED_IN_B3'
            },
            BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                schoolProfileId: 'BAC_PHAI_KHAM_THIEN_PHI_TINH',
                status: 'COMPARATIVE_REFERENCE_DYNAMIC_PHI_HOA_BLOCKED',
                natalReferenceCarriers: iztroRow,
                dynamicPhiHoaStatus: 'BLOCKED_OUT_OF_NATAL_SCOPE',
                reasonCodes: ['D3_NATAL_BIRTH_STEM_ONLY', 'PALACE_STEM_PHI_HOA_OUT_OF_SCOPE']
            },
            B3_RUNTIME_HYBRID: {
                schoolProfileId: 'B3_RUNTIME_HYBRID',
                status: 'DEFAULT_CHART_CASTING_TABLE_NO_INTERPRETATION_AUTHORITY',
                runtimeCarriers: runtimeRow
            },
            IZTRO_DEFAULT: {
                schoolProfileId: 'IZTRO_DEFAULT',
                status: 'COMPUTATIONAL_COMPARATOR_ONLY',
                iztroCarriers: iztroRow
            }
        },
        disputeTopicRefs: ['ta_huu', 'che_hoa_phan_vi_ky'],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}

// ============================================================================
// 2. Brightness Comparator (D-1 / D-6)
// ============================================================================

function classifyBrightnessBand(grade) {
    if (!grade || typeof grade !== 'string') return 'OPEN_OR_MISSING';
    if (FAVOURABLE_GRADES.has(grade)) return 'FAVOURABLE_TIER';
    if (NEUTRAL_GRADES.has(grade)) return 'NEUTRAL_TIER';
    if (ADVERSE_GRADES.has(grade)) return 'ADVERSE_TIER';
    return 'OPEN_OR_MISSING';
}

function compareSingleBrightnessCell(starId, branchId, specs, hourForThaiDuong = null) {
    const starMeta = STAR_BY_ID.get(starId);
    const branchName = DIA_CHI[branchId];
    const w2Cell = specs.brightnessTables.w2IztroJuan2.cells?.[starId]?.[String(branchId)] ?? null;
    const wqcCell = specs.brightnessTables.wqcQingWs2.cells?.[starId]?.[String(branchId)] ?? null;
    const rtCell = specs.brightnessTables.rtEngineConvention.cells?.[starId]?.[String(branchId)] ?? null;
    const starStatusRow = starMeta ? (specs.runtimeStarStatus[starMeta.displayName] ?? null) : null;
    const starStatusGrade = starStatusRow ? (starStatusRow[String(branchId)] ?? null) : null;

    const contest = BR_CONTEST.find((c) => c.star === starId && c.branch === branchId) ?? null;
    const hasXianOverlay = Array.isArray(w2Cell?.overlay) && w2Cell.overlay.includes('閑');

    let thaiDuongDayNightCheck = null;
    if (starId === 'thai_duong') {
        const hb = Number.isInteger(hourForThaiDuong) && hourForThaiDuong >= 0 && hourForThaiDuong <= 23
            ? hourBranchIndex(hourForThaiDuong)
            : null;
        thaiDuongDayNightCheck = dnAgree({ hourBranch: hb, inputMissing: hb === null });
    }

    const w2Effective = w2Cell ? (w2Cell.foldedGrade ?? w2Cell.grade ?? null) : null;
    const wqcEffective = wqcCell ? (wqcCell.foldedGrade ?? wqcCell.grade ?? null) : null;
    const t1Effective = starStatusGrade ?? rtCell?.grade ?? null;

    const w2Band = contest ? 'CONTESTED_INTRA_SOURCE' : classifyBrightnessBand(w2Effective);
    const wqcBand = classifyBrightnessBand(wqcEffective);
    const t1Band = classifyBrightnessBand(t1Effective);

    const documentedBands = [w2Band, wqcBand, t1Band].filter((b) => b !== 'OPEN_OR_MISSING');
    const crossSchoolBandDisagreement = new Set(documentedBands).size > 1 || contest !== null;

    const d6ProvenanceTag = MAIN_STAR_SET.has(starId)
        ? 'theo Tân Biên'
        : (SUPPORTING_STAR_STATUS_IDS.has(starId) ? 'chưa có nguồn' : 'không có bảng độ sáng');

    const cellReasonCodes = sortedUnique([
        ...(contest ? ['CROSS_LINE_GRADE_CONTEST'] : []),
        ...(hasXianOverlay ? ['OVERLAY_PENDING_QBR01A'] : []),
        ...(!w2Cell || w2Cell.status === 'UNRESOLVED' ? [w2Cell?.reason ?? 'W2_CELL_MISSING'] : []),
        ...(starId === 'thai_duong' && thaiDuongDayNightCheck?.reason ? [thaiDuongDayNightCheck.reason] : []),
        ...(crossSchoolBandDisagreement ? ['CROSS_SCHOOL_BRIGHTNESS_DIVERGENCE'] : []),
        'FORMATION_BRIGHTNESS_CONTRACT_NOT_ADOPTED'
    ]);

    return {
        cellKey: `${starId}@${branchId}`,
        starId,
        starCategory: starMeta?.category ?? 'unknown',
        branchId,
        branchName,
        crossSchoolBandDisagreement,
        d1FormationLeafGate: 'BLOCKED_OPERAND:brightness',
        d6DisplayProvenanceLabel: d6ProvenanceTag,
        thaiDuongDayNightCheck,
        reasonCodes: cellReasonCodes,
        bySchoolProfile: {
            NAM_PHAI_QUANSHU: {
                schoolProfileId: 'NAM_PHAI_QUANSHU',
                w2Juan2: w2Cell
                    ? {
                        profileId: 'w2-iztro-juan2',
                        cellStatus: contest ? 'CONTESTED' : w2Cell.status,
                        rawGrade: w2Cell.grade ?? null,
                        foldedGrade: w2Cell.foldedGrade ?? null,
                        overlay: w2Cell.overlay ? [...w2Cell.overlay] : [],
                        gapReason: w2Cell.reason ?? null,
                        contestCandidates: contest ? contest.candidates.map((c) => ({ grade: c.grade, line: c.line })) : [],
                        tierBand: w2Band
                    }
                    : {
                        profileId: 'w2-iztro-juan2',
                        cellStatus: 'NOT_IN_W2_TABLE',
                        rawGrade: null,
                        foldedGrade: null,
                        overlay: [],
                        gapReason: 'STAR_NOT_IN_W2_PROFILE',
                        contestCandidates: [],
                        tierBand: 'OPEN_OR_MISSING'
                    },
                wqcQingWs2: wqcCell
                    ? {
                        profileId: 'wqc-qing-ws2',
                        approvalStatus: 'unapproved',
                        cellStatus: wqcCell.status,
                        rawGrade: wqcCell.grade ?? null,
                        foldedGrade: wqcCell.foldedGrade ?? null,
                        gapReason: wqcCell.reason ?? null,
                        tierBand: wqcBand
                    }
                    : {
                        profileId: 'wqc-qing-ws2',
                        approvalStatus: 'unapproved',
                        cellStatus: 'NOT_IN_WQC_TABLE',
                        rawGrade: null,
                        foldedGrade: null,
                        gapReason: 'STAR_NOT_IN_WQC_PROFILE',
                        tierBand: 'OPEN_OR_MISSING'
                    }
            },
            VN_TAM_HOP_TAN_BIEN: {
                schoolProfileId: 'VN_TAM_HOP_TAN_BIEN',
                profileId: 'rt-engine-convention',
                scaleKind: 'FIVE_TIER_M_V_D_B_H',
                grade: t1Effective,
                d6ProvenanceLabel: d6ProvenanceTag,
                sourceGroundedInT1: MAIN_STAR_SET.has(starId) && t1Effective !== null,
                evaluationRole: 'DISPLAY_ATTRIBUTION_ONLY_NEVER_J2_EVALUATION',
                tierBand: t1Band
            },
            TRUNG_CHAU: {
                schoolProfileId: 'TRUNG_CHAU',
                status: 'UNRESOLVED_TABLE_NOT_REGISTERED_IN_B3',
                scaleKind: 'FIVE_TIER_ZZ_UNREGISTERED',
                grade: null,
                reasonCodes: ['ZZ_BRIGHTNESS_TABLE_NOT_PINNED_IN_B3']
            },
            BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                schoolProfileId: 'BAC_PHAI_KHAM_THIEN_PHI_TINH',
                status: 'NOT_APPLICABLE_IN_TRADITION',
                scaleKind: 'NONE_BRIGHTNESS_REJECTED',
                grade: null,
                reasonCodes: ['BAC_PHAI_REJECTS_STAR_BRIGHTNESS']
            }
        }
    };
}

export function compareBrightnessBySchool(chartOrCellInput, options = {}) {
    const snapIn = safeSnapshot(chartOrCellInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'BRIGHTNESS_D1_D6',
            'NOT_EVALUABLE',
            [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT']
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const specs = loadComparativeSpecs();
    const input = snapIn.value;
    const opts = isPlainRecord(snapOpt.value) ? snapOpt.value : {};

    // Case A: Single-cell query { starId, branchId | branch }
    if (isPlainRecord(input) && !isNormalizedChartShape(input) && ('starId' in input || 'branchId' in input || 'branch' in input)) {
        const starId = typeof input.starId === 'string' ? input.starId : null;
        if (!starId || !STAR_BY_ID.has(starId)) {
            return failClosedEnvelope('BRIGHTNESS_D1_D6', 'NOT_EVALUABLE', ['UNKNOWN_STAR_ID'], ignoredFlags);
        }
        const branchId = resolveBranchNumber(input.branchId ?? input.branch);
        if (branchId === null) {
            return failClosedEnvelope('BRIGHTNESS_D1_D6', 'NOT_EVALUABLE', ['BRANCH_OUT_OF_RANGE'], ignoredFlags);
        }
        const cell = compareSingleBrightnessCell(starId, branchId, specs, input.hour ?? opts.hour ?? null);
        return finalizeOutput({
            dimension: 'BRIGHTNESS_D1_D6',
            mode: 'SINGLE_CELL',
            status: 'COMPARED_HELD_BY_CONTRACT_GATES',
            reasonCodes: cell.reasonCodes,
            ignoredCallerAuthorityFlags: ignoredFlags,
            formationBrightnessContract: BRIGHTNESS_LEAF_CONTRACT,
            cellCount: 1,
            divergentCellKeys: cell.crossSchoolBandDisagreement ? [cell.cellKey] : [],
            cells: [cell],
            disputeTopicRefs: ['brightness_inversions', 'xuong_khuc'],
            specRevisionDigest: specs.specRevisionDigest,
            governance: GOVERNANCE_LOCKS,
            isolation: ISOLATION_TAG,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            winnerProfileId: null
        });
    }

    // Case B: Full normalized chart
    if (!isNormalizedChartShape(input)) {
        return failClosedEnvelope('BRIGHTNESS_D1_D6', 'NOT_EVALUABLE', ['INVALID_CHART_OR_CELL_INPUT'], ignoredFlags);
    }

    const filterStars = Array.isArray(opts.starIds) ? new Set(opts.starIds) : null;
    if (filterStars) {
        for (const sid of filterStars) {
            if (typeof sid !== 'string' || !STAR_BY_ID.has(sid)) {
                return failClosedEnvelope('BRIGHTNESS_D1_D6', 'NOT_EVALUABLE', ['UNKNOWN_STAR_ID'], ignoredFlags);
            }
        }
    }

    const hour = input.input?.hour ?? null;
    const cells = [];
    for (const palace of input.palaces) {
        const bId = Number(palace.branchId);
        if (!Number.isInteger(bId) || bId < 1 || bId > 12) {
            return failClosedEnvelope('BRIGHTNESS_D1_D6', 'NOT_EVALUABLE', ['INVALID_PALACE_BRANCH'], ignoredFlags);
        }
        for (const st of palace.stars ?? []) {
            if (!st?.starId || !STAR_BY_ID.has(st.starId)) continue;
            if (filterStars ? !filterStars.has(st.starId) : (!MAIN_STAR_SET.has(st.starId) && !SUPPORTING_STAR_STATUS_IDS.has(st.starId))) {
                continue;
            }
            const cell = compareSingleBrightnessCell(st.starId, bId, specs, hour);
            cells.push({
                ...cell,
                palaceId: String(palace.id),
                functionId: palace.functionId ?? null
            });
        }
    }

    cells.sort((a, b) => (a.branchId - b.branchId) || (a.starId < b.starId ? -1 : a.starId > b.starId ? 1 : 0));
    const divergentCellKeys = cells.filter((c) => c.crossSchoolBandDisagreement).map((c) => c.cellKey);

    return finalizeOutput({
        dimension: 'BRIGHTNESS_D1_D6',
        mode: 'CHART_PALACES',
        status: 'COMPARED_HELD_BY_CONTRACT_GATES',
        reasonCodes: sortedUnique([
            'FORMATION_BRIGHTNESS_CONTRACT_NOT_ADOPTED',
            ...(divergentCellKeys.length > 0 ? ['CROSS_SCHOOL_BRIGHTNESS_DIVERGENCE'] : [])
        ]),
        ignoredCallerAuthorityFlags: ignoredFlags,
        formationBrightnessContract: BRIGHTNESS_LEAF_CONTRACT,
        cellCount: cells.length,
        divergentCellKeys,
        cells,
        disputeTopicRefs: ['brightness_inversions', 'xuong_khuc'],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}

// ============================================================================
// 3. Vô Chính Diệu (D-5) & Tuần / Triệt (SP-01) Comparator
// ============================================================================

export function compareVcdAndTuanTrietBySchool(chartInput, options = {}) {
    const snapIn = safeSnapshot(chartInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'VCD_D5_AND_TUAN_TRIET_SP01',
            'NOT_EVALUABLE',
            [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT']
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const chart = snapIn.value;
    const opts = isPlainRecord(snapOpt.value) ? snapOpt.value : {};
    if (!isNormalizedChartShape(chart)) {
        return failClosedEnvelope('VCD_D5_AND_TUAN_TRIET_SP01', 'NOT_EVALUABLE', ['INVALID_CHART_INPUT'], ignoredFlags);
    }

    const inv = mainStarInventory(chart);
    if (!inv.complete) {
        return failClosedEnvelope(
            'VCD_D5_AND_TUAN_TRIET_SP01',
            'UNRESOLVED',
            ['MAIN_STAR_INVENTORY_INCOMPLETE'],
            ignoredFlags
        );
    }

    const specs = loadComparativeSpecs();
    const markersKnown = opts.markersKnown !== false
        && chart.palaces.every((p) => typeof p.isTuan === 'boolean' && typeof p.isTriet === 'boolean');

    const d5TuTuc = d5BorrowingEvidence(chart);
    const s1Trigger = d5S1Trigger(chart);

    const palaces = [];
    for (const functionId of PALACE_FUNCTION_ORDER) {
        const found = chart.palaces.filter((p) => p.functionId === functionId);
        if (found.length !== 1 || !Number.isInteger(found[0].branchId) || found[0].branchId < 1 || found[0].branchId > 12) {
            return failClosedEnvelope(
                'VCD_D5_AND_TUAN_TRIET_SP01',
                'UNRESOLVED',
                ['FUNCTION_PALACE_MAPPING_INCOMPLETE'],
                ignoredFlags
            );
        }
        const p = found[0];
        const bId = Number(p.branchId);
        const oppId = oppositeBranch(bId);
        const oppPalace = chart.palaces.find((x) => Number(x.branchId) === oppId) ?? null;

        const hostMajorIds = (p.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
        const isVcd = hostMajorIds.length === 0;
        const oppMajorIds = (oppPalace?.stars ?? []).filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
        const hostStarIds = (p.stars ?? []).map((s) => s.starId).filter(Boolean);

        const d5Other = functionId === 'tu_tuc' ? null : d5PalaceEvidence(chart, functionId);
        const hasDiaKhong = hostStarIds.includes('dia_khong');
        const hasThienKhong = hostStarIds.includes('thien_khong');
        const isTuan = markersKnown ? Boolean(p.isTuan) : null;
        const isTriet = markersKnown ? Boolean(p.isTriet) : null;

        const vcdBySchool = isVcd
            ? {
                NAM_PHAI_QUANSHU: functionId === 'tu_tuc'
                    ? {
                        d5Scope: 'D5-S1',
                        status: 'UNRESOLVED_D5',
                        citation: 'J2:602',
                        s1Trigger: s1Trigger.trigger,
                        s1Reason: s1Trigger.reason,
                        borrowingApplied: false,
                        borrowedUnitIds: [],
                        holds: [...d5TuTuc.holds]
                    }
                    : (functionId === 'menh'
                        ? {
                            d5Scope: 'D5-S2',
                            status: 'WITHHELD_INTRA_SCHOOL_SPLIT',
                            doctrine: 'GUSUI_NO_BORROWING_VS_TANXING_TAI_QUAN_INSPECTION',
                            borrowingApplied: false,
                            borrowedUnitIds: [],
                            holds: ['D5_NOT_ADOPTED']
                        }
                        : {
                            d5Scope: 'D5-S3',
                            status: 'WITHHELD_UNATTESTED_IN_QUANSHU',
                            borrowingApplied: false,
                            borrowedUnitIds: [],
                            holds: ['D5_NOT_ADOPTED']
                        }),
                TRUNG_CHAU: {
                    doctrine: 'JIE_XING_AN_GONG_UNIVERSAL_OPPOSITE_BORROWING',
                    status: 'UNRESOLVED_UNADOPTED_IN_B3',
                    navigationOppositeBranchId: oppId,
                    navigationOppositeFunctionId: oppPalace?.functionId ?? null,
                    navigationOppositeMajorStarIds: oppMajorIds,
                    borrowingApplied: false,
                    borrowedUnitIds: [],
                    holds: ['D5_NOT_ADOPTED', 'UNIVERSAL_BORROWING_NOT_AUTHORIZED']
                },
                BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                    doctrine: 'JIE_XING_BU_JIE_GAN_OWN_PALACE_STEM_PHI_HOA',
                    status: 'BLOCKED_PHI_HOA_OUT_OF_SCOPE',
                    ownPalaceCanChi: p.fullCanChi ?? null,
                    borrowingApplied: false,
                    borrowedUnitIds: [],
                    holds: ['D5_NOT_ADOPTED', 'PHI_HOA_OUT_OF_SCOPE']
                },
                VN_TAM_HOP_TAN_BIEN: {
                    doctrine: 'TAM_KHONG_NHAT_NGUYET_CHIEU_AND_V1_BORROWING',
                    status: 'UNRESOLVED_BLOCKED_BY_D5_AND_SP01',
                    structuralFlags: {
                        hasDiaKhong,
                        hasThienKhong,
                        isTuan,
                        isTriet
                    },
                    borrowingApplied: false,
                    borrowedUnitIds: [],
                    holds: ['D5_NOT_ADOPTED', 'SP01_MARKER_PREDICATE_REFUSED']
                },
                B3_RUNTIME_HYBRID: {
                    d5Scope: functionId === 'tu_tuc' ? 'D5-S1' : (d5Other?.scope ?? 'D5-S3'),
                    status: functionId === 'tu_tuc' ? d5TuTuc.status : (d5Other?.result ?? 'UNRESOLVED_D5'),
                    geometryRole: 'NAVIGATION_ONLY',
                    borrowingApplied: false,
                    borrowedUnitIds: []
                }
            }
            : null;

        palaces.push({
            palaceId: String(p.id),
            functionId,
            branchId: bId,
            branchName: p.branchName,
            isThan: Boolean(p.isThan),
            isVcd,
            hostMajorStarIds: hostMajorIds,
            oppositeBranchId: oppId,
            oppositeFunctionId: oppPalace?.functionId ?? null,
            oppositeMajorStarIds: oppMajorIds,
            markers: {
                markersKnown,
                isTuan,
                isTriet,
                markerPredicateContractActive: MARKER_LEAF_CONTRACT.active
            },
            vcdBySchool
        });
    }

    const vcdFunctionIds = palaces.filter((p) => p.isVcd).map((p) => p.functionId);
    const tuanBranches = markersKnown ? palaces.filter((p) => p.markers.isTuan).map((p) => p.branchName) : [];
    const trietBranches = markersKnown ? palaces.filter((p) => p.markers.isTriet).map((p) => p.branchName) : [];

    const tuanTrietBySchool = {
        NAM_PHAI_QUANSHU: {
            doctrine: 'TIANKONG_JIEKONG_XUNKONG_CHINH_BANG_SPLIT_NO_AGE_30_WANING',
            predicateStatus: 'BLOCKED_OPERAND:marker',
            sp01Decision: 'REFUSED'
        },
        VN_TAM_HOP_TAN_BIEN: {
            doctrine: 'AGE_30_TRIET_WANING_ASYMMETRIC_INVERSION_TAM_KHONG',
            predicateStatus: 'BLOCKED_OPERAND:marker',
            sp01Decision: 'REFUSED',
            reasonCodes: ['SP01_MARKER_PREDICATE_REFUSED', 'VN_TUAN_TRIET_UNATTESTED_IN_QUANSHU']
        },
        TRUNG_CHAU: {
            doctrine: 'TU_DAI_KHONG_VONG_NO_AGE_30_WANING_NO_BRIGHTNESS_INVERSION',
            predicateStatus: 'BLOCKED_OPERAND:marker',
            sp01Decision: 'REFUSED'
        },
        BAC_PHAI_KHAM_THIEN_PHI_TINH: {
            doctrine: 'EXCLUDED_FROM_18_STAR_CORE',
            predicateStatus: 'NOT_APPLICABLE_IN_TRADITION',
            sp01Decision: 'NOT_APPLICABLE'
        },
        B3_RUNTIME_HYBRID: {
            doctrine: 'SYMMETRIC_PALACE_FLAGS_ONLY_NO_PREDICATE_AUTHORITY',
            predicateStatus: 'BLOCKED_OPERAND:marker',
            sp01Decision: 'REFUSED',
            markerLeafContract: MARKER_LEAF_CONTRACT
        }
    };

    const reasonCodes = sortedUnique([
        'D5_NOT_ADOPTED',
        'BLOCKED_OPERAND:marker',
        'SP01_MARKER_PREDICATE_REFUSED',
        ...(!markersKnown ? ['MARKER_PROVENANCE_UNKNOWN'] : [])
    ]);

    return finalizeOutput({
        dimension: 'VCD_D5_AND_TUAN_TRIET_SP01',
        status: 'UNRESOLVED',
        reasonCodes,
        ignoredCallerAuthorityFlags: ignoredFlags,
        d5Status: 'NOT_ADOPTED_HELD',
        sp01Status: 'REFUSED_MARKER_LEAF_INACTIVE',
        markersKnown,
        vcdFunctionIds,
        tuanBranches,
        trietBranches,
        tuanTrietBySchool,
        palaces,
        disputeTopicRefs: ['vcd_borrowing_rules', 'vcd_tam_khong', 'tuan_triet_mechanics'],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}

// ============================================================================
// 4. Classical Formations Comparator (D-2 / AST-v3-ext across 24 disputed specs)
// ============================================================================

const HUA_STAR_SET = new Set(TU_HOA_SLOTS);

function resolveTargetPalaceExt(chart, target) {
    if (!TARGET_IDS_EXT.has(target)) return null;
    if (target === 'than') {
        const thans = (chart.palaces ?? []).filter((p) => p.isThan === true);
        return thans.length === 1 ? thans[0] : null;
    }
    return getPalaceByFunction(chart, target) ?? null;
}

function placedBranchesOf(chart, starId) {
    return (chart.byStarId?.[starId] ?? []).map((h) => Number(h.palaceId));
}

function evalSingleHuaUnanimousD3(huaId, sourceStarId, branches, chartData, target, pathStr) {
    if (chartData.provenance?.lunarYearUncertain === true) {
        return {
            status: U,
            target,
            matched: [],
            missing: [{ leafPath: pathStr, operand: huaId, reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }],
            blocked: []
        };
    }
    const canIdx = chartData.chart?.lunar?.canIndex;
    if (!Number.isInteger(canIdx) || canIdx < 0 || canIdx >= TU_HOA_STEMS.length) {
        return {
            status: U,
            target,
            matched: [],
            missing: [{ leafPath: pathStr, operand: huaId, reasonCode: 'BIRTH_STEM_MISSING' }],
            blocked: []
        };
    }
    const outcomes = [];
    for (const pid of TU_HOA_PROFILE_IDS) {
        const carrierId = tuHoaCarrier(pid, canIdx, huaId);
        if (!carrierId) {
            outcomes.push({ status: U, reasonCode: 'TU_HOA_CARRIER_MISSING' });
            continue;
        }
        if (sourceStarId !== null && sourceStarId !== undefined && carrierId !== sourceStarId) {
            outcomes.push({ status: N, pid, carrierId });
            continue;
        }
        const hits = placedBranchesOf(chartData.chart, carrierId).filter((b) => branches.includes(b));
        if (hits.length === 0) {
            outcomes.push({ status: chartData.known(carrierId) ? N : U, pid, carrierId });
        } else {
            outcomes.push({ status: M, pid, carrierId, branchId: hits[0] });
        }
    }
    const distinct = sortedUnique(outcomes.map((o) => o.status));
    if (distinct.length === 1 && distinct[0] === M) {
        const first = outcomes[0];
        return {
            status: M,
            target,
            matched: [{ leafPath: pathStr, starId: huaId, carrierStarId: first.carrierId, branchId: first.branchId }],
            missing: [],
            blocked: []
        };
    }
    if (distinct.length === 1 && distinct[0] === N) {
        return { status: N, target, matched: [], missing: [], blocked: [] };
    }
    if (distinct.includes(M) && (distinct.includes(N) || distinct.includes(U))) {
        return {
            status: U,
            target,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand: huaId, reasonCode: 'TU_HOA_PROFILE_DISPUTED' }]
        };
    }
    return {
        status: U,
        target,
        matched: [],
        missing: [{ leafPath: pathStr, operand: huaId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
        blocked: []
    };
}

function evalStarOrHuaInBranches(starId, branches, chartData, target, pathStr) {
    if (HUA_STAR_SET.has(starId)) {
        return evalSingleHuaUnanimousD3(starId, null, branches, chartData, target, pathStr);
    }
    const hits = placedBranchesOf(chartData.chart, starId).filter((b) => branches.includes(b));
    if (hits.length > 0) {
        return {
            status: M,
            target,
            matched: [{ leafPath: pathStr, starId, branchId: hits[0] }],
            missing: [],
            blocked: []
        };
    }
    if (chartData.known(starId)) {
        return { status: N, target, matched: [], missing: [], blocked: [] };
    }
    return {
        status: U,
        target,
        matched: [],
        missing: [{ leafPath: pathStr, operand: starId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
        blocked: []
    };
}

function evalQuantifiedStarList(branches, starIds, quantifier, chartData, target, pathStr) {
    const subs = starIds.map((sid) => evalStarOrHuaInBranches(sid, branches, chartData, target, pathStr));
    const status = quantifier === 'any'
        ? kleeneOr(subs.map((s) => s.status))
        : kleeneAnd(subs.map((s) => s.status));
    return {
        status,
        target,
        matched: status === M ? subs.flatMap((s) => s.matched) : [],
        missing: status === U ? subs.flatMap((s) => s.missing) : [],
        blocked: status === U ? subs.flatMap((s) => s.blocked) : []
    };
}

function resolveZoneName(at, assignment) {
    if (typeof at === 'string') return at;
    if (isPlainRecord(at) && typeof at.convention === 'string') return assignment?.[at.convention] ?? null;
    return null;
}

function evalTreeInertV3Ext(node, chartData, assignment = {}, pathStr = '$', depth = 0, state = { nodes: 0 }) {
    state.nodes += 1;
    if (depth > TREE_LIMITS.depth || state.nodes > TREE_LIMITS.nodes || !isPlainRecord(node)) {
        return {
            status: U,
            matched: [],
            missing: [],
            blocked: [{ leafPath: pathStr, operand: 'ast_node', reasonCode: 'INVALID_OR_OVER_LIMIT_TREE' }]
        };
    }
    if (node.op === 'not') {
        const inner = evalTreeInertV3Ext(node.item, chartData, assignment, `${pathStr}.item`, depth + 1, state);
        const st = kleeneNot(inner.status);
        return {
            status: st,
            matched: [],
            missing: st === U ? inner.missing : [],
            blocked: st === U ? inner.blocked : []
        };
    }
    if (node.op === 'and' || node.op === 'or') {
        const children = (node.items ?? []).map((it, idx) =>
            evalTreeInertV3Ext(it, chartData, assignment, `${pathStr}.items[${idx}]`, depth + 1, state)
        );
        const st = node.op === 'and'
            ? kleeneAnd(children.map((c) => c.status))
            : kleeneOr(children.map((c) => c.status));
        return {
            status: st,
            matched: st === M ? children.filter((c) => c.status === M).flatMap((c) => c.matched) : [],
            missing: st === U ? children.filter((c) => c.status === U).flatMap((c) => c.missing) : [],
            blocked: st === U ? children.filter((c) => c.status === U).flatMap((c) => c.blocked) : []
        };
    }

    const { chart, known } = chartData;
    switch (node.op) {
        case 'branch': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const hit = (node.branches ?? []).map(normalizeChi).includes(normalizeChi(p.branchName));
            return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, branchId: Number(p.branchId) }] : [], missing: [], blocked: [] };
        }
        case 'stars_in_zone': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const z = resolveZoneName(node.at, assignment);
            if (!ZONES.includes(z)) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.at?.convention ?? node.at), reasonCode: 'CONVENTION_UNASSIGNED' }] };
            return evalQuantifiedStarList(zoneIds(p, z), node.starIds, node.quantifier ?? 'all', chartData, node.target, pathStr);
        }
        case 'no_major': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            if ((p.stars ?? []).some((s) => s.list === 'major' || s.category === 'chinh_tinh')) return { status: N, matched: [], missing: [], blocked: [] };
            if (MAIN_STAR_IDS.every(known)) return { status: M, matched: [{ leafPath: pathStr, branchId: Number(p.branchId) }], missing: [], blocked: [] };
            return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], blocked: [] };
        }
        case 'sole_major': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const majors = (p.stars ?? []).filter((s) => s.list === 'major' || s.category === 'chinh_tinh');
            if (majors.some((s) => s.starId !== node.starId)) return { status: N, matched: [], missing: [], blocked: [] };
            if (majors.length === 1 && majors[0].starId === node.starId) {
                if (MAIN_STAR_IDS.every(known)) return { status: M, matched: [{ leafPath: pathStr, starId: node.starId, branchId: Number(p.branchId) }], missing: [], blocked: [] };
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], blocked: [] };
            }
            if (known(node.starId)) return { status: N, matched: [], missing: [], blocked: [] };
            return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }], blocked: [] };
        }
        case 'flank_split': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const bPrev = wrapIndex(Number(p.branchId) - 1);
            const bNext = wrapIndex(Number(p.branchId) + 1);
            const [a, b] = node.starIds;
            const opt1 = kleeneAnd([
                evalStarOrHuaInBranches(a, [bPrev], chartData, node.target, pathStr).status,
                evalStarOrHuaInBranches(b, [bNext], chartData, node.target, pathStr).status
            ]);
            const opt2 = kleeneAnd([
                evalStarOrHuaInBranches(a, [bNext], chartData, node.target, pathStr).status,
                evalStarOrHuaInBranches(b, [bPrev], chartData, node.target, pathStr).status
            ]);
            const st = kleeneOr([opt1, opt2]);
            const huaDisputed = [a, b].some((sid) => HUA_STAR_SET.has(sid) && evalStarOrHuaInBranches(sid, [bPrev, bNext], chartData, node.target, pathStr).blocked.length > 0);
            return {
                status: st,
                matched: st === M ? [{ leafPath: pathStr, branchId: Number(p.branchId) }] : [],
                missing: st === U && !huaDisputed ? [{ leafPath: pathStr, operand: `${a}+${b}`, reasonCode: 'STAR_PLACEMENT_MISSING' }] : [],
                blocked: st === U && huaDisputed ? [{ leafPath: pathStr, operand: `${a}+${b}`, reasonCode: 'TU_HOA_PROFILE_DISPUTED' }] : []
            };
        }
        case 'flank_any': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const bPrev = wrapIndex(Number(p.branchId) - 1);
            const bNext = wrapIndex(Number(p.branchId) + 1);
            const left = evalQuantifiedStarList([bPrev], node.starIds, 'any', chartData, node.target, `${pathStr}@prev`);
            const right = evalQuantifiedStarList([bNext], node.starIds, 'any', chartData, node.target, `${pathStr}@next`);
            const st = kleeneAnd([left.status, right.status]);
            return {
                status: st,
                matched: st === M ? [...left.matched, ...right.matched] : [],
                missing: st === U ? [...left.missing, ...right.missing] : [],
                blocked: st === U ? [...left.blocked, ...right.blocked] : []
            };
        }
        case 'cluster': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const z = resolveZoneName(node.at, assignment);
            if (!ZONES.includes(z)) return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: String(node.at?.convention ?? node.at), reasonCode: 'CONVENTION_UNASSIGNED' }] };
            const branches = zoneIds(p, z);
            const subs = node.starIds.map((sid) => evalStarOrHuaInBranches(sid, branches, chartData, node.target, pathStr));
            const hits = subs.filter((s) => s.status === M);
            const unks = subs.filter((s) => s.status === U);
            const st = hits.length >= node.min ? M : (hits.length + unks.length < node.min ? N : U);
            return {
                status: st,
                matched: st === M ? hits.flatMap((h) => h.matched) : [],
                missing: st === U ? unks.flatMap((u) => u.missing) : [],
                blocked: st === U ? unks.flatMap((u) => u.blocked) : []
            };
        }
        case 'star_on_branch': {
            const wantedIds = (node.branches ?? []).map((b) => resolveBranchNumber(b)).filter(Boolean);
            return evalQuantifiedStarList(wantedIds, node.starIds, 'all', chartData, null, pathStr);
        }
        case 'co_host_any_palace': {
            const wantedBranches = Array.isArray(node.branches) ? node.branches.map(normalizeChi) : null;
            const cands = (chart.palaces ?? []).filter((p) => !wantedBranches || wantedBranches.includes(normalizeChi(p.branchName)));
            if (cands.length === 0) return { status: N, matched: [], missing: [], blocked: [] };
            const rows = cands.map((p) => evalQuantifiedStarList([Number(p.branchId)], node.starIds, node.quantifier ?? 'all', chartData, null, `${pathStr}@${p.id}`));
            const st = kleeneOr(rows.map((r) => r.status));
            return {
                status: st,
                matched: st === M ? rows.filter((r) => r.status === M).flatMap((r) => r.matched) : [],
                missing: st === U ? rows.filter((r) => r.status === U).flatMap((r) => r.missing).slice(0, node.starIds.length) : [],
                blocked: st === U ? rows.filter((r) => r.status === U).flatMap((r) => r.blocked) : []
            };
        }
        case 'birth_stem': {
            const stemRes = resolveStemIndexAndConflict({ lunar: chart.lunar, provenance: chartData.provenance });
            if (!stemRes.ok) {
                const isConflict = stemRes.reasonCode === 'BIRTH_STEM_FACT_CONFLICT';
                return {
                    status: U,
                    matched: [],
                    missing: isConflict ? [] : [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: stemRes.reasonCode }],
                    blocked: isConflict ? [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: stemRes.reasonCode }] : []
                };
            }
            const inSet = (node.stems ?? []).includes(stemRes.stemName);
            const pass = node.mode === 'exclude' ? !inSet : inSet;
            return { status: pass ? M : N, matched: pass ? [{ leafPath: pathStr, stem: stemRes.stemName }] : [], missing: [], blocked: [] };
        }
        case 'birth_time': {
            const hour = chart.input?.hour;
            if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'birth_time', reasonCode: 'HOUR_UNKNOWN' }], blocked: [] };
            }
            const hb = hourBranchIndex(hour);
            const hbName = DIA_CHI[hb];
            if (Array.isArray(node.branches)) {
                const hit = node.branches.map(normalizeChi).includes(normalizeChi(hbName));
                return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, hourBranch: hbName }] : [], missing: [], blocked: [] };
            }
            const policy = node.boundaryPolicy ?? 'MAO_THAN_CIVIL';
            if (policy === 'DN_AGREE_STRICT') {
                if (hb !== 1 && hb !== 7) {
                    return { status: U, matched: [], missing: [], blocked: [{ leafPath: pathStr, operand: hbName, reasonCode: 'DN_BOUNDARY_OPEN' }] };
                }
                const actual = hb === 7 ? 'DAY' : 'NIGHT';
                const hit = actual === node.bucket;
                return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, bucket: actual }] : [], missing: [], blocked: [] };
            }
            const actual = hb >= 4 && hb <= 9 ? 'DAY' : 'NIGHT';
            const hit = actual === node.bucket;
            return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, bucket: actual }] : [], missing: [], blocked: [] };
        }
        case 'gender': {
            const g = chart.input?.gender;
            if (g !== 1 && g !== -1) {
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: 'gender', reasonCode: 'GENDER_INPUT_MISSING' }], blocked: [] };
            }
            const hit = g === (node.allow === 'male' ? 1 : -1);
            return { status: hit ? M : N, matched: hit ? [{ leafPath: pathStr, gender: g }] : [], missing: [], blocked: [] };
        }
        case 'relative_offset_branch': {
            const p = resolveTargetPalaceExt(chart, node.target);
            if (!p) return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            const targetBranch = wrapIndex(Number(p.branchId) + node.offset);
            const q = node.quantifier ?? (node.starIds.length > 1 ? 'any' : 'all');
            return evalQuantifiedStarList([targetBranch], node.starIds, q, chartData, node.target, pathStr);
        }
        case 'palace_co_residence': {
            const pA = resolveTargetPalaceExt(chart, node.palaceA);
            const pB = resolveTargetPalaceExt(chart, node.palaceB);
            if (!pA || !pB) {
                const miss = !pA ? node.palaceA : node.palaceB;
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: miss, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            }
            const same = Number(pA.branchId) === Number(pB.branchId);
            return { status: same ? M : N, matched: same ? [{ leafPath: pathStr, branchId: Number(pA.branchId) }] : [], missing: [], blocked: [] };
        }
        case 'one_per_palace': {
            const pals = (node.palaces ?? []).map((t) => ({ t, p: resolveTargetPalaceExt(chart, t) }));
            if (pals.some((x) => !x.p)) {
                const miss = pals.find((x) => !x.p).t;
                return { status: U, matched: [], missing: [{ leafPath: pathStr, operand: miss, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], blocked: [] };
            }
            const perPalSubs = pals.map((x) =>
                node.starIds.map((sid) => ({
                    sid,
                    res: evalStarOrHuaInBranches(sid, [Number(x.p.branchId)], chartData, x.t, pathStr)
                }))
            );
            const matchedPerPal = perPalSubs.map((row) => row.filter((r) => r.res.status === M).map((r) => r.sid));
            const possiblePerPal = perPalSubs.map((row) => row.filter((r) => r.res.status === M || r.res.status === U).map((r) => r.sid));
            const canAssign = (lists, idx = 0, used = new Set()) => {
                if (idx === lists.length) return true;
                for (const sid of lists[idx]) {
                    if (!used.has(sid)) {
                        used.add(sid);
                        if (canAssign(lists, idx + 1, used)) return true;
                        used.delete(sid);
                    }
                }
                return false;
            };
            if (canAssign(matchedPerPal)) {
                return { status: M, matched: [{ leafPath: pathStr, palaces: [...node.palaces] }], missing: [], blocked: [] };
            }
            if (!canAssign(possiblePerPal)) {
                return { status: N, matched: [], missing: [], blocked: [] };
            }
            return {
                status: U,
                matched: [],
                missing: perPalSubs.flatMap((row) => row.flatMap((r) => r.res.missing)),
                blocked: perPalSubs.flatMap((row) => row.flatMap((r) => r.res.blocked))
            };
        }
        // Strictly fail-closed contract-gated leaves (never opened by caller flags):
        case 'brightness':
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: node.starId ?? 'brightness', reasonCode: 'BLOCKED_OPERAND:brightness' }]
            };
        case 'marker': {
            const geometryDisclosure = node.scope && node.scope !== 'UNSPECIFIED' && node.target
                ? scopedMarkerFacts(node, chartData, pathStr).status
                : 'UNSPECIFIED';
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{
                    leafPath: pathStr,
                    operand: (node.markers ?? []).join('+') || 'marker',
                    reasonCode: 'BLOCKED_OPERAND:marker',
                    inertMarkerGeometry: geometryDisclosure
                }]
            };
        }
        case 'tu_hoa': {
            const p = resolveTargetPalaceExt(chart, node.target);
            const z = resolveZoneName(node.at ?? 'target', assignment);
            const d3Probe = p && ZONES.includes(z)
                ? evalQuantifiedStarList(zoneIds(p, z), node.starIds ?? [], node.quantifier ?? 'all', chartData, node.target, pathStr).status
                : U;
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{
                    leafPath: pathStr,
                    operand: (node.starIds ?? []).join('+') || 'tu_hoa',
                    reasonCode: 'BLOCKED_OPERAND:tu_hoa',
                    d3UnanimityProbe: d3Probe
                }]
            };
        }
        case 'tu_hoa_on_star': {
            const p = resolveTargetPalaceExt(chart, node.target);
            const z = resolveZoneName(node.at ?? 'target', assignment);
            const d3Probe = p && ZONES.includes(z)
                ? evalSingleHuaUnanimousD3(node.huaId, node.sourceStarId ?? null, zoneIds(p, z), chartData, node.target, pathStr).status
                : U;
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{
                    leafPath: pathStr,
                    operand: node.huaId ?? 'tu_hoa_on_star',
                    reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star',
                    d3UnanimityProbe: d3Probe
                }]
            };
        }
        case 'temporal_limit':
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }]
            };
        case 'undefined_set':
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: node.label ?? 'undefined_set', reasonCode: 'UNDEFINED_SOURCE_SET' }]
            };
        case 'unresolved':
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: 'unresolved', reasonCode: node.reasonCode ?? 'UNRESOLVED_LEAF' }]
            };
        default:
            return {
                status: U,
                matched: [],
                missing: [],
                blocked: [{ leafPath: pathStr, operand: String(node.op), reasonCode: 'UNKNOWN_LEAF_OP' }]
            };
    }
}

function collectAstStarIds(node, out = new Set()) {
    if (!isPlainRecord(node)) return out;
    if (typeof node.starId === 'string') out.add(node.starId);
    if (typeof node.sourceStarId === 'string') out.add(node.sourceStarId);
    if (typeof node.huaId === 'string') out.add(node.huaId);
    if (Array.isArray(node.starIds)) node.starIds.forEach((s) => { if (typeof s === 'string') out.add(s); });
    if (Array.isArray(node.items)) node.items.forEach((it) => collectAstStarIds(it, out));
    if (node.item) collectAstStarIds(node.item, out);
    if (node.starCondition) collectAstStarIds(node.starCondition, out);
    return out;
}

function detectSupportingTableSensitivities(referencedStars, chart) {
    const flags = [];
    const canIdx = chart?.lunar?.canIndex;
    const gender = chart?.input?.gender;
    if (referencedStars.has('thien_khoi') || referencedStars.has('thien_viet')) {
        if (canIdx === 6) flags.push('KHOI_VIET_CANH_T1_OUTLIER_SENSITIVE');
        if (canIdx === 2 || canIdx === 3) flags.push('KHOI_VIET_BINH_DINH_WS2_LITERAL_SENSITIVE');
        if (canIdx === 7) flags.push('KHOI_VIET_TAN_UNORDERED_VERSE_SENSITIVE');
    }
    if (referencedStars.has('hoa_tinh') || referencedStars.has('linh_tinh')) {
        if (Number.isInteger(canIdx) && (gender === 1 || gender === -1)) {
            const isThuan = (canIdx % 2 === 0) === (gender === 1);
            const hb = Number.isInteger(chart?.input?.hour) ? hourBranchIndex(chart.input.hour) : null;
            if (!isThuan && hb !== 1) flags.push('HOA_LINH_DIRECTION_SCHOOL_SPLIT_SENSITIVE');
        }
        const chiIdx = chart?.lunar?.chiIndex;
        if ([12, 4, 8].includes(chiIdx) && referencedStars.has('hoa_tinh')) {
            flags.push('HOA_TINH_HOI_MAO_MUI_T1_TEXT_START_SENSITIVE');
        }
    }
    return sortedUnique(flags);
}

function evaluateOneSchoolFormationProfile(profileKey, profileEntry, chartData, isDoNotAdopt = false) {
    if (!profileEntry.present) {
        return {
            profileKey,
            present: false,
            profileStatus: 'ABSENT',
            structuralGeometryStatus: 'NOT_DEFINED_IN_SCHOOL',
            contractStatus: 'UNRESOLVED',
            conditionTruth: null,
            exclusionTruth: null,
            evidenceRef: null,
            blockedReasonCodes: [],
            missingReasonCodes: [],
            supportingPlacementSensitivities: [],
            holds: ['SCHOOL_PROFILE_ABSENT']
        };
    }

    const cond = evalTreeInertV3Ext(profileEntry.astV3Ext, chartData);
    const excl = profileEntry.exclusionAstV3Ext
        ? evalTreeInertV3Ext(profileEntry.exclusionAstV3Ext, chartData)
        : null;

    let structuralGeometryStatus;
    if (cond.status === N) {
        structuralGeometryStatus = 'DOES_NOT_APPLY';
    } else if (cond.status === M && excl && excl.status === M) {
        structuralGeometryStatus = 'STRUCTURAL_EXCLUDED_PHA_CACH';
    } else if (cond.status === M && (!excl || excl.status === N)) {
        structuralGeometryStatus = 'STRUCTURAL_MATCH';
    } else {
        structuralGeometryStatus = 'UNRESOLVED';
    }

    const blockedReasonCodes = sortedUnique([
        ...cond.blocked.map((b) => b.reasonCode),
        ...(excl ? excl.blocked.map((b) => b.reasonCode) : [])
    ]);
    const missingReasonCodes = sortedUnique([
        ...cond.missing.map((m) => m.reasonCode),
        ...(excl ? excl.missing.map((m) => m.reasonCode) : [])
    ]);

    const refStars = collectAstStarIds(profileEntry.astV3Ext);
    if (profileEntry.exclusionAstV3Ext) collectAstStarIds(profileEntry.exclusionAstV3Ext, refStars);
    const supportingPlacementSensitivities = detectSupportingTableSensitivities(refStars, chartData.chart);

    let contractStatus;
    if (isDoNotAdopt) {
        contractStatus = 'BLOCKED';
    } else if (structuralGeometryStatus === 'DOES_NOT_APPLY') {
        contractStatus = 'DOES_NOT_APPLY';
    } else if (structuralGeometryStatus === 'STRUCTURAL_EXCLUDED_PHA_CACH') {
        contractStatus = 'EXCLUDED';
    } else {
        contractStatus = 'UNRESOLVED';
    }

    const holds = sortedUnique([
        'D2_NOT_ADOPTED',
        'DISPUTED_FORMATION_TIEBREAK_REQUIRED',
        ...(isDoNotAdopt ? ['MODERN_HEURISTIC_DO_NOT_ADOPT'] : []),
        ...blockedReasonCodes
    ]);

    return {
        profileKey,
        present: true,
        profileStatus: profileEntry.profileStatus,
        structuralGeometryStatus,
        contractStatus,
        conditionTruth: cond.status,
        exclusionTruth: excl ? excl.status : 'NONE',
        evidenceRef: profileEntry.evidenceRef,
        requiredExtOps: profileEntry.requiredExtOps,
        exactMatchCount: profileEntry.exactMatchCount,
        blockedReasonCodes,
        missingReasonCodes,
        supportingPlacementSensitivities,
        holds
    };
}

function runCommittedV3Probe(v3DraftDef, preparedHandle) {
    if (!preparedHandle || !v3DraftDef) {
        return { status: 'NOT_EVALUABLE', reasonCodes: ['UNPREPARED_CHART'], matchedAnchors: [] };
    }
    const synthProbeDef = {
        ...v3DraftDef,
        definitionId: `SYNTH_PROBE_${v3DraftDef.definitionId}`,
        formationId: `synthetic_${v3DraftDef.formationId}`,
        name: `synthetic_${v3DraftDef.formationId}`,
        usage: 'synthetic_test_fixture',
        source: null,
        formulaRef: null,
        researchRef: undefined
    };
    delete synthProbeDef.researchRef;
    const sources = new Map([[synthProbeDef.definitionId, { state: 'INCOMPLETE', limitations: ['DISPUTED_DUAL_PROFILE_WITHHELD'] }]]);
    const res = evaluateFormation(synthProbeDef.definitionId, preparedHandle, {
        definitions: [synthProbeDef],
        conventions: TRUSTED_FORMATION_CONVENTIONS,
        sources
    });
    return {
        status: res.status,
        intrinsicReadingStatuses: (res.readings ?? []).map((r) => ({
            readingId: r.readingId,
            conditionStatus: r.condition?.status ?? null,
            exclusionStatus: r.exclusion?.status ?? null
        })),
        reasonCodes: [...(res.reasonCodes ?? [])],
        matchedAnchors: [...(res.matchedAnchors ?? [])]
    };
}

export function compareFormationsBySchool(chartInput, options = {}) {
    const snapIn = safeSnapshot(chartInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'CLASSICAL_FORMATIONS_D2',
            'NOT_EVALUABLE',
            [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT']
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const raw = snapIn.value;
    const opts = isPlainRecord(snapOpt.value) ? snapOpt.value : {};
    const chart = isNormalizedChartShape(raw) ? raw : (isNormalizedChartShape(raw?.chart) ? raw.chart : null);
    const provenance = isPlainRecord(raw?.provenance)
        ? raw.provenance
        : (isPlainRecord(opts.provenance) ? opts.provenance : { kind: 'ENGINE_CAST' });

    if (!chart) {
        return failClosedEnvelope('CLASSICAL_FORMATIONS_D2', 'NOT_EVALUABLE', ['INVALID_CHART_INPUT'], ignoredFlags);
    }

    const specs = loadComparativeSpecs();
    let selectedSpecs = specs.disputedFormations;
    if (Array.isArray(opts.candidateIds) || Array.isArray(opts.formationIds)) {
        const wantCand = new Set(Array.isArray(opts.candidateIds) ? opts.candidateIds : []);
        const wantForm = new Set(Array.isArray(opts.formationIds) ? opts.formationIds : []);
        selectedSpecs = specs.disputedFormations.filter(
            (s) => wantCand.has(s.candidateId) || wantForm.has(s.formationId)
        );
        const expectedCount = wantCand.size + wantForm.size;
        if (selectedSpecs.length === 0 || (wantCand.size > 0 && [...wantCand].some((id) => !specs.disputedFormations.some((s) => s.candidateId === id)))
            || (wantForm.size > 0 && [...wantForm].some((id) => !specs.disputedFormations.some((s) => s.formationId === id)))
            || expectedCount === 0) {
            return failClosedEnvelope('CLASSICAL_FORMATIONS_D2', 'NOT_EVALUABLE', ['UNKNOWN_FORMATION_SPEC'], ignoredFlags);
        }
    }

    const prepared = prepareFormationChart({ chart, provenance });
    const record = prepared.valid ? formationChartRecord(prepared.handle) : null;
    const chartData = record
        ? {
            chart: record.chart,
            known: record.known,
            markersKnown: record.markersKnown,
            provenance
        }
        : {
            chart,
            known: (starId) => provenance.kind === 'ENGINE_CAST' || (Array.isArray(provenance.castStarIds) && provenance.castStarIds.includes(starId)),
            markersKnown: provenance.kind === 'ENGINE_CAST' || provenance.markersCast === true,
            provenance
        };

    const formations = selectedSpecs.map((spec) => {
        const w1 = evaluateOneSchoolFormationProfile('W1_QUANSHU', spec.schoolProfiles.W1_QUANSHU, chartData, false);
        const t1 = evaluateOneSchoolFormationProfile('T1_TAN_BIEN', spec.schoolProfiles.T1_TAN_BIEN, chartData, false);
        const tc = evaluateOneSchoolFormationProfile('TRUNG_CHAU', spec.schoolProfiles.TRUNG_CHAU, chartData, false);
        const mod = evaluateOneSchoolFormationProfile('MODERN_HEURISTIC_DO_NOT_ADOPT', spec.schoolProfiles.MODERN_HEURISTIC_DO_NOT_ADOPT, chartData, true);
        const bacPhai = {
            profileKey: 'BAC_PHAI_KHAM_THIEN_PHI_TINH',
            present: false,
            profileStatus: 'NO_STATIC_NAMED_FORMATION_CATALOG',
            structuralGeometryStatus: 'NOT_DEFINED_IN_SCHOOL',
            contractStatus: 'UNRESOLVED',
            conditionTruth: null,
            exclusionTruth: null,
            evidenceRef: null,
            blockedReasonCodes: ['PHI_TINH_DYNAMIC_FLOW_ONLY'],
            missingReasonCodes: [],
            supportingPlacementSensitivities: [],
            holds: ['D2_NOT_ADOPTED', 'PHI_TINH_OUT_OF_NATAL_FORMATION_SCOPE']
        };

        const activeCoreStatuses = [w1, t1, tc]
            .filter((p) => p.present)
            .map((p) => p.structuralGeometryStatus);
        const distinctCore = sortedUnique(activeCoreStatuses);
        const modernDriftsFromCore = mod.present && activeCoreStatuses.length > 0 && !distinctCore.includes(mod.structuralGeometryStatus);
        const crossSchoolDivergence = distinctCore.length > 1 || modernDriftsFromCore;

        let divergenceKind;
        if (distinctCore.length > 1) {
            divergenceKind = 'CORE_SCHOOL_STRUCTURAL_SPLIT';
        } else if (modernDriftsFromCore) {
            divergenceKind = 'MODERN_HEURISTIC_DRIFT_FROM_CLASSICAL';
        } else if (distinctCore[0] === 'DOES_NOT_APPLY') {
            divergenceKind = 'UNANIMOUS_DOES_NOT_APPLY';
        } else if (distinctCore[0] === 'STRUCTURAL_MATCH') {
            divergenceKind = 'UNANIMOUS_STRUCTURAL_MATCH_HELD_BY_D2';
        } else {
            divergenceKind = 'GATED_OR_UNRESOLVED_ACROSS_SCHOOLS';
        }

        return {
            candidateId: spec.candidateId,
            formationId: spec.formationId,
            researchSpecId: spec.researchSpecId,
            nameVi: spec.nameVi,
            classicalTitleZh: spec.classicalTitleZh,
            disposition: spec.disposition,
            epistemicTag: spec.epistemicTag,
            disputeClassification: spec.disputeClassification,
            hedgingRequired: spec.hedgingRequired,
            disputeAxes: spec.disputeAxes,
            d2DecisionQuestions: spec.d2DecisionQuestions,
            spanDigests: spec.spanDigests,
            crossSchoolDivergence,
            divergenceKind,
            d2ContractStatus: 'UNRESOLVED',
            v3CommittedEngineProbe: runCommittedV3Probe(spec.v3DraftDefinition, prepared.valid ? prepared.handle : null),
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: w1,
                VN_TAM_HOP_TAN_BIEN: t1,
                TRUNG_CHAU: tc,
                BAC_PHAI_KHAM_THIEN_PHI_TINH: bacPhai,
                MODERN_HEURISTIC_DO_NOT_ADOPT: mod
            }
        };
    });

    const divergentFormationIds = formations.filter((f) => f.crossSchoolDivergence).map((f) => f.formationId);

    return finalizeOutput({
        dimension: 'CLASSICAL_FORMATIONS_D2',
        status: 'UNRESOLVED',
        reasonCodes: sortedUnique([
            'D2_NOT_ADOPTED',
            'DISPUTED_DUAL_PROFILE_TIEBREAK_PENDING',
            ...(divergentFormationIds.length > 0 ? ['CROSS_SCHOOL_FORMATION_DIVERGENCE'] : [])
        ]),
        ignoredCallerAuthorityFlags: ignoredFlags,
        d2AuthorityStatus: 'NOT_ADOPTED',
        chartPreparedValid: prepared.valid,
        evaluatedCount: formations.length,
        divergentFormationIds,
        formations,
        disputeTopicRefs: [
            'tu_phu_vu_tuong',
            'co_nguyet_dong_luong',
            'sat_pha_tham',
            'nhat_nguyet_formations',
            'vcd_tam_khong',
            'hung_cach_phi_tinh'
        ],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}

// ============================================================================
// 5. Supporting-Star Placements & Rules Comparator (Axis 2 / Axis 4.2 / Switches)
// ============================================================================

function computeHoaLinhForRule(startHoa, startLinh, hourBranch, hoaForward, linhForward) {
    const shift = hourBranch - 1;
    const hoa = wrapIndex(startHoa + (hoaForward ? shift : -shift));
    const linh = wrapIndex(startLinh + (linhForward ? shift : -shift));
    return {
        hoaBranchId: hoa,
        hoaBranchName: DIA_CHI[hoa],
        linhBranchId: linh,
        linhBranchName: DIA_CHI[linh]
    };
}

export function compareSupportingPlacementsBySchool(chartOrStemBranchInput, options = {}) {
    const snapIn = safeSnapshot(chartOrStemBranchInput);
    const snapOpt = safeSnapshot(options);
    if (!snapIn.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'SUPPORTING_PLACEMENTS',
            'NOT_EVALUABLE',
            [snapIn.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT']
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapIn.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const input = snapIn.value;
    if (!isPlainRecord(input)) {
        return failClosedEnvelope('SUPPORTING_PLACEMENTS', 'NOT_EVALUABLE', ['INVALID_SUPPORTING_INPUT'], ignoredFlags);
    }

    const specs = loadComparativeSpecs();
    const isChart = isNormalizedChartShape(input);
    const stemRes = resolveStemIndexAndConflict(input);
    const canIndex = stemRes.ok ? stemRes.stemIndex : null;
    if (!stemRes.ok && stemRes.reasonCode === 'BIRTH_STEM_FACT_CONFLICT') {
        return failClosedEnvelope('SUPPORTING_PLACEMENTS', 'UNRESOLVED', ['BIRTH_STEM_FACT_CONFLICT'], ignoredFlags);
    }

    const rawChi = isChart ? input.lunar?.chiIndex : (input.chiIndex ?? input.birthYearBranch);
    const chiIndex = resolveBranchNumber(rawChi);
    if (canIndex !== null && chiIndex !== null && (canIndex % 2 !== (chiIndex - 1) % 2)) {
        return failClosedEnvelope('SUPPORTING_PLACEMENTS', 'UNRESOLVED', ['SEXAGENARY_PARITY_CONFLICT'], ignoredFlags);
    }

    const rawHourBranch = isChart
        ? (Number.isInteger(input.input?.hour) && input.input.hour >= 0 && input.input.hour <= 23 ? hourBranchIndex(input.input.hour) : null)
        : resolveBranchNumber(input.hourBranch);
    const gender = isChart ? input.input?.gender : input.gender;
    const validGender = gender === 1 || gender === -1 ? gender : null;
    const menhBranchId = isChart ? resolveBranchNumber(input.menhPalaceId) : resolveBranchNumber(input.menhBranchId);

    const divergentTopics = [];

    // 1. Khôi / Việt
    let khoiVietComparison;
    if (canIndex === null) {
        khoiVietComparison = { status: 'UNRESOLVED', reasonCodes: [stemRes.reasonCode ?? 'BIRTH_STEM_MISSING'] };
    } else {
        const tables = SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex;
        const mapPair = (row) => ({
            khoiBranchId: row.khoi[canIndex],
            khoiBranchName: DIA_CHI[row.khoi[canIndex]],
            vietBranchId: row.viet[canIndex],
            vietBranchName: DIA_CHI[row.viet[canIndex]]
        });
        const b3Pair = mapPair(tables.B3_RUNTIME_HYBRID);
        const mingPair = mapPair(tables.NAM_PHAI_QUANSHU_MING_FLANK);
        const qingPair = mapPair(tables.NAM_PHAI_QUANSHU_QING_WS2_LITERAL);
        const t1Pair = mapPair(tables.VN_TAM_HOP_TAN_BIEN);
        const tcPair = mapPair(tables.TRUNG_CHAU);
        const qs1Pair = mapPair(tables.EXTERNAL_QS1_SWAPPED_TAN);

        const pairKeys = sortedUnique([
            `${mingPair.khoiBranchId}:${mingPair.vietBranchId}`,
            `${qingPair.khoiBranchId}:${qingPair.vietBranchId}`,
            `${t1Pair.khoiBranchId}:${t1Pair.vietBranchId}`,
            `${tcPair.khoiBranchId}:${tcPair.vietBranchId}`,
            `${qs1Pair.khoiBranchId}:${qs1Pair.vietBranchId}`
        ]);
        const hasDivergence = pairKeys.length > 1 || canIndex === 7;
        if (hasDivergence) divergentTopics.push('khoi_viet');

        khoiVietComparison = {
            status: hasDivergence ? 'CROSS_SCHOOL_DIVERGENT' : 'CONVERGENT_ON_CORE_TABLES',
            stemIndex: canIndex,
            stemName: TU_HOA_STEMS[canIndex],
            hasBranchDivergence: hasDivergence,
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: {
                    mingFlankWitness: {
                        ...mingPair,
                        orderStatus: canIndex === 7 ? 'UNORDERED_PAIR_IN_VERSE' : 'DETERMINATE'
                    },
                    qingWs2LiteralWitness: {
                        ...qingPair,
                        anomalyFlag: (canIndex === 2 || canIndex === 3) ? 'WS2_PIG_DOG_LITERAL_CONFLICTS_WITH_F30_FLANK' : null
                    }
                },
                VN_TAM_HOP_TAN_BIEN: {
                    ...t1Pair,
                    outlierFlag: canIndex === 6 ? 'T1_CANH_NGO_DAN_OUTLIER' : null
                },
                TRUNG_CHAU: tcPair,
                BAC_PHAI_KHAM_THIEN_PHI_TINH: { status: 'EXCLUDED_FROM_18_STAR_CORE' },
                B3_RUNTIME_HYBRID: b3Pair,
                EXTERNAL_QS1_REFERENCE: qs1Pair
            }
        };
    }

    // 2. Hỏa Tinh / Linh Tinh
    let hoaLinhComparison;
    if (chiIndex === null || rawHourBranch === null) {
        hoaLinhComparison = { status: 'UNRESOLVED', reasonCodes: ['YEAR_BRANCH_OR_HOUR_MISSING'] };
    } else {
        const triadEntry = Object.entries(SUPPORTING_PLACEMENT_PROFILES.hoaLinhTriadStarts)
            .find(([, v]) => v.branches.includes(chiIndex));
        const [triadKey, triad] = triadEntry;
        const isThuan = canIndex !== null && validGender !== null
            ? ((canIndex % 2 === 0) === (validGender === 1))
            : null;

        const b3Runtime = isThuan !== null
            ? computeHoaLinhForRule(triad.quanshuHoa, triad.quanshuLinh, rawHourBranch, isThuan, !isThuan)
            : null;
        const t1Printed = isThuan !== null
            ? computeHoaLinhForRule(triad.t1TextHoa, triad.t1TextLinh, rawHourBranch, isThuan, !isThuan)
            : null;
        const iztroForward = computeHoaLinhForRule(triad.quanshuHoa, triad.quanshuLinh, rawHourBranch, true, true);

        const branchDiffers = Boolean(
            (b3Runtime && (b3Runtime.hoaBranchId !== iztroForward.hoaBranchId || b3Runtime.linhBranchId !== iztroForward.linhBranchId))
            || (b3Runtime && t1Printed && b3Runtime.hoaBranchId !== t1Printed.hoaBranchId)
        );
        divergentTopics.push('hoa_linh');

        hoaLinhComparison = {
            status: 'DISPUTED_DIRECTION_AND_START',
            triadGroup: triadKey,
            hourBranchId: rawHourBranch,
            hourBranchName: DIA_CHI[rawHourBranch],
            yinYangAlignedForward: isThuan,
            hasConcreteBranchShiftOnChart: branchDiffers,
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: {
                    status: 'UNRESOLVED_COUNTING_DIRECTION_OMITTED_IN_SOURCE',
                    startHoaBranchName: DIA_CHI[triad.quanshuHoa],
                    startLinhBranchName: DIA_CHI[triad.quanshuLinh],
                    reasonCodes: ['QUANSHU_DIRECTION_SILENT']
                },
                VN_TAM_HOP_TAN_BIEN: isThuan !== null
                    ? {
                        status: triad.disputedHoaStart ? 'DISPUTED_T1_TEXT_DAN_VS_DAU_HW09' : 'DETERMINATE_IS_THUAN_RULE',
                        t1PrintedLiteralPlacement: t1Printed,
                        quanshuStartWithT1DirectionPlacement: b3Runtime
                    }
                    : { status: 'UNRESOLVED', reasonCodes: ['GENDER_OR_STEM_MISSING'] },
                TRUNG_CHAU: {
                    status: 'UNRESOLVED_CONFLICTING_SECONDARY_SUMMARIES',
                    reasonCodes: ['PRIMARY_TRUNG_CHAU_PLACEMENT_UNVERIFIED_IN_B3']
                },
                BAC_PHAI_KHAM_THIEN_PHI_TINH: { status: 'EXCLUDED_FROM_18_STAR_CORE' },
                B3_RUNTIME_HYBRID: b3Runtime ?? { status: 'UNRESOLVED', reasonCodes: ['GENDER_OR_STEM_MISSING'] },
                IZTRO_DEFAULT: {
                    status: 'FORWARD_BOTH_DOC_EXAMPLE',
                    ...iztroForward
                }
            }
        };
    }

    // 3. Lưu Hà (OD-CALC-LH-01)
    let luuHaComparison;
    if (canIndex === null) {
        luuHaComparison = { status: 'UNRESOLVED', reasonCodes: ['BIRTH_STEM_MISSING'] };
    } else {
        const t1Branch = SUPPORTING_PLACEMENT_PROFILES.luuHaByStemIndex.t1TanBien831[canIndex];
        const legacyBranch = SUPPORTING_PLACEMENT_PROFILES.luuHaByStemIndex.b3LegacyInitial[canIndex];
        if (t1Branch !== legacyBranch) divergentTopics.push('luu_ha');
        luuHaComparison = {
            status: 'COMPARED',
            stemName: TU_HOA_STEMS[canIndex],
            divergesFromLegacyEngine: t1Branch !== legacyBranch,
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: { status: 'UNATTESTED_IN_QUANSHU_NATAL_TABLES' },
                VN_TAM_HOP_TAN_BIEN: { branchId: t1Branch, branchName: DIA_CHI[t1Branch], tableId: 't1-tan-bien-8-31' },
                TRUNG_CHAU: { status: 'NOT_PINNED_IN_B3' },
                BAC_PHAI_KHAM_THIEN_PHI_TINH: { status: 'EXCLUDED_FROM_18_STAR_CORE' },
                B3_RUNTIME_HYBRID: { branchId: t1Branch, branchName: DIA_CHI[t1Branch], legacyComparatorBranchName: DIA_CHI[legacyBranch] }
            }
        };
    }

    // 4. Thiên Không vs Địa Không (year-branch vs hour-branch identity)
    const thienKhongYearBranch = chiIndex !== null ? wrapIndex(chiIndex + 1) : null;
    const diaKhongHourBranch = rawHourBranch !== null ? wrapIndex(12 - (rawHourBranch - 1)) : null;
    if (thienKhongYearBranch !== null && diaKhongHourBranch !== null && thienKhongYearBranch !== diaKhongHourBranch) {
        divergentTopics.push('thien_khong_vs_dia_khong');
    }
    const thienKhongComparison = {
        status: 'IDENTITY_SPLIT_ACROSS_SCHOOLS',
        yearBranchThienKhong: thienKhongYearBranch ? { branchId: thienKhongYearBranch, branchName: DIA_CHI[thienKhongYearBranch] } : null,
        hourBranchDiaKhong: diaKhongHourBranch ? { branchId: diaKhongHourBranch, branchName: DIA_CHI[diaKhongHourBranch] } : null,
        bySchoolProfile: {
            NAM_PHAI_QUANSHU: { rule: 'TIANKONG_EQUALS_HOUR_BASED_DIA_KHONG_PENDING_HW3_B_02' },
            VN_TAM_HOP_TAN_BIEN: { rule: 'YEAR_BRANCH_THAI_TUE_PLUS_1_SEPARATE_FROM_DIA_KHONG' },
            TRUNG_CHAU: { rule: 'SEPARATE_YEAR_BRANCH_THIEN_KHONG_IN_TU_DAI_KHONG_VONG' },
            BAC_PHAI_KHAM_THIEN_PHI_TINH: { rule: 'EXCLUDED_FROM_18_STAR_CORE' },
            B3_RUNTIME_HYBRID: { rule: 'PLACES_BOTH_SEPARATELY_HOLDS_INTERPRETATION_WITHHELD' }
        }
    };

    // 5. Thiên Thương / Thiên Sứ & Chủ Mệnh / Văn Tinh
    const isThuanForSwap = canIndex !== null && validGender !== null ? ((canIndex % 2 === 0) === (validGender === 1)) : null;
    if (isThuanForSwap === false) divergentTopics.push('thien_thuong_thien_su');
    if (chiIndex !== null && menhBranchId !== null && chiIndex !== menhBranchId) divergentTopics.push('chu_menh');
    if (canIndex === 8) divergentTopics.push('van_tinh_nham');

    const minorSwitchComparison = {
        thienThuongThienSu: {
            namPhaiAndVnTamHopAndB3: { thienThuongFunction: 'no_boc', thienSuFunction: 'tat_ach' },
            trungChau: isThuanForSwap === null
                ? { status: 'UNRESOLVED_MISSING_STEM_OR_GENDER' }
                : (isThuanForSwap
                    ? { thienThuongFunction: 'no_boc', thienSuFunction: 'tat_ach', swapped: false }
                    : { thienThuongFunction: 'tat_ach', thienSuFunction: 'no_boc', swapped: true })
        },
        chuMenh: {
            byYearChiDefault: chiIndex ? SUPPORTING_PLACEMENT_PROFILES.chuMenhByBranchId[chiIndex] : null,
            byMenhChiVariant: menhBranchId ? SUPPORTING_PLACEMENT_PROFILES.chuMenhByBranchId[menhBranchId] : null
        },
        vanTinhOnNham: canIndex === 8
            ? { b3DefaultBranch: 'Dần', variantBranch: 'Dậu', divergent: true }
            : { applicableOnStem: false }
    };

    return finalizeOutput({
        dimension: 'SUPPORTING_PLACEMENTS',
        status: 'COMPARED_ISOLATED_FROM_RUNTIME',
        reasonCodes: sortedUnique(divergentTopics.length > 0 ? ['CROSS_SCHOOL_SUPPORTING_DIVERGENCE'] : []),
        ignoredCallerAuthorityFlags: ignoredFlags,
        divergentTopics: sortedUnique(divergentTopics),
        khoiViet: khoiVietComparison,
        hoaLinh: hoaLinhComparison,
        luuHa: luuHaComparison,
        thienKhongIdentity: thienKhongComparison,
        minorSchoolSwitches: minorSwitchComparison,
        disputeTopicRefs: ['khoi_viet', 'hoa_linh_tham', 'chu_menh_chu_than', 'giai_tinh_neutralization'],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}

// ============================================================================
// 6. Temporal Rules Comparator (D-7: Đại Hạn, Tiểu Hạn, Lưu Thái Tuế / Lưu Niên)
// ============================================================================

export function compareTemporalRulesBySchool(chartInput, temporalQuery = {}, options = {}) {
    const snapChart = safeSnapshot(chartInput);
    const snapQuery = safeSnapshot(temporalQuery);
    const snapOpt = safeSnapshot(options);
    if (!snapChart.ok || !snapQuery.ok || !snapOpt.ok) {
        return failClosedEnvelope(
            'TEMPORAL_RULES_D7',
            'NOT_EVALUABLE',
            [snapChart.reasonCode ?? snapQuery.reasonCode ?? snapOpt.reasonCode ?? 'INVALID_CALLER_INPUT'],
            [],
            { d7Status: 'NOT_ADOPTED_UNRESOLVED', periodReadingStatus: 'WITHHELD' }
        );
    }
    const ignoredFlags = sortedUnique([
        ...collectSpoofedAuthorityFlags(snapChart.value),
        ...collectSpoofedAuthorityFlags(snapQuery.value),
        ...collectSpoofedAuthorityFlags(snapOpt.value)
    ]);

    const chart = snapChart.value;
    const query = isPlainRecord(snapQuery.value) ? snapQuery.value : {};
    if (!isNormalizedChartShape(chart)) {
        return failClosedEnvelope(
            'TEMPORAL_RULES_D7',
            'NOT_EVALUABLE',
            ['INVALID_CHART_INPUT'],
            ignoredFlags,
            { d7Status: 'NOT_ADOPTED_UNRESOLVED', periodReadingStatus: 'WITHHELD' }
        );
    }

    const specs = loadComparativeSpecs();
    const menhBranchId = resolveBranchNumber(chart.menhPalaceId);
    const cucNumber = chart.cuc?.number ?? null;
    const canIndex = chart.lunar?.canIndex ?? null;
    const chiIndex = chart.lunar?.chiIndex ?? null;
    const canName = Number.isInteger(canIndex) && canIndex >= 0 && canIndex < 10 ? THIEN_CAN[canIndex] : null;
    const chiName = Number.isInteger(chiIndex) && chiIndex >= 1 && chiIndex <= 12 ? DIA_CHI[chiIndex] : null;
    const gender = [1, -1].includes(query.gender) ? query.gender : ([1, -1].includes(chart.input?.gender) ? chart.input.gender : null);
    const nominalAge = Number.isInteger(query.nominalAge) && query.nominalAge >= 1 && query.nominalAge <= 120 ? query.nominalAge : null;
    const viewingBranchId = resolveBranchNumber(query.viewingYearBranch ?? query.viewingBranchId ?? null);

    // 1. Đại Vận / Đại Hạn (DV-1 Classical Adjacent vs DV-4 Modern Mệnh)
    let daiVanLayer;
    if (nominalAge === null || menhBranchId === null || !CUC_SO_MAP[cucNumber] || !canName || !chiName || gender === null) {
        daiVanLayer = {
            resolvedLayerStatus: 'UNRESOLVED',
            reasonCodes: ['D7_NOT_ADOPTED', 'NOMINAL_AGE_OR_NATAL_FACTS_MISSING'],
            branchShiftDetected: null,
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: { anchorRule: 'DV1_ADJACENT_PALACE', status: 'UNRESOLVED_INPUT_MISSING' },
                VN_TAM_HOP_TAN_BIEN: { anchorRule: 'DV4_MENH_OR_DV1_ADJACENT_DUAL_RECORDED', status: 'UNRESOLVED_INPUT_MISSING' },
                TRUNG_CHAU: { anchorRule: 'DV4_MENH_PALACE_WITH_12_PALACE_ROTATION', status: 'BLOCKED_D7' },
                BAC_PHAI_KHAM_THIEN_PHI_TINH: { anchorRule: 'DV4_MENH_PALACE_WITH_DECADE_PHI_HOA', status: 'BLOCKED_D7' },
                IZTRO_DEFAULT: { anchorRule: 'DV4_MENH_PALACE', status: 'UNRESOLVED_INPUT_MISSING' }
            }
        };
    } else {
        const lunarMonth = Number.isInteger(chart.lunar?.lunarMonth) ? chart.lunar.lunarMonth : 1;
        const lunarDay = Number.isInteger(chart.lunar?.lunarDay) ? chart.lunar.lunarDay : 15;
        const isLeapMonth = Boolean(chart.lunar?.isLeapMonth);
        const dv1Raw = classicalMajorPeriod({
            menhBranchId,
            cucNumber,
            birthYearStem: canName,
            gender,
            nominalAge,
            natalLunar: { lunarMonth, lunarDay, isLeapMonth }
        });
        const dv4Raw = modernMajorPeriod({
            menhBranchId,
            cucNumber,
            birthYearBranch: chiName,
            gender,
            nominalAge
        });

        const dv1Branch = dv1Raw?.branch ?? null;
        const dv4Branch = dv4Raw && !dv4Raw.reason ? dv4Raw.branch : null;
        const dv4BranchId = dv4Branch ? resolveBranchNumber(dv4Branch) : null;
        const candidateDecadeStem = dv4BranchId !== null ? modernMajorStem({ birthYearStemIndex: canIndex, selectedBranchId: dv4BranchId }) : null;
        const branchShiftDetected = Boolean(dv1Branch && dv4Branch && dv1Branch !== dv4Branch);

        daiVanLayer = {
            resolvedLayerStatus: 'UNRESOLVED',
            nominalAge,
            branchShiftDetected,
            reasonCodes: sortedUnique([
                'D7_NOT_ADOPTED',
                ...(branchShiftDetected ? ['DV1_VS_DV4_DECADE_PALACE_SHIFT'] : []),
                ...(dv1Raw?.status === 'BLOCKED' ? [dv1Raw.reason] : [])
            ]),
            bySchoolProfile: {
                NAM_PHAI_QUANSHU: {
                    profileId: CLASSICAL_MAJOR_PROFILE,
                    anchorRule: 'DV1_ADJACENT_PALACE',
                    adoptionStatus: 'NOT_ADOPTED',
                    calculationStatus: dv1Raw.status,
                    branch: dv1Branch,
                    startAge: dv1Raw.startAge ?? null,
                    endAge: dv1Raw.endAge ?? null,
                    startAgeProvenance: 'UNVERIFIED_AI_CHART_READ_HW06_OPEN',
                    childhoodRule: 'DONG_HAN_1_TO_6_OPEN_U12',
                    decadeTuHoa: 'NONE_IN_TRADITION'
                },
                VN_TAM_HOP_TAN_BIEN: {
                    anchorRule: 'METHOD1_DV4_MENH_P20_AND_METHOD2_DV1_ADJACENT_P21',
                    adoptionStatus: 'NOT_ADOPTED',
                    method1MenhBranch: dv4Branch,
                    method2AdjacentBranch: dv1Branch,
                    childhoodRule: 'DONG_HAN_1_TO_12_SWITCH_AT_13_P239',
                    decadeTuHoa: 'NONE_IN_TRADITION'
                },
                TRUNG_CHAU: {
                    anchorRule: 'DV4_MENH_PALACE',
                    adoptionStatus: 'BLOCKED_IN_B3',
                    candidateBranch: dv4Branch,
                    rotates12FunctionPalaces: true,
                    decadeTuHoa: 'DECADE_STEM_FULL_LUU_HOA_BLOCKED_IN_B3',
                    candidateDecadeStem
                },
                BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                    anchorRule: 'DV4_MENH_PALACE',
                    adoptionStatus: 'BLOCKED_IN_B3',
                    candidateBranch: dv4Branch,
                    rotates12FunctionPalaces: true,
                    decadeTuHoa: 'DECADE_PALACE_STEM_PHI_HOA_BLOCKED_IN_B3',
                    candidateDecadeStem
                },
                IZTRO_DEFAULT: {
                    profileId: MODERN_MAJOR_PROFILE,
                    anchorRule: 'DV4_MENH_PALACE',
                    adoptionStatus: 'NOT_ADOPTED',
                    branch: dv4Branch,
                    startAge: dv4Raw?.decadeStartAge ?? null,
                    endAge: dv4Raw?.decadeEndAge ?? null,
                    candidateDecadeStem,
                    decadeMutagensStatus: 'BLOCKED_BY_D3_L10_AND_D7'
                }
            }
        };
    }

    // 2. Tiểu Vận / Tiểu Hạn
    const minorBranch = (nominalAge !== null && chiName && gender !== null)
        ? modernMinorBranch({ birthYearBranch: chiName, gender, nominalAge })
        : null;

    const tieuVanLayer = {
        resolvedLayerStatus: 'UNRESOLVED',
        nominalAge,
        reasonCodes: sortedUnique([
            'D7_NOT_ADOPTED',
            'TIEU_VAN_CLASSICAL_BLOCKED_U12',
            ...(minorBranch === null ? ['NOMINAL_AGE_OR_NATAL_FACTS_MISSING'] : [])
        ]),
        bySchoolProfile: {
            NAM_PHAI_QUANSHU: {
                anchorRule: 'YEAR_BRANCH_TRIAD_OPPOSITE_CHEN_XU_WEI_CHOU',
                classicalImplementationStatus: 'BLOCKED_U12_CHILDHOOD_HANDOVER_OPEN',
                candidateAdultBranch: minorBranch,
                priorityHierarchy: 'NONE_STATED_TI08'
            },
            VN_TAM_HOP_TAN_BIEN: {
                anchorRule: 'YEAR_BRANCH_TRIAD_SEX_DIRECTION',
                candidateBranch: minorBranch,
                priorityHierarchy: 'DAI_GT_TIEU_GT_NGUYET_TI09_ONLY_IN_T1',
                luuNienConflationWarning: 'T1_P268_CONFLATION_REJECTED_IN_B3'
            },
            TRUNG_CHAU: {
                anchorRule: 'YEAR_BRANCH_TRIAD_FROM_AGE_1',
                candidateBranch: minorBranch,
                priorityHierarchy: 'SUBORDINATE_TO_DAI_HAN_AND_LUU_NIEN'
            },
            BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                anchorRule: 'DISCARDED_IN_TRADITION',
                candidateBranch: null,
                status: 'NOT_APPLICABLE_IN_TRADITION'
            },
            IZTRO_DEFAULT: {
                profileId: MODERN_MINOR_PROFILE,
                adoptionStatus: 'NOT_ADOPTED',
                branch: minorBranch
            }
        }
    };

    // 3. Lưu Thái Tuế vs Rotating Lưu Niên (LN-1 vs LN-3 / LN-4)
    const viewingPalace = viewingBranchId !== null
        ? (chart.palaces.find((p) => Number(p.branchId) === viewingBranchId) ?? null)
        : null;
    const matchesNatalMenh = Boolean(viewingPalace && viewingPalace.functionId === 'menh');

    const luuNienLayer = {
        resolvedLayerStatus: 'UNRESOLVED',
        luuNienGenericStatus: 'BLOCKED',
        viewingYearBranchId: viewingBranchId,
        viewingYearBranchName: viewingBranchId ? DIA_CHI[viewingBranchId] : null,
        natalFunctionAtViewingBranch: viewingPalace?.functionId ?? null,
        matchesNatalMenh,
        reasonCodes: sortedUnique([
            'D7_NOT_ADOPTED',
            'GENERIC_LUU_NIEN_NOT_IMPLEMENTED',
            'LN3_LN4_PALACE_ROTATION_BLOCKED',
            'ANNUAL_TU_HOA_BLOCKED_TC45_U01',
            ...(viewingBranchId === null ? ['VIEWING_YEAR_BRANCH_NOT_SUPPLIED'] : [])
        ]),
        bySchoolProfile: {
            NAM_PHAI_QUANSHU: {
                modelId: 'LN-1',
                conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
                adoptionStatus: 'NOT_ADOPTED',
                rotates12FunctionPalaces: false,
                annualTuHoa: 'NONE_NATAL_HOA_ONLY',
                p7T01Eligibility: viewingBranchId === null
                    ? 'VIEWING_YEAR_MISSING'
                    : (matchesNatalMenh ? 'WITHIN_NARROW_P7_T01_SCOPE_CONTRACT_PENDING' : 'OUTSIDE_P7_T01_SCOPE'),
                executionStatus: 'DENIED_D7_OPEN'
            },
            VN_TAM_HOP_TAN_BIEN: {
                modelId: 'LN-1',
                adoptionStatus: 'NOT_ADOPTED',
                rotates12FunctionPalaces: false,
                annualTuHoa: 'NONE_EXPLICITLY_OMITTED_TC46',
                annualMaProposalStatus: 'PROPOSED_P7_T05_NOT_ADOPTED'
            },
            TRUNG_CHAU: {
                modelId: 'LN-3',
                adoptionStatus: 'BLOCKED',
                rotates12FunctionPalaces: true,
                annualTuHoa: 'VIEWING_YEAR_STEM_FULL_LUU_TU_HOA_BLOCKED_IN_B3',
                reasonCodes: ['LN3_ROTATING_12_PALACES_BLOCKED', 'TH2_ANNUAL_TU_HOA_BLOCKED']
            },
            BAC_PHAI_KHAM_THIEN_PHI_TINH: {
                modelId: 'LN-4',
                adoptionStatus: 'BLOCKED',
                rotates12FunctionPalaces: true,
                annualTuHoa: 'MULTI_LAYER_PHI_TINH_AND_TU_HOA_BLOCKED_IN_B3',
                reasonCodes: ['LN4_PHI_TINH_ROTATION_BLOCKED', 'TH2_ANNUAL_TU_HOA_BLOCKED']
            },
            B3_RUNTIME_HYBRID: {
                luuThaiTueStatus: 'CANDIDATE_NOT_ADOPTED_D7',
                luuNienGenericStatus: 'BLOCKED',
                annualTuHoaStatus: 'BLOCKED'
            }
        }
    };

    return finalizeOutput({
        dimension: 'TEMPORAL_RULES_D7',
        status: 'UNRESOLVED',
        d7Status: 'NOT_ADOPTED_UNRESOLVED',
        periodReadingStatus: 'WITHHELD',
        publicReleaseAllowed: false,
        reasonCodes: sortedUnique([
            'D7_NOT_ADOPTED',
            'BLOCKED_OPERAND:temporal_limit',
            ...daiVanLayer.reasonCodes,
            ...tieuVanLayer.reasonCodes,
            ...luuNienLayer.reasonCodes
        ]),
        ignoredCallerAuthorityFlags: ignoredFlags,
        coreTraditionsCompared: CORE_SCHOOL_PROFILE_IDS,
        schoolDescriptors: Object.fromEntries(CORE_SCHOOL_PROFILE_IDS.map((id) => [id, SCHOOL_PROFILES[id].profileId])),
        layers: {
            DAI_VAN: daiVanLayer,
            TIEU_VAN: tieuVanLayer,
            LUU_THAI_TUE_AND_LUU_NIEN: luuNienLayer
        },
        disputeTopicRefs: ['dai_van_start_span', 'tieu_van_anchors', 'luu_nien_thai_tue_layers'],
        specRevisionDigest: specs.specRevisionDigest,
        governance: GOVERNANCE_LOCKS,
        isolation: ISOLATION_TAG,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        winnerProfileId: null
    });
}
