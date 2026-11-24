import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BLOCKERS_JSON_PATH,
  BLOCKERS_MD_PATH,
  README_PATH,
  RIGHTS_JSON_PATH,
  RIGHTS_MD_PATH,
  verifyWave15RightsAndBlockers,
} from '../../docs/engineering/release-preparation/supporting-wave15-rights-and-blockers/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 15 PR 1 — Source Rights Decision Closure & Supporting Release Blockers', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, PR #920 patch parity, and live witness checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave15RightsAndBlockers();
    assert.equal(res.wsAPinsChecked, 14);
    assert.equal(res.wsBPinsChecked, 36);
    assert.equal(res.pr920SurgicalPatchesChecked, 4);
    assert.equal(res.liveComparativeWitnessesChecked, 3);
  });

  it('pins exact Workstream A & B package digests and governance locks in companion docs', () => {
    const rightsDoc = JSON.parse(fs.readFileSync(RIGHTS_JSON_PATH, 'utf8'));
    const blockersDoc = JSON.parse(fs.readFileSync(BLOCKERS_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const rightsMd = fs.readFileSync(RIGHTS_MD_PATH, 'utf8');
    const blockersMd = fs.readFileSync(BLOCKERS_MD_PATH, 'utf8');

    assert.equal(readme.includes(rightsDoc.packageSha256), true);
    assert.equal(readme.includes(blockersDoc.packageSha256), true);
    assert.equal(rightsMd.includes(rightsDoc.packageSha256), true);
    assert.equal(blockersMd.includes(blockersDoc.packageSha256), true);
    assert.equal(rightsMd.includes('DRAFT — NOT YET AUTHORIZED BY OWNER'), true);
    assert.equal(blockersMd.includes('evidence-ready != release-authorized'), true);
  });
});
