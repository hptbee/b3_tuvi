import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  INDEX_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave23ConsolidationIndex,
} from '../../docs/engineering/release-preparation/consolidation-wave23-canonical-index/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 23 Cohort E — Wave 17-23 Research Consolidation Index & Anti 1 Reconciliation', () => {
  it('passes deterministic verifier, LF hygiene, 20 Wave 17-23 artifacts, 277 pins (0 stale), and live parity', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave23ConsolidationIndex();
    assert.equal(res.ok, true);
    assert.equal(res.artifactsCataloged, 20);
    assert.equal(res.stalePinsCount, 0);
    assert.equal(res.internalPinsVerified, 277);
    assert.equal(res.canonicalDomainsIndexed, 16);
    assert.equal(res.supersessionChains, 8);
    assert.equal(res.v3ReleasedUnits, 237);
    assert.equal(res.v3WithheldUnits, 11);
    assert.equal(res.supportingHistoricalScope, 335);
    assert.equal(res.supportingActiveScope, 334);
  });

  it('enforces INERT / WITHHELD / AI_NO_DECISION locks, README SHA pin, and separated reconciliation package', () => {
    const pkg = JSON.parse(fs.readFileSync(INDEX_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.baselineCommitSha, 'bd2d56806acda485d5dffedaa2e56717f8b36749');
    assert.equal(pkg.status, 'INERT');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.editorialRelease, 'WITHHELD');
    assert.equal(pkg.registeredInV3Release, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.publicExposure, false);
    assert.equal(pkg.promotedToCatalog, false);
    assert.equal(pkg.runtimeActivated, false);
    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');
    assert.equal(pkg.expertVerified, false);
    assert.equal(pkg.winnerProfileId, null);
    assert.equal(pkg.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(pkg.definiteFutureEventPredictionsAllowed, false);
    assert.equal(pkg.scoring, 'NONE');
    assert.equal(pkg.netting, false);
    assert.equal(readme.includes(pkg.packageSha256), true);

    assert.equal(pkg.anti1ReconciliationPackage.liveReleasedTruth.v3ReleasedUnits, 237);
    assert.equal(pkg.anti1ReconciliationPackage.liveReleasedTruth.majorStarsReleasedCells, 155);
    assert.equal(pkg.anti1ReconciliationPackage.liveReleasedTruth.supportingReleasedCells, 33);
    assert.equal(pkg.anti1ReconciliationPackage.liveReleasedTruth.generalMajorStarsReleased, 14);
    assert.equal(pkg.anti1ReconciliationPackage.liveReleasedTruth.generalSupportingStarsReleased, 79);
    assert.equal(pkg.anti1ReconciliationPackage.reconciledResearchMetricsPostWave23.prStatusOnOriginMain.pr976.mergedOnOriginMain, true);
    assert.equal(pkg.anti1ReconciliationPackage.reconciledResearchMetricsPostWave23.prStatusOnOriginMain.pr968.mergedOnOriginMain, false);
    assert.equal(pkg.anti1ReconciliationPackage.testRegistryFollowUpForAnti1.testFixturesMdClassificationComplete, true);
  });

  it('verify.mjs --check CLI exits 0 and emits valid JSON summary', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/consolidation-wave23-canonical-index/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.artifactsCataloged, 20);
    assert.equal(parsed.internalPinsVerified, 277);
    assert.equal(parsed.stalePinsCount, 0);
  });
});
