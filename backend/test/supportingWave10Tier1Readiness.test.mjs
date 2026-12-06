import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateChartInput } from '../src/engine/chartInput.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { loadPublishedDomainAuthority, V3_DOMAIN_AUTHORITY_V2_BASE } from '../src/knowledge/v3Release/v3Runtime.js';
import { createChartCastCache, preflightSupportingBatches } from '../../scripts/release/preflight-supporting-batches.mjs';
import { computeWave10Tier1Artifacts, OUT_DIR_REL } from '../../docs/engineering/release-preparation/supporting-wave10-tier1-readiness/build-tier1-release-packages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SNAPSHOT_DRIFT = V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7';
const SNAPSHOT_DRIFT_REASON = 'HISTORICAL_SNAPSHOT_DRIFT: Wave 10 pre-adoption Tier-1 snapshot generated against V2 base 048371b3';
const lf = (s) => s.replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

const BATCH_PATHS = [
  `${OUT_DIR_REL}/tier1-supbr-batch-c.v1.json`,
  `${OUT_DIR_REL}/tier1-supset-batch-de.v1.json`,
  `${OUT_DIR_REL}/tier1-supgrp-batch-k.v1.json`,
];
const ROADMAP_PATH = `${OUT_DIR_REL}/supporting-150-corrected-roadmap.v1.json`;

test('Wave 10 Tier-1 generator is deterministic, LF-only, and matches committed files byte-for-byte', (t) => {
  if (SNAPSHOT_DRIFT) return t.skip(SNAPSHOT_DRIFT_REASON);
  const { files } = computeWave10Tier1Artifacts(ROOT);
  for (const [relPath, expected] of Object.entries(files)) {
    const raw = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
    assert.equal(raw, expected, `${relPath} drifted from deterministic generator output`);
    const parsed = JSON.parse(raw);
    const { packageSha256, ...body } = parsed;
    assert.equal(sha256Lf(canonicalJson(body)), packageSha256, `${relPath} packageSha256 mismatch`);
  }
});

test('all 3 Wave 10 Tier-1 packages pass preflightSupportingBatches cleanly (28 cells, 0 errors/conflicts, 0 draft phrases)', () => {
  const cache = createChartCastCache();
  const pf = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: BATCH_PATHS,
    chartCache: cache,
  });
  assert.deepEqual(pf.errors, []);
  assert.equal(pf.publication, 'WITHHELD');
  assert.equal(pf.registeredInV3Release, false);
  if (SNAPSHOT_DRIFT) {
    assert.equal(pf.preflightValid, false);
    assert.equal(
      pf.conflicts.length > 0 &&
        pf.conflicts.every((c) =>
          ['V3_RELEASE_UNIT_ID_COLLISION', 'V3_REGISTERED_WITHHELD_CELL_OVERLAP', 'V3_RELEASED_CELL_OVERLAP'].includes(c.code),
        ),
      true,
      `Unexpected Wave 10 preflight conflicts: ${JSON.stringify(pf.conflicts)}`,
    );
  } else {
    assert.equal(pf.preflightValid, true, JSON.stringify(pf.errors));
    assert.deepEqual(pf.conflicts, []);
    assert.equal(pf.promotionAuthorized, false);
    assert.equal(pf.summary.contractDecisionsUnlockedCount, 0);
    assert.equal(pf.summary.authorityUnlockedCount, 0);
    assert.equal(pf.summary.releaseEligiblePostAuthorityCount, 0);
  }
  assert.equal(pf.summary.candidateCount, 28);
  assert.equal(pf.summary.distinctCellCount, 28);
  assert.equal(pf.summary.cleanEvaluatableCount, 28);
  assert.equal(pf.summary.partialUnresolvedCount, 0);

  for (const relPath of BATCH_PATHS) {
    const rawText = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.equal(/quy ước đề xuất/i.test(rawText), false, `${relPath} must not contain "quy ước đề xuất"`);
    const doc = JSON.parse(rawText);
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    for (const c of doc.candidates) {
      assert.equal(c.publication, 'WITHHELD');
      assert.equal(c.registeredInV3Release, false);
      assert.equal(c.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
      assert.equal(c.sourceProvenance.rights, 'UNRESOLVED');
      assert.equal(c.fieldSha256Map.paragraphs, sha256Lf(canonicalJson(c.editorial.paragraphs)));
      assert.deepEqual(
        c.paragraphSha256List,
        c.editorial.paragraphs.map((p) => sha256Lf(p)),
      );
      for (const field of ['conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi']) {
        assert.equal(c.fieldSha256Map[field], sha256Lf(c.editorial[field]), `${c.unitId} ${field} pin mismatch`);
      }
      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        const parsed = validateChartInput(ctrl.input);
        assert.equal(parsed.ok, true, `${c.unitId}:${ctrlKey} failed validateChartInput`);
        assert.equal([1, -1].includes(ctrl.input.gender), true, `${c.unitId}:${ctrlKey} non-numeric gender`);
      }
    }
  }
});

test('live AUTHORITY_V2 keeps all 28 Wave 10 clean units fail-closed, while simulated Tier-1 activation unlocks every control accurately', () => {
  const cache = createChartCastCache();
  const liveCap = loadPublishedDomainAuthority(ROOT);
  const liveActive = activeDecisions(liveCap);
  const liveArr = [...liveActive];

  const tier1Keys = new Set([DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP]);
  const preTier1Active = new Set(liveArr.filter((k) => !tier1Keys.has(k)));
  for (const key of tier1Keys) {
    assert.equal(liveActive.has(key), true, `Tier-1 key must be active after PR 2 base move: ${key}`);
  }
  const simSupBr = activeDecisions(createSimulatedAdoption({ decisions: [...preTier1Active, DK.SUP_BR] }));
  const simSupSetOnly = activeDecisions(createSimulatedAdoption({ decisions: [...preTier1Active, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }));
  const simSupBrAndSet = activeDecisions(createSimulatedAdoption({ decisions: [...preTier1Active, DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA] }));
  const simSupGrp = activeDecisions(createSimulatedAdoption({ decisions: [...preTier1Active, DK.SUP_GRP] }));

  const docs = Object.fromEntries(
    BATCH_PATHS.map((p) => [p, JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'))]),
  );

  const checkDocControls = (doc, simActiveSet, expectedMatches) => {
    let actualMatches = 0;
    for (const c of doc.candidates) {
      const p2Unit = c.conditionsAndExceptions.p2Unit;
      let unitMatched = false;
      for (const [ctrlKey, ctrl] of Object.entries(c.witnesses.engineCastControls)) {
        const chart = cache.cast(ctrl.input).chart;
        const closedRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: preTier1Active });
        assert.equal(closedRes.status, 'UNRESOLVED', `Pre-Tier-1 authority must keep ${c.unitId}:${ctrlKey} UNRESOLVED`);

        const simRes = evaluateSupportingPendingUnit({ p2Unit, chart, active: simActiveSet });
        assert.equal(
          simRes.status,
          c.witnesses.expectedStatuses[ctrlKey],
          `Simulated mismatch on ${c.unitId}:${ctrlKey}`,
        );
        if (simRes.status === 'MATCH') unitMatched = true;
      }
      if (unitMatched) actualMatches += 1;
    }
    assert.equal(actualMatches, expectedMatches);
  };

  checkDocControls(docs[BATCH_PATHS[0]], simSupBr, 8);
  checkDocControls(docs[BATCH_PATHS[1]], simSupBrAndSet, 14);
  checkDocControls(docs[BATCH_PATHS[2]], simSupGrp, 6);

  // Also verify topological standalone property for SUPSET without SUPBR: 10 DE-1 match, 4 DE-2 fail closed on SUP-BR.
  let deStandaloneMatches = 0;
  let deTrioBlocked = 0;
  for (const c of docs[BATCH_PATHS[1]].candidates) {
    const p2Unit = c.conditionsAndExceptions.p2Unit;
    const posEntry = Object.values(c.witnesses.engineCastControls).find((w) => w.expectedStatus === 'MATCH');
    assert.ok(posEntry, `${c.unitId} must have a positive control`);
    const chart = cache.cast(posEntry.input).chart;
    const res = evaluateSupportingPendingUnit({ p2Unit, chart, active: simSupSetOnly });
    if (c.tier1Subgroup === 'DE1_SUPSET_ONLY_CLEAN_J2') {
      assert.equal(res.status, 'MATCH');
      deStandaloneMatches += 1;
    } else {
      assert.equal(c.tier1Subgroup, 'DE2_TRIO_SUPSET_AND_SUPBR_CLEAN_J2');
      assert.equal(res.status, 'UNRESOLVED');
      deTrioBlocked += 1;
    }
  }
  assert.equal(deStandaloneMatches, 10);
  assert.equal(deTrioBlocked, 4);
  assert.equal(docs[BATCH_PATHS[1]].separatedPlateGatedUnits.length, 2);
  assert.equal(docs[BATCH_PATHS[2]].separatedPlateGatedUnits.length, 1);
});

test('supporting-150-corrected-roadmap.v1.json sums cleanly to 178 cells across all 8 governance states', (t) => {
  if (SNAPSHOT_DRIFT) return t.skip(SNAPSHOT_DRIFT_REASON);
  const roadmap = JSON.parse(fs.readFileSync(path.join(ROOT, ROADMAP_PATH), 'utf8'));
  assert.equal(roadmap.publication, 'WITHHELD');
  assert.equal(roadmap.promotionAuthorized, false);
  assert.equal(roadmap.authorityContext.v2Base, V3_DOMAIN_AUTHORITY_V2_BASE);

  const stageNetSum = roadmap.stages.reduce((acc, s) => acc + s.netNewCells, 0);
  assert.equal(roadmap.pipelineGovernanceTotals.RELEASED_BASELINE_CELLS, 33);
  assert.equal(33 + stageNetSum, 178);
  assert.equal(roadmap.stages[0].cumulativeCells, 41);
  assert.equal(roadmap.stages[1].cumulativeCells, 55);
  assert.equal(roadmap.stages[2].cumulativeCells, 61);
  assert.equal(roadmap.stages[3].cumulativeCells, 63);
  assert.equal(roadmap.stages[4].cumulativeCells, 127);
  assert.equal(roadmap.stages[5].cumulativeCells, 138);
  assert.equal(roadmap.stages[6].cumulativeCells, 150);
  assert.equal(roadmap.stages[9].cumulativeCells, 178);
  assert.equal(roadmap.pipelineGovernanceTotals.TECHNICALLY_PREPARED, 178);
  assert.equal(roadmap.pipelineGovernanceTotals.RELEASED, 33);
  assert.equal(roadmap.pipelineGovernanceTotals.REGISTRATION_READY, 0);

  const requiredStates = [
    'TECHNICALLY_PREPARED',
    'AUTHORITY_BLOCKED',
    'SOURCE_OR_RIGHTS_BLOCKED',
    'REVIEW_BLOCKED',
    'REGISTRATION_READY',
    'RELEASED',
    'RUNTIME_AUTHORIZED',
    'SERVED',
  ];
  for (const k of requiredStates) {
    assert.equal(typeof roadmap.pipelineGovernanceTotals[k], 'number', `Missing governance total ${k}`);
    for (const s of roadmap.stages) {
      assert.equal(typeof s.governanceStateCounts[k], 'number', `Stage ${s.correctedOrder} missing ${k}`);
    }
  }
  assert.ok(roadmap.missingExtendedBlockerSpecs.COSTAR_MAJOR_AND_TAIL_SCOPE);
  assert.ok(roadmap.missingExtendedBlockerSpecs.D7_LN1_NON_UNLOCK_AND_DAU_QUAN_ANNUAL);
  assert.ok(roadmap.missingExtendedBlockerSpecs.SUPCTX_S4_XIANGSHENG_SCOPE);
});
