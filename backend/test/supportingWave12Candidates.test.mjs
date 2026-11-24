import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { validateChartInput } from '../src/engine/chartInput.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { J2_604_NOTICE, SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { rightsWordingIn, validPublicEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { createChartCastCache, preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  PARTITION_PATH,
  Q1_BATCH_PATH,
  Q2_BATCH_PATH,
  Q3_BATCH_PATH,
  Q4_BATCH_PATH,
  R1A_BATCH_PATH,
  R1B_BATCH_PATH,
  R1C_BATCH_PATH,
  README_PATH,
  TRACK_A_DISCOVERY_COMMIT,
  TRACK_A_DISCOVERY_PACKAGE_SHA256,
  buildWave12SupportingBatches,
  verifyZeroOverlapWith178AndQuarantines,
} from '../../docs/engineering/release-preparation/supporting-wave12-candidates/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const BUILDER_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave12-candidates/build-and-verify.mjs',
);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Wave 12 Track B — Supporting-Star Contextual Candidate Production (Batches R1A, R1B & R1C/R2, 38 Net-New Classical Cells)', () => {
  let liveCap;
  let cache;
  let diskR1A;
  let diskR1B;
  let diskR1C;
  let built;

  before(() => {
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, Date.now());
    assert.ok(liveCap, 'Live AUTHORITY_V2 capability must load cleanly');
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '048371b397227c5c585fb26be3c106e1a71eddd7');
    cache = createChartCastCache();
    diskR1A = JSON.parse(fs.readFileSync(R1A_BATCH_PATH, 'utf8'));
    diskR1B = JSON.parse(fs.readFileSync(R1B_BATCH_PATH, 'utf8'));
    diskR1C = JSON.parse(fs.readFileSync(R1C_BATCH_PATH, 'utf8'));
    built = buildWave12SupportingBatches({ cachedAuthority: liveCap, chartCache: cache });
  });

  it('uses LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [BUILDER_PATH, R1A_BATCH_PATH, R1B_BATCH_PATH, R1C_BATCH_PATH, README_PATH, __filename]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    assert.deepEqual(checkMarkdownFile(README_PATH, REPO_ROOT), []);
  });

  it('matches deterministic buildWave12SupportingBatches output and enforces INERT/WITHHELD governance & SHA-256 digests', () => {
    assert.deepEqual(diskR1A, built.r1aPkg);
    assert.deepEqual(diskR1B, built.r1bPkg);
    assert.deepEqual(diskR1C, built.r1cPkg);
    assert.equal(diskR1C.trackASourceCommit, TRACK_A_DISCOVERY_COMMIT);
    assert.equal(diskR1C.trackADiscoveryPackageSha256, TRACK_A_DISCOVERY_PACKAGE_SHA256);
    for (const c of diskR1C.candidates) {
      assert.match(c.trackAIngestionProvenance.discoveryId, /^W12-SRC-\d{2}$/);
    }
    const daoHoaMenh = diskR1C.candidates.find((c) => c.unitId === 'P2:dao_hoa:menh:1');
    assert.ok(daoHoaMenh);
    assert.equal(daoHoaMenh.trackAIngestionProvenance.discoveryId, 'W12-SRC-12');
    assert.equal(daoHoaMenh.sourceProvenance.line, 99);
    assert.equal(daoHoaMenh.sourceProvenance.endLine, 100);
    assert.equal(daoHoaMenh.sourceProvenance.clause.includes('紫微與貪狼同垣'), true);

    for (const [doc, expectedCount] of [
      [diskR1A, 10],
      [diskR1B, 10],
      [diskR1C, 18],
    ]) {
      assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
      assert.equal(doc.publication, 'WITHHELD');
      assert.equal(doc.registeredInV3Release, false);
      assert.equal(doc.interpretationAllowed, false);
      assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
      assert.equal(doc.rights, 'UNRESOLVED');
      assert.equal(doc.candidateCount, expectedCount);
      assert.equal(doc.distinctCellCount, expectedCount);
      assert.equal(doc.candidates.length, expectedCount);

      const { packageSha256, ...rest } = doc;
      assert.equal(packageSha256, sha256Lf(canonicalJson(rest)));

      for (const c of doc.candidates) {
        assert.equal(c.publication, 'WITHHELD');
        assert.equal(c.registrationStatus, 'NOT_REGISTERED');
        assert.equal(c.registeredInV3Release, false);
        assert.equal(c.interpretationAllowed, false);
        assert.equal(c.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
        assert.equal(c.sourceProvenance.rights, 'UNRESOLVED');
        assert.equal(c.releaseEligibility.publication, 'WITHHELD');
        assert.equal(c.releaseEligibility.registeredInV3Release, false);
        assert.equal(c.releaseEligibility.interpretationAllowed, false);
        assert.equal(c.releaseEligibility.sourceAuthentication, 'UNRESOLVED');
        assert.equal(c.releaseEligibility.rights, 'UNRESOLVED');
        assert.ok(c.schoolAttribution?.profileId);
        assert.ok(c.schoolAttribution?.schoolLabelVi);
        assert.ok(c.clausePolarity?.overallValence);
        assert.ok(Array.isArray(c.sentenceMap) && c.sentenceMap.length === c.editorial.paragraphs.length);

        const catalogStar = getStarById(c.starId);
        assert.ok(catalogStar, `Catalog star must exist for ${c.starId}`);
        assert.equal(
          c.editorial.conditionVi.includes(catalogStar.displayName),
          true,
          `${c.unitId} conditionVi must contain canonical star displayName "${catalogStar.displayName}"`,
        );
        assert.equal(validPublicEditorial(c.editorial), true, `${c.unitId} failed validPublicEditorial`);
        assert.equal(rightsWordingIn(c.editorial), false, `${c.unitId} failed rightsWordingIn`);
        for (const text of [
          ...c.editorial.paragraphs,
          c.editorial.conditionVi,
          c.editorial.exclusionVi,
          c.editorial.cautionVi,
          c.editorial.detailVi,
          c.editorial.relationNoticeVi,
          c.editorial.attributionVi,
          c.editorial.sourceDisclosureVi,
        ]) {
          assert.deepEqual(personalPredictionHits(text), [], `${c.unitId} hit personalPredictionHits on "${text}"`);
        }

        const srcText = lf(fs.readFileSync(path.join(REPO_ROOT, c.sourceProvenance.filePath), 'utf8'));
        assert.equal(c.sourceProvenance.fileLfSha256, sha256Lf(srcText));
        const spanText = srcText
          .split('\n')
          .slice(c.sourceProvenance.line - 1, c.sourceProvenance.endLine)
          .join('\n');
        assert.equal(c.sourceProvenance.lineSha256, sha256Lf(spanText));
        assert.equal(c.sourceProvenance.clauseSha256, sha256Lf(c.sourceProvenance.clause));
        assert.equal(spanText.includes(c.sourceProvenance.clause), true);
      }
    }
  });

  it('passes preflightSupportingBatches standalone (38 cells) and combined with Q1..Q4 (78 cells) with 0 errors and 0 conflicts', () => {
    const preflight = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-r1-qing-qa-palace-clauses', document: diskR1A },
        { label: 'batch-r1-w1-j2-palace-and-ring-clauses', document: diskR1B },
        { label: 'batch-r1-track-a-phase2-expansion', document: diskR1C },
      ],
    });
    assert.equal(preflight.preflightValid, true);
    assert.equal(preflight.validationOk, true);
    assert.equal(preflight.hasConflicts, false);
    assert.equal(preflight.promotionAuthorized, false);
    assert.equal(preflight.publication, 'WITHHELD');
    assert.deepEqual(preflight.errors, []);
    assert.deepEqual(preflight.conflicts, []);
    assert.equal(preflight.summary.candidateCount, 38);
    assert.equal(preflight.summary.distinctCellCount, 38);

    const q1Doc = JSON.parse(fs.readFileSync(Q1_BATCH_PATH, 'utf8'));
    const q2Doc = JSON.parse(fs.readFileSync(Q2_BATCH_PATH, 'utf8'));
    const q3Doc = JSON.parse(fs.readFileSync(Q3_BATCH_PATH, 'utf8'));
    const q4Doc = JSON.parse(fs.readFileSync(Q4_BATCH_PATH, 'utf8'));
    const combined = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-q1-khong-kiep-j2-cohost', document: q1Doc },
        { label: 'batch-q2-j2-j3-palace-clauses', document: q2Doc },
        { label: 'batch-q3-naj-w1-classical', document: q3Doc },
        { label: 'batch-q4-j1-fawei-w1-fixed', document: q4Doc },
        { label: 'batch-r1-qing-qa-palace-clauses', document: diskR1A },
        { label: 'batch-r1-w1-j2-palace-and-ring-clauses', document: diskR1B },
        { label: 'batch-r1-track-a-phase2-expansion', document: diskR1C },
      ],
    });
    assert.equal(combined.preflightValid, true);
    assert.deepEqual(combined.errors, []);
    assert.deepEqual(combined.conflicts, []);
    assert.equal(combined.summary.candidateCount, 78);
    assert.equal(combined.summary.distinctCellCount, 78);
  });

  it('casts all 76 numeric ENGINE_CAST witnesses cleanly and fails closed to expectedStatuses under all reachable supporting decisions', () => {
    const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
    let controlsChecked = 0;

    for (const c of [...diskR1A.candidates, ...diskR1B.candidates, ...diskR1C.candidates]) {
      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        controlsChecked += 1;
        assert.ok(ctrl.input.gender === 1 || ctrl.input.gender === -1, `Non-numeric gender in ${c.unitId}.${ctrlKey}`);
        const val = validateChartInput(ctrl.input);
        assert.equal(val.ok, true, `validateChartInput failed for ${c.unitId}.${ctrlKey}`);
        const cast = cache.cast(val.value);
        assert.equal(cast?.chart?.ok, true, `chart cast failed for ${c.unitId}.${ctrlKey}`);

        const pal = cast.chart.palaces.find((p) => p.functionId === c.palace);
        assert.ok(pal);
        assert.equal(pal.branchId, ctrl.branchId);
        assert.equal(pal.branchName, ctrl.branchName);
        assert.equal((pal.stars ?? []).some((s) => s.starId === c.starId), ctrl.hostPresent);

        const ev = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: allTargetActive,
        });
        assert.equal(ev.status, ctrl.expectedStatus, `Status mismatch for ${c.unitId}.${ctrlKey}`);
        assert.deepEqual(ev.reasons, ctrl.expectedReasons, `Reasons mismatch for ${c.unitId}.${ctrlKey}`);
        assert.notEqual(ev.status, 'MATCH');
      }
    }
    assert.equal(controlsChecked, 76);
  });

  it('enforces mandatory OD-H5 & J2:604 notices and zero overlap with all 178 existing pipeline cells and 43 barred/quarantined cells', () => {
    const thaiTuePhuMau = diskR1A.candidates.find((c) => c.unitId === 'P2:thai_tue:phu_mau:1');
    assert.ok(thaiTuePhuMau);
    assert.equal(thaiTuePhuMau.odH5PhuMauNoticeRequired, true);
    assert.equal(thaiTuePhuMau.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true);

    const daoHoaTuTuc = diskR1C.candidates.find((c) => c.unitId === 'P2:dao_hoa:tu_tuc:1');
    assert.ok(daoHoaTuTuc);
    assert.equal(daoHoaTuTuc.odH5TuTucNoticeRequired, true);
    assert.equal(daoHoaTuTuc.j2_604NoticeRequired, true);
    assert.equal(daoHoaTuTuc.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text), true);
    assert.equal(daoHoaTuTuc.editorial.relationNoticeVi.includes(J2_604_NOTICE.text), true);

    const allCandidates = [...diskR1A.candidates, ...diskR1B.candidates, ...diskR1C.candidates];
    const proof = verifyZeroOverlapWith178AndQuarantines(allCandidates);
    assert.deepEqual(proof, {
      existingPipelineCount: 178,
      barredOrQuarantinedCount: 43,
      netNewWave12CellCount: 38,
      cumulativePipelineCellCount: 216,
    });

    const partition = JSON.parse(fs.readFileSync(PARTITION_PATH, 'utf8'));
    const byCell = new Map(partition.cells.map((r) => [r.cell, r]));
    for (const c of allCandidates) {
      const partRow = byCell.get(c.cell);
      assert.ok(partRow, `Cell ${c.cell} must exist in 948-cell partition`);
      assert.ok(
        partRow.category === 'CAT7A_TAN_BIEN_OR_PDF_BARRED_274' || partRow.category === 'CAT7F_EXHAUSTED_NO_SOURCE_473',
        `Cell ${c.cell} had unexpected partition category ${partRow.category}`,
      );
    }
  });
});
