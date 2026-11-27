#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 23 Cohort E (Workstreams E01-E02):
 *   - `wave23-canonical-research-index.v1.json`
 *   - `README.md`
 *
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * strict INERT / WITHHELD / AI_NO_DECISION locks, absence of forbidden evaluative keys,
 * integrity of all 20 Wave 17-23 canonical artifacts (15 Wave 17-22 + 5 merged Wave 23),
 * 0 stale internal pins across all 20 JSON manifests (261 pins total: full-file,
 * packageSha256, and line-span pins), live V3/General-Star released truth on origin/main,
 * Wave 22/23 948-cell accounting & 44-record Shiba Feixing parity, and non-mutation of
 * Anti 1 single-writer planning files.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const INDEX_JSON_PATH = path.join(PKG_DIR, 'wave23-canonical-research-index.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave23ConsolidationIndex.test.mjs');

const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(`verifyWave23ConsolidationIndex: ${msg}`);
}

function checkLfAndPathHygiene(absPath) {
  const buf = fs.readFileSync(absPath);
  assertCondition(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assertCondition(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assertCondition(
    !LOCAL_PATH_LEAK_RE.test(text),
    `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`,
  );
  return text;
}

function scanForbiddenKeys(obj, prefix = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanForbiddenKeys(el, `${prefix}[${idx}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    scanForbiddenKeys(v, `${prefix}.${k}`);
  }
}

function collectAndVerifyPins(obj, sourceRel, state) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (const item of obj) collectAndVerifyPins(item, sourceRel, state);
    return;
  }
  if (typeof obj.path === 'string' && (obj.lfSha256 || obj.sha256 || obj.packageSha256 || obj.fullFileSha256)) {
    const abs = path.join(REPO_ROOT, obj.path);
    const exists = fs.existsSync(abs);
    let ok = false;
    if (exists) {
      const raw = lf(fs.readFileSync(abs, 'utf8'));
      const actualLf = sha256Lf(raw);
      if (obj.startLine !== undefined && obj.endLine !== undefined && obj.fullFileSha256) {
        const span = raw.split('\n').slice(obj.startLine - 1, obj.endLine).join('\n');
        const spanSha = sha256Lf(span);
        ok = actualLf === obj.fullFileSha256 && (!obj.sha256 || spanSha === obj.sha256);
      } else {
        let actualPkg = null;
        if (obj.path.endsWith('.json')) {
          try {
            actualPkg = JSON.parse(raw).packageSha256 || null;
          } catch {
            actualPkg = null;
          }
        }
        ok =
          (!obj.lfSha256 || obj.lfSha256 === actualLf) &&
          (!obj.sha256 || obj.sha256 === actualLf) &&
          (!obj.packageSha256 || obj.packageSha256 === actualPkg);
      }
    }
    state.total += 1;
    if (!ok) state.stale.push({ sourceRel, target: obj.path });
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'inputPins' && v && typeof v === 'object' && !Array.isArray(v)) {
      for (const [rel, expectedSha] of Object.entries(v)) {
        const abs = path.join(REPO_ROOT, rel);
        const ok = fs.existsSync(abs) && sha256Lf(fs.readFileSync(abs, 'utf8')) === expectedSha;
        state.total += 1;
        if (!ok) state.stale.push({ sourceRel, target: rel });
      }
    } else {
      collectAndVerifyPins(v, sourceRel, state);
    }
  }
}

export function verifyWave23ConsolidationIndex() {
  const jsonText = checkLfAndPathHygiene(INDEX_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(TEST_PATH);

  const linkReport = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(
    linkReport.length === 0,
    `Broken markdown links in README.md: ${JSON.stringify(linkReport)}`,
  );

  const pkg = JSON.parse(jsonText);
  assertCondition(pkg.schema === 'b3.anti2-wave23-consolidation-index/1', 'Unexpected schema');
  assertCondition(pkg.baselineCommitSha === 'bd2d56806acda485d5dffedaa2e56717f8b36749', 'baselineCommitSha must match bd2d5680');
  assertCondition(pkg.status === 'INERT', 'status must be INERT');
  assertCondition(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assertCondition(pkg.editorialRelease === 'WITHHELD', 'editorialRelease must be WITHHELD');
  assertCondition(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assertCondition(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assertCondition(pkg.publicExposure === false, 'publicExposure must be false');
  assertCondition(pkg.promotedToCatalog === false, 'promotedToCatalog must be false');
  assertCondition(pkg.runtimeActivated === false, 'runtimeActivated must be false');
  assertCondition(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assertCondition(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assertCondition(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assertCondition(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assertCondition(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assertCondition(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assertCondition(pkg.expertVerified === false, 'expertVerified must be false');
  assertCondition(pkg.winnerProfileId === null, 'winnerProfileId must be null');
  assertCondition(pkg.decisionOutcome === 'AI_NO_DECISION', 'decisionOutcome must be AI_NO_DECISION');
  assertCondition(pkg.definiteFutureEventPredictionsAllowed === false, 'definiteFutureEventPredictionsAllowed must be false');
  assertCondition(pkg.scoring === 'NONE', 'scoring must be NONE');
  assertCondition(pkg.netting === false, 'netting must be false');
  scanForbiddenKeys(pkg);

  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(pkgWithoutSha), 'utf8').digest('hex');
  assertCondition(recordedSha === computedSha, `packageSha256 mismatch: recorded=${recordedSha}, computed=${computedSha}`);
  assertCondition(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');

  // Verify all 20 Wave 17-23 artifacts (15 Wave 17-22 + 5 Wave 23) and zero stale internal pins
  assertCondition(Array.isArray(pkg.wave17To23ArtifactCatalog) && pkg.wave17To23ArtifactCatalog.length === 20, 'Expected 20 Wave 17-23 artifacts');
  const catalogIds = new Set();
  const pinAudit = { total: 0, stale: [] };

  for (const item of pkg.wave17To23ArtifactCatalog) {
    assertCondition(!catalogIds.has(item.artifactId), `Duplicate artifactId: ${item.artifactId}`);
    catalogIds.add(item.artifactId);

    for (const rel of [item.jsonPath, item.readmePath, item.verifyScriptPath, item.testPath]) {
      assertCondition(fs.existsSync(path.join(REPO_ROOT, rel)), `Missing catalog path: ${rel}`);
    }

    const raw = fs.readFileSync(path.join(REPO_ROOT, item.jsonPath), 'utf8');
    const actualLf = sha256Lf(raw);
    const parsed = JSON.parse(raw);
    assertCondition(actualLf === item.lfSha256, `LF SHA mismatch on ${item.jsonPath}: ${actualLf} != ${item.lfSha256}`);
    assertCondition(parsed.schema === item.schema, `Schema mismatch on ${item.jsonPath}`);
    assertCondition((parsed.packageSha256 || null) === item.packageSha256, `packageSha256 mismatch on ${item.jsonPath}`);

    collectAndVerifyPins(parsed, item.jsonPath, pinAudit);
  }

  assertCondition(pinAudit.stale.length === 0, `Stale pins found: ${JSON.stringify(pinAudit.stale)}`);
  assertCondition(pkg.stalePinsAudit.totalInternalPinsChecked === pinAudit.total, `Pin audit count mismatch: recorded=${pkg.stalePinsAudit.totalInternalPinsChecked}, actual=${pinAudit.total}`);
  assertCondition(pkg.stalePinsAudit.stalePinsCount === 0, 'stalePinsCount must be 0');

  // Verify canonicalResearchIndex targets exist
  for (const [domain, entry] of Object.entries(pkg.canonicalResearchIndex)) {
    assertCondition(fs.existsSync(path.join(REPO_ROOT, entry.authoritativePath)), `Missing authoritativePath for ${domain}: ${entry.authoritativePath}`);
    for (const comp of entry.companionPaths || []) {
      assertCondition(fs.existsSync(path.join(REPO_ROOT, comp)), `Missing companionPath for ${domain}: ${comp}`);
    }
  }

  // Verify live released truth on origin/main
  const v3Path = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
  const v3Raw = fs.readFileSync(v3Path, 'utf8');
  const v3Sha = sha256Lf(v3Raw);
  const v3 = JSON.parse(v3Raw);
  const census14 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json'), 'utf8'));
  const suppStarIds = new Set(census14.cells.map((c) => c.starId));
  const released = v3.candidates.filter((c) => c.publication === 'released');
  const withheld = v3.candidates.filter((c) => c.publication !== 'released');
  const majorRel = released.filter((c) => !suppStarIds.has(c.publicContent.starId));
  const suppRel = released.filter((c) => suppStarIds.has(c.publicContent.starId));
  const majorCells = new Set(majorRel.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const suppCells = new Set(suppRel.map((c) => `${c.publicContent.starId}:${c.publicContent.palace}`));
  const genMajor = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/stars/star-release.v2.json'), 'utf8'));
  const genSupp = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/stars/supporting-star-release.v1.json'), 'utf8'));

  const liveTruth = pkg.anti1ReconciliationPackage.liveReleasedTruth;
  assertCondition(v3Sha === liveTruth.v3ReleaseLfSha256, 'v3-release.v1.json LF SHA mismatch');
  assertCondition(v3.candidates.length === liveTruth.v3TotalRegistered, 'v3TotalRegistered mismatch');
  assertCondition(released.length === liveTruth.v3ReleasedUnits, 'v3ReleasedUnits mismatch');
  assertCondition(withheld.length === liveTruth.v3WithheldUnits, 'v3WithheldUnits mismatch');
  assertCondition(majorCells.size === liveTruth.majorStarsReleasedCells, 'majorStarsReleasedCells mismatch');
  assertCondition(majorRel.length === liveTruth.majorStarsReleasedUnits, 'majorStarsReleasedUnits mismatch');
  assertCondition(suppCells.size === liveTruth.supportingReleasedCells, 'supportingReleasedCells mismatch');
  assertCondition(suppRel.length === liveTruth.supportingReleasedUnits, 'supportingReleasedUnits mismatch');
  assertCondition(genMajor.stars.filter((s) => s.publication === 'released').length === liveTruth.generalMajorStarsReleased, 'generalMajorStarsReleased mismatch');
  assertCondition(genSupp.stars.filter((s) => s.publication === 'released').length === liveTruth.generalSupportingStarsReleased, 'generalSupportingStarsReleased mismatch');

  // Verify parity with Wave 22 PR #978 accounting & 44-record Shiba Feixing matrix
  const w22 = JSON.parse(
    fs.readFileSync(
      path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json'),
      'utf8',
    ),
  );
  const rec = pkg.anti1ReconciliationPackage.reconciledResearchMetricsPostWave23;
  assertCondition(
    rec.historicalCumulativeSupportingScope === w22.accountingCorrection.correctedScopeMetrics.historicalCumulativeDistinctResearchScope,
    'historicalCumulativeSupportingScope drift vs W22 PR #978',
  );
  assertCondition(
    rec.activeEligibleSupportingScope === w22.accountingCorrection.correctedScopeMetrics.activeEligibleResearchScope,
    'activeEligibleSupportingScope drift vs W22 PR #978',
  );
  const sum948 = Object.values(rec.categoryBreakdown948).reduce((a, b) => a + b, 0);
  assertCondition(sum948 === 948, `categoryBreakdown948 must sum to 948, got ${sum948}`);
  assertCondition(
    canonicalJson(rec.categoryBreakdown948) === canonicalJson(w22.accountingCorrection.mutuallyExclusivePartition948.categoryCounts),
    'categoryBreakdown948 drift vs W22 PR #978',
  );
  assertCondition(
    canonicalJson(rec.wanli1607CompatibilityDispositions44) === canonicalJson(w22.schoolCompatibility44.accounting.dispositionCounts),
    'wanli1607CompatibilityDispositions44 drift vs W22 PR #978',
  );

  // Verify PR #976 merged state & PR #968 open state on bd2d5680
  assertCondition(rec.prStatusOnOriginMain.pr976.mergedOnOriginMain === true, 'pr976 must be marked merged on bd2d5680');
  assertCondition(rec.prStatusOnOriginMain.pr968.mergedOnOriginMain === false, 'pr968 must remain marked open on bd2d5680');
  assertCondition(fs.existsSync(path.join(REPO_ROOT, 'backend/test/privatePipelineCacheCorrectness.test.mjs')), 'PR #976 test missing');

  // Verify Anti 1 single-writer planning files remain untouched at baseline
  const succPath = path.join(REPO_ROOT, 'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json');
  const succRaw = fs.readFileSync(succPath, 'utf8');
  assertCondition(
    sha256Lf(succRaw) === pkg.anti1ReconciliationPackage.currentRepoBaseline.successorV1LfSha256,
    'successor.v1.json must remain untouched by Cohort E',
  );
  const currentStatusText = fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/CURRENT_STATUS.md'), 'utf8');
  const masterRoadmapText = fs.readFileSync(path.join(REPO_ROOT, 'docs/planning/MASTER_ROADMAP.md'), 'utf8');
  assertCondition(currentStatusText.includes('3455a367'), 'CURRENT_STATUS.md baseline anchor unexpected');
  assertCondition(masterRoadmapText.includes('3455a367'), 'MASTER_ROADMAP.md baseline anchor unexpected');

  assertCondition(readmeText.includes('## 4. Five-Point Anti 1 Handoff'), 'README.md must include 5-Point Anti 1 Handoff section');

  return {
    ok: true,
    packageSha256: recordedSha,
    artifactsCataloged: catalogIds.size,
    internalPinsVerified: pinAudit.total,
    stalePinsCount: pinAudit.stale.length,
    canonicalDomainsIndexed: Object.keys(pkg.canonicalResearchIndex).length,
    supersessionChains: pkg.supersessionLineageChains.length,
    v3ReleasedUnits: released.length,
    v3WithheldUnits: withheld.length,
    supportingHistoricalScope: rec.historicalCumulativeSupportingScope,
    supportingActiveScope: rec.activeEligibleSupportingScope,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = process.argv.slice(2);
  if (args.length > 0 && !args.includes('--check')) {
    throw new Error(`Unsupported arguments: ${args.join(' ')}`);
  }
  const result = verifyWave23ConsolidationIndex();
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
