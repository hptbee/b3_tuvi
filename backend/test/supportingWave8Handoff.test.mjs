import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const HANDOFF_DIR_REL = 'docs/engineering/release-preparation/supporting-wave8-handoff';
const JSON_REL = `${HANDOFF_DIR_REL}/anti1-wave8-supporting-handoff.v1.json`;
const BUILD_REL = `${HANDOFF_DIR_REL}/build-handoff.mjs`;
const README_REL = `${HANDOFF_DIR_REL}/README.md`;
const sha256Lf = (text) => crypto.createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

test('Wave 8 handoff package artifacts are LF-only, link-valid, and match build-handoff.mjs --check deterministically', () => {
  for (const rel of [BUILD_REL, JSON_REL, README_REL, 'backend/test/supportingWave8Handoff.test.mjs']) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with single LF`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with trailing blank line`);
  }

  const brokenLinks = checkMarkdownFile(path.join(ROOT, README_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in ${README_REL}: ${JSON.stringify(brokenLinks)}`);

  const out = execFileSync(process.execPath, [path.join(ROOT, BUILD_REL), '--check'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.match(out, /handoff \(check\): units=130 cells=125 sha=[a-f0-9]{64}/);
});

test('Wave 8 handoff enforces INERT governance, 130/125 deduplication, 0 P1-P4/retracted conflicts, and packageSha256', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, JSON_REL), 'utf8'));

  assert.equal(doc.schema, 'b3.anti2-wave8-supporting-handoff/1');
  assert.equal(doc.status, 'INERT_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE');
  assert.equal(doc.publication, 'WITHHELD');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.interpretationAllowed, false);
  assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
  assert.equal(doc.rights, 'UNRESOLVED');

  assert.equal(doc.counts.totalUnits, 130);
  assert.equal(doc.counts.distinctCells, 125);
  assert.equal(doc.counts.duplicateUnitIds, 0);
  assert.equal(doc.counts.wave5Units, 105);
  assert.equal(doc.counts.batchOQ1bUnits, 2);
  assert.equal(doc.counts.batchP1P4Units, 23);
  assert.equal(doc.counts.v3TokenCollisions, 19);
  assert.equal(doc.counts.totalWitnessControls, 461);

  assert.equal(doc.deduplicationProof.disjointPartitionOk, true);
  assert.equal(doc.deduplicationProof.retractedCellOverlaps, 0);
  assert.equal(doc.deduplicationProof.wave5ToBatchOQ1bCellOverlaps, 0);
  assert.equal(doc.deduplicationProof.wave5ToBatchP1P4CellOverlaps, 0);
  assert.equal(doc.deduplicationProof.batchOQ1bToBatchP1P4CellOverlaps, 0);
  assert.equal(doc.deduplicationProof.conflictsInvolvingBatchP1P4, 0);
  assert.equal(doc.deduplicationProof.conflictsInvolvingBatchOQ1b, 0);

  assert.equal(doc.reproducibleProvenanceSummary.zeroTanBienOrClassDPrepared, true);
  assert.equal(doc.reproducibleProvenanceSummary.sourceAuthentication, 'UNRESOLVED');
  assert.equal(doc.reproducibleProvenanceSummary.rights, 'UNRESOLVED');
  assert.ok(doc.inputs.sa13SourceRightsQueue.lfSha256.match(/^[a-f0-9]{64}$/));

  assert.equal(doc.verification.combinedPreflight.validationErrorCount, 0);
  assert.equal(doc.verification.combinedPreflight.promotionAuthorized, false);
  assert.equal(doc.verification.p1p4Preflight.preflightValid, true);
  assert.equal(doc.verification.p1p4Preflight.conflicts, 0);
  assert.equal(doc.verification.p1p4Preflight.promotionAuthorized, false);
  assert.equal(doc.verification.conflictsInvolvingP1P4, 0);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.preflightValid, true);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.unitCount, 28);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.conflictCount, 0);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.promotionAuthorized, false);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.preflightValid, true);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.unitCount, 31);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.conflictCount, 0);

  for (const sub of doc.tier1ConflictFreeSubsets) {
    if (sub.conflictFreeUnitCount === 0) {
      assert.equal(sub.livePreflight, null, `Expected null livePreflight when all units moved to V3 for ${sub.dependencyGroupId}`);
      continue;
    }
    assert.ok(sub.livePreflight, `Missing livePreflight on ${sub.dependencyGroupId}`);
    assert.equal(sub.livePreflight.preflightValid, true);
    assert.equal(sub.livePreflight.validationErrorCount, 0);
    assert.equal(sub.livePreflight.conflictCount, 0);
    assert.equal(sub.livePreflight.promotionAuthorized, false);
  }

  for (const u of doc.units) {
    assert.equal(u.publication, 'WITHHELD');
    assert.equal(u.registeredInV3Release, false);
    assert.equal(u.interpretationAllowed, false);
    assert.equal(u.sourceAuthentication, 'UNRESOLVED');
    assert.equal(u.rights, 'UNRESOLVED');
    assert.ok(Array.isArray(u.allRequiredContractsIncludingBlockers));
    if (u.batchId === 'batch-p4-dau-quan-j2-temporal') {
      assert.equal(u.allRequiredContractsIncludingBlockers.includes('MDC-D7/1'), true, `${u.unitId} must expose MDC-D7/1`);
    }
    if (u.unitId === 'P2:kinh_duong:tu_tuc:1' || u.unitId === 'P2:da_la:tu_tuc:1') {
      assert.equal(u.extendedBlockers.includes('MDC-SUPSET/1#SUP-SISHA'), true, `${u.unitId} must include SUP-SISHA prerequisite`);
    }
  }

  const { packageSha256, ...payloadWithoutSha } = doc;
  assert.equal(packageSha256, sha256Lf(canonicalJson(payloadWithoutSha)));
});
