// Tests for validate-citation-readiness.mjs. Run from the repository root:
// node --test docs/knowledge/research/citation-readiness-v1/validate-citation-readiness.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateCitationReadiness, checkFiles, checkCoverage, checkStatuses, checkLeak, runSelfChecks, checkIndexInvariant } from './validate-citation-readiness.mjs';

const clone = (x) => JSON.parse(JSON.stringify(x));
const inventory = JSON.parse(fs.readFileSync('docs/knowledge/research/source-reproducibility-v3/quotation-rights/QUOTATION_INVENTORY.json', 'utf8'));
const repinMap = JSON.parse(fs.readFileSync('docs/knowledge/research/source-reproducibility-v3/repin-850734/REPIN_MAP.json', 'utf8'));

function copyPacket() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crv1-'));
  for (const sub of ['quotation-classification', 'repin-adjudication', 'source-review-readiness', 'semantic-adjudication']) {
    fs.mkdirSync(path.join(d, sub), { recursive: true });
  }
  for (const f of ['quotation-classification/REMEDIATION_MATRIX.json', 'repin-adjudication/REPIN_ADJUDICATION.json', 'source-review-readiness/READINESS.json', 'semantic-adjudication/ADJUDICATION_QUESTIONS.json']) {
    fs.copyFileSync(path.join(DIR, f), path.join(d, f));
  }
  return d;
}
const edit = (d, f, fn) => { const p = path.join(d, f); const j = JSON.parse(fs.readFileSync(p, 'utf8')); fn(j); fs.writeFileSync(p, JSON.stringify(j)); };

test('the committed packet passes (copyright guards skipped without text layers)', () => {
  assert.deepEqual(validateCitationReadiness(DIR, { t1TextPath: undefined, v1TextPath: undefined }), []);
});

test('files: CR, missing newline, invalid JSON, verification or release claims, images and validator names fail', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crv1f-'));
  fs.mkdirSync(path.join(d, 'rights-readiness'));
  const w = (n, s) => { const p = path.join(d, n); fs.writeFileSync(p, s); return p; };
  const files = [w('a.md', 'x\r\n'), w('b.md', 'no newline'), w('c.json', '{bad\n'), w('d.json', '{"status": "SOURCE_VERIFIED"}\n'), w('e.json', '{"releaseAuthorized": "YES"}\n'), w('f.png', 'x\n'), w('rights-readiness/validate-x.mjs', '\n')];
  const p = checkFiles(d, files).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /no trailing newline/, /invalid JSON/, /verification claimed/, /release authorized/, /binary source image/, /validator-named file/]) assert.match(p, re);
});

test('coverage: missing, extra or duplicate quotation ids and re-pin drift fail', () => {
  const d = copyPacket();
  assert.deepEqual(checkCoverage(d, inventory, repinMap), []);
  edit(d, 'quotation-classification/REMEDIATION_MATRIX.json', (j) => { j.rows.pop(); j.rows.push(clone(j.rows[0])); delete j.rows[1].strategy; });
  edit(d, 'repin-adjudication/REPIN_ADJUDICATION.json', (j) => { j.entries.pop(); });
  const p = checkCoverage(d, inventory, repinMap).join('\n');
  for (const re of [/duplicate ids/, /ids differ from the v3 inventory/, /missing strategy or rule/, /entries vs/]) assert.match(p, re);
});

test('statuses: eligibility, MET c7/c9 without a human process, and a selected outcome fail', () => {
  const d = copyPacket();
  assert.deepEqual(checkStatuses(d), []);
  edit(d, 'source-review-readiness/READINESS.json', (j) => { j.candidates[0].eligible = true; j.candidates[1].gates.c7.recorded = 'MET'; });
  edit(d, 'semantic-adjudication/ADJUDICATION_QUESTIONS.json', (j) => { j.questions[0].decisionTable = [{ outcome: 'x', selected: true }]; });
  const p = checkStatuses(d).join('\n');
  for (const re of [/marked eligible/, /c7 recorded MET/, /selects an outcome/]) assert.match(p, re);
});

test('copyright guard: a shared 16-character run fails; allow-listed names do not', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'crv1c-'));
  const p = path.join(d, 'x.md');
  const layer = 'aa Một đoạn văn bản có bản quyền dài hơn mười sáu ký tự bb Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(p, 'Một đoạn văn bản có bản quyền\n');
  assert.match(checkLeak([p], layer, 'T1').join('\n'), /T1 text run/);
  fs.writeFileSync(p, 'Vân Đằng Thái Thứ Lang\n');
  assert.deepEqual(checkLeak([p], layer, 'T1'), []);
});

test('worker self-checks and the index invariant', () => {
  assert.deepEqual(runSelfChecks(DIR, () => ({ status: 0 })), []);
  assert.equal(runSelfChecks(DIR, () => ({ status: 1 })).length, 3);
  assert.equal(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 42 }).length, 1);
});
