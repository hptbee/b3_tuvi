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
import { j2_604NoticeProblem, sectionNoticeProblem } from '../../../../../../backend/src/knowledge/v3Release/sectionScopeNotices.js';
import { digestOf, rightsWordingIn, tokenOf, validEditorial } from '../../../../../../backend/src/knowledge/v3Release/v3Content.js';
import { normalizedChartCastOf } from '../../../../../../backend/src/routes/contextualRoutes.js';
import { checkMarkdownFile } from '../../../../../../scripts/check-doc-links.mjs';
import { preflightSupportingBatches } from '../../../../../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../../..');
const BATCH_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json';
const README_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/README.md';
const BUILD_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/build.mjs';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const CERTAINTY_RE = /\b(?:chắc chắn|nhất định|sẽ)\b/iu;
const REACHABLE_SET = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

test('Batch P4 artifacts are LF-only, link-valid, and match build.mjs --check deterministically', () => {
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

test('Batch P4 enforces J2:575..846 provenance, OD-H5 notices, closed requiredDecisions, aggregate blocker parity, INERT governance, and editorial hygiene', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const j2Text = fs.readFileSync(path.join(ROOT, J2_REL), 'utf8').replaceAll('\r\n', '\n');
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');

  assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
  assert.equal(doc.authoringOwnership, 'Antigravity Anti 2 Supporting Knowledge');
  assert.equal(doc.candidateCount, 11);
  assert.equal(doc.distinctCellCount, 11);
  assert.deepEqual(doc.requiredContracts, ['MDC-D7/1', 'MDC-SUPCTX/1', 'MDC-SUPSET/1']);

  const expectedReqUnion = [...new Set(doc.candidates.flatMap((c) => c.conditionsAndExceptions.p2Unit.requiredDecisions))].sort();
  const expectedExtUnion = [...new Set(doc.candidates.flatMap((c) => c.releaseEligibility.extraBlockerIds))].sort();
  assert.deepEqual(doc.requiredDecisionKeys, expectedReqUnion);
  assert.deepEqual(doc.requiredExtendedBlockers, expectedExtUnion);

  const expectedXiongPalaces = new Set([
    'huynh_de',
    'tu_tuc',
    'tai_bach',
    'tat_ach',
    'thien_di',
    'no_boc',
    'quan_loc',
    'dien_trach',
    'phu_mau',
  ]);

  for (const cand of doc.candidates) {
    assert.equal(cand.starId, 'dau_quan');
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.fileLfSha256, j2Sha);
    assert.equal(cand.sourceProvenance.clause, j2Lines[cand.sourceProvenance.line - 1]);
    assert.equal(cand.sourceProvenance.lfSpanSha256, sha256Lf(j2Lines[cand.sourceProvenance.line - 1]));

    const expectedClass = cand.palace === 'quan_loc' ? 'SOURCE_READY' : 'BLOCKED_WITH_EVIDENCE';
    assert.equal(cand.releaseEligibility.censusClassification, expectedClass);

    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    assert.equal(p2Unit.requiredDecisions.every((k) => REACHABLE_SET.has(k)), true, `${cand.unitId} has invalid decision key`);
    assert.equal(p2Unit.requiredDecisions.some((k) => k.startsWith('MDC-D7')), false, `${cand.unitId} must not declare MDC-D7 in requiredDecisions`);
    if (p2Unit.requiredDecisions.includes('MDC-SUPSET/1#SUP-SHA')) {
      assert.equal(p2Unit.requiredDecisions.includes('MDC-SUPSET/1#SUP-SISHA'), true, `${cand.unitId} SUP-SHA must declare SUP-SISHA`);
    }
    assert.deepEqual(cand.conditionsAndExceptions.extraRegistrationBlockers, cand.releaseEligibility.extraBlockerIds);
    assert.deepEqual(cand.releaseEligibility.extraRegistrationBlockers, cand.releaseEligibility.extraBlockerIds);
    assert.equal(cand.conditionsAndExceptions.extraRegistrationBlockers.includes('MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL'), true);
    assert.equal(cand.conditionsAndExceptions.extraRegistrationBlockers.includes('OD-SUP-VERB-HAO-01'), true);
    assert.equal(
      cand.conditionsAndExceptions.extraRegistrationBlockers.includes('OD-SUP-XIONG-EX-01'),
      expectedXiongPalaces.has(cand.palace),
      `${cand.unitId} OD-SUP-XIONG-EX-01 parity mismatch`,
    );

    if (cand.palace === 'huynh_de') {
      assert.equal(cand.editorial.paragraphs[1].includes('vốn có hình khắc chịu hình thương'), true);
      assert.equal(cand.editorial.paragraphs[1].includes('dù không thấy hình khắc thì sách luận chủ anh chị em tranh đấu'), true);
      assert.equal(cand.editorial.paragraphs[1].includes('không rơi vào trường hợp miễn hình khắc'), false);
      assert.equal(cand.clausePolarity.adverseClausesVi[0].includes('vốn có hình khắc chịu hình thương'), true);
    } else if (cand.palace === 'tai_bach') {
      assert.equal(cand.editorial.detailVi.includes('Địa Không, Địa Kiếp an theo giờ sinh'), true);
      assert.equal(cand.editorial.detailVi.includes('Thiên Không an theo năm sinh'), true);
    } else if (cand.palace === 'no_boc') {
      assert.equal(cand.editorial.detailVi.includes('chưa có đối chiếu bản khắc cổ'), true);
    }

    assert.equal(validEditorial(cand.editorial), true);
    const allTexts = [...cand.editorial.paragraphs, ...Object.entries(cand.editorial).filter(([k]) => k !== 'paragraphs').map(([, v]) => v)];
    for (const [idx, t] of allTexts.entries()) {
      assert.equal(HAN_RE.test(t), false, `Han leaked on ${cand.unitId}`);
      assert.equal(INTERNAL_CODE_RE.test(t), false, `Internal code leaked on ${cand.unitId}`);
      assert.deepEqual(personalPredictionHits(t), [], `Personal prediction hit on ${cand.unitId}: ${t}`);
      if (idx < cand.editorial.paragraphs.length) {
        assert.equal(CERTAINTY_RE.test(t), false, `Certainty marker leaked in paragraph on ${cand.unitId}: ${t}`);
      }
    }
    assert.equal(rightsWordingIn({ publicContent: { ...cand.editorial, palace: cand.palace } }), false);
    assert.equal(cand.fieldSha256Map.paragraphs, sha256Lf(cand.editorial.paragraphs.join('\n')));

    if (cand.palace === 'tu_tuc') {
      assert.equal(sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi: cand.editorial.relationNoticeVi }), null);
      assert.equal(j2_604NoticeProblem({ starId: cand.unitId, contentDigest: 'candidate', publicContent: { palace: 'tu_tuc', relationNoticeVi: cand.editorial.relationNoticeVi } }), null);
    } else if (cand.palace === 'phu_mau') {
      assert.equal(sectionNoticeProblem({ palace: 'phu_mau', relationNoticeVi: cand.editorial.relationNoticeVi }), null);
    }

    const { releaseEligibility, ...core } = cand;
    assert.equal(releaseEligibility.candidateDigestSha256, digestOf(core));
  }
});

test('Batch P4 evaluates fail-closed under empty, exact requiredDecisions, and all-supporting authority, and passes preflightSupportingBatches', () => {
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
      if (k === 'unresolvedNatalHostPresent') {
        assert.deepEqual(exactRes.reasons, ['MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL']);
        assert.deepEqual(simRes.reasons, ['MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL']);
      }
    }
  }
  assert.equal(totalWitnesses, 22);

  const pf = preflightSupportingBatches({ repoRoot: ROOT, inputs: [BATCH_REL] });
  assert.equal(pf.preflightValid, true, JSON.stringify(pf.errors));
  assert.equal(pf.validationOk, true);
  assert.equal(pf.hasConflicts, false);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.conflicts.length, 0);
  assert.equal(pf.summary.candidateCount, 11);
  assert.equal(pf.summary.distinctCellCount, 11);
});
