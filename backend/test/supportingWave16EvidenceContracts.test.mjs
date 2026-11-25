import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BLOCKERS_JSON_PATH,
  BLOCKERS_MD_PATH,
  CONTRACT_JSON_PATH,
  CONTRACT_MD_PATH,
  README_PATH,
  verifyWave16EvidenceContracts,
} from '../../docs/engineering/release-preparation/supporting-wave16-evidence-contracts/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 16 PR 1 — Authority-Compatible Evidence Contracts & Supporting Blockers', () => {
  it('passes deterministic LF, link, path-hygiene, 42+20 pin, 276 receipt, anti-impersonation, and 241-cell accounting checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave16EvidenceContracts();
    assert.equal(res.wsAPinsChecked, 42);
    assert.equal(res.wsBPinsChecked, 20);
    assert.equal(res.receiptsVerified, 276);
    assert.equal(res.forgedAttacksRejected, 10);
  });

  it('pins exact Workstream A & B package digests and anti-impersonation locks in companion docs', () => {
    const wsA = JSON.parse(fs.readFileSync(CONTRACT_JSON_PATH, 'utf8'));
    const wsB = JSON.parse(fs.readFileSync(BLOCKERS_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const contractMd = fs.readFileSync(CONTRACT_MD_PATH, 'utf8');
    const blockersMd = fs.readFileSync(BLOCKERS_MD_PATH, 'utf8');

    assert.equal(readme.includes(wsA.packageSha256), true);
    assert.equal(readme.includes(wsB.packageSha256), true);
    assert.equal(contractMd.includes(wsA.packageSha256), true);
    assert.equal(blockersMd.includes(wsB.packageSha256), true);
    assert.equal(contractMd.includes('isPermissionToPublish: false'), true);
    assert.equal(blockersMd.includes('W16-GAP-01'), true);
  });
});
