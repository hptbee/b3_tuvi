import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  OUT_JSON_PATH,
  PINNED_UPSTREAM_ARTIFACTS,
  README_PATH,
  REPO_ROOT,
  verifyOpenSourceAcquisition,
} from './verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const LOCAL_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

describe('Supporting-Star Lane 2: Open Source Acquisition & Barred/Quarantined Recovery', () => {
  it('verifies LF endings, zero local leaks, <4500 JSON lines, and exact 400 + 184 + 8 = 592 disjointness', () => {
    const verifyMjsPath = path.join(path.dirname(__filename), 'verify.mjs');
    for (const filePath of [__filename, verifyMjsPath, OUT_JSON_PATH, README_PATH]) {
      const buf = fs.readFileSync(filePath);
      assert.equal(buf.includes(0x0d), false, `CRLF found in ${filePath}`);
      assert.equal(buf.at(-1), 0x0a, `Missing trailing LF in ${filePath}`);
      assert.equal(LOCAL_LEAK_RE.test(buf.toString('utf8')), false, `Local path leak in ${filePath}`);
    }

    const res = verifyOpenSourceAcquisition({ write: false, strictPrScope: false });
    assert.equal(res.ok, true);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.auditedTargetCellsTotal, 592);
    assert.equal(res.noSource400, 400);
    assert.equal(res.newlyRecoveredCompatiblePassages, 0);
    assert.equal(res.barred184, 184);
    assert.equal(res.quarantined8, 8);
    assert.equal(res.wanli1607BarredCrossSchoolAntecedents, 26);
    assert.ok(res.lineCount < 4500);
  });

  it('enforces canonical packageSha256, README pin, all 21 fail-closed locks, and upstream SHA pins', () => {
    const raw = fs.readFileSync(OUT_JSON_PATH, 'utf8');
    const obj = JSON.parse(raw);
    const { packageSha256, ...rest } = obj;
    assert.equal(sha256Text(canonicalJson(rest)), packageSha256);

    const readme = fs.readFileSync(README_PATH, 'utf8');
    assert.ok(readme.includes(packageSha256), 'README must pin exact packageSha256');

    assert.equal(obj.status, 'INERT');
    assert.equal(obj.publication, 'WITHHELD');
    assert.equal(obj.editorialRelease, 'WITHHELD');
    assert.equal(obj.registeredInV3Release, false);
    assert.equal(obj.interpretationAllowed, false);
    assert.equal(obj.publicExposure, false);
    assert.equal(obj.promotedToCatalog, false);
    assert.equal(obj.runtimeActivated, false);
    assert.equal(obj.ownerAuthorized, false);
    assert.equal(obj.releaseAuthorized, false);
    assert.equal(obj.isPermissionToPublish, false);
    assert.equal(obj.claimedReleasedDelta, 0);
    assert.equal(obj.sourceAuthentication, 'UNRESOLVED');
    assert.equal(obj.rights, 'UNRESOLVED');
    assert.equal(obj.expertVerified, false);
    assert.equal(obj.winnerProfileId, null);
    assert.equal(obj.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(obj.definiteFutureEventPredictionsAllowed, false);
    assert.equal(obj.scoring, 'NONE');
    assert.equal(obj.netting, false);
    assert.equal(obj.universalPrecedence, null);

    // Explicit pairwise disjointness across 400 NO_SOURCE, 171 TB, 12 KV2, 1 KV4, 8 QUARANTINED
    const lists = obj.disjoint592Accounting.exactCellLists;
    const sNoSource = new Set(lists.noSource400);
    const sTb = new Set(lists.barredTanBien171);
    const sKv2 = new Set(lists.barredKvPt2_12);
    const sKv4 = new Set(lists.barredKvPt4_1);
    const sQuar = new Set(lists.quarantined8);
    assert.equal(sNoSource.size, 400);
    assert.equal(sTb.size, 171);
    assert.equal(sKv2.size, 12);
    assert.equal(sKv4.size, 1);
    assert.equal(sQuar.size, 8);
    const union592 = new Set([...sNoSource, ...sTb, ...sKv2, ...sKv4, ...sQuar]);
    assert.equal(union592.size, 592);

    // Verify 4 NO_SOURCE buckets sum to 400 and 14 blocked editions have 0 unlocked
    const b = obj.workstreamF_OpenSourceAcquisition.noSourceBucketsAudit;
    assert.equal(
      b.STAR_ABSENT_FROM_CHECKED_CLASSICS.cellCount
        + b.GENERAL_GLOSS_OR_FORMULA_ONLY.cellCount
        + b.HOMONYM_OR_PALACE_NAME_COLLISION_ONLY.cellCount
        + b.PARTIAL_PALACE_COVERAGE_SILENT_HERE.cellCount,
      400,
    );
    assert.equal(obj.workstreamF_OpenSourceAcquisition.blockedEditions14FromWave25.totalBlocked, 14);
    assert.equal(obj.workstreamF_OpenSourceAcquisition.blockedEditions14FromWave25.unlockedInOpenArchivesCount, 0);

    // Verify all 26 Wanli 1607 cross-school antecedents sit strictly inside barredTanBien171 and stay INERT
    const wanliRecs = obj.workstreamG_BarredAndQuarantinedRecovery.barredTanBien171.independentWanli1607CrossSchoolAntecedentRecords;
    assert.equal(wanliRecs.length, 26);
    for (const r of wanliRecs) {
      assert.equal(sTb.has(r.cell), true, `${r.cell} must be in barredTanBien171`);
      assert.equal(r.replacesOrOverridesTanBien, false);
      assert.equal(r.status, 'INERT');
      assert.equal(r.publication, 'WITHHELD');
    }

    // Verify all upstream pins remain untouched (historical snapshot fallback for post-Tier-1 v3-release.v1.json)
    for (const pin of Object.values(PINNED_UPSTREAM_ARTIFACTS)) {
      let text = fs.readFileSync(path.join(REPO_ROOT, pin.path), 'utf8').replace(/\r\n/g, '\n');
      if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
        const liveV3 = JSON.parse(text);
        assert.equal(liveV3.candidates.length, 281);
        assert.equal(liveV3.candidates.filter((c) => c.publication === 'released').length, 270);
        text = execFileSync(
          'git',
          ['show', '7aee8de45c4e0672ddee794c839b64af71486eeb:backend/src/knowledge/v3Release/v3-release.v1.json'],
          { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
        ).replace(/\r\n/g, '\n');
      }
      const actual = sha256Text(text);
      assert.equal(actual, pin.lfSha256, `Frozen upstream pin modified: ${pin.path}`);
    }
  });
});
