import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';
import test from 'node:test';
import {
  explainCandidateReleaseQa,
  preflightSupportingBatches,
  runPreflightCli,
} from './preflight-supporting-batches.mjs';

const inputs = globSync('docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/*/batch.v1.json').sort();
const q1 = JSON.parse(readFileSync(inputs.find((p) => p.includes('batch-q1-')), 'utf8'));
const q3 = JSON.parse(readFileSync(inputs.find((p) => p.includes('batch-q3-')), 'utf8'));
const unitId = q1.candidates[0].unitId;
const run = (change) => {
  const document = { ...structuredClone(q1), candidates: [structuredClone(q1.candidates[0])] };
  change(document.candidates[0], document);
  return preflightSupportingBatches({ inlineBatches: [{ label: 'qa-fixture', document }] });
};

test('Q1–Q4 editorial byte pins verify, while all 40 candidates remain withheld', () => {
  const preflight = preflightSupportingBatches({ inputs });
  assert.equal(preflight.summary.candidateCount, 40);
  assert.equal(preflight.summary.distinctCellCount, 40);
  assert.equal(preflight.preflightValid, true, JSON.stringify(preflight.errors));
  const rows = explainCandidateReleaseQa(preflight, []);
  assert.equal(rows.length, 40);
  for (const row of rows) {
    assert.equal(row.eligible, false);
    assert.equal(row.checks.sourceIntegrity.status, 'PASS');
    assert.equal(row.checks.canonicalWitnesses.status, 'PARTIAL');
    assert.equal(row.checks.editorialReview.status, 'BLOCKED');
    assert.equal(row.checks.publicationEligibility.status, 'BLOCKED');
    assert.equal(row.checks.actualServing.status, 'NOT_RUN');
  }
  assert.equal(explainCandidateReleaseQa(preflight, ['V3_ARTIFACT_STALE'])[0].checks.candidateAndRegistryIdentity.status, 'BLOCKED');
});

for (const [failure, change, code] of [
  ['edited paragraph', (c) => { c.editorial.paragraphs[0] += ' '; }, 'EDITORIAL_PARAGRAPH_DIGEST_MISMATCH'],
  ['edited editorial field', (c) => { c.editorial.attributionVi += ' '; }, 'EDITORIAL_FIELD_DIGEST_MISMATCH'],
  ['renamed campaign with removed editorial pins', (c, doc) => { delete doc.campaign; delete c.fieldSha256Map; delete c.paragraphSha256List; }, 'EDITORIAL_DIGEST_PINS_MISSING'],
  ['removed editorial pins', (c) => { delete c.fieldSha256Map; delete c.paragraphSha256List; }, 'EDITORIAL_DIGEST_PINS_MISSING'],
  ['invalid source digest', (c) => { c.sourceProvenance.fileLfSha256 = 'f'.repeat(64); }, 'SOURCE_FILE_SHA256_MISMATCH'],
  ['invalid source locator', (c) => { c.sourceProvenance.filePath = 'missing-source.txt'; }, 'SOURCE_FILE_MISSING'],
  ['reversed explicit span', ({ sourceProvenance: source }) => {
    source.lineSpan = { startLine: source.line + 1, endLine: source.line };
  }, 'SOURCE_SPAN_INVALID'],
  ['reversed shorthand span', ({ sourceProvenance: source }) => {
    source.endLine = source.line - 1;
  }, 'SOURCE_SPAN_INVALID'],
  ['invalid witness gender', (c) => { c.witnesses.engineCastControls.negative.input.gender = 0; }, 'WITNESS_PUBLIC_INPUT_INVALID'],
  ['invalid witness date', (c) => { c.witnesses.engineCastControls.negative.input.month = 13; }, 'WITNESS_PUBLIC_INPUT_INVALID'],
  ['impossible witness geometry', (c) => { c.witnesses.engineCastControls.negative.branchId = 13; }, 'WITNESS_GEOMETRY_MISMATCH'],
]) {
  test(`preflight rejects ${failure} for the exact unit`, () => {
    const report = run(change);
    assert.equal(report.preflightValid, false);
    assert.ok(report.errors.some((error) => error.code === code && error.unitId === unitId), JSON.stringify(report.errors));
    assert.equal(explainCandidateReleaseQa(report, [])[0].eligible, false);
  });
}

test('equal shorthand endpoints preserve a supported line alias', () => {
  const report = run(({ sourceProvenance: source }) => {
    source.lineNumber = source.line;
    delete source.line;
  });
  assert.equal(report.preflightValid, true, JSON.stringify(report.errors));
});

test('duplicate candidate identity blocks registration', () => {
  const report = run((candidate, document) => document.candidates.push(structuredClone(candidate)));
  assert.equal(report.preflightValid, false);
  assert.ok(report.conflicts.some((conflict) => conflict.code === 'DUPLICATE_UNIT_ID_IN_BATCH'));
  assert.ok(explainCandidateReleaseQa(report, []).every((row) => row.checks.candidateAndRegistryIdentity.status === 'BLOCKED'));
});

for (const [locator, batch] of [['line', q1], ['span', q3]]) {
  test(`a genuine source clause cannot be moved to a different pinned ${locator}`, () => {
    const candidate = structuredClone(batch.candidates.find(({ sourceProvenance }) => (
      (sourceProvenance.line < sourceProvenance.endLine) === (locator === 'span')
    )));
    const pinned = candidate.sourceProvenance;
    const lines = readFileSync(pinned.filePath, 'utf8').replaceAll('\r\n', '\n').split('\n');
    const locatorText = lines.slice(pinned.line - 1, pinned.endLine).join('\n');
    const different = lines.slice(pinned.endLine).find((line) => line.trim()
      && !line.startsWith('==') && !locatorText.includes(line.trim()));
    assert.ok(different, 'fixture uses a different locator in the same verified file');
    pinned.clause = different;
    pinned.clauseSha256 = createHash('sha256').update(different).digest('hex');

    const document = { ...batch, candidates: [candidate] };
    const report = preflightSupportingBatches({ inlineBatches: [{ label: 'qa-fixture', document }] });
    assert.equal(report.preflightValid, false);
    assert.deepEqual(report.errors.map(({ code, unitId }) => ({ code, unitId })), [
      { code: 'SOURCE_CLAUSE_NOT_IN_LOCATOR', unitId: candidate.unitId },
    ]);
    assert.equal(explainCandidateReleaseQa(report, [])[0].checks.sourceIntegrity.status, 'BLOCKED');
  });
}

test('release QA CLI emits an exact-revision report and refuses promotion for structurally valid candidates', () => {
  let output = '';
  const args = ['--release-qa', ...inputs.flatMap((p) => ['--input', p])];
  const code = runPreflightCli(args, { stdout: { write: (chunk) => { output += chunk; } } });
  const report = JSON.parse(output);
  assert.deepEqual(report.artifactProblems, []);
  assert.equal(code, 2);
  assert.match(report.headSha, /^[0-9a-f]{40}$/);
  assert.equal(report.candidateCount, 40);
  assert.equal(report.eligibleCount, 0);
});
