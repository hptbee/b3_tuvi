// Explicit additive, nonpublished branch view; never rewrites the main snapshot.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import { composeSupportingPacket } from '../../../../backend/src/knowledge/stars/supportingAdditions.js';
import { defaultSupportingStarRelease } from '../../../../backend/src/knowledge/stars/supportingStarRelease.js';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const matrixBytes = fs.readFileSync(new URL('matrix.generated.json', import.meta.url));
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(matrixBytes), '9d1fb3b0e50afbba1feb9a761a235b06d88749b6d75a433a7f078369455efa00', 'Historical baseline matrix changed; review and repin explicitly.');
const baseline = JSON.parse(matrixBytes);
const original = baseline.rows.filter((row) => row.canonical);
const originalIds = new Set(original.map((row) => row.starId));
const currentIds = new Set(CANONICAL_SUPPORTING_STAR_IDS);
assert.equal(currentIds.size, CANONICAL_SUPPORTING_STAR_IDS.length);
assert.equal(originalIds.size, 21);
assert.deepEqual(listCatalogStars().filter((row) => row.category === 'phu_tinh').map(({ starId, displayName }) => ({ starId, displayName })), baseline.rows.map(({ starId, displayName }) => ({ starId, displayName })));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const composed = JSON.parse(composeSupportingPacket(read('docs/knowledge/research/supporting-stars-v1/SUPPORTING_STARS.json'), read));
const records = new Map(composed.records.map((record) => [record.starId, record]));
assert.deepEqual([...records.keys()].sort(), [...currentIds].sort());
for (const row of original) {
  assert.ok(currentIds.has(row.starId), `Baseline identity removed: ${row.starId}`);
  const digests = [...new Set(row.packetReferences.map((item) => item.recordedFields.contentDigest).filter(Boolean))];
  assert.equal(digests.length, 1, `Ambiguous baseline digest: ${row.starId}`);
  assert.equal(records.get(row.starId).contentDigest, digests[0], `Baseline content changed: ${row.starId}`);
}
const added = [...currentIds].filter((id) => !originalIds.has(id));
const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const head = git('rev-parse', 'HEAD');
const intakeArgs = [];
for (let i = 2; i < process.argv.length; i++) {
  assert.equal(process.argv[i], '--overlay', 'Use repeated --overlay <intake> arguments.');
  if (i + 1 < process.argv.length && !process.argv[i + 1].startsWith('--')) intakeArgs.push(process.argv[++i]);
  else assert.equal(process.argv.length, 3, 'Missing intake path.');
}
assert.ok(!added.length || intakeArgs.length, 'Added canonical identities require explicit current-content intake paths.');
const intakePins = [];
const covered = new Set();
for (const intakeArg of intakeArgs) {
  const intakeBytes = fs.readFileSync(path.resolve(root, intakeArg));
  const intake = JSON.parse(intakeBytes);
  assert.ok(['b3.supporting-current-content-intake/1', 'b3.supporting-canonical-review-handoff/1'].includes(intake.schema), 'Unsupported intake schema.');
  const intakeBase = intake.baseline ?? intake.baseMain;
  assert.match(intakeBase ?? '', /^[a-f0-9]{7,40}$/, 'Intake must identify a commit SHA.');
  const resolvedBase = git('rev-parse', '--verify', intakeBase + '^{commit}');
  assert.doesNotThrow(() => git('merge-base', '--is-ancestor', resolvedBase, head), 'Intake base must be an actual ancestor of current branch HEAD.');
  intakePins.push({ path: intakeArg, sha256: hash(intakeBytes), baseCommit: resolvedBase });
  assert.equal(intake.records.length, new Set(intake.records.map((row) => row.starId)).size);
  for (const item of intake.records) {
    assert.ok(added.includes(item.starId), `Intake identity is not an addition to this snapshot: ${item.starId}`);
    assert.ok(!covered.has(item.starId), `Duplicate intake coverage: ${item.starId}`);
    covered.add(item.starId);
    const actual = records.get(item.starId);
    assert.ok(baseline.rows.some((row) => row.starId === item.starId), 'Added identity is outside the supporting catalog.');
    for (const key of ['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion']) assert.equal(item[key], actual[key], `Intake mismatch: ${item.starId}.${key}`);
    assert.equal(item.publication, 'WITHHELD');
    assert.ok(['REVIEW_NOT_PERFORMED', 'NOT_PERFORMED'].includes(item.registeredReview), 'Intake must retain unperformed registered review.');
  }
}
assert.deepEqual([...covered].sort(), [...added].sort(), 'Intake union must cover exactly every additive branch identity.');
const artifact = JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
assert.deepEqual(artifact.stars.map((row) => row.starId).sort(), [...currentIds].sort());
assert.ok(artifact.stars.every((row) => row.publication === 'withheld'), 'Overlay only supports nonpublished additive registration.');
assert.equal(defaultSupportingStarRelease.artifactValid, true);
assert.equal(defaultSupportingStarRelease.releasedStarIds().length, 0);
for (const id of currentIds) assert.equal(defaultSupportingStarRelease.entry(id)?.publication.state, 'withheld');
const trackedMainCommit = git('rev-parse', '--verify', 'origin/main^{commit}');
let trackedMainIsAncestor = true;
try { git('merge-base', '--is-ancestor', trackedMainCommit, head); } catch { trackedMainIsAncestor = false; }
const trackedMainArtifact = JSON.parse(git('show', trackedMainCommit + ':backend/src/knowledge/stars/supporting-star-release.v1.json'));
console.log(JSON.stringify({ outcome: 'PASS', mode: added.length ? 'NONPUBLISHED_ADDITIVE_BRANCH_OVERLAY' : 'BASELINE_IDENTITIES',
  baseline: baseline.baseline, baselineCanonical: originalIds.size, branchCanonical: currentIds.size,
  addedCanonical: added, branchReleased: 0, branchCommit: head, intakes: intakePins,
  trackedMain: { ref: 'origin/main', commit: trackedMainCommit, isAncestorOfBranch: trackedMainIsAncestor, canonical: trackedMainArtifact.stars.length,
    released: trackedMainArtifact.stars.filter((row) => row.publication === 'released').length },
  authority: 'LOCAL_BRANCH_CHECK_NOT_MERGED_MAIN_OR_EDITORIAL_APPROVAL' }));
