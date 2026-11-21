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
const BATCH_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json';
const README_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/README.md';
const BUILD_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/build.mjs';
const J2_REL = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';

const HAN_RE = /[\u4e00-\u9fff]/u;
const INTERNAL_CODE_RE = /MDC-(?:SUPCTX|SUPBR|SUPGRP|SUPSET)\/1|COSTAR_RELATION_SCOPE|P2:[a-z0-9_:]+|J[23]:\d+|\bdòng \d+\b/u;
const sha256Lf = (s) => crypto.createHash('sha256').update(String(s).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

function cloneChartWithPalaceBranchAndExtraStars(chart, targetPalace, branchId, extraStarIds = []) {
  const clonedPalaces = chart.palaces.map((p) => {
    if (p.functionId !== targetPalace) return p;
    const seen = new Set(p.stars.map((s) => s.starId));
    const stars = [...p.stars];
    for (const s of extraStarIds) {
      if (!seen.has(s)) {
        seen.add(s);
        stars.push({ starId: s });
      }
    }
    return { ...p, branchId, stars };
  });
  return { ...chart, palaces: clonedPalaces };
}

test('Batch P1 artifacts are LF-only, link-valid, and match build.mjs --check deterministically', () => {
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

test('Batch P1 candidates satisfy exact J2/W1 provenance, INERT governance, editorial hygiene, OD-H5 notices, blocker parity, and digest integrity', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const j2Text = fs.readFileSync(path.join(ROOT, J2_REL), 'utf8').replaceAll('\r\n', '\n');
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');

  assert.equal(doc.schema, 'b3.supporting-wave5-release-batch/1');
  assert.equal(doc.authoringOwnership, 'Antigravity Anti 2 Supporting Knowledge');
  assert.equal(doc.publication, 'WITHHELD');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.interpretationAllowed, false);
  assert.equal(doc.candidateCount, 6);
  assert.equal(doc.distinctCellCount, 6);
  assert.equal(doc.candidates.length, 6);

  const expectedOrder = [
    'P2:kinh_duong:huynh_de:1',
    'P2:da_la:huynh_de:1',
    'P2:kinh_duong:phu_the:1',
    'P2:da_la:phu_the:1',
    'P2:kinh_duong:tu_tuc:1',
    'P2:da_la:tu_tuc:1',
  ];
  assert.deepEqual(doc.candidates.map((c) => c.unitId), expectedOrder);
  assert.deepEqual(doc.requiredDecisionKeys, [...doc.requiredDecisionKeys].sort(), 'batch requiredDecisionKeys must be sorted');
  assert.equal(doc.requiredDecisionKeys.includes('MDC-SUPSET/1#SUP-SHA'), true);
  assert.equal(doc.requiredDecisionKeys.includes('MDC-SUPSET/1#SUP-SISHA'), true, 'SUP-SHA requires SUP-SISHA closure at batch level');

  for (const cand of doc.candidates) {
    assert.equal(cand.candidateToken, tokenOf(cand.unitId));
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registrationStatus, 'NOT_REGISTERED');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');
    assert.equal(cand.releaseEligibility.publication, 'WITHHELD');
    assert.equal(cand.releaseEligibility.registeredInV3Release, false);
    assert.equal(cand.releaseEligibility.interpretationAllowed, false);
    assert.equal(cand.releaseEligibility.readyForAnti1EditorialReviewAfterAdoption, false);

    assert.deepEqual(
      cand.releaseEligibility.extraBlockerIds,
      [...cand.releaseEligibility.extraBlockerIds].sort(),
      `${cand.unitId} extraBlockerIds must be deterministically sorted`,
    );
    assert.deepEqual(
      cand.conditionsAndExceptions.extraRegistrationBlockers,
      cand.releaseEligibility.extraBlockerIds,
      `${cand.unitId} blocker lists must stay synchronized`,
    );
    assert.deepEqual(
      cand.releaseEligibility.extraRegistrationBlockers,
      cand.releaseEligibility.extraBlockerIds,
    );
    if (cand.releaseEligibility.extraBlockerIds.includes('MDC-SUPSET/1#SUP-SHA')) {
      assert.equal(
        cand.releaseEligibility.extraBlockerIds.includes('MDC-SUPSET/1#SUP-SISHA'),
        true,
        `${cand.unitId} SUP-SHA must declare prerequisite MDC-SUPSET/1#SUP-SISHA`,
      );
    }

    assert.equal(cand.sourceProvenance.fileLfSha256, j2Sha);
    const lineText = j2Lines[cand.sourceProvenance.line - 1];
    assert.equal(cand.sourceProvenance.clause, lineText);
    assert.equal(cand.sourceProvenance.lfSpanSha256, sha256Lf(lineText));

    assert.equal(validEditorial(cand.editorial), true, `${cand.unitId} editorial shape invalid`);
    const allTexts = [...cand.editorial.paragraphs, ...Object.entries(cand.editorial).filter(([k]) => k !== 'paragraphs').map(([, v]) => v)];
    for (const t of allTexts) {
      assert.equal(HAN_RE.test(t), false, `Han char leaked in ${cand.unitId}`);
      assert.equal(INTERNAL_CODE_RE.test(t), false, `Internal code leaked in ${cand.unitId}: ${t}`);
      assert.deepEqual(personalPredictionHits(t), [], `Personal prediction hit in ${cand.unitId}: ${t}`);
    }
    assert.equal(rightsWordingIn({ publicContent: { ...cand.editorial, palace: cand.palace } }), false);
    assert.equal(cand.fieldSha256Map.paragraphs, sha256Lf(cand.editorial.paragraphs.join('\n')));

    if (cand.palace === 'tu_tuc') {
      assert.equal(sectionNoticeProblem({ palace: 'tu_tuc', relationNoticeVi: cand.editorial.relationNoticeVi }), null);
      assert.equal(j2_604NoticeProblem({
        starId: cand.unitId,
        contentDigest: 'candidate',
        publicContent: { palace: 'tu_tuc', relationNoticeVi: cand.editorial.relationNoticeVi },
      }), null);
      assert.equal(cand.conditionsAndExceptions.selfExclusionDisclosure.applicable, false);
      assert.equal(cand.conditionsAndExceptions.selfExclusionDisclosure.applicableWhenSupShaEncoded, true);
    }

    const { releaseEligibility, ...coreCandidate } = cand;
    assert.equal(releaseEligibility.candidateDigestSha256, digestOf(coreCandidate));
  }
});

test('Batch P1 enforces impossible chart geometry fail-closed controls across all 6 candidates (including phu_the + thai_am/hoa_tinh)', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const allSup = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);

  for (const cand of doc.candidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const hostPresentCtrl = Object.values(cand.witnesses.engineCastControls).find((w) => w.hostPresent === true);
    assert.ok(hostPresentCtrl, `Missing host-present control for ${cand.unitId}`);
    const baseChart = normalizedChartCastOf(hostPresentCtrl.input).chart;
    const impossibleBranches = cand.starId === 'kinh_duong' ? [3, 6, 9, 12] : [1, 4, 7, 10];
    const expectedReason = cand.starId === 'kinh_duong'
      ? 'IMPOSSIBLE_CHART_GEOMETRY:KINH_DUONG_FOUR_SHENG'
      : 'IMPOSSIBLE_CHART_GEOMETRY:DA_LA_FOUR_ZHENG';

    for (const branchId of impossibleBranches) {
      const impChart = cloneChartWithPalaceBranchAndExtraStars(baseChart, cand.palace, branchId, []);
      const res = evaluateSupportingPendingUnit({ p2Unit, chart: impChart, active: allSup });
      assert.equal(res.status, 'UNRESOLVED', `${cand.unitId} branch ${branchId} must fail closed`);
      assert.equal(res.reasons[0], expectedReason, `${cand.unitId} branch ${branchId} masked reason: ${JSON.stringify(res.reasons)}`);

      if (cand.palace === 'phu_the') {
        const impTailChart = cloneChartWithPalaceBranchAndExtraStars(baseChart, 'phu_the', branchId, ['thai_am', 'hoa_tinh']);
        const tailRes = evaluateSupportingPendingUnit({ p2Unit, chart: impTailChart, active: allSup });
        assert.equal(tailRes.status, 'UNRESOLVED');
        assert.equal(tailRes.reasons[0], expectedReason, `${cand.unitId} tail must never mask impossible branch ${branchId}`);
      }
    }
  }
});

test('Batch P1 evaluates fail-closed under live authority, matches simulated statuses across all 22 witnesses, and passes preflightSupportingBatches', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, BATCH_REL), 'utf8'));
  const allSup = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
  const empty = new Set();
  let totalWitnesses = 0;

  for (const cand of doc.candidates) {
    const p2Unit = cand.conditionsAndExceptions.p2Unit;
    const exactReq = new Set(p2Unit.requiredDecisions);
    const ctrls = cand.witnesses.engineCastControls;
    const expected = cand.witnesses.expectedStatusesUnderRequiredDecisions;
    for (const [k, w] of Object.entries(ctrls)) {
      totalWitnesses += 1;
      const { chart } = normalizedChartCastOf(w.input);
      const liveRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: empty });
      const exactRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: exactReq });
      const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: allSup });
      assert.equal(liveRes.status, 'UNRESOLVED', `${cand.unitId}.${k} must fail closed`);
      assert.equal(exactRes.status, expected[k], `${cand.unitId}.${k} exact requiredDecisions mismatch`);
      assert.equal(simRes.status, expected[k], `${cand.unitId}.${k} simulated mismatch`);
    }
  }
  assert.equal(totalWitnesses, 22);

  const pf = preflightSupportingBatches({ repoRoot: ROOT, inputs: [BATCH_REL] });
  assert.equal(pf.preflightValid, true, JSON.stringify(pf.errors));
  assert.equal(pf.validationOk, true);
  assert.equal(pf.hasConflicts, false);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.publication, 'WITHHELD');
  assert.equal(pf.registeredInV3Release, false);
  assert.equal(pf.interpretationAllowed, false);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.conflicts.length, 0);
  assert.equal(pf.summary.candidateCount, 6);
  assert.equal(pf.summary.distinctCellCount, 6);
});
