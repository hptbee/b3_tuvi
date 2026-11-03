#!/usr/bin/env node
// Builds wave2f-units.json from units.src.mjs (authored) and witness-inputs.json (engine-cast witness fixtures).
// Deterministic; no engine, no network. Copied from ../v3-m3-menh-wave2e-thien-dong-units/build-units.mjs with these changes:
// two cells (menh:tu_vi, menh:thien_phu) and only the plan rows the packet authors (plan coverage = authored rows +
// NOT_AUTHORED records, never the whole cell); relations may name a contextual-stars-v2 SPECS candidate of the same cell
// (`extCandidate`, emitted in the wave 2d external form: candidateId + specsPointer + literal condition) or a wave 2d unit
// (`right: 'M3W2:menh:...'`); each relation keeps its RELATION_RULE tag (`rule`); no convention is used by any unit.
// It checks: the pinned J2 file hash; each locator line hash; that each clause is a literal substring of its line;
// the clause against its plan row (line, line hash, segments, clause hash, plan gaps); plan coverage; an explicit origin on
// every node (never defaulted); known convention ids; the reviewed tree limits; legacy candidates against SPECS (primary on
// the unit's line, same star and cell); relations; witness shape.
//   node build-units.mjs          write wave2f-units.json
//   node build-units.mjs --check  exit 1 if the committed file differs
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PACKET = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(PACKET, '..', '..', '..', '..');
export const HERE = PACKET;
const SRC = await import(pathToFileURL(join(PACKET, 'units.src.mjs')).href);
const { tuHoaCarrier, TU_HOA_PROFILE_IDS, TU_HOA_STEMS } = await import(pathToFileURL(join(ROOT, 'backend/src/knowledge/tuHoa/tuHoaProfiles.js')).href);

const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PLAN_PATH = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const W2_PATH = 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json';
const W2_SHA = 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555';
const CELLS = ['tu_vi', 'thien_phu'];
const GAP_PATH = 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/gap-units.json';
const SPECS_PATH = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
export const RESULTS = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'];
export const ORIGINS = ['SOURCE_STATED', 'SCHOOL_RULE', 'PROJECT_CONVENTION', 'EDITORIAL_SPLIT', 'RESEARCH_UNRESOLVED'];
export const DOMAINS = ['CHARACTER', 'MORALITY', 'STATUS', 'OFFICE', 'VOCATION', 'WEALTH', 'PROPERTY', 'KIN', 'MARRIAGE', 'CHILDREN', 'SERVANTS', 'TRAVEL', 'PATRONS', 'HEALTH', 'LONGEVITY', 'DEATH', 'FORTUNE', 'FATE', 'WELLBEING', 'SEAT_GRADE'];
export const VALENCES = ['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL'];
export const ENCODE_STATUSES = ['READY', 'READY_PENDING_DECISION', 'ENCODABLE_PENDING_RESEARCH', 'NEEDS_PREDICATE', 'MIGRATION_PENDING'];
const STATUS_RANK = ['READY', 'READY_PENDING_DECISION', 'ENCODABLE_PENDING_RESEARCH', 'NEEDS_PREDICATE'];
const DECISION = { 'SCH.BRIGHTNESS': 'D-1', 'SCH.TU_HOA': 'D-3', 'SCOPE-1': 'D-8a', 'M3W1B-ROW-SEAT': 'D-8', 'M3W1B-ATT-SCOPE': 'D-8', 'M3W1B-EX-DOMAIN': 'D-8', 'ATT-CONT': 'D-8', 'W1A-YEAR-PILLAR': 'D-8', 'M3W2C-SEAT-SPLIT': 'D-8', 'M3W2C-SEAT-PAIR': 'D-8', 'M3W2A-EX-DOMAIN': 'D-8', 'M3W2B-IDLE-DEF': 'D-8', 'M3W2E-210-SEX': 'D-8' };
const BRS = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const ROLES = ['POSITIVE', 'NEGATIVE', 'UNRESOLVED', 'EXCLUDED', 'CONTESTED'];
const OPS = new Set(['and', 'or', 'not', 'star_present', 'star_absent', 'same_palace', 'opposite', 'branch', 'tam_hop', 'tam_phuong_tu_chinh', 'host_stars', 'birth_stem', 'native_sex', 'tu_hoa', 'brightness', 'unresolved']);
const LIMITS = { nodes: 64, depth: 8, children: 8 };
const META = ['_o', '_c', '_alt', '_pf', '_need', '_inadm', '_sw', '_dn', '_note'];
const HOA_IDS = ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'];

const lf = (t) => t.replace(/\r\n/g, '\n');
export const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const readRoot = (p) => lf(readFileSync(join(ROOT, p), 'utf8'));
const json = (p) => JSON.parse(readRoot(p));
const segText = (text, segs) => segs.map(([a, b]) => text.slice(a, b)).join('，');

const clean = (n) => {
    if (!n || typeof n !== 'object') return n;
    const out = Object.fromEntries(Object.entries(n).filter(([k]) => !META.includes(k)));
    if (n.items) out.items = n.items.map(clean);
    if (n.item) out.item = clean(n.item);
    return out;
};
const getAt = (tree, path) => { let n = tree; for (const m of path.slice(1).matchAll(/\.items\[(\d+)\]|\.item/g)) n = m[1] !== undefined ? n.items[+m[1]] : n.item; return n; };
const T = { op: '__true' }, F = { op: '__false' };
function simplify(n) {
    if (n.op === 'and' || n.op === 'or') {
        const items = n.items.map(simplify);
        if (n.op === 'and') { if (items.some((i) => i === F)) return F; const k = items.filter((i) => i !== T); return k.length === 0 ? T : k.length === 1 ? k[0] : { ...n, items: k }; }
        if (items.some((i) => i === T)) return T; const k = items.filter((i) => i !== F); return k.length === 0 ? F : k.length === 1 ? k[0] : { ...n, items: k };
    }
    if (n.op === 'not') { const i = simplify(n.item); return i === T ? F : i === F ? T : { ...n, item: i }; }
    return n;
}
// NEUTRAL is side-aware (contract §7.2 A2); TRUE (ATT-CONT INDEPENDENT) is TRUE on either side.
function rewrite(tree, side, path, replacement) {
    const parentOf = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');
    const isNeutral = replacement && replacement.op === '__neutral';
    const isTruth = replacement && replacement.op === '__truth';
    let repl = isNeutral || isTruth ? null : clean(replacement);
    if (isTruth) repl = T;
    if (isNeutral) { if (side === 'exclusion') repl = F; else if (path === '$') repl = T; else repl = getAt(tree, parentOf(path)).op === 'or' ? F : T; }
    const copy = JSON.parse(JSON.stringify(tree));
    let out;
    if (path === '$') out = repl;
    else { const parent = getAt(copy, parentOf(path)); const m = path.match(/\.items\[(\d+)\]$/); if (m) parent.items[+m[1]] = repl; else parent.item = repl; out = copy; }
    out = simplify(out);
    if (out === F) return side === 'exclusion' ? null : (() => { throw new Error('alternative makes the condition unsatisfiable'); })();
    if (out === T) throw new Error(`alternative makes the ${side} a tautology`);
    return out;
}
function limitProblem(tree) {
    if (!tree) return null;
    let nodes = 0, bad = null;
    const v = (n, d) => { nodes++; if (d > LIMITS.depth) bad = 'depth'; const k = n.items || []; if (n.items && k.length > LIMITS.children) bad = 'children'; k.forEach((c) => v(c, d + 1)); if (n.item) v(n.item, d + 1); };
    v(tree, 1);
    return bad ? `tree limit (${bad})` : nodes > LIMITS.nodes ? `tree limit (nodes ${nodes})` : null;
}
function registry() {
    // No unit of this packet uses a convention; the family registers the wave 2d local registry (as wave 2d does).
    const files = ['docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
        'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/conventions.local.json'];
    return { files, map: new Map(files.flatMap((f) => json(f).conventions).map((c) => [c.id, c])) };
}

// ---- D-1 source-bound projection (OD-D1-D6 R12-R16 rules over w2-iztro-juan2 v1; as if adopted; NOT adopted)
export function w2Seats(profile, starId, words) {
    const { scriptFolds = {}, gradeFolds = {} } = profile.normalisation;
    const vocab = new Set([...profile.gradeVocabulary, ...Object.values(gradeFolds)]);
    const norm = (w) => { if (!vocab.has(w) && !(w in gradeFolds) && !(w in scriptFolds)) return null; let x = scriptFolds[w] ?? w; return gradeFolds[x] ?? x; };
    const per = {};
    if (words.includes('閑')) { for (const b of BRS) per[b] = { r: 'UNRESOLVED', why: 'WORD_PENDING_QBR01A' }; return per; }
    const S = []; for (const w of words) { const n = norm(w); if (n === null) { for (const b of BRS) per[b] = { r: 'UNRESOLVED', why: 'WORD_NOT_IN_PROFILE_VOCABULARY' }; return per; } S.push(n); }
    const row = profile.cells[starId];
    const seats = new Set(Object.values(row).filter((c) => c.status === 'DOCUMENTED' || c.status === 'INFERRED').map((c) => c.foldedGrade ?? c.grade));
    const hasOverlaySeat = Object.values(row).some((c) => Array.isArray(c.overlay) && c.overlay.includes('閑'));
    BRS.forEach((b, i) => {
        const raw = row[String(i + 1)];
        const served = raw.status === 'DOCUMENTED' || raw.status === 'INFERRED';
        const g = served ? (raw.foldedGrade ?? raw.grade) : null;
        const overlaid = served && Array.isArray(raw.overlay) && raw.overlay.includes('閑');
        const cands = overlaid ? [g, '陷', '閑'] : [g];
        const unknowns = [], known = [];
        for (const w of [...new Set(S)]) {
            let u = null;
            if (!seats.has(w)) u = w === '陷' && hasOverlaySeat ? 'OVERLAY_PENDING_QBR01A' : 'WORD_HAS_NO_SEAT_IN_OWN_TABLE';
            else if (!served) u = 'CELL_UNKNOWN';
            else if (['利', '利益'].includes(g) && ['利', '利益'].includes(w) && w !== g) u = 'LABEL_EQUIVALENCE_PENDING';
            if (u) unknowns.push(u); else known.push(w);
        }
        const vals = cands.map((c) => (known.includes(c) ? true : unknowns.length ? null : false));
        if (vals.includes(null)) per[b] = { r: 'UNRESOLVED', why: unknowns[0] };
        else if (!vals.every((v) => v === vals[0])) per[b] = { r: 'UNRESOLVED', why: 'OVERLAY_PENDING_QBR01A' };
        else per[b] = { r: vals[0] ? 'MATCH' : 'NO_MATCH', why: null };
    });
    return per;
}
const brNode = (xs) => ({ op: 'branch', target: 'menh', branchIds: xs.map((b) => BRS.indexOf(b) + 1) });
export function seatTree(per, host) {
    const hit = BRS.filter((b) => per[b].r === 'MATCH'), pend = BRS.filter((b) => per[b].r === 'UNRESOLVED');
    const parts = [...(hit.length ? [brNode(hit)] : []), ...(pend.length === 12 ? [{ op: 'unresolved', operand: 'formation' }] : pend.length ? [{ op: 'and', items: [brNode(pend), { op: 'unresolved', operand: 'formation' }] }] : [])];
    return parts.length === 0 ? { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: host }, { op: 'not', item: { op: 'star_present', target: 'menh', starId: host } }] } : parts.length === 1 ? parts[0] : { op: 'or', items: parts };
}
// clean() with brightness leaves of `host` replaced by f(rawLeaf); null when no leaf was replaced.
function relabelRaw(raw, host, f) {
    let hit = false;
    const go = (n) => {
        if (!n || typeof n !== 'object') return n;
        if (n.op === 'brightness' && n.star === host) { const r = f(n); if (r) { hit = true; return r; } }
        const out = Object.fromEntries(Object.entries(n).filter(([k]) => !META.includes(k)));
        if (n.items) out.items = n.items.map(go);
        if (n.item) out.item = go(n.item);
        return out;
    };
    const t = raw ? go(raw) : null;
    return { tree: t, hit };
}

export function build({ src = SRC, witnessInputs } = {}) {
    const errors = [];
    const j2Text = readRoot(J2_PATH);
    if (sha(j2Text) !== J2_SHA) errors.push(`J2 file hash ${sha(j2Text)} is not the pinned ${J2_SHA}`);
    const L = j2Text.split('\n');
    const plan = json(PLAN_PATH);
    if (plan.decisionRefs?.J2?.fileSha256 !== J2_SHA) errors.push('plan J2 pin differs');
    const w2 = json(W2_PATH);
    if (w2.contentSha256 !== W2_SHA) errors.push('w2 profile content hash differs');
    const { files: regFiles, map: reg } = registry();
    const planRows = new Map();
    for (const c of plan.cells.filter((c) => CELLS.includes(c.starId))) for (const r of c.clauses) planRows.set(r.clauseId, { ...r, starId: c.starId });
    const wiPath = join(PACKET, 'witness-inputs.json');
    const wi = witnessInputs ?? (existsSync(wiPath) ? JSON.parse(lf(readFileSync(wiPath, 'utf8'))) : { witnesses: {} });
    const units = []; const ids = new Set(); const planGaps = [];
    const specs = json(SPECS_PATH);
    const gap = json(GAP_PATH);
    const gapIds = new Set(gap.units.map((u) => u.unitId));
    // Other registered Wave 2 packets: a relation right may be a full M3:menh:... unit id of wave 2a, 2b, 2c or 2e (co-host peers, R5).
    const otherWave2Ids = new Set(['v3-m3-menh-wave2a-units/wave2a-units.json', 'v3-m3-menh-wave2b-units/wave2b-units.json', 'v3-m3-menh-wave2c-units/wave2c-units.json', 'v3-m3-menh-wave2e-thien-dong-units/wave2e-units.json'].flatMap((f) => json('docs/knowledge/research/' + f).units.map((u) => u.unitId)));
    // A LIVE_PEER relation that carries a convention makes both of its units depend on that convention (wave 2a review H1).
    const relBlockers = new Map();
    for (const r of src.RELATIONS) {
        if (r.peerEffect !== 'LIVE_PEER' || !r.convention || !r.right) continue;
        for (const [x, y] of [[r.left, r.right], [r.right, r.left]]) {
            const b = r.convention === 'M3W2A-EX-DOMAIN' ? `D-8 (M3W2A-EX-DOMAIN clause c via LIVE_PEER ${y})` : `${r.convention} (LIVE_PEER ${y})`;
            (relBlockers.get(x) ?? relBlockers.set(x, []).get(x)).push(b);
        }
    }
    for (const a of src.UNITS) {
        const unitId = `M3:menh:${a.id}`;
        const err = (m) => errors.push(`${unitId}: ${m}`);
        if (ids.has(unitId)) err('duplicate id'); ids.add(unitId);
        const text = L[a.line - 1];
        if (text === undefined) { err(`no J2 line ${a.line}`); continue; }
        if (!text.includes(a.clause)) err(`clause is not a substring of J2:${a.line}`);
        const row = planRows.get(a.plan);
        let clauseText = null, clauseSha256 = null, segments = null;
        if (!row) err(`unknown plan clause ${a.plan}`);
        else {
            if (row.starId !== a.host) err(`plan clause ${a.plan} is not ${a.host}`);
            if (row.line !== a.line) err(`plan clause ${a.plan} is on J2:${row.line}`);
            if (row.lineSha256 !== sha(text)) err(`J2:${a.line} line hash differs from the plan`);
            segments = row.segments; clauseText = segText(text, segments); clauseSha256 = sha(clauseText);
            if (clauseSha256 !== row.clauseSha256) err(`plan clause hash for ${a.plan} does not recompute`);
            if (a.planRowGap === 'OUTSIDE') { if (clauseText.includes(a.clause)) err('planRowGap OUTSIDE but the clause is inside the plan row'); planGaps.push({ unitId, plan: a.plan, kind: 'OUTSIDE', text: a.clause }); }
            else if (a.planRowGap === 'EXTENDS') {
                if (!a.clauseInPlan || !a.clause.startsWith(a.clauseInPlan) || !clauseText.includes(a.clauseInPlan) || clauseText.includes(a.clause)) err('planRowGap EXTENDS: clauseInPlan must be the in-row prefix and the clause must extend beyond the row');
                planGaps.push({ unitId, plan: a.plan, kind: 'EXTENDS', text: a.clause.slice(a.clauseInPlan.length) });
            } else if (a.split) { if (!clauseText.includes(a.clause)) err(`split clause is not inside plan clause ${a.plan}`); }
            else if (a.seatText && a.clause !== clauseText && text.includes(clauseText)) {
                // Two-arm table row (wave 2f): the unit encodes one verdict arm of a contiguous plan row; the seat word starts the row.
                if (!clauseText.startsWith(a.seatText) || !clauseText.endsWith(a.clause)) err(`seatText must start the plan clause and the clause must be its final arm: ${clauseText}`);
            } else if (text.includes(clauseText)) { if (a.clause !== clauseText && `${a.clause}。` !== clauseText) err(`clause differs from plan clause text ${clauseText}`); }
            else {
                const last = text.slice(...segments.at(-1)), seat = segText(text, segments.slice(0, -1));
                if (a.clause !== last) err(`non-contiguous plan clause: clause must be the verdict segment ${last}`);
                if (a.seatText !== seat) err(`seatText must be ${seat}`);
            }
        }
        if (!VALENCES.includes(a.valence)) err(`valence ${a.valence}`);
        if (!a.domains?.length || a.domains.some((d) => !DOMAINS.includes(d))) err(`domains ${a.domains}`);
        if (!ENCODE_STATUSES.includes(a.encodeStatus)) err(`encodeStatus ${a.encodeStatus}`);
        if (!a.gloss || !a.glossVi) err('gloss and glossVi required');
        const nodes = [], conventions = [], altSpecs = [], inadmFromNodes = [], hoaOperands = [], dnNodes = [], brightLeaves = [];
        const walk = (n, side, path, depth, inherited, count) => {
            if (!n || typeof n !== 'object') { err(`${side} ${path}: not a node`); return; }
            if (++count.n > LIMITS.nodes || depth > LIMITS.depth) err(`${side}: tree limit`);
            if (!OPS.has(n.op)) err(`${side} ${path}: unknown op ${n.op}`);
            if (!n._o) err(`${side} ${path}: node without origin (never defaulted)`);
            else if (!ORIGINS.includes(n._o)) err(`${side} ${path}: origin ${n._o}`);
            const own = n._c || [];
            for (const id of own) if (!reg.has(id)) err(`unknown convention ${id}`);
            if (n._o === 'PROJECT_CONVENTION' && !own.length && !inherited.length) err(`${side} ${path}: PROJECT_CONVENTION node names no convention`);
            if (n._o === 'SCHOOL_RULE' && !own.some((id) => id.startsWith('SCH.'))) err(`${side} ${path}: SCHOOL_RULE node without SCH.* id`);
            if (n._o === 'RESEARCH_UNRESOLVED' && !own.some((id) => id.startsWith('RU.'))) err(`${side} ${path}: RESEARCH_UNRESOLVED node without RU.* id`);
            if (n.op === 'unresolved' && !own.length && !inherited.length && !n._need) err(`${side} ${path}: placeholder outside any convention`);
            if (n._need && (n.op !== 'unresolved' || n._o !== 'SOURCE_STATED')) err(`${side} ${path}: a missing-predicate node must be a SOURCE_STATED placeholder`);
            if (n._dn && (n._need !== 'day_night_birth' || !['DAY', 'NIGHT'].includes(n._dn))) err(`${side} ${path}: _dn only on a day_night_birth placeholder`);
            if (n.op === 'unresolved' && !n._pf && (own.some((id) => id.startsWith('RU.')) || n._need)) err(`${side} ${path}: placeholder without placeholderFor`);
            if (n.op === 'brightness') {
                if (!own.includes('SCH.BRIGHTNESS')) err(`${side} ${path}: brightness leaf must be SCH.BRIGHTNESS`);
                if (!Array.isArray(n._sw) || !n._sw.length) err(`${side} ${path}: brightness leaf without source words (_sw)`);
                brightLeaves.push({ side, path, star: n.star, grades: n.grades, words: n._sw });
            }
            const hoa = [n.starId, n.star, ...(n.starIds ?? [])].filter((s) => HOA_IDS.includes(s));
            if (n.op === 'tu_hoa') hoaOperands.push({ side, path, form: 'CARRIER', star: n.star, slot: n.hoa });
            else if (hoa.length) hoaOperands.push({ side, path, form: 'MARKER', slots: hoa });
            if ((n.op === 'tu_hoa' || hoa.length) && ![...own, ...inherited].includes('SCH.TU_HOA')) err(`${side} ${path}: Tứ Hóa operand outside SCH.TU_HOA`);
            const rec = { side, path, op: n.op, origin: n._o, conventions: own };
            if (inherited.length) rec.withinConventions = [...inherited];
            if (n._pf) rec.placeholderFor = n._pf;
            if (n._need) rec.predicateNeed = n._need;
            if (n._dn) { rec.dayNight = n._dn; dnNodes.push({ side, path, kind: n._dn }); }
            if (n._sw) rec.sourceWords = n._sw;
            if (n.op === 'unresolved') rec.unresolvedReason = n._need ? 'PREDICATE_UNSUPPORTED' : n._o === 'PROJECT_CONVENTION' ? 'CONVENTION_OPEN' : [...own, ...inherited].includes('RU.READING_OPEN') ? 'READING_OPEN' : 'FORMATION_UNDEFINED';
            for (const x of n._inadm || []) inadmFromNodes.push(x);
            nodes.push(rec);
            for (const id of own) conventions.push({ id, side, path });
            for (const alt of n._alt || []) altSpecs.push({ ...alt, side, path });
            if (n.items) { if (!n.items.length || n.items.length > LIMITS.children) err(`${side} ${path}: children`); n.items.forEach((c, i) => walk(c, side, `${path}.items[${i}]`, depth + 1, [...new Set([...inherited, ...own])], count)); }
            if (n.item) walk(n.item, side, `${path}.item`, depth + 1, [...new Set([...inherited, ...own])], count);
        };
        walk(a.condition, 'condition', '$', 1, [], { n: 0 });
        if (a.exclusion) walk(a.exclusion, 'exclusion', '$', 1, [], { n: 0 });
        const condition = clean(a.condition), exclusion = a.exclusion ? clean(a.exclusion) : null;
        if (condition.op !== 'and' || !condition.items.some((i) => i.target === 'menh' && ((i.op === 'star_present' && i.starId === a.host) || (i.op === 'same_palace' && (i.starIds || []).includes(a.host))))) err('condition must be an and holding the host in Mệnh (star_present, or same_palace naming the host)');
        if (dnNodes.some((d) => d.side !== 'condition')) err('day_night_birth only on the condition side');
        const alternatives = [];
        for (const s of altSpecs) {
            if (!reg.has(s.conv)) { err(`alternative of unknown convention ${s.conv}`); continue; }
            try {
                const tree = rewrite(s.side === 'condition' ? condition : exclusion, s.side, s.path, s.replace);
                const lim = limitProblem(tree); if (lim) err(`alternative ${s.conv}/${s.id}: ${lim}`);
                alternatives.push({ convention: s.conv, alternative: s.id, rewrite: s.rewrite, side: s.side, path: s.path, [s.side]: tree });
            } catch (e) { err(`alternative ${s.conv}/${s.id} at ${s.side} ${s.path}: ${e.message}`); }
        }
        // Authored whole-unit alternatives (M3W2A-EX-DOMAIN/ENTAILED_AS_ARM): an exclusion tree and/or dropped relations (wave 2a shape).
        for (const x of a.extraAlternatives || []) {
            if (!reg.has(x.convention)) { err(`extra alternative of unknown convention ${x.convention}`); continue; }
            if (!['exclusion', 'relation'].includes(x.side) || x.path !== '$') err(`extra alternative ${x.alternative}: side/path`);
            const out = { convention: x.convention, alternative: x.alternative, rewrite: x.rewrite, side: x.side, path: x.path };
            if (x.side === 'exclusion') { const ex = exclusion ? { op: 'or', items: [exclusion, clean(x.exclusion)] } : clean(x.exclusion); const lim = limitProblem(ex); if (lim) err(`extra alternative: ${lim}`); out.exclusion = ex; }
            if (x.dropsRelations) out.dropsRelations = [...x.dropsRelations];
            alternatives.push(out);
        }
        // D-1 projection: source-bound W2 seat sets for every brightness leaf of the host (never the runtime table)
        const projections = [];
        if (brightLeaves.some((b) => b.star === a.host) && src.SOURCE_BOUND_HOSTS.includes(a.host) && brightLeaves.every((b) => Array.isArray(b.words) && b.words.length)) {
            const f = (leaf) => seatTree(w2Seats(w2, a.host, leaf._sw), a.host);
            const c = relabelRaw(a.condition, a.host, f), x = relabelRaw(a.exclusion, a.host, f);
            const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'SOURCE_BOUND_W2 (D-1 projection: w2-iztro-juan2 v1 as if OD-D1-D6 were adopted; school rule, never decisive)', rewrite: 'SOURCE_TABLE (R12 閑 set rule, R13 no-referent UNRESOLVED, R14 利/利益 pending, R15 words distinct)', side: 'both', path: '$', condition: c.tree, exclusion: x.tree };
            const lim = limitProblem(alt.condition) || limitProblem(alt.exclusion);
            if (lim) err(`source-bound alternative: ${lim}`); else alternatives.push(alt);
            for (const b of brightLeaves.filter((l) => l.star === a.host)) { const per = w2Seats(w2, a.host, b.words); projections.push({ side: b.side, path: b.path, words: b.words, match: BRS.filter((k) => per[k].r === 'MATCH'), pending: BRS.filter((k) => per[k].r === 'UNRESOLVED').map((k) => `${k}:${per[k].why}`) }); }
            const qa = src.QA_VARIANTS?.[a.host];
            if (qa && brightLeaves.some((l) => l.star === a.host && l.words.every((w) => ['陷', '陷地', '陷宮'].includes(w)))) {
                const g = (leaf) => (leaf._sw.every((w) => ['陷', '陷地', '陷宮'].includes(w)) ? brNode(qa.seats) : null);
                const c2 = relabelRaw(a.condition, a.host, g), x2 = relabelRaw(a.exclusion, a.host, g);
                alternatives.push({ convention: 'SCH.BRIGHTNESS', alternative: `${qa.disposition}_QA_LAYER (SOURCE_VARIANT: ${qa.text}; recorded, never decisive)`, rewrite: 'SOURCE_VARIANT seat set for 陷 leaves only; other leaves unchanged', side: 'both', path: '$', condition: c2.tree, exclusion: x2.tree });
            }
        }
        if (a.existingEncoding?.specsExclusionAlternative) {
            const cand = json('docs/knowledge/research/contextual-stars-v2/SPECS.json').candidates.find((c) => c.id === a.existingEncoding.candidateId);
            if (!cand) err(`unknown SPECS candidate ${a.existingEncoding.candidateId}`);
            else if (!(cand.evidence || []).some((e) => e.source === 'J2' && e.role === 'primary' && e.startLine === a.line)) err(`${cand.id} is not primary on J2:${a.line}`);
            else if (!exclusion || !conventions.some((c) => c.id === 'EX-4' && c.side === 'exclusion' && c.path === '$')) err('which-entry alternative needs an EX-4 exclusion root');
            else { const lim = limitProblem(cand.exclusion); if (lim) err(`SPECS exclusion: ${lim}`); alternatives.push({ convention: 'EX-4', alternative: `WHICH_ENTRY_TU_VI (D-8: the exclusion of ${cand.id}, from the Tử Vi entry counter-verses)`, rewrite: 'EXCLUSION_REPLACE (existing SPECS encoding of the same locator)', side: 'exclusion', path: '$', exclusion: cand.exclusion }); }
        }
        let legacySuccessorOf = null;
        if (a.legacy) {
            for (const id of a.legacy) {
                const cand = specs.candidates.find((c) => c.id === id);
                if (!cand) err(`unknown SPECS candidate ${id}`);
                else if (cand.starId !== a.host || cand.palaceRole !== 'menh') err(`${id} is not a ${a.host} Mệnh candidate`);
                else if (!(cand.evidence || []).some((e) => e.source === 'J2' && e.role === 'primary' && e.startLine === a.line)) err(`${id} is not primary on J2:${a.line}`);
            }
            legacySuccessorOf = { candidateIds: [...a.legacy], relation: 'V3_SUCCESSOR_ENCODING', specs: 'docs/knowledge/research/contextual-stars-v2/SPECS.json',
                note: 'The legacy SPECS candidate(s) encode the same J2 clause; they stay frozen and evaluation context only. This unit is the wave-format successor (engine-cast witnesses, current conventions); never two witnesses, and a consumer must show one identity per clause.' };
        }
        const has = (id) => conventions.some((c) => c.id === id);
        const notComputable = [];
        if (has('SCH.BRIGHTNESS')) notComputable.push('SCH.BRIGHTNESS (profile or table not approved: D-1)');
        if (a.layer === 'BRANCH_TABLE' && a.seatLabel) notComputable.push('SCH.BRIGHTNESS/GRADE_AS_CONDITION (D-1: the seat label read as a brightness condition; NOT_COMPUTABLE_YET)');
        if (has('SCH.TU_HOA')) notComputable.push('SCH.TU_HOA (D-3 not adopted: TU_HOA_BINDING_UNRESOLVED in the primary result; per-profile results are recorded per witness)');
        if (has('SCOPE-1')) notComputable.push('SCOPE-1/DIRECTIONAL (NOT_COMPUTABLE_YET)');
        if (has('EX-1')) notComputable.push('EX-1/PAIR_LEVEL (ATTACH_PAIR_LEVEL: no attachments entry)', 'EX-1/ENTRY_LEVEL (NOT_COMPUTABLE_YET)');
        if (a.exclusionRule) notComputable.push('M3W2A-EX-DOMAIN/LITERAL_EX4 (every adverse own-entry counter-clause as an arm; NOT_COMPUTABLE_YET: see exclusionRule.notIncluded)');
        if (dnNodes.length) notComputable.push('SCH.BRIGHTNESS/DAY_NIGHT (no day/night boundary is ruled: the DAY_NIGHT_ALTERNATIVES are evaluated per witness, never chosen; DN-E needs the birthplace)');
        notComputable.push(...(a.notComputableExtra || []));
        for (const d of notComputable) if (!reg.has(d.split(/[ /]/)[0])) err(`notComputable names unknown convention: ${d}`);
        // D-3 sensitivity: stems at which the registered complete profiles disagree on a reached operand
        let tuHoa = null;
        if (hoaOperands.length) {
            const sens = new Set();
            for (const op of hoaOperands) for (let si = 0; si < 10; si++) {
                const slots = op.form === 'CARRIER' ? [op.slot] : op.slots;
                for (const slot of slots) {
                    const cs = TU_HOA_PROFILE_IDS.map((p) => tuHoaCarrier(p, si, slot));
                    const differ = op.form === 'CARRIER' ? new Set(cs.map((c) => c === op.star)).size > 1 : new Set(cs).size > 1;
                    if (differ) sens.add(TU_HOA_STEMS[si]);
                }
            }
            tuHoa = { operands: hoaOperands, profiles: [...TU_HOA_PROFILE_IDS], sensitiveStems: TU_HOA_STEMS.filter((s) => sens.has(s)), rule: 'L-10: one profile per whole tree; determinate only when every profile agrees, otherwise UNRESOLVED (TU_HOA_PROFILE_DEPENDENT). The primary result keeps TU_HOA_BINDING_UNRESOLVED.' };
        }
        const dayNight = dnNodes.length ? { nodes: dnNodes, alternatives: src.DAY_NIGHT_ALTERNATIVES.map((d) => d.id), chosen: null } : null;
        const witnesses = (wi.witnesses[unitId] || []).map((w) => ({ kind: 'ENGINE_CAST', ...w }));
        for (const w of witnesses) {
            if (!ROLES.includes(w.role)) err(`witness ${w.id}: role ${w.role}`);
            if (!RESULTS.includes(w.expected)) err(`witness ${w.id}: expected ${w.expected}`);
            if (!w.cast || ![w.cast.day, w.cast.month, w.cast.year, w.cast.hour].every(Number.isInteger) || ![1, -1].includes(w.cast.gender)) err(`witness ${w.id}: cast input`);
        }
        const pos = witnesses.find((w) => w.role === 'POSITIVE');
        const blockers = new Set(a.blockers.filter((b) => !(a.layer === 'BRANCH_TABLE' && /^D-1 \(seat label\)$/.test(b)) && !/^D-8a$/.test(b) && !/^D-1$/.test(b) && !/^D-3$/.test(b)));
        for (const c of conventions) if (DECISION[c.id]) blockers.add(`${DECISION[c.id]} (${c.id})`);
        if (a.layer === 'BRANCH_TABLE' && a.seatLabel) blockers.add('D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION)');
        if (a.exclusionRule) blockers.add('D-8 (M3W2A-EX-DOMAIN arm selection)');
        for (const n of nodes) if (n.predicateNeed) blockers.add(`H-P2-1 ${n.predicateNeed}${n.side === 'exclusion' ? ' (exclusion arm)' : ''}`);
        for (const b of relBlockers.get(a.id) || []) blockers.add(b);
        if (a.existingEncoding) { blockers.add(`existing SPECS candidate ${a.existingEncoding.candidateId} (${a.existingEncoding.relation}): migrate, do not encode twice`); blockers.add('D-8 (which entry governs the pair)'); }
        const derivedDecision = [...blockers].some((b) => /^D-/.test(b));
        const encodeStatusIfNew = a.encodeStatus;
        if (!STATUS_RANK.includes(encodeStatusIfNew)) err(`authored encodeStatus ${encodeStatusIfNew}`);
        if (encodeStatusIfNew === 'READY' && derivedDecision) err('READY but depends on an owner decision (D-*)');
        if (encodeStatusIfNew === 'READY' && [...blockers].length) err(`READY with blockers ${[...blockers]}`);
        if (nodes.some((n) => n.predicateNeed && n.side === 'condition') && encodeStatusIfNew !== 'NEEDS_PREDICATE') err('a condition-side missing predicate requires NEEDS_PREDICATE');
        if (encodeStatusIfNew === 'NEEDS_PREDICATE' && !nodes.some((n) => n.predicateNeed && n.side === 'condition')) err('NEEDS_PREDICATE without a condition-side missing predicate');
        const encodeStatus = a.existingEncoding ? 'MIGRATION_PENDING' : encodeStatusIfNew;
        units.push({
            unitId, source: 'M3_AUTHORED', coverage: 'RESEARCH_ONLY', cellId: `menh:${a.host}`, starId: a.host, palace: 'menh', supporting: false, kind: a.kind, layer: a.layer,
            planClauseId: a.plan, ...(a.split ? { split: a.split } : {}), ...(a.planRowGap ? { planRowGap: a.planRowGap } : {}),
            locator: { source: 'J2', path: J2_PATH, line: a.line, lfLineSha256: sha(text) },
            clause: a.clause, clauseSha256: sha(a.clause), planClause: row ? { segments, text: clauseText, clauseSha256 } : null,
            ...(a.seatText ? { seatText: a.seatText } : {}), ...(a.seatLabel ? { seatLabel: a.seatLabel } : {}),
            gloss: a.gloss, glossVi: a.glossVi, valence: a.valence, valenceBasis: a.valenceBasis,
            domains: a.domains, ...(a.kinRole ? { kinRole: a.kinRole } : {}), ...(a.healthStatus ? { healthStatus: a.healthStatus } : {}), timing: 'NATAL', nature: 'TRADITIONAL_SYMBOLIC',
            condition, exclusion, conventions, alternatives, notComputable, inadmissible: [...(a.inadmissible || []), ...new Set(inadmFromNodes)], nodes,
            ...(projections.length ? { brightnessProjection: projections } : {}), ...(tuHoa ? { tuHoa } : {}), ...(dayNight ? { dayNight } : {}),
            ...(a.predicateQuestion ? { predicateQuestion: a.predicateQuestion } : {}),
            disputes: a.disputes || [], ...(a.disputesNote ? { disputesNote: a.disputesNote } : {}),
            expected: pos ? { result: pos.expected, decisive: pos.decisive || [], witness: pos.id } : null,
            ...(a.exclusionRule ? { exclusionRule: a.exclusionRule } : {}), ...(a.existingEncoding ? { existingEncoding: (({ specsExclusionAlternative, ...e }) => e)(a.existingEncoding) } : {}), ...(legacySuccessorOf ? { legacySuccessorOf } : {}),
            notes: a.notes, witnesses, encodeStatus, ...(encodeStatus !== encodeStatusIfNew ? { encodeStatusIfNew } : {}), blockers: [...blockers].sort(),
            status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: 'WITHHELD', traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
            publication: 'WITHHELD',
        });
    }
    // Plan coverage: the authored rows, plus every other row of a cell that carries a whole-cell NOT_AUTHORED record.
    const authoredPlan = new Set([...src.UNITS.map((u) => u.plan), ...src.IDENTITY_CLAUSES.map((c) => c.plan)]);
    const notAuthoredCells = new Set(src.NOT_AUTHORED.filter((n) => n.startLine === undefined).map((n) => n.cell));
    const planCoverage = [];
    for (const starId of CELLS) {
        const rows = [...planRows.entries()].filter(([, r]) => r.starId === starId).map(([id]) => id);
        const authored = rows.filter((id) => authoredPlan.has(id)), rest = rows.filter((id) => !authoredPlan.has(id));
        if (rest.length && !notAuthoredCells.has(`menh:${starId}`)) errors.push(`menh:${starId}: plan rows ${rest} are neither authored nor covered by a whole-cell NOT_AUTHORED record`);
        planCoverage.push({ cellId: `menh:${starId}`, planRows: rows.length, authored, notAuthored: rest });
    }
    for (const id of authoredPlan) if (!planRows.has(id)) errors.push(`authored plan row ${id} is unknown`);
    const identityClauses = src.IDENTITY_CLAUSES.map((c) => { const row = planRows.get(c.plan), text = L[c.line - 1]; if (!row || segText(text, row.segments) !== c.clause) errors.push(`identity clause ${c.plan} does not match its plan row`); return { ...c, lfLineSha256: sha(text), clauseSha256: row ? row.clauseSha256 : null }; });
    const notAuthored = src.NOT_AUTHORED.map((n) => (n.startLine === undefined ? { ...n } : { ...n, lfSpanSha256: sha(L.slice(n.startLine - 1, n.endLine).join('\n')) }));
    const unitIds = new Set(units.map((u) => u.unitId));
    const relations = src.RELATIONS.map((r) => {
        const left = `M3:menh:${r.left}`;
        if (!unitIds.has(left)) errors.push(`relation: unknown unit ${left}`);
        if ([r.right, r.extCandidate, r.extClause].filter(Boolean).length !== 1) errors.push(`relation ${left}: exactly one of right, extCandidate and extClause`);
        if (!['LIVE_PEER', 'SHOWN_TOGETHER', 'NONE', 'REPLACES_RIGHT'].includes(r.peerEffect)) errors.push(`relation ${left}: peerEffect ${r.peerEffect}`);
        if (!/^R[1-5]$/.test(r.rule || '')) errors.push(`relation ${left}: rule ${r.rule}`);
        if (!r.basis) errors.push(`relation ${left}: basis`);
        let right = null, external = null;
        if (r.right) {
            right = r.right.startsWith('M3W2:') || r.right.startsWith('M3:') ? r.right : `M3:menh:${r.right}`;
            if (right.startsWith('M3W2:') ? !gapIds.has(right) : right.startsWith('M3:') && otherWave2Ids.has(right) ? false : !unitIds.has(right)) errors.push(`relation ${left}: unknown unit ${right}`);
        } else if (r.extClause) {
            // Clause-identified external with a packet-authored literal guard (wave2Relations: clauseSha256 + condition -> absence guard).
            const x = r.extClause, t = L[x.line - 1] || '';
            if (!t.includes(x.clause)) errors.push(`relation ${left}: external clause not in J2:${x.line}`);
            if (r.peerEffect === 'LIVE_PEER' && !x.condition) errors.push(`relation ${left}: external live peer needs its literal condition`);
            external = { cellId: x.cellId, planClauseId: x.planClauseId, line: x.line, clause: x.clause, lfLineSha256: sha(t), clauseSha256: sha(x.clause), condition: clean(x.condition) };
        } else {
            const index = specs.candidates.findIndex((c) => c.id === r.extCandidate);
            const cand = specs.candidates[index];
            if (!cand) errors.push(`relation ${left}: unknown SPECS candidate ${r.extCandidate}`);
            else {
                if (r.rule !== 'R5' && cand.starId !== r.left.split(':')[0]) errors.push(`relation ${left}: ${cand.id} is not a ${r.left.split(':')[0]} candidate`);
                if (cand.palaceRole !== 'menh') errors.push(`relation ${left}: ${cand.id} is not a Mệnh candidate`);
                external = { cellId: `menh:${cand.starId}`, candidateId: cand.id, line: (cand.evidence || []).find((e) => e.role === 'primary')?.startLine ?? null, specsPointer: `/candidates/${index}`, condition: cand.condition };
                if (r.peerEffect === 'LIVE_PEER' && !cand.condition) errors.push(`relation ${left}: external live peer needs its literal condition`);
            }
        }
        return { left, ...(right ? { right } : {}), ...(external ? { external } : {}), type: r.type, relationStatus: r.relationStatus, peerEffect: r.peerEffect, rule: r.rule, basis: r.basis };
    });
    for (const u of units) u.relations = relations.filter((r) => r.left === u.unitId || r.right === u.unitId).map((r) => ({ with: r.left === u.unitId ? (r.right || r.external.candidateId || r.external.clauseSha256) : r.left, peerEffect: r.peerEffect, relationStatus: r.relationStatus, rule: r.rule }));
    const packetDisputes = src.PACKET_DISPUTES.map((d) => ({ ...d, lines: d.lines.map((l) => ({ line: l, lfLineSha256: sha(L[l - 1]) })) }));
    const tally = (xs) => xs.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
    const doc = {
        schema: 'b3.v3-m3-menh-wave2f-units/1',
        about: 'P2 STAR_PLACEMENT units for menh:tu_vi and menh:thien_phu (M3 Mệnh wave 2f: five successor encodings of fully source-stated legacy SPECS candidates). AI domain research by Claude (claude-opus-5-5): not a human, expert or owner decision; not a release. Built by build-units.mjs from units.src.mjs and witness-inputs.json. Trees are proposed inputs to the P2 encoder, not encodings. Each unit is the wave-format successor of the legacy SPECS candidate(s) it names (legacySuccessorOf); the legacy candidates are unchanged.',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { j2: { path: J2_PATH, fileLfSha256: J2_SHA }, plan: PLAN_PATH, brightnessProfile: { path: W2_PATH, profileId: 'w2-iztro-juan2', version: 1, contentSha256: W2_SHA, adopted: false }, tuHoaProfiles: 'backend/src/knowledge/tuHoa/profiles.v1.json', conventionRegistries: regFiles },
        dayNightAlternatives: src.DAY_NIGHT_ALTERNATIVES,
        counts: {
            units: units.length, byCell: tally(units.map((u) => u.cellId)), byEncodeStatus: tally(units.map((u) => u.encodeStatus)),
            byPositiveResult: tally(units.map((u) => u.expected?.result ?? 'NO_WITNESS')),
            witnesses: units.reduce((s, u) => s + u.witnesses.length, 0), witnessesByRole: tally(units.flatMap((u) => u.witnesses.map((w) => w.role))),
            relations: relations.length, livePeers: relations.filter((r) => r.peerEffect === 'LIVE_PEER').length,
        },
        planCoverage, units, relations, identityClauses, notAuthored, planGaps, packetDisputes,
    };
    return { doc, errors };
}
export const serialize = (doc) => `${JSON.stringify(doc, null, 1)}\n`;
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const out = serialize(doc), file = join(PACKET, 'wave2f-units.json');
    if (process.argv.includes('--check')) {
        const cur = existsSync(file) ? lf(readFileSync(file, 'utf8')) : '';
        if (cur !== out) { console.error('wave2f-units.json is stale (node build-units.mjs)'); process.exit(1); }
        console.log('wave2f-units.json is current'); process.exit(0);
    }
    writeFileSync(file, out);
    console.log(JSON.stringify(doc.counts));
}
