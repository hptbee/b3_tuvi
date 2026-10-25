#!/usr/bin/env node
// R-P1-1 build: derive node-origins.json (one record per condition/exclusion node of every SPECS candidate) from
// SPECS.json nodeLocators, the runtime profile, rule-classes.json and conventions.json. Deterministic; no network,
// no engine call. `node build.mjs` writes; `node build.mjs --check` exits non-zero if the committed file differs.
// Rationale and rules: R-P1-1_NODE_ORIGINS.md.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..', '..', '..');
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
const lf = (t) => t.replace(/\r\n/g, '\n');

export const SPECS_PATH = 'docs/knowledge/research/contextual-stars-v2/SPECS.json';
export const PROFILE_PATH = 'backend/src/knowledge/semantics/profiles/b3-contextual-stars.v2.json';
export const OUT = 'node-origins.json';

const lineCache = new Map();
function lines(path) {
    if (!lineCache.has(path)) lineCache.set(path, lf(readFileSync(join(ROOT, path), 'utf8')).split('\n'));
    return lineCache.get(path);
}
// SPECS hashMethod.evidence: lines startLine..endLine (CRLF read as LF) joined with LF, no trailing LF; sha256 hex.
export function spanSha256(path, startLine, endLine) {
    return createHash('sha256').update(lines(path).slice(startLine - 1, endLine).join('\n'), 'utf8').digest('hex');
}

function walk(node, path, out) {
    if (!node || typeof node !== 'object') return out;
    out.set(path, node);
    if (Array.isArray(node.items)) node.items.forEach((c, i) => walk(c, `${path}.items[${i}]`, out));
    if (node.item) walk(node.item, `${path}.item`, out);
    return out;
}
function leafParams(node) {
    const { items, item, op, ...rest } = node;
    return Object.keys(rest).length ? rest : undefined;
}

export function build() {
    const specs = read(SPECS_PATH);
    const profile = read(PROFILE_PATH);
    const classes = JSON.parse(readFileSync(join(HERE, 'rule-classes.json'), 'utf8')).classes.map((c) => ({ ...c, re: new RegExp(c.test, 'u'), also: (c.also || []).map((a) => ({ ...a, re: new RegExp(a.test, 'u') })) }));
    const conv = JSON.parse(readFileSync(join(HERE, 'conventions.json'), 'utf8'));
    const convIds = new Set(conv.conventions.map((c) => c.id));
    const profileIds = new Set((profile.entries || profile).map((e) => e.entryId));
    const errors = [];
    const nodes = [];
    for (const cand of specs.candidates) {
        const evidence = new Map((cand.evidence || []).map((e) => [e.id, e]));
        for (const side of ['condition', 'exclusion']) {
            const tree = walk(cand[side], '$', new Map());
            for (const loc of cand.nodeLocators?.[side] || []) {
                const rule = String(loc.rule ?? '');
                const cls = classes.find((c) => c.re.test(rule) && !(c.notOps || []).includes(loc.op));
                if (!cls) { errors.push(`${cand.id} ${side} ${loc.path}: unclassified rule text: ${rule}`); continue; }
                const conventions = [...cls.conventions];
                for (const a of cls.also) if (a.re.test(rule)) for (const id of a.conventions) if (!conventions.includes(id)) conventions.push(id);
                for (const id of conventions) if (!convIds.has(id)) errors.push(`${cand.id} ${side} ${loc.path}: unknown convention ${id}`);
                const node = tree.get(loc.path);
                if (!node) errors.push(`${cand.id} ${side} ${loc.path}: no node at path in SPECS tree`);
                else if (node.op !== loc.op) errors.push(`${cand.id} ${side} ${loc.path}: op ${node.op} != locator op ${loc.op}`);
                const ev = (loc.evidence || []).map((id) => {
                    const e = evidence.get(id);
                    if (!e) { errors.push(`${cand.id} ${side} ${loc.path}: evidence ${id} not in candidate evidence`); return { id, verified: false }; }
                    const src = specs.sources[e.source];
                    const verified = Boolean(src) && spanSha256(src.path, e.startLine, e.endLine) === e.lfSha256;
                    if (!verified) errors.push(`${cand.id} ${side} ${loc.path}: evidence ${id} hash does not verify`);
                    return { id, source: e.source, startLine: e.startLine, endLine: e.endLine, lfSha256: e.lfSha256, role: e.role ?? null, verified };
                });
                nodes.push({ unit: cand.id, inProfile: profileIds.has(cand.id), side, path: loc.path, op: loc.op, params: node ? leafParams(node) : undefined,
                    rule, classId: cls.id, origin: cls.origin, conventions, evidence: ev, palaceRole: cand.palaceRole, isLeaf: node ? !node.items && !node.item : true });
            }
        }
    }
    structuralPass(nodes);
    for (const n of nodes) { delete n.palaceRole; delete n.isLeaf; }
    // Every profile node must be covered (the profile trees equal the SPECS trees for profile entries).
    for (const e of profile.entries || profile) for (const side of ['condition', 'exclusion']) for (const [p] of walk(e[side], '$', new Map())) {
        if (!nodes.some((n) => n.unit === e.entryId && n.side === side && n.path === p)) errors.push(`${e.entryId} ${side} ${p}: profile node without a SPECS locator`);
    }
    const byOrigin = {}; const byConvention = {};
    for (const n of nodes) {
        byOrigin[n.origin] = (byOrigin[n.origin] || 0) + 1;
        for (const c of n.conventions) byConvention[c] = (byConvention[c] || 0) + 1;
    }
    const doc = {
        schema: 'b3.v3-node-origins/1',
        about: 'R-P1-1 per-node origin registry, derived by build.mjs. Do not edit by hand. Rationale: R-P1-1_NODE_ORIGINS.md; conventions: conventions.json; classification: rule-classes.json.',
        inputs: { specs: SPECS_PATH, profile: PROFILE_PATH },
        counts: { candidates: specs.candidates.length, nodes: nodes.length, profileNodes: nodes.filter((n) => n.inProfile).length, byOrigin: sortObj(byOrigin), byConvention: sortObj(byConvention) },
        nodes
    };
    return { doc, errors };
}
// Structural pass (review M1, M2, H2, H3): origins and tags that depend on the node's own operator and parameters,
// not only on its rule text.
//  1. A leaf that repeats its parent's rule text is an operand of the parent's convention: origin SOURCE_STATED and
//     conventions [] with `withinConventions` = the parent's (unresolved placeholders keep the convention's origin).
//  2. Every brightness node carries SCH.BRIGHTNESS and every tu_hoa node SCH.TU_HOA (origin SCHOOL_RULE on the leaf);
//     a non-leaf or non-school leaf is never SCHOOL_RULE.
//  3. A host gate (an or of star_present leaves on the unit's own palace, all malefics) carries B3-ADJ-v1-016 unless
//     its zone is source-stated (同垣), it is part of a meeting quorum (rule text or DSP-59), or the malefic is the subject of its own entry
//     clause (J2:596 羊陀入廟…: an own placement, not a 加 tail; OWN_MALEFIC_CLAUSE).
//  4. A solo gate (host_stars exact with one star) and its implied-branch sibling carry SCOPE-1 (R-P2-1).
const OWN_MALEFIC_CLAUSE = /minor clauses? \((?:羊陀入廟|羊陀 …|擎羊|陀羅|火星|鈴星|羊玲)/u;
const SAT = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const parentPath = (p) => p.replace(/(\.items\[\d+\]|\.item)$/, '');
const addConv = (n, ...ids) => { for (const id of ids) if (!n.conventions.includes(id)) n.conventions.push(id); };
function structuralPass(nodes) {
    const key = (n, p) => `${n.unit}|${n.side}|${p}`;
    const at = new Map(nodes.map((n) => [key(n, n.path), n]));
    const children = (n) => nodes.filter((m) => m.unit === n.unit && m.side === n.side && m.path !== n.path && parentPath(m.path) === n.path);
    for (const n of nodes) {
        const parent = n.path === '$' ? null : at.get(key(n, parentPath(n.path)));
        if (n.isLeaf && parent && parent.rule === n.rule && n.op !== 'unresolved') {
            n.withinConventions = [...parent.conventions];
            n.origin = 'SOURCE_STATED'; n.conventions = [];
        }
        if (n.op === 'brightness') { n.origin = 'SCHOOL_RULE'; addConv(n, 'SCH.BRIGHTNESS'); }
        else if (n.op === 'tu_hoa') { n.origin = 'SCHOOL_RULE'; addConv(n, 'SCH.TU_HOA'); }
        else if (n.origin === 'SCHOOL_RULE') {
            n.origin = n.conventions.some((c) => !c.startsWith('SCH.')) ? 'PROJECT_CONVENTION' : 'SOURCE_STATED';
            n.conventions = n.conventions.filter((c) => !c.startsWith('SCH.'));
        }
    }
    for (const n of nodes) {
        if (n.op === 'or' && !/同垣|ML-1|quorum|三方/.test(n.rule) && !OWN_MALEFIC_CLAUSE.test(n.rule) && !n.conventions.includes('DSP-59')) {
            const ch = children(n);
            if (ch.length && ch.every((c) => c.op === 'star_present' && c.params?.target === n.palaceRole && SAT.has(c.params?.starId))) {
                addConv(n, 'B3-ADJ-v1-016');
                if (n.origin === 'SOURCE_STATED') n.origin = 'PROJECT_CONVENTION';
            }
        }
        if (n.op === 'host_stars' && n.params?.mode === 'exact' && (n.params?.stars || []).length === 1) {
            addConv(n, 'SCOPE-1'); n.origin = 'PROJECT_CONVENTION'; delete n.withinConventions;
            const parent = n.path === '$' ? null : at.get(key(n, parentPath(n.path)));
            if (parent?.op === 'and') for (const s of children(parent)) if (s.op === 'branch') { addConv(s, 'SCOPE-1'); s.origin = 'PROJECT_CONVENTION'; delete s.withinConventions; }
        }
    }
}
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
// One unit per block and one node per line, with the unit's evidence listed once.
export function serialize(doc) {
    const units = new Map();
    for (const n of doc.nodes) {
        if (!units.has(n.unit)) units.set(n.unit, { unit: n.unit, inProfile: n.inProfile, evidence: {}, nodes: [] });
        const u = units.get(n.unit);
        for (const e of n.evidence) u.evidence[e.id] = { source: e.source, startLine: e.startLine, endLine: e.endLine, lfSha256: e.lfSha256, role: e.role, verified: e.verified };
        u.nodes.push({ side: n.side, path: n.path, op: n.op, ...(n.params ? { params: n.params } : {}), rule: n.rule, classId: n.classId, origin: n.origin, conventions: n.conventions, ...(n.withinConventions ? { withinConventions: n.withinConventions } : {}), evidence: n.evidence.map((e) => e.id) });
    }
    const head = JSON.stringify({ schema: doc.schema, about: doc.about, inputs: doc.inputs, counts: doc.counts }, null, 1).slice(0, -2);
    const blocks = [...units.values()].map((u) => ` {"unit": ${JSON.stringify(u.unit)}, "inProfile": ${u.inProfile},\n  "evidence": ${JSON.stringify(u.evidence)},\n  "nodes": [\n${u.nodes.map((x) => '   ' + JSON.stringify(x)).join(',\n')}\n  ]}`);
    return `${head},\n "units": [\n${blocks.join(',\n')}\n ]\n}\n`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const { doc, errors } = build();
    if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
    const text = serialize(doc);
    if (process.argv.includes('--check')) {
        const committed = lf(readFileSync(join(HERE, OUT), 'utf8'));
        if (committed !== text) { console.error(`${OUT} is stale; run node build.mjs`); process.exit(1); }
        console.log(`${OUT} up to date (${doc.counts.nodes} nodes)`);
    } else {
        writeFileSync(join(HERE, OUT), text);
        console.log(JSON.stringify(doc.counts, null, 1));
    }
}
