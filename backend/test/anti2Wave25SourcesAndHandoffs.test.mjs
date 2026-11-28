// Research-only Wave 25 Workstreams F & G (F01-F08, G01-G06) selective sources, paleography & reconciliation suite.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ALLOWED_OWNED_PATHS,
  assert21GovernanceLocks,
  checkGitScopePaths,
  checkOwnedGitScopeNulDelimited,
  isOwnedFilePath,
  MAX_JSON_LINES,
  PACKAGE_JSON_PATH,
  parsePorcelainV1ZStrict,
  README_PATH,
  REPO_ROOT,
  verifyWave25SourcesAndHandoffs,
  WS_F_MD_PATH,
  WS_G_MD_PATH,
} from '../../docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 25 (Workstreams F & G: F01-F08, G01-G06) — Selective Sources, Paleography & Cross-PR Handoffs', () => {
  it('passes F01-F08 & G01-G06 checks, <4500L JSON, 23 anchors, 14 blocked editions, 6 paleo packets, and 19 Bac Phai unresolved slots', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave25SourcesAndHandoffs({ strictPrScope: false });
    assert.equal(res.ok, true);
    assert.equal(res.strictPrScope, false);
    assert.equal(res.gitScopeGuardPassed, null);
    assert.equal(res.lineCount < MAX_JSON_LINES, true);
    assert.equal(res.pinnedAnchorsCount, 23);
    assert.equal(res.blockedEditionsCount, 14);
    assert.equal(res.paleoPacketsCount, 6);
    assert.equal(res.unresolvedBacPhaiSlotsCount, 19);
    assert.equal(res.reopenedTotal, 0);
    assert.equal(res.changedGatesCount, 4);
    assert.equal(res.reconciledAnti2PrsCount, 4);
    assert.equal(res.anti1HandoffsCount, 5);
    assert.equal(res.anti3HandoffsCount, 5);
    assert.equal(res.testSuitesHandedOffCount, 4);
  });

  it('enforces all 21 fail-closed governance locks, SHA pins, 7-layer guard, and 335/334 non-reopen preservation', () => {
    const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const wsFMd = fs.readFileSync(WS_F_MD_PATH, 'utf8');
    const wsGMd = fs.readFileSync(WS_G_MD_PATH, 'utf8');

    assert21GovernanceLocks(doc, 'root');
    assert21GovernanceLocks(doc.governance, 'governance');
    assert21GovernanceLocks(doc.workstreamFSelectiveSources.governanceLocks, 'wsF');
    assert21GovernanceLocks(doc.workstreamGHandoffsReconciliation.governanceLocks, 'wsG');

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(wsFMd.includes(doc.packageSha256), true);
    assert.equal(wsGMd.includes(doc.packageSha256), true);

    const g05 = doc.workstreamGHandoffsReconciliation.g05ToG06FinalAccountingAndSevenLayerGuard;
    assert.equal(g05.finalAccountingOnAd32ee8f.historicalCumulativeDistinctResearchScope, 335);
    assert.equal(g05.finalAccountingOnAd32ee8f.activeEligibleResearchScope, 334);
    assert.equal(g05.finalAccountingOnAd32ee8f.zeroReintroductionOf339Confirmed, true);
    assert.equal(g05.sevenLayerDistinctionGuard.runtimeServed, 'NOT_VERIFIED');
    assert.equal(g05.sevenLayerDistinctionGuard.deployed, 'NOT_VERIFIED');
    assert.equal(g05.sevenLayerDistinctionGuard.claimedReleasedDelta, 0);
  });

  it('parsePorcelainV1ZStrict, isOwnedFilePath, checkGitScopePaths, and checkOwnedGitScopeNulDelimited fail closed', () => {
    const owned0 = [...ALLOWED_OWNED_PATHS][0];
    assert.equal(isOwnedFilePath(owned0), true);
    assert.equal(isOwnedFilePath('backend/src/engine/tuviRules.mjs'), false);
    assert.equal(isOwnedFilePath('docs/engineering/TEST_FIXTURES.md'), false);
    assert.equal(isOwnedFilePath(''), false);

    assert.deepEqual(
      parsePorcelainV1ZStrict(`?? ${owned0}\0R  new/a.md\0old/b.md\0`),
      [owned0, 'new/a.md', 'old/b.md'],
    );
    assert.throws(() => parsePorcelainV1ZStrict('R  new/a.md\0'), /Missing strict R\/C p2 path/);
    assert.throws(() => parsePorcelainV1ZStrict('C  new/a.md\0\0'), /Missing strict R\/C p2 path/);
    assert.throws(() => parsePorcelainV1ZStrict('??'), /Malformed porcelain-z entry/);

    assert.deepEqual(
      checkGitScopePaths({ diffPaths: [owned0], dirtyPaths: ['backend/test/anti2Wave25SourcesAndHandoffs.test.mjs'] }),
      { clean: true, diffCount: 1, dirtyCount: 1 },
    );
    assert.throws(() => checkGitScopePaths({ diffPaths: ['backend/src/x.js'], dirtyPaths: [] }), /Unexpected committed path/);
    assert.throws(() => checkGitScopePaths({ diffPaths: [], dirtyPaths: ['docs/engineering/TEST_FIXTURES.md'] }), /Unexpected working-tree path/);

    assert.throws(() => checkOwnedGitScopeNulDelimited({ baseRef: 'refs/heads/nonexistent-branch-xyz' }));
  });

  it('verify.mjs --check CLI exits 0 cleanly', () => {
    const out = execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/archives-wave25-sources-and-handoffs/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    assert.match(out, /^PASS Wave 25 WS-F\+G check:/);
  });
});
