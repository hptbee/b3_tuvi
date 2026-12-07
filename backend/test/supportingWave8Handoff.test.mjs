import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { activeDecisions, inspectAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { d245Authority, v2ActiveStagedKeys } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { d7ConventionAdoption } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  V3_DOMAIN_AUTHORITY_V2_BASE,
  loadPublishedDomainAuthority,
} from '../src/knowledge/v3Release/v3Runtime.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import { CANONICAL_14_BATCH_MANIFEST_PATHS } from '../../scripts/release/optimize-supporting-release-waves.mjs';
import {
  createChartCastCache,
  preflightSupportingBatches,
  resolvePreflightAuthority,
} from '../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const HANDOFF_DIR_REL = 'docs/engineering/release-preparation/supporting-wave8-handoff';
const JSON_REL = `${HANDOFF_DIR_REL}/anti1-wave8-supporting-handoff.v1.json`;
const BUILD_REL = `${HANDOFF_DIR_REL}/build-handoff.mjs`;
const README_REL = `${HANDOFF_DIR_REL}/README.md`;
const PRE_859_V2_BASE = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
const POST_859_TARGET_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';
const SUPCTX_S1_S3_KEYS = ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE'];
const PRE_859_SHARED_KEYS = ['MDC-D3/1#L-10', 'MDC-P2SETS/1#P2-HAO', 'MDC-P2SETS/1#P2-KONG'];
const POST_859_SUPPORTING_KEYS = [...PRE_859_SHARED_KEYS, ...SUPCTX_S1_S3_KEYS];
const P_PATHS = [
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json',
];
const sha256Lf = (text) => crypto.createHash('sha256').update(String(text).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

function loadRawUnitsById() {
  const rawOfUnit = new Map();
  for (const rel of [...CANONICAL_14_BATCH_MANIFEST_PATHS, ...P_PATHS]) {
    const doc = JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    for (const c of doc.candidates ?? []) {
      rawOfUnit.set(c.unitId ?? c.conditionsAndExceptions?.p2Unit?.unitId, c);
    }
  }
  return rawOfUnit;
}

function makeInlineBatch(label, rawCandidates) {
  return [{
    label,
    document: {
      schema: 'b3.supporting-wave5-release-batch/1',
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      candidates: rawCandidates,
    },
  }];
}

test('Wave 8 handoff package artifacts are LF-only, link-valid, and match build-handoff.mjs --check deterministically', () => {
  for (const rel of [BUILD_REL, JSON_REL, README_REL, 'backend/test/supportingWave8Handoff.test.mjs']) {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with single LF`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with trailing blank line`);
  }

  const buildSrc = fs.readFileSync(path.join(ROOT, BUILD_REL), 'utf8');
  assert.equal(/resolvePreflightAuthority/.test(buildSrc), false, 'build-handoff.mjs must pin pre/post authority explicitly, never read live resolvePreflightAuthority');
  assert.equal(/import\s*\{[^}]*\bV3_DOMAIN_AUTHORITY_V2_BASE\b/.test(buildSrc), false, 'build-handoff.mjs must not import live V3_DOMAIN_AUTHORITY_V2_BASE');

  const brokenLinks = checkMarkdownFile(path.join(ROOT, README_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in ${README_REL}: ${JSON.stringify(brokenLinks)}`);

  const out = execFileSync(process.execPath, [path.join(ROOT, BUILD_REL), '--check'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.match(out, /handoff \(check\): units=130 cells=125 sha=[a-f0-9]{64}/);
});

test('Wave 8 handoff enforces INERT governance, 130/125 deduplication, 0 P1-P4/retracted conflicts, and packageSha256', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, JSON_REL), 'utf8'));

  assert.equal(doc.schema, 'b3.anti2-wave8-supporting-handoff/1');
  assert.equal(doc.status, 'INERT_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE');
  assert.equal(doc.publication, 'WITHHELD');
  assert.equal(doc.registeredInV3Release, false);
  assert.equal(doc.interpretationAllowed, false);
  assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
  assert.equal(doc.rights, 'UNRESOLVED');

  assert.equal(doc.counts.totalUnits, 130);
  assert.equal(doc.counts.distinctCells, 125);
  assert.equal(doc.counts.duplicateUnitIds, 0);
  assert.equal(doc.counts.wave5Units, 105);
  assert.equal(doc.counts.batchOQ1bUnits, 2);
  assert.equal(doc.counts.batchP1P4Units, 23);
  assert.equal(doc.counts.v3TokenCollisions, 43);
  assert.equal(doc.counts.totalWitnessControls, 461);

  assert.equal(doc.deduplicationProof.disjointPartitionOk, true);
  assert.equal(doc.deduplicationProof.retractedCellOverlaps, 0);
  assert.equal(doc.deduplicationProof.wave5ToBatchOQ1bCellOverlaps, 0);
  assert.equal(doc.deduplicationProof.wave5ToBatchP1P4CellOverlaps, 0);
  assert.equal(doc.deduplicationProof.batchOQ1bToBatchP1P4CellOverlaps, 0);
  assert.equal(doc.deduplicationProof.conflictsInvolvingBatchP1P4, 0);
  assert.equal(doc.deduplicationProof.conflictsInvolvingBatchOQ1b, 0);

  assert.equal(doc.reproducibleProvenanceSummary.zeroTanBienOrClassDPrepared, true);
  assert.equal(doc.reproducibleProvenanceSummary.sourceAuthentication, 'UNRESOLVED');
  assert.equal(doc.reproducibleProvenanceSummary.rights, 'UNRESOLVED');
  assert.ok(doc.inputs.sa13SourceRightsQueue.lfSha256.match(/^[a-f0-9]{64}$/));

  assert.equal(doc.verification.combinedPreflight.validationErrorCount, 0);
  assert.equal(doc.verification.combinedPreflight.promotionAuthorized, false);
  assert.equal(doc.verification.p1p4Preflight.preflightValid, true);
  assert.equal(doc.verification.p1p4Preflight.conflicts, 0);
  assert.equal(doc.verification.p1p4Preflight.promotionAuthorized, false);
  assert.equal(doc.verification.conflictsInvolvingP1P4, 0);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.preflightValid, true);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.unitCount, 4);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.conflictCount, 0);
  assert.equal(doc.verification.tier1CombinedCleanJ2J1Preflight.promotionAuthorized, false);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.preflightValid, true);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.unitCount, 7);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.conflictCount, 0);
  assert.equal(doc.verification.tier1CombinedAll49Preflight.promotionAuthorized, false);

  const postVerif = doc.verification.post859Verification;
  assert.ok(postVerif, 'Missing post859Verification in handoff');
  assert.equal(postVerif.v2BaseRevision, POST_859_TARGET_V2_BASE);
  assert.equal(postVerif.combinedAuthorityUnlockedCount, 28);
  assert.equal(postVerif.combinedPromotionAuthorized, false);
  assert.equal(postVerif.tier1CombinedCleanJ2J1.preflightValid, true);
  assert.equal(postVerif.tier1CombinedCleanJ2J1.promotionAuthorized, false);
  assert.equal(postVerif.tier1Supctx18Base.unitCount, 0);
  assert.equal(postVerif.tier1Supctx18Base.distinctCellCount, 0);
  assert.equal(postVerif.tier1Supctx18Base.preflightValid, false);
  assert.equal(postVerif.tier1Supctx18Base.conflictCount, 0);
  assert.equal(postVerif.tier1Supctx18Base.promotionAuthorized, false);

  const POST_1027_TARGET_V2_BASE = '84b94e339e3cecacdf661e5ed07ff06caca3804c';
  const POST_1052_TARGET_V2_BASE = 'e66d483bd6d244bee657a0181f06be2f9faf6b64';
  const POST_1066_TARGET_V2_BASE = 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759';
  const TIER1_KEYS = [
    'MDC-SUPBR/1#SUP-BR',
    'MDC-SUPGRP/1#SUP-GRP',
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SHA',
    'MDC-SUPSET/1#SUP-SISHA',
  ];
  const isPost1066 = V3_DOMAIN_AUTHORITY_V2_BASE === POST_1066_TARGET_V2_BASE;
  const isPost1052 = V3_DOMAIN_AUTHORITY_V2_BASE === POST_1052_TARGET_V2_BASE || isPost1066;
  const isPost1027 = V3_DOMAIN_AUTHORITY_V2_BASE === POST_1027_TARGET_V2_BASE || isPost1052;
  const isPost859 = V3_DOMAIN_AUTHORITY_V2_BASE === POST_859_TARGET_V2_BASE || isPost1027;
  assert.ok(
    V3_DOMAIN_AUTHORITY_V2_BASE === PRE_859_V2_BASE || isPost859,
    `Unexpected V3_DOMAIN_AUTHORITY_V2_BASE ${V3_DOMAIN_AUTHORITY_V2_BASE}`,
  );
  const liveAuth = resolvePreflightAuthority(ROOT);
  const activeKeys = liveAuth.liveActive;
  assert.deepEqual(
    liveAuth.summary.activeSupportingDecisions,
    isPost1066
      ? [...SUPPORTING_REACHABLE_DECISION_KEYS].sort()
      : isPost1052
        ? SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG).sort()
        : isPost1027
          ? [...SUPCTX_S1_S3_KEYS, ...TIER1_KEYS].sort()
          : isPost859
            ? SUPCTX_S1_S3_KEYS
            : [],
    'Live activeSupportingDecisions must reflect pre-#859 ([]), post-#859 (SUPCTX), post-#1027 (SUPCTX+Tier-1), post-#1052 (Scope-004), or post-#1066 (Scope-005)',
  );

  const rawOfUnit = loadRawUnitsById();
  const chartCache = createChartCastCache();
  let post859AuthorizedSubsetCount = 0;
  let liveAuthorizedSubsetCount = 0;
  for (const sub of doc.tier1ConflictFreeSubsets) {
    assert.equal(Object.hasOwn(sub, 'livePreflight'), false, `Volatile livePreflight must not be serialized on ${sub.dependencyGroupId}`);
    assert.ok(Array.isArray(sub.requiredDecisions) && sub.requiredDecisions.length > 0, `Missing requiredDecisions on ${sub.dependencyGroupId}`);

    const allSupctxOnly = sub.requiredDecisions.every((k) => SUPCTX_S1_S3_KEYS.includes(k));
    const allSupctxOrTier1 = sub.requiredDecisions.every((k) => [...SUPCTX_S1_S3_KEYS, ...TIER1_KEYS].includes(k));
    if (sub.conflictFreeUnitIds.length === 0) {
      assert.equal(allSupctxOrTier1, true, `${sub.dependencyGroupId} emptied only for released MDC-SUPCTX/1 or Tier-1 W26 J2 subsets`);
      assert.equal(sub.pre859Preflight, null, `Emptied subset ${sub.dependencyGroupId} pre859Preflight must be null`);
      assert.equal(sub.post859Preflight, null, `Emptied subset ${sub.dependencyGroupId} post859Preflight must be null`);
      continue;
    }

    assert.ok(sub.pre859Preflight, `Missing pre859Preflight on ${sub.dependencyGroupId}`);
    assert.ok(sub.post859Preflight, `Missing post859Preflight on ${sub.dependencyGroupId}`);
    assert.equal(sub.pre859Preflight.preflightValid, true);
    assert.equal(sub.pre859Preflight.validationErrorCount, 0);
    assert.equal(sub.pre859Preflight.conflictCount, 0);
    assert.equal(sub.pre859Preflight.promotionAuthorized, false);

    assert.equal(sub.post859Preflight.preflightValid, true);
    assert.equal(sub.post859Preflight.validationErrorCount, 0);
    assert.equal(sub.post859Preflight.conflictCount, 0);
    assert.equal(
      sub.post859Preflight.promotionAuthorized,
      allSupctxOnly,
      `${sub.dependencyGroupId} post859Preflight.promotionAuthorized must match MDC-SUPCTX/1 S1-S3`,
    );
    if (sub.post859Preflight.promotionAuthorized) post859AuthorizedSubsetCount += 1;

    const livePf = preflightSupportingBatches({
      repoRoot: ROOT,
      inlineBatches: makeInlineBatch(`<test-live:${sub.dependencyGroupId}>`, sub.conflictFreeUnitIds.map((uid) => rawOfUnit.get(uid))),
      chartCache,
    });
    const expectedLiveAuthorized =
      sub.requiredDecisions.every((k) => activeKeys.has(k))
      && livePf.candidates.every(
        (c) =>
          !c.hasUnresolvedLeaf
          && c.extraBlockedOperands.length === 0
          && c.extraRegistrationBlockers.length === 0
          && (c.nestedRegistrationBlockers?.length ?? 0) === 0,
      );
    assert.equal(livePf.preflightValid, true);
    assert.equal(livePf.summary.conflictCount, 0);
    assert.equal(
      livePf.promotionAuthorized,
      expectedLiveAuthorized,
      `${sub.dependencyGroupId} live preflight promotionAuthorized must match live authority`,
    );
    if (livePf.promotionAuthorized) liveAuthorizedSubsetCount += 1;
  }
  assert.equal(post859AuthorizedSubsetCount, 0, 'All 3 MDC-SUPCTX/1 (S1-S3) Tier 1 subsets are now released in Wave 7.6');
  assert.equal(liveAuthorizedSubsetCount, isPost1027 ? 3 : 0);

  for (const u of doc.units) {
    assert.equal(u.publication, 'WITHHELD');
    assert.equal(u.registeredInV3Release, false);
    assert.equal(u.interpretationAllowed, false);
    assert.equal(u.sourceAuthentication, 'UNRESOLVED');
    assert.equal(u.rights, 'UNRESOLVED');
    assert.ok(Array.isArray(u.allRequiredContractsIncludingBlockers));
    if (u.batchId === 'batch-p4-dau-quan-j2-temporal') {
      assert.equal(u.allRequiredContractsIncludingBlockers.includes('MDC-D7/1'), true, `${u.unitId} must expose MDC-D7/1`);
    }
    if (u.unitId === 'P2:kinh_duong:tu_tuc:1' || u.unitId === 'P2:da_la:tu_tuc:1') {
      assert.equal(u.extendedBlockers.includes('MDC-SUPSET/1#SUP-SISHA'), true, `${u.unitId} must include SUP-SISHA prerequisite`);
    }
  }

  const { packageSha256, ...payloadWithoutSha } = doc;
  assert.equal(packageSha256, sha256Lf(canonicalJson(payloadWithoutSha)));
});

test('authorityTransitionReadiness & post-#859 capability unlock ONLY MDC-SUPCTX/1 (S1-S3) while S4, SUPBR, SUPGRP, SUPSET, D2, D4, D7 stay INERT', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, JSON_REL), 'utf8'));
  const supctxAdoption = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/planning/adoption/v2/SUPCTX.adoption.v2.json'), 'utf8'));
  assert.equal(supctxAdoption.status, 'ADOPTED');
  assert.equal(supctxAdoption.decision, 'ADOPT');
  assert.deepEqual(supctxAdoption.statementsAdopted, ['S1', 'S2', 'S3']);

  const tr = doc.authorityTransitionReadiness;
  assert.ok(tr, 'Missing authorityTransitionReadiness in handoff');
  assert.equal(Object.hasOwn(tr, 'currentRuntime'), false, 'Volatile currentRuntime must not be serialized in deterministic handoff');
  assert.equal(tr.pre859Baseline.v2BaseRevision, PRE_859_V2_BASE);
  assert.deepEqual(tr.pre859Baseline.activeSupportingKeys, PRE_859_SHARED_KEYS);
  assert.equal(tr.pre859Baseline.unlockedPreparedCohortCount, 0);
  assert.equal(tr.pre859Baseline.unlockedTier1ConflictFreeBaseUnitCount, 0);

  assert.equal(tr.post859Target.v2BaseRevision, POST_859_TARGET_V2_BASE);
  assert.deepEqual(tr.post859Target.activeSupportingKeys, POST_859_SUPPORTING_KEYS);
  assert.equal(tr.post859Target.allExpectedInertKeysStayBlocked, true);
  assert.deepEqual(tr.post859Target.unexpectedlyActiveKeys, []);
  assert.equal(tr.post859Target.unlockedPreparedCohortCount, 28);
  assert.equal(tr.post859Target.unlockedCleanPreparedCohortCount, 20);
  assert.equal(tr.post859Target.unlockedTier1ConflictFreeBaseUnitCount, 0);

  const liveAuth = resolvePreflightAuthority(ROOT);
  assert.equal(liveAuth.summary.trustedBaseRevisionV2, V3_DOMAIN_AUTHORITY_V2_BASE);
  assert.ok(
    liveAuth.summary.trustedBaseRevisionV2 === PRE_859_V2_BASE
    || liveAuth.summary.trustedBaseRevisionV2 === POST_859_TARGET_V2_BASE
    || liveAuth.summary.trustedBaseRevisionV2 === '84b94e339e3cecacdf661e5ed07ff06caca3804c'
    || liveAuth.summary.trustedBaseRevisionV2 === 'e66d483bd6d244bee657a0181f06be2f9faf6b64'
    || liveAuth.summary.trustedBaseRevisionV2 === 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759',
  );

  const now = Date.now();
  const preCap = loadPublishedDomainAuthority(ROOT, now, V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_BASE);
  const postCap = loadPublishedDomainAuthority(ROOT, now, V3_DOMAIN_AUTHORITY_BASE, POST_859_TARGET_V2_BASE);
  assert.ok(preCap && postCap, 'Both pre-#859 and post-#859 capabilities must load from repository git history');
  assert.equal(inspectAuthority(postCap).simulated, false);
  assert.equal(inspectAuthority(postCap).trustedBaseRevisionV2, POST_859_TARGET_V2_BASE);

  const preActive = activeDecisions(preCap);
  const postActive = activeDecisions(postCap);
  assert.deepEqual([...SUPPORTING_REACHABLE_DECISION_KEYS].filter((k) => preActive.has(k)).sort(), PRE_859_SHARED_KEYS);
  assert.deepEqual([...SUPPORTING_REACHABLE_DECISION_KEYS].filter((k) => postActive.has(k)).sort(), POST_859_SUPPORTING_KEYS);

  const expectedInert = [
    DK.SUP_XIANGSHENG,
    DK.SUP_BR,
    DK.SUP_GRP,
    DK.SUP_JI,
    DK.SUP_SISHA,
    DK.SUP_SHA,
    DK.D2_STRUCT,
    DK.D2_DIGEST,
    DK.D2_UNIT,
    DK.D4_A,
    DK.D7_LN1,
  ];
  for (const k of expectedInert) {
    assert.equal(postActive.has(k), false, `Expected ${k} to stay INERT/blocked under post-#859 authority`);
  }
  assert.equal(d245Authority(postCap).adopted, false);
  assert.equal(v2ActiveStagedKeys(postCap).size, 0);
  assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', postCap), 'NOT_ADOPTED');

  const cache = createChartCastCache();
  const pfPost = preflightSupportingBatches({
    repoRoot: ROOT,
    inputs: [...CANONICAL_14_BATCH_MANIFEST_PATHS, ...P_PATHS],
    chartCache: cache,
    authority: postCap,
  });
  assert.deepEqual(pfPost.authority.activeSupportingDecisions, POST_859_SUPPORTING_KEYS);
  const unlockedClean = pfPost.candidates.filter(
    (c) => c.authorityUnlocked && !c.hasUnresolvedLeaf && c.extraBlockedOperands.length === 0 && c.extraRegistrationBlockers.length === 0,
  );
  assert.equal(unlockedClean.length, 20);
  for (const c of pfPost.candidates) {
    assert.equal(c.publication, 'WITHHELD');
    assert.equal(c.registeredInV3Release, false);
    if (c.authorityUnlocked) {
      assert.equal(
        c.effectiveRequiredDecisions.every((k) => POST_859_SUPPORTING_KEYS.includes(k)),
        true,
        `${c.unitId} unlocked only if strictly governed by pre-#859 shared keys + MDC-SUPCTX/1 S1-S3`,
      );
    }
  }
});

test('wave71SupctxCleanJ2Variants resolves loc_ton:dien_trach (:2 vs :3) into conflict-free 19-cell subsets under both Option A and Option B', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(ROOT, JSON_REL), 'utf8'));
  const liveAuth = resolvePreflightAuthority(ROOT);
  const isPost859 = SUPCTX_S1_S3_KEYS.every((k) => liveAuth.liveActive.has(k));

  const variants = doc.wave71SupctxCleanJ2Variants;
  assert.ok(variants, 'Missing wave71SupctxCleanJ2Variants in handoff');
  assert.equal(variants.baseCleanUnitCount, 0);
  assert.equal(variants.baseCleanDistinctCellCount, 0);

  const res = variants.cellConflictResolution;
  assert.equal(res.cell, 'loc_ton:dien_trach');
  assert.equal(res.mutualExclusionGroup, 'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES');
  assert.equal(res.supersedesHeldV3UnitId, 'P2:loc_ton:dien_trach:1');
  assert.deepEqual(res.wave71Alternatives, ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3']);
  assert.equal(res.deferredTier1TrioAlternative, 'P2:loc_ton:dien_trach:4');
  assert.equal(res.mutuallyExclusive, true);

  const rawOfUnit = loadRawUnitsById();
  const chartCache = createChartCastCache();

  const varA = variants.variantA_exclusion19Cells;
  assert.equal(Object.hasOwn(varA, 'livePreflight'), false, 'Volatile livePreflight must not be serialized on variantA');
  assert.equal(varA.selectedLocTonUnitId, 'P2:loc_ton:dien_trach:2');
  assert.deepEqual(varA.excludedLocTonUnitIds, ['P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4']);
  assert.equal(varA.unitCount, 1);
  assert.equal(varA.distinctCellCount, 1);
  assert.equal(varA.netNewCellCount, 0);
  assert.deepEqual(varA.bySemanticDecisionSubset, {
    'SUP-EX1+SUP-ZONE': 1,
  });
  assert.equal(varA.unitIds.includes('P2:loc_ton:dien_trach:2'), true);
  assert.equal(varA.unitIds.includes('P2:loc_ton:dien_trach:3'), false);
  assert.equal(varA.pre859Preflight.validationErrorCount, 0);
  assert.equal(varA.pre859Preflight.internalBatchConflictCount, 1);
  assert.equal(varA.pre859Preflight.declaredV3WithheldSupersessionCount, 1);
  assert.equal(varA.pre859Preflight.conflictFreeWithinBatch, false);
  assert.equal(varA.pre859Preflight.authorityUnlockedCount, 0);
  assert.equal(varA.pre859Preflight.all19AuthorityUnlocked, false);
  assert.equal(varA.post859TargetPreflight.validationErrorCount, 0);
  assert.equal(varA.post859TargetPreflight.internalBatchConflictCount, 1);
  assert.equal(varA.post859TargetPreflight.declaredV3WithheldSupersessionCount, 1);
  assert.equal(varA.post859TargetPreflight.conflictFreeWithinBatch, false);
  assert.equal(varA.post859TargetPreflight.authorityUnlockedCount, 1);
  assert.equal(varA.post859TargetPreflight.all19AuthorityUnlocked, true);

  const varB = variants.variantB_adverseOnly19Cells;
  assert.equal(Object.hasOwn(varB, 'livePreflight'), false, 'Volatile livePreflight must not be serialized on variantB');
  assert.equal(varB.selectedLocTonUnitId, 'P2:loc_ton:dien_trach:3');
  assert.deepEqual(varB.excludedLocTonUnitIds, ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:4']);
  assert.equal(varB.unitCount, 1);
  assert.equal(varB.distinctCellCount, 1);
  assert.equal(varB.netNewCellCount, 0);
  assert.deepEqual(varB.bySemanticDecisionSubset, {
    'SUP-ZONE': 1,
  });
  assert.equal(varB.unitIds.includes('P2:loc_ton:dien_trach:3'), true);
  assert.equal(varB.unitIds.includes('P2:loc_ton:dien_trach:2'), false);
  assert.equal(varB.pre859Preflight.validationErrorCount, 0);
  assert.equal(varB.pre859Preflight.internalBatchConflictCount, 1);
  assert.equal(varB.pre859Preflight.declaredV3WithheldSupersessionCount, 1);
  assert.equal(varB.pre859Preflight.conflictFreeWithinBatch, false);
  assert.equal(varB.pre859Preflight.authorityUnlockedCount, 0);
  assert.equal(varB.pre859Preflight.all19AuthorityUnlocked, false);
  assert.equal(varB.post859TargetPreflight.validationErrorCount, 0);
  assert.equal(varB.post859TargetPreflight.internalBatchConflictCount, 1);
  assert.equal(varB.post859TargetPreflight.declaredV3WithheldSupersessionCount, 1);
  assert.equal(varB.post859TargetPreflight.conflictFreeWithinBatch, false);
  assert.equal(varB.post859TargetPreflight.authorityUnlockedCount, 1);
  assert.equal(varB.post859TargetPreflight.all19AuthorityUnlocked, true);

  for (const variant of [varA, varB]) {
    const liveVar = preflightSupportingBatches({
      repoRoot: ROOT,
      inlineBatches: makeInlineBatch(`<test-live:${variant.variantId}>`, variant.unitIds.map((uid) => rawOfUnit.get(uid))),
      chartCache,
    });
    const internalConflicts = liveVar.conflicts.filter(
      (c) => !(c.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP' && c.cell === 'loc_ton:dien_trach'),
    );
    assert.equal(liveVar.summary.validationErrorCount, 0);
    assert.equal(internalConflicts.length, 1, `${variant.variantId} must detect live V3 release collision/overlap`);
    assert.equal(
      internalConflicts[0].code,
      variant.variantId === 'variantA_exclusion19Cells' ? 'V3_RELEASE_UNIT_ID_COLLISION' : 'V3_RELEASED_CELL_OVERLAP',
    );
    assert.equal(liveVar.candidates.every((c) => c.authorityUnlocked), isPost859);
  }

  assert.deepEqual(varA.cells, varB.cells);
  assert.deepEqual(
    varA.unitIds.filter((id) => !varB.unitIds.includes(id)),
    ['P2:loc_ton:dien_trach:2'],
  );
  assert.deepEqual(
    varB.unitIds.filter((id) => !varA.unitIds.includes(id)),
    ['P2:loc_ton:dien_trach:3'],
  );
  assert.equal(
    isPost859 && (
      V3_DOMAIN_AUTHORITY_V2_BASE === POST_859_TARGET_V2_BASE
      || V3_DOMAIN_AUTHORITY_V2_BASE === '84b94e339e3cecacdf661e5ed07ff06caca3804c'
      || V3_DOMAIN_AUTHORITY_V2_BASE === 'e66d483bd6d244bee657a0181f06be2f9faf6b64'
      || V3_DOMAIN_AUTHORITY_V2_BASE === 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759'
    ),
    isPost859,
  );
});
