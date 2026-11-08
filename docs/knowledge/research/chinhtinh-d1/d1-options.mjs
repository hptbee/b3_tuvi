// Research-only repro for the chinhtinh D-1 owner-decision package. Reads committed profiles and a campaign matrix.
// Every approval/adoption below is a SYNTHETIC in-memory copy used only to ask "what would this option decide?".
// Nothing is approved, adopted, bound, written to the repo or served.
// Usage: node d1-options.mjs <palace-matrix.json> [--write <out.json>]
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const imp = (p) => import(pathToFileURL(path.join(repo, p)).href);
const { loadSourceProfiles, evaluateSourceBoundCondition } = await imp('backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js');
const { profileContentSha256 } = await imp('backend/src/knowledge/semantics/brightnessProfiles.js');
const { PROPOSED_CLAUSE_BINDINGS } = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
const { BR_CONTEST } = await imp('backend/src/knowledge/semantics/domainContracts/contracts.js');

const load = (n) => JSON.parse(readFileSync(path.join(repo, 'backend/src/data/brightness-profiles', `${n}.v1.json`), 'utf8'));
const RT = load('rt-engine-convention');
const WQC = load('wqc-qing-ws2');
const W2P = loadSourceProfiles()['w2-iztro-juan2'];
const BR = { 'Tý': 1, 'Sửu': 2, 'Dần': 3, 'Mão': 4, 'Thìn': 5, 'Tỵ': 6, 'Ngọ': 7, 'Mùi': 8, 'Thân': 9, 'Dậu': 10, 'Tuất': 11, 'Hợi': 12 };
const ALL = Object.values(BR);

// SYNTHETIC approved W2 copy and adopted J2 binding (fold covered or not). The committed binding stays adopted:false.
function w2Opts(fold) {
    const c = structuredClone(W2P);
    c.approval = { status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'],
        version: c.version, contentSha256: profileContentSha256(c), covers: fold ? ['INF-W2-FOLD-01'] : [] };
    return { profiles: { [c.profileId]: c }, bindings: [{ ...PROPOSED_CLAUSE_BINDINGS[0], adopted: true }] };
}
const contested = (s, b) => BR_CONTEST.some((x) => x.star === s && x.branch === b);
const w2 = (opts) => (star, b, w) => (contested(star, b) ? 'CONTESTED'
    : evaluateSourceBoundCondition({ clauseSource: 'J2', starId: star, branch: b, condition: { form: 'WORDS', words: [w] } }, opts).result);

// Universal-table options. A word with no seat in the star's own row is UNRESOLVED (same rule as the source-bound evaluator).
const RT_MAP = { '廟': 'M', '旺': 'V', '得地': 'Đ', '陷': 'H' };
const WQC_MAP = { '廟': '廟', '旺': '旺', '得地': '得地', '陷': '落陷', '不得地': '不得地' };
const table = (p, map) => (star, b, w) => {
    const row = p.cells[star];
    const cell = row?.[String(b)];
    if (!cell || cell.status === 'UNRESOLVED' || cell.status === 'INFERRED') return 'UNRESOLVED';
    const m = map[w];
    if (!m || !Object.values(row).some((c) => c.grade === m)) return 'UNRESOLVED';
    return cell.grade === m ? 'MATCH' : 'NO_MATCH';
};
const OPTIONS = {
    W2_FOLD: w2(w2Opts(true)),
    W2_RAW: w2(w2Opts(false)),
    T1: table(RT, RT_MAP),
    WQC: table(WQC, WQC_MAP),
};
OPTIONS.AGREE = (s, b, w) => {
    const r = ['W2_FOLD', 'T1', 'WQC'].map((k) => OPTIONS[k](s, b, w));
    return r.every((x) => x === r[0]) ? r[0] : 'UNRESOLVED';
};
const DET = (x) => x === 'MATCH' || x === 'NO_MATCH';

// Grade words in a clause, longest match first (廟旺 -> 廟 + 旺).
const TOK = [['不得地', ['不得地']], ['入廟', ['廟']], ['廟旺', ['廟', '旺']], ['旺宮', ['旺']], ['陷宮', ['陷']], ['陷地', ['陷']],
    ['得地', ['得地']], ['廟', ['廟']], ['旺', ['旺']], ['陷', ['陷']]];
export function gradeWords(text) {
    const out = new Set();
    let t = text;
    for (const [k, ws] of TOK) if (t.includes(k)) { ws.forEach((w) => out.add(w)); t = t.split(k).join('□'); }
    return [...out];
}
export function seatsOf(config) {
    const m = /\(([^)]*)\)/.exec(config ?? '');
    const bs = m ? m[1].split('/').map((x) => BR[x.trim()]).filter(Boolean) : [];
    return bs.length ? bs : ALL;
}

const matrixPath = process.argv[2];
if (!matrixPath) { console.error('usage: node d1-options.mjs <palace-matrix.json> [--write out.json]'); process.exit(2); }
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const rows = [];
for (const [palace, v] of Object.entries(matrix.palaces)) for (const u of v.units) {
    const b = u.blockingDecisions ?? [];
    if (!b.includes('D-1')) continue;
    const quoted = u.blockers.filter((x) => x.code === 'D-1').map((x) => /「([^」]+)」/.exec(x.detail)?.[1]).filter(Boolean);
    const text = quoted.length ? quoted.join('|') : u.verbatim;
    const words = gradeWords(text);
    const seats = seatsOf(u.config);
    const per = {};
    for (const [name, f] of Object.entries(OPTIONS)) {
        const det = words.length ? seats.filter((s) => words.every((w) => DET(f(u.host, s, w)))) : [];
        per[name] = det.length;
    }
    rows.push({ palace, host: u.host, cohost: u.cohost, j2Line: u.j2Line, gradeText: text, words, seats, d1Only: b.every((x) => x === 'D-1'),
        otherBlockers: b.filter((x) => x !== 'D-1'), determinateSeats: per });
}
const summary = {};
for (const name of Object.keys(OPTIONS)) {
    const s = { fullyDeterminate: 0, partially: 0, none: 0, fullyDeterminateAndD1Only: 0, seatsDeterminate: 0, seats: 0 };
    for (const r of rows) {
        const d = r.determinateSeats[name];
        s.seats += r.seats.length; s.seatsDeterminate += d;
        if (d === r.seats.length) { s.fullyDeterminate++; if (r.d1Only) s.fullyDeterminateAndD1Only++; } else if (d) s.partially++; else s.none++;
    }
    summary[name] = s;
}

// Cross-table contradictions per cell, by polarity class (F favourable, N neutral, A adverse).
const F = new Set(['M', 'V', 'Đ', '廟', '旺', '得地', '入廟', '旺地', '旺宮']);
const A = new Set(['H', '陷', '陷地', '落陷', '不得地']);
const pol = (g) => (g == null ? null : F.has(g) ? 'F' : A.has(g) ? 'A' : 'N');
const contradictions = [];
for (const star of Object.keys(RT.cells)) for (const b of ALL) {
    const c = { T1: RT.cells[star][b].grade, W2: W2P.cells[star]?.[b]?.grade ?? null, W2status: W2P.cells[star]?.[b]?.status ?? null,
        W2overlay: W2P.cells[star]?.[b]?.overlay ?? null, WQC: WQC.cells[star]?.[b]?.grade ?? null, WQCstatus: WQC.cells[star]?.[b]?.status ?? null };
    const ps = [pol(c.T1), pol(c.W2), pol(c.WQC)].filter(Boolean);
    const kind = ps.includes('F') && ps.includes('A') ? 'HARD' : new Set(ps).size > 1 ? 'SOFT' : null;
    if (kind) contradictions.push({ star, branch: b, kind, ...c });
}
const out = {
    schema: 'b3.chinhtinh-d1-options/1', status: 'RESEARCH_ONLY_AWAITING_OWNER', matrix: path.basename(matrixPath), matrixBase: matrix.base ?? null,
    unitsWithD1: rows.length, d1OnlyUnits: rows.filter((r) => r.d1Only).length, summary,
    contradictionCounts: { HARD: contradictions.filter((c) => c.kind === 'HARD').length, SOFT: contradictions.filter((c) => c.kind === 'SOFT').length },
    contradictions, rows,
};
const wi = process.argv.indexOf('--write');
if (wi > 0) writeFileSync(process.argv[wi + 1], `${JSON.stringify(out, null, 1)}\n`);
console.log(JSON.stringify({ unitsWithD1: out.unitsWithD1, d1OnlyUnits: out.d1OnlyUnits, summary, contradictionCounts: out.contradictionCounts }, null, 1));
