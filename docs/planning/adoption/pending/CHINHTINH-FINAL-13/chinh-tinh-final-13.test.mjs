import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMarkdownFile } from '../../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../../..');

const EVIDENCE_PATH = path.join(__dirname, 'chinh-tinh-final-13-evidence.v1.json');
const PACKAGE_PATH = path.join(__dirname, 'OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md');
const INDEX_PATH = path.resolve(__dirname, '../OWNER_DECISION_MASTER_INDEX.md');
const BUILD_SCRIPT = path.join(__dirname, 'build-and-verify.mjs');

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const readLf = (absPath) => lf(fs.readFileSync(absPath, 'utf8'));
const sha256Lf = (text) => createHash('sha256').update(lf(text), 'utf8').digest('hex');

const VALID_EVIDENCE_STATUSES = new Set([
  'VERIFIED',
  'PARTIALLY_VERIFIED',
  'CONFLICTED',
  'SOURCE_INACCESSIBLE',
  'INSUFFICIENT_EVIDENCE',
  'HUMAN_VERIFICATION_REQUIRED',
  'OWNER_DECISION_REQUIRED',
]);

test('CHINHTINH-FINAL-13 generator --check exits 0 and matches pinned SHA-256 across package & master index', () => {
  const beforeV3 = sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')));
  const beforePinsV2 = sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json')));
  const beforeRuntime = sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3Runtime.js')));

  const out = execFileSync(process.execPath, [BUILD_SCRIPT, '--check'], { cwd: REPO_ROOT, encoding: 'utf8' });
  const parsedOut = JSON.parse(out);
  assert.equal(parsedOut.status, 'UP_TO_DATE');
  assert.equal(parsedOut.cells, 13);
  assert.equal(parsedOut.decisionGroups, 6);

  const evidenceRaw = fs.readFileSync(EVIDENCE_PATH, 'utf8');
  assert.equal(/\r\n/.test(evidenceRaw), false, 'evidence JSON must use LF line endings');
  assert.equal(evidenceRaw.endsWith('\n'), true);
  const actualSha = sha256Lf(evidenceRaw);
  assert.equal(parsedOut.lfSha256, actualSha);

  const pkgText = readLf(PACKAGE_PATH);
  const indexText = readLf(INDEX_PATH);
  assert.ok(pkgText.includes(actualSha), 'decision package must pin exact evidence LF SHA-256');
  assert.ok(indexText.includes(actualSha), 'OWNER_DECISION_MASTER_INDEX.md must pin exact evidence LF SHA-256');

  assert.equal(sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'))), beforeV3);
  assert.equal(sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'))), beforePinsV2);
  assert.equal(sha256Lf(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3Runtime.js'))), beforeRuntime);
});

test('13 unreleased cells are 100% disjoint from 155 released cells, strictly bounded, and J2 hashes match disk bytes', () => {
  const evidence = JSON.parse(readLf(EVIDENCE_PATH));
  assert.equal(evidence.status, 'RESEARCH_AND_DECISION_PACKAGE_INERT');
  assert.equal(evidence.activationAuthorized, false);
  assert.equal(evidence.selectedOption, null);
  assert.equal(evidence.releasedCountDelta, 0);

  const v3 = JSON.parse(readLf(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json')));
  const releasedCells = new Set(
    v3.candidates
      .filter((c) => c.publication === 'released')
      .map((c) => `${c.publicContent.palace}:${c.publicContent.starId}`),
  );

  const j2Lines = readLf(path.join(REPO_ROOT, 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt')).split('\n');
  assert.equal(evidence.cells.length, 13);

  for (const row of evidence.cells) {
    assert.equal(releasedCells.has(row.cell), false, `${row.cell} must still be unreleased`);
    assert.equal(VALID_EVIDENCE_STATUSES.has(row.evidenceStatus), true, `invalid status on ${row.cell}`);
    assert.equal(row.releaseReadiness, 'NOT_READY', `${row.cell} must be NOT_READY`);

    for (const ref of [...(row.primarySources || []), ...(row.reciprocalCoHostLines || [])]) {
      const actualLine = j2Lines[ref.line - 1];
      assert.equal(ref.verbatim, actualLine, `J2 line ${ref.line} verbatim mismatch`);
      assert.equal(ref.lfLineSha256, sha256Lf(actualLine), `J2 line ${ref.line} SHA-256 mismatch`);
      assert.equal(ref.sourceAuthentication, 'UNRESOLVED');
      assert.equal(ref.rights, 'UNRESOLVED');
    }
  }

  const groupPartition = evidence.decisionGroups.flatMap((g) => g.cells).sort();
  assert.deepEqual(groupPartition, evidence.cells.map((c) => c.cell).sort());
});

test('All 6 decision packages in Markdown carry all 8 required sections and pass link + LF checks', () => {
  for (const p of [PACKAGE_PATH, INDEX_PATH, __filename, BUILD_SCRIPT]) {
    const raw = fs.readFileSync(p, 'utf8');
    assert.equal(/\r\n/.test(raw), false, `${path.basename(p)} must use LF line endings`);
  }

  assert.deepEqual(checkMarkdownFile(PACKAGE_PATH, REPO_ROOT), []);
  assert.deepEqual(checkMarkdownFile(INDEX_PATH, REPO_ROOT), []);

  const pkg = readLf(PACKAGE_PATH);
  const groupIds = ['OD-CT13-01', 'OD-CT13-02', 'OD-CT13-03', 'OD-CT13-04', 'OD-CT13-05', 'OD-CT13-06'];
  const requiredParts = [
    '1. **Exact question requiring resolution:**',
    '2. **Affected records and identifiers:**',
    '3. **Relevant source evidence:**',
    '4. **Contradictions and alternative interpretations:**',
    '5. **Consequences of each possible decision:**',
    '6. **Recommended decision with reasoning:**',
    '7. **Confidence and unresolved uncertainty:**',
    '8. **Required Owner action:**',
  ];

  for (let i = 0; i < groupIds.length; i++) {
    const id = groupIds[i];
    const start = pkg.indexOf(`### \`${id}\``);
    assert.notEqual(start, -1, `missing section ${id}`);
    const end = i + 1 < groupIds.length ? pkg.indexOf(`### \`${groupIds[i + 1]}\``) : pkg.indexOf('## 4. Verified Coverage Baseline');
    const slice = pkg.slice(start, end);
    for (const part of requiredParts) {
      assert.ok(slice.includes(part), `${id} missing required part: ${part}`);
    }
    const actionBlock = slice.slice(slice.indexOf('8. **Required Owner action:**'));
    assert.equal(/[<>]/.test(actionBlock), false, `${id} Owner action block must contain zero < or > characters`);
  }
});
