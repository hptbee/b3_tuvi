// Tests for validate-domain-expansion.mjs. Run from the repository root:
// node --test docs/knowledge/research/domain-expansion-v1/validate-domain-expansion.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, checkPacket, runCounts } from './validate-domain-expansion.mjs';

test('the committed packet passes', () => {
  assert.deepEqual(checkPacket(DIR), []);
  assert.deepEqual(runCounts(DIR), []);
});

test('bad files and records fail', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dex-'));
  fs.writeFileSync(path.join(d, 'README.md'), 'x\r\n');
  const rec = { candidateId: 'A', part: 'P9', palace: 'nowhere', classification: 'APPROVED', line: 1.5, locators: [] };
  fs.writeFileSync(path.join(d, 'CANDIDATES.json'), JSON.stringify({ candidates: [rec, { ...rec }], approved: true, counts: {} }) + '\n');
  fs.writeFileSync(path.join(d, 'scan.pdf'), 'x\n');
  fs.writeFileSync(path.join(d, 'note.md'), '一二三四五六\n');
  const p = checkPacket(d).join('\n');
  for (const re of [/CR line ending/, /forbidden claim/, /unexpected file type/, /Han run of 6/, /duplicate candidateId/, /unknown palace/,
    /unknown part/, /unknown classification/, /non-integer line/, /no locators/, /counts.byClass/]) assert.match(p, re);
  assert.ok(runCounts(DIR, () => ({ status: 1 })).length === 1);
});

test('a SAFE candidate on a blocked operand or an unregistered edition fails', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dex-'));
  fs.writeFileSync(path.join(d, 'README.md'), 'x\n');
  const loc = { file: 'J3', line: 1, lfLineSha256: 'a'.repeat(64), lineChars: 1 };
  const safe = { candidateId: 'S', part: 'P2_conditional', palace: 'tai_bach', classification: 'SAFE_TO_PREPARE', line: 1, locators: [loc],
    operatorsNeeded: ['brightness (blocked)'], conditionTree: { op: 'and', items: [{ op: 'brightness', target: 'tai_bach', star: 'Tử Vi' }, { op: 'star_present', target: 'tai_bach', star: 'Hóa Kỵ' }] },
    reachability: { gainVsCurrent: 0 } };
  const doc = { sourceFiles: { J3: { witness: 'J3' } }, witnesses: { J2: { registered: true } }, candidates: [safe],
    counts: { candidates: 1, byClass: { SAFE_TO_PREPARE: 1, POLICY_BLOCKED: 0, HARM_BLOCKED: 0, INSUFFICIENT: 0 } }, leads: [{ leadId: 'L', status: 'EVIDENCE' }] };
  fs.writeFileSync(path.join(d, 'CANDIDATES.json'), JSON.stringify(doc) + '\n');
  const p = checkPacket(d).join('\n');
  for (const re of [/not on the registered edition/, /operator brightness not allowed/, /tu_hoa operand/, /blocked or undefined operand/, /not marked LEAD_NOT_EVIDENCE/]) assert.match(p, re);
});
