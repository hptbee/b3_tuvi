// Builds tai-bach-units.json from units.src.mjs, witness-inputs.json and the pinned J2 text.
//   node build-units.mjs --check   verify the committed tai-bach-units.json is exactly what the build produces
//   node build-units.mjs --write   regenerate it
// Every unit's J2 line is re-read here: its LF line hash is computed from the pinned file, the clause must occur exactly once in
// its line, and the file hash must equal the pin. Nothing is typed twice.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { UNITS, NOT_AUTHORED, SOURCE_PATH, SOURCE_FILE_SHA256, PALACE } from './units.src.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('tai-bach-units.json');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
export function loadSource() {
    const text = readFileSync(ROOT + SOURCE_PATH, 'utf8').replaceAll('\r\n', '\n');
    if (sha(text) !== SOURCE_FILE_SHA256) throw Error('SOURCE_FILE_HASH_MISMATCH');
    return text.split('\n');
}
const node = (path, op) => ({ side: 'condition', path, op, origin: 'SOURCE_STATED', conventions: [] });
export function build() {
    const lines = loadSource(), inputs = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    for (const n of NOT_AUTHORED) if (n.clause && lines[n.line - 1].split(n.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${n.clause}`);
    const units = UNITS.map(u => {
        const line = lines[u.line - 1];
        if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
        const witnesses = inputs.cases.filter(c => c.unitId === u.id).map(c => ({ id: c.role, kind: 'ENGINE_CAST', role: c.role, cast: c.input, facts: c.facts, expected: c.expected, why: c.why }));
        return {
            unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace: PALACE, supporting: false, kind: 'CO_HOST_VARIANT',
            locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
            clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
            condition: { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: u.host }, { op: 'same_palace', target: PALACE, starIds: [u.host, u.cohost] }] },
            exclusion: null, conventions: [], alternatives: [], notComputable: [],
            nodes: [node('$', 'and'), node('$.items[0]', 'star_present'), node('$.items[1]', 'same_palace')],
            cohostStarId: u.cohost, engineObservedBranchIds: u.branches,
            notes: u.notes, witnesses, encodeStatus: 'READY', blockers: [],
        };
    });
    return {
        schema: 'b3.p2-tai-bach-units/1',
        about: 'Tài Bạch (財帛宮) batch 1: own-entry same-palace co-host clauses of Juan 2 (J2:635, J2:643). AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. Frozen Ref001 packets are unchanged.',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, witnessInputs: 'witness-inputs.json' },
        counts: { units: units.length, witnesses: units.reduce((n, u) => n + u.witnesses.length, 0), notAuthored: NOT_AUTHORED.length },
        units, notAuthored: NOT_AUTHORED,
    };
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('TAI_BACH_UNITS_STALE'); process.exit(1); }
    console.log(`tai-bach-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
