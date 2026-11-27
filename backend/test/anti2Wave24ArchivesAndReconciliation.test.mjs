import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PACKAGE_JSON_PATH,
  RECON_MD_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave24ArchivesAndReconciliation,
} from '../../docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 24 (WS-E + WS-F) — Archives, Paleography, Lineage & Final Cross-PR Reconciliation', () => {
  it('passes deterministic LF, Git scope (-z), link, SHA-256, anchor, E01-E10, F01-F06, and TEST_FIXTURES checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave24ArchivesAndReconciliation();
    assert.equal(res.pinnedAnchorsCount, 17);
    assert.equal(res.triagedCatalogEntriesCount, 21);
    assert.equal(res.paleoDossiersCount, 10);
    assert.equal(res.gateUpdatesCount, 7);
    assert.equal(res.peerPrsReconciledCount, 4);
    assert.equal(res.classifiedWave24TestsCount, 5);
    assert.equal(res.wsF_pending, false);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, E05/E08 epistemic guards, and peer PR #997-#1001 reconciliation', () => {
    const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const reconMd = fs.readFileSync(RECON_MD_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.editorialRelease, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.expertVerified, false);
    assert.equal(doc.winnerProfileId, null);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(doc.scoring, 'NONE');
    assert.equal(doc.netting, false);

    assert.equal(doc.workstreamE.e05PaleographicEscalation.constitutionalGuard.aiVisualReadingIsNotHumanPaleographerAuthentication, true);
    assert.equal(doc.workstreamE.e07ToE08BacPhaiAndKhamThienLineage.mandatoryHistoricalNegativeGuard.attestedVsUnresolvedTuHoaPreserved.attestedCells, 21);
    assert.equal(doc.workstreamE.e07ToE08BacPhaiAndKhamThienLineage.mandatoryHistoricalNegativeGuard.attestedVsUnresolvedTuHoaPreserved.unresolvedOrGatedCells, 19);
    assert.equal(doc.workstreamE.e09ToE10RightsAndSelectiveClosure.selectiveClosureAuditOfNoSourceAndLocatorOnly.reopenedLocatorOnlyCount, 0);
    assert.equal(doc.workstreamE.e09ToE10RightsAndSelectiveClosure.selectiveClosureAuditOfNoSourceAndLocatorOnly.reopenedNoSourceCount, 0);

    const wsF = doc.workstreamFReconciliation;
    assert.equal(wsF.f03Canonical948And168Accounting.supporting948Partition.zeroReintroductionOf339Confirmed, true);
    assert.equal(wsF.f03Canonical948And168Accounting.decisionCatalog16Audit.coreferentialDistinctTier1Cells, 24);
    assert.equal(wsF.f03Canonical948And168Accounting.decisionCatalog16Audit.full334Assured, false);

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(reconMd.includes(doc.packageSha256), true);
    assert.equal(readme.includes('Handoff Point 5'), true);
  });

  it('verify.mjs --check CLI exits 0 cleanly', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/archives-wave24-editions-and-reconciliation/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    assert.match(out, /^PASS Wave 24 WS-E\+F check:/);
  });
});
