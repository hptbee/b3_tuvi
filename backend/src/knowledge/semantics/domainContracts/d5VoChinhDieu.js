// D5-VCD-BORROWING/v1 (option D5-B/v1-narrow). INERT: borrowing is ALWAYS held (D5_NOT_ADOPTED). Records carry no prose and no fertility
// statement. Opposite-palace geometry is navigation only. No module in backend/src imports this file. Pure (no fs/env/clock/network).
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { branchIndexRelations } from '../../../engine/palaceRelation.js';
import { getStarById, listCatalogStars } from '../../../engine/starCatalog.js';
import { COMBINED_AUTHORITY_MODE, DECISION_LANES, activeDecisions, decisionLanes, inspectAuthority } from './authority.js';
import { mainStarInventory } from './d8aScope.js';
import { INTERPRETATION_HOLD, PUBLICATION, v2ActiveStagedKeys } from './d245Contracts.js';
import { isPlainRecord, ownData, snapshotData } from '../plainSnapshot.js';
import { DK } from './contracts.js';

export const D5_MENH_STRUCT_V1_KEY = DK.D5_MENH_STRUCT_V1 ?? 'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1';
export const D5_MENH_STRUCT_SCHEMA = 'b3.d5-menh-structural-geometry/1';

function hasGenuineV2DecisionKey(authority, decisionKey) {
    let report = null;
    try { report = inspectAuthority(authority); } catch { report = null; }
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    try {
        const lanes = decisionLanes(authority);
        const active = activeDecisions(authority);
        return Boolean(lanes && active && active.has(decisionKey) && lanes[decisionKey] === DECISION_LANES.V2);
    } catch {
        return false;
    }
}

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };

/** Opposite palace = branch index + 6 mod 12 (PROJECT_CONVENTION navigation). */
export function oppositeBranch(b) {
    return Number.isInteger(b) && b >= 1 && b <= 12 ? ((b - 1 + 6) % 12) + 1 : null;
}

export const D5_SCOPES = deepFreeze({
    'D5-S1': { scopeId: 'D5-S1', palace: 'tu_tuc', status: 'RECOMMENDED_PENDING_OWNER_ADOPTION' },
    'D5-S1b': { scopeId: 'D5-S1b', palace: 'tu_tuc', status: 'WITHHELD', what: 'child counts of J2 605-631 applied to borrowed stars' },
    'D5-S2': { scopeId: 'D5-S2', palace: 'menh', status: 'WITHHELD' },
    'D5-S3': { scopeId: 'D5-S3', palace: 'all other palaces', status: 'WITHHELD' },
});
export function d5ScopeFor(functionId) {
    if (functionId === 'tu_tuc') return D5_SCOPES['D5-S1'];
    if (functionId === 'menh') return D5_SCOPES['D5-S2'];
    return typeof functionId === 'string' && functionId ? D5_SCOPES['D5-S3'] : null;
}

const MAIN_IDS = listCatalogStars().filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
// Catalog ids verified against starCatalog: no correction was needed. 刑 = thien_hinh, 耗 = dai_hao + tieu_hao, 忌 = hoa_ky (category tu_hoa).
export const R_SECTION_CANDIDATE_ROSTER = deepFreeze([...MAIN_IDS, 'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh',
    'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet', 'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky']);
export const ROSTER_STATUS = 'CANDIDATE_NEEDS_REVIEW';
const ROSTER = new Set(R_SECTION_CANDIDATE_ROSTER);
const STAR_CATEGORIES = ['chinh_tinh', 'phu_tinh', 'tu_hoa'];

const safeChartSnapshot = (chart) => {
    if (!isPlainRecord(chart)) return null;
    const snap = snapshotData(chart, { nodes: 16384, depth: 12, keys: 512, string: 4096, allowUndefined: true });
    return snap.ok && isPlainRecord(snap.value) ? snap.value : null;
};
const safeCapabilityOpt = (opts) => {
    if (!isPlainRecord(opts)) return null;
    const d = ownData(opts, 'capability');
    return d.found ? (d.data ? (d.value ?? null) : null) : null;
};

const safePalacesOf = (normalized) => (Array.isArray(normalized?.palaces) ? normalized.palaces.filter((p) => p && typeof p === 'object') : []);
const safeStarsOf = (palace) => (Array.isArray(palace?.stars) ? palace.stars.filter((s) => s && typeof s === 'object' && typeof s.starId === 'string') : []);
const isChartStructureSafe = (normalized) => Array.isArray(normalized?.palaces)
    && normalized.palaces.every((p) => p && typeof p === 'object' && (p.stars === undefined || Array.isArray(p.stars)));
const palaceOf = (normalized, functionId) => safePalacesOf(normalized).filter((p) => p.functionId === functionId);
/** true when every star of the palace is a catalog star whose given category is present and equals the catalog's. */
const starsValid = (palace) => Array.isArray(palace?.stars) && palace.stars.every((s) => {
    if (!s || typeof s !== 'object' || typeof s.starId !== 'string') return false;
    const c = getStarById(s.starId);
    return !!c && typeof s.category === 'string' && s.category === c.category;
});

/**
 * D5-S1 trigger. R-LITERAL is 'no star of any class the engine profile places'. Whether the engine's Tuần/Triệt markers (category 'marker') count is not
 * stated by the source; it is an open reading (review MEDIUM, owner question), so a Tử Tức holding only a marker is UNRESOLVED
 * (D5_MARKER_READING_OPEN), never MATCH (markerReading:'OPEN'). Any other star of the engine profile, 紅鸞 and 天刑 included,
 * makes R-LITERAL occupied.
 */
export function d5S1Trigger(normalized, opts = {}) {
    const safeChart = safeChartSnapshot(normalized);
    const capability = safeCapabilityOpt(opts);
    const d5Adopted = v2ActiveStagedKeys(capability).has(DK.D5_1A);
    const rosterStatus = d5Adopted ? 'ADOPTED_D5_1A' : ROSTER_STATUS;
    const unresolved = (reason, extra = {}) => deepFreeze({ trigger: 'UNRESOLVED', reason, readings: null, tuTucBranch: null, oppositeBranch: null, rosterStatus, markerReading: 'OPEN', ...extra });
    const found = palaceOf(safeChart, 'tu_tuc');
    if (!isChartStructureSafe(safeChart) || found.length !== 1 || !Number.isInteger(found[0].branchId) || found[0].branchId < 1 || found[0].branchId > 12 || !mainStarInventory(safeChart).complete || !starsValid(found[0])) {
        return unresolved('INSUFFICIENT_FACTS');
    }
    const stars = found[0].stars;
    const main = stars.some((s) => s.category === 'chinh_tinh');
    const literal = stars.some((s) => STAR_CATEGORIES.includes(s.category));
    const section = stars.some((s) => ROSTER.has(s.starId));
    const marker = stars.some((s) => s.category === 'marker') || Boolean(found[0]?.isTuan || found[0]?.isTriet);
    const readings = {
        R_MAIN: main ? 'OCCUPIED' : 'EMPTY',
        R_SECTION: section ? 'OCCUPIED' : d5Adopted ? 'EMPTY' : 'EMPTY_UNDER_CANDIDATE_ROSTER',
        R_LITERAL: literal ? 'OCCUPIED' : marker ? 'MARKER_ONLY_OPEN' : 'EMPTY',
    };
    let trigger, reason;
    if (d5Adopted) {
        if (main) { trigger = 'NO_MATCH'; reason = 'MAIN_STAR_PRESENT'; }
        else if (section) { trigger = 'NO_MATCH'; reason = 'R_SECTION_OCCUPIED'; }
        else if (marker) { trigger = 'UNRESOLVED'; reason = 'D5_MARKER_READING_OPEN'; }
        else { trigger = 'MATCH'; reason = null; }
    } else if (!literal && marker) {
        trigger = 'UNRESOLVED'; reason = 'D5_MARKER_READING_OPEN';
    } else if (!literal) {
        trigger = 'MATCH'; reason = null;
    } else if (main) {
        trigger = 'NO_MATCH'; reason = 'MAIN_STAR_PRESENT';
    } else {
        trigger = 'UNRESOLVED'; reason = 'D5_TRIGGER_READING_DISAGREES';
    }
    return deepFreeze({ trigger, reason, readings, tuTucBranch: found[0].branchId, oppositeBranch: oppositeBranch(found[0].branchId), rosterStatus, markerReading: 'OPEN' });
}

const REQUIRED_EVIDENCE = ['REVIEWED_R_SECTION_ROSTER', 'SCHOOL_BINDING_FOR_BORROWING_UNIT', 'INDEPENDENT_COLLATION_OF_J2_602_OR_OWNER_ACCEPTANCE', 'ENGINE_CAST_TRIGGER_FIXTURES'];

/** Fail-closed unless MDC-D5/1#D5-1A is active in AUTHORITY_V2 of a genuine capability (null/simulated/forged always stay held). */
export function d5BorrowingEvidence(normalized, opts = {}) {
    const safeChart = safeChartSnapshot(normalized);
    const capability = safeCapabilityOpt(opts);
    const d5Adopted = v2ActiveStagedKeys(capability).has(DK.D5_1A);
    const trigger = d5S1Trigger(safeChart, { capability });
    const opp = trigger.oppositeBranch;
    const matchingOpp = opp === null ? [] : safePalacesOf(safeChart).filter((p) => p.branchId === opp);
    const oppPalace = matchingOpp.length === 1 ? matchingOpp[0] : null;
    const oppFunctionId = oppPalace && typeof oppPalace.functionId === 'string' ? oppPalace.functionId : null;
    const oppHasTuanTriet = hasTuanTrietMarker(oppPalace);
    const oppValid = Boolean(oppFunctionId && starsValid(oppPalace));
    // Context only when the trigger MATCHes and the opposite palace has unique branch + valid catalog stars.
    // Under adopted D5-1A, opposite-palace Tuần/Triệt holds UNRESOLVED_D5 with empty context (parity with evaluateSharedVcdD51A).
    // Markers (Tuần/Triệt) are not stars and are not cited. Stars keep their OWN palace identity.
    const context = trigger.trigger === 'MATCH' && oppValid && !(d5Adopted && oppHasTuanTriet)
        ? safeStarsOf(oppPalace).filter((s) => s.category !== 'marker').map((s) => ({ starId: s.starId, category: s.category, palaceFunctionId: oppFunctionId, citation: 'J2:602', role: 'BORROWING_CONTEXT' }))
        : [];
    if (!d5Adopted) {
        return deepFreeze({
            status: 'UNRESOLVED_D5', borrowedUnitIds: [], borrowedMainStarIds: [], holds: ['D5_NOT_ADOPTED', 'D5_S1_REQUIRED_EVIDENCE_MISSING'], requiredEvidence: REQUIRED_EVIDENCE,
            publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, geometry: 'NAVIGATION_ONLY',
            prospective: { scope: 'D5-S1', trigger, oppositeBranch: opp, oppositeFunctionId: oppFunctionId, oppositeHasTuanTriet: oppHasTuanTriet, context, childCount: null, countRule: 'D5-S1b WITHHELD',
                brightnessAtEmptyBranch: 'NOT_EVALUATED', tuanTrietEffect: 'NONE_ADOPTED', clauseScope: '主有幾子 only' },
        });
    }
    const status = trigger.trigger === 'MATCH'
        ? (oppHasTuanTriet || !oppValid ? 'UNRESOLVED_D5' : 'BORROWING_CONTEXT_ONLY')
        : trigger.trigger === 'NO_MATCH' ? 'NOT_APPLICABLE' : 'UNRESOLVED_D5';
    const holds = trigger.trigger === 'MATCH' && oppHasTuanTriet ? ['D5_MARKER_READING_OPEN'] : [];
    return deepFreeze({
        status, borrowedUnitIds: [], borrowedMainStarIds: [], borrowedStarsMutateOccupancy: false, oppositeStemBorrowed: false,
        sourceAuthentication: 'UNRESOLVED', expertVerified: false, sourceBasis: 'J2:602_SECONDARY_TRANSCRIPTION_BOUNDED',
        holds, requiredEvidence: REQUIRED_EVIDENCE, publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, geometry: 'NAVIGATION_ONLY',
        prospective: { scope: 'D5-S1', trigger, oppositeBranch: opp, oppositeFunctionId: oppFunctionId, oppositeHasTuanTriet: oppHasTuanTriet, context, childCount: null, countRule: 'D5-S1b WITHHELD',
            brightnessAtEmptyBranch: 'NOT_EVALUATED', tuanTrietEffect: 'NONE_ADOPTED', clauseScope: '主有幾子 only' },
    });
}

/** Any palace other than tu_tuc: WITHHELD (D5-S2 for menh, D5-S3 otherwise). */
export function d5PalaceEvidence(normalized, functionId) {
    if (functionId === 'tu_tuc') return deepFreeze({ scope: 'D5-S1', status: 'REFUSED', reason: 'USE_d5BorrowingEvidence', borrowedUnitIds: [], borrowedMainStarIds: [], geometry: 'NAVIGATION_ONLY' });
    const safeChart = safeChartSnapshot(normalized);
    const scope = d5ScopeFor(functionId);
    const found = palaceOf(safeChart, functionId);
    const known = !!scope && isChartStructureSafe(safeChart) && found.length === 1 && mainStarInventory(safeChart).complete && starsValid(found[0]);
    const vcd = known ? !found[0].stars.some((s) => s.category === 'chinh_tinh') : null;
    return deepFreeze({ scope: scope?.scopeId ?? null, status: 'WITHHELD', vcd, result: vcd ? 'UNRESOLVED_D5' : null, borrowedUnitIds: [], borrowedMainStarIds: [],
        geometry: 'NAVIGATION_ONLY', publication: PUBLICATION, interpretation: INTERPRETATION_HOLD, holds: ['D5_NOT_ADOPTED'] });
}

export const SHARED_VCD_D5_1A_SCHEMA = 'b3.shared-vcd-d5-1a/1';
export const R_SECTION_ROSTER_31 = R_SECTION_CANDIDATE_ROSTER;
const NON_TU_TUC_FUNCTIONS = Object.freeze(PALACE_FUNCTION_ORDER.filter((fn) => fn !== 'tu_tuc'));
const FOUR_SCHOOL_IDS = Object.freeze(['b3_d5_contract', 'nam_phai_quanshu', 'vn_tam_hop', 'trung_chau']);

/**
 * Pure reference metadata for the dual `Tam Không` school definitions tracked under P6E-T004 `A-30`
 * (note: `A-30` in `docs/tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md:75` tracks the brightness-scale dispute;
 * this constant isolates the separate `combo_63` / `menh_vcd_tam_khong` `Tam Không` identity split).
 * Keeps `D5-S2` universal borrowing strictly `WITHHELD` and fail-closed with zero winner/netting.
 */
export const D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS = deepFreeze({
    trackingId: 'A-30',
    formationRef: 'combo_63',
    scope: 'D5-S2',
    auditDisambiguation: 'P6E-T004 A-30 tracks dual Tam Không definitions (separate from brightness-scale A-30 in docs/tuvi/INTERPRETATION_DOMAIN_AUDIT_V3.md:75).',
    status: 'UNRESOLVED_IDENTITY',
    d5S2BorrowingStatus: 'WITHHELD',
    universalBorrowingAllowed: false,
    winner: null,
    netting: false,
    publication: PUBLICATION,
    interpretation: INTERPRETATION_HOLD,
    sourceAuthentication: 'UNRESOLVED',
    expertVerified: false,
    rights: 'UNRESOLVED',
    sets: {
        setA_tuan_triet_dia_khong: {
            id: 'tamKhongSetA_tuan_triet_dia_khong',
            members: ['tuan', 'triet', 'dia_khong'],
            emptyStarIdentity: 'hour_placed_dia_khong (Quanshu 天空)',
            status: 'UNRESOLVED_IDENTITY',
            locators: [
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:77-78',
                'docs/knowledge/research/full-knowledge-audit/FORMATION_AUDIT.md:268-271',
                'docs/knowledge/research/knowledge-wave-2/FORMATION_FORMULA_DISCREPANCIES.md:481-487',
                'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json:2087-2096',
            ],
            sexagenary518400Partition: {
                source: 'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
                totalInTptc: 12544,
                zeroInMenh: 5220,
                exactOneInMenh: 5316,
                exactTwoInMenh: 1804,
                allThreeInMenh: 204,
                atLeastOneInMenh: 7324,
            },
        },
        setB_tuan_triet_thien_khong: {
            id: 'tamKhongSetB_tuan_triet_thien_khong',
            members: ['tuan', 'triet', 'thien_khong'],
            emptyStarIdentity: 'year_placed_thien_khong (Địa Không excluded)',
            status: 'UNRESOLVED_IDENTITY',
            locators: [
                'docs/knowledge/research/sprint-9c/passages/menh-vcd-dac-tam-khong.txt:1',
                'backend/src/data/formulaV1.mjs:1291-1308',
                'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json:2087-2096',
            ],
            sexagenary518400Partition: {
                source: 'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json',
                totalInTptc: 11880,
                zeroInMenh: 4416,
                exactOneInMenh: 5520,
                exactTwoInMenh: 1896,
                allThreeInMenh: 48,
                atLeastOneInMenh: 7464,
            },
        },
    },
});

/**
 * Pure four-school Vô Chính Diệu source-locator registry grounded strictly in existing repository research
 * and contracts. Non-merging (`winner: null`, `netting: false`); `D5-S2` universal borrowing remains `WITHHELD`.
 */
export const D5_FOUR_SCHOOL_VCD_LOCATORS = deepFreeze({
    schoolsOrder: [...FOUR_SCHOOL_IDS],
    nonMerging: true,
    winner: null,
    netting: false,
    d5S2BorrowingStatus: 'WITHHELD',
    universalBorrowingAllowed: false,
    publication: PUBLICATION,
    interpretation: INTERPRETATION_HOLD,
    schools: {
        b3_d5_contract: {
            schoolId: 'b3_d5_contract',
            contractId: 'D5-VCD-BORROWING/v1',
            d5S1Status: 'RECOMMENDED_PENDING_OWNER_ADOPTION',
            d5S1bStatus: 'WITHHELD',
            d5S2Status: 'WITHHELD',
            d5S3Status: 'WITHHELD',
            universalBorrowingAllowed: false,
            locators: [
                'docs/planning/D5_VO_CHINH_DIEU_CONTRACT.md',
                'backend/src/knowledge/semantics/domainContracts/d5VoChinhDieu.js',
                'docs/engineering/research-wave26/trung-chau-60-and-vcd-d5/CARBON_HIGH_D5_DECISION_PACKAGE.md',
            ],
            sourceAuthentication: 'UNRESOLVED',
            expertVerified: false,
            rights: 'UNRESOLVED',
        },
        nam_phai_quanshu: {
            schoolId: 'nam_phai_quanshu',
            borrowingStance: 'TU_TUC_CLAUSE_ONLY_MENH_INTERNALLY_SPLIT_OTHER_TEN_SILENT',
            d5S2BorrowingStatus: 'WITHHELD',
            universalBorrowingAllowed: false,
            locators: [
                'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:602',
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt:19',
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt:15',
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt:29',
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:77-78',
            ],
            sourceAuthentication: 'UNRESOLVED',
            expertVerified: false,
            rights: 'UNRESOLVED',
        },
        vn_tam_hop: {
            schoolId: 'vn_tam_hop',
            borrowingStance: 'RESCUE_AND_ILLUMINATION_DISTINGUISHED_FROM_OCCUPANCY_DISPUTED',
            d5S2BorrowingStatus: 'WITHHELD',
            universalBorrowingAllowed: false,
            locators: [
                'docs/knowledge/passages/menh-vo-chinh-dieu/span.txt:1',
                'docs/knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md:56-57',
                'docs/knowledge/research/knowledge-wave-2/INTERPRETATION_METHOD_COMPARISON.md:60',
                'docs/knowledge/research/sprint-9c/passages/menh-vcd-dac-tam-khong.txt:1',
                'backend/src/data/formulaV1.mjs:1291-1308',
            ],
            sourceAuthentication: 'UNRESOLVED',
            expertVerified: false,
            rights: 'UNRESOLVED',
        },
        trung_chau: {
            schoolId: 'trung_chau',
            borrowingStance: 'UNIVERSAL_OPPOSITE_BORROWING_COMPARATOR_ONLY_ISOLATED',
            subSchools: ['luc_ban_trieu', 'vuong_dinh_chi'],
            d5S2BorrowingStatus: 'WITHHELD',
            universalBorrowingAllowed: false,
            locators: [
                'docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json',
                'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json:2111-2122',
                'docs/engineering/classical-source-research/cross-school-comparative-v1/cross-school-disputes.json',
            ],
            sourceAuthentication: 'UNRESOLVED',
            expertVerified: false,
            rights: 'UNRESOLVED',
        },
    },
});

const hasTuanTrietMarker = (palace) => Boolean(
    palace?.isTuan
    || palace?.isTriet
    || safeStarsOf(palace).some((s) => s.category === 'marker' || s.starId === 'tuan' || s.starId === 'triet'),
);

const stemOfPalace = (palace) => (typeof palace?.can === 'string' && palace.can.length > 0
    ? palace.can
    : (typeof palace?.stem === 'string' && palace.stem.length > 0 ? palace.stem : null));

function buildNonTuTucScopes(chart) {
    const out = {};
    for (const fn of NON_TU_TUC_FUNCTIONS) {
        const ev = d5PalaceEvidence(chart, fn);
        out[fn] = {
            functionId: fn,
            scopeId: ev.scope,
            status: 'WITHHELD',
            reason: 'OUT_OF_D5_1A_SCOPE',
            vcd: ev.vcd,
            result: ev.result,
            borrowedUnitIds: [],
            borrowedMainStarIds: [],
            borrowedStarsMutateOccupancy: false,
            publication: PUBLICATION,
        };
    }
    return out;
}

/**
 * Shared MDC-D5/1#D5-1A Vô Chính Diệu structural evaluator (Phase F).
 * - Fail-closed (`status: 'UNRESOLVED_AUTHORITY'`) when authority is null, missing, forged, simulated, or lacks MDC-D5/1#D5-1A.
 * - Narrow scope: ONLY `tu_tuc` (`D5-S1`); `D5-S1b`, `D5-S2` (`menh`), and `D5-S3` (all other 10 palaces) stay strictly WITHHELD / OUT_OF_D5_1A_SCOPE.
 * - Never mutates caller chart occupancy (`borrowedStarsMutateOccupancy: false`), preserves opposite-palace brightness (never recomputed at target),
 *   preserves local supporting stars, preserves stem non-borrowing (`oppositeStemBorrowed: false`), holds UNRESOLVED (`TUAN_TRIET_UNCERTAINTY`)
 *   when Tuần/Triệt sits on target OR opposite palace, emits zero child-count predictions, and emits zero fabricated VCD prose.
 */
export function evaluateSharedVcdD51A(chart, authority = null) {
    const safeChart = safeChartSnapshot(chart);
    const d5Adopted = v2ActiveStagedKeys(authority).has(DK.D5_1A);
    const nonTuTucScopes = buildNonTuTucScopes(safeChart);
    const d5S1bChildCountScope = {
        scopeId: 'D5-S1b',
        palace: 'tu_tuc',
        status: 'WITHHELD',
        reason: 'OUT_OF_D5_1A_SCOPE',
        childCountPrediction: null,
        countRule: 'D5-S1b WITHHELD',
    };
    const invariants = {
        borrowedStarsMutateOccupancy: false,
        oppositeStemBorrowed: false,
        brightnessAtEmptyBranch: 'NOT_EVALUATED',
        oppositeBrightnessPreserved: true,
        localSupportingStarsPreserved: true,
        childCountPredictionAllowed: false,
        fabricatedProseAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
    };
    const schoolComparison = {
        nonMerging: true,
        winner: null,
        netting: false,
        schools: [...FOUR_SCHOOL_IDS],
    };

    if (!d5Adopted) {
        return deepFreeze({
            schema: SHARED_VCD_D5_1A_SCHEMA,
            contract: 'MDC-D5/1',
            decisionKey: DK.D5_1A,
            authorityActive: false,
            status: 'UNRESOLVED_AUTHORITY',
            reason: 'D5_1A_AUTHORITY_NOT_ACTIVE',
            holds: ['D5_NOT_ADOPTED', 'D5_1A_AUTHORITY_REQUIRED'],
            scope: 'D5-S1',
            targetFunctionId: 'tu_tuc',
            roster: {
                status: ROSTER_STATUS,
                count: R_SECTION_CANDIDATE_ROSTER.length,
                starIds: [...R_SECTION_CANDIDATE_ROSTER],
            },
            borrowingContextAvailable: false,
            tuTucEvaluation: null,
            borrowedContext: [],
            borrowedUnitIds: [],
            borrowedMainStarIds: [],
            nonTuTucScopes,
            d5S1bChildCountScope,
            schoolComparison,
            invariants,
            sourceAuthentication: 'UNRESOLVED',
            expertVerified: false,
            rights: 'UNRESOLVED',
            sourceBasis: 'J2:602_SECONDARY_TRANSCRIPTION_BOUNDED',
            proseAllowed: false,
            interpretation: null,
            publication: PUBLICATION,
        });
    }

    const trigger = d5S1Trigger(safeChart, { capability: authority });
    const baseEvidence = d5BorrowingEvidence(safeChart, { capability: authority });
    const rawPalaces = safePalacesOf(safeChart);
    const foundTuTuc = palaceOf(safeChart, 'tu_tuc');
    const tuTuc = foundTuTuc.length === 1 ? foundTuTuc[0] : null;
    const oppBranch = trigger.oppositeBranch;
    const matchingOpp = oppBranch !== null ? rawPalaces.filter((p) => p.branchId === oppBranch) : [];
    const duplicateOppBranch = matchingOpp.length > 1;
    const oppPalace = matchingOpp.length === 1 ? matchingOpp[0] : null;
    const oppStarsValid = Boolean(oppPalace && starsValid(oppPalace));
    const tuTucStars = safeStarsOf(tuTuc);
    const oppStars = safeStarsOf(oppPalace);

    const targetHasTuanTriet = hasTuanTrietMarker(tuTuc);
    const oppositeHasTuanTriet = hasTuanTrietMarker(oppPalace);
    const markerReasons = [];
    if (targetHasTuanTriet) markerReasons.push('TARGET_TUAN_TRIET_OPEN');
    if (oppositeHasTuanTriet) markerReasons.push('OPPOSITE_TUAN_TRIET_OPEN');

    const localSupportingStars = tuTucStars
        .filter((s) => s.category === 'phu_tinh' || s.category === 'tu_hoa')
        .map((s) => ({
            starId: s.starId,
            category: s.category,
            brightness: s.brightness ?? null,
            hosted: true,
        }));
    const targetMajorStars = tuTucStars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
    const rSectionStarsPresent = tuTucStars.filter((s) => ROSTER.has(s.starId)).map((s) => s.starId);

    let status;
    let reason;
    let borrowedContext = [];
    if (trigger.trigger === 'UNRESOLVED' && trigger.reason === 'D5_MARKER_READING_OPEN') {
        status = 'UNRESOLVED';
        reason = 'TUAN_TRIET_UNCERTAINTY';
    } else if (duplicateOppBranch) {
        status = 'UNRESOLVED';
        reason = 'DUPLICATE_OPPOSITE_BRANCH';
    } else if (trigger.trigger === 'MATCH' && (targetHasTuanTriet || oppositeHasTuanTriet)) {
        status = 'UNRESOLVED';
        reason = 'TUAN_TRIET_UNCERTAINTY';
    } else if (trigger.trigger === 'MATCH' && (!oppPalace || typeof oppPalace.functionId !== 'string')) {
        status = 'UNRESOLVED';
        reason = 'INSUFFICIENT_FACTS';
    } else if (trigger.trigger === 'MATCH' && !oppStarsValid) {
        status = 'UNRESOLVED';
        reason = 'OPPOSITE_STARS_INVALID';
    } else if (trigger.trigger === 'MATCH') {
        status = 'BORROWING_CONTEXT_ONLY';
        reason = null;
        borrowedContext = oppStars
            .filter((s) => s.category !== 'marker' && s.starId !== 'tuan' && s.starId !== 'triet')
            .map((s) => ({
                starId: s.starId,
                category: s.category,
                sourcePalaceFunctionId: oppPalace.functionId,
                sourceBranchId: oppPalace.branchId,
                oppositeBrightness: s.brightness ?? null,
                oppositeBrightnessStatus: s.brightnessStatus ?? null,
                brightnessPreservedFromOpposite: true,
                brightnessAtTargetBranch: 'NOT_EVALUATED',
                mutatesTargetOccupancy: false,
                stemBorrowed: false,
                citation: 'J2:602',
                role: 'BORROWING_CONTEXT',
            }));
    } else if (trigger.trigger === 'NO_MATCH') {
        status = 'NOT_APPLICABLE';
        reason = trigger.reason;
    } else {
        status = 'UNRESOLVED';
        reason = trigger.reason ?? 'INSUFFICIENT_FACTS';
    }

    const tuTucEvaluation = {
        scopeId: 'D5-S1',
        functionId: 'tu_tuc',
        branchId: trigger.tuTucBranch,
        branchName: tuTuc?.branchName ?? null,
        targetStem: stemOfPalace(tuTuc),
        isVcd: trigger.readings ? trigger.readings.R_MAIN === 'EMPTY' : null,
        rSectionEmpty: trigger.readings ? trigger.readings.R_SECTION === 'EMPTY' : null,
        readings: trigger.readings ? { ...trigger.readings } : null,
        trigger: trigger.trigger,
        triggerReason: trigger.reason,
        targetMajorStars,
        rSectionStarsPresent,
        localSupportingStars,
        targetTuan: Boolean(tuTuc?.isTuan || tuTucStars.some((s) => s.starId === 'tuan')),
        targetTriet: Boolean(tuTuc?.isTriet || tuTucStars.some((s) => s.starId === 'triet')),
        targetHasTuanTriet,
        oppositePalace: oppPalace ? {
            functionId: oppPalace.functionId ?? null,
            branchId: oppPalace.branchId ?? null,
            branchName: oppPalace.branchName ?? null,
            stem: stemOfPalace(oppPalace),
            stemBorrowed: false,
            tuan: Boolean(oppPalace.isTuan || oppStars.some((s) => s.starId === 'tuan')),
            triet: Boolean(oppPalace.isTriet || oppStars.some((s) => s.starId === 'triet')),
            hasTuanTriet: oppositeHasTuanTriet,
        } : null,
        markerReasons,
        d5MarkerReading: 'OPEN',
        tuanTrietEffect: baseEvidence.prospective.tuanTrietEffect,
        clauseScope: baseEvidence.prospective.clauseScope,
        childCountPrediction: null,
        countRule: baseEvidence.prospective.countRule,
        brightnessAtEmptyBranch: baseEvidence.prospective.brightnessAtEmptyBranch,
        oppositeStemBorrowed: false,
        borrowedStarsMutateOccupancy: false,
    };

    return deepFreeze({
        schema: SHARED_VCD_D5_1A_SCHEMA,
        contract: 'MDC-D5/1',
        decisionKey: DK.D5_1A,
        authorityActive: true,
        status,
        reason,
        holds: status === 'UNRESOLVED' && reason === 'TUAN_TRIET_UNCERTAINTY' ? ['D5_MARKER_READING_OPEN'] : [],
        scope: 'D5-S1',
        targetFunctionId: 'tu_tuc',
        roster: {
            status: 'ADOPTED_D5_1A',
            count: R_SECTION_CANDIDATE_ROSTER.length,
            starIds: [...R_SECTION_CANDIDATE_ROSTER],
        },
        borrowingContextAvailable: status === 'BORROWING_CONTEXT_ONLY',
        tuTucEvaluation,
        borrowedContext,
        borrowedUnitIds: [],
        borrowedMainStarIds: [],
        nonTuTucScopes,
        d5S1bChildCountScope,
        schoolComparison,
        invariants,
        sourceAuthentication: baseEvidence.sourceAuthentication,
        expertVerified: baseEvidence.expertVerified,
        rights: 'UNRESOLVED',
        sourceBasis: baseEvidence.sourceBasis,
        proseAllowed: false,
        interpretation: null,
        publication: PUBLICATION,
    });
}

/**
 * Strictly INERT zero-borrowing Mệnh Vô Chính Diệu structural geometry evaluator (`D5-S2`, `MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1`).
 * - Fail-closed (`status: 'UNRESOLVED_AUTHORITY'`) when `authority` is null, simulated, or lacks `MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1`.
 * - Enforces zero borrowing (`borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`,
 *   `brightnessAtEmptyBranch: 'NOT_EVALUATED'`, `proseAllowed: false`, zero Thiên Di stars in Mệnh `occupies[]`).
 * - Returns `NOT_APPLIED` for non-VCD Mệnh; returns `UNRESOLVED` (`TUAN_TRIET_UNCERTAINTY`) when Tuần/Triệt sits on Mệnh or Thiên Di.
 */
function safeAuthorityArg(authorityOrOpts) {
    if (!isPlainRecord(authorityOrOpts)) return null;
    const d = ownData(authorityOrOpts, 'authority');
    if (d.found) return d.data ? (d.value ?? null) : null;
    return authorityOrOpts;
}

export function evaluateD5MenhStructuralGeometry(chart, authorityOrOpts = null) {
    const authority = safeAuthorityArg(authorityOrOpts);
    const authorityActive = hasGenuineV2DecisionKey(authority, D5_MENH_STRUCT_V1_KEY);
    const safeChart = safeChartSnapshot(chart);

    const menhMatches = palaceOf(safeChart, 'menh');
    const diMatches = palaceOf(safeChart, 'thien_di');
    const menhPalace = menhMatches.length === 1 ? menhMatches[0] : null;
    const thienDiPalace = diMatches.length === 1 ? diMatches[0] : null;
    const menhStars = safeStarsOf(menhPalace);
    const thienDiStars = safeStarsOf(thienDiPalace);
    const occupies = menhStars.map((s) => ({
        starId: s.starId,
        category: s.category ?? null,
        brightness: s.brightness ?? null,
        borrowed: false,
    }));

    const baseInvariants = {
        borrowedStarsMutateOccupancy: false,
        oppositeStemBorrowed: false,
        brightnessAtEmptyBranch: 'NOT_EVALUATED',
        oppositeBrightnessPreserved: true,
        localSupportingStarsPreserved: true,
        proseAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
    };
    const schoolComparison = {
        nonMerging: true,
        winner: null,
        netting: false,
        schools: [...FOUR_SCHOOL_IDS],
    };

    if (!authorityActive) {
        return deepFreeze({
            schema: D5_MENH_STRUCT_SCHEMA,
            contract: 'MDC-D5-MENH-STRUCT/1',
            decisionKey: D5_MENH_STRUCT_V1_KEY,
            authorityActive: false,
            scope: 'D5-S2',
            targetFunctionId: 'menh',
            status: 'UNRESOLVED_AUTHORITY',
            reason: 'D5_MENH_STRUCT_AUTHORITY_NOT_ACTIVE',
            holds: ['D5_NOT_ADOPTED', 'D5_MENH_STRUCT_AUTHORITY_REQUIRED'],
            borrowingStatus: 'WITHHELD_D5_S2',
            isVcd: null,
            occupies,
            borrowedStarIds: [],
            borrowedUnitIds: [],
            tamHopPalaces: [],
            tamPhuongPalaces: [],
            oppositePalace: null,
            ...baseInvariants,
            schoolComparison,
            interpretation: null,
            publication: PUBLICATION,
        });
    }

    return computeD5MenhStructuralGeometryCore(safeChart, { authorityActive: true, inert: false });
}

/**
 * Strictly INERT structural geometry inspector (`authorityActive: false`, `inert: true`, `publication: 'WITHHELD'`, `proseAllowed: false`)
 * exercising `NOT_APPLIED` / `TUAN_TRIET_UNCERTAINTY` / `ZERO_BORROWING_GEOMETRY_ONLY` without bypassing `evaluateD5MenhStructuralGeometry`.
 */
export function inspectD5MenhStructuralGeometryInert(chart) {
    return computeD5MenhStructuralGeometryCore(safeChartSnapshot(chart), { authorityActive: false, inert: true });
}

function computeD5MenhStructuralGeometryCore(chart, { authorityActive, inert }) {
    const menhMatches = palaceOf(chart, 'menh');
    const diMatches = palaceOf(chart, 'thien_di');
    const menhPalace = menhMatches.length === 1 ? menhMatches[0] : null;
    const thienDiPalace = diMatches.length === 1 ? diMatches[0] : null;
    const menhStars = safeStarsOf(menhPalace);
    const thienDiStars = safeStarsOf(thienDiPalace);
    const occupies = menhStars.map((s) => ({
        starId: s.starId,
        category: s.category ?? null,
        brightness: s.brightness ?? null,
        borrowed: false,
    }));
    const baseInvariants = {
        borrowedStarsMutateOccupancy: false,
        oppositeStemBorrowed: false,
        brightnessAtEmptyBranch: 'NOT_EVALUATED',
        oppositeBrightnessPreserved: true,
        localSupportingStarsPreserved: true,
        proseAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
    };
    const schoolComparison = {
        nonMerging: true,
        winner: null,
        netting: false,
        schools: [...FOUR_SCHOOL_IDS],
    };
    const baseEnvelope = {
        schema: D5_MENH_STRUCT_SCHEMA,
        contract: 'MDC-D5-MENH-STRUCT/1',
        decisionKey: D5_MENH_STRUCT_V1_KEY,
        authorityActive: Boolean(authorityActive),
        inert: Boolean(inert),
        scope: 'D5-S2',
        targetFunctionId: 'menh',
        borrowedStarIds: [],
        borrowedUnitIds: [],
        ...baseInvariants,
        schoolComparison,
        interpretation: null,
        publication: PUBLICATION,
    };

    const structureOk = isChartStructureSafe(chart)
        && menhMatches.length === 1
        && diMatches.length === 1
        && mainStarInventory(chart).complete
        && starsValid(menhPalace)
        && starsValid(thienDiPalace);

    if (!structureOk) {
        return deepFreeze({
            ...baseEnvelope,
            status: 'INVALID_CHART',
            reason: 'INVALID_OR_INCOMPLETE_MENH_THIEN_DI_CHART',
            holds: ['CHART_STRUCTURE_INVALID'],
            borrowingStatus: 'WITHHELD_D5_S2',
            isVcd: null,
            occupies,
            tamHopPalaces: [],
            tamPhuongPalaces: [],
            oppositePalace: null,
        });
    }

    const menhBranchValid = Number.isInteger(menhPalace.branchId) && menhPalace.branchId >= 1 && menhPalace.branchId <= 12;
    const diBranchValid = Number.isInteger(thienDiPalace.branchId) && thienDiPalace.branchId >= 1 && thienDiPalace.branchId <= 12;
    if (!menhBranchValid || !diBranchValid || thienDiPalace.branchId !== oppositeBranch(menhPalace.branchId)) {
        return deepFreeze({
            ...baseEnvelope,
            status: 'NOT_EVALUABLE',
            reason: 'INVALID_OPPOSITE_PALACE_GEOMETRY',
            holds: ['INVALID_OPPOSITE_PALACE_GEOMETRY'],
            borrowingStatus: 'WITHHELD_D5_S2',
            isVcd: null,
            occupies,
            tamHopPalaces: [],
            tamPhuongPalaces: [],
            oppositePalace: null,
        });
    }

    const menhMajorStars = menhStars.filter((s) => s.category === 'chinh_tinh');
    const isVcd = menhMajorStars.length === 0;
    const rel = Number.isInteger(menhPalace.branchId) ? branchIndexRelations(menhPalace.branchId) : null;
    const palacesByBranch = new Map(safePalacesOf(chart).map((p) => [p.branchId, p]));
    const tamHopPalaces = rel ? rel.tamHop.map((b) => palacesByBranch.get(b)?.functionId ?? null).filter(Boolean) : [];
    const tamPhuongPalaces = rel ? [...new Set(['menh', thienDiPalace.functionId, ...tamHopPalaces])] : [];
    const menhHasTuanTriet = hasTuanTrietMarker(menhPalace);
    const diHasTuanTriet = hasTuanTrietMarker(thienDiPalace);
    const oppositePalace = {
        functionId: thienDiPalace.functionId,
        branchId: thienDiPalace.branchId ?? null,
        branchName: thienDiPalace.branchName ?? null,
        stem: stemOfPalace(thienDiPalace),
        stemBorrowed: false,
        tuan: Boolean(thienDiPalace.isTuan || thienDiStars.some((s) => s.starId === 'tuan')),
        triet: Boolean(thienDiPalace.isTriet || thienDiStars.some((s) => s.starId === 'triet')),
        hasTuanTriet: diHasTuanTriet,
        majorStarsObserved: thienDiStars.filter((s) => s.category === 'chinh_tinh').map((s) => ({
            starId: s.starId,
            brightness: s.brightness ?? null,
            borrowedIntoMenh: false,
        })),
    };
    const commonPalaceFields = {
        menhBranchId: menhPalace.branchId ?? null,
        menhBranchName: menhPalace.branchName ?? null,
        menhStem: stemOfPalace(menhPalace),
        menhHasTuanTriet,
        oppositeHasTuanTriet: diHasTuanTriet,
        occupies,
        tamHopPalaces,
        tamPhuongPalaces,
        oppositePalace,
    };

    if (!isVcd) {
        return deepFreeze({
            ...baseEnvelope,
            ...commonPalaceFields,
            status: 'NOT_APPLIED',
            reason: 'MENH_NOT_VO_CHINH_DIEU',
            holds: [],
            borrowingStatus: 'NOT_APPLICABLE',
            isVcd: false,
        });
    }

    if (menhHasTuanTriet || diHasTuanTriet) {
        return deepFreeze({
            ...baseEnvelope,
            ...commonPalaceFields,
            status: 'UNRESOLVED',
            reason: 'TUAN_TRIET_UNCERTAINTY',
            holds: ['D5_MARKER_READING_OPEN'],
            borrowingStatus: 'UNRESOLVED_TUAN_TRIET',
            isVcd: true,
        });
    }

    return deepFreeze({
        ...baseEnvelope,
        ...commonPalaceFields,
        status: 'ZERO_BORROWING_GEOMETRY_ONLY',
        reason: 'D5_S2_ZERO_BORROWING_STRUCTURAL_GEOMETRY',
        holds: [],
        borrowingStatus: 'ZERO_BORROWING_FORCED',
        isVcd: true,
    });
}
