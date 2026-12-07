import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../src/engine/chartInput.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { createChartCastCache, preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  ANTI3_FORTY_CLASSICAL_CELLS,
  PARTITION_PATH,
  PRE_859_V2_AUTHORITY_BASE,
  REMEDIATION_PATH,
  buildAllArtifacts,
} from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/build-and-verify-partition.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const DIR = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-150-expansion-anti3');
const BUILDER_PATH = path.join(DIR, 'build-and-verify-partition.mjs');
const README_PATH = path.join(DIR, 'README.md');

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Anti 3 Supporting-Star Expansion 150 — PR 1 Partition & 110-Unit Canonical Witness Remediation', () => {
  let liveCap;
  let pre859Cap;
  let diskPartition;
  let diskRemediation;
  let built;

  before(() => {
    const now = Date.now();
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, now);
    pre859Cap = loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_AUTHORITY_BASE);
    assert.ok(liveCap, 'Live AUTHORITY_V2 capability must load cleanly');
    assert.ok(pre859Cap, 'Pre-#859 domain authority must load cleanly');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759');

    diskPartition = JSON.parse(fs.readFileSync(PARTITION_PATH, 'utf8'));
    diskRemediation = JSON.parse(fs.readFileSync(REMEDIATION_PATH, 'utf8'));
    built = buildAllArtifacts({ cachedAuthorities: { liveCap, pre859Cap } });
  });

  it('uses LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [BUILDER_PATH, PARTITION_PATH, REMEDIATION_PATH, README_PATH, __filename]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
    assert.deepEqual(brokenLinks, []);
  });

  it('matches deterministic buildAllArtifacts output and enforces INERT governance & SHA-256 digests', () => {
    assert.deepEqual(diskPartition, built.partitionPkg);
    assert.deepEqual(diskRemediation, built.remediationPkg);

    for (const doc of [diskPartition, diskRemediation]) {
      assert.equal(doc.publication, 'WITHHELD');
      assert.equal(doc.registeredInV3Release, false);
      assert.equal(doc.interpretationAllowed, false);
      assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
      assert.equal(doc.rights, 'UNRESOLVED');
      const { packageSha256, ...rest } = doc;
      assert.equal(packageSha256, sha256Lf(canonicalJson(rest)));
    }
  });

  it('partitions all 948 cells disjointly (33 released + 105 prepared + 40 Anti 3 = 178 pipeline / 770 barred-or-no-source)', () => {
    assert.equal(diskPartition.counts.totalSupportingMatrixCells, 948);
    assert.equal(diskPartition.cells.length, 948);
    const cellSet = new Set(diskPartition.cells.map((c) => c.cell));
    assert.equal(cellSet.size, 948);

    const cum = diskPartition.counts.cumulativePipelineCells;
    assert.equal(cum.currentReleasedOnMain, 33);
    assert.equal(cum.afterCat3Anti2PreparedPool, 138);
    assert.equal(cum.afterCat5BatchQ1, 150);
    assert.equal(cum.afterCat5BatchQ2, 160);
    assert.equal(cum.afterCat5BatchQ3, 170);
    assert.equal(cum.afterCat5BatchQ4, 178);
    assert.equal(cum.target150ReserveMargin, 28);
    assert.equal(diskPartition.counts.disjointPartitionCheck.sumExactEquals948, true);

    assert.equal(diskPartition.anti3FortyNewClassicalCells.length, 40);
    assert.equal(ANTI3_FORTY_CLASSICAL_CELLS.length, 40);
    const anti3CellsInPartition = diskPartition.cells.filter((c) => c.owner === 'anti3');
    assert.equal(anti3CellsInPartition.length, 40);
    for (const c of anti3CellsInPartition) {
      assert.deepEqual(c.releasedUnitIds, []);
      assert.deepEqual(c.preparedUnitIds, []);
    }
  });

  it('remediates all 419 controls across 110 remaining units with numeric gender 1/-1 and replays J2:655 conflict fix', () => {
    assert.equal(diskRemediation.summary.remediatedUnitsCount, 110);
    assert.equal(diskRemediation.summary.totalLegacyControlsAudited, 419);
    assert.equal(diskRemediation.summary.legacyValidateChartInputValidCount, 0);
    assert.equal(diskRemediation.summary.canonicalValidateChartInputValidCount, 419);
    assert.equal(diskRemediation.summary.flippedEvaluationStatusCount, 27);
    assert.equal(diskRemediation.summary.flippedUnitsCount, 20);
    assert.equal(diskRemediation.summary.geometryOrReasonShiftedCount, 3);
    assert.equal(diskRemediation.units.length, 110);

    const allSupportingActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
    const batchLookup = new Map();
    const batchLPath = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json');
    const batchL = JSON.parse(fs.readFileSync(batchLPath, 'utf8'));
    const cache = createChartCastCache();

    // Spot-replay every canonical witness in all 110 units via validateChartInput + normalizedChartCastOf + evaluateSupportingPendingUnit
    const w8 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json'), 'utf8'));
    const bo = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json'), 'utf8'));
    for (const m of w8.inputs.batchManifests) {
      const doc = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, m.path), 'utf8'));
      for (const c of doc.candidates ?? []) batchLookup.set(c.unitId, c);
    }
    for (const c of bo.group1AuthoredToanThuQaQ1bCandidates ?? []) batchLookup.set(c.unitId, c);

    let replayed = 0;
    for (const u of diskRemediation.units) {
      const raw = batchLookup.get(u.unitId);
      assert.ok(raw, `Missing raw candidate for ${u.unitId}`);
      const p2Unit = raw.conditionsAndExceptions?.p2Unit ?? raw.p2Unit;
      for (const [ctrlKey, cw] of Object.entries(u.canonicalEngineCastControls)) {
        replayed += 1;
        assert.ok(cw.input.gender === 1 || cw.input.gender === -1, `Non-numeric gender on ${u.unitId}.${ctrlKey}`);
        const val = validateChartInput(cw.input);
        assert.equal(val.ok, true, `validateChartInput failed on ${u.unitId}.${ctrlKey}`);
        const cast = cache.cast(val.value);
        assert.ok(cast?.chart?.ok);
        const ev = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: allSupportingActive });
        assert.equal(ev.status, cw.expectedStatusUnderTargetSupporting, `Target eval mismatch on ${u.unitId}.${ctrlKey}`);
      }
    }
    assert.equal(replayed, 419);

    // Assert J2:655 conflict remediation reduces conflicts 2 -> 0 without mutating frozen batch-l on disk
    assert.equal(diskRemediation.j2_655ConflictRemediation.baselineConflictCount, 2);
    assert.equal(diskRemediation.j2_655ConflictRemediation.remediatedConflictCount, 0);
    const patched = structuredClone(batchL);
    for (const patch of diskRemediation.j2_655ConflictRemediation.patches) {
      const targetCand = patched.candidates.find((c) => c.unitId === patch.unitId);
      assert.ok(targetCand);
      targetCand.conditionsAndExceptions.p2Unit.requiredDecisions.push(patch.addedRequiredDecision);
      const idx = targetCand.conditionsAndExceptions.p2Unit.predicate.items.findIndex((x) => x.op === 'unresolved');
      targetCand.conditionsAndExceptions.p2Unit.predicate.items.splice(idx, 0, patch.addedLeaf);
      targetCand.conditionsAndExceptions.selfExclusionApplied = patch.addedSelfExclusionApplied;
      targetCand.conditionsAndExceptions.selfExclusionDisclosure = patch.addedSelfExclusionDisclosure;
    }
    for (const cand of patched.candidates) {
      for (const ctrl of Object.values(cand.witnesses?.controls ?? {})) {
        ctrl.input.gender = ctrl.input.gender === 'nu' ? -1 : 1;
      }
    }
    const replay = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [{ label: 'test-remediated-batch-l', document: patched }],
    });
    assert.deepEqual(replay.errors, []);
    assert.deepEqual(replay.conflicts, []);

    // Confirm mathematical impossibility proof counts
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.tuplesChecked, 17280);
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.equivalentLunarSpaceSize, 518400);
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.thienThuongOutsideNoBocCount, 0);
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.thienSuOutsideTatAchCount, 0);
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.cohostKinhDaCount, 0);
    assert.equal(diskRemediation.mathematicalImpossibilityProofs.cohostKhoiVietCount, 0);
  });
});
