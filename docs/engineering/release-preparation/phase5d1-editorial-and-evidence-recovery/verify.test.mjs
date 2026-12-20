import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { PKG_DIR, canonicalSha256, sha256Lf, verifyPhase5d1 } from './verify.mjs';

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

function rePinSummary(tmp) {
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

test('Phase 5D.1 package passes full deterministic verification', () => {
  const res = verifyPhase5d1();
  assert.equal(res.ok, true);
  assert.deepEqual(res.ws1, { total: 10, approved: 8, rejected: 2 });
  assert.equal(res.ws2.verdict, 'VALID_PENDING_GOVERNED_ACTIVATION');
  assert.equal(res.ws2.witnesses, 6);
  assert.deepEqual(res.ws3, { total: 5, verifier: 'VERIFIED', witnesses: 18 });
  assert.deepEqual(res.ws4, { total: 34, verifier: 'VERIFIED', insufficient: 33, blocked: 1, witnesses: 68 });
  assert.deepEqual(res.ws5, { bugsUncovered: 5, contested: 6, lifecycleSpecs: 12, baselineWitnesses: 33, advCounterexamples: 14 });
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

test('negative control: tampered staged WS1 report fails MANIFEST_ARTIFACT_BYTES_MISMATCH or MANIFEST_ARTIFACT_MISMATCH', () => {
  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const firstReportName = path.basename(ws1.units[0].stagedReportPath);
    const rp = path.join(tmp, 'staged-editorial-reviews', firstReportName);
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    fs.writeFileSync(rp, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /MANIFEST_ARTIFACT_(?:BYTES_)?MISMATCH/);
  });
});

test('negative control: WS1_REPORT_SHA_MISMATCH triggers even when manifest is updated', () => {
  withTmpPkg((tmp) => {
    const ws1 = JSON.parse(fs.readFileSync(path.join(tmp, 'ws1-editorial-clearance.v1.json'), 'utf8'));
    const firstReportName = path.basename(ws1.units[0].stagedReportPath);
    const rp = path.join(tmp, 'staged-editorial-reviews', firstReportName);
    const rep = JSON.parse(fs.readFileSync(rp, 'utf8'));
    rep.summary = 'tampered summary';
    const nextText = JSON.stringify(rep, null, 2) + '\n';
    fs.writeFileSync(rp, nextText, 'utf8');
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const art = manifest.packageArtifacts.find((a) => a.rel.endsWith(firstReportName));
    art.sha256 = sha256Lf(nextText);
    art.bytes = Buffer.byteLength(nextText, 'utf8');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_REPORT_SHA_MISMATCH/);
  });
});

test('negative control: WS1 duplicate reviewer session and self-verified WS3 are rejected', () => {
  withTmpPkg((tmp) => {
    const ws1Path = path.join(tmp, 'ws1-editorial-clearance.v1.json');
    const ws1 = JSON.parse(fs.readFileSync(ws1Path, 'utf8'));
    ws1.units[1].reviewerSessionId = ws1.units[0].reviewerSessionId;
    fs.writeFileSync(ws1Path, JSON.stringify(ws1, null, 2) + '\n', 'utf8');
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const art = manifest.packageArtifacts.find((a) => a.rel.endsWith('ws1-editorial-clearance.v1.json'));
    const ws1Text = fs.readFileSync(ws1Path, 'utf8');
    art.sha256 = sha256Lf(ws1Text);
    art.bytes = Buffer.byteLength(ws1Text, 'utf8');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS1_DUPLICATE_SESSION/);
  });

  withTmpPkg((tmp) => {
    const ws3Path = path.join(tmp, 'ws3-major5-classical-research.v1.json');
    const ws3 = JSON.parse(fs.readFileSync(ws3Path, 'utf8'));
    ws3.independentVerifierSessionId = ws3.researcherSessionId;
    fs.writeFileSync(ws3Path, JSON.stringify(ws3, null, 2) + '\n', 'utf8');
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const art = manifest.packageArtifacts.find((a) => a.rel.endsWith('ws3-major5-classical-research.v1.json'));
    const ws3Text = fs.readFileSync(ws3Path, 'utf8');
    art.sha256 = sha256Lf(ws3Text);
    art.bytes = Buffer.byteLength(ws3Text, 'utf8');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyPhase5d1({ pkgDir: tmp }), /WS3_SELF_VERIFIED/);
  });
});

test('negative control: path traversal in manifest artifact is rejected', () => {
  withTmpPkg((tmp) => {
    const manifestPath = path.join(tmp, 'evidence-manifest.v1.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifest.packageArtifacts[0].rel = 'docs/engineering/release-preparation/phase5d1-editorial-and-evidence-recovery/../escape.json';
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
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
