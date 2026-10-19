#!/usr/bin/env node
// Read-only self-check for r10-adjudication/. Recomputes the counts in
// R10_DECISION.json from the frozen Wave 3.1 audit and Track A matrix,
// re-hashes the cited W2/QA lines, and checks that no outcome is selected.
// Exits non-zero on any mismatch. Writes nothing.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const research = join(here, '..', '..');
const readLF = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const json = (p) => JSON.parse(readLF(p));
const problems = [];
const eq = (label, got, want) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  if (g !== w) problems.push(`${label}: recomputed ${g}, packet says ${w}`);
};

const d = json(join(here, 'R10_DECISION.json'));
const audit = json(join(research, 'knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json'));
const matrix = json(join(research, 'knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json'));

// Audit statements (unit: current statement, storeStatus PRESENT).
const all = audit.stars.flatMap((s) => s.statements);
const cur = all.filter((x) => x.storeStatus === 'PRESENT');
const byId = new Map(cur.map((x) => [x.statementId, x]));
const lineOf = (x) => Number(x.currentLocation.path.split(':').pop());
const keys = new Set(cur.map((x) => x.currentLocation.jsonKey));
const palaceKeys = [...keys].filter((k) => k.includes('palaceMeanings'));
const palaceLines = new Map();
for (const x of cur) if (x.currentLocation.jsonKey.includes('palaceMeanings')) palaceLines.set(x.currentLocation.jsonKey, lineOf(x));

const base = d.affected.auditBaseline;
eq('currentStatements', cur.length, base.currentStatements);
eq('removedHistoricalStatements', all.length - cur.length, base.removedHistoricalStatements);
eq('sourceSupportedStatements', cur.filter((x) => x.classification === 'SOURCE_SUPPORTED').length, base.sourceSupportedStatements);
eq('palaceSpecificEntries', palaceKeys.length, base.palaceSpecificEntries);
eq('basicMeaningEntries', [...keys].filter((k) => k.endsWith('.basicMeaning')).length, base.basicMeaningEntries);
eq('ruleEntries', [...keys].filter((k) => k.includes('.rules[')).length, base.ruleEntries);
eq('audit totals.statements', audit.totals.statements, base.currentStatements);

// Recorded R10 scope.
const rs = d.affected.recordedScope;
const disputed = ['TD-08', 'TD-09', 'TA-07', 'TA-08'];
eq('disputedStatementIds', rs.disputedStatementIds, disputed);
eq('disputedStatements', disputed.length, rs.disputedStatements);
for (const id of disputed) {
  const x = byId.get(id);
  if (!x) { problems.push(`missing statement ${id}`); continue; }
  const p = rs.perStatement.find((y) => y.statementId === id);
  eq(`${id} classification`, x.classification, p.classification);
  eq(`${id} apiExposure`, x.apiExposure, p.apiExposure);
  eq(`${id} contentKind`, x.contentKind, p.contentKind);
  eq(`${id} storeLine`, lineOf(x), p.storeLine);
}
const r10Lines = rs.entryRefs.map((e) => e.storeLine);
eq('entries', r10Lines.length, rs.entries);
const inR10Entries = cur.filter((x) => x.currentLocation.jsonKey.includes('palaceMeanings') && r10Lines.includes(lineOf(x)));
eq('statementsInTheseEntries', inR10Entries.length, rs.statementsInTheseEntries);
eq('coLocatedStatementIds', inR10Entries.map((x) => x.statementId).filter((i) => !disputed.includes(i)), rs.coLocatedStatementIds);

// Audit line numbers of cited statements.
const auditText = readLF(join(research, 'knowledge-wave-3-1/source-review/LEGACY_MEANING_AUDIT.json')).split('\n');
const auditLine = (id) => auditText.findIndex((l) => l.includes(`"statementId": "${id}"`)) + 1;
for (const p of [...rs.perStatement, ...rs.coLocated]) eq(`${p.statementId} auditLine`, auditLine(p.statementId), p.auditLine);

// Track A entry-level results and general-rule reach.
const res = {};
for (const c of matrix.cells) res[c.legacyComparison.result] = (res[c.legacyComparison.result] || 0) + 1;
const am = d.affected.aMatrixLegacyResults;
eq('A cells', matrix.cells.length, am.cells);
for (const k of Object.keys(res)) eq(`A ${k}`, res[k], am[k]);

const gr = d.affected.generalRuleReach;
const flat = matrix.cells.filter((c) => c.legacyComparison.result === 'LEGACY_FLATTENS_CONDITIONS');
eq('aFlattenedEntries', flat.length, gr.aFlattenedEntries);
const matrixText = readLF(join(research, 'knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json')).split('\n');
let inFlat = [];
for (const c of flat) {
  const ref = gr.aFlattenedEntryRefs.find((r) => r.cellId === c.cellId);
  if (!ref) { problems.push(`aFlattenedEntryRefs missing ${c.cellId}`); continue; }
  eq(`${c.cellId} storeLine`, c.legacyComparison.line, ref.storeLine);
  const ids = cur.filter((x) => x.currentLocation.jsonKey.includes('palaceMeanings') && lineOf(x) === c.legacyComparison.line).map((x) => x.statementId);
  eq(`${c.cellId} statementIds`, ids, ref.statementIds);
  inFlat = inFlat.concat(ids);
  const cellLine = matrixText.findIndex((l) => l.includes(`"cellId": "${c.cellId}"`)) + 1;
  const resultLine = matrixText.findIndex((l, i) => i >= cellLine && l.includes('"result": "LEGACY_FLATTENS_CONDITIONS"')) + 1;
  eq(`${c.cellId} aMatrixResultLine`, resultLine, ref.aMatrixResultLine);
  const r10Ref = rs.entryRefs.find((r) => r.cellId === c.cellId);
  if (r10Ref) { eq(`${c.cellId} aMatrixCellLine`, cellLine, r10Ref.aMatrixCellLine); eq(`${c.cellId} r10 resultLine`, resultLine, r10Ref.aMatrixResultLine); }
}
eq('statementsInAFlattenedEntries', inFlat.length, gr.statementsInAFlattenedEntries);
const ssFlat = inFlat.filter((i) => byId.get(i).classification === 'SOURCE_SUPPORTED');
eq('sourceSupportedInAFlattenedEntriesIds', ssFlat, gr.sourceSupportedInAFlattenedEntriesIds);
eq('sourceSupportedInAFlattenedEntries', ssFlat.length, gr.sourceSupportedInAFlattenedEntries);
const extra = ssFlat.filter((i) => !disputed.includes(i));
eq('sourceSupportedNotNamedInR10Ids', extra, gr.sourceSupportedNotNamedInR10Ids);
eq('sourceSupportedNotNamedInR10', extra.length, gr.sourceSupportedNotNamedInR10);
if (!extra.every((i) => byId.get(i).contentKind === 'STAR_SYMBOLISM')) problems.push('sourceSupportedNotNamedInR10Kind: not all STAR_SYMBOLISM');

const judgedLines = new Set(matrix.cells.filter((c) => c.legacyComparison.result !== 'LEGACY_DEFAULT_ONLY').map((c) => c.legacyComparison.line));
const palaceLineList = [...palaceLines.values()];
const judged = palaceLineList.filter((l) => judgedLines.has(l));
const unjudged = palaceLineList.filter((l) => !judgedLines.has(l)).sort((a, b) => a - b);
eq('palaceEntriesWithAEntryResult', judged.length, gr.palaceEntriesWithAEntryResult);
eq('palaceEntriesWithoutAEntryResult', unjudged.length, gr.palaceEntriesWithoutAEntryResult);
eq('palaceEntriesWithoutAEntryResultLines', unjudged, gr.palaceEntriesWithoutAEntryResultLines);
if ([...judgedLines].some((l) => !palaceLineList.includes(l))) problems.push('an A-judged line is not a palace entry in the audit');

// Cited source lines: hash and length (LF, no newline).
for (const loc of d.primaryLocators) {
  const line = readLF(join(research, loc.path)).split('\n')[loc.line - 1] ?? '';
  eq(`${loc.id} sha256`, createHash('sha256').update(line, 'utf8').digest('hex'), loc.sha256);
  eq(`${loc.id} codePoints`, [...line].length, loc.codePoints);
}

// No outcome selected; states limited to the contract vocabulary.
const walk = (v, path) => {
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    if (/^(selected|chosen)$/i.test(k) && x !== false) problems.push(`${path}.${k} must be false`);
    walk(x, `${path}.${k}`);
  }
};
walk(d, '$');
const allowed = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
for (const s of d.states.workflowStates) if (!allowed.includes(s)) problems.push(`state ${s} not in contract vocabulary`);
if (!d.states.workflowStates.includes('HUMAN_REVIEW_PENDING')) problems.push('HUMAN_REVIEW_PENDING missing');
if (d.item.status !== 'OPEN') problems.push('R10 must stay OPEN');
eq('decision rows', d.decisionTable.map((r) => r.ruling), ['ENTRY', 'ATTRIBUTE', 'BOTH', 'NO_DECISION']);

// Own files: UTF-8 text, LF only, trailing newline.
for (const f of readdirSync(here)) {
  const raw = readFileSync(join(here, f), 'utf8');
  if (raw.includes('\r')) problems.push(`${f}: CR found`);
  if (!raw.endsWith('\n')) problems.push(`${f}: no trailing newline`);
  if (/^validate.*\.mjs$|\.test\.mjs$/.test(f)) problems.push(`${f}: forbidden file name`);
}

if (problems.length) {
  console.error(`r10-adjudication counts: ${problems.length} problem(s)`);
  for (const p of problems) console.error(`- ${p}`);
  process.exit(1);
}
console.log(`r10-adjudication counts: OK (recorded scope ${rs.disputedStatements} statements in ${rs.entries} entries; ` +
  `${gr.aFlattenedEntries} A-flattened entries, ${gr.statementsInAFlattenedEntries} statements, ${gr.sourceSupportedInAFlattenedEntries} SOURCE_SUPPORTED; ` +
  `${gr.palaceEntriesWithoutAEntryResult}/${base.palaceSpecificEntries} palace entries without an entry-level result)`);
