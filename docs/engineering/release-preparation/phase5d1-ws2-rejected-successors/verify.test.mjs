import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { PKG_DIR, canonicalSha256, sha256Lf, verifyWs2RejectedSuccessors } from './verify.mjs';
import { digestOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';

function copyPkgToTmp() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-ws2-test-'));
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
  const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
  const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
  const oldSha = sum.packageSha256;
  const revText = fs.readFileSync(path.join(tmp, 'REVISIONS-48.staged.json'), 'utf8');
  sum.artifactPins['REVISIONS-48.staged.json'] = {
    sha256: sha256Lf(revText),
    bytes: Buffer.byteLength(revText, 'utf8'),
  };
  for (const unit of sum.remediatedUnits) {
    const bRel = unit.stagedR1BundlePath.split('phase5d1-ws2-rejected-successors/')[1];
    const bText = fs.readFileSync(path.join(tmp, bRel), 'utf8');
    const bSha = sha256Lf(bText);
    const bBytes = Buffer.byteLength(bText, 'utf8');
    unit.stagedR1BundleSha256 = bSha;
    unit.stagedR1BundleBytes = bBytes;
    sum.artifactPins[bRel] = { sha256: bSha, bytes: bBytes };

    const rRel = unit.stagedR1Review.stagedReportPath.split('phase5d1-ws2-rejected-successors/')[1];
    const rText = fs.readFileSync(path.join(tmp, rRel), 'utf8');
    const rSha = sha256Lf(rText);
    const rBytes = Buffer.byteLength(rText, 'utf8');
    unit.stagedR1Review.reportSha256 = rSha;
    unit.stagedR1Review.reportBytes = rBytes;
    sum.artifactPins[rRel] = { sha256: rSha, bytes: rBytes };
  }
  const { packageSha256: _ignored, ...body } = sum;
  const newSha = canonicalSha256(body);
  sum.packageSha256 = newSha;
  fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
  const readmePath = path.join(tmp, 'README.md');
  fs.writeFileSync(readmePath, fs.readFileSync(readmePath, 'utf8').replace(oldSha, newSha), 'utf8');
}

function mutateRev48(tmp, mutator) {
  const revPath = path.join(tmp, 'REVISIONS-48.staged.json');
  const doc = JSON.parse(fs.readFileSync(revPath, 'utf8'));
  mutator(doc);
  fs.writeFileSync(revPath, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  rePinSummary(tmp);
}

test('WS2 staged remediation package passes full verification, +r1 bundle parity, approved +r1 reports, and 24-session disjointness', () => {
  const res = verifyWs2RejectedSuccessors();
  assert.equal(res.ok, true);
  assert.equal(res.globallyDisjointSessions, 24);
  assert.equal(
    res.units['P2:huu_bat:menh:3'].r1ContentDigest,
    '47683458db63ba3d1a903c619cb46dacd96768c486b17d2c0ced7d73734288e6',
  );
  assert.equal(res.units['P2:huu_bat:menh:3'].decision, 'approved');
  assert.equal(res.units['P2:huu_bat:menh:3'].reviewerSessionId, '164c23ff-a99e-4e8b-b438-f35586eb48c9');
  assert.equal(
    res.units['P2M3:pha_quan:menh:28'].r1ContentDigest,
    'd7f88a1f8df25892e4c655661c6cc8a5deb91f3e5bd34857d349ffc907e84435',
  );
  assert.equal(res.units['P2M3:pha_quan:menh:28'].decision, 'approved');
  assert.equal(res.units['P2M3:pha_quan:menh:28'].reviewerSessionId, 'ee255171-87ce-44b6-b847-a2e70de32119');
});

test('negative controls: P2:huu_bat:menh:3 regression defects fail even when repinned', () => {
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.paragraphs[0] = r.editorial.paragraphs[0].replace('tuy mang bệnh tật', 'tuy mang bệnh tật nhẹ');
      r.sentenceMap.find((m) => m.field === 'paragraphs').sha256 = digestOf(r.editorial.paragraphs);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /HB3_SOFTENED_NHE_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.paragraphs[1] = r.editorial.paragraphs[1].replace(
        'sát tinh tụ hội thì chủ về tầm thường',
        'sát tinh tụ hội khiến công danh tầm thường',
      );
      r.sentenceMap.find((m) => m.field === 'paragraphs').sha256 = digestOf(r.editorial.paragraphs);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /HB3_P1_NARROWED_CONG_DANH_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.conditionVi = `${r.editorial.conditionVi} (extra)`;
      r.sentenceMap.find((m) => m.field === 'conditionVi').sha256 = digestOf(r.editorial.conditionVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /UNCHANGED_FIELD_DRIFT/);
  });
});

test('negative controls: P2M3:pha_quan:menh:28 regression defects and sentenceMap gaps fail even when repinned', () => {
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[1];
      r.editorial.relationNoticeVi = r.editorial.relationNoticeVi.replace(
        'cùng Hỏa Tinh, Kình Dương, Đà La',
        'tại cung Thân',
      );
      r.sentenceMap.find((m) => m.field === 'relationNoticeVi').sha256 = digestOf(r.editorial.relationNoticeVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /PQ28_relationNoticeVi_MISSING_HOA_DUONG_DA/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[1];
      r.editorial.relationNoticeVi = `${r.editorial.relationNoticeVi} Liêm Trinh luôn đối cung ở Tý Ngọ.`;
      r.sentenceMap.find((m) => m.field === 'relationNoticeVi').sha256 = digestOf(r.editorial.relationNoticeVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /PQ28_UNCITED_GEOMETRY_SHORTHAND_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[1];
      const sm = r.sentenceMap.find((m) => m.field === 'exclusionVi');
      sm.sourceIds = sm.sourceIds.filter((id) => id !== 'J2-367');
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /PQ28_EXCLUSION_SENTENCEMAP_MISSING_SOURCES/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[1];
      const sm = r.sentenceMap.find((m) => m.field === 'attributionVi');
      sm.sourceIds = sm.sourceIds.filter((id) => id !== 'J2-378');
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /PQ28_ATTRIBUTION_SENTENCEMAP_MISSING_SOURCES/);
  });
});

test('negative controls: staged +r1 review reports, author/reviewer session separation, and F3 summary metadata fail when tampered', () => {
  // Tampered report decision (even when repinned)
  withTmpPkg((tmp) => {
    const sum = JSON.parse(fs.readFileSync(path.join(tmp, 'ws2-remediation-summary.v1.json'), 'utf8'));
    const rRel = sum.remediatedUnits[0].stagedR1Review.stagedReportPath.split('phase5d1-ws2-rejected-successors/')[1];
    const rPath = path.join(tmp, rRel);
    const rep = JSON.parse(fs.readFileSync(rPath, 'utf8'));
    rep.decision = 'rejected';
    fs.writeFileSync(rPath, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /STAGED_R1_DECISION_OR_RUBRIC_INVALID/);
  });

  // Missing provenanceEvidence on approval (even when repinned)
  withTmpPkg((tmp) => {
    const sum = JSON.parse(fs.readFileSync(path.join(tmp, 'ws2-remediation-summary.v1.json'), 'utf8'));
    const rRel = sum.remediatedUnits[0].stagedR1Review.stagedReportPath.split('phase5d1-ws2-rejected-successors/')[1];
    const rPath = path.join(tmp, rRel);
    const rep = JSON.parse(fs.readFileSync(rPath, 'utf8'));
    rep.provenanceEvidence = '';
    fs.writeFileSync(rPath, JSON.stringify(rep, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(
      () => verifyWs2RejectedSuccessors({ pkgDir: tmp }),
      /STAGED_R1_POLICY_DECISION_INVALID:P2:huu_bat:menh:3:AI_PROVENANCE_EVIDENCE_MISSING/,
    );
  });

  // F2: Author == reviewer session collision genuinely reaches SESSION_DISJOINTNESS_BROKEN
  withTmpPkg((tmp) => {
    const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    sum.remediatedUnits[0].stagedR1Review.reviewerSessionId = 'ac774eab-520d-4129-9c0d-6f07cd55f42b';
    sum.authorReviewerSessionLog.r1IndependentReviewers[0].conversationId = 'ac774eab-520d-4129-9c0d-6f07cd55f42b';
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /SESSION_DISJOINTNESS_BROKEN/);
  });

  // F3: Tampered summary metadata fields fail even when repinned
  withTmpPkg((tmp) => {
    const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    sum.authorReviewerSessionLog.globallyDisjointSessionsAcrossPr1109AndWs2 = 99;
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /WS2_SESSION_LOG_COUNT_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    sum.authorReviewerSessionLog.r1IndependentReviewers[0].model = 'wrong-model';
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /R1_SESSION_LOG_METADATA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    sum.remediatedUnits[0].stagedR1Review.decision = 'rejected';
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /STAGED_R1_SUMMARY_METADATA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const sumPath = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const sum = JSON.parse(fs.readFileSync(sumPath, 'utf8'));
    sum.remediatedUnits[0].stagedR1Review.hostTranscriptProvenance.hostVerifiedModels = ['wrong-model'];
    fs.writeFileSync(sumPath, JSON.stringify(sum, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /R1_HOST_PROVENANCE_METADATA_MISMATCH/);
  });

  // Unlisted extra file in staged-r1-reviews/
  withTmpPkg((tmp) => {
    fs.writeFileSync(path.join(tmp, 'staged-r1-reviews', 'extra-orphan.json'), '{}\n', 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /UNLISTED_STAGED_R1_REVIEW/);
  });

  // F2: Unlisted extra top-level file in pkgDir
  withTmpPkg((tmp) => {
    fs.writeFileSync(path.join(tmp, 'stray-top-level.txt'), 'stray\n', 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /UNLISTED_TOP_LEVEL_ENTRY/);
  });
});

test('negative controls: F1 textRegressionReasons, personalPrediction kind, Han char, rights wording, sentenceMap hash, and bundle tampering fail', () => {
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.detailVi = `${r.editorial.detailVi} 帶疾`;
      r.sentenceMap.find((m) => m.field === 'detailVi').sha256 = digestOf(r.editorial.detailVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /HAN_CHAR_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.detailVi = `${r.editorial.detailVi} Bản quyền nguồn chưa rõ.`;
      r.sentenceMap.find((m) => m.field === 'detailVi').sha256 = digestOf(r.editorial.detailVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /RIGHTS_WORDING_FORBIDDEN/);
  });

  // F1: personalPredictionHits uses h.kind (non-empty concrete kind in error message)
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.detailVi = `${r.editorial.detailVi} Bạn sẽ chết sớm.`;
      r.sentenceMap.find((m) => m.field === 'detailVi').sha256 = digestOf(r.editorial.detailVi);
    });
    assert.throws(
      () => verifyWs2RejectedSuccessors({ pkgDir: tmp }),
      /PERSONAL_PREDICTION_FORBIDDEN:P2:huu_bat:menh:3:[A-Z0-9_]+/,
    );
  });

  // F1: textRegressionReasons catches unaccented prediction ("ban se chet som") that personalPredictionHits alone misses
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      const r = doc.revisions[0];
      r.editorial.detailVi = `${r.editorial.detailVi} ban se chet som.`;
      r.sentenceMap.find((m) => m.field === 'detailVi').sha256 = digestOf(r.editorial.detailVi);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /TEXT_REGRESSION_FORBIDDEN:P2:huu_bat:menh:3:REGRESSION_PREDICTION/);
  });

  // Stale sentenceMap sha256
  withTmpPkg((tmp) => {
    mutateRev48(tmp, (doc) => {
      doc.revisions[0].sentenceMap[0].sha256 = '0'.repeat(64);
    });
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /SENTENCEMAP_SHA_MISMATCH/);
  });

  // Tampered staged +r1 bundle even when repinned
  withTmpPkg((tmp) => {
    const sum = JSON.parse(fs.readFileSync(path.join(tmp, 'ws2-remediation-summary.v1.json'), 'utf8'));
    const rel = sum.remediatedUnits[0].stagedR1BundlePath.split('phase5d1-ws2-rejected-successors/')[1];
    const bPath = path.join(tmp, rel);
    const b = JSON.parse(fs.readFileSync(bPath, 'utf8'));
    b.publicContent.cautionVi = 'tampered';
    fs.writeFileSync(bPath, JSON.stringify(b, null, 2) + '\n', 'utf8');
    rePinSummary(tmp);
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /STAGED_BUNDLE_PARITY_MISMATCH/);
  });
});

test('negative controls: governance locks, packageSha256, F12 gate, CRLF, local path leak, and F2 strict path traversal fail', () => {
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.claimedReleasedDelta = 3;
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /GOVERNANCE_LOCK_BROKEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    obj.branch = 'tampered-branch';
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /SUMMARY_PACKAGE_SHA_MISMATCH/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(
      p,
      fs.readFileSync(p, 'utf8').replaceAll('OWNER_VERIFICATION_REQUIRED_BEFORE_LEDGER_RECORDING', 'REMOVED'),
      'utf8',
    );
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /README_MISSING_PROVENANCE_GATE/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/\n/g, '\r\n'), 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /CRLF_FORBIDDEN/);
  });

  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'README.md');
    const leak = 'D:' + '/Project/' + 'secret';
    fs.writeFileSync(p, fs.readFileSync(p, 'utf8') + `leak ${leak}\n`, 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /LOCAL_PATH_LEAK/);
  });

  // F2: Path traversal genuinely reaches PATH_TRAVERSAL_FORBIDDEN (not BUNDLE_PATH_MISMATCH)
  withTmpPkg((tmp) => {
    const p = path.join(tmp, 'ws2-remediation-summary.v1.json');
    const obj = JSON.parse(fs.readFileSync(p, 'utf8'));
    const oldSha = obj.packageSha256;
    obj.remediatedUnits[0].stagedR1BundlePath =
      'docs/engineering/release-preparation/phase5d1-ws2-rejected-successors/../escape.json';
    const { packageSha256: _ignored, ...body } = obj;
    const newSha = canonicalSha256(body);
    obj.packageSha256 = newSha;
    fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n', 'utf8');
    const rp = path.join(tmp, 'README.md');
    fs.writeFileSync(rp, fs.readFileSync(rp, 'utf8').replace(oldSha, newSha), 'utf8');
    assert.throws(() => verifyWs2RejectedSuccessors({ pkgDir: tmp }), /PATH_TRAVERSAL_FORBIDDEN/);
  });
});
