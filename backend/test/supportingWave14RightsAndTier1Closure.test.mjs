import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  README_PATH,
  RIGHTS_JSON_PATH,
  RIGHTS_MD_PATH,
  TIER1_JSON_PATH,
  TIER1_MD_PATH,
  verifyWave14RightsAndTier1Closure,
} from '../../docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 14 PR 1 — Source Rights/Authentication Closure & Tier-1 28-Cell Evidence Closure', () => {
  it('passes deterministic LF, link, SHA-256, governance-lock, and 24+4 Tier-1 closure checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave14RightsAndTier1Closure();
    assert.equal(res.tier1PureJ2Count, 24);
    assert.equal(res.tier1BatchK1Count, 4);
    assert.ok(res.pinnedEvidenceVerified >= 15);
  });

  it('pins exact Workstream A & B package digests in README and companion briefs', () => {
    const rightsDoc = JSON.parse(fs.readFileSync(RIGHTS_JSON_PATH, 'utf8'));
    const tier1Doc = JSON.parse(fs.readFileSync(TIER1_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const rightsMd = fs.readFileSync(RIGHTS_MD_PATH, 'utf8');
    const tier1Md = fs.readFileSync(TIER1_MD_PATH, 'utf8');

    assert.equal(readme.includes(rightsDoc.packageSha256), true);
    assert.equal(readme.includes(tier1Doc.packageSha256), true);
    assert.equal(rightsMd.includes(rightsDoc.packageSha256), true);
    assert.equal(tier1Md.includes(tier1Doc.packageSha256), true);
    assert.equal(rightsMd.includes('DRAFT — NOT YET AUTHORIZED BY OWNER'), true);
    assert.equal(tier1Md.includes('SPLIT_REGIME_CANDIDATES'), true);
  });
});
