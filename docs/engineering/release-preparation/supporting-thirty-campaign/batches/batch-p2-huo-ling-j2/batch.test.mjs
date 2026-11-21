import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../../../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { digestOf, rightsWordingIn, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../../../scripts/check-doc-links.mjs';
import { FORBIDDEN_BRIGHTNESS_5, preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../../..');
const BATCH_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json';
const README_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/README.md';
const BUILD_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/build.mjs';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
const COLLATIONS_REL = 'docs/engineering/classical-source-research/historical-editions-witness-v1/primary-passage-collations.json';

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

function collectOps(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') out.push(node.op);
  if (Array.isArray(node.items)) node.items.forEach((c) => collectOps(c, out));
  return out;
}

test('Batch P2 artifacts are LF-only, link-valid, and match build.mjs --check deterministically', () => {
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

test('Batch P2 enforces FORBIDDEN_BRIGHTNESS_5, provenance, INERT governance, editorial hygiene, blocker parity, and digests', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const j2Text = fs.readFileSync(path.join(ROOT, J2_REL), 'utf8').replaceAll('\r\n', '\n');
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');
  const collations = JSON.parse(fs.readFileSync(path.join(ROOT, COLLATIONS_REL), 'utf8'));
  const w1PhuTheFolio = collations.juan4PalaceDefectAndLexicalCollations.find((c) => c.collationId === 'w1-j4-phu_the-thien_ma');
  assert.ok(w1PhuTheFolio, 'Missing w1-j4-phu_the-thien_ma collation entry');

  assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
  assert.equal(doc.authoringOwnership, 'Antigravity Anti 2 Supporting Knowledge');
  assert.equal(doc.candidateCount, 2);
  assert.equal(doc.distinctCellCount, 2);
  assert.deepEqual(doc.candidates.map((c) => c.unitId), ['P2:hoa_tinh:phu_the:1', 'P2:linh_tinh:phu_the:1']);

  for (const cand of doc.candidates) {
    assert.equal(FORBIDDEN_BRIGHTNESS_5.includes(cand.starId), true);
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.fileLfSha256, j2Sha);
    assert.equal(cand.sourceProvenance.line, 597);
    assert.equal(cand.sourceProvenance.clause, j2Lines[596]);
    assert.equal(cand.sourceProvenance.w1WitnessNote, undefined);
    assert.deepEqual(cand.sourceProvenance.w1FolioReference, {
      relativePath: w1PhuTheFolio.w1ImageAnchor.relativePath,
      imageSha256: w1PhuTheFolio.w1ImageAnchor.sha256,
      folioLocator: 'Vol. 2 卷之四 妻妾 left half-leaf (same folio as w1-j4-phu_the-thien_ma)',
      collationCrossRefId: 'w1-j4-phu_the-thien_ma',
      folioLevelReferenceOnly: true,
      exactClauseCollationVerified: false,
    });
    assert.deepEqual(cand.anchors.cohostReachableBranchesVnTamHopDefault, [1, 3, 7, 9]);
    assert.deepEqual(cand.anchors.cohostUnreachableBirthYearTriadsVnTamHopDefault, ['ti_dau_suu', 'hoi_mao_mui']);

    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    assert.equal(p2Unit.requiredDecisions.includes(DK.SUP_BR), false, `${cand.unitId} must never declare SUP-BR`);
    assert.equal(collectOps(p2Unit.predicate).includes('brightness'), false, `${cand.unitId} must never invoke brightness op`);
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

test('Batch P2 fails closed under live authority, matches simulated cohost/solo/absent controls, and passes preflightSupportingBatches', () => {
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
      if (k === 'soloWithoutPartner') {
        assert.deepEqual(exactRes.reasons, ['COHOST_PAIR_INCOMPLETE']);
        assert.deepEqual(simRes.reasons, ['COHOST_PAIR_INCOMPLETE']);
      }
    }
  }
  assert.equal(totalWitnesses, 6);

  const pf = preflightSupportingBatches({ repoRoot: ROOT, inputs: [BATCH_REL] });
  assert.equal(pf.preflightValid, true, JSON.stringify(pf.errors));
  assert.equal(pf.validationOk, true);
  assert.equal(pf.hasConflicts, false);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.conflicts.length, 0);
  assert.equal(pf.summary.candidateCount, 2);
  assert.equal(pf.summary.distinctCellCount, 2);
});
