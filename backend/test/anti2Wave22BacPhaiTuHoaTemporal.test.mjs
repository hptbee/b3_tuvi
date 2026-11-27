import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DOSSIER_JSON_PATH,
  README_PATH,
  verifyWave22Package,
} from '../../docs/engineering/release-preparation/schools-wave22-bacphai-khamthien-tuhoa-temporal/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Cohort M3B Wave 22 — Bắc Phái Phi Tinh, Khâm Thiên, Tứ Hóa Comparative Doctrine & Temporal Semantics', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, 120-state Lai Nhân, 10x10 Tứ Hóa, and live temporal checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave22Package();
    assert.equal(res.spansChecked, 8);
    assert.equal(res.noDossiersCount, 10);
    assert.equal(res.noGraphWitnessesCount, 6);
    assert.equal(res.stemsCount, 10);
    assert.equal(res.slotsCount, 4);
    assert.equal(res.profilesCount, 10);
    assert.equal(res.temporalSpecsCount, 8);
    assert.equal(res.temporalWitnessesCount, 6);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION/D-3/D-7 boundary locks and 5-point Anti 1 & Anti 3 handoff in README', () => {
    const doc = JSON.parse(fs.readFileSync(DOSSIER_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.editorialRelease, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.publicExposure, false);
    assert.equal(doc.promotedToCatalog, false);
    assert.equal(doc.runtimeActivated, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.expertVerified, false);
    assert.equal(doc.winnerProfileId, null);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(doc.definiteFutureEventPredictionsAllowed, false);
    assert.equal(doc.scoring, 'NONE');
    assert.equal(doc.netting, false);

    assert.equal(doc.workstreamsNO.epistemicSummary.overallPrimaryTextStatus, 'NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION');
    assert.equal(doc.workstreamP.b3RegistryBaselinePins.profilesV1Untouched, true);
    assert.equal(doc.workstreamQ.temporalBoundaryLocks.d7Status, 'INERT_NOT_ADOPTED');
    assert.equal(doc.workstreamQ.temporalBoundaryLocks.datedEvents, 'FORBIDDEN');

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION'), true);
    for (let i = 1; i <= 5; i += 1) {
      assert.equal(readme.includes(`Handoff Point ${i}`), true);
    }
  });
});
