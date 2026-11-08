// Shared, palace-parametric tree helpers and packet builder for the P2 palace-family packets (Phúc Đức, Điền Trạch, ...).
// Research tooling only (no release authority). Each packet built here is a NEW immutable packet; it is registered through
// backend/scripts/registerPalaceUnits.mjs (palace-registry-pins.v1.json, wave 5) and never edits an earlier packet.
// Same layout as the Tài Bạch successor packets (v3-p2-tai-bach-units-2/lib.mjs), with the host palace as a parameter: a tree is
// authored once with node provenance attached (`m`); `clean` gives the condition/exclusion tree and `nodesOf` the provenance records
// the P2 compiler checks (one record per path). Alternatives are full-tree replacements, as in the Quan Lộc r2 packet.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

export const SOURCE_PATH = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
export const SOURCE_FILE_SHA256 = 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7';
export const MAIN = ['tu_vi', 'thien_phu', 'thien_tuong', 'vu_khuc', 'liem_trinh', 'tham_lang', 'that_sat', 'pha_quan', 'thien_co', 'thai_am', 'thai_duong', 'thien_dong', 'cu_mon', 'thien_luong'];
export const SAT6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');

/** Attach provenance. origin: SOURCE_STATED | PROJECT_CONVENTION | SCHOOL_RULE | RESEARCH_UNRESOLVED. */
export const m = (node, origin = 'SOURCE_STATED', conventions = [], within) => ({ ...node, m: { origin, conventions, ...(within ? { withinConventions: within } : {}) } });
/** Tree constructors bound to one host palace. `hpo` rewrites every host-gated malefic list (B3-ADJ-v1-016 HOST_PLUS_OPPOSITE). */
export function trees(palace) {
    const sp = (starId, within) => m({ op: 'star_present', target: palace, starId }, 'SOURCE_STATED', [], within);
    const or = (items, origin, conventions, within) => m({ op: 'or', items }, origin, conventions, within);
    const and = (items, origin, conventions, within) => m({ op: 'and', items }, origin, conventions, within);
    const unresolved = (conventions, within) => m({ op: 'unresolved', operand: 'formation' }, 'RESEARCH_UNRESOLVED', conventions, within);
    const bright = (star, within) => m({ op: 'brightness', target: palace, star, grades: ['H'] }, 'SCHOOL_RULE', ['SCH.BRIGHTNESS'], within);
    /** Host-gated malefic list; with hpo the clean opposite-palace rewrite (an opposite-only malefic is UNRESOLVED). */
    const malefics = (list, { hpo = false, origin = 'SOURCE_STATED', conventions = [], within } = {}) => hpo
        ? m({ op: 'or', items: [{ op: 'or', items: list.map(s => ({ op: 'star_present', target: palace, starId: s })) },
            { op: 'and', items: [{ op: 'or', items: list.map(s => ({ op: 'opposite', target: palace, starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] }] }, origin, conventions, within)
        : or(list.map(s => sp(s, within)), origin, conventions, within);
    const pair = (host, cohost) => and([sp(host), m({ op: 'same_palace', target: palace, starIds: [host, cohost] })]);
    return { sp, or, and, unresolved, bright, malefics, pair };
}

/** Clean tree (no provenance). A hpo rewrite is already clean below its root. */
export function clean(node) {
    if (node === null) return null;
    const { m: meta, ...rest } = node;
    if (rest.items && meta) rest.items = rest.items.map(c => (c.m ? clean(c) : c));
    return rest;
}
/** Node provenance records, sorted by path. Nodes without provenance (inside a hpo rewrite) inherit the rewrite root's record. */
export function nodesOf(node, side, path = '$', out = [], inherited = null) {
    if (node === null) return out;
    const meta = node.m ?? inherited;
    out.push({ side, path, op: node.op, origin: meta.origin, conventions: node.m ? meta.conventions : [], ...(meta.withinConventions ? { withinConventions: meta.withinConventions } : {}) });
    (node.items ?? []).forEach((c, i) => nodesOf(c, side, `${path}.items[${i}]`, out, node.m ? { origin: meta.origin, conventions: [], withinConventions: meta.withinConventions ?? meta.conventions } : inherited));
    return out;
}
export function conventionsOf(nodes) {
    return nodes.flatMap(n => n.conventions.map(id => ({ id, side: n.side, path: n.path })));
}

export function loadSource(root) {
    const text = readFileSync(root + SOURCE_PATH, 'utf8').replaceAll('\r\n', '\n');
    if (sha(text) !== SOURCE_FILE_SHA256) throw Error('SOURCE_FILE_HASH_MISMATCH');
    return text.split('\n');
}

/**
 * Builds one packet. Each unit: { id, host, cohost|null, palace, line, clause, gloss, valence, domains, condition, exclusion,
 * alternatives, notComputable, kind, branches, notes, arms }. The clause must occur exactly once in its pinned line.
 */
export function buildPacket({ root, schema, about, palace, units, notAuthored, witnessCases }) {
    const lines = loadSource(root);
    for (const n of notAuthored) if (n.clause && lines[n.line - 1].split(n.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${n.clause}`);
    const out = units.map(u => {
        const line = lines[u.line - 1];
        if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
        if (u.palace !== palace) throw Error(`PALACE_SCOPE:${u.id}`);
        const nodes = [...nodesOf(u.condition, 'condition'), ...nodesOf(u.exclusion, 'exclusion')];
        const witnesses = witnessCases.filter(c => c.unitId === u.id).map(c => ({ id: c.role, kind: 'ENGINE_CAST', role: c.role, cast: c.input, facts: c.facts, expected: c.expected, why: c.why }));
        return {
            unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace, supporting: false, kind: u.kind,
            locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
            clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
            condition: clean(u.condition), exclusion: clean(u.exclusion), conventions: conventionsOf(nodes), alternatives: u.alternatives, notComputable: u.notComputable,
            nodes, cohostStarId: u.cohost, engineObservedBranchIds: u.branches,
            exclusionArms: u.arms.map(a => ({ ...a, lines: a.lines.map(n => ({ line: n, lfLineSha256: sha(lines[n - 1]) })) })),
            notes: u.notes, witnesses, encodeStatus: 'READY', blockers: [],
        };
    });
    return {
        schema, about, method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, witnessInputs: 'witness-inputs.json' },
        counts: { units: out.length, witnesses: out.reduce((n, u) => n + u.witnesses.length, 0), notAuthored: notAuthored.length },
        units: out, notAuthored,
    };
}
