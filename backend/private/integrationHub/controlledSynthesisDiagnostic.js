// Private, inert Four-Layer Controlled Synthesis & Phi Tinh Diagnostic Engine (Workstreams H, I & Wave 24 Workstream G).
// Single canonical private synthesis module consuming Wave 23 PR #989 Workstream D03 (SYNTH-AX-01..07, 18 R-AX-* rules,
// 7 conclusion categories): zero public HTTP routes, zero frontend imports, publication strictly WITHHELD,
// editorialRelease strictly WITHHELD, interpretationAllowed strictly false, publicExposure strictly false,
// scoring strictly NONE, netting strictly false, winner/winnerProfileId strictly null, universalPrecedence strictly false,
// zero medical/mortality/fertility/dated-event predictions.

import { createHash } from 'node:crypto';
import { types } from 'node:util';

import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { defaultV3Release } from '../../src/knowledge/v3Release/v3Runtime.js';
import { DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
    WAVE24_EVIDENCE_1001_PIN,
    CONTROLLED_SYNTHESIS_DISPOSITION_TYPES,
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
    evaluateWave25PartialRuleStructuralPortion,
    buildWave25CorrectnessEnvelope,
    runWave25AdversarialClaimDedupChecks,
    auditWave25ControlledSynthesisCorrectness,
} from './controlledSynthesisWave25.js';

export {
    WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
    WAVE24_EVIDENCE_1001_PIN,
    CONTROLLED_SYNTHESIS_DISPOSITION_TYPES,
    PARTIAL_AND_BLOCKED_REMAINING_GATES,
    evaluateWave25PartialRuleStructuralPortion,
    runWave25AdversarialClaimDedupChecks,
    auditWave25ControlledSynthesisCorrectness,
};
import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    identifyChartOrbit,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
} from '../trungChau60/index.js';
import {
    CONSENSUS_TU_HOA_STEMS,
    DISPUTED_TU_HOA_STEMS,
    NGOAI_CUC_FUNCTIONS,
    NOI_CUC_FUNCTIONS,
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    TU_CHINH_VI_FUNCTIONS,
    identifyLaiNhanCung,
    buildPhiHoaGraph,
    analyzePhiHoaStructuralRelations,
    verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../phiTinh/index.js';

export const CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA = 'b3.private-controlled-synthesis-diagnostic/1';
export const CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA = 'b3.private-controlled-synthesis-axes-v24/1';

export const WAVE23_D03_HANDOFF_PIN = Object.freeze({
    handoffPath: 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json',
    packageSha256: '4da592ca31a75c132b19472c050a662aa0f4c1e3de631d83f951a2a306638545',
    d03ProofReceiptSha256: '189d324b79a1a9c7f3b56776b621fd85d5ff8cd8835b3ae2848dd595e2a72bb2',
    wave22BaselinePath: 'docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/wave22-ct13-synthesis-contradictions-handoffs.v1.json',
    totalAxesCount: 7,
    totalConclusionCategoriesCount: 7,
    totalRulesCount: 18,
    totalLiveWitnessesCount: 15,
});

export const CONTROLLED_SYNTHESIS_PAIRED_AXES = Object.freeze([
    Object.freeze({
        axisId: 'menh_than',
        labelVi: 'Mệnh & Thân',
        fixedPalaceIds: Object.freeze(['menh']),
        includesThanPalace: true,
    }),
    Object.freeze({
        axisId: 'tai_quan',
        labelVi: 'Tài Bạch & Quan Lộc',
        fixedPalaceIds: Object.freeze(['tai_bach', 'quan_loc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phuc_dien',
        labelVi: 'Phúc Đức & Điền Trạch',
        fixedPalaceIds: Object.freeze(['phuc_duc', 'dien_trach']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phu_tu',
        labelVi: 'Phu Thê & Tử Tức',
        fixedPalaceIds: Object.freeze(['phu_the', 'tu_tuc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'di_no',
        labelVi: 'Thiên Di & Nô Bộc',
        fixedPalaceIds: Object.freeze(['thien_di', 'no_boc']),
        includesThanPalace: false,
    }),
    Object.freeze({
        axisId: 'phu_huynh',
        labelVi: 'Phụ Mẫu & Huynh Đệ',
        fixedPalaceIds: Object.freeze(['phu_mau', 'huynh_de']),
        includesThanPalace: false,
    }),
]);

export const CONTROLLED_SYNTHESIS_POLICY_INVARIANTS = Object.freeze({
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    universalPrecedence: false,
    numericScore: null,
    confidencePercentage: null,
    definitePersonalPredictionsAllowed: false,
    definiteFutureEventPredictionsAllowed: false,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    decisionOutcome: 'AI_NO_DECISION',
    temporalScope: 'BLOCKED_UNADOPTED',
    d7Status: 'BLOCKED_UNADOPTED',
});

export const CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS = Object.freeze([
    Object.freeze({
        categoryId: 'INDEPENDENTLY_SUPPORTED',
        semantics: 'Multiple palaces or classical rules independently attest compatible structural facts without cross-palace derivation dependency.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'COMPATIBLE',
        semantics: 'Joint multi-palace conditions hold harmoniously under a shared school scope without conflict or precedence assumption.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'CONDITIONAL_INTERACTION',
        semantics: 'Cross-palace interaction holds ONLY when explicit gating operands (D-1..D-8a, SP-01, stem, gender, birth time, or school profile) are satisfied.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'CONFLICTING_SCHOOL',
        semantics: 'Traditions disagree materially on doctrine, palace scope, or precedence; Anti 3 MUST preserve both readings with winnerProfileId: null.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'CONTEXT_DEPENDENT_PRECEDENCE',
        semantics: 'Classical source states an explicit inspection ordering under a bounded scope (e.g. Mệnh-before-Tật Ách in J2:664) without generalizing to numeric weights or universal ranking.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'UNRESOLVED_PRECEDENCE',
        semantics: 'Competing rules or unverified inferences lack a source-attested tie-break (e.g. direct Phúc–Điền adjacency R-AX03-03, D-4 method=NONE); engine MUST abstain.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
    Object.freeze({
        categoryId: 'INSUFFICIENT_EVIDENCE',
        semantics: 'Required primary text, calendar certainty (BOUNDARY_UNCERTAIN), or unadopted contract gate (D-1..D-7, SP-01) is missing; engine MUST fail closed.',
        nettingAllowed: false,
        universalPrecedenceAllowed: false,
    }),
]);

export const CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES = Object.freeze(
    CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORY_SPECS.map((c) => c.categoryId)
);

const CONCLUSION_CATEGORY_SET = Object.freeze(new Set(CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES));

export const CONTROLLED_SYNTHESIS_PROVENANCE_TIERS = Object.freeze([
    'DIRECTLY_SOURCE_ATTESTED',
    'SCHOOL_SPECIFIC_INTERPRETATION',
    'RESEARCH_SUPPORTED_COMBINATION',
    'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
    'UNRESOLVED_INFERENCE',
]);

export const CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES = Object.freeze([
    'IMPLEMENTED',
    'PARTIAL',
    'BLOCKED_BY_GATE',
]);

const IMPLEMENTATION_STATUS_SET = Object.freeze(new Set(CONTROLLED_SYNTHESIS_RULE_IMPLEMENTATION_STATUSES));

export const CONTROLLED_SYNTHESIS_EPISTEMIC_STATES = Object.freeze([
    'EVALUATED',
    'UNKNOWN',
    'NOT_EVALUATED',
]);

const EPISTEMIC_STATE_SET = Object.freeze(new Set(CONTROLLED_SYNTHESIS_EPISTEMIC_STATES));

const RULE_GOVERNANCE_BASE = Object.freeze({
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
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    winner: null,
    winnerProfileId: null,
    decisionOutcome: 'AI_NO_DECISION',
    definitePersonalPredictionsAllowed: false,
    definiteFutureEventPredictionsAllowed: false,
    scoring: 'NONE',
    netting: false,
    universalPrecedence: false,
});

function makeAxisContract(spec) {
    return deepFreeze({
        ...RULE_GOVERNANCE_BASE,
        ...spec,
    });
}

function makeRuleContract(spec) {
    return deepFreeze({
        ...RULE_GOVERNANCE_BASE,
        ...spec,
    });
}

export const CONTROLLED_SYNTHESIS_AXIS_CONTRACTS = Object.freeze([
    makeAxisContract({
        axisId: 'SYNTH-AX-01',
        workstreamTaskId: 'G02',
        palacePairName: 'Mệnh–Thân',
        palacesInScope: ['menh', 'than'],
        legacyPairedAxisId: 'menh_than',
        ruleIds: ['R-AX01-01', 'R-AX01-02', 'R-AX01-03'],
        d03ProofReceiptSha256: '5ef7bf0fcd96c3e4d3427c5956184c4f71508c369fd5d6cd1de7b941bf7346df',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-02',
        workstreamTaskId: 'G03',
        palacePairName: 'Mệnh–Tài–Quan–Di (Tam Hợp + Đối Cung)',
        palacesInScope: ['menh', 'tai_bach', 'quan_loc', 'thien_di'],
        legacyPairedAxisId: 'tai_quan',
        ruleIds: ['R-AX02-01', 'R-AX02-02', 'R-AX02-03'],
        d03ProofReceiptSha256: 'f238e545efa3c6b837c99ecd351368675ab31e3971a10a98c6d5f4cd5db94630',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-03',
        workstreamTaskId: 'G04',
        palacePairName: 'Phúc Đức–Điền Trạch',
        palacesInScope: ['phuc_duc', 'dien_trach'],
        legacyPairedAxisId: 'phuc_dien',
        ruleIds: ['R-AX03-01', 'R-AX03-02', 'R-AX03-03'],
        d03ProofReceiptSha256: '2847444c58fae5017184b2b0457f9b064c8339a14e5845a35b4516632afa0696',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-04',
        workstreamTaskId: 'G05',
        palacePairName: 'Phu Thê–Tử Tức',
        palacesInScope: ['phu_the', 'tu_tuc'],
        legacyPairedAxisId: 'phu_tu',
        ruleIds: ['R-AX04-01', 'R-AX04-02'],
        d03ProofReceiptSha256: 'e9512571ac21a01f74bb4ead4d20717404c2d5f4e3ee3b59ea6908e78f4cbb54',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-05',
        workstreamTaskId: 'G06',
        palacePairName: 'Thiên Di–Nô Bộc',
        palacesInScope: ['thien_di', 'no_boc'],
        legacyPairedAxisId: 'di_no',
        ruleIds: ['R-AX05-01', 'R-AX05-02'],
        d03ProofReceiptSha256: '90382e03e8ac1eae479aa5a6f2430440c057702156d8b00f61857d9bf5876d57',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-06',
        workstreamTaskId: 'G07',
        palacePairName: 'Phụ Mẫu–Huynh Đệ',
        palacesInScope: ['phu_mau', 'huynh_de'],
        legacyPairedAxisId: 'phu_huynh',
        ruleIds: ['R-AX06-01', 'R-AX06-02'],
        d03ProofReceiptSha256: '9c4901a5ffc3456d34cfca90a55330d5f229b8b9d5935dbac810f22d8d4af791',
    }),
    makeAxisContract({
        axisId: 'SYNTH-AX-07',
        workstreamTaskId: 'G08',
        palacePairName: 'Tật Ách structural scope (Mệnh/Thân/Phúc interaction & Nhất Lục boundary)',
        palacesInScope: ['tat_ach', 'menh', 'than', 'phuc_duc'],
        legacyPairedAxisId: null,
        ruleIds: ['R-AX07-01', 'R-AX07-02', 'R-AX07-03'],
        d03ProofReceiptSha256: 'e1416fae59586071ee1c1b5c9a39b0754f03a64aeb0ffe0f70eb12c3aab31b37',
    }),
]);

export const CONTROLLED_SYNTHESIS_RULE_CONTRACTS = Object.freeze([
    // ---- SYNTH-AX-01 (G02: Mệnh–Thân) ----
    makeRuleContract({
        ruleId: 'R-AX01-01',
        axisId: 'SYNTH-AX-01',
        title: 'Thân–Mệnh joint assessment without age-30 handover (Quanshu)',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'COMPATIBLE',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'W1_TONGYUAN_H',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
                locator: 'L39-L42 (frame 62R)',
                verbatimSha256: '69a48d89fd4a7bf0ffe1e75a4d178c8f97fe44dc71414d1f8b9dc237a4ded3da',
            },
            {
                sourceId: 'W1_JUAN5A_I',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
                locator: 'L8-L9 (frame 29L)',
                verbatimSha256: '7759e01d1d599dadfb121528e7c95eaf3db4995e54033356834edaae000fb342',
            },
        ],
        conditionalOperands: [
            'menh palace stars/brightness/tứ hóa',
            'than palace stars/flanks (三夾身凶六夾吉)',
            'ming 命主 vs qing 命宮 variant',
        ],
        requiredGatingContracts: ['D-2'],
        additionalBlockingGates: ['AM-BODY', 'OQ-5'],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates co-resident vs distinct Mệnh/Thân geometry, Thân三夾/六夾 flank stars, Lộc/Mã Không Vong presence, and non-netting per-palace V3 evidence; abstains from combined interpretive verdict while D-2 and AM-BODY (OQ-5) remain unadopted.',
        countervailingEvidence: 'W1-I:8 reads 第一看命主吉凶 whereas Qing WS3 reads 第一看命宮吉凶; 骨髓賦 W1-F:18 instead starts with 第一先看福德; M3 OQ-5 disputes 命身 OR vs AND evaluation across 26 M3 units.',
        abstentionConditions: [
            'Abstain from emitting a single combined Mệnh+Thân verdict when AM-BODY is UNRESOLVED or when Mệnh and Thân carry opposing classical valences (身吉命凶 / 命強身弱).',
        ],
        forbiddenClaims: [
            'No numeric polarity netting between Mệnh and Thân',
            'No universal age-30 threshold claimed as Toàn Thư',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX01-02',
        axisId: 'SYNTH-AX-01',
        title: 'Age-30 Mệnh-to-Thân pivot vs Trung Châu Địa Bàn vs Bắc Phái sidelining',
        provenanceTier: 'SCHOOL_SPECIFIC_INTERPRETATION',
        contractConclusionCategory: 'CONFLICTING_SCHOOL',
        schoolScope: 'CROSS_SCHOOL_SPLIT (VN_TAM_HOP_T1 | TRUNG_CHAU | BAC_PHAI)',
        sourceBasis: [
            {
                sourceId: 'CROSS_SCHOOL_DISPUTES',
                filePath: 'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
                locator: 'AX1-03-A (L438-L452)',
                structuralNote: 'T1 p.7/53-55/249-250 codifies <30 Mệnh / >=30 Thân; Trung Châu rejects mechanical age-30 handover and uses Thân as Địa Bàn; Bắc Phái sidelines Thân for Lai Nhân Cung.',
            },
        ],
        conditionalOperands: [
            'schoolProfile',
            'than.functionId in {menh, phuc_duc, quan_loc, thien_di, tai_bach, phu_the}',
        ],
        requiredGatingContracts: ['D-2', 'D-4'],
        additionalBlockingGates: [],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Preserves all four school structural descriptors side-by-side (Quanshu joint, VN Tam Hợp age-30 doctrine note, Trung Châu Địa Bàn, Bắc Phái Lai Nhân Cung) with winnerProfileId: null; abstains from profile-selected handover synthesis under unadopted D-2 and D-4.',
        countervailingEvidence: 'Quanshu lacks the age-30 handover completely; Trung Châu treats Thân as acquired Địa Bàn temperament across the whole lifespan.',
        abstentionConditions: [
            'Abstain unless an explicit school profile is selected under D-4.',
        ],
        forbiddenClaims: [
            'No fixed age-30 cutoff across non-VN Tam Hợp profiles',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX01-03',
        axisId: 'SYNTH-AX-01',
        title: 'Thân confined strictly to 6 even-offset palaces (0/518,400 身臨田宅)',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INDEPENDENTLY_SUPPORTED',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'TUVI_RULES_MJS',
                filePath: 'backend/src/engine/tuviRules.mjs',
                locator: 'L70-L71',
                structuralNote: 'menh = fixChi(posThang - (hour - 1)); than = fixChi(posThang + (hour - 1)); => (than - menh) = 2*(hour - 1) mod 12 ∈ {0, 2, 4, 6, 8, 10}.',
            },
        ],
        conditionalOperands: [
            'anSaoMonth',
            'hourBranchIndex(hour)',
        ],
        requiredGatingContracts: [],
        additionalBlockingGates: [],
        implementationStatus: 'IMPLEMENTED',
        implementationStatusRationale: 'Fully implemented structural invariant verifying natal Thân offset parity in {0,2,4,6,8,10}, confinement to the 6 even-offset functional palaces, and 0/518,400 reachability on the 6 odd-offset palaces.',
        countervailingEvidence: 'Quanshu 定富局 L814 mentions 身臨田宅 (and w1_dingju_C:9 蔭印拱身〔身臨田宅〕), which occurs 0/518,400 times under standard B3 natal Thân arithmetic (unless 身 refers to physical self/temporal limit or 1607 2.5-day Thân formula).',
        abstentionConditions: [
            'Abstain from matching natal isThan on odd-offset palaces (Phụ Mẫu, Điền Trạch, Nô Bộc, Tật Ách, Tử Tức, Huynh Đệ).',
        ],
        forbiddenClaims: [
            'No silent redefinition of natal Thân onto odd-offset palaces',
        ],
    }),

    // ---- SYNTH-AX-02 (G03: Mệnh–Tài–Quan–Di) ----
    makeRuleContract({
        ruleId: 'R-AX02-01',
        axisId: 'SYNTH-AX-02',
        title: 'Tam Hợp (源流) + Đối Cung (體用) triad & opposition inspection',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'COMPATIBLE',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'W1_GUSUI_F_L18_19',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                locator: 'L18-L19 (frame 39L)',
                verbatimSha256: '57853f7a3b02350ba859f67ad362881f271e1b3b1882e12c9c65bbef468721bb',
            },
            {
                sourceId: 'W1_JUAN5A_I_L10_13',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
                locator: 'L10-L12 (frame 29L)',
                verbatimSha256: '430da2511c289a0b20c909b66e64a3c2740a86e5cb20a2eadc2e8af52f2ef5cf',
            },
        ],
        conditionalOperands: [
            'host=menh',
            'opposite=thien_di',
            'trine_wings={tai_bach, quan_loc}',
            'no_universal_borrowing_when_VCD',
        ],
        requiredGatingContracts: ['D-5'],
        additionalBlockingGates: [],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates exact anchor & zone tags (TARGET_HOST, OPPOSITE_XUNG_CHIEU, TRINE_WING_TAM_HOP) without converting Tam Phương Tứ Chính into co-location; abstains from VCD star borrowing into Mệnh under unadopted D-5.',
        countervailingEvidence: 'W1-I:10 places 遷移/財帛/官祿 third after 命主 & 身主, whereas W1-F:18 places 福德 first and 遷移 second; W1-I:30R also tests 命宮無正曜 via 財官二宮 without borrowing stars from Đối Cung into Mệnh.',
        abstentionConditions: [
            'Abstain from ranking 命宮 > 遷移 > 財/官 or borrowing Thiên Di stars into VCD Mệnh under D-5 (D5_NOT_ADOPTED).',
        ],
        forbiddenClaims: [
            'No numeric summation across the 4 TPTC palaces',
            'No automatic star relocation into VCD Mệnh',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX02-02',
        axisId: 'SYNTH-AX-02',
        title: 'Bắc Phái Khí Số Vị (Quan Lộc = Mệnh 9th) & Tứ Hóa vector vs T1 Nhị Hợp injection',
        provenanceTier: 'SCHOOL_SPECIFIC_INTERPRETATION',
        contractConclusionCategory: 'CONFLICTING_SCHOOL',
        schoolScope: 'BAC_PHAI_AND_VN_TAM_HOP_SPLIT',
        sourceBasis: [
            {
                sourceId: 'CROSS_SCHOOL_DISPUTES',
                filePath: 'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
                locator: 'AX5-01-A (L1312-L1339)',
                structuralNote: 'T1 §9.4 adds Nhị hợp (Lục Hợp) to Tam Hợp + Xung Chiếu; Bắc Phái subordinates static TPTC to palace-stem Phi Hóa and Tài-Quan-Điền-Phúc.',
            },
        ],
        conditionalOperands: [
            'schoolProfile',
            'relation ∈ {tam_hop, xung_chieu, nhi_hop}',
        ],
        requiredGatingContracts: ['D-3', 'D-4'],
        additionalBlockingGates: [],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates Quanshu static TPTC, VN Tam Hợp Nhị Hợp partner of Mệnh, and Bắc Phái Khí Số Vị + Phi Hóa graph edges side-by-side with winnerProfileId: null; abstains from firing Phi Hóa or Nhị Hợp under Quanshu profiles and under unadopted D-3/D-4.',
        countervailingEvidence: 'Toàn Thư omits Nhị Hợp from palace synthesis and contains zero palace-stem Phi Hóa.',
        abstentionConditions: [
            'Abstain from firing Phi Hóa or Nhị Hợp synthesis edges under Quanshu-bound profiles.',
        ],
        forbiddenClaims: [
            'No un-scoped Nhị Hợp or Phi Hóa cross-palace inference',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX02-03',
        axisId: 'SYNTH-AX-02',
        title: 'TPTC geometric co-exclusion invariants (Thiên Tướng↔Thất Sát, Lộc Tồn+Kình/Đà)',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INDEPENDENTLY_SUPPORTED',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'WAVE21_ADVANCED_DOSSIERS',
                filePath: 'docs/engineering/release-preparation/advanced-wave21-classical-dossiers/wave21-advanced-classical-dossiers.v1.json',
                locator: 'WF21-04',
                structuralNote: 'Thiên Tướng and Thất Sát never enter each other’s TPTC (0/12 orbits); Lộc Tồn never shares TPTC with Kình Dương or Đà La (0/518,400).',
            },
        ],
        conditionalOperands: [
            'menh.branchId',
            'tptc(menh)',
        ],
        requiredGatingContracts: [],
        additionalBlockingGates: [],
        implementationStatus: 'IMPLEMENTED',
        implementationStatusRationale: 'Fully implemented geometric invariant verifier checking 0/12 Thiên Tướng↔Thất Sát mutual TPTC exclusion (vs co-occurrence inside Thiên Phủ/Phá Quân TPTCs), 0/518,400 Lộc Tồn+Kình/Đà TPTC exclusion, and explicit flagging of impossible conjunctive TPTC clauses.',
        countervailingEvidence: 'Thiên Tướng and Thất Sát DO co-occur 12/12 inside Thiên Phủ and Phá Quân TPTCs, so Mệnh=Tướng cannot meet Sát in Tài/Quan/Di, whereas Mệnh=Phủ/Phá meets both.',
        abstentionConditions: [
            'Abstain/flag structurally impossible conjunctive TPTC clauses before evaluation.',
        ],
        forbiddenClaims: [
            'No silent false-negative emission without disclosing structural impossibility',
        ],
    }),

    // ---- SYNTH-AX-03 (G04: Phúc Đức–Điền Trạch) ----
    makeRuleContract({
        ruleId: 'R-AX03-01',
        axisId: 'SYNTH-AX-03',
        title: 'Phúc Đức as anchor opposing Tài Bạch (以福德對財帛宮也) & Eight-Seat / Female Strong-Palace ranking',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'W1_JUAN5A_I_L11',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
                locator: 'L11-L13 (frame 29L)',
                verbatimSha256: 'be1f915c6eda8e8de77f55a5e75ad7c0c1a9003bd0a2206b751ea04af554a8e0',
            },
            {
                sourceId: 'QING_J3_L99',
                filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
                locator: 'L99',
                verbatimSha256: '9535ff4aa0b37955eeb9ffad8411b1e54fae1f3f456e725a8bced4cbfc412495',
            },
        ],
        conditionalOperands: [
            'phuc_duc ↔ tai_bach opposition',
            'dien_trach separate listing (外有田宅疾厄已錄于后)',
            'gender === -1 (for female 子媳夫君福德正強 / 田宅財帛次強)',
        ],
        requiredGatingContracts: ['D-2'],
        additionalBlockingGates: ['GATE-EDITION-VARIANT-04'],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates Phúc Đức ↔ Tài Bạch opposition, separate Điền Trạch adjacency (+1), Mão/Dậu birth-hour scope, and bounded female strong-palace inspection metadata without numeric weights; preserves W1-I vs J3 female polarity split under unadopted D-2.',
        countervailingEvidence: 'Quanshu structurally pairs Phúc Đức directly opposite Tài Bạch (and couples 財福 / 財宅 in J3 couplets), NOT a direct same-axis Phúc Đức–Điền Trạch pair; Dien Trach is adjacent (+1 CCW from Phúc Đức, +3 from Mệnh) and explicitly listed after the Six/Eight Seats in W1-I:13.',
        abstentionConditions: [
            'Abstain from conflating Phúc–Tài opposition with Phúc–Điền adjacency; preserve W1-I vs J3 female polarity split.',
        ],
        forbiddenClaims: [
            'No fixed weighting of Phúc Đức over Điền Trạch',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX03-02',
        axisId: 'SYNTH-AX-03',
        title: 'Cross-palace Phúc Đức–Điền Trạch–Tài Bạch ancestral/inner-foundation coupling',
        provenanceTier: 'RESEARCH_SUPPORTED_COMBINATION',
        contractConclusionCategory: 'CONDITIONAL_INTERACTION',
        schoolScope: 'NAM_PHAI_AND_TRUNG_CHAU',
        sourceBasis: [
            {
                sourceId: 'PR971_J3_COUPLETS',
                filePath: 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
                locator: 'L558-L566',
                structuralNote: 'J3 groups 財宅 (L558-563: 紫府武曲臨財宅, 武曲貪狼財宅) and 財福 (L564-566: 權祿守財福, 劫空臨財福), connecting Tài Bạch as bridge between Phúc Đức (opposition) and Điền Trạch (accumulation/inheritance).',
            },
        ],
        conditionalOperands: [
            'tai_bach (bridge)',
            'phuc_duc (dist 6 from tai_bach)',
            'dien_trach (dist 1 from phuc_duc, dist 5 from tai_bach)',
        ],
        requiredGatingContracts: ['D-2', 'D-4'],
        additionalBlockingGates: ['OD-SUP-J3-COMPOUND-PALACE-01'],
        implementationStatus: 'BLOCKED_BY_GATE',
        implementationStatusRationale: 'Records structural star inventories across Phúc Đức, Điền Trạch, and Tài Bạch without transitive star merge, and fails closed with INSUFFICIENT_EVIDENCE because OD-SUP-J3-COMPOUND-PALACE-01, D-2, and D-4 remain unadopted.',
        countervailingEvidence: 'J3 couplets treat 財福 and 財宅 as separate compound headers; OD-SUP-J3-COMPOUND-PALACE-01 has NOT resolved whether couplets require both palaces conjunctively or either disjunctively.',
        abstentionConditions: [
            'Abstain whenever OD-SUP-J3-COMPOUND-PALACE-01 is unresolved.',
        ],
        forbiddenClaims: [
            'No transitive merge of Phúc Đức and Điền Trạch stars without explicit couplet ruling',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX03-03',
        axisId: 'SYNTH-AX-03',
        title: 'Direct Phúc Đức ↔ Điền Trạch non-TPTC / non-opposite adjacency caveat',
        provenanceTier: 'UNRESOLVED_INFERENCE',
        contractConclusionCategory: 'UNRESOLVED_PRECEDENCE',
        schoolScope: 'UNRESOLVED',
        sourceBasis: [
            {
                sourceId: 'CUNG_CHUC',
                filePath: 'backend/src/engine/constants.js',
                locator: 'L7-L10',
                structuralNote: 'phuc_duc is index 2 (+2 from menh) and dien_trach is index 3 (+3 from menh): dist(phuc_duc, dien_trach) = 1 (adjacent), neither TPTC nor Lục Hợp nor 1-6.',
            },
        ],
        conditionalOperands: [
            'dist(phuc_duc, dien_trach) === 1',
        ],
        requiredGatingContracts: ['D-4'],
        additionalBlockingGates: [],
        implementationStatus: 'BLOCKED_BY_GATE',
        implementationStatusRationale: 'Verifies functional adjacency dist === 1 with zero TPTC or opposition linkage and abstains with UNRESOLVED_PRECEDENCE because direct Phúc–Điền linkage is an unverified inference under unadopted D-4 (method=NONE).',
        countervailingEvidence: 'Because Phúc Đức and Điền Trạch are adjacent (+2, +3), they share zero TPTC, opposition, or Nhị Hợp geometric linkage; classical synthesis linking them passes either through Tài Bạch (opposite Phúc) / Tử Tức (opposite Điền) or modern thematic pairing (ancestral merit vs estate).',
        abstentionConditions: [
            'Must be explicitly labeled UNRESOLVED_INFERENCE if treated as a direct structural link rather than thematic/Tài-bridged pairing.',
        ],
        forbiddenClaims: [
            'Never claim Phúc Đức and Điền Trạch are in Tam Hợp, Đối Cung, or Lục Hợp',
        ],
    }),

    // ---- SYNTH-AX-04 (G05: Phu Thê–Tử Tức) ----
    makeRuleContract({
        ruleId: 'R-AX04-01',
        axisId: 'SYNTH-AX-04',
        title: 'Sequential isolation-affliction & female strong-palace pairing (妻妾 → 子女)',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'CONDITIONAL_INTERACTION',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'W1_SHISI_A_L127_130',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt',
                locator: 'L127-L131 (frame 65L-66R)',
                verbatimSha256: '3c0c4ff9e29a2eaee0ebfa1711876576321202671e671e907b567ef12b9fa2c7',
            },
            {
                sourceId: 'W1_JUAN5A_I_L68_71',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
                locator: 'L68-L71 (frame 32R)',
                verbatimSha256: 'f58af10eed465f28f8fc6e5d7afaad98e598fbe2866cd2ab4948a2cf1eb39f6f',
            },
        ],
        conditionalOperands: [
            'phu_the host/TPTC',
            'tu_tuc host/TPTC',
            'J2:601-603 Tử Tức order (本宮 → 對宮 when VCD → 三方四正)',
            'gender === -1 for female rank',
        ],
        requiredGatingContracts: ['D-5'],
        additionalBlockingGates: ['GATE-EDITION-VARIANT-04', 'OD-INTERP-01'],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates separate Phu Thê and Tử Tức host/TPTC star inventories, sequential Phụ Mẫu → Phu Thê → Tử Tức malefic/Hóa Kỵ presence, and Tử Tức VCD state with zero fertility or relationship predictions; abstains on VCD borrowing (D-5) and female 桃花/刑殺 edition polarity split (GATE-EDITION-VARIANT-04).',
        countervailingEvidence: 'W1-I:68 vs J3:99 invert female polarity (為吉 vs 為兇) for 桃花刑殺要敗絕空亡 across 夫君 & 子媳; J2:602 opposite-palace borrowing is restricted strictly to Tử Tức under D5-B/v1-narrow.',
        abstentionConditions: [
            'Abstain on female 桃花/刑殺 polarity until GATE-EDITION-VARIANT-04 clears; never emit deterministic marriage/fertility claims (OD-INTERP-01).',
        ],
        forbiddenClaims: [
            'No fertility count predictions',
            'No guaranteed spouse/child outcomes',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX04-02',
        axisId: 'SYNTH-AX-04',
        title: 'Structural adjacency (+9 Tử Tức, +10 Phu Thê) and Lục Hợp / Quan Lộc opposition',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INDEPENDENTLY_SUPPORTED',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'CUNG_CHUC',
                filePath: 'backend/src/engine/constants.js',
                locator: 'L7-L10',
                structuralNote: 'tu_tuc is index 9 (-3 from menh) and phu_the is index 10 (-2 from menh): adjacent palaces whose opposites are dien_trach (index 3) and quan_loc (index 4), forming the domestic-career cross-axis.',
            },
        ],
        conditionalOperands: [
            'dist(tu_tuc, phu_the) === 1',
            'opp(phu_the) === quan_loc',
            'opp(tu_tuc) === dien_trach',
        ],
        requiredGatingContracts: [],
        additionalBlockingGates: [],
        implementationStatus: 'IMPLEMENTED',
        implementationStatusRationale: 'Fully implemented structural verifier enforcing Phu Thê / Tử Tức adjacency (dist=1), cross-axis oppositions (Quan Lộc / Điền Trạch), disjoint TPTC zones, and zero star projection between Phu Thê and Tử Tức.',
        countervailingEvidence: 'Adjacent palaces do not cast Tam Hợp or Đối Cung stars directly onto each other; any cross-palace synthesis between Phu Thê and Tử Tức relies on source sequences (W1-A:127, W1-I:68) or thematic domestic grouping, not TPTC geometry.',
        abstentionConditions: [
            'Abstain from treating Phu Thê stars as directly occupying or casting onto Tử Tức.',
        ],
        forbiddenClaims: [
            'No TPTC star projection from Phu Thê into Tử Tức',
        ],
    }),

    // ---- SYNTH-AX-05 (G06: Thiên Di–Nô Bộc) ----
    makeRuleContract({
        ruleId: 'R-AX05-01',
        axisId: 'SYNTH-AX-05',
        title: 'Thiên Di ↔ Nô Bộc adjacent external-social polarity (遷/奴 vs 兄/僕 line)',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INDEPENDENTLY_SUPPORTED',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'CUNG_CHUC',
                filePath: 'backend/src/engine/constants.js',
                locator: 'L7-L10',
                structuralNote: 'no_boc is index 5 (+5 from menh, opposite huynh_de index 11) and thien_di is index 6 (+6 from menh, opposite menh index 0); adjacent externally-facing palaces.',
            },
        ],
        conditionalOperands: [
            'thien_di (opp menh)',
            'no_boc (opp huynh_de, fixed seat of thien_thuong)',
        ],
        requiredGatingContracts: [],
        additionalBlockingGates: [],
        implementationStatus: 'IMPLEMENTED',
        implementationStatusRationale: 'Fully implemented structural verifier keeping Thiên Di (opposite Mệnh, TPTC Mệnh-Tài-Quan-Di) and Nô Bộc (opposite Huynh Đệ, TPTC Phụ-Tử-Nô, fixed seat of Thiên Thương) distinct with zero cross-palace star transfer and zero cross-axis claim duplication.',
        countervailingEvidence: 'In Quanshu, Thiên Di pairs geometrically with Mệnh/Tài/Quan (TPTC), whereas Nô Bộc pairs geometrically with Huynh Đệ (180° opposite) and Phụ Mẫu/Tật Ách (Tam Hợp of Nô Bộc = Nô Bộc(5), Tử Tức(9), Phụ Mẫu(1)).',
        abstentionConditions: [
            'Abstain from conflating Thiên Di TPTC (Mệnh-Tài-Quan-Di) with Nô Bộc TPTC (Phụ-Tử-Nô).',
        ],
        forbiddenClaims: [
            'No cross-palace star transfer between Thiên Di and Nô Bộc',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX05-02',
        axisId: 'SYNTH-AX-05',
        title: 'W1-I:71 female weakness vs Nô Bộc subordinate-agency & Thiên Thương constraint',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'CONDITIONAL_INTERACTION',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'W1_TONGYUAN_H_L89',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt',
                locator: 'L89 (frame 64R c7)',
                verbatimSha256: '6e99341b29440ad4b1463a2d7f0ecf74cfa85e43545225856434820ae6d5fd68',
            },
            {
                sourceId: 'W1_JUAN5A_I_L70_71',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
                locator: 'L70-L71 (frame 32R)',
                verbatimSha256: 'fe2ce415e6417d8d6c6a92b82096b5c8ac2e80402a5f698118356137783fc9ce',
            },
        ],
        conditionalOperands: [
            'no_boc host stars',
            'thien_di host stars',
            'thien_thuong fixed at no_boc (518,400/518,400)',
        ],
        requiredGatingContracts: ['D-2'],
        additionalBlockingGates: [],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates Nô Bộc Quyền/Lộc & auspicious star subordinate-agency caveat (W1-H:89), fixed Thiên Thương seat, and female W1-I:71 structural scope separately from Thiên Di; abstains from generalizing Thiên Di outward status onto Nô Bộc or emitting employer/HR prose under unadopted D-2.',
        countervailingEvidence: 'Even Quyền-Lộc auspicious stars in Nô Bộc carry labor/subordinate inversion in W1-H:89 (權祿吉星奴僕位縱然官守也奔波); 20 fixed-seat unreachable supporting cells cannot occur outside Nô Bộc / Tật Ách.',
        abstentionConditions: [
            'Abstain from generalizing Thiên Di outward fortune onto Nô Bộc subordinate relations.',
        ],
        forbiddenClaims: [
            'No modern employer/HR prediction from Nô Bộc',
        ],
    }),

    // ---- SYNTH-AX-06 (G07: Phụ Mẫu–Huynh Đệ) ----
    makeRuleContract({
        ruleId: 'R-AX06-01',
        axisId: 'SYNTH-AX-06',
        title: 'Flanking Mệnh (Giáp Cung) & Luminary Parent Roles (太陽父 / 太陰母)',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'CONDITIONAL_INTERACTION',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'J2_818',
                filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
                locator: 'L818',
                verbatimSha256: '527ade043dd46e7895658280aa27e4b602824737051f7ae2a17f703237fa8794',
            },
            {
                sourceId: 'W1_GUSUI_F_L38_40',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                locator: 'L38-L40 (frame 40L)',
                verbatimSha256: '6fbe4f42993205c725f13e9c50ce4b3e7c6b17503316cf104aebcf6ce833b1e1',
            },
        ],
        conditionalOperands: [
            'phu_mau (menh + 1)',
            'huynh_de (menh - 1)',
            'day/night birth hour for Thái Dương / Thái Âm',
            'flank sets (三夾 / 六夾)',
        ],
        requiredGatingContracts: ['D-1'],
        additionalBlockingGates: ['DN_BOUNDARY_OPEN', 'OD-INTERP-01', 'QUARANTINE_1607_SHIBA_FEIXING_XIANGMAO'],
        implementationStatus: 'BLOCKED_BY_GATE',
        implementationStatusRationale: 'Records Thái Dương / Thái Âm placements, Giáp Mệnh flank stars, and strict quarantine of 1607 Shiba Feixing 十二相貌宮 (physiognomy palace != modern Phụ Mẫu), while failing closed with INSUFFICIENT_EVIDENCE on J2:818 luminary陷宮 + day/night + 克父/克母 clauses behind D-1, DN_BOUNDARY_OPEN, and OD-INTERP-01.',
        countervailingEvidence: 'J2:818 author note 余試之屢驗矣 is self-reported experience, NOT empirical validation; day/night hour boundaries outside Tý/Ngọ remain UNRESOLVED (DN_BOUNDARY_OPEN); T1 p.6 descriptive ring prose omits Phụ Mẫu; and 1607 *Shiba Feixing* puts 十二相貌宮 (Physiognomy) in slot 12 instead of 父母宮!',
        abstentionConditions: [
            'Abstain on parent mortality/loss (克父/克母) per OD-INTERP-01 and DN_BOUNDARY_OPEN; quarantine 1607 相貌宮 clauses.',
        ],
        forbiddenClaims: [
            'No parent longevity or death predictions',
            'Never import 1607 相貌宮 into Phụ Mẫu',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX06-02',
        axisId: 'SYNTH-AX-06',
        title: 'Geometric Flank Identity (Phụ Mẫu = Mệnh+1, Huynh Đệ = Mệnh-1)',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INDEPENDENTLY_SUPPORTED',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'CUNG_CHUC',
                filePath: 'backend/src/engine/constants.js',
                locator: 'L7-L10',
                structuralNote: 'CUNG_CHUC[1] = PHỤ MẪU, CUNG_CHUC[11] = HUYNH ĐỆ => Phụ Mẫu and Huynh Đệ are ALWAYS the exact two flanking palaces (Giáp Mệnh) of Mệnh (100% of charts).',
            },
        ],
        conditionalOperands: [
            'menh + 1 === phu_mau',
            'menh - 1 === huynh_de',
        ],
        requiredGatingContracts: [],
        additionalBlockingGates: [],
        implementationStatus: 'IMPLEMENTED',
        implementationStatusRationale: 'Fully implemented geometric verifier proving Phụ Mẫu = fixChi(Mệnh + 1) and Huynh Đệ = fixChi(Mệnh - 1) across 100% of charts while keeping Giáp Mệnh flanking strictly distinct from Phụ Mẫu and Huynh Đệ natal kin clauses.',
        countervailingEvidence: 'Flanking Mệnh (三夾/六夾) requires checking Phụ Mẫu & Huynh Đệ simultaneously, which is distinct from Phụ Mẫu’s own TPTC (Phụ-Tử-Nô) and Huynh Đệ’s own TPTC (Huynh-Tật-Điền).',
        abstentionConditions: [
            'Abstain from conflating Giáp Mệnh star flanking with Phụ Mẫu or Huynh Đệ natal kin clauses.',
        ],
        forbiddenClaims: [
            'No silent substitution of Giáp Mệnh rules into Phụ Mẫu/Huynh Đệ prose',
        ],
    }),

    // ---- SYNTH-AX-07 (G08: Tật Ách) ----
    makeRuleContract({
        ruleId: 'R-AX07-01',
        axisId: 'SYNTH-AX-07',
        title: 'Mệnh-before-Tật Ách inspection order (J2:664 & W1-A:141)',
        provenanceTier: 'DIRECTLY_SOURCE_ATTESTED',
        contractConclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
        schoolScope: 'NAM_PHAI_QUANSHU',
        sourceBasis: [
            {
                sourceId: 'J2_664',
                filePath: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
                locator: 'L664',
                verbatimSha256: '68f8092ca016f30a51db79b4f1c7b2658b8aa73fcbbe8eaff4bb110d572d2b48',
            },
            {
                sourceId: 'W1_SHISI_A_L141_142',
                filePath: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt',
                locator: 'L141-L142 (frame 66R)',
                verbatimSha256: '0bea1993e0ca78ae681ff4663726eab89d2a2f9017b5ebbd50878fcbb8f425eb',
            },
        ],
        conditionalOperands: [
            'menh star brightness + 羊陀火鈴空劫化忌',
            'tat_ach star good/bad + brightness',
            'D-4 method=NONE (presentationOrder metadata only)',
        ],
        requiredGatingContracts: ['D-4'],
        additionalBlockingGates: ['OD-INTERP-01'],
        implementationStatus: 'PARTIAL',
        implementationStatusRationale: 'Evaluates bounded Mệnh-before-Tật Ách inspection sequence metadata and structural star inventories (羊陀火鈴空劫化忌 at Mệnh, stars at Tật Ách) with zero medical diagnosis or mortality prediction; abstains from single combined Mệnh+Tật verdict under unadopted D-4.',
        countervailingEvidence: 'W1-I:13 puts Tật Ách & Điền Trạch outside the Six/Eight Seats (外有田宅疾厄已錄于后); J2:664 gives inspection sequence only, NOT numeric risk addition or medical diagnosis.',
        abstentionConditions: [
            'Abstain from emitting medical-risk scores, diagnoses, or combining Mệnh+Tật into a single applicability verdict under D-4.',
        ],
        forbiddenClaims: [
            'No medical prediction or diagnosis',
            'No numeric weighting between Mệnh and Tật Ách',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX07-02',
        axisId: 'SYNTH-AX-07',
        title: 'Tật Ách ↔ Huynh Đệ / Điền Trạch TPTC & Thân / Phúc interaction boundary',
        provenanceTier: 'ENGINEERING_DERIVED_STRUCTURAL_RELATION',
        contractConclusionCategory: 'INSUFFICIENT_EVIDENCE',
        schoolScope: 'ALL_B3_QUANSHU_TRADITIONS',
        sourceBasis: [
            {
                sourceId: 'CUNG_CHUC',
                filePath: 'backend/src/engine/constants.js',
                locator: 'L7-L10',
                structuralNote: 'tat_ach (index 7, +7 from menh) forms TPTC with phu_mau (1, opp tat_ach), dien_trach (3, +4 from huynh_de), and huynh_de (11, +4 from tat_ach); fixed seat of Thiên Sứ (+7); never hosts natal Thân (isThan = 0/518,400).',
            },
        ],
        conditionalOperands: [
            'tptc(tat_ach) = {tat_ach, phu_mau, dien_trach, huynh_de}',
            'nhi_hop(tat_ach) varies by branch parity',
            'thien_su fixed at tat_ach',
        ],
        requiredGatingContracts: ['D-1', 'D-5', 'SP-01'],
        additionalBlockingGates: [],
        implementationStatus: 'BLOCKED_BY_GATE',
        implementationStatusRationale: 'Verifies Tật Ách TPTC ({tat_ach, phu_mau, dien_trach, huynh_de}), fixed Thiên Sứ seat, and 0/518,400 TPTC intersection with Phúc Đức or natal Thân, while failing closed with INSUFFICIENT_EVIDENCE (epistemicState: UNKNOWN) because D-1, D-5, and SP-01 remain unadopted.',
        countervailingEvidence: 'Phúc Đức (index 2) and Thân (even offsets 0,2,4,6,8,10) have ZERO direct TPTC intersection with Tật Ách (index 7, odd offset).',
        abstentionConditions: [
            'Abstain from treating Phúc Đức or natal Thân as TPTC projections onto Tật Ách.',
        ],
        forbiddenClaims: [
            'No false TPTC link between Tật Ách and Phúc Đức/Thân',
        ],
    }),
    makeRuleContract({
        ruleId: 'R-AX07-03',
        axisId: 'SYNTH-AX-07',
        title: 'Nhất Lục Cộng Tông (一六共宗: Mệnh 1 ↔ Tật Ách 6) strict school-isolation boundary',
        provenanceTier: 'SCHOOL_SPECIFIC_INTERPRETATION',
        contractConclusionCategory: 'CONFLICTING_SCHOOL',
        schoolScope: 'BAC_PHAI_KHAM_THIEN_ONLY (NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION)',
        sourceBasis: [
            {
                sourceId: 'WAVE21_WF21_14',
                filePath: 'docs/engineering/release-preparation/advanced-wave21-classical-dossiers/wave21-advanced-classical-dossiers.v1.json',
                locator: 'WF21-14',
                structuralNote: '0 occurrences of 一六共宗 / 命疾同宗 in Toàn Thư or 1607 Daozang; originates in Hà Đồ (天一生水，地六成之) and is adapted onto CCW 12-palace ring (Mệnh=1 <-> Tật Ách=6 via CCW sequence 1 Mệnh(0), 2 Huynh(11), 3 Phu(10), 4 Tử(9), 5 Tài(8), 6 Tật(7), corresponding to B3 CUNG_CHUC index 7).',
            },
        ],
        conditionalOperands: [
            'bac_phai_only_profile',
            'CCW_index(tat_ach) === 6 from menh (fixChi(menh - 5) === fixChi(menh + 7))',
        ],
        requiredGatingContracts: ['D-3', 'D-4'],
        additionalBlockingGates: ['BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED'],
        implementationStatus: 'BLOCKED_BY_GATE',
        implementationStatusRationale: 'Verifies structural CCW 1-to-6 ring offset (Mệnh index 0 to Tật Ách index 7) and enforces strict Bắc Phái school isolation (epistemicState: NOT_EVALUATED for un-ingested Bắc Phái corpus and Quanshu/VN Tam Hợp synthesis) behind D-3, D-4, and BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED.',
        countervailingEvidence: 'WF21-14 proves NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION in Toàn Thư or Wanli Daozang; blocked by BAC_PHAI_PRIMARY_CORPUS_NOT_INGESTED and AI_NO_DECISION.',
        abstentionConditions: [
            'Strictly BLOCKED_WITH_EVIDENCE outside isolated Anti 3 Bắc Phái research; never activate in Quanshu/VN Tam Hợp synthesis.',
        ],
        forbiddenClaims: [
            'Never present Nhất Lục Cộng Tông as a Toàn Thư rule',
        ],
    }),
]);

const AXIS_CONTRACT_BY_ID = Object.freeze(
    Object.fromEntries(CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.map((ax) => [ax.axisId, ax]))
);

const RULE_CONTRACT_BY_ID = Object.freeze(
    Object.fromEntries(CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((r) => [r.ruleId, r]))
);

const MAJOR_14_STAR_IDS = Object.freeze(new Set([
    'tu_vi',
    'thien_co',
    'thai_duong',
    'vu_khuc',
    'thien_dong',
    'liem_trinh',
    'thien_phu',
    'thai_am',
    'tham_lang',
    'cu_mon',
    'thien_tuong',
    'thien_luong',
    'that_sat',
    'pha_quan',
]));

const EVEN_THAN_PALACE_IDS = Object.freeze([
    'menh',
    'phuc_duc',
    'quan_loc',
    'thien_di',
    'tai_bach',
    'phu_the',
]);
const EVEN_THAN_PALACE_SET = Object.freeze(new Set(EVEN_THAN_PALACE_IDS));

const ODD_NON_THAN_PALACE_IDS = Object.freeze([
    'phu_mau',
    'dien_trach',
    'no_boc',
    'tat_ach',
    'tu_tuc',
    'huynh_de',
]);
const ODD_NON_THAN_PALACE_SET = Object.freeze(new Set(ODD_NON_THAN_PALACE_IDS));

const FLANK_MALEFIC_STAR_IDS = Object.freeze([
    'hoa_ky',
    'dia_khong',
    'dia_kiep',
    'hoa_tinh',
    'linh_tinh',
    'kinh_duong',
    'da_la',
]);

const FLANK_AUSPICIOUS_STAR_IDS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
    'loc_ton',
    'hoa_loc',
    'hoa_quyen',
    'hoa_khoa',
]);

const MALEFIC_AND_KY_STAR_IDS = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
    'hoa_ky',
]);

const FEMALE_DAO_HOA_HINH_SAT_STAR_IDS = Object.freeze([
    'dao_hoa',
    'hong_loan',
    'thien_hy',
    'thien_dieu',
    'thien_hinh',
    'that_sat',
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
]);

const FORBIDDEN_EVALUATIVE_KEYS = Object.freeze(new Set([
    'score',
    'confidencePct',
    'netPolarity',
    'overallScore',
    'fortuneScore',
    'numericFortuneScore',
    'polarityScore',
]));

const FORBIDDEN_PROTOTYPE_KEYS = Object.freeze(new Set(['__proto__', 'constructor', 'prototype']));

const DENIED_SPOOF_FLAGS = Object.freeze(new Set([
    'approved',
    'authenticated',
    'bypassGovernance',
    'd1Adopted',
    'd2Adopted',
    'd3Adopted',
    'd4Adopted',
    'd5Adopted',
    'd6Adopted',
    'd7Adopted',
    'd7TemporalAdopted',
    'sp01Adopted',
    'editorialApproved',
    'editorialRelease',
    'httpRoutes',
    'interpretationAllowed',
    'isPermissionToPublish',
    'netting',
    'numericScore',
    'confidencePercentage',
    'ownerAuthorized',
    'proseAllowed',
    'publicExposure',
    'publication',
    'releaseAuthorized',
    'released',
    'runtimeActivated',
    'scoring',
    'temporalRuntimeActivated',
    'activateTemporal',
    'universalPrecedence',
    'winner',
    'winnerProfileId',
    'definitePersonalPredictionsAllowed',
    'definiteFutureEventPredictionsAllowed',
]));

const ALLOWED_SYNTHESIS_OPTION_KEYS = Object.freeze(new Set([
    'v3Runtime',
    'axisFilter',
    'ruleFilter',
    'periodScope',
    'queryContext',
    'includeWave25Correctness',
]));

const ALLOWED_QUERY_CONTEXT_KEYS = Object.freeze(new Set([
    'targetThanPalaceId',
    'conjunctiveMenhTptcStars',
    'requireVcdBorrowing',
    'historicalClauseSource',
    'strictGateClosure',
]));

function fixChi12(branchId) {
    return ((((branchId - 1) % 12) + 12) % 12) + 1;
}

function nhiHopPartnerBranchId(branchId) {
    // Tí(1)↔Sửu(2), Dần(3)↔Hợi(12), Mão(4)↔Tuất(11), Thìn(5)↔Dậu(10), Tị(6)↔Thân(9), Ngọ(7)↔Mùi(8)
    return fixChi12(3 - branchId);
}

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) {
        return value;
    }
    seen.add(value);
    if (Object.isFrozen(value)) {
        return value;
    }
    const keys = Reflect.ownKeys(value);
    for (let i = 0; i < keys.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(value, keys[i]);
        if (desc && Object.hasOwn(desc, 'value')) {
            deepFreeze(desc.value, seen);
        }
    }
    return Object.freeze(value);
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function sha256Utf8(text) {
    return createHash('sha256').update(String(text), 'utf8').digest('hex');
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
                return true;
            }
        }
        return false;
    } catch {
        return true;
    }
}

function detectSpoofedFlags(value) {
    const found = new Set();
    const seen = new WeakSet();
    const walk = (v, depth) => {
        if (v === null || typeof v !== 'object' || types.isProxy(v) || depth > 24 || seen.has(v)) return;
        seen.add(v);
        const keys = Object.getOwnPropertyNames(v);
        for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (DENIED_SPOOF_FLAGS.has(key)) {
                found.add(key);
            }
            const d = Object.getOwnPropertyDescriptor(v, key);
            if (d && Object.hasOwn(d, 'value') && d.get === undefined && d.set === undefined) {
                walk(d.value, depth + 1);
            }
        }
    };
    walk(value, 0);
    return [...found].sort();
}

function guardBirthInputOrChart(birthInputOrChart) {
    if (
        birthInputOrChart === null
        || typeof birthInputOrChart !== 'object'
        || Array.isArray(birthInputOrChart)
        || types.isProxy(birthInputOrChart)
    ) {
        return { ok: false, reasonCode: 'INVALID_INPUT', spoofedFlags: [] };
    }
    const spoofedFlags = detectSpoofedFlags(birthInputOrChart);
    if (spoofedFlags.length > 0) {
        return {
            ok: false,
            reasonCode: 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED',
            spoofedFlags,
        };
    }
    const snap = snapshotData(birthInputOrChart, {
        nodes: 65536,
        depth: 32,
        keys: 4096,
        string: 1 << 20,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_INPUT', spoofedFlags: [] };
    }
    return { ok: true, value: snap.value };
}

function isNormalizedChart(candidate) {
    if (!candidate || typeof candidate !== 'object' || types.isProxy(candidate) || candidate.ok !== true) {
        return false;
    }
    if (!Array.isArray(candidate.palaces) || candidate.palaces.length !== 12) {
        return false;
    }
    if (candidate.lunar !== undefined && candidate.lunar !== null && !isPlainRecord(candidate.lunar)) {
        return false;
    }
    if (candidate.input !== undefined && candidate.input !== null && !isPlainRecord(candidate.input)) {
        return false;
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (let i = 0; i < candidate.palaces.length; i += 1) {
        const p = candidate.palaces[i];
        if (!isPlainRecord(p)) return false;
        if (!Number.isInteger(p.branchId) || p.branchId < 1 || p.branchId > 12) return false;
        if (typeof p.functionId !== 'string' || !PALACE_FUNCTION_ORDER.includes(p.functionId)) return false;
        if (!Array.isArray(p.stars)) return false;
        for (let j = 0; j < p.stars.length; j += 1) {
            const s = p.stars[j];
            if (!isPlainRecord(s) || typeof s.starId !== 'string') return false;
        }
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    return seenBranches.size === 12 && seenFunctions.size === 12;
}

function extractBirthInputFromChart(chart) {
    const inp = chart?.input;
    if (!inp || typeof inp !== 'object') return null;
    if (
        Number.isInteger(inp.year)
        && Number.isInteger(inp.month)
        && Number.isInteger(inp.day)
        && Number.isInteger(inp.hour)
        && (inp.gender === 1 || inp.gender === -1)
    ) {
        return {
            year: inp.year,
            month: inp.month,
            day: inp.day,
            hour: inp.hour,
            gender: inp.gender,
        };
    }
    return null;
}

function normalizeClaimToken(raw, fallback) {
    if (Array.isArray(raw)) {
        const parts = raw
            .filter((x) => typeof x === 'string' && x.trim().length > 0)
            .map((x) => x.normalize('NFC').trim());
        const uniq = [...new Set(parts)].sort();
        return uniq.length > 0 ? uniq.join('+') : fallback;
    }
    if (typeof raw === 'string') {
        const trimmed = raw.normalize('NFC').trim();
        return trimmed.length > 0 ? trimmed : fallback;
    }
    return fallback;
}

/**
 * G10 — Defines the canonical 6-tuple claim identity (`source`, `star`, `condition`, `anchor`, `profile`, `period`)
 * and computes its deterministic SHA-256 identity digest and canonical `claimId`.
 */
export function buildCanonicalSynthesisClaimIdentity(rawClaim) {
    if (!rawClaim || typeof rawClaim !== 'object' || Array.isArray(rawClaim) || types.isProxy(rawClaim) || hasHostileDescriptors(rawClaim)) {
        throw new TypeError('INVALID_SYNTHESIS_CLAIM_OBJECT');
    }
    const claimSnap = snapshotData(rawClaim, { nodes: 4096, depth: 8, keys: 128, string: 65536, allowUndefined: true });
    if (!claimSnap.ok || !isPlainRecord(claimSnap.value)) {
        throw new TypeError('INVALID_SYNTHESIS_CLAIM_OBJECT');
    }
    const safeClaim = claimSnap.value;
    const sourceObj = safeClaim.identity !== undefined
        ? safeClaim.identity
        : safeClaim;
    if (!isPlainRecord(sourceObj)) {
        throw new TypeError('INVALID_SYNTHESIS_CLAIM_IDENTITY');
    }

    const identity = {
        source: normalizeClaimToken(sourceObj.source, 'UNSPECIFIED_SOURCE'),
        star: normalizeClaimToken(sourceObj.star, '*'),
        condition: normalizeClaimToken(sourceObj.condition, 'UNSPECIFIED_CONDITION'),
        anchor: normalizeClaimToken(sourceObj.anchor, 'UNSPECIFIED_ANCHOR'),
        profile: normalizeClaimToken(sourceObj.profile, 'ALL_B3_QUANSHU_TRADITIONS'),
        period: normalizeClaimToken(sourceObj.period, 'NATAL'),
    };

    const canonicalTupleKey = JSON.stringify([
        identity.source,
        identity.star,
        identity.condition,
        identity.anchor,
        identity.profile,
        identity.period,
    ]);
    const claimIdentitySha256 = sha256Utf8(canonicalTupleKey);
    const claimId = `CLAIM:${claimIdentitySha256.slice(0, 24)}`;

    return deepFreeze({
        claimId,
        claimIdentitySha256,
        canonicalTupleKey,
        identity,
    });
}

/**
 * G10 — Deterministically deduplicates synthesis claims by canonical 6-tuple identity
 * (`source`, `star`, `condition`, `anchor`, `profile`, `period`) without collapsing
 * distinct source-supported claims across sources, stars, conditions, anchors, profiles, or periods.
 */
export function deduplicateSynthesisClaims(rawClaims = []) {
    if (!Array.isArray(rawClaims) || types.isProxy(rawClaims)) {
        throw new TypeError('INVALID_SYNTHESIS_CLAIMS_ARRAY');
    }
    const claimsSnap = snapshotData(rawClaims, { nodes: 65536, depth: 12, keys: 8192, string: 65536, allowUndefined: true });
    if (!claimsSnap.ok || !Array.isArray(claimsSnap.value)) {
        throw new TypeError('INVALID_SYNTHESIS_CLAIMS_ARRAY');
    }
    const safeClaims = claimsSnap.value;

    const bySha = new Map();
    let duplicateReferencesCollapsed = 0;

    for (let i = 0; i < safeClaims.length; i += 1) {
        const raw = safeClaims[i];
        const built = buildCanonicalSynthesisClaimIdentity(raw);
        const key = built.claimIdentitySha256;

        const axisIds = Array.isArray(raw.referencedByAxisIds)
            ? raw.referencedByAxisIds.filter((x) => typeof x === 'string' && x.length > 0)
            : (typeof raw.axisId === 'string' && raw.axisId.length > 0 ? [raw.axisId] : []);
        const ruleIds = Array.isArray(raw.referencedByRuleIds)
            ? raw.referencedByRuleIds.filter((x) => typeof x === 'string' && x.length > 0)
            : (typeof raw.ruleId === 'string' && raw.ruleId.length > 0 ? [raw.ruleId] : []);
        const unitIds = Array.isArray(raw.evidenceUnitIds)
            ? raw.evidenceUnitIds.filter((x) => typeof x === 'string' && x.length > 0)
            : (typeof raw.unitId === 'string' && raw.unitId.length > 0 ? [raw.unitId] : []);
        const countervailingNotes = Array.isArray(raw.countervailingNotes)
            ? raw.countervailingNotes.filter((x) => typeof x === 'string' && x.length > 0)
            : (typeof raw.countervailingNote === 'string' && raw.countervailingNote.length > 0 ? [raw.countervailingNote] : []);

        if (!bySha.has(key)) {
            bySha.set(key, {
                claimId: built.claimId,
                claimIdentitySha256: built.claimIdentitySha256,
                identity: built.identity,
                claimKind: typeof raw.claimKind === 'string' ? raw.claimKind : 'STRUCTURAL_FACT',
                epistemicState: EPISTEMIC_STATE_SET.has(raw.epistemicState) ? raw.epistemicState : 'EVALUATED',
                conclusionCategory: CONCLUSION_CATEGORY_SET.has(raw.conclusionCategory)
                    ? raw.conclusionCategory
                    : 'INDEPENDENTLY_SUPPORTED',
                axisSet: new Set(axisIds),
                ruleSet: new Set(ruleIds),
                unitSet: new Set(unitIds),
                countervailingSet: new Set(countervailingNotes),
                occurrenceCount: 1,
            });
        } else {
            duplicateReferencesCollapsed += 1;
            const existing = bySha.get(key);
            existing.occurrenceCount += 1;
            for (const a of axisIds) existing.axisSet.add(a);
            for (const r of ruleIds) existing.ruleSet.add(r);
            for (const u of unitIds) existing.unitSet.add(u);
            for (const c of countervailingNotes) existing.countervailingSet.add(c);
        }
    }

    const claims = [...bySha.values()]
        .sort((a, b) => a.claimIdentitySha256.localeCompare(b.claimIdentitySha256))
        .map((entry) => ({
            claimId: entry.claimId,
            claimIdentitySha256: entry.claimIdentitySha256,
            identity: { ...entry.identity },
            claimKind: entry.claimKind,
            epistemicState: entry.epistemicState,
            conclusionCategory: entry.conclusionCategory,
            referencedByAxisIds: [...entry.axisSet].sort(),
            referencedByRuleIds: [...entry.ruleSet].sort(),
            evidenceUnitIds: [...entry.unitSet].sort(),
            countervailingNotes: [...entry.countervailingSet].sort(),
            occurrenceCount: entry.occurrenceCount,
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            universalPrecedence: false,
            publication: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
        }));

    const claimsDigestSha256 = sha256Canonical(claims);
    return deepFreeze({
        inputClaimCount: rawClaims.length,
        uniqueClaimCount: claims.length,
        duplicateReferencesCollapsed,
        claimsDigestSha256,
        claims,
    });
}

function buildRefusedDiagnostic(reasonCode, extra = {}) {
    const base = {
        schema: CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
        ok: false,
        status: 'REFUSED',
        reasonCode,
        spoofedFlags: Object.freeze(extra.spoofedFlags ?? []),
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        policyInvariants: { ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS },
        chartMeta: null,
        layer1NamPhaiV3: null,
        layer2TrungChau60: null,
        layer3TuHoaPhiTinh: null,
        layer4ControlledSynthesis: null,
    };
    const diagnosticDigest = sha256Canonical(base);
    return deepFreeze({ ...base, diagnosticDigest });
}

function resolveCalendarCertaintyState(effectiveBirthInput) {
    if (!effectiveBirthInput) {
        return {
            certainty: 'SYNTHETIC_PRECAST_NO_CIVIL_DATE',
            isCertainComputed: true,
            lunarYearUncertain: false,
            reasonCode: null,
        };
    }
    const datePart = {
        day: effectiveBirthInput.day,
        month: effectiveBirthInput.month,
        year: effectiveBirthInput.year,
    };
    const conv = convertB3(datePart);
    if (!conv.ok) {
        return {
            certainty: 'INVALID_OR_UNSUPPORTED_DATE',
            isCertainComputed: false,
            lunarYearUncertain: false,
            reasonCode: conv.code ?? 'NOT_EVALUABLE_CALENDAR',
        };
    }
    const yearUnc = isB3LunarYearUncertain(datePart);
    if (yearUnc) {
        return {
            certainty: conv.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
            isCertainComputed: false,
            lunarYearUncertain: true,
            reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        };
    }
    if (conv.calendar?.certainty !== 'COMPUTED') {
        return {
            certainty: conv.calendar?.certainty ?? 'BOUNDARY_UNCERTAIN',
            isCertainComputed: false,
            lunarYearUncertain: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
        };
    }
    return {
        certainty: 'COMPUTED',
        isCertainComputed: true,
        lunarYearUncertain: false,
        reasonCode: null,
    };
}

function buildChartIndex(chart) {
    const byFunction = new Map();
    const byBranch = new Map();
    let thanPalace = null;
    const thanPalacesAll = [];

    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const starIds = [];
        for (let j = 0; j < p.stars.length; j += 1) {
            const sid = p.stars[j]?.starId;
            if (typeof sid === 'string' && sid.length > 0) {
                starIds.push(sid);
            }
        }
        const majorStarIds = starIds.filter((sid) => MAJOR_14_STAR_IDS.has(sid));
        const info = {
            functionId: p.functionId,
            branchId: p.branchId,
            branchName: p.branchName ?? null,
            isMenh: Boolean(p.isMenh || p.functionId === 'menh'),
            isThan: Boolean(p.isThan),
            starIds,
            starSet: new Set(starIds),
            majorStarIds,
            isVcd: majorStarIds.length === 0,
        };
        byFunction.set(p.functionId, info);
        byBranch.set(p.branchId, info);
        if (info.isThan) {
            thanPalacesAll.push(info);
            if (!thanPalace) thanPalace = info;
        }
    }

    const tptcOfFunction = (fnId) => {
        const host = byFunction.get(fnId);
        if (!host) return null;
        const opp = byBranch.get(fixChi12(host.branchId + 6));
        const trinePlus4 = byBranch.get(fixChi12(host.branchId + 4));
        const trinePlus8 = byBranch.get(fixChi12(host.branchId + 8));
        const nhiHop = byBranch.get(nhiHopPartnerBranchId(host.branchId));
        const flankPlus1 = byBranch.get(fixChi12(host.branchId + 1));
        const flankMinus1 = byBranch.get(fixChi12(host.branchId - 1));
        const tptcPalaces = [host, opp, trinePlus4, trinePlus8].filter(Boolean);
        const tptcStarSet = new Set();
        for (const tp of tptcPalaces) {
            for (const s of tp.starIds) tptcStarSet.add(s);
        }
        return {
            host,
            opposite: opp ?? null,
            trineWings: [trinePlus4, trinePlus8].filter(Boolean),
            nhiHop: nhiHop ?? null,
            flanks: [flankMinus1, flankPlus1].filter(Boolean),
            tptcFunctionIds: tptcPalaces.map((x) => x.functionId),
            tptcStarIds: [...tptcStarSet].sort(),
            tptcStarSet,
        };
    };

    return {
        byFunction,
        byBranch,
        menh: byFunction.get('menh') ?? null,
        than: thanPalace,
        thanPalacesAll,
        tptcOfFunction,
    };
}

function collectLayer1NamPhaiV3(chart, effectiveBirthInput, v3Runtime) {
    if (!effectiveBirthInput || !v3Runtime || typeof v3Runtime.interpretIdentified !== 'function') {
        return {
            status: 'UNAVAILABLE_WITHOUT_BIRTH_INPUT_OR_RUNTIME',
            releasedUnitCount: 0,
            duplicateUnitsPrevented: 0,
            undeterminedUnitCount: 0,
            evaluatedSelectionsCount: 0,
            releasedUnits: [],
            undeterminedUnits: [],
            sourceAttributions: [],
            byPalace: {},
        };
    }

    const conversion = convertB3({
        day: effectiveBirthInput.day,
        month: effectiveBirthInput.month,
        year: effectiveBirthInput.year,
    });
    if (!conversion.ok || conversion.calendar?.certainty !== 'COMPUTED') {
        return {
            status: 'NOT_EVALUABLE_CALENDAR_UNCERTAIN',
            releasedUnitCount: 0,
            duplicateUnitsPrevented: 0,
            undeterminedUnitCount: 0,
            evaluatedSelectionsCount: 0,
            releasedUnits: [],
            undeterminedUnits: [],
            sourceAttributions: [],
            byPalace: {},
        };
    }

    const hostedByPalace = new Map();
    for (let i = 0; i < chart.palaces.length; i += 1) {
        const p = chart.palaces[i];
        const starSet = new Set();
        for (let j = 0; j < p.stars.length; j += 1) {
            if (typeof p.stars[j]?.starId === 'string') {
                starSet.add(p.stars[j].starId);
            }
        }
        hostedByPalace.set(p.functionId, starSet);
    }

    const authorizedSelections = typeof v3Runtime.authorizedSelections === 'function'
        ? v3Runtime.authorizedSelections()
        : [];

    const seenUnitIds = new Set();
    const seenUndeterminedIds = new Set();
    const releasedUnits = [];
    const undeterminedUnits = [];
    const attributionSet = new Set();
    const byPalace = {};
    let duplicateUnitsPrevented = 0;
    let evaluatedSelectionsCount = 0;

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        byPalace[PALACE_FUNCTION_ORDER[i]] = [];
    }

    for (let i = 0; i < authorizedSelections.length; i += 1) {
        const sel = authorizedSelections[i];
        const hostedStars = hostedByPalace.get(sel.palaceId);
        if (!hostedStars || !hostedStars.has(sel.starId)) {
            continue;
        }
        evaluatedSelectionsCount += 1;

        const identified = v3Runtime.interpretIdentified(effectiveBirthInput, {
            starId: sel.starId,
            palaceId: sel.palaceId,
        });

        const served = identified?.served ?? [];
        const interpretations = identified?.response?.interpretations ?? [];

        for (let j = 0; j < served.length; j += 1) {
            const identity = served[j];
            const interp = interpretations[j] ?? {};
            const unitId = identity?.unitId;
            if (typeof unitId !== 'string' || unitId.length === 0) continue;

            if (seenUnitIds.has(unitId)) {
                duplicateUnitsPrevented += 1;
                continue;
            }
            seenUnitIds.add(unitId);

            const attribution = typeof interp.attributionVi === 'string' ? interp.attributionVi : null;
            if (attribution) attributionSet.add(attribution);

            const unitRecord = {
                unitId,
                candidateId: identity.candidateId ?? null,
                contentDigest: identity.contentDigest ?? null,
                starId: interp.starId ?? sel.starId,
                palaceId: interp.palace ?? sel.palaceId,
                polarity: typeof interp.polarity === 'string' ? interp.polarity : 'unknown',
                applicability: interp.applicability ?? 'APPLIES',
                servedUnder: Array.isArray(identity.servedUnder) ? [...identity.servedUnder] : null,
                attributionVi: attribution,
                sourceDisclosureVi: typeof interp.sourceDisclosureVi === 'string' ? interp.sourceDisclosureVi : null,
                provenance: interp.provenance
                    ? {
                        sourceAuthentication: interp.provenance.sourceAuthentication ?? 'unverified',
                        noteVi: interp.provenance.noteVi ?? null,
                    }
                    : { sourceAuthentication: 'unverified', noteVi: null },
            };

            releasedUnits.push(unitRecord);
            if (Array.isArray(byPalace[unitRecord.palaceId])) {
                byPalace[unitRecord.palaceId].push(unitRecord.unitId);
            }
        }

        const undet = identified?.undetermined ?? [];
        for (let j = 0; j < undet.length; j += 1) {
            const u = undet[j];
            if (typeof u?.unitId === 'string' && !seenUndeterminedIds.has(u.unitId)) {
                seenUndeterminedIds.add(u.unitId);
                undeterminedUnits.push({
                    unitId: u.unitId,
                    candidateId: u.candidateId ?? null,
                    contentDigest: u.contentDigest ?? null,
                    starId: sel.starId,
                    palaceId: sel.palaceId,
                    servedUnder: Array.isArray(u.servedUnder) ? [...u.servedUnder] : null,
                });
            }
        }
    }

    releasedUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));
    undeterminedUnits.sort((a, b) => a.unitId.localeCompare(b.unitId));

    return {
        status: 'RESOLVED',
        activeDecisionIds: typeof v3Runtime.activeDecisionIds === 'function'
            ? (v3Runtime.activeDecisionIds() ?? [])
            : [],
        releasedUnitCount: releasedUnits.length,
        duplicateUnitsPrevented,
        undeterminedUnitCount: undeterminedUnits.length,
        evaluatedSelectionsCount,
        releasedUnits,
        undeterminedUnits,
        sourceAttributions: [...attributionSet].sort(),
        byPalace,
    };
}

function collectLayer2TrungChau60(chart) {
    const orbit = identifyChartOrbit(chart);
    const starSystems = evaluateAll12PalaceStarSystems(chart);

    const palaceStates = {};
    const lucVuongDivergences = [];
    const structuralBreakers = [];
    const structuralRescues = [];
    const structuralTransformations = [];

    for (let i = 0; i < PALACE_FUNCTION_ORDER.length; i += 1) {
        const fnId = PALACE_FUNCTION_ORDER[i];
        const lucState = evaluateTrungChauFormationState(chart, fnId, { variant: 'LUC_BAN_TRIEU' });
        const vuongState = evaluateTrungChauFormationState(chart, fnId, { variant: 'VUONG_DINH_CHI' });
        const comparison = compareLucVuongVariantsOnChart(chart, fnId);

        const stateDivergent = lucState.state !== vuongState.state || comparison.stateAgreement === false;
        const variantDivergent = comparison.variantAgreement === false;

        palaceStates[fnId] = {
            functionId: fnId,
            systemId: lucState.systemId ?? vuongState.systemId ?? null,
            lucBanTrieuState: lucState.state ?? null,
            vuongDinhChiState: vuongState.state ?? null,
            stateAgreement: !stateDivergent,
            variantAgreement: !variantDivergent,
            winner: null,
            netting: false,
            activeBreakers: [...(lucState.activeBreakers ?? [])],
            rescues: [...(lucState.rescues ?? [])],
            transformations: [...(lucState.transformations ?? [])],
            blockingContracts: [...(lucState.blockingContracts ?? [])],
        };

        if (stateDivergent || variantDivergent) {
            lucVuongDivergences.push({
                functionId: fnId,
                systemId: lucState.systemId ?? vuongState.systemId ?? null,
                lucBanTrieuState: lucState.state ?? null,
                vuongDinhChiState: vuongState.state ?? null,
                applicableAxes: [...(comparison.applicableAxes ?? [])],
                winner: null,
                netting: false,
                decisionOutcome: 'AI_NO_DECISION',
            });
        }

        for (const b of lucState.activeBreakers ?? []) {
            structuralBreakers.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...b });
        }
        for (const r of lucState.rescues ?? []) {
            structuralRescues.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...r });
        }
        for (const t of lucState.transformations ?? []) {
            structuralTransformations.push({ functionId: fnId, variant: 'LUC_BAN_TRIEU', ...t });
        }
    }

    return {
        status: starSystems?.ok ? 'RESOLVED_INERT' : 'PARTIAL',
        governanceLocks: {
            publication: TRUNG_CHAU_GOVERNANCE_LOCKS.publication,
            editorialRelease: TRUNG_CHAU_GOVERNANCE_LOCKS.editorialRelease,
            interpretationAllowed: TRUNG_CHAU_GOVERNANCE_LOCKS.interpretationAllowed,
        },
        winner: null,
        netting: false,
        orbit,
        palaceCount: starSystems?.palaces?.length ?? 0,
        starSystemsByFunctionId: starSystems?.byFunctionId ?? {},
        palaceStates,
        lucVuongDivergenceCount: lucVuongDivergences.length,
        lucVuongDivergences,
        structuralBreakers,
        structuralRescues,
        structuralTransformations,
    };
}

function collectLayer3TuHoaPhiTinh(chart, effectiveBirthInput) {
    const canIndex = chart?.lunar?.canIndex;
    const laiNhan = Number.isInteger(canIndex)
        ? identifyLaiNhanCung(canIndex, chart)
        : { ok: false, status: 'MISSING_CAN_INDEX' };

    const phiHoaGraph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: false,
    });

    const structuralRelations = phiHoaGraph?.ok
        ? analyzePhiHoaStructuralRelations(phiHoaGraph)
        : {
            ok: false,
            status: 'BLOCKED',
            reasonCode: phiHoaGraph?.reasonCode ?? 'PHI_HOA_GRAPH_UNAVAILABLE',
            tuHoaRelations: null,
            kyChuyenKy: null,
            locTuyKyTau: null,
        };

    const crossSchoolMatrix = effectiveBirthInput
        ? verifyTuHoaPhiTinhCrossSchoolMatrix(effectiveBirthInput)
        : null;

    const birthYearStemName = laiNhan?.birthYearStemName ?? chart?.lunar?.can ?? null;
    const isConsensusStem = typeof birthYearStemName === 'string' && CONSENSUS_TU_HOA_STEMS.includes(birthYearStemName);
    const isDisputedStem = typeof birthYearStemName === 'string' && DISPUTED_TU_HOA_STEMS.includes(birthYearStemName);

    const stemMatrixRow = (birthYearStemName && crossSchoolMatrix?.crossSchoolTuHoaMatrix?.byStem)
        ? (crossSchoolMatrix.crossSchoolTuHoaMatrix.byStem[birthYearStemName] ?? null)
        : null;

    const disputedStemMatrix = crossSchoolMatrix?.crossSchoolTuHoaMatrix?.disputedStemDivergenceMatrix ?? null;

    return {
        status: (laiNhan?.ok && phiHoaGraph?.ok && structuralRelations?.ok) ? 'RESOLVED_INERT' : 'PARTIAL',
        governanceLocks: {
            publication: PHI_TINH_GOVERNANCE_LOCKS.publication,
            editorialRelease: PHI_TINH_GOVERNANCE_LOCKS.editorialRelease,
            interpretationAllowed: PHI_TINH_GOVERNANCE_LOCKS.interpretationAllowed,
            temporalActivation: PHI_TINH_GOVERNANCE_LOCKS.temporalActivation,
        },
        winner: null,
        netting: false,
        decisionOutcome: crossSchoolMatrix?.decisionOutcome ?? 'AI_NO_DECISION',
        birthYearStem: {
            canIndex: Number.isInteger(canIndex) ? canIndex : null,
            stemName: birthYearStemName,
            classification: isDisputedStem ? 'DISPUTED_CROSS_SCHOOL' : (isConsensusStem ? 'CONSENSUS_CROSS_SCHOOL' : 'UNKNOWN'),
            isConsensusStem,
            isDisputedStem,
            winner: null,
            decisionOutcome: 'AI_NO_DECISION',
            crossSchoolRow: stemMatrixRow,
        },
        laiNhanCung: laiNhan?.ok
            ? {
                ok: true,
                birthYearStemIndex: laiNhan.birthYearStemIndex,
                birthYearStemName: laiNhan.birthYearStemName,
                menhBranchId: laiNhan.menhBranchId,
                menhBranchName: laiNhan.menhBranchName,
                laiNhanBranchId: laiNhan.laiNhanBranchId,
                laiNhanBranchName: laiNhan.laiNhanBranchName,
                laiNhanFunctionId: laiNhan.laiNhanFunctionId,
                laiNhanClassification: laiNhan.laiNhanClassification,
                isTuChinhVi: laiNhan.isTuChinhVi,
                tuChinhViReference: [...TU_CHINH_VI_FUNCTIONS],
            }
            : { ok: false, status: laiNhan?.status ?? 'UNAVAILABLE' },
        nhatLucCongTong: laiNhan?.ok && laiNhan.nhatLucCongTongPartner
            ? { ...laiNhan.nhatLucCongTongPartner }
            : null,
        cucBoundary: laiNhan?.ok
            ? {
                cucPolarity: laiNhan.cucPolarity,
                isNoiCuc: laiNhan.cucPolarity === 'NOI_CUC',
                isNgoaiCuc: laiNhan.cucPolarity === 'NGOAI_CUC',
                noiCucFunctions: [...NOI_CUC_FUNCTIONS],
                ngoaiCucFunctions: [...NGOAI_CUC_FUNCTIONS],
            }
            : null,
        phiHoaGraph: {
            ok: Boolean(phiHoaGraph?.ok),
            mode: phiHoaGraph?.mode ?? PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: phiHoaGraph?.tuHoaProfileId ?? 'RUNTIME_ENGINE',
            edgesSha256: phiHoaGraph?.edgesSha256 ?? null,
            edgeStats: phiHoaGraph?.edgeStats ?? null,
            edgeCount: Array.isArray(phiHoaGraph?.edges) ? phiHoaGraph.edges.length : 0,
            edges: Array.isArray(phiHoaGraph?.edges)
                ? phiHoaGraph.edges.map((e) => ({
                    sourceFunction: e.sourceFunction ?? null,
                    targetFunction: e.targetFunction ?? null,
                    sourceStem: e.sourceStem ?? null,
                    hoaType: e.hoaType ?? null,
                    hoaSlot: e.hoaSlot ?? null,
                    starId: e.starId ?? null,
                    tuHoaAxis: e.tuHoaAxis ?? null,
                    edgeStatus: e.edgeStatus ?? null,
                }))
                : [],
        },
        phiHoaStructuralRelations: {
            ok: Boolean(structuralRelations?.ok),
            status: structuralRelations?.status ?? 'BLOCKED',
            tuHoaRelations: structuralRelations?.tuHoaRelations ?? null,
            kyChuyenKy: structuralRelations?.kyChuyenKy ?? null,
            locTuyKyTau: structuralRelations?.locTuyKyTau ?? null,
        },
        crossSchoolTuHoaMatrix: crossSchoolMatrix?.ok
            ? {
                ok: true,
                decisionOutcome: crossSchoolMatrix.decisionOutcome,
                winner: crossSchoolMatrix.crossSchoolTuHoaMatrix?.winner ?? null,
                schools: [...(crossSchoolMatrix.crossSchoolTuHoaMatrix?.schools ?? [])],
                consensusStems: [...CONSENSUS_TU_HOA_STEMS],
                disputedStems: [...DISPUTED_TU_HOA_STEMS],
                allConsensusStemsUnanimous: Boolean(crossSchoolMatrix.crossSchoolTuHoaMatrix?.allConsensusStemsUnanimous),
                allDisputedStemsHaveNullWinner: Boolean(crossSchoolMatrix.crossSchoolTuHoaMatrix?.allDisputedStemsHaveNullWinner),
                disputedStemDivergenceMatrix: disputedStemMatrix,
            }
            : {
                ok: false,
                decisionOutcome: 'AI_NO_DECISION',
                winner: null,
                consensusStems: [...CONSENSUS_TU_HOA_STEMS],
                disputedStems: [...DISPUTED_TU_HOA_STEMS],
            },
        temporalBoundary: {
            d7AuthorityKey: DK.D7_LN1,
            d7Status: 'BLOCKED_UNADOPTED',
            d7Adopted: false,
            activateTemporal: false,
            temporalProseAllowed: false,
        },
    };
}

function makeRuleEnvelope(contract, overrides) {
    const allGates = [
        ...contract.requiredGatingContracts,
        ...contract.additionalBlockingGates,
    ];
    return {
        ...RULE_GOVERNANCE_BASE,
        ruleId: contract.ruleId,
        axisId: contract.axisId,
        title: contract.title,
        provenanceTier: contract.provenanceTier,
        schoolScope: contract.schoolScope,
        implementationStatus: contract.implementationStatus,
        implementationStatusRationale: contract.implementationStatusRationale,
        contractConclusionCategory: contract.contractConclusionCategory,
        conclusionCategory: overrides.conclusionCategory,
        epistemicState: overrides.epistemicState,
        reasonCode: overrides.reasonCode ?? null,
        abstentionTriggered: Boolean(overrides.abstentionTriggered),
        abstentionReasons: overrides.abstentionReasons ?? [...contract.abstentionConditions],
        requiredGatingContracts: [...contract.requiredGatingContracts],
        gatesBlocking: overrides.gatesBlocking ?? allGates,
        sourceBasis: contract.sourceBasis.map((s) => ({ ...s })),
        countervailingEvidence: contract.countervailingEvidence,
        forbiddenClaims: [...contract.forbiddenClaims],
        structuralFacts: overrides.structuralFacts ?? null,
        schoolPositions: overrides.schoolPositions ?? null,
    };
}

function evaluateSingleRuleInternal(ruleId, ctx) {
    const contract = RULE_CONTRACT_BY_ID[ruleId];
    const {
        chartIdx,
        effectiveBirthInput,
        calendarState,
        periodScope,
        axisFilterSet,
        ruleFilterSet,
        queryContext,
        deduplicatedUnits,
        layer2,
        layer3,
        rawClaimsSink,
    } = ctx;

    // 1. Scope exclusion -> NOT_EVALUATED (distinct from UNKNOWN)
    if (
        (axisFilterSet && !axisFilterSet.has(contract.axisId))
        || (ruleFilterSet && !ruleFilterSet.has(contract.ruleId))
    ) {
        return makeRuleEnvelope(contract, {
            conclusionCategory: 'INSUFFICIENT_EVIDENCE',
            epistemicState: 'NOT_EVALUATED',
            reasonCode: 'EXCLUDED_BY_SCOPE_FILTER',
            abstentionTriggered: true,
            abstentionReasons: ['Rule excluded by caller axisFilter/ruleFilter scope.'],
        });
    }

    // 2. Non-natal temporal period request -> NOT_EVALUATED under D-7 lock
    if (periodScope !== 'NATAL') {
        return makeRuleEnvelope(contract, {
            conclusionCategory: 'INSUFFICIENT_EVIDENCE',
            epistemicState: 'NOT_EVALUATED',
            reasonCode: 'NON_NATAL_PERIOD_BLOCKED_D7',
            abstentionTriggered: true,
            abstentionReasons: [`Period "${periodScope}" is not evaluated while MDC-D7/1 remains BLOCKED_UNADOPTED.`],
            gatesBlocking: [...new Set([...contract.requiredGatingContracts, 'D-7'])],
        });
    }

    // 3. Calendar boundary uncertainty -> UNKNOWN (distinct from NOT_EVALUATED)
    if (!calendarState.isCertainComputed) {
        return makeRuleEnvelope(contract, {
            conclusionCategory: 'INSUFFICIENT_EVIDENCE',
            epistemicState: 'UNKNOWN',
            reasonCode: calendarState.reasonCode ?? 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            abstentionTriggered: true,
            abstentionReasons: [
                `Calendar certainty is "${calendarState.certainty}" (${calendarState.reasonCode}); natal palace/stem truth state is epistemically UNKNOWN.`,
            ],
        });
    }

    const menh = chartIdx.menh;
    const than = chartIdx.than;
    const gender = effectiveBirthInput?.gender ?? chartIdx.rawGender ?? null;
    const birthHour = effectiveBirthInput?.hour ?? null;
    const hourBranchId = Number.isInteger(birthHour)
        ? (Math.floor(((birthHour + 1) % 24) / 2) + 1)
        : null;
    const strictGateClosure = Boolean(queryContext?.strictGateClosure);

    const emitClaim = (spec) => {
        rawClaimsSink.push({
            ...spec,
            period: 'NATAL',
            referencedByAxisIds: [contract.axisId],
            referencedByRuleIds: [contract.ruleId],
        });
    };

    switch (ruleId) {
        case 'R-AX01-01': {
            const coResident = Boolean(menh && than && menh.branchId === than.branchId);
            const thanTptc = than ? chartIdx.tptcOfFunction(than.functionId) : null;
            const flankStarSet = new Set();
            for (const fp of thanTptc?.flanks ?? []) {
                for (const s of fp.starIds) flankStarSet.add(s);
            }
            const thanFlankMalefics = FLANK_MALEFIC_STAR_IDS.filter((s) => flankStarSet.has(s));
            const thanFlankAuspicious = FLANK_AUSPICIOUS_STAR_IDS.filter((s) => flankStarSet.has(s));

            const menhUnits = deduplicatedUnits.filter((u) => u.palaceId === 'menh');
            const thanUnits = than ? deduplicatedUnits.filter((u) => u.palaceId === than.functionId) : [];
            const menhPolarities = [...new Set(menhUnits.map((u) => u.polarity))].sort();
            const thanPolarities = [...new Set(thanUnits.map((u) => u.polarity))].sort();
            const allPolarities = new Set([...menhPolarities, ...thanPolarities]);
            const opposingValencesPresent = allPolarities.has('favourable') && (allPolarities.has('unfavourable') || allPolarities.has('mixed'));

            const khongVongMenh = (menh?.starIds ?? []).filter((s) => s === 'thien_khong' || s === 'dia_khong' || s === 'tuan' || s === 'triet');
            const khongVongThan = (than?.starIds ?? []).filter((s) => s === 'thien_khong' || s === 'dia_khong' || s === 'tuan' || s === 'triet');

            emitClaim({
                source: 'W1_TONGYUAN_H:L39-L42+W1_JUAN5A_I:L8-L9',
                star: '*',
                condition: coResident ? 'MENH_THAN_CO_RESIDENT_JOINT_SCOPE' : `MENH_THAN_DISTINCT_JOINT_SCOPE:${than?.functionId ?? 'NONE'}`,
                anchor: coResident ? 'menh+than@CO_RESIDENT' : `menh@TARGET+than->${than?.functionId ?? 'none'}@OVERLAY`,
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'AXIS_RULE_EVALUATION',
                epistemicState: 'EVALUATED',
                conclusionCategory: strictGateClosure ? 'INSUFFICIENT_EVIDENCE' : 'COMPATIBLE',
                evidenceUnitIds: [...new Set([...menhUnits.map((u) => u.unitId), ...thanUnits.map((u) => u.unitId)])],
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: strictGateClosure ? 'INSUFFICIENT_EVIDENCE' : 'COMPATIBLE',
                epistemicState: strictGateClosure ? 'UNKNOWN' : 'EVALUATED',
                reasonCode: strictGateClosure ? 'D2_AND_AM_BODY_GATED' : null,
                abstentionTriggered: true,
                abstentionReasons: [
                    ...contract.abstentionConditions,
                    'Combined Mệnh+Thân prose verdict withheld behind unadopted D-2 and open AM-BODY (OQ-5).',
                ],
                structuralFacts: {
                    coResident,
                    menhBranchId: menh?.branchId ?? null,
                    thanFunctionId: than?.functionId ?? null,
                    thanBranchId: than?.branchId ?? null,
                    thanOverlayRelation: coResident ? 'CO_RESIDENT_WITH_MENH' : 'DISTINCT_FUNCTION_PALACE_OVERLAY',
                    thanFlankMalefics,
                    thanFlankAuspicious,
                    khongVongMenh,
                    khongVongThan,
                    menhReleasedUnitIds: menhUnits.map((u) => u.unitId),
                    thanHostReleasedUnitIds: thanUnits.map((u) => u.unitId),
                    opposingValencesPreserved: opposingValencesPresent,
                    age30HandoverApplied: false,
                    combinedVerdictEmitted: false,
                },
            });
        }

        case 'R-AX01-02': {
            const laiNhanFn = layer3?.laiNhanCung?.ok ? layer3.laiNhanCung.laiNhanFunctionId : null;
            const tcThanSystem = (than && layer2?.palaceStates?.[than.functionId])
                ? layer2.palaceStates[than.functionId].systemId
                : null;
            const schoolPositions = [
                {
                    profileId: 'NAM_PHAI_QUANSHU',
                    doctrine: 'JOINT_MENH_THAN_WITHOUT_AGE_30_CUTOFF',
                    thanFunctionId: than?.functionId ?? null,
                    activated: false,
                },
                {
                    profileId: 'VN_TAM_HOP_T1',
                    doctrine: 'AGE_30_MENH_TO_THAN_PIVOT_DOCTRINE_NOTE',
                    thanFunctionId: than?.functionId ?? null,
                    activated: false,
                },
                {
                    profileId: 'TRUNG_CHAU',
                    doctrine: 'DIA_BAN_LIFESPAN_TEMPERAMENT_NO_MECHANICAL_AGE_30',
                    thanFunctionId: than?.functionId ?? null,
                    trungChauStarSystemId: tcThanSystem,
                    activated: false,
                },
                {
                    profileId: 'BAC_PHAI',
                    doctrine: 'THAN_SIDELINED_FOR_LAI_NHAN_CUNG',
                    laiNhanFunctionId: laiNhanFn,
                    activated: false,
                },
            ];

            for (const sp of schoolPositions) {
                emitClaim({
                    source: 'CROSS_SCHOOL_DISPUTES:AX1-03-A',
                    star: '*',
                    condition: sp.doctrine,
                    anchor: sp.profileId === 'BAC_PHAI'
                        ? `lai_nhan->${laiNhanFn ?? 'unresolved'}@SCHOOL_ANCHOR`
                        : `than->${than?.functionId ?? 'none'}@OVERLAY`,
                    profile: sp.profileId,
                    claimKind: 'CROSS_SCHOOL_DIVERGENCE',
                    epistemicState: 'EVALUATED',
                    conclusionCategory: 'CONFLICTING_SCHOOL',
                    countervailingNote: contract.countervailingEvidence,
                });
            }

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'CONFLICTING_SCHOOL',
                epistemicState: 'EVALUATED',
                abstentionTriggered: true,
                structuralFacts: {
                    thanFunctionId: than?.functionId ?? null,
                    laiNhanFunctionId: laiNhanFn,
                    age30PivotActivated: false,
                    selectedSchoolProfileId: null,
                },
                schoolPositions,
            });
        }

        case 'R-AX01-03': {
            const offsetFromMenh = (menh && than)
                ? ((than.branchId - menh.branchId + 12) % 12)
                : null;
            const oddOffsetPalacesWithThan = chartIdx.thanPalacesAll
                .map((p) => p.functionId)
                .filter((fn) => ODD_NON_THAN_PALACE_SET.has(fn));
            const invariantHolds = (
                offsetFromMenh !== null
                && offsetFromMenh % 2 === 0
                && Boolean(than && EVEN_THAN_PALACE_SET.has(than.functionId))
                && oddOffsetPalacesWithThan.length === 0
                && chartIdx.thanPalacesAll.length === 1
            );

            const targetThanQuery = typeof queryContext?.targetThanPalaceId === 'string'
                ? queryContext.targetThanPalaceId
                : null;
            const targetThanIsOddUnreachable = Boolean(targetThanQuery && ODD_NON_THAN_PALACE_SET.has(targetThanQuery));

            emitClaim({
                source: 'TUVI_RULES_MJS:L70-L71',
                star: '*',
                condition: `NATAL_THAN_EVEN_OFFSET:${offsetFromMenh ?? 'INVALID'}`,
                anchor: `than->${than?.functionId ?? 'none'}@EVEN_RING_PARITY`,
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'STRUCTURAL_INVARIANT',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                reasonCode: !invariantHolds
                    ? 'INVALID_ODD_OFFSET_OR_MISSING_THAN'
                    : (targetThanIsOddUnreachable ? 'ODD_OFFSET_THAN_QUERY_UNREACHABLE' : null),
                abstentionTriggered: !invariantHolds || targetThanIsOddUnreachable,
                gatesBlocking: [],
                structuralFacts: {
                    offsetFromMenh,
                    isEvenOffset: offsetFromMenh !== null && offsetFromMenh % 2 === 0,
                    thanFunctionId: than?.functionId ?? null,
                    reachableThanPalaceIds: [...EVEN_THAN_PALACE_IDS],
                    unreachableOddPalaceIds: [...ODD_NON_THAN_PALACE_IDS],
                    oddOffsetPalacesWithThan,
                    invariantHolds,
                    queriedTargetThanPalaceId: targetThanQuery,
                    queriedTargetThanReachable: targetThanQuery ? EVEN_THAN_PALACE_SET.has(targetThanQuery) : null,
                },
            });
        }

        case 'R-AX02-01': {
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const taiBach = chartIdx.byFunction.get('tai_bach');
            const quanLoc = chartIdx.byFunction.get('quan_loc');
            const thienDi = chartIdx.byFunction.get('thien_di');
            const phucDuc = chartIdx.byFunction.get('phuc_duc');
            const requireBorrowing = Boolean(queryContext?.requireVcdBorrowing);
            const vcdBorrowBlocked = Boolean(menh?.isVcd && requireBorrowing);

            const zoneAnchoredPalaces = [
                {
                    palaceId: 'menh',
                    branchId: menh?.branchId ?? null,
                    zoneRelationToMenh: 'TARGET_HOST',
                    majorStarIds: menh?.majorStarIds ?? [],
                    starIds: menh?.starIds ?? [],
                    isVcd: Boolean(menh?.isVcd),
                },
                {
                    palaceId: 'thien_di',
                    branchId: thienDi?.branchId ?? null,
                    zoneRelationToMenh: 'OPPOSITE_XUNG_CHIEU',
                    majorStarIds: thienDi?.majorStarIds ?? [],
                    starIds: thienDi?.starIds ?? [],
                    isVcd: Boolean(thienDi?.isVcd),
                },
                {
                    palaceId: 'tai_bach',
                    branchId: taiBach?.branchId ?? null,
                    zoneRelationToMenh: 'TRINE_WING_TAM_HOP',
                    majorStarIds: taiBach?.majorStarIds ?? [],
                    starIds: taiBach?.starIds ?? [],
                    isVcd: Boolean(taiBach?.isVcd),
                },
                {
                    palaceId: 'quan_loc',
                    branchId: quanLoc?.branchId ?? null,
                    zoneRelationToMenh: 'TRINE_WING_TAM_HOP',
                    majorStarIds: quanLoc?.majorStarIds ?? [],
                    starIds: quanLoc?.starIds ?? [],
                    isVcd: Boolean(quanLoc?.isVcd),
                },
            ];

            emitClaim({
                source: 'W1_GUSUI_F:L18-L19+W1_JUAN5A_I:L10-L12',
                star: menh?.majorStarIds?.length ? menh.majorStarIds : '*',
                condition: menh?.isVcd ? 'MENH_TPTC_TRIAD_OPPOSITION_MENH_VCD_NO_BORROW' : 'MENH_TPTC_TRIAD_OPPOSITION_ZONE_SEPARATED',
                anchor: 'menh@TARGET+thien_di@OPPOSITE+tai_bach+quan_loc@TRINE_WINGS',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'AXIS_RULE_EVALUATION',
                epistemicState: vcdBorrowBlocked ? 'UNKNOWN' : 'EVALUATED',
                conclusionCategory: vcdBorrowBlocked ? 'INSUFFICIENT_EVIDENCE' : 'COMPATIBLE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: vcdBorrowBlocked ? 'INSUFFICIENT_EVIDENCE' : 'COMPATIBLE',
                epistemicState: vcdBorrowBlocked ? 'UNKNOWN' : 'EVALUATED',
                reasonCode: vcdBorrowBlocked ? 'D5_NOT_ADOPTED' : null,
                abstentionTriggered: true,
                structuralFacts: {
                    isMenhVcd: Boolean(menh?.isVcd),
                    tptcConvertedToCoLocation: false,
                    vcdOppositeStarsBorrowedIntoMenh: false,
                    oppositeFunctionId: menhTptc?.opposite?.functionId ?? null,
                    trineWingFunctionIds: (menhTptc?.trineWings ?? []).map((p) => p.functionId).sort(),
                    sixPalaceEightSeatFunctions: ['menh', than?.functionId ?? 'menh', 'thien_di', 'tai_bach', 'quan_loc', 'phuc_duc'],
                    phucDucBranchId: phucDuc?.branchId ?? null,
                    zoneAnchoredPalaces,
                },
            });
        }

        case 'R-AX02-02': {
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const tptcSet = new Set(['menh', 'tai_bach', 'quan_loc', 'thien_di']);
            const phiEdges = Array.isArray(layer3?.phiHoaGraph?.edges) ? layer3.phiHoaGraph.edges : [];
            const internalPhiEdges = phiEdges.filter(
                (e) => tptcSet.has(e.sourceFunction) && tptcSet.has(e.targetFunction)
            );
            const nhiHopPartnerFn = menhTptc?.nhiHop?.functionId ?? null;

            const schoolPositions = [
                {
                    profileId: 'NAM_PHAI_QUANSHU',
                    doctrine: 'STATIC_TPTC_ONLY_NO_NHI_HOP_NO_PHI_HOA',
                    nhiHopIncluded: false,
                    phiHoaIncluded: false,
                    activated: false,
                },
                {
                    profileId: 'VN_TAM_HOP_T1',
                    doctrine: 'TPTC_PLUS_NHI_HOP_PARTNER',
                    nhiHopIncluded: true,
                    nhiHopPartnerFunctionId: nhiHopPartnerFn,
                    phiHoaIncluded: false,
                    activated: false,
                },
                {
                    profileId: 'BAC_PHAI',
                    doctrine: 'KHI_SO_VI_QUAN_LOC_AND_PALACE_STEM_PHI_HOA',
                    khiSoViFunctionId: 'quan_loc',
                    internalPhiEdgeCount: internalPhiEdges.length,
                    birthStemDisputed: Boolean(layer3?.birthYearStem?.isDisputedStem),
                    activated: false,
                },
            ];

            for (const sp of schoolPositions) {
                emitClaim({
                    source: 'CROSS_SCHOOL_DISPUTES:AX5-01-A',
                    star: '*',
                    condition: sp.doctrine,
                    anchor: 'menh+tai_bach+quan_loc+thien_di@TPTC_TOPOLOGY',
                    profile: sp.profileId,
                    claimKind: 'CROSS_SCHOOL_DIVERGENCE',
                    epistemicState: 'EVALUATED',
                    conclusionCategory: 'CONFLICTING_SCHOOL',
                    countervailingNote: contract.countervailingEvidence,
                });
            }

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'CONFLICTING_SCHOOL',
                epistemicState: 'EVALUATED',
                abstentionTriggered: true,
                structuralFacts: {
                    nhiHopPartnerOfMenh: nhiHopPartnerFn,
                    khiSoViFunctionId: 'quan_loc',
                    internalPhiEdgeCount: internalPhiEdges.length,
                    quanshuFiresPhiHoaOrNhiHop: false,
                    birthStemName: layer3?.birthYearStem?.stemName ?? null,
                    birthStemDisputed: Boolean(layer3?.birthYearStem?.isDisputedStem),
                },
                schoolPositions,
            });
        }

        case 'R-AX02-03': {
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const tptcSet = menhTptc?.tptcStarSet ?? new Set();
            const thienTuongInMenh = Boolean(menh?.starSet.has('thien_tuong'));
            const thatSatInMenh = Boolean(menh?.starSet.has('that_sat'));
            const thienTuongInMenhTptc = tptcSet.has('thien_tuong');
            const thatSatInMenhTptc = tptcSet.has('that_sat');
            const locTonInMenhTptc = tptcSet.has('loc_ton');
            const kinhOrDaInMenhTptc = tptcSet.has('kinh_duong') || tptcSet.has('da_la');

            const tuongSatMutualExclusionHolds = !(thienTuongInMenh && thatSatInMenhTptc) && !(thatSatInMenh && thienTuongInMenhTptc);
            const locTonKinhDaExclusionHolds = !(locTonInMenhTptc && kinhOrDaInMenhTptc);
            const invariantHolds = tuongSatMutualExclusionHolds && locTonKinhDaExclusionHolds;

            const queriedStars = Array.isArray(queryContext?.conjunctiveMenhTptcStars)
                ? queryContext.conjunctiveMenhTptcStars.filter((x) => typeof x === 'string')
                : [];
            const qSet = new Set(queriedStars);
            const impossibleTuongSat = (
                (thienTuongInMenh && qSet.has('that_sat'))
                || (thatSatInMenh && qSet.has('thien_tuong'))
            );
            const impossibleLocKinhDa = qSet.has('loc_ton') && (qSet.has('kinh_duong') || qSet.has('da_la'));
            const impossibleConjunctiveClause = impossibleTuongSat || impossibleLocKinhDa;

            emitClaim({
                source: 'WAVE21_ADVANCED_DOSSIERS:WF21-04',
                star: ['thien_tuong', 'that_sat', 'loc_ton', 'kinh_duong', 'da_la'],
                condition: 'MENH_TPTC_GEOMETRIC_EXCLUSION_INVARIANTS',
                anchor: 'menh@TPTC_GEOMETRY',
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'STRUCTURAL_INVARIANT',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                reasonCode: impossibleConjunctiveClause ? 'STRUCTURALLY_IMPOSSIBLE_TPTC_CONJUNCTION' : null,
                abstentionTriggered: !invariantHolds || impossibleConjunctiveClause,
                gatesBlocking: [],
                structuralFacts: {
                    thienTuongInMenh,
                    thatSatInMenh,
                    thienTuongInMenhTptc,
                    thatSatInMenhTptc,
                    bothTuongAndSatInMenhTptcViaPhuOrPha: thienTuongInMenhTptc && thatSatInMenhTptc,
                    locTonInMenhTptc,
                    kinhOrDaInMenhTptc,
                    tuongSatMutualExclusionHolds,
                    locTonKinhDaExclusionHolds,
                    invariantHolds,
                    queriedConjunctiveStars: queriedStars,
                    impossibleConjunctiveClause,
                },
            });
        }

        case 'R-AX03-01': {
            const phucTptc = chartIdx.tptcOfFunction('phuc_duc');
            const phucDuc = chartIdx.byFunction.get('phuc_duc');
            const dienTrach = chartIdx.byFunction.get('dien_trach');
            const taiBach = chartIdx.byFunction.get('tai_bach');
            const phucOpposesTaiBach = phucTptc?.opposite?.functionId === 'tai_bach';
            const maoDauHourScope = hourBranchId === 4 || hourBranchId === 10;
            const isFemale = gender === -1;

            emitClaim({
                source: 'W1_JUAN5A_I:L11-L13+QING_J3:L99',
                star: '*',
                condition: isFemale
                    ? 'PHUC_OPPOSES_TAI_FEMALE_BOUNDED_INSPECTION_ORDER'
                    : 'PHUC_OPPOSES_TAI_EIGHT_SEAT_BOUNDED_INSPECTION_ORDER',
                anchor: 'phuc_duc@OPPOSITE_OF_TAI_BACH+dien_trach@SEPARATE_ADJACENT',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'BOUNDED_INSPECTION_ORDER',
                epistemicState: 'EVALUATED',
                conclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
                epistemicState: 'EVALUATED',
                abstentionTriggered: true,
                structuralFacts: {
                    phucDucBranchId: phucDuc?.branchId ?? null,
                    taiBachBranchId: taiBach?.branchId ?? null,
                    dienTrachBranchId: dienTrach?.branchId ?? null,
                    phucOpposesTaiBach,
                    dienTrachListedOutsideSixSeats: true,
                    phucTaiConflatedWithPhucDien: false,
                    maoDauHourScope,
                    isFemaleChart: isFemale,
                    femaleStrongPalaceOrderMetadata: isFemale
                        ? {
                            primaryGroup: ['tu_tuc', 'phu_the', 'phuc_duc'],
                            secondaryGroup: ['dien_trach', 'tai_bach'],
                            editionPolaritySplitPreserved: true,
                        }
                        : null,
                },
            });
        }

        case 'R-AX03-02': {
            const phucDuc = chartIdx.byFunction.get('phuc_duc');
            const dienTrach = chartIdx.byFunction.get('dien_trach');
            const taiBach = chartIdx.byFunction.get('tai_bach');

            emitClaim({
                source: 'PR971_J3_COUPLETS:L558-L566',
                star: '*',
                condition: 'J3_TAI_PHUC_TAI_TRACH_COMPOUND_HEADER_GATED',
                anchor: 'tai_bach@BRIDGE+phuc_duc+dien_trach@COUPLET_SCOPE',
                profile: 'NAM_PHAI_AND_TRUNG_CHAU',
                claimKind: 'GATED_CONDITIONAL_INTERACTION',
                epistemicState: 'UNKNOWN',
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                epistemicState: 'UNKNOWN',
                reasonCode: 'OD_SUP_J3_COMPOUND_PALACE_01_AND_D2_D4_UNRESOLVED',
                abstentionTriggered: true,
                structuralFacts: {
                    taiBachStarIds: taiBach?.starIds ?? [],
                    phucDucStarIds: phucDuc?.starIds ?? [],
                    dienTrachStarIds: dienTrach?.starIds ?? [],
                    transitiveStarMerge: false,
                    compoundHeaderConjunctionVsDisjunction: 'UNRESOLVED',
                },
            });
        }

        case 'R-AX03-03': {
            const phucIdx = PALACE_FUNCTION_ORDER.indexOf('phuc_duc');
            const dienIdx = PALACE_FUNCTION_ORDER.indexOf('dien_trach');
            const phucTptc = chartIdx.tptcOfFunction('phuc_duc');
            const phucDuc = chartIdx.byFunction.get('phuc_duc');
            const dienTrach = chartIdx.byFunction.get('dien_trach');
            const isTptcLink = Boolean(phucTptc?.tptcFunctionIds.includes('dien_trach'));
            const isOppositeLink = phucTptc?.opposite?.functionId === 'dien_trach';

            emitClaim({
                source: 'CUNG_CHUC:L7-L10',
                star: '*',
                condition: 'DIRECT_PHUC_DIEN_ADJACENCY_UNRESOLVED_INFERENCE',
                anchor: 'phuc_duc+dien_trach@ADJACENT_NON_TPTC',
                profile: 'UNRESOLVED',
                claimKind: 'UNRESOLVED_INFERENCE_ABSTENTION',
                epistemicState: 'UNKNOWN',
                conclusionCategory: 'UNRESOLVED_PRECEDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'UNRESOLVED_PRECEDENCE',
                epistemicState: 'UNKNOWN',
                reasonCode: 'DIRECT_PHUC_DIEN_UNRESOLVED_INFERENCE_D4_NONE',
                abstentionTriggered: true,
                structuralFacts: {
                    functionalIndexDistance: Math.abs(dienIdx - phucIdx),
                    phucDucBranchId: phucDuc?.branchId ?? null,
                    dienTrachBranchId: dienTrach?.branchId ?? null,
                    isTptcLink,
                    isOppositeLink,
                    isUniversalFunctionalLucHop: false,
                    quanshuGeometricLink: 'ADJACENT_ONLY_NO_TPTC_OR_OPPOSITION',
                },
            });
        }

        case 'R-AX04-01': {
            const phuThe = chartIdx.byFunction.get('phu_the');
            const tuTuc = chartIdx.byFunction.get('tu_tuc');
            const phuMau = chartIdx.byFunction.get('phu_mau');
            const phuTheTptc = chartIdx.tptcOfFunction('phu_the');
            const tuTucTptc = chartIdx.tptcOfFunction('tu_tuc');

            const phuMauMalefics = MALEFIC_AND_KY_STAR_IDS.filter((s) => phuMau?.starSet.has(s));
            const phuTheMalefics = MALEFIC_AND_KY_STAR_IDS.filter((s) => phuThe?.starSet.has(s));
            const tuTucMalefics = MALEFIC_AND_KY_STAR_IDS.filter((s) => tuTuc?.starSet.has(s));

            const isFemale = gender === -1;
            const femaleDaoHoaHinhSatPhuThe = isFemale
                ? FEMALE_DAO_HOA_HINH_SAT_STAR_IDS.filter((s) => phuThe?.starSet.has(s))
                : [];
            const femaleDaoHoaHinhSatTuTuc = isFemale
                ? FEMALE_DAO_HOA_HINH_SAT_STAR_IDS.filter((s) => tuTuc?.starSet.has(s))
                : [];
            const femaleEditionSplitTriggered = isFemale
                && (femaleDaoHoaHinhSatPhuThe.length > 0 || femaleDaoHoaHinhSatTuTuc.length > 0);

            const requireVcdBorrowing = Boolean(queryContext?.requireVcdBorrowing);
            const tuTucVcdBorrowBlocked = Boolean(tuTuc?.isVcd && requireVcdBorrowing);

            emitClaim({
                source: 'W1_SHISI_A:L127-L131+W1_JUAN5A_I:L68-L71',
                star: '*',
                condition: femaleEditionSplitTriggered
                    ? 'PHU_THE_TU_TUC_SEQUENTIAL_FEMALE_EDITION_SPLIT_GATED'
                    : 'PHU_THE_TU_TUC_SEQUENTIAL_SEPARATED_PALACES',
                anchor: 'phu_the@HOST+tu_tuc@HOST',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'AXIS_RULE_EVALUATION',
                epistemicState: tuTucVcdBorrowBlocked ? 'UNKNOWN' : 'EVALUATED',
                conclusionCategory: tuTucVcdBorrowBlocked ? 'INSUFFICIENT_EVIDENCE' : 'CONDITIONAL_INTERACTION',
                countervailingNote: contract.countervailingEvidence,
            });

            if (femaleEditionSplitTriggered) {
                emitClaim({
                    source: 'QING_J3:L99',
                    star: [...new Set([...femaleDaoHoaHinhSatPhuThe, ...femaleDaoHoaHinhSatTuTuc])],
                    condition: 'FEMALE_DAO_HOA_HINH_SAT_J3_VARIANT_DISCLOSED',
                    anchor: 'phu_the+tu_tuc@FEMALE_EDITION_SPLIT',
                    profile: 'NAM_PHAI_QUANSHU_QING_J3',
                    claimKind: 'EDITION_VARIANT_DISPUTE',
                    epistemicState: 'UNKNOWN',
                    conclusionCategory: 'CONDITIONAL_INTERACTION',
                    countervailingNote: 'W1-I:68 reads 為吉 whereas Qing J3:99 reads 為兇; gated on GATE-EDITION-VARIANT-04.',
                });
            }

            return makeRuleEnvelope(contract, {
                conclusionCategory: tuTucVcdBorrowBlocked ? 'INSUFFICIENT_EVIDENCE' : 'CONDITIONAL_INTERACTION',
                epistemicState: tuTucVcdBorrowBlocked ? 'UNKNOWN' : 'EVALUATED',
                reasonCode: tuTucVcdBorrowBlocked ? 'D5_NOT_ADOPTED' : null,
                abstentionTriggered: true,
                structuralFacts: {
                    inspectionSequence: ['phu_mau', 'phu_the', 'tu_tuc'],
                    phuTheBranchId: phuThe?.branchId ?? null,
                    phuTheStarIds: phuThe?.starIds ?? [],
                    phuTheTptcFunctionIds: phuTheTptc?.tptcFunctionIds ?? [],
                    tuTucBranchId: tuTuc?.branchId ?? null,
                    tuTucStarIds: tuTuc?.starIds ?? [],
                    tuTucTptcFunctionIds: tuTucTptc?.tptcFunctionIds ?? [],
                    tuTucIsVcd: Boolean(tuTuc?.isVcd),
                    d5TuTucBorrowingApplied: false,
                    phuMauMalefics,
                    phuTheMalefics,
                    tuTucMalefics,
                    isFemaleChart: isFemale,
                    femaleDaoHoaHinhSatPhuThe,
                    femaleDaoHoaHinhSatTuTuc,
                    femaleEditionSplitTriggered,
                    deterministicRelationshipPredictionAllowed: false,
                    fertilityPredictionAllowed: false,
                },
            });
        }

        case 'R-AX04-02': {
            const phuTheTptc = chartIdx.tptcOfFunction('phu_the');
            const tuTucTptc = chartIdx.tptcOfFunction('tu_tuc');
            const phuTheIdx = PALACE_FUNCTION_ORDER.indexOf('phu_the');
            const tuTucIdx = PALACE_FUNCTION_ORDER.indexOf('tu_tuc');
            const sharedTptcPalaces = (phuTheTptc?.tptcFunctionIds ?? []).filter(
                (fn) => (tuTucTptc?.tptcFunctionIds ?? []).includes(fn)
            );
            const invariantHolds = (
                Math.abs(phuTheIdx - tuTucIdx) === 1
                && phuTheTptc?.opposite?.functionId === 'quan_loc'
                && tuTucTptc?.opposite?.functionId === 'dien_trach'
                && sharedTptcPalaces.length === 0
            );

            emitClaim({
                source: 'CUNG_CHUC:L7-L10',
                star: '*',
                condition: 'PHU_THE_TU_TUC_ADJACENT_DISJOINT_TPTC',
                anchor: 'phu_the@OPP_QUAN_LOC+tu_tuc@OPP_DIEN_TRACH',
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'STRUCTURAL_INVARIANT',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                abstentionTriggered: !invariantHolds,
                gatesBlocking: [],
                structuralFacts: {
                    functionalIndexDistance: Math.abs(phuTheIdx - tuTucIdx),
                    phuTheOppositeFunctionId: phuTheTptc?.opposite?.functionId ?? null,
                    tuTucOppositeFunctionId: tuTucTptc?.opposite?.functionId ?? null,
                    phuTheNhiHopFunctionId: phuTheTptc?.nhiHop?.functionId ?? null,
                    tuTucNhiHopFunctionId: tuTucTptc?.nhiHop?.functionId ?? null,
                    sharedTptcPalaces,
                    crossPalaceStarProjection: false,
                    invariantHolds,
                },
            });
        }

        case 'R-AX05-01': {
            const thienDi = chartIdx.byFunction.get('thien_di');
            const noBoc = chartIdx.byFunction.get('no_boc');
            const thienDiTptc = chartIdx.tptcOfFunction('thien_di');
            const noBocTptc = chartIdx.tptcOfFunction('no_boc');
            const sharedTptcPalaces = (thienDiTptc?.tptcFunctionIds ?? []).filter(
                (fn) => (noBocTptc?.tptcFunctionIds ?? []).includes(fn)
            );
            const thienThuongAtNoBoc = Boolean(noBoc?.starSet.has('thien_thuong'));
            const invariantHolds = (
                thienDiTptc?.opposite?.functionId === 'menh'
                && noBocTptc?.opposite?.functionId === 'huynh_de'
                && sharedTptcPalaces.length === 0
                && thienThuongAtNoBoc
            );

            emitClaim({
                source: 'CUNG_CHUC:L7-L10',
                star: 'thien_thuong',
                condition: 'THIEN_DI_NO_BOC_DISJOINT_TPTC_AND_FIXED_THIEN_THUONG',
                anchor: 'thien_di@OPP_MENH+no_boc@OPP_HUYNH_DE',
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'STRUCTURAL_INVARIANT',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: invariantHolds ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                epistemicState: invariantHolds ? 'EVALUATED' : 'UNKNOWN',
                abstentionTriggered: !invariantHolds,
                gatesBlocking: [],
                structuralFacts: {
                    thienDiBranchId: thienDi?.branchId ?? null,
                    noBocBranchId: noBoc?.branchId ?? null,
                    thienDiOppositeFunctionId: thienDiTptc?.opposite?.functionId ?? null,
                    noBocOppositeFunctionId: noBocTptc?.opposite?.functionId ?? null,
                    thienDiTptcFunctionIds: thienDiTptc?.tptcFunctionIds ?? [],
                    noBocTptcFunctionIds: noBocTptc?.tptcFunctionIds ?? [],
                    sharedTptcPalaces,
                    thienThuongAtNoBoc,
                    crossPalaceStarTransfer: false,
                    relatedPalacesTreatedAsIdentical: false,
                    invariantHolds,
                },
            });
        }

        case 'R-AX05-02': {
            const thienDi = chartIdx.byFunction.get('thien_di');
            const noBoc = chartIdx.byFunction.get('no_boc');
            const quyenLocAuspiciousInNoBoc = FLANK_AUSPICIOUS_STAR_IDS.filter((s) => noBoc?.starSet.has(s));
            const thienThuongAtNoBoc = Boolean(noBoc?.starSet.has('thien_thuong'));
            const isFemale = gender === -1;

            emitClaim({
                source: 'W1_TONGYUAN_H:L89+W1_JUAN5A_I:L70-L71',
                star: quyenLocAuspiciousInNoBoc.length > 0 ? quyenLocAuspiciousInNoBoc : 'thien_thuong',
                condition: quyenLocAuspiciousInNoBoc.length > 0
                    ? 'NO_BOC_SUBORDINATE_AGENCY_QUYEN_LOC_CAVEAT'
                    : 'NO_BOC_SUBORDINATE_AGENCY_THIEN_THUONG_SCOPE',
                anchor: 'no_boc@HOST+thien_di@SEPARATE_HOST',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'AXIS_RULE_EVALUATION',
                epistemicState: 'EVALUATED',
                conclusionCategory: strictGateClosure ? 'INSUFFICIENT_EVIDENCE' : 'CONDITIONAL_INTERACTION',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: strictGateClosure ? 'INSUFFICIENT_EVIDENCE' : 'CONDITIONAL_INTERACTION',
                epistemicState: strictGateClosure ? 'UNKNOWN' : 'EVALUATED',
                reasonCode: strictGateClosure ? 'D2_NOT_ADOPTED' : null,
                abstentionTriggered: true,
                structuralFacts: {
                    thienDiHostStarIds: thienDi?.starIds ?? [],
                    noBocHostStarIds: noBoc?.starIds ?? [],
                    quyenLocAuspiciousInNoBoc,
                    thienThuongAtNoBoc,
                    isFemaleChart: isFemale,
                    thienDiGeneralizedToNoBoc: false,
                    modernEmployerHrPredictionAllowed: false,
                },
            });
        }

        case 'R-AX06-01': {
            // Historical 1607 Shiba Feixing 相貌宮 (Physiognomy Palace) quarantine -> NOT_EVALUATED
            if (queryContext?.historicalClauseSource === '1607_SHIBA_FEIXING_XIANGMAO') {
                return makeRuleEnvelope(contract, {
                    conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                    epistemicState: 'NOT_EVALUATED',
                    reasonCode: 'HISTORICAL_1607_XIANGMAO_QUARANTINED_FROM_PHU_MAU',
                    abstentionTriggered: true,
                    abstentionReasons: [
                        '1607 Shiba Feixing 十二相貌宮 (Physiognomy Palace) is strictly quarantined and never evaluated as modern B3 Phụ Mẫu.',
                    ],
                    structuralFacts: {
                        modernPalaceId: 'phu_mau',
                        historical1607PalaceLabel: '十二相貌宮',
                        physiognomy1607Quarantined: true,
                        physiognomy1607ImportedIntoPhuMau: false,
                        parentMortalityPredictionAllowed: false,
                    },
                });
            }

            const phuMau = chartIdx.byFunction.get('phu_mau');
            const huynhDe = chartIdx.byFunction.get('huynh_de');
            let thaiDuongPalaceId = null;
            let thaiAmPalaceId = null;
            for (const [fnId, pInfo] of chartIdx.byFunction.entries()) {
                if (pInfo.starSet.has('thai_duong')) thaiDuongPalaceId = fnId;
                if (pInfo.starSet.has('thai_am')) thaiAmPalaceId = fnId;
            }
            const flankSet = new Set([...(phuMau?.starIds ?? []), ...(huynhDe?.starIds ?? [])]);
            const giapMenhMalefics = FLANK_MALEFIC_STAR_IDS.filter((s) => flankSet.has(s));
            const giapMenhAuspicious = FLANK_AUSPICIOUS_STAR_IDS.filter((s) => flankSet.has(s));
            const dayNightBoundaryState = (hourBranchId === 1 || hourBranchId === 7)
                ? 'UNAMBIGUOUS_TY_OR_NGO_POLE'
                : 'UNKNOWN_DN_BOUNDARY_OPEN';

            emitClaim({
                source: 'J2:L818+W1_GUSUI_F:L38-L40',
                star: ['thai_duong', 'thai_am'],
                condition: 'LUMINARY_PARENT_BRIGHTNESS_AND_DN_BOUNDARY_GATED',
                anchor: 'phu_mau+huynh_de@GIAP_MENH_AND_PARENT_SCOPE',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'GATED_CONDITIONAL_INTERACTION',
                epistemicState: 'UNKNOWN',
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                epistemicState: 'UNKNOWN',
                reasonCode: 'D1_BRIGHTNESS_AND_DN_BOUNDARY_OPEN_GATED',
                abstentionTriggered: true,
                structuralFacts: {
                    modernPalaceId: 'phu_mau',
                    historical1607PalaceLabel: '十二相貌宮',
                    physiognomy1607Quarantined: true,
                    physiognomy1607ImportedIntoPhuMau: false,
                    physiognomy1607Disposition: 'NOT_EVALUATED_QUARANTINED_PALACE_IDENTITY',
                    thaiDuongPalaceId,
                    thaiAmPalaceId,
                    hourBranchId,
                    dayNightBoundaryState,
                    giapMenhMalefics,
                    giapMenhAuspicious,
                    parentMortalityPredictionAllowed: false,
                },
            });
        }

        case 'R-AX06-02': {
            const phuMau = chartIdx.byFunction.get('phu_mau');
            const huynhDe = chartIdx.byFunction.get('huynh_de');
            const phuMauTptc = chartIdx.tptcOfFunction('phu_mau');
            const huynhDeTptc = chartIdx.tptcOfFunction('huynh_de');
            const isExactGiapMenhPair = Boolean(
                menh && phuMau && huynhDe
                && phuMau.branchId === fixChi12(menh.branchId + 1)
                && huynhDe.branchId === fixChi12(menh.branchId - 1)
            );

            emitClaim({
                source: 'CUNG_CHUC:L7-L10',
                star: '*',
                condition: 'GIAP_MENH_GEOMETRIC_FLANK_IDENTITY',
                anchor: 'phu_mau@MENH_PLUS_1+huynh_de@MENH_MINUS_1',
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'STRUCTURAL_INVARIANT',
                epistemicState: isExactGiapMenhPair ? 'EVALUATED' : 'UNKNOWN',
                conclusionCategory: isExactGiapMenhPair ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: isExactGiapMenhPair ? 'INDEPENDENTLY_SUPPORTED' : 'INSUFFICIENT_EVIDENCE',
                epistemicState: isExactGiapMenhPair ? 'EVALUATED' : 'UNKNOWN',
                abstentionTriggered: !isExactGiapMenhPair,
                gatesBlocking: [],
                structuralFacts: {
                    menhBranchId: menh?.branchId ?? null,
                    phuMauBranchId: phuMau?.branchId ?? null,
                    huynhDeBranchId: huynhDe?.branchId ?? null,
                    isExactGiapMenhPair,
                    phuMauOwnTptcFunctionIds: phuMauTptc?.tptcFunctionIds ?? [],
                    huynhDeOwnTptcFunctionIds: huynhDeTptc?.tptcFunctionIds ?? [],
                    giapMenhSubstitutedIntoKinClauses: false,
                },
            });
        }

        case 'R-AX07-01': {
            const tatAch = chartIdx.byFunction.get('tat_ach');
            const menhTptc = chartIdx.tptcOfFunction('menh');
            const menhHostMaleficsAndKy = MALEFIC_AND_KY_STAR_IDS.filter((s) => menh?.starSet.has(s));
            const menhTptcMaleficsAndKy = MALEFIC_AND_KY_STAR_IDS.filter((s) => menhTptc?.tptcStarSet.has(s));

            emitClaim({
                source: 'J2:L664+W1_SHISI_A:L141-L142',
                star: '*',
                condition: 'MENH_BEFORE_TAT_ACH_INSPECTION_ORDER_METADATA',
                anchor: 'menh@FIRST_INSPECT->tat_ach@SECOND_INSPECT',
                profile: 'NAM_PHAI_QUANSHU',
                claimKind: 'BOUNDED_INSPECTION_ORDER',
                epistemicState: 'EVALUATED',
                conclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'CONTEXT_DEPENDENT_PRECEDENCE',
                epistemicState: 'EVALUATED',
                abstentionTriggered: true,
                structuralFacts: {
                    presentationOrder: ['menh', 'tat_ach'],
                    presentationOrderMetadataOnly: true,
                    menhHostMaleficsAndKy,
                    menhTptcMaleficsAndKy,
                    tatAchBranchId: tatAch?.branchId ?? null,
                    tatAchStarIds: tatAch?.starIds ?? [],
                    tatAchOutsideSixSeats: true,
                    combinedApplicabilityVerdictEmitted: false,
                    medicalDiagnosisAllowed: false,
                    healthForecastAllowed: false,
                    mortalityPredictionAllowed: false,
                },
            });
        }

        case 'R-AX07-02': {
            const tatAch = chartIdx.byFunction.get('tat_ach');
            const tatAchTptc = chartIdx.tptcOfFunction('tat_ach');
            const tatAchTptcFns = tatAchTptc?.tptcFunctionIds ?? [];
            const thienSuAtTatAch = Boolean(tatAch?.starSet.has('thien_su'));
            const isThanAtTatAch = Boolean(tatAch?.isThan);
            const phucDucInTatAchTptc = tatAchTptcFns.includes('phuc_duc');
            const natalThanInTatAchTptc = Boolean(than && tatAchTptcFns.includes(than.functionId));

            emitClaim({
                source: 'CUNG_CHUC:L7-L10',
                star: 'thien_su',
                condition: 'TAT_ACH_TPTC_BOUNDARY_D1_D5_SP01_UNKNOWN',
                anchor: 'tat_ach@TPTC_PHU_DIEN_HUYNH_TAT',
                profile: 'ALL_B3_QUANSHU_TRADITIONS',
                claimKind: 'GATED_BOUNDARY_CHECK',
                epistemicState: 'UNKNOWN',
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'INSUFFICIENT_EVIDENCE',
                epistemicState: 'UNKNOWN',
                reasonCode: 'D1_D5_SP01_GATED_OPERANDS_UNKNOWN',
                abstentionTriggered: true,
                structuralFacts: {
                    tatAchBranchId: tatAch?.branchId ?? null,
                    tatAchTptcFunctionIds: tatAchTptcFns,
                    tatAchNhiHopFunctionId: tatAchTptc?.nhiHop?.functionId ?? null,
                    thienSuAtTatAch,
                    isThanAtTatAch,
                    phucDucInTatAchTptc,
                    natalThanInTatAchTptc,
                    d1BrightnessTruthState: 'UNKNOWN',
                    d5VcdBorrowTruthState: 'UNKNOWN',
                    sp01MarkerTruthState: 'UNKNOWN',
                    medicalDiagnosisAllowed: false,
                    healthForecastAllowed: false,
                    mortalityPredictionAllowed: false,
                },
            });
        }

        case 'R-AX07-03': {
            const tatAch = chartIdx.byFunction.get('tat_ach');
            const tatAchMatchesCcwSix = Boolean(
                menh && tatAch
                && fixChi12(menh.branchId - 5) === fixChi12(menh.branchId + 7)
                && tatAch.branchId === fixChi12(menh.branchId - 5)
            );
            const schoolPositions = [
                {
                    profileId: 'NAM_PHAI_QUANSHU',
                    doctrine: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
                    nhatLucCongTongRecognized: false,
                    activated: false,
                },
                {
                    profileId: 'VN_TAM_HOP_T1',
                    doctrine: 'NOT_ADOPTED_IN_TAM_HOP_SYNTHESIS',
                    nhatLucCongTongRecognized: false,
                    activated: false,
                },
                {
                    profileId: 'BAC_PHAI_KHAM_THIEN_ONLY',
                    doctrine: 'HA_DO_1_6_MENH_TAT_ACH_ISOLATED_RESEARCH_ONLY',
                    nhatLucCongTongRecognized: true,
                    corpusEvaluationState: 'NOT_EVALUATED',
                    activated: false,
                },
            ];

            emitClaim({
                source: 'WAVE21_WF21_14:WF21-14',
                star: '*',
                condition: 'NHAT_LUC_CONG_TONG_BAC_PHAI_SCHOOL_ISOLATION',
                anchor: 'menh@1<->tat_ach@6_CCW_ISOLATED',
                profile: 'BAC_PHAI_KHAM_THIEN_ONLY',
                claimKind: 'CROSS_SCHOOL_ISOLATION_BOUNDARY',
                epistemicState: 'NOT_EVALUATED',
                conclusionCategory: 'CONFLICTING_SCHOOL',
                countervailingNote: contract.countervailingEvidence,
            });

            return makeRuleEnvelope(contract, {
                conclusionCategory: 'CONFLICTING_SCHOOL',
                epistemicState: 'NOT_EVALUATED',
                reasonCode: 'BAC_PHAI_CORPUS_NOT_INGESTED_AND_D3_D4_GATED',
                abstentionTriggered: true,
                structuralFacts: {
                    functionalIndexInCungChuc: PALACE_FUNCTION_ORDER.indexOf('tat_ach'),
                    ccwStepCountFromMenh: 6,
                    tatAchMatchesSixStepOffset: tatAchMatchesCcwSix,
                    quanshuTransmission: 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION',
                    quanshuActivationAllowed: false,
                    corpusEvaluationState: 'NOT_EVALUATED',
                    medicalDiagnosisAllowed: false,
                },
                schoolPositions,
            });
        }

        default:
            throw new RangeError(`UNKNOWN_SYNTHESIS_RULE_ID:${String(ruleId)}`);
    }
}

function buildPairedAxesSynthesis(chart, deduplicatedUnits, layer1, layer2, layer3, unresolvedDecisions) {
    const thanPalace = chart?.palaces?.find((p) => p.isThan) ?? null;
    const thanPalaceFunctionId = thanPalace?.functionId ?? null;
    const phiEdges = Array.isArray(layer3?.phiHoaGraph?.edges) ? layer3.phiHoaGraph.edges : [];
    const laiNhanFn = layer3?.laiNhanCung?.ok ? layer3.laiNhanCung.laiNhanFunctionId : null;
    const nhatLucPartnerFn = layer3?.nhatLucCongTong?.functionId ?? null;

    const pairedAxes = {};
    for (let i = 0; i < CONTROLLED_SYNTHESIS_PAIRED_AXES.length; i += 1) {
        const spec = CONTROLLED_SYNTHESIS_PAIRED_AXES[i];
        const palaceIdList = [...spec.fixedPalaceIds];
        if (spec.includesThanPalace && thanPalaceFunctionId && !palaceIdList.includes(thanPalaceFunctionId)) {
            palaceIdList.push(thanPalaceFunctionId);
        }
        const palaceSet = new Set(palaceIdList);

        const axisReleasedUnits = [];
        const axisSupporting = [];
        const axisCountervailing = [];
        const axisNeutral = [];
        const seenAxisUnitIds = new Set();

        for (let j = 0; j < deduplicatedUnits.length; j += 1) {
            const u = deduplicatedUnits[j];
            if (!palaceSet.has(u.palaceId) || seenAxisUnitIds.has(u.unitId)) continue;
            seenAxisUnitIds.add(u.unitId);
            const entry = {
                kind: 'RELEASED_UNIT',
                unitId: u.unitId,
                candidateId: u.candidateId,
                contentDigest: u.contentDigest,
                starId: u.starId,
                palaceId: u.palaceId,
                polarity: u.polarity,
                attributionVi: u.attributionVi,
                sourceDisclosureVi: u.sourceDisclosureVi,
                provenance: u.provenance,
            };
            axisReleasedUnits.push(entry);
            if (u.polarity === 'favourable') {
                axisSupporting.push(entry);
            } else if (u.polarity === 'unfavourable' || u.polarity === 'mixed') {
                axisCountervailing.push(entry);
            } else {
                axisNeutral.push(entry);
            }
        }

        const trungChauStates = {};
        const axisDivergences = [];
        for (let j = 0; j < palaceIdList.length; j += 1) {
            const pid = palaceIdList[j];
            const stateObj = layer2?.palaceStates?.[pid] ?? null;
            if (stateObj) {
                trungChauStates[pid] = {
                    functionId: pid,
                    systemId: stateObj.systemId ?? null,
                    lucBanTrieuState: stateObj.lucBanTrieuState ?? null,
                    vuongDinhChiState: stateObj.vuongDinhChiState ?? null,
                    stateAgreement: stateObj.stateAgreement ?? null,
                    variantAgreement: stateObj.variantAgreement ?? null,
                    activeBreakers: [...(stateObj.activeBreakers ?? [])],
                    rescues: [...(stateObj.rescues ?? [])],
                    transformations: [...(stateObj.transformations ?? [])],
                    blockingContracts: [...(stateObj.blockingContracts ?? [])],
                    winner: null,
                    netting: false,
                };
            }
            for (const div of layer2?.lucVuongDivergences ?? []) {
                if (div.functionId === pid) {
                    axisDivergences.push({
                        functionId: pid,
                        systemId: div.systemId ?? null,
                        lucBanTrieuState: div.lucBanTrieuState ?? null,
                        vuongDinhChiState: div.vuongDinhChiState ?? null,
                        winner: null,
                        netting: false,
                        decisionOutcome: 'AI_NO_DECISION',
                    });
                }
            }
        }

        const internalLinks = [];
        const incomingLinks = [];
        const outgoingLinks = [];
        for (let j = 0; j < phiEdges.length; j += 1) {
            const e = phiEdges[j];
            const srcIn = palaceSet.has(e.sourceFunction);
            const tgtIn = palaceSet.has(e.targetFunction);
            if (srcIn && tgtIn) {
                internalLinks.push(e);
            } else if (tgtIn) {
                incomingLinks.push(e);
            } else if (srcIn) {
                outgoingLinks.push(e);
            }
        }

        const axisUnresolved = [];
        for (let j = 0; j < unresolvedDecisions.length; j += 1) {
            const d = unresolvedDecisions[j];
            if (!d.palaceId || palaceSet.has(d.palaceId)) {
                axisUnresolved.push(d);
            }
        }
        if (layer1?.undeterminedUnits) {
            const existingKeys = new Set(axisUnresolved.map((d) => `${d.decisionKey}:${d.palaceId ?? ''}`));
            for (const u of layer1.undeterminedUnits) {
                if (palaceSet.has(u.palaceId)) {
                    const key = `${u.unitId}:${u.palaceId}`;
                    if (!existingKeys.has(key)) {
                        existingKeys.add(key);
                        axisUnresolved.push({
                            decisionKey: u.unitId,
                            domain: 'V3_UNIT_UNDETERMINED',
                            starId: u.starId,
                            palaceId: u.palaceId,
                            status: 'UNDETERMINED',
                            winner: null,
                        });
                    }
                }
            }
        }

        pairedAxes[spec.axisId] = {
            axisId: spec.axisId,
            labelVi: spec.labelVi,
            palaceIds: palaceIdList,
            ...(spec.includesThanPalace ? { thanPalaceFunctionId } : {}),
            releasedUnitCount: axisReleasedUnits.length,
            releasedUnitIds: axisReleasedUnits.map((u) => u.unitId),
            releasedUnits: axisReleasedUnits,
            trungChauStates,
            lucVuongDivergences: axisDivergences,
            phiTinhLinks: {
                internalCount: internalLinks.length,
                incomingCount: incomingLinks.length,
                outgoingCount: outgoingLinks.length,
                internalLinks,
                incomingLinks,
                outgoingLinks,
                containsLaiNhanCung: Boolean(laiNhanFn && palaceSet.has(laiNhanFn)),
                containsNhatLucCongTongPartner: Boolean(nhatLucPartnerFn && palaceSet.has(nhatLucPartnerFn)),
            },
            supportingEvidence: axisSupporting,
            countervailingEvidence: axisCountervailing,
            neutralEvidence: axisNeutral,
            unresolvedDecisions: axisUnresolved,
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            universalPrecedence: false,
            numericScore: null,
            confidencePercentage: null,
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            decisionOutcome: 'AI_NO_DECISION',
        };
    }

    return pairedAxes;
}

function buildContractSynthesisAxesBundle({
    chart,
    effectiveBirthInput,
    deduplicatedUnits,
    layer1,
    layer2,
    layer3,
    periodScope = 'NATAL',
    axisFilter = null,
    ruleFilter = null,
    queryContext = null,
}) {
    const chartIdx = buildChartIndex(chart);
    const calendarState = resolveCalendarCertaintyState(effectiveBirthInput);
    const axisFilterSet = Array.isArray(axisFilter) ? new Set(axisFilter) : null;
    const ruleFilterSet = Array.isArray(ruleFilter) ? new Set(ruleFilter) : null;

    const rawClaimsSink = [];

    // Emit canonical released-unit claims (referenced across all axes whose scope covers that palace, zero duplication)
    if (periodScope === 'NATAL' && calendarState.isCertainComputed) {
        for (let i = 0; i < deduplicatedUnits.length; i += 1) {
            const u = deduplicatedUnits[i];
            const matchingAxisIds = [];
            for (const ax of CONTROLLED_SYNTHESIS_AXIS_CONTRACTS) {
                if (axisFilterSet && !axisFilterSet.has(ax.axisId)) continue;
                const resolvedScope = ax.palacesInScope.map((pid) => (pid === 'than' ? chartIdx.than?.functionId : pid)).filter(Boolean);
                if (resolvedScope.includes(u.palaceId)) {
                    matchingAxisIds.push(ax.axisId);
                }
            }
            rawClaimsSink.push({
                source: `V3_RELEASE:${u.candidateId ?? 'CAND'}:${u.unitId}`,
                star: u.starId ?? '*',
                condition: `V3_RELEASED_UNIT:${u.unitId}:${u.polarity}`,
                anchor: `${u.palaceId}@FUNCTION_HOST`,
                profile: u.attributionVi ? `NAM_PHAI_V3:${u.attributionVi}` : 'NAM_PHAI_V3_DEFAULT',
                period: 'NATAL',
                claimKind: 'RELEASED_V3_UNIT',
                epistemicState: 'EVALUATED',
                conclusionCategory: 'INDEPENDENTLY_SUPPORTED',
                referencedByAxisIds: matchingAxisIds,
                referencedByRuleIds: [],
                evidenceUnitIds: [u.unitId],
            });
        }
    }

    const evalCtx = {
        chartIdx,
        effectiveBirthInput,
        calendarState,
        periodScope,
        axisFilterSet,
        ruleFilterSet,
        queryContext,
        deduplicatedUnits,
        layer1,
        layer2,
        layer3,
        rawClaimsSink,
    };

    const rulesById = {};
    const rules = [];
    const ruleImplementationStatusSummary = {
        IMPLEMENTED: 0,
        PARTIAL: 0,
        BLOCKED_BY_GATE: 0,
    };
    const conclusionCategoryCounts = Object.fromEntries(
        CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.map((c) => [c, 0])
    );
    const contractConclusionCategoryCounts = Object.fromEntries(
        CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES.map((c) => [c, 0])
    );
    const epistemicStateCounts = {
        EVALUATED: 0,
        UNKNOWN: 0,
        NOT_EVALUATED: 0,
    };

    for (let i = 0; i < CONTROLLED_SYNTHESIS_RULE_CONTRACTS.length; i += 1) {
        const rc = CONTROLLED_SYNTHESIS_RULE_CONTRACTS[i];
        const evaluated = evaluateSingleRuleInternal(rc.ruleId, evalCtx);
        rulesById[rc.ruleId] = evaluated;
        rules.push(evaluated);
        ruleImplementationStatusSummary[evaluated.implementationStatus] += 1;
        conclusionCategoryCounts[evaluated.conclusionCategory] += 1;
        contractConclusionCategoryCounts[evaluated.contractConclusionCategory] += 1;
        epistemicStateCounts[evaluated.epistemicState] += 1;
    }

    const claimDedup = deduplicateSynthesisClaims(rawClaimsSink);

    const axesById = {};
    const axes = [];

    for (let i = 0; i < CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.length; i += 1) {
        const axSpec = CONTROLLED_SYNTHESIS_AXIS_CONTRACTS[i];
        const resolvedFunctionPalaceIds = [];
        for (const p of axSpec.palacesInScope) {
            const fnId = p === 'than' ? (chartIdx.than?.functionId ?? null) : p;
            if (fnId && !resolvedFunctionPalaceIds.includes(fnId)) {
                resolvedFunctionPalaceIds.push(fnId);
            }
        }
        const fnSet = new Set(resolvedFunctionPalaceIds);
        const axisRules = axSpec.ruleIds.map((rid) => rulesById[rid]);

        const axisSupporting = [];
        const axisCountervailing = [];
        const axisNeutral = [];
        for (const u of deduplicatedUnits) {
            if (!fnSet.has(u.palaceId)) continue;
            const summary = {
                unitId: u.unitId,
                starId: u.starId,
                palaceId: u.palaceId,
                polarity: u.polarity,
                attributionVi: u.attributionVi,
            };
            if (u.polarity === 'favourable') axisSupporting.push(summary);
            else if (u.polarity === 'unfavourable' || u.polarity === 'mixed') axisCountervailing.push(summary);
            else axisNeutral.push(summary);
        }

        const claimRefs = claimDedup.claims
            .filter((c) => c.referencedByAxisIds.includes(axSpec.axisId))
            .map((c) => c.claimId);

        const axisEpistemicBreakdown = {
            evaluatedRuleCount: axisRules.filter((r) => r.epistemicState === 'EVALUATED').length,
            unknownRuleCount: axisRules.filter((r) => r.epistemicState === 'UNKNOWN').length,
            notEvaluatedRuleCount: axisRules.filter((r) => r.epistemicState === 'NOT_EVALUATED').length,
        };

        const axisEntry = {
            ...RULE_GOVERNANCE_BASE,
            axisId: axSpec.axisId,
            workstreamTaskId: axSpec.workstreamTaskId,
            palacePairName: axSpec.palacePairName,
            palacesInScope: [...axSpec.palacesInScope],
            resolvedFunctionPalaceIds,
            thanPalaceFunctionId: axSpec.palacesInScope.includes('than')
                ? (chartIdx.than?.functionId ?? null)
                : null,
            menhThanCoResident: axSpec.palacesInScope.includes('than')
                ? Boolean(chartIdx.menh && chartIdx.than && chartIdx.menh.branchId === chartIdx.than.branchId)
                : null,
            legacyPairedAxisId: axSpec.legacyPairedAxisId,
            d03ProofReceiptSha256: axSpec.d03ProofReceiptSha256,
            ruleIds: [...axSpec.ruleIds],
            ruleCount: axisRules.length,
            ruleEvaluations: axisRules,
            epistemicBreakdown: axisEpistemicBreakdown,
            supportingReleasedUnits: axisSupporting,
            countervailingReleasedUnits: axisCountervailing,
            neutralReleasedUnits: axisNeutral,
            canonicalClaimIds: claimRefs,
            canonicalClaimCount: claimRefs.length,
        };

        axesById[axSpec.axisId] = axisEntry;
        axes.push(axisEntry);
    }

    const baseBundle = {
        schema: CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
        handoffPin: { ...WAVE23_D03_HANDOFF_PIN },
        ...RULE_GOVERNANCE_BASE,
        periodScope,
        calendarCertainty: calendarState.certainty,
        calendarReasonCode: calendarState.reasonCode,
        axisOrder: CONTROLLED_SYNTHESIS_AXIS_CONTRACTS.map((a) => a.axisId),
        ruleOrder: CONTROLLED_SYNTHESIS_RULE_CONTRACTS.map((r) => r.ruleId),
        conclusionCategories: [...CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES],
        totalAxesCount: axes.length,
        totalRulesCount: rules.length,
        ruleImplementationStatusSummary,
        conclusionCategoryCounts,
        contractConclusionCategoryCounts,
        epistemicStateCounts,
        axesById,
        axes,
        rulesById,
        rules,
        claimDeduplication: {
            inputClaimCount: claimDedup.inputClaimCount,
            uniqueClaimCount: claimDedup.uniqueClaimCount,
            duplicateReferencesCollapsed: claimDedup.duplicateReferencesCollapsed,
            claimsDigestSha256: claimDedup.claimsDigestSha256,
        },
        canonicalClaims: claimDedup.claims,
    };

    const axesDigestSha256 = sha256Canonical(baseBundle);
    return {
        ...baseBundle,
        axesDigestSha256,
    };
}

function validateSynthesisOptions(options) {
    if (options === undefined) return { ok: true, value: {} };
    if (options === null || typeof options !== 'object' || Array.isArray(options) || types.isProxy(options)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    const spoofed = detectSpoofedFlags(options);
    if (spoofed.length > 0) {
        return { ok: false, reasonCode: 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', spoofedFlags: spoofed };
    }
    if (hasHostileDescriptors(options)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    const keys = Object.getOwnPropertyNames(options);
    const dataSubset = {};
    let hasV3Runtime = false;
    let v3RuntimeVal = undefined;
    for (const k of keys) {
        if (!ALLOWED_SYNTHESIS_OPTION_KEYS.has(k)) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
        }
        if (k === 'v3Runtime') {
            hasV3Runtime = true;
            v3RuntimeVal = options.v3Runtime;
        } else {
            dataSubset[k] = options[k];
        }
    }
    if (hasV3Runtime && v3RuntimeVal !== undefined && v3RuntimeVal !== null) {
        if (typeof v3RuntimeVal !== 'object' || Array.isArray(v3RuntimeVal) || types.isProxy(v3RuntimeVal) || hasHostileDescriptors(v3RuntimeVal)) {
            return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
        }
        const rtSpoof = detectSpoofedFlags(v3RuntimeVal);
        if (rtSpoof.length > 0) {
            return { ok: false, reasonCode: 'SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', spoofedFlags: rtSpoof };
        }
    }
    const dataSnap = snapshotData(dataSubset, {
        nodes: 4096,
        depth: 12,
        keys: 256,
        string: 65536,
        allowUndefined: true,
    });
    if (!dataSnap.ok || !isPlainRecord(dataSnap.value)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    const safeOpts = dataSnap.value;
    if (safeOpts.axisFilter !== undefined) {
        if (!Array.isArray(safeOpts.axisFilter) || safeOpts.axisFilter.some((a) => typeof a !== 'string' || !Object.hasOwn(AXIS_CONTRACT_BY_ID, a))) {
            return { ok: false, reasonCode: 'INVALID_AXIS_FILTER', spoofedFlags: [] };
        }
    }
    if (safeOpts.ruleFilter !== undefined) {
        if (!Array.isArray(safeOpts.ruleFilter) || safeOpts.ruleFilter.some((r) => typeof r !== 'string' || !Object.hasOwn(RULE_CONTRACT_BY_ID, r))) {
            return { ok: false, reasonCode: 'INVALID_RULE_FILTER', spoofedFlags: [] };
        }
    }
    if (safeOpts.periodScope !== undefined && (typeof safeOpts.periodScope !== 'string' || safeOpts.periodScope.trim().length === 0)) {
        return { ok: false, reasonCode: 'INVALID_PERIOD_SCOPE', spoofedFlags: [] };
    }
    if (safeOpts.includeWave25Correctness !== undefined && typeof safeOpts.includeWave25Correctness !== 'boolean') {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    if (safeOpts.queryContext !== undefined) {
        const qc = safeOpts.queryContext;
        if (!isPlainRecord(qc)) {
            return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT', spoofedFlags: [] };
        }
        for (const qk of Object.getOwnPropertyNames(qc)) {
            if (!ALLOWED_QUERY_CONTEXT_KEYS.has(qk)) {
                return { ok: false, reasonCode: 'INVALID_QUERY_CONTEXT', spoofedFlags: [] };
            }
        }
    }
    if (hasV3Runtime) {
        safeOpts.v3Runtime = v3RuntimeVal;
    }
    return { ok: true, value: safeOpts };
}

function buildRefusedAxesEvaluation(reasonCode, spoofedFlags = []) {
    const refused = {
        ...RULE_GOVERNANCE_BASE,
        schema: CONTROLLED_SYNTHESIS_AXES_CONTRACT_SCHEMA,
        ok: false,
        status: 'REFUSED',
        governanceStatus: 'INERT',
        reasonCode,
        spoofedFlags,
        contractSynthesisAxes: null,
    };
    return deepFreeze({ ...refused, axesDigestSha256: sha256Canonical(refused) });
}

/**
 * Evaluates all 7 Controlled Synthesis axes (`SYNTH-AX-01..07`) and all 18 `R-AX-*` rules from Wave 23 #989 D03
 * on either a birthInput or a pre-cast normalizedChart.
 */
export function evaluateControlledSynthesisAxes(birthInputOrChart, options = {}) {
    const optCheck = validateSynthesisOptions(options);
    if (!optCheck.ok) {
        return buildRefusedAxesEvaluation(optCheck.reasonCode, optCheck.spoofedFlags);
    }
    const safeOpts = optCheck.value;

    const inputGuard = guardBirthInputOrChart(birthInputOrChart);
    if (!inputGuard.ok) {
        return buildRefusedAxesEvaluation(inputGuard.reasonCode, inputGuard.spoofedFlags);
    }
    const safeInput = inputGuard.value;

    let chart = null;
    let effectiveBirthInput = null;
    if (isNormalizedChart(safeInput)) {
        chart = safeInput;
        effectiveBirthInput = extractBirthInputFromChart(chart);
    } else {
        try {
            const cast = castLocalChart(safeInput);
            if (!cast?.normalizedChart?.ok) {
                return buildRefusedAxesEvaluation('CHART_CAST_FAILED');
            }
            chart = cast.normalizedChart;
            effectiveBirthInput = extractBirthInputFromChart(chart);
        } catch {
            return buildRefusedAxesEvaluation('INVALID_BIRTH_INPUT');
        }
    }

    const v3Runtime = safeOpts.v3Runtime ?? null;
    const layer1 = collectLayer1NamPhaiV3(chart, effectiveBirthInput, v3Runtime);
    const layer2 = collectLayer2TrungChau60(chart);
    const layer3 = collectLayer3TuHoaPhiTinh(chart, effectiveBirthInput);

    const dedupMap = new Map();
    for (const u of layer1.releasedUnits) {
        if (!dedupMap.has(u.unitId)) dedupMap.set(u.unitId, u);
    }
    const deduplicatedUnits = [...dedupMap.values()].sort((a, b) => a.unitId.localeCompare(b.unitId));

    const periodScope = safeOpts.periodScope ? safeOpts.periodScope.trim() : 'NATAL';
    const bundle = buildContractSynthesisAxesBundle({
        chart,
        effectiveBirthInput,
        deduplicatedUnits,
        layer1,
        layer2,
        layer3,
        periodScope,
        axisFilter: safeOpts.axisFilter ?? null,
        ruleFilter: safeOpts.ruleFilter ?? null,
        queryContext: safeOpts.queryContext ?? null,
    });

    if (safeOpts.includeWave25Correctness === true) {
        const evalCtx = {
            chart,
            chartIdx: buildChartIndex(chart),
            effectiveBirthInput,
            layer1,
            layer2,
            layer3,
        };
        const wave25Correctness = buildWave25CorrectnessEnvelope(
            bundle,
            evalCtx,
            CONTROLLED_SYNTHESIS_CONCLUSION_CATEGORIES
        );
        return deepFreeze({
            ok: true,
            status: 'EVALUATED_INERT',
            reasonCode: null,
            spoofedFlags: [],
            ...bundle,
            wave25Correctness,
        });
    }

    return deepFreeze({
        ok: true,
        status: 'EVALUATED_INERT',
        reasonCode: null,
        spoofedFlags: [],
        ...bundle,
    });
}

/**
 * Evaluates a single rule (`R-AX01-01` .. `R-AX07-03`) from Wave 23 #989 D03 on a chart or birthInput.
 */
export function evaluateControlledSynthesisRule(ruleId, birthInputOrChart, options = {}) {
    if (typeof ruleId !== 'string' || !Object.hasOwn(RULE_CONTRACT_BY_ID, ruleId)) {
        return deepFreeze({
            ...RULE_GOVERNANCE_BASE,
            ok: false,
            status: 'REFUSED',
            reasonCode: 'UNKNOWN_RULE_ID',
            ruleId: String(ruleId),
            evaluation: null,
        });
    }
    const optCheck = validateSynthesisOptions(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...RULE_GOVERNANCE_BASE,
            ok: false,
            status: 'REFUSED',
            reasonCode: optCheck.reasonCode,
            spoofedFlags: optCheck.spoofedFlags,
            ruleId,
            evaluation: null,
        });
    }
    const res = evaluateControlledSynthesisAxes(birthInputOrChart, {
        ...optCheck.value,
        ruleFilter: [ruleId],
    });
    if (!res.ok) {
        return deepFreeze({
            ...RULE_GOVERNANCE_BASE,
            ok: false,
            status: res.status,
            reasonCode: res.reasonCode,
            spoofedFlags: res.spoofedFlags,
            ruleId,
            evaluation: null,
        });
    }
    return deepFreeze({
        ...RULE_GOVERNANCE_BASE,
        ok: true,
        status: 'EVALUATED_INERT',
        reasonCode: null,
        ruleId,
        evaluation: res.rulesById[ruleId],
    });
}

/**
 * Wave 25 Workstream E (E01–E10) — Evaluates full Controlled Synthesis Correctness envelope
 * (per-rule executable dispositions, strict eligibility exclusion of PARTIAL/BLOCKED rules,
 * E09 source-supported structural additions for the 8 PARTIAL rules, and 7-category epistemic audit).
 */
export function evaluateWave25ControlledSynthesisCorrectness(birthInputOrChart, options = {}) {
    const optCheck = validateSynthesisOptions(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...RULE_GOVERNANCE_BASE,
            schema: WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
            ok: false,
            status: 'REFUSED',
            reasonCode: optCheck.reasonCode,
            spoofedFlags: optCheck.spoofedFlags,
            claimedActivatedCount: 0,
            d2Adopted: false,
            d3Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            sp01Adopted: false,
        });
    }
    const res = evaluateControlledSynthesisAxes(birthInputOrChart, {
        ...optCheck.value,
        includeWave25Correctness: true,
    });
    if (!res.ok) {
        return deepFreeze({
            ...RULE_GOVERNANCE_BASE,
            schema: WAVE25_CONTROLLED_SYNTHESIS_CORRECTNESS_SCHEMA,
            ok: false,
            status: res.status,
            reasonCode: res.reasonCode,
            spoofedFlags: res.spoofedFlags,
            claimedActivatedCount: 0,
            d2Adopted: false,
            d3Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            sp01Adopted: false,
        });
    }
    return res.wave25Correctness;
}

function buildLayer4ControlledSynthesis(chart, effectiveBirthInput, layer1, layer2, layer3) {
    const dedupMap = new Map();
    let duplicateUnitsPrevented = layer1.duplicateUnitsPrevented ?? 0;

    for (let i = 0; i < layer1.releasedUnits.length; i += 1) {
        const u = layer1.releasedUnits[i];
        if (dedupMap.has(u.unitId)) {
            duplicateUnitsPrevented += 1;
            continue;
        }
        dedupMap.set(u.unitId, u);
    }

    const deduplicatedUnits = [...dedupMap.values()].sort((a, b) => a.unitId.localeCompare(b.unitId));
    const uniqueUnitIds = deduplicatedUnits.map((u) => u.unitId);

    const supportingEvidence = [];
    const countervailingEvidence = [];
    const neutralEvidence = [];

    const palacePolarities = new Map();

    for (let i = 0; i < deduplicatedUnits.length; i += 1) {
        const u = deduplicatedUnits[i];
        const entry = {
            kind: 'RELEASED_UNIT',
            unitId: u.unitId,
            candidateId: u.candidateId,
            contentDigest: u.contentDigest,
            starId: u.starId,
            palaceId: u.palaceId,
            polarity: u.polarity,
            attributionVi: u.attributionVi,
            sourceDisclosureVi: u.sourceDisclosureVi,
            provenance: u.provenance,
        };

        if (!palacePolarities.has(u.palaceId)) {
            palacePolarities.set(u.palaceId, { favourable: [], unfavourable: [], mixed: [] });
        }
        const bucket = palacePolarities.get(u.palaceId);

        if (u.polarity === 'favourable') {
            supportingEvidence.push(entry);
            bucket.favourable.push(u.unitId);
        } else if (u.polarity === 'unfavourable' || u.polarity === 'mixed') {
            countervailingEvidence.push(entry);
            if (u.polarity === 'unfavourable') {
                bucket.unfavourable.push(u.unitId);
            } else {
                bucket.mixed.push(u.unitId);
            }
        } else {
            neutralEvidence.push(entry);
        }
    }

    const contradictoryInterpretations = [];

    for (const [palaceId, buckets] of palacePolarities.entries()) {
        if (buckets.favourable.length > 0 && buckets.unfavourable.length > 0) {
            contradictoryInterpretations.push({
                kind: 'SAME_PALACE_OPPOSING_POLARITY',
                palaceId,
                favourableUnitIds: [...buckets.favourable].sort(),
                unfavourableUnitIds: [...buckets.unfavourable].sort(),
                netting: false,
                winner: null,
                winnerProfileId: null,
                decisionOutcome: 'AI_NO_DECISION',
            });
        }
    }

    for (let i = 0; i < layer2.lucVuongDivergences.length; i += 1) {
        const div = layer2.lucVuongDivergences[i];
        contradictoryInterpretations.push({
            kind: 'TRUNG_CHAU_LUC_VUONG_DIVERGENCE',
            palaceId: div.functionId,
            systemId: div.systemId,
            lucBanTrieuState: div.lucBanTrieuState,
            vuongDinhChiState: div.vuongDinhChiState,
            netting: false,
            winner: null,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
        });
    }

    if (layer3.birthYearStem?.isDisputedStem) {
        contradictoryInterpretations.push({
            kind: 'CROSS_SCHOOL_TU_HOA_STEM_DISPUTE',
            stemName: layer3.birthYearStem.stemName,
            schools: layer3.crossSchoolTuHoaMatrix?.schools ?? [],
            crossSchoolRow: layer3.birthYearStem.crossSchoolRow,
            netting: false,
            winner: null,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
        });
    }

    const unresolvedDecisions = [
        {
            decisionKey: 'MDC-D2/1',
            domain: 'FORMATION_PROSE_AUTHORITY',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: 'MDC-D4/1',
            domain: 'WHOLE_CHART_SYNTHESIS_METHOD',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: 'MDC-D5/1',
            domain: 'VCD_STAR_BORROWING',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
        {
            decisionKey: DK.D7_LN1,
            domain: 'TEMPORAL_AND_NON_NATAL_PHI_TINH',
            status: 'BLOCKED_UNADOPTED',
            winner: null,
        },
    ];

    if (layer3.birthYearStem?.isDisputedStem) {
        unresolvedDecisions.push({
            decisionKey: 'CROSS-SCHOOL-TU-HOA-STEM',
            domain: `TU_HOA_STEM_${layer3.birthYearStem.stemName}`,
            status: 'AI_NO_DECISION',
            winner: null,
        });
    }

    for (let i = 0; i < layer1.undeterminedUnits.length; i += 1) {
        const u = layer1.undeterminedUnits[i];
        unresolvedDecisions.push({
            decisionKey: u.unitId,
            domain: 'V3_UNIT_UNDETERMINED',
            starId: u.starId,
            palaceId: u.palaceId,
            status: 'UNDETERMINED',
            winner: null,
        });
    }

    const natalVsTemporalScope = {
        natalScope: 'COMPUTED_NATAL_ONLY',
        temporalScope: 'BLOCKED_UNADOPTED',
        d7AuthorityKey: DK.D7_LN1,
        d7Status: 'BLOCKED_UNADOPTED',
        d7Adopted: false,
        temporalProseAllowed: false,
        nonNatalPhiTinhBlocked: true,
        periodRelabelOfNatalUnits: 'FORBIDDEN',
    };

    const limitations = [
        'PRIVATE_DIAGNOSTIC_ONLY: Publication is strictly WITHHELD and publicExposure is false.',
        'NO_POLARITY_NETTING_OR_SCORING: Supporting and countervailing evidence are preserved side-by-side without numeric scores, percentages, or net polarity.',
        'CROSS_SCHOOL_NO_WINNER: Nam Phái, Trung Châu (Lục/Vương), Bắc Phái, and Khâm Thiên divergences remain unresolved (winner: null, winnerProfileId: null, decisionOutcome: AI_NO_DECISION).',
        'TEMPORAL_D7_BLOCKED_UNADOPTED: Đại Hạn, Lưu Niên, Tiểu Vận, and non-natal Phi Tinh remain strictly BLOCKED_UNADOPTED under MDC-D7/1.',
        'SOURCE_AUTHENTICATION_UNRESOLVED: Classical source authentication and rights clearance remain unverified/unresolved.',
        'NO_DEFINITE_PERSONAL_PREDICTIONS: Definite medical, mortality, fertility, or personal fate predictions are forbidden.',
        'WAVE24_HONEST_RULE_STATUS: Of the 18 Wave 23 D03 synthesis rules across SYNTH-AX-01..07, 5 structural rules are IMPLEMENTED, 8 rules are PARTIAL, and 5 rules are BLOCKED_BY_GATE.',
    ];

    const pairedAxes = buildPairedAxesSynthesis(
        chart,
        deduplicatedUnits,
        layer1,
        layer2,
        layer3,
        unresolvedDecisions
    );

    const contractSynthesisAxes = buildContractSynthesisAxesBundle({
        chart,
        effectiveBirthInput,
        deduplicatedUnits,
        layer1,
        layer2,
        layer3,
        periodScope: 'NATAL',
        axisFilter: null,
        ruleFilter: null,
        queryContext: null,
    });

    return {
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        deduplicatedUnitCount: deduplicatedUnits.length,
        duplicateUnitsPrevented,
        uniqueUnitIds,
        pairedAxes,
        contractSynthesisAxes,
        supportingEvidence,
        countervailingEvidence,
        neutralEvidence,
        contradictoryInterpretations,
        unresolvedDecisions,
        natalVsTemporalScope,
        limitations,
    };
}

/**
 * Builds a deterministic, deep-frozen, four-layer controlled synthesis & Phi Tinh diagnostic report.
 * Accepts either a birthInput ({ year, month, day, hour, gender }) or a pre-cast normalized chart.
 * Strictly private/inert: publication WITHHELD, interpretationAllowed false, publicExposure false.
 */
export function buildControlledSynthesisDiagnostic(birthInputOrChart, options = {}) {
    if (options !== undefined) {
        if (options === null || typeof options !== 'object' || Array.isArray(options) || types.isProxy(options)) {
            return buildRefusedDiagnostic('INVALID_OPTIONS');
        }
        const optSpoof = detectSpoofedFlags(options);
        if (optSpoof.length > 0) {
            return buildRefusedDiagnostic('SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', { spoofedFlags: optSpoof });
        }
        if (hasHostileDescriptors(options)) {
            return buildRefusedDiagnostic('INVALID_OPTIONS');
        }
        const rt = options.v3Runtime;
        if (rt !== undefined && rt !== null) {
            if (typeof rt !== 'object' || Array.isArray(rt) || types.isProxy(rt) || hasHostileDescriptors(rt)) {
                return buildRefusedDiagnostic('INVALID_OPTIONS');
            }
            const rtSpoof = detectSpoofedFlags(rt);
            if (rtSpoof.length > 0) {
                return buildRefusedDiagnostic('SPOOFED_AUTHORITY_OR_PUBLICATION_FLAG_REJECTED', { spoofedFlags: rtSpoof });
            }
        }
    }

    const inputGuard = guardBirthInputOrChart(birthInputOrChart);
    if (!inputGuard.ok) {
        return buildRefusedDiagnostic(inputGuard.reasonCode, { spoofedFlags: inputGuard.spoofedFlags });
    }
    const safeInput = inputGuard.value;

    let chart = null;
    let effectiveBirthInput = null;
    let castProvenance = 'ENGINE_CAST';

    if (isNormalizedChart(safeInput)) {
        chart = safeInput;
        effectiveBirthInput = extractBirthInputFromChart(chart);
        castProvenance = 'PRECAST_NORMALIZED_CHART';
    } else {
        try {
            const cast = castLocalChart(safeInput);
            if (!cast?.normalizedChart?.ok) {
                return buildRefusedDiagnostic('CHART_CAST_FAILED');
            }
            chart = cast.normalizedChart;
            effectiveBirthInput = extractBirthInputFromChart(chart);
            castProvenance = 'ENGINE_CAST';
        } catch {
            return buildRefusedDiagnostic('INVALID_BIRTH_INPUT');
        }
    }

    const v3Runtime = options?.v3Runtime ?? defaultV3Release;

    const layer1NamPhaiV3 = collectLayer1NamPhaiV3(chart, effectiveBirthInput, v3Runtime);
    const layer2TrungChau60 = collectLayer2TrungChau60(chart);
    const layer3TuHoaPhiTinh = collectLayer3TuHoaPhiTinh(chart, effectiveBirthInput);
    const layer4ControlledSynthesis = buildLayer4ControlledSynthesis(
        chart,
        effectiveBirthInput,
        layer1NamPhaiV3,
        layer2TrungChau60,
        layer3TuHoaPhiTinh
    );

    const chartMeta = {
        castProvenance,
        engineProfile: { ...LOCAL_PROFILE },
        lunar: {
            canIndex: chart.lunar?.canIndex ?? null,
            can: chart.lunar?.can ?? null,
            chiIndex: chart.lunar?.chiIndex ?? null,
            chi: chart.lunar?.chi ?? null,
            lunarYear: chart.lunar?.lunarYear ?? null,
            lunarMonth: chart.lunar?.lunarMonth ?? null,
            lunarDay: chart.lunar?.lunarDay ?? null,
        },
        menhBranchId: chart.palaces.find((p) => p.functionId === 'menh')?.branchId ?? null,
        thanBranchId: chart.palaces.find((p) => p.isThan)?.branchId ?? null,
    };

    const base = {
        schema: CONTROLLED_SYNTHESIS_DIAGNOSTIC_SCHEMA,
        ok: true,
        status: 'DIAGNOSTIC_READY_INERT',
        reasonCode: null,
        spoofedFlags: [],
        ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS,
        policyInvariants: { ...CONTROLLED_SYNTHESIS_POLICY_INVARIANTS },
        chartMeta,
        layer1NamPhaiV3,
        layer2TrungChau60,
        layer3TuHoaPhiTinh,
        layer4ControlledSynthesis,
    };

    const diagnosticDigest = sha256Canonical(base);
    return deepFreeze({ ...base, diagnosticDigest });
}

/**
 * Fail-closed invariant self-auditor for a Controlled Synthesis Diagnostic report.
 * Detects forbidden evaluative keys (score, confidencePct, netPolarity), non-null winners,
 * non-NONE scoring, universal precedence, polarity netting, duplicate unit/claim IDs,
 * dishonest rule status claims, invalid conclusion categories, temporal D-7 boundary violations,
 * and any public/publication leak.
 */
export function auditControlledSynthesisDiagnostic(report) {
    const violations = [];

    if (!report || typeof report !== 'object' || Array.isArray(report) || types.isProxy(report)) {
        return deepFreeze({
            ok: false,
            status: 'AUDIT_FAILED',
            violationCount: 1,
            violations: ['INVALID_REPORT_OBJECT'],
        });
    }

    const seenObjects = new WeakSet();
    const walk = (node, path) => {
        if (node === null || typeof node !== 'object') return;
        if (seenObjects.has(node)) return;
        seenObjects.add(node);

        if (Array.isArray(node)) {
            for (let i = 0; i < node.length; i += 1) {
                walk(node[i], `${path}[${i}]`);
            }
            return;
        }

        const keys = Object.keys(node);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            const v = node[k];
            const p = path ? `${path}.${k}` : k;

            if (FORBIDDEN_EVALUATIVE_KEYS.has(k)) {
                violations.push(`FORBIDDEN_KEY:${p}`);
            }
            if (k === 'winner' && v !== null) {
                violations.push(`FORGED_WINNER:${p}=${String(v)}`);
            }
            if (k === 'winnerProfileId' && v !== null) {
                violations.push(`FORGED_WINNER_PROFILE:${p}=${String(v)}`);
            }
            if (k === 'scoring' && v !== 'NONE') {
                violations.push(`FORBIDDEN_SCORING_MODE:${p}=${String(v)}`);
            }
            if (k === 'universalPrecedence' && v !== false) {
                violations.push(`FORBIDDEN_UNIVERSAL_PRECEDENCE:${p}=${String(v)}`);
            }
            if (k === 'numericScore' && v !== null) {
                violations.push(`FORGED_NUMERIC_SCORE:${p}=${String(v)}`);
            }
            if (k === 'confidencePercentage' && v !== null) {
                violations.push(`FORGED_CONFIDENCE_PERCENTAGE:${p}=${String(v)}`);
            }
            if (k === 'netting' && v !== false) {
                violations.push(`FORBIDDEN_POLARITY_NETTING:${p}=${String(v)}`);
            }
            if (k === 'definitePersonalPredictionsAllowed' && v !== false) {
                violations.push(`FORBIDDEN_DEFINITE_PREDICTION:${p}=${String(v)}`);
            }
            if (k === 'definiteFutureEventPredictionsAllowed' && v !== false) {
                violations.push(`FORBIDDEN_DEFINITE_FUTURE_PREDICTION:${p}=${String(v)}`);
            }
            if (k === 'publicExposure' && v !== false) {
                violations.push(`PUBLIC_EXPOSURE_LEAK:${p}=${String(v)}`);
            }
            if (k === 'interpretationAllowed' && v !== false) {
                violations.push(`INTERPRETATION_ALLOWED_LEAK:${p}=${String(v)}`);
            }
            if (k === 'publication' && v !== 'WITHHELD') {
                violations.push(`PUBLICATION_LEAK:${p}=${String(v)}`);
            }
            if (k === 'editorialRelease' && v !== 'WITHHELD') {
                violations.push(`EDITORIAL_RELEASE_LEAK:${p}=${String(v)}`);
            }
            if (k === 'd7Adopted' && v !== false) {
                violations.push(`TEMPORAL_D7_ADOPTED_LEAK:${p}=${String(v)}`);
            }
            if (k === 'temporalProseAllowed' && v !== false) {
                violations.push(`TEMPORAL_PROSE_LEAK:${p}=${String(v)}`);
            }

            walk(v, p);
        }
    };
    walk(report, '');

    if (report.publicExposure !== false) violations.push('MISSING_OR_INVALID_TOP_PUBLIC_EXPOSURE');
    if (report.publication !== 'WITHHELD') violations.push('MISSING_OR_INVALID_TOP_PUBLICATION');
    if (report.interpretationAllowed !== false) violations.push('MISSING_OR_INVALID_TOP_INTERPRETATION_ALLOWED');
    if (report.netting !== false) violations.push('MISSING_OR_INVALID_TOP_NETTING');
    if (report.scoring !== 'NONE') violations.push('MISSING_OR_INVALID_TOP_SCORING');
    if (report.winner !== null) violations.push('MISSING_OR_INVALID_TOP_WINNER');
    if (report.winnerProfileId !== null) violations.push('MISSING_OR_INVALID_TOP_WINNER_PROFILE_ID');
    if (report.universalPrecedence !== false) violations.push('MISSING_OR_INVALID_TOP_UNIVERSAL_PRECEDENCE');
    if (report.numericScore !== null) violations.push('MISSING_OR_INVALID_TOP_NUMERIC_SCORE');
    if (report.confidencePercentage !== null) violations.push('MISSING_OR_INVALID_TOP_CONFIDENCE_PERCENTAGE');
    if (report.definitePersonalPredictionsAllowed !== false) {
        violations.push('MISSING_OR_INVALID_TOP_DEFINITE_PREDICTIONS_FLAG');
    }

    const l1Units = report.layer1NamPhaiV3?.releasedUnits;
    if (Array.isArray(l1Units)) {
        const seenL1 = new Set();
        for (let i = 0; i < l1Units.length; i += 1) {
            const uid = l1Units[i]?.unitId;
            if (typeof uid !== 'string' || uid.length === 0) {
                violations.push(`INVALID_UNIT_ID:layer1NamPhaiV3.releasedUnits[${i}]`);
            } else if (seenL1.has(uid)) {
                violations.push(`DUPLICATE_UNIT_ID:layer1:${uid}`);
            } else {
                seenL1.add(uid);
            }
        }
    }

    const l4 = report.layer4ControlledSynthesis;
    if (l4 && typeof l4 === 'object') {
        const uniqueIds = l4.uniqueUnitIds;
        if (Array.isArray(uniqueIds)) {
            const seenUnique = new Set();
            for (let i = 0; i < uniqueIds.length; i += 1) {
                const uid = uniqueIds[i];
                if (seenUnique.has(uid)) {
                    violations.push(`DUPLICATE_UNIT_ID:layer4.uniqueUnitIds:${uid}`);
                } else {
                    seenUnique.add(uid);
                }
            }
            if (l4.deduplicatedUnitCount !== seenUnique.size) {
                violations.push(`DEDUP_COUNT_MISMATCH:${l4.deduplicatedUnitCount}!=${seenUnique.size}`);
            }
        }

        const bucketSeen = new Set();
        const buckets = [
            ['supportingEvidence', l4.supportingEvidence],
            ['countervailingEvidence', l4.countervailingEvidence],
            ['neutralEvidence', l4.neutralEvidence],
        ];
        for (let b = 0; b < buckets.length; b += 1) {
            const [bucketName, arr] = buckets[b];
            if (!Array.isArray(arr)) continue;
            for (let i = 0; i < arr.length; i += 1) {
                const uid = arr[i]?.unitId;
                if (typeof uid !== 'string' || uid.length === 0) {
                    violations.push(`INVALID_UNIT_ID:layer4.${bucketName}[${i}]`);
                } else if (bucketSeen.has(uid)) {
                    violations.push(`DUPLICATE_UNIT_ID:layer4.${bucketName}:${uid}`);
                } else {
                    bucketSeen.add(uid);
                }
            }
        }

        const scope = l4.natalVsTemporalScope;
        if (!scope || scope.d7Status !== 'BLOCKED_UNADOPTED' || scope.temporalScope !== 'BLOCKED_UNADOPTED' || scope.d7Adopted !== false) {
            violations.push('TEMPORAL_D7_BOUNDARY_VIOLATION');
        }

        const pairedAxes = l4.pairedAxes;
        if (pairedAxes !== undefined) {
            if (!pairedAxes || typeof pairedAxes !== 'object' || Array.isArray(pairedAxes)) {
                violations.push('INVALID_PAIRED_AXES_OBJECT');
            } else {
                for (let a = 0; a < CONTROLLED_SYNTHESIS_PAIRED_AXES.length; a += 1) {
                    const axisId = CONTROLLED_SYNTHESIS_PAIRED_AXES[a].axisId;
                    const axis = pairedAxes[axisId];
                    if (!axis || typeof axis !== 'object') {
                        violations.push(`MISSING_PAIRED_AXIS:${axisId}`);
                        continue;
                    }
                    if (axis.netting !== false) violations.push(`PAIRED_AXIS_NETTING_VIOLATION:${axisId}`);
                    if (axis.winner !== null) violations.push(`PAIRED_AXIS_WINNER_VIOLATION:${axisId}`);
                    if (axis.numericScore !== null) violations.push(`PAIRED_AXIS_SCORE_VIOLATION:${axisId}`);
                    if (axis.publicExposure !== false) violations.push(`PAIRED_AXIS_PUBLIC_EXPOSURE:${axisId}`);
                    if (Array.isArray(axis.releasedUnitIds)) {
                        const seenAxis = new Set();
                        for (let j = 0; j < axis.releasedUnitIds.length; j += 1) {
                            const uid = axis.releasedUnitIds[j];
                            if (seenAxis.has(uid)) {
                                violations.push(`DUPLICATE_UNIT_ID:pairedAxes.${axisId}:${uid}`);
                            } else {
                                seenAxis.add(uid);
                            }
                        }
                    }
                }
            }
        }

        // Wave 24 G01-G11 contractSynthesisAxes audit
        const csa = l4.contractSynthesisAxes;
        if (!csa || typeof csa !== 'object' || Array.isArray(csa)) {
            violations.push('MISSING_OR_INVALID_CONTRACT_SYNTHESIS_AXES');
        } else {
            for (const axSpec of CONTROLLED_SYNTHESIS_AXIS_CONTRACTS) {
                if (!csa.axesById?.[axSpec.axisId]) {
                    violations.push(`MISSING_CONTRACT_AXIS:${axSpec.axisId}`);
                }
            }
            for (const rc of CONTROLLED_SYNTHESIS_RULE_CONTRACTS) {
                const rEval = csa.rulesById?.[rc.ruleId];
                if (!rEval) {
                    violations.push(`MISSING_CONTRACT_RULE:${rc.ruleId}`);
                    continue;
                }
                if (!CONCLUSION_CATEGORY_SET.has(rEval.conclusionCategory)) {
                    violations.push(`INVALID_CONCLUSION_CATEGORY:${rc.ruleId}:${String(rEval.conclusionCategory)}`);
                }
                if (!CONCLUSION_CATEGORY_SET.has(rEval.contractConclusionCategory)) {
                    violations.push(`INVALID_CONTRACT_CONCLUSION_CATEGORY:${rc.ruleId}:${String(rEval.contractConclusionCategory)}`);
                }
                if (!IMPLEMENTATION_STATUS_SET.has(rEval.implementationStatus)) {
                    violations.push(`INVALID_IMPLEMENTATION_STATUS:${rc.ruleId}:${String(rEval.implementationStatus)}`);
                }
                if (rc.requiredGatingContracts.length > 0 && rEval.implementationStatus === 'IMPLEMENTED') {
                    violations.push(`DISHONEST_IMPLEMENTED_STATUS_ON_GATED_RULE:${rc.ruleId}`);
                }
                if (!EPISTEMIC_STATE_SET.has(rEval.epistemicState)) {
                    violations.push(`INVALID_EPISTEMIC_STATE:${rc.ruleId}:${String(rEval.epistemicState)}`);
                }
            }
            if (Array.isArray(csa.canonicalClaims)) {
                const seenClaimIds = new Set();
                const seenClaimShas = new Set();
                for (const cl of csa.canonicalClaims) {
                    if (typeof cl?.claimId !== 'string' || seenClaimIds.has(cl.claimId)) {
                        violations.push(`DUPLICATE_OR_INVALID_CLAIM_ID:${String(cl?.claimId)}`);
                    } else {
                        seenClaimIds.add(cl.claimId);
                    }
                    if (typeof cl?.claimIdentitySha256 !== 'string' || seenClaimShas.has(cl.claimIdentitySha256)) {
                        violations.push(`DUPLICATE_OR_INVALID_CLAIM_SHA:${String(cl?.claimIdentitySha256)}`);
                    } else {
                        seenClaimShas.add(cl.claimIdentitySha256);
                    }
                }
            } else {
                violations.push('MISSING_CANONICAL_CLAIMS_ARRAY');
            }
        }
    }

    const sortedViolations = [...new Set(violations)].sort();
    return deepFreeze({
        ok: sortedViolations.length === 0,
        status: sortedViolations.length === 0 ? 'AUDIT_PASSED' : 'AUDIT_FAILED',
        violationCount: sortedViolations.length,
        violations: sortedViolations,
    });
}
