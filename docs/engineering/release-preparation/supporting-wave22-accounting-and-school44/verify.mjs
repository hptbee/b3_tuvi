#!/usr/bin/env node
/**
 * Fail-closed verifier for Anti 2 Wave 22 (Workstreams A, B, T):
 * Set-based 948-cell accounting correction + Unified 44-record Shiba Feixing matrix.
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave22-corrected-948-accounting-and-school44.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const PROTECTED_PATH_PREFIXES = [
  'backend/src/knowledge/v3Release/',
  'backend/src/knowledge/stars/aiReleasePolicy.js',
  'docs/planning/adoption/',
  'docs/tuvi/RELEASE_GOVERNANCE_V2.md',
  'docs/tuvi/INTERPRETATION_EDITORIAL_POLICY.md',
  'CURRENT_STATUS.md',
  'MASTER_ROADMAP.md',
  'autonomousAuthority/',
  'backend/private/',
  'backend/src/engine/',
  'docs/engineering/release-preparation/supporting-wave19-canonical-948-census/',
  'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/',
  'docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/',
  'docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/',
];

const VALID_DISPOSITIONS = new Set([
  'VERIFIED_EQUIVALENT',
  'CONDITIONAL_EQUIVALENCE',
  'SCHOOL_SPECIFIC',
  'NAME_COLLISION',
  'PLACEMENT_CONFLICT',
  'PALACE_SCOPE_CONFLICT',
  'INSUFFICIENT_EVIDENCE',
]);

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, message) {
  if (!cond) throw new Error(`verifyWave22AccountingAndSchool44: ${message}`);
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

function wrapBranch(n) {
  return ((n - 1 + 1200) % 12) + 1;
}

function wanli1607Branch(starId, chiYearIndex, lunarMonth, lunarDay) {
  switch (starId) {
    case 'thien_dieu': return wrapBranch(2 + lunarMonth - 1);
    case 'thien_hinh': return wrapBranch(10 + lunarMonth - 1);
    case 'thien_hu': return wrapBranch(chiYearIndex + 6);
    case 'thien_khong': return wrapBranch(chiYearIndex + 2);
    case 'thien_phuc': return wrapBranch(chiYearIndex + 9);
    case 'thien_quy': return wrapBranch(chiYearIndex + 5);
    case 'thien_tho': return wrapBranch(chiYearIndex + 3);
    case 'hong_loan': return wrapBranch(chiYearIndex + 1);
    case 'bat_toa': return wrapBranch(3 + lunarMonth + lunarDay);
    case 'tam_thai': return wrapBranch(9 + lunarMonth + lunarDay);
    case 'thien_khoc': return wrapBranch(3 - chiYearIndex);
    case 'dieu_khach': return wrapBranch(chiYearIndex + 10);
    default: throw new Error(`Unknown starId ${starId}`);
  }
}

export function verifyWave22AccountingAndSchool44() {
  const jsonText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);

  const pkg = JSON.parse(jsonText);

  // 1. Fail-closed governance locks
  assert(pkg.schema === 'b3.supporting-wave22-accounting-and-school44/1', 'Unexpected schema');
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
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 5, 'Expected 5 inputArtifactPins');
  const pinnedData = {};
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    const raw = fs.readFileSync(abs, 'utf8');
    assert(sha256Lf(raw) === pin.lfSha256, `Input lfSha256 mismatch for ${pin.path}`);
    const parsed = JSON.parse(raw);
    if (pin.packageSha256) {
      assert(parsed.packageSha256 === pin.packageSha256, `Input packageSha256 mismatch for ${pin.path}`);
    }
    pinnedData[pin.path] = parsed;
    if (pin.packageSha256) {
      assert(readmeText.includes(pin.packageSha256), `README.md must pin ${pin.packageSha256}`);
    }
  }

  const w19 = pinnedData['docs/engineering/release-preparation/supporting-wave19-canonical-948-census/supporting-948-canonical-classification.v1.json'];
  const w20 = pinnedData['docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/supporting-wave20-external-classical-acquisition.v1.json'];
  const w21 = pinnedData['docs/engineering/release-preparation/supporting-wave21-external-classical-acquisition/supporting-wave21-external-classical-acquisition.v1.json'];
  const w21Sf = pinnedData['docs/engineering/release-preparation/school-mapping-wave21-shiba-feixing/wave21-shiba-feixing-25-compatibility.v1.json'];
  const succ = pinnedData['docs/engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v1.json'];

  // 4. Workstream A: Dynamic set-based verification over all 948 canonical cell IDs (zero hardcoded numbers)
  const w19Universe = new Set(w19.cells948.map((c) => c.cell));
  const w19ByCat = new Map();
  for (const c of w19.cells948) {
    if (!w19ByCat.has(c.canonicalCategory)) w19ByCat.set(c.canonicalCategory, new Set());
    w19ByCat.get(c.canonicalCategory).add(c.cell);
  }
  const catSet = (name) => w19ByCat.get(name) || new Set();

  const w19Structured = setUnion(
    catSet('RELEASED'),
    catSet('AUTHORED_CANDIDATE_EVIDENCE_COMPLETE'),
    catSet('AUTHORED_CANDIDATE_BLOCKED_OR_GATED'),
    catSet('SOURCE_READY_CANDIDATE'),
    catSet('SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE'),
  );
  const w19NoSource = catSet('NO_SOURCE');
  const w19LocatorOnly = catSet('SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE');
  const w19Released = catSet('RELEASED');
  const w19Unreach = catSet('MATHEMATICALLY_UNREACHABLE');

  const w20NewNoSrc = new Set(w20.records.filter((r) => r.acquisitionAction === 'NEW_ENTRY_FROM_NO_SOURCE').map((r) => r.cell));
  const w20LocUpgrades = new Set(w20.records.filter((r) => r.acquisitionAction === 'UPGRADE_FROM_SOURCE_LOCATOR_ONLY').map((r) => r.cell));
  const w20All = setUnion(w20NewNoSrc, w20LocUpgrades);

  const w21NewNoSrc = new Set(w21.records.filter((r) => r.acquisitionAction === 'NEW_ENTRY_FROM_NO_SOURCE').map((r) => r.cell));
  const w21LocUpgrades = new Set(w21.records.filter((r) => r.acquisitionAction === 'UPGRADE_FROM_SOURCE_LOCATOR_ONLY').map((r) => r.cell));
  const w21SrcRev = new Set(w21.records.filter((r) => r.acquisitionAction === 'SOURCE_REVIEW_RESOLUTION').map((r) => r.cell));
  const w21PipelineExpansion = setUnion(w21NewNoSrc, w21LocUpgrades);

  const w21BarredPoint4 = new Set(w21.excludedBarredTargets.map((r) => r.cell));
  const w21FixedUnreach = new Set([
    ...w21.fixedSeatReachabilityFinding.thienThuongNonSeatCells10,
    ...w21.fixedSeatReachabilityFinding.thienSuNonSeatCells10,
  ]);

  // Verify set inclusions & disjointness dynamically
  assert(setsEqual(setIntersect(w19LocatorOnly, w19Structured), w19LocatorOnly), 'All W19 locator-only cells must already be inside W19 structured scope');
  assert(setsEqual(setIntersect(w20NewNoSrc, w19NoSource), w20NewNoSrc), 'W20 new entries must come from W19 NO_SOURCE');
  assert(setsEqual(setIntersect(w20LocUpgrades, w19LocatorOnly), w20LocUpgrades), 'W20 upgrades must come from W19 locator-only');
  assert(setIntersect(w20All, w21PipelineExpansion).size === 0, 'W20 and W21 pipeline cells must be disjoint');

  const w20Structured = setUnion(w19Structured, w20NewNoSrc);
  const w20RemNoSrc = setDiff(w19NoSource, w20NewNoSrc);
  const w20RemLoc = setDiff(w19LocatorOnly, w20LocUpgrades);

  assert(setsEqual(setIntersect(w21NewNoSrc, w20RemNoSrc), w21NewNoSrc), 'W21 new entries must come from post-W20 NO_SOURCE');
  assert(setsEqual(setIntersect(w21LocUpgrades, w20RemLoc), w21LocUpgrades), 'W21 upgrades must come from post-W20 locator-only');
  assert(setsEqual(setIntersect(w21LocUpgrades, w20Structured), w21LocUpgrades), 'W21 locator upgrades were already inside W20 structured scope (proving double-count)');
  assert(setsEqual(setIntersect(w21SrcRev, w19Released), w21SrcRev), 'W21 SOURCE_REVIEW_RESOLUTION must target already-RELEASED cells');
  assert(setIntersect(w21SrcRev, w20Structured).size === w21SrcRev.size, 'W21 SOURCE_REVIEW_RESOLUTION cells were already in structured scope');
  assert(setsEqual(setIntersect(w21BarredPoint4, w20RemLoc), w21BarredPoint4), 'W21 Point-4 barred target must come from post-W20 locator-only');
  assert(setIntersect(w21BarredPoint4, w21PipelineExpansion).size === 0, 'W21 Point-4 barred target must not be in W21 acquisitions');

  const w21PreReachNoSrc = setDiff(w20RemNoSrc, w21NewNoSrc);
  assert(setsEqual(setIntersect(w21FixedUnreach, w21PreReachNoSrc), w21FixedUnreach), 'W21 fixed-seat unreachable cells must come from post-W21 NO_SOURCE');

  const historicalScope = setUnion(w20Structured, w21NewNoSrc);
  const activeEligibleScope = setDiff(historicalScope, w21BarredPoint4);
  const w22NoSource = setDiff(w21PreReachNoSrc, w21FixedUnreach);
  const w22LocatorOnly = setDiff(setDiff(w20RemLoc, w21LocUpgrades), w21BarredPoint4);
  const w22Unreach = setUnion(w19Unreach, w21FixedUnreach);

  // Verify double-count proof
  const ac = pkg.accountingCorrection;
  assert(
    ac.doubleCountExplanation.wave21ReportedErroneousStructuredScope ===
      w20Structured.size + w21NewNoSrc.size + w21LocUpgrades.size,
    'Reported erroneous Wave 21 count must equal W20 + W21_NO_SOURCE + W21_LOCATOR_UPGRADES',
  );
  assert(
    ac.doubleCountExplanation.wave21ReportedErroneousStructuredScope - historicalScope.size === w21LocUpgrades.size,
    'Double-counted delta must equal W21 locator upgrade set size',
  );
  assert(ac.correctedScopeMetrics.historicalCumulativeDistinctResearchScope === historicalScope.size, 'Historical scope mismatch');
  assert(ac.correctedScopeMetrics.activeEligibleResearchScope === activeEligibleScope.size, 'Active eligible scope mismatch');
  assert(ac.transitions.noSource.wave19 === w19NoSource.size, 'NO_SOURCE W19 mismatch');
  assert(ac.transitions.noSource.wave20 === w20RemNoSrc.size, 'NO_SOURCE W20 mismatch');
  assert(ac.transitions.noSource.wave21PreReachability === w21PreReachNoSrc.size, 'NO_SOURCE W21 pre-reach mismatch');
  assert(ac.transitions.noSource.wave22CorrectedPostReachability === w22NoSource.size, 'NO_SOURCE W22 mismatch');
  assert(ac.transitions.sourceLocatorOnly.wave19 === w19LocatorOnly.size, 'LOCATOR W19 mismatch');
  assert(ac.transitions.sourceLocatorOnly.wave20 === w20RemLoc.size, 'LOCATOR W20 mismatch');
  assert(ac.transitions.sourceLocatorOnly.wave21PreBarredExclusion === setDiff(w20RemLoc, w21LocUpgrades).size, 'LOCATOR W21 pre-bar mismatch');
  assert(ac.transitions.sourceLocatorOnly.wave22CorrectedPostBarredExclusion === w22LocatorOnly.size, 'LOCATOR W22 mismatch');
  assert(ac.transitions.mathematicallyUnreachable.wave22Corrected === w22Unreach.size, 'Unreachable W22 mismatch');
  assert(ac.transitions.barredKvPoint4.wave22Corrected === w21BarredPoint4.size, 'Barred KV Point 4 mismatch');
  assert(ac.successorV1ReadOnlyAwareness.recordedResearchScopePipeline === succ.accounting.researchScopePipeline, 'successor.v1 awareness mismatch');

  // Verify 948-cell partition from cells948 array itself
  const part = ac.mutuallyExclusivePartition948;
  assert(Array.isArray(part.cells948) && part.cells948.length === w19Universe.size, 'cells948 length mismatch');
  const seenPartition = new Set();
  const recomputedCounts = {};
  const recomputedHistorical = new Set();
  const recomputedActive = new Set();
  const recomputedSrcRev = new Set();

  for (const row of part.cells948) {
    assert(!seenPartition.has(row.cell), `Duplicate cell in partition: ${row.cell}`);
    seenPartition.add(row.cell);
    assert(w19Universe.has(row.cell), `Unknown cell in partition: ${row.cell}`);
    recomputedCounts[row.correctedCategory] = (recomputedCounts[row.correctedCategory] || 0) + 1;
    if (row.inHistoricalResearchScope335) recomputedHistorical.add(row.cell);
    if (row.inActiveEligibleScope334) recomputedActive.add(row.cell);
    if (row.hasSourceReviewAlternative) recomputedSrcRev.add(row.cell);
  }

  assert(setsEqual(seenPartition, w19Universe), 'Partition cells948 must exactly match Wave 19 948-cell universe');
  assert(setsEqual(recomputedHistorical, historicalScope), 'inHistoricalResearchScope335 set mismatch');
  assert(setsEqual(recomputedActive, activeEligibleScope), 'inActiveEligibleScope334 set mismatch');
  assert(setsEqual(recomputedSrcRev, w21SrcRev), 'hasSourceReviewAlternative set mismatch');

  const partitionTotal = Object.values(recomputedCounts).reduce((a, b) => a + b, 0);
  assert(partitionTotal === w19Universe.size, 'Partition category sum mismatch');
  assert(JSON.stringify(recomputedCounts) === JSON.stringify(part.categoryCounts), 'Recorded categoryCounts drift');
  assert(part.overlapCount === 0 && part.omissionCount === 0 && part.sumExactEquals948 === true, 'Partition invariants failed');

  // 5. Workstream B: Unified 44-Record Shiba Feixing Matrix + Live castLocalChart Witnesses
  const sc = pkg.schoolCompatibility44;
  const w20WanliByCell = new Map(w21Sf.records.map((r) => [r.cell, r]));
  const w21WanliByCell = new Map(
    w21.records.filter((r) => r.sourceId === 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607').map((r) => [r.cell, r]),
  );
  const expectedTotal44 = w20WanliByCell.size + w21WanliByCell.size;
  assert(sc.records44.length === expectedTotal44, `Expected ${expectedTotal44} records, got ${sc.records44.length}`);

  const seen44 = new Set();
  const dispCounts = Object.fromEntries([...VALID_DISPOSITIONS].map((d) => [d, 0]));
  const byStar = {};

  for (const rec of sc.records44) {
    assert(!seen44.has(rec.cell), `Duplicate cell in records44: ${rec.cell}`);
    seen44.add(rec.cell);

    const upstream = rec.waveAcquired === 'wave20'
      ? w20WanliByCell.get(rec.cell)
      : rec.waveAcquired === 'wave21'
        ? w21WanliByCell.get(rec.cell)
        : null;
    assert(upstream, `Record ${rec.cell} missing from upstream ${rec.waveAcquired}`);
    assert(rec.starId === upstream.starId && rec.palaceId === upstream.palaceId, `Star/palace mismatch for ${rec.cell}`);
    assert(rec.classicalText === upstream.classicalText, `classicalText mismatch for ${rec.cell}`);
    assert(rec.classicalTextSha256 === upstream.classicalTextSha256, `classicalTextSha256 mismatch for ${rec.cell}`);

    assert(rec.status === 'INERT', `status not INERT: ${rec.cell}`);
    assert(rec.publication === 'WITHHELD', `publication not WITHHELD: ${rec.cell}`);
    assert(rec.registeredInV3Release === false, `registeredInV3Release not false: ${rec.cell}`);
    assert(rec.interpretationAllowed === false, `interpretationAllowed not false: ${rec.cell}`);
    assert(rec.ownerAuthorized === false, `ownerAuthorized not false: ${rec.cell}`);
    assert(rec.releaseAuthorized === false, `releaseAuthorized not false: ${rec.cell}`);
    assert(rec.isPermissionToPublish === false, `isPermissionToPublish not false: ${rec.cell}`);
    assert(rec.sourceAuthentication === 'UNRESOLVED', `sourceAuthentication not UNRESOLVED: ${rec.cell}`);
    assert(rec.rights === 'UNRESOLVED', `rights not UNRESOLVED: ${rec.cell}`);
    assert(VALID_DISPOSITIONS.has(rec.disposition), `Invalid disposition for ${rec.cell}`);

    dispCounts[rec.disposition] += 1;
    byStar[rec.starId] = (byStar[rec.starId] || 0) + 1;

    const pw = rec.placementWitness;
    assert(pw && pw.mode === 'ENGINE_CAST_VS_WANLI_1607_FORMULA', `Invalid witness mode for ${rec.cell}`);
    const { normalizedChart, calendar } = castLocalChart(pw.cast);
    assert(calendar.certainty === 'COMPUTED', `Calendar certainty not COMPUTED for ${rec.cell}`);
    const b3Pal = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === rec.starId));
    const b3Menh = normalizedChart.palaces.find((p) => p.functionId === 'menh');
    assert(b3Pal && b3Pal.branchId === pw.b3EngineResult.starBranchId, `B3 starBranchId mismatch for ${rec.cell}`);
    assert(b3Menh && b3Menh.branchId === pw.b3EngineResult.menhBranchId, `B3 menhBranchId mismatch for ${rec.cell}`);

    const expected1607Star = wanli1607Branch(
      rec.starId,
      normalizedChart.lunar.chiIndex,
      normalizedChart.lunar.lunarMonth,
      normalizedChart.lunar.lunarDay,
    );
    const expected1607Menh = wrapBranch(6 - normalizedChart.lunar.lunarMonth - hourBranchIndex(pw.cast.hour));
    assert(expected1607Star === pw.wanli1607FormulaResult.starBranchId, `1607 starBranchId mismatch for ${rec.cell}`);
    assert(expected1607Menh === pw.wanli1607FormulaResult.menhBranchId, `1607 menhBranchId mismatch for ${rec.cell}`);
    assert((b3Pal.branchId === expected1607Star) === pw.starBranchCoincidesOnWitness, `starBranchCoincidesOnWitness mismatch for ${rec.cell}`);
    assert((b3Menh.branchId === expected1607Menh) === pw.menhBranchCoincidesOnWitness, `menhBranchCoincidesOnWitness mismatch for ${rec.cell}`);
  }

  assert(JSON.stringify(dispCounts) === JSON.stringify(sc.accounting.dispositionCounts), 'dispositionCounts mismatch');
  assert(
    Object.keys(byStar).length === sc.starProfiles.length &&
      Object.entries(byStar).every(([k, v]) => sc.accounting.byStarCounts[k] === v),
    'byStarCounts or starProfiles mismatch',
  );

  // 6. Representation spec verification
  const spec = pkg.shibaFeixingRepresentationSpec;
  assert(spec && spec.status === 'INERT_RESEARCH_ONLY', 'Representation spec must be INERT_RESEARCH_ONLY');
  assert(spec.canonicalEngineModified === false, 'canonicalEngineModified must be false');
  assert(spec.jsonSchema && spec.jsonSchema.$schema, 'Missing jsonSchema');
  assert(Array.isArray(spec.formulaTable?.stars18PlusVoid) && spec.formulaTable.stars18PlusVoid.length === 19, 'Expected 19 entries in stars18PlusVoid');
  assert(Array.isArray(spec.formulaTable?.auxiliaryStars) && spec.formulaTable.auxiliaryStars.length === 4, 'Expected 4 auxiliaryStars');

  // 7. Zero protected-path mutations via git
  const statusOut = execFileSync('git', ['status', '--porcelain'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
  for (const line of statusOut.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const rel = line.slice(3).trim().replaceAll('\\', '/');
    for (const prefix of PROTECTED_PATH_PREFIXES) {
      assert(!rel.startsWith(prefix), `Protected path modified: ${rel}`);
    }
  }

  return {
    ok: true,
    totalCanonicalCells: seenPartition.size,
    historicalCumulativeDistinctResearchScope: historicalScope.size,
    activeEligibleResearchScope: activeEligibleScope.size,
    doubleCountedWave21LocatorUpgrades: w21LocUpgrades.size,
    correctedCategoryCounts: recomputedCounts,
    totalWanli1607Records: sc.records44.length,
    uniqueStarsCovered: Object.keys(byStar).length,
    dispositionCounts: dispCounts,
    packageSha256: recordedSha,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyWave22AccountingAndSchool44();
  console.log(JSON.stringify(res, null, 2));
}
