// Builds the wave-H packets (one per function palace) from units.src.mjs, the pinned J2 text and witness-inputs.json, then applies the
// decision gate: every unit is READY_PENDING_DECISION with its exact sorted keys, checked by the production palacePendingDecisions.
// Research only: nothing is registered, reviewed, adopted or released.
//   node docs/knowledge/research/v3-p2-wave-h-br-units/build-units.mjs --check | --write   (--write refuses to change a committed packet)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { SOURCE_PATH, SOURCE_FILE_SHA256, loadSource } from '../v3-p2-palace-units-lib/lib.mjs';
import { palacePendingDecisions } from '../../../../backend/src/knowledge/semantics/interpretationV3/p2Encoding.js';
import { UNITS, NOT_AUTHORED, PALACES, clean } from './units.src.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const ABOUT = p => `${PALACES[p].label} wave H: solo J2 clause(s) of a NO_OPEN_DOMAIN_DECISION cell with no earlier unit, authored directly in the cohort-registrable solo-gate layout (condition root = host_stars exact gate; grade requirement as exclusion arm $.items[0] = not(grade) answered by MDC-P2BR/1#P2-BR). READY_PENDING_DECISION. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not reviewed; not registered; not a release.`;

/** Node provenance records with `item` support (same rules as ../v3-p2-palace-units-lib/lib.mjs nodesOf). */
export function nodesOf(node, side, path = '$', out = [], inherited = null) {
    if (node === null) return out;
    const meta = node.m ?? inherited;
    out.push({ side, path, op: node.op, origin: meta.origin, conventions: node.m ? meta.conventions : [], ...(meta.withinConventions ? { withinConventions: meta.withinConventions } : {}) });
    const pass = node.m ? { origin: meta.origin, conventions: [], withinConventions: meta.withinConventions ?? meta.conventions } : inherited;
    (node.items ?? []).forEach((c, i) => nodesOf(c, side, `${path}.items[${i}]`, out, pass));
    if (node.item) nodesOf(node.item, side, `${path}.item`, out, pass);
    return out;
}
const conventionsOf = ns => ns.flatMap(n => n.conventions.map(id => ({ id, side: n.side, path: n.path })));
const witnessCases = () => JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8')).cases;

export function build() {
    const lines = loadSource(ROOT), cases = witnessCases();
    return Object.fromEntries(Object.entries(PALACES).map(([palace, cfg]) => {
        const notAuthored = NOT_AUTHORED.filter(n => n.palace === palace);
        for (const n of notAuthored) if (lines[n.line - 1].split(n.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${n.clause}`);
        const units = UNITS.filter(u => u.palace === palace).map(u => {
            const line = lines[u.line - 1];
            if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
            const nodes = [...nodesOf(u.condition, 'condition'), ...nodesOf(u.exclusion, 'exclusion')];
            const witnesses = cases.filter(c => c.unitId === u.id).map(c => ({ id: c.role, kind: 'ENGINE_CAST', role: c.role, cast: c.input, facts: c.facts, expected: c.expected, why: c.why }));
            const out = {
                unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace, supporting: false, kind: u.kind,
                locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
                clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
                condition: clean(u.condition), exclusion: clean(u.exclusion), conventions: conventionsOf(nodes), alternatives: u.alternatives, notComputable: u.notComputable,
                nodes, cohostStarId: null, engineObservedBranchIds: u.branches,
                exclusionArms: u.arms.map(a => ({ ...a, lines: a.lines.map(n => ({ line: n, lfLineSha256: sha(lines[n - 1]) })) })),
                notes: u.notes, witnesses, encodeStatus: 'READY_PENDING_DECISION', blockers: [...u.keys].sort(),
            };
            if (palacePendingDecisions(out).join('|') !== out.blockers.join('|')) throw Error(`PENDING_KEYS:${u.id}`);
            return out;
        });
        return [cfg.file, { schema: 'b3.p2-palace-units/1', about: ABOUT(palace), method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
            inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, witnessInputs: 'witness-inputs.json' },
            counts: { units: units.length, witnesses: units.reduce((n, u) => n + u.witnesses.length, 0), notAuthored: notAuthored.length }, units, notAuthored }];
    }));
}
export const texts = () => Object.fromEntries(Object.entries(build()).map(([f, p]) => [f, JSON.stringify(p, null, 2) + '\n']));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    let stale = 0;
    for (const [f, t] of Object.entries(texts())) {
        const cur = existsSync(here(f)) ? readFileSync(here(f), 'utf8').replaceAll('\r\n', '\n') : null;
        if (mode === '--write') {
            if (cur !== null && cur !== t && process.env.WHB_ALLOW_REWRITE !== '1') { console.error(`WHB_FROZEN ${f}`); stale++; continue; }
            writeFileSync(here(f), t);
        } else if (cur !== t) { console.error(`WHB_UNITS_STALE ${f}`); stale++; }
        const p = JSON.parse(t); console.log(`${f} ${mode === '--write' ? 'written' : 'checked'}: ${p.counts.units} units, ${p.counts.witnesses} witnesses, ${p.counts.notAuthored} not authored`);
    }
    if (stale) process.exit(1);
}
