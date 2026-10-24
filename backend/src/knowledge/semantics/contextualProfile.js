// Contextual star profile b3-contextual-stars/v2 (internal only, not wired). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §2
//
// A second profile kind on the SAME validation and evaluation machinery as the domain candidate profile
// (CANDIDATE_CORE of candidateProfile.js): bounded snapshot, whole-profile fail-closed validation, the K §3 entry
// semantics (DISABLED / NO_MATCH / UNRESOLVED / MATCH / EXCLUDED). It adds the contextual fields (star and palace
// role, scope, valence, qualifiers, school profile, mutual exclusion, precedence, disputes, editorial reference) and
// three resolver leaves (contextualLeaves.js) passed through ctx.resolvers. Every committed entry is disabled.
//
// Version 2 (Contextual Interpretation V2; policy docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md, OD-INTERP-01) adds the
// research labels of each entry: classification (policy §3, encodable classes only), polarity (the traditional cát /
// hung label; it must agree with valence), publicationRestriction (null, or the existing release restriction that
// applies: KIN, HEALTH, LONGEVITY or FERTILITY; a flag for release reviewers, never a research exclusion) and claimRef
// (the Layer A classical claim, CLM-<id>). Entry ids are CSI-v1-... for candidates carried over from the V1 pilot and
// CSI-v2-... for new ones. The labels never change evaluation, and eligibility stays WITHHELD.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes, app.js or server.js.
import committedProfile from './profiles/b3-contextual-stars.v2.json' with { type: 'json' };
import interpretationClaims from '../../../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import { getStarById } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
// The only contextual module that imports the domain profile module; the resolver reaches it through DOMAIN_SOURCE.
import { CANDIDATE_CORE, DEFAULT_CANDIDATE_PROFILE, validateCandidateProfile, withEnabledEntries } from './candidateProfile.js';
import { evaluateSemanticCondition } from './condition.js';
import { CONTEXTUAL_LEAF_VALIDATORS, SCHOOL_TABLES_SCHEMA, makeLeafContext } from './contextualLeaves.js';

const { snapshot, exactKeys, isStr, treeProblems, locatorProblems, sensitivityProblems, validateProfileWith, evaluateCandidateEntry,
    DEFAULT_BOUNDS, MAX_LOCATORS, CONFIDENCE, UNRESOLVED_BEHAVIOUR, BOARD_VERDICTS, NEVER_ENABLED_VERDICTS } = CANDIDATE_CORE;

/** The shared core, and the domain candidate profile as a candidate source of the resolver (committed, validated, frozen). */
export { CANDIDATE_CORE };
export const DOMAIN_SOURCE = Object.freeze({ profile: DEFAULT_CANDIDATE_PROFILE, validate: validateCandidateProfile, withEnabled: withEnabledEntries });

export const CONTEXTUAL_PROFILE_ID = 'b3-contextual-stars';
export const CONTEXTUAL_PROFILE_VERSION = 'v2';
export const CONTEXTUAL_STATUS = 'PROVISIONAL_INTERNAL_CONTEXTUAL';
export const VALENCES = Object.freeze(['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL']);
/** Policy §3 classification vocabulary. The reason a candidate is not ready is always one of these, never a topic. */
export const CLASSIFICATIONS = Object.freeze(['ELIGIBLE_CONTEXTUAL_CANDIDATE', 'CONDITIONAL_CANDIDATE', 'SOURCE_DISPUTED', 'OPERAND_BLOCKED', 'EVIDENCE_INSUFFICIENT', 'POLICY_RESTRICTED_FROM_PUBLICATION']);
/** The classes that carry an entry. OPERAND_BLOCKED (nothing could ever MATCH) and EVIDENCE_INSUFFICIENT carry none. */
export const ENCODABLE_CLASSIFICATIONS = Object.freeze(['ELIGIBLE_CONTEXTUAL_CANDIDATE', 'CONDITIONAL_CANDIDATE', 'SOURCE_DISPUTED', 'POLICY_RESTRICTED_FROM_PUBLICATION']);
/** The traditional polarity (cát / hung) of the classical claim. It must agree with the entry valence. */
export const POLARITIES = Object.freeze(['TRADITIONAL_FAVOURABLE', 'TRADITIONAL_UNFAVOURABLE', 'MIXED', 'TRADITIONAL_NEUTRAL']);
export const POLARITY_OF_VALENCE = Object.freeze({ FAVOURABLE: 'TRADITIONAL_FAVOURABLE', UNFAVOURABLE: 'TRADITIONAL_UNFAVOURABLE', MIXED: 'MIXED', NEUTRAL: 'TRADITIONAL_NEUTRAL' });
/** Closed set of publication restrictions (policy §4: the content the earlier no-deterministic-prediction contracts cover). */
export const PUBLICATION_RESTRICTION_CODES = Object.freeze(['KIN', 'HEALTH', 'LONGEVITY', 'FERTILITY']);
/** Layer A claim reference (contextual-stars-v2/CLAIMS.json). */
export const CLAIM_REF = /^CLM-[A-Za-z0-9][A-Za-z0-9._-]{0,95}$/;
export const QUALIFIER_NAMES = Object.freeze(['brightness', 'tu_hoa', 'birth_stem', 'coHost', 'malefic']);
/**
 * The six sát tinh: the malefic stars a malefic qualifier, exclusion or condition names by star id. Hóa Kỵ is malefic
 * too, but it is named only through the tu_hoa leaf ({op: 'tu_hoa', hoa: 'hoa_ky'}): a Tứ Hóa star is never a
 * structural operand (TU_HOA_STAR_OPERAND below), because the engine places it from its own table only.
 */
export const MALEFIC_STARS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
/** Structural leaves that place stars (a malefic named here is a presence test; star_absent and brightness are not). */
export const PLACEMENT_OPS = Object.freeze(['star_present', 'same_palace', 'host_stars', 'tam_hop', 'tam_phuong_tu_chinh', 'opposite', 'nhi_hop', 'flank_split']);
/** Leaves that may never take a Tứ Hóa star as an operand (the tu_hoa leaf is required instead). */
export const TU_HOA_FORBIDDEN_OPS = Object.freeze([...PLACEMENT_OPS, 'star_absent']);
/** A tree node names a malefic: a placement leaf with a malefic star id, or a tu_hoa leaf for Hóa Kỵ. */
export function namesMalefic(n) {
    if (n.op === 'tu_hoa') return n.hoa === 'hoa_ky';
    return PLACEMENT_OPS.includes(n.op) && starIdsOf(n).some((id) => MALEFIC_STARS.includes(id));
}
/** Every star id a leaf names as an operand (starId, starIds, stars, star). */
function starIdsOf(n) {
    const ids = [];
    if (typeof n.starId === 'string') ids.push(n.starId);
    if (typeof n.star === 'string') ids.push(n.star);
    for (const k of ['starIds', 'stars']) if (Array.isArray(n[k])) ids.push(...n[k].filter((x) => typeof x === 'string'));
    return ids;
}
/** ENCODED: the source states it and the trees encode it. BLOCKED: stated, but the operand cannot be evaluated (brightness,
 *  a tu_hoa placeholder). DISPUTED: sources disagree. NOT_STATED: the cited sources do not state it. NOT_APPLICABLE. */
export const QUALIFIER_STATUSES = Object.freeze(['ENCODED', 'BLOCKED', 'DISPUTED', 'NOT_STATED', 'NOT_APPLICABLE']);
/**
 * CROSS_TEXT_COUNTER_CONDITION (V2, Lead ruling): another text states a counter-condition the entry's own source does
 * not; it is recorded as a dispute carrying that text's locators, never imported into the entry's trees.
 */
export const DISPUTE_CODES = Object.freeze(['SOURCE_CONFLICT', 'SCHOOL_VARIANT', 'READING_DISPUTE', 'TRANSCRIPTION_UNCERTAIN', 'CROSS_TEXT_COUNTER_CONDITION']);
/**
 * Bounds of the contextual kind only (L_CONTEXTUAL_RESOLVER.md §3.1), over the domain bounds (64 / 8,192, unchanged).
 * V2 holds 144 entries and 24,946 data nodes (V1: 88 / 15,046), over the V1 bound (160 / 24,576). 320 / 49,152 hold
 * every one of the 236 V2 candidates as an entry (about 41,000 nodes at the V2 mean of 173 per entry), should the
 * OPERAND_BLOCKED ones unlock after a brightness decision. The committed profile is
 * generated from the sha-pinned specs (generatedFrom) and checked byte for byte; it is not caller input. The
 * per-tree bounds (contract LIMITS: 64 nodes, depth 8, 8 children) are unchanged.
 */
export const CONTEXTUAL_BOUNDS = Object.freeze({ entries: 320, nodes: 49152 });
/** Where boardVerdict and confidence come from: an AI proposal, never a board ruling (L_CONTEXTUAL_RESOLVER.md §3). */
export const VERDICT_PROVENANCE_SOURCE = 'AI_PROPOSAL';

const PROFILE_KEYS = ['profileId', 'version', 'status', 'authority', 'researchRef', 'schoolTablesRef', 'generatedFrom', 'verdictProvenance', 'retiredEntryIds', 'entries'];
const GENERATED_FROM_KEYS = ['specs', 'specsLfSha256', 'generator'];
const VERDICT_PROVENANCE_KEYS = ['boardVerdict', 'confidence', 'proposedBy', 'boardRuling', 'note'];
/** Entry keys in their canonical order (the generator renders every entry in this order). */
export const CONTEXTUAL_ENTRY_KEYS = Object.freeze(['entryId', 'starId', 'palaceRole', 'scope', 'valence', 'classification', 'polarity', 'publicationRestriction', 'claimRef',
    'locators', 'sourceEdition', 'sourceProfile', 'schoolProfile', 'confidence', 'boardVerdict', 'sensitivity', 'condition', 'exclusion', 'qualifiers', 'mutualExclusionGroup',
    'precedence', 'disputes', 'editorialRef', 'unresolvedBehaviour', 'rollback', 'enabled']);
const ENTRY_KEYS = CONTEXTUAL_ENTRY_KEYS;
/** CSI-v1-<star>-<palace>-<nn> (carried over from the V1 pilot, id kept) or CSI-v2-<star>-<palace>-<nn> (new in V2). */
export const CONTEXTUAL_ENTRY_ID = /^CSI-v[12]-([a-z][a-z0-9_]{1,47})-([a-z][a-z0-9_]{1,47})-(\d{2})$/;
const ENTRY_ID = CONTEXTUAL_ENTRY_ID;
const SCOPE = /^[A-Z][A-Z0-9_]{2,63}$/;
const SCHOOL_PROFILE = /^[a-z0-9][a-z0-9._-]{1,63}$/;
const GROUP = /^MX-[a-z0-9][a-z0-9_-]{0,47}$/;
const EDITORIAL_REF = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
const DOMAIN_ID = /^DE-P\d-\d{2}$/;
const CLAIM_IDS = new Set(interpretationClaims.claims.map((c) => c.claimId));
const BRIGHTNESS_OPS = (n) => n.op === 'brightness' || (n.op === 'unresolved' && n.operand === 'brightness');
/** Leaves whose operand the engine never evaluates: every placeholder, and brightness (no brightness profile is approved). */
const UNEVALUABLE_OPS = (n) => n.op === 'unresolved' || n.op === 'brightness';
const TU_HOA_OPS = (n) => n.op === 'tu_hoa' || (n.op === 'unresolved' && n.operand === 'tu_hoa');
/**
 * A structural leaf (or a brightness leaf) that names a Tứ Hóa star (Hóa Lộc / Quyền / Khoa / Kỵ) as an operand. The
 * engine places those stars from its own table only, so such a leaf would be determinate on a school-variant cell
 * where the tu_hoa leaf abstains (TU_HOA_SCHOOL_VARIANT).
 */
const tuHoaStarOperand = (n) => (TU_HOA_FORBIDDEN_OPS.includes(n.op) || n.op === 'brightness') && starIdsOf(n).some((id) => getStarById(id)?.category === 'tu_hoa');

/** Every node of a tree (validated input only), with whether it sits under a `not`. */
export function treeNodes(root) {
    const out = [];
    const walk = (n, negated) => {
        if (!n || typeof n !== 'object') return;
        out.push({ node: n, negated });
        if (Array.isArray(n.items)) n.items.forEach((i) => walk(i, negated));
        if (n.op === 'not') walk(n.item, !negated);
    };
    walk(root, false);
    return out;
}

/**
 * True when the tree REQUIRES `starId` in palace `palace`: the anchor (star_present, same_palace or host_stars naming
 * it) is the root, or a direct conjunct of a root `and`. An anchor under `or` or `not`, or deeper, does not count: it
 * would let the entry MATCH while the star is absent.
 */
export function anchorsStar(tree, starId, palace) {
    const isAnchor = (n) => n && n.target === palace && (
        (n.op === 'star_present' && n.starId === starId) || (n.op === 'same_palace' && n.starIds?.includes(starId)) || (n.op === 'host_stars' && n.stars?.includes(starId)));
    return isAnchor(tree) || (tree?.op === 'and' && Array.isArray(tree.items) && tree.items.some(isAnchor));
}

function evidenceProblems(list, locatorCount, at) {
    if (!Array.isArray(list) || list.length < 1 || list.length > 8 || new Set(list).size !== list.length || !list.every((k) => Number.isInteger(k) && k >= 0 && k < locatorCount)) {
        return [`${at}: evidence must be 1..8 unique locator indexes of this entry`];
    }
    return [];
}

function qualifierProblems(q, e, at) {
    if (!exactKeys(q, QUALIFIER_NAMES)) return [`${at}: qualifiers keys must be exactly ${QUALIFIER_NAMES.join(',')}`];
    const out = [];
    const locators = Array.isArray(e.locators) ? e.locators.length : 0;
    for (const name of QUALIFIER_NAMES) {
        const v = q[name];
        const keys = v && typeof v === 'object' && Object.hasOwn(v, 'evidence') ? ['status', 'evidence'] : ['status'];
        if (!exactKeys(v, keys) || !QUALIFIER_STATUSES.includes(v.status)) { out.push(`${at}.${name}: must be {status, evidence?} with status ${QUALIFIER_STATUSES.join('|')}`); continue; }
        if (['ENCODED', 'BLOCKED', 'DISPUTED'].includes(v.status) && !Object.hasOwn(v, 'evidence')) out.push(`${at}.${name}: status ${v.status} needs evidence`);
        if (Object.hasOwn(v, 'evidence')) out.push(...evidenceProblems(v.evidence, locators, `${at}.${name}`));
    }
    if (out.length) return out;
    // Consistency between the declared qualifiers and what the trees actually encode (fail closed on any mismatch).
    const nodes = [...treeNodes(e.condition), ...(e.exclusion ? treeNodes(e.exclusion) : [])].map((x) => x.node);
    const has = (pred) => nodes.some(pred);
    if (q.brightness.status === 'ENCODED') out.push(`${at}.brightness: cannot be ENCODED (no brightness profile is approved); use BLOCKED`);
    if (has(BRIGHTNESS_OPS) && q.brightness.status !== 'BLOCKED') out.push(`${at}.brightness: a brightness operand requires status BLOCKED`);
    if (has((n) => n.op === 'tu_hoa') !== (q.tu_hoa.status === 'ENCODED')) out.push(`${at}.tu_hoa: status ENCODED if and only if a tu_hoa leaf is present`);
    if (has((n) => n.op === 'unresolved' && n.operand === 'tu_hoa') && !['BLOCKED', 'DISPUTED'].includes(q.tu_hoa.status)) out.push(`${at}.tu_hoa: a tu_hoa placeholder requires status BLOCKED or DISPUTED`);
    if (has((n) => n.op === 'birth_stem') !== (q.birth_stem.status === 'ENCODED')) out.push(`${at}.birth_stem: status ENCODED if and only if a birth_stem leaf is present`);
    if (q.coHost.status === 'ENCODED' && !has((n) => (n.op === 'host_stars' || n.op === 'same_palace') && n.target === e.palaceRole)) out.push(`${at}.coHost: ENCODED requires a host_stars or same_palace leaf on the palace`);
    // A malefic is encoded either as a counter-condition (an exclusion) or as the condition itself (an unfavourable
    // reading whose clause IS the malefic case, e.g. Thiên Phủ with Địa Kiếp): a positive condition leaf naming one.
    if (q.malefic.status === 'ENCODED' && e.exclusion === null && !treeNodes(e.condition).some(({ node, negated }) => !negated && namesMalefic(node))) {
        out.push(`${at}.malefic: ENCODED requires an exclusion, or a condition that names a malefic star positively`);
    }
    if (!has(TU_HOA_OPS) && q.tu_hoa.status === 'BLOCKED') out.push(`${at}.tu_hoa: BLOCKED requires a tu_hoa placeholder or leaf`);
    return out;
}

/** The v2 research labels: closed vocabularies, polarity agreeing with valence, a closed restriction code set. */
function labelProblems(e, at) {
    const out = [];
    if (!CLASSIFICATIONS.includes(e.classification)) out.push(`${at}: classification must be one of ${CLASSIFICATIONS.join('|')}`);
    else if (!ENCODABLE_CLASSIFICATIONS.includes(e.classification)) out.push(`${at}: classification ${e.classification} carries no entry (encodable: ${ENCODABLE_CLASSIFICATIONS.join('|')})`);
    if (!POLARITIES.includes(e.polarity)) out.push(`${at}: polarity must be one of ${POLARITIES.join('|')}`);
    else if (VALENCES.includes(e.valence) && POLARITY_OF_VALENCE[e.valence] !== e.polarity) out.push(`${at}: polarity ${e.polarity} disagrees with valence ${e.valence} (expected ${POLARITY_OF_VALENCE[e.valence]})`);
    const r = e.publicationRestriction;
    if (r !== null && (!exactKeys(r, ['code', 'note']) || !PUBLICATION_RESTRICTION_CODES.includes(r.code) || !isStr(r.note))) {
        out.push(`${at}: publicationRestriction must be null or {code: ${PUBLICATION_RESTRICTION_CODES.join('|')}, note}`);
    }
    if (typeof e.claimRef !== 'string' || !CLAIM_REF.test(e.claimRef)) out.push(`${at}: claimRef must be CLM-<id>`);
    return out;
}

/**
 * The one structural classification rule: POLICY_RESTRICTED_FROM_PUBLICATION names a publicationRestriction (any other
 * class may name one too). The research judgement of ELIGIBLE / CONDITIONAL / SOURCE_DISPUTED stays with the specs
 * (an exclusion placeholder, or a dispute recorded at packet level, is the spec's call); `classificationNotes`
 * reports where the trees and the class may disagree, for the reviewers, and never invalidates the profile.
 */
function classificationProblems(e, at) {
    if (e.classification === 'POLICY_RESTRICTED_FROM_PUBLICATION' && e.publicationRestriction === null) return [`${at}: POLICY_RESTRICTED_FROM_PUBLICATION needs a publicationRestriction`];
    return [];
}

/**
 * Review notes on the classification of a validated entry (informational, never a validation error):
 *   ELIGIBLE_WITH_UNEVALUABLE_CONDITION  an ELIGIBLE entry whose condition holds a placeholder or brightness leaf
 *   ELIGIBLE_WITH_UNEVALUABLE_EXCLUSION  an ELIGIBLE entry whose exclusion holds one (it may be UNRESOLVED on some charts)
 *   CONDITIONAL_WITHOUT_UNRESOLVED_OPERAND  a CONDITIONAL entry with no placeholder, brightness or tu_hoa leaf
 *   SOURCE_DISPUTED_WITHOUT_ENTRY_DISPUTE   a SOURCE_DISPUTED entry that declares no dispute of its own
 */
export function classificationNotes(e) {
    const ops = (tree) => (tree ? treeNodes(tree).map((x) => x.node) : []);
    const out = [];
    if (e.classification === 'ELIGIBLE_CONTEXTUAL_CANDIDATE' && ops(e.condition).some(UNEVALUABLE_OPS)) out.push('ELIGIBLE_WITH_UNEVALUABLE_CONDITION');
    if (e.classification === 'ELIGIBLE_CONTEXTUAL_CANDIDATE' && ops(e.exclusion).some(UNEVALUABLE_OPS)) out.push('ELIGIBLE_WITH_UNEVALUABLE_EXCLUSION');
    if (e.classification === 'CONDITIONAL_CANDIDATE' && ![...ops(e.condition), ...ops(e.exclusion)].some((n) => UNEVALUABLE_OPS(n) || n.op === 'tu_hoa')) out.push('CONDITIONAL_WITHOUT_UNRESOLVED_OPERAND');
    if (e.classification === 'SOURCE_DISPUTED' && !(Array.isArray(e.disputes) && e.disputes.length > 0)) out.push('SOURCE_DISPUTED_WITHOUT_ENTRY_DISPUTE');
    return out;
}

function disputeProblems(list, e, profile, at) {
    if (!Array.isArray(list) || list.length > 8) return [`${at}: disputes must be a list of 0..8`];
    const ids = new Set((Array.isArray(profile.entries) ? profile.entries : []).map((x) => x?.entryId));
    const out = [];
    list.forEach((d, k) => {
        const where = `${at}[${k}]`;
        if (!exactKeys(d, ['code', 'against', 'evidence']) || !DISPUTE_CODES.includes(d.code)) { out.push(`${where}: must be {code: ${DISPUTE_CODES.join('|')}, against, evidence}`); return; }
        const against = d.against;
        const known = against === null || (typeof against === 'string' && against !== e.entryId && (ids.has(against) || CLAIM_IDS.has(against) || DOMAIN_ID.test(against)));
        if (!known) out.push(`${where}: against must be null, another entry of this profile, a shipped claim id or a domain candidate id`);
        out.push(...evidenceProblems(d.evidence, Array.isArray(e.locators) ? e.locators.length : 0, where));
    });
    return out;
}

function entryProblems(e, i, seen, retired, profile) {
    const at = `entries[${i}]`;
    if (!exactKeys(e, ENTRY_KEYS)) return [`${at}: keys must be exactly ${ENTRY_KEYS.join(',')}`];
    const out = [];
    const m = typeof e.entryId === 'string' ? ENTRY_ID.exec(e.entryId) : null;
    if (!m) out.push(`${at}: entryId must be CSI-v1-<star>-<palace>-<nn> or CSI-v2-<star>-<palace>-<nn>`);
    else if (m[1] !== e.starId || m[2] !== e.palaceRole) out.push(`${at}: entryId must name its starId and palaceRole`);
    else if (seen.has(e.entryId)) out.push(`${at}: duplicate entryId`);
    else if (retired.has(e.entryId)) out.push(`${at}: entryId is retired and can never be reused`);
    else seen.add(e.entryId);
    const star = typeof e.starId === 'string' ? getStarById(e.starId) : null;
    if (!star || star.category === 'marker') out.push(`${at}: starId must be a catalog star id (not a marker)`);
    if (typeof e.palaceRole !== 'string' || getPalaceById(e.palaceRole)?.kind !== 'function') out.push(`${at}: palaceRole must be a function palace id`);
    if (typeof e.scope !== 'string' || !SCOPE.test(e.scope)) out.push(`${at}: scope must be an UPPER_CASE code`);
    if (!VALENCES.includes(e.valence)) out.push(`${at}: valence must be one of ${VALENCES.join('|')}`);
    out.push(...labelProblems(e, at));
    if (!Array.isArray(e.locators) || e.locators.length < 1 || e.locators.length > MAX_LOCATORS) out.push(`${at}: locators must be 1..${MAX_LOCATORS}`);
    else e.locators.forEach((l, k) => out.push(...locatorProblems(l, `${at}.locators[${k}]`)));
    if (!exactKeys(e.sourceEdition, ['sourceId', 'editionId']) || !isStr(e.sourceEdition.sourceId) || !isStr(e.sourceEdition.editionId)) out.push(`${at}: sourceEdition must be {sourceId, editionId}`);
    if (!isStr(e.sourceProfile)) out.push(`${at}: sourceProfile required`);
    if (typeof e.schoolProfile !== 'string' || !SCHOOL_PROFILE.test(e.schoolProfile)) out.push(`${at}: schoolProfile must be a lower-case profile id`);
    if (typeof e.confidence !== 'string' || !CONFIDENCE.test(e.confidence)) out.push(`${at}: confidence must be LOW, LOW-MEDIUM, MEDIUM, MEDIUM-HIGH or HIGH`);
    if (!BOARD_VERDICTS.includes(e.boardVerdict)) out.push(`${at}: boardVerdict must be one of ${BOARD_VERDICTS.join('|')}`);
    else if (NEVER_ENABLED_VERDICTS.includes(e.boardVerdict) && e.enabled !== false) out.push(`${at}: an entry with boardVerdict ${e.boardVerdict} can never be enabled`);
    out.push(...sensitivityProblems(e.sensitivity, at));
    const conditionProblems = treeProblems(e.condition, CONTEXTUAL_LEAF_VALIDATORS).map((p) => `${at}.condition${p.slice(1)}`);
    const exclusionProblems = e.exclusion === null ? [] : treeProblems(e.exclusion, CONTEXTUAL_LEAF_VALIDATORS).map((p) => `${at}.exclusion${p.slice(1)}`);
    out.push(...conditionProblems, ...exclusionProblems);
    for (const [part, tree, problems] of [['condition', e.condition, conditionProblems], ['exclusion', e.exclusion, exclusionProblems]]) {
        if (tree !== null && !problems.length && treeNodes(tree).some(({ node }) => tuHoaStarOperand(node))) {
            out.push(`${at}.${part}: a Tứ Hóa star (category tu_hoa) cannot be a structural operand; use the tu_hoa leaf {op: 'tu_hoa', target, star, hoa}`);
        }
    }
    if (!conditionProblems.length && !anchorsStar(e.condition, e.starId, e.palaceRole)) {
        out.push(`${at}.condition: must place starId in palaceRole as the root or a direct conjunct of a root and (star_present, same_palace or host_stars)`);
    }
    if (!conditionProblems.length && !exclusionProblems.length) out.push(...qualifierProblems(e.qualifiers, e, `${at}.qualifiers`), ...classificationProblems(e, at));
    if (e.mutualExclusionGroup !== null && (typeof e.mutualExclusionGroup !== 'string' || !GROUP.test(e.mutualExclusionGroup))) out.push(`${at}: mutualExclusionGroup must be null or MX-<id>`);
    if (e.precedence !== null && (!Number.isInteger(e.precedence) || e.precedence < 1 || e.precedence > 99)) out.push(`${at}: precedence must be null or an integer 1..99 (lower wins)`);
    out.push(...disputeProblems(e.disputes, e, profile, `${at}.disputes`));
    if (e.editorialRef !== null && (typeof e.editorialRef !== 'string' || !EDITORIAL_REF.test(e.editorialRef))) out.push(`${at}: editorialRef must be null or an id`);
    if (e.unresolvedBehaviour !== UNRESOLVED_BEHAVIOUR) out.push(`${at}: unresolvedBehaviour must be ${UNRESOLVED_BEHAVIOUR}`);
    if (!isStr(e.rollback)) out.push(`${at}: rollback required`);
    if (typeof e.enabled !== 'boolean') out.push(`${at}: enabled must be a boolean`);
    return out;
}

function contextualProfileProblems(p) {
    const out = [];
    if (p.schoolTablesRef !== SCHOOL_TABLES_SCHEMA) out.push(`schoolTablesRef must be ${SCHOOL_TABLES_SCHEMA}`);
    const g = p.generatedFrom;
    if (!exactKeys(g, GENERATED_FROM_KEYS) || typeof g.specs !== 'string' || !/^docs\/knowledge\/[A-Za-z0-9._\/-]+\.json$/.test(g.specs) || g.specs.split('/').includes('..')
        || typeof g.specsLfSha256 !== 'string' || !/^[0-9a-f]{64}$/.test(g.specsLfSha256) || typeof g.generator !== 'string' || !/^backend\/scripts\/[A-Za-z0-9._-]+\.mjs$/.test(g.generator)) {
        out.push('generatedFrom must be {specs under docs/knowledge, specsLfSha256, generator under backend/scripts}');
    }
    // boardVerdict and confidence are proposals: the profile must say so, and must record that no board ruling exists.
    const v = p.verdictProvenance;
    if (!exactKeys(v, VERDICT_PROVENANCE_KEYS) || v.boardVerdict !== VERDICT_PROVENANCE_SOURCE || v.confidence !== VERDICT_PROVENANCE_SOURCE || !isStr(v.proposedBy)
        || v.boardRuling !== null || !isStr(v.note) || !/not a board ruling/i.test(v.note)) {
        out.push(`verdictProvenance must be {boardVerdict: ${VERDICT_PROVENANCE_SOURCE}, confidence: ${VERDICT_PROVENANCE_SOURCE}, proposedBy, boardRuling: null, note stating it is not a board ruling}`);
    }
    return out;
}

const CONTEXTUAL_KIND = Object.freeze({
    profileKeys: PROFILE_KEYS, profileId: CONTEXTUAL_PROFILE_ID, version: CONTEXTUAL_PROFILE_VERSION, status: CONTEXTUAL_STATUS, noun: 'contextual',
    entryId: ENTRY_ID, entryIdLabel: 'CSI-v1-<star>-<palace>-<nn> or CSI-v2-<star>-<palace>-<nn>', entryProblems, bounds: CONTEXTUAL_BOUNDS, profileProblems: contextualProfileProblems
});
if (DEFAULT_BOUNDS.entries > CONTEXTUAL_BOUNDS.entries || DEFAULT_BOUNDS.nodes > CONTEXTUAL_BOUNDS.nodes) throw new Error('contextual bounds must not be below the domain bounds');

/** Whole-profile, fail-closed validation. Returns { ok, errors, profile } (profile deep-frozen, null when invalid). */
export function validateContextualProfile(raw) {
    return validateProfileWith(CONTEXTUAL_KIND, raw);
}

/** Validates a committed profile and requires every entry to default to enabled false. Throws otherwise. */
export function assertCommittedContextualProfile(raw) {
    const v = validateContextualProfile(raw);
    if (!v.ok) throw new Error(`invalid committed contextual profile: ${v.errors.join('; ')}`);
    if (v.profile.entries.some((e) => e.enabled !== false)) throw new Error('invalid committed contextual profile: every entry must default to enabled false');
    return v.profile;
}

/** The committed profile, validated once and frozen. Throws at import if invalid or if any entry is enabled. */
export const DEFAULT_CONTEXTUAL_PROFILE = assertCommittedContextualProfile(committedProfile);

/** Plain copy in which exactly the listed entries are enabled; REJECTED / ABSTAIN entries never are. */
export function withEnabledContextualEntries(profile, entryIds) {
    const ids = new Set(entryIds);
    const copy = snapshot(profile, CONTEXTUAL_BOUNDS.nodes);
    for (const e of copy.entries) e.enabled = ids.has(e.entryId) && !NEVER_ENABLED_VERDICTS.includes(e.boardVerdict);
    return copy;
}

/**
 * Evaluate one validated contextual entry with the shared core. `chartContext` is chartContextOf(...) of the chart;
 * each condition/exclusion evaluation gets a fresh leaf context, so its leaf details stay with that part.
 * Returns the core result { result, reasons, parts } with parts.condition / parts.exclusion carrying `details`.
 */
export function evaluateContextualEntry(entry, factsOf, chartContext, options = {}) {
    const evaluate = (tree, facts) => {
        const leaf = makeLeafContext(chartContext, options);
        const r = evaluateSemanticCondition(tree, facts, leaf.ctx);
        return { ...r, details: leaf.details };
    };
    return evaluateCandidateEntry(entry, factsOf, evaluate);
}
