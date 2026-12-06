import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import '../../docs/engineering/release-preparation/anti1-codex-major-completion/editorial-resume.test.mjs';

import {
  PLAN_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave25Baseline75CohortsPlan,
} from '../../docs/engineering/release-preparation/editorial-wave25-75-cohorts-plan/verify.mjs';
import {
  RECORDED_V3_CORRECTIONS,
  RECORDED_V3_QA_FINDINGS,
} from '../src/knowledge/v3Release/v3Revisions.js';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 1 Wave 25 (B01-B10) — 75-Unit Baseline Cohorts & REVISIONS-34..38 Allocation Plan', () => {
  it('passes deterministic LF, path-hygiene, link, SHA-256, 75-unit AST/editorial audit, and 75->0 isolated simulation', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave25Baseline75CohortsPlan();
    assert.equal(res.ok, true);
    assert.equal(res.totalAllocatedUnits, 75);
    assert.equal(res.trineOnlyCount, 65);
    assert.equal(res.dualDisclosureCount, 10);
    assert.equal(res.workstreamAOverlapCount, 0);
    assert.equal(res.collisionCount, 0);
    assert.equal(res.priorRevisionUnitsCount, 15);
    assert.equal(res.addedSourceRefsJ2604Count, 4);
    assert.equal(res.v3TrineDisclosureBaselineCount, 75);
    assert.equal(res.newlyReleasedCount, 0);
    assert.equal(res.stagedRemediationCountTotal, 91);
  });

  it('enforces non-colliding REVISIONS-34..38 / V3-QA-27..101 slots, INERT/WITHHELD locks, and 75-entry baseline preservation', () => {
    const doc = JSON.parse(fs.readFileSync(PLAN_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    assert.equal(readme.includes(doc.packageSha256), true);

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.editorialRelease, 'WITHHELD');
    assert.equal(doc.editorialReviewStatus, 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW');
    assert.equal(doc.revisions34To38CommittedOnHead, false);
    assert.equal(doc.v3TrineDisclosureBaselineCount, 75);
    assert.equal(doc.v3TrineDisclosureBaselinePreserved, true);
    assert.equal(doc.newlyReleasedCount, 0);
    assert.equal(doc.stagedRemediationCountTotal, 91);

    // Confirm REVISIONS-32 (M3:menh:that_sat:19) and REVISIONS-33 (V3-QA-11..26) are preserved outside REVISIONS-34..38
    assert.equal(doc.idCollisionAudit.reservedRevision32.revisionFile, 'REVISIONS-32.json');
    assert.equal(doc.idCollisionAudit.reservedRevision32.unitId, 'M3:menh:that_sat:19');
    assert.equal(doc.idCollisionAudit.stagedWorkstreamARevision33.revisionFile, 'REVISIONS-33.json');
    assert.equal(doc.idCollisionAudit.stagedWorkstreamARevision33.unitCount, 16);
    assert.equal(doc.idCollisionAudit.stagedWorkstreamARevision33.overlapWith75BaselineCount, 0);

    const revDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
    assert.equal(fs.existsSync(path.join(revDir, 'REVISIONS-32.json')), true);
    assert.equal(fs.existsSync(path.join(revDir, 'REVISIONS-33.json')), true);
    // REVISIONS-34..35 hold supporting-star Tier-1 & W25-D-01/D-02 revisions only (0 overlap with Cohort A 75)
    for (const n of [34, 35]) {
      assert.equal(fs.existsSync(path.join(revDir, `REVISIONS-${n}.json`)), true);
      const rDoc = JSON.parse(fs.readFileSync(path.join(revDir, `REVISIONS-${n}.json`), 'utf8'));
      const cohortStars = new Set(doc.cohorts.flatMap((c) => c.units.map((u) => u.starId)));
      for (const rev of rDoc.revisions) {
        assert.equal(cohortStars.has(rev.starId), false, `REVISIONS-${n}.json must not overlap Cohort A`);
      }
    }
    // Stage 2 committed revisions sit in REVISIONS-36..41 (V3-QA-104..178 excl. 156) and REVISIONS-42 (V3-QA-179..180)
    for (const n of [36, 37, 38, 39, 40, 41, 42]) {
      assert.equal(fs.existsSync(path.join(revDir, `REVISIONS-${n}.json`)), true);
    }

    const reservedIds = new Set([
      ...Object.keys(RECORDED_V3_QA_FINDINGS).filter((id) => Number(id.slice('V3-QA-'.length)) <= 103),
      'V3-QA-08',
      ...Object.keys(RECORDED_V3_CORRECTIONS),
      ...doc.idCollisionAudit.stagedWorkstreamARevision33.qaFindingIds,
    ]);
    const allocatedIds = doc.cohorts.flatMap((c) => c.qaFindingIds);
    assert.equal(allocatedIds.length, 75);
    assert.equal(new Set(allocatedIds).size, 75);
    for (const id of allocatedIds) {
      assert.equal(reservedIds.has(id), false, `Collided QA ID: ${id}`);
    }
    assert.equal(allocatedIds[0], 'V3-QA-27');
    assert.equal(allocatedIds.at(-1), 'V3-QA-101');
  });
});
