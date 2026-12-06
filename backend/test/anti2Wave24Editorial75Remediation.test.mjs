import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  AUDIT_MD_PATH,
  HANDOFF_MD_PATH,
  PACKAGE_JSON_PATH,
  README_PATH,
  buildStagedCandidateRecord,
  evalPredicateAst,
  mainTrineDisclosureOf,
  pr968TrineDisclosureOf,
  readHistoricalWave24Inputs,
  trineFindingsWith,
  verifyWave24Editorial75Remediation,
} from '../../docs/engineering/release-preparation/editorial-wave24-75-baseline-remediation/verify.mjs';
import { readV3Inputs, V3_LIBRARY } from '../scripts/buildV3Release.mjs';
import { EDITORIAL_FIELDS, digestOf, exact } from '../src/knowledge/v3Release/v3Content.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { adaptChartFacts } from '../src/knowledge/conditional/chartFacts.js';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 24 (A01-A10) — 75-Unit Baseline Trine & Opposite-Palace Remediation', () => {
  it('passes deterministic LF, link, path-hygiene, SHA-256, v3Content, Rule G, simulation, and 64 evalPredicateAst witness checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave24Editorial75Remediation();
    assert.equal(res.ok, true);
    assert.equal(res.totalBaselineUnits, 75);
    assert.equal(res.trineOnlyCount, 65);
    assert.equal(res.a07DualDisclosureCount, 10);
    assert.deepEqual(res.cohortCounts, {
      COHORT_A1: 15,
      COHORT_A2: 15,
      COHORT_A3: 15,
      COHORT_A4: 15,
      COHORT_A5: 15,
    });
    assert.equal(res.wave23OverlapCount, 0);
    assert.equal(res.simulatedBaselineRemainingMain, 0);
    assert.equal(res.simulatedBaselineRemainingPr968, 0);
    assert.equal(res.evalPredicateAstWitnessUnits, 16);
    assert.equal(res.evalPredicateAstScenarios, 64);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION locks, non-conflicting reservation, and 0 baseline offenders on isolated simulation', () => {
    const doc = JSON.parse(fs.readFileSync(PACKAGE_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const auditMd = fs.readFileSync(AUDIT_MD_PATH, 'utf8');
    const handoffMd = fs.readFileSync(HANDOFF_MD_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.editorialRelease, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.publicExposure, false);
    assert.equal(doc.promotedToCatalog, false);
    assert.equal(doc.runtimeActivated, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.expertVerified, false);
    assert.equal(doc.winnerProfileId, null);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(doc.definiteFutureEventPredictionsAllowed, false);
    assert.equal(doc.scoring, 'NONE');
    assert.equal(doc.netting, false);

    assert.equal(readme.includes(doc.packageSha256), true);
    assert.equal(handoffMd.includes(doc.packageSha256), true);
    assert.equal(auditMd.includes('evalPredicateAst'), true);
    assert.deepEqual(doc.workstreamA10HandoffIndex.revisionReservationPolicy.wave24ReservedRevisionIds, []);
    assert.deepEqual(doc.workstreamA10HandoffIndex.revisionReservationPolicy.wave24ReservedQaFindingIds, []);

    const { inputs } = readHistoricalWave24Inputs();
    const packet = JSON.parse(inputs.packet);
    const byStar = new Map(packet.records.map((r) => [r.starId, r]));

    const preservedAddedUnits = [];
    for (const item of doc.workstreamA02ToA07Cohorts.records) {
      const base = byStar.get(item.starId);
      const priorAdded = base.editorialDefinition.revision?.addedSourceRefs ?? [];
      const citable = new Set([
        ...base.definition.lineage.sourceRefs.map((s) => s.id),
        ...priorAdded.map((s) => s.id),
      ]);
      const sMap = item.stagedCandidate.sentenceMap;
      assert.equal(Array.isArray(sMap) && sMap.length === EDITORIAL_FIELDS.length, true, `${item.unitId} sentenceMap length`);
      assert.equal(new Set(sMap.map((m) => m.field)).size, EDITORIAL_FIELDS.length, `${item.unitId} sentenceMap unique fields`);
      for (const m of sMap) {
        assert.equal(exact(m, ['field', 'sha256', 'sourceIds']), true, `${item.unitId} sentenceMap keys`);
        assert.equal(EDITORIAL_FIELDS.includes(m.field), true, `${item.unitId} sentenceMap field`);
        assert.equal(m.sha256, digestOf(item.stagedCandidate.editorial[m.field]), `${item.unitId} sentenceMap sha`);
        assert.equal(Array.isArray(m.sourceIds) && m.sourceIds.every((id) => citable.has(id)), true, `${item.unitId} citable sourceIds`);
      }

      const cand = buildStagedCandidateRecord(base, item.stagedCandidate);
      assert.equal(cand.contentDigest, item.stagedCandidate.candidateContentSha256, `${item.unitId} contentDigest match`);
      if (priorAdded.length) {
        assert.deepEqual(cand.editorialDefinition.revision.addedSourceRefs, priorAdded);
        preservedAddedUnits.push(item.unitId);
      }

      const vMain = mainTrineDisclosureOf(cand);
      const vPr968 = pr968TrineDisclosureOf(cand);
      assert.ok(vMain && vMain.opposite && vMain.trine, `${item.unitId} must pass main trine disclosure`);
      assert.ok(vPr968 && vPr968.opposite && vPr968.trine, `${item.unitId} must pass PR #968 trine disclosure`);
      assert.deepEqual(trineFindingsWith([cand], [], mainTrineDisclosureOf), { hard: [], offenders: [], newOffenders: [] });
      assert.deepEqual(trineFindingsWith([cand], [], pr968TrineDisclosureOf), { hard: [], offenders: [], newOffenders: [] });
    }
    assert.deepEqual(preservedAddedUnits.sort(), [
      'P2:liem_trinh:tu_tuc:1',
      'P2:thien_luong:tu_tuc:1',
      'P2:thien_phu:tu_tuc:1',
      'P2:vu_khuc:tu_tuc:1',
    ]);

    // Re-verify one dual-disclosure witness directly via evalPredicateAst
    const phaQuanWitness = doc.workstreamA09SimulationAndWitnesses.evalPredicateAstWitnesses.find(
      (w) => w.unitId === 'P2:pha_quan:phu_mau:1',
    );
    assert.ok(phaQuanWitness);
    const pqRec = packet.records.find((r) => r.definition.unitId === 'P2:pha_quan:phu_mau:1');
    const oppCast = castLocalChart(phaQuanWitness.positiveWithOppositeAdverse.input);
    const oppFacts = adaptChartFacts(oppCast);
    assert.equal(evalPredicateAst(pqRec.definition.condition, oppFacts), 'MATCH');
    assert.equal(evalPredicateAst(pqRec.definition.exclusion, oppFacts), 'NO_MATCH');
  });
});
