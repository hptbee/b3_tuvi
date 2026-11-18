import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DEFAULT_PACKET_REL_DIR,
  FORBIDDEN_NUMERIC_KEYS,
  REPO_ROOT,
  checkRecCensus01Docs,
  validateLoadedPackage,
  verifyW1Wave2External,
  verifyW1Wave2Offline
} from './verify-w1-wave2-and-handoffs.mjs';

function loadCurrentPackage() {
  const packetDir = join(REPO_ROOT, DEFAULT_PACKET_REL_DIR);
  const payload = JSON.parse(readFileSync(join(packetDir, 'w1-new-folios-and-reconciliation.json'), 'utf8'));
  const markdownFiles = ['README.md', 'HANDOFF_ANTI_1_WAVE2.md', 'HANDOFF_ANTI_2_WAVE2.md'].map((name) => {
    const p = join(packetDir, name);
    return { path: p, name, text: readFileSync(p, 'utf8') };
  });
  return { packetDir, payload, markdownFiles };
}

test('offline clean-checkout verification passes against fe40f2c8 repository invariants', () => {
  const result = verifyW1Wave2Offline({ repoRoot: REPO_ROOT });
  assert.equal(result.status, 'OFFLINE_CLEAN_CHECKOUT_PASS');
  assert.equal(result.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.governance.rights, 'UNRESOLVED');
  assert.equal(result.governance.editorialRelease, 'WITHHELD');
  assert.equal(result.governance.expertVerified, false);
  assert.equal(result.governance.modernCopyrightedTextExcluded, true);
  assert.equal(result.counts.newNajW1Folios, 16);
  assert.equal(result.counts.streamBStagedPlates, 10);
  assert.equal(result.counts.otherExternalWitnesses, 3);
  assert.equal(result.counts.juan6WorkedCharts, 9);
  assert.equal(result.counts.reconciliationItems, 5);
  assert.equal(result.counts.markdownFilesVerified, 3);
  assert.equal(result.liveRepoChecks.pr722Candidates, 83);
  assert.equal(result.liveRepoChecks.wave12Counts.sourceResearched, 464);
  assert.equal(result.liveRepoChecks.wave12Counts.noSourceCells, 484);
  assert.equal(result.liveRepoChecks.wave12Counts.remainingTo500Target, 36);
  assert.equal(result.liveRepoChecks.preparedUnits, 47);
  assert.equal(result.liveRepoChecks.preparedDistinctCells, 45);
  assert.equal(result.liveRepoChecks.idCollisions, 0);
  assert.equal(result.liveRepoChecks.definitionsOmitsThan, true);
  assert.equal(result.liveRepoChecks.chartQueryResolvesThan, true);
  assert.equal(result.liveRepoChecks.recTb01Line134Verified, true);
  assert.equal(result.liveRepoChecks.recCensus01TypoVerified, true);
  assert.ok(
    ['PRE_PR729_44_CELL_TYPO', 'POST_PR729_RECONCILED_49_COHORTS'].includes(
      result.liveRepoChecks.recCensus01DocState
    )
  );
  assert.equal(result.liveRepoChecks.recReadme01Line34Verified, true);
});

test('rejects promotion of governance flags or expertVerified=true', () => {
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

  const badExpert = structuredClone(base);
  badExpert.payload.hwPaleographicLedger.priority1_executableAndReleaseBlocking[0].expertVerified = true;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...badExpert, skipLiveRepoChecks: true }),
    /expertVerified=true/
  );
});

test('rejects all forbidden evaluative numeric keys and quarantined prose leaks', () => {
  const base = loadCurrentPackage();

  for (const key of FORBIDDEN_NUMERIC_KEYS) {
    const mutated = structuredClone(base);
    mutated.payload.reconciliationLedger.items[0][key] = 95;
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutated, skipLiveRepoChecks: true }),
      new RegExp(`Forbidden evaluative numeric key "${key}"`)
    );
  }

  for (const leakedFragment of ['lib/' + 'nihai/foo.ts', 'docs/' + 'tianji-ziwei/ch1.md', 'ni_' + 'quote', 'shixingji' + '.club']) {
    const mutated = structuredClone(base);
    mutated.payload.reconciliationLedger.items[0].verifiedEvidence += ` ${leakedFragment}`;
    assert.throws(
      () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...mutated, skipLiveRepoChecks: true }),
      /Quarantined source text/
    );
  }
});

test('rejects tampered Wave-12 census arithmetic, prepared cell counts, and missing W1 folios', () => {
  const base = loadCurrentPackage();

  const tamperedCensus = structuredClone(base);
  tamperedCensus.payload.crossWaveZeroDuplicationAndLayerBoundaries.wave12SupportingCensus.remainingTo500Target = 40;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tamperedCensus, skipLiveRepoChecks: true }),
    /Cross-wave summary counts/
  );

  const tamperedCells = structuredClone(base);
  tamperedCells.payload.crossWaveZeroDuplicationAndLayerBoundaries.preparedWave3Cohorts.distinctCells = 44;
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...tamperedCells, skipLiveRepoChecks: true }),
    /Cross-wave summary counts/
  );

  const missingFolio = structuredClone(base);
  missingFolio.payload.newNajW1Folios.folios.pop();
  assert.throws(
    () => validateLoadedPackage({ repoRoot: REPO_ROOT, ...missingFolio, skipLiveRepoChecks: true }),
    /Expected exactly 16 new NAJ W1 folios/
  );
});

test('rejects CRLF line endings, trailing whitespace, broken relative markdown links, and file:// URIs', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'b3-w1-handoff-md-'));
  try {
    const packetRel = 'docs/test-pkg';
    const packetDir = join(tempRoot, packetRel);
    mkdirSync(packetDir, { recursive: true });
    const base = loadCurrentPackage();

    writeFileSync(join(packetDir, 'w1-new-folios-and-reconciliation.json'), JSON.stringify(base.payload, null, 2) + '\n', 'utf8');
    writeFileSync(join(packetDir, 'README.md'), base.markdownFiles[0].text.replace(/\n/g, '\r\n'), 'utf8');
    writeFileSync(join(packetDir, 'HANDOFF_ANTI_1_WAVE2.md'), '# H1\nUNRESOLVED WITHHELD\n', 'utf8');
    writeFileSync(join(packetDir, 'HANDOFF_ANTI_2_WAVE2.md'), '# H2\nUNRESOLVED WITHHELD\n', 'utf8');
    assert.throws(
      () => verifyW1Wave2Offline({ repoRoot: tempRoot, packetRelDir: packetRel, skipLiveRepoChecks: true }),
      /CRLF detected/
    );

    writeFileSync(join(packetDir, 'README.md'), '# Pkg  \nUNRESOLVED WITHHELD\n', 'utf8');
    assert.throws(
      () => verifyW1Wave2Offline({ repoRoot: tempRoot, packetRelDir: packetRel, skipLiveRepoChecks: true }),
      /Trailing whitespace detected/
    );

    const brokenMd = [
      { path: join(packetDir, 'README.md'), name: 'README.md', text: '# Pkg\nUNRESOLVED WITHHELD\n[Broken](./missing-file.json)\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, payload: base.payload, markdownFiles: brokenMd, skipLiveRepoChecks: true }),
      /Broken relative link/
    );

    const fileUriMd = [
      { path: join(packetDir, 'README.md'), name: 'README.md', text: '# Pkg\nUNRESOLVED WITHHELD\n[Local](file:///C:/secret.jpg)\n' }
    ];
    assert.throws(
      () => validateLoadedPackage({ repoRoot: tempRoot, packetDir, payload: base.payload, markdownFiles: fileUriMd, skipLiveRepoChecks: true }),
      /Forbidden machine-local file:\/\/ link/
    );
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('verifyW1Wave2External rejects missing --external-root, missing JPGs, and corrupt JPG byte/sha256', () => {
  assert.throws(() => verifyW1Wave2External({ repoRoot: REPO_ROOT }), /requires --external-root/);

  const tempExt = mkdtempSync(join(tmpdir(), 'b3-w1-ext-test-'));
  try {
    assert.throws(
      () => verifyW1Wave2External({ repoRoot: REPO_ROOT, externalRoot: tempExt }),
      /Missing required file/
    );

    mkdirSync(join(tempExt, 'stream-w2-d'), { recursive: true });
    writeFileSync(join(tempExt, 'stream-w2-d/v1_f0074.jpg'), Buffer.from('corrupt-jpg-bytes'));
    assert.throws(
      () => verifyW1Wave2External({ repoRoot: REPO_ROOT, externalRoot: tempExt }),
      /External asset byte\/hash mismatch for stream-w2-d\/v1_f0074\.jpg/
    );
  } finally {
    rmSync(tempExt, { recursive: true, force: true });
  }
});

test('checkRecCensus01Docs accepts historical fe40f2c8 and post-#729 a5fada80 census docs while rejecting corruption', () => {
  const pre729Cur = [
    '# Status',
    '',
    '<!-- BEGIN VERIFIED STATUS 2026-11-16 -->',
    ...Array.from({ length: 11 }, (_, i) => `line ${i + 4}`),
    '| Phụ Tinh research, Wave 3 & 6–12 | **47 proposals audited (#673); 47 cohort units clean across 44 cells** |',
    '<!-- END VERIFIED STATUS 2026-11-16 -->',
    ''
  ].join('\n');
  const pre729Sup = [
    '# Supporting',
    '',
    '<!-- BEGIN SUPPORTING LIVE SNAPSHOT 2026-11-16 -->',
    ...Array.from({ length: 10 }, (_, i) => `line ${i + 4}`),
    '- **Staged contracts:** expanding prepared cohort units from `30` to **47** across **44** distinct cells.',
    '<!-- END SUPPORTING LIVE SNAPSHOT 2026-11-16 -->',
    ''
  ].join('\n');
  assert.equal(checkRecCensus01Docs(pre729Cur, pre729Sup), 'PRE_PR729_44_CELL_TYPO');

  const post729Cur = [
    '# Status',
    '',
    '<!-- BEGIN VERIFIED STATUS 2026-11-16 -->',
    '| Phụ Tinh research, Wave 3 & 6–13 | **49 prepared cohorts (`INERT`); all `13` Wave-12 semantic bugs fixed (`#727`)** |',
    '<!-- END VERIFIED STATUS 2026-11-16 -->',
    ''
  ].join('\n');
  const post729Sup = [
    '# Supporting',
    '',
    '<!-- BEGIN SUPPORTING LIVE SNAPSHOT 2026-11-16 -->',
    '- **Reconciled 948-cell census (#727 Wave 13):** **49 prepared cohorts** (`INERT` across **47** distinct cells accounting for `REC-CENSUS-01` `47/45` Wave-3 + `2/2` Wave-13).',
    '<!-- END SUPPORTING LIVE SNAPSHOT 2026-11-16 -->',
    ''
  ].join('\n');
  assert.equal(checkRecCensus01Docs(post729Cur, post729Sup), 'POST_PR729_RECONCILED_49_COHORTS');

  assert.throws(() => checkRecCensus01Docs(pre729Cur, post729Sup), /Expected either historical fe40f2c8/);
  assert.throws(() => checkRecCensus01Docs(post729Cur, pre729Sup), /Expected either historical fe40f2c8/);
  assert.throws(
    () => checkRecCensus01Docs(post729Cur.replace('49 prepared cohorts', '48 prepared cohorts'), post729Sup),
    /Expected either historical fe40f2c8/
  );
  assert.throws(
    () => checkRecCensus01Docs(post729Cur, post729Sup.replace('REC-CENSUS-01', 'MISSING')),
    /Expected either historical fe40f2c8/
  );
  assert.throws(
    () => checkRecCensus01Docs(post729Cur, post729Sup.replace('47/45', '47/44')),
    /Expected either historical fe40f2c8/
  );
  assert.throws(
    () => checkRecCensus01Docs(pre729Cur.replace('across 44 cells', 'across 43 cells'), pre729Sup),
    /Expected either historical fe40f2c8/
  );
  assert.throws(
    () => checkRecCensus01Docs('# Status\n49 prepared cohorts\n', post729Sup),
    /Missing live status section markers/
  );
});
