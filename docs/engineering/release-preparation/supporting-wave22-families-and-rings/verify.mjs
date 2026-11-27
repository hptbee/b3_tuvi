#!/usr/bin/env node
/**
 * Fail-closed verifier (`--check`) for Anti 2 Wave 22 Cohort M4A:
 *   docs/engineering/release-preparation/supporting-wave22-families-and-rings/
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { listCatalogStars } from '../../../../backend/src/engine/starCatalog.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { validateTreeV3Ext } from '../../../../backend/private/formationsV3Ext/schemaAndAuthority.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const PKG_JSON_PATH = path.join(PKG_DIR, 'wave22-supporting-families-and-rings.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const LOCAL_PATH_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

const FORBIDDEN_EVAL_TOKENS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

function assert(cond, msg) {
  if (!cond) throw new Error(`verifyWave22SupportingFamiliesAndRings: ${msg}`);
}

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function checkLfAndHygiene(absPath, checkPathLeak = true) {
  const buf = fs.readFileSync(absPath);
  assert(!buf.includes(0x0d), `CRLF detected in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, absPath)}`);
  assert(buf.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, absPath)}`);
  const text = buf.toString('utf8');
  if (checkPathLeak) {
    assert(!LOCAL_PATH_LEAK_RE.test(text), `Local path leak detected in ${path.relative(REPO_ROOT, absPath)}`);
  }
  return text;
}

function scanForbiddenKeys(obj, p = '$') {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => scanForbiddenKeys(v, `${p}[${i}]`));
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    const tokens = k.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const bad = tokens.filter((t) => FORBIDDEN_EVAL_TOKENS.has(t));
    assert(bad.length === 0, `Forbidden evaluative token "${bad.join(',')}" in key ${p}.${k}`);
    scanForbiddenKeys(v, `${p}.${k}`);
  }
}

function verifyStarWitness(w, expectedMatch, label) {
  assert(w && w.mode === 'ENGINE_CAST', `Invalid witness mode for ${label}`);
  assert(w.calendarCertainty === 'COMPUTED', `Witness calendarCertainty must be COMPUTED for ${label}`);
  const conv = convertB3({ day: w.cast.day, month: w.cast.month, year: w.cast.year });
  assert(conv.ok && conv.calendar.certainty === 'COMPUTED', `convertB3 not COMPUTED for ${label}`);
  assert(!isB3LunarYearUncertain(w.cast), `Lunar year uncertain for ${label}`);

  const { normalizedChart } = castLocalChart(w.cast);
  assert(normalizedChart?.ok === true, `castLocalChart failed for ${label}`);

  const actualPalaces = new Set();
  for (const pal of normalizedChart.palaces) {
    for (const s of pal.stars) {
      if (s.starId === w.starId) actualPalaces.add(pal.functionId);
    }
  }
  assert(
    JSON.stringify([...actualPalaces].sort()) === JSON.stringify([...w.actualPalaces].sort()),
    `actualPalaces mismatch for ${label}`,
  );
  assert(
    actualPalaces.has(w.expectedPalace) === expectedMatch && w.matchedTargetPalace === expectedMatch,
    `matchedTargetPalace mismatch for ${label}`,
  );
}

function verifyComboWitness(w, expectedMatch, label) {
  assert(w && w.mode === 'ENGINE_CAST', `Invalid combo witness mode for ${label}`);
  assert(w.calendarCertainty === 'COMPUTED', `Combo witness calendarCertainty must be COMPUTED for ${label}`);
  const conv = convertB3({ day: w.cast.day, month: w.cast.month, year: w.cast.year });
  assert(conv.ok && conv.calendar.certainty === 'COMPUTED', `convertB3 not COMPUTED for ${label}`);
  assert(!isB3LunarYearUncertain(w.cast), `Lunar year uncertain for ${label}`);

  const { normalizedChart } = castLocalChart(w.cast);
  assert(normalizedChart?.ok === true, `castLocalChart failed for ${label}`);
  assert(w.matchedCondition === expectedMatch, `matchedCondition mismatch for ${label}`);

  const menh = normalizedChart.palaces.find((p) => p.functionId === 'menh');
  assert(menh.branchId === w.menh.branchId && menh.branchName === w.menh.branchName, `menh mismatch for ${label}`);
  for (const [sid, expectedPos] of Object.entries(w.starPositions)) {
    const pal = normalizedChart.palaces.find((p) => p.stars.some((s) => s.starId === sid));
    assert(
      pal && pal.functionId === expectedPos.functionId && pal.branchId === expectedPos.branchId,
      `starPositions mismatch for ${label}:${sid}`,
    );
  }
}

export function verifyWave22SupportingFamiliesAndRings() {
  const jsonText = checkLfAndHygiene(PKG_JSON_PATH, true);
  const readmeText = checkLfAndHygiene(README_PATH, true);
  checkLfAndHygiene(__filename, false);

  const brokenLinks = checkMarkdownFile(README_PATH, REPO_ROOT);
  assert(brokenLinks.length === 0, `Broken markdown links in README.md: ${JSON.stringify(brokenLinks)}`);

  const pkg = JSON.parse(jsonText);
  scanForbiddenKeys(pkg);

  // Governance locks
  assert(pkg.schema === 'b3.supporting-wave22-families-and-rings/1', 'Unexpected schema');
  assert(pkg.status === 'INERT', 'status must be INERT');
  assert(pkg.publication === 'WITHHELD', 'publication must be WITHHELD');
  assert(pkg.editorialRelease === 'WITHHELD', 'editorialRelease must be WITHHELD');
  assert(pkg.registeredInV3Release === false, 'registeredInV3Release must be false');
  assert(pkg.interpretationAllowed === false, 'interpretationAllowed must be false');
  assert(pkg.publicExposure === false, 'publicExposure must be false');
  assert(pkg.promotedToCatalog === false, 'promotedToCatalog must be false');
  assert(pkg.runtimeActivated === false, 'runtimeActivated must be false');
  assert(pkg.ownerAuthorized === false, 'ownerAuthorized must be false');
  assert(pkg.releaseAuthorized === false, 'releaseAuthorized must be false');
  assert(pkg.isPermissionToPublish === false, 'isPermissionToPublish must be false');
  assert(pkg.claimedReleasedDelta === 0, 'claimedReleasedDelta must be 0');
  assert(pkg.sourceAuthentication === 'UNRESOLVED', 'sourceAuthentication must be UNRESOLVED');
  assert(pkg.rights === 'UNRESOLVED', 'rights must be UNRESOLVED');
  assert(pkg.expertVerified === false, 'expertVerified must be false');
  assert(pkg.decisionOutcome === 'AI_NO_DECISION', 'decisionOutcome must be AI_NO_DECISION');
  assert(pkg.definiteFutureEventPredictionsAllowed === false, 'definiteFutureEventPredictionsAllowed must be false');
  assert(pkg.scoring === 'NONE', 'scoring must be NONE');
  assert(pkg.netting === false, 'netting must be false');

  // Canonical packageSha256
  const { packageSha256, ...rest } = pkg;
  const computedSha = crypto.createHash('sha256').update(canonicalJson(rest), 'utf8').digest('hex');
  assert(packageSha256 === computedSha, `packageSha256 mismatch: recorded=${packageSha256}, computed=${computedSha}`);
  assert(readmeText.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i++) {
    assert(readmeText.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  // Input artifact pins
  assert(Array.isArray(pkg.inputArtifactPins) && pkg.inputArtifactPins.length === 6, 'Expected 6 inputArtifactPins');
  for (const pin of pkg.inputArtifactPins) {
    const abs = path.join(REPO_ROOT, pin.path);
    assert(fs.existsSync(abs), `Missing pinned input: ${pin.path}`);
    assert(sha256Lf(fs.readFileSync(abs, 'utf8')) === pin.lfSha256, `Pin SHA mismatch for ${pin.path}`);
  }

  // Workstream G: 14 core stars + 7 combinations
  const gStars = pkg.workstreamG_lucCatLucSatLocMa14.coreStars14;
  const gCombos = pkg.workstreamG_lucCatLucSatLocMa14.coreCombinations7;
  assert(Array.isArray(gStars) && gStars.length === 14, 'Expected 14 Workstream G core stars');
  assert(Array.isArray(gCombos) && gCombos.length === 7, 'Expected 7 Workstream G combinations');

  let astsValidated = 0;
  let passagesChecked = 0;
  let witnessesVerified = 0;

  for (const s of gStars) {
    assert(s.publication === 'WITHHELD' && s.ownerAuthorized === false && s.releaseAuthorized === false, `Lock fail on ${s.starId}`);
    assert(s.noGeneralizationOutsideAttestedPalaces === true, `Non-generalization guard missing on ${s.starId}`);
    for (const p of s.classicalPrimaryPassages) {
      assert(sha256Lf(p.verbatimZh) === p.verbatimSha256Lf, `Passage SHA mismatch on ${s.starId}`);
      assert(Number.isInteger(p.revid) && p.revid > 0, `Missing revid on ${s.starId}`);
      passagesChecked++;
    }
    const v = validateTreeV3Ext(s.semanticPredicateSpec.ast);
    assert(v.valid === true, `AST invalid on ${s.starId}: ${JSON.stringify(v.errors)}`);
    astsValidated++;
    verifyStarWitness(s.witnesses.positive, true, `${s.starId}:pos`);
    verifyStarWitness(s.witnesses.negative, false, `${s.starId}:neg`);
    witnessesVerified += 2;
  }

  for (const c of gCombos) {
    assert(c.publication === 'WITHHELD' && c.ownerAuthorized === false && c.releaseAuthorized === false, `Lock fail on ${c.comboId}`);
    for (const p of c.classicalPrimaryPassages) {
      assert(sha256Lf(p.verbatimZh) === p.verbatimSha256Lf, `Passage SHA mismatch on ${c.comboId}`);
      passagesChecked++;
    }
    const v = validateTreeV3Ext(c.semanticPredicateSpec.ast);
    assert(v.valid === true, `AST invalid on ${c.comboId}: ${JSON.stringify(v.errors)}`);
    astsValidated++;
    verifyComboWitness(c.witnesses.positive, true, `${c.comboId}:pos`);
    verifyComboWitness(c.witnesses.negative, false, `${c.comboId}:neg`);
    witnessesVerified += 2;
  }

  // Workstream H: 3 rings + exhaustive 2,880-case check + collisions
  const h = pkg.workstreamH_threeRings;
  assert(h.neverInferMeaningFromGeometryAlone === true, 'Workstream H geometry-only guard missing');
  assert(h.ring1_thaiTue12.members.length === 12, 'Expected 12 Thai Tue members');
  assert(h.ring2_bacSi12.members.length === 12, 'Expected 12 Bac Si members');
  assert(h.ring3_trangSinh12.members.length === 12, 'Expected 12 Trang Sinh stages');
  assert(h.homonymCollisions.length === 4, 'Expected 4 homonym collisions');
  for (const ring of [h.ring1_thaiTue12, h.ring2_bacSi12, h.ring3_trangSinh12]) {
    for (const p of ring.classicalPassages) {
      assert(sha256Lf(p.verbatimZh) === p.verbatimSha256Lf, `Ring passage SHA mismatch on ${ring.ringId}`);
      passagesChecked++;
    }
  }
  const qpCol = h.homonymCollisions.find((x) => x.collisionId === 'COLLISION_QUAN_PHU_F9_VS_1EE7');
  verifyComboWitness(qpCol.witnesses.coResiding, true, 'quan_phu_coResiding');
  verifyComboWitness(qpCol.witnesses.disjoint, false, 'quan_phu_disjoint');
  witnessesVerified += 2;

  // Live 2,880-case ring verification
  const posOf = (ch, sid) => Number(ch.byStarId[sid][0].palaceId);
  const dist = (a, b) => (((b - a) % 12) + 12) % 12;
  let sweepCount = 0;
  for (let can = 0; can < 10; can++) {
    for (let chi = 1; chi <= 12; chi++) {
      for (const g of [1, -1]) {
        for (let hr = 1; hr <= 12; hr++) {
          const raw = calculateTuVi(can, chi, 15, 1, hr, g, false);
          const ch = normalizeChart({ tuviInfo: raw, lunarInfo: { canIndex: can, chiIndex: chi, lunarDay: 15, lunarMonth: 1 } });
          sweepCount++;
          const isDuong = [0, 2, 4, 6, 8].includes(can);
          const isThuan = (g === 1 && isDuong) || (g === -1 && !isDuong);
          for (const m of h.ring1_thaiTue12.members) {
            assert(posOf(ch, m.starId) === ((chi - 1 + m.offset) % 12) + 1, `Thai Tue mismatch at ${m.starId}`);
          }
          const loc = posOf(ch, 'loc_ton');
          for (const m of h.ring2_bacSi12.members) {
            const exp = isThuan ? (((loc - 1 + m.offset) % 12) + 1) : (((loc - 1 - m.offset + 120) % 12) + 1);
            assert(posOf(ch, m.starId) === exp, `Bac Si mismatch at ${m.starId}`);
          }
          assert(dist(posOf(ch, 'long_duc'), posOf(ch, 'thien_duc')) === 2, 'Long Duc / Thien Duc dist!=2');
          assert(dist(posOf(ch, 'dai_hao'), posOf(ch, 'tieu_hao')) === 6, 'Dai Hao / Tieu Hao dist!=6');
        }
      }
    }
  }
  assert(sweepCount === h.parameterSweepVerification.sweepCases && sweepCount === 2880, 'Sweep count mismatch');

  // Workstream I: 948 accounting, fixed seats, 79-star partition
  const wi = pkg.workstreamI_remainingSupportingAndFixedSeats;
  const acct = wi.corrected948AccountingPostWave21;
  assert(acct.totalCells === 948, 'Total cells must be 948');
  assert(acct.historicalStructuredPipelineWave21 === 335, 'Historical structured pipeline must be 335');
  assert(acct.activeStructuredPipelinePostWave21 === 334, 'Active structured pipeline must be 334');
  assert(acct.remainingNoSource === 400, 'Remaining NO_SOURCE must be 400');
  assert(acct.sourceLocatorOnly === 34, 'Remaining SOURCE_LOCATOR_ONLY must be 34');
  assert(acct.mathematicallyUnreachable === 22, 'MATHEMATICALLY_UNREACHABLE must be 22');
  assert(
    acct.activeStructuredPipelinePostWave21 +
      acct.barredTanBienOdSrcTb01 +
      acct.barredKvPoint2OdSupKv01 +
      acct.barredKvPoint4OdSupKv01 +
      acct.quarantined +
      acct.mathematicallyUnreachable +
      acct.remainingNoSource === 948,
    '948-cell partition sum must equal 948',
  );
  assert(wi.classicalCorpusAuditResult.newlyAcquiredEligibleNoSourceOrLocatorOnlyCells === 0, 'Expected 0 newly acquired cells');

  for (const fsSpec of wi.fixedSeatValidPalaces) {
    for (const p of fsSpec.passages) {
      assert(sha256Lf(p.verbatimZh) === p.verbatimSha256Lf, `Fixed-seat passage SHA mismatch on ${fsSpec.specId}`);
      passagesChecked++;
    }
    const v = validateTreeV3Ext(fsSpec.astSpec.ast);
    assert(v.valid === true, `Fixed-seat AST invalid on ${fsSpec.specId}: ${JSON.stringify(v.errors)}`);
    astsValidated++;
    if (fsSpec.witnesses.positive.starId) {
      verifyStarWitness(fsSpec.witnesses.positive, true, fsSpec.specId);
    } else {
      verifyComboWitness(fsSpec.witnesses.positive, true, fsSpec.specId);
    }
    witnessesVerified++;
  }

  for (const fam of wi.auxiliaryStarFamilies) {
    verifyStarWitness(fam.familyWitness, true, fam.familyId);
    witnessesVerified++;
  }

  // Exact 79-star partition check
  const covered = new Set([
    ...gStars.map((s) => s.starId),
    ...h.ring1_thaiTue12.members.map((s) => s.starId),
    ...h.ring2_bacSi12.members.map((s) => s.starId),
    ...wi.auxiliaryStarFamilies.flatMap((f) => f.stars.map((s) => s.starId)),
  ]);
  const catalogPhuTinh = listCatalogStars().filter((s) => s.category === 'phu_tinh').map((s) => s.starId);
  assert(covered.size === 79 && catalogPhuTinh.length === 79, 'Expected 79 supporting stars');
  for (const sid of catalogPhuTinh) assert(covered.has(sid), `Missing supporting star: ${sid}`);

  return {
    ok: true,
    packageSha256,
    supportingStarsCovered: covered.size,
    trangSinhStagesDocumented: h.ring3_trangSinh12.members.length,
    astsValidated,
    passagesChecked,
    witnessesVerified,
    sweepCasesVerified: sweepCount,
    corrected948Accounting: acct,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave22SupportingFamiliesAndRings();
  console.log(JSON.stringify(res, null, 2));
}
