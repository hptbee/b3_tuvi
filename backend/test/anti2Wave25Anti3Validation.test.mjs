import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_JSON_LINES,
  checkGitScopeClean,
  checkGitScopePaths,
  isOwnedFilePath,
  parsePorcelainV1Z,
  verifyWave25Anti3Validation,
} from '../../docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs';

test('Wave 25 Workstream E independent validation of Anti 3 Wave 24 engines verifies cleanly and stays INERT/WITHHELD', () => {
  const res = verifyWave25Anti3Validation({ strictPrScope: false });
  assert.equal(res.ok, true);
  assert.equal(res.strictPrScope, false);
  assert.equal(res.gitScopeGuardPassed, null);
  assert.equal(res.ownedFilesCount, 6);
  assert.ok(res.jsonLineCount < MAX_JSON_LINES);
  assert.match(res.packageSha256, /^[a-f0-9]{64}$/);
  assert.equal(res.e01Combo22BypassReproduced, false);
  assert.equal(res.e01HistoricalBypassReceiptPreserved, true);
  assert.equal(res.e01Post1009D3ClosedDefaultVerified, true);
  assert.equal(res.e02Combo46ParityVerified, true);
  assert.equal(res.e03Combo01HoaLinhOmissionReproduced, true);
  assert.equal(res.e04Catalog63Total, 63);
  assert.equal(res.e05TuHoaTotalSlots, 400);
  assert.equal(res.e05KhamThienAttested, 21);
  assert.equal(res.e06WanliTotalRecords, 44);
  assert.equal(res.e07WpqContractsCount, 8);
  assert.equal(res.e08AxesCount, 7);
  assert.equal(res.e08RulesCount, 18);
  assert.equal(res.committedGoldenCorpusTotal, 106);
  assert.equal(res.wave25NonDuplicateGoldenAdditionsCount, 10);
});

test('parsePorcelainV1Z, checkGitScopePaths, and checkGitScopeClean fail closed without depending on live origin/main', () => {
  const valid = parsePorcelainV1Z('?? docs/engineering/release-preparation/advanced-wave25-anti3-validation/README.md\0R  a.md\0b.md\0');
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.dirtyPaths, [
    'docs/engineering/release-preparation/advanced-wave25-anti3-validation/README.md',
    'a.md',
    'b.md',
  ]);

  assert.equal(parsePorcelainV1Z('R  a.md\0').ok, false);
  assert.equal(parsePorcelainV1Z('C  a.md\0\0').ok, false);
  assert.equal(parsePorcelainV1Z('??').ok, false);

  assert.equal(isOwnedFilePath('docs/engineering/release-preparation/advanced-wave25-anti3-validation/README.md'), true);
  assert.equal(isOwnedFilePath('backend/src/engine/tuviRules.mjs'), false);
  assert.equal(isOwnedFilePath('docs/engineering/TEST_FIXTURES.md'), false);

  assert.deepEqual(
    checkGitScopePaths({
      diffPaths: ['docs/engineering/release-preparation/advanced-wave25-anti3-validation/verify.mjs'],
      dirtyPaths: ['backend/test/anti2Wave25Anti3Validation.test.mjs'],
    }),
    { clean: true, diffCount: 1, dirtyCount: 1 }
  );
  assert.equal(
    checkGitScopePaths({
      diffPaths: ['backend/src/engine/tuviRules.mjs'],
      dirtyPaths: [],
    }),
    false
  );
  assert.equal(
    checkGitScopePaths({
      diffPaths: [],
      dirtyPaths: ['docs/engineering/TEST_FIXTURES.md'],
    }),
    false
  );

  assert.throws(() => checkGitScopeClean({ baseRef: 'refs/heads/nonexistent-branch-xyz' }));
});
