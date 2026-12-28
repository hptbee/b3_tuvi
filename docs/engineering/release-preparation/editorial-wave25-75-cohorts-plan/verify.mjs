#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 1 Wave 25 Lane 2 Workstream B (B01-B10):
 *   - `revisions34-38-allocation-plan.v1.json`
 *   - `README.md`
 *   - `backend/test/anti1Wave25Baseline75Cohorts.test.mjs`
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { canonicalJson, RELEASE_POLICY } from '../../../../backend/src/knowledge/stars/starContent.js';
import { readV3Inputs, V3_LIBRARY } from '../../../../backend/scripts/buildV3Release.mjs';
import {
  EDITORIAL_FIELDS,
  digestOf,
  exact,
  recordOf,
  rightsWordingIn,
  servedTexts,
  validPublicContent,
  validPublicEditorial,
} from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { v3AiReleaseEvaluator } from '../../../../backend/src/knowledge/v3Release/v3Policy.js';
import {
  RECORDED_V3_CORRECTIONS,
  RECORDED_V3_QA_FINDINGS,
  qaFindingReportPath,
} from '../../../../backend/src/knowledge/v3Release/v3Revisions.js';
import { personalPredictionHits } from '../../../../backend/src/knowledge/semantics/personalPrediction.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import {
  mainTrineDisclosureOf,
  pr968TrineDisclosureOf,
  trineFindingsWith,
} from '../editorial-wave24-75-baseline-remediation/verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PLAN_JSON_PATH = path.join(PKG_DIR, 'revisions34-38-allocation-plan.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti1Wave25Baseline75Cohorts.test.mjs');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const EXPECTED_COHORT_SPECS = [
  {
    cohortId: 'COHORT_A1',
    revisionNumber: 34,
    qaRange: Array.from({ length: 15 }, (_, i) => `V3-QA-${27 + i}`),
    starBreakdown: { thai_duong: 2, tu_vi: 11, vu_khuc: 2 },
    dualCount: 0,
  },
  {
    cohortId: 'COHORT_A2',
    revisionNumber: 35,
    qaRange: Array.from({ length: 15 }, (_, i) => `V3-QA-${42 + i}`),
    starBreakdown: { thien_co: 6, thien_phu: 9 },
    dualCount: 0,
  },
  {
    cohortId: 'COHORT_A3',
    revisionNumber: 36,
    qaRange: Array.from({ length: 15 }, (_, i) => `V3-QA-${57 + i}`),
    starBreakdown: { thien_dong: 6, thien_tuong: 9 },
    dualCount: 1,
  },
  {
    cohortId: 'COHORT_A4',
    revisionNumber: 37,
    qaRange: Array.from({ length: 15 }, (_, i) => `V3-QA-${72 + i}`),
    starBreakdown: { cu_mon: 8, that_sat: 7 },
    dualCount: 5,
  },
  {
    cohortId: 'COHORT_A5',
    revisionNumber: 38,
    qaRange: Array.from({ length: 15 }, (_, i) => `V3-QA-${87 + i}`),
    starBreakdown: { liem_trinh: 5, pha_quan: 5, thai_am: 1, thien_luong: 4 },
    dualCount: 4,
  },
];

const ADVERSE = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const nodes = (n) =>
  !n || typeof n !== 'object'
    ? []
    : Array.isArray(n)
      ? n.flatMap(nodes)
      : [...(typeof n.op === 'string' ? [n] : []), ...Object.values(n).flatMap(nodes)];

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertGovernanceLocks(obj, label) {
  assertCondition(obj?.status === 'INERT', `${label} status must be INERT`);
  assertCondition(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assertCondition(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
  assertCondition(
    obj?.editorialReviewStatus === 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW',
    `${label} editorialReviewStatus must be AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW`,
  );
  assertCondition(obj?.registeredInV3Release === false, `${label} registeredInV3Release must be false`);
  assertCondition(obj?.interpretationAllowed === false, `${label} interpretationAllowed must be false`);
  assertCondition(obj?.publicExposure === false, `${label} publicExposure must be false`);
  assertCondition(obj?.promotedToCatalog === false, `${label} promotedToCatalog must be false`);
  assertCondition(obj?.runtimeActivated === false, `${label} runtimeActivated must be false`);
  assertCondition(obj?.ownerAuthorized === false, `${label} ownerAuthorized must be false`);
  assertCondition(obj?.releaseAuthorized === false, `${label} releaseAuthorized must be false`);
  assertCondition(obj?.isPermissionToPublish === false, `${label} isPermissionToPublish must be false`);
  assertCondition(obj?.claimedReleasedDelta === 0, `${label} claimedReleasedDelta must be 0`);
  assertCondition(obj?.sourceAuthentication === 'UNRESOLVED', `${label} sourceAuthentication must be UNRESOLVED`);
  assertCondition(obj?.rights === 'UNRESOLVED', `${label} rights must be UNRESOLVED`);
  assertCondition(obj?.expertVerified === false, `${label} expertVerified must be false`);
  assertCondition(obj?.winnerProfileId === null, `${label} winnerProfileId must be null`);
  assertCondition(obj?.decisionOutcome === 'AI_NO_DECISION', `${label} decisionOutcome must be AI_NO_DECISION`);
  assertCondition(
    obj?.definiteFutureEventPredictionsAllowed === false,
    `${label} definiteFutureEventPredictionsAllowed must be false`,
  );
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
}

function scanKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanKeys(v, `${prefix}.${k}`);
  }
}

function verifyProofReceipt(obj, label) {
  const clone = structuredClone(obj);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && /^[0-9a-f]{64}$/.test(recorded), `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

export function verifyWave25Baseline75CohortsPlan() {
  const trackedFiles = [__filename, PLAN_JSON_PATH, README_PATH, TEST_PATH];
  for (const fp of trackedFiles) {
    const raw = fs.readFileSync(fp);
    assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    const txt = raw.toString('utf8');
    if (fp !== __filename) {
      assertCondition(
        !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(txt),
        `Absolute local path leaked in ${path.relative(REPO_ROOT, fp)}`,
      );
    }
  }

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const doc = JSON.parse(fs.readFileSync(PLAN_JSON_PATH, 'utf8'));
  assertCondition(doc.schema === 'b3.wave25-revisions34-38-allocation-plan/1', 'Unexpected plan schema');
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && /^[0-9a-f]{64}$/.test(packageSha256), 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  scanKeys(doc);
  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');
  assertCondition(doc.revisions34To38CommittedOnHead === false, 'revisions34To38CommittedOnHead must be false');
  assertCondition(doc.v3TrineDisclosureBaselineCount === 75, 'v3TrineDisclosureBaselineCount must be 75');
  assertCondition(doc.v3TrineDisclosureBaselinePreserved === true, 'v3TrineDisclosureBaselinePreserved must be true');
  assertCondition(doc.newlyReleasedCount === 0, 'newlyReleasedCount must be 0');
  assertCondition(doc.stagedRemediationCountTotal === 91, 'stagedRemediationCountTotal must be 91');

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');

  // Verify upstream references (#998, #991, v3-release.v1.json, v3TrineDisclosureBaseline.json)
  verifyProofReceipt(doc.upstreamConsumption, 'upstreamConsumption');
  const w24Path = path.join(REPO_ROOT, doc.upstreamConsumption.wave24PackagePath);
  const w23Path = path.join(REPO_ROOT, doc.upstreamConsumption.wave23PackagePath);
  const artPath = path.join(REPO_ROOT, doc.upstreamConsumption.v3ReleaseArtifactPath);
  const basePath = path.join(REPO_ROOT, doc.upstreamConsumption.v3TrineDisclosureBaselinePath);

  const HIST_BASE = '73987577ff4114292cc592b8d6624bc162c22b69';
  const histShow = (rel) =>
    execFileSync('git', ['show', `${HIST_BASE}:${rel}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }).replaceAll('\r\n', '\n');
  const histListTree = (relDir) =>
    execFileSync('git', ['ls-tree', '--name-only', `${HIST_BASE}:${relDir}`], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    })
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();

  const w24 = JSON.parse(fs.readFileSync(w24Path, 'utf8'));
  const w23 = JSON.parse(fs.readFileSync(w23Path, 'utf8'));
  const artRaw = histShow('backend/src/knowledge/v3Release/v3-release.v1.json');
  const baseRaw = histShow('backend/test/fixtures/v3TrineDisclosureBaseline.json');
  const art = JSON.parse(artRaw);
  const baseline = JSON.parse(baseRaw);

  const liveArt = JSON.parse(fs.readFileSync(artPath, 'utf8'));
  const liveBaseline = JSON.parse(fs.readFileSync(basePath, 'utf8'));
  assertCondition(
    JSON.stringify(liveBaseline.unitIds) === JSON.stringify(['P2:cu_mon:tu_tuc:1']),
    'Live v3TrineDisclosureBaseline.json must reflect Stage 2 shrink to [P2:cu_mon:tu_tuc:1]',
  );
  const liveReleasedIds = new Set(
    liveArt.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
  );
  const liveCandidateIds = new Set(liveArt.candidates.map((c) => c.candidateId));
  const liveBaselineWithheldIds = new Set(
    liveBaseline.unitIds.map((uid) => `v3u-${Buffer.from(uid, 'utf8').toString('base64url')}`),
  );
  assertCondition(
    Array.isArray(liveArt.candidates)
      && liveArt.candidates.length >= 323
      && liveReleasedIds.size >= 312
      && art.candidates.every((c) => liveCandidateIds.has(c.candidateId))
      && art.candidates
        .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId))
        .every((c) => liveReleasedIds.has(c.candidateId)),
    'Live v3-release must monotonically preserve >= 312/323 released baseline',
  );

  const histArtRaw = execFileSync(
    'git',
    ['show', 'e02ca4543637cc57758122b29a256523baffa1df:backend/src/knowledge/v3Release/v3-release.v1.json'],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const hist7aeeRaw = execFileSync(
    'git',
    ['show', '7aee8de45c4e0672ddee794c839b64af71486eeb:backend/src/knowledge/v3Release/v3-release.v1.json'],
    { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  assertCondition(w24.packageSha256 === doc.upstreamConsumption.wave24PackageSha256, '#998 packageSha256 mismatch');
  assertCondition(w23.packageSha256 === doc.upstreamConsumption.wave23PackageSha256, '#991 packageSha256 mismatch');
  assertCondition(sha256Lf(histArtRaw) === doc.upstreamConsumption.v3ReleaseArtifactSha256, 'historical v3-release sha256 mismatch');
  assertCondition(
    sha256Lf(hist7aeeRaw) === '95a8d17f9e00e9bf27a3eaf4f76a1ec36657e0ca22d1de8b984a5ce703364e9b',
    '7aee8de4 v3-release sha256 mismatch',
  );
  assertCondition(
    sha256Lf(artRaw) === 'ef5d375eab0352711b909735bff012ca9c45515ceabbdda77087d111d86473b2',
    '73987577 v3-release sha256 mismatch',
  );
  assertCondition(sha256Lf(baseRaw) === doc.upstreamConsumption.v3TrineDisclosureBaselineSha256, 'baseline sha256 mismatch');
  assertCondition(baseline.unitIds.length === 75, 'v3TrineDisclosureBaseline.json must preserve all 75 entries');

  // Verify historical pre-Stage-2 REVISIONS-1..35 state at 73987577 AND live Stage-2 REVISIONS-36..42 state on HEAD
  verifyProofReceipt(doc.idCollisionAudit, 'idCollisionAudit');
  const revDir = path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/revisions');
  const revFiles = histListTree('docs/knowledge/releases/v3-interpretation-units/revisions')
    .filter((f) => /^REVISIONS-\d+\.json$/.test(f))
    .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
  assertCondition(revFiles.length === 35 && revFiles.at(-1) === 'REVISIONS-35.json', 'Expected REVISIONS-1..35 at 73987577');
  const liveRevFiles = fs
    .readdirSync(revDir)
    .filter((f) => /^REVISIONS-\d+\.json$/.test(f))
    .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
  assertCondition(liveRevFiles.length >= 42 && liveRevFiles.includes('REVISIONS-41.json') && liveRevFiles.includes('REVISIONS-42.json'), 'Expected Stage 2 REVISIONS-36..42 on live HEAD');

  const baselineStarSet = new Set(doc.cohorts.flatMap((c) => c.units.map((u) => u.starId)));
  const allocatedQaSet = new Set(doc.cohorts.flatMap((c) => c.qaFindingIds));
  const priorRevMap = new Map();
  for (const f of revFiles) {
    const revDoc = JSON.parse(histShow(`docs/knowledge/releases/v3-interpretation-units/revisions/${f}`));
    if (f === 'REVISIONS-34.json' || f === 'REVISIONS-35.json') {
      for (const rev of revDoc.revisions) {
        assertCondition(!baselineStarSet.has(rev.starId), `${f} overlaps 75-cohort starId ${rev.starId}`);
        const fid = typeof rev.motivatedBy === 'string' ? rev.motivatedBy : rev.motivatedBy?.findingId;
        assertCondition(!allocatedQaSet.has(fid), `${f} overlaps Cohort A findingId ${fid}`);
      }
      continue;
    }
    for (const rev of revDoc.revisions) {
      if (!priorRevMap.has(rev.starId)) priorRevMap.set(rev.starId, []);
      priorRevMap.get(rev.starId).push(f);
    }
  }

  const existingQaSet = new Set([
    ...Object.keys(RECORDED_V3_QA_FINDINGS).filter((id) => Number(id.slice('V3-QA-'.length)) <= 103),
    'V3-QA-08',
    ...Object.keys(RECORDED_V3_CORRECTIONS),
    ...w23.workstreamA07StagedRemediations.records.map((r) => r.stagedRevisionCandidate.motivatedBy.findingId),
  ]);
  const w23UnitSet = new Set(w23.workstreamA07StagedRemediations.records.map((r) => r.unitId));

  // Verify historical V3 inputs at 73987577 and all 5 cohorts (75 units)
  const histRevisionsObj = Object.fromEntries(
    revFiles.map((f) => [f, histShow(`docs/knowledge/releases/v3-interpretation-units/revisions/${f}`)]),
  );
  const histReports = {};
  for (const dirRel of [
    'docs/knowledge/releases/v3-interpretation-units/ai-reviews',
    'docs/knowledge/releases/v3-interpretation-units/qa-findings',
  ]) {
    for (const f of histListTree(dirRel)) {
      if (f.endsWith('.json')) histReports[`${dirRel}/${f}`] = histShow(`${dirRel}/${f}`);
    }
  }
  const histTryShow = (rel) => {
    try {
      return histShow(rel);
    } catch {
      return null;
    }
  };
  const inputs = readV3Inputs(V3_LIBRARY, REPO_ROOT + path.sep, {
    read: (p) => (histReports[p] ?? (p.startsWith('docs/knowledge/releases/') || p.startsWith('backend/src/knowledge/v3Release/') ? histTryShow(p) : fs.readFileSync(path.join(REPO_ROOT, p), 'utf8').replaceAll('\r\n', '\n'))),
    revisions: histRevisionsObj,
    reports: histReports,
  });
  assertCondition(!inputs.revisionProblem, `historical readV3Inputs revisionProblem: ${inputs.revisionProblem}`);
  const packet = JSON.parse(inputs.packet);
  const ledger = v3AiReleaseEvaluator.readLedger(inputs.aiLedger);
  const byStar = new Map(packet.records.map((r) => [r.starId, r]));
  const artByStar = new Map(art.candidates.map((c) => [c.candidateId, c]));
  const w24ByUnit = new Map(w24.workstreamA02ToA07Cohorts.records.map((r) => [r.unitId, r]));

  verifyProofReceipt(doc.auditB01ToB08Summary, 'auditB01ToB08Summary');
  assertCondition(doc.cohorts.length === 5, 'Expected 5 cohorts');

  const seenUnits = new Set();
  const seenQaIds = new Set();
  const seenAddedUnits = [];
  const simulatedByStar = new Map();
  let trineOnlyTotal = 0;
  let dualTotal = 0;
  let priorRevCount = 0;
  let zeroPriorRevCount = 0;

  for (let idx = 0; idx < EXPECTED_COHORT_SPECS.length; idx++) {
    const spec = EXPECTED_COHORT_SPECS[idx];
    const cohort = doc.cohorts[idx];
    verifyProofReceipt(cohort, cohort.cohortId);
    assertGovernanceLocks(cohort, cohort.cohortId);
    assertCondition(cohort.cohortId === spec.cohortId, `Cohort order mismatch at ${idx}`);
    assertCondition(cohort.revisionNumber === spec.revisionNumber, `${cohort.cohortId} revisionNumber mismatch`);
    assertCondition(cohort.revisionFile === `REVISIONS-${spec.revisionNumber}.json`, `${cohort.cohortId} revisionFile mismatch`);
    assertCondition(cohort.unitCount === 15 && cohort.units.length === 15, `${cohort.cohortId} unitCount must be 15`);
    assertCondition(JSON.stringify(cohort.qaFindingIds) === JSON.stringify(spec.qaRange), `${cohort.cohortId} QA IDs mismatch`);
    assertCondition(
      JSON.stringify(cohort.starBreakdown) === JSON.stringify(spec.starBreakdown),
      `${cohort.cohortId} starBreakdown mismatch`,
    );
    assertCondition(cohort.dualDisclosureCount === spec.dualCount, `${cohort.cohortId} dualDisclosureCount mismatch`);
    assertCondition(cohort.requiredReviewPolicy === RELEASE_POLICY, `${cohort.cohortId} policy mismatch`);

    for (let j = 0; j < cohort.units.length; j++) {
      const u = cohort.units[j];
      assertCondition(u.cohortId === cohort.cohortId, `${u.unitId} cohortId mismatch`);
      assertCondition(u.revisionFile === cohort.revisionFile, `${u.unitId} revisionFile mismatch`);
      assertCondition(u.allocatedQaFindingId === spec.qaRange[j], `${u.unitId} allocatedQaFindingId mismatch`);
      assertCondition(!existingQaSet.has(u.allocatedQaFindingId), `Collision with existing QA ID: ${u.allocatedQaFindingId}`);
      assertCondition(!seenQaIds.has(u.allocatedQaFindingId), `Duplicate QA ID: ${u.allocatedQaFindingId}`);
      seenQaIds.add(u.allocatedQaFindingId);

      assertCondition(!w23UnitSet.has(u.unitId), `Overlap with Workstream A unit: ${u.unitId}`);
      assertCondition(!seenUnits.has(u.unitId), `Duplicate unitId across cohorts: ${u.unitId}`);
      seenUnits.add(u.unitId);

      assertCondition(u.status === 'INERT' && u.publication === 'WITHHELD', `${u.unitId} must stay INERT/WITHHELD`);
      assertCondition(
        u.editorialReviewStatus === 'AWAITING_AUTHORIZED_GEMINI_4_CARBON_HIGH_REVIEW',
        `${u.unitId} editorialReviewStatus mismatch`,
      );

      const base = byStar.get(u.starId);
      const artC = artByStar.get(u.starId);
      const w24Rec = w24ByUnit.get(u.unitId);
      assertCondition(Boolean(base) && Boolean(artC) && Boolean(w24Rec), `Missing live/w24 record for ${u.unitId}`);
      assertCondition(u.predecessorContentDigest === base.contentDigest, `${u.unitId} predecessorContentDigest mismatch`);
      assertCondition(u.predecessorSourceRevision === base.sourceRevision, `${u.unitId} predecessorSourceRevision mismatch`);
      assertCondition(u.predecessorEditorialVersion === base.editorialVersion, `${u.unitId} predecessorEditorialVersion mismatch`);
      assertCondition(u.predecessorArtifactPublication === 'released' && artC.publication === 'released', `${u.unitId} must be released`);

      const ledgerLatest = ledger.value.get(u.starId)?.aiVerification?.at(-1);
      assertCondition(ledgerLatest?.decision === 'approved' && u.predecessorLedgerDecision === 'approved', `${u.unitId} must be approved in AI ledger`);
      assertCondition(u.qaFindingReportPath === qaFindingReportPath(u.starId, base.contentDigest), `${u.unitId} qaFindingReportPath mismatch`);

      const expectedPrior = priorRevMap.get(u.starId) ?? [];
      assertCondition(JSON.stringify(u.priorRevisionFiles) === JSON.stringify(expectedPrior), `${u.unitId} priorRevisionFiles mismatch`);
      if (expectedPrior.length > 0) priorRevCount++;
      else zeroPriorRevCount++;

      // AST adverse-star subset & non-trine evaluation check
      const palace = base.definition.anchors.functionPalaceId;
      const allAst = nodes([base.definition.condition, base.definition.exclusion]);
      const astAdverse = [...new Set(allAst.filter((n) => n.op === 'star_present' && n.target === palace && ADVERSE.has(n.starId)).map((n) => n.starId))].sort();
      const astNotTested = [...ADVERSE].filter((s) => !astAdverse.includes(s)).sort();
      assertCondition(JSON.stringify(u.astAdverseStarsInPalace) === JSON.stringify(astAdverse), `${u.unitId} astAdverseStarsInPalace mismatch`);
      assertCondition(JSON.stringify(u.astNotTestedAdverseStars) === JSON.stringify(astNotTested), `${u.unitId} astNotTestedAdverseStars mismatch`);
      assertCondition(
        !allAst.some((n) => n.op === 'tam_phuong_tu_chinh' && (n.starIds ?? []).some((s) => ADVERSE.has(s))),
        `${u.unitId} must not evaluate tam_phuong_tu_chinh over adverse stars`,
      );

      // Recompute recordOf with allocated V3-QA-XX findingId
      const priorAdded = base.editorialDefinition.revision?.addedSourceRefs ?? [];
      assertCondition(
        JSON.stringify(u.addedSourceRefsIds) === JSON.stringify(priorAdded.map((a) => a.id)),
        `${u.unitId} addedSourceRefsIds mismatch`,
      );
      if (priorAdded.length > 0) seenAddedUnits.push(u.unitId);

      const citable = new Set([...base.definition.lineage.sourceRefs.map((s) => s.id), ...priorAdded.map((s) => s.id)]);
      const sMap = w24Rec.stagedCandidate.sentenceMap;
      assertCondition(
        Array.isArray(sMap) &&
          sMap.length === EDITORIAL_FIELDS.length &&
          new Set(sMap.map((m) => m.field)).size === EDITORIAL_FIELDS.length &&
          sMap.every(
            (m) =>
              exact(m, ['field', 'sha256', 'sourceIds']) &&
              EDITORIAL_FIELDS.includes(m.field) &&
              m.sha256 === digestOf(w24Rec.stagedCandidate.editorial[m.field]) &&
              Array.isArray(m.sourceIds) &&
              m.sourceIds.every((id) => citable.has(id)),
          ),
        `${u.unitId} sentenceMap citability check failed`,
      );

      const revPreview = w24Rec.stagedCandidate.stagedRevisionPreview;
      const allocatedRec = recordOf(base.definition, {
        candidateVersion: w24Rec.stagedCandidate.candidateVersion,
        editorial: w24Rec.stagedCandidate.editorial,
        sentenceMap: sMap,
        revision: {
          revision: revPreview.revision,
          baseDigest: revPreview.baseDigest,
          motivatedBy: { kind: 'post_release_correction', findingId: u.allocatedQaFindingId },
          rationale: revPreview.rationale,
          ...(priorAdded.length ? { addedSourceRefs: priorAdded } : {}),
        },
        ...(base.editorialDefinition.servedUnder ? { servedUnder: base.editorialDefinition.servedUnder } : {}),
      });

      assertCondition(allocatedRec.editorialVersion === u.allocatedCandidateEditorialVersion, `${u.unitId} allocatedCandidateEditorialVersion mismatch`);
      assertCondition(allocatedRec.contentDigest === u.allocatedCandidateContentDigest, `${u.unitId} allocatedCandidateContentDigest mismatch`);
      assertCondition(digestOf(allocatedRec.publicContent) === u.candidatePublicContentSha256, `${u.unitId} candidatePublicContentSha256 mismatch`);
      assertCondition(allocatedRec.sourceRevision === base.sourceRevision, `${u.unitId} sourceRevision mutated`);
      const isPreW122Draft = (obj) => {
        const allow = /MDC-(?:P2SETS|D3|P2BR)\/1(?![A-Za-z0-9_/#-]|[.:][0-9A-Za-z])/g;
        const scrub = (v) => (typeof v === 'string' ? v.replace(allow, 'LEGACY_TOKEN') : v);
        return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Array.isArray(v) ? v.map(scrub) : scrub(v)]));
      };
      assertCondition(validPublicEditorial(w24Rec.stagedCandidate.editorial) || validPublicEditorial(isPreW122Draft(w24Rec.stagedCandidate.editorial)), `${u.unitId} invalid public editorial`);
      assertCondition(validPublicContent(allocatedRec.publicContent, u.unitId) || validPublicContent(isPreW122Draft(allocatedRec.publicContent), u.unitId), `${u.unitId} invalid public content`);
      assertCondition(!rightsWordingIn(allocatedRec.publicContent), `${u.unitId} rights wording detected`);

      const baseRuleG = personalPredictionHits(servedTexts(base.publicContent).join('\n'));
      const candRuleG = personalPredictionHits(servedTexts(allocatedRec.publicContent).join('\n'));
      assertCondition(candRuleG.length <= baseRuleG.length, `${u.unitId} Rule G regression`);

      const mainLint = trineFindingsWith([allocatedRec], [], mainTrineDisclosureOf);
      const prLint = trineFindingsWith([allocatedRec], [], pr968TrineDisclosureOf);
      assertCondition(mainLint.hard.length === 0 && mainLint.newOffenders.length === 0, `${u.unitId} failed main trine lint`);
      assertCondition(prLint.hard.length === 0 && prLint.newOffenders.length === 0, `${u.unitId} failed PR #968 trine lint`);

      if (u.isA07DualDisclosure) dualTotal++;
      else trineOnlyTotal++;

      simulatedByStar.set(u.starId, allocatedRec);
    }
  }

  assertCondition(seenUnits.size === 75, 'Cohort union must equal 75');
  assertCondition(JSON.stringify([...seenUnits].sort()) === JSON.stringify([...baseline.unitIds].sort()), 'Cohort union must match v3TrineDisclosureBaseline.json');
  assertCondition(seenQaIds.size === 75, 'Must allocate 75 distinct V3-QA IDs');
  assertCondition(trineOnlyTotal === 65 && dualTotal === 10, 'Expected 65 TRINE_ONLY + 10 dual-disclosure');
  assertCondition(priorRevCount === 15 && zeroPriorRevCount === 60, 'Expected 15 prior-revision + 60 rev-0 units');
  assertCondition(
    JSON.stringify(seenAddedUnits.sort()) ===
      JSON.stringify(['P2:liem_trinh:tu_tuc:1', 'P2:thien_luong:tu_tuc:1', 'P2:thien_phu:tu_tuc:1', 'P2:vu_khuc:tu_tuc:1']),
    'Expected exact 4 J2-604 addedSourceRefs units',
  );

  // Full 248-candidate isolated simulation with allocated REVISIONS-34..38 candidates
  const candidates = art.candidates.map((c) => byStar.get(c.candidateId));
  const simulatedAll = candidates.map((r) => simulatedByStar.get(r.starId) ?? r);
  const baseSet = new Set(baseline.unitIds);
  const simMain = trineFindingsWith(simulatedAll, [], mainTrineDisclosureOf);
  const simPr968 = trineFindingsWith(simulatedAll, [], pr968TrineDisclosureOf);
  assertCondition(simMain.offenders.filter((u) => baseSet.has(u)).length === 0, 'Main baseline offenders did not drop to 0 in simulation');
  assertCondition(simPr968.offenders.filter((u) => baseSet.has(u)).length === 0, 'PR #968 baseline offenders did not drop to 0 in simulation');

  verifyProofReceipt(doc.reconciliation91StagedVs0NewlyReleased, 'reconciliation91StagedVs0NewlyReleased');

  return {
    ok: true,
    packageSha256,
    wave24PackageSha256: w24.packageSha256,
    wave23PackageSha256: w23.packageSha256,
    totalAllocatedUnits: seenUnits.size,
    trineOnlyCount: trineOnlyTotal,
    dualDisclosureCount: dualTotal,
    workstreamAOverlapCount: 0,
    collisionCount: 0,
    priorRevisionUnitsCount: priorRevCount,
    addedSourceRefsJ2604Count: seenAddedUnits.length,
    v3TrineDisclosureBaselineCount: baseline.unitIds.length,
    newlyReleasedCount: doc.newlyReleasedCount,
    stagedRemediationCountTotal: doc.stagedRemediationCountTotal,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (!args.includes('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const summary = verifyWave25Baseline75CohortsPlan();
  console.log(JSON.stringify(summary, null, 2));
}
