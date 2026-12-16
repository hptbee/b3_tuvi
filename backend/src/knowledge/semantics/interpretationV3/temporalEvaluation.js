// Private temporal evaluation (M7 workstream F). It composes the existing calculation layers for one natal chart and one
// dated view into structured evidence. It adds no calendar, age or placement formula, adopts no D-7 profile and writes
// no prose. Only the authenticated private preview worker consumes it (preview/temporalEvaluation.js); no public caller.
// Contract: docs/engineering/INTERPRETATION_M7_TEMPORAL_EVALUATION.md.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { snapshotData } from '../plainSnapshot.js';
import { castLocalChart, chartDigest } from './preview/evaluate.js';
import { prepareTemporalNatal, buildTemporalContext, buildProposedAnnualMa, temporalPreviewProfiles } from './temporalContext.js';
import { buildTemporalClauseReadiness } from './temporalClauseReadiness.js';
import { createFortuneTimeContext } from '../../../time/timeContext.js';
import { MODERN_MAJOR_MUTAGEN_PROFILE } from '../../modernMajorMutagenBinding.js';
import { DIA_CHI } from '../../../engine/constants.js';
import { branchIndexRelations } from '../../../engine/palaceRelation.js';
import { prepareFormationChart } from '../formationsV3/chartFacts.js';
import { loadFormationSources } from '../formationsV3/sources.js';
import { evaluateFormationBatch, FORMATION_DEFINITIONS_V1 } from '../formationsV3/evaluate.js';
import { d7ConventionAdoption } from '../domainContracts/d7Temporal.js';
import tuHoaTables from '../profiles/tu-hoa-school-tables.v1.json' with { type: 'json' };

export const TEMPORAL_EVALUATION_VERSION = 'b3.temporal-evaluation/1';
export const TEMPORAL_EVALUATION_REQUEST_VERSION = 'b3.temporal-evaluation-request/1';
const ROOT = fileURLToPath(new URL('../../../../../', import.meta.url));
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const natals = new WeakMap();
const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const canonical = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const hash = x => createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const exact = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).sort().join() === [...keys].sort().join();
const keysWithin = (v, allowed) => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(k => allowed.includes(k));
const uniq = xs => [...new Set(xs)].sort();
const HOA_SLOTS = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];
const HOA_NAMES = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
const LIVE_FORMATION = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'CONTESTED']);

// ---------------------------------------------------------------------------------------------------------------
// Declarative convention register. `adoption` is the only switch that can make a layer RESOLVED, and it changes only
// through a reviewed code change citing an owner decision record. Nothing here is read from a request or environment.
//   OWNER_ADOPTED       owner decision record exists for this exact convention
//   ENGINE_CONVENTION   engine behaviour pinned by tests; alternatives listed, not a verified classical rule
//   PROVISIONAL_OPT_IN  internal opt-in helper under an editorial ruling; never a default
//   NOT_ADOPTED         implemented calculation, profile choice open (D-7)
//   PROPOSED            research proposal, contract not adopted
//   BLOCKED             no source-backed rule; nothing is calculated
// ---------------------------------------------------------------------------------------------------------------
export const TEMPORAL_CONVENTIONS = freeze([
    // OD-CAL-02 adopts the Vietnamese lunisolar calendar on UTC+7; OD-CAL-01 fixes the supported range.
    { id: 'CALENDAR_B3_VIETNAMESE_UTC7_V1', adoption: 'OWNER_ADOPTED', decisionRefs: ['docs/planning/OD_CALENDAR_V4_DECISION_RECORD.md#OD-CAL-02', 'docs/planning/OD_CALENDAR_V4_DECISION_RECORD.md#OD-CAL-01'], scope: 'civil date to lunar date, 1960-01-01..2199-12-31' },
    { id: 'TIMEZONE_ASIA_HO_CHI_MINH', adoption: 'OWNER_ADOPTED', decisionRefs: ['docs/planning/OD_CALENDAR_V4_DECISION_RECORD.md#OD-CAL-02'], scope: 'UTC+7 product convention' },
    { id: 'YEAR_BOUNDARY_TET', adoption: 'ENGINE_CONVENTION', decisionRefs: ['docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md#3-year-boundary-tết-vs-lập-xuân', 'E-A9-03'], alternatives: ['LAP_XUAN'] },
    { id: 'AGE_CALLER_SUPPLIED_NOMINAL', adoption: 'ENGINE_CONVENTION', decisionRefs: ['docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md#4-nominal-age-tuổi-mụ'] },
    { id: 'AGE_LUNAR_YEAR_DIFFERENCE_PLUS_ONE', adoption: 'PROVISIONAL_OPT_IN', decisionRefs: ['A9-06', 'E-A9-04'], alternatives: ['WESTERN_BIRTHDAY_AGE', 'LUNAR_BIRTHDAY_AGE'] },
    { id: 'NATAL_LEAP_MONTH_DAY15_SPLIT', adoption: 'ENGINE_CONVENTION', decisionRefs: ['docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md#1-leap-month-tháng-nhuận-day-15-split', 'A9-04'] },
    { id: 'LEAP_MONTH_FORTUNE', adoption: 'BLOCKED', decisionRefs: ['A9-04', 'A9-05'] },
    { id: 'DAI_VAN_CLASSICAL_QUANSHU', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'docs/engineering/time/CLASSICAL_DAI_HAN_V1.md', 'HW-06', 'HW3-C-01'], school: 'Toàn Thư (Minh/Thanh), DV-1 adjacent palace, startAge = Cục in 9 W1 q.6 charts (HW-06/HW3-C-01 pending)' },
    { id: 'DAI_VAN_MODERN_IZTRO', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'docs/tuvi/MODERN_MAJOR_PROFILE.md'], school: 'iztro software convention' },
    { id: 'TIEU_VAN_MODERN_IZTRO', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'docs/tuvi/MODERN_MINOR_PROFILE.md'], school: 'iztro software convention' },
    { id: 'TIEU_VAN_CLASSICAL', adoption: 'BLOCKED', decisionRefs: ['U-12', 'docs/engineering/TIME_ANALYSIS_STATUS.md#8-update-temporal-structure-v1-branch-claudetemporal-structure-from-760c76b'] },
    { id: 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'MDC-D7/1#D7-LN1', 'E-A9-04', 'P7-T01', 'docs/planning/OD_P7_T01_SCOPE_DECISION.md'], school: 'Toàn Thư (Minh/Thanh); Trung Châu variant not applied' },
    { id: 'LUU_NIEN_GENERIC_PALACE', adoption: 'BLOCKED', decisionRefs: ['HW3-C-12', 'A9-03', 'D-7'] },
    { id: 'DAI_VAN_TU_HOA_MODERN_IZTRO', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'MDC-D3/1#L-10', 'docs/tuvi/INTERPRETATION_TEMPORAL_CONTEXT_V1.md'], school: 'iztro software convention; classical profile defines no decade stem (MODERN_PRACTICE_ONLY)' },
    { id: 'ANNUAL_TU_HOA', adoption: 'BLOCKED', decisionRefs: ['TC-45', 'U-01', 'MDC-D3/1#L-10'], school: 'Tứ Hóa is keyed to the birth-year stem in the witnesses; no witness gives a year-stem rule' },
    { id: 'ANNUAL_THIEN_MA_T1', adoption: 'PROPOSED', decisionRefs: ['P7-T05', 'D-7', 'docs/engineering/ANNUAL_MA_PRIVATE_FOUNDATION.md'], school: 'Tân Biên working edition' },
    // Lưu tinh sit under D-7 (CURRENT_STATUS F-12). The forward direction is an engineering convention chosen because
    // reviewers disagreed (TIME_ANALYSIS_STATUS §3.9, juan2-annual-star-review.json), so the placement is a candidate only.
    { id: 'ANNUAL_THIEN_DUC_NGUYET_DUC', adoption: 'NOT_ADOPTED', decisionRefs: ['D-7', 'docs/planning/CURRENT_STATUS.md#F-12', 'docs/engineering/TIME_ANALYSIS_STATUS.md#39-thiên-đức--nguyệt-đức-row-9'],
        school: 'Toàn Thư quyển 2; direction fixed by an engineering convention after reviewer disagreement', scope: 'branch placement only; interpretation blocked' },
    { id: 'LUU_TINH_LOC_KINH_DA', adoption: 'BLOCKED', decisionRefs: ['U-08'] },
    { id: 'LUU_TINH_TANG_MON_GROUP', adoption: 'BLOCKED', decisionRefs: ['U-07', 'HW3-C-04'] },
    { id: 'NGUYET_HAN', adoption: 'BLOCKED', decisionRefs: ['E-A9-04', 'U-06'] },
]);
const conventionOf = id => TEMPORAL_CONVENTIONS.find(c => c.id === id);
const PROFILE_CONVENTION = freeze({ 'P7-C-CLASSICAL': 'DAI_VAN_CLASSICAL_QUANSHU', 'P7-C-IZTRO': 'DAI_VAN_MODERN_IZTRO',
    'P7-C-MINOR-IZTRO': 'TIEU_VAN_MODERN_IZTRO', 'P7-C-TAISUI': 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH' });
// Layers. Vietnamese names are the user's terms; periodKind is the existing calculation vocabulary.
export const TEMPORAL_LAYERS = freeze([
    { layerId: 'DAI_VAN', nameVi: 'Đại Vận (Đại hạn)', periodKind: 'dai_han', implemented: true },
    { layerId: 'TIEU_VAN', nameVi: 'Tiểu Vận (Tiểu hạn)', periodKind: 'tieu_han', implemented: true, blockedAlternatives: ['TIEU_VAN_CLASSICAL'] },
    { layerId: 'LUU_THAI_TUE', nameVi: 'Lưu Thái Tuế', periodKind: 'luu_thai_tue', implemented: true },
    { layerId: 'LUU_NIEN', nameVi: 'Lưu Niên', periodKind: 'luu_nien', implemented: false, convention: 'LUU_NIEN_GENERIC_PALACE',
        reasonCodes: ['GENERIC_LUU_NIEN_NOT_IMPLEMENTED', 'LUU_NIEN_MENH_ROTATION_NOT_APPLIED', 'VIEWING_YEAR_MEANING_OPEN', 'LUU_THAI_TUE_POINTER_IS_NOT_GENERIC_LUU_NIEN'] },
]);

// ---------------------------------------------------------------------------------------------------------------
// Trusted natal preparation: the existing temporal natal capability plus a second recast for overlay facts.
// ---------------------------------------------------------------------------------------------------------------
let formationSources = null;
function sources() {
    if (!formationSources) formationSources = loadFormationSources(ROOT);
    return formationSources;
}
function natalFormations(chart) {
    try {
        const prepared = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
        if (!prepared.valid) return { status: 'NOT_EVALUABLE', reasonCodes: [prepared.errors[0]?.code ?? 'UNPREPARED_CHART'], results: [] };
        const ids = FORMATION_DEFINITIONS_V1.map(d => d.definitionId);
        const batch = evaluateFormationBatch(ids, prepared.handle, { sources: sources() });
        if (!batch.valid) return { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_BATCH_INVALID'], results: [] };
        const results = batch.results.map(r => {
            const def = FORMATION_DEFINITIONS_V1.find(d => d.definitionId === r.definitionId);
            return { definitionId: r.definitionId, formationId: r.formationId, name: def?.name ?? null, usage: r.usage, status: r.status,
                anchors: [...(def?.anchors ?? [])], matchedAnchors: [...r.matchedAnchors], reasonCodes: [...r.reasonCodes] };
        });
        return { status: 'EVALUATED', reasonCodes: [], results };
    } catch { return { status: 'NOT_EVALUABLE', reasonCodes: ['FORMATION_SOURCES_UNAVAILABLE'], results: [] }; }
}

/** Same committed input as prepareTemporalNatal: { input, chartDigest, profile }. Returns an opaque capability. */
export function prepareTemporalEvaluationNatal(raw) {
    const snap = snapshotData(raw, { nodes: 128, depth: 5, keys: 12, string: 256 });
    if (!snap.ok) return freeze({ valid: false, handle: null, reasonCodes: ['INVALID_COMMITTED_CHART'] });
    const temporal = prepareTemporalNatal(snap.value);
    if (!temporal.valid) return freeze({ valid: false, handle: null, reasonCodes: [...temporal.reasonCodes] });
    try {
        const chart = castLocalChart(snap.value.input).normalizedChart;
        if (chartDigest(chart) !== snap.value.chartDigest) return freeze({ valid: false, handle: null, reasonCodes: ['STALE_OR_MISMATCHED_NATAL_CHART'] });
        const frozen = freeze(structuredClone(chart));
        const handle = Object.freeze({ kind: 'temporal-evaluation-natal-capability/1' });
        natals.set(handle, { temporal: temporal.handle, chart: frozen, revision: snap.value.chartDigest, formations: freeze(natalFormations(frozen)) });
        return freeze({ valid: true, handle, reasonCodes: [] });
    } catch { return freeze({ valid: false, handle: null, reasonCodes: ['INVALID_COMMITTED_CHART'] }); }
}

// ---------------------------------------------------------------------------------------------------------------
// Request: a dated view is required; a bare civil year cannot fix the lunar year near Tết and is not accepted.
// ---------------------------------------------------------------------------------------------------------------
function requestOf(raw) {
    const snap = snapshotData(raw, { nodes: 64, depth: 4, keys: 8, string: 128 });
    const r = snap.ok ? snap.value : null;
    const ok = r && keysWithin(r, ['schemaVersion', 'view', 'conventions', 'nominalAge']) && r.schemaVersion === TEMPORAL_EVALUATION_REQUEST_VERSION
        && exact(r.view, ['date', 'timezone']) && exact(r.view.date, ['day', 'month', 'year'])
        && [r.view.date.day, r.view.date.month, r.view.date.year].every(Number.isInteger) && typeof r.view.timezone === 'string' && r.view.timezone.length <= 64
        && keysWithin(r.conventions, ['yearBoundary', 'ageConvention', 'leapMonth']) && typeof r.conventions.yearBoundary === 'string'
        && typeof r.conventions.ageConvention === 'string' && Object.values(r.conventions).every(v => typeof v === 'string' && v.length <= 128)
        && (r.nominalAge === undefined || (Number.isInteger(r.nominalAge) && r.nominalAge >= 1 && r.nominalAge <= 125));
    if (!ok) throw Error('INVALID_TEMPORAL_EVALUATION_REQUEST');
    return r;
}
const contextRequest = (profile, r) => ({ schemaVersion: 'b3.temporal-context-request/1', periodKind: profile.periodKind,
    calculationProfileId: profile.calculationProfileId, sourceProfileId: profile.sourceProfileId,
    view: { date: { ...r.view.date }, timezone: r.view.timezone, ...(profile.periodKind !== 'luu_thai_tue' && r.nominalAge !== undefined ? { nominalAge: r.nominalAge } : {}) },
    conventions: profile.periodKind === 'luu_thai_tue'
        ? { yearBoundary: r.conventions.yearBoundary, ...(r.conventions.leapMonth === undefined ? {} : { leapMonth: r.conventions.leapMonth }) }
        : { ...r.conventions } });
const annualRequest = r => ({ schemaVersion: 'b3.temporal-context-request/1', periodKind: 'annual_star',
    sourceProfileId: 'tan-bien-annual-ma-working-edition-v1', calculationProfileId: 'P7-C-T1-ANNUAL',
    view: { date: { ...r.view.date }, timezone: r.view.timezone }, conventions: { yearBoundary: r.conventions.yearBoundary } });

// ---------------------------------------------------------------------------------------------------------------
// Layers
// ---------------------------------------------------------------------------------------------------------------
function candidateOf(context, authority = null) {
    const conventionId = PROFILE_CONVENTION[context.sourceProfileId] ?? null;
    const staticAdoption = conventionOf(conventionId)?.adoption ?? 'NOT_ADOPTED';
    return { contextId: context.contextId, periodId: context.periodIdentity.id, sourceProfileId: context.sourceProfileId,
        calculationProfileId: context.calculationProfileId, originLayer: context.originLayer, conventionId,
        profileAdoption: d7ConventionAdoption(conventionId, staticAdoption, authority),
        calculationStatus: context.calculationStatus, evidenceStatus: context.evidenceStatus, availability: context.availability,
        reasonCodes: [...context.reasonCodes], nominalAge: context.periodIdentity.nominalAge,
        physicalBranch: context.physicalBranch ? { ...context.physicalBranch } : null,
        natalFunctionMapping: context.natalFunctionMapping ? { ...context.natalFunctionMapping } : null,
        sourceEvidenceVerified: context.provenance.sourceEvidenceVerified, limitations: [...context.limitations] };
}
function resolveLayer(layer, candidates) {
    if (!layer.implemented) return { layerId: layer.layerId, nameVi: layer.nameVi, periodKind: layer.periodKind, resolution: 'UNRESOLVED',
        conventionId: layer.convention, reasonCodes: [...layer.reasonCodes, 'D7_OPEN'], candidates: [], agreement: 'NOT_APPLICABLE' };
    const placed = candidates.filter(c => c.calculationStatus === 'SUPPORTED' && c.physicalBranch);
    const branches = uniq(placed.map(c => c.physicalBranch.index));
    const adopted = placed.filter(c => c.profileAdoption === 'OWNER_ADOPTED');
    const adoptedBranches = uniq(adopted.map(c => c.physicalBranch.index));
    const resolution = adopted.length > 0 && adoptedBranches.length === 1 ? 'RESOLVED' : placed.length ? 'UNRESOLVED' : 'NOT_EVALUABLE';
    const reasonCodes = uniq([
        ...(placed.length && !adopted.length ? ['PROFILE_NOT_ADOPTED', 'D7_OPEN'] : []),
        ...(adoptedBranches.length > 1 ? ['ADOPTED_PROFILES_DISAGREE'] : []),
        ...(!placed.length ? ['NO_SUPPORTED_CALCULATION', ...candidates.flatMap(c => c.reasonCodes)] : []),
        ...(layer.blockedAlternatives ?? []).map(id => `${id}_${conventionOf(id).adoption}`),
    ]);
    return { layerId: layer.layerId, nameVi: layer.nameVi, periodKind: layer.periodKind, resolution, reasonCodes,
        resolvedBranch: resolution === 'RESOLVED' ? adoptedBranches[0] : null, candidates,
        agreement: placed.length < 2 ? (placed.length ? 'SINGLE_PROFILE' : 'NONE_PLACED') : branches.length === 1 ? 'SAME_BRANCH_IDENTITIES_SEPARATE' : 'PROFILES_DISAGREE' };
}

// ---------------------------------------------------------------------------------------------------------------
// Transformations (Tứ Hóa). Research school tables are compared for attribution only; no table is chosen.
// ---------------------------------------------------------------------------------------------------------------
function tableVariance(stem) {
    if (!tuHoaTables.stems.includes(stem)) return null;
    const rows = tuHoaTables.tables.map(t => ({ tableId: t.tableId, row: t.rows[stem] }));
    const disagreements = HOA_SLOTS.map((slot, i) => ({ slot, readings: rows.map(r => ({ tableId: r.tableId, starId: r.row?.[i] ?? null })) }))
        .filter(d => new Set(d.readings.map(x => x.starId)).size > 1);
    return { stem, tableIds: rows.map(r => r.tableId), matrixRef: tuHoaTables.matrixRef.file, disagreements };
}
function decadeTransformation(natal, r, modernDaiVan) {
    const conv = conventionOf('DAI_VAN_TU_HOA_MODERN_IZTRO');
    const base = { transformationId: 'DAI_VAN_TU_HOA', conventionId: conv.id, profileAdoption: conv.adoption, school: conv.school,
        classical: { sourceProfileId: 'P7-C-CLASSICAL', status: 'NOT_DEFINED_BY_PROFILE', reasonCodes: ['CLASSICAL_PROFILE_DEFINES_NO_DECADE_STEM', 'MODERN_PRACTICE_ONLY'] } };
    let cap = null;
    try {
        const time = createFortuneTimeContext(natal.chart, { view: { date: { ...r.view.date }, timezone: r.view.timezone, ...(r.nominalAge === undefined ? {} : { nominalAge: r.nominalAge }) },
            conventions: { ...r.conventions }, gender: natal.chart.input.gender,
            majorPeriod: { profile: MODERN_MAJOR_MUTAGEN_PROFILE, ...(r.nominalAge === undefined ? {} : { nominalAge: r.nominalAge }) } });
        cap = time.capabilities.dai_han_modern;
    } catch { cap = null; }
    const placed = cap?.status === 'SUPPORTED' && cap.branch && cap.heavenlyStem && cap.mutagens.length === 4;
    // Fail closed if the mutagen-profile branch differs from the admitted modern Đại Vận context for the same inputs.
    const consistent = placed && modernDaiVan?.physicalBranch && DIA_CHI.indexOf(cap.branch) - 1 === modernDaiVan.physicalBranch.index;
    // Every mutagen must land on an existing natal palace; a missing palace fails closed instead of throwing.
    const palaces = placed ? cap.mutagens.map(m => natal.chart.palaces.find(p => p.id === m.palaceId) ?? null) : [];
    const mapped = placed && palaces.every(p => p && Number.isInteger(p.branchId) && p.branchId >= 1 && p.branchId <= 12);
    if (!placed || !consistent || !mapped) return { ...base, resolution: 'NOT_EVALUABLE', calculationStatus: cap?.status ?? 'NOT_EVALUABLE',
        reasonCodes: uniq([...(cap?.reason ? [cap.reason] : []), ...(placed && !consistent ? ['DECADE_BRANCH_INCONSISTENT_WITH_MODERN_CONTEXT'] : []),
            ...(placed && consistent && !mapped ? ['DECADE_MUTAGEN_PALACE_UNMAPPED'] : []), 'D7_OPEN']),
        heavenlyStem: null, mutagens: [], tableVariance: null };
    return { ...base, resolution: 'UNRESOLVED', calculationStatus: 'SUPPORTED',
        reasonCodes: ['DECADE_TU_HOA_NOT_ADMITTED_BY_TEMPORAL_CONTEXT_V1', 'PROFILE_NOT_ADOPTED', 'D7_OPEN'],
        decadeBranchIndex: modernDaiVan.physicalBranch.index, heavenlyStem: cap.heavenlyStem,
        mutagens: cap.mutagens.map((m, i) => ({ mutagenId: m.mutagenId, sourceStarId: m.sourceStarId, palaceId: m.palaceId, functionId: m.functionId,
            branchIndex: palaces[i].branchId - 1, scope: 'NATAL_PHYSICAL_PALACE_ASSOCIATION' })),
        tableVariance: tableVariance(cap.heavenlyStem) };
}
function annualTransformation(yearStem) {
    const conv = conventionOf('ANNUAL_TU_HOA');
    return { transformationId: 'ANNUAL_TU_HOA', conventionId: conv.id, profileAdoption: conv.adoption, school: conv.school, resolution: 'UNRESOLVED',
        reasonCodes: ['ANNUAL_STEM_TU_HOA_NOT_SOURCE_BACKED', 'TU_HOA_KEYED_TO_BIRTH_YEAR_STEM', 'NO_WITNESS_GIVES_YEAR_STEM_RULE', 'TU_HOA_HAN_NO_APPROVED_FORMULA'],
        viewingYearStem: yearStem ?? null, mutagens: [], tableVariance: yearStem ? tableVariance(yearStem) : null };
}

// ---------------------------------------------------------------------------------------------------------------
// Annual stars (lưu tinh)
// ---------------------------------------------------------------------------------------------------------------
function annualStars(natal, r) {
    const out = [];
    let ma = null;
    try { ma = buildProposedAnnualMa(natal.temporal, annualRequest(r)); } catch { ma = null; }
    const maConv = conventionOf('ANNUAL_THIEN_MA_T1');
    out.push({ annualStarId: 'thien_ma', conventionId: maConv.id, profileAdoption: maConv.adoption, school: maConv.school,
        resolution: ma?.instance ? 'UNRESOLVED' : 'NOT_EVALUABLE', calculationReadiness: ma?.calculationReadiness ?? 'BLOCKED',
        contractReadiness: ma?.contractReadiness ?? 'PROPOSED_NOT_ADOPTED', reasonCodes: [...(ma?.reasonCodes ?? ['ANNUAL_MA_PROPOSAL_UNAVAILABLE'])],
        branchIndex: ma?.instance?.physicalBranch ?? null, natalFunctionId: ma?.instance?.functionId ?? null, contextId: ma?.contextId ?? null });
    let time = null;
    try { time = createFortuneTimeContext(natal.chart, { view: { date: { ...r.view.date }, timezone: r.view.timezone }, conventions: { yearBoundary: r.conventions.yearBoundary } }); } catch { time = null; }
    const dConv = conventionOf('ANNUAL_THIEN_DUC_NGUYET_DUC');
    for (const id of ['thien_duc', 'nguyet_duc']) {
        const cap = time?.capabilities?.[id];
        // A branch outside the 12 earthly branches (indexOf -1 would give branchIndex -2) is not a placement: fail closed.
        const branchNumber = cap?.branch ? DIA_CHI.indexOf(cap.branch) : -1;
        const placed = cap?.status === 'SUPPORTED' && branchNumber >= 1 && branchNumber <= 12;
        out.push({ annualStarId: id, conventionId: dConv.id, profileAdoption: dConv.adoption, school: dConv.school,
            resolution: placed ? 'UNRESOLVED' : 'NOT_EVALUABLE', calculationReadiness: placed ? 'READY' : 'BLOCKED', contractReadiness: 'NONE',
            reasonCodes: uniq([...(cap?.reason ? [cap.reason] : []), 'INTERPRETATION_BLOCKED_BRANCH_PLACEMENT_ONLY', 'PROFILE_NOT_ADOPTED', 'D7_OPEN', 'DIRECTION_REVIEWER_DISAGREEMENT']),
            branchIndex: placed ? branchNumber - 1 : null, natalFunctionId: placed ? cap.functionId : null, contextId: null });
    }
    for (const [annualStarId, conventionId] of [['luu_loc_kinh_da', 'LUU_TINH_LOC_KINH_DA'], ['tang_mon_group', 'LUU_TINH_TANG_MON_GROUP']]) {
        out.push({ annualStarId, conventionId, profileAdoption: 'BLOCKED', school: null, resolution: 'UNRESOLVED', calculationReadiness: 'BLOCKED', contractReadiness: 'NONE',
            reasonCodes: ['NO_SOURCE_BACKED_PLACEMENT_RULE'], branchIndex: null, natalFunctionId: null, contextId: null });
    }
    return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Natal-to-period overlays: the natal palace each pointer reaches ("occupies" the pointer target), its natal stars,
// natal Tứ Hóa and the natal formations anchored on its function palace. Geometry is listed separately and is never
// treated as occupancy ("governs is never occupies").
// ---------------------------------------------------------------------------------------------------------------
function natalPalaceFacts(natal, branchIndex) {
    const palace = natal.chart.palaces.find(p => p.branchId === branchIndex + 1);
    if (!palace) return null;
    const stars = palace.stars.filter(s => s.status === 'known' && s.starId && !HOA_NAMES.includes(s.canonicalName))
        .map(s => ({ starId: s.starId, category: s.category })).sort((a, b) => a.starId.localeCompare(b.starId));
    const mutagens = palace.stars.filter(s => HOA_NAMES.includes(s.canonicalName))
        .map(s => ({ mutagenId: HOA_SLOTS[HOA_NAMES.indexOf(s.canonicalName)], sourceStarId: s.association?.sourceStarId ?? null, origin: 'NATAL' }));
    const formations = natal.formations.results.filter(f => LIVE_FORMATION.has(f.status) && f.anchors.includes(palace.functionId))
        .map(f => ({ definitionId: f.definitionId, formationId: f.formationId, name: f.name, status: f.status, usage: f.usage,
            anchorMatched: f.matchedAnchors.includes(palace.functionId), reasonCodes: [...f.reasonCodes], interpretation: null }));
    const rel = branchIndexRelations(branchIndex + 1);
    return { palaceId: palace.id, natalFunctionId: palace.functionId, isMenh: palace.isMenh === true, isThan: palace.isThan === true,
        natalStars: stars, natalMutagens: mutagens, natalFormations: formations,
        geometry: { relation: 'GEOMETRY_ONLY_NOT_OCCUPANCY', oppositeBranchIndex: rel.xungChieu - 1, tamHopBranchIndexes: rel.tamHop.map(b => b - 1).sort((a, b) => a - b) } };
}
function overlays(natal, pointers) {
    const byBranch = new Map();
    for (const p of pointers) {
        if (!Number.isInteger(p.branchIndex)) continue;
        if (!byBranch.has(p.branchIndex)) byBranch.set(p.branchIndex, []);
        byBranch.get(p.branchIndex).push(p);
    }
    return [...byBranch.keys()].sort((a, b) => a - b).map(branchIndex => ({ branchIndex, branchName: DIA_CHI[branchIndex + 1],
        pointers: byBranch.get(branchIndex).map(p => ({ ...p })).sort((a, b) => a.source.localeCompare(b.source) || String(a.ref).localeCompare(String(b.ref))),
        ...natalPalaceFacts(natal, branchIndex), interpretation: null }));
}

// ---------------------------------------------------------------------------------------------------------------
// Signals: overlaps and contradictions as structure. No polarity netting, scoring or ranking.
// ---------------------------------------------------------------------------------------------------------------
function signalsOf(layers, decade, annual, overlayList, contexts) {
    const signals = [];
    for (const layer of layers) {
        if (layer.agreement === 'PROFILES_DISAGREE') signals.push({ kind: 'PROFILE_DISAGREEMENT', layerId: layer.layerId, disposition: 'KEPT_VISIBLE_NO_SELECTION',
            candidates: layer.candidates.filter(c => c.physicalBranch).map(c => ({ sourceProfileId: c.sourceProfileId, branchIndex: c.physicalBranch.index })) });
        if (layer.agreement === 'SAME_BRANCH_IDENTITIES_SEPARATE') signals.push({ kind: 'PROFILE_POSITION_COINCIDENCE', layerId: layer.layerId, disposition: 'NO_ALIAS_IDENTITIES_STAY_SEPARATE',
            candidates: layer.candidates.filter(c => c.physicalBranch).map(c => ({ sourceProfileId: c.sourceProfileId, branchIndex: c.physicalBranch.index })) });
    }
    for (const o of overlayList) {
        const sourcesHere = uniq(o.pointers.map(p => p.source));
        // An overlap is only as resolved as its weakest pointer; UNRESOLVED provenance travels with the signal.
        const provenance = sourcesHere.map(source => {
            const own = o.pointers.filter(p => p.source === source);
            return { source, resolution: own.every(p => p.resolution === 'RESOLVED') ? 'RESOLVED' : 'UNRESOLVED', profileAdoption: uniq(own.map(p => p.profileAdoption)) };
        });
        const overlapResolution = provenance.every(p => p.resolution === 'RESOLVED') ? 'RESOLVED' : 'UNRESOLVED';
        if (sourcesHere.length > 1) signals.push({ kind: 'POINTER_OVERLAP', branchIndex: o.branchIndex, natalFunctionId: o.natalFunctionId ?? null, sources: sourcesHere,
            provenance, resolution: overlapResolution, disposition: overlapResolution === 'RESOLVED' ? 'STRUCTURAL_COINCIDENCE_NO_NETTING' : 'UNRESOLVED_CANDIDATE_COINCIDENCE_NO_NETTING' });
        const periodMutagens = o.pointers.filter(p => p.source === 'DAI_VAN_TU_HOA').map(p => p.ref);
        if (periodMutagens.length && o.natalMutagens?.length) {
            const kinds = uniq([...periodMutagens, ...o.natalMutagens.map(m => m.mutagenId)]);
            const periodSources = decade.mutagens.filter(m => m.branchIndex === o.branchIndex).map(m => m.sourceStarId);
            signals.push({ kind: 'MUTAGEN_STACKING', branchIndex: o.branchIndex, periodMutagens: uniq(periodMutagens), natalMutagens: uniq(o.natalMutagens.map(m => m.mutagenId)),
                mixedKinds: kinds.length > 1, sameSourceStarIds: uniq(o.natalMutagens.map(m => m.sourceStarId).filter(id => periodSources.includes(id))),
                resolution: o.pointers.filter(p => p.source === 'DAI_VAN_TU_HOA').every(p => p.resolution === 'RESOLVED') ? 'RESOLVED' : 'UNRESOLVED',
                disposition: 'STRUCTURAL_NO_POLARITY_NETTING' });
        }
    }
    for (const t of [decade, annual]) if (t.tableVariance?.disagreements.length)
        signals.push({ kind: 'TU_HOA_SCHOOL_TABLE_VARIANT', transformationId: t.transformationId, stem: t.tableVariance.stem,
            slots: t.tableVariance.disagreements.map(d => d.slot), disposition: 'KEPT_VISIBLE_NO_TABLE_CHOSEN' });
    const codes = uniq(contexts.flatMap(c => c.reasonCodes));
    const uncertain = codes.filter(code => /UNCERTAIN|OUTSIDE_PRODUCT_RANGE|CONFLICTING_NATAL_CALENDAR/.test(code));
    if (uncertain.length) signals.push({ kind: 'CALENDAR_UNCERTAINTY', reasonCodes: uncertain, disposition: 'AFFECTED_LAYERS_NOT_PLACED',
        affectedLayers: uniq(layers.filter(l => l.candidates.some(c => c.reasonCodes.some(code => uncertain.includes(code)))).map(l => l.layerId)) });
    const disclosed = codes.filter(code => !uncertain.includes(code) && /CALENDAR|CONVENTION|DELTA_T|B3_VIETNAMESE/.test(code));
    if (disclosed.length) signals.push({ kind: 'CALENDAR_CONVENTION_DISCLOSURE', reasonCodes: disclosed, disposition: 'DISCLOSED_POSITIONS_KEPT' });
    return signals;
}

// ---------------------------------------------------------------------------------------------------------------
// Prose: only released, source-grounded temporal clauses could ever supply text. None exists, and no temporal clause
// evaluator is authorized, so every target carries an explicit gap marker. Never an event date.
// ---------------------------------------------------------------------------------------------------------------
function releasedTemporalUnitIds() {
    try {
        const artifact = JSON.parse(readFileSync(new URL(V3_RELEASE_PATH, new URL('../../../../../', import.meta.url)), 'utf8'));
        return artifact.candidates.filter(c => c.publication === 'released' && typeof c.candidateId === 'string' && c.candidateId.startsWith('v3u-'))
            .map(c => Buffer.from(c.candidateId.slice(4), 'base64url').toString('utf8')).filter(id => id.startsWith('temporal:')).sort();
    } catch { return null; }
}
function clauseReadiness(natal, request, candidateId, authority = null) {
    const pointerAdoption = candidateId === 'P7-T01' && authority !== null
        ? d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', authority)
        : 'NOT_ADOPTED';
    const readinessOptions = pointerAdoption === 'OWNER_ADOPTED'
        ? { pointerAuthorityAdoption: 'OWNER_ADOPTED' }
        : null;
    try {
        const x = buildTemporalClauseReadiness(natal.temporal, request, candidateId, null, readinessOptions);
        return { candidateId, ...(x.pointerAuthorityAdoption === 'OWNER_ADOPTED' ? { pointerAuthorityAdoption: 'OWNER_ADOPTED' } : {}), contractReadiness: x.contractReadiness, calculationReadiness: x.calculationReadiness, predicateReadiness: x.predicateReadiness,
            executionReadiness: x.executionReadiness, publicationReadiness: x.publicationReadiness, reasons: [...x.reasons] };
    } catch { return { candidateId, contractReadiness: 'UNAVAILABLE', calculationReadiness: 'BLOCKED', predicateReadiness: 'BLOCKED',
        executionReadiness: 'DENIED', publicationReadiness: 'WITHHELD', reasons: ['TEMPORAL_CLAUSE_SOURCE_UNAVAILABLE'] }; }
}
function proseOf(natal, r, thaiTueRequest, authority = null) {
    const released = releasedTemporalUnitIds();
    const gapCode = released === null ? 'RELEASE_ARTIFACT_UNAVAILABLE' : released.length ? 'RELEASED_CLAUSE_EVALUATOR_NOT_AUTHORIZED' : 'NO_RELEASED_TEMPORAL_CLAUSE';
    const clauses = { LUU_THAI_TUE: [clauseReadiness(natal, thaiTueRequest, 'P7-T01', authority)], ANNUAL_STARS: [clauseReadiness(natal, annualRequest(r), 'P7-T05', authority)] };
    const targets = ['DAI_VAN', 'TIEU_VAN', 'LUU_THAI_TUE', 'LUU_NIEN', 'DAI_VAN_TU_HOA', 'ANNUAL_TU_HOA', 'ANNUAL_STARS', 'OVERLAYS', 'SIGNALS'];
    return { items: [], releasedTemporalClauseCount: released?.length ?? 0, eventDating: 'NO_EXACT_EVENT_DATES',
        gaps: targets.map(target => ({ target, gapCode, candidateClauses: clauses[target] ?? [] })) };
}

// ---------------------------------------------------------------------------------------------------------------
// Public (private-module) API
// ---------------------------------------------------------------------------------------------------------------
/** Deterministic structured evaluation. Throws only on an untrusted natal capability or an invalid request. */
export function buildTemporalEvaluation(handle, rawRequest, options = {}) {
    const natal = natals.get(handle);
    if (!natal) throw Error('UNTRUSTED_TEMPORAL_EVALUATION_NATAL');
    const authority = options?.authority ?? null;
    const r = requestOf(rawRequest);
    const contexts = temporalPreviewProfiles().map(profile => {
        const request = contextRequest(profile, r);
        return { profile, request, context: buildTemporalContext(natal.temporal, request) };
    });
    const candidates = contexts.map(x => candidateOf(x.context, authority));
    const layers = TEMPORAL_LAYERS.map(layer => resolveLayer(layer, candidates.filter(c => contexts.find(x => x.context.contextId === c.contextId).profile.periodKind === layer.periodKind)));
    const thaiTue = contexts.find(x => x.profile.periodKind === 'luu_thai_tue');
    const modern = candidates.find(c => c.sourceProfileId === 'P7-C-IZTRO' && c.calculationStatus === 'SUPPORTED') ?? null;
    const decade = decadeTransformation(natal, r, modern);
    const view = thaiTue.context.periodIdentity;
    const annual = annualTransformation(view.yearStem);
    const stars = annualStars(natal, r);
    const layerOf = sourceProfileId => TEMPORAL_LAYERS.find(l => l.periodKind === temporalPreviewProfiles().find(p => p.sourceProfileId === sourceProfileId)?.periodKind)?.layerId;
    // Each pointer carries the resolution of the item it comes from: RESOLVED only for an owner-adopted candidate of a
    // RESOLVED layer at that layer's resolved branch; every other pointer is an UNRESOLVED candidate.
    const layerResolution = c => {
        const layer = layers.find(l => l.candidates.some(x => x.contextId === c.contextId));
        return layer?.resolution === 'RESOLVED' && c.profileAdoption === 'OWNER_ADOPTED' && layer.resolvedBranch === c.physicalBranch.index ? 'RESOLVED' : 'UNRESOLVED';
    };
    const pointers = [
        ...candidates.filter(c => c.calculationStatus === 'SUPPORTED' && c.physicalBranch).map(c => ({ source: layerOf(c.sourceProfileId), ref: c.contextId,
            sourceProfileId: c.sourceProfileId, profileAdoption: c.profileAdoption, resolution: layerResolution(c), branchIndex: c.physicalBranch.index })),
        ...decade.mutagens.map(m => ({ source: 'DAI_VAN_TU_HOA', ref: m.mutagenId, sourceProfileId: 'P7-C-IZTRO', profileAdoption: decade.profileAdoption,
            resolution: decade.resolution === 'RESOLVED' && decade.profileAdoption === 'OWNER_ADOPTED' ? 'RESOLVED' : 'UNRESOLVED', branchIndex: m.branchIndex })),
        ...stars.filter(s => Number.isInteger(s.branchIndex)).map(s => ({ source: `ANNUAL_STAR:${s.annualStarId}`, ref: s.contextId ?? s.annualStarId,
            sourceProfileId: s.conventionId, profileAdoption: s.profileAdoption,
            resolution: /^RESOLVED/.test(s.resolution) && s.profileAdoption === 'OWNER_ADOPTED' ? 'RESOLVED' : 'UNRESOLVED', branchIndex: s.branchIndex })),
    ];
    const overlayList = overlays(natal, pointers);
    const signals = signalsOf(layers, decade, annual, overlayList, candidates);
    const prose = proseOf(natal, r, thaiTue.request, authority);
    const content = {
        schemaVersion: TEMPORAL_EVALUATION_VERSION,
        natal: { chartId: `natal:${natal.revision}`, revision: natal.revision },
        request: r,
        view: { viewingLunarYear: view.viewingLunarYear, yearStem: view.yearStem, yearBranch: view.yearBranch,
            nominalAge: candidates.map(c => c.nominalAge).find(a => Number.isInteger(a)) ?? null },
        conventions: TEMPORAL_CONVENTIONS.map(c => ({ ...c, adoption: d7ConventionAdoption(c.id, c.adoption, authority) })),
        layers, transformations: [decade, annual], annualStars: stars, overlays: overlayList, signals,
        formations: { status: natal.formations.status, reasonCodes: [...natal.formations.reasonCodes], scope: 'NATAL_ONLY_REGISTERED_V1_DEFINITIONS' },
        prose,
        presentation: TEMPORAL_PRESENTATION,
        polarityNetting: 'NOT_PERFORMED', scoring: 'NONE',
        interpretation: null, interpretationStatus: 'UNAVAILABLE', publicRelease: 'WITHHELD', method: 'NONE',
    };
    // A period pointer is a position, never a dated life event: refuse to emit anything that reads like one.
    if (datedEventProblems(content).length) throw Error('DATED_EVENT_CLAIM_REFUSED');
    return freeze({ ...content, evaluationId: `temporal-evaluation:${hash(content)}` });
}

// ---------------------------------------------------------------------------------------------------------------
// Dated-event guard. Period layers are pointers over a span (a decade, a lunar year); no output may present one as a
// life event on a date. The request echo, the viewing-year identity and the convention register (which names the
// supported calendar range) are metadata and are not scanned; every claim-bearing subtree is.
// ---------------------------------------------------------------------------------------------------------------
export const TEMPORAL_PRESENTATION = freeze({
    claimKind: 'PERIOD_POSITION_NOT_EVENT', datedEvents: 'FORBIDDEN', noticeCode: 'POSITIONS_ARE_NOT_LIFE_EVENTS',
    granularity: { DAI_VAN: 'DECADE_POINTER', TIEU_VAN: 'LUNAR_YEAR_POINTER', LUU_THAI_TUE: 'LUNAR_YEAR_POINTER', LUU_NIEN: 'NONE', ANNUAL_STARS: 'LUNAR_YEAR_POINTER' },
});
const EVENT_KEYS = new Set(['eventDate', 'eventDates', 'eventDay', 'occursOn', 'occursAt', 'predictedDate', 'predictedEvent', 'datedEvent', 'happensOn', 'when']);
const DATE_TEXT = [/\b\d{4}-\d{1,2}-\d{1,2}\b/u, /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/u, /(?:^|[\s,(])ngày\s+\d{1,2}/iu, /(?:^|[\s,(])tháng\s+\d{1,2}(?:\s|$|,)/iu,
    /(?:^|[\s,(])năm\s+\d{4}/iu, /(?:^|[\s,(])(?:sẽ|chắc chắn)\s/iu,
    /(?:作死限斷|mạng\s+vong|tất\s+phải|chắc\s+chắn\s+chết|\bwill\s+die\b|\bcertain(?:ly)?\s+(?:die|death|fatal)\b)/iu];
const METADATA_KEYS = new Set(['request', 'view', 'conventions', 'presentation']);
/** Paths of every value that would present a period claim as a dated or certain event. Pure; never throws. */
export function datedEventProblems(value, path = '$', depth = 0) {
    if (depth > 24) return [path];
    if (typeof value === 'string') return DATE_TEXT.some(re => re.test(value)) ? [path] : [];
    if (!value || typeof value !== 'object') return [];
    const out = [];
    for (const [k, v] of Object.entries(value)) {
        if (depth === 0 && METADATA_KEYS.has(k)) continue;
        if (EVENT_KEYS.has(k) && v !== null && v !== undefined) out.push(`${path}.${k}`);
        out.push(...datedEventProblems(v, `${path}.${k}`, depth + 1));
    }
    return out;
}

/** Full rederivation; any modified field, stale chart or request fails. */
export const TEMPORAL_EVALUATION_VALIDATION_LIMITS = Object.freeze({ nodes: 16384, depth: 16, keys: 256, string: 4096 });
export function validateTemporalEvaluation(candidate, handle, request, options = {}) {
    const snap = snapshotData(candidate, TEMPORAL_EVALUATION_VALIDATION_LIMITS);
    try { return freeze({ valid: snap.ok && isDeepStrictEqual(snap.value, buildTemporalEvaluation(handle, request, options)) }); }
    catch { return freeze({ valid: false }); }
}
