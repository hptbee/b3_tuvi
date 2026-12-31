// Wave 7.6 WAVE_7_1_SUPCTX_CLEAN_J2 Supporting-Star contextual registration, compilation, 3-valued authority equivalence,
// REVISIONS-31 ledger proof, and real HTTP /api/released-interpretations/v3 serving + fail-closed checks.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import { readV3Inputs, V3_LIBRARY, deriveV3Release } from '../scripts/buildV3Release.mjs';
import {
  deriveSupportingToanThuSupCtxW7Records,
  verifyToanThuSupCtxW7Candidate,
  V3_SUPPORTING_TOAN_THU_SUPCTX_W7_REGISTRATIONS as PINS,
  V3_TOAN_THU_J2_SOURCE,
  V3_TOAN_THU_SUPCTX_W7_CELLS,
  tt3CodeOf,
} from '../src/knowledge/v3Release/v3Inputs.js';
import {
  SUPPORTING_TOAN_THU_SUPCTX_W7_UNIT_IDS as IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS,
  unitIdOf,
  V3_RECORD_IDS,
  tokenOf,
  validPublicContent,
  rightsWordingIn,
} from '../src/knowledge/v3Release/v3Content.js';
import { SECTION_SCOPE_NOTICES } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import {
  createV3ReleaseRuntime,
  defaultV3Release,
  loadPublishedDomainAuthority,
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
  loadP2SupportingToanThuSupCtxW7Context,
  loadSupportingToanThuSupCtxW7Sources,
  loadPublishedP2SupportingToanThuSupCtxW7Context,
} from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { PROVENANCE_NOTE_VI } from '../src/knowledge/stars/starContent.js';
import {
  V3_COMMITTED_RELEASED,
  V3_COMMITTED_RELEASED_DIGESTS,
  V3_COMMITTED_V2_CITED,
} from './fixtures/v3CommittedRelease.mjs';
import {
  HAN,
  INTERNALS,
  SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS,
  assertGenuinelyReleased,
} from './fixtures/supportingContextualRelease.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8').replaceAll('\r\n', '\n');
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');

const raw = readV3Inputs(V3_LIBRARY, root);
assert.equal(raw.revisionProblem, null);
const { artifact, evaluation } = deriveV3Release(raw);
const packet = JSON.parse(raw.packet);
const ledger = JSON.parse(raw.aiLedger);
const derivedRecords = deriveSupportingToanThuSupCtxW7Records(read);
const cohort = JSON.parse(read(PINS[0].cohort));
const unitsDoc = JSON.parse(read(PINS[0].units));

const REGISTRY_PINS_REL = 'backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-supctx-w7-context-registry-pins.v1.json';
const REVISIONS_31_REL = 'docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-31.json';
const ADOPTION_V2_SHA = 'a024d1674c5013f733ef1f7d2d2e190a9f0712d952371485c3ae3c8977447da8';

const NEGATIVE_BRANCH_GENDER_CONTROLS = new Set([
  // Batch manifests stored gender:"nam", which calculateTuVi (tuviRules.mjs:112, !== 1) evaluated on the -1 branch.
  // For HTTP validation (validateChartInput requires 1 or -1), these 4 positive controls use their true -1 numeric gender.
  'P2:huu_bat:tu_tuc:1',
  'P2:loc_ton:thien_di:1',
  'P2:ta_phu:phu_mau:1',
  'P2:loc_ton:dien_trach:2',
]);

function loadBatchControls() {
  const byUnit = new Map();
  const sources = [
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
  ];
  for (const rel of sources) {
    const doc = JSON.parse(read(rel));
    for (const c of doc.candidates ?? []) {
      if (!IDS.includes(c.unitId)) continue;
      const w = c.witnesses ?? {};
      const ctrls = w.engineCastControls ?? w.controls ?? {};
      const expected = w.expectedStatusesUnderRequiredDecisions ?? w.expectedStatuses ?? {};
      const list = [];
      for (const [ctrlId, entry] of Object.entries(ctrls)) {
        const inp = entry.input;
        const gender =
          inp.gender === 'nu' || inp.gender === -1 || (inp.gender === 'nam' && ctrlId === 'positive' && NEGATIVE_BRANCH_GENDER_CONTROLS.has(c.unitId))
            ? -1
            : 1;
        list.push({
          id: ctrlId,
          expected: expected[ctrlId],
          input: {
            day: inp.day,
            month: inp.month,
            year: inp.year,
            hour: inp.hour,
            gender,
          },
        });
      }
      byUnit.set(c.unitId, { controls: list, p2Unit: c.conditionsAndExceptions.p2Unit });
    }
  }
  return byUnit;
}

const BATCH_DATA_BY_UNIT = loadBatchControls();
const CONTROLS_BY_UNIT = new Map([...BATCH_DATA_BY_UNIT.entries()].map(([k, v]) => [k, v.controls]));
const P2_UNIT_BY_ID = new Map([...BATCH_DATA_BY_UNIT.entries()].map(([k, v]) => [k, v.p2Unit]));
// Independent host/opposite witness oracle from MDC-SUPCTX S1/S2/S3 and
// MDC-SUPSET S1 (SUPPORTING_DECISION_CONTRACT_SUPCTX.md / SUPSET.md).
// These are explicit expectations for the committed 40 controls, not a
// call into the published executor or a dynamic default for unknown controls.
// Positive Huu Bat/Tu Tuc has Van Xuong on host; positive Loc Ton/Phuc Duc
// & Dien Trach have Thien Ma without adverse host/opposite tail; Thien Di
// exclusion has Loc Ton + Thien Ma + Dia Khong on host.
const EXPECTED_SIBLINGS = Object.freeze({
  'P2:da_la:quan_loc:1:positive': [],
  'P2:da_la:quan_loc:1:negative': [],
  'P2:huu_bat:huynh_de:1:positive': [],
  'P2:huu_bat:huynh_de:1:negative': [],
  'P2:huu_bat:phu_mau:1:positive': [],
  'P2:huu_bat:phu_mau:1:negative': [],
  'P2:huu_bat:phuc_duc:1:positive': [],
  'P2:huu_bat:phuc_duc:1:negative': [],
  'P2:huu_bat:tat_ach:1:positive': [],
  'P2:huu_bat:tat_ach:1:negative': [],
  'P2:huu_bat:thien_di:1:positive': [],
  'P2:huu_bat:thien_di:1:negative': [],
  'P2:huu_bat:tu_tuc:1:positive': ['P2:huu_bat:tu_tuc:2'],
  'P2:huu_bat:tu_tuc:1:negative': [],
  'P2:loc_ton:dien_trach:2:positive': ['P2:loc_ton:dien_trach:3'],
  'P2:loc_ton:dien_trach:2:negative': [],
  'P2:loc_ton:phu_mau:1:positive': [],
  'P2:loc_ton:phu_mau:1:negative': [],
  'P2:loc_ton:phuc_duc:1:positive': ['P2:loc_ton:phuc_duc:2'],
  'P2:loc_ton:phuc_duc:1:negative': [],
  'P2:loc_ton:thien_di:1:positive': [],
  'P2:loc_ton:thien_di:1:negative': [],
  'P2:loc_ton:thien_di:1:exclusion': ['P2:loc_ton:thien_di:2'],
  'P2:loc_ton:thien_di:1:tamPhuongUnresolved': [],
  'P2:ta_phu:dien_trach:1:positive': [],
  'P2:ta_phu:dien_trach:1:negative': [],
  'P2:ta_phu:huynh_de:1:positive': [],
  'P2:ta_phu:huynh_de:1:negative': [],
  'P2:ta_phu:phu_mau:1:positive': [],
  'P2:ta_phu:phu_mau:1:negative': [],
  'P2:ta_phu:tat_ach:1:positive': [],
  'P2:ta_phu:tat_ach:1:negative': [],
  'P2:ta_phu:thien_di:1:positive': [],
  'P2:ta_phu:thien_di:1:negative': [],
  'P2:van_khuc:thien_di:1:positive': [],
  'P2:van_khuc:thien_di:1:negative': [],
  'P2:van_xuong:tat_ach:1:positive': [],
  'P2:van_xuong:tat_ach:1:negative': [],
  'P2:van_xuong:thien_di:1:positive': [],
  'P2:van_xuong:thien_di:1:negative': [],
});

function assertExactDtoSet(actual, expected, key) {
  const unmatched = [...actual];
  assert.equal(unmatched.length, expected.length, `${key}: exact authorized DTO count`);
  for (const item of expected) {
    const index = unmatched.findIndex(row => isDeepStrictEqual(row, item));
    assert.ok(index >= 0, `${key}: exact authorized DTO missing`);
    unmatched.splice(index, 1);
  }
  assert.deepEqual(unmatched, [], `${key}: unexpected/duplicate DTO`);
}
test('independent DTO oracle detects missing, substituted and duplicate siblings', () => {
  const original = { unit: 'W7' }, sibling = { unit: 'later' }, unrelated = { unit: 'unrelated' };
  assert.doesNotThrow(() => assertExactDtoSet([sibling, original], [original, sibling], 'positive'));
  assert.throws(() => assertExactDtoSet([original], [original, sibling], 'missing'), /exact authorized DTO count/);
  assert.throws(() => assertExactDtoSet([original, unrelated], [original, sibling], 'substitute'), /exact authorized DTO missing/);
  assert.throws(() => assertExactDtoSet([original, original], [original, sibling], 'duplicate'), /exact authorized DTO missing/);
});

const SENTINEL = 'PRIVATE_BIRTH_SENTINEL';
const FORBIDDEN = new RegExp(`${SENTINEL}|${INTERNALS.source}|reviewer|"year"|"month"|"day"|"hour"|"gender"`, 'u');

test('pins and /3 closure: all 19 WAVE_7_1_SUPCTX_CLEAN_J2 units compile with LF hash integrity, zero disputes, and mutual exclusion', () => {
  const pinsDoc = JSON.parse(read(REGISTRY_PINS_REL));
  assert.equal(pinsDoc.schema, 'b3.supporting-p2-registration/1');
  assert.equal(pinsDoc.families.length, 1);
  assert.equal(pinsDoc.families[0].sourceKind, 'TOAN_THU_J2');
  assert.equal(Object.keys(pinsDoc.families[0].units).length, 19);
  for (const [file, digest] of Object.entries(pinsDoc.files)) {
    assert.equal(sha(read(file)), digest, file);
  }

  const pub = loadPublishedP2SupportingToanThuSupCtxW7Context(root);
  assert.equal(pub.handles.length, 19);
  assert.equal(pub.inventory.length, 19);
  assert.deepEqual(pub.closure, { unitIds: [...IDS], relationCount: 0, cellDisputeIds: [] });

  const full = loadP2SupportingToanThuSupCtxW7Context(root);
  assert.equal(full.handles.length, 19);

  // Tampered or missing pinned J2 file fails closed
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-supctx-w7-'));
  try {
    for (const file of Object.keys(pinsDoc.files)) {
      const dest = path.join(dir, file);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, read(file), 'utf8');
    }
    assert.equal(loadSupportingToanThuSupCtxW7Sources(dir).contexts.length, 1);
    fs.appendFileSync(path.join(dir, V3_TOAN_THU_J2_SOURCE.path), 'forged');
    assert.throws(() => loadSupportingToanThuSupCtxW7Sources(dir), /SUPPORTING_CONTEXT_FILE_HASH_MISMATCH/);
    fs.rmSync(path.join(dir, V3_TOAN_THU_J2_SOURCE.path));
    assert.throws(() => loadSupportingToanThuSupCtxW7Sources(dir), /ENOENT/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // The historical Wave 7.1 alternative selection remains pinned. Phase 11C later
  // registered distinct explicit J2 clauses :3 and :4 (ff76641d), not additional W7 alternatives.
  assert.equal(IDS.includes('P2:loc_ton:dien_trach:2'), true);
  assert.equal(IDS.includes('P2:loc_ton:dien_trach:1'), false);
  assert.equal(IDS.includes('P2:loc_ton:dien_trach:3'), false);
  assert.equal(IDS.includes('P2:loc_ton:dien_trach:4'), false);
  for (const id of ['P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4']) {
    assert.ok(SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS.includes(id), id);
    assert.ok(V3_RECORD_IDS.includes(tokenOf(id)), id);
    const candidate = artifact.candidates.find(c => c.candidateId === tokenOf(id));
    assert.equal(candidate.publication, 'released', id);
    assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[tokenOf(id)], id);
  }
});

test('canonical V3 registration, REVISIONS-31 chain, and editorial integrity: 19/19 RELEASED and P2:loc_ton:dien_trach:1 stays WITHHELD', () => {
  assert.equal(IDS.length, 19);
  assert.equal(derivedRecords.length, 19);
  assert.equal(artifact.candidates.filter((c) => c.publication === 'released').length, V3_COMMITTED_RELEASED.length);

  // Cohort span verification on every unit + fail-closed J2 file check
  const sources = cohort.sources;
  for (const c of cohort.candidates) {
    const u = unitsDoc.units.find((x) => x.unitId === c.unitId);
    const refs = [...new Set(c.sentenceMap.flatMap((m) => m.sourceIds))].sort().map((id) => sources.find((s) => s.id === id));
    assert.doesNotThrow(() => verifyToanThuSupCtxW7Candidate(read, u, c, refs, sources, PINS[0]), c.unitId);
  }

  const rev31 = JSON.parse(read(REVISIONS_31_REL));
  assert.equal(rev31.revisions.length, 15);
  const rev31Tokens = new Set(rev31.revisions.map((r) => r.starId));
  const rev32 = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-32.json'));
  const rev32Tokens = new Set(rev32.revisions.map((r) => r.starId));
  const rev34 = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-34.json'));
  const rev34Tokens = new Set(rev34.revisions.map((r) => r.starId));
  const rev84 = JSON.parse(read('docs/knowledge/releases/v3-interpretation-units/revisions/REVISIONS-84.json'));
  const rev84ByToken = new Map(rev84.revisions.map(r => [r.starId, r]));

  for (const baseRec of derivedRecords) {
    const unitId = baseRec.definition.unitId;
    const tok = tokenOf(unitId);
    const eff = packet.records.find((r) => r.starId === tok);
    assert.ok(eff, unitId);
    assert.ok(V3_COMMITTED_V2_CITED.includes(tok), `${unitId} cites AUTHORITY_V2`);
    assert.ok(SUPPORTING_CONTEXTUAL_RELEASED_UNIT_IDS.includes(unitId), `${unitId} in supporting contextual fixture`);

    assert.equal(eff.editorialDefinition.servedUnder?.adoptionRecordSha256, ADOPTION_V2_SHA, unitId);
    assert.ok(eff.editorialDefinition.servedUnder.decisions.every((d) => d.startsWith('MDC-SUPCTX/1#SUP-')), unitId);
    assert.equal(validPublicContent(eff.publicContent, unitId), true, unitId);
    assert.equal(rightsWordingIn(eff.publicContent), false, unitId);
    assert.doesNotMatch(JSON.stringify(eff.publicContent), HAN, unitId);
    assert.doesNotMatch(JSON.stringify(eff.publicContent), INTERNALS, unitId);

    const cell = V3_TOAN_THU_SUPCTX_W7_CELLS[unitId];
    if (SECTION_SCOPE_NOTICES[cell.palace]) {
      assert.ok(eff.publicContent.relationNoticeVi.includes(SECTION_SCOPE_NOTICES[cell.palace].text), `${unitId}: section notice`);
    }

    assertGenuinelyReleased({ record: eff, evaluation, ledger, artifact, postReleaseBases: raw.postReleaseBases });
    const entry = ledger.entries.find((e) => e.starId === tok);
    if (rev31Tokens.has(tok) && rev84ByToken.has(tok)) {
      assert.equal(unitId, 'P2:huu_bat:phuc_duc:1', 'the documented W7 REVISIONS-84 successor');
      assert.equal(entry.aiVerification.length, 3, `${unitId}: rejection, initial approval, post-release approval`);
      assert.deepEqual(entry.aiVerification.map(d => d.decision), ['rejected', 'approved', 'approved']);
      assert.equal(entry.aiVerification[0].reviewedDigest, baseRec.contentDigest, unitId);
      assert.equal(entry.aiVerification[1].reviewedDigest, rev84ByToken.get(tok).baseDigest, unitId);
      assert.equal(entry.aiVerification[2].reviewedDigest, eff.contentDigest, unitId);
    } else if (rev31Tokens.has(tok) && rev32Tokens.has(tok)) {
      assert.equal(entry.aiVerification.length, 3, `${unitId}: Round-1 reject + Round-2 approve + REVISIONS-32 approve`);
      assert.equal(entry.aiVerification[0].decision, 'rejected', unitId);
      assert.equal(entry.aiVerification[0].reviewedDigest, baseRec.contentDigest, unitId);
      assert.equal(entry.aiVerification[1].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[2].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[2].reviewedDigest, eff.contentDigest, unitId);
    } else if (rev31Tokens.has(tok)) {
      assert.equal(entry.aiVerification.length, 2, `${unitId}: Round-1 reject + Round-2 approve`);
      assert.equal(entry.aiVerification[0].decision, 'rejected', unitId);
      assert.equal(entry.aiVerification[0].reviewedDigest, baseRec.contentDigest, unitId);
      assert.equal(entry.aiVerification[1].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[1].reviewedDigest, eff.contentDigest, unitId);
    } else if (rev32Tokens.has(tok) || rev34Tokens.has(tok)) {
      assert.equal(entry.aiVerification.length, 2, `${unitId}: Round-1 approve + post-release correction approve`);
      assert.equal(entry.aiVerification[0].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[0].reviewedDigest, baseRec.contentDigest, unitId);
      assert.equal(entry.aiVerification[1].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[1].reviewedDigest, eff.contentDigest, unitId);
    } else {
      assert.equal(entry.aiVerification.length, 1, `${unitId}: Round-1 approve`);
      assert.equal(entry.aiVerification[0].decision, 'approved', unitId);
      assert.equal(entry.aiVerification[0].reviewedDigest, eff.contentDigest, unitId);
    }
  }

  // P2:loc_ton:dien_trach:1 stays WITHHELD (AI_NO_DECISION)
  const heldToken = tokenOf('P2:loc_ton:dien_trach:1');
  const heldEval = evaluation.records.find((r) => r.starId === heldToken);
  assert.deepEqual(heldEval.reasons, ['AI_NO_DECISION']);
  assert.deepEqual(artifact.candidates.find((c) => c.candidateId === heldToken), { candidateId: heldToken, publication: 'withheld' });
});

test('3-valued authority equivalence on all 40 ENGINE_CAST witness controls and real HTTP v3 + batch routes', async (t) => {
  const capability = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
  assert.ok(capability, 'live AUTHORITY_V2 capability loaded');
  const closedCap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, null);
  const pre859Cap = loadPublishedDomainAuthority(root, Date.now(), V3_DOMAIN_AUTHORITY_BASE, 'd539bf6e1f1c0464b448273265ad5457e93b8864');

  const activeOpen = activeDecisions(capability);
  const activeClosed = activeDecisions(closedCap);

  const execute = createPublishedP2Executor(root, { capability });
  const executeClosed = createPublishedP2Executor(root, { capability: closedCap });

  let controlCount = 0;
  for (const unit of unitsDoc.units) {
    const controls = CONTROLS_BY_UNIT.get(unit.unitId) ?? [];
    const p2Unit = P2_UNIT_BY_ID.get(unit.unitId);
    assert.ok(p2Unit, `${unit.unitId}: missing p2Unit`);
    assert.ok(controls.length >= 2, `${unit.unitId}: >=2 controls`);
    for (const ctrl of controls) {
      controlCount++;
      const cast = normalizedChartCastOf({ name: 'c', ...ctrl.input });
      assert.equal(Boolean(cast?.chart?.ok), true, `${unit.unitId}:${ctrl.id}`);

      const bridgeOpen = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeOpen });
      const execOpen = execute(cast.chart, unit.unitId, 'COMPUTED', { underDecision: true });
      const expectedExec =
        bridgeOpen.status === 'MATCH'
          ? 'APPLIES_UNDER_CONVENTION'
          : bridgeOpen.status === 'NO_MATCH'
            ? 'DOES_NOT_APPLY'
            : bridgeOpen.status;
      assert.equal(execOpen.result, expectedExec, `${unit.unitId}:${ctrl.id} executor parity with bridge (${bridgeOpen.status})`);
      assert.equal(bridgeOpen.status, ctrl.expected, `${unit.unitId}:${ctrl.id} matches committed expected status`);

      const bridgeClosed = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeClosed });
      const execClosed = executeClosed(cast.chart, unit.unitId, 'COMPUTED', { underDecision: true });
      assert.equal(bridgeClosed.status, 'UNRESOLVED', `${unit.unitId}:${ctrl.id} bridge fail-closed`);
      assert.equal(execClosed.result, 'UNRESOLVED', `${unit.unitId}:${ctrl.id} executor fail-closed`);
    }
  }
  assert.equal(controlCount, 40, 'verified all 40 witness controls');

  // HTTP server checks on defaultV3Release plus lane-off and prior-v2 controls
  const artifactText = fs.readFileSync(path.join(root, V3_LIBRARY.paths.artifact), 'utf8');
  const priorRuntime = createV3ReleaseRuntime(raw, artifactText, { root, domainAuthority: () => pre859Cap });
  const laneOffRuntime = createV3ReleaseRuntime(raw, artifactText, { root, domainAuthority: () => closedCap });

  const heldRec = packet.records.find((r) => r.starId === tokenOf('P2:loc_ton:dien_trach:1'));
  const heldParagraphs = heldRec.publicContent.paragraphs;

  const app = createApp({ v3Release: defaultV3Release, publicRateLimit: { limit: 1000 } });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject); });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}`;

  const post = async (endpoint, payload) => {
    const res = await fetch(`${url}/api/released-interpretations${endpoint}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    const text = await res.text();
    assert.doesNotMatch(text, FORBIDDEN, endpoint);
    assert.doesNotMatch(text, HAN, endpoint);
    for (const p of heldParagraphs) assert.equal(text.includes(p), false, 'WITHHELD loc_ton:1 must never appear');
    return { text, body: JSON.parse(text) };
  };

  // Later explicit cohorts added independently reviewed cards in the same cells. Keep
  // the W7 witness oracle independent and require an exact, one-to-one DTO set for
  // every currently applicable registered sibling; never accept arbitrary extra cards.
  const laterIds = new Set([...SUPPORTING_TOAN_THU_EXPLICIT_P10E_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P11C_UNIT_IDS, ...SUPPORTING_TOAN_THU_EXPLICIT_P12C_UNIT_IDS]);
  const dto = candidate => ({ ...candidate.publicContent, applicability: 'APPLIES', provenance: candidate.provenance });
  function assertSiblingEvidence(candidate) {
    const uid = unitIdOf(candidate.candidateId);
    assert.ok(laterIds.has(uid), `${uid}: only registered later explicit cohort allowed`);
    const record = packet.records.find(r => r.starId === candidate.candidateId);
    const entry = ledger.entries.find(e => e.starId === candidate.candidateId);
    assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[candidate.candidateId], uid);
    assert.equal(entry.aiVerification.at(-1).decision, 'approved', uid);
    assert.equal(entry.aiVerification.at(-1).reviewedDigest, candidate.contentDigest, uid);
    assert.deepEqual(evaluation.records.find(r => r.starId === candidate.candidateId).reasons, [], uid);
    return record;
  }
  const seenControls = new Set();
  function expectedSiblingDtos(siblings, ids, key) {
    for (const candidate of siblings) assertSiblingEvidence(candidate);
    return ids.map(uid => {
      const candidate = siblings.find(c => c.candidateId === tokenOf(uid));
      assert.ok(candidate, `${key}: independently expected released sibling ${uid}`);
      const record = assertSiblingEvidence(candidate);
      const declared = record.editorialDefinition.servedUnder;
      if (declared) assert.ok(declared.decisions.every(d => activeOpen.has(d)), `${uid}: required authority active`);
      return dto(candidate);
    });
  }

  for (const unitId of IDS) {
    const cell = V3_TOAN_THU_SUPCTX_W7_CELLS[unitId];
    const selection = { starId: cell.starId, palaceId: cell.palace };
    const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(unitId));
    const controls = CONTROLS_BY_UNIT.get(unitId);

    for (const ctrl of controls) {
      const birthInput = { ...ctrl.input, name: SENTINEL };
      const { text, body } = await post('/v3?approved=1&includeDraft=1&source=1', { input: birthInput, selection });
      const key = `${unitId}:${ctrl.id}`;
      assert.ok(Object.hasOwn(EXPECTED_SIBLINGS, key), `${key}: missing independent witness expectation`);
      assert.ok(!seenControls.has(key), `${key}: duplicate witness`);
      seenControls.add(key);
      const siblings = artifact.candidates.filter(c => c.publication === 'released' && c.candidateId !== cand.candidateId
        && c.publicContent?.starId === cell.starId && c.publicContent?.palace === cell.palace);
      const expected = expectedSiblingDtos(siblings, EXPECTED_SIBLINGS[key], key);
      if (ctrl.expected === 'MATCH') expected.push(dto(cand));
      assertExactDtoSet(body.interpretations, expected, key);
      if (expected.length) {
        assert.equal(body.availability, 'released', `${unitId}:${ctrl.id}`);
        // Later explicit cards may repeat the same mandatory note in sourceDisclosureVi.
        // Bind occurrences to the exact authorized DTOs, not an obsolete one-card count.
        const expectedNotes = expected.reduce((n, item) => n + JSON.stringify(item).split(PROVENANCE_NOTE_VI).length - 1, 0);
        assert.equal(text.split(PROVENANCE_NOTE_VI).length - 1, expectedNotes, `${unitId}:${ctrl.id}`);
      }
      if (ctrl.expected === 'MATCH') {
        assert.equal(JSON.stringify(dto(cand)).split(PROVENANCE_NOTE_VI).length - 1, 1, `${unitId}: W7 provenance note remains singular`);
        // Lane-off & pre-859 runtimes fail closed (never serve MDC-SUPCTX/1)
        const offDto = laneOffRuntime.interpret(birthInput, selection);
        const preDto = priorRuntime.interpret(birthInput, selection);
        assert.equal(offDto.interpretations.some((i) => i.paragraphs[0] === cand.publicContent.paragraphs[0]), false, `${unitId} lane-off fail-closed`);
        assert.equal(preDto.interpretations.some((i) => i.paragraphs[0] === cand.publicContent.paragraphs[0]), false, `${unitId} pre-859 fail-closed`);
      } else if (ctrl.expected === 'UNRESOLVED' && !expected.length) {
        assert.notEqual(body.availability, 'released', `${unitId}:${ctrl.id}`);
        assert.deepEqual(body.interpretations, [], `${unitId}:${ctrl.id}`);
      } else {
        assert.equal(body.interpretations.some((i) => i.paragraphs[0] === cand.publicContent.paragraphs[0]), false, `${unitId}:${ctrl.id}`);
      }
    }
  }

  assert.deepEqual([...seenControls].sort(), Object.keys(EXPECTED_SIBLINGS).sort(), 'all and only 40 independent witness keys covered');
  // Two independently derived synthetic chart facts: Huu Bat + Ta Phu on
  // Phu Mau (SOLO original unresolved, SUP-JI sibling applicable); Loc Ton +
  // Hoa Tinh in Dien Trach (favourable alternatives excluded, adverse :4 applies).
  for (const control of [
    { input: { day: 13, month: 5, year: 1995, hour: 22, gender: 1 }, original: 'P2:huu_bat:phu_mau:1', expected: 'UNRESOLVED', sibling: 'P2:huu_bat:phu_mau:2' },
    { input: { day: 1, month: 1, year: 1980, hour: 18, gender: -1 }, original: 'P2:loc_ton:dien_trach:2', expected: 'EXCLUDED', sibling: 'P2:loc_ton:dien_trach:4' },
  ]) {
    const input = { ...control.input, name: SENTINEL };
    const cast = normalizedChartCastOf(input);
    assert.ok(cast.chart.ok);
    const cell = V3_TOAN_THU_SUPCTX_W7_CELLS[control.original];
    const bridge = evaluateSupportingPendingUnit({ p2Unit: P2_UNIT_BY_ID.get(control.original), chart: cast.chart, active: activeOpen });
    assert.equal(bridge.status, control.expected, control.original);
    const selection = { starId: cell.starId, palaceId: cell.palace };
    const { body } = await post('/v3', {input, selection});
    const cand = artifact.candidates.find(c => c.candidateId === tokenOf(control.sibling));
    const expected = expectedSiblingDtos([cand], [control.sibling], control.original);
    assertExactDtoSet(body.interpretations, expected, control.original);
    assert.equal(body.availability, 'released');
    const closed = executeClosed(cast.chart, control.sibling, 'COMPUTED', { underDecision: true });
    assert.ok(!['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(closed.result), 'invalid authority cannot serve sibling');
  }

  // Uncertain calendar control fails closed as not_evaluable
  const uncertain = await post('/v3', {
    input: { day: 20, month: 7, year: 1967, hour: 12, gender: 1, name: SENTINEL },
    selection: { starId: 'loc_ton', palaceId: 'dien_trach' },
  });
  assert.equal(uncertain.body.availability, 'not_evaluable');
  assert.deepEqual(uncertain.body.interpretations, []);

  // Whole-chart projection stays schema-valid on Wave 7.1 charts and never leaks withheld or private supporting content
  const posLoc = CONTROLS_BY_UNIT.get('P2:loc_ton:dien_trach:2').find((c) => c.expected === 'MATCH');
  const chartRes = await post('/v3/chart', { input: posLoc.input });
  assert.equal(chartRes.body.schema, 'b3.v3-public-chart-readings/2');
  assert.ok(['released', 'no_applicable', 'not_evaluable'].includes(chartRes.body.availability));

  // Source, cohort, units, pin, and .b3 review files stay inaccessible over HTTP (404)
  for (const p of [
    REGISTRY_PINS_REL,
    PINS[0].cohort,
    PINS[0].units,
    REVISIONS_31_REL,
    V3_TOAN_THU_J2_SOURCE.path,
    `.b3/ai-review/v3/${tokenOf('P2:loc_ton:dien_trach:2')}.json`,
  ]) {
    const getRes = await fetch(`${url}/${p}`);
    assert.equal(getRes.status, 404, p);
  }
});
