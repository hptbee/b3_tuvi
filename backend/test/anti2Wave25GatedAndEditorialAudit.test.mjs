// Research-only Wave 25 Workstreams C & D (C01-C10, D01-D06) audit & governance regression suite.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  EDITORIAL_MD_PATH,
  GATED_MD_PATH,
  MAX_JSON_LINES,
  OWNED_FILES_REL,
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  checkOwnedGitScopeNulDelimited,
  isAllowedWave25Path,
  parsePorcelainV1ZStrict,
  verifyWave25GatedAndEditorialAudit,
} from '../../docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 25 (Workstreams C & D: C01-C10, D01-D06) — 184 Gated Release Prep & Beyond-91 P2 Audit', () => {
  it('passes C01-C10, D01-D06, pin integrity, < 4500L JSON, and 116 beyond-91 P2 checks', () => {
    const selfBuf = fs.readFileSync(__filename);
    assert.equal(selfBuf.includes(0x0d), false);
    assert.equal(selfBuf.at(-1), 0x0a);
    assert.notEqual(selfBuf.at(-2), 0x0a);

    const res = verifyWave25GatedAndEditorialAudit();
    assert.equal(res.ok, true);
    assert.equal(res.jsonLineCount < MAX_JSON_LINES, true);
    assert.equal(res.pinnedInputsCount, 14);
    assert.equal(res.gated184Cells, 184);
    assert.equal(res.domainGated105, 105);
    assert.equal(res.temporalD7_29, 29);
    assert.equal(res.humanPlateNaj_27, 27);
    assert.equal(res.rightsPrimary_23, 23);
    assert.equal(res.unreleasedActive_301, 301);
    assert.equal(res.haoCells_22, 22);
    assert.equal(res.wave18SourceReady_6, 6);
    assert.equal(res.w21Alternatives_5, 5);
    assert.equal(res.tier1SubmissionUnits_33, 33);
    assert.equal(res.staged91Union, 91);
    assert.equal(res.publishedP2Total_207, 207);
    assert.equal(res.publishedP2Outside91_116, 116);
    assert.equal(res.actionableFindings_4, 4);
    assert.equal(res.gitScopeGuardPassed, true);
    assert.equal(res.committedDiffCheckRan, true);
    assert.equal(res.workingTreeCheckRan, true);
  });

  it('enforces all 21 fail-closed governance locks and exact markdown SHA-256 pins', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const gatedMd = fs.readFileSync(GATED_MD_PATH, 'utf8');
    const editorialMd = fs.readFileSync(EDITORIAL_MD_PATH, 'utf8');

    const expectedLocks = {
      status: 'INERT',
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      publicExposure: false,
      promotedToCatalog: false,
      runtimeActivated: false,
      ownerAuthorized: false,
      releaseAuthorized: false,
      isPermissionToPublish: false,
      claimedReleasedDelta: 0,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      expertVerified: false,
      winnerProfileId: null,
      decisionOutcome: 'AI_NO_DECISION',
      definiteFutureEventPredictionsAllowed: false,
      scoring: 'NONE',
      netting: false,
      universalPrecedence: null,
    };

    assert.equal(Object.keys(expectedLocks).length, 21);
    for (const [k, v] of Object.entries(expectedLocks)) {
      assert.equal(pkg[k], v, `root.${k} lock mismatch`);
      assert.equal(pkg.governance[k], v, `governance.${k} lock mismatch`);
    }

    assert.equal(readme.includes(pkg.packageSha256), true);
    assert.equal(gatedMd.includes(pkg.packageSha256), true);
    assert.equal(editorialMd.includes(pkg.packageSha256), true);

    assert.deepEqual(
      pkg.workstreamD04ToD06PublishedP2Outside91Audit.actionableFindings4.map((f) => f.unitId),
      [
        'P2:loc_ton:thien_di:1',
        'P2:da_la:quan_loc:1',
        'P2:tham_lang:phuc_duc:2',
        'P2:thien_luong:no_boc:2',
      ],
    );
  });

  it('enforces fail-closed NUL-delimited -z git scope guard and strict R/C p2 parsing', () => {
    assert.equal(isAllowedWave25Path(''), false);
    assert.equal(isAllowedWave25Path('   '), false);
    assert.equal(isAllowedWave25Path('docs/planning/CURRENT_STATUS.md'), false);
    assert.equal(isAllowedWave25Path(OWNED_FILES_REL[0]), true);

    const parsed = parsePorcelainV1ZStrict(' M path/with spaces/a.txt\0R  new/p1.js\0old/p2.js\0?? untracked.md\0');
    assert.deepEqual(parsed, ['path/with spaces/a.txt', 'new/p1.js', 'old/p2.js', 'untracked.md']);
    assert.throws(() => parsePorcelainV1ZStrict('R  new/p1.js\0'), /Missing strict R\/C p2 path/);

    const scope = checkOwnedGitScopeNulDelimited({ repoRoot: REPO_ROOT, baseRef: 'origin/main', allowedPaths: OWNED_FILES_REL });
    assert.equal(scope.committedDiffCheckRan, true);
    assert.equal(scope.workingTreeCheckRan, true);
    assert.throws(
      () => checkOwnedGitScopeNulDelimited({ repoRoot: REPO_ROOT, baseRef: 'refs/heads/nonexistent-branch-xyz', allowedPaths: OWNED_FILES_REL }),
      /Command failed/,
    );
  });

  it('verify.mjs --check CLI exits 0', () => {
    const out = execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave25-gated-and-editorial-audit/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
  });
});
