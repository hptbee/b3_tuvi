#!/usr/bin/env node
// Structural research checks only; no source interpretation, authentication or runtime approval.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const WAVE2_DIR = 'docs/knowledge/research/knowledge-wave-2';
export const WAVE2_INDEX_SNAPSHOT = 'docs/knowledge/research/knowledge-first-batch-37/index-snapshot.json';
const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const IDENTITY = ['EXACT_NAMED', 'SAME_CONFIGURATION_OTHER_NAME', 'PARTIAL_CONDITION', 'RELATED_DIFFERENT_SEMANTICS', 'NOT_FOUND', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY'];
const DELTA = ['RESOLVED_BY_SOURCE_EVIDENCE', 'MATERIAL_EVIDENCE_GAIN', 'PARTIALLY_NARROWED', 'STANDARDIZED_WITHOUT_NEW_EVIDENCE', 'DEPENDENT_SOURCE_ONLY', 'HUMAN_VERIFICATION_REQUIRED', 'ACCESS_OR_RIGHTS_BLOCKED', 'CODEX_HANDOFF', 'STILL_OPEN', 'NOT_APPLICABLE'];
const W1 = ['W1_LOCATED_NO_VARIANT_DETECTED', 'W1_LOCATED_WITH_SUBSTANTIVE_VARIANTS', 'W1_LOCATED_MINOR_DIFFERENCES', 'NO_GOVERNING_PASSAGE_RELATED_LINES_ONLY', 'NOT_IN_W1_SECTIONS_READ'];
const tally = (rows, key) => rows.reduce((out, row) => { const value = key(row); out[value] = (out[value] || 0) + 1; return out; }, {});
const text = (value) => typeof value === 'string' && value.trim().length > 0;
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length && a.every((id) => b.includes(id));

/** Read-only; readText is injectable for corruption tests, never an approval provider. */
export function validateWave2Data({ root = ROOT, readText = (ref) => fs.readFileSync(path.join(root, ref), 'utf8') } = {}) {
  const problems = [], counts = {};
  const check = (ok, message) => { if (!ok) problems.push(message); };
  const read = (ref) => { try { return readText(ref); } catch { problems.push(`Missing/unreadable file: ${ref}`); return ''; } };
  const json = (ref) => { try { return JSON.parse(read(ref)); } catch { problems.push(`Invalid JSON: ${ref}`); return null; } };
  const files = [];
  const walk = (dir) => {
    try { for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const ref = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(ref); else if (entry.isFile()) files.push(ref); else problems.push(`Unsupported packet file: ${ref}`);
    } } catch { problems.push(`Missing/unreadable directory: ${dir}`); }
  };
  walk(WAVE2_DIR);
  const docs = new Map(files.filter((ref) => ref.endsWith('.json')).map((ref) => [path.basename(ref), json(ref)]));
  const deniedFlags = new Set(['expertVerified', 'bookVerified', 'authenticated', 'approvedForInterpretation', 'formulaCheckedAgainstSource']);
  const scan = (value, ref) => {
    if (!value || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (deniedFlags.has(key)) check(item === false, `${ref}: research cannot grant ${key}`);
      if (key === 'releasePermission') check(item === 'withheld', `${ref}: release permission must remain withheld`);
      scan(item, `${ref}.${key}`);
    }
  };
  for (const [name, value] of docs) scan(value, name);
  for (const match of read(`${WAVE2_DIR}/README.md`).matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].split('#')[0];
    if (!target || /^[a-z]+:/i.test(target)) continue;
    const absolute = path.resolve(root, WAVE2_DIR, target);
    check(absolute.startsWith(path.resolve(root) + path.sep) && fs.existsSync(absolute), `README link missing/unsafe: ${target}`);
  }
  const formation = docs.get('FORMATION_EVIDENCE_DELTA.json'), gaps = docs.get('GAP_CLOSURE_DELTA.json');
  const inventory = docs.get('SUPPORTING_STAR_INVENTORY.json'), operands = docs.get('OPERAND_TERMINOLOGY_COLLATION.json');
  const canonical = json('docs/knowledge/combination-research.json')?.entries;
  const register = json('docs/knowledge/research/full-knowledge-audit/KNOWLEDGE_GAP_REGISTER.json')?.gaps;
  if (![formation?.entries, gaps?.gaps, inventory?.stars, inventory?.runtimeStars, operands?.terms, canonical, register].every(Array.isArray)) {
    problems.push('Required packet/canonical arrays missing'); return { problems, counts };
  }
  const entries = formation.entries, delta = gaps.gaps;
  if (![...entries, ...delta, ...canonical, ...register].every(object)) { problems.push('Formation/gap rows must be objects'); return { problems, counts }; }
  check(entries.length === 63 && sameSet(entries.map((e) => e.combinationId), canonical.map((e) => e.combinationId)), 'Formation IDs must match all 63 canonical identities uniquely');
  check(delta.length === 94 && sameSet(delta.map((e) => e.gapId), register.map((e) => e.id)), 'Gap IDs must match all 94 PR83 identities uniquely');
  check(Array.isArray(gaps.labels) && sameSet(gaps.labels, DELTA), 'Gap classification vocabulary changed');
  for (const entry of entries) {
    const original = canonical.find((e) => e.combinationId === entry.combinationId);
    check(entry.name === original?.combinationName && entry.baseline?.combinationResearchDecision === original?.decision, `${entry.combinationId}: historical identity/decision mismatch`);
    check(IDENTITY.includes(entry.identityClass) && W1.includes(entry.w1Verification?.status), `${entry.combinationId}: invalid research classification`);
    check(['high', 'medium', 'low'].includes(entry.confidence), `${entry.combinationId}: invalid confidence`);
    for (const key of ['governingPassages', 'discrepancies', 'contradictions', 'blockers']) check(Array.isArray(entry[key]), `${entry.combinationId}: ${key} must be an array`);
    for (const passage of Array.isArray(entry.governingPassages) ? entry.governingPassages : []) check(object(passage) && ['witness', 'locator', 'excerpt'].every((key) => text(passage[key])), `${entry.combinationId}: invalid governing passage`);
    for (const blocker of Array.isArray(entry.blockers) ? entry.blockers : []) check(['OPEN', 'NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK'].includes(blocker?.state), `${entry.combinationId}: invalid blocker state`);
  }
  for (const gap of delta) check(DELTA.includes(gap.deltaState) && text(gap.domain) && Array.isArray(gap.evidence), `${gap.gapId}: invalid gap shape/classification`);
  check(inventory.stars.every((entry) => object(entry) && (entry.rules === undefined || Array.isArray(entry.rules))), 'Invalid supporting-star rule arrays');
  check(inventory.runtimeStars.every(object) && operands.terms.every((entry) => object(entry) && text(entry.term)), 'Invalid runtime-star/operand records');
  if (problems.length) return { problems, counts };
  const transcriptions = files.filter((ref) => ref.startsWith(`${WAVE2_DIR}/w1-transcriptions/`) && ref.endsWith('.txt'));
  const hashes = [...read(`${WAVE2_DIR}/VALIDATION.md`).matchAll(/\| (w1_\w+\.txt) \| `([a-f0-9]{64})` \|/g)];
  check(hashes.length === 11 && sameSet(hashes.map((m) => m[1]), transcriptions.map((ref) => path.basename(ref))), 'Expected exactly 11 transcription hash identities');
  let allCjk = 0, distinctCjk = 0; const pages = new Set();
  for (const ref of transcriptions) {
    const content = read(ref).replace(/\r\n/g, '\n'), expected = hashes.find((m) => m[1] === path.basename(ref))?.[2];
    check(createHash('sha256').update(content).digest('hex') === expected, `Transcription LF hash mismatch: ${ref}`);
    allCjk += (content.match(/[一-鿿]/g) || []).length;
    if (!/_B\.txt$/.test(ref)) for (const line of content.split('\n')) if (/^\s*\d+\s/.test(line)) distinctCjk += (line.match(/[一-鿿]/g) || []).length;
    for (const match of content.matchAll(/^==\s*冊(\d)\s*frame\s*(\d+)\s*([RL])/gm)) pages.add(`${match[1]}-${match[2]}-${match[3]}`);
  }
  // Wave 2 describes the Batch 37 checkpoint, not future canonical coverage.
  // The ordinary research validator separately rebuilds the current index.
  const metrics = json(WAVE2_INDEX_SNAPSHOT)?.metrics;
  if (!object(metrics) || !['indexedCells', 'contextualCells', 'locatedOnlyCells', 'comparedCellsIncludingDisputed', 'cellsWithContradictionFlags']
    .every((key) => Number.isInteger(metrics[key]) && metrics[key] >= 0)) {
    problems.push('Historical Wave2 baseline metrics missing/invalid'); return { problems, counts };
  }
  counts.A = { w1TranscriptionFiles: transcriptions.length, w1PagesTranscribed: pages.size, w1CjkCharactersAllFileContent: allCjk, w1DistinctTranscribedTextCjk: distinctCjk, w1PagesWithTwoBlindReads: [...pages].filter((p) => /^1-6[1-7]-/.test(p)).length };
  counts.B = { contextualCells: `${metrics.contextualCells}/${metrics.indexedCells}`, locatorOnly: metrics.locatedOnlyCells, comparedCellsIncludingDisputed: metrics.comparedCellsIncludingDisputed, cellsWithContradictionFlags: metrics.cellsWithContradictionFlags, recordsAddedByThisWave: 0 };
  counts.C = { inventoryRecords: inventory.stars.length, runtimePlacedEntries: inventory.runtimeStars.length, inventoryRules: inventory.stars.reduce((sum, e) => sum + (e.rules || []).length, 0), dossierStarGroups: (read(`${WAVE2_DIR}/SUPPORTING_STAR_DOSSIERS.md`).match(/^## /gm) || []).length, indexedSupportingStarRecords: 0, operandTermsCollated: operands.terms.length };
  counts.D = { formations: entries.length, baselineDecisions: tally(entries, (e) => e.baseline.combinationResearchDecision), identityClass: tally(entries, (e) => e.identityClass), withChineseGoverningPassageForItself: entries.filter((e) => !['NOT_FOUND', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY', 'RELATED_DIFFERENT_SEMANTICS'].includes(e.identityClass)).length, withAnyChinesePassageInclRelated: entries.filter((e) => !['NOT_FOUND', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY'].includes(e.identityClass)).length, governingPassagesTotal: entries.reduce((sum, e) => sum + e.governingPassages.length, 0), w1Status: tally(entries, (e) => e.w1Verification.status), exactNamedWithW1NoVariant: entries.filter((e) => e.identityClass === 'EXACT_NAMED' && e.w1Verification.status === W1[0]).length, formationsWithRuntimeDiscrepancy: entries.filter((e) => e.discrepancies.length).length, formationsWithWitnessContradiction: entries.filter((e) => e.contradictions.length).length, blockers: tally(entries.flatMap((e) => e.blockers), (e) => e.state), expertVerified: 0, executableFormulaVerified: 0 };
  const temporal = read(`${WAVE2_DIR}/TEMPORAL_INTERPRETATION_RESEARCH.md`).split(/\r?\n/).filter((line) => /^\| [CI]\d+ /.test(line));
  counts.E = { calculationRows: temporal.filter((line) => /^\| C\d+ /.test(line)).length, interpretationRows: temporal.filter((line) => /^\| I\d+ /.test(line)).length, rowsLabelledHistoricalRule: temporal.filter((line) => /\| HR\b|\bHR \(/.test(line)).length };
  counts.F = { humanVerifiedReadings: 0, aiOnlyW1DistinctTextCharacters: distinctCjk, narrowedBlockersPendingHumanCheck: counts.D.blockers.NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK || 0 };
  counts.G = { gaps: delta.length, byDeltaState: tally(delta, (e) => e.deltaState) };
  for (const [declared, actual, label] of [[formation.counts?.byIdentityClass, counts.D.identityClass, 'formation identity counts'], [formation.counts?.byW1Status, counts.D.w1Status, 'W1 counts'], [formation.counts?.entries, entries.length, 'formation count'], [formation.counts?.observationsTotal, entries.reduce((sum, e) => sum + e.discrepancies.length, 0), 'observation count'], [gaps.counts?.total, delta.length, 'gap count'], [gaps.counts?.byDeltaState, counts.G.byDeltaState, 'gap state counts']]) check(isDeepStrictEqual(declared, actual), `${label} mismatch`);
  const report = read(`${WAVE2_DIR}/FINAL_KNOWLEDGE_MATURITY.md`).replace(/\*/g, '');
  const row = (label, values) => { const line = report.split(/\r?\n/).find((line) => line.startsWith(`| ${label} |`)); check(Boolean(line) && values.every((value) => line.includes(String(value))), `Maturity report mismatch: ${label}`); };
  const fmt = (number) => number.toLocaleString('en-US');
  row('Ming print 子060-0001 (W1): pages transcribed by AI in this wave', [`${pages.size} pages in ${transcriptions.length} files`, `${fmt(distinctCjk)} distinct`, `${fmt(allCjk)} Chinese`]);
  row('…of which independently double-read (blind)', [`${counts.A.w1PagesWithTwoBlindReads} pages`]);
  row('Canonical coverage (current `main`)', [counts.B.contextualCells, `${counts.B.locatorOnly} locator-only`]);
  row('Records added by this wave', ['| 0 |']);
  row('Compared cells (incl. disputed) / cells with contradiction flags', [`${metrics.comparedCellsIncludingDisputed} / ${metrics.cellsWithContradictionFlags}`]);
  row('Observed inventory', [`${counts.C.inventoryRecords} records`, `${counts.C.runtimePlacedEntries} runtime-placed`, `${counts.C.inventoryRules} sourced rules`]);
  row('Pilot dossiers', [`${counts.C.dossierStarGroups} star groups`]); row('Operand terms collated', [`| ${counts.C.operandTermsCollated} |`]); row('Indexed supporting-star records', ['| 0 (']);
  row('Baseline B3 decisions', Object.entries(counts.D.baselineDecisions).map(([key, value]) => `${value} ${key}`));
  row('Identity class', Object.entries(counts.D.identityClass).map(([key, value]) => `${value} ${key}`));
  row('With a Chinese governing passage for the formation itself', [`| ${counts.D.withChineseGoverningPassageForItself}.`, `${counts.D.withAnyChinesePassageInclRelated} have some Chinese passage`]);
  row('Governing passages recorded', [`| ${counts.D.governingPassagesTotal} |`]);
  row('Governing line located in W1 (AI)', [`${Object.entries(counts.D.w1Status).filter(([key]) => key.startsWith('W1_LOCATED_')).reduce((sum, [, value]) => sum + value, 0)} (`, `${counts.D.w1Status[W1[0]]} with no variant`, `${counts.D.w1Status[W1[1]]} with substantive`, `${counts.D.w1Status[W1[2]]} with minor`]);
  for (const [label, count] of [['EXACT_NAMED with a W1 line and no detected variant', counts.D.exactNamedWithW1NoVariant], ['With at least one source-vs-runtime observation', counts.D.formationsWithRuntimeDiscrepancy], ['With witness-to-witness contradictions', counts.D.formationsWithWitnessContradiction], ['Human-verified readings', 0], ['AI-only W1 transcribed characters (distinct text)', fmt(distinctCjk)], ['Blockers narrowed only by AI readings', counts.F.narrowedBlockersPendingHumanCheck]]) row(label, [`| ${count} |`]);
  row('Blockers', [`${Object.values(counts.D.blockers).reduce((a, b) => a + b, 0)}:`, `${counts.D.blockers.OPEN} open`, `${counts.F.narrowedBlockersPendingHumanCheck} narrowed`]);
  row('Expert-verified definitions / verified executable formulas', ['0 / 0']);
  row('Calculation-rule rows / interpretation-rule rows ([TEMPORAL_INTERPRETATION_RESEARCH.md](TEMPORAL_INTERPRETATION_RESEARCH.md))', [`${counts.E.calculationRows} / ${counts.E.interpretationRows}`]);
  for (const label of DELTA) {
    const line = report.split(/\r?\n/).find((line) => line.startsWith(`| ${label} |`));
    const number = line?.split('|')[2]?.trim().match(/^\d+\b/)?.[0];
    check(number !== undefined && Number(number) === (counts.G.byDeltaState[label] || 0), `Maturity report mismatch: ${label}`);
  }
  return { problems, counts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = validateWave2Data();
  console.log(JSON.stringify(result, null, 2));
  if (result.problems.length) process.exitCode = 1;
}
