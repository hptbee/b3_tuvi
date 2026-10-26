import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build, HERE, ROOT, serialize, sha } from './build.mjs';
import { compact, materialize, semanticHash } from './compact.mjs';
import { validate } from './validate.mjs';
const expanded = build();
const encoded = compact(expanded);
const firstId = Object.keys(encoded.sourceUnits)[0];
const corrupt = (change, message) => { const doc = structuredClone(encoded); change(doc); assert.throws(() => materialize(doc, ROOT), message); };
test('reference artifact reconstructs every original field and byte from reviewed P4 baseline', () => {
  const result = materialize(encoded, ROOT);
  assert.deepEqual(result, expanded);
  assert.equal(serialize(result), serialize(expanded));
  // SHA of the complete 59,357-line b0e4b52 artifact; this change is storage-only.
  assert.equal(sha(serialize(result)), '07e4f8f224a3bdee6b60fcb650db46820d8c9f6fcf181df8c697447f722e1186');
  assert.deepEqual(validate(result), []);
});
test('deterministic encoding is smaller without dropping readable dossier citations', () => {
  assert.deepEqual(compact(expanded), encoded);
  assert.ok(Buffer.byteLength(serialize(encoded)) < Buffer.byteLength(serialize(expanded)) / 3);
  assert.deepEqual(encoded.dossiers.map(d => d.sections), expanded.dossiers.map(d => d.sections));
  assert.deepEqual(encoded.dossiers.map(d => d.gaps), expanded.dossiers.map(d => d.gaps));
  assert.equal(encoded.expandedSha256, semanticHash(expanded));
});
test('stale whole-file pins fail before dereferencing', () => corrupt(d => d.inputs[0].sha256 = '0'.repeat(64), /Input hash mismatch/));
test('JSON refs require a pinned file and an own-property target', () => {
  corrupt(d => d.methodResearch.path = 'docs/unpinned.json', /Unpinned reference/);
  corrupt(d => d.methodResearch.pointer = '/__proto__', /Missing reference target/);
});
test('valid but wrong JSON pointers fail target integrity checks', () => corrupt(d => d.sourceUnits[firstId].sourceUnit.pointer = '/units/1', /Reference target hash mismatch/));
test('line boundaries and exact quoted bytes are checked', () => {
  corrupt(d => d.sourceUnits[firstId].sourceEvidence.original.startLine = 0, /Invalid line range/);
  corrupt(d => d.sourceUnits[firstId].sourceEvidence.original.lfSha256 = '0'.repeat(64), /Line hash mismatch/);
});
test('removing evidence or changing non-reference metadata fails whole-expansion integrity', () => {
  corrupt(d => d.p3Interactions.pop(), /Expanded semantic hash mismatch/);
  corrupt(d => d.dossiers[0].method = 'SELECTED', /Expanded semantic hash mismatch/);
});
test('unknown encoding, duplicate pins and escaping paths fail closed', () => {
  corrupt(d => d.encoding = 'unknown', /Unsupported compact/);
  corrupt(d => d.inputs.push(d.inputs[0]), /Duplicate input pin/);
  corrupt(d => d.inputs[0].path = '../outside.json', /escapes allowed/);
});

for (const flag of ['--expanded', '--materialize']) test(`CLI ${flag} drains the complete JSON through piped stdout`, () => {
  const captured = execFileSync(process.execPath, [resolve(HERE, 'build.mjs'), flag], { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 });
  assert.equal(captured.length, 1979152);
  assert.equal(sha(captured), '07e4f8f224a3bdee6b60fcb650db46820d8c9f6fcf181df8c697447f722e1186');
  assert.deepEqual(JSON.parse(captured), expanded);
});
