// Tests for validate-human-review-preparation.mjs. Run from the repository root:
// node --test docs/knowledge/research/human-review-preparation-v1/validate-human-review-preparation.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, DOSSIERS, validateHumanReviewPreparation, checkFiles, checkStateVocabulary, checkGates, checkLeadMarkdown, checkLeak, runSelfChecks, checkIndexInvariant, WORKERS } from './validate-human-review-preparation.mjs';
import { buildPriorityMatrix } from './build-priority-matrix.mjs';

const readiness = JSON.parse(fs.readFileSync('docs/knowledge/research/citation-readiness-v1/source-review-readiness/READINESS.json', 'utf8'));
const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));

function copyDossiers() {
  const d = tmp('hrp-g-');
  for (const [f] of DOSSIERS) { fs.mkdirSync(path.join(d, path.dirname(f)), { recursive: true }); fs.copyFileSync(path.join(DIR, f), path.join(d, f)); }
  return d;
}
const edit = (d, f, fn) => { const p = path.join(d, f); const j = JSON.parse(fs.readFileSync(p, 'utf8')); fn(j); fs.writeFileSync(p, JSON.stringify(j)); };

test('the committed packet passes (copyright guards skipped without text layers)', () => {
  assert.deepEqual(validateHumanReviewPreparation(DIR, { t1TextPath: undefined, v1TextPath: undefined }), []);
});

test('files: CR, missing newline, invalid JSON, forbidden claims, images and validator names fail', () => {
  const d = tmp('hrp-f-');
  fs.mkdirSync(path.join(d, 'nc01-review'));
  const w = (n, s) => { const p = path.join(d, n); fs.writeFileSync(p, s); return p; };
  const files = [w('a.md', 'x\r\n'), w('b.md', 'no newline'), w('c.json', '{bad\n'), w('d.json', '{"selected": true}\n'), w('e.json', '{"releaseAuthorized": "YES"}\n'),
    w('f.json', '{"newStatus": "MET"}\n'), w('g.png', 'x\n'), w('nc01-review/x.test.mjs', '\n')];
  const p = checkFiles(d, files).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /no trailing newline/, /invalid JSON/, /forbidden claim "selected": true/, /forbidden claim "releaseAuthorized": "YES"/, /forbidden claim "newStatus": "MET"/, /binary source image/, /validator-named file/]) assert.match(p, re);
});

test('negations and vocabulary lists are not forbidden claims', () => {
  const d = tmp('hrp-n-');
  const f = path.join(d, 'ok.json');
  fs.writeFileSync(f, '{"selected": false, "neverClaimed": ["SOURCE_VERIFIED", "RELEASE_AUTHORIZED"], "releaseAuthorized": "NO", "MET": 0}\n');
  assert.deepEqual(checkFiles(d, [f]).filter((x) => !x.startsWith('missing')), []);
});

test('state vocabulary: an unknown *_PENDING state fails', () => {
  const d = tmp('hrp-s-');
  const f = path.join(d, 's.json');
  fs.writeFileSync(f, '{"states": ["HUMAN_REVIEW_PENDING", "APPROVAL_PENDING"]}\n');
  assert.match(checkStateVocabulary(d, [f]).join('\n'), /unknown workflow state APPROVAL_PENDING/);
});

test('gates: a promoted or MET gate, or a wrong candidate, fails', () => {
  const d = copyDossiers();
  assert.deepEqual(checkGates(d, readiness), []);
  edit(d, DOSSIERS[0][0], (j) => { j.gates.c7.recorded = 'MET'; });
  edit(d, DOSSIERS[1][0], (j) => { j.gates.c9.recorded = 'PARTLY'; j.identity.candidateId = 'NC-02'; });
  const p = checkGates(d, readiness).join('\n');
  for (const re of [/gate c7 recorded MET/, /gate c7 is MET/, /gate c9 recorded PARTLY/, /candidateId is NC-02/]) assert.match(p, re);
});

test('priority matrix: every row has a known state and owner, batch-1 ids resolve, nothing is eligible', () => {
  const m = buildPriorityMatrix(DIR);
  assert.equal(m.counts.eligibleCandidates, 0);
  assert.ok(m.rows.every((r) => r.grantsNothing === true && r.states.length > 0));
  assert.equal(new Set(m.rows.map((r) => r.id)).size, m.rows.length);
  for (const req of Object.values(m.sourceReviewBatch1)) for (const { id } of req) assert.ok(m.rows.some((r) => r.id === id), id);
});

test('copyright guard: a shared 16-character run fails; allow-listed names do not', () => {
  const d = tmp('hrp-c-');
  const p = path.join(d, 'x.md');
  const layer = 'aa Một đoạn văn bản có bản quyền dài hơn mười sáu ký tự bb Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(p, 'Một đoạn văn bản có bản quyền\n');
  assert.match(checkLeak([p], layer, 'T1').join('\n'), /T1 text run/);
  fs.writeFileSync(p, 'Vân Đằng Thái Thứ Lang\n');
  assert.deepEqual(checkLeak([p], layer, 'T1'), []);
});

test('worker self-checks and the index invariant', () => {
  assert.deepEqual(runSelfChecks(DIR, () => ({ status: 0 })), []);
  assert.equal(runSelfChecks(DIR, () => ({ status: 1 })).length, WORKERS.length);
  assert.equal(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 42 }).length, 1);
});

test('Lead Markdown: positive claims, long Han runs and unresolved ids fail; negations, titles and known ids pass', () => {
  const d = tmp('hrp-m-');
  const f = path.join(d, 'X.md');
  const matrix = { rows: [{ id: 'HW-10', aliases: [] }, { id: 'RP-02', aliases: ['R-1'] }] };
  fs.writeFileSync(f, 'c7 is MET now.\nStatus: SOURCE_VERIFIED\n一二三四五六 quoted.\nSee ZZ and RP-99.\n');
  const p = checkLeadMarkdown(d, [f], matrix).join('\n');
  for (const re of [/positive status claim in X.md:1/, /positive status claim in X.md:2/, /Han run of 6 characters in X.md:3/, /unresolved decision id RP-99 in X.md:4/]) assert.match(p, re);
  fs.writeFileSync(f, 'No gate is MET.\nThe 紫微斗數全書 title; 天府 or 左輔.\nHW-10.a, RP-02 and R-1 resolve.\n');
  assert.deepEqual(checkLeadMarkdown(d, [f], matrix), []);
});

test('a non-null selectedOutcome is a forbidden claim; null is not', () => {
  const d = tmp('hrp-o-');
  const bad = path.join(d, 'a.json'), ok = path.join(d, 'b.json');
  fs.writeFileSync(bad, '{"selectedOutcome": "A1"}\n');
  fs.writeFileSync(ok, '{"selectedOutcome": null}\n');
  assert.match(checkFiles(d, [bad]).join('\n'), /forbidden claim "selectedOutcome": "/);
  assert.deepEqual(checkFiles(d, [ok]).filter((x) => !x.startsWith('missing')), []);
});
