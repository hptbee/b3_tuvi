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
import { getCachedPublishedDomainAuthority, grantedAuthorityKeys, decisionLanes } from '../knowledge/semantics/domainContracts/publishedAuthority.js';
import { interpretChart } from './pipeline.js';
import { publicAnalysis } from './publicAnalysis.js';
import { GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, PALACE_LABELS_VI, SUMMARY_SECTION_LABELS_VI, D4_GOVERNANCE_GUARD,
    TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA, FOUR_LAYER_ISOLATION_SCHEMA, VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
    SIX_PLUS_ONE_AXES_SCHEMA, D4_ENTAILMENT_BRIDGE_SCHEMA, D4_TRACEABLE_SUMMARY_SCHEMA,
    PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA, CONTROLLED_SEVEN_THEMES_SCHEMA,
    SEVEN_THEME_IDS, SEVEN_THEME_LABELS_VI, SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI, ELEVEN_SYNTHESIS_DOMAIN_IDS, SYNTH_AXIS_IDS, D4_SUMMARY_V1_KEY,
    OD_MAJ_DERIVED_01_KEY, OD_MAJ_DERIVED_UNIT_IDS, classifyUnitRuleBasis,
    countervailingGroup, buildEvidenceIndex, buildAttributionSummary,
    buildMenhThanCuc, buildPhucTaiQuanLinkage, buildTamPhuongTuChinhLinkage, buildTemporalReadiness, buildFourLayerLimitations,
    buildFormationLinkage, buildControlledFormationLinkage, buildEvidenceAttribution, buildUnresolvedAndCountervailing,
    buildD4ContractBoundary, buildTemporalBoundaryDisclosure, buildFourLayerIsolationSummary, attachVerifiedStructuralDiagnostics,
    buildSixPlusOneAxesGeometry, buildD4EntailmentBridge, buildD4TraceableSummary, authorizePublicD4Summary,
    buildControlledSevenThemesSynthesis, buildPhase4WholeChartIntelligence,
    buildWave5ControlledSynthesis, defaultFormationEvaluator, getCachedFormationEvaluator,
    evaluateTrustedReleasedFormationsOnChart,
    hasCompleteSynthesisPalaceRing, synthesisData, CLOSED_CROSS_SCHOOL_OUTPUT,
    TRUSTED_FORMATION_DEFINITIONS_BY_ID, matchTrustedReleasedFormation, v2ActiveStagedKeys } from './releasedSynthesisSections.js';

export const RELEASED_SYNTHESIS_SCHEMA = 'b3.private-released-synthesis/1';
/** The only Vietnamese this layer authors: a fixed gap marker, never a reading. */
export const GAP_TEXT_VI = 'Chưa có luận giải được phát hành.';
export {
    GROUP_LABELS_VI, SECTION_LABELS_VI, POLARITY_LABELS_VI, PALACE_LABELS_VI, SUMMARY_SECTION_LABELS_VI, D4_GOVERNANCE_GUARD,
    TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA, FOUR_LAYER_ISOLATION_SCHEMA, VERIFIED_STRUCTURAL_DIAGNOSTICS_SCHEMA,
    SIX_PLUS_ONE_AXES_SCHEMA, D4_ENTAILMENT_BRIDGE_SCHEMA, D4_TRACEABLE_SUMMARY_SCHEMA,
    PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA, CONTROLLED_SEVEN_THEMES_SCHEMA,
    SEVEN_THEME_IDS, SEVEN_THEME_LABELS_VI, SEVEN_THEME_STATIC_SUMMARY_TEMPLATES_VI, ELEVEN_SYNTHESIS_DOMAIN_IDS, SYNTH_AXIS_IDS, D4_SUMMARY_V1_KEY,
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
export const OD_CT13_01_PALACES = Object.freeze(['huynh_de', 'tu_tuc', 'tat_ach']);
export function brightnessAuthorityOf(functionId, starId, active) {
    active = decisionKeys(active);
    const known = active !== null, keys = new Set(active);
    const menh = functionId === 'menh', dn = starId === 'thai_duong';
    let authority, decisions, scopeReason = null;
    if (menh) {
        authority = dn ? BRIGHTNESS_AUTHORITY.MENH_D1_DN : BRIGHTNESS_AUTHORITY.MENH_D1;
        decisions = dn ? [DK.D1, DK.DN_COMBINED] : [DK.D1];
    } else if (dn && P2BR_DN_PALACES.includes(functionId)) {
        authority = BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN;
        decisions = [DK.P2_BR, DK.P2_BR_DN];
    } else if (dn && OD_CT13_01_PALACES.includes(functionId)) {
        authority = BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN;
        decisions = [DK.P2_BR, DK.P2_BR_DN, DK.OD_CT13_01];
    } else if (dn) {
        authority = BRIGHTNESS_AUTHORITY.NONE; decisions = []; scopeReason = 'DN_GRADE_OPEN';
    } else {
        authority = BRIGHTNESS_AUTHORITY.PALACE_P2BR;
        decisions = [DK.P2_BR];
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

/** A brightness decision key a served unit may legitimately rest on in this function palace (Mệnh: D-1 only; elsewhere: P2-BR / OD-CT13-01 only). */
const brightnessKeyOutOfScope = (functionId, key) => (functionId === 'menh' ? (key.startsWith('MDC-P2BR/') || key === DK.OD_CT13_01)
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
    // P8D-04: VCD Mệnh flanking formation parity with selection /2 and chart /2.
    // Evaluates only authorized flanking Mệnh anchor stars when Mệnh has no chính tinh, accepting
    // formation_peer items scoped to 'menh' only without mutating palace occupancy or leaking withheld records.
    const hasChinhTinh = palace.stars.some((s) => s.category === 'chinh_tinh');
    if (palace.functionId === 'menh' && !hasChinhTinh && typeof v3Runtime.authorizedVcdFlankingMenhStars === 'function') {
        const occupiedStarIds = new Set(palace.stars.map((s) => s.starId));
        const flankingStars = synthesisData(v3Runtime.authorizedVcdFlankingMenhStars());
        let authorizedMenhFormationStars = null;
        if (typeof v3Runtime.authorizedFormationSelections === 'function') {
            const formSels = synthesisData(v3Runtime.authorizedFormationSelections());
            if (Array.isArray(formSels)) {
                authorizedMenhFormationStars = new Set(
                    formSels.filter((sel) => sel?.palaceId === 'menh' && typeof sel?.starId === 'string').map((sel) => sel.starId),
                );
            }
        }
        if (Array.isArray(flankingStars)) {
            const seenFlanking = new Set();
            for (const starId of flankingStars) {
                if (typeof starId !== 'string' || !starId || occupiedStarIds.has(starId) || seenFlanking.has(starId)) continue;
                seenFlanking.add(starId);
                if (!authorized.has(`${starId}|menh`)) continue;
                if (authorizedMenhFormationStars && !authorizedMenhFormationStars.has(starId)) continue;
                const selection = { starId, palaceId: 'menh' };
                const result = synthesisData(useCastFastPath
                    ? v3Runtime.interpretCastIdentified(cast, 'COMPUTED', selection, preparedChart)
                    : v3Runtime.interpretIdentified(input, selection));
                if (!result) throw Error('INVALID_RUNTIME_RESULT');
                const { response, served, undetermined, traceStatus } = result;
                if (traceStatus && traceStatus !== 'COMPLETE') {
                    unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId, traceStatus });
                }
                if (response.availability === 'released') {
                    response.interpretations.forEach((content, i) => {
                        if (content?.regime !== 'formation_peer' || content?.palace !== 'menh') return;
                        const id = served[i];
                        if (!id) return;
                        const outOfScope = (id.servedUnder ?? []).filter((k) => brightnessKeyOutOfScope('menh', k));
                        if (outOfScope.length) {
                            unresolved.push({ kind: 'BRIGHTNESS_AUTHORITY_SCOPE_MISMATCH', starId, unitId: id.unitId, decisions: outOfScope });
                        }
                        if (seen.has(id.unitId)) {
                            alsoSurfaced.push({ evidenceId: `unit:${id.unitId}`, functionId: 'menh', starId });
                            return;
                        }
                        seen.add(id.unitId);
                        evidence.push(evidenceItem(id, content, 'phu_tinh', 'menh'));
                    });
                } else if (response.availability === 'not_evaluable') {
                    unresolved.push({ kind: 'SELECTION_NOT_EVALUABLE', starId });
                }
                for (const u of undetermined) {
                    unresolved.push({ kind: 'AUTHORIZED_RECORD_UNDETERMINED', starId, unitId: u.unitId, contentDigest: u.contentDigest });
                }
            }
        }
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

const TRUSTED_INTERNAL_CASTS = new WeakSet();

function createTrustedCast(birth) {
    const raw = normalizedChartCastOf({ ...birth, name: '' });
    if (!raw || !isPlainRecord(raw.chart) || !hasCompleteSynthesisPalaceRing(raw.chart) || !isPlainRecord(raw.calculationIdentity)) {
        return null;
    }
    const frozenCast = deepFreeze({ chart: raw.chart, calculationIdentity: raw.calculationIdentity });
    TRUSTED_INTERNAL_CASTS.add(frozenCast);
    return frozenCast;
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
    const hasTrustedPreCast = isPlainRecord(cast) && TRUSTED_INTERNAL_CASTS.has(cast);
    const effectiveCast = typeof v3Runtime.interpretCastIdentified === 'function'
        ? (hasTrustedPreCast ? cast : createTrustedCast(birth))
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
                palaceDayNight: {
                    authority: BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN,
                    decision: DK.P2_BR_DN,
                    requires: [DK.P2_BR],
                    scope: [...P2BR_DN_PALACES],
                    stars: ['thai_duong'],
                    status: keyStatus(DK.P2_BR_DN),
                    ct13Extension: {
                        decision: DK.OD_CT13_01,
                        requires: [DK.P2_BR, DK.P2_BR_DN, DK.OD_CT13_01],
                        scope: [...OD_CT13_01_PALACES],
                        stars: ['thai_duong'],
                        status: keyStatus(DK.OD_CT13_01),
                    },
                },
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

const M6_PRESENTATION_HOLDS = Object.freeze({ publication: PUBLICATION, method: 'NONE', interpretation: null });
const D4_CLOSED_BOUNDARY = Object.freeze(buildD4ContractBoundary());
const D4_NO_EVALUATIVE_OUTPUT = Object.freeze({
    publication: PUBLICATION, method: 'NONE', scoring: 'NONE', netting: false, winner: null, winnerProfileId: null, eligibleForText: false,
});
const D4_NO_PUBLIC_OUTPUT = Object.freeze({
    ...D4_NO_EVALUATIVE_OUTPUT, editorialRelease: PUBLICATION, interpretationAllowed: false, publicExposure: false,
    numericScoring: 'FORBIDDEN', definitePredictionsAllowed: false, datedEventPredictionsAllowed: false,
});
const D4_WITHHELD_SUMMARY = Object.freeze({ availability: 'withheld', interpretation: null, method: 'NONE' });
const m6HasFields = (record, fields) => isPlainRecord(record) && Object.entries(fields).every(([key, expected]) => {
    const d = Object.getOwnPropertyDescriptor(record, key);
    return d?.enumerable && Object.hasOwn(d, 'value') && d.value === expected;
});
const m6HasExactFields = (record, fields) => m6HasFields(record, fields)
    && Reflect.ownKeys(record).length === Object.keys(fields).length;

/**
 * Validate the published DTO contract, not caller-provided booleans. Runtime-reported structural
 * statuses and capability-gated D4 entailment are different channels, but all duplicates of
 * either must agree. An actual authority capability is a ceiling, never a reason to fill in a
 * missing claim or open a public summary. This helper reads only known own data fields.
 */
export function hasConsistentM6SynthesisGovernance(synthesis, authority = null, allowReadinessWrapper = false) {
    if (!isPlainRecord(synthesis)) return false;
    const staged = v2ActiveStagedKeys(authority);
    const stageFlag = (flag, key) => flag === false || (flag === true && staged.has(key));
    const wc = optData(synthesis, 'wholeChart', null);
    const rootWave = optData(synthesis, 'wave5ControlledSynthesis', null);
    const chartWave = optData(wc, 'wave5ControlledSynthesis', null);
    const full = ownData(synthesis, 'schema').found || ownData(synthesis, 'wholeChart').found;
    if (full) {
        if (!m6HasFields(synthesis, { schema: RELEASED_SYNTHESIS_SCHEMA, ok: true, audience: 'PRIVATE_INTERNAL', publication: PUBLICATION })
            || !m6HasFields(wc, M6_PRESENTATION_HOLDS) || !isPlainRecord(rootWave) || !isPlainRecord(chartWave)) return false;
    } else if (!allowReadinessWrapper || !isPlainRecord(rootWave)
        || (ownData(synthesis, 'publication').found && !m6HasFields(synthesis, { publication: PUBLICATION }))) {
        return false;
    }

    const canonicalWave = chartWave ?? rootWave;
    const boundary = optData(canonicalWave, 'd4ContractBoundary');
    const d4Active = optData(boundary, 'd4Active');
    const entailmentActive = optData(boundary, 'entailmentActive');
    const summaryActive = optData(boundary, 'summaryActive', false);
    const status = optData(boundary, 'status');
    if (!stageFlag(d4Active, DK.D4_A) || !stageFlag(entailmentActive, DK.D4_ENTAILMENT_V1)
        || !stageFlag(summaryActive, D4_SUMMARY_V1_KEY)
        || optData(boundary, 'publicSummaryAuthorized') !== Boolean(d4Active && entailmentActive && summaryActive)
        || (d4Active ? status !== 'ACTIVE' : !['UNKNOWN_NO_CAPABILITY', 'NOT_ADOPTED'].includes(status))) return false;
    const expectedBoundary = {
        ...D4_CLOSED_BOUNDARY, d4Active, status, entailmentActive,
        entailmentContractStatus: entailmentActive ? 'ACTIVE' : 'NOT_ADOPTED',
        summaryActive,
        summaryContractStatus: summaryActive ? 'ACTIVE' : 'NOT_ADOPTED',
        publicSummaryAuthorized: Boolean(d4Active && entailmentActive && summaryActive),
    };

    const isPlainArray = (value) => !types.isProxy(value) && Array.isArray(value)
        && Object.getPrototypeOf(value) === Array.prototype;
    const d7Adopted = optData(optData(canonicalWave, 'temporalBoundary'), 'd7Adopted');
    const isolation = optData(canonicalWave, 'fourLayerIsolation');
    const isolated3 = optData(isolation, 'layer3FormationsAndTemporal');
    const formationsStatus = optData(isolated3, 'formationsStatus');
    const d2Adopted = formationsStatus === 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS'
        || formationsStatus === 'AUTHORITY_ACTIVE_LINKED_UNITS';
    const canonicalLinkage = optData(optData(canonicalWave, 'sections'), 'formationLinkage');
    const canonicalLinked = optData(canonicalLinkage, 'linkedFormations');
    const canonicalLinkedCount = isPlainArray(canonicalLinked)
        ? ownData(canonicalLinked, 'length').value
        : -1;
    if (!Number.isSafeInteger(canonicalLinkedCount) || canonicalLinkedCount < 0) return false;
    const expectedReleasedFormationCount = d2Adopted && optData(canonicalLinkage, 'status') === 'ACTIVE_LINKED'
        ? canonicalLinkedCount
        : 0;
    const expectedFormationsStatus = !d2Adopted
        ? 'WITHHELD_PENDING_MDC_D2_1'
        : (expectedReleasedFormationCount > 0 ? 'AUTHORITY_ACTIVE_LINKED_UNITS' : 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    const isolatedD4Adopted = optData(optData(isolation, 'layer4CrossSchoolExperimental'), 'd4Adopted');
    if (!stageFlag(d7Adopted, DK.D7_LN1) || !stageFlag(isolatedD4Adopted, DK.D4_A)
        || (d2Adopted && ![DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT].every((key) => staged.has(key)))
        || (!d2Adopted && formationsStatus !== 'WITHHELD_PENDING_MDC_D2_1')
        || formationsStatus !== expectedFormationsStatus) return false;
    const exactStringList = (array, expected) => !types.isProxy(array) && Array.isArray(array)
        && ownData(array, 'length').value === expected.length
        && expected.every((value, i) => ownData(array, String(i)).value === value);
    const temporalMatches = (node) => m6HasFields(node, {
        schema: TEMPORAL_BOUNDARY_DISCLOSURE_SCHEMA, d7AuthorityKey: DK.D7_LN1, d7Adopted, temporalProseAllowed: false,
    }) && exactStringList(optData(node, 'activeCapabilities'), ['PURE_STRUCTURAL_LIMIT_ANCHORS_ONLY'])
        && exactStringList(optData(node, 'withheldCapabilities'), [
            'DAI_HAN_PROSE', 'TIEU_HAN_PROSE', 'LUU_NIEN_PROSE', 'TEMPORAL_EVENT_PREDICTION',
        ]);
    const isolationMatches = (node) => m6HasFields(node, { schema: FOUR_LAYER_ISOLATION_SCHEMA })
        && m6HasFields(optData(node, 'layer2ReleasedUnits'), { polarityNetting: 'FORBIDDEN', numericScoring: 'FORBIDDEN' })
        && m6HasFields(optData(node, 'layer3FormationsAndTemporal'), {
            formationsStatus,
            temporalStatus: d7Adopted ? 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS' : 'WITHHELD_PENDING_MDC_D7_1',
            releasedFormationCount: expectedReleasedFormationCount, releasedTemporalCount: 0,
        })
        && m6HasFields(optData(node, 'layer4CrossSchoolExperimental'), {
            status: 'ISOLATED_NON_PUBLIC', d4Adopted: isolatedD4Adopted, ...CLOSED_CROSS_SCHOOL_OUTPUT,
        });
    const aliasesMatch = (node) =>
        m6HasExactFields(optData(node, 'd4ContractBoundary'), expectedBoundary)
        && m6HasExactFields(optData(node, 'controlledSynthesisPolicy'), expectedBoundary)
        && m6HasExactFields(optData(node, 'd4GovernanceGuard'), D4_GOVERNANCE_GUARD)
        && temporalMatches(optData(node, 'temporalBoundary'))
        && isolationMatches(optData(node, 'fourLayerIsolation'));
    const d2Specs = [['struct', DK.D2_STRUCT], ['digest', DK.D2_DIGEST], ['unit', DK.D2_UNIT]];
    const d2ValidStatuses = new Set(['UNKNOWN_NO_CAPABILITY', 'NOT_ADOPTED', 'ACTIVE']);
    const d2AuthorityStatuses = (record) => {
        if (!m6HasFields(record, { contract: 'D2-FORMATION-AUTHORITY/v1', proseEligibility: PUBLICATION })) return null;
        const decisions = optData(record, 'decisions');
        if (!isPlainRecord(decisions)) return null;
        const statuses = [];
        for (const [name, key] of d2Specs) {
            const entry = optData(decisions, name);
            if (!m6HasFields(entry, { decision: key })) return null;
            const st = optData(entry, 'status');
            if (!d2ValidStatuses.has(st) || (st === 'ACTIVE' && !staged.has(key))) return null;
            statuses.push(st);
        }
        const unknownCount = statuses.filter((st) => st === 'UNKNOWN_NO_CAPABILITY').length;
        if (unknownCount !== 0 && unknownCount !== statuses.length) return null;
        if (statuses.every((st) => st === 'ACTIVE') !== d2Adopted) return null;
        return statuses;
    };
    const sameStatuses = (a, b) => (a === null && b === null)
        || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => v === b[i]));
    let wrapperD2Statuses;
    let wrapperLinkageSig;
    const extractUnitIds = (list) => {
        if (!isPlainArray(list)) return null;
        const ids = new Set();
        for (let i = 0; i < list.length; i += 1) {
            const el = ownData(list, String(i));
            if (!el.found || !el.data || !isPlainRecord(el.value)) return null;
            const uid = optData(el.value, 'unitId');
            if (typeof uid !== 'string' || !uid.length) return null;
            ids.add(uid);
        }
        return ids;
    };
    const wrapperServedUnitIds = extractUnitIds(optData(rootWave, 'evidenceUnits'));
    const chartWaveServedUnitIds = full ? extractUnitIds(optData(chartWave, 'evidenceUnits')) : null;
    const fullServedUnitIds = full ? extractUnitIds(optData(wc, 'evidenceIndex')) : null;
    const synEvidenceField = full ? ownData(synthesis, 'evidenceUnits') : { found: false };
    const wcEvidenceField = full ? ownData(wc, 'evidenceUnits') : { found: false };
    const synServedUnitIds = synEvidenceField.found ? (synEvidenceField.data ? extractUnitIds(synEvidenceField.value) : null) : undefined;
    const wcServedUnitIds = wcEvidenceField.found ? (wcEvidenceField.data ? extractUnitIds(wcEvidenceField.value) : null) : undefined;
    let cachedReconstructedChart;
    const getReconstructedChart = () => {
        if (cachedReconstructedChart !== undefined) return cachedReconstructedChart;
        cachedReconstructedChart = null;
        if (!full) return null;
        const synPalaces = optData(synthesis, 'palaces');
        if (!isPlainArray(synPalaces) || synPalaces.length !== PALACE_FUNCTION_ORDER.length) return null;
        const reconstructedPalaces = [];
        const byStarId = Object.create(null);
        let menhPalaceId = null;
        let thanPalaceId = null;
        for (let i = 0; i < synPalaces.length; i += 1) {
            const pEl = ownData(synPalaces, String(i));
            if (!pEl.found || !pEl.data || !isPlainRecord(pEl.value)) return null;
            const fnId = optData(pEl.value, 'functionId');
            const st = optData(pEl.value, 'structure');
            if (typeof fnId !== 'string' || !isPlainRecord(st)) return null;
            const branchId = optData(st, 'branchId');
            const branchName = optData(st, 'branchName');
            const isMenh = optData(st, 'isMenh');
            const isThan = optData(st, 'isThan');
            const tuan = optData(st, 'tuan');
            const triet = optData(st, 'triet');
            const rawStars = optData(st, 'stars');
            if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12 || typeof branchName !== 'string') return null;
            if (typeof isMenh !== 'boolean' || typeof isThan !== 'boolean' || typeof tuan !== 'boolean' || typeof triet !== 'boolean') return null;
            if (!isPlainArray(rawStars)) return null;
            const palaceIdStr = String(branchId);
            if (fnId === 'menh') menhPalaceId = branchId;
            if (isThan) thanPalaceId = branchId;
            const stars = [];
            for (let j = 0; j < rawStars.length; j += 1) {
                const sEl = ownData(rawStars, String(j));
                if (!sEl.found || !sEl.data || !isPlainRecord(sEl.value)) return null;
                const starId = optData(sEl.value, 'starId');
                const category = optData(sEl.value, 'category');
                if (typeof starId !== 'string' || !starId.length || typeof category !== 'string') return null;
                const tuHoaCarried = optData(sEl.value, 'tuHoaCarried', null);
                const starObj = {
                    instanceId: starId,
                    starId,
                    palaceId: palaceIdStr,
                    category,
                    list: optData(sEl.value, 'list', null),
                    brightness: optData(sEl.value, 'brightness', null),
                    brightnessStatus: optData(sEl.value, 'brightnessStatus', null),
                    ...(isPlainRecord(tuHoaCarried) ? { association: tuHoaCarried } : {}),
                };
                stars.push(starObj);
                byStarId[starId] = [starObj];
            }
            reconstructedPalaces.push({
                id: palaceIdStr,
                functionId: fnId,
                branchId,
                branchName,
                isMenh,
                isThan,
                isTuan: tuan,
                isTriet: triet,
                stars,
            });
        }
        if (menhPalaceId === null) return null;
        cachedReconstructedChart = {
            ok: true,
            menhPalaceId,
            thanPalaceId,
            palaces: reconstructedPalaces,
            byStarId,
        };
        return cachedReconstructedChart;
    };
    const liveAppliedCache = new Map();
    const isLiveFormationApplied = (definitionId, formationId) => {
        if (liveAppliedCache.has(definitionId)) return liveAppliedCache.get(definitionId) === formationId;
        const chart = getReconstructedChart();
        if (!chart) return false;
        const liveEval = evaluateTrustedReleasedFormationsOnChart(chart, [definitionId]);
        const match = liveEval.status === 'EVALUATED'
            ? liveEval.results.find((r) => r.definitionId === definitionId && r.status === 'APPLIES')
            : null;
        const resolved = match && typeof match.formationId === 'string' ? match.formationId : null;
        liveAppliedCache.set(definitionId, resolved);
        return resolved === formationId;
    };
    const VALID_STRUCTURAL_EVAL_STATUSES = new Set(['EVALUATED', 'NOT_EVALUABLE']);
    const LINKED_FORMATION_KEYS = new Set([
        'formationId', 'definitionId', 'contentDigest', 'citedUnitIds', 'sourceAttribution', 'unsourcedProseAllowed',
    ]);
    const noExtraPublicClaims = (node) => Object.entries({
        publication: PUBLICATION, editorialRelease: PUBLICATION, interpretationAllowed: false, publicExposure: false,
        publicSummaryAuthorized: false, d4SummaryActive: false, numericScoringAllowed: false,
        polarityNettingAllowed: false, temporalProseAllowed: false,
    }).every(([key, expected]) => !ownData(node, key).found || m6HasFields(node, { [key]: expected }))
        && (!ownData(node, 'publicSummary').found || m6HasExactFields(optData(node, 'publicSummary'), D4_WITHHELD_SUMMARY));
    const controlledFormationMatches = (linkage, expectedStatuses = undefined, fullContext = null) => {
        if (!m6HasFields(linkage, {
            interpretationAllowed: false, interpretation: null, d2Active: d2Adopted, unsourcedProseAllowed: false,
        }) || !noExtraPublicClaims(linkage)) return false;
        const linked = optData(linkage, 'linkedFormations');
        const releasedIds = optData(linkage, 'releasedFormationIds');
        const citedIds = optData(linkage, 'citedUnitIds');
        const linkStatus = optData(linkage, 'status');
        const structuralEvalStatus = optData(linkage, 'structuralEvaluationStatus');
        if (!VALID_STRUCTURAL_EVAL_STATUSES.has(structuralEvalStatus)) return false;
        if (fullContext && structuralEvalStatus !== fullContext.status) return false;
        if (!isPlainArray(linked) || !isPlainArray(releasedIds) || !isPlainArray(citedIds)) return false;
        const normalizedLinked = [];
        const expectedCitedOrder = [];
        const expectedCitedSet = new Set();
        if (!d2Adopted) {
            if (linkStatus !== 'INACTIVE_PENDING_D2_AND_RELEASE'
                || linked.length !== 0 || releasedIds.length !== 0 || citedIds.length !== 0) return false;
        } else if (linkStatus === 'INACTIVE_PENDING_D2_AND_RELEASE') {
            if (linked.length !== 0 || releasedIds.length !== 0 || citedIds.length !== 0) return false;
        } else if (linkStatus === 'ACTIVE_LINKED') {
            // A readiness wrapper (!full) carries no wholeChart.formationLinkage.items structural APPLIES proof,
            // so ACTIVE_LINKED must always fail closed outside a verified full synthesis DTO.
            if (!full || structuralEvalStatus !== 'EVALUATED') return false;
            if (fullContext && fullContext.status !== 'EVALUATED') return false;
            if (linked.length === 0 || linked.length !== releasedIds.length) return false;
            if (!fullServedUnitIds || !wrapperServedUnitIds || !chartWaveServedUnitIds) return false;
            const seenDefinitions = new Set();
            for (let i = 0; i < linked.length; i += 1) {
                const el = ownData(linked, String(i));
                const relEl = ownData(releasedIds, String(i));
                if (!el.found || !el.data || !relEl.found || !relEl.data) return false;
                const item = el.value;
                if (!m6HasFields(item, { unsourcedProseAllowed: false }) || !noExtraPublicClaims(item)) return false;
                const itemKeys = Reflect.ownKeys(item);
                if (itemKeys.length !== LINKED_FORMATION_KEYS.size
                    || !itemKeys.every((k) => {
                        if (typeof k !== 'string' || !LINKED_FORMATION_KEYS.has(k)) return false;
                        const desc = Object.getOwnPropertyDescriptor(item, k);
                        return Boolean(desc && desc.enumerable === true && Object.hasOwn(desc, 'value'));
                    })) return false;
                const formationId = optData(item, 'formationId');
                const contentDigest = optData(item, 'contentDigest');
                const sourceAttribution = optData(item, 'sourceAttribution');
                const defField = ownData(item, 'definitionId');
                const itemCited = optData(item, 'citedUnitIds');
                if (typeof formationId !== 'string' || !formationId.length || relEl.value !== formationId) return false;
                if (!defField.found || !defField.data || typeof defField.value !== 'string' || !defField.value.length) return false;
                const definitionId = defField.value;
                const trusted = matchTrustedReleasedFormation({
                    formationId,
                    definitionId,
                    contentDigest,
                    sourceAttribution,
                });
                if (!trusted || seenDefinitions.has(definitionId)) return false;
                seenDefinitions.add(definitionId);
                if (fullContext) {
                    if (fullContext.appliedByDef.get(definitionId) !== formationId) return false;
                    if (!isLiveFormationApplied(definitionId, formationId)) return false;
                }
                if (!isPlainArray(itemCited) || itemCited.length === 0) return false;
                if (synServedUnitIds === null || wcServedUnitIds === null) return false;
                const itemCitedIds = [];
                for (let j = 0; j < itemCited.length; j += 1) {
                    const uEl = ownData(itemCited, String(j));
                    if (!uEl.found || !uEl.data || typeof uEl.value !== 'string' || !uEl.value.length) return false;
                    if (!fullServedUnitIds.has(uEl.value)
                        || !wrapperServedUnitIds.has(uEl.value)
                        || !chartWaveServedUnitIds.has(uEl.value)
                        || (synServedUnitIds && !synServedUnitIds.has(uEl.value))
                        || (wcServedUnitIds && !wcServedUnitIds.has(uEl.value))) return false;
                    itemCitedIds.push(uEl.value);
                    if (!expectedCitedSet.has(uEl.value)) {
                        expectedCitedSet.add(uEl.value);
                        expectedCitedOrder.push(uEl.value);
                    }
                }
                normalizedLinked.push({
                    formationId,
                    definitionId,
                    contentDigest,
                    citedUnitIds: itemCitedIds,
                    sourceAttribution,
                });
            }
            if (citedIds.length !== expectedCitedOrder.length) return false;
            for (let i = 0; i < citedIds.length; i += 1) {
                const cEl = ownData(citedIds, String(i));
                if (!cEl.found || !cEl.data || cEl.value !== expectedCitedOrder[i]) return false;
            }
        } else {
            return false;
        }
        const d2AuthField = ownData(linkage, 'd2Authority');
        if (!d2AuthField.found || !d2AuthField.data) return false;
        let observed;
        if (d2AuthField.value === null) {
            if (full || d2Adopted || structuralEvalStatus !== 'NOT_EVALUABLE') return false;
            observed = null;
        } else {
            observed = d2AuthorityStatuses(d2AuthField.value);
            if (!observed) return false;
        }
        const linkageSig = JSON.stringify({
            status: linkStatus,
            structuralEvaluationStatus: structuralEvalStatus,
            releasedFormationIds: normalizedLinked.map((f) => f.formationId),
            citedUnitIds: expectedCitedOrder,
            linkedFormations: normalizedLinked,
        });
        if (wrapperLinkageSig === undefined) {
            wrapperLinkageSig = linkageSig;
        } else if (linkageSig !== wrapperLinkageSig) {
            return false;
        }
        if (expectedStatuses !== undefined) return sameStatuses(observed, expectedStatuses);
        if (wrapperD2Statuses === undefined) {
            wrapperD2Statuses = observed;
            return true;
        }
        return sameStatuses(observed, wrapperD2Statuses);
    };
    const disclosureMatches = (node) => m6HasFields(node, {
        netting: false, polarityNetting: 'FORBIDDEN', numericScoring: 'FORBIDDEN', bothSidesKept: true, winner: null,
    }) && temporalMatches(optData(node, 'temporalBoundary'));
    const disclosuresMatch = (node) => disclosureMatches(optData(node, 'unresolvedAndCountervailing'))
        && disclosureMatches(optData(node, 'unresolvedDisclosures'));
    const forbiddenWaveSubtrees = [
        'd4TraceableSummary', 'phase4WholeChartIntelligence', 'vcdStructuralEvidence',
        'd4Entailment', 'domain', 'limitations', 'temporalReadiness',
    ];
    const noInjectedWaveSubtrees = (node) => forbiddenWaveSubtrees.every((k) => !ownData(node, k).found);
    const waveSectionNames = ['menhThanCuc', 'phucTaiQuan', 'tamPhuongTuChinh', 'evidenceAttribution'];
    const waveMatches = (node) => {
        const waveSections = optData(node, 'sections');
        return m6HasFields(node, M6_PRESENTATION_HOLDS) && aliasesMatch(node) && noExtraPublicClaims(node)
            && noInjectedWaveSubtrees(node)
            && noExtraPublicClaims(waveSections) && noInjectedWaveSubtrees(waveSections)
            && waveSectionNames.every((k) => !ownData(waveSections, k).found || noExtraPublicClaims(optData(waveSections, k)))
            && disclosuresMatch(node) && disclosuresMatch(waveSections)
            && controlledFormationMatches(optData(node, 'formationLinkage'))
            && controlledFormationMatches(optData(waveSections, 'formationLinkage'));
    };
    if (!noExtraPublicClaims(synthesis) || !waveMatches(rootWave) || (full && (!noExtraPublicClaims(wc) || !waveMatches(chartWave)
        || !aliasesMatch(wc) || !disclosuresMatch(wc) || !noExtraPublicClaims(optData(wc, 'sections'))
        || !disclosuresMatch(optData(wc, 'sections')) || !noExtraPublicClaims(optData(synthesis, 'sections'))
        || !disclosuresMatch(optData(synthesis, 'sections'))
        || !temporalMatches(optData(synthesis, 'temporalBoundary')) || !isolationMatches(optData(synthesis, 'fourLayerIsolation'))))) return false;
    if (!full) return true;

    const entailment = optData(synthesis, 'd4Entailment');
    const d4AActive = optData(entailment, 'd4AActive');
    const d4EntailActive = optData(entailment, 'd4EntailActive');
    if (!stageFlag(d4AActive, DK.D4_A) || !stageFlag(d4EntailActive, DK.D4_ENTAILMENT_V1)) return false;
    const authorityActive = d4AActive && d4EntailActive;
    const domain = optData(wc, 'domain');
    if (!isPlainRecord(domain) || !noExtraPublicClaims(domain)) return false;
    const reported = optData(domain, 'activeDecisions');
    const keys = decisionKeys(reported);
    if (reported !== null && keys === null) return false;
    const on = (key) => keys?.includes(key) === true;
    const decisionStatus = (key) => keys === null ? 'UNKNOWN_NO_CAPABILITY' : on(key) ? 'ACTIVE' : 'INACTIVE';
    const d4 = optData(domain, 'd4');
    const d2 = optData(domain, 'd2');
    const activeAuthority = decisionLanes(authority) ? grantedAuthorityKeys(authority) : new Set();
    // This field claims the complete active inventory, so even otherwise unused names must be
    // unique keys from a real owner-capability lane. Null and an empty list remain distinct.
    if (keys !== null && (new Set(keys).size !== keys.length || keys.some((key) => !activeAuthority.has(key)))) return false;
    const runtimeDecision = (node, key, fields = {}) => (!on(key) || activeAuthority.has(key))
        && m6HasFields(node, { ...fields, status: decisionStatus(key) })
        && noExtraPublicClaims(node);
    if ([DK.D5_1A, DK.D5_MENH_STRUCT_V1, DK.D7_ASSESS_V1].some((key) => on(key) && !staged.has(key))) return false;
    const supporting = optData(domain, 'supporting');
    const supCtx = optData(supporting, 'supCtx');
    const supSet = optData(supporting, 'supSet');
    const supportingSections = [
        [supCtx, 'ex1', DK.SUP_EX1], [supCtx, 'zone', DK.SUP_ZONE], [supCtx, 'solo', DK.SUP_SOLO],
        [supCtx, 'xiangSheng', DK.SUP_XIANGSHENG], [supSet, 'ji', DK.SUP_JI], [supSet, 'sisha', DK.SUP_SISHA],
        [supSet, 'sha', DK.SUP_SHA],
    ];
    if (!isPlainRecord(supporting) || !noExtraPublicClaims(supporting)
        || !supportingSections.every(([node, field, key]) => (!on(key) || activeAuthority.has(key))
            && m6HasFields(node, { [field]: decisionStatus(key) }) && noExtraPublicClaims(node))
        || !runtimeDecision(optData(supporting, 'supBr'), DK.SUP_BR, { contract: 'MDC-SUPBR/1' })
        || !runtimeDecision(optData(supporting, 'supGrp'), DK.SUP_GRP, { contract: 'MDC-SUPGRP/1', decision: DK.SUP_GRP })
        || !m6HasFields(supCtx, { contract: 'MDC-SUPCTX/1' }) || !m6HasFields(supSet, { contract: 'MDC-SUPSET/1' })) return false;
    const brightness = optData(domain, 'brightness');
    const palaceDayNight = optData(brightness, 'palaceDayNight');
    const ct13Extension = optData(palaceDayNight, 'ct13Extension');
    if (!m6HasFields(brightness, { leafOutcome: 'PER_PALACE_STAR_UNIT_LEAF' })
        || !noExtraPublicClaims(brightness)
        || ![['menh', DK.D1, BRIGHTNESS_AUTHORITY.MENH_D1], ['menhDayNight', DK.DN_COMBINED, BRIGHTNESS_AUTHORITY.MENH_D1_DN],
            ['palaces', DK.P2_BR, BRIGHTNESS_AUTHORITY.PALACE_P2BR], ['palaceDayNight', DK.P2_BR_DN, BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN]]
            .every(([name, key, scope]) => runtimeDecision(optData(brightness, name), key, { authority: scope, decision: key }))
        || !runtimeDecision(optData(brightness, 'displayLabels'), DK.P2_D6_LABELS, {
            decision: DK.P2_D6_LABELS, displayWired: false, interpretiveEffect: 'NONE',
        })
        || !exactStringList(optData(optData(brightness, 'menh'), 'scope'), ['menh'])
        || !exactStringList(optData(optData(brightness, 'menhDayNight'), 'scope'), ['menh'])
        || !exactStringList(optData(optData(brightness, 'menhDayNight'), 'requires'), [DK.D1])
        || !exactStringList(optData(optData(brightness, 'menhDayNight'), 'stars'), ['thai_duong'])
        || !m6HasFields(optData(brightness, 'palaces'), { scope: 'NON_MENH_FUNCTION_PALACES' })
        || !exactStringList(optData(optData(brightness, 'palaces'), 'excludes'), ['menh'])
        || !exactStringList(optData(palaceDayNight, 'scope'), P2BR_DN_PALACES)
        || !exactStringList(optData(palaceDayNight, 'requires'), [DK.P2_BR])
        || !exactStringList(optData(palaceDayNight, 'stars'), ['thai_duong'])
        || !runtimeDecision(ct13Extension, DK.OD_CT13_01, { decision: DK.OD_CT13_01 })
        || !exactStringList(optData(ct13Extension, 'requires'), [DK.P2_BR, DK.P2_BR_DN, DK.OD_CT13_01])
        || !exactStringList(optData(ct13Extension, 'scope'), OD_CT13_01_PALACES)
        || !exactStringList(optData(ct13Extension, 'stars'), ['thai_duong'])) return false;
    const phase4Coherence = (phase4) => optData(optData(phase4, 'crossLayerCoherence'), 'layer4ControlledSynthesisAndTemporal');
    const rootPhase4 = optData(synthesis, 'phase4WholeChartIntelligence');
    const phase4OK = optData(rootPhase4, 'ok');
    const phase4D7 = optData(phase4Coherence(rootPhase4), 'd7Ln1Active', false);
    const phase4D2 = optData(optData(rootPhase4, 'formationLifecycle86'), 'd2StructuralKeysActive', false);
    const rootVcd = optData(synthesis, 'vcdStructuralEvidence');
    const vcdAuthorityActive = optData(rootVcd, 'authorityActive');
    const vcdStatus = optData(rootVcd, 'status');
    if (vcdAuthorityActive ? !['BORROWING_CONTEXT_ONLY', 'NOT_APPLICABLE', 'UNRESOLVED'].includes(vcdStatus)
        : vcdStatus !== 'UNRESOLVED_AUTHORITY') return false;
    const d5 = optData(domain, 'd5');
    if (!m6HasFields(d5, { contract: 'D5-VCD-BORROWING/v1', status: 'UNRESOLVED_D5' })
        || !noExtraPublicClaims(d5)
        || !runtimeDecision(optData(d5, 'd51a'), DK.D5_1A, {
            decision: DK.D5_1A, scope: 'D5-S1_TU_TUC_ONLY', authorityActive: vcdAuthorityActive,
        })) return false;
    if (!stageFlag(phase4D7, DK.D7_LN1) || !stageFlag(vcdAuthorityActive, DK.D5_1A)
        || typeof phase4D2 !== 'boolean'
        || (phase4D2 && ![DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT].every((key) => staged.has(key)))) return false;
    const hasStagedAuthority = d4AActive || d4EntailActive || summaryActive || phase4D7 || phase4D2 || vcdAuthorityActive;
    const expectedStatus = d4Active ? 'ACTIVE' : keys === null && !hasStagedAuthority ? 'UNKNOWN_NO_CAPABILITY' : 'NOT_ADOPTED';
    if (status !== expectedStatus || (on(D4_SUMMARY_V1_KEY) && !staged.has(D4_SUMMARY_V1_KEY))
        || d4Active !== (on(DK.D4_A) || d4AActive) || entailmentActive !== (on(DK.D4_ENTAILMENT_V1) || d4EntailActive)
        || isolatedD4Adopted !== on(DK.D4_A) || d7Adopted !== on(DK.D7_LN1)
        || d2Adopted !== [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT].every(on)
        || !m6HasFields(d4, { decision: DK.D4_A, status: decisionStatus(DK.D4_A) })
        || !noExtraPublicClaims(d4)
        || !m6HasFields(optData(d4, 'entailment'), { decision: DK.D4_ENTAILMENT_V1, status: decisionStatus(DK.D4_ENTAILMENT_V1) })
        || !noExtraPublicClaims(optData(d4, 'entailment'))
        || !m6HasFields(optData(domain, 'd7'), { decision: DK.D7_LN1, status: decisionStatus(DK.D7_LN1) })
        || !noExtraPublicClaims(optData(domain, 'd7'))
        || !isPlainRecord(d2) || !noExtraPublicClaims(d2)
        || ![['struct', DK.D2_STRUCT], ['digest', DK.D2_DIGEST], ['unit', DK.D2_UNIT]].every(([name, key]) =>
            stageFlag(on(key), key) && m6HasFields(optData(d2, name), { decision: key, status: decisionStatus(key) })
            && noExtraPublicClaims(optData(d2, name)))) return false;
    const expectedD2Statuses = d2Specs.map(([, key]) => (keys === null ? 'UNKNOWN_NO_CAPABILITY' : on(key) ? 'ACTIVE' : 'NOT_ADOPTED'));
    const wcFormation = optData(wc, 'formationLinkage');
    const wcFormationStatus = optData(wcFormation, 'status');
    const wcFormationItems = optData(wcFormation, 'items');
    const wcReleaseLinkage = optData(wcFormation, 'releaseLinkage');
    const wcFormationReleasedIds = optData(wcFormation, 'releasedFormationIds');
    const wcFormationCitedIds = optData(wcFormation, 'citedUnitIds');
    const appliedByDef = new Map();
    const wcItemsValid = (() => {
        if (!VALID_STRUCTURAL_EVAL_STATUSES.has(wcFormationStatus)) return false;
        if (!isPlainArray(wcFormationItems)) return false;
        for (let i = 0; i < wcFormationItems.length; i += 1) {
            const el = ownData(wcFormationItems, String(i));
            if (!el.found || !el.data || !m6HasFields(el.value, {
                structureOnly: true, interpretationAllowed: false, interpretation: null,
            }) || !noExtraPublicClaims(el.value)) return false;
            if (wcFormationStatus === 'EVALUATED' && optData(el.value, 'status') === 'APPLIES') {
                const defId = optData(el.value, 'definitionId');
                const formId = optData(el.value, 'formationId');
                const trustedDef = typeof defId === 'string' && defId.length
                    && Object.hasOwn(TRUSTED_FORMATION_DEFINITIONS_BY_ID, defId)
                    ? TRUSTED_FORMATION_DEFINITIONS_BY_ID[defId]
                    : null;
                if (trustedDef && typeof formId === 'string' && formId === trustedDef.formationId) {
                    appliedByDef.set(defId, formId);
                }
            }
        }
        return true;
    })();
    const fullFormationContext = { status: wcFormationStatus, appliedByDef };
    const wcFormationMatches = m6HasFields(wcFormation, { interpretationAllowed: false, interpretation: null })
        && noExtraPublicClaims(wcFormation)
        && sameStatuses(d2AuthorityStatuses(optData(wcFormation, 'd2Authority')), expectedD2Statuses)
        && wcItemsValid
        && isPlainArray(wcFormationReleasedIds) && wcFormationReleasedIds.length === 0
        && isPlainArray(wcFormationCitedIds) && wcFormationCitedIds.length === 0
        && m6HasFields(wcReleaseLinkage, { status: 'INACTIVE_PENDING_D2_AND_RELEASE' })
        && noExtraPublicClaims(wcReleaseLinkage)
        && isPlainArray(optData(wcReleaseLinkage, 'releasedFormationIds')) && optData(wcReleaseLinkage, 'releasedFormationIds').length === 0
        && isPlainArray(optData(wcReleaseLinkage, 'citedUnitIds')) && optData(wcReleaseLinkage, 'citedUnitIds').length === 0;
    if (!wcFormationMatches || !fullServedUnitIds || [
        rootWave,
        optData(rootWave, 'sections'),
        chartWave,
        optData(chartWave, 'sections'),
        optData(synthesis, 'sections'),
        optData(wc, 'sections'),
    ].some((node) => !controlledFormationMatches(optData(node, 'formationLinkage'), expectedD2Statuses, fullFormationContext))) return false;
    const limits = optData(optData(wc, 'limitations'), 'fourLayerGates');
    if (!m6HasFields(optData(limits, 'layer1MajorStarContextual'), {
        d5BorrowingStatus: 'UNRESOLVED_D5', d51aActive: on(DK.D5_1A),
    }) || !m6HasFields(optData(limits, 'layer3FormationAuthority'), {
        d2StructActive: on(DK.D2_STRUCT), d2DigestActive: on(DK.D2_DIGEST), d2UnitActive: on(DK.D2_UNIT), proseEligibility: PUBLICATION,
    }) || !m6HasFields(optData(limits, 'layer4SynthesisAndTemporal'), {
        d4Active: on(DK.D4_A), d4EntailmentActive: on(DK.D4_ENTAILMENT_V1), d7Ln1Active: d7Adopted,
        entailmentContractStatus: on(DK.D4_ENTAILMENT_V1) ? 'ACTIVE' : 'NOT_ADOPTED',
        perClaimDigestReviewStatus: 'NOT_PERFORMED', method: 'NONE', publication: PUBLICATION,
    })) return false;
    const temporalReadiness = optData(wc, 'temporalReadiness');
    if (!m6HasFields(temporalReadiness, { publication: PUBLICATION, releasedTemporalUnits: 0 })
        || !m6HasFields(optData(temporalReadiness, 'luuThaiTuePointer'), {
            decision: DK.D7_LN1, status: decisionStatus(DK.D7_LN1), scope: 'CALCULATION_POINTER_ONLY', meaningAuthorized: false,
        })) return false;
    const d4EntailmentFields = {
        ...D4_NO_EVALUATIVE_OUTPUT, schema: D4_ENTAILMENT_BRIDGE_SCHEMA, interpretation: null, d4AActive, d4EntailActive, authorityActive,
        status: authorityActive ? 'ACTIVE_STRUCTURAL_WITHHELD' : 'UNRESOLVED_AUTHORITY',
    };
    const palaces = optData(synthesis, 'palaces');
    if (types.isProxy(palaces) || !Array.isArray(palaces) || palaces.length !== PALACE_FUNCTION_ORDER.length
        || !PALACE_FUNCTION_ORDER.every((_, i) => {
            const p = ownData(palaces, String(i));
            return p.found && p.data && m6HasFields(p.value, M6_PRESENTATION_HOLDS) && noExtraPublicClaims(p.value);
        })) return false;
    const nonTuTucPalaces = PALACE_FUNCTION_ORDER.filter((fn) => fn !== 'tu_tuc');
    const nonTuTucScopeKeys = new Set([
        'functionId', 'scopeId', 'status', 'reason', 'vcd', 'result',
        'borrowedUnitIds', 'borrowedMainStarIds', 'borrowedStarsMutateOccupancy', 'publication',
    ]);
    const nonTuTucScopesValid = (scopes) => {
        if (!isPlainRecord(scopes)) return false;
        const scopeKeys = Reflect.ownKeys(scopes);
        if (scopeKeys.length !== nonTuTucPalaces.length) return false;
        return nonTuTucPalaces.every((fn) => {
            const desc = Object.getOwnPropertyDescriptor(scopes, fn);
            if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) return false;
            const entry = desc.value;
            if (!isPlainRecord(entry)) return false;
            const entryKeys = Reflect.ownKeys(entry);
            if (entryKeys.length !== nonTuTucScopeKeys.size
                || !entryKeys.every((k) => {
                    if (typeof k !== 'string' || !nonTuTucScopeKeys.has(k)) return false;
                    const ed = Object.getOwnPropertyDescriptor(entry, k);
                    return Boolean(ed && ed.enumerable && Object.hasOwn(ed, 'value'));
                })) return false;
            const vcdFlag = optData(entry, 'vcd');
            const vcdValid = typeof vcdFlag === 'boolean' || vcdFlag === null;
            return vcdValid
                && m6HasFields(entry, {
                    functionId: fn,
                    scopeId: fn === 'menh' ? 'D5-S2' : 'D5-S3',
                    status: PUBLICATION,
                    reason: 'OUT_OF_D5_1A_SCOPE',
                    result: vcdFlag === true ? 'UNRESOLVED_D5' : null,
                    borrowedStarsMutateOccupancy: false,
                    publication: PUBLICATION,
                })
                && exactStringList(optData(entry, 'borrowedUnitIds'), [])
                && exactStringList(optData(entry, 'borrowedMainStarIds'), []);
        });
    };
    const validPublicSevenThemesRecord = (st) => m6HasFields(st, {
        ...D4_NO_PUBLIC_OUTPUT,
        schema: CONTROLLED_SEVEN_THEMES_SCHEMA,
        d4SummaryActive: summaryActive,
        ok: true,
        status: 'EVALUATED_CONTROLLED_SEVEN_THEMES',
        traceStatus: 'COMPLETE',
        d4R7TraceabilityComplete: true,
        all6Plus1AxesCovered: true,
        tatAchAxisPreserved: true,
    }) && !ownData(st, 'text').found && !ownData(st, 'publicSummary').found;
    const validPhase4PublicSummary = (pub, authorized) => {
        if (!authorized) return m6HasExactFields(pub, D4_WITHHELD_SUMMARY);
        if (!m6HasFields(pub, { availability: 'released', interpretation: null, method: 'NONE', scoring: 'NONE', netting: false, winner: null, freeFormProseAllowed: false })
            || Reflect.ownKeys(pub).length !== 8) return false;
        const stDesc = Object.getOwnPropertyDescriptor(pub, 'sevenThemes');
        return Boolean(stDesc && stDesc.enumerable && Object.hasOwn(stDesc, 'value') && validPublicSevenThemesRecord(stDesc.value));
    };
    const rootP4Auth = optData(rootPhase4, 'publicSummaryAuthorized');
    const wcP4 = optData(wc, 'phase4WholeChartIntelligence');
    const wcP4Auth = optData(wcP4, 'publicSummaryAuthorized');
    const rootStAuth = optData(optData(rootPhase4, 'sevenThemes'), 'publicSummaryAuthorized');
    const wcStAuth = optData(optData(wcP4, 'sevenThemes'), 'publicSummaryAuthorized');
    if (rootP4Auth !== wcP4Auth || rootStAuth !== wcStAuth) return false;
    for (const node of [synthesis, wc]) {
        const phase4 = optData(node, 'phase4WholeChartIntelligence');
        const vcd = optData(node, 'vcdStructuralEvidence');
        if (!m6HasFields(phase4, { ok: phase4OK })
            || !m6HasFields(vcd, {
                decisionKey: DK.D5_1A, authorityActive: vcdAuthorityActive, publication: PUBLICATION, status: vcdStatus,
                scope: 'D5-S1', targetFunctionId: 'tu_tuc', borrowingContextAvailable: vcdStatus === 'BORROWING_CONTEXT_ONLY',
                proseAllowed: false, interpretation: null, expertVerified: false,
            })
            || !exactStringList(optData(vcd, 'borrowedUnitIds'), []) || !exactStringList(optData(vcd, 'borrowedMainStarIds'), [])
            || !nonTuTucScopesValid(optData(vcd, 'nonTuTucScopes'))
            || (vcdAuthorityActive ? !m6HasFields(optData(vcd, 'tuTucEvaluation'), {
                scopeId: 'D5-S1', functionId: 'tu_tuc', childCountPrediction: null,
                borrowedStarsMutateOccupancy: false, oppositeStemBorrowed: false,
            }) : !m6HasFields(vcd, { tuTucEvaluation: null }))
            || !m6HasFields(optData(vcd, 'invariants'), {
                borrowedStarsMutateOccupancy: false, childCountPredictionAllowed: false, fabricatedProseAllowed: false,
                scoring: 'NONE', netting: false, winner: null,
            })
            || !m6HasFields(optData(vcd, 'd5S1bChildCountScope'), { status: PUBLICATION, childCountPrediction: null })
            || !m6HasFields(optData(node, 'd4Entailment'), d4EntailmentFields)
            || !m6HasFields(optData(node, 'd4TraceableSummary'), {
                ...D4_NO_EVALUATIVE_OUTPUT, schema: D4_TRACEABLE_SUMMARY_SCHEMA, authorityActive,
                d4SummaryActive: summaryActive, publicSummaryAuthorized: false,
            })
            || !m6HasExactFields(optData(optData(node, 'd4TraceableSummary'), 'publicSummary'), D4_WITHHELD_SUMMARY)
            || !m6HasFields(phase4, { ...D4_NO_PUBLIC_OUTPUT, schema: PHASE4_WHOLE_CHART_INTELLIGENCE_SCHEMA })) return false;
        if (optData(phase4, 'ok') === true) {
            const coherence = phase4Coherence(phase4);
            const sevenThemesNode = optData(phase4, 'sevenThemes');
            const stAuth = optData(sevenThemesNode, 'publicSummaryAuthorized');
            const p4Auth = optData(phase4, 'publicSummaryAuthorized');
            if (typeof stAuth !== 'boolean' || typeof p4Auth !== 'boolean') return false;
            if ((!authorityActive || !summaryActive) && (stAuth || p4Auth)) return false;
            if (stAuth && !m6HasFields(sevenThemesNode, {
                ok: true,
                status: 'EVALUATED_CONTROLLED_SEVEN_THEMES',
                traceStatus: 'COMPLETE',
                d4R7TraceabilityComplete: true,
                all6Plus1AxesCovered: true,
                tatAchAxisPreserved: true,
                datedEventProblemsCount: 0,
            })) return false;
            if (p4Auth !== Boolean(authorityActive && summaryActive && stAuth && optData(phase4, 'status') === 'EVALUATED_CONTROLLED_WITHHELD' && optData(phase4, 'traceStatus') === 'COMPLETE')) return false;
            if (!m6HasFields(phase4, { d4SummaryActive: summaryActive, publicSummaryAuthorized: p4Auth })
                || !validPhase4PublicSummary(optData(phase4, 'publicSummary'), p4Auth)
                || !m6HasFields(optData(phase4, 'formationLifecycle86'), { d2StructuralKeysActive: phase4D2 })
                || !m6HasFields(coherence, { d4SummaryActive: summaryActive, publicSummaryAuthorized: p4Auth, d4AActive, d4EntailActive, d7Ln1Active: phase4D7, temporalProseAllowed: false })
                || !m6HasFields(sevenThemesNode, { ...D4_NO_PUBLIC_OUTPUT, schema: CONTROLLED_SEVEN_THEMES_SCHEMA, d4SummaryActive: summaryActive, publicSummaryAuthorized: stAuth })
                || !validPhase4PublicSummary(optData(sevenThemesNode, 'publicSummary'), stAuth)
                || !m6HasFields(optData(phase4, 'temporalBoundaryLocks'), {
                    d7Ln1Active: phase4D7, temporalProseAllowed: false, publication: PUBLICATION,
                })) return false;
        } else if (!m6HasFields(phase4, { ok: false, crossLayerCoherence: null, sevenThemes: null, temporalBoundaryLocks: null })
            || ['publicSummary', 'publicSummaryAuthorized', 'd4SummaryActive'].some((key) => ownData(phase4, key).found)) {
            return false;
        }
    }
    return true;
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
        ['activeDecisionIds', 'interpretCastIdentified', 'prepareCast', 'authorizedVcdFlankingMenhStars', 'authorizedFormationSelections']);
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
    // Never trust arbitrary caller-supplied cast/calculationIdentity into the internal cast fast path.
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
                cast = createTrustedCast(birth);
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
    const auth = isPlainRecord(options) ? optionAuthority(options) : { explicit: true, value: null };
    const capability = auth.explicit ? auth.value : getCachedPublishedDomainAuthority();
    const granted = decisionLanes(capability) ? grantedAuthorityKeys(capability) : new Set();
    const verifiedActive = active === null ? null : active.filter((key) => granted.has(key));
    const releasedFormations = synthesisData(optData(options, 'releasedFormations', []), []);
    const fallback = (chart = { palaces: [] }, decisions = null) =>
        deepFreeze(buildWave5ControlledSynthesis({ chart, active: decisions, releasedFormations }));
    if (isPlainRecord(chartOrInput)) {
        const wc = optData(chartOrInput, 'wholeChart', null);
        const existing = optData(wc, 'wave5ControlledSynthesis', null) ?? optData(chartOrInput, 'wave5ControlledSynthesis', null);
        if (ownData(wc, 'wave5ControlledSynthesis').found || ownData(chartOrInput, 'wave5ControlledSynthesis').found) {
            const ready = synthesisData(existing);
            return isPlainRecord(ready) && hasConsistentM6SynthesisGovernance(chartOrInput, capability, true)
                ? deepFreeze(ready) : fallback(undefined, []);
        }
    }
    try {
        const { chart, cast, birth, calendarCertainty } = resolveChartAndBirthInput(chartOrInput, options);
        if (!birth || calendarCertainty !== 'COMPUTED' || !chart) return fallback(undefined, verifiedActive ?? []);
        const requestedRuntime = optData(options, 'v3Runtime', undefined) ?? optData(options, 'runtime', undefined);
        const v3Runtime = selectRuntime(requestedRuntime !== undefined ? requestedRuntime : inertV3Runtime(verifiedActive));
        if (!v3Runtime) return fallback(chart, verifiedActive);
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
        const cast = createTrustedCast(birth);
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
