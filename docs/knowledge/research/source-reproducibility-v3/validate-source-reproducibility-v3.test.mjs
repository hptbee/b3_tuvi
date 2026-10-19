// Tests for validate-source-reproducibility-v3.mjs. Run from the repository root:
// node --test docs/knowledge/research/source-reproducibility-v3/validate-source-reproducibility-v3.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateV3, checkFiles, checkLeak, checkExcerptFiles, checkStatuses, runSelfChecks, checkIndexInvariant } from './validate-source-reproducibility-v3.mjs';

test('the committed addendum passes (copyright guards skipped without text layers)', () => {
  assert.deepEqual(validateV3(DIR, { t1TextPath: undefined, v1TextPath: undefined }), []);
});

test('files: missing files, CR, missing newline, invalid JSON, verification claims, PDFs and validator names fail', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv3-'));
  fs.mkdirSync(path.join(d, 'qing-excerpts'));
  const f = (n, s) => { const p = path.join(d, n); fs.writeFileSync(p, s); return p; };
  const files = [f('a.md', 'x\r\n'), f('b.json', '{bad\n'), f('c.json', '{"status": "SOURCE_VERIFIED"}\n'), f('d.md', 'no newline'), f('t.pdf', '%PDF\n'), f('qing-excerpts/validate-x.mjs', '\n')];
  const p = checkFiles(d, files).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /invalid JSON/, /verification claimed/, /no trailing newline/, /PDF committed/, /validator-named file/]) assert.match(p, re);
});

test('copyright guard: a shared 16-character run fails; allow-listed names do not', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv3c-'));
  const p = path.join(d, 'leak.md');
  const layer = 'xx Một đoạn văn bản có bản quyền dài hơn mười sáu ký tự yy Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(p, 'Một đoạn văn bản có bản quyền\n');
  assert.match(checkLeak([p], layer, 'T1').join('\n'), /T1 text run/);
  fs.writeFileSync(p, 'Vân Đằng Thái Thứ Lang\n');
  assert.deepEqual(checkLeak([p], layer, 'T1'), []);
});

test('excerpts: only pinned revisions with range headers are allowed', () => {
  assert.deepEqual(checkExcerptFiles(DIR), []);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv3e-'));
  fs.mkdirSync(path.join(d, 'qing-excerpts/excerpts'), { recursive: true });
  fs.writeFileSync(path.join(d, 'qing-excerpts/excerpts/t1-tanbien.txt'), 'text\n');
  fs.writeFileSync(path.join(d, 'qing-excerpts/excerpts/ws1-7913704.txt'), 'no header\n');
  const p = checkExcerptFiles(d).join('\n');
  assert.match(p, /unexpected excerpt file/); assert.match(p, /range header/);
});

test('statuses: 19 candidates, none eligible, pinned T1 hash recorded', () => {
  assert.deepEqual(checkStatuses(DIR), []);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv3s-'));
  fs.mkdirSync(path.join(d, 'source-review-update'), { recursive: true }); fs.mkdirSync(path.join(d, 't1-reacquisition'), { recursive: true });
  const cr = JSON.parse(fs.readFileSync(path.join(DIR, 'source-review-update/CANDIDATE_REASSESSMENT.json'), 'utf8'));
  cr.candidates = cr.candidates.slice(0, 18); cr.candidates[0].eligible = true;
  fs.writeFileSync(path.join(d, 'source-review-update/CANDIDATE_REASSESSMENT.json'), JSON.stringify(cr));
  fs.writeFileSync(path.join(d, 't1-reacquisition/REACQUISITION.json'), '{"sha256":"0000"}');
  const p = checkStatuses(d).join('\n');
  for (const re of [/expected 19 candidates/, /marked eligible/, /pinned PDF hash not recorded/]) assert.match(p, re);
});

test('worker self-checks: a failing counts.mjs is reported', () => {
  assert.deepEqual(runSelfChecks(DIR, () => ({ status: 0 })), []);
  assert.equal(runSelfChecks(DIR, () => ({ status: 1, stderr: 'boom' })).length, 4);
});

test('index invariant: no canonical record is added', () => {
  assert.deepEqual(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 }), []);
  assert.equal(checkIndexInvariant({ persistedRecords: 188, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 }).length, 1);
});
