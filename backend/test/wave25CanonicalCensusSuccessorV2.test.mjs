import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import {
  FROZEN_CLASSIFICATION_V1_REL,
  FROZEN_SUCCESSOR_V1_REL,
  SUCCESSOR_V2_PATH,
  verifySuccessorV2,
} from '../../docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify-successor-v2.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const LOCAL_LEAK_RE = new RegExp(['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'), 'i');

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

describe('Wave 25 Canonical 948 Census Successor v2 (E01-E03)', () => {
  it('passes verifySuccessorV2 with exact set-based 948 reconciliation and Wanli 1607 matrix', () => {
    const selfBuf = fs.readFileSync(__filename);
    assert.equal(selfBuf.includes(0x0d), false);
    assert.equal(selfBuf.at(-1), 0x0a);
    assert.equal(LOCAL_LEAK_RE.test(selfBuf.toString('utf8')), false);

    const res = verifySuccessorV2({ write: false });
    assert.equal(res.ok, true);
    assert.equal(res.frozenW19Untouched, true);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.historicalCumulativeDistinctResearchScope, 335);
    assert.equal(res.activeEligibleResearchScope, 334);
    assert.equal(res.releasedSupportingCells, 33);
    assert.equal(res.activeUnreleasedSupportingCells, 301);
    assert.equal(res.immediatelyEligibleWithoutFurtherGatesToday, 0);
    assert.equal(res.noSourceCells, 400);
    assert.equal(res.locatorOnlyCells, 34);
    assert.equal(res.unreachableCells, 22);
    assert.equal(res.barredTotal, 184);
    assert.equal(res.quarantinedCells, 8);
    assert.equal(res.wanli1607Total, 44);
    assert.equal(res.wanli1607ActivePipeline, 43);
    assert.equal(res.wanli1607AlreadyReleasedAlt, 1);
    assert.deepEqual(res.wanli1607Dispositions, {
      CONDITIONAL_EQUIVALENCE: 6,
      NAME_COLLISION: 10,
      PLACEMENT_CONFLICT: 23,
      PALACE_SCOPE_CONFLICT: 5,
    });
    assert.equal(res.w21ReleasedBackupCount, 5);
  });

  it('enforces INERT/WITHHELD locks and byte-for-byte frozen v1 census artifacts', () => {
    const suc2Buf = fs.readFileSync(SUCCESSOR_V2_PATH);
    assert.equal(suc2Buf.includes(0x0d), false);
    assert.equal(suc2Buf.at(-1), 0x0a);
    const suc2Text = suc2Buf.toString('utf8');
    assert.equal(LOCAL_LEAK_RE.test(suc2Text), false);

    const suc2 = JSON.parse(suc2Text);
    assert.equal(suc2.status, 'INERT');
    assert.equal(suc2.publication, 'WITHHELD');
    assert.equal(suc2.registeredInV3Release, false);
    assert.equal(suc2.interpretationAllowed, false);
    assert.equal(suc2.ownerAuthorized, false);
    assert.equal(suc2.releaseAuthorized, false);
    assert.equal(suc2.claimedReleasedDelta, 0);
    assert.equal(suc2.sourceAuthentication, 'UNRESOLVED');
    assert.equal(suc2.rights, 'UNRESOLVED');
    assert.equal(suc2.wanli1607SchoolMatrix44.namPhaiCompatibleWithoutIsolatedProfileCount, 0);
    assert.equal(suc2.wanli1607SchoolMatrix44.alreadyReleasedAlternativeCell, 'thien_khong:menh');

    const w19Class = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, FROZEN_CLASSIFICATION_V1_REL), 'utf8'));
    const { packageSha256: classPkg, ...classRest } = w19Class;
    assert.equal(classPkg, '15015adb19e322ada13acc4e75c14695de085b11b9521660340f8272283bf22f');
    assert.equal(sha256Text(canonicalJson(classRest)), classPkg);

    const suc1 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, FROZEN_SUCCESSOR_V1_REL), 'utf8'));
    const { packageSha256: suc1Pkg, ...suc1Rest } = suc1;
    assert.equal(suc1Pkg, 'b35bd317f90ee18a9784c0360d2a0b5f3d9599f66a94a7dc74c0f80a9f1f2c8c');
    assert.equal(sha256Text(canonicalJson(suc1Rest)), suc1Pkg);
  });
});
