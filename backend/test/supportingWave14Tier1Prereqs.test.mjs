import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { activeDecisions } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { loadSupportingBrightnessProfile } from '../src/knowledge/semantics/domainContracts/supBr.js';
import { SUPGRP_DECISION_KEY } from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { SUPSET_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/supSet.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { personalPredictionHits } from '../src/knowledge/semantics/personalPrediction.js';
import { canonicalJson, sha256Hex } from '../src/knowledge/stars/starContent.js';
import { EDITORIAL_FIELDS, digestOf, rightsWordingIn, validPublicEditorial } from '../src/knowledge/v3Release/v3Content.js';
import { cohortRecords, namedStars } from '../src/knowledge/v3Release/v3Inputs.js';
import { V3_DOMAIN_AUTHORITY_V2_BASE, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { V3_LIBRARY, V3_PATHS, deriveV3Release, readV3Inputs, readV3Text, v3CheckProblems } from '../scripts/buildV3Release.mjs';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  BATCH_K1_RIGHTS_GATED_UNIT_IDS,
  BUNDLED_MULTI_REGIME_UNIT_IDS,
  OUTPUT_JSON_REL,
  OUTPUT_README_REL,
  computeWave14Tier1StagedBatches,
  sha256Lf,
} from '../../docs/engineering/release-preparation/supporting-wave14-tier1-batches/build-and-verify.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lf = (s) => String(s).replaceAll('\r\n', '\n');

const LIVE_CAP = loadPublishedDomainAuthority(ROOT);
const LIVE_ACTIVE = activeDecisions(LIVE_CAP);
const ALL_SIMULATED_ACTIVE = new Set(SUPPORTING_REACHABLE_DECISION_KEYS);
const SUPBR_PROFILE = loadSupportingBrightnessProfile();

let cachedComputed = null;
function getComputed() {
  if (!cachedComputed) {
    cachedComputed = computeWave14Tier1StagedBatches(ROOT, { cachedAuthority: LIVE_CAP });
  }
  return cachedComputed;
}

function makeZoneChart({ target = 'menh', branchId = 1, host = [], opp = [], tri1 = [], tri2 = [], gender = 1 }) {
  const oppBranch = ((branchId - 1 + 6) % 12) + 1;
  const tri1Branch = ((branchId - 1 + 4) % 12) + 1;
  const tri2Branch = ((branchId - 1 + 8) % 12) + 1;
  const otherFuncs = ['thien_di', 'tai_bach', 'quan_loc', 'dien_trach'].filter((f) => f !== target);
  return {
    input: { gender },
    palaces: [
      { functionId: target, branchId, stars: host.map((starId) => ({ starId })) },
      { functionId: otherFuncs[0], branchId: oppBranch, stars: opp.map((starId) => ({ starId })) },
      { functionId: otherFuncs[1], branchId: tri1Branch, stars: tri1.map((starId) => ({ starId })) },
      { functionId: otherFuncs[2], branchId: tri2Branch, stars: tri2.map((starId) => ({ starId })) },
    ],
  };
}

test('W14-B-01: v3Inputs.js namedStars() collects supgrp_cohost.stars and cohortRecords() validates matching vs mismatched/unlisted cohostStarIds with zero V3 digest drift', () => {
  // 1. Direct namedStars() unit checks
  const pred = {
    op: 'and',
    items: [
      { op: 'star_present', target: 'huynh_de', starId: 'van_khuc' },
      { op: 'supgrp_cohost', target: 'huynh_de', stars: ['van_xuong', 'van_khuc'] },
      { op: 'other_op', stars: ['ignored_star'], starIds: ['ta_phu', 123, null] },
    ],
  };
  const stars = namedStars([pred, null]);
  assert.deepEqual([...stars].sort(), ['ta_phu', 'van_khuc', 'van_xuong']);

  // 2. End-to-end cohortRecords() validation using synthetic supgrp_cohost units & cohort
  // Read committed Wave 14 staged batches JSON directly so W14-B-01 namedStars/cohortRecords verification stays active even after scope-003 PR 2 adoption
  const payload = JSON.parse(fs.readFileSync(path.join(ROOT, OUTPUT_JSON_REL), 'utf8'));
  const k2Units = payload.stagedWaves.wave14C.candidates;
  assert.equal(k2Units.length, 2);

  const j2Path = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
  const j2Raw = lf(fs.readFileSync(path.join(ROOT, j2Path), 'utf8'));
  const j2Sha = sha256Hex(j2Raw);
  const j2Line568 = j2Raw.split('\n')[568 - 1];
  const j2Line568Sha = sha256Hex(j2Line568);

  const syntheticUnitsPath = 'synthetic/supgrp-k2-units.json';
  const syntheticCohortPath = 'synthetic/supgrp-k2-cohort.json';

  const unitsPayload = {
    units: k2Units.map((c) => ({
      unitId: c.unitId,
      starId: c.starId,
      palace: c.palace,
      clause: j2Line568,
      encodeStatus: 'READY',
      blockers: [],
      status: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
      locator: {
        source: 'J2',
        path: j2Path,
        line: 568,
        endLine: 568,
        lfLineSha256: j2Line568Sha,
        lfSpanSha256: j2Line568Sha,
      },
      condition: c.conditionsAndExceptions.p2Unit.predicate,
      exclusion: null,
      conventions: [],
      alternatives: [],
      valence: 'FAVOURABLE',
      domains: ['KIN'],
      timing: null,
      nature: null,
    })),
    relations: [],
  };
  const unitsText = JSON.stringify(unitsPayload);
  const unitsSha = sha256Hex(unitsText);

  const makeCohortText = (overrideCohostStarIdsByUnitId = {}) => {
    const cohortObj = {
      schema: 'b3.v3-wave-editorial-candidates/1',
      cohortId: 'synthetic-supgrp-k2-cohort',
      about: 'Synthetic test cohort for v3Inputs namedStars supgrp_cohost.stars validation',
      author: 'test',
      unitsRef: { path: syntheticUnitsPath, sha256: unitsSha },
      sources: [
        {
          id: 'J2-L568',
          path: j2Path,
          startLine: 568,
          endLine: 568,
          sha256: j2Line568Sha,
          fullFileSha256: j2Sha,
          hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
          original: j2Line568,
          sourceAuthentication: 'UNRESOLVED',
          rights: 'UNRESOLVED',
        },
        {
          id: 'UNITS-FILE',
          path: syntheticUnitsPath,
          sha256: unitsSha,
          hashMethod: 'FULL_FILE_BYTES',
          role: 'source_units',
        },
      ],
      candidates: k2Units.map((c) => {
        const editorial = { ...c.editorial };
        return {
          unitId: c.unitId,
          scope: 'STAR_PLACEMENT',
          anchors: {
            hostStarId: c.starId,
            functionPalaceId: c.palace,
            cohostStarIds: overrideCohostStarIdsByUnitId[c.unitId] ?? c.anchors.cohostStarIds,
            cohostMode: 'NAMED_IN_CONDITION',
          },
          editorialVersion: 1,
          editorial,
          sentenceMap: EDITORIAL_FIELDS.map((field) => ({
            field,
            sha256: digestOf(editorial[field]),
            sourceIds: ['J2-L568', 'UNITS-FILE'],
          })),
        };
      }),
    };
    return JSON.stringify(cohortObj);
  };

  const validCohortText = makeCohortText();
  const validCohortSha = sha256Hex(validCohortText);
  const makeReader = (cohortText) => (p) => {
    if (p === syntheticCohortPath) return cohortText;
    if (p === syntheticUnitsPath) return unitsText;
    return fs.readFileSync(path.join(ROOT, p), 'utf8');
  };

  // Valid matching cohostStarIds (['van_xuong'] for van_khuc and ['van_khuc'] for van_xuong) succeeds
  const records = cohortRecords(makeReader(validCohortText), {
    cohort: syntheticCohortPath,
    cohortSha256: validCohortSha,
    units: syntheticUnitsPath,
    unitsSha256: unitsSha,
    unitIds: k2Units.map((c) => c.unitId),
  });
  assert.equal(records.length, 2);
  assert.deepEqual(records[0].definition.anchors.cohostStarIds, ['van_xuong']);
  assert.deepEqual(records[1].definition.anchors.cohostStarIds, ['van_khuc']);

  // Unlisted/mismatched cohost star ('ta_phu' not in supgrp_cohost.stars) is rejected fail-closed
  const unlistedText = makeCohortText({ 'P2:van_khuc:huynh_de:1': ['ta_phu'] });
  assert.throws(() =>
    cohortRecords(makeReader(unlistedText), {
      cohort: syntheticCohortPath,
      cohortSha256: sha256Hex(unlistedText),
      units: syntheticUnitsPath,
      unitsSha256: unitsSha,
      unitIds: k2Units.map((c) => c.unitId),
    }),
  );

  // Self-cohost (host star listed in cohostStarIds) is rejected fail-closed
  const selfCohostText = makeCohortText({ 'P2:van_khuc:huynh_de:1': ['van_khuc'] });
  assert.throws(() =>
    cohortRecords(makeReader(selfCohostText), {
      cohort: syntheticCohortPath,
      cohortSha256: sha256Hex(selfCohostText),
      units: syntheticUnitsPath,
      unitsSha256: unitsSha,
      unitIds: k2Units.map((c) => c.unitId),
    }),
  );

  // Duplicate cohostStarIds are rejected fail-closed
  const dupCohostText = makeCohortText({ 'P2:van_khuc:huynh_de:1': ['van_xuong', 'van_xuong'] });
  assert.throws(() =>
    cohortRecords(makeReader(dupCohostText), {
      cohort: syntheticCohortPath,
      cohortSha256: sha256Hex(dupCohostText),
      units: syntheticUnitsPath,
      unitsSha256: unitsSha,
      unitIds: k2Units.map((c) => c.unitId),
    }),
  );

  // 3. Zero digest changes across all 248 existing V3 units
  const v3Inputs = readV3Inputs(V3_LIBRARY, ROOT);
  const { artifact: v3Artifact } = deriveV3Release(v3Inputs);
  assert.equal(v3Artifact.candidates.length, 248);
  assert.deepEqual(
    v3CheckProblems(v3Inputs, v3Artifact, readV3Text(ROOT, V3_PATHS.artifact), { root: ROOT }),
    [],
  );
});

test('W14-B-02: supportingPendingEval.js hardens :81 cohostStarIds default from unit.anchors, :170 Kleene order, and :248 explicit source check fail-closed', () => {
  // 1. (:81) cohostStarIds default from p2Unit.anchors (both anchors.cohostStarIds and anchors.stars) and opts.anchors
  const cohostChart = makeZoneChart({ target: 'tai_bach', branchId: 2, host: ['ta_phu', 'huu_bat'] });

  for (const anchorsShape of [
    { hostStarId: 'ta_phu', functionPalaceId: 'tai_bach', cohostStarIds: ['huu_bat'] },
    { stars: [{ starId: 'ta_phu', role: 'host' }, { starId: 'huu_bat', role: 'cohost' }] },
  ]) {
    const jiWithAnchorsDefault = evaluateSupportingPendingUnit({
      p2Unit: {
        starId: 'ta_phu',
        anchors: anchorsShape,
        requiredDecisions: [SUPSET_DECISION_KEYS.SUP_JI, DK.SUP_ZONE],
        predicate: {
          op: 'and',
          items: [
            { op: 'supgrp_cohost', target: 'tai_bach', stars: ['ta_phu', 'huu_bat'] },
            { op: 'supset_ji', target: 'tai_bach', verb: 'gia', mode: 'condition' },
          ],
        },
      },
      chart: cohostChart,
      active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(jiWithAnchorsDefault.status, 'NO_MATCH');
    assert.deepEqual(jiWithAnchorsDefault.reasons, ['SELF_EXCLUDED']);

    const zoneWithAnchorsDefault = evaluateSupportingPendingUnit({
      p2Unit: {
        starId: 'ta_phu',
        anchors: anchorsShape,
        requiredDecisions: [SUPGRP_DECISION_KEY, DK.SUP_ZONE, DK.SUP_EX1],
        predicate: {
          op: 'and',
          items: [
            { op: 'supgrp_cohost', target: 'tai_bach', stars: ['ta_phu', 'huu_bat'] },
            { op: 'supctx_zone_tail', target: 'tai_bach', verb: 'gia', tailStars: ['huu_bat'], mode: 'exclusion' },
          ],
        },
      },
      chart: cohostChart,
      active: ALL_SIMULATED_ACTIVE,
    });
    assert.equal(zoneWithAnchorsDefault.status, 'MATCH');
    assert.equal(zoneWithAnchorsDefault.leaves[1].reason, 'SELF_EXCLUDED_TAIL');
  }

  // Malformed or null cohostStarIds / anchors fail closed INVALID_COHOST_STARS
  for (const badAnchors of [
    null,
    'bad',
    [],
    { cohostStarIds: null },
    { cohostStarIds: 'huu_bat' },
    { cohostStarIds: [''] },
    { stars: null },
    { stars: [{}] },
  ]) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: {
        starId: 'ta_phu',
        anchors: badAnchors,
        requiredDecisions: [SUPSET_DECISION_KEYS.SUP_JI, DK.SUP_ZONE],
        predicate: {
          op: 'and',
          items: [{ op: 'supset_ji', target: 'tai_bach', verb: 'gia', mode: 'condition' }],
        },
      },
      chart: cohostChart,
      active: ALL_SIMULATED_ACTIVE,
    });
    assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['INVALID_COHOST_STARS'] });
  }

  // 2. (:170) Kleene conjunction order: condition-side NO_MATCH dominates semantic UNRESOLVED regardless of leaf order
  const chartUnresAndNoMatch = makeZoneChart({
    target: 'dien_trach',
    branchId: 5,
    host: ['van_xuong'],
    opp: ['ta_phu'],
    gender: -1,
  });
  const unresFirstUnit = {
    starId: 'van_xuong',
    requiredDecisions: [SUPSET_DECISION_KEYS.SUP_JI, DK.SUP_ZONE],
    predicate: {
      op: 'and',
      items: [
        { op: 'supset_ji', target: 'dien_trach', verb: 'hoi', mode: 'condition' }, // UNRESOLVED (HOI_OUTSIDE_HOST)
        { op: 'native_sex', sex: 'male' }, // NO_MATCH (GENDER_MISMATCH:female)
      ],
    },
  };
  const noMatchFirstUnit = {
    ...unresFirstUnit,
    predicate: {
      op: 'and',
      items: [...unresFirstUnit.predicate.items].reverse(),
    },
  };
  const evalUnresFirst = evaluateSupportingPendingUnit({
    p2Unit: unresFirstUnit,
    chart: chartUnresAndNoMatch,
    active: ALL_SIMULATED_ACTIVE,
  });
  const evalNoMatchFirst = evaluateSupportingPendingUnit({
    p2Unit: noMatchFirstUnit,
    chart: chartUnresAndNoMatch,
    active: ALL_SIMULATED_ACTIVE,
  });
  assert.deepEqual(evalUnresFirst, { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] });
  assert.deepEqual(evalNoMatchFirst, { status: 'NO_MATCH', reasons: ['GENDER_MISMATCH:female'] });

  // Under kleeneOrder: true, inline EXCLUDED also dominates earlier semantic UNRESOLVED
  const chartUnresAndExcluded = makeZoneChart({
    target: 'dien_trach',
    branchId: 9,
    host: ['van_xuong', 'linh_tinh'],
    opp: ['thien_ma'],
  });
  const unresBeforeExclUnit = {
    starId: 'van_xuong',
    requiredDecisions: [SUPSET_DECISION_KEYS.SUP_JI, DK.SUP_ZONE, DK.SUP_EX1],
    predicate: {
      op: 'and',
      items: [
        { op: 'star_present', target: 'dien_trach', starId: 'van_xuong' },
        { op: 'supset_ji', target: 'dien_trach', verb: 'hoi', mode: 'condition' },
        { op: 'supctx_zone_tail', target: 'dien_trach', verb: 'gia', tailStars: ['linh_tinh'] },
      ],
    },
  };
  const kleeneExclRes = evaluateSupportingPendingUnit({
    p2Unit: unresBeforeExclUnit,
    chart: chartUnresAndExcluded,
    active: ALL_SIMULATED_ACTIVE,
    kleeneOrder: true,
  });
  assert.equal(kleeneExclRes.status, 'EXCLUDED');
  assert.deepEqual(kleeneExclRes.reasons, ['SUP_EX1_ADVERSE_TAIL_IN_HOST']);

  // Gate/validation UNRESOLVED is never masked by a later NO_MATCH leaf in 'and' or a MATCH leaf in 'or'
  const gateBeforeNoMatch = evaluateSupportingPendingUnit({
    p2Unit: {
      starId: 'kinh_duong',
      source: 'W1_NAJ',
      requiredDecisions: [DK.SUP_BR],
      predicate: {
        op: 'and',
        items: [
          { op: 'brightness', target: 'menh', star: 'kinh_duong', grades: ['入廟'] }, // PROFILE_NOT_BOUND
          { op: 'star_present', target: 'menh', starId: 'absent_star' }, // NO_MATCH
        ],
      },
    },
    chart: makeZoneChart({ target: 'menh', branchId: 2, host: ['kinh_duong'] }),
    active: ALL_SIMULATED_ACTIVE,
    profile: SUPBR_PROFILE,
  });
  assert.deepEqual(gateBeforeNoMatch, { status: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] });

  const gateInsideOrWithMatch = evaluateSupportingPendingUnit({
    p2Unit: {
      starId: 'kinh_duong',
      requiredDecisions: [],
      predicate: {
        op: 'or',
        items: [
          { op: 'star_present', target: 'menh', starId: 'kinh_duong' }, // MATCH
          { op: 'brightness', target: 'menh', star: 'kinh_duong', grades: ['入廟'] }, // P2_DECISION_NOT_ACTIVE:MDC-SUPBR/1#SUP-BR
        ],
      },
    },
    chart: makeZoneChart({ target: 'menh', branchId: 2, host: ['kinh_duong'] }),
    active: new Set(),
    profile: SUPBR_PROFILE,
  });
  assert.deepEqual(gateInsideOrWithMatch, {
    status: 'UNRESOLVED',
    reasons: [`P2_DECISION_NOT_ACTIVE:${DK.SUP_BR}`],
  });

  // 3. (:248) Explicit source check rejects sourceless (under requireExplicitSource) and all non-J2 source carriers fail-closed
  const brChart = makeZoneChart({ target: 'menh', branchId: 2, host: ['kinh_duong'] });
  const baseBrPred = {
    op: 'and',
    items: [{ op: 'brightness', target: 'menh', star: 'kinh_duong', grades: ['入廟'] }],
  };

  // Sourceless unit with requireExplicitSource: true fails closed PROFILE_NOT_BOUND
  const sourcelessStrict = evaluateSupportingPendingUnit({
    p2Unit: {
      starId: 'kinh_duong',
      requiredDecisions: [DK.SUP_BR],
      predicate: baseBrPred,
    },
    chart: brChart,
    active: ALL_SIMULATED_ACTIVE,
    profile: SUPBR_PROFILE,
    requireExplicitSource: true,
  });
  assert.deepEqual(sourcelessStrict, { status: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] });

  // Non-J2 source carriers on p2Unit or opts all fail closed PROFILE_NOT_BOUND
  for (const nonJ2Carrier of [
    { source: undefined },
    { source: null },
    { source: '' },
    { source: 'W1_NAJ' },
    { sourceId: 'W1_NAJ' },
    { sourceFamily: 'TOAN_THU_J1_QA' },
    { originSourceTag: 'TOAN_THU_WIKISOURCE_J1' },
    { sourceProvenance: { sourceId: 'W1_NAJ' } },
    { sourceProvenance: { sourceFamily: 'TOAN_THU_J1_QA' } },
    { locator: { path: 'qing-ku-xu.txt' } },
    { binding: {} },
    { w1Line: 12 },
    { j3Line: 510 },
  ]) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: {
        starId: 'kinh_duong',
        requiredDecisions: [DK.SUP_BR],
        predicate: baseBrPred,
        ...nonJ2Carrier,
      },
      chart: brChart,
      active: ALL_SIMULATED_ACTIVE,
      profile: SUPBR_PROFILE,
    });
    assert.deepEqual(res, { status: 'UNRESOLVED', reasons: ['PROFILE_NOT_BOUND'] });
  }

  // Explicit J2 carriers succeed under requireExplicitSource: true
  for (const j2Carrier of [
    { source: 'J2' },
    { source: 'TOAN_THU_J2' },
    { sourceId: 'TOAN_THU_J2' },
    { sourceProvenance: { sourceId: 'TOAN_THU_J2' } },
  ]) {
    const res = evaluateSupportingPendingUnit({
      p2Unit: {
        starId: 'kinh_duong',
        requiredDecisions: [DK.SUP_BR],
        predicate: baseBrPred,
        ...j2Carrier,
      },
      chart: brChart,
      active: ALL_SIMULATED_ACTIVE,
      profile: SUPBR_PROFILE,
      requireExplicitSource: true,
    });
    assert.equal(res.status, 'MATCH');
  }
});

test('W14-B-03: Wave 14 Tier-1 24 pure-J2 staged batches generator is deterministic, LF-only, self-digested, and strictly INERT/WITHHELD', (t) => {
  if (fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'))) {
    return t.skip('HISTORICAL_SNAPSHOT_DRIFT: OD-SUP-TIER1-01 (scope-003) adopted in #1026 after pre-adoption Wave 14 baseline');
  }
  const { payload, files } = getComputed();
  assert.equal(Object.keys(files).length, 2);

  for (const [relPath, expected] of Object.entries(files)) {
    const abs = path.join(ROOT, relPath);
    const raw = fs.readFileSync(abs, 'utf8');
    assert.equal(raw.includes('\r'), false, `${relPath} must use LF line endings`);
    assert.equal(raw, expected, `${relPath} drifted from deterministic generator output`);
  }

  assert.deepEqual(checkMarkdownFile(path.join(ROOT, OUTPUT_README_REL), ROOT), []);

  const { packageSha256, ...body } = payload;
  assert.equal(packageSha256, sha256Lf(canonicalJson(body)), 'packageSha256 mismatch');
  assert.equal(payload.ownerAuthorized, false);
  assert.equal(payload.publication, 'WITHHELD');
  assert.equal(payload.registeredInV3Release, false);
  assert.equal(payload.interpretationAllowed, false);
  assert.equal(payload.sourceAuthentication, 'UNRESOLVED');
  assert.equal(payload.rights, 'UNRESOLVED');
  assert.equal(payload.authorityBaseline.v2Base, V3_DOMAIN_AUTHORITY_V2_BASE);
  assert.equal(payload.authorityBaseline.scope003Activated, false);
});

test('W14-B-04: Wave 14A (+8, 33->41), Wave 14B (+14, 41->55), Wave 14C (+2, 55->57), 4 multi-regime bundles, and 4 excluded Batch K1 cells pass all provenance, editorial, namedStars, and runtime parity checks', (t) => {
  if (V3_DOMAIN_AUTHORITY_V2_BASE !== '048371b397227c5c585fb26be3c106e1a71eddd7') {
    return t.skip('HISTORICAL_SNAPSHOT_DRIFT: Wave 14 pre-adoption parity generator requires live V2 base 048371b3 (liveUnres==109)');
  }
  const { payload } = getComputed();
  const sum = payload.stagedProgressionSummary;

  assert.equal(sum.baselineReleasedSupportingCells, 33);
  assert.equal(sum.wave14AAfterSupbrCells, 41);
  assert.equal(sum.wave14BAfterSupbrAndSupsetCells, 55);
  assert.equal(sum.wave14CAfterScope003PureJ2Cells, 57);
  assert.equal(sum.excludedBatchK1WsContribCells, 4);
  assert.equal(sum.deferredAfterGateRightsWikisource02Cells, 61);
  assert.equal(sum.pureJ2CandidateCount, 24);
  assert.equal(sum.pureJ2DistinctCellCount, 24);
  assert.equal(sum.pureJ2VerifiedControlCount, 109);
  assert.equal(sum.liveAuthorityMatchCount, 0);
  assert.equal(sum.liveAuthorityUnresolvedCount, 109);
  assert.equal(sum.simulatedScope003ExpectedParityCount, 109);
  assert.equal(sum.simulatedScope003KleeneOrderHardenedParityCount, 109);
  assert.equal(sum.validPublicEditorialCount, 24);
  assert.equal(sum.rightsWordingHitCount, 0);
  assert.equal(sum.personalPredictionHitCount, 0);
  assert.equal(sum.hanCharacterLeakCount, 0);
  assert.equal(sum.snakeCaseLeakCount, 0);

  const { wave14A, wave14B, wave14C } = payload.stagedWaves;
  assert.equal(wave14A.candidateCount, 8);
  assert.equal(wave14A.verifiedControlCount, 33);
  assert.deepEqual(wave14A.cellProgression, { fromCells: 33, deltaCells: 8, toCells: 41 });

  assert.equal(wave14B.candidateCount, 14);
  assert.equal(wave14B.verifiedControlCount, 62);
  assert.deepEqual(wave14B.cellProgression, { fromCells: 41, deltaCells: 14, toCells: 55 });

  assert.equal(wave14C.candidateCount, 2);
  assert.equal(wave14C.verifiedControlCount, 14);
  assert.deepEqual(wave14C.cellProgression, { fromCells: 55, deltaCells: 2, toCells: 57 });
  assert.deepEqual(
    wave14C.candidates.map((c) => c.unitId),
    ['P2:van_khuc:huynh_de:1', 'P2:van_xuong:huynh_de:1'],
  );

  // Verify 4 excluded Batch K1 Khốc-Hư cells under GATE-RIGHTS-WIKISOURCE-02
  assert.equal(payload.excludedByRightsGate.length, 4);
  assert.deepEqual(
    payload.excludedByRightsGate.map((c) => c.unitId),
    [...BATCH_K1_RIGHTS_GATED_UNIT_IDS],
  );
  for (const ex of payload.excludedByRightsGate) {
    assert.equal(ex.publication, 'WITHHELD');
    assert.equal(ex.registeredInV3Release, false);
    assert.equal(ex.rightsLayer, 'WS-CONTRIB');
    assert.equal(ex.blockingGateId, 'GATE-RIGHTS-WIKISOURCE-02');
    assert.equal(ex.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(ex.sourceProvenance.rights, 'UNRESOLVED');
  }

  // Verify all 24 pure-J2 candidates individually
  const j2Path = 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt';
  const j2Text = lf(fs.readFileSync(path.join(ROOT, j2Path), 'utf8'));
  const j2Sha = sha256Lf(j2Text);
  const j2Lines = j2Text.split('\n');

  const all24 = [...wave14A.candidates, ...wave14B.candidates, ...wave14C.candidates];
  assert.equal(all24.length, 24);
  for (const cand of all24) {
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.registeredInV3Release, false);
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.sourceProvenance.sourceId, 'TOAN_THU_J2');
    assert.equal(cand.sourceProvenance.path, j2Path);
    assert.equal(cand.sourceProvenance.fileLfSha256, j2Sha);
    const span = j2Lines.slice(cand.sourceProvenance.line - 1, cand.sourceProvenance.endLine).join('\n');
    assert.equal(cand.sourceProvenance.clause, span);
    assert.equal(cand.sourceProvenance.lfSpanSha256, sha256Lf(span));
    assert.equal(cand.sourceProvenance.sourceAuthentication, 'UNRESOLVED');
    assert.equal(cand.sourceProvenance.rights, 'UNRESOLVED');

    assert.equal(validPublicEditorial(cand.editorial), true);
    assert.equal(rightsWordingIn({ ...cand.editorial, sourceExplanationVi: cand.editorial.detailVi }), false);
    const allProse = [
      ...cand.editorial.paragraphs,
      cand.editorial.conditionVi,
      cand.editorial.exclusionVi,
      cand.editorial.cautionVi,
      cand.editorial.detailVi,
      cand.editorial.relationNoticeVi,
      cand.editorial.attributionVi,
      cand.editorial.sourceDisclosureVi,
    ].join('\n');
    assert.deepEqual(personalPredictionHits(allProse), []);
    assert.equal(/[\u4e00-\u9fff]/u.test(allProse), false);
    assert.equal(/\b[a-z]+_[a-z0-9_]+\b/u.test(allProse), false);

    const condNamed = namedStars([cand.conditionsAndExceptions.p2Unit.predicate, null]);
    for (const cohost of cand.anchors.cohostStarIds) {
      assert.NotEqual?.(cohost, cand.starId);
      assert.notEqual(cohost, cand.starId);
      assert.equal(condNamed.has(cohost), true, `${cand.unitId} cohost ${cohost} must be in namedStars()`);
    }
  }

  // Verify 4 multi-regime bundled units normalization
  const mr = payload.multiRegimeBundlingNormalization;
  assert.equal(mr.bundledUnitCount, 4);
  assert.deepEqual(mr.bundledUnitIds, [...BUNDLED_MULTI_REGIME_UNIT_IDS]);
  assert.equal(mr.allRequiredDecisionsMatchSubRegimeUnion, true);
  assert.equal(mr.allExplicitUnionPredicatesHaveZeroOrphanedKeys, true);
  assert.equal(mr.allControlsMatchAcrossBundledExplicitAndKleene, true);

  const mrById = new Map(mr.units.map((u) => [u.unitId, u]));
  assert.deepEqual(mrById.get('P2:da_la:phuc_duc:1').topLevelRequiredDecisions, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
  ]);
  assert.equal(mrById.get('P2:da_la:phuc_duc:1').regimeCount, 4);
  assert.deepEqual(mrById.get('P2:kinh_duong:thien_di:1').topLevelRequiredDecisions, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-ZONE',
    'MDC-SUPSET/1#SUP-JI',
  ]);
  assert.equal(mrById.get('P2:kinh_duong:thien_di:1').regimeCount, 3);
  assert.deepEqual(mrById.get('P2:van_khuc:no_boc:1').topLevelRequiredDecisions, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]);
  assert.equal(mrById.get('P2:van_khuc:no_boc:1').regimeCount, 3);
  assert.deepEqual(mrById.get('P2:da_la:tai_bach:1').topLevelRequiredDecisions, [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]);
  assert.equal(mrById.get('P2:da_la:tai_bach:1').regimeCount, 3);

  // Verify protected files remain untouched in working tree and branch diff (except OD-SUP-TIER1-01 scope-003 adoption)
  const scope003Adopted = fs.existsSync(path.join(ROOT, 'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
  const porcelain = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const branchDiff = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  const touched = new Set([
    ...porcelain.split('\n').filter(Boolean).map((l) => l.slice(3).trim()),
    ...branchDiff.split('\n').map((s) => s.trim()).filter(Boolean),
  ]);
  for (const p of touched) {
    if (!scope003Adopted) {
      assert.equal(p.startsWith('docs/planning/adoption/v2/'), false, `Prohibited edit in ${p}`);
      assert.equal(p.endsWith('adoptionPins.v2.json'), false, `Prohibited edit in ${p}`);
    }
    assert.equal(p.endsWith('v3-release.v1.json'), false, `Prohibited edit in ${p}`);
    assert.equal(p.endsWith('CURRENT_STATUS.md'), false, `Prohibited edit in ${p}`);
  }
});
