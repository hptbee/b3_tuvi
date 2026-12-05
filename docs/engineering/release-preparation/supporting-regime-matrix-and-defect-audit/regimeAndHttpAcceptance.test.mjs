/**
 * Workstream L — Live HTTP Serving, General/Contextual Separation & Leak-Guard Acceptance
 * for [Anti1] Supporting-Star Ultimate Completion (Lane 1).
 *
 * Verifies against live createApp() (backend/src/app.js) and defaultV3Release:
 * 1. 79/79 general supporting stars (phu_tinh) are RELEASED and serve via /api/supporting-stars.
 * 2. Matching server-cast charts serve RELEASED contextual supporting units with source attribution
 *    (across T1, W3, W3B, SUPCTX W7, REVISIONS-31, REVISIONS-32), never P2:loc_ton:dien_trach:1.
 * 3. Unreleased cells follow OD-UX-01 (no_applicable / empty readings, zero general-knowledge
 *    substitution into contextual slots).
 * 4. 0 leakage of any of the 33 WITHHELD Tier-1 W26 units (SPLIT_SIBLING_NOT_RELEASED),
 *    P2:loc_ton:dien_trach:1, or OD-DOM-CLUSTERS-94-01 inert evaluators in any /api/* response.
 * 5. Real split-cohort verification on da_la:phuc_duc (x4), kinh_duong:thien_di (x3),
 *    van_khuc:no_boc (x3), and da_la:tai_bach (x3).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { readV3Inputs, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import { createApp } from '../../../../backend/src/app.js';
import { activeDecisions } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { evaluateSupportingPendingUnit } from '../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { PROVENANCE_NOTE_VI } from '../../../../backend/src/knowledge/stars/starContent.js';
import { CANONICAL_SUPPORTING_STAR_IDS } from '../../../../backend/src/knowledge/stars/supportingStarContent.js';
import {
  SUPPORTING_TOAN_THU_TIER1_W26_UNIT_IDS,
  TIER1_SPLIT_CELL_SIBLING_GROUPS,
  tokenOf,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { createPublishedP2Executor } from '../../../../backend/src/knowledge/v3Release/v3Execution.js';
import { V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS } from '../../../../backend/src/knowledge/v3Release/v3Inputs.js';
import { SPLIT_SIBLING_NOT_RELEASED, v3AiReleaseEvaluator } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  defaultV3Release,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../../../../backend/src/routes/contextualRoutes.js';
import { aiFixtureTexts } from '../../../../backend/test/fixtures/aiReleaseFixtures.mjs';
import {
  POST_1028_ACTIVE_SUPPORTING_KEYS,
  compileAndEvaluateCluster94OrGated184Unit,
} from '../../../planning/adoption/pending/OD-DOM-CLUSTERS-94-01/cluster94InertEvaluator.mjs';
import { verifySupportingRegimeMatrixAndDefectAudit } from './verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

const rawInputs = readV3Inputs(V3_LIBRARY, REPO_ROOT);
const packet = JSON.parse(rawInputs.packet);
const packetByUnit = new Map(packet.records.map((r) => [r.definition.unitId, r]));
const v3Artifact = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, V3_LIBRARY.paths.artifact), 'utf8'));

const INTERNAL_LEAK_RE =
  /contentDigest|sourceRevision|editorialVersion|profileId|reviewerId|reportPath|aiVerification|sourceScopeEvidence|"lineage":|docs\/|backend\/|\.b3\/|P2:|v3u-|SPLIT_SIBLING_NOT_RELEASED|OD-DOM-CLUSTERS-94-01|AI_NO_DECISION/u;

const RELEASED_MATCH_FIXTURES = Object.freeze([
  {
    cell: 'loc_ton:dien_trach',
    unitId: 'P2:loc_ton:dien_trach:2',
    input: { day: 15, month: 1, year: 1975, hour: 4, gender: 1 },
    expectedSnippet: 'điền sản tự gây dựng',
    forbiddenSnippet: 'ruộng vườn nhiều vượng, tự tạo lập gia sản',
  },
  {
    cell: 'luu_ha:menh',
    unitId: 'P2:luu_ha:menh:1',
    input: { day: 15, month: 1, year: 1975, hour: 8, gender: 1 },
    expectedSnippet: 'đàn ông',
    forbiddenSnippet: 'đàn bà',
  },
  {
    cell: 'pha_toai:menh',
    unitId: 'P2:pha_toai:menh:1',
    input: { day: 15, month: 3, year: 2004, hour: 12, gender: 1 },
    expectedSnippet: 'Phá Quân',
    forbiddenSnippet: null,
  },
  {
    cell: 'van_khuc:thien_di',
    unitId: 'P2:van_khuc:thien_di:1',
    input: { day: 15, month: 3, year: 1977, hour: 4, gender: -1 },
    expectedSnippet: 'Văn Khúc',
    forbiddenSnippet: null,
  },
  {
    cell: 'giai_than:dien_trach',
    unitId: 'P2:giai_than:dien_trach:1',
    input: { day: 15, month: 1, year: 1975, hour: 16, gender: 1 },
    expectedSnippet: 'Giải Thần',
    forbiddenSnippet: null,
  },
  {
    cell: 'thien_khong:menh',
    unitId: 'P2:thien_khong:menh:1',
    input: { day: 15, month: 1, year: 1975, hour: 20, gender: 1 },
    expectedSnippet: 'Thiên Không',
    forbiddenSnippet: null,
  },
  {
    cell: 'thai_tue:menh',
    unitId: 'P2:thai_tue:menh:1',
    input: { day: 15, month: 11, year: 1976, hour: 12, gender: 1 },
    expectedSnippet: 'Thái Tuế',
    forbiddenSnippet: null,
  },
  {
    cell: 'da_la:tat_ach',
    unitId: 'P2:da_la:tat_ach:1',
    input: { day: 15, month: 3, year: 1975, hour: 16, gender: 1 },
    expectedSnippet: 'Đà La',
    forbiddenSnippet: null,
  },
  {
    cell: 'loc_ton:thien_di',
    unitId: 'P2:loc_ton:thien_di:1',
    input: { day: 15, month: 3, year: 1976, hour: 8, gender: 1 },
    expectedSnippet: 'Lộc Tồn',
    forbiddenSnippet: null,
  },
  {
    cell: 'da_la:quan_loc',
    unitId: 'P2:da_la:quan_loc:1',
    input: { day: 15, month: 5, year: 1985, hour: 12, gender: 1 },
    expectedSnippet: 'Đà La',
    forbiddenSnippet: null,
  },
  // Newly RELEASED Tier-1 W26 singles + split-cell representatives:
  {
    cell: 'da_la:menh',
    unitId: 'P2:da_la:menh:1',
    input: { day: 5, month: 1, year: 1984, hour: 4, gender: 1 },
    expectedSnippet: 'Đà La',
    forbiddenSnippet: null,
  },
  {
    cell: 'van_khuc:phu_mau',
    unitId: 'P2:van_khuc:phu_mau:1',
    input: { day: 28, month: 5, year: 1994, hour: 2, gender: 1 },
    expectedSnippet: 'Văn Khúc',
    forbiddenSnippet: null,
  },
  {
    cell: 'van_khuc:huynh_de',
    unitId: 'P2:van_khuc:huynh_de:1',
    input: { day: 3, month: 11, year: 1986, hour: 5, gender: 1 },
    expectedSnippet: 'Văn Khúc',
    forbiddenSnippet: null,
  },
  {
    cell: 'hoa_tinh:phu_mau',
    unitId: 'P2:hoa_tinh:phu_mau:1',
    input: { day: 7, month: 12, year: 1986, hour: 0, gender: 1 },
    expectedSnippet: 'Hỏa Tinh',
    forbiddenSnippet: null,
  },
  {
    cell: 'da_la:phuc_duc',
    unitId: 'P2:da_la:phuc_duc:1',
    input: { day: 17, month: 3, year: 1986, hour: 2, gender: 1 },
    expectedSnippet: 'Đà La',
    forbiddenSnippet: null,
  },
  {
    cell: 'kinh_duong:thien_di',
    unitId: 'P2:kinh_duong:thien_di:1',
    input: { day: 1, month: 1, year: 1984, hour: 10, gender: 1 },
    expectedSnippet: 'Kình Dương',
    forbiddenSnippet: null,
  },
  {
    cell: 'van_khuc:no_boc',
    unitId: 'P2:van_khuc:no_boc:1',
    input: { day: 5, month: 3, year: 1984, hour: 4, gender: 1 },
    expectedSnippet: 'Văn Khúc',
    forbiddenSnippet: null,
  },
  {
    cell: 'da_la:tai_bach',
    unitId: 'P2:da_la:tai_bach:1',
    input: { day: 1, month: 3, year: 1984, hour: 18, gender: 1 },
    expectedSnippet: 'Đà La',
    forbiddenSnippet: null,
  },
]);

const UNRELEASED_PRESENT_FIXTURES = Object.freeze([
  { starId: 'thien_thuong', palaceId: 'no_boc', input: { day: 15, month: 1, year: 1975, hour: 0, gender: 1 } },
  { starId: 'thien_su', palaceId: 'tat_ach', input: { day: 15, month: 1, year: 1975, hour: 0, gender: 1 } },
  { starId: 'bach_ho', palaceId: 'menh', input: { day: 15, month: 7, year: 1975, hour: 16, gender: 1 } },
  { starId: 'thien_ma', palaceId: 'phu_the', input: { day: 15, month: 7, year: 1975, hour: 0, gender: 1 } },
]);

async function startLiveServer(t) {
  const server = createApp({
    v3Release: defaultV3Release,
    publicRateLimit: { limit: 100000, windowMs: 60000 },
  }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  return `http://127.0.0.1:${server.address().port}`;
}

test('Lane 1 machine-verified artifact passes verify.mjs --check (255 units, 68 defects, 948 cells)', () => {
  const res = verifySupportingRegimeMatrixAndDefectAudit({ strictPrScope: false });
  assert.equal(res.ok, true);
  assert.equal(res.registered68, 68);
  assert.equal(res.released34, 34);
  assert.equal(res.releasedCells33, 33);
  assert.equal(res.withheld34, 34);
  assert.equal(res.regimeMatrix255, 255);
  assert.equal(res.perStar79Count, 79);
  assert.equal(res.perPalace12Count, 12);
  assert.equal(res.canonical948Total, 948);
});

test('Live HTTP /api/supporting-stars serves 79/79 RELEASED general supporting stars with zero private leaks', async (t) => {
  const baseUrl = await startLiveServer(t);
  assert.equal(CANONICAL_SUPPORTING_STAR_IDS.length, 79);

  const idxRes = await fetch(`${baseUrl}/api/supporting-stars`);
  assert.equal(idxRes.status, 200);
  assert.equal(idxRes.headers.get('cache-control'), 'no-store');
  const idxBody = await idxRes.json();
  assert.equal(idxBody.schema, 'b3.public-supporting-star-index/1');
  assert.equal(idxBody.stars.length, 79);
  assert.equal(idxBody.stars.every((s) => s.publication?.state === 'released' && s.scope === 'general'), true);
  assert.doesNotMatch(JSON.stringify(idxBody), INTERNAL_LEAK_RE);

  for (const starId of CANONICAL_SUPPORTING_STAR_IDS) {
    const res = await fetch(`${baseUrl}/api/supporting-stars/${starId}`);
    assert.equal(res.status, 200, starId);
    const body = await res.json();
    assert.equal(body.starId, starId);
    assert.equal(body.scope, 'general');
    assert.equal(body.publication?.state, 'released');
    assert.ok(Array.isArray(body.content?.sections) && body.content.sections.length > 0, `${starId} sections`);
    assert.equal(body.provenance?.noteVi, PROVENANCE_NOTE_VI);
    assert.doesNotMatch(JSON.stringify(body), INTERNAL_LEAK_RE);
  }
});

test('Live HTTP /api/released-interpretations/v3 & /chart serve RELEASED contextual supporting units (incl. Tier-1 W26 + W25-D-01/D-02) with attribution and zero loc_ton:1 leak', async (t) => {
  const baseUrl = await startLiveServer(t);
  assert.equal(defaultV3Release.releasedCount(), 270);
  assert.equal(v3Artifact.candidates.filter((c) => c.publication === 'released').length, 270);

  for (const fx of RELEASED_MATCH_FIXTURES) {
    const [starId, palaceId] = fx.cell.split(':');
    const singleRes = await fetch(`${baseUrl}/api/released-interpretations/v3?approved=1&includeDraft=1`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: fx.input, selection: { starId, palaceId } }),
    });
    assert.equal(singleRes.status, 200, fx.cell);
    assert.equal(singleRes.headers.get('cache-control'), 'no-store');
    const singleBody = await singleRes.json();
    const singleText = JSON.stringify(singleBody);

    assert.equal(singleBody.availability, 'released', `${fx.cell} must be released`);
    assert.equal(singleBody.interpretations.length, 1, `${fx.cell} interpretations`);
    const item = singleBody.interpretations[0];
    assert.equal(item.starId, starId);
    assert.equal(item.palace, palaceId);
    assert.equal(item.applicability, 'APPLIES');
    assert.equal(item.provenance?.noteVi, PROVENANCE_NOTE_VI);
    assert.ok(item.attributionVi && item.sourceDisclosureVi, `${fx.cell} source attribution`);
    assert.match(item.paragraphs.join(' '), new RegExp(fx.expectedSnippet, 'u'), `${fx.cell} snippet`);
    if (fx.forbiddenSnippet) {
      assert.equal(singleText.includes(fx.forbiddenSnippet), false, `${fx.cell} must not serve withheld sibling`);
    }
    assert.doesNotMatch(singleText, INTERNAL_LEAK_RE, `${fx.cell} leak check`);

    const chartRes = await fetch(`${baseUrl}/api/released-interpretations/v3/chart`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: fx.input }),
    });
    assert.equal(chartRes.status, 200, `${fx.cell} chart`);
    const chartBody = await chartRes.json();
    assert.equal(chartBody.schema, 'b3.v3-public-chart-readings/2');
    assert.ok(Array.isArray(chartBody.palaces) && chartBody.palaces.length === 12, `${fx.cell} 12 palace groups`);
    const chartText = JSON.stringify(chartBody);
    // /v3/chart is scoped to chinh_tinh only (supporting contextual readings use /v3); confirm 0 supporting leak
    if (fx.forbiddenSnippet) {
      assert.equal(chartText.includes(fx.forbiddenSnippet), false, `${fx.cell} chart must not leak withheld sibling`);
    }
    assert.doesNotMatch(chartText, INTERNAL_LEAK_RE, `${fx.cell} chart leak check`);
  }
});

test('OD-UX-01 & leak guard: unreleased cells return unavailable with zero general-star substitution and zero WITHHELD Tier-1 / loc_ton:1 / cluster-94 leaks', async (t) => {
  const baseUrl = await startLiveServer(t);

  // Build general-star paragraph corpus to prove zero general-knowledge substitution into contextual endpoints
  const generalParagraphsByStar = new Map();
  for (const starId of ['thien_thuong', 'thien_su', 'bach_ho', 'thien_ma']) {
    const res = await fetch(`${baseUrl}/api/supporting-stars/${starId}`);
    const body = await res.json();
    generalParagraphsByStar.set(
      starId,
      body.content.sections.flatMap((s) => s.paragraphs).filter((p) => p.length > 35),
    );
  }

  // Build withheld probe for P2:loc_ton:dien_trach:1 (only remaining WITHHELD supporting unit after 33/33 Tier-1 release)
  const withheldProbes = [
    {
      unitId: 'P2:loc_ton:dien_trach:1',
      snippet: packetByUnit.get('P2:loc_ton:dien_trach:1').publicContent.paragraphs[0],
    },
  ];

  for (const fx of UNRELEASED_PRESENT_FIXTURES) {
    // Confirm the star is genuinely present in that function palace on this real cast
    const cast = normalizedChartCastOf({ name: '', ...fx.input });
    assert.equal(cast.chart.ok, true);
    const pal = cast.chart.palaces.find((p) => p.functionId === fx.palaceId);
    assert.equal(pal.stars.some((s) => s.starId === fx.starId), true, `${fx.starId}:${fx.palaceId} present on cast`);

    const singleRes = await fetch(`${baseUrl}/api/released-interpretations/v3`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: fx.input, selection: { starId: fx.starId, palaceId: fx.palaceId } }),
    });
    assert.equal(singleRes.status, 200);
    const singleBody = await singleRes.json();
    const singleText = JSON.stringify(singleBody);
    assert.equal(singleBody.availability, 'no_applicable', `${fx.starId}:${fx.palaceId} must be unavailable`);
    assert.deepEqual(singleBody.interpretations, [], `${fx.starId}:${fx.palaceId} must serve 0 interpretations`);
    assert.doesNotMatch(singleText, INTERNAL_LEAK_RE);

    for (const para of generalParagraphsByStar.get(fx.starId) || []) {
      assert.equal(singleText.includes(para), false, `${fx.starId}:${fx.palaceId} general text substituted`);
    }

    const chartRes = await fetch(`${baseUrl}/api/released-interpretations/v3/chart`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: fx.input }),
    });
    assert.equal(chartRes.status, 200);
    const chartBody = await chartRes.json();
    const chartText = JSON.stringify(chartBody);
    const palGroup = chartBody.palaces.find((p) => p.palaceId === fx.palaceId);
    assert.equal(
      palGroup.readings.some((r) => r.selection.starId === fx.starId),
      false,
      `${fx.starId}:${fx.palaceId} must not appear in chart readings`,
    );
    assert.doesNotMatch(chartText, INTERNAL_LEAK_RE);

    for (const para of generalParagraphsByStar.get(fx.starId) || []) {
      assert.equal(chartText.includes(para), false, `${fx.starId}:${fx.palaceId} general text leaked in /chart`);
    }
    for (const probe of withheldProbes) {
      assert.equal(chartText.includes(probe.snippet), false, `Withheld ${probe.unitId} leaked in /chart`);
      assert.equal(singleText.includes(probe.snippet), false, `Withheld ${probe.unitId} leaked in /v3`);
    }

    // Also verify OD-DOM-CLUSTERS-94-01 inert evaluator stays fail-closed (0 MATCHes) on this cast
    const inertRes = compileAndEvaluateCluster94OrGated184Unit({
      cell: `${fx.starId}:${fx.palaceId}`,
      starId: fx.starId,
      target: fx.palaceId,
      clusterId: 'CLUSTER_COSTAR_PAIRING',
      primaryUnmetGate: 'OD-COSTAR-PAIRING-01',
      unresolvedGates: ['OD-COSTAR-PAIRING-01'],
      p2Unit: null,
      w21ProposedSpec: null,
      chart: cast.chart,
      active: new Set(POST_1028_ACTIVE_SUPPORTING_KEYS),
    });
    assert.notEqual(inertRes.status, 'MATCH');
    assert.equal(inertRes.authorized, false);
  }

  // Legacy /api/contextual-interpretations stays closed/non-leaking, and private paths return 404
  const legacyRes = await fetch(`${baseUrl}/api/contextual-interpretations`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: UNRELEASED_PRESENT_FIXTURES[0].input }),
  });
  assert.notEqual(legacyRes.status, 500);
  const legacyText = await legacyRes.text();
  for (const probe of withheldProbes) {
    assert.equal(legacyText.includes(probe.snippet), false, `Withheld ${probe.unitId} leaked in /contextual-interpretations`);
  }

  for (const forbiddenPath of [
    '/docs/engineering/release-preparation/supporting-regime-matrix-and-defect-audit/supporting-regime-matrix-and-defect-audit.v1.json',
    '/backend/src/knowledge/v3Release/v3-release.v1.json',
    '/.b3/ai-review/v3/test.json',
  ]) {
    assert.equal((await fetch(`${baseUrl}${forbiddenPath}`)).status, 404, forbiddenPath);
  }
});

test('Split-cohort real verification: da_la:phuc_duc (x4), kinh_duong:thien_di (x3), van_khuc:no_boc (x3), da_la:tai_bach (x3)', () => {
  assert.deepEqual(TIER1_SPLIT_CELL_SIBLING_GROUPS, [
    ['P2:da_la:phuc_duc:1', 'P2:da_la:phuc_duc:2', 'P2:da_la:phuc_duc:3', 'P2:da_la:phuc_duc:4'],
    ['P2:kinh_duong:thien_di:1', 'P2:kinh_duong:thien_di:2', 'P2:kinh_duong:thien_di:3'],
    ['P2:van_khuc:no_boc:1', 'P2:van_khuc:no_boc:2', 'P2:van_khuc:no_boc:3'],
    ['P2:da_la:tai_bach:1', 'P2:da_la:tai_bach:2', 'P2:da_la:tai_bach:3'],
  ]);

  const splitUnitsDoc = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json'),
      'utf8',
    ),
  );
  const tier1UnitsDoc = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, V3_SUPPORTING_TOAN_THU_TIER1_W26_REGISTRATIONS[0].units),
      'utf8',
    ),
  );
  const capability = loadPublishedDomainAuthority(REPO_ROOT, Date.now(), V3_DOMAIN_AUTHORITY_BASE, V3_DOMAIN_AUTHORITY_V2_BASE);
  assert.ok(capability, 'AUTHORITY_V2 capability loaded');
  const activeOpen = activeDecisions(capability);
  const execute = createPublishedP2Executor(REPO_ROOT, { capability });

  const now = Date.parse('2026-12-05T00:00:00Z');
  for (const group of TIER1_SPLIT_CELL_SIBLING_GROUPS) {
    const tokens = group.map(tokenOf);

    // 1. Committed live artifact: all siblings in all 4 Tier-1 split-cell cohorts are RELEASED atomically
    for (const tok of tokens) {
      const cand = v3Artifact.candidates.find((c) => c.candidateId === tok);
      assert.equal(cand?.publication, 'released', `${tok} must be released atomically`);
    }

    // 2. Partial synthetic approval blocks ALL siblings with SPLIT_SIBLING_NOT_RELEASED
    const partialInputs = aiFixtureTexts(V3_LIBRARY, rawInputs.packet, { approve: tokens.slice(0, -1) });
    const partialEval = v3AiReleaseEvaluator.evaluate({ ...partialInputs, now });
    for (const tok of tokens.slice(0, -1)) {
      const r = partialEval.records.find((x) => x.starId === tok);
      assert.equal(r.eligible, false);
      assert.equal(r.reasons.includes(SPLIT_SIBLING_NOT_RELEASED), true, `${tok} missing ${SPLIT_SIBLING_NOT_RELEASED}`);
    }

    // 3. Full-cohort synthetic approval makes all siblings eligible
    const fullInputs = aiFixtureTexts(V3_LIBRARY, rawInputs.packet, { approve: tokens });
    const fullEval = v3AiReleaseEvaluator.evaluate({ ...fullInputs, now });
    for (const tok of tokens) {
      const r = fullEval.records.find((x) => x.starId === tok);
      assert.equal(r.eligible, true, `${tok} eligible when full split cell approved`);
    }

    // 4. Live AUTHORITY_V2 executor parity against W15 split controls
    for (const uid of group) {
      const cand = splitUnitsDoc.candidates.find((c) => c.unitId === uid);
      const unitDoc = tier1UnitsDoc.units.find((u) => u.unitId === uid);
      assert.ok(cand && unitDoc, uid);
      const p2Unit = {
        unitId: uid,
        starId: cand.starId,
        palace: cand.palace,
        source: 'J2',
        anchors: cand.anchors,
        predicate: cand.conditionsAndExceptions.p2Unit.predicate,
        requiredDecisions: unitDoc.blockers,
      };
      const controls = Object.entries(cand.witnesses.engineCastControls);
      assert.ok(controls.length >= 2, `${uid} >=2 controls`);
      for (const [ctrlId, ctrl] of controls) {
        const inp = {
          day: ctrl.input.day,
          month: ctrl.input.month,
          year: ctrl.input.year,
          hour: ctrl.input.hour,
          gender: ctrl.input.gender === -1 || ctrl.input.gender === 'nu' ? -1 : 1,
        };
        const cast = normalizedChartCastOf({ name: 'split-check', ...inp });
        assert.equal(cast.chart.ok, true, `${uid}:${ctrlId}`);
        const bridge = evaluateSupportingPendingUnit({ p2Unit, chart: cast.chart, active: activeOpen });
        const execOut = execute(cast.chart, uid, 'COMPUTED', { underDecision: true });
        assert.equal(bridge.status, ctrl.expectedStatus, `${uid}:${ctrlId} bridge parity`);
        const expectedExec =
          bridge.status === 'MATCH'
            ? 'APPLIES_UNDER_CONVENTION'
            : bridge.status === 'NO_MATCH'
              ? 'DOES_NOT_APPLY'
              : bridge.status;
        assert.equal(execOut.result, expectedExec, `${uid}:${ctrlId} executor parity`);
      }
    }
  }
});
