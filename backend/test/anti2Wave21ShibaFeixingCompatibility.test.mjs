// Research-only school-mapping compatibility test; no interpretation, authority, or release.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave21ShibaFeixing,
} from '../../docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const wrapBranch = (n) => ((n - 1 + 120) % 12) + 1;

describe('Wave 21 Workstream C — Thập Bát Phi Tinh (Shiba Feixing) 25-Record Compatibility', () => {
  it('passes fail-closed verifier, LF hygiene, Wave 20 pin, 25/25 coverage, and protected-path checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave21ShibaFeixing();
    assert.equal(res.ok, true);
    assert.equal(res.totalRecords, 25);
    assert.equal(res.uniqueStarsCovered, 8);
    assert.deepEqual(res.dispositionCounts, {
      VERIFIED_EQUIVALENT: 0,
      CONDITIONAL_EQUIVALENCE: 5,
      SCHOOL_SPECIFIC: 0,
      NAME_COLLISION: 8,
      PLACEMENT_CONFLICT: 9,
      PALACE_SCOPE_CONFLICT: 3,
      INSUFFICIENT_EVIDENCE: 0,
    });
  });

  it('enforces INERT / WITHHELD governance locks and README SHA pins', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.status, 'INERT');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.registeredInV3Release, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');
    assert.equal(
      pkg.priorComparisonReference.file,
      'backend/test/eighteenFlyingStarPlacement.test.mjs',
    );
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('confirms live castLocalChart placement matches vs conflicts across the remaining 7 stars (referencing PR #963 for thien_dieu)', () => {
    const getBranch = (chart, starId) =>
      chart.palaces.find((p) => p.stars.some((s) => s.starId === starId)).branchId;

    // 1. Ordinary lunar months 1..12: thien_hinh (刑: 酉 forward) matches 12/12
    for (let m = 1; m <= 12; m += 1) {
      const d = new Date(Date.UTC(1984, m, 15));
      const { normalizedChart } = castLocalChart({
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        day: 15,
        hour: 12,
        gender: 1,
      });
      assert.equal(normalizedChart.lunar.isLeapMonth, false);
      assert.equal(normalizedChart.lunar.lunarMonth, m);
      assert.equal(getBranch(normalizedChart, 'thien_hinh'), wrapBranch(10 + m - 1));
    }

    // 2. All 12 birth-year earthly branches (1984..1995):
    //    - thien_hu: 12/12 match (chiYear + 6)
    //    - thien_khong: 0/12 match (1607 chiYear + 2 vs B3 chiYear + 1)
    //    - hong_loan: exactly 2/12 matches (丑=2 and 未=8)
    let khongMatches = 0;
    const hongMatches = [];
    for (let y = 1984; y <= 1995; y += 1) {
      const { normalizedChart } = castLocalChart({
        year: y,
        month: 6,
        day: 15,
        hour: 12,
        gender: 1,
      });
      const chi = normalizedChart.lunar.chiIndex;
      assert.equal(getBranch(normalizedChart, 'thien_hu'), wrapBranch(chi + 6));
      if (getBranch(normalizedChart, 'thien_khong') === wrapBranch(chi + 2)) khongMatches += 1;
      if (getBranch(normalizedChart, 'hong_loan') === wrapBranch(chi + 1)) hongMatches.push(chi);
    }
    assert.equal(khongMatches, 0);
    assert.deepEqual(hongMatches, [2, 8]);

    // 3. thien_phuc (1607 year-branch chiYear+9 vs B3 year-stem): 4/60 accidental Jiazi matches
    const tPhucMap = { 0: 10, 1: 9, 2: 1, 3: 12, 4: 4, 5: 3, 6: 7, 7: 6, 8: 7, 9: 6 };
    let phucMatches = 0;
    for (let k = 0; k < 60; k += 1) {
      if (tPhucMap[k % 10] === wrapBranch((k % 12) + 1 + 9)) phucMatches += 1;
    }
    assert.equal(phucMatches, 4);

    // 4. thien_tho & thien_quy across 12 hours on a fixed birth date (1984-06-15, lunar 1984-05-16):
    //    1607 positions stay fixed by year-branch while B3 shifts with hour -> exactly 1/12 match
    let thoMatches = 0;
    let quyMatches = 0;
    for (let h = 1; h <= 23; h += 2) {
      const { normalizedChart } = castLocalChart({
        year: 1984,
        month: 6,
        day: 15,
        hour: h,
        gender: 1,
      });
      const chi = normalizedChart.lunar.chiIndex;
      if (getBranch(normalizedChart, 'thien_tho') === wrapBranch(chi + 3)) thoMatches += 1;
      if (getBranch(normalizedChart, 'thien_quy') === wrapBranch(chi + 5)) quyMatches += 1;
    }
    assert.equal(thoMatches, 1);
    assert.equal(quyMatches, 1);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
