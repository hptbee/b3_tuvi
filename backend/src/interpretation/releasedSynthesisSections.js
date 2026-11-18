// Sections of the private released-unit synthesis (increment 2). Contract: docs/engineering/M6_RELEASED_SYNTHESIS.md.
// Pure reference builders over the evidence releasedSynthesis.js already collected from the runtime-authorized loader:
// they add no unit, no reading and no conclusion. Labels are fixed Vietnamese headings, never generated text.
import { fileURLToPath } from 'node:url';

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

const attributionOf = (e) => ({
    evidenceId: e.evidenceId, unitId: e.unitId ?? null, contentDigest: e.contentDigest ?? null, starId: e.starId ?? null,
    attributionVi: typeof e.content?.attributionVi === 'string' ? e.content.attributionVi : null,
    sourceDisclosureVi: typeof e.content?.sourceDisclosureVi === 'string' ? e.content.sourceDisclosureVi : null,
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
        evidenceId: e.evidenceId, unitId: e.unitId, contentDigest: e.contentDigest, homeFunctionId: p.functionId,
        starId: e.starId ?? null, hostCategory: e.hostCategory ?? null, sourcePolarity: e.sourcePolarity ?? 'UNKNOWN',
        servedUnder: Array.isArray(e.servedUnder) ? [...e.servedUnder] : null, unitFamily: unitFamilyOf(e.unitId),
        attributionVi: typeof e.content?.attributionVi === 'string' ? e.content.attributionVi : null,
        sourceDisclosureVi: typeof e.content?.sourceDisclosureVi === 'string' ? e.content.sourceDisclosureVi : null,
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

const evidenceIdsOf = (byFn, fn) => (byFn[fn]?.evidence ?? []).map((e) => e.evidenceId);
const slot = (byFn, fn, extra = {}) => {
    const evidenceIds = evidenceIdsOf(byFn, fn);
    return { functionId: fn, evidenceIds, hasReleasedReading: evidenceIds.length > 0, ...(evidenceIds.length ? {} : { gapTextVi: GAP_TEXT_VI }), ...extra };
};

/** Mệnh–Thân–Cục: calculated facts and references to released units of the Mệnh and Thân host palaces only. */
export function buildMenhThanCuc(chart, byFn) {
    const menh = chart.palaces.find((p) => p.isMenh), than = chart.palaces.find((p) => p.isThan);
    return {
        labelVi: SECTION_LABELS_VI.menhThanCuc,
        menh: slot(byFn, 'menh', { branchName: menh?.branchName ?? null }),
        than: than ? slot(byFn, than.functionId, { branchName: than.branchName, overlay: true, coLocatedWithMenh: Boolean(than.isMenh),
            thanCuFunctionId: than.functionId }) : { functionId: null, evidenceIds: [], hasReleasedReading: false, gapTextVi: GAP_TEXT_VI, overlay: true },
        cuc: {
            cuc: chart.cuc ? { name: chart.cuc.name ?? null, number: chart.cuc.number ?? null } : null,
            banMenh: chart.banMenh ?? null, menhCucRelation: chart.cucKhacMenh ?? null,
            factStatus: 'CALCULATED', evidenceIds: [], hasReleasedReading: false, gapTextVi: GAP_TEXT_VI,
            interpretation: null, interpretiveStatus: 'NO_RELEASED_UNIT',
        },
        // Thân cư, Mệnh–Cục and Chủ Mệnh/Chủ Thân have no released unit: facts only, never a reading.
        chuMenh: chart.chuMenh ?? null, chuThan: chart.chuThan ?? null,
        causalRelation: 'NOT_ASSERTED', interpretation: null,
    };
}

/** Phúc–Tài–Quan: released-unit references per palace and computed geometry only. */
export function buildPhucTaiQuanLinkage(byFn) {
    const rel = (fn) => byFn[fn]?.structure?.relations ?? null;
    const menhTamHop = rel('menh')?.tamHop ?? [];
    return {
        labelVi: SECTION_LABELS_VI.phucTaiQuan,
        palaces: ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'].map((fn) => slot(byFn, fn)),
        geometry: {
            taiQuanInMenhTamHop: ['tai_bach', 'quan_loc'].every((fn) => menhTamHop.includes(fn)),
            phucDucOpposite: rel('phuc_duc')?.xungChieu ?? null,
            phucDucTamHop: rel('phuc_duc')?.tamHop ?? [],
            relation: 'GEOMETRY_ONLY',
        },
        causalRelation: 'NOT_ASSERTED', interpretation: null,
    };
}

// ---- formationsV3 structural linkage ------------------------------------------------------------------------------
const LIVE = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'CONTESTED']);
const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
let cached = null;
/** Default evaluator: the registered formationsV3 V1 definitions on an engine-cast chart. Loaded lazily and once. */
export async function defaultFormationEvaluator() {
    if (cached) return cached;
    const [{ prepareFormationChart }, { loadFormationSources }, { evaluateFormationBatch, FORMATION_DEFINITIONS_V1 }] = await Promise.all([
        import('../knowledge/semantics/formationsV3/chartFacts.js'),
        import('../knowledge/semantics/formationsV3/sources.js'),
        import('../knowledge/semantics/formationsV3/evaluate.js'),
    ]);
    let sources = null;
    cached = (chart) => {
        if (!sources) sources = loadFormationSources(REPO_ROOT);
        const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
        if (!prepared.valid) return { status: 'NOT_EVALUABLE', reasonCodes: [prepared.errors?.[0]?.code ?? 'UNPREPARED_CHART'], results: [] };
        const batch = evaluateFormationBatch(FORMATION_DEFINITIONS_V1.map((d) => d.definitionId), prepared.handle, { sources });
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
    return cached;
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
    const palaceLinks = Object.fromEntries(chart.palaces.map((p) => [p.functionId, items.filter((f) => LIVE.has(f.status) && f.anchors.includes(p.functionId))
        .map((f) => ({ definitionId: f.definitionId, usage: f.usage, status: f.status, anchorMatched: f.matchedAnchors.includes(p.functionId), interpretationAllowed: false }))]));
    const keys = Array.isArray(active) ? new Set(active) : null;
    const d2Status = (key) => (!keys ? 'UNKNOWN_NO_CAPABILITY' : keys.has(key) ? 'ACTIVE' : 'NOT_ADOPTED');
    return {
        labelVi: SECTION_LABELS_VI.formationLinkage, status: raw.status, reasonCodes: [...(raw.reasonCodes ?? [])],
        scope: 'REGISTERED_V1_DEFINITIONS_NATAL', items, palaceLinks,
        d2Authority: {
            contract: 'D2-FORMATION-AUTHORITY/v1',
            decisions: {
                struct: { decision: 'MDC-D2/1#D2-STRUCT', status: d2Status('MDC-D2/1#D2-STRUCT') },
                digest: { decision: 'MDC-D2/1#D2-DIGEST', status: d2Status('MDC-D2/1#D2-DIGEST') },
                unit: { decision: 'MDC-D2/1#D2-UNIT', status: d2Status('MDC-D2/1#D2-UNIT') },
            },
            proseEligibility: 'WITHHELD',
        },
        interpretationAllowed: false, interpretation: null,
    };
}

/**
 * Tam phương tứ chính linkage for one focal function palace (default: Mệnh).
 * Pure reference and geometry view: cites evidenceIds of bản cung, xung chiếu and tam hợp palaces without
 * combining, weighting or asserting causation (D4-R5, D4-R6).
 */
export function buildTamPhuongTuChinhLinkage(byFn, functionId = 'menh') {
    const focal = byFn[functionId];
    const rel = focal?.structure?.relations ?? null;
    const xungChieuFn = rel?.xungChieu ?? null;
    const tamHopFns = (rel?.tamHop ?? []).filter(Boolean);
    const tamPhuongFns = (rel?.tamPhuongTuChinh ?? []).filter(Boolean);
    const readingOrderHint = functionId === 'tu_tuc'
        ? { sourceRef: 'J2:601-603', sequence: ['tu_tuc', ...(xungChieuFn ? [xungChieuFn] : []), ...tamHopFns], role: 'PRESENTATION_ORDER_METADATA_ONLY' }
        : functionId === 'tat_ach'
            ? { sourceRef: 'J2:664', sequence: ['menh', 'tat_ach'], role: 'PRESENTATION_ORDER_METADATA_ONLY' }
            : null;
    return {
        labelVi: SECTION_LABELS_VI.tamPhuongTuChinh,
        focalFunctionId: functionId,
        banCung: slot(byFn, functionId),
        xungChieu: xungChieuFn ? slot(byFn, xungChieuFn, { relationRole: 'XUNG_CHIEU' }) : null,
        tamHop: tamHopFns.map((fn) => slot(byFn, fn, { relationRole: 'TAM_HOP' })),
        tamPhuongTuChinhPalaces: [functionId, ...tamPhuongFns],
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
