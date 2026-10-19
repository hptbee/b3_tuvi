// Prints every integrated figure used in FINAL_ASSESSMENT.md. Read-only; not a validator.
// Run from the repository root: node docs/knowledge/research/knowledge-wave-3-1/integration/counts.mjs
import fs from 'node:fs';
const P = 'docs/knowledge/research/knowledge-wave-3-1';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const yes = (v) => v === true || (typeof v === 'string' && /^YES\b/.test(v));
const ids = (f, re) => new Set(fs.readFileSync(`${P}/${f}`, 'utf8').match(re) || []).size;
const statusCounts = (list) => Object.fromEntries(['RESEARCH_COMPLETE', 'SOURCE_VERIFIED', 'HUMAN_REVIEW_REQUIRED', 'ENGINEERING_READY', 'RUNTIME_CHANGE_AUTHORIZED', 'PUBLIC_RELEASE_ALLOWED'].map((k) => [k, list.filter((s) => yes(s?.[k])).length]));

const idx = J('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json').metrics;
const out = { canonical: { persistedRecords: idx.persistedRecords, contextualCells: idx.contextualCells, locatedOnlyCells: idx.locatedOnlyCells, comparedCellsIncludingDisputed: idx.comparedCellsIncludingDisputed, cellsWithContradictionFlags: idx.cellsWithContradictionFlags } };

const m = J(`${P}/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json`), sp = J(`${P}/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json`);
out.majorStars = { cellsInvestigated: m.cells.length, packetComparedCellsByResult: tally(m.cells, (c) => c.comparisonResult), cellStatus: statusCounts(m.cells.map((c) => c.statusLabels)), specs: sp.specs.length, specStatus: statusCounts(sp.specs.map((s) => s.status)), humanReviewRequests: ids('major-stars/HUMAN_REVIEW_REQUESTS.md', /^\| HW31-A-\d+/gm) };

const d = J(`${P}/source-conflicts/CONFLICT_DOSSIER.json`);
out.sourceConflicts = { topics: d.topics.length, newVsConfirmation: tally(d.topics, (t) => (/^NEW/i.test(String(t.newVsWave3)) ? 'NEW' : 'CONFIRMATION')), topicStatus: statusCounts(d.topics.map((t) => t.statuses)), humanReviewRequests: ids('source-conflicts/HUMAN_REVIEW_REQUESTS.md', /^\| HW31-B-\d+/gm) };

const a = J(`${P}/source-review/LEGACY_MEANING_AUDIT.json`), sr = J(`${P}/source-review/SOURCE_REVIEW_DOSSIERS.json`), ex = J(`${P}/source-review/EXAMPLE_PROPOSALS.json`);
const cur = a.stars.flatMap((s) => s.statements).filter((x) => x.storeStatus !== 'REMOVED');
out.sourceReview = { stars: a.stars.length, currentStatements: cur.length, byClassification: tally(cur, (x) => x.classification), servedByApiOnly: a.totals.servedByApiOnly, fallback: a.fallbackSummary,
  dossiers: sr.dossiers.map((x) => `${x.packId} ${x.candidateRef} ${x.tally.MET}/${x.tally.PARTLY}/${x.tally.NOT_MET}/${x.tally.N_A} ${x.status}`), examples: ex.examples.length, examplesByType: tally(ex.examples, (e) => e.type.split(' ')[0]), humanReviewRequests: ids('source-review/HUMAN_REVIEW_REQUESTS.md', /^\| HW31-C-\d+/gm) };

const ho = fs.existsSync(`${P}/integration/CODEX_HANDOFF.md`) ? fs.readFileSync(`${P}/integration/CODEX_HANDOFF.md`, 'utf8') : '';
out.handoff = { items: (ho.match(/^\| W31-[A-Z]\d+ /gm) || []).length };
console.log(JSON.stringify(out, null, 1));
