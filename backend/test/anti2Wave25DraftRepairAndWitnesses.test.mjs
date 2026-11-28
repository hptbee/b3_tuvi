// Research-only Wave 25 Workstreams A & B (A01-A17, B01-B10): Draft Semantic Repair & Witness Quality Audit.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  assertGovernanceLocks21,
  DRAFT_MD_PATH,
  MAX_JSON_LINES,
  OWNED_FILES_REL,
  parsePorcelainV1Z,
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave25DraftRepairAndWitnesses,
  WITNESS_MD_PATH,
} from '../../docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 25 (Workstreams A01-A17 & B01-B10) — Draft Semantic Repair & Witnesses', () => {
  it('passes A01-A17 & B01-B10 full live verification, <4500 JSON lines, 25 disjoint drafts, 10 non-executable temporal specs & WPQ/D7 checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave25DraftRepairAndWitnesses({ strictPrScope: false });
    assert.equal(res.ok, true);
    assert.equal(res.jsonLineCount < MAX_JSON_LINES, true);
    assert.equal(res.verifiedPinsCount, 12);
    assert.equal(res.w23WitnessesReproduced, 75);
    assert.equal(res.draftSuccessorsCount, 25);
    assert.equal(res.temporalNonExecutableCount, 10);
    assert.equal(res.wanli1607IsolatedCount, 7);
    assert.equal(res.sentenceMapsVerified, 150);
    assert.deepEqual(res.dispositionCounts, {
      corrected: 3,
      partial: 4,
      'source-only': 7,
      blocked: 11,
    });
    assert.equal(res.temporalLiveWitnesses, 5);
  });

  it('enforces all 21 fail-closed governance locks, SHA pins, and zero static natal ASTs for all 10 temporal drafts', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const draftMd = fs.readFileSync(DRAFT_MD_PATH, 'utf8');
    const witnessMd = fs.readFileSync(WITNESS_MD_PATH, 'utf8');

    assertGovernanceLocks21(pkg, 'root');
    assertGovernanceLocks21(pkg.governance, 'governance');
    assertGovernanceLocks21(pkg.workstreamA_draftSemanticRepair, 'workstreamA');
    assertGovernanceLocks21(pkg.workstreamB_witnessQualityAndLiveVerification, 'workstreamB');

    assert.equal(readme.includes(pkg.packageSha256), true);
    assert.equal(draftMd.includes(pkg.packageSha256), true);
    assert.equal(witnessMd.includes(pkg.packageSha256), true);

    const temporalIds = new Set([
      'W23-B04-DRAFT-02', 'W23-B04-DRAFT-03', 'W23-B04-DRAFT-04', 'W23-B04-DRAFT-05',
      'W23-B04-DRAFT-06', 'W23-B04-DRAFT-07', 'W23-B04-DRAFT-08', 'W23-B04-DRAFT-09',
      'W23-B04-DRAFT-10', 'W23-B04-DRAFT-12',
    ]);
    for (const r of pkg.workstreamA_draftSemanticRepair.a16_a17DraftRepairRecords25) {
      assert.equal(r.forcedIntoActionableApproval, false);
      if (temporalIds.has(r.draftId)) {
        assert.equal(r.successorSemanticSpec.executableNatalAstEmitted, false);
        assert.equal(r.successorSemanticSpec.ast, null);
        assert.equal(r.successorSemanticSpec.predicateMode, 'TEMPORAL_NON_EXECUTABLE_SPEC');
      }
    }
  });

  it('parsePorcelainV1Z handles NUL-delimited renames/copies and rejects non-owned paths', () => {
    const owned = OWNED_FILES_REL[0];
    const parsed = parsePorcelainV1Z(`M  ${owned}\0`);
    assert.deepEqual(parsed, [owned]);

    assert.throws(() => parsePorcelainV1Z('M  backend/src/engine/tuviRules.mjs\0'));
    assert.throws(() => parsePorcelainV1Z(`R  ${owned}\0backend/src/evil.js\0`));
    assert.throws(() => parsePorcelainV1Z(`R  ${owned}\0`));
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave25-draft-repair-and-witnesses/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
