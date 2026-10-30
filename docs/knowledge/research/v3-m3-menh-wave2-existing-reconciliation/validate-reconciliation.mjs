#!/usr/bin/env node
// Static validator (research CI) for the M3 Mệnh wave 2 existing-content reconciliation packet. No engine.
// It re-reads every committed input, recomputes every hash, resolves every pointer, applies every proposed patch to
// in-memory copies (never to the files) and checks the gap units. See SONNET_BUILD_SPEC.md (T2) for the full list.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { build } from './build-inventory.mjs';

export const PACKET = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(PACKET, '..', '..', '..', '..');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const readLF = (p) => readFileSync(join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const clone = (x) => JSON.parse(JSON.stringify(x));

/** Load the packet and every input it names. Returns plain data so tests can tamper with copies. */
export function load() {
    const inventory = JSON.parse(readFileSync(join(PACKET, 'migration-inventory.json'), 'utf8'));
    const gapText = readFileSync(join(PACKET, 'gap-units.json'), 'utf8').replace(/\r\n/g, '\n');
    const texts = {}, docs = {};
    for (const [k, v] of Object.entries(inventory.inputs)) {
        texts[k] = readLF(v.path);
        if (v.path.endsWith('.json')) docs[k] = JSON.parse(texts[k]);
    }
    return {
        inventory, gapUnits: JSON.parse(gapText), gapText, texts, docs,
        authored: JSON.parse(readFileSync(join(PACKET, 'inventory.authored.json'), 'utf8')),
        verification: JSON.parse(readFileSync(join(PACKET, 'witness-verification.json'), 'utf8')),
        localConventions: JSON.parse(readFileSync(join(PACKET, 'conventions.local.json'), 'utf8')),
        p2Conventions: JSON.parse(readLF('docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json')),
        markdown: Object.fromEntries(readdirSync(PACKET).filter((f) => f.endsWith('.md')).map((f) => [f, readFileSync(join(PACKET, f), 'utf8')])),
    };
}

const decode = (t) => t.replace(/~1/g, '/').replace(/~0/g, '~');
export function getAt(doc, pointer) {
    let v = doc;
    for (const raw of pointer.split('/').slice(1)) {
        const k = decode(raw);
        if (v === null || typeof v !== 'object' || !(Array.isArray(v) ? Number(k) < v.length : Object.prototype.hasOwnProperty.call(v, k))) return { ok: false };
        v = v[Array.isArray(v) ? Number(k) : k];
    }
    return { ok: true, value: v };
}
/** Strict RFC 6902 subset (test, replace, remove, add) on a deep copy; throws on any failure. */
export function applyPatch(doc, ops) {
    const out = clone(doc);
    for (const op of ops) {
        const parts = op.path.split('/').slice(1).map(decode); const last = parts.pop();
        let parent = out;
        for (const k of parts) { parent = parent?.[Array.isArray(parent) ? Number(k) : k]; if (parent === undefined) throw new Error(`patch path missing: ${op.path}`); }
        const has = Array.isArray(parent) ? Number(last) < parent.length : Object.prototype.hasOwnProperty.call(parent, last);
        if (op.op === 'test') { if (!has || !isDeepStrictEqual(parent[last], op.value)) throw new Error(`patch test failed: ${op.path}`); }
        else if (op.op === 'replace') { if (!has) throw new Error(`patch replace target missing: ${op.path}`); parent[last] = clone(op.value); }
        else if (op.op === 'remove') { if (!has) throw new Error(`patch remove target missing: ${op.path}`); if (Array.isArray(parent)) parent.splice(Number(last), 1); else delete parent[last]; }
        else if (op.op === 'add') { if (Array.isArray(parent)) parent.splice(last === '-' ? parent.length : Number(last), 0, clone(op.value)); else parent[last] = clone(op.value); }
        else throw new Error(`unsupported patch op ${op.op}`);
    }
    return out;
}
const LOGICAL = new Set(['and', 'or']);
const LEAVES = new Set(['star_present', 'same_palace', 'host_stars', 'tam_hop', 'tam_phuong_tu_chinh', 'opposite', 'nhi_hop', 'flank_split', 'branch', 'birth_stem', 'native_sex', 'unresolved', 'brightness', 'tu_hoa', 'star_absent']);
function treePaths(tree, problems, where) {
    const out = [];
    const walk = (n, path) => {
        if (!n || typeof n !== 'object' || typeof n.op !== 'string') { problems.push(`${where}: malformed node at ${path}`); return; }
        out.push([path, n.op]);
        if (LOGICAL.has(n.op)) {
            if (!Array.isArray(n.items) || n.items.length < 1 || n.items.length > 8) problems.push(`${where}: ${path} ${n.op} has ${n.items?.length} children (1..8)`);
            (n.items || []).forEach((c, i) => walk(c, `${path}.items[${i}]`));
        } else if (n.op === 'not') walk(n.item, `${path}.item`);
        else if (!LEAVES.has(n.op)) problems.push(`${where}: unknown op ${n.op} at ${path}`);
    };
    if (tree) walk(tree, '$');
    return out;
}
const pointerObjects = (x, out = []) => {
    if (Array.isArray(x)) x.forEach((y) => pointerObjects(y, out));
    else if (x && typeof x === 'object') {
        if (typeof x.path === 'string' && typeof x.pointer === 'string' && x.assert && typeof x.assert === 'object') out.push(x);
        for (const v of Object.values(x)) pointerObjects(v, out);
    }
    return out;
};

export function validate(d) {
    const P = [];
    const inv = d.inventory, specs = d.docs.specs;
    const byPath = Object.fromEntries(Object.entries(inv.inputs).map(([k, v]) => [v.path, k]));
    // 1. input hashes; J2 copies identical
    for (const [k, v] of Object.entries(inv.inputs)) {
        if (k === 'gapUnits') { if (sha(d.gapText) !== v.fileLfSha256) P.push('input hash: gap-units.json changed since the inventory was generated'); continue; }
        if (sha(d.texts[k]) !== v.fileLfSha256) P.push(`input hash mismatch: ${v.path}`);
    }
    if (d.texts.j2 !== d.texts.j2single) P.push('J2 copies differ');
    const J2 = d.texts.j2.split('\n'), J3 = d.texts.j3.split('\n');
    const line = (src, n) => (src === 'J2' ? J2 : J3)[n - 1];
    // 2. pointers
    const docsByPath = { ...Object.fromEntries(Object.entries(d.docs).map(([k, v]) => [inv.inputs[k].path, v])), [inv.inputs.gapUnits.path]: d.gapUnits };
    for (const p of [...pointerObjects(inv), ...pointerObjects(d.gapUnits)]) {
        const doc = docsByPath[p.path];
        if (!doc) { P.push(`pointer to unknown input ${p.path}`); continue; }
        const r = getAt(doc, p.pointer);
        if (!r.ok) { P.push(`pointer does not resolve: ${p.path}${p.pointer}`); continue; }
        for (const [k, v] of Object.entries(p.assert)) if (!isDeepStrictEqual(r.value?.[k], v)) P.push(`pointer assert failed: ${p.path}${p.pointer} ${k}`);
    }
    // 3. candidate identities and cell sets
    const specIds = new Set(specs.candidates.map((c) => c.id));
    const named = new Set();
    for (const c of inv.cells) {
        for (const r of c.clauses) r.candidates.forEach((x) => named.add(x));
        c.candidates.forEach((x) => named.add(x.id));
    }
    for (const f of inv.fixes) named.add(f.candidate);
    for (const x of inv.crossCellAnchors) named.add(x.candidateId);
    for (const x of inv.duplicates) [...(x.candidates || []), ...(x.pairs || []).flat()].forEach((y) => named.add(y));
    for (const r of d.gapUnits.relations) if (r.external?.candidateId) named.add(r.external.candidateId);
    for (const id of named) if (!specIds.has(id)) P.push(`unknown candidate id: ${id}`);
    const EXPECT = { 'menh:tu_vi': 27, 'menh:thien_dong': 33, 'menh:thien_phu': 20 };
    const totals = { MIGRATE_AS_IS: 0, MIGRATE_WITH_CONDITION_FIX: 0, RETIRE_AS_DUPLICATE: 0, BLOCKED: 0 };
    for (const c of inv.cells) {
        const star = c.cellId.split(':')[1];
        const want = specs.candidates.filter((x) => x.palaceRole === 'menh' && x.starId === star).map((x) => x.id).sort();
        const have = c.candidates.map((x) => x.id).sort();
        if (!isDeepStrictEqual(want, have) || have.length !== EXPECT[c.cellId]) P.push(`${c.cellId}: candidate set differs from SPECS (${have.length}/${want.length})`);
        // 4. plan rows exactly once, hashes
        const planCell = d.docs.plan.cells.find((x) => x.cellId === c.cellId);
        const ids = c.clauses.map((r) => r.clauseId);
        if (!isDeepStrictEqual([...ids].sort(), planCell.clauses.map((r) => r.clauseId).sort()) || new Set(ids).size !== ids.length) P.push(`${c.cellId}: plan rows not mapped exactly once`);
        for (const r of c.clauses) {
            const text = J2[r.line - 1];
            if (sha(text) !== r.lineSha256) P.push(`${r.clauseId}: line hash`);
            const clause = r.segments.map(([a, b]) => text.slice(a, b)).join('，');
            if (clause !== r.clause || sha(clause) !== r.clauseSha256) P.push(`${r.clauseId}: clause text or hash`);
            if (!['ENCODED', 'ENCODED_WITH_CONDITION_GAP', 'PARTIAL_NEW_UNIT', 'GAP_NEW_UNIT', 'STAR_IDENTITY', 'STAR_IDENTITY_PARTIAL_GAP', 'OUT_OF_CELL_ROUTED'].includes(r.coverage)) P.push(`${r.clauseId}: coverage ${r.coverage}`);
            if (['GAP_NEW_UNIT', 'PARTIAL_NEW_UNIT'].includes(r.coverage) !== (r.gapUnits.length > 0)) P.push(`${r.clauseId}: coverage and gap units disagree`);
        }
        const onRow = new Set(c.clauses.flatMap((r) => r.candidates));
        const rec = Object.fromEntries(d.docs.reconciliation.rows.map((x) => [x.sourceId, x]));
        const counts = { MIGRATE_AS_IS: 0, MIGRATE_WITH_CONDITION_FIX: 0, RETIRE_AS_DUPLICATE: 0, BLOCKED: 0 };
        for (const k of c.candidates) {
            if (!onRow.has(k.id) && !k.offPlan) P.push(`${k.id}: neither on a plan row nor off-plan`);
            const spec = specs.candidates.find((x) => x.id === k.id);
            // 9. evidence hashes
            if (spec.evidence.length !== k.evidence.length) P.push(`${k.id}: evidence count`);
            for (const e of spec.evidence) {
                const t = line(e.source, e.startLine);
                if (t === undefined || sha(t) !== e.lfSha256) P.push(`${k.id}: SPECS evidence ${e.id} hash does not match the text`);
                const mine = k.evidence.find((x) => x.id === e.id && x.role === e.role);
                if (!mine || mine.lfSha256 !== e.lfSha256) P.push(`${k.id}: evidence ${e.id} not recorded with its hash`);
                else if (e.anchor && mine.anchorInLine !== t.includes(e.anchor)) P.push(`${k.id}: anchorInLine wrong for ${e.id}`);
            }
            // 11. dispositions
            if (!(k.disposition in counts)) { P.push(`${k.id}: disposition ${k.disposition}`); continue; }
            counts[k.disposition]++; totals[k.disposition]++;
            const blocked = rec[k.id]?.disposition === 'BLOCKED_SOURCE_OR_DOMAIN';
            if ((k.disposition === 'BLOCKED') !== blocked) P.push(`${k.id}: BLOCKED must equal the reconciliation report's BLOCKED_SOURCE_OR_DOMAIN`);
            if (k.disposition === 'MIGRATE_WITH_CONDITION_FIX' && !k.fix) P.push(`${k.id}: fix disposition without a fix`);
            if (!isDeepStrictEqual(k.currentMigration.blockers, rec[k.id]?.blockers)) P.push(`${k.id}: currentMigration blockers stale`);
        }
        for (const [k, v] of Object.entries(counts)) if ((c.counts.byDisposition[k] || 0) !== v) P.push(`${c.cellId}: count ${k}`);
    }
    for (const [k, v] of Object.entries(totals)) if ((inv.totals.byDisposition[k] || 0) !== v) P.push(`totals: ${k}`);
    // 12-14. fixes
    const docsForPatch = { specs: d.docs.specs, nodeOrigins: d.docs.nodeOrigins, register: d.docs.register };
    for (const f of inv.fixes) {
        let patched = {};
        for (const [k, key] of [['specs', 'specsPatch'], ['nodeOrigins', 'nodeOriginsPatch'], ['register', 'registerPatch']]) {
            try { patched[k] = applyPatch(docsForPatch[k], f[key] || []); } catch (e) { P.push(`${f.id}: ${key}: ${e.message}`); patched = null; break; }
        }
        if (!patched) continue;
        const cand = patched.specs.candidates.find((x) => x.id === f.candidate);
        const paths = treePaths(cand.condition, P, `${f.id} condition`);
        const origin = patched.nodeOrigins.units.find((u) => u.unit === f.candidate);
        for (const [p, op] of paths) if (!origin.nodes.some((n) => n.side === 'condition' && n.path === p && n.op === op)) P.push(`${f.id}: node-origin missing for ${p} ${op}`);
        for (const n of origin.nodes.filter((x) => x.side === 'condition')) if (!paths.some(([p, op]) => p === n.path && op === n.op)) P.push(`${f.id}: stray node-origin ${n.path}`);
        if (f.retiredLocators) {
            const prim = cand.evidence.filter((e) => e.role === 'primary').map((e) => e.id);
            for (const r of f.retiredLocators) {
                if (prim.includes(r.locator)) P.push(`${f.id}: ${r.locator} not retired`);
                for (const o of r.ownedBy) if (!specs.candidates.find((x) => x.id === o)?.evidence.some((e) => e.role === 'primary' && e.id === r.locator)) P.push(`${f.id}: ${o} does not own ${r.locator}`);
            }
            if (prim.length !== 1) P.push(`${f.id}: patched candidate must keep exactly one primary`);
        }
    }
    // 15-21. gap units
    const registryIds = new Set([...d.docs.conventions.conventions, ...d.p2Conventions.conventions, ...d.localConventions.conventions].map((c) => c.id));
    const ORIGINS = new Set(['SOURCE_STATED', 'SCHOOL_RULE', 'PROJECT_CONVENTION', 'RESEARCH_UNRESOLVED']);
    for (const u of d.gapUnits.units) {
        const t = J2[u.locator.line - 1];
        if (!t || !t.includes(u.clause)) P.push(`${u.unitId}: clause is not a literal substring of J2:${u.locator.line}`);
        if (sha(u.clause) !== u.clauseSha256) P.push(`${u.unitId}: clause hash`);
        if (!t || sha(t) !== u.locator.lfLineSha256) P.push(`${u.unitId}: line hash`);
        if (sha(u.planClause.text) !== u.planClause.clauseSha256) P.push(`${u.unitId}: plan clause hash`);
        for (const side of ['condition', 'exclusion']) {
            for (const [p, op] of treePaths(u[side], P, `${u.unitId} ${side}`)) {
                const ns = u.nodes.filter((n) => n.side === side && n.path === p && n.op === op);
                if (ns.length !== 1) { P.push(`${u.unitId}: ${side} ${p} has ${ns.length} origin entries`); continue; }
                const n = ns[0];
                if (!ORIGINS.has(n.origin)) P.push(`${u.unitId}: ${p} origin ${n.origin}`);
                if (op === 'unresolved' && !n.unresolvedReason) P.push(`${u.unitId}: ${p} unresolved without reason`);
                if (op === 'unresolved' && (n.origin === 'RESEARCH_UNRESOLVED' || n.predicateNeed) && !n.placeholderFor) P.push(`${u.unitId}: ${p} placeholder without placeholderFor`);
            }
        }
        for (const c of [...u.conventions.map((x) => x.id), ...u.alternatives.map((a) => a.convention), ...u.nodes.flatMap((n) => n.conventions || [])]) if (!registryIds.has(c)) P.push(`${u.unitId}: unknown convention ${c}`);
        for (const a of u.alternatives) if (!getAt({ $: u[a.side] }, '/' + a.path.replace(/\.items\[(\d+)\]/g, '/items/$1').replace(/\.item\b/g, '/item')).ok) P.push(`${u.unitId}: alternative path ${a.side} ${a.path} not in tree`);
        const dependsOnDecision = u.blockers.some((b) => /^(D-\d|DSP-|M3W2D-)/.test(b)) || u.conventions.length > 0;
        if (u.encodeStatus === 'READY' && dependsOnDecision) P.push(`${u.unitId}: READY although it depends on a decision`);
        const roles = u.witnesses.reduce((m, w) => ({ ...m, [w.role]: (m[w.role] || 0) + 1 }), {});
        if ((roles.POSITIVE || 0) < 1 || (roles.NEGATIVE || 0) < 2) P.push(`${u.unitId}: needs >=1 POSITIVE and >=2 NEGATIVE witnesses`);
        for (const w of u.witnesses) if (w.kind !== 'ENGINE_CAST' || w.calendarCertainty !== 'COMPUTED') P.push(`${u.unitId}: witness ${w.id} must be ENGINE_CAST with COMPUTED certainty`);
        // duplicate guard (18)
        for (const c of specs.candidates) {
            const prim = c.evidence.find((e) => e.role === 'primary' && e.source === 'J2' && e.startLine === u.locator.line);
            if (!prim || c.palaceRole !== 'menh') continue;
            if (u.splitFrom === c.id) { if (!inv.fixes.some((f) => f.candidate === c.id && f.splitTo === u.unitId)) P.push(`${u.unitId}: splitFrom ${c.id} without a narrowing fix`); continue; }
            if (prim.anchor && u.clause.includes(prim.anchor) && c.starId === u.starId) P.push(`${u.unitId}: same line and anchor as ${c.id} (second active unit for an encoded claim)`);
        }
    }
    const seen = new Set();
    for (const u of d.gapUnits.units) { const k = `${u.locator.line}|${u.clauseSha256}`; if (seen.has(k)) P.push(`${u.unitId}: duplicate gap unit locator`); seen.add(k); }
    for (const r of d.gapUnits.relations) {
        if (r.peerEffect !== 'LIVE_PEER') continue;
        const c = specs.candidates.find((x) => x.id === r.external.candidateId);
        if (!c || !isDeepStrictEqual(c.condition, r.external.condition)) P.push(`relation ${r.left} -> ${r.external.candidateId}: external condition differs from SPECS`);
    }
    if (d.verification.summary.unitsSha256 !== sha(d.gapText)) P.push('witness-verification.json is not bound to the current gap-units.json');
    if (d.verification.summary.failures !== 0) P.push('witness-verification.json reports failures');
    const nW = d.gapUnits.units.reduce((s, u) => s + u.witnesses.length, 0);
    if (d.verification.summary.witnesses !== nW) P.push('witness-verification.json witness count');
    // 26. a fix that introduces a PROJECT_CONVENTION the unit's original node origins did not carry needs a decision gate,
    //     mirrored on the candidate record
    for (const f of inv.fixes) {
        const orig = d.docs.nodeOrigins.units.find((u) => u.unit === f.candidate);
        const before = new Set(orig.nodes.flatMap((n) => n.conventions || []));
        const rep = f.nodeOriginsPatch.find((o) => o.op === 'replace' && /\/nodes$/.test(o.path));
        const added = rep ? [...new Set(rep.value.filter((n) => n.origin === 'PROJECT_CONVENTION').flatMap((n) => n.conventions))].filter((c) => !before.has(c)) : [];
        const k = inv.cells.flatMap((c) => c.candidates).find((c) => c.id === f.candidate);
        if (added.length && !(f.requiresDecision || []).length) P.push(`${f.id}: introduces unruled convention(s) ${added.join(', ')} without requiresDecision`);
        if ((f.requiresDecision || []).length && !(k?.requiresDecision || []).length) P.push(`${f.id}: requiresDecision not mirrored on ${f.candidate}`);
    }
    // 27. DSP-58 Rule C: a candidate whose primary line is in a 男命/女命 verse block must carry that native_sex gate
    //     (after its fix, if it has one)
    {
        let patched = specs;
        for (const f of inv.fixes) { try { patched = applyPatch(patched, f.specsPatch.filter((o) => !o.path.includes('/nodeLocators/'))); } catch { /* reported above */ } }
        for (const c of inv.cells) {
            const pc = d.docs.plan.cells.find((x) => x.cellId === c.cellId);
            for (const k of c.candidates) {
                const s = patched.candidates.find((x) => x.id === k.id);
                const p = s.evidence.find((e) => e.role === 'primary' && e.source === 'J2');
                if (!p) continue;
                const blk = pc.j2Layout.natal.find((b) => p.startLine >= b.startLine && p.startLine <= b.endLine && /^VERSE_/.test(b.layer));
                if (!blk) continue;
                const sex = blk.layer === 'VERSE_MALE' ? 'male' : 'female';
                const gate = (s.condition.items || []).some((n) => n.op === 'native_sex' && n.sex === sex);
                if (!gate) P.push(`${k.id}: primary ${p.id} is in a ${blk.layer} block but the condition has no top-level native_sex ${sex} gate (DSP-58 Rule C)`);
            }
        }
    }
    // 22. markdown rights rule
    for (const [f, text] of Object.entries(d.markdown)) {
        const m = text.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '').match(/[㐀-鿿，]{7,}/g);
        if (m) P.push(`${f}: CJK run longer than six characters: ${m[0]}`);
    }
    // 23-25. authored / derived split (builder)
    const A = d.authored;
    const DERIVED_CLAUSE = ['plan', 'line', 'lineSha256', 'layer', 'segments', 'clause', 'clauseSha256', 'encodability', 'planDependencies', 'pointer', 'conditionFixes'];
    const DERIVED_CAND = ['cellId', 'starId', 'sourceEntry', 'pairStars', 'classification', 'encodingStatus', 'origin', 'pointers', 'ref001Unit', 'evidence', 'planClauseIds', 'currentMigration', 'register', 'disputes', 'reasons', 'dataNotes'];
    for (const c of A.cells) {
        for (const r of c.clauses) for (const k of DERIVED_CLAUSE) if (k in r) P.push(`inventory.authored.json: ${r.clauseId} carries derived field ${k}`);
        for (const r of c.candidates) {
            for (const k of DERIVED_CAND) if (k in r) P.push(`inventory.authored.json: ${r.id} carries derived field ${k}`);
            if (r.d1 && 'evidence' in r.d1) P.push(`inventory.authored.json: ${r.id} d1 carries derived field evidence`);
        }
    }
    for (const f of A.fixes) {
        for (const k of ['specsPatch', 'nodeOriginsPatch', 'registerPatch']) for (const o of f[k]) if (o.op === 'test' && 'value' in o) P.push(`inventory.authored.json: ${f.id} ${k}: a test op must not carry a value (derived)`);
        if ('targets' in f) P.push(`inventory.authored.json: ${f.id} carries derived field targets`);
    }
    if ('totals' in A || 'inputs' in A || 'blockers' in A || 'disputes' in A || 'gapUnits' in A) P.push('inventory.authored.json: carries a derived top-level section');
    try {
        const rebuilt = build(A, { texts: d.texts, docs: d.docs });
        if (!isDeepStrictEqual(rebuilt, inv)) P.push('migration-inventory.json is not reproduced by build-inventory.mjs from inventory.authored.json (run node build-inventory.mjs --check)');
    } catch (e) { P.push(`build-inventory.mjs failed on inventory.authored.json: ${e.message}`); }
    return P;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const problems = validate(load());
    if (problems.length) { for (const p of problems) console.error('FAIL', p); process.exit(1); }
    console.log('v3-m3-menh-wave2-existing-reconciliation: PASS');
}
