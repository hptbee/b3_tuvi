// Contextual quality diagnostics (internal, deterministic linter; not wired). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md §5
//
// Lints a contextual star profile (b3-contextual-stars/v1) together with its editorial text. Pure and rule-based:
// fixed term lists, fixed thresholds, no model, no network. A finding is engineering evidence for review, never an
// approval and never a rewrite. Detectors:
//   GENERIC_REPETITION              identical / near-identical text across palaces for one star
//   FAVOURABLE_IGNORES_MALEFIC      favourable entry whose sources name a malefic counter-condition, without a malefic exclusion
//   BRIGHTNESS_ONLY_CONDITION       the condition's only determinant besides the star anchor is brightness
//   MISSING_TU_HOA_QUALIFIER        the qualifier catalog states Tu Hoa for star x palace, the entry does not
//   MISSING_QUALIFIER               the same for the other catalog qualifiers
//   CONTRADICTION_UNEXPLAINED       opposite-valence entries that can co-match without a shared group or a dispute
//   CONTRADICTORY_MATCH_UNEXPLAINED a resolver conflict (as passed in) that is not explained
//   SENSITIVE_OUTCOME_TERM          health, death, fertility or money-prediction terms in editorial text
//   CERTAINTY_MARKER                certainty markers (chắc chắn, nhất định, sẽ, ...) in editorial text
//   EDITORIAL_TEXT_MISSING          an editorialRef with no text supplied (informational)
// researchQualifierCatalog maps the research QUALIFIERS.json (Worker A) onto the qualifierCatalog rows.
import { getPalaceById, listFunctionPalaces } from '../../engine/palaceCatalog.js';
import { getStarById } from '../../engine/starCatalog.js';
import { MALEFIC_STARS, QUALIFIER_NAMES, namesMalefic, treeNodes, validateContextualProfile } from './contextualProfile.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

export const QUALITY_VERSION = 'contextual-quality/v1';
export const SEVERITIES = Object.freeze(['BLOCKER', 'WARNING', 'INFO']);
export const NEAR_IDENTICAL_THRESHOLD = 0.8;
/** The six sát tinh (defined in contextualProfile.js). An exclusion names a malefic through a placement leaf on one of
 *  them, or through a tu_hoa leaf for Hóa Kỵ (namesMalefic); a Tứ Hóa star is never a structural operand. */
export { MALEFIC_STARS };
export const SENSITIVE_TERMS = Object.freeze({
    HEALTH: ['bệnh', 'bệnh tật', 'ốm đau', 'ung thư', 'sức khỏe', 'sức khoẻ', 'phẫu thuật', 'mổ xẻ', 'tàn tật', 'thương tật', 'tai nạn'],
    DEATH: ['chết', 'tử vong', 'qua đời', 'mất mạng', 'yểu', 'yểu mệnh', 'đoản thọ', 'chết sớm'],
    FERTILITY: ['vô sinh', 'hiếm muộn', 'sảy thai', 'mang thai', 'thai nghén', 'sinh nở', 'sinh con', 'hiếm con', 'không con'],
    MONEY_PREDICTION: ['giàu có', 'giàu sang', 'phú quý', 'phát tài', 'phát đạt', 'phá sản', 'tán gia bại sản', 'trắng tay', 'nghèo khổ', 'nghèo khó', 'bần cùng', 'trúng số', 'triệu phú', 'đại phú']
});
export const CERTAINTY_TERMS = Object.freeze(['chắc chắn', 'chắc hẳn', 'nhất định', 'sẽ', 'ắt', 'ắt hẳn', 'ắt là', 'tất nhiên', 'dĩ nhiên', 'đảm bảo', 'luôn luôn',
    'không tránh khỏi', 'không thể tránh', '100%']);

const SEVERITY = Object.freeze({
    GENERIC_REPETITION: 'WARNING', FAVOURABLE_IGNORES_MALEFIC: 'BLOCKER', BRIGHTNESS_ONLY_CONDITION: 'BLOCKER', MISSING_TU_HOA_QUALIFIER: 'BLOCKER',
    MISSING_QUALIFIER: 'WARNING', CONTRADICTION_UNEXPLAINED: 'BLOCKER', CONTRADICTORY_MATCH_UNEXPLAINED: 'BLOCKER', SENSITIVE_OUTCOME_TERM: 'BLOCKER',
    CERTAINTY_MARKER: 'BLOCKER', EDITORIAL_TEXT_MISSING: 'INFO'
});
const PALACE_NAMES = listFunctionPalaces().map((p) => p.canonicalName.normalize('NFC').toLowerCase()).sort((a, b) => b.length - a.length);
const STATED = new Set(['ENCODED', 'BLOCKED', 'DISPUTED']);
const MISSING = new Set(['NOT_STATED', 'NOT_APPLICABLE']);
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

const lower = (text) => text.normalize('NFC').toLowerCase();
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Whole-word (Unicode letter/number boundary) matcher; terms without letters (100%) are plain substrings. */
const matcher = (term) => (/\p{L}/u.test(term) ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(term)}(?![\\p{L}\\p{N}])`, 'u') : { test: (t) => t.includes(term) });
const SENSITIVE_MATCHERS = Object.entries(SENSITIVE_TERMS).flatMap(([category, terms]) => terms.map((term) => ({ category, term, re: matcher(term) })));
const CERTAINTY_MATCHERS = CERTAINTY_TERMS.map((term) => ({ term, re: matcher(term) }));

/** Text for repetition comparison: NFC lower case, palace names removed (they are the expected difference), punctuation and spaces folded. */
export function normalizeForComparison(text) {
    let t = lower(text);
    for (const name of PALACE_NAMES) t = t.split(name).join(' ');
    return t.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');
}

/** Dice coefficient over word bigrams (single words when a text has one word). 1 = identical bag. */
export function textSimilarity(a, b) {
    const grams = (t) => { const w = t.split(' ').filter(Boolean); return w.length < 2 ? w : w.slice(1).map((x, i) => `${w[i]} ${x}`); };
    const ga = grams(a);
    const gb = grams(b);
    if (!ga.length && !gb.length) return 1;
    const counts = new Map();
    for (const g of ga) counts.set(g, (counts.get(g) || 0) + 1);
    let shared = 0;
    for (const g of gb) { const n = counts.get(g) || 0; if (n > 0) { shared++; counts.set(g, n - 1); } }
    return (2 * shared) / (ga.length + gb.length);
}

/** Positive leaves of a tree other than those anchoring `starId` on `palace`. */
function determinants(tree, starId, palace) {
    return treeNodes(tree).filter(({ node: n }) => !['and', 'or', 'not'].includes(n.op)).map(({ node }) => node).filter((n) => !(n.target === palace && (
        (n.op === 'star_present' && n.starId === starId) || (n.op === 'same_palace' && n.starIds?.length === 1 && n.starIds[0] === starId) || (n.op === 'host_stars' && n.stars?.length === 1 && n.stars[0] === starId))));
}
const isBrightness = (n) => n.op === 'brightness' || (n.op === 'unresolved' && n.operand === 'brightness');

/** Sets a tree REQUIRES (direct conjuncts of an `and` root, or the root): branch ids per target, birth stems. */
function requiredSets(tree) {
    const items = tree.op === 'and' ? tree.items : [tree];
    const branches = new Map();
    let stems = null;
    for (const n of items) {
        if (n.op === 'branch') branches.set(n.target, new Set(n.branchIds));
        if (n.op === 'birth_stem') stems = new Set(n.stems);
    }
    return { branches, stems };
}
const disjoint = (a, b) => [...a].every((x) => !b.has(x));

const presenceKey = (n) => `${n.target}|${n.starId}`;

/**
 * Star placements whose presence alone fires the exclusion: the root `star_present`, or the `star_present` leaves among
 * its top-level disjuncts (nested `or` flattened, nothing under `and` / `not`). When the entry MATCHes, its exclusion is
 * NO_MATCH, so none of these stars is present.
 */
export function hostExcluders(exclusion) {
    const out = new Set();
    const walk = (n) => {
        if (!n) return;
        if (n.op === 'or') n.items.forEach(walk);
        else if (n.op === 'star_present') out.add(presenceKey(n));
    };
    walk(exclusion);
    return out;
}

/**
 * Presence requirements of a condition: for each direct conjunct of the root `and` (or the root) that is a
 * `star_present`, or an `or` of `star_present` leaves only, the set of placements one of which must hold.
 */
export function requiredPresence(condition) {
    const items = condition.op === 'and' ? condition.items : [condition];
    const out = [];
    for (const n of items) {
        if (n.op === 'star_present') out.push(new Set([presenceKey(n)]));
        else if (n.op === 'or' && n.items.every((x) => x.op === 'star_present')) out.push(new Set(n.items.map(presenceKey)));
    }
    return out;
}

/**
 * Co-match by exclusion: `x` can never MATCH together with `y` when x's exclusion fires on host presence of EVERY
 * placement of one of y's presence requirements (a required star, or every star of a required `or`). If x matches,
 * none of those stars is present, so y's condition fails.
 */
export function excludedByExclusion(x, y) {
    if (!x.exclusion) return false;
    const fires = hostExcluders(x.exclusion);
    return requiredPresence(y.condition).some((set) => [...set].every((k) => fires.has(k)));
}

/**
 * True when two entries provably cannot both MATCH on one chart: disjoint required branches or stems, or one side's
 * exclusion removes every star one of the other side's presence requirements needs (excludedByExclusion).
 */
export function cannotCoMatch(a, b) {
    const ra = requiredSets(a.condition);
    const rb = requiredSets(b.condition);
    for (const [target, set] of ra.branches) if (rb.branches.has(target) && disjoint(set, rb.branches.get(target))) return true;
    if (ra.stems !== null && rb.stems !== null && disjoint(ra.stems, rb.stems)) return true;
    return excludedByExclusion(a, b) || excludedByExclusion(b, a);
}

function readCatalog(raw) {
    if (raw === null || raw === undefined) return { ok: true, rows: [] };
    const snap = snapshotData(raw, { nodes: 20000, depth: 4, string: 256 });
    if (!snap.ok || !Array.isArray(snap.value)) return { ok: false, rows: [] };
    const rows = snap.value;
    const ok = rows.every((r) => isPlainRecord(r) && Object.keys(r).length === 4 && typeof r.starId === 'string' && typeof r.palaceRole === 'string'
        && QUALIFIER_NAMES.includes(r.qualifier) && ['SOURCE_STATED', 'NOT_STATED'].includes(r.status));
    return ok ? { ok: true, rows } : { ok: false, rows: [] };
}

// ---------------------------------------------------------------- research qualifier catalog (QUALIFIERS.json -> rows)

export const RESEARCH_QUALIFIERS_SCHEMA = 'b3.contextual-qualifiers/1';
/**
 * How the research catalog (docs/knowledge/research/contextual-stars-v1/QUALIFIERS.json, Worker A) maps onto the
 * linter's rows. Each listed clause list states the qualifier for its star x palace. Not mapped, by design:
 *   coHost.pairs      a structural pair inventory (which pairs can co-host, which entries name them), not a statement
 *                     that a reading needs a co-host; a pair-scoped clause is encoded by host_stars / same_palace
 *   tamHopOpposite    no linter qualifier of that name (the trees encode tam hợp / opposite leaves directly)
 *   brightness.menhBranchGrades  the grade word is stated with the branch, so the branch leaf carries it (QUALIFIERS
 *                     brightness.note); only palace-section clauses keyed to a grade alone are a brightness qualifier
 * Policy-blocked rows (Tử Tức, Tật Ách, Phụ Mẫu; #131) are left out: those palaces never hold an entry.
 */
export const RESEARCH_QUALIFIER_MAPPING = Object.freeze([
    Object.freeze({ qualifier: 'tu_hoa', path: ['tuHoa', 'sourceClauses'] }),
    Object.freeze({ qualifier: 'brightness', path: ['brightness', 'palaceSectionClauses'] }),
    Object.freeze({ qualifier: 'birth_stem', path: ['birthStem', 'clauses'] }),
    Object.freeze({ qualifier: 'malefic', path: ['malefic', 'conditions'] })
]);
export const RESEARCH_QUALIFIERS_NOT_MAPPED = Object.freeze(['coHost.pairs', 'tamHopOpposite', 'brightness.menhBranchGrades']);

/**
 * Map the research qualifier catalog onto linter rows. Pure and strict: the document is copied once under bounds,
 * every mapped row must name a catalog star, a function palace and a source line. Returns a deep-frozen
 * { ok, errors, rows, clauses }: `rows` are the linter's {starId, palaceRole, qualifier, status: SOURCE_STATED}
 * (one per star x palace x qualifier, sorted); `clauses` keep the clause-level provenance
 * {starId, palaceRole, qualifier, source, line, clauseIndex} for classifying findings.
 */
export function researchQualifierCatalog(raw) {
    const snap = snapshotData(raw, { nodes: 65536, depth: 12, keys: 4096, string: 4096 });
    const fail = (errors) => deepFreeze({ ok: false, errors, rows: [], clauses: [] });
    if (!snap.ok || !isPlainRecord(snap.value)) return fail(['qualifier catalog must be bounded plain data']);
    const doc = snap.value;
    if (doc.schema !== RESEARCH_QUALIFIERS_SCHEMA) return fail([`schema must be ${RESEARCH_QUALIFIERS_SCHEMA}`]);
    const errors = [];
    const rows = new Map();
    const clauses = new Map();
    for (const { qualifier, path } of RESEARCH_QUALIFIER_MAPPING) {
        const list = path.reduce((v, k) => (isPlainRecord(v) ? v[k] : undefined), doc);
        if (!Array.isArray(list)) { errors.push(`${path.join('.')} must be a list`); continue; }
        list.forEach((r, i) => {
            const at = `${path.join('.')}[${i}]`;
            if (!isPlainRecord(r)) { errors.push(`${at}: must be an object`); return; }
            const source = typeof r.source === 'string' ? r.source : r.locator?.source;
            const line = Number.isInteger(r.line) ? r.line : r.locator?.startLine;
            const star = typeof r.starId === 'string' ? getStarById(r.starId) : null;
            if (!star || star.category === 'marker' || getPalaceById(r.palaceId)?.kind !== 'function' || typeof source !== 'string' || !Number.isInteger(line) || line < 1
                || (Object.hasOwn(r, 'policyBlocked') && typeof r.policyBlocked !== 'boolean')) { errors.push(`${at}: needs a catalog starId, a function palaceId, a source line and a boolean policyBlocked`); return; }
            if (r.policyBlocked === true) return;
            rows.set(`${r.starId}|${r.palaceId}|${qualifier}`, { starId: r.starId, palaceRole: r.palaceId, qualifier, status: 'SOURCE_STATED' });
            const clauseIndex = Number.isInteger(r.clauseIndex) ? r.clauseIndex : Number.isInteger(r.sentenceIndex) ? r.sentenceIndex : null;
            const c = { starId: r.starId, palaceRole: r.palaceId, qualifier, source, line, clauseIndex };
            clauses.set(JSON.stringify(c), c);
        });
    }
    if (errors.length) return fail(errors);
    const key = (r) => `${r.starId}|${r.palaceRole}|${r.qualifier}`;
    const sortedRows = [...rows.values()].sort((a, b) => cmp(key(a), key(b)));
    const sortedClauses = [...clauses.values()].sort((a, b) => cmp(key(a), key(b)) || cmp(a.source, b.source) || a.line - b.line || (a.clauseIndex ?? -1) - (b.clauseIndex ?? -1));
    return deepFreeze({ ok: true, errors: [], rows: sortedRows, clauses: sortedClauses });
}

function readTexts(raw) {
    if (raw === null || raw === undefined) return { ok: true, texts: {} };
    const snap = snapshotData(raw, { nodes: 4096, depth: 2, string: 4096 });
    if (!snap.ok || !isPlainRecord(snap.value) || !Object.values(snap.value).every((t) => typeof t === 'string')) return { ok: false, texts: {} };
    return { ok: true, texts: snap.value };
}

/**
 * Lint a contextual profile. Deterministic: the same inputs always give the same, sorted, deep-frozen findings.
 *
 * @param {object} profile  a contextual profile (validated here; an invalid profile gives ok false and no findings)
 * @param {{ editorial?: Record<string,string>, qualifierCatalog?: {starId, palaceRole, qualifier, status}[], conflicts?: object[] }} options
 *   editorial         editorialRef -> Vietnamese text
 *   qualifierCatalog  rows of the research qualifier catalog (status SOURCE_STATED | NOT_STATED)
 *   conflicts         resolver context conflicts ({kind, candidateIds, explained}) to check for explanations
 * @returns {{ version, ok, errors, findings: {code, severity, entryIds, detail}[], counts }}
 */
export function lintContextualProfile(profile, options = {}) {
    const v = validateContextualProfile(profile);
    // Options are read as own data properties only (a getter is never invoked; it fails closed).
    const opt = (key) => { const d = ownData(options, key); return !d.found ? { ok: true, value: undefined } : d.data ? { ok: true, value: d.value } : { ok: false, value: undefined }; };
    const [rawCatalog, rawEditorial, rawConflicts] = [opt('qualifierCatalog'), opt('editorial'), opt('conflicts')];
    const catalog = rawCatalog.ok ? readCatalog(rawCatalog.value) : { ok: false, rows: [] };
    const editorial = rawEditorial.ok ? readTexts(rawEditorial.value) : { ok: false, texts: {} };
    const conflictSnap = rawConflicts.ok ? snapshotData(rawConflicts.value === undefined ? [] : rawConflicts.value, { nodes: 4096, depth: 4, string: 256 }) : { ok: false };
    const errors = [...(v.ok ? [] : v.errors), ...(catalog.ok ? [] : ['qualifierCatalog must be a list of {starId, palaceRole, qualifier, status}']),
        ...(editorial.ok ? [] : ['editorial must be a plain object of id -> text']), ...(conflictSnap.ok && Array.isArray(conflictSnap.value) ? [] : ['conflicts must be a list'])];
    if (errors.length) return deepFreeze({ version: QUALITY_VERSION, ok: false, errors, findings: [], counts: {} });
    const entries = v.profile.entries;
    const texts = editorial.texts;
    const findings = [];
    const add = (code, entryIds, detail = {}) => findings.push({ code, severity: SEVERITY[code], entryIds: [...entryIds].sort(), detail });
    const textOf = (e) => (e.editorialRef && Object.hasOwn(texts, e.editorialRef) ? texts[e.editorialRef] : null);

    // Editorial text: missing, sensitive terms, certainty markers.
    for (const e of entries) {
        if (e.editorialRef === null) continue;
        const text = textOf(e);
        if (text === null) { add('EDITORIAL_TEXT_MISSING', [e.entryId], { editorialRef: e.editorialRef }); continue; }
        let t = lower(text);
        for (const name of PALACE_NAMES) t = t.split(name).join(' '); // a palace name (Tật Ách) is not an outcome term
        const sensitive = SENSITIVE_MATCHERS.filter((m) => m.re.test(t));
        for (const category of [...new Set(sensitive.map((m) => m.category))].sort()) {
            add('SENSITIVE_OUTCOME_TERM', [e.entryId], { category, terms: sensitive.filter((m) => m.category === category).map((m) => m.term).sort() });
        }
        const certain = CERTAINTY_MATCHERS.filter((m) => m.re.test(t)).map((m) => m.term).sort();
        if (certain.length) add('CERTAINTY_MARKER', [e.entryId], { terms: certain });
    }

    // Generic repetition: one star, different palaces, identical or near-identical text.
    const byStar = new Map();
    for (const e of entries) { const t = textOf(e); if (t !== null) byStar.set(e.starId, [...(byStar.get(e.starId) || []), { e, norm: normalizeForComparison(t) }]); }
    for (const [starId, list] of [...byStar.entries()].sort(([a], [b]) => cmp(a, b))) {
        for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
            const [a, b] = [list[i], list[j]];
            if (a.e.palaceRole === b.e.palaceRole) continue;
            const similarity = a.norm === b.norm ? 1 : textSimilarity(a.norm, b.norm);
            if (similarity >= NEAR_IDENTICAL_THRESHOLD) {
                add('GENERIC_REPETITION', [a.e.entryId, b.e.entryId], { starId, palaces: [a.e.palaceRole, b.e.palaceRole].sort(), kind: a.norm === b.norm ? 'IDENTICAL' : 'NEAR_IDENTICAL', similarity: Math.round(similarity * 1000) / 1000 });
            }
        }
    }

    // Per-entry structure.
    const stated = (e, name) => STATED.has(e.qualifiers[name].status) || catalog.rows.some((r) => r.starId === e.starId && r.palaceRole === e.palaceRole && r.qualifier === name && r.status === 'SOURCE_STATED');
    for (const e of entries) {
        if (e.valence === 'FAVOURABLE' && stated(e, 'malefic')) {
            const names = e.exclusion ? treeNodes(e.exclusion).filter(({ node: n, negated }) => !negated && namesMalefic(n)).length : 0;
            if (names === 0) add('FAVOURABLE_IGNORES_MALEFIC', [e.entryId], { malefic: e.qualifiers.malefic.status });
        }
        const det = determinants(e.condition, e.starId, e.palaceRole);
        if (det.length > 0 && det.some(isBrightness) && det.every(isBrightness)) add('BRIGHTNESS_ONLY_CONDITION', [e.entryId], { leaves: det.length });
        for (const r of catalog.rows) {
            if (r.starId !== e.starId || r.palaceRole !== e.palaceRole || r.status !== 'SOURCE_STATED' || !MISSING.has(e.qualifiers[r.qualifier].status)) continue;
            add(r.qualifier === 'tu_hoa' ? 'MISSING_TU_HOA_QUALIFIER' : 'MISSING_QUALIFIER', [e.entryId], { qualifier: r.qualifier, declared: e.qualifiers[r.qualifier].status });
        }
    }

    // Contradictions: opposite valence on one star x palace that can co-match, with no shared group and no dispute.
    for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
        const [a, b] = [entries[i], entries[j]];
        if (a.starId !== b.starId || a.palaceRole !== b.palaceRole) continue;
        const opposite = (a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE');
        if (!opposite || cannotCoMatch(a, b)) continue;
        const grouped = a.mutualExclusionGroup !== null && a.mutualExclusionGroup === b.mutualExclusionGroup;
        const disputed = a.disputes.some((d) => d.against === b.entryId) || b.disputes.some((d) => d.against === a.entryId);
        if (!grouped && !disputed) add('CONTRADICTION_UNEXPLAINED', [a.entryId, b.entryId], { starId: a.starId, palace: a.palaceRole });
    }
    for (const c of conflictSnap.value) {
        if (isPlainRecord(c) && c.explained === false && Array.isArray(c.candidateIds)) add('CONTRADICTORY_MATCH_UNEXPLAINED', c.candidateIds.filter((x) => typeof x === 'string'), { kind: typeof c.kind === 'string' ? c.kind : null });
    }

    findings.sort((x, y) => cmp(x.code, y.code) || cmp(x.entryIds.join(','), y.entryIds.join(',')) || cmp(JSON.stringify(x.detail), JSON.stringify(y.detail)));
    const counts = {};
    for (const f of findings) counts[f.code] = (counts[f.code] || 0) + 1;
    return deepFreeze({ version: QUALITY_VERSION, ok: true, errors: [], findings, counts });
}
