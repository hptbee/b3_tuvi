import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  README_PATH,
  WAVE22_JSON_PATH,
  verifyWave22TrungChauNamPhaiFormations,
} from '../../docs/engineering/release-preparation/schools-wave22-trungchau-namphai-formations/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 22 Cohort M3A — Trung Châu, Vietnamese Nam Phái & Thành–Phá–Biến Formations', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, 36-AST, and 25-witness live checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave22TrungChauNamPhaiFormations();
    assert.equal(res.trungChauSpecsCount, 9);
    assert.equal(res.lucVuongAxesCount, 16);
    assert.equal(res.vnWorksCount, 7);
    assert.equal(res.vnPillarsCount, 9);
    assert.equal(res.workstreamMSpecsCount, 12);
    assert.equal(res.astTreesValidated, 36);
    assert.equal(res.witnessesVerified, 25);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, OD-SRC-TB-01, and 5-point Anti 1 & Anti 3 handoff', () => {
    const doc = JSON.parse(fs.readFileSync(WAVE22_JSON_PATH, 'utf8'));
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
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(doc.winnerProfileId, null);
    assert.equal(doc.nonDuplicationAudit.odSrcTb01Enforced, true);
    assert.equal(doc.nonDuplicationAudit.tanBienNewVerbatimQuotesCount, 0);

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('OD-SRC-TB-01'), true);
    assert.equal(readme.includes('Handoff Point 5'), true);
  });
});
