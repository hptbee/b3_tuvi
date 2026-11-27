#!/usr/bin/env node
/**
 * Fail-closed verifier for Anti 2 Wave 24 (Cohort B, Workstreams B01-B12):
 * Supporting Knowledge Independent Draft/Witness Audit, 184-Cell Cohort Partition,
 * Wave 18 / Wave 20-21 / Released Backup Audits & Ranked Batch Queue.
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
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave24-supporting-quality-and-cohorts.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const AUDIT_MD_PATH = path.join(PKG_DIR, 'DRAFT_AND_WITNESS_FIDELITY_AUDIT.md');
export const COHORTS_MD_PATH = path.join(PKG_DIR, 'GATED_184_AND_RANKED_QUEUE.md');

const PROTECTED_PATH_PREFIXES = [
  'backend/src/knowledge/v3Release/',
  'backend/src/knowledge/stars/aiReleasePolicy.js',
  'backend/src/',
  'docs/planning/',
  'CURRENT_STATUS.md',
  'MASTER_ROADMAP.md',
  'backend/private/',
  '.b3/',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/',
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/',
  'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/',
  'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/',
  'docs/engineering/release-preparation/supporting-wave23-activation-readiness/',
];

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave24SupportingQuality: ${message}`);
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
      throw new Error(`verifyWave24SupportingQuality: Unsupported AST op: ${node.op}`);
  }
}

export function verifyWave24SupportingQuality() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(AUDIT_MD_PATH);
  checkLfAndPathHygiene(COHORTS_MD_PATH);
  checkLfAndPathHygiene(__filename);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.supporting-wave24-quality-and-cohorts/1', 'Unexpected schema');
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
  assert(pkg.winnerProfileId === null, 'winnerProfileId must be null');
  assert(pkg.decisionOutcome === 'AI_NO_DECISION', 'decisionOutcome must be AI_NO_DECISION');

  // 2. Canonical packageSha256 & README pin
  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = crypto
    .createHash('sha256')
    .update(canonicalJson(pkgWithoutSha), 'utf8')
    .digest('hex');
  assert(recordedSha === computedSha, `packageSha256 mismatch: ${recordedSha} != ${computedSha}`);
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  // 3. B01: Verify all 14 pinned inputs (including all 12 Wave 23 pins + Wave 23 + v3-release)
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 14, 'Expected 14 inputArtifactPins');
  const pinnedData = {};
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    const raw = fs.readFileSync(abs, 'utf8');
    assert(sha256Lf(raw) === pin.lfSha256, `lfSha256 mismatch for ${pin.path}`);
    const parsed = JSON.parse(raw);
    if (pin.packageSha256) {
      assert(parsed.packageSha256 === pin.packageSha256, `packageSha256 mismatch for ${pin.path}`);
      assert(readmeText.includes(pin.packageSha256), `README.md must pin ${pin.packageSha256}`);
    }
    pinnedData[pin.path] = parsed;
  }

  const w23 = pinnedData['docs/engineering/release-preparation/supporting-wave23-activation-readiness/wave23-supporting-activation-readiness.v1.json'];
  const w20 = pinnedData['docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json'];
  const w21 = pinnedData['docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json'];
  const w22 = pinnedData['docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json'];
  const l241 = pinnedData['docs/engineering/release-preparation/supporting-wave16-evidence-contracts/evidence-readiness-contract-and-241-ledger.v1.json'];
  const w18 = pinnedData['docs/engineering/release-preparation/supporting-wave18-wave3-expansion/supporting-wave18-wave3-expansion.v1.json'];
  const v3 = pinnedData['backend/src/knowledge/v3Release/v3-release.v1.json'];

  for (const w23Pin of w23.inputArtifactPins) {
    assert(Boolean(pinnedData[w23Pin.path]), `Missing Wave 23 input pin in Wave 24: ${w23Pin.path}`);
  }
  assert(pkg.b01Wave23ConsumptionAndPinAudit.all12PinsVerified === true, 'all12PinsVerified must be true');

  // 4. B02: 25 Draft fidelity audit
  const b02 = pkg.b02DraftFidelityAudit25;
  assert(b02.totalDraftsAudited === 25 && b02.records25.length === 25, 'Expected 25 draft audit records');
  const w23DraftIds = new Set(w23.b04B05EditorialDraftsAndWitnesses.editorialDrafts25.map((d) => d.draftId));
  const auditedDraftIds = new Set(b02.records25.map((r) => r.draftId));
  assert(setsEqual(w23DraftIds, auditedDraftIds), 'B02 audited draftIds must match Wave 23 25 drafts');
  const recomputedDraftVerdicts = {};
  for (const r of b02.records25) {
    recomputedDraftVerdicts[r.verdict] = (recomputedDraftVerdicts[r.verdict] || 0) + 1;
    assert(r.sourceAuthentication === 'UNRESOLVED' && r.rights === 'UNRESOLVED', `Draft lock check failed on ${r.draftId}`);
  }
  assert(JSON.stringify(recomputedDraftVerdicts) === JSON.stringify(b02.verdictCounts), 'B02 verdictCounts drift');

  // 5. B03: Live verification of all 75 Wave 23 witnesses + 8 adversarial counterexamples
  const b03 = pkg.b03WitnessQualityAudit75;
  assert(b03.totalWitnessesAudited === 75 && b03.perDraftWitnessAudit25.length === 25, 'Expected 75 witnesses / 25 draft rows');
  const draftById = Object.fromEntries(w23.b04B05EditorialDraftsAndWitnesses.editorialDrafts25.map((d) => [d.draftId, d]));
  let livePass75 = 0;
  for (const row of b03.perDraftWitnessAudit25) {
    const d = draftById[row.draftId];
    assert(Boolean(d), `Unknown draftId in B03: ${row.draftId}`);
    for (const kind of ['positive', 'negative', 'boundary']) {
      const w = d.witnesses[kind];
      const { normalizedChart } = castLocalChart(w.cast);
      const astVal = evalPredicateAst(d.semanticPredicate.ast, normalizedChart, w.cast);
      assert(astVal === row[kind].astEvaluated, `B03 astEvaluated mismatch on ${row.draftId} ${kind}`);
      assert(astVal === w.astEvaluated, `Wave 23 astEvaluated drift on ${row.draftId} ${kind}`);
      livePass75 += 1;
    }
  }
  assert(livePass75 === 75 && b03.syntacticLiveCastPassCount === 75, 'Expected 75/75 live witness evaluations');

  assert(Array.isArray(b03.adversarialCounterexamples) && b03.adversarialCounterexamples.length === 8, 'Expected 8 adversarial counterexamples');
  for (const adv of b03.adversarialCounterexamples) {
    const d = draftById[adv.targetDraftId];
    const { normalizedChart } = castLocalChart(adv.cast);
    const astVal = evalPredicateAst(d.semanticPredicate.ast, normalizedChart, adv.cast);
    assert(astVal === adv.astEvaluatedOnW23Ast, `Adversarial AST mismatch on ${adv.counterexampleId}`);
    if (adv.counterexampleId === 'W24-ADV-01') {
      const menhPalace = getPalace(normalizedChart, 'menh');
      const liem = menhPalace?.stars.find((s) => s.starId === 'liem_trinh');
      assert(liem && liem.brightness === 'H', 'W24-ADV-01 must verify live liem_trinh brightness=H');
      assert(adv.targetLiemTrinhBrightness === liem.brightness, 'W24-ADV-01 brightness field drift');
    }
    if (adv.counterexampleId === 'W24-ADV-02') {
      const menhPalace = getPalace(normalizedChart, 'menh');
      const liem = menhPalace?.stars.find((s) => s.starId === 'liem_trinh');
      assert(liem && liem.brightness === 'M', 'W24-ADV-02 must verify live liem_trinh brightness=M');
      assert(adv.targetLiemTrinhBrightness === liem.brightness, 'W24-ADV-02 brightness field drift');
    }
  }

  // 6. B04-B08: Exact 948/334/301/614/24/184 partition invariants (0 overlap with 24 Tier-1 and 33 released)
  const b04b08 = pkg.b04ToB08Gated184CohortAudit;
  const cells948 = w23.b01Canonical948ReadinessAudit.mutuallyExclusivePartition948.cells948;
  assert(cells948.length === 948, `Expected 948 canonical cells, got ${cells948.length}`);
  const active334Set = new Set(cells948.filter((c) => c.inActiveResearchScope334).map((c) => c.cell));
  const excluded614Set = new Set(cells948.filter((c) => !c.inActiveResearchScope334).map((c) => c.cell));
  const expected184 = new Set(cells948.filter((c) => c.readinessCategory === 'AUTHORED_CANDIDATE_BLOCKED_OR_GATED').map((c) => c.cell));
  const tier1Set = new Set(cells948.filter((c) => c.readinessCategory === 'AUTHORED_CANDIDATE_EVIDENCE_COMPLETE').map((c) => c.cell));
  const releasedSet = new Set(cells948.filter((c) => c.readinessCategory === 'RELEASED').map((c) => c.cell));
  const audited184Set = new Set(b04b08.cells184.map((c) => c.cell));

  assert(releasedSet.size === 33, `Expected 33 released cells, got ${releasedSet.size}`);
  assert(tier1Set.size === 24, `Expected 24 Tier-1 pure-J2 cells, got ${tier1Set.size}`);
  assert(active334Set.size === 334, `Expected 334 active cells, got ${active334Set.size}`);
  assert(excluded614Set.size === 614, `Expected 614 excluded cells, got ${excluded614Set.size}`);
  assert(releasedSet.size + 301 === active334Set.size, '33 + 301 must equal 334');
  assert(active334Set.size + excluded614Set.size === cells948.length, '334 + 614 must equal 948');
  assert(b04b08.totalGatedCells === 184 && b04b08.cells184.length === 184, 'Expected 184 gated cells');
  assert(setsEqual(audited184Set, expected184), '184 gated cell set mismatch against Wave 23');
  assert(setIntersect(audited184Set, tier1Set).size === 0, '184 cells must have 0 overlap with 24 Tier-1');
  assert(setIntersect(audited184Set, releasedSet).size === 0, '184 cells must have 0 overlap with 33 released');
  assert(b04b08.readyForEditorialReviewCount === 0, 'readyForEditorialReviewCount must remain 0');
  assert(b04b08.cells184.every((c) => c.readyForEditorialReview === false), 'No 184 cell may be forced into readyForEditorialReview');

  const cohortSum = Object.values(b04b08.cohort16Counts).reduce((a, b) => a + b, 0);
  const familySum = Object.values(b04b08.cohortFamilyCounts).reduce((a, b) => a + b, 0);
  const gateSum = Object.values(b04b08.primaryGate184Counts).reduce((a, b) => a + b, 0);
  assert(cohortSum === 184 && familySum === 184 && gateSum === 184, '184 partition sums must all equal 184');
  assert(b04b08.haoCrossCutting22.totalHaoCellsIn184 === 22, 'Expected 22 cross-cutting Hao cells in 184');
  assert(b04b08.haoCrossCutting22.mathematicallyUnreachableCount === 11, 'Expected 11 unreachable Hao clauses');

  // 7. B09: Wave 18 6 source-ready cells
  const b09 = pkg.b09Wave18SourceReady6Audit;
  assert(b09.totalReadyCellsAudited === 6 && b09.cells6.length === 6, 'Expected 6 Wave 18 cells');
  assert(b09.readyForUnGatedImplementationCount === 0, 'Wave 18 readyForUnGatedImplementationCount must be 0');
  const expectedW18 = new Set(w18.candidates49.filter((c) => c.w3Status === 'W3_SOURCE_READY').map((c) => c.cell));
  assert(setsEqual(new Set(b09.cells6.map((c) => c.cell)), expectedW18), 'B09 cells6 mismatch against Wave 18');
  assert(b09.cells6.every((c) => c.evidenceFileShaVerified === true), 'Wave 18 evidence SHA check failed');
  assert(
    b09.cells6.every((c) => typeof c.primaryDomainBlocker === 'string' && c.primaryDomainBlocker.length > 0 && !c.rationale.includes('undefined')),
    'B09 cells6 primaryDomainBlocker and rationale must be populated without undefined',
  );

  // 8. B10: Wave 20/21 53+5 vs 44-record 1607 matrix
  const b10 = pkg.b10Wave2021And1607MatrixAudit;
  assert(b10.totalW20W21Records === 58 && w20.records.length + w21.records.length === 58, 'Expected 58 W20/W21 records');
  assert(b10.pipelineNetNewCells53 === 53 && b10.wave21SourceReviewBackupCount === 5, 'Expected 53 pipeline + 5 backups');
  assert(b10.wanli1607Matrix44.totalRecords === 44 && w22.schoolCompatibility44.records44.length === 44, 'Expected 44 1607 matrix records');
  assert(b10.wanli1607Matrix44.compatibleWithNamPhaiWithoutIsolation === 0, '0 1607 cells may fold into Nam Phái');
  assert(b10.wanli1607Matrix44.superseded339Reintroduced === false, 'superseded339Reintroduced must be false');
  assert(b10.matrixAlignmentVerified === true, 'matrixAlignmentVerified must be true');

  // 9. B11: 5 released cells with W21 backups (0 replacements, exact V3 digests)
  const b11 = pkg.b11Released5ReplacementAudit;
  assert(b11.totalReleasedCellsWithW21Alternatives === 5 && b11.records5.length === 5, 'Expected 5 B11 records');
  assert(b11.replacementSpecsAuthorized === 0 && b11.releasedFilesOrPinsMutated === false, 'B11 must authorize 0 replacements');
  const v3ById = Object.fromEntries(v3.candidates.map((c) => [c.candidateId, c]));
  for (const r of b11.records5) {
    const live = v3ById[r.liveV3CandidateId];
    assert(Boolean(live) && live.publication === 'released', `Invalid live V3 candidate on ${r.cell}`);
    assert(live.contentDigest === r.liveV3ContentDigest, `Live V3 digest mismatch on ${r.cell}`);
    assert(r.verdict === 'SEPARATE_RESEARCH_ALTERNATIVE' && r.replacementAuthorized === false, `Invalid B11 verdict on ${r.cell}`);
  }

  // 10. B12: Ranked batch queue
  const b12 = pkg.b12RankedBatchQueue;
  assert(b12.queueEntries.length === 12, 'Expected 12 ranked queue entries');
  const qSum = b12.queueEntries.reduce((a, q) => a + q.cellCount, 0);
  assert(qSum === 301 && b12.totalPipelineUnreleasedCellsCovered === 301, `Ranked queue sum ${qSum} != 301`);
  assert(b12.queueEntries.every((q) => q.ownerAuthorized === false), 'Queue entries must have ownerAuthorized: false');

  // 11. Protected-path non-mutation check (working tree + committed diff vs origin/main)
  const ALLOWED_WAVE24_PREFIXES = [
    'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/',
    'backend/test/anti2Wave24SupportingQuality.test.mjs',
  ];
  const gitStatus = execFileSync('git', ['status', '--porcelain', '-uall'], { cwd: REPO_ROOT, encoding: 'utf8' });
  const workingTreePaths = gitStatus
    .split('\n')
    .filter((line) => line.length >= 4)
    .map((line) => {
      const rawPath = line.slice(3).replace(/\r$/, '').replace(/^"(.*)"$/, '$1');
      const arrowIdx = rawPath.indexOf(' -> ');
      return arrowIdx >= 0 ? rawPath.slice(arrowIdx + 4) : rawPath;
    });
  let committedDiffPaths = [];
  try {
    const diffOut = execFileSync('git', ['diff', '--name-only', 'origin/main...HEAD'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    committedDiffPaths = diffOut
      .split('\n')
      .map((l) => l.replace(/\r$/, '').trim())
      .filter(Boolean);
  } catch {
    // origin/main ref may be unavailable in isolated test clones
  }
  const allTouchedPaths = [...new Set([...workingTreePaths, ...committedDiffPaths])];
  for (const p of allTouchedPaths) {
    assert(
      ALLOWED_WAVE24_PREFIXES.some((prefix) => p.startsWith(prefix)),
      `Unexpected file outside Wave 24 owned paths: ${p}`,
    );
    for (const prefix of PROTECTED_PATH_PREFIXES) {
      assert(!p.startsWith(prefix), `Protected path modified: ${p}`);
    }
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    verifiedPinsCount: pkg.inputArtifactPins.length,
    totalCanonicalCells: cells948.length,
    activeResearchScopeCells: active334Set.size,
    releasedCellsCount: releasedSet.size,
    unreleasedActiveCells: active334Set.size - releasedSet.size,
    excludedOutsideActiveCells: excluded614Set.size,
    tier1PureJ2CellsCount: tier1Set.size,
    draftsAuditedCount: b02.totalDraftsAudited,
    draftVerdictCounts: b02.verdictCounts,
    witnessesAuditedCount: b03.totalWitnessesAudited,
    adversarialCounterexamplesCount: b03.adversarialCounterexamples.length,
    witnessVerdictCounts: b03.qualityVerdictCounts,
    gatedCells184Count: b04b08.totalGatedCells,
    gatedUnits184Count: b04b08.totalActiveUnitsIn184,
    wave18SourceReadyCount: b09.totalReadyCellsAudited,
    w2021TotalRecords: b10.totalW20W21Records,
    wanli1607MatrixCount: b10.wanli1607Matrix44.totalRecords,
    b11ReleasedBackupCount: b11.totalReleasedCellsWithW21Alternatives,
    rankedQueueUnreleasedCellsCovered: qSum,
  };
}

if (process.argv.includes('--check')) {
  const result = verifyWave24SupportingQuality();
  console.log(JSON.stringify(result, null, 2));
}
