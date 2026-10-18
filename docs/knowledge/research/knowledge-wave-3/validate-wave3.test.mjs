// Tests for validate-wave3.mjs. Run from the repository root:
// node --test docs/knowledge/research/knowledge-wave-3/validate-wave3.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateWave3, checkFiles, checkFormation, checkSupporting, checkTemporal, checkSourceReview, checkIntegration, checkIndexInvariant } from './validate-wave3.mjs';

const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));

test('the committed packet passes', () => {
  assert.deepEqual(validateWave3(), []);
});

test('CR line endings, invalid JSON and expertVerified true are rejected', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'w3-'));
  const a = path.join(d, 'a.md'), b = path.join(d, 'b.json'), c = path.join(d, 'c.json');
  fs.writeFileSync(a, 'x\r\n'); fs.writeFileSync(b, '{bad'); fs.writeFileSync(c, '{"expertVerified": true}');
  const p = checkFiles(d, [a, b, c]).join('\n');
  assert.match(p, /CR line ending/); assert.match(p, /invalid JSON/); assert.match(p, /expertVerified true/); assert.match(p, /missing required file/);
});

test('formation: wrong count, bad class, unknown observation, triage drift and non-proposal specs fail', () => {
  const adj = J('formation/FORMATION_ADJUDICATION.json'), tri = J('formation/OBSERVATION_TRIAGE.json'), sp = J('formation/PREDICATE_SPECIFICATIONS.json');
  const ids = adj.entries.map((e) => e.combinationId);
  assert.deepEqual(checkFormation(adj, tri, sp, ids), []);
  const a2 = clone(adj); a2.entries.pop(); a2.entries[0].evidenceClass.title = 'INVENTED'; a2.entries[1].observationIds = ['nope'];
  const t2 = clone(tri); t2.counts.byCategory.STRUCTURAL += 1;
  const s2 = clone(sp); s2.specs[0].status = 'APPROVED'; s2.specs[1].formation = 'combo_99';
  const p = checkFormation(a2, t2, s2, ids).join('\n');
  for (const re of [/expected 63/, /differ from wave-2/, /invalid evidence class/, /unknown observation/, /byCategory/, /must be PROPOSAL/, /unknown formation/]) assert.match(p, re);
});

test('supporting: the coverage example must stay flagged', () => {
  assert.deepEqual(checkSupporting(J('supporting/coverage-model.example.json')), []);
  assert.equal(checkSupporting({ rows: [] }).length, 1);
});

test('temporal: count drift and unknown wave-2 rows fail', () => {
  const m = J('temporal/TEMPORAL_MATRIX.json');
  const m2 = clone(m); m2.counts.calculation.T1 += 1; m2.rows[0].wave2Row = 'C999';
  const p = checkTemporal(m2, fs.readFileSync('docs/knowledge/research/knowledge-wave-2/TEMPORAL_INTERPRETATION_RESEARCH.md', 'utf8')).join('\n');
  assert.match(p, /calculation counts/); assert.match(p, /unknown wave-2 row C999/);
});

test('source review: tally drift, false eligibility and golden examples fail', () => {
  const sr = J('temporal/SOURCE_REVIEW_CANDIDATES.json');
  assert.deepEqual(checkSourceReview(sr), []);
  const s2 = clone(sr); s2.candidates[0].finalTally.MET = 3; s2.candidates[1].eligible = true;
  (s2.packs[0].proposedExamples || s2.packs[0].examples)[0].golden = true;
  const p = checkSourceReview(s2).join('\n');
  assert.match(p, /finalTally differs/); assert.match(p, /eligible although/); assert.match(p, /marked golden/);
});

test('integration: register and gap-progress drift fail', () => {
  const r = J('integration/CROSS_DOMAIN_CONFLICT_REGISTER.json'), g = J('integration/GAP_PROGRESS.json');
  const ids = g.gaps.map((x) => x.gapId);
  assert.deepEqual(checkIntegration(r, g, ids), []);
  const r2 = clone(r); r2.items.push(clone(r2.items[0]));
  const g2 = clone(g); g2.gaps[0].wave3Contribution = 'SOLVED'; g2.gaps.reverse();
  const p = checkIntegration(r2, g2, ids).join('\n');
  for (const re of [/duplicate item ids/, /stated item count/, /invalid label/, /byWave3Contribution/, /ids or order differ/]) assert.match(p, re);
});

test('index invariant: wave 3 adds no canonical records', () => {
  assert.deepEqual(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, indexedCells: 168 }), []);
  assert.equal(checkIndexInvariant({ persistedRecords: 188, contextualCells: 167, locatedOnlyCells: 1, indexedCells: 168 }).length, 1);
});
