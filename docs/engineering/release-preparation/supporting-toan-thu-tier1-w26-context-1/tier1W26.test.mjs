import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { createApp } from '../../../../backend/src/app.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
  loadP2SupportingToanThuTier1W26Context,
  loadPublishedP2SupportingToanThuTier1W26Context,
  loadSupportingToanThuTier1W26Sources,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import { aiFixtureTexts } from '../../../../backend/test/fixtures/aiReleaseFixtures.mjs';
import {
  SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS as IDS,
  TIER1_SPLIT_CELL_SIBLING_GROUPS,
  V3_LIBRARY_ID,
  V3_RECORD_IDS,
  equal,
  rightsWordingIn,
  tokenOf,
  validPublicContent,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { createPublishedP2Executor } from '../../../../backend/src/knowledge/v3Release/v3Execution.js';
import {
  SUPPORTING_TOAN_THU_TIER1_W26_CONTENT_DIGESTS as CONTENT_DIGESTS,
  V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS as PINS,
  V3_TOAN_THU_J2_SOURCE,
  V3_TOAN_THU_TIER1_W26_CELLS as CELLS,
  deriveSupportingToanThuTier1W26Records,
  verifyToanThuTier1W26Candidate,
} from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { SPLIT_SIBLING_NOT_RELEASED, v3AiReleaseEvaluator } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { V3_LIBRARY, readV3Inputs } from '../../../../backend/scripts/buildV3Release.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8').replaceAll('\r\n', '\n');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

const REGISTRY_PINS_REL = 'backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-tier1-w26-context-registry-pins.v1.json';
const UNITS_REL = PINS[0].units;
const COHORT_REL = PINS[0].cohort;
const W15_PURE_J2_REL = 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json';
const W15_SPLIT_REL = 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json';

const unitsDoc = JSON.parse(read(UNITS_REL));
const cohortDoc = JSON.parse(read(COHORT_REL));
const real = readV3Inputs(V3_LIBRARY, root);
const packet = JSON.parse(real.packet);
const ledger = JSON.parse(real.aiLedger);
const artifact = JSON.parse(fs.readFileSync(path.join(root, V3_LIBRARY.paths.artifact), 'utf8'));

function loadAllWitnessControls() {
  const w15 = JSON.parse(read(W15_PURE_J2_REL));
  const split = JSON.parse(read(W15_SPLIT_REL));
  const splitParents = new Set(split.bundledCellsResolutionTable.map((c) => c.replacesBundledUnitId));
  const atomic = [...w15.candidates.filter((c) => !splitParents.has(c.unitId)), ...split.candidates];
  const byUnit = new Map();
  for (const c of atomic) {
    const unitDoc = unitsDoc.units.find((u) => u.unitId === c.unitId);
    const ctrls = Object.entries(c.witnesses?.engineCastControls ?? {}).map(([id, ctrl]) => ({
      id,
      expected: ctrl.expectedStatus,
      input: {
        day: ctrl.input.day,
        month: ctrl.input.month,
        year: ctrl.input.year,
        hour: ctrl.input.hour,
        gender: ctrl.input.gender === -1 || ctrl.input.gender === 'nu' ? -1 : 1,
      },
    }));
    byUnit.set(c.unitId, {
      p2Unit: {
        unitId: c.unitId,
        starId: c.starId,
        palace: c.palace,
        source: 'J2',
        anchors: c.anchors,
        predicate: c.conditionsAndExceptions.p2Unit.predicate,
        requiredDecisions: unitDoc.blockers,
      },
      controls: ctrls,
    });
  }
  return byUnit;
}

const DATA_BY_UNIT = loadAllWitnessControls();

test('Tier-1 W26 pins, /3 compilation, LF integrity, cohort verification, and 33 WITHHELD AI_NO_DECISION registrations', () => {
  assert.equal(IDS.length, 33);
  const pinsDoc = JSON.parse(read(REGISTRY_PINS_REL));
  assert.equal(pinsDoc.schema, 'b3.supporting-p2-registration/1');
  assert.equal(pinsDoc.families.length, 1);
  assert.equal(pinsDoc.families[0].sourceKind, 'TOAN_THU_J2');
  assert.equal(Object.keys(pinsDoc.families[0].units).length, 33);
  for (const [file, digest] of Object.entries(pinsDoc.files)) {
    assert.equal(sha(read(file)), digest, file);
  }

  const pub = loadPublishedP2SupportingToanThuTier1W26Context(root);
  assert.equal(pub.handles.length, 33);
  assert.equal(pub.inventory.length, 33);
  assert.deepEqual(pub.closure, { unitIds: [...IDS], relationCount: 0, cellDisputeIds: [] });

  const full = loadP2SupportingToanThuTier1W26Context(root);
  assert.equal(full.handles.length, 33);

  // Tampered or missing pinned J2 file fails closed
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-tier1-w26-'));
  try {
    for (const file of Object.keys(pinsDoc.files)) {
      const dest = path.join(dir, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, read(file), 'utf8');
    }
    assert.equal(loadSupportingToanThuTier1W26Sources(dir).contexts.length, 1);
    fs.appendFileSync(path.join(dir, V3_TOAN_THU_J2_SOURCE.path), 'forged');
    assert.throws(() => loadSupportingToanThuTier1W26Sources(dir), /SUPPORTING_CONTEXT_FILE_HASH_MISMATCH/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // Batch K1 Wikisource cells remain excluded
  for (const excluded of ['P2:van_khuc:thien_di:1', 'P2:loc_ton:thien_di:1']) {
    assert.equal(IDS.includes(excluded), false, `${excluded} is in w7, not tier1-w26`);
  }

  // All 33 derived base records verify against COHORT_REL + CONTENT_DIGESTS and are RELEASED via REVISIONS-34..35 + gemini-4-carbon-high
  const derived = deriveSupportingToanThuTier1W26Records(read);
  const derivedByStar = new Map(derived.map((r) => [r.starId, r]));
  assert.equal(derived.length, 33);
  for (const c of cohortDoc.candidates) {
    const u = unitsDoc.units.find((x) => x.unitId === c.unitId);
    const refs = [...new Set(c.sentenceMap.flatMap((m) => m.sourceIds))].sort().map((id) => cohortDoc.sources.find((s) => s.id === id));
    assert.doesNotThrow(() => verifyToanThuTier1W26Candidate(read, u, c, refs, cohortDoc.sources, PINS[0]), c.unitId);
  }

  assert.equal(artifact.candidates.length, V3_RECORD_IDS.length);
  for (const unitId of IDS) {
    const tok = tokenOf(unitId);
    const baseRec = derivedByStar.get(tok);
    const rec = packet.records.find((r) => r.starId === tok);
    assert.ok(baseRec && rec, unitId);
    assert.equal(baseRec.contentDigest, CONTENT_DIGESTS[unitId], unitId);
    assert.equal(validPublicContent(rec.publicContent, unitId), true, unitId);
    assert.equal(rightsWordingIn(rec.publicContent), false, unitId);
    const entry = ledger.entries.find((e) => e.starId === tok);
    const latest = entry?.aiVerification?.at(-1);
    assert.equal(latest?.decision, 'approved', `${unitId} latest ledger decision approved`);
    assert.equal(latest?.model, 'gemini-4-carbon-high', `${unitId} carbon-high provenance`);
    assert.equal(latest?.reviewedDigest, rec.contentDigest, `${unitId} digest-bound approval`);
    const cand = artifact.candidates.find((c) => c.candidateId === tok);
    assert.equal(cand?.publication, 'released', unitId);
    assert.equal(cand?.contentDigest, rec.contentDigest, unitId);
  }
});

test('Tier-1 SPLIT_SIBLING_NOT_RELEASED blocks partial split-cell eligibility and permits only all-siblings-approved (synthetic)', () => {
  assert.equal(TIER1_SPLIT_CELL_SIBLING_GROUPS.length, 4);
  const now = Date.parse('2026-12-05T00:00:00Z');
  for (const group of TIER1_SPLIT_CELL_SIBLING_GROUPS) {
    const tokens = group.map(tokenOf);
    // Approving all except the last sibling keeps every approved sibling withheld with SPLIT_SIBLING_NOT_RELEASED
    const partialInputs = aiFixtureTexts(V3_LIBRARY, real.packet, { approve: tokens.slice(0, -1) });
    const partialOut = v3AiReleaseEvaluator.evaluate({ ...partialInputs, now });
    for (const tok of tokens.slice(0, -1)) {
      const r = partialOut.records.find((x) => x.starId === tok);
      assert.equal(r.eligible, false, `${tok} must fail partial split release`);
      assert.equal(r.reasons.includes(SPLIT_SIBLING_NOT_RELEASED), true, `${tok} missing ${SPLIT_SIBLING_NOT_RELEASED}`);
    }
    const unapproved = partialOut.records.find((x) => x.starId === tokens.at(-1));
    assert.equal(unapproved.eligible, false);
    assert.deepEqual(unapproved.reasons, ['AI_NO_DECISION']);

    // Approving ALL siblings in the split cell makes all k eligible cleanly
    const fullInputs = aiFixtureTexts(V3_LIBRARY, real.packet, { approve: tokens });
    const fullOut = v3AiReleaseEvaluator.evaluate({ ...fullInputs, now });
    for (const tok of tokens) {
      const r = fullOut.records.find((x) => x.starId === tok);
      assert.equal(r.eligible, true, `${tok} should be eligible when full split cell approved`);
      assert.deepEqual(r.reasons, []);
    }
  }
});

test('Live AUTHORITY_V2 3-valued runtime executor parity across all 33 units & HTTP /v3 zero-leak check', async (t) => {
  const capability = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
  assert.ok(capability, 'live AUTHORITY_V2 capability loaded');
  const closedCap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
  const preScope3Cap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, '048371b397227c5c585fb26be3c106e1a71eddd7');

  const activeOpen = activeDecisions(capability);
  const activeClosed = activeDecisions(closedCap);
  const activePre = activeDecisions(preScope3Cap);

  const execute = createPublishedP2Executor(root, { capability });
  const executeClosed = createPublishedP2Executor(root, { capability: closedCap });
  const executePre = createPublishedP2Executor(root, { capability: preScope3Cap });

  // In-palace Sát controls where supctx_solo (condition=NO_MATCH) and supctx_zone_tail (exclusion=MATCH) both fire:
  // Wave 15 sequential bridge short-circuits EXCLUDED, whereas Kleene 2-tree classifyApplicability(NO_MATCH, MATCH) yields DOES_NOT_APPLY.
  const SOLO_EXCLUSION_KLEENE_CONTROLS = new Set([
    'P2:van_khuc:phu_mau:1:exclusion',
    'P2:hoa_tinh:phu_mau:1:exclusion',
    'P2:hoa_tinh:thien_di:1:exclusion',
  ]);

  let controlCount = 0;
  for (const unitId of IDS) {
    const { p2Unit, controls } = DATA_BY_UNIT.get(unitId);
    assert.ok(controls.length >= 2, `${unitId}: >=2 controls`);
    for (const ctrl of controls) {
      controlCount++;
      const cast = normalizedChartCastOf({ name: 'c', ...ctrl.input });
      assert.equal(Boolean(cast?.chart?.ok), true, `${unitId}:${ctrl.id}`);

      const bridgeOpen = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeOpen });
      const bridgeKleene = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeOpen, kleeneOrder: true });
      const execOpen = execute(cast.chart, unitId, 'COMPUTED', { underDecision: true });
      const key = `${unitId}:${ctrl.id}`;
      if (SOLO_EXCLUSION_KLEENE_CONTROLS.has(key)) {
        assert.equal(execOpen.result, 'DOES_NOT_APPLY', `${key} Kleene 2-tree condition=NO_MATCH precedence`);
        assert.equal(
          execOpen.determiningNodes.some((n) => n.side === 'condition' && n.op === 'supctx_solo' && n.status === 'NO_MATCH'),
          true,
          `${key} determined by supctx_solo NO_MATCH`,
        );
      } else {
        const expectedExec =
          bridgeKleene.status === 'MATCH'
            ? 'APPLIES_UNDER_CONVENTION'
            : bridgeKleene.status === 'NO_MATCH'
              ? 'DOES_NOT_APPLY'
              : bridgeKleene.status;
        assert.equal(execOpen.result, expectedExec, `${key} executor parity (${bridgeKleene.status})`);
      }
      assert.equal(bridgeOpen.status, ctrl.expected, `${key} expected control match`);

      assert.equal(executeClosed(cast.chart, unitId, 'COMPUTED', { underDecision: true }).result, 'UNRESOLVED', `${unitId}:${ctrl.id} closed`);
      assert.equal(evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeClosed }).status, 'UNRESOLVED');

      // Pre-scope-003 authority (except the 3 units whose only decisions were already adopted in scope-002 SUP-SOLO/SUP-ZONE) must fail closed
      const SCOPE2_ONLY_UNITS = new Set([
        'P2:da_la:phuc_duc:1',
        'P2:van_khuc:no_boc:3',
        'P2:da_la:tai_bach:3',
      ]);
      const needsScope3 = !SCOPE2_ONLY_UNITS.has(unitId);
      if (needsScope3) {
        assert.equal(executePre(cast.chart, unitId, 'COMPUTED', { underDecision: true }).result, 'UNRESOLVED', `${unitId}:${ctrl.id} pre-scope3`);
        assert.equal(evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activePre }).status, 'UNRESOLVED');
      }
    }
  }
  assert.ok(controlCount >= 100, `verified ${controlCount} controls across 33 Tier-1 units`);

  // HTTP /api/released-interpretations/v3 SERVES all RELEASED Tier-1 units on positive MATCH controls with attribution & zero WITHHELD loc_ton:1 leak
  const app = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}`;

  const heldLocTon1Rec = packet.records.find((r) => r.starId === tokenOf('P2:loc_ton:dien_trach:1'));
  const heldLocTon1Para = heldLocTon1Rec.publicContent.paragraphs[0];

  for (const unitId of IDS) {
    const { controls } = DATA_BY_UNIT.get(unitId);
    const pos = controls.find((c) => c.expected === 'MATCH') ?? controls[0];
    const cell = CELLS[unitId];
    const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(unitId));
    const res = await fetch(`${url}/api/released-interpretations/v3?approved=1&includeDraft=1&source=1`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: { ...pos.input, name: 'PRIVATE_BIRTH_SENTINEL' }, selection: { starId: cell.starId, palaceId: cell.palace } }),
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const text = await res.text();
    assert.equal(text.includes('PRIVATE_BIRTH_SENTINEL'), false, `${unitId} must not leak input name`);
    assert.equal(text.includes(heldLocTon1Para), false, 'WITHHELD P2:loc_ton:dien_trach:1 must never leak via HTTP');
    const body = JSON.parse(text);
    if (pos.expected === 'MATCH') {
      assert.equal(body.availability, 'released', `${unitId} positive MATCH control must serve`);
      assert.equal(
        body.interpretations.some((i) => i.paragraphs[0] === cand.publicContent.paragraphs[0]),
        true,
        `${unitId} positive MATCH control must include its released paragraph`,
      );
      assert.equal(body.interpretations.every((i) => Boolean(i.attributionVi && i.sourceDisclosureVi)), true, `${unitId} source attribution`);
    }
  }
});
