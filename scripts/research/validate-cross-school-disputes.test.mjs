import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DISPUTES_JSON_PATH,
  README_MD_PATH,
  validateRepository,
  validateDisputesData,
  validateReadmeLinks,
  findForbiddenEvaluativeFields,
} from './validate-cross-school-disputes.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

function loadLiveData() {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, DISPUTES_JSON_PATH), 'utf8'));
}

test('live repository comparative matrix and README pass all integrity checks', () => {
  const result = validateRepository(REPO_ROOT);
  assert.equal(result.valid, true, `Expected valid repo data, got errors: ${result.errors.join('; ')}`);
  assert.equal(result.summary.profiles, 5);
  assert.equal(result.summary.axes, 7);
  assert.equal(result.summary.subtopics, 26);
  assert.equal(result.summary.b3Decisions, 15);
  assert.equal(result.summary.schoolConfigSwitches, 10);
  assert.equal(result.summary.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.summary.rights, 'UNRESOLVED');
  assert.equal(result.summary.editorialRelease, 'WITHHELD');
});

test('rejects missing research axis or missing subtopic', () => {
  const missingAxis = loadLiveData();
  missingAxis.comparativeAxes.pop();
  const axisErrors = validateDisputesData(missingAxis, { repoRoot: REPO_ROOT });
  assert.ok(axisErrors.some((e) => e.includes('comparativeAxes must contain exactly 7 axes')));

  const missingSubtopic = loadLiveData();
  missingSubtopic.comparativeAxes[0].subtopics.pop();
  const subErrors = validateDisputesData(missingSubtopic, { repoRoot: REPO_ROOT });
  assert.ok(subErrors.some((e) => e.includes('expected 5 subtopics')));
});

test('rejects invented consensus and missing preserved disagreements', () => {
  const inventedConsensus = loadLiveData();
  inventedConsensus.comparativeAxes[0].subtopics[0].consensusStatus = 'CONSENSUS';
  assert.ok(
    validateDisputesData(inventedConsensus, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('invalid or consensus-inventing consensusStatus')
    )
  );

  const emptyDisputes = loadLiveData();
  emptyDisputes.comparativeAxes[1].subtopics[0].disputedBetweenSchools = [];
  assert.ok(
    validateDisputesData(emptyDisputes, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('disputedBetweenSchools must be non-empty')
    )
  );

  const emptyPreserved = loadLiveData();
  emptyPreserved.comparativeAxes[1].subtopics[0].preservedDisagreements = [];
  assert.ok(
    validateDisputesData(emptyPreserved, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('preservedDisagreements must be a non-empty array')
    )
  );
});

test('rejects forbidden evaluative numeric scoring fields while allowing safe non-scoring identifiers', () => {
  for (const [badKey, badVal] of [
    ['score', 85],
    ['weight', 0.5],
    ['points', 10],
    ['confidence', 0.9],
    ['rank', 1],
    ['percentage', 75],
    ['schoolScore', 42],
    ['matchConfidence', 88],
    ['strength', 90],
  ]) {
    const doc = loadLiveData();
    doc.comparativeAxes[0].subtopics[0][badKey] = badVal;
    const errors = validateDisputesData(doc, { repoRoot: REPO_ROOT });
    assert.ok(
      errors.some((e) => e.includes('Forbidden evaluative')),
      `Expected rejection for ${badKey}=${badVal}, got: ${errors.join('; ')}`
    );
  }

  assert.deepEqual(findForbiddenEvaluativeFields({ pointer: 'LUU_THAI_TUE', axisNumber: 1 }), []);
});

test('rejects nonexistent or unsafe repository paths in b3RepoRefs', () => {
  const nonexistent = loadLiveData();
  nonexistent.comparativeAxes[0].subtopics[0].b3RepoRefs.push('docs/nonexistent/ghost-file.md');
  assert.ok(
    validateDisputesData(nonexistent, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('does not exist on disk: docs/nonexistent/ghost-file.md')
    )
  );

  const traversal = loadLiveData();
  traversal.b3BaselineFilesCited.push('../../outside-repo.txt');
  assert.ok(
    validateDisputesData(traversal, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('Unsafe or non-relative B3 repo path')
    )
  );
});

test('rejects spoofed sourceAuthentication, rights, and editorialRelease states', () => {
  for (const [field, spoofed] of [
    ['sourceAuthentication', 'AUTHENTICATED'],
    ['rights', 'CLEARED'],
    ['editorialRelease', 'RELEASED'],
  ]) {
    const doc = loadLiveData();
    doc[field] = spoofed;
    const errors = validateDisputesData(doc, { repoRoot: REPO_ROOT });
    assert.ok(
      errors.some((e) => e.includes(`${field} must be`)),
      `Expected rejection for spoofed ${field}=${spoofed}`
    );
  }
});

test('rejects missing provenance/epistemic tags, missing SchoolConfig switches, and live B3 state drift', () => {
  const badEvidence = loadLiveData();
  badEvidence.comparativeAxes[2].subtopics[0].positionsBySchool.trung_chau.evidenceClass = 'INVENTED_CLASS';
  assert.ok(
    validateDisputesData(badEvidence, { repoRoot: REPO_ROOT }).some((e) => e.includes('invalid evidenceClass'))
  );

  const missingSwitch = loadLiveData();
  missingSwitch.externalSchoolConfigCrosswalk.switches.pop();
  assert.ok(
    validateDisputesData(missingSwitch, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('must enumerate all 10 SchoolConfig switches')
    )
  );

  const liveDrift = loadLiveData();
  const d5 = liveDrift.b3DomainDecisionCrosswalk.find((d) => d.id === 'D-5');
  d5.state = 'ADOPTED';
  assert.ok(
    validateDisputesData(liveDrift, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('Crosswalk D-5 / SP-01 state mismatch')
    )
  );

  const leapDrift = loadLiveData();
  const leapSw = leapDrift.externalSchoolConfigCrosswalk.switches.find((s) => s.switchKey === 'leapMonth');
  leapSw.b3HybridAlignment = 'MATCHES_DEFAULT_LOGICALLY';
  assert.ok(
    validateDisputesData(leapDrift, { repoRoot: REPO_ROOT }).some((e) =>
      e.includes('DIVERGES_ON_DAY_15_BOUNDARY')
    )
  );
});

test('rejects broken relative links, file:// links, and CRLF line endings in README.md', () => {
  const brokenReadme = '[broken](../../../../docs/does-not-exist.md)\n';
  assert.ok(
    validateReadmeLinks(brokenReadme, { repoRoot: REPO_ROOT, readmePath: README_MD_PATH }).some((e) =>
      e.includes('broken relative link')
    )
  );

  const localUriReadme = '[local](file:///C:/secret/file.md)\n[ok](cross-school-disputes.json)\n';
  assert.ok(
    validateReadmeLinks(localUriReadme, { repoRoot: REPO_ROOT, readmePath: README_MD_PATH }).some((e) =>
      e.includes('forbidden machine-local file:// link')
    )
  );

  const crlfReadme = '[ok](cross-school-disputes.json)\r\n';
  assert.ok(
    validateReadmeLinks(crlfReadme, { repoRoot: REPO_ROOT, readmePath: README_MD_PATH }).some((e) =>
      e.includes('must use LF')
    )
  );
});
