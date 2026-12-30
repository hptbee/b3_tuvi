// Sections of the private released-unit synthesis (increment 2). Contract: docs/engineering/M6_RELEASED_SYNTHESIS.md.
// Pure reference builders over the evidence releasedSynthesis.js already collected from the runtime-authorized loader:
// they add no unit, no reading and no conclusion. Labels are fixed Vietnamese headings, never generated text.
import { fileURLToPath } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../engine/palaceCatalog.js';
import { DK } from '../knowledge/semantics/domainContracts/contracts.js';

export const GAP_TEXT_VI = 'Chưa có luận giải được phát hành.';

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { types as utilTypes } from 'node:util';
import { branchIndexRelations } from '../engine/palaceRelation.js';
import { isBoundedPlainEnvelope, isPlainRecord, ownData, snapshotData } from '../knowledge/semantics/plainSnapshot.js';
import { v2ActiveStagedKeys } from '../knowledge/semantics/domainContracts/d245Contracts.js';
export { v2ActiveStagedKeys };
import {
    ATTRIBUTION_FIELDS,
    DETERMINATE_STATES,
    UNKNOWN_STATES,
    declaredContradictions,
    makeClaim,
    reviewBinding,
    synthesize as d4Synthesize,
    synthesisTextPrerequisites,
} from '../knowledge/semantics/domainContracts/d4Synthesis.js';
import { prepareFormationChart } from '../knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../knowledge/semantics/formationsV3/sources.js';
import { evaluateFormationBatch, FORMATION_DEFINITIONS_V1 } from '../knowledge/semantics/formationsV3/evaluate.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7, loadW1FormationSources, evaluateW1Formation } from '../knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_DEFINITIONS_W1_EXT_33,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    evaluateW1ExtFormation,
} from '../knowledge/semantics/formationsV3/catalogW1Ext.js';
import { tokenOf } from '../knowledge/v3Release/v3Content.js';
import { P3_FORMATION_BINDINGS } from '../knowledge/v3Release/v3Execution.js';
import { SHARED_DECLARATIVE_PHASE_SPECS, evaluateDynamicFormationLifecycle } from '../knowledge/semantics/formationsV3/lifecycleEngine.js';
import { evaluateSharedTinhHe60Deep, UNVARIANTED_SECONDARY_PALACES } from '../knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import { evaluateSharedTuHoaPhiTinh, findDatedEventProblems } from '../knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { PHASE_H3_DOCTRINAL_LOCKS, TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES } from '../time/sharedTemporalDisplay.js';
import {
    DERIVED_MAJOR_DECISION_KEY,
    DERIVED_MAJOR_FALLBACK_DECISION_KEY,
    DERIVED_MAJOR_UNIT_IDS,
    isDerivedMajorRecord,
} from './derivedMajorBasis.js';

// Synthesis DTOs contain repeated chart/evidence references and need a larger bound than individual leaves.
// Always inspect and copy plain data before evaluating it. Authority capabilities are opaque identity tokens
// and stay outside the snapshot; only the existing authority validator may recognize them.
const SYNTHESIS_BOUNDARY_LIMITS = Object.freeze({ nodes: 131072, depth: 48, keys: 4096, allowUndefined: true, preserveAliases: true });
export function synthesisData(value, fallback = null) {
    const copy = snapshotData(value, SYNTHESIS_BOUNDARY_LIMITS);
    return copy.ok && copy.value !== undefined ? copy.value : fallback;
}

const VALID_PALACE_FUNCTIONS = new Set(PALACE_FUNCTION_ORDER);
// Structural validation only; callers still snapshot the full chart before consuming it.
export function hasCompleteSynthesisPalaceRing(chart) {
    const palaces = safeOwnField(chart, 'palaces');
    if (safeOwnField(chart, 'ok') === false || !isPlainArrayBoundary(palaces) || palaces.length !== 12) return false;
    const functions = new Set(), branches = new Set();
    for (let i = 0; i < palaces.length; i++) {
        const palace = ownData(palaces, String(i)).value;
        const functionId = safeOwnField(palace, 'functionId');
        const branchId = safeOwnField(palace, 'branchId');
        const stars = safeOwnField(palace, 'stars');
        if (!VALID_PALACE_FUNCTIONS.has(functionId) || !Number.isInteger(branchId) || branchId < 1 || branchId > 12
            || functions.has(functionId) || branches.has(branchId) || !isPlainArrayBoundary(stars) || stars.length > 4096) return false;
        for (let j = 0; j < stars.length; j++) {
            const star = ownData(stars, String(j)).value;
            if (typeof safeOwnField(star, 'starId') !== 'string') return false;
        }
        functions.add(functionId);
        branches.add(branchId);
    }
    return true;
}

function sectionBoundary(rawOpts, build, fallback = {}) {
    if (!isPlainRecord(rawOpts)) return build(fallback);
    const keys = Reflect.ownKeys(rawOpts);
    if (keys.length > 64) return build(fallback);
    const data = Object.create(null);
    for (const key of keys) {
        if (key === 'authority') continue;
        const d = ownData(rawOpts, key);
        if (typeof key !== 'string' || !d.data) return build(fallback);
        data[key] = d.value;
    }
    const safe = synthesisData(data);
    if (!safe) return build(fallback);
    const authority = ownData(rawOpts, 'authority');
    safe.authority = authority.data ? authority.value : null;
    try {
        return build(safe);
    } catch {
        // Descriptor-safe plain data can still have the wrong shape (e.g., a number in place of an array).
        return build(fallback);
    }
}

/** Fixed headings for the evidence groups. They name a structural role; none states a conclusion or a weight. */
export const GROUP_LABELS_VI = Object.freeze({
    majorStarHosted: 'Luận giải theo chính tinh tọa thủ',
    supporting: 'Luận giải theo phụ tinh tọa thủ',
    countervailing: 'Các luận giải có chiều hướng trái ngược (giữ nguyên cả hai phía)',
    conditional: 'Luận giải áp dụng theo quyết định quy ước đã thông qua',
    unresolved: 'Mục chưa xác định được trên lá số này',
    periodDependent: 'Luận giải phụ thuộc vận hạn',
});

/** Fixed headings for the chart-level sections. */
export const SECTION_LABELS_VI = Object.freeze({
    menhThanCuc: 'Mệnh, Thân và Cục',
    phucTaiQuan: 'Liên hệ Phúc Đức, Tài Bạch và Quan Lộc',
    tamPhuongTuChinh: 'Liên hệ Tam phương Tứ chính',
    formationLinkage: 'Cách cục (chỉ ghi nhận cấu trúc, chưa có luận giải)',
    crossReferences: 'Tham chiếu chéo giữa các cung',
    countervailing: 'Các luận giải có chiều hướng trái ngược',
    gaps: 'Các mục chưa có luận giải được phát hành',
    unresolved: 'Các mục chưa xác định',
    attributionSummary: 'Tổng hợp nguồn dẫn và quy ước áp dụng',
    temporalReadiness: 'Trạng thái sẵn sàng tầng vận hạn',
    limitations: 'Giới hạn và các cổng quy ước chưa mở',
    generalKnowledge: 'Kiến thức chung về sao',
    calculatedFacts: 'Dữ kiện tính toán trên lá số',
});

/** Fixed labels for source polarity, copied from the record, never aggregated. */
export const POLARITY_LABELS_VI = Object.freeze({
    favourable: 'Sách ghi theo chiều thuận lợi',
    unfavourable: 'Sách ghi theo chiều bất lợi',
    mixed: 'Sách ghi có cả hai chiều',
    neutral: 'Sách ghi không nêu chiều thuận hay bất lợi',
});

const sourceAttributionOf = (e) => {
    const c = e?.content;
    if (typeof c?.attributionVi === 'string' && c.attributionVi.length > 0) return c.attributionVi;
    if (typeof e?.attributionVi === 'string' && e.attributionVi.length > 0) return e.attributionVi;
    if (typeof c?.sourceDisclosureVi === 'string' && c.sourceDisclosureVi.length > 0) return c.sourceDisclosureVi;
    if (typeof e?.sourceDisclosureVi === 'string' && e.sourceDisclosureVi.length > 0) return e.sourceDisclosureVi;
    if (typeof c?.provenance?.noteVi === 'string' && c.provenance.noteVi.length > 0) return c.provenance.noteVi;
    return 'UNSPECIFIED_SOURCE';
};

const attributionOf = (e) => ({
    evidenceId: e.evidenceId, unitId: e.unitId ?? null, contentDigest: e.contentDigest ?? null, starId: e.starId ?? null,
    attributionVi: typeof e.content?.attributionVi === 'string' ? e.content.attributionVi : (typeof e?.attributionVi === 'string' ? e.attributionVi : null),
    sourceDisclosureVi: typeof e.content?.sourceDisclosureVi === 'string' ? e.content.sourceDisclosureVi : (typeof e?.sourceDisclosureVi === 'string' ? e.sourceDisclosureVi : null),
});

/**
 * Countervailing group for one palace: present only when source-favourable and source-unfavourable released units
 * coexist. Every side is kept with its source attribution; mixed units are listed beside them. No winner, no netting,
 * and opposite polarity alone is not a contradiction (D4-R2).
 */
export function countervailingGroup(evidence, functionId) {
    const side = (p) => evidence.filter((e) => e.sourcePolarity === p).map(attributionOf);
    const favourable = side('favourable'), unfavourable = side('unfavourable');
    if (!favourable.length || !unfavourable.length) return null;
    const mixed = side('mixed'), neutral = side('neutral');
    // Every source polarity present in the palace is listed (neutral included), so the group omits no released unit.
    // Only favourable + unfavourable coexistence forms the group; mixed and neutral units are listed beside the two sides.
    const bySourcePolarity = Object.fromEntries([['favourable', favourable], ['unfavourable', unfavourable], ['mixed', mixed], ['neutral', neutral]]
        .filter(([, v]) => v.length).map(([k, v]) => [k, v.map((a) => a.evidenceId)]));
    return {
        groupId: `countervailing:${functionId}`, functionId, basis: 'OPPOSITE_SOURCE_POLARITY',
        labelVi: GROUP_LABELS_VI.countervailing,
        bySourcePolarity,
        sides: { favourable, unfavourable, ...(mixed.length ? { mixed } : {}), ...(neutral.length ? { neutral } : {}) },
        sideLabelsVi: { favourable: POLARITY_LABELS_VI.favourable, unfavourable: POLARITY_LABELS_VI.unfavourable,
            ...(mixed.length ? { mixed: POLARITY_LABELS_VI.mixed } : {}), ...(neutral.length ? { neutral: POLARITY_LABELS_VI.neutral } : {}) },
        contradiction: false, winner: null, netting: false, bothSidesKept: true,
    };
}

/**
 * One entry per released unit, chart-wide. `homeFunctionId` is where the unit is cited in full; every other mention
 * (tam phương tứ chính, pair peer, chart section, a second selection that surfaced the same unit) is a cross-reference.
 */
const unitFamilyOf = (unitId) => (typeof unitId === 'string' ? unitId.split(':')[0] || 'UNKNOWN' : 'UNKNOWN');

export const OD_MAJ_DERIVED_01_KEY = DERIVED_MAJOR_DECISION_KEY;
export const OD_MAJ_FALLBACK_01_KEY = DERIVED_MAJOR_FALLBACK_DECISION_KEY;
export const OD_SUP_DERIVED_01_KEY = 'MDC-LEVELC/1#OD-SUP-DERIVED-01';
export const OD_SUP_FALLBACK_01_KEY = 'MDC-LEVELC/2#OD-SUP-FALLBACK-01';
export const OD_MAJ_DERIVED_UNIT_IDS = DERIVED_MAJOR_UNIT_IDS;

/**
 * Classifies a served V3 unit's rule basis with strict `derivedMajorBasis.js` canonical identity.
 * Explicitly preserves `MDC-LEVELC-MAJOR/1#OD-MAJ-DERIVED-01` and `MDC-LEVELC-MAJOR/2#OD-MAJ-FALLBACK-01`
 * (and the 8 derived Major cells) as `derived_rule` rather than collapsing all Major Stars into `classical_rule`.
 */
export function classifyUnitRuleBasis(entry) {
    const servedUnder = Array.isArray(entry?.servedUnder)
        ? entry.servedUnder
        : (Array.isArray(entry?.decisionsServedUnder) ? entry.decisionsServedUnder : []);
    const explicitRegime = entry?.content?.regime ?? entry?.regime ?? null;
    if (
        isDerivedMajorRecord({
            unitId: entry?.unitId ?? null,
            candidateId: entry?.candidateId ?? null,
            servedUnder,
        })
        || (entry?.hostCategory === 'chinh_tinh' && (explicitRegime === 'derived_rule' || explicitRegime === 'derived_fallback'))
    ) {
        const isMajFallback = servedUnder.includes(OD_MAJ_FALLBACK_01_KEY) || explicitRegime === 'derived_fallback';
        return {
            ruleBasis: 'derived_rule',
            ruleBasisSource: isMajFallback ? 'OD_MAJ_FALLBACK_01' : 'OD_MAJ_DERIVED_01',
            isDerivedMajorRule: true,
            derivedDecisionKey: isMajFallback ? OD_MAJ_FALLBACK_01_KEY : OD_MAJ_DERIVED_01_KEY,
        };
    }
    if (explicitRegime === 'explicit_rule') {
        return {
            ruleBasis: 'classical_rule',
            ruleBasisSource: 'EXPLICIT_CLASSICAL_RULE',
            isDerivedMajorRule: false,
            derivedDecisionKey: null,
        };
    }
    if (explicitRegime === 'formation_peer') {
        return {
            ruleBasis: 'formation_peer',
            ruleBasisSource: 'FORMATION_PEER',
            isDerivedMajorRule: false,
            derivedDecisionKey: null,
        };
    }
    const hasSupDerivedKey = servedUnder.includes(OD_SUP_DERIVED_01_KEY);
    const hasSupFallbackKey = servedUnder.includes(OD_SUP_FALLBACK_01_KEY);
    if (hasSupDerivedKey || hasSupFallbackKey || explicitRegime === 'derived_rule' || explicitRegime === 'derived_fallback') {
        const derivedDecisionKey = hasSupFallbackKey ? OD_SUP_FALLBACK_01_KEY : (hasSupDerivedKey ? OD_SUP_DERIVED_01_KEY : null);
        const ruleBasisSource = hasSupFallbackKey ? 'OD_SUP_FALLBACK_01' : (hasSupDerivedKey ? 'OD_SUP_DERIVED_01' : (explicitRegime === 'derived_fallback' ? 'MDC_LEVELC2_FALLBACK' : 'OD_SUP_DERIVED_01'));
        return {
            ruleBasis: 'derived_rule',
            ruleBasisSource,
            isDerivedMajorRule: false,
            derivedDecisionKey,
        };
    }
    return {
        ruleBasis: 'classical_rule',
        ruleBasisSource: 'CLASSICAL_RULE',
        isDerivedMajorRule: false,
        derivedDecisionKey: null,
    };
}

export function buildEvidenceIndex(palaces, crossPalace, sectionCitations, alsoSurfaced) {
    const index = new Map();
    for (const p of palaces) for (const e of p.evidence) {
        const basis = classifyUnitRuleBasis(e);
        index.set(e.evidenceId, {
            evidenceId: e.evidenceId, unitId: e.unitId, candidateId: e.candidateId ?? null, contentDigest: e.contentDigest,
            homeFunctionId: p.functionId, palace: p.functionId, palaceId: p.functionId,
            starId: e.starId ?? null, hostCategory: e.hostCategory ?? null, sourcePolarity: e.sourcePolarity ?? 'UNKNOWN',
            servedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : null,
            decisionsServedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : [],
            ruleBasis: basis.ruleBasis,
            ruleBasisSource: basis.ruleBasisSource,
            isDerivedMajorRule: basis.isDerivedMajorRule,
            derivedDecisionKey: basis.derivedDecisionKey,
            unitFamily: unitFamilyOf(e.unitId),
            sourceAttribution: sourceAttributionOf(e),
            attributionVi: typeof e.content?.attributionVi === 'string' ? e.content.attributionVi : (typeof e?.attributionVi === 'string' ? e.attributionVi : null),
            sourceDisclosureVi: typeof e.content?.sourceDisclosureVi === 'string' ? e.content.sourceDisclosureVi : (typeof e?.sourceDisclosureVi === 'string' ? e.sourceDisclosureVi : null),
            citedBy: [],
        });
    }
    const cite = (evidenceId, ref) => {
        const entry = index.get(evidenceId);
        if (entry && !entry.citedBy.some((c) => c.functionId === ref.functionId && c.via === ref.via)) entry.citedBy.push(ref);
    };
    for (const c of crossPalace) {
        for (const t of c.tamPhuongEvidence) for (const id of t.evidenceIds) cite(id, { functionId: c.functionId, via: 'TAM_PHUONG_TU_CHINH' });
        for (const pp of c.pairPeers) if (pp.peerServed) cite(pp.peerEvidenceId, { functionId: c.functionId, via: 'PAIR_PEER' });
    }
    for (const [section, ids] of Object.entries(sectionCitations)) for (const id of ids) cite(id, { functionId: null, via: `SECTION:${section}` });
    for (const s of alsoSurfaced) cite(s.evidenceId, { functionId: s.functionId, via: 'SECOND_SELECTION', starId: s.starId });
    return [...index.values()].map((e) => ({ ...e, citedBy: e.citedBy.sort((a, b) => `${a.via}|${a.functionId}`.localeCompare(`${b.via}|${b.functionId}`)), fullCitationCount: 1 }));
}

const evidenceOf = (byFn, fn) => byFn?.[fn]?.evidence ?? [];
const evidenceIdsOf = (byFn, fn) => evidenceOf(byFn, fn).map((e) => e.evidenceId);
const citedUnitOf = (e, fn, extra = {}) => ({
    unitId: e.unitId ?? null,
    evidenceId: e.evidenceId ?? null,
    starId: e.starId ?? null,
    palace: fn,
    palaceId: fn,
    contentDigest: e.contentDigest ?? null,
    sourcePolarity: e.sourcePolarity ?? 'UNKNOWN',
    sourceAttribution: sourceAttributionOf(e),
    decisionsServedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : [],
    ...extra,
});
const slot = (byFn, fn, extra = {}) => {
    const ev = evidenceOf(byFn, fn);
    const evidenceIds = ev.map((e) => e.evidenceId);
    const citedUnitIds = ev.map((e) => e.unitId).filter(Boolean);
    const contentDigests = ev.map((e) => e.contentDigest).filter(Boolean);
    const citedUnits = ev.map((e) => citedUnitOf(e, fn));
    return {
        functionId: fn,
        evidenceIds,
        citedUnitIds,
        contentDigests,
        citedUnits,
        hasReleasedReading: evidenceIds.length > 0,
        coverageStatus: evidenceIds.length > 0 ? 'RELEASED_CITED' : 'UNRELEASED_GAP',
        ...(evidenceIds.length ? {} : { gapTextVi: GAP_TEXT_VI }),
        ...extra,
    };
};

const hostedStarsOf = (chartPalace, byFnPalace, category) => {
    const stars = Array.isArray(byFnPalace?.structure?.stars) ? byFnPalace.structure.stars : (Array.isArray(chartPalace?.stars) ? chartPalace.stars : []);
    return stars.filter((s) => s.category === category && s.hosted !== false).map((s) => s.starId);
};

/** Mệnh–Thân–Cục: calculated facts and references to released units of the Mệnh and Thân host palaces only. */
export function buildMenhThanCuc(chart, byFn) {
    const menh = chart?.palaces?.find((p) => p.isMenh || p.functionId === 'menh') ?? null;
    const than = chart?.palaces?.find((p) => p.isThan) ?? null;
    const menhSlot = slot(byFn, 'menh', {
        branchId: menh?.branchId ?? null,
        branchName: menh?.branchName ?? null,
        hostedMajorStarIds: hostedStarsOf(menh, byFn?.menh, 'chinh_tinh'),
        hostedSupportingStarIds: hostedStarsOf(menh, byFn?.menh, 'phu_tinh'),
    });
    const thanSlot = than
        ? slot(byFn, than.functionId, {
            branchId: than.branchId ?? null,
            branchName: than.branchName ?? null,
            overlay: true,
            coLocatedWithMenh: Boolean(than.isMenh),
            thanCuFunctionId: than.functionId,
            hostedMajorStarIds: hostedStarsOf(than, byFn?.[than.functionId], 'chinh_tinh'),
            hostedSupportingStarIds: hostedStarsOf(than, byFn?.[than.functionId], 'phu_tinh'),
        })
        : {
            functionId: null, thanCuFunctionId: null, branchId: null, branchName: null,
            evidenceIds: [], citedUnitIds: [], contentDigests: [], citedUnits: [],
            hostedMajorStarIds: [], hostedSupportingStarIds: [],
            hasReleasedReading: false, coverageStatus: 'UNRELEASED_GAP', gapTextVi: GAP_TEXT_VI, overlay: true, coLocatedWithMenh: false,
        };
    const citedUnitMap = new Map();
    for (const u of menhSlot.citedUnits) citedUnitMap.set(u.unitId, { ...u, roles: ['MENH'] });
    for (const u of thanSlot.citedUnits) {
        if (citedUnitMap.has(u.unitId)) citedUnitMap.get(u.unitId).roles.push('THAN');
        else citedUnitMap.set(u.unitId, { ...u, roles: ['THAN'] });
    }
    return {
        labelVi: SECTION_LABELS_VI.menhThanCuc,
        governsIsNeverOccupies: true,
        hostingPolicy: 'OCCUPIES_ONLY_GOVERNS_NEVER_OCCUPIES',
        menh: menhSlot,
        than: thanSlot,
        cuc: {
            cuc: chart?.cuc ? { name: chart.cuc.name ?? null, number: chart.cuc.number ?? null } : null,
            banMenh: chart?.banMenh ?? null, menhCucRelation: chart?.cucKhacMenh ?? null,
            factStatus: 'CALCULATED', evidenceIds: [], citedUnitIds: [], contentDigests: [],
            hasReleasedReading: false, gapTextVi: GAP_TEXT_VI,
            interpretation: null, interpretiveStatus: 'NO_RELEASED_UNIT',
        },
        // Thân cư, Mệnh–Cục and Chủ Mệnh/Chủ Thân have no released unit: facts only, never a reading.
        governingStars: {
            chuMenh: chart?.chuMenh ?? null,
            chuThan: chart?.chuThan ?? null,
            occupiesPalace: false,
            policy: 'GOVERNS_IS_NEVER_OCCUPIES',
            interpretiveStatus: 'CALCULATED_FACT_ONLY_NOT_HOSTED_STAR',
        },
        chuMenh: chart?.chuMenh ?? null, chuThan: chart?.chuThan ?? null,
        structuralAlignment: {
            menhFunctionId: 'menh',
            thanCuFunctionId: than?.functionId ?? null,
            coLocatedWithMenh: Boolean(than?.isMenh),
            cucName: chart?.cuc?.name ?? null,
            cucNumber: chart?.cuc?.number ?? null,
            menhCucRelation: chart?.cucKhacMenh ?? null,
            governsNeverOccupiesEnforced: true,
        },
        citedUnitIds: [...citedUnitMap.keys()],
        citedUnits: [...citedUnitMap.values()],
        causalRelation: 'NOT_ASSERTED', interpretation: null,
    };
}

/** Phúc–Tài–Quan: released-unit references per palace and computed geometry only. */
export function buildPhucTaiQuanLinkage(byFn) {
    const rel = (fn) => byFn?.[fn]?.structure?.relations ?? null;
    const menhTamHop = rel('menh')?.tamHop ?? [];
    const triadPalaceIds = ['phuc_duc', 'tai_bach', 'quan_loc'];
    const frameIds = ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'];
    const palaces = frameIds.map((fn) => slot(byFn, fn));
    const byPalace = Object.fromEntries(palaces.map((s) => [s.functionId, s]));
    const triadPalaces = triadPalaceIds.map((fn) => byPalace[fn]);
    const coveredTriadPalaceIds = triadPalaces.filter((p) => p.hasReleasedReading).map((p) => p.functionId);
    const uncoveredTriadPalaceIds = triadPalaces.filter((p) => !p.hasReleasedReading).map((p) => p.functionId);
    const triadCitedUnits = triadPalaces.flatMap((p) => p.citedUnits);
    const allFrameCitedUnits = palaces.flatMap((p) => p.citedUnits);
    return {
        labelVi: SECTION_LABELS_VI.phucTaiQuan,
        palaces,
        triadPalaceIds,
        triadPalaces,
        byPalace,
        coverageSummary: {
            coveredTriadPalaceIds,
            uncoveredTriadPalaceIds,
            triadCoveredCount: coveredTriadPalaceIds.length,
            triadTotalPalaces: 3,
            triadCoverageStatus: coveredTriadPalaceIds.length === 3
                ? 'FULL_TRIAD_COVERED'
                : coveredTriadPalaceIds.length > 0
                    ? 'PARTIAL_TRIAD_COVERED'
                    : 'NO_TRIAD_RELEASED_UNITS',
        },
        citedUnitIds: [...new Set(triadCitedUnits.map((u) => u.unitId))],
        contentDigests: [...new Set(triadCitedUnits.map((u) => u.contentDigest))],
        citedUnits: triadCitedUnits,
        allFrameCitedUnitIds: [...new Set(allFrameCitedUnits.map((u) => u.unitId))],
        geometry: {
            taiQuanInMenhTamHop: ['tai_bach', 'quan_loc'].every((fn) => menhTamHop.includes(fn)),
            phucDucOpposite: rel('phuc_duc')?.xungChieu ?? null,
            phucDucTamHop: rel('phuc_duc')?.tamHop ?? [],
            relation: 'GEOMETRY_ONLY',
        },
        causalRelation: 'NOT_ASSERTED', method: 'NONE', interpretation: null,
    };
}

// ---- formationsV3 structural linkage ------------------------------------------------------------------------------
const FORMATION_DEFINITIONS_BY_ID = new Map(FORMATION_DEFINITIONS_V1.map((d) => [d.definitionId, d]));
const ALL_W1_EXT_FORMATION_DEFS = Object.freeze([
    ...FORMATION_DEFINITIONS_W1_EXT_33,
    ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    ...FORMATION_DEFINITIONS_SCOPE007_MING_W1,
]);
const ALL_TRUSTED_FORMATION_DEFS = Object.freeze([
    ...TRUSTED_FORMATION_DEFINITIONS,
    ...FORMATION_DEFINITIONS_W1_PURE_7,
    ...ALL_W1_EXT_FORMATION_DEFS,
]);
export const TRUSTED_FORMATION_DEFINITIONS_BY_ID = Object.freeze(
    Object.assign(Object.create(null), Object.fromEntries(ALL_TRUSTED_FORMATION_DEFS.map((d) => [d.definitionId, d]))),
);
const SHA256_HEX_RE = /^[a-f0-9]{64}$/i;
const CANONICAL_P3_FORMATION_BINDINGS = P3_FORMATION_BINDINGS;
let cachedReleasedP3FormationCatalog = null;
let cachedReleasedP3FormationUnitsCatalog = null;
function loadReleasedP3FormationCatalogs() {
    if (cachedReleasedP3FormationCatalog && cachedReleasedP3FormationUnitsCatalog) {
        return {
            byDefinitionId: cachedReleasedP3FormationCatalog,
            byUnitId: cachedReleasedP3FormationUnitsCatalog,
        };
    }
    const unitsByDef = new Map();
    const byUnitId = Object.create(null);
    try {
        const raw = JSON.parse(readFileSync(new URL('../knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'));
        const candidates = Array.isArray(raw?.candidates) ? raw.candidates : [];
        const byCandidateId = new Map(candidates.map((c) => [c?.candidateId, c]));
        for (const [unitId, binding] of Object.entries(CANONICAL_P3_FORMATION_BINDINGS)) {
            const def = Object.hasOwn(TRUSTED_FORMATION_DEFINITIONS_BY_ID, binding.definitionId)
                ? TRUSTED_FORMATION_DEFINITIONS_BY_ID[binding.definitionId]
                : null;
            if (!def || def.formationId !== binding.formationId) continue;
            const candidate = byCandidateId.get(tokenOf(unitId));
            if (!candidate || candidate.publication !== 'released') continue;
            if (typeof candidate.contentDigest !== 'string' || !SHA256_HEX_RE.test(candidate.contentDigest)) continue;
            const attributionVi = candidate.publicContent?.attributionVi;
            if (typeof attributionVi !== 'string' || !attributionVi.length) continue;
            const unitRecord = Object.freeze({
                unitId,
                candidateId: candidate.candidateId,
                definitionId: binding.definitionId,
                formationId: binding.formationId,
                anchorPalaceId: binding.anchorPalaceId ?? null,
                contentDigest: candidate.contentDigest,
                sourceAttribution: attributionVi,
                publication: 'released',
            });
            byUnitId[unitId] = unitRecord;
            let list = unitsByDef.get(binding.definitionId);
            if (!list) {
                list = [];
                unitsByDef.set(binding.definitionId, list);
            }
            list.push(unitRecord);
        }
    } catch {
        // Fail closed: empty catalogs if canonical release artifact cannot be loaded.
    }
    const byDefinitionId = Object.create(null);
    for (const [definitionId, unitList] of unitsByDef.entries()) {
        const primary = unitList[0];
        byDefinitionId[definitionId] = Object.freeze({
            ...primary,
            units: Object.freeze([...unitList]),
        });
    }
    cachedReleasedP3FormationCatalog = Object.freeze(byDefinitionId);
    cachedReleasedP3FormationUnitsCatalog = Object.freeze(byUnitId);
    return {
        byDefinitionId: cachedReleasedP3FormationCatalog,
        byUnitId: cachedReleasedP3FormationUnitsCatalog,
    };
}
/**
 * Independently trusted released P3 formation catalog derived from the canonical V3 release artifact
 * (`backend/src/knowledge/v3Release/v3-release.v1.json`) and canonical `v3Execution.js` bindings across
 * `catalogV1` + `catalogW1` + `catalogW1Ext` (all released P3 formation definitions, excluding WITHHELD records).
 * Never reads private experimental modules. Fails closed to an empty frozen lookup object if the canonical artifact is unreadable.
 */
export function getReleasedP3FormationCatalog() {
    return loadReleasedP3FormationCatalogs().byDefinitionId;
}
/**
 * Unit-keyed released P3 formation catalog (1 entry per released `P3:formation:*` unitId, preserving
 * anchor-palace-specific sibling units that share a structural `definitionId`). Strictly excludes WITHHELD records.
 */
export function getReleasedP3FormationUnitsCatalog() {
    return loadReleasedP3FormationCatalogs().byUnitId;
}
export function matchTrustedReleasedFormation({ formationId, definitionId, contentDigest, sourceAttribution, unitId } = {}) {
    if (typeof definitionId !== 'string' || !definitionId.length) return null;
    if (typeof formationId !== 'string' || !formationId.length) return null;
    if (typeof contentDigest !== 'string' || !SHA256_HEX_RE.test(contentDigest)) return null;
    if (typeof sourceAttribution !== 'string' || !sourceAttribution.length) return null;
    const catalog = getReleasedP3FormationCatalog();
    const trustedEntry = Object.hasOwn(catalog, definitionId) ? catalog[definitionId] : null;
    if (!trustedEntry) return null;
    const candidates = Array.isArray(trustedEntry.units) && trustedEntry.units.length > 0
        ? trustedEntry.units
        : [trustedEntry];
    for (const candidate of candidates) {
        if (formationId !== candidate.formationId) continue;
        if (contentDigest !== candidate.contentDigest) continue;
        if (sourceAttribution !== candidate.sourceAttribution) continue;
        if (typeof unitId === 'string' && unitId.length > 0 && unitId !== candidate.unitId) continue;
        return candidate;
    }
    return null;
}
const LIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'CONTESTED']);
const D2_REQUIRED_KEYS = Object.freeze(['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT']);
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
let trustedFormationSources = null;
let w1FormationSources = null;
const TRUSTED_V1V2_DEF_IDS = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
const TRUSTED_W1_DEF_IDS = new Set(FORMATION_DEFINITIONS_W1_PURE_7.map((d) => d.definitionId));
const TRUSTED_W1_EXT_DEF_IDS = new Set(ALL_W1_EXT_FORMATION_DEFS.map((d) => d.definitionId));
function mapTrustedFormationResult(r) {
    const def = TRUSTED_FORMATION_DEFINITIONS_BY_ID[r.definitionId] ?? FORMATION_DEFINITIONS_BY_ID.get(r.definitionId);
    const matchedAnchors = Array.isArray(r.matchedAnchors)
        ? [...r.matchedAnchors]
        : (r.status === 'APPLIES' ? [...(def?.anchors ?? [])] : []);
    return {
        definitionId: r.definitionId,
        formationId: r.formationId ?? def?.formationId ?? null,
        name: def?.name ?? null,
        usage: r.usage ?? def?.usage ?? (def?.cohort ? 'source_bound' : null),
        status: r.status,
        anchors: [...(def?.anchors ?? [])],
        matchedAnchors,
        reasonCodes: [...(r.reasonCodes ?? [])],
    };
}
export function evaluateTrustedReleasedFormationsOnChart(chart, definitionIds) {
    if (!Array.isArray(definitionIds) || definitionIds.length === 0) return { status: 'NOT_EVALUABLE', results: [] };
    const validIds = [...new Set(definitionIds.filter((id) => typeof id === 'string' && Object.hasOwn(TRUSTED_FORMATION_DEFINITIONS_BY_ID, id)))];
    if (validIds.length === 0) return { status: 'NOT_EVALUABLE', results: [] };
    const v1v2Ids = validIds.filter((id) => TRUSTED_V1V2_DEF_IDS.has(id));
    const w1Ids = validIds.filter((id) => TRUSTED_W1_DEF_IDS.has(id));
    const w1ExtIds = validIds.filter((id) => TRUSTED_W1_EXT_DEF_IDS.has(id));
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prepared.valid) return { status: 'NOT_EVALUABLE', results: [] };
    const byId = new Map();
    if (v1v2Ids.length > 0) {
        if (!trustedFormationSources) trustedFormationSources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
        const batch = evaluateFormationBatch(v1v2Ids, prepared.handle, {
            definitions: TRUSTED_FORMATION_DEFINITIONS,
            conventions: TRUSTED_FORMATION_CONVENTIONS,
            sources: trustedFormationSources,
        });
        if (!batch.valid) return { status: 'NOT_EVALUABLE', results: [] };
        for (const r of batch.results) byId.set(r.definitionId, mapTrustedFormationResult(r));
    }
    if (w1Ids.length > 0) {
        if (!w1FormationSources) w1FormationSources = loadW1FormationSources(REPO_ROOT, FORMATION_DEFINITIONS_W1_PURE_7);
        for (const id of w1Ids) {
            const r = evaluateW1Formation(id, prepared.handle, { sources: w1FormationSources });
            if (!r || r.status === 'NOT_EVALUABLE') return { status: 'NOT_EVALUABLE', results: [] };
            byId.set(id, mapTrustedFormationResult(r));
        }
    }
    if (w1ExtIds.length > 0) {
        for (const id of w1ExtIds) {
            const r = evaluateW1ExtFormation(id, prepared.handle);
            if (!r || r.status === 'NOT_EVALUABLE') return { status: 'NOT_EVALUABLE', results: [] };
            byId.set(id, mapTrustedFormationResult(r));
        }
    }
    return {
        status: 'EVALUATED',
        results: validIds.map((id) => byId.get(id)).filter(Boolean),
    };
}
const cached = (chart) => {
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prepared.valid) return { status: 'NOT_EVALUABLE', reasonCodes: [prepared.errors?.[0]?.code ?? 'UNPREPARED_CHART'], results: [] };
    const releasedIds = Object.keys(getReleasedP3FormationCatalog());
    const v1v2Ids = [...new Set([
        ...FORMATION_DEFINITIONS_V1.map((d) => d.definitionId),
        ...releasedIds.filter((id) => TRUSTED_V1V2_DEF_IDS.has(id)),
    ])];
    const w1Ids = releasedIds.filter((id) => TRUSTED_W1_DEF_IDS.has(id));
    const w1ExtIds = releasedIds.filter((id) => TRUSTED_W1_EXT_DEF_IDS.has(id));
    if (!trustedFormationSources) trustedFormationSources = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const batch = evaluateFormationBatch(v1v2Ids, prepared.handle, {
        definitions: TRUSTED_FORMATION_DEFINITIONS,
        conventions: TRUSTED_FORMATION_CONVENTIONS,
        sources: trustedFormationSources,
    });
    if (!batch.valid) return { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_BATCH_INVALID'], results: [] };
    const results = batch.results.map(mapTrustedFormationResult);
    if (w1Ids.length > 0) {
        if (!w1FormationSources) w1FormationSources = loadW1FormationSources(REPO_ROOT, FORMATION_DEFINITIONS_W1_PURE_7);
        for (const id of w1Ids) {
            const r = evaluateW1Formation(id, prepared.handle, { sources: w1FormationSources });
            if (!r || r.status === 'NOT_EVALUABLE') {
                return { status: 'NOT_EVALUABLE', reasonCodes: ['W1_FORMATION_EVAL_FAILED'], results: [] };
            }
            results.push(mapTrustedFormationResult(r));
        }
    }
    if (w1ExtIds.length > 0) {
        for (const id of w1ExtIds) {
            const r = evaluateW1ExtFormation(id, prepared.handle);
            if (!r || r.status === 'NOT_EVALUABLE') {
                return { status: 'NOT_EVALUABLE', reasonCodes: ['W1_EXT_FORMATION_EVAL_FAILED'], results: [] };
            }
            results.push(mapTrustedFormationResult(r));
        }
    }
    return { status: 'EVALUATED', reasonCodes: [], results };
};
export const getCachedFormationEvaluator = () => cached;
/** Default evaluator: the registered formationsV3 V1 definitions on an engine-cast chart. */
export async function defaultFormationEvaluator() {
    return cached;
}

/**
 * Deterministic linkage hook for authorized released formations.
 * Fails closed (`status: 'INACTIVE_PENDING_D2_AND_RELEASE', releasedFormationIds: [], citedUnitIds: []`)
 * whenever any D-2 decision key (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`) is inactive, structural evaluation
 * is not `EVALUATED` with a trusted `APPLIES` match, or no independently trusted digest-bound released P3
 * formation record matches the chart's served units. Never emits unsourced formation prose.
 */
export function buildControlledFormationLinkage(formationLinkage, active = null, evidenceIndex = [], releasedFormations = []) {
    const safeLinkage = synthesisData(formationLinkage, null);
    const safeActive = synthesisData(active, null);
    const safeEvidenceIndex = synthesisData(evidenceIndex, []);
    const safeReleasedFormations = synthesisData(releasedFormations, []);
    const keys = Array.isArray(safeActive) ? new Set(safeActive) : null;
    const d2Active = Boolean(keys && D2_REQUIRED_KEYS.every((k) => keys.has(k)));
    const structuralEvaluationStatus = isPlainRecord(safeLinkage) && safeLinkage.status === 'EVALUATED' ? 'EVALUATED' : 'NOT_EVALUABLE';
    const servedUnitIds = new Set(
        (Array.isArray(safeEvidenceIndex) ? safeEvidenceIndex : [])
            .map((e) => (isPlainRecord(e) ? e.unitId : null))
            .filter((u) => typeof u === 'string' && u.length > 0),
    );
    const appliedByDef = new Map();
    if (structuralEvaluationStatus === 'EVALUATED' && Array.isArray(safeLinkage?.items)) {
        for (const item of safeLinkage.items) {
            if (!isPlainRecord(item) || item.status !== 'APPLIES') continue;
            const defId = item.definitionId;
            const formId = item.formationId;
            if (typeof defId !== 'string' || !defId.length || typeof formId !== 'string' || !formId.length) continue;
            const trustedDef = Object.hasOwn(TRUSTED_FORMATION_DEFINITIONS_BY_ID, defId)
                ? TRUSTED_FORMATION_DEFINITIONS_BY_ID[defId]
                : null;
            if (!trustedDef || trustedDef.formationId !== formId) continue;
            appliedByDef.set(defId, formId);
        }
    }
    const linkedFormations = [];
    const seenDefinitions = new Set();
    if (
        d2Active
        && structuralEvaluationStatus === 'EVALUATED'
        && appliedByDef.size > 0
        && Array.isArray(safeReleasedFormations)
        && safeReleasedFormations.length > 0
    ) {
        for (const candidate of safeReleasedFormations) {
            if (!isPlainRecord(candidate)) continue;
            if (candidate.publication !== 'released') continue;
            const trusted = matchTrustedReleasedFormation({
                formationId: candidate.formationId,
                definitionId: candidate.definitionId,
                contentDigest: candidate.contentDigest,
                sourceAttribution: candidate.sourceAttribution,
            });
            if (!trusted) continue;
            if (seenDefinitions.has(trusted.definitionId)) continue;
            if (appliedByDef.get(trusted.definitionId) !== trusted.formationId) continue;
            if (!Array.isArray(candidate.citedUnitIds) || candidate.citedUnitIds.length === 0) continue;
            const unitIds = [];
            const seenUnitIds = new Set();
            let allServed = true;
            for (const u of candidate.citedUnitIds) {
                if (typeof u !== 'string' || !u.length || !servedUnitIds.has(u)) {
                    allServed = false;
                    break;
                }
                if (!seenUnitIds.has(u)) {
                    seenUnitIds.add(u);
                    unitIds.push(u);
                }
            }
            if (!allServed || !unitIds.length) continue;
            seenDefinitions.add(trusted.definitionId);
            linkedFormations.push({
                formationId: trusted.formationId,
                definitionId: trusted.definitionId,
                contentDigest: trusted.contentDigest,
                citedUnitIds: [...unitIds],
                sourceAttribution: trusted.sourceAttribution,
                unsourcedProseAllowed: false,
            });
        }
    }
    const releasedFormationIds = linkedFormations.map((f) => f.formationId);
    const citedUnitIds = [...new Set(linkedFormations.flatMap((f) => f.citedUnitIds))];
    return {
        status: linkedFormations.length > 0 ? 'ACTIVE_LINKED' : 'INACTIVE_PENDING_D2_AND_RELEASE',
        releasedFormationIds,
        citedUnitIds,
        d2Active,
        linkedFormations,
        structuralEvaluationStatus,
        d2Authority: isPlainRecord(safeLinkage) ? (safeLinkage.d2Authority ?? null) : null,
        unsourcedProseAllowed: false,
        interpretationAllowed: false,
        interpretation: null,
    };
}

/**
 * Structure only: each registered definition with its status and anchor palaces, interpretationAllowed false. Any failure
 * is NOT_EVALUABLE, never a negative. `palaceLinks` lists, per function palace, the live definitions anchored there.
 */
export function buildFormationLinkage(chart, evaluator, active = null) {
    let raw;
    chart = deepFreezeValue(synthesisData(chart));
    active = synthesisData(active);
    try {
        raw = typeof evaluator === 'function' && !utilTypes.isProxy(evaluator)
            ? synthesisData(evaluator(chart)) : null;
    } catch { raw = null; }
    if (!raw || !Array.isArray(raw.results) || !raw.results.every((r) => isPlainRecord(r)
        && ['anchors', 'matchedAnchors', 'reasonCodes'].every((key) => r[key] == null || Array.isArray(r[key])))
        || (raw.reasonCodes != null && !Array.isArray(raw.reasonCodes))) {
        raw = { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_EVALUATOR_UNAVAILABLE'], results: [] };
    }
    const items = raw.results.map((r) => ({
        definitionId: r.definitionId, formationId: r.formationId ?? null, name: r.name ?? null, usage: r.usage ?? null, status: r.status,
        anchors: [...(r.anchors ?? [])], matchedAnchors: [...(r.matchedAnchors ?? [])], reasonCodes: [...(r.reasonCodes ?? [])],
        structureOnly: true, interpretationAllowed: false, interpretation: null,
    }));
    const palaceLinks = Object.fromEntries(safePlainRecordArray(chart?.palaces).filter((p) => VALID_PALACE_FUNCTIONS.has(p.functionId)).map((p) => [p.functionId, items.filter((f) => LIVE.has(f.status) && f.anchors.includes(p.functionId))
        .map((f) => ({ definitionId: f.definitionId, usage: f.usage, status: f.status, anchorMatched: f.matchedAnchors.includes(p.functionId), interpretationAllowed: false }))]));
    const keys = Array.isArray(active) ? new Set(active) : null;
    const d2Status = (key) => (!keys ? 'UNKNOWN_NO_CAPABILITY' : keys.has(key) ? 'ACTIVE' : 'NOT_ADOPTED');
    const d2Authority = {
        contract: 'D2-FORMATION-AUTHORITY/v1',
        decisions: {
            struct: { decision: 'MDC-D2/1#D2-STRUCT', status: d2Status('MDC-D2/1#D2-STRUCT') },
            digest: { decision: 'MDC-D2/1#D2-DIGEST', status: d2Status('MDC-D2/1#D2-DIGEST') },
            unit: { decision: 'MDC-D2/1#D2-UNIT', status: d2Status('MDC-D2/1#D2-UNIT') },
        },
        proseEligibility: 'WITHHELD',
    };
    return {
        labelVi: SECTION_LABELS_VI.formationLinkage, status: raw.status, reasonCodes: [...(raw.reasonCodes ?? [])],
        scope: 'REGISTERED_V1_DEFINITIONS_NATAL', items, palaceLinks,
        d2Authority,
        releaseLinkage: {
            status: 'INACTIVE_PENDING_D2_AND_RELEASE',
            releasedFormationIds: [],
            citedUnitIds: [],
        },
        releasedFormationIds: [],
        citedUnitIds: [],
        interpretationAllowed: false, interpretation: null,
    };
}

/**
 * Helper to compute explicit countervailing polarity pairs across a set of cited units (e.g., within a multi-palace section).
 * Surfaces every pair where a `favourable` unit coexists with an `unfavourable` or `mixed` unit, without netting or scoring.
 */
export function buildSectionCountervailingPairs(sectionName, citedUnits) {
    const seen = new Set();
    const byPolarity = {
        favourable: [],
        unfavourable: [],
        mixed: [],
        neutral: [],
    };
    const favSides = [];
    const counterSides = [];
    const toSide = (u) => Object.freeze({
        unitId: u.unitId,
        evidenceId: u.evidenceId,
        starId: u.starId,
        palace: u.palace ?? u.palaceId,
        sourcePolarity: u.sourcePolarity,
        contentDigest: u.contentDigest,
        sourceAttribution: u.sourceAttribution,
    });
    for (const u of citedUnits ?? []) {
        if (!u?.unitId || seen.has(u.unitId)) continue;
        seen.add(u.unitId);
        const pol = u.sourcePolarity;
        if (pol === 'favourable') {
            byPolarity.favourable.push(u.unitId);
            favSides.push(toSide(u));
        } else if (pol === 'unfavourable') {
            byPolarity.unfavourable.push(u.unitId);
            counterSides.push(toSide(u));
        } else if (pol === 'mixed') {
            byPolarity.mixed.push(u.unitId);
            counterSides.push(toSide(u));
        } else if (pol === 'neutral') {
            byPolarity.neutral.push(u.unitId);
        }
    }
    const pairs = [];
    for (let i = 0; i < favSides.length; i += 1) {
        const f = favSides[i];
        for (let j = 0; j < counterSides.length; j += 1) {
            const c = counterSides[j];
            if (f.unitId === c.unitId) continue;
            pairs.push({
                pairId: `cv:${sectionName}:${f.unitId}|${c.unitId}`,
                section: sectionName,
                favourable: f,
                countervailing: c,
                polarities: [f.sourcePolarity, c.sourcePolarity],
                crossPalace: f.palace !== c.palace,
                contradiction: false,
                netted: false,
                winner: null,
                bothSidesPreserved: true,
            });
        }
    }
    const polaritiesPresent = Object.entries(byPolarity).filter(([, ids]) => ids.length > 0).map(([k]) => k);
    return {
        section: sectionName,
        hasCountervailingPolarity: pairs.length > 0,
        hasStrictOppositePolarity: byPolarity.favourable.length > 0 && byPolarity.unfavourable.length > 0,
        polaritiesPresent,
        byPolarity,
        countervailingPairs: pairs,
        netting: false,
        bothSidesKept: true,
        winner: null,
    };
}

/**
 * Tam phương tứ chính linkage for one focal function palace (default: Mệnh).
 * Pure reference and geometry view: cites evidenceIds of bản cung, xung chiếu and tam hợp palaces without
 * combining, weighting or asserting causation (D4-R5, D4-R6).
 */
export function buildTamPhuongTuChinhLinkage(byFn, functionId = 'menh') {
    const focal = byFn?.[functionId];
    const rel = focal?.structure?.relations ?? null;
    const xungChieuFn = rel?.xungChieu ?? null;
    const tamHopFns = (rel?.tamHop ?? []).filter(Boolean);
    const tamPhuongFns = (rel?.tamPhuongTuChinh ?? []).filter(Boolean);
    const readingOrderHint = functionId === 'tu_tuc'
        ? { sourceRef: 'J2:601-603', sequence: ['tu_tuc', ...(xungChieuFn ? [xungChieuFn] : []), ...tamHopFns], role: 'PRESENTATION_ORDER_METADATA_ONLY' }
        : functionId === 'tat_ach'
            ? { sourceRef: 'J2:664', sequence: ['menh', 'tat_ach'], role: 'PRESENTATION_ORDER_METADATA_ONLY' }
            : null;
    const banCung = slot(byFn, functionId, { relationRole: 'BAN_CUNG' });
    const xungChieu = xungChieuFn ? slot(byFn, xungChieuFn, { relationRole: 'XUNG_CHIEU' }) : null;
    const tamHop = tamHopFns.map((fn) => slot(byFn, fn, { relationRole: 'TAM_HOP' }));
    const frameSlots = [banCung, ...tamHop, ...(xungChieu ? [xungChieu] : [])];
    const byPalace = Object.fromEntries(frameSlots.map((s) => [s.functionId, s]));
    const citedUnits = frameSlots.flatMap((s) => s.citedUnits.map((u) => ({ ...u, relationRole: s.relationRole })));
    const countervailingPolarity = buildSectionCountervailingPairs('tamPhuongTuChinh', citedUnits);
    return {
        labelVi: SECTION_LABELS_VI.tamPhuongTuChinh,
        focalFunctionId: functionId,
        framePalaceIds: [functionId, ...tamPhuongFns],
        banCung,
        xungChieu,
        tamHop,
        byPalace,
        tamPhuongTuChinhPalaces: [functionId, ...tamPhuongFns],
        citedUnitIds: [...new Set(citedUnits.map((u) => u.unitId))],
        contentDigests: [...new Set(citedUnits.map((u) => u.contentDigest))],
        citedUnits,
        countervailingPolarity,
        readingOrderHint,
        geometry: {
            xungChieu: xungChieuFn,
            tamHop: tamHopFns,
            giap: (rel?.giap ?? []).filter(Boolean),
            relation: 'GEOMETRY_ONLY',
        },
        causalRelation: 'NOT_ASSERTED',
        method: 'NONE',
        interpretation: null,
    };
}

/**
 * Chart-wide attribution & convention-dependency summary over `evidenceIndex` (D4-R4, D4-CX4).
 * Groups evidence references by verbatim `attributionVi` and by `servedUnder` decision key without merging claims.
 */
export function buildAttributionSummary(evidenceIndex) {
    const byAttributionMap = new Map();
    const byDecisionMap = new Map();
    const byRuleBasis = { classical_rule: [], derived_rule: [], formation_peer: [] };
    const derivedMajorRuleUnitIds = [];
    const derivedSupportingRuleUnitIds = [];
    for (const item of evidenceIndex) {
        const key = item.attributionVi ?? 'UNATTRIBUTED';
        if (!byAttributionMap.has(key)) {
            byAttributionMap.set(key, { attributionVi: item.attributionVi ?? null, sourceDisclosureVi: item.sourceDisclosureVi ?? null, evidenceIds: [] });
        }
        byAttributionMap.get(key).evidenceIds.push(item.evidenceId);
        for (const dec of item.servedUnder ?? []) {
            if (!byDecisionMap.has(dec)) byDecisionMap.set(dec, []);
            byDecisionMap.get(dec).push(item.evidenceId);
        }
        const basis = item.ruleBasis ? item : { ...item, ...classifyUnitRuleBasis(item) };
        const bucketKey = byRuleBasis[basis.ruleBasis] ? basis.ruleBasis : 'classical_rule';
        byRuleBasis[bucketKey].push(item.evidenceId);
        if (basis.isDerivedMajorRule) derivedMajorRuleUnitIds.push(item.unitId);
        else if (basis.ruleBasis === 'derived_rule') derivedSupportingRuleUnitIds.push(item.unitId);
    }
    return {
        labelVi: SECTION_LABELS_VI.attributionSummary,
        totalReleasedUnits: evidenceIndex.length,
        byAttribution: [...byAttributionMap.values()],
        byDecisionKey: Object.fromEntries([...byDecisionMap.entries()].sort(([a], [b]) => a.localeCompare(b))),
        byRuleBasis,
        derivedMajorRuleUnitIds,
        derivedSupportingRuleUnitIds,
        precedencePolicy: 'EXPLICIT_RULE_OVERRIDES_DERIVED_RULE_NO_MAJOR_COLLAPSE',
        crossSourceMerge: 'FORBIDDEN',
        method: 'NONE',
    };
}

/**
 * Complete digest-bound evidence attribution record for every released unit cited in the synthesis.
 * Explicitly binds `unitId`, `starId`, `palace`, `contentDigest`, `sourceAttribution`, and `decisionsServedUnder`.
 */
export function buildEvidenceAttribution(evidenceIndex, sectionUnitIds = {}) {
    const sectionSets = Object.entries(sectionUnitIds ?? {})
        .filter(([, ids]) => Array.isArray(ids))
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([sec, ids]) => [sec, new Set(ids)]);
    const entries = (evidenceIndex ?? []).map((item) => {
        const citedInSections = [];
        for (let i = 0; i < sectionSets.length; i += 1) {
            if (sectionSets[i][1].has(item.unitId)) citedInSections.push(sectionSets[i][0]);
        }
        const decisionsServedUnder = Array.isArray(item.decisionsServedUnder)
            ? [...item.decisionsServedUnder]
            : (Array.isArray(item.servedUnder) ? [...item.servedUnder] : []);
        const basis = item.ruleBasis ? item : classifyUnitRuleBasis(item);
        return {
            unitId: item.unitId,
            evidenceId: item.evidenceId,
            candidateId: item.candidateId ?? null,
            starId: item.starId ?? null,
            palace: item.homeFunctionId ?? item.palace ?? null,
            palaceId: item.homeFunctionId ?? item.palaceId ?? null,
            homeFunctionId: item.homeFunctionId ?? null,
            hostCategory: item.hostCategory ?? null,
            ruleBasis: basis.ruleBasis,
            ruleBasisSource: basis.ruleBasisSource ?? null,
            isDerivedMajorRule: Boolean(basis.isDerivedMajorRule),
            derivedDecisionKey: basis.derivedDecisionKey ?? null,
            sourcePolarity: item.sourcePolarity ?? 'UNKNOWN',
            contentDigest: item.contentDigest ?? null,
            sourceAttribution: item.sourceAttribution ?? item.attributionVi ?? item.sourceDisclosureVi ?? 'UNSPECIFIED_SOURCE',
            attributionVi: item.attributionVi ?? null,
            sourceDisclosureVi: item.sourceDisclosureVi ?? null,
            decisionsServedUnder,
            servedUnder: Array.isArray(item.servedUnder) ? [...item.servedUnder] : null,
            citedInSections,
            citedBy: Array.isArray(item.citedBy) ? [...item.citedBy] : [],
        };
    });
    const byUnitId = Object.fromEntries(entries.map((e) => [e.unitId, e]));
    const byPalace = {};
    const byDecisionKey = {};
    for (const e of entries) {
        if (e.palace) {
            if (!byPalace[e.palace]) byPalace[e.palace] = [];
            byPalace[e.palace].push(e.unitId);
        }
        for (const dec of e.decisionsServedUnder) {
            if (!byDecisionKey[dec]) byDecisionKey[dec] = [];
            byDecisionKey[dec].push(e.unitId);
        }
    }
    return {
        totalCitedUnits: entries.length,
        allDigestBound: entries.every((e) => typeof e.contentDigest === 'string' && e.contentDigest.length > 0),
        crossSourceMerge: 'FORBIDDEN',
        entries,
        units: entries,
        byUnitId,
        byPalace,
        byDecisionKey,
    };
}

/**
 * Unresolved and countervailing conditions across Mệnh–Thân–Cục, Phúc–Tài–Quan, Tam Phương Tứ Chính, and all 12 palaces.
 * Surfaces both favourable and unfavourable/mixed polarities without netting or numerical scoring, plus unresolved/unreleased notices.
 */
export function buildUnresolvedAndCountervailing(palaces, menhThanCuc, phucTaiQuan, tamPhuongTuChinh, active = null) {
    const palaceList = Array.isArray(palaces) ? palaces : [];
    const byFnLocal = Object.fromEntries(palaceList.filter((p) => p?.functionId).map((p) => [p.functionId, p]));
    const allServedCitedUnits = palaceList.flatMap((p) => (p?.evidence ?? []).map((e) => citedUnitOf(e, p.functionId)));
    const chartWideAll12Palaces = buildSectionCountervailingPairs('chartWideAll12Palaces', allServedCitedUnits);
    const chartWideCountervailingPairs = chartWideAll12Palaces.countervailingPairs;
    const tamPhuongTuChinhByPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((fn) => {
        const p = byFnLocal[fn];
        const tptc = p?.tamPhuongTuChinhLinkage ?? (p ? buildTamPhuongTuChinhLinkage(byFnLocal, fn) : null);
        const cp = tptc?.countervailingPolarity ?? buildSectionCountervailingPairs(`tamPhuongTuChinh:${fn}`, []);
        return [fn, {
            focalFunctionId: fn,
            framePalaceIds: Array.isArray(tptc?.framePalaceIds) ? [...tptc.framePalaceIds] : [fn],
            citedUnitIds: Array.isArray(tptc?.citedUnitIds) ? [...tptc.citedUnitIds] : [],
            hasCountervailingPolarity: Boolean(cp.hasCountervailingPolarity),
            hasStrictOppositePolarity: Boolean(cp.hasStrictOppositePolarity),
            polaritiesPresent: [...(cp.polaritiesPresent ?? [])],
            byPolarity: cp.byPolarity,
            countervailingPairs: cp.countervailingPairs,
            netting: false,
            polarityNetting: 'FORBIDDEN',
            numericScoring: 'FORBIDDEN',
            bothSidesKept: true,
            winner: null,
        }];
    }));
    const nonMenhTptcCountervailingPalaces = PALACE_FUNCTION_ORDER.filter(
        (fn) => fn !== 'menh' && tamPhuongTuChinhByPalace[fn]?.hasCountervailingPolarity
    );
    const mtcPairs = buildSectionCountervailingPairs('menhThanCuc', menhThanCuc?.citedUnits ?? []);
    const ptqFrameUnits = (phucTaiQuan?.palaces ?? []).flatMap((p) => p.citedUnits ?? []);
    const ptqPairs = buildSectionCountervailingPairs('phucTaiQuan', ptqFrameUnits);
    const tptcPairs = (tamPhuongTuChinh?.countervailingPolarity?.section === 'tamPhuongTuChinh'
        ? tamPhuongTuChinh.countervailingPolarity
        : null) ?? buildSectionCountervailingPairs('tamPhuongTuChinh', tamPhuongTuChinh?.citedUnits ?? []);
    const bySection = {
        menhThanCuc: mtcPairs,
        phucTaiQuan: ptqPairs,
        tamPhuongTuChinh: tptcPairs,
        chartWideAll12Palaces,
    };
    const countervailingPairs = [
        ...mtcPairs.countervailingPairs,
        ...ptqPairs.countervailingPairs,
        ...tptcPairs.countervailingPairs,
    ];
    const palaceCountervailingGroups = palaceList.flatMap((p) => p.groups?.countervailing ?? []);
    const unresolvedConditions = (palaces ?? []).flatMap((p) => (p.groups?.unresolved ?? []).map((u) => ({
        palace: p.functionId,
        functionId: p.functionId,
        ...u,
    })));
    const undeterminedUnits = unresolvedConditions.filter((u) => u.kind === 'AUTHORIZED_RECORD_UNDETERMINED');
    const unreleasedPalaceNotices = (palaces ?? []).filter((p) => !(p.evidence?.length > 0)).map((p) => ({
        palace: p.functionId,
        functionId: p.functionId,
        status: 'UNRELEASED_OR_NO_APPLICABLE_UNIT',
        textVi: GAP_TEXT_VI,
        voChinhDieu: Boolean(p.structure?.voChinhDieu),
    }));
    const temporalBoundary = buildTemporalBoundaryDisclosure({ activeAuthorityKeys: active });
    return {
        hasCountervailingPairs: countervailingPairs.length > 0
            || palaceCountervailingGroups.length > 0
            || nonMenhTptcCountervailingPalaces.length > 0
            || chartWideCountervailingPairs.length > 0,
        countervailingPairs,
        chartWideCountervailing: chartWideAll12Palaces,
        chartWideCountervailingPairs,
        tamPhuongTuChinhByPalace,
        nonMenhTptcCountervailingPalaces,
        bySection,
        palaceCountervailingGroups,
        unresolvedConditions,
        undeterminedUnits,
        unreleasedPalaceNotices,
        temporalBoundary,
        netting: false,
        polarityNetting: 'FORBIDDEN',
        numericScoring: 'FORBIDDEN',
        bothSidesKept: true,
        winner: null,
    };
}

export const D4_GOVERNANCE_GUARD = Object.freeze({
    unrestrictedProseAllowed: false,
    numericScoringAllowed: false,
    polarityNettingAllowed: false,
    requiresReleasedDigestBoundEvidence: true,
});

export const D4_SUMMARY_V1_KEY = DK.D4_SUMMARY_V1 ?? 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1';
const SHA256_HEX_RX = /^[a-f0-9]{64}$/;
const PUBLIC_SUMMARY_WITHHELD = Object.freeze({ availability: 'withheld', interpretation: null, method: 'NONE' });

export function buildD4ContractBoundary(active = null, authority = null) {
    active = synthesisData(active);
    const known = Array.isArray(active);
    const staged = v2ActiveStagedKeys(authority);
    const d4Active = Boolean((known && active.includes(DK.D4_A)) || staged.has(DK.D4_A));
    const entailmentActive = Boolean((known && active.includes(DK.D4_ENTAILMENT_V1)) || staged.has(DK.D4_ENTAILMENT_V1));
    const summaryActive = staged.has(D4_SUMMARY_V1_KEY);
    return {
        contract: 'D4-SYNTHESIS-METHOD/v1',
        decision: 'MDC-D4/1#D4-A',
        status: !known && !staged.size ? 'UNKNOWN_NO_CAPABILITY' : d4Active ? 'ACTIVE' : 'NOT_ADOPTED',
        d4Active,
        entailmentContract: 'MDC-D4-ENTAIL/1',
        entailmentDecision: DK.D4_ENTAILMENT_V1,
        entailmentActive,
        entailmentContractStatus: entailmentActive ? 'ACTIVE' : 'NOT_ADOPTED',
        summaryContract: 'MDC-D4-SUMMARY/1',
        summaryDecision: D4_SUMMARY_V1_KEY,
        summaryActive,
        summaryContractStatus: summaryActive ? 'ACTIVE' : 'NOT_ADOPTED',
        publicSummaryAuthorized: d4Active && entailmentActive && summaryActive,
        traceableSummaryContract: D4_TRACEABLE_SUMMARY_SCHEMA,
        traceableSummarySeparated: true,
        ...D4_GOVERNANCE_GUARD,
        crossSourceMergeAllowed: false,
        perClaimDigestReviewStatus: 'NOT_PERFORMED',
        method: 'NONE',
        interpretation: null,
        publication: 'WITHHELD',
    };
}

export const TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA = 'b3.m7-temporal-boundary-disclosure/1';
export const FOUR_LAYER_ISOLATION_SCHEMA = 'b3.m6-four-layer-isolation/1';
export const CLOSED_CROSS_SCHOOL_OUTPUT = Object.freeze({
    phiTinhServed: false,
    trungChau60Served: false,
    publicProseAllowed: false,
});
export const VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA = 'b3.m6-verified-structural-diagnostics/1';
export const SIX_PLUS_ONE_AXES_SCHEMA = 'b3.controlled-synthesis-axes-6plus1/1';
export const D4_ENTAILMENT_BRIDGE_SCHEMA = 'b3.d4-entailment-bridge/1';
export const D4_TRACEABLE_SUMMARY_SCHEMA = 'D4-TRACEABLE-SUMMARY/v1';

/** Audited Vietnamese labels for the 12 function palaces (no Han characters). */
export const PALACE_LABELS_VI = Object.freeze({
    menh: 'Mệnh',
    phu_mau: 'Phụ Mẫu',
    phuc_duc: 'Phúc Đức',
    dien_trach: 'Điền Trạch',
    quan_loc: 'Quan Lộc',
    no_boc: 'Nô Bộc',
    thien_di: 'Thiên Di',
    tat_ach: 'Tật Ách',
    tai_bach: 'Tài Bạch',
    tu_tuc: 'Tử Tức',
    phu_the: 'Phu Thê',
    huynh_de: 'Huynh Đệ',
});

/** Fixed audited Vietnamese headings for D4-TRACEABLE-SUMMARY/v1 (zero free-form prose, zero predictions). */
export const SUMMARY_SECTION_LABELS_VI = Object.freeze({
    primaryStructuralThemes: 'Chủ điểm cấu trúc chính từ các luận giải chính tinh đã phát hành',
    supportingEvidence: 'Chứng cứ bổ trợ từ các luận giải phụ tinh đã phát hành',
    mitigatingAggravatingConditions: 'Điều kiện điều hòa, tăng nặng và cặp chiều hướng đối nghịch',
    contradictions: 'Mâu thuẫn và tranh chấp được ghi nhận theo nguồn dẫn',
    schoolDifferences: 'Khác biệt giữa các trường phái (hiển thị song song, không chọn phe thắng)',
    unresolvedGaps: 'Khoảng trống chưa phát hành và các mục chưa xác định trên lá số',
});

const SUMMARY_BYTE_BUDGET_MAX = 256 * 1024;
const mod12 = (n) => ((n % 12) + 12) % 12;
const canonicalSort = (v) => (Array.isArray(v) ? v.map(canonicalSort)
    : v !== null && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonicalSort(v[k])]))
        : v);
const sha256Json = (v) => createHash('sha256').update(JSON.stringify(canonicalSort(v)), 'utf8').digest('hex');

const THAN_FUNCTION_BY_OFFSET = Object.freeze({
    0: 'menh',
    2: 'phuc_duc',
    4: 'quan_loc',
    6: 'thien_di',
    8: 'tai_bach',
    10: 'phu_the',
});

/**
 * Computes and verifies the exact canonical chart geometry for all 6+1 named analytical axes:
 *   1. Mệnh–Thân (`menh_than` / `SYNTH-AX-01`): even offset `(than - menh) mod 12 ∈ {0, 2, 4, 6, 8, 10}` bound to exact functionId
 *   2. Tài–Quan (`tai_quan` / `SYNTH-AX-02`): Tam Hợp `±4` (`(quan_loc - tai_bach) mod 12 === 8`) inside Mệnh Tam Hợp
 *   3. Phúc–Điền (`phuc_dien` / `SYNTH-AX-03`): Adjacent ring offset `+1` (`(dien_trach - phuc_duc) mod 12 === 1`), NOT opposite
 *   4. Phu–Tử (`phu_tu` / `SYNTH-AX-04`): Adjacent ring offset `-1` / `+11` (`(tu_tuc - phu_the) mod 12 === 11`), NOT opposite
 *   5. Di–Nô (`di_no` / `SYNTH-AX-05`): Adjacent ring offset `-1` / `+11` (`(no_boc - thien_di) mod 12 === 11`), NOT opposite
 *   6. Phụ–Huynh (`phu_huynh` / `SYNTH-AX-06`): Flanking Mệnh `±1` (`(huynh_de - phu_mau) mod 12 === 10`), NOT opposite
 *   +1. Tật Ách (`tat_ach` / `SYNTH-AX-07`): Standalone focal with exact opposite `phu_mau` (`(phu_mau - tat_ach) mod 12 === 6`)
 */
export function buildSixPlusOneAxesGeometry(chart, byFn = {}) {
    try {
        return buildSixPlusOneAxesGeometryFromData(synthesisData(chart), synthesisData(byFn, {}));
    } catch {
        return buildSixPlusOneAxesGeometryFromData(null, {});
    }
}

function buildSixPlusOneAxesGeometryFromData(chart, byFn) {
    const safeByFn = byFn && typeof byFn === 'object' ? byFn : {};
    const palaces = Array.isArray(chart?.palaces) ? chart.palaces.filter((p) => p && typeof p === 'object') : [];
    const pByFn = new Map(palaces.filter((p) => typeof p.functionId === 'string').map((p) => [p.functionId, p]));
    const pByBranch = new Map(palaces.filter((p) => Number.isInteger(p.branchId)).map((p) => [p.branchId, p]));
    const fnAtBranch = (b) => pByBranch.get(b)?.functionId ?? null;
    const relOf = (p) => (p && Number.isInteger(p.branchId) ? branchIndexRelations(p.branchId) : null);
    const branchDiff = (to, from) => (to && from && Number.isInteger(to.branchId) && Number.isInteger(from.branchId)
        ? mod12(to.branchId - from.branchId)
        : null);

    const menh = pByFn.get('menh') ?? palaces.find((p) => p?.isMenh) ?? null;
    const than = palaces.find((p) => p?.isThan) ?? null;
    const tai = pByFn.get('tai_bach') ?? null;
    const quan = pByFn.get('quan_loc') ?? null;
    const phuc = pByFn.get('phuc_duc') ?? null;
    const dien = pByFn.get('dien_trach') ?? null;
    const phuThe = pByFn.get('phu_the') ?? null;
    const tuTuc = pByFn.get('tu_tuc') ?? null;
    const di = pByFn.get('thien_di') ?? null;
    const noBoc = pByFn.get('no_boc') ?? null;
    const phuMau = pByFn.get('phu_mau') ?? null;
    const huynhDe = pByFn.get('huynh_de') ?? null;
    const tatAch = pByFn.get('tat_ach') ?? null;

    const menhRel = relOf(menh);
    const taiRel = relOf(tai);
    const quanRel = relOf(quan);
    const phucRel = relOf(phuc);
    const dienRel = relOf(dien);
    const phuTheRel = relOf(phuThe);
    const tuTucRel = relOf(tuTuc);
    const diRel = relOf(di);
    const noBocRel = relOf(noBoc);
    const phuMauRel = relOf(phuMau);
    const huynhDeRel = relOf(huynhDe);
    const tatAchRel = relOf(tatAch);

    const buildAxisEntry = ({
        axisId, contractAxisId, labelVi, palaceIds, geometry, ruleIds, extra = {},
    }) => {
        const uniquePalaces = [...new Set(palaceIds.filter(Boolean))];
        const palaceSlots = Object.fromEntries(uniquePalaces.map((fn) => [fn, slot(safeByFn, fn, {
            branchId: pByFn.get(fn)?.branchId ?? null,
            branchName: pByFn.get(fn)?.branchName ?? null,
        })]));
        const citedUnits = uniquePalaces.flatMap((fn) => palaceSlots[fn].citedUnits);
        const rawCountervailing = buildSectionCountervailingPairs(`axis:${axisId}`, citedUnits);
        const countervailingPolarity = {
            section: rawCountervailing.section,
            hasCountervailingPolarity: rawCountervailing.hasCountervailingPolarity,
            hasStrictOppositePolarity: rawCountervailing.hasStrictOppositePolarity,
            polaritiesPresent: rawCountervailing.polaritiesPresent,
            byPolarity: rawCountervailing.byPolarity,
            pairCount: rawCountervailing.countervailingPairs.length,
            netting: false,
            bothSidesKept: true,
            winner: null,
        };
        return {
            axisId,
            contractAxisId,
            labelVi,
            palaceIds: uniquePalaces,
            palaceSlots: Object.fromEntries(uniquePalaces.map((fn) => [fn, {
                functionId: fn,
                branchId: palaceSlots[fn].branchId,
                branchName: palaceSlots[fn].branchName,
                citedUnitIds: palaceSlots[fn].citedUnitIds,
                contentDigests: palaceSlots[fn].contentDigests,
                hasReleasedReading: palaceSlots[fn].hasReleasedReading,
                coverageStatus: palaceSlots[fn].coverageStatus,
            }])),
            citedUnitIds: [...new Set(citedUnits.map((u) => u.unitId))],
            contentDigests: [...new Set(citedUnits.map((u) => u.contentDigest))],
            countervailingPolarity,
            geometry,
            ruleIds,
            bothPalacesPreservedSeparately: true,
            causalRelation: 'NOT_ASSERTED',
            method: 'NONE',
            scoring: 'NONE',
            netting: false,
            winner: null,
            interpretation: null,
            ...extra,
        };
    };

    const menhThanDiff = branchDiff(than, menh);
    const expectedThanFunctionId = menhThanDiff !== null && Object.hasOwn(THAN_FUNCTION_BY_OFFSET, menhThanDiff)
        ? THAN_FUNCTION_BY_OFFSET[menhThanDiff]
        : null;
    const menhThanKind = menhThanDiff === null ? 'UNKNOWN'
        : menhThanDiff === 0 ? 'CO_LOCATED'
            : menhThanDiff === 6 ? 'XUNG_CHIEU'
                : (menhThanDiff === 4 || menhThanDiff === 8) ? 'TAM_HOP'
                    : 'EVEN_OFFSET_NON_TPTC';
    const menhThanAxis = buildAxisEntry({
        axisId: 'menh_than',
        contractAxisId: 'SYNTH-AX-01',
        labelVi: 'Mệnh–Thân',
        palaceIds: than && !than.isMenh && typeof than.functionId === 'string' ? ['menh', than.functionId] : ['menh'],
        ruleIds: ['R-AX01-01', 'R-AX01-02', 'R-AX01-03'],
        geometry: {
            relationKind: menhThanKind,
            fromPalaceId: 'menh',
            toPalaceId: than?.functionId ?? null,
            expectedThanFunctionId,
            fromBranchId: menh?.branchId ?? null,
            toBranchId: than?.branchId ?? null,
            branchOffsetMod12: menhThanDiff,
            allowedOffsetsMod12: [0, 2, 4, 6, 8, 10],
            isEvenOffset: menhThanDiff !== null && menhThanDiff % 2 === 0,
            coLocatedWithMenh: menhThanDiff === 0,
            isOppositePair: menhThanDiff === 6,
            isTamHop: menhThanDiff === 4 || menhThanDiff === 8,
            isAdjacent: false,
            geometryVerified: Boolean(
                menh && than && expectedThanFunctionId !== null
                && than.functionId === expectedThanFunctionId,
            ),
        },
    });

    const taiQuanDiff = branchDiff(quan, tai);
    const taiQuanTamHop = Boolean(taiRel && quan && taiRel.tamHop.includes(quan.branchId));
    const taiQuanInMenhTamHop = Boolean(menhRel && tai && quan && menhRel.tamHop.includes(tai.branchId) && menhRel.tamHop.includes(quan.branchId));
    const taiQuanAxis = buildAxisEntry({
        axisId: 'tai_quan',
        contractAxisId: 'SYNTH-AX-02',
        labelVi: 'Tài–Quan',
        palaceIds: ['tai_bach', 'quan_loc'],
        ruleIds: ['R-AX02-01', 'R-AX02-02', 'R-AX02-03'],
        geometry: {
            relationKind: 'TAM_HOP_TRINE',
            fromPalaceId: 'tai_bach',
            toPalaceId: 'quan_loc',
            fromBranchId: tai?.branchId ?? null,
            toBranchId: quan?.branchId ?? null,
            branchOffsetMod12: taiQuanDiff,
            expectedOffsetMod12: 8,
            isOppositePair: false,
            isTamHop: taiQuanTamHop,
            inMenhTamHop: taiQuanInMenhTamHop,
            isAdjacent: false,
            tamPhuongFramePalaces: ['menh', 'tai_bach', 'quan_loc', 'thien_di'],
            oppositePalaces: {
                tai_bach: taiRel ? fnAtBranch(taiRel.xungChieu) : null,
                quan_loc: quanRel ? fnAtBranch(quanRel.xungChieu) : null,
            },
            geometryVerified: Boolean(taiQuanDiff === 8 && taiQuanTamHop && taiQuanInMenhTamHop),
        },
    });

    const phucDienDiff = branchDiff(dien, phuc);
    const phucDienAdj = Boolean(phucRel && dien && phucRel.giap.includes(dien.branchId));
    const phucDienAxis = buildAxisEntry({
        axisId: 'phuc_dien',
        contractAxisId: 'SYNTH-AX-03',
        labelVi: 'Phúc–Điền',
        palaceIds: ['phuc_duc', 'dien_trach'],
        ruleIds: ['R-AX03-01', 'R-AX03-02', 'R-AX03-03'],
        geometry: {
            relationKind: 'ADJACENT_RING_OFFSET_PLUS_1',
            fromPalaceId: 'phuc_duc',
            toPalaceId: 'dien_trach',
            fromBranchId: phuc?.branchId ?? null,
            toBranchId: dien?.branchId ?? null,
            branchOffsetMod12: phucDienDiff,
            expectedOffsetMod12: 1,
            isOppositePair: false,
            isTamHop: false,
            isAdjacent: phucDienAdj,
            isNhiHop: Boolean(phucRel && dien && phucRel.nhiHop === dien.branchId),
            oppositePalaces: {
                phuc_duc: phucRel ? fnAtBranch(phucRel.xungChieu) : null,
                dien_trach: dienRel ? fnAtBranch(dienRel.xungChieu) : null,
            },
            geometryVerified: Boolean(phucDienDiff === 1 && phucDienAdj),
        },
    });

    const phuTuDiff = branchDiff(tuTuc, phuThe);
    const phuTuAdj = Boolean(phuTheRel && tuTuc && phuTheRel.giap.includes(tuTuc.branchId));
    const phuTuAxis = buildAxisEntry({
        axisId: 'phu_tu',
        contractAxisId: 'SYNTH-AX-04',
        labelVi: 'Phu–Tử',
        palaceIds: ['phu_the', 'tu_tuc'],
        ruleIds: ['R-AX04-01', 'R-AX04-02'],
        geometry: {
            relationKind: 'ADJACENT_RING_OFFSET_MINUS_1',
            fromPalaceId: 'phu_the',
            toPalaceId: 'tu_tuc',
            fromBranchId: phuThe?.branchId ?? null,
            toBranchId: tuTuc?.branchId ?? null,
            branchOffsetMod12: phuTuDiff,
            expectedOffsetMod12: 11,
            isOppositePair: false,
            isTamHop: false,
            isAdjacent: phuTuAdj,
            isNhiHop: Boolean(phuTheRel && tuTuc && phuTheRel.nhiHop === tuTuc.branchId),
            oppositePalaces: {
                phu_the: phuTheRel ? fnAtBranch(phuTheRel.xungChieu) : null,
                tu_tuc: tuTucRel ? fnAtBranch(tuTucRel.xungChieu) : null,
            },
            geometryVerified: Boolean(phuTuDiff === 11 && phuTuAdj),
        },
    });

    const diNoDiff = branchDiff(noBoc, di);
    const diNoAdj = Boolean(diRel && noBoc && diRel.giap.includes(noBoc.branchId));
    const diNoAxis = buildAxisEntry({
        axisId: 'di_no',
        contractAxisId: 'SYNTH-AX-05',
        labelVi: 'Di–Nô',
        palaceIds: ['thien_di', 'no_boc'],
        ruleIds: ['R-AX05-01', 'R-AX05-02'],
        geometry: {
            relationKind: 'ADJACENT_RING_OFFSET_MINUS_1',
            fromPalaceId: 'thien_di',
            toPalaceId: 'no_boc',
            fromBranchId: di?.branchId ?? null,
            toBranchId: noBoc?.branchId ?? null,
            branchOffsetMod12: diNoDiff,
            expectedOffsetMod12: 11,
            isOppositePair: false,
            isTamHop: false,
            isAdjacent: diNoAdj,
            isNhiHop: Boolean(diRel && noBoc && diRel.nhiHop === noBoc.branchId),
            oppositePalaces: {
                thien_di: diRel ? fnAtBranch(diRel.xungChieu) : null,
                no_boc: noBocRel ? fnAtBranch(noBocRel.xungChieu) : null,
            },
            geometryVerified: Boolean(diNoDiff === 11 && diNoAdj),
        },
    });

    const phuHuynhDiff = branchDiff(huynhDe, phuMau);
    const phuHuynhFlanksMenh = Boolean(menhRel && phuMau && huynhDe && menhRel.giap.includes(phuMau.branchId) && menhRel.giap.includes(huynhDe.branchId));
    const phuHuynhAxis = buildAxisEntry({
        axisId: 'phu_huynh',
        contractAxisId: 'SYNTH-AX-06',
        labelVi: 'Phụ–Huynh',
        palaceIds: ['phu_mau', 'huynh_de'],
        ruleIds: ['R-AX06-01', 'R-AX06-02'],
        geometry: {
            relationKind: 'FLANKING_MENH_RING_OFFSET_MINUS_2',
            fromPalaceId: 'phu_mau',
            toPalaceId: 'huynh_de',
            fromBranchId: phuMau?.branchId ?? null,
            toBranchId: huynhDe?.branchId ?? null,
            branchOffsetMod12: phuHuynhDiff,
            expectedOffsetMod12: 10,
            isOppositePair: false,
            isTamHop: false,
            isAdjacent: false,
            flanksMenh: phuHuynhFlanksMenh,
            oppositePalaces: {
                phu_mau: phuMauRel ? fnAtBranch(phuMauRel.xungChieu) : null,
                huynh_de: huynhDeRel ? fnAtBranch(huynhDeRel.xungChieu) : null,
            },
            geometryVerified: Boolean(phuHuynhDiff === 10 && phuHuynhFlanksMenh),
        },
    });

    const tatOppDiff = branchDiff(phuMau, tatAch);
    const tatMenhDiff = branchDiff(tatAch, menh);
    const tatOppVerified = Boolean(tatAchRel && phuMau && tatAchRel.xungChieu === phuMau.branchId);
    const tatAchAxis = buildAxisEntry({
        axisId: 'tat_ach',
        contractAxisId: 'SYNTH-AX-07',
        labelVi: 'Tật Ách',
        palaceIds: ['tat_ach'],
        ruleIds: ['R-AX07-01', 'R-AX07-02', 'R-AX07-03'],
        extra: {
            standaloneFocal: true,
            oppositePalaceId: 'phu_mau',
            inspectionSequenceMetadataOnly: ['menh', 'tat_ach'],
            inspectionSequenceSourceRef: 'J2:664',
        },
        geometry: {
            relationKind: 'STANDALONE_WITH_OPPOSITE_PHU_MAU',
            focalPalaceId: 'tat_ach',
            oppositePalaceId: tatAchRel ? fnAtBranch(tatAchRel.xungChieu) : null,
            focalBranchId: tatAch?.branchId ?? null,
            oppositeBranchId: phuMau?.branchId ?? null,
            branchOffsetToOppositeMod12: tatOppDiff,
            expectedOppositeOffsetMod12: 6,
            branchOffsetFromMenhMod12: tatMenhDiff,
            expectedOffsetFromMenhMod12: 7,
            isStandalone: true,
            isOppositePair: false,
            isOppositeWithPhuMau: tatOppVerified,
            isTamHop: false,
            isAdjacent: false,
            nhiHopPalaceId: tatAchRel ? fnAtBranch(tatAchRel.nhiHop) : null,
            geometryVerified: Boolean(tatOppDiff === 6 && tatMenhDiff === 7 && tatOppVerified),
        },
    });

    const ordered = [menhThanAxis, taiQuanAxis, phucDienAxis, phuTuAxis, diNoAxis, phuHuynhAxis, tatAchAxis];
    const byId = Object.fromEntries(ordered.map((a) => [a.axisId, a]));
    return {
        schema: SIX_PLUS_ONE_AXES_SCHEMA,
        axisCount: 7,
        pairedAxisCount: 6,
        standaloneAxisCount: 1,
        axisOrder: ordered.map((a) => a.axisId),
        allGeometriesVerified: ordered.every((a) => a.geometry.geometryVerified === true),
        byId,
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
    };
}

/** 18 canonical D4-ENTAILMENT/v1 axis rules: 5 implemented, 8 partial (makeClaim structural + gate hold), 5 abstaining fail-closed. */
const D4_ENTAILMENT_AXIS_RULES = Object.freeze([
    { ruleId: 'R-AX01-01', axisId: 'menh_than', contractAxisId: 'SYNTH-AX-01', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'W1_TONGYUAN_H', locator: 'L39-L42', gatingHold: 'AM-BODY', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX01-02', axisId: 'menh_than', contractAxisId: 'SYNTH-AX-01', tier: 'PARTIAL', schoolScope: 'CROSS_SCHOOL_SPLIT', sourceId: 'CROSS_SCHOOL_DISPUTES', locator: 'AX1-03-A', gatingHold: 'D-4_SCHOOL_SELECTION', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX01-03', axisId: 'menh_than', contractAxisId: 'SYNTH-AX-01', tier: 'IMPLEMENTED', schoolScope: 'ALL_B3_QUANSHU_TRADITIONS', sourceId: 'TUVI_RULES_MJS', locator: 'L70-L71', gatingHold: null, holdStatus: null },
    { ruleId: 'R-AX02-01', axisId: 'tai_quan', contractAxisId: 'SYNTH-AX-02', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'W1_GUSUI_F', locator: 'L18-L21', gatingHold: 'D-2_FORMATION_UNIT', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX02-02', axisId: 'tai_quan', contractAxisId: 'SYNTH-AX-02', tier: 'PARTIAL', schoolScope: 'CROSS_SCHOOL_SPLIT', sourceId: 'CROSS_SCHOOL_DISPUTES', locator: 'AX2-02-B', gatingHold: 'D-4_SCHOOL_SELECTION', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX02-03', axisId: 'tai_quan', contractAxisId: 'SYNTH-AX-02', tier: 'IMPLEMENTED', schoolScope: 'ALL_B3_QUANSHU_TRADITIONS', sourceId: 'PALACE_RELATION_JS', locator: 'tamHop', gatingHold: null, holdStatus: null },
    { ruleId: 'R-AX03-01', axisId: 'phuc_dien', contractAxisId: 'SYNTH-AX-03', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'W1_GUSUI_F', locator: 'L18', gatingHold: 'D-4_CROSS_AXIS_PRECEDENCE', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX03-02', axisId: 'phuc_dien', contractAxisId: 'SYNTH-AX-03', tier: 'BLOCKED_BY_GATE', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'J3_TAI_PHUC_COUPLET', locator: 'J3:566', gatingHold: 'OD-SUP-J3-COMPOUND-PALACE-01', holdStatus: 'UNRESOLVED' },
    { ruleId: 'R-AX03-03', axisId: 'phuc_dien', contractAxisId: 'SYNTH-AX-03', tier: 'BLOCKED_BY_GATE', schoolScope: 'UNRESOLVED_CROSS_SCHOOL', sourceId: 'D4_CONTRACT', locator: 'R-AX03-03', gatingHold: 'UNRESOLVED_PRECEDENCE', holdStatus: 'UNRESOLVED' },
    { ruleId: 'R-AX04-01', axisId: 'phu_tu', contractAxisId: 'SYNTH-AX-04', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'J2_TU_TUC', locator: 'J2:601-604', gatingHold: 'D5-S1b_AND_SP01', holdStatus: 'UNRESOLVED_D5' },
    { ruleId: 'R-AX04-02', axisId: 'phu_tu', contractAxisId: 'SYNTH-AX-04', tier: 'IMPLEMENTED', schoolScope: 'ALL_B3_QUANSHU_TRADITIONS', sourceId: 'PALACE_CATALOG_JS', locator: 'phu_the-tu_tuc', gatingHold: null, holdStatus: null },
    { ruleId: 'R-AX05-01', axisId: 'di_no', contractAxisId: 'SYNTH-AX-05', tier: 'IMPLEMENTED', schoolScope: 'ALL_B3_QUANSHU_TRADITIONS', sourceId: 'PALACE_CATALOG_JS', locator: 'thien_di-no_boc', gatingHold: null, holdStatus: null },
    { ruleId: 'R-AX05-02', axisId: 'di_no', contractAxisId: 'SYNTH-AX-05', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'J2_THIEN_DI_NO_BOC', locator: 'J2:687-735', gatingHold: 'D-2_FORMATION_UNIT', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX06-01', axisId: 'phu_huynh', contractAxisId: 'SYNTH-AX-06', tier: 'BLOCKED_BY_GATE', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'W1_XIANGMAO_QUARANTINE', locator: 'R-AX06-01', gatingHold: 'DN_BOUNDARY_OPEN', holdStatus: 'UNRESOLVED' },
    { ruleId: 'R-AX06-02', axisId: 'phu_huynh', contractAxisId: 'SYNTH-AX-06', tier: 'IMPLEMENTED', schoolScope: 'ALL_B3_QUANSHU_TRADITIONS', sourceId: 'PALACE_RELATION_JS', locator: 'giap_menh', gatingHold: null, holdStatus: null },
    { ruleId: 'R-AX07-01', axisId: 'tat_ach', contractAxisId: 'SYNTH-AX-07', tier: 'PARTIAL', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'J2_TAT_ACH', locator: 'J2:663-664', gatingHold: 'NO_MEDICAL_DIAGNOSIS_PROSE', holdStatus: 'MISSING_CLAUSE' },
    { ruleId: 'R-AX07-02', axisId: 'tat_ach', contractAxisId: 'SYNTH-AX-07', tier: 'BLOCKED_BY_GATE', schoolScope: 'NAM_PHAI_QUANSHU', sourceId: 'J2_TAT_ACH_PHU_MAU', locator: 'R-AX07-02', gatingHold: 'D-2_AND_NON_MEDICAL_LOCK', holdStatus: 'UNRESOLVED' },
    { ruleId: 'R-AX07-03', axisId: 'tat_ach', contractAxisId: 'SYNTH-AX-07', tier: 'BLOCKED_BY_GATE', schoolScope: 'UNRESOLVED_CROSS_SCHOOL', sourceId: 'NHAT_LUC_BOUNDARY', locator: 'R-AX07-03', gatingHold: 'MISSING_PRIMARY_CLAUSE', holdStatus: 'MISSING_CLAUSE' },
]);

const D4_DECLARED_DISPUTES = Object.freeze([
    Object.freeze({
        disputeId: 'DISP-AX01-02-AGE30-VS-DIABAN-VS-LAINHAN',
        axisId: 'menh_than',
        claimIds: Object.freeze(['claim:entail:SYNTH-AX-01:R-AX01-01', 'claim:entail:SYNTH-AX-01:R-AX01-02']),
        schools: Object.freeze(['nam_phai_quanshu', 'vn_tam_hop', 'trung_chau', 'bac_phai_kham_thien']),
        topicVi: 'Quan hệ Mệnh–Thân: Toàn Thư xét song song, Tam Hợp Việt Nam mốc tuổi 30, Trung Châu Địa Bàn, Bắc Phái Lai Nhân Cung',
    }),
    Object.freeze({
        disputeId: 'DISP-AX02-02-QUANSHU-TPTC-VS-NHIHOP-VS-PHI-TINH',
        axisId: 'tai_quan',
        claimIds: Object.freeze(['claim:entail:SYNTH-AX-02:R-AX02-01', 'claim:entail:SYNTH-AX-02:R-AX02-02']),
        schools: Object.freeze(['nam_phai_quanshu', 'trung_chau', 'bac_phai_kham_thien']),
        topicVi: 'Liên hệ Tài–Quan: Tam Phương Tứ Chính Toàn Thư song song với Nhị Hợp và cấu trúc Phi Tinh Bắc Phái',
    }),
]);

/** Safe projection of d4Synthesis.synthesize() omitting forbidden evaluative keys (`score`, `verdict`, `rank`). */
function projectD4SynthesizeSafe(rawSynth) {
    return {
        scope: rawSynth.scope,
        palaceId: rawSynth.palaceId,
        method: rawSynth.method,
        scoring: 'NONE',
        netting: rawSynth.netting,
        winner: null,
        publication: rawSynth.publication,
        holds: [...rawSynth.holds],
        rawEvaluativeFieldsNullVerified: Boolean(
            rawSynth.conclusion === null
            && rawSynth.verdict === null
            && rawSynth.score === null
            && rawSynth.grade === null
            && rawSynth.ranking === null
            && rawSynth.interpretation === null
            && rawSynth.netting === false
            && rawSynth.method === 'NONE',
        ),
        presentationOrder: rawSynth.presentationOrder,
        presentationOrderRefusal: rawSynth.presentationOrderRefusal,
        claimsCount: rawSynth.claims.length,
        unknownsCount: rawSynth.unknowns.length,
        contradictionsCount: rawSynth.contradictions.length,
        unknowns: rawSynth.unknowns,
        contradictions: rawSynth.contradictions,
    };
}

function computeReleasedUnitClaim(item, { chartRevision = null, sourceRevision = 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1' } = {}) {
    const claimId = `claim:released:${item.unitId}`;
    const rawUnitClaim = makeClaim({
        claimId,
        evidence: [{
            id: item.unitId,
            kind: 'UNIT_RESULT',
            status: Array.isArray(item.servedUnder) && item.servedUnder.length > 0 ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES',
            attribution: {
                sourceId: item.sourceAttribution ?? item.attributionVi ?? 'RELEASED_V3_UNIT',
                editionId: 'b3-v3-release-v1',
                locator: `${item.homeFunctionId ?? item.palace ?? 'chart'}:${item.starId ?? 'star'}`,
                passageDigest: item.contentDigest,
                chartRevision,
                sourceRevision,
                unitId: item.unitId,
                conventions: Array.isArray(item.servedUnder) ? [...item.servedUnder] : [],
                disputes: [],
            },
        }],
    });
    return { claimId, claimDigest: rawUnitClaim.claimDigest, state: rawUnitClaim.state };
}

/**
 * Phase I — Active MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1 Bridge (Bridges A, B, C).
 * - Fail-closed (`status: 'UNRESOLVED_AUTHORITY'`) when genuine authority lacks MDC-D4/1#D4-A or MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1.
 * - Bridge A: live AUTHORITY_V2 capability -> d4Synthesis.synthesize() (`method: 'NONE'`, `scoring: 'NONE'`, `netting: false`, `winner: null`, `eligibleForText: false`, `publication: 'WITHHELD'`).
 * - Bridge B: 18 axis claim references across all 6+1 axes (`5` evidenced, `8` partial via makeClaim, `5` abstaining fail-closed), D4-R3 missing-premise propagation, D4-R2 declared contradictions, school attribution & disagreements, countervailing preservation.
 * - Bridge C: identity-only linkage of actually served released V3 units (zero WITHHELD reads, zero prose concatenation).
 */
function optData(rawOpts, key, fallback) {
    if (!isPlainRecord(rawOpts)) return fallback;
    const d = ownData(rawOpts, key);
    return d.found ? (d.data && d.value !== undefined ? d.value : fallback) : fallback;
}
function isPlainArrayBoundary(v) {
    if (v === null || typeof v !== 'object' || utilTypes.isProxy(v) || !Array.isArray(v)) return false;
    try {
        return Object.getPrototypeOf(v) === Array.prototype;
    } catch {
        return false;
    }
}
function safePlainRecordArray(v) {
    if (!isPlainArrayBoundary(v)) return [];
    const out = [];
    for (let i = 0; i < v.length; i += 1) {
        const d = ownData(v, String(i));
        if (d.found && d.data && isPlainRecord(d.value)) out.push(d.value);
    }
    return out;
}
function safeOwnField(obj, key, fallback = undefined) {
    if (!isPlainRecord(obj)) return fallback;
    const d = ownData(obj, key);
    return d.found && d.data && d.value !== undefined ? d.value : fallback;
}

export function buildD4EntailmentBridge(rawOpts = {}) {
    return sectionBoundary(rawOpts, buildD4EntailmentBridgeFromData);
}

function buildD4EntailmentBridgeFromData(rawOpts) {
    const chart = optData(rawOpts, 'chart', null);
    const palaces = optData(rawOpts, 'palaces', []);
    const evidenceIndex = optData(rawOpts, 'evidenceIndex', []);
    const unresolvedAndCountervailing = optData(rawOpts, 'unresolvedAndCountervailing', null);
    const axes6Plus1 = optData(rawOpts, 'axes6Plus1', null);
    const vcdStructuralEvidence = optData(rawOpts, 'vcdStructuralEvidence', null);
    const authority = optData(rawOpts, 'authority', null);
    const staged = v2ActiveStagedKeys(authority);
    const d4AActive = staged.has(DK.D4_A);
    const d4EntailActive = staged.has(DK.D4_ENTAILMENT_V1);
    const authorityActive = d4AActive && d4EntailActive;
    const holds = [];
    if (!d4AActive) holds.push('D4_NOT_ADOPTED');
    if (!d4EntailActive) holds.push('D4_ENTAILMENT_NOT_ADOPTED');

    const safeChartPalaces = safePlainRecordArray(safeOwnField(chart, 'palaces', null));
    const safePalaces = safePlainRecordArray(palaces);
    const safeEvidenceIndex = safePlainRecordArray(evidenceIndex);

    const chartRevision = sha256Json({
        palaces: safeChartPalaces.map((p) => ({
            functionId: typeof p.functionId === 'string' ? p.functionId : null,
            branchId: Number.isInteger(p.branchId) ? p.branchId : null,
            isThan: Boolean(p.isThan),
            stars: (Array.isArray(p.stars) ? p.stars : [])
                .filter((s) => s && typeof s === 'object' && typeof s.starId === 'string')
                .map((s) => s.starId)
                .sort(),
        })),
    });
    const sourceRevision = 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1';

    if (!authorityActive) {
        const closedSynth = projectD4SynthesizeSafe(d4Synthesize({
            scope: 'CHART',
            claims: [],
            authority: null,
        }));
        return {
            schema: D4_ENTAILMENT_BRIDGE_SCHEMA,
            contract: 'MDC-D4-ENTAIL/1',
            decisionKey: DK.D4_ENTAILMENT_V1,
            requiresDecisionKey: DK.D4_A,
            authorityActive: false,
            d4AActive,
            d4EntailActive,
            status: 'UNRESOLVED_AUTHORITY',
            holds,
            bridgeA_authorityCapability: {
                active: false,
                d4Synthesis: closedSynth,
            },
            bridgeB_axisEntailment: {
                active: false,
                totalRules: D4_ENTAILMENT_AXIS_RULES.length,
                evidencedCount: 0,
                partialCount: 0,
                abstainedCount: D4_ENTAILMENT_AXIS_RULES.length,
                axisClaims: [],
                missingPremisePropagation: {
                    unknownStatesRecognized: [...UNKNOWN_STATES],
                    determinateStatesRecognized: [...DETERMINATE_STATES],
                    abstainedClaims: [],
                    missingPremises: [],
                },
                declaredContradictions: [],
                schoolDisagreements: [],
                countervailingEvidence: {
                    pairCount: 0,
                    palaceGroups: [],
                    byPolarity: { favourable: [], unfavourable: [], mixed: [], neutral: [] },
                    contradiction: false,
                    netting: false,
                    winner: null,
                    bothSidesKept: true,
                },
            },
            bridgeC_releasedIdentityLinkage: {
                active: false,
                identityOnlyBinding: true,
                withheldExcluded: true,
                zeroProseConcatenation: true,
                linkedUnitCount: 0,
                claims: [],
            },
            method: 'NONE',
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            eligibleForText: false,
            interpretation: null,
            publication: 'WITHHELD',
        };
    }

    const axesMap = axes6Plus1?.byId && typeof axes6Plus1.byId === 'object' ? axes6Plus1.byId : {};
    const vcdTuTucUnresolved = Boolean(
        vcdStructuralEvidence
        && (vcdStructuralEvidence.status === 'UNRESOLVED' || vcdStructuralEvidence.status === 'UNRESOLVED_AUTHORITY'),
    );

    // Bridge B: Build all 18 axis claims via d4Synthesis.makeClaim()
    const axisClaims = [];
    const d4RawClaims = [];
    const missingPremises = [];
    const abstainedClaims = [];

    for (const spec of D4_ENTAILMENT_AXIS_RULES) {
        const ax = axesMap[spec.axisId] ?? null;
        const geomOk = Boolean(ax?.geometry?.geometryVerified === true);
        const claimId = `claim:entail:${spec.contractAxisId}:${spec.ruleId}`;
        const baseAttr = {
            sourceId: spec.sourceId,
            editionId: spec.schoolScope,
            locator: spec.locator,
            passageDigest: sha256Json({ ruleId: spec.ruleId, sourceId: spec.sourceId, locator: spec.locator }),
            chartRevision,
            sourceRevision,
            definitionId: `b3.d4.entail.${spec.ruleId}`,
            conventions: spec.gatingHold ? [spec.gatingHold] : [],
            disputes: [],
        };
        const evidence = [];
        if (spec.tier === 'IMPLEMENTED') {
            evidence.push({
                id: `ev:${spec.ruleId}:geometry`,
                kind: 'CALCULATED_FACT',
                status: geomOk ? 'COMPUTED' : 'NOT_EVALUABLE',
                attribution: baseAttr,
            });
        } else if (spec.tier === 'PARTIAL') {
            evidence.push({
                id: `ev:${spec.ruleId}:structural`,
                kind: 'CALCULATED_FACT',
                status: geomOk ? 'COMPUTED' : 'UNRESOLVED',
                attribution: baseAttr,
            });
            const holdSt = spec.ruleId === 'R-AX04-01' && vcdTuTucUnresolved ? 'UNRESOLVED_D5' : spec.holdStatus;
            evidence.push({
                id: `ev:${spec.ruleId}:gate_hold`,
                kind: 'CALCULATED_FACT',
                status: holdSt,
                attribution: {
                    ...baseAttr,
                    locator: `${spec.locator}#HOLD`,
                    definitionId: `b3.d4.hold.${spec.ruleId}`,
                },
            });
        } else {
            evidence.push({
                id: `ev:${spec.ruleId}:blocked`,
                kind: 'CALCULATED_FACT',
                status: spec.holdStatus,
                attribution: baseAttr,
            });
        }

        const rawClaim = makeClaim({ claimId, evidence });
        const binding = reviewBinding(rawClaim, { claimDigest: rawClaim.claimDigest });
        const prereqs = synthesisTextPrerequisites(rawClaim, {
            formation: spec.gatingHold?.includes('D-2') ?? false,
            vcd: spec.gatingHold?.includes('D5') ?? false,
        });
        d4RawClaims.push(rawClaim);

        const attrVerified = ATTRIBUTION_FIELDS.every(
            (f) => typeof rawClaim.attribution[0]?.[f] === 'string' && rawClaim.attribution[0][f].length > 0,
        );
        const abstained = rawClaim.state !== 'EVIDENCED';
        if (abstained) {
            abstainedClaims.push({
                claimId,
                ruleId: spec.ruleId,
                axisId: spec.axisId,
                tier: spec.tier,
                state: rawClaim.state,
                abstentionReasons: rawClaim.unknowns.map((u) => u.status),
                gatingHold: spec.gatingHold,
            });
            for (const u of rawClaim.unknowns) {
                missingPremises.push({
                    claimId,
                    ruleId: spec.ruleId,
                    axisId: spec.axisId,
                    evidenceId: u.id,
                    status: u.status,
                });
            }
        }

        axisClaims.push({
            claimId,
            claimDigest: rawClaim.claimDigest,
            ruleId: spec.ruleId,
            axisId: spec.axisId,
            contractAxisId: spec.contractAxisId,
            tier: spec.tier,
            schoolAttribution: spec.schoolScope,
            state: rawClaim.state,
            abstained,
            gatingHold: spec.gatingHold,
            evidenceRefs: rawClaim.evidenceRefs,
            unknowns: rawClaim.unknowns,
            attributionFieldsVerified: attrVerified,
            digestBindingBound: binding.bound,
            textPrerequisitesMissing: prereqs.missing,
            eligibleForText: false,
            publication: 'WITHHELD',
        });
    }

    // Also propagate chart-level undetermined units & incomplete traces into missingPremises
    for (const p of safePalaces) {
        const unresolvedList = Array.isArray(p?.groups?.unresolved) ? p.groups.unresolved : [];
        for (const u of unresolvedList) {
            if (!u || typeof u !== 'object') continue;
            if (u.kind === 'AUTHORIZED_RECORD_UNDETERMINED' || u.kind === 'SELECTION_TRACE_INCOMPLETE' || u.kind === 'SELECTION_NOT_EVALUABLE') {
                missingPremises.push({
                    claimId: null,
                    ruleId: null,
                    axisId: null,
                    palaceId: p.functionId ?? null,
                    evidenceId: u.unitId ?? `${p.functionId ?? 'unknown'}:${u.starId ?? 'selection'}`,
                    status: u.kind === 'SELECTION_TRACE_INCOMPLETE' ? 'NOT_EVALUABLE' : 'UNRESOLVED',
                    kind: u.kind,
                });
            }
        }
    }

    // Bridge C: Identity-only claims for every served released unit (single-source per claim, D4-R4)
    const releasedClaims = [];
    for (const item of safeEvidenceIndex) {
        if (typeof item.unitId !== 'string' || !item.unitId.length || typeof item.contentDigest !== 'string' || !item.contentDigest.length) continue;
        const { claimId, claimDigest, state } = computeReleasedUnitClaim(item, { chartRevision, sourceRevision });
        d4RawClaims.push(makeClaim({
            claimId,
            evidence: [{
                id: item.unitId,
                kind: 'UNIT_RESULT',
                status: Array.isArray(item.servedUnder) && item.servedUnder.length > 0 ? 'APPLIES_UNDER_CONVENTION' : 'APPLIES',
                attribution: {
                    sourceId: item.sourceAttribution ?? item.attributionVi ?? 'RELEASED_V3_UNIT',
                    editionId: 'b3-v3-release-v1',
                    locator: `${item.homeFunctionId ?? item.palace ?? 'chart'}:${item.starId ?? 'star'}`,
                    passageDigest: item.contentDigest,
                    chartRevision,
                    sourceRevision,
                    unitId: item.unitId,
                    conventions: Array.isArray(item.servedUnder) ? [...item.servedUnder] : [],
                    disputes: [],
                },
            }],
        }));
        releasedClaims.push({
            claimId,
            claimDigest,
            unitId: item.unitId,
            candidateId: item.candidateId ?? null,
            contentDigest: item.contentDigest,
            palaceId: item.homeFunctionId ?? item.palace ?? null,
            starId: item.starId ?? null,
            hostCategory: item.hostCategory ?? null,
            sourcePolarity: item.sourcePolarity ?? 'UNKNOWN',
            servedUnder: Array.isArray(item.servedUnder) ? [...item.servedUnder] : [],
            sourceAttribution: item.sourceAttribution ?? item.attributionVi ?? 'UNSPECIFIED_SOURCE',
            state,
            eligibleForText: false,
            publication: 'WITHHELD',
        });
    }

    // Bridge A: Run genuine d4Synthesis.synthesize() under live AUTHORITY_V2 capability
    const rawD4Synth = d4Synthesize({
        scope: 'CHART',
        claims: d4RawClaims,
        relations: [],
        disputes: D4_DECLARED_DISPUTES.map((d) => ({ disputeId: d.disputeId, claimIds: [...d.claimIds] })),
        presentationOrder: {
            sourceRef: 'J2:664',
            order: ['claim:entail:SYNTH-AX-07:R-AX07-01'],
        },
        authority,
    });
    const d4SynthesisProjected = projectD4SynthesizeSafe(rawD4Synth);
    const contradictions = declaredContradictions(d4RawClaims, {
        relations: [],
        disputes: D4_DECLARED_DISPUTES.map((d) => ({ disputeId: d.disputeId, claimIds: [...d.claimIds] })),
    });

    const chartWideCountervailing = unresolvedAndCountervailing?.chartWideCountervailing ?? null;
    const chartWidePairs = Array.isArray(unresolvedAndCountervailing?.chartWideCountervailingPairs)
        ? unresolvedAndCountervailing.chartWideCountervailingPairs
        : [];
    const rawPalaceGroups = Array.isArray(unresolvedAndCountervailing?.palaceCountervailingGroups)
        ? unresolvedAndCountervailing.palaceCountervailingGroups.filter((g) => g && typeof g === 'object')
        : [];
    const palaceCountervailingGroups = rawPalaceGroups.map((g) => ({
        groupId: g.groupId ?? null,
        functionId: g.functionId ?? null,
        favourableUnitIds: (Array.isArray(g.sides?.favourable) ? g.sides.favourable : [])
            .filter((x) => x && typeof x === 'object' && typeof x.unitId === 'string' && x.unitId.length > 0)
            .map((x) => x.unitId),
        unfavourableUnitIds: (Array.isArray(g.sides?.unfavourable) ? g.sides.unfavourable : [])
            .filter((x) => x && typeof x === 'object' && typeof x.unitId === 'string' && x.unitId.length > 0)
            .map((x) => x.unitId),
        contradiction: false,
        netting: false,
        winner: null,
        bothSidesKept: true,
    }));
    const schoolDisagreements = D4_DECLARED_DISPUTES.map((d) => ({
        disputeId: d.disputeId,
        axisId: d.axisId,
        claimIds: [...d.claimIds],
        schools: [...d.schools],
        topicVi: d.topicVi,
        winner: null,
        winnerProfileId: null,
        bothSidesKept: true,
        netting: false,
    }));

    return {
        schema: D4_ENTAILMENT_BRIDGE_SCHEMA,
        contract: 'MDC-D4-ENTAIL/1',
        decisionKey: DK.D4_ENTAILMENT_V1,
        requiresDecisionKey: DK.D4_A,
        authorityActive: true,
        d4AActive: true,
        d4EntailActive: true,
        status: 'ACTIVE_STRUCTURAL_WITHHELD',
        holds: [],
        bridgeA_authorityCapability: {
            active: true,
            d4Synthesis: d4SynthesisProjected,
        },
        bridgeB_axisEntailment: {
            active: true,
            totalRules: axisClaims.length,
            evidencedCount: axisClaims.filter((c) => c.state === 'EVIDENCED').length,
            partialCount: axisClaims.filter((c) => c.tier === 'PARTIAL').length,
            abstainedCount: axisClaims.filter((c) => c.abstained).length,
            blockedRuleCount: axisClaims.filter((c) => c.tier === 'BLOCKED_BY_GATE').length,
            axisClaims,
            missingPremisePropagation: {
                unknownStatesRecognized: [...UNKNOWN_STATES],
                determinateStatesRecognized: [...DETERMINATE_STATES],
                abstainedClaims,
                missingPremises,
            },
            declaredContradictions: contradictions,
            schoolDisagreements,
            countervailingEvidence: {
                pairCount: chartWidePairs.length,
                palaceGroups: palaceCountervailingGroups,
                byPolarity: chartWideCountervailing?.byPolarity ?? { favourable: [], unfavourable: [], mixed: [], neutral: [] },
                contradiction: false,
                netting: false,
                winner: null,
                bothSidesKept: true,
            },
        },
        bridgeC_releasedIdentityLinkage: {
            active: true,
            identityOnlyBinding: true,
            withheldExcluded: true,
            zeroProseConcatenation: true,
            chartRevision,
            sourceRevision,
            linkedUnitCount: releasedClaims.length,
            claims: releasedClaims,
        },
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
        winnerProfileId: null,
        eligibleForText: false,
        interpretation: null,
        publication: 'WITHHELD',
    };
}

/**
 * Separately governed `D4-TRACEABLE-SUMMARY/v1` deterministic Vietnamese structural summary block.
 * - Requires active genuine AUTHORITY_V2 capability carrying BOTH MDC-D4/1#D4-A AND MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1.
 * - `traceStatus === 'COMPLETE'` ONLY when zero selection traces are incomplete AND every summary claim references
 *   an actually released unit ID & non-empty contentDigest from the chart (`D4-R7` full claim-ID traceability).
 * - Zero free-form invented prose (audited fixed Vietnamese templates + verbatim source attribution/identifiers only).
 * - Surfaces: primary structural themes, supporting evidence, mitigating/aggravating conditions, contradictions,
 *   school differences, and unresolved gaps. `scoring: 'NONE'`, `netting: false`, `winner: null`, zero predictions.
 */
export function authorizePublicD4Summary(rawOpts = {}) {
    return sectionBoundary(rawOpts, authorizePublicD4SummaryFromData);
}

function authorizePublicD4SummaryFromData(rawOpts) {
    const d4TraceableSummary = optData(rawOpts, 'd4TraceableSummary', null);
    const sevenThemes = optData(rawOpts, 'sevenThemes', null);
    const authority = optData(rawOpts, 'authority', null);
    const calendarUncertain = optData(rawOpts, 'calendarUncertain', false);
    const hourUncertain = optData(rawOpts, 'hourUncertain', false);
    const incompleteTrace = optData(rawOpts, 'incompleteTrace', false);
    const staged = v2ActiveStagedKeys(authority);
    const d4AActive = staged.has(DK.D4_A);
    const d4EntailActive = staged.has(DK.D4_ENTAILMENT_V1);
    const d4SummaryActive = staged.has(D4_SUMMARY_V1_KEY);
    if (!d4AActive || !d4EntailActive || !d4SummaryActive) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    if (calendarUncertain || hourUncertain || incompleteTrace) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    if (
        !isPlainRecord(d4TraceableSummary)
        || d4TraceableSummary.status !== 'READY_STRUCTURAL_WITHHELD'
        || d4TraceableSummary.traceStatus !== 'COMPLETE'
        || d4TraceableSummary.d4R7TraceabilityComplete !== true
    ) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    if (d4TraceableSummary?.authorityActive !== true || d4TraceableSummary?.d4R7TraceabilityComplete !== true) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    if (
        !isPlainRecord(sevenThemes)
        || sevenThemes.ok !== true
        || sevenThemes.status !== 'EVALUATED_CONTROLLED_SEVEN_THEMES'
        || sevenThemes.traceStatus !== 'COMPLETE'
        || sevenThemes.d4R7TraceabilityComplete !== true
        || sevenThemes.datedEventProblemsCount !== 0
    ) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    if (findDatedEventProblems(d4TraceableSummary).length > 0 || findDatedEventProblems(sevenThemes).length > 0) {
        return PUBLIC_SUMMARY_WITHHELD;
    }
    return {
        availability: 'released',
        interpretation: null,
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
        freeFormProseAllowed: false,
        summary: d4TraceableSummary,
        sevenThemes,
    };
}

export function buildD4TraceableSummary(rawOpts = {}) {
    return sectionBoundary(rawOpts, buildD4TraceableSummaryFromData);
}

function buildD4TraceableSummaryFromData(rawOpts) {
    const palaces = optData(rawOpts, 'palaces', []);
    const evidenceIndex = optData(rawOpts, 'evidenceIndex', []);
    const unresolvedAndCountervailing = optData(rawOpts, 'unresolvedAndCountervailing', null);
    const d4Entailment = optData(rawOpts, 'd4Entailment', null);
    const vcdStructuralEvidence = optData(rawOpts, 'vcdStructuralEvidence', null);
    const axes6Plus1 = optData(rawOpts, 'axes6Plus1', null);
    const phase4Intelligence = optData(rawOpts, 'phase4Intelligence', null);
    const unknownPropagation = optData(rawOpts, 'unknownPropagation', null);
    const calendarUncertain = optData(rawOpts, 'calendarUncertain', false);
    const hourUncertain = optData(rawOpts, 'hourUncertain', false);
    const authority = optData(rawOpts, 'authority', null);
    const staged = v2ActiveStagedKeys(authority);
    const d4AActive = staged.has(DK.D4_A);
    const d4EntailActive = staged.has(DK.D4_ENTAILMENT_V1);
    const d4SummaryActive = staged.has(D4_SUMMARY_V1_KEY);
    const authorityActive = d4AActive && d4EntailActive;
    const holds = [];
    if (!d4AActive) holds.push('D4_NOT_ADOPTED');
    if (!d4EntailActive) holds.push('D4_ENTAILMENT_NOT_ADOPTED');
    const p4SevenThemes = isPlainRecord(phase4Intelligence) ? safeOwnField(phase4Intelligence, 'sevenThemes', null) : null;
    const inferredPhase4Uncertain = Boolean(
        isPlainRecord(phase4Intelligence)
        && (
            safeOwnField(phase4Intelligence, 'status', null) === 'EVALUATED_WITH_CALENDAR_OR_HOUR_UNCERTAINTY'
            || (isPlainRecord(p4SevenThemes) && safeOwnField(p4SevenThemes, 'status', null) === 'UNRESOLVED_CALENDAR_OR_HOUR')
        ),
    );
    const effectiveUncertain = Boolean(calendarUncertain || hourUncertain || inferredPhase4Uncertain);

    const safePalaces = safePlainRecordArray(palaces);
    const safeEvidenceIndex = safePlainRecordArray(evidenceIndex);

    const baseGovernance = {
        schema: D4_TRACEABLE_SUMMARY_SCHEMA,
        separatelyGoverned: true,
        bundledInD4Entailment: false,
        requiredContracts: [DK.D4_A, DK.D4_ENTAILMENT_V1],
        requiredPublicContracts: [DK.D4_A, DK.D4_ENTAILMENT_V1, D4_SUMMARY_V1_KEY],
        d4SummaryActive,
        publicSummaryAuthorized: false,
        publicSummary: PUBLIC_SUMMARY_WITHHELD,
        sectionLabelsVi: SUMMARY_SECTION_LABELS_VI,
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        winner: null,
        winnerProfileId: null,
        freeFormProseAllowed: false,
        definitePredictionsAllowed: false,
        datedEventPredictionsAllowed: false,
        datedEventProblemsCount: 0,
        eligibleForText: false,
        publication: 'WITHHELD',
        d4R7Gate: {
            perClaimDigestReviewStatus: 'NOT_PERFORMED',
            publicProseAllowed: false,
            publication: 'WITHHELD',
        },
    };

    if (!authorityActive) {
        return {
            ...baseGovernance,
            authorityActive: false,
            status: 'UNRESOLVED_AUTHORITY',
            traceStatus: 'INCOMPLETE_AUTHORITY',
            d4R7TraceabilityComplete: false,
            holds,
            incompleteTracePalaces: [],
            primaryStructuralThemes: [],
            supportingEvidence: [],
            mitigatingAggravatingConditions: [],
            contradictions: [],
            schoolDifferences: [],
            unresolvedGaps: [{
                kind: 'AUTHORITY_NOT_ACTIVE',
                holds,
                textVi: GAP_TEXT_VI,
            }],
            referencedClaimIds: [],
            referencedUnitIds: [],
            byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
            byteBudgetWithinLimit: true,
        };
    }

    // Trace completeness gate: scan palaces[].groups.unresolved & unknownPropagation directly for SELECTION_TRACE_INCOMPLETE
    const incompleteTracePalaces = [];
    for (const p of safePalaces) {
        const unresolvedList = Array.isArray(p?.groups?.unresolved) ? p.groups.unresolved : [];
        for (const u of unresolvedList) {
            if (!u || typeof u !== 'object') continue;
            if (u.kind === 'SELECTION_TRACE_INCOMPLETE' || u.code === 'SELECTION_TRACE_INCOMPLETE') {
                incompleteTracePalaces.push({
                    palaceId: p.functionId ?? null,
                    starId: u.starId ?? null,
                    traceStatus: u.traceStatus ?? 'INCOMPLETE',
                });
            }
        }
    }
    const unknownItemsToScan = [
        ...(Array.isArray(phase4Intelligence?.unknownPropagation?.items) ? phase4Intelligence.unknownPropagation.items : []),
        ...(Array.isArray(unknownPropagation?.items) ? unknownPropagation.items : []),
        ...(Array.isArray(unresolvedAndCountervailing?.unresolvedConditions) ? unresolvedAndCountervailing.unresolvedConditions : []),
    ];
    for (const u of unknownItemsToScan) {
        if (!u || typeof u !== 'object') continue;
        if (u.kind === 'SELECTION_TRACE_INCOMPLETE' || u.code === 'SELECTION_TRACE_INCOMPLETE') {
            incompleteTracePalaces.push({
                palaceId: u.palace ?? u.functionId ?? u.palaceId ?? null,
                starId: u.starId ?? null,
                traceStatus: u.traceStatus ?? 'INCOMPLETE',
            });
        }
    }
    if (
        incompleteTracePalaces.length === 0
        && (
            phase4Intelligence?.status === 'INCOMPLETE_TRACE'
            || phase4Intelligence?.sevenThemes?.status === 'INCOMPLETE_TRACE'
            || phase4Intelligence?.sevenThemes?.traceStatus === 'INCOMPLETE_TRACE'
            || phase4Intelligence?.sevenThemes?.d4R7TraceabilityComplete === false
            || d4Entailment?.traceStatus === 'INCOMPLETE_TRACE'
        )
    ) {
        incompleteTracePalaces.push({
            palaceId: null,
            starId: null,
            traceStatus: 'INCOMPLETE',
        });
    }

    if (incompleteTracePalaces.length > 0) {
        return {
            ...baseGovernance,
            authorityActive: true,
            status: 'WITHHELD_INCOMPLETE_TRACE',
            traceStatus: 'INCOMPLETE_TRACE',
            d4R7TraceabilityComplete: false,
            holds: ['SELECTION_TRACE_INCOMPLETE'],
            incompleteTracePalaces,
            primaryStructuralThemes: [],
            supportingEvidence: [],
            mitigatingAggravatingConditions: [],
            contradictions: [],
            schoolDifferences: [],
            unresolvedGaps: incompleteTracePalaces.map((it) => ({
                kind: 'SELECTION_TRACE_INCOMPLETE',
                palaceId: it.palaceId,
                starId: it.starId,
                traceStatus: it.traceStatus,
                textVi: GAP_TEXT_VI,
            })),
            referencedClaimIds: [],
            referencedUnitIds: [],
            byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
            byteBudgetWithinLimit: true,
        };
    }

    // Index actually released served units and Bridge B/C claims
    const servedUnitMap = new Map();
    let hasMalformedEvidenceIndexEntry = false;
    for (const item of safeEvidenceIndex) {
        if (typeof item.unitId === 'string' && item.unitId.length > 0 && typeof item.contentDigest === 'string' && SHA256_HEX_RX.test(item.contentDigest)) {
            if (item.claimDigest !== undefined && (typeof item.claimDigest !== 'string' || !SHA256_HEX_RX.test(item.claimDigest))) {
                hasMalformedEvidenceIndexEntry = true;
            }
            servedUnitMap.set(item.unitId, item);
        } else {
            hasMalformedEvidenceIndexEntry = true;
        }
    }
    const bridgeCLinkage = d4Entailment?.bridgeC_releasedIdentityLinkage ?? null;
    const bridgeCChartRevision = typeof bridgeCLinkage?.chartRevision === 'string' && SHA256_HEX_RX.test(bridgeCLinkage.chartRevision)
        ? bridgeCLinkage.chartRevision
        : null;
    const bridgeCSourceRevision = typeof bridgeCLinkage?.sourceRevision === 'string' && bridgeCLinkage.sourceRevision.length > 0
        ? bridgeCLinkage.sourceRevision
        : 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1';
    const expectedClaimDigestByUnitId = new Map();
    const bridgeCByUnitId = new Map();
    const bridgeCByClaimId = new Map();
    const bridgeCClaims = Array.isArray(bridgeCLinkage?.claims)
        ? bridgeCLinkage.claims
        : [];
    let hasMalformedBridgeCClaim = false;
    for (const c of bridgeCClaims) {
        if (
            !c
            || typeof c !== 'object'
            || typeof c.unitId !== 'string'
            || !c.unitId.length
            || typeof c.contentDigest !== 'string'
            || !SHA256_HEX_RX.test(c.contentDigest)
            || typeof c.claimDigest !== 'string'
            || !SHA256_HEX_RX.test(c.claimDigest)
            || typeof c.claimId !== 'string'
            || c.claimId !== `claim:released:${c.unitId}`
        ) {
            hasMalformedBridgeCClaim = true;
            continue;
        }
        const served = servedUnitMap.get(c.unitId);
        if (!served || served.contentDigest !== c.contentDigest) {
            hasMalformedBridgeCClaim = true;
            continue;
        }
        if (typeof served.claimDigest === 'string' && served.claimDigest !== c.claimDigest) {
            hasMalformedBridgeCClaim = true;
            continue;
        }
        const authoritativeClaimDigest = bridgeCChartRevision
            ? computeReleasedUnitClaim(served, { chartRevision: bridgeCChartRevision, sourceRevision: bridgeCSourceRevision }).claimDigest
            : (typeof served.claimDigest === 'string'
                ? served.claimDigest
                : sha256Json({ claimId: c.claimId, unitId: c.unitId, contentDigest: c.contentDigest }));
        if (c.claimDigest !== authoritativeClaimDigest) {
            hasMalformedBridgeCClaim = true;
            continue;
        }
        expectedClaimDigestByUnitId.set(c.unitId, authoritativeClaimDigest);
        bridgeCByUnitId.set(c.unitId, c);
        bridgeCByClaimId.set(c.claimId, c);
    }
    const axisClaimMap = new Map();
    const bridgeBAxisClaims = Array.isArray(d4Entailment?.bridgeB_axisEntailment?.axisClaims)
        ? d4Entailment.bridgeB_axisEntailment.axisClaims
        : [];
    for (const c of bridgeBAxisClaims) {
        if (c && typeof c === 'object' && typeof c.claimId === 'string' && c.claimId.length > 0) {
            axisClaimMap.set(c.claimId, c);
        }
    }

    const axesByPalace = new Map();
    const axesEntries = axes6Plus1?.byId && typeof axes6Plus1.byId === 'object' ? Object.values(axes6Plus1.byId) : [];
    for (const ax of axesEntries) {
        if (!ax || typeof ax !== 'object' || !Array.isArray(ax.palaceIds)) continue;
        for (const fn of ax.palaceIds) {
            if (typeof fn !== 'string') continue;
            if (!axesByPalace.has(fn)) axesByPalace.set(fn, []);
            axesByPalace.get(fn).push(ax.axisId);
        }
    }

    const computeExpectedClaimDigest = (item, claimId) => {
        const served = servedUnitMap.get(item.unitId);
        if (typeof served?.claimDigest === 'string') return served.claimDigest;
        if (expectedClaimDigestByUnitId.has(item.unitId)) return expectedClaimDigestByUnitId.get(item.unitId);
        if (bridgeCChartRevision && served) {
            const computed = computeReleasedUnitClaim(served, { chartRevision: bridgeCChartRevision, sourceRevision: bridgeCSourceRevision }).claimDigest;
            expectedClaimDigestByUnitId.set(item.unitId, computed);
            return computed;
        }
        return sha256Json({ claimId, unitId: item.unitId, contentDigest: item.contentDigest });
    };

    const resolveClaimRef = (item) => {
        const claimId = `claim:released:${item.unitId}`;
        const claimDigest = computeExpectedClaimDigest(item, claimId);
        return { claimId, claimDigest };
    };

    const primaryStructuralThemes = [];
    const supportingEvidence = [];
    const mitigatingAggravatingConditions = [];

    for (const item of safeEvidenceIndex) {
        const palaceId = item.homeFunctionId ?? item.palace ?? null;
        const palaceVi = PALACE_LABELS_VI[palaceId] ?? palaceId ?? 'Chưa rõ cung';
        const polLabel = POLARITY_LABELS_VI[item.sourcePolarity] ?? 'Chưa phân loại chiều hướng nguồn';
        const { claimId, claimDigest } = resolveClaimRef(item);
        const basis = item.ruleBasis ? item : classifyUnitRuleBasis(item);
        const baseRef = {
            claimId,
            claimDigest,
            unitId: item.unitId,
            contentDigest: item.contentDigest,
            palaceId,
            palaceLabelVi: palaceVi,
            starId: item.starId ?? null,
            hostCategory: item.hostCategory ?? null,
            ruleBasis: basis.ruleBasis,
            derivedDecisionKey: basis.derivedDecisionKey ?? null,
            sourcePolarity: item.sourcePolarity ?? 'UNKNOWN',
            polarityLabelVi: polLabel,
            sourceAttribution: item.sourceAttribution ?? item.attributionVi ?? 'UNSPECIFIED_SOURCE',
            decisionsServedUnder: Array.isArray(item.servedUnder) ? [...item.servedUnder] : [],
            axisIds: [...(axesByPalace.get(palaceId) ?? [])],
        };

        if (basis.ruleBasis === 'formation_peer') {
            supportingEvidence.push({
                ...baseRef,
                summaryLabelVi: `Cung ${palaceVi}: cách cục liên đới — ${polLabel}.`,
            });
        } else if (item.hostCategory === 'chinh_tinh') {
            primaryStructuralThemes.push({
                ...baseRef,
                summaryLabelVi: `Cung ${palaceVi}: chính tinh tọa thủ — ${polLabel}.`,
            });
        } else {
            supportingEvidence.push({
                ...baseRef,
                summaryLabelVi: `Cung ${palaceVi}: phụ tinh tọa thủ — ${polLabel}.`,
            });
        }

        if (Array.isArray(item.servedUnder) && item.servedUnder.length > 0) {
            mitigatingAggravatingConditions.push({
                kind: 'CONDITIONAL_DECISION_GATED',
                claimId,
                claimDigest,
                unitId: item.unitId,
                contentDigest: item.contentDigest,
                palaceId,
                starId: item.starId ?? null,
                decisionsServedUnder: [...item.servedUnder],
                summaryLabelVi: `Cung ${palaceVi}: đơn vị có điều kiện áp dụng theo quy ước đã thông qua.`,
            });
        }
    }

    let hasMalformedCountervailingRef = false;
    const isValidCountervailingSideItem = (x) => Boolean(
        x
        && typeof x === 'object'
        && typeof x.unitId === 'string'
        && x.unitId.length > 0
        && typeof x.contentDigest === 'string'
        && SHA256_HEX_RX.test(x.contentDigest),
    );
    const palaceCountervailingGroups = Array.isArray(unresolvedAndCountervailing?.palaceCountervailingGroups)
        ? unresolvedAndCountervailing.palaceCountervailingGroups.filter((g) => g && typeof g === 'object')
        : [];
    for (const group of palaceCountervailingGroups) {
        const hasRawFav = group.sides?.favourable !== undefined;
        const hasRawUnfav = group.sides?.unfavourable !== undefined;
        const rawFav = Array.isArray(group.sides?.favourable) ? group.sides.favourable : [];
        const rawUnfav = Array.isArray(group.sides?.unfavourable) ? group.sides.unfavourable : [];
        if ((hasRawFav && !Array.isArray(group.sides?.favourable)) || (hasRawUnfav && !Array.isArray(group.sides?.unfavourable))) {
            hasMalformedCountervailingRef = true;
            continue;
        }
        if (rawFav.some((x) => !isValidCountervailingSideItem(x)) || rawUnfav.some((x) => !isValidCountervailingSideItem(x))) {
            hasMalformedCountervailingRef = true;
            continue;
        }
        const favItems = rawFav;
        const unfavItems = rawUnfav;
        if (!favItems.length || !unfavItems.length) continue;
        const pVi = PALACE_LABELS_VI[group.functionId] ?? group.functionId;
        const favLead = favItems[0];
        const unfavLead = unfavItems[0];
        const favRef = resolveClaimRef(favLead);
        const unfavRef = resolveClaimRef(unfavLead);
        mitigatingAggravatingConditions.push({
            kind: 'COUNTERVAILING_PALACE_GROUP',
            groupId: group.groupId,
            palaceId: group.functionId,
            claimId: favRef.claimId,
            claimDigest: favRef.claimDigest,
            unitId: favLead.unitId,
            contentDigest: favLead.contentDigest,
            countervailingClaimId: unfavRef.claimId,
            countervailingClaimDigest: unfavRef.claimDigest,
            countervailingUnitId: unfavLead.unitId,
            countervailingContentDigest: unfavLead.contentDigest,
            favourableRefs: favItems.map((x) => ({ ...resolveClaimRef(x), unitId: x.unitId, contentDigest: x.contentDigest })),
            unfavourableRefs: unfavItems.map((x) => ({ ...resolveClaimRef(x), unitId: x.unitId, contentDigest: x.contentDigest })),
            contradiction: false,
            netting: false,
            winner: null,
            bothSidesKept: true,
            summaryLabelVi: `Cung ${pVi}: ghi nhận đồng thời luận giải thuận và bất lợi (giữ nguyên cả hai phía).`,
        });
    }
    const chartWidePairs = Array.isArray(unresolvedAndCountervailing?.chartWideCountervailingPairs)
        ? unresolvedAndCountervailing.chartWideCountervailingPairs
        : [];
    if (palaceCountervailingGroups.length === 0 && chartWidePairs.length > 0) {
        const lead = chartWidePairs[0];
        if (
            !lead
            || typeof lead !== 'object'
            || !isValidCountervailingSideItem(lead.favourable)
            || !isValidCountervailingSideItem(lead.countervailing)
        ) {
            hasMalformedCountervailingRef = true;
        } else {
            const favRef = resolveClaimRef(lead.favourable);
            const ctrRef = resolveClaimRef(lead.countervailing);
            mitigatingAggravatingConditions.push({
                kind: 'COUNTERVAILING_CHART_WIDE_SAMPLE',
                pairId: lead.pairId,
                totalChartWidePairs: chartWidePairs.length,
                claimId: favRef.claimId,
                claimDigest: favRef.claimDigest,
                unitId: lead.favourable.unitId,
                contentDigest: lead.favourable.contentDigest,
                countervailingClaimId: ctrRef.claimId,
                countervailingClaimDigest: ctrRef.claimDigest,
                countervailingUnitId: lead.countervailing.unitId,
                countervailingContentDigest: lead.countervailing.contentDigest,
                polarities: Array.isArray(lead.polarities) ? [...lead.polarities] : [],
                contradiction: false,
                netting: false,
                winner: null,
                bothSidesKept: true,
                summaryLabelVi: 'Toàn lá số ghi nhận các cặp luận giải trái chiều giữa các cung (giữ nguyên cả hai phía).',
            });
        }
    }

    const rawDeclaredContradictions = Array.isArray(d4Entailment?.bridgeB_axisEntailment?.declaredContradictions)
        ? d4Entailment.bridgeB_axisEntailment.declaredContradictions.filter((c) => c && typeof c === 'object')
        : [];
    const contradictions = rawDeclaredContradictions.map((c) => ({
        basis: c.basis,
        disputeId: c.disputeId ?? null,
        relationId: c.relationId ?? null,
        claimIds: Array.isArray(c.claimIds) ? [...c.claimIds] : [],
        ...(typeof c.claimId === 'string' ? { claimId: c.claimId } : {}),
        ...(typeof c.claimDigest === 'string' ? { claimDigest: c.claimDigest } : {}),
        ...(typeof c.unitId === 'string' ? { unitId: c.unitId } : {}),
        ...(typeof c.contentDigest === 'string' ? { contentDigest: c.contentDigest } : {}),
        ...(c.claimDigests && typeof c.claimDigests === 'object' ? { claimDigests: { ...c.claimDigests } } : {}),
        ...(Array.isArray(c.unitRefs) ? { unitRefs: c.unitRefs.map((r) => (r && typeof r === 'object' ? { ...r } : r)) } : {}),
        bothSidesKept: true,
        netting: false,
        winner: null,
        summaryLabelVi: 'Mâu thuẫn hoặc tranh chấp được khai báo rõ trong nguồn (không chọn phe thắng).',
    }));

    const rawSchoolDisagreements = Array.isArray(d4Entailment?.bridgeB_axisEntailment?.schoolDisagreements)
        ? d4Entailment.bridgeB_axisEntailment.schoolDisagreements.filter((sd) => sd && typeof sd === 'object')
        : [];
    const vcdSchools = Array.isArray(vcdStructuralEvidence?.schoolComparison?.schools)
        ? [...vcdStructuralEvidence.schoolComparison.schools]
        : ['b3_d5_contract', 'nam_phai_quanshu', 'vn_tam_hop', 'trung_chau'];
    const schoolDifferences = [
        ...rawSchoolDisagreements.map((sd) => ({
            disputeId: sd.disputeId,
            axisId: sd.axisId,
            claimIds: Array.isArray(sd.claimIds) ? [...sd.claimIds] : [],
            ...(typeof sd.claimId === 'string' ? { claimId: sd.claimId } : {}),
            ...(typeof sd.claimDigest === 'string' ? { claimDigest: sd.claimDigest } : {}),
            ...(typeof sd.unitId === 'string' ? { unitId: sd.unitId } : {}),
            ...(typeof sd.contentDigest === 'string' ? { contentDigest: sd.contentDigest } : {}),
            ...(sd.claimDigests && typeof sd.claimDigests === 'object' ? { claimDigests: { ...sd.claimDigests } } : {}),
            ...(Array.isArray(sd.unitRefs) ? { unitRefs: sd.unitRefs.map((r) => (r && typeof r === 'object' ? { ...r } : r)) } : {}),
            schools: Array.isArray(sd.schools) ? [...sd.schools] : [],
            topicVi: sd.topicVi,
            winner: null,
            winnerProfileId: null,
            bothSidesKept: true,
            netting: false,
        })),
        {
            disputeId: 'DISP-D5-VCD-FOUR-SCHOOLS',
            axisId: 'phu_tu',
            claimIds: ['claim:entail:SYNTH-AX-04:R-AX04-01'],
            schools: vcdSchools,
            topicVi: 'Cung Vô Chính Diệu: giữ nguyên khác biệt giữa bốn trường phái, chỉ áp dụng phạm vi hẹp có kiểm soát tại cung Tử Tức.',
            winner: null,
            winnerProfileId: null,
            bothSidesKept: true,
            netting: false,
        },
    ];

    const unresolvedGaps = [];
    const rawUnreleasedNotices = Array.isArray(unresolvedAndCountervailing?.unreleasedPalaceNotices)
        ? unresolvedAndCountervailing.unreleasedPalaceNotices.filter((n) => n && typeof n === 'object')
        : [];
    for (const notice of rawUnreleasedNotices) {
        const pVi = PALACE_LABELS_VI[notice.palace] ?? notice.palace;
        unresolvedGaps.push({
            kind: 'UNRELEASED_PALACE_GAP',
            palaceId: notice.palace,
            voChinhDieu: Boolean(notice.voChinhDieu),
            textVi: GAP_TEXT_VI,
            summaryLabelVi: `Cung ${pVi}: ${GAP_TEXT_VI}`,
        });
    }
    const rawUndeterminedUnits = Array.isArray(unresolvedAndCountervailing?.undeterminedUnits)
        ? unresolvedAndCountervailing.undeterminedUnits.filter((u) => u && typeof u === 'object')
        : [];
    for (const u of rawUndeterminedUnits) {
        unresolvedGaps.push({
            kind: 'AUTHORIZED_RECORD_UNDETERMINED',
            palaceId: u.palace ?? u.functionId ?? null,
            starId: u.starId ?? null,
            unitId: u.unitId ?? null,
            contentDigest: u.contentDigest ?? null,
            summaryLabelVi: 'Bản ghi đã cấp quyền nhưng chưa đủ điều kiện xác định trên lá số này.',
        });
    }
    if (vcdStructuralEvidence && (vcdStructuralEvidence.status === 'UNRESOLVED' || vcdStructuralEvidence.status === 'UNRESOLVED_AUTHORITY')) {
        unresolvedGaps.push({
            kind: 'VCD_D5_1A_UNRESOLVED',
            palaceId: 'tu_tuc',
            status: vcdStructuralEvidence.status,
            reason: vcdStructuralEvidence.reason ?? null,
            summaryLabelVi: 'Ngữ cảnh Vô Chính Diệu tại cung Tử Tức đang giữ ở trạng thái chưa xác định.',
        });
    }
    const rawAbstainedClaims = Array.isArray(d4Entailment?.bridgeB_axisEntailment?.missingPremisePropagation?.abstainedClaims)
        ? d4Entailment.bridgeB_axisEntailment.missingPremisePropagation.abstainedClaims.filter((ab) => ab && typeof ab === 'object')
        : [];
    for (const ab of rawAbstainedClaims) {
        unresolvedGaps.push({
            kind: 'D4_R3_ABSTAINED_AXIS_CLAIM',
            claimId: ab.claimId,
            ...(typeof ab.claimDigest === 'string' ? { claimDigest: ab.claimDigest } : {}),
            ruleId: ab.ruleId,
            axisId: ab.axisId,
            gatingHold: ab.gatingHold ?? null,
            abstentionReasons: Array.isArray(ab.abstentionReasons) ? [...ab.abstentionReasons] : [],
            summaryLabelVi: 'Mệnh đề liên cung được giữ lại do còn tiền đề hoặc cổng quy ước chưa mở.',
        });
    }

    if (phase4Intelligence && typeof phase4Intelligence === 'object' && phase4Intelligence.ok === true) {
        const seenDisputes = new Set(schoolDifferences.map((sd) => sd.disputeId));
        const extraDisputes = Array.isArray(phase4Intelligence.crossSchoolDisagreements)
            ? phase4Intelligence.crossSchoolDisagreements
            : [];
        for (const disp of extraDisputes) {
            if (!disp || typeof disp !== 'object' || typeof disp.disputeId !== 'string' || seenDisputes.has(disp.disputeId)) continue;
            seenDisputes.add(disp.disputeId);
            schoolDifferences.push({
                disputeId: disp.disputeId,
                axisId: disp.axisId ?? null,
                claimIds: Array.isArray(disp.claimIds) ? [...disp.claimIds] : [],
                ...(typeof disp.claimId === 'string' ? { claimId: disp.claimId } : {}),
                ...(typeof disp.claimDigest === 'string' ? { claimDigest: disp.claimDigest } : {}),
                ...(typeof disp.unitId === 'string' ? { unitId: disp.unitId } : {}),
                ...(typeof disp.contentDigest === 'string' ? { contentDigest: disp.contentDigest } : {}),
                ...(disp.claimDigests && typeof disp.claimDigests === 'object' ? { claimDigests: { ...disp.claimDigests } } : {}),
                ...(Array.isArray(disp.unitRefs) ? { unitRefs: disp.unitRefs.map((r) => (r && typeof r === 'object' ? { ...r } : r)) } : {}),
                schools: Array.isArray(disp.schools) ? [...disp.schools] : [],
                topicVi: disp.topicVi,
                winner: null,
                winnerProfileId: null,
                bothSidesKept: true,
                netting: false,
            });
        }
        const phase4Unresolved = Array.isArray(phase4Intelligence.unknownPropagation?.items)
            ? phase4Intelligence.unknownPropagation.items
            : [];
        for (const item of phase4Unresolved) {
            if (!item || typeof item !== 'object' || typeof item.kind !== 'string') continue;
            unresolvedGaps.push({
                kind: item.kind,
                layer: item.layer ?? null,
                code: item.code ?? null,
                ...(typeof item.claimId === 'string' ? { claimId: item.claimId } : {}),
                ...(typeof item.claimDigest === 'string' ? { claimDigest: item.claimDigest } : {}),
                ...(typeof item.unitId === 'string' ? { unitId: item.unitId } : {}),
                ...(typeof item.contentDigest === 'string' ? { contentDigest: item.contentDigest } : {}),
                ...(Array.isArray(item.unitRefs) ? { unitRefs: item.unitRefs.map((r) => (r && typeof r === 'object' ? { ...r } : r)) } : {}),
                summaryLabelVi: item.summaryLabelVi ?? 'Mục cấu trúc liên tầng đang giữ ở trạng thái chưa xác định hoặc chờ quy ước.',
            });
        }
    }

    // D4-R7 full claim-ID & contentDigest traceability verification across ALL 6 sections
    const verifySingleRef = (claimId, claimDigest, unitId, contentDigest) => {
        if (typeof claimId !== 'string' || !claimId.length) return false;
        if (typeof claimDigest !== 'string' || !SHA256_HEX_RX.test(claimDigest)) return false;
        if (typeof contentDigest !== 'string' || !SHA256_HEX_RX.test(contentDigest)) return false;
        const served = servedUnitMap.get(unitId);
        if (!served || served.contentDigest !== contentDigest) return false;
        if (typeof served.claimDigest === 'string' && served.claimDigest !== claimDigest) return false;
        const expectedDigest = computeExpectedClaimDigest({ unitId, contentDigest }, claimId);
        if (claimDigest !== expectedDigest) return false;
        const bc = bridgeCByUnitId.get(unitId);
        if (bc && (bc.claimId !== claimId || bc.contentDigest !== contentDigest || bc.claimDigest !== claimDigest)) return false;
        return true;
    };
    const verifyUnitClaim = (entry) => {
        if (!entry || !verifySingleRef(entry.claimId, entry.claimDigest, entry.unitId, entry.contentDigest)) return false;
        if (entry.kind === 'COUNTERVAILING_PALACE_GROUP') {
            if (!verifySingleRef(entry.countervailingClaimId, entry.countervailingClaimDigest, entry.countervailingUnitId, entry.countervailingContentDigest)) return false;
            for (const r of [...(entry.favourableRefs ?? []), ...(entry.unfavourableRefs ?? [])]) {
                if (!verifySingleRef(r.claimId, r.claimDigest, r.unitId, r.contentDigest)) return false;
            }
        } else if (entry.kind === 'COUNTERVAILING_CHART_WIDE_SAMPLE') {
            if (!verifySingleRef(entry.countervailingClaimId, entry.countervailingClaimDigest, entry.countervailingUnitId, entry.countervailingContentDigest)) return false;
        }
        return true;
    };
    const verifyClaimRefEntry = (entry) => {
        if (!entry || typeof entry !== 'object') return false;
        if (entry.unitId !== undefined || entry.contentDigest !== undefined || entry.claimId !== undefined || entry.claimDigest !== undefined) {
            if (entry.kind === 'AUTHORIZED_RECORD_UNDETERMINED') {
                if (entry.unitId !== null && (typeof entry.unitId !== 'string' || !entry.unitId.length || typeof entry.contentDigest !== 'string' || !SHA256_HEX_RX.test(entry.contentDigest))) {
                    return false;
                }
                if (entry.claimDigest !== undefined && (typeof entry.claimDigest !== 'string' || !SHA256_HEX_RX.test(entry.claimDigest))) {
                    return false;
                }
            } else if (entry.kind === 'D4_R3_ABSTAINED_AXIS_CLAIM') {
                if (typeof entry.claimId !== 'string' || !entry.claimId.length) return false;
                if (entry.claimDigest !== undefined) {
                    if (typeof entry.claimDigest !== 'string' || !SHA256_HEX_RX.test(entry.claimDigest)) return false;
                    const ax = axisClaimMap.get(entry.claimId);
                    if (ax && ax.claimDigest !== entry.claimDigest) return false;
                }
            } else if (entry.unitId !== undefined || entry.contentDigest !== undefined) {
                const cid = entry.claimId ?? (typeof entry.unitId === 'string' ? `claim:released:${entry.unitId}` : '');
                const cd = entry.claimDigest ?? bridgeCByUnitId.get(entry.unitId)?.claimDigest ?? '';
                if (!verifySingleRef(cid, cd, entry.unitId, entry.contentDigest)) return false;
            } else if (entry.claimDigest !== undefined) {
                if (typeof entry.claimId !== 'string' || typeof entry.claimDigest !== 'string' || !SHA256_HEX_RX.test(entry.claimDigest)) return false;
                const knownClaim = axisClaimMap.get(entry.claimId) ?? bridgeCByClaimId.get(entry.claimId);
                if (knownClaim && knownClaim.claimDigest !== entry.claimDigest) return false;
            }
        }
        if (Array.isArray(entry.unitRefs)) {
            for (const r of entry.unitRefs) {
                if (!r || typeof r !== 'object' || !verifySingleRef(r.claimId ?? `claim:released:${r.unitId}`, r.claimDigest, r.unitId, r.contentDigest)) {
                    return false;
                }
            }
        }
        if (Array.isArray(entry.claimIds)) {
            for (const cid of entry.claimIds) {
                if (typeof cid !== 'string' || !cid.length) return false;
                if (cid.startsWith('claim:released:')) {
                    const uId = cid.slice('claim:released:'.length);
                    const served = servedUnitMap.get(uId);
                    if (!served) return false;
                    const expectedDigest = entry.claimDigests?.[cid] ?? bridgeCByUnitId.get(uId)?.claimDigest;
                    if (expectedDigest) {
                        const authoritative = computeExpectedClaimDigest(served, cid);
                        if (
                            !SHA256_HEX_RX.test(expectedDigest)
                            || expectedDigest !== authoritative
                            || (bridgeCByUnitId.get(uId)?.claimDigest && bridgeCByUnitId.get(uId).claimDigest !== expectedDigest)
                        ) {
                            return false;
                        }
                    }
                } else if (axisClaimMap.size > 0) {
                    const ax = axisClaimMap.get(cid);
                    if (!ax) return false;
                    if (entry.claimDigests && Object.hasOwn(entry.claimDigests, cid) && entry.claimDigests[cid] !== ax.claimDigest) {
                        return false;
                    }
                } else if (entry.claimDigests && Object.hasOwn(entry.claimDigests, cid)) {
                    if (typeof entry.claimDigests[cid] !== 'string' || !SHA256_HEX_RX.test(entry.claimDigests[cid])) return false;
                }
            }
        }
        return true;
    };

    const allClaimEntries = [
        ...primaryStructuralThemes,
        ...supportingEvidence,
        ...mitigatingAggravatingConditions,
    ];
    const allSectionClaimsVerified = !hasMalformedEvidenceIndexEntry
        && !hasMalformedBridgeCClaim
        && !hasMalformedCountervailingRef
        && allClaimEntries.every(verifyUnitClaim)
        && contradictions.every(verifyClaimRefEntry)
        && schoolDifferences.every(verifyClaimRefEntry)
        && unresolvedGaps.every(verifyClaimRefEntry);
    if (!allSectionClaimsVerified) {
        return {
            ...baseGovernance,
            authorityActive: true,
            status: 'WITHHELD_TRACEABILITY_ERROR',
            traceStatus: 'INCOMPLETE_CLAIM_TRACE',
            d4R7TraceabilityComplete: false,
            holds: ['D4_R7_CLAIM_TRACE_INCOMPLETE'],
            incompleteTracePalaces: [],
            primaryStructuralThemes: [],
            supportingEvidence: [],
            mitigatingAggravatingConditions: [],
            contradictions: [],
            schoolDifferences: [],
            unresolvedGaps: [],
            referencedClaimIds: [],
            referencedUnitIds: [],
            byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
            byteBudgetWithinLimit: true,
        };
    }

    const referencedClaimIds = [...new Set([
        ...allClaimEntries.map((e) => e.claimId),
        ...mitigatingAggravatingConditions.map((e) => e.countervailingClaimId).filter(Boolean),
    ])];
    const referencedUnitIds = [...new Set([
        ...allClaimEntries.map((e) => e.unitId),
        ...mitigatingAggravatingConditions.map((e) => e.countervailingUnitId).filter(Boolean),
    ])];

    const draft = {
        ...baseGovernance,
        authorityActive: true,
        status: 'READY_STRUCTURAL_WITHHELD',
        traceStatus: 'COMPLETE',
        d4R7TraceabilityComplete: true,
        holds: [],
        incompleteTracePalaces: [],
        primaryStructuralThemes: effectiveUncertain ? [] : primaryStructuralThemes,
        supportingEvidence: effectiveUncertain ? [] : supportingEvidence,
        mitigatingAggravatingConditions: effectiveUncertain ? [] : mitigatingAggravatingConditions,
        contradictions,
        schoolDifferences,
        unresolvedGaps,
        referencedClaimIds: effectiveUncertain ? [] : referencedClaimIds,
        referencedUnitIds: effectiveUncertain ? [] : referencedUnitIds,
        publicEvidenceClearedForUncertainty: effectiveUncertain,
        byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
        byteBudgetWithinLimit: true,
    };
    const datedProblems = findDatedEventProblems(draft);
    if (datedProblems.length > 0) {
        return {
            ...baseGovernance,
            authorityActive: true,
            status: 'BLOCKED_DATED_EVENT_VIOLATION',
            traceStatus: 'INCOMPLETE_TRACE',
            d4R7TraceabilityComplete: false,
            holds: ['DATED_EVENT_CLAIM_REFUSED'],
            datedEventProblemsCount: datedProblems.length,
            incompleteTracePalaces: [],
            primaryStructuralThemes: [],
            supportingEvidence: [],
            mitigatingAggravatingConditions: [],
            contradictions: [],
            schoolDifferences: [],
            unresolvedGaps: [],
            referencedClaimIds: [],
            referencedUnitIds: [],
            byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
            byteBudgetWithinLimit: true,
        };
    }
    const byteLength = Buffer.byteLength(JSON.stringify(draft), 'utf8');
    if (byteLength > SUMMARY_BYTE_BUDGET_MAX) {
        return {
            ...baseGovernance,
            authorityActive: true,
            status: 'WITHHELD_BUDGET_EXCEEDED',
            traceStatus: 'INCOMPLETE_BUDGET_EXCEEDED',
            d4R7TraceabilityComplete: false,
            holds: ['D4_TRACEABLE_SUMMARY_BUDGET_EXCEEDED'],
            incompleteTracePalaces: [],
            primaryStructuralThemes: [],
            supportingEvidence: [],
            mitigatingAggravatingConditions: [],
            contradictions: [],
            schoolDifferences: [],
            unresolvedGaps: [{ kind: 'BUDGET_EXCEEDED', byteLength, byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX, textVi: GAP_TEXT_VI }],
            referencedClaimIds: [],
            referencedUnitIds: [],
            byteBudgetMax: SUMMARY_BYTE_BUDGET_MAX,
            byteBudgetWithinLimit: false,
        };
    }
    return draft;
}

function normalizeAuthorityKeySet(input, seen = new Set()) {
    if (input === null || typeof input !== 'object' || utilTypes.isProxy(input) || seen.has(input) || seen.size >= 8) return null;
    seen.add(input);
    if (utilTypes.isSet(input)) {
        const keys = new Set();
        for (const key of Set.prototype.values.call(input)) {
            if (typeof key !== 'string' || keys.size >= 4096) return null;
            keys.add(key);
        }
        return keys;
    }
    if (Array.isArray(input)) {
        const keys = synthesisData(input);
        return keys && keys.every((key) => typeof key === 'string') ? new Set(keys) : null;
    }
    if (!isPlainRecord(input)) return null;
    for (const key of ['activeAuthorityKeys', 'activeDecisions', 'active']) {
        const d = ownData(input, key);
        if (d.found && !d.data) return null;
        if (d.data && d.value != null) return normalizeAuthorityKeySet(d.value, seen);
    }
    return null;
}

/**
 * M7 / Layer 3 Temporal Boundary Gate disclosure for synthesis responses.
 * Explicitly reports temporal authority and withheld temporal prose / event prediction status.
 */
export function buildTemporalBoundaryDisclosure(options = {}) {
    const keySet = normalizeAuthorityKeySet(options);
    return {
        schema: TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA,
        d7AuthorityKey: DK.D7_LN1,
        d7Adopted: Boolean(keySet && keySet.has(DK.D7_LN1)),
        temporalProseAllowed: false,
        activeCapabilities: ['PURE_STRUCTURAL_LIMIT_ANCHORS_ONLY'],
        withheldCapabilities: ['DAI_HAN_PROSE', 'TIEU_HAN_PROSE', 'LUU_NIEN_PROSE', 'TEMPORAL_EVENT_PREDICTION'],
        disclosureVi: 'Luận giải văn xuôi Đại Hạn, Tiểu Hạn, Lưu Niên và dự đoán sự kiện theo thời gian được giữ lại cho đến khi quy ước tầng vận hạn được thông qua và thẩm định biên tập.',
    };
}

/**
 * 4-Layer Separation & API/Frontend Contract Summary.
 */
export function buildFourLayerIsolationSummary(options = {}) {
    const sections = synthesisData(optData(options, 'sections', null));
    const evidenceUnits = synthesisData(optData(options, 'evidenceUnits', null));
    const keySet = normalizeAuthorityKeySet(optData(options, 'activeAuthorityKeys', null));
    const d2Adopted = Boolean(
        keySet && (
            keySet.has('MDC-D2/1#D2')
            || keySet.has('MDC-D2/1')
            || D2_REQUIRED_KEYS.every((k) => keySet.has(k))
        )
    );
    const d7Adopted = Boolean(
        keySet && (
            keySet.has(DK.D7_LN1)
            || keySet.has('MDC-D7/1')
        )
    );
    const d4Adopted = Boolean(
        keySet && (
            keySet.has('MDC-D4/1#D4')
            || keySet.has(DK.D4_A)
            || keySet.has('MDC-D4/1')
        )
    );
    const mtc = sections?.menhThanCuc ?? null;
    const menhObj = mtc?.menh ?? sections?.menh ?? null;
    const thanObj = mtc?.than ?? sections?.than ?? null;
    const menhAvailable = Boolean(
        menhObj && (
            menhObj.available === true
            || menhObj.branchId != null
            || menhObj.branchName != null
            || (typeof menhObj.functionId === 'string' && menhObj.functionId.length > 0 && menhObj.branchId !== null)
            || (Array.isArray(menhObj.hostedMajorStarIds) && menhObj.hostedMajorStarIds.length > 0)
            || (Array.isArray(menhObj.citedUnitIds) && menhObj.citedUnitIds.length > 0)
        )
    );
    const thanAvailable = Boolean(
        thanObj && (
            thanObj.available === true
            || thanObj.branchId != null
            || thanObj.branchName != null
            || (typeof thanObj.functionId === 'string' && thanObj.functionId.length > 0)
            || (typeof thanObj.thanCuFunctionId === 'string' && thanObj.thanCuFunctionId.length > 0)
        )
    );
    const sourceUnits = Array.isArray(evidenceUnits)
        ? evidenceUnits
        : (Array.isArray(sections?.evidenceAttribution?.entries) ? sections.evidenceAttribution.entries : []);
    const citedUnitIds = [];
    const seenUnits = new Set();
    for (const item of sourceUnits) {
        const id = typeof item === 'string' ? item : (item?.unitId ?? item?.evidenceId ?? null);
        if (typeof id === 'string' && id.length > 0 && !seenUnits.has(id)) {
            seenUnits.add(id);
            citedUnitIds.push(id);
        }
    }
    const releasedUnitCount = Array.isArray(evidenceUnits)
        ? (citedUnitIds.length > 0 ? citedUnitIds.length : evidenceUnits.filter(Boolean).length)
        : citedUnitIds.length;
    const formationLinkage = isPlainRecord(sections?.formationLinkage) ? sections.formationLinkage : null;
    const rawLinkedFormations = d2Adopted
        && formationLinkage?.d2Active === true
        && formationLinkage?.status === 'ACTIVE_LINKED'
        && Array.isArray(formationLinkage.linkedFormations)
        ? formationLinkage.linkedFormations
        : [];
    const validLinkedFormations = rawLinkedFormations.filter(
        (item) => isPlainRecord(item) && typeof item.formationId === 'string' && item.formationId.length > 0,
    );
    const releasedFormationCount = validLinkedFormations.length === rawLinkedFormations.length
        ? validLinkedFormations.length
        : 0;
    const formationsStatus = !d2Adopted
        ? 'WITHHELD_PENDING_MDC_D2_1'
        : (releasedFormationCount > 0 ? 'AUTHORITY_ACTIVE_LINKED_UNITS' : 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    return {
        schema: FOUR_LAYER_ISOLATION_SCHEMA,
        layer1NatalFoundation: {
            status: 'ACTIVE',
            menhAvailable,
            thanAvailable,
        },
        layer2ReleasedUnits: {
            status: 'ACTIVE',
            releasedUnitCount,
            citedUnitIds,
            polarityNetting: 'FORBIDDEN',
            numericScoring: 'FORBIDDEN',
        },
        layer3FormationsAndTemporal: {
            formationsStatus,
            temporalStatus: d7Adopted ? 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS' : 'WITHHELD_PENDING_MDC_D7_1',
            releasedFormationCount,
            releasedTemporalCount: 0,
        },
        layer4CrossSchoolExperimental: {
            status: 'ISOLATED_NON_PUBLIC',
            d4Adopted,
            ...CLOSED_CROSS_SCHOOL_OUTPUT,
        },
    };
}

const FORBIDDEN_DIAGNOSTIC_PROSE_KEYS = Object.freeze(new Set([
    'paragraphs',
    'summaryVi',
    'prose',
    'interpretation',
    'editorial',
    'textVi',
    'readingVi',
    'narrativeVi',
    'claimVi',
    'generatedProse',
    'temporalProse',
    'formationProse',
]));

const FORBIDDEN_DIAGNOSTIC_SCORE_KEYS = Object.freeze(new Set([
    'score',
    'scores',
    'numericScore',
    'totalScore',
    'netScore',
    'polarityScore',
    'verdict',
    'rank',
    'ranking',
    'rating',
    'weight',
    'nettedPolarity',
]));

const SKIPPED_HEAVY_ENVELOPE_SUBTREES = Object.freeze(new Set([
    'releasedEditorialEnvelope',
    'releasedSynthesis',
    'sections',
    'evidenceUnits',
    'palaces',
    'wholeChart',
    'wave5ControlledSynthesis',
]));

function deepFreezeValue(v, seen = new WeakSet()) {
    if (v === null || typeof v !== 'object' || seen.has(v)) return v;
    seen.add(v);
    for (const k of Reflect.ownKeys(v)) {
        const d = Object.getOwnPropertyDescriptor(v, k);
        if (d && Object.hasOwn(d, 'value')) deepFreezeValue(d.value, seen);
    }
    return Object.freeze(v);
}

// Only use this after the complete diagnostic graph has passed descriptor validation.
function diagnosticField(node, key) {
    if (node === null || typeof node !== 'object') return undefined;
    const descriptor = Object.getOwnPropertyDescriptor(node, key);
    return descriptor?.enumerable && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined;
}

function scanAndSanitizeDiagnosticEnvelope(node, counters, depth = 0, seen = new WeakSet()) {
    if (node === null || node === undefined) return node;
    if (typeof node !== 'object') return node;
    if (seen.has(node) || depth > 8) return null;
    seen.add(node);
    if (Array.isArray(node)) {
        const length = Object.getOwnPropertyDescriptor(node, 'length').value;
        return Array.from({ length }, (_, i) => scanAndSanitizeDiagnosticEnvelope(
            diagnosticField(node, String(i)), counters, depth + 1, seen,
        ));
    }
    const out = {};
    for (const key of Object.keys(node)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
        const val = diagnosticField(node, key);
        if (FORBIDDEN_DIAGNOSTIC_PROSE_KEYS.has(key)) {
            if (key === 'interpretation' && val === null) {
                Object.defineProperty(out, 'interpretation', { value: null, enumerable: true });
            } else {
                counters.strippedProseCount += 1;
            }
            continue;
        }
        if (FORBIDDEN_DIAGNOSTIC_SCORE_KEYS.has(key)) {
            counters.strippedScoreCount += 1;
            continue;
        }
        if (depth === 0 && SKIPPED_HEAVY_ENVELOPE_SUBTREES.has(key)) {
            // Still scan inside skipped subtrees in case an adversarial caller hid prose/scores there,
            // but never copy editorial/synthesis subtrees into structural diagnostics.
            scanAndSanitizeDiagnosticEnvelope(val, counters, depth + 1, seen);
            continue;
        }
        Object.defineProperty(out, key, {
            value: scanAndSanitizeDiagnosticEnvelope(val, counters, depth + 1, seen), enumerable: true,
        });
    }
    return out;
}

/**
 * Pure optional adapter function that accepts a structural envelope (such as Anti 3's buildFourLayerEvidenceEnvelope /
 * buildM6EvidenceBridgeSync output), strips/rejects any attempt to inject prose or numeric scores, and records only
 * non-interpretive structural readiness diagnostics (`diagnosticsOnly: true`, `publicProseInjected: false`) while
 * refusing to alter `sections` or `evidenceUnits`.
 */
export function attachVerifiedStructuralDiagnostics(synthesis, structuralEnvelope) {
    synthesis = synthesisData(synthesis);
    if (!isPlainRecord(synthesis)) {
        return deepFreezeValue({
            ok: false,
            code: 'INVALID_SYNTHESIS_TARGET',
            diagnosticsOnly: true,
            publicProseInjected: false,
            structuralDiagnostics: null,
        });
    }
    const counters = { strippedProseCount: 0, strippedScoreCount: 0 };
    // Match the M6 bridge's envelope budget and hidden authority metadata. Validate first,
    // then synchronously read the checked graph; the projection omits the heavyweight evidence payload.
    const isValidEnvelope = isPlainRecord(structuralEnvelope) && isBoundedPlainEnvelope(structuralEnvelope, {
        ...SYNTHESIS_BOUNDARY_LIMITS, nodes: 1_000_000, keys: 8192, string: 65536,
    });
    if (!isValidEnvelope) structuralEnvelope = null;
    const sanitizedEnvelope = isValidEnvelope
        ? scanAndSanitizeDiagnosticEnvelope(structuralEnvelope, counters)
        : null;
    const expEnv = diagnosticField(structuralEnvelope, 'experimentalStructuralEnvelope') ?? structuralEnvelope;
    const schema = diagnosticField(structuralEnvelope, 'schema');
    const schemaVersion = diagnosticField(structuralEnvelope, 'schemaVersion');
    const bridgeDigest = diagnosticField(structuralEnvelope, 'bridgeDigest');
    const authorityMode = diagnosticField(structuralEnvelope, 'authorityMode');
    const schoolProfileId = diagnosticField(structuralEnvelope, 'schoolProfileId');
    const isolation = diagnosticField(structuralEnvelope, 'envelopeIsolation');
    const dimensions = diagnosticField(structuralEnvelope, 'linkageDimensions');
    const structuralDiagnostics = {
        schema: VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
        diagnosticsOnly: true,
        publicProseInjected: false,
        numericScoringInjected: false,
        sectionsAltered: false,
        evidenceUnitsAltered: false,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        interpretation: null,
        envelopeAccepted: isValidEnvelope,
        sourceSchema: typeof schema === 'string' ? schema : (typeof schemaVersion === 'string' ? schemaVersion : null),
        bridgeDigest: typeof bridgeDigest === 'string' ? bridgeDigest : null,
        authorityMode: typeof authorityMode === 'string' ? authorityMode : 'CLOSED_DEFAULT',
        schoolProfileId: typeof schoolProfileId === 'string' ? schoolProfileId : null,
        envelopeIsolationVerified: diagnosticField(isolation, 'valid') === true && diagnosticField(isolation, 'isolated') === true,
        linkageDimensionKeys: dimensions !== null && typeof dimensions === 'object' ? Object.keys(dimensions) : [],
        experimentalEngines: (() => {
            const readEngineStatus = (prefix, suffix) => {
                const key = `${prefix}${suffix}`;
                const status = diagnosticField(diagnosticField(expEnv, key), 'status');
                return typeof status === 'string' ? status : null;
            };
            return {
                formationsExtStatus: readEngineStatus('formations', 'V3Ext'),
                trungChauSystemStatus: readEngineStatus('trung', 'Chau60'),
                flyingStarStatus: readEngineStatus('phi', 'Tinh'),
                parityAuditStatus: readEngineStatus('formation', 'Parity'),
                publicProseAllowed: false,
            };
        })(),
        sanitization: {
            proseInjectionDetected: counters.strippedProseCount > 0,
            scoreInjectionDetected: counters.strippedScoreCount > 0,
            strippedProseCount: counters.strippedProseCount,
            strippedScoreCount: counters.strippedScoreCount,
            totalStrippedCount: counters.strippedProseCount + counters.strippedScoreCount,
            status: (counters.strippedProseCount > 0 || counters.strippedScoreCount > 0)
                ? 'SANITIZED_INJECTION_STRIPPED'
                : 'CLEAN_STRUCTURAL_ONLY',
        },
        sanitizedEnvelope,
    };
    return deepFreezeValue({
        ...synthesis,
        sections: synthesis.sections,
        evidenceUnits: synthesis.evidenceUnits,
        diagnosticsOnly: true,
        publicProseInjected: false,
        structuralDiagnostics,
    });
}

/**
 * Wave 5/6 Controlled M6 Synthesis builder over authorized released units.
 */
export function buildWave5ControlledSynthesis(options = {}) {
    return sectionBoundary(options, buildWave5ControlledSynthesisFromData);
}

function buildWave5ControlledSynthesisFromData({ chart, palaces = [], byFn = {}, formationLinkage = null, evidenceIndex = [], active = null, releasedFormations = [], authority = null }) {
    const menhThanCuc = buildMenhThanCuc(chart, byFn);
    const phucTaiQuan = buildPhucTaiQuanLinkage(byFn);
    const tamPhuongTuChinh = byFn?.menh?.tamPhuongTuChinhLinkage ?? buildTamPhuongTuChinhLinkage(byFn, 'menh');
    const controlledFormationLinkage = buildControlledFormationLinkage(formationLinkage, active, evidenceIndex, releasedFormations);
    const evidenceAttribution = buildEvidenceAttribution(evidenceIndex, {
        menhThanCuc: menhThanCuc.citedUnitIds,
        phucTaiQuan: phucTaiQuan.allFrameCitedUnitIds,
        tamPhuongTuChinh: tamPhuongTuChinh.citedUnitIds,
    });
    const unresolvedAndCountervailing = buildUnresolvedAndCountervailing(palaces, menhThanCuc, phucTaiQuan, tamPhuongTuChinh, active);
    const temporalBoundary = unresolvedAndCountervailing.temporalBoundary;
    const unresolvedDisclosures = unresolvedAndCountervailing;
    const sections = {
        menhThanCuc,
        phucTaiQuan,
        tamPhuongTuChinh,
        formationLinkage: controlledFormationLinkage,
        evidenceAttribution,
        unresolvedDisclosures,
        unresolvedAndCountervailing,
    };
    const evidenceUnits = evidenceAttribution.entries;
    const fourLayerIsolation = buildFourLayerIsolationSummary({
        sections,
        evidenceUnits,
        activeAuthorityKeys: active,
    });
    const d4GovernanceGuard = { ...D4_GOVERNANCE_GUARD };
    const d4ContractBoundary = buildD4ContractBoundary(active, authority);
    return {
        menhThanCuc,
        phucTaiQuan,
        tamPhuongTuChinh,
        formationLinkage: controlledFormationLinkage,
        evidenceAttribution,
        unresolvedAndCountervailing,
        unresolvedDisclosures,
        sections,
        evidenceUnits,
        temporalBoundary,
        fourLayerIsolation,
        d4GovernanceGuard,
        d4ContractBoundary,
        controlledSynthesisPolicy: d4ContractBoundary,
        method: 'NONE',
        interpretation: null,
        publication: 'WITHHELD',
    };
}

/**
 * Layer 4 temporal readiness metadata (D-7 / M7 linkage).
 * Even when MDC-D7/1#D7-LN1 is adopted, it authorizes ONLY the Lưu Thái Tuế year-branch calculation pointer,
 * never generic Lưu Niên, Đại Vận, Tiểu Vận, dated-event claims or period prose.
 */
export function buildTemporalReadiness(active = null, d7DecisionKey = 'MDC-D7/1#D7-LN1') {
    active = synthesisData(active);
    const known = Array.isArray(active);
    const ln1Status = !known ? 'UNKNOWN_NO_CAPABILITY' : active.includes(d7DecisionKey) ? 'ACTIVE' : 'INACTIVE';
    return {
        labelVi: SECTION_LABELS_VI.temporalReadiness,
        contract: 'MDC-D7/1',
        luuThaiTuePointer: {
            decision: d7DecisionKey,
            conventionId: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH',
            status: ln1Status,
            scope: 'CALCULATION_POINTER_ONLY',
            meaningAuthorized: false,
        },
        openLayers: {
            daiVan: 'UNRESOLVED_D7_OPEN',
            tieuVan: 'UNRESOLVED_D7_OPEN',
            luuNien: 'UNRESOLVED_D7_OPEN',
            periodTuHoa: 'BLOCKED_OR_UNADOPTED',
        },
        natalOverlayPolicy: {
            natalCitationMode: 'IDENTITY_ONLY_LABELLED_NATAL',
            periodRelabel: 'FORBIDDEN',
            datedEvents: 'FORBIDDEN',
            natalVsHanPrecedence: 'UNRESOLVED_CROSS_SCHOOL',
        },
        releasedTemporalUnits: 0,
        periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT',
        publication: 'WITHHELD',
    };
}

/**
 * Explicit four-layer limitations and gate summary for wholeChart.limitations.
 */
export function buildFourLayerLimitations(palaces, formationLinkage, active = null) {
    active = synthesisData(active);
    const known = Array.isArray(active);
    const has = (k) => Boolean(known && active.includes(k));
    const safePalaces = safePlainRecordArray(synthesisData(palaces)).filter((p) => VALID_PALACE_FUNCTIONS.has(p.functionId));
    const servedPalaces = new Set(safePalaces.filter((p) => Array.isArray(p.evidence) && p.evidence.length > 0).map((p) => p.functionId));
    const vcdPalaces = safePalaces.filter((p) => p.structure?.voChinhDieu).map((p) => p.functionId);
    const gaps = new Set(safePalaces.map((p) => p.functionId));
    const gapPalaces = [...gaps].filter((id) => !servedPalaces.has(id));
    for (const id of PALACE_FUNCTION_ORDER) if (!gaps.has(id)) gapPalaces.push(id);
    return {
        labelVi: SECTION_LABELS_VI.limitations,
        fourLayerGates: {
            layer1MajorStarContextual: {
                servedPalaceCount: servedPalaces.size,
                gapPalaceIds: gapPalaces,
                voChinhDieuPalaceIds: vcdPalaces,
                d5BorrowingStatus: 'UNRESOLVED_D5',
                d51aActive: has(DK.D5_1A),
            },
            layer2SupportingStarContextual: {
                servedUnitCount: safePalaces.reduce((n, p) => n + (Array.isArray(p.groups?.supporting) ? p.groups.supporting.length : 0), 0),
                generalKnowledgeOnlyMode: 'COLLAPSED_OPTIONAL_NEVER_SUBSTITUTED',
            },
            layer3FormationAuthority: {
                contract: 'D2-FORMATION-AUTHORITY/v1',
                evaluatedStatus: safeOwnField(formationLinkage, 'status') ?? 'NOT_EVALUABLE',
                d2StructActive: has('MDC-D2/1#D2-STRUCT'),
                d2DigestActive: has('MDC-D2/1#D2-DIGEST'),
                d2UnitActive: has('MDC-D2/1#D2-UNIT'),
                proseEligibility: 'WITHHELD',
            },
            layer4SynthesisAndTemporal: {
                d4Contract: 'D4-SYNTHESIS-METHOD/v1',
                d4Active: has('MDC-D4/1#D4-A'),
                d4EntailmentActive: has(DK.D4_ENTAILMENT_V1),
                d7Contract: 'MDC-D7/1',
                d7Ln1Active: has('MDC-D7/1#D7-LN1'),
                entailmentContractStatus: has(DK.D4_ENTAILMENT_V1) ? 'ACTIVE' : 'NOT_ADOPTED',
                perClaimDigestReviewStatus: 'NOT_PERFORMED',
                method: 'NONE',
                publication: 'WITHHELD',
            },
        },
        invariants: {
            numericScoring: 'FORBIDDEN',
            polarityNetting: 'FORBIDDEN',
            crossSourceClaimMerge: 'FORBIDDEN',
            vcdBorrowingInference: 'FORBIDDEN',
            periodRelabelOfNatalUnits: 'FORBIDDEN',
        },
    };
}

export const PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA = 'b3.controlled-whole-chart-intelligence/1';
export const CONTROLLED_SEVEN_THEMES_SCHEMA = 'b3.controlled-seven-themes/1';

export const SEVEN_THEME_IDS = Object.freeze([
    'personality_behavior',
    'career_development',
    'financial_tendencies',
    'relationships_family',
    'social_interactions',
    'strengths_vulnerabilities',
    'life_period_tendencies',
]);

export const SEVEN_THEME_LABELS_VI = Object.freeze({
    personality_behavior: 'Tính cách & khuynh hướng hành xử',
    career_development: 'Sự nghiệp & phát triển công việc',
    financial_tendencies: 'Khuynh hướng tài chính',
    relationships_family: 'Quan hệ & gia đình',
    social_interactions: 'Giao tiếp & quan hệ xã hội',
    strengths_vulnerabilities: 'Điểm mạnh & điểm cần lưu ý',
    life_period_tendencies: 'Khuynh hướng theo giai đoạn',
});

export const ELEVEN_SYNTHESIS_DOMAIN_IDS = Object.freeze([
    'menh_than_cuc',
    'major_stars',
    'supporting_stars',
    'star_systems_60',
    'tam_phuong_tu_chinh',
    'twelve_palace_relations',
    'formation_lifecycle',
    'tu_hoa_phi_tinh',
    'vo_chinh_dieu',
    'authorized_temporal',
    'whole_chart_synthesis',
]);

const PHASE4_HAN_STRIP_RX = /[㐀-鿿豈-﫿]/g;
const stripHan = (s) => (typeof s === 'string' ? s.replace(PHASE4_HAN_STRIP_RX, '').replace(/\s{2,}/g, ' ').trim() : null);

export const SYNTH_AXIS_IDS = Object.freeze([
    'SYNTH-AX-01',
    'SYNTH-AX-02',
    'SYNTH-AX-03',
    'SYNTH-AX-04',
    'SYNTH-AX-05',
    'SYNTH-AX-06',
    'SYNTH-AX-07',
]);

export const SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI = Object.freeze({
    INCOMPLETE_TRACE: Object.freeze({
        personality_behavior: 'Tính cách & khuynh hướng hành xử: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        career_development: 'Sự nghiệp & phát triển công việc: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        financial_tendencies: 'Khuynh hướng tài chính: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        relationships_family: 'Quan hệ & gia đình: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        social_interactions: 'Giao tiếp & quan hệ xã hội: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        strengths_vulnerabilities: 'Điểm mạnh & điểm cần lưu ý: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
        life_period_tendencies: 'Khuynh hướng theo giai đoạn: tạm giữ do dấu vết lựa chọn trên lá số chưa hoàn tất.',
    }),
    UNCERTAIN: Object.freeze({
        personality_behavior: 'Tính cách & khuynh hướng hành xử: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        career_development: 'Sự nghiệp & phát triển công việc: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        financial_tendencies: 'Khuynh hướng tài chính: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        relationships_family: 'Quan hệ & gia đình: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        social_interactions: 'Giao tiếp & quan hệ xã hội: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        strengths_vulnerabilities: 'Điểm mạnh & điểm cần lưu ý: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
        life_period_tendencies: 'Khuynh hướng theo giai đoạn: chưa thể tổng hợp khuynh hướng do dữ kiện lịch âm hoặc giờ sinh chưa xác định.',
    }),
    STRUCTURAL: Object.freeze({
        personality_behavior: Object.freeze([
            'Tính cách & khuynh hướng hành xử: tổng hợp chỉ dấu cấu trúc tại cung Mệnh, Thân cư và Phúc Đức, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Tính cách & khuynh hướng hành xử: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        career_development: Object.freeze([
            'Sự nghiệp & phát triển công việc: tổng hợp chỉ dấu cấu trúc tại cung Quan Lộc, Mệnh và Thiên Di, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Sự nghiệp & phát triển công việc: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        financial_tendencies: Object.freeze([
            'Khuynh hướng tài chính: tổng hợp chỉ dấu cấu trúc tại cung Tài Bạch, Điền Trạch và Phúc Đức, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Khuynh hướng tài chính: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        relationships_family: Object.freeze([
            'Quan hệ & gia đình: tổng hợp chỉ dấu cấu trúc tại cung Phu Thê, Tử Tức, Phụ Mẫu và Huynh Đệ, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Quan hệ & gia đình: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        social_interactions: Object.freeze([
            'Giao tiếp & quan hệ xã hội: tổng hợp chỉ dấu cấu trúc tại cung Thiên Di, Nô Bộc và Huynh Đệ, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Giao tiếp & quan hệ xã hội: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        strengths_vulnerabilities: Object.freeze([
            'Điểm mạnh & điểm cần lưu ý: tổng hợp cân bằng cấu trúc 12 cung bao gồm trục Tật Ách, cách cục và giải cứu, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Điểm mạnh & điểm cần lưu ý: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
        life_period_tendencies: Object.freeze([
            'Khuynh hướng theo giai đoạn: ghi nhận ranh giới tầng vận hạn trên trục chuẩn không dự đoán sự kiện, giữ nguyên đồng thời các chiều thuận, trung tính/hỗn hợp và trái chiều (không bù trừ, không chấm điểm).',
            'Khuynh hướng theo giai đoạn: bảo toàn đầy đủ các điểm dị biệt giữa trường phái và cổng quy ước đang mở.',
        ]),
    }),
});

/**
 * Deterministic Seven-Theme Whole-Chart Synthesis (`b3.controlled-seven-themes/1`).
 * Integrates signals across all 11 canonical domains into the 7 fixed life themes while enforcing
 * `method: 'NONE'`, `scoring: 'NONE'`, `netting: false`, `numericScoring: 'FORBIDDEN'`, `winner: null`,
 * `publication: 'WITHHELD'`, zero dated-event/mortality/disease/divorce/wealth predictions, and
 * fail-closed calendar/hour uncertainty degradation.
 */
export function buildControlledSevenThemesSynthesis(rawOpts = {}) {
    return sectionBoundary(rawOpts, buildControlledSevenThemesSynthesisFromData, { incompleteTrace: true });
}

function buildControlledSevenThemesSynthesisFromData(rawOpts) {
    const chart = optData(rawOpts, 'chart', null);
    if (chart !== null && !hasCompleteSynthesisPalaceRing(chart)) {
        return buildControlledSevenThemesSynthesisFromData({ incompleteTrace: true });
    }
    const birth = optData(rawOpts, 'birth', null);
    const palaces = optData(rawOpts, 'palaces', []);
    const evidenceIndex = optData(rawOpts, 'evidenceIndex', []);
    const starSystem60Deep = optData(rawOpts, 'starSystem60Deep', null);
    const formationLifecycle86 = optData(rawOpts, 'formationLifecycle86', null);
    const tuHoaAndPhiTinhTopology = optData(rawOpts, 'tuHoaAndPhiTinhTopology', null);
    const vcdStructuralEvidence = optData(rawOpts, 'vcdStructuralEvidence', null);
    const axes6Plus1 = optData(rawOpts, 'axes6Plus1', null);
    const d4Entailment = optData(rawOpts, 'd4Entailment', null);
    const unknownPropagation = optData(rawOpts, 'unknownPropagation', null);
    const crossSchoolDisagreements = optData(rawOpts, 'crossSchoolDisagreements', []);
    const explicitCalendarUncertain = optData(rawOpts, 'calendarUncertain', false);
    const explicitHourUncertain = optData(rawOpts, 'hourUncertain', false);
    const explicitHourUncertaintyReason = optData(rawOpts, 'hourUncertaintyReason', null);
    const explicitIncompleteTrace = optData(rawOpts, 'incompleteTrace', false);
    const authority = optData(rawOpts, 'authority', null);

    const chartCalendar = safeOwnField(chart, 'calendar', null);
    const inferredCalCertainty = safeOwnField(chartCalendar, 'certainty', null);
    const inferredLunarUncertain = Boolean(
        safeOwnField(chartCalendar, 'lunarYearUncertain', false) || safeOwnField(chart, 'lunarYearUncertain', false),
    );
    const calendarUncertain = Boolean(
        explicitCalendarUncertain
        || inferredLunarUncertain
        || (inferredCalCertainty !== null && inferredCalCertainty !== 'COMPUTED')
    );
    const chartInput = safeOwnField(chart, 'input', null);
    const inferredHourInput = isPlainRecord(birth) ? birth : (isPlainRecord(chartInput) ? chartInput : null);
    const inferredRawHour = safeOwnField(inferredHourInput, 'hour', undefined);
    const inferredRawMin = safeOwnField(inferredHourInput, 'minute', undefined);
    const inferredOddHour = Number.isInteger(inferredRawHour) && [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21].includes(inferredRawHour);
    const inferredHourUncertain = Boolean(
        inferredHourInput && (
            safeOwnField(inferredHourInput, 'hourUnknown', false) === true
            || inferredRawHour === null
            || inferredRawHour === undefined
            || inferredRawHour === 23
            || safeOwnField(inferredHourInput, 'hourBoundaryUncertain', false) === true
            || safeOwnField(inferredHourInput, 'canhGioBoundaryUncertainty', false) === true
            || (inferredOddHour && (safeOwnField(inferredHourInput, 'canhGioBoundary', false) === true || inferredRawMin === 0))
        )
    );
    const hourUncertain = Boolean(explicitHourUncertain || inferredHourUncertain);
    const hourUncertaintyReason = explicitHourUncertaintyReason ?? (
        !hourUncertain
            ? null
            : (safeOwnField(inferredHourInput, 'hourUnknown', false) === true || inferredRawHour == null)
                ? 'HOUR_UNKNOWN'
                : inferredRawHour === 23
                    ? 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'
                    : 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'
    );

    const uniqueStr = (arr) => [...new Set(arr.filter((x) => typeof x === 'string' && x.length > 0))];
    const baseLocks = {
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        numericScoring: 'FORBIDDEN',
        winner: null,
        winnerProfileId: null,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        eligibleForText: false,
        definitePredictionsAllowed: false,
        datedEventPredictionsAllowed: false,
    };

    const safePalaces = safePlainRecordArray(palaces);
    const safeEvidenceIndex = safePlainRecordArray(evidenceIndex);
    const staged = v2ActiveStagedKeys(authority);
    const d4SummaryActive = staged.has(D4_SUMMARY_V1_KEY);
    const safeUnknownItems = safePlainRecordArray(safeOwnField(unknownPropagation, 'items', null));
    const detectedIncompleteTrace = safePalaces.some((p) => {
        const groups = safeOwnField(p, 'groups', null);
        const unresolved = safePlainRecordArray(safeOwnField(groups, 'unresolved', null));
        return unresolved.some((u) => safeOwnField(u, 'kind', null) === 'SELECTION_TRACE_INCOMPLETE' || safeOwnField(u, 'code', null) === 'SELECTION_TRACE_INCOMPLETE');
    }) || safeUnknownItems.some((u) => safeOwnField(u, 'kind', null) === 'SELECTION_TRACE_INCOMPLETE' || safeOwnField(u, 'code', null) === 'SELECTION_TRACE_INCOMPLETE')
        || safeOwnField(d4Entailment, 'traceStatus', null) === 'INCOMPLETE_TRACE';
    const incompleteTrace = Boolean(explicitIncompleteTrace || detectedIncompleteTrace);

    // D4-R7 unitId + contentDigest + claimDigest integrity verification across evidenceIndex, palaces, and Bridge C claims
    const servedUnitMap = new Map();
    let traceabilityError = false;
    for (const item of safeEvidenceIndex) {
        if (typeof item.unitId === 'string' && item.unitId.length > 0 && typeof item.contentDigest === 'string' && SHA256_HEX_RX.test(item.contentDigest)) {
            if (typeof item.claimDigest === 'string' && !SHA256_HEX_RX.test(item.claimDigest)) {
                traceabilityError = true;
            }
            servedUnitMap.set(item.unitId, item);
        } else {
            traceabilityError = true;
        }
    }
    for (const p of safePalaces) {
        for (const ev of p?.evidence ?? []) {
            if (!ev || typeof ev !== 'object') {
                traceabilityError = true;
                continue;
            }
            if (typeof ev.unitId !== 'string' || !ev.unitId.length || typeof ev.contentDigest !== 'string' || !SHA256_HEX_RX.test(ev.contentDigest)) {
                traceabilityError = true;
                continue;
            }
            const indexed = servedUnitMap.get(ev.unitId);
            if (!indexed || indexed.contentDigest !== ev.contentDigest) {
                traceabilityError = true;
                continue;
            }
            if (typeof ev.claimDigest === 'string') {
                if (!SHA256_HEX_RX.test(ev.claimDigest) || (typeof indexed.claimDigest === 'string' && indexed.claimDigest !== ev.claimDigest)) {
                    traceabilityError = true;
                }
            }
        }
    }
    const bridgeCLinkage = safeOwnField(d4Entailment, 'bridgeC_releasedIdentityLinkage', null);
    const bridgeCChartRevisionRaw = safeOwnField(bridgeCLinkage, 'chartRevision', null);
    const bridgeCChartRevision = typeof bridgeCChartRevisionRaw === 'string' && SHA256_HEX_RX.test(bridgeCChartRevisionRaw)
        ? bridgeCChartRevisionRaw
        : null;
    const bridgeCSourceRevisionRaw = safeOwnField(bridgeCLinkage, 'sourceRevision', null);
    const bridgeCSourceRevision = typeof bridgeCSourceRevisionRaw === 'string' && bridgeCSourceRevisionRaw.length > 0
        ? bridgeCSourceRevisionRaw
        : 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1';
    const bridgeCClaims = safePlainRecordArray(safeOwnField(bridgeCLinkage, 'claims', null));
    for (const c of bridgeCClaims) {
        if (!c || typeof c !== 'object' || typeof c.unitId !== 'string' || !c.unitId.length || typeof c.contentDigest !== 'string' || !SHA256_HEX_RX.test(c.contentDigest)) {
            traceabilityError = true;
            continue;
        }
        const indexed = servedUnitMap.get(c.unitId);
        if (!indexed || indexed.contentDigest !== c.contentDigest) {
            traceabilityError = true;
            continue;
        }
        if (typeof c.claimDigest !== 'string' || !SHA256_HEX_RX.test(c.claimDigest)) {
            traceabilityError = true;
        } else if (typeof indexed.claimDigest === 'string' && indexed.claimDigest !== c.claimDigest) {
            traceabilityError = true;
        } else if (bridgeCChartRevision) {
            const expectedDigest = computeReleasedUnitClaim(indexed, { chartRevision: bridgeCChartRevision, sourceRevision: bridgeCSourceRevision }).claimDigest;
            if (c.claimDigest !== expectedDigest) {
                traceabilityError = true;
            }
        }
    }
    if (traceabilityError) {
        return {
            schema: CONTROLLED_SEVEN_THEMES_SCHEMA,
            ok: false,
            status: 'WITHHELD_TRACEABILITY_ERROR',
            traceStatus: 'INCOMPLETE_CLAIM_TRACE',
            d4R7TraceabilityComplete: false,
            holds: ['D4_R7_CLAIM_TRACE_INCOMPLETE'],
            ...baseLocks,
            d4SummaryActive,
            publicSummaryAuthorized: false,
            publicSummary: PUBLIC_SUMMARY_WITHHELD,
            datedEventProblemsCount: 0,
            themeOrder: [...SEVEN_THEME_IDS],
            themeCount: 0,
            domainCatalog: [...ELEVEN_SYNTHESIS_DOMAIN_IDS],
            axisCatalog: [...SYNTH_AXIS_IDS],
            domainsCovered: [],
            axesCovered: [],
            all11DomainsCovered: false,
            all6Plus1AxesCovered: false,
            tatAchAxisPreserved: false,
            uniqueCitedUnitIds: [],
            uniqueCitedUnitCount: 0,
            totalThemeUnitReferences: 0,
            overlapDisclosed: true,
            themeEvidenceMap: {},
            themesById: {},
            themes: [],
        };
    }

    const byPalaceFn = new Map(safePalaces.map((p) => [p.functionId, p]));
    const chartPalacesSafe = safePlainRecordArray(safeOwnField(chart, 'palaces', null));
    const thanPalace = chartPalacesSafe.find((p) => safeOwnField(p, 'isThan', false)) ?? null;
    const thanFnId = safeOwnField(thanPalace, 'functionId', null);
    const vcdPalaceSet = new Set(safePalaces.filter((p) => p.structure?.voChinhDieu).map((p) => p.functionId));
    const scopeHasVcd = (scope) => scope.some((fn) => vcdPalaceSet.has(fn));
    const hasDisputedStem = Boolean(isPlainRecord(tuHoaAndPhiTinhTopology) && tuHoaAndPhiTinhTopology.ok && tuHoaAndPhiTinhTopology.disputedSlotCount > 0);
    const SONG_LOC_CONVERGENT_RELATIONS = new Set([
        'SAME_PALACE_CO_RESIDENT',
        'OPPOSITE_1_7_CHIEU',
        'TAM_HOP_TRINE_HOI',
        'NHI_HOP_SIX_HARMONY',
    ]);
    const hasSongLocStaticConvergent = Boolean(
        tuHoaAndPhiTinhTopology?.songLocStaticPointer?.status === 'RESOLVED_STATIC_NATAL_ONLY'
        && SONG_LOC_CONVERGENT_RELATIONS.has(tuHoaAndPhiTinhTopology?.songLocStaticPointer?.relation),
    );
    const hasVcdTuTucBorrowingContext = Boolean(
        vcdStructuralEvidence?.status === 'BORROWING_CONTEXT_ONLY'
        && vcdStructuralEvidence?.tuTucEvaluation?.trigger === 'MATCH',
    );
    const ESTABLISHED_POSITIVE_FORMATION_STATES = new Set([
        'FULLY_SATISFIED_THANH_CACH',
        'FORMATION_ESTABLISHED_THANH_CACH',
    ]);
    const BROKEN_OR_DEGRADED_FORMATION_STATES = new Set([
        'FORMATION_BROKEN_PHA_CACH',
        'FORMATION_DEGRADED_GIAM_CACH',
    ]);
    const notableSpecs = safePlainRecordArray(safeOwnField(formationLifecycle86, 'notableSpecs', null));
    const scopedFormations = (scope) => {
        const scopeSet = new Set(scope);
        const includeThan = Boolean(thanFnId && scopeSet.has(thanFnId));
        return notableSpecs.filter((s) => Array.isArray(s.anchors) && s.anchors.some((a) => scopeSet.has(a) || (includeThan && a === 'than')));
    };
    const classifyScopedFormations = (scope) => {
        const scoped = scopedFormations(scope);
        const supportRefs = [];
        const counterRefs = [];
        const unresolvedRefs = [];
        for (const s of scoped) {
            const state = s.primaryLifecycleState;
            const hasDisruption = Array.isArray(s.disruptingConditions) && s.disruptingConditions.length > 0;
            if (ESTABLISHED_POSITIVE_FORMATION_STATES.has(state)) {
                supportRefs.push(`formation:${s.formationId}`);
                if (hasDisruption) counterRefs.push(`formation_disruption:${s.formationId}`);
            } else if (BROKEN_OR_DEGRADED_FORMATION_STATES.has(state)) {
                counterRefs.push(`formation_disruption:${s.formationId}`);
            } else {
                unresolvedRefs.push(`formation_unresolved:${s.formationId}:${state ?? 'EXPLICITLY_UNRESOLVED'}`);
                if (hasDisruption) counterRefs.push(`formation_disruption:${s.formationId}`);
            }
        }
        return {
            supportRefs: uniqueStr(supportRefs),
            counterRefs: uniqueStr(counterRefs),
            unresolvedRefs: uniqueStr(unresolvedRefs),
        };
    };
    const KNOWN_STANDARD_POLARITIES = new Set(['favourable', 'unfavourable', 'neutral', 'mixed']);
    const collectUnitIds = (scope, polarities) => {
        const scopeSet = new Set(scope);
        const polSet = new Set(polarities);
        const wantUnknown = polSet.has('UNKNOWN');
        const matchesPolarity = (pol) => polSet.has(pol) || (wantUnknown && !KNOWN_STANDARD_POLARITIES.has(pol));
        const out = [];
        for (const item of safeEvidenceIndex) {
            const fn = item.homeFunctionId ?? item.palace ?? item.palaceId ?? null;
            if (scopeSet.has(fn) && matchesPolarity(item.sourcePolarity)) {
                out.push(item.unitId);
            }
        }
        if (out.length === 0) {
            for (const fn of scope) {
                const p = byPalaceFn.get(fn);
                for (const ev of p?.evidence ?? []) {
                    if (matchesPolarity(ev.sourcePolarity) && ev.unitId) out.push(ev.unitId);
                }
            }
        }
        return uniqueStr(out);
    };
    const allDisputeIds = uniqueStr(safePlainRecordArray(crossSchoolDisagreements).map((d) => safeOwnField(d, 'disputeId', null)));

    const isUncertain = calendarUncertain || hourUncertain;
    const themeSpecs = [
        {
            themeId: 'personality_behavior',
            axisIds: ['menh_than', 'phuc_dien'],
            contractAxisIds: ['SYNTH-AX-01', 'SYNTH-AX-03'],
            palaceScope: [...new Set(['menh', ...(thanFnId ? [thanFnId] : []), 'phuc_duc'])],
            domainsReferenced: ['menh_than_cuc', 'major_stars', 'supporting_stars', 'star_systems_60', 'vo_chinh_dieu'],
            schoolDisagreements: uniqueStr([
                'DISP-AX01-02-AGE30-VS-DIABAN-VS-LAINHAN',
                'DISP-TINHHE-REGIME-DA-VS-DB',
                ...(scopeHasVcd(['menh', ...(thanFnId ? [thanFnId] : [])]) ? ['DISP-D5-VCD-FOUR-SCHOOLS'] : []),
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'D4_SYNTHESIS_METHOD',
                'AM_BODY_OQ5',
                ...(scopeHasVcd(['menh', ...(thanFnId ? [thanFnId] : [])]) ? ['D5_VCD_BORROWING'] : []),
            ]),
            structSupport: ['structural:menh_than_cuc', ...(starSystem60Deep?.ok ? ['starSystem60:menh'] : [])],
            structCounter: [...(starSystem60Deep?.byPalace?.menh?.breakerCount > 0 ? ['starSystem60:menh:4zone_breakers'] : [])],
        },
        {
            themeId: 'career_development',
            axisIds: ['tai_quan', 'menh_than'],
            contractAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-01'],
            palaceScope: ['quan_loc', 'menh', 'thien_di'],
            domainsReferenced: ['major_stars', 'supporting_stars', 'star_systems_60', 'tam_phuong_tu_chinh', 'formation_lifecycle', 'tu_hoa_phi_tinh'],
            schoolDisagreements: uniqueStr([
                'DISP-AX02-02-QUANSHU-TPTC-VS-NHIHOP-VS-PHI-TINH',
                'DISP-TINHHE-REGIME-DA-VS-DB',
                'DISP-D3-TUHOA-FOUR-SCHOOLS',
                ...(formationLifecycle86?.disputedLifecycleCount > 0 ? ['DISP-FORMATION-86-SCHOOL-DISPUTES'] : []),
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'D2_PROSE_WITHHELD',
                'D4_SYNTHESIS_METHOD',
                ...(hasDisputedStem ? ['UNRESOLVED_DISPUTED_STEM'] : []),
            ]),
            structSupport: [
                ...(starSystem60Deep?.ok ? ['starSystem60:quan_loc'] : []),
            ],
            structCounter: [
                ...(starSystem60Deep?.byPalace?.quan_loc?.breakerCount > 0 ? ['starSystem60:quan_loc:4zone_breakers'] : []),
            ],
        },
        {
            themeId: 'financial_tendencies',
            axisIds: ['tai_quan', 'phuc_dien'],
            contractAxisIds: ['SYNTH-AX-02', 'SYNTH-AX-03'],
            palaceScope: ['tai_bach', 'dien_trach', 'phuc_duc'],
            domainsReferenced: ['major_stars', 'supporting_stars', 'star_systems_60', 'tam_phuong_tu_chinh', 'tu_hoa_phi_tinh', 'vo_chinh_dieu'],
            schoolDisagreements: uniqueStr([
                'DISP-AX02-02-QUANSHU-TPTC-VS-NHIHOP-VS-PHI-TINH',
                'DISP-D3-TUHOA-FOUR-SCHOOLS',
                'DISP-TINHHE-REGIME-DA-VS-DB',
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'D4_SYNTHESIS_METHOD',
                'DIEN_TRACH_STRUCTURAL_DISCIPLINE_ONLY_WITHHELD',
                ...(scopeHasVcd(['tai_bach', 'dien_trach']) ? ['D5_VCD_BORROWING'] : []),
                ...(hasDisputedStem ? ['UNRESOLVED_DISPUTED_STEM'] : []),
            ]),
            structSupport: [
                ...(starSystem60Deep?.ok ? ['starSystem60:tai_bach'] : []),
                ...(hasSongLocStaticConvergent ? ['tuHoa:song_loc_static_pointer'] : []),
            ],
            structCounter: [
                ...(starSystem60Deep?.byPalace?.tai_bach?.breakerCount > 0 ? ['starSystem60:tai_bach:4zone_breakers'] : []),
                ...(starSystem60Deep?.byPalace?.dien_trach?.breakerCount > 0 ? ['starSystem60:dien_trach:4zone_breakers'] : []),
            ],
        },
        {
            themeId: 'relationships_family',
            axisIds: ['phu_tu', 'phu_huynh'],
            contractAxisIds: ['SYNTH-AX-04', 'SYNTH-AX-06'],
            palaceScope: ['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de'],
            domainsReferenced: ['major_stars', 'supporting_stars', 'star_systems_60', 'twelve_palace_relations', 'vo_chinh_dieu'],
            schoolDisagreements: uniqueStr([
                'DISP-D5-VCD-FOUR-SCHOOLS',
                'DISP-TINHHE-REGIME-DA-VS-DB',
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'PHU_MAU_NO_BOC_HUYNH_DE_0_60',
                'D5_VCD_BORROWING',
                'NO_CERTAIN_FERTILITY_OR_MARRIAGE_PREDICTION',
            ]),
            structSupport: [
                ...(starSystem60Deep?.ok ? ['starSystem60:phu_the'] : []),
                ...(hasVcdTuTucBorrowingContext ? ['vcd:d5_1a_tu_tuc_borrowing_context'] : []),
            ],
            structCounter: [
                ...(starSystem60Deep?.byPalace?.phu_the?.breakerCount > 0 ? ['starSystem60:phu_the:4zone_breakers'] : []),
                ...(starSystem60Deep?.byPalace?.tu_tuc?.breakerCount > 0 ? ['starSystem60:tu_tuc:4zone_breakers'] : []),
            ],
        },
        {
            themeId: 'social_interactions',
            axisIds: ['di_no', 'phu_huynh'],
            contractAxisIds: ['SYNTH-AX-05', 'SYNTH-AX-06'],
            palaceScope: ['thien_di', 'no_boc', 'huynh_de'],
            domainsReferenced: ['major_stars', 'supporting_stars', 'star_systems_60', 'twelve_palace_relations', 'tu_hoa_phi_tinh'],
            schoolDisagreements: uniqueStr([
                'DISP-TINHHE-REGIME-DA-VS-DB',
                'DISP-D3-TUHOA-FOUR-SCHOOLS',
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'PHU_MAU_NO_BOC_HUYNH_DE_0_60',
                'PHI_TINH_TOPOLOGY_ONLY_NO_SEMANTIC_RULE',
            ]),
            structSupport: [
                ...(starSystem60Deep?.ok ? ['starSystem60:thien_di'] : []),
                ...(tuHoaAndPhiTinhTopology?.ok ? ['tu_hoa_phi_tinh:topology_12_node_48_edge'] : []),
            ],
            structCounter: [
                ...(starSystem60Deep?.byPalace?.thien_di?.breakerCount > 0 ? ['starSystem60:thien_di:4zone_breakers'] : []),
            ],
        },
        {
            themeId: 'strengths_vulnerabilities',
            axisIds: ['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh', 'tat_ach'],
            contractAxisIds: [...SYNTH_AXIS_IDS],
            palaceScope: [...PALACE_FUNCTION_ORDER],
            domainsReferenced: ['menh_than_cuc', 'major_stars', 'supporting_stars', 'star_systems_60', 'formation_lifecycle', 'vo_chinh_dieu', 'whole_chart_synthesis'],
            schoolDisagreements: uniqueStr([
                ...allDisputeIds,
                'DISP-D5-VCD-FOUR-SCHOOLS',
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'D2_PROSE_WITHHELD',
                'D4_SYNTHESIS_METHOD',
                'D5_VCD_BORROWING',
                'PHU_MAU_NO_BOC_HUYNH_DE_0_60',
                'NO_SCORING_OR_NETTING',
            ]),
            structSupport: [
                ...(axes6Plus1?.allGeometriesVerified ? ['axes:6_plus_1_canonical_verified'] : []),
                ...(axes6Plus1?.byId?.tat_ach ? ['axis:SYNTH-AX-07:tat_ach'] : []),
                ...(starSystem60Deep?.ok ? ['starSystem60:tat_ach'] : []),
            ],
            structCounter: [
                ...(starSystem60Deep?.byPalace?.tat_ach?.breakerCount > 0 ? ['starSystem60:tat_ach:4zone_breakers'] : []),
            ],
        },
        {
            themeId: 'life_period_tendencies',
            axisIds: ['menh_than', 'tat_ach'],
            contractAxisIds: ['SYNTH-AX-01', 'SYNTH-AX-07'],
            palaceScope: [...new Set(['menh', ...(thanFnId ? [thanFnId] : [])])],
            domainsReferenced: ['menh_than_cuc', 'formation_lifecycle', 'tu_hoa_phi_tinh', 'authorized_temporal', 'whole_chart_synthesis'],
            schoolDisagreements: uniqueStr([
                'DISP-AX01-02-AGE30-VS-DIABAN-VS-LAINHAN',
                'DISP-D3-TUHOA-FOUR-SCHOOLS',
            ]),
            unresolvedAssumptionIds: uniqueStr([
                'D7_TEMPORAL_HOLD',
                'TIEU_VAN_M5_12_OPEN_GENDER_POLARITY',
                'CAT3E_DAU_QUAN_11_PALACES',
                'NGUYET_HAN_BLOCKED_E_A9_04_U06',
                'NON_NATAL_TU_HOA_WITHHELD',
            ]),
            structSupport: [
                'temporal:d7_ln1_pointer_only_lock',
                'temporal:d7_temporal_isolated_specs_present',
            ],
            structCounter: [
                'temporal:tieu_van_hold',
                'temporal:dau_quan_hold',
                'temporal:nguyet_han_hold',
                'temporal:non_natal_tu_hoa_withheld',
            ],
        },
    ];

    const themesById = {};
    const themes = [];
    for (const spec of themeSpecs) {
        const labelVi = SEVEN_THEME_LABELS_VI[spec.themeId];
        const scopedFavIds = collectUnitIds(spec.palaceScope, ['favourable']);
        const scopedCounterIds = collectUnitIds(spec.palaceScope, ['unfavourable']);
        const scopedUnknownIds = collectUnitIds(spec.palaceScope, ['UNKNOWN']);
        const scopedNeutralOrMixedIds = uniqueStr([
            ...collectUnitIds(spec.palaceScope, ['neutral', 'mixed']),
            ...scopedUnknownIds,
        ]);
        const formClass = classifyScopedFormations(spec.palaceScope);
        const citedV3UnitIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr([...scopedFavIds, ...scopedCounterIds, ...scopedNeutralOrMixedIds]);
        const structuralMarkerIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr([...spec.structSupport, ...spec.structCounter]);
        const formationRefIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr([...formClass.supportRefs, ...formClass.counterRefs]);
        const supportingEvidenceIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr([...scopedFavIds, ...spec.structSupport, ...formClass.supportRefs]);
        const countervailingEvidenceIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr([...scopedCounterIds, ...spec.structCounter, ...formClass.counterRefs]);
        const neutralOrMixedEvidenceIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr(scopedNeutralOrMixedIds);
        const unknownPolarityEvidenceIds = incompleteTrace || isUncertain
            ? []
            : uniqueStr(scopedUnknownIds);
        const assumptions = uniqueStr([
            ...spec.unresolvedAssumptionIds,
            ...formClass.unresolvedRefs,
            ...(calendarUncertain ? ['CALENDAR_CERTAINTY_NOT_COMPUTED'] : []),
            ...(hourUncertain ? [hourUncertaintyReason ?? 'HOUR_UNCERTAINTY_UNRESOLVED'] : []),
            ...(incompleteTrace ? ['SELECTION_TRACE_INCOMPLETE'] : []),
        ]);
        const status = incompleteTrace
            ? 'INCOMPLETE_TRACE'
            : isUncertain
                ? 'UNRESOLVED_CALENDAR_OR_HOUR'
                : 'STRUCTURAL_SUMMARY_ONLY';
        const traceStatus = incompleteTrace ? 'INCOMPLETE_TRACE' : 'COMPLETE';
        const summaryLinesVi = incompleteTrace
            ? [SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI.INCOMPLETE_TRACE[spec.themeId]]
            : isUncertain
                ? [SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI.UNCERTAIN[spec.themeId]]
                : [...SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI.STRUCTURAL[spec.themeId]];
        const counts = {
            supporting: supportingEvidenceIds.length,
            countervailing: countervailingEvidenceIds.length,
            neutralOrMixed: neutralOrMixedEvidenceIds.length,
            unknownPolarity: unknownPolarityEvidenceIds.length,
            v3Units: citedV3UnitIds.length,
            structuralMarkers: structuralMarkerIds.length,
            formationRefs: formationRefIds.length,
            schoolDisagreements: spec.schoolDisagreements.length,
            unresolvedAssumptions: assumptions.length,
        };
        const entry = {
            themeId: spec.themeId,
            labelVi,
            status,
            traceStatus,
            ...baseLocks,
            axisIds: [...spec.axisIds],
            contractAxisIds: [...spec.contractAxisIds],
            palaceScope: spec.palaceScope,
            domainsReferenced: spec.domainsReferenced,
            supportingEvidenceIds,
            countervailingEvidenceIds,
            neutralOrMixedEvidenceIds,
            unknownPolarityEvidenceIds,
            citedV3UnitIds,
            structuralMarkerIds,
            formationRefIds,
            counts,
            schoolDisagreements: spec.schoolDisagreements,
            unresolvedAssumptionIds: assumptions,
            summaryLinesVi,
        };
        themesById[spec.themeId] = entry;
        themes.push(entry);
    }

    const coveredDomains = uniqueStr(themes.flatMap((t) => t.domainsReferenced));
    const axesCovered = uniqueStr(themes.flatMap((t) => t.contractAxisIds));
    const all6Plus1AxesCovered = SYNTH_AXIS_IDS.every((ax) => axesCovered.includes(ax));
    const tatAchAxisPreserved = axesCovered.includes('SYNTH-AX-07')
        && Array.isArray(themesById.strengths_vulnerabilities?.palaceScope)
        && themesById.strengths_vulnerabilities.palaceScope.includes('tat_ach');
    const allThemeV3Refs = themes.flatMap((t) => t.citedV3UnitIds);
    const uniqueCitedUnitIds = uniqueStr(allThemeV3Refs);
    const uniqueCitedUnitCount = uniqueCitedUnitIds.length;
    const totalThemeUnitReferences = allThemeV3Refs.length;

    // P9F-01: Per-theme unique-vs-shared evidence map + explicit missing-palace list
    // so downstream UI and audits can disclose cross-theme reuse without double-counting.
    const unitToThemeIds = new Map();
    for (const t of themes) {
        for (const uid of t.citedV3UnitIds) {
            if (!unitToThemeIds.has(uid)) unitToThemeIds.set(uid, []);
            unitToThemeIds.get(uid).push(t.themeId);
        }
    }
    const palacesWithCitedUnits = new Set();
    if (!incompleteTrace && !isUncertain) {
        for (const item of safeEvidenceIndex) {
            const fn = item.homeFunctionId ?? item.palace ?? item.palaceId ?? null;
            if (fn && item.unitId) palacesWithCitedUnits.add(fn);
        }
        if (palacesWithCitedUnits.size === 0) {
            for (const p of safePalaces) {
                if ((p?.evidence ?? []).some((ev) => Boolean(ev?.unitId))) {
                    palacesWithCitedUnits.add(p.functionId);
                }
            }
        }
    }
    const themeEvidenceMap = {};
    for (const t of themes) {
        const uniqueToThemeUnitIds = [];
        const sharedUnitIds = [];
        const sharedThemeSet = [];
        for (const uid of t.citedV3UnitIds) {
            const owners = unitToThemeIds.get(uid) ?? [];
            if (owners.length <= 1) {
                uniqueToThemeUnitIds.push(uid);
            } else {
                sharedUnitIds.push(uid);
                for (const otherId of owners) {
                    if (otherId !== t.themeId) sharedThemeSet.push(otherId);
                }
            }
        }
        const sharedWithThemeIds = uniqueStr(sharedThemeSet);
        const missingPalaceIds = (incompleteTrace || isUncertain)
            ? [...t.palaceScope]
            : t.palaceScope.filter((fn) => !palacesWithCitedUnits.has(fn));
        t.uniqueToThemeUnitIds = uniqueToThemeUnitIds;
        t.sharedUnitIds = sharedUnitIds;
        t.sharedWithThemeIds = sharedWithThemeIds;
        t.missingPalaceIds = missingPalaceIds;
        themeEvidenceMap[t.themeId] = {
            themeId: t.themeId,
            uniqueToThemeUnitIds: [...uniqueToThemeUnitIds],
            sharedUnitIds: [...sharedUnitIds],
            sharedWithThemeIds: [...sharedWithThemeIds],
            missingPalaceIds: [...missingPalaceIds],
        };
    }

    const publicEvidenceCleared = Boolean(incompleteTrace || isUncertain);
    const core = {
        schema: CONTROLLED_SEVEN_THEMES_SCHEMA,
        ok: !incompleteTrace,
        status: incompleteTrace
            ? 'INCOMPLETE_TRACE'
            : isUncertain
                ? 'UNRESOLVED_CALENDAR_OR_HOUR'
                : 'EVALUATED_CONTROLLED_SEVEN_THEMES',
        traceStatus: incompleteTrace ? 'INCOMPLETE_TRACE' : 'COMPLETE',
        d4R7TraceabilityComplete: !incompleteTrace,
        ...baseLocks,
        d4SummaryActive,
        publicSummaryAuthorized: false,
        publicEvidenceClearedForUncertainty: publicEvidenceCleared,
        themeOrder: [...SEVEN_THEME_IDS],
        themeCount: themes.length,
        domainCatalog: [...ELEVEN_SYNTHESIS_DOMAIN_IDS],
        axisCatalog: [...SYNTH_AXIS_IDS],
        domainsCovered: coveredDomains,
        axesCovered,
        all11DomainsCovered: ELEVEN_SYNTHESIS_DOMAIN_IDS.every((d) => coveredDomains.includes(d)),
        all6Plus1AxesCovered,
        tatAchAxisPreserved,
        uniqueCitedUnitIds,
        uniqueCitedUnitCount,
        totalThemeUnitReferences,
        overlapDisclosed: true,
        themeEvidenceMap,
        themesById,
        themes,
    };
    const datedProblems = findDatedEventProblems(core);
    if (datedProblems.length > 0) {
        return {
            schema: CONTROLLED_SEVEN_THEMES_SCHEMA,
            ok: false,
            status: 'BLOCKED_DATED_EVENT_VIOLATION',
            traceStatus: 'INCOMPLETE_TRACE',
            d4R7TraceabilityComplete: false,
            holds: ['DATED_EVENT_CLAIM_REFUSED'],
            ...baseLocks,
            d4SummaryActive,
            publicSummaryAuthorized: false,
            publicSummary: PUBLIC_SUMMARY_WITHHELD,
            datedEventProblemsCount: datedProblems.length,
            themeOrder: [...SEVEN_THEME_IDS],
            themeCount: 0,
            domainCatalog: [...ELEVEN_SYNTHESIS_DOMAIN_IDS],
            axisCatalog: [...SYNTH_AXIS_IDS],
            domainsCovered: [],
            axesCovered: [],
            all11DomainsCovered: false,
            all6Plus1AxesCovered: false,
            tatAchAxisPreserved: false,
            uniqueCitedUnitIds: [],
            uniqueCitedUnitCount: 0,
            totalThemeUnitReferences: 0,
            overlapDisclosed: true,
            themeEvidenceMap: {},
            themesById: {},
            themes: [],
        };
    }
    const canAuthorizePublic = Boolean(
        staged.has(DK.D4_A)
        && staged.has(DK.D4_ENTAILMENT_V1)
        && d4SummaryActive
        && !incompleteTrace
        && !isUncertain
        && all6Plus1AxesCovered
        && tatAchAxisPreserved,
    );
    const finalizedCore = {
        ...core,
        publicSummaryAuthorized: canAuthorizePublic,
    };
    return {
        ...finalizedCore,
        publicSummary: canAuthorizePublic
            ? { availability: 'released', interpretation: null, method: 'NONE', scoring: 'NONE', netting: false, winner: null, freeFormProseAllowed: false, sevenThemes: finalizedCore }
            : PUBLIC_SUMMARY_WITHHELD,
        datedEventProblemsCount: 0,
        themesDigest: sha256Json(finalizedCore),
    };
}

/**
 * Phase 4 Workstream G — Shared Whole-Chart Controlled Synthesis Intelligence builder.
 * Integrates WS-E (60 Tinh Hệ Two-Regime + deep relational analytics), WS-C (all 86 formation
 * 9-state Thành-Phá-Biến-Cứu Giải lifecycle specs), WS-F (Tứ Hóa L-10, topology-only Phi Tinh,
 * school-isolated Lai Nhân Cung, and explicit Tiểu Vận / Đẩu Quân / Nguyệt Hạn temporal holds),
 * OD-MAJ-DERIVED-01 rule-basis provenance, D-4 entailment / 6+1 canonical axes, and deterministic
 * Seven-Theme Whole-Chart Synthesis (b3.controlled-seven-themes/1) without scoring, netting,
 * winner selection, or unauthorized prose. Fails closed on missing charts, unadopted authorities,
 * calendar uncertainty, and uncertain hours.
 */
export function buildPhase4WholeChartIntelligence(rawOpts = {}) {
    return sectionBoundary(rawOpts, buildPhase4WholeChartIntelligenceFromData);
}

function buildPhase4WholeChartIntelligenceFromData(rawOpts) {
    const chart = optData(rawOpts, 'chart', null);
    const birth = optData(rawOpts, 'birth', null);
    const palaces = optData(rawOpts, 'palaces', []);
    const evidenceIndex = optData(rawOpts, 'evidenceIndex', []);
    const formationLinkage = optData(rawOpts, 'formationLinkage', null);
    const vcdStructuralEvidence = optData(rawOpts, 'vcdStructuralEvidence', null);
    const axes6Plus1 = optData(rawOpts, 'axes6Plus1', null);
    const d4Entailment = optData(rawOpts, 'd4Entailment', null);
    const authority = optData(rawOpts, 'authority', null);

    const staged = v2ActiveStagedKeys(authority);
    const d4AActive = staged.has(DK.D4_A);
    const d4EntailActive = staged.has(DK.D4_ENTAILMENT_V1);
    const d4SummaryActive = staged.has(D4_SUMMARY_V1_KEY);
    const d7Ln1Active = staged.has(DK.D7_LN1);
    const d2AllActive = D2_REQUIRED_KEYS.every((k) => staged.has(k));

    const governance = {
        schema: PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA,
        audience: 'PRIVATE_INTERNAL',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        publicExposure: false,
        method: 'NONE',
        scoring: 'NONE',
        netting: false,
        numericScoring: 'FORBIDDEN',
        winner: null,
        winnerProfileId: null,
        eligibleForText: false,
        definitePredictionsAllowed: false,
        datedEventPredictionsAllowed: false,
        crossSourceMergeAllowed: false,
        borrowedStarsMutateOccupancy: false,
    };

    if (!hasCompleteSynthesisPalaceRing(chart)) {
        return {
            ...governance,
            ok: false,
            status: 'NOT_EVALUABLE',
            traceStatus: 'INCOMPLETE_TRACE',
            reasonCode: 'INVALID_OR_INCOMPLETE_CHART',
            starSystem60Deep: null,
            formationLifecycle86: null,
            tuHoaAndPhiTinhTopology: null,
            temporalBoundaryLocks: null,
            ruleBasisSummary: null,
            sevenThemes: null,
            crossLayerCoherence: null,
            crossSchoolDisagreements: [],
            unknownPropagation: { silentDropCount: 0, itemCount: 1, items: [{ layer: 'CHART', kind: 'INVALID_OR_INCOMPLETE_CHART', code: 'INVALID_OR_INCOMPLETE_CHART', summaryLabelVi: 'Lá số không đủ 12 cung hợp lệ để tổng hợp toàn lá số.' }] },
        };
    }

    const chartInput = safeOwnField(chart, 'input', null);
    const chartForShared = isPlainRecord(birth) && !chartInput
        ? {
            ...chart,
            input: {
                day: safeOwnField(birth, 'day', undefined),
                month: safeOwnField(birth, 'month', undefined),
                year: safeOwnField(birth, 'year', undefined),
                hour: safeOwnField(birth, 'hour', undefined),
                gender: safeOwnField(birth, 'gender', undefined),
            },
        }
        : chart;
    const chartCalendar = safeOwnField(chart, 'calendar', null);
    const calendarCertainty = safeOwnField(chartCalendar, 'certainty', null);
    const lunarYearUncertain = Boolean(
        safeOwnField(chartCalendar, 'lunarYearUncertain', false) || safeOwnField(chart, 'lunarYearUncertain', false),
    );
    const calendarUncertain = lunarYearUncertain || (calendarCertainty !== null && calendarCertainty !== 'COMPUTED');

    const hourInput = isPlainRecord(birth) ? birth : (isPlainRecord(chartInput) ? chartInput : null);
    const rawHour = safeOwnField(hourInput, 'hour', undefined);
    const rawMin = safeOwnField(hourInput, 'minute', undefined);
    const isOddHour = Number.isInteger(rawHour) && [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21].includes(rawHour);
    const hourUncertain = Boolean(
        hourInput && (
            safeOwnField(hourInput, 'hourUnknown', false) === true
            || rawHour === null
            || rawHour === undefined
            || rawHour === 23
            || safeOwnField(hourInput, 'hourBoundaryUncertain', false) === true
            || safeOwnField(hourInput, 'canhGioBoundaryUncertainty', false) === true
            || (isOddHour && (safeOwnField(hourInput, 'canhGioBoundary', false) === true || rawMin === 0))
        )
    );
    const hourUncertaintyReason = safeOwnField(hourInput, 'hourUnknown', false) === true || rawHour == null
        ? 'HOUR_UNKNOWN'
        : rawHour === 23
            ? 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'
            : hourUncertain
                ? 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'
                : null;

    // 1. WS-E: Deep 60 Tinh Hệ (Two-Regime + 4-Zone Catalyst/Breaker + L-10 + UNVARIANTED 0/60 Lock)
    const tinhHeRaw = evaluateSharedTinhHe60Deep(chartForShared, { authority });
    const starSystem60Deep = tinhHeRaw?.ok
        ? (() => {
            const coherenceKindCounts = {};
            const byPalace = Object.fromEntries(PALACE_FUNCTION_ORDER.map((fn) => {
                const pe = tinhHeRaw.palaces?.[fn];
                const dr = pe?.deepRelational ?? {};
                const coherenceKind = dr.structuralTransformations?.tamPhuongTuChinhTriad?.coherenceKind ?? null;
                if (typeof coherenceKind === 'string' && coherenceKind.length > 0) {
                    coherenceKindCounts[coherenceKind] = (coherenceKindCounts[coherenceKind] ?? 0) + 1;
                }
                const catalystCount = Array.isArray(dr.catalystsAndBreakers?.allCatalystsAllZones)
                    ? dr.catalystsAndBreakers.allCatalystsAllZones.length
                    : 0;
                const breakerCount = Array.isArray(dr.catalystsAndBreakers?.allBreakersAllZones)
                    ? dr.catalystsAndBreakers.allBreakersAllZones.length
                    : 0;
                return [fn, {
                    functionId: fn,
                    classificationKind: pe?.classificationKind ?? null,
                    systemId: stripHan(pe?.systemId ?? pe?.vcdSystemId ?? null),
                    coherenceKind,
                    catalystCount,
                    breakerCount,
                    bothSidesKept: true,
                    unvariantedZeroLocked: UNVARIANTED_SECONDARY_PALACES.includes(fn),
                    regimeLedger: {
                        regimeDA: 'NAM_PHAI_TOAN_THU',
                        regimeDB: 'CONTROLLED_DERIVED_STRUCTURAL',
                        winner: null,
                        explicitTrungChauPrintVerified: false,
                    },
                }];
            }));
            return {
                ok: true,
                status: tinhHeRaw.status,
                schemaVersion: tinhHeRaw.schemaVersion,
                tuViBranchId: tinhHeRaw.tuViBranchId,
                unvariantedLockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
                explicitTrungChauPrintVerified: false,
                sbZzQuarantined: true,
                blind60x12MultiplicationPrevented: true,
                deepSummary: {
                    evaluatedCanonicalPalaceCount: tinhHeRaw.deepSummary?.evaluatedCanonicalPalaceCount ?? 12,
                    thanOverlayEvaluated: Boolean(tinhHeRaw.deepSummary?.thanOverlayEvaluated),
                    natalTuHoaStemName: tinhHeRaw.deepSummary?.natalTuHoaStemName ?? null,
                    natalTuHoaDisputedSlotCount: tinhHeRaw.deepSummary?.natalTuHoaDisputedSlotCount ?? 0,
                    natalTuHoaDisputedSlotKeys: [...(tinhHeRaw.deepSummary?.natalTuHoaDisputedSlotKeys ?? [])],
                    coherenceKindCounts,
                },
                byPalace,
                publication: 'WITHHELD',
                scoring: 'NONE',
                netting: false,
                winner: null,
            };
        })()
        : {
            ok: false,
            status: tinhHeRaw?.status ?? 'UNRESOLVED_AUTHORITY',
            reasonCode: tinhHeRaw?.reasonCode ?? 'UNRESOLVED_AUTHORITY',
            unvariantedLockedZeroPalaces: [...UNVARIANTED_SECONDARY_PALACES],
            explicitTrungChauPrintVerified: false,
            sbZzQuarantined: true,
            publication: 'WITHHELD',
            scoring: 'NONE',
            netting: false,
            winner: null,
        };

    // 2. WS-C: Complete 86-Formation 9-State Thành-Phá-Biến-Cứu Giải Lifecycle Evaluation
    const preparedFormation = prepareFormationChart({ chart: chartForShared, provenance: { kind: 'ENGINE_CAST' } });
    const lifecycleTarget = preparedFormation.valid ? preparedFormation.handle : chartForShared;
    const lifecycleEvalOpts = calendarUncertain
        ? { calendarBoundaryUncertain: true, ...(lunarYearUncertain ? { lunarYearUncertain: true } : {}) }
        : {};
    const stateHistogram = {};
    const activeOrNotableSpecs = [];
    const disputedLifecycleSpecs = [];
    let temporalD7IsolatedCount = 0;
    let temporalD7BlockedOnChartCount = 0;

    for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) {
        const res = evaluateDynamicFormationLifecycle(spec.definitionId ?? spec.formationId, lifecycleTarget, lifecycleEvalOpts);
        const primary = res?.canonicalLifecycle?.primaryLifecycleState ?? 'EXPLICITLY_UNRESOLVED';
        stateHistogram[primary] = (stateHistogram[primary] ?? 0) + 1;
        if (spec.authorizationStatus === 'GATED_MDC_D7') {
            temporalD7IsolatedCount += 1;
        }
        const isD7Blocked = Array.isArray(res?.canonicalLifecycle?.axes?.unresolved?.blockingContracts)
            && res.canonicalLifecycle.axes.unresolved.blockingContracts.includes('MDC-D7/1');
        if (isD7Blocked) {
            temporalD7BlockedOnChartCount += 1;
        }
        if (Array.isArray(res?.explainability?.unresolvedDisagreements) && res.explainability.unresolvedDisagreements.length > 0) {
            disputedLifecycleSpecs.push({
                formationId: spec.formationId,
                definitionId: spec.definitionId,
                name: spec.name,
                primaryLifecycleState: primary,
                unresolvedDisagreements: [...res.explainability.unresolvedDisagreements],
            });
        }
        if (primary !== 'NOT_APPLICABLE') {
            activeOrNotableSpecs.push({
                formationId: spec.formationId,
                definitionId: spec.definitionId,
                name: spec.name,
                school: spec.school ?? null,
                anchors: Array.isArray(spec.anchors) ? [...spec.anchors] : [],
                primaryLifecycleState: primary,
                activeStates: [...(res?.canonicalLifecycle?.activeStates ?? [])],
                matchedPredicates: [...(res?.explainability?.matchedPredicates ?? [])],
                supportingConditions: [...(res?.explainability?.supportingConditions ?? [])],
                disruptingConditions: [...(res?.explainability?.disruptingConditions ?? [])],
                transformationConditions: [...(res?.explainability?.transformationConditions ?? [])],
                mitigationConditions: [...(res?.explainability?.mitigationConditions ?? [])],
                unresolvedDisagreements: [...(res?.explainability?.unresolvedDisagreements ?? [])],
                blockingContracts: [...(res?.canonicalLifecycle?.axes?.unresolved?.blockingContracts ?? [])],
                publication: 'WITHHELD',
                interpretationAllowed: false,
            });
        }
    }

    const formationLifecycle86 = {
        ok: true,
        totalSpecsEvaluated: SHARED_DECLARATIVE_PHASE_SPECS.length,
        d2StructuralKeysActive: d2AllActive,
        d2HoldActive: !d2AllActive,
        d2ProseWithheld: true,
        temporalD7IsolatedCount,
        temporalD7BlockedOnChartCount,
        stateHistogram,
        notableCount: activeOrNotableSpecs.length,
        notableSpecs: activeOrNotableSpecs,
        disputedLifecycleCount: disputedLifecycleSpecs.length,
        disputedLifecycleSpecs,
        publication: 'WITHHELD',
        interpretationAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
    };

    // 3. WS-F: Natal L-10 Tứ Hóa, Topology-Only Phi Tinh & School-Isolated Lai Nhân Cung
    const tuHoaRaw = evaluateSharedTuHoaPhiTinh(chartForShared, { authority });
    const tuHoaAndPhiTinhTopology = tuHoaRaw?.ok
        ? (() => {
            const natal = tuHoaRaw.natalTuHoaAndSongLoc ?? {};
            const natalSlots = Array.isArray(natal.natalSlots) ? natal.natalSlots : [];
            const unanimousSlotCount = natalSlots.filter((s) => s?.slotStatus === 'B3_UNANIMOUS_NATAL_DETERMINATE').length;
            const disputedSlotRecords = natalSlots.filter((s) => s?.slotStatus === 'UNRESOLVED_OR_GATED');
            const disputedSlotCount = disputedSlotRecords.length;
            const disputedSlots = disputedSlotRecords.map((ds) => ({
                slotKey: (typeof ds.stemName === 'string' && typeof ds.hoaSlot === 'string')
                    ? `${ds.stemName}:${ds.hoaSlot}`
                    : (ds.slotKey ?? null),
                slot: ds.hoaSlot ?? ds.slot ?? null,
                status: ds.gatingReason ?? ds.slotStatus ?? 'UNRESOLVED_DISPUTED_STEM',
                winner: null,
            }));
            const bpSchool = tuHoaRaw.laiNhanStructural?.schools?.bac_phai_kham_thien;
            return {
                ok: true,
                status: tuHoaRaw.status,
                schemaVersion: tuHoaRaw.schemaVersion,
                stemName: natal.birthYearStemName ?? natal.stemName ?? null,
                stemIndex: natal.birthYearStemIndex ?? natal.stemIndex ?? null,
                unanimousSlotCount,
                disputedSlotCount,
                disputedSlots,
                songLocStaticPointer: tuHoaRaw.phiTinhTopologyGraph?.patterns?.songLocStaticPointer ?? null,
                topologyGraphSummary: {
                    nodeCount: tuHoaRaw.phiTinhTopologyGraph?.nodeCount ?? 0,
                    edgeCount: tuHoaRaw.phiTinhTopologyGraph?.edgeCount ?? 0,
                    resolvedEdgeCount: tuHoaRaw.phiTinhTopologyGraph?.resolvedEdgeCount ?? 0,
                    unresolvedEdgeCount: tuHoaRaw.phiTinhTopologyGraph?.unresolvedEdgeCount ?? 0,
                    topologyOnly: true,
                    semanticProseAuthorized: false,
                    graphSha256: tuHoaRaw.phiTinhTopologyGraph?.graphSha256 ?? null,
                    patternCounts: {
                        tuHoaLyTam: tuHoaRaw.phiTinhTopologyGraph?.patterns?.tuHoaLyTam?.count ?? 0,
                        tuHoaHuongTam: tuHoaRaw.phiTinhTopologyGraph?.patterns?.tuHoaHuongTam?.count ?? 0,
                        kyChuyenKy: tuHoaRaw.phiTinhTopologyGraph?.patterns?.kyChuyenKy?.count ?? 0,
                        locTuyKyTau: tuHoaRaw.phiTinhTopologyGraph?.patterns?.locTuyKyTau?.coLandingCount ?? 0,
                        locChuyenKy: tuHoaRaw.phiTinhTopologyGraph?.patterns?.locChuyenKy?.count ?? 0,
                        phapTuong: tuHoaRaw.phiTinhTopologyGraph?.patterns?.phapTuong?.count ?? 0,
                        xuyenLienConvergent: tuHoaRaw.phiTinhTopologyGraph?.patterns?.xuyenLien?.convergentGroupCount ?? 0,
                        xuyenLienMutual: tuHoaRaw.phiTinhTopologyGraph?.patterns?.xuyenLien?.mutualLinkCount ?? 0,
                    },
                },
                laiNhanSummary: {
                    schoolsMerged: false,
                    bacPhaiFunctionId: bpSchool?.laiNhanPalaceId ?? bpSchool?.laiNhanFunctionId ?? null,
                    bacPhaiBranchId: bpSchool?.laiNhanBranchId ?? null,
                    namPhaiApplicability: tuHoaRaw.laiNhanStructural?.schools?.nam_phai_toan_thu?.applicability ?? 'ABSENT_NOT_USED',
                    trungChauApplicability: tuHoaRaw.laiNhanStructural?.schools?.trung_chau_three_plate?.applicability ?? 'ABSENT_REPLACED_BY_THREE_PLATE',
                    winnerProfileId: null,
                },
                nonNatalStatus: 'WITHHELD',
                publication: 'WITHHELD',
                scoring: 'NONE',
                netting: false,
                winner: null,
            };
        })()
        : {
            ok: false,
            status: tuHoaRaw?.status ?? 'UNRESOLVED_AUTHORITY',
            reasonCode: tuHoaRaw?.reasonCode ?? 'UNRESOLVED_AUTHORITY',
            nonNatalStatus: 'WITHHELD',
            publication: 'WITHHELD',
            scoring: 'NONE',
            netting: false,
            winner: null,
        };

    // 4. WS-F: Explicit Temporal Boundary & Hold Locks (D-7, Tiểu Vận, Đẩu Quân, Nguyệt Hạn)
    const temporalBoundaryLocks = {
        d7Contract: 'MDC-D7/1',
        d7Ln1Decision: DK.D7_LN1,
        d7Ln1Active,
        luuThaiTueScope: 'CALCULATION_POINTER_ONLY',
        filteredOutSurfaces: [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES],
        age30CutoffApplied: Boolean(PHASE_H3_DOCTRINAL_LOCKS.Q5_MENH_THAN_AGE30_HANDOVER?.age30HardCutoffApplied),
        tieuVanHold: {
            status: 'WITHHELD_NOT_ADOPTED',
            conventionId: 'TIEU_VAN_MODERN_IZTRO',
            classicalStatus: 'BLOCKED',
            reasonCode: 'TIEU_VAN_M5_12_OPEN_GENDER_POLARITY',
        },
        dauQuanHold: {
            boundaryId: 'CAT3E_DAU_QUAN_11_PALACES',
            status: 'BLOCKED',
            filteredOutBySharedTemporalDisplay: TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES.includes('CAT3E_DAU_QUAN_11_PALACES'),
        },
        nguyetHanHold: {
            status: 'BLOCKED',
            reasonCode: 'NGUYET_HAN_BLOCKED_E_A9_04_U06',
            filteredOutBySharedTemporalDisplay: TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES.includes('NGUYET_HAN'),
        },
        nonNatalTuHoaStatus: 'WITHHELD',
        temporalProseAllowed: false,
        datedEvents: 'FORBIDDEN',
        publication: 'WITHHELD',
    };

    // 5. Cross-School Disagreements (kept side-by-side, zero winner selection)
    const crossSchoolDisagreements = [
        {
            disputeId: 'DISP-TINHHE-REGIME-DA-VS-DB',
            axisId: 'menh_than',
            claimIds: [],
            schools: ['nam_phai_toan_thu', 'trung_chau_derived_structural'],
            topicVi: '60 Tinh Hệ: giữ song song đối chiếu Nam Phái Toàn Thư và hệ trục cấu trúc suy dẫn có kiểm soát, khóa 0/60 tại Phụ Mẫu, Nô Bộc, Huynh Đệ.',
            winner: null,
            winnerProfileId: null,
            bothSidesKept: true,
            netting: false,
        },
        {
            disputeId: 'DISP-D3-TUHOA-FOUR-SCHOOLS',
            axisId: 'tai_quan',
            claimIds: [],
            schools: ['quanshu_ming_w1', 'quanshu_qing_ws2', 'tan_bien', 'kham_thien_bac_phai'],
            topicVi: 'Tứ Hóa và Lai Nhân Cung: giữ nguyên dị biệt tại các can Mậu, Canh, Tân, Nhâm, Quý và ranh giới Lai Nhân Cung riêng biệt giữa các trường phái.',
            winner: null,
            winnerProfileId: null,
            bothSidesKept: true,
            netting: false,
        },
    ];
    if (disputedLifecycleSpecs.length > 0) {
        crossSchoolDisagreements.push({
            disputeId: 'DISP-FORMATION-86-SCHOOL-DISPUTES',
            axisId: 'menh_than',
            claimIds: [],
            schools: ['w1_quanshu', 't1_tan_bien', 'trung_chau'],
            topicVi: 'Cách cục đa trường phái (86 đặc tả vòng đời): bảo toàn bất đồng giữa các hệ thống mà không chọn phe thắng.',
            winner: null,
            winnerProfileId: null,
            bothSidesKept: true,
            netting: false,
        });
    }

    // 6. Cross-Layer Coherence Matrix, OD-MAJ-DERIVED-01 Rule-Basis Ledger & Unknown Propagation
    const safePalaces = safePlainRecordArray(palaces);
    const safeEvidenceIndex = safePlainRecordArray(evidenceIndex);
    const servedPalaceCount = safePalaces.filter((p) => Array.isArray(p.evidence) && p.evidence.length > 0).length;
    const vcdPalaceIds = safePalaces.filter((p) => p.structure?.voChinhDieu).map((p) => p.functionId);
    const axesEntries = axes6Plus1?.byId && typeof axes6Plus1.byId === 'object' ? Object.values(axes6Plus1.byId) : [];

    let classicalRuleCount = 0;
    let derivedRuleCount = 0;
    let formationPeerCount = 0;
    const derivedMajorUnitIds = [];
    const derivedSupportingUnitIds = [];
    const incompleteTrace = safePalaces.some((p) =>
        Array.isArray(p?.groups?.unresolved)
        && p.groups.unresolved.some((u) => u?.kind === 'SELECTION_TRACE_INCOMPLETE' || u?.code === 'SELECTION_TRACE_INCOMPLETE')
    );
    for (const item of safeEvidenceIndex) {
        const basis = item.ruleBasis ? item : classifyUnitRuleBasis(item);
        if (basis.ruleBasis === 'formation_peer') formationPeerCount += 1;
        else if (basis.ruleBasis === 'derived_rule') {
            derivedRuleCount += 1;
            if (basis.isDerivedMajorRule) derivedMajorUnitIds.push(item.unitId);
            else derivedSupportingUnitIds.push(item.unitId);
        } else {
            classicalRuleCount += 1;
        }
    }
    const ruleBasisSummary = {
        totalUnits: safeEvidenceIndex.length,
        classicalRuleCount,
        derivedRuleCount,
        formationPeerCount,
        derivedMajorUnitIds,
        derivedSupportingUnitIds,
        derivedMajorDecisionKey: OD_MAJ_DERIVED_01_KEY,
        derivedMajorCellsProtected: [...OD_MAJ_DERIVED_UNIT_IDS],
        explicitPrecedenceOverDerived: true,
        collapsesMajorToClassicalRule: false,
    };

    const unknownItems = [];
    if (!d4AActive || !d4EntailActive) {
        unknownItems.push({
            layer: 'LAYER_4_D4_SYNTHESIS',
            kind: 'D4_AUTHORITY_UNADOPTED',
            code: !d4AActive ? 'D4_NOT_ADOPTED' : 'D4_ENTAILMENT_NOT_ADOPTED',
            summaryLabelVi: 'Quy ước tổng hợp toàn lá số và liên kết chứng cứ liên cung chưa kích hoạt trong phiên này.',
        });
    }
    if (!starSystem60Deep.ok) {
        unknownItems.push({
            layer: 'LAYER_2_TINH_HE_60',
            kind: 'TINH_HE_60_UNRESOLVED',
            code: starSystem60Deep.reasonCode,
            summaryLabelVi: 'Tầng 60 Tinh Hệ đang giữ ở trạng thái chưa xác định do thiếu quyền hoặc dữ kiện lịch.',
        });
    } else {
        unknownItems.push({
            layer: 'LAYER_2_TINH_HE_60',
            kind: 'UNVARIANTED_SECONDARY_PALACES_ZERO_LOCK',
            code: 'PHU_MAU_NO_BOC_HUYNH_DE_0_60',
            summaryLabelVi: 'Các cung Phụ Mẫu, Nô Bộc, Huynh Đệ giữ khóa cấu trúc 0/60 chưa đối chiếu bản in Trung Châu.',
        });
    }
    if (!tuHoaAndPhiTinhTopology.ok) {
        unknownItems.push({
            layer: 'LAYER_3_TU_HOA_PHI_TINH',
            kind: 'TU_HOA_PHI_TINH_UNRESOLVED',
            code: tuHoaAndPhiTinhTopology.reasonCode,
            summaryLabelVi: 'Tầng Tứ Hóa và Phi Tinh chưa thể xác định trên lá số hoặc giờ sinh này.',
        });
    } else if (tuHoaAndPhiTinhTopology.disputedSlotCount > 0) {
        unknownItems.push({
            layer: 'LAYER_3_TU_HOA_PHI_TINH',
            kind: 'DISPUTED_NATAL_TU_HOA_STEM_SLOTS',
            code: 'UNRESOLVED_DISPUTED_STEM',
            summaryLabelVi: 'Can năm sinh có vị trí Tứ Hóa còn dị biệt giữa các trường phái, giữ nguyên trạng thái chưa chọn phe.',
        });
    }
    unknownItems.push(
        {
            layer: 'LAYER_3_FORMATIONS_86',
            kind: 'FORMATION_D2_PROSE_HELD',
            code: 'D2_PROSE_WITHHELD',
            summaryLabelVi: 'Vòng đời 86 cách cục chỉ ghi nhận cấu trúc Thành–Phá–Biến–Cứu Giải, giữ lại luận giải văn xuôi theo quy ước cách cục.',
        },
        {
            layer: 'LAYER_4_TEMPORAL',
            kind: 'TEMPORAL_TIEU_VAN_DAU_QUAN_NGUYET_HAN_HOLD',
            code: 'TIEU_VAN_M5_12_OPEN_GENDER_POLARITY',
            summaryLabelVi: 'Tiểu Vận, Đẩu Quân và Nguyệt Hạn được giữ lại ở trạng thái chặn có kiểm soát theo quy ước tầng vận hạn.',
        },
    );
    if (vcdStructuralEvidence && (vcdStructuralEvidence.status === 'UNRESOLVED' || vcdStructuralEvidence.status === 'UNRESOLVED_AUTHORITY')) {
        unknownItems.push({
            layer: 'LAYER_1_VCD_D5',
            kind: 'VCD_D5_UNRESOLVED',
            code: vcdStructuralEvidence.status,
            summaryLabelVi: 'Ngữ cảnh Vô Chính Diệu đang giữ trạng thái chưa xác định theo quy ước mượn sao cung trống.',
        });
    }
    if (incompleteTrace) {
        unknownItems.push({
            layer: 'LAYER_4_D4_SYNTHESIS',
            kind: 'SELECTION_TRACE_INCOMPLETE',
            code: 'SELECTION_TRACE_INCOMPLETE',
            summaryLabelVi: 'Dấu vết lựa chọn trên lá số chưa hoàn tất nên tóm tắt công khai được giữ lại.',
        });
    }
    if (hourUncertain) {
        unknownItems.push({
            layer: 'LAYER_1_HOUR_BOUNDARY',
            kind: 'BIRTH_HOUR_UNCERTAIN',
            code: hourUncertaintyReason,
            summaryLabelVi: 'Giờ sinh thuộc ranh giới chưa xác định nên kết luận tổng hợp giữ ở trạng thái chờ xác nhận.',
        });
    }

    const unknownPropagation = {
        silentDropCount: 0,
        itemCount: unknownItems.length,
        items: unknownItems,
    };

    // 7. Deterministic Seven-Theme Whole-Chart Synthesis (b3.controlled-seven-themes/1)
    const sevenThemes = buildControlledSevenThemesSynthesis({
        chart: chartForShared,
        birth,
        palaces: safePalaces,
        evidenceIndex: safeEvidenceIndex,
        starSystem60Deep,
        formationLifecycle86,
        tuHoaAndPhiTinhTopology,
        temporalBoundaryLocks,
        vcdStructuralEvidence,
        axes6Plus1,
        d4Entailment,
        crossSchoolDisagreements,
        unknownPropagation,
        calendarUncertain,
        hourUncertain,
        hourUncertaintyReason,
        incompleteTrace,
        authority,
    });

    const publicSummaryAuthorized = Boolean(
        d4AActive
        && d4EntailActive
        && d4SummaryActive
        && sevenThemes.publicSummaryAuthorized === true
        && !calendarUncertain
        && !hourUncertain
        && !incompleteTrace,
    );

    const crossLayerCoherence = {
        layer1MajorAndSupporting: {
            servedUnitCount: safeEvidenceIndex.length,
            servedPalaceCount,
            gapPalaceCount: Math.max(0, 12 - servedPalaceCount),
            vcdPalaceIds,
            all6Plus1AxesVerified: Boolean(axes6Plus1?.allGeometriesVerified),
            axisCount: axesEntries.length,
        },
        layer2TinhHe60: {
            ok: starSystem60Deep.ok,
            status: starSystem60Deep.status,
            unvariantedZeroLockedCount: UNVARIANTED_SECONDARY_PALACES.length,
        },
        layer3FormationsAndTuHoa: {
            formationSpecsEvaluated: formationLifecycle86.totalSpecsEvaluated,
            notableFormationCount: formationLifecycle86.notableCount,
            formationLinkageStatus: formationLinkage?.status ?? 'NOT_EVALUABLE',
            tuHoaPhiTinhOk: tuHoaAndPhiTinhTopology.ok,
            tuHoaPhiTinhStatus: tuHoaAndPhiTinhTopology.status,
        },
        layer4ControlledSynthesisAndTemporal: {
            d4AActive,
            d4EntailActive,
            d4SummaryActive,
            publicSummaryAuthorized,
            d4EntailmentStatus: d4Entailment?.status ?? (d4AActive && d4EntailActive ? 'READY' : 'UNRESOLVED_AUTHORITY'),
            d7Ln1Active,
            temporalProseAllowed: false,
            sevenThemesCount: sevenThemes.themeCount,
            all11DomainsCovered: sevenThemes.all11DomainsCovered,
            all6Plus1AxesCovered: sevenThemes.all6Plus1AxesCovered,
            tatAchAxisPreserved: sevenThemes.tatAchAxisPreserved,
        },
    };

    const traceFailed = Boolean(incompleteTrace || sevenThemes.ok === false);
    const payload = {
        ...governance,
        d4SummaryActive,
        publicSummaryAuthorized,
        publicSummary: publicSummaryAuthorized ? sevenThemes.publicSummary : PUBLIC_SUMMARY_WITHHELD,
        ok: true,
        status: traceFailed
            ? 'INCOMPLETE_TRACE'
            : (calendarUncertain || hourUncertain ? 'EVALUATED_WITH_CALENDAR_OR_HOUR_UNCERTAINTY' : 'EVALUATED_CONTROLLED_WITHHELD'),
        traceStatus: traceFailed ? 'INCOMPLETE_TRACE' : 'COMPLETE',
        reasonCode: traceFailed
            ? (incompleteTrace ? 'SELECTION_TRACE_INCOMPLETE' : (sevenThemes.holds?.[0] ?? sevenThemes.status ?? 'INCOMPLETE_TRACE'))
            : (calendarUncertain ? 'CALENDAR_CERTAINTY_NOT_COMPUTED' : (hourUncertain ? hourUncertaintyReason : null)),
        starSystem60Deep,
        formationLifecycle86,
        tuHoaAndPhiTinhTopology,
        temporalBoundaryLocks,
        ruleBasisSummary,
        sevenThemes,
        crossLayerCoherence,
        crossSchoolDisagreements,
        unknownPropagation,
    };

    return {
        ...payload,
        intelligenceDigest: sha256Json(payload),
    };
}

