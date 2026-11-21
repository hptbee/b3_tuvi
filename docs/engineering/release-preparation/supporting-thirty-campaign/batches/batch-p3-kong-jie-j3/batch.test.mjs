import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../../../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { digestOf, rightsWordingIn, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../../../scripts/check-doc-links.mjs';
import { preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../../..');
const BATCH_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json';
const README_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/README.md';
const BUILD_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/build.mjs';
const J3_REL = 'docs/knowledge/research/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt';
const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

test('Batch P3 artifacts are LF-only, link-valid, and match build.mjs --check deterministically', () => {
  for (const rel of [BATCH_REL, README_REL, BUILD_REL]) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with newline`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with blank line`);
  }
  const broken = checkMarkdownFile(path.join(ROOT, README_REL), ROOT);
  assert.deepEqual(broken, [], `Broken markdown links in ${README_REL}: ${JSON.stringify(broken)}`);

  execFileSync(process.execPath, [path.join(ROOT, BUILD_REL), '--check'], { cwd: ROOT, stdio: 'pipe' });
});

test('Batch P3 candidates verify exact J3 L564-566 provenance, INERT governance, editorial hygiene, blocker parity, and digests', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const j3Text = fs.readFileSync(path.join(ROOT, J3_REL), 'utf8').replaceAll('\r\n', '\n');
  const j3Sha = sha256Lf(j3Text);
  const j3Lines = j3Text.split('\n');
  const collations = JSON.parse(fs.readFileSync(path.join(ROOT, COLLATIONS_REL), 'utf8'));
  const dj3Finding = collations.structuralAndProvenanceFindings.find((f) => f.findingId === 'dj3-opencc-mirror-of-ws3');
  assert.ok(dj3Finding, 'Missing dj3-opencc-mirror-of-ws3 finding');
  const extWs3 = dj3Finding.externalWikitextAnchors?.find((a) => a.startLine === 668);
  assert.ok(extWs3, 'Missing WS3 line 668 anchor');

  assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
  assert.equal(doc.authoringOwnership, 'Antigravity Anti 2 Supporting Knowledge');
  assert.equal(doc.candidateCount, 4);
  assert.equal(doc.distinctCellCount, 4);
  assert.deepEqual(doc.candidates.map((c) => c.unitId), [
    'P2:dia_khong:tai_bach:1',
    'P2:dia_kiep:tai_bach:1',
    'P2:dia_khong:phuc_duc:1',
    'P2:dia_kiep:phuc_duc:1',
  ]);

  for (const cand of doc.candidates) {
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.fileLfSha256, j3Sha);
    assert.equal(cand.sourceProvenance.line, 566);
    assert.equal(cand.sourceProvenance.clause, j3Lines[565]);
    assert.equal(cand.sourceProvenance.coupletContext.headingText, j3Lines[563]);
    assert.equal(cand.sourceProvenance.coupletContext.priorCoupletText, j3Lines[564]);
    assert.equal(cand.sourceProvenance.coupletContext.headingLfSha256, sha256Lf(j3Lines[563]));
    assert.equal(cand.sourceProvenance.coupletContext.priorCoupletLfSha256, sha256Lf(j3Lines[564]));
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.collationId, 'dj3-opencc-mirror-of-ws3');
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.committedFileLfSha256, j3Sha);
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.externalRelativePath, extWs3.relativePath);
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.revId, extWs3.revId);
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.line, 668);
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.spanSha256, extWs3.spanSha256);
    assert.equal(typeof cand.sourceProvenance.ws3CollationAnchor.truncationNote, 'string');
    assert.equal(cand.sourceProvenance.ws3CollationAnchor.truncationNote.length > 0, true);
    assert.deepEqual(cand.anchors.cohostReachableBranches, [6, 12]);
    assert.deepEqual(cand.conditionsAndExceptions.extraRegistrationBlockers, cand.releaseEligibility.extraBlockerIds);

    assert.equal(validEditorial(cand.editorial), true);
    const allTexts = [...cand.editorial.paragraphs, ...Object.entries(cand.editorial).filter(([k]) => k !== 'paragraphs').map(([, v]) => v)];
    for (const t of allTexts) {
      assert.equal(HAN_RE.test(t), false);
      assert.equal(INTERNAL_CODE_RE.test(t), false);
      assert.deepEqual(personalPredictionHits(t), []);
    }
    assert.equal(rightsWordingIn({ publicContent: { ...cand.editorial, palace: cand.palace } }), false);
    assert.equal(cand.fieldSha256Map.paragraphs, sha256Lf(cand.editorial.paragraphs.join('\n')));

    const { releaseEligibility, ...core } = cand;
    assert.equal(releaseEligibility.candidateDigestSha256, digestOf(core));
  }
});

test('Batch P3 evaluates fail-closed live, preserves GR-01 Thiên Không control isolation, and passes preflightSupportingBatches', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const allSup = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  const empty = new Set();
  let totalWitnesses = 0;

  for (const cand of doc.candidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const exactReq = new Set(p2Unit.requiredDecisions);
    for (const [k, w] of Object.entries(cand.witnesses.engineCastControls)) {
      totalWitnesses += 1;
      const { chart } = normalizedChartCastOf(w.input);
      assert.equal(evaluateSupportingPendingUnit({ p2Unit, chart, active: empty }).status, 'UNRESOLVED');
      const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReq });
      const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: allSup });
      assert.equal(exactRes.status, cand.witnesses.expectedStatusesUnderRequiredDecisions[k], `${cand.unitId}.${k} failed exact requiredDecisions closure`);
      assert.equal(simRes.status, cand.witnesses.expectedStatusesUnderRequiredDecisions[k]);
      if (k === 'thienKhongOnlyControl') {
        assert.equal(w.palaceStars.includes('thien_khong'), true);
        assert.equal(w.palaceStars.includes('dia_khong'), false);
        assert.equal(w.palaceStars.includes('dia_kiep'), false);
        assert.equal(exactRes.status, 'NO_MATCH');
        assert.equal(simRes.status, 'NO_MATCH');
      }
      if (k === 'soloWithoutPartner') {
        assert.deepEqual(exactRes.reasons, ['COHOST_PAIR_INCOMPLETE']);
        assert.deepEqual(simRes.reasons, ['COHOST_PAIR_INCOMPLETE']);
      }
    }
  }
  assert.equal(totalWitnesses, 16);

  const pf = preflightSupportingBatches({ repoRoot: ROOT, inputs: [BATCH_REL] });
  assert.equal(pf.preflightValid, true, JSON.stringify(pf.errors));
  assert.equal(pf.validationOk, true);
  assert.equal(pf.hasConflicts, false);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.conflicts.length, 0);
  assert.equal(pf.summary.candidateCount, 4);
  assert.equal(pf.summary.distinctCellCount, 4);
});
