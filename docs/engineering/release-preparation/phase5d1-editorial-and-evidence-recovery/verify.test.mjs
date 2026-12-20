import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { PKG_DIR, REPO_ROOT, canonicalSha256, sha256Lf, verifyPhase5d1 } from './verify.mjs';

function copyPkgToTmp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-p5d1-test-'));
  fs.cpSync(PKG_DIR, tmp, { recursive: true });
  return tmp;
}

function withTmpPkg(fn) {
  const tmp = copyPkgToTmp();
  try {
    fn(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

function rePinAll(tmp) {
  const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  for (const art of manifest.packageArtifacts) {
    const rel = path.basename(art.rel);
    const sub = art.rel.includes('/staged-editorial-reviews/')
      ? path.join('staged-editorial-reviews', rel)
      : rel;
    const abs = path.join(tmp, sub);
    if (fs.existsSync(abs)) {
      const text = fs.readFileSync(abs, 'utf8');
      art.sha256 = sha256Lf(text);
      art.bytes = Buffer.byteLength(text, 'utf8');
    }
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const sumPath = path.join(tmp, 'phase5d1-summary.v1.json');
  const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
  const oldSha = sum.packageSha256;
  for (const name of Object.keys(sum.artifactPins)) {
    sum.artifactPins[name] = sha256Lf(fs.readFileSync(path.join(tmp, name), 'utf8'));
  }
  const { packageSha256: _ignored, ...body } = sum;
  const newSha = canonicalSha256(body);
  sum.packageSha256 = newSha;
  fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
  const readmePath = path.join(tmp, 'README.md');
  fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
}

function copyMockRootWithPhase4(mutator) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-p5d1-root-'));
  const manifest = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'evidence-manifest.v1.json'), 'utf8'));
  for (const inp of manifest.pinnedRepoInputs) {
    const dst = path.join(tmpRoot, inp.path);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, inp.path), dst);
  }
  const p4Path = path.join(
    tmpRoot,
    'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json',
  );
  mutator(p4Path, tmpRoot);
  return tmpRoot;
}

test('Phase 5D.1 package passes full deterministic verification (incl. 33 lifecycle + 76 facts + 14 CE)', () => {
  const res = verifyPhase5d1();
  assert.equal(res.ok, true);
  assert.deepEqual(res.ws1, { total: 10, approved: 8, rejected: 2 });
  assert.equal(res.ws2.verdict, 'VALID_PENDING_GOVERNED_ACTIVATION');
  assert.equal(res.ws2.witnesses, 6);
  assert.deepEqual(res.ws3, { total: 5, verifier: 'VERIFIED', witnesses: 18 });
  assert.deepEqual(res.ws4, { total: 34, verifier: 'VERIFIED', insufficient: 33, blocked: 1, witnesses: 68 });
  assert.deepEqual(res.ws5, {
    bugsUncovered: 5,
    contested: 6,
    lifecycleSpecs: 12,
    baselineWitnesses: 33,
    baselineFactsVerified: 76,
    baselineLifecycleVerified: 33,
    advCounterexamples: 14,
    advLifecycleVerified: 14,
  });
});

test('F10 negative control: unapproved Phase 4 header mutation fails REPO_INPUT_DRIFT, and semantic slice drift fails', () => {
  const badRoot = copyMockRootWithPhase4((p4Path) => {
    const p4 = JSON.parse(fs.readFileSync(p4Path, 'utf8'));
    p4.liveBaselineCounts.v3TotalCandidates = 9999;
    fs.writeFileSync(p4Path, JSON.stringify(p4, null, 2) + '\n', 'utf8');
  });
  try {
    assert.throws(() => verifyPhase5d1({ root: badRoot }), /REPO_INPUT_DRIFT/);
  } finally {
    fs.rmSync(badRoot, { recursive: true, force: true });
  }

  withTmpPkg((tmp) => {
    const sliceDriftRoot = copyMockRootWithPhase4((p4Path) => {
      const p4 = JSON.parse(fs.readFileSync(p4Path, 'utf8'));
      p4.majorDerivedCells[0].reasonCode = 'MUTATED_FOR_TEST';
      fs.writeFileSync(p4Path, JSON.stringify(p4, null, 2) + '\n', 'utf8');
    });
    try {
      const p4NewSha = sha256Lf(
        fs.readFileSync(
          path.join(sliceDriftRoot, 'docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json'),
          'utf8',
        ),
      );
      const mp = path.join(tmp, 'evidence-manifest.v1.json');
      const manifest = JSON.parse(fs.readFileSync(mp, 'utf8'));
      const pin = manifest.pinnedRepoInputs.find((x) => x.path.includes('phase4-derived-cell-reassessment.v1.json'));
      pin.postPr1108LfSha256 = p4NewSha;
      fs.writeFileSync(mp, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      rePinAll(tmp);
      assert.throws(() => verifyPhase5d1({ root: sliceDriftRoot, pkgDir: tmp }), /REPO_INPUT_SEMANTIC_SLICE_DRIFT/);
    } finally {
      fs.rmSync(sliceDriftRoot, { recursive: true, force: true });
    }
  });
});

test('F11 negative controls: duplicate unitId, invalid day 45, fake formationId, and null/wrong lifecycleState fail', () => {
  // Mutation 1: duplicate unitId in WS1 (even with recomputed pins)
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[1].unitId = ws1.units[0].unitId;
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_DUPLICATE_UNIT_ID/);
  });

  // Mutation 2: day 45 in baseline witness (even with recomputed pins)
  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.baselineWitnesses33[0].cast.day = 45;
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /INVALID_WITNESS_CAST|WS5_BASELINE_WITNESS_DRIFT/);
  });

  // Mutation 2b: invalid Gregorian rollover (Feb 30) in WS2 witness
  withTmpPkg((tmp) => {
    const ws2Path = path.join(tmp, 'ws2-wave2-f5-s1-review.v1.json');
    const ws2 = JSON.parse(fs.readFileSync(ws2Path, 'utf8'));
    ws2.witnesses[0].cast.month = 2;
    ws2.witnesses[0].cast.day = 30;
    fs.writeFileSync(ws2Path, JSON.stringify(ws2, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /INVALID_WITNESS_CAST:ws2:/);
  });

  // Mutation 3: nonexistent formationId in adversarial counterexample
  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.adversarialCounterexamples[0].formationId = 'combo_999_fake';
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_UNKNOWN_FORMATION_ID:ce:/);
  });

  // Mutation 4a: expectedLifecycleState: null in baseline witness
  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    ws5.baselineWitnesses33[0].expectedLifecycleState = null;
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_INVALID_EXPECTED_LIFECYCLE_STATE/);
  });

  // Mutation 4b: wrong expectedLifecycleState in baseline witness (use branch-invariant LC-C19-NEG)
  withTmpPkg((tmp) => {
    const ws5Path = path.join(tmp, 'ws5-formations-and-lifecycle-audit.v1.json');
    const ws5 = JSON.parse(fs.readFileSync(ws5Path, 'utf8'));
    const negWitness = ws5.baselineWitnesses33.find((w) => w.id === 'LC-C19-NEG');
    negWitness.expectedLifecycleState = 'FORMATION_BROKEN_PHA_CACH';
    fs.writeFileSync(ws5Path, JSON.stringify(ws5, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS5_LIFECYCLE_STATE_MISMATCH/);
  });
});

test('F12 negative control: mismatched transcriptFullSha256 between WS1 and staged report fails WS1_PROVENANCE_MISMATCH', () => {
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[0].hostTranscriptProvenance.transcriptFullSha256 = 'f'.repeat(64);
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_PROVENANCE_MISMATCH/);
  });
});

test('negative control: tampered summary packageSha256 is rejected', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'phase5d1-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.baseOriginMainSha = '0'.repeat(40);
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /SUMMARY_PACKAGE_SHA_MISMATCH/);
  });
});

test('negative control: broken governance lock is rejected', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'phase5d1-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.claimedReleasedDelta = 7;
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /GOVERNANCE_LOCK_BROKEN/);
  });
});

test('negative control: tampered staged WS1 report fails MANIFEST_ARTIFACT check and WS1_REPORT_SHA_MISMATCH', () => {
  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const firstReportName = path.basename(ws1.units[0].stagedReportPath);
    const rp = path.join(tmp, 'staged-editorial-reviews', firstReportName);
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /MANIFEST_ARTIFACT_(?:BYTES_)?MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const firstReportName = path.basename(ws1.units[0].stagedReportPath);
    const rp = path.join(tmp, 'staged-editorial-reviews', firstReportName);
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_REPORT_SHA_MISMATCH/);
  });
});

test('negative control: WS1 duplicate reviewer session and self-verified WS3 are rejected', () => {
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[1].reviewerSessionId = ws1.units[0].reviewerSessionId;
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_DUPLICATE_SESSION/);
  });

  withTmpPkg((tmp) => {
    const ws3Path = path.join(tmp, 'ws3-major5-classical-research.v1.json');
    const ws3 = JSON.parse(fs.readFileSync(ws3Path, 'utf8'));
    ws3.independentVerifierSessionId = ws3.researcherSessionId;
    fs.writeFileSync(ws3Path, JSON.stringify(ws3, null, 2) + '\n', 'utf8');
    rePinAll(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS3_SELF_VERIFIED/);
  });
});

test('negative control: path traversal in manifest artifact is rejected', () => {
  withTmpPkg((tmp) => {
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.packageArtifacts[0].rel = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/../escape.json';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    const sumPath = path.join(tmp, 'phase5d1-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    const oldSha = sum.packageSha256;
    sum.artifactPins['evidence-manifest.v1.json'] = sha256Lf(fs.readFileSync(manifestPath, 'utf8'));
    const { packageSha256: _ignored, ...body } = sum;
    const newSha = canonicalSha256(body);
    sum.packageSha256 = newSha;
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    const readmePath = path.join(tmp, 'README.md');
    fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /PATH_TRAVERSAL_FORBIDDEN/);
  });
});

test('negative control: CRLF, trailing whitespace, missing final LF, and local path leaks fail hygiene', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n/g, '\r\n'), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /CRLF_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + 'trailing   \n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /TRAILING_WHITESPACE/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').slice(0, -1), 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /MISSING_FINAL_LF/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const winLeak = 'C:' + '\\Users\\' + 'example';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${winLeak}\n`, 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const fwdLeak = 'D:' + '/Project/' + 'example';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${fwdLeak}\n`, 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });
});
