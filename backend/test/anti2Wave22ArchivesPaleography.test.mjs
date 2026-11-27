import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PACKAGE_JSON_PATH,
  README_PATH,
  verifyWave22ArchivesPaleography,
} from '../../docs/engineering/release-preparation/archives-wave22-paleography-and-provenance/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 22 M2 — Classical Archive Recovery, Visual Plate Paleography & Provenance/Rights', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, plate, lineage, and comparator checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave22ArchivesPaleography();
    assert.equal(res.volumesMapped, 8);
    assert.equal(res.transcriptionsCount, 19);
    assert.equal(res.lineagesCount, 6);
    assert.equal(res.paleoDossiersCount, 5);
    assert.equal(res.rightsDossiersCount, 5);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, non-human-auth honesty, and 5-point handoff', () => {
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

    assert.equal(doc.workstreamC.readingMethod, 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH');
    assert.equal(doc.workstreamE.readingMethod, 'AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH');
    assert.equal(doc.workstreamC.exemplarIdentityProof.antiDoubleCountingStatus, 'DERIVATIVE_REUPLOAD_OF_NAJ_Z060_0001_NEVER_INDEPENDENT');

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('Handoff Point 5'), true);
    assert.equal(readme.includes('AI_ASSISTED_PRELIMINARY_NOT_HUMAN_PALEOGRAPHIC_AUTH'), true);
  });
});
