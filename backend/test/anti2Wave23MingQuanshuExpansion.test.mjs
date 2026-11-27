import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PACKAGE_JSON_PATH,
  README_PATH,
  verifyWave23MingQuanshuExpansion,
} from '../../docs/engineering/release-preparation/sources-wave23-ming-quanshu-expansion/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 23 Cohort C1 — Ming Quanshu Vols. 4-7 Expansion & Locator/NO_SOURCE Audit', () => {
  it('passes deterministic LF, path-hygiene, markdown-link, SHA-256, plate, comparator, and 34/400 audit checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave23MingQuanshuExpansion();
    assert.equal(res.newPlatesInspected, 35);
    assert.equal(res.codicologicalAndVariantFindings, 13);
    assert.equal(res.locatorOnlyAudited, 34);
    assert.equal(res.noSourceAudited, 400);
    assert.equal(res.upgradedOrNewCount, 0);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, non-human-auth honesty, zero W22 overlap, and 5-point handoff', () => {
    const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.expertVerified, false);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');

    assert.equal(doc.workstreamC01.readingMethod, 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH');
    assert.equal(doc.workstreamC01.overlapWithWave22Count, 0);
    assert.equal(
      doc.workstreamC01.exemplarIdentityAndAntiDoubleCounting.antiDoubleCountingStatus,
      'DERIVATIVE_REUPLOAD_OF_NAJ_Z060_0001_NEVER_INDEPENDENT',
    );
    assert.equal(doc.workstreamC02.upgradedCount, 0);
    assert.equal(doc.workstreamC03.newEntriesCount, 0);

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('Handoff Point 5'), true);
    assert.equal(readme.includes('AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH'), true);
  });
});
