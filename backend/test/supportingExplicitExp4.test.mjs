// Trusted V3 registration, real ENGINE_CAST execution, and explicit_rule > derived_rule tests for EXP-4.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { assertExp4HuuBatFormation } from './fixtures/supportingContextualRelease.mjs';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
  createV3Interpreter,
  defaultV3Release,
  loadPublishedDomainAuthority
} from '../src/knowledge/v3Release/v3Runtime.js';
import {
  EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS,
  SPLIT_CELL_GROUPS,
  SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS,
  SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS,
  V3_UNIT_IDS,
  splitCellSiblingsOf,
  tokenOf,
  validPublicContent
} from '../src/knowledge/v3Release/v3Content.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_EXP4_CONTENT_DIGESTS,
  V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS,
  V3_TOAN_THU_EXPLICIT_EXP4_CELLS,
  deriveSupportingToanThuExplicitExp4Records
} from '../src/knowledge/v3Release/v3Inputs.js';
import { v3AiReleaseEvaluator, v3Base } from '../src/knowledge/v3Release/v3Policy.js';
import { V3_LIBRARY, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { aiFixtureTexts, AT } from './fixtures/aiReleaseFixtures.mjs';
import { EXP4_PACKET_PATH } from '../src/knowledge/semantics/interpretationV3/supportingExp4Prepared.js';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readRepo = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').replaceAll('\r\n', '\n');
const shaLf = (rel) => createHash('sha256').update(readRepo(rel), 'utf8').digest('hex');

const FROZEN_EXP23_PINS = Object.freeze({
  'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/SOURCE_EVIDENCE.md':
    '758cbe28b43270191d0d040b5487719b54e64c94a75a97918543f07292cb8799',
  'docs/engineering/release-preparation/supporting-toan-thu-explicit-exp23-context-1/explicit-exp23.authored.json':
    'a6c121bb832e7063cd4a62cd22a60b2b00e02a3a95a2e643a7c00667d211d57e',
  'backend/src/knowledge/semantics/interpretationV3/supporting-toan-thu-explicit-exp23-context-registry-pins.v1.json':
    '0720ad5b8768511c262c8c011f89f5841c1fc55027cf4594f4b69142b87cd45d',
  'docs/knowledge/research/v3-p2-supporting-toan-thu-explicit-exp23/explicit-exp23-units.json':
    '3da67ef4ae0dc390effcab7f3c2d97e286ee5035f9444cc7772aa90661fbacda'
});

function castBirth(birth) {
  const { chart, calculationIdentity } = normalizedChartCastOf(birth);
  const { calendar } = convertB3(birth);
  return { chart, calculationIdentity, certainty: calendar.certainty };
}

test('EXP-4 is registered in V3 content, inputs, policy, and split-cell groups while keeping EXP23 frozen', () => {
  for (const [rel, expected] of Object.entries(FROZEN_EXP23_PINS)) {
    assert.equal(shaLf(rel), expected, `Frozen EXP23 artifact mutated: ${rel}`);
  }
  const exp23Set = new Set(SUPPORTING_TOAN_THU_EXPLICIT_EXP23_UNIT_IDS);
  for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP4_UNIT_IDS) {
    assert.equal(exp23Set.has(id), false, `Unexpected overlap with EXP23 list: ${id}`);
    assert.ok(V3_UNIT_IDS.includes(id), `Missing from V3_UNIT_IDS: ${id}`);
    assert.ok(Object.hasOwn(V3_TOAN_THU_EXPLICIT_EXP4_CELLS, id), `Missing cell metadata: ${id}`);
  }
  assert.deepEqual(splitCellSiblingsOf('P2:huu_bat:menh:2'), ['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3']);
  assert.deepEqual(splitCellSiblingsOf('P2:huu_bat:menh:3'), ['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3']);
  assert.equal(splitCellSiblingsOf('P2:ta_phu:no_boc:2'), null);
  assert.ok(
    EXPLICIT_EXP4_SPLIT_CELL_SIBLING_GROUPS.every((g) =>
      SPLIT_CELL_GROUPS.some((sg) => JSON.stringify(sg) === JSON.stringify(g))
    )
  );
  assert.equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP4_REGISTRATIONS.length, 1);

  const records = deriveSupportingToanThuExplicitExp4Records(readRepo);
  assert.equal(records.length, 3);
  for (const rec of records) {
    assert.equal(validPublicContent(rec.publicContent, rec.definition.unitId), true, rec.definition.unitId);
    assert.equal(rec.contentDigest, SUPPORTING_TOAN_THU_EXPLICIT_EXP4_CONTENT_DIGESTS[rec.definition.unitId]);
    assert.equal(v3Base.recordProblem(rec), null, `v3Base.recordProblem rejected ${rec.definition.unitId}`);
  }
});

test('EXP-4 atomic sibling release gate enforces split-cell coherence across huu_bat:menh:2 and :3', () => {
  const realInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
  const tok2 = tokenOf('P2:huu_bat:menh:2');
  const tok3 = tokenOf('P2:huu_bat:menh:3');
  const fx = aiFixtureTexts(V3_LIBRARY, realInputs.packet, { approve: [tok2] });
  const out = v3AiReleaseEvaluator.evaluate({
    ...fx,
    now: Date.parse(AT) + 1000
  });
  const res2 = out.records.find((r) => r.starId === tok2);
  const res3 = out.records.find((r) => r.starId === tok3);
  assert.equal(res2.eligible, false);
  assert.equal(res3.eligible, false);
  assert.ok(res2.reasons.includes('TIER1_SPLIT_SIBLING_NOT_RELEASED'), `Expected split sibling hold, got ${res2.reasons}`);

  // When both split-cell siblings (:2 and :3) are approved together, both pass policy/3 eligibility.
  const fxBoth = aiFixtureTexts(V3_LIBRARY, realInputs.packet, { approve: [tok2, tok3] });
  const outBoth = v3AiReleaseEvaluator.evaluate({
    ...fxBoth,
    now: Date.parse(AT) + 1000
  });
  assert.equal(outBoth.records.find((r) => r.starId === tok2).eligible, true);
  assert.equal(outBoth.records.find((r) => r.starId === tok3).eligible, true);
});

test('EXP-4 live runtime keeps WITHHELD with 0 leak and published executor + explicit_rule > derived_rule work end-to-end', () => {
  const capability = loadPublishedDomainAuthority(REPO_ROOT);
  assert.ok(capability, 'Published Scope-005 capability required');
  const exec = createPublishedP2Executor(REPO_ROOT, { capability });
  const packet = JSON.parse(readRepo(EXP4_PACKET_PATH));

  for (const cand of packet.candidates) {
    for (const [label, w] of Object.entries(cand.witnesses)) {
      const cast = castBirth(w.birth);
      const out = exec(cast.chart, cand.unitId, cast.certainty, {
        underDecision: true,
        calculationIdentity: cast.calculationIdentity
      });
      assert.ok(out, `Executor returned null for ${cand.unitId}:${label}`);
      assert.equal(out.result, w.expectedDecision, `${cand.unitId}:${label}`);
      assert.equal(Boolean(out.domainContracts?.lifted), w.lifted, `${cand.unitId}:${label} lifted`);
    }
    const pos = Object.values(cand.witnesses).find((w) => w.expectedDecision === 'APPLIES_UNDER_CONVENTION');
    const cast = castBirth(pos.birth);
    const uncertainOut = exec(cast.chart, cand.unitId, 'BOUNDARY_UNCERTAIN', {
      underDecision: true,
      calculationIdentity: cast.calculationIdentity
    });
    assert.notEqual(uncertainOut?.result, 'APPLIES_UNDER_CONVENTION', `Uncertain boundary must fail closed for ${cand.unitId}`);
  }

  // Live default runtime now serves promoted Stage-1B EXP-4 explicit units and suppresses :1.
  assert.equal(defaultV3Release.warm(), true);
  const liveHuuBat = defaultV3Release.interpretIdentified(
    { day: 20, month: 11, year: 1971, hour: 20, gender: 1 },
    { starId: 'huu_bat', palaceId: 'menh' }
  );
  assertExp4HuuBatFormation(liveHuuBat,
    normalizedChartCastOf({ day: 20, month: 11, year: 1971, hour: 20, gender: 1 }).chart,
    JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json')),
    JSON.parse(readRepo('docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json')));

  const liveTaPhu = defaultV3Release.interpretIdentified(
    { day: 2, month: 1, year: 1970, hour: 6, gender: 1 },
    { starId: 'ta_phu', palaceId: 'no_boc' }
  );
  assert.equal(liveTaPhu.response.availability, 'released');
  assert.deepEqual(liveTaPhu.served.map((s) => s.unitId), ['P2:ta_phu:no_boc:2']);
  assert.equal(liveTaPhu.served.some((s) => s.unitId === 'P2:ta_phu:no_boc:1'), false);

  // Isolated in-memory interpreter with EXP-4 records alongside live :1 derived records triggers auto-suppression (explicit_rule > derived_rule).
  const v3Rel = JSON.parse(readRepo('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const derivedSubset = ['P2:huu_bat:menh:1', 'P2:ta_phu:no_boc:1'].map((uid) => {
    const row = v3Rel.candidates.find((c) => c.candidateId === tokenOf(uid));
    assert.ok(row && row.publication === 'released');
    return row;
  });
  const exp4AsReleasedShape = deriveSupportingToanThuExplicitExp4Records(readRepo).map((rec) => ({
    candidateId: rec.starId,
    contentDigest: rec.contentDigest,
    publicContent: rec.publicContent,
    servedUnder: rec.editorialDefinition.servedUnder,
    provenance: { sourceAuthentication: 'unverified', noteVi: 'TEST_ONLY' }
  }));
  const simInterpreter = createV3Interpreter([...derivedSubset, ...exp4AsReleasedShape], {
    root: REPO_ROOT,
    capability
  });

  const simHuuBat = simInterpreter.interpretIdentified(
    { day: 20, month: 11, year: 1971, hour: 20, gender: 1 },
    { starId: 'huu_bat', palaceId: 'menh' }
  );
  assert.equal(simHuuBat.response.availability, 'released');
  assert.deepEqual(simHuuBat.served.map((s) => s.unitId), ['P2:huu_bat:menh:2', 'P2:huu_bat:menh:3']);
  assert.equal(simHuuBat.served.some((s) => s.unitId === 'P2:huu_bat:menh:1'), false);

  const simHuuBatLimb2 = simInterpreter.interpretIdentified(
    { day: 8, month: 3, year: 1970, hour: 12, gender: 1 },
    { starId: 'huu_bat', palaceId: 'menh' }
  );
  assert.equal(simHuuBatLimb2.response.availability, 'released');
  assert.equal(simHuuBatLimb2.served.some((s) => s.unitId === 'P2:huu_bat:menh:3'), true);
  assert.equal(simHuuBatLimb2.served.some((s) => s.unitId === 'P2:huu_bat:menh:1'), false);

  const simTaPhu = simInterpreter.interpretIdentified(
    { day: 2, month: 1, year: 1970, hour: 6, gender: 1 },
    { starId: 'ta_phu', palaceId: 'no_boc' }
  );
  assert.equal(simTaPhu.response.availability, 'released');
  assert.deepEqual(simTaPhu.served.map((s) => s.unitId), ['P2:ta_phu:no_boc:2']);
  assert.equal(simTaPhu.served.some((s) => s.unitId === 'P2:ta_phu:no_boc:1'), false);
});
