// Sections of the private released-unit synthesis (increment 2). Contract: docs/engineering/M6_RELEASED_SYNTHESIS.md.
// Pure reference builders over the evidence releasedSynthesis.js already collected from the runtime-authorized loader:
// they add no unit, no reading and no conclusion. Labels are fixed Vietnamese headings, never generated text.
import { fileURLToPath } from 'node:url';
import { PALACE_FUNCTION_ORDER } from '../engine/palaceCatalog.js';
import { DK } from '../knowledge/semantics/domainContracts/contracts.js';

export const GAP_TEXT_VI = 'Chưa có luận giải được phát hành.';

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

export function buildEvidenceIndex(palaces, crossPalace, sectionCitations, alsoSurfaced) {
    const index = new Map();
    for (const p of palaces) for (const e of p.evidence) index.set(e.evidenceId, {
        evidenceId: e.evidenceId, unitId: e.unitId, candidateId: e.candidateId ?? null, contentDigest: e.contentDigest,
        homeFunctionId: p.functionId, palace: p.functionId, palaceId: p.functionId,
        starId: e.starId ?? null, hostCategory: e.hostCategory ?? null, sourcePolarity: e.sourcePolarity ?? 'UNKNOWN',
        servedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : null,
        decisionsServedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : [],
        unitFamily: unitFamilyOf(e.unitId),
        sourceAttribution: sourceAttributionOf(e),
        attributionVi: typeof e.content?.attributionVi === 'string' ? e.content.attributionVi : (typeof e?.attributionVi === 'string' ? e.attributionVi : null),
        sourceDisclosureVi: typeof e.content?.sourceDisclosureVi === 'string' ? e.content.sourceDisclosureVi : (typeof e?.sourceDisclosureVi === 'string' ? e.sourceDisclosureVi : null),
        citedBy: [],
    });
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
import { prepareFormationChart } from '../knowledge/semantics/formationsV3/chartFacts.js';
import { loadFormationSources } from '../knowledge/semantics/formationsV3/sources.js';
import { evaluateFormationBatch, FORMATION_DEFINITIONS_V1 } from '../knowledge/semantics/formationsV3/evaluate.js';

const LIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'CONTESTED']);
const D2_REQUIRED_KEYS = Object.freeze(['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT']);
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
let formationSources = null;
const cached = (chart) => {
    if (!formationSources) formationSources = loadFormationSources(REPO_ROOT);
    const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    if (!prepared.valid) return { status: 'NOT_EVALUABLE', reasonCodes: [prepared.errors?.[0]?.code ?? 'UNPREPARED_CHART'], results: [] };
    const batch = evaluateFormationBatch(FORMATION_DEFINITIONS_V1.map((d) => d.definitionId), prepared.handle, { sources: formationSources });
    if (!batch.valid) return { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_BATCH_INVALID'], results: [] };
    return {
        status: 'EVALUATED', reasonCodes: [],
        results: batch.results.map((r) => {
            const def = FORMATION_DEFINITIONS_V1.find((d) => d.definitionId === r.definitionId);
            return { definitionId: r.definitionId, formationId: r.formationId ?? null, name: def?.name ?? null, usage: r.usage ?? def?.usage ?? null, status: r.status,
                anchors: [...(def?.anchors ?? [])], matchedAnchors: [...(r.matchedAnchors ?? [])], reasonCodes: [...(r.reasonCodes ?? [])] };
        }),
    };
};
export const getCachedFormationEvaluator = () => cached;
/** Default evaluator: the registered formationsV3 V1 definitions on an engine-cast chart. */
export async function defaultFormationEvaluator() {
    return cached;
}

/**
 * Deterministic linkage hook for authorized released formations.
 * Fails closed (`status: 'INACTIVE_PENDING_D2_AND_RELEASE', releasedFormationIds: [], citedUnitIds: []`)
 * whenever any D-2 decision key (`D2-STRUCT`, `D2-DIGEST`, `D2-UNIT`) is inactive or no authorized digest-bound
 * released formations match the chart's served units. Never emits unsourced formation prose.
 */
export function buildControlledFormationLinkage(formationLinkage, active = null, evidenceIndex = [], releasedFormations = []) {
    const keys = Array.isArray(active) ? new Set(active) : null;
    const d2Active = Boolean(keys && D2_REQUIRED_KEYS.every((k) => keys.has(k)));
    const servedUnitIds = new Set((evidenceIndex ?? []).map((e) => e.unitId).filter(Boolean));
    const appliedDefinitions = new Set((formationLinkage?.items ?? []).filter((f) => f.status === 'APPLIES').map((f) => f.definitionId));
    const linkedFormations = [];
    if (d2Active && Array.isArray(releasedFormations) && releasedFormations.length > 0) {
        for (const candidate of releasedFormations) {
            if (!candidate || typeof candidate.formationId !== 'string' || !candidate.formationId.length) continue;
            if (typeof candidate.contentDigest !== 'string' || !candidate.contentDigest.length) continue;
            if (candidate.publication && candidate.publication !== 'released') continue;
            if (candidate.definitionId && appliedDefinitions.size > 0 && !appliedDefinitions.has(candidate.definitionId)) continue;
            const unitIds = Array.isArray(candidate.citedUnitIds) ? candidate.citedUnitIds.filter((u) => typeof u === 'string' && servedUnitIds.has(u)) : [];
            if (!unitIds.length || unitIds.length !== (candidate.citedUnitIds?.length ?? 0)) continue;
            linkedFormations.push({
                formationId: candidate.formationId,
                definitionId: candidate.definitionId ?? null,
                contentDigest: candidate.contentDigest,
                citedUnitIds: [...unitIds],
                sourceAttribution: typeof candidate.sourceAttribution === 'string' ? candidate.sourceAttribution : 'RELEASED_FORMATION_RECORD',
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
        structuralEvaluationStatus: formationLinkage?.status ?? 'NOT_EVALUABLE',
        d2Authority: formationLinkage?.d2Authority ?? null,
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
    try { raw = typeof evaluator === 'function' ? evaluator(chart) : null; } catch { raw = null; }
    if (!raw || !Array.isArray(raw.results)) raw = { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_EVALUATOR_UNAVAILABLE'], results: [] };
    const items = raw.results.map((r) => ({
        definitionId: r.definitionId, formationId: r.formationId ?? null, name: r.name ?? null, usage: r.usage ?? null, status: r.status,
        anchors: [...(r.anchors ?? [])], matchedAnchors: [...(r.matchedAnchors ?? [])], reasonCodes: [...(r.reasonCodes ?? [])],
        structureOnly: true, interpretationAllowed: false, interpretation: null,
    }));
    const palaceLinks = Object.fromEntries((chart?.palaces ?? []).map((p) => [p.functionId, items.filter((f) => LIVE.has(f.status) && f.anchors.includes(p.functionId))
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
    const dedup = [];
    const seen = new Set();
    for (const u of citedUnits ?? []) {
        if (!u?.unitId || seen.has(u.unitId)) continue;
        seen.add(u.unitId);
        dedup.push(u);
    }
    const byPolarity = {
        favourable: dedup.filter((u) => u.sourcePolarity === 'favourable').map((u) => u.unitId),
        unfavourable: dedup.filter((u) => u.sourcePolarity === 'unfavourable').map((u) => u.unitId),
        mixed: dedup.filter((u) => u.sourcePolarity === 'mixed').map((u) => u.unitId),
        neutral: dedup.filter((u) => u.sourcePolarity === 'neutral').map((u) => u.unitId),
    };
    const favs = dedup.filter((u) => u.sourcePolarity === 'favourable');
    const counters = dedup.filter((u) => u.sourcePolarity === 'unfavourable' || u.sourcePolarity === 'mixed');
    const pairs = [];
    for (const f of favs) {
        for (const c of counters) {
            if (f.unitId === c.unitId) continue;
            pairs.push({
                pairId: `cv:${sectionName}:${f.unitId}|${c.unitId}`,
                section: sectionName,
                favourable: {
                    unitId: f.unitId,
                    evidenceId: f.evidenceId,
                    starId: f.starId,
                    palace: f.palace ?? f.palaceId,
                    sourcePolarity: f.sourcePolarity,
                    contentDigest: f.contentDigest,
                    sourceAttribution: f.sourceAttribution,
                },
                countervailing: {
                    unitId: c.unitId,
                    evidenceId: c.evidenceId,
                    starId: c.starId,
                    palace: c.palace ?? c.palaceId,
                    sourcePolarity: c.sourcePolarity,
                    contentDigest: c.contentDigest,
                    sourceAttribution: c.sourceAttribution,
                },
                polarities: [f.sourcePolarity, c.sourcePolarity],
                crossPalace: (f.palace ?? f.palaceId) !== (c.palace ?? c.palaceId),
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
    }
    return {
        labelVi: SECTION_LABELS_VI.attributionSummary,
        totalReleasedUnits: evidenceIndex.length,
        byAttribution: [...byAttributionMap.values()],
        byDecisionKey: Object.fromEntries([...byDecisionMap.entries()].sort(([a], [b]) => a.localeCompare(b))),
        crossSourceMerge: 'FORBIDDEN',
        method: 'NONE',
    };
}

/**
 * Complete digest-bound evidence attribution record for every released unit cited in the synthesis.
 * Explicitly binds `unitId`, `starId`, `palace`, `contentDigest`, `sourceAttribution`, and `decisionsServedUnder`.
 */
export function buildEvidenceAttribution(evidenceIndex, sectionUnitIds = {}) {
    const entries = (evidenceIndex ?? []).map((item) => {
        const citedInSections = Object.entries(sectionUnitIds)
            .filter(([, ids]) => Array.isArray(ids) && ids.includes(item.unitId))
            .map(([sec]) => sec)
            .sort();
        const decisionsServedUnder = Array.isArray(item.decisionsServedUnder)
            ? [...item.decisionsServedUnder]
            : (Array.isArray(item.servedUnder) ? [...item.servedUnder] : []);
        return {
            unitId: item.unitId,
            evidenceId: item.evidenceId,
            candidateId: item.candidateId ?? null,
            starId: item.starId ?? null,
            palace: item.homeFunctionId ?? item.palace ?? null,
            palaceId: item.homeFunctionId ?? item.palaceId ?? null,
            homeFunctionId: item.homeFunctionId ?? null,
            hostCategory: item.hostCategory ?? null,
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
    const tptcPairs = buildSectionCountervailingPairs('tamPhuongTuChinh', tamPhuongTuChinh?.citedUnits ?? []);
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

export function buildD4ContractBoundary(active = null) {
    const known = Array.isArray(active);
    const d4Active = Boolean(known && (active.includes('MDC-D4/1#D4-A') || active.some((k) => k.startsWith('D4-SYNTHESIS-METHOD/'))));
    return {
        contract: 'D4-SYNTHESIS-METHOD/v1',
        decision: 'MDC-D4/1#D4-A',
        status: !known ? 'UNKNOWN_NO_CAPABILITY' : d4Active ? 'ACTIVE' : 'NOT_ADOPTED',
        d4Active,
        ...D4_GOVERNANCE_GUARD,
        crossSourceMergeAllowed: false,
        entailmentContractStatus: 'NOT_ADOPTED',
        perClaimDigestReviewStatus: 'NOT_PERFORMED',
        method: 'NONE',
        interpretation: null,
        publication: 'WITHHELD',
    };
}

export const TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA = 'b3.m7-temporal-boundary-disclosure/1';
export const FOUR_LAYER_ISOLATION_SCHEMA = 'b3.m6-four-layer-isolation/1';
export const VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA = 'b3.m6-verified-structural-diagnostics/1';

function normalizeAuthorityKeySet(input) {
    if (!input) return null;
    if (input instanceof Set) return input;
    if (Array.isArray(input)) return new Set(input.filter((x) => typeof x === 'string'));
    if (typeof input.has === 'function') return input;
    if (typeof input === 'object') {
        const candidate = input.activeAuthorityKeys ?? input.activeDecisions ?? input.active ?? null;
        if (candidate && candidate !== input) return normalizeAuthorityKeySet(candidate);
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
        disclosureVi: 'Luận giải văn xuôi Đại Hạn, Tiểu Hạn, Lưu Niên và dự đoán sự kiện theo thời gian được giữ lại cho đến khi quy ước MDC-D7/1 được thông qua và thẩm định biên tập.',
    };
}

/**
 * 4-Layer Separation & API/Frontend Contract Summary.
 */
export function buildFourLayerIsolationSummary({ sections = null, evidenceUnits = null, activeAuthorityKeys = null } = {}) {
    const keySet = normalizeAuthorityKeySet(activeAuthorityKeys);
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
            || keySet.has('MDC-D4/1#D4-A')
            || keySet.has('MDC-D4/1')
            || [...keySet].some((k) => typeof k === 'string' && k.startsWith('D4-SYNTHESIS-METHOD/'))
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
            formationsStatus: d2Adopted ? 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS' : 'WITHHELD_PENDING_MDC_D2_1',
            temporalStatus: d7Adopted ? 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS' : 'WITHHELD_PENDING_MDC_D7_1',
            releasedFormationCount: 0,
            releasedTemporalCount: 0,
        },
        layer4CrossSchoolExperimental: {
            status: 'ISOLATED_NON_PUBLIC',
            d4Adopted,
            phiTinhServed: false,
            trungChau60Served: false,
            publicProseAllowed: false,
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

function scanAndSanitizeDiagnosticEnvelope(node, counters, depth = 0, seen = new WeakSet()) {
    if (node === null || node === undefined) return node;
    if (typeof node !== 'object') return node;
    if (seen.has(node) || depth > 8) return null;
    seen.add(node);
    if (Array.isArray(node)) {
        return node.map((item) => scanAndSanitizeDiagnosticEnvelope(item, counters, depth + 1, seen));
    }
    const out = {};
    for (const key of Object.keys(node)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
        const descriptor = Object.getOwnPropertyDescriptor(node, key);
        if (!descriptor || !Object.hasOwn(descriptor, 'value') || descriptor.get || descriptor.set) continue;
        const val = descriptor.value;
        if (FORBIDDEN_DIAGNOSTIC_PROSE_KEYS.has(key)) {
            if (key === 'interpretation' && val === null) {
                out.interpretation = null;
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
        out[key] = scanAndSanitizeDiagnosticEnvelope(val, counters, depth + 1, seen);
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
    if (!synthesis || typeof synthesis !== 'object') {
        return deepFreezeValue({
            ok: false,
            code: 'INVALID_SYNTHESIS_TARGET',
            diagnosticsOnly: true,
            publicProseInjected: false,
            structuralDiagnostics: null,
        });
    }
    const counters = { strippedProseCount: 0, strippedScoreCount: 0 };
    const isValidEnvelope = Boolean(structuralEnvelope && typeof structuralEnvelope === 'object' && !Array.isArray(structuralEnvelope));
    const sanitizedEnvelope = isValidEnvelope
        ? scanAndSanitizeDiagnosticEnvelope(structuralEnvelope, counters)
        : null;
    const expEnv = isValidEnvelope
        ? (structuralEnvelope.experimentalStructuralEnvelope ?? structuralEnvelope)
        : null;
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
        sourceSchema: typeof structuralEnvelope?.schema === 'string'
            ? structuralEnvelope.schema
            : (typeof structuralEnvelope?.schemaVersion === 'string' ? structuralEnvelope.schemaVersion : null),
        bridgeDigest: typeof structuralEnvelope?.bridgeDigest === 'string' ? structuralEnvelope.bridgeDigest : null,
        authorityMode: typeof structuralEnvelope?.authorityMode === 'string' ? structuralEnvelope.authorityMode : 'CLOSED_DEFAULT',
        schoolProfileId: typeof structuralEnvelope?.schoolProfileId === 'string' ? structuralEnvelope.schoolProfileId : null,
        envelopeIsolationVerified: Boolean(structuralEnvelope?.envelopeIsolation?.valid && structuralEnvelope?.envelopeIsolation?.isolated),
        linkageDimensionKeys: structuralEnvelope?.linkageDimensions && typeof structuralEnvelope.linkageDimensions === 'object'
            ? Object.keys(structuralEnvelope.linkageDimensions)
            : [],
        experimentalEngines: (() => {
            const readEngineStatus = (prefix, suffix) => {
                const key = `${prefix}${suffix}`;
                const node = expEnv && typeof expEnv === 'object' ? expEnv[key] : null;
                return typeof node?.status === 'string' ? node.status : null;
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
export function buildWave5ControlledSynthesis({ chart, palaces = [], byFn = {}, formationLinkage = null, evidenceIndex = [], active = null, releasedFormations = [] } = {}) {
    const menhThanCuc = buildMenhThanCuc(chart, byFn);
    const phucTaiQuan = buildPhucTaiQuanLinkage(byFn);
    const tamPhuongTuChinh = buildTamPhuongTuChinhLinkage(byFn, 'menh');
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
    const d4ContractBoundary = buildD4ContractBoundary(active);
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
    const known = Array.isArray(active);
    const has = (k) => Boolean(known && active.includes(k));
    const vcdPalaces = palaces.filter((p) => p.structure?.voChinhDieu).map((p) => p.functionId);
    const gapPalaces = palaces.filter((p) => !p.evidence.length).map((p) => p.functionId);
    return {
        labelVi: SECTION_LABELS_VI.limitations,
        fourLayerGates: {
            layer1MajorStarContextual: {
                servedPalaceCount: 12 - gapPalaces.length,
                gapPalaceIds: gapPalaces,
                voChinhDieuPalaceIds: vcdPalaces,
                d5BorrowingStatus: 'UNRESOLVED_D5',
            },
            layer2SupportingStarContextual: {
                servedUnitCount: palaces.reduce((n, p) => n + p.groups.supporting.length, 0),
                generalKnowledgeOnlyMode: 'COLLAPSED_OPTIONAL_NEVER_SUBSTITUTED',
            },
            layer3FormationAuthority: {
                contract: 'D2-FORMATION-AUTHORITY/v1',
                evaluatedStatus: formationLinkage?.status ?? 'NOT_EVALUABLE',
                d2StructActive: has('MDC-D2/1#D2-STRUCT'),
                d2DigestActive: has('MDC-D2/1#D2-DIGEST'),
                d2UnitActive: has('MDC-D2/1#D2-UNIT'),
                proseEligibility: 'WITHHELD',
            },
            layer4SynthesisAndTemporal: {
                d4Contract: 'D4-SYNTHESIS-METHOD/v1',
                d4Active: has('MDC-D4/1#D4-A'),
                d7Contract: 'MDC-D7/1',
                d7Ln1Active: has('MDC-D7/1#D7-LN1'),
                entailmentContractStatus: 'NOT_ADOPTED',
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

