#!/usr/bin/env node
// Domain-owner verification (R-P1-1): which conventions are DECISIVE for each contextual candidate on Reference Chart 001?
// Casts the chart through the production path (convertB3 → calculateTuVi → normalizeChart) and evaluates every SPECS
// candidate (the 161 profile entries and the 81 SPEC_ONLY ones) with the resolver's own per-entry path
// (evaluateContextualEntry + the anchor invariant), cross-checked against resolveContextualInterpretation for the
// profile entries. For every convention subtree root and every recorded alternative (conventions.json rewriteTypes)
// it re-evaluates the candidate with that subtree rewritten and records whether the result changes. Evidence for the
// rulings, not an implementation of H-P1-4. Output: ../ref001-decisiveness.json. No network; writes only that file.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PACKET = resolve(HERE, '..');
const ROOT = resolve(PACKET, '..', '..', '..', '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { convertB3 } = await imp('backend/src/calendar/b3Calendar.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { resolveContextualInterpretation, applyAnchorInvariant } = await imp('backend/src/knowledge/semantics/contextualResolver.js');
const { evaluateContextualEntry } = await imp('backend/src/knowledge/semantics/contextualProfile.js');
const { CANDIDATE_CORE } = await imp('backend/src/knowledge/semantics/candidateProfile.js');
const { chartContextOf } = await imp('backend/src/knowledge/semantics/contextualLeaves.js');
const { evaluateSemanticCondition } = await imp('backend/src/knowledge/semantics/condition.js');

export const INPUT = Object.freeze({ name: '', day: 10, month: 3, year: 1993, hour: 12, gender: 1 });
const ld = convertB3({ day: INPUT.day, month: INPUT.month, year: INPUT.year }).lunar;
const chart = normalizeChart({ tuviInfo: calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(INPUT.hour), INPUT.gender, ld.isLeapMonth), lunarInfo: ld, input: INPUT });
const factsOf = CANDIDATE_CORE.chartFactsReader(chart);
const context = chartContextOf(chart);
const specs = JSON.parse(readFileSync(join(ROOT, 'docs/knowledge/research/contextual-stars-v2/SPECS.json'), 'utf8'));
const profileIds = new Set(JSON.parse(readFileSync(join(ROOT, 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json'), 'utf8')).entries.map((e) => e.entryId));
const origins = JSON.parse(readFileSync(join(PACKET, 'node-origins.json'), 'utf8'));
const conventions = new Map(JSON.parse(readFileSync(join(PACKET, 'conventions.json'), 'utf8')).conventions.map((c) => [c.id, c]));

function evaluate(c) {
    const raw = evaluateContextualEntry({ entryId: c.id, starId: c.starId, palaceRole: c.palaceRole, condition: c.condition, exclusion: c.exclusion ?? null, enabled: true }, factsOf, context);
    const present = raw.result === 'MATCH' ? evaluateSemanticCondition({ op: 'star_present', target: c.palaceRole, starId: c.starId }, factsOf()).status : null;
    return applyAnchorInvariant(raw, present).result;
}
const clone = (x) => JSON.parse(JSON.stringify(x));
const steps = (path) => path.replace(/^\$/, '').match(/\.items\[\d+\]|\.item/g) || [];
function get(tree, path) { let n = tree; for (const s of steps(path)) n = s === '.item' ? n?.item : n?.items?.[Number(s.match(/\d+/)[0])]; return n; }
const parentPath = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');
const leaves = (n, out = []) => { if (!n) return out; if (Array.isArray(n.items)) n.items.forEach((c) => leaves(c, out)); else if (n.item) leaves(n.item, out); else out.push(n); return out; };
const ZONE = new Set(['tam_hop', 'tam_phuong_tu_chinh']);
const PAIRS = [['ta_phu', 'huu_bat'], ['dia_khong', 'dia_kiep']];
const map = (n, f) => { const r = f(n); if (r !== undefined) return r; return Array.isArray(n.items) ? { ...n, items: n.items.map((x) => map(x, f)) } : n.item ? { ...n, item: map(n.item, f) } : n; };

function rewriteAt(c, side, path, sub) {
    const e = clone(c);
    if (path === '$') { e[side] = sub; return e; }
    const parent = get(e[side], parentPath(path)); const m = path.match(/\.items\[(\d+)\]$/);
    if (m) parent.items[Number(m[1])] = sub; else parent.item = sub;
    return e;
}
// Candidate variants for one alternative reading at one node: [] when inadmissible there (A2/A3), null when the
// rewrite is not computable yet (NOT_COMPUTABLE_YET, UNCOARSEN, ATTACH_PAIR_LEVEL, SCHOOL_TABLE).
function variants(rewrite, c, side, path) {
    const node = get(c[side], path);
    const anchor = { op: 'star_present', target: c.palaceRole, starId: c.starId };
    const T = { op: 'or', items: [anchor, { op: 'not', item: anchor }] };
    const F = { op: 'and', items: [anchor, { op: 'not', item: anchor }] };
    const parentOp = path === '$' ? null : get(c[side], parentPath(path))?.op;
    switch (rewrite) {
        case 'NEUTRALIZE': // side-aware: the node stops constraining (TRUE in a condition conjunct, FALSE in an or or in an exclusion)
            if (parentOp === 'not') return variants('NEUTRALIZE', c, side, parentPath(path));
            return [rewriteAt(c, side, path, side === 'exclusion' || parentOp === 'or' ? F : T)];
        case 'EXCLUSION_FRAGMENT_REMOVE': return side === 'exclusion' ? [rewriteAt(c, side, path, F)] : [];
        case 'RESOLVE_PLACEHOLDER_BOTH': return leaves(node).some((l) => l.op === 'unresolved') ? [T, F].map((k) => rewriteAt(c, side, path, map(clone(node), (n) => (n.op === 'unresolved' ? k : undefined)))) : [];
        case 'QUORUM_ALL_MEMBERS': case 'QUORUM_HOST_ANY': {
            const z = leaves(node).filter((l) => ZONE.has(l.op)); if (!z.length) return [];
            const stars = [...new Set(z.flatMap((l) => l.starIds))];
            return [rewriteAt(c, side, path, rewrite === 'QUORUM_ALL_MEMBERS' ? { op: z[0].op, target: z[0].target, starIds: stars } : { op: 'or', items: stars.map((s) => ({ op: 'star_present', target: z[0].target, starId: s })) })];
        }
        case 'ZONE_TO_HOST': case 'ZONE_TO_TAM_HOP':
            if (!leaves(node).some((l) => l.op === 'tam_phuong_tu_chinh')) return []; // 三方 (tam_hop) and 同垣 are source-stated zones
            return [rewriteAt(c, side, path, map(clone(node), (n) => (n.op !== 'tam_phuong_tu_chinh' ? undefined
                : rewrite === 'ZONE_TO_TAM_HOP' ? { ...n, op: 'tam_hop' } : n.starIds.length === 1 ? { op: 'star_present', target: n.target, starId: n.starIds[0] } : { op: 'same_palace', target: n.target, starIds: n.starIds })))];
        case 'SEX_GATE_REMOVE': case 'BRANCH_REMOVE': {
            const op = rewrite === 'SEX_GATE_REMOVE' ? 'native_sex' : 'branch';
            if (node.op === op) return [rewriteAt(c, side, path, T)];
            if (node.op === 'and' && node.items.some((x) => x.op === op)) return [rewriteAt(c, side, path, { ...clone(node), items: node.items.map((x) => (x.op === op ? T : x)) })];
            return [];
        }
        case 'HOST_PLUS_OPPOSITE_UNRESOLVED': {
            let found = false;
            const out = map(clone(node), (n) => {
                if (n.op === 'or' && n.items?.length && n.items.every((x) => x.op === 'star_present')) { found = true; const t = n.items[0].target; return { op: 'or', items: [n, { op: 'and', items: [{ op: 'or', items: n.items.map((x) => ({ op: 'opposite', target: t, starIds: [x.starId] })) }, { op: 'unresolved', operand: 'formation' }] }] }; }
                return undefined;
            });
            return found ? [rewriteAt(c, side, path, out)] : [];
        }
        case 'PAIR_CONJUNCTIVE': {
            if (side !== 'condition') return [];
            let found = false;
            const out = map(clone(node), (n) => {
                if (n.op !== 'or') return undefined;
                const ids = n.items.filter((x) => x.op === 'star_present').map((x) => x.starId);
                const pair = PAIRS.find(([a, b]) => ids.includes(a) && ids.includes(b)); if (!pair) return undefined;
                found = true; const t = n.items.find((x) => x.op === 'star_present').target;
                return { op: 'or', items: [...n.items.filter((x) => !(x.op === 'star_present' && pair.includes(x.starId))), { op: 'and', items: pair.map((s) => ({ op: 'star_present', target: t, starId: s })) }] };
            });
            return found ? [rewriteAt(c, side, path, out)] : [];
        }
        case 'SOLO_GATE_REMOVE': { // SCOPE-1 ADD: the solo gate and its implied-branch sibling are removed jointly
            if (!(node.op === 'host_stars' && node.mode === 'exact' && node.stars.length === 1)) return [];
            const pp = parentPath(path); const parent = path === '$' ? null : get(c[side], pp);
            const e = rewriteAt(c, side, path, { op: 'star_present', target: node.target, starId: node.stars[0] });
            if (parent?.op === 'and') { const p2 = get(e[side], pp); p2.items = p2.items.map((x) => (x.op === 'branch' ? T : x)); }
            return [e];
        }
        default: return null;
    }
}

const resolverBaseline = new Map();
{ const r = resolveContextualInterpretation(chart, { enabled: true, asIfEnabled: true }); for (const ctx of r.contexts) for (const k of ctx.candidates) resolverBaseline.set(k.id, k.result); }
const rows = []; const mismatches = [];
for (const c of specs.candidates) {
    const baseline = evaluate(c);
    if (profileIds.has(c.id) && resolverBaseline.get(c.id) !== baseline) mismatches.push({ unit: c.id, resolver: resolverBaseline.get(c.id) ?? null, direct: baseline });
    const unit = origins.units.find((u) => u.unit === c.id);
    const tests = [];
    for (const n of unit.nodes) for (const conv of n.conventions) {
        const parent = n.path === '$' ? null : unit.nodes.find((m) => m.side === n.side && m.path === parentPath(n.path));
        if (parent && parent.conventions.includes(conv)) continue; // test each convention at its subtree root
        for (const alt of conventions.get(conv).alternatives || []) {
            const vs = variants(alt.rewrite, c, n.side, n.path);
            if (vs === null) { tests.push({ convention: conv, alternative: alt.id, side: n.side, path: n.path, admissible: 'NOT_COMPUTABLE', rewrite: alt.rewrite }); continue; }
            if (!vs.length) { tests.push({ convention: conv, alternative: alt.id, side: n.side, path: n.path, admissible: false, rewrite: alt.rewrite }); continue; }
            const results = vs.map(evaluate);
            tests.push({ convention: conv, alternative: alt.id, side: n.side, path: n.path, admissible: true, rewrite: alt.rewrite, results, decisive: results.some((r) => r !== baseline) });
        }
    }
    const decisive = [...new Set(tests.filter((t) => t.decisive).map((t) => t.convention))].sort();
    const notComputable = [...new Set(tests.filter((t) => t.admissible === 'NOT_COMPUTABLE').map((t) => `${t.convention}/${t.alternative}`))].sort();
    rows.push({ unit: c.id, inProfile: profileIds.has(c.id), starId: c.starId, palace: c.palaceRole, baseline, decisiveConventions: decisive, notComputable, tests: baseline === 'MATCH' || decisive.length ? tests.filter((t) => t.admissible !== false) : [] });
}
const summary = { input: INPUT, chartCalendar: 'b3-vietnamese-utc7/v1', evaluatedWith: 'evaluateContextualEntry + applyAnchorInvariant (the resolver per-entry path)', candidates: rows.length, profileCandidates: rows.filter((r) => r.inProfile).length,
    profileCrossCheckMismatches: mismatches, baseline: rows.reduce((a, r) => { a[r.baseline] = (a[r.baseline] || 0) + 1; return a; }, {}), withDecisiveConvention: rows.filter((r) => r.decisiveConventions.length).length };
const doc = { schema: 'b3.v3-ref001-decisiveness/2', about: 'Domain-owner verification evidence for R-P1-1 (not normative; Codex H-P1-4 is the evaluator). Every SPECS candidate on Reference Chart 001, evaluated with the resolver per-entry path (nothing is released). P2 units that are not SPECS candidates are hand-derived in P2_RULINGS.md and are not in this file.', summary,
    matches: rows.filter((r) => r.baseline === 'MATCH'), decisiveNonMatches: rows.filter((r) => r.baseline !== 'MATCH' && r.decisiveConventions.length),
    allResults: rows.map(({ unit, inProfile, baseline, decisiveConventions, notComputable }) => ({ unit, inProfile, baseline, decisiveConventions, notComputable })) };
writeFileSync(join(PACKET, 'ref001-decisiveness.json'), JSON.stringify(doc, null, 1) + '\n');
console.log(JSON.stringify(summary));
for (const m of doc.matches) console.log('MATCH', m.unit, 'decisive=' + m.decisiveConventions.join('/'), m.notComputable.length ? 'notComputable=' + m.notComputable.join(',') : '');
for (const m of doc.decisiveNonMatches) console.log(m.baseline, m.unit, 'decisive=' + m.decisiveConventions.join('/'));
