// Private released-unit synthesis (M6 Workstream E). Contract: docs/engineering/M6_RELEASED_SYNTHESIS.md.
//
// Builds per-function-palace dossiers and a whole-chart structure from ONLY the records the V3 release runtime is
// authorized to serve on this chart (V3 major and supporting contextual units), plus references to released general
// supporting-star knowledge. It never reads the V3 packet, the private P2 corpus, a ledger or a WITHHELD record: every
// unit identity comes from the runtime's own served-identity side channel (v3Runtime.js interpretIdentified), so a
// WITHHELD record cannot appear by construction.
//
// D-4 (D4-SYNTHESIS-METHOD/v1) is NOT adopted. This layer follows its recommended holds anyway: method NONE, claims are
// references, every unknown is disclosed, no score, verdict, ranking or polarity netting (AGENTS.md: "Syntheses cite
// units and never net polarity or score numerically"). It writes no prose: released paragraphs are copied verbatim from
// the served record, and every gap is the fixed marker GAP_TEXT_VI.
//
// Not imported by app.js or any route. Exposure needs a separate reviewed change (see the contract document).
import { createHash } from 'node:crypto';
import { PALACE_FUNCTION_ORDER } from '../engine/palaceCatalog.js';
import { branchIndexRelations } from '../engine/palaceRelation.js';
import { validateChartInput } from '../engine/chartInput.js';
import { convertB3 } from '../calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../routes/contextualRoutes.js';
import { requiredPairPeerOf } from '../knowledge/v3Release/v3Content.js';
import { interpretChart } from './pipeline.js';
import { publicAnalysis } from './publicAnalysis.js';
import { GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, countervailingGroup, buildEvidenceIndex, buildMenhThanCuc,
    buildPhucTaiQuanLinkage, buildFormationLinkage, defaultFormationEvaluator } from './releasedSynthesisSections.js';

export const RELEASED_SYNTHESIS_SCHEMA = 'b3.private-released-synthesis/1';
/** The only Vietnamese this layer authors: a fixed gap marker, never a reading. */
export const GAP_TEXT_VI = 'Chưa có luận giải được phát hành.';
export { GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI };
export const GROUPS = Object.freeze(['majorStarHosted', 'supporting', 'countervailing', 'conditional', 'unresolved', 'periodDependent']);
/** MDC-P2SETS/1 S2 (P2-SISHA): 擎羊, 陀羅, 火星, 鈴星, presence in the palace itself. */
const SISHA_MEMBERS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
/** MDC-P2SETS/1 S3 (P2-SHA): the named UNRESOLVED star arm 七殺, 地空, 地劫, 劫殺. (兇殺, 惡殺, 諸殺, 耗殺 are terms, not stars.) */
const SHA_UNRESOLVED = Object.freeze(['that_sat', 'dia_khong', 'dia_kiep', 'kiep_sat']);
/** Stars commonly named as resolvers; no adopted set defines them, so membership stays UNRESOLVED. */
const RESOLVER_NAMED = Object.freeze(['giai_than', 'thien_giai', 'dia_giai']);
const SISHA_KEY = 'MDC-P2SETS/1#P2-SISHA';
const SHA_KEY = 'MDC-P2SETS/1#P2-SHA';
const POLARITIES = Object.freeze(['favourable', 'unfavourable', 'mixed', 'neutral']);
/** D4 §5 hold: every dossier and the whole-chart DTO stay WITHHELD. */
export const PUBLICATION = 'WITHHELD';

const canonical = (v) => (Array.isArray(v) ? v.map(canonical) : v !== null && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])])) : v);
const sha256 = (v) => createHash('sha256').update(JSON.stringify(canonical(v)), 'utf8').digest('hex');
const deepFreeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const copy = (v) => JSON.parse(JSON.stringify(v));

function refused(code) {
    return deepFreeze({ schema: RELEASED_SYNTHESIS_SCHEMA, ok: false, code, audience: 'PRIVATE_INTERNAL', publication: PUBLICATION, palaces: [], wholeChart: null });
}

async function defaultRuntimes() {
    const [{ defaultV3Release }, { defaultSupportingStarRelease }] = await Promise.all([
        import('../knowledge/v3Release/v3Runtime.js'),
        import('../knowledge/stars/supportingStarRelease.js'),
    ]);
    return { v3Runtime: defaultV3Release, supportingRuntime: defaultSupportingStarRelease };
}

/** Function-palace id of a branch on this chart, or null. */
const functionAt = (chart, branchId) => chart.palaces.find((p) => p.branchId === branchId)?.functionId ?? null;

function relationsOf(chart, palace) {
    const r = branchIndexRelations(palace.branchId);
    if (!r) return null;
    return {
        tamPhuongTuChinh: r.tamPhuongTuChinh.filter((b) => b !== palace.branchId).map((b) => functionAt(chart, b)),
        tamHop: r.tamHop.map((b) => functionAt(chart, b)),
        xungChieu: functionAt(chart, r.xungChieu),
        giap: r.giap.map((b) => functionAt(chart, b)),
        causalRelation: 'NOT_ASSERTED',
    };
}

/** Calculated facts only. Brightness and Tứ Hóa are copied as engine facts; their interpretive effect is never inferred. */
function structureOf(chart, palace, statement, active) {
    // active === null: the runtime loaded no capability, so decision state is UNKNOWN; nothing is treated as active.
    const known = Array.isArray(active), keys = known ? active : [];
    const brightnessActive = keys.some((k) => k.startsWith('MDC-P2BR/'));
    const stars = palace.stars.map((s) => ({
        starId: s.starId, category: s.category, list: s.list ?? null,
        brightness: s.brightness ?? null, brightnessStatus: s.brightnessStatus ?? null,
        brightnessInterpretation: s.category === 'chinh_tinh' && !brightnessActive ? 'UNRESOLVED' : null,
        tuHoaCarried: s.association?.type === 'tu_hoa' ? copy(s.association) : null,
    }));
    const present = new Set(palace.stars.map((s) => s.starId));
    const sisha = keys.includes(SISHA_KEY);
    return {
        branchId: palace.branchId, branchName: palace.branchName, palaceRef: palace.id,
        isMenh: Boolean(palace.isMenh), isThan: Boolean(palace.isThan),
        tuan: Boolean(palace.isTuan), triet: Boolean(palace.isTriet),
        tuanTrietInterpretation: palace.isTuan || palace.isTriet ? 'ONLY_VIA_RELEASED_UNITS' : null,
        trangSinh: palace.trangSinh ?? null, daiHanStartAge: palace.daiHan ?? null,
        voChinhDieu: !palace.stars.some((s) => s.category === 'chinh_tinh'),
        borrowing: palace.stars.some((s) => s.category === 'chinh_tinh') ? null : 'UNRESOLVED_D5',
        stars,
        tuHoa: palace.stars.filter((s) => s.category === 'tu_hoa').map((s) => s.starId),
        tuHoaInterpretation: 'ONLY_VIA_RELEASED_UNITS',
        satGiai: {
            tuSat: sisha ? SISHA_MEMBERS.filter((id) => present.has(id)) : null,
            tuSatSet: sisha ? { decision: SISHA_KEY, scope: 'PALACE_ITSELF', tamPhuongPresence: 'UNRESOLVED' } : known ? 'UNRESOLVED_SET_NOT_ACTIVE' : 'UNKNOWN_NO_CAPABILITY',
            shaUnresolvedArm: keys.includes(SHA_KEY) ? SHA_UNRESOLVED.filter((id) => present.has(id)) : null,
            resolverNamed: RESOLVER_NAMED.filter((id) => present.has(id)),
            resolverSet: 'UNRESOLVED_NO_ADOPTED_SET',
            interpretiveEffect: 'NOT_AUTHORIZED',
        },
        formations: (statement?.formulaEvaluations ?? []).map((f) => ({
            catalogId: f.catalogId ?? null, name: f.name ?? null, sourceProfile: f.sourceProfile ?? null,
            structuralMatch: 'MATCH', formationStatus: f.formationStatus ?? null, gradeStatus: f.gradeStatus ?? null,
            identityStatus: f.identityStatus ?? null, interpretation: null, reason: 'FORMATION_PROSE_NOT_RELEASED',
        })),
        relations: relationsOf(chart, palace),
    };
}

/** One evidence item per served record. Content is the served released record, copied verbatim. */
function evidenceItem(identity, content, starCategory, palaceId) {
    return {
        evidenceId: `unit:${identity.unitId}`, kind: 'RELEASED_UNIT', unitId: identity.unitId,
        candidateId: identity.candidateId, contentDigest: identity.contentDigest,
        palaceId, starId: content.starId, hostCategory: starCategory,
        cohostStarIds: Array.isArray(content.cohostStarIds) ? [...content.cohostStarIds] : [],
        sourcePolarity: POLARITIES.includes(content.polarity) ? content.polarity : 'UNKNOWN',
        applicability: content.applicability, servedUnder: identity.servedUnder,
        requiredPairPeer: (() => { try { return requiredPairPeerOf(identity.unitId); } catch { return null; } })(),
        content: copy(content),
    };
}

/**
 * Groups are reference views over one deduplicated evidence map; they are structural roles, not weights.
 * - majorStarHosted: released units hosted by a chính tinh of this palace (a structural role, never a rank or weight).
 * - supporting: released contextual units hosted by a phụ tinh of this palace.
 * - countervailing: present only when served units with different source polarities coexist; every side is kept,
 *   contradiction false (D4-R2: opposite polarity alone is not a contradiction), no winner, no netting.
 * - conditional: units served under an owner-adopted domain decision (servedUnder), with those decisions.
 * - unresolved: authorized records not determinable on this chart, selections not evaluable, and structural unknowns.
 * - periodDependent: no released temporal unit exists; always empty with a disclosed reason.
 */
export function groupPalaceEvidence(evidence, unresolved, functionId = null) {
    const ids = (pred) => evidence.filter(pred).map((e) => e.evidenceId);
    // Only source-labelled favourable and unfavourable units coexisting make a countervailing group; mixed/neutral never trigger it.
    // The group keeps both sides with their source attributions (releasedSynthesisSections.js countervailingGroup).
    const opposed = countervailingGroup(evidence, functionId);
    return {
        majorStarHosted: ids((e) => e.hostCategory === 'chinh_tinh'),
        supporting: ids((e) => e.hostCategory !== 'chinh_tinh'),
        countervailing: opposed ? [opposed] : [],
        conditional: evidence.filter((e) => e.servedUnder).map((e) => ({ evidenceId: e.evidenceId, decisions: [...e.servedUnder] })),
        unresolved: unresolved.map((u) => ({ ...u })),
        periodDependent: [],
        periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT',
    };
}

function evaluatePalace(chart, palace, input, v3Runtime, authorized, seen, alsoSurfaced) {
    const evidence = [], unresolved = [], gaps = [];
    for (const star of palace.stars) {
        const selection = { starId: star.starId, palaceId: palace.functionId };
        if (!authorized.has(`${star.starId}|${palace.functionId}`)) {
            if (star.category === 'chinh_tinh') gaps.push({ starId: star.starId, code: 'NO_AUTHORIZED_RECORD', textVi: GAP_TEXT_VI });
            continue;
        }
        const { response, served, undetermined, traceStatus } = v3Runtime.interpretIdentified(input, selection);
        if (traceStatus && traceStatus !== 'COMPLETE') unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId: star.starId, traceStatus });
        if (response.availability === 'released') {
            response.interpretations.forEach((content, i) => {
                const id = served[i];
                if (!id) return;
                // Dedup: one full citation per unit across the chart; a later surfacing is a cross-reference only.
                if (seen.has(id.unitId)) { alsoSurfaced.push({ evidenceId: `unit:${id.unitId}`, functionId: palace.functionId, starId: star.starId }); return; }
                seen.add(id.unitId);
                evidence.push(evidenceItem(id, content, star.category, palace.functionId));
            });
        } else if (response.availability === 'not_evaluable') {
            unresolved.push({ kind: 'SELECTION_NOT_EVALUABLE', starId: star.starId });
        } else if (star.category === 'chinh_tinh') {
            gaps.push({ starId: star.starId, code: 'NO_APPLICABLE_RELEASED_READING', textVi: GAP_TEXT_VI });
        }
        for (const u of undetermined) unresolved.push({ kind: 'AUTHORIZED_RECORD_UNDETERMINED', starId: star.starId, unitId: u.unitId, contentDigest: u.contentDigest });
    }
    return { evidence, unresolved, gaps };
}

function generalKnowledgeRefs(palace, supportingRuntime) {
    const out = [];
    for (const s of palace.stars) {
        if (s.category !== 'phu_tinh') continue;
        const entry = supportingRuntime?.entry?.(s.starId);
        if (entry?.publication?.state !== 'released') continue;
        out.push({ starId: s.starId, scope: 'general', contextual: false, envelopeDigest: sha256(entry.content), presentation: 'COLLAPSED_OPTIONAL' });
    }
    return out;
}

/**
 * Builds the private synthesis for one birth input. Options inject runtimes (tests, alternative release sets); the defaults
 * are the server's own runtime-authorized loaders. Returns a deep-frozen DTO; never throws for chart or runtime problems.
 */
export async function buildReleasedSynthesis(input, options = {}) {
    const parsed = validateChartInput(input);
    if (!parsed.ok) return refused('INVALID_CHART_INPUT');
    const runtimes = options.v3Runtime ? { v3Runtime: options.v3Runtime, supportingRuntime: options.supportingRuntime ?? null } : await defaultRuntimes();
    const { v3Runtime, supportingRuntime } = runtimes;
    if (typeof v3Runtime?.interpretIdentified !== 'function' || typeof v3Runtime?.authorizedSelections !== 'function') return refused('RUNTIME_UNAVAILABLE');
    try {
        const { day, month, year, hour, gender } = parsed.value;
        const birth = { day, month, year, hour, gender };
        const conversion = convertB3(birth);
        if (!conversion.ok || conversion.calendar.certainty !== 'COMPUTED') return refused('NOT_EVALUABLE_CALENDAR');
        const chart = normalizedChartCastOf({ ...birth, name: '' })?.chart;
        if (!chart?.ok || chart.palaces.length !== 12) return refused('NOT_EVALUABLE_CHART');
        const analysis = interpretChart(chart);
        if (!analysis.ok) return refused('STRUCTURE_UNAVAILABLE');
        const structure = publicAnalysis(analysis);
        const reported = typeof v3Runtime.activeDecisionIds === 'function' ? v3Runtime.activeDecisionIds() : null;
        const active = Array.isArray(reported) ? [...reported] : null;
        const status = (prefix, on, off) => (active === null ? 'UNKNOWN_NO_CAPABILITY' : active.some((k) => k.startsWith(prefix)) ? on : off);
        const authorized = new Set(v3Runtime.authorizedSelections().map((s) => `${s.starId}|${s.palaceId}`));
        const seen = new Set(), alsoSurfaced = [];
        const evidenceIndex = new Map();
        const formationEvaluator = options.formationEvaluator ?? await defaultFormationEvaluator().catch(() => null);
        const formationLinkage = buildFormationLinkage(chart, formationEvaluator);
        const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
            const palace = chart.palaces.find((p) => p.functionId === functionId);
            if (!palace) throw Error('MISSING_PALACE');
            const statement = structure.statements.find((s) => s.statementId === `palace:${functionId}`);
            const { evidence, unresolved, gaps } = evaluatePalace(chart, palace, birth, v3Runtime, authorized, seen, alsoSurfaced);
            const facts = structureOf(chart, palace, statement, active);
            if (facts.voChinhDieu) unresolved.push({ kind: 'VO_CHINH_DIEU_BORROWING', status: 'UNRESOLVED_D5' });
            if (facts.formations.length) unresolved.push({ kind: 'FORMATION_STRUCTURE_ONLY', catalogIds: facts.formations.map((f) => f.catalogId) });
            if (facts.stars.some((s) => s.brightnessInterpretation === 'UNRESOLVED')) unresolved.push({ kind: 'BRIGHTNESS_PROFILE_INACTIVE', contract: 'MDC-P2BR/1', contractStatus: status('MDC-P2BR/', 'ACTIVE', 'INACTIVE') });
            for (const e of evidence) evidenceIndex.set(e.evidenceId, functionId);
            return {
                functionId, structure: facts, evidence,
                groups: groupPalaceEvidence(evidence, unresolved, functionId),
                groupLabelsVi: GROUP_LABELS_VI,
                formationLinks: formationLinkage.palaceLinks[functionId] ?? [],
                gaps: evidence.length ? gaps : [{ code: 'NO_RELEASED_READING_IN_PALACE', textVi: GAP_TEXT_VI }, ...gaps],
                generalKnowledgeRefs: generalKnowledgeRefs(palace, supportingRuntime),
                method: 'NONE', interpretation: null, publication: PUBLICATION,
            };
        });
        const byFn = Object.fromEntries(palaces.map((p) => [p.functionId, p]));
        // Cross-palace references: evidence present in a palace's tam phương tứ chính, and declared pair peers. References only.
        const crossPalace = palaces.map((p) => ({
            functionId: p.functionId,
            tamPhuongEvidence: (p.structure.relations?.tamPhuongTuChinh ?? []).filter(Boolean)
                .map((fn) => ({ functionId: fn, evidenceIds: byFn[fn].evidence.map((e) => e.evidenceId) })).filter((x) => x.evidenceIds.length),
            pairPeers: p.evidence.filter((e) => e.requiredPairPeer).map((e) => {
                const peerId = `unit:${e.requiredPairPeer}`;
                return { evidenceId: e.evidenceId, peerEvidenceId: peerId, peerServed: evidenceIndex.has(peerId), peerFunctionId: evidenceIndex.get(peerId) ?? null };
            }),
            causalRelation: 'NOT_ASSERTED',
        }));
        const menh = chart.palaces.find((p) => p.isMenh), than = chart.palaces.find((p) => p.isThan);
        const link = (fn) => ({ functionId: fn, evidenceIds: byFn[fn].evidence.map((e) => e.evidenceId), hasReleasedReading: byFn[fn].evidence.length > 0 });
        const tamHopOfMenh = relationsOf(chart, menh)?.tamHop ?? [];
        const menhThanCuc = buildMenhThanCuc(chart, byFn);
        const wholeChart = {
            menh: { functionId: 'menh', branchName: menh?.branchName ?? null },
            than: { functionId: than?.functionId ?? null, branchName: than?.branchName ?? null, overlay: true, coLocatedWithMenh: Boolean(than?.isMenh) },
            calculatedFacts: {
                cuc: chart.cuc ? copy(chart.cuc) : null, banMenh: chart.banMenh ?? null, menhCucRelation: chart.cucKhacMenh ?? null,
                amDuong: chart.amDuong ?? null, thuanLy: chart.thuanLy ?? null, chuMenh: chart.chuMenh ?? null, chuThan: chart.chuThan ?? null,
                factStatus: 'CALCULATED', interpretation: null, interpretiveStatus: 'NO_RELEASED_UNIT',
            },
            phucTaiQuan: {
                palaces: ['menh', 'tai_bach', 'quan_loc', 'phuc_duc'].map(link),
                taiQuanInMenhTamHop: ['tai_bach', 'quan_loc'].every((fn) => tamHopOfMenh.includes(fn)),
                phucDucOpposite: byFn.phuc_duc.structure.relations?.xungChieu ?? null,
                causalRelation: 'NOT_ASSERTED', interpretation: null,
            },
            crossPalace,
            menhThanCuc,
            phucTaiQuanLinkage: buildPhucTaiQuanLinkage(byFn),
            formationLinkage: (({ palaceLinks, ...rest }) => rest)(formationLinkage),
            evidenceIndex: buildEvidenceIndex(palaces, crossPalace, { menhThanCuc: [...menhThanCuc.menh.evidenceIds, ...menhThanCuc.than.evidenceIds],
                phucTaiQuan: ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'].flatMap((fn) => byFn[fn].evidence.map((e) => e.evidenceId)) }, alsoSurfaced),
            countervailingGroups: palaces.flatMap((p) => p.groups.countervailing),
            sectionLabelsVi: SECTION_LABELS_VI,
            gaps: palaces.filter((p) => !p.evidence.length).map((p) => ({ functionId: p.functionId, textVi: GAP_TEXT_VI })),
            unresolvedDisclosed: palaces.flatMap((p) => p.groups.unresolved.map((u) => ({ functionId: p.functionId, ...u }))),
            periodDependent: [], periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT',
            domain: {
                activeDecisions: active,
                d4: { contract: 'D4-SYNTHESIS-METHOD/v1', status: status('D4-SYNTHESIS-METHOD/', 'ACTIVE', 'NOT_ADOPTED') },
                brightness: { contract: 'MDC-P2BR/1', status: status('MDC-P2BR/', 'ACTIVE', 'INACTIVE') },
            },
            method: 'NONE', interpretation: null, publication: PUBLICATION,
        };
        const body = { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, audience: 'PRIVATE_INTERNAL', publication: PUBLICATION, schoolId: chart.schoolId ?? null, palaces, wholeChart };
        return deepFreeze({ ...body, synthesisDigest: sha256(body) });
    } catch {
        return refused('SYNTHESIS_FAILED');
    }
}
