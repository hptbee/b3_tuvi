#!/usr/bin/env node
/**
 * Deterministic verifier (`--check`) for Anti 2 Wave 22 Cohort M3A:
 *   - `wave22-trungchau-namphai-formations.v1.json`
 *   - `README.md`
 *
 * Zero external npm dependencies (runs cleanly on clean worktrees).
 * Verifies LF endings, path hygiene, markdown links, canonical `packageSha256`,
 * all per-record `proofReceiptSha256` digests, strict INERT/WITHHELD/AI_NO_DECISION locks,
 * OD-SRC-TB-01 enforcement, Lục vs Vương epistemic relation taxonomy,
 * live `validateTreeV3Ext` across all 36 AST trees, live `castLocalChart` + `convertB3`
 * `COMPUTED` verification across all 25 witnesses, and live mathematical invariants.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, isB3LunarYearUncertain } from '../../../../backend/src/calendar/b3Calendar.js';
import { validateChartInput } from '../../../../backend/src/engine/chartInput.js';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { validateTreeV3Ext } from '../../../../backend/private/formationsV3Ext/schemaAndAuthority.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '../../../..');
export const PKG_DIR = __dirname;
export const WAVE22_JSON_PATH = path.join(PKG_DIR, 'wave22-trungchau-namphai-formations.v1.json');
export const README_PATH = path.join(PKG_DIR, 'README.md');

const EXPECTED_RELATION_TAGS = new Set([
  'AGREEMENT',
  'CONDITIONAL_AGREEMENT',
  'TERMINOLOGY_DIVERGENCE',
  'SCOPE_DIVERGENCE',
  'DIRECT_CONTRADICTION',
  'UNRESOLVED_PROVENANCE',
]);
const CANONICAL_7_SET = new Set([
  'EVIDENCE_READY',
  'NEEDS_SOURCE_AUTHENTICATION',
  'NEEDS_RIGHTS_CLEARANCE',
  'NEEDS_DOMAIN_DECISION',
  'NEEDS_EDITORIAL_REVIEW',
  'BLOCKED_WITH_EVIDENCE',
  'INSUFFICIENT_EVIDENCE',
]);
const FORBIDDEN_EVALUATIVE_KEYS = new Set([
  'confidence', 'pct', 'percent', 'percentage', 'percentages', 'point', 'points',
  'prob', 'probability', 'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating',
  'ratings', 'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights',
]);

const lf = (s) => String(s).replaceAll('\r\n', '\n');
const sha256Lf = (s) => crypto.createHash('sha256').update(lf(s), 'utf8').digest('hex');

function assertCondition(cond, msg) {
  if (!cond) throw new Error(msg);
}

function assertGovernanceLocks(obj, label) {
  assertCondition(obj?.status === 'INERT', `${label} status must be INERT`);
  assertCondition(obj?.publication === 'WITHHELD', `${label} publication must be WITHHELD`);
  assertCondition(obj?.editorialRelease === 'WITHHELD', `${label} editorialRelease must be WITHHELD`);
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
  assertCondition(obj?.definiteFutureEventPredictionsAllowed === false, `${label} definiteFutureEventPredictionsAllowed must be false`);
  assertCondition(obj?.scoring === 'NONE', `${label} scoring must be NONE`);
  assertCondition(obj?.netting === false, `${label} netting must be false`);
}

function scanAstAndForbiddenKeys(obj, prefix = '$', out = []) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) {
    obj.forEach((el, idx) => scanAstAndForbiddenKeys(el, `${prefix}[${idx}]`, out));
    return out;
  }
  for (const [k, v] of Object.entries(obj)) {
    assertCondition(!FORBIDDEN_EVALUATIVE_KEYS.has(k), `Forbidden evaluative key "${k}" at ${prefix}.${k}`);
    if (k === 'ast' && v && typeof v === 'object') {
      out.push({ path: `${prefix}.ast`, ast: v });
    } else {
      scanAstAndForbiddenKeys(v, `${prefix}.${k}`, out);
    }
  }
  return out;
}

function assertProofReceipt(item, label) {
  const clone = structuredClone(item);
  const recorded = clone.proofReceiptSha256;
  assertCondition(typeof recorded === 'string' && recorded.length === 64, `${label} missing proofReceiptSha256`);
  delete clone.proofReceiptSha256;
  assertCondition(sha256Lf(canonicalJson(clone)) === recorded, `${label} proofReceiptSha256 mismatch`);
}

export function verifyWave22TrungChauNamPhaiFormations() {
  const trackedFiles = [__filename, WAVE22_JSON_PATH, README_PATH];
  for (const fp of trackedFiles) {
    const raw = fs.readFileSync(fp);
    assertCondition(!raw.includes(0x0d), `CRLF found in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-1) === 0x0a, `Missing trailing LF in ${path.relative(REPO_ROOT, fp)}`);
    assertCondition(raw.at(-2) !== 0x0a, `Extra trailing blank line in ${path.relative(REPO_ROOT, fp)}`);
    if (fp !== __filename) {
      const txt = raw.toString('utf8');
      assertCondition(
        !/(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/]Users[\\/]/.test(txt),
        `Absolute local path leaked in ${path.relative(REPO_ROOT, fp)}`,
      );
    }
  }

  const broken = checkMarkdownFile(README_PATH, REPO_ROOT);
  assertCondition(broken.length === 0, `Broken markdown links in README.md: ${JSON.stringify(broken)}`);

  const doc = JSON.parse(fs.readFileSync(WAVE22_JSON_PATH, 'utf8'));
  const { packageSha256, ...rest } = doc;
  assertCondition(typeof packageSha256 === 'string' && packageSha256.length === 64, 'Missing packageSha256');
  assertCondition(packageSha256 === sha256Lf(canonicalJson(rest)), 'packageSha256 mismatch');

  assertGovernanceLocks(doc, 'root');
  assertGovernanceLocks(doc.governance, 'root.governance');
  assertCondition(doc.nonDuplicationAudit?.odSrcTb01Enforced === true, 'OD-SRC-TB-01 flag must be true');
  assertCondition(doc.nonDuplicationAudit?.tanBienNewVerbatimQuotesCount === 0, 'tanBienNewVerbatimQuotesCount must be 0');
  assertCondition(doc.nonDuplicationAudit?.pr973TopicsDuplicated === 0, 'pr973TopicsDuplicated must be 0');

  const astEntries = scanAstAndForbiddenKeys(doc, '$');
  assertCondition(astEntries.length === 36, `Expected 36 AST entries, got ${astEntries.length}`);

  let astTreesValidated = 0;
  for (const entry of astEntries) {
    const v = validateTreeV3Ext(entry.ast);
    assertCondition(v.valid === true, `Invalid AST at ${entry.path}: ${JSON.stringify(v.errors)}`);
    astTreesValidated += 1;
  }

  // Workstreams K & L checks
  const kl = doc.workstreamsKL_TrungChau;
  assertCondition(Array.isArray(kl?.semanticSpecs) && kl.semanticSpecs.length === 9, 'Expected 9 WKL22 specs');
  for (const spec of kl.semanticSpecs) {
    assertCondition(CANONICAL_7_SET.has(spec.evidenceOutcome) && spec.evidenceOutcome !== 'EVIDENCE_READY', `${spec.specId} invalid evidenceOutcome`);
    assertProofReceipt(spec, spec.specId);
  }
  assertCondition(Array.isArray(kl?.lucVuongComparisonMatrix) && kl.lucVuongComparisonMatrix.length === 16, 'Expected 16 LV22 axes');
  const seenTags = new Set();
  for (const ax of kl.lucVuongComparisonMatrix) {
    assertCondition(EXPECTED_RELATION_TAGS.has(ax.relationTag), `${ax.axisId} invalid relationTag ${ax.relationTag}`);
    seenTags.add(ax.relationTag);
  }
  assertCondition(seenTags.size === EXPECTED_RELATION_TAGS.size, 'Not all 6 Lục vs Vương relation tags represented');

  // Workstream F checks
  const wf = doc.workstreamF_VietnameseNamPhai;
  assertCondition(wf?.odSrcTb01ComplianceBoundary?.decisionId === 'OD-SRC-TB-01', 'Missing OD-SRC-TB-01 boundary');
  assertCondition(Array.isArray(wf?.attributableVietnameseWorks) && wf.attributableVietnameseWorks.length === 7, 'Expected 7 VN22-SRC works');
  for (const w of wf.attributableVietnameseWorks) {
    assertCondition(w.sourceAuthentication === 'UNRESOLVED' && w.rights === 'UNRESOLVED', `${w.workId} auth/rights must be UNRESOLVED`);
    assertCondition(CANONICAL_7_SET.has(w.evidenceOutcome) && w.evidenceOutcome !== 'EVIDENCE_READY', `${w.workId} invalid evidenceOutcome`);
    assertProofReceipt(w, w.workId);
  }
  assertCondition(Array.isArray(wf?.namPhaiMethodologicalPillars) && wf.namPhaiMethodologicalPillars.length === 9, 'Expected 9 VN22-METH pillars');
  for (const p of wf.namPhaiMethodologicalPillars) {
    assertCondition(p.rights === 'UNRESOLVED', `${p.pillarId} rights must be UNRESOLVED`);
    assertCondition(CANONICAL_7_SET.has(p.evidenceOutcome) && p.evidenceOutcome !== 'EVIDENCE_READY', `${p.pillarId} invalid evidenceOutcome`);
    assertProofReceipt(p, p.pillarId);
  }

  // Workstream M checks & live castLocalChart witnesses
  const wm = doc.workstreamM_ThanhPhaBienFormations;
  assertCondition(Array.isArray(wm) && wm.length === 12, 'Expected 12 WM22 specs');
  let witnessesVerified = 0;
  for (const spec of wm) {
    assertGovernanceLocks(spec.governanceLocks, `${spec.specId}.governanceLocks`);
    assertProofReceipt(spec, spec.specId);
    assertCondition(Array.isArray(spec.liveEngineCastWitnesses) && spec.liveEngineCastWitnesses.length >= 2, `${spec.specId} needs >=2 live witnesses`);
    for (const w of spec.liveEngineCastWitnesses) {
      witnessesVerified += 1;
      assertCondition(w.castSource === 'ENGINE_CAST', `${spec.specId} ${w.role} castSource must be ENGINE_CAST`);
      const val = validateChartInput(w.input);
      assertCondition(val.ok === true, `${spec.specId} ${w.role} invalid chart input`);
      const conv = convertB3({ day: val.value.day, month: val.value.month, year: val.value.year });
      assertCondition(conv.ok === true && conv.calendar.certainty === 'COMPUTED', `${spec.specId} ${w.role} non-COMPUTED`);
      assertCondition(isB3LunarYearUncertain(val.value) === false, `${spec.specId} ${w.role} lunar-year uncertain`);

      const cast = castLocalChart(val.value);
      const ch = cast.normalizedChart;
      assertCondition(ch.ok === true, `${spec.specId} ${w.role} castLocalChart failed`);
      const menh = ch.palaces.find((p) => p.functionId === 'menh');
      const than = ch.palaces.find((p) => p.isThan);
      assertCondition(menh.branchId === w.menh.branchId && menh.branchName === w.menh.branchName, `${spec.specId} ${w.role} menh mismatch`);
      assertCondition(menh.daiHan === w.menh.daiHanStartAge, `${spec.specId} ${w.role} daiHan mismatch`);
      assertCondition(menh.isTuan === w.menh.isTuan && menh.isTriet === w.menh.isTriet, `${spec.specId} ${w.role} Tuan/Triet mismatch`);
      assertCondition(JSON.stringify(menh.stars.map((s) => s.starId)) === JSON.stringify(w.menh.starsInPalace), `${spec.specId} ${w.role} menh stars mismatch`);
      assertCondition(than.functionId === w.than.functionId && than.branchId === w.than.branchId, `${spec.specId} ${w.role} than mismatch`);
    }
  }

  // Live mathematical invariants:
  // 1) (Ta Phu - Than) mod 12 === (3 - hourBranchId) mod 12 across all 12 hour branches -> 0/12 Ta Phu in Than TPTC when Than in {phuc_duc, thien_di, phu_the}
  const tptcOffsets = new Set([0, 4, 8, 6]);
  let taPhuPhucHits = 0;
  let taPhuDiHits = 0;
  let taPhuPhoiHits = 0;
  for (let hour = 0; hour < 24; hour += 2) {
    const ch = castLocalChart({ day: 15, month: 6, year: 1985, hour, gender: 1 }).normalizedChart;
    const thanIdx = ch.palaces.findIndex((p) => p.isThan);
    const thanFn = ch.palaces[thanIdx].functionId;
    const tpIdx = ch.palaces.findIndex((p) => p.stars.some((s) => s.starId === 'ta_phu'));
    const inTptc = tptcOffsets.has((tpIdx - thanIdx + 12) % 12);
    if (inTptc && thanFn === 'phuc_duc') taPhuPhucHits += 1;
    if (inTptc && thanFn === 'thien_di') taPhuDiHits += 1;
    if (inTptc && thanFn === 'phu_the') taPhuPhoiHits += 1;
  }
  assertCondition(taPhuPhucHits === 0 && taPhuDiHits === 0 && taPhuPhoiHits === 0, 'Ta Phu in Than TPTC invariant failed');

  // 2) 0/12 Thien Tuong <-> That Sat mutual TPTC exclusion & 0/12 Loc Ton + Kinh/Da co-TPTC
  const tri4 = (b) => new Set([b, ((b - 1 + 4) % 12) + 1, ((b - 1 + 8) % 12) + 1, ((b - 1 + 6) % 12) + 1]);
  for (let b = 1; b <= 12; b += 1) {
    const tuong = ((b - 1 + 4) % 12) + 1;
    const sat = ((b - 1 + 6) % 12) + 1;
    assertCondition(!tri4(sat).has(tuong) && !tri4(tuong).has(sat), 'Tuong/Sat mutual TPTC invariant failed');
    const kinh = (b % 12) + 1;
    const da = ((b - 2 + 12) % 12) + 1;
    assertCondition(!tri4(b).has(kinh) && !tri4(b).has(da), 'Loc/Kinh/Da co-TPTC invariant failed');
  }

  const readme = fs.readFileSync(README_PATH, 'utf8');
  assertCondition(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
  for (let i = 1; i <= 5; i += 1) {
    assertCondition(readme.includes(`Handoff Point ${i}`), `README.md missing Handoff Point ${i}`);
  }

  return {
    packageSha256,
    trungChauSpecsCount: kl.semanticSpecs.length,
    lucVuongAxesCount: kl.lucVuongComparisonMatrix.length,
    vnWorksCount: wf.attributableVietnameseWorks.length,
    vnPillarsCount: wf.namPhaiMethodologicalPillars.length,
    workstreamMSpecsCount: wm.length,
    astTreesValidated,
    witnessesVerified,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  if (!args.has('--check')) {
    console.error('Usage: node verify.mjs --check');
    process.exit(2);
  }
  const res = verifyWave22TrungChauNamPhaiFormations();
  console.log(
    `PASS Wave 22 Cohort M3A check: ${res.trungChauSpecsCount} K/L specs, ${res.lucVuongAxesCount} Lục/Vương axes, `
    + `${res.vnWorksCount} VN works, ${res.vnPillarsCount} VN pillars, ${res.workstreamMSpecsCount} WM22 specs, `
    + `${res.astTreesValidated} valid ASTs, ${res.witnessesVerified} live COMPUTED witnesses (sha=${res.packageSha256.slice(0, 12)})`,
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) main();
