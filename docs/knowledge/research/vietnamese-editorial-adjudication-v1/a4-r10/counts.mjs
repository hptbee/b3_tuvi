#!/usr/bin/env node
// Read-only self-check for a4-r10/. Recomputes IMPACT.json counts from the frozen audit
// and Track A matrix. Drift guard: strict while the recorded LF sha256 of each input matches,
// otherwise warn and exit 0. Writes nothing.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const research = join(here, '..', '..');
const repo = join(research, '..', '..', '..');
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const sha = (p) => createHash('sha256').update(lf(p), 'utf8').digest('hex');

const inputs = [
  [join(research, 'knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json'), '538df7abb4058f441efb2058f3d5a0c679c3c96fc2fb2291720babc7b827319c'],
  [join(research, 'knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json'), 'ab09e187796990ca0c5c3a12ab51ac1cfdd0aa20361dbea41bd76638188f1bee'],
  [join(repo, 'backend/src/data/meanings/legacy-stars.v1.json'), '2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be'],
];
for (const [p, want] of inputs) {
  let got = null;
  try { got = sha(p); } catch { /* missing */ }
  if (got !== want) {
    console.warn(`a4-r10 counts: SKIPPED (input drift or missing: ${p}); exit 0`);
    process.exit(0);
  }
}

const problems = [];
const eq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${label}: recomputed ${JSON.stringify(got)}, file says ${JSON.stringify(want)}`);
};

const impact = JSON.parse(lf(join(here, 'IMPACT.json')));
const audit = JSON.parse(lf(inputs[0][0]));
const matrix = JSON.parse(lf(inputs[1][0]));
const cur = audit.stars.flatMap((s) => s.statements).filter((x) => x.storeStatus === 'PRESENT');
const lineOf = (x) => Number(x.currentLocation.path.split(':').pop());
const isPalace = (x) => x.currentLocation.jsonKey.includes('palaceMeanings');
const flatLines = new Set(matrix.cells.filter((c) => c.legacyComparison.result === 'LEGACY_FLATTENS_CONDITIONS').map((c) => c.legacyComparison.line));
const judged = new Set(matrix.cells.filter((c) => c.legacyComparison.result !== 'LEGACY_DEFAULT_ONLY').map((c) => c.legacyComparison.line));
const ss = cur.filter((x) => x.classification === 'SOURCE_SUPPORTED');

eq('statements', cur.length, impact.baseline.statements);
eq('sourceSupported', ss.length, impact.baseline.sourceSupported);
const inFlat = cur.filter((x) => isPalace(x) && flatLines.has(lineOf(x)));
eq('allAFlagged.entries', flatLines.size, impact.scopes.allAFlagged.entries);
eq('allAFlagged.statements', inFlat.length, impact.scopes.allAFlagged.statements);
const ssFlat = inFlat.filter((x) => x.classification === 'SOURCE_SUPPORTED');
eq('allAFlagged.sourceSupported', ssFlat.length, impact.scopes.allAFlagged.sourceSupported);
const ssR10 = ssFlat.filter((x) => [68, 91].includes(lineOf(x)));
eq('recordedR10.sourceSupported', ssR10.length, impact.scopes.recordedR10.sourceSupported);
eq('recordedR10.statements', inFlat.filter((x) => [68, 91].includes(lineOf(x))).length, impact.scopes.recordedR10.statements);

const pop = { flagged: 0, judgedNotFlagged: 0, noAResult: 0, notPalace: 0 };
for (const x of ss) {
  if (!isPalace(x)) pop.notPalace++;
  else if (flatLines.has(lineOf(x))) pop.flagged++;
  else if (judged.has(lineOf(x))) pop.judgedNotFlagged++;
  else pop.noAResult++;
}
const sp = impact.ssPopulation;
eq('ssPopulation.inAFlaggedEntries', pop.flagged, sp.inAFlaggedEntries);
eq('ssPopulation.judgedNotFlagged', pop.judgedNotFlagged, sp.palaceEntryJudgedByAButNotFlagged);
eq('ssPopulation.noAResult', pop.noAResult, sp.palaceEntryWithNoAResult);
eq('ssPopulation.notPalace', pop.notPalace, sp.notPalaceEntry);
eq('ssPopulation.sum', pop.flagged + pop.judgedNotFlagged + pop.noAResult + pop.notPalace, sp.total);
eq('unreadSS', pop.noAResult + pop.notPalace, impact.totalsIfApplied.A_allFlagged.incompleteBecauseUnreadSS);
eq('A_allFlagged.ssAfter', ss.length - ssFlat.length, impact.totalsIfApplied.A_allFlagged.ssAfter);
eq('A_recordedScope.ssAfter', ss.length - ssR10.length, impact.totalsIfApplied.A_recordedScope.ssAfter);
for (const r of impact.statements) {
  const x = cur.find((y) => y.statementId === r.statementId);
  eq(`${r.statementId} class`, x && x.classification, r.currentClass);
  eq(`${r.statementId} line`, x && lineOf(x), r.storeLine);
}
eq('impact statement rows', impact.statements.length, inFlat.length);

// Decision files: no state outside the contract vocabulary, no runtime change claimed.
const dec = JSON.parse(lf(join(here, 'DECISIONS.json')));
const vocab = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
for (const r of dec.records) {
  for (const s of r.states) if (!vocab.includes(s)) problems.push(`${r.id}: state ${s} outside vocabulary`);
  if (r.humanGateUnchanged !== true) problems.push(`${r.id}: humanGateUnchanged`);
  if (!/^NONE/.test(r.runtimeImpact)) problems.push(`${r.id}: runtimeImpact must start with NONE`);
}
for (const d of dec.dispositions) if (d.humanGateUnchanged !== true) problems.push(`${d.id}: humanGateUnchanged`);

for (const f of readdirSync(here)) {
  const raw = readFileSync(join(here, f), 'utf8');
  if (raw.includes('\r')) problems.push(`${f}: CR found`);
  if (!raw.endsWith('\n')) problems.push(`${f}: no trailing newline`);
  if (/^validate.*\.mjs$|\.test\.mjs$/.test(f)) problems.push(`${f}: forbidden file name`);
}

if (problems.length) {
  console.error('a4-r10 counts: FAIL\n' + problems.join('\n'));
  process.exit(1);
}
console.log(`a4-r10 counts: OK (SS ${ss.length}: ${pop.flagged} in A-flagged entries, ${pop.judgedNotFlagged} judged not flagged, ${pop.noAResult} palace no A result, ${pop.notPalace} non-palace; R10 scope ${ssR10.length} SS)`);
