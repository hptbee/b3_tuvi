// Builds quan-loc-units.json from units.src.mjs, witness-inputs.json and the pinned J2 text.
//   node build-units.mjs --check   verify the committed quan-loc-units.json is exactly what the build produces
//   node build-units.mjs --write   regenerate it
// Every unit's J2 line is re-read here: its LF line hash is computed from the pinned file, the clause must occur exactly once
// in the line, and the file hash must equal the pin. Nothing is typed twice.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { UNITS, NOT_AUTHORED, SOURCE_PATH, SOURCE_FILE_SHA256, PALACE } from './units.src.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('quan-loc-units.json');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const BRANCH = ['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const NAME = { that_sat: 'Thất Sát', vu_khuc: 'Vũ Khúc', liem_trinh: 'Liêm Trinh', tham_lang: 'Tham Lang', thai_am: 'Thái Âm', thien_dong: 'Thiên Đồng',
    thai_duong: 'Thái Dương', tu_vi: 'Tử Vi', thien_phu: 'Thiên Phủ', thien_co: 'Thiên Cơ', thien_luong: 'Thiên Lương' };

export function loadSource() {
    const text = readFileSync(ROOT + SOURCE_PATH, 'utf8').replaceAll('\r\n', '\n');
    if (sha(text) !== SOURCE_FILE_SHA256) throw Error('SOURCE_FILE_HASH_MISMATCH');
    return text.split('\n');
}
const star = (starId) => ({ op: 'star_present', target: PALACE, starId });
const pair = (starIds) => ({ op: 'same_palace', target: PALACE, starIds });
const node = (path, op) => ({ side: 'condition', path, op, origin: 'SOURCE_STATED', conventions: [] });

const why = (role, u, w) => {
    const h = NAME[u.host], c = NAME[u.cohost], b = BRANCH[w.facts.branchId];
    switch (role) {
        case 'positive_a': case 'positive_b': return `${h} and ${c} share Quan Lộc at ${b}: the clause holds.`;
        case 'negative_host_only': return `${h} is in Quan Lộc at ${b} and ${c} is in neither Quan Lộc nor the opposite palace: no co-host, the clause does not apply.`;
        case 'negative_cohost_opposite': return `${h} is in Quan Lộc at ${b} and ${c} is only in the opposite palace (Thiên Di): not the same palace, the clause does not apply.`;
        case 'negative_host_absent': return `${c} is in Quan Lộc at ${b} but ${h} is not: the host star of this unit is absent, the clause does not apply.`;
        default: throw Error('ROLE');
    }
};
export function build() {
    const lines = loadSource(), inputs = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    const units = UNITS.map(u => {
        const line = lines[u.line - 1];
        if (!line || line.split(u.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${u.id}`);
        const cases = inputs.cases.filter(c => c.unitId === u.id);
        const witnesses = cases.map(c => {
            if (c.status) throw Error(`WITNESS_MISSING:${c.id}`);
            const role = c.role;
            const base = { id: role, kind: 'ENGINE_CAST', role, evidenceClass: c.evidenceClass, cast: c.input };
            if (role === 'uncertain') return { ...base, expected: 'NOT_EVALUABLE', why: 'Calendar-uncertain input (lunar boundary): the evaluator must report NOT_EVALUABLE, never a result.' };
            return { ...base, facts: c.facts, expected: c.expected, why: why(role, u, c) };
        });
        return {
            unitId: u.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: u.host, palace: PALACE, supporting: false, kind: 'CO_HOST_VARIANT',
            locator: { source: 'J2', path: SOURCE_PATH, line: u.line, lfLineSha256: sha(line) },
            clause: u.clause, gloss: u.gloss, valence: u.valence, domains: u.domains, timing: 'NATAL',
            condition: { op: 'and', items: [star(u.host), pair([u.host, u.cohost])] }, exclusion: null,
            conventions: [], alternatives: [], notComputable: [],
            nodes: [node('$', 'and'), node('$.items[0]', 'star_present'), node('$.items[1]', 'same_palace')],
            cohostStarId: u.cohost, engineObservedQuanLocBranchIds: u.branches,
            notes: u.notes, witnesses, encodeStatus: 'READY', blockers: [],
        };
    });
    return {
        schema: 'b3.p2-quan-loc-units/1',
        about: 'Quan Lộc (官祿宮) batch 1: convention-free same-palace co-host clauses of Juan 2 (J2:738-753). AI domain research by Claude (claude-sonnet-5-5); not a human, expert or owner decision; not a release. Frozen Ref001 packets are unchanged.',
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
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('QUAN_LOC_UNITS_STALE'); process.exit(1); }
    console.log(`quan-loc-units.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} units, ${JSON.parse(out).counts.witnesses} witnesses`);
}
