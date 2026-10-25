import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, relative } from 'node:path';
import { readFileSync } from 'node:fs';
import { HERE, ROOT, read, build, serialize, markdown } from './build.mjs';
import { validate } from './validate.mjs';
const authored = () => ({
  interactions: structuredClone(read(relative(ROOT, resolve(HERE, 'interactions.authored.json')))),
  formations: structuredClone(read(relative(ROOT, resolve(HERE, 'formations.authored.json'))))
});
const bad = (change, match) => { const docs = authored(); change(docs); assert.match(validate(docs).join('\n'), match); };
test('source-bound authored packet validates', () => assert.deepEqual(validate(), []));
test('regeneration matches both committed derived artifacts', () => {
  const doc = build();
  assert.equal(readFileSync(resolve(HERE, 'research-index.json'), 'utf8'), serialize(doc));
  assert.equal(readFileSync(resolve(HERE, 'REF001_MATRIX.md'), 'utf8'), markdown(doc));
});
test('cannot promote disputed interactions', () => bad(d => d.interactions.rules[0].expected.result = 'APPLIES', /expected drift/));
test('cannot drop inherited exclusion', () => bad(d => d.interactions.rules[0].exclusion = null, /exclusion drift/));
test('source text and hashes must agree with actual frozen lines', () => bad(d => d.interactions.rules[0].source.original += 'invented', /source|quotation|hash/i));
test('cannot fabricate relation from polarity', () => bad(d => d.interactions.rules[0].registryRelations[0].type = 'supports', /relation/i));
test('cannot drop a formation inventory row', () => bad(d => d.formations.inventory.pop(), /63 formation/));
test('cannot rewrite legacy source decisions', () => bad(d => d.formations.inventory[0].historicalEvidence.formulaComparison = 'CONFLICT', /historical evidence/));
test('cannot alter runtime snapshot from research', () => bad(d => d.formations.inventory[0].runtimeSnapshot.profile = 'invented', /runtime snapshot/));
test('cannot promote either blocked formation identity', () => {
  for (const id of ['P3-F-PT-REGISTRY', 'P3-F-TA-REGISTRY']) bad(d => d.formations.rules.find(r => r.id === id).expected.result = 'APPLIES', /guard violated|promoted/);
});
test('cannot fabricate classical formation citation', () => bad(d => d.formations.rules[0].sources[0].startLine += 1, /quotation|hash|range/));
test('cannot leave an executable research node without evidence', () => bad(d => d.formations.rules[0].nodeOrigins = [], /node evidence coverage/));
test('node evidence must resolve to supplied sources', () => bad(d => d.formations.rules[0].nodeOrigins[0].sourceIndexes = [999], /node source/));
test('cannot grant publication or expert-style source authentication', () => bad(d => d.formations.rules[0].sourceAuthentication = 'APPROVED', /unauthorized/));

test('node origin operator must match the research tree', () => bad(d => d.formations.rules[0].nodeOrigins[0].op = 'invented', /node source/));
