// Builds quan-loc-units-r2.json from units.src.mjs, witness-inputs.json, the frozen batch-1 packet and the pinned J2 text.
//   node build-units.mjs --check   verify the committed quan-loc-units-r2.json is exactly what the build produces
//   node build-units.mjs --write   regenerate it
// A successor copies every field of the unit it supersedes from the frozen batch-1 packet (byte source pinned by hash) and
// replaces only the exclusion side, its provenance and the witnesses; the superseded unit's exact digest is recorded.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { reviewedDigest } from '../../../../backend/src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { SUCCESSORS, BLOCKED, CO1_EXCLUSION, CO1_NODES, ARM_LINES, ARM_RULES, SOURCE_PATH, SOURCE_FILE_SHA256, PALACE, BASE_PACKET, BASE_PACKET_SHA256 } from './units.src.mjs';

const here = p => fileURLToPath(new URL(p, import.meta.url));
const ROOT = here('../../../../');
const OUT = here('quan-loc-units-r2.json');
const sha = t => createHash('sha256').update(t, 'utf8').digest('hex');
const lf = p => readFileSync(ROOT + p, 'utf8').replaceAll('\r\n', '\n');
const BRANCH = ['', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const NAME = { that_sat: 'Thất Sát', liem_trinh: 'Liêm Trinh', pha_quan: 'Phá Quân' };
const clone = x => structuredClone(x);
const at = (tree, path) => (path.match(/\.items\[\d+\]/g) ?? []).reduce((n, s) => n.items[Number(s.match(/\d+/)[0])], tree);
const replaceAt = (tree, path, value) => {
    const out = clone(tree), steps = path.match(/\.items\[\d+\]/g) ?? [];
    if (!steps.length) return value;
    const parent = at(out, '$' + steps.slice(0, -1).join('')); parent.items[Number(steps.at(-1).match(/\d+/)[0])] = value; return out;
};

export function loadSource() {
    const text = lf(SOURCE_PATH);
    if (sha(text) !== SOURCE_FILE_SHA256) throw Error('SOURCE_FILE_HASH_MISMATCH');
    return text.split('\n');
}
export function loadBase() {
    const text = lf(BASE_PACKET);
    if (sha(text) !== BASE_PACKET_SHA256) throw Error('BASE_PACKET_HASH_MISMATCH');
    return JSON.parse(text);
}
const why = (role, u, w) => {
    const h = NAME[u.host], c = NAME[u.cohost], b = BRANCH[w.facts.branchId];
    switch (role) {
        case 'positive_a': case 'positive_b': return `${h} and ${c} share Quan Lộc at ${b}; no CO-1 arm can fire (no Hỏa Tinh, Hữu Bật, Kình Dương, Đà La or Linh Tinh in the host; no Văn Khúc / Tả Phù / Hữu Bật with a malefic in the host or the opposite palace): APPLIES, convention-free.`;
        case 'excluded_hoa_tinh': return `${h} and ${c} share Quan Lộc at ${b} with Hỏa Tinh (J2:762, determinate CO-1 arm): EXCLUDED.`;
        case 'excluded_minor_malefic': return `${h} and ${c} share Quan Lộc at ${b} with a minor of J2:756-758 and a malefic (Địa Không / Địa Kiếp) in the host: EXCLUDED.`;
        case 'unresolved_kinh_duong': return `${h} and ${c} share Quan Lộc at ${b} with Kình Dương (J2:760 陷地 brightness leaf, D-1 open): UNRESOLVED.`;
        case 'unresolved_linh_tinh': return `${h} and ${c} share Quan Lộc at ${b} with Linh Tinh (J2:763 陷地 brightness leaf, D-1 open): UNRESOLVED.`;
        case 'unresolved_da_la': return `${h} and ${c} share Quan Lộc at ${b} with Đà La (J2:761 加吉星, undefined set): UNRESOLVED.`;
        case 'unresolved_huu_bat': return `${h} and ${c} share Quan Lộc at ${b} with Hữu Bật and no malefic in the host (J2:758 陷宮 brightness leaf, D-1 open): UNRESOLVED.`;
        case 'under_convention_opposite': return `${h} and ${c} share Quan Lộc at ${b} with a minor of J2:756-758 in the host and a malefic only in the opposite palace: the host gate (B3-ADJ-v1-016) is decisive, APPLIES_UNDER_CONVENTION (never served).`;
        case 'former_positive_b': return `The batch-1 positive_b chart (${b}, Kình Dương and Hỏa Tinh in Quan Lộc), served as plain APPLIES by the held encoding: EXCLUDED under the successor (Hỏa Tinh arm).`;
        case 'negative_host_only': return `${h} is in Quan Lộc at ${b} and ${c} is in neither Quan Lộc nor the opposite palace: no co-host, the clause does not apply.`;
        case 'negative_cohost_opposite': return `${h} is in Quan Lộc at ${b} and ${c} is only in the opposite palace (Thiên Di): not the same palace, the clause does not apply.`;
        case 'negative_host_absent': return `${c} is in Quan Lộc at ${b} but ${h} is not: the host star of this unit is absent, the clause does not apply.`;
        default: throw Error('ROLE');
    }
};
// Conventions per node path, and the recorded alternatives as whole exclusion trees (documentation; the evaluator generates its own).
const conventionRows = () => CO1_NODES.flatMap(n => n.conventions.map(id => ({ id, side: 'exclusion', path: n.path })));
function alternatives() {
    const gate = at(CO1_EXCLUSION, '$.items[1].items[1]');
    const opposite = { op: 'or', items: [clone(gate), { op: 'and', items: [{ op: 'or', items: gate.items.map(x => ({ op: 'opposite', target: PALACE, starIds: [x.starId] })) }, { op: 'unresolved', operand: 'formation' }] }] };
    const drop = i => ({ ...clone(CO1_EXCLUSION), items: CO1_EXCLUSION.items.filter((_, k) => k !== i) });
    return [
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$', exclusion: null },
        { convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[1].items[1]', exclusion: replaceAt(CO1_EXCLUSION, '$.items[1].items[1]', opposite) },
        ...[2, 3, 5].map(i => ({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `$.items[${i}]`, exclusion: drop(i) })),
    ];
}
export function build() {
    const lines = loadSource(), base = loadBase(), inputs = JSON.parse(readFileSync(here('witness-inputs.json'), 'utf8'));
    const exclusionSourceLines = [...new Set(ARM_LINES.flat())].sort((a, b) => a - b).map(line => ({ line, lfLineSha256: sha(lines[line - 1]) }));
    const units = SUCCESSORS.map(s => {
        const found = base.units.filter(u => u.unitId === s.id);
        if (found.length !== 1) throw Error(`SUCCESSOR_BASE_MISSING:${s.id}`);
        const original = found[0], line = lines[original.locator.line - 1];
        if (sha(line) !== original.locator.lfLineSha256 || line.split(original.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${s.id}`);
        if (original.starId !== s.host || original.cohostStarId !== s.cohost || original.exclusion !== null) throw Error(`SUCCESSOR_SCOPE:${s.id}`);
        const witnesses = inputs.cases.filter(c => c.unitId === s.id).map(c => {
            if (c.status) throw Error(`WITNESS_MISSING:${c.id}`);
            const b = { id: c.role, kind: 'ENGINE_CAST', role: c.role, evidenceClass: c.evidenceClass, cast: c.input };
            if (c.role === 'uncertain') return { ...b, expected: 'NOT_EVALUABLE', why: 'Calendar-uncertain input (lunar boundary): the evaluator must report NOT_EVALUABLE, never a result.' };
            return { ...b, facts: c.facts, expected: c.expected, why: why(c.role, s, c) };
        });
        const nodes = [...original.nodes, ...CO1_NODES.map(n => ({ side: 'exclusion', ...n }))];
        return { ...clone(original), exclusion: clone(CO1_EXCLUSION), conventions: conventionRows(), alternatives: alternatives(),
            notComputable: ['SCH.BRIGHTNESS (profile or table not approved: D-1 / D-3)', 'RU.UNDEFINED_SET (吉星 not defined: J2:761)'],
            nodes, exclusionSourceLines, exclusionArms: ARM_LINES.map((l, i) => ({ path: `$.items[${i}]`, lines: l, rule: ARM_RULES[i] })),
            notes: s.notes, witnesses,
            supersedes: { packetRef: BASE_PACKET, packetFileSha256: BASE_PACKET_SHA256, unitId: original.unitId, unitDigest: reviewedDigest(original) } };
    });
    const blocked = BLOCKED.map(b => {
        const line = lines[b.line - 1];
        if (!line || line.split(b.clause).length !== 2) throw Error(`CLAUSE_NOT_UNIQUE_IN_LINE:${b.id}`);
        return { unitId: b.id, source: 'P2_AUTHORED', coverage: 'RESEARCH_ONLY', starId: b.host, palace: PALACE, supporting: false, kind: 'CO_HOST_VARIANT',
            locator: { source: 'J2', path: SOURCE_PATH, line: b.line, lfLineSha256: sha(line) }, clause: b.clause, gloss: b.gloss, valence: b.valence, domains: b.domains, timing: 'NATAL',
            condition: b.condition, exclusion: b.exclusion, conventions: b.conventions, cohostStarId: b.cohost, engineObservedQuanLocBranchIds: b.branches,
            cellDisputes: b.cellDisputes, readings: b.readings, editorialCautions: b.editorialCautions,
            encodeStatus: 'BLOCKED_RESEARCH', status: b.status, blockers: b.blockers, registered: false, releaseCandidate: false };
    });
    return {
        schema: 'b3.p2-quan-loc-r2-units/1',
        about: 'Quan Lộc successor packet r2: a CO-1 successor encoding of P2:that_sat:quan_loc:2 bound to the exact digest of the frozen batch-1 unit it supersedes, and one authored-but-blocked record (P2:pha_quan:quan_loc:3, not registered). AI domain research by Claude (claude-sonnet-5-5); not a human, expert or owner decision; not a release. The frozen batch-1 and Ref001 packets are unchanged.',
        method: 'NONE', releaseAuthority: 'NONE', scope: 'RESEARCH_ONLY',
        inputs: { source: { path: SOURCE_PATH, fileLfSha256: SOURCE_FILE_SHA256 }, basePacket: { path: BASE_PACKET, fileLfSha256: BASE_PACKET_SHA256 }, witnessInputs: 'witness-inputs.json' },
        counts: { units: units.length, witnesses: units.reduce((n, u) => n + u.witnesses.length, 0), blocked: blocked.length },
        units, blocked,
    };
}
const text = () => JSON.stringify(build(), null, 2) + '\n';
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const mode = process.argv[2];
    if (!['--check', '--write'].includes(mode)) { console.error('Use --check or --write'); process.exit(2); }
    const out = text();
    if (mode === '--write') writeFileSync(OUT, out);
    else if (readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') !== out) { console.error('QUAN_LOC_R2_UNITS_STALE'); process.exit(1); }
    console.log(`quan-loc-units-r2.json ${mode === '--write' ? 'written' : 'verified'}: ${JSON.parse(out).counts.units} unit(s), ${JSON.parse(out).counts.witnesses} witnesses, ${JSON.parse(out).counts.blocked} blocked`);
}
