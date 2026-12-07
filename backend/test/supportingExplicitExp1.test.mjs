import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { REPO_ROOT } from '../scripts/buildStarRelease.mjs';
import { V3_LIBRARY, readV3Inputs } from '../scripts/buildV3Release.mjs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { loadPublishedP2SupportingToanThuExplicitExp1Context } from '../src/knowledge/semantics/interpretationV3/p2SupportingContext.js';
import {
  SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS,
  SUPPORTING_LEVELC_UNIT_IDS,
  V3_UNIT_IDS,
  PRIVATE_PUBLIC_TEXT,
  PUBLIC_MARKUP_CONTROL,
  PUBLIC_RIGHTS_WORDING,
  tokenOf,
} from '../src/knowledge/v3Release/v3Content.js';
import {
  V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS,
  SUPPORTING_TOAN_THU_EXPLICIT_EXP1_CONTENT_DIGESTS,
  deriveSupportingToanThuExplicitExp1Records,
} from '../src/knowledge/v3Release/v3Inputs.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { createApp } from '../src/app.js';
import { createV3Interpreter, defaultV3Release, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { sectionNoticeProblem, j2_604NoticeProblem } from '../src/knowledge/v3Release/sectionScopeNotices.js';
import { releasePredictionFindings } from '../src/knowledge/stars/aiReleasePolicy.js';
import { publicProvenance } from '../src/knowledge/stars/starContent.js';
import { V3_COMMITTED_RUNTIME_RELEASED_COUNT } from './fixtures/v3CommittedRelease.mjs';

const __filename = fileURLToPath(import.meta.url);
const HAN_RE = /\p{Script=Han}/u;

const WITNESSES = Object.freeze({
  'P2:ta_phu:phu_the:2': {
    positive: { name: '', year: 1975, month: 5, day: 18, hour: 16, gender: 1 },
    positiveSuu: { name: '', year: 1975, month: 11, day: 3, hour: 16, gender: 1 },
    unresolvedOpp: { name: '', year: 1976, month: 11, day: 25, hour: 16, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 3, hour: 16, gender: 1 },
    starId: 'ta_phu',
    palaceId: 'phu_the',
  },
  'P2:huu_bat:phu_the:2': {
    positive: { name: '', year: 1975, month: 5, day: 18, hour: 16, gender: 1 },
    positiveSuu: { name: '', year: 1975, month: 11, day: 3, hour: 16, gender: 1 },
    unresolvedOpp: { name: '', year: 1976, month: 11, day: 25, hour: 16, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 3, hour: 16, gender: 1 },
    starId: 'huu_bat',
    palaceId: 'phu_the',
  },
  'P2:van_khuc:dien_trach:2': {
    positive: { name: '', year: 1976, month: 11, day: 25, hour: 22, gender: 1 },
    excluded: { name: '', year: 1976, month: 7, day: 3, hour: 6, gender: 1 },
    negative: { name: '', year: 1975, month: 9, day: 10, hour: 20, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'dien_trach',
  },
  'P2:van_khuc:dien_trach:3': {
    positive: { name: '', year: 1976, month: 3, day: 3, hour: 14, gender: 1 },
    excluded: { name: '', year: 1976, month: 7, day: 3, hour: 6, gender: 1 },
    negative: { name: '', year: 1975, month: 9, day: 10, hour: 20, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'dien_trach',
  },
  'P2:van_khuc:dien_trach:4': {
    positive: { name: '', year: 1975, month: 9, day: 10, hour: 20, gender: 1 },
    negative: { name: '', year: 1976, month: 11, day: 25, hour: 22, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'dien_trach',
  },
  'P2:van_khuc:tai_bach:2': {
    positive: { name: '', year: 1975, month: 4, day: 18, hour: 20, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 3, hour: 4, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'tai_bach',
  },
  'P2:van_khuc:tat_ach:2': {
    positive: { name: '', year: 1975, month: 1, day: 18, hour: 16, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 18, hour: 4, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'tat_ach',
  },
  'P2:van_khuc:tat_ach:3': {
    positive: { name: '', year: 1976, month: 5, day: 3, hour: 20, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 18, hour: 16, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'tat_ach',
  },
  'P2:van_khuc:tat_ach:4': {
    positive: { name: '', year: 1977, month: 1, day: 25, hour: 4, gender: 1 },
    negative: { name: '', year: 1975, month: 1, day: 18, hour: 4, gender: 1 },
    starId: 'van_khuc',
    palaceId: 'tat_ach',
  },
});

const readFileLf = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').replaceAll('\r\n', '\n');

function castRealChart(input) {
  const conv = convertB3(input);
  assert.equal(conv.ok, true);
  assert.equal(conv.calendar.certainty, 'COMPUTED');
  const cast = normalizedChartCastOf(input);
  assert.equal(cast.chart.ok, true);
  return { cast, certainty: conv.calendar.certainty };
}

describe('Phase C2 Wave EXP-1 — Pure-J2 Explicit Supporting-Star Upgrade Cohort', () => {
  it('maintains LF hygiene, disjoint unit IDs vs Level-C, and zero prose/governance violations', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS.length, 9);
    assert.equal(SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS.includes('P2:kiep_sat:tu_tuc:2'), false);
    assert.equal(V3_UNIT_IDS.includes('P2:kiep_sat:tu_tuc:2'), false);
    const levelCSet = new Set(SUPPORTING_LEVELC_UNIT_IDS);
    assert.equal(levelCSet.has('P2:kiep_sat:tu_tuc:1'), true);
    for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      assert.equal(levelCSet.has(id), false, `unitId collision with Level-C: ${id}`);
    }

    const records = deriveSupportingToanThuExplicitExp1Records(readFileLf);
    assert.equal(records.length, 9);
    for (const r of records) {
      assert.equal(r.contentDigest, SUPPORTING_TOAN_THU_EXPLICIT_EXP1_CONTENT_DIGESTS[r.definition.unitId]);
      assert.equal(r.definition.sourceAuthentication, 'UNRESOLVED');
      assert.equal(r.definition.rights, 'UNRESOLVED');
      assert.equal(sectionNoticeProblem(r.publicContent), null);
      assert.equal(j2_604NoticeProblem(r), null);

      const texts = [
        ...r.publicContent.paragraphs,
        r.publicContent.conditionVi,
        r.publicContent.exclusionVi,
        r.publicContent.cautionVi,
        r.publicContent.sourceExplanationVi,
        r.publicContent.relationNoticeVi,
        r.publicContent.attributionVi,
        r.publicContent.sourceDisclosureVi,
      ];
      for (const t of texts) {
        assert.equal(HAN_RE.test(t), false, `Han character leaked in ${r.definition.unitId}`);
        assert.equal(PRIVATE_PUBLIC_TEXT.test(t), false, `Private ID leaked in ${r.definition.unitId}`);
        assert.equal(PUBLIC_MARKUP_CONTROL.test(t), false, `Markup leaked in ${r.definition.unitId}`);
        assert.equal(PUBLIC_RIGHTS_WORDING.test(t), false, `Rights wording leaked in ${r.definition.unitId}`);
        assert.deepEqual(releasePredictionFindings(t), [], `Prediction regression in ${r.definition.unitId}`);
      }
    }

    for (const id of ['P2:ta_phu:phu_the:2', 'P2:huu_bat:phu_the:2']) {
      const rec = records.find((r) => r.definition.unitId === id);
      assert.ok(rec.publicContent.sourceDisclosureVi.includes('đồng cung tại cung Phu Thê'), `${id} must disclose co-occupancy in sourceDisclosureVi`);
      assert.ok(rec.publicContent.relationNoticeVi.includes('đối ứng'), `${id} must disclose reciprocal partner display`);
    }

    const vkTaiBach = records.find((r) => r.definition.unitId === 'P2:van_khuc:tai_bach:2');
    assert.equal(JSON.stringify(vkTaiBach.definition.condition).includes('hoa_ky'), false);
    assert.equal(JSON.stringify(vkTaiBach.definition.condition).includes('dai_hao'), false);
    assert.ok(vkTaiBach.publicContent.conditionVi.includes('gia kỵ'));
  });

  it('compiles cleanly, is RELEASED in live V3 artifact (9/9 approved), and fails closed without authority', () => {
    const loaded = loadPublishedP2SupportingToanThuExplicitExp1Context(REPO_ROOT);
    const invIds = new Set(loaded.inventory.map((i) => i.unitId));
    for (const id of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      assert.equal(invIds.has(id), true, `Missing compiled inventory unit ${id}`);
    }
    assert.equal(loaded.closure.relationCount, 0);
    assert.deepEqual(loaded.closure.cellDisputeIds, []);

    const inputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
    assert.equal(inputs.revisionProblem, null);
    const evaluation = V3_LIBRARY.evaluator.evaluate({ ...inputs, now: Date.now() });
    assert.equal(
      evaluation.records.some((r) => r.starId === tokenOf('P2:kiep_sat:tu_tuc:2')),
      false,
      'Dropped P2:kiep_sat:tu_tuc:2 must not appear in V3 evaluation records',
    );
    for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      const token = tokenOf(unitId);
      const row = evaluation.records.find((r) => r.starId === token);
      assert.ok(row, `Missing evaluation row for ${unitId}`);
      assert.equal(row.eligible, true, `${unitId} must be RELEASED after independent approval`);
      assert.equal(row.checks.integrity, true, `${unitId} integrity must pass`);
      assert.equal(row.checks.regression, true, `${unitId} regression must pass`);
      assert.deepEqual(row.reasons, [], `${unitId} unexpected reasons: ${row.reasons}`);
    }
    assert.equal(defaultV3Release.releasedCount(), V3_COMMITTED_RUNTIME_RELEASED_COUNT);
    assert.ok(V3_COMMITTED_RUNTIME_RELEASED_COUNT >= 1162, `Expected >= 1162 released units, got ${V3_COMMITTED_RUNTIME_RELEASED_COUNT}`);

    const noAuthExec = createPublishedP2Executor(REPO_ROOT, { capability: null });
    for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      const { cast, certainty } = castRealChart(WITNESSES[unitId].positive);
      const denied = noAuthExec(cast.chart, unitId, certainty, {
        underDecision: true,
        calculationIdentity: cast.calculationIdentity,
      });
      assert.equal(denied, null, `${unitId} must fail closed when capability is null`);
      const unlifted = noAuthExec(cast.chart, unitId, certainty, {
        underDecision: false,
        calculationIdentity: cast.calculationIdentity,
      });
      assert.equal(unlifted.result, 'UNRESOLVED', `${unitId} must stay UNRESOLVED without underDecision`);
    }
  });

  it('evaluates APPLIES_UNDER_CONVENTION on real ENGINE_CAST witnesses under live Scope-004 authority, suppresses Level-C, and serves live over HTTP', async (t) => {
    const capability = loadPublishedDomainAuthority(REPO_ROOT);
    assert.ok(capability, 'Live Scope-004 domain authority must load');
    const exec = createPublishedP2Executor(REPO_ROOT, { capability });

    for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      const w = WITNESSES[unitId];
      const pos = castRealChart(w.positive);
      const resPos = exec(pos.cast.chart, unitId, pos.certainty, {
        underDecision: true,
        calculationIdentity: pos.cast.calculationIdentity,
      });
      assert.equal(resPos?.result, 'APPLIES_UNDER_CONVENTION', `${unitId} positive witness must lift`);
      assert.equal(resPos.domainContracts?.lifted, true);
      assert.deepEqual(resPos.conventions, []);

      const neg = castRealChart(w.negative);
      const resNeg = exec(neg.cast.chart, unitId, neg.certainty, {
        underDecision: true,
        calculationIdentity: neg.cast.calculationIdentity,
      });
      assert.equal(resNeg?.result, 'DOES_NOT_APPLY', `${unitId} negative witness must be DOES_NOT_APPLY`);

      if (w.positiveSuu) {
        const posSuu = castRealChart(w.positiveSuu);
        const resSuu = exec(posSuu.cast.chart, unitId, posSuu.certainty, {
          underDecision: true,
          calculationIdentity: posSuu.cast.calculationIdentity,
        });
        assert.equal(resSuu?.result, 'APPLIES_UNDER_CONVENTION', `${unitId} Suu malefic witness must lift`);
      }
      if (w.unresolvedOpp) {
        const opp = castRealChart(w.unresolvedOpp);
        const resOpp = exec(opp.cast.chart, unitId, opp.certainty, {
          underDecision: true,
          calculationIdentity: opp.cast.calculationIdentity,
        });
        assert.equal(resOpp?.result, 'UNRESOLVED', `${unitId} Suu opposite-only Dia Kiep witness must stay UNRESOLVED`);
      }
      if (w.excluded) {
        const ex = castRealChart(w.excluded);
        const resEx = exec(ex.cast.chart, unitId, ex.certainty, {
          underDecision: true,
          calculationIdentity: ex.cast.calculationIdentity,
        });
        assert.equal(resEx?.result, 'EXCLUDED', `${unitId} excluded witness must evaluate EXCLUDED`);
      }
    }

    // Verify canonical v3Runtime cell precedence: explicit EXP-1 unit cleanly suppresses Level-C derived_rule for all 5 upgraded cells, while dropped kiep_sat:tu_tuc keeps Level-C :1 intact.
    const exp1Records = deriveSupportingToanThuExplicitExp1Records(readFileLf);
    const artifact = JSON.parse(readFileLf('backend/src/knowledge/v3Release/v3-release.v1.json'));
    assert.equal(
      artifact.candidates.some((c) => c.candidateId === tokenOf('P2:kiep_sat:tu_tuc:2')),
      false,
      'Dropped P2:kiep_sat:tu_tuc:2 must not exist in v3-release.v1.json',
    );
    const kiepSatLvlC = artifact.candidates.find((c) => c.candidateId === tokenOf('P2:kiep_sat:tu_tuc:1'));
    assert.ok(kiepSatLvlC && kiepSatLvlC.publication === 'released', 'Level-C P2:kiep_sat:tu_tuc:1 must remain released');

    const exp1AuthItems = exp1Records.map((r) => ({
      candidateId: r.starId,
      publication: 'released',
      contentDigest: r.contentDigest,
      publicContent: r.publicContent,
      provenance: publicProvenance('UNRESOLVED'),
      servedUnder: r.editorialDefinition.servedUnder,
    }));
    const cells = [
      { starId: 'ta_phu', palaceId: 'phu_the', unitId: 'P2:ta_phu:phu_the:2' },
      { starId: 'huu_bat', palaceId: 'phu_the', unitId: 'P2:huu_bat:phu_the:2' },
      { starId: 'van_khuc', palaceId: 'dien_trach', unitId: 'P2:van_khuc:dien_trach:2' },
      { starId: 'van_khuc', palaceId: 'tai_bach', unitId: 'P2:van_khuc:tai_bach:2' },
      { starId: 'van_khuc', palaceId: 'tat_ach', unitId: 'P2:van_khuc:tat_ach:2' },
    ];
    const levelCItems = cells.map(({ starId, palaceId }) => {
      const lvlId = `P2:${starId}:${palaceId}:1`;
      const cand = artifact.candidates.find((c) => c.candidateId === tokenOf(lvlId));
      assert.ok(cand && cand.publication === 'released', `Expected released Level-C record ${lvlId}`);
      return {
        ...cand,
        servedUnder: { decisions: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'] },
      };
    });

    const interpreter = createV3Interpreter([...levelCItems, ...exp1AuthItems], {
      root: REPO_ROOT,
      capability,
    });

    for (const { starId, palaceId, unitId } of cells) {
      const out = interpreter.interpret(WITNESSES[unitId].positive, { starId, palaceId });
      assert.equal(out.availability, 'released', `Expected released explicit reading for ${starId}:${palaceId}`);
      assert.ok(out.interpretations.length >= 1);
      assert.equal(
        out.interpretations.some((item) => item.regime === 'derived_rule'),
        false,
        `Level-C derived_rule must be suppressed for ${starId}:${palaceId}`,
      );
    }

    // Verify live defaultV3Release and HTTP route serve all 9 released EXP-1 units and suppress Level-C derived_rule for all 5 upgraded cells.
    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 100 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const endpoint = `http://127.0.0.1:${server.address().port}/api/released-interpretations/v3`;

    for (const unitId of SUPPORTING_TOAN_THU_EXPLICIT_EXP1_UNIT_IDS) {
      const w = WITNESSES[unitId];
      const trace = defaultV3Release.interpretIdentified(w.positive, { starId: w.starId, palaceId: w.palaceId });
      assert.equal(trace.response.availability, 'released', `Live defaultV3Release must serve ${unitId}`);
      assert.ok(trace.served.some((row) => row.unitId === unitId), `Expected live served unit ${unitId}`);
      assert.equal(
        trace.response.interpretations.some((item) => item.regime === 'derived_rule'),
        false,
        `Live defaultV3Release must suppress Level-C derived_rule for ${unitId}`,
      );

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: w.positive, selection: { starId: w.starId, palaceId: w.palaceId } }),
      });
      assert.equal(res.status, 200, `HTTP 200 expected for ${unitId}`);
      const body = await res.json();
      assert.equal(body.availability, 'released', `HTTP availability released expected for ${unitId}`);
      assert.ok(body.interpretations.length >= 1);
      assert.equal(
        body.interpretations.some((item) => item.regime === 'derived_rule'),
        false,
        `HTTP response must suppress Level-C derived_rule for ${unitId}`,
      );

      // Verify Level-C derived_rule stays suppressed on host-present negative and opposite-only UNRESOLVED charts too.
      const negTrace = defaultV3Release.interpretIdentified(w.negative, { starId: w.starId, palaceId: w.palaceId });
      assert.equal(
        negTrace.response.interpretations.some((item) => item.regime === 'derived_rule'),
        false,
        `Live defaultV3Release must suppress Level-C derived_rule on negative witness for ${unitId}`,
      );
      if (w.unresolvedOpp) {
        const oppTrace = defaultV3Release.interpretIdentified(w.unresolvedOpp, { starId: w.starId, palaceId: w.palaceId });
        assert.equal(oppTrace.response.availability, 'not_evaluable', `Opposite-only Dia Kiep witness must be not_evaluable for ${unitId}`);
        assert.deepEqual(oppTrace.response.interpretations, [], `Opposite-only Dia Kiep witness must serve zero interpretations for ${unitId}`);
      }
      if (w.excluded) {
        const exTrace = defaultV3Release.interpretIdentified(w.excluded, { starId: w.starId, palaceId: w.palaceId });
        assert.equal(
          exTrace.response.interpretations.some((item) => item.regime === 'derived_rule'),
          false,
          `Live defaultV3Release must suppress Level-C derived_rule on excluded witness for ${unitId}`,
        );
      }
    }

    assert.equal(V3_SUPPORTING_TOAN_THU_EXPLICIT_EXP1_REGISTRATIONS.length, 1);
  });
});
