import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ADVANCED_JSON_PATH,
  ADVANCED_MD_PATH,
  README_PATH,
  RIGHTS_JSON_PATH,
  RIGHTS_MD_PATH,
  verifyWave16RightsAndFormations,
} from '../../docs/engineering/release-preparation/advanced-wave16-rights-and-formations/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 16 PR 2 — Rights External-Receipt Contracts & Anti 3 Advanced Handoff', () => {
  it('passes deterministic LF, link, path-hygiene, 4+22 receipt, 63-catalog, 44 COMPUTED witness, AST, and PR #933 parity checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave16RightsAndFormations();
    assert.equal(res.gateReceiptsVerified, 4);
    assert.equal(res.advancedReceiptsVerified, 22);
    assert.equal(res.part1WitnessesComputed, 44);
    assert.equal(res.astTreesValid, 39);
    assert.equal(res.astTreesInvalid, 1);
  });

  it('pins exact Workstream C & D package digests and AI_NO_DECISION locks in companion docs', () => {
    const wsC = JSON.parse(fs.readFileSync(RIGHTS_JSON_PATH, 'utf8'));
    const wsD = JSON.parse(fs.readFileSync(ADVANCED_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const rightsMd = fs.readFileSync(RIGHTS_MD_PATH, 'utf8');
    const advMd = fs.readFileSync(ADVANCED_MD_PATH, 'utf8');

    assert.equal(readme.includes(wsC.packageSha256), true);
    assert.equal(readme.includes(wsD.packageSha256), true);
    assert.equal(rightsMd.includes(wsC.packageSha256), true);
    assert.equal(advMd.includes(wsD.packageSha256), true);
    assert.equal(rightsMd.includes('iztro-legal-or-upstream-receipt.v1'), true);
    assert.equal(advMd.includes('AST-GAP-COMBO46-COHOST-TARGET'), true);
    assert.equal(advMd.includes('AI_NO_DECISION'), true);
  });
});
