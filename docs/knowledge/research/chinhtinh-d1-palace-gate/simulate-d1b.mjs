// SUCCESSOR of the frozen packet ../chinhtinh-d1-ready/ (its bytes are frozen in scripts/research/frozen-research-manifest.json and are
// not rewritten). Same grid, same cells, same candidate, re-run against the production D-1 hook after the D-1 palace gate (PR #560).
// Research-only: simulate owner option D1-B (J2 clauses graded by J2's own table W2, fold INF-W2-FOLD-01 covered, BR-BIND/1,
// BR-CONTEST/1, BR-ATTRIBUTION/1) on every D-1-only cell of chinhtinh-remaining-cells, over the frozen 1152-chart grid, using the
// existing inactive D-1 contract hook (createD1Hook). The approval and adoption below are SYNTHETIC in-memory copies; nothing is
// adopted, pinned, written to the runtime or served. The committed state is evaluated too and must never decide.
// 2026-11-13 (D-1 palace gate, PR #560): createD1Hook now decides only Menh-targeted leaves (the committed D-1 record leaves "DK.D1
// extension to P2 palace units" UNRESOLVED). Every palace row is therefore UNRESOLVED (PALACE_BRIGHTNESS_NOT_DECIDED; Thai Duong:
// DN_GRADE_OPEN) in all three states; the earlier per-palace tallies are superseded. No bypass: this is what the production hook answers.
// Usage: node simulate-d1b.mjs [--write|--check]
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const imp = (p) => import(pathToFileURL(path.join(repo, p)).href);
const { solarToLunar } = await imp('backend/src/engine/lunar.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { loadSourceProfiles } = await imp('backend/src/knowledge/semantics/sourceBrightness/sourceBrightness.js');
const { profileContentSha256 } = await imp('backend/src/knowledge/semantics/brightnessProfiles.js');
const { PROPOSED_CLAUSE_BINDINGS } = await imp('backend/src/knowledge/semantics/sourceBrightness/bindings.js');
const { createD1Hook } = await imp('backend/src/knowledge/semantics/domainContracts/d1Brightness.js');

const sha = (x) => createHash('sha256').update(x).digest('hex');
const inputs = [];
for (let year = 1984; year <= 1995; year++) for (let month = 1; month <= 12; month++) for (const hour of [0, 6, 12, 18]) for (const gender of [-1, 1]) inputs.push({ day: 15, month, year, hour, gender });
assert.equal(sha(JSON.stringify(inputs)), '832ede7ac4ad680293365b09c2f4f2861a042802d6014d0eb2ad429bdbfdb630');
const charts = inputs.map((input) => {
    const l = solarToLunar(input.day, input.month, input.year);
    const hb = hourBranchIndex(input.hour);
    const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hb, input.gender, l.isLeapMonth);
    const c = normalizeChart({ tuviInfo: t, lunarInfo: l, input: {} });
    assert.equal(c.ok, true);
    const normalized = c.chart ?? c;
    return { input, normalized, hourBranch: normalized.hourBranch ?? null };
});

// Grade words -> single WAVE1 letters (廟 M, 旺 V, 陷 H). Longest token first.
const TOK = [['入廟', ['M']], ['廟旺', ['M', 'V']], ['廟地', ['M']], ['陷宮', ['H']], ['陷地', ['H']], ['陷空', ['H']], ['廟', ['M']], ['旺', ['V']], ['陷', ['H']]];
export const letters = (text) => { const out = new Set(); let t = text; for (const [k, ls] of TOK) if (t.includes(k)) { ls.forEach((x) => out.add(x)); t = t.split(k).join('□'); } return [...out]; };
// Non-grade operands that D-1 alone does not settle (checked against the verbatim clause; reviewed by hand in README.md).
const LEXICAL = [['沖合', 'GEOMETRY_沖合: opposition/trine operand outside D-1'], ['生人', 'BIRTH_STEM qualifier (computable; recorded)'], ['忌', 'D-3: 忌 = Hóa Kỵ is not adopted'], ['陷空', 'IDENTITY_空: the 空 operand is undefined'], ['午宮', 'BRANCH_QUALIFIER: 午宮陷 names a seat by branch; W2 grade at 午 must agree']];

const committedProfiles = loadSourceProfiles();
const synth = structuredClone(committedProfiles['w2-iztro-juan2']);
synth.approval = { status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'], version: synth.version, contentSha256: profileContentSha256(synth), covers: ['INF-W2-FOLD-01'] };
const adopted = [{ ...PROPOSED_CLAUSE_BINDINGS[0], adopted: true }, ...PROPOSED_CLAUSE_BINDINGS.slice(1)];
const hooks = {
    today: createD1Hook({ profiles: committedProfiles, bindings: PROPOSED_CLAUSE_BINDINGS }),
    d1b: createD1Hook({ profiles: { [synth.profileId]: synth }, bindings: adopted }),
    d1bPlusDnCombined: createD1Hook({ profiles: { [synth.profileId]: synth }, bindings: adopted, dnCombined: true }),
};

const J2_PATH = 'docs/knowledge/research/juan2-palace/foundational-single-star-packet/derived-juan2.txt';
const J2_TEXT = readFileSync(path.join(repo, J2_PATH), 'utf8').replaceAll('\r\n', '\n');
assert.equal(sha(J2_TEXT), 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7');
const J2 = J2_TEXT.split('\n');
const cells = JSON.parse(readFileSync(path.join(repo, 'docs/knowledge/research/chinhtinh-remaining-cells/remaining-cells.json'), 'utf8')).cells
    .filter((c) => c.outcome === 'BLOCKED' && c.blockers.length && c.blockers.every((b) => b.type === 'D-1'));
const rows = [];
for (const c of cells) {
    const [target, star] = c.cell.split(':');
    // Grade words of the WHOLE J2 entry line (an entry-level clause cannot be dropped), not only the recorded blocker fragment.
    const text = J2[c.blockers[0].j2Line - 1];
    assert.ok(c.blockers.every((b) => b.verbatim.split('…').every((part) => text.includes(part))), `verbatim not on J2:${c.blockers[0].j2Line}`);
    const ls = letters(text);
    const otherOperands = LEXICAL.filter(([k]) => text.includes(k)).map(([, v]) => v);
    const tally = {}; const byBranch = {}; const witnesses = {}; let hostCharts = 0;
    for (const ch of charts) {
        const pal = ch.normalized.palaces.find((p) => p.functionId === target);
        if (!pal.stars.some((s) => s.starId === star)) continue;
        hostCharts++;
        for (const L of ls) for (const [mode, h] of Object.entries(hooks)) {
            const r = h({ op: 'brightness', target, star, grades: [L] }, 'condition', '/condition', { normalized: ch.normalized, chartRef: { hourBranch: ch.hourBranch } });
            const k = `${mode}:${L}:${r.status}${r.status === 'MATCH' || r.status === 'NO_MATCH' ? '' : `(${r.detail.reasons.join(',')})`}`;
            tally[k] = (tally[k] ?? 0) + 1;
            if (mode === 'today') assert.equal(r.status, 'UNRESOLVED', `committed state decided ${c.cell}`);
            if (mode === 'd1b') {
                (byBranch[pal.branchId] ??= {})[L] = r.status === 'MATCH' || r.status === 'NO_MATCH' ? r.status : `${r.status}(${r.detail.reasons.join(',')})`;
                witnesses[`${L}:${r.status}`] ??= { input: ch.input, branchId: pal.branchId };
            }
        }
    }
    const d1bKeys = Object.keys(tally).filter((k) => k.startsWith('d1b:'));
    const decided = ls.length > 0 && d1bKeys.length > 0 && d1bKeys.every((k) => /:(MATCH|NO_MATCH)$/.test(k));
    rows.push({ cell: c.cell, j2Line: c.blockers[0].j2Line, recordedVerbatim: c.blockers.map((b) => b.verbatim), j2EntryLine: text, letters: ls, hostCharts, tally, byBranch, witnesses, otherOperands,
        gradeDecidedEverywhereUnderD1B: decided, sourceReadyUnderD1B: decided && otherOperands.length === 0 });
}
const out = {
    schema: 'b3.chinhtinh-d1-ready-simulation/1', status: 'RESEARCH_ONLY_SIMULATED_NOT_ADOPTED', gridSha256: sha(JSON.stringify(inputs)), charts: charts.length,
    option: 'D1-B (W2 + INF-W2-FOLD-01 covered, BR-BIND/1, BR-CONTEST/1, BR-ATTRIBUTION/1). d1bPlusDnCombined (DN-COMBINED, Thai Duong) is shown for information only; it is not part of D1-B.',
    pass: rows.filter((r) => r.sourceReadyUnderD1B).map((r) => r.cell), fail: rows.filter((r) => !r.sourceReadyUnderD1B).map((r) => r.cell), rows,
};
const enc = `${JSON.stringify(out, null, 1)}\n`;
const file = path.join(here, 'simulation.generated.json');
if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), enc, 'simulation.generated.json is stale');
else if (process.argv.includes('--write')) writeFileSync(file, enc);
console.log(JSON.stringify({ pass: out.pass.length, fail: out.fail.length, sha256: sha(enc) }));
