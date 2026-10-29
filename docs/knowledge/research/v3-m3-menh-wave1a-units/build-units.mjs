#!/usr/bin/env node
// Build menh-wave1a-units.json from units.mjs (authored units), witnesses.json (engine-cast witnesses found by a scratch
// search outside the repository) and the P1 / packet convention registries. Static: no engine call.
// `node build-units.mjs` writes; `--check` exits 1 when the committed JSON differs from a rebuild.
//
// Build errors (never a default):
//  - a clause that is not a literal substring of its J2 line, or that lies outside its plan row's segments;
//  - a plan row whose line hash differs from the pinned J2;
//  - an unknown convention id, a hand alternative for an alternative the registry does not record, a tag on no node;
//  - a node without an origin (an untagged placeholder);
//  - a tree over the evaluator limits (64 nodes, depth 8, 8 children);
//  - a witness slot without a recorded witness, or a witness for an unknown slot.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { UNITS, RELATIONS, EXTERNAL_PEERS, RESEARCH_BLOCKERS, NOT_AUTHORED, FINDINGS, J2_PATH, PLAN_PATH, TRUE, strip, SEAT_LABELS, EX4_SEAT_LABEL_NOTES } from './units.mjs';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..', '..', '..');
export const OUT = join(HERE, 'menh-wave1a-units.json');
export const J2_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const lf = (t) => t.replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
export const ORIGINS = ['SOURCE_STATED', 'SCHOOL_RULE', 'PROJECT_CONVENTION', 'EDITORIAL_SPLIT', 'RESEARCH_UNRESOLVED'];
// MIGRATION_PENDING: an existing SPECS candidate already encodes the same locator; Codex migrates it (H-P1-3) and adds
// this cell's anchor instead of encoding a second unit. encodeStatusIfNew keeps the status the tree alone would have.
export const ENCODE_STATUSES = ['READY', 'READY_PENDING_DECISION', 'ENCODABLE_PENDING_RESEARCH', 'NEEDS_PREDICATE', 'MIGRATION_PENDING', 'BLOCKED_RESEARCH'];
// Unruled packet conventions (ATT-CONT, W1A-YEAR-PILLAR) are owner-decision blockers (D-8), like SCOPE-1 (D-8a).
const DECISION = { 'SCH.BRIGHTNESS': 'D-1', 'SCH.TU_HOA': 'D-3', 'SCOPE-1': 'D-8a', 'ATT-CONT': 'D-8', 'W1A-YEAR-PILLAR': 'D-8' };
const BRS = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
// D-1 alternative SEAT_LABEL_OWN_TABLE: every brightness leaf of the host is replaced by the seats its own table labels
// with one of the leaf's grades; a seat without a label stays UNRESOLVED.
function seatLabelTree(host, grades) {
    const t = SEAT_LABELS[host];
    const hit = BRS.filter((b) => grades.includes(t.seats[b])), open = BRS.filter((b) => !t.seats[b]);
    const br = (xs) => ({ op: 'branch', target: 'menh', branchIds: xs.map((b) => BRS.indexOf(b) + 1) });
    const parts = [...(hit.length ? [br(hit)] : []), ...(open.length ? [{ op: 'and', items: [br(open), { op: 'unresolved', operand: 'formation' }] }] : [])];
    return parts.length === 0 ? { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: host }, { op: 'not', item: { op: 'star_present', target: 'menh', starId: host } }] } : parts.length === 1 ? parts[0] : { op: 'or', items: parts };
}
const relabel = (n, host) => (!n ? n : n.op === 'brightness' && n.star === host ? seatLabelTree(host, n.grades) : { ...n, ...(n.items ? { items: n.items.map((c) => relabel(c, host)) } : {}), ...(n.item ? { item: relabel(n.item, host) } : {}) });

const walk = (n, path = '$', out = []) => {
    out.push({ node: n, path });
    (n.items || []).forEach((c, i) => walk(c, `${path}.items[${i}]`, out));
    if (n.item) walk(n.item, `${path}.item`, out);
    return out;
};
const depthOf = (n) => 1 + Math.max(0, ...(n.items || []).map(depthOf), n.item ? depthOf(n.item) : 0);
const steps = (path) => [...path.matchAll(/\.items\[(\d+)\]|\.item/g)].map((m) => (m[1] === undefined ? 'item' : Number(m[1])));
export function getAt(tree, path) { let n = tree; for (const s of steps(path)) n = s === 'item' ? n.item : n.items[s]; return n; }
export function setAt(tree, path, sub) {
    if (path === '$') return sub;
    const copy = JSON.parse(JSON.stringify(tree));
    const st = steps(path); let n = copy;
    for (const s of st.slice(0, -1)) n = s === 'item' ? n.item : n.items[s];
    const last = st[st.length - 1];
    if (last === 'item') n.item = sub; else n.items[last] = sub;
    return copy;
}
const parentPath = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');

export function build({ units: UNITS_IN = UNITS, witnesses: W = existsSync(join(HERE, 'witnesses.json')) ? JSON.parse(readFileSync(join(HERE, 'witnesses.json'), 'utf8')) : { units: {} } } = {}) {
    const errors = [];
    const j2Text = lf(readFileSync(join(ROOT, J2_PATH), 'utf8'));
    if (sha(j2Text) !== J2_FILE_SHA256) errors.push(`J2 file hash ${sha(j2Text)} differs from the pin ${J2_FILE_SHA256}`);
    const J2 = j2Text.split('\n');
    const plan = json(PLAN_PATH);
    const rows = new Map(plan.cells.filter((c) => ['menh:pha_quan', 'menh:vu_khuc'].includes(c.cellId)).flatMap((c) => c.clauses).map((r) => [r.clauseId, r]));
    const p1 = json('docs/knowledge/research/v3-domain-rulings-p1/conventions.json');
    const p2 = json('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json');
    const own = JSON.parse(readFileSync(join(HERE, 'm3w1a-conventions.json'), 'utf8'));
    const reg = new Map([...p1.conventions, ...p2.conventions, ...own.conventions].map((c) => [c.id, c]));
    const known = (id) => reg.has(id) || id.startsWith('SCH.') || id.startsWith('RU.');
    const units = [];
    for (const u of UNITS_IN) {
        const where = u.unitId;
        const line = J2[u.line - 1] ?? '';
        const row = rows.get(u.plan);
        if (!row) { errors.push(`${where}: plan row ${u.plan} not found`); continue; }
        if (row.line !== u.line) errors.push(`${where}: plan row ${u.plan} is on J2:${row.line}, not J2:${u.line}`);
        if (row.lineSha256 !== sha(line)) errors.push(`${where}: plan row line hash differs from the pinned J2:${u.line}`);
        const start = line.indexOf(u.clause);
        if (start < 0) errors.push(`${where}: clause is not a substring of J2:${u.line}`);
        if (line.indexOf(u.clause, start + 1) >= 0) errors.push(`${where}: clause occurs more than once in J2:${u.line}`);
        const segs = [{ role: 'clause', start, end: start + u.clause.length, text: u.clause }];
        if (u.seatClause) { const s = line.indexOf(u.seatClause); segs.unshift({ role: 'seat', start: s, end: s + u.seatClause.length, text: u.seatClause }); }
        // Every non-punctuation character of the clause lies inside one of the plan row's segments.
        const inRow = (i) => /[，。、；：\s]/.test(line[i]) || row.segments.some(([a, b]) => i >= a && i < b);
        for (const s of segs) if (s.start < 0 || !Array.from({ length: s.end - s.start }, (_, k) => s.start + k).every(inRow)) errors.push(`${where}: ${s.role} segment [${s.start},${s.end}) lies outside plan row ${u.plan} segments ${JSON.stringify(row.segments)}`);
        const conventions = [], alternatives = [], notComputable = [], inadmissible = [], nodes = [];
        const trees = {};
        for (const side of ['condition', 'exclusion']) {
            const raw = u[side] ?? null;
            if (!raw) { trees[side] = null; continue; }
            const plainTree = strip(raw);
            trees[side] = plainTree;
            const all = walk(raw);
            if (all.length > 64 || depthOf(raw) > 8 || all.some((x) => (x.node.items || []).length > 8)) errors.push(`${where}: ${side} exceeds the evaluator tree limits (${all.length} nodes, depth ${depthOf(raw)})`);
            const tagsAt = new Map(all.map(({ node, path }) => [path, [...(node.$c || []), ...(node.op === 'brightness' ? [{ id: 'SCH.BRIGHTNESS' }] : []), ...(node.op === 'tu_hoa' ? [{ id: 'SCH.TU_HOA' }] : [])]]));
            for (const { node, path } of all) {
                for (const t of tagsAt.get(path)) {
                    if (!known(t.id)) { errors.push(`${where}: unknown convention ${t.id}`); continue; }
                    if (!conventions.some((c) => c.id === t.id && c.side === side && c.path === path)) conventions.push({ id: t.id, side, path, ...(t.note ? { operandNote: t.note } : {}) });
                    if (t.id.startsWith('SCH.')) { const nc = `${t.id} (profile or table not approved: ${DECISION[t.id]})`; if (!notComputable.includes(nc)) notComputable.push(nc); continue; }
                    if (t.id.startsWith('RU.')) continue;
                    const regAlts = reg.get(t.id).alternatives || [];
                    for (const k of Object.keys(t.alts || {})) if (!regAlts.some((a) => a.id === k)) errors.push(`${where}: hand alternative ${t.id}/${k} is not recorded in the registry`);
                    for (const k of Object.keys(t.inadmissible || {})) if (!regAlts.some((a) => a.id === k)) errors.push(`${where}: inadmissible ${t.id}/${k} is not recorded in the registry`);
                    const list = regAlts.length ? regAlts : [{ id: 'NEUTRALIZE', rewrite: 'NEUTRALIZE', missing: true }];
                    for (const a of list) {
                        let sub, label = a.id;
                        if (t.alts && Object.hasOwn(t.alts, a.id)) sub = strip(t.alts[a.id]);
                        else if (t.inadmissible && t.inadmissible[a.id]) { inadmissible.push({ convention: t.id, alternative: a.id, side, path, reason: t.inadmissible[a.id] }); continue; }
                        else if (a.rewrite === 'NEUTRALIZE') {
                            // Side-aware (contract §7.2 A2): exclusion node stops firing; condition child of and -> TRUE, of or -> FALSE.
                            label = `${a.id} (generated NEUTRALIZE${a.missing ? ', alternativeMissing' : ''})`;
                            let at = path;
                            while (at !== '$' && getAt(plainTree, parentPath(at)).op === 'not') at = parentPath(at);
                            const anchor = u.starId;
                            const T = TRUE(anchor), F = { op: 'and', items: [{ op: 'star_present', target: 'menh', starId: anchor }, { op: 'not', item: { op: 'star_present', target: 'menh', starId: anchor } }] };
                            if (side === 'exclusion') sub = at === '$' ? null : F;
                            else sub = at === '$' ? T : getAt(plainTree, parentPath(at)).op === 'or' ? F : T;
                            alternatives.push({ convention: t.id, alternative: label, side, path, [side]: at === '$' && side === 'exclusion' ? null : setAt(plainTree, at, sub) });
                            continue;
                        } else if (a.rewrite === 'CARRIED_CONDITION_REMOVE') sub = TRUE(u.starId);
                        else { notComputable.push(`${t.id}/${a.id} (${a.rewrite})`); continue; }
                        const altTree = setAt(plainTree, path, sub);
                        const altAll = walk(altTree);
                        if (altAll.length > 64 || depthOf(altTree) > 8 || altAll.some((x) => (x.node.items || []).length > 8)) {
                            notComputable.push(`${t.id}/${a.id} at ${side} ${path} (${a.rewrite}: the rewritten tree exceeds the evaluator limits, ${altAll.length} nodes; needs a meets_set predicate)`); continue;
                        }
                        alternatives.push({ convention: t.id, alternative: label, side, path, [side]: altTree });
                    }
                }
                // Origin, derived from the node's own tags and the tags of its ancestors.
                const ownTags = tagsAt.get(path).map((t) => t.id);
                const within = [...tagsAt.entries()].filter(([p]) => p !== path && (path.startsWith(`${p}.`))).flatMap(([, ts]) => ts.map((t) => t.id)).filter((id) => !id.startsWith('SCH.'));
                let origin, extra = node.$need ? { predicateNeed: node.$need, unresolvedReason: 'PREDICATE_UNSUPPORTED' } : {};
                if (node.$need) origin = ownTags.length ? 'PROJECT_CONVENTION' : 'SOURCE_STATED';
                else if (ownTags.some((id) => id.startsWith('SCH.'))) origin = 'SCHOOL_RULE';
                else if (ownTags.some((id) => id.startsWith('RU.'))) origin = 'RESEARCH_UNRESOLVED';
                else if (ownTags.length) origin = 'PROJECT_CONVENTION';
                else if (node.op === 'unresolved') {
                    if (within.length) origin = within.some((id) => id.startsWith('RU.')) ? 'RESEARCH_UNRESOLVED' : 'PROJECT_CONVENTION';
                    else { errors.push(`${where}: placeholder at ${side} ${path} outside any convention`); origin = null; }
                } else origin = 'SOURCE_STATED';
                if (node.op === 'unresolved' && !extra.unresolvedReason) extra.unresolvedReason = origin === 'PROJECT_CONVENTION' ? 'CONVENTION_OPEN' : ownTags.includes('RU.READING_OPEN') || within.includes('RU.READING_OPEN') ? 'READING_OPEN' : 'FORMATION_UNDEFINED';
                nodes.push({ side, path, op: node.op, origin, conventions: [...new Set(ownTags)], ...(within.length ? { withinConventions: [...new Set(within)] } : {}), ...extra });
            }
        }
        if (SEAT_LABELS[u.starId] && nodes.some((n) => n.op === 'brightness')) {
            const alt = { convention: 'SCH.BRIGHTNESS', alternative: 'SEAT_LABEL_OWN_TABLE (D-1 alternative, generated; school rule, not a decisive convention)', side: 'both', path: '$', condition: relabel(trees.condition, u.starId), exclusion: relabel(trees.exclusion, u.starId) };
            const sizes = [alt.condition, alt.exclusion].filter(Boolean).map((t) => walk(t));
            if (sizes.some((a) => a.length > 64) || [alt.condition, alt.exclusion].filter(Boolean).some((t) => depthOf(t) > 8)) notComputable.push('SCH.BRIGHTNESS/SEAT_LABEL_OWN_TABLE (exceeds the evaluator limits)');
            else alternatives.push(alt);
        }
        // Codex handoff classification (the Ref001 vocabulary, rank order).
        const blockers = new Set();
        for (const c of conventions) { if (DECISION[c.id]) blockers.add(DECISION[c.id]); else if (c.id.startsWith('RU.')) blockers.add(`research ${c.id}${c.operandNote ? ` (${c.operandNote})` : ''}`); }
        const needs = nodes.filter((n) => n.predicateNeed);
        for (const n of needs) blockers.add(`H-P2-1 predicate ${n.predicateNeed}${n.side === 'exclusion' ? ' (exclusion arm)' : ''}`);
        if (u.researchBlocker) blockers.add(`research blocker ${u.researchBlocker}`);
        if (u.reachabilityNote) blockers.add(`reachability ${u.reachabilityNote} (named members that can never be in the zone)`);
        if (u.existingEncoding) blockers.add(`existing SPECS candidate ${u.existingEncoding.candidateId} (${u.existingEncoding.relation}): migrate, do not encode twice`);
        const b = [...blockers].sort();
        const encodeStatusIfNew = u.researchBlocker ? 'BLOCKED_RESEARCH' : needs.some((n) => n.side === 'condition') ? 'NEEDS_PREDICATE'
            : b.some((x) => x.startsWith('research') || x.startsWith('H-P2-1')) ? 'ENCODABLE_PENDING_RESEARCH' : b.some((x) => /^D-/.test(x)) ? 'READY_PENDING_DECISION' : 'READY';
        const encodeStatus = encodeStatusIfNew !== 'BLOCKED_RESEARCH' && u.existingEncoding ? 'MIGRATION_PENDING' : encodeStatusIfNew;
        // Witnesses: one recorded engine-cast witness per authored slot.
        const recorded = W.units[u.unitId] || [];
        for (const s of u.slots) if (!recorded.some((w) => w.id === s.id)) errors.push(`${where}: slot ${s.id} has no recorded witness`);
        for (const w of recorded) {
            const s = u.slots.find((x) => x.id === w.id);
            if (!s) { errors.push(`${where}: witness ${w.id} has no slot`); continue; }
            if (w.expected !== s.expect) errors.push(`${where}/${w.id}: recorded expected ${w.expected} differs from the authored ${s.expect}`);
            if (s.decisive && JSON.stringify([...s.decisive].sort()) !== JSON.stringify(w.decisive)) errors.push(`${where}/${w.id}: recorded decisive ${w.decisive} differs from the authored ${s.decisive}`);
            if (JSON.stringify(w.requiredFacts) !== JSON.stringify(s.req)) errors.push(`${where}/${w.id}: recorded requiredFacts differ from the slot`);
        }
        const witnesses = u.slots.map((s) => { const w = recorded.find((x) => x.id === s.id); return w ? { ...w, slot: s.slot, why: s.why } : null; }).filter(Boolean);
        const positives = witnesses.filter((w) => w.slot === 'positive');
        units.push({
            unitId: u.unitId, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', cellId: `menh:${u.starId}`, starId: u.starId, palace: 'menh', supporting: false, kind: u.kind,
            planClauseId: u.plan, ...(u.part ? { split: { part: u.part, origin: 'EDITORIAL_SPLIT', note: 'One plan row holds several conditions; split at authoring time (plan README, Limitations).' } } : {}),
            locator: { source: 'J2', path: J2_PATH, line: u.line, lfLineSha256: sha(line) }, clause: u.clause, clauseSegments: segs,
            gloss: u.gloss, glossLanguage: 'vi', valence: u.valence, valenceBasis: u.valenceBasis, domains: u.domains, ...(u.kinRole ? { kinRole: u.kinRole } : {}), ...(u.healthStatus ? { healthStatus: u.healthStatus } : {}),
            ...(u.sourceStrength ? { sourceStrength: u.sourceStrength } : {}), timing: 'NATAL', nature: 'TRADITIONAL_SYMBOLIC',
            condition: trees.condition, exclusion: trees.exclusion, ...(u.ex4Lines ? { exclusionSourceLines: u.ex4Lines.map((l) => ({ line: l, lfLineSha256: sha(J2[l - 1]) })) } : {}),
            conventions, alternatives, notComputable, inadmissible, nodes,
            ...(u.labelPrecedent ? { precedents: ['SEAT-LABEL: CSI-v1-tu_vi-menh-03 (a table grade is a label of the seat, encoded as branch); D-1 may make it a brightness condition'] } : {}),
            expected: { positive: [...new Set(positives.map((w) => w.expected))], decisiveOnPositive: [...new Set(positives.flatMap((w) => w.decisive))].sort(), slots: Object.fromEntries(witnesses.map((w) => [w.id, w.expected])) },
            notes: u.ex4Lines ? `${u.notes ?? ''} ${EX4_SEAT_LABEL_NOTES[u.starId]}`.trim() : u.notes ?? null, witnesses, encodeStatus, ...(encodeStatus !== encodeStatusIfNew ? { encodeStatusIfNew } : {}), blockers: b,
            ...(u.reachabilityNote ? { reachabilityNote: u.reachabilityNote } : {}),
            ...(u.researchBlocker ? { researchBlocker: u.researchBlocker } : {}), ...(u.existingEncoding ? { existingEncoding: u.existingEncoding } : {}),
            status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: 'WITHHELD', traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
            publication: 'WITHHELD'
        });
    }
    const ids = new Set(units.map((u) => u.unitId));
    if (ids.size !== units.length) errors.push('duplicate unit id');
    for (const r of RELATIONS) for (const id of [r.left, r.right]) if (!ids.has(id)) errors.push(`relation names unknown unit ${id}`);
    const tally = (xs, f) => Object.fromEntries([...xs.reduce((m, x) => m.set(f(x), (m.get(f(x)) || 0) + 1), new Map())].sort());
    const allW = units.flatMap((u) => u.witnesses);
    const doc = {
        schema: 'b3.v3-m3-menh-wave1a-units/1',
        about: 'Per-cell P2 interpretation units for menh:pha_quan and menh:vu_khuc (M3 Mệnh batch 1, wave 1). AI domain research by Claude (V3 domain owner); not a human, expert or owner decision; not a release (every unit WITHHELD). Trees are proposed inputs for Codex P (H-P2-3), not runtime encodings. Built by build-units.mjs from units.mjs and witnesses.json.',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { j2: { path: J2_PATH, fileLfSha256: J2_FILE_SHA256 }, plan: { path: PLAN_PATH, lfSha256: sha(lf(readFileSync(join(ROOT, PLAN_PATH), 'utf8'))) },
            conventions: ['docs/knowledge/research/v3-domain-rulings-p1/conventions.json', 'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json', 'docs/knowledge/research/v3-m3-menh-wave1a-units/m3w1a-conventions.json'],
            specs: 'docs/knowledge/research/contextual-stars-v2/SPECS.json' },
        resultVocabulary: { applicability: ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'EXCLUDED', 'UNRESOLVED', 'DOES_NOT_APPLY'], publication: ['WITHHELD'], mapping: { UNKNOWN: 'UNRESOLVED', DISPUTED: 'CONTESTED' } },
        counts: { units: units.length, byCell: tally(units, (u) => u.cellId), byEncodeStatus: tally(units, (u) => u.encodeStatus), byKind: tally(units, (u) => u.kind),
            witnesses: allW.length, witnessesBySlot: tally(allW, (w) => w.slot), witnessesByExpected: tally(allW, (w) => w.expected), relations: RELATIONS.length, notAuthored: NOT_AUTHORED.length },
        units, relations: RELATIONS, externalPeers: EXTERNAL_PEERS, researchBlockers: RESEARCH_BLOCKERS, notAuthored: NOT_AUTHORED, findings: FINDINGS,
        witnessSearch: W.search ?? null, reachability: W.reachability ?? null
    };
    return { doc, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const text = JSON.stringify(doc, null, 1) + '\n';
    if (process.argv.includes('--check')) {
        const cur = existsSync(OUT) ? lf(readFileSync(OUT, 'utf8')) : '';
        if (cur !== text) { console.error('menh-wave1a-units.json is stale: run node build-units.mjs'); process.exit(1); }
        console.log(JSON.stringify({ ok: true, units: doc.counts.units, witnesses: doc.counts.witnesses }));
    } else { writeFileSync(OUT, text); console.log(JSON.stringify(doc.counts)); }
}
