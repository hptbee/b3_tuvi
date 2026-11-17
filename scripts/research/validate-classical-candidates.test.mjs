import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  validateClassicalCandidates,
  assertValidClassicalCandidates,
  DEFAULT_CANDIDATE_PATH,
  FORBIDDEN_NUMERIC_KEYS
} from './validate-classical-candidates.mjs';

const ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const readRepoText = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');
const cloneCandidates = () => JSON.parse(readRepoText(DEFAULT_CANDIDATE_PATH));

test('real structured-candidates.json passes all schema, hash, catalog, and policy checks', () => {
  const before = readRepoText(DEFAULT_CANDIDATE_PATH);
  const result = assertValidClassicalCandidates({ root: ROOT });
  assert.equal(result.valid, true);
  assert.deepEqual(result.problems, []);
  assert.deepEqual(result.summary, {
    schema: 'b3.classical-source-candidates/1',
    packageId: 'evidence-candidates-and-handoffs-v1',
    priority1UnencodedFormations: 26,
    priority1W1MissingFormations: 29,
    priority2ChinhTinhAudits: 9,
    priority3SupportingCandidates: 19,
    totalCandidates: 83,
    totalVerifiedLocalAnchors: 248,
    distinctVerifiedLocalFiles: 21,
    policyCompliance: {
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      editorialRelease: 'WITHHELD',
      sourceFidelity: 'NOT_REVIEWED',
      traditionalValidation: 'NONE'
    }
  });
  assert.equal(readRepoText(DEFAULT_CANDIDATE_PATH), before);
});

test('CRLF checkout normalization on local witness files preserves identical LF hashes', () => {
  const result = validateClassicalCandidates({
    root: ROOT,
    readText: (relPath) => {
      const text = readRepoText(relPath);
      return relPath.endsWith('.json') ? text : text.replace(/\r?\n/g, '\r\n');
    }
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.problems, []);
});

test('rejects tampered fileLfSha256, spanLfSha256, verbatimExcerpt, and mutated witness file bytes', () => {
  const badFileHash = cloneCandidates();
  badFileHash.priority1UnencodedFormations[0].witnessAnchors[0].fileLfSha256 = '0'.repeat(64);
  const r1 = validateClassicalCandidates({ root: ROOT, data: badFileHash });
  assert.equal(r1.valid, false);
  assert.ok(r1.problems.some((p) => p.includes('fileLfSha256 mismatch')));

  const badSpanHash = cloneCandidates();
  badSpanHash.priority2ChinhTinhAudits[0].witnessAnchors[0].spanLfSha256 = 'f'.repeat(64);
  const r2 = validateClassicalCandidates({ root: ROOT, data: badSpanHash });
  assert.equal(r2.valid, false);
  assert.ok(r2.problems.some((p) => p.includes('spanLfSha256 mismatch')));

  const badExcerpt = cloneCandidates();
  badExcerpt.priority3SupportingCandidates[0].witnessAnchors[0].verbatimExcerpt = 'tampered';
  const r3 = validateClassicalCandidates({ root: ROOT, data: badExcerpt });
  assert.equal(r3.valid, false);
  assert.ok(r3.problems.some((p) => p.includes('verbatimExcerpt mismatch')));

  const mutatedWitness = validateClassicalCandidates({
    root: ROOT,
    readText: (relPath) => {
      const text = readRepoText(relPath);
      return relPath.endsWith('w1_gusui_F.txt') ? `${text}\nMUTATION` : text;
    }
  });
  assert.equal(mutatedWitness.valid, false);
  assert.ok(mutatedWitness.problems.some((p) => p.includes('fileLfSha256 mismatch')));
});

test('rejects invalid starIds, palaceIds, non-major Priority-2 starIds, and unknown combinationIds', () => {
  const badStar = cloneCandidates();
  badStar.priority1UnencodedFormations[0].starIds.push('fake_star_xyz');
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badStar }).problems.some((p) => p.includes('unknown B3 starId'))
  );

  const badPalace = cloneCandidates();
  badPalace.priority3SupportingCandidates[0].palaceIds.push('not_a_palace');
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badPalace }).problems.some((p) => p.includes('unknown B3 palaceId'))
  );

  const badP2Star = cloneCandidates();
  badP2Star.priority2ChinhTinhAudits[0].starId = 'loc_ton';
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badP2Star }).problems.some((p) => p.includes('invalid chinh_tinh starId'))
  );

  const badCombo = cloneCandidates();
  badCombo.priority1UnencodedFormations[0].combinationId = 'combo_99';
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badCombo }).problems.some((p) => p.includes('unknown combinationId'))
  );
});

test('rejects all forbidden evaluative numeric keys anywhere in candidate payload', () => {
  for (const key of FORBIDDEN_NUMERIC_KEYS) {
    const mutated = cloneCandidates();
    mutated.priority1UnencodedFormations[0].b3ExistingComparison = {
      ...mutated.priority1UnencodedFormations[0].b3ExistingComparison,
      [key]: 99
    };
    const res = validateClassicalCandidates({ root: ROOT, data: mutated });
    assert.equal(res.valid, false);
    assert.ok(
      res.problems.some((p) => p.includes(`Forbidden evaluative numeric key "${key}"`)),
      `Expected rejection for forbidden key "${key}"`
    );
  }
});

test('rejects non-UNRESOLVED, non-WITHHELD, non-NOT_REVIEWED, non-NONE, and approval flags', () => {
  const mutations = [
    ['sourceAuthentication', 'AUTHENTICATED'],
    ['rights', 'PUBLIC_DOMAIN'],
    ['editorialRelease', 'RELEASED'],
    ['sourceFidelity', 'REVIEWED'],
    ['traditionalValidation', 'VERIFIED']
  ];
  for (const [field, badVal] of mutations) {
    const mutated = cloneCandidates();
    mutated.priority1W1MissingFormations[0][field] = badVal;
    const res = validateClassicalCandidates({ root: ROOT, data: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.problems.some((p) => p.includes(field)));
  }

  const badApproval = cloneCandidates();
  badApproval.priority2ChinhTinhAudits[0].expertVerified = true;
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badApproval }).problems.some((p) => p.includes('expertVerified=true'))
  );

  const badTop = cloneCandidates();
  badTop.policyCompliance.editorialRelease = 'RELEASED';
  assert.throws(() => assertValidClassicalCandidates({ root: ROOT, data: badTop }), /editorialRelease must be "WITHHELD"/);
});

test('rejects quarantined external paths, unsafe path traversals, and non-W1 missing-formation entries', () => {
  for (const badPath of ['lib/nihai/tianji.ts', 'docs/tianji-ziwei/entries.jsonl', 'lib/classics/data/quanshu.ts']) {
    const mutated = cloneCandidates();
    mutated.priority3SupportingCandidates[0].witnessAnchors[0].file = badPath;
    const res = validateClassicalCandidates({ root: ROOT, data: mutated });
    assert.equal(res.valid, false);
    assert.ok(res.problems.some((p) => p.includes('quarantined external prose path forbidden')));
  }

  const traversal = cloneCandidates();
  traversal.priority1UnencodedFormations[0].witnessAnchors[0].file = '../outside.txt';
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: traversal }).problems.some((p) => p.includes('unsafe or invalid anchor file path'))
  );

  const noW1 = cloneCandidates();
  noW1.priority1W1MissingFormations[0].witnessAnchors.forEach((a) => { a.witnessFamily = 'QING_QUANSHU'; });
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: noW1 }).problems.some((p) => p.includes('must have at least one committed W1 local anchor'))
  );
});

test('rejects duplicate candidateId and mismatched counts summary', () => {
  const dup = cloneCandidates();
  dup.priority1W1MissingFormations[0].candidateId = dup.priority1UnencodedFormations[0].candidateId;
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: dup }).problems.some((p) => p.includes('Duplicate candidateId'))
  );

  const badCount = cloneCandidates();
  badCount.counts.totalCandidates = 999;
  assert.ok(
    validateClassicalCandidates({ root: ROOT, data: badCount }).problems.some((p) => p.includes('counts.totalCandidates mismatch'))
  );
});
