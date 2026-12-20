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
import { types } from 'node:util';
import { PALACE_FUNCTION_ORDER } from '../engine/palaceCatalog.js';
import { branchIndexRelations } from '../engine/palaceRelation.js';
import { validateChartInput } from '../engine/chartInput.js';
import { convertB3 } from '../calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../routes/contextualRoutes.js';
import { requiredPairPeerOf } from '../knowledge/v3Release/v3Content.js';
import { DK, P2BR_DN_PALACES } from '../knowledge/semantics/domainContracts/contracts.js';
import { isPlainRecord, ownData, snapshotData } from '../knowledge/semantics/plainSnapshot.js';
import { evaluateSharedVcdD51A, R_SECTION_CANDIDATE_ROSTER } from '../knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { getCachedPublishedDomainAuthority } from '../knowledge/semantics/domainContracts/publishedAuthority.js';
import { interpretChart } from './pipeline.js';
import { publicAnalysis } from './publicAnalysis.js';
import { GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, PALACE_LABELS_VI, SUMMARY_SECTION_LABELS_VI, D4_GOVERNANCE_GUARD,
    TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA, FOUR_LAYER_ISOLATION_SCHEMA, VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
    SIX_PLUS_ONE_AXES_SCHEMA, D4_ENTAILMENT_BRIDGE_SCHEMA, D4_TRACEABLE_SUMMARY_SCHEMA,
    PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA, CONTROLLED_SEVEN_THEMES_SCHEMA,
    SEVEN_THEME_IDS, SEVEN_THEME_LABELS_VI, ELEVEN_SYNTHESIS_DOMAIN_IDS, SYNTH_AXIS_IDS, D4_SUMMARY_V1_KEY,
    OD_MAJ_DERIVED_01_KEY, OD_MAJ_DERIVED_UNIT_IDS, classifyUnitRuleBasis,
    countervailingGroup, buildEvidenceIndex, buildAttributionSummary,
    buildMenhThanCuc, buildPhucTaiQuanLinkage, buildTamPhuongTuChinhLinkage, buildTemporalReadiness, buildFourLayerLimitations,
    buildFormationLinkage, buildControlledFormationLinkage, buildEvidenceAttribution, buildUnresolvedAndCountervailing,
    buildD4ContractBoundary, buildTemporalBoundaryDisclosure, buildFourLayerIsolationSummary, attachVerifiedStructuralDiagnostics,
    buildSixPlusOneAxesGeometry, buildD4EntailmentBridge, buildD4TraceableSummary, authorizePublicD4Summary,
    buildControlledSevenThemesSynthesis, buildPhase4WholeChartIntelligence,
    buildWave5ControlledSynthesis, defaultFormationEvaluator, getCachedFormationEvaluator,
    hasCompleteSynthesisPalaceRing, synthesisData } from './releasedSynthesisSections.js';

export const RELEASED_SYNTHESIS_SCHEMA = 'b3.private-released-synthesis/1';
/** The only Vietnamese this layer authors: a fixed gap marker, never a reading. */
export const GAP_TEXT_VI = 'Chưa có luận giải được phát hành.';
export {
    GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, PALACE_LABELS_VI, SUMMARY_SECTION_LABELS_VI, D4_GOVERNANCE_GUARD,
    TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA, FOUR_LAYER_ISOLATION_SCHEMA, VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
    SIX_PLUS_ONE_AXES_SCHEMA, D4_ENTAILMENT_BRIDGE_SCHEMA, D4_TRACEABLE_SUMMARY_SCHEMA,
    PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA, CONTROLLED_SEVEN_THEMES_SCHEMA,
    SEVEN_THEME_IDS, SEVEN_THEME_LABELS_VI, ELEVEN_SYNTHESIS_DOMAIN_IDS, SYNTH_AXIS_IDS, D4_SUMMARY_V1_KEY,
    OD_MAJ_DERIVED_01_KEY, OD_MAJ_DERIVED_UNIT_IDS, classifyUnitRuleBasis,
    R_SECTION_CANDIDATE_ROSTER, evaluateSharedVcdD51A,
    buildControlledFormationLinkage, buildEvidenceAttribution, buildUnresolvedAndCountervailing,
    buildD4ContractBoundary, buildTemporalBoundaryDisclosure, buildFourLayerIsolationSummary,
    attachVerifiedStructuralDiagnostics, buildSixPlusOneAxesGeometry, buildD4EntailmentBridge, buildD4TraceableSummary,
    authorizePublicD4Summary, buildControlledSevenThemesSynthesis, buildPhase4WholeChartIntelligence,
    buildWave5ControlledSynthesis,
};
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

function canonicalSortedKeys(v) {
    const rawKeys = Object.keys(v);
    let idxEnd = 0;
    while (idxEnd < rawKeys.length) {
        const k = rawKeys[idxEnd];
        const n = k >>> 0;
        if (String(n) === k && n !== 0xffffffff) idxEnd += 1;
        else break;
    }
    if (idxEnd === 0) return rawKeys.sort();
    if (idxEnd === rawKeys.length) return rawKeys;
    return [...rawKeys.slice(0, idxEnd), ...rawKeys.slice(idxEnd).sort()];
}

// DAG-memoized streaming canonical SHA-256: mathematically bit-identical to
// sha256(JSON.stringify(canonical(v))), without re-serializing shared sub-objects or
// allocating a giant whole-document canonical clone.
function sha256(root) {
    const refCounts = new Map();
    const countRefs = (v) => {
        if (v === null || typeof v !== 'object') return;
        const prev = refCounts.get(v) ?? 0;
        refCounts.set(v, prev + 1);
        if (prev > 0) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) countRefs(v[i]);
        } else {
            const keys = Object.keys(v);
            for (let i = 0; i < keys.length; i += 1) countRefs(v[keys[i]]);
        }
    };
    countRefs(root);

    const sharedBufCache = new Map();
    const serializeToBuf = (obj) => {
        const parts = [];
        let chunk = '';
        const push = (s) => {
            chunk += s;
            if (chunk.length >= 16384) {
                parts.push(Buffer.from(chunk, 'utf8'));
                chunk = '';
            }
        };
        const emit = (v) => {
            if (v === null) { push('null'); return; }
            const t = typeof v;
            if (t === 'string') { push(JSON.stringify(v)); return; }
            if (t === 'number') { push(Number.isFinite(v) ? String(v) : 'null'); return; }
            if (t === 'boolean') { push(v ? 'true' : 'false'); return; }
            if (t !== 'object') return;
            if (v !== obj && refCounts.get(v) > 1) {
                let cached = sharedBufCache.get(v);
                if (!cached) {
                    cached = serializeToBuf(v);
                    sharedBufCache.set(v, cached);
                }
                if (chunk.length > 0) {
                    parts.push(Buffer.from(chunk, 'utf8'));
                    chunk = '';
                }
                parts.push(cached);
                return;
            }
            if (Array.isArray(v)) {
                push('[');
                for (let i = 0; i < v.length; i += 1) {
                    if (i > 0) push(',');
                    const el = v[i];
                    if (el === undefined || typeof el === 'function' || typeof el === 'symbol') push('null');
                    else emit(el);
                }
                push(']');
                return;
            }
            const keys = canonicalSortedKeys(v);
            push('{');
            let first = true;
            for (let i = 0; i < keys.length; i += 1) {
                const k = keys[i];
                const prop = v[k];
                if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
                if (!first) push(',');
                first = false;
                push(`${JSON.stringify(k)}:`);
                emit(prop);
            }
            push('}');
        };
        emit(obj);
        if (chunk.length > 0) parts.push(Buffer.from(chunk, 'utf8'));
        return parts.length === 1 ? parts[0] : Buffer.concat(parts);
    };

    const hash = createHash('sha256');
    let buf = '';
    const flushBuf = () => {
        if (buf.length > 0) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const flush = (chunk) => {
        buf += chunk;
        if (buf.length >= 16384) {
            hash.update(buf, 'utf8');
            buf = '';
        }
    };
    const write = (v) => {
        if (v === null) { flush('null'); return; }
        const t = typeof v;
        if (t === 'string') { flush(JSON.stringify(v)); return; }
        if (t === 'number') { flush(Number.isFinite(v) ? String(v) : 'null'); return; }
        if (t === 'boolean') { flush(v ? 'true' : 'false'); return; }
        if (t !== 'object') return;
        if (v !== root && refCounts.get(v) > 1) {
            let cached = sharedBufCache.get(v);
            if (!cached) {
                cached = serializeToBuf(v);
                sharedBufCache.set(v, cached);
            }
            flushBuf();
            hash.update(cached);
            return;
        }
        if (Array.isArray(v)) {
            flush('[');
            for (let i = 0; i < v.length; i += 1) {
                if (i > 0) flush(',');
                const el = v[i];
                if (el === undefined || typeof el === 'function' || typeof el === 'symbol') flush('null');
                else write(el);
            }
            flush(']');
            return;
        }
        const keys = canonicalSortedKeys(v);
        flush('{');
        let first = true;
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            const prop = v[k];
            if (prop === undefined || typeof prop === 'function' || typeof prop === 'symbol') continue;
            if (!first) flush(',');
            first = false;
            flush(`${JSON.stringify(k)}:`);
            write(prop);
        }
        flush('}');
    };
    write(root);
    flushBuf();
    return hash.digest('hex');
}
const deepFreeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const copy = (v) => JSON.parse(JSON.stringify(v));

function refused(code) {
    const temporalBoundary = buildTemporalBoundaryDisclosure({ activeAuthorityKeys: [] });
    const fourLayerIsolation = buildFourLayerIsolationSummary({ sections: null, evidenceUnits: [], activeAuthorityKeys: [] });
    return deepFreeze({
        schema: RELEASED_SYNTHESIS_SCHEMA, ok: false, code, audience: 'PRIVATE_INTERNAL', publication: PUBLICATION,
        palaces: [], wholeChart: null, wave5ControlledSynthesis: null,
        vcdStructuralEvidence: null, d4Entailment: null, d4TraceableSummary: null,
        phase4WholeChartIntelligence: null,
        sections: null, evidenceUnits: [], temporalBoundary, fourLayerIsolation,
    });
}

let cachedDefaultRuntimes = null;
async function defaultRuntimes() {
    if (cachedDefaultRuntimes) return cachedDefaultRuntimes;
    const [{ defaultV3Release }, { defaultSupportingStarRelease }] = await Promise.all([
        import('../knowledge/v3Release/v3Runtime.js'),
        import('../knowledge/stars/supportingStarRelease.js'),
    ]);
    cachedDefaultRuntimes = { v3Runtime: defaultV3Release, supportingRuntime: defaultSupportingStarRelease };
    return cachedDefaultRuntimes;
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

/**
 * Brightness authority of ONE chính tinh in ONE function palace (scoped, evidence-aware; never a global flag).
 * Separate concepts, never merged:
 *  - display provenance (D-6 labels, MDC-P2BR/1#P2-D6-LABELS): display only, no interpretive authority (brightnessDisplay);
 *  - Mệnh: only MDC-D1-D6/1#D1 (Thái Dương also MDC-D1-D6/1#DN-COMBINED). MDC-P2BR/1 never decides a Mệnh leaf (MENH_NOT_IN_P2_SCOPE);
 *  - other function palaces: only MDC-P2BR/1#P2-BR; Thái Dương also MDC-P2BR/1#P2-BR-DN, and only at P2BR_DN_PALACES;
 *    elsewhere its day/night leaves stay UNRESOLVED (DN_GRADE_OPEN) whatever is active;
 *  - the leaf outcome (MATCH / NO_MATCH / UNRESOLVED) is per released-unit leaf on this chart. An ACTIVE authority only means the
 *    leaves of authorized units MAY be decided (PER_UNIT_LEAF); it never decides a star-level brightness here.
 *  - hosting: only stars that occupy this palace are listed (governs is never occupies).
 */
export const BRIGHTNESS_AUTHORITY = Object.freeze({ MENH_D1: 'MENH_D1', MENH_D1_DN: 'MENH_D1_DN', PALACE_P2BR: 'PALACE_P2BR', PALACE_P2BR_DN: 'PALACE_P2BR_DN', NONE: 'NONE' });
export const LEAF_OUTCOME = Object.freeze({ UNRESOLVED: 'UNRESOLVED', PER_UNIT_LEAF: 'PER_UNIT_LEAF' });
export function brightnessAuthorityOf(functionId, starId, active) {
    active = decisionKeys(active);
    const known = active !== null, keys = new Set(active);
    const menh = functionId === 'menh', dn = starId === 'thai_duong';
    let authority, decisions, scopeReason = null;
    if (menh) {
        authority = dn ? BRIGHTNESS_AUTHORITY.MENH_D1_DN : BRIGHTNESS_AUTHORITY.MENH_D1;
        decisions = dn ? [DK.D1, DK.DN_COMBINED] : [DK.D1];
    } else if (dn && !P2BR_DN_PALACES.includes(functionId)) {
        authority = BRIGHTNESS_AUTHORITY.NONE; decisions = []; scopeReason = 'DN_GRADE_OPEN';
    } else {
        authority = dn ? BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN : BRIGHTNESS_AUTHORITY.PALACE_P2BR;
        decisions = dn ? [DK.P2_BR, DK.P2_BR_DN] : [DK.P2_BR];
    }
    const decisionStatus = !decisions.length ? 'NOT_IN_SCOPE' : !known ? 'UNKNOWN_NO_CAPABILITY' : decisions.every((k) => keys.has(k)) ? 'ACTIVE' : 'INACTIVE';
    const leafOutcome = decisionStatus === 'ACTIVE' ? LEAF_OUTCOME.PER_UNIT_LEAF : LEAF_OUTCOME.UNRESOLVED;
    return {
        authority, decisions, decisionStatus, scopeReason,
        // Recorded so a consumer can check it: a Mệnh brightness decision is never attributed to MDC-P2BR/1.
        p2brScope: menh ? 'MENH_NOT_IN_P2_SCOPE' : 'NON_MENH_FUNCTION_PALACE',
        leafOutcome,
        leafOutcomeReason: leafOutcome === LEAF_OUTCOME.PER_UNIT_LEAF ? 'DECIDED_ONLY_ON_AUTHORIZED_UNIT_LEAVES'
            : scopeReason ?? (decisionStatus === 'UNKNOWN_NO_CAPABILITY' ? 'UNKNOWN_NO_CAPABILITY' : 'AUTHORITY_NOT_ACTIVE'),
    };
}

/** Calculated facts only. Brightness and Tứ Hóa are copied as engine facts; their interpretive effect is never inferred. */
function structureOf(chart, palace, statement, active, readings = new Map()) {
    // active === null: the runtime loaded no capability, so decision state is UNKNOWN; nothing is treated as active.
    const known = Array.isArray(active), keys = known ? active : [];
    const stars = palace.stars.map((s) => {
        const major = s.category === 'chinh_tinh';
        const authority = major ? brightnessAuthorityOf(palace.functionId, s.starId, active) : null;
        return {
            starId: s.starId, category: s.category, list: s.list ?? null,
            hosted: true, // listed from this palace's own stars: occupies, never merely governs
            brightness: s.brightness ?? null, brightnessStatus: s.brightnessStatus ?? null,
            // D-6 provenance labels are display only and stay unwired (frontend D6_LABELS_ACTIVE = false); never an interpretive authority.
            brightnessDisplay: s.brightness ? 'ENGINE_FACT_DISPLAY_ONLY' : null,
            brightnessAuthority: authority,
            // Back-compatible summary: never null for a chính tinh and never a decided grade.
            brightnessInterpretation: major ? (authority.leafOutcome === LEAF_OUTCOME.PER_UNIT_LEAF ? 'ONLY_VIA_RELEASED_UNITS' : 'UNRESOLVED') : null,
            reading: readings.get(s.starId) ?? { status: 'NO_AUTHORIZED_RECORD', servedUnitIds: [], undeterminedUnitIds: [] },
            tuHoaCarried: s.association?.type === 'tu_hoa' ? copy(s.association) : null,
        };
    });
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

/** A brightness decision key a served unit may legitimately rest on in this function palace (Mệnh: D-1 only; elsewhere: P2-BR only). */
const brightnessKeyOutOfScope = (functionId, key) => (functionId === 'menh' ? key.startsWith('MDC-P2BR/')
    : key === DK.D1 || key === DK.DN_COMBINED);

function evaluatePalace(chart, palace, input, v3Runtime, authorized, seen, alsoSurfaced, cast = null, preparedChart = null) {
    const evidence = [], unresolved = [], gaps = [], readings = new Map();
    const useCastFastPath = Boolean(cast && typeof v3Runtime.interpretCastIdentified === 'function');
    for (const star of palace.stars) {
        const selection = { starId: star.starId, palaceId: palace.functionId };
        if (!authorized.has(`${star.starId}|${palace.functionId}`)) {
            if (star.category === 'chinh_tinh') gaps.push({ starId: star.starId, code: 'NO_AUTHORIZED_RECORD', textVi: GAP_TEXT_VI });
            continue;
        }
        const result = synthesisData(useCastFastPath
            ? v3Runtime.interpretCastIdentified(cast, 'COMPUTED', selection, preparedChart)
            : v3Runtime.interpretIdentified(input, selection));
        if (!result) throw Error('INVALID_RUNTIME_RESULT');
        const { response, served, undetermined, traceStatus } = result;
        if (traceStatus && traceStatus !== 'COMPLETE') unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId: star.starId, traceStatus });
        const servedUnitIds = [];
        if (response.availability === 'released') {
            response.interpretations.forEach((content, i) => {
                const id = served[i];
                if (!id) return;
                servedUnitIds.push(id.unitId);
                const outOfScope = (id.servedUnder ?? []).filter((k) => brightnessKeyOutOfScope(palace.functionId, k));
                if (outOfScope.length) unresolved.push({ kind: 'BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH', starId: star.starId, unitId: id.unitId, decisions: outOfScope });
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
        // RELEASED and runtime-authorized: only identities the runtime's own served/undetermined side channel reports (no WITHHELD record).
        readings.set(star.starId, {
            status: servedUnitIds.length ? 'RELEASED_SERVED' : response.availability === 'not_evaluable' ? 'AUTHORIZED_NOT_EVALUABLE' : 'AUTHORIZED_NOT_APPLICABLE',
            servedUnitIds, undeterminedUnitIds: undetermined.map((u) => u.unitId),
        });
    }
    return { evidence, unresolved, gaps, readings };
}

function generalKnowledgeRefs(palace, supportingRuntime) {
    const out = [];
    for (const s of palace.stars) {
        if (s.category !== 'phu_tinh') continue;
        const entry = synthesisData(supportingRuntime?.entry?.(s.starId));
        if (entry?.publication?.state !== 'released') continue;
        out.push({ starId: s.starId, scope: 'general', contextual: false, envelopeDigest: sha256(entry.content), presentation: 'COLLAPSED_OPTIONAL' });
    }
    return out;
}

function inertV3Runtime(activeDecisions = []) {
    const active = decisionKeys(activeDecisions);
    return {
        activeDecisionIds: () => active,
        authorizedSelections: () => [],
        interpretIdentified: () => ({
            response: { availability: 'none_released', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
}

function evaluateChartSynthesisSync(chart, birth, { v3Runtime, supportingRuntime = null, formationEvaluator = null, releasedFormations = [], cast = null, authority = null } = {}) {
    const analysis = interpretChart(chart);
    if (!analysis.ok) return refused('STRUCTURE_UNAVAILABLE');
    const structure = publicAnalysis(analysis);
    const reported = typeof v3Runtime.activeDecisionIds === 'function' ? v3Runtime.activeDecisionIds() : null;
    const active = decisionKeys(reported);
    const status = (prefix, on, off) => (active === null ? 'UNKNOWN_NO_CAPABILITY' : active.some((k) => k.startsWith(prefix)) ? on : off);
    const keyStatus = (key) => (active === null ? 'UNKNOWN_NO_CAPABILITY' : active.includes(key) ? 'ACTIVE' : 'INACTIVE');
    const selections = synthesisData(v3Runtime.authorizedSelections());
    if (!Array.isArray(selections)) throw Error('INVALID_RUNTIME_SELECTIONS');
    const authorized = new Set(selections.map((s) => `${s.starId}|${s.palaceId}`));
    const effectiveCast = typeof v3Runtime.interpretCastIdentified === 'function'
        ? (cast ?? normalizedChartCastOf({ ...birth, name: '' }))
        : null;
    const preparedChart = effectiveCast && typeof v3Runtime.prepareCast === 'function'
        ? v3Runtime.prepareCast(effectiveCast)
        : null;
    const seen = new Set(), alsoSurfaced = [];
    const evidenceIndex = new Map();
    const formationLinkage = buildFormationLinkage(chart, formationEvaluator, active);
    const palaces = PALACE_FUNCTION_ORDER.map((functionId) => {
        const palace = chart.palaces.find((p) => p.functionId === functionId);
        if (!palace) throw Error('MISSING_PALACE');
        const statement = structure.statements.find((s) => s.statementId === `palace:${functionId}`);
        const { evidence, unresolved, gaps, readings } = evaluatePalace(chart, palace, birth, v3Runtime, authorized, seen, alsoSurfaced, effectiveCast, preparedChart);
        const facts = structureOf(chart, palace, statement, active, readings);
        if (facts.voChinhDieu) unresolved.push({ kind: 'VO_CHINH_DIEU_BORROWING', status: 'UNRESOLVED_D5' });
        if (facts.formations.length) unresolved.push({ kind: 'FORMATION_STRUCTURE_ONLY', catalogIds: facts.formations.map((f) => f.catalogId) });
        // One disclosure per chính tinh whose applicable brightness authority leaves its leaves UNRESOLVED, naming that authority.
        for (const st of facts.stars.filter((x) => x.brightnessAuthority?.leafOutcome === LEAF_OUTCOME.UNRESOLVED)) {
            const a = st.brightnessAuthority;
            unresolved.push({ kind: a.scopeReason === 'DN_GRADE_OPEN' ? 'BRIGHTNESS_DN_OUT_OF_SCOPE' : 'BRIGHTNESS_PROFILE_INACTIVE',
                starId: st.starId, authority: a.authority, decisions: [...a.decisions], decisionStatus: a.decisionStatus, leafOutcome: a.leafOutcome });
        }
        for (const e of evidence) evidenceIndex.set(e.evidenceId, functionId);
        const sectionIntroRefs = functionId === 'tu_tuc' ? ['J2:601', 'J2:604'] : functionId === 'tat_ach' ? ['J2:663', 'J2:664'] : [];
        return {
            functionId, structure: facts, evidence,
            groups: groupPalaceEvidence(evidence, unresolved, functionId),
            groupLabelsVi: GROUP_LABELS_VI,
            formationLinks: formationLinkage.palaceLinks[functionId] ?? [],
            presentationOrder: {
                contract: 'D4-SYNTHESIS-METHOD/v1',
                decision: DK.D4_A,
                status: status(DK.D4_A, 'ACTIVE', 'NOT_ADOPTED'),
                sectionIntroFirst: sectionIntroRefs.length > 0,
                sectionIntroRefs,
                readingSequence: functionId === 'tu_tuc'
                    ? ['own_palace', 'opposite_palace', 'tam_phuong_tu_chinh']
                    : functionId === 'tat_ach'
                        ? ['menh_palace', 'own_palace']
                        : ['own_palace'],
                precedenceEffect: 'NONE',
            },
            gaps: evidence.length ? gaps : [{ code: 'NO_RELEASED_READING_IN_PALACE', textVi: GAP_TEXT_VI }, ...gaps],
            generalKnowledgeRefs: generalKnowledgeRefs(palace, supportingRuntime),
            method: 'NONE', interpretation: null, publication: PUBLICATION,
        };
    });
    const byFn = Object.fromEntries(palaces.map((p) => [p.functionId, p]));
    for (const p of palaces) p.tamPhuongTuChinhLinkage = buildTamPhuongTuChinhLinkage(byFn, p.functionId);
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
    const tamHopOfMenh = byFn.menh?.structure?.relations?.tamHop ?? [];
    const menhThanCuc = buildMenhThanCuc(chart, byFn);
    const builtEvidenceIndex = buildEvidenceIndex(palaces, crossPalace, { menhThanCuc: [...menhThanCuc.menh.evidenceIds, ...menhThanCuc.than.evidenceIds],
        phucTaiQuan: ['menh', 'phuc_duc', 'tai_bach', 'quan_loc'].flatMap((fn) => byFn[fn].evidence.map((e) => e.evidenceId)) }, alsoSurfaced);
    const wave5ControlledSynthesis = buildWave5ControlledSynthesis({
        chart,
        palaces,
        byFn,
        formationLinkage,
        evidenceIndex: builtEvidenceIndex,
        active,
        releasedFormations,
        authority,
    });
    const vcdStructuralEvidence = evaluateSharedVcdD51A(chart, authority);
    const axes6Plus1 = buildSixPlusOneAxesGeometry(chart, byFn);
    const d4Entailment = buildD4EntailmentBridge({
        chart,
        palaces,
        evidenceIndex: builtEvidenceIndex,
        unresolvedAndCountervailing: wave5ControlledSynthesis.unresolvedAndCountervailing,
        axes6Plus1,
        vcdStructuralEvidence,
        authority,
    });
    const phase4WholeChartIntelligence = buildPhase4WholeChartIntelligence({
        chart,
        birth,
        palaces,
        evidenceIndex: builtEvidenceIndex,
        formationLinkage,
        vcdStructuralEvidence,
        axes6Plus1,
        d4Entailment,
        authority,
    });
    const d4TraceableSummary = buildD4TraceableSummary({
        palaces,
        evidenceIndex: builtEvidenceIndex,
        unresolvedAndCountervailing: wave5ControlledSynthesis.unresolvedAndCountervailing,
        d4Entailment,
        vcdStructuralEvidence,
        axes6Plus1,
        phase4Intelligence: phase4WholeChartIntelligence,
        authority,
    });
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
        phucTaiQuanLinkage: wave5ControlledSynthesis.phucTaiQuan,
        tamPhuongTuChinhLinkage: wave5ControlledSynthesis.tamPhuongTuChinh,
        formationLinkage: (({ palaceLinks, ...rest }) => rest)(formationLinkage),
        evidenceIndex: builtEvidenceIndex,
        attributionSummary: buildAttributionSummary(builtEvidenceIndex),
        evidenceAttribution: wave5ControlledSynthesis.evidenceAttribution,
        countervailingGroups: palaces.flatMap((p) => p.groups.countervailing),
        unresolvedAndCountervailing: wave5ControlledSynthesis.unresolvedAndCountervailing,
        unresolvedDisclosures: wave5ControlledSynthesis.unresolvedDisclosures,
        sections: wave5ControlledSynthesis.sections,
        evidenceUnits: wave5ControlledSynthesis.evidenceUnits,
        temporalBoundary: wave5ControlledSynthesis.temporalBoundary,
        fourLayerIsolation: wave5ControlledSynthesis.fourLayerIsolation,
        d4GovernanceGuard: wave5ControlledSynthesis.d4GovernanceGuard,
        d4ContractBoundary: wave5ControlledSynthesis.d4ContractBoundary,
        controlledSynthesisPolicy: wave5ControlledSynthesis.controlledSynthesisPolicy,
        wave5ControlledSynthesis,
        vcdStructuralEvidence,
        axes6Plus1,
        d4Entailment,
        d4TraceableSummary,
        phase4WholeChartIntelligence,
        sectionLabelsVi: SECTION_LABELS_VI,
        gaps: palaces.filter((p) => !p.evidence.length).map((p) => ({ functionId: p.functionId, textVi: GAP_TEXT_VI })),
        unresolvedDisclosed: palaces.flatMap((p) => p.groups.unresolved.map((u) => ({ functionId: p.functionId, ...u }))),
        periodDependent: [], periodDependentReason: 'NO_RELEASED_TEMPORAL_UNIT',
        temporalReadiness: buildTemporalReadiness(active, DK.D7_LN1),
        limitations: buildFourLayerLimitations(palaces, formationLinkage, active),
        domain: {
            activeDecisions: active,
            // MDC-D4/1#D4-A is the staged AUTHORITY_V2 key for D4-SYNTHESIS-METHOD/v1; MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1 governs Bridges A/B/C.
            d4: {
                contract: 'D4-SYNTHESIS-METHOD/v1',
                decision: DK.D4_A,
                status: keyStatus(DK.D4_A),
                entailment: { contract: 'MDC-D4-ENTAIL/1', decision: DK.D4_ENTAILMENT_V1, status: keyStatus(DK.D4_ENTAILMENT_V1) },
            },
            d2: {
                contract: 'D2-FORMATION-AUTHORITY/v1',
                struct: { decision: DK.D2_STRUCT, status: keyStatus(DK.D2_STRUCT) },
                digest: { decision: DK.D2_DIGEST, status: keyStatus(DK.D2_DIGEST) },
                unit: { decision: DK.D2_UNIT, status: keyStatus(DK.D2_UNIT) },
            },
            d5: {
                contract: 'D5-VCD-BORROWING/v1',
                status: 'UNRESOLVED_D5',
                d51a: {
                    contract: 'MDC-D5/1',
                    decision: DK.D5_1A,
                    scope: 'D5-S1_TU_TUC_ONLY',
                    status: keyStatus(DK.D5_1A),
                    authorityActive: vcdStructuralEvidence.authorityActive,
                },
            },
            d7: { contract: 'MDC-D7/1', decision: DK.D7_LN1, status: keyStatus(DK.D7_LN1) },
            supporting: {
                supCtx: {
                    contract: 'MDC-SUPCTX/1',
                    ex1: keyStatus(DK.SUP_EX1),
                    zone: keyStatus(DK.SUP_ZONE),
                    solo: keyStatus(DK.SUP_SOLO),
                    xiangSheng: keyStatus(DK.SUP_XIANGSHENG),
                },
                supBr: { contract: 'MDC-SUPBR/1', status: keyStatus(DK.SUP_BR) },
                supGrp: { contract: 'MDC-SUPGRP/1', decision: 'MDC-SUPGRP/1#SUP-GRP', status: keyStatus('MDC-SUPGRP/1#SUP-GRP') },
                supSet: {
                    contract: 'MDC-SUPSET/1',
                    ji: keyStatus('MDC-SUPSET/1#SUP-JI'),
                    sisha: keyStatus('MDC-SUPSET/1#SUP-SISHA'),
                    sha: keyStatus('MDC-SUPSET/1#SUP-SHA'),
                },
            },
            // Scoped: each authority has its own key and scope. A key being active never decides a chart-dependent leaf (leafOutcome).
            brightness: {
                menh: { authority: BRIGHTNESS_AUTHORITY.MENH_D1, decision: DK.D1, scope: ['menh'], status: keyStatus(DK.D1) },
                menhDayNight: { authority: BRIGHTNESS_AUTHORITY.MENH_D1_DN, decision: DK.DN_COMBINED, requires: [DK.D1], scope: ['menh'], stars: ['thai_duong'], status: keyStatus(DK.DN_COMBINED) },
                palaces: { authority: BRIGHTNESS_AUTHORITY.PALACE_P2BR, decision: DK.P2_BR, scope: 'NON_MENH_FUNCTION_PALACES', excludes: ['menh'], status: keyStatus(DK.P2_BR) },
                palaceDayNight: { authority: BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN, decision: DK.P2_BR_DN, requires: [DK.P2_BR], scope: [...P2BR_DN_PALACES], stars: ['thai_duong'], status: keyStatus(DK.P2_BR_DN) },
                displayLabels: { decision: DK.P2_D6_LABELS, status: keyStatus(DK.P2_D6_LABELS), displayWired: false, interpretiveEffect: 'NONE' },
                leafOutcome: 'PER_PALACE_STAR_UNIT_LEAF',
            },
        },
        method: 'NONE', interpretation: null, publication: PUBLICATION,
    };
    const body = {
        schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, audience: 'PRIVATE_INTERNAL', publication: PUBLICATION,
        schoolId: chart.schoolId ?? null, palaces, wholeChart, wave5ControlledSynthesis,
        vcdStructuralEvidence, d4Entailment, d4TraceableSummary, phase4WholeChartIntelligence,
        sections: wave5ControlledSynthesis.sections,
        evidenceUnits: wave5ControlledSynthesis.evidenceUnits,
        temporalBoundary: wave5ControlledSynthesis.temporalBoundary,
        fourLayerIsolation: wave5ControlledSynthesis.fourLayerIsolation,
    };
    return deepFreeze({ ...body, synthesisDigest: sha256(body) });
}

function optData(rawOpts, key, fallback = undefined) {
    if (!isPlainRecord(rawOpts)) return fallback;
    const d = ownData(rawOpts, key);
    return d.found && d.data && d.value !== undefined ? d.value : fallback;
}

function decisionKeys(raw) {
    const copy = synthesisData(raw);
    return Array.isArray(copy) && copy.every((key) => typeof key === 'string') ? copy : null;
}

function runtimeMethods(raw, required, optional = []) {
    if (!isPlainRecord(raw)) return null;
    const methods = {};
    for (const key of [...required, ...optional]) {
        const d = ownData(raw, key);
        if (!d.found && !required.includes(key)) continue;
        if (!d.data || typeof d.value !== 'function' || types.isProxy(d.value)) return null;
        methods[key] = (...args) => Reflect.apply(d.value, raw, args);
    }
    return methods;
}

function selectRuntime(raw) {
    return runtimeMethods(raw, ['interpretIdentified', 'authorizedSelections'],
        ['activeDecisionIds', 'interpretCastIdentified', 'prepareCast']);
}

function resolveChartAndBirthInput(chartOrInput, options = {}) {
    if (!isPlainRecord(chartOrInput)) return { chart: null, cast: null, birth: null, calendarCertainty: null };
    const topPalaces = ownData(chartOrInput, 'palaces');
    const nestedChart = ownData(chartOrInput, 'chart');
    const nestedNormalized = ownData(chartOrInput, 'normalizedChart');
    // A supplied-but-malformed chart is not a request to silently recast from the input.
    const expectsChart = topPalaces.found || nestedChart.found || nestedNormalized.found;
    const candidateChart = topPalaces.found ? chartOrInput
        : nestedChart.found ? nestedChart.value
            : nestedNormalized.found ? nestedNormalized.value : null;
    const rawChart = isPlainRecord(candidateChart) ? synthesisData(candidateChart) : null;
    let chart = hasCompleteSynthesisPalaceRing(rawChart) ? rawChart : null;
    let cast = null;
    let birth = null;
    let calendarCertainty = null;
    const optInput = optData(options, 'input', undefined);
    const rawChartInput = optData(candidateChart, 'input', null);
    const candidateInput = optInput !== undefined ? optInput : (expectsChart ? rawChartInput : chartOrInput);
    const inputSnap = isPlainRecord(candidateInput)
        ? snapshotData(candidateInput, { nodes: 128, depth: 4, keys: 32, string: 1024, allowUndefined: true })
        : { ok: false };
    if (inputSnap.ok && isPlainRecord(inputSnap.value)) {
        const parsed = validateChartInput(inputSnap.value);
        if (parsed.ok) {
            const { day, month, year, hour, gender } = parsed.value;
            birth = { day, month, year, hour, gender };
            const conversion = convertB3(birth);
            calendarCertainty = conversion.ok ? conversion.calendar.certainty : 'UNCOMPUTED';
            if (!expectsChart && calendarCertainty === 'COMPUTED') {
                cast = normalizedChartCastOf({ ...birth, name: '' });
                chart = cast?.chart ?? null;
            }
        }
    }
    return { chart, cast, birth, calendarCertainty };
}

function formationEvaluatorOption(options, fallback) {
    const evaluator = optData(options, 'formationEvaluator', undefined) ?? fallback;
    return typeof evaluator === 'function' && !types.isProxy(evaluator) ? evaluator : null;
}

function optionAuthority(options) {
    const auth = ownData(options, 'authority');
    const cap = ownData(options, 'capability');
    const choice = auth.found ? auth : cap;
    return { explicit: choice.found, value: choice.data ? choice.value ?? null : null };
}

/**
 * Synchronous chart-to-authorized-reading M6/M7 synthesis builder over a cast chart or birth input.
 * Accepts `{ runtime }` or `{ v3Runtime }` in options.
 */
export function buildReleasedChartSynthesis(chartData, options = {}) {
    if (!isPlainRecord(chartData)) return refused('INVALID_CHART_INPUT');
    try {
        const { chart, cast, birth, calendarCertainty } = resolveChartAndBirthInput(chartData, options);
        if (!birth) return refused('INVALID_CHART_INPUT');
        if (calendarCertainty !== 'COMPUTED') return refused('NOT_EVALUABLE_CALENDAR');
        if (!chart) return refused('NOT_EVALUABLE_CHART');
        const requestedRuntime = optData(options, 'v3Runtime', undefined) ?? optData(options, 'runtime', undefined);
        const v3Runtime = selectRuntime(requestedRuntime !== undefined
            ? requestedRuntime
            : inertV3Runtime(optData(options, 'activeDecisions', undefined)));
        if (!v3Runtime) return refused('RUNTIME_UNAVAILABLE');
        return evaluateChartSynthesisSync(chart, birth, {
            v3Runtime,
            supportingRuntime: runtimeMethods(optData(options, 'supportingRuntime', null), ['entry']),
            formationEvaluator: formationEvaluatorOption(options, getCachedFormationEvaluator()),
            releasedFormations: synthesisData(optData(options, 'releasedFormations', []), []),
            cast,
            authority: isPlainRecord(options) ? optionAuthority(options).value : null,
        });
    } catch {
        return refused('SYNTHESIS_FAILED');
    }
}

/**
 * Deterministic Wave 5 helper returning the controlled M6 synthesis readiness structure for a cast chart,
 * a birth input, or an already-built synthesis DTO.
 */
export function buildControlledM6SynthesisReadiness(chartOrInput, options = {}) {
    const active = decisionKeys(optData(options, 'activeDecisions', undefined));
    const releasedFormations = synthesisData(optData(options, 'releasedFormations', []), []);
    const fallback = (chart = { palaces: [] }, decisions = null) =>
        deepFreeze(buildWave5ControlledSynthesis({ chart, active: decisions, releasedFormations }));
    if (isPlainRecord(chartOrInput)) {
        const wc = optData(chartOrInput, 'wholeChart', null);
        const existing = optData(wc, 'wave5ControlledSynthesis', null) ?? optData(chartOrInput, 'wave5ControlledSynthesis', null);
        const ready = synthesisData(existing);
        if (isPlainRecord(ready) && ready.publication === PUBLICATION && ready.method === 'NONE' && ready.interpretation === null
            && ready.fourLayerIsolation?.schema === FOUR_LAYER_ISOLATION_SCHEMA
            && ready.temporalBoundary?.schema === TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA
            && ready.temporalBoundary?.temporalProseAllowed === false
            && ready.d4GovernanceGuard?.unrestrictedProseAllowed === false
            && ready.d4GovernanceGuard?.numericScoringAllowed === false
            && ready.d4GovernanceGuard?.polarityNettingAllowed === false) {
            return deepFreeze(ready);
        }
    }
    try {
        const { chart, cast, birth, calendarCertainty } = resolveChartAndBirthInput(chartOrInput, options);
        if (!birth || calendarCertainty !== 'COMPUTED' || !chart) return fallback(undefined, active ?? []);
        const requestedRuntime = optData(options, 'v3Runtime', undefined) ?? optData(options, 'runtime', undefined);
        const v3Runtime = selectRuntime(requestedRuntime !== undefined ? requestedRuntime : inertV3Runtime(active));
        if (!v3Runtime) return fallback(chart, active);
        const evaluated = evaluateChartSynthesisSync(chart, birth, {
            v3Runtime,
            supportingRuntime: runtimeMethods(optData(options, 'supportingRuntime', null), ['entry']),
            formationEvaluator: formationEvaluatorOption(options, getCachedFormationEvaluator()),
            releasedFormations,
            cast,
            authority: isPlainRecord(options) ? optionAuthority(options).value : null,
        });
        return evaluated.ok ? evaluated.wave5ControlledSynthesis : fallback(chart);
    } catch {
        return fallback();
    }
}

/**
 * Builds the private synthesis for one birth input. Options inject runtimes (tests, alternative release sets); the defaults
 * are the server's own runtime-authorized loaders. Returns a deep-frozen DTO; never throws for chart or runtime problems.
 */
export async function buildReleasedSynthesis(input, options = {}) {
    const inputSnap = isPlainRecord(input)
        ? snapshotData(input, { nodes: 128, depth: 4, keys: 32, string: 1024, allowUndefined: true })
        : { ok: false };
    const parsed = inputSnap.ok && isPlainRecord(inputSnap.value) ? validateChartInput(inputSnap.value) : { ok: false };
    if (!parsed.ok) return refused('INVALID_CHART_INPUT');
    try {
        const requestedRuntime = optData(options, 'v3Runtime', undefined) ?? optData(options, 'runtime', undefined);
        const runtimes = requestedRuntime !== undefined
            ? { v3Runtime: requestedRuntime, supportingRuntime: optData(options, 'supportingRuntime', null) }
            : await defaultRuntimes();
        const v3Runtime = selectRuntime(runtimes.v3Runtime);
        if (!v3Runtime) return refused('RUNTIME_UNAVAILABLE');
        const { day, month, year, hour, gender } = parsed.value;
        const birth = { day, month, year, hour, gender };
        const conversion = convertB3(birth);
        if (!conversion.ok || conversion.calendar.certainty !== 'COMPUTED') return refused('NOT_EVALUABLE_CALENDAR');
        const cast = normalizedChartCastOf({ ...birth, name: '' });
        const chart = cast?.chart;
        if (!chart?.ok || chart.palaces.length !== 12) return refused('NOT_EVALUABLE_CHART');
        const fallbackEvaluator = await defaultFormationEvaluator().catch(() => null);
        const plainOptions = isPlainRecord(options);
        const auth = plainOptions ? optionAuthority(options) : { explicit: false, value: null };
        const authority = auth.explicit ? auth.value
            : (plainOptions && requestedRuntime === undefined ? getCachedPublishedDomainAuthority() : null);
        return evaluateChartSynthesisSync(chart, birth, {
            v3Runtime,
            supportingRuntime: runtimeMethods(runtimes.supportingRuntime, ['entry']),
            formationEvaluator: formationEvaluatorOption(options, fallbackEvaluator),
            releasedFormations: synthesisData(optData(options, 'releasedFormations', []), []),
            cast,
            authority,
        });
    } catch {
        return refused('SYNTHESIS_FAILED');
    }
}
