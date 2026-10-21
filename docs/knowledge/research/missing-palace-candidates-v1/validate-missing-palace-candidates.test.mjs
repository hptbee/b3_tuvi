// Tests for validate-missing-palace-candidates.mjs. Run from the repository root:
// node --test docs/knowledge/research/missing-palace-candidates-v1/validate-missing-palace-candidates.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, checkPacket, runCounts } from './validate-missing-palace-candidates.mjs';

test('the committed packet passes', () => {
  assert.deepEqual(checkPacket(DIR), []);
  assert.deepEqual(runCounts(DIR), []);
});

test('bad files and records fail', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'mpc-'));
  fs.writeFileSync(path.join(d, 'README.md'), 'x\r\n');
  const rec = { candidateId: 'A', palace: 'menh', classification: 'APPROVED', line: 1.5 };
  fs.writeFileSync(path.join(d, 'CANDIDATES.json'), JSON.stringify({ candidates: [rec, { ...rec }], approved: true }) + '\n');
  fs.writeFileSync(path.join(d, 'scan.pdf'), 'x\n');
  fs.writeFileSync(path.join(d, 'note.md'), '一二三四五六\n');
  const p = checkPacket(d).join('\n');
  for (const re of [/CR line ending/, /forbidden claim/, /unexpected file type/, /Han run of 6/, /duplicate candidateId/, /unknown palace/, /unknown classification/, /non-integer line/]) assert.match(p, re);
  assert.ok(runCounts(DIR, () => ({ status: 1 })).length === 1);
});
