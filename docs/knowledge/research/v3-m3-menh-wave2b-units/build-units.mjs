#!/usr/bin/env node
// Builds wave2b-units.json from units.src.mjs (authored) and witness-inputs.json (engine-cast witness fixtures found
// by a read-only scratch search outside the repository). Deterministic; no engine, no network.
// It checks: the pinned J2 file hash; each locator line hash; that each clause is a literal substring of its line;
// the clause against its plan row (menh-batch.authored.json: line, line hash, segments, clause hash); plan coverage
// of both cells; an explicit origin on every node (never defaulted); known convention ids; placeholders only inside
// a convention or a research-unresolved node; the reviewed tree limits; relations; witness shape.
//   node build-units.mjs          write wave2b-units.json
//   node build-units.mjs --check  exit 1 if the committed file differs
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as SRC from './units.src.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..', '..', '..');
const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const J2_SHA = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const PLAN_PATH = 'docs/knowledge/research/v3-m3-menh-batch-1/menh-batch.authored.json';
const CELLS = ['liem_trinh', 'that_sat'];
export const RESULTS = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'];
export const ORIGINS = ['SOURCE_STATED', 'SCHOOL_RULE', 'PROJECT_CONVENTION', 'EDITORIAL_SPLIT', 'RESEARCH_UNRESOLVED'];
export const DOMAINS = ['CHARACTER', 'MORALITY', 'STATUS', 'OFFICE', 'VOCATION', 'WEALTH', 'PROPERTY', 'KIN', 'MARRIAGE', 'CHILDREN', 'SERVANTS', 'TRAVEL', 'PATRONS', 'HEALTH', 'LONGEVITY', 'DEATH', 'FORTUNE', 'FATE', 'WELLBEING', 'SEAT_GRADE'];
export const VALENCES = ['FAVOURABLE', 'UNFAVOURABLE', 'MIXED', 'NEUTRAL'];
// MIGRATION_PENDING (as in wave 1a): an existing SPECS candidate already encodes the same primary locator; Codex migrates
// it (H-P1-3) and adds this cell's anchor instead of encoding a second unit. encodeStatusIfNew keeps the status the
// tree alone would have.
export const ENCODE_STATUSES = ['READY', 'READY_PENDING_DECISION', 'ENCODABLE_PENDING_RESEARCH', 'NEEDS_PREDICATE', 'MIGRATION_PENDING'];
const STATUS_RANK = ['READY', 'READY_PENDING_DECISION', 'ENCODABLE_PENDING_RESEARCH', 'NEEDS_PREDICATE'];
// Owner decisions behind conventions (review MEDIUM-3): a unit that depends on one is never READY.
const DECISION = { 'SCH.BRIGHTNESS': 'D-1', 'SCH.TU_HOA': 'D-3', 'SCOPE-1': 'D-8a', 'M3W2B-EX-DOMAIN': 'D-8', 'M3W2B-ATT-CONT': 'D-8', 'M3W2B-IDLE-DEF': 'D-8', 'M3W2B-ABBREV-QU': 'D-8', 'M3W2B-STEM-BRANCH-LIST': 'D-8', 'M3W2B-SEAT-VARIANT': 'D-8' };
const BRS = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const BRIGHTNESS_PROFILE_PATH = 'backend/src/data/brightness-profiles/w2-iztro-juan2.v1.json';
const BRIGHTNESS_PROFILE_SHA = 'f5bfb1c5202d5c0e2de2a4195cdb29b7aa799f3d2b51a3ca4aaab8fe45399555';
// D-1 alternative SEAT_LABEL_SOURCE_BOUND (source-bound generator, wave 2b): a brightness leaf is replaced by the seats
// the host's own J2 table labels with the leaf's source word; no-referent and out-of-vocabulary words stay unresolved.
const PH_B = { op: 'unresolved', operand: 'brightness' };
export function sbLeaf(table, word) {
    const spec = SRC.WORD_LABELS[word];
    if (!spec) return { tree: PH_B, why: 'WORD_NOT_IN_PROFILE_VOCABULARY' };
    const m = (lab) => (Array.isArray(spec) ? spec.includes(lab) : !spec.not.includes(lab));
    // OD-D1-D6 R13: a seatless word is unknown; for a host whose table carries 閑 seats the pending 閑 reading applies.
    if (!BRS.some((b) => table.seats[b] && m(table.seats[b].label))) return { tree: PH_B, why: BRS.some((b) => (table.seats[b]?.overlay || []).includes('閑')) ? 'OVERLAY_PENDING_QBR01A' : 'WORD_HAS_NO_SEAT_IN_OWN_TABLE' };
    const hit = [], open = [];
    for (const b of BRS) {
        const c = table.seats[b];
        if (!c) { open.push(b); continue; }
        const r = [c.label, ...((c.overlay || []).includes('閑') ? ['陷地', '閑'] : [])].map(m);
        if (r.every(Boolean)) hit.push(b); else if (r.some(Boolean)) open.push(b);
    }
    const brn = (xs) => ({ op: 'branch', target: 'menh', branchIds: xs.map((b) => BRS.indexOf(b) + 1) });
    const parts = [...(hit.length ? [brn(hit)] : []), ...(open.length ? [{ op: 'and', items: [brn(open), PH_B] }] : [])];
    return { tree: parts.length === 1 ? parts[0] : { op: 'or', items: parts }, why: open.length ? 'OVERLAY_PENDING_QBR01A' : null };
}
const sbRelabel = (n, table, host) => (!n ? n : n.op === 'brightness' && n.star === host ? { ...sbLeaf(table, n._w).tree }
    : { ...n, ...(n.items ? { items: n.items.map((c) => sbRelabel(c, table, host)) } : {}), ...(n.item ? { item: sbRelabel(n.item, table, host) } : {}) });
export const ROLES = ['POSITIVE', 'NEGATIVE', 'UNRESOLVED', 'EXCLUDED', 'CONTESTED'];
const OPS = new Set(['and', 'or', 'not', 'star_present', 'star_absent', 'same_palace', 'opposite', 'branch', 'tam_hop', 'tam_phuong_tu_chinh', 'host_stars', 'birth_stem', 'native_sex', 'tu_hoa', 'brightness', 'unresolved']);
// The stricter of the two bounds: the per-entry leaf evaluator (conditional/contract.js LIMITS: 64 nodes, depth 8,
// 8 children) and the reviewed V3 limits (256 / 16 / 16). Checked on every tree and every alternative tree.
const LIMITS = { nodes: 64, depth: 8, children: 8 };
const META = ['_o', '_c', '_alt', '_pf', '_need', '_inadm', '_w'];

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
const getAt = (tree, path) => {
    let n = tree;
    for (const m of path.slice(1).matchAll(/\.items\[(\d+)\]|\.item/g)) n = m[1] !== undefined ? n.items[+m[1]] : n.item;
    return n;
};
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
/** Replace the node at `path` of a clean tree; NEUTRAL is side-aware (contract §7.2 A2). */
function rewrite(tree, side, path, replacement) {
    const parentOf = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');
    const isNeutral = replacement && replacement.op === '__neutral';
    let repl = isNeutral ? null : clean(replacement);
    if (isNeutral) {
        if (side === 'exclusion') repl = F;
        else if (path === '$') repl = T;
        else repl = getAt(tree, parentOf(path)).op === 'or' ? F : T;
    }
    const copy = JSON.parse(JSON.stringify(tree));
    let out;
    if (path === '$') out = repl;
    else {
        const parent = getAt(copy, parentOf(path));
        const m = path.match(/\.items\[(\d+)\]$/);
        if (m) parent.items[+m[1]] = repl; else parent.item = repl;
        out = copy;
    }
    out = simplify(out);
    if (out === F) return side === 'exclusion' ? null : (() => { throw new Error('alternative makes the condition unsatisfiable'); })();
    if (out === T) { if (side === 'exclusion') throw new Error('alternative makes the exclusion a tautology'); throw new Error('alternative makes the condition a tautology'); }
    return out;
}

function limitProblem(tree) {
    if (!tree) return null;
    let nodes = 0, bad = null;
    const v = (n, d) => { nodes++; if (d > LIMITS.depth) bad = 'depth'; const k = n.items || []; if (n.items && k.length > LIMITS.children) bad = 'children'; k.forEach((c) => v(c, d + 1)); if (n.item) v(n.item, d + 1); };
    v(tree, 1);
    return bad ? `tree limit (${bad})` : nodes > LIMITS.nodes ? 'tree limit (nodes)' : null;
}
function registry() {
    const p1 = json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json').conventions;
    const p2 = json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json').conventions;
    const local = JSON.parse(lf(readFileSync(join(HERE, 'conventions.local.json'), 'utf8'))).conventions;
    return new Map([...p1, ...p2, ...local].map((c) => [c.id, c]));
}

const BRANCH_CH = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
/** Profile equality: SEAT_LABELS must equal the cells of brightness profile w2-iztro-juan2 v1 and its J2 lines. */
export function profileEqualityProblems(src, L) {
    const out = [];
    const raw = readRoot(BRIGHTNESS_PROFILE_PATH);
    const prof = JSON.parse(raw);
    if (prof.contentSha256 !== BRIGHTNESS_PROFILE_SHA) out.push(`brightness profile contentSha256 ${prof.contentSha256} is not the pinned ${BRIGHTNESS_PROFILE_SHA}`);
    for (const host of CELLS) {
        const table = src.SEAT_LABELS?.[host], cells = prof.cells?.[host];
        if (!table) { out.push(`SEAT_LABELS has no table for ${host}`); continue; }
        if (!cells) { out.push(`profile has no cells for ${host}`); continue; }
        BRS.forEach((b, i) => {
            const t = table.seats[b], c = cells[String(i + 1)];
            if (!t || !c) { out.push(`${host} ${b}: seat missing in SEAT_LABELS or profile`); return; }
            if (t.label !== c.rawLabel) out.push(`${host} ${b}: SEAT_LABELS label ${t.label} differs from profile rawLabel ${c.rawLabel}`);
            if (JSON.stringify(t.overlay ?? []) !== JSON.stringify(c.overlay ?? [])) out.push(`${host} ${b}: SEAT_LABELS overlay differs from the profile`);
            const ch = BRANCH_CH[i];
            const lines = (table.lines || []).map((n) => L[n - 1]);
            if (lines.some((x) => x === undefined)) { out.push(`${host}: a SEAT_LABELS line does not exist in J2`); return; }
            if (!lines.some((x) => new RegExp(`[${BRANCH_CH.join('')}]*${ch}[${BRANCH_CH.join('')}]*宮${t.label}`).test(x))) out.push(`${host} ${b}: no J2 line of SEAT_LABELS.lines names ${ch}宮${t.label}`);
            if ((t.overlay || []).includes('閑')) {
                const ol = table.overlayLine && L[table.overlayLine - 1];
                if (!ol || !ol.includes('閑') || !ol.includes(ch)) out.push(`${host} ${b}: overlay 閑 is not stated on J2:${table.overlayLine}`);
            }
        });
    }
    return out;
}

export function build({ src = SRC, witnessInputs } = {}) {
    const errors = [];
    const j2Text = readRoot(J2_PATH);
    if (sha(j2Text) !== J2_SHA) errors.push(`J2 file hash ${sha(j2Text)} is not the pinned ${J2_SHA}`);
    const L = j2Text.split('\n');
    const plan = json(PLAN_PATH);
    if (plan.decisionRefs?.J2?.fileSha256 !== J2_SHA) errors.push('plan J2 pin differs');
    const reg = registry();
    const planRows = new Map();
    for (const c of plan.cells.filter((c) => CELLS.includes(c.starId))) for (const r of c.clauses) planRows.set(r.clauseId, { ...r, starId: c.starId });
    const wi = witnessInputs ?? (existsSync(join(HERE, 'witness-inputs.json')) ? JSON.parse(lf(readFileSync(join(HERE, 'witness-inputs.json'), 'utf8'))) : { witnesses: {} });
    const units = [];
    const ids = new Set();
    errors.push(...profileEqualityProblems(src, L));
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
            if (a.split) { if (!clauseText.includes(a.clause)) err(`split clause is not inside plan clause ${a.plan}`); if (a.seatText && !text.includes(a.seatText)) err(`seatText is not in J2:${a.line}`); }
            // A verse row's segment keeps the line's closing 。; the clause drops it.
            else if (text.includes(clauseText)) { if (a.clause !== clauseText && `${a.clause}。` !== clauseText) err(`clause differs from plan clause text ${clauseText}`); }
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
        // trees
        const nodes = [], conventions = [], altSpecs = [], inadmFromNodes = [];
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
            if (n.op === 'unresolved' && !n._pf && (own.some((id) => id.startsWith('RU.')) || n._need)) err(`${side} ${path}: placeholder without placeholderFor`);
            if (n.op === 'brightness' && !own.includes('SCH.BRIGHTNESS')) err(`${side} ${path}: brightness leaf must be SCH.BRIGHTNESS`);
            if (n.op === 'brightness' && !n._w) err(`${side} ${path}: brightness leaf without source word`);
            const rec = { side, path, op: n.op, origin: n._o, conventions: own };
            if (n.op === 'brightness') rec.sourceWord = n._w;
            if (inherited.length) rec.withinConventions = [...inherited];
            if (n._pf) rec.placeholderFor = n._pf;
            if (n._need) rec.predicateNeed = n._need;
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
        if (condition.op !== 'and' || !condition.items.some((i) => i.op === 'star_present' && i.starId === a.host && i.target === 'menh')) err('condition must be an and holding star_present(menh, host)');
        const alternatives = [];
        for (const s of altSpecs) {
            if (!reg.has(s.conv)) { err(`alternative of unknown convention ${s.conv}`); continue; }
            try {
                const tree = rewrite(s.side === 'condition' ? condition : exclusion, s.side, s.path, s.replace);
                const lim = limitProblem(tree); if (lim) err(`alternative ${s.conv}/${s.id}: ${lim}`);
                alternatives.push({ convention: s.conv, alternative: s.id, rewrite: s.rewrite, side: s.side, path: s.path, [s.side]: tree });
            } catch (e) { err(`alternative ${s.conv}/${s.id} at ${s.side} ${s.path}: ${e.message}`); }
        }
        const table = src.SEAT_LABELS?.[a.host];
        if (!table) err('no SEAT_LABELS table for host');
        if (table && nodes.some((n) => n.op === 'brightness')) {
            const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'SEAT_LABEL_SOURCE_BOUND (D-1 alternative, generated; school rule, not a decisive convention)', rewrite: 'SOURCE_TABLE (the host entry\'s own J2 Mệnh table, word by word; 閑 set rule; no-referent and out-of-vocabulary words UNRESOLVED)', side: 'both', path: '$', condition: clean(sbRelabel(a.condition, table, a.host)), exclusion: a.exclusion ? clean(sbRelabel(a.exclusion, table, a.host)) : null };
            alt.sourceBoundReasons = [...new Set(nodes.filter((x) => x.op === 'brightness' && x.sourceWord).map((x) => `${x.sourceWord}: ${sbLeaf(table, x.sourceWord).why || 'DECIDED'}`))].sort();
            const lim = limitProblem(alt.condition) || limitProblem(alt.exclusion);
            if (lim) err(`seat-label alternative: ${lim}`); else alternatives.push(alt);
        }
        if (table && a.seatWord) {
            const leaf = sbLeaf(table, a.seatWord).tree;
            const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'GRADE_AS_CONDITION_SOURCE_BOUND (D-1 alternative, generated: the seat word read as a condition of the host\'s own J2 table)', rewrite: 'ADD_LEAF', side: 'condition', path: '$', condition: { ...condition, items: [...condition.items, leaf] } };
            const lim = limitProblem(alt.condition); if (lim) err(`grade-as-condition alternative: ${lim}`); else alternatives.push(alt);
        }
        if (a.existingEncoding?.specsExclusionAlternative) {
            const cand = json('docs/knowledge/research/contextual-stars-v2/SPECS.json').candidates.find((c) => c.id === a.existingEncoding.candidateId);
            if (!cand) err(`unknown SPECS candidate ${a.existingEncoding.candidateId}`);
            else if (!(cand.evidence || []).some((e) => e.source === 'J2' && e.role === 'primary' && e.startLine === a.line)) err(`${cand.id} is not primary on J2:${a.line}`);
            else if (!exclusion || !conventions.some((c) => c.id === 'EX-4' && c.side === 'exclusion' && c.path === '$')) err('which-entry alternative needs an EX-4 exclusion root');
            else {
                const lim = limitProblem(cand.exclusion);
                if (lim) err(`SPECS exclusion: ${lim}`);
                alternatives.push({ convention: 'EX-4', alternative: `WHICH_ENTRY_${a.existingEncoding.whichEntry.toUpperCase()} (D-8: the exclusion of ${cand.id}, from the ${a.existingEncoding.whichEntry} entry counter-clauses)`, rewrite: 'EXCLUSION_REPLACE (existing SPECS encoding of the same locator)', side: 'exclusion', path: '$', exclusion: cand.exclusion });
            }
        }
        const has = (id) => conventions.some((c) => c.id === id);
        const notComputable = [];
        if (has('SCH.BRIGHTNESS')) notComputable.push('SCH.BRIGHTNESS (profile or table not approved: D-1)');
        if (a.seatWord) notComputable.push('SCH.BRIGHTNESS/GRADE_AS_CONDITION (D-1, other profiles such as T1: NOT_COMPUTABLE_YET; the J2 source-bound form is generated)');
        if (has('SCH.TU_HOA')) notComputable.push('SCH.TU_HOA (D-3: transformed-operand guard, TU_HOA_BINDING_UNRESOLVED)');
        if (has('SCOPE-1')) notComputable.push('SCOPE-1/DIRECTIONAL (NOT_COMPUTABLE_YET)');
        if (has('EX-1')) notComputable.push('EX-1/PAIR_LEVEL (ATTACH_PAIR_LEVEL: no attachments entry)', 'EX-1/ENTRY_LEVEL (NOT_COMPUTABLE_YET)');
        if (a.exclusionRule) notComputable.push('M3W2B-EX-DOMAIN/LITERAL_EX4 (every adverse own-entry counter-clause as an arm; NOT_COMPUTABLE_YET: see exclusionRule.notIncluded)');
        notComputable.push(...(a.notComputableExtra || []));
        for (const d of notComputable) if (!reg.has(d.split(/[ /]/)[0])) err(`notComputable names unknown convention: ${d}`);
        for (const c of a.conditionEvidence || []) if (!(L[c.line - 1] || '').includes(c.text)) err(`conditionEvidence J2:${c.line} does not contain ${c.text}`);
        const conditionEvidence = (a.conditionEvidence || []).map((c) => ({ ...c, lfLineSha256: sha(L[c.line - 1]) }));
        // witnesses
        const witnesses = (wi.witnesses[unitId] || []).map((w) => ({ kind: 'ENGINE_CAST', ...w }));
        for (const w of witnesses) {
            if (!ROLES.includes(w.role)) err(`witness ${w.id}: role ${w.role}`);
            if (!RESULTS.includes(w.expected)) err(`witness ${w.id}: expected ${w.expected}`);
            if (!w.cast || ![w.cast.day, w.cast.month, w.cast.year, w.cast.hour].every(Number.isInteger) || ![1, -1].includes(w.cast.gender)) err(`witness ${w.id}: cast input`);
        }
        const pos = witnesses.find((w) => w.role === 'POSITIVE');
        // Authored short forms that the derived decision blockers below restate are dropped.
        const blockers = new Set(a.blockers.filter((b) => !(a.seatWord && /^D-1 \(seat label\)$/.test(b)) && !/^D-8a$/.test(b) && !/^D-1$/.test(b) && !/^D-3$/.test(b)));
        for (const c of conventions) if (DECISION[c.id]) blockers.add(`${DECISION[c.id]} (${c.id})`);
        if (a.seatWord) blockers.add('D-1 (seat label: SCH.BRIGHTNESS/GRADE_AS_CONDITION)');
        if (a.exclusionRule) blockers.add('D-8 (M3W2B-EX-DOMAIN arm selection)');
        for (const n of nodes) if (n.predicateNeed) blockers.add(`H-P2-1 ${n.predicateNeed}${n.side === 'exclusion' ? ' (exclusion arm)' : ''}`);
        if (a.existingEncoding) { blockers.add(`existing SPECS candidate ${a.existingEncoding.candidateId} (${a.existingEncoding.relation}): migrate, do not encode twice`); blockers.add('D-8 (which entry governs the pair)'); }
        const derivedDecision = [...blockers].some((b) => /^D-/.test(b));
        let encodeStatusIfNew = a.encodeStatus;
        if (!STATUS_RANK.includes(encodeStatusIfNew)) err(`authored encodeStatus ${encodeStatusIfNew}`);
        if (encodeStatusIfNew === 'READY' && derivedDecision) err('READY but depends on an owner decision (D-*): must be READY_PENDING_DECISION or higher');
        if (nodes.some((n) => n.predicateNeed && n.side === 'condition') && encodeStatusIfNew !== 'NEEDS_PREDICATE') err('a condition-side missing predicate requires NEEDS_PREDICATE');
        const encodeStatus = a.existingEncoding ? 'MIGRATION_PENDING' : encodeStatusIfNew;
        const unit = {
            unitId, source: 'M3_AUTHORED', coverage: 'RESEARCH_ONLY', cellId: `menh:${a.host}`, starId: a.host, palace: 'menh', supporting: false, kind: a.kind, layer: a.layer,
            planClauseId: a.plan, ...(a.split ? { split: a.split } : {}),
            locator: { source: 'J2', path: J2_PATH, line: a.line, lfLineSha256: sha(text) },
            clause: a.clause, clauseSha256: sha(a.clause), planClause: row ? { segments, text: clauseText, clauseSha256 } : null,
            ...(a.seatText ? { seatText: a.seatText } : {}), ...(a.seatLabel ? { seatLabel: a.seatLabel } : {}), ...(a.seatWord ? { seatWord: a.seatWord } : {}),
            gloss: a.gloss, glossVi: a.glossVi, valence: a.valence, valenceBasis: a.valenceBasis, ...(a.sourceStrength ? { sourceStrength: a.sourceStrength } : {}),
            domains: a.domains, ...(a.kinRole ? { kinRole: a.kinRole } : {}), timing: 'NATAL', nature: 'TRADITIONAL_SYMBOLIC',
            condition, exclusion, conventions, alternatives, notComputable, inadmissible: [...(a.inadmissible || []), ...new Set(inadmFromNodes)], nodes,
            ...(conditionEvidence.length ? { conditionEvidence } : {}),
            ...(a.predicateQuestion ? { predicateQuestion: a.predicateQuestion } : {}),
            disputes: a.disputes || [], tuHoaDependent: src.TU_HOA_UNITS.includes(a.id),
            expected: pos ? { result: pos.expected, decisive: pos.decisive || [], witness: pos.id } : null,
            ...(a.exclusionRule ? { exclusionRule: a.exclusionRule } : {}), ...(a.existingEncoding ? { existingEncoding: (({ specsExclusionAlternative, ...e }) => e)(a.existingEncoding) } : {}),
            notes: a.notes, witnesses, encodeStatus, ...(encodeStatus !== encodeStatusIfNew ? { encodeStatusIfNew } : {}), blockers: [...blockers].sort(),
            status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: 'WITHHELD', traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
            publication: 'WITHHELD',
        };
        units.push(unit);
    }
    // plan coverage of both cells
    const covered = new Set([...src.UNITS.map((u) => u.plan), ...src.IDENTITY_CLAUSES.map((c) => c.plan)]);
    for (const id of planRows.keys()) if (!covered.has(id)) errors.push(`plan clause ${id} has no unit and no identity record`);
    const identityClauses = src.IDENTITY_CLAUSES.map((c) => {
        const row = planRows.get(c.plan), text = L[c.line - 1];
        if (!row || segText(text, row.segments) !== c.clause) errors.push(`identity clause ${c.plan} does not match its plan row`);
        return { ...c, lfLineSha256: sha(text), clauseSha256: row ? row.clauseSha256 : null };
    });
    const notAuthored = src.NOT_AUTHORED.map((n) => ({ ...n, lfSpanSha256: sha(L.slice(n.startLine - 1, n.endLine).join('\n')) }));
    // relations
    const unitIds = new Set(units.map((u) => u.unitId));
    const relations = src.RELATIONS.map((r) => {
        const left = `M3:menh:${r.left}`, right = r.right ? `M3:menh:${r.right}` : null;
        if (!unitIds.has(left)) errors.push(`relation: unknown unit ${left}`);
        if (right && !unitIds.has(right)) errors.push(`relation: unknown unit ${right}`);
        if (!['LIVE_PEER', 'SHOWN_TOGETHER', 'NONE', 'REPLACES_RIGHT'].includes(r.peerEffect)) errors.push(`relation ${left}: peerEffect ${r.peerEffect}`);
        let external = null;
        if (r.external) {
            const t = L[r.external.line - 1] || '';
            if (!t.includes(r.external.clause)) errors.push(`relation ${left}: external clause not in J2:${r.external.line}`);
            if (r.peerEffect === 'LIVE_PEER' && !r.external.condition) errors.push(`relation ${left}: external live peer needs its literal condition`);
            external = { ...r.external, lfLineSha256: sha(t), clauseSha256: sha(r.external.clause) };
        }
        return { left, ...(right ? { right } : {}), ...(external ? { external } : {}), type: r.type, relationStatus: r.relationStatus, peerEffect: r.peerEffect, basis: r.basis };
    });
    for (const u of units) u.relations = relations.filter((r) => r.left === u.unitId || r.right === u.unitId).map((r) => ({ with: r.left === u.unitId ? (r.right || `${r.external.cellId} J2:${r.external.line}`) : r.left, peerEffect: r.peerEffect, relationStatus: r.relationStatus }));
    const tally = (xs) => xs.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
    const doc = {
        schema: 'b3.v3-m3-menh-wave2b-units/1',
        about: 'P2 STAR_PLACEMENT units for menh:liem_trinh and menh:that_sat (M3 Mệnh wave 2b). AI domain research by Claude (claude-opus-5-5): not a human, expert or owner decision; not a release. Built by build-units.mjs from units.src.mjs and witness-inputs.json. Trees are proposed inputs to the P2 encoder, not encodings. Witnesses verified on the engine by tools/verify-witnesses.mjs (witness-verification.json). Field layout follows v3-p2-ref001-star-specs/star-specs.json units (extra fields listed in ENGINEERING_HANDOFF.md).',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: {
            j2: { path: J2_PATH, fileLfSha256: J2_SHA }, plan: PLAN_PATH,
            conventionRegistries: ['docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'docs/knowledge/research/v3-m3-menh-wave2b-units/conventions.local.json'],
        },
        counts: {
            units: units.length, byCell: tally(units.map((u) => u.cellId)), byEncodeStatus: tally(units.map((u) => u.encodeStatus)),
            byPositiveResult: tally(units.map((u) => u.expected?.result ?? 'NO_WITNESS')),
            witnesses: units.reduce((s, u) => s + u.witnesses.length, 0), witnessesByRole: tally(units.flatMap((u) => u.witnesses.map((w) => w.role))),
            relations: relations.length, livePeers: relations.filter((r) => r.peerEffect === 'LIVE_PEER').length,
        },
        units, relations, identityClauses, notAuthored,
    };
    return { doc, errors };
}
export const serialize = (doc) => `${JSON.stringify(doc, null, 1)}\n`;

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const out = serialize(doc), file = join(HERE, 'wave2b-units.json');
    if (process.argv.includes('--check')) {
        const cur = existsSync(file) ? lf(readFileSync(file, 'utf8')) : '';
        if (cur !== out) { console.error('wave2b-units.json is stale (node build-units.mjs)'); process.exit(1); }
        console.log('wave2b-units.json is current'); process.exit(0);
    }
    writeFileSync(file, out);
    console.log(JSON.stringify(doc.counts));
}
