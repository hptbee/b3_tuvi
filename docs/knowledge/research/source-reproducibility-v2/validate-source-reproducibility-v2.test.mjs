// Tests for validate-source-reproducibility-v2.mjs. Run from the repository root:
// node --test docs/knowledge/research/source-reproducibility-v2/validate-source-reproducibility-v2.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateV2, checkFiles, checkT1Leak, checkT1Rows, checkWs1Rows, checkSupporting, checkConflicts, checkIndexInvariant } from './validate-source-reproducibility-v2.mjs';

const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const v1 = JSON.parse(fs.readFileSync('docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json', 'utf8')).rows;

test('the committed addendum passes (T1 guard skipped without B3_T1_TEXT)', () => {
  assert.deepEqual(validateV2(DIR, { t1TextPath: undefined }), []);
});

test('files: missing files, CR, invalid JSON, verification claims and validator names in worker dirs fail', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv2-'));
  fs.mkdirSync(path.join(d, 't1-batch-1'));
  const a = path.join(d, 'a.md'), b = path.join(d, 'b.json'), c = path.join(d, 'c.json'), v = path.join(d, 't1-batch-1', 'validate-x.mjs');
  fs.writeFileSync(a, 'x\r\n'); fs.writeFileSync(b, '{bad'); fs.writeFileSync(c, '{"status": "SOURCE_VERIFIED"}'); fs.writeFileSync(v, '');
  const p = checkFiles(d, [a, b, c, v]).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /invalid JSON/, /verification claimed/, /validator-named file/]) assert.match(p, re);
});

test('T1 copyright guard: a 16-character run shared with the text layer fails; allowed names do not', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv2t1-'));
  const f = path.join(d, 'leak.md');
  const layer = 'abc Đây là một đoạn văn bản bản quyền dài hơn mười sáu ký tự xyz Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(f, 'quote: Đây là một đoạn văn bản bản quyền');
  assert.match(checkT1Leak([f], layer).join('\n'), /T1 text run/);
  fs.writeFileSync(f, 'author: Vân Đằng Thái Thứ Lang');
  assert.deepEqual(checkT1Leak([f], layer), []);
});

test('T1 rows: count, order, vocabulary, hash match and review flag are enforced', () => {
  const b = J('t1-batch-1/T1_BATCH_1_VERIFICATION.json').records, c = J('t1-batch-2/T1_BATCH_2_VERIFICATION.json').rows;
  assert.deepEqual(checkT1Rows(b, c, v1), []);
  const b2 = clone(b), c2 = clone(c);
  b2.reverse(); b2[0].classification = 'VERIFIED'; b2[1].quoteHashMatches = false; b2[2].humanReviewRequired = 'maybe'; c2.pop();
  const p = checkT1Rows(b2, c2, v1).join('\n');
  for (const re of [/expected 36 \+ 36/, /order differ/, /not in the contract vocabulary/, /EXACT without a matching quote hash/, /must be boolean/]) assert.match(p, re);
});

test('WS1 rows: the set must equal the V1 scratch-only WS1 rows', () => {
  const d = J('wikisource-revisions/WS1_ROW_VERIFICATION.json');
  assert.deepEqual(checkWs1Rows(d, v1), []);
  const d2 = clone(d); d2.rows.pop(); d2.rows[0].classification = 'OK';
  const p = checkWs1Rows(d2, v1).join('\n');
  assert.match(p, /rows differ/); assert.match(p, /not in the contract vocabulary/);
});

test('supporting: duplicates, states, reference axis and T1 text fail', () => {
  const e = J('supporting-scratch/SUPPORTING_SCRATCH_ROWS.json');
  assert.deepEqual(checkSupporting(e), []);
  const e2 = clone(e); e2.rows.push(clone(e2.rows[0]));
  e2.rows[1].repoReproducibility = { ...e2.rows[1].repoReproducibility, state: 'FINE' };
  e2.rows[2].referenceAxis = 'SOURCE';
  const t1 = e2.rows.find((r) => r.witness === 'T1'); t1.quote = 'copyrighted';
  const p = checkSupporting(e2).join('\n');
  for (const re of [/duplicate row ids/, /not in the contract vocabulary/, /referenceAxis must be REPO_COPY/, /carries T1 quote text/]) assert.match(p, re);
});

test('conflicts: R10 must stay open, runtime and release NO, question references resolve', () => {
  const f = J('conflict-reassessment/CONFLICT_REASSESSMENT.json'), q = J('conflict-reassessment/HUMAN_ADJUDICATION_QUESTIONS.json');
  assert.deepEqual(checkConflicts(f, q), []);
  const f2 = clone(f); f2.statuses.R10 = 'SETTLED'; f2.statuses.PUBLIC_RELEASE_ALLOWED = 'YES'; f2.items[0].readyForHumanAdjudication.questions.push('HWF-99');
  const p = checkConflicts(f2, q).join('\n');
  for (const re of [/R10 must stay OPEN/, /runtime and release must stay NO/, /unknown question HWF-99/]) assert.match(p, re);
});

test('index invariant: no canonical record is added', () => {
  assert.deepEqual(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 }), []);
  assert.equal(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 42 }).length, 1);
});
