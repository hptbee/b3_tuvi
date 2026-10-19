// Tests for validate-vn-editorial-adjudication.mjs. Run from the repository root:
// node --test docs/knowledge/research/vietnamese-editorial-adjudication-v1/validate-vn-editorial-adjudication.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateVnEditorialAdjudication, checkFiles, checkRecords, checkAiCases, checkLeadMarkdown, checkLeak, runSelfChecks, checkIndexInvariant } from './validate-vn-editorial-adjudication.mjs';
import { buildDecisionMatrix, WORKERS } from './build-integration.mjs';

const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));
const record = (over = {}) => ({ worker: 'a1', id: 'X', states: ['AI_SELECTED_PROVISIONAL'], implementationPermittedNow: 'NONE', strongestCounterargument: 'c', confidence: 'MEDIUM', ...over });

test('the committed packet passes (copyright guards skipped without text layers)', () => {
  assert.deepEqual(validateVnEditorialAdjudication(DIR, { t1TextPath: undefined, v1TextPath: undefined }), []);
});

test('files: CR, missing newline, invalid JSON, forbidden claims, images and validator names fail', () => {
  const d = tmp('vne-f-');
  fs.mkdirSync(path.join(d, 'a2-tuhoa'));
  const w = (n, s) => { const p = path.join(d, n); fs.writeFileSync(p, s); return p; };
  const files = [w('a.md', 'x\r\n'), w('b.md', 'no newline'), w('c.json', '{bad\n'), w('d.json', '{"humanDesigned": true}\n'), w('e.json', '{"publicRelease": "ALLOWED"}\n'),
    w('f.json', '{"recorded": "MET"}\n'), w('g.json', '{"humanGateUnchanged": false}\n'), w('h.json', '{"appliedToCalculation": true}\n'), w('i.png', 'x\n'), w('a2-tuhoa/validate-x.mjs', '\n')];
  const p = checkFiles(d, files).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /no trailing newline/, /invalid JSON/, /"humanDesigned": true/, /"publicRelease": "ALLOWED"/, /"recorded": "MET"/,
    /"humanGateUnchanged": false/, /"appliedToCalculation": true/, /binary source image/, /validator-named file/]) assert.match(p, re);
});

test('records: unknown state, missing states, bad permission, no counterargument and numeric confidence fail', () => {
  assert.deepEqual(checkRecords([record()]), []);
  const p = checkRecords([record({ states: ['HUMAN_VERIFIED'] }), record({ states: [] }), record({ implementationPermittedNow: 'NOW' }), record({ strongestCounterargument: '' }), record({ confidence: 0.8 })]).join('\n');
  for (const re of [/unknown state HUMAN_VERIFIED/, /no states/, /implementationPermittedNow NOW/, /no strongest counterargument/, /numeric confidence/]) assert.match(p, re);
});

test('AI-designed cases must each be labelled AI_DESIGNED_NOT_C9', () => {
  const d = tmp('vne-c-');
  for (const sub of ['a10-tuhoa-nham', 'a11-nc01']) fs.mkdirSync(path.join(d, sub));
  fs.writeFileSync(path.join(d, 'a10-tuhoa-nham/AI_DESIGNED_CASES.json'), JSON.stringify({ cases: [{ caseId: 'P1', label: 'AI_DESIGNED_NOT_C9' }] }));
  fs.writeFileSync(path.join(d, 'a11-nc01/AI_DESIGNED_CASES.json'), JSON.stringify({ cases: [{ caseId: 'N1', label: 'C9_HUMAN_DESIGNED' }] }));
  assert.deepEqual(checkAiCases(d), ['a11-nc01/AI_DESIGNED_CASES.json: case N1 not labelled AI_DESIGNED_NOT_C9']);
});

test('decision matrix: one disposition per backlog row from the assigned worker; a missing or foreign one fails', () => {
  const m = buildDecisionMatrix(DIR);
  assert.equal(m.rows.length, 92);
  assert.ok(m.rows.every((r) => r.humanGateUnchanged === true));
  const d = tmp('vne-m-');
  fs.cpSync(DIR, d, { recursive: true });
  const f = path.join(d, 'a7-variants/DECISIONS.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.dispositions.pop();
  fs.writeFileSync(f, JSON.stringify(j));
  assert.throws(() => buildDecisionMatrix(d), /no disposition for TXV-/);
  j.dispositions.push({ id: 'RP-01', disposition: 'VN_EDITORIAL_CHOICE', states: [], humanGateUnchanged: true });
  fs.writeFileSync(f, JSON.stringify(j));
  assert.throws(() => buildDecisionMatrix(d), /duplicate disposition|disposed by a7-variants/);
  assert.equal(WORKERS.length, 12);
});

test('Lead Markdown: positive claims, long Han runs and unresolved ids fail; negations and known ids pass', () => {
  const d = tmp('vne-l-');
  const f = path.join(d, 'X.md');
  const backlog = { rows: [{ id: 'HW-10', aliases: [] }, { id: 'RP-02', aliases: ['R-1'] }] };
  fs.writeFileSync(f, 'c7 is MET now.\nThe case is human-designed? no: it was marked human-designed.\n一二三四五六 quoted.\nSee RP-99.\n');
  const p = checkLeadMarkdown(d, [f], backlog).join('\n');
  for (const re of [/positive status claim in X.md:1/, /Han run of 6 characters in X.md:3/, /unresolved decision id RP-99 in X.md:4/]) assert.match(p, re);
  fs.writeFileSync(f, 'No gate is MET.\nThe 紫微斗數全書 title; 天府 or 左輔.\nHW-10.a and RP-02 resolve.\n');
  assert.deepEqual(checkLeadMarkdown(d, [f], backlog), []);
  // A negation only clears its own clause.
  fs.writeFileSync(f, 'c7 is MET; c9 stays NOT_MET.\n');
  assert.match(checkLeadMarkdown(d, [f], backlog).join('\n'), /positive status claim in X.md:1/);
  // Generated top-level JSON indexes are checked for source text too.
  fs.writeFileSync(f, 'ok\n');
  const j = path.join(d, 'INDEX.json');
  fs.writeFileSync(j, JSON.stringify({ topic: '一二三四五六' }) + '\n');
  assert.match(checkLeadMarkdown(d, [f, j], backlog).join('\n'), /Han run of 6 characters in INDEX.json/);
});

test('copyright guard, worker self-checks and the index invariant', () => {
  const d = tmp('vne-g-');
  const p = path.join(d, 'x.md');
  const layer = 'aa Một đoạn văn bản có bản quyền dài hơn mười sáu ký tự bb Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(p, 'Một đoạn văn bản có bản quyền\n');
  assert.match(checkLeak([p], layer, 'T1').join('\n'), /T1 text run/);
  fs.writeFileSync(p, 'Vân Đằng Thái Thứ Lang\n');
  assert.deepEqual(checkLeak([p], layer, 'T1'), []);
  assert.deepEqual(runSelfChecks(DIR, () => ({ status: 0 })), []);
  assert.ok(runSelfChecks(DIR, () => ({ status: 1 })).length >= 11);
  assert.equal(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 42 }).length, 1);
});
