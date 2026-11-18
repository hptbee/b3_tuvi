// Read-only spec & profile loader for the private cross-school comparative engine.
// Explicitly designated read-only loader: reads pinned repository JSON specs and verifies LF SHA-256 digests.
// Never writes files, never overrides Nam Phai or vn-tam-hop-default, never grants authority.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_SCHOOL, LUU_HA_TABLES } from '../../src/engine/schoolProfile.js';
import { profilePinProblem } from '../../src/knowledge/semantics/domainContracts/d1Brightness.js';
import { profilePinsProblem } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { deepFreeze, finalizeOutput, GOVERNANCE_LOCKS, hashCanonical, lfSha256 } from './comparativeBounds.js';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(MODULE_DIR, '..', '..', '..');

export const ISOLATION_TAG = 'ISOLATED_COMPARATIVE_ONLY_NEVER_OVERRIDE_DEFAULT';

export const CORE_SCHOOL_PROFILE_IDS = Object.freeze([
    'NAM_PHAI_QUANSHU',
    'VN_TAM_HOP_TAN_BIEN',
    'TRUNG_CHAU',
    'BAC_PHAI_KHAM_THIEN_PHI_TINH'
]);

export const COMPARATOR_PROFILE_IDS = Object.freeze([
    'B3_RUNTIME_HYBRID',
    'IZTRO_DEFAULT',
    'MODERN_HEURISTIC_DO_NOT_ADOPT'
]);

export const SCHOOL_PROFILE_IDS = Object.freeze([
    ...CORE_SCHOOL_PROFILE_IDS,
    ...COMPARATOR_PROFILE_IDS
]);

const makeProfile = (entry) => deepFreeze({
    ...entry,
    isolation: ISOLATION_TAG,
    authority: 'NONE',
    publication: 'WITHHELD',
    interpretationAllowed: false
});

export const SCHOOL_PROFILES = deepFreeze({
    NAM_PHAI_QUANSHU: makeProfile({
        profileId: 'NAM_PHAI_QUANSHU',
        role: 'CORE_TRADITION',
        disputesSchoolKey: 'nam_phai_quanshu',
        formationSpecProfileKey: 'W1_QUANSHU',
        labelVi: 'Nam Phái Cổ Điển (Toàn Thư Minh W1 & Thanh WS1/WS2/WS3/W2)',
        adoptionStatus: 'NOT_ADOPTED_COMPARATIVE_ONLY',
        evidenceClasses: ['B3_VERIFIED_REPO_FACT', 'PRIMARY_OR_PUBLISHED_SCHOOL_REF'],
        witnessIds: ['MING_W1_AI', 'QING_WS2', 'IZTRO_JUAN2_W2', 'QING_WQC'],
        capabilities: {
            tuHoa: 'DUAL_WITNESS_MING_W1_AND_QING_WS2_NATAL_ONLY',
            brightness: 'SEVEN_TIER_W2_JUAN2_AND_WQC_WS2',
            vcd: 'TU_TUC_J2_602_ONLY_MENH_INTRA_SCHOOL_SPLIT',
            tuanTriet: 'TIANKONG_JIEKONG_XUNKONG_NO_AGE_30_WANING',
            formations: 'CLASSICAL_PHU_VERSES_AND_DINGJU',
            supporting: 'QUANSHU_VERSE_PLACEMENTS_DIRECTION_SILENT_ON_HOA_LINH',
            temporal: 'DV1_ADJACENT_PALACE_NON_ROTATING_THAI_TUE_NO_LUU_HOA'
        }
    }),
    VN_TAM_HOP_TAN_BIEN: makeProfile({
        profileId: 'VN_TAM_HOP_TAN_BIEN',
        role: 'CORE_TRADITION',
        disputesSchoolKey: 'vn_tam_hop',
        formationSpecProfileKey: 'T1_TAN_BIEN',
        labelVi: 'Việt Nam Tam Hợp (Tân Biên T1, Vũ Tài Lục V1, Thiên Lương)',
        adoptionStatus: 'NOT_ADOPTED_COMPARATIVE_ONLY',
        evidenceClasses: ['B3_VERIFIED_REPO_FACT', 'PRIMARY_OR_PUBLISHED_SCHOOL_REF'],
        witnessIds: ['T1_TANBIEN', 'V1_VU_TAI_LUC'],
        capabilities: {
            tuHoa: 'T1_8_23_NATAL_ONLY_TAN_QUYEN_THIEN_LUONG_NHAM_KHOA_TA_PHU',
            brightness: 'FIVE_TIER_T1_STAR_STATUS_DISPLAY_CONVENTION',
            vcd: 'TAM_KHONG_NHAT_NGUYET_CHIEU_AND_V1_BORROWING_UNADOPTED',
            tuanTriet: 'AGE_30_TRIET_WANING_ASYMMETRIC_INVERSION_SP01_REFUSED',
            formations: 'T1_PHU_GIAI_AND_TAM_HOP_DOCTRINES',
            supporting: 'T1_CANH_KHOI_VIET_OUTLIER_IS_THUAN_HOA_LINH_LUU_HA_8_31',
            temporal: 'DV4_MENH_OR_DV1_ADJACENT_DAI_GT_TIEU_NO_LUU_HOA'
        }
    }),
    TRUNG_CHAU: makeProfile({
        profileId: 'TRUNG_CHAU',
        role: 'CORE_TRADITION',
        disputesSchoolKey: 'trung_chau',
        formationSpecProfileKey: 'TRUNG_CHAU',
        labelVi: 'Trung Châu Phái (Lục Bân Triệu & Vương Đình Chi — 60 Tinh Hệ)',
        adoptionStatus: 'NOT_ADOPTED_UNREGISTERED_CORPUS',
        evidenceClasses: ['PRIMARY_OR_PUBLISHED_SCHOOL_REF', 'UNRESOLVED_OR_UNVERIFIED_SECONDARY'],
        witnessIds: ['TRUNG_CHAU_ATTRIBUTED_SUMMARY'],
        capabilities: {
            tuHoa: 'UNVERIFIED_SECONDARY_CANH_GYWFT_MAU_SPLIT_EXCLUDED_FROM_D3',
            brightness: 'FIVE_TIER_ZZ_UNREGISTERED_IN_B3',
            vcd: 'UNIVERSAL_JIE_XING_AN_GONG_OPPOSITE_BORROWING_UNADOPTED',
            tuanTriet: 'TU_DAI_KHONG_VONG_NO_AGE_30_WANING',
            formations: 'SIXTY_STAR_SYSTEMS_THANH_PHA_BIEN',
            supporting: 'THIEN_THUONG_SU_YIN_MALE_YANG_FEMALE_SWAP_NIEN_NGUYET_GIAI',
            temporal: 'DV4_MENH_ROTATING_12_PALACES_FULL_LUU_TU_HOA_AND_LUU_DIEU'
        }
    }),
    BAC_PHAI_KHAM_THIEN_PHI_TINH: makeProfile({
        profileId: 'BAC_PHAI_KHAM_THIEN_PHI_TINH',
        role: 'CORE_TRADITION',
        disputesSchoolKey: 'bac_phai',
        formationSpecProfileKey: null,
        labelVi: 'Bắc Phái (Khâm Thiên Môn Tứ Hóa & Phi Tinh / Hà Lạc)',
        adoptionStatus: 'OUT_OF_P0_NATAL_SCOPE_COMPARATIVE_ONLY',
        evidenceClasses: ['PRIMARY_OR_PUBLISHED_SCHOOL_REF'],
        witnessIds: ['BAC_PHAI_PUBLISHED_DOCTRINE'],
        capabilities: {
            tuHoa: 'NATAL_18_STAR_CORE_PLUS_DYNAMIC_PALACE_STEM_PHI_HOA_TU_HOA',
            brightness: 'REJECTED_BY_TRADITION',
            vcd: 'JIE_XING_BU_JIE_GAN_OWN_PALACE_STEM_EMITS_PHI_HOA',
            tuanTriet: 'EXCLUDED_FROM_18_STAR_CORE',
            formations: 'NO_STATIC_NAMED_CATALOG_PHI_TINH_FLOWS_ONLY',
            supporting: 'EIGHTEEN_STAR_CORE_EXCLUDES_MINOR_AND_LUC_SAT',
            temporal: 'DV4_MENH_DECADE_AND_ANNUAL_PHI_HOA_DISCARDS_TIEU_HAN'
        }
    }),
    B3_RUNTIME_HYBRID: makeProfile({
        profileId: 'B3_RUNTIME_HYBRID',
        role: 'REFERENCE_COMPARATOR',
        disputesSchoolKey: 'software_comparators',
        formationSpecProfileKey: null,
        labelVi: 'B3 Runtime Chart-Casting Composite (vn-tam-hop-default)',
        adoptionStatus: 'ENGINE_CASTING_COMPOSITE_ZERO_INTERPRETATION_AUTHORITY',
        evidenceClasses: ['B3_VERIFIED_REPO_FACT'],
        witnessIds: ['RUNTIME'],
        capabilities: {
            tuHoa: 'RUNTIME_ENGINE_TU_HOA_MAP_CASTING_ONLY',
            brightness: 'STAR_STATUS_JSON_14_MAJOR_T1_PLUS_8_UNSOURCED',
            vcd: 'EMPTY_HOST_DETECTION_ONLY_D5_HELD',
            tuanTriet: 'SYMMETRIC_IS_TUAN_IS_TRIET_FLAGS_SP01_REFUSED',
            formations: 'FORMATIONS_V3_EVALUATOR_D2_HELD',
            supporting: 'COMPOSITE_QUANSHU_STARTS_T1_DIRECTION_WS2_KHOI_VIET_T1_LUU_HA',
            temporal: 'PARALLEL_CANDIDATES_D7_UNRESOLVED'
        }
    }),
    IZTRO_DEFAULT: makeProfile({
        profileId: 'IZTRO_DEFAULT',
        role: 'REFERENCE_COMPARATOR',
        disputesSchoolKey: 'software_comparators',
        formationSpecProfileKey: null,
        labelVi: 'iztro Reference Comparator (Pinned 2f00e2ab0c80)',
        adoptionStatus: 'COMPUTATIONAL_COMPARATOR_ONLY_NEVER_CLASSICAL_AUTHORITY',
        evidenceClasses: ['B3_VERIFIED_REPO_FACT', 'INSPECTED_EXTERNAL_CODE'],
        witnessIds: ['IZTRO_DOC'],
        capabilities: {
            tuHoa: 'IZTRO_NANPAI_GYWYT_PLUS_PERIOD_MUTAGENS',
            brightness: 'W2_IZTRO_JUAN2_TRANSCRIPTION',
            vcd: 'COMPUTATIONAL_ONLY',
            tuanTriet: 'COMPUTATIONAL_ONLY',
            formations: 'NOT_AUTHORITATIVE',
            supporting: 'FORWARD_ONLY_HOA_LINH_DOC_EXAMPLE_CANH_SUU_MUI_KHOI_VIET',
            temporal: 'DV4_MENH_MODERN_MAJOR_AND_MODERN_MINOR'
        }
    }),
    MODERN_HEURISTIC_DO_NOT_ADOPT: makeProfile({
        profileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
        role: 'REFERENCE_COMPARATOR',
        disputesSchoolKey: 'software_comparators',
        formationSpecProfileKey: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
        labelVi: 'Modern Heuristic / Unattested Overrides (Strictly Refused)',
        adoptionStatus: 'DO_NOT_ADOPT',
        evidenceClasses: ['B3_VERIFIED_REPO_FACT', 'INSPECTED_EXTERNAL_CODE'],
        witnessIds: ['FORMULA_V1_MODERN_VARIANT'],
        capabilities: {
            tuHoa: 'DO_NOT_ADOPT',
            brightness: 'DO_NOT_ADOPT',
            vcd: 'DO_NOT_ADOPT',
            tuanTriet: 'DO_NOT_ADOPT',
            formations: 'DIAGNOSTIC_DRIFT_COMPARATOR_NEVER_PROMOTE',
            supporting: 'DO_NOT_ADOPT',
            temporal: 'DO_NOT_ADOPT'
        }
    })
});

export function listSchoolProfiles() {
    if (arguments.length > 0) throw new Error('COMPARATIVE_OVERRIDES_FORBIDDEN');
    return finalizeOutput(SCHOOL_PROFILE_IDS.map((id) => SCHOOL_PROFILES[id]));
}

export const SUPPORTING_PLACEMENT_PROFILES = deepFreeze({
    khoiVietByStemIndex: {
        B3_RUNTIME_HYBRID: {
            khoi: [2, 1, 12, 12, 2, 1, 2, 7, 4, 4],
            viet: [8, 9, 10, 10, 8, 9, 8, 3, 6, 6],
            provenance: 'backend/src/data/khoiMap.json + vietMap.json'
        },
        NAM_PHAI_QUANSHU_MING_FLANK: {
            khoi: [2, 1, 12, 12, 2, 1, 2, 7, 4, 4],
            viet: [8, 9, 10, 10, 8, 9, 8, 3, 6, 6],
            unorderedStems: [7],
            provenance: 'W1-F:30 Tuất flank + WS2 L52 verse (Tân unordered {Dần, Ngọ})'
        },
        NAM_PHAI_QUANSHU_QING_WS2_LITERAL: {
            khoi: [2, 1, 12, 12, 2, 1, 2, 7, 4, 4],
            viet: [8, 9, 11, 11, 8, 9, 8, 3, 6, 6],
            unorderedStems: [7],
            anomalyStems: [2, 3],
            provenance: 'WS2 L52 literal 丙丁豬狗位 (Hợi/Tuất, conflicts with W1-F:30 flank)'
        },
        VN_TAM_HOP_TAN_BIEN: {
            khoi: [2, 1, 12, 12, 2, 1, 7, 7, 4, 4],
            viet: [8, 9, 10, 10, 8, 9, 3, 3, 6, 6],
            outlierStems: [6],
            provenance: 'T1 p.11 §8.10 (Canh & Tân = Khôi Ngọ / Việt Dần)'
        },
        TRUNG_CHAU: {
            khoi: [2, 1, 12, 12, 2, 1, 2, 7, 4, 4],
            viet: [8, 9, 10, 10, 8, 9, 8, 3, 6, 6],
            provenance: 'Trung Châu Canh=Sửu/Mùi, Bính/Đinh=Hợi/Dậu'
        },
        EXTERNAL_QS1_SWAPPED_TAN: {
            khoi: [2, 1, 12, 12, 2, 1, 2, 3, 4, 4],
            viet: [8, 9, 10, 10, 8, 9, 8, 7, 6, 6],
            swappedStems: [7],
            provenance: 'External software qs1 (Tân: Khôi Dần / Việt Ngọ)'
        }
    },
    hoaLinhTriadStarts: {
        DAN_NGO_TUAT: { branches: [3, 7, 11], quanshuHoa: 2, quanshuLinh: 4, t1TextHoa: 2, t1TextLinh: 4 },
        THAN_TY_THIN: { branches: [9, 1, 5], quanshuHoa: 3, quanshuLinh: 11, t1TextHoa: 3, t1TextLinh: 11 },
        TY_DAU_SUU: { branches: [6, 10, 2], quanshuHoa: 4, quanshuLinh: 11, t1TextHoa: 4, t1TextLinh: 11 },
        HOI_MAO_MUI: { branches: [12, 4, 8], quanshuHoa: 10, quanshuLinh: 11, t1TextHoa: 3, t1TextLinh: 11, disputedHoaStart: true }
    },
    luuHaByStemIndex: {
        t1TanBien831: [...LUU_HA_TABLES['t1-tan-bien-8-31']],
        b3LegacyInitial: [...LUU_HA_TABLES['b3-legacy-initial']],
        divergentStemIndexes: [3, 6, 7]
    },
    chuMenhByBranchId: {
        1: 'tham_lang',
        2: 'cu_mon',
        3: 'loc_ton',
        4: 'van_khuc',
        5: 'liem_trinh',
        6: 'vu_khuc',
        7: 'pha_quan',
        8: 'vu_khuc',
        9: 'liem_trinh',
        10: 'van_khuc',
        11: 'loc_ton',
        12: 'cu_mon'
    },
    runtimeDefaultSchool: {
        id: DEFAULT_SCHOOL.id,
        chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
        chuThanNgo: DEFAULT_SCHOOL.chuThanNgo,
        vanTinhNham: DEFAULT_SCHOOL.vanTinhNham,
        thienThuongSwap: DEFAULT_SCHOOL.thienThuongSwap,
        luuHaTable: DEFAULT_SCHOOL.luuHaTable
    }
});

export const PINNED_SPEC_ARTIFACTS = deepFreeze([
    {
        artifactId: 'cross_school_disputes_v1',
        relPath: 'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
        expectedLfSha256: '01d966dfc4dd1766f4462b254a4a8a3b4e0b772ae01609d9c321b176422d66fa',
        expectedSchema: 'b3.cross-school-disputes/1'
    },
    {
        artifactId: 'ast_v3_ext_executable_specs_v1',
        relPath: 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json',
        expectedLfSha256: '8ee863f097f83d931604d6c3e902344204f1cf7b0bc0b3e61ea6edd7d0b2c81c',
        expectedSchema: 'b3.formations-ast-ext-executable-specs/1'
    },
    {
        artifactId: 'formation_predicate_specs_v2',
        relPath: 'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json',
        expectedLfSha256: '58ff22d998dc29e5ecab3c45178b39d8005fbb3a5778f45baae824a598ec77f5',
        expectedSchema: 'b3.classical-formations-predicates/2'
    },
    {
        artifactId: 'brightness_w2_iztro_juan2_v1',
        relPath: 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json',
        expectedLfSha256: '854d53a49313f471b3ef9f632b542fe24ec984d139f7474bec5eda094a3b1ef7',
        expectedSchema: 'brightness-profile/v1'
    },
    {
        artifactId: 'brightness_wqc_qing_ws2_v1',
        relPath: 'backend/src/data/brightness-profiles/wqc-qing-ws2.v1.json',
        expectedLfSha256: '560e7e3dde1fa80c05792e220b347985a4e24e5bc1828d35eec456185b772bdb',
        expectedSchema: 'brightness-profile/v1'
    },
    {
        artifactId: 'brightness_rt_engine_convention_v1',
        relPath: 'backend/src/data/brightness-profiles/rt-engine-convention.v1.json',
        expectedLfSha256: 'b6d90e0574d777b243541abd3e83a60d5b8811540a494b65b1fbb69d3d40b63d',
        expectedSchema: 'brightness-profile/v1'
    },
    {
        artifactId: 'runtime_star_status',
        relPath: 'backend/src/data/starStatus.json',
        expectedLfSha256: '2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f',
        expectedSchema: null
    },
    {
        artifactId: 'runtime_khoi_map',
        relPath: 'backend/src/data/khoiMap.json',
        expectedLfSha256: '4f8aca679c2fb977a64dad35e64a348815a7f68918482a6ec0e14c0a6ead96e7',
        expectedSchema: null
    },
    {
        artifactId: 'runtime_viet_map',
        relPath: 'backend/src/data/vietMap.json',
        expectedLfSha256: 'f8a2727d255a3a5bb7a481bf698001819cd5660553adeba6ee351e3e4d4f0b26',
        expectedSchema: null
    }
]);

const MAX_ARTIFACT_BYTES = 2 * 1024 * 1024;

function readPinnedJson(spec) {
    const fullPath = path.join(REPO_ROOT, spec.relPath);
    const bytes = readFileSync(fullPath);
    if (bytes.length > MAX_ARTIFACT_BYTES) {
        throw new Error(`COMPARATIVE_SPEC_BYTE_LIMIT:${spec.artifactId}`);
    }
    const text = bytes.toString('utf8');
    const actualSha = lfSha256(text);
    if (actualSha !== spec.expectedLfSha256) {
        throw new Error(`COMPARATIVE_SPEC_HASH_MISMATCH:${spec.artifactId}`);
    }
    const parsed = JSON.parse(text);
    const actualSchema = parsed.schema ?? parsed.schemaVersion ?? null;
    if (spec.expectedSchema !== null && actualSchema !== spec.expectedSchema) {
        throw new Error(`COMPARATIVE_SPEC_SCHEMA_MISMATCH:${spec.artifactId}`);
    }
    return { parsed, lfSha256: actualSha };
}

function projectSpanAnchor(span) {
    return {
        sourceSystem: span.sourceSystem ?? null,
        witnessLabel: span.witnessLabel ?? null,
        path: span.path,
        startLine: span.startLine,
        endLine: span.endLine,
        fileLfSha256: span.fileLfSha256,
        spanLfSha256: span.spanLfSha256,
        verifiedMatch: Boolean(span.verifiedMatch)
    };
}

function projectSchoolProfileEntry(profileEntry) {
    if (!profileEntry || profileEntry.present !== true) {
        return {
            present: false,
            reason: profileEntry?.reason ?? 'NOT_DEFINED_IN_PACKET',
            profileStatus: 'ABSENT',
            evidenceRef: null,
            astV3Ext: null,
            exclusionAstV3Ext: null,
            requiredExtOps: [],
            histogramKey: null,
            exactMatchCount: null
        };
    }
    return {
        present: true,
        reason: null,
        profileStatus: profileEntry.profileStatus,
        evidenceRef: profileEntry.evidenceRef,
        astV3Ext: profileEntry.astV3Ext,
        exclusionAstV3Ext: profileEntry.exclusionAstV3Ext ?? null,
        requiredExtOps: [...(profileEntry.requiredExtOps ?? [])],
        histogramKey: profileEntry.histogramKey ?? null,
        exactMatchCount: profileEntry.exactMatchCount ?? null
    };
}

function projectAxes(rawDisputes) {
    return rawDisputes.comparativeAxes.map((ax) => ({
        axisNumber: ax.axisNumber,
        axisId: ax.axisId,
        title: ax.title,
        subtopicCount: ax.subtopics.length,
        subtopics: ax.subtopics.map((sub) => ({
            axisNumber: ax.axisNumber,
            axisId: ax.axisId,
            axisTitle: ax.title,
            topicId: sub.topicId,
            topic: sub.topic,
            consensusStatus: sub.consensusStatus,
            evidenceClassesPresent: [...sub.evidenceClassesPresent],
            schoolsCompared: Object.entries(sub.positionsBySchool).map(([schoolKey, pos]) => ({
                schoolKey,
                evidenceClass: pos.evidenceClass
            })),
            disputeIds: sub.disputedBetweenSchools.map((d) => d.disputeId),
            disputes: sub.disputedBetweenSchools.map((d) => ({
                disputeId: d.disputeId,
                parties: [...d.parties],
                evidenceClass: d.evidenceClass
            })),
            b3RepoRefs: [...sub.b3RepoRefs]
        }))
    }));
}

let cachedSpecs = null;

export function loadComparativeSpecs() {
    if (arguments.length > 0) throw new Error('COMPARATIVE_OVERRIDES_FORBIDDEN');
    if (cachedSpecs) return cachedSpecs;

    const loaded = Object.fromEntries(PINNED_SPEC_ARTIFACTS.map((spec) => [spec.artifactId, readPinnedJson(spec)]));
    const d1PinErr = profilePinProblem({ 'w2-iztro-juan2': loaded.brightness_w2_iztro_juan2_v1.parsed });
    if (d1PinErr !== null) {
        throw new Error(`COMPARATIVE_D1_PIN_PROBLEM:${d1PinErr}`);
    }
    const d3PinErr = profilePinsProblem();
    if (d3PinErr !== null) {
        throw new Error(`COMPARATIVE_D3_PIN_PROBLEM:${d3PinErr}`);
    }

    const rawDisputes = loaded.cross_school_disputes_v1.parsed;
    const rawAstSpecs = loaded.ast_v3_ext_executable_specs_v1.parsed;
    const rawPredSpecs = loaded.formation_predicate_specs_v2.parsed;

    const spanByCandidateId = new Map();
    for (const item of rawPredSpecs.priority1Unencoded26 ?? []) {
        spanByCandidateId.set(item.candidateId, (item.verifiedWitnessAnchors ?? []).map(projectSpanAnchor));
    }
    for (const item of rawPredSpecs.priority1W1Missing29 ?? []) {
        spanByCandidateId.set(item.candidateId, (item.verifiedW1Spans ?? []).map(projectSpanAnchor));
    }

    const axes = projectAxes(rawDisputes);
    const topicsById = Object.fromEntries(axes.flatMap((ax) => ax.subtopics.map((sub) => [sub.topicId, sub])));

    const domainDecisionCrosswalk = rawDisputes.b3DomainDecisionCrosswalk.map((row) => ({
        decisionId: row.id,
        state: row.state,
        evidenceClass: row.evidenceClass,
        b3RepoRefs: [...row.b3RepoRefs]
    }));

    const externalSchoolSwitches = rawDisputes.externalSchoolConfigCrosswalk.switches.map((sw) => ({
        switchKey: sw.switchKey,
        urlParamKey: sw.urlParamKey,
        externalDefault: sw.externalDefault,
        externalOptionCount: sw.externalOptions.length,
        b3HybridAlignment: sw.b3HybridAlignment,
        evidenceClasses: [...sw.evidenceClasses],
        b3RepoRefs: [...sw.b3RepoRefs]
    }));

    const disputedFormations = rawAstSpecs.disputedDualProfileSpecs24.map((entry) => ({
        candidateId: entry.candidateId,
        formationId: entry.formationId,
        researchSpecId: entry.researchSpecId,
        nameVi: entry.nameVi,
        classicalTitleZh: entry.classicalTitleZh ?? null,
        disposition: entry.disposition,
        epistemicTag: entry.epistemicTag,
        disputeClassification: entry.disputeClassification,
        hedgingRequired: Boolean(entry.hedgingRequired),
        disputeAxes: [...entry.disputeAxes],
        requiredNewOps: [...entry.requiredNewOps],
        d2DecisionQuestions: [...entry.d2DecisionQuestions],
        spanDigests: spanByCandidateId.get(entry.candidateId) ?? [],
        schoolProfiles: {
            W1_QUANSHU: projectSchoolProfileEntry(entry.schoolProfiles.W1_QUANSHU),
            T1_TAN_BIEN: projectSchoolProfileEntry(entry.schoolProfiles.T1_TAN_BIEN),
            TRUNG_CHAU: projectSchoolProfileEntry(entry.schoolProfiles.TRUNG_CHAU),
            MODERN_HEURISTIC_DO_NOT_ADOPT: projectSchoolProfileEntry(entry.schoolProfiles.MODERN_HEURISTIC_DO_NOT_ADOPT)
        },
        v3DraftDefinition: entry.v3ExecutableProbe.v3DraftDefinition
    }));

    const artifactDigests = PINNED_SPEC_ARTIFACTS.map((spec) => ({
        artifactId: spec.artifactId,
        relPath: spec.relPath,
        lfSha256: loaded[spec.artifactId].lfSha256
    }));

    // Verify khoiMap/vietMap parity against SUPPORTING_PLACEMENT_PROFILES.
    const khoiJson = loaded.runtime_khoi_map.parsed;
    const vietJson = loaded.runtime_viet_map.parsed;
    for (let i = 0; i < 10; i += 1) {
        if (khoiJson[String(i)] !== SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex.B3_RUNTIME_HYBRID.khoi[i]
            || vietJson[String(i)] !== SUPPORTING_PLACEMENT_PROFILES.khoiVietByStemIndex.B3_RUNTIME_HYBRID.viet[i]) {
            throw new Error('COMPARATIVE_KHOI_VIET_RUNTIME_PARITY_MISMATCH');
        }
    }

    const bundle = {
        schemaVersion: 'b3.cross-school-comparative-specs/1',
        specRevisionDigest: hashCanonical(artifactDigests),
        artifactDigests,
        governance: GOVERNANCE_LOCKS,
        schoolProfiles: SCHOOL_PROFILES,
        axes,
        topicsById,
        domainDecisionCrosswalk,
        externalSchoolSwitches,
        disputedFormations,
        brightnessTables: {
            w2IztroJuan2: loaded.brightness_w2_iztro_juan2_v1.parsed,
            wqcQingWs2: loaded.brightness_wqc_qing_ws2_v1.parsed,
            rtEngineConvention: loaded.brightness_rt_engine_convention_v1.parsed
        },
        runtimeStarStatus: loaded.runtime_star_status.parsed
    };

    cachedSpecs = finalizeOutput(bundle);
    return cachedSpecs;
}
