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
  HANDOFF_R2AB_PATH,
  HANDOFF_R2CD_PATH,
  Q1_BATCH_PATH,
  Q2_BATCH_PATH,
  Q3_BATCH_PATH,
  Q4_BATCH_PATH,
  R2A_BATCH_PATH,
  R2B_BATCH_PATH,
  R2C_BATCH_PATH,
  R2D_BATCH_PATH,
  README_PATH,
  W12_R1A_PATH,
  W12_R1B_PATH,
  W12_R1C_PATH,
  buildWave13SupportingBatches,
  verifyZeroOverlapWith216AndQuarantines,
} from '../../docs/engineering/release-preparation/supporting-wave13-candidates/build-and-verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');
const BUILDER_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave13-candidates/build-and-verify.mjs',
);
const HAO_SPECS_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/release-preparation/supporting-wave13-candidates/r2cd-hao-specs.mjs',
);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

describe('Anti 2 Wave 13 — Supporting-Star Contextual Candidates (Batches R2A..R2D, 25 Net-New Classical Cells)', () => {
  let liveCap;
  let cache;
  let diskR2A;
  let diskR2B;
  let diskR2C;
  let diskR2D;
  let built;

  before(() => {
    liveCap = loadPublishedDomainAuthority(REPO_ROOT, Date.now());
    assert.ok(liveCap);
    assert.equal(V3_DOMAIN_AUTHORITY_V2_BASE, '84b94e339e3cecacdf661e5ed07ff06caca3804c');
    cache = createChartCastCache();
    diskR2A = JSON.parse(fs.readFileSync(R2A_BATCH_PATH, 'utf8'));
    diskR2B = JSON.parse(fs.readFileSync(R2B_BATCH_PATH, 'utf8'));
    diskR2C = JSON.parse(fs.readFileSync(R2C_BATCH_PATH, 'utf8'));
    diskR2D = JSON.parse(fs.readFileSync(R2D_BATCH_PATH, 'utf8'));
    built = buildWave13SupportingBatches({ cachedAuthority: liveCap, chartCache: cache });
  });

  it('enforces LF-only endings with single trailing newline and zero broken markdown links', () => {
    for (const filePath of [
      BUILDER_PATH,
      HAO_SPECS_PATH,
      R2A_BATCH_PATH,
      R2B_BATCH_PATH,
      R2C_BATCH_PATH,
      R2D_BATCH_PATH,
      README_PATH,
      HANDOFF_R2AB_PATH,
      HANDOFF_R2CD_PATH,
      __filename,
    ]) {
      const raw = fs.readFileSync(filePath);
      assert.equal(raw.includes(0x0d), false, `CRLF found in ${path.relative(REPO_ROOT, filePath)}`);
      assert.equal(raw.at(-1), 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, filePath)}`);
      assert.notEqual(raw.at(-2), 0x0a, `Extra blank line at EOF in ${path.relative(REPO_ROOT, filePath)}`);
    }
    assert.deepEqual(checkMarkdownFile(README_PATH, REPO_ROOT), []);
    assert.deepEqual(checkMarkdownFile(HANDOFF_R2AB_PATH, REPO_ROOT), []);
    assert.deepEqual(checkMarkdownFile(HANDOFF_R2CD_PATH, REPO_ROOT), []);
  });

  it('matches deterministic builder output, SHA-256 digests, OD-H5/J2:604 notices, editorial guards, and INERT/WITHHELD locks', () => {
    assert.deepEqual(diskR2A, built.r2aPkg);
    assert.deepEqual(diskR2B, built.r2bPkg);
    assert.deepEqual(diskR2C, built.r2cPkg);
    assert.deepEqual(diskR2D, built.r2dPkg);

    for (const [doc, expectedCount] of [
      [diskR2A, 7],
      [diskR2B, 5],
      [diskR2C, 6],
      [diskR2D, 7],
    ]) {
      assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
      assert.equal(doc.publication, 'WITHHELD');
      assert.equal(doc.registeredInV3Release, false);
      assert.equal(doc.interpretationAllowed, false);
      assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
      assert.equal(doc.rights, 'UNRESOLVED');
      assert.equal(doc.candidateCount, expectedCount);
      assert.equal(doc.distinctCellCount, expectedCount);

      const { packageSha256, ...rest } = doc;
      assert.equal(packageSha256, sha256Lf(canonicalJson(rest)));

      for (const c of doc.candidates) {
        assert.equal(c.publication, 'WITHHELD');
        assert.equal(c.registrationStatus, 'NOT_REGISTERED');
        assert.equal(c.registeredInV3Release, false);
        assert.equal(c.interpretationAllowed, false);
        assert.equal(c.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
        assert.equal(c.sourceProvenance.rights, 'UNRESOLVED');

        const starMeta = getStarById(c.starId);
        assert.ok(starMeta);
        assert.equal(c.editorial.conditionVi.includes(starMeta.displayName), true);
        assert.equal(validPublicEditorial(c.editorial), true);
        assert.equal(rightsWordingIn({ ...c.editorial, sourceExplanationVi: c.editorial.detailVi }), false);
        for (const t of [
          ...c.editorial.paragraphs,
          c.editorial.conditionVi,
          c.editorial.exclusionVi,
          c.editorial.cautionVi,
          c.editorial.detailVi,
          c.editorial.relationNoticeVi,
          c.editorial.attributionVi,
          c.editorial.sourceDisclosureVi,
        ]) {
          assert.deepEqual(personalPredictionHits(t), []);
        }

        if (c.palace === 'phu_mau') {
          assert.equal(c.odH5PhuMauNoticeRequired, true);
          assert.equal(c.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.phu_mau.text), true);
        }
        if (c.palace === 'tu_tuc') {
          assert.equal(c.odH5TuTucNoticeRequired, true);
          assert.equal(c.j2_604NoticeRequired, true);
          assert.equal(c.editorial.relationNoticeVi.includes(SECTION_SCOPE_NOTICES.tu_tuc.text), true);
          assert.equal(c.editorial.relationNoticeVi.includes(J2_604_NOTICE.text), true);
        }

        const src = lf(fs.readFileSync(path.join(REPO_ROOT, c.sourceProvenance.filePath), 'utf8'));
        assert.equal(c.sourceProvenance.fileLfSha256, sha256Lf(src));
        const span = src.split('\n').slice(c.sourceProvenance.line - 1, c.sourceProvenance.endLine).join('\n');
        assert.equal(c.sourceProvenance.lineSha256, sha256Lf(span));
        assert.equal(c.sourceProvenance.clauseSha256, sha256Lf(c.sourceProvenance.clause));
        assert.equal(span.includes(c.sourceProvenance.clause), true);
      }
    }
  });

  it('passes preflightSupportingBatches standalone (25) and combined with Q1..Q4 + R1A..R1C (103) and casts all 50 witnesses', () => {
    const standalone = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-r2a-w1-palace-and-axis', document: diskR2A },
        { label: 'batch-r2b-qing-taizuo-and-dauquan', document: diskR2B },
        { label: 'batch-r2c-dai-hao-palaces', document: diskR2C },
        { label: 'batch-r2d-tieu-hao-palaces', document: diskR2D },
      ],
    });
    assert.equal(standalone.preflightValid, true);
    assert.deepEqual(standalone.errors, []);
    assert.deepEqual(standalone.conflicts, []);
    assert.equal(standalone.summary.candidateCount, 25);
    assert.equal(standalone.summary.distinctCellCount, 25);

    const combined = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      authority: liveCap,
      chartCache: cache,
      inputs: [],
      inlineBatches: [
        { label: 'batch-q1', document: JSON.parse(fs.readFileSync(Q1_BATCH_PATH, 'utf8')) },
        { label: 'batch-q2', document: JSON.parse(fs.readFileSync(Q2_BATCH_PATH, 'utf8')) },
        { label: 'batch-q3', document: JSON.parse(fs.readFileSync(Q3_BATCH_PATH, 'utf8')) },
        { label: 'batch-q4', document: JSON.parse(fs.readFileSync(Q4_BATCH_PATH, 'utf8')) },
        { label: 'batch-r1a', document: JSON.parse(fs.readFileSync(W12_R1A_PATH, 'utf8')) },
        { label: 'batch-r1b', document: JSON.parse(fs.readFileSync(W12_R1B_PATH, 'utf8')) },
        { label: 'batch-r1c', document: JSON.parse(fs.readFileSync(W12_R1C_PATH, 'utf8')) },
        { label: 'batch-r2a', document: diskR2A },
        { label: 'batch-r2b', document: diskR2B },
        { label: 'batch-r2c', document: diskR2C },
        { label: 'batch-r2d', document: diskR2D },
      ],
    });
    assert.equal(combined.preflightValid, true);
    assert.deepEqual(combined.errors, []);
    assert.deepEqual(combined.conflicts, []);
    assert.equal(combined.summary.candidateCount, 103);
    assert.equal(combined.summary.distinctCellCount, 103);

    const allTargetActive = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
    let controlsChecked = 0;
    const allCands = [...diskR2A.candidates, ...diskR2B.candidates, ...diskR2C.candidates, ...diskR2D.candidates];
    for (const c of allCands) {
      for (const ctrl of Object.values(c.witnesses.engineCastControls)) {
        controlsChecked += 1;
        const val = validateChartInput(ctrl.input);
        assert.equal(val.ok, true);
        const cast = cache.cast(val.value);
        assert.equal(cast?.chart?.ok, true);
        const ev = evaluateSupportingPendingUnit({
          p2Unit: c.conditionsAndExceptions.p2Unit,
          chart: cast.chart,
          active: allTargetActive,
        });
        assert.equal(ev.status, ctrl.expectedStatus);
        assert.deepEqual(ev.reasons, ctrl.expectedReasons);
        assert.notEqual(ev.status, 'MATCH');
      }
    }
    assert.equal(controlsChecked, 50);

    const proof = verifyZeroOverlapWith216AndQuarantines(allCands);
    assert.equal(proof.netNewWave13CellCount, 25);
    assert.equal(proof.cumulativePipelineCellCount, 241);
  });
});
