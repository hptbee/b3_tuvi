// D4-SYNTHESIS-METHOD/v1 (option D4-A/v1). INERT claim-reference index: method NONE, no conclusion, verdict, score, grade, ranking or netting,
// no text field. D4_NOT_ADOPTED unless MDC-D4/1#D4-A is active in the AUTHORITY_V2 lane (impossible today); no module in backend/src imports this file. Pure (crypto sha256 only).
import { createHash } from 'node:crypto';
import { PUBLICATION, v2ActiveStagedKeys } from './d245Contracts.js';
import { DK } from './contracts.js';

const deepFreeze = (v) => { if (v !== null && typeof v === 'object' && !Object.isFrozen(v)) { Object.values(v).forEach(deepFreeze); Object.freeze(v); } return v; };
const isStr = (v) => typeof v === 'string' && v.length > 0;

/** D4-R3: these evidence statuses make any dependent claim UNKNOWN. */
export const UNKNOWN_STATES = Object.freeze(['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED', 'UNRESOLVED_D5', 'MISSING_CLAUSE', 'NOT_INTEGRATED', 'PEER_MISSING', 'PEER_UNKNOWN']);
/** The only evidence statuses treated as known (structural results and a computed calculated fact). Every other status is UNKNOWN. */
export const DETERMINATE_STATES = Object.freeze(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED', 'COMPUTED']);
/** D4-R4: plus exactly one of unitId|definitionId, plus arrays conventions and disputes. */
export const ATTRIBUTION_FIELDS = Object.freeze(['sourceId', 'editionId', 'locator', 'passageDigest', 'chartRevision', 'sourceRevision']);
const EVIDENCE_KINDS = ['UNIT_RESULT', 'FORMATION_RESULT', 'CALCULATED_FACT'];

const canonical = (v) => (Array.isArray(v) ? v.map(canonical) : v !== null && typeof v === 'object'
    ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])])) : v);
const sha256 = (v) => createHash('sha256').update(JSON.stringify(canonical(v)), 'utf8').digest('hex');

function attributionProblems(a) {
    const bad = ATTRIBUTION_FIELDS.filter((f) => !isStr(a?.[f]));
    if (isStr(a?.unitId) === isStr(a?.definitionId)) bad.push('unitId|definitionId');
    if (!Array.isArray(a?.conventions)) bad.push('conventions');
    if (!Array.isArray(a?.disputes)) bad.push('disputes');
    return bad;
}
const copyAttribution = (a) => ({ ...Object.fromEntries(ATTRIBUTION_FIELDS.map((f) => [f, a?.[f] ?? null])), unitId: a?.unitId ?? null, definitionId: a?.definitionId ?? null,
    conventions: Array.isArray(a?.conventions) ? [...a.conventions] : [], disputes: Array.isArray(a?.disputes) ? [...a.disputes] : [] });

export function makeClaim({ claimId, evidence = [], entailment = null } = {}) {
    const reasons = [];
    const evidenceRefs = [], attribution = [], unknowns = [];
    for (const e of Array.isArray(evidence) ? evidence : []) {
        const id = isStr(e?.id) ? e.id : null;
        evidenceRefs.push({ kind: EVIDENCE_KINDS.includes(e?.kind) ? e.kind : null, id, status: typeof e?.status === 'string' ? e.status : null });
        attribution.push({ evidenceId: id, ...copyAttribution(e?.attribution) });
        const missing = attributionProblems(e?.attribution);
        if (missing.length || !id) reasons.push(`ATTRIBUTION_INCOMPLETE:${id ?? '?'}`);
        if (!EVIDENCE_KINDS.includes(e?.kind)) reasons.push(`EVIDENCE_KIND_INVALID:${id ?? '?'}`);
        if (typeof e?.status !== 'string' || !e.status) unknowns.push({ id, status: 'NOT_EVALUABLE' });
        // Allowlist (review MEDIUM): only a known determinate status counts as known; anything else (PEER_UNKNOWN, WITHHELD, a typo) is UNKNOWN.
        else if (UNKNOWN_STATES.includes(e.status) || !DETERMINATE_STATES.includes(e.status)) unknowns.push({ id, status: e.status });
    }
    const sources = new Set(attribution.filter((a) => isStr(a.sourceId) && isStr(a.editionId)).map((a) => `${a.sourceId}|${a.editionId}`));
    let state;
    if (!evidenceRefs.length) { state = 'REFUSED'; reasons.push('NO_EVIDENCE'); }
    else if (sources.size > 1) { state = 'REFUSED'; reasons.push('MIXED_SOURCE_CLAIM'); } // D4-R4 / D4-CX4: split into separately attributed claims
    else if (reasons.some((r) => r.startsWith('ATTRIBUTION_INCOMPLETE') || r.startsWith('EVIDENCE_KIND_INVALID'))) state = 'REFUSED';
    else state = unknowns.length ? 'UNKNOWN' : 'EVIDENCED';
    const eligibilityReasons = ['ENTAILMENT_CONTRACT_NOT_ADOPTED', 'D4_NOT_ADOPTED'];
    if (entailment !== null && entailment !== undefined) eligibilityReasons.push('ENTAILMENT_NOT_VERIFIED');
    return deepFreeze({
        claimId: isStr(claimId) ? claimId : null, state, reasons, evidenceRefs, attribution, unknowns,
        entailment: { recorded: entailment !== null && entailment !== undefined, verified: false },
        eligibleForText: false, eligibilityReasons, publication: PUBLICATION,
        claimDigest: sha256({ claimId: isStr(claimId) ? claimId : null, evidenceRefs, attribution }),
    });
}

const CLAIM_KEYS = ['claimId', 'state', 'reasons', 'evidenceRefs', 'attribution', 'unknowns', 'entailment', 'eligibleForText', 'eligibilityReasons', 'publication', 'claimDigest'];
const normaliseClaim = (c) => ({ ...Object.fromEntries(CLAIM_KEYS.filter((k) => c && Object.hasOwn(c, k)).map((k) => [k, structuredClone(c[k])])), eligibleForText: false, publication: PUBLICATION });

/** D4-R7: a review binds only to the digest; it never creates or infers a reviewer and never makes a claim eligible. */
export function reviewBinding(claim, review) {
    return deepFreeze({ bound: isStr(review?.claimDigest) && review.claimDigest === claim?.claimDigest, eligibleForText: false, reason: 'D4_R7_PREREQUISITES_MISSING' });
}

/** D4-R2: only source relations, disputes or CONTESTED evidence declare a contradiction. Polarity is never read. Both sides kept; no winner. */
export function declaredContradictions(claims, { relations = [], disputes = [] } = {}) {
    const ids = new Set(claims.map((c) => c?.claimId).filter(Boolean));
    const out = [];
    const row = (basis, claimIds, extra) => out.push({ basis, claimIds, ...extra, winner: null, netting: false, bothSidesKept: true });
    for (const r of relations) if (r?.kind === 'CONTRADICTS' && r.sourceStated === true && r.from !== r.to && ids.has(r.from) && ids.has(r.to)) row('SOURCE_RELATION', [r.from, r.to], { relationId: r.relationId ?? null });
    for (const d of disputes) {
        const named = [...new Set(Array.isArray(d?.claimIds) ? d.claimIds : [])].filter((x) => ids.has(x));
        if (isStr(d?.disputeId) && named.length >= 2) row('DISPUTE', named, { disputeId: d.disputeId });
    }
    for (const c of claims) if (c?.claimId && (c.evidenceRefs ?? []).some((e) => e.status === 'CONTESTED')) row('CONTESTED_EVIDENCE', [c.claimId], { evidenceIds: c.evidenceRefs.filter((e) => e.status === 'CONTESTED').map((e) => e.id) });
    return deepFreeze(out);
}

export function synthesize({ scope, palaceId = null, claims = [], presentationOrder = null, relations = [], disputes = [], authority = null } = {}) {
    if (scope !== 'PALACE' && scope !== 'CHART') throw new RangeError('D4_SCOPE_INVALID');
    const kept = claims.map(normaliseClaim);
    const known = new Set(kept.map((c) => c.claimId));
    let order = null, refusal = null, ordered = kept;
    if (presentationOrder !== null && presentationOrder !== undefined) {
        if (!isStr(presentationOrder.sourceRef)) refusal = 'PRESENTATION_ORDER_UNSOURCED';
        else {
            const applied = [...new Set((Array.isArray(presentationOrder.order) ? presentationOrder.order : []).filter((id) => known.has(id)))];
            const ignored = (Array.isArray(presentationOrder.order) ? presentationOrder.order : []).filter((id) => !known.has(id));
            order = { sourceRef: presentationOrder.sourceRef, order: applied, ignored };
            const rank = new Map(applied.map((id, i) => [id, i]));
            ordered = [...kept.filter((c) => rank.has(c.claimId)).sort((a, b) => rank.get(a.claimId) - rank.get(b.claimId)), ...kept.filter((c) => !rank.has(c.claimId))];
        }
    }
    const unknowns = ordered.filter((c) => c.state === 'UNKNOWN' || (c.unknowns ?? []).length).map((c) => ({ claimId: c.claimId, unknowns: structuredClone(c.unknowns ?? []) }));
    return deepFreeze({
        scope, palaceId: scope === 'PALACE' && isStr(palaceId) ? palaceId : null, method: 'NONE',
        conclusion: null, verdict: null, score: null, grade: null, ranking: null, netting: false, interpretation: null, publication: PUBLICATION,
        claims: ordered, unknowns, contradictions: declaredContradictions(ordered, { relations, disputes }),
        // Inert until MDC-D4/1#D4-A is active in the AUTHORITY_V2 lane. Adoption removes only this hold: method stays NONE, text stays ineligible.
        presentationOrder: order, presentationOrderRefusal: refusal, holds: v2ActiveStagedKeys(authority).has(DK.D4_A) ? [] : ['D4_NOT_ADOPTED'],
    });
}

/** D4-R7 prerequisites for any synthesis text. Publication stays WITHHELD whatever is listed. */
export function synthesisTextPrerequisites(claim, deps = {}) {
    const missing = ['ENTAILMENT_SUCCESSOR_CONTRACT', 'PER_CLAIM_REVIEW_BOUND_TO_DIGEST'];
    if (deps?.formation) missing.push('D2_ADOPTION', 'D2_R3_INTERPRETATION_UNIT', 'M5_INTEROPERABILITY');
    if (deps?.brightness) missing.push('D1_D6_ADOPTION');
    if (deps?.tuHoa) missing.push('D3_ADOPTION');
    if (deps?.vcd) missing.push('D5_ADOPTION');
    return deepFreeze({ publication: PUBLICATION, claimId: claim?.claimId ?? null, missing });
}
