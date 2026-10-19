// Tests for validate-wave3-1.mjs. Run from the repository root:
// node --test docs/knowledge/research/knowledge-wave-3-1/validate-wave3-1.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateWave31, checkFiles, checkStatuses, checkMajorStars, checkConflicts, checkSourceReview, checkIndexInvariant, checkFinalFigures, underComparedCells } from './validate-wave3-1.mjs';

const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const index = JSON.parse(fs.readFileSync('docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json', 'utf8'));

test('the committed packet passes', () => {
  assert.deepEqual(validateWave31(), []);
});

test('files: CR, invalid JSON, expertVerified and validator names inside tracks are rejected', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'w31-'));
  fs.mkdirSync(path.join(d, 'major-stars'));
  const a = path.join(d, 'a.md'), b = path.join(d, 'b.json'), c = path.join(d, 'c.json'), v = path.join(d, 'major-stars', 'validate-x.mjs');
  fs.writeFileSync(a, 'x\r\n'); fs.writeFileSync(b, '{bad'); fs.writeFileSync(c, '{"expertVerified": true}'); fs.writeFileSync(v, '');
  const p = checkFiles(d, [a, b, c, v]).join('\n');
  for (const re of [/CR line ending/, /invalid JSON/, /expertVerified true/, /validator-named file/, /missing required file/]) assert.match(p, re);
});

test('status labels: verification, runtime authorization and release must stay NO', () => {
  assert.deepEqual(checkStatuses('x', { RESEARCH_COMPLETE: true, SOURCE_VERIFIED: false, HUMAN_REVIEW_REQUIRED: true, ENGINEERING_READY: false, RUNTIME_CHANGE_AUTHORIZED: 'NO', PUBLIC_RELEASE_ALLOWED: 'NO' }), []);
  assert.equal(checkStatuses('x', { RESEARCH_COMPLETE: true, SOURCE_VERIFIED: 'YES', HUMAN_REVIEW_REQUIRED: true, ENGINEERING_READY: false, RUNTIME_CHANGE_AUTHORIZED: true, PUBLIC_RELEASE_ALLOWED: 'YES' }).length, 3);
  assert.equal(checkStatuses('x', undefined).length, 1);
});

test('major stars: count drift, invalid result, compared cells, authorized specs and unknown cells fail', () => {
  const m = J('major-stars/MAJOR_STAR_COMPARISON_MATRIX.json'), s = J('major-stars/CONDITIONAL_INTERPRETATION_SPECS.json');
  const under = underComparedCells(index);
  assert.deepEqual(checkMajorStars(m, s, under), []);
  const m2 = clone(m); m2.summary.packetComparedCellsByResult.AGREE += 1; m2.cells[0].comparisonResult = 'MAYBE';
  const s2 = clone(s); s2.specs[0].runtimeAuthorization = 'GRANTED'; s2.specs[1].cellId = 'nowhere:nobody';
  const notUnder = new Set([...under].filter((x) => x !== m.cells[1].cellId));
  const p = checkMajorStars(m2, s2, notUnder).join('\n');
  for (const re of [/packetComparedCellsByResult/, /invalid comparisonResult/, /not an under-compared cell/, /runtimeAuthorization must be NONE/, /unknown cell/]) assert.match(p, re);
});

test('conflicts: duplicate topics and granted statuses fail', () => {
  const d = J('source-conflicts/CONFLICT_DOSSIER.json');
  assert.deepEqual(checkConflicts(d), []);
  const d2 = clone(d); d2.topics.push(clone(d2.topics[0])); d2.topics[1].statuses.PUBLIC_RELEASE_ALLOWED = 'YES';
  const p = checkConflicts(d2).join('\n');
  assert.match(p, /duplicate topic ids/); assert.match(p, /PUBLIC_RELEASE_ALLOWED/);
});

test('source review: class drift, missing locators, unblocked dossiers and engine or golden examples fail', () => {
  const a = J('source-review/LEGACY_MEANING_AUDIT.json'), d = J('source-review/SOURCE_REVIEW_DOSSIERS.json'), e = J('source-review/EXAMPLE_PROPOSALS.json');
  assert.deepEqual(checkSourceReview(a, d, e), []);
  const a2 = clone(a); const st = a2.stars[0].statements.find((x) => x.storeStatus !== 'REMOVED' && x.classification === 'SOURCE_SUPPORTED');
  st.locators = []; a2.totals.byClassification.CONTRADICTED = 5;
  const d2 = clone(d); d2.dossiers[0].status = 'ELIGIBLE'; d2.dossiers[1].tally.MET = 9;
  const e2 = clone(e); e2.examples[0].engineUsed = true; e2.examples[1].golden = true; delete e2.examples[2].derivationFromSourceRule;
  const p = checkSourceReview(a2, d2, e2).join('\n');
  for (const re of [/without a locator/, /byClassification differs/, /not BLOCKED/, /does not sum to 10/, /engineUsed/, /golden/, /missing derivation/]) assert.match(p, re);
});

test('index invariant: no canonical record or compared cell is added', () => {
  assert.deepEqual(checkIndexInvariant(index.metrics), []);
  assert.equal(checkIndexInvariant({ ...index.metrics, comparedCellsIncludingDisputed: 42 }).length, 1);
});

test('status labels: all six must be present', () => {
  const p = checkStatuses('x', { SOURCE_VERIFIED: false, RUNTIME_CHANGE_AUTHORIZED: 'NO', PUBLIC_RELEASE_ALLOWED: 'NO' }).join('\n');
  for (const k of ['RESEARCH_COMPLETE', 'HUMAN_REVIEW_REQUIRED', 'ENGINEERING_READY']) assert.match(p, new RegExp(`missing status label ${k}`));
});

test('legacy audit: removed, served and SOURCE_SUPPORTED-with-conditions drift fail', () => {
  const a = clone(J('source-review/LEGACY_MEANING_AUDIT.json'));
  a.totals.historicalRemovedStatements += 1; a.totals.servedByApiOnly.SOURCE_SUPPORTED += 1;
  const st = a.stars.flatMap((s) => s.statements).find((x) => x.storeStatus !== 'REMOVED' && x.classification === 'SOURCE_SUPPORTED');
  st.missingConditions = ['invented condition'];
  const p = checkSourceReview(a, J('source-review/SOURCE_REVIEW_DOSSIERS.json'), J('source-review/EXAMPLE_PROPOSALS.json')).join('\n');
  for (const re of [/historicalRemovedStatements/, /servedByApiOnly/, /SOURCE_SUPPORTED but lists missing conditions/]) assert.match(p, re);
});

test('final assessment: changed headline figures fail', () => {
  assert.deepEqual(checkFinalFigures('28 cells: 4 AGREE', { cells: '28 cells: 4 AGREE' }), []);
  assert.equal(checkFinalFigures('29 cells: 4 AGREE', { cells: '28 cells: 4 AGREE' }).length, 1);
});
