// Explicit additive, nonpublished branch view; never rewrites the main snapshot.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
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
const overlayAt = process.argv.indexOf('--overlay');
const intakeArg = overlayAt >= 0 ? process.argv[overlayAt + 1] : null;
assert.ok(!intakeArg || !intakeArg.startsWith('--'), 'Supply an intake path after --overlay.');
let intakeHash = null;
if (added.length || intakeArg) {
  assert.ok(intakeArg, 'Added canonical identities require an explicit current-content intake path after --overlay.');
  const intakeBytes = fs.readFileSync(path.resolve(root, intakeArg));
  intakeHash = hash(intakeBytes);
  const intake = JSON.parse(intakeBytes);
  assert.equal(intake.schema, 'b3.supporting-current-content-intake/1');
  assert.ok(intake.baseline.startsWith(baseline.baseline), 'Intake baseline differs from historical snapshot.');
  assert.equal(intake.records.length, new Set(intake.records.map((row) => row.starId)).size);
  assert.deepEqual(intake.records.map((row) => row.starId).sort(), [...added].sort(), 'Intake must describe exactly the additive branch identities.');
  for (const item of intake.records) {
    const actual = records.get(item.starId);
    assert.ok(baseline.rows.some((row) => row.starId === item.starId), 'Added identity is outside the supporting catalog.');
    for (const key of ['recordId', 'contentDigest', 'sourceRevision', 'editorialVersion']) assert.equal(item[key], actual[key], `Intake mismatch: ${item.starId}.${key}`);
    assert.equal(item.publication, 'WITHHELD');
    assert.equal(item.registeredReview, 'REVIEW_NOT_PERFORMED');
  }
}
const artifact = JSON.parse(read('backend/src/knowledge/stars/supporting-star-release.v1.json'));
assert.deepEqual(artifact.stars.map((row) => row.starId).sort(), [...currentIds].sort());
assert.ok(artifact.stars.every((row) => row.publication === 'withheld'), 'Overlay only supports nonpublished additive registration.');
assert.equal(defaultSupportingStarRelease.artifactValid, true);
assert.equal(defaultSupportingStarRelease.releasedStarIds().length, 0);
for (const id of currentIds) assert.equal(defaultSupportingStarRelease.entry(id)?.publication.state, 'withheld');
console.log(JSON.stringify({ outcome: 'PASS', mode: added.length ? 'NONPUBLISHED_ADDITIVE_BRANCH_OVERLAY' : 'BASELINE_IDENTITIES',
  baseline: baseline.baseline, baselineCanonical: originalIds.size, branchCanonical: currentIds.size,
  addedCanonical: added, branchReleased: 0, intakePath: intakeArg ?? null, intakeSha256: intakeHash,
  authority: 'LOCAL_BRANCH_CHECK_NOT_MERGED_MAIN_OR_EDITORIAL_APPROVAL' }));
