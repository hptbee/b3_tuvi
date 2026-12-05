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
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { createChartCastCache, preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import { Q1_BATCH_PATH, Q2_BATCH_PATH } from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/build-batches-q1-q2.mjs';
import {
  HANDOFF_PATH,
  OPTIMIZER_PATH,
  Q3_BATCH_PATH,
  Q3_README_PATH,
  Q4_BATCH_PATH,
  Q4_README_PATH,
  buildQ3Q4AndHandoff,
} from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/build-batches-q3-q4-and-handoff.mjs';
import { PARTITION_PATH } from '../../docs/engineering/release-preparation/supporting-150-expansion-anti3/build-and-verify-partition.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const BUILDER_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-150-expansion-anti3/batches/build-batches-q3-q4-and-handoff.mjs');
const V3_RELEASE_PATH = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
const WAVE8_HANDOFF_PATH = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json');

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Anti 3 Supporting-Star Expansion 150 — PR 3 Batches Q3 & Q4, Decision Efficiency Optimizer & Anti 1/2 Handoffs', () => {
  let liveCap;
  let cache;
  let diskQ1;
  let diskQ2;
  let diskQ3;
  let diskQ4;
  let diskOptimizer;
  let diskHandoff;
  let built;

  before(() => {
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, Date.now());
    assert.ok(liveCap, 'Live AUTHORITY_V2 capability must load cleanly');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '84b94e339e3cecacdf661e5ed07ff06caca3804c');
    cache = createChartCastCache();
    diskQ1 = JSON.parse(fs.readFileSync(Q1_BATCH_PATH, 'utf8'));
    diskQ2 = JSON.parse(fs.readFileSync(Q2_BATCH_PATH, 'utf8'));
    diskQ3 = JSON.parse(fs.readFileSync(Q3_BATCH_PATH, 'utf8'));
    diskQ4 = JSON.parse(fs.readFileSync(Q4_BATCH_PATH, 'utf8'));
    diskOptimizer = JSON.parse(fs.readFileSync(OPTIMIZER_PATH, 'utf8'));
    diskHandoff = fs.readFileSync(HANDOFF_PATH, 'utf8');
    built = buildQ3Q4AndHandoff({ cachedAuthority: liveCap, chartCache: cache });
  });

  it('uses LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [BUILDER_PATH, Q3_BATCH_PATH, Q4_BATCH_PATH, Q3_README_PATH, Q4_README_PATH, OPTIMIZER_PATH, HANDOFF_PATH, __filename]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    for (const mdPath of [Q3_README_PATH, Q4_README_PATH, HANDOFF_PATH]) {
      assert.deepEqual(checkMarkdownFile(mdPath, REPO_ROOT), []);
    }
  });

  it('matches deterministic buildQ3Q4AndHandoff output and enforces INERT governance & SHA-256 digests', () => {
    assert.deepEqual(diskQ3, built.q3Pkg);
    assert.deepEqual(diskQ4, built.q4Pkg);
    assert.deepEqual(diskOptimizer, built.optimizerPkg);
    assert.equal(diskHandoff, built.handoffMd);

    for (const [doc, expectedCount] of [[diskQ3, 10], [diskQ4, 8]]) {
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
      }
    }

    const { packageSha256: optSha, ...optRest } = diskOptimizer;
    assert.equal(optSha, sha256Lf(canonicalJson(optRest)));
    assert.equal(diskOptimizer.publication, 'WITHHELD');
    assert.equal(diskOptimizer.registeredInV3Release, false);
    assert.equal(diskOptimizer.interpretationAllowed, false);
    assert.equal(diskOptimizer.totalClassicalPipelineCells, 178);
    assert.equal(diskOptimizer.reserveMarginAbove150, 28);
    assert.deepEqual(
      diskOptimizer.stages.map((s) => s.cumulativeProjectedCells),
      [41, 43, 57, 63, 127, 138, 150, 160, 170, 178],
    );
  });

  it('passes combined Q1..Q4 preflightSupportingBatches (40/40 cells, 0 errors, 0 conflicts) & casts all 42 Q3/Q4 numeric controls cleanly', () => {
    const preflight = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-q1-khong-kiep-j2-cohost', document: diskQ1 },
        { label: 'batch-q2-j2-j3-palace-clauses', document: diskQ2 },
        { label: 'batch-q3-naj-w1-classical', document: diskQ3 },
        { label: 'batch-q4-j1-fawei-w1-fixed', document: diskQ4 },
      ],
    });
    assert.equal(preflight.preflightValid, true);
    assert.equal(preflight.validationOk, true);
    assert.equal(preflight.hasConflicts, false);
    assert.equal(preflight.promotionAuthorized, false);
    assert.equal(preflight.publication, 'WITHHELD');
    assert.deepEqual(preflight.errors, []);
    assert.deepEqual(preflight.conflicts, []);
    assert.equal(preflight.summary.candidateCount, 40);
    assert.equal(preflight.summary.distinctCellCount, 40);

    const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
    let controlsChecked = 0;
    for (const c of [...diskQ3.candidates, ...diskQ4.candidates]) {
      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        controlsChecked += 1;
        assert.ok(ctrl.input.gender === 1 || ctrl.input.gender === -1, `Non-numeric gender in ${c.unitId}.${ctrlKey}`);
        const val = validateChartInput(ctrl.input);
        assert.equal(val.ok, true, `validateChartInput failed for ${c.unitId}.${ctrlKey}`);
        const cast = cache.cast(val.value);
        assert.equal(cast?.chart?.ok, true, `chart cast failed for ${c.unitId}.${ctrlKey}`);
        const ev = evaluateSupportingPendingUnit({ p2Unit: c.conditionsAndExceptions.p2Unit, chart: cast.chart, active: allTargetActive });
        assert.equal(ev.status, ctrl.expectedStatus, `Status mismatch for ${c.unitId}.${ctrlKey}`);
        assert.notEqual(ev.status, 'MATCH');
      }
    }
    assert.equal(controlsChecked, 42);

    const thienSu = diskQ4.candidates.find((c) => c.unitId === 'P2:thien_su:tat_ach:1');
    assert.equal(thienSu.witnesses.engineCastControls.negativeNoKinh.hostPresent, true);
    assert.equal(thienSu.witnesses.engineCastControls.negativeNoKinh.expectedStatus, 'NO_MATCH');
    assert.deepEqual(thienSu.witnesses.engineCastControls.negativeNoKinh.expectedReasons, ['HOST_ABSENT:kinh_duong@tat_ach']);

    const thienThuong = diskQ4.candidates.find((c) => c.unitId === 'P2:thien_thuong:no_boc:1');
    assert.equal(thienThuong.witnesses.engineCastControls.negativeNoSisha.hostPresent, true);
    assert.equal(thienThuong.witnesses.engineCastControls.negativeNoSisha.expectedStatus, 'NO_MATCH');
    assert.deepEqual(thienThuong.witnesses.engineCastControls.negativeNoSisha.expectedReasons, ['SUPSET_CONDITION_ABSENT']);

    const EXTENDED_INTERNAL_TOKEN_RE = /(OD-|MDC-|NAJ\s*W\d|WS\d|\bD-\d+\b|SUP-|TOAN_THU|FIXED_SEAT)/i;
    for (const c of [...diskQ1.candidates, ...diskQ2.candidates, ...diskQ3.candidates, ...diskQ4.candidates]) {
      const texts = [...c.editorial.paragraphs, c.editorial.conditionVi, c.editorial.exclusionVi, c.editorial.cautionVi, c.editorial.detailVi, c.editorial.relationNoticeVi, c.editorial.attributionVi, c.editorial.sourceDisclosureVi];
      for (const t of texts) {
        assert.equal(EXTENDED_INTERNAL_TOKEN_RE.test(t), false, `Internal token leak in ${c.unitId}: ${t}`);
      }
    }
  });

  it('enforces OD-H5/J2:604 notices, non-vacuous 948-cell partition alignment & zero V3/Wave8 overlap', () => {
    for (const unitId of ['P2:dia_khong:phu_mau:1', 'P2:dia_kiep:phu_mau:1', 'P2:thien_hinh:phu_mau:1']) {
      const c = [...diskQ3.candidates, ...diskQ4.candidates].find((x) => x.unitId === unitId);
      assert.ok(c, `Missing ${unitId}`);
      assert.ok(c.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text));
    }
    for (const unitId of ['P2:dia_khong:tu_tuc:1', 'P2:dia_kiep:tu_tuc:1', 'P2:thien_hinh:tu_tuc:1']) {
      const c = [...diskQ3.candidates, ...diskQ4.candidates].find((x) => x.unitId === unitId);
      assert.ok(c, `Missing ${unitId}`);
      assert.ok(c.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text));
      assert.ok(c.editorial.relationNoticeVi.includes(J2_604_NOTICE.text));
    }

    const partition = JSON.parse(fs.readFileSync(PARTITION_PATH, 'utf8'));
    const releasedCells = new Set(partition.cells.filter((c) => c.owner === 'anti1').map((c) => c.cell));
    const preparedCells = new Set(partition.cells.filter((c) => c.owner === 'anti2').map((c) => c.cell));
    const q3PartCells = new Set(partition.anti3FortyNewClassicalCells.filter((c) => c.batchId === 'batch-q3-naj-w1-classical').map((c) => c.cell));
    const q4PartCells = new Set(partition.anti3FortyNewClassicalCells.filter((c) => c.batchId === 'batch-q4-j1-fawei-w1-fixed').map((c) => c.cell));

    assert.equal(releasedCells.size, 33);
    assert.equal(preparedCells.size, 105);
    assert.equal(q3PartCells.size, 10);
    assert.equal(q4PartCells.size, 8);

    const q3Cells = new Set(diskQ3.candidates.map((c) => c.cell));
    const q4Cells = new Set(diskQ4.candidates.map((c) => c.cell));
    assert.deepEqual([...q3Cells].sort(), [...q3PartCells].sort());
    assert.deepEqual([...q4Cells].sort(), [...q4PartCells].sort());

    const v3Release = JSON.parse(fs.readFileSync(V3_RELEASE_PATH, 'utf8'));
    const v3UnitIds = new Set(v3Release.candidates.map((r) => unitIdOf(r.candidateId)));
    assert.equal(v3UnitIds.size, 248);
    const w8Handoff = JSON.parse(fs.readFileSync(WAVE8_HANDOFF_PATH, 'utf8'));
    const w8Cells = new Set(w8Handoff.units.map((u) => u.cell));
    assert.equal(w8Cells.size, 125);

    const allAnti3 = [...diskQ1.candidates, ...diskQ2.candidates, ...diskQ3.candidates, ...diskQ4.candidates];
    const allAnti3Cells = new Set(allAnti3.map((c) => c.cell));
    assert.equal(allAnti3.length, 40);
    assert.equal(allAnti3Cells.size, 40);

    for (const c of allAnti3) {
      assert.equal(releasedCells.has(c.cell), false, `Overlap with released cell ${c.cell}`);
      assert.equal(preparedCells.has(c.cell), false, `Overlap with Anti 2 prepared cell ${c.cell}`);
      assert.equal(w8Cells.has(c.cell), false, `Overlap with Wave 8 prepared cell ${c.cell}`);
      assert.equal(v3UnitIds.has(c.unitId), false, `Collision with V3 unitId ${c.unitId}`);
    }
  });
});
