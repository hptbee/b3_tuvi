// Reproduces every count in FINAL_KNOWLEDGE_MATURITY.md from files in this packet and the repository.
// Run from the repository root:  node docs/knowledge/research/knowledge-wave-2/maturity-counts.mjs
import fs from 'node:fs';
const P = 'docs/knowledge/research/knowledge-wave-2';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const CJK = /[一-鿿]/g;
const out = {};

// A. Source coverage
const tx = fs.readdirSync(`${P}/w1-transcriptions`);
const pages = new Set(); let cjk = 0; let textCjk = 0;
for (const f of tx) {
  const t = fs.readFileSync(`${P}/w1-transcriptions/${f}`, 'utf8');
  cjk += (t.match(CJK) || []).length;
  // distinct transcribed text: numbered column lines only, excluding blind read B (duplicate of A)
  if (!/_B\.txt$/.test(f)) for (const l of t.split(/\r?\n/)) if (/^\s*\d+\s/.test(l)) textCjk += (l.match(CJK) || []).length;
  for (const m of t.matchAll(/^==\s*冊(\d)\s*frame\s*(\d+)\s*([RL])/gm)) pages.add(`${m[1]}-${m[2]}-${m[3]}`);
}
out.A = { w1TranscriptionFiles: tx.length, w1PagesTranscribed: pages.size, w1CjkCharactersAllFileContent: cjk, w1DistinctTranscribedTextCjk: textCjk, w1PagesWithTwoBlindReads: [...pages].filter((p) => /^1-6[1-7]-/.test(p)).length };

// B. Major stars (index, unchanged by this wave)
const idx = J('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json').metrics;
out.B = { contextualCells: `${idx.contextualCells}/${idx.indexedCells}`, locatorOnly: idx.locatedOnlyCells, comparedCellsIncludingDisputed: idx.comparedCellsIncludingDisputed, cellsWithContradictionFlags: idx.cellsWithContradictionFlags, recordsAddedByThisWave: 0 };

// C. Supporting stars
const inv = J(`${P}/SUPPORTING_STAR_INVENTORY.json`);
const dossier = fs.readFileSync(`${P}/SUPPORTING_STAR_DOSSIERS.md`, 'utf8');
out.C = { inventoryRecords: inv.stars.length, runtimePlacedEntries: inv.runtimeStars.length, inventoryRules: inv.stars.reduce((a, s) => a + (s.rules || []).length, 0),
  dossierStarGroups: (dossier.match(/^## /gm) || []).length, indexedSupportingStarRecords: 0,
  operandTermsCollated: J(`${P}/OPERAND_TERMINOLOGY_COLLATION.json`).terms.length };

// D. Formations
const d = J(`${P}/FORMATION_EVIDENCE_DELTA.json`).entries;
const exact = d.filter((e) => e.identityClass === 'EXACT_NAMED');
out.D = {
  formations: d.length, baselineDecisions: tally(d, (e) => e.baseline.combinationResearchDecision), identityClass: tally(d, (e) => e.identityClass),
  withChineseGoverningPassageForItself: d.filter((e) => !['NOT_FOUND', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY', 'RELATED_DIFFERENT_SEMANTICS'].includes(e.identityClass)).length,
  withAnyChinesePassageInclRelated: d.filter((e) => !['NOT_FOUND', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY'].includes(e.identityClass)).length,
  governingPassagesTotal: d.reduce((a, e) => a + e.governingPassages.length, 0),
  w1Status: tally(d, (e) => e.w1Verification.status),
  exactNamedWithW1NoVariant: exact.filter((e) => e.w1Verification.status === 'W1_LOCATED_NO_VARIANT_DETECTED').length,
  formationsWithRuntimeDiscrepancy: d.filter((e) => (e.discrepancies || []).length).length,
  formationsWithWitnessContradiction: d.filter((e) => (e.contradictions || []).length).length,
  blockers: tally(d.flatMap((e) => e.blockers), (b) => b.state),
  expertVerified: 0, executableFormulaVerified: 0,
};

// E. Temporal (labels in the temporal document's tables)
const tm = fs.readFileSync(`${P}/TEMPORAL_INTERPRETATION_RESEARCH.md`, 'utf8');
const rows = tm.split(/\r?\n/).filter((l) => /^\| [CI]\d+ /.test(l));
out.E = { calculationRows: rows.filter((l) => /^\| C\d+ /.test(l)).length, interpretationRows: rows.filter((l) => /^\| I\d+ /.test(l)).length,
  rowsLabelledHistoricalRule: rows.filter((l) => /\| HR\b|\bHR \(/.test(l)).length };

// F. Expert review
out.F = { humanVerifiedReadings: 0, aiOnlyW1DistinctTextCharacters: textCjk, narrowedBlockersPendingHumanCheck: out.D.blockers.NARROWED_BY_W1_AI_READING_PENDING_HUMAN_CHECK || 0 };

// Gap delta
const g = J(`${P}/GAP_CLOSURE_DELTA.json`);
out.G = { gaps: g.gaps.length, byDeltaState: tally(g.gaps, (x) => x.deltaState) };
console.log(JSON.stringify(out, null, 1));
