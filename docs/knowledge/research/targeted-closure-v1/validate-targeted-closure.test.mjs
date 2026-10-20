// Tests for validate-targeted-closure.mjs. Run from the repository root:
// node --test docs/knowledge/research/targeted-closure-v1/validate-targeted-closure.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, WORKERS, validateTargetedClosure, checkFiles, checkOutcomes, checkLeak, runSelfChecks } from './validate-targeted-closure.mjs';

const tmp = (p) => fs.mkdtempSync(path.join(os.tmpdir(), p));

test('the committed packet passes (copyright guards skipped without text layers)', () => {
  assert.deepEqual(validateTargetedClosure(DIR, { t1TextPath: undefined, v1TextPath: undefined }), []);
});

test('files: CR, newline, JSON, forbidden claims, Han runs, scans and validator names fail', () => {
  const d = tmp('tc-f-');
  fs.mkdirSync(path.join(d, 'r2-tuhoa'));
  const w = (n, s) => { const p = path.join(d, n); fs.writeFileSync(p, s); return p; };
  const files = [w('a.md', 'x\r\n'), w('b.md', 'no newline'), w('c.json', '{bad\n'), w('d.json', '{"applied": true}\n'), w('e.json', '{"publicRelease": "ALLOWED"}\n'),
    w('f.md', '一二三四五六\n'), w('g.pdf', 'x\n'), w('r2-tuhoa/x.test.mjs', '\n')];
  const p = checkFiles(d, files).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /no trailing newline/, /invalid JSON/, /"applied": true/, /"publicRelease": "ALLOWED"/, /Han run of 6/, /unexpected file type/, /validator-named file/]) assert.match(p, re);
  assert.deepEqual(checkFiles(d, [w('ok.md', 'Tiêu đề 紫微斗數全書, 天府 or 左輔.\n')]).filter((x) => !x.startsWith('missing')), []);
});

test('outcomes: an unknown state fails; contract states pass', () => {
  const d = tmp('tc-o-');
  const f = path.join(d, 'x.json');
  fs.writeFileSync(f, '{"outcome": "NO_NEW_EVIDENCE", "states": ["AI_SELECTED_PROVISIONAL", "REQUIRES_POLICY_CHANGE"]}\n');
  assert.deepEqual(checkOutcomes(d, [f]), []);
  fs.writeFileSync(f, '{"outcome": "NO_LONGER_DISPUTED"}\n');
  assert.match(checkOutcomes(d, [f]).join('\n'), /unknown outcome NO_LONGER_DISPUTED/);
});

test('copyright guard and worker self-checks', () => {
  const d = tmp('tc-g-');
  const p = path.join(d, 'x.md');
  const layer = 'aa Một đoạn văn bản có bản quyền dài hơn mười sáu ký tự bb Vân Đằng Thái Thứ Lang';
  fs.writeFileSync(p, 'Một đoạn văn bản có bản quyền\n');
  assert.match(checkLeak([p], layer, 'T1').join('\n'), /T1 text run/);
  fs.writeFileSync(p, 'Vân Đằng Thái Thứ Lang\n');
  assert.deepEqual(checkLeak([p], layer, 'T1'), []);
  assert.deepEqual(runSelfChecks(DIR, () => ({ status: 0 })), []);
  assert.ok(runSelfChecks(DIR, () => ({ status: 1 })).length >= 1);
  assert.equal(WORKERS.length, 6);
});
