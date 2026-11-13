// SUCCESSOR of the frozen packet ../chinhtinh-d1-ready/ (its bytes are frozen in scripts/research/frozen-research-manifest.json and are
// not rewritten). Same grid, same cells, same candidate, re-run against the production D-1 hook after the D-1 palace gate (PR #560).
// Research-only witnesses for the D-1-ready candidate in candidate-units.json (NOT registered, NOT reviewed, NOT served).
// For each candidate: real charts from the frozen 1152-chart grid where the host is the only major star of the function palace,
// evaluated with the inactive D-1 contract hook (createD1Hook) in two states:
//   today      committed profiles and bindings (J2 binding adopted:false)  -> the grade leaf must be UNRESOLVED (BINDING_NOT_ADOPTED);
//   simulated  SYNTHETIC in-memory D1-B (W2 approved incl. INF-W2-FOLD-01, J2 binding adopted) -> MATCH => APPLIES, NO_MATCH => DOES_NOT_APPLY.
// 2026-11-13 (D-1 palace gate, PR #560): the committed D-1 record is Menh-scoped (scope.leftUnresolved "DK.D1 extension to P2 palace
// units") and createD1Hook now refuses every non-menh leaf with PALACE_BRIGHTNESS_NOT_DECIDED. The candidate is a No Boc palace unit, so
// BOTH states are UNRESOLVED (PALACE_BRIGHTNESS_NOT_DECIDED) under the production hook; the earlier simulated DOES_NOT_APPLY / APPLIES
// witnesses are superseded. No bypass is used: this script only records what the production hook answers.
// Usage: node candidate-witnesses.mjs [--write|--check]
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

const committed = loadSourceProfiles();
const synth = structuredClone(committed['w2-iztro-juan2']);
synth.approval = { status: 'approved', ref: 'synthetic-research', decisionRef: 'Q-BR-99', reviewers: ['synthetic-a', 'synthetic-b'], version: synth.version, contentSha256: profileContentSha256(synth), covers: ['INF-W2-FOLD-01'] };
const today = createD1Hook({ profiles: committed, bindings: PROPOSED_CLAUSE_BINDINGS });
const simulated = createD1Hook({ profiles: { [synth.profileId]: synth }, bindings: [{ ...PROPOSED_CLAUSE_BINDINGS[0], adopted: true }, ...PROPOSED_CLAUSE_BINDINGS.slice(1)] });

const candidates = JSON.parse(readFileSync(path.join(here, '../chinhtinh-d1-ready/candidate-units.json'), 'utf8')).candidates;
const leafOf = (tree) => (tree.op === 'brightness' ? tree : (tree.items ?? []).map(leafOf).find(Boolean) ?? null);
const GATE = 'PALACE_BRIGHTNESS_NOT_DECIDED';
const witnesses = [];
for (const c of candidates) {
    const leaf = leafOf(c.condition);
    assert.notEqual(leaf.target, 'menh', `${c.unitId}: the candidate is a palace unit`);
    let first = null, solo = 0;
    for (const input of inputs) {
        const l = solarToLunar(input.day, input.month, input.year);
        const t = calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth);
        const n = normalizeChart({ tuviInfo: t, lunarInfo: l, input: {} });
        const normalized = n.chart ?? n;
        const pal = normalized.palaces.find((p) => p.functionId === c.anchors.functionPalaceId);
        const majors = pal.stars.filter((s) => s.list === 'major').map((s) => s.starId);
        if (majors.length !== 1 || majors[0] !== c.anchors.hostStarId) continue;
        const env = { normalized };
        const a = today(leaf, 'condition', '/condition', env);
        const b = simulated(leaf, 'condition', '/condition', env);
        // The production gate answers every solo chart the same way in both states: the leaf is never decided.
        for (const r of [a, b]) { assert.equal(r.status, 'UNRESOLVED'); assert.deepEqual(r.detail.reasons, [GATE]); }
        solo++;
        first ??= { unitId: c.unitId, input, branchId: pal.branchId, majors,
            today: { leaf: a.status, reasons: a.detail.reasons, unit: 'UNRESOLVED' },
            simulatedD1B: { leaf: b.status, reasons: b.detail.reasons, unit: 'UNRESOLVED' } };
    }
    assert.ok(first, `${c.unitId}: a solo-host chart must exist on the frozen grid`);
    witnesses.push({ ...first, soloHostCharts: solo,
        note: 'D-1 palace gate: every solo-host chart is UNRESOLVED (PALACE_BRIGHTNESS_NOT_DECIDED) today and under synthetic D1-B; the earlier DOES_NOT_APPLY / APPLIES witnesses are superseded.' });
}
const out = { schema: 'b3.chinhtinh-d1-ready-witnesses/1', status: 'RESEARCH_ONLY_NOT_REGISTERED_NOT_ADOPTED', gridSha256: sha(JSON.stringify(inputs)), witnesses };
const enc = `${JSON.stringify(out, null, 1)}\n`;
const file = path.join(here, 'witnesses.generated.json');
if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), enc, 'witnesses.generated.json is stale');
else if (process.argv.includes('--write')) writeFileSync(file, enc);
console.log(JSON.stringify({ witnesses: witnesses.length, sha256: sha(enc) }));
