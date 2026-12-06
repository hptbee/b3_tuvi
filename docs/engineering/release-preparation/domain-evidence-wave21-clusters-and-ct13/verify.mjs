#!/usr/bin/env node
/**
 * Fail-closed deterministic verifier (--check) for Anti 2 Wave 21:
 * docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/
 */

import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave21-domain-94-and-ct13-evidence.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');
export const TEST_PATH = path.join(REPO_ROOT, 'backend/test/anti2Wave21DomainAndMajorStars.test.mjs');

const WAVE17_PATH =
  'docs/engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json';
const WAVE14_CT_PATH =
  'docs/engineering/release-preparation/chinhtinh-wave14-remediation/wave14-chinhtinh-disposition.v1.json';
const HISTORICAL_COMMIT = '105e81b0ee099716bfefa15422ebdf784c6331ad';
const V3_RELEASE_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyWave21DomainAndMajorStars: ${msg}`);
}

function sha256Lf(text) {
  return crypto
    .createHash('sha256')
    .update(String(text).replaceAll('\r\n', '\n'), 'utf8')
    .digest('hex');
}

function checkLfAndPathHygiene(absPath) {
  assert(fs.existsSync(absPath), `Missing file: ${path.relative(REPO_ROOT, absPath)}`);
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-2) !== 0x0a, `Double trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak in ${path.relative(REPO_ROOT, absPath)}`);
  return text;
}

function assertInertGovernance(obj, label) {
  assert(obj.publication === 'WITHHELD', `${label}: publication must be WITHHELD`);
  assert(obj.registeredInV3Release === false, `${label}: registeredInV3Release must be false`);
  assert(obj.interpretationAllowed === false, `${label}: interpretationAllowed must be false`);
  assert(obj.ownerAuthorized === false, `${label}: ownerAuthorized must be false`);
  assert(obj.releaseAuthorized === false, `${label}: releaseAuthorized must be false`);
  assert(obj.isPermissionToPublish === false, `${label}: isPermissionToPublish must be false`);
  assert(obj.sourceAuthentication === 'UNRESOLVED', `${label}: sourceAuthentication must be UNRESOLVED`);
  assert(obj.rights === 'UNRESOLVED', `${label}: rights must be UNRESOLVED`);
}

function verifyEngineCastWitness(w, expectedMatch, label) {
  assert(w && w.mode === 'ENGINE_CAST', `${label}: missing ENGINE_CAST mode`);
  const { normalizedChart, calendar } = castLocalChart(w.cast);
  assert(
    calendar.certainty === 'COMPUTED' && w.calendarCertainty === 'COMPUTED',
    `${label}: calendarCertainty must be COMPUTED`,
  );
  const actualPalaces = normalizedChart.palaces
    .filter((p) => p.stars.some((s) => s.starId === w.starId))
    .map((p) => p.functionId)
    .sort();
  assert(
    JSON.stringify(actualPalaces) === JSON.stringify(w.actualPalaces),
    `${label}: actualPalaces mismatch`,
  );
  const matched = actualPalaces.includes(w.expectedPalace);
  assert(
    matched === expectedMatch && w.matchedTargetPalace === expectedMatch,
    `${label}: matchedTargetPalace mismatch (expected=${expectedMatch}, got=${matched})`,
  );
}

export function verifyWave21DomainAndMajorStars() {
  const pkgText = checkLfAndPathHygiene(PKG_JSON_PATH);
  const readmeText = checkLfAndPathHygiene(README_PATH);
  checkLfAndPathHygiene(__filename);
  checkLfAndPathHygiene(TEST_PATH);

  const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert(!brokenLinks || brokenLinks.length === 0, `Broken README links: ${JSON.stringify(brokenLinks)}`);

  const pkg = JSON.parse(pkgText);
  assert(pkg.schema === 'b3.anti2-wave21-domain-94-and-ct13-evidence/1', 'Unexpected schema');
  assert(pkg.status === 'INERT', 'status must be INERT');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assertInertGovernance(pkg, 'topLevel');

  // packageSha256 check
  const { packageSha256: recordedSha, ...pkgWithoutSha } = pkg;
  const computedSha = sha256Lf(canonicalJson(pkgWithoutSha));
  assert(recordedSha === computedSha, `packageSha256 mismatch: ${recordedSha} !== ${computedSha}`);
  assert(readmeText.includes(recordedSha), 'README.md must pin exact packageSha256');
  assert(readmeText.includes('Five-Point Anti 1 Handoffs'), 'README.md must include 5-point Anti 1 handoffs');

  // Verify inputs at the commit that introduced this package.
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 9, 'Expected 9 inputArtifactPins');
  const historicalInputs = new Map();
  for (const pin of pkg.inputArtifactPins) {
    const text = execFileSync('git', ['show', HISTORICAL_COMMIT + ':' + pin.path], {
      cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024,
    });
    assert(sha256Lf(text) === pin.lfSha256, 'Historical SHA mismatch for ' + pin.path);
    historicalInputs.set(pin.path, text);
  }

  // Verify Workstream D: 94 cells across 4 clusters
  const w17 = JSON.parse(historicalInputs.get(WAVE17_PATH));
  const tier1Set = new Set(w17.clusters.CLUSTER_TIER1_PURE_J2.cells.map((c) => c.cell));
  const expectedClusters = {
    CLUSTER_HAO_INTERPRETATION: 8,
    CLUSTER_COSTAR_PAIRING: 46,
    CLUSTER_EXTENDED_BRIGHTNESS: 26,
    CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
  };
  const cells94 = pkg.workstreamD_nonTier1Domain94.cells94;
  assert(Array.isArray(cells94) && cells94.length === 94, `Expected 94 cells, got ${cells94?.length}`);

  const seen94 = new Set();
  const clusterCounts = {
    CLUSTER_HAO_INTERPRETATION: 0,
    CLUSTER_COSTAR_PAIRING: 0,
    CLUSTER_EXTENDED_BRIGHTNESS: 0,
    CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 0,
  };
  for (const rec of cells94) {
    assert(!seen94.has(rec.cell), `Duplicate WS-D cell: ${rec.cell}`);
    assert(!tier1Set.has(rec.cell), `WS-D cell overlaps Tier-1: ${rec.cell}`);
    seen94.add(rec.cell);
    assert(rec.clusterId in clusterCounts, `Unexpected clusterId: ${rec.clusterId}`);
    clusterCounts[rec.clusterId]++;
    assertInertGovernance(rec, rec.cell);
    assert(Array.isArray(rec.sources) && rec.sources.length > 0, `Missing sources on ${rec.cell}`);
    for (const s of rec.sources) {
      assert(typeof s.verbatim === 'string' && s.verbatim.length > 0, `Empty verbatim on ${rec.cell}`);
      assert(s.verbatimSha256 === sha256Lf(s.verbatim), `verbatimSha256 mismatch on ${rec.cell}`);
    }
    assert(Array.isArray(rec.unresolvedResearchQuestions) && rec.unresolvedResearchQuestions.length > 0, `Missing questions on ${rec.cell}`);
    assert(Array.isArray(rec.competingInterpretations) && rec.competingInterpretations.length >= 2, `Missing alternatives on ${rec.cell}`);
    assert(rec.proposedSemanticPredicateSpec && rec.proposedSemanticPredicateSpec.status === 'PROPOSED_INERT_UNADOPTED', `Invalid predicate spec on ${rec.cell}`);
    verifyEngineCastWitness(rec.witnesses?.positive, true, `${rec.cell}:pos`);
    verifyEngineCastWitness(rec.witnesses?.negative, false, `${rec.cell}:neg`);
  }
  for (const [k, exp] of Object.entries(expectedClusters)) {
    assert(clusterCounts[k] === exp, `Cluster ${k} count mismatch: ${clusterCounts[k]} !== ${exp}`);
    const clusterObj = pkg.workstreamD_nonTier1Domain94.clusters[k];
    for (const [wName, wObj] of Object.entries(clusterObj.representativeWitnesses || {})) {
      verifyEngineCastWitness(wObj, true, `${k}:${wName}`);
    }
  }

  // Verify Workstream E: 13 CT13 cells + M3:menh:that_sat:19
  const w14Ct = JSON.parse(historicalInputs.get(WAVE14_CT_PATH));
  const expectedMissing13 = new Set(w14Ct.v3ReleaseCountsOnHead.missingMajorCells);
  const records14 = pkg.workstreamE_majorStars13PlusThatSat19.records14;
  assert(Array.isArray(records14) && records14.length === 14, `Expected 14 WS-E records, got ${records14?.length}`);

  const seen13 = new Set();
  let seenThatSat19 = false;
  for (const rec of records14) {
    assertInertGovernance(rec, rec.id);
    assert(
      rec.newEvidenceStatus === 'NEW_EXTERNAL_PRIMARY_CONTEXT_CAPTURED' ||
        rec.newEvidenceStatus === 'NO_NEW_PRIMARY_EVIDENCE_FOUND',
      `Invalid newEvidenceStatus on ${rec.id}`,
    );
    assert(Array.isArray(rec.semanticInterpretationAlternatives) && rec.semanticInterpretationAlternatives.length >= 2, `Missing alternatives on ${rec.id}`);
    assert(rec.proposedPredicateSpecification && rec.proposedPredicateSpecification.status === 'PROPOSED_INERT_UNADOPTED', `Invalid predicate spec on ${rec.id}`);
    assert(typeof rec.exactOwnerDecisionRequirement === 'string' && rec.exactOwnerDecisionRequirement.length > 0, `Missing Owner decision req on ${rec.id}`);

    if (rec.id === 'M3:menh:that_sat:19') {
      seenThatSat19 = true;
      assert(Array.isArray(rec.newPrimaryEvidence?.attributedQuotes) && rec.newPrimaryEvidence.attributedQuotes.length === 2, 'M3:menh:that_sat:19 must keep 2 separate attributedQuotes');
      for (const q of rec.newPrimaryEvidence.attributedQuotes) {
        assert(q.verbatimSha256 === sha256Lf(q.verbatim), `attributedQuote hash mismatch on ${q.sourceId}`);
      }
      verifyEngineCastWitness(rec.witnesses?.positive, true, 'that_sat_19:pos');
      verifyEngineCastWitness(rec.witnesses?.negative, true, 'that_sat_19:neg_male');
      verifyEngineCastWitness(rec.witnesses?.caseACounterexampleDanGiap, true, 'that_sat_19:caseA');
      verifyEngineCastWitness(rec.witnesses?.caseBCounterexampleDanKy, true, 'that_sat_19:caseB');
    } else {
      assert(expectedMissing13.has(rec.cell), `Unexpected CT13 cell: ${rec.cell}`);
      assert(!seen13.has(rec.cell), `Duplicate CT13 cell: ${rec.cell}`);
      seen13.add(rec.cell);
      verifyEngineCastWitness(rec.witnesses?.positive, true, `${rec.cell}:pos`);
      verifyEngineCastWitness(rec.witnesses?.negative, false, `${rec.cell}:neg`);
      if (rec.witnesses?.specialDomainWitness) {
        verifyEngineCastWitness(rec.witnesses.specialDomainWitness, true, `${rec.cell}:special`);
      }
    }
  }
  assert(seen13.size === 13 && seenThatSat19, 'Missing CT13 cells or M3:menh:that_sat:19');

  // Verify externalPrimarySourcesAcquired excerpt hashes
  for (const src of pkg.externalPrimarySourcesAcquired || []) {
    for (const ex of src.verifiedExcerpts || []) {
      assert(ex.verbatimSha256 === sha256Lf(ex.verbatim), `External excerpt hash mismatch on ${src.sourceId}`);
    }
  }

  // Verify release accounting against the historical V3 artifact.
  const v3 = JSON.parse(historicalInputs.get(V3_RELEASE_PATH));
  const released = v3.candidates.filter((u) => u.publication === 'released');
  const withheld = v3.candidates.filter((u) => u.publication === 'withheld');
  assert(released.length === 237 && withheld.length === 11, 'Historical V3 release baseline count drifted');
  const releasedStarPalace = new Set(
    released.map((u) => `${u.publicContent.starId}:${u.publicContent.palace}`),
  );
  const releasedPalaceStar = new Set(
    released.map((u) => `${u.publicContent.palace}:${u.publicContent.starId}`),
  );
  for (const c of seen94) {
    assert(!releasedStarPalace.has(c), `WS-D cell overlaps a historically released V3 unit: ${c}`);
  }
  for (const c of seen13) {
    assert(!releasedPalaceStar.has(c), `CT13 cell overlaps a historically released V3 unit: ${c}`);
  }

  const liveV3 = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, V3_RELEASE_PATH), 'utf8'));
  for (const candidate of liveV3.candidates.filter((unit) => unit.publication === 'withheld')) {
    assert(Object.keys(candidate).length === 2 && typeof candidate.candidateId === 'string',
      'Live V3 withheld candidate exposes extra fields: ' + candidate.candidateId);
  }

  return {
    ok: true,
    packageSha256: recordedSha,
    workstreamDCells: cells94.length,
    clusterCounts,
    workstreamEMajorRecords: records14.length,
    historicalV3ReleasedUnits: released.length,
    historicalV3WithheldUnits: withheld.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = verifyWave21DomainAndMajorStars();
  console.log(JSON.stringify(res, null, 2));
}
