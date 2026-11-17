import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  DEFAULT_PACKET_REL_DIR,
  REPO_ROOT,
  validateLoadedPacket,
  verifyExternalWitnesses,
  verifyHistoricalWitnesses
} from './verify-historical-edition-witnesses.mjs';

function loadCurrentPacket() {
  const packetDir = join(REPO_ROOT, DEFAULT_PACKET_REL_DIR);
  return {
    packetDir,
    matrix: JSON.parse(readFileSync(join(packetDir, 'edition-witness-matrix.json'), 'utf8')),
    collations: JSON.parse(readFileSync(join(packetDir, 'primary-passage-collations.json'), 'utf8')),
    readmeText: readFileSync(join(packetDir, 'README.md'), 'utf8'),
    readmePath: join(packetDir, 'README.md')
  };
}

test('passes full clean-checkout offline verification against committed repo witnesses', () => {
  const result = verifyHistoricalWitnesses();
  assert.equal(result.status, 'OFFLINE_CLEAN_CHECKOUT_PASS');
  assert.equal(result.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.governance.rights, 'UNRESOLVED');
  assert.equal(result.governance.editorialRelease, 'WITHHELD');
  assert.equal(result.governance.modernCopyrightedTextExcluded, true);
  assert.equal(result.counts.editionLineages, 7);
  assert.equal(result.counts.blockedEndpoints, 11);
  assert.equal(result.counts.committedRepoWitnesses, 15);
  assert.equal(result.counts.externalWitnessManifestEntries, 70);
  assert.equal(result.counts.structuralFindings, 4);
  assert.equal(result.counts.juan4Collations, 21);
  assert.equal(result.counts.juan2Juan3Juan5Collations, 10);
  assert.ok(result.counts.verifiedCommittedAnchors >= 30);
  assert.ok(result.counts.verifiedPinnedWikitextAnchors >= 10);
});

test('rejects any promotion of sourceAuthentication, rights, or editorialRelease', () => {
  const base = loadCurrentPacket();

  const authMutated = structuredClone(base);
  authMutated.matrix.governance.sourceAuthentication = 'AUTHENTICATED';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...authMutated }), /sourceAuthentication/);

  const rightsMutated = structuredClone(base);
  rightsMutated.collations.governance.rights = 'CLEAR';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...rightsMutated }), /rights/);

  const releaseMutated = structuredClone(base);
  releaseMutated.matrix.governance.editorialRelease = 'RELEASED';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...releaseMutated }), /editorialRelease/);

  const copyrightUnchecked = structuredClone(base);
  copyrightUnchecked.collations.governance.modernCopyrightedTextExcluded = false;
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...copyrightUnchecked }), /modernCopyrightedTextExcluded/);
});

test('rejects missing required keys, omitted required lineage, or tampered line-span digest', () => {
  const base = loadCurrentPacket();

  const missingKey = structuredClone(base);
  delete missingKey.matrix.blockedAndGatedEndpoints;
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...missingKey }), /Missing required key "blockedAndGatedEndpoints"/);

  const missingLineage = structuredClone(base);
  missingLineage.matrix.editionLineages = missingLineage.matrix.editionLineages.filter((l) => l.lineageId !== 'naj-w1-baohetang-quanshu');
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...missingLineage }), /Missing required editionLineage/);

  const tamperedSpan = structuredClone(base);
  tamperedSpan.collations.juan4PalaceDefectAndLexicalCollations[0].committedRepoAnchor.spanSha256 = '0'.repeat(64);
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...tamperedSpan }), /Line-span mismatch/);

  const tamperedAnchorText = structuredClone(base);
  tamperedAnchorText.collations.structuralAndProvenanceFindings[0].committedRepoAnchors[0].text = 'tampered';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...tamperedAnchorText }), /Line-span mismatch/);
});

test('rejects leaked modern copyrighted text references, Class D bypass claims, and path traversal', () => {
  const base = loadCurrentPacket();

  const leakedModern = structuredClone(base);
  leakedModern.collations.juan4PalaceDefectAndLexicalCollations[0].resolution += ' shixingji.club';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...leakedModern }), /Forbidden modern-edition text/);

  const bypassClaim = structuredClone(base);
  bypassClaim.matrix.blockedAndGatedEndpoints[0].bypassAttempted = true;
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...bypassClaim }), /Blocked endpoint policy violation/);

  const traversal = structuredClone(base);
  traversal.collations.juan4PalaceDefectAndLexicalCollations[0].committedRepoAnchor.path = '../../outside.txt';
  assert.throws(() => validateLoadedPacket({ repoRoot: REPO_ROOT, ...traversal }), /Path escapes base directory/);
});

test('rejects CRLF line endings and broken README links in isolated packet fixture', () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'b3-anti3-witness-test-'));
  try {
    const packetRel = 'docs/test-packet';
    const packetDir = join(tempRoot, packetRel);
    mkdirSync(packetDir, { recursive: true });
    mkdirSync(join(tempRoot, 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts'), { recursive: true });

    const base = loadCurrentPacket();
    const crlfReadme = base.readmeText.replace(/\n/g, '\r\n');
    writeFileSync(join(packetDir, 'edition-witness-matrix.json'), JSON.stringify(base.matrix), 'utf8');
    writeFileSync(join(packetDir, 'primary-passage-collations.json'), JSON.stringify(base.collations), 'utf8');
    writeFileSync(join(packetDir, 'README.md'), crlfReadme, 'utf8');

    assert.throws(
      () => verifyHistoricalWitnesses({ repoRoot: tempRoot, packetRelDir: packetRel }),
      /CRLF detected/
    );

    const badLinkReadme = '# Packet\nUNRESOLVED WITHHELD\n[Broken](./does-not-exist.json)\n';
    writeFileSync(join(packetDir, 'README.md'), badLinkReadme, 'utf8');
    assert.throws(
      () => validateLoadedPacket({ repoRoot: REPO_ROOT, packetDir, matrix: base.matrix, collations: base.collations, readmeText: badLinkReadme, readmePath: join(packetDir, 'README.md') }),
      /Broken relative link/
    );
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('verifyExternalWitnesses fails cleanly when externalRoot is missing or incomplete', () => {
  assert.throws(() => verifyExternalWitnesses({ repoRoot: REPO_ROOT }), /requires externalRoot/);
  const tempEmpty = mkdtempSync(join(tmpdir(), 'b3-anti3-empty-ext-'));
  try {
    assert.throws(() => verifyExternalWitnesses({ repoRoot: REPO_ROOT, externalRoot: tempEmpty }), /Missing required file/);
  } finally {
    rmSync(tempEmpty, { recursive: true, force: true });
  }
});
