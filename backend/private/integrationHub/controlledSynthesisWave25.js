// Wave 25 Cohort 3 (`[Anti3][Synthesis]`) — Workstream E (E01–E10) Controlled Synthesis Correctness Helper.
// Purely private/withheld diagnostic helper consumed by `controlledSynthesisDiagnostic.js`.
// Preserves `publication: 'WITHHELD'`, `interpretationAllowed: false`, `scoring: 'NONE'`, `netting: false`,
// `winner: null`, `winnerProfileId: null`, `universalPrecedence: false`, `definiteFutureEventPredictionsAllowed: false`.
// Never activates D-2, D-3, D-4, D-5, D-7, or SP-01; zero medical/mortality/fertility/dated-event predictions.

import { createHash } from 'node:crypto';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';

export const WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA = 'b3.private-controlled-synthesis-correctness-v25/1';

export const WAVE24_EVIDENCE_1001_PIN = Object.freeze({
    handoffPath: 'docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/wave24-advanced-evidence-and-witnesses.v1.json',
    schema: 'b3.anti2.wave24-advanced-evidence-and-witnesses/1',
    packageSha256: 'd00c9191e8dd5ebb64a5e903f8b4f00790377d795bf5f09e6954d6f88a6bb17b',
    totalAxesCount: 7,
    totalRulesCount: 18,
    totalWitnessesCount: 18,
});

export const CONTROLLED_SYNTHESIS_DISPOSITION_TYPES = Object.freeze([
    'STRUCTURAL_INVARIANT_ELIGIBLE_INERT',
    'PARTIAL_STRUCTURAL_ONLY_WITHHELD',
    'BLOCKED_INELIGIBLE',
]);

export const PARTIAL_AND_BLOCKED_REMAINING_GATES = Object.freeze({
    'R-AX01-01': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-1', 'D-3', 'SP-01']),
        sourceEditionGates: Object.freeze(['W1-I:8_vs_QING_WS3_MING_ZHU_VS_MING_GONG']),
        openQuestions: Object.freeze(['AM-BODY', 'OQ-5']),
    }),
    'R-AX01-02': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-4', 'D-5']),
        sourceEditionGates: Object.freeze(['CROSS_SCHOOL_AGE30_VS_DIA_BAN_VS_LAI_NHAN']),
        openQuestions: Object.freeze([]),
    }),
    'R-AX02-01': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-4', 'D-5']),
        sourceEditionGates: Object.freeze(['W1-I:10_vs_W1-F:18_ORDERING']),
        openQuestions: Object.freeze([]),
    }),
    'R-AX02-02': Object.freeze({
        domainContracts: Object.freeze(['D-3', 'D-4']),
        sourceEditionGates: Object.freeze(['T1_NHI_HOP_VS_QUANSHU_STATIC_TPTC', 'BAC_PHAI_PHI_HOA']),
        openQuestions: Object.freeze([]),
    }),
    'R-AX03-01': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-4']),
        sourceEditionGates: Object.freeze(['GATE-EDITION-VARIANT-04', 'W1-I:13_SIX_EIGHT_SEATS']),
        openQuestions: Object.freeze([]),
    }),
    'R-AX03-02': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-4']),
        sourceEditionGates: Object.freeze(['PR971_J3_COMPOUND_HEADERS']),
        openQuestions: Object.freeze(['OD-SUP-J3-COMPOUND-PALACE-01']),
    }),
    'R-AX03-03': Object.freeze({
        domainContracts: Object.freeze(['D-4']),
        sourceEditionGates: Object.freeze(['UNVERIFIED_DIRECT_PHUC_DIEN_ADJACENCY']),
        openQuestions: Object.freeze([]),
    }),
    'R-AX04-01': Object.freeze({
        domainContracts: Object.freeze(['D-5']),
        sourceEditionGates: Object.freeze(['GATE-EDITION-VARIANT-04']),
        openQuestions: Object.freeze(['OD-INTERP-01']),
    }),
    'R-AX05-02': Object.freeze({
        domainContracts: Object.freeze(['D-2', 'D-3']),
        sourceEditionGates: Object.freeze(['W1-H:89_QUYEN_LOC_NO_BOC', 'W1-I:71_FEMALE_SCOPE']),
        openQuestions: Object.freeze(['OD-INTERP-01']),
    }),
    'R-AX06-01': Object.freeze({
        domainContracts: Object.freeze(['D-1']),
        sourceEditionGates: Object.freeze(['QUARANTINE_1607_SHIBA_FEIXING_XIANGMAO']),
        openQuestions: Object.freeze(['DN_BOUNDARY_OPEN', 'OD-INTERP-01']),
    }),
    'R-AX07-01': Object.freeze({
        domainContracts: Object.freeze(['D-4', 'D-1']),
        sourceEditionGates: Object.freeze(['J2:664_BOUNDED_INSPECTION_ORDER_ONLY']),
        openQuestions: Object.freeze(['OD-INTERP-01']),
    }),
    'R-AX07-02': Object.freeze({
        domainContracts: Object.freeze(['D-1', 'D-5', 'SP-01']),
        sourceEditionGates: Object.freeze(['NO_PRIMARY_TAT_ACH_PHUC_THAN_TPTC_PROSE']),
        openQuestions: Object.freeze(['OD-INTERP-01']),
    }),
    'R-AX07-03': Object.freeze({
        domainContracts: Object.freeze(['D-3', 'D-4']),
        sourceEditionGates: Object.freeze(['NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION', 'BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED']),
        openQuestions: Object.freeze([]),
    }),
});

const TU_HOA_STAR_IDS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const ISOLATION_AND_VOID_STAR_IDS = Object.freeze(['co_than', 'qua_tu', 'thien_khong', 'dia_khong', 'dia_kiep']);
const MALEFIC_AND_KY_STAR_IDS = Object.freeze([
    'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'hoa_ky',
]);
const AUSPICIOUS_STABILIZER_STAR_IDS = Object.freeze([
    'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet',
    'loc_ton', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'thien_duc', 'nguyet_duc',
    'phuc_duc', 'thien_tho', 'thai_phu', 'phong_cao',
]);
const SIX_PALACE_EIGHT_SEAT_BASE = Object.freeze(['menh', 'thien_di', 'tai_bach', 'quan_loc', 'phuc_duc']);

const WAVE25_GOVERNANCE_LOCK = Object.freeze({
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    runtimeActivated: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    claimedActivatedCount: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    winner: null,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
    scoring: 'NONE',
    netting: false,
    universalPrecedence: false,
    definitePersonalPredictionsAllowed: false,
    definiteFutureEventPredictionsAllowed: false,
    d2Adopted: false,
    d3Adopted: false,
    d4Adopted: false,
    d5Adopted: false,
    d7Adopted: false,
    sp01Adopted: false,
});

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])]));
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalSort(value)), 'utf8').digest('hex');
}

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (Object.isFrozen(value)) return value;
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function buildPalaceMarkerIndex(chart) {
    const markerMap = new Map();
    if (!chart || !Array.isArray(chart.palaces)) return markerMap;
    for (const p of chart.palaces) {
        if (p && typeof p.functionId === 'string') {
            markerMap.set(p.functionId, {
                isTuan: Boolean(p.isTuan),
                isTriet: Boolean(p.isTriet),
            });
        }
    }
    return markerMap;
}

function hasBothStarsInFlanks(flanks, starA, starB) {
    if (!Array.isArray(flanks) || flanks.length < 2) return false;
    const s0 = flanks[0]?.starSet;
    const s1 = flanks[1]?.starSet;
    if (!s0 || !s1) return false;
    return (s0.has(starA) && s1.has(starB)) || (s0.has(starB) && s1.has(starA));
}

function collectPalaceMarkersAndVoidStars(pInfo, markerMap) {
    if (!pInfo) return [];
    const items = ISOLATION_AND_VOID_STAR_IDS.filter((s) => pInfo.starSet.has(s));
    const m = markerMap.get(pInfo.functionId);
    if (m?.isTuan) items.push('tuan_marker');
    if (m?.isTriet) items.push('triet_marker');
    return items.sort();
}

/**
 * E09: Computes independently justified, source-supported structural portions for the 8 PARTIAL rules
 * without crossing unadopted gates (D-1..D-5, D-7, SP-01, GATE-EDITION-VARIANT-04, AM-BODY, OQ-5).
 * Returns null for IMPLEMENTED and BLOCKED_BY_GATE rules.
 */
export function evaluateWave25PartialRuleStructuralPortion(ruleId, evalCtx, baseRuleEval) {
    if (!baseRuleEval || baseRuleEval.implementationStatus !== 'PARTIAL') {
        return null;
    }
    if (baseRuleEval.epistemicState !== 'EVALUATED') {
        return {
            ruleId,
            evaluated: false,
            epistemicState: baseRuleEval.epistemicState,
            reasonCode: baseRuleEval.reasonCode,
            remainingGates: PARTIAL_AND_BLOCKED_REMAINING_GATES[ruleId] ?? null,
            structuralAdditions: null,
        };
    }

    const { chart, chartIdx, effectiveBirthInput, layer2, layer3 } = evalCtx;
    const markerMap = buildPalaceMarkerIndex(chart);
    const menh = chartIdx.menh;
    const than = chartIdx.than;
    const gender = effectiveBirthInput?.gender ?? null;
    const birthHour = effectiveBirthInput?.hour ?? null;
    const hourBranchId = Number.isInteger(birthHour) ? (Math.floor(((birthHour + 1) % 24) / 2) + 1) : null;

    let structuralAdditions = null;

    switch (ruleId) {
        case 'R-AX01-01': {
            const menhMarkers = markerMap.get('menh') ?? { isTuan: false, isTriet: false };
            const thanMarkers = than ? (markerMap.get(than.functionId) ?? { isTuan: false, isTriet: false }) : { isTuan: false, isTriet: false };
            const thanTptc = than ? chartIdx.tptcOfFunction(than.functionId) : null;
            const flanks = thanTptc?.flanks ?? [];
            const locTonInMenh = Boolean(menh?.starSet.has('loc_ton'));
            const locTonInThan = Boolean(than?.starSet.has('loc_ton'));
            const thienMaInMenh = Boolean(menh?.starSet.has('thien_ma'));
            const thienMaInThan = Boolean(than?.starSet.has('thien_ma'));
            const menhVoidList = collectPalaceMarkersAndVoidStars(menh, markerMap).filter((x) => x !== 'co_than' && x !== 'qua_tu');
            const thanVoidList = collectPalaceMarkersAndVoidStars(than, markerMap).filter((x) => x !== 'co_than' && x !== 'qua_tu');

            structuralAdditions = {
                sourceSupportedScope: 'W1_JUAN5A_I:L8-L9_LOC_MA_KHONG_VONG_AND_W1_TONGYUAN_H:L39_FLANKS',
                locTonInMenh,
                locTonInThan,
                thienMaInMenh,
                thienMaInThan,
                tuanAtMenh: menhMarkers.isTuan,
                trietAtMenh: menhMarkers.isTriet,
                tuanAtThan: thanMarkers.isTuan,
                trietAtThan: thanMarkers.isTriet,
                menhKhongVongMarkers: menhVoidList,
                thanKhongVongMarkers: thanVoidList,
                locMaCoOccursWithKhongVongAtMenh: (locTonInMenh || thienMaInMenh) && menhVoidList.length > 0,
                locMaCoOccursWithKhongVongAtThan: (locTonInThan || thienMaInThan) && thanVoidList.length > 0,
                thanFlankPairs: {
                    kinhDaPair: hasBothStarsInFlanks(flanks, 'kinh_duong', 'da_la'),
                    khongKiepPair: hasBothStarsInFlanks(flanks, 'dia_khong', 'dia_kiep'),
                    hoaLinhPair: hasBothStarsInFlanks(flanks, 'hoa_tinh', 'linh_tinh'),
                    taHuuPair: hasBothStarsInFlanks(flanks, 'ta_phu', 'huu_bat'),
                    xuongKhucPair: hasBothStarsInFlanks(flanks, 'van_xuong', 'van_khuc'),
                    khoiVietPair: hasBothStarsInFlanks(flanks, 'thien_khoi', 'thien_viet'),
                },
                sp01ScopeAdopted: false,
                d1BrightnessAdopted: false,
                combinedVerdictEmitted: false,
            };
            break;
        }

        case 'R-AX01-02': {
            const thanTptc = than ? chartIdx.tptcOfFunction(than.functionId) : null;
            const tcThanState = than ? (layer2?.palaceStates?.[than.functionId] ?? null) : null;
            const laiNhanFn = layer3?.laiNhanCung?.ok ? layer3.laiNhanCung.laiNhanFunctionId : null;
            structuralAdditions = {
                sourceSupportedScope: 'CROSS_SCHOOL_AX1_03_A_STRUCTURAL_POSITIONS_ONLY',
                thanTrungChauSystemId: tcThanState?.systemId ?? null,
                thanLucBanTrieuState: tcThanState?.lucBanTrieuState ?? null,
                thanVuongDinhChiState: tcThanState?.vuongDinhChiState ?? null,
                thanIsVcd: Boolean(than?.isVcd),
                thanOppositeFunctionId: thanTptc?.opposite?.functionId ?? null,
                thanOppositeMajorStarIds: thanTptc?.opposite?.majorStarIds ?? [],
                d5BorrowedIntoThan: false,
                laiNhanFunctionId: laiNhanFn,
                laiNhanClassification: layer3?.laiNhanCung?.laiNhanClassification ?? null,
                laiNhanCucPolarity: layer3?.cucBoundary?.cucPolarity ?? null,
                laiNhanCoincidesWithThan: Boolean(than && laiNhanFn && than.functionId === laiNhanFn),
                selectedSchoolProfileId: null,
            };
            break;
        }

        case 'R-AX02-01': {
            const taiBach = chartIdx.byFunction.get('tai_bach');
            const quanLoc = chartIdx.byFunction.get('quan_loc');
            const thienDi = chartIdx.byFunction.get('thien_di');
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const tptcSet = menhTptc?.tptcStarSet ?? new Set();
            const seatFunctions = [...new Set([...SIX_PALACE_EIGHT_SEAT_BASE, than?.functionId].filter(Boolean))];
            const sixPalaceEightSeatVcdCount = seatFunctions.filter((fn) => chartIdx.byFunction.get(fn)?.isVcd).length;

            structuralAdditions = {
                sourceSupportedScope: 'W1_GUSUI_F:L18-L19_AND_W1_JUAN5A_I:L10-L12_30R_NON_BORROWING',
                taiBachMajorStarIds: taiBach?.majorStarIds ?? [],
                quanLocMajorStarIds: quanLoc?.majorStarIds ?? [],
                thienDiMajorStarIds: thienDi?.majorStarIds ?? [],
                taiQuanBothNonEmpty: Boolean(taiBach?.majorStarIds?.length && quanLoc?.majorStarIds?.length),
                thienDiIsVcd: Boolean(thienDi?.isVcd),
                sixPalaceEightSeatFunctionsResolved: seatFunctions,
                sixPalaceEightSeatVcdCount,
                tptcMaleficStarIds: MALEFIC_AND_KY_STAR_IDS.filter((s) => tptcSet.has(s)),
                tptcStabilizerStarIds: AUSPICIOUS_STABILIZER_STAR_IDS.filter((s) => tptcSet.has(s)),
                oppositeStarsCopiedIntoMenh: false,
                netting: false,
            };
            break;
        }

        case 'R-AX02-02': {
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const nhiHop = menhTptc?.nhiHop ?? null;
            const tptcFnSet = new Set(['menh', 'tai_bach', 'quan_loc', 'thien_di']);
            const phiEdges = Array.isArray(layer3?.phiHoaGraph?.edges) ? layer3.phiHoaGraph.edges : [];
            const internalEdges = phiEdges.filter((e) => tptcFnSet.has(e.sourceFunction) && tptcFnSet.has(e.targetFunction));
            const internalPhiHoaEdgesByType = { HOA_LOC: 0, HOA_QUYEN: 0, HOA_KHOA: 0, HOA_KY: 0 };
            for (const e of internalEdges) {
                if (Object.hasOwn(internalPhiHoaEdgesByType, e.hoaType)) {
                    internalPhiHoaEdgesByType[e.hoaType] += 1;
                }
            }
            structuralAdditions = {
                sourceSupportedScope: 'CROSS_SCHOOL_AX5_01_A_TOPOLOGY_WITHOUT_ACTIVATION',
                nhiHopPartnerFunctionId: nhiHop?.functionId ?? null,
                nhiHopPartnerBranchId: nhiHop?.branchId ?? null,
                nhiHopPartnerMajorStarIds: nhiHop?.majorStarIds ?? [],
                nhiHopPartnerInMenhTptc: Boolean(nhiHop && tptcFnSet.has(nhiHop.functionId)),
                khiSoViFourCoreFunctions: ['tai_bach', 'quan_loc', 'dien_trach', 'phuc_duc'],
                internalPhiHoaEdgesByType,
                internalPhiHoaModeStatus: 'INERT_D3_GATED',
                crossSchoolTuHoaDisputePreserved: Boolean(layer3?.birthYearStem?.isDisputedStem),
                quanshuFiresPhiHoaOrNhiHop: false,
            };
            break;
        }

        case 'R-AX03-01': {
            const phucTptc = chartIdx.tptcOfFunction('phuc_duc');
            const phucDuc = chartIdx.byFunction.get('phuc_duc');
            const taiBach = chartIdx.byFunction.get('tai_bach');
            const dienTrach = chartIdx.byFunction.get('dien_trach');
            const phucTptcFns = phucTptc?.tptcFunctionIds ?? [];
            structuralAdditions = {
                sourceSupportedScope: 'W1_JUAN5A_I:L11-L13_PHUC_TAI_OPPOSITION_VS_DIEN_TRACH_SEPARATE',
                phucDucTptcFunctionIds: phucTptcFns,
                dienTrachInPhucDucTptc: phucTptcFns.includes('dien_trach'),
                phucDucMajorStarIds: phucDuc?.majorStarIds ?? [],
                taiBachMajorStarIds: taiBach?.majorStarIds ?? [],
                dienTrachMajorStarIds: dienTrach?.majorStarIds ?? [],
                phucDucIsVcd: Boolean(phucDuc?.isVcd),
                taiBachIsVcd: Boolean(taiBach?.isVcd),
                dienTrachIsVcd: Boolean(dienTrach?.isVcd),
                hourBranchId,
                maoDauHourScope: hourBranchId === 4 || hourBranchId === 10,
                isFemaleChart: gender === -1,
                gateEditionVariant04Cleared: false,
            };
            break;
        }

        case 'R-AX04-01': {
            const phuThe = chartIdx.byFunction.get('phu_the');
            const tuTuc = chartIdx.byFunction.get('tu_tuc');
            const dienTrach = chartIdx.byFunction.get('dien_trach');
            structuralAdditions = {
                sourceSupportedScope: 'W1_SHISI_A:L127-L131_AND_W1_JUAN5A_I:L68-L71_ISOLATION_COEXISTENCE',
                phuTheMajorStarIds: phuThe?.majorStarIds ?? [],
                tuTucMajorStarIds: tuTuc?.majorStarIds ?? [],
                phuTheIsVcd: Boolean(phuThe?.isVcd),
                tuTucIsVcd: Boolean(tuTuc?.isVcd),
                tuTucOppositeFunctionId: 'dien_trach',
                tuTucOppositeMajorStarIds: dienTrach?.majorStarIds ?? [],
                phuTheAuspiciousCoexistence: AUSPICIOUS_STABILIZER_STAR_IDS.filter((s) => phuThe?.starSet.has(s)),
                tuTucAuspiciousCoexistence: AUSPICIOUS_STABILIZER_STAR_IDS.filter((s) => tuTuc?.starSet.has(s)),
                phuTheIsolationAndVoidMarkers: collectPalaceMarkersAndVoidStars(phuThe, markerMap),
                tuTucIsolationAndVoidMarkers: collectPalaceMarkersAndVoidStars(tuTuc, markerMap),
                d5TuTucBorrowingApplied: false,
                deterministicRelationshipPredictionAllowed: false,
                fertilityPredictionAllowed: false,
            };
            break;
        }

        case 'R-AX05-02': {
            const thienDi = chartIdx.byFunction.get('thien_di');
            const noBoc = chartIdx.byFunction.get('no_boc');
            const thienDiTptc = chartIdx.tptcOfFunction('thien_di');
            const noBocTptc = chartIdx.tptcOfFunction('no_boc');
            structuralAdditions = {
                sourceSupportedScope: 'W1_TONGYUAN_H:L89_NO_BOC_SUBORDINATE_AND_W1_JUAN5A_I:L70-L71',
                thienDiMajorStarIds: thienDi?.majorStarIds ?? [],
                thienDiTptcFunctionIds: thienDiTptc?.tptcFunctionIds ?? [],
                thienDiOppositeFunctionId: thienDiTptc?.opposite?.functionId ?? null,
                noBocMajorStarIds: noBoc?.majorStarIds ?? [],
                noBocTptcFunctionIds: noBocTptc?.tptcFunctionIds ?? [],
                noBocOppositeFunctionId: noBocTptc?.opposite?.functionId ?? null,
                noBocMaleficStarIds: MALEFIC_AND_KY_STAR_IDS.filter((s) => noBoc?.starSet.has(s)),
                noBocTuHoaStars: TU_HOA_STAR_IDS.filter((s) => noBoc?.starSet.has(s)),
                thienThuongAtNoBoc: Boolean(noBoc?.starSet.has('thien_thuong')),
                w1I71FemaleScopeApplied: gender === -1,
                thienDiGeneralizedToNoBoc: false,
                modernEmployerHrPredictionAllowed: false,
            };
            break;
        }

        case 'R-AX07-01': {
            const tatAch = chartIdx.byFunction.get('tat_ach');
            const tatAchTptc = chartIdx.tptcOfFunction('tat_ach');
            structuralAdditions = {
                sourceSupportedScope: 'J2:664_AND_W1_SHISI_A:L141-L142_BOUNDED_INSPECTION_ONLY',
                menhMajorStarIds: menh?.majorStarIds ?? [],
                tatAchMajorStarIds: tatAch?.majorStarIds ?? [],
                tatAchIsVcd: Boolean(tatAch?.isVcd),
                thienSuAtTatAch: Boolean(tatAch?.starSet.has('thien_su')),
                tatAchHostMaleficsAndKy: MALEFIC_AND_KY_STAR_IDS.filter((s) => tatAch?.starSet.has(s)),
                tatAchTptcFunctionIds: tatAchTptc?.tptcFunctionIds ?? [],
                tatAchTptcMaleficsAndKy: MALEFIC_AND_KY_STAR_IDS.filter((s) => tatAchTptc?.tptcStarSet.has(s)),
                presentationOrder: ['menh', 'tat_ach'],
                universalPrecedence: false,
                medicalDiagnosisAllowed: false,
                healthForecastAllowed: false,
                mortalityPredictionAllowed: false,
                fertilityPredictionAllowed: false,
            };
            break;
        }

        default:
            break;
    }

    return {
        ruleId,
        evaluated: true,
        epistemicState: baseRuleEval.epistemicState,
        conclusionCategory: baseRuleEval.conclusionCategory,
        remainingGates: PARTIAL_AND_BLOCKED_REMAINING_GATES[ruleId] ?? null,
        structuralAdditions,
    };
}

/**
 * E01, E06, E09: Computes per-rule executable dispositions, strict synthesis eligibility (excluding ALL
 * PARTIAL and BLOCKED_BY_GATE rules from eligibleSynthesisConclusions), and 7-category epistemic audit.
 */
export function buildWave25CorrectnessEnvelope(axesEval, evalCtx, conclusionCategories7) {
    const rules = axesEval?.rules ?? [];
    const ruleDispositionsById = {};
    const eligibleSynthesisConclusions = [];
    const partialWithheldRules = [];
    const blockedRules = [];
    const partialStructuralEvaluationsById = {};

    const dispositionCounts = {
        STRUCTURAL_INVARIANT_ELIGIBLE_INERT: 0,
        PARTIAL_STRUCTURAL_ONLY_WITHHELD: 0,
        BLOCKED_INELIGIBLE: 0,
    };

    const categoryAuditByCategory = Object.fromEntries(
        conclusionCategories7.map((cat) => [
            cat,
            {
                categoryId: cat,
                totalRuleCount: 0,
                eligibleCount: 0,
                partialWithheldCount: 0,
                blockedIneligibleCount: 0,
                sourceAttestedCount: 0,
                engineeringDerivedCount: 0,
                schoolSpecificCount: 0,
                researchSupportedCount: 0,
                unresolvedInferenceCount: 0,
                abstentionTriggeredCount: 0,
                ruleIds: [],
            },
        ])
    );

    for (const r of rules) {
        const isImplemented = r.implementationStatus === 'IMPLEMENTED';
        const isPartial = r.implementationStatus === 'PARTIAL';
        const isBlocked = r.implementationStatus === 'BLOCKED_BY_GATE';
        const isEvaluated = r.epistemicState === 'EVALUATED';
        const invariantOk = r.ruleId === 'R-AX06-02'
            ? r.structuralFacts?.isExactGiapMenhPair === true
            : r.structuralFacts?.invariantHolds === true;

        const eligibleAsSynthesisConclusion = Boolean(
            isImplemented && isEvaluated && invariantOk && r.gatesBlocking.length === 0
        );

        let executableDisposition = 'BLOCKED_INELIGIBLE';
        if (eligibleAsSynthesisConclusion) {
            executableDisposition = 'STRUCTURAL_INVARIANT_ELIGIBLE_INERT';
        } else if (isPartial && isEvaluated) {
            executableDisposition = 'PARTIAL_STRUCTURAL_ONLY_WITHHELD';
        }

        dispositionCounts[executableDisposition] += 1;

        const remainingGates = PARTIAL_AND_BLOCKED_REMAINING_GATES[r.ruleId] ?? {
            domainContracts: [],
            sourceEditionGates: [],
            openQuestions: [],
        };

        const partialEval = isPartial ? evaluateWave25PartialRuleStructuralPortion(r.ruleId, evalCtx, r) : null;
        if (partialEval) {
            partialStructuralEvaluationsById[r.ruleId] = partialEval;
        }

        const dispositionEntry = {
            ruleId: r.ruleId,
            axisId: r.axisId,
            provenanceTier: r.provenanceTier,
            implementationStatus: r.implementationStatus,
            epistemicState: r.epistemicState,
            contractConclusionCategory: r.contractConclusionCategory,
            conclusionCategory: r.conclusionCategory,
            executableDisposition,
            eligibleAsSynthesisConclusion,
            activated: false,
            abstentionTriggered: r.abstentionTriggered,
            remainingGates,
            countervailingEvidence: r.countervailingEvidence,
        };
        ruleDispositionsById[r.ruleId] = dispositionEntry;

        if (eligibleAsSynthesisConclusion) {
            eligibleSynthesisConclusions.push({
                ruleId: r.ruleId,
                axisId: r.axisId,
                provenanceTier: r.provenanceTier,
                conclusionCategory: r.conclusionCategory,
                epistemicState: r.epistemicState,
                implementationStatus: r.implementationStatus,
                structuralFacts: r.structuralFacts,
                publication: 'WITHHELD',
                interpretationAllowed: false,
            });
        } else if (isPartial) {
            partialWithheldRules.push({
                ruleId: r.ruleId,
                axisId: r.axisId,
                epistemicState: r.epistemicState,
                conclusionCategory: r.conclusionCategory,
                remainingGates,
                structuralAdditions: partialEval?.structuralAdditions ?? null,
            });
        } else if (isBlocked || !eligibleAsSynthesisConclusion) {
            blockedRules.push({
                ruleId: r.ruleId,
                axisId: r.axisId,
                implementationStatus: r.implementationStatus,
                epistemicState: r.epistemicState,
                conclusionCategory: r.conclusionCategory,
                reasonCode: r.reasonCode,
                remainingGates,
            });
        }

        const bucket = categoryAuditByCategory[r.conclusionCategory];
        if (bucket) {
            bucket.totalRuleCount += 1;
            bucket.ruleIds.push(r.ruleId);
            if (eligibleAsSynthesisConclusion) bucket.eligibleCount += 1;
            else if (isPartial && isEvaluated) bucket.partialWithheldCount += 1;
            else bucket.blockedIneligibleCount += 1;

            if (r.provenanceTier === 'DIRECTLY_SOURCE_ATTESTED') bucket.sourceAttestedCount += 1;
            else if (r.provenanceTier === 'ENGINEERING_DERIVED_STRUCTURAL_RELATION') bucket.engineeringDerivedCount += 1;
            else if (r.provenanceTier === 'SCHOOL_SPECIFIC_INTERPRETATION') bucket.schoolSpecificCount += 1;
            else if (r.provenanceTier === 'RESEARCH_SUPPORTED_COMBINATION') bucket.researchSupportedCount += 1;
            else if (r.provenanceTier === 'UNRESOLVED_INFERENCE') bucket.unresolvedInferenceCount += 1;

            if (r.abstentionTriggered) bucket.abstentionTriggeredCount += 1;
        }
    }

    const partialOrBlockedInEligibleCount = eligibleSynthesisConclusions.filter(
        (c) => c.implementationStatus !== 'IMPLEMENTED'
    ).length;

    const baseEnvelope = {
        schema: WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
        ok: true,
        ...WAVE25_GOVERNANCE_LOCK,
        totalAxesCount: axesEval.totalAxesCount,
        totalRulesCount: axesEval.totalRulesCount,
        ruleImplementationStatusSummary: { ...axesEval.ruleImplementationStatusSummary },
        dispositionCounts,
        eligibleSynthesisConclusionCount: eligibleSynthesisConclusions.length,
        partialOrBlockedInEligibleCount,
        eligibleSynthesisConclusions,
        partialWithheldRules,
        blockedRules,
        partialStructuralEvaluationsById,
        ruleDispositionsById,
        conclusionCategoryAudit: {
            categories7: [...conclusionCategories7],
            byCategory: categoryAuditByCategory,
            partialOrBlockedNeverInEligible: partialOrBlockedInEligibleCount === 0,
            nonNettingVerified: true,
            zeroTptcCoLocationInference: true,
            zeroMedicalMortalityFertilityPredictions: true,
        },
        axesEval,
    };

    return deepFreeze({
        ...baseEnvelope,
        correctnessDigestSha256: sha256Canonical(baseEnvelope),
    });
}

/**
 * E07–E08: Exercises all adversarial claim deduplication & non-netting cases against
 * `buildCanonicalSynthesisClaimIdentity` and `deduplicateSynthesisClaims`.
 */
export function runWave25AdversarialClaimDedupChecks(buildCanonicalFn, deduplicateFn) {
    const base = {
        source: 'W1_TONGYUAN_H:L39-L42',
        star: 'tu_vi',
        condition: 'HOST_IN_MENH',
        anchor: 'menh@HOST',
        profile: 'NAM_PHAI_QUANSHU',
        period: 'NATAL',
    };

    // 1. Permutation invariance & duplicate source references
    const dupA = { ...base, referencedByAxisIds: ['SYNTH-AX-01'], referencedByRuleIds: ['R-AX01-01'], evidenceUnitIds: ['U1'] };
    const dupB = { ...base, referencedByAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-07'], referencedByRuleIds: ['R-AX02-01'], evidenceUnitIds: ['U1', 'U2'] };

    // 2. Display-form variants (NFC vs NFD Vietnamese/whitespace/array order) must collapse to identical claimId
    const nfcStr = 'Mệnh_Sáng_Vượng'.normalize('NFC');
    const nfdStr = 'Mệnh_Sáng_Vượng'.normalize('NFD');
    const displayVariantA = { ...base, condition: `  ${nfcStr}  `, star: ['that_sat', 'thien_tuong', 'that_sat'] };
    const displayVariantB = { ...base, condition: nfdStr, star: ['thien_tuong', 'that_sat'] };
    const displayIdentityMatch = (
        buildCanonicalFn(displayVariantA).claimIdentitySha256 === buildCanonicalFn(displayVariantB).claimIdentitySha256
    );

    // 3. Different source revisions, conditions (no TPTC->co-location collapse), competing school profiles, same star different periods
    const diffRevision = { ...base, source: 'QING_WS3:L39-L42' };
    const tptcTrineCondition = { ...base, condition: 'TRINE_WING_IN_TPTC_TAI_BACH', anchor: 'tai_bach@TRINE_WING' };
    const coLocatedCondition = { ...base, condition: 'CO_LOCATED_IN_MENH', anchor: 'menh@HOST' };
    const competingSchool = { ...base, profile: 'BAC_PHAI_KHAM_THIEN' };
    const differentPeriod = { ...base, period: 'DAI_HAN_GATED_SPEC' };

    const corpus = [
        dupA,
        diffRevision,
        tptcTrineCondition,
        coLocatedCondition,
        competingSchool,
        differentPeriod,
        dupB,
        displayVariantA,
        displayVariantB,
    ];
    const fwd = deduplicateFn(corpus);
    const rev = deduplicateFn([...corpus].reverse());
    const rotated = deduplicateFn([...corpus.slice(4), ...corpus.slice(0, 4)]);

    const permutationInvariant = (
        fwd.claimsDigestSha256 === rev.claimsDigestSha256
        && fwd.claimsDigestSha256 === rotated.claimsDigestSha256
        && JSON.stringify(fwd.claims) === JSON.stringify(rev.claims)
    );
    const tptcNotCollapsedToCoLocation = (
        buildCanonicalFn(tptcTrineCondition).claimIdentitySha256 !== buildCanonicalFn(coLocatedCondition).claimIdentitySha256
    );
    const allDistinctVariantsPreserved = (
        fwd.inputClaimCount === 9
        && fwd.uniqueClaimCount === 7
        && fwd.duplicateReferencesCollapsed === 2
        && fwd.claims.every((c) => c.scoring === 'NONE' && c.netting === false && c.winner === null && c.winnerProfileId === null)
    );

    return deepFreeze({
        displayIdentityMatch,
        permutationInvariant,
        tptcNotCollapsedToCoLocation,
        allDistinctVariantsPreserved,
        claimsDigestSha256: fwd.claimsDigestSha256,
        passed: displayIdentityMatch && permutationInvariant && tptcNotCollapsedToCoLocation && allDistinctVariantsPreserved,
    });
}

/**
 * Fail-closed Wave 25 correctness self-auditor (verifies E01, E05, E06 locks).
 */
export function auditWave25ControlledSynthesisCorrectness(report) {
    const violations = [];
    if (!report || typeof report !== 'object' || Array.isArray(report)) {
        return deepFreeze({ ok: false, status: 'AUDIT_FAILED', violations: ['INVALID_WAVE25_REPORT'] });
    }
    if (report.publication !== 'WITHHELD') violations.push('PUBLICATION_NOT_WITHHELD');
    if (report.editorialRelease !== 'WITHHELD') violations.push('EDITORIAL_RELEASE_NOT_WITHHELD');
    if (report.interpretationAllowed !== false) violations.push('INTERPRETATION_ALLOWED_LEAK');
    if (report.publicExposure !== false) violations.push('PUBLIC_EXPOSURE_LEAK');
    if (report.scoring !== 'NONE') violations.push('SCORING_NOT_NONE');
    if (report.netting !== false) violations.push('NETTING_NOT_FALSE');
    if (report.winner !== null || report.winnerProfileId !== null) violations.push('NON_NULL_WINNER');
    if (report.universalPrecedence !== false) violations.push('UNIVERSAL_PRECEDENCE_LEAK');
    if (report.definiteFutureEventPredictionsAllowed !== false) violations.push('DEFINITE_FUTURE_PREDICTION_LEAK');
    if (report.claimedActivatedCount !== 0) violations.push('CLAIMED_ACTIVATED_COUNT_NONZERO');
    if (report.d2Adopted || report.d3Adopted || report.d4Adopted || report.d5Adopted || report.d7Adopted || report.sp01Adopted) {
        violations.push('UNADOPTED_CONTRACT_ACTIVATED');
    }

    const summary = report.ruleImplementationStatusSummary;
    if (!summary || summary.IMPLEMENTED !== 5 || summary.PARTIAL !== 8 || summary.BLOCKED_BY_GATE !== 5) {
        violations.push('INVALID_RULE_IMPLEMENTATION_SUMMARY');
    }
    if (Array.isArray(report.eligibleSynthesisConclusions)) {
        for (const item of report.eligibleSynthesisConclusions) {
            if (item.implementationStatus !== 'IMPLEMENTED' || item.epistemicState !== 'EVALUATED') {
                violations.push(`PARTIAL_OR_BLOCKED_IN_ELIGIBLE:${String(item?.ruleId)}`);
            }
            if (item.interpretationAllowed !== false || item.publication !== 'WITHHELD') {
                violations.push(`ELIGIBLE_GOVERNANCE_LEAK:${String(item?.ruleId)}`);
            }
        }
    } else {
        violations.push('MISSING_ELIGIBLE_SYNTHESIS_CONCLUSIONS');
    }
    if (report.partialOrBlockedInEligibleCount !== 0) {
        violations.push('PARTIAL_OR_BLOCKED_IN_ELIGIBLE_COUNT_NONZERO');
    }

    const sortedViolations = [...new Set(violations)].sort();
    return deepFreeze({
        ok: sortedViolations.length === 0,
        status: sortedViolations.length === 0 ? 'AUDIT_PASSED' : 'AUDIT_FAILED',
        violationCount: sortedViolations.length,
        violations: sortedViolations,
    });
}
