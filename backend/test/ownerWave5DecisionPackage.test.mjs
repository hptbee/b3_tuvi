import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contractById, specOf, DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { activeDecisions, adoptionRecordProblems } from '../src/knowledge/semantics/domainContracts/authority.js';
import { V2_SCOPE_EXTENSIONS, v2AdoptionPathFor, v2DelegatedPathFor } from '../src/knowledge/semantics/domainContracts/authorityV2.js';
import { d245Authority, v2ActiveStagedKeys } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { applyD2Policy, definitionDigestV1 } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { synthesize } from '../src/knowledge/semantics/domainContracts/d4Synthesis.js';
import { d7ConventionAdoption } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = (rel) => readFileSync(path.join(root, rel), 'utf8');
const lfSha = (rel) => createHash('sha256').update(read(rel).replaceAll('\r\n', '\n'), 'utf8').digest('hex');

const WAVE5_PACKAGES = Object.freeze([
  {
    order: 1,
    contractId: 'MDC-SUPCTX/1',
    conceptualKeys: ['#SUP-SCOPE', '#SUP-COHOST', '#SUP-TABLE-ID'],
    runtimeKeys: [DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO],
    statementsAdopted: ['S1', 'S2', 'S3'],
    contractDocPath: 'docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md',
    specPath: 'docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json',
    adoptionPath: 'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json',
  },
  {
    order: 2,
    contractId: 'MDC-SUPBR/1',
    conceptualKeys: ['#SUP-BR-PROFILE', '#SUP-BR-GATE'],
    runtimeKeys: [DK.SUP_BR],
    statementsAdopted: ['S1'],
    contractDocPath: 'docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md',
    specPath: 'docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json',
    adoptionPath: 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json',
  },
  {
    order: 3,
    contractId: 'MDC-SUPGRP/1',
    conceptualKeys: ['#SUP-RING-THAI-TUE', '#SUP-RING-LOC-TON', '#SUP-RING-TRANG-SINH', '#SUP-PAIR-RULE'],
    runtimeKeys: [DK.SUP_GRP],
    statementsAdopted: ['S1'],
    contractDocPath: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md',
    specPath: 'docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json',
    adoptionPath: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp.staged.json',
  },
  {
    order: 4,
    contractId: 'MDC-SUPSET/1',
    conceptualKeys: ['#SUP-SET-LUC-CAT', '#SUP-SET-LUC-SAT', '#SUP-SET-TU-HOA'],
    runtimeKeys: [DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA],
    statementsAdopted: ['S1', 'S2', 'S3'],
    contractDocPath: 'docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md',
    specPath: 'docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json',
    adoptionPath: 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset.staged.json',
  },
  {
    order: 5,
    contractId: 'MDC-D2/1',
    conceptualKeys: ['#D2-CAT', '#D2-ELIG'],
    runtimeKeys: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
    statementsAdopted: ['S1', 'S2', 'S3'],
    contractDocPath: 'docs/planning/adoption/pending/D2/D2.decision-record.md',
    underlyingContractPath: 'docs/planning/D2_FORMATION_AUTHORITY_CONTRACT.md',
    specPath: 'backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json',
    adoptionPath: 'docs/planning/adoption/pending/D2/D2.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/D2/D2.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/D2/AUTHORITY_V2.scope-d2.staged.json',
  },
  {
    order: 6,
    contractId: 'MDC-D4/1',
    conceptualKeys: ['#D4-SYN'],
    runtimeKeys: [DK.D4_A],
    statementsAdopted: ['S1'],
    contractDocPath: 'docs/planning/adoption/pending/D4/D4.decision-record.md',
    underlyingContractPath: 'docs/planning/D4_SYNTHESIS_METHOD_CONTRACT.md',
    specPath: 'backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json',
    adoptionPath: 'docs/planning/adoption/pending/D4/D4.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/D4/D4.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/D4/AUTHORITY_V2.scope-d4.staged.json',
  },
  {
    order: 7,
    contractId: 'MDC-D7/1',
    conceptualKeys: ['#D7-TEMP'],
    runtimeKeys: [DK.D7_LN1],
    statementsAdopted: ['S1'],
    contractDocPath: 'docs/planning/adoption/pending/D7/D7.decision-record.md',
    underlyingContractPath: 'docs/planning/OD_D7_TEMPORAL_PROFILE_DECISION.md',
    specPath: 'backend/src/knowledge/semantics/domainContracts/d2-d4-d7-decisions.v1.json',
    adoptionPath: 'docs/planning/adoption/pending/D7/D7.adoption.v2.staged.json',
    delegatedDraftPath: 'docs/planning/adoption/pending/D7/D7.ai-delegated.draft.json',
    scopePath: 'docs/planning/adoption/pending/D7/AUTHORITY_V2.scope-d7.staged.json',
  },
]);

test('OWNER_WAVE5_DECISION_PACKAGE.md exists, is indexed in OWNER_DECISION_MASTER_INDEX.md, and documents all 7 contracts in exact order', () => {
  const pkgRel = 'docs/planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md';
  const indexRel = 'docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md';
  assert.equal(existsSync(path.join(root, pkgRel)), true, `${pkgRel} must exist`);
  assert.equal(existsSync(path.join(root, indexRel)), true, `${indexRel} must exist`);

  const pkgText = read(pkgRel);
  const indexText = read(indexRel);
  assert.ok(indexText.includes('OWNER_WAVE5_DECISION_PACKAGE.md'), 'master index must point to OWNER_WAVE5_DECISION_PACKAGE.md');
  assert.ok(pkgText.includes('b3.domain-contract/1'), 'package must reference b3.domain-contract/1');
  assert.ok(pkgText.includes('FD-P3-28') && pkgText.includes('P3C-28-02') && pkgText.includes('Phiếm Thủy Đào Hoa'), 'package must document First P3 Formation Pilot FD-P3-28 / P3C-28-02');
  assert.ok(
    pkgText.includes('authorizes ONLY bounded, evidence-attributed synthesis') &&
      pkgText.includes('NEVER unrestricted synthesis prose'),
    'package must explicitly state D-4 bounded synthesis constraint'
  );
  assert.ok(pkgText.includes('OD-WAVE5-ALL-01'), 'package must provide consolidated 1-click Wave 5 approval comment');

  let prevSectionPos = -1;
  for (const pkg of WAVE5_PACKAGES) {
    const heading = `## ${pkg.order + 1}. Package ${pkg.order}: \`${pkg.contractId}\``;
    const pos = pkgText.indexOf(heading);
    assert.ok(pos > prevSectionPos, `Package ${pkg.order} (${pkg.contractId}) section heading must appear in exact priority order`);
    prevSectionPos = pos;

    for (const ck of pkg.conceptualKeys) {
      assert.ok(pkgText.includes(ck), `Package ${pkg.contractId} must document conceptual key ${ck}`);
    }
    for (const rk of pkg.runtimeKeys) {
      assert.ok(pkgText.includes(rk), `Package ${pkg.contractId} must document runtime key ${rk}`);
    }
  }
});

test('every contract file, spec file, and pending .adoption.v2.json template SHA-256 recorded in OWNER_WAVE5_DECISION_PACKAGE.md matches actual LF bytes on disk', () => {
  const pkgText = read('docs/planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md');

  for (const pkg of WAVE5_PACKAGES) {
    const c = contractById(pkg.contractId);
    assert.ok(c, `contract ${pkg.contractId} must be registered in contracts.js`);
    const spec = specOf(c);

    assert.equal(c.docPath, pkg.contractDocPath);
    assert.equal(spec.path, pkg.specPath);

    const contractDocSha = lfSha(pkg.contractDocPath);
    const specSha = lfSha(pkg.specPath);
    const adoptionSha = lfSha(pkg.adoptionPath);
    const delegatedSha = lfSha(pkg.delegatedDraftPath);
    const scopeSha = lfSha(pkg.scopePath);

    assert.equal(contractDocSha, c.docSha256, `contracts.js docSha256 must match disk for ${pkg.contractId}`);
    assert.equal(specSha, spec.sha256, `contracts.js spec.sha256 must match disk for ${pkg.contractId}`);

    for (const [label, relPath, digest] of [
      ['contract docPath', pkg.contractDocPath, contractDocSha],
      ['decision spec', pkg.specPath, specSha],
      ['pending .adoption.v2.staged.json', pkg.adoptionPath, adoptionSha],
      ['pending .ai-delegated.draft.json', pkg.delegatedDraftPath, delegatedSha],
      ['pending scope extension', pkg.scopePath, scopeSha],
    ]) {
      assert.ok(pkgText.includes(relPath), `package must list path ${relPath} (${label})`);
      assert.ok(pkgText.includes(digest), `package must record exact LF SHA-256 ${digest} for ${relPath}`);
    }

    if (pkg.underlyingContractPath) {
      const underlyingSha = lfSha(pkg.underlyingContractPath);
      assert.ok(pkgText.includes(pkg.underlyingContractPath), `package must list ${pkg.underlyingContractPath}`);
      assert.ok(pkgText.includes(underlyingSha), `package must record exact LF SHA-256 ${underlyingSha} for ${pkg.underlyingContractPath}`);
    }

    const stagedAdopt = JSON.parse(read(pkg.adoptionPath));
    assert.equal(stagedAdopt.schema, 'b3.owner-adoption/1');
    assert.equal(stagedAdopt.decisionRef.decisionId, c.decisionId);
    assert.equal(stagedAdopt.decisionRef.spec, spec.path);
    assert.equal(stagedAdopt.decisionRef.specSha256, spec.sha256);
    assert.equal(stagedAdopt.decisionRef.reviewedContract, c.docPath);
    assert.deepEqual(stagedAdopt.statementsAdopted, pkg.statementsAdopted);
    assert.ok(stagedAdopt.ownerStatement.url.includes('<OWNER_COMMENT_URL'), `${pkg.adoptionPath} must retain unpopulated <OWNER_COMMENT_URL placeholder`);
  }

const FD_P3_28_REL = 'docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json';
const FD_P3_28_WAVE5_PRE_RELEASE_SHA = 'cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d';
const FD_P3_28_RELEASED_SHA = '2ff8eb32f1455bbd89b8d347138b8dc2a85588886465efea585700d3c5e02b8d';

  for (const extraRel of [
    'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json',
    'docs/planning/adoption/pending/D2-D4-D7/AUTHORITY_V2.scope-002.staged.json',
    'docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json',
    FD_P3_28_REL,
    'docs/knowledge/decisions/phiem-thuy-dao-hoa.json',
    'backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json',
    'docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/WAVE5_BLOCKER_RESOLUTION_REPORT.md',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
  ]) {
    const sha = lfSha(extraRel);
    assert.ok(pkgText.includes(extraRel.split('/').pop()), `package must reference ${extraRel}`);
    if (extraRel === FD_P3_28_REL) {
      assert.ok(pkgText.includes(FD_P3_28_REL), `frozen Wave 5 package must reference ${FD_P3_28_REL}`);
      assert.ok(pkgText.includes(FD_P3_28_WAVE5_PRE_RELEASE_SHA), `frozen Wave 5 package must preserve pre-release SHA-256 ${FD_P3_28_WAVE5_PRE_RELEASE_SHA} for ${extraRel}`);
      assert.equal(sha, FD_P3_28_RELEASED_SHA, `live ${extraRel} must match released SHA-256 ${FD_P3_28_RELEASED_SHA}`);
    } else {
      assert.ok(pkgText.includes(sha), `package must record exact LF SHA-256 ${sha} for ${extraRel}`);
    }
  }

  const indexText = read('docs/planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md');
  for (const indexedRel of [
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supporting-extended-blockers-spec.v1.draft.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/supbr-ext-primary-witness-matrix.v1.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/verb-hao-18-clause-decomposition.v1.json',
    'docs/planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/dependency-queue.v1.json',
    FD_P3_28_REL,
    'docs/planning/adoption/pending/D2/FD-P3-28.interpretation-candidate.withheld.json',
    'docs/knowledge/decisions/phiem-thuy-dao-hoa.json',
  ]) {
    const sha = lfSha(indexedRel);
    assert.ok(indexText.includes(indexedRel), `master index must list ${indexedRel}`);
    if (indexedRel === FD_P3_28_REL) {
      assert.ok(indexText.includes(FD_P3_28_WAVE5_PRE_RELEASE_SHA), `frozen master index must preserve pre-release SHA-256 ${FD_P3_28_WAVE5_PRE_RELEASE_SHA} for ${indexedRel}`);
      assert.equal(sha, FD_P3_28_RELEASED_SHA, `live ${indexedRel} must match released SHA-256 ${FD_P3_28_RELEASED_SHA}`);
    } else {
      assert.ok(indexText.includes(sha), `master index must record exact LF SHA-256 ${sha} for ${indexedRel}`);
    }
  }
  const v3InputsText = read('backend/src/knowledge/v3Release/v3Inputs.js');
  assert.ok(v3InputsText.includes(FD_P3_28_RELEASED_SHA), 'v3Inputs.js must pin live released FD-P3-28 SHA-256');

  const canonicalRelease = JSON.parse(read('backend/src/knowledge/v3Release/v3-release.v1.json'));
  const phiemThuyToken = 'v3u-UDM6Zm9ybWF0aW9uOnBoaWVtX3RodXlfZGFvX2hvYTox';
  const phiemThuyRecord = canonicalRelease.candidates.find((rec) => rec.candidateId === phiemThuyToken);
  assert.ok(phiemThuyRecord, `v3-release.v1.json must contain ${phiemThuyToken}`);
  assert.equal(unitIdOf(phiemThuyRecord.candidateId), 'P3:formation:phiem_thuy_dao_hoa:1');
  assert.equal(phiemThuyRecord.publication, 'released');
  assert.equal(phiemThuyRecord.contentDigest, '4dd2aee1128ab63692db2c5475f915a1a3b9adfafbe83e4ac44e06c55022aae2');

  const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
  assert.ok(pkgText.includes(definitionDigestV1(fd28)), 'package must record exact FD-P3-28 definitionDigestV1');
});

test('Wave 5 decision keys reflect Scope-005 live authority while legacy MDC-SUPCTX/1#SUP-XIANGSHENG remains strictly INERT at runtime', () => {
  const cap = loadPublishedDomainAuthority(root);
  const active = activeDecisions(cap);
  const expectedActive = new Set([
    DK.SUP_EX1, DK.SUP_ZONE, DK.SUP_SOLO, DK.SUP_XIANGSHENG,
    DK.SUP_BR, DK.SUP_JI, DK.SUP_SISHA, DK.SUP_SHA, DK.SUP_GRP,
    DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT, DK.D4_A, DK.D7_LN1,
  ]);

  assert.equal(active.has(DK.SUP_XIANGSHENG), true, 'MDC-SUPCTX-S4/1#SUP-XIANGSHENG is active under live Scope-005 V3_DOMAIN_AUTHORITY_V2_BASE');
  assert.equal(active.has('MDC-SUPCTX/1#SUP-XIANGSHENG'), false, 'legacy deadlocked MDC-SUPCTX/1#SUP-XIANGSHENG remains inert under live V3_DOMAIN_AUTHORITY_V2_BASE');
  for (const pkg of WAVE5_PACKAGES) {
    const c = contractById(pkg.contractId);
    assert.equal(c.status, 'AI_DECISION_PENDING_OWNER_ADOPTION');

    for (const rk of pkg.runtimeKeys) {
      const expected = expectedActive.has(rk);
      assert.equal(active.has(rk), expected, `decision key ${rk} (${pkg.contractId}) expected active=${expected}`);
    }

    if (['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1'].includes(pkg.contractId)) {
      assert.equal(existsSync(path.join(root, v2AdoptionPathFor(pkg.contractId))), true, `${v2AdoptionPathFor(pkg.contractId)} recorded under OD-SUPCTX-W7-01 / OD-SUP-TIER1-01`);
    } else {
      assert.equal(existsSync(path.join(root, v2AdoptionPathFor(pkg.contractId))), false, `${v2AdoptionPathFor(pkg.contractId)} must not exist in v2/`);
    }
    if (['MDC-D2/1', 'MDC-D4/1', 'MDC-D7/1'].includes(pkg.contractId)) {
      assert.equal(existsSync(path.join(root, v2DelegatedPathFor(pkg.contractId))), true, `${v2DelegatedPathFor(pkg.contractId)} recorded under Scope-004 AI delegation`);
    } else {
      assert.equal(existsSync(path.join(root, v2DelegatedPathFor(pkg.contractId))), false, `${v2DelegatedPathFor(pkg.contractId)} must not exist in v2/`);
    }

    const stagedText = read(pkg.adoptionPath);
    const check = adoptionRecordProblems(c, stagedText, {
      docText: read(c.docPath),
      specText: read(specOf(c).path),
      now: Date.now(),
      trusted: [],
    });
    assert.deepEqual(check.decisions, [], `staged adoption template for ${pkg.contractId} must activate zero decisions`);
    assert.ok(check.problems.some((p) => p.code === 'ADOPTION_MALFORMED'), `staged template for ${pkg.contractId} must fail closed as ADOPTION_MALFORMED`);
  }

  assert.deepEqual(
    V2_SCOPE_EXTENSIONS.map((x) => x.path),
    [
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-001.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-005.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-006.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-008.json',
      'docs/planning/adoption/v2/AUTHORITY_V2.scope-009.json',
    ],
    'only scope-001 (MDC-P2BR/1), scope-002 (MDC-SUPCTX/1), scope-003 (OD-SUP-TIER1-01), scope-004 (OD-DOM-CLUSTERS-94-01), scope-005 (OD-DOM-PHASE3-SCOPE005-01), scope-006 (OD-DOM-PHASE6C-7B-SCOPE006-01), scope-007 (OD-DOM-W11-SCOPE007-01), scope-008 (OD-DEL-CARBON-PHASE10-01), and scope-009 (OD-DEL-CARBON-PHASE13-01) may be pinned'
  );
  const scope003 = JSON.parse(read('docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json'));
  const adoptedTier1AndSupctx = new Set(['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1']);
  assert.equal(scope003.contracts.some((c) => WAVE5_PACKAGES.some((pkg) => !adoptedTier1AndSupctx.has(pkg.contractId) && pkg.contractId === c.contractId)), false);
  for (const unpinnedScope of [
    'docs/planning/adoption/v2/AUTHORITY_V2.scope-010.json',
  ]) {
    assert.equal(existsSync(path.join(root, unpinnedScope)), false, `${unpinnedScope} must not exist before Owner approval`);
  }

  const pins = JSON.parse(read('backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json'));
  for (const pkg of WAVE5_PACKAGES) {
    assert.equal(pins.includes(lfSha(pkg.adoptionPath)), false, `adoptionPins.v2.json must not pin staged ${pkg.adoptionPath}`);
  }

  assert.deepEqual([...v2ActiveStagedKeys(cap)].sort(), [
    DK.D2_DIGEST,
    DK.D2_STRUCT,
    DK.D2_UNIT,
    DK.D2P_3,
    DK.D4_ENTAILMENT_V1,
    DK.D4_A,
    DK.D4_SUMMARY_V1,
    DK.D5_1A,
    DK.D5_MENH_STRUCT_V1,
    DK.D7_ASSESS_V1,
    DK.D7_LN1,
    'MDC-SCOPE006-FORM/2#S6-D1-MENH',
    'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
    'MDC-SCOPE006-FORM/2#S6-D2P5-HOIHOP',
    'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
    'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
    'MDC-SCOPE006-FORM/2#S6-D3-NATAL',
    'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
    'MDC-SCOPE006-FORM/2#S6-SP01-KONG',
    'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
    'MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON',
    'MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR',
    'MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC',
    'MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED',
    'MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS',
  ].sort());
  const liveD245 = d245Authority(cap);
  assert.equal(liveD245.adopted, true);
  assert.deepEqual(liveD245.holds, []);
  const d2Res = applyD2Policy({ definition: {}, readings: [{ status: 'APPLIES' }], evidenceState: 'COMPLETE', authority: cap });
  assert.equal(d2Res.reasonCodes[0], 'DEFINITION_IDENTITY_INCOMPLETE');
  assert.equal(d2Res.publication, 'WITHHELD');
  assert.equal(d2Res.interpretation.state, 'UNAVAILABLE');
  const syn = synthesize({ scope: 'CHART', authority: cap });
  assert.deepEqual(syn.holds, []);
  assert.equal(syn.method, 'NONE');
  assert.equal(syn.publication, 'WITHHELD');
  assert.equal(syn.interpretation, null);
  assert.equal(d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', cap), 'OWNER_ADOPTED');
});
