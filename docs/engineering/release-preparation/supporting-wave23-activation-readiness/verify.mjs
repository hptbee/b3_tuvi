#!/usr/bin/env node
/**
 * Fail-closed verifier for Anti 2 Wave 23 (Cohort B, Workstreams B01-B06):
 * Supporting Knowledge Activation Readiness, Editorial Drafts & Owner Decision Consolidation.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave23-supporting-activation-readiness.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const PROTECTED_PATH_PREFIXES = [
  'backend/src/knowledge/v3Release/',
  'backend/src/knowledge/stars/aiReleasePolicy.js',
  'docs/planning/adoption/',
  'docs/tuvi/RELEASE_GOVERNANCE_V2.md',
  'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'CURRENT_STATUS.md',
  'MASTER_ROADMAP.md',
  'backend/private/',
  'backend/src/engine/',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/',
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/',
  'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/',
  'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/',
];

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_DETERMINISTIC_RE =
  /\b(?:chắc chắn 100%|tất yếu|không thể tránh khỏi|100%|chết yểu|tử vong chắc chắn|vô phương cứu)\b/i;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave23SupportingActivationReadiness: ${message}`);
}

function sha256Lf(text) {
  return crypto
    .createHash('sha256')
    .update(String(text).replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex');
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert(
    !LOCAL_PATH_LEAK_RE.test(text),
    `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`,
  );
  return text;
}

const setUnion = (...sets) => new Set(sets.flatMap((s) => [...s]));
const setDiff = (a, b) => new Set([...a].filter((x) => !b.has(x)));
const setIntersect = (a, b) => new Set([...a].filter((x) => b.has(x)));
const setsEqual = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));

const hasStar = (p, id) => p.stars.some((s) => s.starId === id);
const getPalace = (chart, func) => chart.palaces.find((p) => p.functionId === func);
const tamPhuongPalaces = (chart, p) => [
  p,
  chart.palaces.find((x) => x.branchId === ((p.branchId + 3) % 12) + 1),
  chart.palaces.find((x) => x.branchId === ((p.branchId + 5) % 12) + 1),
  chart.palaces.find((x) => x.branchId === ((p.branchId + 7) % 12) + 1),
];

function evalPredicateAst(node, chart, input) {
  assert(node && typeof node === 'object', 'AST node must be an object');
  switch (node.op) {
    case 'and':
      return Array.isArray(node.items) && node.items.length > 0 && node.items.every((it) => evalPredicateAst(it, chart, input));
    case 'or':
      return Array.isArray(node.items) && node.items.some((it) => evalPredicateAst(it, chart, input));
    case 'star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && hasStar(p, node.starId));
    }
    case 'any_star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && node.starIds.some((id) => hasStar(p, id)));
    }
    case 'none_star_present': {
      const p = getPalace(chart, node.target);
      return Boolean(p && !node.starIds.some((id) => hasStar(p, id)));
    }
    case 'star_in_tam_phuong': {
      const p = getPalace(chart, node.target);
      return Boolean(p && tamPhuongPalaces(chart, p).some((tp) => hasStar(tp, node.starId)));
    }
    case 'palace_branch_in': {
      const p = getPalace(chart, node.target);
      return Boolean(p && node.branches.includes(p.branchId));
    }
    case 'birth_year_branch_in':
      return node.branches.includes(chart.lunar.chiIndex);
    case 'native_sex':
      return node.sex === 'male' ? input.gender === 1 : input.gender === -1;
    default:
      throw new Error(`verifyWave23SupportingActivationReadiness: Unsupported AST op: ${node.op}`);
  }
}

export function verifyWave23SupportingActivationReadiness() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.supporting-wave23-activation-readiness/1', 'Unexpected schema');
  assert(pkg.status === 'INERT', 'status must be INERT');
  assert(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assert(pkg.expertVerified === false, 'expertVerified must be false');

  // 2. Canonical packageSha256 & README pin
  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');
  assert(
    recordedSha === computedSha,
    `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`,
  );
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  // 3. Input artifact pins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 12, 'Expected 12 inputArtifactPins');
  const pinnedData = {};
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    const raw = fs.readFileSync(abs, 'utf8');
    assert(sha256Lf(raw) === pin.lfSha256, `Input lfSha256 mismatch for ${pin.path}`);
    const parsed = JSON.parse(raw);
    if (pin.packageSha256) {
      assert(parsed.packageSha256 === pin.packageSha256, `Input packageSha256 mismatch for ${pin.path}`);
      assert(readmeText.includes(pin.packageSha256), `README.md must pin ${pin.packageSha256}`);
    }
    pinnedData[pin.path] = parsed;
  }

  const w19 = pinnedData['docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json'];
  const w20 = pinnedData['docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json'];
  const w21 = pinnedData['docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json'];
  const w22 = pinnedData['docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json'];
  const l241 = pinnedData['docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json'];
  const w18 = pinnedData['docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json'];

  // 4. B01: Dynamic set-based 948-cell readiness partition & 334-cell audit
  const universe948 = new Set(w19.cells948.map((c) => c.cell));
  const w22Cells = w22.accountingCorrection.mutuallyExclusivePartition948.cells948;
  const part948 = pkg.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948;
  assert(part948.totalCells === universe948.size && part948.cells948.length === universe948.size, '948 count mismatch');

  const seen948 = new Set();
  const recomputed948 = {};
  const expectedActive334 = new Set();
  for (let i = 0; i < part948.cells948.length; i += 1) {
    const row = part948.cells948[i];
    const w22Row = w22Cells[i];
    assert(row.cell === w22Row.cell, `Cell ordering mismatch at ${i}`);
    assert(!seen948.has(row.cell), `Duplicate cell ${row.cell}`);
    seen948.add(row.cell);
    const expectedCat =
      w22Row.correctedCategory === 'SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'
        ? 'SOURCE_LOCATOR_ONLY'
        : w22Row.correctedCategory;
    assert(row.readinessCategory === expectedCat, `Readiness category mismatch for ${row.cell}`);
    assert(row.inActiveResearchScope334 === w22Row.inActiveEligibleScope334, `Active scope flag mismatch for ${row.cell}`);
    if (row.inActiveResearchScope334) expectedActive334.add(row.cell);
    recomputed948[row.readinessCategory] = (recomputed948[row.readinessCategory] || 0) + 1;
  }
  assert(setsEqual(seen948, universe948), '948 universe mismatch');
  assert(JSON.stringify(recomputed948) === JSON.stringify(part948.categoryCounts), 'categoryCounts mismatch');
  assert(part948.overlapCount === 0 && part948.omissionCount === 0 && part948.sumExactEquals948 === true, '948 partition invariants failed');

  // Verify 334-cell deep audit dynamically
  const audit334 = pkg.b01Canonical948ReadinessAudit.activeScope334DeepAudit;
  assert(audit334.cells334.length === expectedActive334.size, '334 cells array length mismatch');
  const seen334 = new Set();
  const recomputedPrimary = Object.fromEntries(Object.keys(audit334.primaryActionableBlockerCounts).map((k) => [k, 0]));
  const recomputedMarginal = Object.fromEntries(Object.keys(audit334.marginalNonExclusiveBlockerIncidence301Unreleased).map((k) => [k, 0]));
  for (const row of audit334.cells334) {
    assert(expectedActive334.has(row.cell), `Non-active cell in cells334: ${row.cell}`);
    assert(!seen334.has(row.cell), `Duplicate cell in cells334: ${row.cell}`);
    seen334.add(row.cell);
    assert(Object.hasOwn(recomputedPrimary, row.primaryActionableBlocker), `Invalid primary blocker: ${row.primaryActionableBlocker}`);
    recomputedPrimary[row.primaryActionableBlocker] += 1;
    for (const b of row.applicableBlockers) {
      assert(Object.hasOwn(recomputedMarginal, b), `Invalid marginal blocker: ${b}`);
      recomputedMarginal[b] += 1;
    }
  }
  assert(setsEqual(seen334, expectedActive334), '334 active set mismatch');
  assert(JSON.stringify(recomputedPrimary) === JSON.stringify(audit334.primaryActionableBlockerCounts), 'Primary blocker counts drift');
  assert(JSON.stringify(recomputedMarginal) === JSON.stringify(audit334.marginalNonExclusiveBlockerIncidence301Unreleased), 'Marginal blocker counts drift');
  assert(audit334.overlapCount === 0 && audit334.omissionCount === 0 && audit334.sumExactEquals334 === true, '334 invariants failed');

  // 5. B02: Immediate activation discovery under live AUTHORITY_V2 (0 eligible)
  const b02 = pkg.b02ImmediateActivationDiscovery;
  assert(b02.eligibleToProgressNowCellCount === 0, 'eligibleToProgressNowCellCount must be 0');
  assert(b02.eligibleToProgressNowUnitCount === 0, 'eligibleToProgressNowUnitCount must be 0');
  const nonEligSum = b02.nonEligibleGroups301.reduce((a, g) => a + g.cellCount, 0);
  const releasedCount = recomputed948.RELEASED;
  assert(nonEligSum === expectedActive334.size - releasedCount, `B02 non-eligible sum ${nonEligSum} != ${expectedActive334.size - releasedCount}`);
  assert(b02.splitRegimeS1S3OnlyAtomicSubUnitsEdgeCase.length === 3, 'Expected 3 S1-S3-only split-regime edge-case atomic sub-units');

  // Cross-check runtime pin in v3Runtime.js (read-only)
  const v3RtText = fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3Runtime.js'), 'utf8');
  assert(
    v3RtText.includes(`V3_DOMAIN_AUTHORITY_V2_BASE='${b02.activeRuntimePins.v3DomainAuthorityV2Base}'`),
    'v3Runtime.js V3_DOMAIN_AUTHORITY_V2_BASE pin mismatch',
  );

  // 6. B03: Batch consolidation
  const b03 = pkg.b03BatchConsolidation;
  assert(b03.noRawCorpusDuplication === true, 'B03 must enforce noRawCorpusDuplication');
  assert(b03.totalConsolidatedActiveUnreleasedCells === expectedActive334.size - releasedCount, 'B03 unreleased sum mismatch');

  // 7. B04 & B05: 25 Editorial Drafts + 75 Live ENGINE_CAST Witnesses
  const b04b05 = pkg.b04B05EditorialDraftsAndWitnesses;
  assert(b04b05.draftCount === 25 && b04b05.editorialDrafts25.length === 25, 'Expected 25 drafts');
  assert(b04b05.witnessCount === 75, 'Expected 75 witnesses');

  const requiredPromptCells = [
    'benh_phu:tat_ach',
    'thien_ma:tat_ach',
    'kiep_sat:tai_bach',
    'dia_vong:tai_bach',
    'dia_vong:tat_ach',
    'thien_la:tai_bach',
    'thien_la:tat_ach',
    'dieu_khach:tat_ach',
    'tang_mon:tat_ach',
    'thai_tue:tat_ach',
    'thien_khong:menh',
    'thai_tue:menh',
    'tuong_quan:menh',
    'kiep_sat:menh',
    'kiep_sat:tat_ach',
  ];
  const draftCells = new Set(b04b05.editorialDrafts25.map((d) => d.cell));
  assert(draftCells.size === 25, 'All 25 editorial drafts must target distinct cells');
  for (const rc of requiredPromptCells) {
    assert(draftCells.has(rc), `Missing required B04 draft cell: ${rc}`);
  }

  const seenFieldStrings = {
    classicalStatementVi: new Set(),
    contextualInterpretationVi: new Set(),
    necessaryConditionsVi: new Set(),
    exceptionsAndExclusionsVi: new Set(),
    modernExplanationVi: new Set(),
    uncertaintyAndLimitationsVi: new Set(),
  };

  const FORBIDDEN_HALLUCINATED_PHRASES = [
    '空主不常',
    '4 phân đoạn',
    '4 đơn vị',
    'đồng Hỏa Tinh',
    'đồng Đà La',
    'hội đủ Tả Hữu Xương Khúc',
  ];

  let verifiedWitnesses = 0;
  for (const d of b04b05.editorialDrafts25) {
    assert(d.status === 'INERT' && d.publication === 'WITHHELD' && d.registeredInV3Release === false, `Draft lock failed: ${d.cell}`);
    assert(d.interpretationAllowed === false && d.ownerAuthorized === false && d.releaseAuthorized === false && d.isPermissionToPublish === false, `Draft auth lock failed: ${d.cell}`);
    assert(d.sourceAuthentication === 'UNRESOLVED' && d.rights === 'UNRESOLVED' && d.expertVerified === false, `Draft rights/auth lock failed: ${d.cell}`);
    assert(typeof d.schoolAttribution === 'string' && d.schoolAttribution.length > 0, `Missing schoolAttribution: ${d.cell}`);
    assert(typeof d.schoolBoundaryNoticeVi === 'string' && d.schoolBoundaryNoticeVi.length > 10, `Missing schoolBoundaryNoticeVi: ${d.cell}`);
    assert(d.semanticPredicate?.schema === 'b3.predicate/1' && d.semanticPredicate?.gateStatus === 'GATED_INERT', `Invalid semanticPredicate: ${d.cell}`);

    for (const [k, set] of Object.entries(seenFieldStrings)) {
      const val = d.editorialDraftVi?.[k];
      assert(typeof val === 'string' && val.trim().length >= 30, `Editorial field ${k} too short for ${d.cell}`);
      assert(!set.has(val), `Duplicate generic prose detected in ${k} on ${d.cell}`);
      assert(!FORBIDDEN_DETERMINISTIC_RE.test(val), `Forbidden deterministic claim in ${k} on ${d.cell}`);
      for (const bad of FORBIDDEN_HALLUCINATED_PHRASES) {
        assert(!val.includes(bad), `Hallucinated/disputed phrase "${bad}" in ${k} on ${d.cell}`);
      }
      set.add(val);
    }

    // Live ENGINE_CAST + live AST evaluation verification for positive, negative, and boundary witnesses
    assert(
      JSON.stringify(d.witnesses?.boundary?.cast) !== JSON.stringify(d.witnesses?.positive?.cast),
      `Boundary cast must differ from positive cast on ${d.cell}`,
    );
    for (const kind of ['positive', 'negative', 'boundary']) {
      const w = d.witnesses?.[kind];
      assert(w && w.mode === 'ENGINE_CAST' && w.calendarCertainty === 'COMPUTED', `Invalid ${kind} witness on ${d.cell}`);
      const { normalizedChart } = castLocalChart(w.cast);
      const starPalace = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === d.starId));
      const targetPalace = normalizedChart.palaces.find((p) => p.functionId === d.palaceId);
      assert(starPalace && targetPalace, `Failed to locate star/palace on cast for ${d.cell} (${kind})`);
      assert(starPalace.functionId === w.actualStarPalace, `actualStarPalace mismatch for ${d.cell} (${kind})`);
      assert(targetPalace.branchId === w.targetPalaceBranchId, `targetPalaceBranchId mismatch for ${d.cell} (${kind})`);
      const matched = targetPalace.stars.some((s) => s.starId === d.starId);
      assert(matched === w.matchedTargetPalace, `matchedTargetPalace mismatch for ${d.cell} (${kind})`);
      const astResult = evalPredicateAst(d.semanticPredicate.ast, normalizedChart, w.cast);
      assert(astResult === w.astEvaluated, `astEvaluated field mismatch for ${d.cell} (${kind})`);
      if (kind === 'positive') {
        assert(matched === true, `Positive witness must match target palace for ${d.cell}`);
        assert(astResult === true, `Positive witness must satisfy semanticPredicate.ast for ${d.cell}`);
      }
      if (kind === 'negative') {
        assert(matched === false, `Negative witness must not match target palace for ${d.cell}`);
        assert(astResult === false, `Negative witness must fail semanticPredicate.ast for ${d.cell}`);
      }
      if (kind === 'boundary') {
        assert(astResult === false, `Boundary witness must fail full semanticPredicate.ast for ${d.cell}`);
      }
      verifiedWitnesses += 1;
    }
  }
  assert(verifiedWitnesses === 75, `Expected 75 verified witnesses, got ${verifiedWitnesses}`);

  // 8. B06: Consolidated Minimal Owner Decision Roadmap
  const b06 = pkg.b06ConsolidatedOwnerDecisionRoadmap;
  const requiredDecisions = [
    'OD-SUP-TIER1-01',
    'Scope-003',
    'SUPBR/SUPSET/SUPGRP',
    'SUPCTX-S4',
    'Q1-COSTAR-MAJOR-TAIL',
    'OD-P2-HAO-01',
    'OD-COSTAR-PAIRING-01',
    'OD-SUPBR-EXT-01',
    'OD-SPEC-AUX-VAR-01',
    'GATE-RIGHTS-IZTRO-01',
    'GATE-RIGHTS-WIKISOURCE-02',
    'GATE-PLATE-NAJ-03',
    'OD-SRC-TB-01',
    'OD-SUP-KV-01',
    'Wanli-1607-School-Reconciliation',
  ];
  assert(Array.isArray(b06.decisionCatalog16) && b06.decisionCatalog16.length === 16, 'Expected 16 decisionCatalog16 entries');
  const decisionIds = new Set(b06.decisionCatalog16.map((d) => d.decisionId));
  for (const req of requiredDecisions) {
    assert(decisionIds.has(req), `Missing B06 decision catalog entry: ${req}`);
  }
  let running = b06.minimumCoherentBundleTrajectory[0].cumulativeCells;
  assert(running === releasedCount, `B06 baseline mismatch: ${running} != ${releasedCount}`);
  for (const st of b06.minimumCoherentBundleTrajectory) {
    running += st.cellsUnlockedDelta;
    assert(running === st.cumulativeCells, `B06 trajectory mismatch at ${st.stage}`);
  }
  assert(running === expectedActive334.size, `B06 trajectory must end at ${expectedActive334.size}, got ${running}`);

  // 9. Protected-path non-mutation check
  const gitStatus = execFileSync('git', ['status', '--porcelain'], { cwd: REPO_ROOT, encoding: 'utf8' });
  const touchedPaths = gitStatus
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.slice(3).trim().replace(/^"(.*)"$/, '$1'));
  for (const p of touchedPaths) {
    for (const prefix of PROTECTED_PATH_PREFIXES) {
      assert(!p.startsWith(prefix), `Protected path modified: ${p}`);
    }
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    totalCanonicalCells: universe948.size,
    activeResearchScopeCells: expectedActive334.size,
    unreleasedActiveCells: expectedActive334.size - releasedCount,
    eligibleToProgressNow: b02.eligibleToProgressNowCellCount,
    editorialDraftsCount: b04b05.draftCount,
    verifiedWitnessesCount: verifiedWitnesses,
    primaryBlockerCounts: recomputedPrimary,
    marginalBlockerCounts: recomputedMarginal,
    categoryCounts948: recomputed948,
  };
}

if (process.argv.includes('--check')) {
  const result = verifyWave23SupportingActivationReadiness();
  console.log(JSON.stringify(result, null, 2));
}
