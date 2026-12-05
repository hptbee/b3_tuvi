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
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { createChartCastCache, preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  Q1_BATCH_PATH,
  Q1_README_PATH,
  Q2_BATCH_PATH,
  Q2_README_PATH,
  buildQ1Q2Batches,
} from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/build-batches-q1-q2.mjs';
import { PARTITION_PATH } from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/build-and-verify-partition.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const BUILDER_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/build-batches-q1-q2.mjs');

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Anti 3 Supporting-Star Expansion 150 — PR 2 Batches Q1 & Q2 (22 Net-New Classical Cells)', () => {
  let liveCap;
  let cache;
  let diskQ1;
  let diskQ2;
  let built;

  before(() => {
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, Date.now());
    assert.ok(liveCap, 'Live AUTHORITY_V2 capability must load cleanly');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '84b94e339e3cecacdf661e5ed07ff06caca3804c');
    cache = createChartCastCache();
    diskQ1 = JSON.parse(fs.readFileSync(Q1_BATCH_PATH, 'utf8'));
    diskQ2 = JSON.parse(fs.readFileSync(Q2_BATCH_PATH, 'utf8'));
    built = buildQ1Q2Batches({ cachedAuthority: liveCap, chartCache: cache });
  });

  it('uses LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [BUILDER_PATH, Q1_BATCH_PATH, Q2_BATCH_PATH, Q1_README_PATH, Q2_README_PATH, __filename]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    for (const readmePath of [Q1_README_PATH, Q2_README_PATH]) {
      assert.deepEqual(checkMarkdownFile(readmePath, REPO_ROOT), []);
    }
  });

  it('matches deterministic buildQ1Q2Batches output and enforces INERT governance & SHA-256 digests', () => {
    assert.deepEqual(diskQ1, built.q1Pkg);
    assert.deepEqual(diskQ2, built.q2Pkg);

    for (const [doc, expectedCount] of [[diskQ1, 12], [diskQ2, 10]]) {
      assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
      assert.equal(doc.publication, 'WITHHELD');
      assert.equal(doc.registeredInV3Release, false);
      assert.equal(doc.interpretationAllowed, false);
      assert.equal(doc.candidateCount, expectedCount);
      assert.equal(doc.distinctCellCount, expectedCount);
      assert.equal(doc.candidates.length, expectedCount);
      const { packageSha256, ...rest } = doc;
      assert.equal(packageSha256, sha256Lf(canonicalJson(rest)));

      for (const c of doc.candidates) {
        assert.equal(c.publication, 'WITHHELD');
        assert.equal(c.registeredInV3Release, false);
        assert.equal(c.interpretationAllowed, false);
        assert.equal(c.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
        assert.equal(c.sourceProvenance.rights, 'UNRESOLVED');
        assert.equal(c.releaseEligibility.publication, 'WITHHELD');
        assert.equal(c.releaseEligibility.registeredInV3Release, false);
        assert.equal(c.releaseEligibility.interpretationAllowed, false);
        assert.equal(c.releaseEligibility.sourceAuthentication, 'UNRESOLVED');
        assert.equal(c.releaseEligibility.rights, 'UNRESOLVED');
      }
    }
  });

  it('passes preflightSupportingBatches with 0 errors and 0 conflicts and casts all 57 numeric witnesses cleanly', () => {
    const preflight = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-q1-khong-kiep-j2-cohost', document: diskQ1 },
        { label: 'batch-q2-j2-j3-palace-clauses', document: diskQ2 },
      ],
    });
    assert.equal(preflight.preflightValid, true);
    assert.equal(preflight.validationOk, true);
    assert.equal(preflight.hasConflicts, false);
    assert.equal(preflight.promotionAuthorized, false);
    assert.equal(preflight.publication, 'WITHHELD');
    assert.deepEqual(preflight.errors, []);
    assert.deepEqual(preflight.conflicts, []);
    assert.equal(preflight.summary.candidateCount, 22);
    assert.equal(preflight.summary.distinctCellCount, 22);

    const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
    let controlsChecked = 0;
    for (const c of [...diskQ1.candidates, ...diskQ2.candidates]) {
      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        controlsChecked += 1;
        assert.ok(ctrl.input.gender === 1 || ctrl.input.gender === -1, `Non-numeric gender in ${c.unitId}.${ctrlKey}`);
        const val = validateChartInput(ctrl.input);
        assert.equal(val.ok, true, `validateChartInput failed for ${c.unitId}.${ctrlKey}`);
        const cast = cache.cast(val.value);
        assert.equal(cast?.chart?.ok, true, `chart cast failed for ${c.unitId}.${ctrlKey}`);

        // Even under all currently reachable SUPCTX/SUPGRP/SUPSET decisions, every Q1/Q2 candidate stays fail-closed
        const ev = evaluateSupportingPendingUnit({ p2Unit: c.conditionsAndExceptions.p2Unit, chart: cast.chart, active: allTargetActive });
        assert.equal(ev.status, ctrl.expectedStatus, `Status mismatch for ${c.unitId}.${ctrlKey}`);
        assert.notEqual(ev.status, 'MATCH');
      }
    }
    assert.equal(controlsChecked, 57);
  });

  it('enforces mandatory OD-H5 and J2:604 notices and stays disjoint from released and Anti 2 cells', () => {
    const kiepSatTuTuc = diskQ2.candidates.find((c) => c.unitId === 'P2:kiep_sat:tu_tuc:1');
    assert.ok(kiepSatTuTuc);
    assert.ok(kiepSatTuTuc.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text));
    assert.ok(kiepSatTuTuc.editorial.relationNoticeVi.includes(J2_604_NOTICE.text));

    const bachHoPhuMau = diskQ2.candidates.find((c) => c.unitId === 'P2:bach_ho:phu_mau:1');
    assert.ok(bachHoPhuMau);
    assert.ok(bachHoPhuMau.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text));

    const partition = JSON.parse(fs.readFileSync(PARTITION_PATH, 'utf8'));
    const releasedCells = new Set(partition.cells.filter((c) => c.owner === 'anti1').map((c) => c.cell));
    const preparedCells = new Set(partition.cells.filter((c) => c.owner === 'anti2').map((c) => c.cell));
    const q1PartitionCells = new Set(partition.anti3FortyNewClassicalCells.filter((c) => c.batchId === 'batch-q1-khong-kiep-j2-cohost').map((c) => c.cell));
    const q2PartitionCells = new Set(partition.anti3FortyNewClassicalCells.filter((c) => c.batchId === 'batch-q2-j2-j3-palace-clauses').map((c) => c.cell));

    assert.equal(releasedCells.size, 33);
    assert.equal(preparedCells.size, 105);
    assert.equal(q1PartitionCells.size, 12);
    assert.equal(q2PartitionCells.size, 10);

    const q1Cells = new Set(diskQ1.candidates.map((c) => c.cell));
    const q2Cells = new Set(diskQ2.candidates.map((c) => c.cell));
    assert.deepEqual([...q1Cells].sort(), [...q1PartitionCells].sort());
    assert.deepEqual([...q2Cells].sort(), [...q2PartitionCells].sort());

    for (const cell of q1Cells) {
      assert.equal(q2Cells.has(cell), false, `Intra Q1/Q2 duplicate cell ${cell}`);
    }
    for (const cell of [...q1Cells, ...q2Cells]) {
      assert.equal(releasedCells.has(cell), false, `Overlap with released cell ${cell}`);
      assert.equal(preparedCells.has(cell), false, `Overlap with Anti 2 prepared cell ${cell}`);
    }
  });
});
