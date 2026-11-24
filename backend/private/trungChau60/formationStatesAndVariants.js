// Pure Layer-2/3 Trung Châu 60-system conditional state machine (Thành / Phá / Biến / Cứu Giải)
// and Lục Bân Triệu vs Vương Đình Chi side-by-side variant comparator.
// Isolated outside backend/src: zero runtime/route wiring, zero numeric scoring or polarity netting,
// publication strictly WITHHELD, interpretationAllowed strictly false, fail-closed on unadopted contracts.

import { DIA_CHI } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { PALACE_FUNCTION_ORDER, resolvePalace } from '../../src/engine/palaceCatalog.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { runtimeCastingProblem } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { oppositeBranch } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import { MARKER_LEAF_CONTRACT, BRIGHTNESS_LEAF_CONTRACT } from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import matrixSpec from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json' with { type: 'json' };
import systemsSpec from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json' with { type: 'json' };

const deepFreeze = (value, seen = new WeakSet()) => {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            Object.values(value).forEach((v) => deepFreeze(v, seen));
            Object.freeze(value);
        }
    }
    return value;
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];
const sameStringArray = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

export const TRUNG_CHAU_FORMATION_STATES = Object.freeze([
    'THANH_CACH',
    'BIEN_CACH',
    'PHA_CACH_CONDITIONAL',
    'PHA_CACH_BROKEN',
    'CUU_GIAI_RESTORED',
    'UNRESOLVED',
]);

export const TRUNG_CHAU_SCHOOL_VARIANTS = Object.freeze([
    'LUC_BAN_TRIEU',
    'VUONG_DINH_CHI',
]);

export const TRUNG_CHAU_PIPELINE_STEPS = Object.freeze([
    'STEP_0_GOVERNANCE_AND_PRECONDITIONS',
    'STEP_1_CORE_FORMATION_PREDICATE',
    'STEP_2_BREAKER_DETECTION',
    'STEP_3_BIEN_CACH_TRANSFORMATION_CHECK',
    'STEP_4_CUU_GIAI_RESTORATION_CHECK',
    'STEP_5_DETERMINISTIC_PRECEDENCE_AND_FINAL_EMISSION',
]);

export const TRUNG_CHAU_BREAKER_IDS = Object.freeze(
    matrixSpec.thanhPhaBienCuuGiaiStateMachine.breakerPredicates.map((b) => b.breakerId)
);

export const TRUNG_CHAU_TRANSFORM_IDS = Object.freeze(
    matrixSpec.thanhPhaBienCuuGiaiStateMachine.bienCachTransformations.map((t) => t.transformId)
);

export const TRUNG_CHAU_RESCUE_IDS = Object.freeze(
    matrixSpec.thanhPhaBienCuuGiaiStateMachine.cuuGiaiRescueRules.map((r) => r.ruleId)
);

const SCHOOL_ISOLATION_LOCK = 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI';
const GOVERNANCE_LOCKS = Object.freeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    schoolProfileIsolation: SCHOOL_ISOLATION_LOCK,
});

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const ALLOWED_OPTION_KEYS = new Set(['variant', 'systemId']);
const CHART_SPOOF_KEYS = new Set([
    'approved',
    'authorized',
    'authenticated',
    'bookVerified',
    'approvedForInterpretation',
    'formulaCheckedAgainstSource',
    'promotedToCatalog',
    'runtimeActivated',
    'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted',
    'd1Active',
    'd1Adopted',
    'd2Active',
    'd2Adopted',
    'd3Active',
    'd3TuHoaActive',
    'd3NonNatalAuthorized',
    'd5Active',
    'd5Adopted',
    'd7Active',
    'd7Adopted',
    'd7TemporalAdopted',
    'd8Active',
    'd8aActive',
    'sp01Active',
    'authority',
    'bypassGates',
    'overrideAuthority',
    'expertVerified',
    'interpretationAllowed',
    'publication',
    'editorialRelease',
    'publicExposure',
    'sourceAuthentication',
    'rights',
    'releasePermission',
]);

const VALID_VARIANTS = new Set(TRUNG_CHAU_SCHOOL_VARIANTS);
const FUNCTION_ID_SET = new Set(PALACE_FUNCTION_ORDER);
const MAIN_STAR_IDS = new Set(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => s.starId)
);

const TU_SAT_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
const LUC_SAT_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const LUC_CAT_PAIRS = Object.freeze([
    Object.freeze(['ta_phu', 'huu_bat']),
    Object.freeze(['van_xuong', 'van_khuc']),
    Object.freeze(['thien_khoi', 'thien_viet']),
]);
const TU_MO_BRANCH_IDS = new Set([2, 5, 8, 11]);
const TRIEU_DAU_BRANCH_IDS = new Set([1, 3, 7, 9]);

const BRANCH_ID_BY_NORMALIZED_CHI = new Map(
    DIA_CHI.slice(1).map((chi, idx) => [chi, idx + 1])
);

function parseBranchIdStrict(value) {
    if (Number.isInteger(value) && value >= 1 && value <= 12) return value;
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^(?:[1-9]|1[0-2])$/.test(trimmed)) return Number(trimmed);
    const normalized = normalizeChi(trimmed);
    return BRANCH_ID_BY_NORMALIZED_CHI.get(normalized) ?? null;
}

function parsePoleGeometry(poleGeometry) {
    const m = /^tuVi=([^|]+)\|seat=([^|]+)\|opp=([^|]+)\|extEmpty=(\d+)$/.exec(String(poleGeometry ?? ''));
    if (!m) return null;
    const tuViBranchId = parseBranchIdStrict(m[1]);
    const seatBranchId = parseBranchIdStrict(m[2]);
    const oppBranchId = parseBranchIdStrict(m[3]);
    const extEmpty = Number(m[4]);
    if (!tuViBranchId || !seatBranchId || !oppBranchId) return null;
    return { tuViBranchId, seatBranchId, oppBranchId, extEmpty };
}

function parseHostGrades(gradesText) {
    const entries = String(gradesText ?? '')
        .split('|')
        .filter(Boolean)
        .map((chunk) => {
            const m = /^([a-z0-9_]+)\[T1=([^,]+),WQC=([^,]+),ZZ=([^\]]+)\]$/.exec(chunk);
            if (!m) return null;
            const [, starId, t1, wqc, zz] = m;
            const hamT1 = t1 === 'H';
            const hamWqc = wqc === '陷' || wqc === '不';
            const hamZz = zz === '陷';
            const polarityConflict = !(hamT1 === hamWqc && hamWqc === hamZz);
            const unanimousHam = hamT1 && hamWqc && hamZz;
            return { starId, t1, wqc, zz, hamT1, hamWqc, hamZz, polarityConflict, unanimousHam };
        })
        .filter(Boolean);
    return entries;
}

// Precompute load-time frozen catalogs & O(1) lookup tables over the 144 (tuViBranch, seatBranch) topology.
const TOPOLOGY_BY_KEY = new Map();
const SYSTEM_BY_ID = new Map();
const SHORT_SYSTEM_ALIAS = new Map();

for (const sys of systemsSpec.sixtyStarSystems) {
    const hostStarsSorted = sys.hostVector.split('+').filter(Boolean).sort(compareStrings);
    const shortMatch = /^(SYS_\d{2})_/.exec(sys.systemId);
    const enrichedPoles = {};
    for (const [poleField, poleLabel] of [['poleA', 'POLE_A'], ['poleB', 'POLE_B']]) {
        const rawPole = sys[poleField];
        const geo = parsePoleGeometry(rawPole.poleGeometry);
        const grades = parseHostGrades(rawPole.hostOrBorrowedGrades);
        const poleEntry = deepFreeze({
            poleKey: poleLabel,
            ...geo,
            tptcPreBorrow: rawPole.tptcPreBorrow,
            tptcPostBorrow: rawPole.tptcPostBorrow,
            hasExternalTriadCascade: rawPole.tptcPreBorrow !== rawPole.tptcPostBorrow,
            flankAndNhiHopRaw: rawPole.flankAndNhiHopRaw,
            hostOrBorrowedGrades: rawPole.hostOrBorrowedGrades,
            parsedGrades: grades,
        });
        enrichedPoles[poleLabel] = poleEntry;
        TOPOLOGY_BY_KEY.set(`${geo.tuViBranchId}:${geo.seatBranchId}`, deepFreeze({
            kind: 'POPULATED_SYSTEM',
            systemId: sys.systemId,
            orbitId: sys.orbitId,
            hostKind: sys.hostKind,
            hostVector: sys.hostVector,
            hostStarsSorted,
            oppositeVector: sys.oppositeVector,
            oppositeIsVcd: sys.oppositeIsVcd,
            tuHoaStemMap: sys.tuHoaStemMap,
            d3DisputedHooks: sys.d3DisputedHooks,
            poleKey: poleLabel,
            pole: poleEntry,
        }));
    }
    SYSTEM_BY_ID.set(sys.systemId, deepFreeze({
        kind: 'POPULATED_SYSTEM',
        systemId: sys.systemId,
        hostStarsSorted,
        poles: enrichedPoles,
    }));
    if (shortMatch) SHORT_SYSTEM_ALIAS.set(shortMatch[1], sys.systemId);
}

for (const vcdAxis of systemsSpec.twelveVcdAxes) {
    const enrichedPoles = {};
    for (const [poleField, poleLabel] of [['poleA', 'POLE_A'], ['poleB', 'POLE_B']]) {
        const rawPole = vcdAxis[poleField];
        const geo = parsePoleGeometry(rawPole.poleGeometry);
        const grades = parseHostGrades(rawPole.hostOrBorrowedGrades);
        const poleEntry = deepFreeze({
            poleKey: poleLabel,
            ...geo,
            tptcPreBorrow: rawPole.tptcPreBorrow,
            tptcPostBorrow: rawPole.tptcPostBorrow,
            hasExternalTriadCascade: true,
            flankAndNhiHopRaw: rawPole.flankAndNhiHopRaw,
            hostOrBorrowedGrades: rawPole.hostOrBorrowedGrades,
            twoVcdInTriad: Boolean(rawPole.twoVcdInTriad),
            parsedGrades: grades,
        });
        enrichedPoles[poleLabel] = poleEntry;
        TOPOLOGY_BY_KEY.set(`${geo.tuViBranchId}:${geo.seatBranchId}`, deepFreeze({
            kind: 'VCD_AXIS',
            systemId: vcdAxis.vcdSystemId,
            orbitId: vcdAxis.orbitId,
            hostKind: 'VCD',
            hostVector: 'VCD',
            hostStarsSorted: [],
            oppositeVector: vcdAxis.borrowedOppositeVector,
            oppositeIsVcd: false,
            tuHoaStemMap: '',
            d3DisputedHooks: '',
            poleKey: poleLabel,
            pole: poleEntry,
        }));
    }
    SYSTEM_BY_ID.set(vcdAxis.vcdSystemId, deepFreeze({
        kind: 'VCD_AXIS',
        systemId: vcdAxis.vcdSystemId,
        hostStarsSorted: [],
        poles: enrichedPoles,
    }));
}

const FROZEN_DIVERGENCE_CATALOG = (() => {
    const rawMatrix = matrixSpec.lucVuongDivergenceMatrix;
    const axes = rawMatrix.axes.map((ax) => {
        const axisCode = `AXIS_${String(ax.axisIndex).padStart(2, '0')}`;
        return {
            axisIndex: ax.axisIndex,
            axisCode,
            axisId: ax.axisId,
            topic: ax.topic,
            lucBanTrieu: ax.lucBanTrieu,
            vuongDinhChi: ax.vuongDinhChi,
            toanThuQuanshuW1J2: ax.toanThuQuanshuW1J2,
            vnTamHopT1: ax.vnTamHopT1,
            b3ContractAndCodeState: ax.b3ContractAndCodeState,
            unresolvedOrGated: ax.unresolvedOrGated,
        };
    });
    const axesByCode = Object.fromEntries(axes.map((ax) => [ax.axisCode, ax]));
    return deepFreeze({
        schema: 'b3.private.trung-chau-luc-vuong-divergence-catalog/1',
        sourceSchema: matrixSpec.schema,
        packageId: matrixSpec.packageId,
        ...GOVERNANCE_LOCKS,
        claimClass: rawMatrix.claimClass,
        provenanceDisclaimer: rawMatrix.provenanceDisclaimer,
        axisCount: axes.length,
        axes,
        axesByCode,
    });
})();

/**
 * Returns the deep-frozen 12-axis (AXIS_01..12) Lục Bân Triệu vs Vương Đình Chi
 * vs Toàn Thư vs VN Tam Hợp vs B3 divergence catalog.
 */
export function getLucVuongDivergenceCatalog() {
    if (arguments.length > 0) {
        throw new TypeError('TRUNG_CHAU_CATALOG_OVERRIDES_FORBIDDEN: getLucVuongDivergenceCatalog accepts zero arguments');
    }
    return FROZEN_DIVERGENCE_CATALOG;
}

function makeSkippedTrace(step0Outcome) {
    return TRUNG_CHAU_PIPELINE_STEPS.map((stepId, idx) => ({
        stepId,
        outcome: idx === 0 ? step0Outcome : 'SKIPPED_BY_PRECONDITION',
    }));
}

function buildEmptyTargetSummary() {
    return {
        palaceId: null,
        functionId: null,
        branchId: null,
        branchName: null,
        isThan: null,
        isVcd: null,
        hostStarIds: [],
    };
}

function emitFinalResult({
    variant,
    variantRequested,
    state,
    systemId = null,
    poleKey = null,
    target = buildEmptyTargetSummary(),
    corePredicateStatus = 'UNRESOLVED',
    catalysts = [],
    activeBreakers = [],
    conditionalModifiers = [],
    transformations = [],
    rescues = [],
    guardrailsTriggered = [],
    blockingContracts = [],
    reasonCodes = [],
    pipelineTrace = makeSkippedTrace('FAILED_CLOSED'),
    claimClasses = ['UNRESOLVED_OR_GATED'],
}) {
    const finalState = TRUNG_CHAU_FORMATION_STATES.includes(state) ? state : 'UNRESOLVED';
    const isRestored = finalState === 'CUU_GIAI_RESTORED';
    const bothKept = isRestored ? true : (activeBreakers.length > 0 && rescues.length > 0);
    return deepFreeze({
        schema: 'b3.private.trung-chau-formation-state/1',
        variant: VALID_VARIANTS.has(variant) ? variant : null,
        variantRequested: typeof variantRequested === 'string' ? variantRequested : null,
        state: finalState,
        systemId,
        poleKey,
        target,
        corePredicateStatus,
        catalysts,
        activeBreakers,
        conditionalModifiers,
        transformations,
        restoration: {
            applied: isRestored,
            rescueRuleIds: rescues.map((r) => r.ruleId),
            rescues,
            guardrailsTriggered,
            activeBreakersPreserved: activeBreakers.length > 0,
            bothKept,
            netting: false,
        },
        bothKept,
        netting: false,
        blockingContracts: uniqueSorted(blockingContracts),
        reasonCodes: uniqueOrdered(reasonCodes),
        pipelineTrace,
        claimClasses: uniqueSorted(claimClasses),
        ...GOVERNANCE_LOCKS,
    });
}

function resolveCanonicalSystemId(rawSystemId) {
    if (typeof rawSystemId !== 'string') return null;
    const trimmed = rawSystemId.trim();
    if (!trimmed) return null;
    if (SYSTEM_BY_ID.has(trimmed)) return trimmed;
    if (SHORT_SYSTEM_ALIAS.has(trimmed)) return SHORT_SYSTEM_ALIAS.get(trimmed);
    return null;
}

function resolveTargetPalace(chart, targetSelector) {
    if (targetSelector === null || targetSelector === undefined) return null;
    if (Number.isInteger(targetSelector)) {
        if (targetSelector < 1 || targetSelector > 12) return null;
        return chart.palaces.find((p) => p.branchId === targetSelector) ?? null;
    }
    if (typeof targetSelector !== 'string') return null;
    const trimmed = targetSelector.trim();
    if (!trimmed) return null;

    if (FUNCTION_ID_SET.has(trimmed)) {
        const hits = chart.palaces.filter((p) => p.functionId === trimmed);
        return hits.length === 1 ? hits[0] : null;
    }
    if (trimmed === 'than' || trimmed === 'THÂN') {
        const thanHits = chart.palaces.filter((p) => p.isThan === true);
        if (thanHits.length > 1) return null;
        if (thanHits.length === 1) {
            if (
                chart.thanPalaceId !== undefined
                && chart.thanPalaceId !== null
                && String(thanHits[0].id ?? thanHits[0].branchId) !== String(chart.thanPalaceId)
            ) {
                return null;
            }
            return thanHits[0];
        }
        if (chart.thanPalaceId != null) {
            const byId = chart.palaces.find((p) => String(p.id) === String(chart.thanPalaceId));
            return byId ?? null;
        }
        return null;
    }

    // Check explicit integer/Earthly Branch name ('1'..'12', 'Tý'/'Tí'..'Hợi', including branch 9 'Thân').
    const branchId = parseBranchIdStrict(trimmed);
    if (branchId !== null) {
        return chart.palaces.find((p) => p.branchId === branchId) ?? null;
    }

    // Check Vietnamese functional palace labels ('Mệnh', 'Tài Bạch', 'Điền Trạch', etc.).
    const resolvedPalace = resolvePalace(trimmed);
    if (resolvedPalace && resolvedPalace.kind === 'function') {
        const hits = chart.palaces.filter((p) => p.functionId === resolvedPalace.palaceId);
        return hits.length === 1 ? hits[0] : null;
    }
    return null;
}

function inspectTrungChauChartCalendarCertainty(chart) {
    if (
        chart.lunarYearUncertain === true
        || chart.calendarBoundaryUncertain === true
        || chart.lunar?.yearBoundaryUncertain === true
        || chart.lunar?.lunarYearUncertain === true
        || chart.lunar?.calendarBoundaryUncertain === true
    ) {
        return {
            ok: false,
            reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
            reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
        };
    }
    if (chart.input !== undefined && chart.input !== null && !isPlainRecord(chart.input)) {
        return {
            ok: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
        };
    }
    if (isPlainRecord(chart.input)) {
        const { day, month, year } = chart.input;
        const hasDateInput =
            (day !== undefined && day !== null)
            || (month !== undefined && month !== null)
            || (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(day)
                && Number.isSafeInteger(month)
                && Number.isSafeInteger(year)
                && isB3LunarYearUncertain({ day, month, year })
            ) {
                return {
                    ok: false,
                    reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                    reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
                };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return {
                    ok: false,
                    reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
                    reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
                };
            }
        }
    }
    if (
        (chart.calendar !== undefined && chart.calendar !== null && !isPlainRecord(chart.calendar))
        || (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        if (isPlainRecord(chart.calendar) && chart.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
            return {
                ok: false,
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
            };
        }
        return {
            ok: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
        };
    }
    return { ok: true };
}

function validateAndIndexChart(chart) {
    if (!isPlainRecord(chart) || chart.ok === false) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    for (const key of Object.keys(chart)) {
        if (CHART_SPOOF_KEYS.has(key)) {
            return { ok: false, reasonCode: 'CALLER_AUTHORITY_BYPASS_REJECTED', blockingContracts: [] };
        }
    }
    const calCheck = inspectTrungChauChartCalendarCertainty(chart);
    if (!calCheck.ok) {
        return {
            ok: false,
            reasonCode: calCheck.reasonCode,
            reasonCodes: calCheck.reasonCodes,
            blockingContracts: [],
        };
    }
    if (!Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    if (Array.isArray(chart.unknownStars) && chart.unknownStars.length > 0) {
        return { ok: false, reasonCode: 'UNKNOWN_CATALOG_STARS_PRESENT', blockingContracts: [] };
    }

    const branchSeen = new Set();
    const functionSeen = new Set();
    const byBranch = new Map();
    const starBranches = new Map();
    const tuHoaInstances = [];

    for (const palace of chart.palaces) {
        if (!isPlainRecord(palace) || !Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12) {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
        }
        if (
            branchSeen.has(palace.branchId)
            || !FUNCTION_ID_SET.has(palace.functionId)
            || functionSeen.has(palace.functionId)
            || !Array.isArray(palace.stars)
        ) {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
        }
        if (typeof palace.isTuan !== 'boolean' || typeof palace.isTriet !== 'boolean') {
            return { ok: false, reasonCode: 'MARKER_PLACEMENT_MISSING', blockingContracts: ['SP-01'] };
        }
        branchSeen.add(palace.branchId);
        functionSeen.add(palace.functionId);
        byBranch.set(palace.branchId, palace);

        for (const star of palace.stars) {
            if (!isPlainRecord(star) || typeof star.starId !== 'string') {
                return { ok: false, reasonCode: 'INVALID_STAR_RECORD', blockingContracts: [] };
            }
            const catalogEntry = getStarById(star.starId);
            if (!catalogEntry || star.category !== catalogEntry.category) {
                return { ok: false, reasonCode: 'INVALID_STAR_CATALOG_BINDING', blockingContracts: [] };
            }
            const list = starBranches.get(star.starId) ?? [];
            list.push(palace.branchId);
            starBranches.set(star.starId, list);
            if (star.category === 'tu_hoa') {
                tuHoaInstances.push({ star, branchId: palace.branchId });
            }
        }
    }

    const inventory = mainStarInventory(chart);
    if (!inventory.complete) {
        return { ok: false, reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE', blockingContracts: ['D-8a'] };
    }

    const canIndex = chart.lunar?.canIndex;
    if (!Number.isInteger(canIndex) || canIndex < 0 || canIndex > 9) {
        return { ok: false, reasonCode: 'BIRTH_STEM_UNKNOWN', blockingContracts: ['D-3'] };
    }

    // Verify natal Tứ Hóa placement consistency against RUNTIME_ENGINE (MDC-D3/1 D3-AM1).
    if (tuHoaInstances.length !== 4) {
        return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_UNKNOWN', blockingContracts: ['D-3'] };
    }
    const syntheticCarriers = [];
    for (const slot of TU_HOA_SLOTS) {
        const matches = tuHoaInstances.filter((x) => x.star.starId === slot);
        if (matches.length !== 1) {
            return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_UNKNOWN', blockingContracts: ['D-3'] };
        }
        const expectedCarrier = tuHoaCarrier('RUNTIME_ENGINE', canIndex, slot);
        const carrierBranches = starBranches.get(expectedCarrier) ?? [];
        if (carrierBranches.length !== 1 || carrierBranches[0] !== matches[0].branchId) {
            return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT', blockingContracts: ['D-3'] };
        }
        const assocSource = matches[0].star.association?.sourceStarId ?? expectedCarrier;
        const assocStatus = matches[0].star.association?.status ?? 'same_palace';
        syntheticCarriers.push({ starId: slot, sourceStarId: assocSource, status: assocStatus });
    }
    const castingErr = runtimeCastingProblem({ canIndex, carriers: syntheticCarriers });
    if (castingErr !== null) {
        return { ok: false, reasonCode: castingErr, blockingContracts: ['D-3'] };
    }

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const thanPalaces = chart.palaces.filter((p) => p.isThan === true);
    if (!menhPalace || thanPalaces.length > 1) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    const thanPalace = thanPalaces.length === 1 ? thanPalaces[0] : null;
    if (
        chart.thanPalaceId !== undefined
        && chart.thanPalaceId !== null
        && (!thanPalace || String(thanPalace.id ?? thanPalace.branchId) !== String(chart.thanPalaceId))
    ) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    if (
        chart.menhPalaceId !== undefined
        && chart.menhPalaceId !== null
        && String(menhPalace.id ?? menhPalace.branchId) !== String(chart.menhPalaceId)
    ) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }

    const tuViBranches = starBranches.get('tu_vi') ?? [];
    if (tuViBranches.length !== 1) {
        return { ok: false, reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE', blockingContracts: ['D-8a'] };
    }
    const tuViBranchId = tuViBranches[0];

    // Verify all 12 palaces conform to the exact mathematical 144-state Tử Vi / Thiên Phủ orbit topography.
    for (let b = 1; b <= 12; b += 1) {
        const expectedTopo = TOPOLOGY_BY_KEY.get(`${tuViBranchId}:${b}`);
        const actualMajors = byBranch.get(b).stars
            .filter((s) => MAIN_STAR_IDS.has(s.starId))
            .map((s) => s.starId)
            .sort(compareStrings);
        if (!expectedTopo || !sameStringArray(actualMajors, expectedTopo.hostStarsSorted)) {
            return { ok: false, reasonCode: 'CHART_ORBIT_TOPOGRAPHY_INCONSISTENT', blockingContracts: [] };
        }
    }

    return {
        ok: true,
        canIndex,
        chiIndex: Number.isInteger(chart.lunar?.chiIndex) ? chart.lunar.chiIndex : null,
        isLeapMonth: Boolean(chart.lunar?.isLeapMonth),
        gender: chart.input?.gender ?? null,
        tuViBranchId,
        byBranch,
        starBranches,
    };
}

function buildTargetSummary(palace) {
    const hostStarIds = palace.stars
        .filter((s) => MAIN_STAR_IDS.has(s.starId))
        .map((s) => s.starId);
    return {
        palaceId: String(palace.id ?? palace.branchId),
        functionId: palace.functionId,
        branchId: palace.branchId,
        branchName: palace.branchName ?? DIA_CHI[palace.branchId],
        isThan: Boolean(palace.isThan),
        isVcd: hostStarIds.length === 0,
        hostStarIds,
    };
}

function computeZoneContext(indexed, targetPalace) {
    const b = targetPalace.branchId;
    const oppB = oppositeBranch(b);
    const p4B = wrapIndex(b + 4);
    const m4B = wrapIndex(b - 4);
    const m1B = wrapIndex(b - 1);
    const p1B = wrapIndex(b + 1);

    const starsAt = (branchId) => indexed.byBranch.get(branchId).stars.map((s) => s.starId);
    const targetIds = new Set(starsAt(b));
    const oppIds = new Set(starsAt(oppB));
    const tamHopPartnerIds = new Set([...starsAt(p4B), ...starsAt(m4B)]);
    const tptcIds = new Set([...targetIds, ...oppIds, ...tamHopPartnerIds]);
    const m1Ids = new Set(starsAt(m1B));
    const p1Ids = new Set(starsAt(p1B));
    const flankUnionIds = new Set([...m1Ids, ...p1Ids]);
    const evalZoneIds = new Set([...tptcIds, ...flankUnionIds]);

    const tptcPalaces = [
        indexed.byBranch.get(b),
        indexed.byBranch.get(oppB),
        indexed.byBranch.get(p4B),
        indexed.byBranch.get(m4B),
    ];

    const isSplitFlankedBy = (idA, idB) =>
        (m1Ids.has(idA) && p1Ids.has(idB)) || (m1Ids.has(idB) && p1Ids.has(idA));

    return {
        b,
        oppB,
        p4B,
        m4B,
        m1B,
        p1B,
        targetIds,
        oppIds,
        tamHopPartnerIds,
        tptcIds,
        m1Ids,
        p1Ids,
        flankUnionIds,
        evalZoneIds,
        tptcPalaces,
        isSplitFlankedBy,
    };
}

/**
 * Evaluates the deterministic 6-state Trung Châu formation state machine (STEP_0..5)
 * on a normalized B3 chart for a specific target palace/branch and explicit school variant.
 */
export function evaluateTrungChauFormationState(rawChart, rawTargetPalaceOrBranch, rawOptions = {}) {
    // Defensive snapshot before reading any caller property or prototype (zero getter/Proxy/revoked-Proxy invocation).
    const hasExtraPositionalArgs = arguments.length > 3;
    const snappedOptions = rawOptions === undefined ? { ok: true, value: {} } : snapshotData(rawOptions, INPUT_SNAPSHOT_LIMITS);
    if (!snappedOptions.ok || !isPlainRecord(snappedOptions.value)) {
        return emitFinalResult({
            variant: null,
            variantRequested: null,
            state: 'UNRESOLVED',
            reasonCodes: hasExtraPositionalArgs
                ? ['CALLER_AUTHORITY_BYPASS_REJECTED', 'INVALID_OPTIONS_INPUT']
                : ['INVALID_OPTIONS_INPUT'],
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }
    const options = snappedOptions.value;

    const step0Reasons = [];
    const optionKeys = Object.keys(options);
    const hasUnexpectedOptionKey = optionKeys.some((k) => !ALLOWED_OPTION_KEYS.has(k));
    if (hasUnexpectedOptionKey || hasExtraPositionalArgs) {
        step0Reasons.push('CALLER_AUTHORITY_BYPASS_REJECTED');
    }

    const rawVariant = options.variant;
    const validVariant = typeof rawVariant === 'string' && VALID_VARIANTS.has(rawVariant);
    if (!validVariant) {
        step0Reasons.push('MISSING_OR_UNKNOWN_TRUNG_CHAU_VARIANT');
    }

    const snappedTarget = snapshotData(rawTargetPalaceOrBranch, INPUT_SNAPSHOT_LIMITS);
    const snappedChart = snapshotData(rawChart, INPUT_SNAPSHOT_LIMITS);
    if (!snappedChart.ok || !isPlainRecord(snappedChart.value)) {
        step0Reasons.push('INVALID_CHART_SNAPSHOT');
        return emitFinalResult({
            variant: validVariant ? rawVariant : null,
            variantRequested: rawVariant,
            state: 'UNRESOLVED',
            reasonCodes: step0Reasons,
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }
    if (!snappedTarget.ok) {
        step0Reasons.push('INVALID_TARGET_PALACE_OR_BRANCH');
        return emitFinalResult({
            variant: validVariant ? rawVariant : null,
            variantRequested: rawVariant,
            state: 'UNRESOLVED',
            reasonCodes: step0Reasons,
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }

    const indexed = validateAndIndexChart(snappedChart.value);
    if (!indexed.ok) {
        step0Reasons.push(...(indexed.reasonCodes ?? [indexed.reasonCode]));
        return emitFinalResult({
            variant: validVariant ? rawVariant : null,
            variantRequested: rawVariant,
            state: 'UNRESOLVED',
            blockingContracts: indexed.blockingContracts,
            reasonCodes: step0Reasons,
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }

    const targetPalace = resolveTargetPalace(snappedChart.value, snappedTarget.value);
    if (!targetPalace) {
        step0Reasons.push('INVALID_TARGET_PALACE_OR_BRANCH');
        return emitFinalResult({
            variant: validVariant ? rawVariant : null,
            variantRequested: rawVariant,
            state: 'UNRESOLVED',
            reasonCodes: step0Reasons,
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }

    const targetSummary = buildTargetSummary(targetPalace);
    const topo = TOPOLOGY_BY_KEY.get(`${indexed.tuViBranchId}:${targetPalace.branchId}`);

    if (options.systemId !== undefined && options.systemId !== null) {
        const canonicalRequested = resolveCanonicalSystemId(options.systemId);
        if (!canonicalRequested) {
            step0Reasons.push('UNKNOWN_TRUNG_CHAU_SYSTEM_ID');
        } else if (canonicalRequested !== topo.systemId) {
            step0Reasons.push('SYSTEM_ID_DOES_NOT_MATCH_TARGET_PALACE');
            if (step0Reasons.length === 1 && validVariant) {
                return emitFinalResult({
                    variant: rawVariant,
                    variantRequested: rawVariant,
                    state: 'UNRESOLVED',
                    systemId: canonicalRequested,
                    poleKey: topo.poleKey,
                    target: targetSummary,
                    corePredicateStatus: 'NO_MATCH',
                    reasonCodes: step0Reasons,
                    pipelineTrace: [
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[0], outcome: 'PASSED' },
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[1], outcome: 'CORE_SYSTEM_NO_MATCH' },
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[2], outcome: 'SILENCED_CORE_NO_MATCH' },
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[3], outcome: 'SILENCED_CORE_NO_MATCH' },
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[4], outcome: 'SILENCED_CORE_NO_MATCH' },
                        { stepId: TRUNG_CHAU_PIPELINE_STEPS[5], outcome: 'EMITTED_UNRESOLVED' },
                    ],
                });
            }
        }
    }

    if (step0Reasons.length > 0) {
        return emitFinalResult({
            variant: validVariant ? rawVariant : null,
            variantRequested: rawVariant,
            state: 'UNRESOLVED',
            systemId: topo.systemId,
            poleKey: topo.poleKey,
            target: targetSummary,
            reasonCodes: step0Reasons,
            pipelineTrace: makeSkippedTrace('FAILED_CLOSED'),
        });
    }

    const variant = rawVariant;
    const zc = computeZoneContext(indexed, targetPalace);
    const blockingContracts = [];
    const reasonCodes = [];
    const claimClasses = ['PRIMARY_VERIFIED_WITNESS', 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY'];

    // STEP 1: Core formation & open-contract gates (D-5, SP-01, D-1, D-3, D-2).
    if (targetSummary.isVcd) {
        blockingContracts.push('D-5');
        reasonCodes.push('UNRESOLVED_D5', 'VCD_BORROWING_NOT_ADOPTED');
        claimClasses.push('UNRESOLVED_OR_GATED');
        if (!MARKER_LEAF_CONTRACT.active && (targetPalace.isTuan || targetPalace.isTriet)) {
            blockingContracts.push('SP-01');
            reasonCodes.push(MARKER_LEAF_CONTRACT.reasonCode, 'TRANS_04_VCD_TAM_KHONG_SP01_BLOCKED');
        }
        return emitFinalResult({
            variant,
            variantRequested: variant,
            state: 'UNRESOLVED',
            systemId: topo.systemId,
            poleKey: topo.poleKey,
            target: targetSummary,
            corePredicateStatus: 'UNRESOLVED',
            blockingContracts,
            reasonCodes,
            claimClasses,
            pipelineTrace: [
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[0], outcome: 'PASSED' },
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[1], outcome: 'BLOCKED_D5_VCD' },
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[2], outcome: 'SKIPPED_BY_GATE' },
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[3], outcome: 'SKIPPED_BY_GATE' },
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[4], outcome: 'SKIPPED_BY_GATE' },
                { stepId: TRUNG_CHAU_PIPELINE_STEPS[5], outcome: 'EMITTED_UNRESOLVED' },
            ],
        });
    }

    // SP-01 Tuần/Triệt marker contract check on target palace & marker-sensitive clauses.
    if (!MARKER_LEAF_CONTRACT.active) {
        if (targetPalace.isTuan || targetPalace.isTriet) {
            blockingContracts.push('SP-01');
            reasonCodes.push(MARKER_LEAF_CONTRACT.reasonCode, 'SP01_TUAN_TRIET_ON_TARGET');
        }
        const tptcHasMarker = zc.tptcPalaces.some((p) => p.isTuan || p.isTriet);
        if (zc.targetIds.has('thien_phu') && !zc.tptcIds.has('loc_ton') && !zc.tptcIds.has('hoa_loc') && tptcHasMarker) {
            blockingContracts.push('SP-01');
            reasonCodes.push(MARKER_LEAF_CONTRACT.reasonCode, 'SP01_KHONG_KHO_MARKER_OPEN');
        }
        if (zc.targetIds.has('hoa_ky') && tptcHasMarker) {
            blockingContracts.push('SP-01');
            reasonCodes.push(MARKER_LEAF_CONTRACT.reasonCode, 'BRK_05_HOA_KY_MARKER_OPEN');
        }
    }

    // D-5 external triad cascade borrowing gate (when a Tam Hợp partner palace is VCD).
    if (topo.pole.hasExternalTriadCascade) {
        blockingContracts.push('D-5');
        reasonCodes.push('UNRESOLVED_D5', 'VCD_TRIAD_CASCADE_BORROWING_NOT_ADOPTED');
    }

    // D-1 brightness conflict (T1 vs WQC vs SB_ZZ), Hãm brightness-collapse leaf, and Luminaries day-night (MDC-D1-D6/1).
    if (BRIGHTNESS_LEAF_CONTRACT.state === 'NOT_ADOPTED_FOR_FORMATIONS') {
        const hasPolarityConflict = topo.pole.parsedGrades.some((g) => g.polarityConflict);
        const hasUnanimousHam = topo.pole.parsedGrades.some((g) => g.unanimousHam);
        if (hasPolarityConflict) {
            blockingContracts.push('D-1');
            reasonCodes.push(BRIGHTNESS_LEAF_CONTRACT.reasonCode, 'BRIGHTNESS_PROFILE_CONFLICT_T1_WQC_SBZZ');
            claimClasses.push('INSPECTED_EXTERNAL_SOFTWARE_RULE');
        }
        if (hasUnanimousHam) {
            blockingContracts.push('D-1');
            reasonCodes.push(BRIGHTNESS_LEAF_CONTRACT.reasonCode, 'BRK_06_BRIGHTNESS_COLLAPSE_LEAF_NOT_ADOPTED');
        }
        if (zc.targetIds.has('thai_duong') || zc.targetIds.has('thai_am')) {
            blockingContracts.push('D-1');
            reasonCodes.push(BRIGHTNESS_LEAF_CONTRACT.reasonCode, 'AXIS_07_LUMINARIES_DAY_NIGHT_D1_NOT_ADOPTED');
        }
    }

    // D-3 disputed Tứ Hóa stem cells (Canh=6, Tân=7, Nhâm=8, plus Vương Đình Chi Mậu=4 auxiliary objection).
    if (indexed.canIndex === 6) {
        if (['thien_dong', 'thien_tuong', 'thai_am', 'thien_co'].some((id) => zc.evalZoneIds.has(id))) {
            blockingContracts.push('D-3');
            reasonCodes.push('TU_HOA_PROFILE_DEPENDENT', 'D3_CANH_KHOA_KY_DISPUTED');
        }
    } else if (indexed.canIndex === 7) {
        if (['thai_duong', 'thien_luong'].some((id) => zc.evalZoneIds.has(id))) {
            blockingContracts.push('D-3');
            reasonCodes.push('TU_HOA_PROFILE_DEPENDENT', 'D3_TAN_HOA_QUYEN_DISPUTED');
        }
    } else if (indexed.canIndex === 8) {
        if (topo.d3DisputedHooks.includes('Nhâm:') || zc.evalZoneIds.has('thien_phu') || zc.evalZoneIds.has('ta_phu')) {
            blockingContracts.push('D-3');
            reasonCodes.push('TU_HOA_PROFILE_DEPENDENT', 'AXIS_01_NHAM_HOA_KHOA_TA_PHU_VS_THIEN_PHU_DISPUTED');
        }
    } else if (indexed.canIndex === 4 && variant === 'VUONG_DINH_CHI') {
        if ((zc.evalZoneIds.has('huu_bat') || zc.evalZoneIds.has('thai_duong'))
            && !zc.tptcIds.has('tham_lang') && !zc.tptcIds.has('thai_am')) {
            blockingContracts.push('D-3');
            reasonCodes.push('TU_HOA_PROFILE_DEPENDENT', 'AXIS_01_VUONG_MAU_AUXILIARY_HOA_KHOA_UNVERIFIED');
        }
    }

    // D-2 unverified lexical formations (e.g. Đào Hoa Cổn on SYS_20).
    if (topo.systemId === 'SYS_20_tham_lang_liem_trinh_巳亥' && (zc.evalZoneIds.has('dao_hoa') || zc.evalZoneIds.has('hong_loan'))) {
        blockingContracts.push('D-2');
        reasonCodes.push('LEXICAL_DAO_HOA_CON_UNVERIFIED');
    }

    // STEP 2: Catalyst, Hard Breaker (BRK_01..07), and Conditional Modifier detection.
    const catalysts = [];
    let completeLucCatPairCount = 0;
    const singletonLucCatStars = [];

    for (const [idA, idB] of LUC_CAT_PAIRS) {
        const hasA = zc.tptcIds.has(idA) || zc.flankUnionIds.has(idA);
        const hasB = zc.tptcIds.has(idB) || zc.flankUnionIds.has(idB);
        if (hasA && hasB) {
            completeLucCatPairCount += 1;
            const isFlankPair = zc.isSplitFlankedBy(idA, idB);
            catalysts.push({
                catalystId: `PAIR_${idA.toUpperCase()}_${idB.toUpperCase()}`,
                category: 'LUC_CAT_SONG_KIEN',
                starIds: [idA, idB],
                zone: isFlankPair ? 'flank_split' : 'tam_phuong_tu_chinh',
            });
        } else if (hasA || hasB) {
            const singleId = hasA ? idA : idB;
            singletonLucCatStars.push(singleId);
            catalysts.push({
                catalystId: `SINGLE_${singleId.toUpperCase()}`,
                category: 'LUC_CAT_DON_KIEN',
                starIds: [singleId],
                zone: zc.targetIds.has(singleId) ? 'target' : (zc.tptcIds.has(singleId) ? 'tam_phuong_tu_chinh' : 'flank'),
            });
        }
    }

    if (zc.tptcIds.has('loc_ton')) {
        const starIds = zc.tptcIds.has('thien_ma') ? ['loc_ton', 'thien_ma'] : ['loc_ton'];
        catalysts.push({
            catalystId: starIds.length === 2 ? 'LOC_MA_GIAO_TRI' : 'LOC_TON_PRESENT',
            category: 'LOC_TON',
            starIds,
            zone: zc.targetIds.has('loc_ton') ? 'target' : 'tam_phuong_tu_chinh',
        });
    }

    const tamHoaInTptc = ['hoa_loc', 'hoa_quyen', 'hoa_khoa'].filter((id) => zc.tptcIds.has(id));
    if (tamHoaInTptc.length > 0) {
        catalysts.push({
            catalystId: 'TAM_HOA_CONGREGATION',
            category: 'TU_HOA_CAT',
            starIds: tamHoaInTptc,
            zone: 'tam_phuong_tu_chinh',
        });
    }

    // Reconciled with WF12-08 (`wave12FormationsExt.js`) & `sixty-star-systems-conditional-semantics.json:563,932`:
    // phuRing permanently seats Cự Môn at m1 (-1) and Thiên Lương at p1 (+1) around Thiên Tướng; Tài Ấm Giáp Ấn holds
    // via split-flanking (m1 hoa_loc/loc_ton + p1 thien_luong) or +1 co-resident (p1 thien_luong + hoa_loc/loc_ton).
    const taiAmSplit = zc.p1Ids.has('thien_luong') && (zc.m1Ids.has('hoa_loc') || zc.m1Ids.has('loc_ton'));
    const taiAmAdjacentCoResident = zc.p1Ids.has('thien_luong') && (zc.p1Ids.has('hoa_loc') || zc.p1Ids.has('loc_ton'));
    const hasTaiAmGiapAn = zc.targetIds.has('thien_tuong') && (taiAmSplit || taiAmAdjacentCoResident);
    if (hasTaiAmGiapAn) {
        const taiStars = ['hoa_loc', 'loc_ton'].filter((id) => zc.m1Ids.has(id) || zc.p1Ids.has(id));
        catalysts.push({
            catalystId: 'TAI_AM_GIAP_AN',
            category: 'THIEN_TUONG_FLANK',
            starIds: uniqueOrdered([...taiStars, 'thien_luong']),
            zone: taiAmSplit ? 'flank_split' : 'flank_adjacent_co_resident',
        });
    }

    const activeBreakers = [];
    const conditionalModifiers = [];

    // BRK_01: Lục Sát co-residency / Tam Phương assault.
    const targetLucSat = LUC_SAT_IDS.filter((id) => zc.targetIds.has(id));
    const tptcLucSat = LUC_SAT_IDS.filter((id) => zc.tptcIds.has(id));
    const vuongTriadHoaLinhTham = variant === 'VUONG_DINH_CHI'
        && zc.targetIds.has('tham_lang')
        && TU_MO_BRANCH_IDS.has(zc.b)
        && (zc.tptcIds.has('hoa_tinh') || zc.tptcIds.has('linh_tinh'));

    if (targetLucSat.length > 0 || tptcLucSat.length >= 2 || vuongTriadHoaLinhTham) {
        activeBreakers.push({
            breakerId: 'BRK_01_LUC_SAT',
            severity: 'HARD',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            starIds: targetLucSat.length > 0 ? targetLucSat : tptcLucSat,
            zone: targetLucSat.length > 0 ? 'target' : 'tam_phuong_tu_chinh',
            note: 'Luc Sat co-residency or multi-wing assault',
        });
    }

    // BRK_02: Hóa Kỵ / Thiên Hình assault & Hình Kỵ Giáp Ấn.
    const hasHinhKyGiapAn = zc.targetIds.has('thien_tuong')
        && ((zc.m1Ids.has('hoa_ky') && (zc.p1Ids.has('thien_hinh') || zc.p1Ids.has('kinh_duong')))
            || (zc.p1Ids.has('hoa_ky') && (zc.m1Ids.has('thien_hinh') || zc.m1Ids.has('kinh_duong'))));
    const targetHinhClash = zc.targetIds.has('thien_hinh')
        && (['liem_trinh', 'that_sat', 'tham_lang', 'kinh_duong', 'hoa_ky'].some((id) => zc.targetIds.has(id)));
    if (zc.tptcIds.has('hoa_ky') || hasHinhKyGiapAn || targetHinhClash) {
        const brk2Stars = [];
        if (zc.tptcIds.has('hoa_ky') || hasHinhKyGiapAn) brk2Stars.push('hoa_ky');
        if (zc.targetIds.has('thien_hinh') || (hasHinhKyGiapAn && zc.flankUnionIds.has('thien_hinh'))) brk2Stars.push('thien_hinh');
        if (hasHinhKyGiapAn && zc.flankUnionIds.has('kinh_duong')) brk2Stars.push('kinh_duong');
        activeBreakers.push({
            breakerId: 'BRK_02_KY_HINH_XUNG_PHA',
            severity: 'HARD',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            starIds: uniqueOrdered(brk2Stars),
            zone: hasHinhKyGiapAn ? 'flank_split' : (zc.targetIds.has('hoa_ky') || targetHinhClash ? 'target' : 'tam_phuong_tu_chinh'),
            note: hasHinhKyGiapAn ? 'Hinh Ky Giap An flanking Thien Tuong' : 'Hoa Ky or Thien Hinh structural clash',
        });
    }

    // BRK_03: Địa Không / Địa Kiếp — Bán Thiên Chiết Sí, Không Kiếp Giáp Cung, & Không Khố.
    const hasKhongKiepFlank = zc.isSplitFlankedBy('dia_khong', 'dia_kiep');
    const hasKhongKho = zc.targetIds.has('thien_phu')
        && (zc.targetIds.has('dia_khong') || zc.targetIds.has('dia_kiep'))
        && !zc.tptcIds.has('loc_ton') && !zc.tptcIds.has('hoa_loc');
    const hasBanThienChietSi = (targetPalace.functionId === 'menh' && zc.targetIds.has('dia_khong'))
        || (zc.tptcIds.has('dia_khong') && zc.tptcIds.has('dia_kiep'));
    if (hasKhongKiepFlank || hasKhongKho || hasBanThienChietSi) {
        const kkStars = ['dia_khong', 'dia_kiep'].filter((id) => zc.evalZoneIds.has(id));
        activeBreakers.push({
            breakerId: 'BRK_03_KHONG_KIEP_BAN_KHONG_CHIET_SI',
            severity: 'HARD',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            starIds: kkStars,
            zone: hasKhongKiepFlank ? 'flank_split' : (zc.targetIds.has('dia_khong') || zc.targetIds.has('dia_kiep') ? 'target' : 'tam_phuong_tu_chinh'),
            note: hasKhongKiepFlank ? 'Khong Kiep split-flank' : (hasKhongKho ? 'Thien Phu Khong Kho breach' : 'Dia Khong / Dia Kiep structural break'),
        });
    }

    // BRK_04: Lộc Phùng Xung Phá & Dương Đà Hiệp Kỵ.
    const hasLocInTargetOrTriad = zc.tptcIds.has('loc_ton') || zc.tptcIds.has('hoa_loc');
    const hasKyDirectOrOpp = zc.targetIds.has('hoa_ky') || zc.oppIds.has('hoa_ky');
    if (hasLocInTargetOrTriad && hasKyDirectOrOpp) {
        activeBreakers.push({
            breakerId: 'BRK_04_LOC_PHUNG_XUNG_PHA',
            severity: 'HARD',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            starIds: uniqueOrdered([
                ...(zc.tptcIds.has('loc_ton') ? ['loc_ton'] : []),
                ...(zc.tptcIds.has('hoa_loc') ? ['hoa_loc'] : []),
                'hoa_ky',
            ]),
            zone: zc.targetIds.has('loc_ton') && zc.targetIds.has('hoa_ky') ? 'target' : 'tam_phuong_tu_chinh',
            note: 'Loc Ton / Hoa Loc clashed by Hoa Ky',
        });
    }

    // BRK_05: Hóa Kỵ + Địa Không deepening break.
    if (zc.tptcIds.has('hoa_ky') && zc.tptcIds.has('dia_khong')) {
        activeBreakers.push({
            breakerId: 'BRK_05_HOA_KY_NHAP_KHONG',
            severity: 'HARD',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            starIds: ['hoa_ky', 'dia_khong'],
            zone: 'tam_phuong_tu_chinh',
            note: 'Hoa Ky combined with Dia Khong',
        });
    }

    // Conditional modifiers (weakening / asymmetry / T1 §3.47 Giải Thần wealth-dissipation).
    if ((targetPalace.functionId === 'tai_bach' || targetPalace.functionId === 'dien_trach') && zc.targetIds.has('giai_than')) {
        conditionalModifiers.push({
            modifierId: 'COND_T1_347_GIAI_THAN_WEALTH_DISSIPATION',
            axisCode: 'AXIS_12',
            starIds: ['giai_than'],
            note: 'T1 section 3.47 adverse wealth-dissipation clause for Giai Than in Tai Bach / Dien Trach',
        });
    }

    if (variant === 'VUONG_DINH_CHI') {
        if (completeLucCatPairCount === 0 && singletonLucCatStars.length > 0) {
            conditionalModifiers.push({
                modifierId: 'COND_VUONG_SINGLETON_LUC_CAT_DON_KIEN',
                axisCode: 'AXIS_11',
                starIds: singletonLucCatStars,
                note: 'Vuong Dinh Chi singleton Luc Cat (don kien) asymmetry without complete pair (song kien)',
            });
        }
        if (zc.targetIds.has('thien_phu') && !zc.tptcIds.has('loc_ton') && !zc.tptcIds.has('hoa_loc')) {
            conditionalModifiers.push({
                modifierId: 'COND_VUONG_THIEN_PHU_UNFILLED_VAULT',
                axisCode: 'AXIS_03',
                starIds: ['thien_phu'],
                note: 'Vuong Dinh Chi Thien Phu vault lacking Loc Ton or Hoa Loc in Tam Phuong Tu Chinh',
            });
        }
        if (zc.targetIds.has('thien_tuong') && !hasHinhKyGiapAn && !hasTaiAmGiapAn) {
            const flankPress = ['thien_hinh', 'kinh_duong', 'da_la'].filter((id) => zc.flankUnionIds.has(id));
            if (flankPress.length > 0 && !zc.targetIds.has('loc_ton')) {
                conditionalModifiers.push({
                    modifierId: 'COND_VUONG_THIEN_TUONG_FLANK_PRESSURE',
                    axisCode: 'AXIS_02',
                    starIds: flankPress,
                    note: 'Vuong Dinh Chi asymmetric penal/blade flank pressure on Thien Tuong',
                });
            }
        }
    }

    if (zc.targetIds.has('loc_ton') && tamHoaInTptc.length === 0 && completeLucCatPairCount === 0 && singletonLucCatStars.length === 0) {
        conditionalModifiers.push({
            modifierId: 'COND_CO_LOC_DUONG_DA_GIAP_LOC',
            axisCode: 'AXIS_11',
            starIds: ['loc_ton', 'kinh_duong', 'da_la'],
            note: 'Isolated Loc Ton flanked by Kinh Duong and Da La without Tam Hoa or Luc Cat support',
        });
    }

    if (activeBreakers.length === 0 && tptcLucSat.length === 1) {
        conditionalModifiers.push({
            modifierId: 'COND_SINGLE_LATERAL_SAT_IN_TRIAD',
            axisCode: 'AXIS_11',
            starIds: tptcLucSat,
            note: 'Single lateral Luc Sat star in external Tam Phuong wing without target co-residency',
        });
    }

    if (catalysts.length === 0 && activeBreakers.length === 0) {
        conditionalModifiers.push({
            modifierId: 'COND_UNASSISTED_NO_CATALYST',
            axisCode: 'AXIS_11',
            starIds: targetSummary.hostStarIds,
            note: 'Co Quan / unassisted major-star seat with zero Luc Cat, Loc Ton, or Tam Hoa catalysts',
        });
    }

    // STEP 3: Biến Cách transformation checks (TRANS_01..TRANS_05).
    const transformations = [];
    const transformedBreakerIds = new Set();

    // TRANS_01: Thất Sát Triều Đẩu + Địa Không/Địa Kiếp alone (primary W1 excludes Sát; secondary Biến Cách unverified -> UNRESOLVED).
    const hasOnlyKhongKiepOnTrieuDau = zc.targetIds.has('that_sat')
        && TRIEU_DAU_BRANCH_IDS.has(zc.b)
        && (zc.targetIds.has('dia_khong') || zc.targetIds.has('dia_kiep'))
        && !TU_SAT_IDS.some((id) => zc.targetIds.has(id))
        && !zc.tptcIds.has('hoa_ky')
        && (zc.tptcIds.has('loc_ton') || completeLucCatPairCount > 0 || singletonLucCatStars.length > 0);
    if (hasOnlyKhongKiepOnTrieuDau) {
        blockingContracts.push('DR-T20');
        reasonCodes.push('TRANS_01_SECONDARY_BIEN_CACH_GATED');
        claimClasses.push('UNRESOLVED_OR_GATED');
    }

    // TRANS_02: Hỏa Tham / Linh Tham in Tứ Mộ (Thìn/Tuất/Sửu/Mùi).
    if (zc.targetIds.has('tham_lang') && TU_MO_BRANCH_IDS.has(zc.b)) {
        const hoaLinhTarget = ['hoa_tinh', 'linh_tinh'].filter((id) => zc.targetIds.has(id));
        const hoaLinhTriad = ['hoa_tinh', 'linh_tinh'].filter((id) => zc.tptcIds.has(id));
        const triggersForVariant = variant === 'LUC_BAN_TRIEU' ? hoaLinhTarget.length > 0 : hoaLinhTriad.length > 0;
        const hasCounterSatOrKy = ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_ky'].some((id) => zc.tptcIds.has(id));
        const hasHinhCounter = variant === 'VUONG_DINH_CHI'
            ? zc.tptcIds.has('thien_hinh')
            : zc.targetIds.has('thien_hinh');

        if (triggersForVariant && !hasCounterSatOrKy && !hasHinhCounter) {
            transformations.push({
                transformId: 'TRANS_02_HOA_LINH_THAM',
                claimClass: 'PRIMARY_VERIFIED_WITNESS',
                sourceBreakerIds: ['BRK_01_LUC_SAT'],
                starIds: uniqueOrdered(['tham_lang', ...hoaLinhTriad]),
                note: 'Hoa Tinh / Linh Tinh with Tham Lang in Tu Mo cleanly transforms BRK_01_LUC_SAT into Bien Cach',
            });
            transformedBreakerIds.add('BRK_01_LUC_SAT');
            reasonCodes.push('TRANS_02_HOA_LINH_THAM_MATCHED');
        } else if (triggersForVariant && (hasCounterSatOrKy || hasHinhCounter)) {
            reasonCodes.push('TRANS_02_HOA_LINH_THAM_COUNTER_EXCLUDED');
        }
    }

    // TRANS_03: Mã Đầu Đới Tiễn / Đới Kiếm at Ngọ (branchId=7) with Kình Dương + Đồng/Tham + Bính/Mậu stem + Tam Hóa.
    // Must not transform when BRK_02 (Thiên Hình on target / Hình-Kỵ) or other Lục Sát in TPTC (resulting in >=2 TPTC Sát) co-occur.
    if (
        zc.b === 7
        && zc.targetIds.has('kinh_duong')
        && tptcLucSat.length === 1
        && (indexed.canIndex === 2 || indexed.canIndex === 4)
        && (zc.tptcIds.has('thien_dong') || zc.tptcIds.has('tham_lang'))
        && tamHoaInTptc.length > 0
        && !zc.targetIds.has('thien_hinh')
        && !zc.tptcIds.has('hoa_ky')
    ) {
        transformations.push({
            transformId: 'TRANS_03_MA_DAU_DOI_KIEM',
            claimClass: 'PRIMARY_VERIFIED_WITNESS',
            sourceBreakerIds: ['BRK_01_LUC_SAT'],
            starIds: uniqueOrdered(['kinh_duong', ...tamHoaInTptc]),
            note: 'W1 C:108-109 / D:88 Kinh Duong at Ngo with Dong/Tham on Binh/Mau stem and auspicious Hoa transforms BRK_01_LUC_SAT into Bien Cach (retaining durability caveat)',
        });
        transformedBreakerIds.add('BRK_01_LUC_SAT');
        reasonCodes.push('TRANS_03_MA_DAU_DOI_KIEM_MATCHED');
    }

    // TRANS_05: Nhật Nguyệt Phản Bối recovery (W1 G:136 / D:139) remains gated on D-1 brightness contract.
    if (
        (zc.targetIds.has('thai_duong') || zc.targetIds.has('thai_am'))
        && tamHoaInTptc.length > 0
        && tptcLucSat.length === 0
    ) {
        reasonCodes.push('TRANS_05_PHAN_BOI_RECOVERY_D1_GATED');
    }

    const untransformedHardBreaks = activeBreakers.filter((b) => !transformedBreakerIds.has(b.breakerId));

    // STEP 4: Cứu Giải restoration checks (RST_01..RST_04).
    const rescues = [];
    const guardrailsTriggered = [];

    if (untransformedHardBreaks.length > 0) {
        const isTaiOrDienWithGiaiThan = (targetPalace.functionId === 'tai_bach' || targetPalace.functionId === 'dien_trach')
            && zc.targetIds.has('giai_than');

        if (isTaiOrDienWithGiaiThan) {
            guardrailsTriggered.push('RST_04_VN_CUU_GIAI_AND_TUAN_TRIET_GUARDRAIL');
            reasonCodes.push('T1_347_GIAI_THAN_ADVERSE_IN_TAI_DIEN_NO_RESCUE');
        } else {
            // RST_01: W1 E:101 Thất Sát contained by Tử Vi / Thiên Tướng + Lộc Tồn in zone.
            // Irreversible breaks excluded: Không/Kiếp on target or both in TPTC, W1 E:100 Liêm+Sát+Kỵ on target, and BRK_04/BRK_05.
            const hasDualKhongKiepTptc = zc.tptcIds.has('dia_khong') && zc.tptcIds.has('dia_kiep');
            const hasIrreversibleLiemSatKy = zc.targetIds.has('liem_trinh') && zc.targetIds.has('hoa_ky');
            const canApplyRst01 = zc.targetIds.has('that_sat')
                && !zc.targetIds.has('dia_khong')
                && !zc.targetIds.has('dia_kiep')
                && !hasDualKhongKiepTptc
                && !hasIrreversibleLiemSatKy
                && !hasKyDirectOrOpp
                && !(zc.tptcIds.has('hoa_ky') && zc.tptcIds.has('dia_khong'))
                && (zc.tptcIds.has('tu_vi') || zc.tptcIds.has('thien_tuong'))
                && zc.tptcIds.has('loc_ton');
            if (canApplyRst01) {
                rescues.push({
                    ruleId: 'RST_01_TU_TUONG_LOC_TON_CONTAINMENT',
                    claimClass: 'PRIMARY_VERIFIED_WITNESS',
                    starIds: uniqueOrdered([
                        ...(zc.tptcIds.has('tu_vi') ? ['tu_vi'] : []),
                        ...(zc.tptcIds.has('thien_tuong') ? ['thien_tuong'] : []),
                        'loc_ton',
                    ]),
                    targetBreakerIds: untransformedHardBreaks.map((b) => b.breakerId),
                    note: 'W1 E:101 Tu Vi / Thien Tuong + Loc Ton structural containment over That Sat adversity',
                });
                reasonCodes.push('RST_01_TU_TUONG_LOC_TON_CONTAINMENT_APPLIED');
            }

            // RST_02: W1 F f40L Quyền / Lộc in Tam Phương mitigating Không Kiếp split-flank.
            const onlyKhongKiepFlankBreak = untransformedHardBreaks.length === 1
                && untransformedHardBreaks[0].breakerId === 'BRK_03_KHONG_KIEP_BAN_KHONG_CHIET_SI'
                && hasKhongKiepFlank
                && !zc.targetIds.has('dia_khong')
                && !zc.targetIds.has('dia_kiep');
            if (onlyKhongKiepFlankBreak && (zc.tptcIds.has('hoa_quyen') || zc.tptcIds.has('hoa_loc'))) {
                rescues.push({
                    ruleId: 'RST_02_QUYEN_LOC_AGAINST_KHONG_KIEP_FLANK',
                    claimClass: 'PRIMARY_VERIFIED_WITNESS',
                    starIds: ['hoa_quyen', 'hoa_loc'].filter((id) => zc.tptcIds.has(id)),
                    targetBreakerIds: ['BRK_03_KHONG_KIEP_BAN_KHONG_CHIET_SI'],
                    note: 'W1 F f40L Tam Phuong Quyen/Loc containment over Khong Kiep split-flank',
                });
                reasonCodes.push('RST_02_QUYEN_LOC_AGAINST_KHONG_KIEP_FLANK_APPLIED');
            }

            // RST_03: J2:671 solo Thiên Phủ in Tật Ách disaster relief (without erasing active Sát breaker).
            const canApplyRst03 = targetPalace.functionId === 'tat_ach'
                && targetSummary.hostStarIds.length === 1
                && targetSummary.hostStarIds[0] === 'thien_phu'
                && !zc.tptcIds.has('hoa_ky')
                && !hasKhongKho;
            if (canApplyRst03) {
                rescues.push({
                    ruleId: 'RST_03_THIEN_PHU_DISASTER_RELIEF_NOT_IMMUNITY',
                    claimClass: 'PRIMARY_VERIFIED_WITNESS',
                    starIds: ['thien_phu'],
                    targetBreakerIds: untransformedHardBreaks.map((b) => b.breakerId),
                    note: 'J2:671 solo Thien Phu in Tat Ach conditional relief while retaining active Sat breaker',
                });
                reasonCodes.push('RST_03_THIEN_PHU_TAT_ACH_RELIEF_APPLIED');
            }
        }
    }

    // STEP 5: Deterministic precedence (1. UNRESOLVED > 2. PHA_CACH_BROKEN > 3. CUU_GIAI_RESTORED > 4. BIEN_CACH > 5. PHA_CACH_CONDITIONAL > 6. THANH_CACH).
    let finalState;
    if (blockingContracts.length > 0) {
        finalState = 'UNRESOLVED';
        claimClasses.push('UNRESOLVED_OR_GATED');
    } else if (untransformedHardBreaks.length > 0 && rescues.length === 0) {
        finalState = 'PHA_CACH_BROKEN';
        for (const b of untransformedHardBreaks) reasonCodes.push(b.breakerId);
    } else if (untransformedHardBreaks.length > 0 && rescues.length > 0) {
        finalState = 'CUU_GIAI_RESTORED';
        for (const b of untransformedHardBreaks) reasonCodes.push(b.breakerId);
    } else if (transformations.length > 0) {
        finalState = 'BIEN_CACH';
    } else if (conditionalModifiers.length > 0) {
        finalState = 'PHA_CACH_CONDITIONAL';
        for (const m of conditionalModifiers) reasonCodes.push(m.modifierId);
    } else {
        finalState = 'THANH_CACH';
        reasonCodes.push('THANH_CACH_STRUCTURAL_MATCH');
    }

    const pipelineTrace = [
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[0], outcome: 'PASSED' },
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[1], outcome: blockingContracts.length > 0 ? 'GATED_OPEN_CONTRACT' : 'MATCH' },
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[2], outcome: activeBreakers.length > 0 ? 'BREAKERS_DETECTED' : (conditionalModifiers.length > 0 ? 'CONDITIONAL_MODIFIERS_DETECTED' : 'CLEAN') },
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[3], outcome: transformations.length > 0 ? 'TRANSFORMED' : 'NO_TRANSFORM' },
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[4], outcome: rescues.length > 0 ? 'RESTORED_WITH_BREAKERS_KEPT' : (guardrailsTriggered.length > 0 ? 'RESCUE_GUARDRAIL_BLOCKED' : 'NOT_APPLICABLE') },
        { stepId: TRUNG_CHAU_PIPELINE_STEPS[5], outcome: `EMITTED_${finalState}` },
    ];

    return emitFinalResult({
        variant,
        variantRequested: variant,
        state: finalState,
        systemId: topo.systemId,
        poleKey: topo.poleKey,
        target: targetSummary,
        corePredicateStatus: blockingContracts.length > 0 ? 'UNRESOLVED' : 'MATCH',
        catalysts,
        activeBreakers,
        conditionalModifiers,
        transformations,
        rescues,
        guardrailsTriggered,
        blockingContracts,
        reasonCodes,
        pipelineTrace,
        claimClasses,
    });
}

function detectApplicableDivergenceAxes(indexed, targetPalace, topo) {
    const zc = computeZoneContext(indexed, targetPalace);
    const matches = [];
    const addAxis = (axisCode, reason) => {
        const ax = FROZEN_DIVERGENCE_CATALOG.axesByCode[axisCode];
        if (!ax || matches.some((m) => m.axisCode === axisCode)) return;
        matches.push({
            axisIndex: ax.axisIndex,
            axisCode: ax.axisCode,
            axisId: ax.axisId,
            topic: ax.topic,
            lucBanTrieuClaimClass: ax.lucBanTrieu.claimClass,
            vuongDinhChiClaimClass: ax.vuongDinhChi.claimClass,
            unresolvedOrGatedClaimClass: ax.unresolvedOrGated.claimClass,
            reason,
        });
    };

    // AXIS_01: Nhâm Tứ Hóa (Tả Phù vs Thiên Phủ), Mậu Hữu Bật auxiliary objection, or Canh disputed Tứ Hóa.
    if (indexed.canIndex === 8) {
        addAxis('AXIS_01', 'Nham stem Hoa Khoa split (Ta Phu vs Thien Phu)');
    } else if (indexed.canIndex === 4 && (zc.evalZoneIds.has('huu_bat') || zc.evalZoneIds.has('thai_duong'))) {
        addAxis('AXIS_01', 'Mau stem auxiliary Huu Bat vs Thai Duong Hoa Khoa divergence');
    } else if (indexed.canIndex === 6) {
        addAxis('AXIS_01', 'Canh stem Khoa/Ky cross-school divergence');
    }

    // AXIS_02: Thiên Tướng flanking doctrine (Tài Ấm Giáp Ấn vs Hình Kỵ Giáp Ấn).
    if (zc.targetIds.has('thien_tuong') || zc.oppIds.has('thien_tuong')) {
        addAxis('AXIS_02', 'Thien Tuong flanking axis (Tai Am Giap An vs Hinh Ky Giap An)');
    }

    // AXIS_03: Thiên Phủ Không Khố / Lộ Khố & unfilled vault doctrine.
    if (zc.targetIds.has('thien_phu') || zc.tptcIds.has('thien_phu')) {
        addAxis('AXIS_03', 'Thien Phu vault fullness, Khong Kho, and Lo Kho evaluation');
    }

    // AXIS_04: Hỏa/Linh Tham transformation & breaking bounds.
    if (zc.targetIds.has('tham_lang') && (zc.tptcIds.has('hoa_tinh') || zc.tptcIds.has('linh_tinh'))) {
        addAxis('AXIS_04', 'Hoa Tinh / Linh Tinh with Tham Lang transformation and counter-exclusion bounds');
    }

    // AXIS_05: Liêm Tham Tỵ/Hợi (Đào Hoa Cổn) vs Dương Lương Xương Lộc.
    if (topo.systemId === 'SYS_20_tham_lang_liem_trinh_巳亥'
        || topo.systemId === 'SYS_06_thai_duong_thien_luong_卯酉'
        || (zc.tptcIds.has('thai_duong') && zc.tptcIds.has('thien_luong') && zc.tptcIds.has('van_xuong'))) {
        addAxis('AXIS_05', 'Liem Tham Ty/Hoi vs Duong Luong Xuong Loc structural axis');
    }

    // AXIS_06: Thạch Trung Ẩn Ngọc (Cự Môn Tý/Ngọ).
    if (topo.systemId === 'SYS_12_cu_mon_子午') {
        addAxis('AXIS_06', 'Cu Mon Ty/Ngo Thach Trung An Ngoc stem and transformation bounds');
    }

    // AXIS_07: Thái Âm & Thái Dương Phản Bối vs Đắc Viên.
    if (zc.targetIds.has('thai_duong') || zc.targetIds.has('thai_am')) {
        addAxis('AXIS_07', 'Thai Duong / Thai Am brightness, day-night, and Phan Boi axis');
    }

    // AXIS_08: 60 Tinh Hệ dual-pole framework vs Lục Bân Triệu star-branch taxonomy.
    if (topo.kind === 'POPULATED_SYSTEM') {
        addAxis('AXIS_08', '60 Tinh He dual-pole interaction vs star-branch taxonomy');
    }

    // AXIS_09: An Sao / Tử Vi Quyết nuances (leap month, Thương/Sứ, Thiên Không).
    if (indexed.isLeapMonth || zc.targetIds.has('thien_thuong') || zc.targetIds.has('thien_su') || zc.targetIds.has('thien_khong')) {
        addAxis('AXIS_09', 'An Sao placement nuances (leap month, Thuong/Su, or Thien Khong)');
    }

    // AXIS_10: Vô Chính Diệu treatment (borrowing, brightness retention, triad cascade).
    if (topo.kind === 'VCD_AXIS' || topo.pole.extEmpty > 0) {
        addAxis('AXIS_10', 'Vo Chinh Dieu opposite-palace borrowing and triad cascade geometry');
    }

    // AXIS_11: Lục Cát pair completeness (đơn kiến vs song kiến), Dương Đà Giáp Lộc, & branch flanks.
    const anyLucCat = LUC_CAT_PAIRS.some(([a, b]) => zc.evalZoneIds.has(a) || zc.evalZoneIds.has(b));
    if (anyLucCat || zc.targetIds.has('loc_ton') || zc.isSplitFlankedBy('dia_khong', 'dia_kiep')) {
        addAxis('AXIS_11', 'Luc Cat pair completeness (song kien vs don kien) and flanking');
    }

    // AXIS_12: Tứ Đại Không Vong, Cứu Giải bounds, & 3-Plate architecture.
    const isThreePlateSeat = targetPalace.functionId === 'menh'
        || targetPalace.functionId === 'phuc_duc'
        || Boolean(targetPalace.isThan);
    const hasKhongOrGiai = targetPalace.isTuan || targetPalace.isTriet
        || zc.targetIds.has('dia_khong') || zc.targetIds.has('thien_khong') || zc.targetIds.has('giai_than');
    if (isThreePlateSeat || hasKhongOrGiai) {
        addAxis('AXIS_12', 'Tu Dai Khong Vong, Cuu Giai bounds, and 3-Plate architecture');
    }

    return matches.sort((a, b) => a.axisIndex - b.axisIndex);
}

/**
 * Evaluates both 'LUC_BAN_TRIEU' and 'VUONG_DINH_CHI' side-by-side on a normalized B3 chart
 * without selecting a preferred variant or netting polarity.
 */
export function compareLucVuongVariantsOnChart(rawChart, rawTargetPalaceOrBranch) {
    if (arguments.length > 2) {
        const bypassedLuc = evaluateTrungChauFormationState(rawChart, rawTargetPalaceOrBranch, {
            variant: 'LUC_BAN_TRIEU',
            authority: true,
        });
        const bypassedVuong = evaluateTrungChauFormationState(rawChart, rawTargetPalaceOrBranch, {
            variant: 'VUONG_DINH_CHI',
            authority: true,
        });
        return deepFreeze({
            schema: 'b3.private.trung-chau-luc-vuong-chart-comparison/1',
            target: bypassedLuc.target,
            systemId: bypassedLuc.systemId,
            variants: {
                LUC_BAN_TRIEU: bypassedLuc,
                VUONG_DINH_CHI: bypassedVuong,
            },
            variantAgreement: false,
            stateAgreement: bypassedLuc.state === bypassedVuong.state,
            winnerSelected: null,
            preferredVariant: null,
            applicableAxisCodes: [],
            applicableAxisIds: [],
            applicableAxes: [],
            claimClasses: ['UNRESOLVED_OR_GATED'],
            blockingContracts: uniqueSorted([...bypassedLuc.blockingContracts, ...bypassedVuong.blockingContracts]),
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            netting: false,
            ...GOVERNANCE_LOCKS,
        });
    }

    const lucResult = evaluateTrungChauFormationState(rawChart, rawTargetPalaceOrBranch, {
        variant: 'LUC_BAN_TRIEU',
    });
    const vuongResult = evaluateTrungChauFormationState(rawChart, rawTargetPalaceOrBranch, {
        variant: 'VUONG_DINH_CHI',
    });

    let applicableAxes = [];
    let chartValid = false;
    const snappedChart = snapshotData(rawChart, INPUT_SNAPSHOT_LIMITS);
    const snappedTarget = snapshotData(rawTargetPalaceOrBranch, INPUT_SNAPSHOT_LIMITS);
    if (snappedChart.ok && snappedTarget.ok && isPlainRecord(snappedChart.value)) {
        const indexed = validateAndIndexChart(snappedChart.value);
        if (indexed.ok) {
            const targetPalace = resolveTargetPalace(snappedChart.value, snappedTarget.value);
            if (targetPalace) {
                chartValid = true;
                const topo = TOPOLOGY_BY_KEY.get(`${indexed.tuViBranchId}:${targetPalace.branchId}`);
                applicableAxes = detectApplicableDivergenceAxes(indexed, targetPalace, topo);
            }
        }
    }

    const stateAgreement = lucResult.state === vuongResult.state;
    const variantAgreement = chartValid
        && stateAgreement
        && sameStringArray(lucResult.blockingContracts, vuongResult.blockingContracts);

    const claimClasses = uniqueSorted([
        ...lucResult.claimClasses,
        ...vuongResult.claimClasses,
        ...applicableAxes.flatMap((ax) => [
            ax.lucBanTrieuClaimClass,
            ax.vuongDinhChiClaimClass,
            ax.unresolvedOrGatedClaimClass,
        ]),
    ]);

    return deepFreeze({
        schema: 'b3.private.trung-chau-luc-vuong-chart-comparison/1',
        target: lucResult.target,
        systemId: lucResult.systemId,
        variants: {
            LUC_BAN_TRIEU: lucResult,
            VUONG_DINH_CHI: vuongResult,
        },
        variantAgreement,
        stateAgreement,
        winnerSelected: null,
        preferredVariant: null,
        applicableAxisCodes: applicableAxes.map((ax) => ax.axisCode),
        applicableAxisIds: applicableAxes.map((ax) => ax.axisId),
        applicableAxes,
        claimClasses,
        blockingContracts: uniqueSorted([...lucResult.blockingContracts, ...vuongResult.blockingContracts]),
        reasonCodes: chartValid ? [] : uniqueOrdered([...lucResult.reasonCodes, ...vuongResult.reasonCodes]),
        netting: false,
        ...GOVERNANCE_LOCKS,
    });
}
