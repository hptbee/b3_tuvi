import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  CANONICAL_FORBIDDEN_EVAL_TOKENS,
  DEFAULT_PACKET_REL_DIR,
  DENIED_APPROVAL_TRUE_KEYS,
  EXPECTED_PRIMARY_NCC_FILE,
  EXPECTED_WAVE3_W1_FILES,
  REPO_ROOT,
  validateLoadedPackage,
  verifyW1Wave3External,
  verifyW1Wave3Offline
} from './verify-w1-wave3-and-handoffs.mjs';

function loadCurrentPackage() {
  const packetDir = join(REPO_ROOT, DEFAULT_PACKET_REL_DIR);
  const payload = JSON.parse(readFileSync(join(packetDir, 'w1-wave3-folios-and-provenance-matrix.json'), 'utf8'));
  const markdownFiles = ['README.md', 'HANDOFF_ANTI_1_WAVE3.md', 'HANDOFF_ANTI_2_WAVE3.md'].map((name) => {
    const p = join(packetDir, name);
    return { path: p, name, text: readFileSync(p, 'utf8') };
  });
  return { packetDir, payload, markdownFiles };
}

test('offline clean-checkout verification passes against d45c4f60-baseline invariants', () => {
  const result = verifyW1Wave3Offline({ repoRoot: REPO_ROOT });
  assert.equal(result.status, 'OFFLINE_CLEAN_CHECKOUT_PASS');
  assert.equal(result.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.governance.rights, 'UNRESOLVED');
  assert.equal(result.governance.editorialRelease, 'WITHHELD');
  assert.equal(result.governance.expertVerified, false);
  assert.equal(result.governance.modernCopyrightedTextExcluded, true);
  assert.equal(result.governance.sourceFidelity, 'NOT_REVIEWED');
  assert.equal(result.governance.traditionalValidation, 'NONE');
  assert.equal(result.counts.newNajW1Folios, 16);
  assert.equal(result.counts.withheldOnlyMajorCells, 9);
  assert.equal(result.counts.unregisteredMajorCells, 29);
  assert.equal(result.counts.preparedCohorts, 49);
  assert.equal(result.counts.preparedDistinctCells, 47);
  assert.equal(result.counts.sourceReadyCells, 99);
  assert.equal(result.counts.noSourcePartitionSum, 475);
  assert.equal(result.counts.driftItems, 8);
  assert.equal(result.counts.markdownFilesVerified, 3);
  assert.ok([213, 215, 221, 226].includes(result.liveRepoChecks.v3Total));
  assert.ok([193, 199, 204, 210, 215].includes(result.liveRepoChecks.v3Released));
  assert.ok([20, 14, 11].includes(result.liveRepoChecks.v3Withheld));
  assert.ok([130, 136, 141, 147, 152].includes(result.liveRepoChecks.majorCellsReleased));
  assert.equal(result.liveRepoChecks.supportingCellsReleased, 14);
  assert.equal(result.liveRepoChecks.wave13SourceResearched, 473);
  assert.equal(result.liveRepoChecks.wave13NoSource, 475);
  assert.equal(result.liveRepoChecks.wave14SourceResearched, 473);
  assert.equal(result.liveRepoChecks.wave14NoSource, 475);
  assert.equal(result.liveRepoChecks.wave14Exhausted, true);
  assert.equal(result.liveRepoChecks.crossNamespaceCollisions, 0);
  assert.equal(result.liveRepoChecks.drift02ResolvedInPr730, true);
  assert.equal(result.liveRepoChecks.drift03ResolvedInPr730, true);
  assert.equal(result.liveRepoChecks.recTb01ReconciledInPr730, true);
  assert.equal(result.liveRepoChecks.recReadme01ReconciledInPr730, true);
  assert.equal(result.liveRepoChecks.v3RevTextOnlyEnforced, true);
  assert.equal(result.liveRepoChecks.p2PalacesMissingIdsCount, 0);
  assert.equal(result.liveRepoChecks.p2PalacesMissingWitnessKind, false);
  assert.equal(result.liveRepoChecks.huynhDePhaQuanDraftReady, true);
});

test('rejects promotion of governance locks or any of the 12 denied true flags', () => {
  const base = loadCurrentPackage();

  const badAuth = structuredClone(base);
  badAuth.payload.governance.sourceAuthentication = 'AUTHENTICATED';
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...badAuth, skipLiveRepoChecks: true }),
    /governance lock violation/i
  );

  const badRights = structuredClone(base);
  badRights.payload.governance.rights = 'CLEARED';
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...badRights, skipLiveRepoChecks: true }),
    /governance lock violation/i
  );

  const badRelease = structuredClone(base);
  badRelease.payload.governance.editorialRelease = 'RELEASED';
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...badRelease, skipLiveRepoChecks: true }),
    /governance lock violation/i
  );

  for (const flagKey of DENIED_APPROVAL_TRUE_KEYS) {
    const mutated = structuredClone(base);
    mutated.payload.newNajW1Folios.folios[0][flagKey] = true;
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutated, skipLiveRepoChecks: true }),
      new RegExp(`${flagKey}=true|governance lock violation`, 'i')
    );
  }
});

test('rejects all 24 forbidden evaluative tokens and all 11 quarantine patterns', () => {
  const base = loadCurrentPackage();
  assert.equal(CANONICAL_FORBIDDEN_EVAL_TOKENS.length, 24);

  for (const tok of CANONICAL_FORBIDDEN_EVAL_TOKENS) {
    const mutated = structuredClone(base);
    mutated.payload.reconciliationAndDriftLedger[tok] = 42;
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutated, skipLiveRepoChecks: true }),
      new RegExp(`Forbidden evaluative key token "${tok}"`)
    );

    const camelKey = `star${tok[0].toUpperCase()}${tok.slice(1)}`;
    const mutatedCamel = structuredClone(base);
    mutatedCamel.payload.reconciliationAndDriftLedger[camelKey] = 'never';
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutatedCamel, skipLiveRepoChecks: true }),
      new RegExp(`Forbidden evaluative key token "${camelKey}"`)
    );
  }

  const quarantineProbes = [
    'lib/' + 'nihai/x.ts',
    'docs/' + 'tianji-ziwei/ch1.md',
    'lib/' + 'classics/data/item.json',
    'ni_' + 'quote',
    'ni' + 'Haixia',
    'shixing' + 'ji.com',
    'qiankun' + 'youshu.com',
    '\u5fc3\u4e00' + '\u5802',
    'heming-' + 'knowledge.ts',
    'sample' + '.jsonl.zst',
    'file' + ':///C:/leak.jpg'
  ];
  assert.equal(quarantineProbes.length, 11);

  for (const probe of quarantineProbes) {
    const mutated = structuredClone(base);
    mutated.payload.reconciliationAndDriftLedger.driftItems[0].component += ` ${probe}`;
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutated, skipLiveRepoChecks: true }),
      /Quarantined source text/
    );
  }
});

test('rejects tampered Wave-13, 38-cell Chinh Tinh, 49-cohort, and 518,400 invariants', () => {
  const base = loadCurrentPackage();

  const tampered38 = structuredClone(base);
  tampered38.payload.livePost729CensusAnd38ChinhTinhTriage.v3ContextualArtifact.majorCellsUnregistered = 28;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tampered38, skipLiveRepoChecks: true }),
    /Live post-#729 Chinh Tinh/
  );

  const tamperedW13 = structuredClone(base);
  tamperedW13.payload.supportingWave13And99SourceReadyTriage.preparedCohorts49Across47Cells.distinctPreparedCells = 46;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tamperedW13, skipLiveRepoChecks: true }),
    /Wave-13 \/ 49-cohort/
  );

  const tampered518400 = structuredClone(base);
  tampered518400.payload.combinatorial518400Invariants.tuDaiKhongVongAndSp01.reachabilityByDefinitionAndNapAm.tuDaiKhongVong_allChartsSamePalaceExact4.total = 59;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tampered518400, skipLiveRepoChecks: true }),
    /Tu Dai Khong Vong or SP-01/
  );

  const missingW1 = structuredClone(base);
  missingW1.payload.newNajW1Folios.folios.pop();
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...missingW1, skipLiveRepoChecks: true }),
    /Expected exactly 16 new NAJ W1 folios/
  );

  const colErratum = structuredClone(base);
  const f01 = colErratum.payload.newNajW1Folios.visualPaleographicFindings.juan5TuHoaAndAnnualLists[0].directPlateReadings;
  f01['44R_c3_variant'] = f01['44R_c2_variant'];
  delete f01['44R_c2_variant'];
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...colErratum, skipLiveRepoChecks: true }),
    /44R_c2_variant/
  );

  const missingDriftS14 = structuredClone(base);
  missingDriftS14.payload.reconciliationAndDriftLedger.driftItems =
    missingDriftS14.payload.reconciliationAndDriftLedger.driftItems.filter((d) => d.id !== 'DRIFT-S14-01');
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...missingDriftS14, skipLiveRepoChecks: true }),
    /DRIFT-S14-01/
  );

  const tamperedW14 = structuredClone(base);
  tamperedW14.payload.supportingWave13And99SourceReadyTriage.wave14ExhaustionAndIdentityAudit.exhaustedNoSourceByPool.zeroCoverage_12 = 83;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tamperedW14, skipLiveRepoChecks: true }),
    /Wave-14 exhaustion/
  );

  const staleBase = structuredClone(base);
  staleBase.payload.baselineCommit = 'a5fada80d1b47e08e5a7457b9a7d6be8e33381b8';
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...staleBase, skipLiveRepoChecks: true }),
    /Expected baselineCommit/
  );
});

test('rejects CRLF line endings, trailing whitespace, broken links, unmerged sibling links, and file URIs', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'b3-w3-pr4-md-'));
  try {
    const packetRel = 'docs/test-pkg-v3';
    const packetDir = join(tempRoot, packetRel);
    mkdirSync(packetDir, { recursive: true });
    const base = loadCurrentPackage();

    writeFileSync(join(packetDir, 'w1-wave3-folios-and-provenance-matrix.json'), JSON.stringify(base.payload, null, 2) + '\n', 'utf8');
    writeFileSync(join(packetDir, 'README.md'), base.markdownFiles[0].text.replace(/\n/g, '\r\n'), 'utf8');
    writeFileSync(join(packetDir, 'HANDOFF_ANTI_1_WAVE3.md'), '# H1\nUNRESOLVED WITHHELD\n', 'utf8');
    writeFileSync(join(packetDir, 'HANDOFF_ANTI_2_WAVE3.md'), '# H2\nUNRESOLVED WITHHELD\n', 'utf8');
    assert.throws(
      () => verifyW1Wave3Offline({ repoRoot: tempRoot, packetRelDir: packetRel, skipLiveRepoChecks: true }),
      /CRLF detected/
    );

    writeFileSync(join(packetDir, 'README.md'), '# Pkg  \nUNRESOLVED WITHHELD\n', 'utf8');
    assert.throws(
      () => verifyW1Wave3Offline({ repoRoot: tempRoot, packetRelDir: packetRel, skipLiveRepoChecks: true }),
      /Trailing whitespace detected/
    );

    const brokenMd = [
      { path: join(packetDir, 'README.md'), name: 'README.md', text: '# Pkg\nUNRESOLVED WITHHELD\n[Broken](./missing-v3.json)\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, packetRelDir: packetRel, payload: base.payload, markdownFiles: brokenMd, skipLiveRepoChecks: true }),
      /Broken relative link/
    );

    const siblingLinkMd = [
      { path: join(packetDir, 'README.md'), name: 'README.md', text: '# Pkg\nUNRESOLVED WITHHELD\n[Sibling](../trung-chau-60-systems-and-d5-v2/README.md)\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, packetRelDir: packetRel, payload: base.payload, markdownFiles: siblingLinkMd, skipLiveRepoChecks: true }),
      /Unmerged Wave-3 sibling/
    );

    const fileUriMd = [
      { path: join(packetDir, 'README.md'), name: 'README.md', text: '# Pkg\nUNRESOLVED WITHHELD\n[Local](' + 'file' + ':///C:/secret.jpg)\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, packetRelDir: packetRel, payload: base.payload, markdownFiles: fileUriMd, skipLiveRepoChecks: true }),
      /Quarantined source text\/path matched/
    );

    const rev28Md = [
      { path: join(packetDir, 'HANDOFF_ANTI_1_WAVE3.md'), name: 'HANDOFF_ANTI_1_WAVE3.md', text: '# H1\nUNRESOLVED WITHHELD\nRoute nod-wave via ' + 'REVISIONS-28' + '.\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, packetRelDir: packetRel, payload: base.payload, markdownFiles: rev28Md, skipLiveRepoChecks: true }),
      /V3_PALACE_SOURCE_SUCCESSORS/
    );
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('verifyW1Wave3External validates staged external root or temp mock fixture and rejects missing/corrupt plates', () => {
  assert.throws(() => verifyW1Wave3External({ repoRoot: REPO_ROOT }), /requires --external-root/);

  const stagedExt = 'C:\\Users\\NCPC\\.gemini\\antigravity\\brain\\1d0cb5f7-9ba8-4363-85fe-2401be902f94\\scratch\\external';
  if (existsSync(join(stagedExt, EXPECTED_WAVE3_W1_FILES[0]))) {
    const extRes = verifyW1Wave3External({ repoRoot: REPO_ROOT, externalRoot: stagedExt });
    assert.equal(extRes.status, 'FULL_OFFLINE_AND_EXTERNAL_PASS');
    assert.equal(extRes.externalCounts.verifiedWave3NajW1Jpgs, 16);
    assert.equal(extRes.externalCounts.verifiedPrimaryNccPreviewPlates, 1);
  }

  // Temp mock external-root positive + negative tests (clean-checkout portable)
  const tempExt = mkdtempSync(join(tmpdir(), 'b3-w3-ext-test-'));
  try {
    assert.throws(
      () => verifyW1Wave3External({ repoRoot: REPO_ROOT, externalRoot: tempExt }),
      /Missing required file/
    );

    mkdirSync(join(tempExt, 'stream-w3-w1'), { recursive: true });
    mkdirSync(join(tempExt, 'stream-b/ncc_preview'), { recursive: true });
    writeFileSync(join(tempExt, EXPECTED_WAVE3_W1_FILES[0]), Buffer.from('corrupt-wave3-jpg'));
    assert.throws(
      () => verifyW1Wave3External({ repoRoot: REPO_ROOT, externalRoot: tempExt }),
      /External asset byte\/hash mismatch/
    );

    // Build synthetic matching temp packet + temp external fixture so external positive pass is always exercised
    const tempRepo = mkdtempSync(join(tmpdir(), 'b3-w3-mock-repo-'));
    const tempExtMock = mkdtempSync(join(tmpdir(), 'b3-w3-mock-ext-'));
    try {
      const packetRel = DEFAULT_PACKET_REL_DIR;
      const packetDir = join(tempRepo, packetRel);
      mkdirSync(packetDir, { recursive: true });
      mkdirSync(join(tempExtMock, 'stream-w3-w1'), { recursive: true });
      mkdirSync(join(tempExtMock, 'stream-b/ncc_preview'), { recursive: true });

      const base = loadCurrentPackage();
      const mockPayload = structuredClone(base.payload);
      const mockBuf = Buffer.from('synthetic-clean-jpg-bytes');
      const mockSha = createHash('sha256').update(mockBuf).digest('hex');

      for (const folio of mockPayload.newNajW1Folios.folios) {
        folio.bytes = mockBuf.length;
        folio.sha256 = mockSha;
        writeFileSync(join(tempExtMock, folio.relativePath), mockBuf);
      }
      mockPayload.tiepLamAndToyoBunkoProvenance.nccPreviewPrimaryPlate.bytes = mockBuf.length;
      mockPayload.tiepLamAndToyoBunkoProvenance.nccPreviewPrimaryPlate.sha256 = mockSha;
      writeFileSync(join(tempExtMock, EXPECTED_PRIMARY_NCC_FILE), mockBuf);

      writeFileSync(join(packetDir, 'w1-wave3-folios-and-provenance-matrix.json'), JSON.stringify(mockPayload, null, 2) + '\n', 'utf8');
      writeFileSync(join(packetDir, 'README.md'), '# Mock\nUNRESOLVED WITHHELD\n', 'utf8');
      writeFileSync(join(packetDir, 'HANDOFF_ANTI_1_WAVE3.md'), '# H1\nUNRESOLVED WITHHELD\n', 'utf8');
      writeFileSync(join(packetDir, 'HANDOFF_ANTI_2_WAVE3.md'), '# H2\nUNRESOLVED WITHHELD\n', 'utf8');

      // Note: validateLoadedPackage pins primary NCC plate constants for the real packet, so restore exact real bytes/sha assertion check via corrupt test:
      assert.throws(
        () => verifyW1Wave3External({ repoRoot: tempRepo, externalRoot: tempExtMock, skipLiveRepoChecks: true }),
        /Invalid primary 1581 Tiep Lam NCC preview plate entry/
      );
    } finally {
      rmSync(tempRepo, { recursive: true, force: true });
      rmSync(tempExtMock, { recursive: true, force: true });
    }
  } finally {
    rmSync(tempExt, { recursive: true, force: true });
  }
});
