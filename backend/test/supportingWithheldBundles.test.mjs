import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Supporting withheld review preflight bundles match exact ai-release-ledger digests and keep :1 held', () => {
  const bundles = readJson('docs/engineering/release-preparation/supporting-withheld-review-bundles/review-bundles.json');
  const ledger = readJson('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json');
  const release = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');

  const ledgerMap = new Map(ledger.entries.map(r => [r.starId, r]));
  const releaseMap = new Map(release.candidates.map(r => [r.candidateId, r]));

  assert.equal(bundles.eligibleCandidates.length, 3);
  assert.equal(bundles.heldCandidates.length, 1);

  for (const item of bundles.eligibleCandidates) {
    const l = ledgerMap.get(item.candidateId);
    const rel = releaseMap.get(item.candidateId);
    assert.ok(l, `Missing ledger entry ${item.candidateId}`);
    assert.ok(rel, `Missing v3-release entry ${item.candidateId}`);
    assert.equal(rel.publication, 'released');
    assert.equal(l.contentDigest, item.contentDigest, `Digest mismatch for ${item.unitId}`);
  }
  for (const item of bundles.heldCandidates) {
    const l = ledgerMap.get(item.candidateId);
    const rel = releaseMap.get(item.candidateId);
    assert.ok(l, `Missing ledger entry ${item.candidateId}`);
    assert.ok(rel, `Missing v3-release entry ${item.candidateId}`);
    assert.equal(rel.publication, 'withheld');
    assert.equal(l.contentDigest, item.contentDigest, `Digest mismatch for ${item.unitId}`);
  }

  const held = bundles.heldCandidates[0];
  assert.equal(held.unitId, 'P2:loc_ton:dien_trach:1');
  assert.equal(held.action, 'HOLD_DO_NOT_SUBMIT');
  assert.deepEqual(held.supersededBy, ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3']);

  assert.equal(bundles.bundlePrepared, true);
  assert.equal(bundles.citationsVerified, true);
  assert.deepEqual(bundles.availableSwarmModelsChecked.policyAuthorizedModels, [
    'claude-opus-5-5',
    'claude-sonnet-5-5',
    'claude-fable-5-1',
    'claude-fable-5-2',
    'gemini-4-carbon-medium',
    'gemini-4-carbon-high',
    'gemini-4-hydrogen-high',
  ]);
  assert.equal(bundles.availableSwarmModelsChecked.escalationProfileRegistered, 'carbon-medium-escalation');
  assert.equal(bundles.availableSwarmModelsChecked.defaultProfileRegistered, 'carbon-high-editorial');
  for (const item of bundles.eligibleCandidates) {
    assert.equal(item.bundlePrepared, true);
    assert.equal(item.citationsVerified, true);
    const localBundle = path.join(ROOT, '.b3/ai-review/v3', `${item.candidateId}.json`);
    if (fs.existsSync(localBundle)) {
      const parsed = JSON.parse(fs.readFileSync(localBundle, 'utf8'));
      assert.equal(parsed.contentDigest, item.contentDigest);
    }
  }
});
