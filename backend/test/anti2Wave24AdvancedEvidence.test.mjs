import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyWave24AdvancedEvidence } from '../../docs/engineering/release-preparation/advanced-wave24-evidence-and-witnesses/verify.mjs';

test('Wave 24 Workstream D advanced evidence, 7-axis witnesses, and golden corpus verify cleanly and remain INERT/WITHHELD', () => {
  const res = verifyWave24AdvancedEvidence();
  assert.equal(res.ok, true);
  assert.equal(res.gitScopeGuardPassed, true);
  assert.equal(res.ownedFilesCount, 6);
  assert.equal(res.specsAudited, 14);
  assert.equal(res.validatedAsts, 42);
  assert.equal(res.executedW23Witnesses, 30);
  assert.equal(res.d02DiscriminatingWitnesses, 12);
  assert.equal(res.khamThienAttested, 21);
  assert.equal(res.khamThienUnresolved, 19);
  assert.equal(res.axesCount, 7);
  assert.equal(res.rulesCount, 18);
  assert.equal(res.committedGoldenCorpusTotal, 106);
  assert.equal(res.wave24RepresentativeCorpusCount, 15);
  assert.match(res.packageSha256, /^[a-f0-9]{64}$/);
});
