import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  DOSSIERS_JSON_PATH,
  README_PATH,
  verifyWave21AdvancedDossiers,
} from '../../docs/engineering/release-preparation/advanced-wave21-classical-dossiers/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 21 Workstream F — Advanced Interpretation Classical Evidence Dossiers', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, 14-topic, AST, and 24-witness live checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave21AdvancedDossiers();
    assert.equal(res.topicsCount, 14);
    assert.equal(res.passagesChecked, 42);
    assert.equal(res.astTreesValidated, 15);
    assert.equal(res.witnessesVerified, 24);
    assert.deepEqual(res.noMingIds, ['WF21-07', 'WF21-08', 'WF21-10', 'WF21-13', 'WF21-14']);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks and pins 5-point Anti 1 & Anti 3 handoff in README', () => {
    const doc = JSON.parse(fs.readFileSync(DOSSIERS_JSON_PATH, 'utf8'));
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
    assert.equal(doc.definiteFutureEventPredictionsAllowed, false);

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(readme.includes('NO_MING_PRIMARY_TEXT_SCHOOL_TRANSMISSION'), true);
    assert.equal(readme.includes('Handoff Point 5'), true);
  });
});
