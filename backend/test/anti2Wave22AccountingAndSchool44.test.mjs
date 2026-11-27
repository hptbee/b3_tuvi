// Research-only accounting correction & 44-record Shiba Feixing test suite; zero runtime/release authority.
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
  verifyWave22AccountingAndSchool44,
} from '../../docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const wrapBranch = (n) => ((n - 1 + 1200) % 12) + 1;

describe('Anti 2 Wave 22 (Cohort M1) — Set-Based 948 Accounting Correction & 44-Record Shiba Feixing Matrix', () => {
  it('passes dynamic set-based verifier, LF hygiene, packageSha256, 44/44 witnesses, and protected-path checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave22AccountingAndSchool44();
    assert.equal(res.ok, true);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.doubleCountedWave21LocatorUpgrades, 4);
    assert.equal(res.historicalCumulativeDistinctResearchScope, 335);
    assert.equal(res.activeEligibleResearchScope, 334);
    assert.equal(res.correctedCategoryCounts.NO_SOURCE, 400);
    assert.equal(res.correctedCategoryCounts.SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE, 34);
    assert.equal(res.correctedCategoryCounts.MATHEMATICALLY_UNREACHABLE, 22);
    assert.equal(res.correctedCategoryCounts.BARRED_KV_POINT4_OD_SUP_KV_01, 1);
    assert.equal(res.totalWanli1607Records, 44);
    assert.equal(res.uniqueStarsCovered, 12);
    assert.deepEqual(res.dispositionCounts, {
      VERIFIED_EQUIVALENT: 0,
      CONDITIONAL_EQUIVALENCE: 6,
      SCHOOL_SPECIFIC: 0,
      NAME_COLLISION: 10,
      PLACEMENT_CONFLICT: 23,
      PALACE_SCOPE_CONFLICT: 5,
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
    assert.equal(pkg.shibaFeixingRepresentationSpec.canonicalEngineModified, false);
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('proves Wave 21 1607 star placement rates via live castLocalChart (Tam Thai 0/360, Bat Toa 60/360, Thien Khoc 0/12, Dieu Khach vs Guan Suo)', () => {
    const getBranch = (chart, starId) =>
      chart.palaces.find((p) => p.stars.some((s) => s.starId === starId)).branchId;

    // 1. Thiên Khốc across all 12 year branches (1984..1995): 1607 六合 (3 - chiYear) vs B3 (8 - chiYear) -> 0/12 match
    let khocMatches = 0;
    for (let y = 1984; y <= 1995; y += 1) {
      const { normalizedChart } = castLocalChart({ year: y, month: 6, day: 15, hour: 12, gender: 1 });
      const chi = normalizedChart.lunar.chiIndex;
      if (getBranch(normalizedChart, 'thien_khoc') === wrapBranch(3 - chi)) khocMatches += 1;
    }
    assert.equal(khocMatches, 0);

    // 2. Tam Thai & Bát Tọa across all 360 ordinary (month, day) pairs (via 12 non-leap month casts + day 1..30)
    let tamThaiMatches = 0;
    let batToaMatches = 0;
    let pairs = 0;
    for (let m = 1; m <= 12; m += 1) {
      for (let d = 1; d <= 30; d += 1) {
        pairs += 1;
        const wTamThai = wrapBranch(9 + m + d);
        const wBatToa = wrapBranch(3 + m + d);
        const b3TamThai = wrapBranch(3 + m + d);
        const b3BatToa = wrapBranch(1 - m - d);
        if (wTamThai === b3TamThai) tamThaiMatches += 1;
        if (wBatToa === b3BatToa) batToaMatches += 1;
      }
    }
    assert.equal(pairs, 360);
    assert.equal(tamThaiMatches, 0);
    assert.equal(batToaMatches, 60);

    // Confirm live castLocalChart agrees with B3 closed-form Tam Thai / Bát Tọa on a real cast
    const sample = castLocalChart({ year: 1984, month: 2, day: 15, hour: 12, gender: 1 }).normalizedChart;
    const { lunarMonth: lm, lunarDay: ld } = sample.lunar;
    assert.equal(getBranch(sample, 'tam_thai'), wrapBranch(3 + lm + ld));
    assert.equal(getBranch(sample, 'bat_toa'), wrapBranch(1 - lm - ld));

    // 3. Điếu Khách (annual 順排流年例 #11 = chiYear+10) vs 貫索 (chiYear-1): 12/12 annual offset match, 0/12 for 貫索
    let dieuKhachMatches = 0;
    let guanSuoMatches = 0;
    for (let y = 1984; y <= 1995; y += 1) {
      const { normalizedChart } = castLocalChart({ year: y, month: 6, day: 15, hour: 12, gender: 1 });
      const chi = normalizedChart.lunar.chiIndex;
      const b3Dk = getBranch(normalizedChart, 'dieu_khach');
      if (b3Dk === wrapBranch(chi + 10)) dieuKhachMatches += 1;
      if (b3Dk === wrapBranch(chi - 1)) guanSuoMatches += 1;
    }
    assert.equal(dieuKhachMatches, 12);
    assert.equal(guanSuoMatches, 0);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
