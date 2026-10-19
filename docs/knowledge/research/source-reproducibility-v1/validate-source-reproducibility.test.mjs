// Tests for validate-source-reproducibility.mjs. Run from the repository root:
// node --test docs/knowledge/research/source-reproducibility-v1/validate-source-reproducibility.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DIR, validateSourceReproducibility, checkFiles, checkInventory, checkOutcomes, checkIndexInvariant } from './validate-source-reproducibility.mjs';

const J = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const matrix = JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json', 'utf8'));

test('the committed addendum passes', () => {
  assert.deepEqual(validateSourceReproducibility(), []);
});

test('files: missing files, CR, invalid JSON and verification claims are rejected', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'srv1-'));
  fs.writeFileSync(path.join(d, 'a.md'), 'x\r\n');
  fs.writeFileSync(path.join(d, 'b.json'), '{bad');
  fs.writeFileSync(path.join(d, 'c.json'), '{"SOURCE_VERIFIED": true}');
  const p = checkFiles(d).join('\n');
  for (const re of [/missing required file/, /CR line ending/, /invalid JSON/, /verification claimed/]) assert.match(p, re);
});

test('inventory: count, states, sources, hashes, T1 text, repo references and matrix references are enforced', () => {
  const inv = J('SCRATCH_ROW_INVENTORY.json'), reg = J('SOURCE_REFERENCE_REGISTRY.json');
  assert.deepEqual(checkInventory(inv, reg, matrix), []);
  const bad = clone(inv);
  bad.rows.pop();
  bad.rows[0].state = 'VERIFIED';
  bad.rows[1].sourceRegistryId = 'SRC-NOWHERE';
  bad.rows[2].quoteSha256 = 'abc';
  const t1 = bad.rows.find((r) => r.witness === 'T1'); t1.quote = 'copyrighted text';
  const rep = bad.rows.find((r) => r.state === 'REPRODUCIBLE_IN_REPO_EXACT'); delete rep.repoReproduction;
  bad.rows[3].matrixRef = { ...bad.rows[3].matrixRef, field: 'comparisonEvidence[999]' };
  const p = checkInventory(bad, reg, matrix).join('\n');
  for (const re of [/expected 111 unique rows/, /invalid state VERIFIED/, /unknown source SRC-NOWHERE/, /sha256 quote hash/, /carries T1 quote text/, /without a reference/, /does not resolve/]) assert.match(p, re);
});

test('outcomes: R10 must stay open, Source Review blocked, request ids unique', () => {
  const r10 = J('R10_REEXAMINATION.json'), bl = J('SOURCE_REVIEW_BLOCKERS.json'), hw = J('HUMAN_VERIFICATION_REQUESTS.json');
  assert.deepEqual(checkOutcomes(r10, bl, hw), []);
  const hw2 = clone(hw); hw2.requests.push(clone(hw2.requests[0]));
  const bl2 = clone(bl); bl2.overall = 'READY'; bl2.candidates[0].eligible = true;
  const p = checkOutcomes({ ...r10, outcome: 'RESOLVED' }, bl2, hw2).join('\n');
  for (const re of [/R10: outcome must stay OPEN/, /must stay BLOCKED/, /marked eligible/, /duplicate request ids/]) assert.match(p, re);
});

test('index invariant: the addendum adds no canonical records', () => {
  assert.deepEqual(checkIndexInvariant({ persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 }), []);
  assert.equal(checkIndexInvariant({ persistedRecords: 188, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 }).length, 1);
});
