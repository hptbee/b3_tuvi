// Research-only witnesses for the D-1-ready candidate in candidate-units.json (NOT registered, NOT reviewed, NOT served).
// For each candidate: real charts from the frozen 1152-chart grid where the host is the only major star of the function palace,
// evaluated with the inactive D-1 contract hook (createD1Hook) in two states:
//   today      committed profiles and bindings (J2 binding adopted:false)  -> the grade leaf must be UNRESOLVED (BINDING_NOT_ADOPTED);
//   simulated  SYNTHETIC in-memory D1-B (W2 approved incl. INF-W2-FOLD-01, J2 binding adopted) -> MATCH => APPLIES, NO_MATCH => DOES_NOT_APPLY.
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

const candidates = JSON.parse(readFileSync(path.join(here, 'candidate-units.json'), 'utf8')).candidates;
const leafOf = (tree) => (tree.op === 'brightness' ? tree : (tree.items ?? []).map(leafOf).find(Boolean) ?? null);
const witnesses = [];
for (const c of candidates) {
    const leaf = leafOf(c.condition);
    const want = { MATCH: null, NO_MATCH: null };
    for (const input of inputs) {
        if (want.MATCH && want.NO_MATCH) break;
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
        assert.equal(a.status, 'UNRESOLVED');
        assert.deepEqual(a.detail.reasons, ['BINDING_NOT_ADOPTED']);
        if (!(b.status in want) || want[b.status]) continue;
        want[b.status] = { unitId: c.unitId, input, branchId: pal.branchId, majors,
            today: { leaf: a.status, reasons: a.detail.reasons, unit: 'UNRESOLVED' },
            simulatedD1B: { leaf: b.status, evaluatedGrade: b.detail.attribution ?? null, unit: b.status === 'MATCH' ? 'APPLIES' : 'DOES_NOT_APPLY' } };
    }
    assert.ok(want.NO_MATCH, `${c.unitId}: a DOES_NOT_APPLY witness must be reachable on the frozen grid`);
    witnesses.push(want.NO_MATCH, want.MATCH ?? { unitId: c.unitId, simulatedD1B: { leaf: 'MATCH', unit: 'APPLIES' }, unreachableInFrozenGrid: true,
        why: 'Under W2 the host is graded 廟 only in seats it always shares with another major star; a solo-scope unit never APPLIES.' });
}
const out = { schema: 'b3.chinhtinh-d1-ready-witnesses/1', status: 'RESEARCH_ONLY_NOT_REGISTERED_NOT_ADOPTED', gridSha256: sha(JSON.stringify(inputs)), witnesses };
const enc = `${JSON.stringify(out, null, 1)}\n`;
const file = path.join(here, 'witnesses.generated.json');
if (process.argv.includes('--check')) assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), enc, 'witnesses.generated.json is stale');
else if (process.argv.includes('--write')) writeFileSync(file, enc);
console.log(JSON.stringify({ witnesses: witnesses.length, sha256: sha(enc) }));
